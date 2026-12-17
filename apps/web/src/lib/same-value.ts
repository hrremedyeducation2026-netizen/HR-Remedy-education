/** Deep equality that ignores object key order (the database does not keep it). Plain JSON values only. */
const stable = (v: unknown): string =>
  JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
export const sameValue = (a: unknown, b: unknown) => stable(a) === stable(b);
