import { ACHIEVEMENTS, isAchievementId, isChallengeId, type AchievementId, type ChallengeId } from '../../data/copy/achievements';
import { NICKNAME_MAX } from '../../data/copy/common';
import { LETTERHEAD, P07_BY_FLOW, SANTA_SIGNATURE, type FlowId } from '../../data/copy/popups';
import { MEDAL_HEADER } from '../../data/copy/popups';
import { patienceScore, randomNickname as freshNickname } from './persist';
import type { Engine } from './engine';
import { sysCtx } from './events';
import type { LeaderboardEntry } from './types';

/*
 * Records: achievements (medals queue while blocked, e.g. under the Proclamation), challenges, flow
 * successes (P07 1600 ms later, once per flow per session), the nickname (24 characters, CRITIC 45),
 * the leaderboard and stats counters. Everything persists through the debounced writer.
 */

const FLOW_REWARDS: Readonly<Record<FlowId, { a?: AchievementId; c?: ChallengeId }>> = {
  wish: { a: 'wishful-thinker', c: 'wish:sent' },
  order: { a: 'window-shopper', c: 'shop:checkout' },
  verdict: { a: 'certified-nice', c: 'office:verdict' },
  advent12: { a: 'advent-addict', c: 'advent:all' },
  'run-saved': {},
  games3: { a: 'patience-champion' },
};

export class Records {
  constructor(private e: Engine) {}

  countButtonClick(): void {
    const e = this.e;
    const n = e.state.stats.buttonClicks + 1;
    e.set({ stats: { ...e.state.stats, buttonClicks: n } });
    e.persist('stats');
    if (n >= 75) this.unlock('pro-clicker');
  }

  unlock(id: AchievementId): void {
    const e = this.e;
    if (!isAchievementId(id) || e.state.achievements.includes(id)) return;
    e.set({ achievements: [...e.state.achievements, id] });
    e.persist('achievements');
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    e.log('achievement', id);
    if (!a) return;
    // Achievements are interruptions that wait in the queue (max 4) while anything blocks them.
    e.popups.spawn(
      { kind: 'medal', header: MEDAL_HEADER, title: a.title, body: a.description, medal: a.medal, fake: false, achievementId: id },
      { source: 'achievement', queueIfBlocked: true, autoMs: 5000, skipGap: true },
    );
    e.sfx('ding');
  }

  completeChallenge(id: ChallengeId): void {
    const e = this.e;
    if (!isChallengeId(id) || e.state.challenges.includes(id)) return;
    e.set({ challenges: [...e.state.challenges, id] });
    e.persist('challenges');
    e.log('challenge', id);
  }

  flowSuccess(flow: FlowId, copy?: { body: string; actions: string[] }): void {
    const e = this.e;
    const r = FLOW_REWARDS[flow];
    if (!r) return;
    if (r.a) this.unlock(r.a);
    if (r.c) this.completeChallenge(r.c);
    if (e.session.flowsDone.includes(flow)) return;
    e.session.flowsDone = [...e.session.flowsDone, flow];
    e.markSession();
    const c = copy ?? P07_BY_FLOW[flow];
    e.after(
      1600,
      () => {
        void e.select.tryRun('P07', sysCtx(e, 'system', flow), () =>
          new Promise((resolve) => {
            const id = e.popups.spawn(
              { kind: 'letter', letterhead: LETTERHEAD, title: null, body: c.body, signature: SANTA_SIGNATURE, actions: c.actions.map((label, i) => ({ label, value: String(i), tone: i === 0 ? 'primary' : 'secondary' })) },
              { source: 'flow', eventId: 'P07', autoMs: 12000, onResolve: (res) => resolve(res.by === 'system' ? 'cancelled' : 'dismissed') },
            );
            if (id < 0) resolve('cancelled');
          }),
        );
      },
      `flow:${flow}`,
    );
  }

  /** Trimmed, single-spaced, at most 24 characters. An empty name keeps the current one. */
  setNickname(name: string): string {
    const e = this.e;
    const clean = String(name ?? '')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, NICKNAME_MAX);
    if (!clean) return e.state.nickname;
    e.set({ nickname: clean, proclamation: { ...e.state.proclamation, nickname: clean } });
    e.persist('nickname');
    return clean;
  }

  randomNickname(): string {
    return freshNickname();
  }

  /** SAVE MY RUN: a leaderboard entry for this run (top 25 by score). */
  saveRun(): LeaderboardEntry {
    const e = this.e;
    const s = e.state;
    const base = { rage: Math.round(s.stats.peakRage), games: s.stats.gamesWon, achievements: s.achievements.length, popups: s.stats.popupsClosed, challenges: s.challenges.length };
    const entry: LeaderboardEntry = {
      id: `run-${e.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
      nickname: s.nickname,
      ...base,
      score: patienceScore(base),
      savedAt: e.now(),
    };
    const board = [...s.leaderboard.filter((x) => x.id !== entry.id), entry].sort((a, b) => b.score - a.score).slice(0, 25);
    e.set({ leaderboard: board });
    e.persist('leaderboard');
    this.flowSuccess('run-saved');
    return entry;
  }

  clearLeaderboard(): void {
    this.e.set({ leaderboard: [] });
    this.e.persist('leaderboard');
  }
}
