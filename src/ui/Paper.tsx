import { useId, useMemo, type CSSProperties, type ElementType, type HTMLAttributes, type Ref } from 'react';
import { deckle, seedOf, tornBottomEdge, tornEdge } from '../art/geometry';
import { cx } from './cx';

/*
 * Paper: a sheet of stock with grain, an optional torn or deckled edge and a hard shadow (spec 4.2, 4.3, 4.6).
 * The `as` element is the content box (padding, layout, className all apply to it). The stock and its
 * shadow are two layers behind the content that share one seeded clip-path, so a torn or deckled sheet
 * keeps its hard shadow (clip-path would clip a box-shadow) and pins, stamps or tabs may overhang.
 * Rotation uses the CSS rotate property, so it composes with any transform a host animates.
 */

export type PaperStock = 'ivory' | 'snow' | 'aged' | 'buff' | 'blush' | 'kraft' | 'ruled';
export type PaperEdge = 'straight' | 'torn-top' | 'deckle' | 'torn-bottom';
export type PaperShadow = 'paper' | 'lift' | 'none';
export type PaperElement =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'header'
  | 'footer'
  | 'main'
  | 'nav'
  | 'form'
  | 'figure'
  | 'li'
  | 'p'
  | 'span';

export interface PaperProps extends HTMLAttributes<HTMLElement> {
  /** ruled is snow with Frost rules every 32 px and a red margin rule at 46 px (text uses line-height 32px). */
  stock?: PaperStock;
  edge?: PaperEdge;
  /** Seeds the edge walk. Defaults to a per-instance id, so two sheets never tear alike. */
  seed?: number | string;
  /** Degrees. */
  rotate?: number;
  /** paper: 2/3 px at 18%. lift: 4/6 px at 22% (popups). Default paper. */
  shadow?: PaperShadow;
  as?: PaperElement;
  ref?: Ref<HTMLElement>;
}

/** The clip-path polygon for an edge (undefined for straight). Shared so hosts can clip their own layers alike. */
export function paperEdgeClip(edge: PaperEdge, seed: number): string | undefined {
  switch (edge) {
    case 'torn-top':
      return tornEdge(seed);
    case 'torn-bottom':
      return tornBottomEdge(seed);
    case 'deckle':
      return deckle(seed);
    default:
      return undefined;
  }
}

export function Paper({
  stock = 'ivory',
  edge = 'straight',
  seed,
  rotate,
  shadow = 'paper',
  as = 'div',
  className,
  style,
  children,
  ...rest
}: PaperProps) {
  const auto = useId();
  const clip = useMemo(
    () => paperEdgeClip(edge, typeof seed === 'number' ? seed : seedOf(seed ?? auto)),
    [edge, seed, auto],
  );
  const Tag = as as ElementType;
  const layerStyle: CSSProperties | undefined = clip ? { clipPath: clip } : undefined;
  const rootStyle: CSSProperties | undefined = rotate ? { rotate: `${rotate}deg`, ...style } : style;
  return (
    <Tag
      {...rest}
      className={cx('np-paper', className)}
      data-stock={stock}
      data-edge={edge}
      data-shadow={shadow}
      style={rootStyle}
    >
      {shadow !== 'none' ? <span className="np-paper__shadow" style={layerStyle} aria-hidden="true" /> : null}
      <span className="np-paper__sheet" style={layerStyle} aria-hidden="true" />
      {children}
    </Tag>
  );
}
