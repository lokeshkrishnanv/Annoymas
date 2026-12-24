import { useEffect, useRef, type CSSProperties } from 'react';
import { animate } from 'animejs';
import { useReducedMotionPref } from '../core/motion';
import { PRESS_COPY } from '../overlays/copy';
import { KeyButton, Thumbtack, cx } from '../overlays/kit';
import { useSvgId } from '../art/svgId';
import { displayPercent, useFirstPaintedHang, useHangClock, useTypewriter } from './hooks';
import { InkStrip } from './InkStrip';
import { PlatenPress, usePlatenPress } from '../art/props/PlatenPress';
import { useBackslideSmudge, useHangTwitch } from './PressStrip';
import { Stopwatch } from './Stopwatch';
import type { PressRoomView, SoundCue } from './types';

export interface PressRoomProps {
  /** Everything the engine's progress() shows. The Press Room is driven entirely by this plus onCancel. */
  view: PressRoomView;
  /** "Cancel and stay on {prevLabel}" (visible from 0 s). The engine adds the destination to cleanNext. */
  onCancel: () => void;
  /** Sound cues: 'clunk' x3 at hang +6 s, 'clack' per new status line, 'rustle' when the sheet ejects. */
  onSound?: SoundCue;
  /** Fired once when the printed sheet has left the press (about 900 ms into the complete phase). */
  onSheetOut?: () => void;
  /** Fired on the first animation frame after "99%" is painted (start the hang clock here, CRITIC #31). */
  onHangPainted?: () => void;
  /** Bind Escape to onCancel here. Default false: the overlay layer owns Escape in the app. */
  bindEscape?: boolean;
  /** Move focus to the Cancel key on mount. Default true. */
  autoFocus?: boolean;
  className?: string;
  style?: CSSProperties;
}

const THUMP_AT_MS = 6000;

/**
 * The Press Room (spec 7.10 variant 1): a full-screen ivory page at z 70 where the platen press prints the
 * destination. Climbs to 99, holds exactly "99%" with Tinsel's legs kicking out of the jammed press, thumps
 * three times at hang +6 s, then ejects the printed sheet upward. The dock (z 90) stays above it.
 */
