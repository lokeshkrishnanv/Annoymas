/*
 * Spot inks for the props library (spec 2.1 and the 3-step ramps of 5.1).
 * Hex literals are allowed inside SVG art; every value here is a palette token.
 */

export const INK = '#2B1B12';

export const P = {
  ivory: '#F4EAD5',
  snow: '#FBF6EA',
  aged: '#E6D6B5',
  buff: '#E9D9A6',
  blush: '#E8C4B5',
  kraft: '#C29A6B',
  cocoa: '#2B1B12',
  walnut: '#5A3A28',
  umber: '#3B2618',
  night: '#1C120C',
  saddle: '#7A4E33',
  forest: '#1F3D2B',
  pine: '#132A1E',
  spruce: '#3E6B4C',
  burgundy: '#6B1E2B',
  velvetLo: '#4A1520',
  velvetHi: '#8A2B3B',
  red: '#B23A30',
  brick: '#CF6A57',
  pencil: '#E07A68',
  gold: '#B98A3E',
  goldHi: '#DDBA72',
  goldLo: '#7C5A24',
  ice: '#A8C8D6',
  iceLo: '#5F8C9F',
  /* character-only inks, used here only for Santa and Rudolph portraits and Tinsel's legs */
  elfSkin: '#E8B593',
  elfShade: '#CF9470',
  cheek: '#D9826B',
  santaSkin: '#EDBFA0',
  santaShade: '#D9A07F',
} as const;

export type Ink = (typeof P)[keyof typeof P];

/** A 3-step spot ramp: light from the top-left, so `hi` faces up-left and `lo` faces down-right. */
export interface Ramp {
  base: string;
  hi: string;
  lo: string;
  /** Snow and other pale objects are shaded with ice hatching instead of a darker fill. */
  iceShade?: boolean;
}

export const RAMP = {
  red: { base: P.red, hi: P.brick, lo: P.burgundy },
  forest: { base: P.forest, hi: P.spruce, lo: P.pine },
  burgundy: { base: P.burgundy, hi: P.velvetHi, lo: P.velvetLo },
  gold: { base: P.gold, hi: P.goldHi, lo: P.goldLo },
  snow: { base: P.snow, hi: P.snow, lo: P.aged, iceShade: true },
  kraft: { base: P.kraft, hi: P.aged, lo: P.saddle },
  walnut: { base: P.walnut, hi: P.saddle, lo: P.umber },
  saddle: { base: P.saddle, hi: P.kraft, lo: P.walnut },
  frost: { base: P.ice, hi: P.snow, lo: P.iceLo },
  umber: { base: P.umber, hi: P.walnut, lo: P.night },
} satisfies Record<string, Ramp>;

export type RampName = keyof typeof RAMP;

/** Font stacks for SVG text, always through the seven type tokens (spec 3.2). */
export const FONT = {
  fell: 'var(--font-fell)',
  fellSc: 'var(--font-fell-sc)',
  wood: 'var(--font-wood)',
  sans: 'var(--font-sans)',
  typed: 'var(--font-typed)',
  hand: 'var(--font-hand)',
  script: 'var(--font-script)',
} as const;
