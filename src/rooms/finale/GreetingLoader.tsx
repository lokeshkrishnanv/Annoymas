import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../art/Icon';
import { FINALE_COPY } from '../../data/copy/finale';

/*
 * L09 "Preparing your Christmas greeting" (spec 8.9, 7.10, 10.12, critic #31 and A.1).
 * A proof slip lying on the table: the press strip inks red, the percent prints in Ultra, a typed
 * status line rotates. Fully driven by props: the wiring feeds `state` from progress(). The view
 * prints exactly the number it is given, so during the hang it prints only 99%.
 * onPainted99 fires once, in an animation frame after the first commit that shows 99.
 */

export type GreetingLoaderPhase = 'climb' | 'backslide' | 'hang' | 'done';

export interface GreetingLoaderState {
  /** Whole percent, 0 to 100. Climb values stay at or below 98; the hang shows exactly 99. */
  value: number;
  phase: GreetingLoaderPhase;
  /** Current status line (climb lines, hang lines, or the done line). */
  line: string;
}

export interface GreetingLoaderProps {
  state: GreetingLoaderState;
  onCancel: () => void;
  onPainted99?: () => void;
}

function useHangStopwatch(active: boolean): number {
  const [ms, setMs] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!active) {
      setMs(0);
      return;
    }
    start.current = performance.now();
    const id = window.setInterval(() => setMs(performance.now() - start.current), 100);
    return () => window.clearInterval(id);
  }, [active]);
  return ms;
}

export function GreetingLoader({ state, onCancel, onPainted99 }: GreetingLoaderProps) {
  const value = Math.max(0, Math.min(100, Math.round(state.value)));
  const hang = state.phase === 'hang';
  const ms = useHangStopwatch(hang);
  const painted = useRef(false);
  const cb = useRef(onPainted99);
  useEffect(() => {
    cb.current = onPainted99;
  });
  useEffect(() => {
    if (value !== 99 || painted.current) return;
    painted.current = true;
    const id = requestAnimationFrame(() => cb.current?.());
    return () => cancelAnimationFrame(id);
  }, [value]);
  const secs = (ms / 1000).toFixed(1).padStart(4, '0');
  return (
    <div
      className="rcf-gl"
      data-phase={state.phase}
      role="progressbar"
      aria-label={FINALE_COPY.loader.title}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value}%. ${state.line}`}
      aria-busy={state.phase !== 'done'}
    >
      <p className="rcf-gl__title">{FINALE_COPY.loader.title}</p>
      <div className="rcf-gl__row">
        <div className="rcf-gl__strip" aria-hidden="true">
          <span className="rcf-gl__task">PRINTING ONE (1) GREETING</span>
          {/* the inked part: snow type printed inside the cocoa ink, revealed as the ink advances */}
          <span className="rcf-gl__ink" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>
            <span className="rcf-gl__task">PRINTING ONE (1) GREETING</span>
          </span>
          {hang ? <span className="rcf-gl__jam" /> : null}
        </div>
        <span className="rcf-gl__pct tabular" aria-hidden="true">
          {value}%
        </span>
      </div>
      <div className="rcf-gl__foot">
        <p className="rcf-gl__line" aria-hidden="true">
          {state.line}
        </p>
        {hang ? (
          <span className="rcf-gl__watch" aria-hidden="true">
            <Icon name="stopwatch" size={16} />
            {FINALE_COPY.loader.stopwatch(secs)}
          </span>
        ) : null}
      </div>
      <button type="button" className="rcf-key" onClick={onCancel} data-chaos-safe="">
        {FINALE_COPY.loader.cancel}
      </button>
    </div>
  );
}
