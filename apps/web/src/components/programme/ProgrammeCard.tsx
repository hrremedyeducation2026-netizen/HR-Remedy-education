import { CourseCard } from '@/components/proto/CourseCard';
import type { ProgrammeView } from '@/lib/data';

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
  return <CourseCard p={p} categoryName={categoryName} photo={photo} headingLevel={headingLevel === 'h2' ? 2 : 3} />;
}
