import { mulberry32 } from '../../art/geometry';
import { CHIMNEY_COPY as C } from './copy';

/*
 * THE CHIMNEY DROP simulation (spec 8.3, Cabinet 1). Pure TypeScript, no React, no DOM.
 * Every number in the mechanics table lives in TUNING. Objects are pooled and reused, so a
 * running round allocates nothing per frame. All timing runs on simulation time (s.t), which
 * stops when the loop pauses (document.hidden), so banners, tapes and scrolls pause with it.
 */

export type SackMode = 'steady' | 'sluggish' | 'buttery' | 'backwards';
export type SantaFace = 'weary' | 'stern' | 'hoho' | 'surprised';
export type LayoutMode = 'wide' | 'narrow';
export type SimPhase = 'ready' | 'countdown' | 'playing' | 'result';

export interface Dims {
  mode: LayoutMode;
  /** Logical canvas size. */
  W: number;
  H: number;
  /** Nominal present size in logical px. */
  item: number;
  sackW: number;
  sackH: number;
  /** The sack mouth: an item crossing this line over the mouth is caught. */
  lineY: number;
  /** The snowy ridge of the front roof (missed items land here). */
  roofY: number;
}

/** Logical canvas 720x440 at container widths of 600 px and up, 360x480 below (spec 8.3). */
export const DIMS: Record<LayoutMode, Dims> = {
  wide: { mode: 'wide', W: 720, H: 440, item: 38, sackW: 112, sackH: 76, lineY: 327, roofY: 390 },
  narrow: { mode: 'narrow', W: 360, H: 480, item: 32, sackW: 86, sackH: 62, lineY: 377, roofY: 428 },
};

export const TUNING = {
  round: 30,
  lives: 3,
  countdown: 2.1,
  spawnMin: 0.42,
  spawnMax: 0.72,
  spawnRamp: 0.3,
  fallMin: 1.5,
  fallMax: 2.4,
  /** Keys move the sack at 0.78 canvas widths per second. */
  sackSpeed: 0.78,
  /** The pointer is followed directly; this cap only smooths the catch-up after a sensitivity change. */
  pointerCatchUp: 3.4,
  /** present, slow-poke, coal, coal in a trench coat, golden. */
  mix: [0.6, 0.1, 0.16, 0.08, 0.06] as const,
  goldReal: 0.3,
  flipChance: 0.28,
  flipMin: 0.28,
  flipMax: 0.55,
  wiggle: 0.35,
  flipVxMin: 0.15,
  flipVxMax: 0.26,
  strokes: 0.4,
  trenchSpeed: 1.15,
  trenchPuff: 0.9,
  slowStop: 0.8,
  slowAfter: 1.4,
  sluggishEveryMin: 6,
  sluggishEveryMax: 9,
  sluggishChance: 0.65,
  sluggishDur: 1.6,
  sluggishMul: 0.38,
  sluggishMax: 4,
  butteryMin: 8,
  butteryMax: 12,
  butteryDur: 1.5,
  butteryMul: 1.8,
  backwardsMin: 16,
  backwardsMax: 20,
  backwardsDur: 2.0,
  backwardsAnnounce: 1,
  bannerAt: 12,
  bannerFlip: 1.6,
  bannerHold: 1.8,
  santaWindows: [
    [6, 9],
    [17, 21],
  ] as const,
  santaCoalMax: 3,
  santaShow: 2.6,
  proofEvery: 4,
  proofMax: 6,
  proofShow: 1.2,
  mercyAt: 20,
  mercyScore: 80,
  mercyPresent: 1.2,
  mercyCoal: 0.7,
} as const;

export const K_PRESENT = 0;
export const K_SLOW = 1;
export const K_COAL = 2;
export const K_TRENCH = 3;
export const K_GOLD = 4;

/** Number of present looks the art module draws (palette pairs x shapes). */
export const PRESENT_LOOKS = 12;
export const TRENCH_LOOKS = 2;

