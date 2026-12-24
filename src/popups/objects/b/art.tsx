import { useMemo, type CSSProperties } from 'react';
import { mulberry32, polar } from '../../../art/geometry';
import { useSvgId } from '../../../art/svgId';

/*
 * Small drawn parts that belong to the popups-b objects (spec 4.4, 4.5, 5.1). Owner: popups-b.
 * Cocoa line group on top, flat spot fills under it, light from the top-left, one snow lens at most.
 * Every SVG here is decorative (aria-hidden); the objects carry the accessible text.
 */

const INK = '#2B1B12';

/* ------------------------------------------------------------------ holly */

/** A scalloped holly leaf lying along +x from (0,0) to (len,0). */
function hollyLeaf(len: number, w: number, n = 3): string {
  const f = (v: number) => v.toFixed(2);
  const env = (t: number) => Math.sin(Math.PI * t);
  let d = 'M0 0';
  for (let i = 1; i <= n + 1; i++) {
    const t = i / (n + 1);
    const tc = (i - 0.5) / (n + 1);
    const tip = i === n + 1 ? `${f(len)} 0` : `${f(t * len)} ${f((-w / 2) * env(t))}`;
    d += ` Q${f(tc * len)} ${f((-w / 2) * env(tc) * 0.5)} ${tip}`;
  }
  for (let i = n; i >= 0; i--) {
    const t = i / (n + 1);
    const tc = (i + 0.5) / (n + 1);
    const tip = i === 0 ? '0 0' : `${f(t * len)} ${f((w / 2) * env(t))}`;
    d += ` Q${f(tc * len)} ${f((w / 2) * env(tc) * 0.5)} ${tip}`;
  }
  return d + ' Z';
}

