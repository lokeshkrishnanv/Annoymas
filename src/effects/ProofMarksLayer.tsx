import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotionPref } from '../core/motion';
import { useChaosSelector } from '../ui/chaosLink';

/*
 * The Proof Marks layer (spec 7.14): Tinsel proofreads the book harder as rage rises. Two marks are added
 * per rage level entered (8 at most per page), drawn with stroke-dashoffset on twos over 400 ms on safe
 * [data-proof-slot] anchors. RESET CHAOS sends a brick eraser diagonally across the viewport (600 ms) and the
 * marks fade (300 ms); in reduced motion they only fade. Rendered inside main, pointer-events none.
 */

const RED = '#B23A30';
const INK = '#2B1B12';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Anchors = Record<number, Box>;

function measure(layer: HTMLElement): { anchors: Anchors; w: number; h: number } {
  const base = layer.getBoundingClientRect();
  const anchors: Anchors = {};
  document.querySelectorAll<HTMLElement>('[data-proof-slot]').forEach((n) => {
    const slot = Number(n.dataset.proofSlot);
    if (!slot || anchors[slot]) return;
    const r = n.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    anchors[slot] = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
  });
  return { anchors, w: base.width, h: base.height };
}

function Hand({ x, y, children, size = 18, rot = -3, colour = RED }: { x: number; y: number; children: string; size?: number; rot?: number; colour?: string }) {
  return (
    <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} fill={colour} fontFamily="var(--font-hand)" fontWeight={700} fontSize={size} className="np-pm__text">
      {children}
    </text>
  );
}

const D = { pathLength: 1 } as const;

function Mark({ i, a, w, h }: { i: number; a: Box; w: number; h: number }) {
  const line = { fill: 'none', stroke: RED, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'np-pm__draw', ...D } as const;
  switch (i) {
    case 0: {
      const x = Math.max(8, a.x - 96);
      const y = a.y + Math.min(a.h / 2, 40);
      return (
        <g className="np-pm">
          <path d={`M${x} ${y - 18} C${x + 40} ${y - 30} ${x + 60} ${y - 4} ${a.x - 6} ${y}`} {...line} />
          <path d={`M${a.x - 18} ${y - 8} L${a.x - 5} ${y} L${a.x - 20} ${y + 7}`} {...line} />
          <Hand x={x} y={y - 24} rot={-6}>this one</Hand>
          <Hand x={a.x + a.w - 40} y={a.y - 8} size={16} rot={5}>lol</Hand>
        </g>
      );
    }
    case 1: {
      const cx = a.x + Math.min(a.w, 220) * 0.7;
      const cy = a.y + Math.min(a.h, 60) * 0.5;
      return (
        <g className="np-pm">
          <ellipse cx={cx} cy={cy} rx={Math.min(70, a.w / 2)} ry={Math.min(26, a.h / 2 + 8)} transform={`rotate(-4 ${cx} ${cy})`} {...line} />
          <Hand x={cx + 40} y={cy - 28} size={18}>sp?</Hand>
        </g>
      );
    }
    case 2:
      return (
        <g className="np-pm" transform={`rotate(-32 ${a.x + a.w - 6} ${a.y + 6})`}>
          <rect x={a.x + a.w - 44} y={a.y - 4} width="84" height="22" fill="#EBD7B1" stroke={INK} strokeWidth="1.2" opacity="0.92" />
          <path d={`M${a.x + a.w - 44} ${a.y + 4} h84 M${a.x + a.w - 44} ${a.y + 10} h84`} stroke="#C69A5E" strokeWidth="1" opacity="0.7" />
        </g>
      );
    case 3: {
      const sw = Math.min(110, a.w * 0.5);
      return (
        <g className="np-pm">
          <path d={`M${a.x} ${a.y + a.h * 0.55} L${a.x + sw} ${a.y + a.h * 0.45}`} {...line} strokeWidth={3} />
          <Hand x={a.x + 4} y={a.y - 6} size={22} rot={-4}>Chaotic</Hand>
          <Hand x={a.x + sw + 10} y={a.y + 8} size={22} rot={8}>?</Hand>
        </g>
      );
    }
    case 4: {
      const cx = Math.min(w - 60, a.x + a.w - 30);
      const cy = a.y + a.h * 0.7;
      return (
        <g className="np-pm" fill="none">
          <g stroke={INK} strokeWidth="6" opacity="0.14">
            <circle cx={cx} cy={cy} r="34" />
            <circle cx={cx + 7} cy={cy + 5} r="31" />
          </g>
          <g stroke={INK} strokeWidth="1.8" strokeLinecap="round" className="np-pm__draw" {...D}>
            <circle cx={cx - 70} cy={cy - 10} r="14" />
            <path d={`M${cx - 76} ${cy - 14} v2 M${cx - 64} ${cy - 14} v2 M${cx - 76} ${cy - 6} q6 5 12 0`} />
          </g>
        </g>
      );
    }
    case 5: {
      const cx = a.x + a.w / 2;
      const cy = a.y + a.h / 2;
      return (
        <g className="np-pm" transform={`rotate(-12 ${cx} ${cy})`} opacity="0.4">
          <rect x={cx - 92} y={cy - 28} width="184" height="56" fill="none" stroke={RED} strokeWidth="4" />
          <text x={cx} y={cy + 14} textAnchor="middle" fill={RED} fontFamily="var(--font-wood)" fontSize="40" letterSpacing="3">URGENT</text>
        </g>
      );
    }
    case 6: {
      const cx = a.x + Math.min(a.w, 520) / 2;
      const cy = a.y + a.h / 2;
      return (
        <g className="np-pm" transform={`rotate(-12 ${cx} ${cy})`} opacity="0.72">
          <rect x={cx - 76} y={cy - 40} width="152" height="80" fill="none" stroke={RED} strokeWidth="5" />
          <text x={cx} y={cy + 24} textAnchor="middle" fill={RED} fontFamily="var(--font-wood)" fontSize="62" letterSpacing="4">VOID</text>
        </g>
      );
    }
    default:
      return (
        <g className="np-pm" fill="none">
          {[0.34, 0.68].map((f) => (
            <g key={f}>
              <path d={`M${w * f} 0 L${w * (f - 0.06)} ${h}`} stroke="#FBF6EA" strokeWidth="1" />
              <path d={`M${w * f + 1.4} 0 L${w * (f - 0.06) + 1.4} ${h}`} stroke="#E4D3B0" strokeWidth="1" />
            </g>
          ))}
          <path d={`M0 ${h * 0.5} L${w} ${h * 0.46}`} stroke="#FBF6EA" strokeWidth="1" />
          <path d={`M0 ${h * 0.5 + 1.4} L${w} ${h * 0.46 + 1.4}`} stroke="#E4D3B0" strokeWidth="1" />
        </g>
      );
  }
}

