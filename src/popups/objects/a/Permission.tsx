import { motion } from 'framer-motion';
import { useId, useRef, useState, type PointerEvent } from 'react';
import { InkX, TinselDoodle } from './marks';
import { REDUCED_FROM, REDUCED_OUT, REDUCED_TO } from './motion';
import { useDismiss, useReduced } from './shared';
import type { PopupObjectBase } from './types';

/*
 * Permission bubble (spec 7.6 `permission`, P15): an inked imitation of a browser prompt, kept clearly
 * in-world (critic #40): a hand-drawn border, a mini Tinsel doodle, the domain set in Fell and the fine
 * print "Not a real browser prompt. Nothing is requested." Snow, with a pointer triangle.
 * Entrance: plain on purpose, a 6 px drop and fade (160 ms). Keys: Allow (forest) and Block (outline).
 * The troll: the first time a mouse enters Block (or the first touch on it, critic #42) the two keys trade
 * places with transforms, keeping DOM order and focus (critic #30). onAction('allow' | 'block').
 */

export interface PermissionContent {
  /** "Know your location (for chimney access)". */
  request: string;
  /** Default "merrychaos.northpole". */
  domain?: string;
}

export interface PermissionProps extends PopupObjectBase {
  content: PermissionContent;
  /** Allow the one-time Block/Allow swap. Default true. */
  swapOnHover?: boolean;
}

export function Permission({ content, swapOnHover = true, onClose, onAction, className, style }: PermissionProps) {
  const reduced = useReduced();
  const { close, act } = useDismiss(onClose, onAction);
  const titleId = useId();
  const allowRef = useRef<HTMLButtonElement>(null);
  const blockRef = useRef<HTMLButtonElement>(null);
  const [shift, setShift] = useState<{ allow: number; block: number } | null>(null);
  const spent = useRef(false);

  const trySwap = () => {
    if (!swapOnHover || spent.current) return;
    const a = allowRef.current?.getBoundingClientRect();
    const b = blockRef.current?.getBoundingClientRect();
    if (!a || !b) return;
    spent.current = true;
    const gap = b.left - a.right;
    setShift({ allow: b.width + gap, block: a.left - b.left });
  };
  const onBlockPointer = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') trySwap();
  };

  const move = { duration: reduced ? 0 : 0.16, ease: 'easeOut' } as const;

  return (
    <motion.div
      className={['pa-perm', className ?? ''].join(' ').trim()}
      style={style}
      data-popup="permission"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      initial={reduced ? REDUCED_FROM : { opacity: 0, y: -6 }}
      animate={reduced ? REDUCED_TO : { opacity: 1, y: 0, transition: { duration: 0.16, ease: 'easeOut' } }}
      exit={REDUCED_OUT}
    >
      <svg className="pa-perm__border" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M1.2 1.6 C 30 0.8 70 1.9 98.6 1.1 C 99.2 30 98.5 70 99 98.7 C 70 99.3 30 98.4 1.4 99 C 0.8 70 1.7 30 1.2 1.6 Z"
          fill="none"
          stroke="#2B1B12"
          strokeWidth="1.8"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg className="pa-perm__pointer" width="26" height="14" viewBox="0 0 26 14" aria-hidden="true">
        <path d="M1 14 L12.6 1.6 L25 14" fill="#FBF6EA" stroke="#2B1B12" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <div className="pa-perm__head">
        <TinselDoodle className="pa-perm__doodle" />
        <p className="pa-perm__who" id={titleId}>
          <span className="pa-perm__domain">{content.domain ?? 'merrychaos.northpole'}</span> wants to:
        </p>
      </div>
      <p className="pa-perm__request">{content.request}</p>
      <div className="pa-perm__keys">
        <motion.button
          ref={allowRef}
          type="button"
          className="pa-perm__key pa-perm__key--allow"
          animate={{ x: shift?.allow ?? 0, transition: move }}
          data-autofocus=""
          onClick={() => act('allow')}
        >
          Allow
        </motion.button>
        <motion.button
          ref={blockRef}
          type="button"
          className="pa-perm__key pa-perm__key--block"
          animate={{ x: shift?.block ?? 0, transition: move }}
          onPointerEnter={onBlockPointer}
          onTouchStart={trySwap}
          onClick={() => act('block')}
        >
          Block
        </motion.button>
      </div>
      <p className="pa-perm__fine">Not a real browser prompt. Nothing is requested.</p>
      <button type="button" className="pa-x pa-perm__x" aria-label="Close" data-chaos-safe="" onClick={close}>
        <InkX size={13} weight={2.4} />
      </button>
    </motion.div>
  );
}
