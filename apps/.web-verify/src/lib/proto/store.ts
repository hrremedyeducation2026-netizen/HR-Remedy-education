'use client';

import { useSyncExternalStore } from 'react';

export interface Notice {
  id: string;
  at: string;
  title: string;
  body: string;
  link?: string;
  linkLabel?: string;
  read: boolean;
  kind: string;
}

export interface EnquiryRecord {
  ref: string;
  at: string;
  name: string;
  phone: string;
  email: string;
  courseId: string;
  mode: string;
  city: string;
  time: string;
  message: string;
  source: string;
}

export interface ProtoState {
  saved: string[];
  compare: string[];
  notices: Notice[];
  enquiries: EnquiryRecord[];
  webinars: string[];
}

const KEY_SAVED = 'hrri_saved_v1';
const KEY_COMPARE = 'hrri_compare_v1';
const KEY_PROTO = 'hrri_proto_ui_v1';

const SERVER_STATE: ProtoState = {
  saved: [],
  compare: [],
  notices: [],
  enquiries: [],
  webinars: [],
};

let clientState: ProtoState | null = null;
const subs = new Set<() => void>();

function readList(key: string, max: number): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, max) : [];
  } catch {
    return [];
  }
}

function loadClient(): ProtoState {
  if (typeof window === 'undefined') return SERVER_STATE;
  if (clientState) return clientState;
  let extra: Partial<ProtoState> = {};
  try {
    const raw = localStorage.getItem(KEY_PROTO);
    if (raw) extra = JSON.parse(raw);
  } catch {
    /* ignore */
  }
  clientState = {
    saved: readList(KEY_SAVED, 50),
    compare: readList(KEY_COMPARE, 3),
    notices: Array.isArray(extra.notices) ? extra.notices : [],
    enquiries: Array.isArray(extra.enquiries) ? extra.enquiries : [],
    webinars: Array.isArray(extra.webinars) ? extra.webinars : [],
  };
  return clientState;
}

function commit(next: ProtoState) {
  clientState = next;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(KEY_SAVED, JSON.stringify(next.saved));
      localStorage.setItem(KEY_COMPARE, JSON.stringify(next.compare));
      localStorage.setItem(KEY_PROTO, JSON.stringify({ notices: next.notices, enquiries: next.enquiries, webinars: next.webinars }));
    } catch {
      /* ignore */
    }
  }
  subs.forEach((f) => f());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY_SAVED || e.key === KEY_COMPARE || e.key === KEY_PROTO) {
      clientState = null;
      loadClient();
      subs.forEach((f) => f());
    }
  });
}

export const protoStore = {
  get: () => (typeof window === 'undefined' ? SERVER_STATE : loadClient()),
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => subs.delete(f);
  },
};

export function useProtoStore<T>(sel: (s: ProtoState) => T): T {
  return useSyncExternalStore(
    protoStore.subscribe,
    () => sel(protoStore.get()),
    () => sel(SERVER_STATE),
  );
}

const rand = (n: number) =>
  Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
export const makeRef = (prefix: string) => `${prefix}-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${rand(4)}`;

export function fmtDate(iso: string, withTime = false): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
  } catch {
    return iso;
  }
}

export type Toast = { id: string; title: string; body?: string; link?: string; linkLabel?: string };
const toastSubs = new Set<(t: Toast) => void>();
export const onToast = (f: (t: Toast) => void) => {
  toastSubs.add(f);
  return () => toastSubs.delete(f);
};
export const toast = (title: string, body?: string, link?: string, linkLabel?: string) =>
  toastSubs.forEach((f) => f({ id: rand(6), title, body, link, linkLabel }));

export function notify(kind: string, title: string, body: string, link?: string, linkLabel?: string, withToast = true) {
  const s = protoStore.get();
  const n: Notice = { id: rand(8), at: new Date().toISOString(), kind, title, body, link, linkLabel, read: false };
  commit({ ...s, notices: [n, ...s.notices].slice(0, 60) });
  if (withToast) toast(title, body, link, linkLabel);
}

export const protoActions = {
  toggleSave(key: string, title: string) {
    const s = protoStore.get();
    const on = s.saved.includes(key);
    commit({ ...s, saved: on ? s.saved.filter((x) => x !== key) : [...s.saved, key] });
    if (on) toast('Removed from saved practical training', title);
    else notify('save', 'Practical training saved', `${title} is in your saved list on this device.`, '/saved', 'View saved');
    return !on;
  },
  toggleCompare(key: string, title: string): 'added' | 'removed' | 'full' {
    const s = protoStore.get();
    if (s.compare.includes(key)) {
      commit({ ...s, compare: s.compare.filter((x) => x !== key) });
      toast('Removed from comparison', title);
      return 'removed';
    }
    if (s.compare.length >= 3) {
      toast('You can compare up to three practical training programmes', 'Remove one from the comparison first.', '/compare', 'Open comparison');
      return 'full';
    }
    const nextCompare = [...s.compare, key];
    commit({ ...s, compare: nextCompare });
    toast('Added to comparison', `${title} · ${nextCompare.length} of 3`, '/compare', 'Compare now');
    return 'added';
  },
  replaceCompare(oldKey: string, newKey: string) {
    const s = protoStore.get();
    commit({ ...s, compare: s.compare.map((x) => (x === oldKey ? newKey : x)) });
  },
  clearCompare() {
    const s = protoStore.get();
    commit({ ...s, compare: [] });
  },
  submitEnquiry(e: Omit<EnquiryRecord, 'ref' | 'at'>): EnquiryRecord {
    const s = protoStore.get();
    const enq: EnquiryRecord = { ...e, ref: makeRef('ENQ'), at: new Date().toISOString() };
    commit({ ...s, enquiries: [enq, ...s.enquiries] });
    notify(
      'enquiry',
      'Enquiry received (demo)',
      `Reference ${enq.ref}. In the live site the training desk would call back ${e.time.toLowerCase()}.`,
      '/counselling',
      'View details',
      false,
    );
    return enq;
  },
  markRead(id: string) {
    const s = protoStore.get();
    commit({ ...s, notices: s.notices.map((n) => (n.id === id ? { ...n, read: true } : n)) });
  },
  markAllRead() {
    const s = protoStore.get();
    commit({ ...s, notices: s.notices.map((n) => ({ ...n, read: true })) });
  },
  registerWebinar(slug: string, title: string) {
    const s = protoStore.get();
    if (!s.webinars.includes(slug)) commit({ ...s, webinars: [...s.webinars, slug] });
    notify('webinar', 'Registered (demo)', `${title} · Confirmation is simulated.`, '/events', 'View events');
  },
};
