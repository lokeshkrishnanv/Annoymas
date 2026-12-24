import { useMemo, type CSSProperties } from 'react';
import { mulberry32, seedOf } from '../art/geometry';
import { useSvgId } from '../art/svgId';
import { cx } from './kit';

/*
 * Scene art for the interstitials and the Proclamation (owner: overlays-visuals).
 * Inline SVG, cocoa line work over flat spot fills, light from the top-left (spec 5.1).
 */

const INK = '#2B1B12';

/* ---------------------------------------------------------------------------------------------- N03 shop window */

/** The shop window behind glass: forest wall, walnut shelves, a few wrapped presents and lamp light. */
export function ShopInterior() {
  const boxes: [number, number, number, number, string, string][] = [
    // x, y(bottom), w, h, fill, ribbon
    [70, 136, 46, 40, '#B23A30', '#B98A3E'],
    [126, 136, 34, 54, '#FBF6EA', '#B23A30'],
    [172, 136, 58, 30, '#B98A3E', '#1F3D2B'],
    [300, 136, 40, 46, '#6B1E2B', '#B98A3E'],
    [352, 136, 56, 36, '#B23A30', '#FBF6EA'],
    [420, 136, 36, 50, '#B98A3E', '#B23A30'],
    [92, 236, 60, 34, '#FBF6EA', '#B23A30'],
    [166, 236, 40, 52, '#B23A30', '#B98A3E'],
    [330, 236, 50, 40, '#1F3D2B', '#B98A3E'],
    [392, 236, 44, 30, '#B98A3E', '#6B1E2B'],
    [450, 236, 36, 46, '#B23A30', '#FBF6EA'],
  ];
  return (
    <g>
      <rect x="0" y="0" width="560" height="340" fill="#1F3D2B" />
      <rect x="0" y="0" width="560" height="340" fill="url(#np-hatch-pine)" opacity=".6" />
      {/* lamp pools: stepped flat light */}
      <path d="M150 0 L60 160 H240 Z" fill="#DDBA72" opacity=".12" />
      <path d="M150 0 L95 160 H205 Z" fill="#DDBA72" opacity=".12" />
      <path d="M400 0 L310 160 H490 Z" fill="#DDBA72" opacity=".12" />
      <path d="M400 0 L345 160 H455 Z" fill="#DDBA72" opacity=".12" />
      {[136, 236].map((y) => (
        <g key={y}>
          <rect x="30" y={y} width="500" height="12" fill="#5A3A28" stroke={INK} strokeWidth="2" />
          <rect x="30" y={y + 12} width="500" height="6" fill="#3B2618" />
        </g>
      ))}
      {boxes.map(([x, y, w, h, fill, rib], i) => (
        <g key={i}>
          <rect x={x} y={y - h} width={w} height={h} fill={fill} stroke={INK} strokeWidth="2" />
          <rect x={x + w / 2 - w * 0.08} y={y - h} width={w * 0.16} height={h} fill={rib} stroke={INK} strokeWidth="1.2" />
          <path
            d={`M${x + w / 2} ${y - h} c-8 -10 -16 -2 -10 2 c4 2 8 0 10 -2 c2 2 6 4 10 2 c6 -4 -2 -12 -10 -2 Z`}
            fill={rib}
            stroke={INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
      ))}
      {/* a little price tag hanging from a shelf: what is left of the stock */}
      <path d="M262 148 L262 162" stroke={INK} strokeWidth="1.4" />
      <path d="M252 162 H272 V178 H252 Z" fill="#C29A6B" stroke={INK} strokeWidth="1.6" />
      <path d="M256 168 H268 M256 172 H264" stroke={INK} strokeWidth="1.1" />
      <rect x="0" y="300" width="560" height="40" fill="#5A3A28" stroke={INK} strokeWidth="2" />
    </g>
  );
}

/** Fourteen slats alternating ivory and aged, 1 px cocoa lines, a burgundy kick-plate with a brass pull. */
export function BlindSlats({ height = 340 }: { height?: number }) {
  const kick = 26;
  const slat = (height - kick) / 14;
  return (
    <g>
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x="0" y={i * slat} width="560" height={slat} fill={i % 2 ? '#E6D6B5' : '#F4EAD5'} />
      ))}
      <g stroke={INK} strokeWidth="1">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1="0" x2="560" y1={(i + 1) * slat} y2={(i + 1) * slat} />
        ))}
      </g>
      {/* soft shading on the right third: hatch, never a gradient */}
      <rect x="400" y="0" width="160" height={height - kick} fill="url(#np-hatch-fine)" opacity=".18" />
      <rect x="0" y={height - kick} width="560" height={kick} fill="#6B1E2B" stroke={INK} strokeWidth="2" />
      <path d={`M4 ${height - kick + 5} H556`} stroke="#8A2B3B" strokeWidth="2" />
      <circle cx="280" cy={height - kick / 2} r="6" fill="#B98A3E" stroke={INK} strokeWidth="1.8" />
    </g>
  );
}

