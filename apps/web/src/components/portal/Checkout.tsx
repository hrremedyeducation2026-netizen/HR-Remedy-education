'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatInr, type PriceBreakdown } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { track } from '@/lib/analytics';
import { ApiError, apiFetch, newIdempotencyKey } from '@/lib/client';
import { Button, buttonClass } from '../ui/Button';

interface Quote {
  programme: { title: string; slug: string; categorySlug: string };
  batch: { id: string; code: string; title: string; mode: string; startDate: string };
  price: PriceBreakdown;
  coupon: string | null;
}
interface CheckoutRes {
  order: { id: string; number: string; totalPaise: number; currency: string; providerOrderId: string; programTitle: string };
  provider: 'razorpay' | 'mock';
  keyId: string | null;
  prefill: { name: string; email: string; contact: string };
}
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: (r: unknown) => void) => void };
  }
}

const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function Checkout() {
  const sp = useSearchParams();
  const router = useRouter();
  const programme = sp.get('programme') ?? '';
  const batch = sp.get('batch') ?? '';
  const [quote, setQuote] = useState<Quote | null>(null);
  const [user, setUser] = useState<{ fullName: string } | null | undefined>(undefined);
  const [coupon, setCoupon] = useState('');
  const [status, setStatus] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [mockOrder, setMockOrder] = useState<CheckoutRes | null>(null);
  const idem = useRef(newIdempotencyKey());
  const statusRef = useRef<HTMLDivElement>(null);

  const say = (tone: 'error' | 'info', text: string) => {
    setStatus({ tone, text });
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const loadQuote = useCallback(
    async (code?: string) => {
      try {
        const q = await apiFetch<Quote>('/payments/quote', { method: 'POST', json: { programmeSlug: programme, batchId: batch, couponCode: code ?? '' } });
        setQuote(q);
        if (code && !q.coupon) say('error', 'That coupon is not valid for this programme.');
        else if (code) say('info', `Coupon ${q.coupon} applied.`);
      } catch (e) {
        say('error', e instanceof ApiError ? e.message : 'Could not load the price.');
      }
    },
    [programme, batch],
  );

  useEffect(() => {
    if (!programme || !batch) return;
    // loadQuote only sets state after its first await, so nothing updates synchronously here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadQuote();
    apiFetch<{ user: { fullName: string } | null }>('/auth/me')
      .then((r) => setUser(r.user))
      .catch(() => setUser(null));
  }, [programme, batch, loadQuote]);

  const verify = async (orderId: string, providerOrderId: string, providerPaymentId: string, signature: string) => {
    try {
      await apiFetch('/payments/verify', { method: 'POST', json: { orderId, providerOrderId, providerPaymentId, signature } });
      track('purchase', { value: (quote?.price.totalPaise ?? 0) / 100, currency: 'INR', item: programme });
      router.push(`/checkout/success?order=${orderId}`);
    } catch (e) {
      say('error', e instanceof ApiError ? `${e.message} No money has been taken if the payment failed; if it was debited, contact us with your order number.` : 'We could not confirm the payment.');
      setBusy(false);
    }
  };

  const pay = async () => {
    if (busy || !quote) return;
    setBusy(true);
    setStatus(null);
    try {
      const r = await apiFetch<CheckoutRes>('/payments/checkout', { method: 'POST', json: { programmeSlug: programme, batchId: batch, couponCode: quote?.coupon ?? '', idempotencyKey: idem.current } });
      track('begin_checkout', { value: r.order.totalPaise / 100, currency: 'INR', item: programme });
      if (r.provider === 'mock') {
        setMockOrder(r);
        setBusy(false);
        return;
      }
      if (!(await loadRazorpay()) || !window.Razorpay) {
        say('error', 'The payment window could not load. Check your connection or disable content blockers, then try again.');
        setBusy(false);
        return;
      }
      const rzp = new window.Razorpay({
        key: r.keyId,
        order_id: r.order.providerOrderId,
        amount: r.order.totalPaise,
        currency: r.order.currency,
        name: 'HR Remedy India Education',
        description: r.order.programTitle,
        prefill: r.prefill,
        theme: { color: '#14532d' },
        handler: (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => verify(r.order.id, resp.razorpay_order_id, resp.razorpay_payment_id, resp.razorpay_signature),
        modal: {
          ondismiss: () => {
            say('info', 'Payment window closed. You have not been charged. You can try again.');
            setBusy(false);
          },
        },
      });
      rzp.on('payment.failed', () => {
        say('error', 'The payment did not go through. You can try again or use another method.');
        setBusy(false);
      });
      rzp.open();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/checkout?programme=${programme}&batch=${batch}`)}`);
        return;
      }
      say('error', e instanceof ApiError ? e.message : 'Could not start the payment.');
      setBusy(false);
    }
  };

  const simulate = async (outcome: 'success' | 'failure') => {
    if (!mockOrder || busy) return;
    setBusy(true);
    try {
      const s = await apiFetch<{ providerOrderId: string; providerPaymentId: string; signature: string }>('/payments/mock/complete', { method: 'POST', json: { orderId: mockOrder.order.id, outcome } });
      await verify(mockOrder.order.id, s.providerOrderId, s.providerPaymentId, s.signature);
    } catch (e) {
      say('error', e instanceof ApiError ? e.message : 'Simulation failed.');
      setBusy(false);
    }
  };

  if (!programme || !batch)
    return (
      <div className="card max-w-2xl p-6 sm:p-8">
        <h2 className="text-2xl">Enrolment &amp; fee information</h2>
        <p className="mt-2 text-ink-soft">
          Training fees vary by programme, batch and delivery mode and are shared by our counselling desk before enrolment. Choose a programme to request fee details, or check upcoming batches.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/training" className={buttonClass('primary')}>
            Browse practical training
          </Link>
          <Link href="/counselling" className={buttonClass('secondary')}>
            Request fee details
          </Link>
          {IS_DEMO_MODE && (
            <Link href="/checkout?programme=hr-generalist&batch=demo-batch" className={buttonClass('gold')}>
              Preview Demo Enrolment UI
            </Link>
          )}
        </div>
      </div>
    );

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div ref={statusRef} tabIndex={-1} className="outline-none">
          {status && <p className={`rounded-xl p-4 text-sm ${status.tone === 'error' ? 'border-2 border-accent bg-orange-50' : 'bg-brand-50 text-brand-900'}`}>{status.text}</p>}
        </div>
        {quote ? (
          <section aria-labelledby="sum-title" className="card p-6">
            <h2 id="sum-title" className="text-2xl">
              {quote.programme.title}
            </h2>
            <p className="mt-1 text-ink-soft">
              Batch {quote.batch.code} · starts {fmt.format(new Date(quote.batch.startDate))} · {quote.batch.mode}
            </p>
            <dl className="mt-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Programme fee</dt>
                <dd>{formatInr(quote.price.basePaise)}</dd>
              </div>
              {quote.price.discountPaise > 0 && (
                <div className="flex justify-between text-brand-700">
                  <dt>Discount ({quote.coupon})</dt>
                  <dd>− {formatInr(quote.price.discountPaise)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>GST ({Math.round(quote.price.gstRate * 100)}%)</dt>
                <dd>{formatInr(quote.price.gstPaise)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
                <dt>Total payable</dt>
                <dd>{formatInr(quote.price.totalPaise)}</dd>
              </div>
            </dl>
            <form
              className="mt-6 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (coupon.trim()) loadQuote(coupon.trim().toUpperCase());
              }}
            >
              <label htmlFor="coupon" className="sr-only">
                Coupon code
              </label>
              <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="field max-w-48 uppercase" autoComplete="off" />
              <button type="submit" className={buttonClass('secondary', 'sm')}>
                Apply
              </button>
            </form>
          </section>
        ) : (
          !status && <p role="status">Loading price…</p>
        )}
      </div>
      <aside className="lg:col-span-5" aria-label="Payment">
        <div className="card p-6">
          {user === undefined ? (
            <p role="status">Checking your account…</p>
          ) : user === null ? (
            <>
              <h2 className="text-xl">Sign in to enrol</h2>
              <p className="mt-1 text-sm text-ink-soft">Your enrolment, invoice and classes are linked to your student account.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/login?next=${encodeURIComponent(`/checkout?programme=${programme}&batch=${batch}`)}`} className={buttonClass('primary')}>
                  Sign in
                </Link>
                <Link href={`/register?next=${encodeURIComponent(`/checkout?programme=${programme}&batch=${batch}`)}`} className={buttonClass('secondary')}>
                  Create account
                </Link>
              </div>
            </>
          ) : mockOrder ? (
            <>
              <p className="rounded-lg bg-gold-300/40 p-3 text-sm font-semibold">
                {IS_DEMO_MODE
                  ? 'Simulated Enrolment Preview — Fictional sample fee shown for UI demonstration only. No real payment or receipt is generated.'
                  : 'Test mode — no real money moves. This simulator is disabled in production.'}
              </p>
              <p className="mt-3 text-sm">Order {mockOrder.order.number}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => simulate('success')}>
                  {IS_DEMO_MODE ? 'Preview Demo Confirmation' : 'Simulate successful payment'}
                </Button>
                {!IS_DEMO_MODE && (
                  <Button variant="secondary" onClick={() => simulate('failure')}>
                    Simulate failed payment
                  </Button>
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl">Pay securely</h2>
              <p className="mt-1 text-sm text-ink-soft">Signed in as {user.fullName}. Payment is processed by Razorpay (UPI, cards, net banking). Card details never reach our servers.</p>
              <Button size="lg" className="mt-5 w-full" onClick={pay} aria-disabled={!quote}>
                {busy ? 'Opening payment…' : quote ? `Pay ${formatInr(quote.price.totalPaise)}` : 'Pay'}
              </Button>
              <p className="mt-3 text-xs text-ink-muted">
                By paying you accept the{' '}
                <Link href="/refund-policy" className="underline">
                  refund policy
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
