import { StoriesClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Student Success Stories',
  description: 'Video stories from HR Remedy India learners and students featured on its testimonials page.',
  path: '/student-success-stories',
});

export default function StoriesPage() {
  return <StoriesClient />;
}
