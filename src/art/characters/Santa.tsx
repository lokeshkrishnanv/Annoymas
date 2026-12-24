import { memo, useRef, type CSSProperties, type ReactNode } from 'react';
import { useSvgId } from '../svgId';
import {
  BRICK,
  BURGUNDY,
  CHEEK,
  FOREST,
  GOLD,
  GOLD_HI,
  GOLD_LO,
  ICE,
  INK,
  RED,
  SANTA_SHADE,
  SANTA_SKIN,
  SNOW,
  SPRUCE,
  UMBER,
  VELVET_LO,
  WALNUT,
} from './palette';
import { Fur, Hatch, cx, inkScale, misregTransform, useMotionGate } from './ink';

/*
 * Santa (S. Claus), spec 5.4: a weary, warm bureaucrat in round brass spectacles who never shouts and never hops.
 * Head construction from design-postcard/cast.html in Press inks (viewBox 20 6 150 156).
 */

export const SANTA_EXPRESSIONS = ['weary', 'hoho', 'stern', 'reading', 'surprised', 'asleep', 'warm'] as const;
export type SantaExpression = (typeof SANTA_EXPRESSIONS)[number];

export interface SantaLook {
  x: number;
  y: number;
}

interface CommonProps {
  /** Rendered height in px. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. Without it the drawing is decorative (aria-hidden). */
  title?: string;
}

/* ------------------------------------------------------------------ head geometry */

const H = {
  hat: 'M40 64 C40 30 70 14 100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C130 66 128 64 124 62 Z',
  hatLine: 'M40 64 C40 30 70 14 100 20 C122 24 136 40 138 58 C146 54 154 64 152 80',
  hatShade: 'M100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C128 52 118 36 100 20 Z',
  band: 'M38 58 C60 50 100 50 124 58 L124 72 C100 64 60 64 38 72 Z',
  faceShade: 'M108 70 C112 84 110 98 100 104 L110 80 Z',
  /** Face outline drawn only where it shows, between the fur band and the beard. */
  faceArc: 'M49.3 84 A31 27 0 0 1 110.7 84',
  beard: 'M44 84 C40 116 54 146 80 156 C106 146 120 116 116 84 C110 98 98 104 80 104 C62 104 50 98 44 84 Z',
  beardLine: 'M44 84 C40 116 54 146 80 156 C106 146 120 116 116 84',
  beardShade: 'M116 84 C120 116 106 146 80 156 C96 140 106 118 106 96 Z',
  locks: 'M52 120 q6 8 4 16 M66 128 q4 10 2 18 M94 128 q-4 10 -2 18 M108 120 q-6 8 -4 16',
  moustache: 'M80 98 C70 90 56 92 48 102 C60 104 70 104 80 100 Z M80 98 C90 90 104 92 112 102 C100 104 90 104 80 100 Z',
  noseDab: 'M76 88 q2 -2 4 -1',
  pompomShade: 'M157.5 80.5 A9 9 0 0 1 144 91 A7 7 0 0 0 157.5 80.5 Z',
} as const;

type EyeStyle = 'lids' | 'arcs' | 'down' | 'round' | 'closed';

interface SantaExprDef {
  brows: [string, string];
  eyes: EyeStyle;
  mouth: { d: string; open?: boolean; w?: number } | { o: true };
  specY?: number;
  tilt?: number;
  askew?: boolean;
  cheekY?: number;
  glint?: boolean;
  zzz?: boolean;
}

const WEARY_BROWS: [string, string] = ['M56 64 Q66 60 76 64', 'M84 64 Q94 60 104 64'];
const WEARY_MOUTH = { d: 'M72 106 Q80 102 88 106', w: 2 };

const EXPR: Record<SantaExpression, SantaExprDef> = {
  weary: { brows: WEARY_BROWS, eyes: 'lids', mouth: WEARY_MOUTH },
  hoho: { brows: ['M56 60 Q66 54 76 60', 'M84 60 Q94 54 104 60'], eyes: 'arcs', mouth: { d: 'M70 104 Q80 118 90 104 Z', open: true } },
  stern: { brows: ['M56 62 L76 68', 'M104 62 L84 68'], eyes: 'lids', mouth: { d: 'M72 106 L88 106', w: 2.2 } },
  reading: { brows: WEARY_BROWS, eyes: 'down', mouth: WEARY_MOUTH, specY: 84 },
  surprised: { brows: ['M56 57 Q66 51 76 57', 'M84 57 Q94 51 104 57'], eyes: 'round', mouth: { o: true } },
  asleep: { brows: ['M56 66 Q66 63 76 66', 'M84 66 Q94 63 104 66'], eyes: 'closed', mouth: { d: 'M74 106 Q80 104 86 106', w: 1.8 }, tilt: 6, askew: true, zzz: true },
  warm: { brows: ['M56 62 Q66 57 76 62', 'M84 62 Q94 57 104 62'], eyes: 'arcs', mouth: { d: 'M72 104 Q80 111 88 104', w: 2 }, cheekY: 88, glint: true },
};

interface HeadCtx {
  k: number;
  misreg?: string;
  hatch: string;
  ice: string;
  fur: string;
  /** Portrait eyes: snow almonds under the lids so a following gaze reads. */
  sclera?: boolean;
  /** Travel for the following pupils, in units. */
  lookRange?: [number, number];
}

