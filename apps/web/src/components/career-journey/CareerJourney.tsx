'use client';

import { useRef } from 'react';
import { preload } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ART } from './geometry';
import { CAMERA_KEYS, CHAPTERS, GOLD_KEYS, cameraOffset, interpolate, linkOrder } from './chapters';
import { parseField, renderGold, type GoldField } from './goldLight';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

const W = ART.width;
const H = ART.height;
/** Gold light canvas resolution: half size, scaled up by CSS (see parseField). */
const STEP = 2;
const CW = Math.ceil(W / STEP);
const CH = Math.ceil(H / STEP);
/** Focus spotlight: a fixed disc (FOCUS_D of the art width) moved by transform, so it never repaints. */
const FOCUS_D = 0.56;
const SIZES = '(max-width: 1099px) 100vw, 60vw';
const FULL = `/career-journey/ribbon-art-${ART.width}`;
const SRCSET_AVIF = `/career-journey/ribbon-art-720.avif 720w, ${FULL}.avif ${ART.width}w`;
const SRCSET_WEBP = `/career-journey/ribbon-art-720.webp 720w, ${FULL}.webp ${ART.width}w`;

const pts = (list: readonly (readonly number[])[]) => list.map(([x, y]) => `${x},${y}`).join(' ');
const pathD = (list: readonly (readonly number[])[]) => `M${list.map(([x, y]) => `${x} ${y}`).join(' L')}`;

// Chart trajectory: a little above the bar tops, ending in an arrow past the tallest bar.
const TRAJ = ART.bars.map(([x, y]) => [x + 2, y - 15] as const);
const [ax, ay] = TRAJ[TRAJ.length - 1];
const [px, py] = TRAJ[TRAJ.length - 2];
const ang = Math.atan2(ay - py, ax - px);
const TIP = [ax + Math.cos(ang) * 20, ay + Math.sin(ang) * 20] as const;
const arrow = [TIP, [TIP[0] - Math.cos(ang - 0.5) * 9, TIP[1] - Math.sin(ang - 0.5) * 9], [TIP[0] - Math.cos(ang + 0.5) * 9, TIP[1] - Math.sin(ang + 0.5) * 9]];

// Network links develop outwards from the console; each node lights when the first link reaches it.
const ORDER = linkOrder(ART.network.links, ART.network.origin);

/** Chapter-focus light (percent of the artwork) and its strength along the journey. */
const FOCUS_X: [number, number][] = [[0, 52], [0.21, 55], [0.39, 32], [0.55, 70], [0.72, 42], [1, 50]];
const FOCUS_Y: [number, number][] = [[0, 22], [0.21, 18], [0.39, 46], [0.55, 45], [0.72, 72], [1, 60]];
const FOCUS_A: [number, number][] = [[0, 0], [0.12, 0.85], [0.8, 0.85], [0.95, 0]];

/**
 * The hero's "Unfolding Career Journey" sculpture. The approved illustration is the server-rendered image; on top
 * of it, scroll-driven layers bring each chapter to life: the gold edge light, the technology network, the ECG
 * line, the conveyor rollers and the financial trajectory, with a restrained camera. Reduced motion (OS setting or
 * the site's own toggle) keeps the still illustration only. Decorative: the hero text carries the meaning.
 */
