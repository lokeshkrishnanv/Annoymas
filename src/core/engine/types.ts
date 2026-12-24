/*
 * Annoyance Engine v2: public types (spec 10.2 plus the CRITIC amendments).
 * UI layers only read ChaosState and call engine methods; nothing here references React.
 */
import type { PageId } from '../../data/chapters';
import type { ElfMoodId } from '../../data/copy/elf';
import type { LoaderSurface } from '../../data/copy/loaders';
import type { AchievementId, ChallengeId, MedalIconId } from '../../data/copy/achievements';
import type { FlowId } from '../../data/copy/popups';

export type { PageId, ElfMoodId, LoaderSurface, AchievementId, ChallengeId, MedalIconId, FlowId };

// ------------------------------------------------------------------ basics

export type Tier = 1 | 2 | 3 | 4 | 5 | 'P';
export type TierLevel = 1 | 2 | 3 | 4 | 5;
export type EventClass = 'light' | 'medium' | 'heavy';
export type EventKind = 'popup' | 'button' | 'nav' | 'cosmetic' | 'visual' | 'elf' | 'loader' | 'sequence' | 'room';
export type Modality = 'mouse' | 'touch' | 'pen' | 'keyboard';
export type MIKind = 'cta' | 'nav' | 'submit' | 'secondary' | 'game-menu' | 'decor';
/** Button budget classes (10.9). Derived from MIContext unless `cls` is given. */
export type ButtonClass = 'showcase' | 'primary' | 'claim' | 'secondary' | 'decor' | 'nav';
export type ChaosLevel = 'mild' | 'medium' | 'maximum';
export type MotionPref = 'system' | 'reduced' | 'full';
/** Matches src/games/types.ts GameId. */
export type GameId = 'chimney' | 'switchboard' | 'vise';
export type Outcome = 'done' | 'dismissed' | 'cancelled';
export type NavSource = 'nav' | 'link' | 'back' | 'browser' | 'safe';
export type SeqId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
export type ElfMood = ElfMoodId;
export type ElfEntrance = 'A' | 'B' | 'C' | 'D';
export type ElfExit = 'duck' | 'yank' | 'poof';
export type EventId = string;
export type LoaderId = string;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ------------------------------------------------------------------ meaningful interactions

/** Every meaningful interaction goes through chaos.interact(ctx). */
export interface MIContext {
  /** Stable id, e.g. 'home:hero-cta', 'shop:wrap:patience'. */
  key: string;
  kind: MIKind;
  /** Defaults to the current page. */
  section?: PageId;
  /** Primary-essential controls are guaranteed to succeed within their run cap. */
  essential?: boolean;
  /** The activated element (read at trigger time only; never stored). */
  el?: HTMLElement | null;
  /** Defaults to 'mouse'. Keyboard never gets B01, B03 or B04; touch never gets B01. */
  modality?: Modality;
  /** Runs when the activation finally succeeds. Nav controls call chaos.navigate() here. */
  action: () => void | Promise<void>;
  /** Harmless sibling keys allowed for B04 swaps (rendered with data-troll-key). */
  partners?: string[];
  /** Override the derived button class. */
  cls?: ButtonClass;
  /** B07: the button's own confirmation question (and optional answers). */
  question?: { question: string; yes?: string; no?: string };
  /** Pointer position at activation, for the B01 dodge vector. */
  pointer?: { x: number; y: number } | null;
  /** Scripted per-attempt troll (rooms). Called once per counted activation. */
  script?: (info: AttemptInfo) => RoomTroll | null;
}

/** What chaos.interact() resolves with. */
export type MIResult = 'ran' | 'cancelled' | 'ignored';

export interface AttemptInfo {
  key: string;
  /** 1-based activation count inside the current run (consecutive activations without success). */
  attempt: number;
  /** Activations of this key since the session (or the last RESET) started. */
  sessionAttempts: number;
  tier: Tier;
  modality: Modality;
  /** Gating trolls still allowed in this run (0 means anything gating you return is ignored). */
  capLeft: number;
  /** The MI gate decided this activation is trolled. */
  wantTroll: boolean;
  reducedMotion: boolean;
}

