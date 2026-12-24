import { PAGE_LABELS } from '../../data/chapters';
import { RAGE_REASONS } from '../../data/copy/common';
import { BACKSLIDE_LINE, CANCEL, CANCEL_AND_STAY, DEFAULT_RESULT, STOP_THE_PRESS } from '../../data/copy/loaders';
import { clamp, rand, randInt } from '../random';
import { HARD, RAGE } from './config';
import type { Engine } from './engine';
import type { ProgressOptions, ProgressPlan, ProgressView } from './types';

/*
 * The progress() primitive (10.12 and CRITIC A1, 4, 31, 32). Every loader climbs (monotonic, at most 98,
 * two micro-stalls, one optional backslide), then holds EXACTLY 99 for 10,250 to 12,500 ms measured from the
 * first painted 99, then shows 100 for 750 ms and resolves 'done'. Cancel resolves 'cancelled' and never
 * completes; RESET completes at once without ever printing 100; an 18 s watchdog guarantees the end.
 * One shared 120 ms ticker drives every run (several may run at once on different surfaces).
 */

interface Job {
  id: string;
  plan: ProgressPlan;
  opts: ProgressOptions;
  startedAt: number;
  climbMs: number;
  hangMs: number;
  from: number;
  /** Climb clock with stalls removed. */
  stalls: { at: number; ms: number }[];
  backslide: { at: number; drop: number; tb: number | null; until: number } | null;
  lastValue: number;
  lineAt: number;
  lineIdx: number;
  hangAsked: number | null;
  completeAt: number | null;
  resolve: (o: 'done' | 'cancelled') => void;
  done: Promise<'done' | 'cancelled'>;
  settled: boolean;
  raf: number | null;
  /** A page or overlay run holds one centre slot (released exactly once). */
  holder: boolean;
}

const curve = (t: number) => 99 * (1 - Math.pow(1 - clamp(t, 0, 1), 2.2));

export class ProgressSys {
  private jobs = new Map<string, Job>();
  private n = 1;

  constructor(private e: Engine) {}

  run(plan: ProgressPlan, opts: ProgressOptions = {}): Promise<'done' | 'cancelled'> {
    return this.start(plan, opts).done;
  }

  /** Start a run and get its id synchronously (popups that render state.progress[id]). */
  start(plan: ProgressPlan, opts: ProgressOptions = {}): { id: string; done: Promise<'done' | 'cancelled'> } {
    const e = this.e;
    const P = HARD.progress;
    const now = e.now();
    const id = `${plan.id}#${this.n++}`;
    const button = plan.surface === 'button';
    const climbMs = button ? clamp(plan.climbMs ?? randInt(P.climbMinMs, P.buttonClimbMaxMs), P.climbMinMs, P.buttonClimbMaxMs) : clamp(plan.climbMs ?? randInt(1800, 2800), P.climbMinMs, P.climbMaxMs);
    const hangMs = clamp(plan.hangMs ?? randInt(P.hangMinMs, P.hangMaxMs), P.hangMinMs, P.hangMaxMs);
    const from = clamp(Math.round(plan.from ?? 0), 0, 98);
    let resolve: (o: 'done' | 'cancelled') => void = () => {};
    const done = new Promise<'done' | 'cancelled'>((r) => {
      resolve = r;
    });
    const job: Job = {
      id,
      plan,
      opts,
      startedAt: now,
      climbMs,
      hangMs,
      from,
      stalls: [
        { at: climbMs * rand(0.3, 0.4), ms: 260 },
        { at: climbMs * rand(0.72, 0.82), ms: 300 },
      ],
      backslide: plan.backslide ? { at: rand(0.55, 0.7), drop: randInt(8, 14), tb: null, until: 0 } : null,
      lastValue: from,
      lineAt: now,
      lineIdx: 0,
      hangAsked: null,
      completeAt: null,
      resolve,
      done,
      settled: false,
      raf: null,
      holder: false,
    };
    this.jobs.set(id, job);
    const full = plan.surface === 'page' || plan.surface === 'overlay';
    const cancellable = plan.cancellable !== false;
    const prevLabel = plan.prevLabel ?? (full ? PAGE_LABELS[e.state.page] : null);
    const view: ProgressView = {
      id,
      loader: plan.id,
      surface: plan.surface,
      title: plan.title,
      value: from,
      phase: 'climb',
      line: plan.climbLines[0] ?? '',
      startedAt: now,
      hangStartedAt: null,
      hangElapsedMs: 0,
      hangMs,
      cancellable,
      cancelLabel: full && prevLabel ? CANCEL_AND_STAY.replace('{prev}', prevLabel) : plan.surface === 'popup' ? STOP_THE_PRESS : CANCEL,
      prevLabel,
      destination: plan.destination ?? null,
      key: plan.key ?? null,
      twitch: false,
      thumps: 0,
      notice: null,
      noticeN: 0,
    };
    const patch: Parameters<Engine['set']>[0] = { progress: { ...e.state.progress, [id]: view } };
    if (full) {
      e.popups.clearInterruptions();
      patch.fullscreen = id;
      e.popups.addHolder();
      job.holder = true;
    }
    e.set(patch);
    if (plan.key) e.buttons.patch(plan.key, { strip: id });
    opts.onUpdate?.(view);
    e.log(`progress:${plan.id}`, `${plan.surface} climb ${climbMs} hang ${hangMs}`);
    this.kick();
    return { id, done };
  }

