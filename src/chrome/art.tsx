import type { CSSProperties } from 'react';
import { mulberry32, seedOf } from '../art/geometry';

/*
 * Small drawn objects that belong to the book's chrome: the printer's device (running head size),
 * the nav manicule, the ribbon bookmark, the wooden sign blank, and the dock's brass hardware.
 * Ink is #2B1B12 everywhere; light comes from the top-left; every line is round-capped.
 * All decorative: aria-hidden. The interactive element is always the parent button.
 */

const INK = '#2B1B12';

type ArtProps = { className?: string; style?: CSSProperties };

/** Printer's device, mini (40x46 at full size, 32 px tall when the running head compresses). */
export function PressDevice({ size = 46, className, style }: ArtProps & { size?: number }) {
  return (
    <svg className={className} style={style} width={(size * 40) / 46} height={size} viewBox="0 0 40 46" aria-hidden="true" focusable="false">
      <ellipse cx="20" cy="23" rx="18" ry="21" fill="#F4EAD5" />
      <path d="M20 8.5 L26.6 19.6 H23.4 L28.6 28.2 H24 L27.6 33.6 H12.4 L16 28.2 H11.4 L16.6 19.6 H13.4 Z" fill="#1F3D2B" />
      <path d="M20 8.5 L23.2 13.9 L18.6 19.6 H16.6 Z" fill="#3E6B4C" opacity=".9" />
      <rect x="18.2" y="33.6" width="3.6" height="3.4" fill="#5A3A28" />
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="20" cy="23" rx="18" ry="21" strokeWidth="2" />
        <ellipse cx="20" cy="23" rx="14.6" ry="17.6" strokeWidth="1" />
        <path d="M20 8.5 L26.6 19.6 H23.4 L28.6 28.2 H24 L27.6 33.6 H12.4 L16 28.2 H11.4 L16.6 19.6 H13.4 Z" strokeWidth="1.4" />
        <path d="M18.2 33.6 V37 H21.8 V33.6" strokeWidth="1.1" />
      </g>
      <text
        x="20"
        y="41.6"
        textAnchor="middle"
        fontFamily="IM Fell French Canon SC, Georgia, serif"
        fontSize="4.6"
        letterSpacing=".3"
        fill={INK}
      >
        N·P·P
      </text>
    </svg>
  );
}

/** Red ribbon bookmark with a forked tail (30x56), the mobile Contents button. */
export function RibbonBookmark({ className, style }: ArtProps) {
  return (
    <svg className={className} style={style} width="30" height="64" viewBox="0 0 30 64" aria-hidden="true" focusable="false">
      <path d="M4 0 H26 V58 L15 49 L4 58 Z" fill="#B23A30" />
      <path d="M8.5 0 V51.5" stroke="#CF6A57" strokeWidth="2.2" />
      <path d="M21.5 0 V51.5 L26 55" fill="none" stroke="#6B1E2B" strokeWidth="1.6" opacity=".9" />
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 0 V58 L15 49 L26 58 V0" strokeWidth="2" />
        <path d="M6.5 6 H23.5" strokeWidth="1" strokeDasharray="1.6 2.4" />
      </g>
    </svg>
  );
}

/** A small wooden arrow sign blank (the folio Back sign and the footer's Back to top). */
export function SignBoard({
  width,
  height,
  arrow,
  className,
  style,
}: ArtProps & { width: number; height: number; arrow: 'left' | 'up' | 'none' }) {
  const w = width;
  const h = height;
  const tip = arrow === 'left' ? Math.round(h * 0.42) : 0;
  const d =
    arrow === 'left'
      ? `M${tip} 1.5 H${w - 2} V${h - 1.5} H${tip} L1.5 ${h / 2} Z`
      : `M2 1.5 H${w - 2} V${h - 1.5} H2 Z`;
  const r = mulberry32(seedOf(`sign-${w}-${h}`));
  const grain = [0.3, 0.55, 0.78].map((f, i) => {
    const y = h * f + (r() - 0.5) * 2;
    return `M${tip + 4 + i * 3} ${y.toFixed(1)} C${(w * 0.35).toFixed(1)} ${(y - 1.6).toFixed(1)} ${(w * 0.6).toFixed(1)} ${(y + 1.8).toFixed(1)} ${w - 5} ${(y - 0.6).toFixed(1)}`;
  });
  return (
    <svg className={className} style={style} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <path d={d} fill="#5A3A28" />
      <path d={`M${tip + 3} 3.5 H${w - 4}`} stroke="#7A4E33" strokeWidth="1.6" strokeLinecap="round" />
      <g fill="none" stroke="#3B2618" strokeWidth="1" strokeLinecap="round">
        {grain.map((g) => (
          <path key={g} d={g} />
        ))}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {arrow === 'up' ? null : <circle cx={w - 7} cy={h / 2} r="1.6" fill="#B98A3E" stroke={INK} strokeWidth=".8" />}
    </svg>
  );
}

