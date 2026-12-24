import type { PageId } from '../../data/chapters';
import { LOADERS } from '../../data/copy/loaders';
import { setRandomSource } from '../random';
import { LEVELS, tierRow } from './config';
import type { Engine } from './engine';
import { memoBody, sysCtx } from './events';
import { MI } from './mi';
import type { NavTrollId } from './nav';
import type { ChaosLevel, EventId, MIContext, MIKind, MIResult, Modality, Outcome, ProgressPlan, SeqId, Tier } from './types';

/*
 * Dev hooks for the engine lab and the compliance tests (window.__chaos2.dev in dev builds only).
 * Everything here goes through the same engine paths as production code; "fire" helpers only skip the
 * session caps and cooldowns so every event can be seen on demand.
 */

export class Dev {
  constructor(private e: Engine) {}

  setTimeScale(s: number): void {
    this.e.clock.setScale(s);
  }

  get timeScale(): number {
    return this.e.clock.timeScale;
  }

  /** Seed the engine's random source (null restores Math.random). */
  seed(seed: number | null): void {
    if (seed == null) setRandomSource(null);
    else {
      let a = seed >>> 0;
      setRandomSource(() => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      });
    }
  }

  /** Run an event by id, skipping session caps and cooldowns (needs and limits still apply inside). */
  fire(id: EventId, key = 'dev:target'): Promise<Outcome> | null {
    const e = this.e;
    const d = e.select.def(id);
    if (!d) return null;
    const ctx = d.trigger === 'mi' ? this.ctx(key, 'cta', { essential: true }) : sysCtx(e, d.trigger === 'both' ? 'ambient' : 'script', id === 'V01' ? '' : id === 'P02' ? '' : 'dev');
    return e.select.runEvent(d, ctx);
  }

  fireSequence(seq: SeqId): Promise<Outcome> {
    return this.e.seq.runDirect(seq);
  }

  fireLoader(id: string, surface?: ProgressPlan['surface']): Promise<'done' | 'cancelled'> | null {
    const c = LOADERS[id];
    if (!c) return null;
    return this.e.progress({ id: c.id, surface: surface ?? c.surface, title: c.title.replace('{page}', 'Games'), climbLines: c.climbLines, hangLines: c.hangLines, hangMs: c.hangMs ?? undefined, backslide: c.backslide, result: c.result, key: c.surface === 'button' ? 'dev:strip' : undefined });
  }

  fireNav(id: NavTrollId, to: PageId): void {
    this.e.nav.devFire(id, to);
  }

  /** Force-spawn an interruption memo through the normal ledger (returns the popup id, 0 queued, -1 rejected). */
  spawnInterruption(): number {
    return this.e.popups.spawn(memoBody(), { source: 'ambient', autoMs: 9000 });
  }

  ctx(key: string, kind: MIKind = 'cta', o: { essential?: boolean; modality?: Modality; partners?: string[]; onRun?: () => void } = {}): MIContext {
    return { key, kind, essential: o.essential, modality: o.modality ?? 'mouse', partners: o.partners, action: () => o.onRun?.() };
  }

  /** One MI on a fake key; resolves with the MIResult. */
  mi(key: string, kind: MIKind = 'cta', o: { essential?: boolean; modality?: Modality; onRun?: () => void } = {}): Promise<MIResult> {
    return this.e.interact(this.ctx(key, kind, o));
  }

  /** The pure gate over n MIs at a tier's rate. */
  gateSim(n: number, tier: Tier, chaos: ChaosLevel = 'medium'): { tier: Tier; rate: number; ratio: number; minPrefix: number; maxCleanRun: number } {
    const base = tierRow(tier).rate;
    const rate = tier === 'P' ? 0.5 : LEVELS[chaos].rate(base);
    return { tier, rate, ...MI.simulate(n, rate) };
  }

  snapshot() {
    const e = this.e;
    return {
      t: Math.round(e.now() - e.bootAt),
      timers: e.timers.size,
      timerPeak: e.timers.peak,
      timerLabels: e.timers.labels(),
      popups: e.popups.debug(),
      runs: e.select.activeRuns(),
      progress: e.progressSys.activeIds(),
      onScreen: e.popups.onScreen(),
      centre: e.popups.centreCount(),
      tier: e.tier(),
      activeMs: Math.round(e.activeMs()),
    };
  }

  log(since = 0) {
    return this.e.logEntries.filter((l) => l.t >= since);
  }

  /** Set rage directly (lab slider); goes through add() so levels and the Proclamation behave. */
  rageTo(target: number): void {
    const cur = this.e.state.rage;
    if (target > cur) this.e.rageSys.add(target - cur, 'Dev', true);
  }
}
