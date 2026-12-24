import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { animate, stagger } from 'animejs';
import { SB_COPY } from './copy';
import type { SwitchboardResultView, TickerLine } from './machine';

/*
 * Console furniture for THE SWITCHBOARD OF DOOM. Every piece is a named object: round lamps, mistake lamps,
 * the bell, the line-time gauge, the score window, the insult ticker, the typed card in its brass holder,
 * Tinsel's sticky note, the gummed WRONG. label and the result ticket. Presentational only.
 */

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** Reveal text at a steady typewriter pace (28 ms a character; instant under reduced motion). */
export function useTypewriter(text: string, key: number, totalMs: number, reduced: boolean): number {
  const [n, setN] = useState(() => (reduced || totalMs <= 0 ? text.length : 0));
  useLayoutEffect(() => {
    if (reduced || totalMs <= 0 || text.length === 0) {
      setN(text.length);
      return;
    }
    setN(0);
    const per = totalMs / text.length;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const k = Math.min(text.length, Math.floor((performance.now() - t0) / per) + 1);
      setN(k);
      if (k >= text.length) window.clearInterval(id);
    }, Math.max(16, Math.round(per)));
    return () => window.clearInterval(id);
  }, [text, key, totalMs, reduced]);
  return n;
}

function Typed({ text, shown, caret }: { text: string; shown: number; caret: boolean }) {
  return (
    <>
      <span>{text.slice(0, shown)}</span>
      {caret && shown < text.length ? <span className="sb-caret" /> : null}
      <span className="sb-typed-rest">{text.slice(shown)}</span>
    </>
  );
}

// ---- lamps ---------------------------------------------------------------------------------------

type LampState = 'off' | 'live' | 'done';

function Lamp({ state, numeral }: { state: LampState; numeral: string }) {
  const lit = state !== 'off';
  return (
    <span className="sb-lamp" data-state={state}>
      <svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true" focusable="false">
        <g className="sb-lamp__glow">
          <circle cx="22" cy="22" r="21" fill="#DDBA72" opacity="0.06" />
          <circle cx="22" cy="22" r="18" fill="#DDBA72" opacity="0.12" />
          <circle cx="22" cy="22" r="15.2" fill="#DDBA72" opacity="0.18" />
        </g>
        <circle cx="22" cy="22" r="12.5" fill="#B98A3E" stroke="#2B1B12" strokeWidth="2" />
        <path d="M13.2 13.2 A12.5 12.5 0 0 1 30.8 13.2 L28.6 15.4 A9.4 9.4 0 0 0 15.4 15.4 Z" fill="#DDBA72" />
        <circle cx="22" cy="22" r="8.6" fill={lit ? '#DDBA72' : '#3B2618'} stroke="#2B1B12" strokeWidth="1.4" className="sb-lamp__glass" />
        {lit ? (
          <ellipse cx="19" cy="18.6" rx="3.2" ry="2" transform="rotate(-30 19 18.6)" fill="#FBF6EA" opacity="0.8" />
        ) : (
          <path d="M16.5 19.5 A6 6 0 0 1 21 15.8" fill="none" stroke="#7C5A24" strokeWidth="1.6" strokeLinecap="round" />
        )}
      </svg>
      <span className="sb-lamp__num">{numeral}</span>
    </span>
  );
}

export function RoundLamps({ done, live }: { done: number; live: number | null }) {
  return (
    <div className="sb-lamps" role="img" aria-label={`Round lamps: ${done} of 5 calls connected`}>
      {ROMAN.map((r, i) => (
        <Lamp key={r} numeral={r} state={i < done ? 'done' : i === live ? 'live' : 'off'} />
      ))}
    </div>
  );
}

