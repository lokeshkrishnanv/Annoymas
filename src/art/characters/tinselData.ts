/*
 * Tinsel the elf: model-sheet geometry (spec 5.3), ported from the approved construction in
 * design-judge/tinsel-merge.html and tinsel-body.html. Internal to src/art/characters.
 * Coordinates are viewBox units of the bust (0 -8 162 230) and body (0 -8 162 322) sheets.
 */

export const TINSEL_MOODS = [
  'welcome',
  'wave',
  'smug',
  'wink',
  'point',
  'snicker',
  'gleeful',
  'judge',
  'shock',
  'celebrate',
  'sulk',
  'disappointed',
  'asleep',
  'bored',
  'panic',
  'writing',
  'dance',
] as const;

export type TinselMood = (typeof TINSEL_MOODS)[number];

export type TinselHat = 'rest' | 'perk' | 'droop' | 'flip';

/** Eye constructions from the model sheet. */
export type EyeKind =
  | 'half'
  | 'flat'
  | 'arcs'
  | 'crescent'
  | 'squeeze'
  | 'closed'
  | 'wink'
  | 'judge'
  | 'wide'
  | 'tiny'
  | 'down'
  | 'side';

export type MouthDef =
  | { kind: 'line'; d: string; tick?: string; tongue?: string }
  | { kind: 'open'; d: string; teeth?: boolean }
  | { kind: 'O' }
  | { kind: 'hidden' };

/** Arm sets. Body poses come from the spec table; the rest are mood-specific holds. */
export type ArmSet =
  | 'none'
  | 'down'
  | 'wave'
  | 'up'
  | 'point'
  | 'crossed'
  | 'phone'
  | 'rub'
  | 'chin'
  | 'judge'
  | 'snicker'
  | 'writing';

export type Extra = 'ticks' | 'sweat' | 'zzz' | 'storm' | 'confetti' | 'ha' | 'snickerHand';

export interface MoodDef {
  eyes: EyeKind;
  /** Static pupil offset in units (model sheet "look"). */
  look?: [number, number];
  brows: [string, string];
  mouth: MouthDef;
  /** Head tilt in degrees about (80,110). */
  tilt?: number;
  hat: TinselHat;
  extras: Extra[];
  /** Arms used when pose is 'body'. */
  bodyArms: ArmSet;
  /** Arms drawn in the bust. */
  bustArms: ArmSet;
}

const WELCOME_BROWS: [string, string] = ['M54 95 Q65 89 76 93', 'M86 93 Q97 89 108 95'];
const WELCOME_MOUTH: MouthDef = { kind: 'open', d: 'M62 134 Q82 152 102 134 Z', teeth: true };
const SULK_BROWS: [string, string] = ['M54 95 Q65 97 76 101', 'M86 101 Q97 97 108 95'];

