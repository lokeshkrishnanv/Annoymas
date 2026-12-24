import type { GameEvents, GameResult } from '../types';
import { mulberry32 } from '../../art/geometry';
import { SB_COPY } from './copy';
import {
  DODGE_RETURN_MS,
  HINT_AT_MS,
  MAX_STRIKES,
  ROUNDS,
  derangement,
  finalScore,
  insultFor,
  makeRound,
  roundScore,
  type KeyColour,
  type Picto,
  type Rng,
  type RoundSpec,
  type StepSpec,
} from './rounds';

/*
 * The switchboard's rules as a small state machine (spec 8.3, Cabinet 2). No React, no engine and no
 * timers of its own: the view calls tick(now) about 20 times a second, and every schedule is measured on
 * two clocks that stop while the tab is hidden:
 *   rt     game real time (fake-note length, dodge returns, transitions)
 *   clock  the round clock, which also stops while a fake note shows or the card is being typed.
 * The view reads immutable snapshots through subscribe/getSnapshot (useSyncExternalStore).
 */

export type Phase = 'attract' | 'playing' | 'between' | 'over';

export interface KeyState {
  id: string;
  /** The label on the slip right now (flickers and relabels change it). */
  label: string;
  colour: KeyColour;
  picto?: Picto;
  /** Tinsel's handwritten sticky note over the slip. */
  sticky?: string;
  /** Red pencil correction above the slip (always true). */
  note?: string;
  /** 'sure' armed after the first press in round 2. */
  armed: boolean;
  /** Round 5c: the brass SAFETY catch. */
  safety?: 'closed' | 'open';
}

export interface TickerLine {
  text: string;
  tone: 'ready' | 'idle' | 'insult' | 'ok';
  key: number;
}

export interface SwitchboardResultView {
  won: boolean;
  score: number;
  rounds: number;
  insults: number;
  mistakes: number;
  timeouts: number;
  ranAway: number;
  notesIgnored: number;
}

export interface SwitchboardSnapshot {
  phase: Phase;
  /** 0 to 4. */
  roundIndex: number;
  stepIndex: number;
  stepCount: number;
  /** Bumps on every new layout (new round or a retry after a timeout). */
  roundKey: number;
  keys: Readonly<Record<string, KeyState>>;
  /** order[slot] = key id. */
  order: readonly string[];
  /** Bumps on every swap or shuffle; moveKind says which. */
  orderKey: number;
  moveKind: 'swap' | 'shuffle' | 'none';
  cords: boolean;
  card: { text: string; heading: string; sub?: string; key: number; typingMs: number };
  fake: { text: string; key: number } | null;
  timeLeftMs: number;
  timeTotalMs: number;
  paused: boolean;
  strikes: number;
  mistakes: number;
  timeouts: number;
  roundsDone: number;
  score: number;
  ticker: TickerLine;
  /** Bumps on a wrong press or a timeout: ring the bell, slam the stamp. */
  wrong: { key: number; id: string | null; word: 'WRONG.' | 'TOO SLOW.' };
  dodge: { id: string; side: -1 | 0 | 1; key: number } | null;
  glint: { id: string; key: number } | null;
  /** Bumps on every accepted press (for the press flash on keyboard activations). */
  press: { id: string; key: number } | null;
  /** The current step's target (exposed for the dev gallery and the hint glint only). */
  targetId: string | null;
  easy: boolean;
  hint: boolean;
  result: SwitchboardResultView | null;
}

export interface MachineOptions {
  events: GameEvents;
  seed?: number;
  isReduced: () => boolean;
  canHover: () => boolean;
}

const TYPE_MS_PER_CHAR = 28;
const TYPE_MAX_MS = 1400;
const BETWEEN_MS = 950;
const WRONG_LOCK_MS = 300;
const STEP_LOCK_MS = 350;

export class SwitchboardMachine {
  private events: GameEvents;
  private readonly isReduced: () => boolean;
  private readonly canHover: () => boolean;
  private rng: Rng;
  private s: SwitchboardSnapshot;
  private readonly subs = new Set<() => void>();

