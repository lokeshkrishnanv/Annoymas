import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { PRESS_COPY } from '../overlays/copy';
import { KeyButton, cx } from '../overlays/kit';
import { displayPercent, useFirstPaintedHang, useHangClock, useTypewriter } from './hooks';
import { InkStrip } from './InkStrip';
import { Stopwatch } from './Stopwatch';
import type { LoaderPhase, SoundCue } from './types';

export interface PressStripProps {
  /** Whole-number percent from progress(). Shown as exactly "99%" for the whole hang. */
  value: number;
  phase: LoaderPhase;
  /** The button's truthful action, used as the progressbar's accessible name (e.g. 'Send the letter'). */
  ariaLabel: string;
  /** Printed in snow inside the ink. Default 'WORKING...' (spec L08). */
  label?: string;
  /** Typed status line under the strip (the engine rotates hang lines every 2.4 s). */
  status?: string;
  /** Milliseconds at 99%. The stopwatch chip shows during the hang and stays frozen on complete. */
  hangElapsedMs?: number;
  /** Shows the Cancel key under the strip (inline and button loaders; form data is kept). */
  onCancel?: () => void;
  cancelLabel?: string;
  /** Width of the button the strip replaces. Default: fills its container (min 240 px). */
  width?: number | string;
  /** Sound cues: 'clack' when a status line starts typing. */
  onSound?: SoundCue;
  /** Fired on the first animation frame after "99%" is painted (start the hang clock here, CRITIC #31). */
  onHangPainted?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * B08 fake loading (spec 7.5, 7.10 variant 3): the button becomes a mini press strip that inks to 99%,
 * holds 99% with a red jam tab and a typed status, and offers a Cancel key. aria-busy while running.
 */
export function PressStrip({
  value,
  phase,
  ariaLabel,
  label = PRESS_COPY.stripLabel,
  status = '',
  hangElapsedMs,
  onCancel,
  cancelLabel = PRESS_COPY.stripCancel,
  width,
  onSound,
  onHangPainted,
  className,
  style,
}: PressStripProps) {
  const reduced = useReducedMotionPref();
  const pct = displayPercent(phase, value);
  const clock = useHangClock(phase, hangElapsedMs ?? 0);
  const typed = useTypewriter(status, reduced);
  const twitch = useHangTwitch(phase, clock, reduced);
  const smudge = useBackslideSmudge(phase, pct);
  useFirstPaintedHang(phase, onHangPainted);

  const soundRef = useRef(onSound);
  useEffect(() => {
    soundRef.current = onSound;
  });
  useEffect(() => {
    if (status) soundRef.current?.('clack');
  }, [status]);

  const running = phase !== 'complete';
  const showChip = hangElapsedMs != null && (phase === 'hang' || phase === 'complete');
  const valueText = phase === 'hang' ? `99 percent. ${status}` : `${pct} percent`;

  return (
    <div
      className={cx('ld-pstrip', `ld-pstrip--${phase}`, className)}
      style={{ ...style, width: width ?? style?.width }}
      aria-busy={running}
      data-loader="button"
    >
      <div className="ld-pstrip__row" role="progressbar" aria-label={ariaLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={valueText}>
        <InkStrip percent={pct} label={label} jam={phase === 'hang'} twitch={twitch} snap={phase === 'backslide'} smudgeAt={smudge} size="button" />
        <span className="ld-pstrip__pct tabular" aria-hidden="true">
          {pct}%
        </span>
      </div>
      <div className="ld-pstrip__foot">
        <span className={cx('ld-pstrip__status', phase === 'backslide' && 'ld-pstrip__status--oops')} aria-hidden="true">
          {typed}
          <span className="ld-caret" />
        </span>
        <span className="ld-pstrip__tools">
          {showChip ? <Stopwatch elapsedMs={clock} /> : null}
          {onCancel && running ? (
            <KeyButton size="sm" onClick={onCancel} ariaLabel={`${cancelLabel}: ${ariaLabel}`}>
              {cancelLabel}
            </KeyButton>
          ) : null}
        </span>
      </div>
    </div>
  );
}

/** True for one short beat when the hang clock passes +5 s (spec 7.10: the bar twitches 1 px). */
export function useHangTwitch(phase: LoaderPhase, clockMs: number, reduced: boolean): boolean {
  const [on, setOn] = useState(false);
  const fired = useRef(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (phase === 'climb') fired.current = false;
    if (phase !== 'hang' || reduced || fired.current || clockMs < 5000) return;
    fired.current = true;
    setOn(true);
    timer.current = window.setTimeout(() => setOn(false), 340);
  }, [phase, clockMs, reduced]);
  return on;
}

/** Remembers the highest percent reached before a backslide so the strip can draw the smudge. */
export function useBackslideSmudge(phase: LoaderPhase, pct: number): number | null {
  const [peak, setPeak] = useState(0);
  if (phase === 'climb') {
    if (pct <= 2 && peak !== pct) setPeak(pct);
    else if (pct > peak) setPeak(pct);
  }
  return phase === 'backslide' && peak > pct ? peak : null;
}
