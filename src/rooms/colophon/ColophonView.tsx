import { useEffect, useRef } from 'react';
import { Fleuron, PrintersDevice, TallyMarks } from '../../art/scenes/colophon/ColophonArt';
import { Tinsel } from '../../art/characters/Tinsel';
import { COLOPHON_COPY } from '../../data/copy/colophon';
import { READER_INSTRUCTIONS, STORAGE_NOTE, WORKSHOP_RULES } from '../../data/copy/privacy';
import { Manicule } from '../../ui';
import { Control } from '../kit';
import type { ColophonServices } from './services';

/*
 * § The Colophon (spec 8.8). One centred column on ivory, the most restrained page in the book.
 * The storage note and the Rules of the Workshop are no-troll zones: no proof slots, perches or coverables.
 * Troll states are props: `rule` (reading rule, driven by the wiring), `hours.padded`.
 */

export type ReadingRulePhase = 'normal' | 'backwards' | 'hold' | 'done';

/** The reading rule, driven from outside (spec 8.8 AB2). */
export interface ReadingRuleState {
  /** Painted percentage, 0 to 100. The view paints this as is; it never computes it. */
  value: number;
  /** normal: tracks scroll. backwards: it is sliding back 2 percent. hold: parked at 99. done: 100. */
  phase: ReadingRulePhase;
  /** Optional line under the rule (hang / oops / done). */
  line?: string;
}

export interface ColophonHoursState {
  /** Extra-strokes troll: Tinsel pads the "Making it look nice" row (spec 8.8 entry script +3 s). */
  padded: boolean;
  /** After padding, he erases it again and the "fixed it" note shows. */
  fixed: boolean;
}

export interface ColophonViewProps {
  services: ColophonServices;
  rule: ReadingRuleState;
  hours?: ColophonHoursState;
  /** Show the sp? proof mark next to a heading (entry script). */
  proofMark?: boolean;
  /** Show Tinsel's scribble "reading the colophon? nerd." */
  scribble?: boolean;
}

const NO_HOURS: ColophonHoursState = { padded: false, fixed: false };

