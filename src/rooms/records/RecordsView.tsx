import { RECORDS_COPY } from '../../data/copy/records';
import { HonourBoard } from './HonourBoard';
import { MedalCase } from './MedalCase';
import { NameplateEngraver } from './NameplateEngraver';
import { TaskLedger } from './TaskLedger';
import type { LedgerTask, MedalItem, RecordEntry, RecordsServices, RunStats } from './services';

/*
 * Chapter VII · The Hall of Records. Standalone: every engine effect goes through `services`,
 * every troll state is a prop. DOM order is the mobile order (spec 8.7): board, engraver, medals, ledger.
 */

export interface RecordsViewProps {
  entries: RecordEntry[];
  /** Ids of entries saved by this visitor (highlighted, trigger the tile shuffle). */
  ownEntryIds: readonly string[];
  nickname: string;
  run: RunStats;
  score: number;
  /** True once this run is on the board (chalk slate says "on the board"). */
  runSaved: boolean;
  medals: MedalItem[];
  tasks: LedgerTask[];
  services: RecordsServices;
  /** Tinsel's printed score before bumps. */
  tinselScore?: number;
  /** Troll state: each increment bumps TINSEL's score by one. */
  tinselBumps?: number;
  /** Troll state: run the 1 s tile shuffle now. */
  tilesShuffling?: boolean;
  /** Troll state: show the "The dice is tired." chip. */
  diceTired?: boolean;
  /** Entry script +6 s museum label on the formula line (null hides). */
  formulaLabel?: string | null;
  /** Called after a save resolves (the wiring refreshes `entries`). */
  onSaved?: (entryId: string) => void;
}

export function RecordsView({
  entries,
  ownEntryIds,
  nickname,
  run,
  score,
  runSaved,
  medals,
  tasks,
  services,
  tinselScore = 412,
  tinselBumps = 0,
  tilesShuffling = false,
  diceTired = false,
  formulaLabel = null,
  onSaved,
}: RecordsViewProps) {
  const rankIfSaved = 1 + entries.filter((e) => e.score > score).length;
  const clear = async () => {
    if (await services.confirmClear()) await services.clearRuns();
  };
  return (
    <div className="rcf-records">
      <header className="rcf-records__head">
        <h2 className="rcf-records__chapter" data-proof-slot="0">
          {RECORDS_COPY.chapter}
        </h2>
      </header>
      <HonourBoard
        entries={entries}
        ownEntryIds={ownEntryIds}
        tinselScore={tinselScore}
        tinselBumps={tinselBumps}
        tilesShuffling={tilesShuffling}
        onOwnHover={services.ownEntryHovered}
        onShuffleTick={() => services.sfx('tile')}
        runScore={score}
        runSaved={runSaved}
        onClear={clear}
      />
      <div className="rcf-records__lower">
        <NameplateEngraver
          nickname={nickname}
          run={run}
          score={score}
          services={services}
          diceTired={diceTired}
          formulaLabel={formulaLabel}
          rankIfSaved={rankIfSaved}
          onSaved={(id) => onSaved?.(id)}
        />
        <MedalCase medals={medals} />
      </div>
      <TaskLedger tasks={tasks} />
    </div>
  );
}
