import { memo, useRef, type CSSProperties, type ReactNode } from 'react';
import { useSvgId } from '../svgId';
import { BURGUNDY, FOREST, GOLD, GOLD_HI, GOLD_LO, INK, RED, SNOW, SPRUCE, UMBER, WALNUT } from './palette';
import { Hatch, cx, inkScale, misregTransform, useMotionGate } from './ink';
import { SantaHead } from './Santa';
import { RudolphBody } from './Rudolph';

/*
 * The sleigh (spec 5.4 appearances, 7.15). 'rod' is the Home-sky rod puppet: Santa on a visible gold rod.
 * 'flyby' is the ink sleigh with Rudolph leading (flat cocoa 6% shadow ellipse beneath).
 * Both face right; mirror with `flip` for a right-to-left crossing.
 */

export type SleighVariant = 'rod' | 'flyby';

export interface SleighProps {
  /** Default 'rod'. */
  variant?: SleighVariant;
  /** Rendered height in px. Default 120. */
  size?: number;
  /** Flat cocoa 6% shadow ellipse below (default true for 'flyby', false for 'rod'). */
  shadow?: boolean;
  /** Mirror so the sleigh travels left. */
  flip?: boolean;
  /** Rock and gallop. Default true; stops under reduced motion and off-screen. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. Without it the drawing is decorative (aria-hidden). */
  title?: string;
}

const S = {
  runner: 'M14 124 C60 134 168 134 200 124 C216 118 222 102 210 92',
  body: 'M30 104 L30 72 C30 62 38 58 48 58 L188 58 C198 58 202 66 198 76 C194 94 180 108 158 112 L58 112 C42 112 30 110 30 104 Z',
  shade: 'M198 76 C194 94 180 108 158 112 L120 112 C150 104 176 92 190 66 Z',
  trim: 'M34 74 C80 82 150 82 198 70',
  strutL: 'M60 112 L56 126 M150 112 L152 126',
  seat: 'M44 58 C44 46 52 42 64 44 L90 58 Z',
  sack: 'M44 58 C40 38 56 22 76 24 C94 26 96 44 90 58 Z',
  rail: 'M30 72 C20 70 12 60 14 48',
} as const;

function SleighArt({ k, misreg, hatch, rock, santa }: { k: number; misreg?: string; hatch: string; rock: boolean; santa: ReactNode }) {
  const w = (n: number) => n * k;
  return (
    <g className={rock ? 'np-rock' : undefined} style={rock ? { transformBox: 'fill-box', transformOrigin: 'center' } : undefined}>
      {/* snow cut edge */}
      <g fill={SNOW} stroke={SNOW} strokeWidth={7 * k} strokeLinejoin="round" strokeLinecap="round">
        <path d={S.body} />
        <path d={S.sack} />
        <path d={S.runner} fill="none" strokeWidth={5 + 7 * k} />
        <path d={S.rail} fill="none" strokeWidth={5 + 7 * k} />
      </g>
      <g transform={misreg}>
        <path d={S.sack} fill={FOREST} />
        <path d={S.body} fill={RED} />
        <path d={S.shade} fill={BURGUNDY} />
        <path d={S.shade} fill={`url(#${hatch})`} opacity={0.4} />
        <path d="M28 96 L200 96 L196 106 L30 106 Z" fill={GOLD} opacity={0.0} />
      </g>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={S.strutL} strokeWidth={w(2.4)} />
        <path d={S.runner} strokeWidth={5 + 2 * w(1.2)} />
        <path d={S.rail} strokeWidth={5 + 2 * w(1.2)} />
      </g>
      <g fill="none" strokeLinecap="round">
        <path d={S.runner} stroke={GOLD} strokeWidth={5} />
        <path d={S.runner} stroke={GOLD_HI} strokeWidth={1.6} transform="translate(0 -1.2)" />
        <path d={S.rail} stroke={GOLD} strokeWidth={5} />
      </g>
      {santa}
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={S.body} strokeWidth={w(2.4)} />
        <path d={S.sack} strokeWidth={w(2)} />
        <path d="M58 30 C64 36 66 44 64 52 M72 26 C76 34 78 44 76 54" strokeWidth={w(1.2)} />
      </g>
      <path d={S.trim} fill="none" stroke={GOLD_HI} strokeWidth={w(2.2)} strokeLinecap="round" />
      <path d={S.trim} fill="none" stroke={GOLD_LO} strokeWidth={w(0.9)} strokeLinecap="round" transform="translate(0 2)" />
      <g fill="none" stroke={INK} strokeWidth={w(1.4)}>
        <circle cx={44} cy={72} r={0.1} />
      </g>
      <path d="M52 30 l4 -8 l4 8 Z" fill={SPRUCE} stroke={INK} strokeWidth={w(1.4)} strokeLinejoin="round" />
    </g>
  );
}

