import type { CSSProperties, ReactNode } from 'react';
import { useSvgId } from '../../art/svgId';
import type { GiftIndex } from './logic';

/*
 * Wrapping Vise artwork (spec 5.1, 5.6, 4.5). One stage SVG, viewBox 0 0 400 330, overflow visible so the
 * lifted bell jar can hang above it inside the cabinet window. Fills are misregistered by (1.3, 1) under the
 * cocoa line work. Every moving part is its own <g> so CSS can animate transform and opacity only.
 */

export const STAGE_W = 400;
export const STAGE_H = 330;
const INK = '#2B1B12';
const MISREG = 'translate(1.3 1)';

/** Gift body geometry in local units (origin = front bottom left corner, y grows down, so the box sits at y < 0). */
export const GIFT = { w: 170, h: 120, dx: 36, dy: 30, lidH: 30, over: 5, lift: 4 } as const;
/** Where the front bottom edge of every gift sits on the turntable. */
export const GIFT_ANCHOR_Y = 282;
export function giftAnchor(scale: number): { x: number; y: number } {
  const footprint = GIFT.w + GIFT.dx;
  return { x: 200 - (footprint / 2) * scale, y: GIFT_ANCHOR_Y };
}

interface Ramp {
  front: string;
  top: string;
  side: string;
}
const RAMPS: Record<'red' | 'forest' | 'burgundy' | 'gold' | 'snow', Ramp> = {
  red: { front: '#B23A30', top: '#CF6A57', side: '#6B1E2B' },
  forest: { front: '#1F3D2B', top: '#3E6B4C', side: '#132A1E' },
  burgundy: { front: '#6B1E2B', top: '#8A2B3B', side: '#4A1520' },
  gold: { front: '#B98A3E', top: '#DDBA72', side: '#7C5A24' },
  snow: { front: '#FBF6EA', top: '#FBF6EA', side: '#E6D6B5' },
};
export const GIFT_LOOK: { box: keyof typeof RAMPS; ribbon: keyof typeof RAMPS }[] = [
  { box: 'red', ribbon: 'gold' },
  { box: 'forest', ribbon: 'snow' },
  { box: 'burgundy', ribbon: 'gold' },
];

/** A filled shape with its cocoa outline: fill misregistered, line on top. */
function Inked({ d, fill, w = 2.5, fillOpacity, lineOpacity }: { d: string; fill: string; w?: number; fillOpacity?: number; lineOpacity?: number }) {
  return (
    <>
      <path d={d} fill={fill} fillOpacity={fillOpacity} transform={MISREG} />
      <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={lineOpacity} />
    </>
  );
}

const poly = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z';

/* ------------------------------------------------------------------ backdrop: the lit case */

