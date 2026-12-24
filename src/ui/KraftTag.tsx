import type { CSSProperties, ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, type PressableProps, type WithPressable } from './Pressable';

/*
 * KraftTag: a kraft shipping tag with clipped corners, a brass eyelet and a twine loop, written in
 * Shantell 700 16 px (spec 4.5, 7.5). Playful actions: "Pull the rope", "Tiptoe past". Swings on hover
 * (+2, -2, +1, 0 deg around its rest angle over 700 ms, pivoting on the eyelet). No swing in reduced motion.
 */

export interface KraftTagOwnProps {
  /** Rest angle in degrees (spec: within 2 either way). Default -2. */
  rotation?: number;
  overlay?: ReactNode;
  labelOverlay?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type KraftTagProps = WithPressable<KraftTagOwnProps>;

const TWINE = 'M37 12.4 C 30 9.4, 19.4 6.6, 11 7.4 C 5.6 7.9, 3.4 10.4, 3.6 12.8 C 3.8 15.3, 6.6 17.4, 11.6 17.5 C 19.6 17.7, 29.8 15.6, 37 13.8';

export function KraftTag(props: KraftTagProps) {
  const { rotation = -2, overlay, labelOverlay, children, className, style, ...rest } = props;
  return (
    <Pressable
      {...(rest as PressableProps)}
      className={cx('np-tag', className)}
      style={{ '--tag-rot': `${rotation}deg`, ...style } as CSSProperties}
    >
      <span className="np-tag__body">
        <span className="np-tag__shadow" aria-hidden="true" />
        <span className="np-tag__card" aria-hidden="true" />
        <svg className="np-tag__eyelet" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <circle cx="6" cy="6" r="5" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.3" />
          <path d="M2.7 4.6 A3.9 3.9 0 0 1 4.9 2.4" fill="none" stroke="#DDBA72" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="6" cy="6" r="2.1" fill="#3B2618" />
        </svg>
        <svg className="np-tag__twine" viewBox="0 0 40 26" aria-hidden="true" focusable="false">
          <path d={TWINE} fill="none" stroke="#2B1B12" strokeWidth="3.4" strokeLinecap="round" />
          <path d={TWINE} fill="none" stroke="#C29A6B" strokeWidth="1.8" strokeLinecap="round" />
          <path d={TWINE} fill="none" stroke="#3B2618" strokeWidth="0.8" strokeDasharray="2.4 1.8" strokeLinecap="round" />
        </svg>
        <span className="np-tag__text">
          <span className="np-labelbox">
            {children}
            {labelOverlay}
          </span>
        </span>
      </span>
      {overlay != null ? <span className="np-overlay">{overlay}</span> : null}
    </Pressable>
  );
}
