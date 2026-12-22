#!/usr/bin/env node
/**
 * Embed subset web fonts in a deck, so every machine (headless Chromium, a phone, a projector laptop)
 * renders the typeface the deck was designed in instead of whatever system font happens to be installed.
 *
 * Collects every character the deck can show (stage text, BEATS lines, chrome) from the HTML, subsets
 * each source font to those characters, writes woff2 files plus a fonts.css with @font-face rules, and
 * links fonts.css from the deck's <head> if it is not linked yet. Re-run it after editing copy.
 *
 * Usage:
 *   node scripts/fonts.mjs <deck.html> --font "Noto Sans TC:400 900=/path/NotoSansTC[wght].ttf" \
 *        [--font "Outfit:600=/path/Outfit-SemiBold.ttf"] [--out <deck-dir>/fonts] [--extra "…"] [--link=false]
 *
 * --font  Family:weight=path. weight is one value (400) or a variable range (400 900); repeat per face.
 *         Sources: .ttf, .otf, .woff or .woff2 (not .ttc collections).
 *         Without a path ("Noto Serif TC:900", "Barlow:600") the face is taken from the npm package
 *         @expo-google-fonts/<family>, which carries the open-licence Google Fonts as full .ttf files.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import subsetFont from 'subset-font';

function usage(msg) {
  if (msg) console.error(`fonts.mjs: ${msg}`);
  console.error(
    'Usage: node scripts/fonts.mjs <deck.html> --font "Family:weight" (a Google Fonts family) or --font "Family:weight=path" [--font …] [--out dir] [--extra "chars"] [--link=false]'
  );
  process.exit(1);
}

const argv = process.argv.slice(2);
let input = null;
const fonts = [];
let outDir = null;
let extra = '';
let link = true;
for (let i = 0; i < argv.length; i += 1) {
  const a = argv[i];
  const take = () => {
    const eq = a.indexOf('=');
    if (eq > 0) return a.slice(eq + 1);
    if (i + 1 >= argv.length) usage(`missing value for ${a}`);
    i += 1;
    return argv[i];
  };
  const name = a.startsWith('--') ? a.slice(2).split('=')[0] : null;
  if (!name) { if (input) usage(`unexpected argument ${a}`); input = a; continue; }
  if (name === 'font') fonts.push(take());
  else if (name === 'out') outDir = take();
  else if (name === 'extra') extra = take();
  else if (name === 'link') link = !/^(false|0)$/i.test(a.includes('=') ? a.split('=')[1] : 'true');
  else usage(`unknown flag --${name}`);
}
if (!input) usage('no deck given');
if (!fonts.length) usage('give at least one --font "Family:weight=path"');
if (!fs.existsSync(input)) usage(`deck not found: ${input}`);

const deckDir = path.dirname(path.resolve(input));
outDir = path.resolve(outDir || path.join(deckDir, 'fonts'));
const html = fs.readFileSync(input, 'utf8');

// Every character the deck can display: the whole file minus <style> blocks (BEATS strings live in the
// script, stage copy in the markup), entity-decoded, plus printable ASCII and common CJK punctuation so
// countUp digits, the HUD and small copy edits keep rendering in the same face.
function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(nbsp|amp|lt|gt|quot|apos);/g, (_, n) => ({ nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[n]);
}
const text = decodeEntities(html.replace(/<style[\s\S]*?<\/style>/gi, ' ')) + extra;
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const punct = '，。、；：？！「」『』（）《》〈〉—–…·・‧％＋－×÷→←↑↓　';
const chars = new Set(Array.from(ascii + punct + text).filter((c) => c.codePointAt(0) >= 32));
const charString = Array.from(chars).join('');

/** A Google Fonts face from npm: download the package once per machine, unpack only the weight asked for. */
function fetchFace(family, weight) {
  const slug = family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const pkg = `@expo-google-fonts/${slug}`;
  const dir = path.join(os.tmpdir(), 'beatdeck-fonts', slug);
  const find = () => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map(String).find((f) => new RegExp(`_${weight}[A-Za-z]+\\.ttf$`).test(f) && !/italic/i.test(f)) : null);
  if (!find()) {
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.readdirSync(dir).some((f) => f.endsWith('.tgz'))) {
      console.log(`  fetching ${pkg} from npm…`);
      const got = spawnSync('npm', ['pack', pkg, '--silent', '--pack-destination', dir], { encoding: 'utf8', shell: process.platform === 'win32' });
      if (got.status !== 0) usage(`could not get ${pkg} from npm (${String(got.stderr || got.error || '').trim().split('\n')[0] || 'no answer'}). Check the family name on fonts.google.com, or pass a file: --font "${family}:${weight}=/path/to/font.ttf"`);
    }
    const tgz = fs.readdirSync(dir).find((f) => f.endsWith('.tgz'));
    const names = spawnSync('tar', ['-tzf', tgz], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 26 }).stdout.split('\n').filter((f) => /\.ttf$/.test(f));
    const want = names.find((f) => new RegExp(`_${weight}[A-Za-z]+\\.ttf$`).test(f) && !/italic/i.test(f));
    if (!want) usage(`${pkg} has no weight ${weight}; it has ${[...new Set(names.map((f) => (f.match(/_(\d{3})/) || [])[1]).filter(Boolean))].sort().join(', ')}`);
    spawnSync('tar', ['-xzf', tgz, want], { cwd: dir });
    spawnSync('tar', ['-xzf', tgz, 'package/LICENSE_FONT'], { cwd: dir, stdio: 'ignore' }); // travels with the subset, as the licence asks
  }
  return path.join(dir, find());
}

