import { memo } from 'react';
import { INK, P } from '../../props/palette';

/*
 * The village panorama seen through the large letters (spec 5.8, 8.9).
 * Each band is drawn in word-local units: x runs from the first glyph's left edge, y = 0 is the
 * baseline, and the cap height of Ultra at 170 units is about 122. The front places each band
 * with translate + scale so the same drawing fits the wide and the narrow card.
 *
 * Glyph spans measured with the real Ultra web font at 170 units (scratch measure.mjs):
 *   NORTH: N 0..154, O 154..307, R 307..456, T 456..593, H 593..754
 *   POLE:  P 0..137, O 137..290, L 290..417, E 417..542
 */

export const NORTH_W = 754;
export const POLE_W = 542;
export const LETTER_FS = 170;

function Star({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  const d = [0, 60, 120]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      const dx = Math.cos(rad) * r;
      const dy = Math.sin(rad) * r;
      return `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    })
    .join('');
  return <path d={d} stroke={P.snow} strokeWidth="1.6" strokeLinecap="round" />;
}

/** Gabled cottage. (x, y) is the bottom-left of the body. */
function Cottage({ x, y, w, h, wall, roofRise, door = true, chimney }: { x: number; y: number; w: number; h: number; wall: string; roofRise: number; door?: boolean; chimney?: 'l' | 'r' }) {
  const top = y - h;
  const apexX = x + w / 2;
  const apexY = top - roofRise;
  const winS = Math.max(10, w * 0.2);
  const chX = chimney === 'l' ? x + w * 0.2 : x + w * 0.68;
  return (
    <g>
      {chimney ? (
        <g>
          <rect x={chX} y={apexY + roofRise * 0.2} width={w * 0.13} height={roofRise * 0.7} fill={P.umber} stroke={INK} strokeWidth="2" />
          {/* chimney smoke: three snow spirals drifting up */}
          <path
            d={`M${chX + w * 0.06} ${apexY + roofRise * 0.15} c-8 -8 8 -14 0 -22 c-8 -8 8 -14 0 -22 c-6 -6 6 -10 2 -16`}
            fill="none"
            stroke={P.snow}
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".85"
          />
        </g>
      ) : null}
      {/* wall and roof plane */}
      <rect x={x} y={top} width={w} height={h} fill={wall} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d={`M${x - 6} ${top + 2} L${apexX} ${apexY} L${x + w + 6} ${top + 2} Z`} fill={P.umber} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      {/* roof snow: a 9 unit round-capped snow stroke under a 2.4 ink line (spec 5.8) */}
      <path d={`M${x - 6} ${top + 2} L${apexX} ${apexY} L${x + w + 6} ${top + 2}`} fill="none" stroke={P.snow} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${x - 6} ${top + 2} L${apexX} ${apexY} L${x + w + 6} ${top + 2}`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* lit window with a stepped glow (flat rings, no blur) */}
      <g>
        <circle cx={x + w * 0.3} cy={top + h * 0.42} r={winS * 1.6} fill={P.goldHi} opacity=".12" />
        <circle cx={x + w * 0.3} cy={top + h * 0.42} r={winS * 1.15} fill={P.goldHi} opacity=".18" />
        <rect x={x + w * 0.3 - winS / 2} y={top + h * 0.42 - winS / 2} width={winS} height={winS} fill={P.goldHi} stroke={INK} strokeWidth="1.8" />
        <path d={`M${x + w * 0.3} ${top + h * 0.42 - winS / 2}V${top + h * 0.42 + winS / 2}M${x + w * 0.3 - winS / 2} ${top + h * 0.42}H${x + w * 0.3 + winS / 2}`} stroke={INK} strokeWidth="1.2" />
      </g>
      {door ? <path d={`M${x + w * 0.58} ${y} V${top + h * 0.38} a${w * 0.11} ${w * 0.11} 0 0 1 ${w * 0.22} 0 V${y}`} fill={P.red} stroke={INK} strokeWidth="2" /> : null}
      {/* shade on the right wall edge */}
      <rect x={x + w * 0.86} y={top} width={w * 0.14} height={h} fill="url(#np-hatch-ink)" opacity=".35" />
    </g>
  );
}

