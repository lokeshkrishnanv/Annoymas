import { REACTIONS } from '../../data/copy/elf';
import { HONEST_FORM } from '../../data/copy/popups';
import { mulberry32, randInt } from '../random';
import { HARD } from './config';
import type { Engine } from './engine';
import type { Popup, PopupBody, PopupKind, PopupResult, PopupSlot, SpawnOptions } from './types';

/*
 * The popup ledger (10.5, 10.17 and CRITIC 7, 9, 35, 37):
 * - hard max 3 on screen and max 2 centre (interstitials and Press Room nav loaders count as centre popups);
 * - interruptions count toward seqCount (hard max 5); a sequence ends after 1500 ms with nothing holding it,
 *   then cooldownUntil = now + 4000..6000 (COOLING);
 * - requested dialogs (essential) evict the oldest interruption or wait in the queue (max 4, tapes deduped);
 * - legal notices (the cookie tin) hold a slot but never count or keep a sequence alive;
 * - dismissals settle the popup's resolver with the visitor's value BEFORE any follow-up is considered;
 *   engine removals settle with by 'system'.
 */

export interface PopupHandler {
  /** X pressed. Return true when handled (the generic close is skipped). */
  onClose?: (p: Popup) => boolean;
  /** Action pressed. Return true when handled. */
  onAct?: (p: Popup, value: string) => boolean;
  onHover?: (p: Popup, part: string) => void;
}

interface QueueEntry {
  n: number;
  body: PopupBody;
  opts: SpawnOptions;
}

const DEFAULT_SLOT: Record<PopupKind, PopupSlot> = {
  memo: 'centre',
  tape: 'top-right',
  tag: 'right',
  broadside: 'centre',
  exe: 'centre',
  form: 'centre',
  medal: 'top-right',
  intermission: 'full',
  scribble: 'corner',
  permission: 'under-head',
  press: 'side',
  complaint: 'centre',
  letter: 'centre',
  love: 'centre',
  telegram: 'centre',
  cover: 'anchored',
  tin: 'bottom-centre',
  'calling-card': 'bottom-centre',
  bauble: 'top-edge',
  advent: 'centre',
};

const DEFAULT_AUTO: Partial<Record<PopupKind, number>> = {
  memo: 9000,
  tape: 4800,
  tag: 10000,
  broadside: 10000,
  exe: 15000,
  medal: 5000,
  intermission: 5200,
  scribble: 3800,
  permission: 10000,
  complaint: 10000,
  letter: 12000,
  telegram: 12000,
  cover: 4000,
  bauble: 5000,
};

/** Slots that hold at most one popup. */
const SINGLE: PopupSlot[] = ['bottom-centre', 'under-head', 'side', 'right', 'full', 'anchored'];

export class Popups {
  private resolvers = new Map<number, (r: PopupResult) => void>();
  private handlers = new Map<number, PopupHandler>();
  private watchers = new Map<number, ((r: PopupResult) => void)[]>();
  /** Scripted timelines (the session opening) that keep the current sequence alive. */
  private holds = new Set<string>();
  private queue: QueueEntry[] = [];
  private nextId = 1;
  private nextQ = 1;
  seqCount = 0;
  lastSpawnAt = -Infinity;
  /** When a sequence of 2+ interruptions last happened (forced-sequence pacing). */
  lastSequenceAt = 0;
  private spawnsThisSequence = 0;
  private dismissals: number[] = [];
  private closeBurst: number[] = [];
  private cooldowns = 0;
  /** Interstitials and Press Room nav loaders that count as one centre popup each. */
  holders = 0;
  private lastThreeClosesLine = -Infinity;

  constructor(private e: Engine) {
    this.lastSequenceAt = e.now();
  }

  // ---------------------------------------------------------------- capacity

  get list(): Popup[] {
    return this.e.state.popups;
  }

  onScreen(): number {
    return this.list.length + this.holders;
  }

  centreCount(): number {
    return this.list.filter((p) => p.slot === 'centre').length + this.holders;
  }

  freeSlots(): number {
    return Math.max(0, HARD.maxOnScreen - this.onScreen());
  }

  freeCentre(): number {
    return Math.max(0, Math.min(HARD.maxCentre - this.centreCount(), this.freeSlots()));
  }

