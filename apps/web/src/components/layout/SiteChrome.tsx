'use client';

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
import { Drawer, Logo } from '@/components/proto/ui';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { COMPANY, catById } from '@/lib/proto/site';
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

const ABOUT_LINKS: [string, string][] = [
  ['About HR Remedy India', '/about'],
  ['Leadership', '/leadership'],
  ['Our Journey', '/leadership#our-journey'],
  ['Training Methodology', '/training-methodology'],
  ['Industry Experts', '/industry-expert-trainers'],
  ['Certifications and Awards', '/certifications-and-awards'],
  ['Why HR Remedy India', '/about#why-hr-remedy-india'],
  ['Industry Connections', '/industry-connections'],
  ['Gallery', '/gallery'],
];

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

function MegaMenu({ categories, onClose }: { categories: ChromeCategory[]; onClose: () => void }) {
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
              href={`/training/${x.slug}`}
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
          <Link href={`/training/${c.slug}`} onClick={onClose}>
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
        <Link href={`/training/${c.slug}`} onClick={onClose} className="mega-more">
          Explore all {c.name} <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
      <div className="mega-feat">
        <span className="xs" style={{ color: 'var(--marigold-400)', fontWeight: 600 }}>
          Not sure yet?
        </span>
        <h4>Answer seven quick questions and discover the practical training that fits you.</h4>
        <p className="small" style={{ margin: 0, color: '#c9d6cb' }}>
          No contact details needed. You see the reasons behind every suggestion.
        </p>
        <Link href="/free-student-tools/career-path-finder" onClick={onClose}>
          Find my practical training →
        </Link>
        <Link href="/free-student-tools" onClick={onClose}>
          Free student tools →
        </Link>
      </div>
    </div>
  );
}

