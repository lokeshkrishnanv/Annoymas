import { useEffect, useRef, type RefObject } from 'react';

/*
 * Sheet behaviour for the Contents page, the Control Cabinet and the privacy sheet (spec 7.4, 7.13;
 * CRITIC 2 and ruling A7):
 * - focus moves into the sheet on open and returns to the opener on close;
 * - Tab cycles sheet, then dock, then sheet (the dock is never locked out);
 * - Escape closes the sheet first (window capture listener, so the popup layer's Escape does not also fire);
 * - elements marked [data-sheet-inert] (running head, main, footer) become inert; the dock never does;
 * - page scroll is locked while any chrome sheet is open (reference counted);
 * - only the top chrome sheet handles keys (a stack), and it stops Tab and Escape from reaching other traps.
 * Why not the ui-kit Sheet: it wraps Tab inside the panel and sets aria-modal="true", which would shut the
 * dock out (ruling A7). Sheet roots carry [data-chrome-sheet] so other traps can allow focus here.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusables(root: Element | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
  );
}

/* Only the top chrome sheet handles Tab and Escape (the privacy sheet can open over the cabinet). */
const sheetStack: symbol[] = [];

let scrollLocks = 0;
let savedOverflow = '';
const inertOwners = new Map<Element, number>();

function lockScroll() {
  if (scrollLocks++ === 0) {
    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  }
}
function unlockScroll() {
  if (--scrollLocks <= 0) {
    scrollLocks = 0;
    document.documentElement.style.overflow = savedOverflow;
  }
}

function setInert(els: Element[]) {
  for (const el of els) {
    const n = inertOwners.get(el) ?? 0;
    if (n === 0) el.setAttribute('inert', '');
    inertOwners.set(el, n + 1);
  }
}
function clearInert(els: Element[]) {
  for (const el of els) {
    const n = (inertOwners.get(el) ?? 1) - 1;
    if (n <= 0) {
      inertOwners.delete(el);
      el.removeAttribute('inert');
    } else inertOwners.set(el, n);
  }
}

export interface SheetOptions {
  onClose: () => void;
  /** Element to focus on open (defaults to the first focusable in the sheet). */
  initialFocus?: RefObject<HTMLElement | null>;
  lockScroll?: boolean;
  inert?: boolean;
}

export function useSheet(open: boolean, sheetRef: RefObject<HTMLElement | null>, opts: SheetOptions) {
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const o = optsRef.current;
    const me = Symbol('sheet');
    sheetStack.push(me);
    const inertEls = o.inert === false ? [] : Array.from(document.querySelectorAll('[data-sheet-inert]')).filter((el) => !el.contains(sheetRef.current));
    setInert(inertEls);
    if (o.lockScroll !== false) lockScroll();

    const raf = requestAnimationFrame(() => {
      const target = optsRef.current.initialFocus?.current ?? focusables(sheetRef.current)[0] ?? sheetRef.current;
      target?.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (sheetStack[sheetStack.length - 1] !== me) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        optsRef.current.onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const sheet = sheetRef.current;
      if (!sheet) return;
      const dock = document.querySelector('[data-dock]');
      const ring = [...focusables(sheet), ...focusables(dock)];
      if (ring.length === 0) return;
      const i = ring.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      e.stopImmediatePropagation();
      const next = i < 0 ? (e.shiftKey ? ring.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length;
      ring[next].focus();
    };
    window.addEventListener('keydown', onKey, true);

    return () => {
      cancelAnimationFrame(raf);
      const at = sheetStack.indexOf(me);
      if (at >= 0) sheetStack.splice(at, 1);
      window.removeEventListener('keydown', onKey, true);
      clearInert(inertEls);
      if (o.lockScroll !== false) unlockScroll();
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open, sheetRef]);
}
