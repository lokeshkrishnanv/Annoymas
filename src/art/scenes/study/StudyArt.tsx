import type { CSSProperties, ReactNode } from 'react';
import { useSvgId } from '../../svgId';
import { C, FONT, LINE } from '../letters/palette';

/*
 * Drawn objects of Santa's study (spec 8.5): banker's lamp, mantel clock, intercom, IN and OUT trays,
 * the ledger, the stamp carousel, nine chimney tiles, the guilloche border and the magnifying glass.
 * Pure SVG, light from the top-left, fills misregistered by (1.3, 1) at 64 px and up (spec 4.4),
 * line group in cocoa (spec 5.1). Owner: room-wishes-office.
 */

const MIS = 'translate(1.3 1)';

interface ArtProps {
  title?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

function Svg({ vb, size, className, style, title, children }: ArtProps & { vb: string; children: ReactNode }) {
  const [, , w, h] = vb.split(' ').map(Number);
  return (
    <svg
      viewBox={vb}
      width={size ?? w}
      height={size ? (size * h) / w : h}
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ banker's lamp */

export interface BankerLampProps extends ArtProps {
  /** The lamp is lit (default). False for the dim frame of the flicker. */
  lit?: boolean;
}

export function BankerLamp({ lit = true, ...p }: BankerLampProps) {
  return (
    <Svg vb="0 0 150 190" {...p}>
      {/* base */}
      <g {...LINE} strokeWidth="2">
        <ellipse cx="78" cy="174" rx="40" ry="9" fill={C.goldLo} />
        <path d="M44 172 C44 160 56 152 78 152 C100 152 112 160 112 172 Z" fill={C.gold} />
        <path d="M70 152 L72 96 L84 96 L86 152 Z" fill={C.goldLo} />
        <path d="M71 140 L85 140 M71.5 124 L84.5 124" stroke={C.goldHi} strokeWidth="2" />
      </g>
      {/* arm and socket */}
      <g {...LINE} strokeWidth="2">
        <path d="M78 98 C78 78 70 66 52 58" strokeWidth="6" stroke={C.goldLo} />
        <path d="M78 98 C78 78 70 66 52 58" strokeWidth="2" />
        <circle cx="78" cy="98" r="7" fill={C.gold} />
        <circle cx="52" cy="58" r="6" fill={C.gold} />
      </g>
      {/* green glass shade, half cylinder */}
      <g transform={MIS}>
        <path d="M18 46 C18 24 50 12 84 14 C112 16 130 28 134 48 L134 54 L18 54 Z" fill={C.forest} />
        <path d="M18 46 C28 30 56 22 84 24 C106 26 124 34 134 48 L134 54 L18 54 Z" fill={C.spruce} opacity="0.55" />
      </g>
      <g {...LINE} strokeWidth="2">
        <path d="M18 46 C18 24 50 12 84 14 C112 16 130 28 134 48" />
        <path d="M16 54 L136 54 L136 60 L16 60 Z" fill={C.gold} />
        <path d="M30 40 C44 26 68 22 96 26" stroke={C.ice} strokeWidth="2.4" opacity="0.7" />
      </g>
      {/* pull chain */}
      <path d="M118 60 L118 78 M116 78 h4 v6 h-4 Z" {...LINE} strokeWidth="1.6" stroke={C.goldLo} />
      {/* light spill */}
      <ellipse cx="76" cy="68" rx="62" ry="40" fill="#DDBA72" fillOpacity={lit ? 0.4 : 0.1} />
    </Svg>
  );
}

/* ------------------------------------------------------------------ mantel clock */

export function MantelClock({ ...p }: ArtProps) {
  const id = useSvgId('clk');
  return (
    <Svg vb="0 0 120 150" {...p}>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="60" cy="66" r="34" />
        </clipPath>
      </defs>
      <g transform={MIS}>
        <path d="M14 142 L14 120 L106 120 L106 142 Z" fill={C.umber} />
        <path d="M22 120 L22 64 C22 28 38 14 60 14 C82 14 98 28 98 64 L98 120 Z" fill={C.walnut} />
      </g>
      <g {...LINE} strokeWidth="2">
        <path d="M14 142 L14 120 L106 120 L106 142 Z" />
        <path d="M22 120 L22 64 C22 28 38 14 60 14 C82 14 98 28 98 64 L98 120 Z" />
        <path d="M14 126 h92" stroke={C.gold} strokeWidth="2.4" />
        <circle cx="60" cy="66" r="38" fill={C.gold} />
        <circle cx="60" cy="66" r="34" fill={C.snow} />
        <circle cx="60" cy="66" r="34" fill="url(#np-hatch-fine)" opacity="0.5" />
        <path d="M44 124 h32" stroke={C.goldHi} />
      </g>
      <g stroke={C.ink} strokeWidth="1.8" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          const r1 = i % 3 === 0 ? 26 : 29.5;
          return <line key={i} x1={60 + Math.sin(a) * r1} y1={66 - Math.cos(a) * r1} x2={60 + Math.sin(a) * 32} y2={66 - Math.cos(a) * 32} />;
        })}
      </g>
      {/* one minute to midnight: hour hand at 12, minute hand 6 degrees short */}
      <g {...LINE} strokeWidth="2.4">
        <path d="M60 66 L60 46" />
        <path d="M60 66 L57 40" strokeWidth="1.8" />
        <circle cx="60" cy="66" r="2.6" fill={C.red} stroke="none" />
      </g>
      <path d="M52 8 C52 2 68 2 68 8" {...LINE} strokeWidth="2" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ intercom */

export function IntercomArt({ ringing, ...p }: ArtProps & { ringing?: boolean }) {
  return (
    <Svg vb="0 0 100 96" {...p}>
      <g transform={MIS}>
        <rect x="8" y="8" width="84" height="80" rx="6" fill={C.umber} />
        <rect x="14" y="14" width="72" height="30" rx="3" fill={C.night} />
      </g>
      <g {...LINE} strokeWidth="2">
        <rect x="8" y="8" width="84" height="80" rx="6" />
        <rect x="14" y="14" width="72" height="30" rx="3" fill={C.pine} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M24 ${22 + i * 6} h52`} stroke={C.goldLo} strokeWidth="1.6" />
        ))}
        <circle cx="30" cy="66" r="8" fill={C.gold} />
        <circle cx="30" cy="66" r="3" fill={C.goldLo} />
        <rect x="46" y="58" width="36" height="16" rx="3" fill={C.goldLo} />
        <path d="M52 66 h24" stroke={C.goldHi} />
      </g>
      <circle cx="78" cy="22" r="3.4" fill={ringing ? C.red : C.velvetLo} stroke={C.ink} strokeWidth="1.2" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ trays */

export function TrayArt({ kind, ...p }: ArtProps & { kind: 'in' | 'out' }) {
  const full = kind === 'in';
  return (
    <Svg vb="0 0 200 120" {...p}>
      {full ? (
        <g transform={MIS}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={30 + (i % 2) * 6 - i} y={50 - i * 6} width="132" height="40" rx="1" fill={i % 2 ? C.ivory : C.snow} transform={`rotate(${(i - 2) * 2.2} 100 70)`} />
          ))}
        </g>
      ) : null}
      {full
        ? [0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`rotate(${(i - 2) * 2.2} 100 70)`} {...LINE} strokeWidth="1.4">
              <rect x={30 + (i % 2) * 6 - i} y={50 - i * 6} width="132" height="40" rx="1" fill="none" />
              <path d={`M${44 + i * 3} ${60 - i * 6} h${70 - i * 4} M${44 + i * 3} ${66 - i * 6} h${54}`} stroke={C.ink} opacity="0.5" />
            </g>
          ))
        : null}
      <g transform={MIS}>
        <path d="M10 70 L190 70 L180 112 L20 112 Z" fill={C.walnut} />
      </g>
      <g {...LINE} strokeWidth="2">
        <path d="M10 70 L190 70 L180 112 L20 112 Z" />
        <path d="M10 70 L190 70 L186 82 L14 82 Z" fill={C.saddle} />
        <path d="M70 92 h60" stroke={C.gold} strokeWidth="6" />
      </g>
      <text x="100" y="97" textAnchor="middle" fontFamily={FONT.fellSc} fontSize="14" letterSpacing="3" fill={C.umber} stroke="none">
        {kind === 'in' ? 'IN' : 'OUT'}
      </text>
    </Svg>
  );
}

/* ------------------------------------------------------------------ ledger */

export function LedgerArt({ ...p }: ArtProps) {
  return (
    <Svg vb="0 0 190 120" {...p}>
      <g transform={MIS}>
        <path d="M14 36 L96 28 L178 36 L178 100 L96 94 L14 100 Z" fill={C.velvetLo} />
      </g>
      <g {...LINE} strokeWidth="2">
        <path d="M14 36 L96 28 L178 36 L178 100 L96 94 L14 100 Z" />
        <path d="M18 40 L96 33 L96 90 L18 96 Z M96 33 L174 40 L174 96 L96 90 Z" fill={C.ivory} strokeWidth="1.4" />
        <path d="M22 50 L90 45 M22 58 L90 53 M22 66 L90 61 M22 74 L90 69 M102 45 L170 50 M102 53 L170 58 M102 61 L170 66" stroke={C.ink} opacity="0.45" strokeWidth="1.2" />
        <path d="M96 33 L96 90" strokeWidth="2" />
      </g>
      <text x="40" y="84" fontFamily={FONT.script} fontSize="14" fill={C.red} stroke="none">
        Nice
      </text>
      <text x="116" y="84" fontFamily={FONT.script} fontSize="14" fill={C.ink} stroke="none">
        Naughty
      </text>
      <path d="M150 112 L184 76" {...LINE} strokeWidth="4" stroke={C.goldLo} />
    </Svg>
  );
}

/* ------------------------------------------------------------------ stamp carousel */

export function StampCarouselArt({ spinning, ...p }: ArtProps & { spinning?: boolean }) {
  return (
    <Svg vb="0 0 150 150" {...p}>
      <g transform={MIS}>
        <ellipse cx="75" cy="132" rx="56" ry="12" fill={C.umber} />
      </g>
      <g {...LINE} strokeWidth="2">
        <ellipse cx="75" cy="132" rx="56" ry="12" />
        <rect x="68" y="56" width="14" height="70" fill={C.goldLo} />
      </g>
      <g className={spinning ? 'of-carousel__spin' : undefined} style={{ transformOrigin: '75px 62px' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i * 60 * Math.PI) / 180;
          const x = 75 + Math.sin(a) * 46;
          const y = 62 - Math.cos(a) * 14;
          return (
            <g key={i} {...LINE} strokeWidth="1.8">
              <path d={`M75 62 L${x} ${y}`} stroke={C.goldLo} strokeWidth="3" />
              <rect x={x - 9} y={y - 2} width="18" height="14" rx="2" fill={C.saddle} />
              <rect x={x - 6} y={y + 12} width="12" height="5" fill={i % 2 ? C.red : C.burgundy} />
            </g>
          );
        })}
        <circle cx="75" cy="62" r="9" {...LINE} fill={C.gold} strokeWidth="2" />
      </g>
      <path d="M62 140 h26" stroke={C.red} strokeWidth="4" opacity="0.4" strokeLinecap="round" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ magnifying glass */

export function MagnifierArt({ ...p }: ArtProps) {
  return (
    <Svg vb="0 0 120 130" {...p}>
      <g {...LINE} strokeWidth="2.2">
        <path d="M76 78 L106 120" stroke={C.umber} strokeWidth="9" />
        <path d="M76 78 L106 120" stroke={C.saddle} strokeWidth="5" />
        <circle cx="52" cy="48" r="38" fill={C.ice} fillOpacity="0.28" stroke={C.gold} strokeWidth="6" />
        <circle cx="52" cy="48" r="38" fill="none" stroke={C.ink} strokeWidth="1.4" />
        <path d="M30 30 C36 20 48 15 60 16" stroke={C.snow} strokeWidth="3" />
      </g>
    </Svg>
  );
}

/* ------------------------------------------------------------------ chimney tiles (9) */

const BRICKS = (x: number, y: number, w: number, h: number): ReactNode => {
  const rows = Math.floor(h / 10);
  return Array.from({ length: rows }, (_, r) => (
    <path key={r} d={`M${x} ${y + r * 10} h${w}${r % 2 ? ` M${x + w / 3} ${y + r * 10} v10 M${x + (2 * w) / 3} ${y + r * 10} v10` : ` M${x + w / 2} ${y + r * 10} v10`}`} stroke={C.ink} strokeWidth="1" opacity="0.55" />
  ));
};

function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <g fill={C.aged} stroke={C.ink} strokeWidth="1.4">
      <circle cx={x} cy={y} r="6" />
      <circle cx={x + 6} cy={y - 10} r="8" />
      <circle cx={x - 2} cy={y - 22} r="10" />
    </g>
  );
}

/** One of nine drawn chimney tiles in a 100x100 box. Every tile has a chimney. */
export function ChimneyTile({ index, ...p }: ArtProps & { index: number }) {
  const sky = index === 8 ? C.night : index % 3 === 0 ? C.ice : C.iceLo;
  let body: ReactNode;
  switch (index) {
    case 0: // chimney pot
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="32" y="52" width="36" height="42" fill={C.brick} />
          {BRICKS(32, 52, 36, 42)}
          <rect x="28" y="46" width="44" height="8" fill={C.saddle} />
          <path d="M42 46 L42 30 C42 26 58 26 58 30 L58 46 Z M40 30 h20" fill={C.kraft} />
        </g>
      );
      break;
    case 1: // smoking
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="34" y="50" width="32" height="44" fill={C.brick} />
          {BRICKS(34, 50, 32, 44)}
          <rect x="30" y="44" width="40" height="8" fill={C.saddle} />
          <Smoke x={50} y={34} />
        </g>
      );
      break;
    case 2: // factory
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="10" y="74" width="80" height="20" fill={C.walnut} />
          <path d="M42 74 L46 22 L58 22 L62 74 Z" fill={C.brick} />
          {BRICKS(44, 26, 14, 48)}
          <path d="M44 22 h16 M44 30 h16" stroke={C.snow} strokeWidth="3" />
          <Smoke x={52} y={14} />
        </g>
      );
      break;
    case 3: // boot
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="32" y="40" width="36" height="54" fill={C.brick} />
          {BRICKS(32, 40, 36, 54)}
          <rect x="28" y="34" width="44" height="8" fill={C.saddle} />
          <path d="M42 8 L58 8 L58 30 L70 34 L70 42 L40 42 L42 30 Z" fill={C.ink} />
          <path d="M42 8 h16 v6 h-16 Z" fill={C.snow} />
        </g>
      );
      break;
    case 4: // stockings
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="22" y="44" width="56" height="50" fill={C.brick} />
          {BRICKS(22, 44, 56, 50)}
          <rect x="18" y="38" width="64" height="8" fill={C.saddle} />
          {[34, 50, 66].map((x, i) => (
            <path key={x} d={`M${x - 5} 46 v14 q0 6 6 6 q6 0 6 -6 v-4 h-6 v-10 Z`} fill={i === 1 ? C.forest : C.red} />
          ))}
          <path d="M18 38 h64" stroke={C.spruce} strokeWidth="4" />
        </g>
      );
      break;
    case 5: // chimney cake (kurtoskalacs)
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="34" y="30" width="32" height="56" rx="14" fill={C.kraft} />
          {[40, 50, 60, 70, 80].map((y) => (
            <path key={y} d={`M34 ${y} q16 6 32 0`} stroke={C.goldLo} strokeWidth="1.6" />
          ))}
          <path d="M50 20 v70" stroke={C.umber} strokeWidth="3" />
          <path d="M44 38 q6 -4 10 0" stroke={C.snow} strokeWidth="2.4" />
        </g>
      );
      break;
    case 6: // sweep's brush
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="34" y="52" width="32" height="42" fill={C.brick} />
          {BRICKS(34, 52, 32, 42)}
          <rect x="30" y="46" width="40" height="8" fill={C.saddle} />
          <path d="M50 46 L50 4" stroke={C.umber} strokeWidth="4" />
          <path d="M40 4 L60 4 L58 18 L42 18 Z" fill={C.ink} />
          <path d="M44 4 v12 M50 4 v12 M56 4 v12" stroke={C.snow} strokeWidth="1" />
        </g>
      );
      break;
    case 7: // dollhouse
      body = (
        <g {...LINE} strokeWidth="2">
          <rect x="16" y="56" width="68" height="38" fill={C.buff} />
          <path d="M10 58 L50 28 L90 58 Z" fill={C.red} />
          <rect x="62" y="22" width="12" height="22" fill={C.brick} />
          <rect x="60" y="18" width="16" height="5" fill={C.saddle} />
          <rect x="26" y="66" width="16" height="16" fill={C.ice} />
          <path d="M34 66 v16 M26 74 h16" strokeWidth="1.4" />
          <rect x="56" y="70" width="14" height="24" fill={C.walnut} />
        </g>
      );
      break;
    default: // on the moon
      body = (
        <g {...LINE} strokeWidth="2">
          <circle cx="76" cy="22" r="3" fill={C.snow} stroke="none" />
          <circle cx="20" cy="30" r="2" fill={C.snow} stroke="none" />
          <path d="M0 78 Q50 66 100 78 L100 100 L0 100 Z" fill={C.aged} />
          <ellipse cx="22" cy="88" rx="10" ry="3" fill="none" stroke={C.ink} strokeWidth="1.2" />
          <rect x="38" y="46" width="24" height="36" fill={C.brick} />
          {BRICKS(38, 46, 24, 36)}
          <rect x="34" y="40" width="32" height="8" fill={C.saddle} />
        </g>
      );
  }
  return (
    <Svg vb="0 0 100 100" {...p}>
      <rect width="100" height="100" fill={sky} />
      {index !== 8 ? <circle cx="82" cy="20" r="9" fill={C.snow} opacity="0.7" /> : null}
      {body}
    </Svg>
  );
}

/* ------------------------------------------------------------------ guilloche border */

function sinePath(len: number, amp: number, wl: number, phase: number): string {
  let d = '';
  const steps = Math.ceil(len / 3);
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * len;
    const y = Math.sin((x / wl) * Math.PI * 2 + phase) * amp;
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}

/**
 * Three interlaced sine paths at 1 px Brass Shadow along each edge, repeated (spec 8.5 step 4).
 * Fills its positioned parent; the parent supplies the inset.
 */
export function GuillocheBorder({ w, h, inset = 14 }: { w: number; h: number; inset?: number }) {
  const phases = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  const edge = (len: number, key: string, tf: string) => (
    <g key={key} transform={tf}>
      {phases.map((ph, i) => (
        <path key={i} d={sinePath(len, 5, 26, ph)} fill="none" stroke={C.goldLo} strokeWidth="1" />
      ))}
    </g>
  );
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false" className="of-guilloche">
      {edge(w - inset * 2, 't', `translate(${inset} ${inset})`)}
      {edge(w - inset * 2, 'b', `translate(${inset} ${h - inset})`)}
      {edge(h - inset * 2, 'l', `translate(${inset} ${inset}) rotate(90)`)}
      {edge(h - inset * 2, 'r', `translate(${w - inset} ${inset}) rotate(90)`)}
      <rect x={inset - 9} y={inset - 9} width={w - inset * 2 + 18} height={h - inset * 2 + 18} fill="none" stroke={C.goldLo} strokeWidth="1" />
      <rect x={inset + 9} y={inset + 9} width={w - inset * 2 - 18} height={h - inset * 2 - 18} fill="none" stroke={C.goldLo} strokeWidth="1" />
    </svg>
  );
}
