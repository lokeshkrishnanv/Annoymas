import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { cx } from './cx';

/*
 * Odometer: snow number wheels with cocoa Franklin 700 tabular digits (spec 7.7: dock wheels 18 by 24,
 * 1.5 px cocoa borders, 16 px). Each wheel rolls to its new digit the short way in the direction the value
 * moved (up rolls forward through 9 to 0, down rolls back), with a small brass overshoot. Values are
 * clamped to 0 .. 10^digits - 1. Reduced motion: the digits change in place.
 */

export interface OdometerProps {
  value: number;
  /** Number of wheels (leading zeros). Default: as many as the value needs. */
  digits?: number;
  /** Wheel height in px; width is 3/4 of it, digits 2/3. Default 24. */
  size?: number;
  /** brass: a brass bezel around the wheels (Hall of Records). Default none. */
  frame?: 'none' | 'brass';
  /** Accessible text. Default the number itself. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const DIGITS = Array.from({ length: 30 }, (_, i) => i % 10);

function Wheel({ digit, dir, reduced }: { digit: number; dir: 1 | -1; reduced: boolean }) {
  const strip = useRef<HTMLSpanElement>(null);
  const pos = useRef(10 + digit);
  const [initial] = useState(() => ({ '--pos': 10 + digit }) as CSSProperties);

  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return undefined;
    const settle = () => {
      const home = 10 + (((pos.current % 10) + 10) % 10);
      if (pos.current === home) return;
      el.dataset.roll = 'false';
      el.style.setProperty('--pos', String(home));
      pos.current = home;
      void el.offsetHeight;
    };
    const cur = ((pos.current % 10) + 10) % 10;
    if (cur === digit) return undefined;
    if (reduced) {
      el.dataset.roll = 'false';
      pos.current = 10 + digit;
      el.style.setProperty('--pos', String(pos.current));
      return undefined;
    }
    if (pos.current < 10 || pos.current > 19) settle();
    let target = 10 + digit;
    if (dir > 0 && digit < cur) target += 10;
    if (dir < 0 && digit > cur) target -= 10;
    el.dataset.roll = 'true';
    el.style.setProperty('--pos', String(target));
    pos.current = target;
    const onEnd = (e: TransitionEvent) => {
      if (e.target === el) settle();
    };
    el.addEventListener('transitionend', onEnd);
    const fallback = window.setTimeout(settle, 700);
    return () => {
      el.removeEventListener('transitionend', onEnd);
      window.clearTimeout(fallback);
    };
  }, [digit, dir, reduced]);

  return (
    <span className="np-odo__wheel">
      <span ref={strip} className="np-odo__strip" style={initial}>
        {DIGITS.map((d, i) => (
          <span key={i} className="np-odo__digit">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export function Odometer({ value, digits, size = 24, frame = 'none', label, className, style }: OdometerProps) {
  const reduced = useReducedMotionPref();
  const raw = Number.isFinite(value) ? Math.round(value) : 0;
  const n = Math.max(1, Math.min(12, digits ?? String(Math.max(0, raw)).length));
  const v = Math.min(10 ** n - 1, Math.max(0, raw));
  const [track, setTrack] = useState<{ v: number; dir: 1 | -1 }>({ v, dir: 1 });
  if (track.v !== v) setTrack({ v, dir: v > track.v ? 1 : -1 });
  const str = String(v).padStart(n, '0');
  return (
    <span
      className={cx('np-odo', className)}
      data-frame={frame}
      style={{ '--odo-h': `${size}px`, ...style } as CSSProperties}
    >
      <span className="np-sr">{label ?? String(v)}</span>
      <span aria-hidden="true" style={{ display: 'contents' }}>
        {Array.from(str).map((ch, i) => (
          <Wheel key={n - i} digit={Number(ch)} dir={track.dir} reduced={reduced} />
        ))}
      </span>
    </span>
  );
}
