import { motion } from 'framer-motion';
import { useId } from 'react';
import { FormSheet, type FormContent, type FormPaper } from './a/FormSheet';
import { EASE, REDUCED_FROM, REDUCED_OUT, REDUCED_TO, useExitCue } from './a/motion';
import { useCue, useDismiss, useReduced, useTilt } from './a/shared';
import type { PopupObjectBase } from './a/types';

export type { FormAnswer, FormContent, FormField, FormPaper } from './a/FormSheet';

/*
 * Form NP-25 and family (spec 7.6 `form`): one sheet of official paperwork.
 * Entrance: fed up from a tray (translateY 40 px, rotating to about -0.8deg, 320 ms, paper shuffle).
 * Exit: filed down-left (220 ms). Close: the typed "[X] WITHDRAW" key (32 px hit, 44 on touch).
 * Answers are stamp boxes: the red X lands, then onAction(answer.value) fires 300 ms later.
 */

export interface FormNPProps extends PopupObjectBase {
  content: FormContent;
  /** Paper stock. Default 'snow'. */
  paper?: FormPaper;
  /** Rest tilt in degrees. Default -0.8 plus a seeded wobble. */
  tilt?: number;
}

/** The typed "[X] WITHDRAW" close key used on every form sheet. */
export function WithdrawKey({ onPress }: { onPress: () => void }) {
  return (
    <button type="button" className="pa-x pa-withdraw" aria-label="Close" data-chaos-safe="" onClick={onPress}>
      <span aria-hidden="true">[X] WITHDRAW</span>
    </button>
  );
}

export function FormNP({ id, content, paper = 'snow', tilt, onClose, onAction, onCue, className, style }: FormNPProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const rest = useTilt(id, -0.8, 0.5, tilt);
  const qId = useId();
  useExitCue(cue, 'rustle');

  return (
    <motion.div
      className={['pa-form', 'pa-form--single', className ?? ''].join(' ').trim()}
      style={style}
      data-popup="form"
      role="alertdialog"
      aria-labelledby={qId}
      initial={reduced ? REDUCED_FROM : { opacity: 0, y: 40, rotate: 0 }}
      animate={reduced ? { ...REDUCED_TO, rotate: rest } : { opacity: 1, y: 0, rotate: rest, transition: { duration: 0.32, ease: EASE.paper } }}
      exit={reduced ? REDUCED_OUT : { x: -70, y: 46, rotate: rest - 7, opacity: 0, transition: { duration: 0.22, ease: EASE.drop } }}
      onAnimationStart={(def) => {
        if (!reduced && def && typeof def === 'object' && 'y' in def && (def as { y?: number }).y === 0) cue('rustle');
      }}
    >
      <span className="pa-paper-shadow pa-form__shadow" aria-hidden="true" />
      <FormSheet content={content} paper={paper} questionId={qId} onAnswer={act} onCue={cue} head={<WithdrawKey onPress={close} />} />
    </motion.div>
  );
}
