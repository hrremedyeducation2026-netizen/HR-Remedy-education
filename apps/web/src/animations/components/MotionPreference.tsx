'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'hrri-motion';

/** Applied in <head> before first paint so a stored preference never flashes motion. */
export const MOTION_PREF_SCRIPT = `try{if(localStorage.getItem('${KEY}')==='reduce')document.documentElement.dataset.motion='reduce'}catch(e){}`;

/**
 * Unobtrusive site-level motion preference (footer). Replaces the visible pause buttons that used to sit
 * on the hero and logo marquees: one switch stops every decorative animation, the 3D background and the
 * logo scrolling, and is remembered on this device. The operating-system setting is always respected too.
 */
function subscribeOs(cb: () => void) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  return () => mo.disconnect();
}

export function MotionPreference() {
  const reduced = useSyncExternalStore(subscribe, () => document.documentElement.dataset.motion === 'reduce', () => false);
  const os = useSyncExternalStore(subscribeOs, () => matchMedia('(prefers-reduced-motion: reduce)').matches, () => false);
  const toggle = () => {
    const next = !reduced;
    if (next) document.documentElement.dataset.motion = 'reduce';
    else delete document.documentElement.dataset.motion;
    try {
      if (next) localStorage.setItem(KEY, 'reduce');
      else localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: preference lasts for this page view */
    }
  };
  return (
    <button
      type="button"
      className="motion-pref"
      aria-pressed={reduced || os}
      onClick={toggle}
      title={os ? 'Motion is already reduced by your device settings' : undefined}
    >
      Reduce motion{os ? <span className="sr-only"> (already on in your device settings)</span> : null}
    </button>
  );
}
