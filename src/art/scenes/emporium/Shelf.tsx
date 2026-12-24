import { FOREST, INK, PINE, SPRUCE } from './palette';

/*
 * A crooked forest-painted shelf (spec 8.4): the plank is stretched to any length (preserveAspectRatio none,
 * non-scaling strokes), with a lit top edge, a pine shadow band, worn paint chips and a flat wall shadow.
 * Brackets are separate fixed-aspect corbels so they never distort.
 */

export function ShelfPlank({ className, seed = 1 }: { className?: string; seed?: number }) {
  const chips = [0.07, 0.23, 0.41, 0.58, 0.77, 0.9].map((f, i) => ({ x: ((f + seed * 0.013 * (i % 3)) % 1) * 1000, w: 6 + ((i * 7 + seed) % 9) }));
  return (
    <svg className={className} viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect x="0" y="48" width="1000" height="12" fill={INK} opacity={0.1} />
      <rect x="0" y="0" width="1000" height="11" fill={SPRUCE} />
      <rect x="0" y="11" width="1000" height="37" fill={FOREST} />
      <rect x="0" y="39" width="1000" height="9" fill={PINE} />
      {chips.map((c, i) => (
        <rect key={i} x={c.x} y={i % 2 ? 16 : 30} width={c.w} height="2.4" fill={SPRUCE} opacity={0.55} />
      ))}
      <path d="M0 11 H1000" stroke={INK} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      <rect x="0.5" y="0.5" width="999" height="47.5" fill="none" stroke={INK} strokeWidth={2.2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ShelfBracket({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 44 64" aria-hidden="true" focusable="false" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <g transform="translate(1.3 1)">
        <path d="M4 0 H40 V9 C40 31 27 48 9 61 C15 42 18 26 4 19 Z" fill={FOREST} />
        <path d="M33 9 C33 30 24 44 11 56 C25 47 40 31 40 9 Z" fill={PINE} />
      </g>
      <path d="M4 0 H40 V9 C40 31 27 48 9 61 C15 42 18 26 4 19 Z" fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx="12" cy="9" r="2.2" fill="none" stroke={INK} strokeWidth={1.4} />
    </svg>
  );
}
