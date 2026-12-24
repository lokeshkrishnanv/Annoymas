import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { animate } from 'animejs';
import { seedOf, tornBottomEdge } from '../../art/geometry';
import { useReducedMotionPref } from '../../core/motion';

/*
 * ResultTicket (spec 8.3 Result ticket): the report slip a cabinet prints when a round ends.
 * Special Elite on Fresh Sheet stock, a perforated top edge (torn off the roll), a torn bottom,
 * dotted leaders, a rank title, the verdict as a red rubber stamp and the action buttons.
 * It feeds out of the cabinet's ticket slot in stepped jerks (anime.js, steps(10), 1.1 s).
 * Reduced motion: a 150 ms fade plus 8 px.
 */

export interface ResultTicketProps {
  /** e.g. "THE CHIMNEY DROP · OFFICIAL PRESENT RETRIEVAL REPORT". */
  heading: string;
  /** Label and value rows, printed with dotted leaders. */
  fields: Array<[string, string | number]>;
  /** Rank title by score, e.g. "Gift Goalkeeper". */
  rankTitle?: string;
  /** The verdict, stamped in red (won) or cocoa (lost), e.g. "ACCEPTABLE". Long verdicts wrap. */
  verdict: string;
  /** e.g. "PRIZE: ONE (1) DRAWING OF A PRIZE". */
  prizeLine?: string;
  /** Buttons for the foot of the ticket: [INSERT ANOTHER COOKIE] (safe), [SEND REPORT TO SANTA] (decor). */
  actions: ReactNode;
  /** Stamp colour and the prize sketch: true = red stamp (default), false = cocoa stamp. */
  won?: boolean;
  /** The tiny trophy sketch beside the prize line (default: shown when won). */
  sketch?: boolean;
  /** Serial printed under the heading; defaults to a stable number derived from the heading. */
  serial?: string;
  /** Feed out of the slot on mount (default true). Set false for static display. */
  feed?: boolean;
  /** Called when the feed animation has finished (for the tear sound). */
  onFed?: () => void;
  className?: string;
  style?: CSSProperties;
}

function TrophySketch() {
  return (
    <svg className="arc-ticket__trophy" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <g fill="none" stroke="#2B1B12" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.5 5.2 C9.8 12 11.5 16.4 16.2 17 C20.6 16.3 22.4 12.1 22.6 5.4 Z" />
        <path d="M9.6 7.4 C5.6 7 5 11.8 9.9 12.9 M22.4 7.6 C26.6 7.1 27 11.9 22 12.8" />
        <path d="M16 17.2 V22.4 M11.8 22.6 H20.4 L21.2 26.6 H10.9 Z" />
        <path d="M13.4 8.6 L14.1 11.8" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

export function ResultTicket({
  heading,
  fields,
  rankTitle,
  verdict,
  prizeLine,
  actions,
  won = true,
  sketch,
  serial,
  feed = true,
  onFed,
  className,
  style,
}: ResultTicketProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotionPref();
  const seed = seedOf(heading);
  const edge = useMemo(() => tornBottomEdge(seed, 18, 8), [seed]);
  const number = serial ?? `No. ${String((seed % 900000) + 100000)}`;
  const showSketch = sketch ?? won;
  const longVerdict = verdict.length > 26;
  const onFedRef = useRef(onFed);
  onFedRef.current = onFed;

  useEffect(() => {
    const el = ref.current;
    if (!el || !feed) return;
    if (reduced) {
      const a = animate(el, { opacity: [0, 1], y: [8, 0], duration: 150, ease: 'linear', onComplete: () => onFedRef.current?.() });
      return () => {
        a.cancel();
        el.style.opacity = '';
        el.style.transform = '';
      };
    }
    const a = animate(el, { y: ['-100%', '0%'], duration: 1100, ease: 'steps(10)', onComplete: () => onFedRef.current?.() });
    return () => {
      a.cancel();
      el.style.transform = '';
    };
  }, [feed, reduced]);

  return (
    <article ref={ref} className={`arc-ticket${className ? ` ${className}` : ''}`} data-won={won ? '' : undefined} aria-label={heading} style={style}>
      <span className="arc-ticket__shadow" style={{ clipPath: edge }} aria-hidden="true" />
      <div className="arc-ticket__paper" style={{ clipPath: edge }}>
        <span className="arc-ticket__perf" aria-hidden="true" />
        <header className="arc-ticket__head">
          <p className="arc-ticket__heading">{heading}</p>
          <p className="arc-ticket__serial">{number} · TICKET OF RECORD</p>
        </header>
        <dl className="arc-ticket__fields">
          {fields.map(([k, v]) => (
            <div className="arc-ticket__row" key={k}>
              <dt>{k}</dt>
              <span className="arc-ticket__leader" aria-hidden="true" />
              <dd className="tabular">{typeof v === 'number' ? v.toLocaleString('en-GB') : v}</dd>
            </div>
          ))}
        </dl>
        {rankTitle ? (
          <p className="arc-ticket__rank">
            <span className="arc-ticket__rank-label">TITLE AWARDED</span>
            <strong className="arc-ticket__rank-title">{rankTitle}</strong>
          </p>
        ) : null}
        <div className="arc-ticket__verdict">
          <span className="arc-ticket__stamp" data-long={longVerdict ? '' : undefined}>
            {verdict}
          </span>
        </div>
        {prizeLine ? (
          <p className="arc-ticket__prize">
            {showSketch ? <TrophySketch /> : null}
            <span>{prizeLine}</span>
          </p>
        ) : null}
        <div className="arc-ticket__actions">{actions}</div>
      </div>
    </article>
  );
}
