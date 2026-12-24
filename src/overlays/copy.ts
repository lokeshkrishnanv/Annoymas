/*
 * Exact copy for the loaders, interstitials and the Proclamation (spec 7.10, 8.10, 8.11, 10.10, 10.12).
 * British spelling, typographic apostrophes, no dashes, no emoji. Uppercase only on signs, stamps, tapes and buttons.
 */

export const PRESS_COPY = {
  room: 'The Press Room',
  imprint: 'North Pole Press · Platen No. 3',
  cancel: (prev: string) => `Cancel and stay on ${prev}`,
  backslide: 'OOPS. WRONG PAGE.',
  printed: 'Printed.',
  stripCancel: 'Cancel',
  stripLabel: 'WORKING...',
  stopwatch: (s: string) => `TIME AT 99%: ${s} S`,
  figure: {
    climb: 'Fig. 1. The press, running.',
    backslide: 'Fig. 1. The press, printing the wrong page.',
    hang: 'Fig. 1. The press, with an elf in it.',
    complete: 'Fig. 1. The press, finished. Allegedly.',
  },
  docket: {
    head: 'Job ticket',
    no: 'No. 0099',
    job: 'Job',
    stock: 'Stock',
    stockValue: 'Ivory, one sheet',
    ink: 'Ink',
    inkValue: 'Cocoa',
    pressman: 'Pressman',
    pressmanValue: 'Tinsel',
    status: 'Status',
    statusValue: {
      climb: 'Running',
      backslide: 'Wrong page',
      hang: 'Jammed (elf inside)',
      complete: 'Printed',
    },
  },
} as const;

export const N02_COPY = {
  formNo: 'Form NP-7',
  agency: 'North Pole Administration',
  dept: 'Emotional Readiness Assessment',
  copyNote: 'File in triplicate',
  question: (dest: string) => `Before you open ${dest}: are you emotionally prepared?`,
  applicant: 'Applicant',
  prepared: 'I am emotionally prepared',
  minute: 'I need a minute',
  elf: 'I am an elf',
  enter: 'Nobody is. Come in.',
  breatheIn: 'Breathe in.',
  breatheOut: 'Breathe out.',
  closeEnough: 'That was 5 seconds. Close enough.',
  office: 'Office use only',
} as const;

export const N03_COPY = {
  fascia: 'Tinsel and Sons',
  fasciaSub: 'Toy Emporium · Est. 1725',
  banner: 'SOLD OUT. EVERYTHING. EVEN THE THINGS WE NEVER HAD.',
  note: 'Wait. We found stock behind Santa.',
  tag: 'Lift the blind',
  closed: 'Closed for stocktaking',
} as const;

export const N04_COPY = {
  plate: 'Now serving',
  door: 'Office of the Chief Executive of Christmas',
  lines: [
    'Now serving: 97. Your number: 98.',
    'Now serving: 98.',
    'Now serving: 99. Wait, that’s not you.',
    'Now serving: YOU.',
  ],
  numbers: ['97', '98', '99', 'YOU'],
  yours: 'Your number',
  enter: 'Enter the office',
} as const;

export const N05_COPY = {
  errata: 'Errata.',
  slip: 'This calendar does not exist yet. It is not December.',
  pencil: 'Oh. It is December.',
  open: 'Open the calendar',
  plate: 'Twelve Doors',
  plateSub: 'not yet printed',
} as const;

export const N06_COPY = {
  board: 'Hall of Records',
  list: 'Guest list',
  name: 'Name?',
  guests: ['Rudolph', 'Mrs. Claus', 'The Tooth Fairy (plus one)', 'Tinsel, Q.A.'],
  stamp: 'NOT ON THE LIST.',
  button: 'I’m with the elf',
  tinsel: 'They’re with me.',
} as const;

export const N07_COPY = {
  formNo: 'Form NP-12',
  agency: 'North Pole Mission Control',
  dept: 'Change of Plan',
  title: 'ABORT MISSION?',
  sub: 'You were heading for the Colophon. Nobody heads for the Colophon.',
  yes: 'Yes, abort',
  no: 'No, read about',
  tapeYes: 'MISSION ABORTED STOP WELCOME TO THE COLOPHON STOP',
  tapeNo: 'EXCELLENT STOP READING IS FESTIVE STOP',
} as const;

export const N08_COPY = {
  letterhead: 'From the Desk of S. Claus',
  salutation: (nick: string) => `Dear ${nick},`,
  body: 'Are you sure you want the Christmas greeting? Once you see it, you can never unsee joy.',
  signoff: 'Warmly,',
  signature: 'S. Claus',
  show: 'Show me the greeting',
  notYet: 'Not yet',
} as const;

export const N09_COPY = {
  number: '404',
  errata: 'Errata.',
  slip: 'Page 404 was printed upside down. The correct page is being reprinted.',
  turn: 'Turn the page',
} as const;

export const N10_COPY = {
  formNo: 'Form R-1',
  agency: 'Department of Sleigh Movements',
  dept: 'Reversal Request',
  question: 'Reverse the sleigh?',
  body: 'Santa never goes backwards. We will not judge. (We will.)',
  yes: 'Yes, go back',
  no: 'No, onward',
} as const;

export const N11_COPY = {
  stolen: 'This page was borrowed by an elf. It will be returned. (It will not.)',
  follow: 'Follow the boot prints',
  detourSign: ['DETOUR:', 'RUDOLPH IS NAPPING', 'ON THIS PAGE.', 'PLEASE TIPTOE.'],
  detourAria: 'Detour: Rudolph is napping on this page. Please tiptoe.',
  tiptoe: 'Tiptoe past',
  sockTitle: 'You found a secret!',
  sockLine: 'It’s a sock.',
  sockButton: 'Take me where I was going',
  sockCaption: 'Exhibit 1: one sock (left). The right one is still missing.',
} as const;

export const PROCLAMATION_COPY = {
  order: 'By order of the North Pole',
  known: 'the visitor known as',
  declared: 'is hereby declared',
  threat: 'A THREAT.',
  signed: 'Signed, S. Claus',
  tinsel1: 'Santa. We have a problem.',
  tinsel2: 'The North Pole has declared you a threat. I’ve never been prouder.',
  letterhead: 'From the Desk of S. Claus',
  letterDear: (nick: string) => `Dear ${nick},`,
  letterBody: 'the elves voted. You get Christmas anyway.',
  letterSignoff: 'Warmly,',
  letterSignature: 'S. Claus',
  accept: 'Accept the pardon',
  keep: 'Keep the title and keep exploring',
  dialog: 'The Proclamation',
} as const;

export const DEFAULT_NICKNAME = 'The Visitor';
