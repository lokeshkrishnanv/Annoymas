import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Icon } from '../art/Icon';
import { cx } from './cx';

/*
 * CloseX: the in-material close object each popup kind carries (spec 7.6). Safety object: never trolled.
 * The button box is the hit area (at least 32 px, 44 px on coarse pointers; the tape tab and the tassel
 * are always 44 px). The visual is centred inside it. aria-label defaults to "Close".
 *
 *   pencil-circle   memo: hand-drawn X in a red-pencil circle, 34 px
 *   bevel           CHRISTMAS.EXE: bevelled title-bar box
 *   perforated-tab  telegraph tape: tear-off tab with a tiny x (28 px visual, 44 px hit)
 *   tassel          intermission: gold tassel with an x on its head (44 px)
 *   drawn           margin scribble: tiny hand-drawn x
 *   key             medal: small typewriter key "x"
 *   typed-withdraw  Form NP-25: typed "[X] WITHDRAW"
 *   printed-tiny    broadside: the joke, a printed 10 px "x (close)" with a full 32 px hit area
 *   brass           Control Cabinet, gingerbread tin: engraved brass tab
 *   scissors        shipping tag: scissors "snip" at the eyelet
 *   standard        letter, permission, complaint and the rest: plain inked cocoa x
 */

export type CloseXVariant =
  | 'pencil-circle'
  | 'bevel'
  | 'perforated-tab'
  | 'tassel'
  | 'drawn'
  | 'key'
  | 'typed-withdraw'
  | 'printed-tiny'
  | 'brass'
  | 'scissors'
  | 'standard';

export interface CloseXProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  variant?: CloseXVariant;
  /** Accessible name. Default "Close". An explicit aria-label wins. */
  label?: string;
  /** ink for paper grounds, snow for dark grounds (line variants only). Default ink. */
  tone?: 'ink' | 'snow';
}

const INK = '#2B1B12';

function mark(variant: CloseXVariant): ReactNode {
  switch (variant) {
    case 'pencil-circle':
      return (
        <svg className="np-x__svg" width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
          <path
            d="M17 3.5 C 9 3 3.5 9 4 17 C 4.5 25 11 30.5 18 30 C 26 29.5 31 23 30.5 16 C 30 9.5 25 4.5 18.5 4.2"
            fill="none"
            style={{ stroke: 'var(--x-pencil)' }}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M11.5 11.5 L22.5 22.5 M22.8 11.2 L11.2 22.8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'bevel':
      return (
        <span className="np-x__bevel" aria-hidden="true">
          <svg width="10" height="10" viewBox="0 0 10 10" focusable="false">
            <path d="M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      );
    case 'perforated-tab':
      return (
        <svg className="np-x__svg" width="24" height="30" viewBox="0 0 24 30" aria-hidden="true" focusable="false">
          <path d="M3 1.5 H21.5 V28.5 H3" fill="#E9D9A6" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M3 1.5 V28.5" stroke={INK} strokeWidth="1.6" strokeDasharray="1.4 2.2" />
          <path d="M9.2 11.6 L15.4 17.8 M15.4 11.6 L9.2 17.8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'tassel':
      return (
        <svg className="np-x__svg" width="24" height="40" viewBox="0 0 24 40" aria-hidden="true" focusable="false">
          <path d="M12 1.5 C 7.6 1.5 7 7 12 8.6 C 17 7 16.4 1.5 12 1.5" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M12 1.5 C 7.6 1.5 7 7 12 8.6 C 17 7 16.4 1.5 12 1.5" fill="none" stroke="#B98A3E" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12 8.6 V10.4" stroke={INK} strokeWidth="1.6" />
          <circle cx="12" cy="14.6" r="4.6" fill="#B98A3E" stroke={INK} strokeWidth="1.4" />
          <path d="M8.9 12.9 A3.4 3.4 0 0 1 11.1 11.1" fill="none" stroke="#DDBA72" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M10.4 13 L13.6 16.2 M13.6 13 L10.4 16.2" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <rect x="7.4" y="18.8" width="9.2" height="3.2" rx="1" fill="#7C5A24" stroke={INK} strokeWidth="1.2" />
          <path d="M7.8 22 L5 36.4 Q12 38.8 19 36.4 L16.2 22 Z" fill="#B98A3E" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M9.6 23.6 L7.8 35.8 M12 23.6 V36.8 M14.4 23.6 L16.2 35.8" fill="none" stroke="#7C5A24" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'drawn':
      return (
        <svg className="np-x__svg" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <path d="M3.6 3.2 C 7 6.6 10.6 10.4 14.6 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M14.4 3.4 C 10.6 6.8 7.2 10.6 3.4 14.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'key':
      return (
        <span className="np-x__key" aria-hidden="true">
          x
        </span>
      );
    case 'typed-withdraw':
      return <span aria-hidden="true">[X] Withdraw</span>;
    case 'printed-tiny':
      return (
        <span className="np-x__tiny" aria-hidden="true">
          x<i>(close)</i>
        </span>
      );
    case 'brass':
      return (
        <span className="np-x__brass" aria-hidden="true">
          <svg width="12" height="13" viewBox="0 0 12 13" focusable="false">
            <path d="M2 2.8 L10 10.8 M10 2.8 L2 10.8" stroke="#DDBA72" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M2 2 L10 10 M10 2 L2 10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
      );
    case 'scissors':
      return (
        <>
          <Icon name="scissors" size={20} />
          <span className="np-x__snip" aria-hidden="true">
            snip
          </span>
        </>
      );
    default:
      return (
        <svg className="np-x__svg" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 3 L13 13 M13 3 L3 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function CloseX({ variant = 'standard', label = 'Close', tone = 'ink', className, type, ...rest }: CloseXProps) {
  return (
    <button
      {...rest}
      type={type ?? 'button'}
      className={cx('np-x', className)}
      data-variant={variant}
      data-tone={tone}
      data-chaos-safe=""
      aria-label={rest['aria-label'] ?? label}
    >
      {mark(variant)}
    </button>
  );
}
