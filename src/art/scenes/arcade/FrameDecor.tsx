import { memo } from 'react';
import type { GameId } from '../../../games/types';
import { useSvgId } from '../../svgId';

/*
 * Per-game identity pieces for the play-view cabinet (spec 8.3 Identity paragraphs):
 * the Chimney Drop gets an arched pediment with a brick chimney pot and a brick plinth,
 * the Switchboard twin telephone bells and dangling patch cords,
 * the Wrapping Vise a Frost bell jar crest and a kraft tape-measure kick strip.
 * Decorative only (aria-hidden). Strokes are cocoa, fills are palette spot colours.
 */

const INK = '#2B1B12';

export const FrameCrest = memo(function FrameCrest({ variant, layout }: { variant: GameId; layout: 'wide' | 'narrow' }) {
  if (variant === 'chimney') {
    return (
      <div className="arc-crest arc-crest--chimney" aria-hidden="true">
        <svg className="arc-crest__arch" viewBox="0 0 1000 64" preserveAspectRatio="none">
          <path d="M0 64 C120 8 300 2 500 2 C700 2 880 8 1000 64 Z" fill="#5A3A28" stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <path d="M70 64 C190 22 330 16 500 16 C670 16 810 22 930 64 Z" fill="#6B1E2B" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d="M120 64 C230 32 350 27 500 27 C650 27 770 32 880 64" fill="none" stroke="#B98A3E" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg className="arc-crest__pot" viewBox="0 0 64 56" width={layout === 'wide' ? 64 : 40} height={layout === 'wide' ? 56 : 35}>
          <g transform="translate(1.3 1)">
            <rect x="14" y="18" width="36" height="36" fill="#B23A30" />
            <rect x="10" y="12" width="44" height="9" fill="#5A3A28" />
            <path d="M14 30 H50 M14 42 H50 M26 21 V30 M38 30 V42 M26 42 V54" stroke="#6B1E2B" strokeWidth="1.4" fill="none" />
            <path d="M16 22 H30" stroke="#CF6A57" strokeWidth="2" />
            <path d="M14 8 C12 2 20 0 24 4 C28 0 36 2 34 8 Z" fill="#FBF6EA" />
            <path d="M15 8 H33" stroke="#A8C8D6" strokeWidth="2" />
          </g>
          <g fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
            <rect x="14" y="18" width="36" height="36" />
            <rect x="10" y="12" width="44" height="9" />
            <path d="M14 8 C12 2 20 0 24 4 C28 0 36 2 34 8 Z" />
          </g>
        </svg>
      </div>
    );
  }
  if (variant === 'switchboard') {
    return (
      <div className="arc-crest arc-crest--switchboard" aria-hidden="true">
        <svg viewBox="0 0 132 52" width={layout === 'wide' ? 132 : 92} height={layout === 'wide' ? 52 : 36}>
          <g transform="translate(1.3 1)">
            <path d="M10 46 H122 V52 H10 Z" fill="#7C5A24" />
            <path d="M8 40 A22 22 0 0 1 52 40 Z" fill="#B98A3E" />
            <path d="M80 40 A22 22 0 0 1 124 40 Z" fill="#B98A3E" />
            <path d="M14 34 A16 16 0 0 1 26 22" stroke="#DDBA72" strokeWidth="3" fill="none" />
            <path d="M86 34 A16 16 0 0 1 98 22" stroke="#DDBA72" strokeWidth="3" fill="none" />
            <rect x="60" y="20" width="12" height="26" fill="#5A3A28" />
          </g>
          <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
            <path d="M8 40 A22 22 0 0 1 52 40 Z" />
            <path d="M80 40 A22 22 0 0 1 124 40 Z" />
            <path d="M6 40 H126 M10 46 H122" />
            <rect x="60" y="20" width="12" height="26" />
            <path d="M66 20 V12 M66 12 L44 22 M66 12 L88 22" />
            <circle cx="66" cy="10" r="3.5" fill="#B23A30" />
          </g>
        </svg>
      </div>
    );
  }
  return (
    <div className="arc-crest arc-crest--vise" aria-hidden="true">
      <svg viewBox="0 0 120 92" width={layout === 'wide' ? 120 : 78} height={layout === 'wide' ? 92 : 60}>
        <g transform="translate(1.3 1)">
          <ellipse cx="60" cy="84" rx="48" ry="6" fill="#B98A3E" />
          <rect x="44" y="52" width="32" height="28" fill="#B23A30" />
          <rect x="56" y="52" width="8" height="28" fill="#DDBA72" />
          <path d="M18 82 C18 30 36 12 60 12 C84 12 102 30 102 82 Z" fill="#A8C8D6" opacity=".32" />
          <path d="M30 56 C30 38 38 26 50 22" stroke="#FBF6EA" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".6" />
        </g>
        <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M18 82 C18 30 36 12 60 12 C84 12 102 30 102 82" />
          <ellipse cx="60" cy="84" rx="48" ry="6" />
          <rect x="44" y="52" width="32" height="28" />
          <path d="M60 52 C50 40 42 46 50 52 M60 52 C70 40 78 46 70 52" />
          <circle cx="60" cy="8" r="5" fill="#B98A3E" />
        </g>
      </svg>
    </div>
  );
});

