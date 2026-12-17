import { CmsVideo } from '@/components/cms/CmsVideo';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Award, Clock, GraduationCap, Info, MonitorPlay } from 'lucide-react';
import { CATEGORIES, PROGRAMMES, PUBLISHED_LANDING_PAGES } from '@hrri/content';
import { BRAND } from '@hrri/shared';
import { LandingView } from '@/components/landing/LandingView';
import { ProgrammeCard } from '@/components/programme/ProgrammeCard';
import { CompareButton, SaveButton } from '@/components/proto/CourseCard';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { Accordion, Crumbs, Photo } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue, getCategoryPage, getLanding, getProgrammePage } from '@/lib/data';
import { EXPERTISE } from '@/lib/proto/expertise';
import { STAGES, STAGE_EXAMPLES } from '@/lib/proto/methodology';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { buildMetadata, courseJsonLd } from '@/lib/seo';
import { photo as photoName, PHONE_HREF } from '@/lib/site';

// Programme photos are a built-in photo name or, once replaced in the CMS, a media-library URL.
const photo = (src: string) => (src.includes('/') ? src : photoName(src));
import { redirectOrNotFound } from '@/lib/cms/redirects';

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  const progs = PROGRAMMES.filter((p) => p.status === 'published').map((p) => ({ category: p.categorySlug, slug: p.slug }));
  const pune = CATEGORIES.filter((c) => c.status === 'published').map((c) => ({ category: c.slug, slug: 'pune' }));
  return [...progs, ...pune];
}

const MODE_LABEL: Record<string, string> = { classroom: 'Classroom (Pune)', online: 'Live online', hybrid: 'Hybrid' };

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  if (slug === 'pune') {
    const page = await getLanding(`/training/${category}/pune`);
    return page ? buildMetadata({ title: page.seo.title, description: page.seo.description, path: page.path, noindex: page.seo.noindex }) : {};
  }
  const data = await getProgrammePage(category, slug);
  if (!data || data.redirect) return {};
  const p = data.programme;
  return buildMetadata({
    title: p.seo.title,
    description: p.seo.description,
    path: `/training/${p.categorySlug}/${p.slug}`,
    image: photo(p.image),
    noindex: p.seo.noindex || p.verification === 'proposed',
  });
}

