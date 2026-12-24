import type { CSSProperties } from 'react';
import { useSvgId } from '../../svgId';

/*
 * Stand-in hero tree for the stage (spec 5.7) until src/art/props ships HeroTree: three separate tiers
 * (so the jealous dance can rock them alternately), the right half hatched in pine, gold bead garlands,
 * ornaments with one snow highlight arc each, an engraved gold star and a walnut trunk in a crate
 * stencilled N.P. PRESS. `dancing` rocks the tiers for 1.6 s and squashes at the end; `blink` is the
 * reduced-motion substitute (the bulbs blink). viewBox 330 x 430.
 */

const INK = '#2B1B12';

const TIERS = [
  { d: 'M165 161 L326 400 H4 Z', sides: 'M4 400 L165 161 L326 400', bottom: 'M326 400 Q165 414 4 400', cx: 165, cy: 400 },
  { d: 'M165 90 L290 300 L40 300 Z', sides: 'M40 300 L165 90 L290 300', bottom: 'M290 300 Q165 316 40 300', cx: 165, cy: 300 },
  { d: 'M165 40 L252 190 L78 190 Z', sides: 'M78 190 L165 40 L252 190', bottom: 'M252 190 Q165 204 78 190', cx: 165, cy: 190 },
] as const;

const GARLANDS = ['M96 218 C140 236 200 236 246 214', 'M62 330 C130 356 214 354 282 322', 'M112 140 C140 150 178 152 212 138'];

const ORNAMENTS: { x: number; y: number; r: number; c: string; tier: number }[] = [
  { x: 118, y: 262, r: 11, c: '#B23A30', tier: 1 },
  { x: 214, y: 252, r: 10, c: '#B98A3E', tier: 1 },
  { x: 160, y: 168, r: 9, c: '#FBF6EA', tier: 2 },
  { x: 98, y: 372, r: 12, c: '#A8C8D6', tier: 0 },
  { x: 244, y: 366, r: 12, c: '#B23A30', tier: 0 },
  { x: 172, y: 344, r: 10, c: '#B98A3E', tier: 0 },
];

const BULBS = [
  [130, 205], [196, 206], [86, 312], [150, 322], [232, 316], [60, 384], [128, 392], [204, 392], [270, 384],
] as const;

export interface StageTreeProps {
  dancing?: boolean;
  blink?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function StageTree({ dancing = false, blink = false, className, style }: StageTreeProps) {
  const clip = useSvgId('hm-tree-r');
  const cls = ['hm-tree', dancing ? 'is-dancing' : '', blink ? 'is-blinking' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <svg className={cls} style={style} viewBox="0 -6 330 440" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <rect x="165" y="0" width="200" height="430" />
        </clipPath>
      </defs>
      {/* crate and trunk */}
      <g strokeLinejoin="round">
        <rect x="150" y="392" width="30" height="20" fill="#5A3A28" stroke={INK} strokeWidth="2.2" />
        <path d="M118 404 H212 L206 432 H124 Z" fill="#C29A6B" stroke={INK} strokeWidth="2.4" />
        <path d="M168 404 H212 L206 432 H168 Z" fill="#7A4E33" opacity=".35" />
        <path d="M121 414 H209 M123 424 H207" stroke={INK} strokeWidth="1.2" />
        <text x="165" y="422" textAnchor="middle" fontFamily="var(--font-typed)" fontSize="9" fill="#2B1B12" letterSpacing=".5">
          N.P. PRESS
        </text>
      </g>
      {TIERS.map((t, i) => (
        <g key={i} className={`hm-tree__tier hm-tree__tier--${i}`} style={{ transformOrigin: `${t.cx}px ${t.cy}px` }}>
          <path d={t.d} fill="#1F3D2B" />
          <path d={t.d} fill="url(#np-hatch-pine)" clipPath={`url(#${clip})`} />
          <path d={t.sides} fill="none" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d={t.bottom} fill="#1F3D2B" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d={GARLANDS[i === 2 ? 2 : i === 1 ? 0 : 1]} fill="none" stroke="#B98A3E" strokeWidth="4" strokeDasharray="0 9" strokeLinecap="round" />
          {ORNAMENTS.filter((o) => o.tier === i).map((o, k) => (
            <g key={k} className="hm-tree__orn" style={{ transformOrigin: `${o.x}px ${o.y - o.r - 4}px` }}>
              <path d={`M${o.x} ${o.y - o.r - 5} V${o.y - o.r}`} stroke={INK} strokeWidth="1.5" />
              <circle cx={o.x} cy={o.y} r={o.r} fill={o.c} stroke={INK} strokeWidth="2.2" />
              <path
                d={`M${o.x - o.r * 0.6} ${o.y - o.r * 0.15} A ${o.r * 0.62} ${o.r * 0.62} 0 0 1 ${o.x - o.r * 0.1} ${o.y - o.r * 0.6}`}
                fill="none"
                stroke="#FBF6EA"
                strokeWidth="2"
                strokeLinecap="round"
                opacity=".8"
              />
            </g>
          ))}
        </g>
      ))}
      <g className="hm-tree__bulbs">
        {BULBS.map(([x, y], i) => (
          <g key={i} className={`hm-tree__bulb hm-tree__bulb--${i % 2}`}>
            <circle cx={x} cy={y} r="9" fill="#DDBA72" opacity=".12" />
            <circle cx={x} cy={y} r="6.5" fill="#DDBA72" opacity=".18" />
            <circle cx={x} cy={y} r="4" fill="#DDBA72" stroke={INK} strokeWidth="1.4" />
          </g>
        ))}
      </g>
      {/* star */}
      <g className="hm-tree__star">
        <path d="M165 0 L174 26 L201 26 L179 41 L187 67 L165 51 L143 67 L151 41 L129 26 L156 26 Z" fill="#B98A3E" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M165 12 L170 28 L186 29 L173 38 L177 53" fill="none" stroke="#DDBA72" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M165 51 L187 67 L179 41 L201 26 L174 26 Z" fill="#7C5A24" opacity=".35" />
      </g>
    </svg>
  );
}
