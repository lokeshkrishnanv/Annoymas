import type { ReactElement } from 'react';
import { AGED, BUFF, BURGUNDY, FOREST, GOLD, GOLD_HI, GOLD_LO, INK, IVORY, NIGHT, PINE, SADDLE, SNOW, SPRUCE, UMBER, WALNUT } from '../emporium/palette';
import { RudolphBust as Rudolph, SantaFigure as Santa, Tinsel } from '../../characters';
import { CARD_UNITS, DOOR_GEOM, type AdventLayout, type DoorRect } from './geometry';
import { DOOR_NUMBERS, type DoorNumber } from '../../../data/copy/advent';

/*
 * The workshop facade at night (spec 8.6): pine sky, walnut timber frame, snowy roofs, gold windows.
 * Drawn as one SVG in card units; the doors are DOM buttons laid over the recesses drawn here.
 * Ink outlines are 2 px non-scaling, fills sit 1.3 px off register.
 */

const stroke = { fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const;
const edge = { stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const;

function Recess({ r }: { r: DoorRect }) {
  const pad = 7;
  const x = r.cx - r.w / 2 - pad;
  const y = r.cy - r.h / 2 - pad;
  const w = r.w + pad * 2;
  const h = r.h + pad * 2;
  if (r.shape === 'round') {
    return (
      <g>
        <circle cx={r.cx} cy={r.cy} r={w / 2} fill={WALNUT} />
        <circle cx={r.cx} cy={r.cy} r={w / 2 - 5} fill={NIGHT} />
        <circle cx={r.cx} cy={r.cy} r={w / 2} {...stroke} />
      </g>
    );
  }
  if (r.shape === 'arch' || r.shape === 'double') {
    const rad = Math.min(w / 2, 46);
    const d = `M${x} ${y + h} V${y + rad} Q${x} ${y} ${x + rad} ${y} H${x + w - rad} Q${x + w} ${y} ${x + w} ${y + rad} V${y + h} Z`;
    return (
      <g>
        <path d={d} fill={WALNUT} />
        <path d={d} fill="none" {...edge} />
        <rect x={x + 5} y={y + 5} width={w - 10} height={h - 5} fill={NIGHT} opacity={0.9} />
      </g>
    );
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={WALNUT} />
      <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} fill={NIGHT} opacity={0.9} />
      <rect x={x} y={y} width={w} height={h} {...stroke} />
    </g>
  );
}

function Snow({ d }: { d: string }) {
  return <path d={d} fill={SNOW} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />;
}

function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={GOLD_HI} />
      <rect x={x} y={y} width={w} height={h} fill={GOLD} opacity={0.35} />
      <path d={`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`} {...stroke} strokeWidth={2} />
      <rect x={x} y={y} width={w} height={h} {...stroke} />
    </g>
  );
}

function Timber({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const step = 70;
  const lines: string[] = [];
  for (let i = step; i < w; i += step) lines.push(`M${x + i} ${y}V${y + h}`);
  lines.push(`M${x} ${y + h * 0.5}H${x + w}`);
  return <path d={lines.join('')} stroke={WALNUT} strokeWidth={9} fill="none" opacity={0.9} />;
}

const STARS_D: [number, number, number][] = [
  [90, 80, 2.4], [168, 150, 1.6], [250, 70, 2], [320, 118, 1.5], [840, 66, 2.2], [930, 140, 1.7], [1010, 92, 2.4], [1060, 190, 1.4], [760, 60, 1.4], [60, 250, 1.5], [1040, 300, 1.8],
];
const STARS_M: [number, number, number][] = [
  [40, 60, 2], [120, 150, 1.5], [200, 40, 1.8], [330, 80, 1.4], [560, 50, 2], [570, 120, 1.4], [30, 230, 1.5], [580, 310, 1.6],
];

function Sky({ w, h, layout }: { w: number; h: number; layout: AdventLayout }) {
  const stars = layout === 'desktop' ? STARS_D : STARS_M;
  return (
    <g>
      <rect x="0" y="0" width={w} height={h} fill={FOREST} />
      {stars.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d={`M0 ${-r * 2.4}L${r * 0.6} ${-r * 0.6}L${r * 2.4} 0L${r * 0.6} ${r * 0.6}L0 ${r * 2.4}L${-r * 0.6} ${r * 0.6}L${-r * 2.4} 0L${-r * 0.6} ${-r * 0.6}Z`} fill={BUFF} />
        </g>
      ))}
      <g transform={layout === 'desktop' ? 'translate(940 110)' : 'translate(70 130)'}>
        <circle r="34" fill={IVORY} />
        <circle cx="12" cy="-6" r="30" fill={PINE} opacity={0.35} />
        <circle r="34" {...stroke} />
      </g>
    </g>
  );
}

