import { memo, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { useSvgId } from '../svgId';
import { seedOf } from '../geometry';
import { isReducedMotion } from '../../core/motion';
import {
  AGED,
  BRICK,
  BURGUNDY,
  ELF_JAW,
  ELF_SHADE,
  ELF_SKIN,
  CHEEK,
  FOREST,
  GOLD,
  GOLD_HI,
  GOLD_LO,
  ICE,
  INK,
  IVORY,
  KRAFT,
  PINE,
  RED,
  SNOW,
  SPRUCE,
  VELVET_LO,
  WALNUT,
} from './palette';
import { BoilPath, Hatch, cx, inkScale, misregTransform, seededUnit, useMotionGate } from './ink';
import {
  BODY,
  BODY_ARMS,
  BUST,
  BUST_ARMS,
  CONFETTI,
  FRECKLES,
  HAT_DIAL,
  MOODS,
  P,
  SHOCK_TICKS,
  STORM,
  TALK_MOUTH,
  TINSEL_MOODS,
  type ArmDef,
  type ArmPair,
  type EyeKind,
  type MoodDef,
  type MouthDef,
  type TinselHat,
  type TinselMood,
} from './tinselData';

export { TINSEL_MOODS };
export type { TinselMood, TinselHat };

/** 'bust' is head and upper tunic; 'body' is the full figure with the mood's own arms; the rest are full-body arm poses. */
export type TinselPose = 'bust' | 'body' | 'down' | 'wave' | 'up' | 'point' | 'crossed' | 'phone';
export const TINSEL_POSES: readonly TinselPose[] = ['bust', 'body', 'down', 'wave', 'up', 'point', 'crossed', 'phone'];

/**
 * Head and hands only, as if from behind an edge of a host element. The value names the host edge
 * he peeks past, and that edge is the matching side of the rendered box ('top': the box's bottom
 * edge sits on the host's top edge; 'left': the box's right edge sits on the host's left edge).
 * Fingertips curl over the edge and overflow the box by about 4 percent of its size.
 */
export type TinselPeek = 'none' | 'left' | 'right' | 'top' | 'bottom';
export type TinselDetail = 'full' | 'mini';

/** Pupil offset, each axis -1..1 (x right, y down). */
export interface TinselLook {
  x: number;
  y: number;
}

export interface TinselProps {
  /** Expression (spec 5.3, 17 moods). Default 'smug'. */
  mood?: TinselMood;
  /** Default 'bust'. */
  pose?: TinselPose;
  /** Rendered height in px. Default 130 (the desktop dock bust). Line weight is tuned from it. */
  size?: number;
  /** Default: 'mini' at 48 px or less, otherwise 'full'. */
  detail?: TinselDetail;
  /** Default 'none'. Overrides pose. */
  peek?: TinselPeek;
  /** Eye tracking. Also drivable without re-rendering via CSS vars --np-lx / --np-ly on the element. */
  look?: TinselLook;
  /** Hat dial. Default: the mood's own (smug perks, sulk droops, shock flips the bell). */
  hat?: TinselHat;
  /** Change this number to replay the entrance hat swing (18deg, 3 cycles, on twos). Plays on mount when above 0. */
  hatSwing?: number;
  /** Line boil: three jittered contours swapped at 8 fps. */
  boil?: boolean;
  /** Idle loop: blink every 3 to 5 s, bell sway, breathing. */
  idle?: boolean;
  /** Mouth alternates with the talk mouth at 8 fps (while a balloon types). */
  talking?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. Without it the drawing is decorative (aria-hidden). */
  title?: string;
}

/* ------------------------------------------------------------------ frames */

interface Frame {
  vb: [number, number, number, number];
  /** Pivot for squash and breathing (bottom centre of the figure). */
  pivot: [number, number];
}

const BUST_FRAME: Frame = { vb: [0, -8, 162, 230], pivot: [81, 222] };
/** At 48 px and below the bust crops to head, collar and shoulders (same aspect) so the face stays readable. */
const MINI_BUST_FRAME: Frame = { vb: [10, -10, 142, 202], pivot: [81, 192] };
const BODY_FRAME: Frame = { vb: [0, -8, 162, 322], pivot: [81, 312] };
const PEEK_FRAMES: Record<Exclude<TinselPeek, 'none'>, Frame & { edge: number; tilt: number; tiltAt: [number, number] }> = {
  top: { vb: [-8, -16, 178, 170], pivot: [81, 154], edge: 154, tilt: 0, tiltAt: [81, 150] },
  bottom: { vb: [-8, -16, 178, 170], pivot: [81, -16], edge: 154, tilt: 0, tiltAt: [81, 150] },
  left: { vb: [-22, -12, 144, 172], pivot: [122, 80], edge: 122, tilt: -16, tiltAt: [100, 150] },
  right: { vb: [40, 4, 146, 158], pivot: [40, 80], edge: 40, tilt: 16, tiltAt: [62, 150] },
};

/** Width / height of the rendered box for a pose or peek (size is the height). */
export function tinselAspect(pose: TinselPose = 'bust', peek: TinselPeek = 'none'): number {
  const f = peek !== 'none' ? PEEK_FRAMES[peek] : pose === 'bust' ? BUST_FRAME : BODY_FRAME;
  return f.vb[2] / f.vb[3];
}

/* ------------------------------------------------------------------ render context */

interface Ctx {
  k: number;
  mini: boolean;
  w: (n: number) => number;
  misreg?: string;
  hatch: string;
  fine: string;
  boil: boolean;
  boilAmp: number;
  idle: boolean;
  talking: boolean;
  sizePx: number;
  /** Text extras counter-rotated (upside-down peek). */
  flipText: boolean;
}

const f2 = (n: number) => n.toFixed(2);
const url = (id: string) => `url(#${id})`;

/** A group whose CSS transforms (keyframes, WAAPI) pivot about `at`, since SVG transform-origin is the local 0 0. */
function Pivot({
  at,
  className,
  style,
  gref,
  children,
}: {
  at: [number, number];
  className?: string;
  style?: CSSProperties;
  gref?: Ref<SVGGElement>;
  children: ReactNode;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g ref={gref} className={className} style={style}>
        <g transform={`translate(${-at[0]} ${-at[1]})`}>{children}</g>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ eyes */

const L_EYE: [number, number] = [66, 113];
const R_EYE: [number, number] = [96, 113];

function Pupil({ x, y, r, glint, tx, ty, mx = 0, my = 0 }: { x: number; y: number; r: number; glint: boolean; tx: number; ty: number; mx?: number; my?: number }) {
  const style: CSSProperties = {
    transform:
      `translate(clamp(${f2(-tx - mx)}px, calc(var(--np-lx, 0) * ${f2(tx)}px), ${f2(tx - mx)}px), ` +
      `clamp(${f2(-ty - my)}px, calc(var(--np-ly, 0) * ${f2(ty)}px), ${f2(ty - my)}px))`,
  };
  return (
    <g style={style}>
      <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />
      {glint ? <circle cx={x - 1.4} cy={y - 1.6} r={1.2} fill={SNOW} stroke="none" /> : null}
    </g>
  );
}

interface Parts {
  fills: ReactNode;
  lines: ReactNode;
}

function eyeParts(kind: EyeKind, look: [number, number] | undefined, c: Ctx): Parts & { blinkable: boolean } {
  const { w, mini } = c;
  const [lx, ly] = look ?? [0, 0];
  const glint = !mini;
  const olW = w(mini ? 1.3 : 1.6);
  const sclera = (e: [number, number], rx = 9.5, ry = 10.5) => <ellipse cx={e[0]} cy={e[1]} rx={rx} ry={ry} fill={SNOW} />;
  const rim = (e: [number, number], rx = 9.5, ry = 10.5) => <ellipse cx={e[0]} cy={e[1]} rx={rx} ry={ry} strokeWidth={olW} />;
  const pup = (e: [number, number], r = 4.2, mx = lx, my = ly) => (
    <Pupil x={e[0] + mx} y={e[1] + my} r={mini ? r + 0.6 : r} glint={glint} tx={4.3} ty={5.3} mx={mx} my={my} />
  );
  const lid = (x: number) => (
    <>
      <path d={`M${x - 10} 110 Q${x} 102 ${x + 10} 110 L${x + 10} 101 L${x - 10} 101 Z`} fill={ELF_SHADE} stroke="none" />
      <path d={`M${x - 10} 110 Q${x} 103 ${x + 10} 110`} strokeWidth={w(2.4)} />
    </>
  );
  const both = (fn: (e: [number, number]) => ReactNode) => (
    <>
      {fn(L_EYE)}
      {fn(R_EYE)}
    </>
  );
  switch (kind) {
    case 'half':
      return { blinkable: true, fills: both((e) => sclera(e)), lines: <>{both((e) => rim(e))}{both((e) => pup(e))}{lid(66)}{lid(96)}</> };
    case 'flat':
      return {
        blinkable: true,
        fills: both((e) => sclera(e)),
        lines: (
          <>
            {both((e) => rim(e))}
            {both((e) => pup(e))}
            <path d="M56 112 L76 112 L76 101 L56 101 Z M86 112 L106 112 L106 101 L86 101 Z" fill={ELF_SHADE} stroke="none" />
            <path d="M56 112 L76 112 M86 112 L106 112" strokeWidth={w(2.4)} />
          </>
        ),
      };
    case 'arcs':
      return { blinkable: false, fills: null, lines: <path d="M57 115 Q66 105 75 115 M87 115 Q96 105 105 115" strokeWidth={w(2.6)} /> };
    case 'crescent':
      return { blinkable: false, fills: null, lines: <path d="M57 112 Q66 120 75 112 M87 112 Q96 120 105 112" strokeWidth={w(2.6)} /> };
    case 'squeeze':
      return { blinkable: false, fills: null, lines: <path d="M58 107 L72 113 L58 119 M104 107 L90 113 L104 119" strokeWidth={w(2.6)} /> };
    case 'closed':
      return { blinkable: false, fills: null, lines: <path d="M57 115 Q66 119 75 115 M87 115 Q96 119 105 115" strokeWidth={w(2.2)} /> };
    case 'wink':
      return {
        blinkable: false,
        fills: sclera(R_EYE),
        lines: (
          <>
            <path d="M57 115 Q66 109 75 115" strokeWidth={w(2.6)} />
            {rim(R_EYE)}
            {pup(R_EYE)}
          </>
        ),
      };
    case 'judge':
      return {
        blinkable: false,
        fills: sclera(R_EYE, 11, 12.5),
        lines: (
          <>
            <path d="M57 113 Q66 109 75 113 Q66 116 57 113 Z" fill={INK} strokeWidth={w(1)} />
            {rim(R_EYE, 11, 12.5)}
            <Pupil x={96} y={113} r={mini ? 5.6 : 5} glint={glint} tx={4.8} ty={6.2} />
            <circle cx={96} cy={113} r={16} stroke={GOLD} strokeWidth={w(3)} />
            <circle cx={96} cy={113} r={16} strokeWidth={w(1.2)} />
            <path d="M107 125 L118 140" stroke={WALNUT} strokeWidth={w(5)} />
          </>
        ),
      };
    case 'wide':
      return {
        blinkable: true,
        fills: (
          <>
            <ellipse cx={66} cy={111} rx={11} ry={13} fill={SNOW} />
            <ellipse cx={96} cy={111} rx={11} ry={13} fill={SNOW} />
          </>
        ),
        lines: (
          <>
            <ellipse cx={66} cy={111} rx={11} ry={13} strokeWidth={olW} />
            <ellipse cx={96} cy={111} rx={11} ry={13} strokeWidth={olW} />
            <Pupil x={66} y={111} r={mini ? 3.2 : 2.4} glint={false} tx={6} ty={7.5} />
            <Pupil x={96} y={111} r={mini ? 3.2 : 2.4} glint={false} tx={6} ty={7.5} />
          </>
        ),
      };
    case 'tiny':
      return {
        blinkable: true,
        fills: both((e) => sclera(e)),
        lines: (
          <>
            {both((e) => rim(e))}
            <Pupil x={66} y={113} r={mini ? 2.6 : 1.8} glint={false} tx={5.5} ty={6.5} />
            <Pupil x={96} y={113} r={mini ? 2.6 : 1.8} glint={false} tx={5.5} ty={6.5} />
          </>
        ),
      };
    case 'down':
      return {
        blinkable: true,
        fills: both((e) => sclera(e)),
        lines: (
          <>
            {both((e) => rim(e))}
            <Pupil x={64} y={118} r={mini ? 4.6 : 4} glint={false} tx={2.6} ty={1.6} />
            <Pupil x={94} y={118} r={mini ? 4.6 : 4} glint={false} tx={2.6} ty={1.6} />
            <path d="M56 107 Q66 102 76 105 L76 101 L56 101 Z M86 105 Q96 102 106 107 L106 101 L86 101 Z" fill={ELF_SHADE} stroke="none" />
          </>
        ),
      };
    case 'side':
      return { blinkable: true, fills: both((e) => sclera(e)), lines: <>{both((e) => rim(e))}{both((e) => pup(e))}</> };
  }
}

/* ------------------------------------------------------------------ mouths */

function mouthParts(m: MouthDef, c: Ctx): Parts {
  const { w } = c;
  switch (m.kind) {
    case 'hidden':
      return { fills: null, lines: null };
    case 'O':
      return {
        fills: <ellipse cx={82} cy={140} rx={6} ry={8} fill={VELVET_LO} />,
        lines: <ellipse cx={82} cy={140} rx={6} ry={8} strokeWidth={w(2)} />,
      };
    case 'open':
      return {
        fills: (
          <>
            <path d={m.d} fill={VELVET_LO} />
            {m.teeth ? <path d={P.teeth} fill={SNOW} /> : null}
          </>
        ),
        lines: <path d={m.d} strokeWidth={w(2)} />,
      };
    case 'line':
      return {
        fills: null,
        lines: (
          <>
            <path d={m.d} strokeWidth={w(2.4)} />
            {m.tick ? <path d={m.tick} strokeWidth={w(2)} /> : null}
            {m.tongue ? (
              <>
                <path d={m.tongue} strokeWidth={w(2.4) + 2.6} />
                <path d={m.tongue} stroke={BRICK} strokeWidth={2.6} />
              </>
            ) : null}
          </>
        ),
      };
  }
}

/* ------------------------------------------------------------------ hat */

function HatGroup({ dial, children }: { dial: number; children: ReactNode }) {
  return (
    <g transform={dial ? `rotate(${dial} 81 80)` : undefined}>
      <Pivot at={[81, 80]} className="np-hatswing">
        {children}
      </Pivot>
    </g>
  );
}

function BellGroup({ flip, children }: { flip: boolean; children: ReactNode }) {
  return (
    <g transform="translate(142 32)">
      <g transform={flip ? 'rotate(-30)' : undefined}>
        <g className="np-bell">
          <g transform="translate(-142 -32)">{children}</g>
        </g>
      </g>
    </g>
  );
}

const PENCIL_T = 'rotate(-38 128 84)';

/* ------------------------------------------------------------------ extras */

function textStyle(family: string, weight: number): CSSProperties {
  return { fontFamily: family, fontWeight: weight };
}

function ZText({ x, y, size, c, cut }: { x: number; y: number; size: number; c: Ctx; cut?: boolean }) {
  const t = c.flipText ? `rotate(180 ${x + size * 0.3} ${y - size * 0.35})` : undefined;
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      transform={t}
      style={textStyle('var(--font-hand)', 700)}
      fill={cut ? SNOW : INK}
      stroke={cut ? SNOW : 'none'}
      strokeWidth={cut ? c.w(7) : undefined}
      strokeLinejoin="round"
    >
      Z
    </text>
  );
}

function HaText({ c, cut }: { c: Ctx; cut?: boolean }) {
  const t = c.flipText ? 'rotate(180 22 44) rotate(-14 4 54)' : 'rotate(-14 4 54)';
  return (
    <text
      x={4}
      y={54}
      fontSize={c.mini ? 26 : 19}
      transform={t}
      style={textStyle('var(--font-wood)', 400)}
      fill={cut ? SNOW : RED}
      stroke={cut ? SNOW : 'none'}
      strokeWidth={cut ? c.w(7) : undefined}
      strokeLinejoin="round"
      letterSpacing={0.5}
    >
      HA
    </text>
  );
}

const CONFETTI_FILL = [RED, GOLD, FOREST];

function Confetti({ c, cut }: { c: Ctx; cut?: boolean }) {
  return (
    <g className={cut ? undefined : 'np-confetti'}>
      {CONFETTI.map(([x, y, r, ci], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          {/* The flutter keyframes transform the rect itself, so its placement lives on the group. */}
          <rect
            x={x - 3.2}
            y={y - 3.2}
            width={6.4}
            height={6.4}
            fill={cut ? SNOW : CONFETTI_FILL[ci]}
            stroke={cut ? SNOW : INK}
            strokeWidth={cut ? c.w(5) : c.w(1)}
            strokeLinejoin="round"
          />
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ head */

interface HeadOpts {
  peek: boolean;
  /** Snicker in a peek keeps one hand over the mouth. */
}

function headLayers(m: MoodDef, hat: TinselHat, c: Ctx, opts: HeadOpts) {
  const { w, mini } = c;
  const dial = HAT_DIAL[hat];
  const flip = hat === 'flip';
  const eyes = eyeParts(m.eyes, m.eyes === 'down' || m.eyes === 'tiny' || m.eyes === 'wide' ? undefined : m.look, c);
  const mouth = mouthParts(m.mouth, c);
  const talk = c.talking && m.mouth.kind !== 'hidden';
  const blink = c.idle && eyes.blinkable;
  const ex = new Set(m.extras);
  if (opts.peek) ex.delete('confetti');
  if (opts.peek) ex.delete('storm');
  const seed = seedOf('tinsel');
  /* Mini faces enlarge the features a little so the expression survives 48 px. */
  const boost = (node: ReactNode, x: number, y: number, s: number) =>
    mini ? <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{node}</g> : node;

  const cut = (
    <>
      <path d={P.earL} />
      <path d={P.earR} />
      <path d={P.head} />
      <HatGroup dial={dial}>
        <path d={P.hat} />
        <path d={P.band} />
        <BellGroup flip={flip}>
          <circle cx={146} cy={36} r={7} />
        </BellGroup>
      </HatGroup>
      <g transform={PENCIL_T}>
        <path d="M106 83.5 L114 80 L149 80 L149 87 L114 87 Z" />
      </g>
      {m.eyes === 'judge' ? <path d="M107 125 L118 140" fill="none" strokeWidth={w(5) + w(7)} /> : null}
      {ex.has('snickerHand') ? <path d={P.snickerHand} /> : null}
      {ex.has('sweat') ? <path d={P.sweat} /> : null}
      {ex.has('ticks') ? <path d={SHOCK_TICKS} fill="none" strokeWidth={w(2.4) + w(7)} /> : null}
      {ex.has('zzz') ? (
        <>
          <ZText x={124} y={66} size={mini ? 24 : 18} c={c} cut />
          <ZText x={137} y={51} size={mini ? 17 : 13} c={c} cut />
        </>
      ) : null}
      {ex.has('ha') ? <HaText c={c} cut /> : null}
      {ex.has('storm') ? (
        <>
          <path d={STORM.cloud} />
          <path d={STORM.bolt} fill="none" strokeWidth={w(1.6) + w(7)} />
        </>
      ) : null}
      {ex.has('confetti') ? <Confetti c={c} cut /> : null}
    </>
  );

  const fills = (
    <>
      <path d={P.earL} fill={ELF_SKIN} />
      <path d={P.earR} fill={ELF_SKIN} />
      <path d={P.earLin} fill={ELF_SHADE} />
      <path d={P.earRin} fill={ELF_SHADE} />
      <path d={P.head} fill={ELF_SKIN} />
      <path d={P.jaw} fill={ELF_JAW} />
      {!mini ? <path d={P.jaw} fill={url(c.fine)} opacity={0.5} /> : null}
      <path d={P.brimShade} fill={ELF_SHADE} />
      <ellipse cx={56} cy={128} rx={7} ry={4.5} fill={CHEEK} />
      <ellipse cx={106} cy={128} rx={7} ry={4.5} fill={CHEEK} />
      <path d={P.nose} fill={ELF_SKIN} />
      {boost(blink ? <g className="np-eye-open">{eyes.fills}</g> : eyes.fills, 81, 114, 1.16)}
      {boost(
        <>
          {talk ? <g className="np-mouth-a">{mouth.fills}</g> : mouth.fills}
          {talk ? (
            <g className="np-mouth-b">
              <path d={TALK_MOUTH} fill={VELVET_LO} />
            </g>
          ) : null}
        </>,
        82,
        139,
        1.14,
      )}
      <HatGroup dial={dial}>
        <path d={P.hat} fill={FOREST} />
        <path d={P.hatShade} fill={PINE} />
        {!mini ? <path d={P.hatShade} fill={url(c.hatch)} opacity={0.7} /> : null}
        <path d={P.hatHi} stroke={SPRUCE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={P.band} fill={RED} />
        {!mini ? <path d={P.piping} stroke={IVORY} strokeWidth={w(2)} fill="none" /> : null}
        <BellGroup flip={flip}>
          <circle cx={146} cy={36} r={7} fill={GOLD} />
        </BellGroup>
      </HatGroup>
    </>
  );

  const pencil = (
    <g transform={PENCIL_T} stroke={INK} strokeLinejoin="round">
      <rect x={114} y={80} width={30} height={7} fill={GOLD} strokeWidth={w(1.6)} />
      <rect x={144} y={80} width={5} height={7} fill={RED} strokeWidth={w(1.6)} />
      <path d="M114 80 L106 83.5 L114 87 Z" fill={AGED} strokeWidth={w(1.4)} />
      <path d="M108.5 82.6 L106 83.5 L108.5 84.4 Z" fill={INK} stroke="none" />
    </g>
  );

  const freckleR = 0.9 * Math.sqrt(c.k);
  const lines = (
    <>
      <BoilPath d={P.earL} sw={w(2.2)} boil={c.boil} seed={seed + 1} amp={c.boilAmp} />
      <BoilPath d={P.earR} sw={w(2.2)} boil={c.boil} seed={seed + 2} amp={c.boilAmp} />
      <BoilPath d={P.head} sw={w(2.4)} boil={c.boil} seed={seed + 3} amp={c.boilAmp} />
      <path d={P.nose} strokeWidth={w(1.8)} />
      {!mini ? <path d={P.nostril} strokeWidth={w(1.4)} /> : null}
      {!mini ? (
        <g fill={WALNUT} stroke="none">
          {FRECKLES.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={freckleR} />
          ))}
        </g>
      ) : null}
      {boost(
        blink ? (
          <>
            <g className="np-eye-open">{eyes.lines}</g>
            <g className="np-eye-shut">
              <path d="M57 115 Q66 119 75 115 M87 115 Q96 119 105 115" strokeWidth={w(2.2)} />
            </g>
          </>
        ) : (
          eyes.lines
        ),
        81,
        114,
        1.16,
      )}
      {boost(
        <>
          <path d={m.brows[0]} strokeWidth={w(mini ? 3.6 : 3.2)} />
          <path d={m.brows[1]} strokeWidth={w(mini ? 3.6 : 3.2)} />
        </>,
        81,
        100,
        1.1,
      )}
      {boost(
        <>
          {talk ? <g className="np-mouth-a">{mouth.lines}</g> : mouth.lines}
          {talk ? (
            <g className="np-mouth-b">
              <path d={TALK_MOUTH} strokeWidth={w(2)} />
            </g>
          ) : null}
        </>,
        82,
        139,
        1.14,
      )}
      <HatGroup dial={dial}>
        <BoilPath d={P.hat} sw={w(2.4)} boil={c.boil} seed={seed + 4} amp={c.boilAmp} />
        <path d={P.band} strokeWidth={w(1.8)} />
        <BellGroup flip={flip}>
          <circle cx={146} cy={36} r={7} strokeWidth={w(1.8)} />
          <path d="M142 39 L150 39" strokeWidth={w(1.4)} />
          <circle cx={146} cy={41} r={1.2 * Math.sqrt(c.k)} fill={INK} stroke="none" />
        </BellGroup>
      </HatGroup>
      {!mini ? <path d={P.cheekDabs} stroke={SNOW} strokeWidth={w(1.6)} /> : null}
      {ex.has('sweat') ? <path d={P.sweat} fill={ICE} strokeWidth={w(1.4)} /> : null}
      {ex.has('ticks') ? <path d={SHOCK_TICKS} strokeWidth={w(2.4)} /> : null}
      {ex.has('zzz') ? (
        <g className="np-zzz">
          <ZText x={124} y={66} size={mini ? 24 : 18} c={c} />
          <ZText x={137} y={51} size={mini ? 17 : 13} c={c} />
        </g>
      ) : null}
      {ex.has('ha') ? <HaText c={c} /> : null}
      {ex.has('storm') ? (
        <g strokeWidth={w(1.6)}>
          <path d={STORM.cloud} fill={SNOW} />
          <path d={STORM.spiral} />
          <path d={STORM.bolt} />
        </g>
      ) : null}
      {ex.has('confetti') ? <Confetti c={c} /> : null}
      {ex.has('snickerHand') ? (
        <>
          <path d={P.snickerHand} fill={ELF_SKIN} strokeWidth={w(2)} />
          <path d={P.snickerKnuckles} strokeWidth={w(1.2)} />
        </>
      ) : null}
    </>
  );

  return { cut, fills, pencil, lines };
}

/* ------------------------------------------------------------------ arms and held props */

function sleeveW(c: Ctx) {
  return 14 + 5 * c.k;
}

function HandShape({ a, c }: { a: ArmDef; c: Ctx }) {
  const { w } = c;
  const [x, y] = a.hand;
  const kind = a.kind ?? 'mitten';
  if (kind === 'none') return null;
  if (kind === 'point') {
    return (
      <g strokeWidth={w(1.8)} stroke={INK} strokeLinejoin="round">
        <path d={`M${x + 2} ${y - 6} H${x + 13} a3 3 0 0 1 0 6 H${x + 2} Z`} fill={ELF_SKIN} />
        <circle cx={x} cy={y} r={7.5} fill={ELF_SKIN} strokeWidth={w(2)} />
        <path d={`M${x - 3} ${y + 1} q3 2 7 0`} fill="none" strokeWidth={w(1.2)} />
      </g>
    );
  }
  return (
    <g stroke={INK}>
      <circle cx={x} cy={y} r={8} fill={ELF_SKIN} strokeWidth={w(2)} />
      {kind === 'fist' ? <path d={`M${x - 5} ${y - 1} q2.5 -2.5 5 0 q2.5 -2.5 5 0`} fill="none" strokeWidth={w(1.2)} /> : null}
    </g>
  );
}

function HandCut({ a, c }: { a: ArmDef; c: Ctx }) {
  const [x, y] = a.hand;
  const kind = a.kind ?? 'mitten';
  if (kind === 'none') return null;
  if (kind === 'point') {
    return (
      <>
        <path d={`M${x + 2} ${y - 6} H${x + 13} a3 3 0 0 1 0 6 H${x + 2} Z`} />
        <circle cx={x} cy={y} r={7.5} />
      </>
    );
  }
  return <circle cx={x} cy={y} r={8} strokeWidth={c.w(7)} />;
}

/** Brass telephone receiver held to the ear, with its coiled cord (panic). */
function Receiver({ at, rot, c, cut }: { at: [number, number]; rot: number; c: Ctx; cut?: boolean }) {
  const { w } = c;
  const cord = 'M0 6 q5 3 0 6 q-5 3 0 6 q5 3 0 6 q-5 3 0 6 q5 3 0 6 q-5 3 0 6 C0 48 -4 60 -12 76';
  const t = `translate(${at[0]} ${at[1]}) rotate(${rot})`;
  if (cut) {
    return (
      <g transform={t}>
        <path d="M-7.5 -31 L7.5 -31 L4.5 -22 L4 4 L-4 4 L-4.5 -22 Z" />
        <path d={cord} fill="none" strokeWidth={w(1.6) + w(7)} />
      </g>
    );
  }
  return (
    <g transform={t} stroke={INK} strokeLinejoin="round">
      <path d={cord} fill="none" strokeWidth={w(1.6)} />
      <rect x={-3.6} y={-23} width={7.2} height={27} fill={GOLD} strokeWidth={w(1.6)} />
      <path d="M-1.6 -20 V1" stroke={GOLD_HI} strokeWidth={1.4} fill="none" />
      <path d="M-7.5 -31 L7.5 -31 L4.5 -22 L-4.5 -22 Z" fill={GOLD} strokeWidth={w(1.8)} />
      <path d="M-5 -28.5 H5" stroke={GOLD_LO} strokeWidth={w(1.2)} fill="none" />
      <rect x={-4.6} y={2} width={9.2} height={4} fill={GOLD_LO} strokeWidth={w(1.4)} />
    </g>
  );
}

/** Kraft clipboard with a snow sheet (writing). */
function Clipboard({ at, rot, c, cut }: { at: [number, number]; rot: number; c: Ctx; cut?: boolean }) {
  const { w } = c;
  const t = `translate(${at[0]} ${at[1]}) rotate(${rot})`;
  if (cut) {
    return (
      <g transform={t}>
        <rect x={-20} y={-25} width={40} height={50} />
      </g>
    );
  }
  return (
    <g transform={t} stroke={INK} strokeLinejoin="round">
      <rect x={-20} y={-23} width={40} height={48} fill={KRAFT} strokeWidth={w(2)} />
      <rect x={-16} y={-16} width={32} height={37} fill={SNOW} strokeWidth={w(1.1)} />
      <path d="M-12 -7 H12 M-12 0 H12 M-12 7 H12 M-12 14 H6" stroke={ICE} strokeWidth={w(1.1)} />
      <path d="M-12 -7 H2" stroke={INK} strokeWidth={w(1.2)} />
      <rect x={-8} y={-27} width={16} height={8} fill={GOLD} strokeWidth={w(1.6)} />
      <path d="M-5 -23 H5" stroke={GOLD_HI} strokeWidth={1.2} />
    </g>
  );
}

/** Pencil held in the writing hand, tip on the sheet. */
function HandPencil({ at, c }: { at: [number, number]; c: Ctx }) {
  const { w } = c;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(-128)`} stroke={INK} strokeLinejoin="round">
      <rect x={0} y={-2.6} width={20} height={5.2} fill={GOLD} strokeWidth={w(1.3)} />
      <rect x={20} y={-2.6} width={4} height={5.2} fill={RED} strokeWidth={w(1.3)} />
      <path d="M0 -2.6 L-6 0 L0 2.6 Z" fill={AGED} strokeWidth={w(1.2)} />
    </g>
  );
}

const SPECIAL_ITEMS: Record<'bust' | 'body', { receiver: [[number, number], number]; clipboard: [[number, number], number]; pencil: [number, number] }> = {
  bust: { receiver: [[116, 131], -6], clipboard: [[66, 204], -8], pencil: [86, 206] },
  body: { receiver: [[112, 128], -8], clipboard: [[72, 214], -8], pencil: [90, 206] },
};

function armsLayers(pair: ArmPair | undefined, c: Ctx, frame: 'bust' | 'body') {
  if (!pair) return { cut: null, plate: null, over: null };
  const arms = [pair.L, pair.R].filter((a): a is ArmDef => Boolean(a));
  const back = arms.filter((a) => !a.front);
  const front = arms.filter((a) => a.front);
  const sp = SPECIAL_ITEMS[frame];
  const sleeve = (a: ArmDef, i: number) => (
    <g key={i} fill="none" strokeLinecap="round">
      <path d={a.d} stroke={INK} strokeWidth={sleeveW(c)} />
      <path d={a.d} stroke={FOREST} strokeWidth={14} />
    </g>
  );
  const cut = (
    <>
      {arms.map((a, i) => (
        <path key={i} d={a.d} fill="none" strokeWidth={sleeveW(c) + c.w(7)} strokeLinecap="round" />
      ))}
      {arms.map((a, i) => (
        <HandCut key={`h${i}`} a={a} c={c} />
      ))}
      {pair.item === 'receiver' ? <Receiver at={sp.receiver[0]} rot={sp.receiver[1]} c={c} cut /> : null}
      {pair.item === 'clipboard' ? <Clipboard at={sp.clipboard[0]} rot={sp.clipboard[1]} c={c} cut /> : null}
    </>
  );
  const holder = arms.find((a) => a.overHead);
  const receiver = pair.item === 'receiver' ? <Receiver at={sp.receiver[0]} rot={sp.receiver[1]} c={c} /> : null;
  const plate = (
    <>
      {back.map(sleeve)}
      {pair.item === 'clipboard' ? <Clipboard at={sp.clipboard[0]} rot={sp.clipboard[1]} c={c} /> : null}
      {front.map(sleeve)}
      {holder ? null : receiver}
      {arms
        .filter((a) => !a.overHead)
        .map((a, i) => (
          <HandShape key={i} a={a} c={c} />
        ))}
      {pair.item === 'clipboard' ? <HandPencil at={sp.pencil} c={c} /> : null}
    </>
  );
  /* Drawn after the head: the receiver at the ear and the hand that holds it. */
  const over = holder ? (
    <>
      {receiver}
      <HandShape a={holder} c={c} />
    </>
  ) : null;
  return { cut, plate, over };
}

/* ------------------------------------------------------------------ bust and body plates */

function bustTunic(c: Ctx, hideBadgeText: boolean) {
  const { w, mini } = c;
  const fills = (
    <>
      <path d={BUST.tunic} fill={FOREST} />
      {!mini ? <path d={BUST.tunicShade} fill={url(c.hatch)} opacity={0.6} /> : null}
      <path d={BUST.collar} fill={BURGUNDY} />
      <circle cx={106} cy={196} r={8} fill={GOLD} />
    </>
  );
  const lines = (
    <>
      <BoilPath d={BUST.tunicLine} sw={w(2.4)} boil={c.boil} seed={91} amp={c.boilAmp} />
      <path d={BUST.collar} strokeWidth={w(2)} />
      <circle cx={106} cy={196} r={8} strokeWidth={w(1.8)} />
      <circle cx={106} cy={196} r={4} strokeWidth={w(1.4)} />
      {!hideBadgeText ? (
        <text x={99.5} y={216} fontSize={6.5} fill={INK} stroke="none" style={textStyle('var(--font-sans)', 800)}>
          Q.A.
        </text>
      ) : null}
    </>
  );
  const cut = (
    <>
      <path d={BUST.tunic} />
      <path d={BUST.collar} />
    </>
  );
  return { fills, lines, cut };
}

function Leg({ side, children }: { side: 'L' | 'R'; children: ReactNode }) {
  const at: [number, number] = side === 'L' ? [66.5, 262] : [95.5, 262];
  return (
    <Pivot at={at} className={side === 'L' ? 'np-kick-l' : 'np-kick-r'} style={side === 'R' ? { transform: 'var(--np-kick-r, none)' } : undefined}>
      {children}
    </Pivot>
  );
}

function bodyPlates(c: Ctx) {
  const { w, mini } = c;
  const legFill = (side: 'L' | 'R') => {
    const x = side === 'L' ? 60 : 89;
    return (
      <Leg side={side}>
        <rect x={x} y={262} width={13} height={36} fill={SNOW} />
        <path d={side === 'L' ? BODY.stripesL : BODY.stripesR} fill={RED} />
        <path d={side === 'L' ? BODY.shoeL : BODY.shoeR} fill={WALNUT} />
        <circle cx={side === 'L' ? 41 : 121} cy={294} r={4} fill={GOLD} />
      </Leg>
    );
  };
  const legLine = (side: 'L' | 'R') => {
    const x = side === 'L' ? 60 : 89;
    return (
      <Leg side={side}>
        <rect x={x} y={262} width={13} height={36} strokeWidth={w(1.8)} />
        <path d={side === 'L' ? BODY.shoeL : BODY.shoeR} strokeWidth={w(2)} />
        <circle cx={side === 'L' ? 41 : 121} cy={294} r={4} strokeWidth={w(1.4)} />
      </Leg>
    );
  };
  const legCut = (side: 'L' | 'R') => {
    const x = side === 'L' ? 60 : 89;
    return (
      <Leg side={side}>
        <rect x={x} y={262} width={13} height={36} />
        <path d={side === 'L' ? BODY.shoeL : BODY.shoeR} />
        <circle cx={side === 'L' ? 41 : 121} cy={294} r={4} />
      </Leg>
    );
  };
  const legs = {
    fills: (
      <>
        {legFill('L')}
        {legFill('R')}
      </>
    ),
    lines: (
      <>
        {legLine('L')}
        {legLine('R')}
      </>
    ),
  };
  const tunic = {
    fills: (
      <>
        <path d={BODY.tunic} fill={FOREST} />
        {!mini ? <path d={BODY.tunicShade} fill={url(c.hatch)} opacity={0.6} /> : null}
        <path d={BODY.hem} fill={SNOW} />
        <rect x={38} y={226} width={86} height={10} fill={INK} />
        <rect x={74} y={224} width={14} height={14} fill={GOLD} />
        <path d={BUST.collar} fill={BURGUNDY} />
        <circle cx={104} cy={204} r={7} fill={GOLD} />
      </>
    ),
    lines: (
      <>
        <BoilPath d={BODY.tunicLine} sw={w(2.4)} boil={c.boil} seed={92} amp={c.boilAmp} />
        <path d={BODY.hemLine} strokeWidth={w(1.8)} />
        <rect x={38} y={226} width={86} height={10} strokeWidth={w(1.6)} />
        <rect x={74} y={224} width={14} height={14} strokeWidth={w(1.8)} />
        <rect x={78} y={228} width={6} height={6} strokeWidth={w(1.2)} />
        <path d={BUST.collar} strokeWidth={w(2)} />
        <circle cx={104} cy={204} r={7} strokeWidth={w(1.6)} />
        <circle cx={104} cy={204} r={3.5} strokeWidth={w(1.2)} />
      </>
    ),
  };
  const cut = (
    <>
      {legCut('L')}
      {legCut('R')}
      <path d={BODY.tunic} />
      <path d={BUST.collar} />
    </>
  );
  return { legs, tunic, cut };
}

/* ------------------------------------------------------------------ peek hands */

/** A hand gripping the host edge: back of the hand behind the edge, fingertips curled over it (local +y). */
function EdgeHand({ at, rot, c, cut }: { at: [number, number]; rot: number; c: Ctx; cut?: boolean }) {
  const { w, mini } = c;
  const t = `translate(${at[0]} ${at[1]}) rotate(${rot})`;
  const tips = mini ? [-6, 0, 6] : [-7.5, -2.5, 2.5, 7.5];
  const tw = mini ? 2.9 : 2.3;
  const tip = (x: number) => `M${x - tw} -1 V3 a${tw} ${tw} 0 0 0 ${tw * 2} 0 V-1 Z`;
  if (cut) {
    return (
      <g transform={t}>
        <path d="M-12 1 C-12 -10 12 -10 12 1 Z" />
        {tips.map((x) => (
          <path key={x} d={tip(x)} />
        ))}
      </g>
    );
  }
  return (
    <g transform={t} stroke={INK} strokeLinejoin="round">
      <path d="M-12 1 C-12 -10 12 -10 12 1 Z" fill={ELF_SKIN} strokeWidth={w(2)} />
      {!mini ? <path d="M-4.5 -1 v-3 M0.5 -1.5 v-3.5 M5.5 -1 v-3" fill="none" strokeWidth={w(1.1)} /> : null}
      {tips.map((x) => (
        <path key={x} d={tip(x)} fill={ELF_SKIN} strokeWidth={w(1.6)} />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ component */

function TinselImpl({
  mood = 'smug',
  pose = 'bust',
  size = 130,
  detail,
  peek = 'none',
  look,
  hat,
  hatSwing = 0,
  boil = false,
  idle = false,
  talking = false,
  className,
  style,
  title,
}: TinselProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const squashRef = useRef<SVGGElement>(null);
  const uid = useSvgId('np-tinsel-');
  const m = MOODS[mood] ?? MOODS.smug;
  const isPeek = peek !== 'none';
  const isBust = !isPeek && pose === 'bust';
  const mini = detail ? detail === 'mini' : size <= 48;
  const frame = isPeek ? PEEK_FRAMES[peek] : isBust ? (mini ? MINI_BUST_FRAME : BUST_FRAME) : BODY_FRAME;
  const [vx, vy, vw, vh] = frame.vb;
  const ppu = size / vh;
  const k = inkScale(ppu, mini);
  const w = (n: number) => n * k;
  const hatState: TinselHat = hat ?? m.hat;

  const animatedMood = mood === 'snicker' || mood === 'dance' || mood === 'celebrate' || mood === 'asleep';
  const motionWanted = boil || idle || talking || animatedMood;
  const motionOn = useMotionGate(rootRef, motionWanted);

  const c: Ctx = {
    k,
    mini,
    w,
    misreg: misregTransform(size, k),
    hatch: `${uid}h`,
    fine: `${uid}f`,
    boil,
    boilAmp: 0.6 * k,
    idle,
    talking,
    sizePx: size,
    flipText: peek === 'bottom',
  };

  /* one-frame squash on every mood change (spec 9.1) */
  const prevMood = useRef(mood);
  useLayoutEffect(() => {
    if (prevMood.current === mood) return;
    prevMood.current = mood;
    const el = squashRef.current;
    if (!el || typeof el.animate !== 'function' || isReducedMotion()) return;
    const a = el.animate([{ transform: 'scaleY(0.96)' }, { transform: 'scaleY(1)' }], { duration: 80, easing: 'steps(1, end)' });
    return () => a.cancel();
  }, [mood]);

  /* entrance hat swing: 18deg, 3 damped cycles, on twos */
  useEffect(() => {
    if (!hatSwing) return;
    const root = rootRef.current;
    if (!root || isReducedMotion()) return;
    const frames = [0, 18, 9, -18, -9, 12, 6, -12, -6, 6, 3, -4, 0].map((deg) => ({ transform: `rotate(${deg}deg)`, easing: 'steps(1, end)' }));
    const anims = Array.from(root.querySelectorAll<SVGGElement>('.np-hatswing')).map((g) =>
      typeof g.animate === 'function' ? g.animate(frames, { duration: 1000 }) : null,
    );
    return () => anims.forEach((a) => a?.cancel());
  }, [hatSwing]);

  const head = headLayers(m, hatState, c, { peek: isPeek });
  const tilt = isPeek ? 0 : (m.tilt ?? 0);
  const headTransform = tilt ? `rotate(${tilt} 80 110)` : undefined;

  const headPlate = (
    <>
      <g transform={c.misreg}>{head.fills}</g>
      {head.pencil}
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        {head.lines}
      </g>
    </>
  );

  const cutStyle = { fill: SNOW, stroke: SNOW, strokeWidth: w(7), strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

  let content: ReactNode;
  if (isPeek) {
    const pf = PEEK_FRAMES[peek];
    const hands: { at: [number, number]; rot: number }[] =
      peek === 'top' || peek === 'bottom'
        ? [
            { at: [34, pf.edge], rot: 0 },
            { at: [128, pf.edge], rot: 0 },
          ]
        : peek === 'left'
          ? [
              { at: [pf.edge, 40], rot: -90 },
              { at: [pf.edge, 136], rot: -90 },
            ]
          : [
              { at: [pf.edge, 56], rot: 90 },
              { at: [pf.edge, 142], rot: 90 },
            ];
    const shown = mood === 'snicker' ? hands.slice(0, 1) : hands;
    const clipRect =
      peek === 'left'
        ? { x: vx - 60, y: vy - 60, width: pf.edge - vx + 60, height: vh + 120 }
        : peek === 'right'
          ? { x: pf.edge, y: vy - 60, width: vw + 60, height: vh + 120 }
          : { x: vx - 60, y: vy - 60, width: vw + 120, height: pf.edge - vy + 60 };
    const headTilt = pf.tilt ? `rotate(${pf.tilt} ${pf.tiltAt[0]} ${pf.tiltAt[1]})` : undefined;
    const body = (
      <>
        <g clipPath={url(`${uid}c`)}>
          <g {...cutStyle}>
            <g transform={headTilt}>{head.cut}</g>
          </g>
          <g transform={headTilt}>{headPlate}</g>
        </g>
        <g {...cutStyle}>
          {shown.map((h, i) => (
            <EdgeHand key={i} at={h.at} rot={h.rot} c={c} cut />
          ))}
        </g>
        {shown.map((h, i) => (
          <EdgeHand key={i} at={h.at} rot={h.rot} c={c} />
        ))}
      </>
    );
    content = (
      <>
        <defs>
          <clipPath id={`${uid}c`}>
            <rect {...clipRect} />
          </clipPath>
        </defs>
        {peek === 'bottom' ? <g transform={`rotate(180 ${vx + vw / 2} ${vy + vh / 2})`}>{body}</g> : body}
      </>
    );
  } else {
    const armSet = pose === 'bust' ? m.bustArms : pose === 'body' ? m.bodyArms : pose;
    const pair = armSet === 'none' ? undefined : isBust ? BUST_ARMS[armSet] : BODY_ARMS[armSet];
    const arms = armsLayers(pair, c, isBust ? 'bust' : 'body');
    const dance = mood === 'dance';
    /* In the bust the dance is a head bob about the neck; the full figure tilts and kicks. */
    const wrapHead = (node: ReactNode) =>
      dance && isBust ? (
        <Pivot at={[80, 150]} className="np-dance" style={{ transform: 'rotate(8deg)' }}>
          {node}
        </Pivot>
      ) : (
        <g transform={headTransform}>{node}</g>
      );
    let figure: ReactNode;
    if (isBust) {
      const t = bustTunic(c, mini || size < 110);
      figure = (
        <g clipPath={url(`${uid}c`)}>
          <g {...cutStyle}>
            {t.cut}
            {arms.cut}
            {wrapHead(head.cut)}
          </g>
          <g transform={c.misreg}>{t.fills}</g>
          <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
            {t.lines}
          </g>
          {arms.plate}
          {wrapHead(headPlate)}
          {arms.over}
        </g>
      );
    } else {
      const b = bodyPlates(c);
      figure = (
        <>
          <g {...cutStyle}>
            {b.cut}
            {arms.cut}
            <g transform={headTransform}>{head.cut}</g>
          </g>
          <g transform={c.misreg}>{b.legs.fills}</g>
          <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
            {b.legs.lines}
          </g>
          <g transform={c.misreg}>{b.tunic.fills}</g>
          <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
            {b.tunic.lines}
          </g>
          {arms.plate}
          <g transform={headTransform}>{headPlate}</g>
          {arms.over}
        </>
      );
    }
    content = (
      <>
        {isBust ? (
          <defs>
            <clipPath id={`${uid}c`}>
              <rect x={vx - 60} y={vy - 60} width={vw + 120} height={frame.pivot[1] - vy + 60} />
            </clipPath>
          </defs>
        ) : null}
        <Pivot at={frame.pivot} className={mood === 'snicker' ? 'np-shake' : undefined}>
          {dance && !isBust ? (
            <Pivot at={[81, 230]} className="np-dance" style={{ transform: 'rotate(8deg)' }}>
              {figure}
            </Pivot>
          ) : (
            figure
          )}
        </Pivot>
      </>
    );
  }

  const seeds = seededUnit(seedOf(uid), 2);
  const lx = look ? Math.max(-1, Math.min(1, look.x)) : undefined;
  const ly = look ? Math.max(-1, Math.min(1, look.y)) : undefined;
  const rootStyle = {
    '--np-blink': `${(3.4 + seeds[0] * 1.4).toFixed(2)}s`,
    '--np-blink-delay': `${(-seeds[1] * 4).toFixed(2)}s`,
    '--np-shake-y': `${(-2 / ppu).toFixed(2)}px`,
    ...(lx !== undefined ? { '--np-lx': lx.toFixed(3), '--np-ly': (ly ?? 0).toFixed(3) } : null),
    ...(mood === 'dance' && !isBust && !isPeek ? { '--np-kick-r': 'rotate(-20deg)' } : null),
    ...style,
  } as CSSProperties;

  return (
    <svg
      ref={rootRef}
      className={cx('np-char', 'np-tinsel', className)}
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      width={Math.round((size * vw) / vh * 100) / 100}
      height={size}
      overflow="visible"
      data-motion={motionOn ? 'on' : 'off'}
      data-idle={idle ? '1' : undefined}
      data-talk={talking ? '1' : undefined}
      data-mood={mood}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      style={rootStyle}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        {!mini ? (
          <>
            <Hatch id={c.hatch} pitch={3.2 * k} width={0.9 * k} angle={38} />
            <Hatch id={c.fine} pitch={3.6 * k} width={0.55 * k} angle={38} />
          </>
        ) : null}
      </defs>
      <Pivot at={frame.pivot} className="np-squash" gref={squashRef}>
        <Pivot at={frame.pivot} className={isPeek ? undefined : 'np-breathe'}>
          {content}
        </Pivot>
      </Pivot>
    </svg>
  );
}

/** Tinsel, the North Pole Press Q.A. elf (spec 5.3). Decorative unless `title` is given. */
export const Tinsel = memo(TinselImpl);
