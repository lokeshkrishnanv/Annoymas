import type { PageId } from '../chapters';

/*
 * Navigation troll copy (spec 7.4, 8.11, 10.10 and CRITIC 1, 8, 33). Owner: engine.
 */

/** C01 proof-correction labels. The Epilogue never changes. */
export const PROOF_LABELS: Readonly<Partial<Record<PageId, string>>> = {
  home: 'Gnome',
  wishes: 'Christmas Witches',
  games: 'Shames',
  shop: 'Gift Shoplifted',
  office: 'Santa’s Offline',
  advent: 'Advent Calamity',
  leaderboard: 'Loserboard',
  about: 'Abort',
};

/** C03 silly breadcrumbs. `{page}` is the chapter label. The 'back' crumb acts as the in-page Back. */
export const SILLY_CRUMBS: readonly { crumbs: readonly string[]; backLast: boolean }[] = [
  { crumbs: ['North Pole', 'Somewhere Festive', 'Probably {page}'], backLast: false },
  { crumbs: ['You', 'Are', 'Here (probably)'], backLast: false },
  { crumbs: ['Santa’s Sleigh', 'Seat 4B', '{page}'], backLast: false },
  { crumbs: ['North Pole', 'Elf HR', 'Complaints', '{page}'], backLast: false },
  { crumbs: ['Home', 'Home', 'Home', '{page}', 'Wait, go back'], backLast: true },
];

/** C03 silly page numbers. `{n}` is the real page number. */
export const SILLY_PAGES = ['p. {n}½', 'p. 404 (missing)', 'p. XIII (does not exist)', 'p. -1'] as const;

/** Clicking a silly crumb (other than the back crumb) shows this chip. */
export const SILLY_CRUMB_CHIP = 'That’s not a real place.';

/** Navigating to the page you are on. */
export const SAME_PAGE_CHIP = 'You’re already here.';

/** CRITIC 4: a navigation click while the Press Room runs. Never swallowed silently. */
export const PRESS_RUNNING_CHIP = 'The press is running. Cancel to leave.';

/** Generic close label for interstitials (CRITIC 1: X and Escape mean "take me there now"). */
export const INTERSTITIAL_CLOSE = 'Close';

export const N02_COPY = {
  formNo: 'FORM NP-7',
  title: 'Emotional Readiness Assessment',
  question: 'Before you open Christmas Wishes: are you emotionally prepared?',
  options: [
    { value: 'prepared', label: 'I am emotionally prepared' },
    { value: 'minute', label: 'I need a minute' },
    { value: 'elf', label: 'I am an elf' },
  ],
  welcome: 'Nobody is. Come in.',
  breatheIn: 'Breathe in.',
  breatheOut: 'Breathe out.',
  breathed: 'That was 5 seconds. Close enough.',
} as const;

export const N03_COPY = {
  banner: 'SOLD OUT. EVERYTHING. EVEN THE THINGS WE NEVER HAD.',
  note: 'Wait. We found stock behind Santa.',
  lift: 'LIFT THE BLIND',
} as const;

export const N04_COPY = {
  sign: 'Now serving',
  steps: ['Now serving: 97. Your number: 98.', 'Now serving: 98.', 'Now serving: 99. Wait, that’s not you.', 'Now serving: YOU.'],
  enter: 'ENTER THE OFFICE',
} as const;

export const N05_COPY = {
  errata: 'ERRATA. This calendar does not exist yet. It is not December.',
  /** CRITIC 33: use the real month. `{month}` is the current month's name. */
  correctedDecember: 'Oh. It is December.',
  correctedOther: 'Oh. It is {month}. Close enough.',
  open: 'OPEN THE CALENDAR',
} as const;

export const N06_COPY = {
  question: 'Name?',
  refusal: 'Not on the list.',
  withElf: 'I’M WITH THE ELF',
  vouch: 'They’re with me.',
} as const;

export const N07_COPY = {
  question: 'ABORT MISSION?',
  abort: 'YES, ABORT',
  read: 'NO, READ ABOUT',
  abortTape: 'MISSION ABORTED STOP WELCOME TO THE COLOPHON STOP',
  readTape: 'EXCELLENT STOP READING IS FESTIVE STOP',
} as const;

export const N08_COPY = {
  body: 'Are you sure you want the Christmas greeting? Once you see it, you can never unsee joy.',
  show: 'SHOW ME THE GREETING',
  notYet: 'NOT YET',
} as const;

export const N09_COPY = {
  big: '404',
  errata: 'ERRATA. Page 404 was printed upside down. The correct page is being reprinted.',
  turn: 'Turn the page',
} as const;

export const N10_COPY = {
  question: 'Reverse the sleigh? Santa never goes backwards. We will not judge. (We will.)',
  back: 'YES, GO BACK',
  onward: 'NO, ONWARD',
} as const;

export const N11_COPY = {
  stolen: { body: 'This page was borrowed by an elf. It will be returned. (It will not.)', go: 'FOLLOW THE BOOT PRINTS' },
  detour: { body: 'DETOUR: RUDOLPH IS NAPPING ON THIS PAGE. PLEASE TIPTOE.', go: 'Tiptoe past' },
  sock: { body: 'You found a secret! It’s a sock.', go: 'TAKE ME WHERE I WAS GOING' },
} as const;

/** Wrong manicule (C02) at Tier 3+ ends pointing at the visitor with a tiny question mark. */
export const MANICULE_QUESTION = '?';

/** Shame toast when an interstitial is dismissed by its X or Escape: skipping always costs a line. */
export const INTERSTITIAL_SKIPPED = 'Skipped. Tinsel noted it in the permanent record.';