export const F_SCORE = 0;
export const F_GOLD = 1;
export const F_BIG = 2;
export const F_HAND = 3;
export const F_MINUS = 4;

export const P_SNOW = 0;
export const P_SOOT = 1;
export const P_FLECK = 2;

export interface Item {
  on: boolean;
  kind: number;
  x: number;
  y: number;
  prevY: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  look: number;
  real: boolean;
  /** Direction-changer: height at which the wiggle starts (< 0: never). */
  flipY: number;
  flipAt: number;
  flipDone: boolean;
  flipDir: number;
  strokesUntil: number;
  /** Slow-poke: height at which it stops and waves (< 0: never). */
  stopY: number;
  stopUntil: number;
  stopDone: boolean;
  puffAt: number;
  seed: number;
}

export interface Floater {
  on: boolean;
  x: number;
  y: number;
  vy: number;
  age: number;
  life: number;
  delay: number;
  text: string;
  style: number;
  /** Measured text width (0 until first drawn). */
  w: number;
}

export interface Puff {
  on: boolean;
  kind: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
}

export interface Cutout {
  on: boolean;
  x: number;
  y: number;
  age: number;
  life: number;
  spin: number;
}

export interface SimInput {
  left: boolean;
  right: boolean;
  pointerX: number;
  usePointer: boolean;
  anchorSack: number;
  anchorPointer: number;
}

export interface SimStats {
  caught: number;
  missed: number;
  damaged: number;
  coal: number;
  fooled: number;
  goldReal: number;
  goldFake: number;
}

export interface Sim {
  d: Dims;
  rnd: () => number;
  phase: SimPhase;
  t: number;
  cd: number;
  cdShown: number;
  score: number;
  lives: number;
  target: number;
  stats: SimStats;
  spawnIn: number;
  spawned: number;
  items: Item[];
  floaters: Floater[];
  puffs: Puff[];
  cutouts: Cutout[];
  sack: { x: number; vx: number; lean: number };
  input: SimInput;
  mode: SackMode;
  modeUntil: number;
  modeAt: number;
  announcing: boolean;
  sluggishNext: number;
  sluggishCount: number;
  butteryAt: number;
  butteryDone: boolean;
  backwardsAt: number;
  backwardsDone: boolean;
  announced: boolean;
  bannerAt: number;
  bannerStage: number;
  santaTimes: [number, number];
  santaTimedIdx: number;
  santaCoal: number;
  santaHideAt: number;
  santaFaceUntil: number;
  santaLast: number;
  proofCount: number;
  proofHideAt: number;
  presentCatches: number;
  tapeHideAt: number;
  mercy: boolean;
  mercyChecked: boolean;
  lastSec: number;
  weights: [number, number, number, number, number];
  /** Rage given out this round (for tests and the ticket). */
  rage: number;
}

/** Everything the simulation tells the outside world. Implemented once by the React hook. */
export interface SimSink {
  score(score: number): void;
  lives(lives: number): void;
  mode(mode: SackMode): void;
  announce(on: boolean): void;
  banner(stage: 0 | 1 | 2): void;
  tape(text: string | null): void;
  santa(line: string | null): void;
  face(face: SantaFace): void;
  proof(rewrite: string, line: string): void;
  proofHide(): void;
  count(n: number): void;
  started(): void;
  caught(kind: number, real: boolean): void;
  coal(trench: boolean): void;
  rage(amount: number, reason: string): void;
  tick(secondsLeft: number): void;
  ended(won: boolean): void;
}

const POOL_ITEMS = 28;
const POOL_FLOATERS = 14;
const POOL_PUFFS = 48;
const POOL_CUTOUTS = 3;

function makeItem(): Item {
  return {
    on: false, kind: 0, x: 0, y: 0, prevY: 0, vx: 0, vy: 0, rot: 0, vr: 0, look: 0, real: false,
    flipY: -1, flipAt: -1, flipDone: false, flipDir: 1, strokesUntil: -1,
    stopY: -1, stopUntil: -1, stopDone: false, puffAt: -1, seed: 0,
  };
}

