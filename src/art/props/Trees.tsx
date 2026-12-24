import { useCallback, useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from 'react';
import { isReducedMotion } from '../../core/motion';
import { mulberry32, seedOf } from '../geometry';
import { FONT, INK, P, RAMP, type Ramp } from './palette';
import { ContactShadow, PropFrame, cx, f2, frameInfo, useHatch, useLoopPause, type FrameInfo, type Hatch, type PropSvgProps } from './frame';

/*
 * Trees (spec 5.7).
 * HeroTree: viewBox 0 0 330 444 (the spec's 330 x 430 tree plus its crate and contact shadow).
 * The silhouette M165 40 L252 190 L222 186 L290 300 L256 296 L326 400 H4 L74 296 L40 300 L108 186 L78 190 Z
 * is built as three stacked tier groups (.np-tree__tier--1 top to --3 bottom) so the dance can rotate them.
 * PineSilhouette: 2-tier background pines. PottedTree: the Epilogue's small tree in a pot.
 */

export interface TreeHandle {
  /** The dance (spec 5.7): tiers rotate alternately 5 deg with 90 ms offsets for 1.6 s, ornaments swing, the tree squashes at the end. Reduced motion: the lights blink instead. */
  dance: () => void;
  /** A short poke wobble (the Home decor MI "The tree has feelings."). */
  wobble: () => void;
  readonly element: SVGSVGElement | null;
}

function useTreeMotion(svgRef: RefObject<SVGSVGElement | null>, ref: Ref<TreeHandle> | undefined, onDanceEnd?: () => void) {
  const timers = useRef<number[]>([]);
  const endRef = useRef(onDanceEnd);
  useEffect(() => {
    endRef.current = onDanceEnd;
  });
  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t);
      timers.current = [];
    },
    [],
  );
  const run = useCallback((attr: 'npDance' | 'npBlink' | 'npWobble', ms: number, end?: boolean) => {
    const el = svgRef.current;
    if (!el) return;
    const ds = el.dataset;
    delete ds.npDance;
    delete ds.npBlink;
    delete ds.npWobble;
    void el.getBoundingClientRect();
    ds[attr] = '1';
    const t = window.setTimeout(() => {
      delete ds[attr];
      if (end) endRef.current?.();
    }, ms);
    timers.current.push(t);
  }, [svgRef]);
  const dance = useCallback(() => {
    if (isReducedMotion()) run('npBlink', 1600, true);
    else run('npDance', 1700, true);
  }, [run]);
  const wobble = useCallback(() => {
    if (isReducedMotion()) return;
    run('npWobble', 480);
  }, [run]);
  useImperativeHandle(ref, () => ({
    dance,
    wobble,
    get element() {
      return svgRef.current;
    },
  }), [dance, wobble, svgRef]);
}

/* ------------------------------------------------------------------ ornaments */

type OrnColour = 'red' | 'gold' | 'snow' | 'frost' | 'burgundy';
const ORN: Record<OrnColour, Ramp> = { red: RAMP.red, gold: RAMP.gold, snow: RAMP.snow, frost: RAMP.frost, burgundy: RAMP.burgundy };

function Ornament({ x, y, r, c, fi, H, sw }: { x: number; y: number; r: number; c: OrnColour; fi: FrameInfo; H: Hatch; sw: (n: number) => number }) {
  const ramp = ORN[c];
  const top = y - r - 3.6;
  const shade = `M${f2(x + r * 0.94)} ${f2(y - r * 0.34)} A${r} ${r} 0 0 1 ${f2(x - r * 0.34)} ${f2(y + r * 0.94)} A${f2(r * 1.05)} ${f2(r * 1.05)} 0 0 0 ${f2(x + r * 0.94)} ${f2(y - r * 0.34)} Z`;
  return (
    <g className="np-tree__ornament" style={{ transformOrigin: `${f2(x)}px ${f2(top - 3)}px`, transformBox: 'view-box' }}>
      <path d={`M${f2(x)} ${f2(top - 3.4)} V${f2(top + 1)}`} stroke={INK} strokeWidth={sw(1.2)} strokeLinecap="round" />
      <rect x={x - 3.2} y={top} width={6.4} height={4.4} fill={P.gold} stroke={INK} strokeWidth={sw(1.2)} />
      <g transform={fi.mis}>
        <circle cx={x} cy={y} r={r} fill={ramp.base} />
        {!fi.mini ? <path d={shade} fill={ramp.iceShade ? H.url('ice') : ramp.lo} opacity={ramp.iceShade ? 1 : 0.85} /> : null}
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={sw(2.2)} />
      {!fi.mini ? (
        <path
          d={`M${f2(x - r * 0.62)} ${f2(y - r * 0.12)} A${f2(r * 0.64)} ${f2(r * 0.64)} 0 0 1 ${f2(x - r * 0.1)} ${f2(y - r * 0.62)}`}
          fill="none"
          stroke={P.snow}
          strokeWidth={sw(Math.max(1.6, r * 0.2))}
          strokeLinecap="round"
          opacity={0.8}
        />
      ) : null}
    </g>
  );
}

