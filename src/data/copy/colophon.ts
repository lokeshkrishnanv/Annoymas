/*
 * § The Colophon (spec 8.8, 11.2 to 11.4, critic #2 shortcuts).
 * The storage and rules texts are the exact copy of spec 11.2 and 11.4. If src/data/copy/privacy.ts
 * (engine-owned) exports them, the view prefers those; these are the same words, kept here so the room
 * renders on its own.
 */

export const COLOPHON_COPY = {
  title: 'Colophon',
  folio: 'The last page of the book',
  about: {
    heading: 'About this book',
    body: 'Merry Chaos is a deliberately annoying Christmas storybook made for the Hack Club VIT Chennai Rage Click Challenge. It was printed with great care and proofread with none.',
  },
  hours: {
    heading: 'How the hours were spent',
    note: 'From the printer’s ledger. One stroke per hour, counted by hand.',
    rows: [
      { id: 'arguing', label: 'Arguing with the elf', n: 27 },
      { id: 'popups', label: 'Writing popup messages', n: 22 },
      { id: 'buttons', label: 'Teaching buttons to run away', n: 19 },
      { id: 'santa', label: 'Explaining the elf to Santa', n: 18 },
      { id: 'meter', label: 'Making the Rage Meter glow', n: 13 },
      { id: 'nice', label: 'Making it look nice', n: 1 },
    ],
    /** The extra-strokes state: Tinsel pads the last row, then erases it (spec 8.8 entry script +3 s). */
    padded: 10,
    paddedNote: 'fixed it',
  },
  instructions: {
    heading: 'Instructions for the reader',
    items: [
      'Escape closes the top popup. Always.',
      'RESET CHAOS (the red button on the gauge plaque) clears the Rage Meter, the popups and the cooldowns.',
      'MUTE is the brass lever beside it.',
      'The chaos level lives in the Control Cabinet: Mild, Medium or Maximum. Even Maximum obeys the limits: at most 3 popups on screen, at most 5 in a row, then a few quiet seconds.',
      'Less motion: Control Cabinet, Motion, Reduced. Your system setting is respected too.',
      'Every button eventually works. Every page is reachable. Every game ends. The Epilogue is always listed in the Contents.',
      /* Critic #2: modifier shortcuts for the dock, listed here. */
      'Keyboard shortcuts: Alt+Shift+R presses RESET CHAOS and Alt+Shift+M presses MUTE, wherever you are.',
    ],
  },
  storage: {
    heading: 'A note on storage',
  },
  rules: {
    heading: 'Rules of the Workshop',
  },
  setIn: {
    heading: 'Set in',
    lines: [
      { face: 'fell', text: 'Display: IM Fell French Canon' },
      { face: 'fell-sc', text: 'Small capitals: IM Fell French Canon SC' },
      { face: 'wood', text: 'Wood type: Ultra' },
      { face: 'sans', text: 'Text: Libre Franklin' },
      { face: 'typed', text: 'Typewriter: Special Elite' },
      { face: 'hand', text: 'Handwriting: Shantell Sans' },
      { face: 'script', text: 'Santa’s pen: Pinyon Script' },
    ],
  },
  printedWith: {
    heading: 'Printed with',
    items: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Anime.js', 'Web Audio'],
    note: 'Every picture in this book was drawn by hand in code.',
  },
  proofreader: {
    heading: 'Meet the proofreader',
    sheetTitle: 'Model sheet: Tinsel, Q.A. Not to scale.',
    faces: [
      { mood: 'welcome', caption: 'Welcome. Rarely sincere.' },
      { mood: 'smug', caption: 'Smug. His resting face.' },
      { mood: 'shock', caption: 'Shock. You clicked it.' },
      { mood: 'judge', caption: 'Judging. Always.' },
    ],
    bio: 'Tinsel has proofread every page of this book for three hundred years and caused every error in it. He is very proud of both.',
  },
  skip: {
    label: 'Skip to the Epilogue',
    visible: 'SKIP TO THE EPILOGUE',
  },
  rule: {
    label: 'Reading progress',
    /** Spec 8.8 AB2. */
    hang: '99%. The last 1% is the privacy notice.',
    done: '100%. You read the whole thing.',
    oops: 'Oops. Read that bit again.',
  },
  proofMarks: {
    sp: 'sp?',
    scribble: 'reading the colophon? nerd.',
  },
  /** Entry script lines (spec 8.8); the engine speaks them through Tinsel. */
  entry: {
    t1: 'Reading the About page? Respect.',
    privacy: 'This part is serious. I’ll be quiet. Mostly.',
  },
  endMark: 'Here ends the book. The Epilogue is on the doormat.',
} as const;

/** Spec 11.2, exact copy. */
export const STORAGE_NOTE = {
  intro: 'This book keeps a few notes in your browser so it can remember you:',
  list: [
    'your nickname',
    'your scores, achievements and challenges',
    'runs saved on this device',
    'your wishes, cart and opened Advent doors',
    'your Rage Meter progress',
    'your settings (chaos level, sound, music, motion)',
  ],
  paragraphs: [
    'They are stored in local storage under keys that start with merrychaos:. Troll budgets for the current visit sit in session storage and vanish when you close the tab.',
    'Nothing is sent to a server. There are no accounts, no analytics, no advertising and no tracking. The only outside request is to Google Fonts for the typefaces, which sees your IP address like any web request.',
    'Please use a made-up nickname, not your real name or contact details.',
    'To erase everything, open the Control Cabinet and choose Burn the Records, or clear this site’s data in your browser settings.',
  ],
} as const;

/** Spec 11.4, exact copy. */
export const WORKSHOP_RULES = [
  'Merry Chaos is a parody made for the Hack Club VIT Chennai Rage Click Challenge. The errors, warnings, permission requests, shop, payments, certificates and Santa’s verdicts are fake and harmless.',
  'No money changes hands. Prices are imaginary and so is the checkout.',
  'Keep nicknames and wishes kind and suitable for everyone. They stay on your device, but screenshots travel.',
  'You are in charge of the chaos: lower the level, mute, or press RESET CHAOS at any time. Take breaks.',
  'Shakes last under half a second, nothing flashes more than three times a second, and reduced motion is respected.',
  'Everything you see was drawn by hand in code. Fonts are from Google Fonts. Not affiliated with Santa Claus, the North Pole or any reindeer.',
] as const;

export const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'] as const;
