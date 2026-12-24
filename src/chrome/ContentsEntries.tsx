import type { Chapter, PageId } from '../data/chapters';
import { Manicule } from '../ui/Manicule';
import { ChromeControl } from './ChromeControl';

/*
 * Contents entries with dotted leaders and page numbers (spec 7.4). Used by the desktop contents card and
 * the mobile Contents page. The Contents list is a safety object: entries are safe controls (never trolled);
 * the destination still goes through the engine's navigate().
 */

export function ContentsEntries({
  chapters,
  current,
  onNavigate,
  size,
  keyPrefix,
  epilogueFirst = false,
}: {
  chapters: readonly Chapter[];
  current: PageId;
  onNavigate: (page: PageId) => void;
  size: 'card' | 'page';
  keyPrefix: string;
  epilogueFirst?: boolean;
}) {
  const ordered = epilogueFirst ? [...chapters.filter((c) => c.protected), ...chapters.filter((c) => !c.protected)] : chapters;
  return (
    <ol className={`cx cx--${size}`}>
      {ordered.map((c, i) => {
        const active = c.id === current;
        const bookmark = epilogueFirst && i === 0 && c.protected;
        return (
          <li key={c.id} className="cx__item" data-bookmark={bookmark || undefined}>
            <ChromeControl
              trollKey={`${keyPrefix}:${c.id}`}
              kind="nav"
              variant="link"
              safe
              label={`${c.numeral === 'Epilogue' || c.numeral === '§' ? c.numeral : `Chapter ${c.numeral}`}: ${c.label}, ${c.pageLabel}`}
              className="cx__entry"
              action={() => onNavigate(c.id)}
              attrs={{ 'aria-current': active ? 'page' : undefined, 'data-href': c.route }}
            >
              <span className="cx__mani" aria-hidden="true">
                {active ? <Manicule direction="right" size={30} /> : null}
              </span>
              <span className="cx__num">{c.numeral === 'Epilogue' || c.numeral === '§' ? c.numeral : `${c.numeral}.`}</span>
              <span className="cx__label">{c.label}</span>
              <span className="cx__leader" aria-hidden="true" />
              <span className="cx__page">{c.pageLabel}</span>
            </ChromeControl>
            {bookmark ? <span className="cx__ribbon" aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  );
}
