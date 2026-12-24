/*
 * Game contract (owner: orchestrator). The three arcade games are self-contained components that talk
 * to the outside world ONLY through GameEvents. The wiring wave implements GameEvents with the engine
 * (heckles rate-limited to 1 per 6 s, rage multipliers, clamped shakes, game-sourced forms, the 99% loader).
 * Galleries use createMockGameEvents() from src/dev/mockGame.ts.
 */

export type GameId = 'chimney' | 'switchboard' | 'vise';

export interface GameConfirmSpec {
  /** Form number or heading, e.g. 'FORM NP-12' or 'PERMISSION TO OPEN'. */
  title: string;
  question: string;
  yes: string;
  no: string;
}

export interface GameProgressPlan {
  id: string;
  title: string;
  climbLines: string[];
  hangLines: string[];
  /** Line shown on completion, e.g. "It's a cookie." */
  result?: string;
}

export interface GameProgressView {
  /** Whole-number percent. During the hang this is exactly 99 for at least 10 s. */
  value: number;
  phase: 'climb' | 'backslide' | 'hang' | 'complete';
  line: string;
  /** Milliseconds spent at 99 so far (for the stopwatch chip). */
  hangElapsedMs: number;
}

export interface GameResult {
  won: boolean;
  score: number;
  /** Rank title shown on the result ticket, e.g. 'Gift Goalkeeper'. */
  title?: string;
  /** Result-ticket fields and stats for the leaderboard, e.g. { caught: 17, missed: 9 }. */
  stats: Record<string, string | number>;
}

export interface GameEvents {
  /** The round really started (after any countdown). Ambient popups pause while a game is active. */
  start(): void;
  /** The round ended. Mercy accounting and P05/P07 popups happen outside. */
  end(result: GameResult): void;
  /** The player left mid-round. */
  abort(): void;
  /** A one-liner from Tinsel or Santa (the engine rate-limits to one per 6 s). */
  heckle(line: string, who?: 'tinsel' | 'santa'): void;
  /** Rage for a game mechanic, with the pill text (e.g. 2, 'Coal in a trench coat'). */
  rage(amount: number, reason: string): void;
  /** Ask for a local cabinet jolt; the engine clamps it to 500 ms and skips it under reduced motion. Returns whether it should play. */
  shake(ms: number): boolean;
  /** Sound cue by name: 'catch' | 'coal' | 'bell' | 'buzz' | 'thunk' | 'click' | 'tick' | 'zip' | 'pop' | 'ding' | 'clack' | 'win' | 'lose'. */
  sfx(name: string): void;
  /** A game-sourced confirmation form. The game timer keeps running. Resolves true for the yes answer. */
  confirm(spec: GameConfirmSpec): Promise<boolean>;
  /**
   * An in-cabinet fake loader (spec 10.12; e.g. L07 "Revealing your gift"). The engine owns the timeline
   * (climb, then exactly 99% for at least 10 s); the game draws it inside its own window from onUpdate.
   */
  progress(plan: GameProgressPlan, onUpdate: (view: GameProgressView) => void): Promise<'done' | 'cancelled'>;
}

export interface GameProps {
  events: GameEvents;
  /** Consecutive losses of this game, for the mercy rules (spec 8.3). */
  lossStreak: number;
  /** Best score on this device (for display only). */
  best?: number;
  /** Easy mode offered after repeated losses (switchboard). */
  easy?: boolean;
  /** Leave the play view (the room shows the cabinet row again). */
  onExit: () => void;
}
