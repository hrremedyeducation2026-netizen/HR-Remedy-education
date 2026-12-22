'use client';

import Link from 'next/link';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Info, X } from 'lucide-react';
import { PHOTOS } from '@/lib/proto/site';
import { useSharedCopy } from '@/components/cms/SiteContent';
import { BRANDING_COPY, DEFAULT_LOGO_SRC } from '@/lib/proto/shared-copy';
import { lockScroll } from '@/animations/lib/smoothScroll';

export function Photo({
  name,
  sizes = '(max-width: 760px) 100vw, 50vw',
  caption,
  className,
  eager,
  style,
  image,
}: {
  name: string;
  sizes?: string;
  caption?: boolean | string;
  className?: string;
  eager?: boolean;
  style?: CSSProperties;
  /** Visual CMS image: a media-library URL (or another photo name) with alt text and focal point. */
  image?: { src: string; alt: string; decorative: boolean; caption: string; focalX: number; focalY: number };
}) {
  const named = image?.src && !image.src.includes('/') ? image.src : name;
  const p = PHOTOS[named] ?? PHOTOS['classroom-batch'];
  const url = image?.src?.includes('/') ? image.src : null;
  const alt = image?.decorative ? '' : image?.alt || (url ? '' : p.alt);
  // An uploaded photo never borrows the caption of the photo it replaced.
  const cap = image?.caption || (url ? '' : (typeof caption === 'string' ? caption : p.caption));
  return (
    <figure className={`ph ${className ?? ''}`} style={style}>
      <img
        src={url ?? `/assets/images/${named}-1200.webp`}
        srcSet={url ? undefined : `/assets/images/${named}-640.webp 640w, /assets/images/${named}-1200.webp 1200w`}
        sizes={sizes}
        alt={alt}
        style={image && (image.focalX !== 50 || image.focalY !== 50) ? { objectPosition: `${image.focalX}% ${image.focalY}%` } : undefined}
        width={1200}
        height={900}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
      />
      {caption && cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

/** Site logo. The header and footer logos are set separately in the CMS (Logos & Branding); a replacement keeps its own shape. */
export function Logo({ height = 46, place = 'header' }: { height?: number; place?: 'header' | 'footer' }) {
  const b = useSharedCopy('branding', BRANDING_COPY);
  const logo = (place === 'footer' ? b.footerLogo : b.headerLogo) ?? BRANDING_COPY.headerLogo;
  const builtIn = logo.src === DEFAULT_LOGO_SRC;
  return (
    <img
      src={logo.src || DEFAULT_LOGO_SRC}
      alt={logo.alt || BRANDING_COPY.headerLogo.alt}
      width={builtIn ? Math.round((height * 172) / 78) : undefined}
      height={height}
      style={builtIn ? undefined : { height, width: 'auto', maxWidth: 260, objectFit: 'contain' }}
    />
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="demo-note" role="note">
      <Info size={16} aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function Verify({ children = 'To be verified' }: { children?: ReactNode }) {
  return (
    <span className="badge badge-verify" title="This detail could not be verified from the original website">
      {children}
    </span>
  );
}

export function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="crumbs wrap" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href="/">Home</Link>
        </li>
        {items.map((c, i) => (
          <li key={i}>
            {c.to && i < items.length - 1 ? <Link href={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Accordion({
  items,
  numbered,
  defaultOpen = -1,
  onToggle,
}: {
  items: { title: ReactNode; body: ReactNode; id?: string }[];
  numbered?: boolean;
  defaultOpen?: number;
  onToggle?: (i: number, open: boolean) => void;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen >= 0 ? [defaultOpen] : []));
  const base = useId();
  return (
    <div className="acc">
      {items.map((it, i) => {
        const isOpen = open.has(i);
        return (
          <div className="acc-item" key={i} id={it.id}>
            <h3 style={{ margin: 0 }}>
              <button
                type="button"
                className="acc-btn"
                aria-expanded={isOpen}
                aria-controls={`${base}-${i}`}
                id={`${base}-b${i}`}
                onClick={() => {
                  const n = new Set(open);
                  if (isOpen) n.delete(i);
                  else n.add(i);
                  setOpen(n);
                  onToggle?.(i, !isOpen);
                }}
              >
                <span>
                  {numbered && <span className="num">{i + 1}</span>}
                  {it.title}
                </span>
                <span className="pm" aria-hidden="true" />
              </button>
            </h3>
            <div
              className={`acc-panel ${isOpen ? 'open' : ''}`}
              id={`${base}-${i}`}
              role={items.length <= 6 ? 'region' : undefined}
              aria-labelledby={`${base}-b${i}`}
              inert={!isOpen ? true : undefined}
            >
              <div>
                <div className="inner">{it.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
  label,
  style,
  idPrefix = '',
  orientation = 'horizontal',
  className = '',
}: {
  tabs: { id: string; label: ReactNode; describedBy?: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  style?: CSSProperties;
  idPrefix?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const key = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === value);
    const next = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prev = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    let n = i;
    if (e.key === next) n = (i + 1) % tabs.length;
    else if (e.key === prev) n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[n].id);
    (ref.current?.querySelectorAll('[role=tab]')[n] as HTMLElement)?.focus();
  };
  return (
    <div
      className={`tabs-list ${className}`}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      ref={ref}
      onKeyDown={key}
      style={style}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          className="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          id={`${idPrefix}tab-${t.id}`}
          aria-controls={t.id === value ? `${idPrefix}panel-${t.id}` : undefined}
          aria-describedby={t.describedBy}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

const trapStack: HTMLElement[] = [];
export function useTrap(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || !ref.current) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    trapStack.push(el);
    // Everything behind the dialog becomes inert (no focus, no screen-reader access, no clicks) until it closes.
    const dimmed = [...document.body.children].filter((n): n is HTMLElement => n instanceof HTMLElement && !n.contains(el) && !n.hasAttribute('inert') && !/^(SCRIPT|STYLE|LINK|NEXT-ROUTE-ANNOUNCER)$/.test(n.tagName));
    dimmed.forEach((n) => n.setAttribute('inert', ''));
    const focusables = () =>
      [...el.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(
        (x) => x.offsetParent !== null,
      );
    (el.querySelector<HTMLElement>('[data-autofocus]') ?? focusables()[0] ?? el).focus();
    const onKey = (e: KeyboardEvent) => {
      if (trapStack[trapStack.length - 1] !== el) return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
      if (e.key === 'Tab') {
        const f = focusables();
        if (!f.length) return;
        const a = document.activeElement;
        if (!el.contains(a)) {
          e.preventDefault();
          (e.shiftKey ? f[f.length - 1] : f[0]).focus();
        } else if (e.shiftKey && a === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && a === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const ov = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const release = lockScroll();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = ov;
      release();
      const idx = trapStack.indexOf(el);
      if (idx >= 0) trapStack.splice(idx, 1);
      dimmed.forEach((n) => n.removeAttribute('inert'));
      prev?.focus?.();
    };
  }, [open, onClose]);
  return ref;
}

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useTrap(open, onClose);
  const id = useId();
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="modal-wrap">
      <div className="scrim" onClick={onClose} />
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={id} ref={ref} tabIndex={-1}>
        <div className="modal-h">
          <div>
            {eyebrow && (
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {eyebrow}
              </span>
            )}
            <h2 id={id}>{title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>
        <div className="modal-b">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  side = 'right',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  side?: 'left' | 'right';
}) {
  const ref = useTrap(open, onClose);
  const id = useId();
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <>
      <div className="scrim" onClick={onClose} />
      <div className={`drawer ${side}`} role="dialog" aria-modal="true" aria-labelledby={id} ref={ref} tabIndex={-1}>
        <div className="drawer-h">
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="drawer-b">{children}</div>
        {footer && <div className="drawer-f">{footer}</div>}
      </div>
    </>,
    document.body,
  );
}

export function Field({
  label,
  error,
  hint,
  optional,
  required,
  children,
  id,
}: {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  /** Marks the control aria-required and shows a visual asterisk that is not read aloud. */
  required?: boolean;
  children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string; 'aria-required'?: boolean }) => ReactNode;
  id?: string;
}) {
  const gen = useId();
  const fid = id ?? gen;
  const desc = [hint && `${fid}-h`, error && `${fid}-e`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${error ? 'invalid' : ''}`}>
      <label htmlFor={fid}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      {hint && (
        <span className="hint" id={`${fid}-h`}>
          {hint}
        </span>
      )}
      {children({ id: fid, 'aria-invalid': error ? true : undefined, 'aria-describedby': desc, 'aria-required': required || undefined })}
      {error && (
        <span className="err" id={`${fid}-e`}>
          <AlertCircle size={14} aria-hidden />
          {error}
        </span>
      )}
    </div>
  );
}

export function Reveal({ children, as: Tag = 'div', className = '', delay = 0 }: { children: ReactNode; as?: 'div' | 'section' | 'ul'; className?: string; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Comp>
  );
}

/**
 * Kept for existing callers. Card tilt is now handled site-wide by `animations/interactions/tilt.ts`
 * (one delegated listener writing CSS variables), so this only returns a ref.
 */
export function useTilt<T extends HTMLElement>(max = 3) {
  void max;
  return useRef<T>(null);
}

export function Empty({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      {icon}
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lede,
  children,
  color,
  tint,
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  color?: string;
  tint?: string;
}) {
  return (
    <header className="page-hero" style={{ ['--fam' as string]: color, background: tint }}>
      <div className="wrap">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children}
      </div>
    </header>
  );
}
