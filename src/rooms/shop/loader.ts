/*
 * In-room loader contract shared by the Shop (L04, register drawer) and Advent (L06, key ring). Owner: room-shop-advent.
 * RoomLoaderView is a structural subset of the engine's ProgressView (src/core/engine/types.ts), so the wiring
 * wave can pass chaos.progress(plan, { onUpdate }) views straight through. Nothing here imports the engine.
 */

export type RoomLoaderPhase = 'climb' | 'backslide' | 'hang' | 'complete';

export interface RoomLoaderPlan {
  id: string;
  surface: 'inline';
  title: string;
  climbLines: readonly string[];
  hangLines: readonly string[];
  result?: string;
  backslide?: boolean;
  climbMs?: number;
  hangMs?: number;
}

export interface RoomLoaderView {
  /** Whole number. Climb: monotonic, at most 98 (except the single backslide drop). Hang: exactly 99. Complete: 100. */
  value: number;
  phase: RoomLoaderPhase;
  /** The typed status line now showing. */
  line: string;
  /** Milliseconds since the first painted 99 (drives the stopwatch line). 0 before the hang. */
  hangElapsedMs: number;
  /** Hang +5 s: twitch 1 px once (motion only). */
  twitch: boolean;
  title?: string;
}

export type LoaderOutcome = 'done' | 'cancelled';

export const BACKSLIDE_LINE = 'OOPS. WRONG PAGE.';

/** "07.3" from 7300 ms (0.1 s steps). */
export function stopwatchText(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 100) / 10);
  return s.toFixed(1).padStart(4, '0');
}

/** The percent a loader may print: exactly 99 during the hang, never above 98 before it. */
export function shownPercent(view: RoomLoaderView): number {
  if (view.phase === 'hang') return 99;
  if (view.phase === 'complete') return 100;
  return Math.max(0, Math.min(98, Math.round(view.value)));
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const randInt = (lo: number, hi: number) => Math.round(lo + Math.random() * (hi - lo));

/**
 * Dev and gallery stand-in for chaos.progress(): climb 1.8 to 3.2 s (ease-out with two micro-stalls and an optional
 * backslide), then exactly 99 for at least 10,250 ms measured from the first painted 99, then 100 in 150 ms and the
 * result line for 600 ms. Cancel via the signal. A watchdog resolves at 18 s.
 */
export function mockProgress(
  plan: RoomLoaderPlan,
  onUpdate: (v: RoomLoaderView) => void,
  signal?: AbortSignal,
): Promise<LoaderOutcome> {
  return new Promise((resolve) => {
    const climbMs = clamp(plan.climbMs ?? randInt(1800, 3200), 1400, 3200);
    const hangMs = clamp(plan.hangMs ?? randInt(10250, 12500), 10250, 12500);
    const t0 = performance.now();
    const timers: number[] = [];
    let raf = 0;
    let settled = false;
    let value = 0;
    let slid = false;
    let slideUntil = 0;
    const slideAt = 0.55 + Math.random() * 0.15;
    const slideBy = randInt(8, 14);
    const stalls = [0.32 + Math.random() * 0.08, 0.74 + Math.random() * 0.06];

    const finish = (outcome: LoaderOutcome) => {
      if (settled) return;
      settled = true;
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(tick);
      cancelAnimationFrame(raf);
      signal?.removeEventListener('abort', onAbort);
      resolve(outcome);
    };
    const onAbort = () => finish('cancelled');
    signal?.addEventListener('abort', onAbort);

    const climbLine = (f: number) => plan.climbLines[Math.min(plan.climbLines.length - 1, Math.floor(f * plan.climbLines.length))] ?? '';

    // climb: eased with two micro-stalls, whole numbers, monotonic except the one backslide
    const tick = window.setInterval(() => {
      if (settled) return;
      const now = performance.now();
      let f = clamp((now - t0) / climbMs, 0, 1);
      for (const s of stalls) if (f > s && f < s + 0.06) f = s;
      const target = Math.min(98, Math.floor(99 * (1 - Math.pow(1 - f, 2.2))));
      if (plan.backslide && !slid && f >= slideAt) {
        slid = true;
        slideUntil = now + 600;
        value = Math.max(0, value - slideBy);
        onUpdate({ value, phase: 'backslide', line: BACKSLIDE_LINE, hangElapsedMs: 0, twitch: false, title: plan.title });
        return;
      }
      if (now < slideUntil) return;
      value = Math.max(value, target);
      if (f >= 1) {
        window.clearInterval(tick);
        startHang();
        return;
      }
      onUpdate({ value, phase: 'climb', line: climbLine(f), hangElapsedMs: 0, twitch: false, title: plan.title });
    }, 120);

    const startHang = () => {
      const lines = plan.hangLines.length ? plan.hangLines : ['Almost. This is a lie.'];
      onUpdate({ value: 99, phase: 'hang', line: lines[0], hangElapsedMs: 0, twitch: false, title: plan.title });
      // the hang clock starts at the first painted 99: two frames after the commit
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          const h0 = performance.now();
          let twitched = false;
          const hangTick = window.setInterval(() => {
            if (settled) return;
            const el = performance.now() - h0;
            const line = lines[Math.floor(el / 2400) % lines.length];
            const twitch = !twitched && el >= 5000 && el < 5400;
            if (el >= 5400) twitched = true;
            onUpdate({ value: 99, phase: 'hang', line, hangElapsedMs: el, twitch, title: plan.title });
          }, 100);
          timers.push(hangTick);
          timers.push(
            window.setTimeout(() => {
              window.clearInterval(hangTick);
              if (settled) return;
              onUpdate({ value: 100, phase: 'complete', line: plan.result ?? 'Printed.', hangElapsedMs: hangMs, twitch: false, title: plan.title });
              timers.push(window.setTimeout(() => finish('done'), 150 + 600));
            }, hangMs),
          );
        });
      });
    };

    timers.push(window.setTimeout(() => finish('done'), 18000));
  });
}
