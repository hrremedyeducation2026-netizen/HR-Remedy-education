import { siFacebook, siInstagram, siLinkedin, siWhatsapp, siX, siYoutube } from 'simple-icons';

/** One official social profile. `id` is stable: two accounts on the same network are kept separately. */
export interface SocialAccount {
  id: string;
  platform: SocialPlatform;
  label: string;
  href: string;
  visible?: boolean;
}

export const SOCIAL_PLATFORMS = {
  youtube: { name: 'YouTube', icon: siYoutube, hosts: ['www.youtube.com', 'youtube.com'] },
  facebook: { name: 'Facebook', icon: siFacebook, hosts: ['www.facebook.com', 'facebook.com'] },
  instagram: { name: 'Instagram', icon: siInstagram, hosts: ['www.instagram.com', 'instagram.com'] },
  linkedin: { name: 'LinkedIn', icon: siLinkedin, hosts: ['www.linkedin.com', 'linkedin.com'] },
  x: { name: 'X', icon: siX, hosts: ['x.com', 'twitter.com'] },
  whatsapp: { name: 'WhatsApp', icon: siWhatsapp, hosts: ['wa.me', 'api.whatsapp.com'] },
} as const;
export type SocialPlatform = keyof typeof SOCIAL_PLATFORMS;

/** Approved profiles supplied by HR Remedy India (2026-12-17). Destinations are kept exactly as supplied. */
export const SOCIAL_DEFAULTS: SocialAccount[] = [
  { id: 'youtube-hr-remedy-india', platform: 'youtube', label: 'YouTube — HR Remedy India', href: 'https://www.youtube.com/@hrremedyindia2046' },
  { id: 'facebook-hr-remedy-india', platform: 'facebook', label: 'Facebook — HR Remedy India', href: 'https://www.facebook.com/hrremedy.india.9/?utm_source=ig&utm_medium=social&utm_content=link_in_bio' },
  { id: 'facebook-hr-remedy-pune', platform: 'facebook', label: 'Facebook — HR Remedy Pune', href: 'https://www.facebook.com/HRRemedyPune/?ref=NONE_xav_ig_profile_page_web#' },
  { id: 'instagram-hr-remedy-india', platform: 'instagram', label: 'Instagram — HR Remedy India', href: 'https://www.instagram.com/hr_remedyindia/' },
];

/**
 * Accounts that may be rendered: visible, a known platform, https, and a host on that platform's allowlist,
 * so a CMS edit can never turn a social icon into a link to another site. Duplicate ids keep the first.
 */
export function safeSocial(list: unknown): SocialAccount[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: SocialAccount[] = [];
  for (const raw of list) {
    const a = raw as Partial<SocialAccount>;
    if (!a || a.visible === false || typeof a.href !== 'string' || typeof a.label !== 'string') continue;
    const p = SOCIAL_PLATFORMS[a.platform as SocialPlatform];
    if (!p) continue;
    let url: URL;
    try {
      url = new URL(a.href.trim());
    } catch {
      continue;
    }
    if (url.protocol !== 'https:' || !(p.hosts as readonly string[]).includes(url.hostname.toLowerCase())) continue;
    const id = String(a.id || `${a.platform}-${out.length}`);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ id, platform: a.platform as SocialPlatform, label: a.label.trim().slice(0, 80), href: a.href.trim() });
  }
  return out;
}

/** Verified official profiles for Organization.sameAs. */
export const SOCIAL_SAME_AS = SOCIAL_DEFAULTS.map((a) => a.href.replace(/[?#].*$/, ''));
