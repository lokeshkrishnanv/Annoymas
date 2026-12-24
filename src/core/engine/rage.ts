import { PROCLAMATION } from '../../data/copy/common';
import { PROCLAMATION_LINES, RAGE_AGAIN_LINE, RAGE_BANDS, REACTIONS } from '../../data/copy/elf';
import { OUTCOME_TAPES } from '../../data/copy/popups';
import { HARD, rageLevelOf } from './config';
import type { Engine } from './engine';
import type { RagePill } from './types';

/*
 * Rage accounting (10.4, 10.14, CRITIC 10 and 43): multipliers Mild .8, Medium 1, Maximum 1.25,
 * rounded, minimum 1, clamped at 100. At 100: rageMaxed once, the Proclamation once per session
 * (queued while a game or a Press Room runs), then Probation. A later 100 shows the AGAIN? stamp.
 */
export class RageSys {
  private pillN = 1;
  private procN = 1;
  private pendingMax = false;

  constructor(private e: Engine) {}

  applyHtml(): void {
    if (typeof document !== 'undefined') document.documentElement.dataset.rageLevel = String(this.e.state.rageLevel);
  }

  /** Add rage. `raw` skips the chaos-level multiplier (already scaled). */
  add(amount: number, reason: string, raw = false): number {
    const s = this.e.state;
    if (s.rageMaxed || !(amount > 0) || !Number.isFinite(amount)) return 0;
    const amt = raw ? Math.max(1, Math.round(amount)) : Math.max(1, Math.round(amount * this.e.level().rageMult));
    const rage = Math.min(HARD.rageMax, s.rage + amt);
    const added = rage - s.rage;
    if (added <= 0) return 0;
    const now = this.e.now();
    const pill: RagePill = { n: this.pillN++, amount: added, reason, text: `+${added} · ${reason}`, until: now + 1600 };
    const pills = [...s.ragePills.filter((p) => p.until > now), pill].slice(-3);
    const prevLevel = s.rageLevel;
    const level = rageLevelOf(rage);
    const stats = rage > s.stats.peakRage ? { ...s.stats, peakRage: rage } : s.stats;
    this.e.set({ rage, rageLevel: level, ragePills: pills, stats });
    if (stats !== s.stats) this.e.persist('stats');
    this.e.session.rage = rage;
    this.e.markSession();
    this.e.timers.afterKey('rage:pills', 1700, () => {
      const t = this.e.now();
      const left = this.e.state.ragePills.filter((p) => p.until > t);
      if (left.length !== this.e.state.ragePills.length) this.e.set({ ragePills: left });
    });
    this.e.log('rage', `+${added} ${reason} = ${rage}`);
    if (level !== prevLevel) this.onLevel(prevLevel, level);
    if (rage >= 50) this.e.records.unlock('santas-victim');
    this.e.ambient.refreshTier();
    if (rage >= HARD.rageMax) this.maxOut();
    return added;
  }

  private onLevel(prev: number, level: number): void {
    this.applyHtml();
    if (level > prev) {
      // Two proof marks per level entered (7.14), max 8 per page.
      const p = this.e.state.proof;
      const count = Math.min(HARD.maxProofMarksPerPage, Math.max(p.count, level * 2));
      this.e.set({ proof: { ...p, count, level } });
      if (level < 5) {
        const band = RAGE_BANDS[level];
        this.e.after(500, () => this.e.elf.say(band.transition, { force: true, mood: band.moods[0] }), 'rage:transition');
      }
    }
  }

  private maxOut(): void {
    const s = this.e.state;
    if (s.rageMaxed) return;
    this.e.set({ rageMaxed: true });
    this.e.session.rageMaxed = true;
    this.e.markSession();
    if (this.e.session.flags.proclamationShown) {
      // CRITIC A5: a second 100 after RESET shows the AGAIN? stamp instead of the full Proclamation.
      const until = this.e.now() + 3000;
      this.e.set({ rageAgain: { n: this.procN++, until } });
      this.e.after(3000, () => this.e.set({ rageAgain: null }), 'rage:again');
      this.e.elf.say(RAGE_AGAIN_LINE, { force: true, mood: 'shock' });
      this.enterProbation();
      return;
    }
    this.tryOpenProclamation();
  }

  /** CRITIC 10: never over a game (opens 1.2 s after it ends) or a running Press Room (opens when it completes). */
  tryOpenProclamation(): void {
    const s = this.e.state;
    if (!s.rageMaxed || s.proclamation.open || this.e.session.flags.proclamationShown) return;
    if (s.game.active || s.fullscreen) {
      this.pendingMax = true;
      return;
    }
    this.pendingMax = false;
    this.openProclamation();
  }