function Pine({ x, y, h, fill = P.forest }: { x: number; y: number; h: number; fill?: string }) {
  const w = h * 0.62;
  const t1 = `M${x} ${y - h} L${x + w * 0.32} ${y - h * 0.62} L${x + w * 0.16} ${y - h * 0.62} L${x + w * 0.46} ${y - h * 0.26} L${x + w * 0.24} ${y - h * 0.26} L${x + w * 0.5} ${y - h * 0.06} L${x - w * 0.5} ${y - h * 0.06} L${x - w * 0.24} ${y - h * 0.26} L${x - w * 0.46} ${y - h * 0.26} L${x - w * 0.16} ${y - h * 0.62} L${x - w * 0.32} ${y - h * 0.62} Z`;
  return (
    <g>
      <rect x={x - h * 0.05} y={y - h * 0.08} width={h * 0.1} height={h * 0.1} fill={P.walnut} stroke={INK} strokeWidth="2" />
      <path d={t1} fill={fill} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d={`M${x} ${y - h} L${x + w * 0.32} ${y - h * 0.62} L${x + w * 0.16} ${y - h * 0.62} L${x + w * 0.46} ${y - h * 0.26} L${x + w * 0.24} ${y - h * 0.26} L${x + w * 0.5} ${y - h * 0.06} L${x} ${y - h * 0.06} Z`} fill="url(#np-hatch-pine)" />
      {/* snow on the tier tips */}
      <path d={`M${x - w * 0.16} ${y - h * 0.62} L${x + w * 0.16} ${y - h * 0.62} M${x - w * 0.24} ${y - h * 0.26} L${x + w * 0.24} ${y - h * 0.26}`} stroke={P.snow} strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
}

/** Band 1, seen through NORTH: night sky, the moon in the T, a mountain range with snow caps, snowy foothills. */
export const NorthBand = memo(function NorthBand() {
  const peaks: Array<[number, number]> = [
    [40, -58],
    [150, -72],
    [280, -60],
    [420, -68],
    [560, -54],
    [700, -70],
  ];
  return (
    <g>
      <rect x="-30" y="-160" width="820" height="185" fill={P.pine} />
      {/* stars: sparse six-line asterisks, at most 12 in the scene */}
      <Star x={36} y={-100} />
      <Star x={118} y={-66} r={5} />
      <Star x={232} y={-108} />
      <Star x={362} y={-96} r={5} />
      <Star x={404} y={-52} r={4} />
      <Star x={664} y={-104} />
      <Star x={728} y={-60} r={5} />
      {/* the moon, through the T: snow disc, ice-hatched crescent, two Frost crater rings */}
      <g>
        <circle cx="526" cy="-92" r="30" fill={P.snow} stroke={INK} strokeWidth="2.2" />
        <path d="M542 -117 A30 30 0 0 1 526 -62 A24 24 0 0 0 542 -117 Z" fill="url(#np-hatch-ice)" />
        <circle cx="516" cy="-100" r="5" fill="none" stroke={P.ice} strokeWidth="1.6" />
        <circle cx="532" cy="-80" r="3.4" fill="none" stroke={P.ice} strokeWidth="1.4" />
      </g>
      {/* far range */}
      <path d="M-30 10 V-24 L60 -44 L120 -30 L210 -52 L300 -34 L380 -48 L470 -30 L590 -46 L680 -30 L790 -48 V10 Z" fill={P.spruce} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {/* main range */}
      <path
        d="M-30 10 L-30 -22 L40 -58 L92 -34 L150 -72 L214 -32 L280 -60 L350 -26 L420 -68 L492 -28 L560 -54 L630 -24 L700 -70 L790 -26 V10 Z"
        fill={P.forest}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* right faces in shade */}
      <path d="M40 -58 L92 -34 L64 -20 Z M150 -72 L214 -32 L172 -18 Z M280 -60 L350 -26 L304 -16 Z M420 -68 L492 -28 L446 -14 Z M560 -54 L630 -24 L584 -14 Z M700 -70 L790 -26 L728 -12 Z" fill="url(#np-hatch-ink)" opacity=".45" />
      {/* zigzag snow caps */}
      {peaks.map(([px, py]) => (
        <path
          key={px}
          d={`M${px - 20} ${py + 13} L${px} ${py} L${px + 22} ${py + 14} L${px + 13} ${py + 19} L${px + 4} ${py + 12} L${px - 5} ${py + 20} L${px - 12} ${py + 13} Z`}
          fill={P.snow}
          stroke={INK}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      ))}
      {/* snowy foothills along the baseline */}
      <path d="M-30 25 V-6 C60 -16 140 -2 230 -10 C330 -18 420 -4 520 -10 C610 -16 700 -4 790 -12 V25 Z" fill={P.snow} stroke={INK} strokeWidth="2.2" />
      <path d="M-30 25 V2 C120 -4 300 6 460 0 C600 -4 700 4 790 -2 V25 Z" fill="url(#np-hatch-ice)" opacity=".8" />
    </g>
  );
});

