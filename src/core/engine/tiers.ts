import { LEVELS, rageTier, TIERS, tierRow } from './config';
import type { Engine } from './engine';
import type { ChaosLevel, Tier, TierLevel } from './types';

/*
 * tier = max(timeTier, interactionTier, rageTier, floor). It never goes down except via RESET (T1)
 * or the finale (Probation). The floor is kept in the session record so a reload does not calm it.
 */

export function computeTier(e: Engine): Tier {
  const s = e.state;
  if (s.probation) return 'P';
  const t = e.activeMs() / 1000;
  const mi = s.mi.total;
  let tier: TierLevel = 1;
  for (const key of ['2', '3', '4'] as const) {
    const row = TIERS[key];
    if (!row.enter) continue;
    if (t >= row.enter.t || mi >= row.enter.mi || s.rage >= row.enter.rage) tier = row.tier as TierLevel;
  }
  tier = Math.max(tier, rageTier(s.rage)) as TierLevel;
  const floor = Math.min(5, Math.max(1, e.session.tierFloor)) as TierLevel;
  tier = Math.max(tier, floor) as TierLevel;
  if (tier > e.session.tierFloor) {
    e.session.tierFloor = tier;
    e.markSession();
  }
  return tier;
}

/** Troll rate for a tier and chaos level (Mild x.85 floored at .50, Maximum +.07 capped at .90). */
export function trollRate(tier: Tier, chaos: ChaosLevel): number {
  const base = tierRow(tier).rate;
  if (tier === 'P') return 0.5;
  return LEVELS[chaos].rate(base);
}

/** Follow-up chance for a tier and chaos level. */
export function followUpChance(tier: Tier, chaos: ChaosLevel): number {
  return Math.min(0.9, tierRow(tier).followUp + LEVELS[chaos].followUpAdd);
}

/** Ambient tick range in ms for a tier and chaos level. */
export function ambientRange(tier: Tier, chaos: ChaosLevel): [number, number] {
  const [a, b] = tierRow(tier).ambientMs;
  const m = LEVELS[chaos].ambientMult;
  return [a * m, b * m];
}

export function tierNumber(t: Tier): number {
  return t === 'P' ? 0 : t;
}
