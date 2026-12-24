import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../art/Icon';
import type { IconId } from '../art/icons/ids';
import { useReducedMotionPref } from '../core/motion';
import { CHAPTERS, type Chapter, type PageId } from '../data/chapters';
import { PressDevice, SignBoard } from './art';
import { TextLink } from '../ui/TextLink';
import { ChromeControl } from './ChromeControl';
import { FOOTER_COPY } from './copy';

/*
 * The footer: the colophon strip (spec 7.11; CRITIC 5, 23, 33). Ivory with grain and a double rule on top,
 * three columns (stacked on phones): the device and the printer's line; Contents in two columns with the
 * Epilogue first; the Survival kit with safe links. Then the bottom line.
 * Footer troll (B05 + spin): "Back to top" is a wooden sign whose troll states are props.
 */

/** idle: plain sign. catch: the gold SAFETY catch covers its right half. again: the catch is flipped
 * open and the sign reads `backToTopLabel` (CLICK AGAIN...). spin: the sign spins once on its post, then
 * `onBackToTopSpinEnd` fires (the wiring scrolls to the top then). */
export type BackToTopState = 'idle' | 'catch' | 'again' | 'spin';

export interface FooterProps {
  current?: PageId;
  onNavigate: (page: PageId) => void | Promise<void>;
  onOpenCabinet: () => void;
  onOpenStorage: () => void;
  onOpenRules: () => void;
  /** Every press of the Back to top sign (after any Control troll). */
  onBackToTop: () => void | Promise<void>;
  backToTopState?: BackToTopState;
  backToTopLabel?: string;
  onBackToTopSpinEnd?: () => void;
  chapters?: readonly Chapter[];
}

export function Footer({
  current,
  onNavigate,
  onOpenCabinet,
  onOpenStorage,
  onOpenRules,
  onBackToTop,
  backToTopState = 'idle',
  backToTopLabel,
  onBackToTopSpinEnd,
  chapters = CHAPTERS,
}: FooterProps) {
  const reduced = useReducedMotionPref();
  const ordered = [...chapters.filter((c) => c.protected), ...chapters.filter((c) => !c.protected)];
  useEffect(() => {
    if (!reduced || backToTopState !== 'spin') return;
    const t = window.setTimeout(() => onBackToTopSpinEnd?.(), 150);
    return () => window.clearTimeout(t);
  }, [reduced, backToTopState, onBackToTopSpinEnd]);
  const signText = backToTopState === 'again' ? backToTopLabel ?? FOOTER_COPY.againLabels[0] : FOOTER_COPY.topSign;

  return (
    <footer className="ft" data-chrome="footer" data-sheet-inert>
      <div className="ft__inner">
        <div className="ft__col ft__col--press">
          <PressDevice size={64} className="ft__device" />
          <p className="ft__colophon">{FOOTER_COPY.colophon}</p>
          <p className="ft__est">{FOOTER_COPY.est}</p>
        </div>

        <nav className="ft__col ft__col--contents" aria-label={FOOTER_COPY.contents}>
          <h2 className="ft__head">{FOOTER_COPY.contents}</h2>
          <ol className="ft__toc">
            {ordered.map((c) => (
              <li key={c.id} className="ft__toc-item" data-epilogue={c.protected || undefined}>
                <ChromeControl
                  trollKey={`footer:${c.id}`}
                  kind="nav"
                  variant="link"
                  safe={c.protected}
                  label={c.label}
                  className="ft__toc-link"
                  action={() => onNavigate(c.id)}
                  attrs={{ 'aria-current': c.id === current ? 'page' : undefined, 'data-href': c.route }}
                >
                  <span className="ft__toc-num">{c.numeral === 'Epilogue' || c.numeral === '§' ? c.numeral : `${c.numeral}.`}</span>
                  <span className="ft__toc-label">{c.label}</span>
                </ChromeControl>
              </li>
            ))}
          </ol>
        </nav>

        <div className="ft__col ft__col--kit">
          <h2 className="ft__head">{FOOTER_COPY.survival}</h2>
          <ul className="ft__kit">
            {FOOTER_COPY.kit.map((k) => (
              <li key={k.icon} className="ft__kit-item">
                <span className="ft__kit-icon">
                  <Icon name={k.icon as IconId} size={24} />
                </span>
                <span>{k.text}</span>
              </li>
            ))}
          </ul>
          <p className="ft__shortcuts">{FOOTER_COPY.shortcuts}</p>
          <ul className="ft__links">
            <li>
              <TextLink standalone data-chaos-safe onClick={onOpenCabinet}>
                {FOOTER_COPY.links.cabinet}
              </TextLink>
            </li>
            <li>
              <TextLink standalone data-chaos-safe onClick={onOpenStorage}>
                {FOOTER_COPY.links.storage}
              </TextLink>
            </li>
            <li>
              <TextLink standalone data-chaos-safe onClick={onOpenRules}>
                {FOOTER_COPY.links.rules}
              </TextLink>
            </li>
          </ul>
        </div>
      </div>

      <div className="ft__bottom">
        <div className="ft__bay" aria-hidden="true" />
        <p className="ft__line">{FOOTER_COPY.bottom}</p>
        <div className="ft__top" data-state={backToTopState}>
          <span className="ft__post" aria-hidden="true" />
          <motion.div
            className="ft__top-spin"
            initial={false}
            animate={backToTopState === 'spin' && !reduced ? { rotateY: [0, 360] } : { rotateY: 0 }}
            transition={backToTopState === 'spin' && !reduced ? { duration: 0.72, ease: [0.6, 0, 0.3, 1] } : { duration: 0 }}
            onAnimationComplete={() => {
              if (backToTopState === 'spin') onBackToTopSpinEnd?.();
            }}
          >
            <ChromeControl
              trollKey="footer:top"
              kind="secondary"
              variant="sign"
              look={{ arrow: 'up' }}
              label={FOOTER_COPY.top}
              className="ft__top-btn"
              action={onBackToTop}
            >
              <SignBoard width={150} height={34} arrow="none" className="ft__top-board" />
              <span className="ft__top-text" aria-live="polite">
                <svg className="ft__top-arrow" viewBox="0 0 14 16" aria-hidden="true" focusable="false">
                  <path d="M7 14 V2.6 M2.4 7 L7 2.4 L11.6 7" />
                </svg>
                {signText}
              </span>
              <span className="ft__catch" aria-hidden="true">
                <span className="ft__catch-plate">{FOOTER_COPY.catch}</span>
              </span>
            </ChromeControl>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
