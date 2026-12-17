import { Gallery } from '@/components/proto/Gallery';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const generateMetadata = () => pageMetadata('gallery');

export default async function GalleryPage() {
  const L = await getPageCopy('gallery');
  return (
    <>
      <Crumbs items={[{ label: 'Gallery' }]} />
      <PageHero eyebrow={L.copy.hero.eyebrow} title={L.copy.hero.title} lede={L.copy.hero.lede} />
      <section className="section-tight">
        <div className="wrap">
          <Gallery photos={L.copy.photos.photos} />
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