export function createSim(d: Dims): Sim {
  const s: Sim = {
    d,
    rnd: mulberry32(1),
    phase: 'ready',
    t: 0,
    cd: 0,
    cdShown: 0,
    score: 0,
    lives: TUNING.lives,
    target: 150,
    stats: { caught: 0, missed: 0, damaged: 0, coal: 0, fooled: 0, goldReal: 0, goldFake: 0 },
    spawnIn: 0,
    spawned: 0,
    items: Array.from({ length: POOL_ITEMS }, makeItem),
    floaters: Array.from({ length: POOL_FLOATERS }, () => ({ on: false, x: 0, y: 0, vy: 0, age: 0, life: 0, delay: 0, text: '', style: 0, w: 0 })),
    puffs: Array.from({ length: POOL_PUFFS }, () => ({ on: false, kind: 0, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 0, r: 0 })),
    cutouts: Array.from({ length: POOL_CUTOUTS }, () => ({ on: false, x: 0, y: 0, age: 0, life: 0, spin: 0 })),
    sack: { x: d.W / 2, vx: 0, lean: 0 },
    input: { left: false, right: false, pointerX: d.W / 2, usePointer: false, anchorSack: d.W / 2, anchorPointer: d.W / 2 },
    mode: 'steady',
    modeUntil: 0,
    modeAt: 0,
    announcing: false,
    sluggishNext: 0,
    sluggishCount: 0,
    butteryAt: 0,
    butteryDone: false,
    backwardsAt: 0,
    backwardsDone: false,
    announced: false,
    bannerAt: 0,
    bannerStage: 0,
    santaTimes: [0, 0],
    santaTimedIdx: 0,
    santaCoal: 0,
    santaHideAt: -1,
    santaFaceUntil: -1,
    santaLast: -1,
    proofCount: 0,
    proofHideAt: -1,
    presentCatches: 0,
    tapeHideAt: -1,
    mercy: false,
    mercyChecked: false,
    lastSec: TUNING.round,
    weights: [...TUNING.mix] as [number, number, number, number, number],
    rage: 0,
  };
  return s;
}

function range(s: Sim, a: number, b: number): number {
  return a + (b - a) * s.rnd();
}

function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}

/** Arm a new round (countdown first). Keeps the pools; resets every counter. */
export function resetRound(s: Sim, seed: number, target: number): void {
  const T = TUNING;
  s.rnd = mulberry32(seed >>> 0);
  s.phase = 'countdown';
  s.t = 0;
  s.cd = T.countdown;
  s.cdShown = 4;
  s.score = 0;
  s.lives = T.lives;
  s.target = target;
  const st = s.stats;
  st.caught = st.missed = st.damaged = st.coal = st.fooled = st.goldReal = st.goldFake = 0;
  s.spawnIn = 0.3;
  s.spawned = 0;
  for (const it of s.items) it.on = false;
  for (const f of s.floaters) f.on = false;
  for (const p of s.puffs) p.on = false;
  for (const c of s.cutouts) c.on = false;
  s.sack.x = s.d.W / 2;
  s.sack.vx = 0;
  s.sack.lean = 0;
  s.input.left = s.input.right = false;
  s.input.anchorSack = s.sack.x;
  s.input.anchorPointer = s.input.pointerX;
  s.mode = 'steady';
  s.modeUntil = 0;
  s.modeAt = 0;
  s.announcing = false;
  s.sluggishNext = range(s, T.sluggishEveryMin, T.sluggishEveryMax);
  s.sluggishCount = 0;
  s.butteryAt = range(s, T.butteryMin, T.butteryMax);
  s.butteryDone = false;
  s.backwardsAt = range(s, T.backwardsMin, T.backwardsMax);
  s.backwardsDone = false;
  s.announced = false;
  s.bannerAt = T.bannerAt + range(s, -0.4, 0.4);
  s.bannerStage = 0;
  s.santaTimes[0] = range(s, T.santaWindows[0][0], T.santaWindows[0][1]);
  s.santaTimes[1] = range(s, T.santaWindows[1][0], T.santaWindows[1][1]);
  s.santaTimedIdx = 0;
  s.santaCoal = 0;
  s.santaHideAt = -1;
  s.santaFaceUntil = -1;
  s.santaLast = -1;
  s.proofCount = 0;
  s.proofHideAt = -1;
  s.presentCatches = 0;
  s.tapeHideAt = -1;
  s.mercy = false;
  s.mercyChecked = false;
  s.lastSec = T.round;
  for (let i = 0; i < 5; i++) s.weights[i] = T.mix[i];
  s.rage = 0;
}

