import { useEffect, type AnimationEvent, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { cx } from './cx';
import { useLatest } from './useLatest';

/*
 * HandReveal: handwriting written on with a left-to-right clip-path wipe in steps(8), 500 ms (spec 9.3).
 * play false keeps it unwritten; change the key to write it again. Reduced motion: instant.
 */

export interface HandRevealProps {
  children: ReactNode;
  /** Default true. */
  play?: boolean;
  /** Default 500. */
  duration?: number;
  delay?: number;
  /** Default 8. */
  steps?: number;
  onDone?: () => void;
  as?: 'span' | 'p' | 'div';
  className?: string;
  style?: CSSProperties;
}

export function HandReveal({ children, play = true, duration = 500, delay = 0, steps = 8, onDone, as = 'span', className, style }: HandRevealProps) {
  const reduced = useReducedMotionPref();
  const done = useLatest(onDone);

  useEffect(() => {
    if (play && reduced) done.current?.();
  }, [play, reduced, done]);

  const onEnd = (e: AnimationEvent<HTMLElement>) => {
    if (e.target === e.currentTarget && e.animationName === 'np-hand-wipe') done.current?.();
  };

  const Tag = as;
  return (
    <Tag
      className={cx('np-hand-reveal', className)}
      data-play={play ? 'true' : 'false'}
      style={{ '--hr-dur': `${duration}ms`, '--hr-delay': `${delay}ms`, '--hr-steps': steps, ...style } as CSSProperties}
      onAnimationEnd={onEnd}
    >
      {children}
    </Tag>
  );
}
