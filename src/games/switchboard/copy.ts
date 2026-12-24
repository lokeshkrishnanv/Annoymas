/*
 * THE SWITCHBOARD OF DOOM: every printed, typed and pencilled word (spec 8.3, Cabinet 2).
 * British spelling, no dashes, no emoji, typographic apostrophes and quotes.
 * Typed cards tell the truth. Tinsel's handwritten notes do not.
 */

export const SB_COPY = {
  name: 'The Switchboard of Doom',
  exchangePlate: 'North Pole Exchange No. 2',
  rule: 'TYPED CARDS TELL THE TRUTH. HANDWRITTEN NOTES ARE TINSEL.',

  /** How-to-play plate (Special Elite 14 px uppercase, engraved on brass). */
  howTo: [
    'FIVE CALLS. FIFTEEN SECONDS EACH, TWENTY FOR THE LAST.',
    'PRESS THE BUTTON THE TYPED CARD ASKS FOR.',
    'FIVE MISTAKES OR TIMEOUTS AND THE LINE GOES DEAD.',
    'EACH CALL PAYS 200, PLUS 10 A SECOND LEFT. MISTAKES COST 50.',
  ],
  startSlip: 'PRESS TO CONNECT',
  startName: 'Start the switchboard',
  reducedNote: 'Reduced motion: shakes and flashes are off.',
  hintNote: 'Santa polished the right frame. It will glint once, six seconds into each call.',
  easyOffer: 'The buttons promise to behave. (They lie, but less.)',
  easyOn: 'BEHAVE, PLEASE',
  easyOff: 'AS USUAL',
  easyName: 'Easy mode',
  bestLabel: 'Best',

  /** Round lamp and card headings. */
  roundLabel: (n: number) => `Round ${n} of 5`,
  partLabel: (p: number) => `Part ${p} of 3`,

  /** The typed instruction cards (Special Elite 17 px uppercase). */
  cards: {
    r1: 'PRESS SAVE CHRISTMAS.',
    r2: 'PRESS THE BUTTON MARKED DO NOT PRESS. YES, REALLY.',
    r3: 'PRESS THE ONLY GOLD BUTTON.',
    r4: 'PRESS TRUST ME. IT IS A LITTLE SHY.',
    r5a: 'PRESS THE BUTTON WITH THE TREE.',
    r5b: 'NOW PRESS THE ONLY BUTTON THAT IS NOT RED.',
    r5c: 'LAST ONE. PRESS THE BUTTON MARKED \u201CFINE. PRESS ME.\u201D',
  },

  /** Tinsel's sticky notes (Shantell 600 20 px on buff). They lie. */
  fakes: {
    r2: 'press SAVE CHRISTMAS',
    r3: 'press the red one',
  },
  fakeSignature: 'T.',

  /** Red pencil proof corrections above the target's slip (they tell the truth). */
  notes: {
    sure: 'SURE? PRESS AGAIN',
    tired: 'The button is tired. Press it.',
    lastOne: 'Okay. Last one. For real.',
    safetyOpen: 'catch open. now press.',
    /** Reduced motion: a dodge becomes a label change. */
    shy: ['shy.', 'very shy.', 'hiding, badly.'],
  },

  /** Insults keyed by the pressed label (spec 8.3), then the generic pool. */
  insults: {
    'DO NOT PRESS': 'You had ONE instruction.',
    'NOT THIS ONE': 'It literally told you.',
    trust: 'Never trust a button.',
    followedNote: 'Handwritten notes are Tinsel. You knew that.',
    generic: ['Bold choice. Wrong, but bold.', 'Wrong button, human.', 'The elves felt that.'],
    timeout: 'Too slow. The line went dead. Same call, new buttons.',
  },

  /** Ticker lines for correct presses and idle. */
  connected: [
    'Connected. Christmas is 20% more saved.',
    'Connected. Santa nodded. Slightly.',
    'Connected. The elves grudgingly applaud.',
    'Line clear. Next caller, please.',
  ],
  tickerIdle: 'Awaiting your mistake.',
  tickerReady: 'Line open. Insert courage.',
  pausedTag: 'paused',

  /** Tinsel and Santa heckles (the engine rate-limits them to one per 6 s). */
  heckles: {
    start: 'Read the card. The buttons are liars. Well, some of them.',
    r3: 'Gold. Like my badge. Do not touch my badge.',
    r5: 'I tangled the cords. Improved them. Same thing.',
    third: 'Three mistakes. I\u2019m writing this down.',
    win: 'Ho ho... hmm. Well done, operator.',
    lose: 'fine. it was rigged. by me.',
  },

  /** Result ticket (Special Elite). */
  ticket: {
    head: 'SWITCHBOARD OF DOOM',
    rounds: (n: number) => `ROUNDS ${n}/5`,
    insults: (n: number) => `INSULTS RECEIVED ${n}`,
    winVerdict: 'VERDICT: CHRISTMAS SAVED (UNASKED)',
    loseLine: 'Christmas was not saved. It saves itself every year anyway.',
    loseVerdict: 'VERDICT: LINE DISCONNECTED',
    score: 'SCORE',
    again: 'INSERT ANOTHER COOKIE',
    away: 'Step away from the machine',
    fields: {
      mistakes: 'WRONG BUTTONS',
      timeouts: 'CALLS TIMED OUT',
      ranAway: 'BUTTONS THAT RAN AWAY',
      notes: 'NOTES FROM TINSEL IGNORED',
    },
  },

  /** Rage pill reasons. */
  rage: {
    wrong: 'Wrong Christmas button',
    swap: 'The button swapped places',
    shuffle: 'The buttons shuffled',
    dodge: 'A shy button ran away',
    fake: 'Tinsel left a fake note',
  },
} as const;

/** Spoken names for colours and pictures (accessible names stay truthful). */
export const COLOUR_NAME = {
  red: 'red',
  forest: 'forest green',
  snow: 'snow',
  burgundy: 'burgundy',
  frost: 'frost blue',
  gold: 'gold',
} as const;

/** The second mark engraved on every enamel cap, so colour is never the only cue (CRITIC 12). */
export const MARK_NAME = {
  gold: 'gold star mark',
  red: 'red ring mark',
  forest: 'holly leaf mark',
  burgundy: 'bar mark',
  snow: 'plain, no mark',
  frost: 'snowflake mark',
} as const;

export const PICTO_NAME = {
  tree: 'tree',
  present: 'present',
  bell: 'bell',
  star: 'star',
  snowflake: 'snowflake',
  bauble: 'bauble',
  cookie: 'cookie',
  stocking: 'stocking',
  candle: 'candle',
} as const;
