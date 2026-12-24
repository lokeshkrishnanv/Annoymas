/*
 * THE CHIMNEY DROP: every line of copy the cabinet prints (spec 8.3, Cabinet 1).
 * British spelling, no dashes, typographic apostrophes. Uppercase only on tapes, tickets, signs and buttons.
 */

export const CHIMNEY_COPY = {
  name: 'THE CHIMNEY DROP',
  nameSmall: 'The',
  nameBig: 'CHIMNEY DROP',
  strap: 'Catch the Christmas present. Mind the coal.',

  ready: {
    rules: ['30 SECONDS ON THE CLOCK.', 'PRESENTS +10. COAL SNUFFS A CANDLE.', 'THREE CANDLES. NO REFUNDS.'],
    targetPrefix: 'TARGET',
    controls: 'ARROW KEYS, A AND D, OR THE POINTER.',
    reduced: 'Reduced motion: shakes and flashes are off.',
    mercy: 'Santa lowered the target out of pity.',
    start: 'START THE DROP',
  },

  /** Score commentary (proof-corrected label beside the odometer, every 4th catch, max 6). */
  scoreLines: [
    'That was almost impressive.',
    'The elves are disappointed.',
    'Santa saw that.',
    'Did you even try?',
    'A gift has been emotionally damaged.',
  ],
  /** Red-pencil rewrites of the printed "+10". The first one is the spec's. */
  rewrites: ['+10 (barely)', '+10 (allegedly)', '+10 (on appeal)', '+10 (pity)', '+10 (generous)', '+10 (fine.)'],

  /** Santa, under his porthole and through events.heckle(line, 'santa'). */
  santaLines: ['Santa saw that.', 'Ho ho\u2026 hmm.', 'My reindeer catch better.', 'That bag is doing its best.'],

  float: {
    present: '+10',
    goldReal: '+40. It was real!',
    goldFake: '+500!!!',
    goldFakeAfter: 'jk. +1, spray paint',
    trench: 'That was coal in a trench coat.',
    coal: '\u22121 CANDLE',
  },

  banner: ['DOUBLE POINTS ACTIVATED', '\u2026FOR SANTA. NOT YOU.'],

  tapes: {
    sluggish: 'SACK SENSITIVITY: SLUGGISH',
    buttery: 'TURBO MODE. YOU DIDN\u2019T ASK.',
    announce: 'CONTROLS INVERTING IN 1\u2026',
    backwards: 'SACK SENSITIVITY: BACKWARDS',
  },

  /** Engraved in Fell SC, so these are set in mixed case and render as small capitals. */
  dial: {
    title: 'Sack Sensitivity',
    steady: 'Steady',
    sluggish: 'Sluggish',
    buttery: 'Buttery',
    backwards: 'Backwards',
  },

  hud: { score: 'Score', time: 'Time', candles: 'Candles', target: 'Target', santa: 'S. Claus' },

  card: {
    title: 'HOW TO PLAY',
    lines: [
      'CATCH THE PRESENTS IN THE SACK.',
      '30 SECONDS. TARGET',
      'PRESENTS +10. GOLDEN ONES ARE SOMETIMES REAL.',
      'COAL SNUFFS ONE OF THREE CANDLES.',
      'MOVE: ARROW KEYS, A AND D, OR THE POINTER.',
    ],
    rule: 'TYPED CARDS TELL THE TRUTH. HANDWRITTEN NOTES ARE TINSEL.',
    note: 'Coal is worth 500. Trust me.',
  },

  ticket: {
    head: 'THE CHIMNEY DROP',
    sub: 'OFFICIAL PRESENT RETRIEVAL REPORT',
    score: 'SCORE',
    target: 'TARGET',
    caught: 'PRESENTS CAUGHT',
    missed: 'PRESENTS MISSED',
    damaged: 'PRESENTS EMOTIONALLY DAMAGED',
    coal: 'COAL BEFRIENDED',
    fooled: 'TIMES FOOLED BY COAL IN A TRENCH COAT',
    rating: 'SANTA\u2019S RATING',
    ratingValue: '3 OUT OF 5 REINDEER',
    titleLabel: 'TITLE',
    winVerdict: 'ACCEPTABLE',
    winPrize: 'PRIZE: ONE (1) DRAWING OF A PRIZE',
    lossVerdict: 'SO CLOSE IT IS ALMOST SAD',
    lossPrize: 'PRIZE: NONE',
    again: 'INSERT ANOTHER COOKIE',
    report: 'SEND REPORT TO SANTA',
    reported: 'Report sent. Santa marked it as spam.',
  },

  controls: { left: 'Move the sack left', right: 'Move the sack right' },
  exit: 'Step away from the machine',
  windowLabel:
    'The Chimney Drop. Catch falling presents in the sack and avoid the coal. Move with the left and right arrow keys, A and D, or the pointer.',
} as const;

/** Rank title by score (spec 8.3). */
export function chimneyTitle(score: number): string {
  if (score >= 200) return 'Suspiciously Good';
  if (score >= 150) return 'Gift Goalkeeper';
  if (score >= 100) return 'Bag Holder';
  return 'Present Apprentice';
}

/** Mercy target by consecutive losses: 150, then 130 after 2 losses, then 110 (floor) after 3. */
export function chimneyTarget(lossStreak: number): number {
  if (lossStreak >= 3) return 110;
  if (lossStreak >= 2) return 130;
  return 150;
}
