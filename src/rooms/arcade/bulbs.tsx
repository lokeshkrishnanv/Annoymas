import { useEffect, useState, type CSSProperties, type RefObject } from 'react';

/*
 * Marquee bulbs (spec 8.3 Header, 9.3 Marquee chase): Brass Highlight glass with stepped glow rings,
 * Brass Shadow when unlit, chasing at 6 fps in steps(1) (pure CSS loop in arcade.css).
 * Loops pause off-screen and while the tab is hidden; reduced motion leaves them steady on.
 */

export type BulbState = 'chase' | 'on' | 'off' | 'burnt' | 'letter';

export interface BulbProps {
  /** Chase phase 0..2 (bulb index modulo 3). */
  phase?: number;
  state?: BulbState;
  /** A single character painted on the glass (OUT OF ORDER). */
  letter?: string;
  /** Just burnt out: plays a one-shot pop. */
  popping?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Bulb({ phase = 0, state = 'chase', letter, popping, className, style }: BulbProps) {
  return (
    <span
      className={`arc-bulb${className ? ` ${className}` : ''}`}
      data-state={state}
      data-popping={popping ? '' : undefined}
      style={{ '--ph': String(phase % 3), ...style } as CSSProperties}
      aria-hidden="true"
    >
      <span className="arc-bulb__glass">
        {state === 'letter' && letter ? <span className="arc-bulb__letter">{letter}</span> : null}
        {state === 'burnt' ? (
          <svg className="arc-bulb__dead" viewBox="0 0 10 10">
            <path d="M2.4 6.6 L3.8 4.2 L5 6 L6.2 3.8 L7.6 6.2" fill="none" stroke="#7C5A24" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6.8 1.6 L5.6 3 L6.6 3.6" fill="none" stroke="#2B1B12" strokeWidth=".8" strokeLinecap="round" />
          </svg>
        ) : null}
      </span>
    </span>
  );
}

/** Indices that burn out, in order, one per rage level entered (spec 8.3 Rage wear). Stable on purpose. */
export const BURN_ORDER_18 = [4, 12, 1, 15, 8];

/**
 * Sets data-loops="paused" on the element while it is off-screen or the tab is hidden.
 * CSS keys animation-play-state off it.
 */
export function useLoopPause(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(true);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) setVisible(e.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return !visible || hidden ? 'paused' : 'running';
}
