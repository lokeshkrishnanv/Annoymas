import { devLog } from '../../dev/devlog';

/*
 * Epilogue · The Postcard: ports to the engine (CONTRACT section 9).
 * The view is controlled: `phase` and `loader` come from the wiring, which runs the once-per-session
 * B07 Santa letter on the claim Control, then L09 through progress(), then sets phase 'back'.
 */

export interface FinaleServices {
  /**
   * CLAIM YOUR CHRISTMAS BLESSING succeeded (Control 'finale:claim', after any B07 letter).
   * Wiring: start L09 "Preparing your Christmas greeting" (inline), feed the `loader` prop with its
   * updates, then set `phase` to 'back'.
   */
  claim(): void;
  /** Cancel on the inline greeting loader (it aborts; it never completes). Wiring: phase back to 'front'. */
  cancelGreeting(): void;
  /** The greeting loader painted its first 99 (an rAF after commit). Start the hang clock here (critic A.1). */
  loaderPainted99(): void;
  /**
   * The flip to the back finished. Reward Zone starts: engine quiet for 60 s, paper snow, Tinsel waves
   * ("You know... you're alright, human."), the "Greeting revealed" line, the medal for finishing.
   */
  revealed(): void;
  /** "Back to the stage" (safe, source 'safe'). */
  backToStage(): void;
  /** "Start over": RESET CHAOS (safe). */
  startOver(): void;
  /** Sound cue (W2 maps to SoundManager; obeys MUTE). */
  sfx(cue: 'flip' | 'card' | 'tick'): void;
}

export const mockFinaleServices: FinaleServices = {
  claim() {
    devLog.push('finale.claim() -> L09 inline loader');
  },
  cancelGreeting() {
    devLog.push('finale.cancelGreeting()');
  },
  loaderPainted99() {
    devLog.push('finale.loaderPainted99() -> hang clock starts');
  },
  revealed() {
    devLog.push('finale.revealed() -> Reward Zone (quiet 60 s, Tinsel waves)');
  },
  backToStage() {
    devLog.push('finale.backToStage() -> navigate(home, safe)');
  },
  startOver() {
    devLog.push('finale.startOver() -> RESET CHAOS');
  },
  sfx(cue) {
    devLog.push(`sfx: ${cue}`);
  },
};
