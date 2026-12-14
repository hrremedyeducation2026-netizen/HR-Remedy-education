import { Router, type Request } from 'express';
import type { Model } from 'mongoose';
import { z, type ZodType } from 'zod';
import { hasPermission, type Role } from '@hrri/shared';
import { audit, changedFields, PageRevision, requestRevalidation, saveRevision } from '@hrri/core';
import { asyncHandler, HttpError } from '../../middleware/error';
import { requirePermission, userId } from '../../middleware/auth';
import { paginate } from '../../utils/paginate';

export interface CrudOptions {
  model: Model<any>;
  resource: string; // permission resource, e.g. "programmes"
  entity: string; // audit/revision entity name
  schema: ZodType; // validated body for create/update (partial applied on update)
  searchFields?: string[];
  sortable?: string[];
  defaultSort?: Record<string, 1 | -1>;
  filters?: (req: Request) => Record<string, unknown>;
  softDelete?: boolean;
  revisions?: boolean;
  publishable?: boolean;
  /** Paths/tags to revalidate on the public website after a change. */
  revalidate?: (doc: any) => { paths: string[]; tags?: string[] };
  /** Extra validation before save (e.g. block publishing incomplete programmes). */
  beforeSave?: (data: any, existing: any | null, req: Request) => Promise<void> | void;
}

