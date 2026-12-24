import { useMemo, useRef, type CSSProperties } from 'react';
import { gearPath, mulberry32, polar, seedOf } from '../geometry';
import { INK, P, RAMP } from './palette';
import { PropFrame, cx, f2, frameInfo, useHatch, useLoopPause, type PropSvgProps } from './frame';

/*
 * Workshop hardware (spec 4.5, 5.9): gears, brass screws, thumbtacks, sewing pins, masking tape.
 */

/* ------------------------------------------------------------------ gear */

export interface GearProps extends PropSvgProps {
  /** 12 to 16 teeth (spec 5.9). Default 14. */
  teeth?: number;
  /** Turn by CSS (20 s per revolution by default); paused off-screen; still in reduced motion. */
  spin?: 'cw' | 'ccw' | false;
  /** Seconds per revolution. For meshing pairs use period proportional to teeth. */
  period?: number;
  /** Starting angle in degrees (offset a meshing partner by half a tooth: 180 / teeth). */
  phase?: number;
  tone?: 'brass' | 'iron';
  /** Spoke cut-outs. Default: on at 64 px and up. */
  holes?: boolean;
}

/** Brass gear. viewBox 0 0 100 100, default 96 px. Rotation is a CSS class on the teeth, never a re-render. */
export function Gear({ teeth = 14, spin = false, period = 20, phase = 0, tone = 'brass', holes, ...p }: GearProps) {
  const fi = frameInfo(p, 100, 100, 96);
  const svgRef = useRef<SVGSVGElement>(null);
  useLoopPause(svgRef, !!spin);
  const ramp = tone === 'iron' ? RAMP.walnut : RAMP.gold;
  const n = Math.max(8, Math.min(24, Math.round(teeth)));
  const showHoles = holes ?? fi.px >= 64;
  const outline = useMemo(() => gearPath(50, 50, n, 41, 48.5, 0.46), [n]);
  const holeD = showHoles
    ? [0, 72, 144, 216, 288]
        .map((a) => {
          const c = polar(50, 50, 23.5, a);
          return `M${f2(c.x + 7.2)} ${f2(c.y)} A7.2 7.2 0 1 0 ${f2(c.x - 7.2)} ${f2(c.y)} A7.2 7.2 0 1 0 ${f2(c.x + 7.2)} ${f2(c.y)} Z`;
        })
        .join(' ')
    : '';
  const sw = fi.sw;
  const turnStyle: CSSProperties = { transformOrigin: '50px 50px', transformBox: 'view-box' };
  const turn = cx('np-gear__turn', spin && 'np-loop');
  return (
    <PropFrame
      name="gear"
      vb={[100, 100]}
      def={96}
      rootRef={svgRef}
      mods={cx(spin && `np-gear--${spin}`, `np-gear--${tone}`)}
      {...p}
      style={{ '--np-gear-period': `${period}s`, ...p.style } as CSSProperties}
    >
      <g transform={phase ? `rotate(${f2(phase)} 50 50)` : undefined}>
        <g className={turn} style={turnStyle}>
          <path d={`${outline} ${holeD}`} fill={ramp.base} fillRule="evenodd" />
        </g>
      </g>
      {/* the light stays put while the teeth turn: crescents on the solid rim band */}
      <path d="M22.4 22.4 A39 39 0 0 1 77.6 22.4 L72.6 27.4 A32 32 0 0 0 27.4 27.4 Z" fill={ramp.hi} />
      <path d="M77.6 77.6 A39 39 0 0 1 22.4 77.6 L27.4 72.6 A32 32 0 0 0 72.6 72.6 Z" fill={ramp.lo} />
      <g transform={phase ? `rotate(${f2(phase)} 50 50)` : undefined}>
        <g className={turn} style={turnStyle} fill="none" stroke={INK} strokeLinejoin="round">
          <path d={`${outline} ${holeD}`} strokeWidth={sw(2.6)} />
          {!fi.mini ? <circle cx={50} cy={50} r={32.6} strokeWidth={sw(1.2)} /> : null}
          <circle cx={50} cy={50} r={11} fill={ramp.base} strokeWidth={sw(2.2)} />
          <path d="M50 44.6 L54.7 47.3 L54.7 52.7 L50 55.4 L45.3 52.7 L45.3 47.3 Z" fill={ramp.lo} strokeWidth={sw(1.4)} />
        </g>
      </g>
      <path d="M43.6 45.6 A7.4 7.4 0 0 1 47.4 42" fill="none" stroke={ramp.hi} strokeWidth={sw(1.6)} strokeLinecap="round" />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ brass screw */

export interface BrassScrewProps extends PropSvgProps {
  /** Slot angle in degrees. Default: seeded from `seed`, so every screw on a plate differs. */
  angle?: number;
  seed?: string;
}

/** Screw head: a gold circle with a cocoa slot at a random angle (spec 4.5). viewBox 0 0 12 12, default 8 px. */
export function BrassScrew({ angle, seed = 'screw', ...p }: BrassScrewProps) {
  const fi = frameInfo(p, 12, 12, 8, 12);
  const a = angle ?? Math.round(mulberry32(seedOf(seed))() * 180);
  const s = polar(6, 6, 3.4, a);
  const e = polar(6, 6, 3.4, a + 180);
  return (
    <PropFrame name="screw" vb={[12, 12]} def={8} {...p}>
      <circle cx={6} cy={6} r={4.9} fill={P.gold} stroke={INK} strokeWidth={fi.sw(1.1)} />
      {!fi.mini || fi.px >= 10 ? <path d="M3.2 4.6 A3.4 3.4 0 0 1 5.2 2.8" fill="none" stroke={P.goldHi} strokeWidth={fi.sw(0.9)} strokeLinecap="round" /> : null}
      <path d={`M${f2(s.x)} ${f2(s.y)} L${f2(e.x)} ${f2(e.y)}`} stroke={INK} strokeWidth={fi.sw(1.2)} strokeLinecap="round" />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ thumbtack */

export interface ThumbtackProps extends PropSvgProps {
  colour?: 'brass' | 'red';
}

/** A brass thumbtack: a gold circle r7 with a Brass Highlight crescent (spec 4.5). viewBox 0 0 20 20, default 18 px. */
export function Thumbtack({ colour = 'brass', ...p }: ThumbtackProps) {
  const fi = frameInfo(p, 20, 20, 18, 20);
  const ramp = colour === 'red' ? RAMP.red : RAMP.gold;
  return (
    <PropFrame name="thumbtack" vb={[20, 20]} def={18} {...p}>
      <circle cx={10.6} cy={10.8} r={7} fill={INK} opacity={0.18} />
      <circle cx={9} cy={9} r={7} fill={ramp.base} stroke={INK} strokeWidth={fi.sw(1.5)} />
      <path d="M4.4 8.2 A5 5 0 0 1 8.2 4.4" fill="none" stroke={ramp.hi} strokeWidth={fi.sw(1.8)} strokeLinecap="round" />
      <circle cx={9} cy={9} r={1.8} fill={ramp.lo} />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ sewing pin */

export interface SewingPinProps extends PropSvgProps {
  head?: 'red' | 'forest' | 'gold' | 'snow';
  /** Tilt of the pin in degrees (head up). Default 0. */
  angle?: number;
  /** Visible shaft length in viewBox units (0 for a pin pushed all the way in). Default 36. */
  shaft?: number;
}

/** Sewing pin: a bead head r11 with a 2 px cocoa outline and a snow highlight arc on a gold shaft 2.4 (spec 4.5). viewBox 0 0 40 56. */
export function SewingPin({ head = 'red', angle = 0, shaft = 36, ...p }: SewingPinProps) {
  const fi = frameInfo(p, 40, 56, 40);
  const ramp = head === 'forest' ? RAMP.forest : head === 'gold' ? RAMP.gold : head === 'snow' ? RAMP.snow : RAMP.red;
  const end = 18 + Math.max(0, Math.min(36, shaft));
  return (
    <PropFrame name="pin" vb={[40, 56]} def={40} spill {...p}>
      <g transform={angle ? `rotate(${angle} 20 ${end})` : undefined}>
        {shaft > 0 ? (
          <>
            <line x1={20} y1={18} x2={20} y2={end} stroke={P.goldLo} strokeWidth={fi.sw(2.4)} strokeLinecap="round" />
            <line x1={20.6} y1={18} x2={20.6} y2={end} stroke={INK} strokeWidth={fi.sw(0.8)} strokeLinecap="round" opacity={0.6} />
          </>
        ) : null}
        <circle cx={21.4} cy={14.4} r={11} fill={INK} opacity={0.14} />
        <circle cx={20} cy={13} r={11} fill={ramp.base} stroke={INK} strokeWidth={fi.sw(2)} />
        {(ramp as { iceShade?: boolean }).iceShade ? <path d="M30.4 16.6 A11 11 0 0 1 16.4 23.4 A13 13 0 0 0 30.4 16.6 Z" fill={P.ice} /> : <path d="M30.4 16.6 A11 11 0 0 1 16.4 23.4 A12 12 0 0 0 30.4 16.6 Z" fill={ramp.lo} />}
        <path d="M13.5 9.5 A7 7 0 0 1 19 6" fill="none" stroke={P.snow} strokeWidth={fi.sw(2.6)} strokeLinecap="round" opacity={0.85} />
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ masking tape */

export interface MaskingTapeProps extends PropSvgProps {
  /** Length and breadth in viewBox units (1 unit = 1 px at the default size). Default 70 x 22. */
  length?: number;
  breadth?: number;
  /** Degrees. Default: seeded within plus or minus 6. */
  rotate?: number;
  seed?: string;
}

/** Masking tape: aged at 85%, jagged short ends, rotated about 6 deg (spec 4.5). */
export function MaskingTape({ length = 70, breadth = 22, rotate, seed = 'tape', ...p }: MaskingTapeProps) {
  const fi = frameInfo(p, length, breadth, length);
  const H = useHatch(p.standalone);
  const rnd = mulberry32(seedOf(seed));
  const rot = rotate ?? Number(((rnd() * 2 - 1) * 6).toFixed(1));
  const d = useMemo(() => {
    const r2 = mulberry32(seedOf(seed) + 3);
    const steps = Math.max(4, Math.round(breadth / 3.4));
    let s = `M1.6 0 L${f2(length - 1.6)} 0`;
    for (let i = 1; i <= steps; i++) s += ` L${f2(length - (i % 2 ? 0.2 + r2() * 1.2 : 2 + r2() * 1.6))} ${f2((i / steps) * breadth)}`;
    s += ` L1.6 ${breadth}`;
    for (let i = steps - 1; i >= 1; i--) s += ` L${f2(i % 2 ? 0.2 + r2() * 1.2 : 2 + r2() * 1.6)} ${f2((i / steps) * breadth)}`;
    return s + ' Z';
  }, [length, breadth, seed]);
  return (
    <PropFrame name="tape" vb={[length, breadth]} def={length} {...p} style={{ transform: `rotate(${rot}deg)`, ...p.style }}>
      {p.standalone ? <defs>{H.defs()}</defs> : null}
      <path d={d} fill={P.aged} opacity={0.85} />
      <path d={`M3 ${f2(breadth * 0.22)} H${f2(length - 3)}`} stroke={P.snow} strokeWidth={breadth * 0.16} opacity={0.35} />
      <path d={d} fill="none" stroke={INK} strokeWidth={fi.sw(0.7)} opacity={0.28} />
    </PropFrame>
  );
}
