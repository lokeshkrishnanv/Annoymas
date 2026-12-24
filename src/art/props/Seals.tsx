import { useMemo } from 'react';
import { mulberry32, perforatedRect, polar, seedOf } from '../geometry';
import { useSvgId } from '../svgId';
import { FONT, INK, P, RAMP, type Ramp } from './palette';
import { PropFrame, cx, f2, frameInfo, useHatch, type PropSvgProps } from './frame';

/*
 * Seals and postal marks (spec 4.4, 5.10, 8.2).
 * WaxSeal: a 9-bump blob, burgundy (or red), 2.5 cocoa outline, Velvet Shadow inner ring, embossed Fell monogram.
 * Postmark: a ring with textPath lettering and 5 wavy cancellation lines.
 * PostageStamp: a perforated stamp (perforatedRect) with a Rudolph, Santa or tree portrait.
 */

/* ------------------------------------------------------------------ wax seal */

export type SealColour = 'burgundy' | 'red';

export interface WaxSealProps extends PropSvgProps {
  /** Monogram in Fell, embossed (1 to 3 letters). Default "SC". Pass "" for none. */
  monogram?: string;
  /** round (Santa's letters) or heart (the love letter). */
  shape?: 'round' | 'heart';
  /** A jagged cocoa 1.8 crack across the wax (the breakup sequence; the cracked heart). */
  cracked?: boolean;
  colour?: SealColour;
  /** Seed for the wax blob's bumps so seals differ. */
  seed?: string;
}

