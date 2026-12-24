import { memo, useRef, type CSSProperties, type ReactNode } from 'react';
import { useSvgId } from '../svgId';
import { AGED, BURGUNDY, CHEEK, ELF_SKIN, GOLD, GOLD_HI, GOLD_LO, INK, IVORY, RED, SADDLE, SNOW, UMBER, WALNUT } from './palette';
import { Hatch, cx, inkScale, misregTransform, useMotionGate } from './ink';

/*
 * Rudolph (spec 5.5): a saddle-brown reindeer with a red nose. Bust and side-view run cycle.
 * Construction in Press inks: cocoa lines at 2 to 3 px, flat plates, snow cut edge, misregistered fills.
 */

export type RudolphGag = 'none' | 'disconnected' | 'sleepy' | 'embarrassed';

interface CommonProps {
  /** Rendered height in px. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. Without it the drawing is decorative (aria-hidden). */
  title?: string;
}

const NOSE = { x: 128, y: 92, r: 8.5 };

const R = {
  neck: 'M58 150 C52 126 52 104 58 88 L84 96 C80 114 82 132 90 150 Z',
  neckLines: 'M58 150 C52 126 52 104 58 88 M84 96 C80 114 82 132 90 150',
  blaze: 'M66 150 C64 132 66 114 72 100 L84 104 C80 120 82 136 88 150 Z',
  head: 'M48 66 C48 46 68 36 88 40 C106 44 116 60 126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C56 94 48 84 48 66 Z',
  under: 'M126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C84 92 104 92 118 88 Z',
  ear: 'M52 50 C40 38 34 30 30 18 C44 24 54 34 60 44 Z',
  earIn: 'M50 46 C42 38 38 32 36 26 C44 30 50 36 54 42 Z',
  antlers: 'M66 40 C62 26 60 16 52 6 M62 24 C54 22 48 18 44 12 M60 16 C64 10 66 6 66 0 M80 38 C82 24 88 14 98 6 M86 20 C94 20 100 16 104 10 M90 12 C88 6 88 2 90 -4',
  eye: { cx: 88, cy: 62, rx: 8, ry: 9.5 },
  lid: 'M80 56 q8 -6 16 -2',
  lashes: 'M94 54 l3 -3 M90 53 l1.5 -3.4',
  closed: 'M80 62 q8 7 16 0',
  mouth: 'M104 92 q8 4 14 2',
  dab: 'M124 88 q2 -2 5 -1.5',
} as const;

interface Ctx {
  k: number;
  misreg?: string;
  hatch: string;
  cutW: number;
}

function useCtx(size: number, vbH: number, uid: string): Ctx {
  const k = inkScale(size / vbH);
  return { k, misreg: misregTransform(size, k), hatch: `${uid}h`, cutW: 7 * k };
}

function rootA11y(title?: string) {
  return title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
}

function Cut({ w, children }: { w: number; children: ReactNode }) {
  return (
    <g fill={SNOW} stroke={SNOW} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
      {children}
    </g>
  );
}

/** Stepped flat glow rings behind the nose (night scenes), spec 5.5. */
function Glow({ extra = false }: { extra?: boolean }) {
  return (
    <g fill={RED}>
      <circle cx={NOSE.x} cy={NOSE.y} r={22} opacity={0.06} />
      <circle cx={NOSE.x} cy={NOSE.y} r={17} opacity={0.12} />
      <circle cx={NOSE.x} cy={NOSE.y} r={12} opacity={0.22} />
      {extra ? <circle cx={NOSE.x} cy={NOSE.y} r={27} opacity={0.08} /> : null}
    </g>
  );
}

