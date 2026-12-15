import { Gallery } from '@/components/proto/Gallery';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { PHOTOS } from '@/lib/proto/site';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Gallery — Life at HR Remedy India',
  description: 'Batches, classrooms, certificates and celebrations at HR Remedy India Education.',
  path: '/gallery',
});

export default function GalleryPage() {
  return (
    <>
      <Crumbs items={[{ label: 'Gallery' }]} />
      <PageHero eyebrow="Gallery" title="Life at HR Remedy India" lede="Batches, classrooms, certificates and celebrations. Use arrow keys or swipe in the viewer." />
      <section className="section-tight">
        <div className="wrap">
          <Gallery names={Object.keys(PHOTOS)} />
        </div>
      </section>
    </>
  );
}