export function MistakeLamps({ strikes }: { strikes: number }) {
  return (
    <div className="sb-strikes" role="img" aria-label={`Mistakes: ${strikes} of 5`}>
      <span className="sb-strikes__label">Mistakes</span>
      <span className="sb-strikes__lamps">
        {[0, 1, 2, 3, 4].map((i) => {
          const lit = i < strikes;
          return (
            <svg key={i} className="sb-strike" data-lit={lit ? '' : undefined} viewBox="0 0 30 30" width="28" height="28" aria-hidden="true" focusable="false">
              {lit ? (
                <g>
                  <circle cx="15" cy="15" r="14.5" fill="#CF6A57" opacity="0.08" />
                  <circle cx="15" cy="15" r="12.4" fill="#CF6A57" opacity="0.16" />
                </g>
              ) : null}
              <circle cx="15" cy="15" r="9.6" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.8" />
              <circle cx="15" cy="15" r="6.4" fill={lit ? '#B23A30' : '#4A1520'} stroke="#2B1B12" strokeWidth="1.2" />
              {lit ? <ellipse cx="13" cy="12.6" rx="2.4" ry="1.4" transform="rotate(-30 13 12.6)" fill="#FBF6EA" opacity="0.75" /> : null}
            </svg>
          );
        })}
      </span>
    </div>
  );
}

// ---- bell ----------------------------------------------------------------------------------------

/** The wrong-answer bell on its bracket. ringKey bumps to ring it (the sound is the engine's 'bell'). */
export function Bell({ ringKey, reduced }: { ringKey: number; reduced: boolean }) {
  const swing = useRef<SVGGElement | null>(null);
  const [ringing, setRinging] = useState(false);
  useEffect(() => {
    if (!ringKey) return;
    setRinging(true);
    const off = window.setTimeout(() => setRinging(false), 520);
    let anim: ReturnType<typeof animate> | null = null;
    if (!reduced && swing.current) {
      anim = animate(swing.current, { rotate: [0, 18, -14, 9, -5, 0], duration: 640, ease: 'out(2)' });
    }
    return () => {
      window.clearTimeout(off);
      anim?.cancel();
    };
  }, [ringKey, reduced]);
  return (
    <span className="sb-bell" data-ringing={ringing ? '' : undefined} aria-hidden="true">
      <svg viewBox="0 0 64 60" width="58" height="54" focusable="false">
        <path d="M6 9 H34" stroke="#2B1B12" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M6 9 H34" stroke="#B98A3E" strokeWidth="2.6" strokeLinecap="round" />
        <g ref={swing} style={{ transformOrigin: '32px 9px', transformBox: 'view-box' }}>
          <path d="M32 9 V14" stroke="#2B1B12" strokeWidth="2.4" />
          <path d="M32 14 C21 14 19.5 24 19.5 31 C19.5 37 17 40 14 43 H50 C47 40 44.5 37 44.5 31 C44.5 24 43 14 32 14 Z" fill="#B98A3E" />
          <path d="M23.4 21.5 C25 17.5 28 15.6 32 15.6 L31 19 C28 19.4 26.4 21 25.6 24 Z" fill="#DDBA72" />
          <path d="M44.5 31 C44.5 37 47 40 50 43 H40 C42 39.6 42.6 35.6 42.6 31 Z" fill="#7C5A24" />
          <path d="M32 14 C21 14 19.5 24 19.5 31 C19.5 37 17 40 14 43 H50 C47 40 44.5 37 44.5 31 C44.5 24 43 14 32 14 Z" fill="none" stroke="#2B1B12" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="47.5" r="4" fill="#7C5A24" stroke="#2B1B12" strokeWidth="2" />
        </g>
        <g className="sb-bell__strokes" fill="none" stroke="#DDBA72" strokeWidth="2.2" strokeLinecap="round">
          <path d="M8 24 C5 28 5 33 8 37" />
          <path d="M56 24 C59 28 59 33 56 37" />
          <path d="M3 21 C-1 27 -1 34 3 40" />
        </g>
      </svg>
    </span>
  );
}

// ---- line-time gauge and score -------------------------------------------------------------------

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
}

