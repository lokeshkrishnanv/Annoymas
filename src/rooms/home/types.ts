import type { BriefId, ContainerKind, HomeDestination } from '../../data/copy/home';

export type { BriefId, ContainerKind, HomeDestination } from '../../data/copy/home';

/** Where a Home navigation came from (the engine may treat them differently). */
export type HomeNavVia = 'signpost' | 'dispatch';

/** The Gazette countdown's troll modes (spec 8.1 Gazette). */
export type CountdownMode = 'live' | 'add-day' | 'count-up';

export interface HeroCorrection {
  /** The printed words being struck, e.g. "UNWRAP YOUR SURPRISE". */
  from: string;
  /** Tinsel's red-pencil words written above, e.g. "CLICK ME". */
  to: string;
}

/**
 * Every dynamic troll visual inside Home. The engine decides when; the view makes each one look right,
 * finite and cleanly reversible. All optional: omitted means "at rest".
 */
export interface HomeTrollState {
  /** V01 stuck curtain: how far the right curtain is closed, 0 (open) to 1 (closed). First visit uses 0.6. Each layout caps it so the playbill is never covered. */
  curtainJam?: number;
  /** First paint: the curtains start closed on the title board and part at once (900 ms). Read at mount only. */
  curtainIntro?: boolean;
  /** V01 garland swings over the playbill copy. */
  garlandOverPlaybill?: boolean;
  /** Index 0 to 3 of a footlight that has popped dark, or null. */
  footlightOut?: number | null;
  /** V04: the rod puppet crosses the stage at the ticket's height (3.2 s, the ticket stays clickable). Set true to play once; onSantaDone fires at the end. Reduced motion shows the SANTA WAS HERE boot stamp for 2 s instead. */
  santaCrossing?: boolean;
  /** V05: the tree dances (1.6 s, tiers rock, squash at the end). Reduced motion: the bulbs blink. */
  treeDancing?: boolean;
  /** Tinsel's proof correction over the hero ticket label (the 4.2 s "Fixed it." beat). null rubs it out. */
  heroCorrection?: HeroCorrection | null;
  /** Printed hero label override (ladder labels such as "NOT ME"). null or undefined prints UNWRAP YOUR SURPRISE. The accessible name never changes. */
  heroLabel?: string | null;
  /** V12 jealous CTA: the ticket wiggles and reads PLEASE (0.8 s). */
  heroJealous?: boolean;
  /** Ladder step 1 on touch and keyboard: the paper decoy ticket MAYBE THIS ONE? is shown beside the hero. */
  decoyVisible?: boolean;
  /** The decoy's kraft chip "It was not this one." */
  decoyChip?: boolean;
  /** HM3: the signpost board swung round to point at the moon (1 s), or null. */
  signSwing?: HomeDestination | null;
  /** C04: two Dispatch destination labels trade places (2.5 s). Destinations and names never change. */
  relabelSwap?: readonly [ContainerKind, ContainerKind] | null;
  /** A crate tips off the belt (5 s), leaving the typed note MISSING CRATE. YOUR CALL IS IMPORTANT TO US. */
  crateTipped?: ContainerKind | null;
  /** The Relabelling Machine thumps every 8 s and stamps a label. Default true. */
  relabelMachine?: boolean;
  /** Gazette countdown: live, add-day (hover troll, 1.8 s) or count-up (once per visit, 2 s). */
  countdownMode?: CountdownMode;
  /** Testing hook: the clock the countdown reads (defaults to the real local time). */
  countdownNow?: () => Date;
  /** Added to the cookies counter; pass -3 for the once-per-visit backwards count. */
  cookiesOffset?: number;
  /** Live visitor click count for the LOCAL VISITOR brief. Default 41. */
  visitorClicks?: number;
  /** One Gazette headline red-pencil corrected live (ELVES ON STRIKE, struck, A TEA BREAK). */
  gazetteCorrection?: boolean;
}

/** What the view reports. The wiring wave maps these to the engine (see bindHomeServices). */
export interface HomeViewCallbacks {
  /** The hero ticket's action: runs once the troll ladder lets the click through. */
  onHeroUnwrap: () => void | Promise<void>;
  /** Pointer entered the hero ticket (mouse only): the jealous tree dance trigger. */
  onHeroHover?: () => void;
  /** Pointer has rested on the hero ticket for 600 ms (mouse only): the V04 rod-puppet trigger. */
  onHeroRest?: () => void;
  /** Pointer left the hero ticket. */
  onHeroLeave?: () => void;
  /** The paper decoy was pressed (not an MI). */
  onDecoyClick?: () => void;
  /** The PULL THE ROPE tag was pressed (decor, not an MI). */
  onPullRope?: () => void;
  /** The tree was poked (decor MI). */
  onTreePoke?: () => void;
  /** A signpost board was hovered (HM3). */
  onSignHover?: (to: HomeDestination) => void;
  /** The fine print was hovered, focused or tapped (HM4). */
  onFinePrint?: () => void;
  /** A Gazette brief was pressed (decor MI). */
  onBriefClick?: (id: BriefId) => void;
  /** The countdown advert was hovered (add-day troll trigger). */
  onCountdownHover?: () => void;
  /** A real link (signpost board or Dispatch container) succeeded. */
  onNavigate: (to: HomeDestination, via: HomeNavVia) => void;
  /** The rod-puppet crossing (or its reduced-motion stamp) finished. */
  onSantaDone?: () => void;
  /** The intro parting finished. */
  onCurtainIntroDone?: () => void;
  /** The stage scrolled mostly out of view (touch parity: the tree dance may fire on the first scroll past the hero). */
  onStageLeave?: () => void;
  /** The Relabelling Machine stamped a label (visual; for a thunk sound later). */
  onStamp?: (word: string) => void;
}

export type HomeViewProps = HomeTrollState & HomeViewCallbacks;
