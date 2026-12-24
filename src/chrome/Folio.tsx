import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionPref } from '../core/motion';
import { CHAPTER_BY_ID, type PageId } from '../data/chapters';
import { SILLY_CRUMBS, SILLY_CRUMB_CHIP, SILLY_PAGES } from '../data/copy/nav';
import { Manicule } from '../ui/Manicule';
import { Control } from '../rooms/kit';
import { ChromeControl } from './ChromeControl';
import { FOLIO_COPY } from './copy';

/*
 * The folio line (spec 7.4): a 32 px ivory band under the running head on every page except Home.
 * Left: the wooden Back sign with a left manicule (the in-page Back), then the breadcrumb in Fell SC 14 px.
 * Right: the page number in Fell italic 15 px. A 1 px cocoa rule below.
 * C03 silly folio: `silly` picks one of SILLY_CRUMBS and one of SILLY_PAGES for this visit. The silly
 * "Wait, go back" crumb acts as the in-page Back; other silly crumbs show "That's not a real place."
 * The true path is always available to assistive tech.
 */

export interface FolioSilly {
  /** Index into SILLY_CRUMBS (src/data/copy/nav.ts). */
  crumbs: number;
  /** Index into SILLY_PAGES. */
  page: number;
}

export interface FolioProps {
  current: PageId;
  /** The in-page Back. The wiring calls chaos navigate(previous, 'back'), which may show the N10 form. */
  onBack: () => void | Promise<void>;
  silly?: FolioSilly | null;
  /** Reports a click on a silly crumb (the tag is shown by the folio itself). */
  onSillyCrumb?: (crumb: string) => void;
}

export function Folio({ current, onBack, silly = null, onSillyCrumb }: FolioProps) {
  const reduced = useReducedMotionPref();
  const ch = CHAPTER_BY_ID[current];
  const [tagAt, setTagAt] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => setTagAt(null), [silly?.crumbs, current]);

  if (!ch || current === 'home') return null;

  const set = silly ? SILLY_CRUMBS[((silly.crumbs % SILLY_CRUMBS.length) + SILLY_CRUMBS.length) % SILLY_CRUMBS.length] : null;
  const crumbs = set
    ? set.crumbs.map((c) => c.replace('{page}', ch.label))
    : [FOLIO_COPY.book, FOLIO_COPY.chapter(ch.numeral), ch.label];
  const pageText = silly
    ? SILLY_PAGES[((silly.page % SILLY_PAGES.length) + SILLY_PAGES.length) % SILLY_PAGES.length].replace('{n}', String(ch.page))
    : ch.pageLabel;

  const showTag = (i: number, text: string) => {
    window.clearTimeout(timer.current);
    setTagAt(i);
    onSillyCrumb?.(text);
    timer.current = window.setTimeout(() => setTagAt(null), 1600);
  };

  return (
    <div className="fo" data-chrome="folio" data-silly={silly ? '' : undefined}>
      <span className="fo__back">
        <Control
          trollKey="nav:back"
          kind="nav"
          variant="sign"
          look={{ arrow: 'left', size: 'sm', icon: <Manicule direction="left" size={18} /> }}
          label={FOLIO_COPY.back}
          action={onBack}
        >
          {FOLIO_COPY.back}
        </Control>
      </span>

      <nav className="fo__crumbs" aria-label={FOLIO_COPY.breadcrumb}>
        <span className="np-sr">{FOLIO_COPY.truePath(ch.numeral, ch.label, ch.page)}</span>
        <ol className="fo__list" aria-hidden={silly ? undefined : true}>
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            const isBack = !!set && set.backLast && last;
            return (
              <li key={`${i}-${c}`} className="fo__crumb" data-last={last || undefined}>
                {i > 0 ? (
                  <span className="fo__sep" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                {set ? (
                  isBack ? (
                    <ChromeControl
                      trollKey="folio:back-crumb"
                      kind="nav"
                      variant="link"
                      label={c}
                      className="fo__crumb-btn"
                      action={onBack}
                    >
                      {c}
                    </ChromeControl>
                  ) : (
                    <button type="button" className="fo__crumb-btn" data-chaos-safe onClick={() => showTag(i, c)}>
                      {c}
                      <AnimatePresence>
                        {tagAt === i ? (
                          <motion.span
                            className="fo__tag hand"
                            role="status"
                            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, rotate: 8 }}
                            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: [8, -5, 3, -1, 0] }}
                            exit={{ opacity: 0, transition: { duration: 0.18 } }}
                            transition={{ duration: reduced ? 0.15 : 0.7 }}
                          >
                            {SILLY_CRUMB_CHIP}
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </button>
                  )
                ) : (
                  <span>{c}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <span className="fo__page" aria-hidden="true">
        {pageText}
      </span>
    </div>
  );
}
