import { Schema } from 'mongoose';
import { ROLES, type Role } from '@hrri/shared';
import { cleanJson, model, opts, type ObjectId } from './_helpers';

export interface IUser {
  _id: ObjectId;
  fullName: string;
  email: string;
  mobile?: string;
  passwordHash: string;
  roles: Role[];
  emailVerifiedAt?: Date | null;
  active: boolean;
  city?: string;
  qualification?: string;
  savedProgrammes: string[];
  mfaEnabled: boolean;
  mfaSecret?: string | null;
  lastLoginAt?: Date | null;
  failedLogins: number;
  lockedUntil?: Date | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    mobile: { type: String, index: true },
    passwordHash: { type: String, required: true, select: false },
    roles: { type: [String], enum: ROLES, default: ['student'], index: true },
    emailVerifiedAt: { type: Date, default: null },
    active: { type: Boolean, default: true },
    city: String,
    qualification: String,
    /** Bounded: UI caps saved programmes at 50. */
    savedProgrammes: { type: [String], default: [], validate: [(v: string[]) => v.length <= 50, 'Too many saved programmes'] },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, default: null, select: false },
    lastLoginAt: Date,
    failedLogins: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  opts,
);
UserSchema.index({ fullName: 'text', email: 'text' });
cleanJson(UserSchema, ['passwordHash', 'mfaSecret']);
export const User = model<IUser>('User', UserSchema, 'users');

/** Server-side sessions. The cookie holds a random token; only its SHA-256 hash is stored. */
export interface ISession {
  _id: ObjectId;
  tokenHash: string;
  userId: ObjectId;
  roles: Role[];
  expiresAt: Date;
  lastSeenAt: Date;
  ip?: string;
  userAgent?: string;
  mfaVerified: boolean;
  createdAt: Date;
}
const SessionSchema = new Schema<ISession>(
  {
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    roles: [String],
    expiresAt: { type: Date, required: true },
    lastSeenAt: { type: Date, default: Date.now },
    ip: String,
    userAgent: String,
    mfaVerified: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Session = model<ISession>('Session', SessionSchema, 'sessions');

/** Email verification and password reset tokens (combined collection: verificationTokens + passwordResetTokens). */
export interface IAuthToken {
  _id: ObjectId;
  kind: 'verify_email' | 'reset_password';
  tokenHash: string;
  userId: ObjectId;
  expiresAt: Date;
  usedAt?: Date | null;
}
const AuthTokenSchema = new Schema<IAuthToken>(
  {
    kind: { type: String, enum: ['verify_email', 'reset_password'], required: true },
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  opts,
);
AuthTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const AuthToken = model<IAuthToken>('AuthToken', AuthTokenSchema, 'authTokens');
