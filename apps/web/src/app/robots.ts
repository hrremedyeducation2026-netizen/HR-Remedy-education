import type { MetadataRoute } from 'next';
import { INDEXABLE, SITE_URL } from '@/lib/site';

/**
 * Production: everything public is crawlable (including CSS, JS and images under /_next). Only the API and
 * the staff panel are disallowed; both are also protected by authentication and send noindex. Utility and
 * account pages (search, compare, saved, login, register, password reset, dashboards, checkout) are left
 * crawlable on purpose so crawlers can read their noindex tag. robots.txt is not a security control.
 * Non-production deployments block all crawling.
 */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
