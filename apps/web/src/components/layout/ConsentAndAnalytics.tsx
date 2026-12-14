'use client';

import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { captureAttribution } from '@/lib/attribution';
import { buttonClass } from '../ui/Button';

const KEY = 'hrri_consent_v1';
type Consent = 'granted' | 'denied' | null;
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID;
const CHANGE_EVENT = 'hrri:consent-change';

function subscribeConsent(cb: () => void) {
  window.addEventListener('storage', cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}
function readConsent(): string {
  try {
    return localStorage.getItem(KEY) ?? 'unset';
  } catch {
    return 'denied';
  }
}

/**
 * Privacy-first analytics: nothing loads until the visitor accepts. Choosing "Only necessary" is remembered and
 * as prominent as "Accept". Attribution (UTM + landing page) is kept in sessionStorage for enquiry forms only.
 */
export function ConsentAndAnalytics() {
  // The stored choice is an external store (localStorage): read it without a hydration mismatch.
  const stored = useSyncExternalStore(subscribeConsent, readConsent, () => 'ssr');
  const ready = stored !== 'ssr';
  const consent: Consent = stored === 'granted' || stored === 'denied' ? stored : null;
  const [reopened, setReopened] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener('hrri:consent-open', open);
    return () => window.removeEventListener('hrri:consent-open', open);
  }, []);

  useEffect(() => {
    captureAttribution();
  }, [pathname]);

  const choose = (v: 'granted' | 'denied') => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* ignore */
    }
    setReopened(false);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  const enabled = consent === 'granted' && (GTM_ID || GA4_ID);
  const showBanner = ready && (consent === null || reopened) && (GTM_ID || GA4_ID);

  return (
    <>
      {enabled && GTM_ID && (
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      )}
      {enabled && !GTM_ID && GA4_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('config','${GA4_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {showBanner && (
        <section aria-label="Cookie preferences" className="no-print fixed inset-x-3 bottom-20 z-40 mx-auto max-w-xl rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-lift)] lg:bottom-5">
          <p className="text-sm leading-relaxed text-ink-soft">
            We use analytics cookies to understand which pages help students, only if you agree. No personal details are sent. See our{' '}
            <Link href="/privacy-policy" className="font-semibold text-brand-700 underline">
              privacy policy
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={buttonClass('primary', 'sm')} onClick={() => choose('granted')}>
              Accept analytics
            </button>
            <button type="button" className={buttonClass('secondary', 'sm')} onClick={() => choose('denied')}>
              Only necessary
            </button>
          </div>
        </section>
      )}
    </>
  );
}
