import { motion } from 'framer-motion';
import { useEffect, useId, useState } from 'react';
import { polar } from '../../art/geometry';
import { GoldTassel } from './a/marks';
import { EASE, useExitCue } from './a/motion';
import { TypeKey, useCue, useDismiss, useLatest, useReduced } from './a/shared';
import type { PopupObjectBase } from './a/types';

/*
 * Intermission (spec 7.6 `intermission`, P16): full screen and exclusive. Two burgundy velvet panels
 * close from the sides (900 ms ease-curtain), the valance drops, and a night intertitle card with an
 * ornate snow double border shows the title and a film-leader countdown (5 to 1). Exit: the curtains
 * reopen (700 ms). Reduced motion: the curtains switch with a 150 ms fade and the leader does not sweep.
 * Close: the gold tassel x (44 px) and the "Skip intermission" key (onAction('skip')); Escape is the layer's.
 * The root fills its container: the layer gives it a fixed full-viewport slot at z 70.
 */

export interface IntermissionContent {
  /** Ultra title ("MANDATORY SNOW BREAK"). */
  title: string;
  /** Fell italic message. */
  message: string;
  /** Kicker. Default "Intermission". */
  kicker?: string;
}

export interface IntermissionProps extends PopupObjectBase {
  content: IntermissionContent;
  /** First number of the leader. Default 5. */
  from?: number;
  /** Milliseconds per number. Default 860, so 5 to 1 ends at 5.2 s including the 900 ms close. */
  stepMs?: number;
  /** The leader ran out (the layer may auto-dismiss here, or keep its own 5.2 s timer). */
  onCountdownEnd?: () => void;
}

const CLOSE_MS = 900;

function wedge(frac: number): string {
  if (frac <= 0) return '';
  if (frac >= 1) return 'M60 6 A54 54 0 1 1 59.99 6 Z';
  const end = polar(60, 60, 54, frac * 360);
  const large = frac > 0.5 ? 1 : 0;
  return `M60 60 L60 6 A54 54 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

/** Film-leader countdown: snow ring, crosshair, a stepped wedge (12 steps a number), Ultra numerals. */
function Leader({ from, stepMs, startMs, reduced, onTick, onEnd }: { from: number; stepMs: number; startMs: number; reduced: boolean; onTick: () => void; onEnd: () => void }) {
  const [state, setState] = useState({ n: from, step: 0 });
  const tick = useLatest(onTick);
  const end = useLatest(onEnd);
  useEffect(() => {
    setState({ n: from, step: 0 });
    let n = from;
    let step = 0;
    let iv = 0;
    const perStep = stepMs / 12;
    const start = window.setTimeout(() => {
      tick.current();
      iv = window.setInterval(() => {
        step += 1;
        if (step >= 12) {
          step = 0;
          n -= 1;
          if (n < 1) {
            window.clearInterval(iv);
            setState({ n: 1, step: 12 });
            end.current();
            return;
          }
          tick.current();
        }
        setState({ n, step });
      }, perStep);
    }, startMs);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(iv);
    };
  }, [from, stepMs, startMs, tick, end]);

  return (
    <div className="pa-int__leader" aria-hidden="true">
      <svg viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="58" fill="#1C120C" />
        {!reduced ? <path d={wedge(state.step / 12)} fill="#FBF6EA" opacity=".22" /> : null}
        <g fill="none" stroke="#FBF6EA" strokeLinecap="round">
          <circle cx="60" cy="60" r="54" strokeWidth="3" />
          <circle cx="60" cy="60" r="43" strokeWidth="1.5" />
          <path d="M60 2 V118 M2 60 H118" strokeWidth="1.3" opacity=".75" />
        </g>
      </svg>
      <span className="pa-int__num">{state.n}</span>
    </div>
  );
}

function VelvetPanel({ side }: { side: 'left' | 'right' }) {
  const folds = [14, 46, 80, 112, 146, 178];
  return (
    <svg className="pa-int__velvet" viewBox="0 0 200 600" preserveAspectRatio="none" aria-hidden="true" style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}>
      <rect width="200" height="600" fill="#6B1E2B" />
      {folds.map((x, i) => (
        <path
          key={x}
          d={`M${x} 0 C ${x + 7} 150 ${x - 7} 330 ${x + 3} 600`}
          fill="none"
          stroke={i % 2 ? '#8A2B3B' : '#4A1520'}
          strokeWidth={i % 2 ? 5 : 11}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path d="M198 0 V600" stroke="#4A1520" strokeWidth="14" vectorEffect="non-scaling-stroke" />
      <path d="M200 0 V600" stroke="#2B1B12" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d="M0 594 H200" stroke="#B98A3E" strokeWidth="12" strokeDasharray="2.5 3.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Valance() {
  const n = 12;
  const w = 1440 / n;
  const ltr = Array.from({ length: n }, (_, i) => `Q ${i * w + w / 2} 108 ${(i + 1) * w} 70`).join(' ');
  const rtl = Array.from({ length: n }, (_, i) => `Q ${1440 - i * w - w / 2} 108 ${1440 - (i + 1) * w} 70`).join(' ');
  return (
    <svg className="pa-int__valance-art" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 0 H1440 V70 ${rtl} Z`} fill="#6B1E2B" />
      <path d={`M0 70 ${ltr}`} fill="none" stroke="#4A1520" strokeWidth="10" vectorEffect="non-scaling-stroke" opacity=".6" />
      <path d={`M0 70 ${ltr}`} fill="none" stroke="#B98A3E" strokeWidth="12" strokeDasharray="2.5 3.5" vectorEffect="non-scaling-stroke" />
      <path d={`M0 70 ${ltr}`} fill="none" stroke="#2B1B12" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <path d="M0 40 H1440" stroke="#B98A3E" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      <path d="M0 40 H1440" stroke="#7C5A24" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
      <path d="M0 1 H1440" stroke="#2B1B12" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg className={`pa-int__corner ${className}`} width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
      <g fill="none" stroke="#FBF6EA" strokeLinecap="round" strokeWidth="1.6">
        <path d="M3 22 A 19 19 0 0 1 22 3" />
        <path d="M9 22 A 13 13 0 0 1 22 9" />
        <path d="M3 30 C 8 30 12 27 13 22 M30 3 C 30 8 27 12 22 13" />
      </g>
      <circle cx="16.5" cy="16.5" r="2.4" fill="#FBF6EA" />
    </svg>
  );
}

