import { StoriesClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Student Success Stories',
  description: 'Video stories from HR Remedy India learners and students featured on its testimonials page.',
  path: '/student-success-stories',
});

export default async function StoriesPage() {
  const L = await getPageCopy('stories');
  return (
    <>
      <StoriesClient hero={L.copy.hero as never} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
