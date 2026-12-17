'use client';

import Link from 'next/link';
import { memo, useEffect, useId, useRef, useState } from 'react';
import { DIRECTORY_CTA } from '@/lib/proto/site';
import { useSharedCopy } from '@/components/cms/SiteContent';
import { SHOWCASE, type LogoItem } from '@/lib/proto/legacy-content';
import { LOGOS_COPY } from '@/lib/proto/shared-copy';
import { orgHidden, orgLogo, type OrganisationOverride } from '@/lib/proto/site-content';

const NO_ORGS: OrganisationOverride = {};

export const CompanyLogo = memo(function CompanyLogo({
  c,
  decorative,
  load = true,
  scale = 1,
}: {
  c: LogoItem;
  decorative?: boolean;
  load?: boolean;
  scale?: number;
}) {
  const w = Math.round(c.dispW * scale);
  const h = Math.round(c.dispH * scale);
  return (
    <span className="clogo" style={{ ['--w' as string]: w, ['--h' as string]: h }}>
      {load ? <img src={c.logo} width={w} height={h} alt={decorative ? '' : c.name} decoding="async" draggable={false} /> : null}
    </span>
  );
});

function LogoMarquee({
  items,
  labelledBy,
  load,
  id,
  paused,
  reverse,
}: {
  items: LogoItem[];
  labelledBy: string;
  load: boolean;
  id: string;
  paused: boolean;
  reverse?: boolean;
}) {
  const list = (copy: boolean) => (
    <ul role="list" className="llist" aria-hidden={copy || undefined}>
      {items.map((c) => (
        <li key={c.id} data-company={copy ? undefined : c.id}>
          <CompanyLogo c={c} load={load} decorative={copy} />
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className={`lmq${paused ? ' paused' : ''}${reverse ? ' rev' : ''}`}
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      tabIndex={0}
      onPointerUp={(e) => {
        // Touch screens have no hover: a tap pauses / resumes the rows (keyboard focus and hover pause them too).
        if (e.pointerType !== 'mouse') e.currentTarget.classList.toggle('paused-tap');
      }}
      style={{ ['--dur' as string]: `${Math.max(30, items.length * 3.2)}s` }}
    >
      <div className="lmq-track">
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}

export function IndustryLogoShowcase() {
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [near, setNear] = useState(false);
  // Marquees run only while the section is on screen. Hover or keyboard focus pauses them (CSS);
  // reduced motion turns them into a static, horizontally scrollable list. No visible toggle button.
  const [onScreen, setOnScreen] = useState(false);
  const hid = useId().replace(/:/g, '');
  const c = useSharedCopy('logos', LOGOS_COPY);
  const orgs = useSharedCopy('organisations', NO_ORGS);
  const added = orgs.added ?? [];
  const [r1, r2, r3] = SHOWCASE.rows;
  const clients = [...[...r1, ...r2].filter((x) => !orgHidden(orgs, x.name)), ...added.filter((x) => x.client && x.logo.src).map(orgLogo)];
  const learners = [...r3.filter((x) => !orgHidden(orgs, x.name)), ...added.filter((x) => x.learners && x.logo.src).map(orgLogo)];
  const ctaCount = DIRECTORY_CTA.approved ? DIRECTORY_CTA.proposedCount.toLocaleString('en-IN') : String(SHOWCASE.counts.all + added.length - (orgs.hidden?.length ?? 0));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      const id = requestAnimationFrame(() => {
        setSeen(true);
        setNear(true);
        setOnScreen(true);
      });
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    const pre = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          pre.disconnect();
        }
      },
      { rootMargin: '800px 0px' },
    );
    const vis = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: '120px 0px' });
    io.observe(el);
    pre.observe(el);
    vis.observe(el);
    return () => {
      io.disconnect();
      pre.disconnect();
      vis.disconnect();
    };
  }, []);

  return (
    <section className={`section lshow${seen ? ' in' : ''}`} ref={root} aria-labelledby={`${hid}-h`}>
      <div className="wrap">
        <div className="lshow-head">
          <div>
            <span className="eyebrow">{c.eyebrow}</span>
            <h2 id={`${hid}-h`}>{c.heading}</h2>
          </div>
          <p>{c.intro}</p>
        </div>
      </div>
      <div className="lrows wrap">
        <div>
          <h3 className="lgroup" id={`${hid}-g1`}>
            {c.clientsHeading}
          </h3>
          <LogoMarquee id={`${hid}-r1`} items={clients} load={near} paused={!seen || !onScreen} labelledBy={`${hid}-g1`} />
        </div>
        <div>
          <h3 className="lgroup" id={`${hid}-g2`}>
            {c.learnersHeading}
          </h3>
          <LogoMarquee id={`${hid}-r3`} items={learners} load={near} paused={!seen || !onScreen} reverse labelledBy={`${hid}-g2`} />
        </div>
      </div>
      <div className="wrap lshow-foot">
        <Link className="btn" href="/industry-connections" data-cta-flag={DIRECTORY_CTA.approved ? undefined : 'pending-5000'}>
          {c.cta.replace('{count}', ctaCount)} <span aria-hidden="true">→</span>
        </Link>
        <p className="xs muted">
          {c.note}
        </p>
      </div>
    </section>
  );
}
