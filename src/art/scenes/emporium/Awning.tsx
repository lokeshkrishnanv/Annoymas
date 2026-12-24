import { useSvgId } from '../../svgId';
import { AGED, BURGUNDY, GOLD, GOLD_HI, GOLD_LO, INK, SNOW, VELVET_LO, WALNUT } from './palette';

/*
 * The Emporium awning (spec 8.4 header): a full-width burgundy and snow striped canvas on a walnut rail,
 * ending in a scalloped valance (9 scallops, 40 px deep on desktop). Drawn in a stretchable viewBox
 * (preserveAspectRatio none) so it always spans the shop front; strokes stay 2 px via non-scaling-stroke.
 * Depth comes from flat shadow bands only.
 */
export function Awning({ scallops = 9, className }: { scallops?: number; className?: string }) {
  const clip = useSvgId('awn');
  const W = scallops * 100;
  const sw = 50;
  const stripes = Array.from({ length: scallops * 2 }, (_, i) => i);
  let edge = `M0 0 H${W} V86`;
  for (let i = scallops - 1; i >= 0; i--) edge += ` A50 40 0 0 1 ${i * 100} 86`;
  edge += ' Z';
  let valance = `M0 86 H${W}`;
  for (let i = scallops - 1; i >= 0; i--) valance += ` A50 40 0 0 1 ${i * 100} 86`;
  let stitch = '';
  for (let i = 0; i < scallops; i++) stitch += `M${i * 100 + 93} 89 A43 31 0 0 1 ${i * 100 + 7} 89 `;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} 128`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', width: '100%' }}
    >
      <defs>
        <clipPath id={clip}>
          <path d={edge} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {stripes.map((i) => (
          <rect key={i} x={i * sw} y="16" width={sw} height="112" fill={i % 2 === 0 ? BURGUNDY : SNOW} />
        ))}
        {/* the canvas tucks under the rail: a flat shadow band */}
        {stripes.map((i) => (
          <rect key={`s${i}`} x={i * sw} y="16" width={sw} height="14" fill={i % 2 === 0 ? VELVET_LO : AGED} />
        ))}
        {/* the valance hangs a touch in front of the canvas: shadow just above the seam */}
        {stripes.map((i) => (
          <rect key={`v${i}`} x={i * sw} y="78" width={sw} height="8" fill={i % 2 === 0 ? VELVET_LO : AGED} opacity={0.7} />
        ))}
      </g>
      <path d={edge} fill="none" stroke={INK} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <path d={valance} fill="none" stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <path
        d={stitch}
        fill="none"
        stroke={SNOW}
        strokeWidth={1.2}
        strokeDasharray="3 5"
        vectorEffect="non-scaling-stroke"
        opacity={0.5}
      />
      <rect x="0" y="0" width={W} height="16" fill={WALNUT} />
      <rect x="0" y="0" width={W} height="4" fill={GOLD_LO} opacity={0.6} />
      <path d={`M0 16 H${W}`} stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <rect x="0" y="2" width="10" height="12" fill={GOLD} />
      <rect x={W - 10} y="2" width="10" height="12" fill={GOLD} />
      <rect x="0" y="3" width="4" height="4" fill={GOLD_HI} />
    </svg>
  );
}