/** A brass "line time" dial: the needle sweeps from the round's full time down to nought. */
export function LineGauge({ leftMs, totalMs, paused, idle }: { leftMs: number; totalMs: number; paused: boolean; idle: boolean }) {
  const total = Math.round(totalMs / 1000);
  const secs = Math.ceil(leftMs / 1000);
  const frac = totalMs > 0 ? Math.max(0, Math.min(1, leftMs / totalMs)) : 1;
  const A0 = -130;
  const A1 = 130;
  const angle = A0 + (A1 - A0) * frac;
  const ticks = Array.from({ length: total + 1 }, (_, i) => i);
  const redTo = A0 + ((A1 - A0) * 3) / total;
  return (
    <div className="sb-gauge" role="timer" aria-label={idle ? 'Line time' : `${secs} seconds left${paused ? ', paused' : ''}`}>
      <svg viewBox="0 0 120 120" width="116" height="116" aria-hidden="true" focusable="false">
        <circle cx="60" cy="60" r="56" fill="#B98A3E" stroke="#2B1B12" strokeWidth="2.4" />
        <path d="M20.4 20.4 A56 56 0 0 1 99.6 20.4 A50 50 0 0 0 20.4 20.4 Z" fill="#DDBA72" />
        <path d="M99.6 99.6 A56 56 0 0 1 20.4 99.6 A50 50 0 0 0 99.6 99.6 Z" fill="#7C5A24" />
        <circle cx="60" cy="60" r="48" fill="#F4EAD5" stroke="#2B1B12" strokeWidth="2" />
        <path d={arc(60, 60, 41, A0, redTo)} fill="none" stroke="#B23A30" strokeWidth="5" />
        {ticks.map((i) => {
          const a = A0 + ((A1 - A0) * i) / total;
          const major = i % 5 === 0;
          const p0 = polar(60, 60, major ? 36 : 39, a);
          const p1 = polar(60, 60, 44, a);
          return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#2B1B12" strokeWidth={major ? 2.2 : 1.1} strokeLinecap="round" />;
        })}
        {ticks
          .filter((i) => i % 5 === 0)
          .map((i) => {
            const a = A0 + ((A1 - A0) * i) / total;
            const p = polar(60, 60, 27.5, a);
            return (
              <text key={i} x={p.x} y={p.y + 4} textAnchor="middle" className="sb-gauge__num">
                {i}
              </text>
            );
          })}
        <g className="sb-gauge__needle" style={{ transform: `rotate(${angle}deg)` }}>
          <path d="M60 64 L58.4 60 L60 19 L61.6 60 Z" fill="#B23A30" stroke="#2B1B12" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
        <circle cx="60" cy="60" r="6" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.8" />
        {paused ? (
          <g>
            <circle cx="60" cy="60" r="48" fill="#A8C8D6" opacity="0.38" />
            <path d="M33 37 C38 30 45 26 52 25" fill="none" stroke="#FBF6EA" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
          </g>
        ) : null}
      </svg>
      <span className="sb-gauge__read tabular">{idle ? '--' : secs}</span>
      <span className="sb-gauge__label">
        Line time
        {paused ? <span className="sb-gauge__paused hand">{SB_COPY.pausedTag}</span> : null}
      </span>
    </div>
  );
}

export function ScoreWindow({ score, best }: { score: number; best?: number }) {
  const digits = String(Math.max(0, Math.min(9999, score))).padStart(4, '0').split('');
  return (
    <div className="sb-score" aria-label={`Score ${score}${best ? `, best ${best}` : ''}`} role="group">
      <span className="sb-score__label">Score</span>
      <span className="sb-score__wheels tabular" aria-hidden="true">
        {digits.map((d, i) => (
          <span key={i} className="sb-score__wheel">
            {d}
          </span>
        ))}
      </span>
      {best ? (
        <span className="sb-score__best" aria-hidden="true">
          {SB_COPY.bestLabel} <span className="tabular">{best.toLocaleString('en-GB')}</span>
        </span>
      ) : null}
    </div>
  );
}

// ---- ticker --------------------------------------------------------------------------------------

/** The insult ticker: a buff tape in a brass guide that types each line. */
export function Ticker({ line, reduced }: { line: TickerLine; reduced: boolean }) {
  const shown = useTypewriter(line.text, line.key, line.text.length * 28, reduced);
  return (
    <div className="sb-ticker" data-tone={line.tone}>
      <span className="sb-ticker__guide" aria-hidden="true">Ticker</span>
      <span className="sb-ticker__tape">
        <span className="sb-ticker__text" aria-hidden="true">
          <Typed text={line.text} shown={shown} caret={!reduced} />
        </span>
        <span className="sr-only" aria-live="polite">
          {line.text}
        </span>
      </span>
    </div>
  );
}

