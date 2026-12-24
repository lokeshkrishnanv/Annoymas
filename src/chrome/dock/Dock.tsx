import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { GaugeDial, GAUGE_VALVE_POINT, GAUGE_ZONES } from '../../art/props/GaugeDial';
import { annularSector } from '../../art/geometry';
import { useIsMobile, useReducedMotionPref } from '../../core/motion';
import { BellLever, HingeArt, MuteLever, MushroomStop, Screw, SteamPuffArt, WindingKey } from '../art';
import { DOCK_COPY, RAGE_LEVELS, pillText, plaqueLines, rageLevelOf } from '../copy';
import { Odometer } from '../../ui/Odometer';
import { SplitFlap } from '../../ui/SplitFlap';

/*
 * The Rage Meter dock (spec 7.7; CRITIC 2, 3, 14, 25, 26, 43). Always visible at z 90, never trolled.
 * Desktop (768 px and up): a walnut plaque 320x164 at left 16 px, bottom 16 px, with a 112 px brass gauge
 * overlapping its top edge, the level line, the split-flap level name, the odometer and a control rail of
 * four 44x44 safe controls (MUTE, MUSIC, SETTINGS, RESET CHAOS) spanning the plaque.
 * Mobile: a 64 px walnut rail, min(300px, 100vw - 16px) wide, with a 56 px gauge and MUTE, RESET CHAOS,
 * SETTINGS (MUSIC moves into the Control Cabinet).
 * The dock plays no sounds: level changes, the valve whistle and button clicks are wired by the engine.
 */

export interface DockHandle {
  /** A kraft rage pill pops beside the gauge and floats up 24 px over 1.6 s (max 3 alive). */
  pill(amount: number, reason: string): void;
  /** 2 to 3 snow steam blobs from the valve (max 6 alive). */
  puff(count?: number): void;
  /** A 2 px jolt of the plaque body (never the control rail); at most one per 2 s. */
  jolt(): void;
  /** Phones: pop the level name above the gauge for 2.4 s. */
  showName(): void;
  /** The rect where S4's calling card may sit (spec 10.8): on the dock zone's top edge, right half
   * (desktop) or on top of the rail at its right end (mobile). Never over a dock control. */
  perchRect(): DOMRect | null;
}

export interface DockProps {
  /** 0..100. */
  rage: number;
  /** 0..5 (I..VI). Derived from rage when omitted. */
  level?: number;
  /** Overrides the level name from the spec table. */
  levelName?: string;
  muted: boolean;
  musicOn: boolean;
  /** Popup cooldown running: frost band in the bezel and the COOLING lamp lights. */
  cooling?: boolean;
  /** Folded plaque (gauge, MUTE, RESET CHAOS). The engine folds it while a game is active (CRITIC 3). */
  compact?: boolean;
  /** The hinge toggles compact. Omit to hide the hinge. */
  onCompactChange?: (compact: boolean) => void;
  /** A second rage 100 after RESET: a 3 s AGAIN? stamp on the gauge instead of the Proclamation (ruling A5). */
  again?: boolean;
  /** Rage is rising right now (tremble from level III). Derived from rage increases when omitted. */
  rising?: boolean;
  cabinetOpen?: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenSettings: () => void;
  onReset: () => void;
  /** auto: plaque from 768 px, rail below. Galleries force one. */
  layout?: 'auto' | 'plaque' | 'rail';
  /** fixed (production) or inline (gallery specimens). */
  placement?: 'fixed' | 'inline';
  /** Automatic steam on every increase (default true). */
  autoSteam?: boolean;
  ref?: Ref<DockHandle>;
}

type Pill = { id: number; text: string; slot: number };
type Puff = { id: number; size: number; dx: number; delay: number };

