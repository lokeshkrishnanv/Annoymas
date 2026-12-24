import type { CSSProperties } from 'react';
import { Icon } from '../art/Icon';
import { PRESS_COPY } from '../overlays/copy';
import { cx } from '../overlays/kit';
import { formatStopwatch } from './hooks';

export interface StopwatchProps {
  /** Milliseconds spent at 99%. Shown in 0.1 s steps: "TIME AT 99%: 07.3 S". */
  elapsedMs: number;
  /** Slap-on entrance when it first appears (off under reduced motion via CSS). Default true. */
  entrance?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * The stopwatch chip (spec 7.10): a kraft docket label with a brass eyelet, the stopwatch icon and the time at 99%.
 * role="timer" is not announced on every tick; the loader's progressbar carries the state.
 */
export function Stopwatch({ elapsedMs, entrance = true, className, style }: StopwatchProps) {
  const s = formatStopwatch(elapsedMs);
  return (
    <span className={cx('ld-chip', entrance && 'ld-chip--in', className)} style={style} role="timer" aria-label={`Time at 99 percent: ${s} seconds`}>
      <span className="ld-chip__shadow" aria-hidden="true" />
      <span className="ld-chip__face" aria-hidden="true">
        <span className="ld-chip__eyelet" />
        <Icon name="stopwatch" size={18} className="ld-chip__icon" />
        <span className="ld-chip__text">{PRESS_COPY.stopwatch(s)}</span>
      </span>
    </span>
  );
}