/** Red and snow striped awning with a scalloped valance (shop front). */
export function Awning({ className, style }: { className?: string; style?: CSSProperties }) {
  const n = 12;
  const w = 640 / n;
  return (
    <svg className={className} style={style} viewBox="0 0 640 70" preserveAspectRatio="none" aria-hidden="true">
      <g transform="translate(1.3 1)">
        {Array.from({ length: n }, (_, i) => (
          <path
            key={i}
            d={`M${i * w} 0 H${(i + 1) * w} V44 Q${(i + 0.5) * w} 66 ${i * w} 44 Z`}
            fill={i % 2 ? '#FBF6EA' : '#B23A30'}
          />
        ))}
        <rect x="0" y="0" width="640" height="10" fill="#6B1E2B" />
      </g>
      <g fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round">
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={`M${i * w} 0 V44 Q${(i + 0.5) * w} 66 ${(i + 1) * w} 44 V0`} />
        ))}
        <path d="M0 10 H640" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------- N06 the velvet rope */

/** Two brass stanchions with a burgundy velvet rope. `open` unhooks the right end and lets it swing down. */
export function VelvetRope({ open, className, style }: { open: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg className={cx('ov-rope', open && 'ov-rope--open', className)} style={style} viewBox="0 0 560 250" aria-hidden="true">
      <ellipse cx="70" cy="238" rx="50" ry="8" fill={INK} opacity=".22" />
      <ellipse cx="490" cy="238" rx="50" ry="8" fill={INK} opacity=".22" />
      <Stanchion x={70} />
      <Stanchion x={490} />
      <g className="ov-rope__swing">
        <path d="M76 70 C180 160 380 160 484 70" fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" />
        <path d="M76 70 C180 160 380 160 484 70" fill="none" stroke="#6B1E2B" strokeWidth="14" strokeLinecap="round" />
        <path d="M90 82 C190 156 370 156 470 82" fill="none" stroke="#8A2B3B" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 70 C180 160 380 160 484 70" fill="none" stroke="#4A1520" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
        {/* brass snap hooks */}
        <g fill="#B98A3E" stroke={INK} strokeWidth="2">
          <path d="M70 62 h14 v14 h-14 z" />
          <path d="M476 62 h14 v14 h-14 z" />
        </g>
      </g>
    </svg>
  );
}

