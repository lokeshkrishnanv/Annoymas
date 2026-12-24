import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useReducedMotionPref, isReducedMotion } from '../../core/motion';
import type { GameEvents, GameProps, GameResult } from '../types';
import { GIFT, GingerbreadCookie, GiftArt, JarBack, JarFront, PaperBurst, STAGE_H, STAGE_W, STRIPS, TWINE_ENDS, Turntable, giftAnchor, type GiftParts } from './art';
import { FORM_LID_1, FORM_LID_3, JUDGE_LINES, JUDGE_SPECIAL, L07_PLAN, RAGE_REASONS, VISE_COPY } from './copy';
import { GiftPips, InstructionCard, RevealJam, TapeMeasure, TimerDial, ViseTicket, createProgressStore, type ViseTicketContent } from './hud';
import {
  FINAL_TICK_S,
  GIFT_SCALES,
  RETIE_AT,
  RETIE_CHANCE,
  SNAPBACK_CHANCE,
  SNAPBACK_MAX,
  SNAPBACK_MS,
  STEP_NEEDS,
  STEP_TOTAL,
  VISE_DURATION_MS,
  WRONG_SHAKE_MS,
  isCorrectPart,
  paddleScore,
  stepPercent,
  viseScore,
  viseTitle,
  type GiftIndex,
  type VisePart,
  type ViseStep,
} from './logic';
import { MiniJudge, type JudgeMood, type JudgePaddles } from './MiniJudge';

/*
 * Cabinet 3, THE WRAPPING VISE (spec 8.3). Three nested gifts under a Frost bell jar on a brass turntable.
 * Talks to the world only through GameEvents. Async continuations (timers, confirms, the L07 loader) carry a
 * round token, so nothing from an old or lost round can act on the next one. Time and score are frozen from
 * refs the moment the final lid is committed; the reveal loader runs with the game clock stopped.
 */

export type VisePhase = 'ready' | 'playing' | 'revealing' | 'won' | 'lost';

export interface ViseGameProps extends GameProps {
  /** Start the round on mount (the room already took the cookie). Default false: the start key shows. */
  autoStart?: boolean;
  /** Round length in ms. Default 75 000. For tests and the gallery only. */
  durationMs?: number;
  /** Random source for re-ties, snap-backs and paddles. Default Math.random. For tests only. */
  rng?: () => number;
  /** Render the typed instruction card in its brass holder. Default true (turn off if the CabinetFrame draws it). */
  showCard?: boolean;
  /** Render the "Step away from the machine" plate. Default true (turn off if the CabinetFrame draws it). */
  showExit?: boolean;
  /** Draw the result ticket with the arcade's ResultTicket instead of the vise's own. */
  renderTicket?: (ticket: ViseTicketContent, actions: { again: () => void; exit: () => void }) => ReactNode;
  className?: string;
}

type Lock = null | 'anim' | 'form';

interface VS {
  phase: VisePhase;
  gift: GiftIndex;
  step: ViseStep;
  count: number;
  done: number;
  extra: number;
  // visuals
  bowAngle: number;
  tugKey: number;
  retieKey: number;
  peeled: boolean[];
  knots: number;
  twineEnd: 'l' | 'r';
  ribbon: 'on' | 'leaving' | 'off';
  lid: 'on' | 'lift' | 'leaving' | 'off';
  stamped: boolean;
  burstKey: number;
  hopKey: number;
  joltKey: number;
  jolt: boolean;
  turnKey: number;
  swap: null | 'rise' | 'drop';
  jar: 'up' | 'down';
  cookie: boolean;
  // caps
  retieUsed: boolean;
  snapbacks: number;
  forms: number;
  fakeUsed: boolean;
  form1Done: boolean;
  lock: Lock;
  // words and the judge
  status: string;
  statusKey: number;
  mood: JudgeMood;
  paddles: JudgePaddles | null;
  paddleKey: number;
  line: string | null;
  lineKey: number;
  shownDone: number;
  snapping: boolean;
  walking: boolean;
  facing: 'left' | 'right';
  // the end
  score: number;
  ticket: ViseTicketContent | null;
}

const fresh = (): VS => ({
  phase: 'ready',
  gift: 0,
  step: 'inspect',
  count: 0,
  done: 0,
  extra: 0,
  bowAngle: 0,
  tugKey: 0,
  retieKey: 0,
  peeled: [false, false, false],
  knots: 3,
  twineEnd: 'l',
  ribbon: 'on',
  lid: 'on',
  stamped: false,
  burstKey: 0,
  hopKey: 0,
  joltKey: 0,
  jolt: false,
  turnKey: 0,
  swap: null,
  jar: 'down',
  cookie: false,
  retieUsed: false,
  snapbacks: 0,
  forms: 0,
  fakeUsed: false,
  form1Done: false,
  lock: null,
  status: '',
  statusKey: 0,
  mood: 'smug',
  paddles: null,
  paddleKey: 0,
  line: null,
  lineKey: 0,
  shownDone: 0,
  snapping: false,
  walking: false,
  facing: 'right',
  score: 0,
  ticket: null,
});

