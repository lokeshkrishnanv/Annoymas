import type { PageId } from '../../data/chapters';
import { HARD, rageLevelOf, RESERVED_NAV } from './config';
import type { Hydrated, NavLedgerRec } from './persist';
import type { ButtonView, ChaosState, ElfView, NavCosmetics, NavView } from './types';

/* Initial state and shared empty values (stable references for selectors). */

export const IDLE_BUTTON: ButtonView = Object.freeze({
  key: '',
  label: null,
  proof: null,
  dodge: null,
  dodgeArmed: false,
  vanished: null,
  swap: null,
  safety: null,
  chip: null,
  flinch: null,
  laugh: null,
  strip: null,
  pretend: null,
  ladder: 0,
  scale: 1,
  wobble: null,
  jealous: null,
  decoy: null,
  busy: false,
  tooltip: null,
}) as ButtonView;

export const EMPTY_COSMETICS: NavCosmetics = { labels: {}, labelsN: 0, manicule: null, swap: null, dispatchSwap: null, folio: null };

export const IDLE_ELF: ElfView = {
  visible: false,
  mood: 'welcome',
  line: '',
  bubbleId: 0,
  entrance: 'A',
  exit: 'duck',
  hideAt: null,
  peek: null,
  telephone: false,
  compact: false,
};

export function navView(n: NavLedgerRec): NavView {
  const reservedLeft = RESERVED_NAV.length - n.reservedUsed.length;
  return {
    trolls: n.trolls,
    interceptions: n.interceptions,
    cosmetics: n.cosmetics,
    budgetLeft: Math.max(0, HARD.navTrollsPerSession - n.trolls),
    reservedLeft,
    signatureDone: n.signatureDone,
    cleanNext: n.cleanNext,
    backConfirms: n.backConfirms,
    fullscreenLoaders: n.fullscreenLoaders,
    finaleIntercepted: n.finaleIntercepted,
  };
}

export function initialState(h: Hydrated, page: PageId, _now: number): ChaosState {
  const s = h.session;
  return {
    started: false,
    page,
    prevPage: null,
    visit: 0,
    tier: s.probation ? 'P' : 1,
    rage: s.rage,
    rageLevel: rageLevelOf(s.rage),
    rageMaxed: s.rageMaxed,
    ragePills: [],
    rageAgain: null,
    cooling: false,
    cooldownUntil: 0,
    popups: [],
    queue: [],
    seqCount: 0,
    chain: null,
    scrim: false,
    progress: {},
    fullscreen: null,
    interstitial: null,
    nav: navView(s.nav),
    cosmetics: EMPTY_COSMETICS,
    visuals: [],
    tabTitle: null,
    shake: null,
    buttons: {},
    elf: IDLE_ELF,
    proof: { count: Math.min(HARD.maxProofMarksPerPage, Math.max(0, rageLevelOf(s.rage) * 2)), level: rageLevelOf(s.rage), sweep: 0 },
    proclamation: { open: false, n: 0, tinsel: null, letter: null, nickname: h.nickname },
    probation: s.probation,
    greetingRevealed: false,
    rewardZoneUntil: 0,
    peaceUntil: 0,
    mi: { total: s.miTotal, trolled: 0, heavy: 0, window: [], cleanStreak: 0, debt: 0, lastEventIds: [], ratio: 0 },
    section: { page, visit: 0, distinct: [] },
    game: { active: null, heckle: null },
    settings: h.settings,
    reducedMotion: false,
    ui: { cabinet: false, contents: false, privacy: false },
    stats: h.stats,
    achievements: h.achievements,
    challenges: h.challenges,
    nickname: h.nickname,
    leaderboard: h.leaderboard,
    cookieNoticeDismissed: h.cookieNoticeDismissed,
    signals: {},
  };
}
