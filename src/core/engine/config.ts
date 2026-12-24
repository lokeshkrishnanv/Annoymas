import type { PageId } from '../../data/chapters';
import type { ButtonClass, ChaosLevel, EventClass, Tier, TierLevel } from './types';

/*
 * Engine constants (spec 10.3, 10.1, 10.9, 10.10, with the CRITIC amendments).
 * Hard limits and the 99% hang are identical at every chaos level.
 */

export const HARD = {
  maxOnScreen: 3,
  maxCentre: 2,
  maxConsecutive: 5,
  cooldownMs: [4000, 6000] as const,
  sequenceEndQuietMs: 1500,
  minSpawnGapMs: 400,
  triggerRepeatMs: 10000,
  maxFollowUpDepth: 1,
  essentialQueueMax: 4,
  progress: {
    climbMinMs: 1400,
    climbMaxMs: 3200,
    buttonClimbMaxMs: 1800,
    /** CRITIC A1: the hang lasts at least 10,250 ms from the first painted 99. */
    hangMinMs: 10250,
    hangMaxMs: 12500,
    completeMs: 750,
    watchdogMs: 18000,
    tickMs: 120,
    hangLineMs: 2400,
    climbLineMs: 700,
    buttonLineMs: 2500,
    backslideMs: 600,
    /** If no animation frame paints within this time (hidden tab), the hang clock starts anyway. */
    paintFallbackMs: 120,
  },
  navTrollsPerSession: 10,
  navInterceptionsMax: 7,
  navCosmeticsMax: 4,
  minInterceptGapMs: 12000,
  /** CRITIC 8: signatures need only 8 s since the end of the previous interception. */
  signatureGapMs: 8000,
  minNavTrollGapMs: 8000,
  cosmeticGapMs: 12000,
  fullscreenLoadersPerSession: 6,
  fullscreenLoaderGapMs: 45000,
  shakeMaxMs: 500,
  shakeGapMs: 4000,
  shakeMaxPx: 6,
  shakeMaxPxMobile: 3,
  joltMaxMs: 500,
  rageMax: 100,
  maxNestedGifts: 3,
  buttonRunTimeoutMs: 20000,
  keyboardRunCap: 2,
  heroLadderTimeoutMs: 25000,
  maxActiveVisuals: 2,
  maxActiveDecorBlocks: 1,
  maxProofMarksPerPage: 8,
  rewardZoneMs: 60000,
  resetPeaceMs: 6000,
  repeatActivationMs: 400,
  rageClick: { clicks: 5, windowMs: 1300, cooldownMs: 6000 },
  /** Dev assertion (10.17): fewer than 60 active timers at all times. */
  maxTimers: 60,
  /** CRITIC A6: a legal notice (the cookie tin) shrinks to a chip after 20 s. */
  legalChipMs: 20000,
  particles: { snowDesktop: 60, snowMobile: 24, confettiDesktop: 80, confettiMobile: 40, gameSparks: 80 },
} as const;

/** Maximum loader length (3.2 + 12.5 + 0.75 = 16.45 s plus the paint fallback) stays under the 18 s watchdog. */
export const MAX_LOADER_MS = HARD.progress.climbMaxMs + HARD.progress.hangMaxMs + HARD.progress.completeMs + HARD.progress.paintFallbackMs;

export interface TierRow {
  tier: Tier;
  name: string;
  /** Enter thresholds (any): active seconds, MIs, rage. */
  enter: { t: number; mi: number; rage: number } | null;
  rate: number;
  heavyShare: number;
  ambientMs: readonly [number, number];
  /** Force a popup sequence of length 2+ if none for this long (ms); Infinity = never. */
  forcedSeqMs: number;
  elfGapMs: number;
  followUp: number;
  clingy: number;
  genericIntercept: number;
  /** Primary essential run cap. */
  runCap: number;
  /** Secondary run cap. */
  secondaryCap: number;
  /** S5 cascade chance on a user dismissal. */
  cascade: number;
  /** C03 silly folio chance on a page enter. */
  sillyFolio: number;
  /** Idle before S4 (ms). */
  idleMs: number;
}

