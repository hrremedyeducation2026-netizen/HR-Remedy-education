'use client';

import { useEffect } from 'react';

/**
 * Runs inside the CMS editor's preview frame only (same-origin parent, see PreviewBridgeLoader).
 * - Outlines and scrolls to the section the editor selects.
 * - Clicking a section in the preview selects it in the editor.
 * - Links and forms are inert while editing: nothing navigates away or submits.
 * Messages are accepted only from the parent window on this origin, with a fixed shape.
 */
type Sel = { id: string; selector: string };
const ORIGIN = () => window.location.origin;

export function PreviewBridge() {
  useEffect(() => {
    let sections: Sel[] = [];
    let marked: HTMLElement | null = null;
    const style = document.createElement('style');
    style.textContent = `[data-cms-outline]{outline:3px solid #9a6b1f!important;outline-offset:-3px;scroll-margin-top:96px}[data-cms-hover]{outline:2px dashed #2f6b4f!important;outline-offset:-2px;cursor:pointer}`;
    document.head.appendChild(style);
    const find = (selector: string) => {
      try {
        return document.querySelector<HTMLElement>(selector);
      } catch {
        return null;
      }
    };
    const post = (msg: Record<string, unknown>) => window.parent.postMessage({ source: 'hrri-cms-preview', ...msg }, ORIGIN());
    const sectionOf = (el: Element | null): Sel | null => {
      for (const s of sections) {
        const node = find(s.selector);
        if (node && el && node.contains(el)) return s;
      }
      return null;
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN() || e.source !== window.parent) return;
      const d = e.data as { source?: string; type?: string; sections?: unknown; id?: unknown };
      if (!d || d.source !== 'hrri-cms-editor') return;
      if (d.type === 'init' && Array.isArray(d.sections)) {
        sections = d.sections.filter((s): s is Sel => !!s && typeof s.id === 'string' && typeof s.selector === 'string' && s.selector.length < 200).slice(0, 80);
        post({ type: 'ready', found: sections.filter((s) => find(s.selector)).map((s) => s.id) });
      }
      if (d.type === 'highlight' && typeof d.id === 'string') {
        marked?.removeAttribute('data-cms-outline');
        const s = sections.find((x) => x.id === d.id);
        marked = s ? find(s.selector) : null;
        if (marked) {
          marked.setAttribute('data-cms-outline', '');
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          marked.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
        }
        post({ type: 'highlighted', id: d.id, found: !!marked });
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest('a, button, form, input, select, textarea, summary, [role="button"]')) e.preventDefault();
      const s = sectionOf(target);
      if (s) post({ type: 'select', id: s.id });
    };
    const onSubmit = (e: Event) => e.preventDefault();
    let hovered: HTMLElement | null = null;
    const onOver = (e: MouseEvent) => {
      const s = sectionOf(e.target as Element);
      const node = s ? find(s.selector) : null;
      if (node === hovered) return;
      hovered?.removeAttribute('data-cms-hover');
      hovered = node;
      hovered?.setAttribute('data-cms-hover', '');
    };
    window.addEventListener('message', onMessage);
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('mouseover', onOver);
    post({ type: 'loaded', path: window.location.pathname });
    return () => {
      window.removeEventListener('message', onMessage);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit, true);
      document.removeEventListener('mouseover', onOver);
      style.remove();
    };
  }, []);
  return null;
}
