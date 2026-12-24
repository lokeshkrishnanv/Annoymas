import type { PageId } from '../../data/chapters';
import { random } from '../random';
import { CLASS_RAGE, tierRow } from './config';
import type { Engine } from './engine';
import type { EventCtx, EventDef, EventId, EventKind, EventRunHandle, MIContext, Outcome, Tier } from './types';

/*
 * The event registry and selector (10.4 pick / fallback), plus the run wrapper that gives every event
 * its lifecycle: caps, cooldown, maxActive, rage, the section ledger, and an idempotent cleanup on
 * resolve, RESET, route change (anchored events) and stop(). Every run resolves exactly once.
 */

export const isMI = (ctx: EventCtx): ctx is MIContext => 'key' in ctx && 'action' in ctx;

export class ActiveRun implements EventRunHandle {
  readonly runId: number;
  readonly eventId: EventId;
  readonly key: string | null;
  readonly section: PageId;
  readonly anchored: boolean;
  aborted = false;
  settled = false;
  private cleanups: (() => void)[] = [];
  private timers = new Set<number>();
  private waiters = new Set<(ok: boolean) => void>();
  readonly abortPromise: Promise<Outcome>;
  private abortResolve: (o: Outcome) => void = () => {};

  constructor(
    private e: Engine,
    def: EventDef,
    ctx: EventCtx,
    runId: number,
  ) {
    this.runId = runId;
    this.eventId = def.id;
    this.key = isMI(ctx) ? ctx.key : null;
    this.section = isMI(ctx) ? (ctx.section ?? e.state.page) : ctx.section;
    this.anchored = !!def.anchored;
    this.abortPromise = new Promise<Outcome>((r) => {
      this.abortResolve = r;
    });
  }

  wait(ms: number): Promise<boolean> {
    if (this.aborted || this.settled) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      const done = (ok: boolean) => {
        this.waiters.delete(done);
        this.timers.delete(id);
        resolve(ok);
      };
      const id = this.e.after(ms, () => done(true), `run:${this.eventId}`);
      this.timers.add(id);
      this.waiters.add(done);
    });
  }

  /** A timer owned by the run (cancelled on cleanup). */
  after(ms: number, fn: () => void): void {
    if (this.aborted || this.settled) return;
    const id = this.e.after(
      ms,
      () => {
        this.timers.delete(id);
        if (!this.aborted) fn();
      },
      `run:${this.eventId}`,
    );
    this.timers.add(id);
  }

  onCleanup(fn: () => void): void {
    if (this.settled) {
      fn();
      return;
    }
    this.cleanups.push(fn);
  }

  signal(name: string, ms: number, data?: string | number): void {
    this.e.sections.signal(name, ms, data);
  }

  chip(text: string): void {
    if (this.key) this.e.buttons.chip(this.key, text);
  }

  /** Settle the run from outside (RESET, route change, stop). */
  abort(outcome: Outcome): void {
    if (this.settled || this.aborted) return;
    this.aborted = true;
    this.waiters.forEach((w) => w(false));
    this.abortResolve(outcome);
  }

  finish(): void {
    if (this.settled) return;
    this.settled = true;
    this.timers.forEach((id) => this.e.cancel(id));
    this.timers.clear();
    const fns = this.cleanups;
    this.cleanups = [];
    fns.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error('[chaos] cleanup failed', err);
      }
    });
  }
}

export interface PickOptions {
  /** Gating events allowed (run cap left, not timed out). */
  gating: boolean;
  /** Probation: light events only. */
  lightOnly: boolean;
  trigger: 'mi' | 'ambient';
  /** Restrict to these kinds. */
  kinds?: EventKind[];
  /** Restrict to these ids. */
  only?: EventId[];
  exclude?: EventId[];
}

export class Select {
  private defs = new Map<EventId, EventDef>();
  private room = new Map<PageId, EventDef[]>();
  private lastAt = new Map<string, number>();
  private active = new Map<EventId, number>();
  private runs = new Set<ActiveRun>();
  recentIds: EventId[] = [];
  recentKinds: EventKind[] = [];
  private runN = 1;

  constructor(private e: Engine) {}

  register(defs: readonly EventDef[]): void {
    defs.forEach((d) => this.defs.set(d.id, d));
  }

  registerRoom(page: PageId, defs: readonly EventDef[]): () => void {
    const list = defs.map((d) => ({ ...d, section: d.section ?? page }));
    this.room.set(page, list);
    return () => {
      if (this.room.get(page) === list) this.room.delete(page);
    };
  }

