import type { PageId } from '../chapters';

/*
 * Loader copy (spec 7.10, 10.12, CRITIC 31 and 32). Owner: engine.
 * During the hang the display shows exactly "99%"; no hang line may name another percentage.
 */

export type LoaderSurface = 'page' | 'overlay' | 'popup' | 'inline' | 'button';

export interface LoaderCopy {
  readonly id: string;
  readonly surface: LoaderSurface;
  readonly title: string;
  readonly climbLines: readonly string[];
  readonly hangLines: readonly string[];
  /** Target hang in ms (the engine clamps to 10,250 to 12,500). */
  readonly hangMs: number | null;
  /** The completion line shown for 600 ms. */
  readonly result: string;
  readonly backslide: boolean;
}

export const SHARED_HANG_LINES = [
  'Paper jam. Tinsel is looking into it.',
  'Tinsel is now inside the press.',
  '99% is technically an A.',
  'The last 1% is the hardest. Ask anyone.',
  'Almost. This is a lie.',
  'Santa is reading the terms and conditions.',
  'Do not unplug the North Pole.',
  'Still 99%. I’m personally invested now.',
  'Hitting it with a spanner.',
  'Asking the press nicely.',
  'Waiting for the ink to feel ready.',
  'This is the part where you question your choices.',
] as const;

export const DEFAULT_RESULT = '100%. Was it worth it?';
export const BACKSLIDE_LINE = 'OOPS. WRONG PAGE.';
export const STOPWATCH_LABEL = 'TIME AT 99%:';
export const PRESS_HEADER = 'Please wait · the press is running';
export const STOP_THE_PRESS = 'Stop the press';
export const CANCEL = 'Cancel';
/** "Cancel and stay on {prev}" */
export const CANCEL_AND_STAY = 'Cancel and stay on {prev}';

/** B08 strip lines (CRITIC 31.4: the old "EMOTIONALLY 100%." line named another percentage). */
export const BUTTON_STRIP_LINES = ['99%. ALMOST.', '99%. NEARLY.', '99%. BASICALLY DONE.', '99%. EMOTIONALLY READY.'] as const;

/** P09 tasks; one is picked per popup. */
export const PRESS_TASKS = [
  'Printing your Christmas (2.4 GB)',
  'Defragmenting Santa’s list',
  'Uploading your patience to the cloud',
  'Calibrating jingle frequency',
] as const;

/** Press Room destination lines (10.12), mixed into the hang for navigation loaders. */
export const DESTINATION_LINES: Readonly<Partial<Record<PageId, string>>> = {
  games: 'Polishing the pennies.',
  shop: 'Restocking nothing.',
  office: 'Santa is on page 99 of 100.',
  wishes: 'Letter stuck in the tube.',
  advent: 'The key was in the door. Which door?',
  leaderboard: 'Engraving your name. Spelling it wrong.',
  finale: 'Warming up the postcard.',
};

