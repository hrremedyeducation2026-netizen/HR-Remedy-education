import type { TrainingCategory } from '@hrri/shared';
import type { ProgrammeView } from './data';

/**
 * What browser components get to know about a programme. Whatever a page hands to a browser component is sent with the
 * page, so a full programme (syllabus, questions, careers) must not go to a card or a form.
 */
const pick =
  <K extends keyof ProgrammeView>(...keys: K[]) =>
  (p: Pick<ProgrammeView, K>) =>
    Object.fromEntries(keys.map((k) => [k, p[k]])) as Pick<ProgrammeView, K>;

const CHOICE = ['code', 'slug', 'title', 'categorySlug'] as const;
const CARD = [...CHOICE, 'summary', 'image', 'thumbnail', 'duration', 'modes'] as const;

const toChoice = pick(...CHOICE);
/** A course card. */
export const toCard = pick(...CARD);
/** A course card that the homepage explorer can search, and the career path can describe. */
export const toExplorerCard = pick(...CARD, 'shortTitle', 'keywords', 'tools', 'learn', 'practise', 'projects', 'verification', 'featured');

export type ProgrammeChoice = ReturnType<typeof toChoice>;
export type CourseCardProgramme = ReturnType<typeof toCard>;
export type ExplorerProgramme = ReturnType<typeof toExplorerCard>;

/** The list of courses, by area, that an enquiry form offers. */
export const enquiryChoices = (c: { programmes: ProgrammeView[]; categories: TrainingCategory[] }) => ({
  programmes: c.programmes.map(toChoice),
  categories: c.categories.map(({ slug, name }) => ({ slug, name })),
});
