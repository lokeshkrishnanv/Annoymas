import { REACTIONS } from '../../data/copy/elf';
import { RAGE_REASONS } from '../../data/copy/common';
import { clamp, pick, random } from '../random';
import { buttonClass } from './buttons';
import { CLAIM_KEY, HARD, RAGE, runCap, SESSION_TROLLS_PER_KEY, SHOWCASE_KEY } from './config';
import type { Engine } from './engine';
import type { EventDef, EventId, MIContext, MIResult, Outcome, RoomTroll, Tier } from './types';

/*
 * Meaningful interactions and the 50% guarantee (10.4, 10.9, CRITIC 38 and 44).
 * The gate: MI 1 is forced, a clean MI forces the next one, so no two consecutive MIs are clean and
 * every prefix of n MIs has at least ceil(n / 2) trolls. The debt term pulls the long-run ratio to the tier rate.
 */

export interface GateLedger {
  total: number;
  debt: number;
  cleanStreak: number;
}

/** The pure MI gate (also used by the dev simulator). Mutates and returns the ledger. */
export function gate(L: GateLedger, rate: number, rnd: () => number = random): { troll: boolean; forced: boolean } {
  L.total++;
  L.debt = clamp(L.debt + rate, -1, 2);
  const forced = L.total === 1 || L.debt >= 1 || L.cleanStreak >= 1;
  const bonus = !forced && rnd() < rate * 0.5;
  return { troll: forced || bonus, forced };
}

const FLOW_IDLE_MS = 30000;

/** S2 runs on the first eligible essential CTA or submit of these flows. */
const S2_KEYS = ['wishes:send', 'office:submit', 'shop:checkout', 'leaderboard:save'];

const NON_GATING_KINDS = ['B06', 'B10', 'B11', 'E01', 'V09'];

export class MI {
  private lastAct = new Map<string, number>();
  private miTimes: number[] = [];
  private rawClicks: number[] = [];
  private lastRageClickAt = -Infinity;
  private flowGating = new Map<string, { n: number; at: number }>();
  private touchFlyby = false;
  /** Set while a nav MI's action runs: navigate() marks interceptions here (CRITIC 44). */
  navScope: { key: string; intercepted: EventId | null } | null = null;

  constructor(private e: Engine) {}

  private ledger(): GateLedger {
    const m = this.e.state.mi;
    return { total: m.total, debt: m.debt, cleanStreak: m.cleanStreak };
  }

  private record(L: GateLedger, d: EventDef | null): void {
    const e = this.e;
    const m = e.state.mi;
    const trolled = d ? m.trolled + 1 : m.trolled;
    const heavy = d && d.cls === 'heavy' ? m.heavy + 1 : m.heavy;
    const mark = d ? (d.cls === 'light' ? 'L' : d.cls === 'medium' ? 'M' : 'H') : 'C';
    const cleanStreak = d ? 0 : L.cleanStreak + 1;
    const debt = d ? Math.max(-1, L.debt - 1) : L.debt;
    e.set({
      mi: {
        total: L.total,
        trolled,
        heavy,
        window: [...m.window, mark].slice(-24) as typeof m.window,
        cleanStreak,
        debt,
        lastEventIds: d ? [...m.lastEventIds, d.id].slice(-6) : m.lastEventIds,
        ratio: L.total ? trolled / L.total : 0,
      },
    });
    if (d) {
      e.select.remember(d);
      e.set({ stats: { ...e.state.stats, trolls: e.state.stats.trolls + 1 } });
      e.persist('stats');
    }
    e.session.miTotal = L.total;
    e.markSession();
    e.ambient.refreshTier();
  }

  private async runAction(ctx: MIContext): Promise<void> {
    try {
      await ctx.action();
    } catch (err) {
      console.error('[chaos] MI action failed', err);
    }
  }

