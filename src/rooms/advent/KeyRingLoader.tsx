import type { CSSProperties } from 'react';
import { KeyCap } from '../../ui';
import { useReducedMotionPref } from '../../core/motion';
import { ADVENT_COPY } from '../../data/copy/advent';
import { GOLD, GOLD_HI, GOLD_LO, INK, SNOW, UMBER, WALNUT } from '../../art/scenes/emporium/palette';
import { shownPercent, stopwatchText, type RoomLoaderView } from '../shop/loader';

/*
 * Loader variant 6 (spec 7.10): the key ring, door 11 (L06). A brass ring of keys jangles through the climb;
 * at 99% the key sits half in the clock-door lock and will not turn, the ring hangs still and twitches 1 px
 * once at +5 s. Printed percent is exactly 99 for the whole hang. Cancel stops the search and keeps the door shut.
 */

export interface KeyRingLoaderProps {
  view: RoomLoaderView;
  onCancel: () => void;
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const KEYS: { a: number; len: number; teeth: number }[] = [
  { a: -64, len: 66, teeth: 3 },
  { a: -30, len: 74, teeth: 4 },
  { a: 4, len: 70, teeth: 2 },
  { a: 38, len: 62, teeth: 3 },
  { a: 70, len: 68, teeth: 4 },
];

export function KeyRingArt({ state, twitch = false }: { state: 'jangling' | 'stuck' | 'still'; twitch?: boolean }) {
  return (
    <svg className="adv-ring__art" data-state={state} data-twitch={twitch ? 'true' : 'false'} viewBox="0 0 220 120" aria-hidden="true" focusable="false">
      {/* lock plate on the door */}
      <g transform="translate(1.3 1)">
        <rect x="150" y="22" width="56" height="76" rx="5" fill={GOLD_LO} />
      </g>
      <rect x="150" y="22" width="56" height="76" rx="5" fill={GOLD} stroke={INK} strokeWidth={2.4} />
      <rect x="156" y="28" width="44" height="64" rx="3" fill="none" stroke={GOLD_HI} strokeWidth={1.4} />
      <path d="M178 52 a7 7 0 1 1 0.1 0 M178 58 v14" stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      {/* ring and keys, hung from a hook */}
      <g className="adv-ring__swing">
        <circle cx="56" cy="22" r="5" fill={WALNUT} stroke={INK} strokeWidth={2} />
        <g className="adv-ring__keys">
          {KEYS.map((k, i) => (
            <g key={i} transform={`translate(56 40) rotate(${k.a})`} className="adv-ring__key" style={{ ['--i' as string]: i }}>
              <path d={`M0 6 V${k.len}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
              <path d={`M0 6 V${k.len}`} stroke={i % 2 ? GOLD_HI : GOLD} strokeWidth={5} strokeLinecap="round" />
              {Array.from({ length: k.teeth }, (_, t) => (
                <path key={t} d={`M0 ${k.len - 6 - t * 9} h${t % 2 ? 9 : 7}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
              ))}
            </g>
          ))}
          <circle cx="56" cy="40" r="22" fill="none" stroke={INK} strokeWidth={9} />
          <circle cx="56" cy="40" r="22" fill="none" stroke={GOLD_HI} strokeWidth={4.6} />
          <circle cx="56" cy="40" r="22" fill="none" stroke={GOLD_LO} strokeWidth={1.2} strokeDasharray="3 5" />
        </g>
      </g>
      {/* the one key that is half in the lock */}
      <g className="adv-ring__stuck" opacity={state === 'jangling' ? 0 : 1}>
        <path d="M120 60 H172" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M120 60 H172" stroke={GOLD_HI} strokeWidth={5} strokeLinecap="round" />
        <circle cx="112" cy="60" r="11" fill={GOLD_HI} stroke={INK} strokeWidth={2.4} />
        <circle cx="112" cy="60" r="4" fill={UMBER} />
        <path d="M158 60 v8 M150 60 v6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M184 40 l8-8 M190 66 l10 4" stroke={SNOW} strokeWidth={2} strokeLinecap="round" opacity={0.0} />
      </g>
    </svg>
  );
}

export function KeyRingLoader({ view, onCancel, title, className, style }: KeyRingLoaderProps) {
  const reduced = useReducedMotionPref();
  const pct = shownPercent(view);
  const hang = view.phase === 'hang';
  const state = hang ? 'stuck' : view.phase === 'complete' || reduced ? 'still' : 'jangling';
  const label = title ?? view.title ?? 'Finding the key';
  return (
    <div
      className={className ? `adv-ring ${className}` : 'adv-ring'}
      style={style}
      data-phase={view.phase}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${pct} percent. ${view.line}`}
      aria-label={label}
    >
      <p className="adv-ring__tag">{ADVENT_COPY.keyRingTag}</p>
      <KeyRingArt state={state} twitch={view.twitch && !reduced} />
      <div className="adv-ring__stub">
        <p className="adv-ring__title">{label}</p>
        <p className="adv-ring__pct tabular" aria-hidden="true">
          {pct}
          <span className="adv-ring__pctsign">%</span>
        </p>
        <p className="adv-ring__line" aria-live="off">
          {view.line}
        </p>
        <p className="adv-ring__watch" data-on={hang ? 'true' : 'false'} aria-hidden={!hang}>
          {ADVENT_COPY.stopwatch}: {stopwatchText(view.hangElapsedMs)} S
        </p>
      </div>
      <KeyCap className="adv-ring__cancel" size="sm" tone="ivory" onClick={onCancel} data-chaos-safe="" aria-label={ADVENT_COPY.keyRingCancelAria}>
        {ADVENT_COPY.keyRingCancel}
      </KeyCap>
    </div>
  );
}