  private round: RoundSpec | null = null;
  private step: StepSpec | null = null;
  private last: number | null = null;
  private rt = 0;
  private clock = 0;
  private stepClock = 0;
  private typingUntil = 0;
  private fakeUntil = 0;
  private lockUntil = 0;
  private betweenUntil = 0;
  private betweenNext: (() => void) | null = null;
  private dodgeReturnAt = 0;
  private roundScores: number[] = [];
  private insults = 0;
  private ranAway = 0;
  private notesShown = 0;
  private hoverDevice = true;
  // per step
  private swapUsed = false;
  private shufflesDone = 0;
  private touchShuffleDone = false;
  private shuffleOnceDone = false;
  private fakeDone = false;
  private flickerNextAt = 0;
  private dodgesUsed = 0;
  private hintDone = false;
  private lastTickSecond = -1;

  constructor(opts: MachineOptions) {
    this.events = opts.events;
    this.isReduced = opts.isReduced;
    this.canHover = opts.canHover;
    this.rng = mulberry32(opts.seed ?? (Date.now() >>> 0));
    this.s = {
      phase: 'attract',
      roundIndex: 0,
      stepIndex: 0,
      stepCount: 1,
      roundKey: 0,
      keys: {},
      order: [],
      orderKey: 0,
      moveKind: 'none',
      cords: false,
      card: { text: SB_COPY.cards.r1, heading: SB_COPY.roundLabel(1), key: 0, typingMs: 0 },
      fake: null,
      timeLeftMs: 15000,
      timeTotalMs: 15000,
      paused: false,
      strikes: 0,
      mistakes: 0,
      timeouts: 0,
      roundsDone: 0,
      score: 0,
      ticker: { text: SB_COPY.tickerReady, tone: 'ready', key: 0 },
      wrong: { key: 0, id: null, word: 'WRONG.' },
      dodge: null,
      glint: null,
      press: null,
      targetId: null,
      easy: false,
      hint: false,
      result: null,
    };
  }

  // ---- store -------------------------------------------------------------------------------------

  subscribe = (fn: () => void) => {
    this.subs.add(fn);
    return () => {
      this.subs.delete(fn);
    };
  };

  getSnapshot = () => this.s;

  private set(patch: Partial<SwitchboardSnapshot>) {
    this.s = { ...this.s, ...patch };
    this.subs.forEach((f) => f());
  }

  private patchKey(id: string, patch: Partial<KeyState>) {
    const k = this.s.keys[id];
    if (!k) return;
    this.set({ keys: { ...this.s.keys, [id]: { ...k, ...patch } } });
  }

  setEvents(events: GameEvents) {
    this.events = events;
  }

  /** Mercy flags (spec 8.3): hint after 2 losses, easy mode when offered and accepted. Read at start. */
  setFlags(flags: { easy: boolean; hint: boolean }) {
    if (this.s.easy !== flags.easy || this.s.hint !== flags.hint) this.set(flags);
  }

  // ---- lifecycle ---------------------------------------------------------------------------------

  start() {
    if (this.s.phase === 'playing' || this.s.phase === 'between') return;
    this.roundScores = [];
    this.insults = 0;
    this.ranAway = 0;
    this.notesShown = 0;
    this.rt = 0;
    this.last = null;
    this.set({
      phase: 'playing',
      strikes: 0,
      mistakes: 0,
      timeouts: 0,
      roundsDone: 0,
      score: 0,
      result: null,
      ticker: { text: SB_COPY.tickerIdle, tone: 'idle', key: this.s.ticker.key + 1 },
    });
    this.events.start();
    this.events.heckle(SB_COPY.heckles.start, 'tinsel');
    this.beginRound(0);
  }

  /** The player walked away or the view unmounted mid-game. */
  abort() {
    if (this.s.phase === 'playing' || this.s.phase === 'between') {
      this.events.abort();
      this.betweenNext = null;
      this.set({ phase: 'attract', fake: null, dodge: null, glint: null, targetId: null });
    }
  }

