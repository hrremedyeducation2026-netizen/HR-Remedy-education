'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Restrained decorative Three.js layer for the hero: soft orbital rings and golden-green
 * connection nodes behind the hero photo composition.
 * - Loaded only after browser idle on screens >= 768px when WebGL is available and motion is allowed.
 * - Never blocks LCP; pauses when offscreen, tab-hidden, or paused via toggle.
 */
export function HeroCanvas({ light = true }: { light?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || window.innerWidth < 768) return;
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;

    let disposed = false;
    let cleanup = () => {};
    const start = async () => {
      const THREE = await import('three');
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      const size = () => renderer.setSize(el.clientWidth, el.clientHeight, false);
      size();
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.className = 'h-full w-full';
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 100);
      camera.position.z = 14;

      const group = new THREE.Group();
      group.position.set(2.4, 0, 0);
      scene.add(group);

      const count = 180;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 4.2 + Math.random() * 4.5;
        const t = Math.random() * Math.PI * 2;
        const p = Math.acos(2 * Math.random() - 1);
        positions.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t) * 0.72, r * Math.cos(p) * 0.5], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: light ? 0x087956 : 0xf6dca8,
        size: light ? 0.08 : 0.07,
        transparent: true,
        opacity: light ? 0.28 : 0.65,
        depthWrite: false,
      });
      const points = new THREE.Points(geo, mat);
      group.add(points);

      const ringGeo = new THREE.RingGeometry(4.8, 4.83, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: light ? 0x9b7430 : 0xf6dca8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: light ? 0.22 : 0.28,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.36;
      ring.rotation.y = -Math.PI * 0.12;
      group.add(ring);

      setActive(true);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);
      let raf = 0;
      let last = performance.now();
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden || pausedRef.current) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        group.rotation.y += dt * 0.045;
        ring.rotation.z += dt * 0.02;
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(loop);

      const onResize = () => {
        camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
        camera.updateProjectionMatrix();
        size();
      };
      window.addEventListener('resize', onResize);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener('resize', onResize);
        geo.dispose();
        mat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const handle = idle ? idle(() => void start(), { timeout: 2000 }) : window.setTimeout(() => void start(), 900);
    return () => {
      disposed = true;
      if (!idle) clearTimeout(handle);
      cleanup();
    };
  }, [light]);

  return (
    <>
      <div ref={host} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
      {active && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Play background animation' : 'Pause background animation'}
          className={`absolute right-4 bottom-3 z-10 inline-flex size-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${light ? 'border-line bg-white/85 text-ink-soft hover:border-brand-700 hover:text-brand-800' : 'border-white/25 bg-black/30 text-white hover:bg-black/50'}`}
          title={paused ? 'Play background animation' : 'Pause background animation'}
        >
          {paused ? '▶' : '❚❚'}
        </button>
      )}
    </>
  );
}
