import { memo, type CSSProperties } from 'react';
import { mulberry32, seedOf } from '../../geometry';
import { FONT, INK, P } from '../../props/palette';

/*
 * Art for Chapter VII · The Hall of Records (spec 8.7). Cocoa line, flat spot fills, light from the top-left.
 */

/** A brass picture light over the honour board, throwing two flat Brass Highlight shapes (12% and 6%). */
export const PictureLight = memo(function PictureLight({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 520 220" aria-hidden="true" focusable="false">
      <path d="M150 34 L370 34 L520 220 L0 220 Z" fill={P.goldHi} opacity=".06" />
      <path d="M190 34 L330 34 L420 200 L100 200 Z" fill={P.goldHi} opacity=".08" />
      {/* arm */}
      <path d="M260 0 V18" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M260 0 V18" stroke={P.gold} strokeWidth="3" strokeLinecap="round" />
      {/* hood */}
      <g transform="translate(1.2 1)">
        <path d="M176 18 H344 C350 18 354 22 352 28 L346 38 H174 L168 28 C166 22 170 18 176 18 Z" fill={P.gold} />
        <path d="M180 20 H340" stroke={P.goldHi} strokeWidth="3" strokeLinecap="round" />
        <path d="M174 34 H346 L346 38 H174 Z" fill={P.goldLo} />
      </g>
      <path d="M176 18 H344 C350 18 354 22 352 28 L346 38 H174 L168 28 C166 22 170 18 176 18 Z" fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M184 38 H336" stroke={P.goldHi} strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
    </svg>
  );
});

/** Gold-leaf crest for the top of the arch: a star in a laurel, engraved with a Brass Highlight inner line. */
export const BoardCrest = memo(function BoardCrest({ className }: { className?: string }) {
  const leaves = (side: 1 | -1) =>
    [0, 1, 2, 3, 4].map((i) => {
      const a = (200 + i * 26) * (Math.PI / 180);
      const x = 60 + side * Math.cos(a) * -34;
      const y = 44 + Math.sin(a) * -30;
      const rot = side * (i * 22 - 30);
      return <ellipse key={`${side}${i}`} cx={x} cy={y} rx="8" ry="3.6" transform={`rotate(${rot} ${x} ${y})`} fill={P.gold} stroke={INK} strokeWidth="1.4" />;
    });
  return (
    <svg className={className} viewBox="0 0 120 76" aria-hidden="true" focusable="false">
      <path d="M30 66 C22 52 22 36 30 22 M90 66 C98 52 98 36 90 22" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      {leaves(1)}
      {leaves(-1)}
      <path
        d="M60 14 L66.5 31 L84 31.5 L70.2 42.3 L75.2 59.5 L60 49.4 L44.8 59.5 L49.8 42.3 L36 31.5 L53.5 31 Z"
        fill={P.gold}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M60 22 L64 33.6 L75.8 34 L66.5 41.4 L69.8 53 L60 46.2 L50.2 53 L53.5 41.4 L44.2 34 L56 33.6 Z" fill="none" stroke={P.goldHi} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M40 68 C50 74 70 74 80 68" fill="none" stroke={P.red} strokeWidth="5" strokeLinecap="round" />
      <path d="M40 68 C50 74 70 74 80 68" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity=".6" />
    </svg>
  );
});

