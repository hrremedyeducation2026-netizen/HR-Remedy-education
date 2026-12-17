// Pure helpers that map CMS records to the shapes the public components render, and the type of the
// overrides the public layout hands to client components. Absent always means: use the approved built-in value.
import type { Award, LogoItem } from './legacy-content';
import type { TechOverride } from './technology';

interface Img {
  src: string;
  alt: string;
}

// ── Organisations ──────────────────────────────────────────────────────────
export interface AddedOrganisation {
  name: string;
  logo: Img;
  industry: string;
  client: boolean;
  learners: boolean;
}
export interface OrganisationOverride {
  added?: AddedOrganisation[];
  hidden?: string[];
}
const norm = (s: string) => s.trim().toLowerCase();
export const orgHidden = (o: OrganisationOverride | undefined, name: string) => !!o?.hidden?.some((h) => norm(h) === norm(name));
export const orgLogo = (a: AddedOrganisation): LogoItem => ({ id: `cms-${norm(a.name).replace(/[^a-z0-9]+/g, '-')}`, name: a.name, logo: a.logo.src, dispW: 120, dispH: 48 });

// ── Records edited in the Content library ──────────────────────────────────
export interface CertificationView {
  id: string;
  title: string;
  mark: string;
  publicLabel: string;
  missing: string;
}
export interface StudentView {
  id: string;
  name: string;
  photo: string;
  w: number;
  h: number;
}
export interface VideoView {
  id: string;
  area: 'hr' | 'cr' | 'dm';
  n: number;
  thumb: string;
}
export interface QuoteView {
  name: string;
  text: string;
  source: string;
}
type Doc = Record<string, any>;
const AWARD_AREA_IDS = ['training', 'recruitment', 'hr-consulting'];

/** Awards are stored as "<issuer> · <area>" in the description (see scripts/cms/import-content.ts). */
export const awardsFromDocs = (docs: Doc[]): Award[] =>
  docs.map((d) => {
    const parts = String(d.description ?? '').split(' · ');
    const area = parts.length > 1 && AWARD_AREA_IDS.includes(parts[parts.length - 1].trim()) ? parts.pop()!.trim() : AWARD_AREA_IDS.includes(parts[0]?.trim()) ? parts.pop()!.trim() : 'training';
    return { id: String(d.slug), year: Number(d.year) || 0, title: String(d.title ?? ''), issuer: parts.join(' · '), area: area as Award['area'], panel: 0 };
  });
export const certificationsFromDocs = (docs: Doc[], known: CertificationView[]): CertificationView[] =>
  docs.map((d) => ({ id: String(d.slug), title: String(d.title ?? ''), mark: String(d.mark ?? ''), publicLabel: String(d.publicLabel ?? ''), missing: known.find((k) => k.title === d.title)?.missing ?? '' }));
export const studentsFromDocs = (docs: Doc[], known: StudentView[]): StudentView[] =>
  docs.filter((d) => d.photo && !d.youtubeId).map((d) => {
    const k = known.find((x) => x.name === d.name);
    return { id: String(d.slug), name: String(d.name ?? ''), photo: String(d.photo), w: k?.w ?? 320, h: k?.h ?? 320 };
  });
export function videosFromDocs(docs: Doc[]): VideoView[] {
  const fixed = (d: Doc) => Number(/^video-[a-z]+-(\d+)$/.exec(String(d.slug))?.[1]) || 0;
  const shown = docs.filter((d) => d.youtubeId);
  const used = new Set(shown.filter(fixed).map((d) => `${d.area} ${fixed(d)}`));
  return shown.map((d) => {
    // The imported slug keeps the number shown on the card (video-hr-3); a new video takes the next free one. No poster: the card shows a plain cover, never a YouTube request.
    let n = fixed(d);
    if (!n) for (n = 1; used.has(`${d.area} ${n}`); ) n++;
    used.add(`${d.area} ${n}`);
    return { id: String(d.youtubeId), area: d.area as VideoView['area'], n, thumb: String(d.poster ?? '') };
  });
}
export const quotesFromDocs = (docs: Doc[]): QuoteView[] => docs.filter((d) => d.context === 'client').map((d) => ({ name: String(d.name ?? ''), text: String(d.text ?? ''), source: String(d.sourceUrl ?? '') }));

/** Everything the public layout hands to client components. Absent keys mean "use the built-in value". */
export interface SiteContent {
  copy: Record<string, Record<string, any>>;
  tech?: TechOverride;
  awards?: Award[];
  certifications?: CertificationView[];
  students?: StudentView[];
  videos?: VideoView[];
  quotes?: QuoteView[];
}
