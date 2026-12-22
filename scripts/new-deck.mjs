import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCliArgs } from './lib/browser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE = path.resolve(__dirname, '..', 'templates', 'skeleton.html');
const CAST_TEMPLATE = path.resolve(__dirname, '..', 'templates', 'cast.html');
const CAST_RUNTIME = path.resolve(__dirname, '..', 'runtime', 'beatdeck-stage.js');

function printUsage() {
  console.error(
    'Usage: node scripts/new-deck.mjs <out/deck.html> [--engine cast|scenes] [--title "Deck Title"] [--lang en] [--beats 6 | --ids opening,shift,proof] [--force]'
  );
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function jsString(text) {
  return JSON.stringify(String(text)).replace(/</g, '\\u003c');
}

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2), new Set(['force']));
  if (positional.length === 0) {
    printUsage();
    process.exit(1);
  }

  const outPath = path.resolve(positional[0]);
  if (fs.existsSync(outPath) && !flags.force) {
    throw new Error(`${outPath} already exists (pass --force to overwrite).`);
  }

  const title = String(flags.title || 'Untitled Beatdeck');
  const lang = String(flags.lang || 'en');
  if (!/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(lang)) {
    throw new Error(`Invalid --lang "${lang}" (use a BCP 47 tag such as en, zh-Hant, ja).`);
  }

  let ids;
  if (flags.ids) {
    ids = String(flags.ids).split(',').map((s) => s.trim()).filter(Boolean);
    const bad = ids.find((id) => !/^[a-z0-9][a-z0-9-]*$/i.test(id));
    if (bad) throw new Error(`Invalid beat id "${bad}" (letters, digits and dashes only).`);
    if (new Set(ids).size !== ids.length) throw new Error('Beat ids must be unique.');
  } else {
    const n = flags.beats !== undefined ? parseInt(String(flags.beats), 10) : 6;
    if (!Number.isFinite(n) || n < 1 || n > 200) throw new Error(`Invalid --beats "${flags.beats}" (1-200).`);
    ids = Array.from({ length: n }, (_, i) => `beat-${String(i + 1).padStart(2, '0')}`);
  }

  const pad = (i) => String(i + 1).padStart(2, '0');
  // One pass over the template, so a title that itself contains "{{LANG}}" or "{{TITLE}}" is inserted literally.
  const PLACEHOLDERS = /"\{\{(TITLE|LANG)\}\}"|\{\{(TITLE|LANG)\}\}/g;
  const fill = (m, quoted, bare) => {
    const value = (quoted || bare) === 'TITLE' ? title : lang;
    return quoted ? jsString(value) : escapeHtml(value);
  };

  const engine = String(flags.engine || 'cast');
  if (!['cast', 'scenes'].includes(engine)) throw new Error(`Invalid --engine "${engine}" (cast or scenes).`);
  if (engine === 'cast') {
    // Persistent-cast deck: one stage, actors declared per beat (runtime/beatdeck-stage.js).
    // Beat 1 is the cover; the rest move between three framings, so no composition runs on.
    const FRAMINGS = [
      { at: 'LEFT', hero: '{ x: 1700, y: 880, s: 0.6 }', crowd: 'grid(i, 1400, 460)' },
      { at: 'WIDE', hero: '{ x: 960, y: 700, s: 1.6 }', crowd: 'grid(i, 960, 960, 24)' },
      { at: 'RIGHT', hero: '{ x: 480, y: 700, s: 1.9 }', crowd: 'grid(i, 480, 260)' },
    ];
    const castBeats = ids
      .map((id, i) => {
        if (i === 0) {
          return `  { id: ${jsString(id)}, say: "TODO: who is speaking and what this is, in one line.",
    cast: { hero: { x: 1480, y: 560, s: 2.4 } },
    text: cover([${jsString(escapeHtml(title))}], "TODO: one line on what this is, and for whom") },`;
        }
        const f = FRAMINGS[(i - 1) % FRAMINGS.length];
        return `  { id: ${jsString(id)}, chapter: "${String(i).padStart(2, '0')} · TODO chapter", say: "TODO: one speakable line for this beat.",
    cast: { hero: ${f.hero} },
    groups: { crowd: (i) => ({ ...${f.crowd}, cls: i < ${Math.max(1, 24 - i * 3)} ? '' : 'gray', d: i * 20 }) },
    text: [head(["TODO: the point,", "in one plain sentence"], ${f.at})] },`;
      })
      .join('\n');
    const html = fs
      .readFileSync(CAST_TEMPLATE, 'utf8')
      .replace(PLACEHOLDERS, fill)
      .replace('/*BEATDECK:BEATS*/', () => castBeats);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    const runtimeOut = path.join(path.dirname(outPath), 'beatdeck-stage.js');
    if (!fs.existsSync(runtimeOut) || flags.force) fs.copyFileSync(CAST_RUNTIME, runtimeOut);
    else if (fs.readFileSync(runtimeOut, 'utf8') !== fs.readFileSync(CAST_RUNTIME, 'utf8')) {
      console.warn(`WARN: kept the existing ${runtimeOut}, which differs from the skill's runtime; copy runtime/beatdeck-stage.js over it to upgrade (or pass --force).`);
    }
    console.log(`NEW DECK (${ids.length} beat(s), cast runtime) -> ${outPath}`);
    console.log('Next: design the cast (actors in #world), fill META.spine, write each beat as actor states, then run lint.mjs and realtime.mjs.');
    return;
  }
  const beatsJs = ids
    .map(
      (id, i) =>
        `    { id: ${jsString(id)}, chapter: "${i === 0 ? '' : `${String(i).padStart(2, '0')} · TODO chapter`}", speaker: "Host", say: "TODO: one speakable line for this beat.", note: "", pdfSkip: false, cam: { x: 0, y: 0, scale: 1 } },`
    )
    .join('\n');

  const scenesHtml = ids
    .map(
      (id, i) => `      <section class="scene" data-beat="${escapeHtml(id)}" data-beatdeck-skeleton>
        <h1 class="ph-title" data-expected-lines="1">${pad(i)} · ${escapeHtml(id)}</h1>
        <p class="ph-note" data-expected-lines="1">${i === 0 ? 'Placeholder cover: the title, and one line on what this is.' : 'Placeholder scene: a headline that says the point, and the picture that proves it.'}</p>
      </section>`
    )
    .join('\n');

  const choreoJs = `    // ${jsString(ids[0])}: (scene, { at, rise, unveil, focus, draw, countUp, isStill }) => {
    //   // Quiet by default: one headline reveal, content lifts in, one thing draws attention.
    //   unveil(scene.querySelector("h1"));
    //   rise(scene.querySelectorAll(".point"), { delay: 260, each: 80 });
    //   draw(scene.querySelector("path.trend"), 1100, { delay: 500, ease: "inOut" });
    //   countUp(scene.querySelector(".metric"), 92.5, 1400, { decimals: 1, suffix: "%", delay: 700 });
    //   // Save wipe, iris, stamp, shake, cursor and springs for the one or two beats where the story turns.
    // },`;

  const template = fs.readFileSync(TEMPLATE, 'utf8');
  const html = template
    // Function replacers so `$&`, `$$` etc. in user text are inserted literally.
    .replace(PLACEHOLDERS, fill)
    .replace('/*BEATDECK:BEATS*/', () => beatsJs)
    .replace('/*BEATDECK:CHOREO*/', () => choreoJs)
    .replace('<!--BEATDECK:SCENES-->', () => scenesHtml);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`NEW DECK (${ids.length} beat(s), contract-only skeleton) -> ${outPath}`);
  console.log('Next: replace DESIGN tokens + every data-beatdeck-skeleton scene, fill BEATS, then run lint.mjs.');
}

try {
  main();
} catch (err) {
  console.error(`NEW DECK ERROR: ${err.message}`);
  process.exit(1);
}
