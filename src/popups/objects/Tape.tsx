import { motion, useIsPresent } from 'framer-motion';
import { useEffect, useId, useMemo, useRef } from 'react';
import { mulberry32, seedOf } from '../../art/geometry';
import { InkX } from './a/marks';
import { EASE, REDUCED_FROM, REDUCED_OUT, REDUCED_TO, useExitCue } from './a/motion';
import { useCue, useDismiss, useReduced, useTypedCount } from './a/shared';
import type { PopupObjectBase } from './a/types';

/*
 * Telegraph tape (spec 7.6 `tape`): buff strips with a serrated right end, one strip per STOP sentence
 * (at most 3). Entrance: the tape extends from the right edge while the letters type in steps, one
 * clatter cue per strip. Exit: torn off with a jagged left edge (200 ms). The X is a perforated
 * tear-off tab with a tiny x (28 px visual, 44 px hit).
 */

export interface TapeContent {
  /** Telegram copy in upper case; sentences end with STOP ("YOU HAVE 0 UNREAD PRESENTS STOP"). */
  text: string;
}

export interface TapeProps extends PopupObjectBase {
  content: TapeContent;
  /** Milliseconds per typed character (spec 9.3: 28). */
  msPerChar?: number;
}

type Token = { text: string; stop: boolean; start: number };
type Strip = { tokens: Token[]; start: number; end: number; tilt: number; nudge: number };

/** Split telegram copy into strips at STOP, merging into at most `max` strips. */
function toStrips(text: string, id: string, max = 3): Strip[] {
  const sentences: string[][] = [];
  let cur: string[] = [];
  for (const w of text.trim().split(/\s+/)) {
    cur.push(w);
    if (w === 'STOP') {
      sentences.push(cur);
      cur = [];
    }
  }
  if (cur.length) sentences.push(cur);
  while (sentences.length > max) {
    const last = sentences.pop() as string[];
    sentences[sentences.length - 1].push(...last);
  }
  const rnd = mulberry32(seedOf(id + ':tape'));
  let pos = 0;
  return sentences.map((ws, si) => {
    const tokens: Token[] = [];
    const start = pos;
    ws.forEach((w, i) => {
      const t = i < ws.length - 1 ? w + ' ' : w;
      tokens.push({ text: t, stop: w === 'STOP', start: pos });
      pos += t.length;
    });
    const strip = { tokens, start, end: pos, tilt: Number(((rnd() * 2 - 1) * 1).toFixed(2)), nudge: si === 0 ? 0 : Math.round(rnd() * 14) };
    pos += 1; // a beat between strips
    return strip;
  });
}

export function Tape({ id, content, onClose, onCue, msPerChar = 28, className, style }: TapeProps) {
  const reduced = useReduced();
  const cue = useCue(onCue);
  const { close } = useDismiss(onClose);
  const present = useIsPresent();
  const labelId = useId();
  const strips = useMemo(() => toStrips(content.text, id), [content.text, id]);
  const total = strips.length ? strips[strips.length - 1].end : 0;
  const count = useTypedCount(total, msPerChar, true, reduced);
  useExitCue(cue, 'tear');

  // one clatter cue each time a strip starts typing (spec 9.3: "3 square-wave ticks" per strip)
  const cued = useRef(-1);
  useEffect(() => {
    if (reduced) return;
    const idx = strips.findIndex((s) => count >= s.start && count < s.end);
    if (idx > cued.current) {
      cued.current = idx;
      cue('clatter');
    }
  }, [count, strips, reduced, cue]);

  return (
    <motion.div
      className={['pa-tape', present ? '' : 'pa-tape--torn', className ?? ''].join(' ').trim()}
      style={style}
      data-popup="tape"
      role="dialog"
      aria-modal="false"
      aria-labelledby={labelId}
      initial={reduced ? REDUCED_FROM : { opacity: 1, clipPath: 'inset(-12px -12px -12px 100%)' }}
      animate={reduced ? REDUCED_TO : { opacity: 1, clipPath: 'inset(-12px -12px -12px 0%)', transition: { duration: 0.26, ease: EASE.paper } }}
      exit={reduced ? REDUCED_OUT : { x: 44, y: -14, rotate: -4, opacity: 0, transition: { duration: 0.2, ease: EASE.paper } }}
    >
      <span className="pa-sr" id={labelId}>
        {content.text}
      </span>
      {strips.map((s, si) => (
        <div className="pa-tape__strip" key={si} style={{ rotate: `${s.tilt}deg`, marginRight: s.nudge }}>
          <span className="pa-paper-shadow pa-tape__shadow" aria-hidden="true" />
          <div className="pa-tape__paper" aria-hidden="true">
            {si === 0 ? (
              <span className="pa-tape__tab">
                <InkX size={11} weight={2.2} />
              </span>
            ) : null}
            <span className="pa-tape__text">
              {s.tokens.map((t, ti) => {
                const shown = Math.max(0, Math.min(t.text.length, count - t.start));
                return (
                  <span key={ti} className={t.stop ? 'pa-tape__stop' : undefined}>
                    {t.text.slice(0, shown)}
                    <span className="pa-tape__ghost">{t.text.slice(shown)}</span>
                  </span>
                );
              })}
            </span>
          </div>
          {si === 0 ? <button type="button" className="pa-x pa-tape__x" aria-label="Close" data-chaos-safe="" onClick={close} /> : null}
        </div>
      ))}
    </motion.div>
  );
}
