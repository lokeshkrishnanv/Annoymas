import { motion } from 'framer-motion';
import { useId } from 'react';
import { HatDoodle, InkX, ScribbleArrow } from './a/marks';
import { REDUCED_FROM, REDUCED_OUT, REDUCED_TO, stepsEase, useExitCue } from './a/motion';
import { useCue, useDismiss, useReduced, useTilt } from './a/shared';
import type { PopupObjectBase } from './a/types';

/*
 * Margin scribble (spec 7.6 `scribble`): no box, just Tinsel's pencil on the page with a hand-drawn
 * arrow and a mini hat doodle. Shantell 700 20 px, cocoa or red pencil, tilted up to 6deg.
 * Entrance: written on with a left-to-right clip-path wipe in steps(8) (500 ms, scratch cue).
 * Exit: erased with a 3-step jitter and fade (300 ms, rub cue). Close: a tiny drawn x, 32 px hit.
 */

export type ScribbleCorner = 'top-left' | 'top-right' | 'bottom-right';

export interface ScribbleContent {
  /** "psst.", "still here?", "nice click.", "rude." */
  text: string;
}

export interface ScribbleProps extends PopupObjectBase {
  content: ScribbleContent;
  /** The corner slot it is written in; the arrow points into the page. Default 'top-right'. */
  corner?: ScribbleCorner;
  /** Cocoa or red pencil. Default 'red'. */
  ink?: 'cocoa' | 'red';
  /** The page under it is dark: red pencil becomes Pencil #E07A68 and cocoa becomes snow. */
  onDark?: boolean;
  /** Tilt in degrees (default seeded, within 6). */
  tilt?: number;
}

const BASE_TILT: Record<ScribbleCorner, number> = { 'top-left': -4, 'top-right': 3.5, 'bottom-right': -3 };

export function Scribble({ id, content, corner = 'top-right', ink = 'red', onDark = false, tilt, onClose, onCue, className, style }: ScribbleProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close } = useDismiss(onClose);
  const rot = useTilt(id, BASE_TILT[corner], 2, tilt);
  const labelId = useId();
  useExitCue(cue, reduced ? null : 'rub');
  const colour = onDark ? (ink === 'red' ? '#E07A68' : '#FBF6EA') : ink === 'red' ? '#B23A30' : '#2B1B12';

  return (
    <motion.div
      className={['pa-scrib', `pa-scrib--${corner}`, onDark ? 'on-dark' : '', className ?? ''].join(' ').trim()}
      style={{ ...style, color: colour, rotate: `${rot}deg` }}
      data-popup="scribble"
      role="dialog"
      aria-modal="false"
      aria-labelledby={labelId}
      initial={reduced ? REDUCED_FROM : { clipPath: 'inset(-20px 100% -20px -20px)' }}
      animate={reduced ? REDUCED_TO : { clipPath: 'inset(-20px -20px -20px -20px)', transition: { duration: 0.5, ease: stepsEase(8) } }}
      exit={reduced ? REDUCED_OUT : { x: [0, 2, -2, 1], y: [0, -1, 1, 0], opacity: [1, 0.66, 0.33, 0], transition: { duration: 0.3, ease: stepsEase(1) } }}
      onAnimationStart={(def) => {
        if (!reduced && def && typeof def === 'object' && 'clipPath' in def) cue('scratch');
      }}
    >
      <div className="pa-scrib__line">
        <HatDoodle className="pa-scrib__hat" colour={colour} />
        <span className="pa-scrib__text" id={labelId}>
          {content.text}
        </span>
        <button type="button" className="pa-x pa-scrib__x" aria-label="Close" data-chaos-safe="" onClick={close}>
          <InkX size={13} wobble weight={2.2} colour={colour} />
        </button>
      </div>
      <ScribbleArrow className="pa-scrib__arrow" colour={colour} />
    </motion.div>
  );
}
