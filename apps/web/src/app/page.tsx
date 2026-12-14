import Link from 'next/link';
import { ArrowRight, Compass, Gauge, Headphones, MessagesSquare, Repeat, Search, TrendingUp } from 'lucide-react';
import { BRAND, heritageLabel } from '@hrri/shared';
import { ProgrammeExplorerProto } from '@/components/home/ProgrammeExplorerProto';
import { MethodBridge } from '@/components/proto/Bridge';
import { CareerPath } from '@/components/proto/CareerPath';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { HeroBackdrop } from '@/components/proto/HeroBackdrop';
import { CountUp, HeritageTimeline, LegacyStatistics, RecognitionGallery, StudentSuccess } from '@/components/proto/Legacy';
import { IndustryLogoShowcase } from '@/components/proto/LogoShowcase';
import { Directors, ExpertModel } from '@/components/proto/People';
import { StudentQuestions } from '@/components/proto/StudentQuestions';
import { ToolGrid } from '@/components/proto/ToolGrid';
import { Accordion, Photo } from '@/components/proto/ui';
import { VideoCard } from '@/components/proto/VideoCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { AnimatedHeading } from '@/animations/components/AnimatedHeading';
import { getCatalogue } from '@/lib/data';
import { GENERAL_FAQS, STUDENT_VIDEOS } from '@/lib/proto/content';
import { SPECIALISATIONS } from '@/lib/proto/placements';
import { COMPANY, catById } from '@/lib/proto/site';
import { buildMetadata, localBusinessJsonLd, organizationJsonLd, websiteJsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: `${BRAND.siteName} – ${heritageLabel()} of practical learning`,
  description: `Practical training in HR, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship. HR Remedy India, active since ${BRAND.foundingYear}.`,
  path: '/',
});

const PATHS = [
  { id: 'start', icon: Compass, label: 'Start My Career', to: '/free-student-tools/career-path-finder?goal=start' },
  { id: 'change', icon: Repeat, label: 'Switch My Career', to: '/free-student-tools/career-path-finder?goal=change' },
  { id: 'upskill', icon: TrendingUp, label: 'Upgrade My Skills', to: '/free-student-tools/career-path-finder?goal=upskill' },
  { id: 'find', icon: Search, label: 'Find the Right Practical Training', to: '/training' },
  { id: 'interview', icon: MessagesSquare, label: 'Prepare for Interviews', to: '/free-student-tools/mock-interview' },
  { id: 'talk', icon: Headphones, label: 'Speak to a Career Counsellor', to: '/counselling' },
];

