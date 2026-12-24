import type { CSSProperties } from 'react';

/*
 * Shared contract for the popups-a objects (memo, tape, tag, broadside, exe, form, form stack,
 * medal, intermission, scribble, permission).
 *
 * Every object is a pure, presentational component:
 *   content and stage in, callbacks out, no positioning beyond its own size.
 * The popup layer (wiring wave) positions a slot wrapper, mounts the object inside
 * <AnimatePresence>, and removes it to play the object's own exit. Sounds, rage, elf lines
 * and timing all stay in the layer: objects only report what happened through callbacks.
 */

/** Sound cues an object asks for. The wiring wave maps them to SoundManager (spec 9.3). */
export type PopupCue =
  | 'tick' // memo pin pushes in
  | 'rustle' // paper falls, form fed from the tray, form filed
  | 'clatter' // telegraph tape types a word
  | 'tear' // tape torn off
  | 'creak' // tag pendulum swing
  | 'snip' // tag twine snipped
  | 'whoosh' // curtain closes or reopens, broadside unrolls
  | 'thump' // broadside word stamps in (drum)
  | 'stamp' // stamp box X, NO. stamp slam
  | 'buzz' // CHRISTMAS.EXE glitches in
  | 'ding' // CHRISTMAS.EXE closes
  | 'chime' // medal lands on its ribbon
  | 'scratch' // scribble written on
  | 'rub' // scribble erased
  | 'leader'; // film-leader countdown number change

/** One printed or stamped action on a popup. */
export interface PopupAction {
  /** Visible label. Rendered in uppercase by CSS; keep the copy in sentence or upper case as the pool has it. */
  label: string;
  /** Stable value passed to onAction (for example 'primary', 'secondary', 'retry', 'blame'). */
  value: string;
  /** Solid ink (the primary) or outline. Defaults: first action solid, others outline. */
  tone?: 'solid' | 'outline';
}

/** Props every popups-a object accepts. */
export interface PopupObjectBase {
  /** Ledger id. Seeds the paper rotation, torn edges and every per-instance random value. */
  id: string;
  /** The in-material X was pressed. (Escape is handled by the layer, which then removes the object.) */
  onClose: () => void;
  /** A labelled control was pressed; value comes from PopupAction.value or the object's documented values. */
  onAction?: (value: string) => void;
  /** Sound cue requests (optional). */
  onCue?: (cue: PopupCue) => void;
  /** Extra class on the root (the layer may add slot classes; never positioning transforms). */
  className?: string;
  /** Extra style on the root. Do not set transform here: the object animates its own transform. */
  style?: CSSProperties;
}

/**
 * What the engine's progress() reports to a view (spec 10.12, critic #31).
 * The object prints value exactly as given: the engine guarantees climb values stay at or below 98,
 * then exactly 99 for the whole hang, then 100 on completion.
 */
export interface ProgressView {
  /** Whole number 0 to 100. */
  value: number;
  phase: 'climb' | 'backslide' | 'hang' | 'done';
  /** Typed status line ("Retrying...", "Retrying harder..."). */
  line: string;
  /** Milliseconds spent at 99 so far (drives the "TIME AT 99%" readout). */
  hangMs?: number;
}

/** How an object was dismissed, as far as the object itself knows. */
export type CloseVia = 'x' | 'action' | 'external';
