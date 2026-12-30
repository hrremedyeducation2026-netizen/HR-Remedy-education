import { CmsVideo } from '@/components/cms/CmsVideo';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Award, Clock, GraduationCap, Info, MonitorPlay } from 'lucide-react';
import { PROGRAMMES, publicPath, punePath, withSupport } from '@hrri/content';
import { ContactPhone } from '@/components/cms/SiteContent';
import { SupportSections } from '@/components/landing/SupportSections';
import { ProgrammeCard } from '@/components/programme/ProgrammeCard';
import { CompareButton, SaveButton } from '@/components/proto/CourseCard';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { Curriculum } from '@/components/proto/Curriculum';
import { CourseGallery } from '@/components/proto/CourseGallery';
import { Accordion, Photo } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { ToolLogo } from '@/components/proto/ToolLogo';
import { ToolLogos } from '@/components/proto/ToolLogos';
import { PROGRAMME_TOOLS } from '@/lib/proto/software';
import { logoByName } from '@/lib/proto/tool-logos';
import { getSiteContent } from '@/lib/cms/site-content';
import { fillDeep, getPageCopy, getSharedCopy } from '@/lib/cms/visual/server';
import { BATCH_SCHEDULE } from '@/lib/batch-schedule';
import { getCatalogue, getLandingPages, getProgrammePage } from '@/lib/data';
import { enquiryChoices } from '@/lib/programme-props';
import { EXPERTISE } from '@/lib/proto/expertise';
import { familyDefaults } from '@/lib/proto/family-copy';
import { STAGE_EXAMPLES } from '@/lib/proto/methodology';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { buildMetadata, courseJsonLd, NOT_FOUND_METADATA } from '@/lib/seo';
import { photo as photoName } from '@/lib/site';

// Programme photos are a built-in photo name or, once replaced in the CMS, a media-library URL.
const photo = (src: string) => (src.includes('/') ? src : photoName(src));
import { redirectOrNotFound } from '@/lib/cms/redirects';

export const revalidate = 300;
export const dynamicParams = true;