function Desktop() {
  return (
    <g>
      <Sky w={1100} h={780} layout="desktop" />
      {/* hills and the yard */}
      <path d="M0 640 C150 600 260 630 380 612 C520 590 640 640 780 612 C900 590 1000 620 1100 600 V780 H0Z" fill={SNOW} opacity={0.95} />
      <path d="M0 640 C150 600 260 630 380 612 C520 590 640 640 780 612 C900 590 1000 620 1100 600" {...stroke} />
      {/* clock tower */}
      <rect x="92" y="300" width="176" height="360" fill={SADDLE} />
      <Timber x={92} y={300} w={176} h={360} />
      <rect x="92" y="300" width="176" height="360" {...stroke} />
      <path d="M74 304 L180 196 L286 304Z" fill={BURGUNDY} />
      <Snow d="M74 304 L180 196 L286 304 Q268 290 250 304 Q232 288 214 304 Q196 290 180 304 Q164 290 146 304 Q128 288 110 304 Q94 290 74 304Z" />
      <path d="M180 196 V170" {...stroke} />
      {/* wing on the right */}
      <rect x="806" y="410" width="232" height="250" fill={SADDLE} />
      <Timber x={806} y={410} w={232} h={250} />
      <rect x="806" y="410" width="232" height="250" {...stroke} />
      <path d="M786 418 L1058 418 L1058 396 L850 360Z" fill={BURGUNDY} />
      <Snow d="M786 420 L850 358 L1058 396 L1058 422 Q1030 408 1000 422 Q968 408 940 422 Q910 408 880 422 Q850 408 820 422Q804 410 786 420Z" />
      {/* main hall */}
      <rect x="290" y="330" width="520" height="330" fill={SADDLE} />
      <Timber x={290} y={330} w={520} h={330} />
      <rect x="290" y="330" width="520" height="330" {...stroke} />
      {/* left hall window (door 5 sits in its own recess) and two dark lit panes */}
      <Window x={316} y={600} w={44} h={40} />
      <Window x={740} y={600} w={44} h={40} />
      {/* roof */}
      <path d="M258 338 L550 150 L842 338Z" fill={BURGUNDY} />
      <Snow d="M258 340 L550 150 L842 340 Q818 322 792 340 Q766 320 740 340 Q714 320 686 340 Q660 318 632 340 Q604 318 576 340 Q550 318 522 340 Q494 318 466 340 Q438 318 410 340 Q382 320 356 340 Q330 322 304 340 Q282 324 258 340Z" />
      {/* chimney */}
      <rect x="748" y="148" width="68" height="150" fill={WALNUT} />
      <Timber x={748} y={148} w={68} h={150} />
      <rect x="748" y="148" width="68" height="150" {...stroke} />
      <rect x="742" y="140" width="80" height="16" fill={GOLD_LO} stroke={INK} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <path d="M784 118 C770 100 800 88 790 66 M796 124 C812 104 786 92 806 70" stroke={AGED} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
      {/* dormer gables */}
      <path d="M356 250 L410 214 L464 250Z" fill={BURGUNDY} {...edge} fillOpacity={1} />
      <path d="M636 250 L690 214 L744 250Z" fill={BURGUNDY} {...edge} fillOpacity={1} />
      {/* yard furniture: lamp post and mailbox post */}
      <rect x="732" y="716" width="8" height="42" fill={WALNUT} stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <rect x="326" y="746" width="8" height="24" fill={WALNUT} stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <path d="M300 756 Q330 740 360 756 L360 770 H300Z" fill={SNOW} {...edge} />
      {/* snowy ledges */}
      <path d="M0 700 Q60 684 130 704 T300 706 T500 710 T700 706 T900 712 T1100 702 V780 H0Z" fill={SNOW} opacity={0.92} />
      <path d="M0 700 Q60 684 130 704 T300 706 T500 710 T700 706 T900 712 T1100 702" {...stroke} />
      {DOOR_NUMBERS.map((n) => (
        <Recess key={n} r={DOOR_GEOM.desktop[n]} />
      ))}
    </g>
  );
}

function Mobile() {
  return (
    <g>
      <Sky w={600} h={880} layout="mobile" />
      <path d="M0 700 C120 670 260 700 380 684 C480 670 560 690 600 680 V880 H0Z" fill={SNOW} />
      <path d="M0 700 C120 670 260 700 380 684 C480 670 560 690 600 680" {...stroke} />
      {/* tall building */}
      <rect x="20" y="320" width="560" height="410" fill={SADDLE} />
      <Timber x={20} y={320} w={560} h={410} />
      <rect x="20" y="320" width="560" height="410" {...stroke} />
      <path d="M0 330 L300 150 L600 330Z" fill={BURGUNDY} />
      <Snow d="M0 332 L300 150 L600 332 Q570 314 540 332 Q506 312 474 332 Q440 312 408 332 Q374 312 340 332 Q306 312 272 332 Q238 312 204 332 Q170 312 136 332 Q100 312 68 332 Q34 314 0 332Z" />
      <rect x="470" y="118" width="104" height="170" fill={WALNUT} />
      <Timber x={470} y={118} w={104} h={170} />
      <rect x="470" y="118" width="104" height="170" {...stroke} />
      <rect x="462" y="108" width="120" height="16" fill={GOLD_LO} stroke={INK} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <path d="M520 86 C508 68 534 56 524 36" stroke={AGED} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
      <path d="M40 400 L110 350 L180 400Z" fill={BURGUNDY} {...edge} />
      <path d="M410 340 L480 296 L550 340Z" fill={BURGUNDY} {...edge} />
      <Window x={330} y={690} w={40} h={30} />
      <rect x="520" y="740" width="8" height="40" fill={WALNUT} stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <rect x="544" y="838" width="8" height="30" fill={WALNUT} stroke={INK} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      {DOOR_NUMBERS.map((n) => (
        <Recess key={n} r={DOOR_GEOM.mobile[n]} />
      ))}
    </g>
  );
}

