import type { CSSProperties, Ref } from 'react';
import { annularSector, polar } from '../geometry';
import { FONT, INK, P } from './palette';
import { PropFrame, cx, f2, frameInfo, useHatch, type PropSvgProps } from './frame';

/*
 * The brass Rage gauge (spec 7.7), viewBox 0 0 200 200.
 * Bezel r94 with highlight and shadow crescents, snow face r80, zone arcs r62 to r72 in the rage ramp,
 * ticks every 5 units, Fell numerals at r44, "rage" in Fell SC, a tapered needle with a red counterweight
 * and a gold hub, one glass glint and a brass valve at 1 o'clock.
 * The needle is drawn pointing up and rotates (v - 50) * 2.7 deg about (100, 100).
 */

export interface GaugeZone {
  from: number;
  to: number;
  color: string;
}

/** Rage ramp (spec 2.3): 0-20 Spruce, 21-40 Antique Gold, 41-60 Brick, 61-80 Postbox Red, 81-99 Burgundy. */
export const GAUGE_ZONES: readonly GaugeZone[] = [
  { from: 0, to: 20, color: P.spruce },
  { from: 20, to: 40, color: P.gold },
  { from: 40, to: 60, color: P.brick },
  { from: 60, to: 80, color: P.red },
  { from: 80, to: 100, color: P.burgundy },
];

/** Needle angle in degrees (clockwise from 12 o'clock) for a value; clamps to 0..104 (104 is the stop pin). */
export function gaugeAngle(value: number): number {
  const v = Math.max(0, Math.min(104, Number.isFinite(value) ? value : 0));
  return (v - 50) * 2.7;
}

/** Where steam leaves the valve, in viewBox units (multiply by renderedSize / 200 for px). */
export const GAUGE_VALVE_POINT = { x: 151.5, y: 10.8 } as const;

const CENTRE = 100;

const CRACKS = [
  'M126 74 L134 66 L139 57 L146 52 L154 43 M139 57 L136 48',
  'M126 74 L139 77 L147 74 L160 80 L171 79 M147 74 L151 66',
  'M126 74 L129 86 L137 95 L139 108 L146 118 M137 95 L128 102',
  'M126 74 L117 69 L108 61 L96 60 L84 52 L72 51 M108 61 L106 50',
  'M126 74 L118 83 L113 96 L104 104 M113 96 L120 103',
];

export interface GaugeDialProps extends PropSvgProps {
  /** 0 to 104. Values over 100 peg the needle against the stop pin (rage 100 uses 104). */
  value: number;
  /** 56 px mobile variant: zones, a rim pointer and the percent in Ultra in the face centre. */
  compact?: boolean;
  /** Rage 100: five crack paths across the glass (class np-gauge__crack, pathLength 1 for a dash draw-in). */
  cracked?: boolean;
  /** COOLING state: an ice-hatched frost band inside the bezel, r76 to r80. A number 0..1 grows it clockwise. */
  frost?: boolean | number;
  /** Level IV and up while rage rises: the needle trembles 0.8 deg in steps (off in reduced motion). */
  tremble?: boolean;
  /** Brass valve at 1 o'clock (steam source). Default: on for the full gauge, off for compact. */
  valve?: boolean;
  /** Word printed on the face (full gauge only). Default "rage". */
  label?: string;
  /** Text in the compact face. Default: the rounded value, clamped to 0..100, followed by a small "%". */
  readout?: string;
  /** The rotating needle group, for the HUD to drive with a spring. */
  needleRef?: Ref<SVGGElement>;
  /** Merged over the needle's default style (transform, origin, transition). */
  needleStyle?: CSSProperties;
  /** CSS transition for the needle. Default: a 650 ms overshooting ease. Pass "none" to drive it yourself. */
  needleTransition?: string;
}

