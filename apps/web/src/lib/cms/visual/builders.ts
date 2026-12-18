import type { FieldSpec, LinkValue } from './spec';

// ── Field builders ─────────────────────────────────────────────────────────
export const text = (id: string, label: string, def: string, max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'text', default: def, max, ...extra });
export const area = (id: string, label: string, def: string, max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'textarea', default: def, max, ...extra });
export const num = (id: string, label: string, def: number | null, max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'number', default: def, max, min: 0, ...extra });
export const lines = (id: string, label: string, def: string[], max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'lines', default: def, max, ...extra });
export const link = (id: string, label: string, def: LinkValue, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'link', default: def, ...extra });
export const image = (id: string, label: string, src: string, alt = '', extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'image', default: { src, alt, decorative: false, caption: '', focalX: 50, focalY: 50 }, ...extra });
export const items = (id: string, label: string, itemLabel: string, itemFields: FieldSpec[], def: Record<string, unknown>[], max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'items', itemLabel, itemFields, default: def, max, ...extra });
export const linkItems = (id: string, label: string, def: [string, string][], max = 20) =>
  items(id, label, 'link', [text('label', 'Label', '', 60, { required: true }), text('href', 'Destination', '', 300, { required: true, hint: 'A site path like /about or a full https:// link.' })], def.map(([l, h]) => ({ label: l, href: h })), max);
