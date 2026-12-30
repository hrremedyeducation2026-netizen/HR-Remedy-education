/**
 * Answers without the notes that staff left in some records before launch.
 * shortcut: two known sentences; drop this once those records are edited.
 */
const STAFF_NOTES = /\s*(This prototype does not publish fees|Fees are not published until management approves them for the website)\./g;
export const publicAnswer = (a: unknown) => String(a).replace(STAFF_NOTES, '');
