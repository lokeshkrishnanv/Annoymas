/*
 * Shared types for the full-screen pieces (owner: overlays-visuals).
 * Nothing here imports the engine: the wiring wave adapts engine state to these shapes.
 */

/** Route ids of the book (spec 1.1). Mirrors the engine's PageId without importing it. */
export type PageKey = 'home' | 'wishes' | 'games' | 'shop' | 'office' | 'advent' | 'leaderboard' | 'about' | 'finale';

/** A page as the overlays print it. */
export interface DestinationRef {
  page: PageKey;
  /** Plain chapter name used in copy, e.g. 'Christmas Wishes', 'Games', 'Santa’s Office'. */
  label: string;
  /** Chapter numeral, e.g. 'II', '§', 'Epilogue'. Optional; used on printed sheets. */
  numeral?: string;
  /** Folio, e.g. 'p. 21'. Optional. */
  folio?: string;
}

/**
 * Sound cues the overlays ask for (spec 9.3). The wiring wave maps them onto SoundManager; all obey MUTE.
 * clunk: press thump; thunk: stamp slam; creak: blind, rope, pendulum; rustle: paper; clack: typewriter line;
 * scratch: red pencil; bell: counter and level; ding: counter number; whoosh: unroll; tick: pin push;
 * knock: drum thump on the broadside; whistle: the beacon siren note.
 */
export type OverlaySound =
  | 'clunk'
  | 'thunk'
  | 'creak'
  | 'rustle'
  | 'clack'
  | 'scratch'
  | 'bell'
  | 'ding'
  | 'whoosh'
  | 'tick'
  | 'knock'
  | 'whistle';

/**
 * The engine-side effects an overlay may ask for. Keep it this small.
 * Every method is fire-and-forget; none may throw.
 */
export interface OverlayServices {
  /** Play a sound cue (obeys MUTE). */
  sound(name: OverlaySound): void;
  /** Queue a telegraph tape popup for after the overlay closes (N07). Text is final tape copy. */
  tape(text: string): void;
  /**
   * Mirror a line that an overlay's own Tinsel speaks to the elf channel's polite live region
   * (the overlay draws its own balloon, so the dock elf must not also show it).
   */
  announce(line: string): void;
}

export const NOOP_SERVICES: OverlayServices = {
  sound: () => {},
  tape: () => {},
  announce: () => {},
};

export type InterstitialId = 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11a' | 'N11b' | 'N11c';

/** Props every interstitial takes. */
export interface InterstitialProps {
  /** Where the visitor was going. Every interstitial ends on it (onProceed). */
  destination: DestinationRef;
  /** Where the visitor is now. Used by N10 (the page behind) and printed sheets. */
  from?: DestinationRef;
  /** The visitor's nickname (N06 bouncer card, N08 salutation). Printed in Franklin or Special Elite, never Fell. */
  nickname?: string;
  /**
   * Controlled step of the interstitial's own timeline. Omit it in production: the piece runs its own
   * finite timeline and reports steps through onStage. Pass it to freeze a step (gallery, screenshots, tests).
   */
  stage?: number;
  /** Called on every step change of the internal timeline. */
  onStage?: (stage: number) => void;
  /** Continue to the real destination. Called at most once. */
  onProceed: () => void;
  /** Stay on the current page (the engine then adds the destination to cleanNext). Called at most once. */
  onCancel: () => void;
  services?: OverlayServices;
  className?: string;
}
