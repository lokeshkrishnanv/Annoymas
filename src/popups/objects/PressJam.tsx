import { motion } from 'framer-motion';
import { useEffect, useId, useRef } from 'react';
import { Icon } from '../../art/Icon';
import { PlatenPress } from '../../art/props/PlatenPress';
import { TextLink } from '../../ui';
import { usePopupBServices } from './b/services';
import { EASE_PAPER, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, TypedText, formatTenths, usePaper, useReduced, useTyped } from './b/shared';
import type { PopupObjectProps } from './b/types';

/*
 * `press`: the press-jam card (spec 7.6, 7.10, 10.12 L10). Owner: popups-b.
 * A snow sheet with a 64 px platen press that thumps on every step, the ink strip, the percent in Ultra
 * and the typed status. The engine's progress() drives it through `progress`; the card only draws it.
 * During the hang it shows exactly "99%" whatever `value` says, plus the stopwatch chip.
 */

export type PressPhase = 'climb' | 'backslide' | 'hang' | 'done';

export interface PressProgressView {
  /** 0 to 98 during the climb and the backslide (whole numbers; CRITIC 31: never 99 before the hang). Ignored in 'hang' (always 99) and 'done' (100). */
  value: number;
  phase: PressPhase;
  /** The typed status line: a climb line, "OOPS. WRONG PAGE.", the rotating hang line, or the result on 'done'. */
  line: string;
  /** Milliseconds since the first frame that showed 99. Drives the stopwatch chip and the 1 px twitch at +5 s. */
  hangElapsedMs: number;
}

export interface PressJamProps extends PopupObjectProps {
  /** Fell 26 px title, e.g. "Printing your Christmas (2.4 GB)". */
  title: string;
  /** Printed in snow Special Elite inside the cocoa ink of the strip, e.g. "DOWNLOADING CHRISTMAS SPIRIT". */
  task: string;
  progress: PressProgressView;
  /** Kicker above the title. Default "Please wait · the press is running". */
  kicker?: string;
  /**
   * Fires once, in the animation frame after the first commit that shows 99 (CRITIC 31: the hang clock
   * starts at the first painted 99). The argument is performance.now() at that frame.
   */
  onFirstPaint99?: (t: number) => void;
}

const STAMP_WORD = 'PRINTED.';

export function PressJam({ id, title, task, progress, kicker = 'Please wait · the press is running', onFirstPaint99, onClose, className, style }: PressJamProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const titleId = useId();
  const { rot } = usePaper(id, 1.2);
  const { phase, value, line, hangElapsedMs } = progress;
  const shown = phase === 'hang' ? 99 : phase === 'done' ? 100 : Math.max(0, Math.min(98, Math.round(value)));
  const jammed = phase === 'hang';
  const done = phase === 'done';
  const twitch = jammed && hangElapsedMs >= 5000;

  const typed = useTyped(line, 28, {
    onChar: (i) => {
      if (i % 3 === 1) sfx.sound('clack');
    },
  });

  // One thump of the press per visible step of the climb (spec 7.6: "a 64 px press icon that thumps per step").
  const pressRef = useRef<HTMLSpanElement>(null);
  const lastShown = useRef(shown);
  useEffect(() => {
    if (lastShown.current === shown) return;
    lastShown.current = shown;
    if (reduced || jammed || done) return;
    pressRef.current?.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }],
      { duration: 110, easing: 'steps(2, end)' },
    );
  }, [shown, reduced, jammed, done]);

  // The jam lands: one clunk and a 300 ms local shake of the press only (spec 9.3 Press jam).
  useEffect(() => {
    if (!jammed) return;
    sfx.sound('clunk');
    if (reduced) return;
    pressRef.current?.animate(
      [
        { transform: 'translate(0, 0)' },
        { transform: 'translate(-2px, 1px)' },
        { transform: 'translate(2px, -1px)' },
        { transform: 'translate(-1px, 1px)' },
        { transform: 'translate(0, 0)' },
      ],
      { duration: 300, easing: 'steps(4, end)' },
    );
  }, [jammed, reduced, sfx]);

  useEffect(() => {
    if (done) sfx.sound('stamp');
  }, [done, sfx]);

  const painted99 = useRef(false);
  const onPaintRef = useRef(onFirstPaint99);
  onPaintRef.current = onFirstPaint99;
  useEffect(() => {
    if (!jammed || painted99.current) return;
    const raf = requestAnimationFrame((t) => {
      painted99.current = true;
      onPaintRef.current?.(t);
    });
    return () => cancelAnimationFrame(raf);
  }, [jammed]);

  const inkClip = `inset(0 ${100 - shown}% 0 0)`;

  return (
    <motion.section
      data-popup="press"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className={className ? `pb-press ${className}` : 'pb-press'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, y: 12, rotate: rot }}
      animate={{ opacity: 1, y: 0, rotate: rot }}
      exit={reduced ? REDUCED_EXIT : { opacity: 0, y: 10, transition: { duration: 0.18, ease: 'easeIn' } }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.26, ease: EASE_PAPER }}
    >
      <PopupX onClick={() => onClose('x')} className="pb-x--corner" />
      <div className="pb-press__head">
        <span ref={pressRef} className={jammed ? 'pb-press__icon is-jammed' : 'pb-press__icon'}>
          <PlatenPress size={64} state={jammed ? 'jammed' : done ? 'idle' : 'running'} />
        </span>
        <div>
          <p className="pb-press__kicker">{done ? 'The press has stopped' : kicker}</p>
          <h2 id={titleId} className="pb-press__title">
            {title}
          </h2>
        </div>
      </div>

      <div className="pb-strip-wrap">
        <div
          className={twitch ? 'pb-strip pb-strip--twitch' : 'pb-strip'}
          role="progressbar"
          aria-label={task}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
          aria-valuetext={`${shown} percent`}
        >
          <span className="pb-strip__task" aria-hidden="true">
            {task}
          </span>
          <span className="pb-strip__ink" style={{ clipPath: inkClip }} aria-hidden="true">
            <span className="pb-strip__task pb-strip__task--snow">{task}</span>
          </span>
        </div>
        {jammed ? <span className="pb-strip__jam" aria-hidden="true" /> : null}
        {done ? (
          <motion.span
            className="pb-press__stamp"
            aria-hidden="true"
            initial={reduced ? { opacity: 0 } : { scale: 1.6, rotate: -2, opacity: 0 }}
            animate={{ scale: 1, rotate: -9, opacity: 1 }}
            transition={reduced ? { duration: 0.15 } : { duration: 0.14, ease: [0.6, 0, 0.9, 0.3] }}
          >
            {STAMP_WORD}
          </motion.span>
        ) : null}
      </div>

      <div className="pb-press__row">
        <p className="pb-press__status">
          <TypedText text={line} count={typed} caret />
        </p>
        <span className="pb-press__pct tabular" aria-hidden="true">
          {shown}%
        </span>
      </div>

      <div className="pb-press__foot">
        {jammed ? (
          <span className="pb-chip" role="timer" aria-label={`Time at 99 percent: ${formatTenths(hangElapsedMs)} seconds`}>
            <Icon name="stopwatch" size={18} />
            <span className="tabular" aria-hidden="true">
              TIME AT 99%: {formatTenths(hangElapsedMs)} S
            </span>
          </span>
        ) : (
          <span />
        )}
        <TextLink standalone className="pb-press__stop" data-chaos-safe="" onClick={() => onClose('stop')}>
          Stop the press
        </TextLink>
      </div>
    </motion.section>
  );
}
