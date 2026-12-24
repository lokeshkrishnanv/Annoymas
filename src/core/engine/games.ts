import { RAGE_REASONS } from '../../data/copy/common';
import { REACTIONS } from '../../data/copy/elf';
import type { GameConfirmSpec, GameEvents, GameProgressPlan, GameProgressView, GameResult } from '../../games/types';
import { isSoundName, type SoundName } from '../SoundManager';
import { pick } from '../random';
import { RAGE } from './config';
import type { Engine } from './engine';
import { GAME_IDS, freshGameRecord } from './persist';
import { sysCtx } from './events';
import type { AchievementId, ChallengeId, GameId } from './types';

/*
 * Games (8.3, CRITIC 3, 10, 46): GameEvents bound to one game. While a game is active only game-sourced
 * popups may spawn (they count toward the 3-on-screen and 5-in-a-row limits), Tinsel retreats to a compact
 * perch, heckles are limited to one per 6 s, the Proclamation waits until 1.2 s after the result, and P05
 * follows any win 1200 ms later. Mercy rules read stats.games[id].lossStreak.
 */

const WIN: Readonly<Record<GameId, { a: AchievementId; c: ChallengeId }>> = {
  chimney: { a: 'present-catcher', c: 'game:chimney' },
  switchboard: { a: 'christmas-saver', c: 'game:switchboard' },
  vise: { a: 'gift-unwrapper', c: 'game:vise' },
};

const SFX_MAP: Readonly<Record<string, SoundName>> = {
  catch: 'pop',
  coal: 'thunk',
  zip: 'whoosh',
  win: 'complete',
  lose: 'buzz',
};

export class Games {
  private lastHeckleAt = -Infinity;
  private heckleN = 1;

  constructor(private e: Engine) {}

  events(id: GameId): GameEvents {
    const e = this.e;
    return {
      start: () => this.start(id),
      end: (r: GameResult) => this.end(id, r),
      abort: () => this.abort(id),
      heckle: (line: string, who: 'tinsel' | 'santa' = 'tinsel') => this.heckle(line, who),
      rage: (amount: number, reason: string) => {
        e.rageSys.add(Math.max(1, Math.min(2, amount)), reason || RAGE_REASONS.game);
      },
      shake: (ms: number) => e.visuals.jolt(`cabinet:${id}`, ms),
      sfx: (name: string) => {
        const s = SFX_MAP[name] ?? (isSoundName(name) ? name : null);
        if (s) e.sfx(s);
      },
      confirm: (spec: GameConfirmSpec) => this.confirm(id, spec),
      progress: (plan: GameProgressPlan, onUpdate: (v: GameProgressView) => void) =>
        e.progressSys.run(
          { id: plan.id, surface: 'inline', title: plan.title, climbLines: plan.climbLines, hangLines: plan.hangLines, result: plan.result },
          { onUpdate: (v) => onUpdate({ value: v.value, phase: v.phase, line: v.line, hangElapsedMs: v.hangElapsedMs }) },
        ),
    };
  }

  start(id: GameId): void {
    const e = this.e;
    if (!GAME_IDS.includes(id)) return;
    e.popups.clearInterruptions();
    e.visuals.clearAll();
    e.set({ game: { active: id, heckle: null }, stats: { ...e.state.stats, gamesStarted: e.state.stats.gamesStarted + 1 } });
    e.persist('stats');
    e.elf.setCompact(true);
    e.elf.say(pick(REACTIONS.gameStart), { force: true, mood: 'gleeful' });
    e.log('game', `${id} start`);
  }

  end(id: GameId, result: { won: boolean; score: number }): void {
    const e = this.e;
    if (!GAME_IDS.includes(id)) return;
    const s = e.state.stats;
    const rec = s.games[id] ?? freshGameRecord();
    const score = Number.isFinite(result.score) ? Math.max(0, result.score) : 0;
    const won = !!result.won;
    const games = { ...s.games, [id]: { best: Math.max(rec.best, score), played: rec.played + 1, won: rec.won + (won ? 1 : 0), lossStreak: won ? 0 : rec.lossStreak + 1 } };
    const wonIds = won && !s.gamesWonIds.includes(id) ? [...s.gamesWonIds, id] : s.gamesWonIds;
    e.set({
      game: { active: null, heckle: null },
      stats: { ...s, games, gamesCompleted: s.gamesCompleted + 1, gamesWon: s.gamesWon + (won ? 1 : 0), gamesWonIds: wonIds },
    });
    e.persist('stats');
    e.elf.setCompact(false);
    e.log('game', `${id} ${won ? 'won' : 'lost'} ${score}`);
    if (won) {
      e.elf.say(pick(REACTIONS.gameWon), { force: true, mood: 'celebrate' });
      e.records.unlock(WIN[id].a);
      e.records.completeChallenge(WIN[id].c);
      e.after(1200, () => void e.select.tryRun('P05', sysCtx(e, 'system', id)), 'game:p05');
      if (GAME_IDS.every((g) => wonIds.includes(g))) e.records.flowSuccess('games3');
    } else {
      e.rageSys.add(RAGE.lostGame, RAGE_REASONS.lost);
      e.elf.say(pick(REACTIONS.gameLost), { force: true, mood: 'disappointed' });
    }
    e.rageSys.resumePending(1200);
  }

  abort(id?: GameId): void {
    const e = this.e;
    if (!e.state.game.active || (id && e.state.game.active !== id)) return;
    e.set({ game: { active: null, heckle: null } });
    e.elf.setCompact(false);
    e.log('game', `${id ?? 'game'} abort`);
    e.rageSys.resumePending(1200);
  }

  private heckle(line: string, who: 'tinsel' | 'santa'): void {
    const e = this.e;
    const now = e.now();
    if (!line || now - this.lastHeckleAt < 6000 || !e.state.game.active) return;
    this.lastHeckleAt = now;
    const n = this.heckleN++;
    e.set({ game: { ...e.state.game, heckle: { who, line, n } } });
    e.timers.afterKey('game:heckle', 3000, () => {
      if (e.state.game.heckle?.n === n) e.set({ game: { ...e.state.game, heckle: null } });
    });
  }

  /** A game-sourced form (counts toward the limits). If it cannot show, the yes answer is assumed. */
  private confirm(id: GameId, spec: GameConfirmSpec): Promise<boolean> {
    const e = this.e;
    return new Promise<boolean>((resolve) => {
      const pid = e.popups.spawn(
        {
          kind: 'form',
          formNo: spec.title,
          agency: 'Tinsel’s Penny Arcade',
          question: spec.question,
          actions: [
            { label: spec.yes, value: 'yes', tone: 'primary' },
            { label: spec.no, value: 'no', tone: 'secondary' },
          ],
          sheets: null,
          verdict: null,
          honest: false,
        },
        { source: 'game', eventId: `game:${id}`, autoMs: null, onResolve: (r) => resolve(r.value !== 'no') },
      );
      if (pid < 0) resolve(true);
    });
  }
}
