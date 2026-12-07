import { useEffect, useRef } from 'react';

/** Slow drifting light specks, like the Digivolution screen background. */
export function Particles({ count = 90 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = c.width = window.innerWidth * dpr;
      h = c.height = window.innerHeight * dpr;
    };
    resize();
    window.addEventListener('resize', resize);
    const ps = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      r: (Math.random() * 1.4 + 0.4) * dpr,
      v: Math.random() * 0.00025 + 0.00005,
      a: Math.random() * 0.6 + 0.2,
      t: Math.random() * Math.PI * 2,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!still) { p.y -= p.v; p.t += 0.02; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.t));
        ctx.fillStyle = '#d8ecff';
        ctx.fillRect(p.x * w, p.y * h, p.r, p.r * 2.2);
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [count]);
  return <canvas ref={ref} className="particles" aria-hidden />;
}
