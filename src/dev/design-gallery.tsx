import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { mountGallery, Row, Section, Specimen } from './GalleryShell';
import { Icon } from '../art/Icon';
import { ICON_IDS } from '../art/icons/ids';
import { deckle, seedOf, tornEdge } from '../art/geometry';
import { useSvgId } from '../art/svgId';

/*
 * Design system gallery: inks, type, materials, icons, cursors and the printer's device.
 * http://127.0.0.1:5199/dev/design.html  (params: ?rage=0..5, ?reduced=1, ?ground=night)
 */

/* ------------------------------------------------------------------ data */

interface Ink {
  token: string;
  name: string;
  hex: string;
  role: string;
}

const INKS: Ink[] = [
  { token: 'ivory', name: 'Storybook Ivory', hex: '#F4EAD5', role: 'page stock, running head, popup paper' },
  { token: 'snow', name: 'Fresh Sheet', hex: '#FBF6EA', role: 'memo sheets, snow, text on dark' },
  { token: 'aged', name: 'Aged Ivory', hex: '#E6D6B5', role: 'form fields, EXE chrome, labels' },
  { token: 'buff', name: 'Telegram Buff', hex: '#E9D9A6', role: 'telegrams, tapes, broadsides' },
  { token: 'blush', name: 'Carbon Pink', hex: '#E8C4B5', role: 'carbon copy 3, the love letter' },
  { token: 'kraft', name: 'Kraft', hex: '#C29A6B', role: 'tags, crate labels, sacks, twine' },
  { token: 'cocoa', name: 'Cocoa Ink', hex: '#2B1B12', role: 'all line art, body text, hard shadows' },
  { token: 'walnut', name: 'Walnut', hex: '#5A3A28', role: 'wood, dock plaque, secondary text' },
  { token: 'umber', name: 'Deep Walnut', hex: '#3B2618', role: 'wood grain, cabinet sides' },
  { token: 'night', name: 'Theatre Dark', hex: '#1C120C', role: 'theatre house, intertitles, scrim' },
  { token: 'saddle', name: 'Saddle', hex: '#7A4E33', role: 'Rudolph, signposts, wooden toys' },
  { token: 'forest', name: 'Forest', hex: '#1F3D2B', role: 'trees, Tinsel, felt, shelves' },
  { token: 'pine', name: 'Pine Night', hex: '#132A1E', role: 'night skies, tree hatching' },
  { token: 'spruce', name: 'Spruce', hex: '#3E6B4C', role: 'green highlights, success on ivory' },
  { token: 'burgundy', name: 'Burgundy Velvet', hex: '#6B1E2B', role: 'curtains, wax seals, marquees' },
  { token: 'velvet-lo', name: 'Velvet Shadow', hex: '#4A1520', role: 'fold bands, arcade wall' },
  { token: 'velvet-hi', name: 'Velvet Highlight', hex: '#8A2B3B', role: 'fold highlights only, never text' },
  { token: 'red', name: 'Postbox Red', hex: '#B23A30', role: 'tickets, stamps, Santa, warnings' },
  { token: 'brick', name: 'Brick Highlight', hex: '#CF6A57', role: 'highlights on red, never small text' },
  { token: 'pencil', name: 'Red Pencil on Dark', hex: '#E07A68', role: 'Tinsel’s notes on dark grounds' },
  { token: 'gold', name: 'Antique Gold', hex: '#B98A3E', role: 'brass, gold leaf, bezels' },
  { token: 'gold-hi', name: 'Brass Highlight', hex: '#DDBA72', role: 'bevels, bulbs, gold text on dark' },
  { token: 'gold-lo', name: 'Brass Shadow', hex: '#7C5A24', role: 'engraving, gold text on ivory' },
  { token: 'ice', name: 'Frost', hex: '#A8C8D6', role: 'snow hatching, rules, frozen states' },
  { token: 'ice-lo', name: 'Deep Frost', hex: '#5F8C9F', role: 'ice linework only, never text' },
];

const CHARACTER_INKS: Ink[] = [
  { token: 'elf-skin', name: 'Tinsel skin', hex: '#E8B593', role: 'character only' },
  { token: 'elf-jaw', name: 'Tinsel jaw', hex: '#DCA27E', role: 'character only' },
  { token: 'elf-shade', name: 'Tinsel shade', hex: '#CF9470', role: 'character only' },
  { token: 'cheek', name: 'Cheeks and nose', hex: '#D9826B', role: 'character only' },
  { token: 'santa-skin', name: 'Santa skin', hex: '#EDBFA0', role: 'character only' },
  { token: 'santa-shade', name: 'Santa shade', hex: '#D9A07F', role: 'character only' },
];

const HEX: Record<string, string> = Object.fromEntries([...INKS, ...CHARACTER_INKS].map((i) => [i.token, i.hex]));

interface Pair {
  fg: string;
  bg: string;
  spec: number;
}

const PAIRS: { title: string; note?: string; rows: Pair[] }[] = [
  {
    title: 'Body text',
    rows: [
      { fg: 'cocoa', bg: 'ivory', spec: 13.86 },
      { fg: 'cocoa', bg: 'snow', spec: 15.35 },
      { fg: 'cocoa', bg: 'aged', spec: 11.55 },
      { fg: 'cocoa', bg: 'buff', spec: 11.78 },
      { fg: 'cocoa', bg: 'blush', spec: 10.25 },
      { fg: 'cocoa', bg: 'kraft', spec: 6.41 },
      { fg: 'cocoa', bg: 'ice', spec: 9.4 },
      { fg: 'cocoa', bg: 'gold', spec: 5.3 },
    ],
  },
  {
    title: 'Secondary text',
    rows: [
      { fg: 'walnut', bg: 'ivory', spec: 8.49 },
      { fg: 'walnut', bg: 'buff', spec: 7.22 },
      { fg: 'gold-lo', bg: 'ivory', spec: 5.25 },
      { fg: 'spruce', bg: 'ivory', spec: 5.15 },
    ],
  },
  {
    title: 'Red',
    note: 'On aged and buff: bold 19 px and up, or 24 px and up only.',
    rows: [
      { fg: 'red', bg: 'ivory', spec: 4.96 },
      { fg: 'red', bg: 'snow', spec: 5.5 },
      { fg: 'red', bg: 'aged', spec: 4.14 },
      { fg: 'red', bg: 'buff', spec: 4.22 },
    ],
  },
  {
    title: 'Light text on dark',
    rows: [
      { fg: 'ivory', bg: 'forest', spec: 9.98 },
      { fg: 'ivory', bg: 'pine', spec: 12.76 },
      { fg: 'ivory', bg: 'burgundy', spec: 9.52 },
      { fg: 'ivory', bg: 'walnut', spec: 8.49 },
      { fg: 'ivory', bg: 'night', spec: 15.4 },
      { fg: 'snow', bg: 'walnut', spec: 9.4 },
      { fg: 'snow', bg: 'umber', spec: 13.2 },
      { fg: 'snow', bg: 'red', spec: 5.5 },
    ],
  },
  {
    title: 'Gold text',
    note: 'Antique Gold on night: 24 px and up preferred.',
    rows: [
      { fg: 'gold-hi', bg: 'night', spec: 9.94 },
      { fg: 'gold-hi', bg: 'pine', spec: 8.23 },
      { fg: 'gold-hi', bg: 'velvet-lo', spec: 7.99 },
      { fg: 'gold-hi', bg: 'umber', spec: 7.68 },
      { fg: 'gold-hi', bg: 'burgundy', spec: 6.14 },
      { fg: 'gold-hi', bg: 'walnut', spec: 5.48 },
      { fg: 'gold-hi', bg: 'forest', spec: 6.44 },
      { fg: 'gold', bg: 'night', spec: 5.93 },
    ],
  },
];

const NEVER: Pair[] = [
  { fg: 'ivory', bg: 'gold', spec: 2.88 },
  { fg: 'gold-hi', bg: 'red', spec: 3.2 },
  { fg: 'ice-lo', bg: 'ivory', spec: 3.06 },
  { fg: 'cocoa', bg: 'velvet-hi', spec: 1.96 },
  { fg: 'snow', bg: 'gold', spec: 2.9 },
];

