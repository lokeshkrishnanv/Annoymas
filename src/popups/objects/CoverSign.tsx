import { motion } from 'framer-motion';
import { useEffect, useId } from 'react';
import { usePopupBServices } from './b/services';
import { PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, usePaper, useReduced } from './b/shared';
import type { PopupObjectProps, RectLike } from './b/types';

/*
 * `cover`: the cover sign (spec 7.6, 10.6 P12). Owner: popups-b.
 * A kraft card hung on twine from a nail over a non-essential element ("RESERVED FOR SANTA" or
 * "OUT TO LUNCH", "Back in 4 seconds"). It swings in on a pendulum and is lifted away.
 * The layer places the root at coverSignBox(target); the card sizes itself from `target`.
 */

export interface CoverSignProps extends PopupObjectProps {
  /** Ultra wording. Default "RESERVED FOR SANTA". */
  text?: string;
  /** Shantell note. Default "Back in 4 seconds". */
  note?: string;
  /** The covered element's rect. The card is target + 12 px (min 160 x 76). Without it the card is 200 x 90. */
  target?: RectLike | null;
}

const MIN_W = 160;
const MIN_H = 76;
const MAX_W = 360;
const MAX_H = 180;

/** Card size for a target: 6 px of margin on every side (spec 7.6 "target + 12 px"), clamped to a legible sign. */
export function coverSignSize(target?: RectLike | null): { width: number; height: number } {
  if (!target) return { width: 200, height: 90 };
  return {
    width: Math.round(Math.min(MAX_W, Math.max(MIN_W, target.width + 12))),
    height: Math.round(Math.min(MAX_H, Math.max(MIN_H, target.height + 12))),
  };
}

/** Where the layer should place the root (viewport coordinates), centred over the target. */
export function coverSignBox(target: RectLike): RectLike {
  const { width, height } = coverSignSize(target);
  return {
    x: Math.round(target.x + target.width / 2 - width / 2),
    y: Math.round(target.y + target.height / 2 - height / 2),
    width,
    height,
  };
}

export function CoverSign({ id, text = 'RESERVED FOR SANTA', note = 'Back in 4 seconds', target, onClose, className, style }: CoverSignProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const { rot } = usePaper(id, 1.2);
  const { width, height } = coverSignSize(target);
  const small = width < 200 || height < 86;
  const textId = useId();

  useEffect(() => {
    if (!reduced) sfx.sound('creak');
  }, [reduced, sfx]);

  return (
    <motion.aside
      data-popup="cover"
      role="dialog"
      aria-modal="false"
      aria-labelledby={textId}
      className={className ? `pb-cover ${className}` : 'pb-cover'}
      style={{ width, height, transformOrigin: '50% -30px', ...style }}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, y: -26, rotate: 12 }}
      animate={reduced ? { opacity: 1, y: 0, rotate: rot } : { opacity: 1, y: 0, rotate: [12, -8, 4, -2, rot] }}
      exit={reduced ? REDUCED_EXIT : { opacity: 0, y: -56, rotate: rot - 3, transition: { duration: 0.28, ease: 'easeIn' } }}
      transition={
        reduced
          ? REDUCED_TRANSITION
          : { opacity: { duration: 0.12 }, y: { duration: 0.28, ease: 'easeOut' }, rotate: { duration: 1.2, times: [0, 0.28, 0.55, 0.8, 1], ease: 'easeInOut' } }
      }
    >
      <svg className="pb-cover__hang" width="120" height="34" viewBox="0 0 120 34" aria-hidden="true" focusable="false">
        <g fill="none" strokeLinecap="round">
          <path d="M60 5 L60 33" stroke="#2B1B12" strokeWidth="5" />
          <path d="M60 5 L60 33" stroke="#C29A6B" strokeWidth="3" />
          <path d="M60 5 L60 33" stroke="#3B2618" strokeWidth="1" strokeDasharray="3 2" />
        </g>
        <circle cx="60" cy="5" r="4.2" fill="#7C5A24" stroke="#2B1B12" strokeWidth="1.5" />
        <path d="M57.8 3.6 a2.4 2.4 0 0 1 3 -0.8" fill="none" stroke="#DDBA72" strokeWidth="1.2" />
      </svg>
      <div className="pb-cover__card">
        <span className="pb-cover__eyelet" aria-hidden="true" />
        <p id={textId} className={small ? 'pb-cover__text is-small' : 'pb-cover__text'}>
          {text}
        </p>
        <p className="pb-cover__note hand">{note}</p>
        <PopupX onClick={() => onClose('x')} className="pb-x--sign" />
      </div>
    </motion.aside>
  );
}
