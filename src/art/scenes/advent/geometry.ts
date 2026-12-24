import type { DoorNumber } from '../../../data/copy/advent';

/*
 * Door geometry for the Workshop Advent Calendar (spec 8.6). Centres and sizes in card units:
 * desktop 1100 x 780, mobile portrait 600 x 880 (aspect 3:4.4). Every door sits on architecture.
 * The DOM doors are positioned from this data; the facade SVG draws the recess behind each of them.
 */

export type DoorShape = 'round' | 'arch' | 'board' | 'plain' | 'double';

export interface DoorRect {
  cx: number;
  cy: number;
  w: number;
  h: number;
  shape: DoorShape;
  /** Hinge side: the door swings open from this edge. */
  hinge: 'left' | 'right';
}

export type AdventLayout = 'desktop' | 'mobile';

export const CARD_UNITS: Record<AdventLayout, { w: number; h: number }> = {
  desktop: { w: 1100, h: 780 },
  mobile: { w: 600, h: 880 },
};

export const DOOR_GEOM: Record<AdventLayout, Record<DoorNumber, DoorRect>> = {
  desktop: {
    1: { cx: 550, cy: 376, w: 200, h: 70, shape: 'board', hinge: 'left' },
    2: { cx: 690, cy: 286, w: 80, h: 96, shape: 'arch', hinge: 'right' },
    3: { cx: 920, cy: 472, w: 120, h: 110, shape: 'plain', hinge: 'right' },
    4: { cx: 550, cy: 262, w: 92, h: 92, shape: 'round', hinge: 'left' },
    5: { cx: 350, cy: 520, w: 120, h: 110, shape: 'plain', hinge: 'left' },
    6: { cx: 782, cy: 218, w: 60, h: 130, shape: 'plain', hinge: 'left' },
    7: { cx: 920, cy: 606, w: 180, h: 120, shape: 'plain', hinge: 'right' },
    8: { cx: 410, cy: 286, w: 80, h: 96, shape: 'arch', hinge: 'left' },
    9: { cx: 736, cy: 700, w: 50, h: 80, shape: 'arch', hinge: 'left' },
    10: { cx: 330, cy: 698, w: 70, h: 90, shape: 'plain', hinge: 'left' },
    11: { cx: 180, cy: 402, w: 116, h: 116, shape: 'round', hinge: 'right' },
    12: { cx: 550, cy: 542, w: 220, h: 240, shape: 'double', hinge: 'left' },
  },
  mobile: {
    1: { cx: 290, cy: 446, w: 220, h: 84, shape: 'board', hinge: 'left' },
    2: { cx: 480, cy: 400, w: 130, h: 150, shape: 'arch', hinge: 'right' },
    3: { cx: 388, cy: 592, w: 140, h: 120, shape: 'plain', hinge: 'right' },
    4: { cx: 300, cy: 250, w: 130, h: 130, shape: 'round', hinge: 'left' },
    5: { cx: 232, cy: 592, w: 140, h: 120, shape: 'plain', hinge: 'left' },
    6: { cx: 522, cy: 200, w: 90, h: 140, shape: 'plain', hinge: 'left' },
    7: { cx: 132, cy: 778, w: 200, h: 124, shape: 'plain', hinge: 'right' },
    8: { cx: 110, cy: 330, w: 130, h: 150, shape: 'arch', hinge: 'left' },
    9: { cx: 520, cy: 604, w: 72, h: 112, shape: 'arch', hinge: 'left' },
    10: { cx: 520, cy: 794, w: 80, h: 100, shape: 'plain', hinge: 'left' },
    11: { cx: 96, cy: 556, w: 132, h: 132, shape: 'round', hinge: 'right' },
    12: { cx: 358, cy: 768, w: 200, h: 200, shape: 'double', hinge: 'left' },
  },
};

/** Ultra numeral size for a door (spec: 28 to 48 px on desktop). */
export function numeralSize(n: DoorNumber): number {
  const r = DOOR_GEOM.desktop[n];
  return Math.round(Math.min(48, Math.max(28, Math.min(r.w, r.h) * 0.48)));
}
