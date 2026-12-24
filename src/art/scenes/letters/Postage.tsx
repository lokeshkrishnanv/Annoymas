import { perforatedRect } from '../../geometry';
import { useSvgId } from '../../svgId';
import { WISHES_COPY } from '../../../data/copy/wishes';
import { C, FONT, LINE } from './palette';

/*
 * Postage for the Letters Office: the perforated Rudolph stamp ("NORTH POLE POST 25") and the circular
 * postmark with five wavy cancellation lines (spec 5.10, 8.2). Drawn locally because the props library
 * had not shipped PostageStamp and Postmark when this room was built; swap in the W1 props when they
 * land (same footprint: stamp 100 x 122, postmark 210 x 100).
 * Owner: room-wishes-office.
 */

const PERF = perforatedRect(100, 122, 3.2, 10);

/** Rudolph's head from the model sheet (spec 5.5), for the stamp vignette. */
function RudolphVignette() {
  return (
    <g transform="translate(14 22) scale(.5)">
      <g fill="none" strokeLinecap="round">
        <path d="M66 40 C62 26 60 16 52 6 M62 24 C54 22 48 18 44 12 M60 16 C64 10 66 6 66 0" stroke={C.ink} strokeWidth="9" />
        <path d="M66 40 C62 26 60 16 52 6 M62 24 C54 22 48 18 44 12 M60 16 C64 10 66 6 66 0" stroke={C.aged} strokeWidth="5.4" />
        <path d="M80 38 C82 24 88 14 98 6 M86 20 C94 20 100 16 104 10 M90 12 C88 6 88 2 90 -4" stroke={C.ink} strokeWidth="9" />
        <path d="M80 38 C82 24 88 14 98 6 M86 20 C94 20 100 16 104 10 M90 12 C88 6 88 2 90 -4" stroke={C.aged} strokeWidth="5.4" />
      </g>
      <path d="M58 150 C52 126 52 104 58 88 L84 96 C80 114 82 132 90 150 Z" fill={C.saddle} stroke={C.ink} strokeWidth="3" />
      <path d="M66 150 C64 132 66 114 72 100 L84 104 C80 120 82 136 88 150 Z" fill={C.ivory} />
      <path d="M52 50 C40 38 34 30 30 18 C44 24 54 34 60 44 Z" fill={C.saddle} stroke={C.ink} strokeWidth="2.6" />
      <path
        d="M48 66 C48 46 68 36 88 40 C106 44 116 60 126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C56 94 48 84 48 66 Z"
        fill={C.saddle}
        stroke={C.ink}
        strokeWidth="3.2"
      />
      <path d="M126 76 C134 88 130 102 116 102 C98 102 84 98 70 96 C84 92 104 92 118 88 Z" fill={C.walnut} />
      <ellipse cx="88" cy="62" rx="8" ry="9.5" fill={C.snow} stroke={C.ink} strokeWidth="2.4" />
      <circle cx="90" cy="63" r="4.6" fill={C.ink} />
      <circle cx="88.4" cy="61" r="1.4" fill={C.snow} />
      <path d="M80 56 q8 -6 16 -2" fill="none" stroke={C.ink} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="128" cy="92" r="9" fill={C.red} stroke={C.ink} strokeWidth="2.6" />
      <path d="M124 88 q2 -2 5 -1.5" fill="none" stroke={C.snow} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

export interface PostageStampArtProps {
  width?: number | string;
  /** Licked: a darker damp patch and a snow gloss crescent (WS4). */
  licked?: boolean;
  className?: string;
}

/** The perforated Rudolph stamp, NORTH POLE POST 25. */
export function PostageStampArt({ width = 100, licked, className }: PostageStampArtProps) {
  const clip = useSvgId('wl-vignette');
  return (
    <svg
      viewBox="-4 -4 108 130"
      width={width}
      className={className}
      style={{ aspectRatio: '108 / 130', height: 'auto' }}
      aria-hidden="true"
      focusable="false"
      data-licked={licked ? 'true' : undefined}
    >
      <defs>
        <clipPath id={clip}>
          <ellipse cx="50" cy="60" rx="32" ry="38" />
        </clipPath>
      </defs>
      <path d={PERF} fill={C.ink} opacity=".18" transform="translate(2.5 3)" />
      <path d={PERF} fill={C.snow} />
      <rect x="9" y="9" width="82" height="104" fill={C.red} />
      <ellipse cx="50" cy="60" rx="32" ry="38" fill={C.ivory} />
      <g clipPath={`url(#${clip})`}>
        <rect x="18" y="22" width="64" height="76" fill="url(#np-hatch-ice)" opacity=".55" />
        <RudolphVignette />
      </g>
      {licked ? <path d="M16 18 C14 40 14 70 18 96" fill="none" stroke={C.snow} strokeWidth="4" strokeLinecap="round" opacity=".55" /> : null}
      <g {...LINE}>
        <path d={PERF} strokeWidth="1.4" />
        <rect x="9" y="9" width="82" height="104" strokeWidth="1.6" />
        <ellipse cx="50" cy="60" rx="32" ry="38" strokeWidth="1.8" stroke={C.ink} />
        <ellipse cx="50" cy="60" rx="35" ry="41" strokeWidth="1" stroke={C.goldHi} />
      </g>
      <g textAnchor="middle" fill={C.snow}>
        <text x="50" y="19.5" fontSize="7.6" letterSpacing=".6" style={{ fontFamily: FONT.fellSc }}>
          {WISHES_COPY.stamp.country}
        </text>
        <text x="80" y="108" fontSize="15" style={{ fontFamily: FONT.wood }}>
          {WISHES_COPY.stamp.value}
        </text>
      </g>
    </svg>
  );
}

export interface PostmarkArtProps {
  width?: number | string;
  className?: string;
}

/** Circular postmark "NORTH POLE · LETTERS OFFICE · 24 DEC" with five wavy cancellation lines. */
export function PostmarkArt({ width = 210, className }: PostmarkArtProps) {
  const ring = useSvgId('wl-pm');
  return (
    <svg
      viewBox="0 0 210 100"
      width={width}
      className={className}
      style={{ aspectRatio: '210 / 100', height: 'auto' }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path id={ring} d="M48 50 m-31 0 a31 31 0 1 1 62 0 a31 31 0 1 1 -62 0" />
      </defs>
      <g fill="none" stroke={C.ink} strokeLinecap="round" opacity=".78">
        <circle cx="48" cy="50" r="40" strokeWidth="2.2" />
        <circle cx="48" cy="50" r="23" strokeWidth="1.4" />
        {[26, 38, 50, 62, 74].map((y) => (
          <path key={y} d={`M94 ${y} q9 -6 18 0 t18 0 t18 0 t18 0 t18 0 t18 0`} strokeWidth="2" />
        ))}
      </g>
      <g fill={C.ink} opacity=".8" style={{ fontFamily: FONT.fellSc }}>
        <text fontSize="9.4" letterSpacing="1.1">
          <textPath href={`#${ring}`}>{WISHES_COPY.postmark}</textPath>
        </text>
        <text x="48" y="54" fontSize="11" textAnchor="middle" style={{ fontFamily: FONT.typed }}>
          24 XII
        </text>
      </g>
    </svg>
  );
}

/** Stamp plus postmark, composed for the envelope header. */
export function HeaderPostage() {
  return (
    <span className="wl-postage">
      <PostageStampArt className="wl-postage__stamp" width="100%" />
      <PostmarkArt className="wl-postage__mark" width="100%" />
    </span>
  );
}
