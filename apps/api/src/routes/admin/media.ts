import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { MEDIA_APPROVAL, ORG_RELATIONSHIPS, slugify } from '@hrri/shared';
import { audit, ImportJob, ingestImage, MediaAsset, Organization, parseCsv, storage, toCsv } from '@hrri/core';
import { asyncHandler, HttpError } from '../../middleware/error';
import { requirePermission, userId } from '../../middleware/auth';
import { uploadLimiter } from '../../middleware/security';
import { paginate } from '../../utils/paginate';

export const mediaAdminRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 100 } });
const read = requirePermission('media:read');
const write = requirePermission('media:write');

mediaAdminRouter.get(
  '/',
  read,
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = { deletedAt: null };
    for (const k of ['category', 'approval', 'relationship'] as const) if (typeof req.query[k] === 'string' && req.query[k]) f[k] = req.query[k];
    f.synthetic = req.query.synthetic === '1' ? true : { $ne: true };
    res.json(await paginate(MediaAsset, f, req.query, { searchFields: ['displayName', 'organizationName', 'alt', 'assetId'], sortable: ['displayName', 'createdAt', 'displayPriority', 'bytes'], defaultSort: { createdAt: -1 } }));
  }),
);

mediaAdminRouter.get(
  '/stats',
  read,
  asyncHandler(async (_req, res) => {
    const [byCategory, byApproval, total] = await Promise.all([
      MediaAsset.aggregate([{ $match: { deletedAt: null } }, { $group: { _id: '$category', n: { $sum: 1 }, bytes: { $sum: '$bytes' } } }]),
      MediaAsset.aggregate([{ $match: { deletedAt: null } }, { $group: { _id: '$approval', n: { $sum: 1 } } }]),
      MediaAsset.countDocuments({ deletedAt: null }),
    ]);
    res.json({ total, byCategory, byApproval });
  }),
);

/**
 * Bulk upload: images plus an optional CSV ("filename,organization,category,relationship,alt,priority,source").
 * Each file is validated independently; failures are reported per row and do not stop the batch.
 */
mediaAdminRouter.post(
  '/upload',
  write,
  uploadLimiter,
  upload.fields([
    { name: 'files', maxCount: 100 },
    { name: 'mapping', maxCount: 1 },
  ]),
  asyncHandler(async (req, res) => {
    const files = ((req.files as Record<string, Express.Multer.File[]>)?.files ?? []).filter((f) => !f.originalname.toLowerCase().endsWith('.csv'));
    const csvFile = (req.files as Record<string, Express.Multer.File[]>)?.mapping?.[0];
    if (!files.length) throw new HttpError(422, 'Choose at least one image', 'validation_error');
    const defaults = z
      .object({ category: z.string().trim().max(40).default('logos'), relationship: z.enum(ORG_RELATIONSHIPS).optional().or(z.literal('')), createOrganizations: z.enum(['true', 'false']).default('true'), source: z.string().max(300).optional() })
      .parse(req.body);
    const mapping = new Map<string, Record<string, string>>();
    if (csvFile) for (const row of parseCsv(csvFile.buffer.toString('utf8'))) if (row.filename) mapping.set(row.filename.toLowerCase(), row);

    const job = await ImportJob.create({ kind: 'media.upload', total: files.length, createdBy: userId(req) });
    const results: { file: string; status: 'created' | 'duplicate' | 'failed'; assetId?: string; message?: string }[] = [];
    let ok = 0;
    let failed = 0;
    const errors: { row: number; ref: string; message: string }[] = [];
    for (const [i, f] of files.entries()) {
      const m = mapping.get(f.originalname.toLowerCase()) ?? {};
      try {
        const relationship = (m.relationship || defaults.relationship || null) as any;
        if (relationship && !(ORG_RELATIONSHIPS as readonly string[]).includes(relationship)) throw new Error(`Unknown relationship "${relationship}"`);
        const orgName = m.organization || m.organisation || undefined;
        const { asset, duplicate } = await ingestImage({
          buffer: f.buffer,
          originalFilename: f.originalname,
          organizationName: orgName,
          displayName: m.displayname || orgName,
          category: m.category || defaults.category,
          relationship,
          alt: m.alt,
          source: m.source || defaults.source,
          uploadedBy: userId(req),
        });
        if (m.priority) await MediaAsset.updateOne({ _id: asset!._id }, { displayPriority: Number(m.priority) || 0 });
        if (orgName && defaults.createOrganizations === 'true' && !duplicate) {
          await Organization.updateOne(
            { slug: slugify(orgName) },
            { $setOnInsert: { slug: slugify(orgName), name: orgName, approval: 'pending', source: m.source || defaults.source }, $set: { logoAssetId: asset!.assetId, logoUrl: asset!.url, logoWidth: asset!.width, logoHeight: asset!.height }, ...(relationship ? { $addToSet: { relationships: relationship } } : {}) },
            { upsert: true },
          );
        }
        results.push({ file: f.originalname, status: duplicate ? 'duplicate' : 'created', assetId: asset!.assetId });
        ok++;
      } catch (err: any) {
        failed++;
        results.push({ file: f.originalname, status: 'failed', message: err.message });
        if (errors.length < 500) errors.push({ row: i + 1, ref: f.originalname, message: String(err.message).slice(0, 300) });
      }
    }
    await ImportJob.updateOne({ _id: job._id }, { status: failed ? (ok ? 'completed_with_errors' : 'failed') : 'completed', succeeded: ok, failed, errors });
    await audit({ actorId: userId(req), action: 'media.bulk_upload', entity: 'importJob', entityId: String(job._id), summary: `${ok} ok, ${failed} failed` });
    res.status(201).json({ jobId: String(job._id), succeeded: ok, failed, results });
  }),
);