/** Move to a new canvas size between rounds (positions are rescaled so nothing jumps). */
export function setDims(s: Sim, d: Dims): void {
  const kx = d.W / s.d.W;
  s.sack.x *= kx;
  s.input.pointerX *= kx;
  s.input.anchorPointer *= kx;
  s.input.anchorSack *= kx;
  s.d = d;
  s.sack.x = clamp(s.sack.x, d.sackW / 2, d.W - d.sackW / 2);
}

/* ------------------------------------------------------------------ pools */

function addFloater(s: Sim, text: string, style: number, x: number, y: number, delay = 0, life = 1.15): void {
  for (const f of s.floaters) {
    if (f.on) continue;
    f.on = true;
    f.text = text;
    f.style = style;
    f.x = x;
    f.y = y;
    f.vy = style === F_HAND ? -26 : -40;
    f.age = 0;
    f.life = life;
    f.delay = delay;
    f.w = 0;
    return;
  }
}

function addPuff(s: Sim, kind: number, x: number, y: number, vx: number, vy: number, r: number, life: number): void {
  for (const p of s.puffs) {
    if (p.on) continue;
    p.on = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.r = r;
    p.age = 0;
    p.life = life;
    return;
  }
}

function addCutout(s: Sim, x: number, y: number): void {
  for (const c of s.cutouts) {
    if (c.on) continue;
    c.on = true;
    c.x = x;
    c.y = y;
    c.age = 0;
    c.life = 1.6;
    c.spin = s.rnd() < 0.5 ? -1 : 1;
    return;
  }
}

/* --------------------------------------------------------------- spawning */

function spawn(s: Sim): void {
  let it: Item | null = null;
  for (const c of s.items) {
    if (!c.on) {
      it = c;
      break;
    }
  }
  if (!it) return;
  const T = TUNING;
  const d = s.d;
  const w = s.weights;
  let r = s.rnd() * (w[0] + w[1] + w[2] + w[3] + w[4]);
  let kind = 0;
  while (kind < 4 && r >= w[kind]) {
    r -= w[kind];
    kind++;
  }
  const margin = d.item * 0.8;
  it.on = true;
  it.kind = kind;
  it.x = range(s, margin, d.W - margin);
  it.y = -d.item * 0.9;
  it.prevY = it.y;
  it.vx = 0;
  it.vy = (d.lineY - it.y) / range(s, T.fallMin, T.fallMax);
  if (kind === K_TRENCH) it.vy *= T.trenchSpeed;
  it.rot = range(s, -0.3, 0.3);
  it.vr = kind === K_COAL ? range(s, -2.2, 2.2) : range(s, -0.7, 0.7);
  it.look = kind === K_TRENCH ? (s.rnd() * TRENCH_LOOKS) | 0 : (s.rnd() * PRESENT_LOOKS) | 0;
  it.real = kind === K_GOLD && s.rnd() < T.goldReal;
  it.flipY = kind === K_PRESENT && s.rnd() < T.flipChance ? range(s, T.flipMin, T.flipMax) * d.H : -1;
  it.flipAt = -1;
  it.flipDone = false;
  it.flipDir = 1;
  it.strokesUntil = -1;
  it.stopY = kind === K_SLOW ? range(s, 0.2, 0.4) * d.H : -1;
  it.stopUntil = -1;
  it.stopDone = false;
  it.puffAt = kind === K_TRENCH ? s.t + 0.25 : -1;
  it.seed = (s.rnd() * 1000) | 0;
  s.spawned++;
}