export function PressRoom({ view, onCancel, onSound, onSheetOut, onHangPainted, bindEscape = false, autoFocus = true, className, style }: PressRoomProps) {
  const reduced = useReducedMotionPref();
  const { title, value, phase, line, hangElapsedMs, prevLabel } = view;
  const pct = displayPercent(phase, value);
  const clock = useHangClock(phase, hangElapsedMs);
  const typed = useTypewriter(line, reduced);
  const twitch = useHangTwitch(phase, clock, reduced);
  const smudge = useBackslideSmudge(phase, pct);
  const press = usePlatenPress();
  useFirstPaintedHang(phase, onHangPainted);
  useThumps(phase, clock, press.thump);
  const stripLabel = view.stripLabel ?? defaultStripLabel(title);
  const titleId = useSvgId('ld-room-title');
  const lineId = useSvgId('ld-room-line');
  const cancelRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const soundRef = useRef(onSound);
  const sheetOutRef = useRef(onSheetOut);
  const cancelCb = useRef(onCancel);
  useEffect(() => {
    soundRef.current = onSound;
    sheetOutRef.current = onSheetOut;
    cancelCb.current = onCancel;
  });

  useEffect(() => {
    if (line) soundRef.current?.('clack');
  }, [line]);

  useEffect(() => {
    if (autoFocus) cancelRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    if (!bindEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelCb.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bindEscape]);

  // The printed sheet ejects upward on completion.
  useEffect(() => {
    if (phase !== 'complete') return;
    const el = sheetRef.current;
    if (!el) return;
    soundRef.current?.('rustle');
    if (reduced) {
      const a = animate(el, { opacity: [0, 1], y: ['-70%', '-70%'], duration: 150, ease: 'linear', onComplete: () => sheetOutRef.current?.() });
      return () => {
        a.cancel();
      };
    }
    const a = animate(el, {
      y: ['10%', '-78%', '-520%'],
      rotate: [0, -2, -9],
      opacity: [1, 1, 1],
      duration: 900,
      ease: 'inOutQuad',
      onComplete: () => sheetOutRef.current?.(),
    });
    return () => {
      a.cancel();
    };
  }, [phase, reduced]);

  const pressState = phase === 'hang' ? 'jammed' : phase === 'complete' ? 'idle' : 'running';
  const valueText =
    phase === 'hang' ? `99 percent. ${line}` : phase === 'complete' ? `${pct} percent. ${line}` : `${pct} percent`;

  return (
    <div
      className={cx('ld-room', `ld-room--${phase}`, className)}
      style={style}
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={lineId}
      aria-busy={phase !== 'complete'}
      data-loader="page"
      data-phase={phase}
    >
      <div className="ld-room__frame" aria-hidden="true" />
      <header className="ld-room__head" aria-hidden="true">
        <span className="ld-room__room">{PRESS_COPY.room}</span>
        <span className="ld-room__imprint">{PRESS_COPY.imprint}</span>
      </header>

      <div className="ld-room__body">
        <div className="ld-room__stage">
          <div className="ld-room__sheet" ref={sheetRef} aria-hidden="true">
            <span className="ld-room__sheet-num">{view.numeral ?? '§'}</span>
            <span className="ld-room__sheet-title">{stripLabel.toLowerCase()}</span>
            <span className="ld-room__sheet-rules" />
          </div>
          <PlatenPress ref={press.ref} state={pressState} size={220} className="ld-room__press" onThump={() => soundRef.current?.('clunk')} />
        </div>
        <p className="ld-room__fig" aria-hidden="true">
          {PRESS_COPY.figure[phase]}
        </p>

        <h2 className="ld-room__title" id={titleId}>
          {title}
        </h2>

        <div
          className="ld-room__meter"
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={valueText}
        >
          <InkStrip percent={pct} label={stripLabel} jam={phase === 'hang'} twitch={twitch} snap={phase === 'backslide'} smudgeAt={smudge} size="room" />
        </div>

        <div className="ld-room__readout">
          <p className={cx('ld-room__line', phase === 'backslide' && 'ld-room__line--oops')} id={lineId}>
            <span className="ld-sr">{line}</span>
            <span aria-hidden="true">
              {typed}
              <span className="ld-caret" />
            </span>
          </p>
          <span className="ld-room__pct tabular" aria-hidden="true">
            {pct}%
          </span>
        </div>

        <div className="ld-room__tools">
          <span className="ld-room__chip">{phase === 'hang' || phase === 'complete' ? <Stopwatch elapsedMs={clock} /> : null}</span>
          <KeyButton buttonRef={cancelRef} onClick={onCancel} className="ld-room__cancel" attrs={{ 'data-loader-cancel': '' }}>
            {PRESS_COPY.cancel(prevLabel)}
          </KeyButton>
        </div>
      </div>

      <aside className="ld-room__docket" aria-hidden="true">
        <Thumbtack className="ld-room__docket-tack" />
        <span className="ld-room__docket-head">
          {PRESS_COPY.docket.head} <span>{PRESS_COPY.docket.no}</span>
        </span>
        <dl>
          <dt>{PRESS_COPY.docket.job}</dt>
          <dd>{stripLabel}</dd>
          <dt>{PRESS_COPY.docket.stock}</dt>
          <dd>{PRESS_COPY.docket.stockValue}</dd>
          <dt>{PRESS_COPY.docket.ink}</dt>
          <dd>{PRESS_COPY.docket.inkValue}</dd>
          <dt>{PRESS_COPY.docket.pressman}</dt>
          <dd>{PRESS_COPY.docket.pressmanValue}</dd>
          <dt>{PRESS_COPY.docket.status}</dt>
          <dd className={cx(phase === 'hang' && 'ld-room__docket-red')}>{PRESS_COPY.docket.statusValue[phase]}</dd>
        </dl>
      </aside>

      <footer className="ld-room__folio" aria-hidden="true">
        p. 99
      </footer>
    </div>
  );
}

function defaultStripLabel(title: string): string {
  return title.replace(/^loading\s+/i, '').toUpperCase();
}

/** Three thumps from inside the jammed press at hang +6 s (spec 7.10): PlatenPress jolts itself and calls onThump. */
function useThumps(phase: PressRoomView['phase'], clockMs: number, thump: (times?: number) => void) {
  const fired = useRef(false);
  useEffect(() => {
    if (phase === 'climb') fired.current = false;
    if (phase !== 'hang' || fired.current || clockMs < THUMP_AT_MS) return;
    fired.current = true;
    thump(3);
  }, [phase, clockMs, thump]);
}
