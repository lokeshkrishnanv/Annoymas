import { parsePageHash, type PageId } from '../../data/chapters';
import { COOKIE_FINE_PRINT } from '../../data/copy/privacy';
import type { GameEvents } from '../../games/types';
import { SoundManager, type SoundName } from '../SoundManager';
import { clearAll as clearLocal, sessionClear } from '../storage';
import { Clock, Timers } from './clock';
import { HARD, LEVELS, rageLevelOf, tierRow, type TierRow } from './config';
import { hydrate, Persister, type PersistKey, type SessionRecord } from './persist';
import { Store } from './store';
import { computeTier, trollRate } from './tiers';
import { Ambient } from './ambient';
import { Buttons } from './buttons';
import { Dev } from './dev';
import { registerPopupEvents } from './events';
import { ElfSys } from './elf';
import { Games } from './games';
import { MI } from './mi';
import { Nav } from './nav';
import { Popups } from './popups';
import { ProgressSys } from './progress';
import { RageSys } from './rage';
import { Records } from './records';
import { Sections } from './sections';
import { Select } from './select';
import { Sequences } from './sequences';
import { SettingsSys } from './settings';
import { Visuals } from './visual';
import { initialState } from './initial';
import { resetChaos } from './reset';
import type {
  AchievementId,
  ButtonMount,
  ChallengeId,
  ChaosLevel,
  ChaosState,
  ElfMood,
  FlowId,
  GameId,
  HoverContext,
  MIContext,
  MIResult,
  MotionPref,
  NavSource,
  Outcome,
  PopupBody,
  PopupResult,
  ProgressOptions,
  ProgressPlan,
  RoomDef,
  SeqId,
  SpawnOptions,
  Tier,
} from './types';

export interface StartOptions {
  /** Run the ambient scheduler (default true). */
  ambient?: boolean;
  /** Run the session-open timeline on a fresh session (default true). */
  opening?: boolean;
  /** Run page entry scripts (default true). */
  entryScripts?: boolean;
  /** Read and write location.hash (default true). */
  hashRouting?: boolean;
}

export interface DevLogEntry {
  /** Ms since start(). */
  t: number;
  id: string;
  info: string;
}

/**
 * The Annoyance Engine v2. One instance (`chaos`) owns all chaos state and logic; UI layers render
 * ChaosState and call the public methods below. Internal subsystems are public fields for the
 * engine's own modules; UI code must use only the methods documented in ENGINE_API.md.
 */
export class Engine {
  readonly clock = new Clock();
  readonly timers = new Timers(this.clock);
  readonly store: Store;
  session: SessionRecord;
  freshSession: boolean;
  readonly persister: Persister;
  opts: Required<StartOptions> = { ambient: true, opening: true, entryScripts: true, hashRouting: true };
  started = false;
  bootAt = 0;
  lastInputAt = 0;
  logEntries: DevLogEntry[] = [];
  private detach: (() => void)[] = [];
  private baseTitle: string | null = null;
  private visibleSince: number | null = null;

  /** @internal subsystems */
  readonly settingsSys: SettingsSys;
  readonly records: Records;
  readonly rageSys: RageSys;
  readonly elf: ElfSys;
  readonly popups: Popups;
  readonly seq: Sequences;
  readonly progressSys: ProgressSys;
  readonly nav: Nav;
  readonly buttons: Buttons;
  readonly visuals: Visuals;
  readonly select: Select;
  readonly mi: MI;
  readonly sections: Sections;
  readonly games: Games;
  readonly ambient: Ambient;
  readonly dev: Dev;

  constructor() {
    const now = this.clock.now();
    const h = typeof window !== 'undefined' ? hydrate(now) : null;
    if (!h) throw new Error('The Annoyance Engine needs a browser window.');
    this.session = h.session;
    this.freshSession = h.freshSession;
    const page = (typeof window !== 'undefined' && parsePageHash(window.location.hash)) || 'home';
    this.store = new Store(initialState(h, page, now));
    this.persister = new Persister(
      () => ({
        values: {
          settings: this.state.settings,
          stats: this.state.stats,
          achievements: this.state.achievements,
          challenges: this.state.challenges,
          nickname: this.state.nickname,
          leaderboard: this.state.leaderboard,
          'cookie-notice': this.state.cookieNoticeDismissed,
        },
        session: this.session,
      }),
      (ms, fn) => window.setTimeout(fn, ms),
      (id) => window.clearTimeout(id),
    );
    if (!h.nicknameWasStored) this.persist('nickname');
    this.select = new Select(this);
    this.settingsSys = new SettingsSys(this);
    this.records = new Records(this);
    this.rageSys = new RageSys(this);
    this.elf = new ElfSys(this);
    this.popups = new Popups(this);
    this.seq = new Sequences(this);
    this.progressSys = new ProgressSys(this);
    this.nav = new Nav(this);
    this.buttons = new Buttons(this);
    this.visuals = new Visuals(this);
    this.mi = new MI(this);
    this.sections = new Sections(this);
    this.games = new Games(this);
    this.ambient = new Ambient(this);
    this.dev = new Dev(this);
    registerPopupEvents(this, COOKIE_FINE_PRINT.text);
    this.settingsSys.applyHtml();
    this.rageSys.applyHtml();
  }

