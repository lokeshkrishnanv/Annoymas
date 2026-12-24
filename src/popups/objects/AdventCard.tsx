import { useAnimate, usePresence } from 'framer-motion';
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ActionRow, EASE_PAPER, PaperShadow, PopupX, usePaper, useReduced } from './b/shared';
import type { PopupAction, PopupObjectProps, RectLike } from './b/types';

/*
 * `advent`: the Advent door card (spec 7.6, 8.6, 10.5 requested dialog). Owner: popups-b.
 * A deckled ivory card that falls out of its door: it starts at the door's rect, rotated -20deg,
 * and lands in the centre slot. The door content goes in the slot (children).
 */

export interface AdventCardProps extends PopupObjectProps {
  /** Door number, printed on the card. */
  door: number;
  /** Fell italic heading. Default "Behind door {n}". */
  title?: string;
  /** The door's content (a joke, a tiny scene, a challenge, a greeting...). */
  children?: ReactNode;
  actions?: PopupAction[];
  /** The opened door's rect (viewport). The card falls out of it. Without it, it drops in from above. */
  from?: RectLike | null;
}

export function AdventCard({ id, door, title, children, actions = [], from, onClose, onAction, className, style }: AdventCardProps) {
  const reduced = useReduced();
  const titleId = useId();
  const { rot, deckle } = usePaper(id, 2);
  const [scope, animate] = useAnimate<HTMLElement>();
  const [isPresent, safeToRemove] = usePresence();
  const fromRef = useRef(from);
  fromRef.current = from;

  // Fall out of the door: measure where the layer put us, start at the door, land here.
  useLayoutEffect(() => {
    const el = scope.current;
    if (!el) return;
    if (reduced) {
      void animate(el, { opacity: [0, 1], y: [8, 0], rotate: rot }, { duration: 0.15 });
      return;
    }
    const r = el.getBoundingClientRect();
    const f = fromRef.current;
    if (f && r.width > 0) {
      const dx = f.x + f.width / 2 - (r.left + r.width / 2);
      const dy = f.y + f.height / 2 - (r.top + r.height / 2);
      const s = Math.min(1, Math.max(0.18, f.width / r.width));
      void animate(
        el,
        { x: [dx, 0], y: [dy, 0], rotate: [-20, rot], scale: [s, 1], opacity: [0, 1, 1] },
        { duration: 0.62, ease: EASE_PAPER, opacity: { duration: 0.62, times: [0, 0.12, 1] } },
      );
    } else {
      void animate(el, { y: [-40, 0], rotate: [-6, rot], opacity: [0, 1] }, { duration: 0.42, ease: EASE_PAPER });
    }
    // Enter once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Standard exit, run by hand because the entrance is measured.
  useEffect(() => {
    if (isPresent) return;
    const el = scope.current;
    if (!el) {
      safeToRemove?.();
      return;
    }
    void animate(el, reduced ? { opacity: 0 } : { opacity: 0, y: 24, rotate: rot + 4 }, { duration: reduced ? 0.15 : 0.22, ease: 'easeIn' }).then(() => safeToRemove?.());
  }, [isPresent, animate, reduced, rot, safeToRemove, scope]);

  return (
    <section
      ref={scope}
      data-popup="advent"
      role="dialog"
      aria-labelledby={titleId}
      className={className ? `pb-advent ${className}` : 'pb-advent'}
      style={{ opacity: 0, ...style }}
    >
      <PaperShadow clip={deckle} />
      <div className="pb-advent__paper" style={{ clipPath: deckle }}>
        <span className="pb-advent__frame" aria-hidden="true" />
        <header className="pb-advent__head">
          <p className="pb-advent__kicker">The Workshop Advent Calendar</p>
          <span className="pb-advent__num" aria-hidden="true">
            {door}
          </span>
          <h2 id={titleId} className="pb-advent__title">
            {title ?? `Behind door ${door}`}
          </h2>
        </header>
        <div className="pb-advent__body">{children}</div>
        <ActionRow actions={actions} onAction={onAction} className="pb-advent__actions" />
      </div>
      <PopupX onClick={() => onClose('x')} className="pb-x--corner pb-x--paper" />
    </section>
  );
}