export const TIERS: Readonly<Record<string, TierRow>> = {
  '1': { tier: 1, name: 'Suspicious', enter: { t: 0, mi: 0, rage: 0 }, rate: 0.68, heavyShare: 0.2, ambientMs: [8000, 12000], forcedSeqMs: 40000, elfGapMs: 9000, followUp: 0.35, clingy: 0.3, genericIntercept: 0.2, runCap: 2, secondaryCap: 2, cascade: 0.25, sillyFolio: 0.25, idleMs: 9000 },
  '2': { tier: 2, name: 'Irritating', enter: { t: 75, mi: 10, rage: 21 }, rate: 0.62, heavyShare: 0.25, ambientMs: [7000, 10000], forcedSeqMs: 32000, elfGapMs: 8000, followUp: 0.42, clingy: 0.38, genericIntercept: 0.28, runCap: 3, secondaryCap: 2, cascade: 0.3, sillyFolio: 0.31, idleMs: 9000 },
  '3': { tier: 3, name: 'Hostile', enter: { t: 180, mi: 25, rage: 41 }, rate: 0.7, heavyShare: 0.3, ambientMs: [5000, 8000], forcedSeqMs: 26000, elfGapMs: 7000, followUp: 0.5, clingy: 0.45, genericIntercept: 0.35, runCap: 3, secondaryCap: 3, cascade: 0.35, sillyFolio: 0.38, idleMs: 7000 },
  '4': { tier: 4, name: 'Menace', enter: { t: 360, mi: 45, rage: 61 }, rate: 0.78, heavyShare: 0.35, ambientMs: [7000, 11000], forcedSeqMs: 20000, elfGapMs: 6000, followUp: 0.58, clingy: 0.5, genericIntercept: 0.42, runCap: 4, secondaryCap: 3, cascade: 0.4, sillyFolio: 0.44, idleMs: 7000 },
  '5': { tier: 5, name: 'Threat', enter: { t: Infinity, mi: Infinity, rage: 81 }, rate: 0.85, heavyShare: 0.4, ambientMs: [6000, 10000], forcedSeqMs: 18000, elfGapMs: 6000, followUp: 0.62, clingy: 0.55, genericIntercept: 0.45, runCap: 4, secondaryCap: 3, cascade: 0.45, sillyFolio: 0.5, idleMs: 7000 },
  P: { tier: 'P', name: 'Probation', enter: null, rate: 0.5, heavyShare: 0, ambientMs: [30000, 45000], forcedSeqMs: Infinity, elfGapMs: 20000, followUp: 0.1, clingy: 0, genericIntercept: 0, runCap: 1, secondaryCap: 1, cascade: 0, sillyFolio: 0.2, idleMs: 20000 },
};

export function tierRow(t: Tier): TierRow {
  return TIERS[String(t)];
}

export interface ChaosLevelRow {
  id: ChaosLevel;
  /** Troll-rate transform. */
  rate: (r: number) => number;
  ambientMult: number;
  followUpAdd: number;
  rageMult: number;
  /** Mild: no forced sequences at T5. */
  forceT5: boolean;
}

export const LEVELS: Readonly<Record<ChaosLevel, ChaosLevelRow>> = {
  mild: { id: 'mild', rate: (r) => Math.max(0.5, r * 0.85), ambientMult: 1.5, followUpAdd: 0, rageMult: 0.8, forceT5: false },
  medium: { id: 'medium', rate: (r) => r, ambientMult: 1, followUpAdd: 0, rageMult: 1, forceT5: true },
  maximum: { id: 'maximum', rate: (r) => Math.min(0.9, r + 0.07), ambientMult: 0.75, followUpAdd: 0.08, rageMult: 1.25, forceT5: true },
};

/** Default rage by event class (10.4). */
export const CLASS_RAGE: Readonly<Record<EventClass, number>> = { light: 1, medium: 2, heavy: 3 };