function bustParts(gag: RudolphGag, lit: boolean, c: Ctx) {
  const w = (n: number) => n * c.k;
  const sleepy = gag === 'sleepy';
  const dead = gag === 'disconnected';
  const noseFill = dead ? SADDLE : RED;
  const noseOpacity = sleepy ? 0.55 : 1;
  const ring = lit && !dead;
  const behind = ring ? <Glow extra={gag === 'embarrassed'} /> : null;
  const cut = (
    <>
      <path d={R.neck} />
      <path d={R.head} />
      <path d={R.ear} />
      <path d={R.antlers} fill="none" strokeWidth={9 + 7 * c.k} />
      <circle cx={NOSE.x} cy={NOSE.y} r={NOSE.r} />
      {dead ? <path d="M70 150 C62 160 78 168 66 178" fill="none" strokeWidth={5 + 7 * c.k} /> : null}
    </>
  );
  const fills = (
    <>
      <path d={R.neck} fill={SADDLE} />
      <path d={R.blaze} fill={IVORY} />
      <path d={R.head} fill={SADDLE} />
      <path d={R.under} fill={WALNUT} />
      <path d={R.under} fill={`url(#${c.hatch})`} opacity={0.5} />
      <path d={R.ear} fill={SADDLE} />
      <path d={R.earIn} fill={ELF_SKIN} />
      <g fill="none" strokeLinecap="round">
        <path d={R.antlers} stroke={UMBER} strokeWidth={9} />
        <path d={R.antlers} stroke={AGED} strokeWidth={5.4} />
      </g>
      {sleepy ? null : <ellipse cx={R.eye.cx} cy={R.eye.cy} rx={R.eye.rx} ry={R.eye.ry} fill={SNOW} />}
      {sleepy ? null : <circle cx={90} cy={63} r={4.6} fill={INK} />}
      {sleepy ? null : <circle cx={88.4} cy={61} r={1.4} fill={SNOW} />}
      {gag === 'embarrassed' ? <ellipse cx={104} cy={80} rx={9} ry={5.5} fill={CHEEK} opacity={0.8} /> : null}
      <circle cx={NOSE.x} cy={NOSE.y} r={NOSE.r} fill={noseFill} opacity={noseOpacity} />
    </>
  );
  const lines = (
    <>
      <path d={R.neckLines} strokeWidth={w(2.2)} />
      <path d={R.head} strokeWidth={w(2.4)} />
      <path d={R.ear} strokeWidth={w(2)} />
      <path d={R.earIn} strokeWidth={w(1.2)} />
      {sleepy ? (
        <path d={R.closed} strokeWidth={w(2.4)} />
      ) : (
        <>
          <ellipse cx={R.eye.cx} cy={R.eye.cy} rx={R.eye.rx} ry={R.eye.ry} strokeWidth={w(1.8)} />
          <path d={R.lid} strokeWidth={w(2.4)} />
          <path d={R.lashes} strokeWidth={w(1.4)} />
        </>
      )}
      <path d={R.mouth} strokeWidth={w(1.6)} />
      <circle cx={NOSE.x} cy={NOSE.y} r={NOSE.r} strokeWidth={w(1.8)} />
      <path d={R.dab} stroke={SNOW} strokeWidth={w(2)} />
    </>
  );
  /* Antler outlines: ink edge under the aged core, drawn as a slightly wider cocoa stroke. */
  const antlerInk = <path d={R.antlers} stroke={INK} strokeWidth={9 + 2 * w(1.1)} strokeLinecap="round" fill="none" />;
  const cable = dead ? (
    <g>
      <path d="M70 150 C62 160 78 168 66 178" stroke={UMBER} strokeWidth={w(3.2)} fill="none" strokeLinecap="round" />
      <rect x={60} y={176} width={12} height={9} rx={2} fill={UMBER} stroke={INK} strokeWidth={w(1.4)} />
      <path d="M63 185 v5 M69 185 v5" stroke={INK} strokeWidth={w(1.8)} />
    </g>
  ) : null;
  return { behind, cut, fills, lines, antlerInk, cable };
}

function BustArt({ c, gag, lit }: { c: Ctx; gag: RudolphGag; lit: boolean }) {
  const p = bustParts(gag, lit, c);
  return (
    <>
      {p.behind}
      <Cut w={p.cut ? c.cutW : 0}>{p.cut}</Cut>
      {p.antlerInk}
      <g transform={c.misreg}>{p.fills}</g>
      {p.cable}
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        {p.lines}
      </g>
    </>
  );
}

