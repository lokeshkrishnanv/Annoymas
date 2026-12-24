import type { CSSProperties, ReactNode } from 'react';

/*
 * The stage lip (spec 8.1): walnut boards with grain, brass nail heads and the puppet track (the slot
 * Santa's rod runs in), plus four half-ellipse brass footlights with stepped glow (Brass Highlight at
 * 18 / 12 / 6%). One lamp can pop dark: its glow goes, the glass turns Brass Shadow and a curl of smoke
 * rises once.
 */

export interface FootlightsProps {
  /** Index 0 to 3 of the lamp that has popped, or null. */
  out?: number | null;
  className?: string;
  style?: CSSProperties;
}

const LAMPS = [16.4, 37.2, 62.8, 83.6];

export function Footlights({ out = null, className, style }: FootlightsProps) {
  return (
    <div className={className ? `hm-foot ${className}` : 'hm-foot'} style={style} aria-hidden="true">
      {LAMPS.map((x, i) => {
        const dark = out === i;
        return (
          <span key={i} className={`hm-lamp${dark ? ' is-out' : ''}`} style={{ left: `${x}%` }}>
            <svg className="hm-lamp__glow" viewBox="-110 -60 220 70" aria-hidden="true" focusable="false">
              <g fill="#DDBA72">
                <ellipse cx="0" cy="0" rx="108" ry="52" opacity=".06" />
                <ellipse cx="0" cy="0" rx="78" ry="38" opacity=".12" />
                <ellipse cx="0" cy="0" rx="50" ry="25" opacity=".18" />
              </g>
            </svg>
            <svg className="hm-lamp__body" viewBox="-24 -16 48 20" aria-hidden="true" focusable="false">
              <path d="M-20 2 A 20 14 0 0 1 20 2 Z" fill={dark ? '#7C5A24' : '#B98A3E'} stroke="#2B1B12" strokeWidth="2" strokeLinejoin="round" />
              <path d="M-14 -3 A 15 9 0 0 1 -2 -9.6" fill="none" stroke={dark ? '#B98A3E' : '#DDBA72'} strokeWidth="2" strokeLinecap="round" />
              {dark ? <path d="M2 -9 L5 -4 L1 -2 L4 2" fill="none" stroke="#2B1B12" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /> : null}
              <path d="M-23 2 H23" stroke="#2B1B12" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            {dark ? (
              <svg className="hm-lamp__puff" viewBox="-10 -40 20 40" aria-hidden="true" focusable="false">
                <path d="M0 0 c-5 -4 5 -8 0 -12 c-5 -4 5 -8 0 -12 c-4 -3 3 -7 0 -10" fill="none" stroke="#E6D6B5" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

export function StageLip({ className, style, children }: { className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div className={className ? `hm-lip ${className}` : 'hm-lip'} style={style}>
      <svg className="hm-lip__boards" viewBox="0 0 1250 46" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <rect x="0" y="0" width="1250" height="46" fill="#5A3A28" />
        <g fill="none" stroke="#3B2618" strokeLinecap="round" vectorEffect="non-scaling-stroke">
          <path d="M0 6 C200 3 380 9 620 5 S1000 3 1250 7" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d="M0 33 C260 30 500 36 760 31 S1100 34 1250 32" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d="M0 40 C180 42 420 38 700 41 S1060 39 1250 41" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </g>
        <path d="M0 13 H1250" stroke="#1C120C" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        <path d="M0 15.5 H1250" stroke="#7A4E33" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M0 24 H1250" stroke="#2B1B12" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d="M0 1 H1250" stroke="#2B1B12" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        <path d="M0 45 H1250" stroke="#2B1B12" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {children}
    </div>
  );
}
