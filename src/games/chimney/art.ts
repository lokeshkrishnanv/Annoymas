import { mulberry32 } from '../../art/geometry';
import {
  F_BIG,
  F_GOLD,
  F_HAND,
  F_MINUS,
  K_COAL,
  K_GOLD,
  K_TRENCH,
  P_FLECK,
  P_SNOW,
  PRESENT_LOOKS,
  TRENCH_LOOKS,
  TUNING,
  type Dims,
  type Item,
  type Sim,
} from './sim';

/*
 * Canvas art for THE CHIMNEY DROP, in the Press ink style: 2 px cocoa outlines, flat palette fills,
 * light from the top left, hatching for shade (spec 5.1, 5.6, 5.8). Everything expensive (the night
 * rooftop, every present, the coal, the sack) is drawn once into small sprite canvases at the device
 * pixel ratio. drawFrame() then only blits and transforms, so the loop allocates nothing.
 */

export const INK = '#2B1B12';
const SNOW = '#FBF6EA';
const AGED = '#E6D6B5';
const KRAFT = '#C29A6B';
const WALNUT = '#5A3A28';
const UMBER = '#3B2618';
const NIGHT = '#1C120C';
const SADDLE = '#7A4E33';
const FOREST = '#1F3D2B';
const PINE = '#132A1E';
const SPRUCE = '#3E6B4C';
const BURGUNDY = '#6B1E2B';
const VLO = '#4A1520';
const VHI = '#8A2B3B';
const RED = '#B23A30';
const BRICK = '#CF6A57';
const PENCIL = '#E07A68';
const GOLD = '#B98A3E';
const GOLDHI = '#DDBA72';
const GOLDLO = '#7C5A24';
const ICE = '#A8C8D6';

type Ctx = CanvasRenderingContext2D;

export interface Sprite {
  c: HTMLCanvasElement;
  /** Logical size and anchor (the point placed at the item position). */
  w: number;
  h: number;
  ax: number;
  ay: number;
}

export interface ChimneyArt {
  d: Dims;
  dpr: number;
  bg: HTMLCanvasElement;
  presents: Sprite[];
  coal: Sprite;
  trench: Sprite[];
  gold: Sprite;
  cutout: Sprite;
  mitten: Sprite;
  sack: Sprite;
  /** Mouth centre of the sack sprite, in sprite logical px. */
  sackMouthY: number;
}

/* ---------------------------------------------------------------- helpers */

function makeCanvas(w: number, h: number, dpr: number): { c: HTMLCanvasElement; x: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * dpr));
  c.height = Math.max(1, Math.ceil(h * dpr));
  const x = c.getContext('2d');
  if (!x) throw new Error('2d context unavailable');
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.lineJoin = 'round';
  x.lineCap = 'round';
  return { c, x };
}

function poly(x: Ctx, pts: readonly number[]): void {
  x.beginPath();
  x.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]);
  x.closePath();
}

function fillPoly(x: Ctx, pts: readonly number[], fill: string): void {
  poly(x, pts);
  x.fillStyle = fill;
  x.fill();
}

function strokePoly(x: Ctx, pts: readonly number[], w: number, color = INK): void {
  poly(x, pts);
  x.lineWidth = w;
  x.strokeStyle = color;
  x.stroke();
}

/** Parallel hatch lines over a box (call inside a clip). */
function hatch(x: Ctx, x0: number, y0: number, x1: number, y1: number, gap: number, deg: number, color: string, w: number, alpha = 1): void {
  const a = (deg * Math.PI) / 180;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const r = Math.hypot(x1 - x0, y1 - y0) / 2 + gap;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  x.save();
  x.globalAlpha = alpha;
  x.strokeStyle = color;
  x.lineWidth = w;
  x.beginPath();
  for (let o = -r; o <= r; o += gap) {
    const px = cx - dy * o;
    const py = cy + dx * o;
    x.moveTo(px - dx * r, py - dy * r);
    x.lineTo(px + dx * r, py + dy * r);
  }
  x.stroke();
  x.restore();
}

function clipPoly(x: Ctx, pts: readonly number[]): void {
  poly(x, pts);
  x.clip();
}

function asterisk(x: Ctx, cx: number, cy: number, r: number): void {
  x.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
    x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  x.stroke();
}

/* ---------------------------------------------------------------- presents */

interface Look {
  base: string;
  hi: string;
  sh: string;
  rib: string;
  ribSh: string;
  shape: 0 | 1 | 2;
  stripes?: string;
  twine?: boolean;
  snowy?: boolean;
}

/* Base / ribbon pairs from spec 5.6 (the gold/forest pair is left out so the golden bonus stays unmistakable). */
const LOOKS: Look[] = [
  { base: RED, hi: BRICK, sh: BURGUNDY, rib: GOLD, ribSh: GOLDLO, shape: 0 },
  { base: FOREST, hi: SPRUCE, sh: PINE, rib: SNOW, ribSh: AGED, shape: 1 },
  { base: BURGUNDY, hi: VHI, sh: VLO, rib: GOLD, ribSh: GOLDLO, shape: 2, stripes: VLO },
  { base: SNOW, hi: SNOW, sh: AGED, rib: RED, ribSh: BURGUNDY, shape: 0, snowy: true },
  { base: KRAFT, hi: AGED, sh: SADDLE, rib: BURGUNDY, ribSh: VLO, shape: 2, twine: true },
  { base: RED, hi: BRICK, sh: BURGUNDY, rib: GOLD, ribSh: GOLDLO, shape: 1 },
  { base: SNOW, hi: SNOW, sh: AGED, rib: RED, ribSh: BURGUNDY, shape: 1, snowy: true },
  { base: FOREST, hi: SPRUCE, sh: PINE, rib: SNOW, ribSh: AGED, shape: 0 },
  { base: BURGUNDY, hi: VHI, sh: VLO, rib: GOLD, ribSh: GOLDLO, shape: 0 },
  { base: KRAFT, hi: AGED, sh: SADDLE, rib: BURGUNDY, ribSh: VLO, shape: 0, twine: true },
  { base: RED, hi: BRICK, sh: BURGUNDY, rib: GOLD, ribSh: GOLDLO, shape: 2, stripes: BURGUNDY },
  { base: SNOW, hi: SNOW, sh: AGED, rib: RED, ribSh: BURGUNDY, shape: 2, snowy: true },
];

function shapeDims(S: number, shape: 0 | 1 | 2): { w: number; h: number; dd: number } {
  if (shape === 1) return { w: 0.6 * S, h: 0.96 * S, dd: 0.3 * S };
  if (shape === 2) return { w: 0.98 * S, h: 0.48 * S, dd: 0.38 * S };
  return { w: 0.78 * S, h: 0.7 * S, dd: 0.34 * S };
}

interface BoxOpts {
  jitter?: () => number;
  ribbonShift?: number;
  noBow?: boolean;
  flatBow?: boolean;
}

