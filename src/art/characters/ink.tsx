import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { mulberry32 } from '../geometry';
import { useReducedMotionPref } from '../../core/motion';
import { AGED, INK } from './palette';

/*
 * Shared drawing helpers for the cast. Internal to src/art/characters.
 *
 * Line weight: the model sheets were approved at about 0.925 px per viewBox unit
 * (design-judge/tinsel-merge.png). Every character scales its stroke widths, its cut edge,
 * its misregistration offset and its hatch tiles by k = REF_PPU / (px per unit), so lines
 * keep the approved 2 to 3 px weight at any rendered size (spec 1.2 rule 4, 5.1).
 */
export const REF_PPU = 0.925;

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Stroke multiplier for a drawing whose viewBox unit renders at `ppu` px. */
export function inkScale(ppu: number, mini = false): number {
  const raw = REF_PPU / Math.max(ppu, 0.01);
  return mini ? clamp(raw * 0.72, 1, 3.2) : clamp(raw, 0.75, 2.2);
}

/** Misregistered fill plate (spec 4.4): only at 64 px and up. */
export function misregTransform(sizePx: number, k: number): string | undefined {
  if (sizePx < 64) return undefined;
  return `translate(${(1.3 * k).toFixed(2)} ${(1 * k).toFixed(2)})`;
}

/* ------------------------------------------------------------------ line boil */

const jitterCache = new Map<string, string>();

/**
 * Seeded wobble of every coordinate in an absolute-command path (no arcs), used for the
 * three line-boil copies (spec 5.1.9). Deterministic, cached, never random at render time.
 */
export function jitterPath(d: string, seed: number, amp: number): string {
  const key = `${seed}|${amp.toFixed(3)}|${d}`;
  const hit = jitterCache.get(key);
  if (hit) return hit;
  const r = mulberry32(seed);
  const out = d.replace(/-?\d*\.?\d+/g, (m) => (Number(m) + (r() * 2 - 1) * amp).toFixed(2));
  if (jitterCache.size > 4000) jitterCache.clear();
  jitterCache.set(key, out);
  return out;
}

/** Three-frame boiling contour, or a single path when boil is off. */
export function BoilPath({
  d,
  sw,
  boil,
  seed,
  amp,
}: {
  d: string;
  sw: number;
  boil: boolean;
  seed: number;
  amp: number;
}) {
  if (!boil) return <path d={d} strokeWidth={sw} />;
  return (
    <g className="np-boil">
      <path className="np-boil__f" d={d} strokeWidth={sw} />
      <path className="np-boil__f" d={jitterPath(d, seed * 7 + 1, amp)} strokeWidth={sw} />
      <path className="np-boil__f" d={jitterPath(d, seed * 7 + 2, amp)} strokeWidth={sw} />
    </g>
  );
}

/* ------------------------------------------------------------------ motion gate */

type VisCb = (visible: boolean) => void;
let sharedIO: IntersectionObserver | null = null;
const visCallbacks = new Map<Element, VisCb>();

function observeVisibility(el: Element, cb: VisCb): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    cb(true);
    return () => {};
  }
  if (!sharedIO) {
    sharedIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visCallbacks.get(e.target)?.(e.isIntersecting);
      },
      { rootMargin: '80px' },
    );
  }
  const io = sharedIO;
  visCallbacks.set(el, cb);
  io.observe(el);
  return () => {
    io.unobserve(el);
    visCallbacks.delete(el);
  };
}

function subscribeDocVisibility(cb: () => void) {
  document.addEventListener('visibilitychange', cb);
  return () => document.removeEventListener('visibilitychange', cb);
}

function useDocumentVisible(): boolean {
  return useSyncExternalStore(
    subscribeDocVisibility,
    () => document.visibilityState !== 'hidden',
    () => true,
  );
}

/**
 * True while looping character animation may run: something is animated, motion is not reduced
 * (spec 9.4, read from html.reduce-motion), the tab is visible and the drawing is near the viewport.
 */
export function useMotionGate(ref: RefObject<Element | null>, wanted: boolean): boolean {
  const reduced = useReducedMotionPref();
  const docVisible = useDocumentVisible();
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!wanted || !el) return;
    return observeVisibility(el, setInView);
  }, [ref, wanted]);
  return wanted && !reduced && docVisible && inView;
}

/* ------------------------------------------------------------------ local patterns */

/**
 * Per-instance hatch pattern, scaled with the drawing's stroke multiplier so hatching keeps its
 * printed pitch at every size. The line sits at the tile centre so it is never half-clipped
 * (CRITIC #21).
 */
export function Hatch({
  id,
  pitch,
  width,
  angle,
  color = INK,
}: {
  id: string;
  pitch: number;
  width: number;
  angle: number;
  color?: string;
}) {
  return (
    <pattern id={id} width={pitch} height={pitch} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
      <line x1={pitch / 2} x2={pitch / 2} y1={0} y2={pitch} stroke={color} strokeWidth={width} />
    </pattern>
  );
}

/** Fur speckle (spec 5.2 np-fur), scaled per instance. */
export function Fur({ id, k }: { id: string; k: number }) {
  const t = 6 * k;
  return (
    <pattern id={id} width={t} height={t} patternUnits="userSpaceOnUse">
      <circle cx={1.5 * k} cy={1.5 * k} r={0.8 * k} fill={AGED} />
      <circle cx={4.5 * k} cy={4.2 * k} r={0.8 * k} fill={AGED} />
    </pattern>
  );
}

/** Small deterministic per-instance numbers (blink period, delays). */
export function seededUnit(seed: number, n: number): number[] {
  const r = mulberry32(seed);
  return Array.from({ length: n }, () => r());
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
