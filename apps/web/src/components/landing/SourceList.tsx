import type { ExtraContent } from '@hrri/shared';

/** Outside pages behind the facts on a page, so that a reader can check them. */
export function SourceList({ sources }: { sources: NonNullable<ExtraContent['sources']> }) {
  return (
    <>
      <h2>Sources and further reading</h2>
      <p>Rules and details can change. Check the current version on the source page.</p>
      <ul className="my-4 list-disc space-y-2 pl-6">
        {sources.map((x) => (
          <li key={x.url}>
            <a className="underline" href={x.url}>{x.label}</a>
          </li>
        ))}
      </ul>
    </>
  );
}