/** Oblique 3/4 present (spec 5.6): front, top and side faces, ribbon bands 16% of w, a two-loop bow. */
function drawBox(x: Ctx, ox: number, oy: number, S: number, w: number, h: number, dd: number, L: Look, o: BoxOpts = {}): void {
  const j = o.jitter ?? (() => 0);
  const p = (px: number, py: number): [number, number] => [ox + px + j(), oy + py + j()];
  const A = p(0, 0.5 * dd);
  const B = p(0.6 * dd, 0);
  const Cc = p(w + 0.6 * dd, 0);
  const D = p(w, 0.5 * dd);
  const E = p(w + 0.6 * dd, h);
  const F = p(w, 0.5 * dd + h);
  const G = p(0, 0.5 * dd + h);
  const front = [A[0], A[1], D[0], D[1], F[0], F[1], G[0], G[1]];
  const top = [A[0], A[1], B[0], B[1], Cc[0], Cc[1], D[0], D[1]];
  const side = [D[0], D[1], Cc[0], Cc[1], E[0], E[1], F[0], F[1]];

  fillPoly(x, front, L.base);
  fillPoly(x, top, L.hi);
  fillPoly(x, side, L.sh);

  // Wrap pattern and side shade.
  if (L.stripes) {
    x.save();
    clipPoly(x, front);
    hatch(x, ox, oy, ox + w, oy + dd + h, 7, 45, L.stripes, 3, 0.9);
    x.restore();
  }
  x.save();
  clipPoly(x, side);
  if (L.snowy) hatch(x, ox + w, oy, ox + w + dd, oy + h + dd, 5, -35, ICE, 1.3, 1);
  else hatch(x, ox + w, oy, ox + w + dd, oy + h + dd, 3.2, 38, INK, 0.9, 0.35);
  x.restore();
  if (L.snowy) {
    x.save();
    clipPoly(x, front);
    hatch(x, ox + w * 0.62, oy + dd * 0.5 + h * 0.55, ox + w, oy + dd + h, 5, -35, ICE, 1.2, 0.9);
    x.restore();
  }

  // Ribbon bands.
  const rb = (L.twine ? 0.06 : 0.08) * w;
  const cx = w / 2 + (o.ribbonShift ?? 0);
  const rbh = Math.min(L.twine ? 0.08 * w : 0.16 * w, 0.24 * h) / 2;
  const my = 0.5 * dd + h / 2;
  const bands: Array<[number[], string]> = [
    [[...p(cx - rb, 0.5 * dd), ...p(cx + rb, 0.5 * dd), ...p(cx + rb, 0.5 * dd + h), ...p(cx - rb, 0.5 * dd + h)], L.rib],
    [[...p(cx - rb, 0.5 * dd), ...p(cx + rb, 0.5 * dd), ...p(cx + rb + 0.6 * dd, 0), ...p(cx - rb + 0.6 * dd, 0)], L.rib],
    [[...p(0, my - rbh), ...p(w, my - rbh), ...p(w, my + rbh), ...p(0, my + rbh)], L.rib],
    [[...p(w, my - rbh), ...p(w + 0.6 * dd, h / 2 - rbh), ...p(w + 0.6 * dd, h / 2 + rbh), ...p(w, my + rbh)], L.ribSh],
    [[...p(0.6 * dd * 0.28, 0.5 * dd * 0.72), ...p(w + 0.6 * dd * 0.28, 0.5 * dd * 0.72), ...p(w + 0.6 * dd * 0.72, 0.5 * dd * 0.28), ...p(0.6 * dd * 0.72, 0.5 * dd * 0.28)], L.rib],
  ];
  for (const [pts, col] of bands) {
    fillPoly(x, pts, col);
    strokePoly(x, pts, 0.9, INK);
  }

  // Outline: heavy contour, fine interior edges.
  strokePoly(x, [A[0], A[1], B[0], B[1], Cc[0], Cc[1], E[0], E[1], F[0], F[1], G[0], G[1]], 2.2);
  x.beginPath();
  x.moveTo(A[0], A[1]);
  x.lineTo(D[0], D[1]);
  x.lineTo(Cc[0], Cc[1]);
  x.moveTo(D[0], D[1]);
  x.lineTo(F[0], F[1]);
  x.lineWidth = 1.5;
  x.strokeStyle = INK;
  x.stroke();

  // One snow glint on the front, top left.
  if (!L.snowy) {
    x.save();
    x.globalAlpha = 0.6;
    x.strokeStyle = SNOW;
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(A[0] + 3, A[1] + 4);
    x.lineTo(A[0] + 3, A[1] + Math.min(h * 0.32, 9));
    x.stroke();
    x.restore();
  }

  if (o.noBow) return;
  const kx = ox + cx + 0.3 * dd;
  const ky = oy + 0.25 * dd;
  if (o.flatBow) {
    // The impostor's tell: a flat, unlooped, ash-grey bow.
    for (const s of [-1, 1]) {
      x.beginPath();
      x.ellipse(kx + s * S * 0.15, ky + 0.5, S * 0.16, S * 0.055, s * 0.12, 0, Math.PI * 2);
      x.fillStyle = AGED;
      x.fill();
      x.save();
      x.clip();
      hatch(x, kx - S * 0.35, ky - S * 0.1, kx + S * 0.35, ky + S * 0.1, 2.2, 38, INK, 0.7, 0.55);
      x.restore();
      x.lineWidth = 1.3;
      x.strokeStyle = INK;
      x.stroke();
    }
    return;
  }
  const lw = L.twine ? 1.2 : 1.5;
  const loop = L.twine ? 0.2 : 0.27;
  for (const s of [-1, 1]) {
    x.beginPath();
    x.moveTo(kx, ky);
    x.bezierCurveTo(kx + s * S * loop, ky - S * 0.3, kx + s * S * (loop + 0.1), ky + S * 0.02, kx, ky);
    x.closePath();
    x.fillStyle = L.rib;
    x.fill();
    x.lineWidth = lw;
    x.strokeStyle = INK;
    x.stroke();
    // Tails, forked at the end.
    x.beginPath();
    x.moveTo(kx, ky);
    x.lineTo(kx + s * S * 0.12, ky + S * 0.2);
    x.lineTo(kx + s * S * 0.07, ky + S * 0.18);
    x.lineTo(kx + s * S * 0.06, ky + S * 0.23);
    x.closePath();
    x.fillStyle = L.ribSh;
    x.fill();
    x.lineWidth = 1.1;
    x.stroke();
  }
  x.beginPath();
  x.arc(kx, ky, S * 0.065, 0, Math.PI * 2);
  x.fillStyle = L.rib;
  x.fill();
  x.lineWidth = 1.3;
  x.stroke();
}

function presentSprite(S: number, L: Look, dpr: number): Sprite {
  const { w, h, dd } = shapeDims(S, L.shape);
  const pad = 3;
  const bowH = 0.3 * S;
  const bw = w + 0.6 * dd + pad * 2;
  const bh = 0.5 * dd + h + bowH + pad * 2;
  const { c, x } = makeCanvas(bw, bh, dpr);
  drawBox(x, pad, pad + bowH, S, w, h, dd, L);
  return { c, w: bw, h: bh, ax: bw / 2, ay: pad + bowH + (0.5 * dd + h) / 2 };
}

