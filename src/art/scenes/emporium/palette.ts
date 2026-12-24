/* Spot inks for the Emporium and Advent scenes (spec 2.1). SVG art may use these palette literals. */
export const INK = '#2B1B12';
export const IVORY = '#F4EAD5';
export const SNOW = '#FBF6EA';
export const AGED = '#E6D6B5';
export const BUFF = '#E9D9A6';
export const KRAFT = '#C29A6B';
export const WALNUT = '#5A3A28';
export const UMBER = '#3B2618';
export const NIGHT = '#1C120C';
export const SADDLE = '#7A4E33';
export const FOREST = '#1F3D2B';
export const PINE = '#132A1E';
export const SPRUCE = '#3E6B4C';
export const BURGUNDY = '#6B1E2B';
export const VELVET_LO = '#4A1520';
export const VELVET_HI = '#8A2B3B';
export const RED = '#B23A30';
export const BRICK = '#CF6A57';
export const PENCIL = '#E07A68';
export const GOLD = '#B98A3E';
export const GOLD_HI = '#DDBA72';
export const GOLD_LO = '#7C5A24';
export const ICE = '#A8C8D6';
export const ICE_LO = '#5F8C9F';

/** Line-group props (spec 6 conventions): ink strokes, round joins, no fill. */
export const LINE = {
  fill: 'none',
  stroke: INK,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Misregistered fill plate for art drawn at 64 px and up (spec 4.4). */
export const MISREG = 'translate(1.3 1)';
