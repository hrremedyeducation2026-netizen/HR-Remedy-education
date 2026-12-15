import type { Faq } from '@hrri/shared';
import { faqJsonLd } from '@/lib/seo';
import { JsonLd } from '../seo/JsonLd';

/**
 * Native <details> accordion: accessible, works without JavaScript, and the answers stay in the HTML for search engines.
 * Styled with the shared accordion treatment (styles/finish.css): no panel of its own, fine separators, plus → minus.
 */
export function FaqList({ faqs, schema = true }: { faqs: Faq[]; schema?: boolean }) {
  if (!faqs.length) return null;
  return (
    <>
      <div className="faq-list">
        {faqs.map((f, i) => (
          <details key={f.q} {...(i === 0 ? { open: true } : {})}>
            <summary>
              <h3 className="faq-q">{f.q}</h3>
              <span className="pm" aria-hidden="true" />
            </summary>
            <div className="faq-a">
              <p>{f.a}</p>
            </div>
          </details>
        ))}
      </div>
      {schema && <JsonLd data={faqJsonLd(faqs)} />}
    </>
  );
}
