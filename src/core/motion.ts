import { useSyncExternalStore } from 'react';

/*
 * Engine-independent environment hooks for art and UI components.
 * The engine owns the truth: it resolves Motion (System / Reduced / Full) and writes
 * <html class="reduce-motion"> and <html data-rage-level="0..5">. Components only read them here,
 * so presentational code never needs to import the engine.
 */

const html = () => document.documentElement;

function subscribeHtml(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(html(), { attributes: true, attributeFilter: ['class', 'data-rage-level'] });
  return () => obs.disconnect();
}

/** True when reduced motion is in effect (system preference or the Control Cabinet setting). */
export function isReducedMotion(): boolean {
  return html().classList.contains('reduce-motion');
}

export function useReducedMotionPref(): boolean {
  return useSyncExternalStore(subscribeHtml, isReducedMotion, () => false);
}

function readRageLevel(): number {
  const v = Number(html().dataset.rageLevel ?? 0);
  return Number.isFinite(v) ? Math.max(0, Math.min(5, Math.round(v))) : 0;
}

/** Rage level 0 to 5 as written by the engine on <html data-rage-level>. */
export function useRageLevelAttr(): number {
  return useSyncExternalStore(subscribeHtml, readRageLevel, () => 0);
}

/** Subscribe to a media query. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Fine pointer with hover (mouse or trackpad). Touch devices get no hover trolls and no custom cursor. */
export function useCanHover(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}

export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767.98px)');
}
