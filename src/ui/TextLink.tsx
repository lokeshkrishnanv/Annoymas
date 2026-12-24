import type { ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, type PressableProps, type WithPressable } from './Pressable';

/*
 * TextLink: Franklin text with a hand-drawn wavy underline that turns red on hover (spec 7.5).
 * An <a> when href is given, otherwise a <button> (for actions such as "undo the elf").
 * standalone adds a 44 px tall hit area without changing the line box.
 */

export type TextLinkTone = 'ink' | 'snow';

export interface TextLinkOwnProps {
  /** ink: cocoa on paper. snow: snow on dark grounds (hover turns pencil red). */
  tone?: TextLinkTone;
  /** Not inside running text: give it a 44 px hit area. */
  standalone?: boolean;
  labelOverlay?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export type TextLinkProps = WithPressable<TextLinkOwnProps>;

export function TextLink(props: TextLinkProps) {
  const { tone = 'ink', standalone, labelOverlay, children, className, ...rest } = props;
  return (
    <Pressable
      {...(rest as PressableProps)}
      className={cx('np-link', className)}
      data-tone={tone}
      data-standalone={standalone ? 'true' : undefined}
    >
      {children}
      {labelOverlay}
    </Pressable>
  );
}