/** Courses with a keyword URL are served by app/(site)/[keyword], which renders this page; next.config.ts redirects this address. */
export function generateStaticParams() {
  return PROGRAMMES.filter((p) => p.status === 'published' && publicPath(`/training/${p.categorySlug}/${p.slug}`) === `/training/${p.categorySlug}/${p.slug}`).map((p) => ({ category: p.categorySlug, slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const data = await getProgrammePage(category, slug);
  if (!data || data.redirect) return NOT_FOUND_METADATA;
  const p = data.programme;
  return buildMetadata({
    title: p.seo.title,
    description: p.seo.description,
    path: `/training/${p.categorySlug}/${p.slug}`,
    image: photo(p.image),
    noindex: p.seo.noindex || p.verification === 'proposed',
  });
}

export default async function ProgrammePage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;

  const [data, catalogue, labels, methodology, content, landings] = await Promise.all([
    getProgrammePage(category, slug),
    getCatalogue(),
    getSharedCopy('shared-training'),
    getPageCopy('methodology'),
    getSiteContent(),
    getLandingPages(),
  ]);
  if (!data) return redirectOrNotFound(`/training/${category}/${slug}`);
  if (data.redirect) permanentRedirect(data.redirect);
  const { related, batches } = data;
  const p = withSupport(data.programme, publicPath(`/training/${category}/${slug}`));
  const cat = catalogue.categories.find((c) => c.slug === p.categorySlug);
  const catName = cat?.name ?? p.categorySlug;
  const local = landings.filter((l) => l.type === 'location' && l.categorySlug === p.categorySlug && l.programmeSlugs.includes(p.slug));
  const localPage = local.find((l) => l.seo.h1.includes('Baner')) ?? local[0];
  const path = `/training/${p.categorySlug}/${p.slug}`;
  const openBatches = batches.filter((b) => b.enrolmentOpen && b.seatsTaken < b.capacity);
  const feePaise = p.feePaise ?? null;
  const famId = CAT_SLUG_TO_FAMILY[p.categorySlug] ?? 'hr';
  const protoCat = catById(famId);
  const fam = { ...familyDefaults(famId, { EXPERTISE, STAGE_EXAMPLES }), ...content?.copy[`fam-${famId}`] };
  const t = fillDeep(labels.copy['programme-page'], { category: catName, programme: p.title, count: p.modules.length }) as Record<string, string>;
  const MODE_LABEL: Record<string, string> = { classroom: t.modeClassroom, online: t.modeOnline, hybrid: t.modeHybrid };
  // Logos show for programmes with tools named in their brochure, or assigned in the CMS (CMS wins).
  const hasOwnTools = !!content?.tech?.areas?.some((a) => a.area === p.slug) || !!PROGRAMME_TOOLS[p.slug];
  const key = `${p.categorySlug}/${p.slug}`;
  const verified = p.verification === 'source_checked';
  const heading = p.seo.h1 || p.title;

  return (
    <div style={{ ['--fam' as string]: protoCat.color }}>
      <JsonLd
        data={courseJsonLd({
          title: heading,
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

      <header className="course-hero" style={{ background: protoCat.tint }}>
        <div className="wrap course-hero-grid">
          <div>
            <Link href={publicPath(`/training/${p.categorySlug}`)} className="cc-fam" style={{ color: protoCat.color, textDecoration: 'none' }}>
              <span className="fam-dot" />
              {catName}
            </Link>
            <h1 style={{ marginTop: 12 }}>{heading}</h1>
            <p className="lede">{p.summary}</p>
            {!verified && (
              <p className="demo-note" style={{ maxWidth: 620 }}>
                <Info size={16} aria-hidden />
                <span>
                  {t.outlineNote}
                </span>
              </p>
            )}
            <div className="row" style={{ marginTop: 20 }}>
              <Link className="btn btn-lg" href={`/counselling?programme=${encodeURIComponent(p.slug)}`} style={{ ['--bg' as string]: protoCat.color, ['--bd' as string]: protoCat.color }}>
                {t.counsellor}
              </Link>
              <a className="btn btn-lg btn-ghost" href="#enquire">
                {t.syllabus}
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
              ['overview', t.navOverview],
              ['curriculum', t.navCurriculum],
              ['skills', t.navSkills],
              ['method', t.navMethod],
              ['experts', t.navExperts],
              ['careers', t.navCareers],
              ['batches', t.navBatches],
              ...(p.faqs.length ? [['faq', t.navFaq]] : []),
              ['enquire', t.navEnquire],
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
            <h2 id="ov-h">{t.overviewHeading}</h2>
            <dl className="facts-row">
              <div>
                <dt>
                  <Clock size={16} aria-hidden /> {t.durationLabel}
                </dt>
                <dd>{p.duration === '' ? BATCH_SCHEDULE : (p.duration ?? <span className="muted">{t.durationEmpty}</span>)}</dd>
              </div>
              <div>
                <dt>
                  <MonitorPlay size={16} aria-hidden /> {t.modeLabel}
                </dt>
                <dd>{p.modes.map((m) => MODE_LABEL[m] ?? m).join(' · ') || <span className="muted">{t.modeEmpty}</span>}</dd>
              </div>
              <div>
                <dt>
                  <GraduationCap size={16} aria-hidden /> {t.eligibilityLabel}
                </dt>
                <dd>{p.eligibility ?? <span className="muted">{t.eligibilityEmpty}</span>}</dd>
              </div>
              <div>
                <dt>
                  <Award size={16} aria-hidden /> {t.certificateLabel}
                </dt>
                <dd>{p.certificate ?? t.certificateDefault}</dd>
              </div>
            </dl>
            {p.intro.map((para) => (
              <p key={para.slice(0, 40)}>{para}</p>
            ))}
            {p.learn.length > 0 && (
              <>
                <h3>{t.learnHeading}</h3>
                <ul className="tick-list two-col">
                  {p.learn.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            {p.suits.length > 0 && (
              <>
                <h3>{t.suitsHeading}</h3>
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
              <h2 id="cu-h">{t.curriculumHeading}</h2>
              <span className="small muted">
                {t.modulesCount}
                {!verified && ` · ${t.outlineLabel}`}
              </span>
            </div>
            {p.modules.length > 0 ? (
              <Curriculum modules={p.modules} expandLabel={t.expandAll ?? 'Expand all'} collapseLabel={t.collapseAll ?? 'Collapse all'} hoursLabel={t.hoursUnit ?? 'hours'} />
            ) : (
              <p className="muted">{t.modulesEmpty}</p>
            )}
          </section>

          <section id="skills" aria-labelledby="sk-h">
            <h2 id="sk-h">{t.skillsHeading}</h2>
            <div className="chips-wrap">
              {p.keywords.slice(0, 10).map((k) => (
                <span key={k} className="badge">
                  {k}
                </span>
              ))}
            </div>
            {p.highlights && p.highlights.length > 0 && (
              <>
                <h3>{t.highlightsHeading ?? 'What students will practise'}</h3>
                <ul className="tick-list">
                  {p.highlights.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            {p.practise.length > 0 ? (
              <ul className="tick-list" style={{ marginTop: 16 }}>
                {p.practise.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ marginTop: 12 }}>
                {t.practiseEmpty}
              </p>
            )}
            {p.tools.length > 0 && (
              <>
                <h3>{t.toolsHeading}</h3>
                <div className="chips-wrap">
                  {p.tools.map((k) => (
                    <span key={k} className="badge badge-tool">
                      <ToolLogo src={logoByName(k)?.src} className="tl-chip" />
                      {k}
                    </span>
                  ))}
                </div>
              </>
            )}
            {p.projects.length > 0 && (
              <>
                <h3>{t.projectsHeading}</h3>
                <ul className="tick-list">
                  {p.projects.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            {p.assessment && (
              <>
                <h3>{t.assessmentHeading ?? 'Assessment and projects'}</h3>
                <p>{p.assessment}</p>
              </>
            )}
            {hasOwnTools ? <ToolLogos fam={famId} slug={p.slug} /> : null}
          </section>

          <section id="method" aria-labelledby="me-h">
            <h2 id="me-h">{t.methodHeading}</h2>
            <p>{t.methodText}</p>
            <ol className="stage-list">
              {(methodology.copy.stages.items as { t: string; d: string }[]).map((st, i) => (
                <li key={st.t}>
                  <span className="stage-n" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <b>{st.t}</b>
                    <span className="small muted">{fam.stages[i]}</span>
                  </div>
                </li>
              ))}
            </ol>
            <p className="small">
              <Link href="/training-methodology">{t.methodLink} →</Link>
            </p>
          </section>

          {(() => {
            const names = p.gallery ?? PROGRAMMES.find((x) => x.categorySlug === p.categorySlug && x.slug === p.slug)?.gallery ?? [];
            return names.length ? (
              <section id="gallery" aria-labelledby="gal-h">
                <h2 id="gal-h">Training photos</h2>
                <p>Photos from HR Remedy India training batches. Select a photo to view it larger.</p>
                <CourseGallery names={names} title={p.title} />
              </section>
            ) : null;
          })()}

          <section id="experts" aria-labelledby="ex-h">
            <h2 id="ex-h">{t.expertsHeading}</h2>
            <p>{t.expertsText}</p>
            <ul className="expert-chips">
              {fam.modules.map((x) => (
                <li key={x.t}>{x.t}</li>
              ))}
            </ul>
            <p className="small">
              <Link href={`/industry-expert-trainers?area=${famId}`}>{t.expertsLink} →</Link>
            </p>
          </section>

          <section id="careers" aria-labelledby="ca-h">
            <h2 id="ca-h">{t.careersHeading}</h2>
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
            {p.careerNote && <p style={{ marginTop: 16 }}>{p.careerNote}</p>}
            <h3 style={{ marginTop: 24 }}>{t.placementHeading}</h3>
            <p>
              {t.placementText} <Link href="/placements">{t.placementLink}</Link>.
            </p>
            <p className="small">
              {t.storiesText} <Link href="/student-success-stories">{t.storiesLink}</Link>
              {localPage ? (
                <>
                  , or see <Link href={localPage.path}>{localPage.seo.h1}</Link> for the Baner classroom
                </>
              ) : null}
              .
            </p>
          </section>

          <section id="batches" aria-labelledby="ba-h">
            <h2 id="ba-h">{t.batchesHeading}</h2>
            <div className="summary-box">
              <b>{t.batchesTitle}</b>
              <p className="small muted" style={{ margin: 0 }}>
                {t.batchesText}
              </p>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <Link className="btn btn-soft btn-sm" href="/counselling">
                {t.batchesButton}
              </Link>
              <ContactPhone className="btn btn-sm" before="Call " />
            </div>
          </section>

          <SupportSections page={p} />

          {p.faqs.length > 0 && (
            <section id="faq" aria-labelledby="faq-h">
              <h2 id="faq-h">{t.faqHeading}</h2>
              <Accordion items={p.faqs.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
            </section>
          )}
        </div>

        <aside className="course-side" aria-label="Enquire about this programme">
          <div id="enquire" className="side-card">
            <h2>{t.formHeading}</h2>
            <p className="small muted" style={{ margin: 0 }}>
              {t.formText}
            </p>
            <EnquiryForm
              courseId={p.code}
              source={`Programme sidebar – ${p.title}`}
              compact
              {...enquiryChoices(catalogue)}
            />
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="section band-paper">
          <div className="wrap">
            <h2>{t.relatedHeading}</h2>
            <div className="grid g3" style={{ marginTop: 20 }}>
              {related.slice(0, 3).map((r) => (
                <ProgrammeCard key={r.code} p={r} categoryName={catName} />
              ))}
            </div>
            <p className="small" style={{ marginTop: 20 }}>
              <Link href={punePath(p.categorySlug)}>{t.puneLink} →</Link>
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