export const MOODS: Record<TinselMood, MoodDef> = {
  welcome: { eyes: 'arcs', brows: WELCOME_BROWS, mouth: WELCOME_MOUTH, tilt: -6, hat: 'rest', extras: [], bodyArms: 'down', bustArms: 'none' },
  wave: { eyes: 'arcs', brows: WELCOME_BROWS, mouth: WELCOME_MOUTH, tilt: -6, hat: 'rest', extras: [], bodyArms: 'wave', bustArms: 'wave' },
  smug: {
    eyes: 'half',
    look: [2, 2],
    brows: ['M54 96 Q65 89 76 95', 'M86 99 Q96 98 106 97'],
    mouth: { kind: 'line', d: 'M66 138 Q82 144 98 132', tick: 'M98 132 l4 -3' },
    hat: 'perk',
    extras: [],
    bodyArms: 'down',
    bustArms: 'none',
  },
  wink: {
    eyes: 'wink',
    brows: ['M54 97 Q65 93 76 97', 'M86 93 Q97 87 108 93'],
    mouth: { kind: 'line', d: 'M64 134 Q84 148 100 130', tick: 'M100 130 l3 -2' },
    hat: 'perk',
    extras: [],
    bodyArms: 'down',
    bustArms: 'none',
  },
  point: {
    eyes: 'side',
    look: [4, 1],
    brows: ['M54 95 Q65 90 76 95', 'M86 95 Q97 90 108 95'],
    mouth: { kind: 'open', d: 'M72 136 Q82 146 92 136 Z' },
    hat: 'rest',
    extras: [],
    bodyArms: 'point',
    bustArms: 'point',
  },
  snicker: {
    eyes: 'squeeze',
    brows: ['M54 98 Q65 94 76 100', 'M86 100 Q97 94 108 98'],
    mouth: { kind: 'hidden' },
    hat: 'rest',
    extras: ['snickerHand', 'ha'],
    bodyArms: 'snicker',
    bustArms: 'none',
  },
  gleeful: {
    eyes: 'crescent',
    brows: ['M54 98 Q65 90 76 94', 'M86 94 Q97 90 108 98'],
    mouth: { kind: 'open', d: 'M60 132 Q82 156 104 132 Q82 140 60 132 Z', teeth: true },
    hat: 'perk',
    extras: [],
    bodyArms: 'rub',
    bustArms: 'rub',
  },
  judge: {
    eyes: 'judge',
    brows: ['M54 100 L77 98', 'M86 93 Q97 87 108 93'],
    mouth: { kind: 'line', d: 'M70 138 L94 138' },
    hat: 'rest',
    extras: [],
    bodyArms: 'judge',
    bustArms: 'none',
  },
  shock: {
    eyes: 'wide',
    brows: ['M54 92 Q65 86 76 91', 'M86 91 Q97 86 108 92'],
    mouth: { kind: 'O' },
    hat: 'flip',
    extras: ['ticks'],
    bodyArms: 'up',
    bustArms: 'none',
  },
  celebrate: { eyes: 'arcs', brows: WELCOME_BROWS, mouth: WELCOME_MOUTH, hat: 'perk', extras: ['confetti'], bodyArms: 'up', bustArms: 'up' },
  sulk: {
    eyes: 'down',
    look: [-4, 0],
    brows: SULK_BROWS,
    mouth: { kind: 'line', d: 'M72 141 Q82 137 92 141' },
    hat: 'droop',
    extras: ['storm'],
    bodyArms: 'crossed',
    bustArms: 'crossed',
  },
  disappointed: {
    eyes: 'down',
    brows: SULK_BROWS,
    mouth: { kind: 'line', d: 'M68 142 Q82 134 96 142' },
    hat: 'droop',
    extras: [],
    bodyArms: 'down',
    bustArms: 'none',
  },
  asleep: {
    eyes: 'closed',
    brows: ['M55 99 Q65 97 75 99', 'M87 99 Q97 97 107 99'],
    mouth: { kind: 'line', d: 'M74 140 Q82 144 90 140' },
    hat: 'droop',
    extras: ['zzz'],
    bodyArms: 'down',
    bustArms: 'none',
  },
  bored: {
    eyes: 'flat',
    look: [0, 2],
    brows: ['M54 99 L76 99', 'M86 99 L108 99'],
    mouth: { kind: 'line', d: 'M70 140 L92 139' },
    hat: 'rest',
    extras: [],
    bodyArms: 'chin',
    bustArms: 'chin',
  },
  panic: {
    eyes: 'tiny',
    brows: ['M54 91 Q65 87 76 93', 'M86 93 Q97 87 108 91'],
    mouth: { kind: 'line', d: 'M66 140 q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0' },
    hat: 'flip',
    extras: ['sweat'],
    bodyArms: 'phone',
    bustArms: 'phone',
  },
  writing: {
    eyes: 'down',
    brows: ['M54 97 Q65 93 76 97', 'M86 97 Q97 93 108 97'],
    mouth: { kind: 'line', d: 'M74 139 Q82 142 90 139', tongue: 'M90 139 q3 1 3 4' },
    hat: 'rest',
    extras: [],
    bodyArms: 'writing',
    bustArms: 'writing',
  },
  dance: { eyes: 'arcs', brows: WELCOME_BROWS, mouth: WELCOME_MOUTH, hat: 'perk', extras: [], bodyArms: 'up', bustArms: 'up' },
};

/** The "talk" mouth (spec 5.3 Idle): point's open mouth. */
export const TALK_MOUTH = 'M72 136 Q82 146 92 136 Z';

