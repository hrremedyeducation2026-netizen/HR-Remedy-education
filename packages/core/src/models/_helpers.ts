import mongoose, { Schema, type Model, type SchemaDefinition } from 'mongoose';
import { PUBLICATION_STATUSES } from '@hrri/shared';

export const { Types } = mongoose;
export type ObjectId = mongoose.Types.ObjectId;

/** Reuse a model during hot reloads/tests instead of recompiling. */
export function model<T>(name: string, schema: Schema<T>, collection?: string): Model<T> {
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, schema, collection);
}

export const publishable = {
  status: { type: String, enum: PUBLICATION_STATUSES, default: 'draft', index: true },
  publishAt: { type: Date, default: null },
  publishedAt: { type: Date, default: null },
  deletedAt: { type: Date, default: null, index: true },
} satisfies SchemaDefinition;

export const seoFields = new Schema(
  {
    title: { type: String, maxlength: 120 },
    description: { type: String, maxlength: 320 },
    h1: { type: String, maxlength: 200 },
    primaryKeyword: { type: String, maxlength: 120, lowercase: true, trim: true },
    secondaryKeywords: { type: [String], default: [] },
    ogImage: String,
    canonical: String,
    noindex: { type: Boolean, default: false },
    includeInSitemap: { type: Boolean, default: true },
  },
  { _id: false },
);

export const faqSchema = new Schema({ q: { type: String, required: true }, a: { type: String, required: true } }, { _id: false });

export const opts = { timestamps: true, versionKey: false } as const;

/** Mongoose `toJSON` that exposes `id` and hides internals. */
export function cleanJson(schema: Schema, hide: string[] = []) {
  schema.set('toJSON', {
    virtuals: true,
    transform(_doc, ret: Record<string, unknown>) {
      // Expose both `_id` and `id` as strings so hydrated and lean (aggregate/find().lean()) responses look the same to clients.
      ret._id = String(ret._id);
      ret.id = ret._id;
      delete ret.__v;
      for (const h of hide) delete ret[h];
      return ret;
    },
  });
}
