import { StoriesClient } from '@/components/proto/PagesClient';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 3600;
export const generateMetadata = () => pageMetadata('stories');

export default async function StoriesPage() {
  const L = await getPageCopy('stories');
  return (
    <>
      <StoriesClient copy={L.copy} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
