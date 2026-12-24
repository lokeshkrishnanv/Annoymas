import { CHAPTER_BY_ID, CHAPTERS, isPageId, PAGE_LABELS, parsePageHash, type PageId } from '../../data/chapters';
import { RAGE_REASONS } from '../../data/copy/common';
import { REACTIONS } from '../../data/copy/elf';
import { INTERSTITIAL_SKIPPED } from '../../data/copy/nav';
import { DESTINATION_LINES, LOADERS } from '../../data/copy/loaders';
import { N02_COPY, N04_COPY, N05_COPY, N07_COPY, PRESS_RUNNING_CHIP, PROOF_LABELS, SAME_PAGE_CHIP, SILLY_CRUMB_CHIP, SILLY_CRUMBS, SILLY_PAGES } from '../../data/copy/nav';
import { NAV_TAPES } from '../../data/copy/popups';
import { pick, pickFresh, random, randInt, shuffle } from '../random';
import { HARD, RAGE, RESERVED_NAV, SIGNATURE, tierRow, type ReservedNavUnit } from './config';
import type { Engine } from './engine';
import { sysCtx } from './events';
import { EMPTY_COSMETICS, navView } from './initial';
import type { NavLedgerRec } from './persist';
import type { InterstitialId, InterstitialView, NavCosmetics, NavSource } from './types';

/*
 * The navigation nightmare (10.10 with CRITIC 4 and 8): one budget of 10 per session in sessionStorage
 * (interceptions at most 7, cosmetics at most 4), 8 units reserved for first occurrences, gaps measured from
 * the end of the previous interception (8 s for signatures, 20 s otherwise). Every interception ends on the
 * real destination; Cancel stays and marks the destination cleanNext. Browser back and forward and
 * source 'safe' are never intercepted. A loader's own navigation completes through a token check.
 */

