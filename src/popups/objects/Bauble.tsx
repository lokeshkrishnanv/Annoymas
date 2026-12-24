import { motion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BAUBLE_RAMP, BaubleArt, baubleShards, type BaubleColour } from './b/art';
import { usePopupBServices } from './b/services';
import { PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, seededList, useReduced } from './b/shared';
import type { PopupObjectProps } from './b/types';

/*
 * `bauble`: one hanging bauble of the S5 cascade (spec 7.6, 10.8 S5). Owner: popups-b.
 * A 64 px glass bauble drops on its string from the top edge (staggered by `dropDelayMs`) with a
 * kraft label in Tinsel's hand. Clicking it is the close: it pops into four flat shards, then calls
 * onClose('pop'). Auto-close and Escape are the layer's; that exit pulls it back up its string.
 */

export interface BaubleProps extends PopupObjectProps {
  colour: Extract<BaubleColour, 'red' | 'gold' | 'forest'>;
  /** Shantell 16 px label, e.g. "One down." */
  label: string;
  /** Stagger for the cascade: 0, 450, 900. */
  dropDelayMs?: number;
  /** Visible string above the cap, in px. Default 56. */
  stringLength?: number;
}

const SHARD_FLIGHT = [
  { x: -34, y: 58, r: -70 },
  { x: 30, y: 46, r: 84 },
  { x: 22, y: 92, r: 130 },
  { x: -26, y: 98, r: -120 },
];

export function Bauble({ id, colour, label, dropDelayMs = 0, stringLength = 56, onClose, className, style }: BaubleProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const [popped, setPopped] = useState(false);
  const shards = useMemo(() => baubleShards(), []);
  const tilt = useMemo(() => (seededList(`${id}:tag`, 1)[0] * 2 - 1) * 5, [id]);
  const timer = useRef<number | undefined>(undefined);
  const c = BAUBLE_RAMP[colour];
  const labelId = useId();

  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => sfx.sound('creak'), dropDelayMs + 180);
    return () => window.clearTimeout(t);
  }, [dropDelayMs, reduced, sfx]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pop = (reason: 'pop' | 'x') => {
    if (popped) return;
    setPopped(true);
    sfx.sound('pop');
    timer.current = window.setTimeout(() => onClose(reason), reduced ? 150 : 460);
  };

  const fall = stringLength + 120;

  return (
    <motion.aside
      data-popup="bauble"
      role="dialog"
      aria-modal="false"
      aria-labelledby={labelId}
      className={className ? `pb-bauble ${className}` : 'pb-bauble'}
      style={{ ...style, ['--pb-string' as string]: `${stringLength}px` }}
      initial={reduced ? REDUCED_INITIAL : { y: -fall }}
      animate={{ y: 0, opacity: 1 }}
      exit={popped ? { opacity: 0, transition: { duration: 0 } } : reduced ? REDUCED_EXIT : { y: -fall, transition: { duration: 0.32, ease: [0.5, 0, 0.9, 0.4] } }}
      transition={reduced ? { ...REDUCED_TRANSITION, delay: dropDelayMs / 1000 } : { type: 'spring', stiffness: 120, damping: 9, delay: dropDelayMs / 1000 }}
    >
      <span className="pb-bauble__string" aria-hidden="true" />
      <motion.div
        className="pb-bauble__swing"
        initial={false}
        animate={reduced || popped ? { rotate: 0 } : { rotate: [0, 6, -4, 2, -1, 0] }}
        transition={reduced || popped ? { duration: 0 } : { duration: 1.6, delay: dropDelayMs / 1000 + 0.35, ease: 'easeInOut' }}
      >
        <button type="button" className="pb-bauble__ball" aria-label="Pop the bauble" data-chaos-safe="" onClick={() => pop('pop')} disabled={popped}>
          <BaubleArt colour={colour} size={64} hideBall={popped} />
          {popped && !reduced ? (
            <svg className="pb-bauble__shards" width="64" height="72" viewBox="0 0 64 72" aria-hidden="true" focusable="false">
              {shards.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  fill={c.base}
                  stroke="#2B1B12"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                  animate={{ x: SHARD_FLIGHT[i].x, y: SHARD_FLIGHT[i].y, rotate: SHARD_FLIGHT[i].r, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.3, 0.1, 0.7, 1], opacity: { duration: 0.45, ease: [0.8, 0, 1, 1] } }}
                />
              ))}
            </svg>
          ) : null}
        </button>
        <motion.span
          className="pb-bauble__tag hand"
          style={{ rotate: `${tilt.toFixed(2)}deg` }}
          animate={popped ? { y: 46, opacity: 0, rotate: tilt + 18 } : { y: 0, opacity: 1 }}
          transition={{ duration: popped ? 0.4 : 0.2, ease: 'easeIn' }}
        >
          <svg className="pb-bauble__tie" width="10" height="16" viewBox="0 0 10 16" aria-hidden="true" focusable="false">
            <path d="M5 0 C2 5 8 9 5 16" fill="none" stroke="#2B1B12" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span id={labelId}>{label}</span>
          <PopupX variant="drawn" className="pb-x--label" onClick={() => pop('x')} />
        </motion.span>
      </motion.div>
    </motion.aside>
  );
}
