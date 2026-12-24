/*
 * The Wrapping Vise: rules, numbers and pure helpers (spec 8.3, Cabinet 3).
 * Everything here is deterministic given an rng, so the bot and the gallery can reason about it.
 */

export const VISE_DURATION_MS = 75_000;
export const GIFT_COUNT = 3;
export const VISE_STEPS = ['inspect', 'untie', 'lid'] as const;
export type ViseStep = (typeof VISE_STEPS)[number];
export type GiftIndex = 0 | 1 | 2;

/** Required activations per step: inspect 3 pokes, untie 3 goes, the lid once. */
export const STEP_NEEDS: Record<ViseStep, number> = { inspect: 3, untie: 3, lid: 1 };
/** Completed steps for a full unwrap: three gifts, three steps each. */
export const STEP_TOTAL = GIFT_COUNT * VISE_STEPS.length;
/** The inner gifts scale .82 and .66 (spec). */
export const GIFT_SCALES: readonly [number, number, number] = [1, 0.82, 0.66];

/** Ribbon or tape re-tie: at tug 2 on gift 1 or peel 2 on gift 2, 50% chance, once per game, +2 rage. */
export const RETIE_CHANCE = 0.5;
export const RETIE_AT = 2;
/** Tape measure snaps back: after a completed step, 35% chance, drops one step for 1.3 s, max 2, +1 rage. */
export const SNAPBACK_CHANCE = 0.35;
export const SNAPBACK_MAX = 2;
export const SNAPBACK_MS = 1300;
/** Wrong part clicked: a 450 ms local jolt and minus 5 points. */
export const WRONG_SHAKE_MS = 450;
export const WRONG_PENALTY = 5;
/** Last seconds that tick on the dial (sound only). */
export const FINAL_TICK_S = 10;

/** Score: max(50, 10 x seconds left + 100 - 5 x extra clicks). Seconds left are whole seconds at the freeze. */
export function viseScore(secondsLeft: number, extraClicks: number): number {
  return Math.max(50, 10 * Math.max(0, Math.floor(secondsLeft)) + 100 - WRONG_PENALTY * Math.max(0, extraClicks));
}

/** Rank title printed on the result ticket. */
export function viseTitle(score: number): string {
  if (score >= 600) return 'Suspiciously Fast Unwrapper';
  if (score >= 450) return 'Certified Lid Lifter';
  if (score >= 300) return 'Ribbon Wrangler';
  return 'Tissue Paper Apprentice';
}

/** Whole-number percent shown by the tape measure for a number of completed steps. */
export function stepPercent(done: number): number {
  return Math.round((Math.max(0, Math.min(STEP_TOTAL, done)) / STEP_TOTAL) * 100);
}

/** The part ids a visitor can click. The DOM exposes them as data-vise-part. */
export type VisePart = 'box' | 'lid' | 'bow' | 'strip-0' | 'strip-1' | 'strip-2' | 'twine-l' | 'twine-r';

export interface PartQuery {
  gift: GiftIndex;
  step: ViseStep;
  /** Gift 2: which tape strips are already peeled. */
  peeled: readonly boolean[];
  /** Gift 3: which twine end must be pulled next. */
  twineEnd: 'l' | 'r';
}

/** The untie parts that exist on a gift (their buttons are rendered while the gift is tied). */
export function untieParts(gift: GiftIndex): VisePart[] {
  if (gift === 0) return ['bow'];
  if (gift === 1) return ['strip-0', 'strip-1', 'strip-2'];
  return ['twine-l', 'twine-r'];
}

/** True when clicking `part` is the right move for the current step. */
export function isCorrectPart(q: PartQuery, part: VisePart): boolean {
  if (q.step === 'inspect') return part === 'box';
  if (q.step === 'lid') return part === 'lid';
  if (q.gift === 0) return part === 'bow';
  if (q.gift === 1) {
    if (!part.startsWith('strip-')) return false;
    const i = Number(part.slice(6));
    return !q.peeled[i];
  }
  return part === (q.twineEnd === 'l' ? 'twine-l' : 'twine-r');
}

/** One judge score paddle value, 0.4 to 6.4. Tinsel has never awarded a seven. */
export function paddleScore(rng: () => number): string {
  return (0.4 + Math.floor(rng() * 61) / 10).toFixed(1);
}

/** mm:ss style seconds for the stopwatch chip: 07.3 */
export function stopwatchText(ms: number): string {
  const s = Math.max(0, ms) / 1000;
  const whole = Math.floor(s);
  const tenth = Math.floor((s - whole) * 10);
  return `${String(whole).padStart(2, '0')}.${tenth}`;
}
