/*
 * Random helpers. Every v1 export keeps its signature and behaviour; v2 adds a swappable source
 * (dev tests can seed the engine) and a seeded mulberry32.
 */

let source: () => number = Math.random;

/** The current random source in [0, 1). Defaults to Math.random. */
export const random = (): number => source();

/** Dev and tests only: replace the random source (pass null to restore Math.random). */
export function setRandomSource(fn: (() => number) | null): void {
  source = fn ?? Math.random;
}

/** Seeded PRNG (mulberry32). Returns a function producing numbers in [0, 1). */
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

export const rand = (min: number, max: number) => min + random() * (max - min);
export const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1));
export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(random() * arr.length)];
export const chance = (p: number) => random() < p;
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function weighted<T>(items: readonly (readonly [number, T])[]): T | null {
  const total = items.reduce((s, [w]) => s + Math.max(0, w), 0);
  if (total <= 0) return null;
  let r = random() * total;
  for (const [w, v] of items) {
    r -= Math.max(0, w);
    if (r <= 0) return v;
  }
  return items[items.length - 1][1];
}

/** Deterministic string hash (for "Santa's verdict" so the same answers give the same result). */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Pick from a list without repeating the previous pick (per-list memory). */
const lastPicks = new WeakMap<readonly unknown[], number>();
export function pickFresh<T>(arr: readonly T[]): T {
  if (arr.length <= 1) return arr[0];
  const prev = lastPicks.get(arr);
  let i = Math.floor(random() * arr.length);
  if (i === prev) i = (i + 1 + Math.floor(random() * (arr.length - 1))) % arr.length;
  lastPicks.set(arr, i);
  return arr[i];
}