/** The loader catalogue L01 to L14 (L13 and L14 added by CRITIC 32). `{page}` is a chapter label. */
export const LOADERS: Readonly<Record<string, LoaderCopy>> = {
  L01: {
    id: 'L01',
    surface: 'overlay',
    title: 'Printing your Christmas surprise',
    climbLines: ['Waking up Santa...', 'Feeding the reindeer...', 'Wrapping your patience...', 'Checking if you’ve been naughty...'],
    hangLines: SHARED_HANG_LINES,
    hangMs: 10500,
    result: DEFAULT_RESULT,
    backslide: false,
  },
  L02: {
    id: 'L02',
    surface: 'page',
    title: 'Loading the Arcade',
    climbLines: ['Blowing on the cartridge...', 'Untangling the switchboard...', 'Teaching coal to look like presents...', 'Polishing the pennies.'],
    hangLines: SHARED_HANG_LINES,
    hangMs: 10500,
    result: DEFAULT_RESULT,
    backslide: true,
  },
  L03: {
    id: 'L03',
    surface: 'inline',
    title: 'Checking the list. Twice.',
    climbLines: ['Scanning chimney records...', 'Interviewing the reindeer...', 'Cross-referencing cookie crumbs...', 'Forwarding your case to the elves...'],
    hangLines: ['Santa is on page 99 of 100.', 'Santa fell asleep.', 'Santa woke up and started again.'],
    hangMs: 11000,
    result: 'Checked. Twice.',
    backslide: false,
  },
  L04: {
    id: 'L04',
    surface: 'inline',
    title: 'Processing your imaginary payment',
    climbLines: ['Contacting the Bank of the North Pole...', 'Counting imaginary money...', 'Converting rupees into cookies...'],
    hangLines: ['Restocking nothing.', 'Paper jam. Tinsel is looking into it.', 'Asking the press nicely.'],
    hangMs: 10250,
    result: 'Paid. In imaginary money.',
    backslide: false,
  },
  L05: {
    id: 'L05',
    surface: 'inline',
    title: 'Delivering to the North Pole',
    climbLines: ['Licking the stamp...', 'Finding a chimney...'],
    hangLines: ['Letter stuck in the tube.', 'Tinsel is blowing into the tube.', 'Santa is pulling. Gently.'],
    hangMs: 10250,
    result: 'Delivered.',
    backslide: false,
  },
  L06: {
    id: 'L06',
    surface: 'inline',
    title: 'Finding the key',
    climbLines: ['Finding the key...', 'The key was in the door...', 'Bribing the latch...'],
    hangLines: ['The key was in the door. Which door?', 'Still 99%. I’m personally invested now.'],
    hangMs: 10250,
    result: 'Found it. It was in the door.',
    backslide: false,
  },
  L07: {
    id: 'L07',
    surface: 'inline',
    title: 'Revealing your gift',
    climbLines: ['Removing tissue paper...', 'More tissue paper...'],
    hangLines: ['More tissue paper. Still.', 'Tinsel is now inside the gift.', 'The last 1% is the hardest. Ask anyone.'],
    hangMs: 10250,
    result: 'It’s a cookie. I ate half. Merry Christmas.',
    backslide: false,
  },
  L08: {
    id: 'L08',
    surface: 'button',
    title: 'WORKING...',
    climbLines: ['WORKING...'],
    hangLines: BUTTON_STRIP_LINES,
    hangMs: 10250,
    result: 'DONE.',
    backslide: false,
  },
  L09: {
    id: 'L09',
    surface: 'inline',
    title: 'Preparing your Christmas greeting',
    climbLines: ['Choosing the nicest font...', 'Warming the card...'],
    hangLines: ['99%. We’re making it perfect.', '99%. Last time we rushed it. Never again.'],
    hangMs: 10250,
    result: 'Ready. Merry Christmas.',
    backslide: false,
  },
  L10: {
    id: 'L10',
    surface: 'popup',
    title: 'Printing your Christmas (2.4 GB)',
    climbLines: ['Inking the holly.', 'Setting the type.', 'Feeding the press.'],
    hangLines: SHARED_HANG_LINES,
    hangMs: null,
    result: 'Printed. 0 KB of Christmas installed.',
    backslide: false,
  },
  L11: {
    id: 'L11',
    surface: 'page',
    title: 'Loading {page}',
    climbLines: ['Untangling Christmas lights...', 'Defrosting the server...', 'Asking a reindeer for directions...'],
    hangLines: SHARED_HANG_LINES,
    hangMs: 10250,
    result: DEFAULT_RESULT,
    backslide: false,
  },
  L12: {
    id: 'L12',
    surface: 'inline',
    title: 'Reading the Colophon',
    climbLines: ['Reading...'],
    hangLines: ['99%. The last 1% is the privacy notice.'],
    hangMs: 10250,
    result: '100%. You read the whole thing.',
    backslide: false,
  },
  L13: {
    id: 'L13',
    surface: 'inline',
    title: 'Inserting cookie...',
    climbLines: ['Inserting cookie...', 'Checking the cookie is real...'],
    hangLines: ['The cookie is stuck in the slot.', 'Tinsel is eating the cookie.', 'Asking the machine nicely.'],
    hangMs: 10250,
    result: 'Cookie accepted.',
    backslide: false,
  },
  L14: {
    id: 'L14',
    surface: 'popup',
    title: 'Retrying...',
    climbLines: ['Retrying...'],
    hangLines: ['Retrying harder...', 'Asking the elf to stop...'],
    hangMs: 10250,
    result: 'Retry failed successfully.',
    backslide: false,
  },
};
