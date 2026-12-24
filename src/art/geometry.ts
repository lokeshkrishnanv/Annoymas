/*
 * Shared geometry for printed objects (spec 4.3, 5.8, 5.9, 7.7).
 * Everything here is pure and deterministic: the same seed always gives the same edge,
 * so a torn memo does not re-tear on every render.
 */

/** Seeded PRNG (mulberry32). Returns a function producing floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (FNV-1a). Use it to seed per-id randomness (rotation, deckle). */
export function seedOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Seeded paper rotation in degrees within [-max, max] (spec 7.6: popups within 2deg, 3deg max). */
export function seededRotation(id: string, max = 2): number {
  const r = mulberry32(seedOf(id))();
  return Number(((r * 2 - 1) * max).toFixed(2));
}

/** Torn top edge for memo pads, as a CSS clip-path polygon (spec 4.3). */
export function tornEdge(seed: number, teeth = 20, depth = 7): string {
  const r = mulberry32(seed);
  const pts: string[] = [];
  for (let i = 0; i <= teeth; i++) {
    pts.push(`${((i / teeth) * 100).toFixed(2)}% ${(1 + r() * (depth - 1)).toFixed(1)}px`);
  }
  return `polygon(${pts.join(',')},100% 100%,0 100%)`;
}

/** Torn bottom edge (Contents page), as a CSS clip-path polygon. */
export function tornBottomEdge(seed: number, teeth = 24, depth = 9): string {
  const r = mulberry32(seed);
  const pts: string[] = ['0 0', '100% 0'];
  for (let i = teeth; i >= 0; i--) {
    pts.push(`${((i / teeth) * 100).toFixed(2)}% calc(100% - ${(1 + r() * (depth - 1)).toFixed(1)}px)`);
  }
  return `polygon(${pts.join(',')})`;
}

/**
 * Deckled edge on all four sides (letters, love letter, advent cards, calling card), as a CSS clip-path polygon.
 * Percent steps along each edge with a px wobble inwards, so it scales with the element and needs no ResizeObserver.
 */
export function deckle(seed: number, stepPct = 3.5, depth = 3): string {
  const r = mulberry32(seed);
  const n = Math.max(4, Math.round(100 / stepPct));
  const off = () => (0.4 + r() * (depth - 0.4)).toFixed(2);
  const pts: string[] = [];
  for (let i = 0; i < n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${off()}px`);
  for (let i = 0; i < n; i++) pts.push(`calc(100% - ${off()}px) ${((i / n) * 100).toFixed(2)}%`);
  for (let i = n; i > 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% calc(100% - ${off()}px)`);
  for (let i = n; i > 0; i--) pts.push(`${off()}px ${((i / n) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(',')})`;
}

/** Serrated telegraph-tape end (spec 4.3). */
export const SERRATED_TAPE_CLIP =
  'polygon(0 0,100% 0,98.6% 18%,100% 36%,98.4% 54%,100% 72%,98.7% 88%,100% 100%,0 100%)';

/** Perforated postage-stamp outline as an SVG path (spec 4.3). */
export function perforatedRect(w: number, h: number, r = 3, gap = 10): string {
  const nx = Math.max(1, Math.floor(w / gap));
  const ny = Math.max(1, Math.floor(h / gap));
  const sx = w / nx;
  const sy = h / ny;
  let d = 'M0 0';
  for (let i = 0; i < nx; i++) {
    const c = i * sx + sx / 2;
    d += ` H${(c - r).toFixed(2)} a${r} ${r} 0 0 0 ${2 * r} 0`;
  }
  d += ` H${w}`;
  for (let i = 0; i < ny; i++) {
    const c = i * sy + sy / 2;
    d += ` V${(c - r).toFixed(2)} a${r} ${r} 0 0 0 0 ${2 * r}`;
  }
  d += ` V${h}`;
  for (let i = nx - 1; i >= 0; i--) {
    const c = i * sx + sx / 2;
    d += ` H${(c + r).toFixed(2)} a${r} ${r} 0 0 0 ${-2 * r} 0`;
  }
  d += ' H0';
  for (let i = ny - 1; i >= 0; i--) {
    const c = i * sy + sy / 2;
    d += ` V${(c + r).toFixed(2)} a${r} ${r} 0 0 0 0 ${-2 * r}`;
  }
  return d + ' Z';
}

/** Point on a circle. Degrees are measured clockwise from 12 o'clock. */
export function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** SVG arc path between two angles (degrees clockwise from 12 o'clock). Used for gauge zones and bezels. */
export function gaugeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} ${sweep} ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

/** Closed annular sector (a band between two radii), for gauge zone fills. */
export function annularSector(cx: number, cy: number, rOuter: number, rInner: number, startDeg: number, endDeg: number): string {
  const a = polar(cx, cy, rOuter, startDeg);
  const b = polar(cx, cy, rOuter, endDeg);
  const c = polar(cx, cy, rInner, endDeg);
  const d = polar(cx, cy, rInner, startDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const f = (n: number) => n.toFixed(2);
  return `M ${f(a.x)} ${f(a.y)} A ${rOuter} ${rOuter} 0 ${large} 1 ${f(b.x)} ${f(b.y)} L ${f(c.x)} ${f(c.y)} A ${rInner} ${rInner} 0 ${large} 0 ${f(d.x)} ${f(d.y)} Z`;
}

/** Brass gear outline (spec 5.9): `teeth` trapezoid teeth between rRoot and rTip, centred on (cx, cy). */
export function gearPath(cx: number, cy: number, teeth: number, rRoot: number, rTip: number, toothFrac = 0.45): string {
  const step = 360 / teeth;
  const half = (step * toothFrac) / 2;
  const flank = half * 0.55;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const c = i * step;
    const p1 = polar(cx, cy, rRoot, c - half - flank);
    const p2 = polar(cx, cy, rTip, c - half + flank * 0.2);
    const p3 = polar(cx, cy, rTip, c + half - flank * 0.2);
    const p4 = polar(cx, cy, rRoot, c + half + flank);
    parts.push(`${i === 0 ? 'M' : 'L'} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} L ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} L ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`);
  }
  return parts.join(' ') + ' Z';
}

/** Slightly wobbly hand-inked circle drawn as four arcs (spec 6: icons and seals). */
export function inkCircle(cx: number, cy: number, r: number, seed = 1, wobble = 0.5): string {
  const rnd = mulberry32(seed);
  const pts = [0, 90, 180, 270].map((deg) => polar(cx, cy, r + (rnd() * 2 - 1) * wobble, deg));
  const f = (n: number) => n.toFixed(2);
  let d = `M ${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 1; i <= 4; i++) {
    const p = pts[i % 4];
    const rr = r + (rnd() * 2 - 1) * wobble;
    d += ` A ${f(rr)} ${f(rr)} 0 0 1 ${f(p.x)} ${f(p.y)}`;
  }
  return d + ' Z';
}
