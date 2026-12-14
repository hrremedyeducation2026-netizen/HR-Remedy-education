import type { ReactNode } from 'react';

export function Section({ id, className = '', children, tone = 'plain', labelledBy }: { id?: string; className?: string; children: ReactNode; tone?: 'plain' | 'tint' | 'dark' | 'white'; labelledBy?: string }) {
  const tones = { plain: '', tint: 'bg-tint', dark: 'bg-brand-900 text-white', white: 'bg-white' };
  // Consistent responsive section spacing: mobile 32-40px, tablet 44-52px, desktop 56-64px.
  return (
    <section id={id} aria-labelledby={labelledBy ?? (id ? `${id}-title` : undefined)} className={`py-10 sm:py-12 lg:py-16 ${tones[tone]} ${className}`}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, id, align = 'left', dark = false, as: As = 'h2' }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; id?: string; align?: 'left' | 'center'; dark?: boolean; as?: 'h1' | 'h2' | 'h3' }) {
  return (
    <div className={`mb-7 max-w-3xl sm:mb-9 ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className={`eyebrow mb-2 ${dark ? 'text-gold-300' : ''}`}>{eyebrow}</p>}
      <As id={id} className={`text-3xl leading-tight sm:text-4xl lg:text-[2.5rem] ${dark ? 'text-white' : ''}`}>
        {title}
      </As>
      {intro && <div className={`mt-3 text-base leading-relaxed sm:text-lg ${dark ? 'text-white/80' : 'text-ink-soft'}`}>{intro}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'gold' | 'neutral' | 'warn' }) {
  const t = { brand: 'bg-brand-50 text-brand-800 ring-brand-700/15', gold: 'bg-gold-300/50 text-gold-700 ring-gold-700/20', neutral: 'bg-white text-ink-soft ring-line', warn: 'bg-orange-50 text-accent ring-accent/20' };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${t[tone]}`}>{children}</span>;
}
