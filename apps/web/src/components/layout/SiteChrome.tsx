'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Columns3,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  User,
  X,
} from 'lucide-react';
import { BRAND } from '@hrri/shared';
import { Drawer, Logo, Modal } from '@/components/proto/ui';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { COMPANY, catById } from '@/lib/proto/site';
import { fmtDate, onToast, protoActions, useProtoStore, type Toast } from '@/lib/proto/store';

export interface ChromeCategory {
  slug: string;
  name: string;
  shortName: string;
  intro: string;
  color: string;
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
  ['Leadership & our story', '/leadership'],
  ['Training Methodology', '/training-methodology'],
  ['Our Industry Expert Trainers', '/industry-expert-trainers'],
  ['Industry connections', '/industry-connections'],
  ['Certifications & awards', '/certifications-and-awards'],
  ['Gallery', '/gallery'],
  ['Blog', '/blog'],
  ['FAQs', '/faq'],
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
  const c = categories.find((x) => x.slug === catSlug) ?? categories[0];
  if (!c) return null;
  return (
    <div className="mega" role="region" aria-label="Practical training">
      <ul className="mega-cats">
        {categories.map((x) => (
          <li key={x.slug}>
            <button
              type="button"
              className="mega-cat"
              aria-pressed={x.slug === catSlug}
              aria-controls="mega-list"
              onMouseEnter={() => setCatSlug(x.slug)}
              onFocus={() => setCatSlug(x.slug)}
              onClick={() => setCatSlug(x.slug)}
            >
              <span className="fam-dot" style={{ ['--fam' as string]: x.color }} />
              {x.name}
            </button>
          </li>
        ))}
        <li>
          <Link className="mega-cat" href="/training" onClick={onClose} style={{ marginTop: 8, fontWeight: 600, color: 'var(--green-700)' }}>
            All Practical Training <ArrowRight size={16} aria-hidden />
          </Link>
        </li>
      </ul>
      <div>
        <p className="xs muted" style={{ margin: '4px 10px 8px', fontWeight: 600 }}>
          {c.name} · {c.total} {c.total === 1 ? 'programme' : 'programmes'}
        </p>
        <div className="mega-list" id="mega-list">
          {c.programmes.slice(0, 12).map((k) => (
            <Link key={k.href} href={k.href} onClick={onClose}>
              {k.title}
            </Link>
          ))}
        </div>
        <Link href={`/training/${c.slug}`} onClick={onClose} className="small" style={{ display: 'inline-block', margin: '10px 10px 0', fontWeight: 600 }}>
          Explore {c.name} →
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

function NotificationsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const notices = useProtoStore((s) => s.notices);
  const unread = notices.filter((n) => !n.read).length;
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Notifications"
      footer={
        <>
          <p className="xs muted" style={{ margin: 0 }}>
            Demonstration only: no SMS, WhatsApp message or email was sent.
          </p>
          <Link href="/blog" className="btn btn-soft btn-sm" onClick={onClose}>
            Career guides &amp; updates
          </Link>
        </>
      }
    >
      <div className="row between" style={{ marginBottom: 8 }}>
        <span className="small muted" aria-live="polite">
          {unread ? `${unread} unread` : 'All caught up'}
        </span>
        {unread > 0 && (
          <button type="button" className="link-btn small" onClick={protoActions.markAllRead}>
            Mark all as read
          </button>
        )}
      </div>
      {notices.length === 0 ? (
        <div className="empty">
          <Bell size={32} aria-hidden />
          <h3>No notifications yet</h3>
          <p className="small">Save a practical training programme, send an enquiry or book counselling and updates will appear here.</p>
        </div>
      ) : (
        <ul className="np" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {notices.map((n) => (
            <li key={n.id} className={`np-item ${n.read ? '' : 'unread'}`}>
              <span className="dot" aria-hidden />
              <div>
                <h4>
                  {!n.read && <span className="sr-only">Unread: </span>}
                  {n.title}
                </h4>
                <p>{n.body}</p>
                <div className="meta">
                  <span>{fmtDate(n.at, true)}</span>
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={() => {
                        protoActions.markRead(n.id);
                        onClose();
                      }}
                    >
                      {n.linkLabel ?? 'Open'}
                    </Link>
                  )}
                  {!n.read && (
                    <button type="button" className="link-btn xs" onClick={() => protoActions.markRead(n.id)}>
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

function MobileMenu({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: ChromeCategory[] }) {
  const [sub, setSub] = useState<string | null>(null);
  const groups: [string, [string, string][]][] = [
    [
      'Practical Training',
      [
        ...categories.map((c) => [c.name, `/training/${c.slug}`] as [string, string]),
        ['All Practical Training', '/training'],
        ['Find your career path', '/free-student-tools/career-path-finder'],
        ['Compare Practical Training', '/compare'],
        ['Upcoming batches', '/upcoming-batches'],
      ],
    ],
    ['About Us', ABOUT_LINKS],
  ];
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Menu"
      footer={
        <>
          <Link className="btn" href="/counselling" onClick={onClose}>
            Talk to a Counsellor
          </Link>
          <Link className="btn btn-ghost" href="/login" onClick={onClose}>
            Student login
          </Link>
        </>
      }
    >
      <nav className="m-nav" aria-label="Main mobile navigation">
        <Link href="/" onClick={onClose}>
          Home
        </Link>
        {groups.map(([g, links]) => (
          <div key={g}>
            <button
              type="button"
              className="m-l"
              aria-expanded={sub === g}
              aria-controls={`msub-${g.replace(/\W+/g, '')}`}
              onClick={() => setSub(sub === g ? null : g)}
            >
              {g}
              <ChevronDown
                size={18}
                aria-hidden
                style={{ transform: sub === g ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }}
              />
            </button>
            {sub === g && (
              <div className="m-sub" id={`msub-${g.replace(/\W+/g, '')}`}>
                {links.map(([l, to]) => (
                  <Link key={to} href={to} onClick={onClose}>
                    {l}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        <Link href="/placements" onClick={onClose}>
          Placements
        </Link>
        <Link href="/student-success-stories" onClick={onClose}>
          Student Success Stories
        </Link>
        <Link href="/free-student-tools" onClick={onClose}>
          Free Tools for Student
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
  const [bell, setBell] = useState(false);
  const navRef = useRef<HTMLUListElement>(null);
  const unread = useProtoStore((s) => s.notices.filter((n) => !n.read).length);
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
          <div className="strip-tools">
            <Link href="/upcoming-batches" className="hide-sm">
              Upcoming batches
            </Link>
            <button
              type="button"
              className="strip-btn"
              onClick={() => setBell(true)}
              aria-label={`Updates${unread ? `, ${unread} unread` : ''}`}
            >
              <Bell size={15} aria-hidden />
              <span className="hide-sm" aria-hidden>
                Updates
              </span>
              {unread > 0 && (
                <span className="strip-count" aria-hidden>
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
            <Link href="/login" className="strip-login">
              <User size={15} aria-hidden />
              <span>Student login</span>
            </Link>
          </div>
        </div>
      </div>
      <header className="hdr">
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
              <li
                onBlur={(e) => {
                  if (open === 'courses' && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
                }}
              >
                <button
                  type="button"
                  className={`nav-link ${isActive('/training') ? 'active' : ''}`}
                  aria-expanded={open === 'courses'}
                  aria-controls="mega"
                  onClick={() => setOpen(open === 'courses' ? null : 'courses')}
                >
                  Practical Training
                  <ChevronDown size={15} aria-hidden />
                </button>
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
                  Free Tools for Student
                </Link>
              </li>
              <li
                onBlur={(e) => {
                  if (open === 'about' && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
                }}
              >
                <button
                  type="button"
                  className="nav-link"
                  aria-expanded={open === 'about'}
                  aria-controls="dd-about"
                  onClick={() => setOpen(open === 'about' ? null : 'about')}
                >
                  About Us
                  <ChevronDown size={15} aria-hidden />
                </button>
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
      <NotificationsDrawer open={bell} onClose={() => setBell(false)} />
      <MobileMenu open={mobile} onClose={() => setMobile(false)} categories={categories} />
    </>
  );
}

export function SiteFooterClient({ categories }: { categories: ChromeCategory[] }) {
  const [top, setTop] = useState(false);
  const [panel, setPanel] = useState(false);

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
                  <Link href="/upcoming-batches">Upcoming batches</Link>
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
                <li>
                  <Link href="/login">Student login</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="ftr-bottom">
            <span>© {new Date().getFullYear()} HR Remedy India · Frontend demonstration build. Forms, payments and accounts are simulated.</span>
            <span className="row" style={{ gap: 16 }}>
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/refund-policy">Refunds</Link>
              <Link href="/cancellation-policy">Cancellation</Link>
              <Link href="/grievance">Grievance</Link>
            </span>
          </div>
        </div>
      </footer>
      <button type="button" className="preview-flag" onClick={() => setPanel(true)} aria-label="Management preview · Demo controls">
        <i aria-hidden /> <span>Management preview · Demo controls</span>
      </button>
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
      <Modal open={panel} onClose={() => setPanel(false)} title="Frontend Demonstration Controls" eyebrow="Preview build">
        <p className="small">
          This frontend runs purely on verified <code>@hrri/content</code> data without backend servers or databases. All forms, student/staff
          portals, and checkout screens are clearly marked simulation previews.
        </p>
        <div className="row" style={{ marginTop: 14 }}>
          <Link href="/login" className="btn btn-sm" onClick={() => setPanel(false)}>
            Student login &amp; demo portal
          </Link>
          <Link href="/dashboard" className="btn btn-soft btn-sm" onClick={() => setPanel(false)}>
            Student dashboard
          </Link>
          <Link href="/verify-certificate" className="btn btn-soft btn-sm" onClick={() => setPanel(false)}>
            Verify certificate (HRRI-DEMO-2026)
          </Link>
          <Link href="/checkout" className="btn btn-soft btn-sm" onClick={() => setPanel(false)}>
            Enrolment checkout preview
          </Link>
        </div>
      </Modal>
      <Toasts />
    </>
  );
}

export function mapChromeCategory(slug: string, name: string, shortName: string, intro: string, programmes: { title: string; href: string }[], total: number): ChromeCategory {
  const fam = CAT_SLUG_TO_FAMILY[slug] ?? 'hr';
  return { slug, name, shortName, intro, color: catById(fam).color, programmes, total };
}
