import { SCENE_COUNT, clamp01, smooth } from './sceneData';

/** Scenes for reusable sections, wherever they appear (explicit data-scene always wins). */
const CONTENT_SCENES: [string, number][] = [
  ['.hero', 0],
  ['.lshow', 2],
  ['#explorer', 3],
  ['.cp-home', 4],
  ['.ready-band', 5],
  ['.sq', 5.4],
  ['.lstats', 1],
  ['.bridge2', 7],
  ['.experts', 8],
  ['.lead1, .lead2', 9],
  ['.cta-band', 10],
];

function sceneOf(sec: HTMLElement): number {
  if (sec.dataset.scene != null) return Number(sec.dataset.scene);
  for (const [sel, v] of CONTENT_SCENES) if (sec.matches(sel) || sec.querySelector(`:scope > .wrap > ${sel.split(',')[0]}`)) return v;
  return NaN;
}

/**
 * Maps the real page scroll position onto a continuous scene coordinate.
 *
 * Every top-level <section> in <main> is a marker. Sections may declare `data-scene="n"`; sections
 * without one are interpolated between their neighbours. Pages with no declarations get a gentle
 * default journey. Nothing is pinned and no height is added: the scene follows existing section
 * boundaries, forwards and backwards.
 */
export class ScrollMapper {
  private tops: number[] = [];
  private values: number[] = [];
  private footerTop = Infinity;

  measure() {
    const main = document.getElementById('main');
    const secs = main ? (Array.from(main.querySelectorAll(':scope > section, :scope > div > section')) as HTMLElement[]) : [];
    const sy = window.scrollY;
    const tops = secs.map((s) => s.getBoundingClientRect().top + sy);
    const raw = secs.map(sceneOf);

    let values: number[];
    if (!raw.some((v) => !Number.isNaN(v))) {
      // Inner pages: the whole bridge is crossed over the page's own sections.
      const n = Math.max(1, secs.length);
      values = secs.map((_, i) => (n === 1 ? 0 : (i / (n - 1)) * (SCENE_COUNT - 1)));
    } else {
      values = raw.slice();
      for (let i = 0; i < values.length; i++) {
        if (!Number.isNaN(values[i])) continue;
        let a = i - 1;
        while (a >= 0 && Number.isNaN(raw[a])) a--;
        let b = i + 1;
        while (b < raw.length && Number.isNaN(raw[b])) b++;
        const va = a >= 0 ? raw[a] : 0;
        const vb = b < raw.length ? raw[b] : va;
        const ta = a >= 0 ? a : -1;
        values[i] = va + ((vb - va) * (i - ta)) / Math.max(1, (b < raw.length ? b : i + 1) - ta);
      }
    }
    this.tops = tops;
    this.values = values.map((v) => Math.min(SCENE_COUNT - 1, Math.max(0, v)));
    const f = document.querySelector('footer.ftr');
    this.footerTop = f ? f.getBoundingClientRect().top + sy : document.documentElement.scrollHeight;
  }

  /**
   * Scene coordinate for the current scroll, a 0–1 fade as the footer arrives, and t, the overall page
   * progress (0–1, continuous) used for the sculpture's steady rotation and flow.
   * Within a section the pose holds while it is being read and moves to the next pose over the second
   * half of the section, so the form travels at section boundaries rather than under the reader.
   */
  read(): { s: number; fade: number; t: number } {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const fade = 1 - clamp01((sy + vh - this.footerTop + vh * 0.15) / (vh * 0.55));
    const t = clamp01(sy / Math.max(1, document.documentElement.scrollHeight - vh));
    const { tops, values } = this;
    if (!tops.length) return { s: 0, fade, t };
    const focus = sy + vh * 0.45;
    if (focus <= tops[0]) return { s: values[0], fade, t };
    for (let k = 0; k < tops.length; k++) {
      const start = tops[k];
      const end = k + 1 < tops.length ? tops[k + 1] : this.footerTop;
      if (focus < end || k === tops.length - 1) {
        const next = k + 1 < values.length ? values[k + 1] : values[k];
        const p = clamp01((focus - start) / Math.max(1, end - start));
        const hold = smooth(clamp01((p - 0.45) / 0.55));
        return { s: values[k] + (next - values[k]) * hold, fade, t };
      }
    }
    return { s: values[values.length - 1], fade, t };
  }
}
