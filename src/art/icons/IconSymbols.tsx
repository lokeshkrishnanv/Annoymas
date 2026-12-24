import type { CSSProperties, ReactNode } from 'react';
import { ICON_IDS, type IconId } from './ids';

/*
 * The North Pole Press icon sprite (spec 6). One <symbol id="i-{id}" viewBox="0 0 24 24"> per id in ./ids.ts,
 * mounted once inside <ArtDefs/> and drawn through <Icon name=… />. Owner: design-system.
 *
 * Construction (every symbol follows it, so the set reads as one hand):
 * - 24 unit grid, live area about 2 to 22. Lines are currentColor at var(--icon-stroke, 2) with round caps and
 *   joins; Icon sets the stroke per size so lines land near 1.75 px at 16 and 2 px at 24.
 * - Interior detail uses FINE (0.7 of the line). Circles are hand inked: four quarter arcs whose radii wobble by
 *   less than half a unit, so no two circles in the set are perfect.
 * - At most one spot fill, offset (0.75, 0.75) under the line (the second printing plate), coloured with
 *   var(--icon-spot, <palette hex>). spot="transparent" on <Icon> removes it.
 * - Gaps between parallel strokes stay near 3 units or more so nothing closes up at 16 px.
 * - Nothing animates; icons never react to hover.
 */

const RED = '#B23A30';
const BRICK = '#CF6A57';
const GOLD = '#B98A3E';
const GOLD_HI = '#DDBA72';
const FOREST = '#1F3D2B';
const SPRUCE = '#3E6B4C';
const BURGUNDY = '#6B1E2B';
const SNOW = '#FBF6EA';
const AGED = '#E6D6B5';
const KRAFT = '#C29A6B';
const WALNUT = '#5A3A28';
const ICE = '#A8C8D6';

const spot = (hex: string) => `var(--icon-spot, ${hex})`;

const LINE: CSSProperties = { strokeWidth: 'var(--icon-stroke, 2)' };
const FINE: CSSProperties = { strokeWidth: 'calc(var(--icon-stroke, 2) * 0.7)' };
const HEAVY: CSSProperties = { strokeWidth: 'calc(var(--icon-stroke, 2) * 1.5)' };

const r2 = (v: number) => Number(v.toFixed(2));

type Wobble = readonly [number, number, number, number];
const WOBBLES: readonly Wobble[] = [
  [0.3, -0.2, 0.25, -0.35],
  [-0.25, 0.3, -0.3, 0.2],
  [0.2, 0.35, -0.2, -0.3],
  [-0.35, -0.25, 0.3, 0.25],
];

/** Hand-inked ellipse: quarter arcs right, bottom, left, top, each with its own radius (wobble scaled for small rings). */
function oval(cx: number, cy: number, rx: number, ry: number, variant = 0): string {
  const w = WOBBLES[variant % WOBBLES.length];
  const k = Math.min(1, Math.min(rx, ry) / 5);
  const right = rx + w[0] * k;
  const bottom = ry + w[1] * k;
  const left = rx + w[2] * k;
  const top = ry + w[3] * k;
  return (
    `M${r2(cx + right)} ${r2(cy)}` +
    `A${r2(right)} ${r2(bottom)} 0 0 1 ${r2(cx)} ${r2(cy + bottom)}` +
    `A${r2(left)} ${r2(bottom)} 0 0 1 ${r2(cx - left)} ${r2(cy)}` +
    `A${r2(left)} ${r2(top)} 0 0 1 ${r2(cx)} ${r2(cy - top)}` +
    `A${r2(right)} ${r2(top)} 0 0 1 ${r2(cx + right)} ${r2(cy)}Z`
  );
}

const ring = (cx: number, cy: number, r: number, variant = 0) => oval(cx, cy, r, r, variant);

/** Annulus for spot bands (fill-rule evenodd). */
const band = (cx: number, cy: number, outer: number, inner: number) => `${ring(cx, cy, outer)}${ring(cx, cy, inner, 1)}`;

function starPath(cx: number, cy: number, outer: number, inner: number, rot = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rot + i * 36) * Math.PI) / 180;
    pts.push(`${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`);
  }
  return `M${pts.join('L')}Z`;
}

function rotPt(x: number, y: number, deg: number, cx = 12, cy = 12): string {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return `${r2(cx + dx * Math.cos(a) - dy * Math.sin(a))} ${r2(cy + dx * Math.sin(a) + dy * Math.cos(a))}`;
}

/** Six arms with V dendrites, built from one arm rotated in 60 degree steps. */
const SNOWFLAKE = (() => {
  let d = '';
  for (const deg of [0, 60, 120]) d += `M${rotPt(12, 2.4, deg)}L${rotPt(12, 21.6, deg)}`;
  for (const deg of [0, 60, 120, 180, 240, 300]) d += `M${rotPt(9.5, 4.3, deg)}L${rotPt(12, 6.8, deg)}L${rotPt(14.5, 4.3, deg)}`;
  return d;
})();

const SNOWFLAKE_CORE = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) pts.push(rotPt(12, 9.3, i * 60));
  return `M${pts.join('L')}Z`;
})();