/** The engraver's side lever: a brass arm with a red knob. `pulled` swings it down (CSS transition on the arm). */
export const EngraverLever = memo(function EngraverLever({ pulled, className }: { pulled: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 90 200" aria-hidden="true" focusable="false" data-pulled={pulled ? '' : undefined}>
      {/* quadrant slot */}
      <path d="M22 120 A60 60 0 0 1 60 60" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M22 120 A60 60 0 0 1 60 60" fill="none" stroke={P.umber} strokeWidth="5" strokeLinecap="round" />
      <g className="rcf-lever__arm" style={{ transformOrigin: '24px 160px' } as CSSProperties}>
        <path d="M24 160 L64 40" stroke={INK} strokeWidth="12" strokeLinecap="round" />
        <path d="M24 160 L64 40" stroke={P.gold} strokeWidth="7" strokeLinecap="round" />
        <path d="M27 150 L62 46" stroke={P.goldHi} strokeWidth="2" strokeLinecap="round" />
        <circle cx="66" cy="34" r="16" fill={P.red} stroke={INK} strokeWidth="2.4" />
        <path d="M57 28 A10 10 0 0 1 66 22" fill="none" stroke={P.brick} strokeWidth="3.4" strokeLinecap="round" />
      </g>
      {/* pivot boss */}
      <circle cx="24" cy="160" r="20" fill={P.gold} stroke={INK} strokeWidth="2.4" />
      <path d="M12 150 A16 16 0 0 1 26 143" fill="none" stroke={P.goldHi} strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="160" r="6" fill={P.goldLo} stroke={INK} strokeWidth="1.6" />
      <path d="M20 160 H28" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
});

/** An ivory die in oblique 3/4 view showing five, two and three. `asleep` closes it with a pencil "z". */
export const Die = memo(function Die({ size = 34, asleep = false, className }: { size?: number; asleep?: boolean; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M6 16 L18 8 L42 8 L42 32 L30 40 L6 40 Z" fill={P.aged} />
      <path d="M6 16 H30 V40 H6 Z" fill={P.snow} />
      <path d="M6 16 L18 8 H42 L30 16 Z" fill={P.ivory} />
      <path d="M30 16 L42 8 V32 L30 40 Z" fill="url(#np-hatch-ice)" />
      <g fill={INK}>
        <circle cx="12" cy="22" r="2.2" />
        <circle cx="24" cy="22" r="2.2" />
        <circle cx="18" cy="28" r="2.2" />
        <circle cx="12" cy="34" r="2.2" />
        <circle cx="24" cy="34" r="2.2" />
        <ellipse cx="22" cy="12" rx="2.2" ry="1.3" />
        <ellipse cx="34" cy="12" rx="2.2" ry="1.3" />
        <ellipse cx="34" cy="20" rx="1.4" ry="2" />
        <ellipse cx="36" cy="27" rx="1.4" ry="2" />
        <ellipse cx="38" cy="34" rx="1.4" ry="2" />
      </g>
      <path d="M6 16 L18 8 L42 8 L42 32 L30 40 L6 40 Z M6 16 H30 L42 8 M30 16 V40" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {asleep ? (
        <text x="40" y="9" fontSize="14" fill={P.red} style={{ fontFamily: FONT.hand, fontWeight: 700 }}>
          z
        </text>
      ) : null}
    </svg>
  );
});

/** The notary stamp: a walnut knob on a brass collar over a red rubber die, on its ink pad. */
export const NotaryStampArt = memo(function NotaryStampArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 130" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="122" rx="50" ry="6" fill={INK} opacity=".18" />
      {/* ink pad */}
      <rect x="10" y="104" width="100" height="16" rx="3" fill={P.walnut} stroke={INK} strokeWidth="2.2" />
      <rect x="18" y="104" width="84" height="6" fill={P.burgundy} />
      <g className="rcf-notary__head">
        {/* knob */}
        <ellipse cx="60" cy="26" rx="22" ry="20" fill={P.walnut} stroke={INK} strokeWidth="2.4" />
        <path d="M44 20 A18 16 0 0 1 58 9" fill="none" stroke={P.saddle} strokeWidth="4" strokeLinecap="round" />
        <path d="M54 44 H66 V62 H54 Z" fill={P.walnut} stroke={INK} strokeWidth="2.2" />
        {/* brass collar */}
        <rect x="28" y="62" width="64" height="16" rx="3" fill={P.gold} stroke={INK} strokeWidth="2.2" />
        <path d="M32 66 H88" stroke={P.goldHi} strokeWidth="2.4" strokeLinecap="round" />
        {/* rubber die */}
        <rect x="24" y="78" width="72" height="18" fill={P.red} stroke={INK} strokeWidth="2.2" />
        <path d="M30 87 H90" stroke={P.burgundy} strokeWidth="3" strokeDasharray="5 4" />
      </g>
    </svg>
  );
});

/** An empty felt indent for a locked medal: a recess lit from the top-left (shadow top-left, light bottom-right). */
export const FeltIndent = memo(function FeltIndent({ size = 72, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <circle cx="40" cy="40" r="33" fill={P.pine} />
      <path d="M12 52 A30 30 0 0 1 52 12 A34 34 0 0 0 12 52 Z" fill={INK} opacity=".45" />
      <path d="M66 30 A30 30 0 0 1 30 68 A32 32 0 0 0 66 30 Z" fill={P.spruce} opacity=".55" />
      <circle cx="40" cy="40" r="33" fill="none" stroke={INK} strokeWidth="1.6" opacity=".8" />
      <text x="40" y="52" textAnchor="middle" fontSize="34" fill={P.goldHi} opacity=".72" style={{ fontFamily: FONT.fell, fontStyle: 'italic' }}>
        ?
      </text>
    </svg>
  );
});

/** A pencil strike-through drawn across a task (wavy, seeded per id). `drawn` reveals it via stroke-dashoffset. */
export function PencilStrike({ seed, drawn, className }: { seed: string; drawn: boolean; className?: string }) {
  const r = mulberry32(seedOf(seed));
  const y1 = 9 + r() * 3;
  const y2 = 9 + r() * 3;
  const d = `M2 ${y1.toFixed(1)} C 30 ${(y1 - 2 + r() * 4).toFixed(1)} 60 ${(y2 + 2 - r() * 4).toFixed(1)} 98 ${y2.toFixed(1)}`;
  return (
    <svg className={className} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset={drawn ? 0 : 1} className="rcf-strike__path" opacity=".82" />
    </svg>
  );
}
