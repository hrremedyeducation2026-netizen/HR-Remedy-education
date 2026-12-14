import { Schema } from 'mongoose';
import { PAYMENT_STATUSES } from '@hrri/shared';
import { cleanJson, model, opts } from './_helpers';

const OrderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    programId: { type: Schema.Types.ObjectId, ref: 'TrainingProgram', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    programTitle: String,
    batchCode: String,
    basePaise: { type: Number, required: true },
    discountPaise: { type: Number, default: 0 },
    taxablePaise: Number,
    gstPaise: Number,
    gstRate: Number,
    totalPaise: { type: Number, required: true },
    couponCode: String,
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'created', index: true },
    provider: { type: String, required: true },
    providerOrderId: { type: String, sparse: true, unique: true },
    idempotencyKey: { type: String, required: true, unique: true },
    paidAt: Date,
    refundedPaise: { type: Number, default: 0 },
  },
  opts,
);
/** One open order per student+batch at a time: prevents duplicate payments. */
OrderSchema.index({ studentId: 1, batchId: 1, status: 1 });
cleanJson(OrderSchema);
export const Order = model('Order', OrderSchema, 'orders');

const PaymentSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    provider: String,
    providerPaymentId: { type: String, required: true, unique: true },
    amountPaise: Number,
    status: { type: String, enum: PAYMENT_STATUSES, required: true },
    method: String,
    verifiedVia: { type: String, enum: ['signature', 'webhook', 'admin'] },
    errorCode: String,
    errorDescription: String,
  },
  opts,
);
cleanJson(PaymentSchema);
export const Payment = model('Payment', PaymentSchema, 'payments');

/** Every webhook event, stored once by provider event id → idempotent processing. */
const PaymentEventSchema = new Schema(
  {
    provider: String,
    eventId: { type: String, required: true, unique: true },
    type: String,
    payload: Schema.Types.Mixed,
    processedAt: { type: Date, default: null },
    error: String,
  },
  opts,
);
export const PaymentEvent = model('PaymentEvent', PaymentEventSchema, 'paymentEvents');

const RefundSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    amountPaise: { type: Number, required: true, min: 1 },
    reason: String,
    status: { type: String, enum: ['requested', 'processing', 'processed', 'failed'], default: 'requested' },
    providerRefundId: { type: String, sparse: true, unique: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  opts,
);
cleanJson(RefundSchema);
export const Refund = model('Refund', RefundSchema, 'refunds');

const InvoiceSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    issuedAt: { type: Date, default: Date.now },
    lines: [{ description: String, amountPaise: Number, _id: false }],
    taxablePaise: Number,
    gstPaise: Number,
    totalPaise: Number,
  },
  opts,
);
cleanJson(InvoiceSchema);
export const Invoice = model('Invoice', InvoiceSchema, 'invoices');

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    kind: { type: String, enum: ['percent', 'flat'], required: true },
    value: { type: Number, required: true, min: 0 },
    maxDiscountPaise: Number,
    minAmountPaise: Number,
    programSlugs: [String],
    validFrom: Date,
    validTo: Date,
    maxUses: { type: Number, default: null },
    used: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  opts,
);
cleanJson(CouponSchema);
export const Coupon = model('Coupon', CouponSchema, 'coupons');

/** Atomic counters for human-readable numbers (orders, invoices, certificates). */
const CounterSchema = new Schema({ _id: String, seq: { type: Number, default: 0 } }, { versionKey: false });
export const Counter = model('Counter', CounterSchema, 'counters');
export async function nextNumber(name: string, prefix: string, pad = 6): Promise<string> {
  const c = await Counter.findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
  return `${prefix}${String(c!.seq).padStart(pad, '0')}`;
}
