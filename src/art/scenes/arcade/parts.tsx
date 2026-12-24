import type { CSSProperties } from 'react';
import { polar } from '../../geometry';

/*
 * Shared SVG parts for the arcade scene (spec 4.5 brass, enamel, glass, light; 5.1 drawing rules).
 * Lines are cocoa with round joins; fills are palette spot colours; light comes from the top-left.
 */

export const INK = '#2B1B12';
export const C = {
  ivory: '#F4EAD5',
  snow: '#FBF6EA',
  aged: '#E6D6B5',
  buff: '#E9D9A6',
  kraft: '#C29A6B',
  walnut: '#5A3A28',
  umber: '#3B2618',
  night: '#1C120C',
  saddle: '#7A4E33',
  forest: '#1F3D2B',
  pine: '#132A1E',
  spruce: '#3E6B4C',
  burgundy: '#6B1E2B',
  velvetLo: '#4A1520',
  velvetHi: '#8A2B3B',
  red: '#B23A30',
  brick: '#CF6A57',
  gold: '#B98A3E',
  goldHi: '#DDBA72',
  goldLo: '#7C5A24',
  ice: '#A8C8D6',
  iceLo: '#5F8C9F',
} as const;

/** A cabinet marquee bulb in SVG. The lit group carries the stepped glow and chases on hover (CSS). */
export function CabBulb({ x, y, r = 6, i }: { x: number; y: number; r?: number; i: number }) {
  return (
    <g className="arc-cbulb" style={{ '--ph': String(i % 3) } as CSSProperties}>
      <circle cx={x} cy={y} r={r} fill={C.goldLo} stroke={INK} strokeWidth="1.5" />
      <g className="arc-cbulb__lit">
        <circle cx={x} cy={y} r={r + 9} fill={C.goldHi} opacity=".06" />
        <circle cx={x} cy={y} r={r + 6} fill={C.goldHi} opacity=".12" />
        <circle cx={x} cy={y} r={r + 3} fill={C.goldHi} opacity=".18" />
        <circle cx={x} cy={y} r={r} fill={C.goldHi} stroke={INK} strokeWidth="1.5" />
        <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill={C.snow} opacity=".8" />
      </g>
    </g>
  );
}

/** Brass screw head: gold disc with a cocoa slot at a fixed angle. */
export function Screw({ x, y, r = 3.6, a = 30 }: { x: number; y: number; r?: number; a?: number }) {
  const p = polar(x, y, r * 0.78, a);
  const q = polar(x, y, r * 0.78, a + 180);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.goldHi} stroke={INK} strokeWidth="1.1" />
      <path d={`M${p.x.toFixed(2)} ${p.y.toFixed(2)} L${q.x.toFixed(2)} ${q.y.toFixed(2)}`} stroke={INK} strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

/** Round enamel push face (decor): colour disc, snow inner ring, gold ring, cocoa outline, one gloss lens. */
export function EnamelDot({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  return (
    <g>
      <circle cx={x} cy={y + 2.5} r={r + 3.5} fill={C.goldLo} />
      <circle cx={x} cy={y} r={r + 3.5} fill={C.gold} stroke={INK} strokeWidth="1.6" />
      <circle cx={x} cy={y} r={r} fill={fill} stroke={C.snow} strokeWidth="1.6" />
      <ellipse cx={x - r * 0.34} cy={y - r * 0.4} rx={r * 0.36} ry={r * 0.2} fill={C.snow} opacity=".55" transform={`rotate(-28 ${x - r * 0.34} ${y - r * 0.4})`} />
    </g>
  );
}

/** Mini brass pressure gauge with an ivory face and a needle (spec 8.3 pipes with mini gauges). */
export function MiniGauge({ x, y, r = 16, needle = 40, red = true }: { x: number; y: number; r?: number; needle?: number; red?: boolean }) {
  const tip = polar(x, y, r * 0.68, needle);
  const ticks = [-120, -80, -40, 0, 40, 80, 120];
  return (
    <g>
      <circle cx={x + 1.3} cy={y + 1} r={r + 3} fill={C.goldLo} />
      <circle cx={x} cy={y} r={r + 3} fill={C.gold} stroke={INK} strokeWidth="2" />
      <path d={`M ${x - (r + 3) * 0.7} ${y - (r + 3) * 0.7} A ${r + 3} ${r + 3} 0 0 1 ${x + (r + 3) * 0.7} ${y - (r + 3) * 0.7}`} fill="none" stroke={C.goldHi} strokeWidth="2" />
      <circle cx={x} cy={y} r={r} fill={C.ivory} stroke={INK} strokeWidth="1.4" />
      {red ? <path d={arcBand(x, y, r - 2, r - 5, 70, 125)} fill={C.red} /> : null}
      {ticks.map((t) => {
        const a = polar(x, y, r - 1.5, t);
        const b = polar(x, y, r - 4.5, t);
        return <path key={t} d={`M${a.x.toFixed(2)} ${a.y.toFixed(2)} L${b.x.toFixed(2)} ${b.y.toFixed(2)}`} stroke={INK} strokeWidth="1" strokeLinecap="round" />;
      })}
      <path d={`M${x} ${y} L${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`} stroke={C.red} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx={x} cy={y} r="2.2" fill={INK} />
    </g>
  );
}

function arcBand(cx: number, cy: number, ro: number, ri: number, s: number, e: number): string {
  const a = polar(cx, cy, ro, s);
  const b = polar(cx, cy, ro, e);
  const c = polar(cx, cy, ri, e);
  const d = polar(cx, cy, ri, s);
  const f = (n: number) => n.toFixed(2);
  return `M${f(a.x)} ${f(a.y)} A${ro} ${ro} 0 0 1 ${f(b.x)} ${f(b.y)} L${f(c.x)} ${f(c.y)} A${ri} ${ri} 0 0 0 ${f(d.x)} ${f(d.y)} Z`;
}

/** Four-point ink star for night skies. */
export function InkStar({ x, y, s = 4, fill = C.goldHi }: { x: number; y: number; s?: number; fill?: string }) {
  const k = s * 0.28;
  return (
    <path
      d={`M${x} ${y - s} L${x + k} ${y - k} L${x + s} ${y} L${x + k} ${y + k} L${x} ${y + s} L${x - k} ${y + k} L${x - s} ${y} L${x - k} ${y - k} Z`}
      fill={fill}
      stroke={INK}
      strokeWidth=".8"
      strokeLinejoin="round"
    />
  );
}

/** Cocoa 18% contact shadow for standing objects (spec 4.6). */
export function ContactShadow({ cx, cy, rx, ry = 7 }: { cx: number; cy: number; rx: number; ry?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={INK} opacity=".18" />;
}
