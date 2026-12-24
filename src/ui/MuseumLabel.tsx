import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { cx } from './cx';
import { Portal } from './Portal';
import { useLatest } from './useLatest';

/*
 * MuseumLabel: the fake tooltip, an aged 200 px card with a 1 px cocoa border, Special Elite 13 px and a
 * brass pin top-left, hung at -1deg beside its anchor (spec 7.12). Portalled and fixed-positioned, flipped
 * and clamped to stay inside the viewport. pointer-events none, so it never blocks anything.
 * useMuseumLabel() arms it after 500 ms of mouse hover or keyboard focus; whether it may appear at all
 * (35% of hovers, 1 per 8 s) is the engine's call through shouldShow.
 */

export type MuseumPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface MuseumLabelProps {
  open: boolean;
  /** The element the card hangs beside. */
  anchor: RefObject<HTMLElement | null> | HTMLElement | null;
  /** Preferred side; flips when there is no room. Default top. */
  placement?: MuseumPlacement;
  /** Give the anchor aria-describedby={id} while open (useMuseumLabel does this). */
  id?: string;
  /** Default 200. */
  width?: number;
  /** Default var(--z-peripheral). */
  zIndex?: number | string;
  className?: string;
  children: ReactNode;
}

const GAP = 12;
const EDGE = 8;

function anchorEl(a: MuseumLabelProps['anchor']): HTMLElement | null {
  if (!a) return null;
  return a instanceof HTMLElement ? a : a.current;
}

function place(anchor: DOMRect, w: number, h: number, pref: MuseumPlacement): { left: number; top: number } | null {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // The card hangs on its anchor: when the anchor scrolls out of view, so does the card.
  if (anchor.bottom < 0 || anchor.top > vh || anchor.right < 0 || anchor.left > vw) return null;
  const fits = {
    top: anchor.top - GAP - h >= EDGE,
    bottom: anchor.bottom + GAP + h <= vh - EDGE,
    left: anchor.left - GAP - w >= EDGE,
    right: anchor.right + GAP + w <= vw - EDGE,
  };
  const opposite: Record<MuseumPlacement, MuseumPlacement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  let side = pref;
  if (!fits[side]) side = fits[opposite[side]] ? opposite[side] : fits.top ? 'top' : fits.bottom ? 'bottom' : pref;
  let left: number;
  let top: number;
  if (side === 'top' || side === 'bottom') {
    left = anchor.left + anchor.width / 2 - w / 2;
    top = side === 'top' ? anchor.top - GAP - h : anchor.bottom + GAP;
  } else {
    top = anchor.top + anchor.height / 2 - h / 2;
    left = side === 'left' ? anchor.left - GAP - w : anchor.right + GAP;
  }
  left = Math.min(Math.max(EDGE, left), Math.max(EDGE, vw - w - EDGE));
  return { left: Math.round(left), top: Math.round(top) };
}

export function MuseumLabel({ open, anchor, placement = 'top', id, width = 200, zIndex, className, children }: MuseumLabelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [measured, setMeasured] = useState(false);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      setMeasured(false);
      return undefined;
    }
    let raf = 0;
    const update = () => {
      const a = anchorEl(anchor);
      const el = ref.current;
      if (!a || !el) return;
      const w = Math.min(width, window.innerWidth - EDGE * 2);
      setPos(place(a.getBoundingClientRect(), w, el.offsetHeight, placement));
      setMeasured(true);
    };
    update();
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, [open, anchor, placement, width]);

  if (!open) return null;
  const style: CSSProperties = {
    width: `min(${width}px, calc(100vw - ${EDGE * 2}px))`,
    left: pos?.left ?? 0,
    top: pos?.top ?? 0,
    visibility: measured && pos ? 'visible' : 'hidden',
    zIndex: zIndex ?? 'var(--z-peripheral)',
  };
  return (
    <Portal>
      <div ref={ref} id={id} role="tooltip" className={cx('np-museum', className)} style={style}>
        <svg className="np-museum__pin" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <circle cx="9" cy="9" r="7" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.5" />
          <path d="M4.7 7.3 A4.9 4.9 0 0 1 7.6 4.4" fill="none" stroke="#DDBA72" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="9" cy="9" r="1.7" fill="#7C5A24" />
        </svg>
        {children}
      </div>
    </Portal>
  );
}

export interface UseMuseumLabelOptions {
  /** Hover or focus time before it may show. Default 500 ms. */
  delay?: number;
  /** Master switch (reduced chaos, touch, sheets open). Default true. */
  enabled?: boolean;
  /** Asked at the end of the delay; return false to stay hidden (the engine's 35% and 1 per 8 s live here). */
  shouldShow?: () => boolean;
  onShow?: () => void;
  onHide?: () => void;
}

export interface MuseumAnchorProps {
  onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  onBlur: (e: FocusEvent<HTMLElement>) => void;
  'aria-describedby': string | undefined;
}

export interface UseMuseumLabelResult<T extends HTMLElement> {
  open: boolean;
  id: string;
  /** Attach to the anchor element. */
  anchorRef: RefObject<T | null>;
  /** Spread on the anchor. Compose with your own handlers if you have any. */
  anchorProps: MuseumAnchorProps;
  /** Spread on <MuseumLabel>. */
  labelProps: { open: boolean; anchor: RefObject<T | null>; id: string };
  show: () => void;
  hide: () => void;
}

/** Hover (mouse only) or keyboard focus for `delay` ms, then shouldShow(), then open. Escape, leave or blur closes. */
export function useMuseumLabel<T extends HTMLElement = HTMLElement>(options: UseMuseumLabelOptions = {}): UseMuseumLabelResult<T> {
  const { delay = 500, enabled = true } = options;
  const opts = useLatest(options);
  const anchorRef = useRef<T | null>(null);
  const id = `museum${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const clear = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
  };

  const show = useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    setOpen(true);
    opts.current.onShow?.();
  }, [opts]);

  const hide = useCallback(() => {
    clear();
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    opts.current.onHide?.();
  }, [opts]);

  const arm = useCallback(() => {
    clear();
    if (!enabled) return;
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      const gate = opts.current.shouldShow;
      if (gate && !gate()) return;
      show();
    }, delay);
  }, [enabled, delay, opts, show]);

  useEffect(() => {
    if (!enabled) hide();
  }, [enabled, hide]);

  useEffect(() => () => clear(), []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, hide]);

  const anchorProps: MuseumAnchorProps = {
    onPointerEnter: (e) => {
      if (e.pointerType === 'mouse') arm();
    },
    onPointerLeave: (e) => {
      if (e.pointerType === 'mouse') hide();
    },
    onFocus: (e) => {
      if (e.currentTarget.matches(':focus-visible')) arm();
    },
    onBlur: () => hide(),
    'aria-describedby': open ? id : undefined,
  };

  return { open, id, anchorRef, anchorProps, labelProps: { open, anchor: anchorRef, id }, show, hide };
}
