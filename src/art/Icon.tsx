import type { CSSProperties } from 'react';
import type { IconId } from './icons/ids';

export type { IconId } from './icons/ids';

export interface IconProps {
  name: IconId;
  /** Rendered size in px (square). Stroke weight is tuned so lines read as 2 px at 24 and about 1.75 px at 16. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** When set the icon is announced (role img); otherwise it is decorative and aria-hidden. */
  title?: string;
  /** Override the spot colour (CSS colour or 'transparent' to remove it). */
  spot?: string;
}

function strokeFor(size: number): number {
  if (size <= 16) return 2.6;
  if (size <= 20) return 2.25;
  if (size >= 40) return 1.6;
  return 2;
}

/** Inline sprite icon. Requires <ArtDefs/> to be mounted once in the document. Icons never animate on hover. */
export function Icon({ name, size = 24, className, style, title, spot }: IconProps) {
  const vars = {
    '--icon-stroke': String(strokeFor(size)),
    ...(spot ? { '--icon-spot': spot } : null),
    ...style,
  } as CSSProperties;
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={vars}
      focusable="false"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title ? <title>{title}</title> : null}
      <use href={`#i-${name}`} />
    </svg>
  );
}