  private kick(): void {
    if (this.e.timers.hasKey('progress:tick')) return;
    this.e.timers.afterKey('progress:tick', HARD.progress.tickMs, () => this.tick());
  }

  private tick(): void {
    const now = this.e.now();
    this.jobs.forEach((j) => this.step(j, now));
    if (this.jobs.size) this.kick();
  }

  private update(j: Job, p: Partial<ProgressView>): void {
    const e = this.e;
    const cur = e.state.progress[j.id];
    if (!cur) return;
    const next = { ...cur, ...p };
    e.set({ progress: { ...e.state.progress, [j.id]: next } });
    j.opts.onUpdate?.(next);
  }

  private step(j: Job, now: number): void {
    const e = this.e;
    const v = e.state.progress[j.id];
    if (!v || j.settled) return;
    const P = HARD.progress;
    if (now - j.startedAt >= P.watchdogMs) {
      e.log(`progress:${j.plan.id}`, 'watchdog');
      this.settle(j, 'done');
      return;
    }
    if (v.phase === 'complete') {
      if (j.completeAt != null && now - j.completeAt >= P.completeMs) this.settle(j, 'done');
      return;
    }
    if (v.phase === 'hang') {
      if (v.hangStartedAt == null) {
        // The paint fallback: a hidden tab never runs rAF, so start the clock anyway.
        if (j.hangAsked != null && now - j.hangAsked >= P.paintFallbackMs) this.beginHang(j, now);
        return;
      }
      const el = now - v.hangStartedAt;
      if (el >= j.hangMs) {
        j.completeAt = now;
        this.update(j, { value: 100, phase: 'complete', line: j.plan.result ?? DEFAULT_RESULT, hangElapsedMs: el, twitch: false });
        e.sfx('ding');
        return;
      }
      const lineMs = j.plan.surface === 'button' ? P.buttonLineMs : P.hangLineMs;
      const lines = j.plan.hangLines;
      const p: Partial<ProgressView> = { hangElapsedMs: el };
      if (lines.length && now - j.lineAt >= lineMs) {
        j.lineAt = now;
        j.lineIdx = (j.lineIdx + 1) % lines.length;
        p.line = lines[j.lineIdx];
      }
      const twitch = !e.reducedMotion && el >= 5000 && el < 5000 + P.tickMs * 2;
      if (twitch !== v.twitch) p.twitch = twitch;
      if ((j.plan.surface === 'page' || j.plan.surface === 'overlay') && el >= 6000 && v.thumps === 0) {
        p.thumps = 3;
        e.sfx('knock');
      }
      this.update(j, p);
      return;
    }
    // Climb and backslide.
    // Two micro-stalls inside the climb time: the curve runs over climbMs minus the stalls.
    let t = now - j.startedAt;
    let stallTotal = 0;
    for (const s of j.stalls) {
      stallTotal += s.ms;
      if (t > s.at) t = Math.max(s.at, t - s.ms);
    }
    const frac = t / Math.max(400, j.climbMs - stallTotal);
    const b = j.backslide;
    if (v.phase === 'backslide') {
      if (b && now < b.until) return;
      this.update(j, { phase: 'climb', line: j.plan.climbLines[j.lineIdx % Math.max(1, j.plan.climbLines.length)] ?? '' });
      return;
    }
    if (frac >= 1) {
      this.update(j, { value: 99, phase: 'hang', line: j.plan.hangLines[0] ?? v.line });
      j.lineAt = now;
      j.lineIdx = 0;
      this.askPaint(j, now);
      return;
    }
    const base = j.from + ((99 - j.from) * curve(frac)) / 99;
    let value = base;
    if (b && b.tb != null) value = base - b.drop * Math.max(0, 1 - (frac - b.tb) / Math.max(0.01, 1 - b.tb));
    value = Math.min(98, Math.floor(value));
    if (b && b.tb == null && value >= Math.round(b.at * 100)) {
      // V07: one drop of 8 to 14 points with the backslide line (jump, no tween).
      b.tb = frac;
      b.until = now + P.backslideMs;
      const dropped = Math.max(0, j.lastValue - b.drop);
      j.lastValue = dropped;
      this.update(j, { value: dropped, phase: 'backslide', line: BACKSLIDE_LINE });
      e.log(`progress:${j.plan.id}`, `backslide to ${dropped}`);
      return;
    }
    value = Math.max(j.lastValue, value);
    const p: Partial<ProgressView> = {};
    if (value !== v.value) p.value = value;
    j.lastValue = value;
    const lines = j.plan.climbLines;
    if (lines.length > 1 && now - j.lineAt >= P.climbLineMs) {
      j.lineAt = now;
      j.lineIdx = (j.lineIdx + 1) % lines.length;
      p.line = lines[j.lineIdx];
    }
    if (Object.keys(p).length) this.update(j, p);
  }

