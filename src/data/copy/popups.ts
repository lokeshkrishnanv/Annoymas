/*
 * Popup copy (spec 10.7, 10.8, 10.6 and CRITIC amendments). Owner: engine.
 * Typographic apostrophes in everything that renders. Telegrams and tapes are uppercase and end in STOP.
 */

export interface ActionPair {
  readonly a: string;
  readonly b: string;
}

// ---------------------------------------------------------------- memos (P01, P03)

export const MEMO_HEADER = 'From the desk of Tinsel, Q.A.';

export const MEMO_TITLES = [
  'Psst. Hey. You.',
  'A Very Important Memo',
  'Breaking Christmas News',
  'Message From Management',
  'Quality Assurance Notice',
  'Hold On a Second',
  'Unscheduled Joy Announcement',
] as const;

export const MEMO_BODIES = [
  'Santa wants to know why you are clicking so much. I told him you have a condition.',
  'Your gift is being wrapped. Estimated delivery: next Christmas.',
  'This memo was hand-written by an elf. He charges by the hour.',
  'Rudolph has disconnected. Please try again.',
  'Your patience has been added to the naughty list.',
  'A snowman has entered the chat. He has nothing to say.',
  'Santa lost a sock. Have you checked behind this memo?',
] as const;

export const ACTION_PAIRS: readonly ActionPair[] = [
  { a: 'FAIR ENOUGH', b: 'I OBJECT' },
  { a: 'GOT IT', b: 'GOT IT, ANGRILY' },
  { a: 'MERRY CHRISTMAS', b: 'BAH HUMBUG' },
  { a: 'OK', b: 'ALSO OK' },
  { a: 'I UNDERSTAND', b: 'I DON’T, BUT OK' },
];

/** P03: the two memos of a pair. */
export const PAIR_TITLES = ['THE REAL POPUP', 'THE OTHER REAL POPUP'] as const;
export const PAIR_BODIES = ['Hold on.', 'No, hold on longer.'] as const;
/** Said by the remaining memo when its twin is closed (CRITIC 33 rewrite of "Finally. Just us."). */
export const PAIR_LEFT_ALONE = 'Finally. Some privacy.';

/** HM1 broadside after the hero ladder (the room may override). */
export const HERO_BROADSIDE = {
  title: 'CONGRATULATIONS! YOU SUCCESSFULLY CLICKED A BUTTON.',
  body: 'Your surprise is this sentence.',
  action: 'CONTINUE',
  /** First click on CONTINUE proof-corrects it to this label; the second click closes. */
  actionAgain: 'CONTINUE (AGAIN)',
} as const;

// ---------------------------------------------------------------- tapes (V06, P02, P04, outcomes)

export const TAPES = [
  'SANTA IS TYPING STOP STILL TYPING STOP',
  'NEW MESSAGE FROM SANTA STOP K STOP',
  'DASHER HAS LEFT THE GROUP CHAT STOP',
  'CHRISTMAS SPIRIT AT 12 PERCENT STOP PLEASE PLUG IN A COOKIE STOP',
  'YOU HAVE 0 UNREAD PRESENTS STOP',
  'REINDEER GPS LOST STOP RECALCULATING VIA YOUR ROOF STOP',
  'AN ELF LIKED YOUR CLICK STOP',
  'NOTIFICATION STOP THIS IS A NOTIFICATION STOP',
] as const;

export const FOLLOW_UP_TAPES = [
  'POPUP CLOSED SUCCESSFULLY STOP HERE IS A POPUP TO CELEBRATE STOP',
  'POPUP CLOSED STOP ITS COUSIN IS ON THE WAY STOP',
  'THAT POPUP HAS BEEN SENT TO A FARM UPSTATE STOP',
] as const;

/** P02 when the closed popup was a loader sitting at 99%. */
export const FOLLOW_UP_AT_99 = 'YOU CLOSED IT AT 99 PERCENT STOP BOLD STOP';
/** P02 scribble variant. */
export const FOLLOW_UP_SCRIBBLE = 'rude.';

export const NAV_TAPES = [
  'YOU NAVIGATED STOP SANTA HAS BEEN NOTIFIED STOP',
  'CORRECT PAGE LOADED STOP WE ARE AS SURPRISED AS YOU ARE STOP',
  'YOU NAVIGATED STOP WANT A MEDAL STOP YOU CANNOT HAVE ONE STOP',
] as const;

/** First-10-seconds tape (10.15): typed at 2.4 s, extended at 4.4 s, torn off at 6.4 s. */
export const OPENING_TAPE = { first: 'SANTA IS TYPING STOP', extended: 'SANTA STOPPED TYPING STOP' } as const;

