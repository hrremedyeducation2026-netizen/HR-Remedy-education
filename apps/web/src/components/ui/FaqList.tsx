import type { Faq } from '@hrri/shared';
import { faqJsonLd } from '@/lib/seo';
import { JsonLd } from '../seo/JsonLd';
import { IconChevronDown } from './icons';

/** Native <details> accordion: accessible, works without JavaScript, and the answers stay in the HTML for search engines. */
export function FaqList({ faqs, schema = true }: { faqs: Faq[]; schema?: boolean }) {
  if (!faqs.length) return null;
  return (
    <>
      <div className="divide-y divide-line rounded-2xl border border-line bg-white">
        {faqs.map((f, i) => (
          <details key={f.q} className="group p-5 sm:px-6" {...(i === 0 ? { open: true } : {})}>
            <summary className="block cursor-pointer list-none text-left font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex items-start justify-between gap-4">
                <span>{f.q}</span>
                <IconChevronDown className="mt-0.5 shrink-0 text-brand-700 transition-transform group-open:rotate-180" />
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
      {schema && <JsonLd data={faqJsonLd(faqs)} />}
    </>
  );
}
