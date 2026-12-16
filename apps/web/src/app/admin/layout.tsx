import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Staff admin', template: '%s | HR Remedy staff admin' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Every admin route is per-user and must never be statically cached. */
export const dynamic = 'force-dynamic';

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-paper font-sans text-ink">{children}</div>;
}