export const OUTCOME_TAPES = {
  /** X, Escape or an engine removal on an unnecessary confirm: the action proceeds. */
  fine: 'FINE STOP WE WILL TAKE THAT AS A YES STOP',
  /** The visitor's explicit No: nothing happens. */
  respect: 'RESPECT STOP NOTHING HAPPENED STOP BEAUTIFULLY STOP',
  /** S2: ASK MRS. CLAUS INSTEAD. */
  mrsClaus: 'MRS CLAUS SAID YES STOP SHE OUTRANKS HIM STOP',
  reset: 'CHAOS RESET STOP YOU HAVE SIX SECONDS OF PEACE STOP USE THEM WISELY STOP',
  win: 'YOU WON STOP HERE IS A POPUP ABOUT WINNING STOP',
  /** Scripted essential tape 12 s after the greeting is revealed (CRITIC 26.3). */
  lastPopup: 'THAT WAS THE LAST POPUP STOP PROBABLY STOP',
} as const;

// ---------------------------------------------------------------- tags

export interface TagCopy {
  readonly title: string;
  readonly actions: ActionPair;
}

export const TAGS: readonly TagCopy[] = [
  { title: 'TODAY ONLY! 0% OFF EVERYTHING', actions: { a: 'INCREDIBLE', b: 'IS IT?' } },
  { title: 'CHIMNEY INSPECTION DUE', actions: { a: 'SCHEDULE', b: 'I LIVE IN A FLAT' } },
  { title: 'LOW COOKIE WARNING: 0 COOKIES DETECTED NEAR YOUR DEVICE', actions: { a: 'BAKE SOME', b: 'SANTA IS ON A DIET' } },
];

// ---------------------------------------------------------------- broadsides (P13, 30% of P01)

export interface BroadsideCopy {
  readonly title: string;
  readonly body: string;
  readonly action: string;
}

export const BROADSIDES: readonly BroadsideCopy[] = [
  {
    title: 'A VERY IMPORTANT CHRISTMAS ANNOUNCEMENT',
    body: 'There is no announcement. We simply wanted to print the big poster. Admire the wood type.',
    action: 'WOW. THANKS.',
  },
  { title: 'URGENT MESSAGE FROM THE NORTH POLE', body: 'Hi.', action: 'THAT WAS IT?' },
  {
    title: 'CONGRATULATIONS, LUCKY VISITOR',
    body: 'You are our 1,000,000th visitor. Your prize is this poster. It is non-transferable.',
    action: 'CLAIM NOTHING',
  },
];

export const BROADSIDE_BY_ORDER = 'BY ORDER OF THE NORTH POLE';

// ---------------------------------------------------------------- EXE (P08) and CHRISTMAS.EXE (S3)

export interface ExeCopy {
  /** Title bar, Special Elite. */
  readonly bar: string;
  readonly headline: string;
  readonly body: string;
  readonly actions: ActionPair;
}

export const EXES: readonly ExeCopy[] = [
  { bar: 'COOKIEJAR.SYS', headline: 'Error 0xC00C1E', body: 'Cookie jar not found.', actions: { a: 'RETRY', b: 'EAT ANYWAY' } },
  { bar: 'FESTIVE.DLL', headline: 'FESTIVE_OVERFLOW', body: 'Too much joy was allocated to a small website.', actions: { a: 'RETRY', b: 'IGNORE JOY' } },
  { bar: 'ELF.EXE', headline: 'UNEXPECTED ELF IN MEMORY', body: 'It refuses to be garbage collected.', actions: { a: 'EVICT ELF', b: 'ADOPT ELF' } },
];

export const CHRISTMAS_EXE = {
  bar: 'CHRISTMAS.EXE',
  headline: 'CHRISTMAS.EXE HAS STOPPED WORKING.',
  reason: 'Reason: Excessive clicking detected.',
  lines: ['Faulting module: jingle.dll', 'Error code: NAUGHTY_OR_NICE_0x1225'],
  retry: 'RETRY',
  blame: 'BLAME THE ELF',
  retryBar: 'CHRISTMAS.EXE (Attempt 2 of 2)',
  safeMode: 'Retry failed successfully. CHRISTMAS.EXE is now running in Safe Mode. Safe Mode is the same mode.',
  ok: 'OK',
  wanted: {
    title: 'WANTED',
    charge: 'FOR: EVERYTHING',
    reward: 'Reward: one cookie',
    placard: 'Q.A. 001',
    tinsel: ['Excuse me? I was on my lunch break.', 'Fine. It was me. I pressed every key at once.'],
    ok: 'OK',
  },
  /** The tin medal that may follow BLAME THE ELF. */
  blamerMedal: { title: 'Professional Blamer', body: 'Blamed the elf. The elf blames you back.' },
} as const;

