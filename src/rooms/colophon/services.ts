import { devLog } from '../../dev/devlog';

/*
 * § The Colophon: ports to the engine (CONTRACT section 9).
 * The reading rule (L12, AB2) is driven by props: the view reports scroll progress through
 * readProgress(); a driver (rooms/colophon/readingRule.ts, or the wiring's own) turns it into
 * ReadingRuleState and feeds it back as the `rule` prop.
 */

export interface ColophonServices {
  /** The "Skip to the Epilogue" ticket succeeded (Control 'colophon:skip-epilogue'). */
  skipToEpilogue(): void;
  /** The storage block entered the viewport (once per visit): Tinsel "This part is serious. I'll be quiet. Mostly." */
  privacyViewed(): void;
  /** Scroll fraction of the Colophon column, 0 to 1, throttled to animation frames. */
  readProgress(fraction: number): void;
  /** The reading rule painted its first 99 (an rAF after commit). Start the 10.25 s hang clock here (critic A.1). */
  rulePainted99(): void;
  /** "Control Cabinet" mention in the storage note was clicked (safe link). */
  openCabinet(): void;
}

export const mockColophonServices: ColophonServices = {
  skipToEpilogue() {
    devLog.push('colophon.skipToEpilogue() -> navigate(finale)');
  },
  privacyViewed() {
    devLog.push('colophon.privacyViewed() -> elf: This part is serious.');
  },
  readProgress(f) {
    if (Math.round(f * 100) % 10 === 0) devLog.push(`colophon.readProgress(${f.toFixed(2)})`);
  },
  rulePainted99() {
    devLog.push('colophon.rulePainted99() -> hang clock starts');
  },
  openCabinet() {
    devLog.push('colophon.openCabinet()');
  },
};
