import type { JSX } from 'react';
import type { ContainerKind } from '../../../data/copy/home';
import { DISPATCH_COPY } from '../../../data/copy/home';

/*
 * The seven Dispatch containers (spec 8.1 Dispatch, 5.6, 5.9). Each is a different object, drawn in
 * cocoa ink over flat spot colour, light from the top-left, with a cocoa contact shadow ellipse.
 * Every viewBox is 0 0 170 150 and stands on y = 146, so they all sit on the belt.
 */

const INK = '#2B1B12';
const L = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Contact({ cx = 85, rx = 62 }: { cx?: number; rx?: number }) {
  return <ellipse cx={cx} cy="147" rx={rx} ry="4.5" fill={INK} opacity=".18" />;
}

function Sack() {
  return (
    <g>
      <Contact rx={58} />
      {/* letters peeking out */}
      <g {...L} strokeWidth={2}>
        <g transform="rotate(-14 62 40)">
          <rect x="40" y="22" width="46" height="32" fill="#FBF6EA" />
          <path d="M40 22 L63 40 L86 22" fill="none" />
          <path d="M44 50 H58" stroke="#B23A30" strokeWidth="3" />
        </g>
        <g transform="rotate(9 100 36)">
          <rect x="80" y="18" width="44" height="30" fill="#E9D9A6" />
          <path d="M80 18 L102 34 L124 18" fill="none" />
          <circle cx="114" cy="40" r="4" fill="#6B1E2B" strokeWidth="1.4" />
        </g>
        <g transform="rotate(-3 84 44)">
          <rect x="64" y="30" width="40" height="26" fill="#FBF6EA" />
          <path d="M64 30 L84 44 L104 30" fill="none" />
          <path d="M66 32 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4" stroke="#A8C8D6" strokeWidth="2.6" />
        </g>
      </g>
      {/* sack */}
      <path d="M36 146 C14 140 10 104 22 80 C30 64 42 58 52 56 H118 C130 58 142 66 148 82 C158 108 154 140 134 146 Z" fill="#C29A6B" {...L} />
      <path d="M118 56 C130 58 142 66 148 82 C158 108 154 140 134 146 H112 C128 128 132 96 118 56 Z" fill="#7A4E33" />
      <path d="M30 96 C28 116 34 132 46 140" fill="none" stroke="#E6D6B5" strokeWidth="4" strokeLinecap="round" />
      <path d="M36 146 C14 140 10 104 22 80 C30 64 42 58 52 56 H118 C130 58 142 66 148 82 C158 108 154 140 134 146 Z" fill="none" {...L} />
      <path d="M52 56 C62 48 108 48 118 56" fill="#C29A6B" {...L} />
      {/* twine at the neck */}
      <path d="M50 64 C70 70 100 70 120 64" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M50 64 C70 70 100 70 120 64" fill="none" stroke="#C29A6B" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 64 C70 70 100 70 120 64" fill="none" stroke="#3B2618" strokeWidth="1" strokeDasharray="3 2" />
      <path d="M92 69 l-6 14 M92 69 l8 13" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
      <text x="82" y="112" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="15" fill="#5A3A28" letterSpacing="1">
        N.P. MAIL
      </text>
    </g>
  );
}

