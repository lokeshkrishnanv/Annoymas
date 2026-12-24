import { chaos } from '../../core/engine';
import type { ProgressView } from '../../core/engine';
import type { InlineLoaderPlan, InlineLoaderView, LoaderOutcome } from './loader';

/*
 * Engine adapters shared by the Wishes and Office routes (ports and adapters, CONTRACT section 9).
 * The views stay pure; these functions are the only place the two rooms touch chaos.*.
 * Owner: wire-wishes-office.
 */

export interface InlineLoaderHandle {
  run(plan: InlineLoaderPlan, onUpdate: (view: InlineLoaderView) => void): Promise<LoaderOutcome>;
  cancel(): void;
}

function toView(v: ProgressView): InlineLoaderView {
  return { value: v.value, phase: v.phase, line: v.line, hangElapsedMs: v.hangElapsedMs, twitch: v.twitch };
}

/** One inline loader at a time, driven by chaos.progress (climbs to 99, holds at least 10.25 s). */
export function createInlineLoader(): InlineLoaderHandle {
  let runId: string | null = null;
  return {
    async run(plan, onUpdate) {
      runId = null;
      const out = await chaos.progress(
        {
          id: plan.id,
          surface: 'inline',
          title: plan.title,
          climbLines: plan.climbLines,
          hangLines: plan.hangLines,
          climbMs: plan.climbMs,
          hangMs: plan.hangMs,
          backslide: plan.backslide,
          result: plan.resultLine,
        },
        {
          onUpdate: (v) => {
            runId = v.id;
            onUpdate(toView(v));
          },
        },
      );
      runId = null;
      return out;
    },
    cancel() {
      if (runId) chaos.cancelProgress(runId);
    },
  };
}

