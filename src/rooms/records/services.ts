import { devLog, wait } from '../../dev/devlog';

/*
 * Chapter VII · The Hall of Records: ports to the engine (CONTRACT section 9).
 * The view never imports the engine. The wiring wave implements RecordsServices on top of chaos.*,
 * storage and SoundManager. mockRecordsServices drives the gallery.
 */

/** The five counters the patience score is made of (spec 8.7). */
export interface RunStats {
  rage: number;
  games: number;
  achievements: number;
  popups: number;
  challenges: number;
}

/** A saved run as stored on this device (merrychaos:leaderboard). */
export interface RecordEntry extends RunStats {
  id: string;
  /** Rendered in Franklin, never Fell (spec 3.1). At most 24 characters. */
  nickname: string;
  score: number;
  /** Display date, already formatted by the wiring (e.g. "23 Dec, 18:40"). */
  date?: string;
}

/** What SAVE MY RUN hands to the wiring once the notary stamp has been held. */
export interface RunDraft extends RunStats {
  nickname: string;
  score: number;
}

/** One medal in the felt case. */
export interface MedalItem {
  id: string;
  title: string;
  description?: string;
  unlocked: boolean;
  /** Emblem name for the props <Medal/>; defaults from MEDAL_EMBLEM_BY_ID by id. */
  emblem?: string;
}

/** One handwritten task in the workshop ledger (the 10 challenges). */
export interface LedgerTask {
  id: string;
  label: string;
  done: boolean;
}

export type RecordsSfx = 'lever' | 'engrave' | 'dice' | 'stamp' | 'hold' | 'tile' | 'pencil';

export interface RecordsServices {
  /**
   * Persist a notarised run. Called after SAVE MY RUN succeeded (the engine may have run B08
   * "Calculating your patience score" on the Control first) and the notary stamp was held 1 s.
   * The wiring stores it, refreshes the `entries` prop and resolves with the new entry id.
   */
  saveRun(draft: RunDraft): Promise<string>;
  /** After a save resolves: the engine shows P07 "Saved. Would you like to save the fact that you saved?". */
  runSaved(entryId: string, rank: number): void;
  /** Necessary confirm before clearing (never trolled, spec 10.9). Resolves true to clear. */
  confirmClear(): Promise<boolean>;
  /** Remove every saved run (wiring: storage + `entries` prop). */
  clearRuns(): Promise<void>;
  /** The nickname field changed. The view already trimmed it to 24 characters. */
  setNickname(name: string): void;
  /**
   * The nickname dice was rolled. The engine decides the tired repeat (spec 8.7: 20% returns
   * "Popup Victim 001" twice in a row with the chip "The dice is tired.").
   */
  rollNickname(current: string): { name: string; tired: boolean };
  /** Pointer entered the visitor's own entry. Return true to run the 1 s tile shuffle (engine caps it). */
  ownEntryHovered(): boolean;
  /** Sound cue (W2 maps to SoundManager; obeys MUTE). */
  sfx(cue: RecordsSfx): void;
}

const MOCK_NAMES = ['The Last Clicker', 'Popup Victim 001', 'Cookie Bandit', 'Jingle Jangler', 'Sir Clicks a Lot', 'Snowflake Supreme', 'Reindeer Wrangler'];

/** Gallery mock: logs every call. Pass hooks so the gallery can update its own state like the wiring would. */
export function createMockRecordsServices(hooks: {
  onSave?: (draft: RunDraft) => string;
  onClear?: () => void;
  onNickname?: (name: string) => void;
} = {}): RecordsServices {
  let lastWasVictim = false;
  let lastShuffle = -Infinity;
  return {
    async saveRun(draft) {
      devLog.push(`records.saveRun(${draft.nickname}, ${draft.score})`);
      await wait(300);
      return hooks.onSave?.(draft) ?? `mock-${Date.now()}`;
    },
    runSaved(id, rank) {
      devLog.push(`records.runSaved(${id}, #${rank}) -> P07 popup`);
    },
    async confirmClear() {
      devLog.push('records.confirmClear() -> necessary confirm (mock: yes)');
      await wait(200);
      return true;
    },
    async clearRuns() {
      devLog.push('records.clearRuns()');
      hooks.onClear?.();
    },
    setNickname(name) {
      devLog.push(`records.setNickname(${name})`);
      hooks.onNickname?.(name);
    },
    rollNickname(current) {
      if (lastWasVictim || Math.random() < 0.2) {
        const tired = lastWasVictim;
        lastWasVictim = !lastWasVictim;
        devLog.push(`records.rollNickname -> Popup Victim 001${tired ? ' (tired)' : ''}`);
        return { name: 'Popup Victim 001', tired };
      }
      const pool = MOCK_NAMES.filter((n) => n !== current);
      const name = pool[Math.floor(Math.random() * pool.length)];
      devLog.push(`records.rollNickname -> ${name}`);
      return { name, tired: false };
    },
    ownEntryHovered() {
      const now = performance.now();
      const ok = now - lastShuffle > 6000;
      if (ok) lastShuffle = now;
      devLog.push(`records.ownEntryHovered -> ${ok ? 'shuffle' : 'capped'}`);
      return ok;
    },
    sfx(cue) {
      devLog.push(`sfx: ${cue}`);
    },
  };
}

export const mockRecordsServices: RecordsServices = createMockRecordsServices();
