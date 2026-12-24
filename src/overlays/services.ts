import { useMemo } from 'react';
import { chaos } from '../core/engine';
import type { OverlayServices } from './types';

/** Polite live-region text for lines an overlay's own Tinsel speaks (read by the layers that mount it). */
let announced = '';
const listeners = new Set<() => void>();
export const announceStore = {
  get: () => announced,
  set(line: string) {
    announced = line;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};

/** Maps the overlays' small services interface onto the engine. Every cue name is already a SoundName. */
export function useOverlayServices(tape?: (text: string) => void): OverlayServices {
  return useMemo<OverlayServices>(
    () => ({
      sound: (name) => {
        try {
          chaos.sfx(name);
        } catch {
          /* sound never throws into the UI */
        }
      },
      tape: tape ?? (() => {}),
      announce: (line) => announceStore.set(line),
    }),
    [tape],
  );
}