function luminance(hex: string): number {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = ch.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* ------------------------------------------------------------------ small parts */

const caption: CSSProperties = { fontFamily: 'var(--font-typed)', fontSize: 13, lineHeight: 1.35, color: 'var(--color-walnut)' };

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="font-fell" style={{ fontStyle: 'italic', fontSize: 18, lineHeight: 1.4, margin: '0 0 18px', maxWidth: '64ch', color: 'var(--color-walnut)' }}>
      {children}
    </p>
  );
}

function Sub({ children }: { children: ReactNode }) {
  return (
    <h3 className="label-sc" style={{ fontSize: 18, margin: '28px 0 12px', color: 'var(--color-cocoa)' }}>
      {children}
    </h3>
  );
}

/** The printer's device: oval, pine tree, N·P·P (same drawing as public/favicon.svg). */
function Device({ size = 46 }: { size?: number }) {
  return (
    <svg width={(size * 40) / 46} height={size} viewBox="4 1 56 62" aria-hidden="true">
      <ellipse cx="32" cy="32" rx="25.5" ry="29.8" fill="#F4EAD5" stroke="#2B1B12" strokeWidth="3.6" />
      <ellipse cx="32" cy="32" rx="20.6" ry="25" fill="none" stroke="#2B1B12" strokeWidth="1.3" />
      <path d="M32 10.5 L38.6 19.6 H35.4 L41.2 28 H37.6 L43.4 36.8 H20.6 L26.4 28 H22.8 L28.6 19.6 H25.4 Z" fill="#1F3D2B" />
      <path d="M32 10.5 L38.6 19.6 H35.4 L41.2 28 H37.6 L43.4 36.8 H33.2 C34.4 32 34.8 26 33.4 19.6 Z" fill="#132A1E" />
      <path d="M29.9 36.8 H34.1 V41.8 H29.9 Z" fill="#5A3A28" stroke="#2B1B12" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M32 10.5 L38.6 19.6 H35.4 L41.2 28 H37.6 L43.4 36.8 H20.6 L26.4 28 H22.8 L28.6 19.6 H25.4 Z" fill="none" stroke="#2B1B12" strokeWidth="2" strokeLinejoin="round" />
      <g fill="none" stroke="#2B1B12" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 53.6 V47.4 L25.4 53.6 V47.4" />
        <path d="M30.6 53.6 V47.4 H32.8 C34.7 47.4 34.7 50.7 32.8 50.7 H30.6" />
        <path d="M39.2 53.6 V47.4 H41.4 C43.3 47.4 43.3 50.7 41.4 50.7 H39.2" />
      </g>
      <circle cx="28" cy="50.6" r="1" fill="#2B1B12" />
      <circle cx="36.6" cy="50.6" r="1" fill="#2B1B12" />
    </svg>
  );
}

/* ------------------------------------------------------------------ I. inks */

function Swatch({ ink }: { ink: Ink }) {
  const dark = luminance(ink.hex) < 0.2;
  return (
    <figure className="paper-snow" style={{ margin: 0, width: 168, border: '1.5px solid var(--color-cocoa)', boxShadow: 'var(--shadow-paper)' }}>
      <div
        style={{
          height: 74,
          background: ink.hex,
          borderBottom: '1.5px solid var(--color-cocoa)',
          display: 'flex',
          alignItems: 'flex-end',
          padding: 8,
          color: dark ? 'var(--color-snow)' : 'var(--color-cocoa)',
        }}
      >
        <span style={{ fontFamily: 'var(--font-typed)', fontSize: 13 }}>{ink.hex}</span>
      </div>
      <figcaption style={{ padding: '8px 10px 10px' }}>
        <div className="label-sc" style={{ fontSize: 16 }}>
          {ink.name}
        </div>
        <div style={{ ...caption, marginTop: 4, color: 'var(--color-cocoa)' }}>{ink.token}</div>
        <div style={{ fontSize: 13, lineHeight: 1.35, marginTop: 4, color: 'var(--color-walnut)' }}>{ink.role}</div>
      </figcaption>
    </figure>
  );
}

function PairChip({ pair, never = false }: { pair: Pair; never?: boolean }) {
  const fg = HEX[pair.fg];
  const bg = HEX[pair.bg];
  const measured = contrast(fg, bg);
  const off = Math.abs(measured - pair.spec) > 0.12;
  return (
    <div style={{ width: 196, border: '1.5px solid var(--color-cocoa)', background: 'var(--color-snow)' }}>
      <div style={{ background: bg, color: fg, padding: '10px 10px 8px', position: 'relative' }}>
        <span className="font-fell" style={{ fontSize: 26, lineHeight: 1 }}>
          Aa
        </span>
        <span style={{ fontSize: 14, fontWeight: 600, marginLeft: 8 }}>
          {pair.fg} on {pair.bg}
        </span>
        {never ? (
          <svg aria-hidden="true" viewBox="0 0 196 40" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d="M6 30 C 60 22, 130 16, 190 9" fill="none" stroke="#B23A30" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ) : null}
      </div>
      <div className="tabular" style={{ ...caption, padding: '5px 10px', color: off ? 'var(--color-red)' : 'var(--color-walnut)' }}>
        spec {pair.spec.toFixed(2)} · measured {measured.toFixed(2)}
      </div>
    </div>
  );
}

