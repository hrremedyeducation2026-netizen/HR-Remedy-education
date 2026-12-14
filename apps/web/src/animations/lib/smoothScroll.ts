import type Lenis from 'lenis';

/** Shared Lenis instance so dialogs can pause smooth scrolling while they are open. */
let instance: Lenis | null = null;
let locks = 0;

export function setLenis(l: Lenis | null) {
  instance = l;
  if (l && locks > 0) l.stop();
}

export function getLenis() {
  return instance;
}

/** Call when a modal/drawer opens; returns the matching release function. */
export function lockScroll(): () => void {
  locks += 1;
  instance?.stop();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) instance?.start();
  };
}