function Pupil({ x, y, r, c }: { x: number; y: number; r: number; c: HeadCtx }) {
  const [tx, ty] = c.lookRange ?? [0, 0];
  const style: CSSProperties | undefined = c.lookRange
    ? { transform: `translate(calc(var(--np-lx, 0) * ${tx}px), calc(var(--np-ly, 0) * ${ty}px))` }
    : undefined;
  return <circle cx={x} cy={y} r={r} fill={INK} stroke="none" style={style} />;
}

function eyes(e: SantaExprDef, c: HeadCtx): { fills: ReactNode; lines: ReactNode } {
  const w = (n: number) => n * c.k;
  switch (e.eyes) {
    case 'lids':
      return {
        fills: c.sclera ? <path d="M61.5 75 L74.5 75 Q68 84.5 61.5 75 Z M85.5 75 L98.5 75 Q92 84.5 85.5 75 Z" fill={SNOW} /> : null,
        lines: (
          <>
            {c.sclera ? <path d="M61.5 75 Q68 84.5 74.5 75 M85.5 75 Q92 84.5 98.5 75" strokeWidth={w(1.1)} /> : null}
            <Pupil x={68} y={78} r={2.4} c={c} />
            <Pupil x={92} y={78} r={2.4} c={c} />
            <path d="M62 75 L74 75 M86 75 L98 75" strokeWidth={w(2.2)} />
          </>
        ),
      };
    case 'arcs':
      return { fills: null, lines: <path d="M62 76 Q68 70 74 76 M86 76 Q92 70 98 76" strokeWidth={w(2.2)} /> };
    case 'down':
      return { fills: null, lines: <path d="M62 80 Q68 83 74 80 M86 80 Q92 83 98 80" strokeWidth={w(2.2)} /> };
    case 'closed':
      return { fills: null, lines: <path d="M62 78 Q68 82 74 78 M86 78 Q92 82 98 78" strokeWidth={w(2.2)} /> };
    case 'round':
      return {
        fills: (
          <>
            <circle cx={68} cy={77} r={4} fill={SNOW} />
            <circle cx={92} cy={77} r={4} fill={SNOW} />
          </>
        ),
        lines: (
          <>
            <circle cx={68} cy={77} r={4} strokeWidth={w(1.4)} />
            <circle cx={92} cy={77} r={4} strokeWidth={w(1.4)} />
            <Pupil x={68} y={77} r={1.6} c={c} />
            <Pupil x={92} y={77} r={1.6} c={c} />
          </>
        ),
      };
  }
}

/** Santa's head in its own coordinates (viewBox 20 6 150 156): cut silhouette, fill plate, ink plate. */
function santaHead(expr: SantaExpression, c: HeadCtx) {
  const e = EXPR[expr];
  const w = (n: number) => n * c.k;
  const ey = eyes(e, c);
  const specY = e.specY ?? (e.askew ? 80 : 77);
  const cheekY = e.cheekY ?? 90;
  const mouth = e.mouth;
  const specs = (
    <g transform={e.askew ? `rotate(9 80 ${specY})` : undefined} stroke={GOLD_LO}>
      <circle cx={68} cy={specY} r={8} strokeWidth={w(1.8)} />
      <circle cx={92} cy={specY} r={8} strokeWidth={w(1.8)} />
      <path d={`M76 ${specY} L84 ${specY}`} strokeWidth={w(1.6)} />
      {e.glint ? <path d={`M63 ${specY - 4} q3 -2.4 6.5 -1.6 M87 ${specY - 4} q3 -2.4 6.5 -1.6`} stroke={GOLD_HI} strokeWidth={w(1.5)} /> : null}
    </g>
  );
  const cut = (
    <>
      <path d={H.hat} />
      <path d={H.band} />
      <ellipse cx={80} cy={80} rx={31} ry={27} />
      <path d={H.beard} />
      <circle cx={150} cy={84} r={9} />
      {e.zzz ? (
        <>
          <ZZ x={124} y={44} s={17} k={c.k} cut />
          <ZZ x={136} y={31} s={12} k={c.k} cut />
        </>
      ) : null}
    </>
  );
  const fills = (
    <>
      <path d={H.hat} fill={RED} />
      <path d={H.hatShade} fill={BURGUNDY} />
      <path d={H.hatShade} fill={`url(#${c.hatch})`} opacity={0.55} />
      <ellipse cx={80} cy={80} rx={31} ry={27} fill={SANTA_SKIN} />
      <path d={H.faceShade} fill={SANTA_SHADE} />
      <ellipse cx={62} cy={cheekY} rx={8} ry={5} fill={CHEEK} />
      <ellipse cx={98} cy={cheekY} rx={8} ry={5} fill={CHEEK} />
      {ey.fills}
      <path d={H.beard} fill={SNOW} />
      <path d={H.beardShade} fill={`url(#${c.ice})`} />
      {'o' in mouth ? <ellipse cx={80} cy={108} rx={3} ry={4} fill={VELVET_LO} /> : mouth.open ? <path d={mouth.d} fill={VELVET_LO} /> : null}
      <path d={H.moustache} fill={SNOW} />
      <circle cx={80} cy={91} r={7.5} fill={CHEEK} />
      <path d={H.band} fill={SNOW} />
      <path d={H.band} fill={`url(#${c.fur})`} />
      <circle cx={150} cy={84} r={9} fill={SNOW} />
      <path d={H.pompomShade} fill={`url(#${c.ice})`} />
    </>
  );
  const lines = (
    <>
      <path d={H.hatLine} strokeWidth={w(2.4)} />
      <path d={H.faceArc} strokeWidth={w(2.2)} />
      <path d={H.beardLine} strokeWidth={w(2.2)} />
      <path d={H.locks} strokeWidth={w(1.2)} />
      {'o' in mouth ? <ellipse cx={80} cy={108} rx={3} ry={4} strokeWidth={w(1.6)} /> : <path d={mouth.d} strokeWidth={w(mouth.open ? 1.8 : (mouth.w ?? 2))} />}
      <path d={H.moustache} strokeWidth={w(1.8)} />
      <circle cx={80} cy={91} r={7.5} strokeWidth={w(1.8)} />
      <path d={H.noseDab} stroke={SNOW} strokeWidth={w(1.6)} />
      {ey.lines}
      {specs}
      <path d={e.brows[0]} stroke={SNOW} strokeWidth={w(1) + 4} />
      <path d={e.brows[1]} stroke={SNOW} strokeWidth={w(1) + 4} />
      <path d={e.brows[0]} strokeWidth={w(1)} />
      <path d={e.brows[1]} strokeWidth={w(1)} />
      <path d={H.band} strokeWidth={w(2)} />
      <circle cx={150} cy={84} r={9} strokeWidth={w(2)} />
      {e.zzz ? (
        <>
          <ZZ x={124} y={44} s={17} k={c.k} />
          <ZZ x={136} y={31} s={12} k={c.k} />
        </>
      ) : null}
    </>
  );
  return { cut, fills, lines, tilt: e.tilt ?? 0 };
}

