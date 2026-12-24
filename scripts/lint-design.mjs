#!/usr/bin/env node
// North Pole Press design lint (spec 14 plus CRITIC item 18). Usage: node scripts/lint-design.mjs [paths...]
// Default paths: src, index.html, package.json. Exit 1 on any violation. Prints file:line:col rule message.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

/** Paths exempt from the gates (prefix match, forward slashes). Empty: v1 is gone, so every file is checked. */
const IGNORE = [];
/** hover: utilities only inside these path prefixes (spec 9.1 components). */
const HOVER_OK = ['src/ui/', 'src/chrome/', 'src/dev/'];
const EXTS = new Set(['.ts', '.tsx', '.css', '.html', '.json', '.js', '.mjs']);
const FONT_TOKENS = ['fell', 'fell-sc', 'wood', 'sans', 'typed', 'hand', 'script'];

const root = process.cwd();
const args = process.argv.slice(2);
const targets = args.length ? args : ['src', 'index.html', 'package.json'];
const useIgnore = !args.length;

function walk(p, out) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isDirectory()) {
    for (const n of readdirSync(p)) if (n !== 'node_modules' && n !== 'dist' && !n.startsWith('.')) walk(join(p, n), out);
  } else {
    const dot = p.lastIndexOf('.');
    if (EXTS.has(dot < 0 ? '' : p.slice(dot))) out.push(p);
  }
}

const rel = (f) => relative(root, resolve(f)).split(sep).join('/');
const files = [];
for (const t of targets) walk(resolve(root, t), files);

