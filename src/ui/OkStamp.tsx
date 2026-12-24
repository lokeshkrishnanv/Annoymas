import type { CSSProperties } from 'react';
import { cx } from './cx';

/*
 * OkStamp: the small spruce "OK" rubber stamp at -6deg that marks an accepted field (spec 7.9).
 * Ultra caps, double border, ink-starved mask, multiply on light paper. Slams in on mount (140 ms).
 */

export interface OkStampProps {
  /** Default "OK". */
  label?: string;
  /** Slam in on mount. Default true. Reduced motion: no slam. */
  stamp?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function OkStamp({ label = 'OK', stamp = true, className, style }: OkStampProps) {
  return (
    <span className={cx('np-ok', className)} data-stamp={stamp ? 'true' : undefined} style={style}>
      {label}
    </span>
  );
}
