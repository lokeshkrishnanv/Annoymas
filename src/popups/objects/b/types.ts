import type { CSSProperties } from 'react';

/*
 * Shared types for the popups-b objects (spec 7.6). Owner: popups-b.
 * Objects are pure: content, stage and callbacks come in; the popup layer (wiring wave) owns
 * slots, stacking, scrim, focus trap, Escape, auto-close timers and the ledger.
 * Entrances and exits are framer-motion props on each object's root, so the layer must render
 * every object as a keyed child of <AnimatePresence> for exits to play.
 */

export type PopupBKind =
  | 'press'
  | 'complaint'
  | 'letter'
  | 'love'
  | 'telegram'
  | 'cover'
  | 'tin'
  | 'calling-card'
  | 'bauble'
  | 'advent'
  | 'wanted';

/**
 * Why an object asked to close.
 * - 'x': the in-material X.
 * - 'action': a final button inside the object (for example GOODBYE, POPUP or OK).
 * - 'stop': the press-jam "Stop the press" link.
 * - 'pop': a bauble was clicked and finished popping.
 */
export type PopupCloseReason = 'x' | 'action' | 'stop' | 'pop';

export interface PopupObjectProps {
  /** Stable popup instance id. Seeds the paper rotation, the deckle and per-instance SVG ids. */
  id: string;
  /** In-material X and object-specific closers. Escape is handled by the layer, not here. */
  onClose: (reason: PopupCloseReason) => void;
  /** A button or answer was chosen. `value` is the stable value from the content (never the visible label). */
  onAction?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
}

/** One button inside a popup. Labels are uppercase per copy rules; values are stable keys. */
export interface PopupAction {
  value: string;
  label: string;
  /** Solid red stamp (primary) or outline stamp (default). */
  tone?: 'solid' | 'outline';
}

/** Viewport rectangle (a DOMRect works). */
export interface RectLike {
  x: number;
  y: number;
  width: number;
  height: number;
}
