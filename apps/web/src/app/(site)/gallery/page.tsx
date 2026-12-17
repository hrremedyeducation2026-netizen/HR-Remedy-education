import { Gallery } from '@/components/proto/Gallery';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { PHOTOS } from '@/lib/proto/site';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Gallery — Life at HR Remedy India',
  description: 'Batches, classrooms, certificates and celebrations at HR Remedy India Education.',
  path: '/gallery',
});

export default async function GalleryPage() {
  const L = await getPageCopy('gallery');
  return (
    <>
      <Crumbs items={[{ label: 'Gallery' }]} />
      <PageHero eyebrow={L.copy.hero.eyebrow} title={L.copy.hero.title} lede={L.copy.hero.lede} />
      <section className="section-tight">
        <div className="wrap">
          <Gallery names={Object.keys(PHOTOS)} />
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