/** Slot each mark uses, so they spread over the page. */
const SLOT_FOR_MARK = [1, 2, 3, 4, 5, 6, 7, 8];

export function ProofMarksLayer() {
  const count = useChaosSelector((s) => s.proof.count);
  const sweep = useChaosSelector((s) => s.proof.sweep);
  const page = useChaosSelector((s) => s.page);
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement | null>(null);
  const [geo, setGeo] = useState<{ anchors: Anchors; w: number; h: number }>({ anchors: {}, w: 0, h: 0 });
  const [shown, setShown] = useState(Math.min(8, count));
  const [erasing, setErasing] = useState(0);
  const lastSweep = useRef(sweep);
  const prevCount = useRef(count);

  const remeasure = useCallback(() => {
    if (ref.current) setGeo(measure(ref.current));
  }, []);

  useLayoutEffect(() => {
    remeasure();
  }, [remeasure, page, shown]);

  useEffect(() => {
    if (shown === 0) return;
    const id = window.setInterval(remeasure, 900);
    window.addEventListener('resize', remeasure);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', remeasure);
    };
  }, [shown, remeasure]);

  // Marks accumulate; RESET (sweep changes) erases them with the eraser sweep and a 300 ms fade.
  useEffect(() => {
    if (sweep !== lastSweep.current) {
      lastSweep.current = sweep;
      if (prevCount.current > 0 || shown > 0) {
        setErasing(sweep);
        const id = window.setTimeout(() => {
          setShown(0);
          setErasing(0);
        }, reduced ? 320 : 900);
        prevCount.current = count;
        return () => window.clearTimeout(id);
      }
    }
    prevCount.current = count;
    if (count > 0 || !erasing) setShown(Math.min(8, count));
  }, [count, sweep, reduced, erasing, shown]);

  const marks = Array.from({ length: shown }, (_, i) => i);
  const fallback = Object.values(geo.anchors)[0];

  return (
    <>
      <div ref={ref} className="np-proofmarks" aria-hidden="true" data-erasing={erasing ? '' : undefined} data-reduced={reduced ? '' : undefined}>
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} style={{ overflow: 'visible' }}>
          {marks.map((i) => {
            const a = geo.anchors[SLOT_FOR_MARK[i]] ?? fallback;
            if (!a && i !== 7) return null;
            return <Mark key={`${page}-${i}`} i={i} a={a ?? { x: 0, y: 0, w: 0, h: 0 }} w={geo.w} h={geo.h} />;
          })}
        </svg>
      </div>
      {erasing && !reduced && typeof document !== 'undefined'
        ? createPortal(
            <div className="np-eraser" key={erasing} aria-hidden="true">
              <span className="np-eraser__block">
                <span className="np-eraser__sleeve" />
              </span>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
