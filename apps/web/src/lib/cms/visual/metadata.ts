import 'server-only';
import type { Metadata } from 'next';
import { buildMetadata, type PageSeo } from '@/lib/seo';
import { getPageCopy } from './server';
import { TEMPLATE_BY_ID } from './templates';

/** Title and description of a page template: the CMS value, or the approved default in the manifest. */
export async function pageMetadata(templateId: string, vars: Record<string, string | number> = {}, extra: Partial<PageSeo> = {}): Promise<Metadata> {
  const { seo } = (await getPageCopy(templateId, vars)).copy;
  return buildMetadata({ title: seo.title, description: seo.description, path: TEMPLATE_BY_ID[templateId].route, ...extra });
}
