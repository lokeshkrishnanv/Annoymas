import { chaos, useChaos } from '../core/engine';
import type { SoundName } from '../core/SoundManager';
import type { PopupLayerData, PopupPort } from './port';

/* The one file in the popup layer that imports the engine. */

export function usePopupData(): PopupLayerData {
  const popups = useChaos((s) => s.popups);
  const progress = useChaos((s) => s.progress);
  return { popups, progress };
}

export const enginePort: PopupPort = {
  close: (id) => chaos.closePopup(id),
  act: (id, value) => chaos.act(id, value),
  hover: (id, part) => chaos.popupHover(id, part),
  sfx: (name) => chaos.sfx(name as SoundName),
  openPrivacy: () => chaos.openPrivacy(true),
  dockPerch: () => document.querySelector('[data-dock-perch]')?.getBoundingClientRect() ?? null,
  now: () => chaos.now(),
};
