import { devLog } from '../../../dev/devlog';
import type { PopupBServices } from './services';

/** Dev-only mock: logs every sound cue to <DevLog/>. Import from galleries only, never from production code. */
export const mockPopupBServices: PopupBServices = {
  sound: (cue) => devLog.push(`sound: ${cue}`),
};
