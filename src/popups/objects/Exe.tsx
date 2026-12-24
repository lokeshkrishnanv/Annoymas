import { animate, motion } from 'framer-motion';
import { useEffect, useId, useRef } from 'react';
import { CrackedBauble, InkX } from './a/marks';
import { REDUCED_FROM, REDUCED_TO, useExitCue } from './a/motion';
import { BevelKey, useCue, useDismiss, useLatest, useReduced, useShake } from './a/shared';
import type { PopupAction, PopupObjectBase, ProgressView } from './a/types';

/*
 * CHRISTMAS.EXE (spec 7.6 `exe`, 10.8 S3): an inked system window in aged chrome with ink bevels,
 * a forest title bar and a cracked-bauble icon.
 * Entrance: glitch-in (position jumps 6, -4, 0 px over 180 ms plus a one-frame ghost copy offset 12 px
 * at 40%); the S3 error window then jolts 6 px twice (240 ms). Exit: instant, with a ding cue.
 * Stages (S3): 'error' (RETRY, BLAME THE ELF), 'retry' (retitled "Attempt 2 of 2", an inner press strip
 * driven by `progress`, the X stays live), 'safe-mode' (OK). Pass `content` for the P08 single errors.
 */

export type ExeStage = 'error' | 'retry' | 'safe-mode';

export interface ExeContent {
  /** Title bar text. Default "CHRISTMAS.EXE". */
  title?: string;
  /** Ultra 18 px headline. */
  headline: string;
  /** Franklin 15 px body. */
  body?: string;
  /** Small typed lines (Special Elite 13 px walnut). */
  lines?: string[];
  /** Bevel keys; the first gets the dotted default ring. */
  actions: PopupAction[];
}

/** The exact S3 copy for each stage (spec 10.8). Action values: 'retry', 'blame', 'ok'. */
export const EXE_S3: Record<ExeStage, ExeContent> = {
  error: {
    headline: 'CHRISTMAS.EXE has stopped working.',
    body: 'Reason: Excessive clicking detected.',
    lines: ['Faulting module: jingle.dll', 'Error code: NAUGHTY_OR_NICE_0x1225'],
    actions: [
      { label: 'Retry', value: 'retry' },
      { label: 'Blame the elf', value: 'blame' },
    ],
  },
  retry: {
    title: 'CHRISTMAS.EXE (Attempt 2 of 2)',
    headline: 'Retrying CHRISTMAS.EXE.',
    body: 'Please do not click anything festive.',
    lines: ['Faulting module: jingle.dll', 'Recovery module: also jingle.dll'],
    actions: [],
  },
  'safe-mode': {
    title: 'CHRISTMAS.EXE (Safe Mode)',
    headline: 'Retry failed successfully.',
    body: 'CHRISTMAS.EXE is now running in Safe Mode. Safe Mode is the same mode.',
    actions: [{ label: 'OK', value: 'ok' }],
  },
};

export interface ExeProps extends PopupObjectBase {
  /** P08 single errors ("Error 0xC00C1E: Cookie jar not found."). Omit to use the S3 copy for `stage`. */
  content?: ExeContent;
  /** S3 stage. Default 'error'. */
  stage?: ExeStage;
  /** Drives the inner press strip in the 'retry' stage. Printed exactly as given. */
  progress?: ProgressView;
  /** Increase by one to jolt the window (6 px twice, 240 ms). The 'retry' stage jolts on its own. */
  shake?: number;
}

/** "07.3" style readout for the time spent at 99%. */
function secs(ms: number): string {
  const s = Math.max(0, ms) / 1000;
  return (s < 10 ? '0' : '') + s.toFixed(1);
}

function PressStrip({ progress }: { progress: ProgressView }) {
  const v = Math.max(0, Math.min(100, Math.round(progress.value)));
  const hang = progress.phase === 'hang';
  return (
    <div className="pa-exe__press">
      <div
        className="pa-exe__strip"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        aria-valuetext={`${v}%, ${progress.line}`}
      >
        <span className="pa-exe__strip-label pa-exe__strip-label--under" aria-hidden="true">
          {progress.line}
        </span>
        <span className="pa-exe__ink" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} aria-hidden="true">
          <span className="pa-exe__strip-label">{progress.line}</span>
        </span>
        {hang ? <span className="pa-exe__jam" aria-hidden="true" /> : null}
      </div>
      <div className="pa-exe__readout">
        <span className="pa-exe__timer">{hang && typeof progress.hangMs === 'number' ? `TIME AT 99%: ${secs(progress.hangMs)} S` : '\u00a0'}</span>
        <span className="pa-exe__pct tabular">{v}%</span>
      </div>
    </div>
  );
}