function Crate() {
  return (
    <g>
      <Contact rx={50} />
      {/* top and side (oblique) */}
      <path d="M38 22 L52 10 H140 L126 22 Z" fill="#E6D6B5" {...L} />
      <path d="M126 22 L140 10 V134 L126 146 Z" fill="#7A4E33" {...L} />
      {/* front */}
      <rect x="38" y="22" width="88" height="124" fill="#C29A6B" {...L} />
      <path d="M38 53 H126 M38 84 H126 M38 115 H126" stroke="#7A4E33" strokeWidth="1.4" />
      <rect x="38" y="22" width="9" height="124" fill="#7A4E33" stroke={INK} strokeWidth="1.8" />
      <rect x="117" y="22" width="9" height="124" fill="#7A4E33" stroke={INK} strokeWidth="1.8" />
      <path d="M47 30 L117 138" stroke="#7A4E33" strokeWidth="8" />
      <path d="M47 30 L117 138" stroke={INK} strokeWidth="1.4" strokeDasharray="0" opacity=".6" />
      <g fontFamily="var(--font-wood)" fill="#B23A30" textAnchor="middle">
        <text x="82" y="52" fontSize="13" letterSpacing=".5">
          {DISPATCH_COPY.crateStencil[0]}
        </text>
        <text x="82" y="70" fontSize="10.5" letterSpacing=".3">
          {DISPATCH_COPY.crateStencil[1]}
        </text>
      </g>
      {/* coin slot plate */}
      <rect x="66" y="92" width="32" height="20" rx="3" fill="#B98A3E" {...L} strokeWidth={2} />
      <path d="M70 96 H90" stroke="#DDBA72" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="72" y="100" width="20" height="5" rx="2.5" fill="#1C120C" />
      <circle cx="69.5" cy="102.5" r="1.4" fill="#7C5A24" />
      <circle cx="94.5" cy="102.5" r="1.4" fill="#7C5A24" />
    </g>
  );
}

/** One oblique present (spec 5.6): front base, top highlight, side shadow, ribbon bands 16% of w. */
function Present({ x, y, w, h, d, base, hi, lo, ribbon, bow = false }: { x: number; y: number; w: number; h: number; d: number; base: string; hi: string; lo: string; ribbon: string; bow?: boolean }) {
  const rb = w * 0.16;
  const top = `M${x} ${y + d * 0.5} L${x + d * 0.6} ${y} H${x + w + d * 0.6} L${x + w} ${y + d * 0.5} Z`;
  const side = `M${x + w} ${y + d * 0.5} L${x + w + d * 0.6} ${y} V${y + h} L${x + w} ${y + h + d * 0.5} Z`;
  const cx = x + w / 2;
  return (
    <g {...L}>
      <rect x={x} y={y + d * 0.5} width={w} height={h} fill={base} />
      <path d={top} fill={hi} />
      <path d={side} fill={lo} />
      <rect x={cx - rb / 2} y={y + d * 0.5} width={rb} height={h} fill={ribbon} strokeWidth={1.8} />
      <path d={`M${cx - rb / 2} ${y + d * 0.5} L${cx - rb / 2 + d * 0.6} ${y} H${cx + rb / 2 + d * 0.6} L${cx + rb / 2} ${y + d * 0.5} Z`} fill={ribbon} strokeWidth={1.6} />
      {bow ? (
        <g transform={`translate(${cx + d * 0.3} ${y + d * 0.25})`}>
          <path d="M0 0 C-14 -16 -26 -4 -16 4 C-10 8 -4 4 0 0 Z" fill={ribbon} />
          <path d="M0 0 C14 -16 26 -4 16 4 C10 8 4 4 0 0 Z" fill={ribbon} />
          <path d="M-2 2 L-9 14 M2 2 L9 14" fill="none" stroke={INK} strokeWidth="2.2" />
          <circle r="4" fill={ribbon} strokeWidth={1.8} />
        </g>
      ) : null}
    </g>
  );
}

function Gifts() {
  return (
    <g>
      <Contact rx={64} />
      <Present x={22} y={92} w={104} h={50} d={16} base="#B23A30" hi="#CF6A57" lo="#6B1E2B" ribbon="#B98A3E" />
      <Present x={40} y={54} w={74} h={38} d={14} base="#1F3D2B" hi="#3E6B4C" lo="#132A1E" ribbon="#FBF6EA" />
      <Present x={56} y={24} w={44} h={30} d={12} base="#6B1E2B" hi="#8A2B3B" lo="#4A1520" ribbon="#B98A3E" bow />
    </g>
  );
}

