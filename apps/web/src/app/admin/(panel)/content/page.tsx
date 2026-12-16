import Link from 'next/link';
import { EntryList, type ListParams } from '@/components/admin/EntryList';
import { PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { KIND_META, type ContentKind } from '@/lib/cms/kinds';

export const metadata = { title: 'Stories, FAQs and more' };

const KINDS: ContentKind[] = ['success_story', 'testimonial', 'faq', 'trainer', 'certification', 'award', 'metric', 'article', 'article_category'];

export default async function ContentHub({ searchParams }: { searchParams: Promise<ListParams & { kind?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const kind = (KINDS as string[]).includes(sp.kind ?? '') ? (sp.kind as ContentKind) : 'success_story';
  return (
    <>
      <PageHeader title="Stories, FAQs and more" description="Student videos, testimonials, FAQs, trainers, certifications, awards, approved metrics and blog articles." />
      <nav aria-label="Content types" className="mb-6">
        <ul className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <li key={k}>
              <Link href={`/admin/content?kind=${k}`} aria-current={k === kind ? 'page' : undefined} className="inline-block rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-brand-900 hover:bg-brand-50 aria-[current=page]:border-brand-700 aria-[current=page]:bg-brand-700 aria-[current=page]:text-white">
                {KIND_META[k].label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <EntryList staff={staff} kind={kind} params={sp} basePath={`/admin/content`} />
    </>
  );
}