  // ================================================================== store

  get state(): ChaosState {
    return this.store.state;
  }

  getState = (): ChaosState => this.store.state;

  subscribe = (l: () => void): (() => void) => this.store.subscribe(l);

  /** @internal */
  set(patch: Partial<ChaosState>): void {
    this.store.set(patch);
  }

  /** @internal */
  persist(...keys: PersistKey[]): void {
    this.persister.mark(...keys);
  }

  /** @internal */
  markSession(): void {
    this.persister.markSession();
  }

  /** Engine time in ms (Date.now() in production). */
  now(): number {
    return this.clock.now();
  }

  /** @internal every engine timer goes through here. */
  after(ms: number, fn: () => void, label = ''): number {
    return this.timers.after(ms, fn, label);
  }

  /** @internal */
  cancel(id: number | null | undefined): void {
    this.timers.cancel(id);
  }

  /** @internal */
  log(id: string, info = ''): void {
    const t = Math.round(this.now() - this.bootAt);
    this.logEntries.push({ t, id, info });
    if (this.logEntries.length > 600) this.logEntries.splice(0, this.logEntries.length - 600);
  }

  get reducedMotion(): boolean {
    return this.state.reducedMotion;
  }

  /** @internal current tier (never goes down except via RESET or the finale). */
  tier(): Tier {
    return computeTier(this);
  }

  /** @internal */
  tierRow(): TierRow {
    return tierRow(this.tier());
  }

  /** @internal troll rate for the current tier and chaos level. */
  rate(): number {
    return trollRate(this.tier(), this.state.settings.chaos);
  }

  /** @internal */
  level() {
    return LEVELS[this.state.settings.chaos];
  }

  /** @internal */
  isMobile(): boolean {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }

  /** @internal Reward Zone or RESET peace: no trolls and no MI accounting. */
  quiet(): boolean {
    const now = this.now();
    return now < this.state.rewardZoneUntil || now < this.state.peaceUntil;
  }

  /** @internal active seconds since the session (or the last RESET) started, visible time only. */
  activeMs(): number {
    const extra = this.visibleSince != null ? this.now() - this.visibleSince : 0;
    return this.session.activeMs + extra;
  }

  /** @internal fold visible time into the session record (on hide, RESET, save). */
  foldActive(): void {
    if (this.visibleSince != null) {
      const now = this.now();
      this.session.activeMs += now - this.visibleSince;
      this.visibleSince = now;
    }
  }

  /** @internal */
  resetActive(): void {
    this.session.activeMs = 0;
    this.visibleSince = document.visibilityState === 'visible' ? this.now() : null;
  }

  // ================================================================== lifecycle

  /** Start listeners, the ambient scheduler and the session-open script. Idempotent; returns stop (StrictMode-safe). */
  start(opts: StartOptions = {}): () => void {
    if (this.started) return () => this.stop();
    this.opts = { ambient: true, opening: true, entryScripts: true, hashRouting: true, ...opts };
    this.started = true;
    this.bootAt = this.now();
    this.lastInputAt = this.bootAt;
    this.visibleSince = document.visibilityState === 'visible' ? this.now() : null;
    this.installListeners();
    if (this.opts.hashRouting) this.nav.syncHashOnStart();
    SoundManager.configure(this.settingsSys.audioFlags());
    this.set({ started: true });
    this.log('start', this.freshSession ? 'fresh session' : 'resumed session');
    this.sections.boot();
    if (this.opts.ambient) this.ambient.start();
    this.ambient.scheduleTierCheck();
    return () => this.stop();
  }

  /** Clear every timer and listener and settle every pending promise. Persistent data is kept. */
  stop(): void {
    if (!this.started) return;
    this.started = false;
    this.foldActive();
    this.detach.forEach((fn) => fn());
    this.detach = [];
    this.select.abortAll('cancelled');
    this.progressSys.abortAll('cancelled');
    this.popups.clearAll('cancelled');
    this.nav.stop();
    this.ambient.stop();
    this.visuals.clearAll();
    this.buttons.clearAll();
    this.elf.hide();
    this.timers.clearAll();
    this.persister.detach();
    this.persister.flush();
    SoundManager.dispose();
    this.set({ started: false });
    this.log('stop');
  }

