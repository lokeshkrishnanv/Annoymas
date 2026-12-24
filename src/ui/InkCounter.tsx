import type { CSSProperties } from 'react';
import { useSvgId } from '../art/svgId';
import { cx } from './cx';

/*
 * InkCounter: a glass ink bottle whose ink falls as the letter fills, beside "142 of 220" in Special Elite
 * 13 px (spec 7.9). Give it an id and point the textarea's aria-describedby at it. Not a live region.
 * text overrides the printed count without touching the bottle (the Wishes entry script lies with
 * "2,200 of 220" for a second).
 */

export interface InkCounterProps {
  /** Characters used. */
  value: number;
  max: number;
  /** Replaces the printed "142 of 220". */
  text?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

const GLASS =
  'M7.6 6.2 H14.4 V8.3 Q14.4 9.2 15.3 9.6 L18.5 11.1 Q20.6 12.1 20.6 14.6 V22.4 Q20.6 24.8 18.2 24.8 H3.8 Q1.4 24.8 1.4 22.4 V14.6 Q1.4 12.1 3.5 11.1 L6.7 9.6 Q7.6 9.2 7.6 8.3 Z';

const fmt = new Intl.NumberFormat('en-GB');

export function InkCounter({ value, max, text, id, className, style }: InkCounterProps) {
  const clipId = useSvgId('np-ink');
  const safeMax = Math.max(1, max);
  const left = Math.min(1, Math.max(0, 1 - value / safeMax));
  const over = value > max;
  return (
    <span id={id} className={cx('np-ink', className)} data-over={over ? 'true' : undefined} style={style}>
      <svg className="np-ink__bottle" width="22" height="26" viewBox="0 0 22 26" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId}>
            <path d={GLASS} />
          </clipPath>
        </defs>
        <rect x="7.2" y="1.2" width="7.6" height="5" rx="1" fill="#C29A6B" stroke="#2B1B12" strokeWidth="1.3" />
        <path d={GLASS} fill="#A8C8D6" fillOpacity="0.32" />
        <g clipPath={`url(#${clipId})`}>
          <rect className="np-ink__level" x="0" y="11.5" width="22" height="14" fill="#2B1B12" style={{ transform: `scaleY(${left.toFixed(3)})` }} />
        </g>
        <path d={GLASS} fill="none" stroke="#2B1B12" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M4.6 14.2 Q4.2 17.6 4.9 21.2" fill="none" stroke="#FBF6EA" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      </svg>
      <span className="np-ink__text">{text ?? `${fmt.format(Math.max(0, value))} of ${fmt.format(max)}`}</span>
    </span>
  );
}
