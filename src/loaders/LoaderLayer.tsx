import { useCallback, useEffect, useRef } from 'react';
import { chaos } from '../core/engine';
import { useChaos } from '../core/engine';
import type { ProgressView } from '../core/engine/types';
import { useOverlayServices } from '../overlays/services';
import { PressRoom } from './PressRoom';
import type { PressRoomView } from './types';

export { PressStrip } from './PressStrip';
export type { PressStripProps } from './PressStrip';
export { Stopwatch } from './Stopwatch';
export type { StopwatchProps } from './Stopwatch';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function toView(v: ProgressView): PressRoomView {
  return {
    title: v.title,
    value: v.value,
    phase: v.phase,
    line: v.line,
    hangElapsedMs: v.hangElapsedMs,
    prevLabel: v.prevLabel ?? 'this page',
  };
}

/**
 * The Press Room for the engine's page and overlay progress (z 70). Cancel (and Escape, handled by the engine)
 * resolves the run as 'cancelled'. The displayed value is the engine's: exactly 99 for the whole hang.
 */
export function LoaderLayer() {
  const view = useChaos((s) => (s.fullscreen ? (s.progress[s.fullscreen] ?? null) : null));
  const services = useOverlayServices();
  const id = view?.id;
  const cancel = useCallback(() => {
    if (id) chaos.cancelProgress(id);
  }, [id]);
  const opener = useRef<HTMLElement | null>(null);
  const active = !!view;
  // Captured during render: the PressRoom child focuses Cancel in its own effect, before any effect here runs.
  if (active && opener.current === null) {
    const a = document.activeElement;
    if (a instanceof HTMLElement && a !== document.body && !a.closest('.press-layer')) opener.current = a;
  }

  useEffect(() => {
    if (!active) return undefined;
    const added: Element[] = [];
    document.querySelectorAll('[data-sheet-inert]').forEach((el) => {
      if (!el.hasAttribute('inert')) {
        el.setAttribute('inert', '');
        added.push(el);
      }
    });
    const live = (root: Element | null) =>
      root
        ? Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (el) => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
          )
        : [];
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || document.querySelector('[data-chrome-sheet]')) return;
      // A modal popup or other dialog stacked above owns Tab (useModalFocus).
      if (document.querySelector('[data-pl-id]')) return;
      const ring = [...live(document.querySelector('.press-layer')), ...live(document.querySelector('[data-dock]'))];
      if (!ring.length) return;
      e.preventDefault();
      const i = ring.indexOf(document.activeElement as HTMLElement);
      const n = i < 0 ? (e.shiftKey ? ring.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length;
      ring[n].focus();
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      added.forEach((el) => el.removeAttribute('inert'));
      const o = opener.current;
      opener.current = null;
      if (o && o.isConnected && !o.closest('[inert]')) o.focus({ preventScroll: true });
    };
  }, [active]);

  if (!view) return null;
  return (
    <div className="press-layer" data-loader={view.loader}>
      <PressRoom key={view.id} view={toView(view)} onCancel={cancel} onSound={services.sound} />
      {view.notice ? (
        <p key={view.noticeN} className="press-notice" role="status">
          {view.notice}
        </p>
      ) : null}
    </div>
  );
}