function cubicAt(p: number[], t: number): [number, number] {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p;
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3];
}

function Garland({ c, sw, mini }: { c: number[]; sw: (n: number) => number; mini: boolean }) {
  const d = `M${c[0]} ${c[1]} C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`;
  return (
    <g fill="none" strokeLinecap="round">
      {!mini ? <path d={d} stroke={P.goldLo} strokeWidth={sw(0.9)} /> : null}
      <path d={d} stroke={INK} strokeWidth={sw(4) + 2.6} strokeDasharray="0 9" />
      <path d={d} stroke={P.gold} strokeWidth={sw(4)} strokeDasharray="0 9" />
    </g>
  );
}

/* ------------------------------------------------------------------ hero tree */

export interface HeroTreeProps extends PropSvgProps {
  /** Up to 12 lit bulbs r4 with stepped glows, twinkling in steps(2) (off in reduced motion, lit steady). */
  lights?: boolean;
  /** The walnut trunk's kraft crate stencilled N.P. PRESS. Default true. */
  crate?: boolean;
  ref?: Ref<TreeHandle>;
  onDanceEnd?: () => void;
}

const TIERS = [
  { d: 'M165 40 L252 190 Q165 174 78 190 Z', half: 'M165 40 L252 190 Q208.5 182 165 182 Z', origin: '165px 182px' },
  { d: 'M165 90.4 L290 300 Q165 282 40 300 Z', half: 'M165 90.4 L290 300 Q227.5 291 165 291 Z', origin: '165px 291px' },
  { d: 'M165 160.8 L326 400 L4 400 Z', half: 'M165 160.8 L326 400 L165 400 Z', origin: '165px 400px' },
];

const GARLANDS = [
  [112, 140, 140, 156, 190, 156, 220, 138],
  [92, 212, 140, 232, 200, 230, 240, 206],
  [68, 322, 130, 348, 210, 346, 274, 316],
];

const ORNAMENTS: Array<{ t: number; x: number; y: number; r: number; c: OrnColour }> = [
  { t: 0, x: 196, y: 118, r: 8, c: 'red' },
  { t: 0, x: 140, y: 106, r: 7.5, c: 'gold' },
  { t: 0, x: 162, y: 170, r: 9, c: 'snow' },
  { t: 1, x: 120, y: 260, r: 11, c: 'red' },
  { t: 1, x: 210, y: 250, r: 10, c: 'gold' },
  { t: 1, x: 168, y: 214, r: 8.5, c: 'frost' },
  { t: 2, x: 100, y: 368, r: 12, c: 'frost' },
  { t: 2, x: 240, y: 362, r: 12, c: 'red' },
  { t: 2, x: 170, y: 340, r: 10, c: 'gold' },
  { t: 2, x: 292, y: 386, r: 8.5, c: 'snow' },
  { t: 2, x: 40, y: 388, r: 8.5, c: 'gold' },
];

const STAR = 'M165 2 L174 28 L201 28 L179 43 L187 69 L165 53 L143 69 L151 43 L129 28 L156 28 Z';
const STAR_INNER = 'M165 22 L169.5 35 L183 35 L172 42.5 L176 55.5 L165 47.5 L154 55.5 L158 42.5 L147 35 L160.5 35 Z';

