'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { BRAND } from '@hrri/shared';
import { PHONE_HREF, PRIMARY_NAV, WHATSAPP_HREF } from '@/lib/site';
import { buttonClass } from '../ui/Button';
import { IconArrowRight, IconChevronDown, IconClose, IconMenu, IconPhone, IconSearch, IconWhatsApp } from '../ui/icons';
import { SearchDialog, type SearchIndex } from './SearchDialog';

export type { SearchIndex };

export interface MenuCategory {
  slug: string;
  name: string;
  intro: string;
  total: number;
  programmes: { title: string; href: string }[];
}

/** Focusable elements inside a container, for focus trapping. */
const focusables = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((x) => !x.hasAttribute('inert') && x.offsetParent !== null);

export function HeaderNav({ menu, searchIndex }: { menu: MenuCategory[]; searchIndex: SearchIndex }) {
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [active, setActive] = useState(menu[0]?.slug);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const megaId = useId();
  const drawerId = useId();
  const megaRef = useRef<HTMLDivElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [navPath, setNavPath] = useState(pathname);
  if (navPath !== pathname) {
    setNavPath(pathname);
    setMegaOpen(false);
    setDrawerOpen(false);
  }

  const closeMega = useCallback((returnFocus = false) => {
    setMegaOpen(false);
    if (returnFocus) megaButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeMega(true);
    const onClick = (e: MouseEvent) => {
      if (!megaRef.current?.contains(e.target as Node) && !megaButtonRef.current?.contains(e.target as Node)) closeMega();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [megaOpen, closeMega]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const el = drawerRef.current!;
    focusables(el)[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        drawerButtonRef.current?.focus();
      }
      if (e.key === 'Tab') {
        const f = focusables(el);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const activeCat = menu.find((m) => m.slug === active) ?? menu[0];
  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <nav aria-label="Main" className="ml-auto hidden items-center gap-0.5 xl:flex xl:gap-1">
        <Link href="/" aria-current={isCurrent('/') ? 'page' : undefined} className={`inline-flex h-10 items-center rounded-full px-3 text-[0.9rem] font-medium whitespace-nowrap transition-colors hover:bg-brand-50 ${isCurrent('/') ? 'text-brand-700' : 'text-ink'}`}>
          Home
        </Link>
        <div
          className="relative"
          onMouseEnter={() => {
            if (closeTimer.current) clearTimeout(closeTimer.current);
            setMegaOpen(true);
          }}
          onMouseLeave={() => {
            closeTimer.current = setTimeout(() => setMegaOpen(false), 180);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMegaOpen(false);
          }}
        >
          <button
            ref={megaButtonRef}
            type="button"
            aria-expanded={megaOpen}
            aria-controls={megaId}
            onClick={() => setMegaOpen((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setMegaOpen(true);
                requestAnimationFrame(() => megaRef.current && focusables(megaRef.current)[0]?.focus());
              }
            }}
            className={`inline-flex h-10 items-center gap-1 rounded-full px-3 text-[0.9rem] font-medium whitespace-nowrap transition-colors hover:bg-brand-50 ${isCurrent('/training') ? 'text-brand-700' : 'text-ink'}`}
          >
            Practical Training <IconChevronDown size={15} className={`transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
          </button>
          <div
            ref={megaRef}
            id={megaId}
            hidden={!megaOpen}
            className="fixed inset-x-0 top-[6.75rem] z-40 border-b border-line bg-white shadow-[var(--shadow-lift)]"
            onKeyDown={(e) => e.key === 'Escape' && closeMega(true)}
          >
            <div className="container-page grid grid-cols-12 gap-8 py-8">
              <ul className="col-span-4 space-y-1 border-r border-line pr-6" aria-label="Training areas">
                {menu.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/training/${c.slug}`}
                      onMouseEnter={() => setActive(c.slug)}
                      onFocus={() => setActive(c.slug)}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 transition-colors ${active === c.slug ? 'bg-brand-50 text-brand-800' : 'text-ink hover:bg-tint'}`}
                    >
                      <span className="font-medium">{c.name}</span>
                      <IconArrowRight size={15} className="text-brand-700" />
                    </Link>
                  </li>
                ))}
                <li className="pt-3">
                  <Link href="/training" className="inline-flex items-center gap-1.5 px-4 text-sm font-semibold text-brand-700 hover:underline">
                    All practical training <IconArrowRight size={16} />
                  </Link>
                </li>
              </ul>
              {activeCat && (
                <div className="col-span-5">
                  <p className="font-serif text-2xl text-ink">{activeCat.name}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{activeCat.intro}</p>
                  <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
                    {activeCat.programmes.map((p) => (
                      <li key={p.href}>
                        <Link href={p.href} className="text-[0.95rem] text-ink-soft hover:text-brand-700 hover:underline">
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/training/${activeCat.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                    Explore {activeCat.name.toLowerCase()} <IconArrowRight size={16} />
                  </Link>
                </div>
              )}
              <div className="col-span-3 rounded-2xl bg-brand-900 p-6 text-white">
                <p className="font-serif text-xl">Not sure where to start?</p>
                <p className="mt-2 text-sm text-white/80">A counsellor can match your background and goal to the right programme. Free, no obligation.</p>
                <Link href="/counselling" className={buttonClass('gold', 'sm', 'mt-5')}>
                  Talk to a counsellor
                </Link>
                <Link href="/free-student-tools/career-path-finder" className="mt-3 block text-sm text-white/85 underline underline-offset-4 hover:text-white">
                  Or take the 3-minute career quiz
                </Link>
              </div>
            </div>
          </div>
        </div>
        {PRIMARY_NAV.slice(2).map((n) => (
          <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined} className={`inline-flex h-10 items-center rounded-full px-3 text-[0.9rem] font-medium whitespace-nowrap transition-colors hover:bg-brand-50 ${isCurrent(n.href) ? 'text-brand-700' : 'text-ink'}`}>
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-1.5 xl:ml-2">
        <button type="button" onClick={() => setSearchOpen(true)} className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-brand-50" aria-label="Search practical training">
          <IconSearch />
        </button>
        <Link href="/counselling" className={buttonClass('primary', 'sm', 'hidden sm:inline-flex whitespace-nowrap')}>
          Talk to a Counsellor
        </Link>
        <button
          ref={drawerButtonRef}
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-brand-50 xl:hidden"
          aria-expanded={drawerOpen}
          aria-controls={drawerId}
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
        >
          <IconMenu />
        </button>
      </div>

      {/* Mobile & tablet drawer */}
      <div id={drawerId} hidden={!drawerOpen} className="fixed inset-0 z-50 xl:hidden">
        <div className="absolute inset-0 bg-brand-950/50" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
        <div ref={drawerRef} role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-y-0 right-0 flex w-[min(24rem,100%)] flex-col overflow-y-auto bg-white shadow-2xl">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <span className="font-serif text-lg text-brand-800">Menu</span>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full hover:bg-brand-50"
              aria-label="Close menu"
              onClick={() => {
                setDrawerOpen(false);
                drawerButtonRef.current?.focus();
              }}
            >
              <IconClose />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 px-4 py-4">
            <p className="eyebrow px-2 pb-2">Practical training</p>
            <ul className="space-y-0.5">
              {menu.map((c) => (
                <li key={c.slug}>
                  <Link href={`/training/${c.slug}`} className="flex items-center justify-between rounded-lg px-2 py-2.5 text-[0.95rem] font-medium text-ink hover:bg-tint">
                    {c.name} <IconArrowRight size={15} className="text-brand-700" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 space-y-0.5 border-t border-line pt-4">
              {[...PRIMARY_NAV, { label: 'Upcoming batches', href: '/upcoming-batches' }, { label: 'Blog & Updates', href: '/blog' }, { label: 'Student login', href: '/login' }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined} className="block rounded-lg px-2 py-2.5 text-[0.95rem] text-ink hover:bg-tint">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-2 border-t border-line p-4">
            <Link href="/counselling" className={buttonClass('primary', 'md', 'w-full')}>
              Talk to a Counsellor
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <a href={PHONE_HREF} className={buttonClass('secondary', 'md')}>
                <IconPhone size={18} /> Call
              </a>
              <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md')}>
                <IconWhatsApp size={18} /> WhatsApp<span className="sr-only"> (opens in new tab)</span>
              </a>
            </div>
            <p className="pt-1 text-center text-xs text-ink-muted">{BRAND.phoneDisplay}</p>
          </div>
        </div>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} searchIndex={searchIndex} />
    </>
  );
}
