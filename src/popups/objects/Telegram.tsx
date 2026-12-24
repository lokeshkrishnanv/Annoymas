import { motion } from 'framer-motion';
import { Fragment, useEffect, useId, useMemo } from 'react';
import { usePopupBServices } from './b/services';
import { ActionRow, EASE_PAPER, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, seededList, usePaper, useReduced } from './b/shared';
import type { PopupAction, PopupObjectProps } from './b/types';

/*
 * `telegram`: the North Pole Telegraph Co. form (spec 7.6). Owner: popups-b.
 * A buff form, Ultra header, Fell SC "Received at the Workshop", and telegraph tape strips slapped on
 * one by one (scale 1.1 to 1, rotate within 1.5deg, with a clatter), each with a typed timestamp.
 */

export interface TelegramStrip {
  /** Uppercase telegram text; every "STOP" is printed in red Franklin. */
  text: string;
  /** Special Elite 12 px timestamp. Default derived from the strip index ("14.02"). */
  time?: string;
}

export interface TelegramProps extends PopupObjectProps {
  strips: Array<string | TelegramStrip>;
  /** Form number in the header. Default "1225". */
  formNo?: string;
  /** Office of origin. Default "NORTH POLE". */
  origin?: string;
  /** Default: one solid RECEIVED stamp. */
  actions?: PopupAction[];
  /** Milliseconds between slaps. Default 420. */
  stagger?: number;
}

const DEFAULT_ACTIONS: PopupAction[] = [{ value: 'received', label: 'RECEIVED', tone: 'solid' }];

function withStops(text: string) {
  const parts = text.split(/\bSTOP\b/);
  return parts.map((p, i) => (
    <Fragment key={i}>
      {p}
      {i < parts.length - 1 ? <span className="pb-tg__stop">STOP</span> : null}
    </Fragment>
  ));
}

export function Telegram({
  id,
  strips,
  formNo = '1225',
  origin = 'NORTH POLE',
  actions = DEFAULT_ACTIONS,
  stagger = 420,
  onClose,
  onAction,
  className,
  style,
}: TelegramProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const titleId = useId();
  const { rot } = usePaper(id, 1.4);
  const items = useMemo(() => strips.map((s, i) => (typeof s === 'string' ? { text: s, time: `14.${String(2 + i).padStart(2, '0')}` } : { text: s.text, time: s.time ?? `14.${String(2 + i).padStart(2, '0')}` })), [strips]);
  const lean = useMemo(() => seededList(`${id}:lean`, items.length).map((r) => Number(((r * 2 - 1) * 1.5).toFixed(2))), [id, items.length]);
  // One clatter per strip as it is slapped on (timers mirror the motion delays below).
  useEffect(() => {
    if (reduced) return;
    const ts = items.map((_, i) => window.setTimeout(() => sfx.sound('clatter'), 250 + i * stagger));
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [items, stagger, reduced, sfx]);
  const words = items.reduce((n, s) => n + s.text.split(/\s+/).filter(Boolean).length, 0);

  return (
    <motion.section
      data-popup="telegram"
      role="dialog"
      aria-labelledby={titleId}
      className={className ? `pb-tg ${className}` : 'pb-tg'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, y: 18, rotate: rot - 1.2 }}
      animate={{ opacity: 1, y: 0, rotate: rot }}
      exit={reduced ? REDUCED_EXIT : { opacity: 0, y: 14, rotate: rot + 2, transition: { duration: 0.2, ease: 'easeIn' } }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.3, ease: EASE_PAPER }}
    >
      <PopupX onClick={() => onClose('x')} className="pb-x--corner" />
      <header className="pb-tg__head">
        <h2 id={titleId} className="pb-tg__co">
          North Pole Telegraph Co.
        </h2>
        <p className="pb-tg__recv">Received at the Workshop</p>
      </header>
      <dl className="pb-tg__meta">
        <div>
          <dt>Form No.</dt>
          <dd>{formNo}</dd>
        </div>
        <div>
          <dt>Office of origin</dt>
          <dd>{origin}</dd>
        </div>
        <div>
          <dt>Words</dt>
          <dd>{words}</dd>
        </div>
      </dl>
      <ol className="pb-tg__strips">
        {items.map((s, i) => (
          <motion.li
            key={`${i}-${s.text}`}
            className="pb-tg__strip"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.1, rotate: lean[i] * 2 }}
            animate={{ opacity: 1, scale: 1, rotate: lean[i] }}
            transition={reduced ? { duration: 0.15, delay: i * 0.08 } : { duration: 0.12, delay: 0.25 + (i * stagger) / 1000, ease: [0.6, 0, 0.9, 0.3] }}
          >
            <span className="pb-tg__time">{s.time}</span>
            <span className="pb-tg__text">{withStops(s.text)}</span>
          </motion.li>
        ))}
      </ol>
      <footer className="pb-tg__foot">
        <p className="pb-tg__fine">The Company accepts no liability for elves, delays or reindeer.</p>
        <ActionRow actions={actions} onAction={onAction} ink="burgundy" />
      </footer>
    </motion.section>
  );
}
