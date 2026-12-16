import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { BRAND } from '@hrri/shared';
import { INDEXABLE, SITE_URL } from '@/lib/site';
import { MOTION_PREF_SCRIPT } from '@/animations/components/MotionPreference';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.siteName} – 19+ years of practical learning`, template: `%s | ${BRAND.siteName}` },
  description: 'Practical training in HR, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship. Classroom training in Pune and live online.',
  applicationName: BRAND.siteName,
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: '#087956', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Apply a stored "Reduce motion" choice before first paint. */}
        <Script id="motion-pref" strategy="beforeInteractive">
          {MOTION_PREF_SCRIPT}
        </Script>
        <link rel="preload" href="/assets/fonts/newsreader-latin-opsz-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/dm-sans-latin-opsz-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      {/* Public chrome lives in app/(site)/layout.tsx; the staff CMS has its own layout under /admin. */}
      <body>{children}</body>
    </html>
  );
}
