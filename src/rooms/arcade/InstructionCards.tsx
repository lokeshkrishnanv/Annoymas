import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotionPref } from '../../core/motion';
import { ARCADE_COPY } from '../../data/copy/arcade';

/*
 * Game instructions (spec 3.5 Game instructions).
 * The TRUE instruction is typed: Special Elite 17 px uppercase, cocoa on an aged card in a brass card holder.
 * FAKE instructions are Tinsel's handwritten sticky notes: Shantell 600 20 px on buff, rotated 3 deg,
 * slapped over the card. Screen readers hear which is which (visually hidden prefixes).
 */

export interface TypedCardProps {
  /** The true instruction. Rendered uppercase. */
  children: ReactNode;
  /** Small typed heading above the instruction, e.g. "ROUND 2 OF 5". */
  heading?: ReactNode;
  /** A StickyNote (or several) slapped over the card. Wrap in AnimatePresence to animate it away. */
  note?: ReactNode;
  /** Draw the brass card holder around the card (default true). */
  holder?: boolean;
  /** 'card' (default, 17 px) or 'slip' (compact, 14 px, for small holders such as button slips). */
  size?: 'card' | 'slip';
  /** Announce changes politely (default true): the instruction changes every round. */
  live?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function TypedCard({ children, heading, note, holder = true, size = 'card', live = true, className, style }: TypedCardProps) {
  return (
    <div
      className={`arc-card${holder ? ' arc-card--holder' : ''}${className ? ` ${className}` : ''}`}
      data-size={size}
      style={style}
    >
      {holder ? (
        <>
          <span className="arc-screw arc-card__screw arc-card__screw--l" style={{ '--slot': '28deg' } as CSSProperties} aria-hidden="true" />
          <span className="arc-screw arc-card__screw arc-card__screw--r" style={{ '--slot': '-52deg' } as CSSProperties} aria-hidden="true" />
        </>
      ) : null}
      <div className="arc-card__paper">
        {holder ? (
          <>
            <span className="arc-card__clip arc-card__clip--tl" aria-hidden="true" />
            <span className="arc-card__clip arc-card__clip--tr" aria-hidden="true" />
            <span className="arc-card__clip arc-card__clip--bl" aria-hidden="true" />
            <span className="arc-card__clip arc-card__clip--br" aria-hidden="true" />
          </>
        ) : null}
        {heading ? <div className="arc-card__heading">{heading}</div> : null}
        <p className="arc-card__text" aria-live={live ? 'polite' : undefined}>
          <span className="sr-only">{ARCADE_COPY.frame.typedPrefix} </span>
          {children}
        </p>
      </div>
      {note ? <div className="arc-card__notes">{note}</div> : null}
    </div>
  );
}

export interface StickyNoteProps {
  /** Tinsel's fake instruction. */
  children: ReactNode;
  /** Rotation in degrees (default 3). */
  rotate?: number;
  /** 'cocoa' (default) or 'red' (red pencil, for proof corrections such as NOT THIS ONE). */
  ink?: 'cocoa' | 'red';
  /** 'card' (default, 20 px) or 'slip' (16 px, sized to cover a button's paper slip). */
  size?: 'card' | 'slip';
  /** Masking tape strip across the top (default true). */
  tape?: boolean;
  /** Announce the note (default true). It is fake, and the prefix says so. */
  live?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Tinsel's sticky note. It slaps on when mounted (scale 1.14 to 1, 140 ms) and peels off on exit when
 * rendered inside framer-motion's AnimatePresence. Reduced motion: 150 ms fade plus 8 px.
 */
export function StickyNote({ children, rotate = 3, ink = 'cocoa', size = 'card', tape = true, live = true, className, style }: StickyNoteProps) {
  const reduced = useReducedMotionPref();
  const initial = reduced ? { opacity: 0, y: 8, rotate } : { opacity: 0, scale: 1.14, rotate: rotate + 5 };
  const animate = reduced ? { opacity: 1, y: 0, rotate } : { opacity: 1, scale: 1, rotate };
  const exit = reduced ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, y: -12, rotate: rotate + 9, transition: { duration: 0.18 } };
  return (
    <motion.div
      className={`arc-note${className ? ` ${className}` : ''}`}
      data-ink={ink}
      data-size={size}
      role="note"
      aria-live={live ? 'polite' : undefined}
      style={style}
      initial={initial}
      animate={animate}
      exit={exit}
      transition={reduced ? { duration: 0.15 } : { duration: 0.14, ease: [0.6, 0, 0.9, 0.3] }}
    >
      {tape ? <span className="arc-note__tape" aria-hidden="true" /> : null}
      <span className="sr-only">{ARCADE_COPY.frame.notePrefix} </span>
      <span className="arc-note__text">{children}</span>
      <span className="arc-note__curl" aria-hidden="true" />
    </motion.div>
  );
}
