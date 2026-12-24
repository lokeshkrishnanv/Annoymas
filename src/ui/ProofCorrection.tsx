import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { cx } from './cx';
import { useLatest } from './useLatest';

/*
 * ProofCorrection: Tinsel's proofreader marks over a printed label (spec 3.5, 7.4, 10.9 B02).
 * A 2.5 px strike line at -4deg crosses the label, a caret pops in, and the new words are written above
 * in red-pencil Shantell 700 with a steps(8) wipe. When show turns false the marks are rubbed out
 * (300 ms fade with a 2 px jitter). Reduced motion: everything is instant.
 *
 * Overlay mode (default): an absolutely positioned layer filling its positioned host. Put it inside the
 * host's label box (every button family has labelOverlay for this; elsewhere use a relative inline-block).
 * Inline mode: renders `from` itself as the printed words, for standalone use ("+10" struck, "+10 (barely)").
 * Decorative only (aria-hidden): the real label and accessible name never change.
 */

export type ProofTone = 'light' | 'dark' | 'burgundy';

export interface ProofCorrectionProps {
  /** The printed words being struck. Rendered only in inline mode; also exposed as data-from. */
  from: string;
  /** The correction written above. Changing it while shown rewrites it (the strike stays). */
  to: ReactNode;
  show: boolean;
  /** Ground above the label: light writes in Postbox Red, dark writes in Pencil #E07A68. Default light. */
  tone?: ProofTone;
  /** Render `from` as the struck text instead of overlaying a host. */
  inline?: boolean;
  /** Where the caret and the correction sit along the label. Default start (22% in). */
  align?: 'start' | 'centre';
  /** Correction size in px (Shantell, 16 px minimum). Default 16. */
  size?: number;
  /** After the strike, caret and handwriting have finished (about 730 ms; at once in reduced motion). */
  onWritten?: () => void;
  /** After the rub-out finishes and the marks are gone. */
  onErased?: () => void;
  className?: string;
  style?: CSSProperties;
}

type Phase = 'off' | 'in' | 'out';

const WRITE_MS = 730;
const ERASE_MS = 300;

export function ProofCorrection({
  from,
  to,
  show,
  tone = 'light',
  inline = false,
  align = 'start',
  size,
  onWritten,
  onErased,
  className,
  style,
}: ProofCorrectionProps) {
  const reduced = useReducedMotionPref();
  const [phase, setPhase] = useState<Phase>(() => (show ? 'in' : 'off'));
  const cbs = useLatest({ onWritten, onErased });

  useEffect(() => {
    setPhase((p) => (show ? 'in' : p === 'off' ? 'off' : 'out'));
  }, [show]);

  useEffect(() => {
    if (phase === 'in') {
      const t = window.setTimeout(() => cbs.current.onWritten?.(), reduced ? 0 : WRITE_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === 'out') {
      const t = window.setTimeout(() => {
        setPhase('off');
        cbs.current.onErased?.();
      }, reduced ? 0 : ERASE_MS + 30);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, reduced, cbs]);

  const vars = size ? ({ '--proof-size': `${Math.max(16, size)}px`, ...style } as CSSProperties) : style;
  const layer =
    phase === 'off' ? null : (
      <span
        className={cx('np-proof', className)}
        data-phase={phase}
        data-tone={tone}
        data-align={align}
        data-from={from}
        style={vars}
        aria-hidden="true"
      >
        <span className="np-proof__strike" />
        <svg className="np-proof__caret" viewBox="0 0 14 10" focusable="false">
          <path d="M1.6 9 L7 1.6 L12.4 9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span key={typeof to === 'string' ? to : undefined} className="np-proof__to">
          {to}
        </span>
      </span>
    );

  if (inline) {
    return (
      <span className="np-proof-host">
        {from}
        {layer}
      </span>
    );
  }
  return layer;
}
