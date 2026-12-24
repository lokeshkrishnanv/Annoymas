import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../../art/Icon';
import { polar, annularSector } from '../../art/geometry';
import type { GameProgressView } from '../types';
import { VISE_COPY } from './copy';
import { stopwatchText } from './logic';

/*
 * Cabinet-face instruments for the Wrapping Vise: the brass timer dial, the kraft tape measure, the nested-gift
 * pips, the in-window press jam (L07), the typed instruction card in its brass holder and the result ticket.
 */

const INK = '#2B1B12';

/* ------------------------------------------------------------------ brass timer dial */

export function TimerDial({ secondsLeft, totalSeconds, frozen, size = 76 }: { secondsLeft: number; totalSeconds: number; frozen?: boolean; size?: number }) {
  const elapsed = Math.max(0, Math.min(totalSeconds, totalSeconds - secondsLeft));
  const deg = (elapsed / totalSeconds) * 360;
  const redFrom = ((totalSeconds - 10) / totalSeconds) * 360;
  const ticks = Array.from({ length: 15 }, (_, i) => i);
  return (
    <div className={['vise-dial', frozen ? 'is-frozen' : '', secondsLeft <= 10 ? 'is-late' : ''].join(' ')} role="timer" aria-label={`${secondsLeft} seconds left`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <circle cx="50" cy="50" r="47" fill="#B98A3E" stroke={INK} strokeWidth="2.5" />
        <path d="M 16.8 16.8 A 47 47 0 0 1 83.2 16.8 A 43 43 0 0 0 16.8 16.8 Z" fill="#DDBA72" />
        <path d="M 83.2 83.2 A 47 47 0 0 1 16.8 83.2 A 43 43 0 0 0 83.2 83.2 Z" fill="#7C5A24" />
        <circle cx="50" cy="50" r="39" fill="#FBF6EA" stroke={INK} strokeWidth="2" />
        <path d={annularSector(50, 50, 38, 30, redFrom, 360)} fill="#B23A30" opacity=".85" />
        {ticks.map((i) => {
          const major = i % 3 === 0;
          const a = polar(50, 50, 37.5, i * 24);
          const b = polar(50, 50, major ? 29 : 32.5, i * 24);
          return <path key={i} d={`M${a.x.toFixed(2)} ${a.y.toFixed(2)} L${b.x.toFixed(2)} ${b.y.toFixed(2)}`} stroke={INK} strokeWidth={major ? 2.4 : 1.4} strokeLinecap="round" />;
        })}
        <g className="vise-dial__needle" style={{ transform: `rotate(${deg}deg)` }}>
          <path d="M50 56 L48 50 L50 15 L52 50 Z" fill="#B23A30" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        <circle cx="50" cy="50" r="5" fill="#B98A3E" stroke={INK} strokeWidth="1.6" />
      </svg>
      <span className="vise-dial__digits tabular" aria-hidden="true">
        {String(Math.max(0, secondsLeft)).padStart(2, '0')}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ nested-gift pips */

export function GiftPips({ gift, opened }: { gift: number; opened: number }) {
  const sizes = [40, 28, 16];
  const fills = ['#B23A30', '#1F3D2B', '#6B1E2B'];
  return (
    <div className="vise-pips">
      <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        {sizes.map((s, i) => {
          const o = (48 - s) / 2;
          const isOpen = i < opened;
          return (
            <g key={i}>
              <rect x={o} y={o} width={s} height={s} fill={isOpen ? 'none' : fills[i]} stroke={INK} strokeWidth={i === gift && !isOpen ? 2.6 : 1.6} strokeDasharray={isOpen ? '3 2.5' : undefined} />
              {!isOpen && i === sizes.length - 1 ? <path d={`M24 ${o} V${o + s} M${o} 24 H${o + s}`} stroke="#DDBA72" strokeWidth="2" /> : null}
            </g>
          );
        })}
      </svg>
      <span className="vise-plate__engraved">
        Gift {Math.min(3, gift + 1)} of 3
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ kraft tape measure */

export function TapeMeasure({ percent, snapping }: { percent: number; snapping: boolean }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div className={['vise-tape', snapping ? 'is-snapping' : ''].join(' ')} style={{ '--p': p } as CSSProperties} aria-hidden="true">
      <div className="vise-tape__groove" />
      <span className="vise-tape__stop tabular">100</span>
      <div className="vise-tape__reveal">
        <div className="vise-tape__strip">
          {Array.from({ length: 51 }, (_, i) => {
            const v = i * 2;
            const kind = v % 10 === 0 ? 'is-major' : v % 5 === 0 ? 'is-mid' : '';
            return <span key={v} className={`vise-tape__tick ${kind}`} style={{ left: `${v}%` }} />;
          })}
          {Array.from({ length: 11 }, (_, i) => (
            <span key={i} className={`vise-tape__num ${i % 2 ? 'is-odd' : ''}`} style={{ left: `${i * 10}%` }}>
              {i * 10}
            </span>
          ))}
        </div>
      </div>
      <span className="vise-tape__hook" />
      <div className="vise-tape__casewrap">
        <span className="vise-tape__case" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the in-window press jam (L07) */

export interface ProgressStore {
  get: () => GameProgressView | null;
  set: (v: GameProgressView | null) => void;
  subscribe: (f: () => void) => () => void;
}

export function createProgressStore(): ProgressStore {
  let v: GameProgressView | null = null;
  const subs = new Set<() => void>();
  return {
    get: () => v,
    set: (next) => {
      v = next;
      subs.forEach((f) => f());
    },
    subscribe: (f) => {
      subs.add(f);
      return () => {
        subs.delete(f);
      };
    },
  };
}

/**
 * The jam is printed on the tissue paper stuck in the last box. It reads exactly 99% for the whole hang,
 * with the red jam tab and the stopwatch chip counting in 0.1 s steps.
 */
export function RevealJam({ store, title }: { store: ProgressStore; title: string }) {
  const view = useSyncExternalStore(store.subscribe, store.get, store.get);
  const phase = view?.phase ?? 'climb';
  const shown = phase === 'hang' ? 99 : phase === 'complete' ? 100 : Math.min(99, Math.max(0, Math.round(view?.value ?? 0)));
  const hang = phase === 'hang';
  const twitch = hang && (view?.hangElapsedMs ?? 0) >= 5000;
  const task = phase === 'complete' ? 'PRINTED' : 'UNFOLDING THE TISSUE';
  return (
    <div
      className={['vise-jam', hang ? 'is-hang' : '', phase === 'complete' ? 'is-done' : ''].join(' ')}
      role="progressbar"
      aria-label={title}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={shown}
      aria-valuetext={`${shown} percent`}
      data-vise-jam={shown}
    >
      <p className="vise-jam__kicker">Please wait · the vise is revealing</p>
      <h3 className="vise-jam__title">{title}</h3>
      <div className={['vise-jam__strip', twitch ? 'is-twitch' : ''].join(' ')} style={{ '--v': shown } as CSSProperties}>
        <span className="vise-jam__task">{task}</span>
        <div className="vise-jam__ink">
          <div className="vise-jam__inkin">
            <span className="vise-jam__task is-snow">{task}</span>
          </div>
        </div>
        {hang ? (
          <svg className="vise-jam__tab" viewBox="0 0 18 30" preserveAspectRatio="none" aria-hidden="true">
            <rect width="18" height="30" fill="url(#np-hazard)" />
            <rect width="18" height="30" fill="none" stroke={INK} strokeWidth="2" />
          </svg>
        ) : null}
      </div>
      <div className="vise-jam__row">
        <p className="vise-jam__line" aria-live="polite">
          {view?.line ?? ''}
        </p>
        <span className="vise-jam__pct tabular" data-vise-pct>
          {shown}%
        </span>
      </div>
      <div className={['vise-chip', hang || phase === 'complete' ? 'is-on' : ''].join(' ')}>
        <Icon name="stopwatch" size={16} />
        <span>TIME AT 99%: {stopwatchText(view?.hangElapsedMs ?? 0)} S</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ instruction card in a brass holder */

export function InstructionCard() {
  const c = VISE_COPY.card;
  return (
    <aside className="vise-card" aria-label="How to play the Wrapping Vise">
      <div className="vise-card__holder">
        <span className="vise-screw is-tl" />
        <span className="vise-screw is-tr" />
        <div className="vise-card__paper">
          <p className="vise-card__head">{c.heading}</p>
          <ol className="vise-card__list">
            {c.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ol>
          <p className="vise-card__rule">{c.rule}</p>
        </div>
        <p className="vise-card__plate">{c.plate}</p>
      </div>
      <p className="vise-card__note hand">{c.note}</p>
    </aside>
  );
}

/* ------------------------------------------------------------------ result ticket */

export interface ViseTicketContent {
  won: boolean;
  heading: string;
  sub: string;
  verdict: string;
  title?: string;
  score: number;
  fields: [string, string][];
}

export function ViseTicket({ t, actions }: { t: ViseTicketContent; actions: ReactNode }) {
  return (
    <div className={['vise-ticket', t.won ? 'is-won' : 'is-lost'].join(' ')} role="group" aria-label="Result ticket" data-vise-ticket={t.won ? 'won' : 'lost'}>
      <div className="vise-ticket__head">
        <p className="vise-ticket__name">{t.heading}</p>
        <p className="vise-ticket__sub">{t.sub}</p>
      </div>
      <p className="vise-ticket__verdict">{t.verdict}</p>
      <dl className="vise-ticket__fields">
        {t.fields.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className="tabular">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="vise-ticket__foot">
        {t.title ? <p className="vise-ticket__title">{t.title}</p> : <span />}
        <p className="vise-ticket__score tabular" aria-label={`Score ${t.score}`}>
          {t.score}
        </p>
      </div>
      <div className="vise-ticket__actions">{actions}</div>
    </div>
  );
}
