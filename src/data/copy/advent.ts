/*
 * Chapter VI copy: The Workshop Advent Calendar (spec 8.6, critic #9 and #33). Owner: room-shop-advent.
 * The door content cards themselves are the 'advent' popup kind (popups-b). This file is their data.
 * British spelling, no dashes, no emoji, typographic apostrophes.
 */

export type DoorNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export const DOOR_NUMBERS: readonly DoorNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function isDoorNumber(v: unknown): v is DoorNumber {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 12;
}

/** Where each door sits on the workshop facade (spec 8.6 door table). */
export type DoorSite =
  | 'attic'
  | 'dormer-left'
  | 'dormer-right'
  | 'chimney'
  | 'clock'
  | 'sign'
  | 'window-hall'
  | 'window-wing'
  | 'mailbox'
  | 'shed'
  | 'lantern'
  | 'front';

/** Popup kind the engine should open for the content (critic #9: troll content counts as an interruption). */
export type DoorContent =
  | { kind: 'joke'; jokes: readonly (readonly [string, string])[] }
  | { kind: 'memo'; title: string; body: string; action: string }
  | { kind: 'dance'; caption: string }
  | { kind: 'exe'; title: string; body: string; code: string; actions: readonly [string, string]; result: string }
  | { kind: 'tree-dance'; caption: string }
  | { kind: 'nightmare'; forms: readonly string[]; reveal: string }
  | { kind: 'present'; caption: string; inside: string }
  | { kind: 'medal'; title: string; body: string }
  | { kind: 'reaction'; prompt: string; challenge: string; thresholdMs: number; fast: string; slow: string; early: string }
  | { kind: 'letter'; greeting: string; body: readonly string[]; signature: string }
  | { kind: 'keyring'; reward: string; rewardNote: string }
  | { kind: 'greeting'; body: string; action: string; actionAria: string };

export interface AdventDoorDef {
  n: DoorNumber;
  site: DoorSite;
  /** Short title for the card heading and the opened door's accessible name. */
  title: string;
  content: DoorContent;
  /**
   * 'requested': a neutral advent card that may skip the popup cooldown (spec 10.5).
   * 'interruption': doors 2, 4, 6 and 8 deliver trolls and count toward the 3 on screen and 5 in a row (critic #9).
   */
  budget: 'requested' | 'interruption';
  /** Popup kind for the wiring wave. */
  popup: 'advent' | 'memo' | 'exe' | 'form' | 'medal' | 'letter';
}

export const ADVENT_JOKES: readonly (readonly [string, string])[] = [
  ['Why did Santa’s helper see the doctor?', 'Because he had low elf-esteem.'],
  ['What do you call an elf who sings?', 'A wrapper.'],
  ['What do snowmen eat for breakfast?', 'Frosted flakes.'],
  ['What do you call Santa’s helpers?', 'Subordinate clauses.'],
  ['How does a sheep say Merry Christmas?', 'Fleece Navidad.'],
  ['Why don’t Christmas trees knit?', 'They always drop their needles.'],
  ['What is every elf’s favourite kind of music?', 'Wrap.'],
];

