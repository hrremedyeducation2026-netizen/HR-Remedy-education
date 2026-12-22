'use client';

import { useEffect } from 'react';

/** After a form posts back to `page#id`, moves keyboard focus to that element (or, if it is disabled, its card). */
export function FocusHash() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const el = document.getElementById(id) as HTMLElement | null;
    const target = el && !(el as HTMLButtonElement).disabled ? el : (el?.closest('[tabindex="-1"]') as HTMLElement | null);
    target?.focus();
  }, []);
  return null;
}
