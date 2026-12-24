import { useEffect, useRef, useState } from 'react';
import type { LoaderPhase } from './types';

/**
 * Typewriter reveal (spec 9.3: steps(1) per character, 28 ms). Instant when `instant` is true (reduced motion).
 * Returns the visible part of `text`; restarts whenever `text` changes.
 */
export function useTypewriter(text: string, instant: boolean, msPerChar = 28): string {
  const [state, setState] = useState({ text, n: instant ? text.length : 0 });
  if (state.text !== text) setState({ text, n: instant ? text.length : 0 });
  useEffect(() => {
    if (instant) {
      setState({ text, n: text.length });
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setState({ text, n: i });
      if (i >= text.length) window.clearInterval(id);
    }, msPerChar);
    return () => window.clearInterval(id);
  }, [text, instant, msPerChar]);
  return text.slice(0, state.text === text ? state.n : 0);
}

/**
 * Local stopwatch for the 99% hang. The engine may update hangElapsedMs at any rate; this re-bases on every
 * update and ticks at 100 ms in between, so the chip always counts in 0.1 s steps and never runs backwards.
 * Climb and backslide show the engine value (0); complete freezes the last value.
 */
export function useHangClock(phase: LoaderPhase, hangElapsedMs: number): number {
  const [shown, setShown] = useState(hangElapsedMs);
  const maxRef = useRef(0);
  useEffect(() => {
    if (phase !== 'hang') {
      if (phase === 'complete') {
        maxRef.current = Math.max(maxRef.current, hangElapsedMs);
        setShown(maxRef.current);
      } else {
        maxRef.current = 0;
        setShown(hangElapsedMs);
      }
      return;
    }
    const startMs = Math.max(hangElapsedMs, maxRef.current);
    const at = performance.now();
    const tick = () => {
      const v = startMs + (performance.now() - at);
      if (v > maxRef.current) maxRef.current = v;
      setShown(maxRef.current);
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [phase, hangElapsedMs]);
  return shown;
}

/** Runs `fn` once, `ms` after `active` turns true (and again after it turns false then true). Cleaned up. */
export function useAfter(active: boolean, ms: number, fn: () => void) {
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => fnRef.current(), Math.max(0, ms));
    return () => window.clearTimeout(id);
  }, [active, ms]);
}

/** "07.3": seconds with a leading zero and one decimal, in 0.1 s steps. */
export function formatStopwatch(ms: number): string {
  const tenths = Math.max(0, Math.floor(ms / 100));
  const s = Math.floor(tenths / 10);
  return `${String(s).padStart(2, '0')}.${tenths % 10}`;
}

/**
 * The number a loader is allowed to print (CRITIC #31): at most 98 while climbing or sliding back, exactly 99 for
 * the whole hang, and 100 only once complete.
 */
export function displayPercent(phase: LoaderPhase, value: number): number {
  if (phase === 'hang') return 99;
  if (phase === 'complete') return Math.max(99, Math.min(100, Math.round(value)));
  return Math.max(0, Math.min(98, Math.round(value)));
}

/**
 * Calls `fn` once on the first animation frame after the hang has been committed, that is the first PAINTED 99
 * (CRITIC #31: the engine starts the hang clock there). Re-arms when a new climb starts.
 */
export function useFirstPaintedHang(phase: LoaderPhase, fn?: () => void) {
  const fnRef = useRef(fn);
  const done = useRef(false);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => {
    if (phase === 'climb') done.current = false;
    if (phase !== 'hang' || done.current) return;
    done.current = true;
    let id2 = 0;
    const id = requestAnimationFrame(() => {
      id2 = requestAnimationFrame(() => fnRef.current?.());
    });
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(id2);
    };
  }, [phase]);
}