export const ADVENT_DOORS: readonly AdventDoorDef[] = [
  { n: 1, site: 'sign', title: 'A Christmas joke', budget: 'requested', popup: 'advent', content: { kind: 'joke', jokes: ADVENT_JOKES } },
  {
    n: 2,
    site: 'dormer-right',
    title: 'A very important popup',
    budget: 'interruption',
    popup: 'memo',
    content: {
      kind: 'memo',
      title: 'CONGRATULATIONS!',
      body: 'You opened a door! Doors everywhere are proud of you. This popup was the surprise.',
      action: 'I AM HONOURED',
    },
  },
  {
    n: 3,
    site: 'window-wing',
    title: 'A tiny dancing elf',
    budget: 'requested',
    popup: 'advent',
    content: { kind: 'dance', caption: 'Tinsel, dancing. He says it is a rehearsal. It is not a rehearsal.' },
  },
  {
    n: 4,
    site: 'attic',
    title: 'An error occurred',
    budget: 'interruption',
    popup: 'exe',
    content: {
      kind: 'exe',
      title: 'DOOR_4_EXCEPTION',
      body: 'Surprise.exe was not found. It may have been moved, deleted or eaten by a reindeer.',
      code: 'ERROR 0xC0FFEE: SURPRISE_NOT_FOUND',
      actions: ['RETRY', 'BLAME THE ELF'],
      result: 'Surprise found: it was the error message all along.',
    },
  },
  {
    n: 5,
    site: 'window-hall',
    title: 'A tree that dances',
    budget: 'requested',
    popup: 'advent',
    content: { kind: 'tree-dance', caption: 'The tree heard you were coming. It has been practising.' },
  },
  {
    n: 6,
    site: 'chimney',
    title: 'A pointless confirmation',
    budget: 'interruption',
    popup: 'form',
    content: {
      kind: 'nightmare',
      forms: [
        'Do you want to see what’s behind Door 6?',
        'Are you sure? Mystery is a gift too, you know.',
        'Final answer? Doors cannot be un-seen.',
      ],
      reveal: 'Behind Door 6: a smaller door. It is locked. Respect the mystery.',
    },
  },
  {
    n: 7,
    site: 'shed',
    title: 'A tiny present',
    budget: 'requested',
    popup: 'advent',
    content: { kind: 'present', caption: 'A tiny present, found in the sled shed.', inside: 'Inside: an even tinier present. It is lovely. It is also coal.' },
  },
  {
    n: 8,
    site: 'dormer-left',
    title: 'A ridiculous achievement',
    budget: 'interruption',
    popup: 'medal',
    content: { kind: 'medal', title: 'Opened Door 8', body: 'Historians are already writing about it.' },
  },
  {
    n: 9,
    site: 'lantern',
    title: 'A reaction test',
    budget: 'requested',
    popup: 'advent',
    content: {
      kind: 'reaction',
      prompt: 'Press when the candle lights.',
      challenge: 'advent:reaction',
      thresholdMs: 700,
      fast: 'Elf-speed reflexes. Santa is mildly impressed.',
      slow: 'The reindeer were faster. Try again?',
      early: 'Too eager. Santa saw that.',
    },
  },
  {
    n: 10,
    site: 'mailbox',
    title: 'A letter from Santa',
    budget: 'requested',
    popup: 'letter',
    content: {
      kind: 'letter',
      greeting: 'Dear reader,',
      body: [
        'I have checked my list twice. You are on it. Which list? I would rather not say before the 25th.',
        'I also saw you hover over a button for eleven seconds. Commit, or don’t. I say this kindly.',
      ],
      signature: 'S. Claus',
    },
  },
  {
    n: 11,
    site: 'clock',
    title: 'A very slow key',
    budget: 'requested',
    popup: 'advent',
    content: { kind: 'keyring', reward: 'A reindeer high-five.', rewardNote: 'It was worth the wait. (Debatable.)' },
  },
  {
    n: 12,
    site: 'front',
    title: 'A Christmas greeting',
    budget: 'requested',
    popup: 'advent',
    content: {
      kind: 'greeting',
      body: 'Behind the twelfth door: Santa, Tinsel and Rudolph, wishing you a warm, bright and peaceful Christmas.',
      action: 'TAKE ME TO THE FINALE',
      actionAria: 'Take me to the finale',
    },
  },
];

export function doorDef(n: DoorNumber): AdventDoorDef {
  const d = ADVENT_DOORS.find((x) => x.n === n);
  if (!d) throw new Error(`unknown door ${n}`);
  return d;
}

export const ADVENT_COPY = {
  chapter: { numeral: 'VI', label: 'Advent Calendar', page: 'p. 57' },
  cartouche: { title: 'Twelve Doors', sub: 'of questionable content' },
  publisher: 'Printed at the North Pole Press · One door a day, or all of them at once',
  plaque: (n: number | string) => `Doors opened: ${n} of 12`,
  plaqueLieNote: '(some were stuck)',
  doorBack: ['No peeking.', '(Too late.)'] as const,
  doorAria: (n: number, opened: boolean, title: string) => (opened ? `Door ${n}: ${title} (opened)` : `Open door ${n}`),
  stuckNote: 'STUCK',
  stuckHint: 'push harder',
  padlockTag: 'This door opens on the 25th.',
  padlockGiveUp: 'Fine. It is nearly the 25th.',
  movedNumbers: 'The numbers moved. You opened the wrong door.',
  keyRingTag: 'KEYS',
  keyRingCancel: 'Cancel',
  keyRingCancelAria: 'Stop looking for the key',
  stopwatch: 'TIME AT 99%',
} as const;

/** L06 (spec 10.12): inline key ring, door 11, per open. */
export const L06_PLAN = {
  id: 'L06',
  surface: 'inline',
  title: 'Finding the key',
  climbLines: ['Finding the key...', 'The key was in the door...', 'Bribing the latch...'],
  hangLines: ['The key was in the door. Which door?', 'Trying every key on the ring.', 'Asking the latch nicely.', 'Tinsel is checking his pockets.'],
  result: 'Found it. It was in the door.',
  backslide: true,
} as const;

/** Engine copy the wiring wave hands to Tinsel, tapes and popups (spec 8.6 annoyances). */
export const ADVENT_ENGINE_COPY = {
  entryElf: '12 doors. 0 chocolates. You’re welcome.',
  peekElf: 'Not this one. Probably.',
  stuckElf: 'Stuck. Advent calendars are like that.',
  allOpenedElf: 'All twelve. I am almost proud of you.',
  movedTape: 'THE NUMBERS MOVED STOP YOU OPENED THE WRONG DOOR STOP',
} as const;
