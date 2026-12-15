'use client';

import { useSyncExternalStore } from 'react';

/**
 * Saved and compared programmes, stored on this device (localStorage). Keys are "category/slug".
 * When a student is logged in, the saved list is also synced to their account.
 */
type ListName = 'saved' | 'compare';
const KEYS: Record<ListName, string> = { saved: 'hrri_saved_v1', compare: 'hrri_compare_v1' };
export const COMPARE_MAX = 3;
const SAVED_MAX = 50;
const listeners = new Set<() => void>();
const cache: Record<ListName, string[] | null> = { saved: null, compare: null };
const EMPTY: string[] = [];

function read(list: ListName): string[] {
  if (typeof window === 'undefined') return EMPTY;
  if (cache[list]) return cache[list]!;
  try {
    const v = JSON.parse(localStorage.getItem(KEYS[list]) ?? '[]');
    cache[list] = Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, list === 'compare' ? COMPARE_MAX : SAVED_MAX) : [];
  } catch {
    cache[list] = [];
  }
  return cache[list]!;
}

function write(list: ListName, items: string[]) {
  cache[list] = items;
  try {
    localStorage.setItem(KEYS[list], JSON.stringify(items));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEYS.saved || e.key === KEYS.compare) {
      cache.saved = cache.compare = null;
      cb();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

export function useList(list: ListName) {
  const items = useSyncExternalStore(subscribe, () => read(list), () => EMPTY);
  return {
    items,
    has: (key: string) => items.includes(key),
    toggle: (key: string): { ok: boolean; reason?: string } => {
      const cur = read(list);
      if (cur.includes(key)) {
        write(list, cur.filter((k) => k !== key));
        return { ok: true };
      }
      const max = list === 'compare' ? COMPARE_MAX : SAVED_MAX;
      if (cur.length >= max) return { ok: false, reason: list === 'compare' ? `You can compare up to ${COMPARE_MAX} programmes. Remove one first.` : 'Your saved list is full.' };
      write(list, [...cur, key]);
      return { ok: true };
    },
    set: (keys: string[]) => write(list, keys),
    clear: () => write(list, []),
  };
}
