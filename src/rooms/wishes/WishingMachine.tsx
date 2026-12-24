import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Control } from '../kit';
import { WISHES_COPY } from '../../data/copy/wishes';
import { WishingMachineArt, type LeverState } from '../../art/scenes/letters/LettersArt';
import { useReducedMotionPref } from '../../core/motion';
import { PencilNote } from './bits';

/*
 * WS6 The Wishing Machine (spec 8.2): the lever comes off in your hand on the first pull ("It does
 * that."); the second pull dispenses a ticket with a random wish. 30% of tickets print an absurd wish for
 * 1.2 s and then auto-correct with the chip "Sorry. Elf typo." USE THIS WISH and COPY are swap partners
 * (B04): the swap is visual (CSS order with a layout animation), so DOM order and focus stay put
 * (CRITIC #30). Owner: room-wishes-office.
 */

export interface WishTicket {
  no: number;
  /** The wish the ticket ends up with (the corrected one for absurd prints). */
  text: string;
  /** The absurd misprint shown for 1.2 s, if this was an elf typo. */
  absurd?: string;
  corrected: boolean;
}

export interface WishingMachineProps {
  /** USE THIS WISH and COPY have traded places (B04, once). Level-triggered. */
  buttonsSwapped?: boolean;
  /** Puts the wish in the letter. Return false when it does not fit. */
  onUse: (text: string) => boolean;
  /** Copies the wish. Resolves false when the clipboard refuses. */
  onCopy: (text: string) => Promise<boolean>;
  /** The lever came off on the first pull. */
  onLeverOff?: () => void;
  /** A ticket was dispensed. */
  onTicket?: (ticket: WishTicket) => void;
  /** Event-time random source (never called during render). Default Math.random. */
  random?: () => number;
  /** Chance that a ticket is an elf typo. Default 0.3. */
  absurdChance?: number;
}

