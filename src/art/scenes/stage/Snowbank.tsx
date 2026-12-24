import type { CSSProperties } from 'react';

/*
 * The snowbank (spec 5.8 ground): Storybook Ivory snow with a wavy inked crest and ice hatching in the
 * shadowed hollows (light from the top-left, so shade falls on the right of each drift).
 * viewBox 1600 x 200, sliced from the top so the crest keeps its shape.
 */

const CREST = 'M-20 58 C140 22 300 50 420 40 C560 28 640 62 760 54 C900 44 1000 18 1150 30 C1300 42 1420 62 1620 40';

export function Snowbank({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 1600 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <g transform="translate(1.3 1)">
        <path d={`${CREST} V220 H-20 Z`} fill="#F4EAD5" />
        {/* shade on the lee side of the two big drifts and a cast shadow from the tree */}
        <path d="M420 40 C560 28 640 62 760 54 C700 96 600 120 470 112 C540 92 520 62 420 40 Z" fill="url(#np-hatch-ice)" />
        <path d="M1150 30 C1300 42 1420 62 1620 40 V138 C1460 146 1320 120 1230 92 C1300 80 1260 52 1150 30 Z" fill="url(#np-hatch-ice)" />
        <path d="M60 150 C200 130 340 140 420 160 C300 176 160 176 60 150 Z" fill="url(#np-hatch-ice)" opacity=".8" />
        {/* snow highlights */}
        <path d="M150 44 C220 34 290 40 340 44" stroke="#FBF6EA" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M940 30 C1000 20 1060 18 1110 24" stroke="#FBF6EA" strokeWidth="6" strokeLinecap="round" fill="none" />
      </g>
      <g fill="none" stroke="#2B1B12" strokeLinecap="round" strokeLinejoin="round">
        <path d={CREST} strokeWidth="2.6" />
        <path d="M600 120 C640 116 690 104 730 92" strokeWidth="1.4" opacity=".6" />
        <path d="M1240 100 C1300 118 1380 128 1460 126" strokeWidth="1.4" opacity=".6" />
      </g>
    </svg>
  );
}
