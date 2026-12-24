import type { ReactNode } from 'react';
import type { PageId } from '../data/chapters';
import { PressDevice, RibbonBookmark } from './art';
import { ChromeControl } from './ChromeControl';
import { HEAD_COPY } from './copy';

/*
 * Mobile bar (spec 7.4, below 1024 px): a 56 px ivory bar with the device and MERRY CHAOS (Ultra 18 px).
 * The red ribbon bookmark hanging from the top-right edge is the Contents button (44x56 hit area);
 * it drops 8 px while the Contents page is open. The Contents list is a safety object: the ribbon is safe.
 */

export interface MobileBarProps {
  current: PageId;
  contentsOpen: boolean;
  onOpenContents: () => void;
  /** The brand returns to the first page through the engine's navigate(). */
  onNavigate: (page: PageId) => void | Promise<void>;
  /** Rendered after the sticky bar, in the page flow (the Folio scrolls away on phones). */
  below?: ReactNode;
  /** Gold dot on the ribbon while a medal flies in (chapter VII is not visible on phones, CRITIC 36). */
  medalDot?: boolean;
}

export function MobileBar({ current, contentsOpen, onOpenContents, onNavigate, below, medalDot = false }: MobileBarProps) {
  return (
    <>
      <header className="mb" data-chrome="head" data-sheet-inert data-current={current}>
        <ChromeControl
          trollKey="nav:brand"
          kind="nav"
          variant="link"
          label={HEAD_COPY.brandLabel}
          className="mb__brand"
          action={() => onNavigate('home')}
          attrs={{ 'data-href': '#home' }}
        >
          <PressDevice size={38} className="mb__device" />
          <span className="mb__brand-text">
            <span className="mb__title">{HEAD_COPY.brand}</span>
            <span className="mb__tagline">{HEAD_COPY.tagline}</span>
          </span>
        </ChromeControl>
        <button
          type="button"
          className="mb__ribbon"
          data-chaos-safe
          data-open={contentsOpen || undefined}
          data-chrome-target="contents"
          aria-label={HEAD_COPY.contents}
          aria-expanded={contentsOpen}
          aria-controls="np-contents-page"
          onClick={onOpenContents}
        >
          <RibbonBookmark className="mb__ribbon-art" />
          {medalDot ? <span className="ch-label__dot mb__dot" aria-hidden="true" /> : null}
        </button>
      </header>
      {below}
    </>
  );
}