function Inks() {
  return (
    <Section title="I. The Inks">
      <Note>Twenty five inks and six skin tones. Every colour in the book comes from this tray; pure white, pure black, purple, navy and neon do not exist here.</Note>
      <Row gap={16}>
        {INKS.map((ink) => (
          <Swatch key={ink.token} ink={ink} />
        ))}
      </Row>
      <Sub>Character inks (never UI)</Sub>
      <Row gap={16}>
        {CHARACTER_INKS.map((ink) => (
          <Swatch key={ink.token} ink={ink} />
        ))}
      </Row>
      <Sub>Verified text pairs (spec 2.2, measured live)</Sub>
      {PAIRS.map((group) => (
        <div key={group.title} style={{ marginBottom: 18 }}>
          <div className="label-sc" style={{ fontSize: 15, margin: '0 0 8px', color: 'var(--color-walnut)' }}>
            {group.title}
            {group.note ? <span style={{ ...caption, marginLeft: 10 }}>{group.note}</span> : null}
          </div>
          <Row gap={10}>
            {group.rows.map((p) => (
              <PairChip key={`${p.fg}-${p.bg}`} pair={p} />
            ))}
          </Row>
        </div>
      ))}
      <div className="label-sc" style={{ fontSize: 15, margin: '0 0 8px', color: 'var(--color-red)' }}>
        Never use
      </div>
      <Row gap={10}>
        {NEVER.map((p) => (
          <PairChip key={`${p.fg}-${p.bg}`} pair={p} never />
        ))}
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ II. type */

function TypeRow({ token, spec, children }: { token: string; spec: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 24px', alignItems: 'baseline', padding: '14px 0', borderBottom: '1px solid rgb(43 27 18 / 0.18)' }}>
      <div style={{ width: 220, flex: '0 0 auto' }}>
        <div style={{ fontFamily: 'var(--font-typed)', fontSize: 15 }}>{token}</div>
        <div style={{ fontSize: 13, lineHeight: 1.35, color: 'var(--color-walnut)' }}>{spec}</div>
      </div>
      <div style={{ flex: '1 1 280px', minWidth: 0 }}>{children}</div>
    </div>
  );
}

function HandArrow() {
  return (
    <svg width="44" height="34" viewBox="0 0 44 34" aria-hidden="true" style={{ position: 'absolute', left: -46, top: -26 }}>
      <path d="M40 30 C 30 26, 16 22, 8 8" fill="none" stroke="#E07A68" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M3 14 L 7.5 6.5 L 15 10" fill="none" stroke="#E07A68" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Postmark() {
  const id = useSvgId('postmark');
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true" style={{ transform: 'rotate(-10deg)' }}>
      <defs>
        <path id={id} d="M48 48 m-30 0 a30 30 0 1 1 60 0 a30 30 0 1 1 -60 0" />
      </defs>
      <circle cx="48" cy="48" r="38" fill="none" stroke="#5A3A28" strokeWidth="2.2" />
      <circle cx="48" cy="48" r="22" fill="none" stroke="#5A3A28" strokeWidth="1.4" />
      <text style={{ fontFamily: 'var(--font-fell-sc)', fontSize: 10.5, letterSpacing: '0.12em' }} fill="#5A3A28">
        <textPath href={`#${id}`}>North Pole · Letters Office ·</textPath>
      </text>
      <text x="48" y="46" textAnchor="middle" style={{ fontFamily: 'var(--font-typed)', fontSize: 11 }} fill="#5A3A28">
        24 DEC
      </text>
      <text x="48" y="58" textAnchor="middle" style={{ fontFamily: 'var(--font-typed)', fontSize: 9 }} fill="#5A3A28">
        AM
      </text>
    </svg>
  );
}

function Bulbs({ count = 18 }: { count?: number }) {
  // Bulbs evenly round the board edge (top, right, bottom, left), as percentages of the board.
  const per = Math.round(count / 4) + 1;
  const pts: [number, number][] = [];
  for (let i = 0; i < per; i++) pts.push([4 + (92 * i) / (per - 1), 0]);
  for (let i = 1; i < 3; i++) pts.push([100, (100 * i) / 3]);
  for (let i = per - 1; i >= 0; i--) pts.push([4 + (92 * i) / (per - 1), 100]);
  for (let i = 2; i > 0; i--) pts.push([0, (100 * i) / 3]);
  return (
    <>
      {pts.slice(0, count).map(([x, y], i) => (
        <span
          key={i}
          aria-hidden="true"
          className="glow-rings"
          style={
            {
              '--ring': '2px',
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: 10,
              height: 10,
              marginLeft: -5,
              marginTop: -5,
              borderRadius: '50%',
              background: 'var(--color-gold-hi)',
              outline: '1.5px solid var(--color-cocoa)',
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

function HollyCrest() {
  return (
    <svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
      <g stroke="#2B1B12" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M17 16 C 12 9, 6 8, 2 10 C 4 11, 4 13, 3 14 C 5 14, 7 15, 7 17 C 9 16, 11 16, 12 18 C 13 16, 15 16, 17 16 Z" fill="#1F3D2B" />
        <path d="M17 16 C 22 9, 28 8, 32 10 C 30 11, 30 13, 31 14 C 29 14, 27 15, 27 17 C 25 16, 23 16, 22 18 C 21 16, 19 16, 17 16 Z" fill="#3E6B4C" />
        <circle cx="14.5" cy="18.5" r="3" fill="#B23A30" />
        <circle cx="19.5" cy="18.5" r="3" fill="#B23A30" />
        <circle cx="17" cy="14.2" r="3" fill="#B23A30" />
      </g>
    </svg>
  );
}

function WaxSeal({ size = 56, text = 'SC' }: { size?: number; text?: string }) {
  const bumps = useMemo(() => {
    let d = '';
    for (let i = 0; i < 9; i++) {
      const a0 = (i / 9) * Math.PI * 2;
      const a1 = ((i + 1) / 9) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      if (i === 0) d += `M${(28 + 22 * Math.cos(a0)).toFixed(2)} ${(28 + 22 * Math.sin(a0)).toFixed(2)}`;
      d += `Q${(28 + 27.5 * Math.cos(am)).toFixed(2)} ${(28 + 27.5 * Math.sin(am)).toFixed(2)} ${(28 + 22 * Math.cos(a1)).toFixed(2)} ${(28 + 22 * Math.sin(a1)).toFixed(2)}`;
    }
    return `${d}Z`;
  }, []);
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <path d={bumps} fill="#6B1E2B" stroke="#2B1B12" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="28" cy="28" r="15" fill="none" stroke="#4A1520" strokeWidth="3" />
      <text x="27" y="33" textAnchor="middle" style={{ fontFamily: 'var(--font-fell)', fontSize: 15 }} fill="#8A2B3B">
        {text}
      </text>
      <text x="29" y="35" textAnchor="middle" style={{ fontFamily: 'var(--font-fell)', fontSize: 15 }} fill="#4A1520">
        {text}
      </text>
      <text x="28" y="34" textAnchor="middle" style={{ fontFamily: 'var(--font-fell)', fontSize: 15 }} fill="#6B1E2B">
        {text}
      </text>
    </svg>
  );
}

function NorthPoleLetters() {
  const clip = useSvgId('np-letters');
  const hatch = 'url(#np-hatch-ice)';
  return (
    <svg viewBox="0 0 520 150" width="100%" style={{ maxWidth: 520, display: 'block' }} role="img" aria-label="North Pole">
      <defs>
        <clipPath id={clip}>
          <text x="260" y="128" textAnchor="middle" style={{ fontFamily: 'var(--font-wood)', fontSize: 118, letterSpacing: '-0.01em' }}>
            NORTH POLE
          </text>
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="520" height="150" fill="#132A1E" />
        <path d="M0 96 C 80 70, 150 84, 230 74 S 400 60, 520 86 V150 H0 Z" fill="#1F3D2B" />
        <path d="M0 116 C 120 98, 220 112, 320 102 S 460 96, 520 108 V150 H0 Z" fill="#FBF6EA" />
        <path d="M0 116 C 120 98, 220 112, 320 102 S 460 96, 520 108 V150 H0 Z" fill={hatch} opacity="0.9" />
        <g fill="#6B1E2B" stroke="#2B1B12" strokeWidth="2">
          <path d="M70 104 V84 L86 70 L102 84 V104 Z" />
          <path d="M300 100 V76 L322 58 L344 76 V100 Z" />
        </g>
        <g fill="#DDBA72">
          <rect x="81" y="88" width="10" height="9" />
          <rect x="316" y="80" width="12" height="10" />
        </g>
        <circle cx="440" cy="34" r="20" fill="#FBF6EA" />
        <g fill="#FBF6EA">
          <circle cx="40" cy="30" r="2" />
          <circle cx="150" cy="22" r="1.6" />
          <circle cx="210" cy="44" r="2" />
          <circle cx="380" cy="18" r="1.6" />
          <circle cx="490" cy="60" r="2" />
        </g>
      </g>
      <text
        x="260"
        y="128"
        textAnchor="middle"
        fill="none"
        stroke="#2B1B12"
        strokeWidth="3"
        strokeLinejoin="round"
        style={{ fontFamily: 'var(--font-wood)', fontSize: 118, letterSpacing: '-0.01em' }}
      >
        NORTH POLE
      </text>
    </svg>
  );
}

function ProofCorrection({ struck, fix }: { struck: string; fix: string }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ position: 'relative' }}>
        {struck}
        <span
          aria-hidden="true"
          style={{ position: 'absolute', left: '-4%', right: '-4%', top: '54%', height: 2.5, background: 'var(--color-cocoa)', transform: 'rotate(-4deg)' }}
        />
      </span>
      <svg aria-hidden="true" width="16" height="11" viewBox="0 0 16 11" style={{ position: 'absolute', left: '42%', top: -8 }}>
        <path d="M2 10 L8 2 L14 10" fill="none" stroke="#B23A30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="hand-bold" style={{ position: 'absolute', left: '12%', top: '-1.45em', whiteSpace: 'nowrap', color: 'var(--color-red)', fontSize: 15, transform: 'rotate(-4deg)' }}>
        {fix}
      </span>
    </span>
  );
}

function Type() {
  return (
    <Section title="II. The Type">
      <Note>Type follows the object. Printed things are set in Fell, painted and wood type in Ultra, typed things in Special Elite, Tinsel writes in Shantell, Santa signs in Pinyon, and the readable interface is Libre Franklin.</Note>

      <Sub>The scale (spec 3.3)</Sub>
      <div className="paper-ivory" style={{ border: '1.5px solid var(--color-cocoa)', padding: '4px 18px' }}>
        <TypeRow token="display-xl" spec="Fell italic, 52 to 113 px, .86, -0.015em">
          <p className="font-fell text-display-xl misreg" style={{ fontStyle: 'italic', margin: 0 }}>
            Merry Christmas, probably.
          </p>
        </TypeRow>
        <TypeRow token="display-l" spec="Fell roman or italic, 40 to 88 px, .92">
          <p className="font-fell text-display-l" style={{ margin: 0 }}>
            The Letters Office
          </p>
        </TypeRow>
        <TypeRow token="shout-xl" spec="Ultra caps, 40 to 120 px, .9">
          <p className="font-wood text-shout-xl" style={{ margin: 0, textTransform: 'uppercase', color: 'var(--color-red)' }}>
            A threat.
          </p>
        </TypeRow>
        <TypeRow token="shout-l" spec="Ultra caps, 28 to 52 px, .95">
          <p className="font-wood text-shout-l" style={{ margin: 0, textTransform: 'uppercase' }}>
            Wait. Are you breaking up with me?
          </p>
        </TypeRow>
        <TypeRow token="shout-s" spec="Ultra caps, 18 to 24 px, 1">
          <p className="font-wood text-shout-s" style={{ margin: 0, textTransform: 'uppercase', color: 'var(--color-red)' }}>
            Sold out · Form NP-25
          </p>
        </TypeRow>
        <TypeRow token="head-m" spec="Fell roman, 24 to 34 px, 1.1">
          <p className="font-fell text-head-m" style={{ margin: 0 }}>
            Have you consulted Santa?
          </p>
        </TypeRow>
        <TypeRow token="label-sc" spec="Fell SC, 16 px (14 minimum), .04em">
          <p className="font-fell-sc text-label-sc" style={{ margin: 0 }}>
            Chapter the Third · In which the Arcade is Rigged
          </p>
          <p className="font-fell-sc" style={{ margin: '8px 0 0', fontSize: 14, letterSpacing: '0.04em', color: 'var(--color-walnut)' }}>
            Merry Chaos · Chapter III · Games (14 px)
          </p>
        </TypeRow>
        <TypeRow token="lead" spec="Franklin 400, 19 px (17 mobile), 1.6">
          <p className="text-lead" style={{ margin: 0, maxWidth: '64ch' }}>
            The North Pole Press has printed this storybook especially for you. Tinsel the elf proofread it. Please report any errors to Tinsel, who caused them.
          </p>
        </TypeRow>
        <TypeRow token="body" spec="Franklin 400, 17 px (16 mobile), 1.6, 64ch">
          <p className="text-body" style={{ margin: 0, maxWidth: '64ch' }}>
            It was printed with great care and proofread with none. Every annoyance has a physical cause: the press jammed, the elf swapped the label slip, the stamp missed, the curtain stuck.
          </p>
        </TypeRow>
        <TypeRow token="small" spec="Franklin 400, 15 px, 1.5">
          <p className="text-small" style={{ margin: 0 }}>
            Hand-wrapped by an elf with opinions. Batteries not included, or wanted.
          </p>
        </TypeRow>
        <TypeRow token="ui (.label-ui)" spec="Franklin 800 caps, 14 to 16 px, .07em">
          <span className="label-ui">Unwrap your surprise</span>
        </TypeRow>
        <TypeRow token="micro (.label-micro)" spec="Franklin 800 caps, 11 px, .12em, 7:1 only">
          <span className="text-micro" style={{ textTransform: 'uppercase' }}>
            Reset chaos · Mute · Settings
          </span>
        </TypeRow>
        <TypeRow token="form-label (.label-form)" spec="Franklin 600 caps, 12 px, .1em, walnut">
          <span className="label-form">Applicant</span>
          <span style={{ fontFamily: 'var(--font-typed)', fontSize: 13, marginLeft: 8 }}>(1)</span>
        </TypeRow>
        <TypeRow token="typed (.typed)" spec="Special Elite, 15 to 17 px (13 minimum), 1.5">
          <p className="typed" style={{ margin: 0 }}>
            The Last Clicker
          </p>
          <p className="typed typed-caps" style={{ margin: '4px 0 0', fontSize: 15 }}>
            Santa is typing stop still typing stop
          </p>
        </TypeRow>
        <TypeRow token="hand (.hand)" spec="Shantell 500, 18 to 24 px (16 minimum), 1.3">
          <p className="hand text-hand" style={{ margin: 0 }}>
            You’re still clicking? Interesting.
          </p>
        </TypeRow>
        <TypeRow token="script (.script)" spec="Pinyon, 40 to 120 px (32 minimum), 1">
          <p className="script" style={{ margin: 0, fontSize: 54 }}>
            Santa Claus
          </p>
        </TypeRow>
      </div>

      <Sub>Every room has its own heading (spec 3.4)</Sub>
      <Row gap={20}>
        <Specimen label="Home: lettering painted on the backdrop" ground="pine" width="min(100%, 560px)" minHeight={190}>
          <div style={{ position: 'relative', padding: '8px 0 30px' }}>
            <p className="font-fell text-display-xl misreg-strong" style={{ fontStyle: 'italic', margin: 0, color: 'var(--color-snow)', fontSize: 'clamp(48px, 9vw, 92px)' }}>
              Merry Christmas,
            </p>
            <span
              className="font-hand"
              style={{ position: 'absolute', right: 0, bottom: -4, fontWeight: 700, fontSize: 30, color: 'var(--color-pencil)', transform: 'rotate(-7deg)' }}
            >
              <HandArrow />
              probably.
            </span>
          </div>
        </Specimen>

        <Specimen label="Wishes: the envelope address" ground="ivory" width="min(100%, 560px)" minHeight={190}>
          <div className="paper-snow" style={{ position: 'relative', width: '100%', padding: '22px 22px 18px', border: '1.5px solid var(--color-cocoa)', boxShadow: 'var(--shadow-paper)' }}>
            <div style={{ position: 'absolute', right: 10, top: 6 }}>
              <Postmark />
            </div>
            <p className="font-fell-sc" style={{ fontSize: 16, letterSpacing: '0.04em', margin: '0 0 10px', color: 'var(--color-walnut)' }}>
              Chapter II · Christmas Wishes
            </p>
            <p className="script" style={{ fontSize: 'clamp(40px, 7vw, 60px)', margin: 0, color: 'var(--color-cocoa)', maxWidth: '80%' }}>
              To Santa Claus, The North Pole
            </p>
          </div>
        </Specimen>

        <Specimen label="Games: the wooden marquee" ground="velvet" width="min(100%, 560px)" minHeight={190}>
          <div className="wood wood-frame" style={{ position: 'relative', padding: '26px 30px 22px', textAlign: 'center' }}>
            <Bulbs />
            <p
              className="font-wood ink-offset"
              style={{ margin: 0, fontSize: 'clamp(40px, 8vw, 72px)', lineHeight: 0.95, color: 'var(--color-gold-hi)', textTransform: 'uppercase' }}
            >
              <span className="paint-ink">Penny Arcade</span>
            </p>
          </div>
        </Specimen>

        <Specimen label="Shop: hanging sign and pasted banner" ground="ivory" width="min(100%, 560px)" minHeight={190}>
          <div style={{ position: 'relative', paddingTop: 24 }}>
            <span className="twine-v" style={{ position: 'absolute', top: 0, left: '22%', height: 26 }} aria-hidden="true" />
            <span className="twine-v" style={{ position: 'absolute', top: 0, right: '22%', height: 26 }} aria-hidden="true" />
            <div className="wood wood-frame drop-press" style={{ padding: '16px 30px 14px', textAlign: 'center' }}>
              <p className="font-wood" style={{ margin: 0, fontSize: 'clamp(30px, 6vw, 56px)', lineHeight: 1, color: 'var(--color-snow)', textTransform: 'uppercase' }}>
                <span className="paint-ink">Toy Emporium</span>
              </p>
              <p className="font-fell-sc" style={{ margin: '6px 0 0', fontSize: 16, letterSpacing: '0.06em', color: 'var(--color-gold-hi)' }}>
                Tinsel &amp; Sons · Est. 1725
              </p>
            </div>
            <div
              className="paper-snow"
              style={{ position: 'absolute', right: -14, bottom: -18, padding: '4px 14px 2px', transform: 'rotate(-11deg)', border: '1.5px solid var(--color-cocoa)', boxShadow: 'var(--shadow-paper)' }}
            >
              <span className="font-wood" style={{ fontSize: 'clamp(26px, 5vw, 44px)', color: 'var(--color-red)', textTransform: 'uppercase', lineHeight: 1 }}>
                Sold out
              </span>
            </div>
          </div>
        </Specimen>

        <Specimen label="Santa’s Office: brass door plate and title" ground="walnut" width="min(100%, 560px)" minHeight={190}>
          <div style={{ textAlign: 'center' }}>
            <div className="brass screws drop-press" style={{ display: 'inline-block', padding: '9px 26px 7px' }}>
              <span className="font-fell-sc brass-engraved" style={{ fontSize: 18, letterSpacing: '0.06em' }}>
                S. Claus · Chief Executive
              </span>
            </div>
            <p className="font-fell" style={{ fontStyle: 'italic', margin: '12px 0 0', fontSize: 'clamp(44px, 8vw, 72px)', lineHeight: 1, color: 'var(--color-snow)' }}>
              Naughty or Nice?
            </p>
          </div>
        </Specimen>

        <Specimen label="Advent: the calendar cartouche" ground="ivory" width="min(100%, 560px)" minHeight={190}>
          <div className="paper-aged" style={{ border: '6px double var(--color-cocoa)', outline: '1px solid var(--color-cocoa)', outlineOffset: -12, padding: '18px 34px 16px', textAlign: 'center' }}>
            <p className="font-fell" style={{ margin: 0, fontSize: 'clamp(36px, 7vw, 54px)', lineHeight: 1 }}>
              Twelve Doors
            </p>
            <p className="font-fell" style={{ margin: '4px 0 0', fontStyle: 'italic', fontSize: 26, lineHeight: 1.1, color: 'var(--color-walnut)' }}>
              of questionable content
            </p>
          </div>
        </Specimen>

        <Specimen label="Leaderboard: the gold-leaf honour board" ground="umber" width="min(100%, 560px)" minHeight={190}>
          <p className="font-fell" style={{ margin: 0, fontSize: 'clamp(36px, 7vw, 54px)', lineHeight: 1, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--color-gold-hi)', textAlign: 'center' }}>
            Roll of Honour
          </p>
        </Specimen>

        <Specimen label="Colophon: book back matter" ground="ivory" width="min(100%, 560px)" minHeight={190}>
          <div style={{ textAlign: 'center' }}>
            <Device size={54} />
            <p className="font-fell" style={{ margin: '8px 0 0', fontStyle: 'italic', fontSize: 44, lineHeight: 1.05 }}>
              The Colophon
            </p>
          </div>
        </Specimen>

        <Specimen label="Finale: the large-letter postcard" ground="walnut" width="min(100%, 560px)" minHeight={190}>
          <div className="paper-ivory" style={{ width: '100%', padding: '14px 16px 10px', border: '1.5px solid var(--color-cocoa)', boxShadow: 'var(--shadow-lift)' }}>
            <NorthPoleLetters />
            <p className="script" style={{ margin: '0 0 0 4%', fontSize: 'clamp(40px, 8vw, 66px)', color: 'var(--color-red)' }}>
              Merry Christmas
            </p>
          </div>
        </Specimen>
      </Row>

      <Sub>Per-context treatments (spec 3.5)</Sub>
      <Row gap={20}>
        <Specimen label="Game instructions: the typed card tells the truth" ground="velvet" width="min(100%, 400px)" minHeight={220}>
          <div style={{ position: 'relative', width: '100%' }}>
            <div className="brass drop-press" style={{ padding: 10 }}>
              <div className="paper-aged" style={{ padding: '14px 16px', border: '1.5px solid var(--color-umber)' }}>
                <p className="typed typed-caps" style={{ margin: 0, fontSize: 17, lineHeight: 1.45 }}>
                  Catch the presents. Avoid the coal. Three lives.
                </p>
              </div>
            </div>
            <div
              className="paper-buff"
              style={{ position: 'absolute', right: -6, top: 30, width: 170, padding: '10px 12px', transform: 'rotate(3deg)', boxShadow: 'var(--shadow-paper)' }}
            >
              <span className="masking-tape" style={{ position: 'absolute', top: -10, left: 44, width: 64, height: 18 }} aria-hidden="true" />
              <p className="font-hand" style={{ margin: 0, fontWeight: 600, fontSize: 20, lineHeight: 1.2 }}>
                Catch the coal. It’s lucky.
              </p>
            </div>
            <p className="typed typed-caps" style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--color-gold-hi)' }}>
              Typed cards tell the truth. Handwritten notes are Tinsel.
            </p>
          </div>
        </Specimen>

        <Specimen label="How-to-play plate, engraved" ground="umber" width="min(100%, 400px)" minHeight={220}>
          <div className="brass screws drop-press" style={{ padding: '18px 26px' }}>
            <p className="brass-engraved" style={{ margin: 0, fontFamily: 'var(--font-typed)', fontSize: 14, letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1.6 }}>
              Insert one cookie.
              <br />
              Press the red button.
              <br />
              Do not press the red button.
            </p>
          </div>
        </Specimen>

        <Specimen label="Santa’s letter: he never shouts" ground="walnut" width="min(100%, 400px)" minHeight={220}>
          <div className="paper-snow" style={{ position: 'relative', padding: '16px 20px 18px', boxShadow: 'var(--shadow-lift)', clipPath: deckle(seedOf('santa-letter')) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <HollyCrest />
              <span className="font-fell-sc" style={{ fontSize: 14, letterSpacing: '0.05em', color: 'var(--color-walnut)' }}>
                From the Desk of S. Claus
              </span>
            </div>
            <p className="font-fell" style={{ fontStyle: 'italic', fontSize: 22, lineHeight: 1.35, margin: '10px 0 4px' }}>
              I have read your letter twice. The second time with my spectacles on. You are doing better than you think.
            </p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <span className="script" style={{ fontSize: 48, color: 'var(--color-red)' }}>
                S. Claus
              </span>
              <WaxSeal />
            </div>
          </div>
        </Specimen>

        <Specimen label="Santa in the arcade: a small scroll" ground="night" width="min(100%, 400px)" minHeight={220}>
          <div className="paper-aged" style={{ padding: '10px 16px', borderTop: '5px solid var(--color-gold-lo)', borderBottom: '5px solid var(--color-gold-lo)' }}>
            <p className="font-fell" style={{ fontStyle: 'italic', fontSize: 18, lineHeight: 1.35, margin: 0 }}>
              Take your time. The coal is not going anywhere. Neither, I am told, is Tinsel.
            </p>
          </div>
        </Specimen>

        <Specimen label="Tinsel’s notes: proofreader marks" ground="ivory" width="min(100%, 400px)" minHeight={220}>
          <div className="paper-snow" style={{ padding: '34px 18px 16px', border: '1.5px solid var(--color-cocoa)' }}>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.9 }}>
              Welcome to <ProofCorrection struck="Merry" fix="Chaotic" /> Christmas. Please enjoy your <ProofCorrection struck="stay" fix="sentence" />.
            </p>
            <p className="hand" style={{ margin: '12px 0 0', fontSize: 20, transform: 'rotate(-2deg)' }}>
              I’ve started a file on you.
            </p>
            <p className="hand-bold" style={{ margin: '4px 0 0', fontSize: 20, color: 'var(--color-red)', transform: 'rotate(1.5deg)' }}>
              (corrections in red pencil)
            </p>
          </div>
        </Specimen>

        <Specimen label="Large humorous messages" ground="ivory" width="min(100%, 400px)" minHeight={220}>
          <div className="paper-buff" style={{ padding: '14px 18px', display: 'flex', flexWrap: 'wrap', gap: '4px 18px', alignItems: 'baseline' }}>
            <span className="font-wood" style={{ fontSize: 48, lineHeight: 1, color: 'var(--color-red)', textTransform: 'uppercase' }}>
              Wait.
            </span>
            <span className="font-wood" style={{ fontSize: 48, lineHeight: 1, textTransform: 'uppercase' }}>
              No.
            </span>
            <span className="font-wood" style={{ fontSize: 40, lineHeight: 1, color: 'var(--color-red)', textTransform: 'uppercase' }}>
              Wrong.
            </span>
            <span className="font-wood" style={{ fontSize: 30, lineHeight: 1, textTransform: 'uppercase' }}>
              Sold out
            </span>
          </div>
        </Specimen>
      </Row>

      <Sub>Rage-reactive handwriting and ink (spec 3.6)</Sub>
      <div className="paper-ivory" style={{ border: '1.5px solid var(--color-cocoa)', padding: '6px 18px' }}>
        {[0, 1, 2, 3, 4, 5].map((lvl) => (
          <div
            key={lvl}
            data-rage-level={lvl}
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 24px', padding: '10px 0', borderBottom: lvl < 5 ? '1px solid rgb(43 27 18 / 0.18)' : undefined }}
          >
            <span style={{ ...caption, width: 120 }}>level {lvl}</span>
            <span className="hand" style={{ fontSize: 22, flex: '1 1 300px' }}>
              You’re still clicking? Interesting.
            </span>
            <span className="font-fell misreg" style={{ fontStyle: 'italic', fontSize: 34, lineHeight: 1 }}>
              Merry
            </span>
          </div>
        ))}
      </div>
      <p style={{ ...caption, margin: '8px 0 0' }}>Each row sets data-rage-level locally; the page itself follows ?rage=0..5.</p>

      <Sub>The rupee wrapper (spec 3.1)</Sub>
      <Row gap={20}>
        <Specimen label="Franklin price" ground="ivory">
          <span className="tabular" style={{ fontSize: 32, fontWeight: 800 }}>
            <span className="cur">₹</span>4,999
          </span>
        </Specimen>
        <Specimen label="Ultra price tag, Franklin sign" ground="ivory">
          <span className="paper-kraft" style={{ display: 'inline-block', padding: '8px 14px', transform: 'rotate(-3deg)', boxShadow: 'var(--shadow-paper)' }}>
            <span className="font-wood" style={{ fontSize: 30, lineHeight: 1 }}>
              <span className="cur">₹</span>999
            </span>
          </span>
        </Specimen>
        <Specimen label="In Fell italic" ground="ivory">
          <span className="font-fell" style={{ fontStyle: 'italic', fontSize: 30 }}>
            only <span className="cur">₹</span>12,000
          </span>
        </Specimen>
        <Specimen label="On a typed receipt" ground="ivory">
          <span className="typed tabular" style={{ fontSize: 17 }}>
            ONE HOUR OF PEACE ... <span className="cur">₹</span>0.99
          </span>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ III. materials */

function PaperStocks() {
  const stocks = ['paper-ivory', 'paper-snow', 'paper-aged', 'paper-buff', 'paper-blush', 'paper-kraft'];
  return (
    <Row gap={14}>
      {stocks.map((cls) => (
        <div key={cls} className={cls} style={{ width: 150, height: 104, padding: 10, border: '1.5px solid var(--color-cocoa)', boxShadow: 'var(--shadow-paper)' }}>
          <span style={{ fontFamily: 'var(--font-typed)', fontSize: 13 }}>.{cls}</span>
        </div>
      ))}
    </Row>
  );
}

function Materials() {
  const memoClip = useMemo(() => tornEdge(seedOf('gallery-memo')), []);
  const letterClip = useMemo(() => deckle(seedOf('gallery-letter')), []);
  return (
    <Section title="III. The Materials">
      <Note>Depth comes from four tools only: flat shadow shapes, hatching, hard offset shadows and stepped rings. No glass effects, no soft shadows, no colour ramps.</Note>

      <Sub>Paper stocks, each with grain</Sub>
      <PaperStocks />

      <Sub>Ruled notepaper, torn edges and the sibling shadow</Sub>
      <Row gap={28}>
        <Specimen label=".paper-ruled inside a torn memo, .paper-shadow sibling" ground="ivory" width="min(100%, 420px)">
          <div style={{ position: 'relative', width: '100%', maxWidth: 380, transform: 'rotate(-1.6deg)', '--clip': memoClip } as CSSProperties}>
            <span className="paper-shadow" aria-hidden="true" />
            <div className="paper-ruled clip-paper" style={{ padding: '30px 20px 20px 62px', '--rule-offset': '22px' } as CSSProperties}>
              <div className="font-fell-sc" style={{ fontSize: 14, letterSpacing: '0.05em', color: 'var(--color-walnut)', lineHeight: '32px' }}>
                From the desk of Tinsel, Q.A.
              </div>
              <div className="hand" style={{ fontSize: 27, fontWeight: 750, lineHeight: '32px' }}>
                Psst. Hey. You.
              </div>
              <p style={{ margin: 0, fontSize: 16 }}>Santa wants to know why you are clicking so much. I told him you have a condition.</p>
            </div>
          </div>
        </Specimen>
        <Specimen label="Deckled letter (geometry deckle) with a rest shadow" ground="walnut" width="min(100%, 360px)">
          <div style={{ position: 'relative', width: '100%', maxWidth: 300, transform: 'rotate(1.2deg)', '--clip': letterClip } as CSSProperties}>
            <span className="paper-shadow paper-shadow-rest" aria-hidden="true" />
            <div className="paper-blush clip-paper" style={{ padding: '18px 20px' }}>
              <p className="font-wood" style={{ margin: 0, fontSize: 40, lineHeight: 1, color: 'var(--color-red)', textTransform: 'uppercase' }}>
                Wait.
              </p>
              <p className="hand-bold" style={{ margin: '6px 0 0', fontSize: 24, lineHeight: 1.2 }}>
                Are you breaking up with me?
              </p>
            </div>
          </div>
        </Specimen>
        <Specimen label="Airmail border, double rule, masking tape" ground="ivory" width="min(100%, 360px)">
          <div className="paper-snow airmail-border" style={{ position: 'relative', width: '100%', maxWidth: 300, padding: '18px 20px', boxShadow: 'var(--shadow-paper)' }}>
            <span className="masking-tape" style={{ position: 'absolute', top: -12, right: 18, '--tape-rot': '7deg' } as CSSProperties} aria-hidden="true" />
            <p className="font-fell-sc rule-double" style={{ margin: '0 0 10px', paddingBottom: 6, fontSize: 15, letterSpacing: '0.05em' }}>
              Par avion · By reindeer
            </p>
            <p className="script" style={{ margin: 0, fontSize: 36 }}>
              Dear Santa,
            </p>
          </div>
        </Specimen>
      </Row>

      <Sub>Brass</Sub>
      <Row gap={28}>
        <Specimen label=".brass .screws .brass-engraved .drop-press" ground="walnut">
          <div className="brass screws drop-press" style={{ padding: '14px 30px 12px' }}>
            <span className="font-fell-sc brass-engraved" style={{ fontSize: 18, letterSpacing: '0.06em' }}>
              Office of the Chief Executive
            </span>
          </div>
        </Specimen>
        <Specimen label=".brass-sunk (pressed, set into a panel)" ground="walnut">
          <div className="brass-sunk" style={{ padding: '14px 30px 12px' }}>
            <span className="font-fell-sc brass-engraved" style={{ fontSize: 18, letterSpacing: '0.06em' }}>
              Step away from the machine
            </span>
          </div>
        </Specimen>
        <Specimen label="Brass card holder" ground="ivory">
          <div className="brass" style={{ padding: 8 }}>
            <div className="paper-aged typed typed-caps" style={{ padding: '8px 12px', fontSize: 15 }}>
              Round 1 of 5
            </div>
          </div>
        </Specimen>
      </Row>

      <Sub>Enamel (red, forest, snow, burgundy, Frost)</Sub>
      <Row gap={30}>
        {(['enamel-red', 'enamel-forest', 'enamel-snow', 'enamel-burgundy', 'enamel-ice'] as const).map((cls) => (
          <Specimen key={cls} label={`.${cls}`} ground="umber">
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: 8 }}>
              <span className={`${cls} rounded-full`} style={{ display: 'block', width: 64, height: 64 }} aria-hidden="true" />
              <span className={cls} style={{ display: 'inline-block', padding: '10px 16px 9px' }}>
                <span className="label-micro" style={{ fontSize: 13 }}>
                  Cooling
                </span>
              </span>
            </div>
          </Specimen>
        ))}
      </Row>

      <Sub>Wood: sign, planks, boards and frame</Sub>
      <Row gap={28}>
        <Specimen label=".wood .wood-frame + .paint-ink letters" ground="ivory" width="min(100%, 460px)">
          <div className="wood wood-frame drop-press" style={{ padding: '16px 30px 12px', textAlign: 'center' }}>
            <span className="font-wood paint-ink" style={{ fontSize: 'clamp(28px, 6vw, 40px)', lineHeight: 1, color: 'var(--color-snow)', textTransform: 'uppercase' }}>
              Penny Arcade
            </span>
            <span className="font-fell-sc" style={{ display: 'block', fontSize: 15, letterSpacing: '0.08em', color: 'var(--color-gold-hi)', marginTop: 6 }}>
              Tinsel &amp; Sons · Est. 1725
            </span>
          </div>
        </Specimen>
        <Specimen label=".wood-planks (shelf) and .wood-boards (door)" ground="ivory" width="min(100%, 460px)">
          <div style={{ display: 'flex', gap: 16, width: '100%' }}>
            <div className="wood-planks wood-frame" style={{ flex: '2 1 0', height: 168 }} />
            <div className="wood-boards wood-frame" style={{ flex: '1 1 0', height: 168 }} />
          </div>
        </Specimen>
        <Specimen label="Wooden Back sign (arrow end via polygon)" ground="ivory">
          <div className="drop-press" style={{ filter: undefined }}>
            <span
              className="wood"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px 7px 30px', clipPath: 'polygon(18px 0, 100% 0, 100% 100%, 18px 100%, 0 50%)' }}
            >
              <span className="font-fell-sc" style={{ fontSize: 16, letterSpacing: '0.05em', color: 'var(--color-snow)' }}>
                Back
              </span>
            </span>
          </div>
        </Specimen>
      </Row>

      <Sub>Velvet, felt, glass and light</Sub>
      <Row gap={28}>
        <Specimen label=".velvet .velvet-fringe" ground="night" width="min(100%, 300px)" minHeight={220}>
          <div className="velvet velvet-fringe" style={{ width: '100%', height: 170, borderBottom: '2px solid var(--color-cocoa)' }} />
        </Specimen>
        <Specimen label=".felt (medal case)" ground="umber" width="min(100%, 300px)" minHeight={220}>
          <div className="felt" style={{ width: '100%', height: 170, display: 'grid', placeItems: 'center', boxShadow: 'inset 0 0 0 4px var(--color-umber), inset 0 0 0 5.5px var(--color-gold-lo)' }}>
            <Icon name="medal" size={64} />
          </div>
        </Specimen>
        <Specimen label=".glass-frost (a bell jar over a tree)" ground="pine" width="min(100%, 300px)" minHeight={220}>
          <div style={{ position: 'relative', width: 150, height: 170 }}>
            <div style={{ position: 'absolute', left: 25, bottom: 14, color: 'var(--color-snow)' }}>
              <Icon name="tree" size={100} />
            </div>
            <div className="glass-frost" style={{ position: 'absolute', inset: '0 0 10px 0', borderRadius: '75px 75px 0 0', border: '2px solid var(--color-cocoa)' }} />
            <div style={{ position: 'absolute', left: -8, right: -8, bottom: 0, height: 12, background: 'var(--color-walnut)', border: '2px solid var(--color-cocoa)' }} />
          </div>
        </Specimen>
        <Specimen label=".light-pool footlights and .glow-rings bulbs" ground="night" width="min(100%, 300px)" minHeight={220}>
          <div style={{ position: 'relative', width: 260, height: 170 }}>
            <span className="light-pool" style={{ left: 0, top: 70, width: 130, height: 70 }} aria-hidden="true" />
            <span className="light-pool" style={{ left: 130, top: 70, width: 130, height: 70 }} aria-hidden="true" />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 136, height: 34, background: 'var(--color-walnut)', borderTop: '2px solid var(--color-cocoa)' }} />
            {[44, 130, 216].map((x) => (
              <span
                key={x}
                className="glow-rings"
                aria-hidden="true"
                style={{ position: 'absolute', left: x - 9, top: 24, width: 18, height: 18, borderRadius: '50%', background: 'var(--color-gold-hi)', outline: '2px solid var(--color-cocoa)' }}
              />
            ))}
            <span
              className="glow-rings glow-red"
              aria-hidden="true"
              style={{ position: 'absolute', left: 121, top: 84, width: 18, height: 18, borderRadius: '50%', background: 'var(--color-red)', outline: '2px solid var(--color-cocoa)' }}
            />
          </div>
        </Specimen>
      </Row>

      <Sub>Tape, twine and hazard stripes</Sub>
      <Row gap={28}>
        <Specimen label=".twine-v holding a kraft tag" ground="ivory" minHeight={200}>
          <div style={{ position: 'relative', paddingTop: 70, width: 160, display: 'grid', placeItems: 'center' }}>
            <span className="twine-v" style={{ position: 'absolute', top: 0, left: 'calc(50% - 2.5px)', height: 78 }} aria-hidden="true" />
            <div
              className="paper-kraft"
              style={{ width: 120, padding: '24px 12px 12px', textAlign: 'center', transform: 'rotate(-2deg)', clipPath: 'polygon(18px 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%, 0 18px)' }}
            >
              <span className="hand-bold" style={{ fontSize: 16 }}>
                Pull the rope
              </span>
            </div>
          </div>
        </Specimen>
        <Specimen label=".masking-tape on a photograph" ground="ivory" minHeight={200}>
          <div style={{ position: 'relative', width: 170, height: 124, background: 'var(--color-pine)', border: '6px solid var(--color-snow)', boxShadow: 'var(--shadow-paper)', display: 'grid', placeItems: 'center', color: 'var(--color-snow)' }}>
            <Icon name="santa" size={56} />
            <span className="masking-tape" style={{ position: 'absolute', top: -12, left: -18, '--tape-rot': '-28deg' } as CSSProperties} aria-hidden="true" />
            <span className="masking-tape" style={{ position: 'absolute', bottom: -10, right: -20, '--tape-rot': '-24deg' } as CSSProperties} aria-hidden="true" />
          </div>
        </Specimen>
        <Specimen label=".hazard band around .enamel-snow (dramatic warning)" ground="ivory" width="min(100%, 520px)" minHeight={200}>
          <div className="hazard" style={{ padding: 9, border: '2px solid var(--color-cocoa)', width: '100%' }}>
            <div className="enamel-snow" style={{ padding: '12px 16px 10px', textAlign: 'center' }}>
              <span className="font-wood" style={{ fontSize: 22, lineHeight: 1.15, textTransform: 'uppercase' }}>
                Warning: you scrolled. The page has been informed.
              </span>
            </div>
          </div>
        </Specimen>
      </Row>

      <Sub>Ink: misregistration, stamps, paint and offset type</Sub>
      <Row gap={28}>
        <Specimen label=".misreg display (follows --misreg)" ground="ivory">
          <span className="font-fell misreg" style={{ fontStyle: 'italic', fontSize: 64, lineHeight: 1 }}>
            Probably.
          </span>
        </Specimen>
        <Specimen label=".stamp-ink and .stamp-ink-sm" ground="ivory" width="min(100%, 420px)" minHeight={150}>
          <div className="paper-snow" style={{ position: 'relative', width: '100%', height: 130, border: '1.5px solid var(--color-cocoa)' }}>
            <p style={{ margin: 0, padding: '12px 14px', fontSize: 15, lineHeight: 1.5 }}>Applicant has consulted Santa. Applicant has also consulted Tinsel, which voids the form.</p>
            <span className="stamp-ink" style={{ position: 'absolute', right: 26, bottom: 14, fontSize: 56 }}>
              No.
            </span>
            <span className="stamp-ink stamp-ink-sm" style={{ position: 'absolute', left: 16, bottom: 18, fontSize: 18, color: 'var(--color-spruce)', '--stamp-rot': '-6deg' } as CSSProperties}>
              OK
            </span>
          </div>
        </Specimen>
        <Specimen label=".ink-offset (marquee) and .paint-ink" ground="velvet">
          <span className="font-wood ink-offset" style={{ fontSize: 46, lineHeight: 1, color: 'var(--color-gold-hi)', textTransform: 'uppercase' }}>
            <span className="paint-ink">Catch!</span>
          </span>
        </Specimen>
        <Specimen label=".notched ticket face (mask only)" ground="ivory">
          <span className="notched" style={{ display: 'inline-flex', alignItems: 'center', gap: 14, minHeight: 52, padding: '14px 28px 14px 20px', background: 'var(--color-red)', color: 'var(--color-snow)' }}>
            <span className="font-fell-sc" style={{ fontSize: 13, lineHeight: 1.05, textAlign: 'center', paddingRight: 14, borderRight: '2px dashed rgb(251 246 234 / 0.55)' }}>
              Admit
              <br />
              One
            </span>
            <span className="label-ui">Unwrap your surprise</span>
          </span>
        </Specimen>
      </Row>

      <Sub>Text links and grounds</Sub>
      <Row gap={28}>
        <Specimen label=".ink-link on ivory (hover turns red)" ground="ivory" width="min(100%, 420px)">
          <p style={{ margin: 0 }}>
            Read <a className="ink-link" href="#storage">a note on storage</a> or the <a className="ink-link" href="#rules">Rules of the Workshop</a> before you begin.
          </p>
        </Specimen>
        <Specimen label=".ink-link on night (hover turns pencil)" ground="night" width="min(100%, 420px)">
          <p style={{ margin: 0 }}>
            The Epilogue is always in the <a className="ink-link" href="#contents">Contents</a>.
          </p>
        </Specimen>
      </Row>
      <Row gap={12}>
        {(['ground-night', 'ground-pine', 'ground-walnut', 'ground-velvet', 'ground-umber', 'ground-forest'] as const).map((cls) => (
          <div key={cls} className={cls} style={{ width: 150, height: 76, padding: 10, marginTop: 14, border: '1.5px solid var(--color-cocoa)' }}>
            <span style={{ fontFamily: 'var(--font-typed)', fontSize: 13 }}>.{cls}</span>
          </div>
        ))}
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ IV. icons */

function IconGrid({ dark }: { dark: boolean }) {
  return (
    <div
      className={dark ? 'on-dark' : undefined}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(124px, 1fr))',
        gap: 1,
        background: dark ? 'rgb(251 246 234 / 0.16)' : 'rgb(43 27 18 / 0.16)',
        border: '1.5px solid var(--color-cocoa)',
      }}
    >
      {ICON_IDS.map((id) => (
        <div
          key={id}
          className={dark ? 'ground-night' : 'paper-ivory'}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '16px 6px 10px' }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 32 }}>
            <Icon name={id} size={16} />
            <Icon name={id} size={24} />
            <Icon name={id} size={32} />
          </div>
          <span style={{ fontFamily: 'var(--font-typed)', fontSize: 13 }}>{id}</span>
        </div>
      ))}
    </div>
  );
}

