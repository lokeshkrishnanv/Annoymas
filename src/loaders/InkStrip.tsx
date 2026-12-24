import { cx } from '../overlays/kit';

export interface InkStripProps {
  /** Inked share of the bed, 0..100 (already clamped: exactly 99 for the whole hang). */
  percent: number;
  /** Type set in the forme: shows as a blind impression on bare paper and prints in snow where the ink has rolled. */
  label: string;
  /** Red hazard jam tab sticking out of the strip end (hang). */
  jam: boolean;
  /** Backslide: where the ink was before it slid back. Draws a fading smudge for 600 ms. */
  smudgeAt?: number | null;
  /** The 1 px twitch at hang +5 s (motion only). */
  twitch?: boolean;
  /** Jump without a tween (backslide, spec V07). */
  snap?: boolean;
  /** 'room' is the Press Room strip (34 px), 'button' the B08 strip (44 px). */
  size: 'room' | 'button';
  className?: string;
}

/**
 * The press strip: a bed of aged paper with a brass inking roller that lays cocoa ink across it.
 * Decorative (aria-hidden): the parent carries role="progressbar".
 */
export function InkStrip({ percent, label, jam, smudgeAt, twitch, snap, size, className }: InkStripProps) {
  const p = Math.max(0, Math.min(100, percent));
  const showSmudge = smudgeAt != null && smudgeAt > p;
  return (
    <div className={cx('ld-strip', `ld-strip--${size}`, twitch && 'ld-strip--twitch', snap && 'ld-strip--snap', jam && 'ld-strip--jam', className)} aria-hidden="true">
      {jam ? <JamTab /> : null}
      <div className="ld-strip__bed">
        <span className="ld-strip__text ld-strip__text--blind">{label}</span>
        {showSmudge ? <span key={smudgeAt} className="ld-strip__smudge" style={{ left: `${p}%`, width: `${smudgeAt - p}%` }} /> : null}
        <div className="ld-strip__ink" style={{ clipPath: `inset(0 ${(100 - p).toFixed(2)}% 0 0)` }}>
          <span className="ld-strip__text ld-strip__text--print">{label}</span>
        </div>
      </div>
      <div className="ld-strip__track" style={{ transform: `translateX(${(p - 100).toFixed(2)}%)` }}>
        <svg className="ld-strip__roller" viewBox="0 0 16 56" preserveAspectRatio="none">
          <rect x="1.5" y="1.5" width="13" height="53" rx="5" fill="#B98A3E" stroke="#2B1B12" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <rect x="4" y="5" width="3" height="46" rx="1.5" fill="#DDBA72" />
          <rect x="10" y="5" width="3" height="46" rx="1.5" fill="#7C5A24" />
        </svg>
      </div>
    </div>
  );
}

/** Crumpled red hazard tab jammed in the strip end (spec 5.9, 4.5 hazard stripes). */
function JamTab() {
  return (
    <svg className="ld-strip__jam" viewBox="0 0 32 52" aria-hidden="true">
      <g transform="rotate(8 6 26)">
        <path d="M3 7 L22 3.5 L27 12 L21.5 19 L28 27 L22 35.5 L27 44.5 L4 48 Z" fill="url(#np-hazard)" />
        <path d="M3 7 L22 3.5 L27 12 L21.5 19 L28 27 L22 35.5 L27 44.5 L4 48 Z" fill="none" stroke="#2B1B12" strokeWidth="2" strokeLinejoin="round" />
        <path d="M10 6 L9.5 47" fill="none" stroke="#2B1B12" strokeWidth="1.1" strokeLinecap="round" opacity=".55" />
      </g>
    </svg>
  );
}
