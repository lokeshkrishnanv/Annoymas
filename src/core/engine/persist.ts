import { isPageId, type PageId } from '../../data/chapters';
import { isAchievementId, isChallengeId, type AchievementId, type ChallengeId } from '../../data/copy/achievements';
import { NICKNAMES, NICKNAME_MAX } from '../../data/copy/common';
import { random } from '../random';
import { loadRaw, save, sessionLoad, sessionSave } from '../storage';
import { LEVELS, RESERVED_NAV, type ReservedNavUnit } from './config';
import type { ChaosLevel, GameId, GameRecord, LeaderboardEntry, MotionPref, Settings, Stats } from './types';

/*
 * Hydration guards (kept from v1 and hardened): everything loaded from storage is shape-checked.
 * Enum keys are validated with Object.prototype.hasOwnProperty, never the `in` operator
 * (a v1 bug let chaos:"constructor" through). Numbers are finite and >= 0, ids are deduped.
 */

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const num = (v: unknown, max = Number.MAX_SAFE_INTEGER): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0;
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
/** Finite time or -Infinity (JSON stores -Infinity as null). */
const time = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : -Infinity);
const uniq = <T,>(a: T[]): T[] => [...new Set(a)];

export const GAME_IDS: readonly GameId[] = ['chimney', 'switchboard', 'vise'];
const GAME_SET: Record<string, true> = { chimney: true, switchboard: true, vise: true };
/** v1 stored catch / buttons / unwrap. */
const V1_GAME: Record<string, GameId> = { catch: 'chimney', buttons: 'switchboard', unwrap: 'vise' };
const isGameId = (v: unknown): v is GameId => typeof v === 'string' && has(GAME_SET, v);
const toGameId = (v: unknown): GameId | null => (isGameId(v) ? v : typeof v === 'string' && has(V1_GAME, v) ? V1_GAME[v] : null);

export const DEFAULT_SETTINGS: Settings = { chaos: 'medium', muted: false, sfx: true, music: false, motion: 'system' };

export function sanitizeSettings(raw: unknown): Settings {
  const s = isObj(raw) ? raw : {};
  const chaos: ChaosLevel = typeof s.chaos === 'string' && has(LEVELS, s.chaos) ? (s.chaos as ChaosLevel) : DEFAULT_SETTINGS.chaos;
  const m = s.motion;
  const motion: MotionPref = m === 'system' || m === 'reduced' || m === 'full' ? m : m === 'reduce' ? 'reduced' : DEFAULT_SETTINGS.motion;
  return {
    chaos,
    muted: bool(s.muted, DEFAULT_SETTINGS.muted),
    sfx: bool(s.sfx, DEFAULT_SETTINGS.sfx),
    music: bool(s.music, DEFAULT_SETTINGS.music),
    motion,
  };
}

export const freshGameRecord = (): GameRecord => ({ best: 0, played: 0, won: 0, lossStreak: 0 });

export function freshStats(): Stats {
  return {
    popupsShown: 0,
    popupsClosed: 0,
    gamesStarted: 0,
    gamesCompleted: 0,
    gamesWon: 0,
    gamesWonIds: [],
    peakRage: 0,
    buttonClicks: 0,
    trolls: 0,
    elfPokes: 0,
    rageClicks: 0,
    loadersAt99: 0,
    games: { chimney: freshGameRecord(), switchboard: freshGameRecord(), vise: freshGameRecord() },
  };
}

export function sanitizeStats(raw: unknown): { stats: Stats; legacyChallenges: string[] } {
  const s = isObj(raw) ? raw : {};
  const st = freshStats();
  st.popupsShown = num(s.popupsShown ?? s.popupsSeen);
  st.popupsClosed = num(s.popupsClosed ?? s.popupsSurvived);
  st.gamesStarted = num(s.gamesStarted);
  st.gamesCompleted = num(s.gamesCompleted);
  st.buttonClicks = num(s.buttonClicks);
  st.trolls = num(s.trolls);
  st.elfPokes = num(s.elfPokes);
  st.rageClicks = num(s.rageClicks);
  st.loadersAt99 = num(s.loadersAt99);
  st.peakRage = num(s.peakRage, 100);
  const wonRaw = Array.isArray(s.gamesWonIds) ? s.gamesWonIds : Array.isArray(s.gamesWon) ? s.gamesWon : [];
  st.gamesWonIds = uniq(wonRaw.map(toGameId).filter((g): g is GameId => g !== null));
  st.gamesWon = Math.max(num(typeof s.gamesWon === 'number' ? s.gamesWon : 0), st.gamesWonIds.length);
  const gamesRaw = isObj(s.games) ? s.games : {};
  for (const k of Object.keys(gamesRaw)) {
    const id = toGameId(k);
    const r = gamesRaw[k];
    if (!id || !isObj(r)) continue;
    st.games[id] = { best: num(r.best), played: num(r.played), won: num(r.won), lossStreak: num(r.lossStreak, 99) };
  }
  const legacyChallenges = Array.isArray(s.challenges) ? s.challenges.filter((x): x is string => typeof x === 'string') : [];
  return { stats: st, legacyChallenges };
}