/** Replace data:image/svg+xml payloads with spaces (same length) so gate 2 can skip filters inside them. */
function blankSvgData(line) {
  const blank = (m) => ' '.repeat(m.length);
  return line.replace(/(["'`])data:image\/svg\+xml(?:(?!\1).)*/g, blank).replace(/data:image\/svg\+xml[^"'`]*/g, blank);
}

// [id, regex, message, opts]
const RULES = [
  { id: 1, re: /lucide/gi, msg: 'lucide is banned (use the Press icon sprite)' },
  { id: 2, re: /backdrop-filter|backdrop-blur|(?<![.\w])blur\(|(?<![\w-])blur-(?:\w|\[)|feGaussianBlur|\bfilter\s*:(?!\s*(?:undefined|none)\b)/g, pre: blankSvgData, msg: 'no blur or filter (only inside data:image/svg+xml)' },
  { id: 3, re: /gradient\(/g, skip: (l) => /\/\*\s*allow-gradient\s*\*\//.test(l), msg: 'gradient( needs a same-line /* allow-gradient */' },
  { id: 3, re: /<\s*(linear|radial)Gradient\b/g, msg: 'SVG gradient elements are banned' },
  { id: 3, re: /(?<![\w-])(?:bg-(?:linear|radial|conic|gradient)-|(?:from|via|to)-(?:\[|[a-z]+-\d{2,3}\b|transparent\b|current\b))/g, tw: true, msg: 'Tailwind gradient utility is banned' },
  { id: 4, re: /#(?:fff(?:fff)?|000(?:000)?)(?![0-9a-f])|rgba?\(\s*0\s*[, ]\s*0\s*[, ]\s*0\b|rgba?\(\s*255\s*[, ]\s*255\s*[, ]\s*255\b/gi, msg: 'pure white or black colour (use a palette token)' },
  { id: 4, re: /\b(?:fill|stroke|color|background(?:-color)?|border(?:-color)?|outline(?:-color)?|stopColor|stop-color)['"]?\s*[:=]\s*[{]?\s*["']?(?:white|black)\b/gi, msg: 'white or black colour keyword' },
  { id: 4, re: /(?<![\w-])(?:bg|text|border|fill|stroke|ring|outline|divide|decoration|shadow|accent|caret)-(?:white|black)\b/g, tw: true, msg: 'Tailwind white or black class' },
  { id: 5, re: /[\u2013\u2014]/g, msg: 'en or em dash is banned' },
  { id: 6, re: /\p{Extended_Pictographic}/gu, msg: 'emoji or pictograph is banned' },
  { id: 7, re: /box-shadow:[^;]*\d+px\s+\d+px\s+[1-9]/g, msg: 'box-shadow with blur is banned (hard shadows only)' },
  { id: 7, re: /(?<![\w-])(?:shadow-(?:xs|sm|md|lg|xl|2xl|inner)|(?:drop|inset|text)-shadow(?:-[\w[\]./-]+)?|shadow-\[)(?![\w-])/g, tw: true, msg: 'Tailwind shadow utility (use shadow-press, shadow-paper, shadow-lift)' },
  { id: 7, re: /class(?:Name)?\s*=\s*\{?\s*["'`][^"'`]*?(?<![\w-])shadow(?![\w-])/g, tw: true, msg: 'plain Tailwind shadow (use shadow-press, shadow-paper, shadow-lift)' },
  { id: 7, re: /(?<![\w-])rounded(?:-(?:sm|md|lg|xl|2xl|3xl|4xl|\[))/g, tw: true, msg: 'banned radius class (use rounded-plate or rounded-enamel)' },
  { id: 8, re: /it'?s not [^.]{1,40}, it'?s/gi, onlyData: true, msg: 'banned "it is not X, it is Y" construction' },
  { id: 11, re: /(?<![\w-])animate-(?:bounce|pulse|ping|spin)\b/g, tw: true, msg: 'generic Tailwind animation is banned' },
  { id: 12, re: /(?<![\w-])hover:/g, tw: true, hover: true, msg: 'hover: utility outside the allowed components' },
];

const out = [];
const add = (f, i, c, id, msg) => out.push(`${f}:${i + 1}:${c + 1} [gate ${id}] ${msg}`);

for (const file of files) {
  const r = rel(file);
  if (useIgnore && IGNORE.some((p) => r === p || (p.endsWith('/') && r.startsWith(p)))) continue;
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const isData = /(^|\/)data\//.test(r) || /(^|\/)lint-fixtures\/.*gate8/.test(r);
  const isCss = r.endsWith('.css');
  lines.forEach((raw, i) => {
    const tw = /class|@apply|clsx|\bcn\(|tw`/.test(raw);
    for (const rule of RULES) {
      if (rule.tw && !tw) continue;
      if (rule.onlyData && !isData) continue;
      if (rule.hover && HOVER_OK.some((p) => r.startsWith(p))) continue;
      if (rule.skip && rule.skip(raw)) continue;
      const line = rule.pre ? rule.pre(raw) : raw;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line))) {
        if (m[0] === '') { rule.re.lastIndex++; continue; }
        // gate 4 keyword rule must not fire on a token reference like var(--color-white)
        add(r, i, m.index, rule.id, rule.msg + ` ("${m[0].trim()}")`);
      }
    }
    // gate 9: font-family values must be font tokens
    const fam = [...raw.matchAll(/font-family\s*:\s*([^;}]*)/g).map((m) => ({ index: m.index, 1: m[1] })), ...raw.matchAll(/fontFamily\s*:\s*((['"`])(?:(?!\2).)*\2|[^,}]*)/g)];
    for (const m of fam) {
      const v = m[1].trim().replace(/^[`'"]|[`'"]$/g, '');
      if (v === '' || v === 'inherit') continue;
      if (m.index !== undefined && /^fontFamily/.test(raw.slice(m.index, m.index + 10)) && /^[A-Za-z_][\w.]*$/.test(v)) continue; // TSX variable reference
      const ok = /^FONT\.\w+$/.test(v) || new RegExp(`^var\\(--font-(?:${FONT_TOKENS.join('|')}|serif|mono)(?:,[^)]*)?\\)$`).test(v);
      if (!ok) add(r, i, m.index, 9, `font-family must be a font token (got "${v}")`);
    }
    // gate 10: rupee sign only inside .cur or formatINR
    {
      for (const m of raw.matchAll(/\u20B9|\\u20b9|&#8377;|&#x20b9;/gi)) {
        if (/\bcur\b|formatINR/.test(raw)) break;
        add(r, i, m.index, 10, 'rupee sign must sit in a .cur span or come from formatINR');
      }
    }
  });
}

if (out.length) {
  console.log(out.join('\n'));
  console.log(`\n${out.length} design violation(s).`);
  process.exit(1);
}
console.log(`lint-design: ${files.length} files scanned, clean.`);