/* ------------------------------------------------------------------ RudolphBust */

export interface RudolphBustProps extends CommonProps {
  /** Lit nose rings (night scenes). Default true. */
  lit?: boolean;
  /** Default 'none'. */
  gag?: RudolphGag;
}

const BUST_VB = [20, -8, 140, 162] as const;

function RudolphBustImpl({ lit = true, gag = 'none', size = 140, className, style, title }: RudolphBustProps) {
  const uid = useSvgId('np-rud-');
  const c = useCtx(size, BUST_VB[3], uid);
  return (
    <svg
      className={cx('np-char', 'np-rudolph', className)}
      viewBox={BUST_VB.join(' ')}
      width={(size * BUST_VB[2]) / BUST_VB[3]}
      height={size}
      overflow="visible"
      focusable="false"
      style={style}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <Hatch id={c.hatch} pitch={3.2 * c.k} width={0.9 * c.k} angle={38} />
      </defs>
      <BustArt c={c} gag={gag} lit={lit} />
    </svg>
  );
}

/** Rudolph's head and neck (spec 5.5), with the three gags. */
export const RudolphBust = memo(RudolphBustImpl);

/* ------------------------------------------------------------------ RudolphBody */

export interface RudolphBodyProps extends CommonProps {
  /** Lit nose rings. Default true. */
  lit?: boolean;
  gag?: RudolphGag;
  /** Run cycle of 2 leg frames at 8 fps. Default true (static frame A under reduced motion). */
  run?: boolean;
  /** Mirror so he faces left. Default false (faces right). */
  flip?: boolean;
}

const BODY_VB = [0, 0, 180, 160] as const;

/** Legs per frame: shoulder, knee, hoof. */
const LEGS: Record<'a' | 'b', string[]> = {
  a: ['M126 118 L144 134 L162 126', 'M114 120 L132 140 L136 154', 'M80 118 L62 134 L44 128', 'M70 116 L58 138 L54 154'],
  b: ['M126 118 L126 138 L130 154', 'M114 120 L134 130 L152 138', 'M80 118 L84 138 L80 154', 'M70 116 L52 126 L36 138'],
};
const HEAD_T = 'translate(90 9) scale(0.62)';