function ZZ({ x, y, s, k, cut }: { x: number; y: number; s: number; k: number; cut?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={s}
      style={{ fontFamily: 'var(--font-hand)', fontWeight: 700 }}
      fill={cut ? SNOW : INK}
      stroke={cut ? SNOW : 'none'}
      strokeWidth={cut ? 7 * k : undefined}
      strokeLinejoin="round"
    >
      Z
    </text>
  );
}

/* ------------------------------------------------------------------ shared plumbing */

function useCtx(size: number, vbH: number, uid: string, extra?: Partial<HeadCtx>): HeadCtx & { cutW: number } {
  const k = inkScale(size / vbH);
  return {
    k,
    misreg: misregTransform(size, k),
    hatch: `${uid}h`,
    ice: `${uid}i`,
    fur: `${uid}f`,
    cutW: 7 * k,
    ...extra,
  };
}

function Defs({ c }: { c: HeadCtx }) {
  return (
    <defs>
      <Hatch id={c.hatch} pitch={3.2 * c.k} width={0.9 * c.k} angle={38} />
      <Hatch id={c.ice} pitch={4.2 * c.k} width={1.1 * c.k} angle={-35} color={ICE} />
      <Fur id={c.fur} k={c.k} />
    </defs>
  );
}

function Plates({ c, fills, lines }: { c: HeadCtx; fills: ReactNode; lines: ReactNode }) {
  return (
    <>
      <g transform={c.misreg}>{fills}</g>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        {lines}
      </g>
    </>
  );
}

function Cut({ w, children }: { w: number; children: ReactNode }) {
  return (
    <g fill={SNOW} stroke={SNOW} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
      {children}
    </g>
  );
}

function rootA11y(title?: string) {
  return title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
}

/* ------------------------------------------------------------------ SantaHead */

export interface SantaHeadProps extends CommonProps {
  /** Default 'weary'. */
  expression?: SantaExpression;
}

const HEAD_VB = [20, 6, 150, 156] as const;

function SantaHeadImpl({ expression = 'weary', size = 140, className, style, title }: SantaHeadProps) {
  const uid = useSvgId('np-santa-');
  const c = useCtx(size, HEAD_VB[3], uid);
  const h = santaHead(expression, c);
  const t = h.tilt ? `rotate(${h.tilt} 80 90)` : undefined;
  return (
    <svg
      className={cx('np-char', 'np-santa', className)}
      viewBox={HEAD_VB.join(' ')}
      width={(size * HEAD_VB[2]) / HEAD_VB[3]}
      height={size}
      overflow="visible"
      focusable="false"
      style={style}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <Defs c={c} />
      <g transform={t}>
        <Cut w={c.cutW}>{h.cut}</Cut>
        <Plates c={c} fills={h.fills} lines={h.lines} />
      </g>
    </svg>
  );
}

/** Santa's head (spec 5.4 expressions). */
export const SantaHead = memo(SantaHeadImpl);

/* ------------------------------------------------------------------ shoulders (bust, portrait) */

/** Red suit shoulders under the beard, in head coordinates; the beard is drawn over them. */
function shoulders(c: HeadCtx, y0 = 118) {
  const w = (n: number) => n * c.k;
  const suit = `M6 ${y0 + 92} C6 ${y0 + 34} 34 ${y0 + 6} 80 ${y0 + 6} C126 ${y0 + 6} 154 ${y0 + 34} 154 ${y0 + 92} Z`;
  const shade = `M128 ${y0 + 16} C146 ${y0 + 30} 154 ${y0 + 56} 154 ${y0 + 92} L134 ${y0 + 92} C134 ${y0 + 60} 132 ${y0 + 36} 128 ${y0 + 16} Z`;
  const placket = `M72 ${y0 + 20} L88 ${y0 + 20} L88 ${y0 + 92} L72 ${y0 + 92} Z`;
  return {
    cut: <path d={suit} />,
    fills: (
      <>
        <path d={suit} fill={RED} />
        <path d={shade} fill={BURGUNDY} />
        <path d={placket} fill={SNOW} />
        <path d={placket} fill={`url(#${c.ice})`} opacity={0.7} />
      </>
    ),
    lines: (
      <>
        <path d={`M6 ${y0 + 92} C6 ${y0 + 34} 34 ${y0 + 6} 80 ${y0 + 6} C126 ${y0 + 6} 154 ${y0 + 34} 154 ${y0 + 92}`} strokeWidth={w(2.4)} />
        <path d={`M72 ${y0 + 20} L72 ${y0 + 92} M88 ${y0 + 20} L88 ${y0 + 92}`} strokeWidth={w(1.6)} />
        <circle cx={80} cy={y0 + 60} r={2.4} fill={INK} stroke="none" />
        <circle cx={80} cy={y0 + 78} r={2.4} fill={INK} stroke="none" />
      </>
    ),
  };
}