/** Wax seal edge: a circle pushed out into soft bumps. */
function scallop(cx: number, cy: number, r: number, bumps: number, depth: number): string {
  let d = '';
  for (let i = 0; i < bumps; i++) {
    const a0 = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / bumps) * Math.PI * 2 - Math.PI / 2;
    const am = (a0 + a1) / 2;
    const rr = r + depth * 2 * (i % 3 === 1 ? 0.8 : 1);
    if (i === 0) d += `M${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))}`;
    d += `Q${r2(cx + rr * Math.cos(am))} ${r2(cy + rr * Math.sin(am))} ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))}`;
  }
  return `${d}Z`;
}

/* Tested paths (spec 6, the Toy Works proof sheet): recoloured only. */
const HORN = 'M3 11 h4 C 11 11, 15 7, 18 4 v16 C 15 17, 11 13, 7 13 h-4 z';
const HORN_ON = `${HORN} M18 4 C 20.5 7, 20.5 17, 18 20 M21.5 9.5 C 22.3 11, 22.3 13, 21.5 14.5`;
const MANICULE =
  'M6 8.5 C 8 8, 9.5 7, 11 7.5 L 21 7.5 C 22.4 7.5, 22.4 10, 21 10 L 13.5 10 C 15 10, 15 12.5, 13.5 12.5 C 15 12.5, 15 15, 13.5 15 C 14.8 15, 14.8 17, 13 17 L 6 17';
const BASKET = 'M3 9 h18 l-2 10 h-14 z';
const BASKET_LINES = `${BASKET} M7.5 9 l3 -5 M16.5 9 l-3 -5 M8.5 12 v4 M12 12 v4 M15.5 12 v4`;
const SHACKLE_SHUT = 'M8 11 V8 a4 4 0 0 1 8 0 v3';
const SHACKLE_OPEN = 'M8 11 V6.5 a4 4 0 0 1 8 0 v1.6';
const TREE = 'M12 2.5 l5 7 h-3 l4 6 h-3 l4 4.5 h-14 l4 -4.5 h-3 l4 -6 h-3 z';
const GIFT_LINES = 'M4 9 h16 v11 h-16 z M3 6 h18 v3 h-18 z M12 6 v14 M12 6 c-2.5 -4 -6 -1.5 -3 0 M12 6 c2.5 -4 6 -1.5 3 0';
const COOKIE =
  'M12 3 a3 3 0 0 1 0 6 a3 3 0 0 1 0 -6 M9 9 h6 l4 3 l-1 1.5 l-3 -1.5 v3 l3 5 l-2 1 l-4 -4 l-4 4 l-2 -1 l3 -5 v-3 l-3 1.5 l-1 -1.5 z';
const FLAME = 'M12 3 c2 2.5 2 4.5 0 5.5 c-2 -1 -2 -3 0 -5.5 z';
const CANDLE = 'M9 10.5 h6 v10.5 h-6 z M12 8.5 v2';
const COAL = 'M5 15 l2 -6 l6 -3 l6 3 l1 7 l-6 4 l-7 -1 z';
const PHONE_BASE = 'M6.5 21 h11 l-1.5 -2.5 h-8 z';
const PHONE =
  `${PHONE_BASE} M11 18.5 V7.5 M7.5 4 h7 l-1.5 3.5 h-4 z M11 11 h4.2 M16.2 8.6 h3.2 l-.5 2.2 h-2.2 z M17.8 10.8 v4.6 M16.2 17.6 h3.2 l-.5 -2.2 h-2.2 z`;

/* Shared drawn parts. */
const BELLS_SPOT = `${ring(6.8, 15.4, 4)}${ring(17.2, 15.4, 4, 1)}`;
const BELLS_LINE =
  `${ring(6.8, 15.4, 4)}${ring(17.2, 15.4, 4, 1)}` +
  'M4.9 16.7Q6.8 18 8.7 16.7M15.3 16.7Q17.2 18 19.1 16.7' +
  'M7.6 11.5L10.6 7.4M16.4 11.5L13.4 7.4';
const BOW = 'M12 6.6C10.6 4.2 8.6 4.1 8.8 5.7C9 7 10.7 7.2 12 6.6C13.4 4.2 15.4 4.1 15.2 5.7C15 7 13.3 7.2 12 6.6Z';
const TAPE = 'M1.9 15.1L20.8 8.7L21.7 10.3L22.2 12.9L3.3 19.3L2.6 17.5Z';
const STAMP_RING = ring(12, 12, 9.3, 2);
const STAMP_BAND = band(12, 12, 9.3, 6.9);

interface IconDrawing {
  /** Single spot-colour fill (or spot-colour line), drawn on the offset plate under the line. */
  spot?: ReactNode;
  /** Line work (inherits currentColor, the icon stroke, round caps and joins, fill none). */
  line: ReactNode;
  /** Symbol-local defs (clip paths). Ids must start with i-{id}-. */
  defs?: ReactNode;
}

