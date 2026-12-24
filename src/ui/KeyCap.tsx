import type { ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, type PressableProps, type WithPressable } from './Pressable';

/*
 * KeyCap: a round typewriter key with a brass ring and a brass-shadow skirt (spec 7.5).
 * Small actions: Esc, Skip, Cancel, Allow. Pressed moves the cap down 2 px.
 * sm is a 38 px key with a 44 px hit area; md is a 46 px key.
 */

export type KeyCapSize = 'sm' | 'md';
export type KeyCapTone = 'cocoa' | 'forest' | 'red' | 'ivory';

export interface KeyCapOwnProps {
  size?: KeyCapSize;
  /** Cap colour. Hosts may re-ink with --key-face and --key-ink. */
  tone?: KeyCapTone;
  /** Latches the pressed look (for example while the matching keyboard key is held). Visual only. */
  pressed?: boolean;
  /** Drawn glyph before the label, for example <Icon name="esc" size={16} />. */
  icon?: ReactNode;
  overlay?: ReactNode;
  labelOverlay?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type KeyCapProps = WithPressable<KeyCapOwnProps>;

export function KeyCap(props: KeyCapProps) {
  const { size = 'sm', tone = 'cocoa', pressed, icon, overlay, labelOverlay, children, className, ...rest } = props;
  return (
    <Pressable
      {...(rest as PressableProps)}
      className={cx('np-key', pressed && 'is-active', className)}
      data-size={size}
      data-tone={tone}
    >
      {icon}
      {children != null ? (
        <span className="np-labelbox">
          {children}
          {labelOverlay}
        </span>
      ) : null}
      {overlay != null ? <span className="np-overlay">{overlay}</span> : null}
    </Pressable>
  );
}
