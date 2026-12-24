import type { PopupCue } from './objects/a/types';
import type { PopupBCue } from './objects/b/services';

/** Object cue names to SoundManager names (every name below exists in SoundName). */
export const CUE_A: Record<PopupCue, string> = {
  tick: 'tick',
  rustle: 'rustle',
  clatter: 'telegraph',
  tear: 'rustle',
  creak: 'creak',
  snip: 'click',
  whoosh: 'whoosh',
  thump: 'thunk',
  stamp: 'thunk',
  buzz: 'buzz',
  ding: 'ding',
  chime: 'chime',
  scratch: 'scratch',
  rub: 'rubbing',
  leader: 'tick',
};

export const CUE_B: Record<PopupBCue, string> = {
  clunk: 'clunk',
  clack: 'clack',
  clatter: 'telegraph',
  stamp: 'thunk',
  rustle: 'rustle',
  creak: 'creak',
  knock: 'knock',
  pop: 'pop',
  pencil: 'scratch',
  roll: 'whoosh',
  thud: 'thunk',
  freeze: 'whistle',
};
