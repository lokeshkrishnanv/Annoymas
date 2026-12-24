import { useId, useMemo, type CSSProperties } from 'react';
import { mulberry32, seedOf } from '../../art/geometry';
import { WISHES_COPY, wishSnippet, type WishStatus } from '../../data/copy/wishes';
import { ClothesPeg, TwineLine, sagAt } from '../../art/scenes/letters/LettersArt';
import { Impression } from './bits';

/*
 * The clothesline (spec 8.2): twine between two nails with wooden pegs, envelopes with handwritten
 * snippets (first 60 characters) and status stamps. Seed letters are signed only by in-world
 * characters; the visitor's own wishes join the line. Envelopes swing on hover (spec 9.1 whitelist).
 * Mobile is a single vertical line (CRITIC #34), not a carousel.
 * Envelopes are not Controls: no ControlVariant draws an envelope (see the REPORT requests).
 * Owner: room-wishes-office.
 */

export interface ClotheslineItem {
  id: string;
  text: string;
  /** Signature. Empty for an unsigned visitor wish. */
  from: string;
  status: WishStatus;
  paper: 'snow' | 'kraft';
  /** The visitor's own wish. */
  mine?: boolean;
}

export interface ClotheslineProps {
  items: readonly ClotheslineItem[];
  /** Id of the envelope that has fallen off its peg (entry script +3.0 s, re-pegged by clearing it). */
  fallenId?: string | null;
  /** Envelopes per line on desktop. */
  perLine?: number;
  className?: string;
}

const SAG = 26;
const TOP = 12;

function positions(n: number): number[] {
  if (n <= 1) return [0.5];
  if (n === 2) return [0.3, 0.72];
  return Array.from({ length: n }, (_, i) => 0.17 + (i * 0.66) / (n - 1));
}

export function Clothesline({ items, fallenId, perLine = 3, className }: ClotheslineProps) {
  const labelId = useId();
  const lines = useMemo(() => {
    const out: ClotheslineItem[][] = [];
    for (let i = 0; i < items.length; i += perLine) out.push(items.slice(i, i + perLine));
    return out;
  }, [items, perLine]);

  return (
    <section className={`wl-line${className ? ` ${className}` : ''}`} aria-labelledby={labelId} data-chaos-coverable="">
      <div className="wl-line__label" data-proof-slot="5">
        <span className="wl-line__tack" aria-hidden="true" />
        <h2 id={labelId} className="wl-line__title">
          {WISHES_COPY.clotheslineLabel}
        </h2>
        <p className="wl-line__caption">{WISHES_COPY.clotheslineCaption}</p>
      </div>
      <div className="wl-line__vertical" aria-hidden="true" />
      {lines.map((row, li) => (
        <ul key={li} className="wl-line__row" style={{ '--count': row.length } as CSSProperties}>
          <li className="wl-line__twine" aria-hidden="true">
            <span className="wl-line__nail" data-side="l" />
            <TwineLine top={TOP} sag={SAG} height={TOP + SAG + 12} />
            <span className="wl-line__nail" data-side="r" />
          </li>
          {row.map((item, i) => {
            const f = positions(row.length)[i];
            return <EnvelopeOnLine key={item.id} item={item} f={f} fallen={fallenId === item.id} index={li * perLine + i} />;
          })}
        </ul>
      ))}
    </section>
  );
}

function EnvelopeOnLine({ item, f, fallen, index }: { item: ClotheslineItem; f: number; fallen: boolean; index: number }) {
  const look = useMemo(() => {
    const r = mulberry32(seedOf(item.id));
    return { tilt: (r() * 2 - 1) * 4, stampRot: -8 - r() * 8, peg: r() > 0.5 ? 'kraft' : 'saddle' };
  }, [item.id]);
  const y = sagAt(f, TOP, SAG);
  const signer = item.from || (item.mine ? WISHES_COPY.you : '');
  const stampInk = item.paper === 'kraft' ? 'burgundy' : 'red';
  const words = item.status.split(' ');
  const stampLines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [item.status];
  return (
    <li
      className="wl-env-wrap"
      data-fallen={fallen ? 'true' : undefined}
      data-mine={item.mine ? 'true' : undefined}
      style={{ '--f': f, '--y': `${y}px`, '--tilt': `${look.tilt.toFixed(2)}deg`, '--i': index } as CSSProperties}
    >
      <span className="wl-env-wrap__peg" aria-hidden="true">
        <ClothesPeg size={13} tone={look.peg as 'kraft' | 'saddle'} />
      </span>
      <article className="wl-env" data-paper={item.paper}>
        <span className="wl-env__stamp" aria-hidden="true" />
        <p className="wl-env__text hand">{wishSnippet(item.text)}</p>
        {signer ? <p className="wl-env__from">From {signer}</p> : null}
        <Impression lines={stampLines} ink={stampInk} rotate={look.stampRot} size={12} className="wl-env__status" />
        <span className="sr-only">{`Status: ${item.status.toLowerCase()}.`}</span>
      </article>
    </li>
  );
}
