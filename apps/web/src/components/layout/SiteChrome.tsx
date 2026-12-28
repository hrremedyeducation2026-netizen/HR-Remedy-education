'use client';

import { isTrainingPath, publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Columns3,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { BRAND } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { SOCIAL_DEFAULTS, safeSocial } from '@/lib/social';
import { SocialLinks } from './SocialLinks';
import { Drawer, Logo } from '@/components/proto/ui';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { useContact } from '@/components/cms/SiteContent';
import { onToast, useProtoStore, type Toast } from '@/lib/proto/store';
import { MotionPreference } from '@/animations/components/MotionPreference';

export interface ChromeCategory {
  slug: string;
  name: string;
  shortName: string;
  intro: string;
  color: string;
  /** Soft tint of the category colour (menu and card backgrounds). */
  tint?: string;
  programmes: { title: string; href: string }[];
  total: number;
}

export interface SearchEntry {
  type: 'course' | 'category' | 'article' | 'page';
  title: string;
  to: string;
  sub: string;
  keywords?: string;
}

const SEARCH_EXAMPLES = ['HR', 'Payroll', 'SEO', 'Clinical Research', 'Medical Coding', 'Pharmacovigilance'];

/** Shared header/footer copy from the visual CMS (lib/cms/visual/templates.ts: shared-header, shared-footer). */
export type ChromeCopy = Record<string, Record<string, any>>;
type NavLink = { label: string; href: string };

function useOutside(ref: React.RefObject<HTMLElement | null>, on: boolean, close: () => void) {
  useEffect(() => {
    if (!on) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        ref.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
        close();
      }
    };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('keydown', k);
    };
  }, [on, ref, close]);
}

