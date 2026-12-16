import Link from 'next/link';
import { formatInr } from '@hrri/shared';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { buttonClass, ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { getBatches } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 120;
export const metadata = buildMetadata({
  title: 'Upcoming Batches for Practical Training',
  description: 'See practical training batches open for enrolment at HR Remedy India Education — classroom in Pune and live online. Ask a counsellor about the next start date.',
  path: '/upcoming-batches',
});

const MODE = { classroom: 'Classroom (Pune)', online: 'Live online', hybrid: 'Hybrid' } as const;
const fmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default async function UpcomingBatches({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  const all = await getBatches();
  const batches = mode && mode in MODE ? all.filter((b) => b.mode === mode) : all;
  return (
    <>
      <div className="border-b border-line bg-tint">
        <div className="container-page py-12">
          <Breadcrumbs items={[{ name: 'Upcoming batches', path: '/upcoming-batches' }]} />
          <h1 className="mt-5 text-4xl sm:text-5xl">Upcoming batches</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">Batches open for enrolment. If you do not see the programme you want, a counsellor can tell you when the next batch starts.</p>
          <nav aria-label="Filter by mode" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {[['', 'All modes'], ...Object.entries(MODE)].map(([k, label]) => (
                <li key={k}>
                  <Link href={k ? `/upcoming-batches?mode=${k}` : '/upcoming-batches'} aria-current={(mode ?? '') === k ? 'page' : undefined} className={`inline-flex rounded-full border px-4 py-2 text-sm font-medium ${(mode ?? '') === k ? 'border-brand-700 bg-brand-700 text-white' : 'border-brand-700/25 bg-white text-brand-800 hover:border-brand-700'}`}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <Section>
        {batches.length === 0 ? (
          <div className="space-y-8">
            <div className="card max-w-3xl p-6 sm:p-8">
              <p className="eyebrow">Batch schedule desk</p>
              <h2 className="mt-1 text-2xl sm:text-3xl">Ask for the next batch start date</h2>
              <p className="mt-2 text-ink-soft">
                New classroom batches in Baner, Pune and live online batches start regularly on weekday and weekend schedules. Because batch availability depends on your chosen specialisation and mode, our training desk confirms upcoming dates directly.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href="/counselling">Request next batch dates</ButtonLink>
                <ButtonLink href="/training" variant="secondary">
                  Browse all programmes
                </ButtonLink>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  title: 'Classroom batches (Baner, Pune)',
                  desc: 'Small-group classroom sessions with trainers on hand while you practise on real workplace formats.',
                  href: '/classroom-training',
                  cta: 'Classroom training details',
                },
                {
                  title: 'Live online batches (Across India)',
                  desc: 'Instructor-led live sessions with screen-shared demonstrations, assignments and doubt resolution.',
                  href: '/online-training',
                  cta: 'Online training details',
                },
                {
                  title: 'Weekend options for working professionals',
                  desc: 'Weekend schedules are available across key HR, Digital Marketing and Data Science specialisations.',
                  href: '/counselling',
                  cta: 'Check weekend availability',
                },
              ].map((card) => (
                <div key={card.title} className="card flex flex-col p-6">
                  <h3 className="text-xl">{card.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-ink-soft">{card.desc}</p>
                  <Link href={card.href} className="mt-4 text-sm font-semibold text-brand-700 underline underline-offset-4">
                    {card.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="sr-only">Upcoming batches open for enrolment</caption>
              <thead className="bg-tint text-xs tracking-wide text-ink-muted uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3">Programme</th>
                  <th scope="col" className="px-5 py-3">Starts</th>
                  <th scope="col" className="px-5 py-3">Mode and schedule</th>
                  <th scope="col" className="px-5 py-3">Fee</th>
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {batches.map((b) => {
                  const prog = typeof b.programId === 'object' ? b.programId : undefined;
                  const key = prog ? `${prog.categorySlug}/${prog.slug}` : '';
                  return (
                    <tr key={b._id}>
                      <th scope="row" className="px-5 py-4 font-semibold text-ink">
                        {prog ? <Link href={`/training/${key}`} className="hover:underline">{prog.title}</Link> : b.title}
                      </th>
                      <td className="px-5 py-4">{fmt.format(new Date(b.startDate))}</td>
                      <td className="px-5 py-4 text-ink-soft">
                        {MODE[b.mode]}
                        {b.scheduleText && <span className="block text-xs text-ink-muted">{b.scheduleText}</span>}
                      </td>
                      <td className="px-5 py-4">{b.feePaise != null ? formatInr(b.feePaise) : 'On request'}</td>
                      <td className="px-5 py-4 text-right">
                        {b.feePaise != null && prog && b.enrolmentOpen && b.seatsTaken < b.capacity ? (
                          <Link href={`/checkout?programme=${encodeURIComponent(key)}&batch=${b._id}`} className={buttonClass('primary', 'sm')}>
                            Enrol<span className="sr-only"> in {prog.title} starting {fmt.format(new Date(b.startDate))}</span>
                          </Link>
                        ) : (
                          <Link href="/counselling" className={buttonClass('secondary', 'sm')}>
                            Enquire<span className="sr-only"> about {prog?.title ?? b.title}</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}
