/**
 * Which characters a deck can show, and whether its embedded fonts still hold all of them.
 * fonts.mjs writes fonts/subset.json next to the faces it cuts; lint and bundle-share read it, so a word
 * added after the fonts were embedded does not quietly render in another typeface.
 */
import fs from 'node:fs';
import path from 'node:path';

export const SUBSET_FILE = 'subset.json';

const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const PUNCT = '，。、；：？！「」『』（）《》〈〉—–…·・‧％＋－×÷→←↑↓　';

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(nbsp|amp|lt|gt|quot|apos);/g, (_, n) => ({ nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[n]);
}

/** Scripts the deck loads from its own folder: page text may live there as well (deck-data.js). */
function localScripts(html, deckDir) {
  return [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
    .map((m) => m[1].split(/[?#]/)[0])
    .filter((ref) => ref && !/^([a-z]+:|\/\/)/i.test(ref))
    .map((ref) => path.resolve(deckDir, ref))
    .filter((file) => !path.relative(deckDir, file).startsWith('..') && fs.existsSync(file));
}

/** The whole file minus <style> blocks, its own scripts, printable ASCII and common CJK punctuation. */
export function deckCharacters(deckPath, extra = '') {
  const html = fs.readFileSync(deckPath, 'utf8');
  const scripts = localScripts(html, path.dirname(path.resolve(deckPath))).map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const text = decodeEntities(`${html.replace(/<style[\s\S]*?<\/style>/gi, ' ')}\n${scripts}`) + extra;
  return new Set(Array.from(ASCII + PUNCT + text).filter((c) => c.codePointAt(0) >= 32));
}

/** What fonts.mjs recorded for this deck: { dir, faces, extra, link, characters }, or null. */
export function readSubset(deckPath) {
  const deckDir = path.dirname(path.resolve(deckPath));
  const html = fs.existsSync(deckPath) ? fs.readFileSync(deckPath, 'utf8') : '';
  const linked = [...html.matchAll(/<link\b[^>]*\bhref\s*=\s*["']([^"']+\.css)["']/gi)].map((m) => path.resolve(deckDir, path.dirname(m[1])));
  for (const dir of [...linked, path.join(deckDir, 'fonts')]) {
    const file = path.join(dir, SUBSET_FILE);
    if (!fs.existsSync(file)) continue;
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Array.isArray(saved.faces) && typeof saved.characters === 'string') return { extra: '', link: true, ...saved, dir };
    } catch { /* not ours */ }
  }
  return null;
}

/** Letters in `characters` (a string or a set) that the embedded faces were not cut for. */
export function staleCharacters(subset, characters) {
  if (!subset) return [];
  const have = new Set(Array.from(subset.characters));
  return Array.from(new Set(characters)).filter((c) => /[\p{L}\p{N}]/u.test(c) && !have.has(c));
}
