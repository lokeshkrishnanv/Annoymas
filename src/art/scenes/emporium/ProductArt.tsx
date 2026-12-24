import type { CSSProperties } from 'react';
import type { ProductArtId } from '../../../data/copy/products';
import { useSvgId } from '../../svgId';
import {
  AGED,
  BRICK,
  BURGUNDY,
  FOREST,
  GOLD,
  GOLD_HI,
  GOLD_LO,
  ICE,
  INK,
  KRAFT,
  LINE,
  MISREG,
  PINE,
  RED,
  SADDLE,
  SNOW,
  UMBER,
  WALNUT,
} from './palette';

/*
 * The seven products of Tinsel and Sons Toy Emporium (spec 8.4), drawn in Press inks:
 * flat spot fills on a misregistered plate, cocoa line work, light from the top-left,
 * one snow glint per object, and a cocoa 18% contact ellipse under everything that stands.
 * Each drawing renders 1:1 at its viewBox size on desktop and scales down on phones.
 */

export interface ArtProps {
  className?: string;
  style?: CSSProperties;
}

/** viewBox size of each drawing, where its price tag is tied (viewBox units), and how it sits on the shelf. */
export const PRODUCT_ART_BOX: Record<ProductArtId, { w: number; h: number; tie: { x: number; y: number }; hangs?: boolean }> = {
  'patience-jar': { w: 140, h: 190, tie: { x: 92, y: 50 } },
  'left-sock': { w: 124, h: 212, tie: { x: 72, y: 12 }, hangs: true },
  'wifi-booster': { w: 180, h: 176, tie: { x: 148, y: 42 } },
  'self-wrap': { w: 180, h: 176, tie: { x: 116, y: 62 } },
  'spirit-bottle': { w: 116, h: 214, tie: { x: 70, y: 62 } },
  'peace-clock': { w: 156, h: 176, tie: { x: 136, y: 18 } },
  'invisible-tree': { w: 210, h: 236, tie: { x: 182, y: 162 } },
};

const fell = { fontFamily: 'var(--font-fell)' } as const;
const fellSc = { fontFamily: 'var(--font-fell-sc)' } as const;
const ultra = { fontFamily: 'var(--font-wood)' } as const;
const hand = { fontFamily: 'var(--font-hand)', fontWeight: 600 } as const;

function Contact({ cx, cy, rx }: { cx: number; cy: number; rx: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.11} fill={INK} opacity={0.18} />;
}

/* ------------------------------------------------------------------ Premium Christmas Patience */