function Drawer() {
  return (
    <g>
      <Contact rx={66} />
      {/* folders sticking up */}
      <g {...L} strokeWidth={2}>
        <path d="M34 70 V40 H58 L62 32 H86 L90 40 V70" fill="#E9D9A6" />
        <path d="M60 70 V46 H96 L100 38 H122 L126 46 V70" fill="#E6D6B5" />
        <path d="M92 70 V52 H134 V70" fill="#C29A6B" />
        <path d="M66 40 H82" stroke="#B23A30" strokeWidth="2.4" />
      </g>
      {/* drawer box, oblique */}
      <path d="M22 70 L40 58 H150 L132 70 Z" fill="#3B2618" {...L} />
      <path d="M132 70 L150 58 V126 L132 138 Z" fill="#3B2618" {...L} />
      <rect x="22" y="70" width="110" height="68" fill="#5A3A28" {...L} />
      <path d="M26 74 H128" stroke="#7A4E33" strokeWidth="2" />
      {/* brass label holder and handle */}
      <rect x="57" y="82" width="40" height="22" fill="#B98A3E" {...L} strokeWidth={2} />
      <rect x="61" y="86" width="32" height="14" fill="#FBF6EA" stroke={INK} strokeWidth="1.2" />
      <path d="M65 93 H88" stroke="#5A3A28" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M60 118 C60 128 94 128 94 118" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M60 118 C60 128 94 128 94 118" fill="none" stroke="#B98A3E" strokeWidth="3.6" strokeLinecap="round" />
      {/* runners */}
      <path d="M26 138 V146 M128 138 V146" stroke={INK} strokeWidth="3" />
    </g>
  );
}