/** Built-in trolls a room script may ask for. */
export type EngineTrollId =
  | 'B01'
  | 'B02'
  | 'B03'
  | 'B04'
  | 'B05'
  | 'B06'
  | 'B07'
  | 'B08'
  | 'B09'
  | 'B10'
  | 'B11'
  | 'B12'
  | 'P01'
  | 'P06'
  | 'P12'
  | 'P17'
  | 'S2'
  | 'E01'
  | 'V09';

export type RoomTroll =
  /** Let the action run now (a non-gating troll may still attach if the gate wanted one). */
  | { use: 'proceed' }
  /** A built-in troll with optional copy overrides. */
  | {
      use: 'engine';
      id: EngineTrollId;
      /** B07 / P06 copy. */
      form?: { question: string; yes?: string; no?: string };
      /** B09 copy. */
      pretend?: { stamp: string; struck: string; real: string };
      /** B02 label. */
      label?: string;
      /** B06 chip text. */
      chip?: string;
    }
  /** A room-drawn troll. The engine accounts it (MI ledger, run cap, rage, section ledger). */
  | { use: 'custom'; id: EventId; cls: EventClass; gating: boolean; run: (api: TrollApi) => Promise<Outcome> };

/** Handed to custom room trolls and room events. */
export interface TrollApi {
  key: string | null;
  section: PageId;
  /** Resolves after ms, or early (with false) if the run is aborted (RESET, route change, stop). */
  wait(ms: number): Promise<boolean>;
  /** Register cleanup (idempotent call on resolve, RESET, route change when anchored, stop). */
  onCleanup(fn: () => void): void;
  readonly aborted: boolean;
  /** Fire a room signal (see chaos.signal). */
  signal(name: string, ms: number, data?: string | number): void;
  /** Show a B06-style chip on this key. */
  chip(text: string): void;
}

// ------------------------------------------------------------------ event definitions

export interface EventNeeds {
  popupSlots?: number;
  centreSlots?: number;
  seqRoom?: number;
  loaderFree?: boolean;
  navBudget?: boolean;
  motion?: boolean;
  pointer?: boolean;
  elfFree?: boolean;
}

export interface AmbientCtx {
  trigger: 'ambient' | 'script' | 'follow-up' | 'system';
  section: PageId;
  /** Free-form reason for the dev log. */
  reason?: string;
}

export type EventCtx = MIContext | AmbientCtx;

export interface EventRunHandle extends TrollApi {
  readonly runId: number;
  readonly eventId: EventId;
}

/** Room-registered (or built-in) troll event. Every event has caps, a duration and a cleanup. */
export interface EventDef {
  id: EventId;
  cls: EventClass;
  kind: EventKind;
  /** Gating events decide whether the MI's action runs; non-gating ones play alongside. */
  gating: boolean;
  /** Where the selector may pick it. */
  trigger: 'mi' | 'ambient' | 'both';
  appliesTo(ctx: EventCtx, s: ChaosState): boolean;
  needs: EventNeeds;
  maxPerSession: number;
  cooldownMs: number;
  maxActive: number;
  durationMs: number | [number, number];
  /** Rage added when it runs (0 = the class default: light 1, medium 2, heavy 3). */
  rage: number;
  /** Rage pill label (defaults by kind). */
  rageLabel?: string;
  /** Base weight per tier (default 1). */
  weight?: (tier: Tier) => number;
  /** Section events get the section boost on their page. */
  section?: PageId;
  /** Page-anchored events are cleaned up on route change. */
  anchored?: boolean;
  minTier?: TierLevel;
  /** Resolves exactly once. */
  run(ctx: EventCtx, run: EventRunHandle): Promise<Outcome>;
  /** Idempotent. */
  cleanup?(run: EventRunHandle): void;
}

// ------------------------------------------------------------------ popups

export type PopupKind =
  | 'memo'
  | 'tape'
  | 'tag'
  | 'broadside'
  | 'exe'
  | 'form'
  | 'medal'
  | 'intermission'
  | 'scribble'
  | 'permission'
  | 'press'
  | 'complaint'
  | 'letter'
  | 'love'
  | 'telegram'
  | 'cover'
  | 'tin'
  | 'calling-card'
  | 'bauble'
  | 'advent';

