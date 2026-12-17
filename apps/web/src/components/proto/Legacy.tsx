'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Award as AwardIcon, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { DURATION } from '@/animations/config/motionTokens';
import { prefersReduced } from '@/hooks/useReducedMotion';
import { ACHIEVEMENTS, AWARD_AREAS, CERTIFICATIONS, HISTORY, STUDENT_SUCCESS } from '@/lib/proto/legacy-content';
import { highlightStats, type ClaimOverride } from '@/lib/proto/stats';
import { Modal } from './ui';

/** Counters and card entrances play once per visit: client-side navigation back to a page shows final values. */
const PLAYED = new Set<string>();

/**
 * Number that counts up from zero once. The server renders the final value (readable without JavaScript and
 * by crawlers); GSAP writes straight to the text node, so there is no React re-render per frame.
 * Without `run`, it starts itself when scrolled into view; with `run`, the parent decides when.
 */
export function CountUp({
  value,
  suffix = '',
  run,
  delay = 0,
  onceKey,
  from = 0,
}: {
  value: number;
  suffix?: string;
  run?: boolean;
  delay?: number;
  onceKey?: string;
  /** Start value. A year rolls up from a nearby year rather than from zero. */
  from?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const animated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const node = el?.firstChild;
    if (!el || !node || animated.current || run === false || prefersReduced() || !('IntersectionObserver' in window)) return;
    if (onceKey && PLAYED.has(onceKey) && !run) return;
    let tween: gsap.core.Tween | null = null;
    const play = () => {
      animated.current = true;
      if (onceKey) PLAYED.add(onceKey);
      const counter = { v: from };
      node.nodeValue = `${from}${suffix}`;
      tween = gsap.to(counter, {
        v: value,
        delay,
        duration: DURATION.counter,
        ease: 'power3.out',
        onUpdate: () => {
          node.nodeValue = `${Math.round(counter.v)}${suffix}`;
        },
        onComplete: () => {
          node.nodeValue = `${value}${suffix}`;
        },
      });
    };
    let io: IntersectionObserver | null = null;
    if (run) play();
    else {
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting || animated.current) return;
          io?.disconnect();
          play();
        },
        { threshold: 0.35 },
      );
      io.observe(el);
    }
    return () => {
      io?.disconnect();
      tween?.kill();
      node.nodeValue = `${value}${suffix}`;
    };
  }, [value, suffix, run, delay, onceKey, from]);

  // Reserve the final width so counting never shifts the layout.
  const widthCh = `${String(value).length + suffix.length}ch`;
  return (
    <span ref={ref} aria-hidden="true" className="cu" style={{ display: 'inline-block', minWidth: widthCh, fontVariantNumeric: 'tabular-nums' }}>
      {`${value}${suffix}`}
    </span>
  );
}

type StatsState = 'static' | 'armed' | 'in' | 'in-quick';

/**
 * The five green-and-gold statistics cards (values from lib/proto/stats.ts).
 * Entrance (motion allowed, once per visit): cards rise in turn, each gold divider grows left to right,
 * numbers count up from zero, notes settle. Already on screen at load: counters and dividers only.
 */
