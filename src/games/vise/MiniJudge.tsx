import type { CSSProperties } from 'react';

/*
 * The Wrapping Vise judge: a mini full-body Tinsel (spec 5.3, mini rules 5.1.6) who walks along the tape
 * measure and raises snow score paddles in Ultra. Geometry follows the model sheet (full body viewBox
 * 0 -8 162 322); at this size hatching and freckles are dropped and lines are thickened. Rendered at
 * 84 px tall, the head and hat are about 40 px. Faces swap instantly; legs walk on twos.
 */

export type JudgeMood = 'judge' | 'smug' | 'gleeful' | 'snicker' | 'shock' | 'bored' | 'disappointed' | 'writing' | 'celebrate' | 'wink';

export interface JudgePaddles {
  left?: string;
  right?: string;
}

export interface MiniJudgeProps {
  mood: JudgeMood;
  /** Paddle numbers to raise, or null to hold them down. */
  paddles?: JudgePaddles | null;
  walking?: boolean;
  /** Faces left while walking backwards. */
  facing?: 'left' | 'right';
  height?: number;
  className?: string;
  style?: CSSProperties;
}

const INK = '#2B1B12';
const SKIN = '#E8B593';
const SHADE = '#CF9470';
const L = 7; // contour
const M = 5; // interior
const B = 8; // brows

const HEAD = 'M44 100 C44 78 60 70 80 70 C102 70 118 80 118 104 C118 134 102 152 80 152 C58 152 44 132 44 100 Z';
const EAR_L = 'M47 106 C34 100 18 86 6 70 C14 92 28 112 49 122 Z';
const EAR_R = 'M115 106 C128 100 144 86 156 70 C148 92 134 112 113 122 Z';
const HAT = 'M36 80 C40 46 58 18 92 4 C110 -4 128 -4 140 6 C150 14 150 26 142 32 C138 20 128 16 118 20 C104 28 102 50 126 78 Z';
const HAT_SHADE = 'M92 4 C110 -4 128 -4 140 6 C150 14 150 26 142 32 C138 20 128 16 118 20 C104 28 102 50 126 78 L104 78 C92 56 94 30 108 14 C100 12 96 8 92 4 Z';
const BAND = 'M33 78 C58 67 104 67 129 78 L127 90 C102 79 60 79 35 90 Z';
const TUNIC = 'M54 172 C44 190 38 228 34 262 L128 262 C124 228 118 190 108 172 Z';
const TUNIC_SHADE = 'M98 174 C112 192 120 226 128 262 L106 262 C106 226 104 196 98 174 Z';
const HEM = 'M34 262 L46 250 L58 262 L70 250 L81 262 L92 250 L104 262 L116 250 L128 262 Z';
const COLLAR = 'M50 152 L60 172 L68 158 L76 178 L81 160 L86 178 L94 158 L102 172 L112 152 Z';
const NOSE = 'M78 114 C82 121 88 125 95 127 C90 131 83 131 78 127 C76 123 76 118 78 114 Z';
const SHOE_L = 'M56 298 h20 v10 h-22 c-10 0 -16 -6 -14 -14 c3 4 8 5 16 4 z';
const SHOE_R = 'M106 298 h-20 v10 h22 c10 0 16 -6 14 -14 c-3 4 -8 5 -16 4 z';