const V1_CHALLENGE: Record<string, ChallengeId> = { 'game:catch': 'game:chimney', 'game:buttons': 'game:switchboard', 'game:unwrap': 'game:vise' };

export function sanitizeChallenges(raw: unknown, legacy: string[] = []): ChallengeId[] {
  const list = [...(Array.isArray(raw) ? raw : []), ...legacy];
  const out: ChallengeId[] = [];
  for (const v of list) {
    const id = typeof v === 'string' && has(V1_CHALLENGE, v) ? V1_CHALLENGE[v] : v;
    if (isChallengeId(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

export function sanitizeAchievements(raw: unknown): AchievementId[] {
  const out: AchievementId[] = [];
  if (Array.isArray(raw)) for (const v of raw) if (isAchievementId(v) && !out.includes(v)) out.push(v);
  return out;
}

export function sanitizeNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const t = raw.replace(/\s+/g, ' ').trim().slice(0, NICKNAME_MAX).trim();
  return t ? t : null;
}

export function randomNickname(): string {
  const base = NICKNAMES[Math.floor(random() * NICKNAMES.length)];
  return /\d{3}$/.test(base) ? base.replace(/\d{3}$/, String(Math.floor(random() * 999) + 1).padStart(3, '0')) : base;
}

export function patienceScore(r: { rage: number; games: number; achievements: number; popups: number; challenges: number }): number {
  return Math.round(r.rage * 2 + r.games * 40 + r.achievements * 30 + r.popups * 5 + r.challenges * 25);
}

export function sanitizeLeaderboard(raw: unknown): LeaderboardEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: LeaderboardEntry[] = [];
  for (const e of raw) {
    if (!isObj(e) || typeof e.id !== 'string' || !e.id || seen.has(e.id)) continue;
    const nickname = sanitizeNickname(e.nickname);
    if (!nickname) continue;
    seen.add(e.id);
    const entry: LeaderboardEntry = {
      id: e.id.slice(0, 40),
      nickname,
      rage: num(e.rage, 100),
      games: num(e.games, 9999),
      achievements: num(e.achievements, 16),
      popups: num(e.popups, 99999),
      challenges: num(e.challenges, 10),
      score: 0,
      savedAt: num(e.savedAt),
    };
    entry.score = patienceScore(entry);
    out.push(entry);
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 25);
}

// ------------------------------------------------------------------ session record (sessionStorage)

export interface NavLedgerRec {
  trolls: number;
  interceptions: number;
  cosmetics: number;
  signatureDone: PageId[];
  cleanNext: PageId[];
  /** End of the previous interception (CRITIC 8: gaps measured from the end). */
  lastInterceptEndAt: number;
  lastNavTrollAt: number;
  lastWasIntercepted: boolean;
  fullscreenLoaders: number;
  lastFullscreenLoaderAt: number;
  backConfirms: number;
  finaleIntercepted: boolean;
  reservedUsed: ReservedNavUnit[];
  budgetLineSaid: boolean;
}

export interface SessionRecord {
  v: 2;
  startedAt: number;
  nav: NavLedgerRec;
  /** Named-sequence and per-event session counts (kept by RESET). */
  eventCounts: Record<string, number>;
  /** First-visit and once-per-session flags. */
  flags: Record<string, boolean>;
  /** Per-session counters (entry-step caps, pokes, bubble closes...). */
  counters: Record<string, number>;
  rage: number;
  rageMaxed: boolean;
  probation: boolean;
  tierFloor: number;
  activeMs: number;
  miTotal: number;
  /** B08 once per key per session. */
  b08Used: string[];
  /** P07 once per flow. */
  flowsDone: string[];
}

export function freshNav(): NavLedgerRec {
  return {
    trolls: 0,
    interceptions: 0,
    cosmetics: 0,
    signatureDone: [],
    cleanNext: [],
    lastInterceptEndAt: -Infinity,
    lastNavTrollAt: -Infinity,
    lastWasIntercepted: false,
    fullscreenLoaders: 0,
    lastFullscreenLoaderAt: -Infinity,
    backConfirms: 0,
    finaleIntercepted: false,
    reservedUsed: [],
    budgetLineSaid: false,
  };
}

export function freshSession(now: number): SessionRecord {
  return {
    v: 2,
    startedAt: now,
    nav: freshNav(),
    eventCounts: {},
    flags: {},
    counters: {},
    rage: 0,
    rageMaxed: false,
    probation: false,
    tierFloor: 1,
    activeMs: 0,
    miTotal: 0,
    b08Used: [],
    flowsDone: [],
  };
}

const pages = (v: unknown): PageId[] => (Array.isArray(v) ? uniq(v.filter(isPageId)) : []);
const strs = (v: unknown, max = 64): string[] => (Array.isArray(v) ? uniq(v.filter((x): x is string => typeof x === 'string')).slice(0, max) : []);
function counts(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (isObj(v)) for (const k of Object.keys(v).slice(0, 200)) if (k.length <= 40) out[k] = num(v[k], 10000);
  return out;
}
function flags(v: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (isObj(v)) for (const k of Object.keys(v).slice(0, 200)) if (k.length <= 40 && v[k] === true) out[k] = true;
  return out;
}

export function sanitizeSession(raw: unknown, now: number): { session: SessionRecord; fresh: boolean } {
  if (!isObj(raw) || raw.v !== 2) return { session: freshSession(now), fresh: true };
  const n = isObj(raw.nav) ? raw.nav : {};
  const reserved = Array.isArray(n.reservedUsed)
    ? uniq(n.reservedUsed.filter((x): x is ReservedNavUnit => typeof x === 'string' && (RESERVED_NAV as readonly string[]).includes(x)))
    : [];
  const nav: NavLedgerRec = {
    trolls: num(n.trolls, 10),
    interceptions: num(n.interceptions, 7),
    cosmetics: num(n.cosmetics, 4),
    signatureDone: pages(n.signatureDone),
    cleanNext: pages(n.cleanNext),
    lastInterceptEndAt: time(n.lastInterceptEndAt),
    lastNavTrollAt: time(n.lastNavTrollAt),
    lastWasIntercepted: n.lastWasIntercepted === true,
    fullscreenLoaders: num(n.fullscreenLoaders, 6),
    lastFullscreenLoaderAt: time(n.lastFullscreenLoaderAt),
    backConfirms: num(n.backConfirms, 2),
    finaleIntercepted: n.finaleIntercepted === true,
    reservedUsed: reserved,
    budgetLineSaid: n.budgetLineSaid === true,
  };
  const session: SessionRecord = {
    v: 2,
    startedAt: typeof raw.startedAt === 'number' && Number.isFinite(raw.startedAt) ? raw.startedAt : now,
    nav,
    eventCounts: counts(raw.eventCounts),
    flags: flags(raw.flags),
    counters: counts(raw.counters),
    rage: num(raw.rage, 100),
    rageMaxed: raw.rageMaxed === true,
    probation: raw.probation === true,
    tierFloor: Math.min(5, Math.max(1, Math.round(num(raw.tierFloor, 5)) || 1)),
    activeMs: num(raw.activeMs),
    miTotal: num(raw.miTotal),
    b08Used: strs(raw.b08Used),
    flowsDone: strs(raw.flowsDone, 10),
  };
  return { session, fresh: false };
}

// ------------------------------------------------------------------ hydration and saving

export interface Hydrated {
  settings: Settings;
  stats: Stats;
  achievements: AchievementId[];
  challenges: ChallengeId[];
  nickname: string;
  nicknameWasStored: boolean;
  leaderboard: LeaderboardEntry[];
  cookieNoticeDismissed: boolean;
  session: SessionRecord;
  freshSession: boolean;
}

export function hydrate(now: number): Hydrated {
  const settings = sanitizeSettings(loadRaw('settings'));
  const { stats, legacyChallenges } = sanitizeStats(loadRaw('stats'));
  const achievements = sanitizeAchievements(loadRaw('achievements'));
  const challenges = sanitizeChallenges(loadRaw('challenges'), legacyChallenges);
  const stored = sanitizeNickname(loadRaw('nickname'));
  const leaderboard = sanitizeLeaderboard(loadRaw('leaderboard'));
  const cookieNoticeDismissed = loadRaw('cookie-notice') === true;
  const { session, fresh } = sanitizeSession(sessionLoad(), now);
  return {
    settings,
    stats,
    achievements,
    challenges,
    nickname: stored ?? randomNickname(),
    nicknameWasStored: stored !== null,
    leaderboard,
    cookieNoticeDismissed,
    session,
    freshSession: fresh,
  };
}

export type PersistKey = 'settings' | 'stats' | 'achievements' | 'challenges' | 'nickname' | 'leaderboard' | 'cookie-notice';

/** Debounced writer. The engine marks keys dirty; flush() writes them (also on pagehide). */
export class Persister {
  private dirty = new Set<PersistKey>();
  private sessionDirty = false;
  private handle: number | null = null;
  blocked = false;

  constructor(
    private read: () => { values: Record<PersistKey, unknown>; session: SessionRecord },
    private schedule: (ms: number, fn: () => void) => number,
    private cancel: (h: number) => void,
  ) {}

  mark(...keys: PersistKey[]): void {
    keys.forEach((k) => this.dirty.add(k));
    this.kick();
  }

  markSession(): void {
    this.sessionDirty = true;
    this.kick();
  }

  private kick(): void {
    if (this.blocked || this.handle != null) return;
    this.handle = this.schedule(300, () => {
      this.handle = null;
      this.flush();
    });
  }

  flush(): void {
    if (this.blocked) return;
    if (this.handle != null) {
      this.cancel(this.handle);
      this.handle = null;
    }
    if (!this.dirty.size && !this.sessionDirty) return;
    const { values, session } = this.read();
    this.dirty.forEach((k) => save(k, values[k]));
    this.dirty.clear();
    if (this.sessionDirty) {
      sessionSave(session);
      this.sessionDirty = false;
    }
  }

  /** stop(): drop the pending timer handle (the registry is being cleared) but keep dirty marks. */
  detach(): void {
    this.handle = null;
  }
}
