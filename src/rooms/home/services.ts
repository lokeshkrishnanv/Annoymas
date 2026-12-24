import { devLog, wait } from '../../dev/devlog';
import type { BriefId, HomeDestination, HomeNavVia, HomeViewCallbacks } from './types';

/*
 * Home's port to the engine (W2a rule 3). The view never imports the engine: the wiring wave implements
 * HomeServices and binds it with bindHomeServices(). mockServices logs every call through devLog.
 */

export interface HomeServices {
  /** Navigation nightmare (10.10). source 'link'. Must always end on the real destination. */
  navigate(to: HomeDestination, via: HomeNavVia): void;
  /** HM1 success: L01 Press Room "Printing your Christmas surprise", then the broadside with CONTINUE, then the challenge strike. */
  unwrapSurprise(): Promise<void>;
  /** HM2 decor MI: Tinsel says "The tree has feelings." */
  pokeTree(): void;
  /** HM4: the memo "This is a popup." (once per session). */
  finePrint(): void;
  /** V01 pull: the engine lowers curtainJam (see pullCurtain) and plays the creak. */
  pullRope(): void;
  /** HM3: may swing the board (signSwing) for 1 s. */
  signHover(to: HomeDestination): void;
  /** V05 trigger: the tree may dance (jealous). */
  heroHover(): void;
  /** V04 trigger: the rod puppet may cross. */
  heroRest(): void;
  heroLeave(): void;
  /** Ladder step 1 decoy: chip "It was not this one." (not an MI). */
  decoy(): void;
  /** Gazette brief decor MI: a sarcastic tape. */
  brief(id: BriefId): void;
  /** Countdown hover troll: countdownMode add-day for 1.8 s, once per visit. */
  countdownHover(): void;
  /** Touch parity hook (critic 42): first scroll past the hero. */
  stageLeft(): void;
  /** Sound hook: the Relabelling Machine's stamp thunk. */
  stamp(word: string): void;
}

/** Map services to the view's callbacks (one line for the wiring wave). */
export function bindHomeServices(s: HomeServices): HomeViewCallbacks {
  return {
    onHeroUnwrap: () => s.unwrapSurprise(),
    onHeroHover: () => s.heroHover(),
    onHeroRest: () => s.heroRest(),
    onHeroLeave: () => s.heroLeave(),
    onDecoyClick: () => s.decoy(),
    onPullRope: () => s.pullRope(),
    onTreePoke: () => s.pokeTree(),
    onSignHover: (to) => s.signHover(to),
    onFinePrint: () => s.finePrint(),
    onBriefClick: (id) => s.brief(id),
    onCountdownHover: () => s.countdownHover(),
    onNavigate: (to, via) => s.navigate(to, via),
    onStageLeave: () => s.stageLeft(),
    onStamp: (w) => s.stamp(w),
  };
}

/**
 * The stuck-curtain rule (spec 8.1): each pull opens it 15% and it slides back 5% (net 10%), and the
 * third pull opens it fully. Returns the next curtainJam value. The view animates the overshoot itself.
 */
export function pullCurtain(jam: number, pullsSoFar: number): number {
  if (pullsSoFar + 1 >= 3) return 0;
  return Math.max(0, Math.round((jam - 0.1) * 100) / 100);
}

/** Timings the engine should use for Home visuals (all finite). */
export const HOME_TIMINGS = {
  curtainIntroMs: 900,
  curtainJamAtMs: 900,
  curtainSelfOpenAtMs: 5500,
  garlandMs: 3500,
  santaCrossingMs: 3200,
  santaStampMs: 2000,
  treeDanceMs: 1600,
  heroRestMs: 600,
  jealousMs: 800,
  signSwingMs: 1000,
  relabelSwapMs: 2500,
  crateTipMs: 5000,
  countdownAddDayMs: 1800,
  countdownCountUpMs: 2000,
  stampEveryMs: 8000,
} as const;

export const mockServices: HomeServices = {
  navigate: (to, via) => devLog.push(`navigate('${to}') via ${via}`),
  async unwrapSurprise() {
    devLog.push('L01 Press Room: Printing your Christmas surprise');
    await wait(400);
    devLog.push('broadside: CONGRATULATIONS! YOU SUCCESSFULLY CLICKED A BUTTON.');
    devLog.push('challenge struck: Unwrapped the homepage surprise');
  },
  pokeTree: () => devLog.push('MI decor: tree poked. Tinsel: The tree has feelings.'),
  finePrint: () => devLog.push('memo: This is a popup.'),
  pullRope: () => devLog.push('V01: rope pulled (creak)'),
  signHover: (to) => devLog.push(`HM3: sign hover ${to}`),
  heroHover: () => devLog.push('V05: hero hover (tree may dance)'),
  heroRest: () => devLog.push('V04: pointer rested 600 ms (Santa may cross)'),
  heroLeave: () => devLog.push('hero leave'),
  decoy: () => devLog.push('chip: It was not this one.'),
  brief: (id) => devLog.push(`MI decor: brief ${id} (sarcastic tape)`),
  countdownHover: () => devLog.push('countdown hover: Santa added a day'),
  stageLeft: () => devLog.push('stage left the viewport'),
  stamp: (w) => devLog.push(`stamp: ${w}`),
};
