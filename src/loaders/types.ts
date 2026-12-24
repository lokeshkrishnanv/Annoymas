import type { OverlaySound } from '../overlays/types';

export type { OverlaySound } from '../overlays/types';

/** The four phases of every fake progress (spec 7.10, 10.12). */
export type LoaderPhase = 'climb' | 'backslide' | 'hang' | 'complete';

/**
 * What the engine's progress() primitive shows on the Press Room (spec 7.10 variant 1).
 * The Press Room is driven entirely by this view plus onCancel.
 */
export interface PressRoomView {
  /** Destination title in Fell 44 px, e.g. 'Loading the Arcade' or 'Printing your Christmas surprise'. */
  title: string;
  /** Whole-number percent 0..100 as computed by progress(). The display shows exactly "99%" for the whole hang. */
  value: number;
  phase: LoaderPhase;
  /** The typed status line now showing (climb lines, hang lines, the backslide line, the completion line). */
  line: string;
  /** Milliseconds since the first frame that showed 99 (drives the stopwatch chip). 0 before the hang. */
  hangElapsedMs: number;
  /** Label of the page the visitor is on, for "Cancel and stay on {prevLabel}". */
  prevLabel: string;
  /** Printed in snow inside the strip's ink. Defaults to the title without a leading "Loading ", upper-cased. */
  stripLabel?: string;
  /** Chapter numeral printed on the ejecting sheet, e.g. 'III'. Optional. */
  numeral?: string;
}

export type SoundCue = (name: OverlaySound) => void;
