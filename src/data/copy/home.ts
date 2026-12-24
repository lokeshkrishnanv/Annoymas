/*
 * Home, Chapter I "The Stage": every rendered string (spec 8.1, 3.4, 12).
 * British spelling, typographic apostrophes, no dashes. Uppercase only on signage, tickets, stamps and tapes.
 * Owner: room-home.
 */

export type HomeDestination = 'wishes' | 'games' | 'shop' | 'office' | 'advent' | 'leaderboard' | 'about';

export const HOME_HEADING = {
  lines: ['Merry', 'Christmas,'] as const,
  /** Tinsel's red-pencil annotation under the headline. */
  annotation: 'probably.',
  /** The accessible heading text (the annotation is part of the joke, so it is read too). */
  accessible: 'Merry Christmas, probably.',
} as const;

export const HOME_TITLE_BOARD = 'The North Pole Press presents';

export const HOME_PLAYBILL = {
  kicker: 'Tonight’s Performance',
  act: 'Act I',
  body: 'The North Pole Press has printed this storybook especially for you. Tinsel the elf proofread it. Please report any errors to Tinsel, who caused them.',
  fine: '100% popup-free.*',
  fineNote: '*Not legally binding.',
  /** Accessible name of the fine print toggle (HM4). */
  fineLabel: '100% popup-free. Not legally binding. Read the fine print',
} as const;

export const HOME_HERO = {
  trollKey: 'home:hero-cta',
  /** Accessible name, always truthful (role brief). Critic 39(5) suggests 'Unwrap your surprise' for label-in-name. */
  label: 'Unwrap your surprise: open the Christmas surprise',
  printed: 'UNWRAP YOUR SURPRISE',
  stub: ['Admit', 'One'] as const,
  /** The first-visit proof correction at 4.2 s (10.15). */
  firstCorrection: { from: 'UNWRAP YOUR SURPRISE', to: 'CLICK ME' },
  jealous: 'PLEASE',
} as const;

export const HOME_DECOY = {
  trollKey: 'home:decoy',
  label: 'Maybe this one',
  printed: 'MAYBE THIS ONE?',
  stub: ['Admit', 'Nobody'] as const,
  chip: 'It was not this one.',
} as const;

export const HOME_CURTAIN = {
  tag: 'PULL THE ROPE',
  label: 'Pull the rope: open the stuck curtain',
} as const;

export interface SignBoard {
  to: HomeDestination;
  text: string;
  label: string;
  arrow: 'left' | 'right';
}

/** HM3: the signpost boards are real links (spec 8.1, 5.8). */
export const HOME_SIGNPOST: readonly SignBoard[] = [
  { to: 'wishes', text: 'Letters Office', label: 'Letters Office, go to Christmas Wishes', arrow: 'right' },
  { to: 'games', text: 'The Arcade', label: 'The Arcade, go to the Games', arrow: 'left' },
  { to: 'shop', text: 'Gift Shop', label: 'Gift Shop, go to the Gift Shop', arrow: 'right' },
];

export const HOME_SANTA_STAMP = 'SANTA WAS HERE';

/* ---------------------------------------------------------------- Dispatch */

export type ContainerKind = 'sack' | 'crate' | 'gifts' | 'drawer' | 'hatbox' | 'trophy' | 'books';

export interface DispatchItem {
  id: ContainerKind;
  to: HomeDestination;
  /** Kraft shipping label, Special Elite. */
  shipTo: string;
  numeral: string;
  /** Accessible name. */
  label: string;
}

export const DISPATCH_ITEMS: readonly DispatchItem[] = [
  { id: 'sack', to: 'wishes', shipTo: 'THE LETTERS OFFICE', numeral: 'II', label: 'Ship to the Letters Office: go to Christmas Wishes' },
  { id: 'crate', to: 'games', shipTo: 'THE ARCADE', numeral: 'III', label: 'Ship to the Arcade: go to the Games' },
  { id: 'gifts', to: 'shop', shipTo: 'THE TOY EMPORIUM', numeral: 'IV', label: 'Ship to the Toy Emporium: go to the Gift Shop' },
  { id: 'drawer', to: 'office', shipTo: 'SANTA’S OFFICE', numeral: 'V', label: 'Ship to Santa’s Office: go to Santa’s Office' },
  { id: 'hatbox', to: 'advent', shipTo: 'THE ADVENT CALENDAR', numeral: 'VI', label: 'Ship to the Advent Calendar: go to the Advent Calendar' },
  { id: 'trophy', to: 'leaderboard', shipTo: 'THE HALL OF RECORDS', numeral: 'VII', label: 'Ship to the Hall of Records: go to the Leaderboard' },
  { id: 'books', to: 'about', shipTo: 'THE COLOPHON', numeral: '§', label: 'Ship to the Colophon: go to About' },
];

