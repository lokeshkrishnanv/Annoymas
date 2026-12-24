import { useMemo, type ReactNode, type Ref } from 'react';
import { mulberry32, seedOf } from '../geometry';
import { useSvgId } from '../svgId';
import { FONT, INK, P, RAMP, type Ramp } from './palette';
import { ContactShadow, Cord, PropFrame, cx, f2, frameInfo, useHatch, type FrameInfo, type Hatch, type PropSvgProps } from './frame';

/*
 * Presents (spec 5.6). Oblique 3/4 construction with parametric width w, height h and depth d:
 *   front rect (0, .5d, w, h); top parallelogram (0,.5d) (.6d,0) (w+.6d,0) (w,.5d);
 *   side (w,.5d) (w+.6d,0) (w+.6d,h) (w,h+.5d).
 * Front takes the base colour, top the highlight, side the shadow. Ribbon bands are 16% of w.
 * Bow: two teardrop loops, a knot, two forked tails, outline 2.5.
 * Body, lid, ribbon and bow are separate groups (classes np-present__body / __lid / __ribbon / __bow,
 * plus data-part) so games can animate them; refs are offered too.
 */

export type PresentShape = 'cube' | 'tall' | 'flat' | 'hatbox';
export type PresentWrap = 'tartan' | 'holly' | 'stripes' | 'plain';
/** Base / ribbon pairs (spec 5.6). frost-red is for Advent only. kraft-twine is a kraft box with burgundy twine. */
export type PresentPair = 'red-gold' | 'forest-snow' | 'burgundy-gold' | 'snow-red' | 'kraft-twine' | 'gold-forest' | 'frost-red';
export type PresentLid = 'on' | 'lifted' | 'off';
export type PresentRibbon = 'tied' | 'loose' | 'none';

export const PRESENT_PAIRS: readonly PresentPair[] = ['red-gold', 'forest-snow', 'burgundy-gold', 'snow-red', 'kraft-twine', 'gold-forest', 'frost-red'];

const PAIRS: Record<PresentPair, { base: Ramp; ribbon: Ramp; twine?: boolean }> = {
  'red-gold': { base: RAMP.red, ribbon: RAMP.gold },
  'forest-snow': { base: RAMP.forest, ribbon: RAMP.snow },
  'burgundy-gold': { base: RAMP.burgundy, ribbon: RAMP.gold },
  'snow-red': { base: RAMP.snow, ribbon: RAMP.red },
  'kraft-twine': { base: RAMP.kraft, ribbon: RAMP.burgundy, twine: true },
  'gold-forest': { base: RAMP.gold, ribbon: RAMP.forest },
  'frost-red': { base: RAMP.frost, ribbon: RAMP.red },
};

/** Default box proportions per shape, in viewBox units (cube 1:1, tall 1:1.6, flat 2:0.6, hatbox a cylinder). */
export const PRESENT_SHAPES: Record<PresentShape, { w: number; h: number; d: number }> = {
  cube: { w: 80, h: 66, d: 44 },
  tall: { w: 58, h: 93, d: 36 },
  flat: { w: 112, h: 34, d: 46 },
  hatbox: { w: 86, h: 54, d: 30 },
};

export interface PresentProps extends PropSvgProps {
  shape?: PresentShape;
  /** Override the box width, height and depth (viewBox units). */
  w?: number;
  h?: number;
  d?: number;
  pair?: PresentPair;
  wrap?: PresentWrap;
  lid?: PresentLid;
  ribbon?: PresentRibbon;
  /** Draw the bow (only when the ribbon is tied). Default true. */
  bow?: boolean;
  /** Thin twine instead of a ribbon band (default true only for kraft-twine). */
  twine?: boolean;
  /** 0 to 3 masking-tape strips across the lid seam (Wrapping Vise gift 2). Each is .np-present__tape[data-tape]. */
  tapeStrips?: number;
  /** Optional kraft gift tag hanging from the bow (Shantell text, keep it short). */
  tag?: string;
  /** Cocoa contact shadow under the box. Default true. */
  shadow?: boolean;
  bodyRef?: Ref<SVGGElement>;
  lidRef?: Ref<SVGGElement>;
  ribbonRef?: Ref<SVGGElement>;
  bowRef?: Ref<SVGGElement>;
}

/* ------------------------------------------------------------------ geometry helpers */

type Pt = readonly [number, number];
const poly = (pts: readonly Pt[]) => `M${pts.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(' L')} Z`;

/** A closed path through pts whose edges wobble (hand-cut look, CoalImpostor). */
function wobblePath(pts: readonly Pt[], amp: number, seed: number): string {
  if (amp <= 0) return poly(pts);
  const r = mulberry32(seed);
  const j = () => (r() * 2 - 1) * amp;
  let d = `M${f2(pts[0][0] + j())} ${f2(pts[0][1] + j())}`;
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i % pts.length];
    const mx = (a[0] + b[0]) / 2 + j() * 1.6;
    const my = (a[1] + b[1]) / 2 + j() * 1.6;
    d += ` Q${f2(mx)} ${f2(my)} ${f2(b[0] + (i === pts.length ? 0 : j()))} ${f2(b[1] + (i === pts.length ? 0 : j()))}`;
  }
  return d + ' Z';
}

interface Faces {
  front: Pt[];
  side: Pt[];
  top: Pt[];
}

/* ------------------------------------------------------------------ wrap patterns */

interface WrapIds {
  front: string;
  side: string;
  top: string;
}

