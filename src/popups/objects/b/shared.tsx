import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { deckle, seedOf, seededRotation } from '../../../art/geometry';
import { useReducedMotionPref } from '../../../core/motion';
import { CloseX, StampButton, type CloseXVariant } from '../../../ui';
import type { PopupAction } from './types';

/*
 * Shared helpers for the popups-b objects. Owner: popups-b.
 * Buttons are the ui-kit primitives (StampButton, KeyCap, CloseX, TextLink); this file only adds
 * popup-specific glue: seeded paper, typed text, clip-path shadows, the positioned X and action rows.
 */

export type Bezier = [number, number, number, number];
export const EASE_PAPER: Bezier = [0.2, 0.8, 0.2, 1];
export const EASE_DROP: Bezier = [0.5, 0, 0.9, 0.4];
export const EASE_STAMP: Bezier = [0.6, 0, 0.9, 0.3];
export const EASE_CURTAIN: Bezier = [0.7, 0, 0.3, 1];

/** Reduced-motion entrance and exit (spec 9.4): a 150 ms fade plus 8 px, no rotation tricks. */
export const REDUCED_INITIAL = { opacity: 0, y: 8 };
export const REDUCED_EXIT = { opacity: 0, transition: { duration: 0.15 } };
export const REDUCED_TRANSITION = { duration: 0.15, ease: 'easeOut' as const };

export const useReduced = useReducedMotionPref;

/** Per-instance paper: seeded rotation (spec 7.6: within 2deg) and a deckled clip-path (spec 4.3). */
export function usePaper(id: string, maxRot = 2) {
  return useMemo(() => {
    const seed = seedOf(id);
    return { seed, rot: seededRotation(id, maxRot), deckle: deckle(seed) };
  }, [id, maxRot]);
}

/** Deterministic small numbers for a given id (jitter, which way a strip leans). */
export function seededList(id: string, n: number): number[] {
  let s = seedOf(id) || 1;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    out.push((s % 10000) / 10000);
  }
  return out;
}

/**
 * Typewriter reveal (spec 9.3: steps per character). Returns how many characters are visible.
 * Instant in reduced motion. `onChar` fires per revealed character (sound hook), throttled by the caller.
 */
export function useTyped(text: string, msPerChar = 28, opts: { enabled?: boolean; delayMs?: number; onChar?: (i: number) => void } = {}) {
  const { enabled = true, delayMs = 0, onChar } = opts;
  const reduced = useReduced();
  const [count, setCount] = useState(() => (reduced || !enabled ? text.length : 0));
  const onCharRef = useRef(onChar);
  onCharRef.current = onChar;

  useEffect(() => {
    if (reduced || !enabled) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let i = 0;
    let iv: number | undefined;
    const start = window.setTimeout(() => {
      iv = window.setInterval(() => {
        i += 1;
        setCount(i);
        onCharRef.current?.(i);
        if (i >= text.length && iv !== undefined) window.clearInterval(iv);
      }, msPerChar);
    }, delayMs);
    return () => {
      window.clearTimeout(start);
      if (iv !== undefined) window.clearInterval(iv);
    };
  }, [text, msPerChar, enabled, delayMs, reduced]);

  return Math.min(count, text.length);
}

/**
 * Renders typed text without layout shift: the untyped rest is reserved invisibly, and assistive tech
 * reads the whole line once (sr-only), never the stutter.
 */
export function TypedText({ text, count, caret = false, className }: { text: string; count: number; caret?: boolean; className?: string }) {
  const done = count >= text.length;
  return (
    <span className={className}>
      <span aria-hidden="true">
        {text.slice(0, count)}
        {caret && !done ? <span className="pb-caret" /> : null}
        <span style={{ visibility: 'hidden' }}>{text.slice(count)}</span>
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

/** Clip-path shadow (spec 4.3): clip-path clips box-shadow, so the lift is a sibling with the same clip. */
export function PaperShadow({ clip, dx = 4, dy = 6, className }: { clip: string; dx?: number; dy?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={className ? `pb-paper-shadow ${className}` : 'pb-paper-shadow'}
      style={{ clipPath: clip, transform: `translate(${dx}px, ${dy}px)` }}
    />
  );
}

/** Hand-inked cocoa X glyph: two slightly curved strokes (used inside drawn objects, never as the button itself). */
export function InkXGlyph({ size = 18, stroke = 2.4 }: { size?: number; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round">
        <path d="M6.2 6.6 C9.4 9.5 13.9 14.3 17.6 17.8" />
        <path d="M17.4 6.2 C14 9.7 10.1 13.7 6.4 17.6" />
      </g>
    </svg>
  );
}

/**
 * The in-material X (spec 7.6, CRITIC 1): the ui-kit CloseX (aria-label Close, 32 px hit, 44 px on touch,
 * data-chaos-safe), positioned by a pb-x--* modifier class from popups-b.css.
 */
export function PopupX({
  onClick,
  className,
  variant = 'standard',
  tone = 'ink',
  style,
}: {
  onClick: () => void;
  className?: string;
  variant?: CloseXVariant;
  tone?: 'ink' | 'snow';
  style?: CSSProperties;
}) {
  return (
    <CloseX
      variant={variant}
      tone={tone}
      className={className ? `pb-x ${className}` : 'pb-x'}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    />
  );
}

/** A row of ui-kit stamp buttons from PopupAction specs. The first solid action carries data-autofocus for the layer. */
export function ActionRow({
  actions,
  onAction,
  className,
  disabled,
  ink,
}: {
  actions: PopupAction[];
  onAction?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  /** Re-ink outline stamps (CRITIC 17: burgundy on kraft, aged, buff and blush below 24 px). */
  ink?: 'red' | 'burgundy';
}) {
  if (actions.length === 0) return null;
  const primary = actions.findIndex((a) => a.tone === 'solid');
  return (
    <div className={className ? `pb-actions ${className}` : 'pb-actions'}>
      {actions.map((a, i) => (
        <StampButton
          key={a.value}
          variant={a.tone ?? 'outline'}
          className={ink === 'burgundy' && a.tone !== 'solid' ? 'pb-ink-burgundy' : undefined}
          disabled={disabled}
          data-autofocus={i === (primary < 0 ? 0 : primary) ? '' : undefined}
          onClick={() => onAction?.(a.value)}
        >
          {a.label}
        </StampButton>
      ))}
    </div>
  );
}

/** Seconds as "07.3" (0.1 s steps) for the stopwatch chip. */
export function formatTenths(ms: number): string {
  const tenths = Math.max(0, Math.floor(ms / 100));
  const s = Math.floor(tenths / 10);
  return `${String(s).padStart(2, '0')}.${tenths % 10}`;
}

/** mm:ss for the calling-card stopwatch. */
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
