import type { IconId } from '../../art/icons/ids';

/*
 * Shared copy: rage levels, chaos levels, dock labels, rage pill reasons, the Proclamation, nicknames.
 * Owner: engine.
 */

export interface RageLevelCopy {
  /** 0 to 5, also written to <html data-rage-level>. */
  readonly index: number;
  /** Printed numeral I to VI. */
  readonly numeral: string;
  readonly min: number;
  readonly max: number;
  readonly name: string;
  /** Gauge zone colour token. */
  readonly zone: 'spruce' | 'gold' | 'brick' | 'red' | 'burgundy' | 'cocoa';
  readonly icon: IconId;
}

export const RAGE_LEVELS: readonly RageLevelCopy[] = [
  { index: 0, numeral: 'I', min: 0, max: 20, name: 'Christmas Cheer', zone: 'spruce', icon: 'tree' },
  { index: 1, numeral: 'II', min: 21, max: 40, name: 'Slightly Irritated Elf', zone: 'gold', icon: 'elf' },
  { index: 2, numeral: 'III', min: 41, max: 60, name: 'Santa’s Patience Is Running Out', zone: 'brick', icon: 'santa' },
  { index: 3, numeral: 'IV', min: 61, max: 80, name: 'Professional Rage Clicker', zone: 'red', icon: 'alert' },
  { index: 4, numeral: 'V', min: 81, max: 99, name: 'Christmas Chaos Survivor', zone: 'burgundy', icon: 'medal' },
  { index: 5, numeral: 'VI', min: 100, max: 100, name: 'THE NORTH POLE HAS DECLARED YOU A THREAT.', zone: 'cocoa', icon: 'telephone' },
];

/** Engraved note under the gauge at level V. */
export const GAUGE_NOTE_LEVEL_V = 'Rage 100 triggers the Proclamation.';
/** Stamp shown on the gauge for 3 s when rage reaches 100 again after a RESET (CRITIC A5). */
export const AGAIN_STAMP = 'AGAIN?';

export interface ChaosLevelCopy {
  readonly id: 'mild' | 'medium' | 'maximum';
  readonly label: string;
  readonly engraving: string;
  readonly description: string;
}

export const CHAOS_LEVELS: readonly ChaosLevelCopy[] = [
  { id: 'mild', label: 'Mild', engraving: 'MILD', description: 'Fewer trolls and slower ticks. Every limit still applies.' },
  { id: 'medium', label: 'Medium', engraving: 'MEDIUM', description: 'The intended experience. Frequent popups, mischievous buttons.' },
  { id: 'maximum', label: 'Maximum', engraving: 'MAXIMUM', description: 'Everything, more often. Still at most 3 popups and 5 in a row.' },
];

export const MOTION_LABELS = { system: 'System', reduced: 'Reduced', full: 'Full' } as const;

export const DOCK_LABELS = {
  mute: 'MUTE',
  muted: 'MUTED',
  music: 'MUSIC',
  settings: 'SETTINGS',
  reset: 'RESET CHAOS',
  cooling: 'COOLING',
  rage: 'rage',
  level: 'RAGE · LEVEL',
  sfx: 'Sound effects',
  burn: 'Burn the Records',
  motion: 'Motion',
  chaos: 'Chaos level',
} as const;

/** Rage pill reasons (7.7). The engine prints "+{amount} · {reason}" with the event's real amount (CRITIC 26.10). */
export const RAGE_REASONS = {
  popup: 'Popup',
  elf: 'Elf interruption',
  loader: 'Fake loading screen',
  nav: 'Navigation detour',
  hang: 'Stuck at 99%',
  rageClick: 'Rage click',
  button: 'Button trouble',
  visual: 'Decoration trouble',
  sequence: 'Popup sequence',
  game: 'Game mechanic',
  lost: 'Lost a game',
  cosmetic: 'Proofreading',
  room: 'House rules',
} as const;

export const PROCLAMATION = {
  byOrder: 'BY ORDER OF THE NORTH POLE',
  knownAs: 'the visitor known as',
  declared: 'IS HEREBY DECLARED',
  threat: 'A THREAT.',
  signed: 'Signed, S. Claus',
  /** `{nickname}` renders in Franklin or Pinyon, never Fell (CRITIC 45). */
  letter: 'Dear {nickname}, the elves voted. You get Christmas anyway. Warmly, S. Claus.',
  pardon: 'ACCEPT THE PARDON',
  keep: 'KEEP THE TITLE AND KEEP EXPLORING',
} as const;

/** V13 tab titles. */
export const TAB_TITLES = ['(1) New message from Santa', '(2) Santa: k', 'Are you still there?'] as const;

export const BASE_TITLE = 'MERRY CHAOS · The North Pole Press';

/** Default nicknames (no emoji, no dashes). A trailing 001 is replaced by a random number. */
export const NICKNAMES = [
  'Popup Victim 001',
  'Santa’s Enemy',
  'Elf Destroyer',
  'Christmas Survivor',
  'The Last Clicker',
  'Tinsel Tormentor',
  'Reindeer Wrangler',
  'Captain Rage Click',
  'Sir Clicks a Lot',
  'Cookie Bandit',
  'Professional Unwrapper',
  'Snowflake Supreme',
  'Jingle Jangler',
] as const;

export const NICKNAME_MAX = 24;
