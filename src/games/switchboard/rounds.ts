import { SB_COPY } from './copy';

/*
 * Round tables for THE SWITCHBOARD OF DOOM (spec 8.3, Cabinet 2). Pure data and pure functions:
 * no React, no timers, no engine. Every step has exactly one valid target.
 */

export type KeyColour = 'red' | 'forest' | 'snow' | 'burgundy' | 'frost' | 'gold';
export type Picto = 'tree' | 'present' | 'bell' | 'star' | 'snowflake' | 'bauble' | 'cookie' | 'stocking' | 'candle';

export interface KeySpec {
  id: string;
  /** The printed slip label. */
  label: string;
  colour: KeyColour;
  /** Enamel transfer picture (round 5). */
  picto?: Picto;
  /** A handwritten sticky note stuck over the slip (Tinsel's, so it may lie; the typed slip never does). */
  sticky?: string;
}

export interface FakeSpec {
  text: string;
  /** Round-clock time it is slapped on (ms). */
  atMs: number;
  /** Real time it stays (ms). The round clock is paused meanwhile. */
  forMs: number;
  /** What following the note would mean, for the "you trusted the handwriting" insult. */
  bait: { label?: string; colour?: KeyColour };
}

export interface StepSpec {
  card: string;
  target: string;
  /** 'sure': the target needs two presses (round 2). 'safety': a brass SAFETY catch, two presses (round 5c). */
  double?: 'sure' | 'safety';
  fake?: FakeSpec;
  /** Round 1: the target swaps with a random button on its first mouse hover. */
  swapOnHover?: boolean;
  /** Round 1 on touch: one shuffle this long after the round starts. */
  touchShuffleAtMs?: number;
  /** Round 3: shuffle every n ms, at most max times. */
  shuffle?: { everyMs: number; max: number };
  /** Round 5a: all positions shuffle once at this step time. */
  shuffleOnceAtMs?: number;
  /** Rounds 4 and 5c: the target dodges along its rail this many times (mouse only). */
  dodges?: number;
  /** Red pencil line once the dodges are spent. */
  tiredNote?: string;
  /** Show tiredNote straight away when dodges cannot happen (touch, keyboard-only, easy mode). */
  noteWhenStill?: boolean;
  /** Decoy slips flicker among these labels. */
  flicker?: { everyMs: number; pool: readonly string[]; share: number };
  /** At step start, this key's printed slip is replaced (round 5c). */
  relabel?: { id: string; label: string };
  /** At step start, decoy slips go back to their printed labels. */
  resetLabels?: boolean;
}

export interface RoundSpec {
  n: 1 | 2 | 3 | 4 | 5;
  keys: KeySpec[];
  timeMs: number;
  steps: StepSpec[];
  /** Round 5: every key hangs on its own patch cord, and the cords tangle. */
  cords: boolean;
}

export const ROUNDS = 5;
export const MAX_STRIKES = 5;
export const ROUND_MS = 15000;
export const FINAL_MS = 20000;
export const FAKE_AT_MS = 1300;
export const FAKE_FOR_MS = 1200;
export const HINT_AT_MS = 6000;
export const DODGE_RETURN_MS = 1200;

const PALETTE: KeyColour[] = ['red', 'forest', 'snow', 'burgundy', 'frost'];
const DECOY_PICTOS: Picto[] = ['present', 'bell', 'star', 'snowflake', 'bauble', 'cookie', 'stocking', 'candle'];

export type Rng = () => number;

