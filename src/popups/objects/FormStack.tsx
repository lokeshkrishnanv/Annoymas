import { animate, motion } from 'framer-motion';
import { useId, useMemo, useRef } from 'react';
import { deckle, mulberry32, seedOf } from '../../art/geometry';
import { FormSheet, type FormContent, type FormPaper } from './a/FormSheet';
import { HollySprig, InkX, WaxSealMark } from './a/marks';
import { EASE, REDUCED_FROM, REDUCED_OUT, REDUCED_TO, useExitCue } from './a/motion';
import { StampRow, useCue, useDismiss, useLatest, useReduced } from './a/shared';
import type { PopupAction, PopupObjectBase } from './a/types';
import { WithdrawKey } from './FormNP';

/*
 * S2, the confirmation nightmare (spec 10.8): one dialog of stacked paper (critic #9).
 * Stage 1: Form NP-25 Copy 1 (snow). Stage 2: Copy 2 (buff) slides on top at +12/+10 px, 1.2deg.
 * Stage 3: Copy 3 (blush) at +22/+20 px, 2.4deg, with the signature line and "I solemnly swear".
 * Stage 4: Santa's letterhead slides over the stack and the NO. stamp slams (Ultra 76 px, 6 px border,
 * -14deg, multiply, ink-starved), with six ink specks and a 160 ms shake of the stack only.
 * Covered sheets are inert, so only the top sheet's controls work.
 *
 * Action values: stages 1 to 3 report 'yes' or 'no'; stage 4 reports 'mrs-claus' or 'accept'.
 * The X (each top sheet's own) calls onClose: the layer treats it as "proceed" (spec 10.8 outcomes).
 * The layer advances `stage` (+300 ms after 'yes', +400 ms before the letterhead).
 */

export type FormStackStage = 1 | 2 | 3 | 4;

export interface FormStackLetter {
  /** Letterhead line. Default "From the Desk of S. Claus". */
  from?: string;
  body: string;
  /** Pinyon signature. Default "S. Claus". */
  signature?: string;
  actions: PopupAction[];
  /** Stamp word. Default "NO." */
  stamp?: string;
}

/** The exact S2 copy (spec 10.8). */
export const S2_COPY: { copies: [FormContent, FormContent, FormContent]; letter: FormStackLetter } = {
  copies: [
    {
      number: 'NP-25',
      subject: 'Confirmation of Intent',
      copy: 'Copy 1 of 3',
      question: 'Are you sure?',
      answers: [
        { label: 'Yes', value: 'yes' },
        { label: 'No', value: 'no' },
      ],
    },
    {
      number: 'NP-25',
      subject: 'Confirmation of Intent',
      copy: 'Copy 2 of 3 (buff)',
      question: 'Are you *REALLY* sure?',
      answers: [
        { label: 'Yes, really', value: 'yes' },
        { label: 'No', value: 'no' },
      ],
    },
    {
      number: 'NP-25',
      subject: 'Confirmation of Intent',
      copy: 'Copy 3 of 3 (pink)',
      question: 'Have you consulted Santa?',
      fields: [{ label: 'Santa’s signature' }],
      swear: 'I solemnly swear',
      answers: [
        { label: 'Yes, I consulted Santa', value: 'yes' },
        { label: 'No', value: 'no' },
      ],
    },
  ],
  letter: {
    body: 'Santa says no. He said it kindly. He also said ‘ho ho no’, which we think was a pun.',
    actions: [
      { label: 'Ask Mrs. Claus instead', value: 'mrs-claus' },
      { label: 'Accept Santa’s decision', value: 'accept' },
    ],
  },
};

export interface FormStackProps extends PopupObjectBase {
  /** 1 to 4. Sheets above the stage are not rendered; sheets below it stay as offset edges. */
  stage: FormStackStage;
  copies?: [FormContent, FormContent, FormContent];
  letter?: FormStackLetter;
}

const PAPERS: FormPaper[] = ['snow', 'buff', 'blush'];
const OFFSETS = [
  { x: 0, y: 0, r: -0.8 },
  { x: 12, y: 10, r: 1.2 },
  { x: 22, y: 20, r: 2.4 },
];
const LETTER_AT = { x: 4, y: 30, r: -1.4 };