/* ------------------------------------------------------------- the sack */

export function setMode(s: Sim, mode: SackMode, dur: number, sink: SimSink): void {
  s.mode = mode;
  s.modeAt = s.t;
  s.modeUntil = s.t + dur;
  s.input.anchorSack = s.sack.x;
  s.input.anchorPointer = s.input.pointerX;
  sink.mode(mode);
}

function moveSack(s: Sim, dt: number): void {
  const T = TUNING;
  const d = s.d;
  const sk = s.sack;
  const inp = s.input;
  const half = d.sackW / 2;
  const mode = s.mode;
  if (dt <= 0) return;
  if (!inp.usePointer) {
    let dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (mode === 'backwards') dir = -dir;
    const mul = mode === 'sluggish' ? T.sluggishMul : mode === 'buttery' ? T.butteryMul : 1;
    const want = dir * T.sackSpeed * d.W * mul;
    if (mode === 'buttery') sk.vx += (want - sk.vx) * Math.min(1, dt * 3);
    else sk.vx = want;
    sk.x += sk.vx * dt;
  } else {
    let desired = inp.pointerX;
    if (mode === 'backwards') desired = inp.anchorSack - (inp.pointerX - inp.anchorPointer);
    else if (mode === 'buttery') desired = inp.anchorSack + T.butteryMul * (inp.pointerX - inp.anchorPointer);
    desired = clamp(desired, half, d.W - half);
    if (mode === 'buttery') {
      sk.vx += (desired - sk.x) * 60 * dt;
      sk.vx *= Math.max(0, 1 - 6.5 * dt);
      sk.x += sk.vx * dt;
    } else {
      const cap = (mode === 'sluggish' ? T.sackSpeed * T.sluggishMul : T.pointerCatchUp) * d.W * dt;
      const delta = clamp(desired - sk.x, -cap, cap);
      sk.x += delta;
      sk.vx = delta / dt;
    }
  }
  if (sk.x < half) {
    sk.x = half;
    if (sk.vx < 0) sk.vx = 0;
  } else if (sk.x > d.W - half) {
    sk.x = d.W - half;
    if (sk.vx > 0) sk.vx = 0;
  }
  const lean = clamp(sk.vx / (d.W * 2.4), -0.16, 0.16);
  sk.lean += (lean - sk.lean) * Math.min(1, dt * 9);
}

/* -------------------------------------------------------------- timeline */

function santaSay(s: Sim, sink: SimSink, face: SantaFace): void {
  const lines = C.santaLines;
  let i = (s.rnd() * lines.length) | 0;
  if (i === s.santaLast) i = (i + 1) % lines.length;
  s.santaLast = i;
  s.santaHideAt = s.t + TUNING.santaShow;
  s.santaFaceUntil = s.t + TUNING.santaShow;
  sink.face(face);
  sink.santa(lines[i]);
}

