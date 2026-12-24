import { useEffect, useRef } from 'react';
import { useMediaQuery, useReducedMotionPref } from '../../core/motion';
import { Dispatch } from '../../art/scenes/dispatch/Dispatch';
import { Gazette } from '../../art/scenes/gazette/Gazette';
import { Motto } from '../../art/scenes/gazette/Motto';
import { HomeStage } from './HomeStage';
import { useOffscreen } from './useStageMotion';
import type { HomeViewProps } from './types';

/*
 * Chapter I, "The Stage": the whole Home page. Stage above the fold; Dispatch and the Gazette below, then
 * the Motto ribbon. Standalone (W2a rule): no engine import. The wiring wave passes the troll state and
 * the callbacks (see types.ts and services.ts).
 */

export type HomeViewFullProps = HomeViewProps & { art?: Parameters<typeof HomeStage>[0]['art'] };

export function HomeView(p: HomeViewFullProps) {
  const reduced = useReducedMotionPref();
  const wrap = useRef<HTMLDivElement>(null);
  const dispatchEl = useRef<HTMLElement | null>(null);
  useEffect(() => {
    dispatchEl.current = wrap.current?.querySelector<HTMLElement>('.hm-dispatch') ?? null;
  }, []);
  useOffscreen(dispatchEl);
  const compact = useMediaQuery('(max-width: 767.98px)');
  return (
    <div className="hm-view" ref={wrap}>
      <HomeStage {...p} />
      <Dispatch
        swap={p.relabelSwap ?? null}
        tipped={p.crateTipped ?? null}
        machine={p.relabelMachine ?? true}
        reduced={reduced}
        compact={compact}
        onNavigate={(to) => p.onNavigate(to, 'dispatch')}
        onStamp={p.onStamp}
      />
      <Gazette
        countdownMode={p.countdownMode}
        countdownNow={p.countdownNow}
        cookiesOffset={p.cookiesOffset}
        visitorClicks={p.visitorClicks}
        correction={p.gazetteCorrection}
        reduced={reduced}
        onBriefClick={p.onBriefClick}
        onCountdownHover={p.onCountdownHover}
      />
      <Motto />
    </div>
  );
}
