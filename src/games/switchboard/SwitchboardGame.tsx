import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { animate } from 'animejs';
import type { GameProps } from '../types';
import { isReducedMotion, useCanHover, useReducedMotionPref } from '../../core/motion';
import { SB_COPY } from './copy';
import { EnamelFace } from './Key';
import { SwitchboardMachine } from './machine';
import { SwitchboardPanel } from './Panel';
import { Bell, LineGauge, MistakeLamps, RoundLamps, ScoreWindow, StickyNote, SwitchboardTicket, Ticker, TypedCardHolder } from './Parts';

/*
 * Cabinet 2: THE SWITCHBOARD OF DOOM (spec 8.3). A wide, low brass telephone-exchange console: round lamps
 * on the top rail, enamel keys with paper slips on a brass panel, patch cords, the typed card in its brass
 * holder (Tinsel's sticky notes lie), the line-time gauge, the bell, five red mistake lamps and the insult
 * ticker. Implements GameProps and talks to the world only through GameEvents.
 */

export interface SwitchboardGameProps extends GameProps {
  /** Dev and tests only: a fixed random seed for repeatable layouts. */
  seed?: number;
  /** Draw the brass "Step away from the machine" plate on the console (default true). */
  showExitPlate?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function SwitchboardGame({ events, lossStreak, best, easy, onExit, seed, showExitPlate = true, className, style }: SwitchboardGameProps) {
  const reduced = useReducedMotionPref();
  const canHover = useCanHover();
  const canHoverRef = useRef(canHover);
  canHoverRef.current = canHover;

  const [machine] = useState(
    () => new SwitchboardMachine({ events, seed, isReduced: isReducedMotion, canHover: () => canHoverRef.current }),
  );
  const snap = useSyncExternalStore(machine.subscribe, machine.getSnapshot, machine.getSnapshot);

  useEffect(() => {
    machine.setEvents(events);
  }, [machine, events]);

  // Mercy (spec 8.3): hint mode after 2 losses; easy mode offered after 3 (or when the engine says so).
  const hint = lossStreak >= 2;
  const easyOffered = lossStreak >= 3 || easy === true;
  const [easyChoice, setEasyChoice] = useState(true);
  const easyOn = easyOffered && easyChoice;
  useEffect(() => {
    if (!machine.playing) machine.setFlags({ easy: easyOn, hint });
  }, [machine, easyOn, hint, snap.phase]);

  // The machine's clock: 20 ticks a second, stopped while the tab is hidden.
  useEffect(() => {
    const id = window.setInterval(() => machine.tick(performance.now(), document.hidden), 50);
    return () => {
      window.clearInterval(id);
      machine.abort();
    };
  }, [machine]);

  const onPress = useCallback((id: string) => machine.press(id), [machine]);
  const onHover = useCallback((id: string, pointerType: string, side: -1 | 1) => machine.hover(id, pointerType, side), [machine]);

  // Wrong answer: the bell (sound is events.sfx('bell') from the machine) and a short local jolt.
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const eventsRef = useRef(events);
  eventsRef.current = events;
  useEffect(() => {
    if (!snap.wrong.key || reduced) return;
    const el = consoleRef.current;
    if (!el || !eventsRef.current.shake(160)) return;
    const a = el.offsetWidth < 600 ? 3 : 5;
    const anim = animate(el, { x: [0, -a, a, -a * 0.6, a * 0.5, 0], duration: 160, ease: 'linear' });
    return () => {
      anim.revert();
    };
  }, [snap.wrong.key, reduced]);

  // Focus: keep keyboard players on the console as calls connect and keys are replaced.
  const rootRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const startRef = useRef<HTMLButtonElement | null>(null);
  const againRef = useRef<HTMLButtonElement | null>(null);
  const hadFocus = useRef(false);
  useLayoutEffect(() => {
    if (!hadFocus.current) return;
    const active = document.activeElement;
    if (active && active !== document.body && rootRef.current?.contains(active) && active.isConnected) return;
    if (active && active !== document.body && !rootRef.current?.contains(active)) return;
    const target = snap.phase === 'over' ? againRef.current : snap.phase === 'attract' ? startRef.current : groupRef.current;
    target?.focus({ preventScroll: true });
  }, [snap.phase, snap.roundKey]);

  const live = snap.phase === 'playing' || snap.phase === 'between';
  const exit = () => {
    machine.abort();
    onExit();
  };

  const card =
    snap.phase === 'attract'
      ? { text: 'PRESS THE RED BUTTON TO CONNECT.', heading: 'Operator wanted', key: -1, typingMs: 0 }
      : snap.phase === 'over'
        ? {
            text: snap.result?.won ? 'CHRISTMAS SAVED. NOBODY ASKED.' : 'LINE DISCONNECTED. CHRISTMAS IS FINE ANYWAY.',
            heading: 'Line closed',
            key: -2,
            typingMs: 0,
          }
        : snap.card;

  const overlay =
    snap.phase === 'attract' ? (
      <div className="sb-attract">
        <div className="sb-howto">
          <p className="sb-howto__head">How to operate the exchange</p>
          <ul className="sb-howto__list">
            {SB_COPY.howTo.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="sb-howto__rule">{SB_COPY.rule}</p>
        </div>
        <div className="sb-attract__side">
          {reduced ? <p className="sb-attract__note">{SB_COPY.reducedNote}</p> : null}
          {hint ? <p className="sb-attract__santa">{SB_COPY.hintNote}</p> : null}
          {easyOffered ? (
            <div className="sb-easy" role="radiogroup" aria-label={SB_COPY.easyName}>
              <p className="sb-easy__offer hand">{SB_COPY.easyOffer}</p>
              <div className="sb-easy__switch">
                <button type="button" role="radio" aria-checked={easyChoice} data-chaos-safe="" className="sb-easy__pos" onClick={() => setEasyChoice(true)}>
                  {SB_COPY.easyOn}
                </button>
                <button type="button" role="radio" aria-checked={!easyChoice} data-chaos-safe="" className="sb-easy__pos" onClick={() => setEasyChoice(false)}>
                  {SB_COPY.easyOff}
                </button>
              </div>
            </div>
          ) : null}
          <div className="sb-bigkey">
            <button ref={startRef} type="button" className="sb-cap sb-cap--big" data-chaos-safe="" data-sb-start="" aria-label={SB_COPY.startName} onClick={() => machine.start()}>
              <span className="sb-cap__face">
                <EnamelFace colour="red" />
              </span>
            </button>
            <span className="sb-frame sb-frame--static" aria-hidden="true">
              <span className="sb-slip">
                <span className="sb-slip__text">{SB_COPY.startSlip}</span>
              </span>
            </span>
          </div>
          {best ? (
            <p className="sb-attract__best">
              {SB_COPY.bestLabel} <span className="tabular">{best.toLocaleString('en-GB')}</span>
            </p>
          ) : null}
        </div>
      </div>
    ) : snap.phase === 'over' && snap.result ? (
      <SwitchboardTicket
        result={snap.result}
        reduced={reduced}
        actions={
          <>
            <div className="sb-bigkey sb-bigkey--row">
              <button ref={againRef} type="button" className="sb-cap sb-cap--big" data-chaos-safe="" data-sb-again="" aria-label={SB_COPY.ticket.again} onClick={() => machine.start()}>
                <span className="sb-cap__face">
                  <EnamelFace colour="red" />
                </span>
              </button>
              <span className="sb-frame sb-frame--static" aria-hidden="true">
                <span className="sb-slip">
                  <span className="sb-slip__text">{SB_COPY.ticket.again}</span>
                </span>
              </span>
            </div>
          </>
        }
      />
    ) : null;

  return (
    <div
      ref={rootRef}
      className={className ? `sb ${className}` : 'sb'}
      style={style}
      data-phase={snap.phase}
      data-round={live ? snap.roundIndex + 1 : undefined}
      data-step={live ? snap.stepIndex + 1 : undefined}
      onFocusCapture={() => {
        hadFocus.current = true;
      }}
      onBlurCapture={(e) => {
        const next = e.relatedTarget as Node | null;
        if (next && !rootRef.current?.contains(next)) hadFocus.current = false;
      }}
    >
      <div ref={consoleRef} className="sb-console" data-elf-perch="switchboard">
        <div className="sb-top">
          <span className="sb-top__label">Calls</span>
          <RoundLamps done={snap.roundsDone} live={live ? snap.roundIndex : null} />
          <span className="sb-plate sb-top__plate">{SB_COPY.exchangePlate}</span>
          <Bell ringKey={snap.wrong.key} reduced={reduced} />
        </div>

        <div className="sb-panelwrap">
          <SwitchboardPanel snap={snap} reduced={reduced} onPress={onPress} onHover={onHover} overlay={overlay} groupRef={groupRef} />
        </div>

        <div className="sb-side">
          <TypedCardHolder card={card} reduced={reduced}>
            <StickyNote fake={snap.fake} reduced={reduced} />
          </TypedCardHolder>
          <div className="sb-meters">
            <LineGauge leftMs={live ? snap.timeLeftMs : snap.timeTotalMs} totalMs={live ? snap.timeTotalMs : 15000} paused={live && snap.paused} idle={!live} />
            <ScoreWindow score={snap.score} best={best} />
          </div>
        </div>

        <div className="sb-strikeswrap">
          <MistakeLamps strikes={snap.strikes} />
        </div>

        <div className="sb-front">
          <Ticker line={snap.ticker} reduced={reduced} />
          <p className="sb-plate sb-rule">{SB_COPY.rule}</p>
          {showExitPlate ? (
            <button type="button" className="sb-plate sb-exit" data-chaos-safe="" onClick={exit}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M14.5 6 L8.5 12 L14.5 18" fill="none" stroke="#3B2618" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {SB_COPY.ticket.away}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
