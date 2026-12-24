import { useRef } from 'react';
import type { Chapter } from '../data/chapters';
import { ProofCorrection } from '../ui/ProofCorrection';

/*
 * One printed chapter label: Roman numeral (Fell, red) + label (Fell SC).
 * A proof correction (spec 7.4, C01) is the ui-kit ProofCorrection laid over the label box: a 2.5 px strike
 * at -4deg, a caret, the new word written above in red-pencil Shantell 700 (16 px), rubbed out with a fade
 * and a 2 px jitter when cleared. The printed text never changes, so the accessible name stays true.
 */

export function ChapterLabel({
  chapter,
  correction,
  wavy = true,
  dot = false,
  target = false,
}: {
  chapter: Chapter;
  correction?: string | null;
  wavy?: boolean;
  dot?: boolean;
  /** Mark the numeral as a flight target for the medal popup (running head only). */
  target?: boolean;
}) {
  const fix = chapter.protected ? null : correction ?? null;
  const last = useRef<string | null>(fix);
  if (fix) last.current = fix;
  return (
    <span className="ch-label">
      <span className="ch-label__num" data-chrome-target={target ? chapter.id : undefined}>
        {chapter.numeral === 'Epilogue' || chapter.numeral === '§' ? chapter.numeral : `${chapter.numeral}.`}
        {dot ? <span className="ch-label__dot" aria-hidden="true" /> : null}
      </span>
      <span className="ch-label__text">
        {chapter.label}
        {wavy ? (
          <svg className="ch-label__wavy" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M1 3.4 Q 7 0.6 13 3.4 T 25 3.4 T 37 3.4 T 49 3.4 T 61 3.4 T 73 3.4 T 85 3.4 T 99 3.2" pathLength={100} />
          </svg>
        ) : null}
        {chapter.protected ? null : (
          <ProofCorrection from={chapter.label} to={fix ?? last.current ?? ''} show={!!fix} align="centre" className="ch-label__proof" />
        )}
      </span>
    </span>
  );
}