function trenchSprite(S: number, L: Look, dpr: number, seed: number): Sprite {
  const { w, h, dd } = shapeDims(S, 0);
  const pad = 3;
  const bowH = 0.2 * S;
  const tagW = 0.66 * S;
  const tagH = 0.34 * S;
  const bw = w + 0.6 * dd + pad * 2 + tagW * 0.55;
  const bh = 0.5 * dd + h + bowH + pad * 2 + tagH * 0.35;
  const { c, x } = makeCanvas(bw, bh, dpr);
  const rnd = mulberry32(seed);
  const ox = pad;
  const oy = pad + bowH;
  // Coal in a trench coat: wobbly outline, ribbon misaligned by 4 units, umber ribbon, flat grey bow.
  drawBox(x, ox, oy, S, w, h, dd, { ...L, rib: UMBER, ribSh: NIGHT }, { jitter: () => (rnd() - 0.5) * 2.2, ribbonShift: 4, flatBow: true });
  // Two soot specks.
  x.fillStyle = NIGHT;
  for (const [fx, fy] of [
    [0.22, 0.62],
    [0.7, 0.86],
  ]) {
    x.beginPath();
    x.arc(ox + w * fx, oy + 0.5 * dd + h * fy, 1.7, 0, Math.PI * 2);
    x.fill();
  }
  // Kraft tag reading C0AL (with a zero), hanging off the front right corner.
  const tx = ox + w * 0.72;
  const ty = oy + 0.5 * dd + h * 0.46;
  x.save();
  x.translate(tx + tagW * 0.35, ty + tagH * 0.5);
  x.rotate(0.24);
  x.beginPath();
  x.moveTo(-tagW * 0.42, -tagH * 0.68);
  x.lineTo(-tagW * 0.1, -tagH * 0.5);
  x.strokeStyle = INK;
  x.lineWidth = 1;
  x.stroke();
  const tp = [-tagW / 2 + 4, -tagH / 2, tagW / 2, -tagH / 2, tagW / 2, tagH / 2, -tagW / 2 + 4, tagH / 2, -tagW / 2, 0];
  fillPoly(x, tp, KRAFT);
  strokePoly(x, tp, 1.2);
  x.beginPath();
  x.arc(-tagW / 2 + 4.5, 0, 1.4, 0, Math.PI * 2);
  x.fillStyle = GOLD;
  x.fill();
  x.lineWidth = 0.8;
  x.stroke();
  x.fillStyle = INK;
  x.font = `800 ${Math.round(S * 0.23)}px "Libre Franklin", Arial, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('C0AL', 2.5, 0.5);
  x.restore();
  return { c, w: bw, h: bh, ax: ox + (w + 0.6 * dd) / 2, ay: oy + (0.5 * dd + h) / 2 };
}

function goldSprite(S0: number, dpr: number): Sprite {
  const S = S0 * 1.08;
  const { w, h, dd } = shapeDims(S, 0);
  const pad = 3;
  const bowH = 0.3 * S;
  const tagH = 0.32 * S;
  const bw = w + 0.6 * dd + pad * 2;
  const bh = 0.5 * dd + h + bowH + pad * 2 + tagH * 0.8;
  const { c, x } = makeCanvas(bw, bh, dpr);
  const ox = pad;
  const oy = pad + bowH;
  const L: Look = { base: GOLD, hi: GOLDHI, sh: GOLDLO, rib: RED, ribSh: BURGUNDY, shape: 0 };
  drawBox(x, ox, oy, S, w, h, dd, L, { noBow: true });
  // Foil facets: two Brass Highlight triangles on the front.
  const fy = oy + 0.5 * dd;
  x.save();
  x.globalAlpha = 0.95;
  fillPoly(x, [ox + 1.5, fy + 1.5, ox + w * 0.36, fy + 1.5, ox + 1.5, fy + h * 0.42], GOLDHI);
  fillPoly(x, [ox + w - 1.5, fy + h - 1.5, ox + w * 0.66, fy + h - 1.5, ox + w - 1.5, fy + h * 0.6], GOLDHI);
  x.restore();
  x.save();
  clipPoly(x, [ox + w, fy, ox + w + 0.6 * dd, oy, ox + w + 0.6 * dd, oy + h, ox + w, fy + h]);
  hatch(x, ox + w, oy, ox + w + dd, oy + h + dd, 3, 38, GOLDLO, 1, 0.8);
  x.restore();
  // The red bow, drawn over the facets.
  const kx = ox + w / 2 + 0.3 * dd;
  const ky = oy + 0.25 * dd;
  for (const s of [-1, 1]) {
    x.beginPath();
    x.moveTo(kx, ky);
    x.bezierCurveTo(kx + s * S * 0.27, ky - S * 0.3, kx + s * S * 0.37, ky + S * 0.02, kx, ky);
    x.closePath();
    x.fillStyle = RED;
    x.fill();
    x.lineWidth = 1.5;
    x.strokeStyle = INK;
    x.stroke();
  }
  x.beginPath();
  x.arc(kx, ky, S * 0.065, 0, Math.PI * 2);
  x.fillStyle = RED;
  x.fill();
  x.stroke();
  // "BONUS?" tag (Ultra) hanging under the box.
  const tagW = 0.86 * S;
  x.save();
  x.translate(ox + w * 0.5, oy + 0.5 * dd + h + tagH * 0.42);
  x.rotate(-0.1);
  const tp = [-tagW / 2, -tagH / 2, tagW / 2 - 4, -tagH / 2, tagW / 2, 0, tagW / 2 - 4, tagH / 2, -tagW / 2, tagH / 2];
  fillPoly(x, tp, SNOW);
  strokePoly(x, tp, 1.2);
  x.fillStyle = RED;
  x.font = `${Math.round(S * 0.2)}px Ultra, Georgia, serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('BONUS?', -1.5, 1);
  x.restore();
  return { c, w: bw, h: bh, ax: ox + (w + 0.6 * dd) / 2, ay: oy + (0.5 * dd + h) / 2 };
}

