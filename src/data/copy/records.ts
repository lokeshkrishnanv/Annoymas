/*
 * Chapter VII · The Hall of Records (spec 8.7, critic #28, #34, #45).
 * British spelling, no dashes, no emoji, typographic apostrophes.
 */

export const RECORDS_COPY = {
  chapter: 'Chapter VII · The Hall of Records',
  boardTitle: 'Roll of Honour',
  boardSub: 'Patience, as measured by the North Pole Press',
  railNote: 'Stored only in this browser. No accounts. No servers.',
  /** Painted on the board when exactly one run is recorded. */
  onlyOne: 'You’re #1. (Of 1.)',
  empty: 'No runs recorded on this device. Santa is mildly relieved.',
  /** Tinsel's pinned entry: a separate brass strip, excluded from ranks and counts (critic #28). */
  tinsel: {
    name: 'TINSEL',
    aside: '(not a real player)',
    notEligible: 'Not eligible',
    bumpNote: '+1. Audited by me.',
  },
  rankWords: ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'],
  ownTag: 'you',
  overflow: (n: number) => (n === 1 ? 'and 1 more run, filed in the drawer' : `and ${n} more runs, filed in the drawer`),
  slate: {
    pending: (score: string) => `Your run: ${score} (pending)`,
    saved: (score: string) => `Your run: ${score} (on the board)`,
  },
  clear: {
    label: 'Clear the board',
    /** Necessary confirm copy (spec 10.9: destructive actions are never trolled). */
    confirmTitle: 'Clear the Roll of Honour?',
    confirmBody: 'This removes every run saved on this device. It cannot be undone.',
    yes: 'CLEAR THE BOARD',
    no: 'KEEP IT',
  },
  engraver: {
    title: 'The Nameplate Engraver',
    maker: 'Tinsel and Sons · Patent pending since 1725',
    fieldLabel: 'Name for the plate',
    fieldHint: 'A made-up name is best. 24 letters at most.',
    placeholder: 'a made-up name',
    dice: 'Roll a random nickname',
    diceTired: 'The dice is tired.',
    engrave: 'ENGRAVE',
    engraveLabel: 'Engrave the nameplate',
    plateBlank: 'awaiting a name',
    proofMark: 'tr',
    formula: 'PATIENCE SCORE = RAGE x2 + GAMES x40 + ACHIEVEMENTS x30 + POPUPS x5 + CHALLENGES x25',
    odometers: {
      rage: 'Rage',
      games: 'Games',
      achievements: 'Medals',
      popups: 'Popups',
      challenges: 'Tasks',
      score: 'Patience score',
    },
    save: 'SAVE MY RUN',
    saveLabel: 'Save my run',
    notaryHint: 'Press and hold the notary stamp for one second. Santa insists.',
    notaryKeyHint: 'Hold Space or Enter on the stamp for one second.',
    notaryButton: 'Hold to notarise',
    notarised: 'NOTARISED',
    savedLine: 'Engraved and filed. The board has been informed.',
  },
  medals: {
    title: 'The Medal Case',
    count: (n: number, of: number) => `${n} of ${of} awarded`,
    onLoan: 'on loan',
    locked: 'Not yet awarded',
  },
  ledger: {
    title: 'Workshop Task Ledger',
    sub: 'Tasks set by Tinsel, Q.A. Done means struck through and stamped. Tinsel does not believe in ticks.',
    done: 'DONE',
    count: (n: number, of: number) => `${n} of ${of} done`,
  },
  /** Entry script lines (spec 8.7): the engine speaks them through Tinsel. */
  entry: {
    t1: 'A leaderboard of one. You’re winning and losing.',
  },
} as const;

/**
 * Medal emblem per achievement id (spec 8.7 table). Keys follow the v1 achievement ids, which the engine keeps.
 * Values are the emblem names this room passes to the props <Medal/> (mapped in rooms/records/medals.ts).
 */
export const MEDAL_EMBLEM_BY_ID: Record<string, string> = {
  'first-rage-click': 'dented-button',
  'popup-survivor': 'memo-shield',
  'santas-victim': 'santa-target',
  'pro-clicker': 'manicule',
  'gift-unwrapper': 'nested-boxes',
  'patience-champion': 'laurel',
  'finished-website': 'postcard',
  'chaos-survivor': 'cracked-gauge',
  'present-catcher': 'sack',
  'christmas-saver': 'save-button',
  'advent-addict': 'door-ajar',
  'window-shopper': 'empty-basket',
  'certified-nice': 'certificate',
  'elf-whisperer': 'hat-tip',
  'escape-artist': 'esc-key',
  'wishful-thinker': 'envelope',
};

/** Spec 8.7: the score formula printed on the engraver. */
export function patienceScore(r: { rage: number; games: number; achievements: number; popups: number; challenges: number }): number {
  return Math.max(0, Math.round(r.rage * 2 + r.games * 40 + r.achievements * 30 + r.popups * 5 + r.challenges * 25));
}

/** Scores use Indian digit grouping like the rest of the book's numbers. */
export function formatScore(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}