export function Facade({ layout, className }: { layout: AdventLayout; className?: string }): ReactElement {
  const u = CARD_UNITS[layout];
  return (
    <svg className={className} viewBox={`0 0 ${u.w} ${u.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {layout === 'desktop' ? <Desktop /> : <Mobile />}
    </svg>
  );
}

/** Small scene behind each door (100 x 100 box): what the opened door reveals. */
export function DoorScene({ n }: { n: DoorNumber }) {
  const s = { fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const;
  const edge2 = { stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const;
  const rows: Record<DoorNumber, ReactElement> = {
    1: (<g><rect x="30" y="30" width="40" height="40" rx="4" fill={SNOW} /><path d="M38 46h24M38 56h16" {...s} /><rect x="30" y="30" width="40" height="40" rx="4" {...s} /></g>),
    2: (<g><path d="M20 70V44l30-20 30 20v26Z" fill={GOLD_HI} /><path d="M20 70V44l30-20 30 20v26Z" {...s} /><path d="M50 24v10" {...s} /></g>),
    3: (<g><circle cx="50" cy="40" r="10" fill={SNOW} /><path d="M50 50v18M50 56l-14-6M50 56l14 8M50 68l-8 12M50 68l10 10" {...edge2} /><path d="M40 28l10-10 10 10Z" fill={FOREST} {...edge2} /></g>),
    4: (<g><path d="M50 22 78 74H22Z" fill={GOLD_HI} /><path d="M50 22 78 74H22Z" {...s} /><path d="M50 40v18M50 64v2" {...s} strokeWidth={4} /></g>),
    5: (<g><path d="M50 18 72 52H28Z M50 38 78 70H22Z" fill={SPRUCE} /><path d="M50 18 72 52H28ZM50 38 78 70H22Z" {...s} /><path d="M50 70v12" {...s} strokeWidth={5} /></g>),
    6: (<g><rect x="30" y="38" width="40" height="40" fill={WALNUT} /><rect x="30" y="38" width="40" height="40" {...s} /><rect x="38" y="52" width="24" height="26" fill={NIGHT} /><circle cx="56" cy="66" r="2" fill={GOLD_HI} /></g>),
    7: (<g><rect x="30" y="46" width="40" height="30" fill={BURGUNDY} /><rect x="30" y="46" width="40" height="30" {...edge2} /><path d="M50 46v30M30 58h40" stroke={GOLD_HI} strokeWidth={4} /><path d="M50 46c-12-14-18 0 0 0 12-14 18 0 0 0" fill={GOLD_HI} {...edge2} /></g>),
    8: (<g><circle cx="50" cy="48" r="20" fill={GOLD} /><circle cx="50" cy="48" r="20" {...edge2} /><path d="M42 66l-6 18 14-8 14 8-6-18" fill={BURGUNDY} {...edge2} /><path d="M50 38l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill={GOLD_HI} /></g>),
    9: (<g><rect x="42" y="50" width="16" height="30" fill={SNOW} /><rect x="42" y="50" width="16" height="30" {...edge2} /><path d="M50 50c-10-10 0-16 0-26 0 10 10 16 0 26Z" fill={GOLD_HI} {...edge2} /></g>),
    10: (<g><rect x="22" y="38" width="56" height="38" fill={SNOW} /><path d="M22 38l28 22 28-22" {...edge2} /><rect x="22" y="38" width="56" height="38" {...edge2} /><circle cx="50" cy="62" r="7" fill={RED_SEAL} {...edge2} /></g>),
    11: (<g><path d="M30 66a14 14 0 1 1 6-12" {...s} /><circle cx="30" cy="66" r="10" fill={GOLD_HI} /><circle cx="30" cy="66" r="10" {...s} /><path d="M38 60l34-22M62 44l4 8M54 50l4 8" {...s} /></g>),
    12: (<g>
      <rect x="6" y="14" width="88" height="86" rx="3" fill={GOLD_HI} opacity={0.55} />
      <g transform="translate(6 8)"><Santa size={84} expression="warm" pose="wave" shadow={false} title="" /></g>
      <g transform="translate(2 54)"><Rudolph size={44} title="" /></g>
      <g transform="translate(58 36)"><Tinsel size={60} mood="smug" pose="wave" title="" /></g>
    </g>),
  };
  return (
    <svg className="adv-door__scene" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="100" height="100" fill={UMBER} />
      <circle cx="50" cy="58" r="62" fill={GOLD_LO} opacity={0.55} />
      <circle cx="50" cy="58" r="40" fill={GOLD} opacity={0.5} />
      {rows[n]}
    </svg>
  );
}
const RED_SEAL = '#B23A30';
