import { useEffect, useRef, useState } from 'react';
import { GAZETTE_COPY } from '../../../data/copy/home';

/*
 * The Gazette countdown advert (spec 8.1): split-flap cards (cocoa cards, snow Franklin 700 tabular
 * digits, centre hinge line) counting down to 25 December in the visitor's local time. On Christmas Day
 * it reads IT IS CHRISTMAS. STOP READING THE NEWSPAPER. After the 25th it counts to next year (critic 33).
 * Troll modes (the engine decides when): add-day adds a day for 1.8 s, count-up runs the seconds the
 * wrong way for 2 s. Each flap that changes drops on twos (reduced motion: no flap).
 */

export type CountdownMode = 'live' | 'add-day' | 'count-up';

export interface CountdownProps {
  mode?: CountdownMode;
  now?: () => Date;
  reduced?: boolean;
  onHover?: () => void;
}

export interface Remaining {
  christmas: boolean;
  days: number;
  hours: number;
  mins: number;
  secs: number;
}

/** Time left until the next 25 December 00:00 local time. */
export function untilChristmas(now: Date): Remaining {
  const y = now.getFullYear();
  if (now.getMonth() === 11 && now.getDate() === 25) return { christmas: true, days: 0, hours: 0, mins: 0, secs: 0 };
  let target = new Date(y, 11, 25, 0, 0, 0, 0);
  if (now.getTime() >= target.getTime()) target = new Date(y + 1, 11, 25, 0, 0, 0, 0);
  const total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  return {
    christmas: false,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    mins: Math.floor((total % 3600) / 60),
    secs: total % 60,
  };
}

function Flap({ ch, reduced }: { ch: string; reduced: boolean }) {
  return (
    <span className="hm-flap">
      <span key={reduced ? 'r' : ch} className={`hm-flap__card${reduced ? '' : ' is-new'}`}>
        <span className="hm-flap__digit">{ch}</span>
      </span>
      <span className="hm-flap__hinge" aria-hidden="true" />
    </span>
  );
}

function Group({ value, unit, reduced, pad = 2 }: { value: number; unit: string; reduced: boolean; pad?: number }) {
  const s = String(value).padStart(pad, '0');
  return (
    <span className="hm-cd__group">
      <span className="hm-cd__cards">
        {s.split('').map((c, i) => (
          <Flap key={i} ch={c} reduced={reduced} />
        ))}
      </span>
      <span className="hm-cd__unit">{unit}</span>
    </span>
  );
}

export function Countdown({ mode = 'live', now, reduced = false, onHover }: CountdownProps) {
  const clock = useRef(now ?? (() => new Date()));
  clock.current = now ?? (() => new Date());
  const [tick, setTick] = useState(() => clock.current().getTime());
  const modeStart = useRef(0);
  useEffect(() => {
    modeStart.current = Date.now();
  }, [mode]);

  useEffect(() => {
    let t = 0;
    const step = () => {
      setTick(clock.current().getTime());
      t = window.setTimeout(step, 1000 - (Date.now() % 1000) + 5);
    };
    t = window.setTimeout(step, 1000 - (Date.now() % 1000) + 5);
    return () => window.clearTimeout(t);
  }, []);

  const base = untilChristmas(new Date(tick));
  const C = GAZETTE_COPY.countdown;

  if (base.christmas) {
    return (
      <div className="hm-cd hm-cd--christmas" role="timer" aria-live="off">
        <span className="hm-cd__kicker">{C.advertKicker}</span>
        <p className="hm-cd__xmas">{C.christmas}</p>
      </div>
    );
  }

  let { days, hours, mins, secs } = base;
  if (mode === 'add-day') days += 1;
  if (mode === 'count-up') {
    // the seconds run the wrong way: two extra per real second since the mode began
    const extra = Math.max(0, Math.round((tick - modeStart.current) / 1000)) * 2 + 1;
    let total = days * 86400 + hours * 3600 + mins * 60 + secs + extra;
    days = Math.floor(total / 86400);
    total %= 86400;
    hours = Math.floor(total / 3600);
    total %= 3600;
    mins = Math.floor(total / 60);
    secs = total % 60;
  }
  const spoken = `${days} days, ${hours} hours and ${mins} minutes until Christmas`;
  const note = mode === 'add-day' ? C.addDay : mode === 'count-up' ? C.countUp : null;

  return (
    <div
      className={`hm-cd${mode !== 'live' ? ` is-${mode}` : ''}`}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') onHover?.();
      }}
    >
      <span className="hm-cd__kicker">{C.advertKicker}</span>
      <p className="hm-cd__lead">{C.lead}</p>
      <div className="hm-cd__row" role="timer" aria-label={spoken}>
        <Group value={days} unit={C.units[0]} reduced={reduced} />
        <Group value={hours} unit={C.units[1]} reduced={reduced} />
        <Group value={mins} unit={C.units[2]} reduced={reduced} />
        <Group value={secs} unit={C.units[3]} reduced={reduced} />
      </div>
      <p className="hm-cd__small">{C.small}</p>
      {note ? (
        <p className="hm-cd__note" key={mode}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
