import type { ReactNode } from 'react';
import { cx } from './cx';
import { Pressable, isPressDisabled, type PressableProps, type WithPressable } from './Pressable';

/*
 * Ticket: the notched admission ticket, primary CTA (spec 4.3, 7.5).
 * Two masked layers (a cocoa offset shadow and the coloured plate), no filters. The printed label is not
 * masked, and anything that overhangs (proof corrections, the SAFETY catch, a peeking elf) goes in the
 * sibling overlay, so nothing is ever clipped by the notches.
 */

export type TicketVariant = 'red' | 'gold' | 'forest' | 'burgundy';
export type TicketSize = 'md' | 'lg' | 'full';

export interface TicketOwnProps {
  /** Plate colour. red and forest print snow, gold prints cocoa (spec 7.5). burgundy is the fourth B10 flinch colour. */
  variant?: TicketVariant;
  /** md: 52 px tall, 15 px label. lg: 64 px, 17 px. full: fills its container's width (playbill on phones). */
  size?: TicketSize;
  /** Stub text. A string is split on "/" into lines. null or false removes the stub. Default "Admit / One". */
  stub?: ReactNode;
  /** Stub shown while disabled or aria-disabled. Default "Sold / Out". */
  soldOutStub?: ReactNode;
  /** Laid over the whole ticket in the sibling .np-ticket__overlay (never masked, may overhang). */
  overlay?: ReactNode;
  /** Laid exactly over the printed label box. Put a <ProofCorrection/> here. */
  labelOverlay?: ReactNode;
  /** The printed label (uppercase by CSS). */
  children?: ReactNode;
  className?: string;
}

export type TicketProps = WithPressable<TicketOwnProps>;

function stubLines(node: ReactNode): ReactNode {
  if (typeof node !== 'string' || !node.includes('/')) return node;
  return node.split('/').map((line, i) => <span key={i}>{line.trim()}</span>);
}

export function Ticket(props: TicketProps) {
  const {
    variant = 'red',
    size = 'md',
    stub = 'Admit / One',
    soldOutStub = 'Sold / Out',
    overlay,
    labelOverlay,
    children,
    className,
    ...rest
  } = props;
  const stubNode = isPressDisabled(props) ? soldOutStub : stub;
  const hasStub = stubNode !== null && stubNode !== undefined && stubNode !== false;
  return (
    <Pressable {...(rest as PressableProps)} className={cx('np-ticket', className)} data-variant={variant} data-size={size}>
      <span className="np-ticket__face">
        {hasStub ? (
          <span className="np-ticket__stub" aria-hidden="true">
            {stubLines(stubNode)}
          </span>
        ) : null}
        <span className="np-ticket__label">
          <span className="np-labelbox">
            {children}
            {labelOverlay}
          </span>
        </span>
      </span>
      {overlay != null ? <span className="np-overlay np-ticket__overlay">{overlay}</span> : null}
    </Pressable>
  );
}
