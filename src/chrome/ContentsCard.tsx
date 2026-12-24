import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionPref } from '../core/motion';
import type { Chapter, PageId } from '../data/chapters';
import { CloseX } from '../ui/CloseX';
import { ContentsEntries } from './ContentsEntries';
import { CONTENTS_COPY, HEAD_COPY } from './copy';

/*
 * The desktop contents card (spec 7.4): ivory, 1.5 px cocoa border, --shadow-lift, dotted leaders and
 * page numbers. It drops from the running head's Contents tab and sits at z 80 (portalled) so peripheral
 * popups never cover the Contents list. Escape, an outside click or the X closes it.
 */

export function ContentsCard({
  open,
  current,
  chapters,
  anchorRef,
  barRef,
  onNavigate,
  onClose,
}: {
  open: boolean;
  current: PageId;
  chapters: readonly Chapter[];
  anchorRef: RefObject<HTMLElement | null>;
  barRef: RefObject<HTMLElement | null>;
  onNavigate: (page: PageId) => void;
  onClose: (refocus: boolean) => void;
}) {
  const reduced = useReducedMotionPref();
  const cardRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 72, right: 24 });
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchorRef.current?.getBoundingClientRect();
      const b = barRef.current?.getBoundingClientRect();
      if (!a || !b) return;
      setPos({ top: Math.round(b.bottom + 6), right: Math.max(16, Math.round(window.innerWidth - a.right - 10)) });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place);
    };
  }, [open, anchorRef, barRef]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const el = cardRef.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? cardRef.current?.querySelector<HTMLElement>('button');
      el?.focus({ preventScroll: true });
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeRef.current(true);
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (cardRef.current?.contains(t) || anchorRef.current?.contains(t)) return;
      closeRef.current(false);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onDown, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onDown, true);
    };
  }, [open, anchorRef]);

  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="card"
          ref={cardRef}
          id="np-contents-card"
          className="cx-card"
          data-chaos-safe
          role="dialog"
          aria-modal="false"
          aria-label={CONTENTS_COPY.title}
          style={{ top: pos.top, right: pos.right }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, rotate: -0.6 }}
          animate={{ opacity: 1, y: 0, rotate: -0.4 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: reduced ? 0.15 : 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && !cardRef.current?.contains(next) && !anchorRef.current?.contains(next)) onClose(false);
          }}
        >
          <div className="cx-card__head">
            <span className="cx-card__title">{CONTENTS_COPY.title}</span>
            <span className="cx-card__sub">{CONTENTS_COPY.sub}</span>
            <CloseX variant="pencil-circle" label={HEAD_COPY.close} className="cx-card__x" onClick={() => onClose(true)} />
          </div>
          <ContentsEntries chapters={chapters} current={current} onNavigate={onNavigate} size="card" keyPrefix="contents" />
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
