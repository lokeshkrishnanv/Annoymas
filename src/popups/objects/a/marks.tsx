import type { CSSProperties } from 'react';

/*
 * Small drawn marks shared by the popups-a objects. All decorative (aria-hidden): the buttons that
 * hold them carry the accessible names. Inked per spec 5.1: cocoa line group with round caps and joins.
 */

const INK = '#2B1B12';

type MarkProps = { className?: string; style?: CSSProperties; size?: number };

/** Hand-drawn X in a red-pencil circle (memo close, spec 7.6). */
export function PencilCircleX({ className, style, size = 34 }: MarkProps) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <path
        d="M17 3.5 C 9 3 3.5 9 4 17 C 4.5 25 11 30.5 18 30 C 26 29.5 31 23 30.5 16 C 30 9.5 25 4.5 18.5 4.2"
        fill="none"
        stroke="#B23A30"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M11.5 11.5 L22.5 22.5 M22.8 11.2 L11.2 22.8" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Plain inked x (permission, letterhead, scribble). `wobble` gives the drawn, slightly uneven version. */
export function InkX({ className, style, size = 14, wobble = false, colour = INK, weight = 2.4 }: MarkProps & { wobble?: boolean; colour?: string; weight?: number }) {
  const d = wobble ? 'M3.2 3.6 C 6 6.2 8.4 8.9 11 11.2 M11.3 3.1 C 8.6 5.9 6.1 8.4 3.4 11.4' : 'M3 3 L11 11 M11 3 L3 11';
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke={colour} strokeWidth={weight} strokeLinecap="round" />
    </svg>
  );
}

