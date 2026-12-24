import type { CSSProperties } from 'react';
import { Control } from '../../../rooms/kit';
import type { HomeDestination, SignBoard } from '../../../data/copy/home';

/*
 * The signpost (spec 5.8, 8.1 HM3, 7.5 "Wooden sign: Home signpost"): a walnut post with a snow cap,
 * carrying wooden sign boards that are real navigation links (Control kind nav, variant sign, so the
 * ui-kit WoodSign draws them). Each board hangs at a small tilt on its nail. When the engine says so,
 * one board swings round on its nail to point at the moon for a second (decor: the destination never
 * changes, and reduced motion removes the swing).
 */

export interface SignpostProps {
  boards: readonly SignBoard[];
  /** The board currently swung round to point at the moon, or null. */
  swing?: HomeDestination | null;
  onNavigate: (to: HomeDestination) => void;
  onHover?: (to: HomeDestination) => void;
  className?: string;
  style?: CSSProperties;
}

const TILT = [-3, 2.5, -2];

export function Signpost({ boards, swing = null, onNavigate, onHover, className, style }: SignpostProps) {
  return (
    <div className={className ? `hm-sign ${className}` : 'hm-sign'} style={style}>
      <svg className="hm-sign__post" viewBox="0 0 40 250" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g transform="translate(1.3 1)">
          <rect x="12" y="20" width="16" height="226" fill="#5A3A28" />
          <rect x="23" y="20" width="5" height="226" fill="#3B2618" />
          <path d="M15 30 V240" stroke="#7A4E33" strokeWidth="2" />
        </g>
        <g fill="none" stroke="#2B1B12" strokeLinecap="round" strokeLinejoin="round">
          <rect x="12" y="20" width="16" height="226" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          <path d="M8 22 C8 8 32 8 32 22 Z" fill="#FBF6EA" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          <path d="M24 12 C28 14 30 17 31 21" stroke="#A8C8D6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {boards.map((b, i) => {
        const swung = swing === b.to;
        return (
          <div
            key={b.to}
            className={`hm-sign__slot hm-sign__slot--${b.arrow}${swung ? ' is-swung' : ''}`}
            style={{ '--tilt': `${TILT[i % TILT.length]}deg`, top: `${12 + i * 28}%` } as CSSProperties}
            onPointerEnter={onHover ? () => onHover(b.to) : undefined}
          >
            <span className="hm-sign__nail" aria-hidden="true" />
            <Control
              trollKey={`home:sign:${b.to}`}
              kind="nav"
              variant="sign"
              label={b.label}
              look={{ arrow: b.arrow, size: 'md' }}
              className="hm-sign__board"
              action={() => onNavigate(b.to)}
              attrs={{ 'data-to': b.to }}
            >
              {b.text}
            </Control>
          </div>
        );
      })}
    </div>
  );
}
