import { BREAKPOINTS } from './motionTokens';
import { prefersReduced } from '@/hooks/useReducedMotion';

export type MotionTier = 'static' | 'mobile' | 'tablet' | 'desktop';

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    const ok = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/** Decides how much 3D the current device gets. Evaluated once per page load. */
export function detectTier(): MotionTier {
  if (typeof window === 'undefined' || prefersReduced()) return 'static';
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return 'static';
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return 'static';
  if (/(^|-)2g$/.test(nav.connection?.effectiveType ?? '')) return 'static';
  if (!hasWebGL()) return 'static';
  const w = window.innerWidth;
  if (w < BREAKPOINTS.mobile) return 'mobile';
  if (w < BREAKPOINTS.desktop) return 'tablet';
  return 'desktop';
}

export function isFinePointer(): boolean {
  return typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function isMobileWidth(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < BREAKPOINTS.mobile;
}
