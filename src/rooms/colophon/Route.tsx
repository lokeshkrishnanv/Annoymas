import { useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useChaos, useSignal } from '../../core/engine';
import { COLOPHON_COPY } from '../../data/copy/colophon';
import { LOADERS } from '../../data/copy/loaders';
import { ColophonView, type ReadingRuleState } from './ColophonView';
import type { ColophonServices } from './services';

/*
 * The Colophon wiring (spec 8.8). The reading rule follows the scroll up to 98, slides back 2 percent
 * once (L12 "OOPS" beat), then at the bottom the engine's progress primitive (L12) climbs the last stretch
 * and holds exactly 99 for at least 10.25 s before 100. The privacy and rules blocks are protected copy
 * rendered by the view; nothing here touches them.
 */

const L12 = LOADERS.L12;

export default function ColophonRoute() {
  const [rule, setRule] = useState<ReadingRuleState>({ value: 0, phase: 'normal' });
  const [padded, setPadded] = useState(false);
  const [fixed, setFixed] = useState(false);
  const tally = useSignal('about:tally');
  const tip = useSignal('about:reader-tooltip');
  const proofCount = useChaos((s) => s.proof.count);
  const mode = useRef<'scroll' | 'backwards' | 'loader'>('scroll');
  const backDone = useRef(false);
  const runId = useRef<string | null>(null);
  const timer = useRef(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.clearTimeout(timer.current);
      if (runId.current) chaos.cancelProgress(runId.current);
    };
  }, []);

  useEffect(() => {
    if (tally) setPadded(true);
    else if (padded) setFixed(true);
  }, [tally, padded]);

  const services = useMemo<ColophonServices>(
    () => ({
      skipToEpilogue() {
        chaos.navigate('finale', 'link');
      },
      privacyViewed() {
        chaos.elfSay(COLOPHON_COPY.entry.privacy, { mood: 'smug' });
      },
      readProgress(f) {
        if (mode.current !== 'scroll') return;
        const pct = Math.max(0, Math.min(98, Math.round(f * 98)));
        if (!backDone.current && f > 0.55 && !chaos.reducedMotion) {
          backDone.current = true;
          mode.current = 'backwards';
          setRule({ value: Math.max(0, pct - 2), phase: 'backwards', line: COLOPHON_COPY.rule.oops });
          timer.current = window.setTimeout(() => {
            if (mode.current === 'backwards') mode.current = 'scroll';
            setRule({ value: pct, phase: 'normal' });
            window.dispatchEvent(new Event('scroll'));
          }, 1200);
          return;
        }
        setRule({ value: pct, phase: 'normal' });
        if (f >= 0.995) {
          mode.current = 'loader';
          void chaos
            .progress(
              { id: 'L12', surface: 'inline', title: L12.title, climbLines: L12.climbLines, hangLines: L12.hangLines, result: L12.result, from: pct, climbMs: 1400, backslide: false },
              {
                onUpdate: (v) => {
                  runId.current = v.id;
                  if (!alive.current) return;
                  const phase = v.phase === 'complete' ? 'done' : v.phase === 'hang' ? 'hold' : 'normal';
                  setRule({ value: v.value, phase, line: phase === 'hold' || phase === 'done' ? v.line : undefined });
                },
              },
            )
            .then((r) => {
              runId.current = null;
              if (r === 'cancelled' && alive.current) {
                mode.current = 'scroll';
                setRule({ value: pct, phase: 'normal' });
              }
            });
        }
      },
      rulePainted99() {
        /* the engine starts its own hang clock two frames after it commits 99 */
      },
      openCabinet() {
        chaos.openCabinet(true);
      },
    }),
    [],
  );

  return <ColophonView services={services} rule={rule} hours={{ padded, fixed }} proofMark={proofCount > 0} scribble={!!tip} />;
}