export function Intermission({ content, from = 5, stepMs = 860, onClose, onAction, onCue, onCountdownEnd, className, style }: IntermissionProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const titleId = useId();
  useExitCue(cue, reduced ? null : 'whoosh');
  useEffect(() => {
    if (!reduced) cue('whoosh');
  }, [reduced, cue]);

  const fade = { duration: 0.15, ease: 'linear' } as const;
  const panel = (side: 'left' | 'right') => (
    <motion.div
      className={`pa-int__panel pa-int__panel--${side}`}
      initial={reduced ? { opacity: 0 } : { x: side === 'left' ? '-102%' : '102%' }}
      animate={reduced ? { opacity: 1, transition: fade } : { x: '0%', transition: { duration: CLOSE_MS / 1000, ease: EASE.curtain } }}
      exit={reduced ? { opacity: 0, transition: fade } : { x: side === 'left' ? '-102%' : '102%', transition: { duration: 0.7, ease: EASE.curtain } }}
    >
      <VelvetPanel side={side} />
    </motion.div>
  );

  return (
    <div className={['pa-int', 'on-dark', className ?? ''].join(' ').trim()} style={style} data-popup="intermission" role="dialog" aria-labelledby={titleId}>
      {panel('left')}
      {panel('right')}
      <motion.div
        className="pa-int__valance"
        initial={reduced ? { opacity: 0 } : { y: '-100%' }}
        animate={reduced ? { opacity: 1, transition: fade } : { y: '0%', transition: { duration: 0.5, delay: 0.35, ease: EASE.drop } }}
        exit={reduced ? { opacity: 0, transition: fade } : { y: '-100%', transition: { duration: 0.45, ease: EASE.curtain } }}
      >
        <Valance />
        <motion.div
          className="pa-int__tassel-wrap"
          initial={reduced ? false : { rotate: 14 }}
          animate={reduced ? undefined : { rotate: [14, -9, 5, -2, 0], transition: { duration: 1.2, delay: 0.85, ease: 'easeInOut' } }}
        >
          <button type="button" className="pa-x pa-int__tassel" aria-label="Close" data-chaos-safe="" onClick={close}>
            <GoldTassel />
          </button>
        </motion.div>
      </motion.div>
      <motion.div
        className="pa-int__card"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={reduced ? { opacity: 1, transition: fade } : { opacity: 1, scale: 1, transition: { duration: 0.24, delay: 0.78, ease: EASE.paper } }}
        exit={{ opacity: 0, transition: { duration: 0.16 } }}
      >
        <Corner className="pa-int__corner--tl" />
        <Corner className="pa-int__corner--tr" />
        <Corner className="pa-int__corner--bl" />
        <Corner className="pa-int__corner--br" />
        <p className="pa-int__kicker">{content.kicker ?? 'Intermission'}</p>
        <h2 className="pa-int__title" id={titleId}>
          {content.title}
        </h2>
        <p className="pa-int__message">{content.message}</p>
        <Leader from={from} stepMs={stepMs} startMs={reduced ? 0 : CLOSE_MS} reduced={reduced} onTick={() => cue('leader')} onEnd={() => onCountdownEnd?.()} />
        <TypeKey className="pa-int__skip" onPress={() => act('skip')}>
          Skip intermission
        </TypeKey>
      </motion.div>
    </div>
  );
}
