import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useMemo } from 'react';
import { EnvelopePocket, FrostCorner, Icicle, WaxSeal } from './b/art';
import { usePopupBServices } from './b/services';
import {
  EASE_DROP,
  EASE_PAPER,
  PaperShadow,
  PopupX,
  REDUCED_EXIT,
  REDUCED_INITIAL,
  REDUCED_TRANSITION,
  TypedText,
  seededList,
  usePaper,
  useReduced,
  useTyped,
} from './b/shared';
import type { PopupObjectProps } from './b/types';
import { KeyCap, StampButton } from '../../ui';

/*
 * `love`: the S1 breakup love letter (spec 7.6, 10.8 S1). Owner: popups-b.
 * Stage 1 begs, stage 2 freezes (Frost overlay, frost crystals, five icicles), stage 3 slides a kraft
 * P.S. slip out from under the frozen letter. The layer owns the +350 ms beats between stages: the
 * object reports onAction('leave') at stage 1 and onAction('close') at stage 2 (the X does the same
 * there, spec: "X advances S1"), and onClose at stage 3. The whole letter falls off-screen as its exit.
 */

export type LoveStage = 1 | 2 | 3;

export const LOVE_LETTER_COPY = {
  wait: 'WAIT.',
  ask: 'ARE YOU BREAKING UP WITH ME?',
  leave: 'YES, LEAVE ME ALONE',
  cold: 'Wow. That’s cold.',
  wrapped: 'I wrapped myself for you. Twice.',
  close: 'CLOSE',
  oneLast: 'One last thing...',
  ps: 'P.S. Merry Christmas. I hope your next popup treats you better.',
  goodbye: 'GOODBYE, POPUP',
};

export type LoveLetterCopy = typeof LOVE_LETTER_COPY;

export interface LoveLetterProps extends PopupObjectProps {
  stage: LoveStage;
  copy?: Partial<LoveLetterCopy>;
}

const ICICLE_AT = [17, 33, 50, 66, 81];

export function LoveLetter({ id, stage, copy: copyIn, onClose, onAction, className, style }: LoveLetterProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const titleId = useId();
  const { rot, deckle } = usePaper(id, 1.6);
  const copy = { ...LOVE_LETTER_COPY, ...copyIn };
  const frozen = stage >= 2;
  const icicles = useMemo(() => seededList(`${id}:ice`, 5).map((r) => 22 + Math.round(r * 20)), [id]);
  const psCount = useTyped(copy.ps, Math.max(12, Math.round(1200 / copy.ps.length)), { enabled: stage === 3, delayMs: 380 });

  useEffect(() => {
    if (stage === 2) sfx.sound('freeze');
    if (stage === 3) sfx.sound('rustle');
  }, [stage, sfx]);

  const advance = () => {
    if (stage === 1) onAction?.('leave');
    else if (stage === 2) onAction?.('close');
    else onClose('x');
  };

  const fall = typeof window === 'undefined' ? 1000 : Math.round(window.innerHeight * 1.15);

  return (
    <motion.section
      data-popup="love"
      data-stage={stage}
      role="dialog"
      aria-labelledby={titleId}
      className={className ? `pb-love ${className}` : 'pb-love'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, y: 40, rotate: rot }}
      animate={{ opacity: 1, y: 0, rotate: rot }}
      exit={reduced ? REDUCED_EXIT : { y: fall, rotate: rot + 16, transition: { duration: 0.4, ease: EASE_DROP } }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.34, ease: EASE_PAPER }}
    >
      {reduced ? null : (
        <motion.div
          className="pb-love__envelope"
          aria-hidden="true"
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: [1, 1, 0], y: [0, 0, 70] }}
          transition={{ duration: 0.7, times: [0, 0.35, 1], ease: 'easeIn' }}
        >
          <EnvelopePocket tone="blush" />
        </motion.div>
      )}

      {stage === 3 ? (
        <motion.div
          className="pb-love__ps"
          initial={reduced ? { opacity: 0 } : { y: '-100%' }}
          animate={{ y: '0%', opacity: 1 }}
          transition={reduced ? { duration: 0.15 } : { duration: 0.36, ease: EASE_PAPER }}
        >
          <p className="pb-love__ps-lead">{copy.oneLast}</p>
          <p className="pb-love__ps-body hand">
            <TypedText text={copy.ps} count={psCount} caret />
          </p>
          <StampButton variant="solid" data-autofocus="" onClick={() => onClose('action')}>
            {copy.goodbye}
          </StampButton>
        </motion.div>
      ) : null}

      <div className="pb-love__letter">
        <PaperShadow clip={deckle} />
        <div className="pb-love__paper" style={{ clipPath: deckle }}>
          {frozen ? (
            <motion.span
              className="pb-love__frost"
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            />
          ) : null}
          <AnimatePresence mode="wait" initial={false}>
            {frozen ? (
              <motion.div
                key="cold"
                className="pb-love__content"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <h2 id={titleId} className="pb-love__cold">
                  {copy.cold}
                </h2>
                <p className="pb-love__wrapped hand">{copy.wrapped}</p>
                {stage === 2 ? (
                  <KeyCap size="md" data-autofocus="" onClick={() => onAction?.('close')}>
                    {copy.close}
                  </KeyCap>
                ) : null}
              </motion.div>
            ) : (
              <motion.div
                key="wait"
                className="pb-love__content"
                exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <h2 id={titleId} className="pb-love__title">
                  <span className="pb-love__wait">{copy.wait}</span>
                  <span className="pb-love__ask hand">{copy.ask}</span>
                </h2>
                <StampButton variant="solid" data-autofocus="" onClick={() => onAction?.('leave')}>
                  {copy.leave}
                </StampButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {frozen ? (
          <div className="pb-love__ice" aria-hidden="true">
            {ICICLE_AT.map((left, i) => (
              <motion.span
                key={left}
                className="pb-love__icicle"
                style={{ left: `${left}%` }}
                initial={reduced ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.32, delay: 0.08 + i * 0.07, ease: EASE_PAPER }}
              >
                <Icicle height={icicles[i]} />
              </motion.span>
            ))}
            <FrostCorner strokes={2} className="pb-frost pb-frost--tl" />
            <FrostCorner strokes={2} className="pb-frost pb-frost--tr" />
            <FrostCorner strokes={1} className="pb-frost pb-frost--bl" />
            <FrostCorner strokes={1} className="pb-frost pb-frost--br" />
          </div>
        ) : null}

        <WaxSeal heart cracked size={62} seed={41} className="pb-love__seal" />
        <PopupX onClick={advance} className="pb-x--corner pb-x--paper" />
      </div>
    </motion.section>
  );
}
