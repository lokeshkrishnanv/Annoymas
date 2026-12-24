import { memo } from 'react';
import { useSvgId } from '../../svgId';
import { C, CabBulb, ContactShadow, INK, InkStar, Screw } from './parts';

/*
 * Cabinet 1, THE CHIMNEY DROP (spec 8.3 Identity): a tall upright with an arched pediment and a
 * gold-framed window onto a night rooftop (pine sky, ink stars, snowy rooftops and chimney pots),
 * Tinsel's kraft burlap sack, a score odometer, the coin plate and a side lever.
 * viewBox 380 x 630. HTML overlays (name board, coin key, coin return, loader) use CHIMNEY_ANCHORS.
 */

export const CHIMNEY_VIEW = { w: 380, h: 630 };

/** Overlay anchors in viewBox units (convert to % of the cabinet box). */
export const CHIMNEY_ANCHORS = {
  board: { x: 70, y: 82, w: 220, h: 92 },
  window: { x: 62, y: 200, w: 236, h: 216 },
  key: { x: 180, y: 530 },
  cup: { x: 263, y: 528 },
};

const BULBS = [-75, -50, -25, 0, 25, 50, 75].map((a) => {
  const r = (a * Math.PI) / 180;
  return { x: 180 + 138 * Math.sin(r), y: 172 - 132 * Math.cos(r) };
});

