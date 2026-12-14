import { Router } from 'express';
import { enquirySchema } from '@hrri/shared';
import { createEnquiry } from '@hrri/core';
import { asyncHandler, parse } from '../middleware/error';
import { enquiryLimiter } from '../middleware/security';

export const enquiryRouter = Router();

/**
 * Public enquiry endpoint. Success is returned only after the enquiry is stored in MongoDB.
 * Email delivery happens asynchronously in the worker; the response never claims delivery.
 */
enquiryRouter.post(
  '/',
  enquiryLimiter,
  asyncHandler(async (req, res) => {
    const input = parse(enquirySchema, req.body);
    const result = await createEnquiry(input, { ip: req.ip });
    res.set('Cache-Control', 'no-store');
    // Spam is acknowledged generically so bots learn nothing; nothing was stored.
    if (!result.accepted) return res.status(202).json({ ok: true });
    res.status(result.duplicate ? 200 : 201).json({ ok: true, reference: result.enquiryId?.slice(-8).toUpperCase(), duplicate: result.duplicate });
  }),
);
