import { useEffect, useRef } from 'react';
import { isReducedMotion } from '../core/motion';
import { onBurst } from './bus';

/*
 * Flat paper confetti (spec B09, wins): small rotating paper squares and strips on one canvas. At most 140
 * live pieces, DPR capped at 1.5, frames only while pieces exist. Nothing in reduced motion.
 */

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  spin: number;
  colour: number;
  life: number;
}

const CAP = 140;
const COLOURS = ['--color-red', '--color-gold', '--color-forest', '--color-snow', '--color-kraft'];
const FALLBACK = ['#B23A30', '#C9962F', '#1F4D3A', '#FBF6EA', '#C69A5E'];

export function Confetti() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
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
    window.addEventListener('resize', resize);
    const cs = getComputedStyle(document.documentElement);
    const palette = COLOURS.map((n, i) => cs.getPropertyValue(n).trim() || FALLBACK[i]);
    const ink = cs.getPropertyValue('--color-cocoa').trim() || '#2B1B12';
    const pieces: Piece[] = [];
    let raf = 0;
    let last = 0;

    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vy += 520 * dt;
        p.vx *= 1 - 1.2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        p.life -= dt;
        if (p.life <= 0 || p.y > h + 20) {
          pieces.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.rot * 2));
        ctx.fillStyle = palette[p.colour];
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.lineWidth = 1;
        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.4;
        ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      raf = pieces.length ? requestAnimationFrame(frame) : 0;
      if (!pieces.length) ctx.clearRect(0, 0, w, h);
    };

    let seed = 7;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const off = onBurst(({ x, y, count }) => {
      if (isReducedMotion() || document.hidden) return;
      const n = Math.min(count, CAP - pieces.length);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.3;
        const sp = 160 + rnd() * 340;
        pieces.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          w: 5 + rnd() * 6,
          h: 4 + rnd() * 8,
          rot: rnd() * 6.28,
          spin: (rnd() - 0.5) * 14,
          colour: Math.floor(rnd() * palette.length),
          life: 1.4 + rnd() * 0.8,
        });
      }
      if (!raf && pieces.length) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    return () => {
      off();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="np-confetti" aria-hidden="true" />;
}
