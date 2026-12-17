'use client';

import { createContext, useContext, useMemo } from 'react';
import { CONTACT_COPY, contactDetails, type ContactDetails } from '@/lib/proto/contact';
import type { SiteContent } from '@/lib/proto/site-content';

/**
 * CMS changes to content shared by several pages. The value is null until something is edited, so an
 * unedited site ships no extra data and renders exactly the built-in copy.
 */
const Ctx = createContext<SiteContent | null>(null);

export function SiteContentProvider({ value, children }: { value: SiteContent | null; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useSiteContent = () => useContext(Ctx);

/** Copy of one shared section: the approved defaults with the CMS changes applied. */
export function useSharedCopy<T extends object>(section: string, defaults: T): T {
  const o = useContext(Ctx)?.copy[section];
  return useMemo(() => (o ? { ...defaults, ...o } : defaults), [o, defaults]);
}

export function useContact(): ContactDetails {
  const c = useSharedCopy('contact', CONTACT_COPY);
  return useMemo(() => contactDetails(c), [c]);
}

/** Phone and email links for server components and places outside the provider’s own copy. */
export function ContactPhone(props: { className?: string; style?: React.CSSProperties; before?: React.ReactNode }) {
  const c = useContact();
  return (
    <a href={c.phoneHref} className={props.className} style={props.style}>
      {props.before}
      {c.phone}
    </a>
  );
}
export function ContactEmail({ className }: { className?: string }) {
  const c = useContact();
  return (
    <a href={c.mailHref} className={className}>
      {c.email}
    </a>
  );
}
export function ContactAddress() {
  return <>{useContact().address}</>;
}