function parseFace(spec) {
  const eq = spec.lastIndexOf('=');
  const colon = spec.lastIndexOf(':', eq < 0 ? undefined : eq);
  if (colon < 0) usage(`bad --font "${spec}"; expected Family:weight or Family:weight=path`);
  const family = spec.slice(0, colon).trim();
  const weight = spec.slice(colon + 1, eq < 0 ? undefined : eq).trim() || '400';
  if (!family) usage(`no family in --font "${spec}"`);
  if (!/^\d{3}( \d{3})?$/.test(weight)) usage(`weight must be like 400 or "400 900" in --font "${spec}"`);
  const file = eq < 0 ? fetchFace(family, weight) : spec.slice(eq + 1).trim();
  if (!fs.existsSync(file)) usage(`font file not found: ${file}`);
  if (/\.ttc$/i.test(file)) usage(`${file}: .ttc collections are not supported; extract one face first`);
  const licence = eq < 0 ? path.join(os.tmpdir(), 'beatdeck-fonts', family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), 'package', 'LICENSE_FONT') : '';
  return { family, weight, file, licence: licence && fs.existsSync(licence) ? licence : '' };
}

const faces = fonts.map(parseFace);
fs.mkdirSync(outDir, { recursive: true });
const rules = [];
let total = 0;
for (const f of faces) {
  const src = fs.readFileSync(f.file);
  const buf = await subsetFont(src, charString, { targetFormat: 'woff2' });
  const slug = `${f.family.replace(/[^A-Za-z0-9]+/g, '')}-${f.weight.replace(' ', '-')}.woff2`;
  fs.writeFileSync(path.join(outDir, slug), buf);
  total += buf.length;
  if (f.licence) fs.copyFileSync(f.licence, path.join(outDir, `LICENSE-${f.family.replace(/[^A-Za-z0-9]+/g, '')}.txt`));
  rules.push(
    `@font-face{font-family:'${f.family.replace(/'/g, "\\'")}';font-style:normal;font-weight:${f.weight};font-display:swap;src:url('${slug}') format('woff2');}`
  );
  console.log(`  ${slug}  ${(buf.length / 1024).toFixed(1)} KB  (${f.family} ${f.weight})`);
}
const cssPath = path.join(outDir, 'fonts.css');
fs.writeFileSync(cssPath, `${rules.join('\n')}\n`, 'utf8');

let linked = '';
if (link) {
  const href = path.relative(deckDir, cssPath).split(path.sep).join('/');
  if (!html.includes(href)) {
    const tag = `<link rel="stylesheet" href="${href}">`;
    const next = /<\/title>/i.test(html) ? html.replace(/<\/title>/i, (m) => `${m}\n${tag}`) : html.replace(/<head>/i, (m) => `${m}\n${tag}`);
    fs.writeFileSync(input, next, 'utf8');
    linked = ` and linked ${href} from the deck`;
  }
}
console.log(
  `FONTS PASS (${faces.length} face(s), ${chars.size} characters, ${(total / 1024).toFixed(1)} KB) -> ${path.relative(process.cwd(), cssPath) || cssPath}${linked}`
);
console.log('Use these family names first in the deck\'s font stacks; bundle-share.mjs inlines them.');