function timeline(s: Sim, sink: SimSink): void {
  const T = TUNING;
  const t = s.t;

  // Sack sensitivity: the dial turns, the lamp blinks; never two at once.
  if (s.mode !== 'steady' && t >= s.modeUntil) {
    s.mode = 'steady';
    s.modeAt = t;
    s.input.anchorSack = s.sack.x;
    s.input.anchorPointer = s.input.pointerX;
    sink.mode('steady');
  }
  if (!s.announced && t >= s.backwardsAt - T.backwardsAnnounce) {
    s.announced = true;
    s.announcing = true;
    sink.announce(true);
    sink.tape(C.tapes.announce);
    s.tapeHideAt = -1;
  }
  if (!s.backwardsDone && t >= s.backwardsAt) {
    s.backwardsDone = true;
    s.announcing = false;
    sink.announce(false);
    setMode(s, 'backwards', T.backwardsDur, sink);
    sink.tape(C.tapes.backwards);
    s.tapeHideAt = t + T.backwardsDur;
    s.rage += 1;
    sink.rage(1, 'Controls inverted');
  }
  if (!s.butteryDone && t >= s.butteryAt && s.mode === 'steady' && !s.announcing) {
    s.butteryDone = true;
    setMode(s, 'buttery', T.butteryDur, sink);
    sink.tape(C.tapes.buttery);
    s.tapeHideAt = t + T.butteryDur;
    s.rage += 1;
    sink.rage(1, 'Turbo mode');
  }
  if (s.sluggishCount < T.sluggishMax && t >= s.sluggishNext) {
    const clashButtery = !s.butteryDone && t + T.sluggishDur > s.butteryAt - 0.2;
    const clashBackwards = !s.backwardsDone && t + T.sluggishDur > s.backwardsAt - T.backwardsAnnounce - 0.2;
    if (s.mode !== 'steady' || s.announcing || clashButtery || clashBackwards) {
      s.sluggishNext = t + 0.5;
    } else {
      s.sluggishNext = t + range(s, T.sluggishEveryMin, T.sluggishEveryMax);
      if (s.rnd() < T.sluggishChance) {
        s.sluggishCount++;
        setMode(s, 'sluggish', T.sluggishDur, sink);
        sink.tape(C.tapes.sluggish);
        s.tapeHideAt = t + T.sluggishDur;
        s.rage += 1;
        sink.rage(1, 'The sack got sluggish');
      }
    }
  }

  // DOUBLE POINTS ACTIVATED, then "...for Santa. Not you." (once).
  if (s.bannerStage === 0 && t >= s.bannerAt) {
    s.bannerStage = 1;
    sink.banner(1);
    s.rage += 1;
    sink.rage(1, 'Double points (for Santa)');
  } else if (s.bannerStage === 1 && t >= s.bannerAt + T.bannerFlip) {
    s.bannerStage = 2;
    sink.banner(2);
    s.santaFaceUntil = t + T.bannerHold;
    sink.face('hoho');
  } else if (s.bannerStage === 2 && t >= s.bannerAt + T.bannerFlip + T.bannerHold) {
    s.bannerStage = 3;
    sink.banner(0);
  }

  // Santa's timed remarks (2) at 6 to 9 s and 17 to 21 s.
  if (s.santaTimedIdx < 2 && t >= s.santaTimes[s.santaTimedIdx]) {
    s.santaTimedIdx++;
    if (s.santaHideAt < 0) santaSay(s, sink, 'weary');
  }

  // Silent mercy at 20 s.
  if (!s.mercyChecked && t >= T.mercyAt) {
    s.mercyChecked = true;
    if (s.score < T.mercyScore) {
      s.mercy = true;
      s.weights[0] *= T.mercyPresent;
      s.weights[1] *= T.mercyPresent;
      s.weights[2] *= T.mercyCoal;
      s.weights[3] *= T.mercyCoal;
    }
  }

  // Hide timers.
  if (s.santaHideAt >= 0 && t >= s.santaHideAt) {
    s.santaHideAt = -1;
    sink.santa(null);
  }
  if (s.santaFaceUntil >= 0 && t >= s.santaFaceUntil) {
    s.santaFaceUntil = -1;
    sink.face('weary');
  }
  if (s.proofHideAt >= 0 && t >= s.proofHideAt) {
    s.proofHideAt = -1;
    sink.proofHide();
  }
  if (s.tapeHideAt >= 0 && t >= s.tapeHideAt) {
    s.tapeHideAt = -1;
    sink.tape(null);
  }
}

/* ----------------------------------------------------------------- items */

