import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { animate } from 'animejs';
import { isReducedMotion } from '../../core/motion';
import { INK, P } from './palette';
import { ContactShadow, Cord, PropFrame, cx, f2, frameInfo, useHatch, useLoopPause, type PropSvgProps } from './frame';

/*
 * The platen press (spec 5.9, 7.10), viewBox 0 0 240 200, 220 px at full size, 64 px as the press-jam icon.
 * Cocoa line, umber cast body, a brass flywheel with 6 spokes, an ink disc on top, a feed board on the left.
 * running: the flywheel turns and the platen rocks. jammed: the flywheel stops, a red jam tab sticks out of
 * the strip end and Tinsel's striped legs kick out of the platen in a 2-frame swap at 4 fps.
 */

export type PressState = 'idle' | 'running' | 'jammed';

export interface PlatenPressHandle {
  /**
   * Thump the press from inside: `times` 2 px jolts of the illustration only, 340 ms apart (spec 7.10:
   * at hang +6 s the press thumps 3 times). Each jolt lasts 180 ms. Calls onThump(i) per jolt so W2 can
   * play the clunk. In reduced motion the art stays still but onThump still fires.
   */
  thump: (times?: number) => void;
  /** The root <svg>. */
  readonly element: SVGSVGElement | null;
}

export interface PlatenPressProps extends PropSvgProps {
  state?: PressState;
  /** Called once per jolt of thump(), with the jolt index. */
  onThump?: (index: number) => void;
  ref?: Ref<PlatenPressHandle>;
}

const FLY = { x: 190, y: 116 };
const STRIP = 'M58 147 C55 158 50 167 43 174.6';

/* shoe drawn with the ankle at the origin, toe pointing along +x, curl up (-y) */
const SHOE = 'M-4 -6.2 C3 -7.4 11 -6.6 17 -3.6 L23.4 0.6 C15 4.4 4 5.4 -4 5.2 Z';
const CURL = 'M21.6 -0.4 C27 -1.6 29.4 -7 27 -11.4';

interface LegPose {
  d: string;
  foot: { x: number; y: number; a: number };
}

const KICK_A: LegPose[] = [
  { d: 'M54 92 Q44 70 34 44', foot: { x: 34, y: 44, a: -108 } },
  { d: 'M59 92 Q42 86 18 80', foot: { x: 18, y: 80, a: -166 } },
];
const KICK_B: LegPose[] = [
  { d: 'M54 92 Q36 82 20 62', foot: { x: 20, y: 62, a: -132 } },
  { d: 'M59 92 Q54 68 50 40', foot: { x: 50, y: 40, a: -94 } },
];