function Eyes({ mood }: { mood: JudgeMood }) {
  const white = (cx: number, cy: number, rx = 10, ry = 11) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FBF6EA" stroke={INK} strokeWidth="3.5" />;
  const pupil = (cx: number, cy: number, r = 5.4) => <circle cx={cx} cy={cy} r={r} fill={INK} />;
  switch (mood) {
    case 'judge':
      return (
        <>
          <path d="M56 113 Q66 108 76 113 Q66 117 56 113 Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          {white(96, 113, 11.5, 13)}
          {pupil(97, 114, 6)}
          <path d="M106 125 L120 142" stroke="#5A3A28" strokeWidth="9" strokeLinecap="round" />
          <circle cx="96" cy="113" r="17" fill="none" stroke={INK} strokeWidth="9" />
          <circle cx="96" cy="113" r="17" fill="none" stroke="#B98A3E" strokeWidth="5" />
        </>
      );
    case 'smug':
      return (
        <>
          {white(66, 113)}
          {white(96, 113)}
          {pupil(68, 115)}
          {pupil(98, 115)}
          <path d="M55 111 Q66 102 77 111 L77 100 L55 100 Z M85 111 Q96 102 107 111 L107 100 L85 100 Z" fill={SHADE} />
          <path d="M55 111 Q66 103 77 111 M85 111 Q96 103 107 111" fill="none" stroke={INK} strokeWidth={M} strokeLinecap="round" />
        </>
      );
    case 'gleeful':
      return <path d="M56 111 Q66 121 76 111 M86 111 Q96 121 106 111" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />;
    case 'celebrate':
      return <path d="M56 116 Q66 104 76 116 M86 116 Q96 104 106 116" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />;
    case 'snicker':
      return <path d="M58 106 L73 113 L58 120 M104 106 L89 113 L104 120" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />;
    case 'shock':
      return (
        <>
          {white(66, 111, 12, 14)}
          {white(96, 111, 12, 14)}
          {pupil(66, 112, 4)}
          {pupil(96, 112, 4)}
        </>
      );
    case 'bored':
      return (
        <>
          {white(66, 113)}
          {white(96, 113)}
          {pupil(66, 116)}
          {pupil(96, 116)}
          <path d="M55 112 L77 112 L77 100 L55 100 Z M85 112 L107 112 L107 100 L85 100 Z" fill={SHADE} />
          <path d="M55 112 L77 112 M85 112 L107 112" stroke={INK} strokeWidth={M} strokeLinecap="round" />
        </>
      );
    case 'wink':
      return (
        <>
          <path d="M56 115 Q66 108 76 115" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          {white(96, 113)}
          {pupil(97, 114)}
        </>
      );
    case 'disappointed':
    case 'writing':
    default:
      return (
        <>
          {white(66, 113)}
          {white(96, 113)}
          {pupil(64, 118)}
          {pupil(94, 118)}
          <path d="M55 108 Q66 102 77 105 L77 100 L55 100 Z M85 105 Q96 102 107 108 L107 100 L85 100 Z" fill={SHADE} />
        </>
      );
  }
}

const BROWS: Record<JudgeMood, string> = {
  judge: 'M54 100 L77 98 M86 92 Q97 85 108 92',
  smug: 'M54 96 Q65 89 76 95 M86 99 Q96 98 106 97',
  gleeful: 'M54 98 Q65 90 76 94 M86 94 Q97 90 108 98',
  celebrate: 'M54 95 Q65 89 76 93 M86 93 Q97 89 108 95',
  snicker: 'M54 98 Q65 94 76 100 M86 100 Q97 94 108 98',
  shock: 'M54 91 Q65 85 76 90 M86 90 Q97 85 108 91',
  bored: 'M54 99 L76 99 M86 99 L108 99',
  wink: 'M54 97 Q65 93 76 97 M86 93 Q97 87 108 93',
  disappointed: 'M54 95 Q65 97 76 101 M86 101 Q97 97 108 95',
  writing: 'M54 97 Q65 93 76 97 M86 97 Q97 93 108 97',
};