export const ChimneyCabinetArt = memo(function ChimneyCabinetArt() {
  const clip = useSvgId('arc-chim-win');
  const W = CHIMNEY_ANCHORS.window;
  return (
    <svg className="arc-cab__art" viewBox={`0 0 ${CHIMNEY_VIEW.w} ${CHIMNEY_VIEW.h}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <rect x={W.x} y={W.y} width={W.w} height={W.h} />
        </clipPath>
      </defs>
      <ContactShadow cx={180} cy={619} rx={170} ry={8} />

      {/* fills plate, misregistered */}
      <g transform="translate(1.3 1)">
        <path d="M24 160 C24 70 96 24 180 24 C264 24 336 70 336 160 V604 H24 Z" fill={C.walnut} />
        <path d="M306 604 V160 C306 112 288 82 262 62 L272 50 C312 78 336 116 336 160 V604 Z" fill={C.umber} />
        <path d="M56 172 C56 100 112 60 180 60 C248 60 304 100 304 172 Z" fill={C.burgundy} />
        <rect x="52" y="190" width="256" height="236" fill={C.gold} />
        <rect x="96" y="438" width="168" height="46" fill={C.gold} />
        <rect x="70" y="498" width="220" height="94" fill={C.gold} />
        <rect x="18" y="596" width="324" height="16" fill={C.umber} />
      </g>
      <path d="M306 604 V160 C306 112 288 82 262 62 L272 50 C312 78 336 116 336 160 V604 Z" fill="url(#np-hatch-ink)" opacity=".35" />

      {/* grain */}
      <g fill="none" stroke={C.umber} strokeWidth="1.3" strokeLinecap="round" opacity=".75">
        <path d="M40 210 C44 300 36 380 42 470 C46 530 40 560 44 590" />
        <path d="M290 300 C286 380 294 450 288 520 C286 560 292 580 290 592" />
        <path d="M44 172 C50 160 60 150 66 146" />
      </g>
      {/* pediment inner rule */}
      <path d="M72 172 C72 112 120 76 180 76 C240 76 288 112 288 172" fill="none" stroke={C.goldLo} strokeWidth="2" />

      {/* window scene: night rooftop */}
      <g clipPath={`url(#${clip})`}>
        <rect x={W.x} y={W.y} width={W.w} height={W.h} fill={C.pine} />
        <path d={`M${W.x} ${W.y} h${W.w} v70 h-${W.w} Z`} fill="url(#np-hatch-pine)" opacity=".5" />
        <circle cx="258" cy="236" r="14" fill={C.snow} />
        <circle cx="265" cy="231" r="12" fill={C.pine} />
        <InkStar x={92} y={228} s={4.5} />
        <InkStar x={150} y={214} s={3} />
        <InkStar x={214} y={240} s={4} />
        <InkStar x={118} y={262} s={3} fill={C.snow} />
        <InkStar x={238} y={276} s={3} fill={C.snow} />
        {/* falling items */}
        <g transform="rotate(14 146 276)">
          <rect x="135" y="266" width="22" height="20" fill={C.red} stroke={INK} strokeWidth="1.6" />
          <path d="M146 266 V286 M135 275 H157" stroke={C.goldHi} strokeWidth="3" />
          <path d="M146 266 C140 258 136 262 142 266 M146 266 C152 258 156 262 150 266" fill="none" stroke={INK} strokeWidth="1.3" />
        </g>
        <g transform="rotate(-12 206 312)">
          <rect x="197" y="304" width="18" height="16" fill={C.gold} stroke={INK} strokeWidth="1.5" />
          <path d="M206 304 V320" stroke={C.red} strokeWidth="3" />
        </g>
        <path d="M104 312 C100 304 110 298 116 302 C124 300 128 310 122 316 C118 322 106 320 104 312 Z" fill={INK} />
        <path d="M108 306 L112 304" stroke={C.walnut} strokeWidth="1.2" strokeLinecap="round" />
        {/* motion strokes */}
        <path d="M146 250 V240 M140 252 V246 M152 252 V246" stroke={C.ice} strokeWidth="1.4" strokeLinecap="round" />

        {/* rooftops and chimney pots */}
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M58 420 V378 L90 356 L122 378 V420 Z" fill={C.umber} />
          <path d="M118 420 V388 H178 V420 Z" fill={C.walnut} />
          <path d="M174 420 V368 L208 344 L242 368 V420 Z" fill={C.umber} />
          <path d="M238 420 V384 H302 V420 Z" fill={C.walnut} />
          <rect x="96" y="344" width="11" height="18" fill={C.red} />
          <rect x="216" y="330" width="11" height="20" fill={C.red} />
          <rect x="270" y="370" width="10" height="16" fill={C.red} />
        </g>
        <g fill="none" stroke={C.snow} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 378 L90 357 L120 378" />
          <path d="M120 389 H176" />
          <path d="M176 368 L208 345 L240 368" />
          <path d="M240 385 H300" />
          <path d="M96 344 H107 M216 330 H227 M270 370 H280" />
        </g>
        <g fill={C.goldHi} stroke={INK} strokeWidth="1.2">
          <rect x="82" y="388" width="10" height="11" />
          <rect x="138" y="398" width="10" height="10" />
          <rect x="200" y="380" width="10" height="11" />
          <rect x="258" y="396" width="10" height="10" />
        </g>
        {/* the kraft sack on the middle roof */}
        <g>
          <path d="M136 388 C132 372 140 360 150 356 L170 356 C180 360 188 372 184 388 Z" fill={C.kraft} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M136 388 C132 372 140 360 150 356 L170 356 C180 360 188 372 184 388 Z" fill="url(#np-hatch-fine)" opacity=".35" />
          <path d="M148 358 C154 352 166 352 172 358" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M158 354 C152 346 148 350 152 355 M162 354 C168 346 172 350 168 355" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <rect x="168" y="368" width="9" height="9" fill={C.aged} stroke={INK} strokeWidth="1.2" transform="rotate(8 172 372)" />
        </g>
        {/* glass glint */}
        <path d="M76 236 C80 222 90 212 104 206" fill="none" stroke={C.snow} strokeWidth="5" strokeLinecap="round" opacity=".55" />
      </g>

      {/* line plate */}
      <g fill="none" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <path d="M24 160 C24 70 96 24 180 24 C264 24 336 70 336 160 V604 H24 Z" strokeWidth="3" />
        <path d="M306 604 V160 C306 120 292 92 270 70" strokeWidth="1.6" />
        <path d="M56 172 C56 100 112 60 180 60 C248 60 304 100 304 172 Z" strokeWidth="2.5" />
        <rect x="52" y="190" width="256" height="236" strokeWidth="2.5" />
        <rect x={W.x} y={W.y} width={W.w} height={W.h} strokeWidth="2" />
        <rect x="96" y="438" width="168" height="46" strokeWidth="2.2" />
        <rect x="70" y="498" width="220" height="94" strokeWidth="2.2" />
        <rect x="18" y="596" width="324" height="16" strokeWidth="2.5" />
      </g>
      {/* brass bevels */}
      <path d="M54 424 V192 H306" fill="none" stroke={C.goldHi} strokeWidth="2.5" />
      <path d="M306 192 V424 H54" fill="none" stroke={C.goldLo} strokeWidth="2.5" />
      <path d="M98 482 V440 H262" fill="none" stroke={C.goldHi} strokeWidth="2" />
      <path d="M72 590 V500 H288" fill="none" stroke={C.goldHi} strokeWidth="2" />
      <path d="M288 500 V590 H72" fill="none" stroke={C.goldLo} strokeWidth="2" />

      {/* odometer wheels */}
      {['0', '1', '4', '0'].map((d, i) => (
        <g key={i}>
          <rect x={112 + i * 36} y="443" width="30" height="36" fill={C.snow} stroke={INK} strokeWidth="1.6" />
          <path d={`M${112 + i * 36} 461 H${142 + i * 36}`} stroke={C.aged} strokeWidth="1" />
          <text x={127 + i * 36} y="470" textAnchor="middle" fontFamily="Libre Franklin, Arial, sans-serif" fontWeight="700" fontSize="23" fill={INK}>
            {d}
          </text>
        </g>
      ))}

      {/* coin plate: slit, engraving, return cup */}
      <rect x="86" y="510" width="10" height="40" rx="4" fill={C.night} stroke={INK} strokeWidth="1.5" />
      <path d="M85 553 H97" stroke={C.goldHi} strokeWidth="1.5" />
      <path d="M244 510 H282 V548 C282 554 244 554 244 548 Z" fill={C.night} stroke={INK} strokeWidth="1.6" />
      <path d="M242 510 H284 V516 H242 Z" fill={C.goldLo} stroke={INK} strokeWidth="1.4" />
      <Screw x={78} y={506} a={40} />
      <Screw x={282} y={506} a={-30} />
      <Screw x={78} y={584} a={10} />
      <Screw x={282} y={584} a={70} />
      <Screw x={60} y={198} a={20} />
      <Screw x={300} y={198} a={-60} />
      <Screw x={60} y={418} a={80} />
      <Screw x={300} y={418} a={35} />

      {/* side lever */}
      <path d="M336 300 H358 V346" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M336 300 H358 V346" fill="none" stroke={C.gold} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="358" cy="358" r="12" fill={C.red} stroke={INK} strokeWidth="2.2" />
      <ellipse cx="354" cy="353" rx="4" ry="2.4" fill={C.snow} opacity=".65" transform="rotate(-30 354 353)" />

      {/* pediment bulbs (chase on hover) */}
      {BULBS.map((b, i) => (
        <CabBulb key={i} x={b.x} y={b.y} i={i} />
      ))}
    </svg>
  );
});
