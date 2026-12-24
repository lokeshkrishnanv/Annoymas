/*
 * Epilogue · The Postcard (spec 8.9, critic #20, #26, #33, #44, #45).
 * {nickname} is always rendered in its own Franklin or Pinyon span by the view, never inside Fell.
 */

export const FINALE_COPY = {
  chapter: 'Epilogue · The Postcard',
  title: 'You made it.',
  subtitle: 'You survived the worst Christmas website ever.',
  front: {
    greetings: 'Greetings from the',
    letters: 'NORTH POLE',
    lettersTop: 'NORTH',
    lettersBottom: 'POLE',
    script: 'Merry Christmas',
    caption: 'Picture postcard. Printed at the North Pole Press, coloured by hand, posted by reindeer.',
  },
  claim: {
    label: 'Claim your Christmas blessing',
    visible: 'CLAIM YOUR CHRISTMAS BLESSING',
    jealous: 'PLEASE',
    note: 'This one works first time. Mostly.',
  },
  loader: {
    title: 'Preparing your Christmas greeting',
    climb: ['Choosing the nicest font...', 'Warming the card...'],
    hang: ['99%. We’re making it perfect.', '99%. Last time we rushed it. Never again.'],
    done: 'Printed. Turning the card over.',
    cancel: 'Cancel',
    stopwatch: (s: string) => `TIME AT 99%: ${s} S`,
  },
  back: {
    salutation: 'Dear',
    message: [
      'May your Christmas be filled with happiness, laughter, wonderful memories and absolutely zero popups.',
      'Thank you for surviving our little Christmas experiment.',
      'Merry Christmas!',
    ],
    signature: 'Santa',
    cosign: 'and Tinsel (sorry)',
    addressTo: 'To:',
    address: ['The Survivor of Merry Chaos', 'Somewhere Festive'],
    stampValue: '1 SLEIGH',
    stampCountry: 'NORTH POLE',
    stampName: 'Rudolph',
    postmarkTown: 'NORTH POLE',
    postmarkAfterChristmas: 'CHRISTMAS',
    ps: (popups: number, peak: number, won: number, of: number) =>
      `P.S. You survived ${popups} ${popups === 1 ? 'popup' : 'popups'}. Rage peaked at ${peak}%. ${won} of ${of} games won.`,
  },
  reward: {
    flip: 'Flip the postcard',
    stage: 'BACK TO THE STAGE',
    stageLabel: 'Back to the stage',
    startOver: 'START OVER',
    startOverLabel: 'Start over (Reset Chaos)',
  },
  /** Entry script and Reward Zone lines (spec 8.9, critic #33); the engine speaks them through Tinsel. */
  entry: {
    t1: 'The finale. Be nice to it. I worked hard on it.',
    wave: 'You know... you’re alright, human.',
    revealed: 'That is snow in my eye. Indoor snow. Merry Christmas, human.',
  },
} as const;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/**
 * Postmark date line (spec 8.9): "24 DEC 2026" style, and "CHRISTMAS" from 26 December to the end of the year.
 */
export function postmarkDate(d: Date): string {
  if (d.getMonth() === 11 && d.getDate() >= 26) return FINALE_COPY.back.postmarkAfterChristmas;
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
