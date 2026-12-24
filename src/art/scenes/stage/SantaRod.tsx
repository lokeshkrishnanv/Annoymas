import type { CSSProperties, ReactNode } from 'react';
import { HOME_SANTA_STAMP } from '../../../data/copy/home';

/*
 * Santa as a toy-theatre rod puppet (spec 5.4 "rod puppet in the sleigh", 7.15 Santa flyby, 9.4).
 * The puppet art is drawn here as a stand-in until src/art/characters ships the Sleigh rod variant;
 * pass `art` to swap in that component. The gold rod is drawn separately so it stays vertical while
 * the puppet tilts, and it runs down to the puppet track in the stage lip.
 */

const INK = '#2B1B12';

/** Paper-puppet cut edge: the silhouette drawn first as a 7 px snow stroke (spec 5.1 rule 8). */
function Cut({ d }: { d: string }) {
  return <path d={d} fill="#FBF6EA" stroke="#FBF6EA" strokeWidth="7" strokeLinejoin="round" />;
}

const SLEIGH = 'M24 60 H128 C140 60 146 52 146 44 C146 36 156 34 160 42 C164 52 156 64 150 72 C142 86 128 96 110 96 H40 C30 96 24 88 24 78 Z';
const COAT = 'M58 62 C58 44 70 32 88 32 C104 32 114 44 114 62 Z';
const SACK = 'M30 62 C24 46 30 34 44 31 C50 24 62 26 60 36 C64 44 64 54 62 62 Z';
const DEER = 'M208 64 C208 54 222 48 240 50 C256 52 264 50 270 44 L278 39 C285 36 293 41 291 48 C289 54 283 56 277 58 C272 70 262 76 248 76 C232 78 214 76 208 64 Z';
const HAT = 'M80 17 C82 5 96 0 105 8 C98 6 84 8 70 13 C74 15 77 16 80 17 Z';

