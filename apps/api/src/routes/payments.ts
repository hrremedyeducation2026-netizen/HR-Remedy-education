import express, { Router } from 'express';
import { z } from 'zod';
import { checkoutSchema, paymentVerifySchema } from '@hrri/shared';
import { createCheckout, env, handleWebhook, markCancelled, quote, verifyCheckout } from '@hrri/core';
import { asyncHandler, HttpError, parse } from '../middleware/error';
import { requireAuth, userId } from '../middleware/auth';
import { privateNoStore } from '../middleware/security';

export const paymentRouter = Router();

/**
 * Webhook: raw body is required for HMAC verification, so this route is mounted before express.json().
 */
export const webhookRouter = Router();
webhookRouter.post(
  '/',
  express.raw({ type: 'application/json', limit: '256kb' }),
  asyncHandler(async (req, res) => {
    const signature = req.get('x-razorpay-signature') ?? req.get('x-mock-signature');
    if (!signature || !Buffer.isBuffer(req.body)) throw new HttpError(400, 'Missing signature', 'bad_request');
    const r = await handleWebhook(req.body, signature, req.get('x-razorpay-event-id') ?? undefined);
    res.json({ ok: true, duplicate: r.duplicate });
  }),
);

paymentRouter.use(privateNoStore);

paymentRouter.get('/config', (_req, res) => {
  const e = env();
  res.json({ provider: e.PAYMENT_PROVIDER, keyId: e.PAYMENT_PROVIDER === 'razorpay' ? e.RAZORPAY_KEY_ID : null, testMode: e.PAYMENT_PROVIDER === 'mock' || !!e.RAZORPAY_KEY_ID?.startsWith('rzp_test_'), gstRate: e.GST_RATE });
});

/** Price preview — server computed. Anyone can request a quote; payment needs an account. */
paymentRouter.post(
  '/quote',
  asyncHandler(async (req, res) => {
    const input = z.object({ programmeSlug: z.string().max(120), batchId: z.string().max(64), couponCode: z.string().trim().toUpperCase().max(32).optional().or(z.literal('')) }).parse(req.body);
    const { program, batch, price, coupon } = await quote(input.programmeSlug, input.batchId, input.couponCode || undefined);
    res.json({ programme: { title: program.title, slug: program.slug, categorySlug: program.categorySlug }, batch: { id: String(batch._id), code: batch.code, title: batch.title, mode: batch.mode, startDate: batch.startDate }, price, coupon: coupon?.code ?? null });
  }),
);

paymentRouter.post(
  '/checkout',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = parse(checkoutSchema, req.body);
    const { order, provider } = await createCheckout(userId(req), { ...input, couponCode: input.couponCode || undefined });
    res.status(201).json({
      order: { id: String(order._id), number: order.number, totalPaise: order.totalPaise, currency: order.currency, status: order.status, providerOrderId: order.providerOrderId, programTitle: order.programTitle },
      provider: provider.name,
      keyId: provider.publicKey,
      prefill: { name: req.user!.fullName, email: req.user!.email, contact: req.user!.mobile },
    });
  }),
);

paymentRouter.post(
  '/verify',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = parse(paymentVerifySchema, req.body);
    const order = await verifyCheckout(userId(req), input);
    res.json({ ok: true, status: order.status, orderId: String(order._id) });
  }),
);

paymentRouter.post(
  '/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { orderId } = z.object({ orderId: z.string().max(64) }).parse(req.body);
    await markCancelled(userId(req), orderId);
    res.json({ ok: true });
  }),
);

/**
 * Local sandbox only: completes a mock payment by producing the same signature the gateway would.
 * Disabled unless PAYMENT_PROVIDER=mock (which production configuration rejects).
 */
paymentRouter.post(
  '/mock/complete',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (env().PAYMENT_PROVIDER !== 'mock') throw new HttpError(404, 'Not found', 'not_found');
    const { orderId, outcome } = z.object({ orderId: z.string().max(64), outcome: z.enum(['success', 'failure']) }).parse(req.body);
    const { Order, hmacHex, MOCK_SECRET, randomToken } = await import('@hrri/core');
    const order = await Order.findOne({ _id: orderId, studentId: userId(req) });
    if (!order) throw new HttpError(404, 'Order not found', 'not_found');
    const providerPaymentId = `mock_pay_${randomToken(9)}`;
    const signature = outcome === 'success' ? hmacHex(MOCK_SECRET, `${order.providerOrderId}|${providerPaymentId}`) : 'invalid';
    res.json({ providerOrderId: order.providerOrderId, providerPaymentId, signature });
  }),
);