export function Exe({ content, stage = 'error', progress, onClose, onAction, onCue, shake, className, style }: ExeProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close, act } = useDismiss(onClose, onAction);
  const headId = useId();
  const bodyId = useId();
  const win = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const copy = content ?? EXE_S3[stage];
  const title = copy.title ?? 'CHRISTMAS.EXE';
  const isS3 = !content;
  const reducedRef = useLatest(reduced);
  useShake(win, shake, 'jolt');
  useExitCue(cue, 'ding');

  // glitch-in: the window jumps 6, -4, 0 px; a ghost copy shows for one frame; S3 then jolts twice
  useEffect(() => {
    if (reducedRef.current) return;
    cue('buzz');
    const ctls: { stop: () => void }[] = [];
    if (win.current) {
      ctls.push(animate(win.current, { x: [6, -4, 0] }, { duration: 0.18, times: [0, 0.5, 1], ease: (t: number) => (t < 1 ? 0 : 1) }));
    }
    if (ghost.current) {
      ctls.push(animate(ghost.current, { opacity: [0.4, 0] }, { duration: 0.05, ease: (t: number) => (t < 1 ? 0 : 1) }));
    }
    let t = 0;
    if (isS3 && stage === 'error') {
      t = window.setTimeout(() => {
        if (win.current) ctls.push(animate(win.current, { x: [0, 6, -6, 6, -6, 0] }, { duration: 0.24, ease: 'linear' }));
      }, 220);
    }
    return () => {
      window.clearTimeout(t);
      ctls.forEach((c) => c.stop());
    };
    // entrance only: runs once per mount (twice under StrictMode, which the cleanup handles)
  }, []);

  // RETRY: the window shakes as it retitles itself
  const prevStage = useRef(stage);
  useEffect(() => {
    const before = prevStage.current;
    prevStage.current = stage;
    if (before === stage || reducedRef.current || !win.current) return;
    const c = animate(win.current, { x: [0, 6, -6, 5, -4, 0] }, { duration: 0.24, ease: 'linear' });
    return () => c.stop();
  }, [stage, reducedRef]);

  return (
    <motion.div
      className={['pa-exe', className ?? ''].join(' ').trim()}
      style={style}
      data-popup="exe"
      data-stage={isS3 ? stage : undefined}
      role="alertdialog"
      aria-labelledby={headId}
      aria-describedby={bodyId}
      initial={reduced ? REDUCED_FROM : false}
      animate={reduced ? REDUCED_TO : undefined}
    >
      <div className="pa-exe__ghost" ref={ghost} aria-hidden="true">
        <span />
      </div>
      <div className="pa-exe__win" ref={win}>
        <div className="pa-exe__bar">
          <svg className="pa-exe__bar-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5 L14.5 13.5 H1.5 Z" fill="#B98A3E" stroke="#FBF6EA" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M8 5.6 V9.4 M8 11.3 V11.4" stroke="#2B1B12" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="pa-exe__title">{title}</span>
          <button type="button" className="pa-x pa-exe__x" aria-label="Close" data-chaos-safe="" onClick={close}>
            <span className="pa-exe__x-box">
              <InkX size={10} weight={2.2} />
            </span>
          </button>
        </div>
        <div className="pa-exe__scroll">
          <div className="pa-exe__body">
            <CrackedBauble className="pa-exe__icon" size={50} />
            <div className="pa-exe__copy">
              <h2 className="pa-exe__headline" id={headId}>
                {copy.headline}
              </h2>
              <div id={bodyId}>
                {copy.body ? <p className="pa-exe__text">{copy.body}</p> : null}
                {copy.lines?.length ? (
                  <p className="pa-exe__code">
                    {copy.lines.map((l, i) => (
                      <span key={i}>{l}</span>
                    ))}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
          {isS3 && stage === 'retry' && progress ? (
            <motion.div
              className="pa-exe__grow"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1, transition: { duration: reduced ? 0.15 : 0.22 } }}
            >
              <PressStrip progress={progress} />
            </motion.div>
          ) : null}
        </div>
        {copy.actions.length ? (
          <div className="pa-exe__keys">
            {copy.actions.map((a, i) => (
              <BevelKey key={a.value} action={a} onPress={act} primary={i === 0} />
            ))}
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