  get playing() {
    return this.s.phase === 'playing' || this.s.phase === 'between';
  }

  // ---- rounds and steps --------------------------------------------------------------------------

  private beginRound(index: number) {
    const round = makeRound(index + 1, this.rng);
    this.round = round;
    this.clock = 0;
    this.lastTickSecond = -1;
    this.hintDone = false;
    this.hoverDevice = this.canHover();
    const keys: Record<string, KeyState> = {};
    for (const k of round.keys) keys[k.id] = { id: k.id, label: k.label, colour: k.colour, picto: k.picto, sticky: k.sticky, armed: false };
    this.set({
      phase: 'playing',
      roundIndex: index,
      roundKey: this.s.roundKey + 1,
      keys,
      order: round.keys.map((k) => k.id),
      moveKind: 'none',
      cords: round.cords,
      stepCount: round.steps.length,
      timeLeftMs: round.timeMs,
      timeTotalMs: round.timeMs,
      dodge: null,
      glint: null,
      fake: null,
    });
    if (index === 2) this.events.heckle(SB_COPY.heckles.r3, 'tinsel');
    if (index === 4) this.events.heckle(SB_COPY.heckles.r5, 'tinsel');
    this.beginStep(0);
  }

  private beginStep(j: number) {
    const round = this.round;
    if (!round) return;
    const step = round.steps[j];
    this.step = step;
    this.stepClock = 0;
    this.swapUsed = false;
    this.shufflesDone = 0;
    this.touchShuffleDone = false;
    this.shuffleOnceDone = false;
    this.fakeDone = false;
    this.dodgesUsed = 0;
    this.flickerNextAt = step.flicker?.everyMs ?? 0;
    this.fakeUntil = 0;

    const keys: Record<string, KeyState> = {};
    for (const spec of round.keys) {
      const prev = this.s.keys[spec.id];
      const label = step.resetLabels ? spec.label : (prev?.label ?? spec.label);
      keys[spec.id] = { ...prev, id: spec.id, colour: spec.colour, picto: spec.picto, sticky: spec.sticky, label, note: undefined, armed: false, safety: undefined };
    }
    if (step.relabel) keys[step.relabel.id] = { ...keys[step.relabel.id], label: step.relabel.label };
    if (step.double === 'safety') keys[step.target] = { ...keys[step.target], safety: 'closed' };
    const still = !this.hoverDevice || this.s.easy;
    if (step.noteWhenStill && still && step.tiredNote) keys[step.target] = { ...keys[step.target], note: step.tiredNote };

    const typingMs = this.isReduced() ? 0 : Math.min(TYPE_MAX_MS, step.card.length * TYPE_MS_PER_CHAR);
    this.typingUntil = this.rt + typingMs;
    this.lockUntil = Math.max(this.lockUntil, this.rt + (j > 0 ? STEP_LOCK_MS : 0));
    this.set({
      stepIndex: j,
      keys,
      dodge: null,
      fake: null,
      targetId: step.target,
      card: {
        text: step.card,
        heading: SB_COPY.roundLabel(round.n),
        sub: round.steps.length > 1 ? SB_COPY.partLabel(j + 1) : undefined,
        key: this.s.card.key + 1,
        typingMs,
      },
      paused: typingMs > 0,
    });
  }

  private stepDone() {
    const round = this.round;
    if (!round) return;
    const j = this.s.stepIndex;
    this.events.sfx('ding');
    if (j + 1 < round.steps.length) {
      this.beginStep(j + 1);
      return;
    }
    const gained = roundScore(this.s.timeLeftMs);
    this.roundScores.push(gained);
    const roundsDone = this.s.roundsDone + 1;
    const line = SB_COPY.connected[(roundsDone - 1) % SB_COPY.connected.length];
    this.set({
      roundsDone,
      score: finalScore(this.roundScores, this.s.strikes),
      ticker: { text: line, tone: 'ok', key: this.s.ticker.key + 1 },
      dodge: null,
      fake: null,
      targetId: null,
      phase: 'between',
    });
    this.betweenUntil = this.rt + BETWEEN_MS;
    this.betweenNext = roundsDone >= ROUNDS ? () => this.finish(true) : () => this.beginRound(this.s.roundIndex + 1);
  }

