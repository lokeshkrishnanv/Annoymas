import { useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useChaos, useSignal } from '../../core/engine';
import type { LeaderboardEntry } from '../../core/engine';
import { ACHIEVEMENTS, CHALLENGES } from '../../data/copy/achievements';
import { RECORDS_COPY, patienceScore } from '../../data/copy/records';
import { RecordsView } from './RecordsView';
import type { LedgerTask, MedalItem, RecordEntry, RecordsServices, RecordsSfx } from './services';
import type { SoundName } from '../../core/SoundManager';

/*
 * Chapter VII wiring (spec 8.7). Pure adapter: engine state in, RecordsServices out.
 * Entries are normalised (finite numbers, 24 character names) and deduped by id. Tinsel's row is
 * drawn by the view on its own "not eligible" strip (CRITIC 28), so it is never in `entries`.
 */

const FORMULA_LABEL = 'Certified festive by the North Pole Bureau of Standards.';
const SFX: Record<RecordsSfx, SoundName> = {
  lever: 'clunk',
  engrave: 'scratch',
  dice: 'clack',
  stamp: 'thunk',
  hold: 'creak',
  tile: 'clack',
  pencil: 'scratch',
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Ids saved in this page load: the visitor's own rows (a device holds one visitor's runs). */
const savedHere = new Set<string>();

function finite(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

function formatDate(ms: number): string | undefined {
  if (!Number.isFinite(ms) || ms <= 0) return undefined;
  const d = new Date(ms);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${hh}:${mm}`;
}

export function normaliseEntries(list: readonly LeaderboardEntry[]): RecordEntry[] {
  const seen = new Set<string>();
  const out: RecordEntry[] = [];
  for (const e of list) {
    if (!e || typeof e.id !== 'string' || seen.has(e.id)) continue;
    seen.add(e.id);
    const stats = { rage: finite(e.rage), games: finite(e.games), achievements: finite(e.achievements), popups: finite(e.popups), challenges: finite(e.challenges) };
    out.push({
      id: e.id,
      nickname: String(e.nickname ?? '').trim().slice(0, 24) || 'Anonymous Clicker',
      score: Number.isFinite(e.score) ? finite(e.score) : patienceScore(stats),
      date: formatDate(e.savedAt),
      ...stats,
    });
  }
  return out.sort((a, b) => b.score - a.score);
}

export default function RecordsRoute() {
  const board = useChaos((s) => s.leaderboard);
  const nickname = useChaos((s) => s.nickname);
  const stats = useChaos((s) => s.stats);
  const achievements = useChaos((s) => s.achievements);
  const challenges = useChaos((s) => s.challenges);
  const bump = useSignal('leaderboard:bump');
  const tip = useSignal('leaderboard:formula-tooltip');
  const [bumps, setBumps] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [tired, setTired] = useState(false);
  const [saved, setSaved] = useState(() => savedHere.size > 0);
  const lastBump = useRef(0);
  const shuffleTimer = useRef(0);
  const lastShuffle = useRef(-Infinity);
  const lastVictim = useRef(false);

  useEffect(() => {
    if (bump && bump.n !== lastBump.current) {
      lastBump.current = bump.n;
      setBumps((n) => n + 1);
    }
  }, [bump]);
  useEffect(() => () => window.clearTimeout(shuffleTimer.current), []);

  const entries = useMemo(() => normaliseEntries(board), [board]);
  const ownEntryIds = useMemo(() => entries.filter((e) => savedHere.has(e.id)).map((e) => e.id), [entries]);

  const run = {
    rage: finite(stats.peakRage),
    games: finite(stats.gamesWon),
    achievements: achievements.length,
    popups: finite(stats.popupsClosed),
    challenges: challenges.length,
  };
  const medals = useMemo<MedalItem[]>(
    () => ACHIEVEMENTS.map((a) => ({ id: a.id, title: a.title, description: a.description, unlocked: achievements.includes(a.id) })),
    [achievements],
  );
  const tasks = useMemo<LedgerTask[]>(() => CHALLENGES.map((c) => ({ id: c.id, label: c.label, done: challenges.includes(c.id) })), [challenges]);

  const services = useMemo<RecordsServices>(
    () => ({
      async saveRun() {
        const entry = chaos.saveRun();
        savedHere.add(entry.id);
        setSaved(true);
        return entry.id;
      },
      runSaved() {
        /* the engine's records.saveRun already queued P07 through flowSuccess('run-saved') */
      },
      confirmClear() {
        const c = RECORDS_COPY.clear;
        return chaos.confirmNecessary({ question: `${c.confirmTitle} ${c.confirmBody}`, yes: c.yes, no: c.no });
      },
      async clearRuns() {
        chaos.clearLeaderboard();
        savedHere.clear();
        setSaved(false);
      },
      setNickname(name) {
        chaos.setNickname(name);
      },
      rollNickname(current) {
        setTired(false);
        if (lastVictim.current) {
          lastVictim.current = false;
          setTired(true);
          return { name: 'Popup Victim 001', tired: true };
        }
        if (Math.random() < 0.2) {
          lastVictim.current = true;
          return { name: 'Popup Victim 001', tired: false };
        }
        let name = chaos.randomNickname();
        if (name === current) name = chaos.randomNickname();
        return { name, tired: false };
      },
      ownEntryHovered() {
        const now = performance.now();
        if (chaos.reducedMotion || now - lastShuffle.current < 6000) return false;
        lastShuffle.current = now;
        setShuffling(true);
        window.clearTimeout(shuffleTimer.current);
        shuffleTimer.current = window.setTimeout(() => setShuffling(false), 1000);
        return true;
      },
      sfx(cue) {
        chaos.sfx(SFX[cue]);
      },
    }),
    [],
  );

  return (
    <RecordsView
      entries={entries}
      ownEntryIds={ownEntryIds}
      nickname={nickname}
      run={run}
      score={patienceScore(run)}
      runSaved={saved && ownEntryIds.length > 0}
      medals={medals}
      tasks={tasks}
      services={services}
      tinselBumps={bumps}
      tilesShuffling={shuffling}
      diceTired={tired}
      formulaLabel={tip ? FORMULA_LABEL : null}
    />
  );
}
