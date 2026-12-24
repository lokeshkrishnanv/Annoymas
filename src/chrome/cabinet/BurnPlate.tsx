import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CABINET_COPY } from '../copy';

/*
 * "Burn the Records" (spec 7.13): a red enamel plate with a match. Press and hold for 1.5 s while a fuse
 * burns along its bottom edge (pointer, or hold Space or Enter). Letting go early puts the fuse out.
 * Completing the hold calls onArmed: the cabinet then shows exactly one honest confirmation.
 * The hold is functional timing, so it runs in reduced motion too (the flame simply does not flicker).
 */

export const BURN_HOLD_MS = 1500;

export function BurnPlate({ onArmed, disabled = false }: { onArmed: () => void; disabled?: boolean }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const keyDown = useRef(false);

  const stop = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    setHolding(false);
  };
  const start = () => {
    if (disabled || timer.current !== undefined) return;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      setHolding(false);
      onArmed();
    }, BURN_HOLD_MS);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat || keyDown.current) return;
    keyDown.current = true;
    start();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    keyDown.current = false;
    stop();
  };
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    start();
  };

  return (
    <button
      type="button"
      className="burn"
      data-chaos-safe
      data-holding={holding || undefined}
      disabled={disabled}
      aria-describedby="np-burn-hint"
      onPointerDown={onPointerDown}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="burn__face">
        <svg className="burn__match" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">
          <path d="M8 25 L19.6 9.6" stroke="#2B1B12" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M8 25 L19.6 9.6" stroke="#C29A6B" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="21" cy="7.8" rx="3.6" ry="4.4" transform="rotate(37 21 7.8)" fill="#6B1E2B" stroke="#2B1B12" strokeWidth="1.5" />
          <path className="burn__flame" d="M22.6 4.6 C 20.6 2.6, 22.4 0.4, 23.8 0.2 C 23.4 1.8, 26.4 2.4, 25 4.8 C 24.4 5.8, 23.2 5.6, 22.6 4.6 Z" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1" />
        </svg>
        <span className="burn__label">{CABINET_COPY.burn}</span>
      </span>
      <span className="burn__fuse" aria-hidden="true">
        <span className="burn__ash" />
        <span className="burn__ember" />
      </span>
      <span id="np-burn-hint" className="burn__hint">
        {holding ? CABINET_COPY.burnHolding : CABINET_COPY.burnHint}
      </span>
    </button>
  );
}