export function FormStack({ id, stage, copies = S2_COPY.copies, letter = S2_COPY.letter, onClose, onAction, onCue, className, style }: FormStackProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const stack = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const reducedRef = useLatest(reduced);
  const qIds = [useId(), useId(), useId()];
  const letterId = useId();
  const clip = useMemo(() => deckle(seedOf(id + ':letter')), [id]);
  const specks = useMemo(() => {
    const r = mulberry32(seedOf(id + ':specks'));
    return Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + r() * 0.8;
      const d = 6 + r() * 8;
      return { x: Math.cos(a) * (40 + d), y: Math.sin(a) * (22 + d), s: 3 + r() * 3 };
    });
  }, [id]);
  useExitCue(cue, 'rustle');

  const top = Math.min(stage, 4) - 1;
  const labelledBy = stage === 4 ? letterId : qIds[top];

  const slam = () => {
    if (reducedRef.current) return;
    cue('stamp');
    const s = stampRef.current;
    if (s) {
      void animate(s, { scaleY: [0.94, 1] }, { duration: 0.08, ease: (t: number) => (t < 1 ? 0 : 1) });
      s.querySelectorAll<HTMLElement>('.pa-speck').forEach((el, i) => {
        const sp = specks[i];
        void animate(el, { x: [0, sp.x], y: [0, sp.y], opacity: [1, 0], scale: [1, 0.6] }, { duration: 0.32, ease: EASE.paper });
      });
    }
    if (stack.current) void animate(stack.current, { x: [0, -4, 4, -3, 2, 0] }, { duration: 0.16, ease: 'linear' });
  };

  return (
    <motion.div
      className={['pa-stack', className ?? ''].join(' ').trim()}
      style={style}
      data-popup="form"
      data-chain="S2"
      data-stage={stage}
      role="alertdialog"
      aria-labelledby={labelledBy}
      initial={reduced ? REDUCED_FROM : { opacity: 0, y: 40 }}
      animate={reduced ? REDUCED_TO : { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE.paper } }}
      exit={reduced ? REDUCED_OUT : { x: -80, y: 50, rotate: -6, opacity: 0, transition: { duration: 0.22, ease: EASE.drop } }}
    >
      <div className="pa-stack__pile" ref={stack}>
        {copies.slice(0, Math.min(stage, 3)).map((c, i) => {
          const o = OFFSETS[i];
          return (
            <motion.div
              key={i}
              className="pa-stack__sheet pa-form"
              inert={i !== top ? true : undefined}
              data-sheet={i + 1}
              initial={i === 0 || reduced ? { x: o.x, y: o.y, rotate: o.r, opacity: i === 0 ? 1 : 0 } : { x: o.x - 46, y: o.y + 70, rotate: o.r + 4, opacity: 0 }}
              animate={{ x: o.x, y: o.y, rotate: o.r, opacity: 1, transition: { duration: reduced ? 0.15 : 0.3, ease: EASE.paper } }}
              onAnimationStart={() => {
                if (i > 0 && !reducedRef.current) cue('rustle');
              }}
            >
              <span className="pa-paper-shadow pa-form__shadow" aria-hidden="true" />
              <FormSheet
                content={c}
                paper={PAPERS[i]}
                questionId={qIds[i]}
                onAnswer={act}
                onCue={cue}
                head={i === top ? <WithdrawKey onPress={close} /> : <span className="pa-withdraw pa-withdraw--ghost" aria-hidden="true">[X] WITHDRAW</span>}
              />
            </motion.div>
          );
        })}
        {stage === 4 ? (
          <motion.div
            className="pa-stack__sheet pa-letterhead"
            data-sheet="letter"
            initial={reduced ? { x: LETTER_AT.x, y: LETTER_AT.y, rotate: LETTER_AT.r, opacity: 0 } : { x: -140, y: 80, rotate: -7, opacity: 0 }}
            animate={{ x: LETTER_AT.x, y: LETTER_AT.y, rotate: LETTER_AT.r, opacity: 1, transition: { duration: reduced ? 0.15 : 0.38, ease: EASE.paper } }}
          >
            <span className="pa-paper-shadow pa-letterhead__shadow" style={{ clipPath: clip }} aria-hidden="true" />
            <div className="pa-letterhead__paper" style={{ clipPath: clip }}>
              <div className="pa-letterhead__head">
                <HollySprig className="pa-letterhead__crest" size={46} />
                <p className="pa-letterhead__from" id={letterId}>
                  {letter.from ?? 'From the Desk of S. Claus'}
                </p>
              </div>
              <div className="pa-letterhead__body">
                <p className="pa-letterhead__text">{letter.body}</p>
                <div className="pa-letterhead__sign">
                  <span className="pa-letterhead__signature">{letter.signature ?? 'S. Claus'}</span>
                  <WaxSealMark className="pa-letterhead__seal" size={52} />
                </div>
                <StampRow className="pa-letterhead__acts" actions={letter.actions} onPress={act} />
              </div>
            </div>
            <button type="button" className="pa-x pa-letterhead__x" aria-label="Close" data-chaos-safe="" onClick={close}>
              <InkX size={14} weight={2.4} />
            </button>
            <motion.div
              ref={stampRef}
              className="pa-no-stamp"
              aria-hidden="true"
              initial={reduced ? { opacity: 0.92, scale: 1, rotate: -14 } : { opacity: 0, scale: 1.6, rotate: -22 }}
              animate={{ opacity: 0.92, scale: 1, rotate: -14, transition: reduced ? { duration: 0 } : { delay: 0.5, duration: 0.14, ease: EASE.stamp } }}
              onAnimationComplete={slam}
            >
              <span className="pa-no-stamp__word">{letter.stamp ?? 'NO.'}</span>
              {specks.map((s, i) => (
                <span key={i} className="pa-speck" style={{ width: s.s, height: s.s }} />
              ))}
            </motion.div>
          </motion.div>
        ) : null}
      </div>
    </motion.div>
  );
}
