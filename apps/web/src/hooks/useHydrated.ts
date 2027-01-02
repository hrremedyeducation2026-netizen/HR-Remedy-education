import { useSyncExternalStore } from 'react';

const never = () => () => {};

/** False in the server's HTML and until React runs the page, then true. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
