import type { CSSProperties } from 'react';
import { KeyCap } from '../../ui';
import { LOADER_RECEIPT } from '../../data/copy/shop';
import { useReducedMotionPref } from '../../core/motion';
import { GOLD, GOLD_HI, GOLD_LO, ICE, INK, KRAFT, RED, SNOW, UMBER } from '../../art/scenes/emporium/palette';
import { shownPercent, stopwatchText, type RoomLoaderView } from './loader';

/*
 * Loader variant 8 (spec 7.10): the register drawer's receipt roll that will not feed. L04 drives it through
 * `view` (the engine's ProgressView or the mock). During the climb the roll turns and the paper feeds;
 * at 99% the paper buckles at the slot, a red jam tab pokes out and the roll stops, twitching once at +5 s.
 * The printed percent reads exactly 99 for the whole hang. Cancel keeps the cart.
 */

export interface ReceiptRollLoaderProps {
  view: RoomLoaderView;
  onCancel: () => void;
  /** Title printed at the top of the stub. */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

export function ReceiptRollArt({ state, twitch = false }: { state: 'feeding' | 'jammed' | 'still'; twitch?: boolean }) {
  return (
    <svg className="emp-roll__art" data-state={state} data-twitch={twitch ? 'true' : 'false'} viewBox="0 0 220 104" aria-hidden="true" focusable="false">
      {/* wall bracket */}
      <g transform="translate(1.3 1)">
        <rect x="58" y="8" width="104" height="12" rx="3" fill={GOLD} />
        <rect x="62" y="10" width="40" height="3" rx="1.5" fill={GOLD_HI} />
        <path d="M70 20 V44 M150 20 V44" stroke={GOLD_LO} strokeWidth={5} strokeLinecap="round" />
      </g>
      <path d="M70 20 V44 M150 20 V44" stroke={INK} strokeWidth={1.4} strokeLinecap="round" fill="none" />
      <rect x="58" y="8" width="104" height="12" rx="3" fill="none" stroke={INK} strokeWidth={2} />
      {/* the roll */}
      <g className="emp-roll__spool">
        <circle cx="110" cy="48" r="34" fill={SNOW} stroke={INK} strokeWidth={2.6} />
        <path d="M132 30 A28 28 0 0 1 128 74 A34 34 0 0 0 132 30 Z" fill={ICE} opacity={0.7} />
        <circle cx="110" cy="48" r="24" fill="none" stroke={INK} strokeWidth={0.9} opacity={0.35} />
        <circle cx="110" cy="48" r="16" fill="none" stroke={INK} strokeWidth={0.9} opacity={0.35} />
        <circle cx="110" cy="48" r="10" fill={KRAFT} stroke={INK} strokeWidth={1.8} />
        <g className="emp-roll__hub">
          <path d="M110 40 V56 M103 44 L117 52 M103 52 L117 44" stroke={UMBER} strokeWidth={2} strokeLinecap="round" />
          <circle cx="110" cy="48" r="3" fill={GOLD} stroke={INK} strokeWidth={1.2} />
        </g>
      </g>
      {/* the tail of paper leaving the roll */}
      <rect x="84" y="80" width="52" height="24" fill={SNOW} />
      <g className="emp-roll__feed" stroke={INK} strokeWidth={0.9} opacity={0.45}>
        <path d="M92 80 H128 M92 88 H124 M92 96 H128 M92 104 H120" />
      </g>
      <path d="M84 80 V104 M136 80 V104" stroke={INK} strokeWidth={1.8} />
      {state === 'jammed' ? (
        <g>
          <path d="M80 82 L92 90 L84 96 L100 100 L92 104 H128 L120 98 L136 94 L126 88 L140 82 Z" fill={SNOW} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M92 90 L104 88 M100 100 L114 96 M120 98 L128 92" stroke={INK} strokeWidth={1} opacity={0.6} />
          <g className="emp-roll__jamtab">
            <path d="M138 84 L170 76 L174 92 L142 98 Z" fill={RED} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
            <text x="156" y="91" textAnchor="middle" fontSize="9" fontWeight={800} fill={SNOW} style={{ fontFamily: 'var(--font-sans)' }} transform="rotate(-12 156 88)">
              {LOADER_RECEIPT.jamTab}
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}

export function ReceiptRollLoader({ view, onCancel, title, className, style }: ReceiptRollLoaderProps) {
  const reduced = useReducedMotionPref();
  const pct = shownPercent(view);
  const hang = view.phase === 'hang';
  const state = hang ? 'jammed' : view.phase === 'complete' ? 'still' : reduced ? 'still' : 'feeding';
  return (
    <div
      className={className ? `emp-roll ${className}` : 'emp-roll'}
      style={style}
      data-phase={view.phase}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${pct} percent. ${view.line}`}
      aria-label={title ?? view.title ?? 'Processing your imaginary payment'}
    >
      <ReceiptRollArt state={state} twitch={view.twitch && !reduced} />
      <div className="emp-roll__stub">
        <p className="emp-roll__head">{LOADER_RECEIPT.heading}</p>
        <p className="emp-roll__title">{title ?? view.title ?? 'Processing your imaginary payment'}</p>
        <p className="emp-roll__pct tabular" aria-hidden="true">
          {pct}
          <span className="emp-roll__pctsign">%</span>
        </p>
        <p className="emp-roll__line" aria-live="off">
          {view.line}
        </p>
        <p className="emp-roll__watch" data-on={hang ? 'true' : 'false'} aria-hidden={!hang}>
          {LOADER_RECEIPT.stopwatch}: {stopwatchText(view.hangElapsedMs)} S
        </p>
      </div>
      <KeyCap className="emp-roll__cancel" size="sm" tone="ivory" onClick={onCancel} data-chaos-safe="" aria-label={LOADER_RECEIPT.cancelAria}>
        {LOADER_RECEIPT.cancel}
      </KeyCap>
    </div>
  );
}