function Mouth({ mood }: { mood: JudgeMood }) {
  const line = (d: string) => <path d={d} fill="none" stroke={INK} strokeWidth={M} strokeLinecap="round" strokeLinejoin="round" />;
  switch (mood) {
    case 'judge':
      return line('M70 139 L94 138');
    case 'smug':
      return line('M66 138 Q82 145 98 132 l4 -3');
    case 'gleeful':
      return (
        <>
          <path d="M60 132 Q82 158 104 132 Q82 141 60 132 Z" fill="#4A1520" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M66 136 Q82 141 98 136 L97 140 Q82 145 67 140 Z" fill="#FBF6EA" />
        </>
      );
    case 'celebrate':
      return (
        <>
          <path d="M62 134 Q82 154 102 134 Z" fill="#4A1520" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M66 136 Q82 141 98 136 L97 139 Q82 144 67 139 Z" fill="#FBF6EA" />
        </>
      );
    case 'snicker':
      return (
        <>
          <path d="M62 146 C62 135 76 131 88 133 C99 135 101 146 93 153 C84 158 69 157 62 146 Z" fill={SKIN} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M71 141 l15 0 M71 147 l15 0" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'shock':
      return <ellipse cx="82" cy="141" rx="7" ry="9" fill="#4A1520" stroke={INK} strokeWidth="4" />;
    case 'bored':
      return line('M70 140 L92 139');
    case 'wink':
      return line('M64 134 Q84 149 100 130 l3 -2');
    case 'writing':
      return (
        <>
          {line('M74 139 Q82 142 90 139')}
          <path d="M89 139 q4 1 4 6" fill="none" stroke="#CF6A57" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'disappointed':
    default:
      return line('M68 143 Q82 134 96 143');
  }
}

/** One score paddle: a snow card on a walnut stick with an Ultra number. Centre of the card at (0, 0). */
function Paddle({ value, x, y, tilt }: { value: string; x: number; y: number; tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <g className="vise-paddle">
        <path d="M0 40 L0 104" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M0 40 L0 104" stroke="#5A3A28" strokeWidth="8" strokeLinecap="round" />
        <rect x="-52" y="-40" width="104" height="80" fill="#FBF6EA" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
        <text x="0" y="20" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="54" fill={INK}>
          {value}
        </text>
      </g>
    </g>
  );
}

export function MiniJudge({ mood, paddles, walking = false, facing = 'right', height = 84, className, style }: MiniJudgeProps) {
  const up = !!paddles;
  const bothUp = !!paddles?.left;
  const hatTilt = mood === 'smug' || mood === 'gleeful' || mood === 'wink' ? -5 : mood === 'disappointed' || mood === 'bored' ? 8 : 0;
  const bellFlip = mood === 'shock';
  // viewBox leaves room for raised paddles on both sides.
  const vb = { x: -120, y: -70, w: 402, h: 392 };
  const width = (height * vb.w) / vb.h;
  const armL = bothUp ? 'M56 182 C22 170 -4 136 -14 104' : 'M56 180 C48 196 44 212 44 226';
  const armR = up ? 'M106 182 C140 170 166 136 176 104' : 'M106 180 C114 196 118 212 118 226';
  const handL = bothUp ? [-14, 104] : [44, 230];
  const handR = up ? [176, 104] : [118, 230];
  // Paddles live outside the mirrored group so their numbers always read left to right.
  const mirror = facing === 'left';
  const padR = paddles?.right ? { v: paddles.right, x: mirror ? 162 - 208 : 208, tilt: mirror ? -18 : 18 } : null;
  const padL = paddles?.left ? { v: paddles.left, x: mirror ? 208 : -46, tilt: mirror ? 18 : -18 } : null;
  return (
    <svg
      className={['vise-judge', walking ? 'is-walking' : '', className ?? ''].join(' ')}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      width={width}
      height={height}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <g transform={mirror ? 'translate(162 0) scale(-1 1)' : undefined}>
        {/* paper-puppet cut edge */}
        <g fill="#FBF6EA" stroke="#FBF6EA" strokeWidth="14" strokeLinejoin="round">
          <path d={EAR_L} />
          <path d={EAR_R} />
          <path d={HEAD} />
          <path d={HAT} />
          <path d={TUNIC} />
          <path d="M60 262 h13 v40 h-13 Z M89 262 h13 v40 h-13 Z" />
        </g>
        {/* contact shadow */}
        <ellipse cx="81" cy="310" rx="58" ry="9" fill={INK} opacity=".22" />
        {/* legs walk on twos */}
        <g className="vise-judge__leg is-l">
          <rect x="60" y="258" width="13" height="42" fill="#FBF6EA" stroke={INK} strokeWidth={M} />
          <path d="M60 272h13v7h-13z M60 287h13v7h-13z" fill="#B23A30" />
          <path d={SHOE_L} fill="#5A3A28" stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        </g>
        <g className="vise-judge__leg is-r">
          <rect x="89" y="258" width="13" height="42" fill="#FBF6EA" stroke={INK} strokeWidth={M} />
          <path d="M89 272h13v7h-13z M89 287h13v7h-13z" fill="#B23A30" />
          <path d={SHOE_R} fill="#5A3A28" stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        </g>
        {/* tunic, hem, belt, buckle, badge */}
        <path d={TUNIC} fill="#1F3D2B" stroke={INK} strokeWidth={L} strokeLinejoin="round" />
        <path d={TUNIC_SHADE} fill="#132A1E" />
        <path d={HEM} fill="#FBF6EA" stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        <rect x="38" y="224" width="86" height="12" fill={INK} />
        <rect x="73" y="221" width="16" height="17" fill="#B98A3E" stroke={INK} strokeWidth="4" />
        <circle cx="104" cy="200" r="8" fill="#B98A3E" stroke={INK} strokeWidth="4" />
        {/* arms: cocoa under forest, skin hands */}
        <g fill="none" strokeLinecap="round">
          <path d={armL} stroke={INK} strokeWidth="26" />
          <path d={armR} stroke={INK} strokeWidth="26" />
          <path d={armL} stroke="#1F3D2B" strokeWidth="16" />
          <path d={armR} stroke="#1F3D2B" strokeWidth="16" />
        </g>
        <circle cx={handL[0]} cy={handL[1]} r="10" fill={SKIN} stroke={INK} strokeWidth={M} />
        <circle cx={handR[0]} cy={handR[1]} r="10" fill={SKIN} stroke={INK} strokeWidth={M} />
        {/* collar, ears, head */}
        <path d={COLLAR} fill="#6B1E2B" stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        <path d={EAR_L} fill={SKIN} stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        <path d={EAR_R} fill={SKIN} stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        <path d={HEAD} fill={SKIN} stroke={INK} strokeWidth={L} />
        <path d="M118 104 C118 134 102 152 80 152 C92 146 106 132 108 112 Z" fill="#DCA27E" />
        <path d="M45 90 C60 84 102 84 117 90 C116 93 115 95 114 97 C98 90 64 90 48 97 C46 95 45 92 45 90 Z" fill={SHADE} />
        <ellipse cx="56" cy="130" rx="7" ry="4.5" fill="#D9826B" />
        <ellipse cx="106" cy="130" rx="7" ry="4.5" fill="#D9826B" />
        <Eyes mood={mood} />
        <path d={BROWS[mood]} fill="none" stroke={INK} strokeWidth={B} strokeLinecap="round" />
        <path d={NOSE} fill={SKIN} stroke={INK} strokeWidth={M} strokeLinejoin="round" />
        <Mouth mood={mood} />
        {/* hat (rotates about 81 80), band and bell */}
        <g transform={`rotate(${hatTilt} 81 80)`}>
          <path d={HAT} fill="#1F3D2B" stroke={INK} strokeWidth={L} strokeLinejoin="round" />
          <path d={HAT_SHADE} fill="#132A1E" />
          <path d="M48 72 C54 50 66 32 84 18" fill="none" stroke="#3E6B4C" strokeWidth="8" strokeLinecap="round" />
          <path d={BAND} fill="#B23A30" stroke={INK} strokeWidth={M} strokeLinejoin="round" />
          <path d="M37 86 C60 76 102 76 126 86" fill="none" stroke="#F4EAD5" strokeWidth="3.5" />
          <g transform={bellFlip ? 'rotate(-30 142 32)' : undefined}>
            <circle cx="146" cy="36" r="9" fill="#B98A3E" stroke={INK} strokeWidth={M} />
          </g>
        </g>
        {/* red-tipped pencil behind the right ear */}
        <g transform="rotate(-38 128 84)">
          <rect x="114" y="80" width="30" height="8" fill="#B98A3E" stroke={INK} strokeWidth="3.5" />
          <rect x="144" y="80" width="6" height="8" fill="#B23A30" stroke={INK} strokeWidth="3.5" />
        </g>
      </g>
      {/* score paddles */}
      {padL ? <Paddle value={padL.v} x={padL.x} y={1} tilt={padL.tilt} /> : null}
      {padR ? <Paddle value={padR.v} x={padR.x} y={1} tilt={padR.tilt} /> : null}
    </svg>
  );
}