function Icons() {
  return (
    <Section title="IV. The Icons">
      <Note>Sixty four hand-inked icons at 16, 24 and 32 px. Lines take the current ink; the spot colour sits on a second plate, offset under the line. On dark grounds the ink is Fresh Sheet.</Note>
      <Sub>On ivory</Sub>
      <IconGrid dark={false} />
      <Sub>On night</Sub>
      <IconGrid dark />
      <Sub>Proof at 64 px</Sub>
      <div className="paper-snow" style={{ display: 'flex', flexWrap: 'wrap', gap: 18, padding: 18, border: '1.5px solid var(--color-cocoa)' }}>
        {ICON_IDS.map((id) => (
          <div key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 84 }}>
            <Icon name={id} size={64} />
            <span style={{ fontFamily: 'var(--font-typed)', fontSize: 13 }}>{id}</span>
          </div>
        ))}
      </div>
      <Sub>Spot overrides</Sub>
      <Row gap={20}>
        <Specimen label='spot="transparent"' ground="ivory">
          <div style={{ display: 'flex', gap: 14 }}>
            <Icon name="present" size={32} spot="transparent" />
            <Icon name="bauble" size={32} spot="transparent" />
            <Icon name="lock" size={32} spot="transparent" />
          </div>
        </Specimen>
        <Specimen label='spot="var(--color-spruce)"' ground="ivory">
          <div style={{ display: 'flex', gap: 14 }}>
            <Icon name="present" size={32} spot="var(--color-spruce)" />
            <Icon name="bauble" size={32} spot="var(--color-gold)" />
            <Icon name="star" size={32} spot="var(--color-red)" />
          </div>
        </Specimen>
        <Specimen label="With a title (announced)" ground="ivory">
          <Icon name="close" size={32} title="Close" />
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ V. cursors and the device */