export function crudRouter(o: CrudOptions) {
  const r = Router();
  const read = requirePermission(`${o.resource}:read`, `${o.resource}:write`);
  const write = requirePermission(`${o.resource}:write`);
  const publish = requirePermission(`${o.resource}:publish`);
  const notDeleted = o.softDelete ? { deletedAt: null } : {};
  const after = async (doc: any) => {
    if (o.revalidate) {
      const { paths, tags } = o.revalidate(doc);
      await requestRevalidation(paths, tags);
    }
  };

  r.get(
    '/',
    read,
    asyncHandler(async (req, res) => {
      const filter: Record<string, unknown> = { ...notDeleted, ...(o.filters?.(req) ?? {}) };
      if (o.publishable && typeof req.query.status === 'string' && req.query.status) filter.status = req.query.status;
      if (req.query.trash === '1' && o.softDelete) filter.deletedAt = { $ne: null };
      res.json(await paginate(o.model, filter, req.query, { searchFields: o.searchFields, sortable: o.sortable, defaultSort: o.defaultSort ?? { updatedAt: -1 } }));
    }),
  );

  r.get(
    '/:id',
    read,
    asyncHandler(async (req, res) => {
      const doc = await o.model.findById(req.params.id);
      if (!doc) throw new HttpError(404, 'Not found', 'not_found');
      res.json({ item: doc });
    }),
  );

  r.post(
    '/',
    write,
    asyncHandler(async (req, res) => {
      const data: any = o.schema.parse(req.body);
      if (o.publishable && data.status === 'published' && !canPublish(req, o.resource)) data.status = 'in_review';
      await o.beforeSave?.(data, null, req);
      const doc = await o.model.create({ ...data, ...(data.status === 'published' ? { publishedAt: new Date() } : {}) });
      await audit({ actorId: userId(req), action: `${o.entity}.create`, entity: o.entity, entityId: String(doc._id), summary: data.title ?? data.name ?? data.path ?? data.slug });
      await after(doc);
      res.status(201).json({ item: doc });
    }),
  );

  r.patch(
    '/:id',
    write,
    asyncHandler(async (req, res) => {
      const existing = await o.model.findById(req.params.id);
      if (!existing) throw new HttpError(404, 'Not found', 'not_found');
      const parsed: any = (o.schema as any).partial ? (o.schema as any).partial().parse(req.body) : o.schema.parse(req.body);
      // Zod 4 applies .default() inside partial(); keep only the keys the client actually sent so a PATCH never resets other fields.
      const sent = new Set(Object.keys(req.body ?? {}));
      const data: any = Object.fromEntries(Object.entries(parsed).filter(([k]) => sent.has(k)));
      if (o.publishable && data.status && data.status !== existing.status && ['published', 'scheduled', 'archived'].includes(data.status) && !canPublish(req, o.resource))
        throw new HttpError(403, 'You can save and submit for review, but not publish', 'forbidden');
      await o.beforeSave?.(data, existing, req);
      if (o.revisions) await saveRevision(o.entity, existing, userId(req), data.revisionNote);
      const before = existing.toObject();
      existing.set(data);
      if (data.status === 'published' && before.status !== 'published') existing.set('publishedAt', new Date());
      await existing.save();
      await audit({ actorId: userId(req), action: `${o.entity}.update`, entity: o.entity, entityId: String(existing._id), summary: changedFields(before, existing.toObject()).slice(0, 20).join(', ') });
      await after(existing);
      res.json({ item: existing });
    }),
  );

  r.delete(
    '/:id',
    write,
    asyncHandler(async (req, res) => {
      const doc = await o.model.findById(req.params.id);
      if (!doc) throw new HttpError(404, 'Not found', 'not_found');
      if (o.softDelete) {
        if (o.revisions) await saveRevision(o.entity, doc, userId(req), 'Before delete');
        doc.set({ deletedAt: new Date(), ...(o.publishable ? { status: 'archived' } : {}) });
        await doc.save();
      } else await doc.deleteOne();
      await audit({ actorId: userId(req), action: `${o.entity}.delete`, entity: o.entity, entityId: String(doc._id) });
      await after(doc);
      res.json({ ok: true, softDeleted: !!o.softDelete });
    }),
  );

  if (o.softDelete)
    r.post(
      '/:id/restore',
      write,
      asyncHandler(async (req, res) => {
        const doc = await o.model.findByIdAndUpdate(req.params.id, { deletedAt: null, ...(o.publishable ? { status: 'draft' } : {}) }, { returnDocument: 'after' });
        if (!doc) throw new HttpError(404, 'Not found', 'not_found');
        await audit({ actorId: userId(req), action: `${o.entity}.restore`, entity: o.entity, entityId: String(doc._id) });
        res.json({ item: doc });
      }),
    );

  if (o.publishable) {
    r.post(
      '/:id/publish',
      publish,
      asyncHandler(async (req, res) => {
        const { publishAt } = z.object({ publishAt: z.coerce.date().optional() }).parse(req.body ?? {});
        const doc = await o.model.findById(req.params.id);
        if (!doc) throw new HttpError(404, 'Not found', 'not_found');
        const data = publishAt && publishAt > new Date() ? { status: 'scheduled', publishAt } : { status: 'published', publishedAt: new Date(), publishAt: null };
        await o.beforeSave?.({ ...doc.toObject(), ...data }, doc, req);
        if (o.revisions) await saveRevision(o.entity, doc, userId(req), 'Before publish');
        doc.set(data);
        await doc.save();
        await audit({ actorId: userId(req), action: `${o.entity}.${data.status === 'scheduled' ? 'schedule' : 'publish'}`, entity: o.entity, entityId: String(doc._id) });
        await after(doc);
        res.json({ item: doc });
      }),
    );
    r.post(
      '/:id/unpublish',
      publish,
      asyncHandler(async (req, res) => {
        const doc = await o.model.findByIdAndUpdate(req.params.id, { status: 'draft' }, { returnDocument: 'after' });
        if (!doc) throw new HttpError(404, 'Not found', 'not_found');
        await audit({ actorId: userId(req), action: `${o.entity}.unpublish`, entity: o.entity, entityId: String(doc._id) });
        await after(doc);
        res.json({ item: doc });
      }),
    );
  }

  if (o.revisions) {
    r.get(
      '/:id/revisions',
      read,
      asyncHandler(async (req, res) => {
        res.json({ items: await PageRevision.find({ entity: o.entity, entityId: req.params.id }).sort({ version: -1 }).limit(50).select('version authorId note createdAt').populate('authorId', 'fullName').lean() });
      }),
    );
    r.post(
      '/:id/revisions/:version/restore',
      write,
      asyncHandler(async (req, res) => {
        const rev = await PageRevision.findOne({ entity: o.entity, entityId: req.params.id, version: Number(req.params.version) });
        const doc = await o.model.findById(req.params.id);
        if (!rev || !doc) throw new HttpError(404, 'Revision not found', 'not_found');
        await saveRevision(o.entity, doc, userId(req), `Before restoring v${rev.version}`);
        const { _id, createdAt, updatedAt, ...data } = rev.data as any;
        doc.set({ ...data, status: 'draft' }); // restored content goes back through review
        await doc.save();
        await audit({ actorId: userId(req), action: `${o.entity}.restore_revision`, entity: o.entity, entityId: String(doc._id), summary: `v${rev.version}` });
        res.json({ item: doc });
      }),
    );
  }
  return r;
}

function canPublish(req: Request, resource: string) {
  return hasPermission((req.user?.roles ?? []) as Role[], `${resource}:publish`);
}
