import { REACTIONS, WELCOME_LINE } from '../../data/copy/elf';
import { OUTCOME_TAPES } from '../../data/copy/popups';
import { HARD } from './config';
import type { Engine } from './engine';

/*
 * RESET CHAOS (10.16 with CRITIC A2, A5, 29, 31): settle everything, complete the active loader and any
 * pending navigation at once (never printing 100), clear every troll surface, zero rage, tier, the active
 * clock, the MI ledger, seqCount, trigger guards, button runs and the section ledger, then 6 s of peace.
 * Kept: settings, records, the session nav ledger and full-screen loader count, named-sequence counts,
 * the cookie notice dismissal, and a game in progress.
 */

let lastResetAt = -Infinity;

export function resetChaos(e: Engine): void {
  const now = e.now();
  const again = now - lastResetAt < 30000;
  lastResetAt = now;
  e.log('reset', again ? 'again' : '');
  // Peace first, so nothing completed below (a pending navigation's page enter) can troll.
  const until = now + HARD.resetPeaceMs;
  e.set({ peaceUntil: until, cooldownUntil: until });
  // 1 and 2: settle pending runs (unnecessary confirms proceed), complete loaders and navigation.
  e.select.abortAll('done');
  e.progressSys.completeAll();
  e.nav.reset();
  // 3: clear popups (resolvers settle with by 'system'), the queue, visuals, cosmetics, buttons, proof marks, the elf.
  e.popups.clearAll('reset');
  e.popups.resetLedger();
  e.seq.reset();
  e.visuals.clearAll();
  e.buttons.resetAll();
  e.elf.reset();
  e.rageSys.reset();
  e.set({ proof: { count: 0, level: 0, sweep: e.state.proof.sweep + 1 }, shake: null, signals: {}, ragePills: [] });
  // 4: zero the ledgers.
  e.mi.reset();
  e.select.resetGuards();
  e.sections.reset();
  e.session.tierFloor = 1;
  e.resetActive();
  e.markSession();
  // 5: six seconds of guaranteed peace.
  e.timers.cancelKey('popups:cooling');
  e.set({ cooldownUntil: until, peaceUntil: until, cooling: true, rewardZoneUntil: 0, tier: 1 });
  e.timers.afterKey('popups:cooling', HARD.resetPeaceMs, () => {
    e.set({ cooling: false });
    e.popups.drainQueue();
  });
  e.ambient.refreshTier();
  e.ambient.reschedule();
  // 8: feedback.
  e.popups.feedbackTape(OUTCOME_TAPES.reset);
  e.sfx('whoosh');
  if (again) {
    e.after(600, () => e.elf.say(REACTIONS.resetAgain, { force: true, mood: 'judge' }), 'reset:line');
  } else {
    e.after(600, () => {
      e.elf.say(WELCOME_LINE, { force: true, mood: 'welcome' });
      e.elf.say(REACTIONS.reset, { force: true, mood: 'wave' });
    }, 'reset:line');
  }
  e.persister.flush();
}
