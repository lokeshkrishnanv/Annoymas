import { useEffect, useRef, type RefObject } from 'react';

/*
 * Stage motion helpers (spec 8.1 parallax, 9.5 performance).
 * useParallax: on pointermove, every [data-depth] layer inside the stage is translated by up to its
 * depth in px (x) and half that (y), written once per animation frame straight to the style (no React
 * re-render). Off for touch and reduced motion; layers ease back to rest when it turns off or the
 * pointer leaves.
 * useOffscreen: toggles .is-offscreen on an element when it leaves the viewport or the tab is hidden,
 * so CSS loops can pause (spec 9.5).
 */

export function useParallax(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'));
    const reset = () => layers.forEach((l) => (l.style.translate = ''));
    if (!enabled) {
      reset();
      return;
    }
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const tick = () => {
      raf = 0;
      // ease towards the target so a fast flick never jumps
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      for (const l of layers) {
        const d = Number(l.dataset.depth) || 0;
        l.style.translate = `${(-cx * d).toFixed(2)}px ${(-cy * d * 0.5).toFixed(2)}px`;
      }
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
      reset();
    };
  }, [root, enabled]);
}

export function useOffscreen(root: RefObject<HTMLElement | null>, onLeave?: () => void) {
  const leaveRef = useRef(onLeave);
  leaveRef.current = onLeave;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let visible = true;
    let armed = true;
    const apply = () => el.classList.toggle('is-offscreen', !visible || document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio > 0;
        if (entry.intersectionRatio >= 0.35) armed = true;
        else if (armed && entry.boundingClientRect.top < 0) {
          armed = false;
          leaveRef.current?.();
        }
        apply();
      },
      { threshold: [0, 0.35] },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', apply);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', apply);
      el.classList.remove('is-offscreen');
    };
  }, [root]);
}
