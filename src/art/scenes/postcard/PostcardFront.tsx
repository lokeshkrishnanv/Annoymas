import { memo } from 'react';
import { useSvgId } from '../../svgId';
import { FONT, INK, P } from '../../props/palette';
import { LETTER_FS, NORTH_W, NorthBand, POLE_W, PoleBand } from './scene';
import { useFontsReady } from './useFontsReady';

/*
 * The large-letter postcard front (spec 8.9, critic #20).
 * Critic #20 measured that one line of NORTH POLE at the proto's size overflows and that squeezing it
 * with textLength distorts Ultra, so the letters are set in two lines at their natural width
 * (NORTH over POLE), each a window onto one continuous village panorama.
 * Draw order: hard-offset cocoa copy, the scene clipped by the letters, the 3 unit cocoa outline,
 * then the Pinyon script over it. The letters render only once the faces have loaded.
 */

export type PostcardLayout = 'wide' | 'narrow';

interface Geo {
  w: number;
  h: number;
  greetY: number;
  north: { x: number; y: number; s: number };
  pole: { x: number; y: number; s: number };
  script: { x: number; y: number };
  outline: number;
  offset: number;
  holly: [number, number];
}

const GEO: Record<PostcardLayout, Geo> = {
  wide: {
    w: 900,
    h: 560,
    greetY: 94,
    north: { x: 53, y: 264, s: 1 },
    pole: { x: 219, y: 428, s: 1 },
    script: { x: 610, y: 490 },
    outline: 3,
    offset: 4,
    holly: [236, 664],
  },
  narrow: {
    w: 680,
    h: 560,
    greetY: 86,
    north: { x: 43, y: 256, s: 134 / 170 },
    pole: { x: 126, y: 404, s: 134 / 170 },
    script: { x: 352, y: 486 },
    outline: 4.4,
    offset: 6,
    holly: [120, 560],
  },
};

const FONT_SPECS = ['400 100px Ultra', '400 34px "IM Fell French Canon SC"', '400 66px "Pinyon Script"'] as const;

function Holly({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M0 0 C-6 -8 -16 -10 -24 -6 C-20 -2 -22 4 -28 6 C-18 10 -8 8 0 0 Z" fill={P.forest} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M0 0 C-4 -10 -2 -20 4 -26 C6 -20 12 -18 16 -20 C14 -10 8 -4 0 0 Z" fill={P.spruce} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="3" cy="3" r="3.6" fill={P.red} stroke={INK} strokeWidth="1.4" />
      <circle cx="-4" cy="6" r="3.2" fill={P.red} stroke={INK} strokeWidth="1.4" />
      <circle cx="7" cy="-2" r="3" fill={P.red} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

export interface PostcardFrontArtProps {
  layout?: PostcardLayout;
  className?: string;
}

/** The picture side of the postcard as one inline SVG. Decorative text is mirrored in the accessible name. */
export const PostcardFrontArt = memo(function PostcardFrontArt({ layout = 'wide', className }: PostcardFrontArtProps) {
  const g = GEO[layout];
  const clipId = useSvgId('rcf-letters-');
  const ready = useFontsReady(FONT_SPECS);
  const northFs = LETTER_FS * g.north.s;
  const poleFs = LETTER_FS * g.pole.s;
  const letters = (
    <>
      <text x={g.north.x} y={g.north.y} fontSize={northFs} style={{ fontFamily: FONT.wood }}>
        NORTH
      </text>
      <text x={g.pole.x} y={g.pole.y} fontSize={poleFs} style={{ fontFamily: FONT.wood }}>
        POLE
      </text>
    </>
  );
  return (
    <svg
      viewBox={`0 0 ${g.w} ${g.h}`}
      className={className}
      role="img"
      aria-label="Postcard: Greetings from the North Pole. Merry Christmas."
      focusable="false"
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      <defs>
        <clipPath id={clipId}>{letters}</clipPath>
      </defs>
      {/* snow border 18 units, then the ivory picture field with a fine rule */}
      <rect x="1" y="1" width={g.w - 2} height={g.h - 2} fill={P.snow} stroke={INK} strokeWidth="2" />
      <rect x="18" y="18" width={g.w - 36} height={g.h - 36} fill={P.ivory} stroke={INK} strokeWidth="1.5" />
      <rect x="25" y="25" width={g.w - 50} height={g.h - 50} fill="none" stroke={P.goldLo} strokeWidth="1" opacity=".7" />
      <text
        x={g.w / 2}
        y={g.greetY}
        textAnchor="middle"
        fontSize="34"
        letterSpacing="3"
        fill={INK}
        style={{ fontFamily: FONT.fellSc, opacity: ready ? 1 : 0, transition: 'opacity 300ms' }}
      >
        Greetings from the
      </text>
      <Holly x={g.holly[0]} y={g.greetY - 12} />
      <Holly x={g.holly[1]} y={g.greetY - 12} flip />
      {ready ? (
        <g className="rcf-letters-in">
          {/* 4 px cocoa hard-offset copy beneath */}
          <g transform={`translate(${g.offset} ${g.offset})`} fill={INK}>
            {letters}
          </g>
          {/* the panorama through the letters */}
          <g clipPath={`url(#${clipId})`}>
            <rect x="0" y="0" width={g.w} height={g.h} fill={P.pine} />
            <g transform={`translate(${g.north.x} ${g.north.y}) scale(${g.north.s})`}>
              <NorthBand />
            </g>
            <g transform={`translate(${g.pole.x} ${g.pole.y}) scale(${g.pole.s})`}>
              <PoleBand />
            </g>
          </g>
          {/* stroked outline on top */}
          <g fill="none" stroke={INK} strokeWidth={g.outline} strokeLinejoin="round">
            {letters}
          </g>
          <text
            x={g.script.x}
            y={g.script.y}
            textAnchor="middle"
            fontSize="66"
            fill={P.red}
            stroke={INK}
            strokeWidth=".6"
            style={{ fontFamily: FONT.script }}
          >
            Merry Christmas
          </text>
        </g>
      ) : (
        /* while the faces load: an empty ink-line frame where the letters will print */
        <g opacity=".5">
          <rect x={g.north.x} y={g.north.y - 122 * g.north.s} width={NORTH_W * g.north.s} height={122 * g.north.s} fill="none" stroke={P.aged} strokeWidth="2" strokeDasharray="6 8" />
          <rect x={g.pole.x} y={g.pole.y - 122 * g.pole.s} width={POLE_W * g.pole.s} height={122 * g.pole.s} fill="none" stroke={P.aged} strokeWidth="2" strokeDasharray="6 8" />
        </g>
      )}
    </svg>
  );
});
