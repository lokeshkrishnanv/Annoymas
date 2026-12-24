import type { CSSProperties } from 'react';
import { useSvgId } from '../../svgId';
import { C, FONT, LINE } from './palette';

/*
 * Drawn objects of the Letters Office (spec 8.2): ink bottle, clothes peg, twine, a small envelope,
 * the airmail border, the Wishing Machine and the pneumatic tube. Pure SVG, light from the top-left,
 * fills misregistered by (1.3, 1) at 64 px and up (spec 4.4), line group in cocoa (spec 5.1).
 * Owner: room-wishes-office.
 */

const MIS = 'translate(1.3 1)';

/* ------------------------------------------------------------------ ink bottle */

export interface InkBottleProps {
  /** Ink left in the bottle, 0..1. Falls as the letter fills up (spec 7.9 counter). */
  level: number;
  size?: number;
  className?: string;
}

const BOTTLE = 'M15 31 C15 27 19 25 25 24 L25 17 L39 17 L39 24 C45 25 49 27 49 31 L52 66 C52 69.5 50 71 47 71 L17 71 C14 71 12 69.5 12 66 Z';

export function InkBottle({ level, size = 64, className }: InkBottleProps) {
  const clip = useSvgId('wl-bottle');
  const lv = Math.max(0, Math.min(1, level));
  return (
    <svg viewBox="0 0 64 78" width={size} height={(size * 78) / 64} className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={BOTTLE} />
        </clipPath>
      </defs>
      <ellipse cx="32" cy="73" rx="25" ry="3.4" fill={C.ink} opacity=".18" />
      <g transform={MIS}>
        <path d={BOTTLE} fill={C.snow} />
        <g clipPath={`url(#${clip})`}>
          <rect
            className="wl-ink-level"
            x="8"
            y="30"
            width="48"
            height="42"
            fill={C.ink}
            style={{ '--lvl': lv.toFixed(3) } as CSSProperties}
          />
          <rect x="34" y="20" width="20" height="54" fill="url(#np-hatch-ice)" opacity=".7" />
        </g>
        <path d={BOTTLE} fill={C.ice} opacity=".3" />
        <rect x="19" y="44" width="26" height="15" fill={C.aged} />
        <rect x="22" y="15" width="20" height="5" fill={C.gold} />
        <path d="M22 15 H42" stroke={C.goldHi} strokeWidth="1.4" />
        <path d="M17.5 36 C16.4 46 16.4 56 17.6 64 C19.6 56 19.6 46 17.5 36 Z" fill={C.snow} opacity=".6" />
      </g>
      <g {...LINE}>
        <path d={BOTTLE} strokeWidth="2" />
        <rect x="19" y="44" width="26" height="15" strokeWidth="1.3" />
        <path d="M23 49.5 H41 M23 54 H36" strokeWidth="1" />
        <path d="M23 49.5 H41" stroke={C.red} strokeWidth="1.2" />
        <rect x="22" y="15" width="20" height="5" strokeWidth="1.6" />
        <ellipse cx="32" cy="15" rx="8" ry="2.2" fill={C.ink} strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ clothes peg */

export function ClothesPeg({ size = 14, tone = 'kraft' }: { size?: number; tone?: 'kraft' | 'saddle' }) {
  const wood = tone === 'kraft' ? C.kraft : C.saddle;
  const shade = tone === 'kraft' ? C.saddle : C.walnut;
  return (
    <svg viewBox="0 0 16 44" width={size} height={(size * 44) / 16} aria-hidden="true" focusable="false" className="wl-peg">
      <path d="M2.6 1.5 L7.5 1.5 L7.7 42.5 L4.6 42.5 Z" fill={wood} />
      <path d="M8.5 1.5 L13.4 1.5 L11.4 42.5 L8.3 42.5 Z" fill={shade} />
      <path d="M3.6 3 L4.6 40" stroke={C.aged} strokeWidth="1" opacity=".8" />
      <circle cx="8" cy="18" r="3.4" fill={C.gold} />
      <g {...LINE} strokeWidth="1.4">
        <path d="M2.6 1.5 L7.5 1.5 L7.7 42.5 L4.6 42.5 Z" />
        <path d="M8.5 1.5 L13.4 1.5 L11.4 42.5 L8.3 42.5 Z" />
        <circle cx="8" cy="18" r="3.4" />
        <path d="M5.4 16.4 L10.6 16.4 M5.2 19.6 L10.8 19.6" strokeWidth="1" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ twine */

/**
 * One sagging line of twine across its container (kraft 3 over cocoa 5 with an umber twist, spec 4.5).
 * The sag follows y(f) = top + 4 * sag * f * (1 - f), so pegs can be placed on it exactly.
 */
export function TwineLine({ top = 8, sag = 26, height = 60 }: { top?: number; sag?: number; height?: number }) {
  const d = `M0 ${top} Q50 ${top + 2 * sag} 100 ${top}`;
  return (
    <svg className="wl-twine" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false" style={{ height }}>
      <g fill="none" strokeLinecap="round">
        <path d={d} stroke={C.ink} strokeWidth="5.5" vectorEffect="non-scaling-stroke" />
        <path d={d} stroke={C.kraft} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d={d} stroke={C.umber} strokeWidth="1.2" strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

export function sagAt(f: number, top: number, sag: number): number {
  return top + 4 * sag * f * (1 - f);
}

/* ------------------------------------------------------------------ small envelope */

export interface MiniEnvelopeProps {
  width?: number;
  /** Front shows the address and stamp; back shows the flap and a wax seal. */
  side?: 'front' | 'back';
  className?: string;
  style?: CSSProperties;
}

export function MiniEnvelope({ width = 120, side = 'front', className, style }: MiniEnvelopeProps) {
  return (
    <svg viewBox="0 0 124 84" width={width} height={(width * 84) / 124} className={className} style={style} aria-hidden="true" focusable="false">
      <g transform={width >= 64 ? MIS : undefined}>
        <rect x="3" y="4" width="118" height="76" fill={C.snow} />
        <path d="M76 80 L121 80 L121 46 Z" fill="url(#np-hatch-ice)" opacity=".8" />
        {side === 'front' ? (
          <>
            <rect x="94" y="10" width="20" height="25" fill={C.red} />
            <rect x="97" y="13" width="14" height="19" fill={C.brick} />
            <path d="M101 28 C102 22 106 20 108 17" stroke={C.snow} strokeWidth="1.6" fill="none" />
          </>
        ) : (
          <circle cx="62" cy="47" r="8" fill={C.burgundy} />
        )}
      </g>
      <g {...LINE}>
        <rect x="3" y="4" width="118" height="76" strokeWidth="2" />
        {side === 'front' ? (
          <>
            <rect x="94" y="10" width="20" height="25" strokeWidth="1.4" strokeDasharray="2 1.4" />
            <circle cx="92" cy="27" r="10" strokeWidth="1.1" opacity=".7" />
            <path d="M72 22 q4 -3 8 0 t8 0 t8 0 M72 27 q4 -3 8 0 t8 0" strokeWidth="1" opacity=".7" />
            <path d="M24 46 C30 40 36 52 42 44 S54 42 60 46 M24 58 C34 52 44 62 56 56 S70 54 78 58 M30 68 C38 64 46 70 54 67" strokeWidth="1.6" />
          </>
        ) : (
          <>
            <path d="M3 4 L62 47 L121 4" strokeWidth="1.8" />
            <path d="M3 80 L50 42 M121 80 L74 42" strokeWidth="1.3" />
            <circle cx="62" cy="47" r="8" strokeWidth="1.6" />
          </>
        )}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ airmail border */

/** The 10 px airmail border (spec 8.2): four strips of the shared np-airmail pattern. */
export function AirmailBorder({ inset = 0, band = 10 }: { inset?: number; band?: number }) {
  return (
    <svg className="wl-airmail" aria-hidden="true" focusable="false" style={{ inset }}>
      <rect x="0" y="0" width="100%" height={band} fill="url(#np-airmail)" />
      <rect x="0" y="100%" width="100%" height={band} transform={`translate(0 -${band})`} fill="url(#np-airmail)" />
      <rect x="0" y="0" width={band} height="100%" fill="url(#np-airmail)" />
      <rect x="100%" y="0" width={band} height="100%" transform={`translate(-${band} 0)`} fill="url(#np-airmail)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ wishing machine */

export type LeverState = 'up' | 'pulled' | 'off';

export interface WishingMachineArtProps {
  lever: LeverState;
  /** Two short words painted on the crest, e.g. ['WISHING', 'MACHINE']. */
  name: readonly [string, string];
  /** True while a ticket is being printed (the slot lamp lights). */
  printing?: boolean;
  width?: number | string;
  className?: string;
}

const CREST = 'M16 100 L16 62 C16 30 56 12 104 12 C152 12 192 30 192 62 L192 100 Z';

export function WishingMachineArt({ lever, name, printing, width = 224, className }: WishingMachineArtProps) {
  const glass = useSvgId('wl-dome');
  return (
    <svg
      viewBox="0 0 236 300"
      width={width}
      className={className}
      style={{ aspectRatio: '236 / 300', height: 'auto' }}
      aria-hidden="true"
      focusable="false"
      data-lever={lever}
    >
      <defs>
        <clipPath id={glass}>
          <circle cx="104" cy="160" r="40" />
        </clipPath>
      </defs>
      <ellipse cx="108" cy="292" rx="96" ry="6" fill={C.ink} opacity=".18" />
      {/* fills */}
      <g transform={MIS}>
        <rect x="32" y="280" width="26" height="11" fill={C.umber} />
        <rect x="150" y="280" width="26" height="11" fill={C.umber} />
        <rect x="24" y="98" width="160" height="184" fill={C.walnut} />
        <rect x="166" y="98" width="18" height="184" fill={C.umber} />
        <rect x="24" y="98" width="160" height="10" fill={C.saddle} />
        <path d={CREST} fill={C.red} />
        <path d="M152 12 C170 18 186 30 190 50 L190 100 L176 100 L176 58 C172 38 160 24 140 16 Z" fill={C.burgundy} />
        <path d="M28 64 C30 40 60 24 104 24" stroke={C.brick} strokeWidth="5" fill="none" opacity=".9" />
        {/* the dome: rolled wishes on a heap */}
        <circle cx="104" cy="160" r="40" fill={C.snow} />
        <g clipPath={`url(#${glass})`}>
          <rect x="60" y="160" width="90" height="50" fill={C.aged} />
          {[
            [76, 176, -18, C.snow],
            [98, 182, 12, C.kraft],
            [120, 176, -8, C.snow],
            [88, 194, 22, C.snow],
            [112, 196, -26, C.kraft],
            [132, 192, 30, C.snow],
            [70, 196, 6, C.kraft],
          ].map(([x, y, r, fill], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-14" y="-5" width="28" height="10" rx="5" fill={fill as string} stroke={C.ink} strokeWidth="1.3" />
              <path d="M-2 -5 V5" stroke={C.red} strokeWidth="2.6" />
            </g>
          ))}
          <rect x="60" y="118" width="90" height="90" fill={C.ice} opacity=".3" />
          <path d="M74 138 A 34 34 0 0 1 100 124 A 38 38 0 0 0 80 142 Z" fill={C.snow} opacity=".6" />
        </g>
        <circle cx="104" cy="160" r="45" fill="none" stroke={C.gold} strokeWidth="9" />
        <path d="M72 128 A 45 45 0 0 1 136 128" fill="none" stroke={C.goldHi} strokeWidth="3" />
        <path d="M136 192 A 45 45 0 0 1 72 192" fill="none" stroke={C.goldLo} strokeWidth="3" />
        {/* the brass ticket slot */}
        <rect x="58" y="234" width="92" height="24" fill={C.gold} />
        <path d="M60 236 H148" stroke={C.goldHi} strokeWidth="2" />
        <rect x="68" y="243" width="72" height="7" fill={C.ink} />
        <circle cx="160" cy="246" r="5.5" fill={printing ? C.goldHi : C.goldLo} />
        {/* lever hub */}
        <circle cx="190" cy="176" r="11" fill={C.gold} />
        <path d="M182 170 A 10 10 0 0 1 196 168" stroke={C.goldHi} strokeWidth="2.4" fill="none" />
      </g>
      {/* painted name on the crest */}
      <g style={{ fontFamily: FONT.wood }} fill={C.snow} textAnchor="middle">
        <text x="104" y="58" fontSize="22" letterSpacing=".5">
          {name[0]}
        </text>
        <text x="104" y="86" fontSize="22" letterSpacing=".5">
          {name[1]}
        </text>
      </g>
      {/* lines */}
      <g {...LINE}>
        <rect x="32" y="280" width="26" height="11" strokeWidth="2" />
        <rect x="150" y="280" width="26" height="11" strokeWidth="2" />
        <rect x="24" y="98" width="160" height="184" strokeWidth="2.6" />
        <path d="M166 98 V282 M24 108 H184" strokeWidth="1.6" />
        <path d={CREST} strokeWidth="2.6" />
        <path d="M30 96 L30 64 C30 38 64 24 104 24 C144 24 178 38 178 64 L178 96" stroke={C.gold} strokeWidth="2.4" />
        <circle cx="104" cy="160" r="49.5" strokeWidth="2" />
        <circle cx="104" cy="160" r="40.5" strokeWidth="1.8" />
        <rect x="58" y="234" width="92" height="24" strokeWidth="2" />
        <rect x="68" y="243" width="72" height="7" strokeWidth="1.4" />
        <circle cx="160" cy="246" r="5.5" strokeWidth="1.6" />
        <path d="M40 118 C60 116 80 122 100 118 S140 114 160 120 M40 214 C64 210 90 218 120 212 S150 210 160 214 M40 270 C60 266 96 272 130 268" stroke={C.umber} strokeWidth="1.2" />
        {[36, 172].map((x) => (
          <circle key={x} cx={x} cy="118" r="2.6" fill={C.gold} strokeWidth="1.2" />
        ))}
        <circle cx="190" cy="176" r="11" strokeWidth="2" />
      </g>
      {/* the lever arm: pivots on the hub; 'off' leaves a snapped stub behind */}
      {lever === 'off' ? (
        <g {...LINE}>
          <path d="M190 176 L193 160 L197 164 L194 152" stroke={C.ink} strokeWidth="7" />
          <path d="M190 176 L193 160 L197 164 L194 152" stroke={C.gold} strokeWidth="3.6" />
        </g>
      ) : null}
      <g className="wl-lever" data-state={lever}>
        <path d="M190 176 L200 96" stroke={C.ink} strokeWidth="8.5" strokeLinecap="round" />
        <path d="M190 176 L200 96" stroke={C.gold} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M190 176 L200 96" stroke={C.goldHi} strokeWidth="1.4" strokeLinecap="round" transform="translate(-1.4 0)" />
        <circle cx="201" cy="88" r="12" fill={C.red} stroke={C.ink} strokeWidth="2.4" />
        <path d="M193.5 84 A 8 8 0 0 1 200 79.5" stroke={C.snow} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".85" />
        <circle cx="190" cy="176" r="4" fill={C.goldLo} stroke={C.ink} strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ pneumatic tube */

export interface PneumaticTubeArtProps {
  /** Puffs of air at the mouth (hang line "Tinsel is blowing into the tube."). */
  puffing?: boolean;
  /** The envelope wiggles in the bend (motion on). */
  wiggle?: boolean;
  className?: string;
}

const TUBE = 'M62 -12 L62 92 Q62 146 116 146 L206 146 Q256 146 256 96 L256 78 Q256 40 294 40 L372 40';

export function PneumaticTubeArt({ puffing, wiggle = true, className }: PneumaticTubeArtProps) {
  return (
    <svg viewBox="0 0 360 196" className={className} aria-hidden="true" focusable="false" style={{ width: '100%', height: 'auto', aspectRatio: '360 / 196' }}>
      <g fill="none" strokeLinecap="butt" strokeLinejoin="round">
        <path d={TUBE} stroke={C.ink} strokeWidth="42" />
        <path d={TUBE} stroke={C.snow} strokeWidth="36" />
        <path d={TUBE} stroke={C.ice} strokeWidth="36" opacity=".32" />
        <path d="M74 -12 L74 92 Q74 134 116 134 L206 134" stroke="url(#np-hatch-ice)" strokeWidth="8" opacity=".9" />
      </g>
      {/* the envelope, wedged in the bend */}
      <g className={wiggle ? 'wl-wedged wl-wedged--wiggle' : 'wl-wedged'}>
        <g transform="translate(68 106) rotate(40) scale(.4)">
          <rect x="3" y="4" width="118" height="76" fill={C.snow} stroke={C.ink} strokeWidth="4.4" />
          <rect x="94" y="10" width="20" height="25" fill={C.red} stroke={C.ink} strokeWidth="3" />
          <path d="M24 46 C30 40 36 52 42 44 S54 42 60 46 M24 58 C34 52 44 62 56 56" stroke={C.ink} strokeWidth="3.2" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g fill="none" strokeLinecap="round">
        <path d="M50 -12 L50 92 Q50 158 116 158" stroke={C.snow} strokeWidth="3" opacity=".6" />
        <path d="M210 128 L210 164 M168 128 L168 164" stroke={C.ink} strokeWidth="1.2" opacity=".5" />
      </g>
      {/* brass collars */}
      {[
        { x: 38, y: 30, w: 48, h: 14 },
        { x: 155, y: 122, w: 14, h: 48 },
        { x: 232, y: 72, w: 48, h: 14 },
        { x: 318, y: 16, w: 14, h: 48 },
      ].map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h} fill={C.gold} stroke={C.ink} strokeWidth="2.2" />
          <path
            d={c.w > c.h ? `M${c.x + 2} ${c.y + 3} H${c.x + c.w - 2}` : `M${c.x + 3} ${c.y + 2} V${c.y + c.h - 2}`}
            stroke={C.goldHi}
            strokeWidth="2"
          />
          <path
            d={c.w > c.h ? `M${c.x + 2} ${c.y + c.h - 3} H${c.x + c.w - 2}` : `M${c.x + c.w - 3} ${c.y + 2} V${c.y + c.h - 2}`}
            stroke={C.goldLo}
            strokeWidth="2"
          />
        </g>
      ))}
      {puffing ? (
        <g className="wl-puffs" fill={C.snow} stroke={C.ink} strokeWidth="1.6">
          <circle className="wl-puff" cx="44" cy="10" r="7" />
          <circle className="wl-puff" cx="30" cy="20" r="5" />
          <circle className="wl-puff" cx="40" cy="28" r="4" />
        </g>
      ) : null}
    </svg>
  );
}