/** Fresh per-gift visual state when the next gift arrives. */
const giftReset = (gift: GiftIndex): Partial<VS> => ({
  gift,
  step: 'inspect',
  count: 0,
  bowAngle: 0,
  tugKey: 0,
  peeled: [false, false, false],
  knots: 3,
  twineEnd: 'l',
  ribbon: 'on',
  lid: 'on',
  stamped: false,
  swap: null,
});

interface HitBox {
  part: VisePart;
  label: string;
  /** Local gift units. */
  x: number;
  y: number;
  w: number;
  h: number;
}

const LID_TOP = -GIFT.h - GIFT.lift;
const LID_BOT = LID_TOP + GIFT.lidH;

function hitBoxes(s: VS): HitBox[] {
  const inv = 1 / GIFT_SCALES[s.gift];
  const boxes: HitBox[] = [{ part: 'box', label: 'Poke the box', x: -2, y: LID_BOT, w: GIFT.w + GIFT.dx + 4, h: -LID_BOT + 3 }];
  if (s.lid === 'on' || s.lid === 'lift') boxes.push({ part: 'lid', label: s.gift === 2 ? 'Open the final lid' : 'Open the lid', x: -GIFT.over - 1, y: LID_TOP - GIFT.dy, w: GIFT.w + GIFT.over * 2 + GIFT.dx + 2, h: GIFT.lidH + GIFT.dy });
  if (s.ribbon === 'on') {
    if (s.gift === 0) boxes.push({ part: 'bow', label: 'Tug the bow', x: 45, y: LID_TOP - GIFT.dy - 40, w: 116, h: 70 });
    if (s.gift === 1)
      STRIPS.forEach((st, i) => {
        if (!s.peeled[i]) boxes.push({ part: `strip-${i}` as VisePart, label: `Peel tape strip ${i + 1}`, x: st.x - 16, y: LID_BOT - 33, w: 32, h: 66 });
      });
    if (s.gift === 2) {
      const tw = 54 * inv;
      const th = 50 * inv;
      boxes.push({ part: 'twine-l', label: 'Pull the left end of the twine', x: TWINE_ENDS.l.x - tw / 2, y: TWINE_ENDS.l.y - 6 * inv, w: tw, h: th });
      boxes.push({ part: 'twine-r', label: 'Pull the right end of the twine', x: TWINE_ENDS.r.x - tw / 2, y: TWINE_ENDS.r.y - 6 * inv, w: tw, h: th });
    }
  }
  return boxes;
}

const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, '0');

