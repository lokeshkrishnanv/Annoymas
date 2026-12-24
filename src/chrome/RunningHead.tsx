import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotionPref } from '../core/motion';
import { CHAPTERS, CHAPTER_BY_ID, type Chapter, type PageId } from '../data/chapters';
import { MANICULE_QUESTION } from '../data/copy/nav';
import { Manicule } from '../ui/Manicule';
import { PressDevice } from './art';
import { ChapterLabel } from './ChapterLabel';
import { ChromeControl } from './ChromeControl';
import { ContentsCard } from './ContentsCard';
import { HEAD_COPY } from './copy';
import { useScrolledPast } from './useScrolledPast';

/*
 * The running head (spec 7.4, desktop 1024 px and up; CRITIC 5).
 * - 64 px ivory bar with grain and a double rule; compresses to 48 px after 80 px of scroll.
 * - Chapters I to § print as numeral + label. As many as fit are shown; the rest collapse into
 *   "Contents" (measured, so the head never overflows at 1024, 1280, 1366, 1440 or 1536).
 * - The Epilogue tab is pinned at the far right at every desktop width and is never trolled.
 * - Troll visuals are props: labelCorrections (C01), maniculeTarget / maniculeTurned (C02), swapPair (C04).
 */

export interface RunningHeadProps {
  current: PageId;
  /** Runs when a chapter control finally succeeds. The wiring calls chaos navigate(page, 'nav'). */
  onNavigate: (page: PageId) => void | Promise<void>;
  /** Force the compressed state; omit to compress after 80 px of window scroll. */
  compressed?: boolean;
  /** C01 proof corrections: page -> the word Tinsel wrote above the struck label. The Epilogue is ignored. */
  labelCorrections?: Partial<Record<PageId, string>> | null;
  /** C02 wrong manicule: the chapter the manicule points at (defaults to `current`). */
  maniculeTarget?: PageId | null;
  /** C02 at Tier 3+: the manicule turns 90deg to point at the visitor with a tiny "?". */
  maniculeTurned?: boolean;
  /** C04 chapter swap: two chapters trade places along arcs (420 ms) until cleared. Never the Epilogue. */
  swapPair?: readonly [PageId, PageId] | null;
  /** Gold dot on chapter VII (or on the Contents tab when VII is collapsed) while a medal flies in. */
  medalDot?: boolean;
  /** Controlled Contents card. Omit both to let the head manage it. */
  contentsOpen?: boolean;
  onContentsOpenChange?: (open: boolean) => void;
  /** Rendered inside the sticky header under the bar (the Folio). */
  below?: ReactNode;
  chapters?: readonly Chapter[];
}

const GAP = 22;
const MANICULE_ROOM = 36;

const NO_OFFSETS: Partial<Record<PageId, number>> = {};