/** Rage budget (10.4, tuned by CRITIC 43 for about 5 to 7 minutes to 100 at Medium). */
export const RAGE = {
  loaderAt99: 4,
  interception: 3,
  rageClick: 6,
  lostGame: 3,
  sequenceFirst: 2,
  sequenceLater: 1,
} as const;

/** Rage level index 0..5 from a rage value. */
export function rageLevelOf(rage: number): number {
  const r = Math.round(rage);
  if (r >= 100) return 5;
  if (r >= 81) return 4;
  if (r >= 61) return 3;
  if (r >= 41) return 2;
  if (r >= 21) return 1;
  return 0;
}

/** Tier floor implied by a rage value (rage >= 21 means T2 and so on). */
export function rageTier(rage: number): TierLevel {
  if (rage >= 81) return 5;
  if (rage >= 61) return 4;
  if (rage >= 41) return 3;
  if (rage >= 21) return 2;
  return 1;
}

/** Run caps per class and tier (10.9). Showcase is the ladder; claim is 1 per session. */
export function runCap(cls: ButtonClass, tier: Tier, keyboard: boolean): number {
  const row = tierRow(tier);
  let cap: number;
  switch (cls) {
    case 'primary':
    case 'showcase':
      cap = row.runCap;
      break;
    case 'secondary':
      cap = row.secondaryCap;
      break;
    case 'decor':
      cap = tier === 'P' ? 1 : 4;
      break;
    case 'claim':
      cap = 1;
      break;
    case 'nav':
      cap = 0;
      break;
  }
  return keyboard ? Math.min(cap, HARD.keyboardRunCap) : cap;
}

/** Session trolls per key (10.9). */
export const SESSION_TROLLS_PER_KEY: Readonly<Record<ButtonClass, number>> = {
  showcase: 6,
  primary: 8,
  claim: 1,
  secondary: 10,
  decor: 20,
  nav: 0,
};

/** B08 fake loading is allowed only on these keys, once per key per session (10.9). */
export const B08_KEYS: readonly string[] = ['wishes:send', 'office:submit', 'leaderboard:save', 'wishes:machine', 'office:appeal'];

/** The hero ticket key (showcase ladder). */
export const SHOWCASE_KEY = 'home:hero-cta';
/** The finale claim ticket: B07 once per session, nothing else. */
export const CLAIM_KEY = 'finale:claim';

/** Signature interceptions per destination (first visit). Home has none. */
export const SIGNATURE: Readonly<Partial<Record<PageId, 'N01' | 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08'>>> = {
  games: 'N01',
  wishes: 'N02',
  shop: 'N03',
  office: 'N04',
  advent: 'N05',
  leaderboard: 'N06',
  about: 'N07',
  finale: 'N08',
};

/**
 * CRITIC 8: 8 of the 10 nav units are reserved for first occurrences, so the brief's named
 * navigation trolls cannot be crowded out by click order. Generic intercepts and the other
 * signatures share the 2 unreserved units.
 */
export const RESERVED_NAV = ['N01', 'N02', 'N03', '404', 'N10', 'C01', 'C02', 'C03'] as const;
export type ReservedNavUnit = (typeof RESERVED_NAV)[number];

/** Ambient pool weights by tier (10.4), interpolated for T2 and T4. */
export function ambientWeights(tier: Tier): { popup: number; visual: number; cosmetic: number; elf: number } {
  switch (tier) {
    case 1:
      return { popup: 6, visual: 3, cosmetic: 1, elf: 1.5 };
    case 2:
      return { popup: 7, visual: 3, cosmetic: 1.25, elf: 1.5 };
    case 3:
      return { popup: 7.5, visual: 3, cosmetic: 1.5, elf: 1.5 };
    case 4:
      return { popup: 5.5, visual: 3, cosmetic: 1.5, elf: 2 };
    case 5:
      return { popup: 6, visual: 3, cosmetic: 1.5, elf: 2 };
    case 'P':
      return { popup: 2, visual: 3, cosmetic: 0, elf: 2 };
  }
}

/** Engine-clock helpers. */
export const SECOND = 1000;