  private interruptionsOnScreen(): Popup[] {
    return this.list.filter((p) => !p.essential && !p.legal);
  }

  /** Global reasons nothing may spawn now. */
  private blocker(source: SpawnOptions['source'], essential: boolean): string | null {
    const s = this.e.state;
    if (s.proclamation.open) return 'proclamation';
    if (s.fullscreen) return 'loader';
    if (this.e.settingsSys.anySheetOpen()) return 'sheet';
    if (this.list.some((p) => p.slot === 'full')) return 'exclusive';
    if (essential) return null;
    if (this.e.now() < s.rewardZoneUntil) return 'reward';
    if (s.game.active && source !== 'game') return 'game';
    return null;
  }

  /** Can an interruption needing `room` sequence slots spawn right now? */
  canInterrupt(room = 1, opts: { skipGap?: boolean; source?: SpawnOptions['source']; chain?: boolean } = {}): boolean {
    if (this.blocker(opts.source, false)) return false;
    const now = this.e.now();
    if (now < this.e.state.cooldownUntil) return false;
    if (!opts.chain && this.e.state.chain) return false;
    if (this.seqCount + room > HARD.maxConsecutive) return false;
    if (!opts.skipGap && now - this.lastSpawnAt < HARD.minSpawnGapMs) return false;
    return this.freeSlots() >= 1;
  }

  slotAvailable(slot: PopupSlot, body?: PopupBody): boolean {
    if (this.freeSlots() < 1) return false;
    if (slot === 'centre' && this.freeCentre() < 1) return false;
    if (SINGLE.includes(slot) && this.list.some((p) => p.slot === slot)) return false;
    if (slot === 'corner') return this.freeCorner(body) !== null;
    return true;
  }

  private freeCorner(body?: PopupBody): 'tl' | 'tr' | 'br' | null {
    const used = new Set(this.list.filter((p) => p.kind === 'scribble').map((p) => (p.kind === 'scribble' ? p.corner : 'tl')));
    const want = body && body.kind === 'scribble' ? body.corner : null;
    if (want && !used.has(want)) return want;
    for (const c of ['tr', 'br', 'tl'] as const) if (!used.has(c)) return c;
    return null;
  }

  // ---------------------------------------------------------------- spawn

  /** Returns the popup id (> 0), 0 when queued, -1 when rejected (the resolver is NOT called for -1). */
  spawn(body: PopupBody, opts: SpawnOptions = {}, handler?: PopupHandler): number {
    const e = this.e;
    const legal = !!opts.legal;
    const essential = !!opts.essential || legal;
    const slot = opts.slot ?? DEFAULT_SLOT[body.kind];
    const blocked = this.blocker(opts.source, essential);
    const isInterruption = !essential;
    if (blocked) {
      if (essential || opts.queueIfBlocked) return this.enqueue(body, opts);
      return -1;
    }
    if (isInterruption) {
      const reserved = !!opts.chain && !!e.state.chain && opts.chain.seq === e.state.chain.seq;
      const ok = this.canInterrupt(reserved ? 0 : 1, { skipGap: opts.skipGap || reserved, source: opts.source, chain: reserved });
      if (!ok || (slot === 'full' && this.interruptionsOnScreen().length > 0)) {
        if (opts.queueIfBlocked) return this.enqueue(body, opts);
        return -1;
      }
    }
    if (!this.slotAvailable(slot, body)) {
      if (!essential) {
        if (opts.queueIfBlocked) return this.enqueue(body, opts);
        return -1;
      }
      // Requested dialog: evict the oldest interruption (in the same slot class first), or queue.
      const victims = this.list.filter((p) => !p.essential && !p.legal && !p.chain);
      const sameSlot = victims.filter((p) => (slot === 'centre' ? p.slot === 'centre' : p.slot === slot));
      const victim = (sameSlot.length ? sameSlot : victims).sort((a, b) => a.createdAt - b.createdAt)[0];
      if (!victim) return this.enqueue(body, opts);
      this.remove(victim.id, { value: null, by: 'system' }, { quiet: true });
      if (!this.slotAvailable(slot, body)) return this.enqueue(body, opts);
    }
    return this.place(body, { ...opts, essential, legal, slot }, handler);
  }

