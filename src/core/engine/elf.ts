import { CLICK_HECKLES, POKE_LADDER, POKE_POOL, RAGE_BANDS, REACTIONS, SUMMON_LINES } from '../../data/copy/elf';
import { clamp, pick, pickFresh, random } from '../random';
import type { Engine } from './engine';
import type { ElfEntrance, ElfMood, Rect } from './types';

export interface SayOptions {
  mood?: ElfMood;
  /** Forced lines ignore the tier gap but are spaced 2.5 s apart (queued, max 2 waiting). */
  force?: boolean;
  entrance?: ElfEntrance;
  /** Bubble duration in ms (default clamp(2400 + 50 x chars, 3400, 7500)). */
  duration?: number;
  /** Big announcements use the rope drop (entrance B). */
  big?: boolean;
  /** Scripted timelines (10.15): show now, replacing the bubble, ignoring the 2.5 s forced gap. */
  immediate?: boolean;
}

const FORCED_GAP_MS = 2500;

/*
 * Tinsel's channel (10.13): chaos.elf.say(line, { mood, force, entrance }).
 */
export class ElfSys {
  private lastLineAt = -Infinity;
  private lastForcedAt = -Infinity;
  private lastEntrance: ElfEntrance = 'A';
  private queue: { line: string; opts: SayOptions }[] = [];
  private bubble = 1;
  private peekN = 1;
  private peekTimes: number[] = [];

  constructor(private e: Engine) {}

  /** Default face for the current rage band (5.3 rage defaults). */
  defaultMood(): ElfMood {
    const r = this.e.state.rage;
    const band = RAGE_BANDS.find((b) => r >= b.min && r <= b.max) ?? RAGE_BANDS[0];
    return band.moods.length > 1 && random() < 0.35 ? band.moods[1] : band.moods[0];
  }

  /** Unforced gap for the tier; level V makes Tinsel appear 1.5x as often. */
  private gapMs(): number {
    const base = this.e.tierRow().elfGapMs;
    return this.e.state.rageLevel >= 4 ? base / 1.5 : base;
  }

  canSpeakUnforced(): boolean {
    return this.e.now() - this.lastLineAt >= this.gapMs() && !this.e.state.proclamation.open && !this.e.quiet();
  }

  private pickEntrance(opts: SayOptions): ElfEntrance {
    if (opts.entrance) return opts.entrance;
    const tier = this.e.tier();
    const t = tier === 'P' ? 1 : tier;
    let ent: ElfEntrance = 'A';
    if (opts.big) ent = 'B';
    else if (this.e.state.page === 'shop' && random() < 0.4) ent = 'C';
    else if (t >= 4 && random() < 0.3) ent = 'B';
    else if (t >= 2 && random() < 0.15) ent = 'D';
    if (ent === this.lastEntrance) ent = ent === 'A' ? 'D' : 'A';
    return ent;
  }

  say(line: string, opts: SayOptions = {}): boolean {
    if (!line) return false;
    const e = this.e;
    if (e.state.proclamation.open) return false;
    const now = e.now();
    if (!opts.force) {
      if (!this.canSpeakUnforced()) return false;
    } else if (!opts.immediate && now - this.lastForcedAt < FORCED_GAP_MS) {
      // Queue it (max 2 waiting, newest kept).
      this.queue.push({ line, opts });
      if (this.queue.length > 2) this.queue.shift();
      if (!e.timers.hasKey('elf:queue')) {
        e.timers.afterKey('elf:queue', FORCED_GAP_MS - (now - this.lastForcedAt) + 10, () => this.flushQueue());
      }
      return true;
    }
    this.show(line, opts);
    return true;
  }

  private flushQueue(): void {
    const next = this.queue.shift();
    if (!next) return;
    this.show(next.line, next.opts);
    if (this.queue.length) this.e.timers.afterKey('elf:queue', FORCED_GAP_MS + 10, () => this.flushQueue());
  }

  private show(line: string, opts: SayOptions): void {
    const e = this.e;
    const now = e.now();
    this.lastLineAt = now;
    if (opts.force) this.lastForcedAt = now;
    const entrance = this.pickEntrance(opts);
    this.lastEntrance = entrance;
    const duration = opts.duration ?? clamp(2400 + 50 * line.length, 3400, 7500);
    e.set({
      elf: {
        ...e.state.elf,
        visible: true,
        line,
        mood: opts.mood ?? this.defaultMood(),
        bubbleId: this.bubble++,
        entrance,
        exit: random() < 0.15 ? 'yank' : random() < 0.1 ? 'poof' : 'duck',
        hideAt: now + duration,
      },
    });
    e.log('elf', line);
    e.timers.afterKey('elf:hide', duration, () => this.hide());
  }

