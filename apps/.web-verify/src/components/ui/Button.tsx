import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'gold' | 'ghost' | 'light';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 shadow-sm',
  secondary: 'border border-brand-700/25 bg-white text-brand-800 hover:border-brand-700 hover:bg-brand-50',
  gold: 'bg-gold-300 text-brand-950 hover:bg-gold-400 shadow-sm',
  ghost: 'text-brand-800 hover:bg-brand-50',
  light: 'border border-white/30 bg-white/10 text-white hover:bg-white/20 backdrop-blur',
};
const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-12 px-6 text-base',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({ variant, size, className = '', ...p }: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button type="button" {...p} className={buttonClass(variant, size, className)} />;
}

export function ButtonLink({ href, variant, size, className = '', children, ...p }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string; variant?: Variant; size?: Size; children: ReactNode }) {
  const external = /^(https?:|tel:|mailto:)/.test(href);
  if (external)
    return (
      <a {...(p as ComponentProps<'a'>)} href={href} className={buttonClass(variant, size, className)} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
        {href.startsWith('http') && <span className="sr-only"> (opens in new tab)</span>}
      </a>
    );
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...p}>
      {children}
    </Link>
  );
}
