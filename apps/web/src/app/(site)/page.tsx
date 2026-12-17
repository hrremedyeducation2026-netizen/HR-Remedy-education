import Link from 'next/link';
import { Fragment } from 'react';
import { ArrowRight, Compass, Gauge, Headphones, MessagesSquare, Repeat, Search, TrendingUp, type LucideIcon } from 'lucide-react';
import { BRAND, heritageLabel } from '@hrri/shared';
import { ProgrammeExplorerProto, type ExplorerCopy } from '@/components/home/ProgrammeExplorerProto';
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
import { HeroArtwork, HERO_ART_DEFAULT } from '@/components/home/HeroArtwork';
import { getClaims } from '@/lib/claims';
import { SuccessStoriesCta } from '@/components/home/SuccessStoriesCta';
import { PaperAccent } from '@/components/paper/PaperAccent';
import { PlacementScene } from '@/components/placements/PlacementScene';
import { getCatalogue, getHomePage, getVideoSettings } from '@/lib/data';
import { getContact, getGeneralFaqs, getSiteContent, getStudentVideos } from '@/lib/cms/site-content';
import { applySpecialisation } from '@/lib/proto/family-copy';
import { SPECIALISATIONS } from '@/lib/proto/placements';
import { catById } from '@/lib/proto/site';
import { buildMetadata, localBusinessJsonLd, organizationJsonLd, websiteJsonLd } from '@/lib/seo';
import { HOME_PAGE_DEFAULT } from '@/lib/cms/kinds';
import { ContactEmail, ContactPhone } from '@/components/cms/SiteContent';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsBlock } from '@/components/cms/CmsBlocks';

export const revalidate = 300;

export async function generateMetadata() {
  const home = await getHomePage();
  const { seo } = (await getPageCopy('home', {}, home === HOME_PAGE_DEFAULT ? null : (home as Record<string, unknown>))).copy;
  return buildMetadata({ title: seo.title, description: seo.description, path: '/', noindex: home.seo?.noindex });
}

const PATH_ICONS: Record<string, LucideIcon> = { start: Compass, change: Repeat, upskill: TrendingUp, find: Search, interview: MessagesSquare, talk: Headphones };

