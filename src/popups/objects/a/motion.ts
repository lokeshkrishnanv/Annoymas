import { useIsPresent } from 'framer-motion';
import { useEffect } from 'react';
import type { PopupCue } from './types';

/* Motion tokens for the popups-a objects (spec 9.2), as framer-motion cubic-bezier tuples. */
export const EASE = {
  paper: [0.2, 0.8, 0.2, 1],
  curtain: [0.7, 0, 0.3, 1],
  stamp: [0.6, 0, 0.9, 0.3],
  drop: [0.5, 0, 0.9, 0.4],
} as const;

/** Reduced motion (spec 9.4): every entrance is a 150 ms fade plus 8 px; exits are a 150 ms fade. */
export const REDUCED_FROM = { opacity: 0, y: 8 } as const;
export const REDUCED_TO = { opacity: 1, y: 0, transition: { duration: 0.15, ease: 'linear' } } as const;
export const REDUCED_OUT = { opacity: 0, transition: { duration: 0.15, ease: 'linear' } } as const;

/** Emits `cue` once when the object starts leaving (inside AnimatePresence). */
export function useExitCue(emit: (cue: PopupCue) => void, cue: PopupCue | null) {
  const present = useIsPresent();
  useEffect(() => {
    if (!present && cue) emit(cue);
  }, [present, cue, emit]);
}

/** Stepped easing for things that move on twos or in printed frames (handwriting wipes, glints). */
export function stepsEase(n: number): (t: number) => number {
  return (t: number) => (t >= 1 ? 1 : Math.floor(t * n) / n);
}
