import { memo } from 'react';
import { mulberry32, seedOf } from '../../geometry';

/*
 * Colophon art: the printer's device (the props library has no PrintersDevice yet, so it is drawn here)
 * and the hand-counted tally marks. Flat cocoa ink on ivory, hard edges, no gradients.
 */

const INK = '#2B1B12';
const RED = '#B23A30';

/** A 120 px printer's mark: a ringed device with a small press, a pine on an acorn base and a motto ribbon. */
export const PrintersDevice = memo(function PrintersDevice({ size = 120, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="The printer's device of the North Pole Press" focusable="false">
      <circle cx="60" cy="58" r="52" fill="none" stroke={INK} strokeWidth="2.6" />
      <circle cx="60" cy="58" r="47" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="1.5 4" strokeLinecap="round" />
      <path d="M60 14 L74 36 H66 L80 58 H70 L86 80 H34 L50 58 H40 L54 36 H46 Z" fill={INK} />
      <rect x="55" y="80" width="10" height="9" fill={INK} />
      <path d="M36 96 H84 M42 90 H78" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M44 102 Q60 110 76 102" fill="none" stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M31 50 l6 -3 M89 50 l-6 -3 M30 66 l7 1 M90 66 l-7 1" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M60 8 l1.8 4 4.2 .4 -3.2 2.8 1 4.2 -3.8 -2.3 -3.8 2.3 1 -4.2 -3.2 -2.8 4.2 -.4 Z" fill={RED} />
      <rect x="18" y="110" width="84" height="8" fill="none" stroke={INK} strokeWidth="1.6" />
      <path d="M18 114 h84" stroke={INK} strokeWidth="1" strokeDasharray="2 3" />
    </svg>
  );
});

/**
 * Hand-counted tally marks: groups of four strokes crossed by a diagonal, each slightly off.
 * `struck` draws the last `struck` strokes in red pencil (Tinsel's padding) when `padded`.
 */
export const TallyMarks = memo(function TallyMarks({
  count,
  seed,
  ghostFrom,
  className,
}: {
  count: number;
  seed: string;
  /** Strokes at or after this index are drawn as Tinsel's pencil additions (red). */
  ghostFrom?: number;
  className?: string;
}) {
  const r = mulberry32(seedOf(`tally:${seed}`));
  const groups = Math.ceil(count / 5);
  const GW = 34;
  const H = 30;
  const W = Math.max(GW, groups * GW);
  const marks: React.ReactNode[] = [];
  let n = 0;
  for (let g = 0; g < groups; g++) {
    const x0 = g * GW + 3;
    const inGroup = Math.min(5, count - g * 5);
    const strokes = Math.min(4, inGroup);
    for (let s = 0; s < strokes; s++) {
      const x = x0 + s * 6.4 + (r() - 0.5) * 1.6;
      const lean = (r() - 0.5) * 2.4;
      const red = ghostFrom !== undefined && n >= ghostFrom;
      marks.push(
        <path key={`${g}-${s}`} d={`M${(x + lean).toFixed(1)} ${(3 + r() * 2).toFixed(1)} L${(x - lean).toFixed(1)} ${(H - 3 - r() * 2).toFixed(1)}`} stroke={red ? RED : INK} strokeWidth={red ? 1.9 : 2.3} strokeLinecap="round" fill="none" />,
      );
      n++;
    }
    if (inGroup === 5) {
      const red = ghostFrom !== undefined && n >= ghostFrom;
      marks.push(
        <path key={`${g}-d`} d={`M${(x0 - 2).toFixed(1)} ${(H - 5 + (r() - 0.5) * 3).toFixed(1)} L${(x0 + 27).toFixed(1)} ${(5 + (r() - 0.5) * 3).toFixed(1)}`} stroke={red ? RED : INK} strokeWidth={red ? 1.9 : 2.3} strokeLinecap="round" fill="none" />,
      );
      n++;
    }
  }
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      {marks}
    </svg>
  );
});

/** A small printer's fleuron for section ends. */
export function Fleuron({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 14" width="80" height="14" aria-hidden="true" focusable="false">
      <path d="M2 7 H30 M50 7 H78" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M40 1 L44 7 L40 13 L36 7 Z" fill={INK} />
      <circle cx="32" cy="7" r="1.6" fill={INK} />
      <circle cx="48" cy="7" r="1.6" fill={INK} />
    </svg>
  );
}