function WrapPatterns({
  ids,
  wrap,
  base,
  frontOrigin,
  sideOrigin,
  topOrigin,
  shift,
}: {
  ids: WrapIds;
  wrap: PresentWrap;
  base: Ramp;
  frontOrigin: Pt;
  sideOrigin: Pt;
  topOrigin: Pt;
  shift: number;
}) {
  if (wrap === 'plain') return null;
  const faces: Array<{ id: string; m: string; tone: 'front' | 'side' | 'top' }> = [
    { id: ids.front, m: `matrix(1 0 0 1 ${f2(frontOrigin[0] + shift)} ${f2(frontOrigin[1] + shift * 0.6)})`, tone: 'front' },
    { id: ids.side, m: `matrix(.6 -.5 0 1 ${f2(sideOrigin[0])} ${f2(sideOrigin[1] + shift * 0.6)})`, tone: 'side' },
    { id: ids.top, m: `matrix(1 0 .6 -.5 ${f2(topOrigin[0] + shift)} ${f2(topOrigin[1])})`, tone: 'top' },
  ];
  const redBase = base.base === P.red || base.base === P.burgundy;
  const forestBase = base.base === P.forest;
  return (
    <>
      {faces.map(({ id, m, tone }) => {
        if (wrap === 'tartan') {
          const line = redBase ? P.goldHi : P.red;
          return (
            <pattern key={id} id={id} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform={m}>
              <rect width="9" height="24" fill={forestBase ? P.pine : P.forest} opacity=".4" />
              <rect width="24" height="9" fill={forestBase ? P.pine : P.forest} opacity=".4" />
              <path d="M16 0 V24 M0 16 H24" stroke={line} strokeWidth="1.6" opacity={tone === 'side' ? 0.6 : 0.9} />
              <path d="M4.5 0 V24 M0 4.5 H24" stroke={INK} strokeWidth=".5" opacity=".35" />
            </pattern>
          );
        }
        if (wrap === 'holly') {
          const leaf = forestBase ? P.spruce : P.forest;
          const berry = redBase ? P.goldHi : P.red;
          const sprig = (x: number, y: number) => (
            <g transform={`translate(${x} ${y})`}>
              <path d="M0 0 C-3 -1.6 -6.6 -1 -8.4 1.4 C-5.6 2.6 -2.4 2.2 0 0 Z" fill={leaf} stroke={INK} strokeWidth=".55" />
              <path d="M0 0 C1.6 -2.8 1.4 -6.2 -0.6 -8.4 C-2 -5.6 -1.8 -2.6 0 0 Z" fill={leaf} stroke={INK} strokeWidth=".55" />
              <circle cx="1.4" cy="1.2" r="1.5" fill={berry} stroke={INK} strokeWidth=".5" />
              <circle cx="3.4" cy="-0.6" r="1.3" fill={berry} stroke={INK} strokeWidth=".5" />
              <circle cx="1.2" cy="3.4" r="1.3" fill={berry} stroke={INK} strokeWidth=".5" />
            </g>
          );
          return (
            <pattern key={id} id={id} width="28" height="28" patternUnits="userSpaceOnUse" patternTransform={m}>
              {sprig(8, 9)}
              {sprig(22, 23)}
            </pattern>
          );
        }
        /* stripes: one step darker than the face they sit on */
        const tone2 = tone === 'front' ? base.lo : tone === 'top' ? base.base : INK;
        const op = tone === 'side' ? 0.28 : base.iceShade ? 1 : 0.85;
        return (
          <pattern key={id} id={id} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform={`${m} rotate(45)`}>
            <rect width="5" height="12" fill={base.iceShade && tone !== 'side' ? P.red : tone2} opacity={op} />
          </pattern>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ bow and tag */

const BOW_L = 'M0 0 C-6 -16 -22 -22 -24 -12 C-26 -4 -14 2 0 0 Z';
const BOW_R = 'M0 0 C6 -16 22 -22 24 -12 C26 -4 14 2 0 0 Z';
const BOW_L_IN = 'M-2.4 -2.4 C-7 -11 -16.6 -15 -19 -10.6 C-20 -6.6 -12 -2.6 -2.4 -2.4 Z';
const BOW_R_IN = 'M2.4 -2.4 C7 -11 16.6 -15 19 -10.6 C20 -6.6 12 -2.6 2.4 -2.4 Z';
const TAIL_L = 'M-2.6 1.6 C-6 9 -9.6 15 -13 21 L-8.6 19.6 L-7.4 24.6 C-4.6 17 -1.6 9.6 1.6 2.6 Z';
const TAIL_R = 'M2.6 1.6 C6.4 8.6 11 13.6 15.6 18.4 L11 18.6 L10.8 23.6 C6.8 16 2.8 9 -1.2 2.8 Z';
const FLAT_BOW = 'M-14 -1.6 C-8 -4.4 -3 -3.6 0 -1 C3 -3.6 8 -4.4 14 -1.6 C9 1.6 4 2 0 1.2 C-4 2 -9 1.6 -14 -1.6 Z';

function Bow({
  x,
  y,
  scale,
  ramp,
  twine,
  flat,
  sw,
  bowRef,
  mis,
  iceUrl,
}: {
  x: number;
  y: number;
  scale: number;
  ramp: Ramp;
  twine: boolean;
  flat?: boolean;
  sw: (n: number) => number;
  bowRef?: Ref<SVGGElement>;
  mis?: string;
  iceUrl: string;
}) {
  const s = f2(scale);
  const style = { transformOrigin: `${f2(x)}px ${f2(y)}px`, transformBox: 'view-box' as const };
  if (twine) {
    const loops = 'M0 0 C-4 -11 -15 -14 -15 -6 C-15 -1 -7 0 0 0 M0 0 C4 -11 15 -14 15 -6 C15 -1 7 0 0 0 M0 0 C-3 6 -6 11 -9 15 M0 0 C3 6 7 10 10 13';
    return (
      <g ref={bowRef} className="np-present__bow" data-part="bow" style={style}>
        <g transform={`translate(${f2(x)} ${f2(y)}) scale(${s})`}>
          <path d={loops} fill="none" stroke={INK} strokeWidth={sw(2.4) / scale + 3} strokeLinecap="round" />
          <path d={loops} fill="none" stroke={ramp.base} strokeWidth={sw(2.4) / scale} strokeLinecap="round" />
          <circle r={2.6} fill={ramp.base} stroke={INK} strokeWidth={1.4} />
        </g>
      </g>
    );
  }
  const lw = sw(2.5) / scale;
  if (flat) {
    return (
      <g ref={bowRef} className="np-present__bow" data-part="bow" style={style}>
        <g transform={`translate(${f2(x)} ${f2(y)}) scale(${s})`}>
          <path d={FLAT_BOW} fill={ramp.base} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
          <path d="M-10 -0.4 H10" stroke={ramp.lo} strokeWidth={1.2} />
        </g>
      </g>
    );
  }
  return (
    <g ref={bowRef} className="np-present__bow" data-part="bow" style={style}>
      <g transform={`translate(${f2(x)} ${f2(y)}) scale(${s})`}>
        <g transform={mis ? `translate(${f2(0.9 / scale)} ${f2(0.7 / scale)})` : undefined}>
          <path d={TAIL_L} fill={ramp.lo} />
          <path d={TAIL_R} fill={ramp.base} />
          <path d={BOW_L} fill={ramp.hi} />
          <path d={BOW_R} fill={ramp.base} />
          <path d={BOW_L_IN} fill={ramp.base} />
          <path d={BOW_R_IN} fill={ramp.lo} />
          {ramp.iceShade ? <path d={BOW_R_IN} fill={iceUrl} /> : null}
          <ellipse cx={0} cy={-0.8} rx={5.2} ry={4.6} fill={ramp.base} />
        </g>
        <g fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round">
          <path d={TAIL_L} />
          <path d={TAIL_R} />
          <path d={BOW_L} />
          <path d={BOW_R} />
          <ellipse cx={0} cy={-0.8} rx={5.2} ry={4.6} />
          <path d="M-14 -9 C-11 -6 -7 -3.6 -4 -2.6 M14 -9 C11 -6 7 -3.6 4 -2.6" strokeWidth={lw * 0.55} />
        </g>
      </g>
    </g>
  );
}

/** Kraft gift tag with clipped corners, a brass eyelet, a twine loop to (ax, ay) and Shantell text. */
export function TagArt({
  x,
  y,
  w = 34,
  h = 18,
  rotate = 0,
  text,
  ax,
  ay,
  sw,
  fontSize,
  wood,
  mini,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  rotate?: number;
  text?: string;
  /** Twine anchor (where the loop is tied), in the same coordinates. */
  ax?: number;
  ay?: number;
  sw: (n: number) => number;
  fontSize?: number;
  /** Ultra lettering instead of Shantell (the BONUS? tag). */
  wood?: boolean;
  mini?: boolean;
}) {
  const c = Math.min(6, h * 0.34);
  const shape = `M${c} 0 H${w} V${h} H${c} L0 ${h - c} V${c} Z`;
  const ex = c + 2.6;
  const ey = h / 2;
  const lines = (text ?? '').split('\n');
  const fs = fontSize ?? Math.min(h * 0.52, (w - ex - 6) / Math.max(3, Math.max(...lines.map((l) => l.length))) * 1.9);
  return (
    <g className="np-tag">
      {ax !== undefined && ay !== undefined ? (
        <Cord d={`M${f2(ax)} ${f2(ay)} Q${f2((ax + x) / 2)} ${f2(Math.max(ay, y) + 6)} ${f2(x + ex)} ${f2(y + ey)}`} w={sw(1.6)} color={P.kraft} outline={sw(1.8)} />
      ) : null}
      <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${rotate} ${f2(ex)} ${f2(ey)})`}>
        <path d={shape} fill={P.kraft} />
        {!mini ? <path d={`M${w - 0.6} 1 V${h - 1} L${w - 4} ${h - 1} V1 Z`} fill={P.saddle} opacity={0.35} /> : null}
        <path d={shape} fill="none" stroke={INK} strokeWidth={sw(1.6)} strokeLinejoin="round" />
        <circle cx={ex} cy={ey} r={2.6} fill={P.gold} stroke={INK} strokeWidth={sw(1.1)} />
        <circle cx={ex} cy={ey} r={1} fill={P.umber} />
        {text && !mini ? (
          <text
            className={wood ? undefined : 'hand'}
            x={f2(ex + 4 + (w - ex - 4) / 2)}
            y={f2(ey - ((lines.length - 1) * fs * 0.55))}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={f2(fs)}
            fill={INK}
            style={wood ? { fontFamily: FONT.wood } : { fontWeight: 700 }}
          >
            {lines.map((l, i) => (
              <tspan key={i} x={f2(ex + 4 + (w - ex - 4) / 2)} dy={i === 0 ? 0 : f2(fs * 1.1)}>
                {l}
              </tspan>
            ))}
          </text>
        ) : null}
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ the present */

interface ArtOptions {
  shape: PresentShape;
  w: number;
  h: number;
  d: number;
  base: Ramp;
  ribbon: Ramp;
  wrap: PresentWrap;
  lid: PresentLid;
  ribbonState: PresentRibbon;
  bow: boolean;
  twine: boolean;
  tapeStrips: number;
  tag?: string;
  shadow: boolean;
  /** CoalImpostor tells */
  wobble?: number;
  wobbleSeed?: number;
  patternShift?: number;
  flatBow?: boolean;
  tagWood?: boolean;
  facets?: boolean;
}

interface Layout {
  W: number;
  H: number;
  OX: number;
  OY: number;
}

function tagSize(w: number) {
  const tw = Math.max(30, Math.min(48, w * 0.46));
  return { tw, th: tw * 0.5 };
}

function layoutFor(o: ArtOptions): Layout {
  const bowScale = Math.max(0.6, Math.min(1.3, o.w / 64));
  const bowH = o.ribbonState === 'tied' && o.bow ? 22 * bowScale : 4;
  const lift = o.lid === 'lifted' ? Math.max(20, o.h * 0.42) + 8 : 0;
  const top = 6 + bowH + lift;
  const tagExtra = o.tag ? tagSize(o.w).tw + 4 : 0;
  const left = o.lid === 'lifted' ? 11 : 7;
  if (o.shape === 'hatbox') {
    const ry = o.d / 2;
    return { W: left + o.w + 9 + tagExtra, H: top + ry * 2 + o.h + 12, OX: left, OY: top };
  }
  return { W: left + o.w + o.d * 0.6 + 8 + tagExtra, H: top + o.d * 0.5 + o.h + 12, OX: left, OY: top };
}

function PresentArt({
  o,
  L,
  fi,
  H,
  ids,
  bodyRef,
  lidRef,
  ribbonRef,
  bowRef,
  extra,
}: {
  o: ArtOptions;
  L: Layout;
  fi: FrameInfo;
  H: Hatch;
  ids: { wrap: WrapIds; lidWrap: WrapIds; clip: string };
  bodyRef?: Ref<SVGGElement>;
  lidRef?: Ref<SVGGElement>;
  ribbonRef?: Ref<SVGGElement>;
  bowRef?: Ref<SVGGElement>;
  extra?: ReactNode;
}) {
  if (o.shape === 'hatbox') return <HatboxArt o={o} L={L} fi={fi} H={H} ids={ids} bodyRef={bodyRef} lidRef={lidRef} ribbonRef={ribbonRef} bowRef={bowRef} extra={extra} />;
  const { w, h, d } = o;
  const { OX, OY } = L;
  const sw = (n: number) => fi.ink(n * 0.86);
  const mini = fi.mini;
  const P3 = (x: number, y: number, z: number): Pt => [OX + x + 0.6 * z, OY + 0.5 * d + y - 0.5 * z];
  const wob = o.wobble ?? 0;
  const seed = o.wobbleSeed ?? 7;
  const path = (pts: Pt[], k: number) => wobblePath(pts, wob, seed + k);

  const lidOn = o.lid !== 'off';
  const lh = o.shape === 'flat' ? Math.max(9, h * 0.38) : Math.max(9, Math.min(17, h * 0.24));
  const ov = 2.6;
  const yt = 1.6;
  const lift = o.lid === 'lifted' ? Math.max(20, h * 0.42) : 0;

  const body: Faces = {
    front: [P3(0, 0, 0), P3(w, 0, 0), P3(w, h, 0), P3(0, h, 0)],
    side: [P3(w, 0, 0), P3(w, 0, d), P3(w, h, d), P3(w, h, 0)],
    top: [P3(0, 0, 0), P3(0, 0, d), P3(w, 0, d), P3(w, 0, 0)],
  };
  const lidF: Faces = {
    front: [P3(-ov, -yt, -ov), P3(w + ov, -yt, -ov), P3(w + ov, lh - yt, -ov), P3(-ov, lh - yt, -ov)],
    side: [P3(w + ov, -yt, -ov), P3(w + ov, -yt, d + ov), P3(w + ov, lh - yt, d + ov), P3(w + ov, lh - yt, -ov)],
    top: [P3(-ov, -yt, -ov), P3(-ov, -yt, d + ov), P3(w + ov, -yt, d + ov), P3(w + ov, -yt, -ov)],
  };

  const shade = o.base;
  const wrapOn = o.wrap !== 'plain' && !mini;

  /* ribbon geometry */
  const b = w * 0.16;
  const b2 = Math.min(b, d * 0.7);
  const x1 = w / 2 - b / 2;
  const x2 = w / 2 + b / 2;
  const z1 = d / 2 - b2 / 2;
  const z2 = d / 2 + b2 / 2;
  const bodyTopY = lidOn && o.lid === 'on' ? lh - yt : 0;
  const tied = o.ribbonState === 'tied';
  const loose = o.ribbonState === 'loose';

  const faceSet = (f: Faces, wrapIds: WrapIds, k: number, open: boolean) => (
    <>
      <g transform={fi.mis}>
        <path d={path(f.front, k)} fill={shade.base} />
        {wrapOn ? <path d={path(f.front, k)} fill={`url(#${wrapIds.front})`} /> : null}
        <path d={path(f.side, k + 1)} fill={shade.lo} />
        {wrapOn ? <path d={path(f.side, k + 1)} fill={`url(#${wrapIds.side})`} /> : null}
        {!mini ? <path d={path(f.side, k + 1)} fill={H.url(shade.iceShade ? 'ice' : 'ink')} opacity={shade.iceShade ? 1 : 0.22} /> : null}
        {!open ? (
          <>
            <path d={path(f.top, k + 2)} fill={shade.hi} />
            {wrapOn ? <path d={path(f.top, k + 2)} fill={`url(#${wrapIds.top})`} /> : null}
          </>
        ) : null}
      </g>
    </>
  );

  const outline = (f: Faces, k: number, open: boolean) => (
    <g fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      {!open ? <path d={path(f.top, k + 2)} strokeWidth={sw(2)} /> : null}
      <path d={path(f.side, k + 1)} strokeWidth={sw(2)} />
      <path d={path(f.front, k)} strokeWidth={sw(2.2)} />
      <path d={path([f.front[0], f.top[1], f.top[2], f.side[2], f.front[2], f.front[3]], k + 5)} strokeWidth={sw(3)} />
    </g>
  );

  /* interior when the lid is lifted or off */
  const open = o.lid !== 'on';
  const interior = open ? (
    <g>
      <clipPath id={ids.clip}>
        <path d={poly(body.top)} />
      </clipPath>
      <g clipPath={`url(#${ids.clip})`}>
        <path d={poly(body.top)} fill={P.umber} />
        <path d={poly([P3(0, 0, d), P3(w, 0, d), P3(w, d * 0.75, d), P3(0, d * 0.75, d)])} fill={shade.lo} />
        <path d={poly([P3(0, 0, 0), P3(0, 0, d), P3(0, d * 0.8, d), P3(0, d * 0.8, 0)])} fill={P.night} opacity={0.55} />
        {!mini ? <path d={poly(body.top)} fill={H.url('cross')} opacity={0.35} /> : null}
      </g>
      <path d={poly(body.top)} fill="none" stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" />
    </g>
  ) : null;

  /* bands */
  const ribbonCol = o.ribbon;
  const bandBodyFront: Pt[] = [P3(x1, bodyTopY, 0), P3(x2, bodyTopY, 0), P3(x2, h, 0), P3(x1, h, 0)];
  const bandBodySide: Pt[] = [P3(w, bodyTopY, z1), P3(w, bodyTopY, z2), P3(w, h, z2), P3(w, h, z1)];
  const bandLidFront: Pt[] = [P3(x1, -yt, -ov), P3(x2, -yt, -ov), P3(x2, lh - yt, -ov), P3(x1, lh - yt, -ov)];
  const bandLidSide: Pt[] = [P3(w + ov, -yt, z1), P3(w + ov, -yt, z2), P3(w + ov, lh - yt, z2), P3(w + ov, lh - yt, z1)];
  const bandLidTop1: Pt[] = [P3(x1, -yt, -ov), P3(x1, -yt, d + ov), P3(x2, -yt, d + ov), P3(x2, -yt, -ov)];
  const bandLidTop2: Pt[] = [P3(-ov, -yt, z1), P3(-ov, -yt, z2), P3(w + ov, -yt, z2), P3(w + ov, -yt, z1)];

  const band = (pts: Pt[], fill: string, key: string) => (
    <g key={key}>
      <path d={poly(pts)} fill={fill} transform={fi.mis} />
      {ribbonCol.iceShade && fill === ribbonCol.lo ? <path d={poly(pts)} fill={H.url('ice')} transform={fi.mis} /> : null}
      <path d={poly(pts)} fill="none" stroke={INK} strokeWidth={sw(1.6)} strokeLinejoin="round" />
    </g>
  );
  const twineLine = (a: Pt, c: Pt, key: string) => (
    <Cord key={key} d={`M${f2(a[0])} ${f2(a[1])} L${f2(c[0])} ${f2(c[1])}`} w={sw(2.4)} color={ribbonCol.base} outline={sw(2.4)} dash={mini ? undefined : '3 2'} />
  );

  const bodyRibbon: ReactNode[] = [];
  const lidRibbon: ReactNode[] = [];
  if (tied) {
    if (o.twine) {
      bodyRibbon.push(twineLine(P3(w / 2, bodyTopY, 0), P3(w / 2, h, 0), 'bf'));
      bodyRibbon.push(twineLine(P3(w, bodyTopY, d / 2), P3(w, h, d / 2), 'bs'));
      if (lidOn) {
        lidRibbon.push(twineLine(P3(w / 2, -yt, -ov), P3(w / 2, lh - yt, -ov), 'lf'));
        lidRibbon.push(twineLine(P3(w + ov, -yt, d / 2), P3(w + ov, lh - yt, d / 2), 'ls'));
        lidRibbon.push(twineLine(P3(w / 2, -yt, -ov), P3(w / 2, -yt, d + ov), 'lt1'));
        lidRibbon.push(twineLine(P3(-ov, -yt, d / 2), P3(w + ov, -yt, d / 2), 'lt2'));
      }
    } else {
      bodyRibbon.push(band(bandBodyFront, ribbonCol.base, 'bf'));
      bodyRibbon.push(band(bandBodySide, ribbonCol.lo, 'bs'));
      if (lidOn) {
        lidRibbon.push(band(bandLidFront, ribbonCol.base, 'lf'));
        lidRibbon.push(band(bandLidSide, ribbonCol.lo, 'ls'));
        lidRibbon.push(band(bandLidTop2, ribbonCol.hi, 'lt2'));
        lidRibbon.push(band(bandLidTop1, ribbonCol.hi, 'lt1'));
      }
    }
  } else if (loose && !o.twine) {
    /* the ribbon slipped off: one flat band hanging down the front, one lying on the floor, V-cut ends */
    const fy = OY + 0.5 * d;
    const bw = Math.max(5, b * 0.8);
    const hang = `M${f2(OX + w * 0.46)} ${f2(fy + (lidOn ? lh : 0) - 1)} C${f2(OX + w * 0.5)} ${f2(fy + h * 0.45)} ${f2(OX + w * 0.4)} ${f2(fy + h * 0.75)} ${f2(OX + w * 0.46)} ${f2(fy + h + 3)}`;
    const floor = `M${f2(OX + w * 0.46)} ${f2(fy + h + 3)} C${f2(OX + w * 0.56)} ${f2(fy + h + 8)} ${f2(OX + w * 0.8)} ${f2(fy + h + 4)} ${f2(OX + w * 1.02)} ${f2(fy + h + 7)}`;
    const vcut = (x: number, y: number, dir: 1 | -1) =>
      `M${f2(x)} ${f2(y - bw / 2)} L${f2(x + dir * bw * 0.9)} ${f2(y - bw / 2)} L${f2(x + dir * bw * 0.35)} ${f2(y)} L${f2(x + dir * bw * 0.9)} ${f2(y + bw / 2)} L${f2(x)} ${f2(y + bw / 2)} Z`;
    bodyRibbon.push(
      <g key="loose">
        <path d={hang} fill="none" stroke={INK} strokeWidth={bw + sw(3.4)} />
        <path d={hang} fill="none" stroke={ribbonCol.base} strokeWidth={bw} />
        <path d={floor} fill="none" stroke={INK} strokeWidth={bw + sw(3.4)} />
        <path d={floor} fill="none" stroke={ribbonCol.hi} strokeWidth={bw} />
        <path d={vcut(OX + w * 1.02, fy + h + 7, 1)} fill={ribbonCol.hi} stroke={INK} strokeWidth={sw(1.7)} strokeLinejoin="round" />
        <path d={`M${f2(OX + w * 0.46)} ${f2(fy + h + 3)} m${f2(-bw / 2)} 0 h${f2(bw)}`} stroke={ribbonCol.lo} strokeWidth={sw(2)} />
      </g>,
    );
  } else if (loose && o.twine) {
    const fy = OY + 0.5 * d;
    bodyRibbon.push(
      <Cord
        key="t"
        d={`M${f2(OX + w * 0.3)} ${f2(fy + h + 6)} C${f2(OX + w * 0.4)} ${f2(fy + h * 0.6)} ${f2(OX + w * 0.7)} ${f2(fy + h * 1.1)} ${f2(OX + w * 0.95)} ${f2(fy + h + 7)}`}
        w={sw(2.4)}
        color={ribbonCol.base}
        outline={sw(2.4)}
      />,
    );
  }

  /* tape strips across the lid seam */
  const tapes: ReactNode[] = [];
  const nTape = Math.max(0, Math.min(3, Math.round(o.tapeStrips)));
  if (nTape > 0 && o.lid === 'on') {
    const xs = [0.2, 0.5, 0.8].slice(0, 3);
    for (let i = 0; i < nTape; i++) {
      const tx = w * xs[i];
      const tw = Math.max(8, w * 0.12);
      const a = P3(tx - tw / 2, lh - yt - 7, -ov);
      const pts: Pt[] = [a, [a[0] + tw, a[1] - 0.6], [a[0] + tw + 0.8, a[1] + 15], [a[0] + 0.4, a[1] + 15.6]];
      tapes.push(
        <g key={i} className="np-present__tape" data-tape={i} data-part="tape">
          <path d={poly(pts)} fill={P.aged} opacity={0.88} />
          <path d={poly(pts)} fill="none" stroke={INK} strokeWidth={sw(0.9)} opacity={0.45} />
        </g>,
      );
    }
  }

  /* bow position on the lid top (or the body top) */
  const knot = lidOn ? P3(w / 2, -yt, d / 2) : P3(w / 2, 0, d / 2);
  const bowScale = Math.max(0.6, Math.min(1.3, w / 64));
  const bowNode =
    tied && o.bow ? (
      <Bow x={knot[0]} y={knot[1]} scale={bowScale} ramp={ribbonCol} twine={o.twine} flat={o.flatBow} sw={sw} bowRef={bowRef} mis={fi.mis} iceUrl={H.url('ice')} />
    ) : null;

  /* the one snow highlight: a short glint along the lid's (or body's) front top edge */
  const gl = lidOn ? lidF.front[0] : body.front[0];
  const glint = !mini && !o.wobble ? (
    <path d={`M${f2(gl[0] + 3)} ${f2(gl[1] + 2.2)} L${f2(gl[0] + 3 + w * 0.22)} ${f2(gl[1] + 2.2)}`} stroke={P.snow} strokeWidth={sw(2)} strokeLinecap="round" opacity={0.7} />
  ) : null;

  const facets = o.facets ? (
    <g>
      <path d={poly([P3(w * 0.06, h * 0.3, 0), P3(w * 0.3, h * 0.3, 0), P3(w * 0.06, h * 0.86, 0)])} fill={P.goldHi} transform={fi.mis} />
      <path d={poly([P3(w * 0.66, h * 0.9, 0), P3(w * 0.92, h * 0.56, 0), P3(w * 0.92, h * 0.9, 0)])} fill={P.goldHi} transform={fi.mis} />
    </g>
  ) : null;

  const lidStyle = { transformOrigin: `${f2(lidF.front[3][0])}px ${f2(lidF.front[3][1])}px`, transformBox: 'view-box' as const };
  const lidTransform = o.lid === 'lifted' ? `translate(-2 ${f2(-lift)}) rotate(-7 ${f2(lidF.front[3][0])} ${f2(lidF.front[3][1])})` : undefined;

  const ts = tagSize(w);
  const tagNode = o.tag ? (
    <TagArt
      x={P3(w + ov, 0, 0)[0] + 3}
      y={P3(w + ov, lh, 0)[1] + 3}
      w={ts.tw}
      h={ts.th}
      rotate={12}
      text={o.tag}
      ax={knot[0] + 6}
      ay={knot[1] + 1}
      sw={sw}
      wood={o.tagWood}
      mini={mini}
    />
  ) : null;

  return (
    <>
      {o.shadow ? <ContactShadow cx={P3(w / 2, h, d / 2)[0]} cy={P3(w / 2, h, d / 2)[1] + 2} rx={(w + 0.6 * d) * 0.56} ry={d * 0.3 + 3} /> : null}
      <g ref={bodyRef} className="np-present__body" data-part="body">
        {faceSet(body, ids.wrap, 1, open)}
        {interior}
        {outline(body, 1, open)}
        {facets}
        {!lidOn ? glint : null}
        {extra}
      </g>
      <g ref={ribbonRef} className="np-present__ribbon" data-part="ribbon">
        {bodyRibbon}
      </g>
      {lidOn ? (
        <g ref={lidRef} className="np-present__lid" data-part="lid" style={lidStyle}>
          <g transform={lidTransform}>
            {faceSet(lidF, ids.lidWrap, 11, false)}
            {outline(lidF, 11, false)}
            {glint}
            <g className="np-present__ribbon-lid" data-part="ribbon-lid">
              {lidRibbon}
            </g>
            {tapes}
            {bowNode}
          </g>
        </g>
      ) : (
        bowNode
      )}
      {tagNode}
    </>
  );
}

function HatboxArt({
  o,
  L,
  fi,
  H,
  ids,
  bodyRef,
  lidRef,
  ribbonRef,
  bowRef,
  extra,
}: {
  o: ArtOptions;
  L: Layout;
  fi: FrameInfo;
  H: Hatch;
  ids: { wrap: WrapIds; lidWrap: WrapIds; clip: string };
  bodyRef?: Ref<SVGGElement>;
  lidRef?: Ref<SVGGElement>;
  ribbonRef?: Ref<SVGGElement>;
  bowRef?: Ref<SVGGElement>;
  extra?: ReactNode;
}) {
  const { w, h } = o;
  const sw = (n: number) => fi.ink(n * 0.86);
  const mini = fi.mini;
  const rx = w / 2;
  const ry = o.d / 2;
  const cxm = L.OX + rx;
  const ytop = L.OY + ry;
  const ybot = ytop + h;
  const lidOn = o.lid !== 'off';
  const lh = Math.max(9, Math.min(16, h * 0.26));
  const ov = 2.6;
  const lift = o.lid === 'lifted' ? Math.max(20, h * 0.42) : 0;
  const shade = o.base;

  const cyl = (y0: number, y1: number, r: number, rr: number) =>
    `M${f2(cxm - r)} ${f2(y0)} L${f2(cxm - r)} ${f2(y1)} A${f2(r)} ${f2(rr)} 0 0 0 ${f2(cxm + r)} ${f2(y1)} L${f2(cxm + r)} ${f2(y0)} A${f2(r)} ${f2(rr)} 0 0 1 ${f2(cxm - r)} ${f2(y0)} Z`;
  const bodyD = cyl(ytop, ybot, rx, ry);
  const lidTop = ytop - 2;
  const lidD = cyl(lidTop, lidTop + lh, rx + ov, ry + ov * 0.4);
  const topEllipse = (y: number, r: number, rr: number) => ({ cx: cxm, cy: y, rx: r, ry: rr });
  const lidTopE = topEllipse(lidTop, rx + ov, ry + ov * 0.4);
  const bodyTopE = topEllipse(ytop, rx, ry);

  const shadeBand = (y0: number, y1: number, r: number, rr: number) =>
    `M${f2(cxm + r * 0.42)} ${f2(y0 + rr * 0.9)} L${f2(cxm + r * 0.42)} ${f2(y1 + rr * 0.9)} A${f2(r)} ${f2(rr)} 0 0 0 ${f2(cxm + r)} ${f2(y1)} L${f2(cxm + r)} ${f2(y0)} A${f2(r)} ${f2(rr)} 0 0 1 ${f2(cxm + r * 0.42)} ${f2(y0 + rr * 0.9)} Z`;
  const hiBand = (y0: number, y1: number, r: number, rr: number) =>
    `M${f2(cxm - r * 0.84)} ${f2(y0 + rr * 0.55)} L${f2(cxm - r * 0.84)} ${f2(y1 + rr * 0.55)} L${f2(cxm - r * 0.62)} ${f2(y1 + rr * 0.78)} L${f2(cxm - r * 0.62)} ${f2(y0 + rr * 0.78)} Z`;

  const wrapOn = o.wrap !== 'plain' && !mini;
  const b = w * 0.16;
  const tied = o.ribbonState === 'tied';
  const ribbonCol = o.ribbon;
  const bodyBandTop = lidOn && o.lid === 'on' ? lidTop + lh : ytop;

  const knotY = lidOn ? lidTop : ytop;
  const bowScale = Math.max(0.6, Math.min(1.3, w / 64));
  const open = o.lid !== 'on';
  const lidTransform = o.lid === 'lifted' ? `translate(-2 ${f2(-lift)}) rotate(-6 ${f2(cxm - rx)} ${f2(lidTop + lh)})` : undefined;

  return (
    <>
      {o.shadow ? <ContactShadow cx={cxm} cy={ybot + ry * 0.55} rx={rx * 1.12} ry={ry * 0.7 + 2} /> : null}
      <g ref={bodyRef} className="np-present__body" data-part="body">
        <g transform={fi.mis}>
          <path d={bodyD} fill={shade.base} />
          {wrapOn ? <path d={bodyD} fill={`url(#${ids.wrap.front})`} /> : null}
          <path d={shadeBand(ytop, ybot, rx, ry)} fill={shade.lo} opacity={0.9} />
          {!mini ? <path d={shadeBand(ytop, ybot, rx, ry)} fill={H.url(shade.iceShade ? 'ice' : 'ink')} opacity={shade.iceShade ? 1 : 0.22} /> : null}
          {!mini && !shade.iceShade ? <path d={hiBand(ytop, ybot, rx, ry)} fill={shade.hi} opacity={0.8} /> : null}
        </g>
        {open ? (
          <g>
            <ellipse {...bodyTopE} fill={P.umber} />
            <path d={`M${f2(cxm - rx)} ${f2(ytop)} A${f2(rx)} ${f2(ry)} 0 0 1 ${f2(cxm + rx)} ${f2(ytop)} A${f2(rx)} ${f2(ry * 0.5)} 0 0 0 ${f2(cxm - rx)} ${f2(ytop)} Z`} fill={shade.lo} />
            <ellipse {...bodyTopE} fill="none" stroke={INK} strokeWidth={sw(2)} />
          </g>
        ) : null}
        <path d={bodyD} fill="none" stroke={INK} strokeWidth={sw(2.8)} strokeLinejoin="round" />
        {extra}
      </g>
      <g ref={ribbonRef} className="np-present__ribbon" data-part="ribbon">
        {tied ? (
          o.twine ? (
            <Cord d={`M${f2(cxm)} ${f2(bodyBandTop)} V${f2(ybot + ry)}`} w={sw(2.4)} color={ribbonCol.base} outline={sw(2.4)} dash={mini ? undefined : '3 2'} />
          ) : (
            <g>
              <path
                d={`M${f2(cxm - b / 2)} ${f2(bodyBandTop + ry * 0.98)} H${f2(cxm + b / 2)} V${f2(ybot + ry * 0.98)} H${f2(cxm - b / 2)} Z`}
                fill={ribbonCol.base}
                transform={fi.mis}
              />
              <path d={`M${f2(cxm - b / 2)} ${f2(bodyBandTop + ry * 0.98)} H${f2(cxm + b / 2)} V${f2(ybot + ry * 0.98)} H${f2(cxm - b / 2)} Z`} fill="none" stroke={INK} strokeWidth={sw(1.6)} />
            </g>
          )
        ) : null}
      </g>
      {lidOn ? (
        <g ref={lidRef} className="np-present__lid" data-part="lid" style={{ transformOrigin: `${f2(cxm - rx)}px ${f2(lidTop + lh)}px`, transformBox: 'view-box' }}>
          <g transform={lidTransform}>
          <g transform={fi.mis}>
            <path d={lidD} fill={shade.base} />
            {wrapOn ? <path d={lidD} fill={`url(#${ids.lidWrap.front})`} /> : null}
            <path d={shadeBand(lidTop, lidTop + lh, rx + ov, ry + ov * 0.4)} fill={shade.lo} opacity={0.9} />
            <ellipse {...lidTopE} fill={shade.hi} />
            {wrapOn ? <ellipse {...lidTopE} fill={`url(#${ids.lidWrap.top})`} /> : null}
          </g>
          <path d={lidD} fill="none" stroke={INK} strokeWidth={sw(2.6)} strokeLinejoin="round" />
          <ellipse {...lidTopE} fill="none" stroke={INK} strokeWidth={sw(2)} />
          {!mini ? (
            <path
              d={`M${f2(cxm - rx * 0.86)} ${f2(lidTop - ry * 0.28)} A${f2(rx + ov)} ${f2(ry + ov * 0.4)} 0 0 1 ${f2(cxm - rx * 0.2)} ${f2(lidTop - ry - 0.4)}`}
              fill="none"
              stroke={P.snow}
              strokeWidth={sw(2)}
              strokeLinecap="round"
              opacity={0.7}
            />
          ) : null}
          {tied ? (
            <g className="np-present__ribbon-lid" data-part="ribbon-lid">
              {o.twine ? (
                <>
                  <Cord d={`M${f2(cxm)} ${f2(lidTop + ry + ov * 0.4)} V${f2(lidTop + lh + ry)}`} w={sw(2.4)} color={ribbonCol.base} outline={sw(2.4)} />
                  <Cord d={`M${f2(cxm)} ${f2(lidTop - ry)} V${f2(lidTop + ry)} M${f2(cxm - rx - ov)} ${f2(lidTop)} H${f2(cxm + rx + ov)}`} w={sw(2.4)} color={ribbonCol.base} outline={sw(2.4)} />
                </>
              ) : (
                <>
                  <path d={`M${f2(cxm - b / 2)} ${f2(lidTop + ry)} H${f2(cxm + b / 2)} V${f2(lidTop + lh + ry)} H${f2(cxm - b / 2)} Z`} fill={ribbonCol.base} stroke={INK} strokeWidth={sw(1.6)} />
                  <clipPath id={ids.clip}>
                    <ellipse {...lidTopE} />
                  </clipPath>
                  <g clipPath={`url(#${ids.clip})`}>
                    <path d={`M${f2(cxm - b / 2)} ${f2(lidTop - ry - ov)} H${f2(cxm + b / 2)} V${f2(lidTop + ry + ov)} H${f2(cxm - b / 2)} Z`} fill={ribbonCol.hi} stroke={INK} strokeWidth={sw(1.6)} />
                    <path d={`M${f2(cxm - rx - ov - 2)} ${f2(lidTop - b * 0.26)} H${f2(cxm + rx + ov + 2)} V${f2(lidTop + b * 0.26)} H${f2(cxm - rx - ov - 2)} Z`} fill={ribbonCol.hi} stroke={INK} strokeWidth={sw(1.6)} />
                  </g>
                  <ellipse {...lidTopE} fill="none" stroke={INK} strokeWidth={sw(2)} />
                </>
              )}
            </g>
          ) : null}
          {tied && o.bow ? <Bow x={cxm} y={knotY} scale={bowScale} ramp={ribbonCol} twine={o.twine} flat={o.flatBow} sw={sw} bowRef={bowRef} mis={fi.mis} iceUrl={H.url('ice')} /> : null}
          </g>
        </g>
      ) : tied && o.bow ? (
        <Bow x={cxm} y={knotY} scale={bowScale} ramp={ribbonCol} twine={o.twine} flat={o.flatBow} sw={sw} bowRef={bowRef} mis={fi.mis} iceUrl={H.url('ice')} />
      ) : null}
    </>
  );
}

function usePresentIds() {
  const a = useSvgId('npw');
  return useMemo(
    () => ({
      wrap: { front: `${a}-f`, side: `${a}-s`, top: `${a}-t` },
      lidWrap: { front: `${a}-lf`, side: `${a}-ls`, top: `${a}-lt` },
      clip: `${a}-clip`,
    }),
    [a],
  );
}

function wrapDefs(o: ArtOptions, L: Layout, ids: { wrap: WrapIds; lidWrap: WrapIds }) {
  if (o.wrap === 'plain') return null;
  const { d } = o;
  const P3 = (x: number, y: number, z: number): Pt => [L.OX + x + 0.6 * z, L.OY + 0.5 * d + y - 0.5 * z];
  const shift = o.patternShift ?? 0;
  if (o.shape === 'hatbox') {
    const o2: Pt = [L.OX, L.OY];
    return (
      <>
        <WrapPatterns ids={ids.wrap} wrap={o.wrap} base={o.base} frontOrigin={o2} sideOrigin={o2} topOrigin={o2} shift={shift} />
        <WrapPatterns ids={ids.lidWrap} wrap={o.wrap} base={o.base} frontOrigin={[o2[0] + 5, o2[1]]} sideOrigin={o2} topOrigin={o2} shift={shift} />
      </>
    );
  }
  return (
    <>
      <WrapPatterns ids={ids.wrap} wrap={o.wrap} base={o.base} frontOrigin={P3(0, 0, 0)} sideOrigin={P3(o.w, 0, 0)} topOrigin={P3(0, 0, 0)} shift={shift} />
      <WrapPatterns ids={ids.lidWrap} wrap={o.wrap} base={o.base} frontOrigin={P3(-2.6, -1.6, -2.6)} sideOrigin={P3(o.w + 2.6, -1.6, -2.6)} topOrigin={P3(-2.6, -1.6, -2.6)} shift={shift} />
    </>
  );
}

function resolveOptions(p: {
  shape?: PresentShape;
  w?: number;
  h?: number;
  d?: number;
  pair?: PresentPair;
  wrap?: PresentWrap;
  lid?: PresentLid;
  ribbon?: PresentRibbon;
  bow?: boolean;
  twine?: boolean;
  tapeStrips?: number;
  tag?: string;
  shadow?: boolean;
}): ArtOptions {
  const shape = p.shape ?? 'cube';
  const dims = PRESENT_SHAPES[shape];
  const pair = PAIRS[p.pair ?? 'red-gold'];
  return {
    shape,
    w: p.w ?? dims.w,
    h: p.h ?? dims.h,
    d: p.d ?? dims.d,
    base: pair.base,
    ribbon: pair.ribbon,
    wrap: p.wrap ?? 'plain',
    lid: p.lid ?? 'on',
    ribbonState: p.ribbon ?? 'tied',
    bow: p.bow ?? true,
    twine: p.twine ?? !!pair.twine,
    tapeStrips: p.tapeStrips ?? 0,
    tag: p.tag,
    shadow: p.shadow ?? true,
  };
}

export function Present({
  shape,
  w,
  h,
  d,
  pair,
  wrap,
  lid,
  ribbon,
  bow,
  twine,
  tapeStrips,
  tag,
  shadow,
  bodyRef,
  lidRef,
  ribbonRef,
  bowRef,
  ...p
}: PresentProps) {
  const o = resolveOptions({ shape, w, h, d, pair, wrap, lid, ribbon, bow, twine, tapeStrips, tag, shadow });
  const L = layoutFor(o);
  const fi = frameInfo(p, L.W, L.H, Math.round(L.W * 1.1));
  const H = useHatch(p.standalone);
  const ids = usePresentIds();
  const art = <PresentArt o={o} L={L} fi={fi} H={H} ids={ids} bodyRef={bodyRef} lidRef={lidRef} ribbonRef={ribbonRef} bowRef={bowRef} />;
  return (
    <PropFrame
      name="present"
      vb={[Math.round(L.W * 100) / 100, Math.round(L.H * 100) / 100]}
      def={Math.round(L.W * 1.1)}
      mods={cx(`np-present--${o.shape}`, `np-present--lid-${o.lid}`, `np-present--ribbon-${o.ribbonState}`)}
      data={{ shape: o.shape, lid: o.lid, ribbon: o.ribbonState }}
      {...p}
    >
      <defs>
        {wrapDefs(o, L, ids)}
        {H.defs()}
      </defs>
      {art}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ coal in a trench coat */

export interface CoalImpostorProps extends PropSvgProps {
  /** The disguise colour (the ribbon is always umber with a flat bow). Default red-gold. */
  pair?: PresentPair;
  wrap?: PresentWrap;
  /** Soot puff every 0.9 s (off in reduced motion). Default true. */
  puff?: boolean;
  /** Seed for the wobble, so two impostors on screen differ. */
  seed?: string;
}

/**
 * Coal impostor (Chimney Drop): a wobbly box, the wrap misaligned by 4 units, an umber ribbon with a flat
 * unlooped bow, two soot specks, a kraft tag reading C0AL (with a zero) and a soot puff every 0.9 s.
 */
export function CoalImpostor({ pair = 'red-gold', wrap = 'stripes', puff = true, seed = 'coal', ...p }: CoalImpostorProps) {
  const base = resolveOptions({ shape: 'cube', pair, wrap });
  const o: ArtOptions = {
    ...base,
    ribbon: { base: P.umber, hi: P.walnut, lo: P.night },
    flatBow: true,
    wobble: 1.8,
    wobbleSeed: seedOf(seed) % 997,
    patternShift: 4,
    tag: 'C0AL',
  };
  const L = layoutFor(o);
  const extraTop = 26;
  const L2: Layout = { ...L, OY: L.OY + extraTop, H: L.H + extraTop };
  const fi = frameInfo(p, L2.W, L2.H, Math.round(L2.W * 1.1));
  const H = useHatch(p.standalone);
  const ids = usePresentIds();
  const P3 = (x: number, y: number, z: number): Pt => [L2.OX + x + 0.6 * z, L2.OY + 0.5 * o.d + y - 0.5 * z];
  const s1 = P3(o.w * 0.22, o.h * 0.7, 0);
  const s2 = P3(o.w * 0.72, o.h * 0.38, 0);
  const specks = (
    <g fill={INK}>
      <path d={`M${f2(s1[0])} ${f2(s1[1])} c1.6 -1.8 4 -1 3.6 1 c-0.4 2 -3 2.4 -3.6 -1 Z`} opacity={0.85} />
      <path d={`M${f2(s2[0])} ${f2(s2[1])} c1.2 -1.2 3 -0.6 2.6 0.8 c-0.4 1.4 -2.4 1.6 -2.6 -0.8 Z`} opacity={0.85} />
    </g>
  );
  const top = P3(o.w * 0.3, -2, o.d * 0.5);
  return (
    <PropFrame name="coal" vb={[Math.round(L2.W * 100) / 100, Math.round(L2.H * 100) / 100]} def={Math.round(L2.W * 1.1)} mods="np-present np-present--coal" {...p}>
      <defs>
        {wrapDefs(o, L2, ids)}
        {H.defs()}
      </defs>
      <PresentArt o={o} L={L2} fi={fi} H={H} ids={ids} extra={specks} />
      {puff && !fi.mini ? (
        <g className="np-coal__puff np-loop" style={{ transformOrigin: `${f2(top[0])}px ${f2(top[1])}px`, transformBox: 'view-box' }}>
          <path
            d={`M${f2(top[0] - 6)} ${f2(top[1] - 6)} c-4 0 -5 -6 -1 -7 c0 -5 7 -6 8 -2 c3 -3 8 -1 7 3 c4 1 3 7 -1 7 Z`}
            fill={P.aged}
            opacity={0.7}
            stroke={INK}
            strokeWidth={fi.ink(1.2)}
            strokeOpacity={0.55}
          />
        </g>
      ) : null}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ fake bonus */

export interface FakeBonusPresentProps extends PropSvgProps {
  /** wrapped: gold foil with two facet triangles and a BONUS? tag. unfolded: the flat paper cutout reading FAKE BONUS. */
  state?: 'wrapped' | 'unfolded';
}

export function FakeBonusPresent({ state = 'wrapped', ...p }: FakeBonusPresentProps) {
  const H = useHatch(p.standalone);
  const ids = usePresentIds();
  if (state === 'unfolded') return <BonusNet {...p} />;
  const o: ArtOptions = {
    ...resolveOptions({ shape: 'cube', pair: 'gold-forest' }),
    ribbon: RAMP.red,
    tag: 'BONUS?',
    tagWood: true,
    facets: true,
  };
  const L = layoutFor(o);
  const fi = frameInfo(p, L.W, L.H, Math.round(L.W * 1.1));
  return (
    <PropFrame name="fake-bonus" vb={[Math.round(L.W * 100) / 100, Math.round(L.H * 100) / 100]} def={Math.round(L.W * 1.1)} mods="np-present np-fake-bonus--wrapped" data={{ state }} {...p}>
      <defs>{H.defs()}</defs>
      <PresentArt o={o} L={L} fi={fi} H={H} ids={ids} />
    </PropFrame>
  );
}

/** The fake bonus, unfolded flat: the inside of the foil (aged paper) printed FAKE BONUS, gold edges, dashed folds. */
function BonusNet(p: PropSvgProps) {
  const fi = frameInfo(p, 140, 104, 140);
  const sw = (n: number) => fi.ink(n);
  const s = 28;
  const x0 = 8;
  const y0 = 10;
  /* cross net: row of four squares, flaps above and below the second square */
  const net = `M${x0} ${y0 + s} H${x0 + s} V${y0} H${x0 + 2 * s} V${y0 + s} H${x0 + 4 * s} V${y0 + 2 * s} H${x0 + 2 * s} V${y0 + 3 * s} H${x0 + s} V${y0 + 2 * s} H${x0} Z`;
  const folds = `M${x0 + s} ${y0 + s} V${y0 + 2 * s} M${x0 + 2 * s} ${y0 + s} V${y0 + 2 * s} M${x0 + 3 * s} ${y0 + s} V${y0 + 2 * s} M${x0 + s} ${y0 + s} H${x0 + 2 * s} M${x0 + s} ${y0 + 2 * s} H${x0 + 2 * s}`;
  return (
    <PropFrame name="fake-bonus" vb={[140, 104]} def={140} mods="np-present np-fake-bonus--unfolded" data={{ state: 'unfolded' }} {...p}>
      <ContactShadow cx={70} cy={y0 + 3 * s + 4} rx={58} ry={4} />
      <g transform={fi.mis}>
        <path d={net} fill={P.gold} transform="translate(2 2)" />
        <path d={net} fill={P.aged} />
      </g>
      <path d={folds} fill="none" stroke={P.walnut} strokeWidth={sw(1)} strokeDasharray="2.4 2.4" />
      <path d={net} fill="none" stroke={INK} strokeWidth={sw(2.2)} strokeLinejoin="round" />
      {!fi.mini ? (
        <text x={x0 + 2 * s} y={y0 + 1.5 * s + 4} textAnchor="middle" fontSize={11.2} fill={P.red} letterSpacing={0.3} style={{ fontFamily: FONT.wood }}>
          FAKE BONUS
        </text>
      ) : null}
      <TagArt x={x0 + 2 * s + 8} y={y0 + 2 * s + 8} w={40} h={19} rotate={16} text="BONUS?" ax={x0 + 2 * s - 2} ay={y0 + 2 * s - 2} sw={sw} wood mini={fi.mini} />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ gift tag */

export interface GiftTagProps extends PropSvgProps {
  /** Shantell text; use \n for a second line. Keep it short ("To: You", "L", "C0AL"). */
  text: string;
  /** Tag rotation in degrees (kraft tags hang at about plus or minus 2 to 14). */
  rotate?: number;
  /** Draw the twine loop rising from the eyelet. Default true. */
  twine?: boolean;
  /** Ultra lettering instead of handwriting (for printed tags like BONUS?). */
  wood?: boolean;
}

/** Kraft gift tag: clipped corners, brass eyelet, twine loop and Shantell text (spec 5.6). viewBox 0 0 120 64. */
export function GiftTag({ text, rotate = -4, twine = true, wood = false, ...p }: GiftTagProps) {
  const fi = frameInfo(p, 120, 64, 120);
  return (
    <PropFrame name="gift-tag" vb={[120, 64]} def={120} {...p}>
      {twine ? <Cord d="M4 8 C10 4 16 6 20 14 C22 20 22 26 24 31" w={fi.sw(2.2)} color={P.kraft} outline={fi.sw(2.4)} dash={fi.mini ? undefined : '3 2'} /> : null}
      <TagArt x={16} y={14} w={96} h={38} rotate={rotate} text={text} sw={fi.sw} wood={wood} mini={false} />
    </PropFrame>
  );
}
