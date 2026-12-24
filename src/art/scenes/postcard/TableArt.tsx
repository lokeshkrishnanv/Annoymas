import { memo, type CSSProperties } from 'react';
import { INK, P } from '../../props/palette';

/*
 * Things on the Epilogue's walnut table (spec 8.9, 4.5 light, 5.10 fountain pen).
 * Light is two flat Brass Highlight shapes, never a gradient or a blur.
 */

/** The lamplight pool: two flat Brass Highlight ellipses at 10% and 6% (spec 8.9). */
export const LampPool = memo(function LampPool({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 760" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <ellipse cx="600" cy="380" rx="598" ry="378" fill={P.goldHi} opacity=".06" />
      <ellipse cx="600" cy="372" rx="430" ry="268" fill={P.goldHi} opacity=".10" />
    </svg>
  );
});

/** A burgundy fountain pen with gold bands and a slit gold nib, lying on the table (cap posted). */
export const FountainPen = memo(function FountainPen({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 300 70" aria-hidden="true" focusable="false">
      {/* contact shadow on the table */}
      <ellipse cx="150" cy="58" rx="132" ry="6" fill={INK} opacity=".18" />
      <g transform="translate(1.2 1)">
        {/* nib */}
        <path d="M8 34 L52 24 L58 34 L52 44 Z" fill={P.gold} />
        {/* section */}
        <rect x="56" y="25" width="24" height="18" fill={P.umber} />
        {/* barrel */}
        <path d="M80 22 H226 C236 22 240 28 240 34 C240 40 236 46 226 46 H80 Z" fill={P.burgundy} />
        <path d="M84 24 H222" stroke={P.velvetHi} strokeWidth="4" strokeLinecap="round" />
        {/* posted cap */}
        <path d="M200 20 H276 C286 20 292 27 292 34 C292 41 286 48 276 48 H200 Z" fill={P.burgundy} />
        <path d="M204 22 H272" stroke={P.velvetHi} strokeWidth="4" strokeLinecap="round" />
        <rect x="200" y="20" width="10" height="28" fill={P.gold} />
        <rect x="262" y="20" width="6" height="28" fill={P.gold} />
        {/* clip */}
        <path d="M214 30 H284 C288 30 288 36 284 36 H214 Z" fill={P.gold} />
        {/* shade along the lower edge */}
        <path d="M82 40 H226 C232 40 236 38 238 36 C238 42 234 46 226 46 H80 Z" fill={P.velvetLo} />
      </g>
      <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 34 L52 24 L58 34 L52 44 Z" />
        <path d="M8 34 L44 34" strokeWidth="1.4" />
        <circle cx="40" cy="34" r="2" strokeWidth="1.4" />
        <rect x="56" y="25" width="24" height="18" />
        <path d="M80 22 H226 C236 22 240 28 240 34 C240 40 236 46 226 46 H80" />
        <path d="M200 20 H276 C286 20 292 27 292 34 C292 41 286 48 276 48 H200 Z" />
        <path d="M210 20 V48 M262 20 V48 M268 20 V48" strokeWidth="1.5" />
        <path d="M214 30 H284 C288 30 288 36 284 36 H214" strokeWidth="1.6" />
      </g>
    </svg>
  );
});

/** A kraft envelope with a red wax seal, peeking from under the postcard (used if props has no Envelope). */
export const TableEnvelope = memo(function TableEnvelope({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 300 200" aria-hidden="true" focusable="false">
      <g transform="translate(1.2 1)">
        <rect x="6" y="6" width="288" height="188" fill={P.kraft} />
        <path d="M6 6 L150 104 L294 6 Z" fill={P.aged} />
        <path d="M6 194 L120 96 M294 194 L180 96" stroke={P.saddle} strokeWidth="6" opacity=".35" />
        <rect x="6" y="160" width="288" height="34" fill="url(#np-hatch-fine)" opacity=".35" />
        <path d="M150 116 C134 114 128 100 136 90 C142 80 160 80 166 90 C174 100 168 114 150 116 Z" fill={P.red} />
        <circle cx="150" cy="98" r="10" fill={P.burgundy} />
      </g>
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        <rect x="6" y="6" width="288" height="188" />
        <path d="M6 6 L150 104 L294 6" />
        <path d="M150 116 C134 114 128 100 136 90 C142 80 160 80 166 90 C174 100 168 114 150 116 Z" strokeWidth="2" />
        <path d="M146 92 L146 104 M146 92 L154 92 C158 92 158 98 154 98 L146 98" strokeWidth="1.6" stroke={P.velvetHi} />
      </g>
    </svg>
  );
});
