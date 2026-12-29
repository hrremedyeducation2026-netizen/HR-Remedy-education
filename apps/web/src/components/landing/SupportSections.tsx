import Link from 'next/link';
import { SUPPORT_CONTENT, getLandingPage, publicPath } from '@hrri/content';

/** The support text (packages/content/src/support-sections.ts) of a course or area page, shown after the page's own text. */
export function SupportSections({ path, area = false }: { path: string; area?: boolean }) {
  const x = SUPPORT_CONTENT[publicPath(path)];
  const guides = (x?.related ?? []).map((r) => getLandingPage(r)).filter((r) => r !== undefined);
  const blocks = (x?.sections ?? []).map((s) => ({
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
  if (guides.length)
    blocks.push({
      heading: 'Related guides',
      content: (
        <>
          <h2>Related guides</h2>
          {guides.map((g) => (
            <p key={g.path}>
              <Link href={g.path}>{g.seo.h1}</Link>
            </p>
          ))}
        </>
      ),
    });
  const sections = blocks.map((b) => <section key={b.heading}>{b.content}</section>);
  if (!area || !sections.length) return sections;
  return (
    <div className="section">
      <div className="wrap">
        <div style={{ display: 'grid', gap: 40, maxWidth: 820 }}>{sections}</div>
      </div>
    </div>
  );
}