  private strike(kind: 'wrong' | 'timeout', id: string | null) {
    const strikes = this.s.strikes + 1;
    this.insults += 1;
    let text: string;
    if (kind === 'timeout') {
      text = SB_COPY.insults.timeout;
    } else {
      const k = id ? this.s.keys[id] : undefined;
      const bait = this.step?.fake?.bait;
      const followed = Boolean(
        k && this.fakeDone && bait && ((bait.label && k.label === bait.label) || (bait.colour && k.colour === bait.colour)),
      );
      text = insultFor(k?.label ?? '', followed, this.rng);
    }
    this.events.sfx('bell');
    if (kind === 'wrong') this.events.rage(2, SB_COPY.rage.wrong);
    if (strikes === 3) this.events.heckle(SB_COPY.heckles.third, 'tinsel');
    this.set({
      strikes,
      mistakes: this.s.mistakes + (kind === 'wrong' ? 1 : 0),
      timeouts: this.s.timeouts + (kind === 'timeout' ? 1 : 0),
      score: finalScore(this.roundScores, strikes),
      ticker: { text, tone: 'insult', key: this.s.ticker.key + 1 },
      wrong: { key: this.s.wrong.key + 1, id, word: kind === 'timeout' ? 'TOO SLOW.' : 'WRONG.' },
    });
    this.lockUntil = this.rt + WRONG_LOCK_MS;
    if (strikes >= MAX_STRIKES) {
      this.set({ phase: 'between', dodge: null, fake: null, targetId: null });
      this.betweenUntil = this.rt + BETWEEN_MS;
      this.betweenNext = () => this.finish(false);
    } else if (kind === 'timeout') {
      this.set({ phase: 'between', dodge: null, fake: null, targetId: null });
      this.betweenUntil = this.rt + BETWEEN_MS;
      const again = this.s.roundIndex;
      this.betweenNext = () => this.beginRound(again);
    }
  }

  private finish(won: boolean) {
    const score = finalScore(this.roundScores, this.s.strikes);
    const view: SwitchboardResultView = {
      won,
      score,
      rounds: this.s.roundsDone,
      insults: this.insults,
      mistakes: this.s.mistakes,
      timeouts: this.s.timeouts,
      ranAway: this.ranAway,
      notesIgnored: this.notesShown,
    };
    this.round = null;
    this.step = null;
    this.set({ phase: 'over', result: view, score, dodge: null, fake: null, glint: null, targetId: null });
    const T = SB_COPY.ticket;
    const result: GameResult = {
      won,
      score,
      title: won ? 'Christmas Saved (Unasked)' : 'Line Disconnected',
      stats: {
        rounds: `${view.rounds}/5`,
        insults: view.insults,
        mistakes: view.mistakes,
        timeouts: view.timeouts,
        ranAway: view.ranAway,
        notes: view.notesIgnored,
        verdict: won ? T.winVerdict : T.loseLine,
      },
    };
    this.events.sfx(won ? 'win' : 'lose');
    this.events.heckle(won ? SB_COPY.heckles.win : SB_COPY.heckles.lose, won ? 'santa' : 'tinsel');
    this.events.end(result);
  }

  // ---- input -------------------------------------------------------------------------------------

  /** A key was activated (click, tap, Enter or Space). */
  press(id: string) {
    if (this.s.phase !== 'playing' || !this.step) return;
    if (this.rt < this.lockUntil) return;
    const k = this.s.keys[id];
    if (!k) return;
    this.events.sfx('click');
    this.set({ press: { id, key: (this.s.press?.key ?? 0) + 1 } });
    if (id !== this.step.target) {
      this.strike('wrong', id);
      return;
    }
    if (this.step.double === 'sure' && !k.armed) {
      this.patchKey(id, { armed: true, note: SB_COPY.notes.sure });
      return;
    }
    if (this.step.double === 'safety' && k.safety === 'closed') {
      this.events.sfx('clack');
      this.patchKey(id, { safety: 'open', armed: true, note: k.note ?? SB_COPY.notes.safetyOpen });
      return;
    }
    this.stepDone();
  }

