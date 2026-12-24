import { motion } from 'framer-motion';
import { useEffect, useId, type ReactNode } from 'react';
import { EnvelopePocket, HollyCrest, WaxSeal } from './b/art';
import { usePopupBServices } from './b/services';
import { ActionRow, EASE_PAPER, PaperShadow, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, usePaper, useReduced } from './b/shared';
import type { PopupAction, PopupObjectProps } from './b/types';

/*
 * `letter`: Santa's letter (spec 3.5 Santa treatment, 7.6, 10.6 P07, Advent door 10). Owner: popups-b.
 * Snow letterhead with a holly crest, deckled edges, Fell italic body, Pinyon signature in red and a
 * burgundy SC wax seal. It rises out of an opened envelope and unfolds from thirds; it folds back to leave.
 */

export interface LetterProps extends PopupObjectProps {
  /** Optional Fell italic heading, e.g. "Before you go:". */
  title?: string;
  /** Fell italic 22 px body. Santa never shouts. */
  body: ReactNode;
  actions?: PopupAction[];
  /** Pinyon signature. Default "S. Claus". */
  signature?: string;
  /** Letterhead line. Default "From the Desk of S. Claus". */
  letterhead?: string;
}

export function Letter({
  id,
  title,
  body,
  actions = [],
  signature = 'S. Claus',
  letterhead = 'From the Desk of S. Claus',
  onClose,
  onAction,
  className,
  style,
}: LetterProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const headId = useId();
  const { rot, deckle, seed } = usePaper(id, 1.6);

  useEffect(() => {
    sfx.sound('rustle');
  }, [sfx]);

  return (
    <motion.section
      data-popup="letter"
      role="dialog"
      aria-labelledby={headId}
      className={className ? `pb-letter ${className}` : 'pb-letter'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 1, rotate: rot }}
      animate={{ opacity: 1, y: 0, rotate: rot }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.2 }}
    >
      {reduced ? null : (
        <motion.div
          className="pb-letter__envelope"
          aria-hidden="true"
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 1, 0], y: [0, 0, 0, 90] }}
          transition={{ duration: 0.95, times: [0, 0.08, 0.38, 1], ease: 'easeIn' }}
        >
          <EnvelopePocket tone="aged" />
        </motion.div>
      )}
      <motion.div
        className="pb-letter__sheet"
        initial={reduced ? false : { y: 46, scaleY: 0.33 }}
        animate={{ y: 0, scaleY: 1 }}
        exit={reduced ? REDUCED_EXIT : { scaleY: 0.33, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } }}
        transition={{ y: { duration: 0.26, ease: EASE_PAPER }, scaleY: { duration: 0.6, delay: 0.2, ease: EASE_PAPER } }}
      >
        <PaperShadow clip={deckle} />
        <div className="pb-letter__paper" style={{ clipPath: deckle }}>
          <span className="pb-crease pb-crease--1" aria-hidden="true" />
          <span className="pb-crease pb-crease--2" aria-hidden="true" />
          <header className="pb-letter__head">
            <HollyCrest width={52} />
            <p id={headId} className="pb-letter__from">
              {letterhead}
            </p>
            <p className="pb-letter__addr">Workshop Lane · The North Pole</p>
          </header>
          {title ? <p className="pb-letter__title">{title}</p> : null}
          <div className="pb-letter__body">{body}</div>
          <div className="pb-letter__sign">
            <span className="pb-letter__sig">{signature}</span>
            <WaxSeal size={66} seed={seed % 997} className="pb-letter__seal" />
          </div>
          <ActionRow actions={actions} onAction={onAction} className="pb-letter__actions" />
        </div>
        <PopupX onClick={() => onClose('x')} className="pb-x--corner pb-x--paper" />
      </motion.div>
    </motion.section>
  );
}
