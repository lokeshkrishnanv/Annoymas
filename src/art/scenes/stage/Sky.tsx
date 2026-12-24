import type { CSSProperties } from 'react';

/*
 * Stage sky (spec 5.8): Pine Night ground (painted by the opening), sparse 6-line asterisk stars
 * (snow 1.6 strokes, at most 12 per scene) and the moon: a snow disc with an ice-hatch crescent and
 * two Frost crater rings. Stars are positioned one by one in percent so they never stretch.
 */

export interface StarSpec {
  /** Percent of the layer width. */
  x: number;
  /** Percent of the layer height. */
  y: number;
  /** Rendered size in px. */
  s: number;
}

/** Desktop: nine stars kept clear of the headline column. */
export const STARS_DESKTOP: readonly StarSpec[] = [
  { x: 47, y: 4, s: 14 },
  { x: 62, y: 13, s: 11 },
  { x: 71, y: 3, s: 12 },
  { x: 83, y: 30, s: 14 },
  { x: 57, y: 34, s: 10 },
  { x: 92, y: 17, s: 10 },
  { x: 41, y: 49, s: 9 },
  { x: 66, y: 46, s: 11 },
  { x: 77, y: 52, s: 9 },
];

/** Mobile: six stars. */
export const STARS_MOBILE: readonly StarSpec[] = [
  { x: 52, y: 4, s: 11 },
  { x: 40, y: 34, s: 9 },
  { x: 62, y: 39, s: 10 },
  { x: 86, y: 31, s: 9 },
  { x: 18, y: 41, s: 8 },
  { x: 74, y: 46, s: 8 },
];

function Star({ s }: { s: number }) {
  return (
    <svg width={s} height={s} viewBox="-7 -7 14 14" aria-hidden="true" focusable="false">
      <path d="M0 -6 V6 M-5.2 -3 L5.2 3 M-5.2 3 L5.2 -3" stroke="#FBF6EA" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function StarField({ stars, className, style }: { stars: readonly StarSpec[]; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style} aria-hidden="true">
      {stars.slice(0, 12).map((st, i) => (
        <span key={i} className="hm-star" style={{ left: `${st.x}%`, top: `${st.y}%` }}>
          <Star s={st.s} />
        </span>
      ))}
    </div>
  );
}

/** The moon (viewBox 160). Light from the top-left, so the ice-hatch crescent sits bottom-right. */
export function Moon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 160 160" aria-hidden="true" focusable="false">
      <g transform="translate(1.3 1)">
        <circle cx="80" cy="80" r="72" fill="#FBF6EA" />
        <path d="M124 22 A 72 72 0 0 1 84 151.9 A 62 62 0 0 0 124 22 Z" fill="url(#np-hatch-ice)" />
        <path d="M84 151.9 A 62 62 0 0 0 124 22" fill="none" stroke="#5F8C9F" strokeWidth="1" opacity=".6" />
      </g>
      <g fill="none" stroke="#2B1B12" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="80" cy="80" r="72" strokeWidth="2.6" />
        <circle cx="56" cy="62" r="10" stroke="#A8C8D6" strokeWidth="2.2" />
        <circle cx="96" cy="106" r="6.5" stroke="#A8C8D6" strokeWidth="2" />
        <path d="M58 113 q4 -3 8 0" stroke="#A8C8D6" strokeWidth="1.8" />
        <path d="M30 58 q2 -14 14 -24" stroke="#2B1B12" strokeWidth="1.4" opacity=".55" />
      </g>
    </svg>
  );
}
