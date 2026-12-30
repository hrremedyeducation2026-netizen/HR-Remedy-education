'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Columns3, Download, MessageCircle, RotateCcw, SkipForward } from 'lucide-react';
import type { ExplorerProgramme } from '@/lib/programme-props';
import { CP_QUESTIONS, scoreCareer, type CpResult } from '@/lib/proto/career';
import { downloadText } from '@/lib/proto/download';
import { SPECIALISATIONS } from '@/lib/proto/placements';
import { categoryHref, FAMILY_TO_CAT_SLUG } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { protoActions, toast } from '@/lib/proto/store';

const GOAL_TO_STAGE: Record<string, string> = { start: 'first-job', change: 'switch', upskill: 'working' };

export function CareerPath({
  headingLevel = 2,
  intro = true,
  programmes = [],
  initialGoal,
}: {
  headingLevel?: 2 | 3;
  intro?: boolean;
  programmes?: ExplorerProgramme[];
  initialGoal?: string | null;
}) {
  const uid = useId().replace(/:/g, '');
  const [phase, setPhase] = useState<'intro' | 'q' | 'result'>(intro ? 'intro' : 'q');
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Record<string, string>>(() => {
    const g = GOAL_TO_STAGE[initialGoal ?? ''];
    const init: Record<string, string> = {};
    if (g) init.stage = g;
    return init;
  });
  const [err, setErr] = useState('');
  const [status, setStatus] = useState('');
  const qh = useRef<HTMLHeadingElement>(null);
  const rh = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const Hq = `h${headingLevel + 1}` as 'h3' | 'h4';

  useEffect(() => {
    if (!moved.current) return;
    (phase === 'result' ? rh : qh).current?.focus();
  }, [phase, step]);

  const q = CP_QUESTIONS[step];
  const opts = q.options(ans);
  const sel = ans[q.id] && opts.some((o) => o.id === ans[q.id]) ? ans[q.id] : '';
  const go = (n: number) => {
    moved.current = true;
    setErr('');
    if (n >= CP_QUESTIONS.length) setPhase('result');
    else setStep(Math.max(0, n));
  };
  const next = () => {
    if (!sel) {
      setErr('Choose an answer, or select Skip this question.');
      return;
    }
    go(step + 1);
  };
  const skip = () => {
    setAns((a) => {
      const n = { ...a };
      delete n[q.id];
      return n;
    });
    go(step + 1);
  };
  const restart = () => {
    if (!window.confirm('Start again? Your answers will be cleared.')) return;
    moved.current = true;
    setAns({});
    setStep(0);
    setPhase('q');
    setStatus('');
  };

  if (phase === 'intro')
    return (
      <div className="cpath cpath-intro">
        <H className="cp-title">What should you learn next?</H>
        <p className="lede">
          Answer seven quick questions to discover the practical training that suits your background, interests and career goals. No contact details
          needed.
        </p>
        <div className="row">
          <button
            type="button"
            className="btn btn-lg"
            onClick={() => {
              moved.current = true;
              setPhase('q');
            }}
          >
            Find My Practical Training
            <ArrowRight size={18} aria-hidden />
          </button>
          <Link className="btn btn-lg btn-ready" href="/free-student-tools/industry-readiness">
            Check My Industry Readiness
            <ArrowRight size={18} className="arr" aria-hidden />
          </Link>
        </div>
        <p className="xs muted">Guidance for exploring options, not a scientific or psychometric assessment.</p>
      </div>
    );

  if (phase === 'result')
    return (
      <CareerResult
        r={scoreCareer(ans)}
        ans={ans}
        headRef={rh}
        H={H}
        onRestart={restart}
        status={status}
        setStatus={setStatus}
        programmes={programmes}
      />
    );

  return (
    <div className="cpath">
      <div className="cp-progress">
        <label htmlFor={`${uid}-p`} className="small">
          Question {step + 1} of {CP_QUESTIONS.length}
        </label>
        <progress id={`${uid}-p`} max={CP_QUESTIONS.length} value={step + 1} />
      </div>
      <fieldset className="cp-q" aria-describedby={err ? `${uid}-err` : undefined}>
        <legend>
          <Hq ref={qh} tabIndex={-1}>
            {q.q}
          </Hq>
        </legend>
        <div className="cp-opts">
          {opts.map((o) => (
            <label key={o.id} className={`cp-opt${sel === o.id ? ' on' : ''}`}>
              <input
                type="radio"
                className="sr-only"
                name={`${uid}-${q.id}`}
                value={o.id}
                checked={sel === o.id}
                onChange={() => {
                  setErr('');
                  setAns((a) => ({ ...a, [q.id]: o.id }));
                }}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
        {err && (
          <p className="field-error" id={`${uid}-err`}>
            {err}
          </p>
        )}
      </fieldset>
      <div className="cp-nav">
        <button type="button" className="btn btn-soft" onClick={() => go(step - 1)} disabled={step === 0}>
          <ArrowLeft size={16} aria-hidden />
          Back
        </button>
        <button type="button" className="btn btn-ghost" onClick={skip}>
          <SkipForward size={16} aria-hidden />
          Skip this question
        </button>
        <button type="button" className="btn" onClick={next}>
          {step === CP_QUESTIONS.length - 1 ? 'See my results' : 'Next'}
          <ArrowRight size={16} aria-hidden />
        </button>
      </div>
      {step > 0 && (
        <button type="button" className="link-btn small" onClick={restart}>
          <RotateCcw size={14} aria-hidden /> Restart
        </button>
      )}
    </div>
  );
}

function CareerResult({
  r,
  ans,
  headRef,
  H,
  onRestart,
  status,
  setStatus,
  programmes,
}: {
  r: CpResult;
  ans: Record<string, string>;
  headRef: React.RefObject<HTMLHeadingElement | null>;
  H: 'h2' | 'h3';
  onRestart: () => void;
  status: string;
  setStatus: (s: string) => void;
  programmes: ExplorerProgramme[];
}) {
  const H3 = (H === 'h2' ? 'h3' : 'h4') as 'h3' | 'h4';
  const [best, ...alts] = r.scores;
  const info = (id: typeof best.id) => {
    const cat = catById(id);
    const catSlug = FAMILY_TO_CAT_SLUG[id];
    const p = catSlug ? programmes.find((x) => x.categorySlug === catSlug) : undefined;
    const sp = SPECIALISATIONS.find((s) => s.id === id);
    return { cat, p, sp };
  };
  const b = info(best.id);
  const all = r.scores.map((s) => info(s.id));
  const summary = () =>
    [
      'HR Remedy India Education – Find Your Career Path (summary)',
      `Generated ${new Date().toLocaleString('en-IN')}. Guidance only, not a scientific assessment.`,
      '',
      `Best match: ${b.cat.name}`,
      ...best.why.map((w) => `  - because ${w}`),
      `Alternatives: ${alts.map((a) => catById(a.id).name).join('; ') || 'none'}`,
      '',
      `Your strengths: ${r.strengths.join('; ') || 'not enough answers to say'}`,
      `Skills to build: ${b.sp?.skills.join(', ') ?? b.p?.keywords.slice(0, 6).join(', ') ?? ''}`,
      `Example roles: ${b.sp?.roles.slice(0, 5).join(', ') ?? b.cat.careers.map((x) => x.role).join(', ')}`,
      `Suggested next step: ${r.nextStep}`,
      '',
      'Talk to a counsellor: +91 99210 04643 · training@hrremedyindia.com',
    ].join('\n');

  return (
    <div className="cpath cp-result">
      <H ref={headRef} tabIndex={-1}>
        Your best match: {b.cat.name}
      </H>
      <p className="xs muted">
        Based on {Object.keys(ans).length} of {CP_QUESTIONS.length} answers. This is guidance to help you explore, not a scientific assessment.
      </p>
      <div className="cp-best" style={{ ['--fam' as string]: b.cat.color, background: b.cat.tint }}>
        <H3>Why this suits you</H3>
        <ul>
          {best.why.length ? (
            best.why.map((w) => <li key={w}>Because {w}.</li>)
          ) : (
            <li>Your answers point broadly to this area; a counsellor can help narrow it down.</li>
          )}
        </ul>
        <div className="cp-cols">
          <div>
            <H3>Your strengths</H3>
            <ul>
              {(r.strengths.length ? r.strengths : ['Willingness to explore new options']).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <H3>Skills you will build</H3>
            <ul>
              {(b.sp?.skills ?? b.p?.learn ?? []).slice(0, 5).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <H3>Example roles</H3>
            <ul>
              {(b.sp?.roles ?? b.cat.careers.map((x) => x.role)).slice(0, 5).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <H3>Practical activities</H3>
            <ul>
              {(b.p?.practise.length ? b.p.practise : b.p?.projects ?? []).slice(0, 4).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <p>
          <b>Suggested next step:</b> {r.nextStep}
        </p>
      </div>
      {alts.length > 0 && (
        <>
          <H3>Also worth exploring</H3>
          <ul className="cp-alts">
            {alts.map((a) => {
              const x = info(a.id);
              return (
                <li key={a.id} style={{ ['--fam' as string]: x.cat.color }}>
                  <span className="fam-dot" />
                  <Link href={x.p ? publicPath(`/training/${x.p.categorySlug}/${x.p.slug}`) : categoryHref(x.cat.id)}>{x.cat.name}</Link>
                  <span className="small muted">{a.why[0] ? `Because ${a.why[0]}.` : ''}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="row cp-actions">
        <Link className="btn" href={b.p ? publicPath(`/training/${b.p.categorySlug}/${b.p.slug}`) : categoryHref(b.cat.id)}>
          Explore Training
          <ArrowRight size={16} aria-hidden />
        </Link>
        {all.some((x) => x.p) && (
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              all.forEach((x) => {
                if (x.p) {
                  const key = `${x.p.categorySlug}/${x.p.slug}`;
                  if (protoActions.toggleCompare(key, x.p.title) === 'removed') {
                    protoActions.toggleCompare(key, x.p.title);
                  }
                }
              });
              setStatus('Added your matches to Compare Practical Training.');
            }}
          >
            <Columns3 size={16} aria-hidden />
            Compare my matches
          </button>
        )}
        {b.p && (
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              const key = `${b.p!.categorySlug}/${b.p!.slug}`;
              const on = protoActions.toggleSave(key, b.p!.title);
              if (!on) protoActions.toggleSave(key, b.p!.title);
              toast('Result saved', `${b.cat.name} is in your saved practical training.`, '/saved', 'Open saved');
            }}
          >
            <Bookmark size={16} aria-hidden />
            Save result
          </button>
        )}
        <button
          type="button"
          className="btn btn-soft"
          onClick={() => {
            downloadText('career-path-summary.txt', summary());
            setStatus('Summary downloaded as career-path-summary.txt.');
          }}
        >
          <Download size={16} aria-hidden />
          Download summary (.txt)
        </button>
        <Link className="btn btn-ghost" href="/counselling">
          <MessageCircle size={16} aria-hidden />
          Talk to a Counsellor
        </Link>
        <button type="button" className="btn btn-ghost" onClick={onRestart}>
          <RotateCcw size={16} aria-hidden />
          Retake
        </button>
      </div>
      <p role="status" className="small">
        {status}
      </p>
      <details className="cp-how">
        <summary>How this recommendation works</summary>
        <p className="small">
          Each answer adds points to one or more training areas (for example, “Analysing numbers” adds points to Finance and Data Science). The three
          areas with the most points are shown. Questions about your challenges and learning style shape the next-step advice, not the score. Nothing
          is stored or sent.
        </p>
      </details>
      <p className="small">
        <Link href="/compare">Open Compare Practical Training</Link>
      </p>
    </div>
  );
}
