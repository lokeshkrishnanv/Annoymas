import type { ReactNode } from 'react';
import { mulberry32, seedOf } from '../geometry';
import { useSvgId } from '../svgId';
import type { IconId } from '../icons/ids';
import { INK, P, RAMP, FONT } from './palette';
import { PropFrame, ContactShadow, f2, frameInfo, useHatch, type PropSvgProps } from './frame';

/*
 * Paper and tin things: envelope, pillar box, gingerbread tin and cookie, sock, medal, bauble,
 * garland, printer's device.
 */

/* ------------------------------------------------------------------ envelope */

export interface EnvelopeProps extends PropSvgProps {
  sealed?: boolean;
  /** Red and ice airmail border. */
  airmail?: boolean;
  /** Flap open (letter peeking) when false and open. */
  open?: boolean;
}

/** Envelope, viewBox 0 0 120 80, default 120 px. Groups: np-envelope__flap, np-envelope__seal. */
export function Envelope({ sealed = true, airmail = false, open = false, ...p }: EnvelopeProps) {
  const fi = frameInfo(p, 120, 80, 120);
  const h = useHatch(p.standalone);
  const sw = fi.sw;
  return (
    <PropFrame name="envelope" vb={[120, 80]} def={120} {...p}>
      <ContactShadow cx={62} cy={76} rx={50} ry={3} />
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round">
        {open ? <path d="M14 36 L20 10 H100 L106 36 Z" fill={P.snow} /> : null}
        <rect x={6} y={14} width={108} height={60} fill={P.buff} />
        {airmail ? <rect x={6} y={14} width={108} height={60} fill={h.url('airmail')} stroke="none" /> : null}
        {airmail ? <rect x={11} y={19} width={98} height={50} fill={P.buff} strokeWidth={sw(1)} /> : null}
        <path d="M6 74 L48 44 M114 74 L72 44" fill="none" strokeWidth={sw(1.4)} />
        <g className="np-envelope__flap">
          {open ? <path d="M6 14 L60 -2 L114 14 Z" fill={P.aged} /> : <path d="M6 14 L60 52 L114 14 Z" fill={P.aged} />}
        </g>
        {!open && !fi.mini ? <path d="M12 18 L60 46 L108 18" fill="none" stroke={P.kraft} strokeWidth={sw(0.8)} /> : null}
        {sealed && !open ? (
          <g className="np-envelope__seal">
            <circle cx={60} cy={50} r={9} fill={P.burgundy} />
            <path d="M52.5 46 A8 8 0 0 1 58 42" fill="none" stroke={P.velvetHi} strokeWidth={sw(1.8)} strokeLinecap="round" />
            <circle cx={60} cy={50} r={5} fill="none" stroke={P.velvetLo} strokeWidth={sw(1.2)} />
          </g>
        ) : null}
      </g>
      {h.defs()}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ pillar box */

/** Red pillar post box with a gold crown cap and POST slot. viewBox 0 0 80 130, default 80 px. */
export function PillarBox(p: PropSvgProps) {
  const fi = frameInfo(p, 80, 130, 80);
  const h = useHatch(p.standalone);
  const sw = fi.sw;
  return (
    <PropFrame name="pillarbox" vb={[80, 130]} def={80} {...p}>
      <ContactShadow cx={42} cy={125} rx={30} ry={4} />
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <rect x={10} y={114} width={60} height={10} fill={P.walnut} />
        <path d="M14 114 V44 H66 V114 Z" fill={P.red} />
        {!fi.mini ? <path d="M54 46 V112 H64 V46 Z" fill={h.url('ink')} opacity={0.35} stroke="none" /> : null}
        <path d="M17 46 V112" stroke={P.brick} strokeWidth={sw(2.4)} />
        <path d="M8 44 C8 14 20 8 40 8 C60 8 72 14 72 44 Z" fill={P.red} />
        <path d="M14 38 C14 22 22 14 32 12" fill="none" stroke={P.brick} strokeWidth={sw(2.6)} />
        <circle cx={40} cy={6} r={4} fill={RAMP.gold.base} />
        <rect x={20} y={56} width={40} height={9} rx={1.5} fill={P.night} />
        <rect x={18} y={76} width={44} height={16} fill={RAMP.gold.base} />
        {!fi.mini ? <text x={40} y={88} fontSize={11} textAnchor="middle" fill={INK} stroke="none" fontFamily={FONT.fellSc}>POST</text> : null}
      </g>
      {h.defs()}
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ gingerbread tin */

/** Burgundy tin with gold rims and an embossed ring of text. viewBox 0 0 120 100, default 120 px. */
export function GingerbreadTin({ lidOff = false, ...p }: PropSvgProps & { lidOff?: boolean }) {
  const fi = frameInfo(p, 120, 100, 120);
  const sw = fi.sw;
  const id = useSvgId('tin');
  return (
    <PropFrame name="tin" vb={[120, 100]} def={120} {...p}>
      <ContactShadow cx={62} cy={94} rx={50} ry={4} />
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round">
        <path d="M12 52 H108 V84 C108 92 96 94 60 94 C24 94 12 92 12 84 Z" fill={P.velvetLo} />
        <path d="M12 52 H108 V58 H12 Z" fill={RAMP.gold.base} />
        <path d="M12 84 C12 92 24 94 60 94" fill="none" />
        {lidOff ? (
          <ellipse cx={60} cy={52} rx={48} ry={8} fill={P.umber} />
        ) : (
          <>
            <path d="M8 52 V34 C8 26 30 22 60 22 C90 22 112 26 112 34 V52 C112 58 90 62 60 62 C30 62 8 58 8 52 Z" fill={P.burgundy} />
            <ellipse cx={60} cy={34} rx={52} ry={10} fill={P.burgundy} />
            <ellipse cx={60} cy={34} rx={52} ry={10} fill="none" stroke={RAMP.gold.base} strokeWidth={sw(3)} />
            <path d="M10 52 C10 58 32 62 60 62 C88 62 110 58 110 52" fill="none" stroke={RAMP.gold.base} strokeWidth={sw(3)} />
            <path d="M14 30 C22 25 40 23 54 23" fill="none" stroke={P.velvetHi} strokeWidth={sw(2.2)} />
            <defs>
              <path id={`${id}-ring`} d="M22 34 C22 29 40 26 60 26 C80 26 98 29 98 34 C98 39 80 42 60 42 C40 42 22 39 22 34" />
            </defs>
            {!fi.mini ? (
              <text fontSize={5.4} fill={RAMP.gold.hi} stroke="none" fontFamily={FONT.fellSc} letterSpacing={0.5}>
                <textPath href={`#${id}-ring`}>FINEST NORTH POLE GINGERBREAD · EST. 1725</textPath>
              </text>
            ) : null}
            <ellipse cx={60} cy={34} rx={14} ry={4.6} fill={P.velvetLo} strokeWidth={sw(1.2)} />
          </>
        )}
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ gingerbread cookie */

/** Gingerbread person with icing buttons; `bitten` takes a bite from the arm. viewBox 0 0 80 96, default 72 px. */
export function GingerbreadCookie({ bitten = false, ...p }: PropSvgProps & { bitten?: boolean }) {
  const fi = frameInfo(p, 80, 96, 72);
  const sw = fi.sw;
  const body =
    'M40 6 C50 6 54 14 52 22 C50 26 48 28 52 30 L68 28 C76 28 78 38 70 40 L58 46 C60 54 62 62 66 78 C68 88 58 90 52 82 L40 66 L28 82 C22 90 12 88 14 78 C18 62 20 54 22 46 L10 40 C2 38 4 28 12 28 L28 30 C32 28 30 26 28 22 C26 14 30 6 40 6 Z';
  const id = useSvgId('cookie');
  return (
    <PropFrame name="cookie" vb={[80, 96]} def={72} {...p}>
      <defs>
        {bitten ? (
          <mask id={`${id}-m`}>
            <rect width={80} height={96} fill="#FBF6EA" />
            <circle cx={74} cy={32} r={6} fill="#2B1B12" />
            <circle cx={68} cy={28} r={5} fill="#2B1B12" />
            <circle cx={73} cy={40} r={5} fill="#2B1B12" />
          </mask>
        ) : null}
      </defs>
      <g mask={bitten ? `url(#${id}-m)` : undefined}>
        <path d={body} fill={P.saddle} stroke={INK} strokeWidth={sw(2.4)} strokeLinejoin="round" />
      </g>
      <path d="M30 16 C32 11 36 9 40 9" fill="none" stroke={P.kraft} strokeWidth={sw(2.2)} strokeLinecap="round" />
      {!fi.mini ? (
        <g fill="none" stroke={P.snow} strokeWidth={sw(2)} strokeLinecap="round">
          <path d="M16 33 C18 31 22 31 24 33 M56 33 C58 31 62 31 64 33" />
          <path d="M34 20 H34.1 M46 20 H46.1" strokeWidth={sw(3.2)} />
          <path d="M34 26 C37 29 43 29 46 26" strokeWidth={sw(1.6)} />
        </g>
      ) : null}
      <g fill={P.red}>
        <circle cx={40} cy={40} r={2.6} />
        <circle cx={40} cy={50} r={2.6} />
        <circle cx={40} cy={60} r={2.6} fill={P.forest} />
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ striped sock */

/** Striped Christmas stocking with a snow cuff and heel and toe patches. viewBox 0 0 70 100, default 60 px. */
export function StripedSock(p: PropSvgProps) {
  const fi = frameInfo(p, 70, 100, 60);
  const sw = fi.sw;
  const id = useSvgId('sock');
  const d = 'M16 10 H46 V56 C46 62 52 66 60 70 C68 76 66 90 52 90 C38 90 18 86 16 66 Z';
  return (
    <PropFrame name="sock" vb={[70, 100]} def={60} {...p}>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect x={10} y={10} width={60} height={90} fill={P.snow} />
        {[22, 38, 54, 70].map((y) => (
          <rect key={y} x={10} y={y} width={60} height={8} fill={y % 32 === 22 ? P.red : P.forest} />
        ))}
        <path d="M44 66 C50 70 66 70 66 86 L50 92 Z" fill={P.red} />
        <path d="M16 70 L18 88 L40 92 L32 74 Z" fill={P.red} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={sw(2.2)} strokeLinejoin="round" />
      <rect x={13} y={4} width={36} height={14} rx={3} fill={P.snow} stroke={INK} strokeWidth={sw(2)} />
      {!fi.mini ? <path d="M16 12 H46" stroke={P.ice} strokeWidth={sw(1.6)} strokeDasharray="3 3" /> : null}
      <path d="M44 2 C44 -2 52 -2 52 4" fill="none" stroke={INK} strokeWidth={sw(1.8)} />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ medal */

export interface MedalProps extends PropSvgProps {
  variant?: 'brass' | 'tin';
  /** An Icon id drawn inside (needs ArtDefs mounted), or a small drawn node. Default: a star. */
  emblem?: IconId | ReactNode;
  /** Dimmed placeholder for an unearned medal. */
  locked?: boolean;
}

/** Medal on a ribbon, viewBox 0 0 78 96, default 78 px (legible at 48). */
export function Medal({ variant = 'brass', emblem, locked = false, ...p }: MedalProps) {
  const fi = frameInfo(p, 78, 96, 78);
  const sw = fi.sw;
  const ramp = variant === 'tin' ? { base: P.aged, hi: P.snow, lo: P.kraft } : RAMP.gold;
  const em =
    typeof emblem === 'string' ? (
      <svg x={25} y={42} width={28} height={28} viewBox="0 0 24 24" aria-hidden="true">
        <use href={`#i-${emblem}`} />
      </svg>
    ) : emblem ? (
      <g>{emblem}</g>
    ) : (
      <path d="M39 44 L43 53 L53 54 L45.5 60.5 L48 70 L39 65 L30 70 L32.5 60.5 L25 54 L35 53 Z" fill={ramp.lo} stroke={INK} strokeWidth={sw(1.4)} strokeLinejoin="round" />
    );
  return (
    <PropFrame name="medal" vb={[78, 96]} def={78} mods={locked ? 'np-medal--locked' : undefined} {...p}>
      <g opacity={locked ? 0.5 : 1} stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round">
        <path d="M22 0 H40 L46 34 H30 Z" fill={P.red} />
        <path d="M40 0 H56 L48 34 H46 Z" fill={P.burgundy} />
        <path d="M30 34 H46 V40 H30 Z" fill={ramp.lo} strokeWidth={sw(1.4)} />
        <circle cx={39} cy={62} r={29} fill={ramp.base} />
        <circle cx={39} cy={62} r={23} fill="none" stroke={ramp.lo} strokeWidth={sw(1.6)} />
        <path d="M16 56 A24 24 0 0 1 32 40" fill="none" stroke={ramp.hi} strokeWidth={sw(3)} strokeLinecap="round" />
        {em}
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ bauble */

export interface BaubleProps extends PropSvgProps {
  colour?: 'red' | 'gold' | 'forest' | 'burgundy' | 'ice';
  cracked?: boolean;
  /** Shattered: a few shards and the cap. */
  shards?: boolean;
}

/** Glass bauble with brass cap and a snow glint. viewBox 0 0 60 76, default 56 px. */
export function Bauble({ colour = 'red', cracked = false, shards = false, ...p }: BaubleProps) {
  const fi = frameInfo(p, 60, 76, 56);
  const sw = fi.sw;
  const r = colour === 'ice' ? RAMP.frost : RAMP[colour];
  const rnd = mulberry32(seedOf('shards'));
  if (shards) {
    return (
      <PropFrame name="bauble" vb={[60, 76]} def={56} mods="np-bauble--shards" {...p}>
        <g stroke={INK} strokeWidth={sw(1.8)} strokeLinejoin="round">
          <rect x={24} y={6} width={12} height={8} rx={1} fill={RAMP.gold.base} />
          {[
            'M10 62 L22 54 L26 68 Z',
            'M30 70 L44 58 L50 70 Z',
            'M14 48 L24 42 L22 52 Z',
            'M44 46 L54 52 L46 56 Z',
            'M32 52 L38 46 L40 56 Z',
          ].map((d, i) => (
            <path key={i} d={d} fill={i % 2 ? r.hi : r.base} transform={`rotate(${f2(rnd() * 20 - 10)} 30 60)`} />
          ))}
        </g>
      </PropFrame>
    );
  }
  return (
    <PropFrame name="bauble" vb={[60, 76]} def={56} mods={cracked ? 'np-bauble--cracked' : undefined} {...p}>
      <g stroke={INK} strokeWidth={sw(2)} strokeLinejoin="round" strokeLinecap="round">
        <path d="M30 2 V8" fill="none" />
        <rect x={23} y={7} width={14} height={9} rx={1.5} fill={RAMP.gold.base} />
        <circle cx={30} cy={44} r={28} fill={r.base} />
        <path d="M18 56 A24 24 0 0 0 46 66" fill="none" stroke={r.lo} strokeWidth={sw(4)} />
        {!fi.mini ? <path d="M6 44 H54" fill="none" stroke={RAMP.gold.hi} strokeWidth={sw(2)} strokeDasharray="1 5" /> : null}
        <path d="M14 36 A18 18 0 0 1 26 24" fill="none" stroke={P.snow} strokeWidth={sw(3)} />
        {cracked ? <path d="M36 20 L32 32 L40 38 L34 48 L42 56 L38 66" fill="none" strokeWidth={sw(1.6)} /> : null}
      </g>
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ garland */

/** Gold bead garland with three baubles drooping between two nails. viewBox 0 0 240 90, default 240 px. */
export function Garland(p: PropSvgProps) {
  const fi = frameInfo(p, 240, 90, 240);
  const sw = fi.sw;
  const d = 'M12 10 C60 80 180 80 228 10';
  const beads: ReactNode[] = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, u = 1 - t;
    const x = u * u * u * 12 + 3 * u * u * t * 60 + 3 * u * t * t * 180 + t * t * t * 228;
    const y = u * u * u * 10 + 3 * u * u * t * 80 + 3 * u * t * t * 80 + t * t * t * 10;
    beads.push(<circle key={i} cx={f2(x) as unknown as number} cy={f2(y) as unknown as number} r={3.6} fill={RAMP.gold.base} stroke={INK} strokeWidth={sw(1.3)} />);
  }
  const bobs: Array<[number, number, string]> = [[60, 48, P.red], [120, 59, P.forest], [180, 48, P.burgundy]];
  return (
    <PropFrame name="garland" vb={[240, 90]} def={240} {...p}>
      {beads}
      {bobs.map(([x, y, c], i) => (
        <g key={i} stroke={INK} strokeWidth={sw(1.8)}>
          <path d={`M${x} ${y} V${y + 5}`} />
          <circle cx={x} cy={y + 15} r={10} fill={c} />
          <path d={`M${x - 6} ${y + 12} A7 7 0 0 1 ${x - 1} ${y + 7}`} fill="none" stroke={P.snow} strokeWidth={sw(1.8)} />
        </g>
      ))}
      <g fill={RAMP.gold.lo} stroke={INK} strokeWidth={sw(1.4)}>
        <circle cx={12} cy={10} r={4} />
        <circle cx={228} cy={10} r={4} />
      </g>
      <path d={d} fill="none" stroke="none" />
    </PropFrame>
  );
}

/* ------------------------------------------------------------------ printer's device */

/** The printer's mark: an oval with a pine, N·P·P and EST. 1725. viewBox 0 0 100 120, default 100 px. */
export function PrintersDevice({ variant = 'full', ...p }: PropSvgProps & { variant?: 'small' | 'full' }) {
  const fi = frameInfo(p, 100, 120, variant === 'small' ? 36 : 100);
  const sw = fi.sw;
  const small = variant === 'small' || fi.mini;
  return (
    <PropFrame name="device" vb={[100, 120]} def={variant === 'small' ? 36 : 100} {...p}>
      <g fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx={50} cy={60} rx={44} ry={54} strokeWidth={sw(3.2)} />
        {!small ? <ellipse cx={50} cy={60} rx={38} ry={48} strokeWidth={sw(1.2)} /> : null}
        <path d="M50 22 L66 46 H58 L72 66 H60 L76 88 H24 L40 66 H28 L42 46 H34 Z" fill={P.forest} strokeWidth={sw(2)} />
        <path d="M46 88 V98 H54 V88" fill={P.walnut} strokeWidth={sw(2)} />
        {!small ? (
          <>
            <path d="M50 14 L52 19 H48 Z" fill={RAMP.gold.base} strokeWidth={sw(1.2)} />
            <text x={50} y={84} fontSize={8} textAnchor="middle" fill={P.snow} stroke="none" fontFamily={FONT.fellSc}>N·P·P</text>
            <text x={50} y={110} fontSize={9} textAnchor="middle" fill={INK} stroke="none" fontFamily={FONT.fellSc} letterSpacing={1}>EST. 1725</text>
          </>
        ) : null}
      </g>
    </PropFrame>
  );
}