/** A brass screw head: 6 px gold circle with a cocoa slot at a seeded angle. */
export function Screw({ id, className, style }: ArtProps & { id: string }) {
  const a = Math.round(mulberry32(seedOf(id))() * 180);
  return (
    <svg className={className} style={style} width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" focusable="false">
      <circle cx="4" cy="4" r="3" fill="#B98A3E" stroke={INK} strokeWidth="1" />
      <path d="M2.2 4 H5.8" stroke={INK} strokeWidth="1" strokeLinecap="round" transform={`rotate(${a} 4 4)`} />
    </svg>
  );
}

/** MUTE: a 38 px brass toggle lever. The handle sits at -24deg (sound on) or +24deg (muted). */
export function MuteLever({ muted, size = 38 }: { muted: boolean; size?: number }) {
  return (
    <svg className="dk-art dk-art--lever" width={size} height={size} viewBox="0 0 38 38" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="36" height="36" rx="3" fill="#B98A3E" />
      <path d="M2.5 35.5 V3.5 Q2.5 2.5 3.5 2.5 H34.5" fill="none" stroke="#DDBA72" strokeWidth="2" strokeLinecap="round" />
      <path d="M35.5 3.5 V34.5 Q35.5 35.5 34.5 35.5 H3.5" fill="none" stroke="#7C5A24" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 26 A 12 12 0 0 1 29 26" fill="none" stroke="#7C5A24" strokeWidth="1.1" strokeLinecap="round" />
      <text x="7.4" y="31.6" fontFamily="Libre Franklin, Arial, sans-serif" fontWeight="800" fontSize="4.6" fill="#3B2618">
        ON
      </text>
      <text x="24.2" y="31.6" fontFamily="Libre Franklin, Arial, sans-serif" fontWeight="800" fontSize="4.6" fill="#3B2618">
        OFF
      </text>
      <g className="dk-lever-handle" style={{ transform: `rotate(${muted ? 24 : -24}deg)` }}>
        <path d="M19 27 L17.4 9.5 Q19 8.2 20.6 9.5 Z" fill={INK} />
        <circle cx="19" cy="8.4" r="3.6" fill="#B23A30" stroke={INK} strokeWidth="1.4" />
        <path d="M17.4 7.2 A 2 2 0 0 1 19.4 6" fill="none" stroke="#FBF6EA" strokeWidth="1" strokeLinecap="round" opacity=".8" />
      </g>
      <ellipse cx="19" cy="27.4" rx="6.4" ry="3.6" fill="#7C5A24" stroke={INK} strokeWidth="1.4" />
      <rect x="1" y="1" width="36" height="36" rx="3" fill="none" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

/** MUSIC: a 30 px bell on a lever. Off tapes the bell over. */
export function BellLever({ on, size = 34 }: { on: boolean; size?: number }) {
  return (
    <svg className="dk-art" width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <g className="dk-bell-arm" style={{ transform: `rotate(${on ? -14 : 16}deg)` }}>
        <path d="M5 8 H24" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M5 8 H24" stroke="#B98A3E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M22 8 V11" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M15.6 12 C15.6 17 14 21 12.6 23.2 H31.4 C30 21 28.4 17 28.4 12 C28.4 8.4 26 6.8 22 6.8 C18 6.8 15.6 8.4 15.6 12 Z" fill="#B98A3E" />
        <path d="M18 12.4 C18 15.4 17 18.6 16.2 20.4" fill="none" stroke="#DDBA72" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M26 12 C26.2 16 27.4 19.6 28.6 21.6" fill="none" stroke="#7C5A24" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M15.6 12 C15.6 17 14 21 12.6 23.2 H31.4 C30 21 28.4 17 28.4 12 C28.4 8.4 26 6.8 22 6.8 C18 6.8 15.6 8.4 15.6 12 Z"
          fill="none"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="25.4" r="2.2" fill="#7C5A24" stroke={INK} strokeWidth="1.3" />
        {on ? null : (
          <g>
            <path d="M11.4 14.6 L32.6 19.4 L31.8 23.2 L10.6 18.4 Z" fill="#E6D6B5" opacity=".95" />
            <path d="M11.4 14.6 L32.6 19.4 M31.8 23.2 L10.6 18.4" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
          </g>
        )}
      </g>
      <circle cx="5" cy="8" r="3.4" fill="#7C5A24" stroke={INK} strokeWidth="1.4" />
      <circle cx="5" cy="8" r="1" fill="#DDBA72" />
    </svg>
  );
}

/** SETTINGS: a 30 px clockwork winding key (two-lobe bow, shaft, bit). */
export function WindingKey({ size = 34, turned = false }: { size?: number; turned?: boolean }) {
  return (
    <svg className="dk-art" width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <g className="dk-key" style={{ transform: `rotate(${turned ? 90 : 0}deg)` }}>
        <path d="M17 4.5 C10.5 4.5 6.6 7.4 6.6 11 C6.6 14.6 10.5 17.4 15 16.4 L15 18 H19 L19 16.4 C23.5 17.4 27.4 14.6 27.4 11 C27.4 7.4 23.5 4.5 17 4.5 Z" fill="#B98A3E" />
        <path d="M9 9.8 C10 7.8 12.8 6.8 15.4 7" fill="none" stroke="#DDBA72" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="12" cy="11" rx="2.4" ry="2" fill="#3B2618" />
        <ellipse cx="22" cy="11" rx="2.4" ry="2" fill="#3B2618" />
        <rect x="15" y="18" width="4" height="11" fill="#B98A3E" />
        <path d="M19 21 H23.4 V24.2 H19 M19 26 H22 V28.4 H19" fill="#B98A3E" />
        <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
          <path d="M17 4.5 C10.5 4.5 6.6 7.4 6.6 11 C6.6 14.6 10.5 17.4 15 16.4 L15 29.4 H19 V28.4 H22 V26 H19 V24.2 H23.4 V21 H19 V16.4 C23.5 17.4 27.4 14.6 27.4 11 C27.4 7.4 23.5 4.5 17 4.5 Z" />
          <path d="M15 18.6 H19" strokeWidth="1.1" />
        </g>
      </g>
    </svg>
  );
}

/** RESET CHAOS: a 40 px red mushroom emergency stop with a gold collar and a cocoa base ring. */
export function MushroomStop({ size = 44, pressed = false }: { size?: number; pressed?: boolean }) {
  return (
    <svg className="dk-art dk-art--stop" width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <ellipse cx="22" cy="24.6" rx="20.4" ry="19" fill={INK} />
      <circle cx="22" cy="22.4" r="18.6" fill="#B98A3E" stroke={INK} strokeWidth="1.5" />
      <path d="M7.2 19 A 15.4 15.4 0 0 1 25.6 7.4" fill="none" stroke="#DDBA72" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M36.8 25.8 A 15.4 15.4 0 0 1 18.4 37.4" fill="none" stroke="#7C5A24" strokeWidth="2.2" strokeLinecap="round" />
      <g className="dk-stop-dome" style={{ transform: pressed ? 'translateY(1.6px) scale(.94)' : undefined }}>
        <circle cx="22" cy="23.6" r="14.4" fill="#6B1E2B" />
        <circle cx="22" cy="21.8" r="14.2" fill="#B23A30" />
        <path d="M11.4 17.6 A 11.6 11.6 0 0 1 24.4 10.4 A 13 13 0 0 0 13.6 20.2 Z" fill="#CF6A57" />
        <path d="M14.2 14.6 A 9 9 0 0 1 19 11.4" fill="none" stroke="#FBF6EA" strokeWidth="1.6" strokeLinecap="round" opacity=".75" />
        <circle cx="22" cy="21.8" r="14.2" fill="none" stroke={INK} strokeWidth="1.8" />
      </g>
    </svg>
  );
}

/** Brass hinge (folds the plaque to compact mode). */
export function HingeArt({ folded }: { folded: boolean }) {
  return (
    <svg className="dk-art" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 4 H10.6 V20 H3 Z" fill="#B98A3E" />
      <path d={folded ? 'M13.4 4 H17 V20 H13.4 Z' : 'M13.4 4 H21 V20 H13.4 Z'} fill="#B98A3E" />
      <rect x="10" y="3" width="4" height="18" rx="2" fill="#DDBA72" />
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4">
        <path d="M3 4 H10.6 V20 H3 Z" />
        <path d={folded ? 'M13.4 4 H17 V20 H13.4 Z' : 'M13.4 4 H21 V20 H13.4 Z'} />
        <rect x="10" y="3" width="4" height="18" rx="2" />
        <path d="M10 8.4 H14 M10 15.6 H14" strokeWidth="1" />
      </g>
      <circle cx="6.6" cy="8" r="1.1" fill={INK} />
      <circle cx="6.6" cy="16" r="1.1" fill={INK} />
    </svg>
  );
}

/** A flat snow steam puff (three blobs, cocoa outline). */
export function SteamPuffArt({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="M4.6 15.4 C1.8 15.4 1.2 11.6 3.8 10.8 C3.4 7.4 7.6 6 9.2 8.4 C10.2 4.8 15.6 5.6 15.2 9.4 C18.6 9.6 18.8 15.4 15.2 15.4 Z"
        fill="#FBF6EA"
        stroke={INK}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M5.4 12.6 C5.6 11.6 6.4 11 7.4 11" fill="none" stroke="#A8C8D6" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Five hand-placed crack paths across a 200-unit gauge glass (rage 100). Impact point upper right. */
export const GAUGE_CRACKS = [
  'M128 66 L139 52 L144 44 L152 37',
  'M128 66 L116 58 L104 60 L92 51 L80 49',
  'M128 66 L138 76 L148 79 L156 92 L166 97',
  'M128 66 L124 80 L130 92 L125 106 L131 118',
  'M128 66 L114 73 L106 85 L94 88 L86 101',
] as const;