function SearchOverlay({ open, onClose, searchDocs }: { open: boolean; onClose: () => void; searchDocs: SearchEntry[] }) {
  const [q, setQ] = useState('');
  const [act, setAct] = useState(-1);
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setQ('');
      setAct(-1);
    }
  }
  const router = useRouter();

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
        return { d, score: score + (d.type === 'course' ? 4 : 0) };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.d);
  }, [q, searchDocs]);

  const go = (to: string) => {
    onClose();
    router.push(to);
  };

  return (
    <Drawer open={open} onClose={onClose} title="Search">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (act >= 0 && hits[act]) go(hits[act].to);
          else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <label htmlFor="so-q" className="sr-only">
          Search programmes, topics and articles
        </label>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-500)' }} aria-hidden />
          <input
            id="so-q"
            data-autofocus
            className="input"
            style={{ paddingLeft: 42 }}
            placeholder="Try payroll, SEO, pharmacovigilance…"
            value={q}
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={hits.length > 0}
            aria-controls="so-list"
            aria-activedescendant={act >= 0 ? `so-${act}` : undefined}
            onChange={(e) => {
              setQ(e.target.value);
              setAct(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setAct(Math.min(hits.length - 1, act + 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setAct(Math.max(-1, act - 1));
              }
            }}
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
                  document.getElementById('so-q')?.focus();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="sr-only" role="status">
        {q ? `${hits.length} suggestions` : ''}
      </p>
      <ul id="so-list" role="listbox" aria-label="Suggestions" style={{ listStyle: 'none', padding: 0, margin: '16px 0 0' }}>
        {hits.map((h, i) => (
          <li key={h.to} id={`so-${i}`} role="option" aria-selected={i === act}>
            <Link href={h.to} onClick={onClose} className="so-hit" style={{ background: i === act ? 'var(--paper-200)' : undefined }}>
              <span className="badge">
                {h.type === 'course' ? 'Programme' : h.type === 'category' ? 'Category' : h.type === 'article' ? 'Article' : 'Page'}
              </span>
              <span>
                <b>{h.title}</b>
                <br />
                <span className="xs muted">{h.sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {q.length > 1 && hits.length === 0 && (
        <p className="muted" role="status">
          No matches for “{q}”. Try a broader word, or{' '}
          <Link href="/counselling" onClick={onClose}>
            ask a counsellor
          </Link>
          .
        </p>
      )}
      {hits.length > 0 && (
        <Link className="btn btn-soft btn-block" style={{ marginTop: 16 }} href={`/search?q=${encodeURIComponent(q)}`} onClick={onClose}>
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

function MobileMenu({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: ChromeCategory[] }) {
  const [sub, setSub] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Menu"
      footer={
        <Link className="btn" href="/counselling" onClick={onClose}>
          Talk to a Counsellor
        </Link>
      }
    >
      <nav className="m-nav" aria-label="Main mobile navigation">
        <Link href="/" onClick={onClose}>
          Home
        </Link>
        <div>
          <Row onNavigate={onClose} label="About Us" href="/about" id="msub-about" expanded={sub === 'about'} onToggle={() => setSub(sub === 'about' ? null : 'about')} />
          {sub === 'about' && (
            <div className="m-sub" id="msub-about">
              {ABOUT_LINKS.map(([l, to]) => (
                <Link key={to} href={to} onClick={onClose}>
                  {l}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div>
          <Row onNavigate={onClose} label="Practical Training" href="/training" id="msub-training" expanded={sub === 'training'} onToggle={() => setSub(sub === 'training' ? null : 'training')} />
          {sub === 'training' && (
            <div className="m-sub" id="msub-training">
              {categories.map((c) => (
                <div key={c.slug} style={{ ['--fam' as string]: c.color }}>
                  <Row
                    onNavigate={onClose}
                    level={2}
                    label={c.name}
                    href={`/training/${c.slug}`}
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
          Placements
        </Link>
        <Link href="/student-success-stories" onClick={onClose}>
          Student Success Stories
        </Link>
        <Link href="/free-student-tools" onClick={onClose}>
          Free Student Tools
        </Link>
        <Link href="/contact" onClick={onClose}>
          Contact Us
        </Link>
      </nav>
      <div style={{ marginTop: 20 }} className="small">
        <p style={{ margin: '0 0 6px' }}>
          <a href={COMPANY.phoneHref} className="m-contact">
            <Phone size={16} aria-hidden />
            {COMPANY.phone}
          </a>
        </p>
        <p style={{ margin: 0 }}>
          <a href={`mailto:${COMPANY.email}`} className="m-contact">
            <Mail size={16} aria-hidden />
            {COMPANY.email}
          </a>
        </p>
      </div>
    </Drawer>
  );
}

function Toasts() {
  const [list, setList] = useState<Toast[]>([]);
  useEffect(() => {
    const off = onToast((t) => {
      setList((l) => [...l.slice(-2), t]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), 5200);
    });
    return () => {
      off();
    };
  }, []);
  return (
    <div className="toasts" role="status" aria-live="polite">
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
              <Link href={t.link} className="small">
                {t.linkLabel ?? 'Open'}
              </Link>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32, color: '#fff' }}
            aria-label="Dismiss"
            onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function SiteHeaderClient({ categories, searchDocs }: { categories: ChromeCategory[]; searchDocs: SearchEntry[] }) {
  const pathname = usePathname();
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
      const t = e.target as HTMLElement;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSrch(true);
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) && !t.isContentEditable) {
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

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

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
      {/* The approved homepage design has no contact strip; phone and email stay in the footer and mobile menu. */}
      {!isHome && (
        <div className="strip">
          <div className="wrap wrap-hdr">
            <ul className="strip-contact" aria-label="Contact the training desk">
              <li>
                <a href={COMPANY.phoneHref}>
                  <Phone size={14} aria-hidden />
                  {COMPANY.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY.email}`}>
                  <Mail size={14} aria-hidden />
                  {COMPANY.email}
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
                <Link className={`nav-link ${isActive('/') ? 'active' : ''}`} href="/">
                  Home
                </Link>
              </li>
              <li className="nav-dd" {...hoverProps('about')}>
                <div className="nav-split">
                  <Link className={`nav-link ${isActive('/about') ? 'active' : ''}`} href="/about">
                    About Us
                  </Link>
                  <button
                    type="button"
                    className="nav-caret"
                    aria-expanded={open === 'about'}
                    aria-controls={open === 'about' ? 'dd-about' : undefined}
                    aria-label="Show About Us menu"
                    onClick={() => setOpen(open === 'about' ? null : 'about')}
                  >
                    <ChevronDown size={15} aria-hidden />
                  </button>
                </div>
                {open === 'about' && (
                  <div className="dd" id="dd-about">
                    {ABOUT_LINKS.map(([l, to]) => (
                      <Link key={to} href={to} onClick={() => setOpen(null)}>
                        {l}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
              <li className="nav-dd" {...hoverProps('courses')}>
                <div className="nav-split">
                  <Link className={`nav-link ${isActive('/training') ? 'active' : ''}`} href="/training">
                    Practical Training
                  </Link>
                  <button
                    type="button"
                    className="nav-caret"
                    aria-expanded={open === 'courses'}
                    aria-controls={open === 'courses' ? 'mega' : undefined}
                    aria-label="Show Practical Training menu"
                    onClick={() => setOpen(open === 'courses' ? null : 'courses')}
                  >
                    <ChevronDown size={15} aria-hidden />
                  </button>
                </div>
                {open === 'courses' && (
                  <div id="mega">
                    <MegaMenu categories={categories} onClose={() => setOpen(null)} />
                  </div>
                )}
              </li>
              <li>
                <Link className={`nav-link ${isActive('/placements') ? 'active' : ''}`} href="/placements">
                  Placements
                </Link>
              </li>
              <li>
                <Link className={`nav-link ${isActive('/student-success-stories') ? 'active' : ''}`} href="/student-success-stories">
                  Student Success Stories
                </Link>
              </li>
              <li>
                <Link className={`nav-link ${isActive('/free-student-tools') ? 'active' : ''}`} href="/free-student-tools">
                  Free Student Tools
                </Link>
              </li>
              <li>
                <Link className={`nav-link ${isActive('/contact') ? 'active' : ''}`} href="/contact">
                  Contact Us
                </Link>
              </li>
            </ul>
          </nav>
          <div className="hdr-tools">
            <button type="button" className="icon-btn" onClick={() => setSrch(true)} aria-label="Search (Ctrl K)">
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
              Talk to a Counsellor
            </Link>
            <button type="button" className="icon-btn burger" onClick={() => setMobile(true)} aria-label="Open menu">
              <Menu size={22} aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <SearchOverlay open={srch} onClose={() => setSrch(false)} searchDocs={searchDocs} />
      <MobileMenu open={mobile} onClose={() => setMobile(false)} categories={categories} />
    </>
  );
}

export function SiteFooterClient({ categories }: { categories: ChromeCategory[] }) {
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
                <Logo height={44} />
              </span>
              <p>
                HR Remedy India Education is the training arm of HR Remedy India, active since 2007. Practical training in HR, digital marketing,
                clinical research, pharmaceuticals, data science and entrepreneurship, in the classroom in Pune and live online.
              </p>
              <p className="small" style={{ display: 'flex', gap: 8 }}>
                <MapPin size={16} aria-hidden style={{ flex: 'none', marginTop: 3 }} />
                <span>{COMPANY.address}</span>
              </p>
            </div>
            <div>
              <h2>Practical Training</h2>
              <ul>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/training/${c.slug}`}>{c.name}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/training">All Practical Training</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Discover</h2>
              <ul>
                <li>
                  <Link href="/free-student-tools/career-path-finder">Find your career path</Link>
                </li>
                <li>
                  <Link href="/free-student-tools">Free Student Tools</Link>
                </li>
                <li>
                  <Link href="/placements">Placements</Link>
                </li>
                <li>
                  <Link href="/student-success-stories">Student Success Stories</Link>
                </li>
                <li>
                  <Link href="/compare">Compare Practical Training</Link>
                </li>
                <li>
                  <Link href="/online-training">Online training</Link>
                </li>
                <li>
                  <Link href="/classroom-training">Classroom training</Link>
                </li>
                <li>
                  <Link href="/blog">Blog</Link>
                </li>
                <li>
                  <Link href="/faq">FAQs</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Company</h2>
              <ul>
                <li>
                  <Link href="/about">About HR Remedy India</Link>
                </li>
                <li>
                  <Link href="/leadership">Leadership &amp; our story</Link>
                </li>
                <li>
                  <Link href="/training-methodology">Training Methodology</Link>
                </li>
                <li>
                  <Link href="/industry-expert-trainers">Our Industry Expert Trainers</Link>
                </li>
                <li>
                  <Link href="/industry-connections">Industry connections</Link>
                </li>
                <li>
                  <Link href="/certifications-and-awards">Certifications &amp; awards</Link>
                </li>
                <li>
                  <Link href="/verify-certificate">Verify a certificate</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Training desk</h2>
              <ul>
                <li>
                  <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
                </li>
                <li>
                  <Link href="/contact">Contact &amp; location</Link>
                </li>
                <li>
                  <Link href="/counselling">Book counselling</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="ftr-bottom">
            <span>© {new Date().getFullYear()} HR Remedy India{IS_DEMO_MODE ? ' · Frontend demonstration build. Forms, payments and accounts are simulated.' : ''}</span>
            <span className="row" style={{ gap: 16 }}>
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/refund-policy">Refunds</Link>
              <Link href="/cancellation-policy">Cancellation</Link>
              <Link href="/grievance">Grievance</Link>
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
