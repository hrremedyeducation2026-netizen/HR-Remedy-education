/**
 * Where the sculpture may be drawn.
 *
 * Sections opt in with `data-stage`:
 *  - `full`: the whole section is a stage (deep surfaces: hero, statistics, career path, placements …);
 *  - `edge`: only the side margins outside the content column, and only where they are wide enough to hold
 *    a meaningful part of the form (large screens), so it never sits behind reading text.
 *
 * Anchoring: a stage names the element the sculpture belongs to with `data-stage-anchor="<selector>"` (the hero
 * photographs, the statistics cards, the video grid, an empty decorative region …). The sculpture's vertical
 * position then follows that element, so it scrolls with the content beside or behind it instead of staying
 * fixed in the viewport while text passes over it.
 *
 * Narrow (phone) viewports: text runs the full width, so only stages marked `data-stage-mobile` are drawn,
 * and only around their anchor element (plus a small margin).
 *
 * Boxes are measured on resize/route change only; per frame the rectangles come from the cached document
 * offsets and the scroll position (no layout reads in the render loop). The renderer clips every draw to
 * these rectangles with the scissor test, so nothing outside them is drawn or paid for.
 */

export type Rect = { x: number; y: number; w: number; h: number };
type Stage = { top: number; bottom: number; mode: 'full' | 'edge'; mobile: boolean; area?: { top: number; bottom: number; cx: number; w: number } };

/** Narrowest side margin (px) worth drawing into. */
const MIN_EDGE = 180;
/** Narrow layout breakpoint, matches the sculpture's own `narrow` switch (aspect < 0.9). */
const isNarrow = (vw: number, vh: number) => vw / Math.max(1, vh) < 0.9;

export class StageRegions {
  private stages: Stage[] = [];
  private gutter = 0;
  readonly rects: Rect[] = [];
  /** Vertical centre of the anchoring area in view space (-1 bottom … 1 top), or NaN when none is visible. */
  anchorY = NaN;
  /** Horizontal centre of the anchoring area (-1 left … 1 right), NaN when none (wide viewports only). */
  anchorX = NaN;
  /** Size of the anchoring area in CSS pixels (0 when none). */
  anchorW = 0;
  anchorH = 0;
  private vw = 1;

  measure() {
    const sy = window.scrollY;
    const els = Array.from(document.querySelectorAll<HTMLElement>('#main [data-stage]'));
    this.stages = els.map((el) => {
      const r = el.getBoundingClientRect();
      const sel = el.dataset.stageAnchor;
      const a = sel ? el.querySelector<HTMLElement>(sel)?.getBoundingClientRect() : undefined;
      return {
        top: r.top + sy,
        bottom: r.bottom + sy,
        mode: el.dataset.stage === 'edge' ? 'edge' : 'full',
        mobile: el.hasAttribute('data-stage-mobile'),
        area: a && a.height > 0 ? { top: a.top + sy, bottom: a.bottom + sy, cx: a.left + a.width / 2, w: a.width } : undefined,
      };
    });
    const wrap = document.querySelector<HTMLElement>('#main .wrap');
    const vw = document.documentElement.clientWidth;
    this.gutter = wrap ? Math.max(0, (vw - wrap.clientWidth) / 2 - 8) : 0;
    this.vw = vw;
  }

  get hasStages() {
    return this.stages.length > 0;
  }

  /** Recomputes `rects` (viewport CSS pixels, y from the top) for the current scroll position. */
  update(vw: number, vh: number): Rect[] {
    const sy = window.scrollY;
    const out = this.rects;
    out.length = 0;
    this.anchorY = NaN;
    this.anchorX = NaN;
    this.anchorW = 0;
    this.anchorH = 0;

    if (isNarrow(vw, vh)) {
      let best = 0;
      for (const s of this.stages) {
        if (!s.area || s.mode !== 'full' || !s.mobile) continue;
        // Area plus a margin, kept inside its section.
        const pad = (s.area.bottom - s.area.top) * 0.18;
        const top = Math.max(0, Math.max(s.top, s.area.top - pad) - sy);
        const bottom = Math.min(vh, Math.min(s.bottom, s.area.bottom + pad) - sy);
        if (bottom <= top) continue;
        out.push({ x: 0, y: top, w: vw, h: bottom - top });
        if (bottom - top > best) {
          best = bottom - top;
          const mid = (s.area.top + s.area.bottom) / 2 - sy;
          this.anchorY = 1 - (2 * mid) / vh;
          this.anchorW = s.area.w;
          this.anchorH = s.area.bottom - s.area.top;
        }
      }
      return out;
    }

    // Merge touching full stages into one band so adjacent deep sections read as one space.
    let bandTop = NaN;
    let bandBottom = NaN;
    const flush = () => {
      if (!Number.isNaN(bandTop)) out.push({ x: 0, y: bandTop, w: vw, h: bandBottom - bandTop });
      bandTop = bandBottom = NaN;
    };
    let best = 0;
    for (const s of this.stages) {
      const top = Math.max(0, s.top - sy);
      const bottom = Math.min(vh, s.bottom - sy);
      if (bottom <= top) continue;
      if (s.mode === 'full') {
        // The most visible full stage decides the anchor (NaN when it has none).
        if (bottom - top > best) {
          best = bottom - top;
          this.anchorY = s.area ? 1 - ((s.area.top + s.area.bottom - 2 * sy) / vh) : NaN;
          this.anchorX = s.area ? (2 * s.area.cx) / this.vw - 1 : NaN;
          this.anchorW = s.area ? s.area.w : 0;
          this.anchorH = s.area ? s.area.bottom - s.area.top : 0;
        }
        if (!Number.isNaN(bandBottom) && top - bandBottom <= 2) bandBottom = bottom;
        else {
          flush();
          bandTop = top;
          bandBottom = bottom;
        }
      } else if (this.gutter >= MIN_EDGE) {
        flush();
        out.push({ x: 0, y: top, w: this.gutter, h: bottom - top });
        out.push({ x: vw - this.gutter, y: top, w: this.gutter, h: bottom - top });
      }
    }
    flush();
    return out;
  }
}