/** Brass magnifying glass held up in a mitten (reading, the Office loader). */
function Magnifier({ c, at }: { c: HeadCtx; at: [number, number] }) {
  const w = (n: number) => n * c.k;
  const [x, y] = at;
  return (
    <g stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x + 12} ${y + 14} L${x + 26} ${y + 34}`} strokeWidth={w(2.4) + 7} />
      <path d={`M${x + 12} ${y + 14} L${x + 26} ${y + 34}`} stroke={WALNUT} strokeWidth={7} />
      <circle cx={x} cy={y} r={15} fill={ICE} fillOpacity={0.3} stroke={GOLD} strokeWidth={5} />
      <circle cx={x} cy={y} r={17.5} fill="none" strokeWidth={w(1.4)} />
      <circle cx={x} cy={y} r={12.5} fill="none" strokeWidth={w(1.2)} />
      <ellipse cx={x - 5} cy={y - 5} rx={4} ry={2} transform={`rotate(-40 ${x - 5} ${y - 5})`} fill={SNOW} fillOpacity={0.55} stroke="none" />
      <circle cx={x + 26} cy={y + 37} r={9} fill={SANTA_SKIN} strokeWidth={w(2)} />
      <path d={`M${x + 20} ${y + 34} q3 -3 7 -2`} fill="none" strokeWidth={w(1.2)} />
    </g>
  );
}

/* ------------------------------------------------------------------ SantaBust (porthole) */

export interface SantaBustProps extends CommonProps {
  expression?: SantaExpression;
  /** Brass porthole bezel with rivets and glass (Chimney Drop). Default true. */
  porthole?: boolean;
  /** Holds a magnifying glass (the Office loader, with 'reading'). */
  magnifier?: boolean;
}

function SantaBustImpl({ expression = 'weary', porthole = true, magnifier = false, size = 160, className, style, title }: SantaBustProps) {
  const uid = useSvgId('np-santab-');
  const vb = porthole ? ([0, 0, 200, 200] as const) : ([0, 6, 200, 214] as const);
  const c = useCtx(size, vb[3], uid);
  const h = santaHead(expression, c);
  const sh = shoulders(c);
  const w = (n: number) => n * c.k;
  /* head coordinates mapped into the bust frame */
  const place = porthole ? 'translate(100 92) scale(0.86) translate(-82 -84)' : 'translate(100 92) scale(1) translate(-82 -84)';
  const tilt = h.tilt ? `rotate(${h.tilt} 80 90)` : undefined;
  const figure = (
    <g transform={place}>
      <Cut w={c.cutW}>
        {sh.cut}
        <g transform={tilt}>{h.cut}</g>
      </Cut>
      <Plates c={c} fills={sh.fills} lines={sh.lines} />
      <g transform={tilt}>
        <Plates c={c} fills={h.fills} lines={h.lines} />
      </g>
      {magnifier ? <Magnifier c={c} at={[104, 112]} /> : null}
    </g>
  );
  return (
    <svg
      className={cx('np-char', 'np-santa', className)}
      viewBox={vb.join(' ')}
      width={(size * vb[2]) / vb[3]}
      height={size}
      overflow={porthole ? undefined : 'visible'}
      focusable="false"
      style={style}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <Defs c={c} />
      {porthole ? (
        <>
          <defs>
            <clipPath id={`${uid}p`}>
              <circle cx={100} cy={100} r={84} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}p)`}>
            <rect x={0} y={0} width={200} height={200} fill={WALNUT} />
            <path d="M16 70 H184 M16 130 H184" stroke={UMBER} strokeWidth={w(1.4)} />
            <g fill={GOLD_HI} stroke="none">
              <ellipse cx={100} cy={96} rx={70} ry={64} opacity={0.08} />
              <ellipse cx={100} cy={96} rx={50} ry={46} opacity={0.08} />
            </g>
            {figure}
            <rect x={0} y={0} width={200} height={200} fill={ICE} opacity={0.22} />
            <ellipse cx={62} cy={52} rx={20} ry={8} transform="rotate(-38 62 52)" fill={SNOW} opacity={0.55} />
          </g>
          <path
            d="M100 2 A98 98 0 1 1 99.99 2 Z M100 16 A84 84 0 1 0 100.01 16 Z"
            fill={GOLD}
            fillRule="evenodd"
            stroke={INK}
            strokeWidth={w(2.4)}
          />
          <path d="M30.7 30.7 A98 98 0 0 1 169.3 30.7 A84 84 0 0 0 30.7 30.7 Z" fill={GOLD_HI} />
          <path d="M169.3 169.3 A98 98 0 0 1 30.7 169.3 A84 84 0 0 0 169.3 169.3 Z" fill={GOLD_LO} />
          <circle cx={100} cy={100} r={98} fill="none" stroke={INK} strokeWidth={w(2.4)} />
          <circle cx={100} cy={100} r={84} fill="none" stroke={INK} strokeWidth={w(2.4)} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            const x = 100 + Math.cos(a) * 91;
            const y = 100 + Math.sin(a) * 91;
            return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={3.2} fill={GOLD_HI} stroke={INK} strokeWidth={w(1.4)} />;
          })}
        </>
      ) : (
        figure
      )}
    </svg>
  );
}

