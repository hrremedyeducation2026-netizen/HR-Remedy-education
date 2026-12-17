import { BRAND } from '@hrri/shared';
import { ContactClient } from '@/components/proto/PagesClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { buildMetadata, localBusinessJsonLd } from '@/lib/seo';
import { getPageCopy, getSharedCopy } from '@/lib/cms/visual/server';
import { SOCIAL_DEFAULTS, safeSocial } from '@/lib/social';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Contact & Location',
  description: `Contact HR Remedy India Education: call ${BRAND.phoneDisplay}, email ${BRAND.email} or visit the training centre in Baner, Pune.`,
  path: '/contact',
});

export default async function ContactPage() {
  const [{ programmes, categories }, L, footer] = await Promise.all([getCatalogue(), getPageCopy('contact'), getSharedCopy('shared-footer')]);
  const social = safeSocial((footer.copy.social?.accounts as unknown) ?? SOCIAL_DEFAULTS);
  return (
    <>
      <JsonLd data={localBusinessJsonLd()} />
      <ContactClient programmes={programmes} categories={categories} hero={L.copy.hero as never} social={social} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
