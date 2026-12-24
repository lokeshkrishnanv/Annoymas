import { createContext, useContext } from 'react';
import type { Popup, ProgressView } from '../core/engine/types';

/*
 * The popup layer's port to the engine (ports and adapters, CONTRACT 9). The layer and the adapters
 * only know this interface; bind.ts supplies the real engine. Tests and galleries can provide a mock.
 */
export interface PopupPort {
  /** The X. */
  close(id: number): void;
  /** An action button. */
  act(id: number, value: string): void;
  /** First hover or touch of a part that swaps (tin accept, permission block, rating 5). */
  hover(id: number, part: string): void;
  sfx(name: string): void;
  openPrivacy(): void;
  /** The dock's perch rect for S4, or null. */
  dockPerch(): DOMRect | null;
  /** Engine-clock now (ms). */
  now(): number;
}

export const PopupPortContext = createContext<PopupPort | null>(null);

export function usePort(): PopupPort {
  const p = useContext(PopupPortContext);
  if (!p) throw new Error('PopupLayer needs a PopupPort');
  return p;
}

export interface PopupLayerData {
  popups: Popup[];
  progress: Record<string, ProgressView>;
}
