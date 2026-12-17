'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';

// The bridge is fetched only when this page is framed (the CMS editor preview); public visitors never load it.
const PreviewBridge = dynamic(() => import('./PreviewBridge').then((m) => m.PreviewBridge), { ssr: false });
const framed = () => {
  try {
    return window.self !== window.top && window.parent.location.origin === window.location.origin;
  } catch {
    return false; // cross-origin parent: never activate
  }
};

export function PreviewBridgeLoader() {
  const on = useSyncExternalStore(() => () => {}, framed, () => false);
  return on ? <PreviewBridge /> : null;
}
