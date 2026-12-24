import { animate, createTimeline, type JSAnimation, type Timeline } from 'animejs';
import { motion } from 'framer-motion';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { KeyCap } from '../../ui';
import { Icon } from '../../art/Icon';
import { DanglingLegs } from './b/art';
import { usePopupBServices } from './b/services';
import { PaperShadow, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, formatClock, usePaper, useReduced } from './b/shared';
import type { PopupObjectProps, RectLike } from './b/types';

/*
 * `calling-card`: S4, the popup that wants attention (spec 7.6, 10.8 S4). Owner: popups-b.
 * Stage 1 knocks twice ("HELLO?"), stage 2 tilts and knocks harder ("ARE YOU IGNORING ME?"), stage 3
 * slumps, shrinks to 180 x 84 and slides to sit on `seat` with its legs swinging and a stopwatch
 * counting how long it has been ignored. The layer drives `stage` (+2500 ms beats, input jumps to 3
 * with `interrupted`) and sets `fine` for the last 800 ms before its 12 s auto-close.
 */

export const CALLING_CARD_COPY = {
  hello: 'HELLO?',
  ignoring: 'ARE YOU IGNORING ME?',
  sit: 'OKAY. I’LL JUST SIT HERE.',
  here: 'OH. YOU’RE HERE. OKAY. I’LL JUST SIT HERE.',
  bearer: 'The bearer requests your attention.',
  go: 'YOU CAN GO NOW',
  fine: '...fine.',
};

export type CallingCardCopy = typeof CALLING_CARD_COPY;
export type CallingCardStage = 1 | 2 | 3;

export interface CallingCardProps extends PopupObjectProps {
  stage: CallingCardStage;
  /** Stage 3 reached because the visitor moved during stages 1 to 2: "OH. YOU'RE HERE. OKAY..." */
  interrupted?: boolean;
  /** The last 800 ms before the auto-close: the card says "...fine." */
  fine?: boolean;
  /**
   * Where it sits at stage 3 (viewport coordinates): the card's bottom edge lands on this rect's top edge,
   * centred on it. Desktop: the right half of the dock zone's top edge. Mobile: the dock rail's right end.
   * A getter is read at the moment it sits. Without a seat it slumps where it is.
   */
  seat?: RectLike | (() => RectLike | null) | null;
  copy?: Partial<CallingCardCopy>;
}