function Legs({ poses, frame, sw }: { poses: LegPose[]; frame: 'a' | 'b'; sw: (n: number) => number }) {
  return (
    <g className={cx('np-press__legs', `np-press__legs--${frame}`, 'np-loop')}>
      {poses.map((l) => (
        <g key={l.d}>
          <path d={l.d} fill="none" stroke={INK} strokeWidth={sw(8.6) + 4.6} strokeLinecap="round" />
          <path d={l.d} fill="none" stroke={P.snow} strokeWidth={sw(8.6)} strokeLinecap="round" />
          <path d={l.d} fill="none" stroke={P.red} strokeWidth={sw(8.6)} strokeDasharray="5 5" strokeDashoffset={1} />
          <g transform={`translate(${l.foot.x} ${l.foot.y}) rotate(${l.foot.a})`}>
            <path d={CURL} fill="none" stroke={INK} strokeWidth={sw(3.4) + 3.6} strokeLinecap="round" />
            <path d={SHOE} fill={P.walnut} stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" />
            <path d={CURL} fill="none" stroke={P.walnut} strokeWidth={sw(3.4)} strokeLinecap="round" />
            <path d="M-1 -3.6 C5 -4.4 11 -3.6 15 -1.6" fill="none" stroke={P.saddle} strokeWidth={1.5} strokeLinecap="round" />
            <circle cx={27} cy={-13.4} r={3.3} fill={P.gold} stroke={INK} strokeWidth={sw(1.5)} />
            <path d="M25.6 -14.6 a1.8 1.8 0 0 1 1.8 -1.2" fill="none" stroke={P.goldHi} strokeWidth={1} strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function PlatenPress({ state = 'idle', onThump, ref, ...p }: PlatenPressProps) {
  const fi = frameInfo(p, 240, 200, 220);
  const H = useHatch(p.standalone);
  const svgRef = useRef<SVGSVGElement>(null);
  const joltRef = useRef<SVGGElement>(null);
  const timers = useRef<number[]>([]);
  const anims = useRef<Array<{ cancel: () => unknown }>>([]);
  const onThumpRef = useRef(onThump);
  useEffect(() => {
    onThumpRef.current = onThump;
  });
  useLoopPause(svgRef, state !== 'idle');

  const small = fi.px < 110;
  const sw = fi.sw;

  const clear = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    for (const a of anims.current) a.cancel();
    anims.current = [];
    const el = joltRef.current;
    if (el) el.style.transform = '';
  }, []);

  useEffect(() => clear, [clear]);

  const thump = useCallback(
    (times = 3) => {
      clear();
      const n = Math.max(1, Math.min(6, Math.round(times)));
      const j = 2 * fi.upp;
      for (let i = 0; i < n; i++) {
        const t = window.setTimeout(() => {
          onThumpRef.current?.(i);
          const el = joltRef.current;
          if (!el || isReducedMotion()) return;
          const a = animate(el, {
            x: [0, -j, j * 0.7, -j * 0.3, 0],
            y: [0, j * 0.6, -j * 0.5, j * 0.2, 0],
            duration: 180,
            ease: 'linear',
          });
          anims.current.push(a);
        }, i * 340);
        timers.current.push(t);
      }
    },
    [clear, fi.upp],
  );

  useImperativeHandle(ref, () => ({
    thump,
    get element() {
      return svgRef.current;
    },
  }), [thump]);

  const jammed = state === 'jammed';
  const running = state === 'running';

  const spokes = [15, 75, 135, 195, 255, 315].map((a) => {
    const r = (Math.PI * (a - 90)) / 180;
    return `M${f2(FLY.x + Math.cos(r) * 8)} ${f2(FLY.y + Math.sin(r) * 8)} L${f2(FLY.x + Math.cos(r) * 37)} ${f2(FLY.y + Math.sin(r) * 37)}`;
  });

  return (
    <PropFrame
      name="press"
      vb={[240, 200]}
      def={220}
      rootRef={svgRef}
      spill
      mods={cx(`np-press--${state}`, small && 'np-press--small')}
      data={{ state }}
      {...p}
    >
      <ContactShadow cx={128} cy={188} rx={106} ry={6} />
      <g ref={joltRef} className="np-press__jolt">
        {/* feed board on the left, with a short stack of sheets */}
        {!small ? (
        <g className="np-press__feed">
          <path d="M4 121 L42 113 L44 119 L6 128 Z" fill={P.walnut} stroke={INK} strokeWidth={sw(2.2)} strokeLinejoin="round" />
          <path d="M14 127 L12 150" stroke={INK} strokeWidth={sw(3.2)} strokeLinecap="round" />
          <path d="M8 118.6 L37 112.4 L38.6 114.8 L9.6 121.2 Z" fill={P.snow} stroke={INK} strokeWidth={sw(1.4)} strokeLinejoin="round" />
          <path d="M10 116.4 L36 110.8" stroke={P.ice} strokeWidth={1.2} strokeLinecap="round" />
        </g>
        ) : null}

        {/* the cast body (umber), with an arch between the feet */}
        <path
          d="M62 174 L72 124 L68 84 C68 78 72 74 78 74 L110 74 C116 74 120 78 120 84 L120 96 L152 96 C164 96 170 104 172 116 L182 174 Z M98 174 L102 150 C104 140 112 136 122 136 C134 136 142 140 144 150 L148 174 Z"
          fill={P.umber}
          fillRule="evenodd"
        />
        {/* top-left light on the casting */}
        <path d="M72 122 L68.6 86 C68.6 80 72 76.6 78 76.6 L108 76.6 L108 80 L79 80 C74.6 80 72.4 82.4 72.6 87 L75.6 120 Z" fill={P.walnut} />
        {!small ? <path d="M124 136 C134 136 142 140 144 150 L148 174 L170 174 L163 118 C161 108 157 102 150 100 L126 100 Z" fill={H.url('ink')} opacity={0.35} /> : null}
        <path
          d="M62 174 L72 124 L68 84 C68 78 72 74 78 74 L110 74 C116 74 120 78 120 84 L120 96 L152 96 C164 96 170 104 172 116 L182 174 Z M98 174 L102 150 C104 140 112 136 122 136 C134 136 142 140 144 150 L148 174 Z"
          fill="none"
          stroke={INK}
          strokeWidth={sw(2.6)}
          strokeLinejoin="round"
        />
        <path d="M120.6 97 L152 97 C160 97 165 101 167.6 107 L163.6 108.6 C161.4 104 157.6 100.8 151.6 100.8 L120.6 100.8 Z" fill={P.walnut} />
        {/* the type bed: the jaw face behind the platen */}
        <path d="M64 80 L74 79 L78 151 L68 152 Z" fill={P.walnut} stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" />
        {!small ? <path d="M66.6 82.4 L69.6 82 L73 148" fill="none" stroke={P.saddle} strokeWidth={1.4} strokeLinecap="round" /> : null}
        {/* brass maker's plate */}
        <rect x={102} y={112} width={30} height={13} rx={2.5} fill={P.gold} stroke={INK} strokeWidth={sw(1.6)} />
        {!small ? (
          <text x={117} y={121.6} textAnchor="middle" fontSize={7.4} fill={P.umber} letterSpacing={0.6} style={{ fontFamily: 'var(--font-fell-sc)' }}>
            N·P·P
          </text>
        ) : null}
        {!small ? (
          <g fill={P.goldHi} stroke={INK} strokeWidth={1}>
            <circle cx={78} cy={84} r={1.8} />
            <circle cx={110} cy={84} r={1.8} />
            <circle cx={150} cy={130} r={1.8} />
          </g>
        ) : null}

        {/* base plinth */}
        <path d="M44 174 H212 L208 186 H48 Z" fill={P.walnut} />
        <path d="M44 174 H212 L211 177.4 H45 Z" fill={P.saddle} />
        <path d="M44 174 H212 L208 186 H48 Z" fill="none" stroke={INK} strokeWidth={sw(2.4)} strokeLinejoin="round" />

        {/* ink disc on its post, with one roller */}
        <path d="M94 74 V58" stroke={INK} strokeWidth={sw(6.4)} strokeLinecap="round" />
        <path d="M94 74 V58" stroke={P.goldLo} strokeWidth={sw(3.4)} strokeLinecap="round" />
        <ellipse cx={94} cy={55} rx={35} ry={8.4} fill={P.gold} stroke={INK} strokeWidth={sw(2.2)} />
        <ellipse cx={94} cy={52.4} rx={35} ry={8.4} fill={INK} />
        <ellipse cx={81} cy={50.2} rx={9} ry={2.1} fill={P.snow} opacity={0.75} />
        {!small ? (
          <g className="np-press__roller">
            <path d="M70 99 L76 52" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
            <path d="M70 99 L76 52" stroke={P.gold} strokeWidth={2.2} strokeLinecap="round" />
            <rect x={66} y={44.6} width={24} height={7.4} rx={3.7} fill={P.umber} stroke={INK} strokeWidth={1.8} />
            <path d="M70 46.6 H84" stroke={P.walnut} strokeWidth={1.4} strokeLinecap="round" />
            <circle cx={70} cy={99} r={2.6} fill={P.gold} stroke={INK} strokeWidth={1.4} />
          </g>
        ) : null}

        {/* the jaws: a dark mouth between the platen and the bed */}
        <path d="M50 84 L66 81 L70 151 L56 153 Z" fill={INK} />

        {jammed ? (
          <g className="np-press__tinsel">
            <Legs poses={KICK_A} frame="a" sw={sw} />
            <Legs poses={KICK_B} frame="b" sw={sw} />
          </g>
        ) : null}

        {/* the platen, hinged at its foot (it rocks while running) */}
        <g className={cx('np-press__platen', running && 'np-loop')} style={{ transformOrigin: '50px 153px', transformBox: 'view-box' }}>
          <path d="M38 86 L52 83 L58 152 L46 155 Z" fill={P.walnut} />
          <path d="M40.4 87.6 L44.6 86.8 L49.4 153.4 L46 154.2 Z" fill={P.saddle} />
          <path d="M38 86 L52 83 L58 152 L46 155 Z" fill="none" stroke={INK} strokeWidth={sw(2.4)} strokeLinejoin="round" />
          <circle cx={51} cy={153} r={sw(3.2)} fill={P.gold} stroke={INK} strokeWidth={sw(1.6)} />
        </g>

        {/* the printed strip leaving the press, and the red jam tab at its end */}
        {state !== 'idle' ? (
          <g className="np-press__strip">
            <path d={STRIP} fill="none" stroke={INK} strokeWidth={sw(4.4) + 3.6} />
            <path d={STRIP} fill="none" stroke={P.snow} strokeWidth={sw(4.4)} />
            <path d="M44 172.4 L11 175.2 L7.6 182.2 L41.4 179.6 Z" fill={P.snow} stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" />
            <path d="M43 178.4 L9 181" fill="none" stroke={P.ice} strokeWidth={1.6} />
            {!small ? (
              <path d="M37 174.4 l-1 4.6 M31 174.9 l-1 4.6 M25 175.4 l-1 4.6 M19 175.9 l-1 4.6" fill="none" stroke={P.walnut} strokeWidth={1.4} strokeLinecap="round" />
            ) : null}
            {jammed ? (
              <g className="np-press__jamtab">
                <path d="M11.6 175 L1.4 175.6 L-1.6 183 L8 182.4 Z" fill={P.red} stroke={INK} strokeWidth={sw(1.8)} strokeLinejoin="round" />
                <path d="M2 181.6 L5.4 176.4 M6 182 L9 177" stroke={P.snow} strokeWidth={sw(1.4)} strokeLinecap="round" />
              </g>
            ) : null}
            {jammed && !small ? <path d="M52 134 l4 -3 l1 4 l4 -3" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" /> : null}
          </g>
        ) : null}

        {/* flywheel: static rim with its light, rotating spokes and hub */}
        <g className="np-press__flywheel">
          <circle cx={FLY.x} cy={FLY.y} r={44} fill={P.gold} />
          <path
            d={`M${FLY.x - 31.1} ${FLY.y - 31.1} A44 44 0 0 1 ${FLY.x + 31.1} ${FLY.y - 31.1} L${FLY.x + 26.2} ${FLY.y - 26.2} A37 37 0 0 0 ${FLY.x - 26.2} ${FLY.y - 26.2} Z`}
            fill={P.goldHi}
          />
          <path
            d={`M${FLY.x + 31.1} ${FLY.y + 31.1} A44 44 0 0 1 ${FLY.x - 31.1} ${FLY.y + 31.1} L${FLY.x - 26.2} ${FLY.y + 26.2} A37 37 0 0 0 ${FLY.x + 26.2} ${FLY.y + 26.2} Z`}
            fill={P.goldLo}
          />
          <circle cx={FLY.x} cy={FLY.y} r={37} fill={P.umber} />
          {!small ? <circle cx={FLY.x} cy={FLY.y} r={37} fill={H.url('ink')} opacity={0.5} /> : null}
          <circle cx={FLY.x} cy={FLY.y} r={44} fill="none" stroke={INK} strokeWidth={sw(2.8)} />
          <circle cx={FLY.x} cy={FLY.y} r={37} fill="none" stroke={INK} strokeWidth={sw(2)} />
          <g
            className={cx('np-press__spokes', running && 'np-loop')}
            style={{ transformOrigin: `${FLY.x}px ${FLY.y}px`, transformBox: 'view-box', transform: jammed ? 'rotate(11deg)' : undefined }}
          >
            {spokes.map((d) => (
              <Cord key={d} d={d} w={sw(4.2)} color={P.gold} outline={sw(3.6)} />
            ))}
            <circle cx={FLY.x} cy={FLY.y - 30} r={sw(4)} fill={P.walnut} stroke={INK} strokeWidth={sw(1.6)} />
            <circle cx={FLY.x} cy={FLY.y} r={9.5} fill={P.gold} stroke={INK} strokeWidth={sw(2)} />
            <circle cx={FLY.x} cy={FLY.y} r={3.4} fill={INK} />
          </g>
          <path d={`M${FLY.x - 6} ${FLY.y - 4.6} A7 7 0 0 1 ${FLY.x - 1.6} ${FLY.y - 7.2}`} fill="none" stroke={P.goldHi} strokeWidth={1.6} strokeLinecap="round" />
        </g>

        {/* kick lines beside the feet, on the same 4 fps swap */}
        {jammed && !small ? (
          <g fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round">
            <path className="np-press__legs np-press__legs--a np-loop" d="M16 40 l-6 -4 M10 52 l-7 0 M22 30 l-3 -6" />
            <path className="np-press__legs np-press__legs--b np-loop" d="M12 58 l-7 -2 M34 32 l-3 -6 M50 30 l1 -7" />
          </g>
        ) : null}
      </g>
      {p.standalone ? <defs>{H.defs()}</defs> : null}
    </PropFrame>
  );
}

/** Convenience: a ref for <PlatenPress ref={press.ref} /> plus a stable thump(). */
export function usePlatenPress() {
  const ref = useRef<PlatenPressHandle>(null);
  const thump = useCallback((times?: number) => ref.current?.thump(times), []);
  return { ref, thump };
}
