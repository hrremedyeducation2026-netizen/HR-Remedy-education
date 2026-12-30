import Link from 'next/link';
import type { ExtraContent } from '@hrri/shared';
import { pageLinks } from '@/lib/page-links';
import { SourceList } from './SourceList';

/** The extra sections and guide links of a course or area page, shown after the page's own text. */
export async function SupportSections({ page, area = false }: { page: ExtraContent; area?: boolean }) {
  const guides = await pageLinks(page.related);
  const blocks = (page.sections ?? []).map((s) => ({
    heading: s.heading,
    content: (
      <>
        <h2>{s.heading}</h2>
        {s.body.map((b) => (
          <p key={b}>{b}</p>
        ))}
        {s.bullets?.length ? (
          <ul className="tick-list" role="list">
            {s.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        ) : null}
      </>
    ),
  }));
  if (page.sources?.length) blocks.push({ heading: 'Sources and further reading', content: <SourceList sources={page.sources} /> });
  if (guides.length)
    blocks.push({
      heading: 'Related guides',
      content: (
        <>
          <h2>Related guides</h2>
          {guides.map((g) => (
            <p key={g.path}>
              <Link href={g.path}>{g.title}</Link>
            </p>
          ))}
        </>
      ),
    });
  const sections = blocks.map((b) => (
    <section key={b.heading} data-cms="more">
      {b.content}
    </section>
  ));
  if (!area || !sections.length) return sections;
  return (
    <div className="section">
      <div className="wrap">
        <div style={{ display: 'grid', gap: 40, maxWidth: 820 }}>{sections}</div>
      </div>
    </div>
  );
}