export const DISPATCH_COPY = {
  sign: 'DISPATCH',
  heading: 'Dispatch',
  crateStencil: ['FRAGILE:', 'CONTAINS GAMES'] as const,
  machine: 'RELABELLING MACHINE',
  machineSub: 'Patent pending. Probably.',
  /** The rubber stamps the machine thumps onto labels (visual). */
  stamps: ['FRAGILE', 'THIS WAY UP', 'PROBABLY', 'RETURN TO SENDER', 'INSPECTED BY ELF No. 7'] as const,
  missing: 'MISSING CRATE. YOUR CALL IS IMPORTANT TO US.',
  shipToPrefix: 'SHIP TO:',
} as const;

/* ---------------------------------------------------------------- Gazette */

export type BriefId = 'reindeer' | 'cookies' | 'presents' | 'weather' | 'visitor';

export const GAZETTE_COPY = {
  masthead: 'The North Pole Gazette',
  dateline: ['Vol. CCC', 'No. 24', 'Price: one cookie'] as const,
  ears: ['All the news', 'that fits in a stocking'] as const,
  lead: {
    headline: 'ELVES ON STRIKE',
    /** The live red-pencil correction of the lead headline (8.1 trolls). */
    correction: { struck: 'STRIKE', written: 'A TEA BREAK' },
    deck: 'All three of them. Demands include fewer popups.',
    caption: 'The picket line, drawn from life by the Gazette’s woodcut department.',
    body: [
      'The Wrapping Department fell silent at nine o’clock this morning when its elves put down their tape. All three of them. Their spokesperson, who asked to be named only as Elf No. 7, read the demands aloud from the back of a gift tag.',
      'The demands are fewer popups, a second biscuit at elevenses and an end to the button that runs away from people. Management, in the person of Tinsel, Head of Quality Assurance, called them “reasonable, and therefore suspicious”.',
      'Santa was unavailable for comment, having been asked to confirm that he was available three times. Talks continue over cocoa. The picket line has moved beside the conveyor, which is moving left at twelve pixels a second and has not been asked its opinion.',
    ] as const,
  },
  briefs: {
    reindeer: { head: 'REINDEER ONLINE: 8 OF 9.', body: 'Rudolph buffering.' },
    cookies: { head: 'COOKIES BAKED TODAY:', body: 'Cookies eaten by Santa:' },
    presents: { head: 'PRESENTS WRAPPED: 41,203.', body: 'Unwrapped by Tinsel: 41,202.' },
    weather: { head: 'WEATHER: Snow, probably.', body: 'Look up from your screen.' },
    visitor: { head: 'LOCAL VISITOR CLICKS {n} TIMES.', body: 'Experts concerned. Elf delighted.' },
  },
  briefLabel: (visibleText: string) => `${visibleText} Read the brief`,
  cookiesBaked: 12415,
  countdown: {
    lead: 'CHRISTMAS ARRIVES IN',
    units: ['DAYS', 'HOURS', 'MINS', 'SECS'] as const,
    small: 'Times shown in your local time zone. Probably.',
    christmas: 'IT IS CHRISTMAS. STOP READING THE NEWSPAPER.',
    addDay: 'Recalculating. Santa added a day for admin reasons.',
    countUp: 'Time is festive and non-linear.',
    advertKicker: 'Advertisement',
  },
} as const;

/* ---------------------------------------------------------------- Motto */

export const HOME_MOTTO = 'Have yourself a very annoying little Christmas.';

/** HM4: the memo the fine print summons, once per session (spec 8.1). */
export const HOME_FINE_MEMO = {
  header: 'INTERNAL MEMO',
  title: 'This is a popup.',
  body: 'The page said popup free. The page was optimistic.',
  action: 'NOTED',
} as const;

/** Gazette brief decor MI: a sarcastic tape per brief (no dashes, telegraph style). */
export const HOME_BRIEF_TAPES: Readonly<Record<BriefId, string>> = {
  reindeer: 'REINDEER ONLINE STOP EIGHT OF NINE STOP RUDOLPH BUFFERING STOP',
  cookies: 'COOKIES BAKED STOP COOKIES EATEN STOP SANTA DENIES EVERYTHING STOP',
  presents: 'PRESENTS WRAPPED STOP ONE UNWRAPPED BY TINSEL STOP NO COMMENT STOP',
  weather: 'WEATHER SNOW PROBABLY STOP LOOK UP FROM YOUR SCREEN STOP',
  visitor: 'LOCAL VISITOR CLICKS A LOT STOP EXPERTS CONCERNED STOP',
};
