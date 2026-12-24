import { motion } from 'framer-motion';
import { useId, useMemo, useRef, type ReactNode } from 'react';
import { seedOf, tornEdge } from '../../art/geometry';
import { PencilCircleX, SewingPin } from './a/marks';
import { EASE, REDUCED_FROM, REDUCED_OUT, REDUCED_TO, useExitCue } from './a/motion';
import { StampRow, useCue, useDismiss, useReduced, useShake, useTilt } from './a/shared';
import type { PopupAction, PopupObjectBase } from './a/types';

/*
 * The Elf Memo (spec 7.6 `memo`): a torn ruled notepad sheet pinned with a red-bead sewing pin.
 * Entrance: drops from -40 px at -6deg, settles at about -1.6deg, then the pin pushes in (tick).
 * Exit: the pin pops up-right and the sheet falls 60 px at 6deg (240 ms).
 */

export interface MemoContent {
  title: string;
  body: ReactNode;
  /** Header line. Default "From the desk of Tinsel, Q.A." */
  from?: string;
  /** One or two stamp actions; the first is the solid primary. */
  actions: PopupAction[];
  /** A small rubber-stamped label pressed into the header (P03 pair: "THE REAL POPUP"). */
  badge?: string;
}

export interface MemoProps extends PopupObjectBase {
  content: MemoContent;
  /** Settled tilt in degrees. Default -1.6 plus a seeded wobble; give the second memo of a pair the opposite sign. */
  tilt?: number;
  /** Increase by one to play the clingy shake (S1: rotate +/-2deg three times in 300 ms). */
  shake?: number;
  /** Margin rule: 'frost' hairline (critic #34, default) or the spec's 'red' rule. */
  margin?: 'frost' | 'red';
}

export function Memo({ id, content, onClose, onAction, onCue, tilt, shake, margin = 'frost', className, style }: MemoProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const settle = useTilt(id, -1.6, 0.4, tilt);
  const clip = useMemo(() => tornEdge(seedOf(id), 22, 7), [id]);
  const titleId = useId();
  const bodyId = useId();
  const shaker = useRef<HTMLDivElement>(null);
  useShake(shaker, shake, 'wobble');
  useExitCue(cue, 'rustle');

  return (
    <motion.div
      className={['pa-memo', margin === 'red' ? 'pa-memo--red-margin' : '', className ?? ''].join(' ').trim()}
      style={style}
      data-popup="memo"
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      initial={reduced ? REDUCED_FROM : { opacity: 0, y: -40, rotate: -6 }}
      animate={reduced ? { ...REDUCED_TO, rotate: settle } : { opacity: 1, y: 0, rotate: settle, transition: { duration: 0.42, ease: EASE.paper } }}
    >
      <div className="pa-memo__shaker" ref={shaker}>
        <motion.div
          className="pa-memo__body"
          exit={reduced ? REDUCED_OUT : { y: 60, rotate: 6, opacity: 0, transition: { duration: 0.24, delay: 0.06, ease: EASE.drop } }}
        >
          <span className="pa-paper-shadow pa-memo__shadow" style={{ clipPath: clip }} aria-hidden="true" />
          <div className="pa-memo__sheet" style={{ clipPath: clip }}>
            <p className="pa-memo__from">
              {content.from ?? 'From the desk of Tinsel, Q.A.'}
              {content.badge ? <span className="pa-memo__badge">{content.badge}</span> : null}
            </p>
            <h2 className="pa-memo__title" id={titleId}>
              {content.title}
            </h2>
            <div className="pa-memo__text" id={bodyId}>
              {typeof content.body === 'string' ? <p>{content.body}</p> : content.body}
            </div>
            <StampRow className="pa-memo__acts" actions={content.actions} onPress={act} />
          </div>
          <button type="button" className="pa-x pa-memo__x" aria-label="Close" data-chaos-safe="" onClick={close}>
            <PencilCircleX />
          </button>
        </motion.div>
        <motion.div
          className="pa-memo__pin"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.2, y: -10 }}
          animate={
            reduced
              ? { opacity: 1, transition: { duration: 0.15 } }
              : { opacity: 1, scale: 1, y: 0, transition: { delay: 0.4, duration: 0.16, ease: EASE.stamp } }
          }
          exit={reduced ? REDUCED_OUT : { x: 28, y: -40, rotate: 50, opacity: 0, transition: { duration: 0.2, ease: EASE.paper } }}
          onAnimationComplete={(def) => {
            if (!reduced && def && typeof def === 'object' && 'scale' in def) cue('tick');
          }}
        >
          <SewingPin />
        </motion.div>
      </div>
    </motion.div>
  );
}
