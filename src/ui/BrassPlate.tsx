import { useId, useMemo, type CSSProperties, type ReactNode } from 'react';
import { mulberry32, seedOf } from '../art/geometry';
import { cx } from './cx';
import { Pressable, type PressableProps, type WithPressable } from './Pressable';

/*
 * BrassPlate: an engraved brass plate with two slotted screws (spec 4.5, 7.5). Secondary actions:
 * "Step away from the machine", "Burn the Records". Engraved Fell SC 15 px. Brass snaps: pressing
 * inverts the bevel with no tween. Static door plates can use the same look with class np-plate on a div.
 */

export interface BrassPlateOwnProps {
  /** Drawn glyph before the engraving. */
  icon?: ReactNode;
  /** Show the two screw heads. Default true. */
  screws?: boolean;
  /** Seed for the screw slot angles (defaults to a per-instance id). */
  seed?: string | number;
  overlay?: ReactNode;
  labelOverlay?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type BrassPlateProps = WithPressable<BrassPlateOwnProps>;

export function BrassPlate(props: BrassPlateProps) {
  const { icon, screws = true, seed, overlay, labelOverlay, children, className, ...rest } = props;
  const auto = useId();
  const angles = useMemo(() => {
    const r = mulberry32(typeof seed === 'number' ? seed : seedOf(String(seed ?? auto)));
    return [Math.round(r() * 180), Math.round(r() * 180)];
  }, [seed, auto]);
  return (
    <Pressable {...(rest as PressableProps)} className={cx('np-plate', className)}>
      {screws ? (
        <span className="np-plate__screw" data-end="start" style={{ '--screw-a': `${angles[0]}deg` } as CSSProperties} aria-hidden="true" />
      ) : null}
      {icon}
      <span className="np-labelbox">
        {children}
        {labelOverlay}
      </span>
      {screws ? (
        <span className="np-plate__screw" data-end="end" style={{ '--screw-a': `${angles[1]}deg` } as CSSProperties} aria-hidden="true" />
      ) : null}
      {overlay != null ? <span className="np-overlay">{overlay}</span> : null}
    </Pressable>
  );
}
