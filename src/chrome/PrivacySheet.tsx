import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionPref } from '../core/motion';
import { READER_INSTRUCTIONS, STORAGE_NOTE, WORKSHOP_RULES } from '../data/copy/privacy';
import { CloseX } from '../ui/CloseX';
import { useSheet } from './useSheet';

/*
 * The privacy sheet (spec 11.2 to 11.4, verbatim from src/data/copy/privacy.ts): "A note on storage",
 * "Instructions for the reader" and "Rules of the Workshop" typed on one ivory sheet. A no-troll zone.
 * Opened from the Control Cabinet, the footer, the Contents page and the Colophon. The dock stays reachable.
 */

export type PrivacyTopic = 'storage' | 'reader' | 'rules';

export interface PrivacySheetProps {
  open: boolean;
  onClose: () => void;
  /** Which note the sheet scrolls to and focuses first. Default storage. */
  topic?: PrivacyTopic;
}

export function PrivacySheet({ open, onClose, topic = 'storage' }: PrivacySheetProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useSheet(open, ref, { onClose, initialFocus: closeRef });

  const scrollTo = (el: HTMLElement | null) => {
    if (el && topic !== 'storage' && el.dataset.topic === topic) el.scrollIntoView({ block: 'start' });
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div key="privacy" className="pv" data-chaos-safe initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <div className="pv__scrim" aria-hidden="true" onClick={onClose} />
          <motion.section
            ref={ref}
            id="np-privacy"
            className="pv__sheet"
            role="dialog"
            aria-modal="false"
            aria-labelledby="np-privacy-title"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, rotate: -0.6 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: -0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.26 }}
          >
            <div className="pv__scroll">
              <header className="pv__head">
                <h2 id="np-privacy-title" className="pv__title">
                  {STORAGE_NOTE.title}
                </h2>
                <CloseX ref={closeRef} variant="pencil-circle" label="Close" onClick={onClose} className="pv__x" />
              </header>
              <section data-topic="storage" ref={scrollTo}>
                <p className="pv__p">{STORAGE_NOTE.intro}</p>
                <ul className="pv__list">
                  {STORAGE_NOTE.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                {STORAGE_NOTE.paragraphs.map((t) => (
                  <p key={t} className="pv__p">
                    {t}
                  </p>
                ))}
              </section>
              <section data-topic="reader" ref={scrollTo} className="pv__block">
                <h3 className="pv__h">{READER_INSTRUCTIONS.title}</h3>
                <ol className="pv__ol">
                  {READER_INSTRUCTIONS.items.map((i) => (
                    <li key={i.numeral}>
                      <span className="pv__num">{i.numeral}</span>
                      <span>{i.text}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <section data-topic="rules" ref={scrollTo} className="pv__block">
                <h3 className="pv__h">{WORKSHOP_RULES.title}</h3>
                <ol className="pv__ol">
                  {WORKSHOP_RULES.items.map((i) => (
                    <li key={i.numeral}>
                      <span className="pv__num">{i.numeral}</span>
                      <span>{i.text}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