  /** CRITIC 31: the hang clock starts at the first painted 99 (a frame after the commit). */
  private askPaint(j: Job, now: number): void {
    j.hangAsked = now;
    if (typeof requestAnimationFrame !== 'function') return;
    j.raf = requestAnimationFrame(() => {
      j.raf = requestAnimationFrame(() => {
        j.raf = null;
        if (!j.settled && this.e.state.progress[j.id]?.hangStartedAt == null) this.beginHang(j, this.e.now());
      });
    });
  }

  private beginHang(j: Job, now: number): void {
    const e = this.e;
    if (j.settled || e.state.progress[j.id]?.hangStartedAt != null) return;
    this.update(j, { hangStartedAt: now, hangElapsedMs: 0 });
    e.rageSys.add(RAGE.loaderAt99, RAGE_REASONS.hang);
    e.set({ stats: { ...e.state.stats, loadersAt99: e.state.stats.loadersAt99 + 1 } });
    e.persist('stats');
    e.log(`progress:${j.plan.id}`, 'hang 99');
  }

  private settle(j: Job, outcome: 'done' | 'cancelled'): void {
    if (j.settled) return;
    j.settled = true;
    const e = this.e;
    if (j.raf != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(j.raf);
    this.jobs.delete(j.id);
    const progress = { ...e.state.progress };
    delete progress[j.id];
    const wasFull = e.state.fullscreen === j.id;
    const other = [...this.jobs.values()].find((x) => x.holder && !x.settled);
    e.set(wasFull ? { progress, fullscreen: other ? other.id : null } : { progress });
    if (j.plan.key && e.state.buttons[j.plan.key]?.strip === j.id) e.buttons.patch(j.plan.key, { strip: null });
    if (j.holder) {
      j.holder = false;
      e.popups.releaseHolder();
    }
    if (outcome === 'cancelled') {
      try {
        j.plan.onCancel?.();
      } catch (err) {
        console.error('[chaos] onCancel failed', err);
      }
    }
    e.log(`progress:${j.plan.id}`, outcome);
    j.resolve(outcome);
    if (wasFull) {
      e.rageSys.resumePending(400);
      e.popups.drainQueue();
    }
  }

  /** Cancel by run id (Cancel, Stop the press, X). Never completes. */
  cancel(id: string): void {
    const j = this.jobs.get(id);
    if (j) this.settle(j, 'cancelled');
  }

  /** CRITIC 4: a navigation click cancels popup, inline and button loaders (form data kept). */
  cancelForNav(): void {
    [...this.jobs.values()].filter((j) => j.plan.surface !== 'page' && j.plan.surface !== 'overlay').forEach((j) => this.settle(j, 'cancelled'));
  }

  /** CRITIC 4: a nav click during a Press Room run shows a chip and is never swallowed silently. */
  notice(text: string): void {
    const id = this.e.state.fullscreen;
    const j = id ? this.jobs.get(id) : null;
    const v = id ? this.e.state.progress[id] : null;
    if (j && v) this.update(j, { notice: text, noticeN: v.noticeN + 1 });
  }

  /** RESET (CRITIC A2, 31.5): every run ends as 'done' at once, without printing 100. */
  completeAll(): void {
    [...this.jobs.values()].forEach((j) => this.settle(j, 'done'));
  }

  /** stop(): settle every run. */
  abortAll(outcome: 'done' | 'cancelled' | 'dismissed'): void {
    [...this.jobs.values()].forEach((j) => this.settle(j, outcome === 'done' ? 'done' : 'cancelled'));
  }

  activeIds(): string[] {
    return [...this.jobs.keys()];
  }
}