/** The fake bonus, unfolded flat: a paper cube net reading FAKE BONUS (spec 5.6). */
function cutoutSprite(S: number, dpr: number): Sprite {
  const q = 0.5 * S;
  const pad = 3;
  const bw = q * 3 + pad * 2;
  const bh = q * 4 + pad * 2;
  const { c, x } = makeCanvas(bw, bh, dpr);
  const cells: Array<[number, number]> = [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
    [1, 3],
  ];
  const outline = [
    pad + q, pad, pad + 2 * q, pad, pad + 2 * q, pad + q, pad + 3 * q, pad + q, pad + 3 * q, pad + 2 * q, pad + 2 * q, pad + 2 * q,
    pad + 2 * q, pad + 4 * q, pad + q, pad + 4 * q, pad + q, pad + 2 * q, pad, pad + 2 * q, pad, pad + q, pad + q, pad + q,
  ];
  fillPoly(x, outline, SNOW);
  // Gold foil still clinging to two faces.
  fillPoly(x, [pad + 2 * q, pad + q, pad + 3 * q, pad + q, pad + 3 * q, pad + 2 * q, pad + 2 * q, pad + 2 * q], GOLDHI);
  fillPoly(x, [pad + q, pad + 3 * q, pad + 2 * q, pad + 3 * q, pad + 2 * q, pad + 4 * q, pad + q, pad + 4 * q], GOLDHI);
  x.save();
  x.setLineDash([2.5, 2.5]);
  x.strokeStyle = INK;
  x.globalAlpha = 0.55;
  x.lineWidth = 1;
  x.beginPath();
  for (const [cx, cy] of cells) x.rect(pad + cx * q, pad + cy * q, q, q);
  x.stroke();
  x.restore();
  strokePoly(x, outline, 1.6);
  x.fillStyle = RED;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `${Math.round(q * 0.4)}px Ultra, Georgia, serif`;
  x.fillText('FAKE', pad + 1.5 * q, pad + 0.55 * q);
  x.font = `${Math.round(q * 0.46)}px Ultra, Georgia, serif`;
  x.fillText('BONUS', pad + 1.5 * q, pad + 1.55 * q);
  return { c, w: bw, h: bh, ax: bw / 2, ay: bh / 2 };
}

function coalSprite(S: number, dpr: number): Sprite {
  const k = (S * 0.98) / 15;
  const pad = 3;
  const bw = 16 * k + pad * 2;
  const bh = 15.5 * k + pad * 2;
  const { c, x } = makeCanvas(bw, bh, dpr);
  const P = (u: number, v: number): [number, number] => [pad + (u - 4.5) * k, pad + (v - 5.2) * k];
  const pts = [P(5, 15), P(7, 9), P(13, 6), P(19, 9), P(20, 16), P(14, 20), P(7, 19)];
  const flat = pts.flat();
  const m = P(13, 13);
  fillPoly(x, flat, UMBER);
  const facet = (a: [number, number], b: [number, number], col: string) => fillPoly(x, [a[0], a[1], b[0], b[1], m[0], m[1]], col);
  facet(pts[1], pts[2], SADDLE);
  facet(pts[2], pts[3], WALNUT);
  facet(pts[0], pts[1], WALNUT);
  facet(pts[3], pts[4], NIGHT);
  facet(pts[4], pts[5], NIGHT);
  facet(pts[6], pts[0], UMBER);
  // Facet lines.
  x.save();
  x.globalAlpha = 0.75;
  x.beginPath();
  for (const p of pts) {
    x.moveTo(m[0], m[1]);
    x.lineTo(p[0], p[1]);
  }
  x.strokeStyle = INK;
  x.lineWidth = 0.9;
  x.stroke();
  x.restore();
  // Snow dusting on top so the lump reads against the night sky.
  const cap = [...P(6.6, 9.9), ...P(13, 6.4), ...P(19.4, 9.7), ...P(18, 10.6), ...P(16, 9.7), ...P(14.2, 10.9), ...P(12, 9.8), ...P(9.8, 11), ...P(8, 10.6)];
  fillPoly(x, cap, SNOW);
  x.save();
  clipPoly(x, cap);
  hatch(x, pad, pad, bw, pad + 6 * k, 4, -35, ICE, 1.1, 1);
  x.restore();
  strokePoly(x, cap, 1);
  strokePoly(x, flat, 2.2);
  return { c, w: bw, h: bh, ax: P(12.5, 13)[0], ay: P(12.5, 13)[1] };
}

function mittenSprite(S: number, dpr: number): Sprite {
  const u = S / 38;
  const bw = 20 * u + 6;
  const bh = 24 * u + 6;
  const { c, x } = makeCanvas(bw, bh, dpr);
  const o = (px: number, py: number): [number, number] => [3 + px * u, 3 + py * u];
  x.beginPath();
  x.moveTo(...o(5, 18));
  x.bezierCurveTo(...o(3, 12), ...o(3, 4), ...o(9, 2));
  x.bezierCurveTo(...o(15, 0), ...o(17, 6), ...o(16, 12));
  x.bezierCurveTo(...o(19, 10), ...o(20, 14), ...o(16, 17));
  x.lineTo(...o(15, 18));
  x.closePath();
  x.fillStyle = RED;
  x.fill();
  x.lineWidth = 1.5;
  x.strokeStyle = INK;
  x.stroke();
  const cuff = [...o(4, 17), ...o(16, 17), ...o(16.5, 22), ...o(3.5, 22)];
  fillPoly(x, cuff, SNOW);
  strokePoly(x, cuff, 1.4);
  return { c, w: bw, h: bh, ax: o(10, 21)[0], ay: o(10, 21)[1] };
}

