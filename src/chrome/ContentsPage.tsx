import { useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { tornBottomEdge } from '../art/geometry';
import { useReducedMotionPref } from '../core/motion';
import { CHAPTERS, type Chapter, type PageId } from '../data/chapters';
import { ContentsEntries } from './ContentsEntries';
import { CONTENTS_COPY, HEAD_COPY } from './copy';
import { CloseX } from '../ui/CloseX';
import { TextLink } from '../ui/TextLink';
import { useSheet } from './useSheet';

/*
 * The mobile Contents page (spec 7.4; CRITIC 2, 5, 9): an ivory sheet with a torn bottom edge that slides
 * down from the top at z 80 and ends above the dock rail, so RESET CHAOS and MUTE stay visible and
 * reachable (Tab cycles sheet, dock, sheet). The Epilogue is the first item. Entries in Fell 26 px with
 * numerals, dotted leaders and page numbers; the manicule marks the active chapter.
 */

export interface ContentsPageProps {
  open: boolean;
  current: PageId;
  onClose: () => void;
  /** Runs for an entry; the sheet closes first. */
  onNavigate: (page: PageId) => void | Promise<void>;
  onOpenCabinet: () => void;
  onOpenStorage: () => void;
  onOpenRules: () => void;
  chapters?: readonly Chapter[];
}

export function ContentsPage({ open, current, onClose, onNavigate, onOpenCabinet, onOpenStorage, onOpenRules, chapters = CHAPTERS }: ContentsPageProps) {
  const reduced = useReducedMotionPref();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const edge = useMemo(() => tornBottomEdge(724, 26, 10), []);
  useSheet(open, sheetRef, { onClose, initialFocus: closeRef });

  const go = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="contents-page"
          className="cxp"
          data-chaos-safe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.24 }}
        >
          <div className="cxp__scrim" aria-hidden="true" onClick={onClose} />
          <motion.div
            ref={sheetRef}
            id="np-contents-page"
            className="cxp__sheet"
            role="dialog"
            aria-modal="false"
            aria-labelledby="np-contents-title"
            initial={reduced ? { opacity: 0, y: 8 } : { y: '-104%' }}
            animate={reduced ? { opacity: 1, y: 0 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '-104%' }}
            transition={reduced ? { duration: 0.15 } : { duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="cxp__shadow" style={{ clipPath: edge }} aria-hidden="true" />
            <div className="cxp__paper" style={{ clipPath: edge }}>
              <div className="cxp__scroll">
                <div className="cxp__head">
                  <div>
                    <h2 id="np-contents-title" className="cxp__title">
                      {CONTENTS_COPY.title}
                    </h2>
                    <p className="cxp__sub">{CONTENTS_COPY.sub}</p>
                  </div>
                  <CloseX ref={closeRef} variant="pencil-circle" label={HEAD_COPY.close} onClick={onClose} className="cxp__x" />
                </div>
                <div className="cxp__rule" aria-hidden="true" />
                <nav aria-label={CONTENTS_COPY.title}>
                  <ContentsEntries
                    chapters={chapters}
                    current={current}
                    size="page"
                    keyPrefix="contents"
                    epilogueFirst
                    onNavigate={(p) => {
                      onClose();
                      void onNavigate(p);
                    }}
                  />
                </nav>
                <p className="cxp__note">{CONTENTS_COPY.bookmarkNote}</p>
                <ul className="cxp__links">
                  <li>
                    <TextLink standalone data-chaos-safe onClick={go(onOpenCabinet)}>
                      {CONTENTS_COPY.links.cabinet}
                    </TextLink>
                  </li>
                  <li>
                    <TextLink standalone data-chaos-safe onClick={go(onOpenStorage)}>
                      {CONTENTS_COPY.links.storage}
                    </TextLink>
                  </li>
                  <li>
                    <TextLink standalone data-chaos-safe onClick={go(onOpenRules)}>
                      {CONTENTS_COPY.links.rules}
                    </TextLink>
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