  def(id: EventId): EventDef | undefined {
    const d = this.defs.get(id);
    if (d) return d;
    for (const list of this.room.values()) {
      const r = list.find((x) => x.id === id);
      if (r) return r;
    }
    return undefined;
  }

  all(): EventDef[] {
    const page = this.e.state.page;
    return [...this.defs.values(), ...(this.room.get(page) ?? [])];
  }

  sessionCount(id: EventId): number {
    return this.e.session.eventCounts[id] ?? 0;
  }

  lastUsed(id: EventId, key?: string | null): number {
    return this.lastAt.get(key ? `${id}@${key}` : id) ?? -Infinity;
  }

  activeCount(id: EventId): number {
    return this.active.get(id) ?? 0;
  }

  /** Caps (session, cooldown, active, tier) and needs; not appliesTo. */
  canRun(def: EventDef | EventId | undefined, ctx?: EventCtx): boolean {
    const d = typeof def === 'string' ? this.def(def) : def;
    if (!d) return false;
    const now = this.e.now();
    if (this.sessionCount(d.id) >= d.maxPerSession) return false;
    if (now - this.lastUsed(d.id) < d.cooldownMs) return false;
    if (this.activeCount(d.id) >= d.maxActive) return false;
    if (d.minTier) {
      const t = this.e.tier();
      if (t === 'P' || t < d.minTier) return false;
    }
    return this.needsOk(d, ctx);
  }

  needsOk(d: EventDef, ctx?: EventCtx): boolean {
    const n = d.needs;
    const p = this.e.popups;
    if (n.seqRoom && !p.canInterrupt(n.seqRoom, { skipGap: d.kind === 'sequence' })) return false;
    if (n.popupSlots && p.freeSlots() < n.popupSlots) return false;
    if (n.centreSlots && p.freeCentre() < n.centreSlots) return false;
    if (n.loaderFree && this.e.state.fullscreen) return false;
    if (n.navBudget && this.e.nav.budgetLeft() <= 0) return false;
    if (n.motion && this.e.reducedMotion) return false;
    if (n.pointer && ctx && isMI(ctx) && (ctx.modality ?? 'mouse') === 'keyboard') return false;
    if (n.elfFree && !this.e.elf.canSpeakUnforced()) return false;
    return true;
  }

  candidates(ctx: EventCtx, opts: PickOptions): EventDef[] {
    const s = this.e.state;
    return this.all().filter((d) => {
      if (opts.only && !opts.only.includes(d.id)) return false;
      if (opts.exclude?.includes(d.id)) return false;
      if (opts.kinds && !opts.kinds.includes(d.kind)) return false;
      if (d.trigger !== 'both' && d.trigger !== opts.trigger) return false;
      if (d.gating && !opts.gating) return false;
      if (opts.lightOnly && d.cls !== 'light') return false;
      if (d.section && d.section !== s.page) return false;
      if (!this.canRun(d, ctx)) return false;
      try {
        return d.appliesTo(ctx, s);
      } catch {
        return false;
      }
    });
  }

  /** Weighted pick (10.4): base x freshness x section boost x heavy boost x kind spread; never the same id twice. */
  pick(ctx: EventCtx, opts: PickOptions): EventDef | null {
    const list = this.candidates(ctx, opts);
    if (!list.length) return null;
    const tier: Tier = this.e.tier();
    const mi = this.e.state.mi;
    const distinct = this.e.state.section.distinct;
    const last = this.recentIds[this.recentIds.length - 1];
    const heavyShare = tierRow(tier).heavyShare;
    const weighted: [number, EventDef][] = [];
    for (const d of list) {
      if (d.id === last && list.length > 1) continue;
      let w = d.weight ? d.weight(tier) : 1;
      const idx = this.recentIds.lastIndexOf(d.id);
      const ago = idx < 0 ? Infinity : this.recentIds.length - idx;
      if (ago <= 3) w *= 0.25;
      else if (ago <= 6) w *= 0.6;
      if (distinct.length < 3 && !distinct.includes(d.id)) w *= 1.6;
      if (d.cls === 'heavy' && (mi.trolled === 0 || mi.heavy / mi.trolled < heavyShare)) w *= 1.6;
      const k = this.recentKinds;
      if (k.length >= 2 && k[k.length - 1] === d.kind && k[k.length - 2] === d.kind) w *= 0.5;
      if (w > 0) weighted.push([w, d]);
    }
    if (!weighted.length) return list[0];
    const total = weighted.reduce((a, [w]) => a + w, 0);
    let r = random() * total;
    for (const [w, d] of weighted) {
      r -= w;
      if (r <= 0) return d;
    }
    return weighted[weighted.length - 1][1];
  }

