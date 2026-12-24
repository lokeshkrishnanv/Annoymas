import { SHOP_RULES } from '../../../data/copy/shop';
import { INK, UMBER, WALNUT, SADDLE } from './palette';

/*
 * Fixtures of the Emporium: the red enamel SHOP RULES sign (spec 8.4) and the walnut floorboards.
 */

export function ShopRulesSign({ className }: { className?: string }) {
  return (
    <div className={className ? `emp-rules ${className}` : 'emp-rules'} data-chaos-coverable="" data-proof-slot="6">
      <span className="emp-rules__screw" data-at="tl" aria-hidden="true" />
      <span className="emp-rules__screw" data-at="tr" aria-hidden="true" />
      <span className="emp-rules__screw" data-at="bl" aria-hidden="true" />
      <span className="emp-rules__screw" data-at="br" aria-hidden="true" />
      <p className="emp-rules__title">{SHOP_RULES.title}</p>
      <ol className="emp-rules__list">
        {SHOP_RULES.lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ol>
    </div>
  );
}

/** Walnut floorboards in perspective rows (stretched; strokes stay crisp). */
export function Floorboards({ className }: { className?: string }) {
  const joints = [
    [120, 410, 760],
    [60, 300, 590, 880],
    [210, 500, 820],
    [90, 380, 650, 930],
  ];
  return (
    <svg className={className} viewBox="0 0 1000 96" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect width="1000" height="96" fill={WALNUT} />
      <rect y="0" width="1000" height="10" fill={UMBER} />
      {[10, 30, 54, 80].map((y, i) => (
        <g key={y}>
          <path d={`M0 ${y} H1000`} stroke={INK} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
          {joints[i].map((x) => (
            <path key={x} d={`M${x} ${y} V${[30, 54, 80, 96][i]}`} stroke={INK} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          ))}
          <path
            d={`M0 ${y + 8} C200 ${y + 5} 420 ${y + 11} 640 ${y + 7} S880 ${y + 9} 1000 ${y + 6}`}
            stroke={SADDLE}
            strokeWidth={1}
            fill="none"
            vectorEffect="non-scaling-stroke"
            opacity={0.6}
          />
        </g>
      ))}
      <path d="M0 0.8 H1000" stroke={INK} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
