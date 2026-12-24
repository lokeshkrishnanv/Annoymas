import { memo, type CSSProperties } from 'react';
import { C, INK, MiniGauge, Screw } from './parts';
import { ARCADE_COPY } from '../../../data/copy/arcade';

/*
 * Boiler-room fittings for Tinsel's Penny Arcade (spec 8.3 Place): brass pipes with mini gauges and a
 * valve, pendant lamps with stepped light pools (spec 4.5 Light), the tin wall sign and the poster.
 * Decorative: everything is aria-hidden except the sign and poster text, which reads as part of the room.
 */

/** A pipe elbow (quarter bend), drawn twice: cocoa under brass. size px square. */
function Elbow({ flip = false, size = 44 }: { flip?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 44 44" width={size} height={size} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <path d="M44 22 H30 C24.5 22 22 24.5 22 30 V44" fill="none" stroke={INK} strokeWidth="20" />
      <path d="M44 22 H30 C24.5 22 22 24.5 22 30 V44" fill="none" stroke={C.gold} strokeWidth="14.5" />
      <path d="M44 17 H30 C21 17 17 21 17 30 V44" fill="none" stroke={C.goldHi} strokeWidth="2.4" />
    </svg>
  );
}

function Gauge({ needle, red }: { needle: number; red?: boolean }) {
  return (
    <svg viewBox="0 0 48 58" width="48" height="58" aria-hidden="true">
      <rect x="20" y="40" width="8" height="18" fill={C.gold} stroke={INK} strokeWidth="2" />
      <MiniGauge x={24} y={22} r={17} needle={needle} red={red} />
    </svg>
  );
}

function Valve() {
  return (
    <svg viewBox="0 0 52 60" width="52" height="60" aria-hidden="true">
      <rect x="22" y="38" width="8" height="22" fill={C.gold} stroke={INK} strokeWidth="2" />
      <g transform="translate(1.3 1)">
        <circle cx="26" cy="24" r="20" fill={C.red} />
      </g>
      <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round">
        <circle cx="26" cy="24" r="20" />
        <circle cx="26" cy="24" r="13" />
        <path d="M26 4 V44 M6 24 H46 M12 10 L40 38 M40 10 L12 38" strokeWidth="2" />
      </g>
      <circle cx="26" cy="24" r="13" fill="none" stroke={C.burgundy} strokeWidth="4" />
      <circle cx="26" cy="24" r="5" fill={C.gold} stroke={INK} strokeWidth="1.8" />
      <path d="M12 14 C15 9 20 6 25 5" fill="none" stroke={C.brick} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** The pipe run along the ceiling and down the walls. Positioned by arcade.css (.arc-pipes). */
export const Pipes = memo(function Pipes() {
  return (
    <div className="arc-pipes" aria-hidden="true">
      <span className="arc-pipe arc-pipe--h" />
      <span className="arc-pipe arc-pipe--v arc-pipe--left" />
      <span className="arc-pipe arc-pipe--v arc-pipe--right" />
      <span className="arc-pipe__elbow arc-pipe__elbow--left">
        <Elbow flip />
      </span>
      <span className="arc-pipe__elbow arc-pipe__elbow--right">
        <Elbow />
      </span>
      {[16, 41, 63, 86].map((x) => (
        <span key={x} className="arc-pipe__flange" style={{ left: `${x}%` }} />
      ))}
      <span className="arc-pipe__gauge" style={{ left: '27%' }}>
        <Gauge needle={30} />
      </span>
      <span className="arc-pipe__gauge arc-pipe__gauge--b" style={{ left: '74%' }}>
        <Gauge needle={108} red />
      </span>
      <span className="arc-pipe__valve" style={{ left: '52%' }}>
        <Valve />
      </span>
    </div>
  );
});

/** A pendant lamp with a brass shade and a stepped light pool (18 / 12 / 6 % Brass Highlight). */
export const PendantLamp = memo(function PendantLamp({ style }: { style?: CSSProperties }) {
  return (
    <div className="arc-lamp" style={style} aria-hidden="true">
      <span className="arc-lamp__cord" />
      <svg className="arc-lamp__shade" viewBox="0 0 64 40" width="64" height="40">
        <path d="M32 2 V8" stroke={INK} strokeWidth="2" />
        <g transform="translate(1.3 1)">
          <path d="M18 10 H46 L60 32 H4 Z" fill={C.gold} />
        </g>
        <path d="M18 10 H46 L60 32 H4 Z" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M20 13 L9 30" stroke={C.goldHi} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M44 13 L55 30" stroke={C.goldLo} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M22 32 C24 39 40 39 42 32 Z" fill={C.goldHi} stroke={INK} strokeWidth="1.8" />
      </svg>
      <span className="arc-lamp__pool arc-lamp__pool--1" />
      <span className="arc-lamp__pool arc-lamp__pool--2" />
      <span className="arc-lamp__pool arc-lamp__pool--3" />
    </div>
  );
});

/** Tin wall sign: red enamel on tin, snow wood type, four rivets, one bent corner. */
export const TinSign = memo(function TinSign({ className }: { className?: string }) {
  const [a, b, c] = ARCADE_COPY.tinSign;
  return (
    <div className={`arc-tin${className ? ` ${className}` : ''}`}>
      <span className="arc-tin__rivet arc-tin__rivet--tl" />
      <span className="arc-tin__rivet arc-tin__rivet--tr" />
      <span className="arc-tin__rivet arc-tin__rivet--bl" />
      <p className="arc-tin__text">
        <span className="arc-tin__l1">{a}</span>
        <span className="arc-tin__l1">{b}</span>
        <span className="arc-tin__l2">{c}</span>
      </p>
      <span className="arc-tin__bend" aria-hidden="true" />
    </div>
  );
});

/** Paper poster pinned with brass tacks, signed by the Management (Tinsel). */
export const ArcadePoster = memo(function ArcadePoster({ className }: { className?: string }) {
  const [l1, l2, l3] = ARCADE_COPY.poster.head;
  return (
    <div className={`arc-poster${className ? ` ${className}` : ''}`}>
      <span className="arc-poster__shadow" aria-hidden="true" />
      <div className="arc-poster__paper">
        <p className="arc-poster__head">
          <span>{l1}</span>
          <span className="arc-poster__not">{l2}</span>
          <span>{l3}</span>
        </p>
        <p className="arc-poster__by">{ARCADE_COPY.poster.by}</p>
        <p className="arc-poster__sig hand" aria-label="signed T.">
          {ARCADE_COPY.poster.initial}
        </p>
      </div>
      <span className="arc-poster__tack arc-poster__tack--l" aria-hidden="true" />
      <span className="arc-poster__tack arc-poster__tack--r" aria-hidden="true" />
    </div>
  );
});

/** Brass sub-plaque screw pair (used under the marquee). */
export function PlaqueScrews() {
  return (
    <>
      <svg className="arc-plaque__screw arc-plaque__screw--l" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
        <Screw x={5} y={5} r={3.6} a={35} />
      </svg>
      <svg className="arc-plaque__screw arc-plaque__screw--r" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
        <Screw x={5} y={5} r={3.6} a={-55} />
      </svg>
    </>
  );
}