  private installListeners(): void {
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(type, fn, o);
      this.detach.push(() => window.removeEventListener(type, fn, o));
    };
    on('pointerdown', (e) => this.onPointerDown(e), { capture: true });
    on('keydown', (e) => this.onKeyDown(e), { capture: true });
    on('pointerup', () => SoundManager.unlock(), { passive: true });
    on('pointermove', () => {
      this.lastInputAt = this.now();
    }, { passive: true });
    on('scroll', () => this.onScroll(), { passive: true });
    on('focusin', (e) => this.onFocusIn(e), { capture: true });
    on('input', (e) => this.onInput(e), { capture: true });
    on('change', (e) => this.onChange(e), { capture: true });
    on('copy', () => this.visuals.warning('copy'));
    on('hashchange', () => this.nav.onHashChange());
    on('pagehide', () => {
      this.foldActive();
      this.markSession();
      this.persister.flush();
    });
    const onVis = () => {
      if (document.hidden) {
        this.foldActive();
        this.visibleSince = null;
        SoundManager.configure({ ...this.settingsSys.audioFlags(), music: false });
        this.markSession();
        this.persister.flush();
      } else {
        this.visibleSince = this.now();
        SoundManager.configure(this.settingsSys.audioFlags());
      }
    };
    document.addEventListener('visibilitychange', onVis);
    this.detach.push(() => document.removeEventListener('visibilitychange', onVis));
    try {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onMql = () => this.settingsSys.onSystemMotion(mql.matches);
      mql.addEventListener('change', onMql);
      this.detach.push(() => mql.removeEventListener('change', onMql));
    } catch {
      /* old browsers */
    }
  }

  private onPointerDown(e: PointerEvent): void {
    SoundManager.unlock();
    this.lastInputAt = this.now();
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest('button, a, [role="button"]')) this.records.countButtonClick();
    if (!target?.closest('[data-chaos-game]')) this.mi.onRawClick();
    this.seq.onUserInput('pointer', target);
  }

  private onKeyDown(e: KeyboardEvent): void {
    SoundManager.unlock();
    this.lastInputAt = this.now();
    if (e.key === 'Escape') {
      if (this.escapeTop()) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey) {
      if (e.code === 'KeyR') {
        e.preventDefault();
        this.reset();
        return;
      }
      if (e.code === 'KeyM') {
        e.preventDefault();
        this.toggleMute();
        return;
      }
    }
    this.seq.onUserInput('key', e.target instanceof Element ? e.target : null);
  }

  private onScroll(): void {
    this.lastInputAt = this.now();
    this.visuals.onScroll();
  }

  private onFocusIn(e: FocusEvent): void {
    const t = e.target;
    if (t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && /^(text|email|search|number|tel|url|)$/.test(t.type))) {
      this.visuals.onFieldFocus(t);
    }
  }

  private onInput(e: Event): void {
    const t = e.target;
    if (t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement) this.visuals.onTyping(t);
  }

  private onChange(e: Event): void {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.type === 'radio') this.visuals.warning('radio');
  }

  // ================================================================== public API: interactions

  /** Every meaningful interaction (CTA, submit, nav link, toy...) goes through here. */
  interact(ctx: MIContext): Promise<MIResult> {
    return this.mi.interact(ctx);
  }

  /** Pointer enter or focus on a trollable control (hover trolls are not MIs). */
  hover(ctx: HoverContext): void {
    this.buttons.hover(ctx);
  }

  hoverEnd(key: string): void {
    this.buttons.hoverEnd(key);
  }

  /** Hero ladder step 1 on touch: the paper decoy was tapped (not an MI). */
  decoyClick(key: string): void {
    this.buttons.decoyClick(key);
  }

  /** TrollButton registers itself on mount; call the returned function on unmount. */
  mountButton(info: ButtonMount): () => void {
    return this.buttons.mount(info);
  }

  // ================================================================== public API: popups

  /** The popup's X (in-material CloseX). */
  closePopup(id: number): void {
    this.popups.close(id);
  }

  /** A popup action button (value from PopupAction.value). */
  act(id: number, value: string): void {
    this.popups.act(id, value);
  }

  /** Hover or touchstart on a popup part that swaps once ('accept' on the tin, 'block' on permission, '5' on the rating card). */
  popupHover(id: number, part: string): void {
    this.popups.hover(id, part);
  }

  /** Escape: closes the top surface (sheet, Proclamation, Press Room, interstitial, then the top popup). */
  escapeTop(): boolean {
    return this.popups.escapeTop();
  }

  /** Remove a popup programmatically (rooms: e.g. their own requested dialog). */
  dismiss(id: number, value: string | null = null): void {
    this.popups.remove(id, { value, by: value == null ? 'close' : 'action' });
  }

  /** A requested dialog (essential): never blocked by cooldown, evicts the oldest interruption, or queues. */
  open(body: PopupBody, opts: Omit<SpawnOptions, 'essential' | 'onResolve'> = {}): Promise<PopupResult> {
    return new Promise((resolve) => {
      this.popups.spawn(body, { source: 'requested', ...opts, essential: true, onResolve: resolve });
    });
  }

  /** An interruption from a room (obeys every limit). Resolves with by 'system' and value null if it could not show. */
  popup(body: PopupBody, opts: Omit<SpawnOptions, 'essential' | 'onResolve'> = {}): Promise<PopupResult> {
    return new Promise((resolve) => {
      const id = this.popups.spawn(body, { source: 'room', ...opts, essential: false, onResolve: resolve });
      if (id < 0) resolve({ value: null, by: 'system' });
    });
  }

  /** True when an interruption with this much sequence room could show right now. */
  canInterrupt(room = 1): boolean {
    return this.popups.canInterrupt(room);
  }

  /** Essential feedback tape (top-right). Identical text already on screen is not stacked. */
  tape(text: string): void {
    this.popups.feedbackTape(text);
  }

  /** Honest destructive confirm (Burn the Records, clear the board, abandon game). X and Escape cancel. Never trolled. */
  confirmNecessary(opts: { question: string; yes: string; no: string }): Promise<boolean> {
    return this.popups.confirmNecessary(opts);
  }

  /** P06-style unnecessary confirm. Resolves true (proceed) if it cannot show, on Yes, X, Escape or engine removal. */
  confirmUnnecessary(opts: { question: string; yes?: string; no?: string }): Promise<boolean> {
    return this.seq.unnecessaryConfirm(opts, null);
  }

  /** Start a named sequence directly (dev, Advent door 6 runs 'S2'). Resolves 'done' if the gated action may proceed. */
  runSequence(seq: SeqId): Promise<Outcome> {
    return this.seq.runDirect(seq);
  }

  // ================================================================== public API: loaders

  /** The progress primitive: climbs to 99, holds exactly 99 for 10.25 to 12.5 s, completes. */
  progress(plan: ProgressPlan, opts: ProgressOptions = {}): Promise<'done' | 'cancelled'> {
    return this.progressSys.run(plan, opts);
  }

  /** Cancel a running loader by run id (form data is the room's; nothing completes). */
  cancelProgress(runId: string): void {
    this.progressSys.cancel(runId);
  }

  // ================================================================== public API: navigation

  /** Navigate. Nav controls call this inside their MIContext action; 'browser' and 'safe' are never intercepted. */
  navigate(to: PageId, source: NavSource = 'link'): void {
    this.nav.navigate(to, source);
  }

  /** The in-page Back sign (folio). */
  goBack(): void {
    this.nav.goBack();
  }

  /** Answer the active interstitial ('proceed' for X and Escape; see ENGINE_API.md for per-id actions). */
  interstitialAct(action: string): void {
    this.nav.interstitialAct(action);
  }

  /** Hover or touchstart on an interstitial part (N02 'prepared' swaps once). */
  interstitialHover(part: string): void {
    this.nav.interstitialHover(part);
  }

  /** A click on a silly breadcrumb (C03). */
  crumbClick(index: number): void {
    this.nav.crumbClick(index);
  }

  // ================================================================== public API: effects

  /** The only screen shake: clamped to 500 ms and 6 px (3 px mobile), 4 s gap, no-op in reduced motion. */
  shake(ms: number): boolean {
    return this.visuals.shake(ms, 'page');
  }

  /** A local jolt of one object (cabinet, press, plaque): capped at 500 ms, no-op in reduced motion. */
  jolt(target: string | HTMLElement, ms: number): boolean {
    return this.visuals.jolt(target, ms);
  }

  /** Room-drawn effects driven by the engine's timelines: state.signals[name] for ms. */
  signal(name: string, ms: number, data?: string | number): void {
    this.sections.signal(name, ms, data);
  }

  /** Pull the Home stuck curtain's rope (decor, not an MI). */
  pullCurtain(): void {
    this.visuals.pullCurtain();
  }

  /** Tug the garland (it bounces up and leaves). */
  tugGarland(): void {
    this.visuals.tugGarland();
  }

  /** Poke a decor object that has its own Tinsel line (the Home tree). */
  pokeTree(): void {
    this.visuals.pokeTree();
  }

  addRage(amount: number, reason: string): void {
    this.rageSys.add(amount, reason);
  }

  /** Play a sound cue (obeys MUTE and the sound-effects toggle). */
  sfx(name: SoundName): void {
    SoundManager.play(name);
  }

  /** The chrome sets the page title; V13 tab trolls restore it. */
  setBaseTitle(title: string): void {
    this.baseTitle = title;
    if (!this.state.tabTitle) document.title = title;
  }

  /** @internal */
  getBaseTitle(): string {
    return this.baseTitle ?? document.title;
  }

  // ================================================================== public API: dock, settings, sheets

  /** RESET CHAOS (10.16). Also Alt+Shift+R. */
  reset(): void {
    resetChaos(this);
  }

  /** MUTE, the master audio toggle (also Alt+Shift+M). */
  toggleMute(): void {
    this.settingsSys.setMuted(!this.state.settings.muted);
  }

  setMuted(muted: boolean): void {
    this.settingsSys.setMuted(muted);
  }

  setSfx(on: boolean): void {
    this.settingsSys.setSfx(on);
  }

  setMusic(on: boolean): void {
    this.settingsSys.setMusic(on);
  }

  setChaos(level: ChaosLevel): void {
    this.settingsSys.setChaos(level);
  }

  setMotion(motion: MotionPref): void {
    this.settingsSys.setMotion(motion);
  }

  openCabinet(open: boolean): void {
    this.settingsSys.setSheet('cabinet', open);
  }

  openContents(open: boolean): void {
    this.settingsSys.setSheet('contents', open);
  }

  openPrivacy(open: boolean): void {
    this.settingsSys.setSheet('privacy', open);
  }

  /** Close the Proclamation: 'keep' (KEEP THE TITLE, the brass X, Escape) or 'pardon' (ACCEPT THE PARDON). */
  closeProclamation(how: 'keep' | 'pardon' = 'keep'): void {
    this.rageSys.closeProclamation(how);
  }

  /** The finale card flipped: Reward Zone for 60 s, then Probation. */
  revealGreeting(): void {
    this.rageSys.revealGreeting();
  }

  // ================================================================== public API: the elf

  /** Clicking the bell tip summons Tinsel (a safe control). */
  summonElf(): void {
    this.elf.summon();
  }

  pokeElf(): void {
    this.elf.poke();
  }

  closeElfBubble(): void {
    this.elf.close();
  }

  elfSay(line: string, opts: { mood?: ElfMood; force?: boolean } = {}): boolean {
    return this.elf.say(line, opts);
  }

  // ================================================================== public API: records

  unlock(id: AchievementId): void {
    this.records.unlock(id);
  }

  completeChallenge(id: ChallengeId): void {
    this.records.completeChallenge(id);
  }

  /** A flow the visitor finished (P07 1600 ms later, plus its achievement and challenge). */
  flowSuccess(flow: FlowId, copy?: { body: string; actions: string[] }): void {
    this.records.flowSuccess(flow, copy);
  }

  setNickname(name: string): string {
    return this.records.setNickname(name);
  }

  randomNickname(): string {
    return this.records.randomNickname();
  }

  /** Save the current run to the leaderboard (SAVE MY RUN's action). */
  saveRun() {
    return this.records.saveRun();
  }

  /** Call after a necessary confirm. */
  clearLeaderboard(): void {
    this.records.clearLeaderboard();
  }

  /** Burn the Records: erase every merrychaos: key and the session, then reload. Call after the honest confirm. */
  burnRecords(): void {
    this.stop();
    this.persister.blocked = true;
    clearLocal();
    sessionClear();
    window.location.hash = '#home';
    window.location.reload();
  }

  // ================================================================== public API: games and rooms

  /** A GameEvents implementation for src/games/types.ts, bound to one game. */
  gameEvents(id: GameId): GameEvents {
    return this.games.events(id);
  }

  gameStart(id: GameId): void {
    this.games.start(id);
  }

  gameEnd(id: GameId, result: { won: boolean; score: number }): void {
    this.games.end(id, result);
  }

  gameAbort(id?: GameId): void {
    this.games.abort(id);
  }

  /** Register a room's entry script, spares and section events. Returns unregister. */
  registerRoom(page: PageId, def: RoomDef): () => void {
    return this.sections.register(page, def);
  }

  /** @internal level index helper for hooks. */
  rageLevelIndex(): number {
    return rageLevelOf(this.state.rage);
  }

  /** @internal */
  static readonly HARD = HARD;
}
