/*
 * Spot inks for the Letters Office and Santa's study scenes (spec 2.1). Palette hex literals are
 * allowed inside SVG art (CONTRACT section 6). Owner: room-wishes-office.
 */
export const C = {
  ink: '#2B1B12',
  ivory: '#F4EAD5',
  snow: '#FBF6EA',
  aged: '#E6D6B5',
  buff: '#E9D9A6',
  kraft: '#C29A6B',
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
  santaSkin: '#EDBFA0',
  santaShade: '#D9A07F',
} as const;

export const FONT = {
  fell: 'var(--font-fell)',
  fellSc: 'var(--font-fell-sc)',
  wood: 'var(--font-wood)',
  sans: 'var(--font-sans)',
  typed: 'var(--font-typed)',
  hand: 'var(--font-hand)',
  script: 'var(--font-script)',
} as const;

/** Line group defaults (spec 5.1): cocoa, round caps and joins, no fill. */
export const LINE = {
  fill: 'none',
  stroke: C.ink,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;
