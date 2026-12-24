import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../art/Icon';
import { useReducedMotionPref } from '../../core/motion';
import { Control } from '../../rooms/kit';
import { CHIMNEY_COPY as C } from './copy';

/*
 * Everything THE CHIMNEY DROP shows inside or beside its window: the ready card, the 3-2-1 stamp,
 * the DOUBLE POINTS banner, the machine's status tape, the result ticket, the typed instruction
 * card in its brass holder, the hold-to-move keys and the exit plate. Presentational only.
 */

const EASE_PAPER = [0.2, 0.8, 0.2, 1] as const;

/* ---------------------------------------------------------------- ready */

export interface ReadyCardProps {
  target: number;
  printedTarget?: number;
  reduced: boolean;
  onStart: () => void;
  best?: number;
}

export function ReadyCard({ target, printedTarget = 150, reduced, onStart, best }: ReadyCardProps) {
  const lowered = target < printedTarget;
  const goRef = useRef<HTMLDivElement>(null);
  /* Phones: nudge the page so START clears the fixed dock rail (about 96 px) instead of hiding under it. */
  useEffect(() => {
    const el = goRef.current;
    if (!el || window.innerWidth >= 640) return;
    const id = window.setTimeout(() => {
      const over = el.getBoundingClientRect().bottom - (window.innerHeight - 110);
      if (over > 0) window.scrollBy({ top: over, behavior: 'auto' });
    }, 400);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <section className="chim-ready" aria-label={C.name}>
      <div className="chim-ready__card">
        <p className="chim-ready__kicker">Tinsel’s Penny Arcade · Cabinet No. 1</p>
        <h3 className="chim-ready__title">{C.name}</h3>
        <p className="chim-ready__strap">{C.strap}</p>
        <ul className="chim-ready__rules">
          <li>{C.ready.rules[0]}</li>
          <li>
            {C.ready.targetPrefix}:{' '}
            {lowered ? (
              <span className="chim-correct">
                <s>{printedTarget}</s>
                <span className="chim-correct__new hand" aria-label={`lowered to ${target}`}>
                  {target}
                </span>
              </span>
            ) : (
              target
            )}{' '}
            POINTS.
          </li>
          <li>{C.ready.rules[1]}</li>
          <li>{C.ready.rules[2]}</li>
          <li>{C.ready.controls}</li>
        </ul>
        {lowered ? <p className="chim-ready__mercy">{C.ready.mercy}</p> : null}
        {reduced ? <p className="chim-ready__reduced">{C.ready.reduced}</p> : null}
        <div className="chim-ready__go" ref={goRef}>
          <Control
            trollKey="games:chimney:start"
            kind="game-menu"
            variant="ticket"
            label={C.ready.start}
            look={{ variant: 'red' }}
            safe
            essential
            action={onStart}
          />
        </div>
        {best ? <p className="chim-ready__best">Best on this machine: {best}</p> : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ countdown */

export function CountdownStamp({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <div className="chim-count" aria-live="assertive">
      <span key={n} className="chim-count__num">
        {n}
      </span>
    </div>
  );
}

/* --------------------------------------------------------------- banner */

export interface PointsBannerProps {
  /** 0 hidden, 1 "DOUBLE POINTS ACTIVATED", 2 flipped to "...FOR SANTA. NOT YOU." */
  stage: 0 | 1 | 2;
}

/** Ultra banner across the top of the window. It flips over; under reduced motion it just changes. */
export function PointsBanner({ stage }: PointsBannerProps) {
  const reduced = useReducedMotionPref();
  return (
    <AnimatePresence>
      {stage > 0 ? (
        <motion.div
          key="banner"
          className="chim-banner"
          role="status"
          aria-label={stage === 2 ? C.banner[1] : C.banner[0]}
          initial={reduced ? { opacity: 0 } : { y: '-130%' }}
          animate={reduced ? { opacity: 1 } : { y: 0 }}
          exit={reduced ? { opacity: 0 } : { y: '-130%' }}
          transition={{ duration: reduced ? 0.15 : 0.34, ease: EASE_PAPER }}
        >
          <div className="chim-banner__card" data-flipped={stage === 2 ? '' : undefined}>
            <span className="chim-banner__face" aria-hidden="true">
              {C.banner[0]}
            </span>
            <span className="chim-banner__face chim-banner__face--back" aria-hidden="true">
              {C.banner[1]}
            </span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ----------------------------------------------------------------- tape */

/** The machine prints its status on a buff tape (Special Elite, serrated end). */
export function MachineTape({ text, tapeKey = 0 }: { text: string | null; tapeKey?: number }) {
  const reduced = useReducedMotionPref();
  return (
    <AnimatePresence>
      {text ? (
        <motion.p
          key={tapeKey}
          className="chim-tape"
          role="status"
          initial={reduced ? { opacity: 0 } : { x: '-110%' }}
          animate={reduced ? { opacity: 1 } : { x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.24, ease: EASE_PAPER }}
        >
          {text}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

/* --------------------------------------------------------------- ticket */

export interface ChimneyTicketData {
  won: boolean;
  score: number;
  target: number;
  title: string;
  caught: number;
  missed: number;
  damaged: number;
  coal: number;
  fooled: number;
}

/** A tiny pencil sketch of a trophy: the prize is a drawing of a prize. */
export function TrophySketch({ size = 40 }: { size?: number }) {
  return (
    <svg className="chim-trophy" viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <g fill="none" stroke="#2B1B12" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.4 7.6 C 12 15, 13.4 21.8, 20.2 23.4 C 26.6 21.6, 28.2 15.4, 27.6 7.4 Z" />
        <path d="M12.6 9.8 C 7.4 9.4, 7 15.8, 13.4 17.2 M27.4 9.6 C 32.8 9.6, 32.6 16, 26.4 17.4" />
        <path d="M20 23.6 L 19.6 29.4 M 14.4 33.6 C 16 29.6, 24 29.2, 25.8 33.4 Z" />
        <path d="M11.8 34 L 28.4 33.8" />
        <path d="M14.6 10.2 L 16.4 18" strokeWidth="0.8" opacity="0.6" />
        <path d="M3 5 l 2 -1.4 M 35.6 4.4 l -2 1.2 M 4 25 l 2 0.6" strokeWidth="0.9" opacity="0.7" />
      </g>
    </svg>
  );
}

export interface ChimneyTicketProps {
  data: ChimneyTicketData;
  onAgain: () => void;
}

/**
 * Local result ticket (Special Elite, fed up out of the slot under the window). Used until the arcade
 * room's ResultTicket exists; the fields and verdicts are the spec's.
 */
export function ChimneyTicket({ data, onAgain }: ChimneyTicketProps) {
  const [sent, setSent] = useState(false);
  const T = C.ticket;
  const rows: Array<[string, string | number]> = [
    [T.caught, data.caught],
    [T.missed, data.missed],
    [T.damaged, data.damaged],
    [T.coal, data.coal],
    [T.fooled, data.fooled],
    [T.rating, T.ratingValue],
  ];
  return (
    <div className="chim-ticket" data-won={data.won ? '' : undefined}>
      <div className="chim-ticket__paper" role="group" aria-label={`${T.head}. ${T.sub}`}>
        <p className="chim-ticket__head">{T.head}</p>
        <p className="chim-ticket__sub">{T.sub}</p>
        <div className="chim-ticket__score">
          <span>
            {T.score} <b className="tabular">{String(data.score).padStart(4, '0')}</b>
          </span>
          <span>
            {T.target} <b className="tabular">{data.target}</b>
          </span>
        </div>
        <dl className="chim-ticket__rows">
          {rows.map(([k, v]) => (
            <div key={k} className="chim-ticket__row">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="chim-ticket__rank">
          {T.titleLabel}: <span>{data.title}</span>
        </p>
        <div className="chim-ticket__verdict">
          <span className="chim-rubber">{data.won ? T.winVerdict : T.lossVerdict}</span>
          <span className="chim-ticket__prize">
            {data.won ? T.winPrize : T.lossPrize}
            {data.won ? <TrophySketch size={34} /> : null}
          </span>
        </div>
        <div className="chim-ticket__actions">
          <Control
            trollKey="games:chimney:again"
            kind="game-menu"
            variant="ticket"
            label={T.again}
            look={{ variant: 'red', size: 'sm' }}
            safe
            essential
            action={onAgain}
          />
          <Control
            trollKey="games:chimney:report"
            kind="decor"
            variant="stamp"
            label={T.report}
            look={{ variant: 'outline', tone: 'red' }}
            action={() => setSent(true)}
          />
        </div>
        {sent ? (
          <p className="chim-ticket__sent" role="status">
            {T.reported}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ----------------------------------------------------- instruction card */

/** The TRUE instructions, typed on an aged card in a brass holder, with Tinsel's lying sticky note on top. */
export function InstructionCard({ target }: { target: number }) {
  const L = C.card.lines;
  return (
    <figure className="chim-holder">
      <div className="chim-holder__frame">
        <span className="chim-holder__clip chim-holder__clip--l" aria-hidden="true" />
        <span className="chim-holder__clip chim-holder__clip--r" aria-hidden="true" />
        <div className="chim-card">
          <p className="chim-card__title">{C.card.title}</p>
          <ul className="chim-card__lines">
            <li>{L[0]}</li>
            <li>
              {L[1]} {target}.
            </li>
            <li>{L[2]}</li>
            <li>{L[3]}</li>
            <li>{L[4]}</li>
          </ul>
        </div>
        <p className="chim-note hand" aria-label={`Handwritten note from Tinsel: ${C.card.note}`}>
          {C.card.note}
        </p>
      </div>
      <figcaption className="chim-holder__rule">{C.card.rule}</figcaption>
    </figure>
  );
}

/* ------------------------------------------------------- controls, exit */

export interface HoldKeyProps {
  dir: -1 | 1;
  label: string;
  onHold: (dir: -1 | 1, down: boolean) => void;
}

/** Round brass push key; hold to move the sack (touch and mouse). Never trolled: it is an in-game input. */
export function HoldKey({ dir, label, onHold }: HoldKeyProps) {
  return (
    <button
      type="button"
      className="chim-key"
      aria-label={label}
      data-chaos-safe=""
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onHold(dir, true);
      }}
      onPointerUp={() => onHold(dir, false)}
      onPointerCancel={() => onHold(dir, false)}
      onLostPointerCapture={() => onHold(dir, false)}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onHold(dir, true);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') onHold(dir, false);
      }}
      onBlur={() => onHold(dir, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="chim-key__face">
        <Icon name={dir < 0 ? 'back' : 'forward'} size={30} />
      </span>
    </button>
  );
}

/** Brass plate: "Step away from the machine". */
export function ExitPlate({ onExit }: { onExit: () => void }) {
  return (
    <button type="button" className="chim-exit" data-chaos-safe="" onClick={onExit}>
      {C.exit}
    </button>
  );
}
