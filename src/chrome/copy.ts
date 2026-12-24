import { AGAIN_STAMP, CHAOS_LEVELS, GAUGE_NOTE_LEVEL_V, RAGE_LEVELS as LEVEL_COPY } from '../data/copy/common';
import { BURN_CONFIRM, CABINET_NOTE, STORAGE_NOTE } from '../data/copy/privacy';

/*
 * Copy owned by the book's chrome (spec 7.4, 7.7, 7.11, 7.13; CRITIC 14, 23, 33).
 * Shared copy comes from the engine's data files: rage level names and chaos levels (src/data/copy/common.ts),
 * the storage note, cabinet note and burn confirmation (src/data/copy/privacy.ts), navigation troll copy
 * (src/data/copy/nav.ts). This file only adds how the chrome sets them and its own labels.
 */

/** How each level name is set on the dock plaque (the last line shares its row with the odometer). */
const PLAQUE_LINES: readonly (readonly string[])[] = [
  ['Christmas Cheer'],
  ['Slightly Irritated', 'Elf'],
  ['Santa’s Patience Is', 'Running Out'],
  ['Professional Rage', 'Clicker'],
  ['Christmas Chaos', 'Survivor'],
  ['The North Pole', 'has declared you', 'a threat.'],
];

/** Rage levels 0 to 5 (spec 10.14), from src/data/copy/common.ts, with plaque line breaks. */
export const RAGE_LEVELS = LEVEL_COPY.map((l, i) => ({ numeral: l.numeral, name: l.name, lines: PLAQUE_LINES[i] ?? [l.name] }));

/** Rage 0..100 to level 0..5 (0-20 I, 21-40 II, 41-60 III, 61-80 IV, 81-99 V, 100 VI). */
export function rageLevelOf(rage: number): 0 | 1 | 2 | 3 | 4 | 5 {
  const r = Math.max(0, Math.min(100, Math.round(rage)));
  if (r >= 100) return 5;
  if (r >= 81) return 4;
  if (r >= 61) return 3;
  if (r >= 41) return 2;
  if (r >= 21) return 1;
  return 0;
}

/** Split an unknown level name into plaque lines (balanced by characters, at most 3 lines). */
export function plaqueLines(name: string): string[] {
  const words = name.trim().split(/\s+/);
  if (name.length <= 17) return [name];
  const target = name.length / 2;
  let a = '';
  let i = 0;
  while (i < words.length - 1 && (a + ' ' + words[i]).trim().length <= target + 3) {
    a = (a + ' ' + words[i]).trim();
    i++;
  }
  return [a, words.slice(i).join(' ')];
}

export const DOCK_COPY = {
  region: 'Rage Meter and safety controls',
  meter: 'Rage Meter',
  rageLine: (numeral: string) => `RAGE · LEVEL ${numeral}`,
  mute: 'MUTE',
  muted: 'MUTED',
  music: 'MUSIC',
  musicOff: 'MUSIC OFF',
  settings: 'SETTINGS',
  reset: 'RESET CHAOS',
  resetTop: 'RESET',
  resetBottom: 'CHAOS',
  cooling: 'COOLING',
  again: AGAIN_STAMP,
  /* GAUGE_NOTE_LEVEL_V set on two engraved lines */
  levelFiveNote: [GAUGE_NOTE_LEVEL_V.replace(/ the Proclamation\.$/, ''), 'the Proclamation.'],
  fold: 'Fold the plaque',
  unfold: 'Unfold the plaque',
  announce: (numeral: string, name: string) => `Rage level ${numeral}: ${name}`,
} as const;

/** Rage pill copy (spec 7.7; CRITIC 26.10: the number comes from the event's actual rage value). */
export function pillText(amount: number, reason: string): string {
  return `+${Math.max(0, Math.round(amount))} · ${reason}`;
}

export const PILL_REASONS = {
  popup: 'Popup',
  elf: 'Elf interruption',
  loader: 'Fake loading screen',
  detour: 'Navigation detour',
  stuck: 'Stuck at 99%',
  rageClick: 'Rage click',
  coal: 'Coal in a trench coat',
} as const;

export const HEAD_COPY = {
  brand: 'MERRY CHAOS',
  brandLabel: 'Merry Chaos, back to the first page',
  tagline: 'printed by the North Pole Press',
  chapters: 'Chapters',
  contents: 'Contents',
  contentsLabel: 'Contents: every chapter',
  close: 'Close',
} as const;