  private place(body: PopupBody, opts: SpawnOptions & { slot: PopupSlot; essential: boolean; legal: boolean }, handler?: PopupHandler): number {
    const e = this.e;
    const now = e.now();
    const id = this.nextId++;
    const rnd = mulberry32(id * 7919);
    let stack = 0;
    if (opts.slot === 'centre') {
      const used = new Set(this.list.filter((p) => p.slot === 'centre').map((p) => p.stack));
      stack = used.has(0) ? 1 : 0;
    } else if (opts.slot === 'top-right') {
      stack = this.list.filter((p) => p.slot === 'top-right').length;
    }
    let rotation = Math.round((rnd() * 4 - 2) * 10) / 10;
    if (opts.slot === 'centre' && stack === 1) {
      const other = this.list.find((p) => p.slot === 'centre' && p.stack === 0);
      if (other) rotation = -Math.sign(other.rotation || 1) * Math.abs(rotation || 1);
    }
    let finalBody = body;
    if (body.kind === 'scribble') finalBody = { ...body, corner: this.freeCorner(body) ?? body.corner };
    const autoMs = opts.autoMs === undefined ? DEFAULT_AUTO[body.kind] ?? null : opts.autoMs;
    const popup = {
      ...finalBody,
      id,
      slot: opts.slot,
      stack,
      stage: 0,
      essential: opts.essential,
      clingy: !!opts.clingy && (body.kind === 'memo' || body.kind === 'tag'),
      chain: opts.chain ?? null,
      createdAt: now,
      autoMs,
      autoAt: autoMs != null ? now + autoMs : null,
      eventId: opts.eventId ?? null,
      source: opts.source ?? 'mi',
      rotation,
      modal: opts.slot === 'centre' || opts.slot === 'full',
      busy: false,
      depth: opts.depth ?? 0,
      legal: opts.legal,
    } as Popup;
    if (opts.onResolve) this.resolvers.set(id, opts.onResolve);
    if (handler) this.handlers.set(id, handler);
    const interruption = !opts.essential && !opts.legal;
    const patch: Parameters<Engine['set']>[0] = { popups: [...this.list, popup] };
    if (interruption) {
      const reserved = !!opts.chain && !!e.state.chain && opts.chain.seq === e.state.chain.seq;
      if (!reserved) this.seqCount++;
      this.lastSpawnAt = now;
      this.spawnsThisSequence++;
      if (this.spawnsThisSequence >= 2) this.lastSequenceAt = now;
      patch.seqCount = this.seqCount;
      e.timers.cancelKey('popups:quiet');
    }
    if (!opts.legal) patch.stats = { ...e.state.stats, popupsShown: e.state.stats.popupsShown + 1 };
    e.set(patch);
    this.refreshScrim();
    if (patch.stats) e.persist('stats');
    if (autoMs != null) e.timers.afterKey(`popup:auto:${id}`, autoMs, () => this.remove(id, { value: null, by: 'auto' }));
    if (opts.legal) e.timers.afterKey(`popup:legal:${id}`, HARD.legalChipMs, () => this.update(id, { chip: true } as Partial<Popup>));
    e.log(`popup:${body.kind}`, `#${id} ${opts.eventId ?? ''} ${interruption ? `seq ${this.seqCount}` : 'essential'}`);
    return id;
  }

  private enqueue(body: PopupBody, opts: SpawnOptions): number {
    if (body.kind === 'tape') {
      const dupe = this.queue.some((q) => q.body.kind === 'tape' && q.body.text === body.text) || this.list.some((p) => p.kind === 'tape' && p.text === body.text);
      if (dupe) {
        opts.onResolve?.({ value: null, by: 'system' });
        return 0;
      }
    }
    if (this.queue.length >= HARD.essentialQueueMax) {
      // Drop the oldest tape first, else the oldest entry nobody awaits, else the oldest.
      let i = this.queue.findIndex((q) => q.body.kind === 'tape');
      if (i < 0) i = this.queue.findIndex((q) => !q.opts.onResolve);
      if (i < 0) i = 0;
      const [dropped] = this.queue.splice(i, 1);
      dropped.opts.onResolve?.({ value: null, by: 'system' });
    }
    this.queue.push({ n: this.nextQ++, body, opts });
    this.syncQueue();
    this.e.log('queue', `${body.kind} (${this.queue.length})`);
    return 0;
  }