export function GaugeDial({
  value,
  compact = false,
  cracked = false,
  frost = false,
  tremble = false,
  valve,
  label = 'rage',
  readout,
  needleRef,
  needleStyle,
  needleTransition = 'transform 650ms cubic-bezier(.34,1.56,.64,1)',
  ...p
}: GaugeDialProps) {
  const fi = frameInfo(p, 200, 200, compact ? 56 : 112);
  const H = useHatch(p.standalone);
  const showValve = valve ?? !compact;
  const angle = gaugeAngle(value);
  const frostAmt = frost === true ? 1 : typeof frost === 'number' ? Math.max(0, Math.min(1, frost)) : 0;

  const bezelW = compact ? 4.6 : 3;
  const faceW = compact ? 4 : 2.5;
  const zoneOuter = compact ? 76 : 72;
  const zoneInner = compact ? 58 : 62;

  const ticks: { d: string; major: boolean }[] = [];
  if (!compact) {
    for (let v = 0; v <= 100; v += 5) {
      const major = v % 10 === 0;
      const a = (v - 50) * 2.7;
      const p1 = polar(CENTRE, CENTRE, major ? 58 : 62, a);
      const p2 = polar(CENTRE, CENTRE, 76, a);
      ticks.push({ d: `M${f2(p1.x)} ${f2(p1.y)} L${f2(p2.x)} ${f2(p2.y)}`, major });
    }
  } else {
    for (let v = 0; v <= 100; v += 20) {
      const a = (v - 50) * 2.7;
      const p1 = polar(CENTRE, CENTRE, zoneInner - 1, a);
      const p2 = polar(CENTRE, CENTRE, zoneOuter + 1, a);
      ticks.push({ d: `M${f2(p1.x)} ${f2(p1.y)} L${f2(p2.x)} ${f2(p2.y)}`, major: true });
    }
  }

  const numerals = compact
    ? []
    : [0, 20, 40, 60, 80, 100].map((v) => {
        const q = polar(CENTRE, CENTRE, 44, (v - 50) * 2.7);
        return { v, x: q.x, y: q.y };
      });

  /* stop pin just past 104 so the pegged needle rests against it */
  const pin = polar(CENTRE, CENTRE, 58, 149.2);

  const readoutText = readout ?? String(Math.round(Math.max(0, Math.min(100, value))));
  const readoutSize = Math.max(30, Math.min(56, 14 * fi.upp));

  const needleCss: CSSProperties = {
    transform: `rotate(${f2(angle)}deg)`,
    transformOrigin: '100px 100px',
    transformBox: 'view-box',
    transition: needleTransition,
    ...needleStyle,
  };

  const art = (
    <>
      {/* valve stem and handwheel at 1 o'clock, behind the bezel */}
      {showValve ? (
        <g className="np-gauge__valve" strokeLinecap="round" strokeLinejoin="round">
          <path d="M144 23.9 L150.5 12.6" stroke={INK} strokeWidth={10} fill="none" />
          <path d="M144 23.9 L150.5 12.6" stroke={P.gold} strokeWidth={5} fill="none" />
          <path d="M147.6 17.6 L149.5 14.3" stroke={P.goldHi} strokeWidth={1.6} fill="none" />
          <circle cx={GAUGE_VALVE_POINT.x} cy={GAUGE_VALVE_POINT.y} r={6.2} fill={P.gold} stroke={INK} strokeWidth={1.8} />
          <path
            d={`M${GAUGE_VALVE_POINT.x - 4.4} ${GAUGE_VALVE_POINT.y} H${GAUGE_VALVE_POINT.x + 4.4} M${GAUGE_VALVE_POINT.x} ${GAUGE_VALVE_POINT.y - 4.4} V${GAUGE_VALVE_POINT.y + 4.4}`}
            stroke={INK}
            strokeWidth={1.3}
            fill="none"
          />
          <circle cx={GAUGE_VALVE_POINT.x} cy={GAUGE_VALVE_POINT.y} r={1.7} fill={P.goldHi} stroke={INK} strokeWidth={1} />
        </g>
      ) : null}

      {/* bezel: flat gold, one highlight crescent top-left, one shadow crescent bottom-right (spec 4.5) */}
      <circle cx={CENTRE} cy={CENTRE} r={94} fill={P.gold} />
      <path d="M 33.5 33.5 A 94 94 0 0 1 166.5 33.5 A 86 86 0 0 0 33.5 33.5 Z" fill={P.goldHi} />
      <path d="M 166.5 166.5 A 94 94 0 0 1 33.5 166.5 A 86 86 0 0 0 166.5 166.5 Z" fill={P.goldLo} />
      <circle cx={CENTRE} cy={CENTRE} r={94} fill="none" stroke={INK} strokeWidth={bezelW} />
      {showValve ? (
        <rect x={141.5} y={17.3} width={9} height={6} rx={1} transform="rotate(30 146 20.3)" fill={P.gold} stroke={INK} strokeWidth={1.4} />
      ) : null}

      {/* face */}
      <circle cx={CENTRE} cy={CENTRE} r={80} fill={P.snow} />

      {/* zone arcs */}
      <g className="np-gauge__zones">
        {GAUGE_ZONES.map((z, i) => (
          <path
            key={z.from}
            className={`np-gauge__zone np-gauge__zone--${i + 1}`}
            data-zone={i + 1}
            d={annularSector(CENTRE, CENTRE, zoneOuter, zoneInner, (z.from - 50) * 2.7, (z.to - 50) * 2.7)}
            fill={z.color}
          />
        ))}
      </g>

      {/* COOLING frost band, r76 to r80 */}
      {frostAmt > 0 ? (
        <g className="np-gauge__frost" transform="rotate(-90 100 100)">
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={78}
            fill="none"
            stroke={P.ice}
            strokeOpacity={0.55}
            strokeWidth={4.4}
            pathLength={100}
            strokeDasharray={`${f2(frostAmt * 100)} 100`}
            style={{ transition: 'stroke-dasharray 900ms cubic-bezier(.2,.8,.2,1)' }}
          />
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={78}
            fill="none"
            stroke={H.url('ice')}
            strokeWidth={4.4}
            pathLength={100}
            strokeDasharray={`${f2(frostAmt * 100)} 100`}
            style={{ transition: 'stroke-dasharray 900ms cubic-bezier(.2,.8,.2,1)' }}
          />
        </g>
      ) : null}

      <circle cx={CENTRE} cy={CENTRE} r={80} fill="none" stroke={INK} strokeWidth={faceW} />

      {/* ticks */}
      <g stroke={INK} strokeLinecap="round" fill="none">
        {ticks.map((t) => (
          <path key={t.d} d={t.d} strokeWidth={compact ? 3.2 : t.major ? 2.2 : 1.1} />
        ))}
      </g>

      {/* numerals and label (decorative) */}
      {!compact ? (
        <g fill={INK} textAnchor="middle" style={{ fontFamily: FONT.fell }} fontSize={13}>
          {numerals.map((n) => (
            <text key={n.v} x={f2(n.x)} y={f2(n.y + 4.5)}>
              {n.v}
            </text>
          ))}
          <text x={CENTRE} y={140} fontSize={11} fill={P.walnut} letterSpacing={0.6} style={{ fontFamily: FONT.fellSc }}>
            {label}
          </text>
        </g>
      ) : null}

      {/* stop pin */}
      {!compact ? <circle cx={f2(pin.x)} cy={f2(pin.y)} r={2.4} fill={P.goldHi} stroke={INK} strokeWidth={1.2} /> : null}

      {/* compact readout in the face centre */}
      {compact ? (
        <text
          className="np-gauge__readout tabular"
          x={CENTRE}
          y={CENTRE + 2}
          textAnchor="middle"
          dominantBaseline="central"
          fill={INK}
          fontSize={f2(readoutSize)}
          style={{ fontFamily: FONT.wood }}
        >
          {readoutText}
          {readout === undefined ? (
            <tspan fontSize={f2(readoutSize * 0.42)} dy={f2(-readoutSize * 0.22)} style={{ fontFamily: FONT.sans, fontWeight: 800 }}>
              %
            </tspan>
          ) : null}
        </text>
      ) : null}

      {/* needle */}
      <g ref={needleRef} className="np-gauge__needle" style={needleCss}>
        <g className={cx('np-gauge__tremble', tremble && 'np-loop np-gauge__tremble--on')}>
          {compact ? (
            <path d="M93.4 52 L100 21.5 L106.6 52 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          ) : (
            <>
              <path d="M96 116 L100 34 L104 116 Z" fill={INK} stroke={INK} strokeWidth={1} strokeLinejoin="round" />
              <circle cx={CENTRE} cy={116} r={6} fill={P.red} stroke={INK} strokeWidth={2} />
            </>
          )}
        </g>
      </g>

      {/* hub (stays still so its snow dot keeps the top-left light) */}
      {!compact ? (
        <g className="np-gauge__hub">
          <circle cx={CENTRE} cy={CENTRE} r={8} fill={P.gold} stroke={INK} strokeWidth={2} />
          <circle cx={97.5} cy={97.5} r={2.2} fill={P.snow} />
        </g>
      ) : null}

      {/* glass: one flat snow glint lens at 55% */}
      <path className="np-gauge__glint" d="M 52 70 A 54 54 0 0 1 86 40 A 60 60 0 0 0 58 74 Z" fill={P.snow} opacity={0.55} />

      {/* rage 100: cracked glass */}
      {cracked ? (
        <g className="np-gauge__cracks" fill="none" stroke={INK} strokeWidth={compact ? 2.4 : 1.2} strokeLinecap="round" strokeLinejoin="round">
          {CRACKS.map((d) => (
            <path key={d} className="np-gauge__crack" d={d} pathLength={1} />
          ))}
        </g>
      ) : null}
    </>
  );

  return (
    <PropFrame
      name="gauge"
      vb={[200, 200]}
      def={compact ? 56 : 112}
      mods={cx(compact && 'np-gauge--compact', cracked && 'np-gauge--cracked', frostAmt > 0 && 'np-gauge--frost')}
      data={{ value: Math.round(value) }}
      {...p}
    >
      {p.standalone ? <defs>{H.defs()}</defs> : null}
      {art}
    </PropFrame>
  );
}
