import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  type RefCallback,
} from 'react';
import { isReducedMotion, useReducedMotionPref } from '../../core/motion';
import type { GameProps, GameResult } from '../types';
import { buildArt, CANVAS_FONTS, drawFrame, type ChimneyArt } from './art';
import { CHIMNEY_COPY as C, chimneyTarget, chimneyTitle } from './copy';
import { CandleRow, ProofLabel, SantaPorthole, ScoreOdometer, SensitivityDial, TargetPlate, TimerDial } from './hud';
import { ChimneyTicket, CountdownStamp, ExitPlate, HoldKey, InstructionCard, MachineTape, PointsBanner, ReadyCard, type ChimneyTicketData } from './screens';
import {
  createSim,
  DIMS,
  K_GOLD,
  resetRound,
  setDims,
  step,
  TUNING,
  type LayoutMode,
  type SackMode,
  type SantaFace,
  type Sim,
  type SimPhase,
  type SimSink,
} from './sim';

/*
 * Cabinet 1: THE CHIMNEY DROP (spec 8.3). Implements GameProps and talks to the world only through
 * GameEvents. The simulation (sim.ts) and the canvas art (art.ts) are plain modules; this component
 * owns the loop, the input and the cabinet-face state, and hands every visible part to a layout so
 * the arcade's CabinetFrame can place them (see ChimneyParts).
 */

export type ChimneyPhase = SimPhase;

export interface ChimneyParts {
  phase: ChimneyPhase;
  /** Canvas layout: 'wide' (720x440) at window widths of 600 px and up, 'narrow' (360x480) below. */
  mode: LayoutMode;
  /** The gold-framed game window: canvas plus every in-window overlay (ready card, 3-2-1, banner, tapes, result ticket). */
  window: ReactNode;
  /** The composed cabinet-face HUD: odometer (with its proof slip), timer dial, candles, target plate, Santa's porthole. */
  hud: ReactNode;
  /** The same HUD pieces one by one, for frames that place them separately. Use either `hud` or these, never both. */
  pieces: {
    odometer: ReactNode;
    timer: ReactNode;
    lives: ReactNode;
    target: ReactNode;
    santa: ReactNode;
    sensitivity: ReactNode;
  };
  /** The control plate: hold-to-move keys either side of the SACK SENSITIVITY dial (it contains pieces.sensitivity). */
  controls: ReactNode;
  /** The typed instruction card in its brass holder, with Tinsel's sticky note. */
  instructions: ReactNode;
  /** The "Step away from the machine" brass plate (aborts a running round, then calls onExit). */
  exit: ReactNode;
  /** Attach to the element that should jolt when coal is caught (the cabinet). Unattached, the window jolts. */
  joltRef: RefCallback<HTMLElement>;
}

export interface ChimneyHandle {
  /** Start a round (skips the ready card). No-op while a round runs. */
  start(): void;
  /** Stop a running round (calls events.abort() if it had started) and return to the ready card. */
  abort(): void;
  readonly phase: ChimneyPhase;
}

/** Dev and test access to the live simulation (galleries and bots only). */
export interface ChimneyDevHandle {
  sim: Sim;
  start(): void;
  setTimeScale(k: number): void;
}

export interface ChimneyDropGameProps extends GameProps {
  /** Arrange the parts yourself (CabinetFrame). Defaults to <ChimneyCabinet/>. */
  layout?: (parts: ChimneyParts) => ReactNode;
  /** Draw Santa behind the porthole glass (e.g. the characters wave's SantaBust). Defaults to the bundled bust. */
  renderSanta?: (face: SantaFace) => ReactNode;
  /** Fixed RNG seed (tests). Each round uses seed + round number. Default: a fresh seed per round. */
  seed?: number;
  /** Dev only: simulation speed multiplier. */
  devTimeScale?: number;
  /** Dev only: receives the live simulation handle (null on unmount). */
  onDevHandle?: (h: ChimneyDevHandle | null) => void;
  ref?: Ref<ChimneyHandle>;
}

interface Hud {
  score: number;
  lives: number;
  seconds: number;
  sack: SackMode;
  announce: boolean;
  banner: 0 | 1 | 2;
  tape: string | null;
  tapeKey: number;
  santa: string | null;
  santaKey: number;
  face: SantaFace;
  proof: { rewrite: string; line: string } | null;
  proofKey: number;
  count: number;
  sr: string;
}

