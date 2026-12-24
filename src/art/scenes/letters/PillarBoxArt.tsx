import { C, FONT, LINE } from './palette';

/*
 * The red pillar box of the Letters Office (spec 5.10, 8.2): domed cap, brass slot, a gold crown and
 * the NP cypher, a collection-times plate and a plinth. Drawn locally because the props library had
 * not shipped PillarBox when this room was built. The slot centre sits at (60, 80) of the 120 x 222
 * viewBox (SLOT below), which the flight animation aims at.
 * Owner: room-wishes-office.
 */

export const PILLAR_VIEWBOX = { w: 120, h: 222 } as const;
/** Slot centre as a fraction of the drawing (x, y). */
export const PILLAR_SLOT = { x: 0.5, y: 80 / 222 } as const;

export interface PillarBoxArtProps {
  width?: number | string;
  className?: string;
  /** Shudders after swallowing (and spitting out) a letter. Level-triggered class hook. */
  shudder?: boolean;
}

export function PillarBoxArt({ width = 120, className, shudder }: PillarBoxArtProps) {
  return (
    <svg
      viewBox="0 0 120 222"
      width={width}
      className={`wl-pillarbox${shudder ? ' wl-pillarbox--shudder' : ''}${className ? ` ${className}` : ''}`}
      style={{ aspectRatio: '120 / 222', height: 'auto' }}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="62" cy="216" rx="50" ry="5" fill={C.ink} opacity=".18" />
      <g transform="translate(1.3 1)">
        <rect x="14" y="196" width="92" height="18" fill={C.burgundy} />
        <rect x="20" y="62" width="80" height="136" fill={C.red} />
        <rect x="80" y="62" width="20" height="136" fill={C.burgundy} />
        <rect x="80" y="62" width="20" height="136" fill="url(#np-hatch-ink)" opacity=".35" />
        <rect x="26" y="66" width="7" height="128" fill={C.brick} />
        <rect x="12" y="54" width="96" height="12" fill={C.red} />
        <path d="M18 56 C18 18 102 18 102 56 Z" fill={C.red} />
        <path d="M76 24 C92 30 102 42 102 56 L84 56 C84 44 80 32 76 24 Z" fill={C.burgundy} />
        <path d="M28 46 C30 34 42 26 56 24" stroke={C.brick} strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="18" r="5.5" fill={C.gold} />
        {/* brass slot plate */}
        <rect x="27" y="71" width="66" height="19" fill={C.gold} />
        <path d="M28 72.5 H92" stroke={C.goldHi} strokeWidth="1.6" />
        <path d="M28 88.5 H92" stroke={C.goldLo} strokeWidth="1.6" />
        <rect x="34" y="77" width="52" height="7" fill={C.ink} />
        {/* crown and cypher */}
        <path d="M46 116 L48 104 L54 111 L60 101 L66 111 L72 104 L74 116 Z" fill={C.gold} />
        <rect x="46" y="116" width="28" height="4" fill={C.goldLo} />
        {/* collection plate */}
        <rect x="38" y="146" width="44" height="30" fill={C.snow} />
      </g>
      <g {...LINE}>
        <rect x="14" y="196" width="92" height="18" strokeWidth="2.2" />
        <path d="M20 62 V198 M100 62 V198" strokeWidth="2.4" />
        <rect x="12" y="54" width="96" height="12" strokeWidth="2.2" />
        <path d="M18 56 C18 18 102 18 102 56" strokeWidth="2.4" />
        <circle cx="60" cy="18" r="5.5" strokeWidth="1.8" />
        <rect x="27" y="71" width="66" height="19" strokeWidth="1.8" />
        <rect x="34" y="77" width="52" height="7" strokeWidth="1.4" />
        <path d="M46 116 L48 104 L54 111 L60 101 L66 111 L72 104 L74 116 Z" strokeWidth="1.6" />
        <rect x="46" y="116" width="28" height="4" strokeWidth="1.2" />
        <rect x="38" y="146" width="44" height="30" strokeWidth="1.6" />
        <path d="M43 156 H77 M43 162 H70 M43 168 H74" strokeWidth="1" />
        <path d="M20 190 H100" strokeWidth="1.2" />
      </g>
      <text x="60" y="137" textAnchor="middle" fontSize="12" fill={C.goldHi} style={{ fontFamily: FONT.fellSc }} letterSpacing="1">
        NP
      </text>
    </svg>
  );
}