  private syncQueue(): void {
    this.e.set({
      queue: this.queue.map((q) => ({
        n: q.n,
        kind: q.body.kind,
        title: 'title' in q.body && typeof q.body.title === 'string' ? q.body.title : q.body.kind === 'tape' ? q.body.text : q.body.kind,
        essential: !!q.opts.essential || !!q.opts.legal,
      })),
    });
  }

  /** Try to place queued popups (after removals, cooldown end, sheet or Proclamation close, loader end). */
  drainQueue(): void {
    if (!this.queue.length) return;
    const pending = this.queue;
    this.queue = [];
    const keep: QueueEntry[] = [];
    for (const q of pending) {
      const essential = !!q.opts.essential || !!q.opts.legal;
      const slot = q.opts.slot ?? DEFAULT_SLOT[q.body.kind];
      const blocked = this.blocker(q.opts.source, essential);
      const canGo = !blocked && (essential ? this.slotAvailable(slot, q.body) || this.list.some((p) => !p.essential && !p.legal && !p.chain) : this.canInterrupt(1, { source: q.opts.source }) && this.slotAvailable(slot, q.body));
      if (!canGo) {
        keep.push(q);
        continue;
      }
      const id = this.spawn(q.body, { ...q.opts, queueIfBlocked: false });
      if (id < 0) keep.push(q);
      else if (id === 0) {
        // spawn() re-queued it (moved to this.queue); fine.
      }
    }
    this.queue = [...keep, ...this.queue];
    this.syncQueue();
  }

  // ---------------------------------------------------------------- updates