/** Holly sprig crest for Santa's letterhead (spec 3.5). */
export function HollyCrest({ width = 56, className }: { width?: number; className?: string }) {
  const leaf = useMemo(() => hollyLeaf(25, 12, 3), []);
  return (
    <svg className={className} width={width} height={width * (36 / 64)} viewBox="0 0 64 36" aria-hidden="true" focusable="false">
      <g strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(31 22) rotate(-162)">
          <path d={leaf} fill="#1F3D2B" stroke={INK} strokeWidth="1.6" />
          <path d="M2 0 L23 0" fill="none" stroke="#3E6B4C" strokeWidth="1.1" />
        </g>
        <g transform="translate(33 22) rotate(-18)">
          <path d={leaf} fill="#1F3D2B" stroke={INK} strokeWidth="1.6" />
          <path d="M2 0 L23 0" fill="none" stroke="#3E6B4C" strokeWidth="1.1" />
        </g>
        {[
          [28.4, 22.6],
          [35.6, 22.6],
          [32, 27.6],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="3.6" fill="#B23A30" stroke={INK} strokeWidth="1.5" />
            <path d={`M${x - 1.8} ${y - 0.9} q0.6 -1.3 2 -1.6`} fill="none" stroke="#FBF6EA" strokeWidth="1.1" opacity=".8" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/* --------------------------------------------------------------- wax seal */

/** Wax blob with 9 bumps (spec 4.4), seeded so each seal is a little different. */
function waxBlob(seed: number, cx = 50, cy = 50, r = 40): string {
  const rnd = mulberry32(seed);
  const n = 9;
  const step = 360 / n;
  const f = (v: number) => v.toFixed(2);
  const valley = (i: number) => polar(cx, cy, r - 3 + rnd() * 1.5, i * step - step / 2);
  const first = valley(0);
  let d = `M${f(first.x)} ${f(first.y)}`;
  for (let i = 0; i < n; i++) {
    const tip = polar(cx, cy, r + 5 + rnd() * 2.5, i * step + (rnd() - 0.5) * 6);
    const next = i === n - 1 ? first : valley(i + 1);
    d += ` Q${f(tip.x)} ${f(tip.y)} ${f(next.x)} ${f(next.y)}`;
  }
  return d + ' Z';
}

const HEART = 'M50 69 C39 60 31 53 31 44.5 C31 38 35.5 34 41 34 C45 34 48.2 36.2 50 40 C51.8 36.2 55 34 59 34 C64.5 34 69 38 69 44.5 C69 53 61 60 50 69 Z';

/**
 * Burgundy wax seal (spec 4.4): 9-bump blob, Velvet Shadow inner ring, embossed monogram.
 * `heart` swaps the monogram for an embossed heart; `cracked` adds the breakup crack.
 */
export function WaxSeal({
  size = 64,
  monogram = 'SC',
  heart = false,
  cracked = false,
  seed = 7,
  className,
}: {
  size?: number;
  monogram?: string;
  heart?: boolean;
  cracked?: boolean;
  seed?: number;
  className?: string;
}) {
  const blob = useMemo(() => waxBlob(seed), [seed]);
  const emboss = (dx: number, dy: number, fill: string) =>
    heart ? (
      <path d={HEART} transform={`translate(${dx} ${dy})`} fill={fill} />
    ) : (
      <text
        x={50 + dx}
        y={60 + dy}
        textAnchor="middle"
        fontFamily="var(--font-fell)"
        fontSize={monogram.length > 2 ? 26 : 34}
        fill={fill}
      >
        {monogram}
      </text>
    );
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={blob} transform="translate(2.5 3)" fill={INK} opacity=".18" />
      <path d={blob} fill="#6B1E2B" />
      <circle cx="50" cy="50" r="29" fill="none" stroke="#4A1520" strokeWidth="3" />
      {emboss(1.4, 1.4, '#4A1520')}
      {emboss(-1.2, -1.2, '#8A2B3B')}
      {emboss(0, 0, '#6B1E2B')}
      <ellipse cx="33" cy="27" rx="7" ry="3.4" transform="rotate(-38 33 27)" fill="#FBF6EA" opacity=".55" />
      <path d={blob} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {cracked ? (
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d="M37 13 L44 27 L39.5 35 L52 46 L46.5 55 L59 66 L55 74 L61 88" stroke="#8A2B3B" strokeWidth="3.6" />
          <path d="M37 13 L44 27 L39.5 35 L52 46 L46.5 55 L59 66 L55 74 L61 88" stroke={INK} strokeWidth="1.8" />
          <path d="M52 46 L60 43" stroke={INK} strokeWidth="1.4" />
        </g>
      ) : null}
    </svg>
  );
}

/* ----------------------------------------------------------------- bauble */

export type BaubleColour = 'red' | 'gold' | 'forest' | 'snow';

export const BAUBLE_RAMP: Record<BaubleColour, { base: string; hi: string; sh: string; band: string }> = {
  red: { base: '#B23A30', hi: '#CF6A57', sh: '#6B1E2B', band: '#DDBA72' },
  gold: { base: '#B98A3E', hi: '#DDBA72', sh: '#7C5A24', band: '#B23A30' },
  forest: { base: '#1F3D2B', hi: '#3E6B4C', sh: '#132A1E', band: '#DDBA72' },
  /** Unlit rating bauble: snow glass shaded with Frost (spec 5.1.5). */
  snow: { base: '#FBF6EA', hi: '#FBF6EA', sh: '#A8C8D6', band: '#A8C8D6' },
};

/** The four flat shard outlines a popped bauble breaks into (64 x 72 bauble space). */
export function baubleShards(): string[] {
  const cx = 32;
  const cy = 44;
  const r = 25;
  const cuts = [28, 118, 212, 300];
  const f = (v: number) => v.toFixed(2);
  const jag = (deg: number) => {
    const mid = polar(cx, cy, r * 0.55, deg + 9);
    const rim = polar(cx, cy, r, deg);
    return { mid, rim };
  };
  return cuts.map((a0, i) => {
    const a1 = cuts[(i + 1) % cuts.length] + (i === cuts.length - 1 ? 360 : 0);
    const s = jag(a0);
    const e = jag(a1 % 360);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M${cx + 1} ${cy - 1} L${f(s.mid.x)} ${f(s.mid.y)} L${f(s.rim.x)} ${f(s.rim.y)} A${r} ${r} 0 ${large} 1 ${f(e.rim.x)} ${f(e.rim.y)} L${f(e.mid.x)} ${f(e.mid.y)} Z`;
  });
}

/** Glass bauble on its cap and loop (spec 5.7 ornaments, 7.6 S5). viewBox 64 x 72. */
export function BaubleArt({
  colour = 'red',
  size = 64,
  className,
  hideBall = false,
}: {
  colour?: BaubleColour;
  size?: number;
  className?: string;
  /** Draw only the cap and loop (after the ball has popped). */
  hideBall?: boolean;
}) {
  const clip = useSvgId('pb-bclip');
  const c = BAUBLE_RAMP[colour];
  const big = size >= 64;
  return (
    <svg className={className} width={size} height={size * (72 / 64)} viewBox="0 0 64 72" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <circle cx="32" cy="44" r="25" />
        </clipPath>
      </defs>
      {hideBall ? null : (
        <g transform={big ? 'translate(1.3 1)' : undefined}>
          <circle cx="32" cy="44" r="25" fill={c.sh} />
          <g clipPath={`url(#${clip})`}>
            <circle cx="28.5" cy="40.5" r="24" fill={c.base} />
            <path d="M5 47 l5.4 -4.6 l5.4 4.6 l5.4 -4.6 l5.4 4.6 l5.4 -4.6 l5.4 4.6 l5.4 -4.6 l5.4 4.6 l5.4 -4.6" fill="none" stroke={c.band} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M5 53 H60" fill="none" stroke={c.band} strokeWidth="1.2" opacity=".8" />
          </g>
          <ellipse cx="21.5" cy="33" rx="4.6" ry="8" transform="rotate(38 21.5 33)" fill="#FBF6EA" opacity=".7" />
        </g>
      )}
      <rect x="24.5" y="13" width="15" height="9" rx="1.5" fill="#B98A3E" />
      <rect x="24.5" y="13" width="15" height="3" fill="#DDBA72" />
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="8.5" r="3.6" strokeWidth="1.8" />
        <rect x="24.5" y="13" width="15" height="9" rx="1.5" strokeWidth="1.8" />
        <path d="M28.5 13.5 V21.5 M32 13.5 V21.5 M35.5 13.5 V21.5" strokeWidth="1" />
        {hideBall ? null : <circle cx="32" cy="44" r="25" strokeWidth="2.5" />}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------- brass tack */

/** Brass thumbtack (spec 4.5): gold r7 with a Brass Highlight crescent. */
export function BrassTack({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <ellipse cx="11.6" cy="12.4" rx="7" ry="6.2" fill={INK} opacity=".2" />
      <circle cx="10" cy="10" r="7" fill="#B98A3E" />
      <path d="M4.6 8.2 A6 6 0 0 1 11.8 4.2 A7.4 7.4 0 0 0 4.6 8.2 Z" fill="#DDBA72" />
      <path d="M5.5 9.6 A5 5 0 0 1 9.4 5.3" fill="none" stroke="#DDBA72" strokeWidth="2" strokeLinecap="round" />
      <path d="M15.3 11.6 A5.6 5.6 0 0 1 11.2 15.4" fill="none" stroke="#7C5A24" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="10" r="7" fill="none" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

/* ------------------------------------------------------------ mini press */

/**
 * The 64 px platen press for the press-jam card (spec 5.9, 7.6): umber frame, brass flywheel with six
 * spokes (turns during the climb, stops in the jam), ink disc on top, feed board on the left.
 * Jammed: a red jam tab and Tinsel's striped legs stick out of the platen and kick at 4 fps.
 */
export function MiniPress({ jammed = false, size = 64, className }: { jammed?: boolean; size?: number; className?: string }) {
  const spokes = [0, 60, 120, 180, 240, 300].map((a) => polar(46, 33, 10.2, a));
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <ellipse cx="32" cy="59" rx="27" ry="3" fill={INK} opacity=".18" />
      <g className="pb-press-body" strokeLinejoin="round" strokeLinecap="round">
        {/* feed board with a waiting sheet */}
        <path d="M3 45 L16 34.5 L18.5 37.6 L6 47.8 Z" fill="#FBF6EA" stroke={INK} strokeWidth="1.6" />
        <path d="M6.4 44.2 L14.6 37.6" fill="none" stroke="#A8C8D6" strokeWidth="1" />
        {/* frame */}
        <path d="M12 51 L19 19 L35 19 L42 51 Z" fill="#5A3A28" stroke={INK} strokeWidth="2" />
        <path d="M30.5 19 L35 19 L42 51 L36.5 51 Z" fill="#3B2618" />
        <path d="M16.6 30 L37.3 30" fill="none" stroke="#3B2618" strokeWidth="1.2" />
        {/* platen jaw and the sheet in it */}
        <rect x="21" y="32" width="12" height="15" fill="#E6D6B5" stroke={INK} strokeWidth="1.5" />
        <rect x="21" y="32" width="3.6" height="15" fill="#B98A3E" stroke={INK} strokeWidth="1.3" />
        {/* ink disc */}
        <rect x="25.6" y="12" width="3" height="7" fill="#3B2618" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="27" cy="11.5" rx="10.5" ry="3.4" fill={INK} />
        <path d="M20 10.4 Q24 8.8 29 9.2" fill="none" stroke="#FBF6EA" strokeWidth="1" opacity=".7" />
        {/* base */}
        <rect x="6" y="50.5" width="52" height="6.5" rx="1" fill="#3B2618" stroke={INK} strokeWidth="2" />
        {/* crank */}
        <path d="M46 33 L37.5 37" fill="none" stroke={INK} strokeWidth="2.6" />
        {/* flywheel */}
        <circle cx="46" cy="33" r="12" fill="none" stroke={INK} strokeWidth="6" />
        <circle cx="46" cy="33" r="12" fill="none" stroke="#B98A3E" strokeWidth="3.2" />
        <path d="M37.6 27.6 A10.6 10.6 0 0 1 46 21.4" fill="none" stroke="#DDBA72" strokeWidth="1.6" />
        <g className={jammed ? 'pb-flywheel pb-flywheel--stuck' : 'pb-flywheel'}>
          {spokes.map((p, i) => (
            <path key={i} d={`M46 33 L${p.x.toFixed(2)} ${p.y.toFixed(2)}`} fill="none" stroke={INK} strokeWidth="1.4" />
          ))}
        </g>
        <circle cx="46" cy="33" r="2.8" fill="#B98A3E" stroke={INK} strokeWidth="1.3" />
      </g>
      {jammed ? (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M22 41 L12.5 43.5 L13.6 47.6 L22.4 45 Z" fill="#B23A30" stroke={INK} strokeWidth="1.3" />
          <g className="pb-legs-a">
            <path d="M24 38 L15 33" stroke={INK} strokeWidth="4.6" fill="none" />
            <path d="M24 38 L15 33" stroke="#FBF6EA" strokeWidth="2.6" strokeDasharray="2 2" fill="none" />
            <path d="M24 38 L15 33" stroke="#B23A30" strokeWidth="2.6" strokeDasharray="2 2" strokeDashoffset="2" fill="none" />
            <path d="M15.6 30.6 c-2.6 -1.6 -5.6 -0.6 -6 1.6 c2 -0.4 3 0.8 3.8 2.4 Z" fill="#5A3A28" stroke={INK} strokeWidth="1.2" />
          </g>
          <g className="pb-legs-b">
            <path d="M24 38 L14 36" stroke={INK} strokeWidth="4.6" fill="none" />
            <path d="M24 38 L14 36" stroke="#FBF6EA" strokeWidth="2.6" strokeDasharray="2 2" fill="none" />
            <path d="M24 38 L14 36" stroke="#B23A30" strokeWidth="2.6" strokeDasharray="2 2" strokeDashoffset="2" fill="none" />
            <path d="M14.4 33.6 c-2.8 -1 -5.6 0.4 -5.6 2.6 c1.8 -0.6 3 0.4 4.2 1.8 Z" fill="#5A3A28" stroke={INK} strokeWidth="1.2" />
          </g>
        </g>
      ) : null}
    </svg>
  );
}

/* ------------------------------------------------------------- frost, ice */

/** One icicle (spec 10.8 S1): Frost fill, a snow glint, cocoa outline. Height in px. */
export function Icicle({ height = 34, className, style }: { height?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} width={height * 0.42} height={height} viewBox="0 0 16 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0.8 0.5 H15.2 L10.6 21 Q9.3 28 8.1 38.6 Q7 28 5.6 21 Z" fill="#A8C8D6" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d="M4.4 3.2 L7.3 21" fill="none" stroke="#FBF6EA" strokeWidth="1.5" strokeLinecap="round" opacity=".85" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Frost-crystal strokes for one corner: snow lines over a Deep Frost hairline (spec 10.8 S1). */
export function FrostCorner({ strokes = 2, className, style }: { strokes?: 1 | 2; className?: string; style?: CSSProperties }) {
  const fern = 'M2 2 L30 22 M10 7.7 L8.6 14.6 M10 7.7 L17 6 M18.6 13.8 L17.2 20.4 M18.6 13.8 L25.4 12.4 M25 18.4 L24.2 23.4';
  const fern2 = 'M2 2 L14 34 M5.6 11.6 L1.4 15.8 M5.6 11.6 L11.4 10.6 M9.6 22.4 L5.4 26.8 M9.6 22.4 L15.6 21.6';
  return (
    <svg className={className} style={style} width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="pb-frost-line" pathLength={1} d={fern} stroke="#5F8C9F" strokeWidth="2.8" opacity=".55" />
        <path className="pb-frost-line" pathLength={1} d={fern} stroke="#FBF6EA" strokeWidth="1.6" />
        {strokes === 2 ? (
          <>
            <path className="pb-frost-line" pathLength={1} d={fern2} stroke="#5F8C9F" strokeWidth="2.8" opacity=".55" />
            <path className="pb-frost-line" pathLength={1} d={fern2} stroke="#FBF6EA" strokeWidth="1.6" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------ legs, shoes */

/** Two drawn cocoa legs with tiny walnut curl-toe shoes, swinging on twos (spec 10.8 S4). */
export function DanglingLegs({ className }: { className?: string }) {
  const leg = (
    <>
      <path d="M0 0 L0 20" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-3.6 19.4 h6.2 c3.4 0 5.8 1.8 5.8 3.8 c0 1.6 -1.6 2.6 -3.8 2.6 h-8.4 c-1.6 0 -2.6 -1 -2.6 -2.6 c0 -2 1.2 -3.8 2.8 -3.8 z" fill="#5A3A28" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8.4 23 c1.8 -0.4 2.6 -2 2 -3.4" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </>
  );
  return (
    <svg className={className} width="64" height="30" viewBox="-12 0 64 30" aria-hidden="true" focusable="false">
      <g transform="translate(10 0)">
        <g className="pb-leg pb-leg--l">{leg}</g>
      </g>
      <g transform="translate(30 0)">
        <g className="pb-leg pb-leg--r">{leg}</g>
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- envelope */

/** An opened envelope seen from the front, flap up behind (the letter rises out of it). */
export function EnvelopePocket({ tone = 'aged', className }: { tone?: 'aged' | 'blush'; className?: string }) {
  const paper = tone === 'blush' ? '#E8C4B5' : '#E6D6B5';
  const inside = tone === 'blush' ? '#8A2B3B' : '#C29A6B';
  return (
    <svg className={className} viewBox="0 0 440 150" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M4 60 L220 6 L436 60 Z" fill={inside} stroke={INK} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <rect x="4" y="60" width="432" height="86" fill={paper} stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <path d="M4 60 L204 116 Q220 121 236 116 L436 60" fill="none" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d="M4 146 L168 98 M436 146 L272 98" fill="none" stroke={INK} strokeWidth="1.2" opacity=".55" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ------------------------------------------------------------------ pencil */

/** Red-tipped pencil tied to a twine string (complaint card). Origin of the swing is the top of the string. */
export function PencilOnString({ className }: { className?: string }) {
  return (
    <svg className={className} width="26" height="118" viewBox="0 0 26 118" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 1 C9 14 16 26 12.5 40" stroke={INK} strokeWidth="5" />
        <path d="M13 1 C9 14 16 26 12.5 40" stroke="#C29A6B" strokeWidth="3" />
        <path d="M13 1 C9 14 16 26 12.5 40" stroke="#3B2618" strokeWidth="1" strokeDasharray="3 2" />
      </g>
      <g strokeLinejoin="round">
        <rect x="8" y="40" width="10" height="9" rx="1.5" fill="#B23A30" stroke={INK} strokeWidth="1.5" />
        <rect x="7.6" y="48" width="10.8" height="5" fill="#7C5A24" stroke={INK} strokeWidth="1.4" />
        <path d="M8 53 H18 V94 H8 Z" fill="#B98A3E" stroke={INK} strokeWidth="1.6" />
        <path d="M10.4 54 V93" stroke="#DDBA72" strokeWidth="2" />
        <path d="M15.8 54 V93" stroke="#7C5A24" strokeWidth="1.4" />
        <path d="M8 94 L13 110 L18 94 Z" fill="#E6D6B5" stroke={INK} strokeWidth="1.5" />
        <path d="M11.2 104.4 L13 110 L14.8 104.4 Z" fill={INK} />
        <path d="M6.6 45 C9 42.6 17 42.6 19.4 45" fill="none" stroke="#C29A6B" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
