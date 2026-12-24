import type { ComponentPropsWithRef, MouseEvent } from 'react';

/*
 * The real element under every button family: a <button> by default, an <a> when href is given.
 * Native props (onClick, disabled, type, aria-*, data-*) and the React 19 ref prop pass straight through.
 */

/** Renders a real <button>. type defaults to "button" so nothing submits a form by accident. */
export type PressableButtonProps = ComponentPropsWithRef<'button'> & { href?: undefined };

/** Renders a real <a href>. disabled renders an inert link (no href, aria-disabled="true", clicks blocked). */
export type PressableAnchorProps = ComponentPropsWithRef<'a'> & { href: string; disabled?: boolean };

export type PressableProps = PressableButtonProps | PressableAnchorProps;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** A family's own props plus every native button or anchor prop. Passing href switches to the anchor. */
export type WithPressable<Own> = Own & DistributiveOmit<PressableProps, keyof Own>;

export function isAnchorProps(p: PressableProps): p is PressableAnchorProps {
  return typeof p.href === 'string';
}

/** True for disabled or aria-disabled controls (both are styled as disabled). */
export function isPressDisabled(p: { disabled?: boolean; 'aria-disabled'?: boolean | 'true' | 'false' }): boolean {
  const a = p['aria-disabled'];
  return Boolean(p.disabled) || a === true || a === 'true';
}

const blockClick = (e: MouseEvent<HTMLAnchorElement>) => e.preventDefault();

export function Pressable(props: PressableProps) {
  if (isAnchorProps(props)) {
    const { disabled, href, onClick, ...rest } = props;
    if (disabled) return <a {...rest} role={rest.role ?? 'link'} aria-disabled="true" onClick={blockClick} />;
    return <a {...rest} href={href} onClick={onClick} />;
  }
  const { type, ...rest } = props;
  return <button {...rest} type={type ?? 'button'} />;
}