/**
 * Where a popup sits (7.6 slot map plus CRITIC 35 and 40):
 * centre (scrim, modal), side (P09 press jam: centre-right on desktop, no scrim, not modal),
 * top-right (tapes and medals stack), right (tags), under-head (permission bubble, centred),
 * corner (scribbles; see `corner`), top-edge (baubles), bottom-centre (tin, calling card),
 * full (intermission, exclusive), anchored (cover signs over a [data-chaos-coverable]).
 */
export type PopupSlot = 'centre' | 'side' | 'top-right' | 'right' | 'under-head' | 'corner' | 'top-edge' | 'bottom-centre' | 'full' | 'anchored';

export type PopupSource =
  | 'mi'
  | 'ambient'
  | 'script'
  | 'follow-up'
  | 'sequence'
  | 'nav'
  | 'game'
  | 'room'
  | 'requested'
  | 'achievement'
  | 'feedback'
  | 'flow';

export type PopupCloseBy = 'action' | 'close' | 'escape' | 'auto' | 'system';

export interface PopupResult {
  /** The action value, or null for X / Escape / auto / system. */
  value: string | null;
  by: PopupCloseBy;
}

export interface PopupAction {
  label: string;
  value: string;
  tone?: 'primary' | 'secondary';
  /** A first click proof-corrects the label to `again`; the second click acts (HM1 CONTINUE). */
  again?: string;
  /** Set by the engine after the first click of an `again` action. */
  armed?: boolean;
}

export interface PopupBase {
  id: number;
  slot: PopupSlot;
  /** Position in its slot stack: centre 0 or 1 (+28/+22 px, opposite rotation), top-right stack order. */
  stack: number;
  /** Generic stage counter for in-place changes (sequences use the specific fields too). */
  stage: number;
  essential: boolean;
  /** X on a clingy memo or tag starts S1 (if room allows). */
  clingy: boolean;
  chain: { seq: SeqId; step: number; length: number } | null;
  createdAt: number;
  /** Auto-dismiss duration from the last (re)start, or null. */
  autoMs: number | null;
  /** Engine-clock time of the auto-dismiss, or null. */
  autoAt: number | null;
  eventId: EventId | null;
  source: PopupSource;
  /** Seeded paper rotation in degrees (within 2, max 3). */
  rotation: number;
  /** Centre or full: role dialog / alertdialog, focus loop includes the dock (CRITIC A7). */
  modal: boolean;
  /** Mid-transition between stages: ignore clicks. */
  busy: boolean;
  /** 0 = original, 1 = follow-up (follow-ups never spawn follow-ups). */
  depth: 0 | 1;
  /** Legal notice (P14): holds a slot but never counts toward seqCount or keeps a sequence alive. */
  legal: boolean;
}

export interface MemoBody {
  kind: 'memo';
  header: string;
  title: string;
  body: string;
  actions: PopupAction[];
  /** P03 pair membership. */
  pair: { id: number; index: 0 | 1 } | null;
}

export interface TapeBody {
  kind: 'tape';
  text: string;
  /** 'telegraph' tapes type in; 'outcome' tapes are gating results; 'nav' after navigation. */
  tone: 'telegraph' | 'follow-up' | 'nav' | 'outcome' | 'feedback';
}

export interface TagBody {
  kind: 'tag';
  title: string;
  body: string | null;
  actions: PopupAction[];
}

export interface BroadsideBody {
  kind: 'broadside';
  title: string;
  body: string;
  byOrder: string;
  actions: PopupAction[];
  /** P13 dramatic entrance (900 ms unroll). */
  dramatic: boolean;
}

export interface ExeBody {
  kind: 'exe';
  bar: string;
  headline: string;
  body: string;
  lines: string[];
  actions: PopupAction[];
  /** S3 only: error, retrying (strip runs), safe-mode, wanted (WANTED poster in place). */
  exeStage: 'error' | 'retrying' | 'safe-mode' | 'wanted' | null;
  /** S3 RETRY strip: look up state.progress[progressId]. */
  progressId: string | null;
  /** WANTED poster copy and Tinsel's in-popup lines (S3). */
  wanted: { title: string; charge: string; reward: string; placard: string; tinsel: string | null } | null;
}

export interface FormSheet {
  label: string;
  paper: 'snow' | 'buff' | 'blush';
  question: string;
  yes: string;
  no: string;
  signature?: string;
  stampBox?: string;
}

