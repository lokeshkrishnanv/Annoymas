import type { GameEvents, GameProgressPlan, GameProgressView } from '../games/types';
import { devLog } from './devlog';

/*
 * Mock GameEvents for galleries (contract; owner: orchestrator). Mimics the engine closely enough to
 * test a game standalone: confirms auto-answer yes after 700 ms, progress runs a real climb and a
 * 10.5 s hang at exactly 99, shakes are allowed unless reduced motion is on.
 */
export function createMockGameEvents(opts: { confirmAnswer?: boolean; fastProgress?: boolean } = {}): GameEvents {
  return {
    start: () => devLog.push('game start'),
    end: (r) => devLog.push(`game end: ${r.won ? 'WON' : 'lost'} score ${r.score} ${r.title ?? ''}`),
    abort: () => devLog.push('game abort'),
    heckle: (line, who = 'tinsel') => devLog.push(`${who}: ${line}`),
    rage: (n, reason) => devLog.push(`rage +${n} (${reason})`),
    shake: (ms) => {
      const ok = !document.documentElement.classList.contains('reduce-motion');
      devLog.push(`shake ${Math.min(ms, 500)}ms ${ok ? '' : '(skipped: reduced motion)'}`);
      return ok;
    },
    sfx: (name) => devLog.push(`sfx ${name}`),
    confirm: (spec) => {
      devLog.push(`confirm [${spec.title}] ${spec.question} -> ${opts.confirmAnswer === false ? spec.no : spec.yes}`);
      return new Promise((r) => setTimeout(() => r(opts.confirmAnswer !== false), 700));
    },
    progress: (plan: GameProgressPlan, onUpdate: (v: GameProgressView) => void) =>
      new Promise((resolve) => {
        const climbMs = opts.fastProgress ? 600 : 2200;
        const hangMs = opts.fastProgress ? 1500 : 10500;
        const t0 = performance.now();
        let line = plan.climbLines[0] ?? '';
        devLog.push(`progress ${plan.title}`);
        const id = window.setInterval(() => {
          const t = performance.now() - t0;
          if (t < climbMs) {
            const k = t / climbMs;
            line = plan.climbLines[Math.min(plan.climbLines.length - 1, Math.floor(k * plan.climbLines.length))] ?? line;
            onUpdate({ value: Math.min(98, Math.round(99 * (1 - Math.pow(1 - k, 2.2)))), phase: 'climb', line, hangElapsedMs: 0 });
          } else if (t < climbMs + hangMs) {
            const h = t - climbMs;
            line = plan.hangLines[Math.floor(h / 2400) % Math.max(1, plan.hangLines.length)] ?? line;
            onUpdate({ value: 99, phase: 'hang', line, hangElapsedMs: h });
          } else {
            window.clearInterval(id);
            onUpdate({ value: 100, phase: 'complete', line: plan.result ?? 'Printed.', hangElapsedMs: hangMs });
            setTimeout(() => resolve('done'), 600);
          }
        }, 120);
      }),
  };
}