  /** fallback(): B10 (needs a pointer), V09 (needs motion), E01 (needs the elf gap), then B06, which always resolves. */
  fallback(ctx: MIContext): EventDef {
    for (const id of ['B10', 'V09', 'E01']) {
      const d = this.def(id);
      if (d && this.canRun(d, ctx)) {
        try {
          if (d.appliesTo(ctx, this.e.state)) return d;
        } catch {
          /* next */
        }
      }
    }
    const b06 = this.def('B06');
    if (!b06) throw new Error('B06 missing from the catalogue');
    return b06;
  }

  /** Record a troll picked for an MI (freshness and kind spread). */
  remember(d: EventDef): void {
    this.recentIds = [...this.recentIds, d.id].slice(-6);
    this.recentKinds = [...this.recentKinds, d.kind].slice(-2);
  }

  /** Run an event with full accounting. Resolves exactly once. */
  async runEvent(d: EventDef, ctx: EventCtx, runner?: (run: ActiveRun) => Promise<Outcome>): Promise<Outcome> {
    const e = this.e;
    const now = e.now();
    const run = new ActiveRun(e, d, ctx, this.runN++);
    this.runs.add(run);
    e.session.eventCounts[d.id] = this.sessionCount(d.id) + 1;
    e.markSession();
    this.lastAt.set(d.id, now);
    if (run.key) this.lastAt.set(`${d.id}@${run.key}`, now);
    this.active.set(d.id, this.activeCount(d.id) + 1);
    if (d.rage >= 0) e.rageSys.add(d.rage > 0 ? d.rage : CLASS_RAGE[d.cls], d.rageLabel ?? defaultRageLabel(d.kind));
    e.sections.markDistinct(d.id);
    e.log(d.id, run.key ?? (isMI(ctx) ? '' : ctx.reason ?? ctx.trigger));
    let outcome: Outcome;
    try {
      outcome = await Promise.race([runner ? runner(run) : d.run(ctx, run), run.abortPromise]);
    } catch (err) {
      console.error(`[chaos] event ${d.id} failed`, err);
      outcome = 'cancelled';
    }
    this.runs.delete(run);
    this.active.set(d.id, Math.max(0, this.activeCount(d.id) - 1));
    try {
      d.cleanup?.(run);
    } catch (err) {
      console.error('[chaos] cleanup failed', err);
    }
    run.finish();
    return outcome;
  }

  /** Run a built-in by id if its caps allow (triggered sequences, follow-ups, scripts). */
  tryRun(id: EventId, ctx: EventCtx, runner?: (run: ActiveRun) => Promise<Outcome>): Promise<Outcome> | null {
    const d = this.def(id);
    if (!d || !this.canRun(d, ctx)) return null;
    try {
      if (!d.appliesTo(ctx, this.e.state)) return null;
    } catch {
      return null;
    }
    return this.runEvent(d, ctx, runner);
  }

  /** RESET and stop(): settle every active run. */
  abortAll(outcome: Outcome): void {
    [...this.runs].forEach((r) => r.abort(outcome));
  }

  /** Route change: settle page-anchored runs as cancelled. */
  abortAnchored(page: PageId): void {
    [...this.runs].filter((r) => r.anchored && r.section === page).forEach((r) => r.abort('cancelled'));
  }

  /** RESET: zero the trigger guards (cooldowns) and the freshness memory. Session counts are kept. */
  resetGuards(): void {
    this.lastAt.clear();
    this.recentIds = [];
    this.recentKinds = [];
  }

  activeRuns(): { id: EventId; runId: number; key: string | null }[] {
    return [...this.runs].map((r) => ({ id: r.eventId, runId: r.runId, key: r.key }));
  }
}

export function defaultRageLabel(kind: EventKind): string {
  switch (kind) {
    case 'popup':
      return 'Popup';
    case 'button':
      return 'Button trouble';
    case 'nav':
      return 'Navigation detour';
    case 'cosmetic':
      return 'Proofreading';
    case 'visual':
      return 'Decoration trouble';
    case 'elf':
      return 'Elf interruption';
    case 'loader':
      return 'Fake loading screen';
    case 'sequence':
      return 'Popup sequence';
    case 'room':
      return 'House rules';
  }
}