/** Santa's head and shoulders, by default seen through a brass porthole (Chimney Drop). */
export const SantaBust = memo(SantaBustImpl);

/* ------------------------------------------------------------------ SantaPortrait */

export interface SantaPortraitProps extends CommonProps {
  expression?: Extract<SantaExpression, 'weary' | 'stern'>;
  /** Pupils follow this, each axis -1..1. Also drivable via CSS vars --np-lx / --np-ly. */
  look?: SantaLook;
  /** Engraved brass plate under the painting. Default "S. Claus". Pass null to omit. */
  plate?: string | null;
}

function SantaPortraitImpl({ expression = 'weary', look, plate = 'S. Claus', size = 260, className, style, title }: SantaPortraitProps) {
  const uid = useSvgId('np-santap-');
  const vb = [0, -34, 200, 290] as const;
  const c = useCtx(size, vb[3], uid, { sclera: true, lookRange: [2.6, 1.6] });
  const h = santaHead(expression, c);
  const sh = shoulders(c, 116);
  const w = (n: number) => n * c.k;
  const lx = look ? Math.max(-1, Math.min(1, look.x)) : undefined;
  const ly = look ? Math.max(-1, Math.min(1, look.y)) : undefined;
  const rootStyle = {
    ...(lx !== undefined ? { '--np-lx': lx.toFixed(3), '--np-ly': (ly ?? 0).toFixed(3) } : null),
    ...style,
  } as CSSProperties;
  return (
    <svg
      className={cx('np-char', 'np-santa', className)}
      viewBox={vb.join(' ')}
      width={(size * vb[2]) / vb[3]}
      height={size}
      focusable="false"
      style={rootStyle}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <Defs c={c} />
      <defs>
        <clipPath id={`${uid}o`}>
          <rect x={22} y={22} width={156} height={190} />
        </clipPath>
      </defs>
      {/* nail and picture wire */}
      <path d="M40 8 L100 -22 L160 8" fill="none" stroke={INK} strokeWidth={w(1.6)} />
      <circle cx={100} cy={-24} r={4.5} fill={GOLD} stroke={INK} strokeWidth={w(1.6)} />
      {/* painting */}
      <g clipPath={`url(#${uid}o)`}>
        <rect x={22} y={22} width={156} height={190} fill={FOREST} />
        <path d="M22 168 C60 150 140 150 178 168 V212 H22 Z" fill={SPRUCE} opacity={0.35} />
        <g fill={GOLD_HI} stroke="none">
          <ellipse cx={100} cy={96} rx={66} ry={70} opacity={0.07} />
          <ellipse cx={100} cy={92} rx={46} ry={50} opacity={0.07} />
        </g>
        <g transform="translate(100 104) scale(0.9) translate(-80 -90)">
          <Plates c={c} fills={sh.fills} lines={sh.lines} />
          <Plates c={c} fills={h.fills} lines={h.lines} />
        </g>
      </g>
      {/* gilt frame: flat gold, top-left bevel lit, bottom-right in shadow, mitred corners */}
      <path d="M4 4 H196 V230 H4 Z M22 22 V212 H178 V22 Z" fill={GOLD} fillRule="evenodd" />
      <path d="M4 4 H196 L178 22 H22 V212 L4 230 Z" fill={GOLD_HI} opacity={0.9} />
      <path d="M196 230 H4 L22 212 H178 V22 L196 4 Z" fill={GOLD_LO} />
      <path d="M12 12 H188 V222 H12 Z" fill="none" stroke={UMBER} strokeWidth={w(1)} opacity={0.6} />
      <g fill="none" stroke={INK} strokeWidth={w(2.4)} strokeLinejoin="round">
        <rect x={4} y={4} width={192} height={226} />
        <rect x={22} y={22} width={156} height={190} />
      </g>
      <path d="M4 4 L22 22 M196 4 L178 22 M196 230 L178 212 M4 230 L22 212" stroke={INK} strokeWidth={w(1.4)} />
      {plate ? (
        <g>
          <rect x={64} y={234} width={72} height={18} fill={GOLD} stroke={INK} strokeWidth={w(1.6)} />
          <path d="M66 236 H134" stroke={GOLD_HI} strokeWidth={w(1.2)} />
          <circle cx={69} cy={243} r={1.6} fill={GOLD_LO} />
          <circle cx={131} cy={243} r={1.6} fill={GOLD_LO} />
          <text
            x={100}
            y={247.5}
            textAnchor="middle"
            fontSize={11}
            fill={UMBER}
            style={{ fontFamily: 'var(--font-fell-sc)', letterSpacing: '0.06em' }}
          >
            {plate}
          </text>
        </g>
      ) : null}
    </svg>
  );
}

/** The Office wall portrait. Its pupils follow `look` (spec 8.5). */
export const SantaPortrait = memo(SantaPortraitImpl);

