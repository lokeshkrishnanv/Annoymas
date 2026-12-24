import { REACTIONS } from '../../data/copy/elf';
import { random, randInt, weighted } from '../random';
import { ambientWeights, tierRow } from './config';
import type { Engine } from './engine';
import { sysCtx } from './events';
import { ambientRange } from './tiers';
import type { EventKind } from './types';

/*
 * The one ambient scheduler (10.4): a single timer at the tier interval. A tick is skipped while the tab is
 * hidden, a sheet is open, a full-screen loader, interstitial, game, the Proclamation or the Reward Zone is
 * active. Each tick picks one pool (popup, visual, nav cosmetic, elf); sequence pacing forces a sequence of
 * length 2 or more when none happened for the tier's forced-sequence time. Idle input starts S4.
 */

const VISUAL_AMBIENT = ['V01', 'V03', 'V05', 'V12', 'V13', 'V14'];

export class Ambient {
  private running = false;
  private lastIdleLineAt = -Infinity;

  constructor(private e: Engine) {}

  start(): void {
    this.running = true;
    this.reschedule();
    this.armIdle();
  }

  reschedule(): void {
    if (!this.running || !this.e.started) return;
    const [a, b] = ambientRange(this.e.tier(), this.e.state.settings.chaos);
    this.e.timers.afterKey('ambient:tick', randInt(Math.round(a), Math.round(b)), () => this.tick());
  }

  /** Tier only rises (except RESET and the finale); a change re-times the scheduler. */
  refreshTier(): void {
    const t = this.e.tier();
    if (t !== this.e.state.tier) {
      this.e.set({ tier: t });
      this.e.log('tier', String(t));
      this.reschedule();
    }
  }

  scheduleTierCheck(): void {
    this.e.timers.afterKey('ambient:tier', 5000, () => {
      if (!this.e.started) return;
      this.refreshTier();
      this.scheduleTierCheck();
    });
  }

  private blocked(): boolean {
    const e = this.e;
    const s = e.state;
    return (typeof document !== 'undefined' && document.hidden) || e.settingsSys.anySheetOpen() || !!s.fullscreen || !!s.game.active || e.quiet() || s.proclamation.open || !!s.interstitial;
  }

  tick(): void {
    const e = this.e;
    this.reschedule();
    if (this.blocked()) return;
    const tier = e.tier();
    const row = tierRow(tier);
    const forced = Number.isFinite(row.forcedSeqMs) && (tier !== 5 || e.level().forceT5) && e.now() - e.popups.lastSequenceAt > row.forcedSeqMs;
    if (forced && this.forcedSequence()) return;
    const w = ambientWeights(tier);
    const navOk = e.state.nav.cosmetics < 4 && e.nav.budgetLeft() > 0;
    const pools: [number, 'popup' | 'visual' | 'cosmetic' | 'elf'][] = [
      [w.popup, 'popup'],
      [w.visual, 'visual'],
      [navOk ? w.cosmetic : 0, 'cosmetic'],
      [w.elf, 'elf'],
    ];
    // Drought guard: 20 s without any interruption while the cooldown is clear forces a popup.
    const drought = e.now() - e.popups.lastSpawnAt > 20000 && e.now() >= e.state.cooldownUntil;
    const first = drought ? 'popup' : (weighted(pools.filter(([x]) => x > 0)) ?? 'popup');
    const order = [first, ...pools.map(([, p]) => p).filter((p) => p !== first)];
    for (const pool of order) if (this.runPool(pool)) return;
  }

  private runPool(pool: 'popup' | 'visual' | 'cosmetic' | 'elf'): boolean {
    const e = this.e;
    const ctx = sysCtx(e, 'ambient');
    const lightOnly = e.tier() === 'P';
    if (pool === 'cosmetic') return e.nav.ambientCosmetic();
    const kinds: EventKind[] = pool === 'popup' ? ['popup'] : pool === 'elf' ? ['elf'] : ['visual', 'button'];
    const d = e.select.pick(ctx, { trigger: 'ambient', kinds, gating: false, lightOnly, only: pool === 'visual' ? VISUAL_AMBIENT : undefined, exclude: ['P14'] });
    if (!d) return false;
    void e.select.runEvent(d, ctx);
    return true;
  }

  /** A sequence of length 2 or more: a pair (P03), else two singles 700 ms apart. */
  private forcedSequence(): boolean {
    const e = this.e;
    const ctx = sysCtx(e, 'ambient', 'forced sequence');
    if (e.select.tryRun('P03', ctx)) return true;
    if (!e.popups.canInterrupt(2)) return false;
    const a = e.select.pick(ctx, { trigger: 'ambient', kinds: ['popup'], gating: false, lightOnly: false, exclude: ['P03', 'P09', 'P14', 'P16'] });
    if (!a) return false;
    void e.select.runEvent(a, ctx);
    e.after(
      700,
      () => {
        const b = e.select.pick(ctx, { trigger: 'ambient', kinds: ['popup'], gating: false, lightOnly: false, exclude: ['P03', 'P09', 'P14', 'P16', a.id] });
        if (b) void e.select.runEvent(b, ctx);
      },
      'ambient:second',
    );
    return true;
  }

  // ---------------------------------------------------------------- idle (S4)

  armIdle(): void {
    const e = this.e;
    if (!this.running) return;
    const idleMs = e.tierRow().idleMs;
    const wait = Math.max(500, e.lastInputAt + idleMs - e.now());
    e.timers.afterKey('ambient:idle', wait, () => this.checkIdle());
  }

  private checkIdle(): void {
    const e = this.e;
    if (!e.started) return;
    const idleMs = e.tierRow().idleMs;
    if (e.now() - e.lastInputAt >= idleMs && !this.blocked()) {
      if (!e.seq.startS4() && e.state.popups.length === 0 && e.now() - this.lastIdleLineAt > 60000 && random() < 0.5) {
        this.lastIdleLineAt = e.now();
        e.elf.say(REACTIONS.idle, { mood: 'bored' });
      }
      e.lastInputAt = e.now();
    }
    this.armIdle();
  }

  stop(): void {
    this.running = false;
  }
}
