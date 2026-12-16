import Link from 'next/link';
import { Fragment } from 'react';
import { ArrowRight, Compass, Gauge, Headphones, MessagesSquare, Repeat, Search, TrendingUp } from 'lucide-react';
import { BRAND, heritageLabel } from '@hrri/shared';
import { ProgrammeExplorerProto } from '@/components/home/ProgrammeExplorerProto';
import { MethodBridge } from '@/components/proto/Bridge';
import { CareerPath } from '@/components/proto/CareerPath';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { AreaBreakdown } from '@/components/proto/AreaBreakdown';
import { areaStats } from '@/lib/proto/stats';
import { HeritageTimeline, LegacyStatistics, RecognitionGallery, StudentSuccess } from '@/components/proto/Legacy';
import { IndustryLogoShowcase } from '@/components/proto/LogoShowcase';
import { Directors, ExpertModel } from '@/components/proto/People';
import { StudentQuestions } from '@/components/proto/StudentQuestions';
import { ToolGrid } from '@/components/proto/ToolGrid';
import { Accordion } from '@/components/proto/ui';
import { VideoCard } from '@/components/proto/VideoCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { AnimatedHeading } from '@/animations/components/AnimatedHeading';
import { CareerJourney } from '@/components/career-journey/CareerJourney';
import { SuccessStoriesCta } from '@/components/home/SuccessStoriesCta';
import { PaperAccent } from '@/components/paper/PaperAccent';
import { PlacementScene } from '@/components/placements/PlacementScene';
import { getCatalogue, getHomePage, getVideoSettings, type HomePageDoc } from '@/lib/data';
import { GENERAL_FAQS, STUDENT_VIDEOS } from '@/lib/proto/content';
import { SPECIALISATIONS } from '@/lib/proto/placements';
import { COMPANY, catById } from '@/lib/proto/site';
import { buildMetadata, localBusinessJsonLd, organizationJsonLd, websiteJsonLd } from '@/lib/seo';
import { HOME_PAGE_DEFAULT } from '@/lib/cms/kinds';

const HOME_DEFAULT_SECTIONS = HOME_PAGE_DEFAULT.sections;

export const revalidate = 300;

const fill = (v: string) => v.replace('{siteName}', BRAND.siteName).replace('{heritage}', heritageLabel()).replace('{foundingYear}', String(BRAND.foundingYear));

export async function generateMetadata() {
  const { seo } = await getHomePage();
  return buildMetadata({
    title: fill(seo?.title || HOME_PAGE_DEFAULT.seo.title),
    description: fill(seo?.description || HOME_PAGE_DEFAULT.seo.description),
    path: '/',
    noindex: seo?.noindex,
  });
}

const PATHS = [
  { id: 'start', icon: Compass, label: 'Start My Career', to: '/free-student-tools/career-path-finder?goal=start' },
  { id: 'change', icon: Repeat, label: 'Switch My Career', to: '/free-student-tools/career-path-finder?goal=change' },
  { id: 'upskill', icon: TrendingUp, label: 'Upgrade My Skills', to: '/free-student-tools/career-path-finder?goal=upskill' },
  { id: 'find', icon: Search, label: 'Find the Right Practical Training', to: '/training' },
  { id: 'interview', icon: MessagesSquare, label: 'Prepare for Interviews', to: '/free-student-tools/mock-interview' },
  { id: 'talk', icon: Headphones, label: 'Speak to a Career Counsellor', to: '/counselling' },
];

type Sections = HomePageDoc['sections'];
type Section<T extends Sections[number]['type']> = Extract<Sections[number], { type: T }>;
const DEFAULTS = Object.fromEntries(HOME_DEFAULT_SECTIONS.map((x) => [x.type, x])) as { [K in Sections[number]['type']]: Section<K> };
function section<T extends Sections[number]['type']>(doc: HomePageDoc, type: T): Section<T> {
  return ((doc.sections ?? []).find((x) => x.type === type) as Section<T> | undefined) ?? DEFAULTS[type];
}
/** CMS tokens keep the heritage label and founding year computed, so the copy never goes stale. */
const year = (v: string) => v.replace('{foundingYear}', String(BRAND.foundingYear));

