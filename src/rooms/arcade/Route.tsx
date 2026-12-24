import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useGameActive, useRageLevel, useSignal, useStats } from '../../core/engine';
import type { GameEvents, GameId, GameProgressView } from '../../games/types';
import { ARCADE_CABINETS, ARCADE_COPY, ARCADE_ORDER } from '../../data/copy/arcade';
import { SantaBust } from '../../art/characters';
import { ChimneyDropGame } from '../../games/chimney/ChimneyDropGame';
import { SwitchboardGame } from '../../games/switchboard/SwitchboardGame';
import { ViseGame } from '../../games/vise/ViseGame';
import { ArcadeView } from './ArcadeView';
import { CabinetFrame } from './CabinetFrame';
import { FitBox } from './FitBox';
import type { ArcadeServices } from './services';
import type { HighScoreEntry } from './HighScoreCard';

/*
 * Chapter III wiring (W2b wire-arcade). The room and the three games are props-driven; this file is the adapter:
 * coin slots (first cookie rejected, then the L13 inline loader through the engine's progress primitive),
 * GameEvents from the engine (start, end, abort, heckle, rage, jolt, sfx, confirm, progress), the abandon
 * confirm, bests and loss streaks from the persisted stats, and the play view
 * that reserves the dock zone and Tinsel's perch (CRITIC 3).
 */

const MIN_REJECT_MS = 2400;
const NAME_SWAP_MS = 2000;
const OUT_OF_ORDER_MS = 1000;
/** Space kept clear under the play view: the compact dock (200x120 plus margin) on desktop, the rail on phones. */
const reserveBelow = (vw: number) => (vw < 640 ? 96 : 150);

/** Session-level flags that survive leaving and re-entering the room. */
const session = { firstCookieSpent: false, swapsDone: 0 };

function toView(v: { value: number; phase: GameProgressView['phase']; line: string; hangElapsedMs: number }): GameProgressView {
  return { value: v.value, phase: v.phase, line: v.line, hangElapsedMs: v.hangElapsedMs };
}

