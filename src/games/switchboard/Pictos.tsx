import type { Picto } from './rounds';

/*
 * Enamel transfers for round 5 ("PRESS THE BUTTON WITH THE TREE"): pictures fired onto the enamel face of a
 * key, drawn in the house ink style (snow fill, cocoa line) inside the key's 64-unit face. Each one is a
 * distinct silhouette at 56 px, so exactly one key carries a tree.
 */

const LINE = { fill: 'none', stroke: '#2B1B12', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function PictoArt({ picto, dark }: { picto: Picto; dark: boolean }) {
  // On light enamel (snow, frost, gold) the transfer is cocoa with no snow fill, so it still reads.
  const fill = dark ? '#FBF6EA' : '#E6D6B5';
  switch (picto) {
    case 'tree':
      return (
        <g>
          <path d="M32 13 L43 27 H38 L46 37 H40 L48 47 H16 L24 37 H18 L26 27 H21 Z" fill={fill} />
          <rect x="29" y="47" width="6" height="6" fill={fill} />
          <g {...LINE}>
            <path d="M32 13 L43 27 H38 L46 37 H40 L48 47 H16 L24 37 H18 L26 27 H21 Z" />
            <path d="M29 47 V53 H35 V47" />
          </g>
          <path d="M32 7.5 L33.4 10.6 L36.6 10.9 L34.2 13 L34.9 16.2 L32 14.6 L29.1 16.2 L29.8 13 L27.4 10.9 L30.6 10.6 Z" fill="#DDBA72" stroke="#2B1B12" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      );
    case 'present':
      return (
        <g>
          <rect x="17" y="27" width="30" height="22" fill={fill} />
          <rect x="15" y="21" width="34" height="7" fill={fill} />
          <g {...LINE}>
            <rect x="17" y="28" width="30" height="21" />
            <rect x="15" y="21" width="34" height="7" />
            <path d="M32 21 V49" />
            <path d="M32 21 C26 12 18 15 23 21 M32 21 C38 12 46 15 41 21" />
          </g>
        </g>
      );
    case 'bell':
      return (
        <g>
          <path d="M32 13 C22 13 21 24 21 31 C21 38 18 41 15 44 H49 C46 41 43 38 43 31 C43 24 42 13 32 13 Z" fill={fill} />
          <g {...LINE}>
            <path d="M32 13 C22 13 21 24 21 31 C21 38 18 41 15 44 H49 C46 41 43 38 43 31 C43 24 42 13 32 13 Z" />
            <path d="M29 9.5 H35" />
            <path d="M32 9.5 V13" />
            <circle cx="32" cy="48.5" r="3.4" />
          </g>
        </g>
      );
    case 'star':
      return (
        <g>
          <path d="M32 11 L37.6 24.4 L52 25.6 L41 35 L44.4 49 L32 41.6 L19.6 49 L23 35 L12 25.6 L26.4 24.4 Z" fill={fill} />
          <path d="M32 11 L37.6 24.4 L52 25.6 L41 35 L44.4 49 L32 41.6 L19.6 49 L23 35 L12 25.6 L26.4 24.4 Z" {...LINE} />
        </g>
      );
    case 'snowflake':
      return (
        <g {...LINE} stroke={dark ? '#FBF6EA' : '#2B1B12'} strokeWidth={3}>
          <path d="M32 13 V51 M15.5 22.5 L48.5 41.5 M15.5 41.5 L48.5 22.5" />
          <path d="M27 16 L32 20 L37 16 M27 48 L32 44 L37 48" />
          <path d="M16 28.5 L22.4 26.2 L21 20.4 M48 35.5 L41.6 37.8 L43 43.6" />
          <path d="M16 35.5 L22.4 37.8 L21 43.6 M48 28.5 L41.6 26.2 L43 20.4" />
        </g>
      );
    case 'bauble':
      return (
        <g>
          <circle cx="32" cy="36" r="14" fill={fill} />
          <rect x="28" y="16" width="8" height="6" fill="#DDBA72" />
          <g {...LINE}>
            <circle cx="32" cy="36" r="14" />
            <rect x="28" y="16" width="8" height="6" />
            <path d="M29.5 16 C29.5 11 34.5 11 34.5 16" />
            <path d="M19 33 C25 37 39 37 45 33" />
          </g>
        </g>
      );
    case 'cookie':
      return (
        <g>
          <path d="M32 14 C44 14 50 22 50 32 C50 43 42 50 32 50 C21 50 14 43 14 32 C14 22 21 14 32 14 Z" fill={fill} />
          <g {...LINE}>
            <path d="M32 14 C44 14 50 22 50 32 C50 43 42 50 32 50 C21 50 14 43 14 32 C14 22 21 14 32 14 Z" />
          </g>
          <g fill="#2B1B12">
            <circle cx="25" cy="25" r="2.6" />
            <circle cx="38" cy="23" r="2.2" />
            <circle cx="40" cy="36" r="2.8" />
            <circle cx="27" cy="39" r="2.4" />
            <circle cx="33" cy="31" r="1.8" />
          </g>
        </g>
      );
    case 'stocking':
      return (
        <g>
          <path d="M24 12 H40 V36 C40 44 33 51 24 50 C18 49.4 15 45 17 41 C19 37 24 36 24 32 Z" fill={fill} />
          <g {...LINE}>
            <path d="M24 12 H40 V36 C40 44 33 51 24 50 C18 49.4 15 45 17 41 C19 37 24 36 24 32 Z" />
            <path d="M24 19 H40" />
          </g>
        </g>
      );
    case 'candle':
      return (
        <g>
          <rect x="25" y="25" width="14" height="25" fill={fill} />
          <path d="M32 9 C36 14 37 18 32 22 C27 18 28 14 32 9 Z" fill="#DDBA72" />
          <g {...LINE}>
            <rect x="25" y="25" width="14" height="25" />
            <path d="M32 9 C36 14 37 18 32 22 C27 18 28 14 32 9 Z" />
            <path d="M32 22 V25" />
            <path d="M20 50 H44" />
          </g>
        </g>
      );
    default:
      return null;
  }
}