function blobPath(cx0: number, cy0: number, r: number, bumps: number, amp: number, seed: number): string {
  const rnd = mulberry32(seed);
  const n = bumps * 2;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.08;
    const rr = r + (i % 2 === 0 ? amp : -amp * 0.35) + (rnd() * 2 - 1) * amp * 0.35;
    pts.push([cx0 + Math.cos(a) * rr, cy0 + Math.sin(a) * rr]);
  }
  /* smooth closed curve through the points (Catmull-Rom to cubic) */
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${f2(c1x)} ${f2(c1y)} ${f2(c2x)} ${f2(c2y)} ${f2(p2[0])} ${f2(p2[1])}`;
  }
  return d + ' Z';
}

const HEART = 'M50 88 C36 76 12 62 12 40 C12 26 22 16 34 16 C42 16 47 21 50 27 C53 21 58 16 66 16 C78 16 88 26 88 40 C88 62 64 76 50 88 Z';
const HEART_IN = 'M50 77 C39 67 21 56 21 40 C21 30 28 24 35 24 C42 24 46 29 50 35 C54 29 58 24 65 24 C72 24 79 30 79 40 C79 56 61 67 50 77 Z';
const CRACK_ROUND = 'M42 13 L46 26 L40 36 L49 47 L43 58 L52 68 L47 80 L51 89';
const CRACK_HEART = 'M50 27 L46 38 L53 47 L45 57 L52 66 L48 76 L50 88';

/** Wax seal (spec 4.4). viewBox 0 0 100 100, default 96 px. */
export function WaxSeal({ monogram = 'SC', shape = 'round', cracked = false, colour = 'burgundy', seed = 'seal', ...p }: WaxSealProps) {
  const fi = frameInfo(p, 100, 100, 96);
  const ramp: Ramp = colour === 'red' ? RAMP.red : RAMP.burgundy;
  const sw = fi.sw;
  const blob = useMemo(() => (shape === 'heart' ? HEART : blobPath(50, 50, 41, 9, 3.4, seedOf(seed))), [shape, seed]);
  const fs = monogram.length >= 3 ? 24 : monogram.length === 2 ? 31 : 40;
  const mono = (dx: number, dy: number, fill: string) => (
    <text
      x={50 + dx}
      y={(shape === 'heart' ? 52 : 50) + dy}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={shape === 'heart' ? fs * 0.78 : fs}
      fill={fill}
      style={{ fontFamily: FONT.fell }}
    >
      {monogram}
    </text>
  );
  return (
    <PropFrame name="wax-seal" vb={[100, 100]} def={96} mods={cx(`np-wax-seal--${shape}`, cracked && 'np-wax-seal--cracked')} {...p}>
      <g transform={fi.mis}>
        {/* wax pooled thicker at the bottom-right: the shadow blob, with the base blob scaled toward the top-left over it */}
        <path d={blob} fill={fi.mini ? ramp.base : ramp.lo} />
        {!fi.mini ? <path d={blob} fill={ramp.base} transform="translate(18 18) scale(0.92) translate(-18 -18)" /> : null}
      </g>
      {shape === 'heart' ? (
        <path d={HEART_IN} fill="none" stroke={ramp.lo} strokeWidth={sw(3)} strokeLinejoin="round" />
      ) : (
        <circle cx={50} cy={50} r={30} fill={ramp.base} stroke={ramp.lo} strokeWidth={sw(3)} />
      )}
      {monogram && !fi.mini ? (
        <g className="np-wax-seal__monogram">
          {mono(-1, -1, ramp.hi)}
          {mono(1, 1, ramp.lo)}
          {mono(0, 0, ramp.base)}
        </g>
      ) : null}
      <path d={blob} fill="none" stroke={INK} strokeWidth={sw(2.5)} strokeLinejoin="round" />
      {!fi.mini ? (
        <path d={shape === 'heart' ? 'M22 34 C23 27 28 22 34 21' : 'M20 38 C22 30 28 24 35 21'} fill="none" stroke={P.snow} strokeWidth={sw(2.6)} strokeLinecap="round" opacity={0.7} />
      ) : null}
      {cracked ? (
        <path className="np-wax-seal__crack" d={shape === 'heart' ? CRACK_HEART : CRACK_ROUND} fill="none" stroke={INK} strokeWidth={sw(1.8)} strokeLinejoin="miter" strokeLinecap="round" pathLength={1} />
      ) : null}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ postmark */

export interface PostmarkProps extends PropSvgProps {
  /** Lettering around the ring. Default "NORTH POLE · LETTERS OFFICE · 24 DEC". */
  text?: string;
  /** Centre lines (use \n). Default "24 DEC\n2026". */
  centre?: string;
  /** Wavy cancellation lines to the right (spec: 5). 0 for a bare ring (viewBox 112 x 112). */
  waves?: number;
  colour?: 'cocoa' | 'red';
  /** Rotation of the whole impression in degrees. */
  rotate?: number;
  /** Ink-starved mask and multiply blend (light paper only). Default true. */
  inked?: boolean;
}

/** Postmark (spec 5.10): a ring with textPath lettering and 5 wavy cancels. viewBox 0 0 260 112 (112 x 112 without waves). */
export function Postmark({
  text = 'NORTH POLE · LETTERS OFFICE · 24 DEC',
  centre = '24 DEC\n2026',
  waves = 5,
  colour = 'cocoa',
  rotate = -8,
  inked = true,
  ...p
}: PostmarkProps) {
  const W = waves > 0 ? 260 : 112;
  const fi = frameInfo(p, W, 112, waves > 0 ? 220 : 96);
  const id = useSvgId('nppm');
  const ink = colour === 'red' ? P.red : INK;
  const sw = fi.sw;
  const c = 56;
  const r = 40.6;
  const start = polar(c, c, r, -158);
  const end = polar(c, c, r, 158);
  const arc = `M${f2(start.x)} ${f2(start.y)} A${r} ${r} 0 1 1 ${f2(end.x)} ${f2(end.y)}`;
  const arcLen = (316 / 360) * 2 * Math.PI * r;
  const lines = centre.split('\n');
  const pmStyle = rotate ? { transform: `rotate(${rotate}deg)`, ...p.style } : p.style;
  const wavePaths: string[] = [];
  for (let i = 0; i < waves; i++) {
    const y = c + (i - (waves - 1) / 2) * 14;
    const startX = 100 + Math.abs(i - (waves - 1) / 2) * -2.4;
    let d = `M${f2(startX)} ${f2(y)}`;
    for (let x = startX; x < 254; x += 24) {
      d += ` q6 -5.4 12 0 t12 0`;
    }
    wavePaths.push(d);
  }
  return (
    <PropFrame name="postmark" vb={[W, 112]} def={waves > 0 ? 220 : 96} mods={cx(inked && 'np-inked')} {...p} style={pmStyle}>
      <defs>
        <path id={id} d={arc} />
      </defs>
      <g fill="none" stroke={ink} strokeLinecap="round" opacity={0.88}>
        <circle cx={c} cy={c} r={51} strokeWidth={sw(2.8)} />
        <circle cx={c} cy={c} r={31} strokeWidth={sw(1.6)} />
        {wavePaths.map((d) => (
          <path key={d} d={d} strokeWidth={sw(2.4)} />
        ))}
      </g>
      <g fill={ink} opacity={0.88}>
        <text fontSize={10.2} letterSpacing={0.6} style={{ fontFamily: FONT.fellSc }}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor="middle" textLength={f2(arcLen * 0.94)} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
        <path d={`M${c} ${c + 41.4} l1.6 3.2 l3.4 0.4 l-2.6 2.2 l0.8 3.4 l-3.2 -1.8 l-3.2 1.8 l0.8 -3.4 l-2.6 -2.2 l3.4 -0.4 Z`} />
        <text x={c} y={c - (lines.length - 1) * 7} textAnchor="middle" dominantBaseline="central" fontSize={lines.length > 1 ? 13 : 16} style={{ fontFamily: FONT.typed }}>
          {lines.map((l, i) => (
            <tspan key={i} x={c} dy={i === 0 ? 0 : 15} fontSize={i === 0 ? undefined : 11}>
              {l}
            </tspan>
          ))}
        </text>
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ postage stamp */

export type StampPortrait = 'rudolph' | 'santa' | 'tree';

export interface PostageStampProps extends PropSvgProps {
  portrait?: StampPortrait;
  /** Face value. Default 25. */
  value?: string | number;
  /** Top label. Default "NORTH POLE POST". */
  label?: string;
  /** Frame ink. Default red. */
  colour?: 'red' | 'forest' | 'burgundy' | 'gold';
}

const STAMP_INK: Record<NonNullable<PostageStampProps['colour']>, { frame: string; text: string; ground: string }> = {
  red: { frame: P.red, text: P.snow, ground: P.pine },
  forest: { frame: P.forest, text: P.snow, ground: P.pine },
  burgundy: { frame: P.burgundy, text: P.snow, ground: P.night },
  gold: { frame: P.gold, text: P.cocoa, ground: P.pine },
};

function RudolphPortrait({ hatch, mini }: { hatch: string; mini: boolean }) {
  const antler = (d: string) => (
    <>
      <path d={d} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={d} stroke={P.aged} strokeWidth={5.4} fill="none" strokeLinecap="round" />
    </>
  );
  return (
    <g>
      {/* lit nose: stepped flat rings (spec 5.5) */}
      <circle cx={128} cy={92} r={22} fill={P.red} opacity={0.06} />
      <circle cx={128} cy={92} r={17} fill={P.red} opacity={0.12} />
      <circle cx={128} cy={92} r={12} fill={P.red} opacity={0.22} />
      <path d="M58 150 C52 126 52 104 58 88 L84 96 C80 114 82 132 90 150 Z" fill={P.saddle} />
      <path d="M66 150 C64 132 66 114 72 100 L84 104 C80 120 82 136 88 150 Z" fill={P.ivory} />
      <path d="M48 66 C48 46 68 36 88 40 C106 44 116 60 126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C56 94 48 84 48 66 Z" fill={P.saddle} />
      <path d="M126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C84 92 104 92 118 88 Z" fill={P.walnut} />
      {!mini ? <path d="M126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C84 92 104 92 118 88 Z" fill={hatch} opacity={0.5} /> : null}
      <path d="M52 50 C40 38 34 30 30 18 C44 24 54 34 60 44 Z" fill={P.saddle} />
      <path d="M50 46 C42 38 38 32 36 26 C44 30 50 36 54 42 Z" fill={P.elfSkin} />
      <ellipse cx={88} cy={62} rx={8} ry={9.5} fill={P.snow} />
      <circle cx={128} cy={92} r={8.5} fill={P.red} />
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 150 C52 126 52 104 58 88 M84 96 C80 114 82 132 90 150" strokeWidth={2.2} />
        <path d="M48 66 C48 46 68 36 88 40 C106 44 116 60 126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C56 94 48 84 48 66 Z" strokeWidth={2.4} />
        <path d="M52 50 C40 38 34 30 30 18 C44 24 54 34 60 44" strokeWidth={2} />
        {antler('M66 40 C62 26 60 16 52 6 M62 24 C54 22 48 18 44 12 M60 16 C64 10 66 6 66 0')}
        {antler('M80 38 C82 24 88 14 98 6 M86 20 C94 20 100 16 104 10 M90 12 C88 6 88 2 90 -4')}
        <ellipse cx={88} cy={62} rx={8} ry={9.5} strokeWidth={1.8} />
        <path d="M80 56 q8 -6 16 -2" strokeWidth={2.4} />
        {!mini ? <path d="M94 54 l3 -3 M90 53 l1.5 -3.4" strokeWidth={1.4} /> : null}
        <path d="M104 92 q8 4 14 2" strokeWidth={1.6} />
        <circle cx={128} cy={92} r={8.5} strokeWidth={1.8} />
      </g>
      <circle cx={90} cy={63} r={4.6} fill={INK} />
      <circle cx={88.4} cy={61} r={1.4} fill={P.snow} />
      <path d="M124 88 q2 -2 5 -1.5" fill="none" stroke={P.snow} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function SantaPortrait({ hatch, ice, fur, mini }: { hatch: string; ice: string; fur: string; mini: boolean }) {
  return (
    <g>
      <path d="M40 64 C40 30 70 14 100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C130 66 128 64 124 62 Z" fill={P.red} />
      <path d="M100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C128 52 118 36 100 20 Z" fill={P.burgundy} />
      {!mini ? <path d="M100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C128 52 118 36 100 20 Z" fill={hatch} opacity={0.55} /> : null}
      <ellipse cx={80} cy={80} rx={31} ry={27} fill={P.santaSkin} />
      <path d="M108 70 C112 84 110 98 100 104 L110 80 Z" fill={P.santaShade} />
      <ellipse cx={62} cy={90} rx={8} ry={5} fill={P.cheek} />
      <ellipse cx={98} cy={90} rx={8} ry={5} fill={P.cheek} />
      <path d="M44 84 C40 116 54 146 80 156 C106 146 120 116 116 84 C110 98 98 104 80 104 C62 104 50 98 44 84 Z" fill={P.snow} />
      {!mini ? <path d="M116 84 C120 116 106 146 80 156 C96 140 106 118 106 96 Z" fill={ice} /> : null}
      <path d="M80 98 C70 90 56 92 48 102 C60 104 70 104 80 100 Z M80 98 C90 90 104 92 112 102 C100 104 90 104 80 100 Z" fill={P.snow} />
      <circle cx={80} cy={91} r={7.5} fill={P.cheek} />
      <path d="M38 58 C60 50 100 50 124 58 L124 72 C100 64 60 64 38 72 Z" fill={P.snow} />
      {!mini ? <path d="M38 58 C60 50 100 50 124 58 L124 72 C100 64 60 64 38 72 Z" fill={fur} /> : null}
      <circle cx={150} cy={84} r={9} fill={P.snow} />
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 64 C40 30 70 14 100 20 C122 24 136 40 138 58 C146 54 154 64 152 80" strokeWidth={2.4} />
        <ellipse cx={80} cy={80} rx={31} ry={27} strokeWidth={2.2} />
        <path d="M44 84 C40 116 54 146 80 156 C106 146 120 116 116 84" strokeWidth={2.2} />
        {!mini ? <path d="M52 120 q6 8 4 16 M66 128 q4 10 2 18 M94 128 q-4 10 -2 18 M108 120 q-6 8 -4 16" strokeWidth={1.2} /> : null}
        <path d="M80 98 C70 90 56 92 48 102 C60 104 70 104 80 100 M80 98 C90 90 104 92 112 102 C100 104 90 104 80 100" strokeWidth={1.8} />
        <circle cx={80} cy={91} r={7.5} strokeWidth={1.8} />
        <path d="M62 75 L74 75 M86 75 L98 75" strokeWidth={2.2} />
        <circle cx={68} cy={77} r={8} stroke={P.goldLo} strokeWidth={1.8} />
        <circle cx={92} cy={77} r={8} stroke={P.goldLo} strokeWidth={1.8} />
        <path d="M76 77 L84 77" stroke={P.goldLo} strokeWidth={1.6} />
        <path d="M56 64 Q66 60 76 64 M84 64 Q94 60 104 64" stroke={P.snow} strokeWidth={5} />
        <path d="M56 64 Q66 60 76 64 M84 64 Q94 60 104 64" strokeWidth={1} />
        <path d="M72 106 Q80 102 88 106" strokeWidth={2} />
        <path d="M38 58 C60 50 100 50 124 58 L124 72 C100 64 60 64 38 72 Z" strokeWidth={2} />
        <circle cx={150} cy={84} r={9} strokeWidth={2} />
      </g>
      <circle cx={68} cy={78} r={2.4} fill={INK} />
      <circle cx={92} cy={78} r={2.4} fill={INK} />
      <path d="M76 88 q2 -2 4 -1" fill="none" stroke={P.snow} strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

function TreePortrait({ pine, mini }: { pine: string; mini: boolean }) {
  const t1 = 'M80 18 L112 70 Q80 64 48 70 Z';
  const t2 = 'M80 46 L124 112 Q80 104 36 112 Z';
  const t3 = 'M80 80 L136 150 L24 150 Z';
  return (
    <g>
      <path d="M8 150 C40 140 120 140 152 150 V170 H8 Z" fill={P.snow} />
      {[t3, t2, t1].map((d) => (
        <g key={d}>
          <path d={d} fill={P.forest} />
          {!mini ? <path d={d} fill={pine} /> : null}
          <path d={d} fill="none" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        </g>
      ))}
      <g stroke={INK} strokeWidth={1.8}>
        <circle cx={70} cy={92} r={6} fill={P.red} />
        <circle cx={96} cy={124} r={6.5} fill={P.gold} />
        <circle cx={60} cy={134} r={6.5} fill={P.ice} />
        <circle cx={100} cy={60} r={5} fill={P.snow} />
      </g>
      <path d="M80 2 L85 14 L98 14 L88 22 L92 35 L80 27 L68 35 L72 22 L62 14 L75 14 Z" fill={P.gold} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      {!mini ? (
        <g stroke={P.snow} strokeWidth={1.6} strokeLinecap="round">
          <path d="M22 30 v8 M18 34 h8" />
          <path d="M140 52 v8 M136 56 h8" />
          <path d="M132 18 v6 M129 21 h6" />
        </g>
      ) : null}
    </g>
  );
}

/** Perforated postage stamp (spec 4.3, 8.2). viewBox 0 0 84 100, default 84 px. */
export function PostageStamp({ portrait = 'rudolph', value = 25, label = 'NORTH POLE POST', colour = 'red', ...p }: PostageStampProps) {
  const fi = frameInfo(p, 84, 100, 84);
  const H = useHatch(p.standalone);
  const inkSet = STAMP_INK[colour];
  const edge = useMemo(() => perforatedRect(80, 96, 2.6, 8), []);
  const sw = fi.sw;
  const small = fi.px < 70;
  const portraitNode =
    portrait === 'rudolph' ? (
      <svg x={13} y={19} width={58} height={58} viewBox="34 -10 128 128" preserveAspectRatio="xMidYMid slice">
        <RudolphPortrait hatch={H.url('ink')} mini={small} />
      </svg>
    ) : portrait === 'santa' ? (
      <svg x={13} y={19} width={58} height={58} viewBox="28 14 136 136" preserveAspectRatio="xMidYMid slice">
        <SantaPortrait hatch={H.url('ink')} ice={H.url('ice')} fur={H.url('fur')} mini={small} />
      </svg>
    ) : (
      <svg x={13} y={19} width={58} height={58} viewBox="0 0 160 160" preserveAspectRatio="xMidYMid slice">
        <TreePortrait pine={H.url('pine')} mini={small} />
      </svg>
    );
  return (
    <PropFrame name="postage-stamp" vb={[84, 100]} def={84} mods={`np-postage-stamp--${portrait}`} {...p}>
      {p.standalone ? <defs>{H.defs()}</defs> : null}
      <g transform="translate(2 2)">
        <path d={edge} fill={P.snow} />
        <path d={edge} fill="none" stroke={INK} strokeWidth={sw(1.1)} strokeLinejoin="round" opacity={0.75} />
      </g>
      <rect x={8} y={8} width={68} height={84} fill={inkSet.frame} />
      <rect x={13} y={19} width={58} height={58} fill={portrait === 'santa' ? P.forest : inkSet.ground} />
      {portraitNode}
      <g fill="none" stroke={INK} strokeLinejoin="round">
        <rect x={8} y={8} width={68} height={84} strokeWidth={sw(1.4)} />
        <rect x={13} y={19} width={58} height={58} strokeWidth={sw(1.4)} />
      </g>
      {!fi.mini ? (
        <text x={42} y={15.4} textAnchor="middle" fontSize={label.length > 14 ? 6.2 : 7} fill={inkSet.text} letterSpacing={0.35} style={{ fontFamily: FONT.fellSc }}>
          {label}
        </text>
      ) : null}
      <text x={42} y={88.6} textAnchor="middle" fontSize={fi.mini ? 14 : 11.5} fill={inkSet.text} style={{ fontFamily: FONT.wood }}>
        {String(value)}
      </text>
    </PropFrame>
  );
}
