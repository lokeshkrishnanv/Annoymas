import { useEffect, useRef, useState } from 'react';
import { Garland } from '../art/props';
import { HazardBand } from '../art/props/HazardBand';
import { Present } from '../art/props';
import { Sleigh } from '../art/characters';
import { useCanHover, useIsMobile, useReducedMotionPref } from '../core/motion';
import type { VisualView } from '../core/engine/types';
import { SANTA_WAS_HERE } from '../data/copy/buttons';
import { chaos, useChaosSelector } from '../ui/chaosLink';
import { AnchoredFx } from '../ui/trollFx';
import { burst } from './bus';

/*
 * Visual trolls (spec 7.15, 10.11): V01 garland, V03 present follower, V04 Santa flyby, V11 dramatic warning
 * band, V14 toy soldier. The engine decides when and for how long (state.visuals); every visual here is
 * finite, pointer-events none unless it must be tugged, and never over the dock or navigation (z 20, below
 * the running head at 30 and the dock at 90).
 */

type V<T extends VisualView['type']> = Extract<VisualView, { type: T }>;

function Garlands({ v }: { v: V<'V01'> }) {
  const reduced = useReducedMotionPref();
  const [tug, setTug] = useState(0);
  const el = v.target ? document.querySelector<HTMLElement>(`[data-chaos-coverable="${CSS.escape(v.target)}"]`) : null;
  const frozen = !el && v.rect ? { left: v.rect.x, top: v.rect.y, width: v.rect.w, height: v.rect.h } : null;
  const onTug = () => {
    setTug((n) => n + 1);
    chaos.tugGarland();
  };
  if (!el && !frozen) return null;
  const vw = typeof window === 'undefined' ? 1280 : window.innerWidth;
  const width = Math.min(vw * 0.5, (el?.getBoundingClientRect().width ?? frozen?.width ?? 320) + 24);
  return (
    <AnchoredFx el={el} frozen={frozen} active className="np-garland-anchor" data-fx="garland">
      <button
        type="button"
        className="np-garland"
        key={tug}
        data-tugged={tug > 0 ? '' : undefined}
        data-reduced={reduced ? '' : undefined}
        aria-label="Tug the garland"
        data-chaos-safe=""
        onClick={onTug}
        style={{ width }}
      >
        <Garland size={width} />
      </button>
    </AnchoredFx>
  );
}

function Flyby({ v }: { v: V<'V04'> }) {
  const reduced = useReducedMotionPref();
  if (v.context === 'home') return null;
  if (reduced) {
    return (
      <div className="np-santa-was-here" role="status" style={{ top: Math.max(96, v.y - 20) }}>
        <span>{SANTA_WAS_HERE}</span>
      </div>
    );
  }
  return (
    <div className="np-flyby" aria-hidden="true" style={{ top: Math.max(72, v.y - 60) }}>
      <div className="np-flyby__sleigh">
        <Sleigh variant="flyby" size={104} />
        {v.drop ? <span className="np-flyby__drop"><Present size={26} /></span> : null}
      </div>
    </div>
  );
}

function Warning({ v }: { v: V<'V11'> }) {
  const mobile = useIsMobile();
  const reduced = useReducedMotionPref();
  const [top, setTop] = useState(56);
  useEffect(() => {
    // Below the folio when there is one (every page but Home), else below the running head or mobile bar.
    const bar = document.querySelector('[data-chrome="folio"]') ?? document.querySelector('[data-chrome="head"]') ?? document.querySelector('.mb');
    setTop(bar ? Math.max(0, bar.getBoundingClientRect().bottom) : mobile ? 56 : 72);
  }, [mobile, v.id]);
  return (
    <div className="np-warning" data-reduced={reduced ? '' : undefined} style={{ top: Math.max(0, top) }}>
      <HazardBand compact={mobile}>{v.text}</HazardBand>
    </div>
  );
}

function Soldier({ v }: { v: V<'V14'> }) {
  const reduced = useReducedMotionPref();
  const dur = Math.max(1500, v.until - chaos.now());
  return (
    <div className="np-soldier" aria-hidden="true" data-reduced={reduced ? '' : undefined} style={{ animationDuration: `${dur}ms` }}>
      <svg viewBox="0 0 40 72" width="30" height="54">
        <g fill="none" stroke="#2B1B12" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <rect x="12" y="2" width="16" height="12" fill="#2B1B12" />
          <rect x="10" y="14" width="20" height="7" fill="#EBD7B1" />
          <rect x="9" y="21" width="22" height="22" fill="#B23A30" />
          <path d="M20 21 V43 M9 32 H31" stroke="#FBF6EA" />
          <rect x="10" y="43" width="8" height="22" fill="#FBF6EA" className="np-soldier__l1" />
          <rect x="22" y="43" width="8" height="22" fill="#FBF6EA" className="np-soldier__l2" />
          <path d="M31 24 L38 14" />
        </g>
      </svg>
    </div>
  );
}

/** V03: a 28 px present on a 60 px twine trails the cursor on a spring, then drops, bounces and pops. */
function PresentFollower({ v }: { v: V<'V03'> }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const line = useRef<SVGLineElement | null>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const total = Math.max(1200, v.until - chaos.now());
    const start = performance.now();
    let px = window.innerWidth / 2;
    let py = window.innerHeight / 2;
    let x = px;
    let y = py + 60;
    let vx = 0;
    let vy = 0;
    let last = start;
    let raf = 0;
    let popped = false;
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener('pointermove', move, { passive: true });
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.04, (t - last) / 1000);
      last = t;
      const el = t - start;
      if (el < total - 700) {
        const tx = px;
        const ty = py + 60;
        // Spring 120 / damping 14.
        vx += (120 * (tx - x) - 14 * vx) * dt;
        vy += (120 * (ty - y) - 14 * vy) * dt;
        x += vx * dt;
        y += vy * dt;
        line.current?.setAttribute('x1', String(px));
        line.current?.setAttribute('y1', String(py));
        line.current?.setAttribute('x2', String(x));
        line.current?.setAttribute('y2', String(y - 12));
      } else {
        // Dropped: gravity with one bounce, then pop.
        line.current?.setAttribute('opacity', '0');
        vy += 1800 * dt;
        y += vy * dt;
        const floor = window.innerHeight - 40;
        if (y > floor) {
          y = floor;
          vy = vy > 140 ? -vy * 0.45 : 0;
          if (!popped && vy === 0) {
            popped = true;
            burst(x, y, 14);
            node.style.opacity = '0';
          }
        }
      }
      node.style.transform = `translate(${x - 14}px, ${y - 14}px)`;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, [v.id, v.until]);
  return (
    <div className="np-follower" aria-hidden="true">
      <svg className="np-follower__twine" width="100%" height="100%">
        <line ref={line} stroke="#7A5A3A" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <div ref={ref} className="np-follower__gift">
        <Present size={28} />
      </div>
    </div>
  );
}

export function VisualTrolls() {
  const visuals = useChaosSelector((s) => s.visuals);
  const canHover = useCanHover();
  const reduced = useReducedMotionPref();
  return (
    <>
      {visuals.map((v) => {
        switch (v.type) {
          case 'V01':
            return v.variant === 'garland' ? <Garlands key={v.id} v={v} /> : null;
          case 'V03':
            return canHover && !reduced ? <PresentFollower key={v.id} v={v} /> : null;
          case 'V04':
            return <Flyby key={v.id} v={v} />;
          case 'V11':
            return <Warning key={v.id} v={v} />;
          case 'V14':
            return <Soldier key={v.id} v={v} />;
          default:
            return null;
        }
      })}
    </>
  );
}