// ---- typed card and sticky note (local; room-arcade's TypedCard and StickyNote replace these when wired) --

export interface CardView {
  text: string;
  heading: string;
  sub?: string;
  key: number;
  typingMs: number;
}

/** The TRUE instruction: Special Elite 17 px uppercase, cocoa on an aged card in a brass card holder (spec 3.5). */
export function TypedCardHolder({ card, reduced, children }: { card: CardView; reduced: boolean; children?: ReactNode }) {
  const shown = useTypewriter(card.text, card.key, card.typingMs, reduced);
  return (
    <div className="sb-holder">
      <span className="sb-holder__clip sb-holder__clip--l" aria-hidden="true" />
      <span className="sb-holder__clip sb-holder__clip--r" aria-hidden="true" />
      <div className="sb-card" data-sb-card="">
        <p className="sb-card__head">
          {card.heading}
          {card.sub ? <span className="sb-card__sub"> · {card.sub}</span> : null}
        </p>
        <p className="sb-card__text" aria-hidden="true">
          <Typed text={card.text} shown={shown} caret={!reduced} />
        </p>
        <p className="sr-only" aria-live="polite" data-sb-card-text="">
          {card.heading}
          {card.sub ? `, ${card.sub}` : ''}. {card.text}
        </p>
      </div>
      {children}
    </div>
  );
}