/* ------------------------------------------------------------------ head */
export const P = {
  earL: 'M47 106 C34 100 18 86 6 70 C14 92 28 112 49 122 Z',
  earR: 'M115 106 C128 100 144 86 156 70 C148 92 134 112 113 122 Z',
  earLin: 'M44 110 C34 104 24 96 16 86 C24 100 33 110 46 116 Z',
  earRin: 'M118 110 C128 104 138 96 146 86 C138 100 129 110 116 116 Z',
  head: 'M44 100 C44 78 60 70 80 70 C102 70 118 80 118 104 C118 134 102 152 80 152 C58 152 44 132 44 100 Z',
  jaw: 'M118 104 C118 134 102 152 80 152 C92 146 106 132 108 112 Z',
  brimShade: 'M45 90 C60 84 102 84 117 90 C116 93 115 95 114 97 C98 90 64 90 48 97 C46 95 45 92 45 90 Z',
  nose: 'M78 114 C82 121 88 125 95 127 C90 131 83 131 78 127 C76 123 76 118 78 114 Z',
  nostril: 'M99 128 q3 -1 4 -4',
  hat: 'M36 80 C40 46 58 18 92 4 C110 -4 128 -4 140 6 C150 14 150 26 142 32 C138 20 128 16 118 20 C104 28 102 50 126 78 Z',
  hatShade:
    'M92 4 C110 -4 128 -4 140 6 C150 14 150 26 142 32 C138 20 128 16 118 20 C104 28 102 50 126 78 L104 78 C92 56 94 30 108 14 C100 12 96 8 92 4 Z',
  hatHi: 'M48 72 C54 50 66 32 84 18',
  band: 'M33 78 C58 67 104 67 129 78 L127 90 C102 79 60 79 35 90 Z',
  piping: 'M36 86 C60 76 102 76 127 86',
  cheekDabs: 'M57 125 l1.5 -1.5 M104 125 l1.5 -1.5',
  teeth: 'M66 136 Q82 141 98 136 L98 139 Q82 144 66 139 Z',
  snickerHand: 'M64 146 C64 136 76 132 88 134 C98 136 100 146 92 152 C84 156 70 156 64 146 Z',
  snickerKnuckles: 'M72 140 l14 0 M72 145 l14 0',
  sweat: 'M122 92 q5 8 0 12 q-5 -4 0 -12 Z',
} as const;

export const FRECKLES: [number, number][] = [
  [52, 124],
  [57, 121],
  [60, 126],
  [103, 124],
  [108, 121],
  [110, 126],
];

/** Hat dial about (81,80) (spec 5.3). */
export const HAT_DIAL: Record<TinselHat, number> = { rest: 0, perk: -5, droop: 8, flip: 0 };

/* ------------------------------------------------------------------ bust body */
export const BUST = {
  tunic: 'M30 222 C30 188 48 166 81 166 C114 166 132 188 132 222 Z',
  tunicLine: 'M30 222 C30 188 48 166 81 166 C114 166 132 188 132 222',
  tunicShade: 'M96 168 C116 172 132 190 132 222 L104 222 C106 200 104 182 96 168 Z',
  collar: 'M48 150 L58 170 L66 156 L74 176 L81 158 L88 176 L96 156 L104 170 L114 150 Z',
} as const;

/* ------------------------------------------------------------------ full body */
export const BODY = {
  tunic: 'M54 172 C44 190 38 228 34 262 L128 262 C124 228 118 190 108 172 Z',
  tunicLine: 'M54 172 C44 190 38 228 34 262 L128 262 C124 228 118 190 108 172',
  tunicShade: 'M98 174 C112 192 120 226 128 262 L106 262 C106 226 104 196 98 174 Z',
  hem: 'M34 262 L42 252 L50 262 L58 252 L66 262 L74 252 L81 262 L88 252 L96 262 L104 252 L112 262 L120 252 L128 262 Z',
  hemLine: 'M34 262 L42 252 L50 262 L58 252 L66 262 L74 252 L81 262 L88 252 L96 262 L104 252 L112 262 L120 252 L128 262',
  stripesL: 'M60 270h13v6h-13z M60 284h13v6h-13z',
  stripesR: 'M89 270h13v6h-13z M89 284h13v6h-13z',
  shoeL: 'M56 298 h20 v10 h-22 c-10 0 -16 -6 -14 -14 c3 4 8 5 16 4 z',
  shoeR: 'M106 298 h-20 v10 h22 c10 0 16 -6 14 -14 c-3 4 -8 5 -16 4 z',
} as const;

export interface ArmDef {
  d: string;
  hand: [number, number];
  /** Hand construction: plain mitten (tested), pointing finger, closed fist, or none (hidden by a prop). */
  kind?: 'mitten' | 'point' | 'fist' | 'none';
  /** Drawn in front of the other arm (crossed arms). */
  front?: boolean;
  /** The hand (and a receiver it holds) is drawn over the head: phone to the ear, the magnifier grip. */
  overHead?: boolean;
}

export interface ArmPair {
  L?: ArmDef;
  R?: ArmDef;
  /** Held prop drawn with this arm set. */
  item?: 'receiver' | 'clipboard' | 'magnifierHold';
}

const DOWN_L: ArmDef = { d: 'M56 180 C48 196 44 212 44 226', hand: [44, 230] };
const DOWN_R: ArmDef = { d: 'M106 180 C114 196 118 212 118 226', hand: [118, 230] };
const WAVE_R: ArmDef = { d: 'M106 180 C124 172 134 150 136 128', hand: [137, 122] };

