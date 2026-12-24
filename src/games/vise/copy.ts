import type { GameConfirmSpec, GameProgressPlan } from '../types';

/*
 * Copy for the Wrapping Vise (spec 8.3 Cabinet 3, 10.12 L07, 12).
 * British spelling, no dashes, typographic apostrophes. Uppercase only on tickets, tags, plates and keys.
 */

export const VISE_COPY = {
  name: 'The Wrapping Vise',
  marquee: 'WRAPPING VISE',
  maker: 'Tinsel & Sons · Pat. Pending',

  /** Start card inside the window. */
  startTitle: 'One gift. Probably.',
  startBody: 'Inspect it, untie it, open the lid. There are three gifts, never more. You have seventy five seconds.',
  startKey: 'PULL THE LEVER',
  startSlip: 'START THE VISE',
  reducedNote: 'Reduced motion: shakes and flashes are off.',

  /** The typed card in the brass holder: the truth. */
  card: {
    heading: 'HOW TO UNWRAP',
    lines: [
      '1. INSPECT: POKE THE BOX THREE TIMES.',
      '2. UNTIE: THREE GOES AT THE BOW, THE TAPE OR THE TWINE.',
      '3. OPEN THE LID.',
      'THREE GIFTS. NEVER MORE. 75 SECONDS.',
    ],
    plate: 'WRONG PART: MINUS FIVE POINTS',
    rule: 'TYPED CARDS TELL THE TRUTH. HANDWRITTEN NOTES ARE TINSEL.',
    /** Tinsel's sticky note: a fake instruction. */
    note: 'pro tip: lids open faster if you glare at them',
  },

  /** What the status slip says at the start of each step, per gift. */
  stepHelp: {
    inspect: ['Inspect the gift. Poke the box.', 'Inspect this one too. Poke it.', 'Last box. Poke it. Gently.'],
    untie: ['Untie it. Tug the bow.', 'Peel the three tape strips.', 'Pull the twine ends. The tagged one first.'],
    lid: ['Open the lid.', 'Open the lid.', 'Open the final lid.'],
  },

  /** Inspect reactions, three per gift. */
  inspect: [
    ['It’s heavy.', 'Something rattled.', 'Okay. It’s definitely a gift.'],
    ['Lighter. Suspicious.', 'It ticked. Probably fine.', 'Yes. Another gift.'],
    ['Smaller. Smugger.', 'It hummed a carol at you.', 'It’s ready. Are you?'],
  ],

  tug: ['The ribbon resists.', 'Tug harder. Festively.', 'The bow gives up.'],
  peel: ['One strip off.', 'Two strips off.', 'The tape surrenders.'],
  twine: ['One knot undone.', 'Two knots. Keep going.', 'The twine falls away.'],

  retieRibbon: 'The ribbon re-tied itself. Start tugging again.',
  retieTape: 'The tape stuck itself back on. Start peeling again.',
  snapBack: 'Measured wrong. Again.',

  /** Wrong part clicked, by the step that was wanted. */
  wrong: {
    inspect: 'Poke the box first. The box.',
    untie: ['The bow. The shiny bit.', 'The tape. The strips of tape.', 'The other end. The one with the tag.'],
    lid: 'The lid. It’s on top.',
  },
  busy: 'Hold on. The vise is busy.',

  formAnswerThink: 'Take your time. The timer won’t.',
  formSkip: 'No paperwork this time. Lucky you.',
  fakeTada: 'TA-DA!',
  fakeSlam: 'Fake opening. Just testing the hinges.',
  permissionStamp: 'PERMISSION GRANTED',
  lidOff: 'The lid is off.',

  /** The Shantell tag tied to the jar knob after the reveal. */
  cookieTag: 'It’s a cookie. I ate half. Merry Christmas.',
  wonLine: 'You found the cookie. Most of it.',
  lostLine: 'The gift got bored and rewrapped itself.',

  ticket: {
    heading: 'WRAPPING VISE',
    sub: 'OFFICIAL UNWRAPPING REPORT',
    winVerdict: 'WRAPPING VISE · LAYERS 3/3 · CONTENTS: ONE (1) COOKIE, HALF EATEN',
    lossVerdict: 'THE GIFT REMAINS WRAPPED. TINSEL IS UNSURPRISED.',
    tryAgain: 'TRY AGAIN',
    playAgain: 'INSERT ANOTHER COOKIE',
  },

  restart: 'RESTART',
  exit: 'Step away from the machine',
} as const;

/**
 * Judge lines, one per completed step (spec: per step), plus the specials. Index = completed steps - 1.
 * The four spec lines are kept word for word.
 */
export const JUDGE_LINES: readonly string[] = [
  'Unwrapping speed: glacial. Festive, but glacial.',
  '22%. The ribbon has filed a complaint.',
  '33%. I was at 100% by your age.',
  'You poke like a professional. A slow one.',
  '56%. Tape: removed. Dignity: pending.',
  '67%. Two thirds. Like my last mince pie.',
  '78%. I’ve seen glaciers unwrap faster.',
  '89%. The twine never stood a chance. Eventually.',
  'Fine. 100%. Don’t tell anyone.',
];

export const JUDGE_SPECIAL = {
  anotherBox: 'Oh good, another box.',
  retie: 'Ribbon: 1. You: 0.',
  start: 'I’ll be judging. Harshly.',
  won: 'It was a cookie. I ate half. You’re welcome.',
  lost: 'I am unsurprised.',
} as const;

/** Gift 1 lid form (spec copy). LET ME THINK just closes. */
export const FORM_LID_1: GameConfirmSpec = {
  title: 'FORM NP-9',
  question: 'Open the lid? This action is irreversible. (It is not.)',
  yes: 'OPEN IT',
  no: 'LET ME THINK',
};

/** Gift 3 lid: the judge’s stamp form. Both answers open it. */
export const FORM_LID_3: GameConfirmSpec = {
  title: 'PERMISSION TO OPEN',
  question: 'Final lid. Are you emotionally prepared for what’s inside?',
  yes: 'I AM PREPARED',
  no: 'I AM NOT, BUT OPEN IT',
};

/** L07, the reveal loader (spec 10.12). The engine owns the timeline; the vise draws it. */
export const L07_PLAN: GameProgressPlan = {
  id: 'L07',
  title: 'Revealing your gift',
  climbLines: ['Removing tissue paper...', 'More tissue paper...'],
  hangLines: [
    'Tissue paper. All the way down.',
    'Paper jam. Tinsel is looking into it.',
    '99% is technically an A.',
    'Tinsel is inside the box now.',
    'The last 1% is the hardest. Ask anyone.',
    'Still 99%. I’m personally invested now.',
  ],
  result: 'It’s a cookie.',
};

export const RAGE_REASONS = {
  retie: 'The ribbon re-tied itself',
  snapBack: 'The tape measure snapped back',
  form: 'Paperwork for a lid',
} as const;
