import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../../art/Icon';
import { useReducedMotionPref } from '../../core/motion';
import { stopwatchText, type InlineLoaderView } from './loader';

/*
 * Small printed and handwritten pieces shared by the Letters Office and Santa's Office.
 * Owner: room-wishes-office.
 */

/* ------------------------------------------------------------------ rubber-stamp impression */

export interface ImpressionProps {
  /** One or two lines of stamp words (Ultra, uppercase). */
  lines: readonly string[];
  /** red on light paper; burgundy on kraft, aged and buff (CRITIC #17); spruce for OK. */
  ink?: 'red' | 'burgundy' | 'spruce';
  /** Degrees; stamps land between -8 and -16 (spec 4.4). */
  rotate?: number;
  /** Font size in px for the stamp words. */
  size?: number;
  /** Plays the slam (scale 1.6 to 1 with a one-frame squash) when it mounts. */
  slam?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * A rubber-stamp impression on the shared .stamp-ink material (spec 4.4): double border, multiply ink.
 * Below 24 px the ink-starved mask goes on the border only, so small words stay legible (CRITIC #22).
 */
export function Impression({ lines, ink = 'red', rotate = -10, size = 16, slam, className, style }: ImpressionProps) {
  return (
    <span
      className={`stamp-ink stamp-ink-sm wo-impression${slam ? ' wo-impression--slam' : ''}${className ? ` ${className}` : ''}`}
      data-ink={ink}
      data-small={size < 24 ? 'true' : undefined}
      style={{ '--stamp-rot': `${rotate}deg`, fontSize: size, ...style } as CSSProperties}
      aria-hidden="true"
    >
      {lines.map((l, i) => (
        <span key={i} className="wo-impression__line">
          {l}
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ red-pencil note */

export interface PencilNoteProps {
  children: ReactNode;
  /** light: Postbox Red on light paper. dark: Pencil #E07A68 on dark grounds. burgundy: on aged, buff or kraft. */
  tone?: 'light' | 'dark' | 'burgundy';
  rotate?: number;
  /** Writes itself on with a steps(8) clip-path wipe (spec 9.3); instant in reduced motion. */
  write?: boolean;
  size?: number;
  className?: string;
  style?: CSSProperties;
  id?: string;
  role?: 'status' | 'alert';
}

/** Tinsel's handwriting in red pencil, Shantell 700 (spec 3.5). */
export function PencilNote({ children, tone = 'light', rotate = -3, write = true, size = 20, className, style, id, role }: PencilNoteProps) {
  return (
    <span
      id={id}
      role={role}
      className={`hand wo-pencil${write ? ' wo-pencil--write' : ''}${className ? ` ${className}` : ''}`}
      data-tone={tone}
      style={{ '--pencil-rot': `${rotate}deg`, '--pencil-size': `${Math.max(16, size)}px`, ...style } as CSSProperties}
    >
      {children}
    </span>
  );
}

/** A hand-drawn red-pencil arrow (decorative). */
export function PencilArrow({ d, width, height, className, tone = 'light' }: { d: string; width: number; height: number; className?: string; tone?: 'light' | 'dark' | 'burgundy' }) {
  const colour = tone === 'dark' ? '#E07A68' : tone === 'burgundy' ? '#6B1E2B' : '#B23A30';
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className} aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ stopwatch chip */

/** Kraft chip "TIME AT 99%: 07.3 S" (spec 7.10). Counts in 0.1 s steps from the view. */
export function StopwatchChip({ ms, format }: { ms: number; format: (s: string) => string }) {
  return (
    <span className="wo-stopwatch tabular" aria-hidden="true">
      <Icon name="stopwatch" size={18} />
      <span>{format(stopwatchText(ms))}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ press strip (inline loaders) */

export interface InkStripProps {
  view: InlineLoaderView;
  /** Printed in snow inside the cocoa ink. */
  label: string;
  className?: string;
}

/**
 * The inline press strip: cocoa ink fills an aged strip, a red jam tab shows during the hang and the
 * percent is printed in Ultra red. During the hang the display shows exactly 99% (spec 7.10).
 */
export function InkStrip({ view, label, className }: InkStripProps) {
  const pct = view.phase === 'hang' ? 99 : Math.max(0, Math.min(100, Math.round(view.value)));
  return (
    <div className={`wo-inkstrip${className ? ` ${className}` : ''}`} data-phase={view.phase} data-twitch={view.twitch ? 'true' : undefined}>
      <div className="wo-inkstrip__track" aria-hidden="true">
        <div className="wo-inkstrip__ink" style={{ transform: `scaleX(${pct / 100})` }} />
        <span className="wo-inkstrip__label" style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}>
          {label}
        </span>
        {view.phase === 'hang' ? <span className="wo-inkstrip__jam" /> : null}
      </div>
      <span className="wo-inkstrip__pct tabular" aria-hidden="true">
        {pct}%
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ typed line */

/** Types a line in steps(1) per character (28 ms), instantly in reduced motion (spec 9.3). */
export function TypedLine({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotionPref();
  const [n, setN] = useState(text.length);
  const prev = useRef(text);
  useEffect(() => {
    if (prev.current === text) return;
    prev.current = text;
    if (reduced) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
  }, [text, reduced]);
  return (
    <span className={className}>
      <span>{text.slice(0, n)}</span>
      <span aria-hidden="true" style={{ visibility: 'hidden' }}>
        {text.slice(n)}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ hold-to-act */

/**
 * Press-and-hold driver for pointer, Space and Enter (spec 8.2 WS4, 7.13 Burn the Records).
 * Writes progress 0..1 to the CSS custom property --hold on the element (no re-render per frame).
 */
export function useHold(opts: { ms: number; disabled?: boolean; onComplete: () => void; onRelease?: (progress: number) => void }) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const state = useRef({ raf: 0, start: 0, active: false, key: '' as string });
  const cb = useRef(opts);
  cb.current = opts;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = state.current;
    const set = (p: number) => el.style.setProperty('--hold', p.toFixed(3));
    const stop = (fired: boolean) => {
      if (!st.active) return;
      st.active = false;
      cancelAnimationFrame(st.raf);
      const p = Math.min(1, (performance.now() - st.start) / cb.current.ms);
      el.dataset.holding = 'false';
      set(0);
      if (!fired) cb.current.onRelease?.(p);
    };
    const tick = () => {
      if (!st.active) return;
      const p = Math.min(1, (performance.now() - st.start) / cb.current.ms);
      set(p);
      if (p >= 1) {
        stop(true);
        cb.current.onComplete();
        return;
      }
      st.raf = requestAnimationFrame(tick);
    };
    const begin = () => {
      if (st.active || cb.current.disabled) return;
      st.active = true;
      st.start = performance.now();
      el.dataset.holding = 'true';
      st.raf = requestAnimationFrame(tick);
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      el.setPointerCapture?.(e.pointerId);
      begin();
    };
    const up = () => stop(false);
    const keydown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (e.repeat && st.active) return;
      st.key = e.key;
      begin();
    };
    const keyup = (e: KeyboardEvent) => {
      if (e.key !== st.key) return;
      e.preventDefault();
      stop(false);
    };
    const blockClick = (e: MouseEvent) => e.preventDefault();
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('keydown', keydown);
    el.addEventListener('keyup', keyup);
    el.addEventListener('blur', up);
    el.addEventListener('click', blockClick);
    el.addEventListener('contextmenu', blockClick);
    return () => {
      stop(true);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('lostpointercapture', up);
      el.removeEventListener('keydown', keydown);
      el.removeEventListener('keyup', keyup);
      el.removeEventListener('blur', up);
      el.removeEventListener('click', blockClick);
      el.removeEventListener('contextmenu', blockClick);
    };
  }, []);

  return ref;
}