function SleighImpl({ variant = 'rod', size = 120, shadow, flip = false, animate = true, className, style, title }: SleighProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const uid = useSvgId('np-sleigh-');
  const rod = variant === 'rod';
  const vb = rod ? [0, -60, 250, 200] : [0, -14, 470, 170];
  const ppu = size / vb[3];
  const k = inkScale(ppu);
  const hatch = `${uid}h`;
  const motionOn = useMotionGate(rootRef, animate);
  const showShadow = shadow ?? !rod;
  const inv = `scale(${(1 / ppu).toFixed(4)})`;

  const santaHead = (
    <g transform={`translate(98 -6) ${inv}`} className={motionOn ? 'np-santa-nod' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
      <SantaHead expression={rod ? 'warm' : 'hoho'} size={64 * ppu} />
    </g>
  );
  const coat = (
    <g>
      <path d="M92 60 C94 48 104 44 118 44 C132 44 142 48 144 60 Z" fill={INK} opacity={0} />
      <path d="M90 62 C92 46 104 40 118 40 C132 40 144 46 146 62 Z" fill={RED} stroke={INK} strokeWidth={2.2 * k} strokeLinejoin="round" />
      <path d="M92 52 C104 58 134 58 146 52" fill="none" stroke={SNOW} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  const santa = (
    <>
      {coat}
      {santaHead}
    </>
  );
  const sleigh = <SleighArt k={k} misreg={misregTransform(size, k)} hatch={hatch} rock={motionOn} santa={santa} />;

  return (
    <svg
      ref={rootRef}
      className={cx('np-char', 'np-sleigh', className)}
      viewBox={vb.join(' ')}
      width={(size * vb[2]) / vb[3]}
      height={size}
      overflow="visible"
      focusable="false"
      data-motion={motionOn ? 'on' : 'off'}
      style={{ ...style, transform: flip ? `scaleX(-1) ${style?.transform ?? ''}`.trim() : style?.transform }}
      {...(title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const })}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <Hatch id={hatch} pitch={3.2 * k} width={0.9 * k} angle={38} />
      </defs>
      {rod ? (
        <>
          {/* the visible gold rod: a stage rod rising from behind Santa to above the frame */}
          <g fill="none" strokeLinecap="round">
            <path d="M150 56 L222 -66" stroke={INK} strokeWidth={5 + 2 * k} />
            <path d="M150 56 L222 -66" stroke={GOLD} strokeWidth={4} />
            <path d="M150 56 L222 -66" stroke={GOLD_HI} strokeWidth={1.2} transform="translate(-1 0)" />
            <circle cx={150} cy={56} r={4.5} fill={GOLD} stroke={INK} strokeWidth={1.8 * k} />
          </g>
          {sleigh}
        </>
      ) : (
        <>
          {showShadow ? <ellipse cx={235} cy={156} rx={200} ry={7} fill={UMBER} opacity={0.06} /> : null}
          <g>{sleigh}</g>
          {/* reins from the sleigh rail to Rudolph's harness */}
          <path d="M198 72 C250 66 300 80 345 94" fill="none" stroke={INK} strokeWidth={4 + 2 * k} strokeLinecap="round" />
          <path d="M198 72 C250 66 300 80 345 94" fill="none" stroke={WALNUT} strokeWidth={2.6} strokeLinecap="round" />
          <g transform={`translate(280 -8) ${inv}`}>
            <RudolphBody size={150 * ppu} />
          </g>
        </>
      )}
    </svg>
  );
}

/** The sleigh: 'rod' puppet with a visible gold rod, or the 'flyby' ink sleigh led by Rudolph. */
export const Sleigh = memo(SleighImpl);