export function shuffled<T>(arr: readonly T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A permutation of 0..n-1 with no fixed points, so every button really moves. */
export function derangement(n: number, rng: Rng): number[] {
  for (let tries = 0; tries < 50; tries++) {
    const p = shuffled(
      Array.from({ length: n }, (_, i) => i),
      rng,
    );
    if (p.every((v, i) => v !== i)) return p;
  }
  return Array.from({ length: n }, (_, i) => (i + 1) % n);
}

let serial = 0;
function key(label: string, colour: KeyColour, picto?: Picto): KeySpec {
  serial += 1;
  return { id: `k${serial.toString(36)}`, label, colour, picto };
}

function colours(n: number, rng: Rng): KeyColour[] {
  const out: KeyColour[] = [];
  const base = shuffled(PALETTE, rng);
  for (let i = 0; i < n; i++) out.push(base[i % base.length]);
  return shuffled(out, rng);
}

export function makeRound(n: number, rng: Rng): RoundSpec {
  const C = SB_COPY.cards;
  switch (n) {
    case 1: {
      const labels = ['SAVE CHRISTMAS', 'DO NOT PRESS', 'NOT THIS ONE', 'TRUST ME', 'SANTA APPROVED', 'THIS IS THE BUTTON'];
      const cs = colours(labels.length, rng);
      const keys = labels.map((l, i) => key(l, cs[i]));
      return {
        n: 1,
        keys: shuffled(keys, rng),
        timeMs: ROUND_MS,
        cords: false,
        steps: [{ card: C.r1, target: keys[0].id, swapOnHover: true, touchShuffleAtMs: 400 }],
      };
    }
    case 2: {
      const labels = ['DO NOT PRESS', 'SAVE CHRISTMAS', 'PRESS ME', 'NOT THIS ONE', 'TRUST ME', 'SANTA APPROVED', 'THIS IS THE BUTTON'];
      const cs = colours(labels.length, rng);
      const keys = labels.map((l, i) => key(l, cs[i]));
      return {
        n: 2,
        keys: shuffled(keys, rng),
        timeMs: ROUND_MS,
        cords: false,
        steps: [
          {
            card: C.r2,
            target: keys[0].id,
            double: 'sure',
            fake: { text: SB_COPY.fakes.r2, atMs: FAKE_AT_MS, forMs: FAKE_FOR_MS, bait: { label: 'SAVE CHRISTMAS' } },
          },
        ],
      };
    }
    case 3: {
      // The target's printed slip tells the truth; Tinsel's sticky note over it lies (CRITIC 12).
      const target = { ...key('THE GOLD ONE', 'gold'), sticky: 'NOT THIS ONE' };
      const labels = shuffled(['SAVE CHRISTMAS', 'THIS IS THE BUTTON', 'TRUST ME', 'SANTA APPROVED', 'DO NOT PRESS', 'PRESS ME', 'NOT THIS ONE'], rng);
      // At least two reds, so the fake note has something to bait with. Never a second gold.
      const cs = shuffled<KeyColour>(['red', 'red', 'forest', 'snow', 'burgundy', 'frost', rng() < 0.5 ? 'red' : 'forest'], rng);
      const keys = [target, ...labels.map((l, i) => key(l, cs[i]))];
      return {
        n: 3,
        keys: shuffled(keys, rng),
        timeMs: ROUND_MS,
        cords: false,
        steps: [
          {
            card: C.r3,
            target: target.id,
            fake: { text: SB_COPY.fakes.r3, atMs: FAKE_AT_MS, forMs: FAKE_FOR_MS, bait: { colour: 'red' } },
            shuffle: { everyMs: 2200, max: 3 },
          },
        ],
      };
    }
    case 4: {
      const labels = ['TRUST ME', 'TRUST ME?', 'TRUST NO ONE', 'DON\u2019T TRUST ME', 'TRUST M E', 'SAVE CHRISTMAS', 'SANTA APPROVED', 'THIS IS THE BUTTON'];
      const cs = colours(labels.length, rng);
      const keys = labels.map((l, i) => key(l, cs[i]));
      return {
        n: 4,
        keys: shuffled(keys, rng),
        timeMs: ROUND_MS,
        cords: false,
        steps: [
          {
            card: C.r4,
            target: keys[0].id,
            dodges: 3,
            tiredNote: SB_COPY.notes.tired,
            flicker: { everyMs: 1700, pool: ['TRUST ME?', 'TRUST NO ONE', 'DON\u2019T TRUST ME', 'TRUST M E'], share: 0.45 },
          },
        ],
      };
    }
    default: {
      // 3 x 3 on tangling patch cords. Eight red keys and one that is not; the tree is always on a red key.
      // The slips "TREE" and "NOT RED" are printed on red decoys: the picture and the enamel are the truth.
      const neutral = shuffled(['SAVE CHRISTMAS', 'TRUST ME', 'PRESS ME', 'NOT THIS ONE', 'DO NOT PRESS', 'SANTA APPROVED', 'THIS IS THE BUTTON'], rng);
      const notRed = shuffled<KeyColour>(['snow', 'frost', 'forest'], rng)[0];
      const pictos = shuffled(DECOY_PICTOS, rng);
      const tree = key(neutral[0], 'red', 'tree');
      const plain = key(neutral[1], notRed, pictos[0]);
      const decoyLabels = shuffled(['TREE', 'NOT RED', ...neutral.slice(2)], rng);
      const reds = decoyLabels.map((l, i) => key(l, 'red', pictos[i + 1]));
      const others = [plain, ...reds];
      // The final key is a red key that is not the tree, so part (c) points somewhere new.
      const finalKey = shuffled(reds, rng)[0];
      return {
        n: 5,
        keys: shuffled([tree, ...others], rng),
        timeMs: FINAL_MS,
        cords: true,
        steps: [
          { card: C.r5a, target: tree.id, shuffleOnceAtMs: 1500 },
          {
            card: C.r5b,
            target: plain.id,
            flicker: { everyMs: 1700, pool: ['NOT RED', 'RED', 'THIS ONE', 'NOT THIS ONE', 'PRESS ME', 'TREE'], share: 0.5 },
          },
          {
            card: C.r5c,
            target: finalKey.id,
            double: 'safety',
            dodges: 2,
            tiredNote: SB_COPY.notes.lastOne,
            noteWhenStill: true,
            relabel: { id: finalKey.id, label: 'FINE. PRESS ME.' },
            resetLabels: true,
          },
        ],
      };
    }
  }
}

/** The insult for a wrong press, keyed by the label the player actually saw. */
export function insultFor(seenLabel: string, followedNote: boolean, rng: Rng): string {
  const I = SB_COPY.insults;
  if (followedNote) return I.followedNote;
  if (seenLabel === 'DO NOT PRESS') return I['DO NOT PRESS'];
  if (seenLabel === 'NOT THIS ONE') return I['NOT THIS ONE'];
  if (seenLabel.includes('TRUST')) return I.trust;
  return I.generic[Math.floor(rng() * I.generic.length)];
}

/** Score per round (spec): 200 + 10 x whole seconds left. */
export function roundScore(msLeft: number): number {
  return 200 + 10 * Math.max(0, Math.ceil(msLeft / 1000));
}

/** Final score (spec): the round scores minus 50 per mistake, floor 0. */
export function finalScore(roundScores: readonly number[], strikes: number): number {
  return Math.max(
    0,
    roundScores.reduce((a, b) => a + b, 0) - 50 * strikes,
  );
}
