import type { Permission } from './permissions';

/** The "Website Content Manager" choices: what an administrator can change, in plain words, and where. */
export const MANAGE_AREAS: { href: string; label: string; hint: string; perm: Permission }[] = [
  { href: '/admin/statistics', label: 'Homepage statistics', hint: 'The numbers on the green cards: edit, hide, reorder, preview and publish.', perm: 'content.view' },
  { href: '/admin/training', label: 'Training programmes', hint: 'Add, edit, preview, publish, archive or delete a programme.', perm: 'content.view' },
  { href: '/admin/training/thumbnails', label: 'Course thumbnails', hint: 'The image on each programme card. Replace or remove it.', perm: 'content.view' },
  { href: '/admin/training/galleries', label: 'Course galleries', hint: 'Training photos on each programme page. Add, remove and reorder.', perm: 'content.view' },
  { href: '/admin/cms', label: 'Website pages', hint: 'Every page and its sections, shown as they appear on the website.', perm: 'content.view' },
  { href: '/admin/media', label: 'Page images & media library', hint: 'Upload, approve and describe images used anywhere on the site.', perm: 'media.upload' },
  { href: '/admin/branding', label: 'Logos & branding', hint: 'Header and footer logos, client, partner and certification logos.', perm: 'content.view' },
  { href: '/admin/content?kind=success_story', label: 'Student success stories', hint: 'Student videos, photos and where they work now.', perm: 'content.view' },
  { href: '/admin/cms/edit?page=t%3Ashared-header', label: 'Navigation', hint: 'Menu links and the header button on every page.', perm: 'content.view' },
  { href: '/admin/seo', label: 'SEO content', hint: 'Page titles, descriptions, keywords and redirects.', perm: 'content.view' },
  { href: '/admin/cms/edit?page=t%3Ashared-contact', label: 'Contact information', hint: 'Phone, email, address and opening days used on every page.', perm: 'content.view' },
  { href: '/admin/content', label: 'Other website content', hint: 'Testimonials, FAQs, trainers, awards, certifications and articles.', perm: 'content.view' },
];
