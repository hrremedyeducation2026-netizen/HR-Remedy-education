import 'server-only';
import { cache } from 'react';
import { withFoundingYear } from '@hrri/shared';
import { publicAnswer } from '@/lib/cms/public-answer';
import { cmsDocs } from '@/lib/cms/read';
import { fromCms } from '@/lib/data';
import { COMPANIES } from '@/lib/proto/legacy';
import { contactDetails, CONTACT_COPY } from '@/lib/proto/contact';
import { CLIENT_QUOTES, GENERAL_FAQS, STUDENT_VIDEOS } from '@/lib/proto/content';
import { ACHIEVEMENTS, CERTIFICATIONS, STUDENT_SUCCESS } from '@/lib/proto/legacy-content';
import { awardsFromDocs, certificationsFromDocs, orgHidden, quotesFromDocs, studentsFromDocs, videosFromDocs, type SiteContent } from '@/lib/proto/site-content';
import { techOverride } from '@/lib/proto/technology';
import { sameValue as same } from '@/lib/same-value';
import { getSharedCopy } from './visual/server';
import { SHARED_TEMPLATES } from './visual/shared-templates';

/** Compares records by what visitors see, ignoring ids and order-independent bookkeeping. */
const pickKeys = (rows: readonly object[], keys: string[]) => rows.map((r) => keys.map((k) => (r as Record<string, unknown>)[k] ?? ''));

/** Mapped records, or undefined when the CMS has none or they match the built-in list. */
function changed<T extends object>(rows: T[] | null | undefined, builtIn: readonly object[], keys: string[]): T[] | undefined {
  return rows?.length && !same(pickKeys(rows, keys), pickKeys(builtIn, keys)) ? rows : undefined;
}

/**
 * CMS changes to content shared by several pages, for the public layout. Only differences from the
 * built-in values are returned; null when there are none. Read errors fall back to the built-in copy.
 */
export const getSiteContent = cache(async (): Promise<SiteContent | null> => {
  if (!(await fromCms())) return null;
  const [shared, awards, certs, stories, quotes] = await Promise.all([Promise.all(SHARED_TEMPLATES.map((t) => getSharedCopy(t.id))), cmsDocs('award'), cmsDocs('certification'), cmsDocs('success_story'), cmsDocs('testimonial')]);
  const out: SiteContent = { copy: {} };
  let tools: any[] = [];
  let areas: any[] = [];
  SHARED_TEMPLATES.forEach((t, i) => {
    for (const s of t.sections) {
      const values = shared[i].copy[s.id];
      if (s.id === 'technology') tools = values.tools;
      else if (s.id === 'tech-areas') areas = values.areas;
      else if (s.id === 'milestones') continue; // getMilestones() below: these rows hold editors’ notes
      else {
        const diff = Object.fromEntries(s.fields.filter((f) => !same(values[f.id], f.default)).map((f) => [f.id, values[f.id]]));
        if (Object.keys(diff).length) out.copy[s.id] = diff;
      }
    }
  });
  // Only names that match a listed organisation count as hidden, so the public total stays exact.
  const orgs = out.copy.organisations;
  if (orgs?.hidden) orgs.hidden = COMPANIES.map((c) => c.displayName || c.name).filter((n) => orgHidden(orgs, n));
  out.tech = techOverride(tools, areas);
  out.awards = changed(awards && awardsFromDocs(awards), ACHIEVEMENTS.awards, ['year', 'title', 'issuer', 'area']);
  out.certifications = changed(certs && certificationsFromDocs(certs), CERTIFICATIONS, ['title', 'mark', 'publicLabel']);
  out.students = changed(stories && studentsFromDocs(stories, STUDENT_SUCCESS), STUDENT_SUCCESS, ['name', 'photo']);
  out.videos = changed(stories && videosFromDocs(stories), STUDENT_VIDEOS, ['id', 'area', 'n', 'thumb']);
  out.quotes = changed(quotes && quotesFromDocs(quotes), CLIENT_QUOTES, ['name', 'text']);
  for (const k of Object.keys(out) as (keyof SiteContent)[]) if (out[k] === undefined) delete out[k];
  return Object.keys(out.copy).length || Object.keys(out).length > 1 ? out : null;
});

/** Contact details for server components, metadata and structured data. */
export async function getContact() {
  return contactDetails({ ...CONTACT_COPY, ...(await getSiteContent())?.copy.contact });
}

/** Company milestones for visitors. The source of a fact, and a milestone that is still to be confirmed, stay on the server. */
export async function getMilestones(): Promise<{ year: string; title: string; text: string }[]> {
  const { items } = (await getSharedCopy('shared-people')).copy.milestones;
  return (items as { year: string; title: string; text: string; confirm?: boolean }[]).filter((m) => !m.confirm).map(({ year, title, text }) => ({ year, title, text }));
}

export async function getStudentVideos() {
  return (await getSiteContent())?.videos ?? STUDENT_VIDEOS;
}

/** General questions (home page teaser and placements), from the FAQs list when it holds any. */
export async function getGeneralFaqs(): Promise<{ q: string; a: string }[]> {
  const rows = (await fromCms()) ? (await cmsDocs('faq'))?.filter((f) => f.group === 'general').map((f) => ({ q: String(f.question), a: withFoundingYear(publicAnswer(f.answer)) })) : null;
  return rows?.length ? rows : GENERAL_FAQS;
}