function MegaMenu({ categories, onClose, feat }: { categories: ChromeCategory[]; onClose: () => void; feat: Record<string, any> }) {
  const [catSlug, setCatSlug] = useState(categories[0]?.slug ?? 'hr');
  const listRef = useRef<HTMLDivElement>(null);
  // Hover intent between categories: a short delay stops the list flickering when the pointer crosses
  // other categories on its way to the programme list.
  const switchT = useRef(0);
  const preview = (slug: string, delay = 70) => {
    window.clearTimeout(switchT.current);
    switchT.current = window.setTimeout(() => setCatSlug(slug), delay);
  };
  useEffect(() => () => window.clearTimeout(switchT.current), []);
  const c = categories.find((x) => x.slug === catSlug) ?? categories[0];
  if (!c) return null;
  return (
    <div className="mega" role="region" aria-label="Practical training">
      <ul className="mega-cats">
        {categories.map((x) => (
          <li key={x.slug}>
            {/* The category name is a real link to its own page; hovering or focusing it previews its programmes. */}
            <Link
              href={publicPath(`/training/${x.slug}`)}
              className="mega-cat"
              data-active={x.slug === catSlug || undefined}
              style={{ ['--fam' as string]: x.color }}
              onPointerEnter={() => preview(x.slug)}
              onFocus={() => preview(x.slug, 0)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  setCatSlug(x.slug);
                  requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>('a')?.focus());
                }
              }}
              onClick={onClose}
            >
              <span className="fam-dot" style={{ ['--fam' as string]: x.color }} />
              <span className="mega-cat-name">{x.name}</span>
              <span className="mega-cat-n" aria-label={`${x.total} programmes`}>
                {x.total}
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link className="mega-cat mega-all" href="/training" onClick={onClose}>
            All Practical Training <ArrowRight size={16} aria-hidden />
          </Link>
        </li>
      </ul>
      <div className="mega-progs" style={{ ['--fam' as string]: c.color, ['--fam-t' as string]: c.tint }}>
        <p className="mega-progs-h">
          <Link href={publicPath(`/training/${c.slug}`)} onClick={onClose}>
            {c.name}
          </Link>
          <span>
            {c.total} {c.total === 1 ? 'programme' : 'programmes'}
          </span>
        </p>
        <div className="mega-list" id="mega-list" ref={listRef} key={c.slug}>
          {c.programmes.map((k, i) => (
            <Link key={k.href} href={k.href} onClick={onClose} style={{ ['--i' as string]: i }}>
              {k.title}
            </Link>
          ))}
        </div>
        <Link href={publicPath(`/training/${c.slug}`)} onClick={onClose} className="mega-more">
          Explore all {c.name} <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
      <div className="mega-feat">
        {feat.label ? (
          <span className="xs" style={{ color: 'var(--marigold-400)', fontWeight: 600 }}>
            {feat.label}
          </span>
        ) : null}
        <h4>{feat.heading}</h4>
        {feat.text ? (
          <p className="small" style={{ margin: 0, color: '#c9d6cb' }}>
            {feat.text}
          </p>
        ) : null}
        {feat.primary?.label && feat.primary.href ? (
          <Link href={feat.primary.href} onClick={onClose}>
            {feat.primary.label}
          </Link>
        ) : null}
        {feat.secondary?.label && feat.secondary.href ? (
          <Link href={feat.secondary.href} onClick={onClose}>
            {feat.secondary.label}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function SearchOverlay({ open, onClose, searchDocs }: { open: boolean; onClose: () => void; searchDocs: SearchEntry[] }) {
  const [q, setQ] = useState('');
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) setQ('');
  }
  const router = useRouter();
  const box = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const hits = useMemo(() => {
    const raw = q.trim().toLowerCase();
    if (!raw) return [];
    const terms = raw.split(/\s+/).filter(Boolean);
    return searchDocs
      .map((d) => {
        const t = d.title.toLowerCase();
        const body = `${d.sub} ${d.keywords ?? ''}`.toLowerCase();
        let score = 0;
        for (const term of terms) {
          if (t === term) score += 30;
          else if (t.startsWith(term)) score += 16;
          else if (t.includes(term)) score += 12;
          if (body.includes(term)) score += 4;
        }
        if (t.includes(raw)) score += 20;
        return { d, score: score && score + (d.type === 'course' ? 4 : 0) };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.d);
  }, [q, searchDocs]);

  /** Up and Down move the focus between the box and the suggestions. Tab works too: the suggestions are ordinary links. */
  const onArrow = (e: React.KeyboardEvent) => {
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const links = [...(list.current?.querySelectorAll('a') ?? [])];
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (!links.length || (at < 0 && e.key === 'ArrowUp')) return;
    e.preventDefault();
    (e.key === 'ArrowDown' ? links[at + 1] : (links[at - 1] ?? box.current))?.focus();
  };

  return (
    <Drawer open={open} onClose={onClose} title="Search">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!q.trim()) return;
          onClose();
          router.push(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <label htmlFor="so-q" className="sr-only">
          Search programmes, topics and articles
        </label>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-500)' }} aria-hidden />
          <input
            id="so-q"
            ref={box}
            type="search"
            data-autofocus
            className="input"
            style={{ paddingLeft: 42 }}
            placeholder="Try payroll, SEO, pharmacovigilance…"
            value={q}
            autoComplete="off"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onArrow}
          />
        </div>
      </form>
      {q === '' && (
        <div style={{ marginTop: 20 }}>
          <p className="small muted" style={{ fontWeight: 600 }}>
            Popular searches
          </p>
          <div className="row">
            {SEARCH_EXAMPLES.map((s) => (
              <button
                key={s}
                type="button"
                className="chip"
                onClick={() => {
                  setQ(s);
                  box.current?.focus();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="sr-only" role="status">
        {q.trim() ? (hits.length ? `${hits.length} suggestion${hits.length === 1 ? '' : 's'}` : 'No matches') : ''}
      </p>
      {/* Real links: Ctrl-click, middle click and the context menu work as on any page. onNavigate leaves those alone.
          role="list" keeps the list and its count in Safari, which drops them from an unstyled list. */}
      <ul id="so-list" ref={list} role="list" aria-label="Suggestions" hidden={hits.length === 0} onKeyDown={onArrow} style={{ listStyle: 'none', padding: 0, margin: '16px 0 0' }}>
        {hits.map((h) => (
          <li key={h.to}>
            <Link href={h.to} className="so-hit" onNavigate={onClose}>
              <span>
                <b>{h.title}</b>
                <br />
                <span className="xs muted">{h.sub}</span>
              </span>
              <span className="badge">{h.type === 'course' ? 'Programme' : h.type === 'category' ? 'Category' : h.type === 'article' ? 'Article' : 'Page'}</span>
            </Link>
          </li>
        ))}
      </ul>
      {q.trim() && hits.length === 0 && (
        <p className="muted">
          No matches for “{q}”. Try a broader word, or{' '}
          <Link href="/counselling" onNavigate={onClose}>
            ask a counsellor
          </Link>
          .
        </p>
      )}
      {hits.length > 0 && (
        <Link className="btn btn-soft btn-block" style={{ marginTop: 16 }} href={`/search?q=${encodeURIComponent(q)}`} onNavigate={onClose}>
          See all results for “{q}”
        </Link>
      )}
    </Drawer>
  );
}

/** A mobile-menu row whose label navigates and whose chevron (a separate button) expands the submenu. */
function Row({ label, href, id, expanded, onToggle, onNavigate, level = 1 }: { label: string; href: string; id: string; expanded: boolean; onToggle: () => void; onNavigate: () => void; level?: 1 | 2 }) {
  return (
    <div className={`m-row m-row-${level}`}>
      <Link href={href} onClick={onNavigate} className="m-row-link">
        {label}
      </Link>
      <button type="button" className="m-row-caret" aria-expanded={expanded} aria-controls={expanded ? id : undefined} aria-label={`${expanded ? 'Hide' : 'Show'} ${label} options`} onClick={onToggle}>
        <ChevronDown size={18} aria-hidden />
      </button>
    </div>
  );
}

function MobileMenu({ open, onClose, categories, copy }: { open: boolean; onClose: () => void; categories: ChromeCategory[]; copy: ChromeCopy }) {
  const contact = useContact();
  const n = copy.nav;
  const aboutLinks = copy['about-menu'].links as NavLink[];
  const [sub, setSub] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Menu"
      footer={
        <Link className="btn" href="/counselling" onClick={onClose}>
          {n.cta}
        </Link>
      }
    >
      <nav className="m-nav" aria-label="Main mobile navigation">
        <Link href="/" onClick={onClose}>
          {n.home}
        </Link>
        <div>
          <Row onNavigate={onClose} label={n.about} href="/about" id="msub-about" expanded={sub === 'about'} onToggle={() => setSub(sub === 'about' ? null : 'about')} />
          {sub === 'about' && (
            <div className="m-sub" id="msub-about">
              {aboutLinks.map((x) => (
                <Link key={x.href} href={x.href} onClick={onClose}>
                  {x.label}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div>
          <Row onNavigate={onClose} label={n.training} href="/training" id="msub-training" expanded={sub === 'training'} onToggle={() => setSub(sub === 'training' ? null : 'training')} />
          {sub === 'training' && (
            <div className="m-sub" id="msub-training">
              {categories.map((c) => (
                <div key={c.slug} style={{ ['--fam' as string]: c.color }}>
                  <Row
                    onNavigate={onClose}
                    level={2}
                    label={c.name}
                    href={publicPath(`/training/${c.slug}`)}
                    id={`msub-cat-${c.slug}`}
                    expanded={cat === c.slug}
                    onToggle={() => setCat(cat === c.slug ? null : c.slug)}
                  />
                  {cat === c.slug && (
                    <div className="m-sub m-sub-progs" id={`msub-cat-${c.slug}`}>
                      {c.programmes.map((p) => (
                        <Link key={p.href} href={p.href} onClick={onClose}>
                          {p.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <Link href="/training" onClick={onClose}>
                All Practical Training
              </Link>
              <Link href="/free-student-tools/career-path-finder" onClick={onClose}>
                Find your career path
              </Link>
              <Link href="/compare" onClick={onClose}>
                Compare Practical Training
              </Link>
            </div>
          )}
        </div>
        <Link href="/placements" onClick={onClose}>
          {n.placements}
        </Link>
        <Link href="/student-success-stories" onClick={onClose}>
          {n.stories}
        </Link>
        <Link href="/free-student-tools" onClick={onClose}>
          {n.tools}
        </Link>
        <Link href="/contact" onClick={onClose}>
          {n.contact}
        </Link>
      </nav>
      <div style={{ marginTop: 20 }} className="small">
        <p style={{ margin: '0 0 6px' }}>
          <a href={contact.phoneHref} className="m-contact">
            <Phone size={16} aria-hidden />
            {contact.phone}
          </a>
        </p>
        <p style={{ margin: 0 }}>
          <a href={contact.mailHref} className="m-contact">
            <Mail size={16} aria-hidden />
            {contact.email}
          </a>
        </p>
      </div>
    </Drawer>
  );
}

function Toasts() {
  const [list, setList] = useState<Toast[]>([]);
  const remove = (id: Toast['id']) => setList((l) => l.filter((x) => x.id !== id));
  useEffect(() => {
    // A message with a link stays until it is used, dismissed or replaced: five seconds are too short to reach it by keyboard.
    const off = onToast((t) => {
      setList((l) => [...(t.link ? l.filter((x) => !x.link) : l).slice(-2), t]);
      if (!t.link) setTimeout(() => remove(t.id), 5200);
    });
    return () => {
      off();
    };
  }, []);
  const pathname = usePathname();
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setList([]);
  }
  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
      {list.map((t) => (
        <div className="toast" key={t.id}>
          <CheckCircle2 size={18} className="ti" aria-hidden />
          <div style={{ flex: 1 }}>
            <b>{t.title}</b>
            {t.body && (
              <div className="small" style={{ opacity: 0.9 }}>
                {t.body}
              </div>
            )}
            {t.link && (
              <Link href={t.link} className="small" onNavigate={() => remove(t.id)}>
                {t.linkLabel ?? 'Open'}
              </Link>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32, color: '#fff' }}
            aria-label="Dismiss"
            onClick={() => {
              remove(t.id);
              document.getElementById('main')?.focus({ preventScroll: true });
            }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

/** "/index" and trailing slashes → canonical pathname. */
export const normalisePath = (p: string | null) => {
  const s = (p ?? '/').replace(/\/+$/, '') || '/';
  return s === '/index' ? '/' : s;
};

export function SiteHeaderClient({ categories, searchDocs, copy }: { categories: ChromeCategory[]; searchDocs: SearchEntry[]; copy: ChromeCopy }) {
  const contact = useContact();
  const n = copy.nav;
  const aboutLinks = copy['about-menu'].links as NavLink[];
  // ISR regeneration can report the root as "/index"; trailing slashes are folded so matching stays segment-exact.
  const pathname = normalisePath(usePathname());
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [srch, setSrch] = useState(false);
  const navRef = useRef<HTMLUListElement>(null);
  const saved = useProtoStore((s) => s.saved.length);
  const cmp = useProtoStore((s) => s.compare.length);

  useOutside(navRef, !!open, () => setOpen(null));

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(null);
    setMobile(false);
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      // Only a shortcut with a modifier key: a single character such as "/" would fire for people who use speech input (WCAG 2.1.4).
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSrch(true);
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // Desktop hover intent: open after a short pause, close after a longer one so the pointer can travel
  // into the panel. Keyboard focus leaving the item closes it; touch uses the chevron button.
  const openT = useRef(0);
  const closeT = useRef(0);
  useEffect(() => () => {
    window.clearTimeout(openT.current);
    window.clearTimeout(closeT.current);
  }, []);
  const hoverProps = (key: string) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(closeT.current);
      window.clearTimeout(openT.current);
      openT.current = window.setTimeout(() => setOpen(key), 80);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(openT.current);
      closeT.current = window.setTimeout(() => setOpen((o) => (o === key ? null : o)), 220);
    },
    onBlur: (e: React.FocusEvent<HTMLLIElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen((o) => (o === key ? null : o));
    },
  });

  // Header state: on the homepage it sits over the hero; once the page scrolls it becomes opaque warm ivory.
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    raf = requestAnimationFrame(read);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Course and keyword pages live at the site root but belong to the training section.
  const isActive = (href: string) => (href === '/' ? pathname === '/' : href === '/training' ? isTrainingPath(pathname) : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          const m = document.getElementById('main');
          m?.focus();
          m?.scrollIntoView();
        }}
      >
        Skip to main content
      </a>
      {/* Contact strip on every public page, Home included (it was hidden on "/" via hidden={isHome}).
          Always mounted (one element): a conditional body-level sibling that mismatched during hydration was left
          orphaned by React and duplicated on client navigation. */}
      {(
        <div className="strip" role="region" aria-label="Contact bar">
          <div className="wrap wrap-hdr">
            <ul className="strip-contact" aria-label="Contact the training desk">
              <li>
                <a href={contact.phoneHref}>
                  <Phone size={14} aria-hidden />
                  {contact.phone}
                </a>
              </li>
              <li>
                <a href={contact.mailHref}>
                  <Mail size={14} aria-hidden />
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}
      <header className={`hdr${isHome ? ' hdr--home' : ''}${scrolled ? ' is-scrolled' : ''}`}>
        <div className="wrap wrap-hdr">
          <Link href="/" className="brand" aria-label={`${BRAND.siteName} – home`}>
            <Logo />
            <span className="div" aria-hidden />
            <span className="ed">
              India
              <br />
              <i>Education</i>
            </span>
          </Link>
          <nav aria-label="Main" className="nav">
            <ul className="nav" ref={navRef}>
              <li>
                <Link className={`nav-link ${isActive('/') ? 'active' : ''}`} aria-current={isActive('/') ? 'page' : undefined} href="/">
                  {n.home}
                </Link>
              </li>
              <li className="nav-dd" {...hoverProps('about')}>
                <div className="nav-split">
                  <Link className={`nav-link ${isActive('/about') ? 'active' : ''}`} aria-current={isActive('/about') ? 'page' : undefined} href="/about">
                    {n.about}
                  </Link>
                  <button
                    type="button"
                    className="nav-caret"
                    aria-expanded={open === 'about'}
                    aria-controls={open === 'about' ? 'dd-about' : undefined}
                    aria-label={`Show ${n.about} menu`}
                    onClick={() => setOpen(open === 'about' ? null : 'about')}
                  >
                    <ChevronDown size={15} aria-hidden />
                  </button>
                </div>
                {open === 'about' && (
                  <div className="dd" id="dd-about">
                    {aboutLinks.map((x) => (
                      <Link key={x.href} href={x.href} onClick={() => setOpen(null)}>
                        {x.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
              <li className="nav-dd" {...hoverProps('courses')}>
                <div className="nav-split">
                  <Link className={`nav-link ${isActive('/training') ? 'active' : ''}`} aria-current={isActive('/training') ? 'page' : undefined} href="/training">
                    {n.training}
                  </Link>
                  <button
                    type="button"
                    className="nav-caret"
                    aria-expanded={open === 'courses'}
                    aria-controls={open === 'courses' ? 'mega' : undefined}
                    aria-label={`Show ${n.training} menu`}
                    onClick={() => setOpen(open === 'courses' ? null : 'courses')}
                  >
                    <ChevronDown size={15} aria-hidden />
                  </button>
                </div>
                {open === 'courses' && (
                  <div id="mega">
                    <MegaMenu categories={categories} onClose={() => setOpen(null)} feat={copy['mega-feature']} />
                  </div>
                )}
              </li>
              <li>
                <Link className={`nav-link ${isActive('/placements') ? 'active' : ''}`} aria-current={isActive('/placements') ? 'page' : undefined} href="/placements">
                  {n.placements}
                </Link>
              </li>
              <li>
                <Link className={`nav-link ${isActive('/student-success-stories') ? 'active' : ''}`} aria-current={isActive('/student-success-stories') ? 'page' : undefined} href="/student-success-stories">
                  {n.stories}
                </Link>
              </li>
              <li>
                <Link className={`nav-link ${isActive('/free-student-tools') ? 'active' : ''}`} aria-current={isActive('/free-student-tools') ? 'page' : undefined} href="/free-student-tools">
                  {n.tools}
                </Link>
              </li>
              <li>
                <Link className={`nav-link ${isActive('/contact') ? 'active' : ''}`} aria-current={isActive('/contact') ? 'page' : undefined} href="/contact">
                  {n.contact}
                </Link>
              </li>
            </ul>
          </nav>
          <div className="hdr-tools">
            <button type="button" className="icon-btn" onClick={() => setSrch(true)} aria-label="Search" aria-keyshortcuts="Control+K Meta+K">
              <Search size={20} aria-hidden />
            </button>
            {(saved > 0 || cmp > 0) && (
              <Link
                className="icon-btn"
                href={cmp > 0 ? '/compare' : '/saved'}
                aria-label={cmp > 0 ? `Compare (${cmp} selected)` : `Saved practical training (${saved})`}
              >
                {cmp > 0 ? <Columns3 size={20} aria-hidden /> : <Bookmark size={20} aria-hidden />}
                <span className="bell-count" style={{ background: 'var(--green-700)' }} aria-hidden>
                  {cmp || saved}
                </span>
              </Link>
            )}
            <Link className="btn btn-sm hdr-cta" href="/counselling">
              {n.cta}
            </Link>
            <button type="button" className="icon-btn burger" onClick={() => setMobile(true)} aria-label="Open menu">
              <Menu size={22} aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <SearchOverlay open={srch} onClose={() => setSrch(false)} searchDocs={searchDocs} />
      <MobileMenu open={mobile} onClose={() => setMobile(false)} categories={categories} copy={copy} />
    </>
  );
}

export function SiteFooterClient({ categories, copy }: { categories: ChromeCategory[]; copy: ChromeCopy }) {
  const contact = useContact();
  const links = (k: string) =>
    (copy[k].links as NavLink[]).map((x) => (
      <li key={x.href + x.label}>
        <Link href={x.href}>{x.label}</Link>
      </li>
    ));
  const [top, setTop] = useState(false);

  useEffect(() => {
    const f = () => setTop(window.scrollY > 900);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  return (
    <>
      <footer className="ftr">
        <div className="wrap">
          <div className="ftr-grid">
            <div>
              <span className="logo-box">
                <Logo height={44} place="footer" />
              </span>
              <p>{copy.about.text}</p>
              <p className="small" style={{ display: 'flex', gap: 8 }}>
                <MapPin size={16} aria-hidden style={{ flex: 'none', marginTop: 3 }} />
                <span>{contact.address}</span>
              </p>
              <SocialLinks accounts={safeSocial(copy.social?.accounts ?? SOCIAL_DEFAULTS)} className="ftr-social" />
            </div>
            <div>
              <h2>{copy.training.heading}</h2>
              <ul>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={publicPath(`/training/${c.slug}`)}>{c.name}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/training">{copy.training.all}</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>{copy.discover.heading}</h2>
              <ul>{links('discover')}</ul>
            </div>
            <div>
              <h2>{copy.company.heading}</h2>
              <ul>{links('company')}</ul>
            </div>
            <div>
              <h2>{copy.desk.heading}</h2>
              <ul>
                <li>
                  <a href={contact.phoneHref}>{contact.phone}</a>
                </li>
                <li>
                  <a href={contact.mailHref}>{contact.email}</a>
                </li>
                {links('desk')}
              </ul>
            </div>
          </div>
          <div className="ftr-bottom">
            <span>© {new Date().getFullYear()} HR Remedy India{IS_DEMO_MODE ? ' · Frontend demonstration build. Forms, payments and accounts are simulated.' : ''}</span>
            <span className="row" style={{ gap: 16 }}>
              {(copy.legal.links as NavLink[]).map((x) => (
                <Link key={x.href} href={x.href}>
                  {x.label}
                </Link>
              ))}
              <MotionPreference />
            </span>
          </div>
        </div>
      </footer>
      {top && (
        <button
          type="button"
          className="to-top"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            document.getElementById('main')?.focus({ preventScroll: true });
          }}
          aria-label="Back to top"
        >
          <ArrowUp size={20} />
        </button>
      )}
      <Toasts />
    </>
  );
}

export function mapChromeCategory(slug: string, name: string, shortName: string, intro: string, programmes: { title: string; href: string }[], total: number): ChromeCategory {
  const fam = CAT_SLUG_TO_FAMILY[slug] ?? 'hr';
  return { slug, name, shortName, intro, color: catById(fam).color, tint: catById(fam).tint, programmes, total };
}
