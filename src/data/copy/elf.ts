import type { PageId } from '../chapters';

/*
 * Tinsel's lines (spec 10.13, 8.x entry scripts, CRITIC 29, 33 and 44). Owner: engine.
 * Voice: dry, deadpan, theatrical, under 90 characters, sentence case, never insults real traits.
 */

export type ElfMoodId =
  | 'welcome'
  | 'wave'
  | 'smug'
  | 'wink'
  | 'point'
  | 'snicker'
  | 'gleeful'
  | 'judge'
  | 'shock'
  | 'celebrate'
  | 'sulk'
  | 'disappointed'
  | 'asleep'
  | 'bored'
  | 'panic'
  | 'writing'
  | 'dance';

export interface RageBandLines {
  /** Rage band, inclusive. */
  readonly min: number;
  readonly max: number;
  /** Forced once on entering the band. */
  readonly transition: string;
  /** Feeds unforced lines (E01 heckles). */
  readonly pool: readonly string[];
  /** Default faces for this band (spec 5.3 rage defaults). */
  readonly moods: readonly ElfMoodId[];
}

export const WELCOME_LINE = 'Welcome! Have a wonderful Christmas!';

export const RAGE_BANDS: readonly RageBandLines[] = [
  {
    min: 0,
    max: 20,
    transition: WELCOME_LINE,
    pool: [
      'Hi! I’m Tinsel. I’ll be ruining your experience. Guiding. I meant guiding.',
      'Make yourself at home. Don’t touch anything.',
      'Everything here works. Eventually.',
    ],
    moods: ['welcome', 'wave'],
  },
  {
    min: 21,
    max: 40,
    transition: 'Slightly Irritated Elf. Welcome to my world.',
    pool: ['Oh, you actually clicked that?', 'You found the buttons. The buttons found you.', 'Bold click. Pointless, but bold.'],
    moods: ['smug', 'judge'],
  },
  {
    min: 41,
    max: 60,
    transition: 'You’re still clicking? Interesting.',
    pool: ['Santa’s patience is running out. So is mine.', 'I’ve started a file on you. It’s a nice file.', 'I rearranged the navigation. You’re welcome.'],
    moods: ['judge', 'gleeful'],
  },
  {
    min: 61,
    max: 80,
    transition: 'I’ve seen people give up faster than this.',
    pool: ['Professional Rage Clicker. Put it on your CV.', 'Your mouse has filed a complaint.', 'Ha. Again.'],
    moods: ['snicker', 'gleeful'],
  },
  {
    min: 81,
    max: 99,
    transition: 'One more tantrum and Santa gets involved.',
    pool: ['Christmas Chaos Survivor. So close to greatness.', 'The boiler is making a noise. That’s you.', 'You’re so close to something. I won’t say what.'],
    moods: ['shock', 'snicker'],
  },
  {
    min: 100,
    max: 100,
    transition: 'Santa. We have a problem.',
    pool: ['The North Pole has declared you a threat. I’ve never been prouder.'],
    moods: ['panic'],
  },
];

/** The Proclamation (8.10): rope drop in panic with the telephone, then +2 s. */
export const PROCLAMATION_LINES = ['Santa. We have a problem.', 'The North Pole has declared you a threat. I’ve never been prouder.'] as const;

/** A second 100 after RESET shows the AGAIN? stamp instead of the Proclamation (CRITIC A5). */
export const RAGE_AGAIN_LINE = 'Again? The North Pole is running out of paper.';

