import type { CSSProperties, ReactNode } from 'react';
import { cx } from './frame';

/*
 * The enamel hazard band (spec 7.15 "Dramatic warning", 4.5 hazard stripes): snow enamel with an np-hazard
 * stripe border, a brass rim, Ultra 22 px cocoa lettering. HTML, so it stretches to any width.
 * The stripes are the SVG pattern np-hazard (never a CSS gradient). W2 slides it in under the running head.
 */

export interface HazardBandProps {
  children: ReactNode;
  /** Stripe border width in px. Default 10. */
  stripe?: number;
  /** Compact lettering (18 px) for 390 px screens. */
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Defaults to role="status" so the warning is announced politely. Pass null for none. */
  role?: string | null;
}

export function HazardBand({ children, stripe = 10, compact = false, className, style, role = 'status' }: HazardBandProps) {
  return (
    <div
      className={cx('np-hazard-band', compact && 'np-hazard-band--compact', className)}
      style={{ '--np-hazard-w': `${stripe}px`, ...style } as CSSProperties}
      role={role ?? undefined}
      data-np-prop="hazard-band"
    >
      <svg className="np-hazard-band__stripes" aria-hidden="true" focusable="false">
        <rect width="100%" height="100%" fill="url(#np-hazard)" />
      </svg>
      <div className="np-hazard-band__face">{children}</div>
    </div>
  );
}
