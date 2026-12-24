import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotionPref } from '../core/motion';
import { CloseX } from '../ui/CloseX';
import { cx } from '../ui/cx';

/*
 * Tinsel's speech balloon (spec 7.8): an irregular hand-drawn paper balloon with a name label, a word by
 * word reveal (60 ms a word, instant in reduced motion), its own 44 px X, a jagged shout outline from rage
 * level IV and a lightning tail from the telephone at VI. A rate-limited polite mirror serves screen readers.
 */

export interface SpeechBalloonProps {
  line: string;
  /** Changes with every new line so the reveal restarts. */
  bubbleId: number;
  rageLevel: number;
  telephone?: boolean;
  /** Name on the label. Default "Tinsel, Q.A.". */
  name?: string;
  compact?: boolean;
  onClose: () => void;
  className?: string;
}

const SHOUT =
  'polygon(0% 8%, 6% 0%, 14% 6%, 24% 0%, 34% 5%, 46% 0%, 56% 6%, 68% 0%, 78% 5%, 88% 0%, 94% 7%, 100% 4%, 98% 22%, 100% 38%, 97% 54%, 100% 70%, 98% 86%, 100% 100%, 90% 95%, 80% 100%, 68% 95%, 56% 100%, 44% 95%, 32% 100%, 20% 95%, 10% 100%, 4% 94%, 0% 100%, 3% 80%, 0% 64%, 3% 48%, 0% 32%, 3% 18%)';

type R = { left: number; top: number; right: number; bottom: number };
const hit = (a: R, b: R, pad = 6) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;

/** Rects the balloon must never cover: marked avoids, troll buttons, controls in the main view, the game window and the dock. */
function avoidRects(self: HTMLElement): R[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const sel = '[data-elf-avoid], [data-troll-key], [data-dock], [data-chaos-game], .arc-play[data-active] [class*="-window"], main button, main a[href], main [role="button"]';
  const out: R[] = [];
  document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
    if (self.contains(el) || el.closest('.np-elf') || el.closest('[data-popup]')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
    if (r.width > vw * 0.9 && r.height > vh * 0.6 && !el.matches('[data-chaos-game]')) return; // a whole page wrapper, not a control
    out.push(r);
  });
  return out;
}

export function SpeechBalloon({ line, bubbleId, rageLevel, telephone, name = 'Tinsel, Q.A.', compact, onClose, className }: SpeechBalloonProps) {
  const reduced = useReducedMotionPref();
  const words = useMemo(() => line.split(/\s+/).filter(Boolean), [line]);
  const [mirror, setMirror] = useState('');

  // Rate-limited polite mirror: at most one announcement every 1.5 s.
  useEffect(() => {
    const id = window.setTimeout(() => setMirror(line), 1500);
    return () => window.clearTimeout(id);
  }, [line, bubbleId]);

  const ref = useRef<HTMLDivElement>(null);

  // Never cover controls, the play area or the dock: try the natural spot, then narrower, then free spots on the screen.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = () => {
      const st = el.style;
      st.position = ''; st.top = ''; st.left = ''; st.right = ''; st.bottom = ''; st.maxWidth = ''; st.margin = ''; el.classList.remove('is-clear', 'is-slim', 'is-line');
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw >= 1024) return; // desktop never collides
      const avoid = avoidRects(el);
      if (!avoid.length) return;
      const ok = () => { const b = el.getBoundingClientRect(); return !avoid.some((a) => hit(b, a)); };
      if (ok()) return;
      el.classList.add('is-slim'); st.maxWidth = 'calc(100vw - 120px)';
      if (ok()) return;
      // Fixed placements: scan top positions, right edge near the perch, widths from wide to slim.
      const dock = document.querySelector('[data-dock]')?.getBoundingClientRect();
      const floor = (dock ? dock.top : vh) - 8;
      el.classList.add('is-clear');
      st.position = 'fixed'; st.margin = '0'; st.bottom = 'auto';
      for (const mode of ['', 'is-line']) {
        el.classList.toggle('is-line', mode === 'is-line');
        for (const w of mode ? [Math.min(240, vw - 100)] : [Math.min(260, vw - 24), 200, 150]) {
          st.maxWidth = `${w}px`;
          const h = el.offsetHeight;
          for (const side of ['right', 'left']) {
            if (side === 'right') { st.right = '8px'; st.left = 'auto'; } else { st.left = '8px'; st.right = 'auto'; }
            for (let t = floor - h; t >= 56; t -= 8) {
              st.top = `${t}px`;
              if (ok()) return;
            }
          }
        }
      }
      // Nothing is free: a single short line just above the dock, left of the perch.
      el.classList.add('is-line'); st.maxWidth = `${Math.min(240, vw - 100)}px`; st.right = 'auto'; st.left = '8px';
      st.top = `${floor - el.offsetHeight}px`;
    };
    place();
    const again = () => window.requestAnimationFrame(place);
    window.addEventListener('resize', again);
    const id = window.setInterval(place, 1200);
    return () => { window.removeEventListener('resize', again); window.clearInterval(id); };
  }, [line, bubbleId, compact]);

  const shout = rageLevel >= 4;
  const zig = rageLevel >= 5 && telephone;

  return (
    <div
      ref={ref}
      className={cx('np-balloon', shout && 'is-shout', compact && 'is-compact', className)}
      data-rage={rageLevel}
      data-elf-balloon=""
      role="group"
      aria-label="Tinsel says"
    >
      <div className="np-balloon__paper" style={shout ? ({ clipPath: SHOUT, '--np-shout': SHOUT } as CSSProperties) : undefined}>
        <div className="np-balloon__inner">
        <span className="np-balloon__name">{name}</span>
        <p className="np-balloon__text hand" key={bubbleId} aria-hidden="true">
          {words.map((w, i) => (
            <span
              key={i}
              className="np-balloon__word"
              style={reduced ? undefined : { animationDelay: `${i * 60}ms` }}
            >
              {w}{' '}
            </span>
          ))}
        </p>
        </div>
      </div>
      <CloseX variant="drawn" className="np-balloon__x" onClick={onClose} data-chaos-safe="" />
      <svg className={cx('np-balloon__tail', zig && 'is-zig')} viewBox="0 0 24 20" width="24" height="20" aria-hidden="true">
        {zig ? (
          <path d="M2 0 L8 8 L5 9 L14 20 L12 11 L16 11 L11 0 Z" fill="#FBF6EA" stroke="#2B1B12" strokeWidth="2" strokeLinejoin="round" />
        ) : (
          <path d="M2 0 C4 10 12 16 22 20 C14 12 14 6 16 0 Z" fill="#FBF6EA" stroke="#2B1B12" strokeWidth="2" strokeLinejoin="round" />
        )}
        <path d={zig ? 'M3 0 L10 0' : 'M3 0 L15 0'} stroke="#FBF6EA" strokeWidth="3" />
      </svg>
      <span className="np-sr" role="status" aria-live="polite">
        {mirror}
      </span>
    </div>
  );
}