function useCursorUrl(varName: string): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(varName);
    const m = raw.match(/url\("([^"]+)"\)/);
    setUrl(m ? m[1] : null);
  }, [varName]);
  return url;
}

function CursorSample({ varName, hotspot, label }: { varName: string; hotspot: [number, number]; label: string }) {
  const url = useCursorUrl(varName);
  return (
    <Specimen label={label} ground="ivory">
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {url ? <img src={url} width={32} height={32} alt="" /> : <span style={caption}>missing</span>}
        <div style={{ position: 'relative', width: 128, height: 128, background: 'var(--color-aged)' }}>
          {url ? <img src={url} width={128} height={128} alt="" style={{ display: 'block', imageRendering: 'pixelated' }} /> : null}
          <span aria-hidden="true" style={{ position: 'absolute', left: hotspot[0] * 4 - 6, top: hotspot[1] * 4, width: 12, height: 1.5, background: 'var(--color-red)' }} />
          <span aria-hidden="true" style={{ position: 'absolute', left: hotspot[0] * 4, top: hotspot[1] * 4 - 6, width: 1.5, height: 12, background: 'var(--color-red)' }} />
        </div>
        <div className="on-dark ground-night" style={{ padding: 10 }}>
          {url ? <img src={url} width={32} height={32} alt="" /> : null}
        </div>
      </div>
    </Specimen>
  );
}

