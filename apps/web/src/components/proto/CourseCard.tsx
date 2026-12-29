'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Clock, Columns3, MonitorPlay } from 'lucide-react';
import type { ProgrammeView } from '@/lib/data';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { protoActions, useProtoStore } from '@/lib/proto/store';
import { Photo, useTilt } from './ui';

export function SaveButton({ programmeKey, title, label }: { programmeKey: string; title: string; label?: boolean }) {
  const on = useProtoStore((s) => s.saved.includes(programmeKey));
  const [pop, setPop] = useState(false);
  return (
    <button
      type="button"
      className={label ? 'btn btn-soft btn-sm' : 'icon-btn'}
      aria-pressed={on}
      aria-label={label ? undefined : on ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={() => {
        const now = protoActions.toggleSave(programmeKey, title);
        if (now) {
          setPop(true);
          setTimeout(() => setPop(false), 450);
        }
      }}
    >
      <span className={pop ? 'saved-pop' : ''} style={{ display: 'inline-flex' }}>
        {on ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      </span>
      {label && (on ? 'Saved' : 'Save')}
    </button>
  );
}

export function CompareButton({ programmeKey, title, label }: { programmeKey: string; title: string; label?: boolean }) {
  const on = useProtoStore((s) => s.compare.includes(programmeKey));
  return (
    <button
      type="button"
      className={label ? 'btn btn-soft btn-sm' : 'icon-btn'}
      aria-pressed={on}
      aria-label={label ? undefined : on ? `Remove ${title} from comparison` : `Compare ${title}`}
      onClick={() => protoActions.toggleCompare(programmeKey, title)}
    >
      <Columns3 size={18} />
      {label && (on ? 'In comparison' : 'Compare')}
    </button>
  );
}

export function CourseCard({
  p,
  categoryName,
  photo = true,
  headingLevel = 3,
  outlineBadge = true,
}: {
  p: ProgrammeView;
  categoryName?: string;
  photo?: boolean;
  headingLevel?: 2 | 3;
  outlineBadge?: boolean;
}) {
  const famId = CAT_SLUG_TO_FAMILY[p.categorySlug] ?? 'hr';
  const cat = catById(famId);
  const tilt = useTilt<HTMLElement>(3);
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const key = `${p.categorySlug}/${p.slug}`;
  const verified = p.verification === 'source_checked';
  const hasDelivery = p.modes && p.modes.length > 0;

  return (
    <article className="course-card" ref={tilt} style={{ ['--fam' as string]: cat.color }}>
      {photo ? (
        <div className="cc-img">
          <Photo name={p.image || cat.photo} image={p.thumbnail ? { src: p.thumbnail.src, alt: p.thumbnail.alt, decorative: false, caption: '', focalX: p.thumbnail.focalX ?? 50, focalY: p.thumbnail.focalY ?? 50 } : undefined} sizes="(max-width: 640px) 100vw, 380px" />
        </div>
      ) : (
        <div className="cc-top" />
      )}
      <div className="cc-b">
        <span className="cc-fam">
          <span className="fam-dot" />
          {categoryName ?? cat.name}
        </span>
        <H>
          <Link href={publicPath(`/training/${p.categorySlug}/${p.slug}`)}>{p.title}</Link>
        </H>
        <p className="cc-sum">{p.summary}</p>
        <div className="cc-meta">
          <span>
            <Clock size={14} aria-hidden />
            {p.duration ?? 'Ask a counsellor'}
          </span>
          <span>
            <MonitorPlay size={14} aria-hidden />
            {hasDelivery ? 'Classroom / online' : 'Mode on request'}
          </span>
          {outlineBadge && !verified && (
            <span className="badge badge-verify" style={{ fontSize: '.7rem' }}>
              Outline to be confirmed
            </span>
          )}
        </div>
      </div>
      <div className="cc-act">
        <SaveButton programmeKey={key} title={p.title} />
        <CompareButton programmeKey={key} title={p.title} />
        <span className="grow" aria-hidden>
          Explore Training <ArrowRight size={15} />
        </span>
      </div>
    </article>
  );
}