export function PatienceJar({ className, style }: ArtProps) {
  const clip = useSvgId('jar');
  const body =
    'M50 44 V54 C50 61 24 63 22 78 V164 C22 172 28 178 36 178 H104 C112 178 118 172 118 164 V78 C116 63 90 61 90 54 V44 Z';
  const cloud =
    'M44 112 C36 112 35 100 44 98 C43 88 55 84 61 90 C64 80 80 79 83 89 C92 86 100 94 96 102 C103 104 102 112 95 112 Z';
  return (
    <svg viewBox="0 0 140 190" className={className} style={style} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={body} />
        </clipPath>
      </defs>
      <Contact cx={70} cy={181} rx={50} />
      <g transform={MISREG}>
        <path d={body} fill={ICE} opacity={0.34} />
        <g clipPath={`url(#${clip})`}>
          <rect x="97" y="58" width="26" height="124" fill={ICE} opacity={0.5} />
          <rect x="97" y="58" width="26" height="124" fill="url(#np-hatch-ice)" />
        </g>
        <path d={cloud} fill={SNOW} />
        <path d="M44 112 C40 112 38 108 39 105 C50 109 88 109 100 105 C101 109 99 112 95 112 Z" fill={ICE} opacity={0.75} />
        <g transform="rotate(-2 70 154)">
          <rect x="34" y="136" width="72" height="34" fill={KRAFT} />
          <rect x="34" y="162" width="72" height="8" fill={SADDLE} opacity={0.5} />
        </g>
        <rect x="36" y="34" width="68" height="12" rx="3" fill={GOLD_LO} />
        <rect x="40" y="16" width="60" height="22" rx="4" fill={GOLD} />
        <rect x="44" y="19" width="24" height="5" rx="2.5" fill={GOLD_HI} />
        <rect x="86" y="20" width="10" height="15" rx="3" fill={GOLD_LO} />
        <circle cx="70" cy="11" r="7" fill={GOLD} />
        <circle cx="68" cy="9" r="2.4" fill={GOLD_HI} />
      </g>
      <path d="M32 84 C28 104 28 132 32 152 C37 132 37 104 32 84 Z" fill={SNOW} opacity={0.62} />
      <g {...LINE}>
        <path d={body} strokeWidth={3} />
        <path d="M50 54 H90" strokeWidth={1.5} />
        <rect x="36" y="34" width="68" height="12" rx="3" strokeWidth={2.2} />
        <rect x="40" y="16" width="60" height="22" rx="4" strokeWidth={2.4} />
        <circle cx="70" cy="11" r="7" strokeWidth={2.2} />
        <path d={cloud} strokeWidth={2} />
        <path d="M56 101 q3.6 3 7.2 0 M76 101 q3.6 3 7.2 0" strokeWidth={1.7} />
        <path d="M66 108 q4 2.6 8 0" strokeWidth={1.5} />
        <g transform="rotate(-2 70 154)">
          <rect x="34" y="136" width="72" height="34" strokeWidth={1.5} />
        </g>
      </g>
      <g fill={SNOW} stroke={INK} strokeWidth={1}>
        <circle cx="54" cy="123" r="2.4" />
        <circle cx="70" cy="129" r="2.4" />
        <circle cx="86" cy="121" r="2.4" />
      </g>
      <g transform="rotate(-2 70 154)">
        <text x="70" y="153" textAnchor="middle" style={fellSc} fontSize="15" fill={INK}>
          Patience
        </text>
        <text x="70" y="165.5" textAnchor="middle" style={{ ...fell, fontStyle: 'italic' }} fontSize="9.5" fill={UMBER}>
          premium, one jar
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ Santa's Left Sock */

export function LeftSock({ className, style }: ArtProps) {
  const leg = 'M26 76 H88 V136 C88 148 98 152 110 156 C124 161 122 198 100 198 H52 C35 198 26 187 26 172 Z';
  return (
    <svg viewBox="0 0 124 212" className={className} style={style} aria-hidden="true" focusable="false">
      <path d={leg} transform="translate(6 5)" fill={INK} opacity={0.1} />
      <g transform={MISREG}>
        <rect x="46" y="4" width="26" height="14" rx="3" fill={GOLD} />
        <path d={leg} fill={RED} />
        <rect x="31" y="80" width="7" height="90" rx="3.5" fill={BRICK} />
        <path d="M78 78 H88 V136 C88 146 92 150 98 153 L94 162 C82 156 78 148 78 136 Z" fill={BURGUNDY} opacity={0.85} />
        <path d="M40 190 C60 196 90 196 108 192 C104 197 101 198 100 198 H52 C46 198 42 196 40 190 Z" fill={BURGUNDY} />
        <rect x="26" y="96" width="62" height="9" fill={SNOW} />
        <rect x="26" y="116" width="62" height="9" fill={SNOW} />
        <rect x="78" y="96" width="10" height="9" fill={ICE} opacity={0.7} />
        <rect x="78" y="116" width="10" height="9" fill={ICE} opacity={0.7} />
        <path d="M104 157 C122 162 124 196 101 198 H96 C108 190 110 168 104 157 Z" fill={SNOW} />
        <path d="M26 168 C26 186 36 198 52 198 H57 C46 190 38 180 36 166 Z" fill={SNOW} />
        <path d="M26 168 C26 186 36 198 52 198 H57 C46 190 38 180 36 166 Z" fill="url(#np-hatch-ice)" />
        <rect x="20" y="44" width="74" height="32" rx="7" fill={SNOW} />
        <rect x="20" y="44" width="74" height="32" rx="7" fill="url(#np-fur)" />
        <path d="M78 46 H87 C91 46 94 49 94 53 V67 C94 71 91 74 87 74 H78 Z" fill="url(#np-hatch-ice)" />
        <g transform="rotate(8 102 90)">
          <path d="M95 78 H109 L112 81 V102 H92 V81 Z" fill={KRAFT} />
        </g>
      </g>
      <path d="M59 18 V30 C59 39 70 39 70 32" fill="none" stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
      <path d="M59 18 V30 C59 39 70 39 70 32" fill="none" stroke={GOLD} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M50 46 C49 30 66 26 69 35" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M50 46 C49 30 66 26 69 35" fill="none" stroke={RED} strokeWidth={2.4} strokeLinecap="round" />
      <g {...LINE}>
        <rect x="46" y="4" width="26" height="14" rx="3" strokeWidth={2} />
        <path d="M51 9 l3 3 M64 9 l3 3" strokeWidth={1.2} />
        <path d={leg} strokeWidth={3} />
        <path d="M26 96 H88 M26 105 H88 M26 116 H88 M26 125 H88" strokeWidth={1.3} />
        <path d="M104 157 C110 168 108 190 96 198" strokeWidth={1.6} />
        <path d="M36 166 C38 180 46 190 57 198" strokeWidth={1.6} />
        <rect x="20" y="44" width="74" height="32" rx="7" strokeWidth={2.4} />
        <path d="M90 62 L101 79" strokeWidth={1.3} />
        <g transform="rotate(8 102 90)">
          <path d="M95 78 H109 L112 81 V102 H92 V81 Z" strokeWidth={1.5} />
          <circle cx="102" cy="82.5" r="1.6" strokeWidth={1} />
        </g>
      </g>
      <g transform="rotate(8 102 90)">
        <text x="102" y="99" textAnchor="middle" style={ultra} fontSize="13" fill={INK}>
          L
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ Reindeer WiFi Booster */

const ANTLERS = [
  'M62 96 C58 76 46 62 34 40',
  'M49 69 C40 66 33 60 30 50',
  'M41 54 C46 46 48 38 46 28',
  'M118 96 C122 76 134 62 146 40',
  'M131 69 C140 66 147 60 150 50',
  'M139 54 C134 46 132 38 134 28',
];

export function WifiBooster({ className, style }: ArtProps) {
  const lamps = [
    { x: 52, on: true, red: false },
    { x: 74, on: true, red: false },
    { x: 96, on: true, red: true },
  ];
  return (
    <svg viewBox="0 0 180 176" className={className} style={style} aria-hidden="true" focusable="false">
      <Contact cx={90} cy={163} rx={70} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {ANTLERS.map((d) => (
          <path key={`o${d}`} d={d} stroke={INK} strokeWidth={11} />
        ))}
        {ANTLERS.map((d) => (
          <path key={`f${d}`} d={d} stroke={SADDLE} strokeWidth={6} />
        ))}
      </g>
      <g transform={MISREG}>
        <rect x="24" y="104" width="120" height="52" fill={WALNUT} />
        <path d="M24 104 L38 92 H158 L144 104 Z" fill={SADDLE} />
        <path d="M144 104 L158 92 V144 L144 156 Z" fill={UMBER} />
        <path d="M30 114 C60 110 90 118 140 112 M30 148 C70 144 100 150 140 146" stroke={UMBER} strokeWidth={1.2} fill="none" />
        {lamps.map((l) => (
          <g key={l.x}>
            <circle cx={l.x} cy="129" r="15" fill={l.red ? RED : GOLD_HI} opacity={0.08} />
            <circle cx={l.x} cy="129" r="11.5" fill={l.red ? RED : GOLD_HI} opacity={0.14} />
            <circle cx={l.x} cy="129" r="8.5" fill={l.red ? RED : GOLD_HI} opacity={0.2} />
            <circle cx={l.x} cy="129" r="5.2" fill={l.red ? RED : GOLD_HI} />
          </g>
        ))}
        <rect x="112" y="118" width="24" height="22" rx="2" fill={GOLD} />
        <rect x="114" y="120" width="9" height="3" rx="1.5" fill={GOLD_HI} />
        <rect x="30" y="156" width="14" height="5" fill={UMBER} />
        <rect x="124" y="156" width="14" height="5" fill={UMBER} />
      </g>
      <circle cx="50.5" cy="127.5" r="1.6" fill={SNOW} opacity={0.85} />
      <g {...LINE}>
        <rect x="24" y="104" width="120" height="52" strokeWidth={3} />
        <path d="M24 104 L38 92 H158 L144 104 M144 156 L158 144 V92" strokeWidth={3} />
        {lamps.map((l) => (
          <circle key={l.x} cx={l.x} cy="129" r="5.2" strokeWidth={1.8} />
        ))}
        <rect x="112" y="118" width="24" height="22" rx="2" strokeWidth={1.6} />
        <path d="M116 126 H132 M116 131 H132 M116 136 H128" strokeWidth={1} />
        <path d="M32 156 V161 H44 V156 M126 156 V161 H138 V156" strokeWidth={1.6} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ Self-Wrapping Gift */

export function SelfWrappingGift({ className, style }: ArtProps) {
  const paperFront = 'M26 84 H130 V116 L120 121 L108 114 L95 123 L81 115 L67 123 L53 115 L40 122 L26 117 Z';
  const curl = 'M130 86 C146 78 166 90 164 110 C163 122 150 126 146 116 C143 108 150 100 144 96 C140 93 135 96 130 100 Z';
  const loop = 'M88 68 C80 52 64 54 70 64 C74 70 82 70 88 68 Z';
  return (
    <svg viewBox="0 0 180 176" className={className} style={style} aria-hidden="true" focusable="false">
      <Contact cx={88} cy={164} rx={68} />
      <g transform={MISREG}>
        <rect x="26" y="112" width="104" height="50" fill={KRAFT} />
        <path d="M130 108 L149 92 V146 L130 162 Z" fill={SADDLE} />
        <path d={paperFront} fill={RED} />
        <path d="M26 84 L45 68 H149 L130 84 Z" fill={BRICK} />
        <path d="M130 84 L149 68 V98 L130 114 Z" fill={BURGUNDY} />
        <path d="M70 84 H87 V119 L81 115 L70 121 Z" fill={GOLD} />
        <path d="M70 84 L89 68 H106 L87 84 Z" fill={GOLD_HI} />
        <g transform="rotate(-4 78 139)">
          <rect x="58" y="134" width="40" height="9" fill={AGED} opacity={0.85} />
        </g>
        <path d={curl} fill={SNOW} />
        <path d={curl} fill="url(#np-hatch-ice)" />
        <path d={loop} fill={GOLD} />
      </g>
      <g {...LINE}>
        <path d="M26 84 H130 V162 H26 Z" strokeWidth={3} />
        <path d="M26 84 L45 68 H149 L130 84 M130 162 L149 146 V68" strokeWidth={3} />
        <path d="M26 117 L40 122 L53 115 L67 123 L81 115 L95 123 L108 114 L120 121 L130 116" strokeWidth={1.8} />
        <path d="M70 84 V121 M87 84 V119 M70 84 L89 68 M87 84 L106 68" strokeWidth={1.4} />
        <path d={curl} strokeWidth={2.2} />
        <path d="M146 116 C150 108 156 102 160 104" strokeWidth={1.4} />
        <path d={loop} strokeWidth={2.2} />
        <path d="M167 86 q9 6 7 18 M173 106 q4 7 -1 13 M147 60 q11 -3 16 6" strokeWidth={2} />
      </g>
      <path d="M90 68 C100 64 108 72 118 60" fill="none" stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
      <path d="M90 68 C100 64 108 72 118 60" fill="none" stroke={GOLD} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx="89" cy="68" r="4.6" fill={GOLD} stroke={INK} strokeWidth={2} />
    </svg>
  );
}

/* ------------------------------------------------------------------ Bottle of Christmas Spirit (empty) */

export function SpiritBottle({ className, style }: ArtProps) {
  const clip = useSvgId('btl');
  const bottle =
    'M46 46 V80 C46 92 22 96 22 116 V190 C22 197 27 200 34 200 H82 C89 200 94 197 94 190 V116 C94 96 70 92 70 80 V46 Z';
  return (
    <svg viewBox="0 0 116 214" className={className} style={style} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={bottle} />
        </clipPath>
      </defs>
      <Contact cx={58} cy={204} rx={44} />
      <g transform={MISREG}>
        <path d={bottle} fill={FOREST} opacity={0.36} />
        <g clipPath={`url(#${clip})`}>
          <rect x="78" y="40" width="20" height="164" fill={PINE} opacity={0.32} />
          <ellipse cx="58" cy="198" rx="34" ry="5" fill={FOREST} opacity={0.4} />
        </g>
        <rect x="43" y="42" width="30" height="8" rx="2" fill={FOREST} opacity={0.55} />
        <rect x="47" y="18" width="22" height="27" rx="3" fill={KRAFT} />
        <rect x="61" y="20" width="6" height="23" rx="2" fill={SADDLE} opacity={0.7} />
      </g>
      <path d="M32 120 C29 142 29 170 32 186 C36 168 36 142 32 120 Z" fill={SNOW} opacity={0.58} />
      <g {...LINE}>
        <path d={bottle} strokeWidth={3} />
        <rect x="43" y="42" width="30" height="8" rx="2" strokeWidth={2} />
        <rect x="47" y="18" width="22" height="27" rx="3" strokeWidth={2.2} />
        <path d="M52 26 h2 M58 32 h2 M52 38 h2 M63 27 h1" strokeWidth={1.4} />
        <g strokeWidth={0.9} opacity={0.75}>
          <path d="M86 116 L72 118 M86 116 L76 128 M86 116 L86 131" />
          <path d="M76 117.4 Q79 121 79.6 124.4 M80 123 Q83.5 124.5 86 125" />
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ One Hour of Peace (framed clock) */

export function PeaceClock({ className, style }: ArtProps) {
  const face = useSvgId('peace');
  const numerals: [string, number, number][] = [
    ['XII', 78, 57],
    ['III', 105, 86],
    ['VI', 78, 113],
    ['IX', 51, 86],
  ];
  return (
    <svg viewBox="0 0 156 176" className={className} style={style} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={face}>
          <circle cx="78" cy="82" r="38" />
        </clipPath>
      </defs>
      <Contact cx={78} cy={166} rx={58} />
      <g fill="none" strokeLinecap="round">
        <path d="M44 148 L34 164 M112 148 L122 164 M78 140 L98 166" stroke={INK} strokeWidth={7} />
        <path d="M44 148 L34 164 M112 148 L122 164 M78 140 L98 166" stroke={WALNUT} strokeWidth={3.6} />
      </g>
      <g transform={MISREG}>
        <rect x="18" y="14" width="120" height="136" fill={GOLD} />
        <path d="M18 14 H138 L130 22 H26 V142 L18 150 Z" fill={GOLD_HI} />
        <path d="M138 14 V150 H18 L26 142 H130 V22 Z" fill={GOLD_LO} />
        <rect x="30" y="26" width="96" height="112" fill={BURGUNDY} />
        <rect x="30" y="26" width="96" height="10" fill={INK} opacity={0.18} />
        <circle cx="78" cy="82" r="42" fill={GOLD} />
        <circle cx="78" cy="82" r="38" fill={SNOW} />
        <g clipPath={`url(#${face})`}>
          <path d="M120 60 C110 100 90 116 60 124 L120 130 Z" fill={AGED} />
          <path d="M120 60 C110 100 90 116 60 124 L120 130 Z" fill="url(#np-hatch-ice)" />
        </g>
      </g>
      <path d="M52 66 A32 32 0 0 1 72 52 A28 28 0 0 0 55 70 Z" fill={SNOW} opacity={0.7} />
      <g {...LINE}>
        <rect x="18" y="14" width="120" height="136" strokeWidth={3} />
        <rect x="30" y="26" width="96" height="112" strokeWidth={1.6} />
        <path d="M18 14 L30 26 M138 14 L126 26 M18 150 L30 138 M138 150 L126 138" strokeWidth={1.2} />
        <circle cx="78" cy="82" r="42" strokeWidth={2.4} />
        <circle cx="78" cy="82" r="38" strokeWidth={1.4} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          const r1 = i % 3 === 0 ? 31 : 33;
          return (
            <path
              key={i}
              d={`M${(78 + Math.sin(a) * r1).toFixed(1)} ${(82 - Math.cos(a) * r1).toFixed(1)} L${(78 + Math.sin(a) * 36).toFixed(1)} ${(82 - Math.cos(a) * 36).toFixed(1)}`}
              strokeWidth={i % 3 === 0 ? 1.6 : 1}
            />
          );
        })}
        <path d="M78 82 L90 61" strokeWidth={3} />
        <path d="M78 82 L78 52" strokeWidth={2} />
      </g>
      {numerals.map(([t, x, y]) => (
        <text key={t} x={x} y={y} textAnchor="middle" style={fell} fontSize="9" fill={INK}>
          {t}
        </text>
      ))}
      <circle cx="78" cy="82" r="3.2" fill={RED} stroke={INK} strokeWidth={1.4} />
    </svg>
  );
}

/* ------------------------------------------------------------------ Invisible Christmas Tree */

export function InvisibleTree({ className, style }: ArtProps) {
  const tree = 'M115 14 L149 68 L135 66 L165 116 L147 114 L174 158 H56 L83 114 L65 116 L95 66 L81 68 Z';
  return (
    <svg viewBox="0 0 210 236" className={className} style={style} aria-hidden="true" focusable="false">
      <Contact cx={115} cy={226} rx={76} />
      <g transform={MISREG}>
        <rect x="48" y="160" width="134" height="62" fill={KRAFT} />
        <rect x="52" y="160" width="126" height="7" fill={UMBER} />
        <rect x="48" y="160" width="12" height="62" fill={SADDLE} opacity={0.55} />
        <rect x="170" y="160" width="12" height="62" fill={SADDLE} opacity={0.75} />
        <rect x="60" y="214" width="110" height="8" fill={SADDLE} opacity={0.45} />
        <g transform="rotate(7 33 186)">
          <path d="M14 172 H48 L52 176 V200 H10 V176 Z" fill={KRAFT} />
        </g>
      </g>
      <path d={tree} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="6 5" strokeLinejoin="round" />
      <path d="M108 158 V166 M122 158 V166" stroke={INK} strokeWidth={1.5} strokeDasharray="3 3" />
      <g transform="translate(64 128) rotate(-58)">
        <circle cx="-6" cy="0" r="4" fill={GOLD} stroke={INK} strokeWidth={1.6} />
        <circle cx="-6" cy="10" r="4" fill={GOLD} stroke={INK} strokeWidth={1.6} />
        <path d="M-2 2 L14 8 M-2 8 L14 2" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      </g>
      <g {...LINE}>
        <rect x="48" y="160" width="134" height="62" strokeWidth={3} />
        <path d="M60 160 V222 M170 160 V222 M60 181 H170 M60 201 H170" strokeWidth={1.5} />
        <path d="M54 166 h1 M54 216 h1 M176 166 h1 M176 216 h1" strokeWidth={2.6} />
        <path d="M51 162 C40 166 36 170 34 175" strokeWidth={1.3} />
        <g transform="rotate(7 33 186)">
          <path d="M14 172 H48 L52 176 V200 H10 V176 Z" strokeWidth={1.5} />
          <circle cx="31" cy="176.5" r="1.6" strokeWidth={1} />
        </g>
      </g>
      <text x="115" y="196" textAnchor="middle" style={ultra} fontSize="13.5" fill={WALNUT}>
        TREE No. 0
      </text>
      <g transform="rotate(7 33 186)">
        <text x="31" y="188" textAnchor="middle" style={hand} fontSize="9.5" fill={INK}>
          (it’s
        </text>
        <text x="31" y="197" textAnchor="middle" style={hand} fontSize="9.5" fill={INK}>
          there)
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ dispatcher */

export function ProductDrawing({ art, className, style }: ArtProps & { art: ProductArtId }) {
  switch (art) {
    case 'patience-jar':
      return <PatienceJar className={className} style={style} />;
    case 'left-sock':
      return <LeftSock className={className} style={style} />;
    case 'wifi-booster':
      return <WifiBooster className={className} style={style} />;
    case 'self-wrap':
      return <SelfWrappingGift className={className} style={style} />;
    case 'spirit-bottle':
      return <SpiritBottle className={className} style={style} />;
    case 'peace-clock':
      return <PeaceClock className={className} style={style} />;
    case 'invisible-tree':
      return <InvisibleTree className={className} style={style} />;
  }
}
