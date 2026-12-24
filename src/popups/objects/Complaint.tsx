import { motion } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';
import { BaubleArt, PencilOnString } from './b/art';
import { usePopupBServices } from './b/services';
import { EASE_PAPER, PopupX, REDUCED_EXIT, REDUCED_INITIAL, REDUCED_TRANSITION, useReduced } from './b/shared';
import type { PopupObjectProps } from './b/types';

/*
 * `complaint`: the Complaints Department card (spec 7.6, 10.6 P10 and P11, 10.7 replies). Owner: popups-b.
 * An aged index card with a pencil on a string. P10 rates with five drawn baubles (bauble 5 swaps with
 * bauble 1 on the first mouse hover, at most twice); P11 offers typed answers in stamp boxes.
 * The reply is a prop: the layer picks the line from the copy pool after onAction and writes it in.
 * Exit: the card is dropped into a slot.
 */

export interface ComplaintOption {
  value: string;
  /** Typed label, uppercase, e.g. "THEY KEEP APPEARING". */
  label: string;
}

export interface ComplaintReply {
  /** Shantell reply, e.g. "Thank you. Your rating has been gift-wrapped and ignored." */
  text: string;
  /** Optional red-pencil note from Tinsel, e.g. "One bauble? It had a family." */
  tinsel?: string;
}

export interface ComplaintProps extends PopupObjectProps {
  /** 'rating' draws five baubles (onAction 'rating:1' to 'rating:5'); 'options' draws stamp boxes (onAction option.value). */
  mode: 'rating' | 'options';
  /** Typed question, e.g. "Rate the popup you just closed." */
  question: string;
  options?: ComplaintOption[];
  /** Written on after an answer. Null or absent until the layer sets it. */
  reply?: ComplaintReply | null;
  /**
   * How many times bauble 5 dodges by swapping places with bauble 1 (spec 10.6 P10): on a mouse hover, or on the
   * first touch (CRITIC 42; that tap is swallowed so the swap is seen). Default 2; 0 turns the troll off.
   * Keyboard focus never triggers it, and DOM order never changes (CRITIC 30), only the visual order.
   */
  hoverSwaps?: number;
  /** Reports each swap (for the engine's caps and achievements). */
  onSwap?: () => void;
  /** Serial number in the header. Default "0047". */
  cardNo?: string;
  /** Printed footnote. */
  footnote?: string;
}

const RATING_WORDS = ['', 'one bauble', 'two baubles', 'three baubles', 'four baubles', 'five baubles'];

