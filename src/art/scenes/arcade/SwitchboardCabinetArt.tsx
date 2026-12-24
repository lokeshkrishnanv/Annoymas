import { memo } from 'react';
import { C, CabBulb, ContactShadow, EnamelDot, INK, Screw } from './parts';

/*
 * Cabinet 2, THE SWITCHBOARD OF DOOM (spec 8.3 Identity): a wide, low telephone-exchange console
 * with a brass panel of round enamel buttons (red, forest, snow, burgundy, Frost) and paper label slips,
 * dangling patch cords, 5 round lamps on top (rounds), 5 small red lamps (mistakes), a bell,
 * and the typed card in its brass holder. viewBox 470 x 500.
 */

export const SWITCHBOARD_VIEW = { w: 470, h: 500 };

export const SWITCHBOARD_ANCHORS = {
  board: { x: 48, y: 40, w: 374, h: 68 },
  window: { x: 60, y: 128, w: 350, h: 190 },
  key: { x: 338, y: 366 },
  cup: { x: 404, y: 360 },
};

const BUTTONS: Array<{ fill: string; slip: string }> = [
  { fill: C.red, slip: 'SAVE' },
  { fill: C.forest, slip: 'XMAS' },
  { fill: C.snow, slip: 'DO NOT' },
  { fill: C.burgundy, slip: 'PRESS' },
  { fill: C.ice, slip: 'TRUST' },
];