function Cursors() {
  return (
    <Section title="V. Cursors and the device">
      <Note>Custom cursors appear only under a fine pointer. Interactive things wear the glove; dodge-armed buttons wear the mitten; text fields keep the caret; touch screens get nothing.</Note>
      <Row gap={24}>
        <CursorSample varName="--cursor-glove" hotspot={[11, 2]} label="--cursor-glove, 32 px, hotspot 11 2" />
        <CursorSample varName="--cursor-mitten" hotspot={[12, 4]} label="--cursor-mitten, 32 px, hotspot 12 4" />
      </Row>
      <Sub>Try them (mouse only)</Sub>
      <Row gap={18}>
        <button type="button" className="paper-aged" style={{ padding: '12px 18px', border: '1.5px solid var(--color-cocoa)', fontWeight: 700 }}>
          Any button: the glove
        </button>
        <button type="button" data-cursor="mitten" className="paper-aged" style={{ padding: '12px 18px', border: '1.5px solid var(--color-cocoa)', fontWeight: 700 }}>
          Dodge-armed: the mitten
        </button>
        <input
          aria-label="Text field"
          defaultValue="Text keeps the caret"
          style={{ height: 44, padding: '0 6px', border: 0, borderBottom: '1.5px solid var(--color-cocoa)', background: 'transparent', fontFamily: 'var(--font-typed)', fontSize: 17 }}
        />
      </Row>
      <Sub>The printer’s device (public/favicon.svg)</Sub>
      <Row gap={18}>
        {[16, 32, 48, 64, 128].map((s) => (
          <Specimen key={s} label={`${s} px`} ground={s === 48 ? 'night' : 'ivory'}>
            <img src="../favicon.svg" width={s} height={s} alt="" />
          </Specimen>
        ))}
        <Specimen label="Running head device, 40 by 46" ground="ivory">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Device />
            <div>
              <div className="font-wood" style={{ fontSize: 22, lineHeight: 1, textTransform: 'uppercase' }}>
                Merry Chaos
              </div>
              <div className="font-fell" style={{ fontStyle: 'italic', fontSize: 14, color: 'var(--color-walnut)', marginTop: 3 }}>
                printed by the North Pole Press
              </div>
            </div>
          </div>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ the book */

function DesignGallery() {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '-8px 0 26px' }}>
        <Device size={58} />
        <p className="font-fell-sc" style={{ margin: 0, fontSize: 16, letterSpacing: '0.05em', color: 'var(--color-walnut)', lineHeight: 1.4 }}>
          The North Pole Press · Specimen of inks, types, materials and marks · Proofread by Tinsel, regrettably
        </p>
      </div>
      <Inks />
      <Type />
      <Materials />
      <Icons />
      <Cursors />
    </>
  );
}

mountGallery('The design system', <DesignGallery />);