export function WishingMachine({ buttonsSwapped, onUse, onCopy, onLeverOff, onTicket, random = Math.random, absurdChance = 0.3 }: WishingMachineProps) {
  const reduced = useReducedMotionPref();
  const c = WISHES_COPY.machine;
  const [lever, setLever] = useState<LeverState>('up');
  const [ticket, setTicket] = useState<WishTicket | null>(null);
  const [chip, setChip] = useState<string | null>(null);
  const [printing, setPrinting] = useState(false);
  const pulls = useRef(0);
  const busy = useRef(false);
  const serial = useRef(46);
  const lastPick = useRef(-1);
  const timers = useRef(new Set<number>());

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  };
  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach((t) => window.clearTimeout(t));
      set.clear();
    };
  }, []);

  const flashChip = (text: string, ms = 1600) => {
    setChip(text);
    later(() => setChip((cur) => (cur === text ? null : cur)), ms);
  };

  const pull = () => {
    if (busy.current) return;
    busy.current = true;
    pulls.current += 1;
    setLever('pulled');
    if (pulls.current === 1) {
      later(() => {
        setLever('off');
        flashChip(c.leverOff, 1900);
        onLeverOff?.();
      }, 260);
      later(() => {
        setLever('up');
        busy.current = false;
      }, 2000);
      return;
    }
    setPrinting(true);
    later(() => {
      const list = WISHES_COPY.machineWishes;
      const typo = random() < absurdChance;
      let next: WishTicket;
      serial.current += 1;
      if (typo) {
        const pick = WISHES_COPY.machineAbsurd[Math.floor(random() * WISHES_COPY.machineAbsurd.length)];
        next = { no: serial.current, text: pick.fixed, absurd: pick.absurd, corrected: false };
      } else {
        let i = Math.floor(random() * list.length);
        if (i === lastPick.current) i = (i + 1) % list.length;
        lastPick.current = i;
        next = { no: serial.current, text: list[i], corrected: true };
      }
      setTicket(next);
      setPrinting(false);
      setLever('up');
      onTicket?.(next);
      if (next.absurd) {
        later(() => {
          setTicket((t) => (t && t.no === next.no ? { ...t, corrected: true } : t));
          flashChip(c.typo, 1500);
        }, 1200);
      }
      busy.current = false;
    }, 420);
  };

  const showAbsurd = ticket?.absurd && !ticket.corrected;
  const useIt = () => {
    if (!ticket) return;
    flashChip(onUse(ticket.text) ? c.used : c.noRoom, 1800);
  };
  const copyIt = async () => {
    if (!ticket) return;
    flashChip((await onCopy(ticket.text)) ? c.copied : c.copyFailed, 1800);
  };
  const layoutT = reduced ? { duration: 0 } : { duration: 0.42, ease: [0.2, 0.8, 0.2, 1] as const };

  return (
    <section className="wl-machine" aria-label="The Wishing Machine" data-elf-perch="wishes-machine">
      <div className="wl-machine__body" data-proof-slot="6">
        <WishingMachineArt lever={lever} name={['WISHING', 'MACHINE']} printing={printing} width="100%" className="wl-machine__art" />
        <p className="wl-machine__maker">{c.maker}</p>
        <div className="wl-machine__pull">
          <Control
            trollKey="wishes:machine"
            kind="secondary"
            variant="tag"
            label={c.pullLabel}
            look={{ rotation: 3 }}
            action={pull}
          >
            {c.pull}
          </Control>
        </div>
        {chip ? (
          <span className="wl-machine__chip" role="status">
            <span className="hand">{chip}</span>
          </span>
        ) : null}
      </div>
      <div className="wl-machine__out" aria-live="polite">
        {ticket ? (
          <div key={ticket.no} className="wl-ticket" data-typo={showAbsurd ? 'true' : undefined}>
            <div className="wl-ticket__stub" aria-hidden="true">
              <span>{c.ticketNo(ticket.no)}</span>
            </div>
            <div className="wl-ticket__main">
              <p className="wl-ticket__head">{c.ticketHead}</p>
              {ticket.absurd ? (
                <p className="wl-ticket__text" aria-hidden={ticket.corrected ? true : undefined}>
                  <span className={ticket.corrected ? 'wl-ticket__struck' : undefined}>{ticket.absurd}</span>
                </p>
              ) : null}
              {!showAbsurd ? (
                ticket.absurd ? (
                  <PencilNote className="wl-ticket__fix" tone="burgundy" rotate={-2} size={18}>
                    {ticket.text}
                  </PencilNote>
                ) : (
                  <p className="wl-ticket__text">{ticket.text}</p>
                )
              ) : null}
              <p className="wl-ticket__foot">{c.ticketFoot}</p>
            </div>
          </div>
        ) : (
          <div className="wl-ticket wl-ticket--empty" aria-hidden="true">
            <span className="wl-ticket__slotline">{c.slot}</span>
          </div>
        )}
        {ticket && !showAbsurd ? (
          <div className="wl-ticket__acts">
            <motion.div layout transition={layoutT} className="wl-ticket__act" style={{ order: buttonsSwapped ? 2 : 1 }}>
              <Control
                trollKey="wishes:use-wish"
                kind="secondary"
                variant="stamp"
                label={c.useLabel}
                look={{ variant: 'solid', tone: 'red' }}
                partners={['wishes:copy-wish']}
                action={useIt}
              >
                {c.use}
              </Control>
            </motion.div>
            <motion.div layout transition={layoutT} className="wl-ticket__act" style={{ order: buttonsSwapped ? 1 : 2 }} data-chaos-coverable="">
              <Control
                trollKey="wishes:copy-wish"
                kind="secondary"
                variant="stamp"
                label={c.copyLabel}
                look={{ variant: 'outline', tone: 'red' }}
                partners={['wishes:use-wish']}
                action={copyIt}
              >
                {c.copy}
              </Control>
            </motion.div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