/** Full-body arms (viewBox 0 -8 162 322). Down, wave and up are the tested constructions. */
export const BODY_ARMS: Record<Exclude<ArmSet, 'none'>, ArmPair> = {
  down: { L: DOWN_L, R: DOWN_R },
  wave: { L: DOWN_L, R: WAVE_R },
  up: {
    L: { d: 'M56 180 C40 168 30 148 26 126', hand: [25, 120] },
    R: { d: 'M106 180 C122 168 132 148 136 126', hand: [137, 120] },
  },
  point: { L: DOWN_L, R: { d: 'M106 180 C122 178 134 172 143 167', hand: [146, 165], kind: 'point' } },
  crossed: {
    L: { d: 'M57 182 C46 196 50 210 64 208 C78 206 92 200 104 194', hand: [104, 194], kind: 'none' },
    R: { d: 'M105 182 C116 196 112 210 98 208 C84 206 70 200 60 194', hand: [61, 194], front: true },
  },
  phone: { L: DOWN_L, R: { d: 'M106 180 C122 172 126 150 114 132', hand: [112, 128], overHead: true }, item: 'receiver' },
  rub: {
    L: { d: 'M56 180 C44 194 50 208 72 206', hand: [75, 204] },
    R: { d: 'M106 180 C118 194 112 208 90 206', hand: [87, 204], front: true },
  },
  chin: { L: DOWN_L, R: { d: 'M106 180 C122 198 112 210 100 190 C96 180 92 170 90 162', hand: [89, 158], kind: 'fist', front: true } },
  judge: { L: DOWN_L, R: { d: 'M106 180 C122 176 128 160 121 146', hand: [119, 142], overHead: true }, item: 'magnifierHold' },
  snicker: { L: DOWN_L, R: { d: 'M106 180 C120 174 112 160 96 154', hand: [96, 154], kind: 'none' } },
  writing: {
    L: { d: 'M56 180 C44 192 44 206 54 212', hand: [56, 211] },
    R: { d: 'M106 180 C118 194 112 206 96 204', hand: [93, 202] },
    item: 'clipboard',
  },
};

/** Bust arms (viewBox 0 -8 162 230): the shoulders sit on the tunic dome. */
export const BUST_ARMS: Partial<Record<ArmSet, ArmPair>> = {
  wave: { R: { d: 'M121 196 C136 186 142 162 138 140', hand: [138, 133] } },
  up: {
    L: { d: 'M41 196 C26 186 20 162 24 140', hand: [24, 133] },
    R: { d: 'M121 196 C136 186 142 162 138 140', hand: [138, 133] },
  },
  point: { R: { d: 'M119 194 C130 186 138 178 144 172', hand: [146, 170], kind: 'point' } },
  crossed: {
    L: { d: 'M40 200 C46 214 64 214 86 206 C96 202 106 198 114 196', hand: [114, 196], kind: 'none' },
    R: { d: 'M122 200 C116 214 98 214 76 206 C66 202 56 198 48 196', hand: [48, 196], front: true },
  },
  phone: { R: { d: 'M121 200 C138 186 134 156 118 136', hand: [116, 131], overHead: true }, item: 'receiver' },
  rub: {
    L: { d: 'M40 202 C46 212 60 214 74 208', hand: [76, 206] },
    R: { d: 'M122 202 C116 212 102 214 88 208', hand: [86, 206], front: true },
  },
  chin: { L: { d: 'M50 228 C54 206 66 184 80 168', hand: [82, 161], kind: 'fist' } },
  writing: {
    L: { d: 'M40 204 C44 214 52 216 58 214', hand: [59, 212] },
    R: { d: 'M122 204 C116 214 104 214 94 208', hand: [92, 205] },
    item: 'clipboard',
  },
};

/* ------------------------------------------------------------------ extras */

/** 12 paper confetti squares around the head: [x, y, rotation, colour index]. */
export const CONFETTI: [number, number, number, number][] = [
  [14, 22, 18, 0],
  [30, 4, -24, 1],
  [8, 52, 40, 2],
  [24, 36, -10, 0],
  [62, -4, 30, 2],
  [150, 52, -32, 0],
  [156, 98, 12, 1],
  [138, 64, 50, 2],
  [10, 132, -18, 1],
  [148, 130, 22, 0],
  [40, 16, 64, 1],
  [158, 8, -40, 2],
];

export const SHOCK_TICKS = 'M30 62 L19 56 M36 50 L28 40 M46 42 L42 30';

/** Storm scribble above-left of the hat (sulk). */
export const STORM = {
  cloud: 'M6 30 C1 26 4 18 11 20 C12 12 23 10 27 16 C33 12 41 17 38 24 C44 27 41 35 34 34 C31 39 22 39 19 35 C14 39 6 37 6 30 Z',
  spiral: 'M22 26 C20 24 22 21 25 22 C29 23 28 29 23 29 C17 29 16 21 21 19 C27 17 33 22 31 28',
  bolt: 'M18 38 L14 46 L19 46 L15 55',
};