  update(id: number, patch: Partial<Popup> | ((p: Popup) => Partial<Popup>)): void {
    const list = this.list;
    const i = list.findIndex((p) => p.id === id);
    if (i < 0) return;
    const cur = list[i];
    const next = { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) } as Popup;
    const copy = list.slice();
    copy[i] = next;
    this.e.set({ popups: copy });
  }

  /** Restart a popup's auto-dismiss timer. */
  setAuto(id: number, ms: number | null): void {
    this.e.timers.cancelKey(`popup:auto:${id}`);
    if (ms == null) {
      this.update(id, { autoMs: null, autoAt: null });
      return;
    }
    this.update(id, { autoMs: ms, autoAt: this.e.now() + ms });
    this.e.timers.afterKey(`popup:auto:${id}`, ms, () => this.remove(id, { value: null, by: 'auto' }));
  }

  get(id: number): Popup | undefined {
    return this.list.find((p) => p.id === id);
  }

  private refreshScrim(): void {
    const scrim = this.list.some((p) => p.slot === 'centre');
    if (scrim !== this.e.state.scrim) this.e.set({ scrim });
  }

  // ---------------------------------------------------------------- removal

  /**
   * Remove a popup and settle its resolver first. `followUp` lets a user dismissal of an interruption
   * attract one follow-up (S1 is decided at close time; then P11, S5, P10, P02 in that order).
   */
  remove(id: number, result: PopupResult, opts: { followUp?: boolean; quiet?: boolean } = {}): void {
    const e = this.e;
    const p = this.get(id);
    if (!p) return;
    e.timers.cancelKey(`popup:auto:${id}`);
    e.timers.cancelKey(`popup:legal:${id}`);
    e.set({ popups: this.list.filter((x) => x.id !== id) });
    this.refreshScrim();
    const resolve = this.resolvers.get(id);
    this.resolvers.delete(id);
    this.handlers.delete(id);
    resolve?.(result);
    const watch = this.watchers.get(id);
    this.watchers.delete(id);
    watch?.forEach((fn) => fn(result));
    const byUser = result.by === 'close' || result.by === 'action' || result.by === 'escape';
    if (byUser && !p.essential && !p.legal) this.countDismissal();
    if (p.kind === 'tin' && byUser) {
      e.set({ cookieNoticeDismissed: true });
      e.persist('cookie-notice');
    }
    e.log(`close:${p.kind}`, `#${id} by ${result.by}${result.value ? ` (${result.value})` : ''}`);
    if (opts.followUp && byUser && result.by !== 'escape' && !p.essential && !p.legal && p.depth === 0 && !p.chain) {
      e.seq.followUp(p, result);
    }
    if (!opts.quiet) this.checkSequenceEnd();
    this.drainQueue();
  }

  private countDismissal(): void {
    const e = this.e;
    const now = e.now();
    const closed = e.state.stats.popupsClosed + 1;
    e.set({ stats: { ...e.state.stats, popupsClosed: closed } });
    e.persist('stats');
    if (closed >= 10) e.records.unlock('popup-survivor');
    this.dismissals = [...this.dismissals.filter((t) => now - t < 60000), now];
    this.closeBurst = [...this.closeBurst.filter((t) => now - t < 10000), now];
    if (this.closeBurst.length >= 3 && now - this.lastThreeClosesLine > 60000) {
      this.lastThreeClosesLine = now;
      e.elf.say(REACTIONS.threeCloses, { force: true, mood: 'judge' });
    }
  }

  /** User dismissals within the last 60 s (P11 trigger). */
  recentDismissals(): number {
    const now = this.e.now();
    return this.dismissals.filter((t) => now - t < 60000).length;
  }

  // ---------------------------------------------------------------- sequences and cooldown

  /** Anything on screen that keeps the current sequence alive. */
  private holdsSequence(): boolean {
    return this.holders > 0 || this.holds.size > 0 || !!this.e.state.chain || this.interruptionsOnScreen().length > 0;
  }

  checkSequenceEnd(): void {
    if (this.seqCount === 0 && !this.e.state.chain) return;
    if (this.holdsSequence()) {
      this.e.timers.cancelKey('popups:quiet');
      return;
    }
    if (this.e.timers.hasKey('popups:quiet')) return;
    this.e.timers.afterKey('popups:quiet', HARD.sequenceEndQuietMs, () => {
      if (!this.holdsSequence()) this.endSequence();
    });
  }

  /** The normal sequence-end path: seqCount 0 and a 4 to 6 s cooldown (also used at rage 100). */
  endSequence(): void {
    const e = this.e;
    e.timers.cancelKey('popups:quiet');
    if (this.seqCount === 0 && !e.state.chain) return;
    const ms = randInt(HARD.cooldownMs[0], HARD.cooldownMs[1]);
    this.startCooldown(ms);
    this.seqCount = 0;
    this.spawnsThisSequence = 0;
    e.set({ seqCount: 0, chain: null });
    this.cooldowns++;
    if (this.cooldowns % 3 === 0) e.elf.say(REACTIONS.cooldown, { mood: 'asleep' });
    e.log('cooldown', `${ms} ms`);
  }

  startCooldown(ms: number): void {
    const e = this.e;
    const until = e.now() + ms;
    e.set({ cooldownUntil: until, cooling: true });
    e.timers.afterKey('popups:cooling', ms, () => {
      e.set({ cooling: false });
      this.drainQueue();
    });
  }

  /** A named chain reserves its full length up front; only one chain runs at a time. */
  reserveChain(seq: NonNullable<Popup['chain']>['seq'], length: number, opts: { skipGap?: boolean } = {}): boolean {
    if (this.e.state.chain) return false;
    if (!this.canInterrupt(length, { skipGap: opts.skipGap })) return false;
    this.seqCount += length;
    this.spawnsThisSequence += length;
    this.lastSequenceAt = this.e.now();
    this.e.set({ seqCount: this.seqCount, chain: { seq, step: 0, length } });
    this.e.timers.cancelKey('popups:quiet');
    return true;
  }

  chainStep(step: number): void {
    const c = this.e.state.chain;
    if (c) this.e.set({ chain: { ...c, step } });
  }

  endChain(): void {
    if (!this.e.state.chain) return;
    this.e.set({ chain: null });
    this.checkSequenceEnd();
  }

  /** Interstitials and nav loaders hold one centre slot and keep the sequence alive while visible. */
  addHolder(): void {
    this.holders++;
    this.seqCount = Math.min(HARD.maxConsecutive, this.seqCount + 1);
    this.lastSpawnAt = this.e.now();
    this.e.set({ seqCount: this.seqCount });
    this.e.timers.cancelKey('popups:quiet');
  }

  releaseHolder(): void {
    if (this.holders <= 0) return;
    this.holders--;
    this.checkSequenceEnd();
    this.drainQueue();
  }

  /** A scripted timeline keeps the sequence open (its popups are one sequence). */
  hold(key: string, on: boolean): void {
    if (on) {
      this.holds.add(key);
      this.e.timers.cancelKey('popups:quiet');
    } else if (this.holds.delete(key)) this.checkSequenceEnd();
  }

  /** Replace a popup's handler (sequences transform popups in place). */
  setHandler(id: number, h: PopupHandler | null): void {
    if (h) this.handlers.set(id, h);
    else this.handlers.delete(id);
  }

  /** Call fn once when the popup leaves the screen (after its resolver). */
  watch(id: number, fn: (r: PopupResult) => void): void {
    if (!this.get(id)) {
      fn({ value: null, by: 'system' });
      return;
    }
    this.watchers.set(id, [...(this.watchers.get(id) ?? []), fn]);
  }

  // ---------------------------------------------------------------- user actions

  close(id: number): void {
    const p = this.get(id);
    if (!p || p.busy) return;
    const h = this.handlers.get(id);
    if (h?.onClose?.(p)) return;
    if (p.clingy && p.stage === 0 && this.e.seq.tryBreakup(p)) return;
    this.remove(id, { value: null, by: 'close' }, { followUp: true });
  }

  act(id: number, value: string): void {
    const p = this.get(id);
    if (!p || p.busy) return;
    const h = this.handlers.get(id);
    if (h?.onAct?.(p, value)) return;
    if ('actions' in p && Array.isArray(p.actions)) {
      const a = p.actions.find((x) => x.value === value);
      if (a?.again && !a.armed) {
        this.update(id, { actions: p.actions.map((x) => (x === a ? { ...x, armed: true, label: a.again ?? x.label } : x)) } as Partial<Popup>);
        return;
      }
    }
    this.remove(id, { value, by: 'action' }, { followUp: true });
  }

  hover(id: number, part: string): void {
    const p = this.get(id);
    if (!p) return;
    const h = this.handlers.get(id);
    if (h?.onHover) {
      h.onHover(p, part);
      return;
    }
    if (p.kind === 'tin' && part === 'accept' && !p.swapped) {
      this.update(id, { swapped: true, actions: [...p.actions].reverse() } as Partial<Popup>);
    } else if (p.kind === 'permission' && part === 'block' && !p.swapped) {
      this.update(id, { swapped: true } as Partial<Popup>);
    } else if (p.kind === 'complaint' && p.mode === 'rating' && part === '5' && p.swaps < 2) {
      const opts = [...p.options];
      const i5 = opts.findIndex((o) => o.value === '5');
      const i1 = opts.findIndex((o) => o.value === '1');
      if (i5 >= 0 && i1 >= 0) [opts[i5], opts[i1]] = [opts[i1], opts[i5]];
      this.update(id, { options: opts, swaps: p.swaps + 1 } as Partial<Popup>);
    }
  }

  /** Escape (capture phase): the top surface closes, bypassing clingy and chain logic; chains end with no follow-up. */
  escapeTop(): boolean {
    const e = this.e;
    const s = e.state;
    if (s.ui.privacy) return (e.settingsSys.setSheet('privacy', false), true);
    if (s.ui.cabinet) return (e.settingsSys.setSheet('cabinet', false), true);
    if (s.ui.contents) return (e.settingsSys.setSheet('contents', false), true);
    if (s.proclamation.open) return (e.rageSys.closeProclamation('keep'), true);
    if (s.fullscreen) {
      e.progressSys.cancel(s.fullscreen);
      return true;
    }
    if (s.interstitial) {
      e.nav.interstitialAct('proceed');
      return true;
    }
    const top = this.topPopup();
    if (!top) return false;
    if (top.chain && top.chain.seq === 'S5') {
      // CRITIC 26.2: Escape on the cascade removes all three baubles.
      this.list.filter((p) => p.chain?.seq === 'S5').forEach((p) => this.remove(p.id, { value: null, by: 'escape' }, { quiet: true }));
      e.popups.endChain();
    } else {
      this.remove(top.id, { value: null, by: 'escape' });
      if (top.chain) this.endChain();
    }
    if (!e.session.flags.firstEscape) {
      e.session.flags.firstEscape = true;
      e.markSession();
      e.elf.say(REACTIONS.firstEscape, { force: true, mood: 'smug' });
      e.records.unlock('escape-artist');
    }
    return true;
  }

  /** The popup Escape would close: full first, then centre (top of the stack), then the newest peripheral. */
  topPopup(): Popup | undefined {
    const list = this.list;
    const full = list.find((p) => p.slot === 'full');
    if (full) return full;
    const centre = list.filter((p) => p.slot === 'centre').sort((a, b) => b.stack - a.stack || b.createdAt - a.createdAt)[0];
    if (centre) return centre;
    return [...list].sort((a, b) => b.createdAt - a.createdAt)[0];
  }

  // ---------------------------------------------------------------- helpers for the engine

  /** Silently remove every interruption (rage 100, greeting, RESET). Resolvers settle with by 'system'. */
  clearInterruptions(): void {
    this.list.filter((p) => !p.essential && !p.legal).forEach((p) => this.remove(p.id, { value: null, by: 'system' }, { quiet: true }));
    this.checkSequenceEnd();
  }

  /** Free n surfaces by retiring the oldest interruptions (sheets count toward the 3, CRITIC A10). */
  makeRoom(n: number): void {
    while (this.onScreen() + n > HARD.maxOnScreen) {
      const victim = this.list.filter((p) => !p.essential && !p.legal && !p.chain).sort((a, b) => a.createdAt - b.createdAt)[0];
      if (!victim) return;
      this.remove(victim.id, { value: null, by: 'system' });
    }
  }

  /** Route change: page-anchored popups (covers) leave. */
  removeAnchored(): void {
    this.list.filter((p) => p.slot === 'anchored').forEach((p) => this.remove(p.id, { value: null, by: 'system' }, { quiet: true }));
    this.checkSequenceEnd();
  }

  /** An interstitial clears peripheral interruptions first (CRITIC 9). */
  clearPeripheral(): void {
    this.list
      .filter((p) => !p.essential && !p.legal && p.slot !== 'centre' && p.slot !== 'full')
      .forEach((p) => this.remove(p.id, { value: null, by: 'system' }, { quiet: true }));
  }

  /** RESET and stop(): settle every popup and every queued promise. */
  clearAll(_why: 'cancelled' | 'reset'): void {
    const queued = this.queue;
    this.queue = [];
    queued.forEach((q) => q.opts.onResolve?.({ value: null, by: 'system' }));
    [...this.list].forEach((p) => this.remove(p.id, { value: null, by: 'system' }, { quiet: true }));
    this.seqCount = 0;
    this.spawnsThisSequence = 0;
    this.holders = 0;
    this.holds.clear();
    this.e.timers.cancelKey('popups:quiet');
    this.e.set({ seqCount: 0, chain: null, queue: [], scrim: false });
  }

  /** RESET: forget trigger guards and dismissal history. */
  resetLedger(): void {
    this.dismissals = [];
    this.closeBurst = [];
    this.lastSpawnAt = -Infinity;
    this.lastSequenceAt = this.e.now();
  }

  feedbackTape(text: string): void {
    if (this.list.some((p) => p.kind === 'tape' && p.text === text)) return;
    this.spawn({ kind: 'tape', text, tone: 'feedback' }, { essential: true, source: 'feedback' });
  }

  /** Gating outcome tapes count as interruptions (CRITIC 9); skipped silently when there is no room. */
  outcomeTape(text: string): void {
    if (this.list.some((p) => p.kind === 'tape' && p.text === text)) return;
    this.spawn({ kind: 'tape', text, tone: 'outcome' }, { source: 'mi', skipGap: true, chain: this.e.state.chain ?? undefined });
  }

  confirmNecessary(opts: { question: string; yes: string; no: string }): Promise<boolean> {
    this.e.settingsSys.closeSheets();
    return new Promise((resolve) => {
      this.spawn(
        {
          kind: 'form',
          formNo: HONEST_FORM.formNo,
          agency: HONEST_FORM.agency,
          question: opts.question,
          actions: [
            { label: opts.yes, value: 'yes', tone: 'primary' },
            { label: opts.no, value: 'no', tone: 'secondary' },
          ],
          sheets: null,
          verdict: null,
          honest: true,
        },
        { essential: true, source: 'requested', autoMs: null, onResolve: (r) => resolve(r.value === 'yes') },
      );
    });
  }

  /** Dev: internal counts. */
  debug() {
    return { queue: this.queue.length, resolvers: this.resolvers.size, handlers: this.handlers.size, holders: this.holders, seqCount: this.seqCount };
  }
}
