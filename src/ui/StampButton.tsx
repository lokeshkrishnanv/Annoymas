import { useState, type MouseEvent, type ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, isPressDisabled, type PressableProps, type WithPressable } from './Pressable';

/*
 * StampButton: a rubber stamp impression used for popup and form actions (spec 4.4, 7.5).
 * Outline: ink-starved border (--mask-stamp) and painted label (--mask-paint), rotated -1deg.
 * Solid: a full red block with snow text, no mask. Hover squares it up; a press scales to .96 and leaves
 * a 25% ghost impression offset 4 px that fades.
 */

export type StampVariant = 'outline' | 'solid';
export type StampTone = 'red' | 'forest' | 'cocoa';

export interface StampButtonOwnProps {
  variant?: StampVariant;
  /** Ink colour. Hosts may re-ink with the --stamp-ink custom property. */
  tone?: StampTone;
  /** Laid over the whole stamp (not masked). */
  overlay?: ReactNode;
  /** Laid exactly over the label box (a ProofCorrection). */
  labelOverlay?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type StampButtonProps = WithPressable<StampButtonOwnProps>;

type AnyClick = ((e: MouseEvent<HTMLElement>) => void) | undefined;

export function StampButton(props: StampButtonProps) {
  const { variant = 'outline', tone = 'red', overlay, labelOverlay, children, className, onClick, ...rest } = props;
  const [ghost, setGhost] = useState(0);
  const disabled = isPressDisabled(props);
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    if (!disabled) setGhost((g) => g + 1);
    (onClick as AnyClick)?.(e);
  };
  return (
    <Pressable
      {...(rest as PressableProps)}
      onClick={handleClick}
      className={cx('np-stamp', className)}
      data-variant={variant}
      data-tone={tone}
    >
      {ghost > 0 ? <span key={ghost} className="np-stamp__ghost" aria-hidden="true" /> : null}
      <span className="np-labelbox">
        <span className="np-stamp__label">{children}</span>
        {labelOverlay}
      </span>
      {overlay != null ? <span className="np-overlay">{overlay}</span> : null}
    </Pressable>
  );
}