/* ------------------------------------------------------------------ SantaCameo */

export interface SantaCameoProps extends CommonProps {
  /** 'brass': brass oval, burgundy ground, coloured profile (letters). 'ink': one-colour line cut in currentColor (the NO. stamp). */
  variant?: 'brass' | 'ink';
}

/* Profile facing right, in the cameo's 0 0 120 150 box. */
const CAMEO = {
  hat: 'M36 56 C32 34 46 18 66 17 C80 16 90 26 92 40 C78 40 52 46 36 56 Z',
  tip: 'M44 28 C30 25 19 33 16 48 L24 51 C26 41 32 36 44 37 Z',
  band: 'M33 58 C46 48 72 40 92 40 L95 51 C74 51 50 58 36 69 Z',
  head: 'M36 66 C38 58 56 52 76 51 C86 50 92 54 93 60 C94 63 93 64 94 66 L97 73 C97 76 93 77 92 78 L54 90 C42 88 34 78 36 66 Z',
  beard: 'M50 74 C44 82 44 96 50 108 C56 120 66 130 76 134 C78 126 84 118 92 112 C98 108 100 100 96 92 C94 86 90 82 86 82 C80 86 66 84 58 76 Z',
  beardLine: 'M50 74 C44 82 44 96 50 108 C56 120 66 130 76 134 C78 126 84 118 92 112 C98 108 100 100 96 92 C94 86 90 82 86 82',
  locks: 'M58 98 q4 8 3 14 M70 104 q3 9 2 16 M84 100 q-2 6 -1 10',
  moustache: 'M86 80 C92 78 100 80 104 86 C98 88 92 88 86 86 Z',
  nose: 'M92 64 C98 63 102 68 100 73 C98 76 93 76 91 73 Z',
  ear: 'M55 68 C50 66 48 72 51 76 C53 79 57 78 58 75',
  lens: 'M84 58 m-6 0 a6 6.5 0 1 0 12 0 a6 6.5 0 1 0 -12 0',
  temple: 'M78 58 L58 64',
  brow: 'M79 52 Q85 50 90 52',
  eye: 'M81 59 Q84 61 87 59',
  coat: 'M30 150 C30 132 40 122 54 118 C64 128 72 134 78 136 C86 124 96 120 104 122 C110 130 112 140 112 150 Z',
} as const;

function SantaCameoImpl({ variant = 'brass', size = 96, className, style, title }: SantaCameoProps) {
  const uid = useSvgId('np-cameo-');
  const vb = [0, 0, 120, 150] as const;
  const k = inkScale(size / vb[3]);
  const w = (n: number) => n * k;
  const misreg = misregTransform(size, k);
  const oval = 'M60 4 A56 71 0 1 1 59.99 4 Z';
  const inner = 'M60 13 A47 62 0 1 1 59.99 13 Z';
  if (variant === 'ink') {
    return (
      <svg
        className={cx('np-char', 'np-santa', className)}
        viewBox={vb.join(' ')}
        width={(size * vb[2]) / vb[3]}
        height={size}
        focusable="false"
        style={style}
        {...rootA11y(title)}
      >
        {title ? <title>{title}</title> : null}
        <defs>
          <clipPath id={`${uid}o`}>
            <path d={inner} />
          </clipPath>
        </defs>
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d={oval} strokeWidth={w(3)} />
          <path d={inner} strokeWidth={w(1.6)} />
          <g clipPath={`url(#${uid}o)`}>
            <path d={CAMEO.coat} fill="currentColor" stroke="none" />
            <path d={CAMEO.hat} fill="currentColor" stroke="none" />
            <path d={CAMEO.tip} fill="currentColor" stroke="none" />
            <circle cx={19} cy={56} r={6.5} strokeWidth={w(1.8)} />
            <path d={CAMEO.band} strokeWidth={w(1.8)} />
            <path d={CAMEO.head} strokeWidth={w(1.8)} />
            <path d={CAMEO.beardLine} strokeWidth={w(1.8)} />
            <path d={CAMEO.locks} strokeWidth={w(1.1)} />
            <path d={CAMEO.moustache} strokeWidth={w(1.6)} />
            <path d={CAMEO.nose} strokeWidth={w(1.6)} />
            <path d={CAMEO.ear} strokeWidth={w(1.3)} />
            <path d={CAMEO.lens} strokeWidth={w(1.3)} />
            <path d={CAMEO.temple} strokeWidth={w(1.2)} />
            <path d={CAMEO.brow} strokeWidth={w(2)} />
            <path d={CAMEO.eye} strokeWidth={w(1.3)} />
          </g>
        </g>
      </svg>
    );
  }
  return (
    <svg
      className={cx('np-char', 'np-santa', className)}
      viewBox={vb.join(' ')}
      width={(size * vb[2]) / vb[3]}
      height={size}
      focusable="false"
      style={style}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={`${uid}o`}>
          <path d={inner} />
        </clipPath>
        <Hatch id={`${uid}i`} pitch={4.2 * k} width={1.1 * k} angle={-35} color={ICE} />
        <Fur id={`${uid}f`} k={k} />
      </defs>
      <path d={oval} fill={GOLD} />
      <path d="M20.4 23.8 A56 71 0 0 1 99.6 23.8 A47 62 0 0 0 20.4 23.8 Z" fill={GOLD_HI} />
      <path d="M99.6 126.2 A56 71 0 0 1 20.4 126.2 A47 62 0 0 0 99.6 126.2 Z" fill={GOLD_LO} />
      <g clipPath={`url(#${uid}o)`}>
        <rect width={120} height={150} fill={BURGUNDY} />
        <g transform={misreg}>
          <path d={CAMEO.coat} fill={RED} />
          <path d="M54 118 C64 128 72 134 78 136 C74 140 66 146 60 150 L48 150 C50 138 52 126 54 118 Z" fill={SNOW} />
          <path d={CAMEO.hat} fill={RED} />
          <path d={CAMEO.tip} fill={BURGUNDY} />
          <path d={CAMEO.head} fill={SANTA_SKIN} />
          <path d={CAMEO.beard} fill={SNOW} />
          <path d="M50 74 C44 82 44 96 50 108 C56 120 66 130 76 134 C66 120 56 104 56 84 Z" fill={`url(#${uid}i)`} />
          <path d={CAMEO.moustache} fill={SNOW} />
          <path d={CAMEO.nose} fill={CHEEK} />
          <path d={CAMEO.band} fill={SNOW} />
          <path d={CAMEO.band} fill={`url(#${uid}f)`} />
          <circle cx={19} cy={56} r={6.5} fill={SNOW} />
        </g>
        <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
          <path d={CAMEO.coat} strokeWidth={w(2)} />
          <path d={CAMEO.hat} strokeWidth={w(2)} />
          <path d={CAMEO.tip} strokeWidth={w(2)} />
          <circle cx={19} cy={56} r={6.5} strokeWidth={w(1.8)} />
          <path d={CAMEO.head} strokeWidth={w(2)} />
          <path d={CAMEO.beardLine} strokeWidth={w(2)} />
          <path d={CAMEO.locks} strokeWidth={w(1.1)} />
          <path d={CAMEO.moustache} strokeWidth={w(1.6)} />
          <path d={CAMEO.nose} strokeWidth={w(1.6)} />
          <path d={CAMEO.ear} strokeWidth={w(1.3)} />
          <path d={CAMEO.band} strokeWidth={w(1.8)} />
          <path d={CAMEO.lens} stroke={GOLD_LO} strokeWidth={w(1.5)} />
          <path d={CAMEO.temple} stroke={GOLD_LO} strokeWidth={w(1.3)} />
          <path d={CAMEO.brow} stroke={SNOW} strokeWidth={w(1) + 3} />
          <path d={CAMEO.brow} strokeWidth={w(1)} />
          <path d={CAMEO.eye} strokeWidth={w(1.4)} />
        </g>
      </g>
      <path d={oval} fill="none" stroke={INK} strokeWidth={w(2.2)} />
      <path d={inner} fill="none" stroke={INK} strokeWidth={w(1.8)} />
    </svg>
  );
}

