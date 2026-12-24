import type { CSSProperties } from 'react';
import type { FlipLabel } from '../../../data/copy/products';
import { formatINR } from '../../../data/copy/products';
import { INK, KRAFT, UMBER } from './palette';

/*
 * Kraft price tag on twine (spec 8.4): clipped corners, a brass eyelet, Ultra numerals with the wrapped
 * rupee sign and Tinsel's Shantell note. The One Hour of Peace tag is frosted (ice) instead of kraft.
 * flipped=true turns the card over on its string to show the back ("3 cookies", "1 favour", ...).
 * The tag hangs from its tie point: place the component's top-left corner on the tie.
 */

export interface PriceTagProps {
  price: number;
  note: string;
  material?: 'kraft' | 'ice';
  flip: FlipLabel;
  flipped?: boolean;
  /** Seeded resting angle in degrees (tags hang a little crooked). */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
}

function Money({ amount }: { amount: string }) {
  return (
    <>
      <span className="cur">₹</span>
      {amount}
    </>
  );
}

export function PriceTag({ price, note, material = 'kraft', flip, flipped = false, tilt = 3, className, style }: PriceTagProps) {
  const { amount } = formatINR(price);
  return (
    <span
      className={className ? `emp-tag ${className}` : 'emp-tag'}
      data-material={material}
      data-flipped={flipped ? 'true' : 'false'}
      style={{ '--tilt': `${tilt}deg`, ...style } as CSSProperties}
    >
      <span className="emp-tag__swing">
        <svg className="emp-tag__twine" viewBox="0 0 12 34" aria-hidden="true" focusable="false">
          <path d="M6 1 C3 10 9 18 6 33" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M6 1 C3 10 9 18 6 33" fill="none" stroke={KRAFT} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M6 1 C3 10 9 18 6 33" fill="none" stroke={UMBER} strokeWidth={0.9} strokeDasharray="2 2" />
        </svg>
        <span className="emp-tag__card">
          <span className="emp-tag__shadow" aria-hidden="true" />
          <span className="emp-tag__face emp-tag__face--front">
            <span className="emp-tag__eyelet" aria-hidden="true" />
            <span className="emp-tag__price tabular">
              <Money amount={amount} />
            </span>
            <span className="emp-tag__note hand">{note}</span>
          </span>
          <span className="emp-tag__face emp-tag__face--back" aria-hidden="true">
            <span className="emp-tag__eyelet" />
            <span className="emp-tag__flip hand">
              {flip.rupee ? <span className="cur">₹</span> : null}
              {flip.text}
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
