import { notFound } from 'next/navigation';
import { STUDENT_TOOLS } from '@hrri/content';
import { CareerPathFinder } from '@/components/tools/CareerPathFinder';
import { MockInterview } from '@/components/tools/MockInterview';
import { ReadinessAssessment } from '@/components/tools/ReadinessAssessment';
import { ResumeChecker } from '@/components/tools/ResumeChecker';
import { SkillGap } from '@/components/tools/SkillGap';
import { WorkplaceChallenge } from '@/components/tools/WorkplaceChallenge';
import { Section } from '@/components/ui/Section';
import { getPageCopy } from '@/lib/cms/visual/server';
import { buildMetadata, NOT_FOUND_METADATA } from '@/lib/seo';

const VIEWS: Record<string, () => React.ReactNode> = {
  'career-path-finder': () => <CareerPathFinder />,
  'industry-readiness': () => <ReadinessAssessment />,
  'resume-checker': () => <ResumeChecker />,
  'mock-interview': () => <MockInterview />,
  'skill-gap': () => <SkillGap mode="gap" />,
  'career-roadmap': () => <SkillGap mode="roadmap" />,
  'workplace-challenge': () => <WorkplaceChallenge />,
};

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(VIEWS).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const t = STUDENT_TOOLS.find((x) => x.slug === tool);
  return t ? buildMetadata({ title: t.title, description: t.blurb, path: `/free-student-tools/${t.slug}` }) : NOT_FOUND_METADATA;
}

export default async function ToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const t = STUDENT_TOOLS.find((x) => x.slug === tool);
  const View = VIEWS[tool];
  if (!t || !View) notFound();
  const L = await getPageCopy(`tool-${t.slug}`);
  return (
    <Section>
      <h1 className="text-4xl sm:text-5xl">{L.copy.intro.title}</h1>
      <p className="mt-3 mb-10 max-w-2xl text-lg text-ink-soft">{L.copy.intro.blurb}</p>
      <View />
      <p className="mt-12 max-w-2xl text-sm text-ink-muted">{L.copy.notice.text}</p>
    </Section>
  );
}
