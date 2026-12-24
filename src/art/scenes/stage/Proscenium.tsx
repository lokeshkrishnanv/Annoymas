import { HOME_TITLE_BOARD } from '../../../data/copy/home';
import { Valance } from './Curtains';

/*
 * The gold proscenium (spec 8.1, 4.5): gold leaf frame with two arch mouldings (Brass Shadow inside,
 * Brass Highlight outside), fluted pilasters, spandrel rosettes and the burgundy title board
 * "THE NORTH POLE PRESS PRESENTS" in a gold frame. The arch itself is the opening's border radius,
 * so the frame never distorts with the viewport.
 */

function Rosette({ className }: { className?: string }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg className={className} viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">
      <g stroke="#2B1B12" strokeWidth="1.6" strokeLinejoin="round">
        {petals.map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0 -6 C5 -10 5 -18 0 -21 C-5 -18 -5 -10 0 -6 Z" fill="#B98A3E" />
        ))}
        <circle r="7.5" fill="#B98A3E" />
        <path d="M-5.6 -3.4 A 6.5 6.5 0 0 1 3.4 -5.6" fill="none" stroke="#DDBA72" strokeWidth="2" strokeLinecap="round" />
        <circle r="2.6" fill="#7C5A24" stroke="none" />
      </g>
    </svg>
  );
}

function Pilaster({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" style={{ vectorEffect: 'non-scaling-stroke' }}>
        <rect x="4" y="0" width="36" height="400" fill="#B98A3E" stroke="#2B1B12" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {[13, 22, 31].map((x) => (
          <g key={x}>
            <path d={`M${x} 14 V386`} stroke="#7C5A24" strokeWidth="3.4" vectorEffect="non-scaling-stroke" />
            <path d={`M${x - 2.6} 14 V386`} stroke="#DDBA72" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Desktop frame decorations; sits on the gold stage frame, around the aperture. */
export function ProsceniumFrame() {
  return (
    <div className="hm-prosc" aria-hidden="true">
      <span className="hm-prosc__moulding hm-prosc__moulding--in" />
      <span className="hm-prosc__moulding hm-prosc__moulding--out" />
      <Rosette className="hm-prosc__rosette hm-prosc__rosette--l" />
      <Rosette className="hm-prosc__rosette hm-prosc__rosette--r" />
      <span className="hm-prosc__pilaster hm-prosc__pilaster--l">
        <span className="hm-prosc__capital" />
        <Pilaster className="hm-prosc__shaft" />
        <span className="hm-prosc__base" />
      </span>
      <span className="hm-prosc__pilaster hm-prosc__pilaster--r">
        <span className="hm-prosc__capital" />
        <Pilaster className="hm-prosc__shaft" />
        <span className="hm-prosc__base" />
      </span>
    </div>
  );
}

/** The burgundy title board on the arch crown (desktop) or on the mobile valance strip. */
export function TitleBoard({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`hm-board${compact ? ' hm-board--compact' : ''}`} data-proof-slot="2">
      <span className="hm-board__screw hm-board__screw--l" aria-hidden="true" />
      <span className="hm-board__text">{HOME_TITLE_BOARD}</span>
      <span className="hm-board__screw hm-board__screw--r" aria-hidden="true" />
    </div>
  );
}

/** Mobile: a 64 px valance strip replaces the proscenium (spec 8.1 mobile). */
export function ValanceStrip() {
  return (
    <div className="hm-vstrip">
      <span className="hm-vstrip__band" aria-hidden="true" />
      <Valance swags={7} className="hm-vstrip__swags" />
      <TitleBoard compact />
    </div>
  );
}