function Hatbox() {
  return (
    <g>
      <Contact rx={56} />
      {/* body cylinder */}
      <path d="M30 56 V128 A55 16 0 0 0 140 128 V56 Z" fill="#B23A30" {...L} />
      <path d="M112 60 V140 A55 16 0 0 0 140 128 V56 Z" fill="#6B1E2B" />
      <path d="M30 96 A55 16 0 0 0 140 96" fill="none" stroke="#FBF6EA" strokeWidth="8" />
      <path d="M30 96 A55 16 0 0 0 140 96" fill="none" stroke={INK} strokeWidth="1.6" />
      <path d="M30 56 V128 A55 16 0 0 0 140 128 V56" fill="none" {...L} />
      {/* lid */}
      <path d="M26 50 V60 A59 17 0 0 0 144 60 V50" fill="#FBF6EA" {...L} />
      <path d="M118 62 A59 17 0 0 0 144 60 V50 Z" fill="url(#np-hatch-ice)" />
      <ellipse cx="85" cy="50" rx="59" ry="17" fill="#FBF6EA" {...L} />
      <ellipse cx="85" cy="50" rx="44" ry="11" fill="none" stroke="#A8C8D6" strokeWidth="1.6" />
      {/* calendar leaf on the front */}
      <g transform="rotate(-4 70 110)">
        <rect x="48" y="84" width="42" height="44" fill="#FBF6EA" {...L} strokeWidth={2} />
        <rect x="48" y="84" width="42" height="11" fill="#1F3D2B" stroke={INK} strokeWidth="2" />
        <text x="69" y="93" textAnchor="middle" fontFamily="var(--font-sans)" fontWeight="800" fontSize="7.5" fill="#FBF6EA" letterSpacing=".8">
          DEC
        </text>
        <text x="69" y="121" textAnchor="middle" fontFamily="var(--font-fell)" fontSize="25" fill={INK}>
          24
        </text>
        <path d="M54 84 v-4 M84 84 v-4" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Trophy() {
  return (
    <g>
      <Contact rx={64} />
      {/* cup */}
      <g {...L}>
        <path d="M58 24 H112 C112 56 100 70 85 72 C70 70 58 56 58 24 Z" fill="#B98A3E" />
        <path d="M98 26 H112 C112 56 100 70 85 72 C96 64 100 44 98 26 Z" fill="#7C5A24" />
        <path d="M64 30 C64 46 70 58 78 64" fill="none" stroke="#DDBA72" strokeWidth="3" />
        <path d="M58 24 H112 C112 56 100 70 85 72 C70 70 58 56 58 24 Z" fill="none" />
        <path d="M58 32 C40 32 40 54 62 54 M112 32 C130 32 130 54 108 54" fill="none" strokeWidth={3.4} />
        <path d="M58 32 C40 32 40 54 62 54 M112 32 C130 32 130 54 108 54" fill="none" stroke="#B98A3E" strokeWidth={1.6} />
        <rect x="78" y="72" width="14" height="12" fill="#B98A3E" />
        <path d="M85 36 l3 6 6.6 .6 -5 4.4 1.6 6.4 -6.2 -3.4 -6.2 3.4 1.6 -6.4 -5 -4.4 6.6 -.6 Z" fill="#DDBA72" strokeWidth={1.4} />
      </g>
      {/* straw */}
      <path d="M30 84 l6 -12 M42 84 l-2 -14 M52 84 l8 -12 M112 84 l6 -14 M124 84 l-4 -12 M136 84 l6 -10 M100 84 l-6 -10" stroke="#DDBA72" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 84 l6 -12 M42 84 l-2 -14 M52 84 l8 -12 M112 84 l6 -14 M124 84 l-4 -12 M136 84 l6 -10 M100 84 l-6 -10" stroke={INK} strokeWidth="1" strokeLinecap="round" opacity=".5" />
      {/* low crate */}
      <path d="M22 84 L36 74 H156 L142 84 Z" fill="#E6D6B5" {...L} />
      <path d="M142 84 L156 74 V134 L142 146 Z" fill="#7A4E33" {...L} />
      <rect x="22" y="84" width="120" height="62" fill="#C29A6B" {...L} />
      <path d="M22 104 H142 M22 125 H142" stroke="#7A4E33" strokeWidth="1.4" />
      <path d="M30 88 V142 M134 88 V142" stroke="#7A4E33" strokeWidth="7" />
      <text x="82" y="120" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="12" fill="#5A3A28" letterSpacing="1">
        No. 1
      </text>
    </g>
  );
}

function Books() {
  const books = [
    { x: 26, y: 118, w: 118, h: 26, c: '#6B1E2B', lo: '#4A1520' },
    { x: 34, y: 92, w: 106, h: 26, c: '#1F3D2B', lo: '#132A1E' },
    { x: 22, y: 70, w: 112, h: 22, c: '#5A3A28', lo: '#3B2618' },
    { x: 38, y: 48, w: 96, h: 22, c: '#B23A30', lo: '#6B1E2B' },
  ];
  return (
    <g>
      <Contact rx={66} />
      {books.map((b, i) => (
        <g key={i} {...L} strokeWidth={2.2}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} />
          <rect x={b.x + b.w - 12} y={b.y} width="12" height={b.h} fill="#E6D6B5" />
          <path d={`M${b.x + b.w - 10} ${b.y + 5} H${b.x + b.w - 2} M${b.x + b.w - 10} ${b.y + 10} H${b.x + b.w - 2} M${b.x + b.w - 10} ${b.y + 15} H${b.x + b.w - 2}`} stroke="#C29A6B" strokeWidth="1.2" />
          <path d={`M${b.x + 12} ${b.y} V${b.y + b.h} M${b.x + 18} ${b.y} V${b.y + b.h}`} stroke="#B98A3E" strokeWidth="2.2" />
          <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" />
        </g>
      ))}
      {/* twine cross and bow */}
      <path d="M86 46 V146 M24 104 H146" fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
      <path d="M86 46 V146 M24 104 H146" fill="none" stroke="#C29A6B" strokeWidth="3" strokeLinecap="round" />
      <path d="M86 46 V146 M24 104 H146" fill="none" stroke="#3B2618" strokeWidth="1" strokeDasharray="3 2" />
      <g transform="translate(86 46)" {...L} strokeWidth={2}>
        <path d="M0 0 C-12 -14 -24 -4 -14 2 C-8 6 -3 3 0 0 Z" fill="#C29A6B" />
        <path d="M0 0 C12 -14 24 -4 14 2 C8 6 3 3 0 0 Z" fill="#C29A6B" />
        <path d="M-2 2 L-8 12 M2 2 L8 12" fill="none" />
      </g>
    </g>
  );
}

const ART: Record<ContainerKind, () => JSX.Element> = {
  sack: Sack,
  crate: Crate,
  gifts: Gifts,
  drawer: Drawer,
  hatbox: Hatbox,
  trophy: Trophy,
  books: Books,
};

export function ContainerArt({ kind, className }: { kind: ContainerKind; className?: string }) {
  const Art = ART[kind];
  return (
    <svg className={className} viewBox="0 0 170 150" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