export interface FormBody {
  kind: 'form';
  formNo: string;
  agency: string;
  question: string;
  actions: PopupAction[];
  /** S2 stack: sheets on the pile so far (the last one is live; earlier ones show 12 px edges, inert). */
  sheets: FormSheet[] | null;
  /** S2 step 4: Santa's letterhead over the stack with the NO. stamp. */
  verdict: { letterhead: string; stamp: string; body: string; signature: string; actions: PopupAction[] } | null;
  /** Necessary (destructive) confirm: no jokes, X and Escape cancel. */
  honest: boolean;
}

export interface MedalBody {
  kind: 'medal';
  header: string;
  title: string;
  body: string;
  medal: MedalIconId;
  /** Tin medal (handwritten title means fake). */
  fake: boolean;
  achievementId: AchievementId | null;
}

export interface IntermissionBody {
  kind: 'intermission';
  card: string;
  title: string;
  body: string;
  /** Film-leader countdown start (5). The UI counts down to 1 from createdAt. */
  countdownFrom: number;
  skip: string;
}

export interface ScribbleBody {
  kind: 'scribble';
  text: string;
  corner: 'tl' | 'tr' | 'br';
  ink: 'cocoa' | 'red';
}

export interface PermissionBody {
  kind: 'permission';
  lead: string;
  request: string;
  allow: string;
  block: string;
  fineprint: string;
  /** Block and Allow swapped once on the first hover or touch. */
  swapped: boolean;
}

export interface PressBody {
  kind: 'press';
  header: string;
  title: string;
  task: string;
  /** Look up state.progress[progressId]. */
  progressId: string;
  stopLabel: string;
}

export interface ComplaintBody {
  kind: 'complaint';
  header: string;
  mode: 'rating' | 'why';
  question: string;
  /** rating: the order of the 5 baubles (values '1' to '5'); why: the answer buttons. */
  options: PopupAction[];
  /** P10: bauble 5 swaps with bauble 1 on first hover (max 2 swaps). */
  swaps: number;
  /** Shantell reply after an answer, then the card closes. */
  reply: string | null;
}

export interface LetterBody {
  kind: 'letter';
  letterhead: string;
  title: string | null;
  body: string;
  signature: string;
  actions: PopupAction[];
}

export interface LoveBody {
  kind: 'love';
  /** S1 step 1 to 3. */
  step: 1 | 2 | 3;
  shout: string | null;
  title: string;
  body: string | null;
  button: string;
  /** Step 2+: frozen overlay (frost, icicles). */
  frozen: boolean;
  /** Step 3: the P.S. slip (body types in over 1.2 s). */
  slip: boolean;
  /** Step 3 closing: the letter falls off-screen (400 ms) before removal. */
  falling: boolean;
}

export interface TelegramBody {
  kind: 'telegram';
  header: string;
  received: string;
  strips: { text: string; time: string }[];
}

export interface CoverBody {
  kind: 'cover';
  sign: string;
  note: string;
  /** The covered element's data-chaos-coverable value (if any) and its viewport rect at spawn time. */
  target: { key: string | null; rect: Rect };
}

export interface TinBody {
  kind: 'tin';
  title: string;
  body: string;
  fineprint: string;
  storageLink: string;
  actions: PopupAction[];
  /** The two accept buttons swapped once on the first hover or touch of ACCEPT. */
  swapped: boolean;
  /** CRITIC A6: after 20 s the tin shrinks to a 44 px chip (still dismissable, still links to storage). */
  chip: boolean;
}

export interface CallingCardBody {
  kind: 'calling-card';
  /** S4 step 1 to 3. */
  step: 1 | 2 | 3;
  text: string;
  bearer: string;
  button: string;
  /** Step 3: slumped on the dock zone's top edge with legs and a stopwatch. */
  slumped: boolean;
  /** Engine-clock time the stopwatch started (step 3), or null. */
  stopwatchFrom: number | null;
  /** Last 800 ms: "...fine." */
  fine: boolean;
  /** Knock pulse counter (UI pulses on change). */
  knocks: number;
}

export interface BaubleBody {
  kind: 'bauble';
  label: string;
  colour: 'red' | 'gold' | 'forest';
  index: 0 | 1 | 2;
  /** Horizontal position in percent of the viewport (30/50/70; 20/50/80 on mobile). */
  x: number;
  xMobile: number;
}