export function Dock({
  rage,
  level: levelProp,
  levelName,
  muted,
  musicOn,
  cooling = false,
  compact = false,
  onCompactChange,
  again = false,
  rising: risingProp,
  cabinetOpen = false,
  onToggleMute,
  onToggleMusic,
  onOpenSettings,
  onReset,
  layout = 'auto',
  placement = 'fixed',
  autoSteam = true,
  ref,
}: DockProps) {
  const reduced = useReducedMotionPref();
  const mobile = useIsMobile();
  const mode = layout === 'auto' ? (mobile ? 'rail' : 'plaque') : layout;
  const value = Math.max(0, Math.min(100, Math.round(rage)));
  const level = Math.max(0, Math.min(5, Math.round(levelProp ?? rageLevelOf(value)))) as 0 | 1 | 2 | 3 | 4 | 5;
  const lv = RAGE_LEVELS[level];
  const name = levelName ?? lv.name;
  const lines: readonly string[] = levelName && levelName !== lv.name ? plaqueLines(levelName) : lv.lines;

  const rootRef = useRef<HTMLElement>(null);
  const perchRef = useRef<HTMLDivElement>(null);

  /* ---- pills and steam ---- */
  const seq = useRef(0);
  const timers = useRef(new Set<number>());
  const later = useCallback((ms: number, fn: () => void) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);
  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach((t) => window.clearTimeout(t));
      set.clear();
    };
  }, []);

  const [pills, setPills] = useState<Pill[]>([]);
  const pill = useCallback(
    (amount: number, reason: string) => {
      const id = ++seq.current;
      setPills((ps) => {
        const keep = ps.slice(-2);
        const used = new Set(keep.map((p) => p.slot));
        const slot = [0, 1, 2].find((s) => !used.has(s)) ?? 0;
        return [...keep, { id, text: pillText(amount, reason), slot }];
      });
      later(1600, () => setPills((ps) => ps.filter((p) => p.id !== id)));
    },
    [later],
  );

  const [puffs, setPuffs] = useState<Puff[]>([]);
  const puff = useCallback(
    (count?: number) => {
      if (reduced) return;
      const n = Math.max(1, Math.min(3, count ?? 2 + (seq.current % 2)));
      const fresh: Puff[] = Array.from({ length: n }, (_, i) => {
        const id = ++seq.current;
        return { id, size: 10 + ((id * 7) % 7), dx: ((id * 13) % 17) - 6, delay: i * 120 };
      });
      setPuffs((ps) => [...ps, ...fresh].slice(-6));
      later(1100 + n * 120, () => setPuffs((ps) => ps.filter((p) => !fresh.some((f) => f.id === p.id))));
    },
    [reduced, later],
  );

  const bodyRef = useRef<HTMLDivElement>(null);
  const lastJolt = useRef(-Infinity);
  const jolt = useCallback(() => {
    if (reduced) return;
    const now = performance.now();
    if (now - lastJolt.current < 2000) return;
    lastJolt.current = now;
    bodyRef.current?.animate(
      [
        { transform: 'translate(0, 0)' },
        { transform: 'translate(2px, -1px)' },
        { transform: 'translate(-2px, 1px)' },
        { transform: 'translate(1px, 0)' },
        { transform: 'translate(0, 0)' },
      ],
      { duration: 220, easing: 'steps(4, end)' },
    );
  }, [reduced]);

  const [namePop, setNamePop] = useState(false);
  const showName = useCallback(() => {
    setNamePop(true);
    later(2400, () => setNamePop(false));
  }, [later]);

  useImperativeHandle(
    ref,
    () => ({
      pill,
      puff,
      jolt,
      showName,
      perchRect: () => perchRef.current?.getBoundingClientRect() ?? null,
    }),
    [pill, puff, jolt, showName],
  );

  /* ---- reactions to rage and level ---- */
  const prevRage = useRef(value);
  const prevLevel = useRef(level);
  const [risingAuto, setRisingAuto] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [announce, setAnnounce] = useState('');
  const lastAnnounce = useRef(-Infinity);
  const pendingAnnounce = useRef<number | undefined>(undefined);

  useEffect(() => {
    const before = prevRage.current;
    prevRage.current = value;
    if (value > before) {
      if (autoSteam) puff();
      if (level >= 3) jolt();
      setRisingAuto(true);
      later(1400, () => setRisingAuto(false));
    }
  }, [value, level, autoSteam, puff, jolt, later]);

  useEffect(() => {
    const before = prevLevel.current;
    prevLevel.current = level;
    if (level === before) return;
    if (level > before) setPulseKey((k) => k + 1);
    if (mode === 'rail') showName();
    const say = DOCK_COPY.announce(RAGE_LEVELS[level].numeral, levelName ?? RAGE_LEVELS[level].name);
    const wait = Math.max(0, 3000 - (performance.now() - lastAnnounce.current));
    window.clearTimeout(pendingAnnounce.current);
    pendingAnnounce.current = window.setTimeout(() => {
      lastAnnounce.current = performance.now();
      setAnnounce(say);
    }, wait);
  }, [level, levelName, mode, showName]);
  useEffect(() => () => window.clearTimeout(pendingAnnounce.current), []);

  /* level IV and up: steam every 2 s (paused while the tab is hidden) */
  useEffect(() => {
    if (level < 3 || reduced || !autoSteam) return;
    const id = window.setInterval(() => {
      if (!document.hidden) puff(1);
    }, 2000);
    return () => window.clearInterval(id);
  }, [level, reduced, autoSteam, puff]);

  const rising = risingProp ?? risingAuto;
  const pegged = level === 5;
  const gaugeValue = pegged ? 104 : value;
  const tremble = level >= 2 && rising && !reduced && !pegged;
  const zone = GAUGE_ZONES[Math.min(4, Math.max(0, level))];
  const showFolded = mode === 'plaque' && compact;

  const valveX = 8 + (GAUGE_VALVE_POINT.x * 112) / 200;
  const valveY = -16 + (GAUGE_VALVE_POINT.y * 112) / 200;

  return (
    <aside
      ref={rootRef}
      className="dk"
      data-dock
      data-chaos-safe
      data-layout={mode}
      data-placement={placement}
      data-compact={(mode === 'rail' ? compact : showFolded) || undefined}
      data-level={level}
      data-cooling={cooling || undefined}
      data-pegged={pegged || undefined}
      aria-label={DOCK_COPY.region}
    >
      <div className="dk__perch" ref={perchRef} data-dock-perch aria-hidden="true" />

      <div className="dk__body" ref={bodyRef}>
        <div className="dk__wood" aria-hidden="true">
          <Screw id="dk-s1" className="dk__screw dk__screw--tl" />
          <Screw id="dk-s2" className="dk__screw dk__screw--tr" />
          <Screw id="dk-s3" className="dk__screw dk__screw--bl" />
          <Screw id="dk-s4" className="dk__screw dk__screw--br" />
          <span className="dk__plank" />
        </div>

        <div
          className="dk__meter"
          role="meter"
          aria-label={DOCK_COPY.meter}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={`${value}, ${name}`}
          onClick={mode === 'rail' ? showName : undefined}
        >
          <div className="dk__gauge" aria-hidden="true">
            <GaugeDial
              value={gaugeValue}
              compact={mode === 'rail'}
              size={mode === 'rail' ? 56 : 112}
              cracked={pegged}
              frost={cooling}
              tremble={tremble}
            />
            <svg className="dk__pulse" key={`pulse-${pulseKey}`} viewBox="0 0 200 200" data-on={pulseKey > 0 || undefined}>
              <path
                d={annularSector(100, 100, mode === 'rail' ? 76 : 72, mode === 'rail' ? 58 : 62, (zone.from - 50) * 2.7, (zone.to - 50) * 2.7)}
                fill="#FBF6EA"
              />
            </svg>
            {again ? (
              <span className="dk__again" aria-hidden="true">
                {DOCK_COPY.again}
              </span>
            ) : null}
          </div>

          {mode === 'plaque' ? (
            <div className="dk__text" aria-hidden="true">
              <span className="dk__line1">{DOCK_COPY.rageLine(lv.numeral)}</span>
              <span className="dk__name" data-lines={lines.length}>
                {[0, 1, 2].slice(0, Math.max(lines.length, 1)).map((i) => (
                  <SplitFlap key={i} per="line" value={lines[i] ?? ''} className="dk__name-line" style={{ animationDelay: `${i * 70}ms` }} />
                ))}
              </span>
              <span className="dk__odo">
                <Odometer value={value} digits={3} size={24} />
                <span className="dk__pct">%</span>
              </span>
              <span className="dk__lamp-row">
                {cooling ? (
                  <span className="dk__lamp">
                    <span className="dk__bulb" />
                    {DOCK_COPY.cooling}
                  </span>
                ) : level === 4 ? (
                  <span className="dk__note">
                    {DOCK_COPY.levelFiveNote[0]}
                    <br />
                    {DOCK_COPY.levelFiveNote[1]}
                  </span>
                ) : null}
              </span>
            </div>
          ) : (
            <span className="dk__namepop" data-on={namePop || undefined} aria-hidden="true">
              <span className="dk__namepop-level">{DOCK_COPY.rageLine(lv.numeral)}</span>
              {name}
              {cooling ? <span className="dk__namepop-cool">{DOCK_COPY.cooling}</span> : null}
            </span>
          )}
          {mode === 'rail' && cooling ? (
            <span className="dk__rail-lamp" aria-hidden="true">
              <span className="dk__bulb" />
            </span>
          ) : null}
        </div>
      </div>

      <div className="dk__rail">
        <button type="button" className="dk__ctl dk__ctl--mute" data-chaos-safe aria-pressed={muted} onClick={onToggleMute}>
          <span className="dk__face">
            <MuteLever muted={muted} size={mode === 'rail' ? 34 : 38} />
          </span>
          <span className="dk__label">{muted ? 'Muted' : 'Mute'}</span>
        </button>
        {mode === 'plaque' ? (
          <button type="button" className="dk__ctl dk__ctl--music" data-chaos-safe aria-pressed={musicOn} onClick={onToggleMusic}>
            <span className="dk__face">
              <BellLever on={musicOn} />
            </span>
            <span className="dk__label">Music</span>
          </button>
        ) : null}
        <button
          type="button"
          className="dk__ctl dk__ctl--settings"
          data-chaos-safe
          aria-haspopup="dialog"
          aria-expanded={cabinetOpen}
          onClick={onOpenSettings}
        >
          <span className="dk__face">
            <WindingKey turned={cabinetOpen} size={mode === 'rail' ? 30 : 34} />
          </span>
          <span className="dk__label">Settings</span>
        </button>
        <button type="button" className="dk__ctl dk__ctl--reset" data-chaos-safe onClick={onReset}>
          <span className="dk__face">
            <MushroomStop size={mode === 'rail' ? 40 : 44} />
          </span>
          <span className="dk__label">
            <span className="dk__label-l">Reset</span> <span className="dk__label-l">chaos</span>
          </span>
        </button>
      </div>

      {mode === 'plaque' && onCompactChange ? (
        <button
          type="button"
          className="dk__hinge"
          data-chaos-safe
          aria-pressed={compact}
          aria-label={compact ? DOCK_COPY.unfold : DOCK_COPY.fold}
          onClick={() => onCompactChange(!compact)}
        >
          <HingeArt folded={compact} />
        </button>
      ) : null}

      <div className="dk__fx" aria-hidden="true">
        {pills.map((p) => (
          <span key={p.id} className="dk__pill hand" data-slot={p.slot}>
            <span className="dk__pill-eyelet" />
            {p.text}
          </span>
        ))}
        {puffs.map((p) => (
          <span
            key={p.id}
            className="dk__puff"
            style={{
              left: mode === 'rail' ? 34 : valveX,
              top: mode === 'rail' ? 0 : valveY,
              animationDelay: `${p.delay}ms`,
              ['--dx' as string]: `${p.dx}px`,
            }}
          >
            <SteamPuffArt size={p.size} />
          </span>
        ))}
      </div>

      <span className="np-sr" aria-live="polite">
        {announce}
      </span>
    </aside>
  );
}