/** Tinsel's kraft burlap sack: hatch weave, a red drawstring, one forest patch (spec 8.3). */
function sackSprite(d: Dims, dpr: number): { s: Sprite; mouth: number } {
  const sx = d.sackW / 100;
  const sy = d.sackH / 76;
  const pad = 4;
  const bw = d.sackW + pad * 2;
  const bh = d.sackH + pad * 2 + 6;
  const { c, x } = makeCanvas(bw, bh, dpr);
  const P = (u: number, v: number): [number, number] => [pad + u * sx, pad + v * sy];
  const lw = (n: number) => n;

  const body = () => {
    x.beginPath();
    x.moveTo(...P(13, 13));
    x.bezierCurveTo(...P(8, 30), ...P(1, 50), ...P(8, 63));
    x.bezierCurveTo(...P(14, 74), ...P(34, 76), ...P(50, 76));
    x.bezierCurveTo(...P(66, 76), ...P(86, 74), ...P(92, 63));
    x.bezierCurveTo(...P(99, 50), ...P(92, 30), ...P(87, 13));
    x.closePath();
  };
  // Misregistered fill plate under the line (spec 4.4, 64 px and up).
  x.save();
  x.translate(1.3, 1);
  body();
  x.fillStyle = KRAFT;
  x.fill();
  x.restore();
  body();
  x.fillStyle = KRAFT;
  x.fill();
  // Weave and shade, clipped to the body.
  x.save();
  body();
  x.clip();
  hatch(x, pad, pad, bw, bh, 4.2, 45, SADDLE, 1, 0.42);
  hatch(x, pad, pad, bw, bh, 4.2, -45, SADDLE, 1, 0.32);
  x.beginPath();
  x.moveTo(...P(87, 18));
  x.bezierCurveTo(...P(94, 34), ...P(97, 52), ...P(91, 64));
  x.bezierCurveTo(...P(85, 72), ...P(70, 75), ...P(58, 76));
  x.bezierCurveTo(...P(76, 69), ...P(85, 57), ...P(84, 36));
  x.closePath();
  x.fillStyle = SADDLE;
  x.fill();
  x.beginPath();
  x.moveTo(...P(15, 24));
  x.bezierCurveTo(...P(10, 36), ...P(8, 48), ...P(12, 58));
  x.bezierCurveTo(...P(15, 46), ...P(18, 35), ...P(22, 26));
  x.closePath();
  x.globalAlpha = 0.85;
  x.fillStyle = AGED;
  x.fill();
  x.restore();
  // The patch.
  x.save();
  x.translate(...P(30, 50));
  x.rotate(-0.16);
  const pw = 20 * sx;
  const ph = 17 * sy;
  x.fillStyle = FOREST;
  x.fillRect(-pw / 2, -ph / 2, pw, ph);
  x.setLineDash([2.4, 2]);
  x.strokeStyle = SNOW;
  x.lineWidth = 1.1;
  x.strokeRect(-pw / 2 + 2.6, -ph / 2 + 2.6, pw - 5.2, ph - 5.2);
  x.setLineDash([]);
  x.strokeStyle = INK;
  x.lineWidth = 1.4;
  x.strokeRect(-pw / 2, -ph / 2, pw, ph);
  x.restore();
  // Burlap folds.
  x.beginPath();
  x.moveTo(...P(62, 71));
  x.quadraticCurveTo(...P(58, 64), ...P(61, 57));
  x.moveTo(...P(80, 66));
  x.quadraticCurveTo(...P(77, 60), ...P(79, 53));
  x.strokeStyle = INK;
  x.lineWidth = lw(1.2);
  x.stroke();
  // Outline.
  body();
  x.lineWidth = 2.4;
  x.strokeStyle = INK;
  x.stroke();
  // Mouth: dark inside, a folded-over burlap lip at the front.
  x.beginPath();
  x.ellipse(...P(50, 13), 37 * sx, 7.5 * sy, 0, 0, Math.PI * 2);
  x.fillStyle = NIGHT;
  x.fill();
  x.beginPath();
  x.ellipse(...P(50, 15.5), 31 * sx, 4.5 * sy, 0, 0, Math.PI);
  x.fillStyle = UMBER;
  x.fill();
  x.beginPath();
  x.moveTo(...P(12.5, 13));
  x.bezierCurveTo(...P(20, 23), ...P(80, 23), ...P(87.5, 13));
  x.bezierCurveTo(...P(86, 19.5), ...P(78, 27), ...P(50, 27));
  x.bezierCurveTo(...P(22, 27), ...P(14, 19.5), ...P(12.5, 13));
  x.closePath();
  x.fillStyle = KRAFT;
  x.fill();
  x.save();
  x.clip();
  hatch(x, pad, pad, bw, pad + 30 * sy, 3.6, 45, SADDLE, 0.9, 0.4);
  x.restore();
  x.lineWidth = 1.6;
  x.strokeStyle = INK;
  x.stroke();
  x.beginPath();
  x.ellipse(...P(50, 13), 37 * sx, 7.5 * sy, 0, Math.PI, Math.PI * 2);
  x.lineWidth = 2.2;
  x.stroke();
  // Red drawstring under the lip, knotted at the front with two ends hanging.
  const cord = () => {
    x.beginPath();
    x.moveTo(...P(11, 30));
    x.bezierCurveTo(...P(30, 37), ...P(70, 37), ...P(90, 30));
  };
  cord();
  x.lineWidth = 4.6;
  x.strokeStyle = INK;
  x.stroke();
  cord();
  x.lineWidth = 2.6;
  x.strokeStyle = RED;
  x.stroke();
  const ends = () => {
    x.beginPath();
    x.moveTo(...P(52, 35));
    x.bezierCurveTo(...P(48, 42), ...P(46, 47), ...P(43, 52));
    x.moveTo(...P(52, 35));
    x.bezierCurveTo(...P(56, 41), ...P(57, 45), ...P(60, 49));
  };
  ends();
  x.lineWidth = 4.2;
  x.strokeStyle = INK;
  x.stroke();
  ends();
  x.lineWidth = 2.3;
  x.strokeStyle = RED;
  x.stroke();
  for (const [u, v] of [
    [43, 52],
    [60, 49],
  ]) {
    x.beginPath();
    x.arc(...P(u, v), 2.3, 0, Math.PI * 2);
    x.fillStyle = GOLD;
    x.fill();
    x.lineWidth = 1.2;
    x.strokeStyle = INK;
    x.stroke();
  }
  x.beginPath();
  x.arc(...P(52, 35), 3, 0, Math.PI * 2);
  x.fillStyle = RED;
  x.fill();
  x.lineWidth = 1.3;
  x.strokeStyle = INK;
  x.stroke();
  return { s: { c, w: bw, h: bh, ax: bw / 2, ay: pad + 76 * sy }, mouth: pad + 13 * sy };
}

/* ------------------------------------------------------------ the rooftop */

function house(x: Ctx, cx: number, w: number, peakY: number, eaveY: number, bottom: number, wall: string, roof: string, windows: number, k: number): void {
  const l = cx - w / 2;
  const r = cx + w / 2;
  // Wall.
  fillPoly(x, [l + 6 * k, eaveY, r - 6 * k, eaveY, r - 6 * k, bottom, l + 6 * k, bottom], wall);
  x.save();
  clipPoly(x, [cx + w * 0.18, eaveY, r - 6 * k, eaveY, r - 6 * k, bottom, cx + w * 0.18, bottom]);
  hatch(x, cx, eaveY, r, bottom, 3.4, 38, INK, 0.8, 0.3);
  x.restore();
  strokePoly(x, [l + 6 * k, eaveY, r - 6 * k, eaveY, r - 6 * k, bottom, l + 6 * k, bottom], 2);
  // Lit windows with stepped glow (spec 4.5: Brass Highlight at 18, 12, 6%).
  const ww = 13 * k;
  const wh = 15 * k;
  for (let i = 0; i < windows; i++) {
    const wx = cx + (windows === 1 ? 0 : (i - (windows - 1) / 2) * w * 0.36) - ww / 2;
    const wy = eaveY + (bottom - eaveY) * 0.28;
    x.save();
    const glows = [0.06, 0.12, 0.18];
    for (let g = 0; g < 3; g++) {
      x.globalAlpha = glows[g];
      x.fillStyle = GOLDHI;
      const gr = (3 - g) * 6 * k;
      x.beginPath();
      x.arc(wx + ww / 2, wy + wh / 2, ww / 2 + gr, 0, Math.PI * 2);
      x.fill();
    }
    x.restore();
    x.fillStyle = GOLDHI;
    x.fillRect(wx, wy, ww, wh);
    x.beginPath();
    x.moveTo(wx + ww / 2, wy);
    x.lineTo(wx + ww / 2, wy + wh);
    x.moveTo(wx, wy + wh / 2);
    x.lineTo(wx + ww, wy + wh / 2);
    x.lineWidth = 1.4;
    x.strokeStyle = INK;
    x.stroke();
    x.lineWidth = 1.8;
    x.strokeRect(wx, wy, ww, wh);
  }
  // Gable roof with a snow line (spec 5.8: a 9 px round-capped snow stroke under a 2.4 ink line).
  const roofPts = [l - 4 * k, eaveY + 3 * k, cx, peakY, r + 4 * k, eaveY + 3 * k, r - 2 * k, eaveY + 8 * k, cx, peakY + 9 * k, l + 2 * k, eaveY + 8 * k];
  fillPoly(x, roofPts, roof);
  strokePoly(x, roofPts, 2);
  x.beginPath();
  x.moveTo(l - 2 * k, eaveY + 1 * k);
  x.lineTo(cx, peakY - 2 * k);
  x.lineTo(r + 2 * k, eaveY + 1 * k);
  x.lineWidth = 9 * k;
  x.strokeStyle = SNOW;
  x.stroke();
  x.lineWidth = 2.2;
  x.strokeStyle = INK;
  x.beginPath();
  x.moveTo(l - 2 * k - 3.5 * k, eaveY + 1 * k - 3.2 * k);
  x.lineTo(cx, peakY - 2 * k - 4.5 * k);
  x.lineTo(r + 2 * k + 3.5 * k, eaveY + 1 * k - 3.2 * k);
  x.stroke();
}

