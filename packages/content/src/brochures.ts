import type { Faq, ModuleOutline, Programme } from '@hrri/shared';
import b0 from '../data/brochures/advanced-hr-practices.json' with { type: 'json' };
import b1 from '../data/brochures/brand-management.json' with { type: 'json' };
import b2 from '../data/brochures/data-analytics.json' with { type: 'json' };
import b3 from '../data/brochures/digital-marketing-with-ai.json' with { type: 'json' };
import b4 from '../data/brochures/entrepreneurship-training.json' with { type: 'json' };
import b5 from '../data/brochures/generalist.json' with { type: 'json' };
import b6 from '../data/brochures/medical-coding.json' with { type: 'json' };
import b7 from '../data/brochures/pg-diploma-clinical-research.json' with { type: 'json' };
import b8 from '../data/brochures/pg-diploma-data-science.json' with { type: 'json' };
import b9 from '../data/brochures/pg-diploma-hrm.json' with { type: 'json' };
import b10 from '../data/brochures/pg-diploma-pharma-management.json' with { type: 'json' };
import b11 from '../data/brochures/production-manufacturing.json' with { type: 'json' };
import b12 from '../data/brochures/quality-control-assurance.json' with { type: 'json' };
import b13 from '../data/brochures/sales-marketing.json' with { type: 'json' };

/**
 * Official-brochure content (extracted from the HR Remedy brochures, kept in the brochure's own words).
 * "enrich" overlays a published programme with its brochure curriculum and facts. It never replaces a
 * published title, summary, duration, fee or contact value; a missing duration is filled only when the
 * brochure states one. "new" describes a programme that is not in the catalogue yet and is built as a draft.
 */
export interface BrochureOverlay {
  slug: string;
  categorySlug: string;
  action: 'enrich' | 'new';
  source: string;
  fields: {
    title?: string;
    shortTitle?: string;
    summary?: string;
    seoDescription?: string;
    duration?: string;
    certificate?: string;
    modules: ModuleOutline[];
    highlights?: string[];
    tools?: string[];
    projects?: string[];
    careerNote?: string;
    assessment?: string;
    brochureSource?: string;
  };
  fillIfEmpty?: { duration?: string };
  appendSuits?: string[];
}

export const BROCHURE_OVERLAYS = [b0, b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13] as unknown as BrochureOverlay[];

export type { Faq };

const uniq = (a: string[]) => [...new Set(a)];

export function applyBrochure(p: Programme, o: BrochureOverlay): Programme {
  const f = o.fields;
  const missing = p.missingInfo.filter((m) => !/syllabus/i.test(m) && !(m === 'Duration' && (p.duration || o.fillIfEmpty?.duration)));
  return {
    ...p,
    modules: f.modules,
    highlights: f.highlights ?? p.highlights,
    tools: f.tools?.length ? f.tools : p.tools,
    projects: f.projects?.length ? f.projects : p.projects,
    careerNote: f.careerNote ?? p.careerNote,
    assessment: f.assessment ?? p.assessment,
    brochureSource: f.brochureSource ?? o.source,
    duration: p.duration ?? o.fillIfEmpty?.duration ?? null,
    suits: uniq([...p.suits, ...(o.appendSuits ?? [])]),
    verification: 'source_checked',
    sourceNotes: `${p.sourceNotes} Curriculum and facts imported from the official brochure (${o.source}).`,
    missingInfo: missing,
  };
}