// ---------------------------------------------------------------- forms

export const FORM_AGENCY = 'North Pole Office of Unnecessary Questions';

/** P06 and B07 unnecessary confirmations. */
export const UNNECESSARY_FORM_NO = 'FORM NP-6';

export interface FormCopy {
  readonly question: string;
  readonly actions: ActionPair;
}

/** P06 unnecessary confirmations (a button may supply its own question instead: B07). */
export const FORMS: readonly FormCopy[] = [
  { question: 'Do you want to continue being on this website?', actions: { a: 'YES', b: 'ALSO YES' } },
  { question: 'Would you NOT like to NOT skip NOT continuing?', actions: { a: 'YES?', b: 'NO?' } },
  { question: 'Add this to your cart? It is very small and very imaginary.', actions: { a: 'ADD IT', b: 'NEVER MIND' } },
];

/** P05 after each game win. */
export const VICTORY_FORM = {
  formNo: 'FORM NP-12',
  agency: 'Declaration of Victory',
  question: 'Victory detected. Please confirm you won.',
  actions: { a: 'I WON', b: 'I ALSO WON' },
} as const;

/** S2, the confirmation nightmare (10.8). */
export const NIGHTMARE = {
  formNo: 'FORM NP-25',
  agency: 'North Pole Office of Unnecessary Questions',
  copies: [
    { label: 'Copy 1 of 3', paper: 'snow', question: 'Are you sure?', yes: 'YES', no: 'NO' },
    { label: 'Copy 2 of 3', paper: 'buff', question: 'Are you REALLY sure?', yes: 'YES, REALLY', no: 'NO' },
    {
      label: 'Copy 3 of 3',
      paper: 'blush',
      question: 'Have you consulted Santa?',
      yes: 'YES, I CONSULTED SANTA',
      no: 'NO',
      signature: 'SANTA’S SIGNATURE: ________',
      stampBox: 'I solemnly swear',
    },
  ],
  letter: {
    letterhead: 'From the Desk of S. Claus',
    stamp: 'NO.',
    body: 'Santa says no. He said it kindly. He also said ‘ho ho no’, which we think was a pun.',
    mrsClaus: 'ASK MRS. CLAUS INSTEAD',
    accept: 'ACCEPT SANTA’S DECISION',
    signature: 'S. Claus',
  },
} as const;

/** Honest, joke-free form used for destructive confirmations (never trolled). */
export const HONEST_FORM = { formNo: 'FORM NP-1', agency: 'North Pole Records Office' } as const;

// ---------------------------------------------------------------- letters (P07 and Santa letters)

export const LETTERHEAD = 'From the Desk of S. Claus';
export const SANTA_SIGNATURE = 'S. Claus';

export type FlowId = 'wish' | 'order' | 'verdict' | 'advent12' | 'run-saved' | 'games3';

export interface LetterCopy {
  readonly body: string;
  readonly actions: readonly string[];
}

/** P07 "just when you finished", per flow (spec 8.x). */
export const P07_BY_FLOW: Readonly<Record<FlowId, LetterCopy>> = {
  wish: { body: 'Before you go: rate your wish-sending experience.', actions: ['5 STARS', 'ALSO 5 STARS'] },
  order: { body: 'Leave a review for a product you haven’t received?', actions: ['5 STARS', 'NO'] },
  verdict: { body: 'P.S. Did you remember to be nice?', actions: ['YES', 'DEFINE NICE'] },
  advent12: { body: 'Before you go: how did finishing feel?', actions: ['GOOD', 'SUSPICIOUSLY GOOD'] },
  'run-saved': { body: 'Saved. Would you like to save the fact that you saved?', actions: ['YES', 'ALSO YES'] },
  games3: { body: 'You beat all three. Please fill in this 0-question survey.', actions: ['SUBMIT NOTHING'] },
};

/** The finale claim troll (8.9), the only troll the claim ticket ever gets. */
export const CLAIM_LETTER = {
  body: 'Are you sure you want to be blessed? It is non-refundable.',
  yes: 'YES, BLESS ME',
  no: 'LET ME THINK ABOUT IT',
} as const;

// ---------------------------------------------------------------- scribbles, permission, intermission, medals

export const SCRIBBLES = ['psst.', 'still here?', 'nice click.', 'look up.', 'ho ho... hm.', 'boo.', 'you dropped this.'] as const;

export const PERMISSION = {
  site: 'merrychaos.northpole',
  lead: 'merrychaos.northpole wants to:',
  requests: [
    'Know your location (for chimney access)',
    'Use your microphone (to hear you say ho ho ho)',
    'Access your patience (read and write)',
  ],
  allow: 'Allow',
  block: 'Block',
  /** CRITIC 40: it must never read as a real browser prompt. */
  fineprint: 'Not a real browser prompt. Nothing is requested.',
} as const;