function chimneyPot(x: Ctx, cx: number, top: number, bottom: number, w: number, k: number): void {
  const l = cx - w / 2;
  const body = [l, top, l + w, top, l + w, bottom, l, bottom];
  fillPoly(x, body, RED);
  // Brick courses.
  x.save();
  clipPoly(x, body);
  x.strokeStyle = BURGUNDY;
  x.lineWidth = 1.1;
  x.beginPath();
  const course = 7 * k;
  let row = 0;
  for (let y = top + course; y < bottom; y += course, row++) {
    x.moveTo(l, y);
    x.lineTo(l + w, y);
    for (let bx = l + (row % 2 ? w * 0.25 : w * 0.5); bx < l + w; bx += w * 0.5) {
      x.moveTo(bx, y);
      x.lineTo(bx, y + course);
    }
  }
  x.stroke();
  hatch(x, l + w * 0.6, top, l + w, bottom, 3.2, 38, INK, 0.9, 0.4);
  x.restore();
  strokePoly(x, body, 2);
  // Cap with snow.
  const cap = [l - 4 * k, top - 7 * k, l + w + 4 * k, top - 7 * k, l + w + 4 * k, top, l - 4 * k, top];
  fillPoly(x, cap, WALNUT);
  strokePoly(x, cap, 2);
  x.beginPath();
  x.moveTo(l - 2 * k, top - 9 * k);
  x.lineTo(l + w + 2 * k, top - 9 * k);
  x.lineWidth = 8 * k;
  x.strokeStyle = SNOW;
  x.stroke();
  x.beginPath();
  x.moveTo(l - 4 * k, top - 7 * k);
  x.quadraticCurveTo(l - 4 * k, top - 14 * k, l + w * 0.3, top - 13.5 * k);
  x.lineTo(l + w * 0.75, top - 13.5 * k);
  x.quadraticCurveTo(l + w + 4 * k, top - 14 * k, l + w + 4 * k, top - 7 * k);
  x.lineWidth = 2;
  x.strokeStyle = INK;
  x.stroke();
}

function smoke(x: Ctx, cx: number, top: number, k: number): void {
  x.save();
  x.strokeStyle = SNOW;
  x.lineWidth = 2.2;
  x.globalAlpha = 0.75;
  for (let i = 0; i < 3; i++) {
    const y = top - 16 * k - i * 17 * k;
    const ox = cx + (i % 2 ? 7 : -3) * k;
    const r = (5 + i * 1.6) * k;
    x.beginPath();
    x.arc(ox, y, r, Math.PI * 0.9, Math.PI * 2.4);
    x.stroke();
  }
  x.restore();
}