export interface AdventBody {
  kind: 'advent';
  door: number;
  title: string | null;
  body: string;
  /** Free-form art id the room draws inside the card. */
  art: string | null;
  actions: PopupAction[];
}

export type PopupBody =
  | MemoBody
  | TapeBody
  | TagBody
  | BroadsideBody
  | ExeBody
  | FormBody
  | MedalBody
  | IntermissionBody
  | ScribbleBody
  | PermissionBody
  | PressBody
  | ComplaintBody
  | LetterBody
  | LoveBody
  | TelegramBody
  | CoverBody
  | TinBody
  | CallingCardBody
  | BaubleBody
  | AdventBody;

export type Popup = PopupBase & PopupBody;

/** Options for spawning a popup from rooms or the engine. */
export interface SpawnOptions {
  essential?: boolean;
  slot?: PopupSlot;
  autoMs?: number | null;
  clingy?: boolean;
  source?: PopupSource;
  eventId?: EventId | null;
  /** Interruptions that may not show now wait in the queue (achievements). */
  queueIfBlocked?: boolean;
  depth?: 0 | 1;
  chain?: PopupBase['chain'];
  legal?: boolean;
  /** Page-anchored popups (covers) are removed on route change. */
  anchored?: boolean;
  /** Skip the 400 ms minimum spawn gap (pairs and cascades). */
  skipGap?: boolean;
  /** Called exactly once when the popup leaves the screen. */
  onResolve?: (r: PopupResult) => void;
}

export interface QueuedView {
  n: number;
  kind: PopupKind;
  title: string;
  essential: boolean;
}

// ------------------------------------------------------------------ progress

export interface ProgressPlan {
  id: LoaderId;
  surface: LoaderSurface;
  title: string;
  climbLines: readonly string[];
  hangLines: readonly string[];
  /** Clamped 1400..3200 (button 1400..1800). */
  climbMs?: number;
  /** Clamped 10250..12500 (CRITIC A1). Default random in that range. */
  hangMs?: number;
  /** One drop of 8 to 14 points at 55 to 70% during the climb (V07), with BACKSLIDE_LINE. */
  backslide?: boolean;
  /** Start the climb from this value (0..98), e.g. the Colophon reading rule. */
  from?: number;
  /** Completion line shown for 600 ms. */
  result?: string;
  /** Button surface: the troll key whose ButtonView.strip points here. */
  key?: string;
  /** Page loaders: the destination (ProgressView.destination). */
  destination?: PageId;
  /** "Cancel and stay on {prevLabel}" for page and overlay loaders. */
  prevLabel?: string;
  onCancel?: () => void;
  /** Default true. RESET always ends a run as 'done'. */
  cancellable?: boolean;
}

export interface ProgressOptions {
  /** Called with every view change (in-room loaders that render from callbacks). */
  onUpdate?: (view: ProgressView) => void;
}

export type ProgressPhase = 'climb' | 'backslide' | 'hang' | 'complete';

export interface ProgressView {
  /** Run id (unique per run), the key of state.progress. */
  id: string;
  loader: LoaderId;
  surface: LoaderSurface;
  title: string;
  /** Whole number. Climb: monotonic and at most 98 (except the backslide drop). Hang: exactly 99. Complete: 100. */
  value: number;
  phase: ProgressPhase;
  line: string;
  startedAt: number;
  /** Engine-clock time of the first painted 99, or null before it. */
  hangStartedAt: number | null;
  /** Time spent at 99 so far (updated about every 120 ms). */
  hangElapsedMs: number;
  /** The planned hang length (10,250 to 12,500). */
  hangMs: number;
  cancellable: boolean;
  /** 'Cancel and stay on Games', 'Cancel', or 'Stop the press'. */
  cancelLabel: string;
  prevLabel: string | null;
  destination: PageId | null;
  key: string | null;
  /** Hang +5 s: the bar twitches 1 px once (motion only). */
  twitch: boolean;
  /** Hang +6 s on the Press Room: thumps from inside (0 then 3). */
  thumps: number;
  /** CRITIC 4: a chip shown when a navigation click hits a running Press Room. */
  notice: string | null;
  noticeN: number;
}

// ------------------------------------------------------------------ navigation

export type InterstitialId = 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11';

interface InterstitialCommon {
  n: number;
  to: PageId;
  from: PageId;
  toLabel: string;
  fromLabel: string;
  startedAt: number;
}

