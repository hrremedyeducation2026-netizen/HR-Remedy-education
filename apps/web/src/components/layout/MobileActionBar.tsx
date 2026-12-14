'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { track } from '@/lib/analytics';
import { PHONE_HREF, WHATSAPP_HREF } from '@/lib/site';
import { IconPhone, IconWhatsApp } from '../ui/icons';

/** Sticky call / WhatsApp / enquire bar on small screens. Hidden inside dashboards and checkout. */
export function MobileActionBar() {
  const pathname = usePathname();
  if (/^\/(dashboard|admin|counsellor|trainer|checkout|login|register)/.test(pathname)) return null;
  return (
    <nav aria-label="Quick contact" className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-3 gap-2">
        <li>
          <a href={PHONE_HREF} onClick={() => track('phone_click', { location: 'mobile_bar' })} className="flex h-12 flex-col items-center justify-center rounded-xl text-xs font-semibold text-brand-800 hover:bg-brand-50">
            <IconPhone size={18} /> Call
          </a>
        </li>
        <li>
          <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { location: 'mobile_bar' })} className="flex h-12 flex-col items-center justify-center rounded-xl text-xs font-semibold text-brand-800 hover:bg-brand-50">
            <IconWhatsApp size={18} /> WhatsApp<span className="sr-only"> (opens in new tab)</span>
          </a>
        </li>
        <li>
          <Link href="/counselling" onClick={() => track('cta_click', { location: 'mobile_bar', cta: 'counselling' })} className="flex h-12 items-center justify-center rounded-xl bg-brand-700 px-2 text-center text-xs font-semibold text-white hover:bg-brand-800">
            Talk to a Counsellor
          </Link>
        </li>
      </ul>
    </nav>
  );
}
