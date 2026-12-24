/*
 * Button troll copy (spec 7.5, 7.12, 7.15, 10.9, 10.11 and CRITIC 39.5). Owner: engine.
 * Troll labels are visual only: the accessible name always keeps the real action name.
 */

export const HERO = {
  key: 'home:hero-cta',
  printed: 'UNWRAP YOUR SURPRISE',
  /** CRITIC 39.5: label-in-name. */
  ariaLabel: 'Unwrap your surprise',
  /** First visit, untouched at 4.2 s. */
  proof: 'CLICK ME',
  /** Ladder steps 1 to 6 (10.9). */
  ladder: ['NOT ME', 'ARE YOU BLIND?', 'WRONG ONE.', 'TRY AGAIN.', 'YOU’RE GETTING CLOSER.', 'FINE. CLICK ME.'],
  decoy: 'MAYBE THIS ONE?',
  decoyChip: 'It was not this one.',
  /** Ladder step 6: Tinsel winks. */
  winkLine: 'Go on, then. It works now. Probably.',
} as const;

/** B02 proof-corrected labels: a pool per button key (prefix match), then the generic pool. */
export const LABEL_POOLS: Readonly<Record<string, readonly string[]>> = {
  'wishes:send': ['SEND TO SANTA?', 'SEND TO SANTA. LATER.', 'SEND TO SANTA. PROBABLY.'],
  'office:submit': ['SUBMIT TO SANTA?', 'SUBMIT TO SANTA. EVENTUALLY.', 'SUBMIT TO ELF'],
  'shop:checkout': ['RING IT UP?', 'RING IT DOWN', 'RING SANTA'],
  'leaderboard:save': ['SAVE MY RUN?', 'SAVE MY RUN. LATER.', 'SAVE THE ELF'],
  'games:coin': ['INSERT ONE BISCUIT', 'INSERT TWO COOKIES', 'INSERT PATIENCE'],
  'shop:wrap': ['UNWRAP IT', 'WRAP IT?', 'WRAP IT. TWICE.'],
  'advent:door': ['KNOCK FIRST', 'PULL. NO, PUSH.', 'DOOR?'],
  'office:appeal': ['APPEAL THE APPEAL', 'APPEAL TO SANTA’S MOTHER'],
  'office:frame': ['FRAME THE ELF', 'FRAME IT?'],
  'wishes:machine': ['PULL HARDER', 'PULL GENTLY'],
  'finale:claim': ['CLAIM YOUR BLESSING?'],
};

export const GENERIC_LABELS = ['NOT YET.', 'ALMOST.', 'TRY AGAIN.', 'ARE YOU SURE?', 'MAYBE LATER.', 'ASK NICELY.'] as const;

/** B03 */
export const VANISH = { card: 'BACK IN 5 MINUTES', peek: 'Looking for this?' } as const;

/** B05 SAFETY catch labels (one per arming, in order). */
export const SAFETY = { catch: 'SAFETY', labels: ['CLICK AGAIN', 'ONE MORE TIME', 'DID YOU MEAN IT?'] } as const;

/** B06 sarcastic chips. */
export const CHIPS = ['Wow. A click.', 'Bold choice.', 'Santa saw that.', 'Clicked. Regretted.', 'Noted. By Santa.', 'That button had a family.'] as const;

/** B09 pretends to work. */
export const PRETEND = { stamp: 'DONE!', struck: '(not really)', real: 'Okay. Done for real.' } as const;
/** B09 variant used by WRAP IT (8.4). */
export const PRETEND_WRAP = { stamp: 'Wrapped! For someone else.', struck: '(not really)', real: 'Fine. Wrapped for you.' } as const;

/** B10 colour flinch label. */
export const FLINCH_LABEL = 'DON’T TOUCH ME';

/** B11 laughing elf. */
export const LAUGH = 'HA';

/** B12 detour sock card (non-navigation targets). */
export const DETOUR = { body: 'You found a secret! It’s a sock.', go: 'TAKE ME WHERE I WAS GOING' } as const;

/** V12 jealous CTA. */
export const JEALOUS_LABEL = 'PLEASE';

/** V10 museum-label tooltips (7.12). */
export const TOOLTIPS = [
  'This button was last clicked 0.4 seconds ago. By you.',
  'Fun fact: this link is 87 pixels wide.',
  'Tooltip: a small box that appears when you hover. Like this one.',
  'Certified festive by the North Pole Bureau of Standards.',
  'Warning: may contain tinsel.',
  'This is a button. Probably.',
  'Hovering detected. Santa noted it.',
] as const;

/** V11 dramatic warnings, keyed by the harmless action that triggered them. */
export const WARNINGS = {
  typing: 'WARNING: You are typing. Keyboards may contain trace amounts of joy.',
  scroll: 'WARNING: You scrolled. The page has been informed.',
  radio: 'WARNING: You selected an option. There is no going back. (There is.)',
  copy: 'WARNING: You copied text. Santa has a copy too.',
  /** WS2, the first letter focus on the Wishes page. */
  feelings: 'WARNING: Feelings detected in a text field.',
} as const;

/** V04 under reduced motion. */
export const SANTA_WAS_HERE = 'Santa was here';