export function LegacyStatistics({ programmeCount = 42, categoryCount = 6, id = 'stats', claims }: { programmeCount?: number; categoryCount?: number; id?: string; claims?: ClaimOverride[] | null }) {
  const stats = highlightStats({ programmeCount, categoryCount, claims });
  const box = useRef<HTMLDListElement>(null);
  const [state, setState] = useState<StatsState>('static');

  useEffect(() => {
    const el = box.current;
    if (!el || PLAYED.has(id) || prefersReduced() || !('IntersectionObserver' in window)) return;
    const onScreen = el.getBoundingClientRect().top < window.innerHeight * 0.92;
    if (onScreen) {
      const raf = requestAnimationFrame(() => {
        PLAYED.add(id);
        setState('in-quick');
      });
      return () => cancelAnimationFrame(raf);
    }
    const raf = requestAnimationFrame(() => setState('armed'));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        PLAYED.add(id);
        setState('in');
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    // Keyboard users (or print) must never find hidden cards.
    const reveal = () => {
      io.disconnect();
      PLAYED.add(id);
      setState((s) => (s === 'armed' ? 'in' : s));
    };
    el.addEventListener('focusin', reveal);
    window.addEventListener('beforeprint', reveal);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('focusin', reveal);
      window.removeEventListener('beforeprint', reveal);
    };
  }, [id]);

  const counting = state === 'in' || state === 'in-quick';
  return (
    <dl className="lstats" data-state={state} ref={box}>
      {stats.map((x, i) => (
        <div key={x.id} style={{ ['--i' as string]: i }}>
          <dt>{x.label}</dt>
          <dd className="lstat-n" data-claim={x.id}>
            {x.prefix ? <span aria-hidden="true">{x.prefix}</span> : null}
            <CountUp value={x.value} suffix={x.suffix} run={counting} delay={state === 'in' ? 0.15 + i * 0.1 : i * 0.08} />
            <span className="sr-only">
              {x.prefix}
              {x.value}
              {x.suffix}
            </span>
          </dd>
          <dd className="lstat-note">{x.note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HeritageTimeline({ variant = 'rail' }: { variant?: 'rail' | 'full' }) {
  const ms = HISTORY.milestones;
  const rail = useRef<HTMLOListElement>(null);
  const [prog, setProg] = useState(0);
  const [atEnd, setAtEnd] = useState<[boolean, boolean]>([true, false]);
  const id = useId();
  useEffect(() => {
    const el = rail.current;
    if (!el || variant !== 'rail') return;
    const f = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProg(max > 0 ? el.scrollLeft / max : 1);
      setAtEnd([el.scrollLeft < 4, el.scrollLeft > max - 4]);
    };
    f();
    el.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', f);
    return () => {
      el.removeEventListener('scroll', f);
      window.removeEventListener('resize', f);
    };
  }, [variant]);

  const move = (dir: number) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: prefersReduced() ? 'auto' : 'smooth' });
  };
  const status = (s: string) => (s === 'confirm' ? <span className="badge badge-verify">To confirm</span> : null);

  if (variant === 'full') {
    return (
      <ol className="htl-full">
        {ms.map((m) => (
          <li key={m.year} id={`ms-${m.year}`} tabIndex={-1}>
            <span className="htl-year">{m.year}</span>
            <div>
              <h3>
                {m.title} {status(m.status)}
              </h3>
              <p>{m.text}</p>
              <p className="xs muted">Source: {m.source}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <div className="htl">
      <div className="htl-ctrl">
        <div className="htl-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${Math.max(0.06, prog)})` }} />
        </div>
        <button type="button" className="icon-btn" onClick={() => move(-1)} disabled={atEnd[0]} aria-label="Earlier milestones" aria-controls={id}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <button type="button" className="icon-btn" onClick={() => move(1)} disabled={atEnd[1]} aria-label="Later milestones" aria-controls={id}>
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
      <ol className="htl-rail" ref={rail} id={id} tabIndex={0} aria-label={`Company milestones ${ms[0].year} to ${ms[ms.length - 1].year}, scrollable`}>
        {ms.map((m) => (
          <li key={m.year}>
            <span className="htl-year">{m.year}</span>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            {status(m.status)}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function RecognitionGallery({ limit }: { limit?: number }) {
  const [area, setArea] = useState<string>('all');
  const [panel, setPanel] = useState<number | null>(null);
  const name = useId();
  const list = useMemo(() => ACHIEVEMENTS.awards.filter((a) => area === 'all' || a.area === area), [area]);
  const shown = limit ? list.slice(0, limit) : list;
  return (
    <div className="recog">
      <fieldset className="chip-radios">
        <legend className="small" style={{ fontWeight: 600 }}>
          Show awards for
        </legend>
        {AWARD_AREAS.map((a) => (
          <label key={a.id} className="chip-radio">
            <input type="radio" name={name} value={a.id} checked={area === a.id} onChange={() => setArea(a.id)} />
            <span>{a.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="sr-only" role="status">
        {list.length} awards{area !== 'all' ? ` in ${AWARD_AREAS.find((a) => a.id === area)!.label}` : ''}
      </p>
      <ul className="awards">
        {shown.map((a) => (
          <li key={a.id}>
            <span className="aw-year">{a.year}</span>
            <div>
              <h3>{a.title}</h3>
              <p className="small muted">{a.issuer}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="xs muted">
        {ACHIEVEMENTS.status} {limit && list.length > shown.length ? `Showing ${shown.length} of ${list.length}.` : ''}
      </p>
      <div className="row">
        {ACHIEVEMENTS.panels.map((p, i) => (
          <button key={p} type="button" className="btn btn-soft btn-sm" onClick={() => setPanel(i)}>
            <AwardIcon size={16} aria-hidden />
            View original award panel {i + 1}
          </button>
        ))}
        {limit && (
          <Link className="btn btn-ghost btn-sm" href="/certifications-and-awards">
            All {ACHIEVEMENTS.awards.length} awards and certifications <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <Modal open={panel !== null} onClose={() => setPanel(null)} title={`Original awards panel ${panel !== null ? panel + 1 : ''} of 2`} eyebrow="From hrremedyindia.com" wide>
        {panel !== null && (
          <img
            src={ACHIEVEMENTS.panels[panel]}
            width={1080}
            height={1180}
            style={{ width: '100%', height: 'auto' }}
            alt={`Awards panel ${panel + 1} from HR Remedy India’s website, listing ${panel === 0 ? 'awards 1 to 12' : 'awards 13 to 24'} shown in the list on this page.`}
          />
        )}
      </Modal>
    </div>
  );
}

export function CertificationsPanel() {
  return (
    <div className="certs">
      <ul>
        {CERTIFICATIONS.map((c) => (
          <li key={c.id}>
            <img src={c.mark} alt={`${c.title} – pending verification`} loading="lazy" decoding="async" height={64} style={{ height: 64, width: 'auto' }} />
            <div>
              <h3>{c.title}</h3>
              <p className="small">
                <b>{c.publicLabel}</b>
              </p>
              <p className="xs muted">{c.missing}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="xs muted">
        These marks appear on the current website. A mark alone does not prove certification, so certificate numbers, issuers and validity dates must be
        supplied before these are shown as confirmed.
      </p>
    </div>
  );
}

export function StudentSuccess() {
  return (
    <div className="ssuccess">
      <ul>
        {STUDENT_SUCCESS.map((s) => (
          <li key={s.id}>
            <figure>
              <img src={s.photo} width={s.w} height={s.h} alt="" loading="lazy" decoding="async" />
              <figcaption>{s.name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className="xs muted">
        Students named and pictured on HR Remedy India’s testimonials page. Their training area, role and employer were not stated in text, so none are
        shown here.
      </p>
    </div>
  );
}

export function LeadershipSection({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const f = HISTORY.founder;
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <figure className="leader paper">
      <img src={f.photo} alt="" width={480} height={600} loading="lazy" decoding="async" />
      <figcaption>
        <span className="eyebrow">Leadership</span>
        <H style={{ marginBottom: 2 }}>{f.name}</H>
        <p className="small muted" style={{ marginTop: 0 }}>
          {f.role}, HR Remedy India
        </p>
        <p>{f.summary}</p>
        <p className="xs muted">
          {f.note}{' '}
          <a href={f.source} target="_blank" rel="noopener noreferrer">
            Original About page
            <ExternalLink size={12} aria-hidden />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </p>
        <Link className="btn btn-ghost btn-sm" href="/leadership">
          Read our story: how HR Remedy India began <span aria-hidden="true">→</span>
        </Link>
      </figcaption>
    </figure>
  );
}
