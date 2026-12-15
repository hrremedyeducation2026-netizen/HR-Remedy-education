import { BRAND } from '@hrri/shared';
import { ContactClient } from '@/components/proto/PagesClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { buildMetadata, localBusinessJsonLd } from '@/lib/seo';

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Contact & Location',
  description: `Contact HR Remedy India Education: call ${BRAND.phoneDisplay}, email ${BRAND.email} or visit the training centre in Baner, Pune.`,
  path: '/contact',
});

export default async function ContactPage() {
  const { programmes, categories } = await getCatalogue();
  return (
    <>
      <JsonLd data={localBusinessJsonLd()} />
      <ContactClient programmes={programmes} categories={categories} />
    </>
  );
}