const TAPE_NUMBERS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export const FrameKickDecor = memo(function FrameKickDecor({ variant }: { variant: GameId }) {
  const brickId = useSvgId('arc-brick');
  if (variant === 'chimney') {
    return (
      <svg className="arc-kick-decor" preserveAspectRatio="none" viewBox="0 0 1000 40" aria-hidden="true">
        <defs>
          <pattern id={brickId} width="48" height="20" patternUnits="userSpaceOnUse">
            <rect width="48" height="20" fill="#B23A30" />
            <path d="M0 0.75 H48 M0 10 H48 M12 0 V10 M36 10 V20" stroke="#6B1E2B" strokeWidth="1.5" />
            <path d="M2 3 H10 M26 13 H34" stroke="#CF6A57" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1000" height="40" fill={`url(#${brickId})`} />
      </svg>
    );
  }
  if (variant === 'switchboard') {
    return (
      <svg className="arc-kick-decor" preserveAspectRatio="none" viewBox="0 0 1000 40" aria-hidden="true">
        <rect width="1000" height="40" fill="#3B2618" />
        <g fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke">
          <path d="M60 0 C140 46 260 46 330 0" stroke={INK} strokeWidth="7" vectorEffect="non-scaling-stroke" />
          <path d="M60 0 C140 46 260 46 330 0" stroke="#B23A30" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
          <path d="M420 0 C520 52 640 30 700 0" stroke={INK} strokeWidth="7" vectorEffect="non-scaling-stroke" />
          <path d="M420 0 C520 52 640 30 700 0" stroke="#1F3D2B" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
          <path d="M760 0 C820 40 900 44 960 0" stroke={INK} strokeWidth="7" vectorEffect="non-scaling-stroke" />
          <path d="M760 0 C820 40 900 44 960 0" stroke="#B98A3E" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
    );
  }
  return (
    <span className="arc-kick-decor arc-kick-tape">
      <svg preserveAspectRatio="none" viewBox="0 0 1000 20" aria-hidden="true">
        <rect width="1000" height="20" fill="#C29A6B" />
        <g stroke={INK} strokeWidth="1.2" vectorEffect="non-scaling-stroke">
          {Array.from({ length: 101 }, (_, i) => (
            <path key={i} d={`M${20 + i * 9.6} 0 V${i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 5}`} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
      {TAPE_NUMBERS.map((n, i) => (
        <span key={n} className="arc-kick-tape__n" style={{ left: `${2 + i * 9.6}%` }}>
          {n}
        </span>
      ))}
    </span>
  );
});