  /** Raw pointer-downs outside games: rage clicks (5 in 1300 ms, 6 s apart). */
  onRawClick(): void {
    const e = this.e;
    if (!e.started) return;
    const now = e.now();
    const rc = HARD.rageClick;
    this.rawClicks = [...this.rawClicks.filter((t) => now - t < rc.windowMs), now];
    if (this.rawClicks.length < rc.clicks || now - this.lastRageClickAt < rc.cooldownMs) return;
    this.lastRageClickAt = now;
    this.rawClicks = [];
    if (e.quiet()) return;
    e.set({ stats: { ...e.state.stats, rageClicks: e.state.stats.rageClicks + 1 } });
    e.persist('stats');
    e.rageSys.add(RAGE.rageClick, RAGE_REASONS.rageClick);
    e.records.unlock('first-rage-click');
    e.elf.say(pick(REACTIONS.rageClick), { force: true, mood: 'shock' });
    e.log('rage-click');
    e.seq.tryS3('rage');
  }

  async interact(ctx: MIContext): Promise<MIResult> {
    const e = this.e;
    const key = ctx.key;
    if (!e.started) {
      await this.runAction(ctx);
      return 'ran';
    }
    const now = e.now();
    const last = this.lastAct.get(key) ?? -Infinity;
    this.lastAct.set(key, now);
    if (now - last < HARD.repeatActivationMs) return 'ignored';
    const pending = e.buttons.takePending(key);
    if (pending) {
      pending();
      return 'ran';
    }
    if (e.buttons.isBusy(key)) return 'ignored';
    if (e.quiet()) {
      await this.runAction(ctx);
      return 'ran';
    }
    // Burst detection: 8 MIs within 10 s starts S3.
    this.miTimes = [...this.miTimes.filter((t) => now - t < 10000), now];
    if (this.miTimes.length >= 8) {
      this.miTimes = [];
      e.seq.tryS3('burst');
    }
    const tier = e.tier();
    const L = this.ledger();
    const g = gate(L, e.rate());
    if (ctx.kind === 'nav') return this.navMI(ctx, L, g.troll);

    const cls = buttonClass(ctx);
    const modality = ctx.modality ?? 'mouse';
    // CRITIC 42 touch parity: the first tap of a primary CTA sends Santa across (V04).
    if (modality === 'touch' && !this.touchFlyby && (cls === 'primary' || cls === 'showcase')) {
      this.touchFlyby = true;
      e.visuals.flyby(ctx.el ?? null, 'rest');
    }
    let run = e.buttons.runs.get(key);
    let timedOut = false;
    if (run && now - run.lastAt > HARD.buttonRunTimeoutMs) {
      timedOut = true;
      e.buttons.runs.delete(key);
      run = undefined;
    }
    if (!run) {
      run = { attempts: 0, gating: 0, used: new Set(), lastAt: now };
      e.buttons.runs.set(key, run);
    }
    run.attempts++;
    run.lastAt = now;
    const sessionAttempts = e.buttons.countAttempt(key);

    // The hero ladder (showcase, once per session).
    if (e.buttons.ladderActive(key)) {
      if (e.buttons.ladder.step >= 6) {
        e.buttons.ladderDone();
        return this.finish(ctx, L, g.troll, null, true);
      }
      const d = e.select.def('HL');
      if (d) {
        this.record(L, d);
        e.buttons.countTroll(key);
        void e.select.runEvent(d, ctx, () => Promise.resolve(e.buttons.ladderAttempt(ctx)));
      }
      return 'cancelled';
    }

    const effCls = cls === 'showcase' ? 'primary' : cls;
    const cap = runCap(effCls, tier, modality === 'keyboard');
    const sessionLeft = SESSION_TROLLS_PER_KEY[effCls] - e.buttons.sessionTrollCount(key);
    // An essential flow (attempt 1 spat back, attempt 2 confirmation, attempt 3 loader) keeps one gating budget
    // across its attempts: a finished attempt deletes the run, so without this each attempt re-rolled a full cap.
    let flow = ctx.essential ? this.flowGating.get(key) : undefined;
    if (ctx.essential && (!flow || now - flow.at > FLOW_IDLE_MS)) {
      flow = { n: 0, at: now };
      this.flowGating.set(key, flow);
    }
    if (flow) flow.at = now;
    const flowLeft = flow ? Math.max(0, cap - flow.n) : Infinity;
    const capLeft = timedOut ? 0 : Math.max(0, Math.min(cap - run.gating, sessionLeft, flowLeft));

    // Room script (counted through the gate).
    let chosen: EventDef | null = null;
    let runner: ((r: Parameters<NonNullable<Parameters<Engine['select']['runEvent']>[2]>>[0]) => Promise<Outcome>) | undefined;
    let forceNonGating = false;
    if (ctx.script) {
      let rt: RoomTroll | null = null;
      try {
        rt = ctx.script({ key, attempt: run.attempts, sessionAttempts, tier, modality, capLeft, wantTroll: g.troll, reducedMotion: e.reducedMotion });
      } catch (err) {
        console.error('[chaos] room script failed', err);
      }
      if (rt?.use === 'proceed') forceNonGating = true;
      else if (rt?.use === 'engine') {
        const d = e.select.def(rt.id);
        if (d && (!d.gating || capLeft > 0)) {
          chosen = d;
          const o = rt;
          if (rt.id === 'P06' || rt.id === 'B07') {
            runner = async () => ((await e.seq.unnecessaryConfirm(o.form ?? ctx.question ?? null, ctx)) ? 'done' : 'cancelled');
          } else if (rt.id === 'B02' && o.label) {
            const label = o.label;
            runner = async (r) => {
              const n = e.buttons.nextN();
              e.buttons.flash(key, 'proof', { from: null, to: label, n } as { n: number }, 1300);
              await r.wait(1300);
              return 'cancelled';
            };
          } else if (rt.id === 'B06' && o.chip) {
            const chip = o.chip;
            runner = async (r) => {
              e.buttons.chip(key, chip);
              await r.wait(1400);
              return 'done';
            };
          } else if (rt.id === 'S2') {
            runner = () => e.seq.nightmare(ctx);
          }
        }
      } else if (rt?.use === 'custom') {
        if (!rt.gating || capLeft > 0) {
          const c = rt;
          chosen = {
            id: c.id,
            cls: c.cls,
            kind: 'room',
            gating: c.gating,
            trigger: 'mi',
            appliesTo: () => false,
            needs: {},
            maxPerSession: 9999,
            cooldownMs: 0,
            maxActive: 99,
            durationMs: 0,
            rage: 0,
            section: ctx.section ?? e.state.page,
            run: (_c, api) => c.run(api),
          };
        }
      }
    }

    if (!chosen && g.troll) {
      const gatingOk = capLeft > 0 && !forceNonGating;
      if (gatingOk && S2_KEYS.includes(key) && ctx.essential && (ctx.kind === 'cta' || ctx.kind === 'submit') && e.seq.canNightmare()) {
        chosen = e.select.def('S2') ?? null;
        runner = () => e.seq.nightmare(ctx);
      }
      if (!chosen) {
        const only = cls === 'claim' ? (gatingOk ? ['B07'] : NON_GATING_KINDS) : forceNonGating ? NON_GATING_KINDS : undefined;
        chosen =
          e.select.pick(ctx, { gating: gatingOk, lightOnly: tier === 'P', trigger: 'mi', exclude: [...run.used], only }) ??
          (cls === 'claim' && gatingOk ? e.select.pick(ctx, { gating: false, lightOnly: false, trigger: 'mi', only: NON_GATING_KINDS }) : null) ??
          e.select.fallback(ctx);
      }
    }
    return this.finish(ctx, L, g.troll || !!chosen, chosen, false, runner, tier);
  }

