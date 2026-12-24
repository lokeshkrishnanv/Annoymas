import type { CSSProperties } from 'react';
import { cx } from './cx';

/*
 * Manicule: the printer's pointing hand (snow fill, 1.5 cocoa line). Used by the select, the nav's active
 * chapter, the folio Back sign and wrong-manicule trolls. Drawn pointing right in a 30 by 16 box; the
 * other directions rotate the drawing, not the layout box, so a down hand is 16 wide and 30 tall.
 */

export type ManiculeDirection = 'right' | 'left' | 'down' | 'up';

export interface ManiculeProps {
  direction?: ManiculeDirection;
  /** Length along the pointing axis in px. Default 30. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** When set the hand is announced (role img); otherwise it is decorative. */
  title?: string;
}

const HAND =
  'M6.2 4.3 C 8.2 3.1 10.4 2.7 12.6 3.2 L 14.6 3.8 L 27.3 3.8 C 28.7 3.8 29.3 4.7 29.3 5.65 C 29.3 6.6 28.7 7.5 27.3 7.5 L 17.6 7.5 C 18.9 7.6 19.4 8.4 19.3 9.2 C 19.2 10 18.6 10.6 17.5 10.7 C 18.5 10.9 18.8 11.7 18.6 12.4 C 18.4 13.1 17.7 13.5 16.8 13.5 L 9.6 13.4 C 8.1 13.3 6.9 12.9 6.2 12.2 Z';
const CUFF = 'M1 3.4 H6.2 V12.9 H1 Z';
const LINES = 'M2.8 3.6 V12.7 M4.5 3.6 V12.7 M13.8 7.5 H17.6 M13.4 10.7 H17.5 M9.6 6.6 C 11.2 5.8 12.8 5.6 14.6 5.9';

const TRANSFORM: Record<ManiculeDirection, string | undefined> = {
  right: undefined,
  left: 'translate(30 0) scale(-1 1)',
  down: 'translate(16 0) rotate(90)',
  up: 'translate(0 30) rotate(-90)',
};

export function Manicule({ direction = 'right', size = 30, className, style, title }: ManiculeProps) {
  const vertical = direction === 'down' || direction === 'up';
  // 1.5 px line at 30 px, thickening gently to 2.5 px at 120 px (in viewBox units).
  const px = Math.min(2.5, Math.max(1.5, 1.5 + (size - 30) / 90));
  const sw = (px * 30) / size;
  const w = vertical ? (size * 16) / 30 : size;
  const h = vertical ? size : (size * 16) / 30;
  return (
    <svg
      className={cx('np-manicule', className)}
      width={w}
      height={h}
      viewBox={vertical ? '0 0 16 30' : '0 0 30 16'}
      style={style}
      focusable="false"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title ? <title>{title}</title> : null}
      <g transform={TRANSFORM[direction]} stroke="#2B1B12" strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round">
        <path d={CUFF} fill="#FBF6EA" />
        <path d={HAND} fill="#FBF6EA" />
        <path d={LINES} fill="none" strokeWidth={sw * 0.72} />
      </g>
    </svg>
  );
}
