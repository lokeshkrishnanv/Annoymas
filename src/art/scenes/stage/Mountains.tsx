import { useMemo, type CSSProperties } from 'react';

/*
 * Mountains (spec 5.8): forest silhouettes with zigzag snow caps; shadow flanks hatched in pine,
 * cap shadows hatched in ice. Light from the top-left. viewBox 1600 x 320, sliced from the bottom
 * so peaks keep their shape at every width.
 */

type Pt = readonly [number, number];

const BACK: readonly Pt[] = [
  [-20, 250], [90, 150], [170, 196], [300, 62], [420, 170], [520, 118], [640, 210], [770, 86],
  [890, 182], [990, 132], [1110, 214], [1240, 70], [1360, 176], [1470, 120], [1620, 220],
];
const FRONT: readonly Pt[] = [
  [-20, 300], [140, 232], [260, 262], [420, 206], [560, 256], [720, 214], [860, 266], [1030, 222],
  [1180, 258], [1330, 212], [1480, 252], [1620, 230],
];

function ridge(points: readonly Pt[], floor: number): string {
  return `M${points.map(([x, y]) => `${x} ${y}`).join(' L')} L1620 ${floor} L-20 ${floor} Z`;
}

/** Zigzag snow caps on every local peak that rises above `minHeight`. */
function caps(points: readonly Pt[], minHeight: number) {
  const out: { cap: string; shade: string }[] = [];
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    const [lx, ly] = points[i - 1];
    const [rx, ry] = points[i + 1];
    if (py > minHeight || py > ly || py > ry) continue;
    const t = 0.3;
    const a: Pt = [px + (lx - px) * t, py + (ly - py) * t];
    const b: Pt = [px + (rx - px) * t, py + (ry - py) * t];
    // zigzag from b back to a: four teeth
    const teeth = 4;
    const zig: string[] = [];
    for (let k = 1; k < teeth * 2; k++) {
      const u = k / (teeth * 2);
      const x = b[0] + (a[0] - b[0]) * u;
      const yBase = b[1] + (a[1] - b[1]) * u;
      const y = k % 2 ? yBase - 12 : yBase + 4;
      zig.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    out.push({
      cap: `M${px} ${py} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${zig.join(' L')} L${a[0].toFixed(1)} ${a[1].toFixed(1)} Z`,
      // right half of the cap is in shade
      shade: `M${px} ${py} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${(px + (b[0] - px) * 0.35).toFixed(1)} ${(b[1] - 2).toFixed(1)} Z`,
    });
  }
  return out;
}

/** Right-hand (shadow) flanks of the back range, as hatched wedges. */
function flanks(points: readonly Pt[]) {
  const out: string[] = [];
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    const [rx, ry] = points[i + 1];
    if (ry <= py) continue;
    const mx = px + (rx - px) * 0.55;
    out.push(`M${px} ${py} L${rx} ${ry} L${mx.toFixed(1)} ${(ry + 40).toFixed(1)} Z`);
  }
  return out;
}

export function Mountains({ className, style }: { className?: string; style?: CSSProperties }) {
  const art = useMemo(() => ({ caps: caps(BACK, 160), flanks: flanks(BACK) }), []);
  return (
    <svg className={className} style={style} viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <g transform="translate(1.3 1)">
        <path d={ridge(BACK, 330)} fill="#1F3D2B" />
        {art.flanks.map((d, i) => (
          <path key={`f${i}`} d={d} fill="url(#np-hatch-pine)" />
        ))}
        {art.caps.map((c, i) => (
          <g key={`c${i}`}>
            <path d={c.cap} fill="#FBF6EA" />
            <path d={c.shade} fill="url(#np-hatch-ice)" />
          </g>
        ))}
        <path d={ridge(FRONT, 330)} fill="#132A1E" />
      </g>
      <g fill="none" stroke="#2B1B12" strokeLinecap="round" strokeLinejoin="round">
        <path d={ridge(BACK, 330)} strokeWidth="2.6" />
        {art.caps.map((c, i) => (
          <path key={`cl${i}`} d={c.cap} strokeWidth="1.8" />
        ))}
        <path d={ridge(FRONT, 330)} strokeWidth="2.6" />
      </g>
    </svg>
  );
}