export type InterstitialView = InterstitialCommon &
  (
    | {
        id: 'N02';
        step: 'ask' | 'breathe-in' | 'breathe-out' | 'breathed' | 'welcome';
        swapped: boolean;
        /** Reduced motion: a 5 to 1 countdown instead of the breathing ring. */
        countdown: number | null;
        line: string | null;
      }
    | { id: 'N03'; lifted: 0 | 1 | 2 | 3; note: boolean; peeled: boolean }
    | { id: 'N04'; step: 0 | 1 | 2 | 3; line: string; ready: boolean }
    | { id: 'N05'; corrected: boolean; correction: string }
    | { id: 'N06'; nickname: string; refused: boolean; vouched: boolean }
    | { id: 'N07' }
    | { id: 'N08' }
    | { id: 'N09'; autoAt: number }
    | { id: 'N10' }
    | { id: 'N11'; variant: 'stolen' | 'detour' | 'sock' }
  );

export interface NavView {
  /** All navigation trolls this session (hard max 10). */
  trolls: number;
  /** Interceptions (max 7 of the 10). */
  interceptions: number;
  /** Cosmetic trolls (max 4 of the 10). */
  cosmetics: number;
  budgetLeft: number;
  /** Units still reserved for first occurrences (CRITIC 8). */
  reservedLeft: number;
  signatureDone: PageId[];
  cleanNext: PageId[];
  backConfirms: number;
  fullscreenLoaders: number;
  finaleIntercepted: boolean;
}

export interface NavCosmetics {
  /** C01: proof-corrected chapter labels (strike the printed label, write this above). */
  labels: Partial<Record<PageId, string>>;
  labelsN: number;
  /** C02: the manicule points at `wrong` for 1.6 s; at Tier 3+ it then points at the visitor. */
  manicule: { wrong: PageId; pointAtUser: boolean; n: number } | null;
  /** C04: two chapters trade places for 3 s. */
  swap: { a: PageId; b: PageId; n: number } | null;
  /** C04 variant: the Dispatch Relabelling Machine swaps two destination labels for 2.5 s. */
  dispatchSwap: { a: PageId; b: PageId; n: number } | null;
  /** C03: silly breadcrumb and page number for this visit. */
  folio: { page: PageId; crumbs: string[]; pageLabel: string; backCrumb: number | null } | null;
}

// ------------------------------------------------------------------ buttons

export interface ButtonView {
  key: string;
  /** Visual label override (aria-label keeps the real name). null = the printed label. */
  label: string | null;
  /** Proof correction overlay: strike `from` (null = the printed label), write `to` above in red pencil. */
  proof: { from: string | null; to: string; n: number } | null;
  /** B01: translate offset in px (returns after 1200 ms). */
  dodge: { x: number; y: number; n: number } | null;
  /** Show the mitten cursor (pointer: fine) while a hover dodge is armed. */
  dodgeArmed: boolean;
  /** B03: the BACK IN 5 MINUTES card (stays focusable); mini Tinsel peeks with `peek`. */
  vanished: { card: string; peek: string; n: number } | null;
  /** B04: visual swap with a partner (translate by dx/dy; DOM order and focus stay put, CRITIC 30). */
  swap: { partner: string; dx: number; dy: number; n: number } | null;
  /** B05: SAFETY catch armed; show `label` until `until`. A second activation proceeds. */
  safety: { label: string; until: number; n: number } | null;
  /** B06: kraft chip on twine above the element (1.4 s). */
  chip: { text: string; n: number } | null;
  /** B10: colour flinch (1200 ms: red, burgundy, red, forest at 300 ms; CRITIC 11) with FLINCH_LABEL. */
  flinch: { label: string; n: number } | null;
  /** B11: laughing mini Tinsel from the top-right corner (1.2 s). */
  laugh: { text: string; n: number } | null;
  /** B08: the press strip run id (state.progress[strip]). */
  strip: string | null;
  /** B09: DONE! stamp (900 ms), then struck (1100 ms), then the real action with `line`. */
  pretend: { stage: 'stamp' | 'struck' | 'real'; stamp: string; struck: string; line: string; n: number } | null;
  /** Hero ladder step 0..6 (showcase key only). */
  ladder: number;
  /** Ladder step 5 scale (0.92 for 800 ms, then 1.04); 1 otherwise. */
  scale: number;
  /** V09 click wobble (degrees); reduced motion: a 200 ms brick outline flash. */
  wobble: { deg: number; n: number } | null;
  /** V12 jealous CTA: wiggle + JEALOUS_LABEL for 0.8 s. */
  jealous: { label: string; n: number } | null;
  /** Hero ladder step 1 on touch: the paper decoy appears where the ticket was. */
  decoy: { label: string; chip: string | null; n: number } | null;
  /** A gating troll is in progress (aria-busy). */
  busy: boolean;
  /** V10 museum-label tooltip while hovered or focused. */
  tooltip: { text: string; n: number } | null;
}