export default async function HomePage() {
  const [{ categories, programmes }, home, videos, claims, content, stories, faqs, contact] = await Promise.all([getCatalogue(), getHomePage(), getVideoSettings(), getClaims(), getSiteContent(), getStudentVideos(), getGeneralFaqs(), getContact()]);
  // Before the CMS cutover getHomePage() is the repository default, so the copy below is the current approved copy.
  const L = await getPageCopy('home', {}, home === HOME_PAGE_DEFAULT ? null : (home as Record<string, unknown>));
  const c = L.copy;
  // Heading lines keep the {heritage} token so it renders in the approved gold style.
  const headingLines = (L.blocks.find((b) => b.id === 'hero')!.fields.headingLines as string[]).map((x) => x.replace('{foundingYear}', String(BRAND.foundingYear)).replace('{siteName}', BRAND.siteName));
  const hero = c.hero;
  const facts = hero.facts as { value: string; label: string }[];
  // CMS-managed illustration; an empty or library-slug value falls back to the approved file.
  const heroImg = (hero.image ?? {}) as { src?: string; alt?: string; decorative?: boolean };
  const heroSrc = heroImg.src && /^(\/|https:\/\/)/.test(heroImg.src) ? heroImg.src : HERO_ART_DEFAULT.src;
  const heroAlt = heroImg.decorative ? '' : heroImg.alt || HERO_ART_DEFAULT.alt;

  const SECTIONS: Record<string, () => React.ReactNode> = {
    hero: () => (
      /* 1. HERO: "The Unfolding Career Journey" (approved paper-ribbon design) */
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
                {headingLines.map((line, i) => {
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
                {hero.secondaryCta.label && hero.secondaryCta.href ? (
                  <Link className="rh-btn rh-btn--ghost" href={hero.secondaryCta.href}>
                    {hero.secondaryCta.label}
                  </Link>
                ) : null}
              </div>
              {/* Illustration (desktop: right of the copy; phones: between the actions and the facts). */}
              <div className="rh-art">
                <HeroArtwork src={heroSrc} alt={heroAlt} />
              </div>
              <ul className="rh-facts" role="list">
                <li className="rh-fact rh-fact--year" style={{ ['--i' as string]: 0 }}>
                  <div className="rh-fact-card">
                    <span className="sr-only">
                      {facts[0].label} {facts[0].value}
                    </span>
                    <b aria-hidden="true">{facts[0].value}</b>
                    <span aria-hidden="true">{facts[0].label}</span>
                  </div>
                </li>
                <li className="rh-fact rh-fact--experts" style={{ ['--i' as string]: 1 }}>
                  <div className="rh-fact-card">
                    <b>{facts[1].value}</b>
                    <span>{facts[1].label}</span>
                  </div>
                </li>
                <li className="rh-fact rh-fact--mode" style={{ ['--i' as string]: 2 }}>
                  <div className="rh-fact-card">
                    <b>{facts[2].value}</b>
                    <span>{facts[2].label}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="rh-runway" aria-hidden="true" />
      </section>
    ),
    stats: () => (
      /* 2. STATISTICS (five green-and-gold cards; values from lib/proto/stats.ts) */
      <section className="hstats" aria-labelledby="hstats-h" data-surface="dark-royal">
        <div className="wrap hstats-wrap">
          <h2 id="hstats-h" className="sr-only">
            {c.stats.heading}
          </h2>
          <LegacyStatistics id="home-stats" programmeCount={programmes.length} categoryCount={categories.length} claims={claims} />
          <AreaBreakdown areas={areaStats(categories, programmes)} />
        </div>
      </section>
    ),
    paths: () => (
      /* Quick career question */
      <section className="paths-band" aria-labelledby="paths-h" data-surface="pearl">
        <div className="wrap">
          <div className="paths">
            <h2 id="paths-h" className="paths-q">{c.paths.heading}</h2>
            <ul>
              {(c.paths.links as { icon: string; link: { label: string; href: string } }[]).map((p, i) => {
                const Icon = PATH_ICONS[p.icon] ?? ArrowRight;
                return (
                  <li key={p.link.href + p.link.label} style={{ ['--i' as string]: i }}>
                    <Link href={p.link.href || '/training'}>
                      <Icon size={18} aria-hidden />
                      {p.link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    ),
    logos: () => (
      /* 3. INDUSTRY CONNECTIONS (DUAL LOGO MARQUEES) */
      <div data-surface="pearl">
        <IndustryLogoShowcase />
      </div>
    ),
    explorer: () => (
      /* 3. PRACTICAL TRAINING EXPLORER */
      <div data-surface="mist">
        <ProgrammeExplorerProto categories={categories} programmes={programmes} copy={c.explorer as ExplorerCopy} />
      </div>
    ),
    'career-path': () => (
      /* 4. FIND YOUR CAREER PATH */
      <section className="section cp-home" aria-labelledby="cp-home-h" data-surface="dark-midnight">
        <div className="wrap cp-home-grid">
          <div>
            {c['career-path'].eyebrow ? <span className="eyebrow">{c['career-path'].eyebrow}</span> : null}
            <AnimatedHeading id="cp-home-h">{c['career-path'].heading}</AnimatedHeading>
            {c['career-path'].lede ? <p className="muted">{c['career-path'].lede}</p> : null}
          </div>
          <div className="card card-pad">
            <CareerPath headingLevel={3} programmes={programmes} />
          </div>
        </div>
      </section>
    ),
    readiness: () => (
      /* 5. INDUSTRY READINESS */
      <section className="section-tight rd-band" aria-labelledby="rd-h" data-surface="sage-light">
        <div className="wrap ready-band">
          <Gauge size={36} aria-hidden />
          <div>
            <AnimatedHeading id="rd-h">{c.readiness.heading}</AnimatedHeading>
            {c.readiness.lede ? <p style={{ margin: 0 }}>{c.readiness.lede}</p> : null}
          </div>
          <Link className="btn btn-lg btn-ready" href={c.readiness.cta.href}>
            {c.readiness.cta.label}
            <ArrowRight size={18} className="arr" aria-hidden />
          </Link>
        </div>
      </section>
    ),
    questions: () => (
      /* 6. QUESTIONS EVERY STUDENT HAS */
      <div data-surface="pearl">
        <StudentQuestions />
      </div>
    ),
    placements: () => (
      /* 7. PLACEMENTS */
      <section className="section pl-band" aria-labelledby="pl-h" data-surface="dark-midnight">
        <div className="wrap pl-grid">
          <div className="pl-copy">
          <div className="section-head">
            <div>
              {c.placements.eyebrow ? <span className="eyebrow">{c.placements.eyebrow}</span> : null}
              <AnimatedHeading id="pl-h">{c.placements.heading}</AnimatedHeading>
            </div>
            {c.placements.lede ? <p>{c.placements.lede}</p> : null}
          </div>
          <ul className="spec-chips">
            {SPECIALISATIONS.map((s) => applySpecialisation(s, content?.copy[`fam-${s.id}`])).map((s) => (
              <li key={s.slug}>
                <Link href={`/placements?area=${s.slug}`} style={{ ['--fam' as string]: catById(s.id).color }}>
                  <span className="fam-dot" />
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
          {c.placements.cta.label && c.placements.cta.href ? (
            <Link className="btn metal-gold" href={c.placements.cta.href} style={{ marginTop: 20 }}>
              {c.placements.cta.label}
              <ArrowRight size={16} className="arr" aria-hidden />
            </Link>
          ) : null}
          </div>
          <PlacementScene className="pl-scene" />
        </div>
      </section>
    ),
    method: () => (
      /* 8. TRAINING METHODOLOGY BRIDGE */
      <div data-surface="dark-royal">
        <MethodBridge />
      </div>
    ),
    experts: () => (
      /* 9. INDUSTRY EXPERT TRAINERS + TOOLS & TECHNOLOGIES */
      <div data-surface="pearl">
        <ExpertModel compact />
      </div>
    ),
    stories: () => (
      /* 10. STUDENT SUCCESS STORIES */
      <section className="section st-band" aria-labelledby="st-h" data-surface="dark-emerald">
        <div className="wrap">
          <div className="section-head">
            <div>
              {c.stories.eyebrow ? <span className="eyebrow">{c.stories.eyebrow}</span> : null}
              <AnimatedHeading id="st-h">{c.stories.heading}</AnimatedHeading>
            </div>
            <div className="st-aside">
              <PaperAccent variant="certificate" tone="dark" size={124} mobile className="st-accent" />
              {c.stories.lede ? <p>{c.stories.lede}</p> : null}
            </div>
          </div>
          <div className="grid g3">
            {stories.slice(0, 3).map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
          {videos.playlistUrl === undefined ? <SuccessStoriesCta /> : <SuccessStoriesCta href={videos.playlistUrl || null} />}
          {c.stories.subheading ? <h3 style={{ marginTop: 32 }}>{c.stories.subheading}</h3> : null}
          <StudentSuccess />
          {c.stories.cta.label && c.stories.cta.href ? (
            <Link href={c.stories.cta.href} className="btn btn-ghost">
              {c.stories.cta.label}
              <ArrowRight size={16} className="arr" aria-hidden />
            </Link>
          ) : null}
        </div>
      </section>
    ),
    tools: () => (
      /* 11. FREE STUDENT TOOLS */
      <section className="section" aria-labelledby="ft-h" data-surface="mist">
        <div className="wrap">
          <div className="section-head">
            <div>
              {c.tools.eyebrow ? <span className="eyebrow">{c.tools.eyebrow}</span> : null}
              <AnimatedHeading id="ft-h">{c.tools.heading}</AnimatedHeading>
            </div>
            {c.tools.lede ? <p>{c.tools.lede}</p> : null}
          </div>
          <ToolGrid />
        </div>
      </section>
    ),
    recognition: () => (
      /* 12. CERTIFICATIONS & AWARDS */
      <section className="section" aria-labelledby="rec-h" data-surface="pearl">
        <div className="wrap">
          <div className="section-head">
            <div>
              {c.recognition.eyebrow ? <span className="eyebrow">{c.recognition.eyebrow}</span> : null}
              <AnimatedHeading id="rec-h">{c.recognition.heading}</AnimatedHeading>
            </div>
            <div className="rec-aside">
              <PaperAccent variant="trophy" size={120} mobile className="rec-accent" />
              {c.recognition.lede ? <p>{c.recognition.lede}</p> : null}
            </div>
          </div>
          <RecognitionGallery limit={6} />
          {c.recognition.cta.label && c.recognition.cta.href ? (
            <Link className="btn btn-soft" href={c.recognition.cta.href} style={{ marginTop: 16 }}>
              {c.recognition.cta.label}
            </Link>
          ) : null}
        </div>
      </section>
    ),
    heritage: () => (
      /* 13. HERITAGE + LEADERSHIP */
      <section className="section her-band" aria-labelledby="her-h" data-surface="dark-sage">
        <div className="wrap ach-grid2">
          <Directors short headingLevel={2} />
          <div>
            {c.heritage.eyebrow ? <span className="eyebrow">{c.heritage.eyebrow}</span> : null}
            <AnimatedHeading id="her-h">{c.heritage.heading}</AnimatedHeading>
            {c.heritage.lede ? <p className="muted">{c.heritage.lede}</p> : null}
            <HeritageTimeline />
            {c.heritage.cta.label && c.heritage.cta.href ? (
              <Link href={c.heritage.cta.href} className="btn btn-ghost btn-sm" style={{ marginTop: 6 }}>
                {c.heritage.cta.label} <span aria-hidden="true">→</span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    ),
    faq: () => (
      /* 14. FAQ */
      <section className="section" aria-labelledby="faq-h" data-surface="mist">
        <div className="wrap faq-grid">
          <div>
            {c.faq.eyebrow ? <span className="eyebrow">{c.faq.eyebrow}</span> : null}
            <AnimatedHeading id="faq-h">{c.faq.heading}</AnimatedHeading>
            {c.faq.helpLink.label && c.faq.helpLink.href ? (
              <p className="muted">
                {c.faq.helpText} <Link href={c.faq.helpLink.href}>{c.faq.helpLink.label}</Link>.
              </p>
            ) : null}
            {c.faq.cta.label && c.faq.cta.href ? (
              <Link className="btn btn-soft" href={c.faq.cta.href}>
                {c.faq.cta.label}
              </Link>
            ) : null}
            <PaperAccent variant="question" size={128} className="faq-accent" />
          </div>
          <Accordion items={faqs.slice(0, 6).map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
        </div>
      </section>
    ),
    enquiry: () => (
      /* 15. COUNSELLING ENQUIRY */
      <section className="section cta-band" aria-labelledby="cta-h" data-surface="dark-royal">
        <div className="wrap enquire-grid">
          <div>
            <AnimatedHeading id="cta-h">
              {c.enquiry.heading} {c.enquiry.emphasis ? <em className="serif-i">{c.enquiry.emphasis}</em> : null}
            </AnimatedHeading>
            {c.enquiry.lede ? <p className="lede">{c.enquiry.lede}</p> : null}
            <p className="small muted">
              {c.enquiry.callLabel} <ContactPhone /> · <ContactEmail />
            </p>
            <PaperAccent variant="envelope" tone="dark" size={164} className="cta-accent" />
          </div>
          <div className="card card-pad">
            <EnquiryForm compact source="Homepage counselling enquiry" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
    ),
  };

  return (
    <>
      <JsonLd data={[organizationJsonLd(contact), websiteJsonLd(), localBusinessJsonLd(contact)]} />
      {/* Sections render in the order and visibility set in the CMS (code order before the cutover). */}
      {L.visible.map((b) => <Fragment key={b.id}>{b.type ? <CmsBlock block={b} /> : SECTIONS[b.id]?.()}</Fragment>)}
    </>
  );
}
