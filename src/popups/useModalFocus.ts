import { useEffect, useRef, type RefObject } from 'react';
import type { Popup } from '../core/engine/types';

/*
 * Focus for centre dialogs (CRITIC A7): focus moves into the top dialog on open and returns to the opener when the
 * last one closes; Tab cycles dialog, then dock, then other popups, then back (the dock is never locked out);
 * header, main and footer ([data-sheet-inert]) are inert behind a dialog, never the dock. Peripheral popups never
 * take focus. A chrome sheet ([data-chrome-sheet]) on top owns Tab itself.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusables(root: Element | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
  );
}

export function useModalFocus(modals: Popup[], rootRef: RefObject<HTMLElement | null>) {
  const topId = modals.length ? modals[modals.length - 1].id : null;
  const opener = useRef<HTMLElement | null>(null);
  const prev = useRef<number | null>(null);
  const has = modals.length > 0;

  useEffect(() => {
    const was = prev.current;
    prev.current = topId;
    if (topId != null && was == null) {
      const a = document.activeElement;
      opener.current = a instanceof HTMLElement && a !== document.body ? a : null;
    }
    if (topId != null && topId !== was) {
      const raf = requestAnimationFrame(() => {
        const box = rootRef.current?.querySelector<HTMLElement>(`[data-pl-id="${topId}"]`);
        if (!box) return;
        const target = box.querySelector<HTMLElement>('[data-autofocus]') ?? focusables(box)[0] ?? box.querySelector<HTMLElement>('[role="dialog"]');
        if (target) {
          if (!target.hasAttribute('tabindex') && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      });
      return () => cancelAnimationFrame(raf);
    }
    if (topId == null && was != null) {
      const o = opener.current;
      opener.current = null;
      if (o && o.isConnected && !o.closest('[inert]')) o.focus({ preventScroll: true });
    }
    return undefined;
  }, [topId, rootRef]);

  useEffect(() => {
    if (!has) return undefined;
    const added: Element[] = [];
    document.querySelectorAll('[data-sheet-inert]').forEach((el) => {
      if (!el.hasAttribute('inert')) {
        el.setAttribute('inert', '');
        added.push(el);
      }
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (document.querySelector('[data-chrome-sheet]')) return;
      const root = rootRef.current;
      const top = root?.querySelector<HTMLElement>(`[data-pl-id="${topId}"]`);
      if (!root || !top) return;
      const others = Array.from(root.querySelectorAll<HTMLElement>('[data-pl-id]')).filter((el) => el !== top);
      const ring = [...focusables(top), ...focusables(document.querySelector('[data-dock]')), ...others.flatMap((el) => focusables(el))];
      if (ring.length === 0) return;
      const i = ring.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      const next = i < 0 ? (e.shiftKey ? ring.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length;
      ring[next].focus();
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      added.forEach((el) => el.removeAttribute('inert'));
    };
  }, [has, topId, rootRef]);
}
