import { useId } from 'react';
import { WISHES_COPY } from '../../data/copy/wishes';
import { PostageStampArt } from '../../art/scenes/letters/Postage';
import { Impression, PencilNote, useHold } from './bits';

/*
 * WS4 "Lick the stamp": press and hold for 1.2 s (pointer, or hold Space or Enter) while a ring fills.
 * The view decides what a full hold means (the first one is "Too dry. Lick harder.").
 * A hold interaction, so it is a plain safe button rather than a trollable Control.
 * Owner: room-wishes-office.
 */

export type LickState = 'dry' | 'too-dry' | 'licked';

export interface LickStampProps {
  state: LickState;
  /** A full hold has completed (1.2 s). */
  onHeld: () => void;
  /** Overrides the hint line under the stamp (e.g. after SEND without postage). */
  message?: string | null;
  /** Nudges the stamp (SEND was pressed without postage). Level-triggered: wiggles while true. */
  nudge?: boolean;
  holdMs?: number;
  disabled?: boolean;
}

export function LickStamp({ state, onHeld, message, nudge, holdMs = 1200, disabled }: LickStampProps) {
  const hint = useId();
  const c = WISHES_COPY;
  const ref = useHold({ ms: holdMs, disabled: disabled || state === 'licked', onComplete: onHeld });
  const line = message ?? (state === 'too-dry' ? c.tooDry : state === 'licked' ? c.licked : c.postageHint);
  return (
    <div className="wl-lick" data-state={state} data-nudge={nudge ? 'true' : undefined}>
      <button
        ref={ref}
        type="button"
        className="wl-lick__btn"
        aria-label={c.stampLabel}
        aria-describedby={hint}
        aria-disabled={disabled ? true : undefined}
        data-chaos-safe=""
      >
        <svg className="wl-lick__ring" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <circle cx="60" cy="60" r="54" className="wl-lick__track" />
          <circle cx="60" cy="60" r="54" className="wl-lick__fill" pathLength={1} />
        </svg>
        <span className="wl-lick__stamp">
          <PostageStampArt width="100%" licked={state === 'licked'} />
          {state === 'licked' ? <Impression lines={['OK']} ink="spruce" rotate={-6} size={15} slam className="wl-lick__ok" /> : null}
        </span>
        <span className="wl-lick__cap">{state === 'licked' ? 'Postage paid' : 'Lick the stamp'}</span>
      </button>
      <span id={hint} className="wl-lick__hint" aria-live="polite">
        {state === 'too-dry' && !message ? (
          <PencilNote rotate={-3} size={19}>
            {line}
          </PencilNote>
        ) : (
          line
        )}
      </span>
    </div>
  );
}
