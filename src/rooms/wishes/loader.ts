/*
 * In-flow loader contract shared by the Letters Office (L05, pneumatic tube) and Santa's Office
 * (L03, Santa reading). The views are pure: the engine's progress() primitive (spec 10.12) drives them
 * through InlineLoaderView frames. simulateProgress() is a faithful stand-in used by the mocks and the
 * gallery; it follows spec 7.10 and CRITIC #31 (monotonic climb never above 98 except the backslide,
 * hang clock from the first painted 99, hang at least 10,250 ms, no other percentage during the hang).
 * Owner: room-wishes-office.
 */

export interface InlineLoaderPlan {
  id: 'L03' | 'L05';
  surface: 'inline';
  title: string;
  climbLines: readonly string[];
  hangLines: readonly string[];
  /** Clamped 1800..3200 (spec 7.10). */
  climbMs?: number;
  /** Clamped 10250..12500 (CRITIC #31). */
  hangMs?: number;
  /** One backward step during the climb (V07). */
  backslide?: boolean;
  /** Typed line shown during the backslide. Default "OOPS. WRONG PAGE." */
  backslideLine?: string;
  /** Shown for 600 ms at 100. Default "100%. Was it worth it?" */
  resultLine?: string;
}

export type InlineLoaderPhase = 'climb' | 'backslide' | 'hang' | 'complete';

/** One frame of an in-flow loader, exactly as it should be painted. */
export interface InlineLoaderView {
  /** Whole number 0..100 as displayed. Exactly 99 for the whole hang. */
  value: number;
  phase: InlineLoaderPhase;
  /** The typed status line currently shown. */
  line: string;
  /** Milliseconds spent at 99 so far (0 before the hang). Drives the stopwatch chip. */
  hangElapsedMs: number;
  /** True for a short window at hang +5 s: the strip twitches 1 px (motion only). */
  twitch: boolean;
}

export type LoaderOutcome = 'done' | 'cancelled';

export const IDLE_LOADER_VIEW: InlineLoaderView = { value: 0, phase: 'climb', line: '', hangElapsedMs: 0, twitch: false };

/** Stopwatch text in 0.1 s steps: 7300 -> "07.3". */
export function stopwatchText(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 100) / 10);
  return s.toFixed(1).padStart(4, '0');
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Stand-in for chaos.progress(plan) for mocks and galleries. Calls onUpdate with every frame and
 * resolves 'done' after the hang, or 'cancelled' when cancel() is called. Watchdog: 18 s.
 */
export function simulateProgress(
  plan: InlineLoaderPlan,
  onUpdate: (v: InlineLoaderView) => void,
  rnd: () => number = Math.random,
): { done: Promise<LoaderOutcome>; cancel: () => void } {
  const climbMs = clamp(plan.climbMs ?? 2200 + rnd() * 900, 1800, 3200);
  const hangTarget = clamp(plan.hangMs ?? 10250 + rnd() * 2250, 10250, 12500);
  const slideAt = 0.55 + rnd() * 0.15;
  const slideBy = 8 + Math.round(rnd() * 6);
  const stalls = [0.3 + rnd() * 0.1, 0.72 + rnd() * 0.08];
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let raf = 0;
  let finished = false;
  let resolveFn: (o: LoaderOutcome) => void = () => {};
  const done = new Promise<LoaderOutcome>((r) => (resolveFn = r));

  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };
  const stop = (o: LoaderOutcome) => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    timers.clear();
    cancelAnimationFrame(raf);
    resolveFn(o);
  };

  const t0 = performance.now();
  let shown = 0;
  let slid = false;
  let slideUntil = 0;
  const climbLines = plan.climbLines.length ? plan.climbLines : ['Setting the type...'];

  const climbTick = () => {
    if (finished) return;
    const now = performance.now();
    const t = clamp((now - t0) / climbMs, 0, 1);
    // Two micro-stalls: time stands still for a moment at about 30% and 75% of the climb.
    let te = t;
    for (const s of stalls) if (t > s) te -= Math.min(t - s, 0.06);
    te = clamp(te / (1 - 0.12), 0, 1);
    const target = Math.round(99 * (1 - Math.pow(1 - te, 2.2)));
    const line = climbLines[Math.min(climbLines.length - 1, Math.floor(t * climbLines.length))];
    if (plan.backslide && !slid && t >= slideAt && shown > 20) {
      slid = true;
      slideUntil = now + 600;
      shown = Math.max(1, shown - slideBy);
      onUpdate({ value: shown, phase: 'backslide', line: plan.backslideLine ?? 'OOPS. WRONG PAGE.', hangElapsedMs: 0, twitch: false });
      later(climbTick, 120);
      return;
    }
    if (now < slideUntil) {
      later(climbTick, 120);
      return;
    }
    // Monotonic, never above 98 during the climb (CRITIC #31).
    shown = Math.min(98, Math.max(shown, target));
    if (t < 1) {
      onUpdate({ value: shown, phase: 'climb', line, hangElapsedMs: 0, twitch: false });
      later(climbTick, 120);
      return;
    }
    startHang();
  };

  const startHang = () => {
    const lines = plan.hangLines.length ? plan.hangLines : ['Almost. This is a lie.'];
    onUpdate({ value: 99, phase: 'hang', line: lines[0], hangElapsedMs: 0, twitch: false });
    // The hang clock starts at the first painted 99: one frame after the commit.
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const h0 = performance.now();
        const hangTick = () => {
          if (finished) return;
          const el = performance.now() - h0;
          if (el >= hangTarget) {
            complete();
            return;
          }
          const line = lines[Math.floor(el / 2400) % lines.length];
          onUpdate({ value: 99, phase: 'hang', line, hangElapsedMs: el, twitch: el >= 5000 && el < 5240 });
          later(hangTick, 100);
        };
        hangTick();
      });
    });
  };

  const complete = () => {
    later(() => {
      if (finished) return;
      onUpdate({ value: 100, phase: 'complete', line: plan.resultLine ?? '100%. Was it worth it?', hangElapsedMs: hangTarget, twitch: false });
      later(() => stop('done'), 600);
    }, 150);
  };

  later(() => stop('done'), 18000);
  onUpdate({ value: 0, phase: 'climb', line: climbLines[0], hangElapsedMs: 0, twitch: false });
  later(climbTick, 120);
  return { done, cancel: () => stop('cancelled') };
}