/** Hover or focus context for chaos.hover() (hover trolls are not MIs). */
export interface HoverContext {
  key: string;
  kind: MIKind;
  essential?: boolean;
  section?: PageId;
  el?: HTMLElement | null;
  modality?: Modality;
  pointer?: { x: number; y: number } | null;
  partners?: string[];
  cls?: ButtonClass;
}

/** Registered by TrollButton on mount (chaos.mountButton). */
export interface ButtonMount {
  key: string;
  kind: MIKind;
  essential?: boolean;
  section?: PageId;
  cls?: ButtonClass;
}

// ------------------------------------------------------------------ visuals, elf, signals

export type VisualView =
  | {
      id: number;
      type: 'V01';
      /** garland (3.5 s) or the Home stuck curtain (until pulled, max 5.5 s). */
      variant: 'garland' | 'curtain';
      /** data-chaos-coverable value of the covered element, and its rect at trigger time. */
      target: string | null;
      rect: Rect | null;
      until: number;
      /** Curtain: open fraction 0.4 to 1 and pull count. */
      open: number;
      pulls: number;
    }
  | { id: number; type: 'V03'; until: number }
  | { id: number; type: 'V04'; until: number; y: number; drop: boolean; stamp: boolean; context: 'home' | 'page' }
  | { id: number; type: 'V05'; until: number; reason: 'jealous' | 'ambient' | 'finale' | 'poke' | 'scroll' }
  | { id: number; type: 'V11'; until: number; text: string }
  | { id: number; type: 'V14'; until: number };

export interface ElfView {
  visible: boolean;
  mood: ElfMood;
  /** Current bubble text ('' when none). */
  line: string;
  /** Increments with every new line (re-trigger the word reveal). */
  bubbleId: number;
  entrance: ElfEntrance;
  exit: ElfExit;
  /** Engine-clock time the bubble auto-hides, or null. */
  hideAt: number | null;
  /** V02 peek from a [data-elf-perch] element edge (2.2 s). */
  peek: { perch: string; side: 'left' | 'right' | 'top' | 'bottom'; rect: Rect | null; n: number } | null;
  /** Rage 100: panic with the brass telephone. */
  telephone: boolean;
  /** CRITIC A9: a game is active, Tinsel retreats to a small perch outside the play area. */
  compact: boolean;
}

export interface RoomSignal {
  n: number;
  /** Engine-clock expiry. */
  until: number;
  data: string | number | null;
}

export interface ShakeView {
  n: number;
  ms: number;
  px: number;
  target: string;
}

// ------------------------------------------------------------------ ledgers and records

export interface MILedgerView {
  total: number;
  trolled: number;
  heavy: number;
  /** Last 24 outcomes: C clean, L light, M medium, H heavy. */
  window: ('C' | 'L' | 'M' | 'H')[];
  cleanStreak: number;
  debt: number;
  lastEventIds: EventId[];
  ratio: number;
}

export interface SectionLedgerView {
  page: PageId;
  visit: number;
  /** Distinct event ids fired on this page during this visit. */
  distinct: EventId[];
}

export interface GameRecord {
  best: number;
  played: number;
  won: number;
  /** Consecutive losses (mercy rules). */
  lossStreak: number;
}

export interface Stats {
  popupsShown: number;
  popupsClosed: number;
  gamesStarted: number;
  gamesCompleted: number;
  gamesWon: number;
  gamesWonIds: GameId[];
  peakRage: number;
  buttonClicks: number;
  trolls: number;
  elfPokes: number;
  rageClicks: number;
  loadersAt99: number;
  games: Record<GameId, GameRecord>;
}

