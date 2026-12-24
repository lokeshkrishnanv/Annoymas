import { useRef, type KeyboardEvent } from 'react';
import { CABINET_COPY, type MotionPref } from '../copy';

/* Brass lever toggle (role switch): the lever throws up for ON and down for OFF. */
export function LeverSwitch({ label, on, onChange, dim = false }: { label: string; on: boolean; onChange: (on: boolean) => void; dim?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="lever" data-dim={dim || undefined} data-chaos-safe onClick={() => onChange(!on)}>
      <span className="lever__label">{label}</span>
      <span className="lever__body" aria-hidden="true">
        <svg width="56" height="44" viewBox="0 0 56 44" focusable="false">
          <rect x="6" y="9" width="44" height="26" rx="3" fill="#7C5A24" stroke="#2B1B12" strokeWidth="1.6" />
          <rect x="22" y="13" width="12" height="18" rx="2" fill="#3B2618" stroke="#2B1B12" strokeWidth="1.2" />
          <circle cx="12" cy="22" r="2.2" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1" />
          <circle cx="44" cy="22" r="2.2" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1" />
          <g className="lever__throw" style={{ transform: `rotate(${on ? -34 : 34}deg)` }}>
            <path d="M28 22 L28 4.6" stroke="#2B1B12" strokeWidth="5.6" strokeLinecap="round" />
            <path d="M28 22 L28 4.6" stroke="#DDBA72" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="28" cy="4.6" r="4.4" fill={on ? '#B23A30' : '#5A3A28'} stroke="#2B1B12" strokeWidth="1.5" />
          </g>
          <circle cx="28" cy="22" r="4" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.4" />
        </svg>
        <span className="lever__state">{on ? CABINET_COPY.on : CABINET_COPY.off}</span>
      </span>
    </button>
  );
}

/* The enamel 3-position slide switch for Motion: System / Reduced / Full (role radiogroup). */
export function MotionSlide({ value, onChange, labelId }: { value: MotionPref; onChange: (v: MotionPref) => void; labelId: string }) {
  const opts = CABINET_COPY.motions;
  const idx = Math.max(0, opts.findIndex((o) => o.id === value));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const select = (i: number) => {
    const n = Math.max(0, Math.min(opts.length - 1, i));
    onChange(opts[n].id);
    refs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      select(idx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      select(idx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      select(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      select(opts.length - 1);
    }
  };
  return (
    <div className="slide" role="radiogroup" aria-labelledby={labelId} onKeyDown={onKey} style={{ ['--pos' as string]: idx }}>
      <span className="slide__track" aria-hidden="true">
        <span className="slide__knob" />
      </span>
      {opts.map((o, i) => (
        <button
          key={o.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={o.id === value}
          tabIndex={o.id === value ? 0 : -1}
          className="slide__opt"
          data-chaos-safe
          onClick={() => select(i)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