/** Red-bead sewing pin (spec 4.5): bead r11 with a snow highlight arc on a gold shaft, a puncture where it enters. */
export function SewingPin({ className, style }: MarkProps) {
  return (
    <svg className={className} style={style} width="40" height="58" viewBox="0 0 40 58" aria-hidden="true" focusable="false">
      {/* contact shadow of the bead on the paper */}
      <ellipse cx="25" cy="27" rx="9" ry="4" fill={INK} opacity=".16" />
      {/* shaft: drawn twice (cocoa under gold) */}
      <path d="M20 20 L21.2 40" stroke={INK} strokeWidth="4.4" strokeLinecap="round" />
      <path d="M20 20 L21.2 40" stroke="#B98A3E" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M19.4 22 L20.2 33" stroke="#DDBA72" strokeWidth=".9" strokeLinecap="round" />
      {/* puncture in the paper */}
      <ellipse cx="21.3" cy="41" rx="2.6" ry="1.3" fill={INK} opacity=".55" />
      <circle cx="20" cy="13" r="11" fill="#B23A30" stroke={INK} strokeWidth="2" />
      <path d="M21 23.2 A 11 11 0 0 0 30.4 15.4 A 9 9 0 0 1 21 23.2 Z" fill="#6B1E2B" />
      <path d="M13.5 9.5 A 7 7 0 0 1 19 6" fill="none" stroke="#FBF6EA" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}

/** Red hand-drawn X for a stamp box (spec 7.9 checkbox): two uneven strokes that overshoot the box. */
export function StampBoxX({ className, style }: MarkProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 30 30" aria-hidden="true" focusable="false">
      <path d="M4.5 5.5 C 10 10.5 15.5 16.8 25.5 25.2" fill="none" stroke="#B23A30" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M25 4.2 C 18.5 10 12 17.6 5 25.6" fill="none" stroke="#B23A30" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

/** Holly sprig ornament: two spiked leaves and three berries (broadside, Santa's letterhead crest). */
export function HollySprig({ className, style, size = 44, flip = false }: MarkProps & { flip?: boolean }) {
  const leaf =
    'M0 0 C 4 -6 8 -3 10 -8 C 12 -3 17 -5 19 -9 C 21 -4 26 -5 28 -8 C 29 -3 33 -3 36 0 C 33 3 29 3 28 8 C 26 5 21 4 19 9 C 17 5 12 3 10 8 C 8 3 4 6 0 0 Z';
  return (
    <svg
      className={className}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}
      width={size}
      height={(size * 30) / 44}
      viewBox="0 0 44 30"
      aria-hidden="true"
      focusable="false"
    >
      <g strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(22 17) rotate(-152)">
          <path d={leaf} fill="#1F3D2B" stroke={INK} strokeWidth="1.6" />
          <path d="M2 0 H 33" fill="none" stroke="#3E6B4C" strokeWidth="1.1" />
        </g>
        <g transform="translate(22 17) rotate(-24)">
          <path d={leaf} fill="#1F3D2B" stroke={INK} strokeWidth="1.6" />
          <path d="M2 0 H 33" fill="none" stroke="#3E6B4C" strokeWidth="1.1" />
        </g>
        <circle cx="19" cy="19.5" r="3.6" fill="#B23A30" stroke={INK} strokeWidth="1.5" />
        <circle cx="25.4" cy="20.2" r="3.6" fill="#B23A30" stroke={INK} strokeWidth="1.5" />
        <circle cx="22.2" cy="14.6" r="3.6" fill="#B23A30" stroke={INK} strokeWidth="1.5" />
        <path d="M17.6 18.2 a1.6 1.6 0 0 1 1.6 -1.2" fill="none" stroke="#FBF6EA" strokeWidth="1" opacity=".8" />
      </g>
    </svg>
  );
}

/** Printer's manicule, solid printed ink (broadside). Points right; `flip` points left. */
export function PrintedManicule({ className, style, size = 46, flip = false, colour = INK }: MarkProps & { flip?: boolean; colour?: string }) {
  return (
    <svg
      className={className}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}
      width={size}
      height={(size * 26) / 60}
      viewBox="0 0 60 26"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 6.5 H12 V22.5 H2 Z M12 7.5 C 17 5 22 4.6 27 5.6 L 54.5 5.6 C 58.4 5.6 58.4 11.6 54.5 11.6 L 34 11.6 C 37.4 12 37.4 16.6 33.6 16.8 C 36.6 17.4 36.4 21.4 32.8 21.4 C 35 22.2 34.4 25.4 31 25.4 L 19 25.4 C 15 25.4 12.6 24 12 22.2 Z"
        fill={colour}
      />
      <path d="M14.5 8.6 C 18 7.4 22 7.3 25 8 M33.6 16.8 L 27 16.8 M32.8 21.4 L 27 21.4 M34 11.6 L 27.5 11.6 M5 9.5 V 19.5" fill="none" stroke="#E9D9A6" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Tinsel's hat as a pencil doodle (scribble): cone curling right to a bell, scalloped cuff. Line only. */
export function HatDoodle({ className, style, colour = INK }: MarkProps & { colour?: string }) {
  return (
    <svg className={className} style={style} width="44" height="34" viewBox="0 0 44 34" aria-hidden="true" focusable="false">
      <g fill="none" stroke={colour} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 25 C 7 15 14 6.5 26 4.6 C 33 3.5 38.5 6.4 38 11.4 C 37.6 14.4 34.6 15 33.4 13" />
        <path d="M17 25 C 18.6 20 21 15.6 24.6 12.2" />
        <circle cx="35.6" cy="16.6" r="2.6" />
        <path d="M4.5 25.5 Q 19 21.6 33 25.5 L 32.4 29.6 Q 30 31.6 27.6 29.8 Q 25.2 31.8 22.8 29.8 Q 20.4 31.8 18 29.8 Q 15.6 31.8 13.2 29.8 Q 10.8 31.8 8.4 29.8 Q 6 31.4 4.6 29.4 Z" />
      </g>
    </svg>
  );
}

/** Hand-drawn curved arrow (scribble). Points down-right by default; rotate or flip it with CSS. */
export function ScribbleArrow({ className, style, colour = INK }: MarkProps & { colour?: string }) {
  return (
    <svg className={className} style={style} width="56" height="46" viewBox="0 0 56 46" aria-hidden="true" focusable="false">
      <g fill="none" stroke={colour} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5 C 16 3 30 8 38 18 C 43 24 45.6 31 46.4 38" />
        <path d="M38.8 32.2 L 46.6 39.6 L 51.4 30.4" />
      </g>
    </svg>
  );
}

/** CHRISTMAS.EXE icon: a cracked red bauble with a gold cap (from the approved prototype). */
export function CrackedBauble({ className, style, size = 54 }: MarkProps) {
  return (
    <svg className={className} style={style} width={size} height={(size * 62) / 54} viewBox="0 0 54 62" aria-hidden="true" focusable="false">
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M24.5 2.5 C 24.5 0.4 29.5 0.4 29.5 2.5" fill="none" stroke={INK} strokeWidth="1.8" />
        <path d="M21 4 H33 V12 H21 Z" fill="#B98A3E" stroke={INK} strokeWidth="2" />
        <path d="M24 4.5 V11.5 M27 4.5 V11.5 M30 4.5 V11.5" stroke="#7C5A24" strokeWidth="1" />
        <circle cx="27" cy="36" r="23" fill="#B23A30" stroke={INK} strokeWidth="2.4" />
        <path d="M44.6 28.4 A 19 19 0 0 1 33 54.4 A 23 23 0 0 0 44.6 28.4 Z" fill="#6B1E2B" />
        <path d="M44.6 28.4 A 19 19 0 0 1 33 54.4 A 23 23 0 0 0 44.6 28.4 Z" fill="url(#np-hatch-ink)" opacity=".45" />
        <path d="M13 26 A 16 16 0 0 1 24 16" fill="none" stroke="#FBF6EA" strokeWidth="3" opacity=".8" />
        <path d="M30 14 L26 24 L33 30 L27 40 L34 48 L30 58" fill="none" stroke={INK} strokeWidth="2.2" />
        <path d="M33 30 L39 27 M27 40 L21 43" fill="none" stroke={INK} strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/** Gold tassel with an x on its knob (intermission close). */
export function GoldTassel({ className, style }: MarkProps) {
  return (
    <svg className={className} style={style} width="40" height="74" viewBox="0 0 40 74" aria-hidden="true" focusable="false">
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M20 0 V 14" stroke={INK} strokeWidth="5" />
        <path d="M20 0 V 14" stroke="#B98A3E" strokeWidth="2.6" />
        <path d="M20 1 V 14" stroke="#7C5A24" strokeWidth="2.6" strokeDasharray="2 2.4" />
        <circle cx="20" cy="25" r="11" fill="#B98A3E" stroke={INK} strokeWidth="2" />
        <path d="M12.6 20.4 A 9 9 0 0 1 19 15.6" fill="none" stroke="#DDBA72" strokeWidth="2.6" />
        <path d="M28.6 28 A 9 9 0 0 1 22.4 33.6" fill="none" stroke="#7C5A24" strokeWidth="2.4" />
        <path d="M15.8 20.8 L 24.2 29.2 M24.2 20.8 L 15.8 29.2" stroke={INK} strokeWidth="2.6" />
        <path d="M11 36 H29 L 33 70 H7 Z" fill="#B98A3E" stroke={INK} strokeWidth="2" />
        <path d="M11 36 H29 V 40.5 H11 Z" fill="#7C5A24" stroke={INK} strokeWidth="1.6" />
        <path d="M13 43 L 11 69 M17 43 L 16 69 M20.5 43 V 69 M24 43 L 25 69 M27.5 43 L 29.5 69" stroke="#7C5A24" strokeWidth="1.3" />
        <path d="M12.4 43 L 10 69" stroke="#DDBA72" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

/** A tiny pencil doodle of Tinsel (ears, hat, smirk), line only (permission bubble, critic #40). */
export function TinselDoodle({ className, style, colour = INK }: MarkProps & { colour?: string }) {
  return (
    <svg className={className} style={style} width="54" height="42" viewBox="0 0 54 42" aria-hidden="true" focusable="false">
      <g fill="none" stroke={colour} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 26 C 10 25 5 22 2 17 C 7.4 18 12 20 16.6 22.4" />
        <path d="M38 26 C 44 25 49 22 52 17 C 46.6 18 42 20 37.4 22.4" />
        <ellipse cx="27" cy="27.5" rx="11.5" ry="10.5" />
        <path d="M15.4 20.6 C 16 11 22 4.6 31 3.4 C 37.4 2.6 42.4 5.6 41.6 10.4 C 41 13 38.4 13.2 37.6 11.4" />
        <circle cx="39" cy="14.6" r="2" />
        <path d="M15.2 20.6 Q 27 17.4 38.6 20.6" />
        <path d="M22.6 26.4 h0.1 M31.4 26.4 h0.1" strokeWidth="2.8" />
        <path d="M23.4 32 Q 28 34.6 32.4 30.8" />
        <path d="M27 27.6 L 29.2 30" />
      </g>
    </svg>
  );
}

/* 9-bump wax seal outline (spec 4.4), computed once. */
const SEAL_PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 21 + 2.3 * Math.cos(9 * a);
    pts.push(`${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
})();

/** Burgundy wax seal with an embossed Fell monogram (Santa's letterhead). */
export function WaxSealMark({ className, style, size = 48, monogram = 'SC' }: MarkProps & { monogram?: string }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <ellipse cx="27" cy="44" rx="15" ry="3" fill={INK} opacity=".18" />
      <path d={SEAL_PATH} fill="#6B1E2B" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="14.5" fill="none" stroke="#4A1520" strokeWidth="3" />
      <path d="M12.6 17 A 13 13 0 0 1 21 11.2" fill="none" stroke="#8A2B3B" strokeWidth="2.2" strokeLinecap="round" />
      <g fontFamily="'IM Fell French Canon', Georgia, serif" fontSize="15" textAnchor="middle" letterSpacing="-0.5">
        <text x="23" y="28.6" fill="#8A2B3B">
          {monogram}
        </text>
        <text x="25" y="30.6" fill="#4A1520">
          {monogram}
        </text>
        <text x="24" y="29.6" fill="#6B1E2B">
          {monogram}
        </text>
      </g>
    </svg>
  );
}
