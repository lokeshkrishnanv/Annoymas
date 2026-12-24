import { ARCADE_COPY } from '../../data/copy/arcade';

/*
 * The high-score card tacked to the wall (spec 8.3 Arcade annoyances): this machine, this device.
 * Troll state as a prop: tinselPinned shows "TINSEL (not a real player) 999,999" at the top (tooltip "Rigged? Never.").
 */
export interface HighScoreEntry {
  name: string;
  score: number;
}

export interface HighScoreCardProps {
  scores?: readonly HighScoreEntry[];
  /** Tinsel's fake entry, pinned at rank 1. */
  tinselPinned?: boolean;
  className?: string;
}

const fmt = (n: number) => n.toLocaleString('en-GB');

export function HighScoreCard({ scores = [], tinselPinned = false, className }: HighScoreCardProps) {
  const H = ARCADE_COPY.highScores;
  const rows = scores.slice(0, tinselPinned ? 3 : 4);
  return (
    <section className={`arc-scores${className ? ` ${className}` : ''}`} aria-label={H.heading} data-tinsel={tinselPinned ? '' : undefined}>
      <span className="arc-scores__clip" aria-hidden="true" />
      <h3 className="arc-scores__head">{H.heading}</h3>
      <p className="arc-scores__sub">{H.sub}</p>
      {rows.length === 0 && !tinselPinned ? <p className="arc-scores__empty">{H.empty}</p> : null}
      {rows.length || tinselPinned ? (
        <ol className="arc-scores__list">
          {tinselPinned ? (
            <li className="arc-scores__row arc-scores__row--tinsel" title={H.tooltip}>
              <span className="arc-scores__rank">1.</span>
              <span className="arc-scores__name">
                {H.tinselName}
                <span className="arc-scores__note">{H.tinselNote}</span>
              </span>
              <span className="arc-scores__score tabular">{fmt(H.tinselScore)}</span>
            </li>
          ) : null}
          {rows.map((r, i) => (
            <li className="arc-scores__row" key={`${r.name}${i}`}>
              <span className="arc-scores__rank">{i + 1 + (tinselPinned ? 1 : 0)}.</span>
              <span className="arc-scores__name">{r.name}</span>
              <span className="arc-scores__score tabular">{fmt(r.score)}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
