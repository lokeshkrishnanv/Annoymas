import { useRef, type KeyboardEvent } from 'react';
import { CABINET_COPY, type ChaosLevel } from '../copy';

/*
 * The 88 px brass rotary knob engraved MILD / MEDIUM / MAXIMUM (spec 7.13): role radiogroup with a roving
 * tab stop; arrow keys move and select, Home and End jump. The knob points at the selected position and
 * snaps there like brass (short ease with a small overshoot). Clicking the knob turns it one notch.
 */

const ANGLE: Record<ChaosLevel, number> = { mild: -52, medium: 0, maximum: 52 };

export function ChaosKnob({ value, onChange, labelId }: { value: ChaosLevel; onChange: (v: ChaosLevel) => void; labelId: string }) {
  const levels = CABINET_COPY.levels;
  const idx = Math.max(0, levels.findIndex((l) => l.id === value));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const select = (i: number) => {
    const n = (i + levels.length) % levels.length;
    onChange(levels[n].id);
    refs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      select(Math.min(levels.length - 1, idx + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      select(Math.max(0, idx - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      select(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      select(levels.length - 1);
    }
  };
  const knurl = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <div className="knob">
      <div className="knob__dial" role="radiogroup" aria-labelledby={labelId} onKeyDown={onKey}>
        {levels.map((l, i) => (
          <button
            key={l.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={l.id === value}
            tabIndex={l.id === value ? 0 : -1}
            className={`knob__pos knob__pos--${l.id}`}
            data-chaos-safe
            onClick={() => select(i)}
          >
            <span className="knob__tick" aria-hidden="true" />
            <span className="knob__word">{l.label}</span>
          </button>
        ))}
        <span
          className="knob__cap"
          data-chaos-safe
          aria-hidden="true"
          onClick={() => select(idx === levels.length - 1 ? 0 : idx + 1)}
        >
          <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true" focusable="false">
            <circle cx="44" cy="46.5" r="40" fill="#2B1B12" />
            <g className="knob__turn" style={{ transform: `rotate(${ANGLE[value]}deg)` }}>
              <circle cx="44" cy="44" r="40" fill="#B98A3E" />
              {knurl.map((a) => (
                <path key={a} d="M44 4.6 V10" stroke="#7C5A24" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${a} 44 44)`} />
              ))}
              <circle cx="44" cy="44" r="40" fill="none" stroke="#2B1B12" strokeWidth="2" />
              <circle cx="44" cy="44" r="29" fill="#B98A3E" stroke="#2B1B12" strokeWidth="1.6" />
              <path d="M24 34 A 22 22 0 0 1 50 22.4" fill="none" stroke="#DDBA72" strokeWidth="3" strokeLinecap="round" />
              <path d="M64 54 A 22 22 0 0 1 38 65.6" fill="none" stroke="#7C5A24" strokeWidth="3" strokeLinecap="round" />
              <path d="M44 17.6 V36" stroke="#2B1B12" strokeWidth="4.4" strokeLinecap="round" />
              <path d="M44 17.6 V36" stroke="#B23A30" strokeWidth="2" strokeLinecap="round" />
              <circle cx="44" cy="44" r="5" fill="#7C5A24" stroke="#2B1B12" strokeWidth="1.4" />
            </g>
          </svg>
        </span>
      </div>
    </div>
  );
}