export interface IntermissionCopy {
  readonly title: string;
  readonly body: string;
}

export const INTERMISSIONS: readonly IntermissionCopy[] = [
  { title: 'MANDATORY SNOW BREAK', body: 'All clicking is suspended while we appreciate the snow.' },
  { title: 'REINDEER CROSSING', body: 'Please wait while a slow reindeer crosses your screen.' },
  { title: 'SANTA INSPECTION IN PROGRESS', body: 'Please remain festive. Do not blink.' },
];

export const INTERMISSION_LABELS = { card: 'Intermission', skip: 'Skip intermission' } as const;

export interface MedalCopy {
  readonly title: string;
  readonly body: string;
}

/** P17 fake achievements (tin medals; handwritten title means fake). */
export const FAKE_ACHIEVEMENTS: readonly MedalCopy[] = [
  { title: 'Opened a Website', body: 'You did it. You opened a website.' },
  { title: 'Moved the Mouse', body: 'Truly groundbreaking cursor work.' },
  { title: 'Read This Notification', body: 'And now the description too. Thorough.' },
  { title: 'Breathed Festively', body: 'In through the nose, out through the jingle.' },
  { title: 'Popup Appreciator', body: 'You looked at a popup.' },
];

export const MEDAL_HEADER = 'Achievement unlocked (sort of)';
export const TIN_MEDAL_ENGRAVING = 'PARTICIPATION';

// ---------------------------------------------------------------- complaint cards (P10, P11)

export const COMPLAINT_HEADER = 'THE NORTH POLE COMPLAINTS DEPARTMENT · Card No. 0047';

export const RATE_CARD = {
  question: 'Rate the popup you just closed.',
  reply: 'Thank you. Your rating has been gift-wrapped and ignored.',
  /** Tinsel adds this when the rating is one bauble. */
  oneBauble: 'One bauble? It had a family.',
} as const;

export const WHY_CARD = {
  question: 'Why are you closing so many popups?',
  options: [
    { label: 'THEY KEEP APPEARING', value: 'appearing', reply: 'That is what popups do. It’s in the name.' },
    { label: 'I’M ON A MISSION', value: 'mission', reply: 'Respect. The popups will remember your name.' },
    { label: 'I LIKE THE X', value: 'x', reply: 'Honestly? Same.' },
  ],
} as const;

// ---------------------------------------------------------------- covers, the cookie tin, telegram

export const COVER_SIGNS = ['RESERVED FOR SANTA', 'OUT TO LUNCH'] as const;
export const COVER_NOTE = 'Back in 4 seconds';

export const COOKIE_TIN = {
  title: 'Cookie notice',
  body: 'This website uses cookies. They are gingerbread, and they live in this tin.',
  accept: 'ACCEPT COOKIES',
  acceptSadly: 'ACCEPT COOKIES, SADLY',
  /** The fine print is the privacy notice: see src/data/copy/privacy.ts COOKIE_FINE_PRINT. */
  storageLink: 'A note on storage',
} as const;

export const TELEGRAM = {
  header: 'NORTH POLE TELEGRAPH CO.',
  received: 'Received at the Workshop',
  /** Office intercom (8.5), split into strips. */
  officeIntercom: ['SANTA IS IN A MEETING STOP', 'WITH HIMSELF STOP', 'ABOUT YOU STOP'],
} as const;

// ---------------------------------------------------------------- named sequences S1, S4, S5

export const BREAKUP = {
  step1: { shout: 'WAIT.', line: 'ARE YOU BREAKING UP WITH ME?', button: 'YES, LEAVE ME ALONE' },
  step2: { title: 'Wow. That’s cold.', body: 'I wrapped myself for you. Twice.', button: 'CLOSE' },
  step3: { title: 'One last thing...', body: 'P.S. Merry Christmas. I hope your next popup treats you better.', button: 'GOODBYE, POPUP' },
  /** Tinsel, 600 ms after the letter falls. */
  tinsel: 'That popup will never love again.',
} as const;

export const CALLING_CARD = {
  bearer: 'The bearer requests your attention.',
  steps: ['HELLO?', 'ARE YOU IGNORING ME?', 'OKAY. I’LL JUST SIT HERE.'],
  interrupted: 'OH. YOU’RE HERE. OKAY. I’LL JUST SIT HERE.',
  button: 'YOU CAN GO NOW',
  fine: '...fine.',
  /** Tinsel when the card is closed before step 3. */
  rude: 'Rude. It was building to something.',
} as const;

export const CASCADE = ['One down.', 'Two to go.', 'Why are you still here?'] as const;
