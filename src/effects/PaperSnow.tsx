import { useEffect, useRef } from 'react';
import { isReducedMotion, useMediaQuery, useReducedMotionPref } from '../core/motion';
import { useChaosSelector } from '../ui/chaosLink';

/*
 * Paper snow (spec 7.12): one canvas of irregular 3 to 6 px flakes, ivory flecks and small square paper
 * scraps. Max 60 on desktop and 24 on mobile, DPR capped at 1.5, 30 fps, paused when the tab is hidden,
 * none in reduced motion. Only on Home, Wishes, Finale and the intermission card.
 */

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  kind: 0 | 1 | 2;
  rot: number;
  spin: number;
}

const PAGES = new Set(['home', 'wishes', 'finale']);

export function PaperSnow() {
  const page = useChaosSelector((s) => s.page);
  const intermission = useChaosSelector((s) => s.popups.some((p) => p.kind === 'intermission'));
  const reduced = useReducedMotionPref();
  const mobile = useMediaQuery('(max-width: 767px)');
  const on = !reduced && (PAGES.has(page) || intermission);
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!on || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cs = getComputedStyle(document.documentElement);
    const col = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
    const palette = [col('--color-snow', '#FBF6EA'), col('--color-ivory', '#F3E8D0'), col('--color-ice', '#C9DCE0')];
    const ink = col('--color-cocoa', '#2B1B12');
    const max = mobile ? 24 : 60;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    // Seeded so the fall is stable across StrictMode remounts.
    let seed = 20251225;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const flakes: Flake[] = Array.from({ length: max }, () => spawn(true));
    function spawn(anywhere: boolean): Flake {
      const kind = (rnd() < 0.18 ? 2 : rnd() < 0.5 ? 1 : 0) as 0 | 1 | 2;
      return {
        x: rnd() * w,
        y: anywhere ? rnd() * h : -10,
        r: 1.5 + rnd() * 1.5,
        vy: 18 + rnd() * 34,
        sway: 6 + rnd() * 16,
        phase: rnd() * 6.28,
        kind,
        rot: rnd() * 6.28,
        spin: (rnd() - 0.5) * 1.6,
      };
    }
    let raf = 0;
    let last = 0;
    let acc = 0;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || isReducedMotion()) return;
      const dt = Math.min(0.1, (t - last) / 1000 || 0);
      last = t;
      acc += dt;
      if (acc < 1 / 30) return;
      const step = acc;
      acc = 0;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * step;
        f.rot += f.spin * step;
        const x = f.x + Math.sin(t / 1000 + f.phase) * f.sway;
        if (f.y > h + 10) flakes[i] = spawn(false);
        ctx.fillStyle = palette[f.kind === 1 ? 1 : f.kind === 2 ? 0 : 0];
        ctx.globalAlpha = 0.95;
        if (f.kind === 2) {
          ctx.save();
          ctx.translate(x, f.y);
          ctx.rotate(f.rot);
          const s = f.r * 2;
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.globalAlpha = 0.35;
          ctx.strokeRect(-s / 2, -s / 2, s, s);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.ellipse(x, f.y, f.r * (f.kind === 1 ? 1.3 : 1), f.r, f.rot, 0, 6.2832);
          ctx.fill();
          ctx.globalAlpha = 0.3;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [on, mobile]);

  if (!on) return null;
  return <canvas ref={ref} className="np-snow" aria-hidden="true" />;
}
