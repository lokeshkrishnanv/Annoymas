import type { CSSProperties, ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, type PressableProps, type WithPressable } from './Pressable';

/*
 * EnamelButton: a round enamel push button in a brass bezel with a paper label slip in a brass frame below
 * (spec 4.5, 7.5). Arcade and game buttons. The cap sits 3 px proud and sinks 3 px when pressed.
 * The slip (children) is the accessible name; pass aria-label when there is no slip.
 */

export type EnamelColour = 'red' | 'forest' | 'snow' | 'burgundy' | 'ice';

export interface EnamelButtonOwnProps {
  /** Enamel colour. Hosts may re-ink with --enamel-face and --enamel-ink. */
  colour?: EnamelColour;
  /** Cap diameter in px, clamped to 56 to 72. Default 64. */
  size?: number;
  /** Drawn glyph on the cap, for example <Icon name="play" size={26} />. Inherits snow or cocoa. */
  icon?: ReactNode;
  /** Latches the pressed look. Visual only. */
  pressed?: boolean;
  overlay?: ReactNode;
  /** Laid exactly over the slip text box (a ProofCorrection, B02 on a switchboard button). */
  labelOverlay?: ReactNode;
  /** The label slip text (Special Elite 13 px). */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type EnamelButtonProps = WithPressable<EnamelButtonOwnProps>;

export function EnamelButton(props: EnamelButtonProps) {
  const { colour = 'red', size = 64, icon, pressed, overlay, labelOverlay, children, className, style, ...rest } = props;
  const d = Math.min(72, Math.max(56, Math.round(size)));
  return (
    <Pressable
      {...(rest as PressableProps)}
      className={cx('np-enamel', pressed && 'is-active', className)}
      data-colour={colour}
      style={{ '--enamel-size': `${d}px`, ...style } as CSSProperties}
    >
      <span className="np-enamel__well" aria-hidden="true">
        <span className="np-enamel__face">{icon}</span>
      </span>
      {children != null ? (
        <span className="np-enamel__slip">
          <span className="np-enamel__paper">
            <span className="np-labelbox">
              {children}
              {labelOverlay}
            </span>
          </span>
        </span>
      ) : null}
      {overlay != null ? <span className="np-overlay">{overlay}</span> : null}
    </Pressable>
  );
}
