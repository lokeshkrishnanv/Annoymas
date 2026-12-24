import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Paper } from '../ui';
import { OverlayX, cx } from './kit';

/*
 * Shared frame for every full-screen overlay (owner: overlays-visuals): the takeover shell with the X and the
 * Escape handler (CRITIC #1: every overlay renders a visible X and closes on Escape), the staged timeline hook,
 * the once-only guard, and the printed form sheet used by N02, N07 and N10.
 */

/** Wrap a callback so it runs at most once, however many times it is called. */
export function useOnce(fn: () => void): () => void {
  const done = useRef(false);
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  return useCallback(() => {
    if (done.current) return;
    done.current = true;
    latest.current();
  }, []);
}

/**
 * A finite staged timeline. `times[i]` is the delay (ms from mount) at which stage i + 1 begins.
 * Pass `controlled` to freeze a stage (gallery, tests); then no timer runs. Returns the stage and a manual setter.
 */
export function useStages(controlled: number | undefined, times: readonly number[], onStage?: (s: number) => void): [number, (s: number) => void] {
  const [auto, setAuto] = useState(0);
  const stage = controlled ?? auto;
  const cb = useRef(onStage);
  useEffect(() => {
    cb.current = onStage;
  });
  useEffect(() => {
    if (controlled !== undefined) return;
    const ids = times.map((t, i) => window.setTimeout(() => setAuto((s) => Math.max(s, i + 1)), t));
    return () => ids.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled]);
  useEffect(() => {
    cb.current?.(stage);
  }, [stage]);
  return [stage, setAuto];
}

/** Run `fn` after `ms` while `active` (cleared on change or unmount). */
export function useTimer(active: boolean, ms: number, fn: () => void) {
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => latest.current(), ms);
    return () => window.clearTimeout(id);
  }, [active, ms]);
}

export interface TakeoverProps {
  /** Accessible name of the dialog. */
  label: string;
  /** Visible X and Escape both call this. */
  onClose: () => void;
  /** Ground look: ivory page, night room, walnut door, street wall. */
  ground?: 'ivory' | 'night' | 'walnut' | 'street';
  /** Stacking token. Default the full-screen loader layer. */
  z?: 'full' | 'proclamation';
  /** Skip the built-in X (the Press Room family keeps Cancel instead). */
  noX?: boolean;
  xTone?: 'ink' | 'snow';
  id?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Full-screen modal page: fixed, scrollable on short screens, dock stays above (z 90). */
export function Takeover({ label, onClose, ground = 'ivory', z = 'full', noX, xTone, id, className, style, children }: TakeoverProps) {
  const root = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    root.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <div
      ref={root}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      data-ground={ground}
      className={cx('ov-takeover', z === 'proclamation' && 'ov-takeover--proc', className)}
      style={style}
    >
      {noX ? null : <OverlayX onClick={onClose} variant={ground === 'ivory' ? 'pencil-circle' : 'brass'} tone={xTone ?? (ground === 'ivory' ? 'ink' : 'snow')} className="ov-takeover__x" />}
      {children}
    </div>
  );
}

/** The printed government form (spec 8.11 N02, N07, N10): snow stock, form number, agency, department, rules. */
export function FormSheet({
  formNo,
  agency,
  dept,
  copyNote,
  seed,
  rotate = -0.6,
  children,
  footer,
  className,
}: {
  formNo: string;
  agency: string;
  dept: string;
  copyNote?: string;
  seed: string;
  rotate?: number;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <Paper stock="snow" edge="deckle" seed={seed} rotate={rotate} shadow="lift" className={cx('ov-form', className)}>
      <header className="ov-form__head">
        <span className="ov-form__no">{formNo}</span>
        <span className="ov-form__agency">{agency}</span>
        {copyNote ? <span className="ov-form__copy">{copyNote}</span> : null}
      </header>
      <p className="ov-form__dept">{dept}</p>
      <div className="ov-form__body">{children}</div>
      {footer ? <footer className="ov-form__foot">{footer}</footer> : null}
    </Paper>
  );
}