function freshHud(prev?: Hud): Hud {
  return {
    score: 0,
    lives: TUNING.lives,
    seconds: TUNING.round,
    sack: 'steady',
    announce: false,
    banner: 0,
    tape: null,
    tapeKey: prev?.tapeKey ?? 0,
    santa: null,
    santaKey: prev?.santaKey ?? 0,
    face: 'weary',
    proof: null,
    proofKey: prev?.proofKey ?? 0,
    count: 3,
    sr: '',
  };
}

const EXTRA_FONTS = ['800 12px "Libre Franklin"', '12px Ultra'];

export function ChimneyDropGame(props: ChimneyDropGameProps) {
  const { events, lossStreak, best, onExit, layout, renderSanta, seed, devTimeScale = 1, onDevHandle, ref } = props;
  const reducedPref = useReducedMotionPref();
  const target = chimneyTarget(lossStreak);

  // Latest props for loop callbacks: the loop never reads a stale closure.
  const live = useRef({ events, onExit, seed, target });
  useLayoutEffect(() => {
    live.current = { events, onExit, seed, target };
  });
  const timeScale = useRef(devTimeScale);
  useEffect(() => {
    timeScale.current = devTimeScale;
  }, [devTimeScale]);

  const [sim] = useState<Sim>(() => createSim(DIMS.wide));
  const [phase, setPhase] = useState<ChimneyPhase>('ready');
  const phaseRef = useRef<ChimneyPhase>('ready');
  const [hud, setHud] = useState<Hud>(() => freshHud());
  const [ticket, setTicket] = useState<ChimneyTicketData | null>(null);
  const [mode, setMode] = useState<LayoutMode>('wide');
  const pendingMode = useRef<LayoutMode | null>(null);
  const [windowEl, setWindowEl] = useState<HTMLDivElement | null>(null);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const artRef = useRef<ChimneyArt | null>(null);
  const needleRef = useRef<SVGGElement | null>(null);
  const glassRef = useRef<HTMLDivElement | null>(null);
  const joltEl = useRef<HTMLElement | null>(null);
  const joltAnim = useRef<Animation | null>(null);
  const startedRef = useRef(false);
  const roundNo = useRef(0);

  // One stable controller: every callback here reads refs, so it is created once.
  const ctl = useMemo(() => {
    const ev = () => live.current.events;
    const go = (p: ChimneyPhase) => {
      phaseRef.current = p;
      setPhase(p);
    };
    const applyPendingMode = () => {
      if (pendingMode.current) {
        const m = pendingMode.current;
        pendingMode.current = null;
        setMode(m);
      }
    };
    const jolt = () => {
      const ok = ev().shake(350);
      if (!ok || isReducedMotion()) return;
      const el = joltEl.current ?? glassRef.current;
      if (!el || typeof el.animate !== 'function') return;
      const amp = window.matchMedia('(max-width: 767.98px)').matches ? 3 : 6;
      const frames: Keyframe[] = [];
      for (let i = 0; i < 11; i++) {
        const k = 1 - i / 13;
        const dx = (Math.random() * 2 - 1) * amp * k;
        const dy = (Math.random() * 2 - 1) * amp * 0.6 * k;
        frames.push({ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`, easing: 'steps(1, end)' });
      }
      frames.push({ transform: 'translate(0px, 0px)' });
      joltAnim.current?.cancel();
      joltAnim.current = el.animate(frames, { duration: 350 });
    };
    const sink: SimSink = {
      score: (score) => setHud((h) => ({ ...h, score })),
      lives: (lives) => setHud((h) => ({ ...h, lives, sr: lives > 0 ? `Coal. A candle went out. ${lives} left.` : 'Coal. The last candle went out.' })),
      mode: (m) => {
        setHud((h) => ({ ...h, sack: m }));
        ev().sfx('click');
      },
      announce: (on) => setHud((h) => ({ ...h, announce: on })),
      banner: (stage) => {
        setHud((h) => ({ ...h, banner: stage }));
        if (stage === 1) ev().sfx('ding');
      },
      tape: (text) => setHud((h) => ({ ...h, tape: text, tapeKey: text ? h.tapeKey + 1 : h.tapeKey })),
      santa: (line) => {
        setHud((h) => ({ ...h, santa: line, santaKey: line ? h.santaKey + 1 : h.santaKey }));
        if (line) ev().heckle(line, 'santa');
      },
      face: (face) => setHud((h) => ({ ...h, face })),
      proof: (rewrite, line) => setHud((h) => ({ ...h, proof: { rewrite, line }, proofKey: h.proofKey + 1 })),
      proofHide: () => setHud((h) => ({ ...h, proof: null })),
      count: (n) => {
        setHud((h) => ({ ...h, count: n }));
        if (n > 0) ev().sfx('tick');
      },
      started: () => {
        startedRef.current = true;
        go('playing');
        ev().start();
        ev().sfx('bell');
      },
      caught: (kind, real) => ev().sfx(kind === K_GOLD ? (real ? 'ding' : 'pop') : 'catch'),
      coal: () => {
        ev().sfx('coal');
        jolt();
      },
      rage: (amount, reason) => ev().rage(amount, reason),
      tick: (sec) => {
        setHud((h) => ({ ...h, seconds: sec }));
        if (sec > 0 && sec <= 5) ev().sfx('tick');
      },
      ended: (won) => {
        const st = sim.stats;
        const title = chimneyTitle(sim.score);
        const data: ChimneyTicketData = {
          won,
          score: sim.score,
          target: sim.target,
          title,
          caught: st.caught,
          missed: st.missed,
          damaged: st.damaged,
          coal: st.coal,
          fooled: st.fooled,
        };
        const result: GameResult = {
          won,
          score: sim.score,
          title,
          stats: {
            caught: st.caught,
            missed: st.missed,
            damaged: st.damaged,
            coalBefriended: st.coal,
            fooledByTrenchCoat: st.fooled,
            santasRating: '3 out of 5 reindeer',
            target: sim.target,
            candlesLeft: sim.lives,
            goldenReal: st.goldReal,
            goldenFake: st.goldFake,
          },
        };
        startedRef.current = false;
        setTicket(data);
        setHud((h) => ({
          ...h,
          sack: 'steady',
          announce: false,
          banner: 0,
          tape: null,
          proof: null,
          santa: null,
          face: won ? 'hoho' : 'weary',
          sr: `Round over. Score ${sim.score}. ${won ? 'Target reached.' : 'Target missed.'}`,
        }));
        go('result');
        ev().end(result);
        ev().sfx(won ? 'win' : 'lose');
        applyPendingMode();
      },
    };
    const begin = () => {
      const p = phaseRef.current;
      if (p === 'countdown' || p === 'playing') return;
      applyPendingMode();
      roundNo.current += 1;
      const L = live.current;
      const sd = L.seed !== undefined ? L.seed + roundNo.current * 7919 : (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0;
      resetRound(sim, sd, L.target);
      setHud((h) => freshHud(h));
      setTicket(null);
      go('countdown');
      requestAnimationFrame(() => glassRef.current?.focus({ preventScroll: true }));
    };
    const abort = () => {
      if (startedRef.current) {
        startedRef.current = false;
        ev().abort();
      }
      if (sim.phase === 'countdown' || sim.phase === 'playing') {
        sim.phase = 'ready';
        setHud((h) => freshHud(h));
        go('ready');
        applyPendingMode();
      }
    };
    const exit = () => {
      abort();
      live.current.onExit();
    };
    const hold = (dir: -1 | 1, down: boolean) => {
      if (dir < 0) sim.input.left = down;
      else sim.input.right = down;
      if (down) sim.input.usePointer = false;
    };
    return { sink, begin, abort, exit, hold };
  }, [sim]);

  useImperativeHandle(
    ref,
    () => ({
      start: ctl.begin,
      abort: ctl.abort,
      get phase() {
        return phaseRef.current;
      },
    }),
    [ctl],
  );

  useEffect(() => {
    if (!onDevHandle) return;
    onDevHandle({
      sim,
      start: ctl.begin,
      setTimeScale: (k) => {
        timeScale.current = k;
      },
    });
    return () => onDevHandle(null);
  }, [onDevHandle, sim, ctl]);

  // Leaving mid-round counts as an abort.
  useEffect(
    () => () => {
      joltAnim.current?.cancel();
      if (startedRef.current) {
        startedRef.current = false;
        live.current.events.abort();
      }
    },
    [],
  );

  // Fonts the canvas draws with (tags inside sprites, floating text). Sprites are rebuilt once they load.
  useEffect(() => {
    let alive = true;
    const f = document.fonts;
    if (!f) {
      setFontsReady(true);
      return;
    }
    Promise.all([...CANVAS_FONTS, ...EXTRA_FONTS].map((font) => f.load(font))).then(
      () => alive && setFontsReady(true),
      () => alive && setFontsReady(true),
    );
    return () => {
      alive = false;
    };
  }, []);

  // Wide or narrow canvas from the window's width; never switched in the middle of a round.
  useEffect(() => {
    if (!windowEl) return;
    const ro = new ResizeObserver(() => {
      const next: LayoutMode = windowEl.clientWidth >= 600 ? 'wide' : 'narrow';
      const p = phaseRef.current;
      if (p === 'countdown' || p === 'playing') pendingMode.current = next;
      else {
        pendingMode.current = null;
        setMode(next);
      }
    });
    ro.observe(windowEl);
    return () => ro.disconnect();
  }, [windowEl]);

  useLayoutEffect(() => {
    if (sim.d.mode !== mode) setDims(sim, DIMS[mode]);
  }, [sim, mode]);

  // Size the backing store for the device pixel ratio, build the art, draw a still frame.
  useLayoutEffect(() => {
    if (!canvasEl) {
      ctxRef.current = null;
      return;
    }
    const d = DIMS[mode];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvasEl.width = Math.round(d.W * dpr);
    canvasEl.height = Math.round(d.H * dpr);
    const ctx = canvasEl.getContext('2d');
    ctxRef.current = ctx;
    artRef.current = buildArt(d, dpr);
    if (ctx) drawFrame(ctx, sim, artRef.current, isReducedMotion());
  }, [canvasEl, mode, fontsReady, sim]);

  // The loop: runs only during the countdown and the round, pauses while the document is hidden.
  const active = phase === 'countdown' || phase === 'playing';
  useEffect(() => {
    if (!active) return;
    const s = sim;
    const sink = ctl.sink;
    let raf = 0;
    let last = performance.now();
    let needleStep = -1;
    const running = () => s.phase === 'countdown' || s.phase === 'playing';
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)) * (timeScale.current || 1);
      last = now;
      step(s, dt, sink);
      const reduced = isReducedMotion();
      const ctx = ctxRef.current;
      const art = artRef.current;
      if (ctx && art) drawFrame(ctx, s, art, reduced);
      const n = needleRef.current;
      if (n) {
        const q = reduced ? Math.floor(s.t) : Math.floor(s.t * 10);
        if (q !== needleStep) {
          needleStep = q;
          const sec = reduced ? q : q / 10;
          n.style.transform = `rotate(${Math.min(360, (sec / TUNING.round) * 360)}deg)`;
        }
      }
      if (running() && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        s.input.left = s.input.right = false;
      } else if (!raf && running()) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const key = (e: KeyboardEvent, down: boolean) => {
      const k = e.key;
      const dir = k === 'ArrowLeft' || k === 'a' || k === 'A' ? -1 : k === 'ArrowRight' || k === 'd' || k === 'D' ? 1 : 0;
      if (!dir) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      if (dir < 0) s.input.left = down;
      else s.input.right = down;
      if (down) s.input.usePointer = false;
    };
    const kd = (e: KeyboardEvent) => key(e, true);
    const ku = (e: KeyboardEvent) => key(e, false);
    const blur = () => {
      s.input.left = s.input.right = false;
    };
    if (!document.hidden) raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
      s.input.left = s.input.right = false;
    };
  }, [active, sim, ctl]);

  const onPointer = useCallback(
    (e: ReactPointerEvent<HTMLCanvasElement>) => {
      const p = phaseRef.current;
      if (p !== 'countdown' && p !== 'playing') return;
      const r = e.currentTarget.getBoundingClientRect();
      if (r.width <= 0) return;
      const x = ((e.clientX - r.left) / r.width) * sim.d.W;
      const inp = sim.input;
      if (!inp.usePointer) {
        inp.anchorSack = sim.sack.x;
        inp.anchorPointer = x;
      }
      inp.pointerX = x;
      inp.usePointer = true;
      if (e.type === 'pointerdown' && e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId);
    },
    [sim],
  );

  const joltRef = useCallback((el: HTMLElement | null) => {
    joltEl.current = el;
  }, []);

  const setGlass = useCallback((el: HTMLDivElement | null) => {
    glassRef.current = el;
  }, []);

  /* --------------------------------------------------------------- parts */
  const wide = mode === 'wide';
  const d = DIMS[mode];

  const window_ = (
    <div ref={setWindowEl} className="chim-window" data-mode={mode} data-phase={phase}>
      <div className="chim-window__frame">
        <div
          ref={setGlass}
          className="chim-window__glass on-dark"
          style={{ aspectRatio: `${d.W} / ${d.H}`, maxWidth: `calc(78svh * ${(d.W / d.H).toFixed(4)})` }}
          role="application"
          aria-roledescription="game"
          aria-label={C.windowLabel}
          tabIndex={0}
        >
          <canvas
            ref={setCanvasEl}
            className="chim-canvas"
            data-active={active ? '' : undefined}
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            aria-hidden="true"
          />
          <PointsBanner stage={hud.banner} />
          <MachineTape text={hud.tape} tapeKey={hud.tapeKey} />
          {phase === 'countdown' ? <CountdownStamp n={hud.count} /> : null}
          {phase === 'ready' ? (
            <div className="chim-overlay">
              <ReadyCard target={target} reduced={reducedPref} onStart={ctl.begin} best={best} />
            </div>
          ) : null}
          {phase === 'result' && ticket ? (
            <div className="chim-overlay chim-overlay--result">
              <ChimneyTicket data={ticket} onAgain={ctl.begin} />
            </div>
          ) : null}
          <p className="chim-sr" aria-live="polite">
            {hud.sr}
          </p>
        </div>
        <span className="chim-window__slot" aria-hidden="true" />
        <span className="chim-screw chim-screw--tl" aria-hidden="true" />
        <span className="chim-screw chim-screw--tr" aria-hidden="true" />
        <span className="chim-screw chim-screw--bl" aria-hidden="true" />
        <span className="chim-screw chim-screw--br" aria-hidden="true" />
      </div>
    </div>
  );

  const odometer = (
    <ScoreOdometer value={hud.score} snap={reducedPref || hud.score === 0}>
      {hud.proof ? <ProofLabel key={hud.proofKey} rewrite={hud.proof.rewrite} line={hud.proof.line} /> : null}
    </ScoreOdometer>
  );
  const timer = <TimerDial secondsLeft={hud.seconds} needleRef={needleRef} size={wide ? 78 : 64} />;
  const lives = <CandleRow lives={hud.lives} size={wide ? 30 : 26} />;
  const targetPlate = <TargetPlate target={target} />;
  const santa = (
    <SantaPorthole
      line={hud.santa}
      lineKey={hud.santaKey}
      face={hud.face}
      bust={renderSanta ? renderSanta(hud.face) : undefined}
      size={wide ? 104 : 78}
    />
  );
  const sensitivity = <SensitivityDial mode={hud.sack} announce={hud.announce} />;

  const parts: ChimneyParts = {
    phase,
    mode,
    window: window_,
    hud: (
      <div className="chim-hud" data-mode={mode}>
        {odometer}
        {timer}
        {lives}
        {targetPlate}
        <div className="chim-hud__santa">{santa}</div>
      </div>
    ),
    pieces: { odometer, timer, lives, target: targetPlate, santa, sensitivity },
    controls: (
      <div className="chim-plate" data-mode={mode}>
        <HoldKey dir={-1} label={C.controls.left} onHold={ctl.hold} />
        {sensitivity}
        <HoldKey dir={1} label={C.controls.right} onHold={ctl.hold} />
      </div>
    ),
    instructions: <InstructionCard target={target} />,
    exit: <ExitPlate onExit={ctl.exit} />,
    joltRef,
  };

  return <>{layout ? layout(parts) : <ChimneyCabinet parts={parts} />}</>;
}

export interface ChimneyCabinetProps {
  parts: ChimneyParts;
  /** Draw the stand-in arched pediment with the name (off when a CabinetFrame supplies the marquee). */
  marquee?: boolean;
}

/**
 * Default layout: a tall walnut upright. HUD over the window, the control plate under it, the typed
 * card in its holder on the right (below on narrow screens). The arcade's CabinetFrame replaces this.
 */
export function ChimneyCabinet({ parts, marquee = true }: ChimneyCabinetProps) {
  return (
    <div className="chim-cab" ref={parts.joltRef} data-mode={parts.mode}>
      {marquee ? (
        <div className="chim-cab__marquee" aria-hidden="true">
          <span className="chim-cab__bulbs" />
          <span className="chim-cab__the">The</span>
          <span className="chim-cab__name">{C.nameBig}</span>
        </div>
      ) : null}
      <div className="chim-cab__body">
        <div className="chim-cab__main">
          {parts.hud}
          {parts.window}
          {parts.controls}
        </div>
        <div className="chim-cab__side">
          {parts.instructions}
          {parts.exit}
        </div>
      </div>
    </div>
  );
}
