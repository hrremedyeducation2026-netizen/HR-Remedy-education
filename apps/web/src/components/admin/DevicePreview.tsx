'use client';

import { useState } from 'react';
import { Monitor, RotateCw, Smartphone, Tablet } from 'lucide-react';
import { btn } from './ui';

const DEVICES = { desktop: { w: 1280, label: 'Desktop', Icon: Monitor }, tablet: { w: 820, label: 'Tablet', Icon: Tablet }, mobile: { w: 390, label: 'Phone', Icon: Smartphone } } as const;
type Device = keyof typeof DEVICES;
const BOX = 300; // panel width in CSS pixels; the page is drawn at its real width and scaled down

/**
 * Draft preview of the real public page at desktop, tablet or phone width. The live site does not change
 * until the item is published. Save the draft, then reload the preview to see the change.
 */
export function DevicePreview({ src, title }: { src: string; title: string }) {
  const [device, setDevice] = useState<Device>('mobile');
  const [key, setKey] = useState(0);
  const w = DEVICES[device].w;
  const scale = BOX / w;
  const h = 1400;
  return (
    <section aria-labelledby="dp-h" className="space-y-2 rounded-lg border border-line bg-white p-4">
      <h2 id="dp-h" className="font-sans text-base font-semibold leading-snug text-brand-950">Preview of the saved draft</h2>
      <div role="group" aria-label="Screen size" className="flex flex-wrap gap-1">
        {(Object.keys(DEVICES) as Device[]).map((d) => {
          const { Icon, label } = DEVICES[d];
          return (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className={`${btn(device === d ? 'primary' : 'secondary', 'sm')}`}>
              <Icon size={14} aria-hidden /> {label}
            </button>
          );
        })}
        <button type="button" className={btn('ghost', 'sm')} onClick={() => setKey((k) => k + 1)}>
          <RotateCw size={14} aria-hidden /> Reload
        </button>
      </div>
      <div style={{ width: BOX, height: h * scale }} className="overflow-hidden rounded border border-line">
        <iframe key={`${device}-${key}`} src={src} title={`Preview of ${title} (${DEVICES[device].label})`} tabIndex={-1} loading="lazy" style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0 }} />
      </div>
      <p className="text-xs text-ink-muted">
        Not live until published.{' '}
        <a className="underline" href={src} target="_blank" rel="noreferrer">
          Open full preview<span className="sr-only"> (new tab)</span>
        </a>
      </p>
    </section>
  );
}