export function ViseGame({
  events,
  lossStreak,
  best,
  onExit,
  autoStart = false,
  durationMs = VISE_DURATION_MS,
  rng,
  showCard = true,
  showExit = true,
  renderTicket,
  className,
}: ViseGameProps) {
  const reduced = useReducedMotionPref();
  const statusId = useId();
  const total = Math.round(durationMs / 1000);

  const [st, setSt] = useState<VS>(fresh);
  const S = useRef<VS>(st);
  const [left, setLeft] = useState(total);
  const leftRef = useRef(total);

  const ev = useRef<GameEvents>(events);
  const rand = useRef<() => number>(rng ?? Math.random);
  const exitRef = useRef(onExit);
  useLayoutEffect(() => {
    ev.current = events;
    rand.current = rng ?? Math.random;
    exitRef.current = onExit;
  });

  /** Round token: bumped on every start and on unmount. Async work compares against it. */
  const roundRef = useRef(0);
  const clock = useRef({ start: 0, frozenMs: null as number | null });
  const timers = useRef(new Set<number>());
  const endSent = useRef(true);
  const pendingResult = useRef<GameResult | null>(null);
  const store = useMemo(() => createProgressStore(), []);
  const drag = useRef<{ part: VisePart; x: number; y: number; fired: boolean } | null>(null);

  const set = (patch: Partial<VS>) => {
    S.current = { ...S.current, ...patch };
    setSt(S.current);
  };
  const later = (ms: number, fn: () => void) => {
    const round = roundRef.current;
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      if (round === roundRef.current) fn();
    }, ms);
    timers.current.add(id);
  };
  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current.clear();
  };
  const rm = () => isReducedMotion();
  const leftMs = () => {
    const c = clock.current;
    if (c.frozenMs !== null) return c.frozenMs;
    return Math.max(0, durationMs - (performance.now() - c.start));
  };
  const freeze = () => {
    if (clock.current.frozenMs === null) clock.current.frozenMs = leftMs();
    const secs = Math.ceil(clock.current.frozenMs / 1000);
    leftRef.current = secs;
    setLeft(secs);
  };

  /* ---------------------------------------------------------------- the judge */

  const say = (status: string) => set({ status, statusKey: S.current.statusKey + 1 });

  const judgeLine = (line: string) => {
    const key = S.current.lineKey + 1;
    set({ line, lineKey: key });
    ev.current.heckle(line, 'tinsel');
    later(2600, () => {
      if (S.current.lineKey === key) set({ line: null });
    });
  };

  const raise = (paddles: JudgePaddles | null, mood: JudgeMood, ms = 1100) => {
    const key = S.current.paddleKey + 1;
    set({ paddles, mood, paddleKey: key });
    later(ms, () => {
      if (S.current.paddleKey !== key) return;
      const ph = S.current.phase;
      set({ paddles: null, mood: ph === 'playing' ? 'judge' : S.current.mood });
    });
  };

  const walkTo = (done: number) => {
    const from = S.current.shownDone;
    if (from === done) return;
    set({ shownDone: done, walking: !rm(), facing: done < from ? 'left' : 'right' });
    later(rm() ? 0 : 620, () => set({ walking: false, facing: 'right' }));
  };

  /* ---------------------------------------------------------------- round lifecycle */

  const start = () => {
    clearTimers();
    roundRef.current += 1;
    store.set(null);
    clock.current = { start: performance.now(), frozenMs: null };
    leftRef.current = total;
    setLeft(total);
    endSent.current = true;
    pendingResult.current = null;
    const base = fresh();
    set({
      ...base,
      phase: 'playing',
      jar: 'up',
      mood: 'judge',
      status: VISE_COPY.stepHelp.inspect[0],
      statusKey: S.current.statusKey + 1,
      lineKey: S.current.lineKey + 1,
      paddleKey: S.current.paddleKey + 1,
    });
    ev.current.start();
    ev.current.sfx('clack');
    later(500, () => judgeLine(JUDGE_SPECIAL.start));
  };

  const restart = () => {
    const ph = S.current.phase;
    if (ph === 'playing' || ph === 'revealing') ev.current.abort();
    start();
  };

  const sendEnd = () => {
    if (endSent.current || !pendingResult.current) return;
    endSent.current = true;
    ev.current.end(pendingResult.current);
  };

  const buildResult = (won: boolean, score: number, secs: number): { result: GameResult; ticket: ViseTicketContent } => {
    const s = S.current;
    const opened = Math.floor(s.done / 3);
    const title = won ? viseTitle(score) : undefined;
    const contents = won ? 'ONE (1) COOKIE, HALF EATEN' : 'STILL WRAPPED';
    const result: GameResult = {
      won,
      score,
      title,
      stats: { layers: `${opened}/3`, contents, secondsLeft: secs, wrongParts: s.extra, reties: s.retieUsed ? 1 : 0, snapBacks: s.snapbacks, forms: s.forms },
    };
    const ticket: ViseTicketContent = {
      won,
      heading: VISE_COPY.ticket.heading,
      sub: VISE_COPY.ticket.sub,
      verdict: won ? VISE_COPY.ticket.winVerdict : VISE_COPY.ticket.lossVerdict,
      title,
      score,
      fields: [
        ['LAYERS', `${opened}/3`],
        ['CONTENTS', contents],
        ['TIME LEFT', `${secs} S`],
        ['WRONG PARTS', s.extra ? `${s.extra} (MINUS ${s.extra * 5})` : '0'],
        ['RIBBON RE-TIES', String(s.retieUsed ? 1 : 0)],
        ['FORMS FILED', String(s.forms)],
      ],
    };
    return { result, ticket };
  };

  const lose = () => {
    const s = S.current;
    if (s.phase !== 'playing') return;
    clearTimers();
    clock.current.frozenMs = 0;
    leftRef.current = 0;
    setLeft(0);
    const { result, ticket } = buildResult(false, 0, 0);
    pendingResult.current = result;
    endSent.current = false;
    set({
      phase: 'lost',
      lock: null,
      swap: null,
      jar: 'down',
      walking: false,
      paddles: null,
      mood: 'bored',
      status: VISE_COPY.lostLine,
      statusKey: s.statusKey + 1,
      line: null,
      // a half-open state rewraps itself under the jar
      lid: s.lid === 'off' || s.lid === 'leaving' ? 'off' : 'on',
      ribbon: s.ribbon === 'leaving' ? 'off' : s.ribbon,
    });
    ev.current.sfx('lose');
    judgeLine(JUDGE_SPECIAL.lost);
    later(rm() ? 300 : 900, () => {
      sendEnd();
      set({ ticket });
    });
  };

  const win = () => {
    const s = S.current;
    if (s.phase !== 'revealing') return;
    const secs = Math.floor((clock.current.frozenMs ?? 0) / 1000);
    const score = s.score;
    const { result, ticket } = buildResult(true, score, secs);
    pendingResult.current = result;
    endSent.current = false;
    set({ phase: 'won', cookie: true, lock: null, mood: 'shock', paddles: null, status: VISE_COPY.wonLine, statusKey: s.statusKey + 1 });
    ev.current.sfx('win');
    later(rm() ? 150 : 520, () => {
      set({ jar: 'down' });
      raise({ left: '10', right: '10' }, 'celebrate', 1600);
    });
    later(rm() ? 400 : 1500, () => judgeLine(JUDGE_SPECIAL.won));
    later(rm() ? 600 : 1800, () => {
      sendEnd();
      set({ ticket, mood: 'wink' });
    });
  };

  const beginReveal = () => {
    freeze();
    const s = S.current;
    const secs = Math.floor((clock.current.frozenMs ?? 0) / 1000);
    const score = viseScore(secs, s.extra);
    set({ phase: 'revealing', lock: 'anim', score, mood: 'writing', paddles: null, status: 'Revealing your gift.', statusKey: s.statusKey + 1 });
    const round = roundRef.current;
    let gleeful = false;
    store.set({ value: 0, phase: 'climb', line: L07_PLAN.climbLines[0] ?? '', hangElapsedMs: 0 });
    const finish = () => {
      if (round !== roundRef.current) return;
      win();
    };
    ev.current
      .progress(L07_PLAN, (v) => {
        if (round !== roundRef.current) return;
        store.set(v);
        if (v.phase === 'hang' && !gleeful) {
          gleeful = true;
          set({ mood: 'gleeful' });
        }
      })
      .then(finish, finish);
    // Safety net: the engine's watchdog resolves at 18 s; ours at 20 s.
    later(20_000, finish);
  };

  /* ---------------------------------------------------------------- the clock */

  const tick = useRef<() => void>(() => {});
  tick.current = () => {
    if (S.current.phase !== 'playing') return;
    const ms = leftMs();
    const secs = Math.ceil(ms / 1000);
    if (secs !== leftRef.current) {
      leftRef.current = secs;
      setLeft(secs);
      if (secs > 0 && secs <= FINAL_TICK_S) ev.current.sfx('tick');
    }
    if (ms <= 0) lose();
  };
  useEffect(() => {
    if (st.phase !== 'playing') return;
    const id = window.setInterval(() => tick.current(), 100);
    return () => window.clearInterval(id);
  }, [st.phase]);

  /* ---------------------------------------------------------------- step flow */

  const helpFor = (gift: GiftIndex, step: ViseStep) => VISE_COPY.stepHelp[step][gift];

  const completeStep = () => {
    const s = S.current;
    const done = s.done + 1;
    const next: ViseStep = s.step === 'inspect' ? 'untie' : s.step === 'untie' ? 'lid' : 'inspect';
    set({ done, count: 0, ...(s.step !== 'lid' ? { step: next, status: helpFor(s.gift, next), statusKey: s.statusKey + 1 } : null) });
    walkTo(done);
    raise({ left: paddleScore(rand.current), right: paddleScore(rand.current) }, 'smug', 1200);
    const line = JUDGE_LINES[done - 1];
    if (line && done < STEP_TOTAL) judgeLine(line);
    // The tape measure snaps back: 35%, at most twice, never on the last step.
    if (done < STEP_TOTAL && s.snapbacks < SNAPBACK_MAX && rand.current() < SNAPBACK_CHANCE) {
      set({ snapbacks: s.snapbacks + 1 });
      later(rm() ? 300 : 720, () => {
        const cur = S.current;
        if (cur.phase !== 'playing') return;
        set({ snapping: true, shownDone: Math.max(0, cur.done - 1), walking: !rm(), facing: 'left', mood: 'gleeful', status: VISE_COPY.snapBack, statusKey: cur.statusKey + 1 });
        ev.current.sfx('zip');
        ev.current.rage(1, RAGE_REASONS.snapBack);
        later(rm() ? 0 : 400, () => set({ walking: false }));
        later(SNAPBACK_MS, () => {
          const c2 = S.current;
          if (c2.phase !== 'playing' && c2.phase !== 'revealing') return;
          set({ snapping: false, mood: c2.phase === 'playing' ? 'judge' : c2.mood, status: c2.phase === 'playing' ? helpFor(c2.gift, c2.step) : c2.status, statusKey: c2.statusKey + 1 });
          walkTo(c2.done);
        });
      });
    }
  };

  const actionPaddle = () => raise({ right: paddleScore(rand.current) }, S.current.count % 2 ? 'smug' : 'judge');

  const wrongPart = () => {
    const s = S.current;
    const jolt = ev.current.shake(WRONG_SHAKE_MS) && !rm();
    const msg = s.step === 'inspect' ? VISE_COPY.wrong.inspect : s.step === 'lid' ? VISE_COPY.wrong.lid : VISE_COPY.wrong.untie[s.gift];
    set({ extra: s.extra + 1, joltKey: s.joltKey + 1, jolt, status: `${msg} (-5)`, statusKey: s.statusKey + 1 });
    ev.current.sfx('buzz');
    raise({ right: '0.0' }, 'judge');
  };

  const doInspect = () => {
    const s = S.current;
    const c = s.count + 1;
    set({ count: c, hopKey: s.hopKey + 1, status: VISE_COPY.inspect[s.gift][c - 1] ?? '', statusKey: s.statusKey + 1 });
    ev.current.sfx('thunk');
    if (c >= STEP_NEEDS.inspect) {
      later(rm() ? 0 : 260, completeStep);
      set({ lock: 'anim' });
      later(rm() ? 0 : 260, () => set({ lock: null }));
    } else actionPaddle();
  };

  const ribbonOff = () => {
    set({ lock: 'anim', ribbon: 'leaving' });
    ev.current.sfx('pop');
    later(rm() ? 160 : 580, () => {
      set({ ribbon: 'off', lock: null });
      completeStep();
    });
  };

  const retie = (kind: 'ribbon' | 'tape') => {
    const s = S.current;
    set({
      retieUsed: true,
      count: 0,
      bowAngle: 0,
      peeled: [false, false, false],
      retieKey: s.retieKey + 1,
      status: kind === 'ribbon' ? VISE_COPY.retieRibbon : VISE_COPY.retieTape,
      statusKey: s.statusKey + 1,
    });
    raise({ left: '1', right: '0' }, 'snicker', 1500);
    judgeLine(kind === 'ribbon' ? JUDGE_SPECIAL.retie : 'Tape: 1. You: 0.');
    ev.current.rage(2, RAGE_REASONS.retie);
    ev.current.sfx('buzz');
    later(rm() ? 200 : 620, () => set({ lock: null }));
  };

  const doUntie = (part: VisePart) => {
    const s = S.current;
    const c = s.count + 1;
    const retieNow = s.gift < 2 && c === RETIE_AT && !s.retieUsed && rand.current() < RETIE_CHANCE;
    if (s.gift === 0) {
      set({ count: c, bowAngle: s.bowAngle + (c % 2 ? 9 : -7), tugKey: s.tugKey + 1, turnKey: s.turnKey + 1, status: VISE_COPY.tug[c - 1] ?? '', statusKey: s.statusKey + 1 });
      ev.current.sfx('click');
    } else if (s.gift === 1) {
      const i = Number(part.slice(6));
      const peeled = s.peeled.slice();
      peeled[i] = true;
      set({ count: c, peeled, turnKey: s.turnKey + 1, status: VISE_COPY.peel[c - 1] ?? '', statusKey: s.statusKey + 1 });
      ev.current.sfx('zip');
    } else {
      set({ count: c, knots: Math.max(0, s.knots - 1), twineEnd: s.twineEnd === 'l' ? 'r' : 'l', turnKey: s.turnKey + 1, status: VISE_COPY.twine[c - 1] ?? '', statusKey: s.statusKey + 1 });
      ev.current.sfx('click');
    }
    if (retieNow) {
      set({ lock: 'anim' });
      later(rm() ? 150 : 420, () => retie(s.gift === 0 ? 'ribbon' : 'tape'));
      return;
    }
    if (c >= STEP_NEEDS.untie) {
      set({ lock: 'anim' });
      later(rm() ? 0 : 300, ribbonOff);
    } else actionPaddle();
  };

  const nextGift = () => {
    const s = S.current;
    const g = (s.gift + 1) as GiftIndex;
    const arrive = () => {
      set({ ...giftReset(g), lock: null, status: helpFor(g, 'inspect'), statusKey: S.current.statusKey + 1 });
    };
    if (rm()) {
      later(150, arrive);
      return;
    }
    set({ swap: 'rise' });
    later(460, () => set({ swap: 'drop' }));
    later(460 + 400, arrive);
  };

  const openLid = () => {
    const s = S.current;
    if (s.gift === 2) freeze();
    set({ lock: 'anim', lid: 'leaving', status: VISE_COPY.lidOff, statusKey: s.statusKey + 1 });
    ev.current.sfx('pop');
    later(rm() ? 160 : 600, () => {
      set({ lid: 'off' });
      completeStep();
      if (S.current.gift < 2) nextGift();
      else beginReveal();
    });
  };

  const askForm = async (spec: typeof FORM_LID_1, then: (yes: boolean) => void) => {
    const s = S.current;
    set({ lock: 'form', forms: s.forms + 1 });
    ev.current.rage(1, RAGE_REASONS.form);
    const round = roundRef.current;
    let yes = false;
    try {
      yes = await ev.current.confirm(spec);
    } catch {
      yes = false;
    }
    // A stale answer from a lost or restarted round must never act on this one.
    if (round !== roundRef.current || S.current.phase !== 'playing') return;
    set({ lock: null });
    then(yes);
  };

  const fakeOpen = () => {
    const s = S.current;
    set({ lock: 'anim', fakeUsed: true, lid: 'lift', burstKey: s.burstKey + 1, status: VISE_COPY.fakeTada, statusKey: s.statusKey + 1 });
    raise({ right: '9.9' }, 'gleeful', 700);
    ev.current.sfx('pop');
    later(rm() ? 450 : 720, () => {
      const c = S.current;
      set({ lid: 'on', status: VISE_COPY.fakeSlam, statusKey: c.statusKey + 1 });
      raise({ right: '0.2' }, 'snicker', 1000);
      ev.current.sfx('thunk');
    });
    later(rm() ? 650 : 1050, () => set({ lock: null }));
  };

  const doLid = () => {
    const s = S.current;
    if (s.gift === 0) {
      if (s.form1Done) {
        say(VISE_COPY.formSkip);
        openLid();
        return;
      }
      void askForm(FORM_LID_1, (yes) => {
        set({ form1Done: true });
        if (yes) openLid();
        else {
          say(VISE_COPY.formAnswerThink);
          raise({ right: paddleScore(rand.current) }, 'bored');
        }
      });
      return;
    }
    if (s.gift === 1) {
      if (!s.fakeUsed) fakeOpen();
      else openLid();
      return;
    }
    void askForm(FORM_LID_3, () => {
      // Both answers open it. The time is frozen now, before the stamp lands.
      freeze();
      set({ lock: 'anim', stamped: true, status: VISE_COPY.permissionStamp, statusKey: S.current.statusKey + 1 });
      raise({ right: '7.0' }, 'judge', 900);
      ev.current.sfx('thunk');
      later(rm() ? 220 : 680, openLid);
    });
  };

  const onPart = (part: VisePart) => {
    const s = S.current;
    if (s.phase !== 'playing' || s.lock || s.swap) return;
    if (!isCorrectPart({ gift: s.gift, step: s.step, peeled: s.peeled, twineEnd: s.twineEnd }, part)) {
      wrongPart();
      return;
    }
    if (s.step === 'inspect') doInspect();
    else if (s.step === 'untie') doUntie(part);
    else doLid();
  };

  /* ---------------------------------------------------------------- mount, unmount */

  useEffect(() => {
    if (!autoStart) return;
    const id = window.setTimeout(() => start(), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = timers.current;
    return () => {
      const ph = S.current.phase;
      if (ph === 'playing' || ph === 'revealing') ev.current.abort();
      else sendEnd();
      roundRef.current += 1;
      t.forEach((id) => window.clearTimeout(id));
      t.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------------------------------------------- drawing */

  const playing = st.phase === 'playing';
  const revealing = st.phase === 'revealing';
  const won = st.phase === 'won';
  const pct = stepPercent(st.shownDone);
  const scale = GIFT_SCALES[st.gift];
  const anchor = giftAnchor(scale);
  const parts: GiftParts = {
    bowAngle: st.bowAngle,
    tugKey: st.tugKey,
    peeled: st.peeled,
    knots: st.knots,
    twineEnd: st.twineEnd,
    ribbon: st.ribbon,
    lid: st.lid,
    stamped: st.stamped,
    retieKey: st.retieKey,
    inv: 1 / scale,
  };
  const jarCls = ['vise-jar', `is-${st.jar}`, reduced ? 'is-reduced' : ''].join(' ');
  const giftMotion = !reduced ? `vise-gift ${st.hopKey > 0 ? 'is-hop' : ''} ${st.jolt ? 'is-jolt' : ''}` : 'vise-gift';
  const giftKey = `g${st.gift}-${st.hopKey}-${st.joltKey}`;

  let giftLayer: ReactNode = null;
  if (st.swap) {
    const ns = GIFT_SCALES[(st.gift + 1) as GiftIndex];
    const na = giftAnchor(ns);
    const oldParts: GiftParts = { lid: 'off', ribbon: 'off' };
    giftLayer = (
      <>
        <g className={`vise-oldbox is-${st.swap}`}>
          <g transform={`translate(${anchor.x} ${anchor.y}) scale(${scale})`}>
            <GiftArt gift={st.gift} parts={oldParts} layer="back" reduced={reduced} />
          </g>
        </g>
        <g className={`vise-rise is-${st.swap}`} clipPath={st.swap === 'rise' ? 'url(#vise-rise-clip)' : undefined}>
          <g transform={`translate(${na.x} ${na.y}) scale(${ns})`}>
            <GiftArt gift={(st.gift + 1) as GiftIndex} parts={{ inv: 1 / ns }} reduced={reduced} />
          </g>
        </g>
        <g className={`vise-oldbox is-${st.swap}`}>
          <g transform={`translate(${anchor.x} ${anchor.y}) scale(${scale})`}>
            <GiftArt gift={st.gift} parts={oldParts} layer="front" reduced={reduced} />
          </g>
        </g>
      </>
    );
  } else if (!st.cookie) {
    giftLayer = (
      <g className={giftMotion} key={giftKey}>
        <g transform={`translate(${anchor.x} ${anchor.y}) scale(${scale})`}>
          <GiftArt gift={st.gift} parts={parts} reduced={reduced} />
          {st.burstKey > 0 && st.lid === 'lift' && !reduced ? (
            <g key={st.burstKey}>
              <PaperBurst x={GIFT.w / 2 + GIFT.dx / 2} y={LID_TOP - GIFT.dy / 2 - 30} />
            </g>
          ) : null}
        </g>
      </g>
    );
  }

  const boxes = playing && !st.swap ? hitBoxes(st) : [];
  const target = (part: VisePart) => isCorrectPart({ gift: st.gift, step: st.step, peeled: st.peeled, twineEnd: st.twineEnd }, part);

  const onPointerDown = (part: VisePart) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!part.startsWith('strip-')) return;
    drag.current = { part, x: e.clientX, y: e.clientY, fired: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.fired) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) {
      d.fired = true;
      onPart(d.part);
    }
  };
  const onClickPart = (part: VisePart) => () => {
    const d = drag.current;
    drag.current = null;
    if (d && d.fired && d.part === part) return;
    onPart(part);
  };

  const again = () => start();
  const exit = () => exitRef.current();
  const opened = Math.floor(st.done / 3);
  const toPct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
  const sayAnchor = pct < 28 ? 'is-right' : pct > 72 ? 'is-left' : '';

  return (
    <div
      className={['vise', reduced ? 'is-reduced' : '', className ?? ''].join(' ')}
      data-chaos-safe=""
      data-vise-phase={st.phase}
      data-vise-gift={st.gift + 1}
      data-vise-step={st.step}
      data-vise-count={st.count}
      data-vise-done={st.done}
      data-vise-left={left}
      data-vise-lock={st.lock ?? (st.swap ? 'anim' : '')}
      data-vise-score={won ? st.score : undefined}
    >
      <div className="vise__body">
        <div className="vise__cabinet">
          <div className="vise-window">
            <svg className="vise-window__valance" aria-hidden="true">
              <defs>
                <pattern id="vise-valance" width="44" height="30" patternUnits="userSpaceOnUse">
                  <path d="M0 0 H44 V16 C44 26 32 30 22 30 C12 30 0 26 0 16 Z" fill="#6B1E2B" />
                  <path d="M10 0 V22 M34 0 V22" stroke="#4A1520" strokeWidth="6" />
                  <path d="M22 0 V26" stroke="#8A2B3B" strokeWidth="3" />
                  <path d="M0 16 C0 26 12 30 22 30 C32 30 44 26 44 16" fill="none" stroke="#2B1B12" strokeWidth="2" />
                </pattern>
              </defs>
              <rect width="100%" height="30" fill="url(#vise-valance)" />
              <path d="M0 31 H4000" stroke="#B98A3E" strokeWidth="5" strokeDasharray="2.5 3.5" />
            </svg>
            <div className="vise-stage">
              <svg className="vise-stage__svg" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} overflow="visible" aria-hidden="true" focusable="false">
                <defs>
                  <clipPath id="vise-rise-clip">
                    <rect x="-200" y="-400" width="800" height={400 + GIFT_ANCHOR_CLIP} />
                  </clipPath>
                </defs>
                {/* lamp pool: three stacked flat shapes, no gradients */}
                <g fill="#DDBA72">
                  <ellipse cx="200" cy="200" rx="196" ry="150" opacity=".06" />
                  <ellipse cx="200" cy="214" rx="152" ry="112" opacity=".12" />
                  <ellipse cx="200" cy="230" rx="104" ry="72" opacity=".18" />
                </g>
                <Turntable turn={st.turnKey} reduced={reduced} />
                <JarBack className={jarCls} />
                {giftLayer}
                {st.cookie ? (
                  <g transform="translate(200 284) scale(1.08)">
                    <g className={reduced ? 'vise-fade-in' : 'vise-cookie'}>
                      <GingerbreadCookie />
                    </g>
                  </g>
                ) : null}
                <JarFront className={jarCls} />
                {won && st.jar === 'down' ? <path className="vise-fade-in" d="M206 44 C222 50 232 62 238 76" fill="none" stroke="#7C5A24" strokeWidth="2" strokeLinecap="round" /> : null}
              </svg>
              {boxes.map((b) => {
                const x = anchor.x + b.x * scale;
                const y = anchor.y + b.y * scale;
                const w = b.w * scale;
                const h = b.h * scale;
                return (
                  <button
                    key={b.part}
                    type="button"
                    className={`vise-hit is-${b.part.split('-')[0]}`}
                    style={{ left: toPct(x + w / 2, STAGE_W), top: toPct(y + h / 2, STAGE_H), width: toPct(w, STAGE_W), height: toPct(h, STAGE_H) }}
                    aria-label={b.label}
                    aria-describedby={statusId}
                    data-vise-part={b.part}
                    data-vise-target={target(b.part) ? 'true' : undefined}
                    onPointerDown={onPointerDown(b.part)}
                    onPointerMove={onPointerMove}
                    onClick={onClickPart(b.part)}
                  />
                );
              })}
              {won && st.jar === 'down' ? <p className="vise-cookie-tag hand">{VISE_COPY.cookieTag}</p> : null}
            </div>
            <div className="vise-shelf">
              <TapeMeasure percent={pct} snapping={st.snapping} />
              <div className="vise-judgetrack" style={{ '--p': pct } as CSSProperties}>
                <div className="vise-judgetrack__pos">
                  {st.line ? (
                    <p className={`vise-say hand ${sayAnchor}`} key={st.lineKey}>
                      {st.line}
                    </p>
                  ) : null}
                  <MiniJudge mood={st.mood} paddles={st.paddles} walking={st.walking} facing={st.facing} key={`m-${st.mood}`} className="vise-judge-fig" />
                </div>
              </div>
            </div>
            {st.phase === 'ready' ? (
              <div className="vise-start">
                <p className="vise-start__kicker">Cabinet No. III</p>
                <p className="vise-start__title">{VISE_COPY.startTitle}</p>
                <p className="vise-start__body">{VISE_COPY.startBody}</p>
                {lossStreak >= 2 ? <p className="vise-start__note hand">Again? The gift remembers you.</p> : null}
                {reduced ? <p className="vise-start__reduced">{VISE_COPY.reducedNote}</p> : null}
              </div>
            ) : (
              <p className="vise-status" id={statusId} role="status" aria-live="polite">
                <span key={st.statusKey} className="vise-status__text">
                  {st.status}
                </span>
              </p>
            )}
            {revealing ? <RevealJam store={store} title={L07_PLAN.title} /> : null}
          </div>
          <div className="vise-plate">
            <TimerDial secondsLeft={left} totalSeconds={total} frozen={revealing || won} />
            <GiftPips gift={st.gift} opened={opened} />
            <div className="vise-plate__stat">
              <span className="vise-plate__engraved">Wrong parts</span>
              <span className="vise-plate__count tabular" data-vise-extra={st.extra}>
                {pad2(st.extra)}
              </span>
            </div>
            {typeof best === 'number' && best > 0 ? (
              <div className="vise-plate__stat is-best">
                <span className="vise-plate__engraved">Best</span>
                <span className="vise-plate__count tabular">{best}</span>
              </div>
            ) : null}
            <div className="vise-plate__keys">
              {st.phase === 'ready' ? (
                <button type="button" className="vise-push" data-chaos-safe="" data-vise-start="" onClick={start} aria-label="Start the vise">
                  <span className="vise-push__face" aria-hidden="true" />
                  <span className="vise-push__slip">{VISE_COPY.startKey}</span>
                </button>
              ) : null}
              {playing || revealing ? (
                <button type="button" className="vise-key" data-chaos-safe="" data-vise-restart="" onClick={restart}>
                  {VISE_COPY.restart}
                </button>
              ) : null}
            </div>
            {showExit ? (
              <button type="button" className="vise-exit" data-chaos-safe="" onClick={exit}>
                {VISE_COPY.exit}
              </button>
            ) : null}
          </div>
          {st.ticket ? (
            <div className="vise-ticketlayer">
              {renderTicket ? (
                renderTicket(st.ticket, { again, exit })
              ) : (
                <ViseTicket
                  t={st.ticket}
                  actions={
                    <>
                      <button type="button" className="vise-stampbtn" data-chaos-safe="" data-vise-again="" onClick={again}>
                        {st.ticket.won ? VISE_COPY.ticket.playAgain : VISE_COPY.ticket.tryAgain}
                      </button>
                      {showExit ? (
                        <button type="button" className="vise-textlink" data-chaos-safe="" onClick={exit}>
                          {VISE_COPY.exit}
                        </button>
                      ) : null}
                    </>
                  }
                />
              )}
            </div>
          ) : null}
        </div>
        {showCard ? <InstructionCard /> : null}
      </div>
    </div>
  );
}

/** The rising gift is clipped at the old box's bottom edge so it never shows through the turntable. */
const GIFT_ANCHOR_CLIP = 284;