export const FOLIO_COPY = {
  book: 'Merry Chaos',
  chapter: (numeral: string) => (numeral === 'Epilogue' || numeral === '§' ? numeral : `Chapter ${numeral}`),
  back: 'Back',
  backLabel: 'Back to the previous page',
  breadcrumb: 'Breadcrumb',
  truePath: (numeral: string, label: string, page: number) =>
    `Merry Chaos, ${numeral === 'Epilogue' || numeral === '§' ? numeral : `Chapter ${numeral}`}, ${label}, page ${page}`,
} as const;

export const CONTENTS_COPY = {
  title: 'Contents',
  sub: 'of this book, more or less',
  bookmark: 'Bookmark',
  bookmarkNote: 'The Epilogue is always listed.',
  links: { cabinet: 'Control Cabinet', storage: 'A note on storage', rules: 'Rules of the Workshop' },
} as const;

export const FOOTER_COPY = {
  colophon: 'Merry Chaos is printed by the North Pole Press for the Hack Club VIT Chennai Rage Click Challenge.',
  est: 'EST. 1725',
  contents: 'Contents',
  survival: 'Survival kit',
  kit: [
    { icon: 'esc', text: 'closes the top popup' },
    { icon: 'reset', text: 'Reset Chaos' },
    { icon: 'sound-off', text: 'Mute' },
  ],
  shortcuts: 'Alt+Shift+R resets, Alt+Shift+M mutes.',
  links: { cabinet: 'Control Cabinet', storage: 'A note on storage', rules: 'Rules of the Workshop' },
  /* CRITIC 33 replaces the "No X. Just Y." cadence. */
  bottom:
    'We spent 100 hours building a Christmas website. 99 were spent making it annoying. The remaining hour was spent on this footer. No real payments, no accounts, no tracking. Everything here stays in your browser, including the chaos.',
  top: 'Back to top',
  topSign: 'BACK TO TOP',
  catch: 'SAFETY',
  againLabels: ['CLICK AGAIN', 'ONE MORE TIME', 'DID YOU MEAN IT?'],
} as const;

export type ChaosLevel = 'mild' | 'medium' | 'maximum';
export type MotionPref = 'system' | 'reduced' | 'full';

export const CABINET_COPY = {
  title: 'The Control Cabinet',
  plate: 'North Pole Press · Works Office',
  close: 'Close the Control Cabinet',
  chaos: 'Chaos level',
  levels: CHAOS_LEVELS.map((l) => ({ id: l.id as ChaosLevel, label: l.engraving, name: l.label, note: l.description })),
  limits: 'Every level obeys the limits: at most 3 popups on screen, at most 5 in a row, then a few quiet seconds.',
  sound: 'Sound effects',
  music: 'Music',
  mute: 'Mute everything',
  on: 'ON',
  off: 'OFF',
  motion: 'Motion',
  motions: [
    { id: 'system', label: 'System' },
    { id: 'reduced', label: 'Reduced' },
    { id: 'full', label: 'Full' },
  ] as { id: MotionPref; label: string }[],
  motionNote: 'System follows your device. Reduced stops shakes, swings and page turns.',
  burn: 'BURN THE RECORDS',
  burnHint: 'Press and hold for 1.5 seconds.',
  burnHolding: 'Keep holding.',
  burnConfirmTitle: 'Burn the Records?',
  burnConfirmBody: BURN_CONFIRM.question,
  burnYes: BURN_CONFIRM.yes,
  burnNo: BURN_CONFIRM.no,
  burnt: 'The records are ash. Nothing is left in this browser.',
  reset: 'RESET CHAOS',
  resetNote: 'Clears the Rage Meter, the popups and the cooldowns.',
  /* Spec 11.5 (src/data/copy/privacy.ts). */
  note: CABINET_NOTE.text,
  storage: CABINET_NOTE.links[0],
  rules: CABINET_NOTE.links[1],
} as const;

/** Spec 11.2 (src/data/copy/privacy.ts, with CRITIC 16's made-up names line). */
export { STORAGE_NOTE };

export const PRIVACY_COPY = {
  kicker: 'Printed on the back of the title page',
  close: 'Close the note on storage',
  cabinet: 'Open the Control Cabinet',
  rules: 'Rules of the Workshop',
} as const;
