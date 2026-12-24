import { memo, type ReactNode } from 'react';

/*
 * Brass medals on ribbons (spec 8.7). The props library has no Medal yet, so the 16 emblems live here.
 * One flat brass disc (gold body, hi/lo bevel, cocoa rim), a cocoa emblem, a ribbon that hangs from the pin.
 * Hard edges only, no blur, no gradients.
 */

const INK = '#2B1B12';
const HI = '#DDBA72';
const LO = '#7C5A24';
const GOLD = '#B98A3E';
const RED = '#B23A30';
const FOREST = '#1F3D2B';
const BURG = '#6B1E2B';
const RIBBONS = [RED, FOREST, BURG, '#3E6B4C', '#B23A30'];

const S = { fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const EMBLEMS: Record<string, ReactNode> = {
  'dented-button': (
    <g>
      <circle cx="0" cy="0" r="9" {...S} fill={RED} />
      <path d="M-4 -3 Q0 3 4 -3" {...S} strokeWidth="1.8" />
    </g>
  ),
  'memo-shield': (
    <g>
      <path d="M-9 -10 H9 V2 Q9 10 0 13 Q-9 10 -9 2 Z" {...S} fill={HI} />
      <path d="M-4 -4 H4 M-4 1 H4" {...S} strokeWidth="1.8" />
    </g>
  ),
  'santa-target': (
    <g>
      <circle r="11" {...S} fill="#FBF6EA" />
      <circle r="6.5" {...S} fill={RED} />
      <circle r="2" fill={INK} />
    </g>
  ),
  manicule: (
    <g>
      <path d="M-11 2 H-2 L1 -4 Q2 -7 5 -5 Q7 -3 5 0 H10 Q12 2 10 4 Q12 6 9 7 Q10 9 7 10 H-2 L-11 8 Z" {...S} fill="#FBF6EA" />
    </g>
  ),
  'nested-boxes': (
    <g>
      <rect x="-11" y="-11" width="22" height="22" {...S} fill={RED} />
      <rect x="-6" y="-6" width="12" height="12" {...S} fill={HI} />
      <rect x="-2.5" y="-2.5" width="5" height="5" {...S} fill="#FBF6EA" strokeWidth="1.6" />
    </g>
  ),
  laurel: (
    <g>
      <path d="M-9 9 Q-13 -2 -4 -11 M9 9 Q13 -2 4 -11" {...S} />
      <path d="M-11 3 L-7 2 M-11 -3 L-7 -3 M-8 -8 L-5 -6 M11 3 L7 2 M11 -3 L7 -3 M8 -8 L5 -6" {...S} strokeWidth="2" />
      <path d="M0 -6 L2 -1 L7 -1 L3 2 L4.5 7 L0 4 L-4.5 7 L-3 2 L-7 -1 L-2 -1 Z" fill={INK} />
    </g>
  ),
  postcard: (
    <g>
      <rect x="-12" y="-8" width="24" height="16" {...S} fill="#FBF6EA" />
      <path d="M2 -4 V4 M5 -4 H8 V0 H5" {...S} strokeWidth="1.6" />
      <path d="M-9 -3 H-1 M-9 1 H-1" {...S} strokeWidth="1.4" />
    </g>
  ),
  'cracked-gauge': (
    <g>
      <path d="M-11 6 A11 11 0 1 1 11 6 Z" {...S} fill="#FBF6EA" />
      <path d="M0 4 L5 -6" {...S} strokeWidth="2" />
      <path d="M-3 -9 L1 -4 L-2 0 L2 5" {...S} strokeWidth="1.4" stroke={RED} />
    </g>
  ),
  sack: (
    <g>
      <path d="M-4 -9 Q0 -12 4 -9 L3 -5 Q11 0 10 8 Q0 13 -10 8 Q-11 0 -3 -5 Z" {...S} fill="#C29A6B" />
      <path d="M-4 -5 Q0 -3 4 -5" {...S} strokeWidth="1.8" />
    </g>
  ),
  'save-button': (
    <g>
      <path d="M-10 -10 H7 L10 -7 V10 H-10 Z" {...S} fill="#A8C8D6" />
      <rect x="-5" y="-10" width="9" height="6" {...S} fill="#FBF6EA" strokeWidth="1.6" />
      <rect x="-6" y="2" width="12" height="8" {...S} fill="#FBF6EA" strokeWidth="1.6" />
    </g>
  ),
  'door-ajar': (
    <g>
      <rect x="-9" y="-11" width="18" height="22" {...S} fill="#3E6B4C" />
      <path d="M-9 -11 L3 -8 V14 L-9 11 Z" {...S} fill={RED} />
      <circle cx="0" cy="1" r="1.4" fill={INK} />
    </g>
  ),
  'empty-basket': (
    <g>
      <path d="M-11 -2 H11 L8 10 H-8 Z" {...S} fill="#C29A6B" />
      <path d="M-7 -2 Q0 -14 7 -2" {...S} />
      <path d="M-4 2 V8 M0 2 V8 M4 2 V8" {...S} strokeWidth="1.4" />
    </g>
  ),
  certificate: (
    <g>
      <rect x="-12" y="-9" width="24" height="16" {...S} fill="#FBF6EA" />
      <path d="M-8 -4 H8 M-8 0 H2" {...S} strokeWidth="1.4" />
      <circle cx="7" cy="5" r="4" {...S} fill={RED} strokeWidth="1.6" />
      <path d="M5 8 L4 12 L7 10.5 L10 12 L9 8" {...S} strokeWidth="1.4" />
    </g>
  ),
  'hat-tip': (
    <g>
      <path d="M-10 6 Q-8 -10 0 -10 Q8 -10 10 6 Z" {...S} fill={FOREST} />
      <path d="M-12 6 H12" {...S} strokeWidth="3" />
      <circle cx="0" cy="-12" r="2.6" {...S} fill="#FBF6EA" strokeWidth="1.6" />
    </g>
  ),
  'esc-key': (
    <g>
      <rect x="-11" y="-9" width="22" height="18" rx="3" {...S} fill="#E6D6B5" />
      <path d="M-7 -3 H-3 M-7 -3 V0 H-4 M-7 0 V3 H-3" {...S} strokeWidth="1.5" />
      <path d="M0 3 L2 -3 M4 3 Q8 3 7 0 Q5 -1 4 -3 Q8 -3 7 -3" {...S} strokeWidth="1.2" />
    </g>
  ),
  envelope: (
    <g>
      <rect x="-12" y="-8" width="24" height="16" {...S} fill="#FBF6EA" />
      <path d="M-12 -8 L0 2 L12 -8" {...S} />
      <circle cx="0" cy="2" r="2.6" fill={RED} stroke={INK} strokeWidth="1.4" />
    </g>
  ),
  star: <path d="M0 -11 L3 -3.5 L11 -3 L5 2.5 L7 10 L0 6 L-7 10 L-5 2.5 L-11 -3 L-3 -3.5 Z" {...S} fill={HI} />,
};

export interface MedalArtProps {
  emblem: string;
  /** Visible ribbon length above the disc, px. */
  ribbon?: number;
}

export const MedalArt = memo(function MedalArt({ emblem, ribbon = 24 }: MedalArtProps) {
  const col = RIBBONS[(emblem.length + ribbon) % RIBBONS.length];
  const W = 64;
  const H = ribbon + 66;
  const cy = ribbon + 32;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" style={{ display: 'block', overflow: 'visible' }}>
      <path d={`M24 0 H40 V${ribbon + 10} L32 ${ribbon + 4} L24 ${ribbon + 10} Z`} fill={col} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={`M32 0 V${ribbon + 4}`} stroke="#FBF6EA" strokeWidth="2" opacity=".55" />
      <circle cx="35" cy={cy + 3} r="27" fill={INK} opacity=".28" />
      <circle cx="32" cy={cy} r="27" fill={GOLD} stroke={INK} strokeWidth="2" />
      <path d={`M10 ${cy + 8} A23 23 0 0 1 28 ${cy - 22}`} fill="none" stroke={HI} strokeWidth="3" strokeLinecap="round" />
      <path d={`M54 ${cy - 8} A23 23 0 0 1 36 ${cy + 22}`} fill="none" stroke={LO} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy={cy} r="19" fill={HI} stroke={INK} strokeWidth="1.4" />
      <g transform={`translate(32 ${cy}) scale(1.05)`}>{EMBLEMS[emblem] ?? EMBLEMS.star}</g>
    </svg>
  );
});
