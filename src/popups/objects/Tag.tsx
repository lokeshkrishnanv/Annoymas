import { motion } from 'framer-motion';
import { useId, useRef } from 'react';
import { Icon } from '../../art/Icon';
import { InkX } from './a/marks';
import { EASE, REDUCED_FROM, REDUCED_OUT, REDUCED_TO, useExitCue } from './a/motion';
import { StampRow, useCue, useDismiss, useReduced, useShake, useTilt } from './a/shared';
import type { PopupAction, PopupObjectBase } from './a/types';

/*
 * Shipping tag (spec 7.6 `tag`): kraft with clipped top corners and a brass eyelet, hanging on twine
 * from the viewport top. Entrance: drops in and swings like a pendulum about the eyelet
 * (12, -8, 4, -2, 0deg over 1.2 s) while the twine sways. Exit: the twine is snipped and the tag drops
 * at 20deg (500 ms). Close: a drawn X with the scissors beside it as decoration (critic #1).
 *
 * The object's own box includes its twine: place the root at the top edge of the viewport and the
 * eyelet lands `twine` px below it (default 132, so the tag face starts at about 140 px).
 */

export interface TagContent {
  /** Ultra 20 px uppercase. */
  title: string;
  /** Franklin 15 px. */
  body?: string;
  /** Small stamps (burgundy ink on kraft, critic #17). */
  actions: PopupAction[];
}

export interface TagProps extends PopupObjectBase {
  content: TagContent;
  /** Twine length above the eyelet in px. Default 132. */
  twine?: number;
  /** Rest tilt in degrees (default seeded within +/-2). */
  tilt?: number;
  /** Increase by one to play the clingy shake. */
  shake?: number;
}

const EYELET_DROP = 37; // knot to eyelet centre, through the loop and the card's top margin

export function Tag({ id, content, onClose, onAction, onCue, twine = 132, tilt, shake, className, style }: TagProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const rest = useTilt(id, 0, 2, tilt);
  const titleId = useId();
  const shaker = useRef<HTMLDivElement>(null);
  useShake(shaker, shake, 'wobble');
  useExitCue(cue, 'snip');

  const strand = Math.max(24, twine - EYELET_DROP);

  return (
    <motion.div
      className={['pa-tag', className ?? ''].join(' ').trim()}
      style={{ ...style, ['--pa-twine' as string]: `${twine}px` }}
      data-popup="tag"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      initial={reduced ? REDUCED_FROM : { opacity: 1, y: -(twine + 260) }}
      animate={reduced ? REDUCED_TO : { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE.paper } }}
      onAnimationStart={() => {
        if (!reduced) cue('creak');
      }}
    >
      <motion.div
        className="pa-tag__sway"
        initial={reduced ? false : { rotate: 3 }}
        animate={reduced ? undefined : { rotate: [3, -2, 1.2, -0.5, 0], transition: { duration: 1.2, ease: 'easeOut', delay: 0.2 } }}
      >
        {/* the strand above the cut: stays on its hook and springs up when snipped */}
        <motion.svg
          className="pa-tag__strand"
          width="12"
          height={strand}
          viewBox={`0 0 12 ${strand}`}
          aria-hidden="true"
          exit={reduced ? REDUCED_OUT : { scaleY: 0, transition: { duration: 0.22, ease: EASE.paper } }}
        >
          <path d={`M6 0 V${strand}`} stroke="#2B1B12" strokeWidth="5" strokeLinecap="round" />
          <path d={`M6 0 V${strand}`} stroke="#C29A6B" strokeWidth="3" strokeLinecap="round" />
          <path d={`M6 0 V${strand}`} stroke="#7A4E33" strokeWidth="3" strokeDasharray="3 2" />
        </motion.svg>
        <motion.div
          className="pa-tag__fall"
          exit={reduced ? REDUCED_OUT : { y: 170, rotate: 20, opacity: 0, transition: { duration: 0.5, ease: EASE.drop } }}
        >
          <div className="pa-tag__shaker" ref={shaker}>
            <motion.div
              className="pa-tag__hang"
              initial={reduced ? { rotate: rest } : { rotate: 12 + rest }}
              animate={
                reduced
                  ? { rotate: rest }
                  : { rotate: [12 + rest, -8 + rest, 4 + rest, -2 + rest, rest], transition: { duration: 1.2, ease: 'easeInOut', times: [0, 0.28, 0.55, 0.8, 1] } }
              }
            >
              {/* knot and loop through the eyelet; the swing pivots at the knot */}
              <svg className="pa-tag__loop" width="40" height="44" viewBox="0 0 40 44" aria-hidden="true">
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 4 C 10 14 9 30 17 39 C 19 41 21 41 23 39 C 31 30 30 14 20 4" stroke="#2B1B12" strokeWidth="5" />
                  <path d="M20 4 C 10 14 9 30 17 39 C 19 41 21 41 23 39 C 31 30 30 14 20 4" stroke="#C29A6B" strokeWidth="3" />
                  <path d="M20 4 C 10 14 9 30 17 39" stroke="#7A4E33" strokeWidth="3" strokeDasharray="3 2" />
                  <path d="M20 0 V 5" stroke="#2B1B12" strokeWidth="5" />
                  <path d="M20 0 V 5" stroke="#C29A6B" strokeWidth="3" />
                  <circle cx="20" cy="5" r="3.6" fill="#C29A6B" stroke="#2B1B12" strokeWidth="1.8" />
                </g>
              </svg>
              <div className="pa-tag__card">
                <span className="pa-paper-shadow pa-tag__shadow" aria-hidden="true" />
                <div className="pa-tag__face">
                  <span className="pa-tag__eyelet" aria-hidden="true" />
                  <span className="pa-tag__cut" aria-hidden="true">
                    <Icon name="scissors" size={18} />
                  </span>
                  <h2 className="pa-tag__title" id={titleId}>
                    {content.title}
                  </h2>
                  {content.body ? <p className="pa-tag__body">{content.body}</p> : null}
                  <StampRow className="pa-tag__acts" actions={content.actions} onPress={act} ink="burgundy" size="sm" />
                </div>
                <button type="button" className="pa-x pa-tag__x" aria-label="Close" data-chaos-safe="" onClick={close}>
                  <InkX size={16} wobble weight={2.6} />
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