export const SwitchboardCabinetArt = memo(function SwitchboardCabinetArt() {
  return (
    <svg className="arc-cab__art" viewBox={`0 0 ${SWITCHBOARD_VIEW.w} ${SWITCHBOARD_VIEW.h}`} aria-hidden="true" focusable="false">
      <ContactShadow cx={235} cy={492} rx={226} ry={7} />

      {/* legs */}
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M44 444 H70 L66 478 H48 Z" fill={C.walnut} />
        <path d="M400 444 H426 L422 478 H404 Z" fill={C.umber} />
        <rect x="44" y="476" width="26" height="7" fill={C.gold} />
        <rect x="400" y="476" width="26" height="7" fill={C.gold} />
      </g>

      {/* fills plate */}
      <g transform="translate(1.3 1)">
        <path d="M36 112 H434 L458 430 H12 Z" fill={C.walnut} />
        <path d="M404 112 H434 L458 430 H426 Z" fill={C.umber} />
        <rect x="40" y="34" width="390" height="78" fill={C.burgundy} />
        <rect x="60" y="128" width="350" height="190" fill={C.gold} />
        <rect x="6" y="430" width="458" height="16" fill={C.umber} />
      </g>
      <path d="M404 112 H434 L458 430 H426 Z" fill="url(#np-hatch-ink)" opacity=".35" />
      <g fill="none" stroke={C.umber} strokeWidth="1.3" strokeLinecap="round" opacity=".75">
        <path d="M30 330 C110 326 170 338 250 332 C300 328 350 336 440 330" />
        <path d="M24 404 C90 398 160 410 240 404 C320 398 380 410 450 402" />
      </g>

      {/* lamp stems and the bell */}
      <g stroke={INK} strokeWidth="1.6">
        {[115, 175, 235, 295, 355].map((x) => (
          <rect key={x} x={x - 3} y="24" width="6" height="12" fill={C.goldLo} />
        ))}
      </g>
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M398 34 A15 15 0 0 1 428 34 Z" fill={C.gold} />
        <path d="M404 30 A10 10 0 0 1 414 22" fill="none" stroke={C.goldHi} strokeWidth="2.4" />
        <circle cx="413" cy="17" r="3" fill={C.red} />
      </g>

      {/* header board rules */}
      <rect x="48" y="42" width="374" height="62" fill="none" stroke={C.goldLo} strokeWidth="2" />

      {/* brass panel bevel and screws */}
      <path d="M62 316 V130 H408" fill="none" stroke={C.goldHi} strokeWidth="2.5" />
      <path d="M408 130 V316 H62" fill="none" stroke={C.goldLo} strokeWidth="2.5" />
      <Screw x={70} y={138} a={20} />
      <Screw x={400} y={138} a={-40} />
      <Screw x={70} y={308} a={65} />
      <Screw x={400} y={308} a={10} />

      {/* enamel buttons with label slips */}
      {BUTTONS.map((b, i) => {
        const x = 100 + i * 62;
        return (
          <g key={b.slip}>
            <EnamelDot x={x} y={178} r={18} fill={b.fill} />
            <rect x={x - 25} y="206" width="50" height="17" fill={C.gold} stroke={INK} strokeWidth="1.3" />
            <rect x={x - 22} y="208.5" width="44" height="12" fill={C.aged} />
            <text x={x} y="218" textAnchor="middle" fontFamily="Special Elite, Courier New, monospace" fontSize="9.5" fill={INK}>
              {b.slip}
            </text>
          </g>
        );
      })}
      {/* mistake lamps */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx="392" cy={160 + i * 28} r="5.5" fill={i === 0 ? C.red : C.velvetLo} stroke={INK} strokeWidth="1.4" />
      ))}
      <path d="M392 164 V264" stroke={INK} strokeWidth="0.8" opacity=".4" />

      {/* jacks */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <circle cx={96 + i * 33} cy="256" r="7" fill={C.goldHi} stroke={INK} strokeWidth="1.4" />
          <circle cx={96 + i * 33} cy="256" r="3.4" fill={C.night} />
        </g>
      ))}
      {/* patch cords: path twice, cocoa under colour */}
      <g fill="none" strokeLinecap="round">
        <path d="M96 256 C92 340 222 344 228 256" stroke={INK} strokeWidth="8" />
        <path d="M96 256 C92 340 222 344 228 256" stroke={C.red} strokeWidth="4" />
        <path d="M162 256 C150 368 318 360 327 256" stroke={INK} strokeWidth="8" />
        <path d="M162 256 C150 368 318 360 327 256" stroke={C.forest} strokeWidth="4" />
        <path d="M261 256 C270 316 356 330 360 256" stroke={INK} strokeWidth="8" />
        <path d="M261 256 C270 316 356 330 360 256" stroke={C.gold} strokeWidth="4" />
      </g>

      {/* typed card in its brass holder */}
      <g transform="rotate(-2 152 368)">
        <rect x="70" y="340" width="166" height="58" fill={C.gold} stroke={INK} strokeWidth="1.8" />
        <rect x="78" y="347" width="150" height="44" fill={C.aged} stroke={INK} strokeWidth="1.2" />
        <text x="153" y="366" textAnchor="middle" fontFamily="Special Elite, Courier New, monospace" fontSize="12.5" fill={INK}>
          PRESS SAVE
        </text>
        <text x="153" y="382" textAnchor="middle" fontFamily="Special Elite, Courier New, monospace" fontSize="12.5" fill={INK}>
          CHRISTMAS.
        </text>
        <path d="M78 347 l9 0 l-9 9 Z M228 347 l-9 0 l9 9 Z M78 391 l9 0 l-9 -9 Z M228 391 l-9 0 l9 -9 Z" fill={C.goldHi} stroke={INK} strokeWidth=".9" />
      </g>

      {/* coin plate */}
      <rect x="262" y="334" width="162" height="92" fill={C.gold} stroke={INK} strokeWidth="2" />
      <path d="M264 424 V336 H422" fill="none" stroke={C.goldHi} strokeWidth="2" />
      <path d="M422 336 V424 H264" fill="none" stroke={C.goldLo} strokeWidth="2" />
      <rect x="276" y="346" width="9" height="34" rx="4" fill={C.night} stroke={INK} strokeWidth="1.4" />
      <path d="M388 344 H420 V376 C420 382 388 382 388 376 Z" fill={C.night} stroke={INK} strokeWidth="1.5" />
      <path d="M386 344 H422 V350 H386 Z" fill={C.goldLo} stroke={INK} strokeWidth="1.3" />

      {/* line plate */}
      <g fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <path d="M36 112 H434 L458 430 H12 Z" strokeWidth="3" />
        <path d="M404 112 L426 430" strokeWidth="1.6" />
        <rect x="40" y="34" width="390" height="78" strokeWidth="2.6" />
        <rect x="60" y="128" width="350" height="190" strokeWidth="2.4" />
        <rect x="6" y="430" width="458" height="16" strokeWidth="2.5" />
      </g>

      {/* round lamps on top */}
      {[115, 175, 235, 295, 355].map((x, i) => (
        <CabBulb key={x} x={x} y={18} r={8} i={i} />
      ))}
    </svg>
  );
});