export const REACTIONS = {
  rageClick: ['Whoa. Rage click detected. Breathe.', 'Click click click. Santa heard all of that.'],
  threeCloses: 'You close popups like it’s a sport.',
  firstEscape: 'The Escape key. Classic. Clever human.',
  hoverLong: 'Commit, or don’t.',
  fastScroll: 'Slow down. The page has feelings.',
  idle: 'Are you still there? Blink twice.',
  cabinet: 'Looking for the off switch? Cute.',
  chaosMild: 'Mild chaos? Coward. Respectfully.',
  chaosMedium: 'Medium chaos. The way the elves intended.',
  chaosMax: 'Maximum chaos. Oh, this is going to be fun.',
  mute: 'Muted? I can still see you.',
  unmute: 'Welcome back to the jingles.',
  /** CRITIC 33: no "not X, it's Y", sentence case. */
  gameWon: ['You did it. That is snow in my eye. Indoor snow.', 'Hmph. Beginner’s luck. Probably.'],
  gameLost: ['The elves are disappointed.', 'I’ve seen snowmen with better reflexes.'],
  gameStart: ['Good luck. You’ll need it.', 'Begin. I’ll be over here. Judging.', 'Oh, this is my favourite part.'],
  bubbleClosed: ['Rude.', 'You keep doing that.', 'I’m putting you on a list. A normal list.'],
  cooldown: 'I’ll be quiet now. (I won’t.)',
  privacy: 'This part is serious. I’ll be quiet. Mostly.',
  greeting: 'That is snow in my eye. Indoor snow. Merry Christmas, human.',
  rewardWave: 'You know... you’re alright, human.',
  tree: 'The tree has feelings.',
  permissionAllow: 'Allowed. Not that it does anything.',
  permissionBlock: 'Blocked. It was allowed anyway.',
  heroFixed: 'Fixed it.',
  heroLooking: 'Looking for this?',
  openingNice: 'That was the nice version. It won’t last.',
  reset: 'Chaos reset. Fresh start. Same elf.',
  resetAgain: 'It’s already reset. It’s as reset as it gets.',
  navBudgetGone: 'I’ve run out of ways to stop you navigating. For now.',
  backNowhere: 'There is no back. Only onward. And Christmas.',
  pressRunning: 'The press is running. Cancel to leave.',
  breakupAfter: 'That popup will never love again.',
  callingCardRude: 'Rude. It was building to something.',
  n02Welcome: 'Nobody is. Come in.',
  n06Vouch: 'They’re with me.',
} as const;

/** Per-session poke ladder (10.13). From the 8th poke on, lines come from POKE_POOL. */
export const POKE_LADDER: readonly { line: string; mood: ElfMoodId }[] = [
  { line: 'Hey! Personal space!', mood: 'shock' },
  { line: 'Poke me again. I dare you.', mood: 'smug' },
  { line: 'That tickles. Also it’s illegal at the North Pole.', mood: 'judge' },
  { line: 'I’m writing this down.', mood: 'writing' },
  { line: 'Fifth poke. That’s an achievement. Not that I’m encouraging it.', mood: 'smug' },
  { line: 'Okay, okay! I’ll dance! Happy?', mood: 'dance' },
  { line: 'I’m calling HR. HR is also me.', mood: 'judge' },
];

export const POKE_POOL = [
  'Still poking. Still illegal.',
  'I bruise like a satsuma.',
  'Every poke goes in the file.',
  'You again.',
  'I’m an elf, not a doorbell.',
] as const;

/** Lines for the summon (clicking the bell tip) when Tinsel is idle. */
export const SUMMON_LINES = ['You rang?', 'I was napping. In a professional capacity.', 'Yes? I’m very busy ruining things.'] as const;

/** E01 heckles that react to a click (mixed into the rage band pools). */
export const CLICK_HECKLES = [
  'Oh, you actually clicked that?',
  'Wrong button, human.',
  'Bold click. Pointless, but bold.',
  'That button had a family, you know.',
  'Click count rising. Santa is taking notes.',
] as const;

/**
 * Entry-script lines per page (spec 8.x), two or three variants each (CRITIC 44).
 * The first variant is the spec line.
 */
export const ENTRY_LINES: Readonly<Record<PageId, readonly string[]>> = {
  home: ['Back home? Couldn’t handle the chaos?', 'Home sweet home. I moved the furniture.'],
  wishes: ['Make a wish. I’ll forward it to the spam folder.', 'Wishes! I read all of them. Out loud.'],
  games: ['Games! Finally, a place to fail recreationally.', 'Welcome to the arcade. I tested every machine. Personally.'],
  shop: ['Welcome to the shop. Please touch everything. I get commission.', 'Everything is on sale. Nothing is for sale.'],
  office: ['Santa’s Office. Wipe your feet.', 'Santa is in a meeting. With himself. About you.'],
  advent: ['12 doors. 0 chocolates. You’re welcome.', 'Behind every door: me, judging you.'],
  leaderboard: ['A leaderboard of one. You’re winning and losing.', 'Your stats are a choice.'],
  about: ['Reading the About page? Respect.', 'The Colophon. Where the small print lives.'],
  finale: ['The finale. Be nice to it. I worked hard on it.', 'Oh. You’re actually finishing? I’m not ready.'],
};
