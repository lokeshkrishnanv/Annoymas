import { createContext, useContext } from 'react';

/*
 * Engine-facing services for the popups-b objects (W2a ports and adapters). Owner: popups-b.
 * The objects never import the engine. The only side effect they cause on their own is sound,
 * so the port is one method. The wiring wave provides a real implementation (SoundManager, which
 * obeys MUTE) through <PopupBServicesContext.Provider value={...}>. The default is silent.
 */

/** Sound cues the objects ask for (spec 9.3). The wiring wave maps each cue to a SoundManager sound. */
export type PopupBCue =
  | 'clunk' // press jam thump (60 Hz thump + metallic ring)
  | 'clack' // typewriter character
  | 'clatter' // telegraph strip slapped on (3 square-wave ticks)
  | 'stamp' // rubber stamp thunk (PRINTED., complaint box X)
  | 'rustle' // paper unfold / letter out of an envelope
  | 'creak' // pendulum swing (cover sign, bauble)
  | 'knock' // calling-card knock (two 120 Hz thumps)
  | 'pop' // bauble pops into shards
  | 'pencil' // handwriting reveal (Shantell replies)
  | 'roll' // the cookie tin rolling in
  | 'thud' // the tin landing, Tinsel stomping
  | 'freeze'; // the love letter freezes

export interface PopupBServices {
  sound(cue: PopupBCue): void;
}

export const silentPopupBServices: PopupBServices = {
  sound: () => {},
};

export const PopupBServicesContext = createContext<PopupBServices>(silentPopupBServices);

export function usePopupBServices(): PopupBServices {
  return useContext(PopupBServicesContext);
}
