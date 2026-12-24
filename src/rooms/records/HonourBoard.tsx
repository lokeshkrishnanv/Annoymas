import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../../art/Icon';
import { BoardCrest, PictureLight } from '../../art/scenes/records/RecordsArt';
import { mulberry32 } from '../../art/geometry';
import { useReducedMotionPref } from '../../core/motion';
import { formatScore, RECORDS_COPY } from '../../data/copy/records';
import { BrassPlate, Odometer } from '../../ui';
import type { RecordEntry } from './services';

/*
 * The arched walnut honour board (spec 3.4, 8.7, critic #28).
 * Gold-leaf "Roll of Honour", hymn-board style slot-in rank tiles (snow numerals on cocoa tiles),
 * Fell SC rank words, nicknames in Franklin 700 Brass Highlight (never Fell), dotted leaders, tabular scores.
 * Tinsel's entry sits on its own brass "Not eligible" strip, outside the ranks and counts.
 */

const MAX_ROWS = 10;
const SHUFFLE_MS = 1000;

export interface HonourBoardProps {
  entries: RecordEntry[];
  ownEntryIds: readonly string[];
  /** Tinsel's printed score before bumps. */
  tinselScore: number;
  /** Each increment bumps Tinsel's score by one (the odometer rolls and a pencil note appears). */
  tinselBumps: number;
  /** Force the 1 s tile shuffle (engine or gallery). */
  tilesShuffling: boolean;
  onOwnHover: () => boolean;
  onShuffleTick?: () => void;
  /** Score of the visitor's current run, for the chalk slate. */
  runScore: number;
  runSaved: boolean;
  onClear: () => void;
}

function useShuffle(forced: boolean, reduced: boolean) {
  const [active, setActive] = useState(false);
  const [tick, setTick] = useState(0);
  const timer = useRef(0);
  const run = () => {
    if (timer.current) return;
    setActive(true);
    const t0 = performance.now();
    const step = () => {
      if (performance.now() - t0 >= SHUFFLE_MS) {
        timer.current = 0;
        setActive(false);
        return;
      }
      setTick((n) => n + 1);
      timer.current = window.setTimeout(step, 120);
    };
    timer.current = window.setTimeout(step, 0);
  };
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });
  useEffect(() => {
    if (forced) runRef.current();
  }, [forced]);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      timer.current = 0;
    },
    [],
  );
  return { active, tick, run, reduced };
}

