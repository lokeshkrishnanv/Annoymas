import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/*
 * Anchored fixed-position fx for troll visuals (spec 7.5). Everything here is decorative and
 * pointer-events none: it follows a control's live rect through a portal so the control's own box,
 * DOM order and focus are never disturbed.
 */

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

const EMPTY: RectLike = { left: 0, top: 0, width: 0, height: 0 };

function read(el: HTMLElement | null): RectLike {
  if (!el) return EMPTY;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/** Live rect of an element while `active` (rAF, so it also follows a transform in flight). */
export function useLiveRect(el: HTMLElement | null, active: boolean): RectLike {
  const [rect, setRect] = useState<RectLike>(() => read(el));
  useLayoutEffect(() => {
    if (!active || !el) return;
    setRect(read(el));
    let raf = 0;
    const tick = () => {
      const next = read(el);
      setRect((prev) =>
        Math.abs(prev.left - next.left) < 0.5 &&
        Math.abs(prev.top - next.top) < 0.5 &&
        Math.abs(prev.width - next.width) < 0.5 &&
        Math.abs(prev.height - next.height) < 0.5
          ? prev
          : next,
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [el, active]);
  return rect;
}

export interface AnchoredFxProps {
  el: HTMLElement | null;
  active: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Use a frozen rect instead of following the element. */
  frozen?: RectLike | null;
  /** The frozen rect is in document coordinates (it scrolls with the page). */
  absolute?: boolean;
  'data-fx'?: string;
}

export function AnchoredFx({ el, active, className, style, children, frozen, absolute, ...rest }: AnchoredFxProps) {
  const live = useLiveRect(el, active && !frozen);
  if (!active || typeof document === 'undefined') return null;
  const r = frozen ?? live;
  return createPortal(
    <div
      className={className}
      aria-hidden="true"
      data-fx={rest['data-fx']}
      style={{ position: absolute ? 'absolute' : 'fixed', left: r.left, top: r.top, width: r.width, height: r.height, pointerEvents: 'none', ...style }}
    >
      {children}
    </div>,
    document.body,
  );
}

/** Keeps `value` for at least `ms` after it turns null, so exit animations can play. */
export function useHold<T>(value: T | null, ms: number): T | null {
  const [held, setHeld] = useState<T | null>(value);
  const last = useRef<T | null>(value);
  if (value !== null) last.current = value;
  useEffect(() => {
    if (value !== null) {
      setHeld(value);
      return;
    }
    const id = window.setTimeout(() => setHeld(null), ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return value ?? held;
}