export type NavTrollId = InterstitialId | 'N01' | 'N12' | 'C01' | 'C02' | 'C03' | 'C04';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export class Nav {
  /** Increments on every page change; async navigation completes only if it still matches. */
  token = 0;
  private pending: { to: PageId; from: PageId; id: NavTrollId; token: number } | null = null;
  private interN = 1;
  private cosN = 1;
  private lastCosmeticAt = -Infinity;
  private cosmeticUntil = -Infinity;

  constructor(private e: Engine) {}

  private get L(): NavLedgerRec {
    return this.e.session.nav;
  }

  private sync(): void {
    this.e.set({ nav: navView(this.L) });
    this.e.markSession();
  }

  budgetLeft(): number {
    return Math.max(0, HARD.navTrollsPerSession - this.L.trolls);
  }

  /** Which kind of unit a troll would spend: its reserved unit, a free unit, or none. */
  private unitFor(unit: ReservedNavUnit | null): 'reserved' | 'free' | null {
    const L = this.L;
    if (L.trolls >= HARD.navTrollsPerSession) return null;
    if (unit && !L.reservedUsed.includes(unit)) return 'reserved';
    const reservedLeft = RESERVED_NAV.length - L.reservedUsed.length;
    return HARD.navTrollsPerSession - L.trolls - reservedLeft > 0 ? 'free' : null;
  }

  private spend(unit: ReservedNavUnit | null, kind: 'intercept' | 'cosmetic'): void {
    const L = this.L;
    const how = this.unitFor(unit);
    L.trolls++;
    if (kind === 'intercept') L.interceptions++;
    else L.cosmetics++;
    if (how === 'reserved' && unit) L.reservedUsed = [...L.reservedUsed, unit];
    L.lastNavTrollAt = this.e.now();
    this.sync();
    if (L.trolls >= HARD.navTrollsPerSession && !L.budgetLineSaid) {
      L.budgetLineSaid = true;
      this.e.after(2500, () => this.e.elf.say(REACTIONS.navBudgetGone, { force: true, mood: 'sulk' }), 'nav:budget-line');
    }
  }

  private canIntercept(to: PageId, source: NavSource, signature: boolean): boolean {
    const e = this.e;
    const s = e.state;
    const L = this.L;
    const now = e.now();
    if (L.trolls >= HARD.navTrollsPerSession || L.interceptions >= HARD.navInterceptionsMax) return false;
    if (s.game.active || now < s.rewardZoneUntil || e.quiet() || e.tier() === 'P') return false;
    if (source === 'browser' || source === 'safe' || L.cleanNext.includes(to)) return false;
    if (to === 'finale' && L.finaleIntercepted) return false;
    if (s.interstitial || s.fullscreen || s.proclamation.open) return false;
    // Hard limit: an interception is an interruption; never past 5 in a row and never during the cooldown.
    if (e.popups.seqCount + 1 > HARD.maxConsecutive || now < s.cooldownUntil) return false;
    const gap = L.interceptions < 3 ? 3000 : signature ? HARD.signatureGapMs : HARD.minInterceptGapMs;
    return now - L.lastInterceptEndAt >= gap;
  }

  /** Room for an interstitial (CRITIC 9): peripheral popups cleared, at most 1 popup left, one centre slot. */
  private room(id: NavTrollId): boolean {
    const P = this.e.popups;
    if (id === 'N01' || id === 'N12') {
      const L = this.L;
      return L.fullscreenLoaders < HARD.fullscreenLoadersPerSession && this.e.now() - L.lastFullscreenLoaderAt >= HARD.fullscreenLoaderGapMs;
    }
    P.clearPeripheral();
    if (P.onScreen() > 1) P.clearInterruptions();
    return P.onScreen() <= 1 && P.freeCentre() >= 1;
  }

  // ---------------------------------------------------------------- navigate

  navigate(to: PageId, source: NavSource = 'link'): void {
    const e = this.e;
    if (!isPageId(to)) return;
    const s = e.state;
    if (!e.started) {
      this.go(to);
      return;
    }
    if (s.fullscreen) {
      if (source !== 'safe') {
        // CRITIC A8: never swallowed silently; the chip points at Cancel.
        e.progressSys.notice(PRESS_RUNNING_CHIP);
        this.scopeChip(PRESS_RUNNING_CHIP);
        return;
      }
      this.pending = null;
      e.progressSys.cancel(s.fullscreen);
    }
    e.progressSys.cancelForNav();
    if (s.interstitial) this.dropInterstitial();
    if (to === e.state.page) {
      this.scopeChip(SAME_PAGE_CHIP);
      e.signal('nav:same-page', 1400, to);
      return;
    }
    if (source === 'browser' || source === 'safe') {
      this.go(to);
      return;
    }
    const L = this.L;
    const now = e.now();
    if (source === 'back' && L.backConfirms < 2 && this.canIntercept(to, source, true) && this.unitFor('N10') && this.room('N10')) return this.intercept('N10', to, 'N10');
    const sig = SIGNATURE[to];
    const sigPending = !!sig && !L.signatureDone.includes(to);
    if (sig && sigPending && this.canIntercept(to, source, true)) {
      const unit: ReservedNavUnit | null = sig === 'N05' ? '404' : (RESERVED_NAV as readonly string[]).includes(sig) ? (sig as ReservedNavUnit) : null;
      if (this.unitFor(unit) && this.room(sig)) return this.intercept(sig, to, unit);
    }
    if (!sigPending && !L.reservedUsed.includes('404') && to !== 'finale' && this.canIntercept(to, source, true) && this.unitFor('404') && this.room('N09')) {
      return this.intercept('N09', to, '404');
    }
    const tier = e.tier();
    const t = tier === 'P' ? 1 : tier;
    const early = L.interceptions < 3; // the first three navigations each get a troll
    if (
      this.canIntercept(to, source, false) &&
      (early || now - L.lastNavTrollAt >= HARD.minNavTrollGapMs) &&
      (early || !(L.lastWasIntercepted && t < 4)) &&
      (early || random() < tierRow(tier).genericIntercept) &&
      this.unitFor(null)
    ) {
      const g = this.pickGeneric(to);
      if (g && this.room(g)) return this.intercept(g, to, null);
    }
    L.lastWasIntercepted = false;
    this.go(to);
    this.afterClean(to);
  }

  private pickGeneric(to: PageId): NavTrollId | null {
    const tier = this.e.tier();
    const list: NavTrollId[] = ['N09'];
    if (!this.e.session.flags[`N11:${to}`]) list.push('N11');
    if (tier !== 'P' && tier >= 3) list.push('N12');
    return pick(list) ?? null;
  }

  private scopeChip(text: string): void {
    const scope = this.e.mi.navScope;
    if (scope) this.e.buttons.chip(scope.key, text);
  }

  // ---------------------------------------------------------------- interceptions

  private intercept(id: NavTrollId, to: PageId, unit: ReservedNavUnit | null): void {
    const e = this.e;
    const L = this.L;
    const from = e.state.page;
    this.spend(unit, 'intercept');
    L.lastWasIntercepted = true;
    if (SIGNATURE[to] === id && !L.signatureDone.includes(to)) L.signatureDone = [...L.signatureDone, to];
    if (to === 'finale') L.finaleIntercepted = true;
    if (id === 'N10') L.backConfirms++;
    if (id === 'N11') e.session.flags[`N11:${to}`] = true;
    this.sync();
    if (e.mi.navScope) e.mi.navScope.intercepted = id;
    e.rageSys.add(RAGE.interception, RAGE_REASONS.nav);
    e.log(id, `${from} to ${to}`);
    if (id === 'N01' || id === 'N12') void this.pressRoom(id, to, from);
    else this.showInterstitial(id as InterstitialId, to, from);
  }

  private async pressRoom(id: 'N01' | 'N12', to: PageId, from: PageId): Promise<void> {
    const e = this.e;
    const L = this.L;
    L.fullscreenLoaders++;
    L.lastFullscreenLoaderAt = e.now();
    this.sync();
    const tk = this.token;
    const c = id === 'N01' ? LOADERS.L02 : LOADERS.L11;
    const dest = DESTINATION_LINES[to];
    const hang = dest ? [dest, ...c.hangLines] : c.hangLines;
    this.pending = { to, from, id, token: tk };
    const out = await e.progressSys.run({
      id: c.id,
      surface: 'page',
      title: c.title.replace('{page}', PAGE_LABELS[to]),
      climbLines: c.climbLines,
      hangLines: hang,
      climbMs: id === 'N01' ? 2600 : undefined,
      hangMs: c.hangMs ?? undefined,
      backslide: c.backslide,
      result: c.result,
      destination: to,
      prevLabel: PAGE_LABELS[from],
    });
    L.lastInterceptEndAt = e.now();
    this.sync();
    if (this.pending?.token === tk && this.pending.to === to) this.pending = null;
    if (this.token !== tk) return;
    if (out === 'done') this.go(to);
    else {
      L.cleanNext = [...L.cleanNext.filter((p) => p !== to), to];
      this.sync();
    }
  }

  private showInterstitial(id: InterstitialId, to: PageId, from: PageId): void {
    const e = this.e;
    const now = e.now();
    const n = this.interN++;
    const base = { n, to, from, toLabel: PAGE_LABELS[to], fromLabel: PAGE_LABELS[from], startedAt: now };
    let view: InterstitialView;
    const at = (ms: number, fn: (v: InterstitialView) => Partial<InterstitialView> | null) =>
      e.timers.afterKey(`inter:${n}:${ms}`, ms, () => {
        const v = e.state.interstitial;
        if (!v || v.n !== n) return;
        const p = fn(v);
        if (p) e.set({ interstitial: { ...v, ...p } as InterstitialView });
      });
    switch (id) {
      case 'N02':
        view = { ...base, id, step: 'ask', swapped: false, countdown: null, line: null };
        break;
      case 'N03':
        view = { ...base, id, lifted: 0, note: false, peeled: false };
        at(2200, () => ({ note: true }) as Partial<InterstitialView>);
        break;
      case 'N04':
        view = { ...base, id, step: 0, line: N04_COPY.steps[0], ready: false };
        ([1600, 3000, 4200] as const).forEach((ms, i) => at(ms, () => ({ step: (i + 1) as 1 | 2 | 3, line: N04_COPY.steps[i + 1], ready: i === 2 }) as Partial<InterstitialView>));
        break;
      case 'N05': {
        const m = new Date().getMonth();
        view = { ...base, id, corrected: false, correction: m === 11 ? N05_COPY.correctedDecember : N05_COPY.correctedOther.replace('{month}', MONTHS[m]) };
        at(2400, () => ({ corrected: true }) as Partial<InterstitialView>);
        break;
      }
      case 'N06':
        view = { ...base, id, nickname: e.state.nickname, refused: false, vouched: false };
        at(1200, () => ({ refused: true }) as Partial<InterstitialView>);
        break;
      case 'N09':
        view = { ...base, id, autoAt: now + 2400 };
        at(2400, () => {
          this.finish();
          return null;
        });
        break;
      case 'N11':
        view = { ...base, id, variant: pick(['stolen', 'detour', 'sock'] as const) };
        break;
      default:
        view = { ...base, id } as InterstitialView;
    }
    e.popups.clearPeripheral();
    e.popups.addHolder();
    this.pending = { to, from, id, token: this.token };
    e.set({ interstitial: view });
  }

  /** Answer the interstitial. 'proceed' (X and Escape) always goes to the destination (N10: goes back). */
  interstitialAct(action: string): void {
    const e = this.e;
    const v = e.state.interstitial;
    if (!v) return;
    const n = v.n;
    const later = (ms: number, fn: () => void) =>
      e.timers.afterKey(`inter:${n}:act:${ms}`, ms, () => {
        if (e.state.interstitial?.n === n) fn();
      });
    const set = (p: Partial<InterstitialView>) => e.set({ interstitial: { ...v, ...p } as InterstitialView });
    if (action === 'proceed') {
      e.elf.say(INTERSTITIAL_SKIPPED, { force: true, mood: 'sulk' });
      return this.finish();
    }
    switch (v.id) {
      case 'N02':
        if (v.step !== 'ask') return;
        if (action === 'prepared' || action === 'elf') {
          set({ step: 'welcome', line: N02_COPY.welcome } as Partial<InterstitialView>);
          later(1100, () => this.finish());
        } else if (action === 'minute') {
          if (e.reducedMotion) {
            set({ step: 'breathe-in', countdown: 5, line: null } as Partial<InterstitialView>);
            [1, 2, 3, 4].forEach((k) => later(k * 1000, () => e.set({ interstitial: { ...(e.state.interstitial as InterstitialView), countdown: 5 - k } as InterstitialView })));
          } else {
            set({ step: 'breathe-in', line: N02_COPY.breatheIn } as Partial<InterstitialView>);
            later(2500, () => e.set({ interstitial: { ...(e.state.interstitial as InterstitialView), step: 'breathe-out', line: N02_COPY.breatheOut } as InterstitialView }));
          }
          later(5000, () => e.set({ interstitial: { ...(e.state.interstitial as InterstitialView), step: 'breathed', countdown: null, line: N02_COPY.breathed } as InterstitialView }));
          later(6400, () => this.finish());
        }
        return;
      case 'N03':
        if (action !== 'lift' || v.lifted >= 3) return;
        e.sfx('creak');
        if (v.lifted + 1 >= 3) {
          set({ lifted: 3, peeled: true } as Partial<InterstitialView>);
          later(700, () => this.finish());
        } else set({ lifted: (v.lifted + 1) as 1 | 2 } as Partial<InterstitialView>);
        return;
      case 'N04':
        if (action === 'enter') this.finish();
        return;
      case 'N05':
        if (action === 'open') this.finish();
        return;
      case 'N06':
        if (action === 'with-elf' && !v.vouched) {
          set({ vouched: true } as Partial<InterstitialView>);
          e.elf.say(REACTIONS.n06Vouch, { force: true, mood: 'wink' });
          later(900, () => this.finish());
        }
        return;
      case 'N07':
        if (action === 'abort' || action === 'read') {
          const tape = action === 'abort' ? N07_COPY.abortTape : N07_COPY.readTape;
          this.finish();
          e.after(500, () => e.popups.spawn({ kind: 'tape', text: tape, tone: 'nav' }, { source: 'nav', skipGap: true }), 'nav:n07-tape');
        }
        return;
      case 'N08':
        if (action === 'show') this.finish();
        else if (action === 'not-yet') this.stay(true);
        return;
      case 'N09':
        if (action === 'turn') this.finish();
        return;
      case 'N10':
        if (action === 'back') this.finish();
        else if (action === 'onward') this.stay(false);
        return;
      case 'N11':
        if (action === 'go') this.finish();
        return;
    }
  }

  interstitialHover(part: string): void {
    const v = this.e.state.interstitial;
    if (v && v.id === 'N02' && part === 'prepared' && !v.swapped) this.e.set({ interstitial: { ...v, swapped: true } });
  }

  private dropInterstitial(): void {
    const v = this.e.state.interstitial;
    if (!v) return;
    this.e.set({ interstitial: null });
    this.e.popups.releaseHolder();
    this.L.lastInterceptEndAt = this.e.now();
    this.sync();
  }

  private finish(): void {
    const p = this.pending;
    this.pending = null;
    this.dropInterstitial();
    if (p && p.token === this.token) this.go(p.to);
  }

  private stay(clean: boolean): void {
    const p = this.pending;
    this.pending = null;
    this.dropInterstitial();
    if (clean && p) {
      this.L.cleanNext = [...this.L.cleanNext.filter((x) => x !== p.to), p.to];
      this.sync();
    }
  }

  // ---------------------------------------------------------------- page changes

  /** Change page now (no trolls). */
  go(to: PageId): void {
    const e = this.e;
    const from = e.state.page;
    this.token++;
    if (to === from) return;
    e.select.abortAnchored(from);
    e.popups.removeAnchored();
    e.visuals.onRouteChange();
    e.set({ page: to, prevPage: from, cosmetics: { ...e.state.cosmetics, folio: null, manicule: null } });
    if (e.opts.hashRouting && typeof window !== 'undefined' && parsePageHash(window.location.hash) !== to) window.location.hash = to;
    e.log('page', `${from} to ${to}`);
    e.sections.onEnter(to, false);
    this.maybeFolio(to);
  }

  /** A clean navigation: P04 (600 ms later) and the C02 wrong manicule. */
  private afterClean(to: PageId): void {
    const e = this.e;
    const tk = this.token;
    if (random() < 0.5) {
      e.after(
        600,
        () => {
          if (this.token !== tk) return;
          void e.select.tryRun('P04', sysCtx(e, 'system', 'nav'), () =>
            new Promise((resolve) => {
              const id = e.popups.spawn({ kind: 'tape', text: pickFresh(NAV_TAPES), tone: 'nav' }, { source: 'nav', eventId: 'P04', autoMs: 4800, onResolve: () => resolve('dismissed') });
              if (id < 0) resolve('cancelled');
            }),
          );
        },
        'nav:p04',
      );
    }
    const first = !this.L.reservedUsed.includes('C02');
    if (first || random() < 0.3) this.manicule(to);
  }

  goBack(): void {
    const prev = this.e.state.prevPage;
    if (!prev) {
      this.e.elf.say(REACTIONS.backNowhere, { force: true, mood: 'smug' });
      return;
    }
    this.navigate(prev, 'back');
  }

  crumbClick(index: number): void {
    const f = this.e.state.cosmetics.folio;
    if (f && f.backCrumb === index) {
      this.goBack();
      return;
    }
    this.e.buttons.chip(`folio:crumb:${index}`, SILLY_CRUMB_CHIP);
  }

  syncHashOnStart(): void {
    const page = this.e.state.page;
    if (parsePageHash(window.location.hash) !== page) {
      try {
        window.history.replaceState(null, '', `#${page}`);
      } catch {
        window.location.hash = page;
      }
    }
  }

  /** Browser back and forward: never intercepted. */
  onHashChange(): void {
    const e = this.e;
    const to = parsePageHash(window.location.hash);
    if (!to) {
      this.syncHashOnStart();
      return;
    }
    if (to === e.state.page) return;
    this.pending = null;
    if (e.state.fullscreen) e.progressSys.cancel(e.state.fullscreen);
    if (e.state.interstitial) this.dropInterstitial();
    this.go(to);
  }

  // ---------------------------------------------------------------- cosmetics (C01 to C04)

  private cosmeticOk(unit: ReservedNavUnit | null, ignoreGap = false): boolean {
    const e = this.e;
    const now = e.now();
    if (this.L.cosmetics >= HARD.navCosmeticsMax || !this.unitFor(unit)) return false;
    if (e.state.game.active || e.quiet()) return false;
    if (!ignoreGap && (now < this.cosmeticUntil || now - this.lastCosmeticAt < HARD.cosmeticGapMs)) return false;
    return true;
  }

  private spendCosmetic(unit: ReservedNavUnit | null, id: string, ms: number): void {
    const now = this.e.now();
    this.spend(unit, 'cosmetic');
    this.lastCosmeticAt = now;
    this.cosmeticUntil = now + ms;
    this.e.rageSys.add(1, RAGE_REASONS.cosmetic);
    this.e.sections.markDistinct(id);
    this.e.log(id);
  }

  private setCos(p: Partial<NavCosmetics>): void {
    this.e.set({ cosmetics: { ...this.e.state.cosmetics, ...p } });
  }

  /** C01 proofreading pass: 1 to 3 chapter labels corrected for ms (the Epilogue never changes). */
  proofread(pages?: PageId[], ms = 3500, ignoreGap = false): boolean {
    if (!this.cosmeticOk('C01', ignoreGap)) return false;
    const pool = CHAPTERS.filter((c) => !c.protected && PROOF_LABELS[c.id]).map((c) => c.id);
    const list = pages ?? shuffle(pool).slice(0, randInt(1, 3));
    const labels: Partial<Record<PageId, string>> = {};
    list.forEach((p) => {
      const l = PROOF_LABELS[p];
      if (l && !CHAPTER_BY_ID[p].protected) labels[p] = l;
    });
    this.spendCosmetic('C01', 'C01', ms);
    const n = this.cosN++;
    this.setCos({ labels, labelsN: n });
    this.e.timers.afterKey('nav:c01', ms, () => {
      if (this.e.state.cosmetics.labelsN === n) this.setCos({ labels: {} });
    });
    return true;
  }

  /** C02 wrong manicule after a clean navigation (1.6 s; at Tier 3+ it then points at the visitor). */
  private manicule(to: PageId): boolean {
    if (!this.cosmeticOk('C02', true)) return false;
    const wrong = pick(CHAPTERS.filter((c) => c.id !== to && !c.protected).map((c) => c.id));
    if (!wrong) return false;
    this.spendCosmetic('C02', 'C02', 1600);
    const tier = this.e.tier();
    const n = this.cosN++;
    this.setCos({ manicule: { wrong, pointAtUser: false, n } });
    const atUser = tier !== 'P' && tier >= 3;
    this.e.timers.afterKey('nav:c02', 1600, () => {
      const m = this.e.state.cosmetics.manicule;
      if (!m || m.n !== n) return;
      if (atUser) {
        this.setCos({ manicule: { ...m, pointAtUser: true } });
        this.e.timers.afterKey('nav:c02b', 1200, () => {
          if (this.e.state.cosmetics.manicule?.n === n) this.setCos({ manicule: null });
        });
      } else this.setCos({ manicule: null });
    });
    return true;
  }

  /** C03 silly folio for this visit (25% at T1 rising to 50% at T5 of page enters). */
  private maybeFolio(page: PageId): void {
    const e = this.e;
    if (page === 'finale') return;
    const first = !this.L.reservedUsed.includes('C03');
    if (!first && random() >= tierRow(e.tier()).sillyFolio) return;
    if (!this.cosmeticOk('C03', true)) return;
    const c = pick(SILLY_CRUMBS);
    const label = PAGE_LABELS[page];
    const crumbs = c.crumbs.map((x) => x.replace('{page}', label));
    this.spendCosmetic('C03', 'C03', 0);
    this.setCos({ folio: { page, crumbs, pageLabel: pick(SILLY_PAGES).replace('{n}', String(CHAPTER_BY_ID[page].page)), backCrumb: c.backLast ? crumbs.length - 1 : null } });
  }

  /** C04: two chapters swap for 3 s (or, on Home, the Dispatch machine swaps two labels for 2.5 s). */
  swap(): boolean {
    if (!this.cosmeticOk(null)) return false;
    const [a, b] = shuffle(CHAPTERS.filter((c) => !c.protected).map((c) => c.id));
    if (!a || !b) return false;
    const dispatch = this.e.state.page === 'home' && random() < 0.5;
    const ms = dispatch ? 2500 : 3000;
    this.spendCosmetic(null, 'C04', ms);
    const n = this.cosN++;
    this.setCos(dispatch ? { dispatchSwap: { a, b, n } } : { swap: { a, b, n } });
    this.e.timers.afterKey('nav:c04', ms, () => this.setCos(dispatch ? { dispatchSwap: null } : { swap: null }));
    return true;
  }

  /** Ambient cosmetic pool. */
  ambientCosmetic(): boolean {
    return random() < 0.5 ? this.proofread() || this.swap() : this.swap() || this.proofread();
  }

  markFinaleIntercepted(): void {
    this.L.finaleIntercepted = true;
    this.sync();
  }

  // ---------------------------------------------------------------- RESET, stop, dev

  /** RESET: cosmetics cleared; a pending interstitial completes to its destination. Budget kept. */
  reset(): void {
    if (this.e.state.interstitial) this.finish();
    ['nav:c01', 'nav:c02', 'nav:c02b', 'nav:c04'].forEach((k) => this.e.timers.cancelKey(k));
    this.e.set({ cosmetics: EMPTY_COSMETICS });
    this.cosmeticUntil = -Infinity;
  }

  stop(): void {
    this.pending = null;
  }

  /** Dev lab only: show any navigation troll without spending the budget. */
  devFire(id: NavTrollId, to: PageId): void {
    const e = this.e;
    const from = e.state.page;
    if (id === 'C01') {
      const n = this.cosN++;
      this.setCos({ labels: { games: PROOF_LABELS.games }, labelsN: n });
      e.timers.afterKey('nav:c01', 3500, () => this.setCos({ labels: {} }));
    } else if (id === 'C02') {
      const n = this.cosN++;
      this.setCos({ manicule: { wrong: to, pointAtUser: true, n } });
      e.timers.afterKey('nav:c02', 2800, () => this.setCos({ manicule: null }));
    } else if (id === 'C03') {
      const c = SILLY_CRUMBS[4];
      this.setCos({ folio: { page: from, crumbs: c.crumbs.map((x) => x.replace('{page}', PAGE_LABELS[from])), pageLabel: SILLY_PAGES[0].replace('{n}', '9'), backCrumb: c.crumbs.length - 1 } });
    } else if (id === 'C04') {
      const n = this.cosN++;
      this.setCos({ swap: { a: 'wishes', b: 'shop', n } });
      e.timers.afterKey('nav:c04', 3000, () => this.setCos({ swap: null }));
    } else if (id === 'N01' || id === 'N12') void this.pressRoom(id, to, from);
    else this.showInterstitial(id as InterstitialId, to, from);
  }
}
