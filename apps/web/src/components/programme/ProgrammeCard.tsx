import { CourseCard } from '@/components/proto/CourseCard';
import type { ProgrammeView } from '@/lib/data';
import { plainDuration } from '@/lib/site';

export function ProgrammeCard({
  p,
  headingLevel = 'h3',
  photo = true,
  categoryName,
}: {
  p: ProgrammeView;
  headingLevel?: 'h2' | 'h3';
  photo?: boolean;
  categoryName?: string;
}) {
  return <CourseCard p={{ ...p, duration: plainDuration(p.duration) }} categoryName={categoryName} photo={photo} headingLevel={headingLevel === 'h2' ? 2 : 3} outlineBadge={false} />;
}