export function HonourBoard({ entries, ownEntryIds, tinselScore, tinselBumps, tilesShuffling, onOwnHover, onShuffleTick, runScore, runSaved, onClear }: HonourBoardProps) {
  const reduced = useReducedMotionPref();
  const sorted = useMemo(() => [...entries].sort((a, b) => b.score - a.score), [entries]);
  const rows = sorted.slice(0, MAX_ROWS);
  const extra = sorted.length - rows.length;
  const shuffle = useShuffle(tilesShuffling, reduced);
  const [note, setNote] = useState(false);
  const firstBump = useRef(tinselBumps);
  useEffect(() => {
    if (tinselBumps === firstBump.current) return;
    firstBump.current = tinselBumps;
    setNote(true);
    const t = window.setTimeout(() => setNote(false), 2600);
    return () => window.clearTimeout(t);
  }, [tinselBumps]);
  useEffect(() => {
    if (shuffle.active) onShuffleTick?.();
  }, [shuffle.tick, shuffle.active, onShuffleTick]);

  const shuffled = useMemo(() => {
    if (!shuffle.active) return null;
    const r = mulberry32(shuffle.tick * 7919 + 17);
    return rows.map(() => 1 + Math.floor(r() * Math.max(rows.length, 3)));
  }, [shuffle.active, shuffle.tick, rows]);

  const c = RECORDS_COPY;
  return (
    <div className="rcf-board-wrap">
      <PictureLight className="rcf-board__light" />
      <div className="rcf-board wood" data-chaos-coverable="">
        <div className="rcf-board__inner">
          <BoardCrest className="rcf-board__crest" />
          <h2 className="rcf-board__title" data-proof-slot="1">
            {c.boardTitle}
          </h2>
          <p className="rcf-board__sub" data-proof-slot="2">
            {c.boardSub}
          </p>

          {/* Tinsel's pinned strip, excluded from ranks and counts */}
          <div className="rcf-tinsel brass" aria-label={`${c.tinsel.name} ${c.tinsel.aside}, ${formatScore(tinselScore + tinselBumps)}. ${c.tinsel.notEligible}.`} role="note">
            <span className="rcf-tinsel__badge" aria-hidden="true">
              <Icon name="elf" size={24} />
            </span>
            <span className="rcf-tinsel__name" aria-hidden="true">
              {c.tinsel.name} <span className="rcf-tinsel__aside">{c.tinsel.aside}</span>
            </span>
            <span className="rcf-tinsel__leader" aria-hidden="true" />
            <Odometer value={tinselScore + tinselBumps} digits={Math.max(4, String(tinselScore + tinselBumps).length)} size={26} className="rcf-tinsel__odo" />
            <span className="rcf-tinsel__slip" aria-hidden="true">
              {c.tinsel.notEligible}
            </span>
            {note ? (
              <span className="rcf-tinsel__note hand" aria-hidden="true">
                {c.tinsel.bumpNote}
              </span>
            ) : null}
          </div>

          {rows.length === 0 ? (
            <div className="rcf-board__empty">
              <ol className="rcf-ranks" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="rcf-row is-blank">
                    <span className="rcf-tile">{i + 1}</span>
                    <span className="rcf-row__rank">{c.rankWords[i] ?? `${i + 1}th`}</span>
                    <span className="rcf-row__name">---</span>
                    <span className="rcf-row__leader" />
                    <span className="rcf-row__score tabular">---</span>
                  </li>
                ))}
              </ol>
              <p className="rcf-board__empty-line" data-proof-slot="3">
                {c.empty}
              </p>
            </div>
          ) : (
            <ol className="rcf-ranks" data-shuffling={shuffle.active ? '' : undefined}>
              {rows.map((e, i) => {
                const own = ownEntryIds.includes(e.id);
                const shown = shuffled ? shuffled[i] : i + 1;
                return (
                  <li
                    key={e.id}
                    className={`rcf-row${own ? ' is-own' : ''}`}
                    onPointerEnter={
                      own
                        ? () => {
                            if (onOwnHover()) shuffle.run();
                          }
                        : undefined
                    }
                  >
                    <span className="rcf-tile" aria-hidden="true" data-jig={shuffled ? String(shuffle.tick % 2) : undefined}>
                      {shown}
                    </span>
                    <span className="rcf-row__rank">{c.rankWords[i] ?? `${i + 1}th`}</span>
                    <span className="rcf-row__name">
                      {e.nickname}
                      {own ? <span className="rcf-row__you hand"> {c.ownTag}</span> : null}
                    </span>
                    <span className="rcf-row__leader" aria-hidden="true" />
                    <span className="rcf-row__score tabular">{formatScore(e.score)}</span>
                  </li>
                );
              })}
            </ol>
          )}
          {extra > 0 ? <p className="rcf-board__extra">{c.overflow(extra)}</p> : null}
          {sorted.length === 1 ? (
            <p className="rcf-board__painted" aria-label={c.onlyOne}>
              {c.onlyOne}
            </p>
          ) : null}
        </div>
        <div className="rcf-rail brass" data-chaos-safe="">
          <span className="rcf-rail__text brass-engraved">{c.railNote}</span>
        </div>
      </div>
      <div className="rcf-board__below">
        <figure className="rcf-slate" aria-label={runSaved ? c.slate.saved(formatScore(runScore)) : c.slate.pending(formatScore(runScore))}>
          <svg className="rcf-slate__strings" viewBox="0 0 220 40" aria-hidden="true" focusable="false">
            <path d="M30 0 L60 38 M190 0 L160 38" stroke="#2B1B12" strokeWidth="4" strokeLinecap="round" />
            <path d="M30 0 L60 38 M190 0 L160 38" stroke="#C29A6B" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <div className="rcf-slate__board" data-proof-slot="4">
            <span className="hand">{runSaved ? c.slate.saved(formatScore(runScore)) : c.slate.pending(formatScore(runScore))}</span>
          </div>
        </figure>
        {entries.length > 0 ? (
          <BrassPlate className="rcf-clear" icon={<Icon name="eraser" size={20} />} onClick={onClear} data-chaos-safe="" aria-label={c.clear.label}>
            {c.clear.label}
          </BrassPlate>
        ) : null}
      </div>
    </div>
  );
}