function Stanchion({ x }: { x: number }) {
  return (
    <g>
      <g transform="translate(1.3 1)">
        <path d={`M${x - 40} 236 C${x - 40} 222 ${x + 40} 222 ${x + 40} 236 Z`} fill="#B98A3E" />
        <rect x={x - 7} y="70" width="14" height="156" fill="#B98A3E" />
        <rect x={x - 3} y="74" width="3" height="148" fill="#DDBA72" />
        <circle cx={x} cy="54" r="15" fill="#B98A3E" />
        <path d={`M${x - 10} 48 A 11 11 0 0 1 ${x - 1} 41`} stroke="#DDBA72" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x={x - 11} y="66" width="22" height="8" fill="#7C5A24" />
      </g>
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
        <path d={`M${x - 40} 236 C${x - 40} 222 ${x + 40} 222 ${x + 40} 236 Z`} />
        <rect x={x - 7} y="70" width="14" height="156" />
        <circle cx={x} cy="54" r="15" />
        <rect x={x - 11} y="66" width="22" height="8" strokeWidth="2" />
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------------------------------------- N04 the counter */

/** One split-flap card (snow) with a cocoa numeral; `flip` replays the 240 ms flap. */
export function FlapDigits({ text, flipKey, className }: { text: string; flipKey: number; className?: string }) {
  const chars = text.padStart(3, ' ').slice(-3).split('');
  return (
    <span className={cx('ov-flaps', className)} aria-hidden="true">
      {chars.map((c, i) => (
        <span key={`${flipKey}-${i}`} className="ov-flap" style={{ animationDelay: `${i * 60}ms` }}>
          <span className="ov-flap__char">{c === ' ' ? '\u00a0' : c}</span>
        </span>
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------------------------------------- N11 */

/** Tiny elf boot prints walking off the page: curl-toe soles, alternating left and right. */
export function BootPrints({ count = 9, className, style }: { count?: number; className?: string; style?: CSSProperties }) {
  const prints = useMemo(() => {
    const r = mulberry32(seedOf('boot-prints'));
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const x = 20 + t * 460;
      const y = 150 - Math.sin(t * Math.PI * 0.9) * 70 + (i % 2 ? 14 : -14);
      const rot = -18 + Math.cos(t * Math.PI) * 12 + (r() * 6 - 3);
      return { x, y, rot, left: i % 2 === 0, o: 0.85 - t * 0.35 };
    });
  }, [count]);
  return (
    <svg className={className} style={style} viewBox="0 0 520 220" aria-hidden="true">
      {prints.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot + 90}) scale(${p.left ? 1 : -1} 1)`} opacity={p.o} className="ov-boot" style={{ animationDelay: `${i * 140}ms` }}>
          {/* sole, with the toe curl */}
          <path d="M-5 8 C-6 2 -6 -6 -3 -10 C0 -14 5 -12 5 -6 C5 0 4 4 4 8 C4 12 -5 12 -5 8 Z" fill={INK} />
          <path d="M-2 -12 C-1 -17 4 -19 6 -16" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-4 14 C-4 11 3 11 3 14 C3 17 -4 17 -4 14 Z" fill={INK} />
        </g>
      ))}
    </svg>
  );
}

/** A jagged torn stub: what is left of a page after an elf has borrowed it. Percent widths so it scales. */
export function useTornStubClip(seed: string): string {
  return useMemo(() => {
    const r = mulberry32(seedOf(seed));
    const pts: string[] = ['0 0'];
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const y = (i / n) * 100;
      const x = 18 + r() * 34 + (i % 2 ? 10 : 0);
      pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    }
    pts.push('0 100%');
    return `polygon(${pts.join(',')})`;
  }, [seed]);
}

/** The striped sock (spec 5.10: the detour surprise). Red and snow stripes, a gold toe bell. */
export function Sock({ size = 150, className, style }: { size?: number; className?: string; style?: CSSProperties }) {
  const clip = useSvgId('sock-clip');
  const outline = 'M46 8 H96 V92 C96 102 102 108 112 116 C124 126 128 144 116 154 C104 164 84 160 70 150 L34 124 C22 115 22 100 30 92 C38 84 46 80 46 70 Z';
  return (
    <svg className={className} style={style} width={size} height={size * (170 / 140)} viewBox="0 0 140 170" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={outline} />
        </clipPath>
      </defs>
      <ellipse cx="76" cy="164" rx="44" ry="5" fill={INK} opacity=".18" />
      <g transform="translate(1.3 1)">
        <path d={outline} fill="#FBF6EA" />
        <g clipPath={`url(#${clip})`}>
          {[22, 44, 66, 88, 110, 132].map((y) => (
            <path key={y} d={`M0 ${y} L140 ${y - 14} V${y - 2} L0 ${y + 12} Z`} fill="#B23A30" />
          ))}
          {/* heel and toe patches */}
          <path d="M96 92 C96 102 102 108 112 116 C116 120 118 126 118 132 C108 128 98 118 92 106 Z" fill="#1F3D2B" />
          <path d="M70 150 L34 124 C26 118 24 108 28 100 C40 110 56 128 78 146 Z" fill="#1F3D2B" />
          <rect x="0" y="0" width="140" height="22" fill="#E6D6B5" />
          <path d="M100 0 V170" stroke="none" />
          <path d="M84 8 H96 V92 C96 102 102 108 112 116 C124 126 128 144 116 154 L104 150 C112 140 108 126 98 118 C90 110 84 102 84 92 Z" fill="url(#np-hatch-ink)" opacity=".35" />
        </g>
      </g>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={outline} strokeWidth="2.6" />
        <path d="M46 22 H96" strokeWidth="1.8" />
        <path d="M52 12 V20 M60 12 V20 M68 12 V20 M76 12 V20 M84 12 V20 M92 12 V20" strokeWidth="1" />
      </g>
      <circle cx="30" cy="112" r="6" fill="#B98A3E" stroke={INK} strokeWidth="1.8" />
      <path d="M26 114 H34" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------- N11b */

/** Rudolph asleep on the snow: lying side-on, chin on his hooves, nose dimmed, eyes shut. */
export function SleepingRudolph({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 260 150" aria-hidden="true">
      <ellipse cx="128" cy="138" rx="112" ry="9" fill={INK} opacity=".16" />
      <g transform="translate(1.3 1)">
        {/* body lying down */}
        <path d="M70 130 C60 102 84 80 128 80 C176 80 214 92 222 116 C226 128 220 134 208 134 H78 Z" fill="#7A4E33" />
        <path d="M150 82 C190 86 216 98 222 116 C226 128 220 134 208 134 H170 C190 120 186 98 150 82 Z" fill="#5A3A28" />
        <path d="M110 130 C112 116 132 108 160 112 C176 114 182 124 180 132 Z" fill="#E6D6B5" />
        {/* tucked legs and hooves */}
        <path d="M86 132 C80 128 66 130 56 134 L56 138 H92 Z" fill="#7A4E33" />
        <path d="M50 133 h10 v6 h-10 z" fill="#3B2618" />
        {/* tail */}
        <path d="M220 104 C232 98 238 106 232 112 C228 114 224 112 220 110 Z" fill="#FBF6EA" />
        {/* head resting low on the left */}
        <path d="M22 116 C18 100 30 86 50 86 C66 86 80 92 90 104 C96 112 92 124 82 126 C64 130 40 132 30 128 C26 126 23 122 22 116 Z" fill="#7A4E33" />
        <path d="M30 128 C40 132 64 130 82 126 C76 120 62 118 46 120 C38 121 33 124 30 128 Z" fill="#5A3A28" />
        {/* ear */}
        <path d="M62 90 C66 76 76 70 86 70 C82 80 76 88 66 94 Z" fill="#7A4E33" />
        <path d="M66 89 C70 80 76 76 82 75 C79 81 74 86 68 90 Z" fill="#E8B593" />
        {/* the nose, dimmed for the nap */}
        <circle cx="22" cy="114" r="8.5" fill="#6B1E2B" />
      </g>
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 130 C60 102 84 80 128 80 C176 80 214 92 222 116 C226 128 220 134 208 134 H78" strokeWidth="2.6" />
        <path d="M110 130 C112 116 132 108 160 112 C176 114 182 124 180 132" strokeWidth="1.6" />
        <path d="M86 132 C80 128 66 130 56 134 L56 138 H92" strokeWidth="2" />
        <path d="M50 133 h10 v6 h-10 z" strokeWidth="1.6" />
        <path d="M220 104 C232 98 238 106 232 112 C228 114 224 112 220 110" strokeWidth="1.8" />
        <path d="M22 116 C18 100 30 86 50 86 C66 86 80 92 90 104 C96 112 92 124 82 126 C64 130 40 132 30 128 C26 126 23 122 22 116 Z" strokeWidth="2.4" />
        <path d="M62 90 C66 76 76 70 86 70 C82 80 76 88 66 94" strokeWidth="2" />
        {/* antlers, drawn twice: cocoa then aged */}
        {['M72 84 C70 66 64 52 52 40 M66 64 C58 60 52 54 48 46 M62 56 C66 48 70 44 70 36', 'M86 86 C92 70 104 60 118 54 M100 66 C108 66 114 60 118 54 M96 62 C94 54 96 48 100 42'].map((d) => (
          <g key={d}>
            <path d={d} stroke={INK} strokeWidth="9" />
            <path d={d} stroke="#E6D6B5" strokeWidth="5.2" />
          </g>
        ))}
        {/* closed eye and a sleepy mouth */}
        <path d="M44 104 Q50 108 57 104" strokeWidth="2.2" />
        <path d="M44 104 l-2 3 M49 106.4 l-1 3.2 M54 106 l0 3.2" strokeWidth="1.2" />
        <path d="M30 124 q6 2 10 0" strokeWidth="1.5" />
        <circle cx="22" cy="114" r="8.5" strokeWidth="1.8" />
        {/* harness with a gold bell */}
        <path d="M92 108 C100 96 112 90 124 90" stroke="#6B1E2B" strokeWidth="6" />
        <path d="M92 108 C100 96 112 90 124 90" strokeWidth="1.2" />
      </g>
      <circle cx="104" cy="100" r="5" fill="#B98A3E" stroke={INK} strokeWidth="1.6" />
      <g className="ov-zzz" fontFamily="var(--font-hand)" fontWeight="700" fill={INK}>
        <text x="66" y="40" fontSize="22">Z</text>
        <text x="86" y="22" fontSize="16">z</text>
        <text x="100" y="10" fontSize="12">z</text>
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------- the Proclamation */

/** The beacon lamp: brass base, red glass dome, and the rotating red light wedge (it rotates, it never strobes). */
export function Beacon({ still = false, className, style }: { still?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <div className={cx('ov-beacon', still && 'ov-beacon--still', className)} style={style} aria-hidden="true">
      <svg className="ov-beacon__wedge" viewBox="-1000 -1000 2000 2000">
        <path d="M0 0 L1000 -150 L1000 150 Z" fill="#B23A30" opacity=".2" />
        <path d="M0 0 L1000 -70 L1000 70 Z" fill="#B23A30" opacity=".12" />
        <path d="M0 0 L-1000 150 L-1000 -150 Z" fill="#B23A30" opacity=".2" />
        <path d="M0 0 L-1000 70 L-1000 -70 Z" fill="#B23A30" opacity=".12" />
      </svg>
      <svg className="ov-beacon__lamp" viewBox="0 0 80 84">
        <g transform="translate(1.3 1)">
          <path d="M10 70 H70 V80 H10 Z" fill="#B98A3E" />
          <path d="M16 62 H64 V70 H16 Z" fill="#7C5A24" />
          <path d="M18 62 C18 32 28 18 40 18 C52 18 62 32 62 62 Z" fill="#B23A30" />
          <path d="M44 20 C56 26 62 40 62 62 H52 C52 44 50 30 44 20 Z" fill="#6B1E2B" />
          <path d="M25 52 C25 36 30 27 37 24" stroke="#CF6A57" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="36" y="10" width="8" height="8" fill="#B98A3E" />
        </g>
        <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M10 70 H70 V80 H10 Z" />
          <path d="M16 62 H64 V70 H16 Z" />
          <path d="M18 62 C18 32 28 18 40 18 C52 18 62 32 62 62" />
          <path d="M24 40 H56 M20 52 H60" strokeWidth="1.2" />
          <rect x="36" y="10" width="8" height="8" />
        </g>
      </svg>
    </div>
  );
}

/** The walnut roller bar with brass caps that rides the bottom edge of an unrolling broadside. */
export function RollerBar({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 800 30" preserveAspectRatio="none" aria-hidden="true">
      <rect x="22" y="5" width="756" height="20" fill="#5A3A28" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <rect x="22" y="8" width="756" height="4" fill="#7A4E33" />
      <rect x="22" y="19" width="756" height="4" fill="#3B2618" />
      <rect x="0" y="1" width="26" height="28" rx="3" fill="#B98A3E" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <rect x="774" y="1" width="26" height="28" rx="3" fill="#B98A3E" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <rect x="4" y="4" width="6" height="22" fill="#DDBA72" />
      <rect x="778" y="4" width="6" height="22" fill="#DDBA72" />
    </svg>
  );
}

/** Wax seal (spec 4.4): a nine-bump burgundy blob, Velvet Shadow inner ring, monogram embossed twice. */
export function WaxSealArt({ size = 96, monogram = 'SC', tone = 'burgundy', className, style }: { size?: number; monogram?: string; tone?: 'burgundy' | 'red'; className?: string; style?: CSSProperties }) {
  const d = useMemo(() => {
    const pts: string[] = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 0.5) / n) * Math.PI * 2;
      const a2 = ((i + 1) / n) * Math.PI * 2;
      const p0 = [50 + Math.cos(a0) * 40, 50 + Math.sin(a0) * 40];
      const c = [50 + Math.cos(a1) * 50, 50 + Math.sin(a1) * 50];
      const p2 = [50 + Math.cos(a2) * 40, 50 + Math.sin(a2) * 40];
      if (i === 0) pts.push(`M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`);
      pts.push(`Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`);
    }
    return pts.join(' ') + ' Z';
  }, []);
  const base = tone === 'red' ? '#B23A30' : '#6B1E2B';
  const lo = tone === 'red' ? '#6B1E2B' : '#4A1520';
  const hi = tone === 'red' ? '#CF6A57' : '#8A2B3B';
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="54" cy="94" rx="34" ry="4" fill={INK} opacity=".18" />
      <g transform="translate(1.3 1)">
        <path d={d} fill={base} />
        <path d="M62 14 C80 22 90 38 88 58 C86 74 74 86 60 90 C72 78 78 64 76 48 C74 34 70 22 62 14 Z" fill={lo} opacity=".8" />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="27" fill="none" stroke={lo} strokeWidth="3" />
      <path d="M30 34 A 26 26 0 0 1 44 25" fill="none" stroke={hi} strokeWidth="3" strokeLinecap="round" />
      <text x="49" y="59" textAnchor="middle" fontFamily="var(--font-fell)" fontSize="26" fill={hi}>
        {monogram}
      </text>
      <text x="51" y="61" textAnchor="middle" fontFamily="var(--font-fell)" fontSize="26" fill={lo}>
        {monogram}
      </text>
      <text x="50" y="60" textAnchor="middle" fontFamily="var(--font-fell)" fontSize="26" fill={base}>
        {monogram}
      </text>
    </svg>
  );
}

/** The candlestick telephone receiver Tinsel holds in a panic (brass, cocoa cord). */
export function Receiver({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 60 40" aria-hidden="true">
      <path d="M8 30 C2 22 6 10 16 8 L44 6 C54 6 58 16 54 24" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M8 30 C2 22 6 10 16 8 L44 6 C54 6 58 16 54 24" fill="none" stroke="#B98A3E" strokeWidth="5" strokeLinecap="round" />
      <circle cx="10" cy="30" r="8" fill="#B98A3E" stroke={INK} strokeWidth="2.2" />
      <circle cx="53" cy="27" r="7" fill="#B98A3E" stroke={INK} strokeWidth="2.2" />
      <path d="M5 26 A 6 6 0 0 1 10 23" fill="none" stroke="#DDBA72" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------- page furniture */

/** Printer's crop marks in the four corners and registration targets at the edge midpoints (unprinted proof). */
export function CropMarks({ className }: { className?: string }) {
  const corner = (t: string) => (
    <g transform={t} stroke={INK} strokeWidth="1.2" fill="none">
      <path d="M0 18 H14 M18 0 V14" />
    </g>
  );
  const target = (x: string, y: string) => (
    <svg x={x} y={y} width="24" height="24" viewBox="0 0 24 24" overflow="visible">
      <g stroke={INK} strokeWidth="1" fill="none">
        <circle cx="0" cy="0" r="7" />
        <path d="M-11 0 H11 M0 -11 V11" />
      </g>
    </svg>
  );
  return (
    <svg className={className} width="100%" height="100%" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {corner('translate(10 10)')}
      <svg x="100%" y="0" overflow="visible">
        {corner('translate(-10 10) scale(-1 1)')}
      </svg>
      <svg x="0" y="100%" overflow="visible">
        {corner('translate(10 -10) scale(1 -1)')}
      </svg>
      <svg x="100%" y="100%" overflow="visible">
        {corner('translate(-10 -10) scale(-1 -1)')}
      </svg>
      {target('50%', '14')}
      {target('14', '50%')}
      <svg x="100%" y="50%" overflow="visible">
        <g transform="translate(-14 0)" stroke={INK} strokeWidth="1" fill="none">
          <circle cx="0" cy="0" r="7" />
          <path d="M-11 0 H11 M0 -11 V11" />
        </g>
      </svg>
    </svg>
  );
}
