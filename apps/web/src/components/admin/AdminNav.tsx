'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Menu, X } from 'lucide-react';

export interface AdminNavGroup {
  label: string;
  items: { href: string; label: string }[];
}

/**
 * Sidebar navigation. Desktop: always visible. Mobile: a disclosure button reveals the same
 * list (no focus trap needed; it is in-flow content). aria-current marks the active page.
 */
export function AdminNav({ groups, footer }: { groups: AdminNavGroup[]; footer: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [prev, setPrev] = useState(pathname);
  if (prev !== pathname) {
    setPrev(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Return focus to the toggle if it was inside the menu that is about to be hidden.
      if (document.getElementById('admin-nav')?.contains(document.activeElement)) toggle.current?.focus();
      setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Links with a query or fragment (one editor page, one list section) are never marked as the current page.
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' : /[?#]/.test(href) ? false : pathname === href || (pathname.startsWith(`${href}/`) && !['/admin/training', '/admin/cms'].includes(href)));

  return (
    <>
      <button
        ref={toggle}
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-gold-300 lg:hidden"
        aria-expanded={open}
        aria-controls="admin-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        Menu
      </button>
      <nav id="admin-nav" aria-label="Admin" className={`${open ? 'block' : 'hidden'} lg:block`}>
        {groups.map((g) => (
          <div key={g.label} className="mt-5 first:mt-2">
            <p id={`nav-${g.label.replace(/\W+/g, '-').toLowerCase()}`} className="px-3 text-xs font-semibold text-gold-300">{g.label}</p>
            <ul aria-labelledby={`nav-${g.label.replace(/\W+/g, '-').toLowerCase()}`} className="mt-1 space-y-0.5">
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={active(i.href) ? 'page' : undefined}
                    className="block rounded-md px-3 py-2 text-[0.95rem] text-white/90 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-gold-300 aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-brand-950"
                  >
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="mt-6 border-t border-white/15 pt-4">{footer}</div>
      </nav>
    </>
  );
}
