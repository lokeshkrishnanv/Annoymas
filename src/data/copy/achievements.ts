/*
 * The 16 achievements (brass medals, spec 8.7) and the 10 challenges (the Workshop task ledger).
 * Owner: engine. No emoji, no dashes. Medal faces are drawn objects: MedalIconId names the drawing.
 */

/** Medal face drawings (spec 8.7 table), plus the tin participation medal used by fake medals. */
export const MEDAL_ICON_IDS = [
  'dented-button',
  'memo-shield',
  'santa-target',
  'pressing-manicule',
  'nested-boxes',
  'laurel',
  'postcard',
  'cracked-gauge',
  'sack',
  'save-button',
  'door-ajar',
  'empty-basket',
  'sealed-certificate',
  'hat-tip',
  'esc-keycap',
  'sealed-envelope',
  'participation',
] as const;

export type MedalIconId = (typeof MEDAL_ICON_IDS)[number];

export const ACHIEVEMENT_IDS = [
  'first-rage-click',
  'popup-survivor',
  'santas-victim',
  'pro-clicker',
  'gift-unwrapper',
  'patience-champion',
  'finished-website',
  'chaos-survivor',
  'present-catcher',
  'christmas-saver',
  'advent-addict',
  'window-shopper',
  'certified-nice',
  'elf-whisperer',
  'escape-artist',
  'wishful-thinker',
] as const;

export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  medal: MedalIconId;
  /** How it is earned (the engine unlocks the automatic ones itself). */
  how: string;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first-rage-click', title: 'First Rage Click', description: 'Clicked five times in about a second. Santa felt that.', medal: 'dented-button', how: 'engine: first rage click' },
  { id: 'popup-survivor', title: 'Popup Survivor', description: 'Closed 10 popups and lived to tell the tale.', medal: 'memo-shield', how: 'engine: 10 popups closed by the visitor' },
  { id: 'santas-victim', title: 'Santa’s Favourite Victim', description: 'Reached 50% rage. Santa is so proud of you.', medal: 'santa-target', how: 'engine: rage reaches 50' },
  { id: 'pro-clicker', title: 'Professional Button Clicker', description: 'Clicked 75 buttons. Put it on your CV.', medal: 'pressing-manicule', how: 'engine: 75 button clicks' },
  { id: 'gift-unwrapper', title: 'Gift Unwrapper', description: 'Unwrapped three nested gifts to find a cookie.', medal: 'nested-boxes', how: 'engine: Wrapping Vise won' },
  { id: 'patience-champion', title: 'Christmas Patience Champion', description: 'Beat all three arcade machines. Unreasonable dedication.', medal: 'laurel', how: 'engine: all three games won' },
  { id: 'finished-website', title: 'You Actually Finished This Website', description: 'Claimed your Christmas blessing. We are genuinely shocked.', medal: 'postcard', how: 'engine: greeting revealed' },
  { id: 'chaos-survivor', title: 'Official Christmas Chaos Survivor', description: 'The Rage Meter hit 100. The North Pole has been alerted.', medal: 'cracked-gauge', how: 'engine: rage 100, after the Proclamation' },
  { id: 'present-catcher', title: 'Present Catcher', description: 'Won the Chimney Drop. Coal-free hands.', medal: 'sack', how: 'engine: Chimney Drop won' },
  { id: 'christmas-saver', title: 'Saved Christmas (Unasked)', description: 'Won the Switchboard of Doom. Nobody asked.', medal: 'save-button', how: 'engine: Switchboard of Doom won' },
  { id: 'advent-addict', title: 'Advent Addict', description: 'Opened all 12 doors. No patience, all doors.', medal: 'door-ajar', how: 'engine: flowSuccess("advent12")' },
  { id: 'window-shopper', title: 'Window Shopper of Nothing', description: 'Checked out a cart of nothing. It cost nothing.', medal: 'empty-basket', how: 'engine: flowSuccess("order")' },
  { id: 'certified-nice', title: 'Certified Nice-ish', description: 'Survived Santa’s verification process.', medal: 'sealed-certificate', how: 'engine: flowSuccess("verdict")' },
  { id: 'elf-whisperer', title: 'Elf Whisperer', description: 'Poked Tinsel five times. Tinsel will remember this.', medal: 'hat-tip', how: 'engine: fifth poke' },
  { id: 'escape-artist', title: 'Escape Artist', description: 'Closed a popup with the Escape key. Clever human.', medal: 'esc-keycap', how: 'engine: first Escape that closes a popup' },
  { id: 'wishful-thinker', title: 'Wishful Thinker', description: 'Sent a wish to Santa. It is in a queue.', medal: 'sealed-envelope', how: 'engine: flowSuccess("wish")' },
];

export const CHALLENGE_IDS = [
  'hero:unwrap',
  'game:chimney',
  'game:switchboard',
  'game:vise',
  'shop:checkout',
  'office:verdict',
  'wish:sent',
  'advent:reaction',
  'advent:all',
  'finale:blessing',
] as const;

export type ChallengeId = (typeof CHALLENGE_IDS)[number];

export interface ChallengeDef {
  id: ChallengeId;
  /** Handwritten task in the Workshop task ledger. */
  label: string;
}

export const CHALLENGES: readonly ChallengeDef[] = [
  { id: 'hero:unwrap', label: 'Unwrapped the homepage surprise' },
  { id: 'game:chimney', label: 'Won the Chimney Drop' },
  { id: 'game:switchboard', label: 'Saved Christmas at the Switchboard of Doom' },
  { id: 'game:vise', label: 'Unwrapped the gift in the Wrapping Vise' },
  { id: 'shop:checkout', label: 'Bought nothing, successfully' },
  { id: 'office:verdict', label: 'Received Santa’s verdict' },
  { id: 'wish:sent', label: 'Sent a wish to Santa' },
  { id: 'advent:reaction', label: 'Beat the Advent reaction test' },
  { id: 'advent:all', label: 'Opened all 12 Advent doors' },
  { id: 'finale:blessing', label: 'Claimed your Christmas blessing' },
];

export function isAchievementId(v: unknown): v is AchievementId {
  return typeof v === 'string' && (ACHIEVEMENT_IDS as readonly string[]).includes(v);
}

export function isChallengeId(v: unknown): v is ChallengeId {
  return typeof v === 'string' && (CHALLENGE_IDS as readonly string[]).includes(v);
}