export default async function ProgrammeOrLocationPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;

  if (slug === 'pune') {
    const [page, cat] = await Promise.all([getLanding(`/training/${category}/pune`), getCategoryPage(category)]);
    if (!page || !cat) notFound();
    const { programmes } = await getCatalogue();
    const list = page.programmeSlugs.length
      ? programmes.filter((p) => page.programmeSlugs.includes(p.slug) && p.categorySlug === category)
      : cat.programmes;
    return (
      <LandingView
        page={page}
        programmes={list.length ? list : cat.programmes}
        crumbs={[
          { name: 'Practical training', path: '/training' },
          { name: cat.category.name, path: `/training/${category}` },
          { name: 'Pune', path: page.path },
        ]}
      />
    );
  }

  const [data, catalogue] = await Promise.all([getProgrammePage(category, slug), getCatalogue()]);
  if (!data) return redirectOrNotFound(`/training/${category}/${slug}`);
  if (data.redirect) permanentRedirect(data.redirect);
  const { programme: p, related, batches } = data;
  const catName = CATEGORIES.find((c) => c.slug === p.categorySlug)?.name ?? p.categorySlug;
  const localPage = PUBLISHED_LANDING_PAGES.find((l) => l.type === 'location' && l.categorySlug === p.categorySlug && l.programmeSlugs.includes(p.slug));
  const path = `/training/${p.categorySlug}/${p.slug}`;
  const openBatches = batches.filter((b) => b.enrolmentOpen && b.seatsTaken < b.capacity);
  const feePaise = p.feePaise ?? null;
  const famId = CAT_SLUG_TO_FAMILY[p.categorySlug] ?? 'hr';
  const protoCat = catById(famId);
  const experts = EXPERTISE[famId];
  const stageEx = STAGE_EXAMPLES[famId];
  const key = `${p.categorySlug}/${p.slug}`;
  const verified = p.verification === 'source_checked';

  return (
    <div style={{ ['--fam' as string]: protoCat.color }}>
      <JsonLd
        data={courseJsonLd({
          title: p.title,
          summary: p.summary,
          path,
          code: p.code,
          modes: p.modes,
          duration: p.duration,
          image: photo(p.image),
          feePaise,
          batches: openBatches.map((b) => ({ startDate: b.startDate, mode: b.mode })),
          keywords: p.keywords,
        })}
      />

      <Crumbs items={[{ label: 'Practical Training', to: '/training' }, { label: catName, to: `/training/${p.categorySlug}` }, { label: p.title }]} />

      <header className="course-hero" style={{ background: protoCat.tint }}>
        <div className="wrap course-hero-grid">
          <div>
            <Link href={`/training/${p.categorySlug}`} className="cc-fam" style={{ color: protoCat.color, textDecoration: 'none' }}>
              <span className="fam-dot" />
              {catName}
            </Link>
            <h1 style={{ marginTop: 12 }}>{p.seo.h1 || p.title}</h1>
            <p className="lede">{p.summary}</p>
            {!verified && (
              <p className="demo-note" style={{ maxWidth: 620 }}>
                <Info size={16} aria-hidden />
                <span>
                  The current website lists this programme by title. The outline below is a summary; a counsellor will confirm the latest syllabus
                  and batch schedule.
                </span>
              </p>
            )}
            <div className="row" style={{ marginTop: 20 }}>
              <Link className="btn btn-lg" href={`/counselling?programme=${encodeURIComponent(p.slug)}`} style={{ ['--bg' as string]: protoCat.color, ['--bd' as string]: protoCat.color }}>
                Talk to a Counsellor
              </Link>
              <a className="btn btn-lg btn-ghost" href="#enquire">
                Request syllabus &amp; fees
              </a>
              <SaveButton programmeKey={key} title={p.title} label />
              <CompareButton programmeKey={key} title={p.title} label />
            </div>
          </div>
          <Photo name={p.image} image={p.image.includes('/') ? { src: p.image, alt: p.title, decorative: false, caption: '', focalX: 50, focalY: 50 } : undefined} eager caption sizes="(max-width: 960px) 100vw, 480px" className="course-photo" />
        </div>
      </header>

      <nav className="course-nav" aria-label="Programme sections">
        <div className="wrap">
          <ul>
            {[
              ['overview', 'Overview'],
              ['curriculum', 'Curriculum'],
              ['skills', 'Skills & practice'],
              ['method', 'Methodology'],
              ['experts', 'Expert trainers'],
              ['careers', 'Careers'],
              ['batches', 'Batches & fees'],
              ['faq', 'FAQ'],
              ['enquire', 'Enquire'],
            ].map(([id, l]) => (
              <li key={id}>
                <a href={`#${id}`}>{l}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="wrap course-layout">
        <div className="course-main">
          <section id="overview" aria-labelledby="ov-h">
            <h2 id="ov-h">Overview</h2>
            <dl className="facts-row">
              <div>
                <dt>
                  <Clock size={16} aria-hidden /> Training Duration
                </dt>
                <dd>{p.duration ?? <span className="muted">Ask a counsellor</span>}</dd>
              </div>
              <div>
                <dt>
                  <MonitorPlay size={16} aria-hidden /> Learning mode
                </dt>
                <dd>{p.modes.map((m) => MODE_LABEL[m] ?? m).join(' · ') || <span className="muted">Confirm with counsellor</span>}</dd>
              </div>
              <div>
                <dt>
                  <GraduationCap size={16} aria-hidden /> Eligibility
                </dt>
                <dd>{p.eligibility ?? <span className="muted">See below</span>}</dd>
              </div>
              <div>
                <dt>
                  <Award size={16} aria-hidden /> Certificate
                </dt>
                <dd>{p.certificate ?? 'HR Remedy India certificate'}</dd>
              </div>
            </dl>
            {p.intro.map((para) => (
              <p key={para.slice(0, 40)}>{para}</p>
            ))}
            {p.learn.length > 0 && (
              <>
                <h3>You will learn to</h3>
                <ul className="tick-list two-col">
                  {p.learn.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            {p.suits.length > 0 && (
              <>
                <h3>Who should enrol</h3>
                <ul className="tick-list">
                  {p.suits.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {(p as { video?: { youtubeId?: string; title?: string; transcriptUrl?: string } | null }).video?.youtubeId ? (
            <section id="programme-video" aria-labelledby="pv-h">
              <h2 id="pv-h">{(p as any).video.title}</h2>
              <CmsVideo id={(p as any).video.youtubeId} title={(p as any).video.title} transcriptUrl={(p as any).video.transcriptUrl || undefined} />
            </section>
          ) : null}

          <section id="curriculum" aria-labelledby="cu-h">
            <div className="row between">
              <h2 id="cu-h">Practical Training Curriculum</h2>
              <span className="small muted">
                {p.modules.length} modules{!verified && ' · outline'}
              </span>
            </div>
            {p.modules.length > 0 ? (
              <Accordion
                numbered
                defaultOpen={0}
                items={p.modules.map((m) => ({
                  title: m.title,
                  body: (
                    <ul>
                      {m.items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  ),
                }))}
              />
            ) : (
              <p className="muted">The detailed module list is shared by the training desk.</p>
            )}
          </section>

          <section id="skills" aria-labelledby="sk-h">
            <h2 id="sk-h">Skills &amp; practical work</h2>
            <div className="chips-wrap">
              {p.keywords.slice(0, 10).map((k) => (
                <span key={k} className="badge">
                  {k}
                </span>
              ))}
            </div>
            {p.practise.length > 0 ? (
              <ul className="tick-list" style={{ marginTop: 16 }}>
                {p.practise.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ marginTop: 12 }}>
                Practical activities for this programme will be confirmed by the training desk.
              </p>
            )}
            {p.tools.length > 0 && (
              <>
                <h3>Tools and formats you practise with</h3>
                <div className="chips-wrap">
                  {p.tools.map((k) => (
                    <span key={k} className="badge badge-tool">
                      {k}
                    </span>
                  ))}
                </div>
              </>
            )}
            {p.projects.length > 0 && (
              <>
                <h3>Practical projects</h3>
                <ul className="tick-list">
                  {p.projects.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section id="method" aria-labelledby="me-h">
            <h2 id="me-h">Training methodology</h2>
            <p>Every stage is practised with an example from this training area.</p>
            <ol className="stage-list">
              {STAGES.map((st, i) => (
                <li key={st.t}>
                  <span className="stage-n" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <b>{st.t}</b>
                    <span className="small muted">{stageEx[i]}</span>
                  </div>
                </li>
              ))}
            </ol>
            <p className="small">
              <Link href="/training-methodology">How practical learning works at HR Remedy India →</Link>
            </p>
          </section>

          <section id="experts" aria-labelledby="ex-h">
            <h2 id="ex-h">Our industry expert trainers</h2>
            <p>This programme brings together industry professionals across ten areas of expertise. Each expert focuses on the area they practise at work.</p>
            <ul className="expert-chips">
              {experts.map((x) => (
                <li key={x.t}>{x.t}</li>
              ))}
            </ul>
            <p className="small">
              <Link href={`/industry-expert-trainers?area=${famId}`}>See what each expert teaches →</Link>
            </p>
          </section>

          <section id="careers" aria-labelledby="ca-h">
            <h2 id="ca-h">Career information</h2>
            <div className="grid g2">
              {p.careers.slice(0, 4).map((r) => (
                <div key={r.role} className="card card-pad">
                  <h3 style={{ fontSize: '1.1rem' }}>{r.role}</h3>
                  <p className="small" style={{ margin: 0 }}>
                    {r.work}
                  </p>
                </div>
              ))}
            </div>
            <h3 style={{ marginTop: 24 }}>Placement information</h3>
            <p>
              HR Remedy India supports learners with CV preparation, interview guidance and job references through its recruitment network. Placement is
              not guaranteed. <Link href="/placements">How placement assistance works</Link>.
            </p>
            <p className="small">
              Hear from past learners in <Link href="/student-success-stories">Student Success Stories</Link>
              {localPage ? (
                <>
                  , or see <Link href={localPage.path}>{localPage.seo.h1}</Link> for the Baner classroom
                </>
              ) : null}
              .
            </p>
          </section>

          <section id="batches" aria-labelledby="ba-h">
            <h2 id="ba-h">Batches &amp; Training Fees</h2>
            <div className="summary-box">
              <b>New batches start regularly</b>
              <p className="small muted" style={{ margin: 0 }}>
                Fees depend on the batch and training mode. Ask a counsellor for current batch dates, fees and EMI options.
              </p>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <Link className="btn btn-soft btn-sm" href="/counselling">
                Ask about the next batch
              </Link>
              <a className="btn btn-sm" href={PHONE_HREF}>
                Call {BRAND.phoneDisplay}
              </a>
            </div>
          </section>

          {p.faqs.length > 0 && (
            <section id="faq" aria-labelledby="faq-h">
              <h2 id="faq-h">Frequently asked questions</h2>
              <Accordion items={p.faqs.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
            </section>
          )}
        </div>

        <aside className="course-side" aria-label="Enquire about this programme">
          <div id="enquire" className="side-card">
            <h2>Talk to a Counsellor</h2>
            <p className="small muted" style={{ margin: 0 }}>
              Fees, next batch and whether this programme fits your background.
            </p>
            <EnquiryForm
              courseId={p.code}
              source={`Programme sidebar – ${p.title}`}
              compact
              programmes={catalogue.programmes}
              categories={catalogue.categories}
            />
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="section band-paper">
          <div className="wrap">
            <h2>You may also consider</h2>
            <div className="grid g3" style={{ marginTop: 20 }}>
              {related.slice(0, 3).map((r) => (
                <ProgrammeCard key={r.code} p={r} categoryName={catName} />
              ))}
            </div>
            <p className="small" style={{ marginTop: 20 }}>
              <Link href={`/training/${p.categorySlug}/pune`}>{catName} training in Pune →</Link>
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
