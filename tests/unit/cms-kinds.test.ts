import { describe, expect, it } from 'vitest';
import { can, isStaffRole } from '../../apps/web/src/lib/admin/permissions';
import { HOME_PAGE_DEFAULT, publishBlockers, validateDocument } from '../../apps/web/src/lib/cms/kinds';

const seo = { title: 'Practical HR training', description: 'Learn HR work by doing it.' };

describe('CMS document validation', () => {
  it('accepts the current homepage copy as a valid page document', () => {
    expect(validateDocument('page', HOME_PAGE_DEFAULT).ok).toBe(true);
  });
  it('requires exactly three hero facts', () => {
    const doc = structuredClone(HOME_PAGE_DEFAULT);
    (doc.sections[1] as any).items = doc.sections[1].type === 'facts' ? doc.sections[1].items.slice(0, 2) : [];
    expect(validateDocument('page', doc).ok).toBe(false);
  });
  it.each(['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', 'javascript:alert(1)', '<iframe src="x">'])('rejects unsafe markup %j', (bad) => {
    const doc = structuredClone(HOME_PAGE_DEFAULT);
    (doc.sections[0] as any).lede = bad;
    expect(validateDocument('page', doc).ok).toBe(false);
  });
  it('rejects a non-YouTube or malformed video id', () => {
    const base = { slug: 'video-hr-1', sortOrder: 0, featured: false, name: '', area: 'hr', youtubeId: 'dQw4w9WgXcQ', poster: '', photo: '', course: null, role: null, employer: null, sourceUrl: '' };
    expect(validateDocument('success_story', base).ok).toBe(true);
    expect(validateDocument('success_story', { ...base, youtubeId: 'https://evil.example/watch' }).ok).toBe(false);
  });
  it('rejects slugs with uppercase, spaces or path tricks', () => {
    for (const slug of ['HR-Basics', 'hr basics', '../admin', 'hr--basics-']) expect(validateDocument('faq', { slug, sortOrder: 0, featured: false, question: 'Q?', answer: 'A.', group: 'home' }).ok, slug).toBe(false);
  });
});

describe('publish rules', () => {
  it('blocks a routable page with no SEO title or description', () => {
    expect(publishBlockers('article', { seo: { title: '', description: '' } }).length).toBeGreaterThan(0);
    expect(publishBlockers('article', { seo })).toEqual([]);
  });
  it('blocks placement-guarantee wording on programmes', () => {
    expect(publishBlockers('programme', { seo, summary: '100% placement guaranteed after the course' }).join(' ')).toMatch(/placement/i);
  });
  it('blocks unapproved testimonials and non-playlist video links', () => {
    expect(publishBlockers('testimonial', { approved: false }).length).toBeGreaterThan(0);
    expect(publishBlockers('setting', { slug: 'videos', values: { playlistUrl: 'https://www.youtube.com/watch?v=abc' } }).length).toBeGreaterThan(0);
  });
});

describe('role permissions', () => {
  it('limits each role to its job', () => {
    expect(can(['editor'], 'content.edit')).toBe(true);
    expect(can(['editor'], 'content.publish')).toBe(false);
    expect(can(['content_manager'], 'content.publish')).toBe(true);
    expect(can(['content_manager'], 'leads.view')).toBe(false);
    expect(can(['counsellor'], 'leads.view')).toBe(true);
    expect(can(['counsellor'], 'leads.export')).toBe(false);
    expect(can(['counsellor'], 'content.view')).toBe(false);
    expect(can(['owner'], 'staff.manage')).toBe(true);
    expect(can([], 'content.view')).toBe(false);
  });
  it('recognises only the four staff roles', () => {
    expect(['owner', 'content_manager', 'editor', 'counsellor'].every(isStaffRole)).toBe(true);
    expect(isStaffRole('admin')).toBe(false);
    expect(isStaffRole('service_role')).toBe(false);
  });
});

describe('programme media (thumbnail and gallery)', () => {
  const base = { slug: 'x', title: 'X', seo: {} };
  const img = { src: '/assets/course-thumbs/x.webp', alt: 'A', decorative: false, caption: '', focalX: 30, focalY: 70 };
  it('accepts a thumbnail, a removed thumbnail and a gallery of names and media-library images', () => {
    expect(validateDocument('programme', { ...base, thumbnail: img, gallery: ['classroom-batch', { ...img, src: 'https://example.supabase.co/storage/v1/object/public/website-media/a.webp' }] }).ok).toBe(true);
    expect(validateDocument('programme', { ...base, thumbnail: null }).ok).toBe(true);
  });
  it('rejects scripts and out-of-range focal points', () => {
    expect(validateDocument('programme', { ...base, thumbnail: { ...img, src: 'javascript:alert(1)' } }).ok).toBe(false);
    expect(validateDocument('programme', { ...base, thumbnail: { ...img, focalX: 140 } }).ok).toBe(false);
    expect(validateDocument('programme', { ...base, gallery: Array.from({ length: 31 }, () => img) }).ok).toBe(false);
  });
});