  private async finish(
    ctx: MIContext,
    L: GateLedger,
    wantTroll: boolean,
    chosen: EventDef | null,
    noGating: boolean,
    runner?: Parameters<Engine['select']['runEvent']>[2],
    tier: Tier = this.e.tier(),
  ): Promise<MIResult> {
    const e = this.e;
    const key = ctx.key;
    let d = chosen;
    if (!d && wantTroll) {
      d = e.select.pick(ctx, { gating: false, lightOnly: tier === 'P', trigger: 'mi', only: NON_GATING_KINDS }) ?? e.select.fallback(ctx);
    }
    if (d && noGating && d.gating) d = e.select.fallback(ctx);
    this.record(L, d);
    if (!d) {
      e.buttons.runs.delete(key);
      await this.runAction(ctx);
      return 'ran';
    }
    e.buttons.countTroll(key);
    if (!d.gating) {
      e.buttons.runs.delete(key);
      void e.select.runEvent(d, ctx, d.id === 'B06' && !runner ? this.forcedChip(ctx) : runner);
      await this.runAction(ctx);
      return 'ran';
    }
    const run = e.buttons.runs.get(key);
    if (run) {
      run.gating++;
      run.used.add(d.id);
    }
    const flowRun = ctx.essential ? this.flowGating.get(key) : undefined;
    if (flowRun) flowRun.n++;
    if (d.id !== 'B05') e.buttons.setBusy(key, true);
    const outcome = await e.select.runEvent(d, ctx, runner);
    e.buttons.setBusy(key, false);
    if (outcome === 'cancelled') return 'cancelled';
    e.buttons.runs.delete(key);
    await this.runAction(ctx);
    return 'ran';
  }

