import type { CSSProperties } from 'react';

/*
 * The village (spec 5.8): gabled cottages in walnut, burgundy and forest, the workshop with a clock tower
 * (it is five to midnight, always), Brass Highlight windows with stepped glow rings (18 / 12 / 6%),
 * roof snow as a 9 px round-capped snow stroke under a 2.4 ink line, and three snow smoke curls per
 * chimney drifting up on twos. viewBox 480 x 250.
 */

const INK = '#2B1B12';

function Glow({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g fill="#DDBA72" stroke="none">
      <circle cx={cx} cy={cy} r={40} opacity=".06" />
      <circle cx={cx} cy={cy} r={30} opacity=".12" />
      <circle cx={cx} cy={cy} r={21} opacity=".18" />
    </g>
  );
}

function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#DDBA72" stroke={INK} strokeWidth="2.2" />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.48} H${x + w}`} stroke={INK} strokeWidth="1.5" />
      <path d={`M${x - 3} ${y + h + 1} H${x + w + 3}`} stroke="#FBF6EA" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x - 3} ${y + h + 3.5} H${x + w + 3}`} stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function Roof({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#FBF6EA" strokeWidth="9" />
      <path d={d} stroke={INK} strokeWidth="2.4" />
    </g>
  );
}

function Smoke({ x, y }: { x: number; y: number }) {
  const curl = 'M0 0 c-5 -4 5 -8 0 -12 c-5 -4 5 -8 0 -12';
  return (
    <g className="hm-smoke" transform={`translate(${x} ${y})`} fill="none" stroke="#FBF6EA" strokeWidth="2.2" strokeLinecap="round">
      <path className="hm-smoke__curl" d={curl} />
      <path className="hm-smoke__curl" d={curl} />
      <path className="hm-smoke__curl" d={curl} />
    </g>
  );
}

function Chimney({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width="13" height={h} fill="#7A4E33" stroke={INK} strokeWidth="2" />
      <path d={`M${x - 2} ${y} H${x + 15}`} stroke="#FBF6EA" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x - 2} ${y + 2} H${x + 15}`} stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -46 L13 -24 H7 L18 -4 H-18 L-7 -24 H-13 Z M-2 -4 V4 H2 V-4"
      fill="#1F3D2B"
      stroke={INK}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  );
}

export function Village({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 480 250" aria-hidden="true" focusable="false">
      {/* far cottage and background pines */}
      <g>
        <path d="M104 250 V184 L128 166 L152 184 V250 Z" fill="#3B2618" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <Roof d="M98 188 L128 162 L158 188" />
        <Pine x={348} y={246} s={1.15} />
        <Pine x={8} y={248} s={0.9} />
        <Pine x={470} y={248} s={0.8} />
      </g>

      {/* left cottage, forest */}
      <g>
        <Chimney x={86} y={140} h={24} />
        <path d="M24 250 V174 L66 140 L108 174 V250 Z" fill="#1F3D2B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M84 250 V155 L108 174 V250 Z" fill="#132A1E" />
        <path d="M84 156 V250" stroke={INK} strokeWidth="1" opacity=".5" />
        <Roof d="M14 180 L66 134 L118 180" />
        <Glow cx={66} cy={203} />
        <Window x={54} y={190} w={24} h={26} />
      </g>

      {/* the workshop, walnut, with the clock tower */}
      <g>
        <path d="M150 250 V116 L240 56 L330 116 V250 Z" fill="#5A3A28" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M290 250 V90 L330 116 V250 Z" fill="#3B2618" />
        {/* plank lines */}
        <path d="M150 150 H290 M150 184 H290 M150 218 H290" stroke="#3B2618" strokeWidth="1.2" />
        <Roof d="M138 122 L240 50 L342 122" />
        {/* tower */}
        <rect x="224" y="28" width="32" height="44" fill="#5A3A28" stroke={INK} strokeWidth="2.2" />
        <rect x="246" y="28" width="10" height="44" fill="#3B2618" />
        <rect x="224" y="28" width="32" height="44" fill="none" stroke={INK} strokeWidth="2.2" />
        <path d="M216 30 L240 4 L264 30 Z" fill="#6B1E2B" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M240 4 L264 30 H252 Z" fill="#4A1520" />
        <path d="M216 30 L240 4 L264 30 Z" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="240" cy="3" r="2.6" fill="#B98A3E" stroke={INK} strokeWidth="1.2" />
        <circle cx="240" cy="49" r="12" fill="#FBF6EA" stroke={INK} strokeWidth="2" />
        <path d="M240 49 V40 M240 49 L236 46" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M240 38.4 v1.6 M250.6 49 h-1.6 M240 59.6 v-1.6 M229.4 49 h1.6" stroke={INK} strokeWidth="1.2" />
        <Glow cx={190} cy={157} />
        <Glow cx={290} cy={157} />
        <Window x={176} y={140} w={28} h={34} />
        <Window x={276} y={140} w={28} h={34} />
        {/* door with wreath */}
        <path d="M218 250 V202 C218 186 262 186 262 202 V250 Z" fill="#B23A30" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M223 248 V203 C223 196 228 192 234 191" fill="none" stroke="#CF6A57" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="254" cy="226" r="2.4" fill="#B98A3E" stroke={INK} strokeWidth="1" />
        <circle cx="240" cy="206" r="8" fill="none" stroke={INK} strokeWidth="6.5" />
        <circle cx="240" cy="206" r="8" fill="none" stroke="#3E6B4C" strokeWidth="3.6" />
        <path d="M236 213 l4 -3 l4 3 M240 210 l-3 7 M240 210 l3 7" stroke="#B23A30" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M212 250 H268" stroke="#FBF6EA" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* right cottage, burgundy */}
      <g>
        <Chimney x={428} y={132} h={24} />
        <path d="M368 250 V166 L409 132 L450 166 V250 Z" fill="#6B1E2B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M426 250 V147 L450 166 V250 Z" fill="#4A1520" />
        <Roof d="M358 172 L409 126 L460 172" />
        <Glow cx={409} cy={196} />
        <Window x={396} y={182} w={26} h={28} />
      </g>

      <Smoke x={92.5} y={136} />
      <Smoke x={434.5} y={128} />
    </svg>
  );
}
