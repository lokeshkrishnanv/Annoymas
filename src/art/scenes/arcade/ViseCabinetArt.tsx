import { memo } from 'react';
import { useSvgId } from '../../svgId';
import { C, CabBulb, ContactShadow, INK, MiniGauge, Screw } from './parts';

/*
 * Cabinet 3, THE WRAPPING VISE (spec 8.3 Identity): a mid-height cabinet topped by a Frost glass
 * bell jar over a brass turntable holding the gift, a brass 75 s timer dial, a window with the kraft
 * tape measure and the judge's score paddles, a prize-ticket slot and the vise crank.
 * viewBox 340 x 580.
 */

export const VISE_VIEW = { w: 340, h: 580 };

export const VISE_ANCHORS = {
  board: { x: 24, y: 226, w: 292, h: 54 },
  window: { x: 122, y: 298, w: 170, h: 96 },
  key: { x: 170, y: 486 },
  cup: { x: 249, y: 484 },
};

export const ViseCabinetArt = memo(function ViseCabinetArt() {
  const clip = useSvgId('arc-vise-win');
  const W = VISE_ANCHORS.window;
  return (
    <svg className="arc-cab__art" viewBox={`0 0 ${VISE_VIEW.w} ${VISE_VIEW.h}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <rect x={W.x} y={W.y} width={W.w} height={W.h} />
        </clipPath>
      </defs>
      <ContactShadow cx={170} cy={571} rx={160} ry={7} />

      {/* fills plate */}
      <g transform="translate(1.3 1)">
        <rect x="32" y="280" width="276" height="274" fill={C.walnut} />
        <rect x="284" y="280" width="24" height="274" fill={C.umber} />
        <rect x="16" y="224" width="308" height="56" fill={C.burgundy} />
        <rect x="112" y="290" width="190" height="112" fill={C.gold} />
        <rect x="70" y="452" width="200" height="92" fill={C.gold} />
        <rect x="24" y="552" width="292" height="14" fill={C.umber} />
      </g>
      <rect x="284" y="280" width="24" height="274" fill="url(#np-hatch-ink)" opacity=".35" />
      <g fill="none" stroke={C.umber} strokeWidth="1.3" strokeLinecap="round" opacity=".75">
        <path d="M46 300 C50 360 42 410 48 450 C50 500 44 520 48 546" />
        <path d="M84 410 C140 404 190 416 262 410" />
      </g>

      {/* turntable and gift */}
      <path d="M66 214 V222 C66 234 274 234 274 222 V214" fill={C.goldLo} stroke={INK} strokeWidth="2" />
      <ellipse cx="170" cy="214" rx="104" ry="12" fill={C.gold} stroke={INK} strokeWidth="2.2" />
      <path d="M80 210 C110 204 150 202 182 203" fill="none" stroke={C.goldHi} strokeWidth="2.4" strokeLinecap="round" />
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <rect x="126" y="156" width="88" height="54" fill={C.red} />
        <path d="M200 156 H214 V210 H200 Z" fill={C.burgundy} stroke="none" />
        <rect x="120" y="142" width="100" height="18" fill={C.red} />
        <path d="M122 144 H190" stroke={C.brick} strokeWidth="2.6" fill="none" />
        <rect x="164" y="142" width="12" height="68" fill={C.goldHi} />
        <path d="M170 140 C150 118 136 128 152 140 Z M170 140 C190 118 204 128 188 140 Z" fill={C.goldHi} />
      </g>

      {/* the bell jar: Frost at 30% plus one snow glint lens */}
      <path d="M72 214 C72 122 112 78 170 78 C228 78 268 122 268 214 Z" fill={C.ice} opacity=".3" />
      <path d="M72 214 C72 122 112 78 170 78 C228 78 268 122 268 214" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M94 168 C96 136 112 112 134 100" fill="none" stroke={C.snow} strokeWidth="6" strokeLinecap="round" opacity=".55" />
      <circle cx="170" cy="72" r="9" fill={C.gold} stroke={INK} strokeWidth="2" />
      <circle cx="167" cy="69" r="2.6" fill={C.goldHi} />

      {/* the judge's score paddle, left on the jar */}
      <g transform="rotate(12 292 150)">
        <path d="M292 172 V206" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M292 172 V206" stroke={C.kraft} strokeWidth="3" strokeLinecap="round" />
        <rect x="270" y="136" width="44" height="34" fill={C.snow} stroke={INK} strokeWidth="2" />
        <text x="292" y="161" textAnchor="middle" fontFamily="Ultra, Georgia, serif" fontSize="17" fill={INK}>
          3.2
        </text>
      </g>

      {/* name band rules */}
      <rect x="23" y="231" width="294" height="42" fill="none" stroke={C.goldLo} strokeWidth="2" />

      {/* timer dial (75 s) */}
      <MiniGauge x={72} y={336} r={22} needle={-30} red={false} />
      <path d="M72 312 V318" stroke={C.red} strokeWidth="2" strokeLinecap="round" />

      {/* window: tape measure and the second paddle */}
      <g clipPath={`url(#${clip})`}>
        <rect x={W.x} y={W.y} width={W.w} height={W.h} fill={C.pine} />
        <rect x={W.x} y="368" width={W.w} height="18" fill={C.kraft} stroke={INK} strokeWidth="1.5" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${W.x + 6 + i * 9.4} 368 V${i % 4 === 0 ? 378 : 373}`} stroke={INK} strokeWidth="1" />
        ))}
        <text x={W.x + 6} y="384" fontFamily="Special Elite, Courier New, monospace" fontSize="8" fill={INK}>
          0
        </text>
        <text x={W.x + 82} y="384" textAnchor="middle" fontFamily="Special Elite, Courier New, monospace" fontSize="8" fill={INK}>
          50
        </text>
        <path d={`M${W.x + 6} 368 H${W.x + 70}`} stroke={C.red} strokeWidth="2.5" />
        <path d="M188 366 L193 356 L198 366 Z" fill={C.red} stroke={INK} strokeWidth="1" />
        <g transform="rotate(-8 230 330)">
          <path d="M232 346 V366" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M232 346 V366" stroke={C.kraft} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="214" y="318" width="36" height="28" fill={C.snow} stroke={INK} strokeWidth="1.8" />
          <text x="232" y="338" textAnchor="middle" fontFamily="Ultra, Georgia, serif" fontSize="13" fill={INK}>
            0.4
          </text>
        </g>
        <path d="M134 318 C136 310 142 304 150 301" fill="none" stroke={C.snow} strokeWidth="4" strokeLinecap="round" opacity=".55" />
      </g>

      {/* ticket slot with a prize ticket sticking out */}
      <rect x="104" y="414" width="132" height="10" rx="5" fill={C.night} stroke={INK} strokeWidth="1.6" />
      <g transform="rotate(-3 170 430)">
        <rect x="142" y="418" width="56" height="26" fill={C.snow} stroke={INK} strokeWidth="1.5" />
        <path d="M146 426 H194" stroke={INK} strokeWidth="1" strokeDasharray="2 3" />
        <path d="M150 434 H188 M154 439 H182" stroke={C.red} strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* coin plate */}
      <path d="M72 542 V454 H268" fill="none" stroke={C.goldHi} strokeWidth="2" />
      <path d="M268 454 V542 H72" fill="none" stroke={C.goldLo} strokeWidth="2" />
      <rect x="86" y="464" width="9" height="36" rx="4" fill={C.night} stroke={INK} strokeWidth="1.4" />
      <path d="M232 464 H266 V496 C266 502 232 502 232 496 Z" fill={C.night} stroke={INK} strokeWidth="1.5" />
      <path d="M230 464 H268 V470 H230 Z" fill={C.goldLo} stroke={INK} strokeWidth="1.3" />
      <Screw x={78} y={460} a={30} />
      <Screw x={262} y={538} a={-50} />
      <Screw x={120} y={296} a={60} />
      <Screw x={294} y={396} a={15} />

      {/* kraft tape measure on the plinth */}
      <rect x="24" y="552" width="292" height="14" fill={C.kraft} />
      {Array.from({ length: 29 }, (_, i) => (
        <path key={i} d={`M${30 + i * 10} 552 V${i % 5 === 0 ? 561 : 557}`} stroke={INK} strokeWidth="1" />
      ))}

      {/* vise crank on the right */}
      <path d="M308 340 H330" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M308 340 H330" stroke={C.gold} strokeWidth="5" strokeLinecap="round" />
      <path d="M312 336 L314 344 M318 336 L320 344 M324 336 L326 344" stroke={C.goldLo} strokeWidth="1.2" />
      <path d="M332 312 V368" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M332 312 V368" stroke={C.gold} strokeWidth="5" strokeLinecap="round" />
      <circle cx="332" cy="306" r="10" fill={C.forest} stroke={INK} strokeWidth="2" />
      <ellipse cx="329" cy="302" rx="3.4" ry="2" fill={C.snow} opacity=".6" transform="rotate(-30 329 302)" />

      {/* line plate */}
      <g fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <rect x="32" y="280" width="276" height="274" strokeWidth="3" />
        <path d="M284 280 V554" strokeWidth="1.6" />
        <rect x="16" y="224" width="308" height="56" strokeWidth="2.6" />
        <rect x="112" y="290" width="190" height="112" strokeWidth="2.4" />
        <rect x={W.x} y={W.y} width={W.w} height={W.h} strokeWidth="1.8" />
        <rect x="70" y="452" width="200" height="92" strokeWidth="2.2" />
        <rect x="24" y="552" width="292" height="14" strokeWidth="2.4" />
      </g>

      {/* name band bulbs */}
      {[40, 300].map((x, i) => (
        <CabBulb key={x} x={x} y={252} r={6} i={i} />
      ))}
    </svg>
  );
});
