import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { Icon } from '../../art/Icon';
import { annularSector, gearPath, mulberry32, polar } from '../../art/geometry';
import { CHIMNEY_COPY as C } from './copy';
import type { SackMode, SantaFace } from './sim';

/*
 * Cabinet-face HUD for THE CHIMNEY DROP (spec 8.3): a 4-wheel score odometer, a brass timer dial,
 * three candles, an enamel target plate, Santa's porthole with his scroll, the SACK SENSITIVITY
 * dial. Every piece is presentational: values in, no engine, no game state of its own.
 */

const INK = '#2B1B12';
const GOLD = '#B98A3E';
const GOLDHI = '#DDBA72';
const GOLDLO = '#7C5A24';
const UMBER = '#3B2618';
const SNOW = '#FBF6EA';
const RED = '#B23A30';

/* ---------------------------------------------------------------- odometer */

const DIGITS = '01234567890123456789'.split('');

function Wheel({ digit, snap }: { digit: number; snap: boolean }) {
  const [pos, setPos] = useState(digit);
  const [anim, setAnim] = useState(false);
  const prev = useRef(digit);
  useEffect(() => {
    const from = prev.current;
    prev.current = digit;
    if (from === digit) return;
    if (snap) {
      setAnim(false);
      setPos(digit);
      return;
    }
    setAnim(true);
    setPos(digit >= from ? digit : digit + 10);
  }, [digit, snap]);
  return (
    <span className="chim-odo__wheel">
      <span
        className="chim-odo__strip"
        data-anim={anim ? '' : undefined}
        style={{ transform: `translateY(${-pos * 5}%)` }}
        onTransitionEnd={() => {
          if (pos >= 10) {
            setAnim(false);
            setPos(pos - 10);
          }
        }}
      >
        {DIGITS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </span>
    </span>
  );
}

export interface ScoreOdometerProps {
  value: number;
  /** Wheels roll forward; set true to jump without rolling (new round, reduced motion). */
  snap?: boolean;
  label?: string;
  /** Proof-correction slip shown beside the wheels (see ProofLabel). */
  children?: ReactNode;
}

/** Four snow wheels with cocoa Franklin 700 tabular digits in a brass bezel. */
export function ScoreOdometer({ value, snap = false, label = C.hud.score, children }: ScoreOdometerProps) {
  const v = Math.max(0, Math.min(9999, Math.round(value)));
  const digits = [Math.floor(v / 1000) % 10, Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10];
  return (
    <div className="chim-odo">
      <span className="chim-face-label">{label}</span>
      <div className="chim-odo__bezel" role="img" aria-label={`Score ${v}`}>
        {digits.map((d, i) => (
          <Wheel key={i} digit={d} snap={snap} />
        ))}
      </div>
      {children}
    </div>
  );
}

/* --------------------------------------------------------------- proof slip */

export interface ProofLabelProps {
  /** The red-pencil rewrite, e.g. "+10 (barely)". */
  rewrite: string;
  /** Tinsel's commentary line. */
  line: string;
  /** The printed value that gets struck. */
  struck?: string;
}

/** A proof-corrected label: "+10" struck through in red pencil and rewritten above, plus a remark. */
export function ProofLabel({ rewrite, line, struck = '+10' }: ProofLabelProps) {
  return (
    <div className="chim-proof" role="status">
      <span className="chim-proof__ins hand">{rewrite}</span>
      <span className="chim-proof__old">
        {struck}
        <svg className="chim-proof__strike" viewBox="0 0 40 12" preserveAspectRatio="none" aria-hidden="true">
          <path d="M1 8 C 12 5, 26 7, 39 3" fill="none" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <svg className="chim-proof__caret" viewBox="0 0 12 9" aria-hidden="true">
          <path d="M1 8 L6 1.5 L11 8" fill="none" stroke={RED} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="chim-proof__line hand">{line}</span>
    </div>
  );
}

/* --------------------------------------------------------------- timer dial */

const TICKS = Array.from({ length: 30 }, (_, i) => {
  const major = i % 5 === 0;
  const a = polar(50, 50, 39.5, i * 12);
  const b = polar(50, 50, major ? 32.5 : 35.5, i * 12);
  return { a, b, major };
});

export interface TimerDialProps {
  /** Seconds left, for the accessible name and the static needle position. */
  secondsLeft: number;
  total?: number;
  /** The game loop writes the needle transform here every frame (rotate(deg) about the dial centre). */
  needleRef?: Ref<SVGGElement>;
  size?: number;
  label?: string;
}

/** A brass kitchen-timer dial; the red needle sweeps once round in 30 s. */
export function TimerDial({ secondsLeft, total = 30, needleRef, size = 76, label = C.hud.time }: TimerDialProps) {
  const deg = ((total - secondsLeft) / total) * 360;
  return (
    <div className="chim-timer">
      <span className="chim-face-label">{label}</span>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${secondsLeft} seconds left`}>
        <circle cx="50" cy="50" r="47" fill={GOLD} stroke={INK} strokeWidth="2.2" />
        <path d="M 16.77 16.77 A 47 47 0 0 1 83.23 16.77 A 43 43 0 0 0 16.77 16.77 Z" fill={GOLDHI} />
        <path d="M 83.23 83.23 A 47 47 0 0 1 16.77 83.23 A 43 43 0 0 0 83.23 83.23 Z" fill={GOLDLO} />
        <circle cx="50" cy="50" r="41" fill={SNOW} stroke={INK} strokeWidth="1.8" />
        <path d={annularSector(50, 50, 39.5, 31.5, 300, 360)} fill={RED} opacity="0.85" />
        <g stroke={INK} strokeLinecap="round">
          {TICKS.map((t, i) => (
            <line key={i} x1={t.a.x} y1={t.a.y} x2={t.b.x} y2={t.b.y} strokeWidth={t.major ? 2 : 1} />
          ))}
        </g>
        <g ref={needleRef} className="chim-timer__needle" style={{ transform: `rotate(${deg}deg)` }}>
          <path d="M50 15 L53 50 L50 57 L47 50 Z" fill={RED} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="50" cy="61" r="3.6" fill={RED} stroke={INK} strokeWidth="1.2" />
        </g>
        <circle cx="50" cy="50" r="5.4" fill={GOLD} stroke={INK} strokeWidth="1.4" />
        <circle cx="48.6" cy="48.6" r="1.6" fill={SNOW} />
        <path d="M 22 40 A 30 30 0 0 1 40 21 A 34 34 0 0 0 25 43 Z" fill={SNOW} opacity="0.55" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ candles */

export interface CandleRowProps {
  lives: number;
  max?: number;
  size?: number;
  label?: string;
}

/** Lives as candles on brass saucers: i-life lit, snuffed to i-life-out. */
export function CandleRow({ lives, max = 3, size = 30, label = C.hud.candles }: CandleRowProps) {
  return (
    <div className="chim-candles">
      <span className="chim-face-label">{label}</span>
      <div className="chim-candles__row" role="img" aria-label={`${lives} of ${max} candles lit`}>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className="chim-candle" data-out={i >= lives ? '' : undefined}>
            <Icon name={i < lives ? 'life' : 'life-out'} size={size} />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- target plate */

export interface TargetPlateProps {
  target: number;
  /** The printed target before mercy (150). When target is lower, the plate is proof-corrected. */
  printed?: number;
  label?: string;
}

/** Snow enamel plate with the target in Ultra; mercy strikes it in red pencil and writes the new one. */
export function TargetPlate({ target, printed = 150, label = C.hud.target }: TargetPlateProps) {
  const lowered = target < printed;
  return (
    <div className="chim-target">
      <span className="chim-face-label">{label}</span>
      <div
        className="chim-enamel chim-target__plate"
        role="img"
        aria-label={lowered ? `Target ${target}, lowered from ${printed}` : `Target ${target}`}
      >
        <span className="chim-target__num">{printed}</span>
        {lowered ? (
          <>
            <svg className="chim-target__strike" viewBox="0 0 60 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 14 C 18 10, 38 11, 58 5" fill="none" stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <span className="chim-target__new hand">{target}</span>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Santa, porthole */

const RIVETS = Array.from({ length: 8 }, (_, i) => polar(60, 60, 51.5, i * 45 + 22.5));

/**
 * Fallback porthole bust of Santa from the model sheet (spec 5.4), used until the characters
 * wave's SantaBust is passed in through SantaPorthole's `bust` prop.
 */
export function SantaPortholeFallback({ face = 'weary' }: { face?: SantaFace }) {
  const brows: Record<SantaFace, [string, string]> = {
    weary: ['M56 64 Q66 60 76 64', 'M84 64 Q94 60 104 64'],
    hoho: ['M56 60 Q66 54 76 60', 'M84 60 Q94 54 104 60'],
    stern: ['M56 62 L76 68', 'M104 62 L84 68'],
    surprised: ['M56 58 Q66 52 76 58', 'M84 58 Q94 52 104 58'],
  };
  const [b1, b2] = brows[face];
  return (
    <svg viewBox="8 14 150 150" width="100%" height="100%" aria-hidden="true" focusable="false">
      {/* Suit shoulders. */}
      <path d="M14 168 C 18 132, 46 120, 80 120 C 114 120, 142 132, 146 168 Z" fill="#B23A30" stroke={INK} strokeWidth="2.4" />
      <path d="M112 126 C 132 136, 142 150, 146 168 L 120 168 C 122 150, 118 138, 112 126 Z" fill="#6B1E2B" />
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 64 C40 30 70 14 100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C130 66 128 64 124 62 Z" fill="#B23A30" />
        <path d="M100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C128 52 118 36 100 20 Z" fill="#6B1E2B" stroke="none" />
        <path d="M100 20 C122 24 136 40 138 58 C146 54 154 64 152 80 L132 70 C128 52 118 36 100 20 Z" fill="url(#np-hatch-ink)" opacity="0.35" stroke="none" />
        <ellipse cx="80" cy="80" rx="31" ry="27" fill="#EDBFA0" strokeWidth="2.2" />
        <path d="M108 70 C112 84 110 98 100 104 L110 80 Z" fill="#D9A07F" stroke="none" />
        <ellipse cx="62" cy="90" rx="8" ry="5" fill="#D9826B" stroke="none" />
        <ellipse cx="98" cy="90" rx="8" ry="5" fill="#D9826B" stroke="none" />
        <path d="M38 58 C60 50 100 50 124 58 L124 72 C100 64 60 64 38 72 Z" fill={SNOW} strokeWidth="2" />
        <circle cx="150" cy="84" r="9" fill={SNOW} strokeWidth="2" />
        <path d="M44 84 C40 116 54 146 80 156 C106 146 120 116 116 84 C110 98 98 104 80 104 C62 104 50 98 44 84 Z" fill={SNOW} strokeWidth="2.2" />
        <path d="M116 84 C120 116 106 146 80 156 C96 140 106 118 106 96 Z" fill="url(#np-hatch-ice)" stroke="none" />
        <path d="M52 120 q6 8 4 16 M66 128 q4 10 2 18 M94 128 q-4 10 -2 18 M108 120 q-6 8 -4 16" strokeWidth="1.2" />
        {face === 'hoho' ? <path d="M70 106 Q80 120 90 106 Z" fill="#4A1520" strokeWidth="1.8" /> : null}
        {face === 'surprised' ? <ellipse cx="80" cy="109" rx="3.4" ry="4.4" fill="#4A1520" strokeWidth="1.6" /> : null}
        {face === 'weary' ? <path d="M72 107 Q80 103 88 107" strokeWidth="1.8" /> : null}
        {face === 'stern' ? <path d="M72 107 L88 107" strokeWidth="1.8" /> : null}
        <path d="M80 98 C70 90 56 92 48 102 C60 104 70 104 80 100 Z M80 98 C90 90 104 92 112 102 C100 104 90 104 80 100 Z" fill={SNOW} strokeWidth="1.8" />
        <circle cx="80" cy="91" r="7.5" fill="#D9826B" strokeWidth="1.8" />
        <path d="M76 88 q2 -2 4 -1" stroke={SNOW} strokeWidth="1.6" />
        {face === 'hoho' ? (
          <path d="M62 76 Q68 70 74 76 M86 76 Q92 70 98 76" strokeWidth="2" />
        ) : face === 'surprised' ? (
          <>
            <circle cx="68" cy="77" r="4" fill={SNOW} strokeWidth="1.4" />
            <circle cx="92" cy="77" r="4" fill={SNOW} strokeWidth="1.4" />
            <circle cx="68" cy="77" r="1.6" fill={INK} stroke="none" />
            <circle cx="92" cy="77" r="1.6" fill={INK} stroke="none" />
          </>
        ) : (
          <>
            <path d="M62 75 L74 75 M86 75 L98 75" strokeWidth="1.8" />
            <circle cx="68" cy="78" r="2.4" fill={INK} stroke="none" />
            <circle cx="92" cy="78" r="2.4" fill={INK} stroke="none" />
          </>
        )}
        <g stroke="#7C5A24" strokeWidth="1.8">
          <circle cx="68" cy="77" r="8" />
          <circle cx="92" cy="77" r="8" />
          <path d="M76 77 L84 77" />
        </g>
        <path d={b1} stroke={SNOW} strokeWidth="5" />
        <path d={b2} stroke={SNOW} strokeWidth="5" />
        <path d={b1} strokeWidth="1" />
        <path d={b2} strokeWidth="1" />
      </g>
    </svg>
  );
}

export interface SantaPortholeProps {
  /** Santa's current remark on the scroll, or null to roll it up. */
  line: string | null;
  /** Changes on every new remark so the scroll unrolls again. */
  lineKey?: number;
  face?: SantaFace;
  /** The bust to show behind the glass (pass the characters wave's SantaBust). Defaults to the bundled fallback. */
  bust?: ReactNode;
  size?: number;
}

/** A riveted brass porthole with Santa behind Frost glass, and an aged scroll of Fell italic remarks. */
export function SantaPorthole({ line, lineKey = 0, face = 'weary', bust, size = 104 }: SantaPortholeProps) {
  return (
    <div className="chim-santa" style={{ width: size }}>
      <div className="chim-port" style={{ width: size, height: size }}>
        <div className="chim-port__inside">{bust ?? <SantaPortholeFallback face={face} />}</div>
        <svg className="chim-port__ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="44" fill="#A8C8D6" opacity="0.2" />
          <path d="M 34 30 A 40 40 0 0 1 62 21 A 44 44 0 0 0 30 36 Z" fill={SNOW} opacity="0.55" />
          <path
            d="M 2 60 A 58 58 0 1 0 118 60 A 58 58 0 1 0 2 60 Z M 16 60 A 44 44 0 1 1 104 60 A 44 44 0 1 1 16 60 Z"
            fill={GOLD}
            fillRule="evenodd"
          />
          <path d="M 18.99 18.99 A 58 58 0 0 1 101.01 18.99 L 91.11 28.89 A 44 44 0 0 0 28.89 28.89 Z" fill={GOLDHI} />
          <path d="M 101.01 101.01 A 58 58 0 0 1 18.99 101.01 L 28.89 91.11 A 44 44 0 0 0 91.11 91.11 Z" fill={GOLDLO} />
          <circle cx="60" cy="60" r="58" fill="none" stroke={INK} strokeWidth="2.4" />
          <circle cx="60" cy="60" r="44" fill="none" stroke={INK} strokeWidth="2.4" />
          {RIVETS.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="3.2" fill={GOLDHI} stroke={INK} strokeWidth="1.2" />
              <circle cx={p.x - 0.8} cy={p.y - 0.8} r="0.9" fill={SNOW} />
            </g>
          ))}
        </svg>
      </div>
      <div className="chim-scroll" data-open={line ? '' : undefined} aria-live="polite">
        {line ? (
          <div key={lineKey} className="chim-scroll__paper">
            <p className="chim-scroll__text">{line}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- sensitivity dial */

const DIAL_W = 236;
const DIAL_H = 134;
const KNOB = { x: 58, y: 86 };
const STATIONS: Array<{ mode: SackMode; y: number }> = [
  { mode: 'steady', y: 52 },
  { mode: 'sluggish', y: 74 },
  { mode: 'buttery', y: 96 },
  { mode: 'backwards', y: 118 },
];
const LABEL_X = 108;
const STATION_DEG = STATIONS.map((s) => (Math.atan2(LABEL_X - 6 - KNOB.x, -(s.y - 5 - KNOB.y)) * 180) / Math.PI);
const KNURL = gearPath(KNOB.x, KNOB.y, 30, 24.5, 27.5, 0.5);
const SCREWS = (() => {
  const rnd = mulberry32(4207);
  return [
    [10, 10],
    [DIAL_W - 10, 10],
    [10, DIAL_H - 10],
    [DIAL_W - 10, DIAL_H - 10],
  ].map(([x, y]) => ({ x, y, a: rnd() * 180 }));
})();

export interface SensitivityDialProps {
  mode: SackMode;
  /** True during the 1 s announcement before BACKWARDS: the lamp blinks before the knob turns. */
  announce?: boolean;
  /** Rendered width in px (keep 236 so the engraved labels stay at 14 px). */
  width?: number;
}

/**
 * The SACK SENSITIVITY brass selector: four engraved stations, a knurled knob that snaps between
 * them, and a red lamp that blinks while the sack is misbehaving (steady under reduced motion).
 */
export function SensitivityDial({ mode, announce = false, width = DIAL_W }: SensitivityDialProps) {
  const idx = Math.max(0, STATIONS.findIndex((s) => s.mode === mode));
  const lit = mode !== 'steady' || announce;
  const names: Record<SackMode, string> = { steady: C.dial.steady, sluggish: C.dial.sluggish, buttery: C.dial.buttery, backwards: C.dial.backwards };
  // Measure the engraved labels once the face has loaded, so the lit lozenge fits its word.
  const measure = useRef<SVGGElement>(null);
  const [widths, setWidths] = useState<number[]>([]);
  useLayoutEffect(() => {
    const g = measure.current;
    if (!g) return;
    const read = () => {
      const w = Array.from(g.querySelectorAll('text')).map((t) => t.getComputedTextLength());
      setWidths((old) => (old.length === w.length && old.every((v, i) => Math.abs(v - w[i]) < 0.5) ? old : w));
    };
    read();
    let live = true;
    void document.fonts?.ready.then(() => {
      if (live) read();
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="chim-dial" data-mode={mode} data-lit={lit ? '' : undefined}>
      <svg
        viewBox={`0 0 ${DIAL_W} ${DIAL_H}`}
        width={width}
        height={(width / DIAL_W) * DIAL_H}
        role="img"
        aria-label={`Sack sensitivity: ${names[mode].toLowerCase()}${announce ? ', about to change' : ''}`}
      >
        <rect x="1.5" y="1.5" width={DIAL_W - 3} height={DIAL_H - 3} rx="3" fill={GOLD} stroke={INK} strokeWidth="2" />
        <path d={`M4.5 ${DIAL_H - 6} V4.5 H${DIAL_W - 6}`} fill="none" stroke={GOLDHI} strokeWidth="2.2" strokeLinecap="round" />
        <path d={`M6 ${DIAL_H - 4.5} H${DIAL_W - 4.5} V6`} fill="none" stroke={GOLDLO} strokeWidth="2.2" strokeLinecap="round" />
        {SCREWS.map((s, i) => {
          const a = (s.a * Math.PI) / 180;
          return (
            <g key={i}>
              <circle cx={s.x} cy={s.y} r="3.6" fill={GOLD} stroke={INK} strokeWidth="1.1" />
              <path d={`M${s.x - Math.cos(a) * 2.6} ${s.y - Math.sin(a) * 2.6} L${s.x + Math.cos(a) * 2.6} ${s.y + Math.sin(a) * 2.6}`} stroke={INK} strokeWidth="1" />
            </g>
          );
        })}
        <g className="chim-engrave" fontFamily="var(--font-fell-sc)" fontSize="15" letterSpacing="0.6">
          <text x={DIAL_W / 2 - 8} y="26.5" textAnchor="middle" fill={GOLDHI}>
            {C.dial.title}
          </text>
          <text x={DIAL_W / 2 - 8} y="25.5" textAnchor="middle" fill={UMBER}>
            {C.dial.title}
          </text>
        </g>
        {/* The lamp: red enamel with stepped glow rings when lit. */}
        <g className={`chim-lamp${lit ? ' chim-lamp--on' : ''}`}>
          <g className="chim-lamp__glow">
            <circle cx={DIAL_W - 30} cy="22" r="15" fill={RED} opacity="0.1" />
            <circle cx={DIAL_W - 30} cy="22" r="11.5" fill={RED} opacity="0.16" />
          </g>
          <circle cx={DIAL_W - 30} cy="22" r="8.6" fill={GOLD} stroke={INK} strokeWidth="1.4" />
          <circle className="chim-lamp__glass" cx={DIAL_W - 30} cy="22" r="5.6" stroke={INK} strokeWidth="1.2" />
          <circle cx={DIAL_W - 31.8} cy="20.2" r="1.4" fill={SNOW} opacity="0.75" />
        </g>
        {/* Stations: engraved ticks, dotted leaders and labels. */}
        <g stroke={UMBER} strokeLinecap="round">
          {STATION_DEG.map((deg, i) => {
            const a = polar(KNOB.x, KNOB.y, 31, deg);
            const b = polar(KNOB.x, KNOB.y, 37, deg);
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth="2.2" />
                <line x1={b.x + 2} y1={b.y} x2={LABEL_X - 6} y2={STATIONS[i].y - 5} strokeWidth="1.1" strokeDasharray="1.2 2.6" />
              </g>
            );
          })}
        </g>
        <g fontFamily="var(--font-fell-sc)" fontSize="15" letterSpacing="0.4">
          {STATIONS.map((s, i) => {
            const active = i === idx;
            return active ? (
              <g key={s.mode}>
                <rect x={LABEL_X - 4} y={s.y - 15} width={(widths[i] || names[s.mode].length * 8.6) + 12} height="20" rx="3" fill={INK} />
                <text x={LABEL_X + 2} y={s.y} fill={GOLDHI}>
                  {names[s.mode]}
                </text>
              </g>
            ) : (
              <g key={s.mode}>
                <text x={LABEL_X + 2} y={s.y + 1} fill={GOLDHI}>
                  {names[s.mode]}
                </text>
                <text x={LABEL_X + 2} y={s.y} fill={UMBER}>
                  {names[s.mode]}
                </text>
              </g>
            );
          })}
        </g>
        <g ref={measure} visibility="hidden" fontFamily="var(--font-fell-sc)" fontSize="15" letterSpacing="0.4" aria-hidden="true">
          {STATIONS.map((s) => (
            <text key={s.mode} x="0" y="-20">
              {names[s.mode]}
            </text>
          ))}
        </g>
        {/* Knurled brass knob with a pointer; it snaps between stations. */}
        <circle cx={KNOB.x + 1.5} cy={KNOB.y + 2.5} r="28" fill={INK} opacity="0.18" />
        <g className="chim-dial__knob" style={{ transform: `rotate(${STATION_DEG[idx]}deg)`, transformOrigin: `${KNOB.x}px ${KNOB.y}px` }}>
          <path d={KNURL} fill={GOLD} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx={KNOB.x} cy={KNOB.y} r="20.5" fill={GOLD} stroke={INK} strokeWidth="1.6" />
          <path d={`M ${KNOB.x - 14} ${KNOB.y - 9} A 17 17 0 0 1 ${KNOB.x + 6} ${KNOB.y - 16} A 20 20 0 0 0 ${KNOB.x - 16} ${KNOB.y - 3} Z`} fill={GOLDHI} />
          <path d={`M ${KNOB.x + 14} ${KNOB.y + 9} A 17 17 0 0 1 ${KNOB.x - 6} ${KNOB.y + 16} A 20 20 0 0 0 ${KNOB.x + 16} ${KNOB.y + 3} Z`} fill={GOLDLO} />
          <path d={`M ${KNOB.x - 3} ${KNOB.y} L ${KNOB.x} ${KNOB.y - 21} L ${KNOB.x + 3} ${KNOB.y} Z`} fill={INK} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx={KNOB.x} cy={KNOB.y - 17} r="1.8" fill={SNOW} />
          <circle cx={KNOB.x} cy={KNOB.y} r="5" fill={GOLDHI} stroke={INK} strokeWidth="1.3" />
        </g>
      </svg>
    </div>
  );
}