export interface Settings {
  chaos: ChaosLevel;
  muted: boolean;
  sfx: boolean;
  music: boolean;
  motion: MotionPref;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  rage: number;
  games: number;
  achievements: number;
  popups: number;
  challenges: number;
  score: number;
  /** Engine-clock time (ms since epoch) the run was saved. */
  savedAt: number;
}

export interface RagePill {
  n: number;
  amount: number;
  reason: string;
  /** "+3 · Fake loading screen" */
  text: string;
  until: number;
}

export interface ProclamationView {
  open: boolean;
  n: number;
  /** In-layer Tinsel (CRITIC 35): line index 0 then 1 (+2 s). */
  tinsel: { line: string; mood: ElfMood } | null;
  /** The Santa letter, shown inside the Proclamation layer. */
  letter: string | null;
  nickname: string;
}

export interface UIOpenState {
  cabinet: boolean;
  contents: boolean;
  privacy: boolean;
}

export interface ChaosState {
  started: boolean;
  page: PageId;
  prevPage: PageId | null;
  /** Increments with every page enter. */
  visit: number;
  tier: Tier;
  rage: number;
  /** 0..5 (also on <html data-rage-level>). */
  rageLevel: number;
  rageMaxed: boolean;
  /** Up to 3 rage pills alive. */
  ragePills: RagePill[];
  /** CRITIC A5: a second 100 after RESET shows AGAIN? for 3 s. */
  rageAgain: { n: number; until: number } | null;
  cooling: boolean;
  cooldownUntil: number;
  popups: Popup[];
  queue: QueuedView[];
  seqCount: number;
  chain: { seq: SeqId; step: number; length: number } | null;
  /** True when any centre popup is on screen (the one flat scrim, z 55). */
  scrim: boolean;
  progress: Record<string, ProgressView>;
  /** The running page or overlay (Press Room) run id, or null. */
  fullscreen: string | null;
  interstitial: InterstitialView | null;
  nav: NavView;
  cosmetics: NavCosmetics;
  visuals: VisualView[];
  tabTitle: string | null;
  shake: ShakeView | null;
  buttons: Record<string, ButtonView>;
  elf: ElfView;
  proof: { count: number; level: number; sweep: number };
  proclamation: ProclamationView;
  probation: boolean;
  greetingRevealed: boolean;
  rewardZoneUntil: number;
  peaceUntil: number;
  mi: MILedgerView;
  section: SectionLedgerView;
  game: { active: GameId | null; heckle: { who: 'tinsel' | 'santa'; line: string; n: number } | null };
  settings: Settings;
  reducedMotion: boolean;
  ui: UIOpenState;
  stats: Stats;
  achievements: AchievementId[];
  challenges: ChallengeId[];
  nickname: string;
  leaderboard: LeaderboardEntry[];
  cookieNoticeDismissed: boolean;
  signals: Record<string, RoomSignal>;
}

// ------------------------------------------------------------------ rooms

export interface EntryStep {
  /** Ms after the page is shown. */
  at: number;
  /** Section-ledger id (distinct per visit), e.g. 'WS-E1'. */
  id: EventId;
  /** One of these runs. Lines are forced (they are part of the script). */
  elf?: { lines: readonly string[]; mood?: ElfMood; entrance?: ElfEntrance };
  /** A room-drawn effect: chaos.signal(name, ms, data). */
  signal?: { name: string; ms: number; data?: string | number };
  /** A popup interruption (blocked by limits: replaced by the room's spares). */
  popup?: { body: PopupBody; slot?: PopupSlot; autoMs?: number };
  /** A built-in event by id (e.g. 'V02' with a perch, 'V05', 'V12' on a key, 'V01' garland on a target). */
  event?: { id: EventId; perch?: string; key?: string; target?: string };
  /** Custom: return false when blocked. */
  run?: () => boolean | void;
  /** Max times per session (e.g. the Home curtain jam: 2). */
  maxPerSession?: number;
}

export interface RoomDef {
  /** Replaces the built-in entry script for this page. Each step may list variants (one is picked). */
  entry?: readonly (EntryStep | readonly EntryStep[])[];
  /** Replacements when a step is blocked, tried in order. */
  spares?: readonly EntryStep[];
  /** Section-specific MI or ambient events, weighed with the section boost. */
  events?: readonly EventDef[];
}