  /**
   * The pointer entered a key. Only a real mouse can trigger swaps and dodges (spec: dodges are mouse-only).
   * side: which half of the key the pointer came in on (-1 left, 1 right), so a dodge runs the other way.
   */
  hover(id: string, pointerType: string, side: -1 | 1) {
    const step = this.step;
    if (this.s.phase !== 'playing' || !step || pointerType !== 'mouse' || this.s.easy) return;
    if (id !== step.target) return;
    if (step.swapOnHover && !this.swapUsed) {
      this.swapUsed = true;
      this.swapWithRandom(id);
      this.events.rage(1, SB_COPY.rage.swap);
      return;
    }
    const max = step.dodges ?? 0;
    if (this.dodgesUsed >= max) return;
    const cur = this.s.dodge;
    if (cur && cur.id === id && cur.side !== 0 && this.rt < this.dodgeReturnAt - DODGE_RETURN_MS + 200) return;
    this.dodgesUsed += 1;
    this.ranAway += 1;
    this.events.rage(1, SB_COPY.rage.dodge);
    this.events.sfx('pop');
    this.dodgeReturnAt = this.rt + DODGE_RETURN_MS;
    if (this.isReduced()) {
      // Reduced motion: the dodge becomes a label change in red pencil.
      const shy = SB_COPY.notes.shy;
      this.patchKey(id, { note: shy[Math.min(shy.length - 1, this.dodgesUsed - 1)] });
      this.set({ dodge: { id, side: 0, key: (cur?.key ?? 0) + 1 } });
      return;
    }
    const nextSide: -1 | 1 = cur && cur.id === id && cur.side !== 0 ? (cur.side === 1 ? -1 : 1) : side === -1 ? 1 : -1;
    this.set({ dodge: { id, side: nextSide, key: (cur?.key ?? 0) + 1 } });
  }

  // ---- movement ----------------------------------------------------------------------------------

  private swapWithRandom(id: string) {
    const order = this.s.order.slice();
    const i = order.indexOf(id);
    if (i < 0 || order.length < 2) return;
    let j = Math.floor(this.rng() * (order.length - 1));
    if (j >= i) j += 1;
    [order[i], order[j]] = [order[j], order[i]];
    this.events.sfx('zip');
    this.set({ order, orderKey: this.s.orderKey + 1, moveKind: 'swap' });
  }

  private shuffleAll() {
    const order = this.s.order;
    const p = derangement(order.length, this.rng);
    const next: string[] = new Array(order.length);
    order.forEach((id, i) => {
      next[p[i]] = id;
    });
    this.events.sfx('zip');
    this.events.rage(1, SB_COPY.rage.shuffle);
    this.set({ order: next, orderKey: this.s.orderKey + 1, moveKind: 'shuffle', dodge: null });
  }

  private flicker() {
    const step = this.step;
    if (!step?.flicker) return;
    const { pool, share } = step.flicker;
    const keys = { ...this.s.keys };
    let changed = 0;
    const decoys = this.s.order.filter((id) => id !== step.target);
    for (const id of decoys) {
      if (this.rng() >= share) continue;
      const k = keys[id];
      const options = pool.filter((l) => l !== k.label);
      keys[id] = { ...k, label: options[Math.floor(this.rng() * options.length)] };
      changed += 1;
    }
    if (changed === 0 && decoys.length) {
      const id = decoys[Math.floor(this.rng() * decoys.length)];
      const k = keys[id];
      const options = pool.filter((l) => l !== k.label);
      keys[id] = { ...k, label: options[Math.floor(this.rng() * options.length)] };
    }
    this.events.sfx('tick');
    this.set({ keys });
  }

  // ---- time --------------------------------------------------------------------------------------

