import { calculatePrice, formatInr, type CouponRule } from '@hrri/shared';
import { Batch, Coupon, Enrollment, Invoice, Lead, Order, Payment, PaymentEvent, Refund, TrainingProgram, User, UserNotification, nextNumber } from '../models';
import { env } from '../env';
import { logger } from '../logger';
import { hmacHex, randomToken, safeEqual } from './crypto';
import { queueEmail } from './email';
import { audit } from './audit';

export class PaymentError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = 'payment_error',
  ) {
    super(message);
  }
}

export interface ProviderOrder {
  providerOrderId: string;
  amountPaise: number;
  currency: string;
}
export interface PaymentProvider {
  name: 'razorpay' | 'mock';
  publicKey: string | null;
  createOrder(o: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<ProviderOrder>;
  verifySignature(p: { providerOrderId: string; providerPaymentId: string; signature: string }): boolean;
  verifyWebhook(rawBody: Buffer, signature: string): boolean;
  refund(p: { providerPaymentId: string; amountPaise: number }): Promise<{ providerRefundId: string; status: 'processing' | 'processed' }>;
}

/** Razorpay over REST (https://razorpay.com/docs/api/orders/). Test keys start with rzp_test_. */
export function razorpayProvider(): PaymentProvider {
  const e = env();
  const auth = 'Basic ' + Buffer.from(`${e.RAZORPAY_KEY_ID}:${e.RAZORPAY_KEY_SECRET}`).toString('base64');
  const call = async (pathname: string, body: unknown) => {
    const res = await fetch(`https://api.razorpay.com/v1${pathname}`, {
      method: 'POST',
      headers: { authorization: auth, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) throw new PaymentError(json?.error?.description ?? `Razorpay error ${res.status}`, 502, 'gateway_error');
    return json;
  };
  return {
    name: 'razorpay',
    publicKey: e.RAZORPAY_KEY_ID ?? null,
    async createOrder({ amountPaise, receipt, notes }) {
      const o = await call('/orders', { amount: amountPaise, currency: 'INR', receipt, notes });
      return { providerOrderId: o.id, amountPaise: o.amount, currency: o.currency };
    },
    verifySignature({ providerOrderId, providerPaymentId, signature }) {
      return safeEqual(hmacHex(e.RAZORPAY_KEY_SECRET!, `${providerOrderId}|${providerPaymentId}`), signature);
    },
    verifyWebhook(raw, signature) {
      return !!e.RAZORPAY_WEBHOOK_SECRET && safeEqual(hmacHex(e.RAZORPAY_WEBHOOK_SECRET, raw), signature);
    },
    async refund({ providerPaymentId, amountPaise }) {
      const r = await call(`/payments/${providerPaymentId}/refund`, { amount: amountPaise });
      return { providerRefundId: r.id, status: r.status === 'processed' ? 'processed' : 'processing' };
    },
  };
}

/**
 * Local sandbox provider for development and automated tests only (blocked in production by env validation).
 * Signatures use a local secret so the same server-side verification path is exercised.
 */
export const MOCK_SECRET = 'mock-gateway-local-secret';
export function mockProvider(): PaymentProvider {
  return {
    name: 'mock',
    publicKey: null,
    async createOrder({ amountPaise }) {
      return { providerOrderId: `mock_order_${randomToken(9)}`, amountPaise, currency: 'INR' };
    },
    verifySignature({ providerOrderId, providerPaymentId, signature }) {
      return safeEqual(hmacHex(MOCK_SECRET, `${providerOrderId}|${providerPaymentId}`), signature);
    },
    verifyWebhook(raw, signature) {
      return safeEqual(hmacHex(MOCK_SECRET, raw), signature);
    },
    async refund() {
      return { providerRefundId: `mock_rfnd_${randomToken(9)}`, status: 'processed' };
    },
  };
}

export function paymentProvider(): PaymentProvider {
  return env().PAYMENT_PROVIDER === 'razorpay' ? razorpayProvider() : mockProvider();
}

async function resolveCoupon(code: string | undefined, programSlug: string, basePaise: number): Promise<CouponRule | null> {
  if (!code) return null;
  const now = new Date();
  const c = await Coupon.findOne({ code: code.toUpperCase(), active: true });
  const valid =
    c &&
    (!c.validFrom || c.validFrom <= now) &&
    (!c.validTo || c.validTo >= now) &&
    (c.maxUses == null || c.used < c.maxUses) &&
    (!c.programSlugs?.length || c.programSlugs.includes(programSlug)) &&
    (!c.minAmountPaise || basePaise >= c.minAmountPaise);
  if (!valid) throw new PaymentError('This coupon is not valid for this programme', 400, 'invalid_coupon');
  return { code: c.code, kind: c.kind as 'percent' | 'flat', value: c.value, maxDiscountPaise: c.maxDiscountPaise, minAmountPaise: c.minAmountPaise };
}

/** Price is always computed on the server from the batch/programme fee in the database. */
export async function quote(programmeSlug: string, batchId: string, couponCode?: string) {
  const [categorySlug, slug] = programmeSlug.split('/');
  const program = await TrainingProgram.findOne({ categorySlug, slug, status: 'published', deletedAt: null });
  if (!program) throw new PaymentError('Programme not found', 404, 'not_found');
  const batch = await Batch.findOne({ _id: batchId, programId: program._id, status: 'published', enrolmentOpen: true, deletedAt: null });
  if (!batch) throw new PaymentError('This batch is not open for enrolment', 400, 'batch_closed');
  if (batch.seatsTaken >= batch.capacity) throw new PaymentError('This batch is full', 409, 'batch_full');
  const basePaise = batch.feePaise ?? program.feePaise;
  if (basePaise == null) throw new PaymentError('Online payment is not available for this batch yet. Please request fee details.', 400, 'fee_unavailable');
  const coupon = await resolveCoupon(couponCode || undefined, programmeSlug, basePaise);
  const price = calculatePrice(basePaise, coupon, env().GST_RATE, env().FEES_GST_INCLUSIVE);
  return { program, batch, coupon, price };
}

export async function createCheckout(studentId: string, input: { programmeSlug: string; batchId: string; couponCode?: string; idempotencyKey: string }) {
  const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey, studentId });
  if (existing) return { order: existing, provider: paymentProvider() };

  const { program, batch, coupon, price } = await quote(input.programmeSlug, input.batchId, input.couponCode);
  const active = await Enrollment.findOne({ studentId, batchId: batch._id, status: { $in: ['active', 'completed'] } });
  if (active) throw new PaymentError('You are already enrolled in this batch', 409, 'already_enrolled');
  // Reuse an open order for the same student+batch+amount to prevent duplicate payments.
  const open = await Order.findOne({ studentId, batchId: batch._id, status: { $in: ['created', 'pending'] }, totalPaise: price.totalPaise });
  if (open) return { order: open, provider: paymentProvider() };

  const provider = paymentProvider();
  const number = await nextNumber('order', 'HRRI-ORD-');
  const po = await provider.createOrder({ amountPaise: price.totalPaise, receipt: number, notes: { programme: program.code, batch: batch.code } });
  const order = await Order.create({
    number,
    studentId,
    programId: program._id,
    batchId: batch._id,
    programTitle: program.title,
    batchCode: batch.code,
    ...price,
    couponCode: coupon?.code,
    status: 'created',
    provider: provider.name,
    providerOrderId: po.providerOrderId,
    idempotencyKey: input.idempotencyKey,
  });
  await Enrollment.updateOne(
    { studentId, batchId: batch._id },
    { $setOnInsert: { studentId, batchId: batch._id, programId: program._id, status: 'pending_payment' }, $set: { orderId: order._id } },
    { upsert: true },
  );
  return { order, provider };
}

/** Called from the browser callback AND from webhooks; idempotent. Never trusts client-reported success alone. */
export async function markPaid(orderId: string, providerPaymentId: string, via: 'signature' | 'webhook' | 'admin', method?: string) {
  const order = await Order.findById(orderId);
  if (!order) throw new PaymentError('Order not found', 404, 'not_found');

  await Payment.updateOne(
    { providerPaymentId },
    { $setOnInsert: { orderId: order._id, provider: order.provider, providerPaymentId, amountPaise: order.totalPaise, status: 'paid', verifiedVia: via, method } },
    { upsert: true },
  );
  // Transition only once: created|pending|failed → paid.
  const updated = await Order.findOneAndUpdate({ _id: order._id, status: { $in: ['created', 'pending', 'failed'] } }, { $set: { status: 'paid', paidAt: new Date() } }, { returnDocument: 'after' });
  if (!updated) return order; // already processed

  const enrollment = await Enrollment.findOneAndUpdate(
    { studentId: order.studentId, batchId: order.batchId },
    { $set: { status: 'active', orderId: order._id, programId: order.programId } },
    { upsert: true, returnDocument: 'after' },
  );
  await Batch.updateOne({ _id: order.batchId }, { $inc: { seatsTaken: 1 } });
  if (order.couponCode) await Coupon.updateOne({ code: order.couponCode }, { $inc: { used: 1 } });
  const invoiceNumber = await nextNumber('invoice', 'HRRI-INV-');
  await Invoice.updateOne(
    { orderId: order._id },
    {
      $setOnInsert: {
        number: invoiceNumber,
        orderId: order._id,
        studentId: order.studentId,
        lines: [{ description: `${order.programTitle} (${order.batchCode})`, amountPaise: order.basePaise }, ...(order.discountPaise ? [{ description: `Discount ${order.couponCode}`, amountPaise: -order.discountPaise }] : [])],
        taxablePaise: order.taxablePaise,
        gstPaise: order.gstPaise,
        totalPaise: order.totalPaise,
      },
    },
    { upsert: true },
  );
  const invoice = await Invoice.findOne({ orderId: order._id });
  const student = await User.findById(order.studentId);
  await Lead.updateMany({ $or: [{ studentId: order.studentId }, { email: student?.email }], status: { $ne: 'enrolled' } }, { $set: { status: 'enrolled', convertedAt: new Date(), studentId: order.studentId } });
  await UserNotification.create({ userId: order.studentId, title: 'Enrolment confirmed', body: `${order.programTitle} — ${order.batchCode}`, href: '/dashboard' });
  if (student) {
    const batch = await Batch.findById(order.batchId);
    await queueEmail({ template: 'payment_confirmation', to: student.email, audience: 'student', params: { orderNumber: order.number, amount: formatInr(order.totalPaise), invoiceNumber: invoice?.number }, relatedType: 'order', relatedId: String(order._id) });
    await queueEmail({ template: 'enrolment_confirmation', to: student.email, audience: 'student', params: { programme: order.programTitle, batch: order.batchCode, startDate: batch?.startDate?.toDateString() }, relatedType: 'enrollment', relatedId: String(enrollment!._id) });
  }
  await audit({ action: 'payment.paid', entity: 'order', entityId: String(order._id), summary: `${order.number} paid via ${via}` });
  return updated;
}

export async function verifyCheckout(studentId: string, input: { orderId: string; providerOrderId: string; providerPaymentId: string; signature: string }) {
  const order = await Order.findOne({ _id: input.orderId, studentId });
  if (!order || order.providerOrderId !== input.providerOrderId) throw new PaymentError('Order not found', 404, 'not_found');
  const provider = paymentProvider();
  if (!provider.verifySignature(input)) {
    await Order.updateOne({ _id: order._id, status: { $in: ['created', 'pending'] } }, { status: 'failed' });
    throw new PaymentError('Payment could not be verified', 400, 'signature_invalid');
  }
  return markPaid(String(order._id), input.providerPaymentId, 'signature');
}

export async function markCancelled(studentId: string, orderId: string) {
  await Order.updateOne({ _id: orderId, studentId, status: { $in: ['created', 'pending'] } }, { status: 'cancelled' });
}

/** Razorpay webhook. Events are stored once by id; reprocessing is a no-op. */
export async function handleWebhook(rawBody: Buffer, signature: string, eventIdHeader?: string) {
  const provider = paymentProvider();
  if (!provider.verifyWebhook(rawBody, signature)) throw new PaymentError('Invalid webhook signature', 401, 'webhook_signature');
  const event = JSON.parse(rawBody.toString('utf8'));
  const eventId = eventIdHeader || event.id || hmacHex('evt', rawBody);
  try {
    await PaymentEvent.create({ provider: provider.name, eventId, type: event.event, payload: event });
  } catch (err: any) {
    if (err?.code !== 11000) throw err;
    // Seen before. Only a successfully processed event is a true duplicate; a gateway retry of an event
    // whose processing failed must be processed again (markPaid is idempotent).
    const seen = await PaymentEvent.findOne({ eventId }).select('processedAt').lean();
    if (seen?.processedAt) return { duplicate: true };
  }
  const entity = event.payload?.payment?.entity;
  try {
    if (entity?.order_id) {
      const order = await Order.findOne({ providerOrderId: entity.order_id });
      if (order) {
        if (event.event === 'payment.captured' || event.event === 'order.paid') await markPaid(String(order._id), entity.id, 'webhook', entity.method);
        else if (event.event === 'payment.failed') {
          await Order.updateOne({ _id: order._id, status: { $in: ['created', 'pending'] } }, { status: 'failed' });
          await Payment.updateOne(
            { providerPaymentId: entity.id },
            { $setOnInsert: { orderId: order._id, provider: provider.name, providerPaymentId: entity.id, amountPaise: entity.amount, status: 'failed', errorCode: entity.error_code, errorDescription: entity.error_description, verifiedVia: 'webhook' } },
            { upsert: true },
          );
        } else if (event.event === 'payment.authorized') await Order.updateOne({ _id: order._id, status: 'created' }, { status: 'pending' });
      }
    }
    await PaymentEvent.updateOne({ eventId }, { processedAt: new Date() });
  } catch (err: any) {
    await PaymentEvent.updateOne({ eventId }, { error: String(err?.message ?? err) });
    logger.error({ eventId, err: err?.message }, 'webhook processing failed');
    throw err;
  }
  return { duplicate: false };
}

export async function requestRefund(orderId: string, amountPaise: number, reason: string, actorId: string) {
  const order = await Order.findById(orderId);
  if (!order || !['paid', 'partially_refunded'].includes(order.status)) throw new PaymentError('Only paid orders can be refunded');
  const remaining = order.totalPaise - (order.refundedPaise ?? 0);
  if (!Number.isInteger(amountPaise) || amountPaise < 1 || amountPaise > remaining) throw new PaymentError(`Refund must be between ₹0.01 and ${formatInr(remaining)}`);
  const payment = await Payment.findOne({ orderId: order._id, status: 'paid' });
  if (!payment) throw new PaymentError('No captured payment found for this order');
  const r = await paymentProvider().refund({ providerPaymentId: payment.providerPaymentId, amountPaise });
  const refund = await Refund.create({ orderId: order._id, paymentId: payment._id, amountPaise, reason, status: r.status, providerRefundId: r.providerRefundId, requestedBy: actorId });
  const refunded = (order.refundedPaise ?? 0) + amountPaise;
  const full = refunded >= order.totalPaise;
  await Order.updateOne({ _id: order._id }, { refundedPaise: refunded, status: full ? 'refunded' : 'partially_refunded' });
  if (full) await Enrollment.updateOne({ orderId: order._id }, { status: 'refunded' });
  await audit({ actorId, action: 'payment.refund', entity: 'order', entityId: String(order._id), summary: `Refund ${formatInr(amountPaise)}: ${reason}` });
  return refund;
}