function catchItem(s: Sim, it: Item, dx: number, sink: SimSink): void {
  const T = TUNING;
  const d = s.d;
  const st = s.stats;
  it.on = false;
  const fy = d.lineY - d.item * 0.9;
  switch (it.kind) {
    case K_PRESENT:
    case K_SLOW: {
      s.score += 10;
      st.caught++;
      if (dx > d.sackW * 0.3) st.damaged++;
      s.presentCatches++;
      addFloater(s, C.float.present, F_SCORE, it.x, fy);
      for (let k = 0; k < 5; k++) addPuff(s, P_FLECK, it.x + (k - 2) * 5, d.lineY - 4, (k - 2) * 26, -90 - s.rnd() * 70, 2.2, 0.45);
      sink.caught(it.kind, false);
      sink.score(s.score);
      if (s.presentCatches % T.proofEvery === 0 && s.proofCount < T.proofMax) {
        const lines = C.scoreLines;
        const rw = C.rewrites;
        sink.proof(rw[s.proofCount % rw.length], lines[(s.rnd() * lines.length) | 0]);
        s.proofCount++;
        s.proofHideAt = s.t + T.proofShow;
      }
      break;
    }
    case K_GOLD: {
      if (it.real) {
        s.score += 40;
        st.goldReal++;
        addFloater(s, C.float.goldReal, F_GOLD, it.x, fy, 0, 1.5);
        s.santaFaceUntil = s.t + 1.4;
        sink.face('surprised');
        sink.caught(K_GOLD, true);
      } else {
        s.score += 1;
        st.goldFake++;
        addFloater(s, C.float.goldFake, F_BIG, it.x, fy, 0, 0.75);
        addFloater(s, C.float.goldFakeAfter, F_HAND, it.x, fy - 6, 0.65, 1.6);
        addCutout(s, it.x, d.lineY - d.item * 1.2);
        s.rage += 2;
        sink.rage(2, 'Fake bonus');
        sink.caught(K_GOLD, false);
      }
      sink.score(s.score);
      break;
    }
    default: {
      // Coal, plain or in a trench coat: one candle goes out.
      const trench = it.kind === K_TRENCH;
      s.lives = Math.max(0, s.lives - 1);
      st.coal++;
      if (trench) {
        st.fooled++;
        addFloater(s, C.float.trench, F_HAND, it.x, fy, 0, 1.7);
        s.rage += 2;
        sink.rage(2, 'Coal in a trench coat');
      } else {
        addFloater(s, C.float.coal, F_MINUS, it.x, fy);
      }
      for (let k = 0; k < 6; k++) addPuff(s, P_SOOT, it.x + (k - 2.5) * 6, d.lineY - 6, (k - 2.5) * 18, -50 - s.rnd() * 40, 5 + s.rnd() * 3, 0.8);
      sink.lives(s.lives);
      sink.coal(trench);
      if (s.santaCoal < T.santaCoalMax && s.lives > 0) {
        s.santaCoal++;
        santaSay(s, sink, 'stern');
      }
    }
  }
}

