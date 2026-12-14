import type { Model } from 'mongoose';
import { paginationSchema, type Paginated } from '@hrri/shared';

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function paginate<T>(
  model: Model<any>,
  filter: Record<string, unknown>,
  query: unknown,
  opts: { searchFields?: string[]; defaultSort?: Record<string, 1 | -1>; sortable?: string[]; select?: string; populate?: any; lean?: boolean } = {},
): Promise<Paginated<T>> {
  const { page, limit, q, sort } = paginationSchema.parse(query);
  const f: Record<string, unknown> = { ...filter };
  if (q && opts.searchFields?.length) {
    const rx = new RegExp(escapeRegex(q), 'i');
    f.$or = opts.searchFields.map((field) => ({ [field]: rx }));
  }
  let sortSpec: Record<string, 1 | -1> = opts.defaultSort ?? { createdAt: -1 };
  if (sort) {
    const desc = sort.startsWith('-');
    const field = sort.replace(/^-/, '');
    if (!opts.sortable || opts.sortable.includes(field)) sortSpec = { [field]: desc ? -1 : 1, _id: 1 };
  }
  let qry = model.find(f).sort(sortSpec).skip((page - 1) * limit).limit(limit);
  if (opts.select) qry = qry.select(opts.select);
  if (opts.populate) qry = qry.populate(opts.populate);
  const [items, total] = await Promise.all([qry.exec(), model.countDocuments(f)]);
  return { items: items.map((d: any) => (typeof d.toJSON === 'function' ? d.toJSON() : d)), page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
}
