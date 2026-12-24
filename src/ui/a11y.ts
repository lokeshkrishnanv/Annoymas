import { useEffect, type RefObject } from 'react';
import { useLatest } from './useLatest';

/*
 * Focus and scroll helpers shared by Sheet and (in wave 2) the centre popups.
 * One module-level stack of traps: only the top trap handles Tab, Escape and stray focus, so a popup or
 * a second sheet opened on top of a sheet takes over cleanly and hands focus back when it closes.
 */

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

function isVisible(el: HTMLElement): boolean {
  if (el.getClientRects().length === 0) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== 'hidden' && cs.visibility !== 'collapse';
}

/** Tabbable elements inside root, in DOM order (skips tabindex -1, inert, aria-hidden and invisible ones). */
export function getFocusable(root: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>(FOCUSABLE).forEach((el) => {
    if (el.tabIndex < 0) return;
    if (el.closest('[inert],[aria-hidden="true"]')) return;
    if (!isVisible(el)) return;
    out.push(el);
  });
  return out;
}

/**
 * Can focus safely go back to this element? It must be connected, visible, enabled, not inside an inert
 * or aria-hidden subtree and not tabindex -1 (which also rules out plain non-focusable elements).
 */
export function isRestorableFocusTarget(el: Element | null | undefined): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement) || !el.isConnected) return false;
  if (el === document.body || el === document.documentElement) return false;
  if (el.tabIndex < 0) return false;
  if ((el as HTMLButtonElement).disabled) return false;
  if (el.closest('[inert],[aria-hidden="true"]')) return false;
  return isVisible(el);
}

/** Where focus goes when a trap releases and the opener can no longer take it. */
export type ReturnFocusTarget = RefObject<HTMLElement | null> | HTMLElement | null | (() => HTMLElement | null | undefined);

function resolveTarget(t: ReturnFocusTarget | undefined): HTMLElement | null {
  if (!t) return null;
  if (typeof t === 'function') return t() ?? null;
  if (t instanceof HTMLElement) return t;
  return t.current ?? null;
}

interface Trap {
  container: () => HTMLElement | null;
  escape: () => boolean;
  allowOutside?: string;
}

const stack: Trap[] = [];

function topTrap(): { trap: Trap; el: HTMLElement } | null {
  const trap = stack[stack.length - 1];
  const el = trap?.container();
  return trap && el ? { trap, el } : null;
}

function onKeyDown(e: KeyboardEvent) {
  const top = topTrap();
  if (!top) return;
  if (e.key === 'Escape') {
    if (e.defaultPrevented || e.isComposing) return;
    if (top.trap.escape()) e.preventDefault();
    return;
  }
  if (e.key !== 'Tab') return;
  const items = getFocusable(top.el);
  if (items.length === 0) {
    e.preventDefault();
    top.el.focus({ preventScroll: true });
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (!active || !top.el.contains(active)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
    return;
  }
  if (e.shiftKey && (active === first || active === top.el)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

function onFocusIn(e: FocusEvent) {
  const top = topTrap();
  if (!top) return;
  const t = e.target;
  if (!(t instanceof Element) || top.el.contains(t)) return;
  if (top.trap.allowOutside && t.closest(top.trap.allowOutside)) return;
  (getFocusable(top.el)[0] ?? top.el).focus({ preventScroll: true });
}

function attach() {
  if (stack.length !== 1) return;
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('focusin', onFocusIn);
}

function detach() {
  if (stack.length !== 0) return;
  document.removeEventListener('keydown', onKeyDown);
  document.removeEventListener('focusin', onFocusIn);
}

export interface FocusTrapOptions {
  /** Trap while true. Turning it false releases the trap and returns focus at once. */
  active: boolean;
  /** Focused on activation. Default: the first tabbable element, else the container (give it tabIndex -1). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Fallback when the element focused before activation is gone, hidden, inert, aria-hidden or tabindex -1. Last resort: body. */
  returnFocus?: ReturnFocusTarget;
  /** Escape while this trap is on top. Runs on document keydown (bubble) unless an inner handler called preventDefault; the trap then calls preventDefault. */
  onEscape?: () => void;
  /** CSS selector of regions focus may visit without being pulled back (for example the dock). */
  allowOutside?: string;
}

/** Traps Tab focus inside ref while active, handles Escape for the top trap and restores focus on release. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, options: FocusTrapOptions): void {
  const { active, allowOutside } = options;
  const opts = useLatest(options);

  useEffect(() => {
    if (!active) return undefined;
    const opener = document.activeElement;
    const trap: Trap = {
      container: () => ref.current,
      escape: () => {
        const fn = opts.current.onEscape;
        if (!fn) return false;
        fn();
        return true;
      },
      allowOutside,
    };
    stack.push(trap);
    attach();

    const el = ref.current;
    if (el && !el.contains(document.activeElement)) {
      const first = opts.current.initialFocusRef?.current ?? getFocusable(el)[0] ?? el;
      first.focus({ preventScroll: true });
    }

    return () => {
      const i = stack.indexOf(trap);
      if (i >= 0) stack.splice(i, 1);
      detach();
      const container = ref.current;
      const fallback = resolveTarget(opts.current.returnFocus);
      const target = isRestorableFocusTarget(opener) ? opener : isRestorableFocusTarget(fallback) ? fallback : null;
      const owner = topTrap();
      if (owner && target && !owner.el.contains(target)) return;
      const focused = document.activeElement;
      const focusInside = !!container && !!focused && container.contains(focused);
      if (target) {
        if (focusInside || !focused || focused === document.body || !isRestorableFocusTarget(focused)) target.focus({ preventScroll: true });
      } else if (focusInside && focused instanceof HTMLElement) {
        focused.blur();
      }
    };
  }, [active, allowOutside, ref, opts]);
}

let locks = 0;
let release: (() => void) | null = null;

function lockScroll() {
  locks += 1;
  if (locks > 1) return;
  const html = document.documentElement;
  const body = document.body;
  const stable = getComputedStyle(html).scrollbarGutter.includes('stable');
  const gap = stable ? 0 : Math.max(0, window.innerWidth - html.clientWidth);
  const prevOverflow = html.style.overflow;
  const prevPad = body.style.paddingRight;
  if (gap > 0) {
    const pad = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${pad + gap}px`;
  }
  html.style.overflow = 'hidden';
  html.style.setProperty('--np-scroll-gap', `${gap}px`);
  release = () => {
    html.style.overflow = prevOverflow;
    body.style.paddingRight = prevPad;
    html.style.removeProperty('--np-scroll-gap');
  };
}

function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks === 0 && release) {
    release();
    release = null;
  }
}

/**
 * Locks page scroll while active (reference counted). The vanished scrollbar is replaced by body padding so
 * nothing shifts; right-anchored fixed elements can add var(--np-scroll-gap, 0px) to their offset.
 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return undefined;
    lockScroll();
    return unlockScroll;
  }, [active]);
}
