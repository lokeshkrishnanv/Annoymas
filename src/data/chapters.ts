import type { IconId } from '../art/icons/ids';

/*
 * The book's chapters (spec 1.1 and 7.4). Owner: engine.
 * Labels are the plain printed names; proof-corrected trolls live in src/data/copy/nav.ts.
 */

export const PAGE_IDS = ['home', 'wishes', 'games', 'shop', 'office', 'advent', 'leaderboard', 'about', 'finale'] as const;

export type PageId = (typeof PAGE_IDS)[number];

export interface Chapter {
  id: PageId;
  /** Printed numeral: 'I' to 'VII', the section sign for the Colophon, 'Epilogue' for the finale. */
  numeral: string;
  /** Plain chapter label (running head, Contents, footer). */
  label: string;
  /** Page number in the Contents card and the folio. */
  page: number;
  /** "p. 21" */
  pageLabel: string;
  /** Hash route, always the plain form ('#games'). '#/games' is accepted too. */
  route: `#${PageId}`;
  /** The room inside the North Pole workshop (spec 8 headings). */
  room: string;
  /** Chapter icon for Contents and the folio. */
  icon: IconId;
  /** The Epilogue is never proof-corrected, swapped or hidden. */
  protected: boolean;
}

export const CHAPTERS: readonly Chapter[] = [
  { id: 'home', numeral: 'I', label: 'Home', page: 1, pageLabel: 'p. 1', route: '#home', room: 'The Stage', icon: 'home', protected: false },
  { id: 'wishes', numeral: 'II', label: 'Christmas Wishes', page: 9, pageLabel: 'p. 9', route: '#wishes', room: 'The Letters Office', icon: 'wishes', protected: false },
  { id: 'games', numeral: 'III', label: 'Games', page: 21, pageLabel: 'p. 21', route: '#games', room: 'Tinsel’s Penny Arcade', icon: 'arcade', protected: false },
  { id: 'shop', numeral: 'IV', label: 'Gift Shop', page: 33, pageLabel: 'p. 33', route: '#shop', room: 'Tinsel and Sons Toy Emporium', icon: 'shop', protected: false },
  { id: 'office', numeral: 'V', label: 'Santa’s Office', page: 45, pageLabel: 'p. 45', route: '#office', room: 'Office of the Chief Executive of Christmas', icon: 'office', protected: false },
  { id: 'advent', numeral: 'VI', label: 'Advent Calendar', page: 57, pageLabel: 'p. 57', route: '#advent', room: 'The Workshop Advent Calendar', icon: 'advent', protected: false },
  { id: 'leaderboard', numeral: 'VII', label: 'Leaderboard', page: 69, pageLabel: 'p. 69', route: '#leaderboard', room: 'The Hall of Records', icon: 'records', protected: false },
  { id: 'about', numeral: '§', label: 'About', page: 81, pageLabel: 'p. 81', route: '#about', room: 'The Colophon', icon: 'colophon', protected: false },
  { id: 'finale', numeral: 'Epilogue', label: 'Finale', page: 93, pageLabel: 'p. 93', route: '#finale', room: 'The Postcard', icon: 'finale', protected: true },
];

export const CHAPTER_BY_ID: Readonly<Record<PageId, Chapter>> = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<PageId, Chapter>;

/** Plain page names (kept from v1 for messages such as "Cancel and stay on Games"). */
export const PAGE_LABELS: Readonly<Record<PageId, string>> = Object.fromEntries(CHAPTERS.map((c) => [c.id, c.label])) as Record<PageId, string>;

/** Shape-check an unknown value as a PageId (own-property lookup, never the in operator). */
export function isPageId(v: unknown): v is PageId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(CHAPTER_BY_ID, v);
}

/** Parse '#games', '#/games', '#games?x' or 'games' into a PageId, or null. */
export function parsePageHash(hash: string): PageId | null {
  const raw = hash.replace(/^#\/?/, '').split(/[?/&]/)[0];
  return isPageId(raw) ? raw : null;
}
