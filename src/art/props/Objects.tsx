import { INK, P, RAMP } from './palette';
import { PropFrame, ContactShadow, Cord, cx, f2, frameInfo, type PropSvgProps } from './frame';

/*
 * Desk and shop objects (spec 5.2, 5.8): manicule, telephone, banker's lamp, magnifying glass,
 * fountain pen, key ring, lever, candle. Cocoa line, flat spot fills, light from the top-left.
 */

/* ------------------------------------------------------------------ manicule */

export interface ManiculeProps extends PropSvgProps {
  direction?: 'right' | 'left' | 'down' | 'up';
}

/** Large detailed printer's pointing hand with a lace cuff, drawn pointing right. viewBox 0 0 120 64, default 120 px. */
export function Manicule({ direction = 'right', ...p }: ManiculeProps) {
  const fi = frameInfo(p, 120, 64, 120);
  const vertical = direction === 'down' || direction === 'up';
  const tf = { right: undefined, left: 'translate(120 0) scale(-1 1)', down: 'translate(64 0) rotate(90)', up: 'translate(0 120) rotate(-90)' }[direction];
  const vb: [number, number] = vertical ? [64, 120] : [120, 64];
  return (
    <PropFrame name="manicule" vb={vb} def={vertical ? 64 : 120} {...p} mods={`np-manicule--${direction}`}>
      <g transform={tf} stroke={INK} strokeWidth={fi.sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M3 13 H25 V51 H3 Z" fill={P.snow} />
        <path d="M9 14 V50 M16 14 V50" fill="none" strokeWidth={fi.sw(1.2)} />
        <path d="M25 18 C32 12 41 10 50 12 L58 15 H108 C115 15 117 20 117 23 C117 27 114 31 108 31 H72 C79 31 80 37 75 39 C79 41 78 46 73 47 C76 49 75 54 69 54 L50 54 C42 54 33 52 25 47 Z" fill={P.snow} />
        <path d="M25 22 C32 17 40 16 48 18 L56 22 L50 28 C42 24 33 26 25 31 Z" fill={P.aged} stroke="none" />
        {!fi.mini ? (
          <g fill="none" strokeWidth={fi.sw(1.3)}>
            <path d="M72 31 H92 M75 39 H88 M73 47 H85" />
            <path d="M34 28 C40 26 46 26 52 29" />
            <path d="M36 40 C42 40 47 42 52 45" />
          </g>
        ) : null}
        <path d="M58 15 H108" strokeWidth={fi.sw(2.4)} fill="none" />
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ telephone */

export interface TelephoneProps extends PropSvgProps {
  /** Handset lifted off the cradle. */
  offHook?: boolean;
}

/** Candlestick telephone, black enamel and brass. viewBox 0 0 80 120, default 80 px. */
export function Telephone({ offHook = false, ...p }: TelephoneProps) {
  const fi = frameInfo(p, 80, 120, 80);
  const sw = fi.sw;
  return (
    <PropFrame name="telephone" vb={[80, 120]} def={80} {...p}>
      <ContactShadow cx={42} cy={113} rx={30} ry={4} />
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M12 112 C12 100 22 96 40 96 C58 96 68 100 68 112 Z" fill={P.umber} />
        <path d="M16 106 C20 100 28 99 36 99" fill="none" stroke={P.saddle} />
        <rect x={37} y={34} width={6} height={64} fill={RAMP.gold.base} />
        <path d="M38.5 38 V94" stroke={RAMP.gold.hi} strokeWidth={sw(1.4)} />
        <circle cx={40} cy={74} r={3.6} fill={RAMP.gold.base} />
        <path d="M30 34 H50 L47 26 H33 Z" fill={RAMP.gold.lo} />
        <path d="M34 30 L28 14 H52 L46 30 Z" fill={P.umber} />
        {!offHook ? (
          <path d="M16 56 C16 48 22 46 27 50 L33 56 L31 60 L26 56 L22 66 C19 66 16 62 16 56 Z" fill={P.umber} />
        ) : (
          <path d="M60 18 C60 10 66 8 71 12 L74 20 L70 22 L67 18 L64 28 C61 28 59 24 60 18 Z" fill={P.umber} />
        )}
        <path d="M52 44 C58 44 62 46 62 52 L62 58 C62 62 58 63 54 62 L48 60 L49 54 L54 55 L54 51 L50 50 Z" fill={P.umber} strokeWidth={sw(1.6)} />
      </g>
      <Cord d={offHook ? 'M62 30 C80 40 70 84 52 100' : 'M52 100 C72 100 76 70 62 60'} w={2} color={P.umber} outline={2.4} />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ banker's lamp */

/** Banker's lamp: green glass shade over a brass stem. viewBox 0 0 100 100, default 100 px. */
export function BankersLamp({ lit = true, ...p }: PropSvgProps & { lit?: boolean }) {
  const fi = frameInfo(p, 100, 100, 100);
  const sw = fi.sw;
  return (
    <PropFrame name="lamp" vb={[100, 100]} def={100} mods={lit ? 'np-lamp--lit' : 'np-lamp--dim'} {...p}>
      <ContactShadow cx={52} cy={94} rx={30} ry={4} />
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M24 94 C24 86 34 84 50 84 C66 84 76 86 76 94 Z" fill={RAMP.gold.base} />
        <rect x={46} y={46} width={8} height={38} fill={RAMP.gold.base} />
        <path d="M47.5 48 V82" stroke={RAMP.gold.hi} strokeWidth={sw(1.4)} />
        <path d="M14 46 C14 26 32 14 50 14 C68 14 86 26 86 46 Z" fill={lit ? P.spruce : P.forest} />
        <path d="M22 40 C24 30 32 22 42 19" fill="none" stroke={lit ? P.goldHi : P.spruce} strokeWidth={sw(2.2)} />
        <path d="M38 46 L38 52 M62 46 L62 52" stroke={RAMP.gold.lo} />
        <path d="M70 46 V70" fill="none" strokeWidth={sw(1.4)} />
        <circle cx={70} cy={72} r={3} fill={RAMP.gold.hi} strokeWidth={sw(1.4)} />
      </g>
      {lit ? <path d="M20 50 L12 62 M50 50 V62 M80 50 L88 62" stroke={P.goldHi} strokeWidth={sw(2)} strokeLinecap="round" fill="none" /> : null}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ magnifying glass */

/** Magnifying glass with a walnut handle and brass rim. viewBox 0 0 100 100, default 100 px. */
export function MagnifyingGlass(p: PropSvgProps) {
  const fi = frameInfo(p, 100, 100, 100);
  const sw = fi.sw;
  return (
    <PropFrame name="magnifier" vb={[100, 100]} def={100} {...p}>
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 60 L90 90" strokeWidth={sw(13)} />
        <path d="M60 60 L90 90" stroke={P.walnut} strokeWidth={sw(8.5)} />
        <path d="M63 58 L86 81" stroke={P.saddle} strokeWidth={sw(2)} />
        <circle cx={38} cy={38} r={29} fill={P.ice} fillOpacity={0.35} strokeWidth={sw(8)} />
        <circle cx={38} cy={38} r={29} fill="none" stroke={RAMP.gold.base} strokeWidth={sw(5)} />
        <path d="M20 34 A19 19 0 0 1 34 20" fill="none" stroke={P.snow} strokeWidth={sw(2.6)} />
        <path d="M54 60 L62 68" stroke={RAMP.gold.lo} strokeWidth={sw(6)} />
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ fountain pen */

/** Fountain pen lying at 45 degrees: burgundy barrel, brass band, gold nib. viewBox 0 0 120 40, default 120 px. */
export function FountainPen({ ink = false, ...p }: PropSvgProps & { ink?: boolean }) {
  const fi = frameInfo(p, 120, 40, 120);
  const sw = fi.sw;
  return (
    <PropFrame name="pen" vb={[120, 40]} def={120} {...p}>
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M6 14 H78 C84 14 86 16 86 20 C86 24 84 26 78 26 H6 C2 26 2 14 6 14 Z" fill={P.burgundy} />
        <path d="M10 17 H72" stroke={P.velvetHi} strokeWidth={sw(2)} />
        <rect x={74} y={13} width={5} height={14} fill={RAMP.gold.base} />
        <path d="M86 15 L108 18 L118 20 L108 22 L86 25 Z" fill={RAMP.gold.hi} />
        <path d="M108 18 L118 20 L108 22 Z" fill={INK} stroke="none" />
        <path d="M100 20 H114" strokeWidth={sw(1)} fill="none" />
        <path d="M20 14 V8 C20 6 22 6 22 8 V14" fill={RAMP.gold.base} />
      </g>
      {ink ? <circle cx={116} cy={24} r={2} fill={INK} /> : null}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ key ring */

/** Key ring with a brass key and a paper tag. viewBox 0 0 70 110, default 70 px. */
export function KeyRing({ tag, ...p }: PropSvgProps & { tag?: string }) {
  const fi = frameInfo(p, 70, 110, 70);
  const sw = fi.sw;
  return (
    <PropFrame name="keyring" vb={[70, 110]} def={70} {...p}>
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <circle cx={30} cy={20} r={14} fill="none" strokeWidth={sw(5)} />
        <circle cx={30} cy={20} r={14} fill="none" stroke={P.aged} strokeWidth={sw(2.4)} />
        <path d="M28 33 V92 H40 V84 H34 V78 H40 V70 H34 V64" fill={RAMP.gold.base} strokeWidth={sw(2)} />
        <path d="M20 40 H36 V60 H20 Z" fill="none" stroke="none" />
        <circle cx={30} cy={36} r={9} fill={RAMP.gold.base} />
        <circle cx={30} cy={36} r={3.4} fill={P.ivory} />
        <path d="M36 28 A8 8 0 0 0 24 29" fill="none" stroke={RAMP.gold.hi} strokeWidth={sw(1.6)} />
        <path d="M44 22 L62 40 L56 54 L42 50 Z" fill={P.kraft} />
        <circle cx={46} cy={30} r={2} fill={P.ivory} strokeWidth={sw(1.2)} />
        {tag && !fi.mini ? <text x={53} y={46} fontSize={6} textAnchor="middle" fill={INK} stroke="none" fontFamily="var(--font-hand)">{tag}</text> : null}
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ lever */

/** Brass-handled lever in a slotted plate. The arm is a class-addressable group (np-lever__arm). viewBox 0 0 80 120, default 80 px. */
export function Lever({ pulled = false, ...p }: PropSvgProps & { pulled?: boolean }) {
  const fi = frameInfo(p, 80, 120, 80);
  const sw = fi.sw;
  const a = pulled ? 62 : -62;
  return (
    <PropFrame name="lever" vb={[80, 120]} def={80} mods={pulled ? 'np-lever--pulled' : undefined} {...p}>
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <rect x={14} y={50} width={52} height={64} rx={4} fill={P.walnut} />
        <rect x={18} y={54} width={44} height={56} rx={2} fill="none" stroke={P.saddle} strokeWidth={sw(1.2)} />
        <path d="M24 70 A22 22 0 0 1 56 70" fill="none" strokeWidth={sw(1.4)} />
        <g className="np-lever__arm" style={{ transformOrigin: '40px 82px', transformBox: 'view-box', transform: `rotate(${a}deg)` }}>
          <rect x={37} y={22} width={6} height={60} fill={P.aged} />
          <circle cx={40} cy={18} r={11} fill={P.red} />
          <path d="M33 14 A8 8 0 0 1 40 10" fill="none" stroke={P.brick} strokeWidth={sw(2)} />
        </g>
        <circle cx={40} cy={82} r={8} fill={RAMP.gold.base} />
        <circle cx={40} cy={82} r={2.4} fill={RAMP.gold.lo} strokeWidth={sw(1)} />
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ candle */

/** Candle in a brass dish. The flame (np-candle__flame) flickers by CSS class only when lit. viewBox 0 0 50 100, default 50 px. */
export function Candle({ lit = true, ...p }: PropSvgProps & { lit?: boolean }) {
  const fi = frameInfo(p, 50, 100, 50);
  const sw = fi.sw;
  return (
    <PropFrame name="candle" vb={[50, 100]} def={50} mods={lit ? 'np-candle--lit' : 'np-candle--snuffed'} {...p}>
      <ContactShadow cx={26} cy={95} rx={20} ry={3.4} />
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M6 88 C6 94 12 94 25 94 C38 94 44 94 44 88 L40 80 H10 Z" fill={RAMP.gold.base} />
        <path d="M10 82 H24" stroke={RAMP.gold.hi} />
        <path d="M17 80 L17 38 H33 L33 80 Z" fill={P.snow} />
        <path d="M20 42 V78" stroke={P.aged} strokeWidth={sw(3)} />
        <path d="M33 44 C36 48 36 52 33 54" fill="none" strokeWidth={sw(1.4)} />
        <path d="M25 38 V32" strokeWidth={sw(1.6)} />
      </g>
      {lit ? (
        <g className={cx('np-candle__flame')} style={{ transformOrigin: '25px 32px', transformBox: 'view-box' }}>
          <path d="M25 8 C32 18 33 26 25 31 C17 26 18 18 25 8 Z" fill={P.goldHi} stroke={INK} strokeWidth={sw(1.6)} strokeLinejoin="round" />
          <path d="M25 19 C28 23 28 27 25 29 C22 27 22 23 25 19 Z" fill={P.red} />
        </g>
      ) : (
        <path d="M24 28 C20 20 28 14 24 6 M26 20 C30 14 24 10 28 2" fill="none" stroke={P.aged} strokeWidth={sw(1.4)} strokeLinecap="round" />
      )}
    </PropFrame>
  );
}
void f2;