export default async function HomePage() {
  const [{ categories, programmes }, home, videos] = await Promise.all([getCatalogue(), getHomePage(), getVideoSettings()]);
  const hero = section(home, 'hero');
  const facts = section(home, 'facts').items;
  const paths = section(home, 'paths');
  const enquiry = section(home, 'enquiry');

  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd(), localBusinessJsonLd()]} />

      {/* 1. HERO: "The Unfolding Career Journey" (approved paper-ribbon design) */}
      <section className="rh" aria-labelledby="hero-h">
        {/* Desktop: the stage holds still over a short runway while the journey plays, then scrolls on. */}
        <div className="rh-stage">
          <div className="rh-wrap">
            <div className="rh-copy">
              <p className="rh-brand">
                <span className="rh-brand-name">
                  {BRAND.siteName}
                  <span className="rh-brand-dot" aria-hidden="true"> ·</span>
                </span>{' '}
                <span className="rh-brand-date">
                  Since {BRAND.foundingYear}
                  <span className="rh-brand-rule" aria-hidden="true">
                    <span className="rh-brand-glint" />
                  </span>
                </span>
              </p>
              <h1 id="hero-h" className="rh-title" style={{ ['--d' as string]: 1 }}>
                {hero.headingLines.map((line, i) => {
                  const [before, after] = line.includes('{heritage}') ? line.split('{heritage}') : [line, null];
                  return (
                    <Fragment key={i}>
                      {i > 0 ? ' ' : null}
                      <span className="rh-line">
                        {after === null ? (
                          before
                        ) : (
                          <>
                            {before}
                            <span className="rh-gold">{heritageLabel()}</span>
                            {after}
                          </>
                        )}
                      </span>
                    </Fragment>
                  );
                })}
              </h1>
              <p className="rh-lede" style={{ ['--d' as string]: 2 }}>
                {hero.lede}
              </p>
              <div className="rh-ctas" style={{ ['--d' as string]: 3 }}>
                <Link className="rh-btn rh-btn--primary" href={hero.primaryCta.href}>
                  {hero.primaryCta.label}
                  <ArrowRight size={18} className="arr" aria-hidden />
                </Link>
                <Link className="rh-btn rh-btn--ghost" href={hero.secondaryCta.href}>
                  {hero.secondaryCta.label}
                </Link>
              </div>
              {/* Decorative sculpture (desktop: right of the copy; phones: between the actions and the facts). */}
              <div className="rh-art">
                <CareerJourney />
              </div>
              <ul className="rh-facts" role="list">
                <li className="rh-fact rh-fact--year" style={{ ['--i' as string]: 0 }}>
                  <div className="rh-fact-card">
                    <span className="sr-only">
                      {facts[0].label} {year(facts[0].value)}
                    </span>
                    <b aria-hidden="true">{year(facts[0].value)}</b>
                    <span aria-hidden="true">{facts[0].label}</span>
                  </div>
                </li>
                <li className="rh-fact rh-fact--experts" style={{ ['--i' as string]: 1 }}>
                  <div className="rh-fact-card">
                    <b>{year(facts[1].value)}</b>
                    <span>{facts[1].label}</span>
                  </div>
                </li>
                <li className="rh-fact rh-fact--mode" style={{ ['--i' as string]: 2 }}>
                  <div className="rh-fact-card">
                    <b>{year(facts[2].value)}</b>
                    <span>{facts[2].label}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="rh-runway" aria-hidden="true" />
      </section>

      {/* 2. STATISTICS (five green-and-gold cards; values from lib/proto/stats.ts) */}
      <section className="hstats" aria-labelledby="hstats-h" data-surface="dark-royal">
        <div className="wrap hstats-wrap">
          <h2 id="hstats-h" className="sr-only">
            HR Remedy India in numbers
          </h2>
          <LegacyStatistics id="home-stats" programmeCount={programmes.length} categoryCount={categories.length} />
          <AreaBreakdown areas={areaStats(categories, programmes)} />
        </div>
      </section>

      {/* Quick career question */}
      {paths.visible !== false && (
        <section className="paths-band" aria-labelledby="paths-h" data-surface="pearl">
          <div className="wrap">
            <div className="paths">
              <h2 id="paths-h" className="paths-q">{paths.heading}</h2>
              <ul>
                {PATHS.map((p, i) => (
                  <li key={p.id} style={{ ['--i' as string]: i }}>
                    <Link href={p.to}>
                      <p.icon size={18} aria-hidden />
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 3. INDUSTRY CONNECTIONS (DUAL LOGO MARQUEES) */}
      <div data-surface="pearl">
        <IndustryLogoShowcase />
      </div>

      {/* 3. PRACTICAL TRAINING EXPLORER */}
      <div data-surface="mist">
        <ProgrammeExplorerProto categories={categories} programmes={programmes} />
      </div>

      {/* 4. FIND YOUR CAREER PATH */}
      <section className="section cp-home" aria-labelledby="cp-home-h" data-surface="dark-midnight">
        <div className="wrap cp-home-grid">
          <div>
            <span className="eyebrow">Find Your Career Path</span>
            <AnimatedHeading id="cp-home-h">Not sure where to start?</AnimatedHeading>
            <p className="muted">Seven questions about your background and interests. You see the reasons behind every suggestion.</p>
          </div>
          <div className="card card-pad">
            <CareerPath headingLevel={3} programmes={programmes} />
          </div>
        </div>
      </section>

      {/* 5. INDUSTRY READINESS */}
      <section className="section-tight rd-band" aria-labelledby="rd-h" data-surface="sage-light">
        <div className="wrap ready-band">
          <Gauge size={36} aria-hidden />
          <div>
            <AnimatedHeading id="rd-h">Are you industry-ready?</AnimatedHeading>
            <p style={{ margin: 0 }}>
              Twelve quick questions, including real workplace scenarios. Get a readiness score across eight areas and know what to work on next.
            </p>
          </div>
          <Link className="btn btn-lg btn-ready" href="/free-student-tools/industry-readiness">
            Check My Industry Readiness
            <ArrowRight size={18} className="arr" aria-hidden />
          </Link>
        </div>
      </section>

      {/* 6. QUESTIONS EVERY STUDENT HAS */}
      <div data-surface="pearl">
        <StudentQuestions />
      </div>

      {/* 7. PLACEMENTS */}
      <section className="section pl-band" aria-labelledby="pl-h" data-surface="dark-midnight">
        <div className="wrap pl-grid">
          <div className="pl-copy">
          <div className="section-head">
            <div>
              <span className="eyebrow">Placements</span>
              <AnimatedHeading id="pl-h">Placement support for every specialisation</AnimatedHeading>
            </div>
            <p>
              CV preparation, interview practice and job references through HR Remedy India’s recruitment network. Placement support is not a job
              guarantee.
            </p>
          </div>
          <ul className="spec-chips">
            {SPECIALISATIONS.map((s) => (
              <li key={s.slug}>
                <Link href={`/placements?area=${s.slug}`} style={{ ['--fam' as string]: catById(s.id).color }}>
                  <span className="fam-dot" />
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link className="btn metal-gold" href="/placements" style={{ marginTop: 20 }}>
            Explore Placements
            <ArrowRight size={16} className="arr" aria-hidden />
          </Link>
          </div>
          <PlacementScene className="pl-scene" />
        </div>
      </section>

      {/* 8. TRAINING METHODOLOGY BRIDGE */}
      <div data-surface="dark-royal">
        <MethodBridge />
      </div>

      {/* 9. INDUSTRY EXPERT TRAINERS + TOOLS & TECHNOLOGIES */}
      <div data-surface="pearl">
        <ExpertModel compact />
      </div>

      {/* 10. STUDENT SUCCESS STORIES */}
      <section className="section st-band" aria-labelledby="st-h" data-surface="dark-emerald">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Student Success Stories</span>
              <AnimatedHeading id="st-h">Where learning has taken our students</AnimatedHeading>
            </div>
            <div className="st-aside">
              <PaperAccent variant="certificate" tone="dark" size={124} mobile className="st-accent" />
              <p>
                Video stories published on HR Remedy India’s website and YouTube channel. Videos load from YouTube only when you press play.
              </p>
            </div>
          </div>
          <div className="grid g3">
            {STUDENT_VIDEOS.slice(0, 3).map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
          {videos.playlistUrl === undefined ? <SuccessStoriesCta /> : <SuccessStoriesCta href={videos.playlistUrl || null} />}
          <h3 style={{ marginTop: 32 }}>Students featured on our testimonials page</h3>
          <StudentSuccess />
          <Link href="/student-success-stories" className="btn btn-ghost">
            All Student Success Stories
            <ArrowRight size={16} className="arr" aria-hidden />
          </Link>
        </div>
      </section>

      {/* 11. FREE STUDENT TOOLS */}
      <section className="section" aria-labelledby="ft-h" data-surface="mist">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Plan your next step</span>
              <AnimatedHeading id="ft-h">Free Student Tools</AnimatedHeading>
            </div>
            <p>Plan your next step with six free tools. No sign-up; everything runs in your browser and nothing is sent.</p>
          </div>
          <ToolGrid />
        </div>
      </section>

      {/* 12. CERTIFICATIONS & AWARDS */}
      <section className="section" aria-labelledby="rec-h" data-surface="pearl">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Certifications &amp; awards</span>
              <AnimatedHeading id="rec-h">Recognised for recruitment, training and HR work</AnimatedHeading>
            </div>
            <div className="rec-aside">
              <PaperAccent variant="trophy" size={120} mobile className="rec-accent" />
              <p>Awards listed on HR Remedy India’s website from 2009 to 2024, most recent first.</p>
            </div>
          </div>
          <RecognitionGallery limit={6} />
          <Link className="btn btn-soft" href="/certifications-and-awards" style={{ marginTop: 16 }}>
            View the certifications gallery
          </Link>
        </div>
      </section>

      {/* 13. HERITAGE + LEADERSHIP */}
      <section className="section her-band" aria-labelledby="her-h" data-surface="dark-sage">
        <div className="wrap ach-grid2">
          <Directors short headingLevel={2} />
          <div>
            <span className="eyebrow">Our heritage</span>
            <AnimatedHeading id="her-h">Since {BRAND.foundingYear}: our journey through the years</AnimatedHeading>
            <p className="muted">
              From a Pune job consultancy to a practical training institute. Milestones come from the “Our History” graphic and About page on the
              company website.
            </p>
            <HeritageTimeline />
            <Link href="/leadership" className="btn btn-ghost btn-sm" style={{ marginTop: 6 }}>
              The full timeline <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 14. FAQ */}
      <section className="section" aria-labelledby="faq-h" data-surface="mist">
        <div className="wrap faq-grid">
          <div>
            <span className="eyebrow">Questions</span>
            <AnimatedHeading id="faq-h">Frequently asked</AnimatedHeading>
            <p className="muted">
              Can’t find your answer? <Link href="/contact">Contact the training desk</Link>.
            </p>
            <Link className="btn btn-soft" href="/faq">
              All FAQs
            </Link>
            <PaperAccent variant="question" size={128} className="faq-accent" />
          </div>
          <Accordion items={GENERAL_FAQS.slice(0, 6).map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
        </div>
      </section>

      {/* 15. COUNSELLING ENQUIRY */}
      <section className="section cta-band" aria-labelledby="cta-h" data-surface="dark-royal">
        <div className="wrap enquire-grid">
          <div>
            <AnimatedHeading id="cta-h">
              {enquiry.heading} <em className="serif-i">{enquiry.emphasis}</em>
            </AnimatedHeading>
            <p className="lede">{enquiry.lede}</p>
            <p className="small muted">
              Or call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> · <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </p>
            <PaperAccent variant="envelope" tone="dark" size={164} className="cta-accent" />
          </div>
          <div className="card card-pad">
            <EnquiryForm compact source="Homepage counselling enquiry" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
    </>
  );
}