  tick(now: number, hidden = false) {
    const dt = this.last === null || hidden ? 0 : Math.max(0, Math.min(250, now - this.last));
    this.last = now;
    const phase = this.s.phase;
    if (phase !== 'playing' && phase !== 'between') return;
    this.rt += dt;

    if (phase === 'between') {
      if (this.rt >= this.betweenUntil && this.betweenNext) {
        const next = this.betweenNext;
        this.betweenNext = null;
        next();
      }
      return;
    }

    const step = this.step;
    const round = this.round;
    if (!step || !round) return;
    const easy = this.s.easy;

    if (this.s.fake && this.rt >= this.fakeUntil) this.set({ fake: null });
    const paused = this.rt < this.typingUntil || this.s.fake !== null;
    if (!paused) {
      this.clock += dt;
      this.stepClock += dt;
    }

    // Tinsel's fake note (the round clock stops while it shows).
    if (step.fake && !this.fakeDone && this.stepClock >= step.fake.atMs) {
      this.fakeDone = true;
      this.notesShown += 1;
      this.fakeUntil = this.rt + step.fake.forMs;
      this.events.rage(1, SB_COPY.rage.fake);
      this.events.sfx('pop');
      this.set({ fake: { text: step.fake.text, key: (this.s.fake?.key ?? 0) + 1 + this.s.card.key * 10 } });
    }
    // Round 1 on touch: one shuffle 400 ms in.
    if (!easy && step.touchShuffleAtMs !== undefined && !this.hoverDevice && !this.touchShuffleDone && this.stepClock >= step.touchShuffleAtMs) {
      this.touchShuffleDone = true;
      this.shuffleAll();
    }
    // Round 3: every 2.2 s, at most 3 times.
    if (!easy && step.shuffle && this.shufflesDone < step.shuffle.max && this.stepClock >= (this.shufflesDone + 1) * step.shuffle.everyMs) {
      this.shufflesDone += 1;
      this.shuffleAll();
    }
    // Round 5a: once.
    if (!easy && step.shuffleOnceAtMs !== undefined && !this.shuffleOnceDone && this.stepClock >= step.shuffleOnceAtMs) {
      this.shuffleOnceDone = true;
      this.shuffleAll();
    }
    // Decoy slips flicker.
    if (step.flicker && this.stepClock >= this.flickerNextAt) {
      this.flickerNextAt += step.flicker.everyMs;
      this.flicker();
    }
    // Mercy: the target's frame glints once, six seconds into the round.
    if (this.s.hint && !this.hintDone && this.clock >= HINT_AT_MS) {
      this.hintDone = true;
      this.set({ glint: { id: step.target, key: (this.s.glint?.key ?? 0) + 1 } });
    }
    // A dodged button slides home; once its dodges are spent it is tired and says so.
    const d = this.s.dodge;
    if (d && this.rt >= this.dodgeReturnAt && (d.side !== 0 || this.dodgesUsed >= (step.dodges ?? 0))) {
      const spent = this.dodgesUsed >= (step.dodges ?? 0);
      this.set({ dodge: d.side !== 0 ? { ...d, side: 0, key: d.key + 1 } : null });
      if (spent && step.tiredNote && this.s.keys[step.target]?.note !== step.tiredNote) {
        this.patchKey(step.target, { note: step.tiredNote });
      }
    }

    const timeLeftMs = Math.max(0, round.timeMs - this.clock);
    const sec = Math.ceil(timeLeftMs / 1000);
    if (sec <= 3 && sec >= 1 && sec !== this.lastTickSecond) {
      this.lastTickSecond = sec;
      this.events.sfx('tick');
    }
    if (timeLeftMs <= 0) {
      this.set({ timeLeftMs: 0, paused: false });
      this.strike('timeout', null);
      return;
    }
    const rounded = Math.ceil(timeLeftMs / 100) * 100;
    if (rounded !== this.s.timeLeftMs || paused !== this.s.paused) this.set({ timeLeftMs: rounded, paused });
  }
}
