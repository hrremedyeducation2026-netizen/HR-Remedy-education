import MILESTONES from './data/company-milestones.json';

/**
 * Company milestones with the editors' notes: the source, and whether a fact is still to be confirmed. For the CMS and the server
 * only. Do not import this from a client component: visitors get the list from getMilestones() in lib/cms/site-content.ts.
 */
export const MILESTONES_COPY = {
  items: MILESTONES.map((m) => ({ year: String(m.year), title: m.title, text: m.text, source: m.source, confirm: m.status === 'confirm' })),
};