function updateItems(s: Sim, dt: number, sink: SimSink): void {
  const T = TUNING;
  const d = s.d;
  const t = s.t;
  const half = d.item * 0.5;
  const catchHalf = d.sackW * 0.4 + d.item * 0.3;
  const landY = d.roofY + 8;
  for (const it of s.items) {
    if (!it.on) continue;
    it.prevY = it.y;
    let hold = false;
    if (it.stopY >= 0 && !it.stopDone) {
      if (it.stopUntil < 0 && it.y >= it.stopY) it.stopUntil = t + T.slowStop;
      if (it.stopUntil >= 0) {
        if (t >= it.stopUntil) {
          it.stopDone = true;
          it.vy *= T.slowAfter;
        } else {
          hold = true;
        }
      }
    }
    if (it.flipY >= 0 && !it.flipDone) {
      if (it.flipAt < 0 && it.y >= it.flipY) it.flipAt = t;
      if (it.flipAt >= 0 && t >= it.flipAt + T.wiggle) {
        it.flipDone = true;
        it.flipDir = s.rnd() < 0.5 ? -1 : 1;
        it.vx = it.flipDir * range(s, T.flipVxMin, T.flipVxMax) * d.W;
        it.strokesUntil = t + T.strokes;
      }
    }
    if (hold) {
      it.rot *= Math.max(0, 1 - dt * 8);
    } else {
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.rot += it.vr * dt;
    }
    if (it.x < half) {
      it.x = half;
      it.vx = Math.abs(it.vx);
      it.flipDir = 1;
    } else if (it.x > d.W - half) {
      it.x = d.W - half;
      it.vx = -Math.abs(it.vx);
      it.flipDir = -1;
    }
    if (it.puffAt >= 0 && t >= it.puffAt) {
      it.puffAt = t + T.trenchPuff;
      addPuff(s, P_SOOT, it.x + d.item * 0.25, it.y - d.item * 0.45, 8, -34, 4.5, 0.85);
      addPuff(s, P_SOOT, it.x + d.item * 0.05, it.y - d.item * 0.6, -6, -42, 3.4, 0.7);
    }
    if (it.prevY < d.lineY && it.y >= d.lineY && Math.abs(it.x - s.sack.x) <= catchHalf) {
      catchItem(s, it, Math.abs(it.x - s.sack.x), sink);
      if (s.lives <= 0) return;
      continue;
    }
    if (it.y >= landY) {
      it.on = false;
      if (it.kind === K_PRESENT || it.kind === K_SLOW) s.stats.missed++;
      for (let k = 0; k < 3; k++) addPuff(s, P_SNOW, it.x + (k - 1) * 9, d.roofY + 4, (k - 1) * 30, -24 - k * 6, 6 + k * 1.5, 0.55);
    }
  }
}

function updateFx(s: Sim, dt: number): void {
  for (const f of s.floaters) {
    if (!f.on) continue;
    if (f.delay > 0) {
      f.delay -= dt;
      continue;
    }
    f.age += dt;
    f.y += f.vy * dt;
    if (f.age >= f.life) f.on = false;
  }
  for (const p of s.puffs) {
    if (!p.on) continue;
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === P_FLECK) p.vy += 420 * dt;
    if (p.age >= p.life) p.on = false;
  }
  for (const c of s.cutouts) {
    if (!c.on) continue;
    c.age += dt;
    c.y += (c.age < 0.35 ? -60 : 22) * dt;
    if (c.age >= c.life) c.on = false;
  }
}

/** Advance the simulation by dt seconds. */
export function step(s: Sim, dt: number, sink: SimSink): void {
  const T = TUNING;
  if (s.phase === 'countdown') {
    s.cd -= dt;
    const n = s.cd > 0 ? Math.ceil(s.cd / (T.countdown / 3)) : 0;
    if (n !== s.cdShown) {
      s.cdShown = n;
      sink.count(n);
    }
    moveSack(s, dt);
    updateFx(s, dt);
    if (s.cd <= 0) {
      s.phase = 'playing';
      sink.started();
    }
    return;
  }
  if (s.phase !== 'playing') {
    updateFx(s, dt);
    return;
  }
  s.t += dt;
  const sec = Math.max(0, Math.ceil(T.round - s.t));
  if (sec !== s.lastSec) {
    s.lastSec = sec;
    sink.tick(sec);
  }
  timeline(s, sink);
  moveSack(s, dt);
  s.spawnIn -= dt;
  if (s.spawnIn <= 0 && s.t < T.round - 0.6) {
    s.spawnIn = range(s, T.spawnMin, T.spawnMax) * (1 - (T.spawnRamp * s.t) / T.round);
    spawn(s);
  }
  updateItems(s, dt, sink);
  updateFx(s, dt);
  if (s.lives <= 0) finish(s, false, sink);
  else if (s.t >= T.round) finish(s, s.score >= s.target, sink);
}

function finish(s: Sim, won: boolean, sink: SimSink): void {
  s.phase = 'result';
  s.input.left = s.input.right = false;
  s.mode = 'steady';
  s.announcing = false;
  sink.ended(won);
}