/** A FAKE instruction: Tinsel's handwritten sticky note slapped over the card (spec 3.5). */
export function StickyNote({ fake, reduced }: { fake: { text: string; key: number } | null; reduced: boolean }) {
  return (
    <AnimatePresence>
      {fake ? (
        <motion.div
          key={fake.key}
          className="sb-sticky"
          role="note"
          aria-label={`Handwritten note from Tinsel: ${fake.text}`}
          initial={reduced ? { opacity: 0, y: 8, rotate: 3 } : { opacity: 0, scale: 1.25, rotate: 10 }}
          animate={reduced ? { opacity: 1, y: 0, rotate: 3, transition: { duration: 0.15 } } : { opacity: 1, scale: 1, rotate: 3, transition: { duration: 0.14, ease: [0.6, 0, 0.9, 0.3] } }}
          exit={reduced ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, y: 46, rotate: 14, transition: { duration: 0.28, ease: [0.5, 0, 0.9, 0.4] } }}
        >
          <span className="sb-sticky__tape" aria-hidden="true" />
          <span className="sb-sticky__text hand">{fake.text}</span>
          <span className="sb-sticky__sig hand" aria-hidden="true">
            {SB_COPY.fakeSignature}
          </span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

// ---- the WRONG. stamp ----------------------------------------------------------------------------

const SPECKS = [
  { x: -1, y: -0.55 },
  { x: 0.95, y: -0.7 },
  { x: 1.05, y: 0.45 },
  { x: -0.9, y: 0.6 },
  { x: 0.15, y: -1 },
  { x: -0.25, y: 1 },
];

/**
 * A gummed label Tinsel slaps across the panel, stamped WRONG. in red (stamp slam, spec 9.3: scale 1.6 to 1
 * with a turn in 140 ms, a one-frame squash, six ink specks). Red stays on light paper, never on the brass.
 */
export function WrongStamp({ wrong, reduced }: { wrong: { key: number; word: string }; reduced: boolean }) {
  const root = useRef<HTMLDivElement | null>(null);
  const [live, setLive] = useState(0);
  useEffect(() => {
    if (!wrong.key) return;
    setLive(wrong.key);
    const hide = window.setTimeout(() => setLive(0), reduced ? 1100 : 1250);
    return () => window.clearTimeout(hide);
  }, [wrong.key, reduced]);

  useEffect(() => {
    const el = root.current;
    if (!live || !el || reduced) return;
    const label = el.querySelector(`[data-live="${live}"] .sb-wrong__label`);
    const specks = el.querySelectorAll(`[data-live="${live}"] .sb-wrong__speck`);
    const a1 = label
      ? animate(label, {
          keyframes: [
            { scale: 1.6, rotate: -15, opacity: 0, duration: 0 },
            { scale: 1, rotate: -8, opacity: 1, duration: 140, ease: 'in(3)' },
            { scaleY: 0.94, duration: 16 },
            { scaleY: 1, duration: 60 },
          ],
        })
      : null;
    const a2 = animate(specks, {
      x: (_t?: unknown, i = 0) => SPECKS[i % SPECKS.length].x * (70 + (i % 3) * 18),
      y: (_t?: unknown, i = 0) => SPECKS[i % SPECKS.length].y * (34 + (i % 2) * 12),
      scale: [0.4, 1],
      opacity: [{ to: 1, duration: 40 }, { to: 0, duration: 520, delay: 240 }],
      duration: 300,
      delay: stagger(12, { start: 130 }),
      ease: 'out(3)',
    });
    return () => {
      a1?.cancel();
      a2.cancel();
    };
  }, [live, reduced]);

  return (
    <div className="sb-wrong" ref={root} aria-hidden="true">
      <AnimatePresence>
        {live ? (
          <motion.div
            key={live}
            data-live={live}
            className="sb-wrong__inner"
            initial={reduced ? { opacity: 0 } : { opacity: 1 }}
            animate={{ opacity: 1, transition: { duration: reduced ? 0.15 : 0 } }}
            exit={{ opacity: 0, transition: { duration: 0.22 } }}
          >
            <span className="sb-wrong__label" style={reduced ? { transform: 'rotate(-8deg)' } : undefined}>
              <span className="sb-wrong__word">{wrong.word}</span>
            </span>
            {SPECKS.map((_, i) => (
              <span key={i} className="sb-wrong__speck" />
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// ---- result ticket (local; room-arcade's ResultTicket replaces it when wired) ---------------------

export interface ResultTicketLocalProps {
  result: SwitchboardResultView;
  reduced: boolean;
  actions: ReactNode;
}

/** The result ticket that slides out of the ticket slot (Special Elite, notched). */
export function SwitchboardTicket({ result, reduced, actions }: ResultTicketLocalProps) {
  const T = SB_COPY.ticket;
  return (
    <motion.div
      className="sb-ticket-wrap"
      initial={reduced ? { opacity: 0, y: 8 } : { y: '-62%', opacity: 1 }}
      animate={{ y: 0, opacity: 1, transition: reduced ? { duration: 0.15 } : { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] } }}
    >
      <span className="sb-ticket-slot" aria-hidden="true" />
      <div className="sb-ticket" data-won={result.won ? '' : undefined} data-sb-ticket="">
        <span className="sb-ticket__shadow" aria-hidden="true" />
        <div className="sb-ticket__face">
          <p className="sb-ticket__head">{T.head}</p>
          <p className="sb-ticket__row">
            <span>{T.rounds(result.rounds)}</span>
            <span aria-hidden="true"> · </span>
            <span>{T.insults(result.insults)}</span>
          </p>
          {result.won ? (
            <p className="sb-ticket__verdict">{T.winVerdict}</p>
          ) : (
            <>
              <p className="sb-ticket__line">{T.loseLine}</p>
              <p className="sb-ticket__verdict">{T.loseVerdict}</p>
            </>
          )}
          <dl className="sb-ticket__fields">
            <div>
              <dt>{T.fields.mistakes}</dt>
              <dd className="tabular">{result.mistakes}</dd>
            </div>
            <div>
              <dt>{T.fields.timeouts}</dt>
              <dd className="tabular">{result.timeouts}</dd>
            </div>
            <div>
              <dt>{T.fields.ranAway}</dt>
              <dd className="tabular">{result.ranAway}</dd>
            </div>
            <div>
              <dt>{T.fields.notes}</dt>
              <dd className="tabular">{result.notesIgnored}</dd>
            </div>
          </dl>
          <p className="sb-ticket__score">
            <span className="sb-ticket__score-label">{T.score}</span>
            <span className="sb-ticket__score-num tabular">{result.score.toLocaleString('en-GB')}</span>
          </p>
          {result.won ? <span className="sb-ticket__stamp">Saved</span> : <span className="sb-ticket__stamp sb-ticket__stamp--void">Void</span>}
        </div>
      </div>
      <div className="sb-ticket__actions">{actions}</div>
    </motion.div>
  );
}
