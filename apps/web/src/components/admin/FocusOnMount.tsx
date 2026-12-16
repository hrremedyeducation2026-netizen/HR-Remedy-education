'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Moves focus to a notice rendered after a server-action redirect. A role="status" element that
 * arrives with its text already in it is often not announced; focusing it is.
 */
export function FocusOnMount({ children, className, role }: { children: ReactNode; className: string; role?: 'status' | 'alert' }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: false }), []);
  return (
    <div ref={ref} tabIndex={-1} role={role} className={`${className} outline-none focus-visible:outline-2 focus-visible:outline-brand-700`}>
      {children}
    </div>
  );
}