export function ColophonView({ services, rule, hours = NO_HOURS, proofMark = false, scribble = false }: ColophonViewProps) {
  const c = COLOPHON_COPY;
  const root = useRef<HTMLDivElement>(null);
  const storage = useRef<HTMLElement>(null);
  const svc = useRef(services);
  useEffect(() => {
    svc.current = services;
  });

  /* scroll progress of the column, throttled to frames */
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const f = total <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / total));
      svc.current.readProgress(f);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* the storage note scrolls into view once: Tinsel promises to be quiet */
  useEffect(() => {
    const el = storage.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          svc.current.privacyViewed();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* tell the wiring when the rule has painted 99 (an rAF after commit) */
  const paintedFor = useRef(false);
  useEffect(() => {
    if (rule.value >= 99 && !paintedFor.current) {
      paintedFor.current = true;
      const id = requestAnimationFrame(() => svc.current.rulePainted99());
      return () => cancelAnimationFrame(id);
    }
    if (rule.value < 99) paintedFor.current = false;
  }, [rule.value]);

  const rows = c.hours.rows.map((row) => {
    if (row.id !== 'nice') return { ...row, ghostFrom: undefined as number | undefined, shown: row.n };
    if (hours.padded && !hours.fixed) return { ...row, shown: c.hours.padded, ghostFrom: row.n };
    return { ...row, shown: row.n, ghostFrom: undefined };
  });

  return (
    <div className="rcf-colophon" ref={root}>
      <div
        className="rcf-rule"
        role="progressbar"
        aria-label={c.rule.label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(rule.value)}
        data-phase={rule.phase}
        data-chaos-safe=""
      >
        <div className="rcf-rule__track">
          <div className="rcf-rule__ink" style={{ width: `${Math.max(0, Math.min(100, rule.value))}%` }} />
        </div>
        <div className="rcf-rule__read" aria-hidden="true">
          <span className="rcf-rule__pct">{c.rule.label}: {Math.round(rule.value)}%</span>
          {rule.line ? <span className="rcf-rule__line">{rule.line}</span> : null}
        </div>
      </div>

      <article className="rcf-colophon__col">
        <header className="rcf-colophon__head">
          <PrintersDevice className="rcf-colophon__device" />
          <h2 className="rcf-colophon__title" data-proof-slot="1">
            {c.title}
            {proofMark ? <span className="rcf-colophon__sp hand" aria-hidden="true">{c.proofMarks.sp}</span> : null}
          </h2>
          <p className="rcf-colophon__folio">{c.folio}</p>
          {scribble ? <p className="rcf-colophon__scribble hand" aria-hidden="true">{c.proofMarks.scribble}</p> : null}
        </header>

        <section className="rcf-colophon__block" aria-labelledby="rcf-about">
          <h3 id="rcf-about" className="rcf-colophon__h" data-proof-slot="2">{c.about.heading}</h3>
          <p>{c.about.body}</p>
        </section>

        <section className="rcf-colophon__block" aria-labelledby="rcf-hours">
          <h3 id="rcf-hours" className="rcf-colophon__h">{c.hours.heading}</h3>
          <p className="rcf-colophon__note">{c.hours.note}</p>
          <ul className="rcf-tally">
            {rows.map((row) => (
              <li key={row.id} className="rcf-tally__row" data-padded={row.ghostFrom !== undefined ? '' : undefined}>
                <span className="rcf-tally__label">{row.label}</span>
                <span className="rcf-tally__marks" aria-hidden="true">
                  <TallyMarks count={row.shown} seed={row.id} ghostFrom={row.ghostFrom} />
                </span>
                <span className="rcf-tally__n tabular" aria-label={`${row.shown} hours`}>({row.shown})</span>
                {row.id === 'nice' && hours.fixed ? <span className="rcf-tally__fixed hand" aria-hidden="true">{c.hours.paddedNote}</span> : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="rcf-colophon__block" aria-labelledby="rcf-instr">
          <h3 id="rcf-instr" className="rcf-colophon__h">{c.instructions.heading}</h3>
          <ul className="rcf-instr">
            {READER_INSTRUCTIONS.items.map((it) => (
              <li key={it.numeral}>
                <Manicule direction="right" size={20} className="rcf-instr__hand" />
                <span>{it.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="storage" ref={storage} className="rcf-box" aria-labelledby="rcf-storage-h" data-no-troll="">
          <h3 id="rcf-storage-h" className="rcf-colophon__h">{STORAGE_NOTE.title}</h3>
          <p>{STORAGE_NOTE.intro}</p>
          <ul className="rcf-box__list">
            {STORAGE_NOTE.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {STORAGE_NOTE.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>

        <section id="rules" className="rcf-box" aria-labelledby="rcf-rules-h" data-no-troll="">
          <h3 id="rcf-rules-h" className="rcf-colophon__h">{WORKSHOP_RULES.title}</h3>
          <ol className="rcf-box__rules">
            {WORKSHOP_RULES.items.map((it) => (
              <li key={it.numeral}>
                <span className="rcf-box__num" aria-hidden="true">{it.numeral}</span>
                <span>{it.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rcf-colophon__block" aria-labelledby="rcf-setin">
          <h3 id="rcf-setin" className="rcf-colophon__h">{c.setIn.heading}</h3>
          <ul className="rcf-setin">
            {c.setIn.lines.map((l) => (
              <li key={l.face} className={`rcf-setin__${l.face}`}>
                {l.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="rcf-colophon__block" aria-labelledby="rcf-with">
          <h3 id="rcf-with" className="rcf-colophon__h">{c.printedWith.heading}</h3>
          <p className="rcf-with">{c.printedWith.items.join(' · ')}</p>
          <p className="rcf-colophon__note">{c.printedWith.note}</p>
        </section>

        <section className="rcf-colophon__block" aria-labelledby="rcf-meet">
          <h3 id="rcf-meet" className="rcf-colophon__h">{c.proofreader.heading}</h3>
          <figure className="rcf-sheet">
            <div className="rcf-sheet__faces">
              {c.proofreader.faces.map((f) => (
                <figure key={f.mood} className="rcf-sheet__face">
                  <Tinsel mood={f.mood as 'welcome' | 'smug' | 'shock' | 'judge'} pose="bust" size={96} />
                  <figcaption>{f.caption}</figcaption>
                </figure>
              ))}
            </div>
            <figcaption className="rcf-sheet__title">{c.proofreader.sheetTitle}</figcaption>
          </figure>
          <p>{c.proofreader.bio}</p>
        </section>

        <footer className="rcf-colophon__end">
          <Fleuron className="rcf-colophon__fleuron" />
          <p className="rcf-colophon__endmark">{c.endMark}</p>
          <div className="rcf-colophon__skip">
            <Control trollKey="colophon:skip-epilogue" kind="nav" variant="ticket" look={{ variant: 'red', size: 'lg' }} label={c.skip.label} action={() => services.skipToEpilogue()}>
              {c.skip.visible}
            </Control>
          </div>
        </footer>
      </article>
    </div>
  );
}