export default function Route() {
  const stats = useStats();
  const activeNow = useGameActive();
  const rageLevel = useRageLevel();
  const rigged = useSignal('games:rigged-score');
  const [mode, setMode] = useState<'room' | 'play'>('room');
  const [game, setGame] = useState<GameId | null>(null);
  const [coinRejected, setCoinRejected] = useState<Partial<Record<GameId, boolean>>>({});
  const [nameSwap, setNameSwap] = useState<Partial<Record<GameId, boolean>>>({});
  const [inserting, setInserting] = useState<Partial<Record<GameId, GameProgressView | null>>>({});
  const [bulbsOut, setBulbsOut] = useState(false);
  const runId = useRef<string | null>(null);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const alive = useRef(true);
  /** True between the game's own start() and end() or abort(): only then does leaving ask for confirmation. */
  const roundOn = useRef(false);
  const lastHover = useRef(-Infinity);
  const hoverN = useRef(0);

  const later = useCallback((ms: number, fn: () => void) => {
    const t = window.setTimeout(() => {
      timers.current = timers.current.filter((x) => x !== t);
      if (alive.current) fn();
    }, ms);
    timers.current.push(t);
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      if (runId.current) chaos.cancelProgress(runId.current);
      chaos.gameAbort();
    };
  }, []);

  /** One name swap per visit while the room is showing (Tinsel proofreads a cabinet for 2 s). */
  useEffect(() => {
    if (mode !== 'room') return;
    const id = ARCADE_ORDER[session.swapsDone % ARCADE_ORDER.length];
    const t = window.setTimeout(() => {
      if (busy.current) return;
      session.swapsDone++;
      setNameSwap({ [id]: true });
      window.setTimeout(() => setNameSwap({}), NAME_SWAP_MS);
    }, 8500);
    return () => window.clearTimeout(t);
  }, [mode]);

  const startInsert = useCallback(
    (id: GameId) => {
      const L = ARCADE_COPY.insertLoader;
      busy.current = true;
      chaos.sfx('click');
      void chaos
        .progress(
          { id: L.id, surface: 'inline', title: L.title, climbLines: L.climbLines, hangLines: L.hangLines, result: L.result, key: `games:coin:${id}` },
          {
            onUpdate: (v) => {
              runId.current = v.phase === 'complete' ? null : v.id;
              if (alive.current) setInserting({ [id]: v.phase === 'complete' ? null : toView(v) });
            },
          },
        )
        .then((r) => {
          busy.current = false;
          runId.current = null;
          if (!alive.current) return;
          setInserting({});
          if (r === 'done') {
            setGame(id);
            setMode('play');
          }
        });
    },
    [],
  );

  const services = useMemo<ArcadeServices>(
    () => ({
      insertCoin(id) {
        if (busy.current) return;
        if (!session.firstCookieSpent) {
          // The first cookie is rejected: it was a chocolate coin.
          session.firstCookieSpent = true;
          busy.current = true;
          chaos.sfx('buzz');
          chaos.addRage(1, 'Chocolate coin');
          setCoinRejected({ [id]: true });
          later(MIN_REJECT_MS, () => {
            setCoinRejected({});
            busy.current = false;
          });
          return;
        }
        startInsert(id);
      },
      cancelInsert() {
        if (runId.current) chaos.cancelProgress(runId.current);
      },
      marqueeHover() {
        const now = performance.now();
        hoverN.current += 1;
        // Once in a while, never every time.
        if (now - lastHover.current < 12000 || hoverN.current % 3 !== 1) return;
        lastHover.current = now;
        setBulbsOut(true);
        later(OUT_OF_ORDER_MS, () => setBulbsOut(false));
      },
      stepAway() {},
      roomShown() {},
      sfx(cue) {
        if (cue === 'coin') chaos.sfx('coin');
        else if (cue === 'reject') chaos.sfx('buzz');
        else if (cue === 'bulb') chaos.sfx('tick');
      },
    }),
    [later, startInsert],
  );

  const highScores = useMemo<HighScoreEntry[]>(() => {
    const rows: HighScoreEntry[] = [];
    for (const id of ARCADE_ORDER) {
      const r = stats.games[id];
      if (r && r.best > 0) rows.push({ name: ARCADE_CABINETS[id].apron.toUpperCase(), score: r.best });
    }
    return rows.sort((a, b) => b.score - a.score);
  }, [stats.games]);

  const leave = useCallback(() => {
    chaos.gameAbort();
    roundOn.current = false;
    setMode('room');
    setGame(null);
  }, []);

  /** Leaving the play view: an honest confirm when a round is running (never trolled). */
  const requestExit = useCallback(
    (id: GameId) => {
      if (!roundOn.current || chaos.getState().game.active !== id) {
        leave();
        return;
      }
      const C = ARCADE_COPY.switchConfirm;
      void chaos.confirmNecessary({ question: C.question, yes: C.yes, no: C.no }).then((yes) => {
        if (!yes || !alive.current) return;
        chaos.gameAbort(id);
        leave();
      });
    },
    [leave],
  );

  /** Entering the play view: start at the cabinet (phones keep natural size and scroll). */
  useEffect(() => {
    if (mode === 'play') window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode]);

  /**
   * The cabinet is "seated" as soon as the play view shows, so the dock folds and Tinsel retreats before the round
   * (CRITIC 3). The game's own start() then only marks the round as running.
   */
  const gameEvents = useMemo<GameEvents | null>(() => {
    if (!game) return null;
    const base = chaos.gameEvents(game);
    return {
      ...base,
      start() {
        roundOn.current = true;
        if (chaos.getState().game.active !== game) base.start();
      },
      end(r) {
        roundOn.current = false;
        base.end(r);
      },
      abort() {
        roundOn.current = false;
        base.abort();
      },
    };
  }, [game]);

  useEffect(() => {
    if (mode !== 'play' || !game) return;
    if (chaos.getState().game.active !== game) chaos.gameStart(game);
  }, [mode, game]);

  const renderGame = useCallback(
    (id: GameId) => {
      const events = gameEvents;
      if (!events) return null;
      const rec = stats.games[id];
      const common = { events, lossStreak: rec?.lossStreak ?? 0, best: rec?.best || undefined, onExit: () => requestExit(id) };
      return (
        <div className="arc-play" data-game={id} data-active={activeNow === id ? '' : undefined}>
          {id === 'chimney' ? (
            <ChimneyDropGame
              {...common}
              renderSanta={(face) => <SantaBust expression={face} size={96} />}
              onDevHandle={import.meta.env.DEV ? (h) => ((window as unknown as { __chimney?: unknown }).__chimney = h) : undefined}
              layout={(p) => (
                <div ref={p.joltRef as (el: HTMLDivElement | null) => void}>
                  <CabinetFrame
                    variant="chimney"
                    title={ARCADE_CABINETS.chimney.title}
                    window={p.window}
                    faceHud={p.hud}
                    controls={p.controls}
                    instructions={p.instructions}
                    onStepAway={common.onExit}
                  />
                </div>
              )}
            />
          ) : null}
          {id === 'switchboard' ? (
            <FitBox reserve={reserveBelow}>
              <SwitchboardGame {...common} />
            </FitBox>
          ) : null}
          {id === 'vise' ? (
            <FitBox reserve={reserveBelow} min={0.42}>
              <ViseGame {...common} autoStart />
            </FitBox>
          ) : null}
        </div>
      );
    },
    [gameEvents, stats.games, activeNow, requestExit],
  );

  return (
    <div className="arc-route" data-mode={mode}>
      <ArcadeView
        mode={mode}
        activeGame={game}
        renderGame={renderGame}
        onInsertCoin={() => {}}
        burntBulbs={Math.min(5, rageLevel)}
        coinRejected={coinRejected}
        nameSwap={nameSwap}
        inserting={inserting}
        highScores={highScores}
        tinselScorePinned={!!rigged}
        bulbsOutOfOrder={bulbsOut}
        services={services}
      />
    </div>
  );
}
