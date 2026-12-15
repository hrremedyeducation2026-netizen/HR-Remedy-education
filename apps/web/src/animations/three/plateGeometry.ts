import * as THREE from 'three';

/**
 * A curved architectural plate: an annular sector with thickness, whose outer edge lifts (`curl`), like a
 * folded stair tread. Built as six faces with their own vertices, so edges stay crisp under light while each
 * face shades smoothly. Positions are rewritten in place when the shape changes (no reallocation).
 */
export type PlateShape = {
  ri: number;
  ro: number;
  span: number;
  h: number;
  curl: number;
  /** Radii the curl is measured across (the full plate), so an edge strip follows the plate's surface. */
  li: number;
  lo: number;
  /** Vertical offset of the slab's centre (edge strips sit on the top face). */
  y0?: number;
};

export class PlateGeometry {
  readonly geometry = new THREE.BufferGeometry();
  private readonly pos: Float32Array;

  constructor(
    private readonly segA: number,
    private readonly segR: number,
  ) {
    const A = segA + 1;
    const R = segR + 1;
    // top, bottom: A×R each; outer, inner: A×2 each; caps: R×2 each.
    const verts = 2 * A * R + 4 * A + 4 * R;
    this.pos = new Float32Array(verts * 3);
    const idx: number[] = [];
    let base = 0;
    const grid = (cols: number, rows: number) => {
      for (let i = 0; i < cols - 1; i++)
        for (let j = 0; j < rows - 1; j++) {
          const a = base + i * rows + j;
          const b = a + rows;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      base += cols * rows;
    };
    grid(A, R); // top
    grid(A, R); // bottom
    grid(A, 2); // outer side
    grid(A, 2); // inner side
    grid(R, 2); // start cap
    grid(R, 2); // end cap
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geometry.setIndex(idx);
  }

  update(s: PlateShape) {
    const { segA, segR, pos } = this;
    const lift = (r: number) => {
      const v = (r - s.li) / Math.max(1e-6, s.lo - s.li);
      return s.curl * v * v;
    };
    let k = 0;
    const put = (a: number, r: number, y: number) => {
      pos[k++] = r * Math.cos(a);
      pos[k++] = y;
      pos[k++] = r * Math.sin(a);
    };
    const ang = (i: number) => -s.span / 2 + (s.span * i) / segA;
    const rad = (j: number) => s.ri + ((s.ro - s.ri) * j) / segR;
    const half = s.h / 2;
    const y0 = s.y0 ?? 0;
    const liftY = (r: number) => lift(r) + y0;
    for (const side of [half, -half])
      for (let i = 0; i <= segA; i++)
        for (let j = 0; j <= segR; j++) {
          const r = rad(j);
          put(ang(i), r, liftY(r) + side);
        }
    for (const r of [s.ro, s.ri])
      for (let i = 0; i <= segA; i++) {
        put(ang(i), r, liftY(r) + half);
        put(ang(i), r, liftY(r) - half);
      }
    for (const a of [ang(0), ang(segA)])
      for (let j = 0; j <= segR; j++) {
        const r = rad(j);
        put(a, r, liftY(r) + half);
        put(a, r, liftY(r) - half);
      }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.computeVertexNormals();
    this.geometry.computeBoundingSphere();
  }

  dispose() {
    this.geometry.dispose();
  }
}