  /** Called by games (after the result) and by the progress primitive (after a Press Room run). */
  resumePending(delayMs: number): void {
    if (!this.pendingMax) return;
    this.e.after(delayMs, () => this.tryOpenProclamation(), 'rage:pending');
  }

  private openProclamation(): void {
    const e = this.e;
    e.session.flags.proclamationShown = true;
    e.markSession();
    // Clean-up: every non-essential popup is silently removed and the sequence ends normally (cooldown starts).
    e.popups.clearInterruptions();
    e.popups.endSequence();
    e.visuals.clearAll();
    e.elf.hide();
    const n = this.procN++;
    e.set({
      proclamation: { open: true, n, tinsel: { line: PROCLAMATION_LINES[0], mood: 'panic' }, letter: null, nickname: e.state.nickname },
      elf: { ...e.state.elf, telephone: true },
    });
    e.sfx('whistle');
    e.visuals.shake(400, 'page', true);
    e.log('proclamation', 'open');
    e.after(2000, () => {
      const p = e.state.proclamation;
      if (p.open && p.n === n) e.set({ proclamation: { ...p, tinsel: { line: PROCLAMATION_LINES[1], mood: 'panic' } } });
    }, 'proclamation:line2');
    e.after(3600, () => {
      const p = e.state.proclamation;
      if (p.open && p.n === n) e.set({ proclamation: { ...p, letter: PROCLAMATION.letter.replace('{nickname}', e.state.nickname) } });
    }, 'proclamation:letter');
  }

  closeProclamation(how: 'keep' | 'pardon'): void {
    const e = this.e;
    const p = e.state.proclamation;
    if (!p.open) return;
    e.set({ proclamation: { ...p, open: false, tinsel: null }, elf: { ...e.state.elf, telephone: false } });
    e.log('proclamation', `closed (${how})`);
    this.enterProbation();
    e.records.unlock('chaos-survivor');
    if (how === 'pardon') {
      // ACCEPT THE PARDON goes to the Epilogue with source 'safe', skipping N08.
      e.nav.markFinaleIntercepted();
      e.nav.navigate('finale', 'safe');
    }
    e.popups.drainQueue();
  }

  /** RESET closes the Proclamation without the probation side effects. */
  dropProclamation(): void {
    const p = this.e.state.proclamation;
    if (p.open) this.e.set({ proclamation: { ...p, open: false, tinsel: null }, elf: { ...this.e.state.elf, telephone: false } });
    this.pendingMax = false;
  }

  enterProbation(): void {
    if (this.e.state.probation) return;
    this.e.set({ probation: true });
    this.e.session.probation = true;
    this.e.markSession();
    this.e.ambient.refreshTier();
    this.e.ambient.reschedule();
  }

  /** The greeting card flipped (8.9): Reward Zone for 60 s, a scripted essential tape at +12 s, then Probation. */
  revealGreeting(): void {
    const e = this.e;
    if (e.state.greetingRevealed && e.now() < e.state.rewardZoneUntil) return;
    const until = e.now() + HARD.rewardZoneMs;
    e.set({ greetingRevealed: true, rewardZoneUntil: until });
    e.popups.clearInterruptions();
    e.visuals.clearAll();
    e.records.unlock('finished-website');
    e.records.completeChallenge('finale:blessing');
    e.elf.say(REACTIONS.greeting, { force: true, mood: 'celebrate' });
    e.after(4000, () => e.elf.say(REACTIONS.rewardWave, { force: true, mood: 'wave' }), 'reward:wave');
    e.after(12000, () => e.popups.feedbackTape(OUTCOME_TAPES.lastPopup), 'reward:tape');
    e.after(HARD.rewardZoneMs, () => {
      this.enterProbation();
      e.popups.drainQueue();
    }, 'reward:end');
    e.log('reward', 'greeting revealed');
  }

  /** RESET (10.16): zero rage and level, close the Proclamation. */
  reset(): void {
    this.dropProclamation();
    this.e.set({ rage: 0, rageLevel: 0, rageMaxed: false, ragePills: [], rageAgain: null, probation: false });
    this.e.session.rage = 0;
    this.e.session.rageMaxed = false;
    this.e.session.probation = false;
    this.e.markSession();
    this.applyHtml();
  }
}