const ICONS: Record<IconId, IconDrawing> = {
  /* ------------------------------------------------------------ controls and chrome */
  close: {
    spot: (
      <path
        d="M15.3 3.5C9.6 1.9 3.3 6.2 3.1 12.1C2.9 17.9 7.3 21.2 12.2 21.1C17.5 21 21.2 17.2 21 12.1C20.9 10.5 20.4 9.2 19.6 8"
        fill="none"
        stroke={spot(RED)}
        style={FINE}
      />
    ),
    line: <path d="M8.4 8.1C10.9 10.3 13.3 12.9 15.8 15.9M15.9 8.1C13.4 10.5 11 13.1 8.2 15.9" />,
  },
  'sound-on': {
    spot: <path d={HORN} fill={spot(GOLD)} />,
    line: <path d={HORN_ON} />,
  },
  'sound-off': {
    spot: (
      <path d="M17.4 8.6H20.6M17 12H21M17.4 15.4H20.6" fill="none" stroke={spot(RED)} strokeLinecap="butt" style={{ strokeWidth: 1.9 }} />
    ),
    line: <path d={`M18 6.8V4C15 7 11 11 7 11H3V13H7C11 13 15 17 18 20V17.2${oval(19, 12, 2, 6)}`} />,
  },
  music: {
    spot: <path d={BELLS_SPOT} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={BELLS_LINE} />
        <path d={BOW} style={FINE} />
      </>
    ),
  },
  'music-off': {
    defs: (
      <clipPath id="i-music-off-cut">
        <path clipRule="evenodd" d="M-2-2H26V26H-2Z M0.2 14.2L21.4 7L23.8 13.9L2.6 21Z" />
      </clipPath>
    ),
    spot: <path d={BELLS_SPOT} fill={spot(GOLD)} clipPath="url(#i-music-off-cut)" />,
    line: (
      <>
        <g clipPath="url(#i-music-off-cut)">
          <path d={BELLS_LINE} />
          <path d={BOW} style={FINE} />
        </g>
        <path d={TAPE} />
        <path d="M8.2 15.2L9.4 14.8M13.6 13.8L14.8 13.4" style={FINE} />
      </>
    ),
  },
  settings: {
    spot: <path d="M12 7.2C10.4 3.6 4.6 3.4 4.4 7.6C4.2 11.6 9.8 12.2 12 9C14.2 12.2 19.8 11.6 19.6 7.6C19.4 3.4 13.6 3.6 12 7.2Z" fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M12 7.2C10.4 3.6 4.6 3.4 4.4 7.6C4.2 11.6 9.8 12.2 12 9C14.2 12.2 19.8 11.6 19.6 7.6C19.4 3.4 13.6 3.6 12 7.2Z" />
        <path d="M12 9.4V21M9.8 12.6H14.2M12 16.6H15.4V20.4H12" />
      </>
    ),
  },
  reset: {
    spot: <path d="M4.2 11.2C4.2 6.6 7.6 4 12 4C16.4 4 19.8 6.6 19.8 11.2Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M4.2 11.2C4.2 6.6 7.6 4 12 4C16.4 4 19.8 6.6 19.8 11.2Z" />
        <path d="M9.6 11.2V14.2M14.4 11.2V14.2M6.4 14.2H17.6L19.4 20.4H4.6Z" />
      </>
    ),
  },
  back: {
    spot: <rect x="2" y="8" width="4" height="9" fill={spot(SNOW)} transform="translate(24 0) scale(-1 1)" />,
    line: (
      <g transform="translate(24 0) scale(-1 1)">
        <rect x="2" y="8" width="4" height="9" />
        <path d={MANICULE} />
      </g>
    ),
  },
  forward: {
    spot: <rect x="2" y="8" width="4" height="9" fill={spot(SNOW)} />,
    line: (
      <>
        <rect x="2" y="8" width="4" height="9" />
        <path d={MANICULE} />
      </>
    ),
  },
  menu: {
    spot: <path d="M8.4 2.6H15.6C15.4 9 15.8 15 15.6 21.4L12 17.9L8.4 21.4C8.6 15 8.2 9 8.4 2.6Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M8.4 2.6H15.6C15.4 9 15.8 15 15.6 21.4L12 17.9L8.4 21.4C8.6 15 8.2 9 8.4 2.6Z" />
        <path d="M5 2.6H19" />
      </>
    ),
  },
  esc: {
    spot: <path d={ring(12, 12, 9.4, 1)} fill={spot(AGED)} />,
    line: (
      <>
        <path d={ring(12, 12, 9.4, 1)} />
        <path d={ring(12, 12, 7.2, 3)} style={FINE} />
        <text
          x="12"
          y="14.3"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 6.6, letterSpacing: '-0.02em' }}
        >
          Esc
        </text>
      </>
    ),
  },
  motion: {
    spot: <path d="M4.6 9.8C4.6 8 8 6.4 12 6.4C16 6.4 19.4 8 19.4 9.8C19.4 12 15.6 16.6 12 20.4C8.4 16.6 4.6 12 4.6 9.8Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M12 2.4V6.4M4.6 9.8C4.6 8 8 6.4 12 6.4C16 6.4 19.4 8 19.4 9.8C19.4 12 15.6 16.6 12 20.4C8.4 16.6 4.6 12 4.6 9.8ZM12 20.4V21.8" />
        <path d="M5.2 11.1C8.8 12.7 15.2 12.7 18.8 11.1M2.3 14.8C2.7 16.2 3.5 17.4 4.6 18.3M21.7 14.8C21.3 16.2 20.5 17.4 19.4 18.3" style={FINE} />
      </>
    ),
  },
  chaos: {
    spot: <path d="M4.4 13.6H16.4V21H4.4Z" fill={spot(FOREST)} />,
    line: (
      <>
        <path d="M4.4 13.6H16.4V21H4.4ZM16.4 13.6L20.4 9.4V16.8L16.4 21" />
        <path d="M10.4 13.6L13 12.2L8 10.6L10.4 9.2" />
        <path d={ring(10.4, 6.4, 2.6, 2)} />
        <path d="M8.3 4.8L7 2.4M12.5 4.8L13.8 2.4" style={FINE} />
      </>
    ),
  },
  burn: {
    spot: <path d={oval(0, 0, 2.3, 3.2)} fill={spot(RED)} transform="translate(13.9 10.1) rotate(45)" />,
    line: (
      <>
        <path d="M3.6 20.4L12.2 11.8" style={{ strokeWidth: 'calc(var(--icon-stroke, 2) * 1.15)' }} />
        <path d={oval(0, 0, 2.3, 3.2, 1)} transform="translate(13.9 10.1) rotate(45)" />
        <path d="M16.5 7.4C15.3 5.6 16.7 3.6 17.5 2.4C17.7 3.8 18.7 4 19.1 3C20.5 4.8 20.1 7 18.5 7.8C17.9 8.1 17.1 8 16.5 7.4Z" style={FINE} />
      </>
    ),
  },
  eraser: {
    spot: <path d="M3 8.6H9.6V15.4H3Z" fill={spot(BRICK)} transform="rotate(-28 12 12)" />,
    line: (
      <>
        <g transform="rotate(-28 12 12)">
          <path d="M3 8.6H21V15.4H3Z" />
          <path d="M9.6 8.6V15.4M12.8 12H18.2" style={FINE} />
        </g>
        <path d="M3.9 19.6h.1M6.6 21h.1" />
      </>
    ),
  },
  lock: {
    spot: <rect x="5" y="11" width="14" height="10" rx="1.5" fill={spot(GOLD)} />,
    line: (
      <>
        <path d={SHACKLE_SHUT} />
        <rect x="5" y="11" width="14" height="10" rx="1.5" />
        <path d="M12 14.5 v2.5" />
      </>
    ),
  },
  unlock: {
    spot: <rect x="5" y="11" width="14" height="10" rx="1.5" fill={spot(GOLD)} />,
    line: (
      <>
        <path d={SHACKLE_OPEN} />
        <rect x="5" y="11" width="14" height="10" rx="1.5" />
        <path d="M12 14.5 v2.5" />
      </>
    ),
  },
  info: {
    spot: <path d="M3.4 6.8L19.8 5.6L20.6 18.6L4.2 19.8Z" fill={spot(AGED)} />,
    line: (
      <>
        <path d="M3.4 6.8L19.8 5.6L20.6 18.6L4.2 19.8Z" />
        <path d="M12.6 12.4L12.9 16.6M11 16.8L14.6 16.5" />
        <circle cx="12.4" cy="9.6" r="1.15" fill="currentColor" stroke="none" />
        <circle cx="6.6" cy="8.9" r="1.35" fill="currentColor" stroke="none" />
      </>
    ),
  },
  alert: {
    spot: <path d={ring(12, 13.8, 7.4, 1)} fill={spot(RED)} />,
    line: (
      <>
        <path d={ring(12, 13.8, 7.4, 1)} />
        <path d="M10.2 6.6V4.6H13.8V6.6M12 9.4V14.2" />
        <circle cx="12" cy="17.3" r="1.2" fill="currentColor" stroke="none" />
        <path d="M16.9 9L15.5 11.3L17.3 13.1L16.1 15.4" style={FINE} />
      </>
    ),
  },
  hint: {
    spot: <path d="M8.2 8H15.8V17.4H8.2Z" fill={spot(GOLD_HI)} />,
    line: (
      <>
        <path d={ring(12, 3.3, 1.4, 2)} style={FINE} />
        <path d="M7.6 8L9.8 5.2H14.2L16.4 8ZM8.2 8V17.4M15.8 8V17.4M7.2 17.4H16.8V20.4H7.2Z" />
        <path d="M12 15.6C10.9 14.7 11.2 13 12 12C12.8 13 13.1 14.7 12 15.6Z" style={FINE} />
      </>
    ),
  },
  loading: {
    spot: <path d="M4.2 4.6H19.8C20.9 4.6 21.6 5.6 21.6 7.1C21.6 8.6 20.9 9.6 19.8 9.6H4.2C3.1 9.6 2.4 8.6 2.4 7.1C2.4 5.6 3.1 4.6 4.2 4.6Z" fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M4.2 4.6H19.8C20.9 4.6 21.6 5.6 21.6 7.1C21.6 8.6 20.9 9.6 19.8 9.6H4.2C3.1 9.6 2.4 8.6 2.4 7.1C2.4 5.6 3.1 4.6 4.2 4.6Z" />
        <path d="M4.2 4.6C5.3 4.6 6 5.6 6 7.1C6 8.6 5.3 9.6 4.2 9.6" style={FINE} />
        <path d="M19.8 9.6C19.8 12.4 17.6 13.6 14.6 14.2M14.4 13.2L16.4 15.2L10.6 21C10 21.6 9 21.6 8.4 21C7.8 20.4 7.8 19.4 8.4 18.8Z" />
      </>
    ),
  },

  /* ------------------------------------------------------------ chapters */
  home: {
    spot: <path d="M10 20.8V15.6C10 14.8 10.6 14.2 11.4 14.2H12.6C13.4 14.2 14 14.8 14 15.6V20.8Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M2.8 12.6L12 5.4L21.2 12.6M5.2 11V20.8M18.8 11V20.8M3.4 20.8H20.6" />
        <path d="M10 20.8V15.6C10 14.8 10.6 14.2 11.4 14.2H12.6C13.4 14.2 14 14.8 14 15.6V20.8M15.2 7.9V4.6H17.6V9.8" />
        <path d="M16.2 2.7C17 1.9 18.2 2.6 19 1.8" style={FINE} />
      </>
    ),
  },
  wishes: {
    spot: <path d={scallop(12, 12.9, 2.6, 7, 0.32)} fill={spot(BURGUNDY)} />,
    line: (
      <>
        <path d="M3 6.2H21V18.6H3Z" />
        <path d="M3 6.2L9.6 11.3M14.4 11.3L21 6.2" />
        <path d={scallop(12, 12.9, 2.6, 7, 0.32)} style={FINE} />
      </>
    ),
  },
  arcade: {
    spot: <path d={ring(12, 12, 9.2)} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={ring(12, 12, 9.2)} />
        <path d={starPath(12, 12.3, 5.6, 2.5)} style={FINE} />
        <path d={ring(12, 12.3, 0.9)} style={FINE} />
      </>
    ),
  },
  shop: {
    spot: <path d="M3 4.4H21V7.6Q19.5 10 18 7.6Q16.5 10 15 7.6Q13.5 10 12 7.6Q10.5 10 9 7.6Q7.5 10 6 7.6Q4.5 10 3 7.6Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M3 4.4H21V7.6Q19.5 10 18 7.6Q16.5 10 15 7.6Q13.5 10 12 7.6Q10.5 10 9 7.6Q7.5 10 6 7.6Q4.5 10 3 7.6Z" />
        <path d="M4.8 10V20.8M19.2 10V20.8M3 20.8H21M9.6 20.8V13H14.4V20.8" />
        <circle cx="13.2" cy="17.2" r="0.75" fill="currentColor" stroke="none" />
      </>
    ),
  },
  office: {
    spot: <path d="M3.6 10.4C4 7 7.4 5.2 12 5.2C16.6 5.2 20 7 20.4 10.4Z" fill={spot(FOREST)} />,
    line: (
      <>
        <path d="M3.6 10.4C4 7 7.4 5.2 12 5.2C16.6 5.2 20 7 20.4 10.4ZM12 10.4V17.4M6.4 20.6C6.6 18.6 8.8 17.4 12 17.4C15.2 17.4 17.4 18.6 17.6 20.6Z" />
        <path d="M16.8 10.4V13.2" style={FINE} />
        <circle cx="16.8" cy="14.3" r="1" fill="currentColor" stroke="none" />
      </>
    ),
  },
  advent: {
    spot: <path d="M13.4 5.8H15.5V10.4H13.4Z" fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M3.6 3.2H20.4V20.8H3.6Z" />
        <path d="M6 5.8H10.6V10.4H6ZM6 13.6H10.6V18.2H6ZM13.4 13.6H18V18.2H13.4ZM13.4 5.8H18V10.4" style={FINE} />
        <path d="M18 5.8L15.6 4.7V11.5L18 10.4" />
      </>
    ),
  },
  records: {
    spot: <path d={ring(12, 17.6, 3.9, 3)} fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M3.2 3.4H20.8V12.4H3.2Z" />
        <path d="M6.8 7.9H17.2" style={FINE} />
        <path d="M9.6 12.4L11.4 14.2M14.4 12.4L12.6 14.2" />
        <path d={ring(12, 17.6, 3.9, 3)} />
      </>
    ),
  },
  colophon: {
    spot: <path d="M13.6 18.8H16.4V22.6L15 21.4L13.6 22.6Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M5.4 3.6C5.4 2.9 5.9 2.4 6.6 2.4H18.6V16.4H6.8C5.9 16.4 5.4 17 5.4 17.8C5.4 18.6 5.9 19.2 6.8 19.2H18.6M5.4 3.6V17.8" />
        <path d="M9.2 6.4H15V9.2H9.2Z" style={FINE} />
        <path d="M13.6 19.2V22.6L15 21.4L16.4 22.6V19.2" />
      </>
    ),
  },
  finale: {
    spot: <path d="M15.2 7.4H19.4V12H15.2Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M2.6 5.2H21.4V18.8H2.6Z" />
        <path d="M15.2 7.4H19.4V12H15.2Z" />
        <path d="M12 8.2V16.2M13.8 15H19.4M4.8 10C5.7 9.3 6.5 10.7 7.4 10C8.3 9.3 9.1 10.7 10 10M4.8 13.4H9.8" style={FINE} />
      </>
    ),
  },

  /* ------------------------------------------------------------ objects and states */
  cart: {
    spot: <path d={BASKET} fill={spot(KRAFT)} />,
    line: <path d={BASKET_LINES} />,
  },
  medal: {
    spot: <path d={ring(12, 15.4, 5.6, 1)} fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M7 2.6H17L13.4 9.9M7 2.6L10.6 9.9" />
        <path d="M12 2.6V8.4" style={FINE} />
        <path d={ring(12, 15.4, 5.6, 1)} />
        <path d={ring(12, 15.4, 3.1, 2)} style={FINE} />
      </>
    ),
  },
  time: {
    spot: <path d={ring(12, 13.6, 7.4, 2)} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={ring(12, 13.6, 7.4, 2)} />
        <path d="M10.9 6.2V4.8H13.1V6.2M12 13.6V9.4M12 13.6L15 15.2" />
        <path d={ring(12, 3.2, 1.4, 1)} style={FINE} />
        <path d="M10.5 3C7.6 2.3 4.3 3.4 2.6 6.4" style={FINE} />
      </>
    ),
  },
  stopwatch: {
    spot: <path d={ring(12, 13.8, 7.4, 3)} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={ring(12, 13.8, 7.4, 3)} />
        <path d="M10.2 2.8H13.8M12 2.8V6.4M17.5 7.4L19.1 5.8M12 13.8L9.6 9.6" />
        <path d="M12 7.6V8.8" style={FINE} />
        <circle cx="12" cy="13.8" r="0.95" fill="currentColor" stroke="none" />
      </>
    ),
  },
  life: {
    spot: <path d={FLAME} fill={spot(GOLD)} />,
    line: <path d={`${FLAME} ${CANDLE}`} />,
  },
  'life-out': {
    line: (
      <>
        <path d={CANDLE} />
        <path d="M12 7.6C10.6 6.5 13.4 5.4 12 4C11 3 12.4 2.2 13.1 1.8" style={FINE} />
      </>
    ),
  },
  score: {
    spot: <path d="M4.6 6.6C4.6 5.2 7.9 4 12 4C16.1 4 19.4 5.2 19.4 6.6V18.6C19.4 20 16.1 21.2 12 21.2C7.9 21.2 4.6 20 4.6 18.6Z" fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M4.6 6.6C4.6 5.2 7.9 4 12 4C16.1 4 19.4 5.2 19.4 6.6C19.4 8 16.1 9.2 12 9.2C7.9 9.2 4.6 8 4.6 6.6ZM4.6 6.6V18.6C4.6 20 7.9 21.2 12 21.2C16.1 21.2 19.4 20 19.4 18.6V6.6" />
        <path d="M4.6 10.6C4.6 12 7.9 13.2 12 13.2C16.1 13.2 19.4 12 19.4 10.6M4.6 14.6C4.6 16 7.9 17.2 12 17.2C16.1 17.2 19.4 16 19.4 14.6" />
      </>
    ),
  },
  play: {
    spot: <path d="M8.54 15A5.6 5.6 0 1 1 15.46 15Z" fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M8.54 15A5.6 5.6 0 1 1 15.46 15" />
        <path d="M8.54 15H4.4A1.8 1.8 0 0 0 4.4 18.6H19.6A1.8 1.8 0 0 0 19.6 15H15.46" />
        <path d={starPath(12, 10.8, 2.6, 1.15)} style={FINE} />
      </>
    ),
  },
  restart: {
    spot: <path d={`${ring(16.9, 7.3, 2.2, 1)}${ring(10.2, 14.2, 2.4, 2)}`} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={ring(10.2, 14.2, 2.4, 2)} />
        <path d="M11.9 12.5L15.3 8.9" />
        <path d={ring(16.9, 7.3, 2.2, 1)} />
        <path d="M8 21.2A7.4 7.4 0 0 1 3.7 10.4" style={FINE} />
      </>
    ),
  },
  coal: {
    spot: <path d={COAL} fill={spot(WALNUT)} />,
    line: <path d={`${COAL} M13 4.5 c-1 -1 1 -2 0 -3`} />,
  },
  'stamp-ok': {
    spot: <path d={STAMP_BAND} fill={spot(SPRUCE)} fillRule="evenodd" />,
    line: (
      <>
        <path d={STAMP_RING} />
        <g transform="rotate(-12 12 12)" style={FINE}>
          <path d={oval(9, 12, 1.9, 2.9, 1)} />
          <path d="M12.7 9.1V14.9M16.2 9.1L12.9 12.3L16.4 14.9" />
        </g>
      </>
    ),
  },
  'stamp-no': {
    spot: <path d={STAMP_BAND} fill={spot(RED)} fillRule="evenodd" />,
    line: (
      <>
        <path d={STAMP_RING} />
        <g transform="rotate(-12 12 12)" style={FINE}>
          <path d="M7.3 14.9V9.1L10.8 14.9V9.1" />
          <path d={oval(14.9, 12, 1.9, 2.9, 3)} />
        </g>
      </>
    ),
  },
  telegram: {
    spot: <path d="M3 17.8H21V20.6H3Z" fill={spot(GOLD)} />,
    line: (
      <>
        <path d="M3 17.8H21V20.6H3ZM14.6 17.8V14.4H16.8V17.8M5.8 13.4L20.2 11.8" />
        <path d="M3.4 11.6C3.4 10.4 4.8 9.6 6.4 9.6C8 9.6 9.4 10.4 9.4 11.6ZM6.4 11.6V13.1" />
        <path d="M6.6 14.8V17.8M11 13V17.8" style={FINE} />
      </>
    ),
  },
  telephone: {
    spot: <path d={PHONE_BASE} fill={spot(GOLD)} />,
    line: <path d={PHONE} />,
  },
  elf: {
    spot: <path d="M4.6 16.4C5 10.4 8.2 5.4 13.2 4C16.6 3.1 19.4 4.4 20.2 7.4L18.8 8C18.2 6.9 17.2 6.9 16.6 7.8C15.6 9.6 16.8 13.4 17.8 16.2Z" fill={spot(FOREST)} />,
    line: (
      <>
        <path d="M4.6 16.4C5 10.4 8.2 5.4 13.2 4C16.6 3.1 19.4 4.4 20.2 7.4L18.8 8C18.2 6.9 17.2 6.9 16.6 7.8C15.6 9.6 16.8 13.4 17.8 16.2" />
        <path d="M3.4 16.8C8.6 15.2 13.8 15.2 19 16.8V20.4C13.8 18.8 8.6 18.8 3.4 20.4Z" />
        <path d={ring(19.8, 10.2, 1.7, 3)} />
      </>
    ),
  },
  santa: {
    spot: <path d="M4.6 15C5.2 9.6 8.4 5.6 12.6 5.2C16.2 4.9 19 7.4 20 11L18.4 11.8C17.6 11.4 17 12.8 17.2 15Z" fill={spot(RED)} />,
    line: (
      <>
        <path d="M4.6 15C5.2 9.6 8.4 5.6 12.6 5.2C16.2 4.9 19 7.4 20 11M17.2 15C17 12.8 17.6 11.4 18.4 11.8" />
        <path d="M4.4 15H17.6C18.8 15 19.6 15.9 19.6 17.1C19.6 18.3 18.8 19.2 17.6 19.2H4.4C3.2 19.2 2.4 18.3 2.4 17.1C2.4 15.9 3.2 15 4.4 15Z" />
        <path d={ring(20.2, 12.6, 2, 2)} />
      </>
    ),
  },
  rudolph: {
    spot: <path d={ring(12, 18.2, 2.1, 1)} fill={spot(RED)} />,
    line: (
      <>
        <path d="M8.8 12C8.6 15.8 9.7 19.6 12 19.6C14.3 19.6 15.4 15.8 15.2 12C14.4 10.8 13.3 10.2 12 10.2C10.7 10.2 9.6 10.8 8.8 12Z" />
        <path d="M10 10.4C9.4 7.8 7.6 5.6 4.8 4.2M8.3 7.3C8.6 5.6 8.2 3.9 7.2 2.6M6.6 5.4C5.2 6 4 6.9 3 8M14 10.4C14.6 7.8 16.4 5.6 19.2 4.2M15.7 7.3C15.4 5.6 15.8 3.9 16.8 2.6M17.4 5.4C18.8 6 20 6.9 21 8" />
        <path d={ring(12, 18.2, 2.1, 1)} style={FINE} />
      </>
    ),
  },
  present: {
    spot: <rect x="4" y="9" width="16" height="11" fill={spot(RED)} />,
    line: <path d={GIFT_LINES} />,
  },
  tree: {
    spot: <path d={TREE} fill={spot(FOREST)} />,
    line: <path d={`${TREE} M12 20 v2`} />,
  },
  bauble: {
    spot: <path d={ring(12, 14, 7.2, 3)} fill={spot(RED)} />,
    line: (
      <>
        <path d={ring(12, 14, 7.2, 3)} />
        <path d="M10.1 6.9V4.9H13.9V6.9" />
        <path d="M5.3 12.8C9.2 14.4 14.8 14.4 18.7 12.8M12 4.9C11 3.6 11.4 2.3 12 2.3C12.6 2.3 13 3.6 12 4.9" style={FINE} />
      </>
    ),
  },
  snowflake: {
    spot: <path d={SNOWFLAKE_CORE} fill={spot(ICE)} />,
    line: <path d={SNOWFLAKE} />,
  },
  cookie: {
    spot: <path d={COOKIE} fill={spot(KRAFT)} />,
    line: <path d={COOKIE} />,
  },
  tin: {
    spot: <path d="M4 8C4 6.3 7.6 5 12 5C16.4 5 20 6.3 20 8V11C20 11.7 19.8 12.3 19.4 12.8V18.2C19.4 19.9 16.1 21.2 12 21.2C7.9 21.2 4.6 19.9 4.6 18.2V12.8C4.2 12.3 4 11.7 4 11Z" fill={spot(BURGUNDY)} />,
    line: (
      <>
        <path d="M4 8C4 6.3 7.6 5 12 5C16.4 5 20 6.3 20 8C20 9.7 16.4 11 12 11C7.6 11 4 9.7 4 8ZM4 8V11C4 12.7 7.6 14 12 14C16.4 14 20 12.7 20 11V8" />
        <path d="M4.6 12.9V18.2C4.6 19.9 7.9 21.2 12 21.2C16.1 21.2 19.4 19.9 19.4 18.2V12.9" />
      </>
    ),
  },
  sock: {
    defs: (
      <clipPath id="i-sock-cut">
        <path d="M8.2 2.8H15.2V12.2L18.8 15.4C20.4 16.9 20.4 19.4 18.8 20.8C17.4 22 15.2 21.9 13.9 20.6L8.9 15.6C8.4 15.1 8.2 14.5 8.2 13.8Z" />
      </clipPath>
    ),
    spot: <path d="M7 2H17V5.8H7ZM7 8.4H17V11H7ZM15 18.2L22 14.6V23H15Z" fill={spot(RED)} clipPath="url(#i-sock-cut)" />,
    line: (
      <>
        <path d="M8.2 2.8H15.2V12.2L18.8 15.4C20.4 16.9 20.4 19.4 18.8 20.8C17.4 22 15.2 21.9 13.9 20.6L8.9 15.6C8.4 15.1 8.2 14.5 8.2 13.8Z" />
        <path d="M8.2 5.8H15.2" style={FINE} />
      </>
    ),
  },
  'heart-seal': {
    spot: <path d={scallop(12, 12, 8.6, 9, 0.55)} fill={spot(BURGUNDY)} />,
    line: (
      <>
        <path d={scallop(12, 12, 8.6, 9, 0.55)} />
        <path d="M12 16.4C9.1 14.5 7.4 12.8 7.4 10.7C7.4 9.4 8.4 8.4 9.7 8.4C10.7 8.4 11.5 9 12 9.9C12.5 9 13.3 8.4 14.3 8.4C15.6 8.4 16.6 9.4 16.6 10.7C16.6 12.8 14.9 14.5 12 16.4Z" style={FINE} />
        <path d="M12.8 3.9L11.4 8.6L13.3 11.4L11.5 14.4L12.6 20.1" style={FINE} />
      </>
    ),
  },
  lever: {
    spot: <path d={ring(15, 5.6, 2.6, 2)} fill={spot(RED)} />,
    line: (
      <>
        <path d="M3.2 16.4H13.2V21H3.2ZM8.2 16.4L13.6 7.8" />
        <path d={ring(15, 5.6, 2.6, 2)} />
        <path d="M13.2 17.4H20.6L19.6 19.2L20.6 21H13.2" style={FINE} />
      </>
    ),
  },
  scissors: {
    spot: <path d={`${ring(6.6, 17.4, 2.9)}${ring(17.4, 17.4, 2.9, 1)}`} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={ring(6.6, 17.4, 2.9)} />
        <path d={ring(17.4, 17.4, 2.9, 1)} />
        <path d="M8.4 15.2L16.2 3.8M15.6 15.2L7.8 3.8" />
        <circle cx="12" cy="9.6" r="0.9" fill="currentColor" stroke="none" />
      </>
    ),
  },
  key: {
    spot: <path d={ring(7.2, 7.2, 3.9, 2)} fill={spot(GOLD)} />,
    line: (
      <>
        <path d={ring(7.2, 7.2, 3.9, 2)} />
        <path d="M10 10L20.4 20.4M16.4 16.4L18.2 14.6M18.6 18.6L20.4 16.8" />
      </>
    ),
  },
  magnifier: {
    spot: <path d={ring(10, 10, 6.6, 1)} fill={spot(ICE)} />,
    line: (
      <>
        <path d={ring(10, 10, 6.6, 1)} />
        <path d="M15.2 15.2L20.4 20.4" style={HEAVY} />
      </>
    ),
  },
  pen: {
    spot: <path d="M9.8 13.6C9.8 17 11 20.2 12 23C13 20.2 14.2 17 14.2 13.6Z" fill={spot(GOLD)} transform="rotate(42 12 12)" />,
    line: (
      <g transform="rotate(42 12 12)">
        <path d="M9.6 12V3.4C9.6 2 10.6 1 12 1C13.4 1 14.4 2 14.4 3.4V12ZM9.8 13.6C9.8 17 11 20.2 12 23C13 20.2 14.2 17 14.2 13.6M9.4 12H14.6V13.6H9.4Z" />
        <path d="M12 23V18.6" style={FINE} />
      </g>
    ),
  },
  ticket: {
    spot: <path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" fill={spot(RED)} transform="rotate(-8 12 12)" />,
    line: (
      <g transform="rotate(-8 12 12)">
        <path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" />
        <path d="M15 8.6v1.2M15 11.4v1.2M15 14.2v1.2" style={FINE} />
      </g>
    ),
  },
  sack: {
    spot: <path d="M8.6 7.4C4.6 9.6 3.2 13.8 4 17.4C4.8 20.4 7.8 21.6 12 21.6C16.2 21.6 19.2 20.4 20 17.4C20.8 13.8 19.4 9.6 15.4 7.4Z" fill={spot(KRAFT)} />,
    line: (
      <>
        <path d="M8.6 7.4C4.6 9.6 3.2 13.8 4 17.4C4.8 20.4 7.8 21.6 12 21.6C16.2 21.6 19.2 20.4 20 17.4C20.8 13.8 19.4 9.6 15.4 7.4" />
        <path d="M8.6 7.4C10.2 8.3 13.8 8.3 15.4 7.4M9 7.1C8.2 5.5 8.6 3.7 10 3.5C10.8 2.3 13.2 2.3 14 3.5C15.4 3.7 15.8 5.5 15 7.1" />
        <path d="M15.4 7.4L17.4 10.2" style={FINE} />
      </>
    ),
  },
  pin: {
    spot: <path d={ring(8.4, 8.4, 4.2, 1)} fill={spot(RED)} />,
    line: (
      <>
        <path d={ring(8.4, 8.4, 4.2, 1)} />
        <path d="M11.4 11.4L20.6 20.6" style={FINE} />
      </>
    ),
  },
  star: {
    spot: <path d="M12 2.8L14.6 8.7L21 9.3L16.2 13.5L17.7 19.8L12 16.5L6.3 19.8L7.8 13.5L3 9.3L9.4 8.7Z" fill={spot(GOLD)} />,
    line: <path d="M12 2.8L14.6 8.7L21 9.3L16.2 13.5L17.7 19.8L12 16.5L6.3 19.8L7.8 13.5L3 9.3L9.4 8.7Z" />,
  },
};

/** Every icon as a <symbol>. Rendered once inside <ArtDefs/>. */
export function IconSymbols() {
  return (
    <>
      {ICON_IDS.map((id) => {
        const art = ICONS[id];
        return (
          <symbol key={id} id={`i-${id}`} viewBox="0 0 24 24">
            {art.defs}
            {art.spot ? <g transform="translate(0.75 0.75)">{art.spot}</g> : null}
            <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={LINE}>
              {art.line}
            </g>
          </symbol>
        );
      })}
    </>
  );
}
