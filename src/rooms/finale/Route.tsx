import { useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useButtonView, useChaos, useVisuals } from '../../core/engine';
import { LOADERS } from '../../data/copy/loaders';
import { FinaleView, type FinalePhase } from './FinaleView';
import type { GreetingLoaderState } from './GreetingLoader';
import type { FinaleServices } from './services';

/*
 * Epilogue wiring (spec 8.9, 10.16). The N08 arrival, the one B07 Santa letter on the claim ticket and the
 * tree and jealous-ticket trolls are engine-run; this adapter runs the L09 greeting loader through the
 * progress primitive (climb, exactly 99 for at least 10.25 s, complete), flips the card, and starts the
 * Reward Zone (engine quiet for 60 s) once the flip has finished.
 */

const L09 = LOADERS.L09;
const GAMES_TOTAL = 3;

export default function FinaleRoute() {
  const [phase, setPhase] = useState<FinalePhase>('front');
  const [loader, setLoader] = useState<GreetingLoaderState | null>(null);
  const nickname = useChaos((s) => s.nickname);
  const stats = useChaos((s) => s.stats);
  const treeDancing = useVisuals().some((v) => v.type === 'V05');
  const jealous = useButtonView('finale:claim').jealous != null;
  const runId = useRef<string | null>(null);
  const alive = useRef(true);
  const epoch = useRef(0);
  const [date] = useState(() => new Date());

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (runId.current) chaos.cancelProgress(runId.current);
    };
  }, []);

  const services = useMemo<FinaleServices>(
    () => ({
      claim() {
        if (runId.current) return;
        const mine = ++epoch.current;
        setPhase('loading');
        setLoader({ value: 0, phase: 'climb', line: L09.climbLines[0] });
        void chaos
          .progress(
            { id: 'L09', surface: 'inline', title: L09.title, climbLines: L09.climbLines, hangLines: L09.hangLines, result: L09.result, backslide: false },
            {
              onUpdate: (v) => {
                runId.current = v.id;
                if (!alive.current) return;
                setLoader({ value: v.value, phase: v.phase === 'complete' ? 'done' : v.phase, line: v.line });
              },
            },
          )
          .then((r) => {
            runId.current = null;
            if (!alive.current || mine !== epoch.current) return;
            if (r === 'done') setPhase('back');
            else {
              setLoader(null);
              setPhase('front');
            }
          });
      },
      cancelGreeting() {
        if (runId.current) chaos.cancelProgress(runId.current);
      },
      loaderPainted99() {
        /* the engine starts the hang clock itself, two frames after 99 commits */
      },
      revealed() {
        chaos.revealGreeting();
      },
      backToStage() {
        chaos.navigate('home', 'safe');
      },
      startOver() {
        epoch.current++;
        runId.current = null;
        chaos.reset();
        setLoader(null);
        setPhase('front');
        chaos.navigate('home', 'safe');
      },
      sfx(cue) {
        chaos.sfx(cue === 'flip' ? 'whoosh' : cue === 'card' ? 'rustle' : 'tick');
      },
    }),
    [],
  );

  return (
    <FinaleView
      phase={phase}
      loader={loader}
      nickname={nickname}
      stats={{ popups: stats.popupsShown, peakRage: Math.round(stats.peakRage), gamesWon: stats.gamesWonIds.length, gamesTotal: GAMES_TOTAL }}
      date={date}
      services={services}
      treeDancing={treeDancing}
      claimJealous={jealous}
    />
  );
}