/** The plinth, the brass turntable and its sliding rim notches. `turn` is a counter: each change spins the rim once. */
export function Turntable({ turn, reduced }: { turn: number; reduced: boolean }) {
  const clip = useSvgId('vise-rim');
  return (
    <g aria-hidden="true">
      {/* contact shadow under the plinth */}
      <ellipse cx="200" cy="326" rx="150" ry="7" fill={INK} opacity=".18" />
      {/* walnut plinth: front, top and a maker's plate */}
      <Inked d={poly([[78, 290], [322, 290], [322, 326], [78, 326]])} fill="#5A3A28" />
      <path d="M86 300 C150 296 250 304 314 298 M90 314 C170 310 230 318 310 312" fill="none" stroke="#3B2618" strokeWidth="1.2" />
      <Inked d={poly([[164, 300], [236, 300], [236, 318], [164, 318]])} fill="#B98A3E" w={1.6} />
      <path d="M166 302 L234 302" stroke="#DDBA72" strokeWidth="1.4" />
      <text x="200" y="314" textAnchor="middle" fontFamily="var(--font-fell-sc)" fontSize="13" fill="#3B2618" letterSpacing=".6">
        No. III
      </text>
      <g fill={INK}>
        <circle cx="170" cy="309" r="1.6" />
        <circle cx="230" cy="309" r="1.6" />
      </g>
      {/* spindle */}
      <Inked d={poly([[184, 276], [216, 276], [216, 292], [184, 292]])} fill="#7C5A24" w={2} />
      {/* turntable side band */}
      <path d="M78 262 A122 34 0 0 0 322 262 L322 274 A122 34 0 0 1 78 274 Z" fill="#7C5A24" transform={MISREG} />
      <clipPath id={clip}>
        <path d="M78 262 A122 34 0 0 0 322 262 L322 274 A122 34 0 0 1 78 274 Z" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g key={turn} className={reduced ? undefined : 'vise-rim-spin'}>
          {Array.from({ length: 16 }, (_, i) => {
            const x = 70 + i * 18;
            return <path key={i} d={`M${x} 282 L${x + 3} 292 M${x} 262 L${x} 306`} stroke="#3B2618" strokeWidth="1.4" />;
          })}
        </g>
      </g>
      <path d="M78 262 L78 274 A122 34 0 0 0 322 274 L322 262" fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {/* top disc: gold with one highlight crescent, a felt ring and a brass centre */}
      <ellipse cx="200" cy="262" rx="122" ry="34" fill="#B98A3E" transform={MISREG} />
      <path d="M92 252 A112 28 0 0 1 288 240 A118 32 0 0 0 92 252 Z" fill="#DDBA72" />
      <ellipse cx="200" cy="262" rx="98" ry="25" fill="none" stroke="#7C5A24" strokeWidth="1.5" />
      <ellipse cx="200" cy="262" rx="122" ry="34" fill="none" stroke={INK} strokeWidth="2.5" />
    </g>
  );
}

/** Back half of the jar rim (drawn behind the gift). */
export function JarBack({ style, className }: { style?: CSSProperties; className?: string }) {
  return (
    <g className={className} style={style} aria-hidden="true">
      <path d="M74 262 A126 36 0 0 1 326 262" fill="none" stroke={INK} strokeWidth="2" opacity=".55" />
    </g>
  );
}