/** Santa's profile in a brass oval (letterheads); 'ink' for one-colour stamp impressions. */
export const SantaCameo = memo(SantaCameoImpl);

/* ------------------------------------------------------------------ SantaFigure */

export interface SantaFigureProps extends CommonProps {
  /** Default 'warm'. */
  expression?: SantaExpression;
  /** 'stand' (hands at his sides) or 'wave' (right mitten raised). Default 'stand'. */
  pose?: 'stand' | 'wave';
  /** Cocoa 18% contact shadow under the boots (spec 4.6). Default true. */
  shadow?: boolean;
  /** A slow nod on twos (never a hop, spec 5.4). Default false. */
  idle?: boolean;
}

const FIG = {
  coat: 'M26 124 C8 150 -6 210 -8 262 C-10 286 -4 300 4 306 L156 306 C164 300 170 286 168 262 C166 210 152 150 134 124 Z',
  coatLine: 'M26 124 C8 150 -6 210 -8 262 C-10 286 -4 300 4 306 M156 306 C164 300 170 286 168 262 C166 210 152 150 134 124',
  coatShade: 'M134 124 C152 150 166 210 168 262 C170 286 164 300 156 306 L136 306 C148 270 150 200 134 124 Z',
  belly: 'M18 236 C40 252 120 252 142 236',
  hem: 'M2 294 C40 302 120 302 158 294 L160 312 C120 320 40 320 0 312 Z',
  placket: 'M72 150 L88 150 L88 296 L72 296 Z',
  legL: 'M44 314 L44 352 L74 352 L74 314 Z',
  legR: 'M86 314 L86 352 L116 352 L116 314 Z',
  bootL: 'M40 350 L76 350 L76 380 L30 380 C20 380 16 372 22 366 C28 362 36 362 40 360 Z',
  bootR: 'M84 350 L120 350 L120 360 C124 362 132 362 138 366 C144 372 140 380 130 380 L84 380 Z',
  armL: 'M30 134 C14 160 6 196 8 232',
  armR: 'M130 134 C146 160 154 196 152 232',
  armWave: 'M130 134 C152 124 166 96 168 64',
} as const;

