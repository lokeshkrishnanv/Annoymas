import type { CSSProperties, ReactNode } from 'react';
import { cx } from './frame';

/*
 * Rubber stamp impression (spec 4.4): Postbox Red, mix-blend-mode multiply (light paper only),
 * a 5 px solid border plus a 2 px outline offset 3 px, rotated -8 to -16 deg, Ultra uppercase, --mask-stamp.
 * HTML, so it sizes itself around any text. The slam entrance is optional (W2 adds sound and ink specks).
 */

export type StampInk = 'red' | 'cocoa' | 'spruce' | 'burgundy';
export type StampSize = 's' | 'm' | 'l' | 'xl';

export interface RubberStampProps {
  /** Stamp words. Use \n for a second line. Ignored when children are given. */
  text?: string;
  children?: ReactNode;
  colour?: StampInk;
  /** Degrees. Default -12 (impressions sit at -8 to -16). */
  rotate?: number;
  /** s 18 px, m 24 px, l shout-l, xl shout-xl, or a px number. Default m. */
  size?: StampSize | number;
  /** On a dark ground multiply would swallow the ink: plain blending instead. */
  onDark?: boolean;
  /** Play the slam entrance on mount (scale 1.6 to 1 with a one-frame squash, 300 ms). Reduced motion: a 150 ms fade. */
  slam?: boolean;
  /** Fires when the slam lands (wire the thunk here). */
  onSlam?: () => void;
  /** Accessible text when the stamp carries meaning on its own (otherwise it reads as its text). */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const SIZES: Record<StampSize, string> = {
  s: '18px',
  m: '24px',
  l: 'var(--text-shout-l)',
  xl: 'var(--text-shout-xl)',
};

export function RubberStamp({
  text,
  children,
  colour = 'red',
  rotate = -12,
  size = 'm',
  onDark = false,
  slam = false,
  onSlam,
  title,
  className,
  style,
}: RubberStampProps) {
  const lines = children ? null : (text ?? '').split('\n');
  const vars = {
    '--np-stamp-rot': `${rotate}deg`,
    fontSize: typeof size === 'number' ? `${size}px` : SIZES[size],
    ...style,
  } as CSSProperties;
  return (
    <span
      className={cx('np-stamp', `np-stamp--${colour}`, onDark && 'np-stamp--on-dark', slam && 'np-stamp--slam', className)}
      style={vars}
      role={title ? 'img' : undefined}
      aria-label={title}
      data-np-prop="rubber-stamp"
      onAnimationEnd={slam && onSlam ? (e) => e.target === e.currentTarget && onSlam() : undefined}
    >
      <span className="np-stamp__inner" aria-hidden={title ? true : undefined}>
        {children ??
          lines?.map((l, i) => (
            <span key={i} className="np-stamp__line">
              {l}
            </span>
          ))}
      </span>
    </span>
  );
}
