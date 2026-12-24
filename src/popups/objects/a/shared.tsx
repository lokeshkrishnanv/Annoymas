import { animate } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { mulberry32, seedOf, seededRotation } from '../../../art/geometry';
import { useReducedMotionPref } from '../../../core/motion';
import type { CloseVia, PopupAction, PopupCue } from './types';

/*
 * Shared hooks and keys for the popups-a objects.
 * The keys here are the popup-local press furniture (stamp, typewriter key, bevel key). They follow
 * the spec 7.5 recipes and stay inside src/popups so the objects render while the ui-kit is being built.
 */

/** Keep the latest value of a callback without re-running effects that use it. */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** Cue emitter that is safe to call from timers and animation callbacks. */
export function useCue(onCue?: (cue: PopupCue) => void): (cue: PopupCue) => void {
  const latest = useLatest(onCue);
  return useCallback((cue: PopupCue) => latest.current?.(cue), [latest]);
}

/**
 * Close and action wrappers that remember how the object was dismissed, so an exit
 * variant can tell "the X was pressed" from "the layer removed it" (auto, Escape, eviction).
 */
export function useDismiss(onClose: () => void, onAction?: (value: string) => void) {
  const via = useRef<CloseVia>('external');
  const close = useCallback(() => {
    via.current = 'x';
    onClose();
  }, [onClose]);
  const act = useCallback(
    (value: string) => {
      via.current = 'action';
      onAction?.(value);
    },
    [onAction],
  );
  return { via, close, act };
}

/** Seeded paper tilt in degrees: `base` plus a seeded wobble of +/- `jitter`, unless `override` is given. */
export function useTilt(id: string, base: number, jitter: number, override?: number): number {
  return useMemo(() => {
    if (typeof override === 'number') return override;
    return Number((base + seededRotation(id + ':tilt', jitter)).toFixed(2));
  }, [id, base, jitter, override]);
}

/** Seeded random generator for one object instance (stable across renders). */
export function useSeeded(id: string, salt: string): () => number {
  return useMemo(() => mulberry32(seedOf(`${id}:${salt}`)), [id, salt]);
}

/** Reduced-motion flag (html.reduce-motion, written by the engine). */
export const useReduced = useReducedMotionPref;

/**
 * Plays a short shake on `ref` every time `trigger` increases (clingy shake, retry shake).
 * 'wobble' rotates +/-2deg three times in 300 ms (spec 10.8 S1); 'jolt' moves 6 px twice in 240 ms (S3).
 * Local to the object, capped well under 500 ms, skipped in reduced motion.
 */
export function useShake(ref: RefObject<HTMLElement | null>, trigger: number | undefined, style: 'wobble' | 'jolt' = 'wobble') {
  const reduced = useReducedMotionPref();
  const first = useRef(trigger);
  useEffect(() => {
    if (!trigger || trigger === first.current || reduced || !ref.current) return;
    const ctl =
      style === 'wobble'
        ? animate(ref.current, { rotate: [0, 2, -2, 2, -2, 2, 0] }, { duration: 0.3, ease: 'linear' })
        : animate(ref.current, { x: [0, 6, -6, 6, -6, 0] }, { duration: 0.24, ease: 'linear' });
    return () => ctl.stop();
  }, [trigger, reduced, ref, style]);
}

/**
 * Typewriter counter: returns how many characters are visible. Steps one character every `msPerChar`
 * once `running` is true; instant when `instant`. Restarts when `total` changes.
 */
export function useTypedCount(total: number, msPerChar: number, running: boolean, instant: boolean, onChar?: (index: number) => void): number {
  const [count, setCount] = useState(instant ? total : 0);
  const onCharRef = useLatest(onChar);
  useEffect(() => {
    if (instant) {
      setCount(total);
      return;
    }
    setCount(0);
    if (!running) return;
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      setCount(i);
      onCharRef.current?.(i - 1);
      if (i >= total) window.clearInterval(t);
    }, msPerChar);
    return () => window.clearInterval(t);
  }, [total, msPerChar, running, instant, onCharRef]);
  return count;
}

/** Split copy into words with their leading spaces kept, for per-word reveals. */
export function words(text: string): string[] {
  return text.split(/(?<=\s)/);
}

/* ------------------------------------------------------------------------------------------------
 * Keys
 * ---------------------------------------------------------------------------------------------- */

export type StampInk = 'red' | 'burgundy' | 'cocoa';

/**
 * Rubber-stamp action (spec 7.5 Stamp family). Outline by default; 'solid' is the primary.
 * The ink-starved mask goes on the border only (critic #22), never on the 14 px label.
 */
export function StampKey({
  action,
  onPress,
  ink = 'red',
  size = 'md',
  autoFocus,
}: {
  action: PopupAction;
  onPress: (value: string) => void;
  ink?: StampInk;
  size?: 'sm' | 'md';
  autoFocus?: boolean;
}) {
  const tone = action.tone ?? 'outline';
  return (
    <button
      type="button"
      className={`pa-stamp pa-stamp--${tone} pa-stamp--${ink} pa-stamp--${size}`}
      data-autofocus={autoFocus ? '' : undefined}
      onClick={() => onPress(action.value)}
    >
      <span className="pa-stamp__label">{action.label}</span>
    </button>
  );
}

/** A row of stamp actions; the first is solid unless its tone says otherwise. */
export function StampRow({
  actions,
  onPress,
  ink,
  size,
  className,
}: {
  actions: PopupAction[];
  onPress: (value: string) => void;
  ink?: StampInk;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div className={className ? `pa-stamp-row ${className}` : 'pa-stamp-row'}>
      {actions.map((a, i) => (
        <StampKey key={a.value} action={{ ...a, tone: a.tone ?? (i === 0 ? 'solid' : 'outline') }} onPress={onPress} ink={ink} size={size} autoFocus={i === 0} />
      ))}
    </div>
  );
}

/** Typewriter key (spec 7.5): small actions, Skip, Close keys. */
export function TypeKey({
  children,
  onPress,
  label,
  className,
  safe,
}: {
  children: ReactNode;
  onPress: () => void;
  /** Accessible name when the visible text is not enough (for example "Close"). */
  label?: string;
  className?: string;
  /** Mark as a safety control (popup X): never trolled. */
  safe?: boolean;
}) {
  return (
    <button
      type="button"
      className={className ? `pa-key ${className}` : 'pa-key'}
      aria-label={label}
      data-chaos-safe={safe ? '' : undefined}
      onClick={onPress}
    >
      {children}
    </button>
  );
}

/** CHRISTMAS.EXE bevel key: aged chrome with ink bevels; `primary` draws the dotted default ring. */
export function BevelKey({ action, onPress, primary }: { action: PopupAction; onPress: (value: string) => void; primary?: boolean }) {
  return (
    <button type="button" className={primary ? 'pa-bevel pa-bevel--default' : 'pa-bevel'} data-autofocus={primary ? '' : undefined} onClick={() => onPress(action.value)}>
      {action.label}
    </button>
  );
}