function SantaFigureImpl({ expression = 'warm', pose = 'stand', shadow = true, idle = false, size = 320, className, style, title }: SantaFigureProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const uid = useSvgId('np-santaf-');
  const vb = [-34, 0, 228, 400] as const;
  const c = useCtx(size, vb[3], uid);
  const h = santaHead(expression, c);
  const w = (n: number) => n * c.k;
  const motionOn = useMotionGate(rootRef, idle);
  const armR = pose === 'wave' ? FIG.armWave : FIG.armR;
  const handR: [number, number] = pose === 'wave' ? [168, 56] : [152, 240];
  const cuffR: [number, number] = pose === 'wave' ? [168, 70] : [152, 226];
  const sleeveCut = 22 + 5 * c.k + 7 * c.k;
  const arm = (d: string) => (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={22 + 5 * c.k} />
      <path d={d} stroke={RED} strokeWidth={22} />
    </g>
  );
  const cuff = ([x, y]: [number, number], rot: number) => (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - 15} y={y - 7} width={30} height={14} rx={7} fill={SNOW} stroke={INK} strokeWidth={w(2)} />
      <rect x={x - 15} y={y - 7} width={30} height={14} rx={7} fill={`url(#${c.ice})`} opacity={0.6} />
    </g>
  );
  const mitt = ([x, y]: [number, number]) => (
    <g>
      <circle cx={x} cy={y} r={11} fill={SANTA_SKIN} stroke={INK} strokeWidth={w(2)} />
      <path d={`M${x - 5} ${y - 2} q3 -3 6 0`} fill="none" stroke={INK} strokeWidth={w(1.2)} strokeLinecap="round" />
    </g>
  );
  return (
    <svg
      ref={rootRef}
      className={cx('np-char', 'np-santa', className)}
      viewBox={vb.join(' ')}
      width={(size * vb[2]) / vb[3]}
      height={size}
      overflow="visible"
      focusable="false"
      data-motion={motionOn ? 'on' : 'off'}
      style={style}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <Defs c={c} />
      {shadow ? <ellipse cx={80} cy={384} rx={92} ry={9} fill={INK} opacity={0.18} /> : null}
      <Cut w={c.cutW}>
        <path d={FIG.coat} />
        <path d={FIG.hem} />
        <path d={FIG.legL} />
        <path d={FIG.legR} />
        <path d={FIG.bootL} />
        <path d={FIG.bootR} />
        <path d={FIG.armL} fill="none" strokeWidth={sleeveCut} />
        <path d={armR} fill="none" strokeWidth={sleeveCut} />
        <circle cx={8} cy={240} r={11} />
        <circle cx={handR[0]} cy={handR[1]} r={11} />
        {h.cut}
      </Cut>
      <Plates
        c={c}
        fills={
          <>
            <path d={FIG.legL} fill={RED} />
            <path d={FIG.legR} fill={RED} />
            <path d="M104 314 L116 314 L116 352 L104 352 Z" fill={BURGUNDY} />
            <path d={FIG.bootL} fill={WALNUT} />
            <path d={FIG.bootR} fill={WALNUT} />
          </>
        }
        lines={
          <>
            <path d={FIG.legL} strokeWidth={w(2)} />
            <path d={FIG.legR} strokeWidth={w(2)} />
            <path d={FIG.bootL} strokeWidth={w(2.2)} />
            <path d={FIG.bootR} strokeWidth={w(2.2)} />
            <path d="M30 380 H76 M84 380 H130" strokeWidth={w(3)} />
          </>
        }
      />
      <Plates
        c={c}
        fills={
          <>
            <path d={FIG.coat} fill={RED} />
            <path d={FIG.coatShade} fill={BURGUNDY} />
            <path d="M-6 214 C-2 180 8 150 26 124 L40 124 C22 150 10 182 6 214 Z" fill={BRICK} opacity={0.55} />
            <path d={FIG.placket} fill={SNOW} />
            <path d={FIG.placket} fill={`url(#${c.ice})`} opacity={0.6} />
            <path d={FIG.hem} fill={SNOW} />
            <path d="M120 300 C138 300 150 298 158 294 L160 312 C150 316 136 318 120 318 Z" fill={`url(#${c.ice})`} />
            <rect x={-6} y={244} width={172} height={14} fill={INK} />
            <rect x={66} y={239} width={28} height={24} fill={GOLD} />
            <rect x={73} y={245} width={14} height={12} fill={INK} />
          </>
        }
        lines={
          <>
            <path d={FIG.coatLine} strokeWidth={w(2.6)} />
            <path d="M72 150 V244 M88 150 V244 M72 258 V296 M88 258 V296" strokeWidth={w(1.6)} />
            <path d={FIG.hem} strokeWidth={w(2)} />
            <rect x={-6} y={244} width={172} height={14} strokeWidth={w(1.6)} />
            <rect x={66} y={239} width={28} height={24} strokeWidth={w(2)} />
            <rect x={73} y={245} width={14} height={12} strokeWidth={w(1.4)} />
            <path d="M68 241 H92" stroke={GOLD_HI} strokeWidth={w(1.2)} />
          </>
        }
      />
      {arm(FIG.armL)}
      {arm(armR)}
      {cuff([8, 226], 4)}
      {cuff(cuffR, pose === 'wave' ? 8 : -4)}
      {mitt([8, 240])}
      {mitt(handR)}
      {pose === 'wave' ? <path d="M184 40 q6 6 6 14 M190 32 q9 9 9 22" fill="none" stroke={INK} strokeWidth={w(1.8)} strokeLinecap="round" /> : null}
      <g transform="translate(80 140)">
        <g className="np-santa-nod">
          <g transform="translate(-80 -140)">
            <g transform="translate(0 -4)">
              <Cut w={c.cutW}>{h.cut}</Cut>
              <g transform={h.tilt ? `rotate(${h.tilt} 80 90)` : undefined}>
                <Plates c={c} fills={h.fills} lines={h.lines} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Santa standing or waving: Advent door 12 and the Epilogue greeting. */
export const SantaFigure = memo(SantaFigureImpl);