  hide(): void {
    this.e.timers.cancelKey('elf:hide');
    const el = this.e.state.elf;
    if (el.visible || el.line) this.e.set({ elf: { ...el, visible: false, line: '', hideAt: null } });
  }

  /** The visitor closed the bubble. 1st, 3rd and 5th time: a sulk line. */
  close(): void {
    this.hide();
    const c = (this.e.session.counters.bubbleCloses ?? 0) + 1;
    this.e.session.counters.bubbleCloses = c;
    this.e.markSession();
    const lines: readonly string[] = REACTIONS.bubbleClosed;
    const line = c === 1 ? lines[0] : c === 3 ? lines[1] : c === 5 ? lines[2] : null;
    if (line) this.e.after(600, () => this.say(line, { force: true, mood: 'sulk' }), 'elf:sulk');
  }

  /** Poke ladder (per session). Fifth poke: Elf Whisperer. */
  poke(): void {
    const e = this.e;
    const n = (e.session.counters.pokes ?? 0) + 1;
    e.session.counters.pokes = n;
    e.markSession();
    e.set({ stats: { ...e.state.stats, elfPokes: e.state.stats.elfPokes + 1 } });
    e.persist('stats');
    if (n <= POKE_LADDER.length) {
      const step = POKE_LADDER[n - 1];
      this.say(step.line, { force: true, mood: step.mood });
    } else {
      this.say(pickFresh(POKE_POOL), { force: true, mood: n % 6 === 0 ? 'snicker' : 'judge' });
    }
    if (n === 5) e.records.unlock('elf-whisperer');
    if (n === 6) e.visuals.treeDance('poke');
  }

  /** Clicking the bell tip (a safe control). */
  summon(): void {
    const band = RAGE_BANDS.find((b) => this.e.state.rage >= b.min && this.e.state.rage <= b.max) ?? RAGE_BANDS[0];
    this.say(random() < 0.5 ? pickFresh(SUMMON_LINES) : pickFresh(band.pool), { force: true });
  }

  /** E01 heckle (a light troll). Unforced: returns false inside the gap. */
  heckle(): boolean {
    const band = RAGE_BANDS.find((b) => this.e.state.rage >= b.min && this.e.state.rage <= b.max) ?? RAGE_BANDS[0];
    const line = random() < 0.5 ? pickFresh(band.pool) : pickFresh(CLICK_HECKLES);
    return this.say(line, { mood: this.defaultMood() });
  }

  /** V02: head and hands from a [data-elf-perch] edge for 2.2 s (12/session, 1 per 15 s, max 4 a minute). */
  peek(perchId?: string): boolean {
    const e = this.e;
    const now = e.now();
    this.peekTimes = this.peekTimes.filter((t) => now - t < 60000);
    if (this.peekTimes.length >= 4) return false;
    const found = this.findPerch(perchId);
    if (!found) return false;
    this.peekTimes.push(now);
    const n = this.peekN++;
    e.set({ elf: { ...e.state.elf, peek: { perch: found.id, side: found.side, rect: found.rect, n } } });
    e.timers.afterKey('elf:peek', 2200, () => {
      const p = e.state.elf.peek;
      if (p && p.n === n) e.set({ elf: { ...e.state.elf, peek: null } });
    });
    e.log('V02', found.id);
    return true;
  }

  hasPerch(perchId?: string): boolean {
    return this.findPerch(perchId) !== null;
  }

  private findPerch(perchId?: string): { id: string; side: 'left' | 'right' | 'top' | 'bottom'; rect: Rect | null } | null {
    if (typeof document === 'undefined') return null;
    const els = [...document.querySelectorAll<HTMLElement>('[data-elf-perch]')].filter((el) => {
      if (perchId && el.dataset.elfPerch !== perchId) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
    });
    if (!els.length) {
      if (perchId) return { id: perchId, side: 'right', rect: null };
      return null;
    }
    const el = pick(els);
    const r = el.getBoundingClientRect();
    const side: 'left' | 'right' | 'top' | 'bottom' = r.left > window.innerWidth / 2 ? 'right' : 'left';
    return { id: el.dataset.elfPerch ?? 'perch', side, rect: { x: r.left, y: r.top, w: r.width, h: r.height } };
  }

  setCompact(compact: boolean): void {
    if (this.e.state.elf.compact !== compact) this.e.set({ elf: { ...this.e.state.elf, compact } });
  }

  /** RESET: clear the bubble, the queue and the peek. */
  reset(): void {
    this.queue = [];
    this.e.timers.cancelKey('elf:queue');
    this.e.timers.cancelKey('elf:peek');
    this.hide();
    this.lastLineAt = -Infinity;
    this.lastForcedAt = -Infinity;
    if (this.e.state.elf.peek) this.e.set({ elf: { ...this.e.state.elf, peek: null } });
  }
}
