import { PencilStrike } from '../../art/scenes/records/RecordsArt';
import { RECORDS_COPY } from '../../data/copy/records';
import type { LedgerTask } from './services';

/*
 * The workshop task ledger (spec 8.7): a ruled page, ten handwritten tasks.
 * Done = a pencil strike-through plus a red DONE rubber stamp. Never a tick.
 */
export function TaskLedger({ tasks }: { tasks: LedgerTask[] }) {
  const c = RECORDS_COPY.ledger;
  const done = tasks.filter((t) => t.done).length;
  return (
    <section className="rcf-ledger paper-ruled" aria-labelledby="rcf-ledger-title">
      <header className="rcf-ledger__head">
        <h3 id="rcf-ledger-title" className="rcf-ledger__title">
          {c.title}
        </h3>
        <p className="rcf-ledger__count">{c.count(done, tasks.length)}</p>
      </header>
      <p className="rcf-ledger__sub">{c.sub}</p>
      <ol className="rcf-ledger__list">
        {tasks.map((t, i) => (
          <li key={t.id} className={`rcf-task${t.done ? ' is-done' : ''}`} style={{ '--tilt': `${((i * 37) % 7) / 10 - 0.3}deg` } as React.CSSProperties}>
            <span className="rcf-task__n" aria-hidden="true">
              {i + 1}.
            </span>
            <span className="rcf-task__text hand">
              {t.label}
              <PencilStrike seed={t.id} drawn={t.done} className="rcf-task__strike" />
            </span>
            {t.done ? (
              <span className="rcf-task__stamp" role="img" aria-label={`${t.label}: ${c.done}`}>
                {c.done}
              </span>
            ) : (
              <span className="rcf-sr">not done</span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