function buildScene(d: Dims, dpr: number): HTMLCanvasElement {
  const { c, x } = makeCanvas(d.W, d.H, dpr);
  const W = d.W;
  const H = d.H;
  const k = d.item / 38;
  const wide = d.mode === 'wide';
  // Pine night sky.
  x.fillStyle = PINE;
  x.fillRect(0, 0, W, H);

  // Stars: 6-line asterisks, snow 1.6, no more than 12.
  const rnd = mulberry32(wide ? 1225 : 2512);
  const moon = wide ? { x: 96, y: 84, r: 40 } : { x: 62, y: 76, r: 30 };
  x.strokeStyle = SNOW;
  x.lineWidth = 1.6;
  let placed = 0;
  for (let tries = 0; tries < 80 && placed < (wide ? 11 : 8); tries++) {
    const sx = 16 + rnd() * (W - 32);
    const sy = 14 + rnd() * (H * 0.5);
    if (Math.hypot(sx - moon.x, sy - moon.y) < moon.r * 1.9) continue;
    x.globalAlpha = 0.55 + rnd() * 0.4;
    asterisk(x, sx, sy, (3 + rnd() * 3.2) * (wide ? 1 : 0.9));
    placed++;
  }
  x.globalAlpha = 1;

  // Moon: snow disc, ice-hatch crescent, two Frost crater rings, soft stepped halo.
  x.save();
  for (const [rr, a] of [
    [1.7, 0.035],
    [1.35, 0.05],
  ]) {
    x.globalAlpha = a;
    x.fillStyle = SNOW;
    x.beginPath();
    x.arc(moon.x, moon.y, moon.r * rr, 0, Math.PI * 2);
    x.fill();
  }
  x.restore();
  x.beginPath();
  x.arc(moon.x + 1.3, moon.y + 1, moon.r, 0, Math.PI * 2);
  x.fillStyle = SNOW;
  x.fill();
  x.save();
  x.beginPath();
  x.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
  x.clip();
  x.beginPath();
  x.rect(moon.x - moon.r * 2, moon.y - moon.r * 2, moon.r * 4, moon.r * 4);
  x.arc(moon.x - moon.r * 0.3, moon.y - moon.r * 0.12, moon.r * 0.98, 0, Math.PI * 2, true);
  x.clip('evenodd');
  hatch(x, moon.x - moon.r, moon.y - moon.r, moon.x + moon.r, moon.y + moon.r, 4.5, -35, ICE, 1.3, 1);
  x.restore();
  x.strokeStyle = ICE;
  x.lineWidth = 2;
  x.beginPath();
  x.arc(moon.x - moon.r * 0.28, moon.y - moon.r * 0.22, moon.r * 0.2, 0, Math.PI * 2);
  x.moveTo(moon.x + moon.r * 0.12 + moon.r * 0.13, moon.y + moon.r * 0.36);
  x.arc(moon.x + moon.r * 0.12, moon.y + moon.r * 0.36, moon.r * 0.13, 0, Math.PI * 2);
  x.stroke();
  x.beginPath();
  x.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
  x.lineWidth = 2.5;
  x.strokeStyle = INK;
  x.stroke();

  // Far hills, kept low so most of the fall reads against the sky.
  const hillY = d.roofY - (wide ? 92 : 104) * k;
  x.beginPath();
  x.moveTo(0, hillY + 18 * k);
  const hills = wide ? [0.12, 0.27, 0.45, 0.63, 0.8, 0.96] : [0.18, 0.46, 0.74, 0.98];
  let px = 0;
  for (let i = 0; i < hills.length; i++) {
    const hx = hills[i] * W;
    const peak = hillY - (i % 2 ? 6 : 22) * k;
    x.quadraticCurveTo((px + hx) / 2, peak, hx, hillY + (i % 2 ? 10 : 4) * k);
    px = hx;
  }
  x.lineTo(W, d.roofY);
  x.lineTo(0, d.roofY);
  x.closePath();
  x.fillStyle = FOREST;
  x.fill();
  x.lineWidth = 1.6;
  x.strokeStyle = INK;
  x.stroke();

  // Back row of cottages and chimney pots.
  const backBottom = d.roofY + 10;
  if (wide) {
    chimneyPot(x, 0.6 * W, d.roofY - 128 * k, d.roofY - 60, 20 * k, k);
    smoke(x, 0.6 * W, d.roofY - 128 * k, k);
    house(x, 0.24 * W, 112 * k, d.roofY - 118 * k, d.roofY - 76 * k, backBottom, WALNUT, BURGUNDY, 2, k);
    house(x, 0.48 * W, 96 * k, d.roofY - 104 * k, d.roofY - 66 * k, backBottom, BURGUNDY, FOREST, 1, k);
    house(x, 0.72 * W, 120 * k, d.roofY - 124 * k, d.roofY - 80 * k, backBottom, FOREST, WALNUT, 2, k);
  } else {
    chimneyPot(x, 0.66 * W, d.roofY - 140 * k, d.roofY - 64, 18 * k, k);
    smoke(x, 0.66 * W, d.roofY - 140 * k, k);
    house(x, 0.3 * W, 108 * k, d.roofY - 120 * k, d.roofY - 78 * k, backBottom, WALNUT, BURGUNDY, 1, k);
    house(x, 0.74 * W, 96 * k, d.roofY - 106 * k, d.roofY - 68 * k, backBottom, FOREST, WALNUT, 1, k);
  }

  // Chimney pots on the front roof, left and right.
  const potW = (wide ? 40 : 30) * k;
  chimneyPot(x, wide ? 0.075 * W : 0.1 * W, d.roofY - 54 * k, d.roofY + 8, potW, k);
  chimneyPot(x, wide ? 0.915 * W : 0.88 * W, d.roofY - 44 * k, d.roofY + 8, potW * 0.9, k);
  if (wide) smoke(x, 0.075 * W, d.roofY - 54 * k, k);

  // Front roof: walnut shingles under a snow blanket.
  const roofTop = d.roofY - 2;
  fillPoly(x, [0, roofTop, W, roofTop, W, H, 0, H], WALNUT);
  x.save();
  clipPoly(x, [0, roofTop, W, roofTop, W, H, 0, H]);
  x.strokeStyle = UMBER;
  x.lineWidth = 1.3;
  const sh = 12 * k;
  for (let row = 0, y = roofTop + 16 * k; y < H + sh; y += sh, row++) {
    x.beginPath();
    for (let sx = (row % 2) * sh * 0.9 - sh; sx < W + sh; sx += sh * 1.8) {
      x.moveTo(sx, y);
      x.quadraticCurveTo(sx + sh * 0.9, y + sh * 0.9, sx + sh * 1.8, y);
    }
    x.stroke();
  }
  hatch(x, 0, roofTop + 18 * k, W, H, 4, 38, INK, 0.8, 0.22);
  x.restore();
  // Snow on the ridge, with drips and an ice-hatched underside.
  const drift: number[] = [0, roofTop - 6 * k];
  const steps = wide ? 18 : 10;
  for (let i = 1; i <= steps; i++) drift.push((W * i) / steps, roofTop - (6 + (i % 3) * 1.6) * k);
  const lower: number[] = [];
  for (let i = steps; i >= 0; i--) {
    const bx = (W * i) / steps;
    const drip = i % 4 === 1 ? 13 : i % 3 === 0 ? 9 : 6;
    lower.push(bx + 10 * k, roofTop + 7 * k, bx, roofTop + drip * k);
  }
  const snowPts = [...drift, ...lower];
  fillPoly(x, snowPts, SNOW);
  x.save();
  clipPoly(x, snowPts);
  hatch(x, 0, roofTop + 3 * k, W, roofTop + 16 * k, 5, -35, ICE, 1.3, 1);
  x.restore();
  x.beginPath();
  for (let i = 0; i < drift.length; i += 2) {
    if (i === 0) x.moveTo(drift[i], drift[i + 1]);
    else x.lineTo(drift[i], drift[i + 1]);
  }
  x.lineWidth = 2.4;
  x.strokeStyle = INK;
  x.stroke();
  x.beginPath();
  for (let i = 0; i < lower.length; i += 2) {
    if (i === 0) x.moveTo(lower[i], lower[i + 1]);
    else x.lineTo(lower[i], lower[i + 1]);
  }
  x.lineWidth = 1.5;
  x.stroke();
  return c;
}

/* --------------------------------------------------------------- building */

export function buildArt(d: Dims, dpr: number): ChimneyArt {
  const S = d.item;
  const sack = sackSprite(d, dpr);
  return {
    d,
    dpr,
    bg: buildScene(d, dpr),
    presents: LOOKS.slice(0, PRESENT_LOOKS).map((L) => presentSprite(S, L, dpr)),
    coal: coalSprite(S, dpr),
    trench: Array.from({ length: TRENCH_LOOKS }, (_, i) => trenchSprite(S, i === 0 ? LOOKS[0] : LOOKS[8], dpr, 77 + i * 13)),
    gold: goldSprite(S, dpr),
    cutout: cutoutSprite(S, dpr),
    mitten: mittenSprite(S, dpr),
    sack: sack.s,
    sackMouthY: sack.mouth,
  };
}

/* ------------------------------------------------------------ every frame */

const FONT_SCORE_W = '800 20px "Libre Franklin", Arial, sans-serif';
const FONT_SCORE_N = '800 17px "Libre Franklin", Arial, sans-serif';
const FONT_GOLD_W = '800 18px "Libre Franklin", Arial, sans-serif';
const FONT_GOLD_N = '800 15px "Libre Franklin", Arial, sans-serif';
const FONT_BIG_W = '30px Ultra, Georgia, serif';
const FONT_BIG_N = '24px Ultra, Georgia, serif';
const FONT_HAND_W = '600 19px "Shantell Sans", "Segoe Print", cursive';
const FONT_HAND_N = '600 16px "Shantell Sans", "Segoe Print", cursive';
const FONT_MINUS_W = '800 16px "Libre Franklin", Arial, sans-serif';
const FONT_MINUS_N = '800 14px "Libre Franklin", Arial, sans-serif';

/** Font faces the canvas needs; load them before the first round so text never falls back. */
export const CANVAS_FONTS = [FONT_SCORE_W, FONT_BIG_W, FONT_HAND_W];

function blit(x: Ctx, dpr: number, sp: Sprite, px: number, py: number, rot: number, sx = 1, sy = 1): void {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  x.setTransform(dpr * c * sx, dpr * s * sx, -dpr * s * sy, dpr * c * sy, dpr * px, dpr * py);
  x.drawImage(sp.c, -sp.ax, -sp.ay, sp.w, sp.h);
}

function spriteFor(art: ChimneyArt, it: Item): Sprite {
  if (it.kind === K_COAL) return art.coal;
  if (it.kind === K_TRENCH) return art.trench[it.look % art.trench.length];
  if (it.kind === K_GOLD) return art.gold;
  return art.presents[it.look % art.presents.length];
}

