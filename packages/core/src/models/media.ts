import { Schema } from 'mongoose';
import { MEDIA_APPROVAL, ORG_RELATIONSHIPS } from '@hrri/shared';
import { cleanJson, model, opts } from './_helpers';

/**
 * Metadata only — binaries live in object storage (local disk in development, S3-compatible in production).
 * Variants (resized AVIF/WebP) are listed by storage key.
 */
const MediaAssetSchema = new Schema(
  {
    assetId: { type: String, required: true, unique: true },
    originalFilename: String,
    displayName: { type: String, required: true },
    organizationName: String,
    url: { type: String, required: true },
    storageKey: { type: String, required: true, unique: true },
    variants: [{ width: Number, format: String, storageKey: String, url: String, bytes: Number, _id: false }],
    alt: { type: String, default: '' },
    width: Number,
    height: Number,
    bytes: Number,
    mime: String,
    category: { type: String, required: true, index: true },
    relationship: { type: String, enum: [...ORG_RELATIONSHIPS, null], default: null },
    source: String,
    sourceUrl: String,
    permissionStatus: { type: String, default: 'pending confirmation' },
    approval: { type: String, enum: MEDIA_APPROVAL, default: 'pending', index: true },
    displayPriority: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    focalPoint: { x: { type: Number, default: 0.5 }, y: { type: Number, default: 0.5 } },
    checksum: { type: String, required: true, index: true },
    synthetic: { type: Boolean, default: false, index: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null },
  },
  opts,
);
MediaAssetSchema.index({ category: 1, approval: 1, displayPriority: -1 });
MediaAssetSchema.index({ displayName: 'text', organizationName: 'text', alt: 'text' });
cleanJson(MediaAssetSchema);
export const MediaAsset = model('MediaAsset', MediaAssetSchema, 'mediaAssets');

/**
 * Organisations (clients, employers of learners, hiring partners…). `relationships` is small and bounded
 * (≤ 7 enum values), so it is embedded rather than modelled as a separate join collection.
 */
const OrganizationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    logoAssetId: { type: String, index: true },
    logoUrl: String,
    logoWidth: Number,
    logoHeight: Number,
    relationships: [{ type: String, enum: ORG_RELATIONSHIPS }],
    verifiedHiringPartner: { type: Boolean, default: false },
    evidence: String,
    source: String,
    approval: { type: String, enum: MEDIA_APPROVAL, default: 'pending' },
    homepageCurated: { type: Boolean, default: false },
    displayPriority: { type: Number, default: 0 },
    synthetic: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  opts,
);
OrganizationSchema.index({ relationships: 1, approval: 1, displayPriority: -1, name: 1 });
OrganizationSchema.index({ homepageCurated: 1, approval: 1 });
OrganizationSchema.index({ name: 'text' });
cleanJson(OrganizationSchema);
export const Organization = model('Organization', OrganizationSchema, 'organizations');
