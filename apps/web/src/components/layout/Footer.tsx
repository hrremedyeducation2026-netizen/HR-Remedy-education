import { getSharedCopy } from '@/lib/cms/visual/server';
import { getCatalogue } from '@/lib/data';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { SiteFooterClient, type ChromeCategory } from './SiteChrome';

export async function Footer() {
  const { categories } = await getCatalogue();
  const mapped: ChromeCategory[] = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    shortName: c.shortName || c.name,
    intro: c.intro,
    color: catById(CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr').color,
    programmes: [],
    total: 0,
  }));
  return <SiteFooterClient categories={mapped} copy={(await getSharedCopy('shared-footer')).copy} />;
}
