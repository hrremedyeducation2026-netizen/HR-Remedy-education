import { BRAND } from '@hrri/shared';
import { ContactClient } from '@/components/proto/PagesClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { enquiryChoices } from '@/lib/programme-props';
import { localBusinessJsonLd } from '@/lib/seo';
import { getContact } from '@/lib/cms/site-content';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { getPageCopy, getSharedCopy } from '@/lib/cms/visual/server';
import { SOCIAL_DEFAULTS, safeSocial } from '@/lib/social';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 3600;
export const generateMetadata = async () => {
  const { phone, email } = await getContact();
  return pageMetadata('contact', { phone, email });
};

export default async function ContactPage() {
  const [catalogue, L, footer, contact] = await Promise.all([getCatalogue(), getPageCopy('contact'), getSharedCopy('shared-footer'), getContact()]);
  const social = safeSocial((footer.copy.social?.accounts as unknown) ?? SOCIAL_DEFAULTS);
  return (
    <>
      <JsonLd data={localBusinessJsonLd(contact)} />
      <ContactClient {...enquiryChoices(catalogue)} copy={L.copy} social={social} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
