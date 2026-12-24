import type { ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, type PressableProps, type WithPressable } from './Pressable';

/*
 * WoodSign: a framed walnut signboard with painted Fell SC letters and an arrow end cut by polygon
 * (spec 4.5, 7.5). Home signpost, the in-page Back. Never animated. The board, frame, edge and hard
 * --shadow-press offset are four clipped layers, so the shadow follows the arrow point.
 * sm is a 30 px folio sign with a 44 px hit area; md is 44 px.
 */

export type WoodSignArrow = 'left' | 'right' | 'none';
export type WoodSignSize = 'sm' | 'md';

export interface WoodSignOwnProps {
  arrow?: WoodSignArrow;
  size?: WoodSignSize;
  /** A second painted line in Brass Highlight, for example "Tinsel and Sons, Est. 1725". */
  sub?: ReactNode;
  /** Drawn glyph before the label, for example <Manicule direction="left" />. */
  icon?: ReactNode;
  overlay?: ReactNode;
  labelOverlay?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type WoodSignProps = WithPressable<WoodSignOwnProps>;

export function WoodSign(props: WoodSignProps) {
  const { arrow = 'none', size = 'md', sub, icon, overlay, labelOverlay, children, className, ...rest } = props;
  return (
    <Pressable {...(rest as PressableProps)} className={cx('np-sign', className)} data-arrow={arrow} data-size={size}>
      <span className="np-sign__shadow" aria-hidden="true" />
      <span className="np-sign__edge" aria-hidden="true" />
      <span className="np-sign__frame" aria-hidden="true" />
      <span className="np-sign__board" aria-hidden="true" />
      <span className="np-sign__row">
        {icon}
        <span className="np-labelbox">
          <span className="np-sign__label">{children}</span>
          {labelOverlay}
        </span>
      </span>
      {sub != null ? <span className="np-sign__sub np-sign__label">{sub}</span> : null}
      {overlay != null ? <span className="np-overlay">{overlay}</span> : null}
    </Pressable>
  );
}
