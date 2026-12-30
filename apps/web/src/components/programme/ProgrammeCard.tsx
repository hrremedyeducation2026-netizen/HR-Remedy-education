import { CourseCard } from '@/components/proto/CourseCard';
import { toCard, type CourseCardProgramme } from '@/lib/programme-props';

export function ProgrammeCard({
  p,
  headingLevel = 'h3',
  photo = true,
  categoryName,
}: {
  p: CourseCardProgramme;
  headingLevel?: 'h2' | 'h3';
  photo?: boolean;
  categoryName?: string;
}) {
  return <CourseCard p={toCard(p)} categoryName={categoryName} photo={photo} headingLevel={headingLevel === 'h2' ? 2 : 3} />;
}
