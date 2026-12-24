import { devLog } from '../../dev/devlog';
import type { GameId } from '../../games/types';

/*
 * Chapter III, Tinsel's Penny Arcade: ports to the engine (CONTRACT section 9).
 * The view is controlled: mode, activeGame and every troll state come in as props from the wiring.
 */
export interface ArcadeServices {
  /**
   * The visitor pressed a cabinet's coin slot (Control games:coin:<id>, after any trolling of the control).
   * Wiring: decide accept or reject (first cookie rejected: set coinRejected for 'chocolate coin'), on accept start
   * L13 "Inserting cookie" (inline, ARCADE_COPY.insertLoader) and feed `inserting`, then switch to mode 'play'.
   */
  insertCoin(id: GameId): void;
  /** The L13 inline loader's Cancel (aborts, never completes). */
  cancelInsert(id: GameId): void;
  /** The pointer entered the marquee bulbs (wiring: 1 s outOfOrder pulse, once in a while, never every time). */
  marqueeHover(): void;
  /** "Step away from the machine" in the play view (safe). Wiring: abandon the game, mode back to 'room'. */
  stepAway(): void;
  /** The room has been shown (entry script clock: +0.8 s tape, +2.5 s Tinsel line, +5.0 s Tinsel score flicker). */
  roomShown(): void;
  /** Sound cue (W2 maps to SoundManager; obeys MUTE). */
  sfx(cue: 'coin' | 'reject' | 'ticket' | 'bulb'): void;
}

export const mockArcadeServices: ArcadeServices = {
  insertCoin(id) {
    devLog.push(`arcade.insertCoin(${id})`);
  },
  cancelInsert(id) {
    devLog.push(`arcade.cancelInsert(${id})`);
  },
  marqueeHover() {
    devLog.push('arcade.marqueeHover()');
  },
  stepAway() {
    devLog.push('arcade.stepAway()');
  },
  roomShown() {
    devLog.push('arcade.roomShown()');
  },
  sfx(cue) {
    devLog.push(`arcade.sfx(${cue})`);
  },
};