export function Complaint({
  mode,
  question,
  options = [],
  reply,
  hoverSwaps = 2,
  onSwap,
  cardNo = '0047',
  footnote = 'Complaints are read in the order they are ignored.',
  onClose,
  onAction,
  className,
  style,
}: ComplaintProps) {
  const reduced = useReduced();
  const sfx = usePopupBServices();
  const titleId = useId();
  const [picked, setPicked] = useState<string | null>(null);
  /** Visual slot of each value: slots[v] is where bauble v sits (CSS order), DOM order stays 1 to 5. */
  const [slots, setSlots] = useState<Record<number, number>>({ 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 });
  const swallow = useRef(false);
  const [swapsLeft, setSwapsLeft] = useState(hoverSwaps);
  const [hover, setHover] = useState<number | null>(null);
  const answered = picked !== null;
  const pickedRating = picked?.startsWith('rating:') ? Number(picked.slice(7)) : 0;
  const lit = hover ?? pickedRating;

  useEffect(() => {
    if (reply) sfx.sound('pencil');
  }, [reply, sfx]);

  const choose = (value: string) => {
    if (answered) return;
    setPicked(value);
    sfx.sound('stamp');
    onAction?.(value);
  };

  const dodge = (value: number) => {
    if (value !== 5 || swapsLeft <= 0 || answered) return false;
    setSwapsLeft((n) => n - 1);
    setSlots((o) => ({ ...o, 1: o[5], 5: o[1] }));
    onSwap?.();
    return true;
  };

  return (
    <motion.section
      data-popup="complaint"
      role="dialog"
      aria-labelledby={titleId}
      className={className ? `pb-complaint ${className}` : 'pb-complaint'}
      style={style}
      initial={reduced ? REDUCED_INITIAL : { opacity: 0, y: 30, rotate: 3 }}
      animate={{ opacity: 1, y: 0, rotate: -1 }}
      transition={reduced ? REDUCED_TRANSITION : { duration: 0.42, ease: EASE_PAPER }}
    >
      <motion.span
        className="pb-complaint__slot"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: [0, 1, 1, 0], transition: { duration: 0.42, times: [0, 0.15, 0.85, 1] } }}
      />
      <motion.div
        className="pb-complaint__card"
        exit={
          reduced
            ? REDUCED_EXIT
            : {
                scale: [1, 0.8, 0.8],
                y: ['0%', '0%', '80%'],
                clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'],
                transition: { duration: 0.36, times: [0, 0.3, 1], ease: 'easeIn' },
              }
        }
      >
        <span className="pb-complaint__eyelet" aria-hidden="true" />
        <PencilOnString className="pb-complaint__pencil" />
        <PopupX onClick={() => onClose('x')} className="pb-x--corner" />
        <header className="pb-complaint__head">
          <p className="pb-complaint__dept">The North Pole Complaints Department</p>
          <p className="pb-complaint__no">
            Card No. <span className="pb-complaint__serial">{cardNo}</span>
          </p>
        </header>
        <h2 id={titleId} className="pb-complaint__q">
          {question}
        </h2>

        {mode === 'rating' ? (
          <div className="pb-rating" role="radiogroup" aria-labelledby={titleId} onPointerLeave={() => setHover(null)}>
            <span className="pb-rating__twine" aria-hidden="true" />
            {[1, 2, 3, 4, 5].map((v) => (
              <motion.button
                key={v}
                style={{ order: slots[v] }}
                layout={!reduced}
                transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                type="button"
                role="radio"
                aria-checked={pickedRating === v}
                aria-label={`Rate it ${RATING_WORDS[v]}`}
                aria-disabled={answered || undefined}
                className={v <= lit ? 'pb-rating__bauble is-lit' : 'pb-rating__bauble'}
                onPointerEnter={(e) => {
                  setHover(v);
                  if (e.pointerType === 'mouse') dodge(v);
                }}
                onPointerDown={(e) => {
                  if (e.pointerType === 'touch' && dodge(v)) {
                    swallow.current = true;
                    window.setTimeout(() => {
                      swallow.current = false;
                    }, 450);
                  }
                }}
                onFocus={() => setHover(v)}
                onBlur={() => setHover(null)}
                onClick={() => {
                  if (swallow.current) {
                    swallow.current = false;
                    return;
                  }
                  choose(`rating:${v}`);
                }}
              >
                <BaubleArt colour={v <= lit ? 'red' : 'snow'} size={40} />
                <span className="pb-rating__num" aria-hidden="true">
                  {v}
                </span>
              </motion.button>
            ))}
          </div>
        ) : (
          <ul className="pb-opts" role="radiogroup" aria-labelledby={titleId}>
            {options.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={picked === o.value}
                  aria-disabled={answered || undefined}
                  className="pb-opt"
                  onClick={() => choose(o.value)}
                >
                  <span className={picked === o.value ? 'pb-box is-x' : 'pb-box'} aria-hidden="true" />
                  <span className="pb-opt__label">{o.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="pb-complaint__reply" aria-live="polite">
          {reply ? (
            <>
              <p className={reduced ? 'pb-hand-reply hand' : 'pb-hand-reply hand pb-write-on'}>{reply.text}</p>
              {reply.tinsel ? (
                <p className={reduced ? 'pb-hand-note hand' : 'pb-hand-note hand pb-write-on pb-write-on--late'}>{reply.tinsel}</p>
              ) : null}
            </>
          ) : null}
        </div>
        <p className="pb-complaint__foot">{footnote}</p>
      </motion.div>
    </motion.section>
  );
}
