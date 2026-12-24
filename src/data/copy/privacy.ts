/*
 * Privacy notice and terms (spec 11.1 to 11.5, exact copy, with typographic apostrophes).
 * CRITIC amendments: 16 (made-up names in the storage list) and 2 (keyboard shortcuts, reader instruction vii).
 * Owner: engine. These blocks are a no-troll zone wherever they render.
 */

/** 11.1 Cookie tin fine print (P14, first visit). */
export const COOKIE_FINE_PRINT = {
  text:
    'No tracking cookies. Your nickname, scores, achievements, wishes, cart and settings stay in this browser’s local storage. ' +
    'Troll budgets live in session storage until you close the tab. Fonts load from Google Fonts, which sees your IP address like any web request. ' +
    'Nothing else leaves your device.',
  link: 'A note on storage',
} as const;

/** 11.2 A note on storage (Colophon block id="storage", the privacy sheet). */
export const STORAGE_NOTE = {
  title: 'A note on storage',
  intro: 'This book keeps a few notes in your browser so it can remember you:',
  items: [
    'your nickname',
    'your scores, achievements and challenges',
    'runs saved on this device',
    'your wishes, cart and opened Advent doors',
    'your Rage Meter progress',
    'your settings (chaos level, sound, music, motion)',
    'the made-up names on your certificate and your letters',
  ],
  paragraphs: [
    'They are stored in local storage under keys that start with merrychaos:. Troll budgets for the current visit sit in session storage and vanish when you close the tab.',
    'Nothing is sent to a server. There are no accounts, no analytics, no advertising and no tracking. The only outside request is to Google Fonts for the typefaces, which sees your IP address like any web request.',
    'Please use a made-up nickname, not your real name or contact details.',
    'To erase everything, open the Control Cabinet and choose Burn the Records, or clear this site’s data in your browser settings.',
  ],
} as const;

/** 11.3 Instructions for the reader (Colophon). */
export const READER_INSTRUCTIONS = {
  title: 'Instructions for the reader',
  items: [
    { numeral: 'i.', text: 'Escape closes the top popup. Always.' },
    { numeral: 'ii.', text: 'RESET CHAOS (the red button on the gauge plaque) clears the Rage Meter, the popups and the cooldowns.' },
    { numeral: 'iii.', text: 'MUTE is the brass lever beside it.' },
    {
      numeral: 'iv.',
      text: 'The chaos level lives in the Control Cabinet: Mild, Medium or Maximum. Even Maximum obeys the limits: at most 3 popups on screen, at most 5 in a row, then a few quiet seconds.',
    },
    { numeral: 'v.', text: 'Less motion: Control Cabinet, Motion, Reduced. Your system setting is respected too.' },
    { numeral: 'vi.', text: 'Every button eventually works. Every page is reachable. Every game ends. The Epilogue is always listed in the Contents.' },
    { numeral: 'vii.', text: 'Shortcuts: Alt+Shift+R resets the chaos, Alt+Shift+M mutes the sound.' },
  ],
} as const;

/** 11.4 Rules of the Workshop (terms and appropriate use; Colophon block id="rules"). */
export const WORKSHOP_RULES = {
  title: 'Rules of the Workshop',
  items: [
    {
      numeral: 'i.',
      text: 'Merry Chaos is a parody made for the Hack Club VIT Chennai Rage Click Challenge. The errors, warnings, permission requests, shop, payments, certificates and Santa’s verdicts are fake and harmless.',
    },
    { numeral: 'ii.', text: 'No money changes hands. Prices are imaginary and so is the checkout.' },
    { numeral: 'iii.', text: 'Keep nicknames and wishes kind and suitable for everyone. They stay on your device, but screenshots travel.' },
    { numeral: 'iv.', text: 'You are in charge of the chaos: lower the level, mute, or press RESET CHAOS at any time. Take breaks.' },
    { numeral: 'v.', text: 'Shakes last under half a second, nothing flashes more than three times a second, and reduced motion is respected.' },
    {
      numeral: 'vi.',
      text: 'Everything you see was drawn by hand in code. Fonts are from Google Fonts. Not affiliated with Santa Claus, the North Pole or any reindeer.',
    },
  ],
} as const;

/** 11.5 Control Cabinet note (2 lines). */
export const CABINET_NOTE = {
  text: 'Your scores, nickname and settings live only in this browser. Nothing is sent anywhere.',
  links: ['A note on storage', 'Rules of the Workshop'],
} as const;

/** Necessary confirm for Burn the Records (honest, no jokes). */
export const BURN_CONFIRM = {
  question: 'Erase everything this book has stored in your browser? This cannot be undone.',
  yes: 'BURN THE RECORDS',
  no: 'KEEP THEM',
} as const;

/** Necessary confirm for clearing the leaderboard (honest, no jokes). */
export const CLEAR_BOARD_CONFIRM = {
  question: 'Delete every saved run on this device? This cannot be undone.',
  yes: 'CLEAR THE BOARD',
  no: 'KEEP IT',
} as const;