  /** CRITIC 38: inside the fallback B06 ignores its cooldown and replaces the visible chip's text. */
  private forcedChip(ctx: MIContext): Parameters<Engine['select']['runEvent']>[2] {
    const d = this.e.select.def('B06');
    return async (r) => {
      if (d) await d.run(ctx, r);
      return 'done';
    };
  }

  /**
   * Nav MIs: the action is navigate(); an interception records the MI as trolled (CRITIC 44).
   * navigate() is synchronous, so the action runs first and the ledger is recorded before any await.
   */
  private navMI(ctx: MIContext, L: GateLedger, wantTroll: boolean): Promise<MIResult> {
    const e = this.e;
    this.navScope = { key: ctx.key, intercepted: null };
    let ret: void | Promise<void> = undefined;
    try {
      ret = ctx.action();
    } catch (err) {
      console.error('[chaos] MI action failed', err);
    }
    const intercepted = this.navScope?.intercepted ?? null;
    this.navScope = null;
    if (intercepted) {
      const d = e.select.def(intercepted) ?? null;
      this.record(L, d ?? { ...(e.select.def('B06') as EventDef), id: intercepted, cls: 'heavy' });
    } else if (!wantTroll) {
      this.record(L, null);
    } else {
      const d = e.select.pick(ctx, { gating: false, lightOnly: e.tier() === 'P', trigger: 'mi', only: NON_GATING_KINDS }) ?? e.select.fallback(ctx);
      this.record(L, d);
      void e.select.runEvent(d, ctx, d.id === 'B06' ? this.forcedChip(ctx) : undefined);
    }
    return Promise.resolve(ret).then(
      (): MIResult => 'ran',
      (err): MIResult => {
        console.error('[chaos] MI action failed', err);
        return 'ran';
      },
    );
  }

  /** RESET: the MI ledger (debt 0, streak 0) and the burst trackers. */
  reset(): void {
    this.miTimes = [];
    this.rawClicks = [];
    this.lastAct.clear();
    this.flowGating.clear();
    this.e.set({ mi: { total: 0, trolled: 0, heavy: 0, window: [], cleanStreak: 0, debt: 0, lastEventIds: [], ratio: 0 } });
    this.e.session.miTotal = 0;
    this.e.markSession();
  }

  /** Dev: run the pure gate n times at a rate and report the minimum prefix ratio. */
  static simulate(n: number, rate: number): { ratio: number; minPrefix: number; maxCleanRun: number } {
    const L: GateLedger = { total: 0, debt: 0, cleanStreak: 0 };
    let trolled = 0;
    let minPrefix = 1;
    let clean = 0;
    let maxClean = 0;
    for (let i = 0; i < n; i++) {
      const g = gate(L, rate);
      if (g.troll) {
        trolled++;
        L.cleanStreak = 0;
        L.debt = Math.max(-1, L.debt - 1);
        clean = 0;
      } else {
        L.cleanStreak++;
        clean++;
        maxClean = Math.max(maxClean, clean);
      }
      minPrefix = Math.min(minPrefix, trolled / L.total);
    }
    return { ratio: trolled / n, minPrefix, maxCleanRun: maxClean };
  }

  /** Keys that are special to the MI layer (for the lab). */
  static readonly SPECIAL = { showcase: SHOWCASE_KEY, claim: CLAIM_KEY, s2: S2_KEYS };
}
