/*
 * The Gazette woodcut (spec 8.1): three elves with tiny picket signs, drawn the way a Victorian
 * woodcut department would: one ink colour, parallel hatching, a few chunky white cuts. Modest on
 * purpose. The signs read NO POPUPS, MORE TEA and ELF 7 (picket-sized).
 */
const INK = '#2B1B12';

function Elf({ x, tone, sign, lean }: { x: number; tone: number; sign: string; lean: number }) {
  return (
    <g transform={`translate(${x} 0) rotate(${lean} 0 190)`}>
      {/* sign on a stick */}
      <g transform="translate(28 -4)"><path d="M44 20 V176" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <g transform="rotate(-5 44 30)">
        <rect x="14" y="6" width="62" height="40" fill="#F4EAD5" stroke={INK} strokeWidth="2.6" />
        <path d="M20 14 H70 M20 24 H66 M20 34 H58" stroke={INK} strokeWidth="1" opacity=".18" />
        <text x="45" y="23" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="9" fill={INK}>
          {sign.split('/')[0]}
        </text>
        <text x="45" y="37" textAnchor="middle" fontFamily="var(--font-wood)" fontSize="9" fill={INK}>
          {sign.split('/')[1]}
        </text>
      </g>
      </g>
      {/* legs */}
      <path d="M26 150 L22 192 H8 M36 150 L40 192 H54" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* body: tunic */}
      <path d="M12 96 C12 82 22 76 32 76 C44 76 54 84 54 98 L54 152 H12 Z" fill={tone ? '#F4EAD5' : '#E6D6B5'} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M16 100 L50 134 M16 112 L50 146 M16 124 L38 146 M16 136 L28 148 M28 90 L50 112" stroke={INK} strokeWidth="1.3" opacity=".7" />
      <path d="M12 150 H54" stroke={INK} strokeWidth="5" />
      {/* arm up to the sign */}
      <path d="M50 92 C66 90 74 78 72 66" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      {/* head */}
      <path d="M18 60 C16 44 24 36 34 36 C46 36 52 46 50 60 C48 72 40 76 33 76 C25 76 20 70 18 60 Z" fill="#F4EAD5" stroke={INK} strokeWidth="2.6" />
      <path d="M40 44 C48 48 48 62 44 70 M44 46 C50 52 49 62 46 68" fill="none" stroke={INK} strokeWidth="1.1" />
      <path d="M26 58 h5 M38 58 h5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M28 68 C32 66 38 66 42 68" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      {/* ear */}
      <path d="M17 56 L6 46 L19 48 Z" fill="#F4EAD5" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      {/* hat with bell */}
      <path d="M17 48 C20 28 34 12 56 18 C48 22 46 30 50 40 Z" fill={INK} />
      <path d="M22 44 C26 30 36 22 48 22" fill="none" stroke="#F4EAD5" strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx="57" cy="19" r="5" fill="#F4EAD5" stroke={INK} strokeWidth="2.2" />
    </g>
  );
}

export function Woodcut({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 210" role="img" aria-label="Woodcut of three elves holding picket signs" focusable="false">
      <rect x="2" y="2" width="296" height="206" fill="#F4EAD5" stroke={INK} strokeWidth="3" />
      <rect x="8" y="8" width="284" height="194" fill="none" stroke={INK} strokeWidth="1" />
      {/* sky hatching */}
      <g stroke={INK} strokeWidth="1" opacity=".35">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M10 ${14 + i * 5} H290`} />
        ))}
      </g>
      {/* snow ground */}
      <path d="M8 190 C60 180 120 186 180 182 S260 184 292 180 V202 H8 Z" fill="#F4EAD5" stroke={INK} strokeWidth="2" />
      <g stroke={INK} strokeWidth="1.2" opacity=".6">
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${12 + i * 16} 200 l6 -8`} />
        ))}
      </g>
      <Elf x={20} tone={1} sign="NO/POPUPS" lean={-2} />
      <Elf x={108} tone={0} sign="MORE/TEA" lean={2} />
      <Elf x={196} tone={1} sign="ELF/No. 7" lean={-1} />
    </svg>
  );
}
