// CMS wording of one training area over the approved data sets.
import type { Expertise } from './expertise';
import type { Specialisation } from './placements';
import { EXPERIENCE, TRAINER_PROFILE } from './trainers';
import type { FamilyId } from './types';

export const FAMILY_IDS: FamilyId[] = ['hr', 'dm', 'fin', 'scm', 'mkt', 'ops', 'hcm', 'ib', 'cr', 'pharma', 'it', 'ai', 'cloud', 'ds', 'ent'];

// ── Training areas ─────────────────────────────────────────────────────────
export interface FamilyCopy {
  heading: string;
  body: string;
  experience: string;
  label: string;
  duties: string[];
  skills: string[];
  stages: string[];
  modules: { t: string; apply: string; learn: string; skills: string[]; activities: string[]; tools: string; career: string }[];
  roles: string[];
  interview: string[];
  industries: string[];
  pathways: { stage: string; roles: string }[];
  skillGroups: { name: string; items: string[] }[];
  projects: string[];
}
/** Data sets are passed in so a page that needs only one of them does not load the others. */
export function familyDefaults(id: FamilyId, data: { EXPERTISE?: Record<FamilyId, Expertise[]>; STAGE_EXAMPLES?: Record<FamilyId, readonly string[]>; SPECIALISATIONS?: Specialisation[] }): FamilyCopy {
  const spec = data.SPECIALISATIONS?.find((s) => s.id === id);
  return {
    heading: TRAINER_PROFILE[id].heading,
    body: TRAINER_PROFILE[id].body,
    experience: EXPERIENCE[id].confirmed ? EXPERIENCE[id].range : '',
    label: spec?.label ?? '',
    duties: spec?.duties ?? [],
    skills: spec?.skills ?? [],
    stages: [...(data.STAGE_EXAMPLES?.[id] ?? [])],
    modules: (data.EXPERTISE?.[id] ?? []).map((e) => ({ t: e.t, apply: e.apply, learn: e.learn, skills: e.skills ?? e.tools.split(/,\s*/).filter(Boolean), activities: e.activities ?? [e.activity], tools: e.tools, career: e.career })),
    roles: spec?.roles ?? [],
    interview: spec?.interview ?? [],
    industries: spec?.industries ?? [],
    pathways: spec?.tech?.pathways ?? [],
    skillGroups: spec?.tech?.skillGroups ?? [],
    projects: spec?.tech?.projects ?? [],
  };
}
/** A specialisation with the CMS wording applied. */
export const applySpecialisation = (s: Specialisation, o?: Partial<FamilyCopy>): Specialisation =>
  o
    ? {
        ...s,
        label: o.label ?? s.label,
        duties: o.duties ?? s.duties,
        skills: o.skills ?? s.skills,
        roles: o.roles ?? s.roles,
        interview: o.interview ?? s.interview,
        industries: o.industries ?? s.industries,
        ...(s.tech ? { tech: { ...s.tech, pathways: o.pathways ?? s.tech.pathways, skillGroups: o.skillGroups ?? s.tech.skillGroups, projects: o.projects ?? s.tech.projects } } : {}),
      }
    : s;