/** Band 2, seen through POLE: a pine in the P, a cottage in the O, the striped North Pole in the L, a cottage in the E. */
export const PoleBand = memo(function PoleBand() {
  return (
    <g>
      <rect x="-30" y="-160" width="620" height="185" fill={P.pine} />
      <Star x={70} y={-110} r={5} />
      <Star x={214} y={-114} r={4} />
      <Star x={378} y={-104} r={5} />
      {/* far hills */}
      <path d="M-30 -20 C40 -52 100 -60 170 -46 C240 -32 300 -62 380 -54 C450 -48 500 -34 590 -50 V20 H-30 Z" fill={P.forest} stroke={INK} strokeWidth="2" />
      {/* cottage in the O */}
      <Cottage x={166} y={-10} w={92} h={44} wall={P.burgundy} roofRise={32} chimney="r" />
      {/* cottage in the E */}
      <Cottage x={440} y={-10} w={98} h={48} wall={P.walnut} roofRise={34} chimney="l" />
      {/* pine in the P stem */}
      <Pine x={34} y={-6} h={112} />
      <Pine x={104} y={-8} h={58} fill={P.spruce} />
      {/* the North Pole in the L stem: snow cylinder, red spiral, umber shade band, brass finial */}
      <g>
        <rect x="306" y="-112" width="28" height="110" fill={P.snow} stroke={INK} strokeWidth="2.2" />
        <path d="M306 -98 L334 -112 V-100 L306 -86 Z M306 -74 L334 -88 V-76 L306 -62 Z M306 -50 L334 -64 V-52 L306 -38 Z M306 -26 L334 -40 V-28 L306 -14 Z" fill={P.red} />
        <rect x="326" y="-112" width="8" height="110" fill={P.umber} opacity=".18" />
        <rect x="306" y="-112" width="28" height="110" fill="none" stroke={INK} strokeWidth="2.2" />
        <circle cx="320" cy="-120" r="10" fill={P.gold} stroke={INK} strokeWidth="2" />
        <path d="M314 -124 a7 7 0 0 1 8 -4" stroke={P.goldHi} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>
      {/* a present by the pole, on the foot of the L */}
      <g>
        <rect x="350" y="-26" width="30" height="22" fill={P.red} stroke={INK} strokeWidth="2" />
        <rect x="361" y="-26" width="8" height="22" fill={P.gold} />
        <path d="M365 -26 c-8 -10 -14 -2 0 0 c8 -10 14 -2 0 0" fill="none" stroke={INK} strokeWidth="1.8" />
        <rect x="350" y="-26" width="30" height="22" fill="none" stroke={INK} strokeWidth="2" />
      </g>
      {/* snow ground */}
      <path d="M-30 25 V-8 C80 -16 160 -2 250 -8 C350 -14 450 -2 590 -10 V25 Z" fill={P.snow} stroke={INK} strokeWidth="2.2" />
      <path d="M-30 25 V2 C140 -4 320 6 590 -2 V25 Z" fill="url(#np-hatch-ice)" opacity=".8" />
      {/* sleigh tracks */}
      <path d="M-20 6 C120 0 240 10 400 4 M-20 12 C120 6 240 16 400 10" stroke={P.ice} strokeWidth="1.4" fill="none" />
    </g>
  );
});
