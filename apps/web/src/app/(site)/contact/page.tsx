import { BRAND } from '@hrri/shared';
import { ContactClient } from '@/components/proto/PagesClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { buildMetadata, localBusinessJsonLd } from '@/lib/seo';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Contact & Location',
  description: `Contact HR Remedy India Education: call ${BRAND.phoneDisplay}, email ${BRAND.email} or visit the training centre in Baner, Pune.`,
  path: '/contact',
});

export default async function ContactPage() {
  const [{ programmes, categories }, L] = await Promise.all([getCatalogue(), getPageCopy('contact')]);
  return (
    <>
      <JsonLd data={localBusinessJsonLd()} />
      <ContactClient programmes={programmes} categories={categories} hero={L.copy.hero as never} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