/**
 * Draw one frame. Allocation-free: sprites and fonts are prebuilt; every object comes from a pool.
 * `reduced` removes flashes (the +500 pop) but keeps every gameplay tell.
 */
export function drawFrame(x: Ctx, s: Sim, art: ChimneyArt, reduced: boolean): void {
  const d = s.d;
  const dpr = art.dpr;
  const t = s.t;
  const wide = d.mode === 'wide';
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.globalAlpha = 1;
  x.drawImage(art.bg, 0, 0, d.W, d.H);

  // Snow puffs behind the sack (missed presents landing on the ridge).
  for (const p of s.puffs) {
    if (!p.on || p.kind !== P_SNOW) continue;
    const k = p.age / p.life;
    x.globalAlpha = 0.9 * (1 - k);
    x.beginPath();
    x.arc(p.x, p.y, p.r * (1 + k * 0.9), 0, Math.PI * 2);
    x.fillStyle = SNOW;
    x.fill();
    x.lineWidth = 1;
    x.strokeStyle = INK;
    x.stroke();
  }
  x.globalAlpha = 1;

  // Falling things.
  for (const it of s.items) {
    if (!it.on) continue;
    let px = it.x;
    let rot = it.rot;
    if (it.flipAt >= 0 && !it.flipDone) {
      const w = Math.sin((t - it.flipAt) * 44);
      px += w * (wide ? 2.6 : 2);
      rot += w * 0.12;
    }
    const sp = spriteFor(art, it);
    blit(x, dpr, sp, px, it.y, rot);
    // Slow-poke waving its mitten.
    if (it.stopUntil >= 0 && !it.stopDone) {
      blit(x, dpr, art.mitten, px + d.item * 0.5, it.y - d.item * 0.05, 0.35 + Math.sin(t * 13) * 0.55);
    }
    // Three short motion strokes after a change of direction.
    if (it.strokesUntil > t) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalAlpha = (it.strokesUntil - t) / TUNING.strokes;
      x.strokeStyle = SNOW;
      x.lineWidth = 2;
      x.beginPath();
      const back = -it.flipDir;
      const edge = px + back * (d.item * 0.55 + 3);
      for (let j = -1; j <= 1; j++) {
        const len = (j === 0 ? 15 : 10) * (wide ? 1 : 0.85);
        x.moveTo(edge, it.y + j * 7);
        x.lineTo(edge + back * len, it.y + j * 7);
      }
      x.stroke();
      x.globalAlpha = 1;
    }
  }

  // The sack, with its contact shadow; it leans as it moves.
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sk = s.sack;
  x.globalAlpha = 0.18;
  x.fillStyle = INK;
  x.beginPath();
  x.ellipse(sk.x, d.roofY + 1, d.sackW * 0.44, 4.5, 0, 0, Math.PI * 2);
  x.fill();
  x.globalAlpha = 1;
  const bottomY = d.lineY - art.sackMouthY + art.sack.ay;
  const mirror = s.mode === 'backwards' ? -1 : 1;
  const squash = s.mode === 'sluggish' ? 0.94 : 1;
  blit(x, dpr, art.sack, sk.x, bottomY, sk.lean, mirror * (2 - squash), squash);
  if (s.mode === 'buttery' && Math.abs(sk.vx) > 40) {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const back = sk.vx > 0 ? -1 : 1;
    const e = sk.x + back * d.sackW * 0.5;
    x.globalAlpha = Math.min(1, Math.abs(sk.vx) / 500);
    x.strokeStyle = SNOW;
    x.lineWidth = 2;
    x.beginPath();
    for (let j = 0; j < 3; j++) {
      const y = d.lineY + 14 + j * 12;
      x.moveTo(e, y);
      x.lineTo(e + back * (12 + (j % 2) * 8), y);
    }
    x.stroke();
    x.globalAlpha = 1;
  }

  // Soot and flecks in front.
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const p of s.puffs) {
    if (!p.on || p.kind === P_SNOW) continue;
    const k = p.age / p.life;
    if (p.kind === P_FLECK) {
      x.globalAlpha = 1 - k;
      x.fillStyle = SNOW;
      x.fillRect(p.x - 1.1, p.y - 1.1, 2.2, 2.2);
      continue;
    }
    x.globalAlpha = 0.6 * (1 - k);
    x.beginPath();
    x.arc(p.x, p.y, p.r * (1 + k), 0, Math.PI * 2);
    x.fillStyle = AGED;
    x.fill();
    x.globalAlpha = 0.45 * (1 - k);
    x.lineWidth = 1;
    x.strokeStyle = INK;
    x.stroke();
  }
  x.globalAlpha = 1;

  // The fake bonus, unfolded flat.
  for (const c of s.cutouts) {
    if (!c.on) continue;
    const k = Math.min(1, c.age / 0.3);
    const sc = reduced ? 1 : 0.55 + 0.5 * k;
    x.globalAlpha = c.age > c.life - 0.45 ? Math.max(0, (c.life - c.age) / 0.45) : 1;
    blit(x, dpr, art.cutout, c.x, c.y, c.spin * (0.12 + Math.sin(c.age * 5) * 0.08), sc, sc);
    x.globalAlpha = 1;
  }

  // Floating text.
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  for (const f of s.floaters) {
    if (!f.on || f.delay > 0) continue;
    let font = wide ? FONT_SCORE_W : FONT_SCORE_N;
    let fill = SNOW;
    let stroke = 4;
    if (f.style === F_GOLD) {
      font = wide ? FONT_GOLD_W : FONT_GOLD_N;
      fill = GOLDHI;
    } else if (f.style === F_BIG) {
      font = wide ? FONT_BIG_W : FONT_BIG_N;
      fill = GOLDHI;
      stroke = 5;
    } else if (f.style === F_HAND) {
      font = wide ? FONT_HAND_W : FONT_HAND_N;
      fill = PENCIL;
    } else if (f.style === F_MINUS) {
      font = wide ? FONT_MINUS_W : FONT_MINUS_N;
    }
    x.font = font;
    if (f.w === 0) f.w = x.measureText(f.text).width;
    const half = f.w / 2 + 8;
    const fx = f.x < half ? half : f.x > d.W - half ? d.W - half : f.x;
    const fade = f.age > f.life - 0.3 ? Math.max(0, (f.life - f.age) / 0.3) : 1;
    x.globalAlpha = fade;
    if (f.style === F_BIG && !reduced && f.age < 0.18) {
      const sc = 1.45 - (f.age / 0.18) * 0.45;
      x.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * fx, dpr * f.y);
      x.lineWidth = stroke;
      x.strokeStyle = INK;
      x.strokeText(f.text, 0, 0);
      x.fillStyle = fill;
      x.fillText(f.text, 0, 0);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else {
      x.lineWidth = stroke;
      x.strokeStyle = INK;
      x.strokeText(f.text, fx, f.y);
      x.fillStyle = fill;
      x.fillText(f.text, fx, f.y);
    }
  }
  x.globalAlpha = 1;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
}
