import { HOME_MOTTO } from '../../../data/copy/home';

/* The Motto (spec 8.1): a forked red ribbon banner, Fell italic snow, hung across the page. */
export function Motto() {
  return (
    <figure className="hm-motto" data-proof-slot="8">
      <svg className="hm-motto__ribbon" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g stroke="#2B1B12" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
          <path d="M0 40 L70 40 L40 80 L70 120 L0 120 Z" fill="#8A2B3B" vectorEffect="non-scaling-stroke" />
          <path d="M1000 40 L930 40 L960 80 L930 120 L1000 120 Z" fill="#8A2B3B" vectorEffect="non-scaling-stroke" />
          <path d="M70 40 L110 56 V136 L70 120 Z" fill="#4A1520" vectorEffect="non-scaling-stroke" />
          <path d="M930 40 L890 56 V136 L930 120 Z" fill="#4A1520" vectorEffect="non-scaling-stroke" />
          <path d="M70 40 C300 20 700 20 930 40 V120 C700 100 300 100 70 120 Z" fill="#B23A30" vectorEffect="non-scaling-stroke" />
        </g>
        <path d="M80 50 C300 32 700 32 920 50" fill="none" stroke="#CF6A57" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d="M80 112 C300 94 700 94 920 112" fill="none" stroke="#7C5A24" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
      </svg>
      <blockquote className="hm-motto__text">{HOME_MOTTO}</blockquote>
    </figure>
  );
}
