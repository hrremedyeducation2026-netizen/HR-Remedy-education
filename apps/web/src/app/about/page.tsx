import Link from 'next/link';
import { Building2, Users } from 'lucide-react';
import { BRAND } from '@hrri/shared';
import { LegacyStatistics } from '@/components/proto/Legacy';
import { Leadership, TrainingDirector } from '@/components/proto/People';
import { Crumbs, Photo } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { buildMetadata, organizationJsonLd } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'About HR Remedy India',
  description: `HR Remedy India Pvt Ltd: HR consulting, recruitment, payroll outsourcing and practical training since ${BRAND.foundingYear}.`,
  path: '/about',
});

export default async function AboutPage() {
  const { programmes, categories } = await getCatalogue();
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Crumbs items={[{ label: 'About Us' }]} />
      <header className="about-hero">
        <div className="wrap about-grid">
          <div>
            <span className="eyebrow">About us</span>
            <h1>An HR company that teaches the work it does.</h1>
            <p className="lede">
              Founded in {BRAND.foundingYear} in Pune, HR Remedy India Pvt Ltd works across HR consulting, payroll outsourcing, talent management,
              corporate training and professional practical training. Its training arm, HR Remedy India Education, brings that everyday HR practice
              into the classroom.
            </p>
            <div className="row">
              <Link className="btn" href="/leadership">
                Our story
              </Link>
              <Link className="btn btn-ghost" href="/training-methodology">
                Training Methodology
              </Link>
            </div>
          </div>
          <Photo name="learners-office-group" eager caption sizes="(max-width: 960px) 100vw, 520px" />
        </div>
      </header>
      <section className="section anchor-target" id="why-hr-remedy-india" aria-labelledby="why-h">
        <div className="wrap">
          <h2 id="why-h" style={{ marginTop: 0 }}>Why HR Remedy India</h2>
        </div>
        <div className="wrap grid g3 about-cards">
          {[
            [
              'Mission',
              'To forge enduring partnerships with clients by delivering high-quality, tailored HR solutions, with personalised support from dedicated teams.',
            ],
            ['Vision', 'To emerge as a global leader in HR consulting, training and outsourcing, renowned for innovation and excellence.'],
            ['Belief', '“Corporate world runs on practical & not just on theory.” The idea behind HR Remedy India’s practical training.'],
          ].map(([h, p]) => (
            <div key={h} className="card card-pad">
              <span className="eyebrow">{h}</span>
              <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem', lineHeight: 1.35 }}>{p}</p>
            </div>
          ))}
        </div>
        <p className="wrap xs muted" style={{ marginTop: 12 }}>
          Mission, vision and belief quoted and condensed from the original About page.
        </p>
      </section>
      <section className="section band-paper">
        <div className="wrap about-split">
          <div>
            <span className="eyebrow">Two sides, one company</span>
            <h2>Services for employers, training for people</h2>
            <p>
              Recruitment, payroll outsourcing, HR consulting, statutory compliance, salary benchmarking and Employer of Record services for companies.
              Practical training for students and professionals across HR, marketing, finance, healthcare, data and more.
            </p>
            <div className="row">
              <Link href="/training" className="btn btn-soft">
                <Users size={16} />
                Training programmes
              </Link>
              <Link href="/industry-connections" className="btn btn-soft">
                <Building2 size={16} />
                Industry connections
              </Link>
            </div>
          </div>
          <ul className="facts-list">
            <li>
              <b>2007</b>
              <span>HR Remedy India Pvt Ltd founded in Pune</span>
            </li>
            <li>
              <b>Today</b>
              <span>Classroom training and live online practical training across India</span>
            </li>
          </ul>
        </div>
      </section>
      <section className="section" aria-labelledby="ab-ach">
        <div className="wrap">
          <h2 id="ab-ach">19+ years in numbers</h2>
          <LegacyStatistics programmeCount={programmes.length} categoryCount={categories.length} />
          <div className="row" style={{ marginTop: 24 }}>
            <Link className="btn btn-soft" href="/industry-connections">
              Explore our industry connections
            </Link>
            <Link className="btn btn-ghost" href="/certifications-and-awards">
              Awards &amp; recognition
            </Link>
          </div>
        </div>
      </section>
      <Leadership />
      <div className="band-paper">
        <TrainingDirector />
      </div>
    </>
  );
}