export function RodSleighArt({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-6 -10 310 132" aria-hidden="true" focusable="false">
      {/* cut edge */}
      <g>
        <Cut d={SACK} />
        <Cut d={COAT} />
        <circle cx="92" cy="24" r="12" fill="#FBF6EA" stroke="#FBF6EA" strokeWidth="7" />
        <Cut d={HAT} />
        <Cut d={SLEIGH} />
        <Cut d={DEER} />
      </g>
      {/* harness */}
      <path d="M146 64 C170 71 194 67 214 60" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M130 56 C160 50 196 52 222 56" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      {/* reindeer (Rudolph) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M266 70 L280 79 L289 75 M258 73 L268 86 L275 85 M216 70 L202 80 L194 77 M224 74 L212 87 L205 86" fill="none" stroke={INK} strokeWidth="6.5" />
        <path d="M266 70 L280 79 L289 75 M258 73 L268 86 L275 85 M216 70 L202 80 L194 77 M224 74 L212 87 L205 86" fill="none" stroke="#7A4E33" strokeWidth="3" />
        <path d={DEER} fill="#7A4E33" stroke={INK} strokeWidth="2.4" />
        <path d="M232 70 C246 74 262 72 270 64 C266 74 256 78 246 77 C238 77 234 74 232 70 Z" fill="#5A3A28" />
        <path d="M276 39 L269 31 L279 34 Z" fill="#7A4E33" stroke={INK} strokeWidth="1.8" />
        <path d="M280 37 C277 27 281 19 287 14 M282 25 L291 21 M280 30 L272 23 M287 14 L292 8 M287 14 L283 7" fill="none" stroke={INK} strokeWidth="2.2" />
        <circle cx="285" cy="43" r="1.8" fill={INK} />
        <circle cx="293" cy="47" r="9" fill="#CF6A57" opacity=".18" />
        <circle cx="293" cy="47" r="6.2" fill="#CF6A57" opacity=".3" />
        <circle cx="293" cy="47" r="3.8" fill="#B23A30" stroke={INK} strokeWidth="1.5" />
        <path d="M266 49 C270 55 276 58 281 56" fill="none" stroke="#B23A30" strokeWidth="4" />
        <circle cx="272" cy="59" r="3.2" fill="#B98A3E" stroke={INK} strokeWidth="1.3" />
        <path d="M209 61 C203 58 202 53 206 51" fill="#FBF6EA" stroke={INK} strokeWidth="1.8" />
      </g>
      {/* sack with a present */}
      <g strokeLinejoin="round">
        <rect x="38" y="20" width="16" height="13" fill="#B23A30" stroke={INK} strokeWidth="2" />
        <path d="M46 20 V33 M38 26 H54" stroke="#B98A3E" strokeWidth="2.6" />
        <path d={SACK} fill="#C29A6B" stroke={INK} strokeWidth="2.4" />
        <path d="M48 36 C54 46 56 54 54 62" fill="none" stroke="#7A4E33" strokeWidth="1.6" />
      </g>
      {/* Santa */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d={COAT} fill="#B23A30" stroke={INK} strokeWidth="2.4" />
        <path d="M98 36 C106 40 112 50 113 60 L104 60 C104 50 102 42 98 36 Z" fill="#6B1E2B" />
        <path d="M100 46 C112 48 122 52 130 56" fill="none" stroke={INK} strokeWidth="11" />
        <path d="M100 46 C112 48 122 52 130 56" fill="none" stroke="#B23A30" strokeWidth="7" />
        <circle cx="132" cy="57" r="5" fill="#5A3A28" stroke={INK} strokeWidth="2" />
        <circle cx="92" cy="24" r="12" fill="#EDBFA0" stroke={INK} strokeWidth="2.2" />
        <path d="M97 15 C102 18 104 23 104 28" fill="none" stroke="#D9A07F" strokeWidth="3" />
        <path d="M80 26 C80 46 106 46 104 26 C98 32 86 32 80 26 Z" fill="#FBF6EA" stroke={INK} strokeWidth="2" />
        <path d="M86 33 q6 3 12 0" fill="none" stroke="#A8C8D6" strokeWidth="1.4" />
        <circle cx="87" cy="22" r="3.6" fill="none" stroke="#B98A3E" strokeWidth="1.8" />
        <circle cx="96.5" cy="22" r="3.6" fill="none" stroke="#B98A3E" strokeWidth="1.8" />
        <path d="M90.6 22 H92.9" stroke="#B98A3E" strokeWidth="1.4" />
        <circle cx="92" cy="27" r="2.2" fill="#D9826B" stroke={INK} strokeWidth="1.2" />
        <path d={HAT} fill="#B23A30" stroke={INK} strokeWidth="2.2" />
        <path d="M79 17 C86 13 98 13 106 17" fill="none" stroke={INK} strokeWidth="7.5" />
        <path d="M79 17 C86 13 98 13 106 17" fill="none" stroke="#FBF6EA" strokeWidth="4.5" />
        <circle cx="68" cy="14" r="4.6" fill="#FBF6EA" stroke={INK} strokeWidth="1.8" />
      </g>
      {/* sleigh */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 108 H128 C150 108 160 100 162 90" fill="none" stroke={INK} strokeWidth="7" />
        <path d="M22 108 H128 C150 108 160 100 162 90" fill="none" stroke="#B98A3E" strokeWidth="3.6" />
        <path d="M48 96 V107 M104 96 V107" stroke={INK} strokeWidth="2.6" />
        <path d={SLEIGH} fill="#B23A30" stroke={INK} strokeWidth="2.6" />
        <path d="M110 96 C128 96 142 86 150 72 C156 64 163 52 160 42 C164 56 158 72 148 84 C140 92 128 96 110 96 Z" fill="#6B1E2B" />
        <path d="M30 67 H122" stroke="#B98A3E" strokeWidth="3" />
        <path d="M30 88 H112" stroke="#B98A3E" strokeWidth="2" />
        <path d="M34 64 C34 74 36 82 40 88" fill="none" stroke="#CF6A57" strokeWidth="2" />
        <circle cx="153" cy="42" r="3.6" fill="#B98A3E" stroke={INK} strokeWidth="1.5" />
        <path d={SLEIGH} fill="none" stroke={INK} strokeWidth="2.6" />
        <rect x="74" y="100" width="12" height="9" fill="#B98A3E" stroke={INK} strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export interface SantaRodProps {
  /** The puppet art; defaults to the stand-in above. W2b may pass the characters Sleigh rod variant. */
  art?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** A puppet on a vertical gold rod. The rod runs from the sleigh's collar to the bottom of the box. */
export function SantaRod({ art, className, style }: SantaRodProps) {
  return (
    <div className={className ? `hm-rod ${className}` : 'hm-rod'} style={style} aria-hidden="true">
      <span className="hm-rod__stick" />
      <span className="hm-rod__puppet">{art ?? <RodSleighArt className="hm-rod__art" />}</span>
    </div>
  );
}

/** Reduced motion: the flyby becomes a static boot-print stamp for 2 s (spec 9.4). */
export function SantaWasHere({ className }: { className?: string }) {
  return (
    <div className={className ? `hm-bootstamp ${className}` : 'hm-bootstamp'} role="img" aria-label="Santa was here">
      <svg viewBox="0 0 60 40" className="hm-bootstamp__boots" aria-hidden="true" focusable="false">
        <g fill="#B23A30">
          <path d="M6 30 C4 20 8 10 16 8 C22 7 25 12 24 18 C23 24 20 27 20 32 C20 36 16 38 12 37 C8 36 6 34 6 30 Z" />
          <path d="M34 22 C32 12 36 4 44 2 C50 1 53 6 52 12 C51 18 48 21 48 26 C48 30 44 32 40 31 C36 30 34 28 34 22 Z" />
        </g>
      </svg>
      <span className="hm-bootstamp__text">{HOME_SANTA_STAMP}</span>
    </div>
  );
}
