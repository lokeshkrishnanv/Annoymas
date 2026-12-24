import { useMemo, type CSSProperties } from 'react';
import { FeltIndent } from '../../art/scenes/records/RecordsArt';
import { mulberry32, seedOf } from '../../art/geometry';
import { MEDAL_EMBLEM_BY_ID, RECORDS_COPY } from '../../data/copy/records';
import { MedalArt } from './MedalArt';
import type { MedalItem } from './services';

/*
 * The forest felt medal case (spec 8.7, critic #34). Medals hang from pins on ribbons of different
 * lengths, at slightly different heights and tilts, so the case reads as a pinned collection, not a grid
 * of identical tiles. Each has a museum label beneath. Locked medals: an empty felt indent with "?".
 */

export interface MedalCaseProps {
  medals: MedalItem[];
}

export function MedalCase({ medals }: MedalCaseProps) {
  const c = RECORDS_COPY.medals;
  const won = medals.filter((m) => m.unlocked).length;
  const layout = useMemo(
    () =>
      medals.map((m) => {
        const r = mulberry32(seedOf(`medal:${m.id}`));
        return {
          ribbon: Math.round(14 + r() * 30),
          tilt: Number(((r() * 2 - 1) * 5).toFixed(1)),
          dx: Math.round((r() * 2 - 1) * 6),
          labelTilt: Number(((r() * 2 - 1) * 1.6).toFixed(1)),
        };
      }),
    [medals],
  );
  return (
    <section className="rcf-case wood wood-frame" aria-labelledby="rcf-case-title">
      <header className="rcf-case__head">
        <h3 id="rcf-case-title" className="rcf-case__plate brass">
          <span className="brass-engraved">{c.title}</span>
        </h3>
        <p className="rcf-case__count">{c.count(won, medals.length)}</p>
      </header>
      <ul className="rcf-case__felt felt" data-elf-perch="medal-case">
        {medals.map((m, i) => {
          const L = layout[i];
          const emblem = m.emblem ?? MEDAL_EMBLEM_BY_ID[m.id] ?? 'star';
          return (
            <li
              key={m.id}
              className={`rcf-medal${m.unlocked ? ' is-won' : ' is-locked'}`}
              style={{ '--ribbon': `${L.ribbon}px`, '--tilt': `${L.tilt}deg`, '--dx': `${L.dx}px`, '--ltilt': `${L.labelTilt}deg` } as CSSProperties}
              aria-label={`${m.title}: ${m.unlocked ? 'awarded' : c.locked}${m.description && m.unlocked ? `. ${m.description}` : ''}`}
            >
              <span className="rcf-medal__hang" aria-hidden="true">
                <span className="rcf-medal__pin" />
                {m.unlocked ? (
                  <span className="rcf-medal__swing">
                    <MedalArt emblem={emblem} ribbon={L.ribbon} />
                  </span>
                ) : (
                  <FeltIndent className="rcf-medal__indent" size={72} />
                )}
              </span>
              <span className="rcf-medal__label" aria-hidden="true">
                <span className="rcf-medal__title">{m.title}</span>
                {!m.unlocked ? <span className="rcf-medal__loan">{c.onLoan}</span> : null}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
