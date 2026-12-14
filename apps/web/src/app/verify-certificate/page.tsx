import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { IconCheck, IconInfo } from '@/components/ui/icons';
import { Section } from '@/components/ui/Section';
import { IS_DEMO_MODE } from '@/config/app';
import { API_URL } from '@/lib/site';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Verify a Certificate', description: 'Check that an HR Remedy India Education certificate is genuine using its verification code.', path: '/verify-certificate', noindex: true });

const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function Verify({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code = '' } = await searchParams;
  const clean = code.trim().toUpperCase().slice(0, 32);
  let result: { found: boolean; demo?: boolean; certificate?: { number: string; programTitle: string; studentName: string; issuedAt: string } } | null = null;
  const badFormat = clean !== '' && !/^[A-Z0-9-]{6,32}$/.test(clean);

  if (!badFormat && clean) {
    if (IS_DEMO_MODE) {
      result =
        clean === 'HRRI-DEMO-2026'
          ? {
              found: true,
              demo: true,
              certificate: {
                number: 'HRRI-SAMPLE-2026-001',
                programTitle: 'HR Generalist Practical Training (Sample Preview)',
                studentName: 'Aarav Kulkarni (Sample Student)',
                issuedAt: '2026-11-15T00:00:00.000Z',
              },
            }
          : { found: false, demo: true };
    } else {
      try {
        const res = await fetch(`${API_URL}/api/public/certificates/verify/${clean}`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
        result = res.ok ? { found: true, ...(await res.json()) } : { found: false };
      } catch {
        result = null;
      }
    }
  }

  return (
    <Section>
      <div className="mx-auto max-w-xl">
        <Breadcrumbs items={[{ name: 'Verify a certificate', path: '/verify-certificate' }]} />
        <h1 className="mt-5 text-4xl">Verify a certificate</h1>
        <p className="mt-3 text-ink-soft">Enter the verification code printed on the certificate.</p>
        {IS_DEMO_MODE && (
          <p className="mt-2 text-xs text-ink-muted">
            Frontend preview mode: try sample code <code className="rounded bg-tint px-1.5 py-0.5 font-semibold text-brand-800">HRRI-DEMO-2026</code> to preview a verified record.
          </p>
        )}
        <form action="/verify-certificate" className="mt-6 flex gap-2">
          <label htmlFor="code" className="sr-only">
            Verification code
          </label>
          <input id="code" name="code" defaultValue={clean} placeholder="e.g. HRRI-DEMO-2026" required minLength={6} maxLength={32} autoComplete="off" aria-invalid={badFormat || undefined} aria-describedby={badFormat ? 'code-err' : undefined} className="field uppercase" />
          <button type="submit" className="rounded-full bg-brand-700 px-5 font-semibold text-white hover:bg-brand-800">
            Verify
          </button>
        </form>
        <div role="status" className="mt-6">
          {result?.found && result.certificate && (
            <div className="rounded-2xl border-2 border-brand-700 bg-brand-50 p-6">
              <p className="flex items-center gap-2 font-semibold text-brand-800">
                <IconCheck /> {result.demo ? 'Sample Demonstration Certificate' : 'Valid certificate'}
              </p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-ink-muted">Name</dt>
                <dd>{result.certificate.studentName}</dd>
                <dt className="text-ink-muted">Programme</dt>
                <dd>{result.certificate.programTitle}</dd>
                <dt className="text-ink-muted">Number</dt>
                <dd>{result.certificate.number}</dd>
                <dt className="text-ink-muted">Issued</dt>
                <dd>{fmt.format(new Date(result.certificate.issuedAt))}</dd>
              </dl>
            </div>
          )}
          {result && !result.found && (
            <p className="flex gap-2 rounded-2xl border-2 border-accent bg-orange-50 p-5 text-ink">
              <IconInfo className="shrink-0 text-accent" /> No valid certificate matches this code. Check the code, or contact the training desk.
            </p>
          )}
          {badFormat && (
            <p id="code-err" className="font-medium text-accent">
              That doesn’t look like a verification code. Codes are 6–32 letters, numbers or hyphens, as printed on the certificate.
            </p>
          )}
          {clean && !badFormat && !result && <p className="text-ink-muted">Verification is temporarily unavailable. Please try again shortly.</p>}
        </div>
      </div>
    </Section>
  );
}