const assetUpdate = z.object({
  displayName: z.string().trim().max(160).optional(),
  organizationName: z.string().trim().max(160).optional(),
  alt: z.string().trim().max(300).optional(),
  category: z.string().trim().max(40).optional(),
  relationship: z.enum(ORG_RELATIONSHIPS).nullable().optional(),
  approval: z.enum(MEDIA_APPROVAL).optional(),
  displayPriority: z.coerce.number().int().optional(),
  featured: z.boolean().optional(),
  permissionStatus: z.string().max(120).optional(),
  focalPoint: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
});

mediaAdminRouter.patch(
  '/:assetId',
  write,
  asyncHandler(async (req, res) => {
    const data = assetUpdate.parse(req.body);
    const a = await MediaAsset.findOneAndUpdate({ assetId: req.params.assetId, deletedAt: null }, { $set: data }, { returnDocument: 'after' });
    if (!a) throw new HttpError(404, 'Asset not found', 'not_found');
    await audit({ actorId: userId(req), action: 'media.update', entity: 'media', entityId: a.assetId, summary: Object.keys(data).join(', ') });
    res.json({ item: a });
  }),
);

/** Bulk approve/reject/categorise up to 1,000 assets at a time. */
mediaAdminRouter.post(
  '/bulk',
  write,
  asyncHandler(async (req, res) => {
    const { assetIds, set } = z.object({ assetIds: z.array(z.string().max(80)).min(1).max(1000), set: assetUpdate.pick({ approval: true, category: true, relationship: true, displayPriority: true }) }).parse(req.body);
    const r = await MediaAsset.updateMany({ assetId: { $in: assetIds }, deletedAt: null }, { $set: set });
    if (set.approval) await Organization.updateMany({ logoAssetId: { $in: assetIds } }, { approval: set.approval });
    await audit({ actorId: userId(req), action: 'media.bulk_update', entity: 'media', summary: `${r.modifiedCount} assets: ${JSON.stringify(set)}` });
    res.json({ modified: r.modifiedCount });
  }),
);

mediaAdminRouter.post(
  '/:assetId/replace',
  write,
  uploadLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const existing = await MediaAsset.findOne({ assetId: req.params.assetId, deletedAt: null });
    if (!existing || !req.file) throw new HttpError(404, 'Asset or file missing', 'not_found');
    const { asset } = await ingestImage({ buffer: req.file.buffer, originalFilename: req.file.originalname, category: existing.category, organizationName: existing.organizationName ?? undefined, displayName: existing.displayName, alt: existing.alt, relationship: existing.relationship as any, replaceAssetId: existing.assetId, uploadedBy: userId(req) });
    await Organization.updateMany({ logoAssetId: existing.assetId }, { logoUrl: asset!.url, logoWidth: asset!.width, logoHeight: asset!.height });
    await audit({ actorId: userId(req), action: 'media.replace', entity: 'media', entityId: existing.assetId });
    res.json({ item: asset });
  }),
);

mediaAdminRouter.delete(
  '/:assetId',
  write,
  asyncHandler(async (req, res) => {
    const a = await MediaAsset.findOne({ assetId: req.params.assetId, deletedAt: null });
    if (!a) throw new HttpError(404, 'Asset not found', 'not_found');
    const inUse = await Organization.countDocuments({ logoAssetId: a.assetId, deletedAt: null });
    if (inUse && req.query.force !== '1') throw new HttpError(409, `This logo is used by ${inUse} organisation(s). Remove it there first or confirm.`, 'in_use');
    a.deletedAt = new Date();
    a.approval = 'archived';
    await a.save();
    await audit({ actorId: userId(req), action: 'media.delete', entity: 'media', entityId: a.assetId });
    res.json({ ok: true });
  }),
);

/** Permanent removal of soft-deleted binaries (admin only; explicit). */
mediaAdminRouter.post(
  '/purge',
  requirePermission('media:purge'),
  asyncHandler(async (req, res) => {
    const { olderThanDays } = z.object({ olderThanDays: z.coerce.number().int().min(7).default(30) }).parse(req.body ?? {});
    const cutoff = new Date(Date.now() - olderThanDays * 86400_000);
    const items = await MediaAsset.find({ deletedAt: { $lt: cutoff } }).limit(1000);
    for (const a of items) {
      for (const k of [a.storageKey, ...a.variants.map((v: any) => v.storageKey)]) await storage().delete(k).catch(() => undefined);
      await a.deleteOne();
    }
    await audit({ actorId: userId(req), action: 'media.purge', summary: `${items.length} assets purged` });
    res.json({ purged: items.length });
  }),
);

mediaAdminRouter.get(
  '/export.csv',
  read,
  asyncHandler(async (_req, res) => {
    const rows = await MediaAsset.find({ deletedAt: null, synthetic: { $ne: true } }).sort({ category: 1, displayName: 1 }).limit(50000).lean();
    res.type('text/csv').set('Content-Disposition', 'attachment; filename="media-assets.csv"');
    res.send(toCsv(rows as any[], ['assetId', 'originalFilename', 'displayName', 'organizationName', 'url', 'alt', 'width', 'height', 'bytes', 'category', 'relationship', 'source', 'permissionStatus', 'approval', 'displayPriority', 'checksum', 'createdAt']));
  }),
);