export function CallingCard({ id, stage, interrupted = false, fine = false, seat, copy: copyIn, onClose, className, style }: CallingCardProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const { rot, deckle } = usePaper(id, 1.5);
  const copy = { ...CALLING_CARD_COPY, ...copyIn };
  const moverRef = useRef<HTMLDivElement>(null);
  const knockRef = useRef<HTMLDivElement>(null);
  const seatRef = useRef(seat);
  seatRef.current = seat;
  const [sitMs, setSitMs] = useState(0);
  const sitting = stage === 3;
  const shoutId = useId();

  // Knocks (stages 1 and 2) and the slump (stage 3), on the inner knocker only.
  useEffect(() => {
    const el = knockRef.current;
    if (!el) return;
    const knocks = stage === 1 ? 2 : stage === 2 ? 3 : 0;
    const timers: number[] = [];
    for (let k = 0; k < knocks; k++) timers.push(window.setTimeout(() => sfx.sound('knock'), (stage === 1 ? 0 : 240) + k * (stage === 1 ? 260 : 230)));
    if (reduced) {
      el.style.transform = stage === 3 ? 'rotate(3deg)' : stage === 2 ? 'rotate(4deg)' : '';
      return () => timers.forEach((t) => window.clearTimeout(t));
    }
    let tl: Timeline | null = null;
    if (stage === 1) {
      tl = createTimeline();
      for (let k = 0; k < 2; k++) {
        tl.add(el, { scale: [{ to: 1.06, duration: 100, ease: 'out(2)' }, { to: 1, duration: 100, ease: 'in(2)' }] }, k * 260);
      }
    } else if (stage === 2) {
      tl = createTimeline();
      tl.add(el, { rotate: { to: 4, duration: 220, ease: 'out(3)' } }, 0);
      for (let k = 0; k < 3; k++) {
        tl.add(el, { x: [{ to: 3, duration: 40 }, { to: -3, duration: 60 }, { to: 0, duration: 45 }], scale: [{ to: 1.04, duration: 60 }, { to: 1, duration: 85 }] }, 240 + k * 230);
      }
    } else {
      tl = createTimeline();
      tl.add(el, { rotate: [{ to: 12, duration: 220, ease: 'out(2)' }, { to: 3, duration: 520, ease: 'inOut(2)' }], scale: [{ from: 1.18, to: 1, duration: 460, ease: 'out(3)' }] }, 0);
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      tl?.cancel();
    };
  }, [stage, reduced, sfx]);

  // Stage 3: slide the whole card onto its seat. Measured after the compact layout is in the DOM.
  useLayoutEffect(() => {
    const el = moverRef.current;
    if (!el || !sitting) return;
    const target = typeof seatRef.current === 'function' ? seatRef.current() : seatRef.current;
    if (!target) return;
    el.style.transform = '';
    const r = el.getBoundingClientRect();
    const card = el.querySelector<HTMLElement>('.pb-cc__card');
    const cardBottom = card ? card.getBoundingClientRect().top + card.offsetHeight : r.bottom;
    const dx = Math.round(target.x + target.width / 2 - (r.left + r.width / 2));
    const dy = Math.round(target.y - cardBottom);
    if (reduced) {
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      return;
    }
    const a: JSAnimation = animate(el, { x: dx, y: dy, duration: 640, delay: 160, ease: 'inOut(3)' });
    return () => {
      a.cancel();
    };
  }, [sitting, reduced]);

  // How long it has been sitting there, ignored. Counts in reduced motion too (time, not motion).
  useEffect(() => {
    if (!sitting) return;
    const t0 = performance.now();
    setSitMs(0);
    const iv = window.setInterval(() => setSitMs(performance.now() - t0), 250);
    return () => window.clearInterval(iv);
  }, [sitting]);

  const shout = sitting ? (fine ? copy.fine : interrupted ? copy.here : copy.sit) : stage === 2 ? copy.ignoring : copy.hello;

  return (
    <motion.aside
      data-popup="calling-card"
      data-stage={stage}
      role="dialog"
      aria-modal="false"
      aria-labelledby={shoutId}
      className={className ? `pb-cc ${className}` : 'pb-cc'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? REDUCED_EXIT : { opacity: 0, y: 12, transition: { duration: 0.2, ease: 'easeIn' } }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.3, ease: 'easeOut' }}
    >
      <div ref={moverRef} className="pb-cc__mover">
        <div ref={knockRef} className="pb-cc__knock" style={{ rotate: `${rot}deg` }}>
          {sitting ? (
            <span className="pb-cc__watch tabular" aria-label={`Ignored for ${formatClock(sitMs)}`}>
              <Icon name="stopwatch" size={14} />
              <span aria-hidden="true">{formatClock(sitMs)}</span>
            </span>
          ) : null}
          <div className={sitting ? 'pb-cc__card is-sitting' : 'pb-cc__card'}>
            <PaperShadow clip={deckle} dx={3} dy={4} />
            <div className="pb-cc__paper" style={{ clipPath: deckle }}>
              <p id={shoutId} className={`pb-cc__shout${fine && sitting ? ' is-fine' : ''}${interrupted && sitting && !fine ? ' is-long' : ''}`}>{shout}</p>
              {sitting ? (
                <KeyCap className="pb-cc__go" data-autofocus="" onClick={() => onClose('action')}>
                  {copy.go}
                </KeyCap>
              ) : (
                <p className="pb-cc__bearer">{copy.bearer}</p>
              )}
            </div>
            <PopupX onClick={() => onClose('x')} className="pb-x--card" />
          </div>
          {sitting ? <DanglingLegs className={reduced ? 'pb-cc__legs is-still' : 'pb-cc__legs'} /> : null}
        </div>
      </div>
    </motion.aside>
  );
}