export function CareerJourney() {
  preload(`${FULL}.avif`, { as: 'image', imageSrcSet: SRCSET_AVIF, imageSizes: SIZES, type: 'image/avif', fetchPriority: 'high' });

  const root = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const parallax = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const focusEl = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = root.current;
      if (reduced || !el) return;
      const q = gsap.utils.selector(el);
      const state = { p: 0, gain: 0 };
      let field: GoldField | null = null;
      let frame: ImageData | null = null;
      let drawn = -1;
      const g2d = canvas.current?.getContext('2d') ?? null;

      const drawGold = () => {
        if (!field || !frame || !g2d) return;
        const key = Math.round(state.p * 2000) * 10 + Math.round(state.gain * 9);
        if (key === drawn) return;
        drawn = key;
        renderGold(field, frame.data, interpolate(GOLD_KEYS, state.p), state.gain);
        g2d.putImageData(frame, 0, 0);
      };

      const applyCamera = () => {
        const p = state.p;
        const keys = CAMERA_KEYS;
        let i = 1;
        while (i < keys.length - 1 && p > keys[i].at) i++;
        const a = keys[i - 1];
        const b = keys[i];
        const k = gsap.parseEase('sine.inOut')(Math.min(1, Math.max(0, (p - a.at) / (b.at - a.at))));
        const scale = a.scale + (b.scale - a.scale) * k;
        const focus = [a.focus[0] + (b.focus[0] - a.focus[0]) * k, a.focus[1] + (b.focus[1] - a.focus[1]) * k] as const;
        const [dx, dy] = cameraOffset(focus, scale, [W, H]);
        gsap.set(camera.current, { scale, xPercent: (dx / W) * 100, yPercent: (dy / H) * 100 });
        // Disc centre at FOCUS_X/Y (% of the art); translate percentages are of the disc itself.
        const fx = interpolate(FOCUS_X, p) / 100;
        const fy = interpolate(FOCUS_Y, p) / 100;
        gsap.set(focusEl.current, {
          xPercent: (fx / FOCUS_D - 0.5) * 100,
          yPercent: ((fy * H) / W / FOCUS_D - 0.5) * 100,
          opacity: interpolate(FOCUS_A, p),
        });
      };

      const update = () => {
        applyCamera();
        drawGold();
      };

      // Gold field: decoded off the critical path, after the page has settled.
      let cancelled = false;
      const loadField = () => {
        const img = new Image();
        img.src = '/career-journey/ribbon-gold.png';
        img
          .decode()
          .then(() => {
            if (cancelled || !g2d) return;
            const scratch = document.createElement('canvas');
            scratch.width = W;
            scratch.height = H;
            const sctx = scratch.getContext('2d', { willReadFrequently: true });
            if (!sctx) return;
            sctx.drawImage(img, 0, 0);
            field = parseField(sctx.getImageData(0, 0, W, H).data, W, H, STEP);
            frame = g2d.createImageData(CW, CH);
            drawGold();
          })
          .catch(() => undefined); // The still illustration is complete without the light.
      };
      const hasIdle = typeof window.requestIdleCallback === 'function';
      const idle = hasIdle ? window.requestIdleCallback(loadField, { timeout: 1500 }) : window.setTimeout(loadField, 600);

      el.dataset.live = '';
      gsap.to(state, { gain: 1, duration: 0.8, ease: 'power2.out', onUpdate: drawGold });

      const mm = gsap.matchMedia();
      // Desktop: the hero stage is sticky over a short runway (ribbon.css), so the journey plays while it holds still.
      // Smaller or shorter screens: the artwork flows with the page and the journey follows it through the viewport.
      mm.add({ desktop: '(min-width: 1100px) and (min-height: 600px)', mobile: '(max-width: 1099px), (max-height: 599px)' }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const hero = el.closest('section') ?? el;
        // Hold the stage (sticky + runway) only while it fits the viewport: with enlarged text or tight windows
        // a stuck stage would keep its lower content (CTAs, facts) off-screen for the whole runway.
        const stage = hero.querySelector<HTMLElement>('.rh-stage');
        const fit = () => {
          if (desktop && stage && stage.scrollHeight <= window.innerHeight + 1) hero.dataset.fit = '';
          else delete hero.dataset.fit;
        };
        fit();
        ScrollTrigger.addEventListener('refreshInit', fit);
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: desktop
            ? { trigger: hero, start: 'top top', end: () => ('fit' in hero.dataset ? 'bottom bottom' : 'bottom 30%'), scrub: 0.6, invalidateOnRefresh: true }
            : { trigger: el, start: 'top 85%', end: 'bottom 20%', scrub: 0.5, invalidateOnRefresh: true },
        });
        tl.to(state, { p: 1, duration: 1, onUpdate: update }, 0);

        // Chapter 2: technology. Connections develop outwards, nodes light, the cloud catches the light.
        const [t0, t1] = CHAPTERS.technology;
        const step = (t1 - t0 - 0.04) / ORDER.length;
        const nodeAt = new Map<number, number>();
        nodeAt.set(ART.network.origin, t0);
        ORDER.forEach((li, n) => {
          const at = t0 + n * step;
          tl.fromTo(q(`[data-link="${li}"] line`), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: step * 2.2 }, at);
          ART.network.links[li].forEach((node) => (nodeAt.has(node) ? null : nodeAt.set(node, at + step * 2)));
        });
        nodeAt.forEach((at, node) => {
          tl.fromTo(q(`[data-node="${node}"]`), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.03, ease: 'power2.out' }, at);
        });
        tl.fromTo(q('.cj-cloud'), { opacity: 0 }, { opacity: 0.75, duration: 0.06 }, t1 - 0.08).to(q('.cj-cloud'), { opacity: 0.25, duration: 0.08 }, t1 + 0.02);
        tl.to(q('.cj-net'), { opacity: 0.45, duration: 0.08 }, t1 + 0.02);

        // Chapter 3: healthcare. The ECG trace draws and a pulse runs towards logistics.
        const [h0, h1] = CHAPTERS.healthcare;
        tl.fromTo(q('.cj-ecg-trail'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: h1 - h0 - 0.02 }, h0);
        tl.fromTo(q('.cj-ecg-pulse'), { strokeDashoffset: 0.12, opacity: 1 }, { strokeDashoffset: -1, duration: h1 - h0 }, h0);
        tl.to(q('.cj-ecg-pulse'), { opacity: 0, duration: 0.03 }, h1);

        // Chapter 4: supply chain. Rollers turn, light runs along the belt.
        const [s0, s1] = CHAPTERS.supplyChain;
        tl.fromTo(q('.cj-rollers'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, s0);
        q('.cj-roller').forEach((r: Element) => {
          const c = r.getAttribute('data-c') ?? '0 0';
          tl.fromTo(r, { rotation: 0, svgOrigin: c }, { rotation: 600, svgOrigin: c, duration: s1 - s0 + 0.04 }, s0);
        });
        tl.fromTo(q('.cj-belt'), { strokeDashoffset: 0.16 }, { strokeDashoffset: -1, duration: s1 - s0 }, s0);
        tl.to(q('.cj-rollers'), { opacity: 0, duration: 0.05 }, s1 + 0.02);

        // Chapter 5: business. The financial trajectory rises across the chart, point by point.
        const [b0, b1] = CHAPTERS.business;
        tl.fromTo(q('.cj-traj polyline'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: b1 - b0 - 0.06 }, b0 + 0.02);
        tl.fromTo(q('.cj-traj-tip'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.025 }, b1 - 0.04);
        q('.cj-dot').forEach((d: Element, i: number) => {
          tl.fromTo(d, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.025, ease: 'back.out(2)' }, b0 + 0.02 + (i / (TRAJ.length - 1)) * (b1 - b0 - 0.06));
        });
        tl.fromTo(q('.cj-arrow'), { opacity: 0 }, { opacity: 1, duration: 0.02 }, b1 - 0.02);

        update();
        return () => {
          ScrollTrigger.removeEventListener('refreshInit', fit);
          delete hero.dataset.fit;
          tl.scrollTrigger?.kill();
        };
      });

      // Restrained pointer parallax on precise pointers only.
      const hero = el.closest('section');
      const fine = window.matchMedia('(pointer: fine) and (min-width: 1100px)').matches;
      let offMove = () => {};
      if (hero && fine) {
        const toX = gsap.quickTo(parallax.current, 'x', { duration: 0.8, ease: 'power3.out' });
        const toY = gsap.quickTo(parallax.current, 'y', { duration: 0.8, ease: 'power3.out' });
        const move = (e: PointerEvent) => {
          const r = hero.getBoundingClientRect();
          toX(((e.clientX - r.left) / r.width - 0.5) * -8);
          toY(((e.clientY - r.top) / r.height - 0.5) * -6);
        };
        const leave = () => {
          toX(0);
          toY(0);
        };
        hero.addEventListener('pointermove', move, { passive: true });
        hero.addEventListener('pointerleave', leave);
        offMove = () => {
          hero.removeEventListener('pointermove', move);
          hero.removeEventListener('pointerleave', leave);
        };
      }

      return () => {
        cancelled = true;
        if (hasIdle) window.cancelIdleCallback(idle);
        else clearTimeout(idle);
        offMove();
        mm.revert();
        delete el.dataset.live;
        g2d?.clearRect(0, 0, CW, CH);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div className="cj" ref={root} aria-hidden="true">
      <div className="cj-intro">
        <div className="cj-camera" ref={camera}>
          <div className="cj-parallax" ref={parallax}>
            <picture>
              <source type="image/avif" srcSet={SRCSET_AVIF} sizes={SIZES} />
              <source type="image/webp" srcSet={SRCSET_WEBP} sizes={SIZES} />
              <img
                className="cj-img"
                src={`${FULL}.webp`}
                alt=""
                width={W}
                height={H}
                fetchPriority="high"
                decoding="async"
                draggable={false}
              />
            </picture>
            <div className="cj-focus" ref={focusEl} />
            <canvas className="cj-gold" ref={canvas} width={CW} height={CH} />
            <svg className="cj-fx" viewBox={`0 0 ${W} ${H}`} focusable="false">
              <defs>
                <linearGradient id="cj-gold-stroke" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#9D7135" />
                  <stop offset="0.45" stopColor="#E9CA85" />
                  <stop offset="0.75" stopColor="#FFF0BE" />
                  <stop offset="1" stopColor="#C8A45E" />
                </linearGradient>
                <radialGradient id="cj-cloud-glow">
                  <stop offset="0" stopColor="#FFFDF4" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#FFFDF4" stopOpacity="0" />
                </radialGradient>
              </defs>

              <g className="cj-net">
                {ART.network.links.map(([a, b], i) => {
                  const [x1, y1] = ART.network.nodes[a];
                  const [x2, y2] = ART.network.nodes[b];
                  return (
                    <g key={i} data-link={i}>
                      <line className="cj-link-glow" x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} />
                      <line className="cj-link" x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} />
                    </g>
                  );
                })}
                {ART.network.nodes.map(([x, y], i) => (
                  <circle key={i} className="cj-node" data-node={i} cx={x} cy={y} r={3.4} />
                ))}
              </g>
              <ellipse className="cj-cloud" cx={ART.cloud[0]} cy={ART.cloud[1]} rx={62} ry={30} fill="url(#cj-cloud-glow)" />

              <path className="cj-ecg-trail" d={pathD(ART.ecg)} pathLength={1} />
              <path className="cj-ecg-pulse" d={pathD(ART.ecg)} pathLength={1} />

              <path className="cj-belt" d={pathD(ART.belt)} pathLength={1} />
              <g className="cj-rollers">
                {ART.rollers.map(([x, y, r], i) => (
                  <path key={i} className="cj-roller" data-c={`${x} ${y}`} d={`M${x - r * 0.8} ${y} A${r * 0.8} ${r * 0.8} 0 0 1 ${x} ${y - r * 0.8}`} />
                ))}
              </g>

              <g className="cj-traj">
                <polyline className="cj-traj-shadow" points={pts(TRAJ)} pathLength={1} />
                <polyline className="cj-traj-line" points={pts(TRAJ)} pathLength={1} stroke="url(#cj-gold-stroke)" />
                <line className="cj-traj-line cj-traj-tip" x1={ax} y1={ay} x2={TIP[0]} y2={TIP[1]} pathLength={1} stroke="url(#cj-gold-stroke)" />
              </g>
              <polygon className="cj-arrow" points={pts(arrow)} />
              {TRAJ.map(([x, y], i) => (
                <circle key={i} className="cj-dot" cx={x} cy={y} r={3.6} />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