export function HeroTree({ lights = false, crate = true, ref, onDanceEnd, ...p }: HeroTreeProps) {
  const fi = frameInfo(p, 330, 444, 300);
  const H = useHatch(p.standalone);
  const svgRef = useRef<SVGSVGElement>(null);
  useTreeMotion(svgRef, ref, onDanceEnd);
  useLoopPause(svgRef, lights);
  const sw = fi.sw;
  const mini = fi.mini;

  const bulbs: Array<{ x: number; y: number; k: number }> = [];
  GARLANDS.forEach((g, gi) => {
    [0.14, 0.38, 0.62, 0.86].forEach((t, i) => {
      const [x, y] = cubicAt(g, t);
      bulbs.push({ x, y: y + 1, k: (gi + i) % 2 });
    });
  });

  const bulbLayer = (
    <g className={cx('np-tree__lights', lights && 'np-tree__lights--on')}>
      {bulbs.map((b, i) => (
        <g key={i} className={cx('np-tree__bulb', `np-tree__bulb--${b.k ? 'b' : 'a'}`, lights && 'np-loop')}>
          <circle cx={f2(b.x)} cy={f2(b.y)} r={13} fill={P.goldHi} opacity={0.06} />
          <circle cx={f2(b.x)} cy={f2(b.y)} r={10} fill={P.goldHi} opacity={0.12} />
          <circle cx={f2(b.x)} cy={f2(b.y)} r={7} fill={P.goldHi} opacity={0.18} />
          <circle cx={f2(b.x)} cy={f2(b.y)} r={4} fill={i % 3 === 1 ? P.brick : P.goldHi} stroke={INK} strokeWidth={sw(1.4)} />
        </g>
      ))}
    </g>
  );

  return (
    <PropFrame name="tree" vb={[330, 444]} def={300} rootRef={svgRef} mods={cx('np-tree--hero', lights && 'np-tree--lights')} {...p}>
      {p.standalone ? <defs>{H.defs()}</defs> : null}
      <ContactShadow cx={165} cy={438} rx={crate ? 70 : 150} ry={4.4} />
      <g className="np-tree__sway" style={{ transformOrigin: '165px 436px', transformBox: 'view-box' }}>
        {crate ? (
          <g className="np-tree__crate">
            <rect x={152} y={396} width={26} height={16} fill={P.walnut} stroke={INK} strokeWidth={sw(2)} />
            <g transform={fi.mis}>
              <rect x={114} y={408} width={102} height={28} fill={P.kraft} />
              <rect x={114} y={408} width={102} height={5} fill={P.aged} opacity={0.7} />
              <rect x={196} y={408} width={20} height={28} fill={mini ? P.saddle : H.url('ink')} opacity={mini ? 0.5 : 0.32} />
            </g>
            <g fill="none" stroke={INK} strokeLinecap="round">
              <rect x={114} y={408} width={102} height={28} strokeWidth={sw(2.4)} />
              {!mini ? <path d="M114 422 H216 M124 408 V436 M206 408 V436" strokeWidth={sw(1.3)} /> : null}
            </g>
            {!mini ? (
              <>
                <g fill={INK}>
                  <circle cx={119} cy={413} r={1.3} />
                  <circle cx={119} cy={431} r={1.3} />
                  <circle cx={211} cy={413} r={1.3} />
                  <circle cx={211} cy={431} r={1.3} />
                </g>
                <text x={165} y={426.4} textAnchor="middle" fontSize={11} fill={P.walnut} letterSpacing={1.4} style={{ fontFamily: FONT.wood }}>
                  N.P. PRESS
                </text>
              </>
            ) : null}
          </g>
        ) : (
          <rect x={152} y={396} width={26} height={30} fill={P.walnut} stroke={INK} strokeWidth={sw(2)} />
        )}

        {[2, 1, 0].map((ti) => {
          const t = TIERS[ti];
          return (
            <g key={ti} className={`np-tree__tier np-tree__tier--${ti + 1}`} style={{ transformOrigin: t.origin, transformBox: 'view-box' }}>
              <g transform={fi.mis}>
                <path d={t.d} fill={P.forest} />
                {!mini ? <path d={t.half} fill={H.url('pine')} /> : <path d={t.half} fill={P.pine} opacity={0.6} />}
              </g>
              <path d={t.d} fill="none" stroke={INK} strokeWidth={sw(2.6)} strokeLinejoin="round" />
              {!mini ? <Garland c={GARLANDS[ti]} sw={sw} mini={mini} /> : null}
              {ORNAMENTS.filter((o) => o.t === ti).map((o) => (
                <Ornament key={`${o.x}-${o.y}`} x={o.x} y={o.y} r={o.r} c={o.c} fi={fi} H={H} sw={sw} />
              ))}
              {ti === 0 ? (
                <g className="np-tree__star">
                  <path d={STAR} fill={P.gold} transform={fi.mis} />
                  <path d="M165 2 L174 28 L201 28 L179 43 L165 33 Z" fill={P.goldHi} opacity={0.9} transform={fi.mis} />
                  <path d={STAR} fill="none" stroke={INK} strokeWidth={sw(2.4)} strokeLinejoin="round" />
                  {!mini ? <path d={STAR_INNER} fill="none" stroke={P.goldHi} strokeWidth={sw(1.5)} strokeLinejoin="round" /> : null}
                </g>
              ) : null}
            </g>
          );
        })}
        {bulbLayer}
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ background pine */

export type PineTone = 'forest' | 'pine' | 'spruce' | 'night';

export interface PineSilhouetteProps extends PropSvgProps {
  tone?: PineTone;
  /** Snow along the tier edges. */
  snow?: boolean;
  /** 1.5 unit ink outline. Default: on at 40 px and up, off below. */
  outline?: boolean;
  /** Seed for a slight lean and tier variation, so a row of pines is not a stamp. */
  seed?: string;
}

const PINE_FILL: Record<PineTone, string> = { forest: P.forest, pine: P.pine, spruce: P.spruce, night: P.night };

/** 2-tier pine silhouette for backgrounds (spec 5.7). viewBox 0 0 60 96. */
export function PineSilhouette({ tone = 'forest', snow = false, outline, seed = 'pine', ...p }: PineSilhouetteProps) {
  const fi = frameInfo(p, 60, 96, 60);
  const r = mulberry32(seedOf(seed));
  const lean = (r() * 2 - 1) * 2.4;
  const w1 = 18 + r() * 4;
  const w2 = 26 + r() * 3;
  const mid = 38 + r() * 6;
  const showLine = outline ?? fi.px >= 40;
  const t1 = `M30 4 L${f2(30 + w1)} ${f2(mid + 8)} Q30 ${f2(mid + 2)} ${f2(30 - w1)} ${f2(mid + 8)} Z`;
  const t2 = `M30 ${f2(mid - 14)} L${f2(30 + w2)} 84 Q30 78 ${f2(30 - w2)} 84 Z`;
  const fill = PINE_FILL[tone];
  return (
    <PropFrame name="pine" vb={[60, 96]} def={60} mods={`np-pine--${tone}`} {...p}>
      <g transform={`rotate(${f2(lean)} 30 92)`}>
        <rect x={27} y={82} width={6} height={12} fill={tone === 'night' ? P.night : P.umber} />
        <path d={t2} fill={fill} />
        <path d={t1} fill={fill} />
        {snow ? (
          <g fill="none" stroke={P.snow} strokeLinecap="round" strokeWidth={fi.sw(3.2)}>
            <path d={`M${f2(30 - w2 + 4)} 82.4 Q30 76.4 ${f2(30 + w2 - 4)} 82.4`} />
            <path d={`M${f2(30 - w1 + 3)} ${f2(mid + 6.6)} Q30 ${f2(mid + 0.6)} ${f2(30 + w1 - 3)} ${f2(mid + 6.6)}`} />
            <path d="M27 10 L30 5 L33 10" />
          </g>
        ) : null}
        {showLine ? (
          <g fill="none" stroke={INK} strokeWidth={fi.sw(1.5)} strokeLinejoin="round">
            <path d={t2} />
            <path d={t1} />
          </g>
        ) : null}
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ potted tree */

export interface PottedTreeProps extends PropSvgProps {
  ref?: Ref<TreeHandle>;
  onDanceEnd?: () => void;
}

const POT_TIERS = [
  { d: 'M60 16 L83 56 Q60 50 37 56 Z', half: 'M60 16 L83 56 Q71.5 53 60 53 Z', origin: '60px 53px' },
  { d: 'M60 34 L93 88 Q60 80 27 88 Z', half: 'M60 34 L93 88 Q76.5 84 60 84 Z', origin: '60px 84px' },
  { d: 'M60 58 L102 118 L18 118 Z', half: 'M60 58 L102 118 L60 118 Z', origin: '60px 118px' },
];
const POT_ORN: Array<{ t: number; x: number; y: number; r: number; c: OrnColour }> = [
  { t: 0, x: 66, y: 44, r: 3.6, c: 'red' },
  { t: 1, x: 48, y: 74, r: 4.2, c: 'gold' },
  { t: 1, x: 76, y: 70, r: 3.8, c: 'snow' },
  { t: 2, x: 38, y: 108, r: 4.6, c: 'frost' },
  { t: 2, x: 64, y: 100, r: 4.4, c: 'red' },
  { t: 2, x: 88, y: 110, r: 4, c: 'gold' },
];

/** The Epilogue's small potted tree (spec 8.9). viewBox 0 0 120 172. Dances on its handle like the hero tree. */
export function PottedTree({ ref, onDanceEnd, ...p }: PottedTreeProps) {
  const fi = frameInfo(p, 120, 172, 120);
  const H = useHatch(p.standalone);
  const svgRef = useRef<SVGSVGElement>(null);
  useTreeMotion(svgRef, ref, onDanceEnd);
  const sw = fi.sw;
  const mini = fi.mini;
  return (
    <PropFrame name="tree" vb={[120, 172]} def={120} rootRef={svgRef} mods="np-tree--potted" {...p}>
      {p.standalone ? <defs>{H.defs()}</defs> : null}
      <ContactShadow cx={60} cy={166} rx={34} ry={3.6} />
      <g className="np-tree__sway" style={{ transformOrigin: '60px 166px', transformBox: 'view-box' }}>
        <rect x={56} y={114} width={8} height={12} fill={P.walnut} stroke={INK} strokeWidth={sw(1.6)} />
        {[2, 1, 0].map((ti) => {
          const t = POT_TIERS[ti];
          return (
            <g key={ti} className={`np-tree__tier np-tree__tier--${ti + 1}`} style={{ transformOrigin: t.origin, transformBox: 'view-box' }}>
              <g transform={fi.mis}>
                <path d={t.d} fill={P.forest} />
                {!mini ? <path d={t.half} fill={H.url('pine')} /> : null}
              </g>
              <path d={t.d} fill="none" stroke={INK} strokeWidth={sw(2.2)} strokeLinejoin="round" />
              {ti === 2 && !mini ? <Garland c={[34, 100, 50, 110, 76, 110, 92, 98]} sw={(n) => sw(n * 0.6)} mini={mini} /> : null}
              {POT_ORN.filter((o) => o.t === ti).map((o) => (
                <Ornament key={`${o.x}-${o.y}`} x={o.x} y={o.y} r={o.r} c={o.c} fi={fi} H={H} sw={(n) => sw(n * 0.7)} />
              ))}
              {ti === 0 ? (
                <g transform="translate(60 14) scale(0.3) translate(-165 -36)">
                  <path d={STAR} fill={P.gold} stroke={INK} strokeWidth={sw(2.2) / 0.3} strokeLinejoin="round" />
                </g>
              ) : null}
            </g>
          );
        })}
        {/* pot: red enamel with a gold rim band */}
        <g className="np-tree__pot">
          <g transform={fi.mis}>
            <path d="M33 128 H87 L80 164 H40 Z" fill={P.red} />
            <path d="M70 128 H87 L80 164 H66 Z" fill={P.burgundy} opacity={0.85} />
            <path d="M28 120 H92 V131 H28 Z" fill={P.gold} />
            <path d="M28 120 H92 V123.6 H28 Z" fill={P.goldHi} />
            <path d="M76 120 H92 V131 H76 Z" fill={P.goldLo} opacity={0.7} />
          </g>
          <g fill="none" stroke={INK} strokeLinejoin="round">
            <path d="M33 131 L40 164 H80 L87 131" strokeWidth={sw(2.4)} />
            <path d="M28 120 H92 V131 H28 Z" strokeWidth={sw(2.2)} />
          </g>
          {!mini ? <path d="M40 136 L44 158" stroke={P.brick} strokeWidth={sw(2.4)} strokeLinecap="round" /> : null}
        </g>
      </g>
    </PropFrame>
  );
}
