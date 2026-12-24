/*
 * Copy for Chapter III, Tinsel's Penny Arcade (spec 8.3). Owner: room-arcade.
 * British spelling, no dashes, no emoji, typographic apostrophes. Uppercase only on signage, tickets and slips.
 */
import type { GameId } from '../../games/types';

export interface MarqueeCorrection {
  /** Word struck through in red pencil. */
  strike?: string;
  /** Word after which a caret inserts the new text. */
  insertAfter?: string;
  /** What Tinsel writes above it. */
  write: string;
}

export interface CabinetCopy {
  id: GameId;
  /** Full name, used by the play-view marquee and accessible names. */
  title: string;
  /** Painted lines on the room cabinet's name board, top to bottom. The first line is the small one. */
  board: [string, ...string[]];
  /** Tinsel's 2 s name swap (spec 8.3 Name swaps), drawn as a proof correction on the name board. */
  swap: MarqueeCorrection;
  /** The swapped name as a plain string (for announcements and tests). */
  swappedTitle: string;
  /** Accessible name of the coin slot. */
  coinLabel: string;
  /** Short subtitle printed on the room cabinet's apron. */
  apron: string;
}

export const ARCADE_CABINETS: Record<GameId, CabinetCopy> = {
  chimney: {
    id: 'chimney',
    title: 'THE CHIMNEY DROP',
    board: ['The', 'CHIMNEY', 'DROP'],
    swap: { strike: 'DROP', write: 'FLOP' },
    swappedTitle: 'THE CHIMNEY FLOP',
    coinLabel: 'Insert one cookie: play The Chimney Drop',
    apron: 'Catch the Christmas present',
  },
  switchboard: {
    id: 'switchboard',
    title: 'THE SWITCHBOARD OF DOOM',
    board: ['The Switchboard of', 'DOOM'],
    swap: { insertAfter: 'DOOM', write: 'IER' },
    swappedTitle: 'THE SWITCHBOARD OF DOOMIER',
    coinLabel: 'Insert one cookie: play The Switchboard of Doom',
    apron: 'Click the right Christmas button',
  },
  vise: {
    id: 'vise',
    title: 'THE WRAPPING VISE',
    board: ['The', 'WRAPPING VISE'],
    swap: { strike: 'VISE', write: 'VICE' },
    swappedTitle: 'THE WRAPPING VICE',
    coinLabel: 'Insert one cookie: play The Wrapping Vise',
    apron: 'Unwrap the gift',
  },
};

export const ARCADE_ORDER: GameId[] = ['chimney', 'switchboard', 'vise'];

export const ARCADE_COPY = {
  chapter: 'Chapter III · Games',
  roomLabel: 'Tinsel’s Penny Arcade, in the boiler room',
  marquee: { small: 'TINSEL’S', big: 'PENNY ARCADE', label: 'Tinsel’s Penny Arcade' },
  plaque: 'All machines are fair. Mostly.',
  tinSign: ['NO REFUNDS.', 'NO CRYING.', 'ONE COOKIE PER PLAY.'],
  poster: {
    head: ['THE MACHINES', 'ARE NOT', 'RIGGED.'],
    by: 'By order of the Management',
    initial: 'T.',
  },
  /** Hovered marquee bulbs spell this for 1 s (spec 8.3). One letter per bulb; '' leaves a bulb dark. */
  outOfOrder: { top: ['O', 'U', 'T', '', 'O', 'F'], bottom: ['O', 'R', 'D', 'E', 'R', '.'], label: 'Out of order.' },
  coin: {
    slip: 'INSERT ONE COOKIE',
    plate: '1 COOKIE',
    returnPlate: 'COIN RETURN',
    rejectHead: 'COIN RETURN.',
    rejectLine: 'That was a chocolate coin.',
  },
  highScores: {
    heading: 'HIGH SCORES',
    sub: 'This machine, this device',
    empty: 'NO SCORES YET. BE THE FIRST TO LOSE.',
    tinselName: 'TINSEL',
    tinselNote: '(not a real player)',
    tinselScore: 999999,
    tooltip: 'Rigged? Never.',
  },
  frame: {
    rule: 'TYPED CARDS TELL THE TRUTH. HANDWRITTEN NOTES ARE TINSEL.',
    stepAway: 'Step away from the machine',
    stepAwayShort: 'Step away',
    ticketSlot: 'PRIZE TICKETS',
    otherMachines: 'Other machines',
    typedPrefix: 'Typed instruction:',
    notePrefix: 'Handwritten note from Tinsel:',
  },
  /** Necessary confirm, never trolled (spec 8.3 Play mode). */
  switchConfirm: {
    title: 'FORM NP-3',
    question: 'Abandon your game? Quitters get coal.',
    yes: 'SWITCH ANYWAY',
    no: 'KEEP PLAYING',
  },
  /** L13 "Inserting cookie" (critic #32): inline, inside the cabinet window, after the coin is accepted. */
  insertLoader: {
    id: 'L13',
    title: 'INSERTING COOKIE...',
    climbLines: ['Inserting cookie...', 'Checking it is not a biscuit...', 'Weighing the crumbs...'],
    hangLines: [
      'The cookie is stuck in the slot.',
      'Tinsel is retrieving the cookie.',
      'Tinsel is eating the cookie.',
      '99% is technically an A.',
      'Asking the machine nicely.',
    ],
    result: 'Cookie accepted. Mostly.',
    cancel: 'Cancel',
    stopwatch: 'TIME AT 99%',
  },
  /** Entry script lines (spec 8.3 Arcade annoyances); the engine runs the timing. */
  entryScript: {
    tape: 'READY PLAYER ANNOYED STOP',
    tinsel: 'Games! Finally, a place to fail recreationally.',
  },
} as const;