function RudolphBodyImpl({ lit = true, gag = 'none', run = true, flip = false, size = 160, className, style, title }: RudolphBodyProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const uid = useSvgId('np-rudb-');
  const c = useCtx(size, BODY_VB[3], uid);
  const hk: Ctx = { ...c, k: c.k / 0.62, cutW: c.cutW / 0.62, misreg: c.misreg ? misregTransform(size, c.k / 0.62) : undefined };
  const w = (n: number) => n * c.k;
  const motionOn = useMotionGate(rootRef, run);
  const dead = gag === 'disconnected';
  const legCut = (frame: 'a' | 'b') => (
    <g fill="none" stroke={SNOW} strokeWidth={9 + c.cutW} strokeLinecap="round" strokeLinejoin="round">
      {LEGS[frame].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
  const legs = (frame: 'a' | 'b') => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {LEGS[frame].map((d, i) => (
        <g key={i} opacity={i === 1 || i === 3 ? 0.9 : 1}>
          <path d={d} stroke={INK} strokeWidth={9 + 2.4 * c.k} />
          <path d={d} stroke={i === 1 || i === 3 ? WALNUT : SADDLE} strokeWidth={6} />
          <path d={d.replace(/L(\d+) (\d+)$/, (_m, x, y) => `M${x} ${y} l0.1 0`)} stroke={WALNUT} strokeWidth={8} />
        </g>
      ))}
    </g>
  );
  return (
    <svg
      ref={rootRef}
      className={cx('np-char', 'np-rudolph', className)}
      viewBox={BODY_VB.join(' ')}
      width={(size * BODY_VB[2]) / BODY_VB[3]}
      height={size}
      overflow="visible"
      focusable="false"
      data-motion={motionOn ? 'on' : 'off'}
      style={{ ...style, transform: flip ? `scaleX(-1) ${style?.transform ?? ''}`.trim() : style?.transform }}
      {...rootA11y(title)}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <Hatch id={c.hatch} pitch={3.2 * c.k} width={0.9 * c.k} angle={38} />
      </defs>
      <g className="np-run-bob">
        <Cut w={c.cutW}>
          <ellipse cx={100} cy={96} rx={46} ry={30} />
          <path d="M54 92 C44 86 38 80 36 74" fill="none" strokeWidth={8 + c.cutW} />
        </Cut>
        <g className="np-run-a">{legCut('a')}{legs('a')}</g>
        <g className="np-run-b">{legCut('b')}{legs('b')}</g>
        <path d="M54 92 C44 86 38 80 36 74" stroke={INK} strokeWidth={w(2) + 8} strokeLinecap="round" fill="none" />
        <path d="M54 92 C44 86 38 80 36 74" stroke={IVORY} strokeWidth={8} strokeLinecap="round" fill="none" />
        <g transform={c.misreg}>
          <ellipse cx={100} cy={96} rx={46} ry={30} fill={SADDLE} />
          <path d="M146 96 A46 30 0 0 1 100 126 C128 122 142 110 146 96 Z" fill={WALNUT} />
          <path d="M146 96 A46 30 0 0 1 100 126 C128 122 142 110 146 96 Z" fill={`url(#${c.hatch})`} opacity={0.5} />
          <ellipse cx={100} cy={112} rx={26} ry={10} fill={AGED} />
        </g>
        <g fill="none" stroke={INK} strokeLinecap="round">
          <ellipse cx={100} cy={96} rx={46} ry={30} strokeWidth={w(2.4)} />
          <path d="M76 110 C90 118 110 118 124 110" strokeWidth={w(1.2)} />
        </g>
        {/* Harness: burgundy strap round the chest, saddle strap along the back, gold bells. */}
        <g>
          <path d="M122 70 C128 86 128 106 122 124" stroke={INK} strokeWidth={6 + 2 * c.k} fill="none" strokeLinecap="round" />
          <path d="M122 70 C128 86 128 106 122 124" stroke={BURGUNDY} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M62 80 C88 62 112 64 124 72" stroke={INK} strokeWidth={4 + 2 * c.k} fill="none" strokeLinecap="round" />
          <path d="M62 80 C88 62 112 64 124 72" stroke={BURGUNDY} strokeWidth={4} fill="none" strokeLinecap="round" />
          {[[126, 96], [128, 106], [124, 116]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={4.6} fill={GOLD} stroke={INK} strokeWidth={w(1.4)} />
              <path d={`M${x - 2} ${y - 1.5} q2 -2 4 0`} stroke={GOLD_HI} strokeWidth={w(1.2)} fill="none" strokeLinecap="round" />
              <path d={`M${x - 3.5} ${y + 1.5} h7`} stroke={GOLD_LO} strokeWidth={w(0.9)} />
            </g>
          ))}
        </g>
        {dead ? (
          <g>
            <path d="M76 116 C66 128 84 134 72 146 C68 150 64 150 60 148" stroke={UMBER} strokeWidth={w(3.2)} fill="none" strokeLinecap="round" />
            <rect x={52} y={144} width={11} height={8} rx={2} fill={UMBER} stroke={INK} strokeWidth={w(1.4)} />
            <path d="M55 152 v4 M60 152 v4" stroke={INK} strokeWidth={w(1.6)} />
          </g>
        ) : null}
        <g transform={HEAD_T}>
          <BustArt c={hk} gag={gag} lit={lit} />
        </g>
      </g>
    </svg>
  );
}

/** Rudolph in side view with a two-frame run cycle (spec 5.5), harness and bells. */
export const RudolphBody = memo(RudolphBodyImpl);
