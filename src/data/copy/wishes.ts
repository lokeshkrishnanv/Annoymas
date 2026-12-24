/*
 * Chapter II · The Letters Office (spec 8.2, CRITIC #16, #17, #33, #34, #44).
 * Rendered copy uses typographic apostrophes and quotes. No dashes, no emoji.
 * Owner: room-wishes-office.
 */

export type WishStatus = 'RETURN TO SENDER' | 'INSUFFICIENT CHEER' | 'FORWARDED TO RUDOLPH' | 'UNDER ELF REVIEW';

export interface SeedLetter {
  id: string;
  text: string;
  /** In-world signatories only (spec 12, CRITIC #10 of the brief: no fake testimonials). */
  from: 'Tinsel' | 'Rudolph' | 'Santa' | 'The Popups';
  status: WishStatus;
  paper: 'snow' | 'kraft';
}

export const WISH_MAX = 220;

export const WISHES_COPY = {
  chapter: 'Chapter II · Christmas Wishes',
  pageTitle: 'Christmas Wishes',
  address: { line1: 'To Santa Claus,', line2: 'The North Pole' },
  addressNote: '(he gets 8 billion of these)',
  returnAddress: { line1: 'Chapter II', line2: 'Christmas Wishes', line3: 'The Letters Office, sorting room' },
  postmark: 'NORTH POLE · LETTERS OFFICE · 24 DEC',
  stamp: { country: 'NORTH POLE POST', value: '25' },
  airmail: 'PAR AVION · BY REINDEER',
  intro: 'Write your wish. Keep it short. He reads 8 billion of these.',

  salutation: 'Dear Santa,',
  letterLabel: 'Your wish',
  placeholder: 'I would like...',
  fromLabel: 'From:',
  /** CRITIC #16: optional, prefilled with the nickname. */
  fromPlaceholder: 'a made-up name',
  fromHint: 'Optional. A made-up name is best.',
  counter: (used: number, max: number) => `${used.toLocaleString('en-GB')} of ${max}`,
  counterLie: '2,200 of 220',
  counterLabel: (used: number, max: number) => `${used} of ${max} characters used`,
  emptyLetter: 'Santa needs this.',

  send: 'SEND TO SANTA',
  sendLabel: 'Send to Santa',
  stampLabel: 'Lick the stamp (press and hold)',
  postageHint: 'Postage required. Lick the stamp. (Press and hold.)',
  postageMissing: 'No stamp, no Santa. Press and hold the stamp.',
  tooDry: 'Too dry. Lick harder.',
  licked: 'Licked. Postage paid.',
  tinselLicked: 'Fine. I licked it for you. You’re welcome.',
  holdHint: 'Hold for a second. It is a big stamp.',

  /** WS5 attempt 1 (B09 variant): spat back by the pillar box. */
  spatStamp: { line1: 'RETURN TO SENDER', line2: 'INSUFFICIENT CHEER' },
  spatTinsel: 'The pillar box has standards.',
  /** WS5 attempt 2 fallback when S2 is not available. */
  lawyerForm: {
    formNo: 'FORM L-2',
    agency: 'Letters Office · Legal Department',
    question: 'Is this wish nice-list appropriate? Santa’s lawyers would like to know.',
    yes: 'ABSOLUTELY',
    no: 'LET ME EDIT IT',
  },
  /** L05: the pneumatic tube (spec 10.12). */
  loader: {
    title: 'Delivering to the North Pole',
    climbLines: ['Licking the stamp...', 'Finding a chimney...', 'Folding the corners...'],
    hangLines: ['Letter stuck in the tube.', 'Tinsel is blowing into the tube.', 'Santa is pulling. Gently.'],
    resultLine: 'Delivered.',
    cancel: 'Cancel',
    cancelLabel: 'Cancel sending. Your letter stays on the desk.',
    stopwatch: (s: string) => `TIME AT 99%: ${s} S`,
    tubePlate: 'NORTH POLE PNEUMATIC · TUBE 7',
  },
  deliveredTape: 'DELIVERED STOP SANTA LEFT YOU ON READ STOP',
  delivered: 'Delivered. Santa will read it between now and never.',
  freshSheet: 'A fresh sheet. Same Santa.',
  /** P07 after a delivery. */
  afterLetter: {
    body: 'Before you go: rate your wish-sending experience.',
    actions: ['5 STARS', 'ALSO 5 STARS'],
  },

  /** WS2 (V11 variant) on the first textarea focus. */
  feelingsWarning: 'WARNING: Feelings detected in a text field.',
  /** WS3 margin proofreading. The input value is never changed. */
  marginNote: 'sp? (line 1)',
  undoElf: 'undo the elf',
  undoElfLabel: 'undo the elf (erase Tinsel’s margin note)',

  /** Clothesline (spec 8.2). */
  clotheslineLabel: 'Examples from the sorting bin',
  clotheslineCaption: 'Pegged out to dry. Opened by nobody.',
  yourStatus: 'UNDER ELF REVIEW' as WishStatus,
  you: 'You',

  /** WS6 Wishing Machine. */
  machine: {
    name: 'WISHING MACHINE',
    maker: 'Tinsel & Sons · Patent pending since 1725',
    pull: 'PULL THE LEVER',
    pullLabel: 'Pull the lever',
    leverOff: 'It does that.',
    ticketHead: 'ONE WISH',
    ticketNo: (n: number) => `No. ${String(n).padStart(4, '0')}`,
    ticketFoot: 'Not valid for ponies.',
    typo: 'Sorry. Elf typo.',
    use: 'USE THIS WISH',
    useLabel: 'Use this wish in your letter',
    copy: 'COPY',
    copyLabel: 'Copy this wish',
    copied: 'Copied.',
    copyFailed: 'The clipboard is frozen. Select it by hand.',
    noRoom: 'No room on the page. Make room first.',
    used: 'Added to your letter.',
    slot: 'TICKETS',
  },
  /** Wishes the machine prints (kind, in-world, short). */
  machineWishes: [
    'A warm kitchen, a full tin of biscuits and nowhere to be.',
    'Snow on the morning of the 25th. Just enough to be smug about.',
    'One whole evening without a single notification.',
    'Socks that match. Both of them. On purpose.',
    'A long walk, a short queue and a hot chocolate at the end.',
    'Everyone I love home safely, and on time.',
    'A board game where nobody flips the board.',
    'A good book and the patience to finish it.',
    'Peace, quiet and one (1) mince pie.',
    'A houseplant that survives January.',
    'A letter from someone I miss.',
    'The last roast potato. Fairly won.',
  ],
  /** 30% of pulls print an absurd wish for 1.2 s, then auto-correct (spec 8.2 WS6). */
  machineAbsurd: [
    { absurd: 'May your WiFi be weak and your relatives many.', fixed: 'May your WiFi be strong and your relatives kind.' },
    { absurd: 'A sleigh full of unpaid parking tickets.', fixed: 'A sleigh full of presents, legally parked.' },
    { absurd: 'Coal. Lots of coal. Artisanal coal.', fixed: 'Cocoa. Lots of cocoa. Artisanal cocoa.' },
    { absurd: 'A jumper that itches in seven new places.', fixed: 'A jumper that is cosy in all the right places.' },
    { absurd: 'Endless popups and a broken X button.', fixed: 'Endless cookies and a working oven.' },
  ],

  /** Entry script lines (spec 8.2; CRITIC #44: 2 or 3 variants, rotated by the engine). */
  entryTinsel: [
    'Make a wish. I’ll forward it to the spam folder.',
    'Letters Office. I’m the sorting. You’re the letter.',
    'Back again? Santa hasn’t read the last one either.',
  ],
} as const;

/** Seed letters on the clothesline: signed only by in-world characters (spec 8.2). */
export const SEED_LETTERS: SeedLetter[] = [
  { id: 'seed-tinsel', from: 'Tinsel', text: 'More visitors to annoy. Thank you for your service.', status: 'UNDER ELF REVIEW', paper: 'kraft' },
  { id: 'seed-rudolph', from: 'Rudolph', text: 'Stable WiFi in the stable. And respect.', status: 'FORWARDED TO RUDOLPH', paper: 'snow' },
  { id: 'seed-santa', from: 'Santa', text: 'A quiet Christmas Eve. Ha. Ha.', status: 'RETURN TO SENDER', paper: 'snow' },
  { id: 'seed-popups', from: 'The Popups', text: 'To be seen.', status: 'INSUFFICIENT CHEER', paper: 'kraft' },
];

/** First 60 characters for an envelope snippet, cut at a word where possible. */
export function wishSnippet(text: string, max = 60): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[,.;:!?]+$/, '')}...`;
}