/** Frost glass bell jar with a brass knob and its chain (drawn in front of the gift). */
export function JarFront({ style, className }: { style?: CSSProperties; className?: string }) {
  const hatch = useSvgId('vise-jar-shade');
  const dome = 'M74 262 C74 126 122 54 200 54 C278 54 326 126 326 262 A126 36 0 0 1 74 262 Z';
  return (
    <g className={className} style={style} aria-hidden="true">
      {/* brass chain up into the cabinet roof */}
      <g stroke={INK} strokeWidth="1.6" fill="none">
        {Array.from({ length: 22 }, (_, i) => (
          <ellipse key={i} cx="200" cy={30 - i * 11} rx={i % 2 ? 2.4 : 4.2} ry="6" fill={i % 2 ? 'none' : '#B98A3E'} />
        ))}
      </g>
      <path d={dome} fill="#A8C8D6" fillOpacity=".3" />
      <clipPath id={hatch}>
        <path d="M262 76 C304 104 326 170 326 262 L282 270 C288 190 282 124 262 76 Z" />
      </clipPath>
      <rect x="250" y="60" width="90" height="220" fill="url(#np-hatch-ice)" opacity=".7" clipPath={`url(#${hatch})`} />
      <path d={dome} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M74 262 A126 36 0 0 0 326 262" fill="none" stroke={INK} strokeWidth="3" />
      <path d="M80 270 A122 30 0 0 0 320 270" fill="none" stroke="#FBF6EA" strokeWidth="2" opacity=".55" />
      {/* one snow glint lens, top left */}
      <path d="M104 214 C100 150 122 106 158 82 C130 112 118 158 120 214 Z" fill="#FBF6EA" opacity=".62" />
      {/* knob */}
      <ellipse cx="200" cy="54" rx="26" ry="6" fill="#7C5A24" stroke={INK} strokeWidth="2" />
      <circle cx="200" cy="40" r="11" fill="#B98A3E" stroke={INK} strokeWidth="2.2" />
      <path d="M192 36 A9 9 0 0 1 204 31" fill="none" stroke="#DDBA72" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

/* ------------------------------------------------------------------ gifts */

export interface GiftParts {
  /** Gift 1: cumulative bow angle, plus a tug counter that replays the 1.06 pulse. */
  bowAngle?: number;
  tugKey?: number;
  /** Gift 2: which tape strips are peeled. */
  peeled?: readonly boolean[];
  /** Gift 3: knots left (3 to 0) and the end that must be pulled next. */
  knots?: number;
  twineEnd?: 'l' | 'r';
  /** Ribbon, tape or twine: on, flying off, or gone (the untie step is finished). */
  ribbon?: 'on' | 'leaving' | 'off';
  /** Lid state: on, lifted for the fake opening, flying off, or gone. */
  lid?: 'on' | 'lift' | 'leaving' | 'off';
  /** 1 / gift scale, so tags and stamps keep a readable size on the small gifts. */
  inv?: number;
  /** Permission stamp on gift 3's lid. */
  stamped?: boolean;
  /** Replays the re-tie wobble. */
  retieKey?: number;
}

/** Local geometry helpers for the box faces. */
const G = GIFT;
const front = poly([[0, -G.h], [G.w, -G.h], [G.w, 0], [0, 0]]);
const side = poly([[G.w, -G.h], [G.w + G.dx, -G.h - G.dy], [G.w + G.dx, -G.dy], [G.w, 0]]);
const opening = poly([[0, -G.h], [G.dx, -G.h - G.dy], [G.w + G.dx, -G.h - G.dy], [G.w, -G.h]]);
const LID_TOP_Y = -G.h - G.lift;
const LID_BOT_Y = LID_TOP_Y + G.lidH;
const lidFront = poly([[-G.over, LID_TOP_Y], [G.w + G.over, LID_TOP_Y], [G.w + G.over, LID_BOT_Y], [-G.over, LID_BOT_Y]]);
const lidTop = poly([[-G.over, LID_TOP_Y], [-G.over + G.dx, LID_TOP_Y - G.dy], [G.w + G.over + G.dx, LID_TOP_Y - G.dy], [G.w + G.over, LID_TOP_Y]]);
const lidSide = poly([[G.w + G.over, LID_TOP_Y], [G.w + G.over + G.dx, LID_TOP_Y - G.dy], [G.w + G.over + G.dx, LID_BOT_Y - G.dy], [G.w + G.over, LID_BOT_Y]]);
/** Centre of the lid top: the knot of the bow and of the twine. */
export const KNOT = { x: (-G.over + G.w + G.over + G.dx) / 2, y: LID_TOP_Y - G.dy / 2 };
const BAND = G.w * 0.16;
const CX = G.w / 2;

/** Tape strips on gift 2, across the lid seam (local units). */
export const STRIPS = [
  { x: 24, rot: -6 },
  { x: 85, rot: 4 },
  { x: 146, rot: -3 },
] as const;
const STRIP_W = 22;
const STRIP_H = 58;
/** Twine ends on gift 3 (local units): where the tagged end hangs. */
export const TWINE_ENDS = {
  l: { x: -16, y: -58 },
  r: { x: G.w + G.dx + 12, y: -52 },
} as const;

function patternFor(gift: GiftIndex, id: string): ReactNode {
  if (gift === 0) {
    return (
      <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <rect width="6" height="16" fill="#6B1E2B" opacity=".42" />
      </pattern>
    );
  }
  if (gift === 1) {
    return (
      <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse">
        <rect width="34" height="12" fill="#3E6B4C" opacity=".4" />
        <rect width="12" height="34" fill="#3E6B4C" opacity=".4" />
        <path d="M0 6 H34 M6 0 V34" stroke="#B23A30" strokeWidth="2" />
        <path d="M0 23 H34 M23 0 V34" stroke="#132A1E" strokeWidth="1" />
      </pattern>
    );
  }
  return (
    <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="7" cy="7" r="1.6" fill="#B98A3E" opacity=".7" />
      <circle cx="21" cy="21" r="1.6" fill="#B98A3E" opacity=".7" />
    </pattern>
  );
}

/** Ribbon bands that run over the body (front and side). */
function BodyBands({ ramp }: { ramp: Ramp }) {
  const sideBand = poly([
    [G.w + G.dx * 0.4, -G.h - G.dy * 0.4],
    [G.w + G.dx * 0.6, -G.h - G.dy * 0.6],
    [G.w + G.dx * 0.6, -G.dy * 0.6],
    [G.w + G.dx * 0.4, -G.dy * 0.4],
  ]);
  return (
    <>
      <Inked d={poly([[CX - BAND / 2, -G.h], [CX + BAND / 2, -G.h], [CX + BAND / 2, 0], [CX - BAND / 2, 0]])} fill={ramp.front} w={2} />
      <Inked d={sideBand} fill={ramp.side} w={1.6} />
    </>
  );
}

/** Ribbon bands over the lid (front strip, top cross and side). */
function LidBands({ ramp }: { ramp: Ramp }) {
  const o = G.over;
  const tl: [number, number] = [-o, LID_TOP_Y];
  const tr: [number, number] = [G.w + o, LID_TOP_Y];
  const at = (p: [number, number], k: number): [number, number] => [p[0] + G.dx * k, p[1] - G.dy * k];
  return (
    <>
      <Inked d={poly([[CX - BAND / 2, LID_TOP_Y], [CX + BAND / 2, LID_TOP_Y], [CX + BAND / 2, LID_BOT_Y], [CX - BAND / 2, LID_BOT_Y]])} fill={ramp.front} w={2} />
      <Inked
        d={poly([[CX - BAND / 2, LID_TOP_Y], [CX - BAND / 2 + G.dx, LID_TOP_Y - G.dy], [CX + BAND / 2 + G.dx, LID_TOP_Y - G.dy], [CX + BAND / 2, LID_TOP_Y]])}
        fill={ramp.top}
        w={1.8}
      />
      <Inked d={poly([at(tl, 0.4), at(tr, 0.4), at(tr, 0.6), at(tl, 0.6)])} fill={ramp.top} w={1.6} />
      <Inked
        d={poly([
          [G.w + o + G.dx * 0.4, LID_TOP_Y - G.dy * 0.4],
          [G.w + o + G.dx * 0.6, LID_TOP_Y - G.dy * 0.6],
          [G.w + o + G.dx * 0.6, LID_BOT_Y - G.dy * 0.6],
          [G.w + o + G.dx * 0.4, LID_BOT_Y - G.dy * 0.4],
        ])}
        fill={ramp.side}
        w={1.4}
      />
    </>
  );
}

/** The bow: two teardrop loops, a knot and two forked tails (spec 5.6). Drawn around (0, 0). */
function Bow({ ramp, flat = false }: { ramp: Ramp; flat?: boolean }) {
  const k = flat ? 0.62 : 1;
  return (
    <g transform={`scale(1 ${k})`}>
      <Inked d="M-4 4 C-9 14 -15 25 -22 36 L-14 33 L-10 41 C-6 28 -2 16 3 5 Z" fill={ramp.side} w={2} />
      <Inked d="M4 4 C9 14 15 25 22 36 L14 33 L10 41 C6 28 2 16 -3 5 Z" fill={ramp.front} w={2} />
      <Inked d="M0 0 C-14 -24 -48 -34 -53 -16 C-57 0 -26 7 0 0 Z" fill={ramp.front} />
      <Inked d="M0 0 C14 -24 48 -34 53 -16 C57 0 26 7 0 0 Z" fill={ramp.front} />
      <path d="M-6 -3 C-18 -16 -36 -20 -42 -14 M6 -3 C18 -16 36 -20 42 -14" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M-44 -22 C-36 -26 -26 -22 -18 -14" fill="none" stroke={ramp.top} strokeWidth="2.4" strokeLinecap="round" />
      <Inked d="M-8 -1 C-8 -9 8 -9 8 -1 C8 6 -8 6 -8 -1 Z" fill={ramp.top} w={2.2} />
    </g>
  );
}

/** Masking tape strip (aged at 85%, jagged short ends). Drawn with its top centre at (0, 0). */
function TapeStrip() {
  const d = `M${-STRIP_W / 2} 2 L-6 0 L-2 3 L3 0 L7 2.5 L${STRIP_W / 2} 0 L${STRIP_W / 2} ${STRIP_H - 2} L6 ${STRIP_H} L1 ${STRIP_H - 3} L-4 ${STRIP_H} L-8 ${STRIP_H - 2} L${-STRIP_W / 2} ${STRIP_H} Z`;
  return (
    <>
      <path d={d} fill="#E6D6B5" fillOpacity=".88" transform={MISREG} />
      <path d={d} fill="none" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={`M-6 10 L6 12 M-5 ${STRIP_H - 14} L5 ${STRIP_H - 12}`} stroke="#C29A6B" strokeWidth="1" />
    </>
  );
}

/** Gold twine: cocoa under gold, with an umber twist (spec 4.5 string). */
function Twine({ d, w = 3 }: { d: string; w?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 2.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#DDBA72" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#7C5A24" strokeWidth="1" strokeDasharray="3 3" strokeLinecap="round" />
    </>
  );
}

export type GiftLayer = 'all' | 'back' | 'front';

/**
 * One gift in local units (place it with giftAnchor + scale). `layer` splits an opened box so the next gift can
 * rise out of it: 'back' is the open top and its inside, 'front' the front and side walls.
 */
export function GiftArt({ gift, parts, layer = 'all', reduced }: { gift: GiftIndex; parts: GiftParts; layer?: GiftLayer; reduced: boolean }) {
  const pat = useSvgId(`vise-wrap-${gift}`);
  const look = GIFT_LOOK[gift];
  const box = RAMPS[look.box];
  const rib = RAMPS[look.ribbon];
  const lid = parts.lid ?? 'on';
  const showBack = layer !== 'front';
  const showFront = layer !== 'back';
  const ribbon = parts.ribbon ?? 'on';
  const ribCls = ribbon === 'leaving' ? (reduced ? 'vise-fade-out' : 'vise-ribbon-leave') : undefined;

  const tissue = (
    <g>
      <path d={`M${G.dx * 0.5 + 18} ${-G.h - 6} C30 ${-G.h - 34} 70 ${-G.h - 22} 86 ${-G.h - 40} C100 ${-G.h - 22} 140 ${-G.h - 38} 168 ${-G.h - 12} L${G.w - 6} ${-G.h - 2} Z`} fill="#FBF6EA" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={`M60 ${-G.h - 18} L70 ${-G.h - 8} M112 ${-G.h - 24} L118 ${-G.h - 10}`} stroke="#A8C8D6" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );

  return (
    <g>
      <defs>{patternFor(gift, pat)}</defs>
      {showBack && (
        <>
          {/* the open top: shadow inside, the lit back wall and tissue paper */}
          {lid === 'off' && (
            <g>
              <Inked d={opening} fill={box.side} w={2.2} />
              <path d={poly([[G.dx, -G.h - G.dy], [G.w + G.dx, -G.h - G.dy], [G.w + G.dx - 6, -G.h - G.dy + 14], [G.dx + 10, -G.h - G.dy + 14]])} fill={box.front} opacity=".75" />
              <path d={opening} fill="url(#np-hatch-cross)" opacity=".35" />
              {layer === 'all' && tissue}
            </g>
          )}
        </>
      )}
      {showFront && (
        <g>
          {/* contact shadow on the turntable */}
          {layer === 'all' && <path d={`M-6 2 L${G.w + 4} 2 L${G.w + G.dx + 8} ${-G.dy + 4} L${G.dx} ${-G.dy + 4} Z`} fill={INK} opacity=".18" />}
          <Inked d={front} fill={box.front} />
          <path d={front} fill={`url(#${pat})`} />
          <Inked d={side} fill={box.side} />
          <path d={side} fill="url(#np-hatch-ink)" opacity=".35" />
          {lid !== 'off' && <Inked d={opening} fill={box.top} w={1.5} />}
          {layer === 'front' && lid === 'off' && <path d={poly([[0, -G.h], [G.w, -G.h]])} stroke={INK} strokeWidth="2.5" />}
          {/* ribbon, tape or twine over the body */}
          {ribbon !== 'off' && gift !== 2 && (
            <g className={ribCls} key={`bands-${parts.retieKey ?? 0}`}>
              <BodyBands ramp={rib} />
            </g>
          )}
          {ribbon !== 'off' && gift === 2 && (
            <g className={ribCls}>
              <Twine d={`M${CX} ${-G.h} L${CX} 0`} />
              <Twine d={`M${G.w + G.dx * 0.5} ${-G.h - G.dy * 0.5} L${G.w + G.dx * 0.5} ${-G.dy * 0.5}`} w={2.4} />
            </g>
          )}
        </g>
      )}
      {showFront && (
        <LidGroup gift={gift} parts={parts} box={box} rib={rib} pat={pat} reduced={reduced} />
      )}
    </g>
  );
}

function LidGroup({ gift, parts, box, rib, pat, reduced }: { gift: GiftIndex; parts: GiftParts; box: Ramp; rib: Ramp; pat: string; reduced: boolean }) {
  const lid = parts.lid ?? 'on';
  const ribbon = parts.ribbon ?? 'on';
  const tied = ribbon !== 'off';
  const ribCls = ribbon === 'leaving' ? (reduced ? 'vise-fade-out' : 'vise-ribbon-leave') : undefined;
  const angle = parts.bowAngle ?? 0;
  const knots = parts.knots ?? 3;
  const end = parts.twineEnd ?? 'l';
  const peeled = parts.peeled ?? [false, false, false];
  const inv = parts.inv ?? 1;
  const retie = parts.retieKey ?? 0;
  const tug = parts.tugKey ?? 0;
  const cls = ['vise-lid', `is-${lid}`, reduced ? 'is-reduced' : ''].join(' ');
  return (
    <>
      <g className={cls}>
        <Inked d={lidSide} fill={box.side} />
        <path d={lidSide} fill="url(#np-hatch-ink)" opacity=".35" />
        <Inked d={lidTop} fill={box.top} />
        <Inked d={lidFront} fill={box.front} />
        <path d={lidFront} fill={`url(#${pat})`} />
        <path d={`M${-G.over + 3} ${LID_TOP_Y + 4} L${G.w * 0.42} ${LID_TOP_Y + 4}`} stroke={box.top} strokeWidth="2.4" strokeLinecap="round" />
        {/* lid ribbon / twine */}
        {tied && gift !== 2 && (
          <g className={ribCls} key={`lidbands-${retie}`}>
            <LidBands ramp={rib} />
          </g>
        )}
        {tied && gift === 2 && (
          <g className={ribCls}>
            <Twine d={`M${CX} ${LID_TOP_Y} L${CX} ${LID_BOT_Y}`} />
            <Twine d={`M${CX} ${LID_TOP_Y} L${CX + G.dx} ${LID_TOP_Y - G.dy}`} w={2.4} />
            <Twine d={`M${-G.over + G.dx * 0.5} ${LID_TOP_Y - G.dy * 0.5} L${G.w + G.over + G.dx * 0.5} ${LID_TOP_Y - G.dy * 0.5}`} w={2.4} />
          </g>
        )}
        {/* gift 1: the bow that rotates on every tug; gift 2: a flat snow bow under the tape */}
        {tied && gift === 0 && (
          <g transform={`translate(${KNOT.x} ${KNOT.y})`}>
            <g className={ribCls}>
              <g className={reduced ? 'vise-bow is-reduced' : 'vise-bow'} style={{ transform: `rotate(${angle}deg)` }}>
                <g key={`tug-${tug}-${retie}`} className={!reduced && tug > 0 ? 'vise-bow-pulse' : undefined}>
                  <g key={`wob-${retie}`} className={!reduced && retie > 0 ? 'vise-bow-wobble' : undefined}>
                    <Bow ramp={rib} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        )}
        {tied && gift === 1 && (
          <g transform={`translate(${KNOT.x} ${KNOT.y})`}>
            <g className={ribCls}>
              <Bow ramp={rib} flat />
              <path d="M-30 -6 L-24 -2 M24 -2 L30 -6" stroke="#A8C8D6" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        )}
        {/* gift 3: the triple knot, one bump per knot left */}
        {tied && gift === 2 && (
          <g transform={`translate(${KNOT.x} ${KNOT.y})`}>
            <g className={ribCls}>
              {Array.from({ length: Math.max(1, knots) }, (_unused, i) => i).map((i, _k, arr) => (
                <g key={`${i}-${knots}`} transform={`translate(${(i - (arr.length - 1) / 2) * 11} ${-i * 4})`}>
                  <g className={!reduced ? 'vise-knot' : undefined}>
                    <circle r="8" fill="#B98A3E" stroke={INK} strokeWidth="2.2" />
                    <path d="M-4.5 -2 C-1 -6 3 -5 4.5 0" fill="none" stroke="#DDBA72" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>
              ))}
            </g>
          </g>
        )}
        {/* the judge's PERMISSION TO OPEN stamp lands across the final lid */}
        {gift === 2 && parts.stamped && (
          <g transform={`translate(${CX + 4} ${LID_BOT_Y - 2}) rotate(-9) scale(${inv})`}>
            <g className={reduced ? undefined : 'vise-stamp-slam'}>
              <rect x="-64" y="-23" width="128" height="46" fill="#FBF6EA" fillOpacity=".35" stroke="#B23A30" strokeWidth="3.4" />
              <rect x="-59" y="-18" width="118" height="36" fill="none" stroke="#B23A30" strokeWidth="1.4" />
              <text x="0" y="-2" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="15" fill="#B23A30" letterSpacing=".6">
                PERMISSION
              </text>
              <text x="0" y="13" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="12" fill="#B23A30" letterSpacing="1.4">
                GRANTED
              </text>
            </g>
          </g>
        )}
      </g>
      {/* gift 2: three tape strips across the seam */}
      {gift === 1 && tied && lid === 'on' && (
        <g className={ribCls}>
          {STRIPS.map((st, i) => (
            <g key={`${i}-${retie}`} transform={`translate(${st.x} ${LID_BOT_Y - STRIP_H / 2 - 4}) rotate(${st.rot})`}>
              <g className={['vise-strip', peeled[i] ? 'is-peeled' : '', !peeled[i] && retie > 0 ? 'is-slap' : '', reduced ? 'is-reduced' : ''].join(' ')}>
                <TapeStrip />
              </g>
            </g>
          ))}
        </g>
      )}
      {/* gift 3: the two loose twine ends, the next one tagged PULL */}
      {gift === 2 && tied && (
        <g className={ribCls}>
          <Twine d={`M${KNOT.x - 4} ${KNOT.y + 2} C${KNOT.x - 40} ${KNOT.y + 6} ${-26} ${-G.h - 6} ${TWINE_ENDS.l.x} ${TWINE_ENDS.l.y}`} w={2.6} />
          <Twine d={`M${KNOT.x + 4} ${KNOT.y + 2} C${KNOT.x + 60} ${KNOT.y + 10} ${G.w + G.dx + 24} ${-G.h + 4} ${TWINE_ENDS.r.x} ${TWINE_ENDS.r.y}`} w={2.6} />
          <Frayed x={TWINE_ENDS.l.x} y={TWINE_ENDS.l.y} />
          <Frayed x={TWINE_ENDS.r.x} y={TWINE_ENDS.r.y} />
          <TwineTag x={end === 'l' ? TWINE_ENDS.l.x : TWINE_ENDS.r.x} y={end === 'l' ? TWINE_ENDS.l.y : TWINE_ENDS.r.y} side={end} pulls={3 - knots} inv={inv} reduced={reduced} />
        </g>
      )}
    </>
  );
}

function Frayed({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y} l-3 7 M${x} ${y} l0 8 M${x} ${y} l3 7`} stroke="#7C5A24" strokeWidth="1.6" strokeLinecap="round" />;
}

/** Small kraft tag on the twine end that must be pulled next (Shantell, as a tag should be). Kept readable on the small gift. */
function TwineTag({ x, y, side, pulls, inv, reduced }: { x: number; y: number; side: 'l' | 'r'; pulls: number; inv: number; reduced: boolean }) {
  const rot = side === 'l' ? -8 : 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${inv}) rotate(${rot})`}>
      <g key={`${side}-${pulls}`} className={reduced ? undefined : 'vise-tag-swing'}>
        <path d="M0 0 L0 7" stroke="#7C5A24" strokeWidth="1.6" />
        <Inked d="M-19 7 L19 7 L19 33 L-19 33 L-19 13 L-13 7 Z" fill="#C29A6B" w={1.8} />
        <circle cx="-11" cy="13.5" r="2.4" fill="#B98A3E" stroke={INK} strokeWidth="1" />
        <text x="3" y="27.5" textAnchor="middle" fontFamily="var(--font-hand)" fontWeight="700" fontSize="13" fill="#B23A30">
          PULL
        </text>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ the prize */

/** A gingerbread cookie, half eaten (head and one arm gone), standing on the turntable. Local origin: feet centre. */
export function GingerbreadCookie() {
  const bodyD =
    'M-18 -96 C-30 -94 -44 -98 -54 -92 C-64 -86 -60 -72 -50 -70 C-42 -68 -32 -70 -26 -66 C-28 -54 -30 -40 -38 -26 C-44 -16 -52 -6 -46 2 C-40 8 -30 4 -24 -6 C-18 -16 -10 -26 0 -26 C10 -26 18 -16 24 -6 C30 4 40 8 46 2 C52 -6 44 -16 38 -26 C30 -40 28 -54 26 -66 L30 -78 L22 -82 L26 -92 L16 -96 L18 -106 L6 -104 L2 -114 L-8 -106 Z';
  return (
    <g aria-hidden="true">
      <ellipse cx="0" cy="4" rx="58" ry="8" fill={INK} opacity=".18" />
      <path d={bodyD} fill="#C29A6B" transform={MISREG} />
      <path d="M8 -100 C20 -90 26 -70 24 -52 C30 -40 36 -24 44 -8 C40 -2 34 0 28 -8 C22 -18 14 -24 6 -26 Z" fill="#7A4E33" opacity=".55" />
      <path d={bodyD} fill="none" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      {/* icing: snow squiggles on the arm and legs, two gold-leaf buttons */}
      <path d="M-50 -82 q4 -5 8 0 q4 5 8 0 M-40 -6 q3 -5 6 0 q3 5 6 0 M28 -6 q3 -5 6 0 q3 5 6 0" fill="none" stroke="#FBF6EA" strokeWidth="3" strokeLinecap="round" />
      <circle cx="-2" cy="-70" r="4.5" fill="#B23A30" stroke={INK} strokeWidth="1.6" />
      <circle cx="-2" cy="-52" r="4.5" fill="#1F3D2B" stroke={INK} strokeWidth="1.6" />
      {/* crumbs */}
      <g fill="#C29A6B" stroke={INK} strokeWidth="1.2">
        <path d="M40 -2 l5 -2 l2 4 l-5 2 Z" />
        <path d="M54 0 l4 -1 l1 3 l-4 1 Z" />
        <path d="M-60 1 l4 -2 l2 3 l-4 2 Z" />
      </g>
      {/* bite edge highlight */}
      <path d="M-18 -96 L-8 -106 L2 -114 L6 -104 L18 -106" fill="none" stroke="#E6D6B5" strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
    </g>
  );
}

/** Six paper squares that pop from the lid on the fake opening (no confetti emoji, just paper). */
export function PaperBurst({ x, y }: { x: number; y: number }) {
  const bits = [
    { dx: -46, dy: -34, r: 20, c: '#B23A30' },
    { dx: -20, dy: -52, r: -30, c: '#B98A3E' },
    { dx: 8, dy: -58, r: 40, c: '#FBF6EA' },
    { dx: 34, dy: -46, r: -12, c: '#1F3D2B' },
    { dx: 54, dy: -22, r: 60, c: '#B98A3E' },
    { dx: -60, dy: -10, r: -50, c: '#FBF6EA' },
  ];
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      {bits.map((b, i) => (
        <g key={i} className="vise-burst-bit" style={{ '--bx': `${b.dx}px`, '--by': `${b.dy}px`, '--br': `${b.r}deg` } as CSSProperties}>
          <rect x="-4" y="-4" width="8" height="8" fill={b.c} stroke={INK} strokeWidth="1.2" />
        </g>
      ))}
    </g>
  );
}
