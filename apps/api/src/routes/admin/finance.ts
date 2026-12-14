import { Router } from 'express';
import { z } from 'zod';
import { PAYMENT_STATUSES } from '@hrri/shared';
import { audit, Enrollment, Invoice, Order, Payment, PaymentEvent, Refund, requestRefund, toCsv } from '@hrri/core';
import { asyncHandler, HttpError } from '../../middleware/error';
import { requirePermission, userId } from '../../middleware/auth';
import { paginate } from '../../utils/paginate';

export const financeRouter = Router();

financeRouter.get(
  '/summary',
  requirePermission('orders:read'),
  asyncHandler(async (_req, res) => {
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const [byStatus, revenue, refunds, failedLast7] = await Promise.all([
      Order.aggregate([{ $group: { _id: '$status', n: { $sum: 1 }, paise: { $sum: '$totalPaise' } } }]),
      Order.aggregate([{ $match: { status: { $in: ['paid', 'partially_refunded'] }, paidAt: { $gte: monthStart } } }, { $group: { _id: null, paise: { $sum: '$totalPaise' }, n: { $sum: 1 } } }]),
      Refund.aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: null, paise: { $sum: '$amountPaise' }, n: { $sum: 1 } } }]),
      Order.countDocuments({ status: 'failed', updatedAt: { $gte: new Date(Date.now() - 7 * 86400_000) } }),
    ]);
    res.json({ byStatus, monthRevenue: revenue[0] ?? { paise: 0, n: 0 }, monthRefunds: refunds[0] ?? { paise: 0, n: 0 }, failedLast7 });
  }),
);

financeRouter.get(
  '/orders',
  requirePermission('orders:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && (PAYMENT_STATUSES as readonly string[]).includes(req.query.status)) f.status = req.query.status;
    res.json(await paginate(Order, f, req.query, { searchFields: ['number', 'programTitle', 'batchCode', 'providerOrderId'], sortable: ['createdAt', 'totalPaise', 'status'], populate: { path: 'studentId', select: 'fullName email' } }));
  }),
);

financeRouter.get(
  '/orders/:id',
  requirePermission('orders:read'),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('studentId', 'fullName email mobile').lean();
    if (!order) throw new HttpError(404, 'Order not found', 'not_found');
    const [payments, refunds, invoice, events] = await Promise.all([
      Payment.find({ orderId: order._id }).lean(),
      Refund.find({ orderId: order._id }).lean(),
      Invoice.findOne({ orderId: order._id }).lean(),
      PaymentEvent.find({ 'payload.payload.payment.entity.order_id': order.providerOrderId }).select('eventId type processedAt error createdAt').lean(),
    ]);
    res.json({ order, payments, refunds, invoice, events });
  }),
);

/** Refunds require an explicit amount and reason and are audit-logged. */
financeRouter.post(
  '/orders/:id/refund',
  requirePermission('refunds:write'),
  asyncHandler(async (req, res) => {
    const { amountRupees, reason } = z.object({ amountRupees: z.coerce.number().positive().max(1_000_000), reason: z.string().trim().min(5).max(300) }).parse(req.body);
    const refund = await requestRefund(String(req.params.id), Math.round(amountRupees * 100), reason, userId(req));
    res.status(201).json({ refund });
  }),
);

financeRouter.get(
  '/orders.csv',
  requirePermission('orders:read'),
  asyncHandler(async (req, res) => {
    const rows = await Order.find({}).sort({ createdAt: -1 }).limit(20000).populate('studentId', 'fullName email').lean();
    await audit({ actorId: userId(req), action: 'orders.export', summary: `${rows.length} orders` });
    res.type('text/csv').set('Content-Disposition', 'attachment; filename="orders.csv"');
    res.send(toCsv(rows as any[], ['createdAt', 'number', 'studentId.fullName', 'studentId.email', 'programTitle', 'batchCode', 'basePaise', 'discountPaise', 'gstPaise', 'totalPaise', 'refundedPaise', 'couponCode', 'status', 'provider', 'providerOrderId', 'paidAt']));
  }),
);

financeRouter.get(
  '/enrollments',
  requirePermission('enrollments:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (typeof req.query.batchId === 'string' && req.query.batchId) f.batchId = req.query.batchId;
    if (typeof req.query.status === 'string' && req.query.status) f.status = req.query.status;
    res.json(await paginate(Enrollment, f, req.query, { populate: [{ path: 'studentId', select: 'fullName email' }, { path: 'batchId', select: 'code title' }, { path: 'programId', select: 'title' }] }));
  }),
);