export function RunningHead({
  current,
  onNavigate,
  compressed,
  labelCorrections,
  maniculeTarget,
  maniculeTurned = false,
  swapPair = null,
  medalDot = false,
  contentsOpen,
  onContentsOpenChange,
  below,
  chapters = CHAPTERS,
}: RunningHeadProps) {
  const reduced = useReducedMotionPref();
  const scrolled = useScrolledPast(80);
  const isCompressed = compressed ?? scrolled;

  const flow = useMemo(() => chapters.filter((c) => !c.protected), [chapters]);
  const epilogue = useMemo(() => chapters.find((c) => c.protected) ?? CHAPTER_BY_ID.finale, [chapters]);

  /* ---- measured collapse (priority plus) ---- */
  const navRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(flow.length);
  const measure = useCallback(() => {
    const nav = navRef.current;
    const m = measureRef.current;
    if (!nav || !m) return;
    const widths = Array.from(m.querySelectorAll<HTMLElement>('[data-measure-ch]')).map((el) => el.offsetWidth);
    const tab = m.querySelector<HTMLElement>('[data-measure-contents]')?.offsetWidth ?? 110;
    const avail = nav.clientWidth;
    const activeIdx = flow.findIndex((c) => c.id === current);
    const sum = (k: number) =>
      widths.slice(0, k).reduce((a, w, i) => a + w + (i === activeIdx ? MANICULE_ROOM : 0), 0) + GAP * Math.max(0, k - 1);
    let k = flow.length;
    if (sum(k) > avail) {
      k = flow.length - 1;
      while (k > 1 && sum(k) + GAP + tab > avail) k--;
    }
    setFit((f) => (f === k ? f : k));
  }, [flow, current]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(nav);
    let alive = true;
    void document.fonts?.ready.then(() => alive && measure());
    const onFonts = () => measure();
    document.fonts?.addEventListener?.('loadingdone', onFonts);
    return () => {
      alive = false;
      ro.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', onFonts);
    };
  }, [measure]);

  const shown = flow.slice(0, fit);
  const collapsed = fit < flow.length;
  const recordsShown = shown.some((c) => c.id === 'leaderboard');

  /* ---- Contents card (controlled or not) ---- */
  const [ownOpen, setOwnOpen] = useState(false);
  const cardOpen = contentsOpen ?? ownOpen;
  const setCardOpen = useCallback(
    (o: boolean) => {
      if (contentsOpen === undefined) setOwnOpen(o);
      onContentsOpenChange?.(o);
    },
    [contentsOpen, onContentsOpenChange],
  );
  const tabRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const prevCollapsed = useRef(collapsed);
  useEffect(() => {
    if (prevCollapsed.current && !collapsed && cardOpen) setCardOpen(false);
    prevCollapsed.current = collapsed;
  }, [collapsed, cardOpen, setCardOpen]);

  /* ---- swap offsets (visual only: DOM order and focus never move, CRITIC 30) ---- */
  const listRef = useRef<HTMLOListElement>(null);
  const pair = swapPair && swapPair[0] !== swapPair[1] && !swapPair.includes('finale') ? swapPair : null;
  const pairKey = pair ? `${pair[0]}|${pair[1]}` : '';
  const [swap, setSwap] = useState<{ offsets: Partial<Record<PageId, number>>; pair: readonly [PageId, PageId] | null; back: boolean }>({
    offsets: {},
    pair: null,
    back: false,
  });
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (!pair) {
      setSwap((s) => (s.pair && !s.back ? { ...s, back: true } : s.pair ? s : { offsets: {}, pair: null, back: false }));
      return;
    }
    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-ch]'));
    const ids = items.map((el) => el.dataset.ch as PageId);
    if (!ids.includes(pair[0]) || !ids.includes(pair[1])) {
      setSwap({ offsets: {}, pair: null, back: false });
      return;
    }
    const left = Object.fromEntries(items.map((el) => [el.dataset.ch, el.offsetLeft])) as Record<PageId, number>;
    const width = Object.fromEntries(items.map((el) => [el.dataset.ch, el.offsetWidth])) as Record<PageId, number>;
    const order = [...ids];
    const a = order.indexOf(pair[0]);
    const b = order.indexOf(pair[1]);
    [order[a], order[b]] = [order[b], order[a]];
    const next: Partial<Record<PageId, number>> = {};
    let x = left[ids[0]];
    for (const id of order) {
      next[id] = x - left[id];
      x += width[id] + GAP;
    }
    setSwap({ offsets: next, pair, back: false });
  }, [pairKey, fit, current]);
  const offsets = swap.back ? NO_OFFSETS : swap.offsets;

  /* ---- manicule position ---- */
  const target: PageId = pair && pair.includes(current) ? (pair[0] === current ? pair[1] : pair[0]) : maniculeTarget ?? current;
  const [mani, setMani] = useState<{ x: number; wrong: boolean; visible: boolean }>({ x: 0, wrong: false, visible: false });
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const el = list.querySelector<HTMLElement>(`[data-ch="${target}"]`);
    if (!el) {
      setMani((m) => (m.visible || m.x ? { x: 0, wrong: false, visible: false } : m));
      return;
    }
    const isSeat = target === current;
    const x = Math.max(0, Math.min(list.offsetWidth - 30, el.offsetLeft + (offsets[target] ?? 0) + (isSeat ? 0 : -MANICULE_ROOM + 6)));
    setMani((m) => (m.x === x && m.wrong === !isSeat && m.visible ? m : { x, wrong: !isSeat, visible: true }));
  }, [target, current, offsets, fit]);

  const arcFor = (id: PageId) => {
    const p = swap.pair;
    if (!p || !p.includes(id)) return 0;
    return id === p[0] ? -11 : 9;
  };

  return (
    <header className="rh" data-compressed={isCompressed || undefined} data-chrome="head" data-sheet-inert>
      <div className="rh__bar" ref={barRef}>
        <ChromeControl
          trollKey="nav:brand"
          kind="nav"
          variant="link"
          label={HEAD_COPY.brandLabel}
          className="rh__brand"
          action={() => onNavigate('home')}
          attrs={{ 'data-href': '#home' }}
        >
          <PressDevice size={isCompressed ? 32 : 46} className="rh__device" />
          <span className="rh__brand-text">
            <span className="rh__title">{HEAD_COPY.brand}</span>
            <span className="rh__tagline">{HEAD_COPY.tagline}</span>
          </span>
        </ChromeControl>

        <nav className="rh__nav" aria-label={HEAD_COPY.chapters} ref={navRef}>
          <ol className="rh__list" ref={listRef}>
            {shown.map((c) => {
              const active = c.id === current;
              const out = swap.offsets[c.id] ?? 0;
              const arc = arcFor(c.id);
              const anim =
                reduced || !swap.pair || out === 0
                  ? { x: swap.back ? 0 : out, y: 0 }
                  : swap.back
                    ? { x: [out, out / 2, 0], y: [0, -arc, 0] }
                    : { x: [0, out / 2, out], y: [0, arc, 0] };
              return (
                <motion.li
                  key={c.id}
                  className="rh__item"
                  data-ch={c.id}
                  data-active={active || undefined}
                  initial={false}
                  animate={anim}
                  transition={reduced ? { duration: 0 } : { duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
                  onAnimationComplete={() => {
                    if (swap.back) setSwap({ offsets: {}, pair: null, back: false });
                  }}
                >
                  <ChromeControl
                    trollKey={`nav:${c.id}`}
                    kind="nav"
                    variant="link"
                    label={c.label}
                    className="rh__ch"
                    action={() => onNavigate(c.id)}
                    attrs={{ 'aria-current': active ? 'page' : undefined, 'data-href': c.route }}
                  >
                    <ChapterLabel
                      chapter={c}
                      correction={labelCorrections?.[c.id]}
                      dot={medalDot && c.id === 'leaderboard'}
                      target
                    />
                  </ChromeControl>
                </motion.li>
              );
            })}
            <li className="rh__mani-track" aria-hidden="true">
              <span
                className="rh__mani"
                data-wrong={mani.wrong || undefined}
                data-turned={maniculeTurned || undefined}
                data-visible={mani.visible || undefined}
                style={{ transform: `translateX(${mani.x}px)` }}
              >
                <span className="rh__mani-hand">
                  <Manicule direction="right" size={30} />
                </span>
                {maniculeTurned ? <span className="rh__mani-q hand">{MANICULE_QUESTION}</span> : null}
              </span>
            </li>
          </ol>

          {collapsed ? (
            <button
              ref={tabRef}
              type="button"
              className="rh__contents"
              data-chaos-safe
              data-chrome-target="contents"
              aria-expanded={cardOpen}
              aria-controls="np-contents-card"
              aria-label={HEAD_COPY.contentsLabel}
              onClick={() => setCardOpen(!cardOpen)}
            >
              <span className="rh__contents-text">{HEAD_COPY.contents}</span>
              <svg className="rh__contents-caret" viewBox="0 0 12 8" aria-hidden="true" focusable="false">
                <path d="M1.5 1.8 L6 6.2 L10.5 1.8" />
              </svg>
              {medalDot && !recordsShown ? <span className="ch-label__dot" aria-hidden="true" /> : null}
            </button>
          ) : null}
        </nav>

        <div className="rh__epilogue">
          <ChromeControl
            trollKey="nav:finale"
            kind="nav"
            variant="link"
            safe
            label={`${epilogue.numeral}: ${epilogue.label}`}
            className="rh__ch rh__ch--epilogue"
            action={() => onNavigate(epilogue.id)}
            attrs={{ 'aria-current': current === epilogue.id ? 'page' : undefined, 'data-href': epilogue.route }}
          >
            <svg className="rh__epi-stamp" viewBox="0 0 22 16" aria-hidden="true" focusable="false">
              <rect x="1" y="1" width="20" height="14" fill="#FBF6EA" stroke="#2B1B12" strokeWidth="1.4" />
              <rect x="13.6" y="3.2" width="5.2" height="5.6" fill="#B23A30" stroke="#2B1B12" strokeWidth="1" />
              <path d="M3.4 5 H10.4 M3.4 8 H9 M3.4 11 H11.6" stroke="#2B1B12" strokeWidth="1" strokeLinecap="round" />
            </svg>
            <ChapterLabel chapter={epilogue} />
          </ChromeControl>
        </div>

        {/* Hidden measuring row: the same type as the real items, never focusable. */}
        <div className="rh__measure" ref={measureRef} aria-hidden="true">
          {flow.map((c) => (
            <span key={c.id} className="rh__ch rh__ch--measure" data-measure-ch>
              <ChapterLabel chapter={c} wavy={false} />
            </span>
          ))}
          <span className="rh__contents rh__contents--measure" data-measure-contents>
            <span className="rh__contents-text">{HEAD_COPY.contents}</span>
            <svg className="rh__contents-caret" viewBox="0 0 12 8" />
          </span>
        </div>
      </div>
      {below}
      <ContentsCard
        open={cardOpen && collapsed}
        current={current}
        chapters={chapters}
        anchorRef={tabRef}
        barRef={barRef}
        onNavigate={(p) => {
          setCardOpen(false);
          void onNavigate(p);
        }}
        onClose={(refocus) => {
          setCardOpen(false);
          if (refocus) tabRef.current?.focus();
        }}
      />
    </header>
  );
}