export default async function HomePage() {
  const { categories, programmes } = await getCatalogue();

  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd(), localBusinessJsonLd()]} />

      {/* 1. HERO */}
      <section className="hero" data-scene="0">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow">
              {BRAND.siteName} · Since {BRAND.foundingYear}
            </span>
            <AnimatedHeading as="h1" trigger="load">
              <span className="h-big">{heritageLabel()}</span> of practical learning, now in one place.
            </AnimatedHeading>
            <p className="lede">
              Practical training taught by industry experts: Human Resources, digital marketing, finance, supply chain, healthcare, data, information
              technology, AI, cloud and more. Learn the work, then practise it.
            </p>
            <div className="row hero-ctas">
              <Link className="btn btn-lg" href="/training">
                Explore Practical Training
                <ArrowRight size={18} className="arr" aria-hidden />
              </Link>
              <Link className="btn btn-lg btn-ghost" href="/counselling">
                Talk to a Counsellor
              </Link>
            </div>
            <ul className="hero-proof" role="list">
              <li>
                <span>Practical training since</span>
                <b>
                  <CountUp value={BRAND.foundingYear} />
                  <span className="sr-only">{BRAND.foundingYear}</span>
                </b>
              </li>
              <li>
                <span>Industry experts per programme</span>
                <b>
                  <CountUp value={10} />
                  <span className="sr-only">10</span>
                </b>
              </li>
              <li>
                <span>Live sessions across India</span>
                <b>Classroom &amp; online</b>
              </li>
            </ul>
          </div>
          <div className="hero-art">
            <HeroBackdrop />
            <Photo
              name="learners-with-certificates"
              eager
              sizes="(max-width: 960px) 100vw, 560px"
              className="hero-ph1"
              caption="Learners with their certificates, HR Remedy India"
            />
            <Photo name="classroom-batch" eager sizes="(max-width: 960px) 60vw, 300px" className="hero-ph2" />
            <div className="seal" role="img" aria-label={`Since ${BRAND.foundingYear}`}>
              <i aria-hidden="true">Since</i>
              <b aria-hidden="true">{BRAND.foundingYear}</b>
            </div>
          </div>
        </div>

        {/* quick career question */}
        <div className="wrap">
          <div className="paths">
            <p className="paths-q">What would you like to do next?</p>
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

      {/* 2. INDUSTRY CONNECTIONS (DUAL LOGO MARQUEES) */}
      <IndustryLogoShowcase />

      {/* 3. PRACTICAL TRAINING EXPLORER */}
      <ProgrammeExplorerProto categories={categories} programmes={programmes} />

      {/* 4. FIND YOUR CAREER PATH */}
      <section className="section cp-home" aria-labelledby="cp-home-h" data-scene="4" data-tone="sky">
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
      <section className="section-tight band-paper" aria-labelledby="rd-h" data-scene="5" data-tone="deep">
        <div className="wrap ready-band">
          <Gauge size={36} aria-hidden />
          <div>
            <AnimatedHeading id="rd-h">Are you industry-ready?</AnimatedHeading>
            <p style={{ margin: 0 }}>
              Twelve quick questions, including real workplace scenarios. Get a readiness score across eight areas and know what to work on next.
            </p>
          </div>
          <Link className="btn btn-lg" href="/free-student-tools/industry-readiness">
            Check My Industry Readiness
          </Link>
        </div>
      </section>

      {/* 6. QUESTIONS EVERY STUDENT HAS */}
      <StudentQuestions />

      {/* 7. PLACEMENTS */}
      <section className="section band-paper" aria-labelledby="pl-h" data-scene="6" data-tone="green">
        <div className="wrap">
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
          <LegacyStatistics programmeCount={programmes.length} categoryCount={categories.length} />
          <Link className="btn" href="/placements" style={{ marginTop: 20 }}>
            Explore Placements
            <ArrowRight size={16} className="arr" />
          </Link>
        </div>
      </section>

      {/* 8. TRAINING METHODOLOGY BRIDGE */}
      <MethodBridge />

      {/* 9. INDUSTRY EXPERT TRAINERS + TOOLS & TECHNOLOGIES */}
      <ExpertModel compact />

      {/* 10. STUDENT SUCCESS STORIES */}
      <section className="section band-paper" aria-labelledby="st-h" data-scene="8.2" data-tone="dark">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Student Success Stories</span>
              <AnimatedHeading id="st-h">Where learning has taken our students</AnimatedHeading>
            </div>
            <p>
              Video stories published on HR Remedy India’s website and YouTube channel. Videos load from YouTube only when you press play.
            </p>
          </div>
          <div className="grid g3">
            {STUDENT_VIDEOS.slice(0, 3).map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
          <h3 style={{ marginTop: 32 }}>Students featured on our testimonials page</h3>
          <StudentSuccess />
          <Link href="/student-success-stories" className="btn btn-ghost">
            All Student Success Stories
            <ArrowRight size={16} className="arr" />
          </Link>
        </div>
      </section>

      {/* 11. FREE STUDENT TOOLS */}
      <section className="section" aria-labelledby="ft-h" data-scene="8.5" data-tone="sky">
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
      <section className="section band-paper" aria-labelledby="rec-h" data-scene="8.8" data-tone="peach">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="eyebrow">Certifications &amp; awards</span>
              <AnimatedHeading id="rec-h">Recognised for recruitment, training and HR work</AnimatedHeading>
            </div>
            <p>Awards listed on HR Remedy India’s website from 2009 to 2024, most recent first.</p>
          </div>
          <RecognitionGallery limit={6} />
          <Link className="btn btn-soft" href="/certifications-and-awards" style={{ marginTop: 16 }}>
            View the certifications gallery
          </Link>
        </div>
      </section>

      {/* 13. HERITAGE + LEADERSHIP */}
      <section className="section" aria-labelledby="her-h" data-scene="9" data-tone="mint">
        <div className="wrap ach-grid2">
          <Directors short headingLevel={3} />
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
      <section className="section band-paper" aria-labelledby="faq-h" data-scene="9.5" data-tone="indigo">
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
          </div>
          <Accordion items={GENERAL_FAQS.slice(0, 6).map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
        </div>
      </section>

      {/* 15. COUNSELLING ENQUIRY */}
      <section className="section cta-band" aria-labelledby="cta-h" data-scene="10">
        <div className="wrap enquire-grid">
          <div>
            <AnimatedHeading id="cta-h">
              Not sure which training fits? <em className="serif-i">Ask a counsellor.</em>
            </AnimatedHeading>
            <p className="lede">
              Tell us what you studied and what you want to do next. A counsellor will explain eligibility, the syllabus and the next batch.
            </p>
            <p className="small muted">
              Or call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> · <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </p>
          </div>
          <div className="card card-pad">
            <EnquiryForm compact source="Homepage counselling enquiry" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
    </>
  );
}
