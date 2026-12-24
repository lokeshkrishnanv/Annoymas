import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useState } from 'react';
import { Tinsel } from '../../art/characters/Tinsel';
import { StampButton } from '../../ui';
import { BrassTack } from './b/art';
import { usePopupBServices } from './b/services';
import { EASE_PAPER, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, usePaper, useReduced } from './b/shared';
import type { PopupObjectProps } from './b/types';

/*
 * `wanted`: S3's BLAME THE ELF result (spec 10.8 S3). Owner: popups-b.
 * The CHRISTMAS.EXE window is replaced in place by a buff WANTED poster: Tinsel's mugshot (smug,
 * placard "Q.A. 001") against a height chart, four brass tacks, Ultra WANTED, red FOR: EVERYTHING and
 * "Reward: one cookie". Tinsel storms in from the left (two stomps, 600 ms) with his two lines, 2.2 s apart.
 * OK closes (onClose('action')); the layer then offers the tin medal "Professional Blamer" if a slot is free.
 */

export const WANTED_COPY = {
  wanted: 'WANTED',
  charge: 'FOR: EVERYTHING',
  reward: 'Reward: one cookie',
  placard: 'Q.A. 001',
  line1: 'Excuse me? I was on my lunch break.',
  line2: 'Fine. It was me. I pressed every key at once.',
  ok: 'OK',
  name: 'Tinsel, Q.A.',
};

export type WantedCopy = typeof WANTED_COPY;

export interface WantedPosterProps extends PopupObjectProps {
  copy?: Partial<WantedCopy>;
  /** When Tinsel storms in after the poster lands. Default 450 ms. */
  stormDelayMs?: number;
  /** Gap between his two lines. Default 2200 ms (spec). */
  lineGapMs?: number;
}

const CHART = ['4 FT', '3 FT', '2 FT'];

export function WantedPoster({ id, copy: copyIn, stormDelayMs = 450, lineGapMs = 2200, onClose, className, style }: WantedPosterProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const titleId = useId();
  const { rot } = usePaper(id, 1.8);
  const copy = { ...WANTED_COPY, ...copyIn };
  const [beat, setBeat] = useState<0 | 1 | 2 | 3>(0);

  // 0 poster only, 1 Tinsel storming in, 2 first line, 3 second line.
  useEffect(() => {
    const walk = reduced ? 0 : 640;
    const ts = [
      window.setTimeout(() => setBeat(1), stormDelayMs),
      window.setTimeout(() => setBeat(2), stormDelayMs + walk + 120),
      window.setTimeout(() => setBeat(3), stormDelayMs + walk + 120 + lineGapMs),
    ];
    if (!reduced) {
      ts.push(window.setTimeout(() => sfx.sound('thud'), stormDelayMs + 300));
      ts.push(window.setTimeout(() => sfx.sound('thud'), stormDelayMs + 600));
    }
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [reduced, stormDelayMs, lineGapMs, sfx]);

  const line = beat === 3 ? copy.line2 : copy.line1;

  return (
    <motion.section
      data-popup="wanted"
      role="alertdialog"
      aria-labelledby={titleId}
      className={className ? `pb-wanted ${className}` : 'pb-wanted'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, scale: 1.08, rotate: rot - 4 }}
      animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
      exit={reduced ? REDUCED_EXIT : { opacity: 0, y: 16, transition: { duration: 0.2, ease: 'easeIn' } }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.22, ease: [0.6, 0, 0.9, 0.3] }}
    >
      <div className="pb-wanted__poster" style={{ rotate: `${rot}deg` }}>
        <BrassTack className="pb-wanted__tack pb-wanted__tack--tl" />
        <BrassTack className="pb-wanted__tack pb-wanted__tack--tr" />
        <BrassTack className="pb-wanted__tack pb-wanted__tack--bl" />
        <BrassTack className="pb-wanted__tack pb-wanted__tack--br" />
        <PopupX onClick={() => onClose('x')} className="pb-x--poster" />
        <div className="pb-wanted__rule">
          <h2 id={titleId} className="pb-wanted__title">
            {copy.wanted}
          </h2>
          <div className="pb-wanted__mug" aria-hidden="true">
            <div className="pb-wanted__chart">
              {CHART.map((c) => (
                <span key={c} className="pb-wanted__mark">
                  <span>{c}</span>
                </span>
              ))}
            </div>
            <Tinsel mood="smug" pose="bust" size={150} className="pb-wanted__bust" />
            <span className="pb-wanted__placard">{copy.placard}</span>
          </div>
          <p className="pb-wanted__charge">{copy.charge}</p>
          <p className="pb-wanted__reward">{copy.reward}</p>
          <div className="pb-wanted__foot">
            <StampButton variant="solid" data-autofocus="" onClick={() => onClose('action')}>
              {copy.ok}
            </StampButton>
          </div>
        </div>
      </div>

      <div className="pb-wanted__stage" aria-live="polite">
        {beat >= 1 ? (
          <motion.div
            className="pb-wanted__elf"
            initial={reduced ? { opacity: 0 } : { x: -190, y: 0 }}
            animate={reduced ? { opacity: 1 } : { x: [-190, -96, -96, 0, 0], y: [0, -10, 0, -10, 0] }}
            transition={reduced ? { duration: 0.15 } : { duration: 0.6, times: [0, 0.4, 0.5, 0.9, 1], ease: 'linear' }}
          >
            <Tinsel mood={beat === 3 ? 'wink' : 'judge'} pose={beat === 3 ? 'down' : 'crossed'} size={132} talking={beat >= 2 && !reduced} />
          </motion.div>
        ) : null}
        <AnimatePresence mode="wait">
          {beat >= 2 ? (
            <motion.div
              key={line}
              className="pb-balloon"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: reduced ? 0.15 : 0.22, ease: EASE_PAPER }}
            >
              <span className="pb-balloon__name">{copy.name}</span>
              <p className="pb-balloon__text hand">{line}</p>
              <svg className="pb-balloon__tail" width="24" height="20" viewBox="0 0 24 20" aria-hidden="true" focusable="false">
                <path d="M22 1 C14 6 8 10 1 18 C9 15 16 13 23 12" fill="#FBF6EA" stroke="#2B1B12" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
