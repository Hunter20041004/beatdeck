import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCliArgs } from './lib/browser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE = path.resolve(__dirname, '..', 'templates', 'skeleton.html');
const CAST_TEMPLATE = path.resolve(__dirname, '..', 'templates', 'cast.html');
const EVIDENCE_TEMPLATE = path.resolve(__dirname, '..', 'templates', 'evidence.html');
const RUNTIME = path.resolve(__dirname, '..', 'runtime');
const FORMATS = ['talk', 'deep', 'read'];

function printUsage() {
  console.error(
    'Usage: node scripts/new-deck.mjs <out/deck.html> [--format talk|deep|read] [--engine cast|scenes] [--title "Deck Title"] [--lang en] [--beats 6 | --ids opening,shift,proof] [--force]'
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
  const format = String(flags.format || 'talk');
  if (!FORMATS.includes(format)) throw new Error(`Invalid --format "${format}" (${FORMATS.join(', ')}).`);
  const PLACEHOLDERS = /"\{\{(TITLE|LANG|FORMAT)\}\}"|\{\{(TITLE|LANG|FORMAT|[A-Z]+_PX)\}\}/g;
  // Type sizes on the 1920 stage: large enough for the back row, or for a laptop at arm's length.
  const PX = format === 'read'
    ? { TITLE_PX: 116, HEAD_PX: 50, FIND_PX: 38, BODY_PX: 30, LABEL_PX: 26 }
    : { TITLE_PX: 132, HEAD_PX: 60, FIND_PX: 48, BODY_PX: 36, LABEL_PX: 30 };
  const fill = (m, quoted, bare) => {
    const value = { TITLE: title, LANG: lang, FORMAT: format, ...PX }[quoted || bare];
    return quoted ? jsString(value) : escapeHtml(value);
  };

  const engine = String(flags.engine || 'cast');
  if (!['cast', 'scenes'].includes(engine)) throw new Error(`Invalid --engine "${engine}" (cast or scenes).`);
  if (engine === 'scenes' && format !== 'talk') throw new Error(`--format ${format} runs on the cast engine; leave out --engine scenes.`);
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
    groups: { crowd: (i) => ({ ...${f.crowd}, cls: i < ${Math.max(1, 24 - i * 3)} ? '' : 'gray' }) },
    text: [page(["TODO: what this", "page holds"], "TODO: the one sentence the picture shows", ${f.at})] },`;
      })
      .join('\n');
    // Deep decks and reports: every page starts as its outline (title, evidence, finding, source), without a layout.
    // The builds are worked out for each deck (references/deep-decks.md §4).
    // What comes after `close`, or is called a-something, is an appendix page: outside the count, no chapter, nothing to say.
    // Pages every recommendation report has (deep-decks §6) start with what belongs on them.
    const KNOWN = {
      recommendation: ['what is recommended, as a heading', 'last year, this year and the forecast in a small table; two to four reasons, each with a number and a link to its page', 'the recommendation with its number and its date, in the largest words'],
      compare: ['what is compared', 'every candidate in the same rows, the weak sides of the choice included: table({ pick })', 'we choose X because …'],
      calculation: ['how the number was worked out', 'the calculation term by term: reported, forecast by somebody else or assumed by us; a second way to get near it; a slider for the term people will argue about', 'the result, following the slider'],
      cases: ['the cases for next year', 'plot().forecast() and a table: what must happen in each case and what the number is then', 'how far off the number could be'],
      risks: ['what would change the number', 'for each risk: how it stands today, the figure or date to watch, what it does to the number', 'the one that matters most, with its size'],
    };
    const close = ids.indexOf('close');
    const isAppendix = (id, i) => /^(a-|appendix)/.test(id) || (close > 0 && i > close);
    const evidencePages = ids
      .map((id, i) => (i === 0
        ? `beats.push({ id: ${jsString(id)}, ground: 'field', say: ${format === 'read' ? '""' : '"TODO: who is speaking and what this answers, in one line."'}, text: outline({
  title: \`<span data-title>\${${jsString(escapeHtml(title))}}</span>\`, evidence: 'TODO: the material itself, every observation, large', line: 'TODO: what this is, from what data, for whom' }) });`
        : id === 'contents' ? `beats.push({ id: 'contents', say: '', text: outline({ title: 'TODO: what this report covers', evidence: 'TODO: contents(at(…))' }) });`
          : `beats.push({ id: ${jsString(id)}, ${isAppendix(id, i) ? 'appendix: true' : 'chapter: "TODO chapter"'}, say: ${format === 'read' || isAppendix(id, i) ? '""' : '"TODO: what the speaker adds to this page."'}, text: outline({
  title: 'TODO: ${(KNOWN[id] || ['what this page holds, as a heading'])[0]}', evidence: 'TODO: ${(KNOWN[id] || [0, 'the exhibit'])[1]}', finding: 'TODO: ${(KNOWN[id] || [0, 0, 'the one sentence it proves'])[2]}', source: 'TODO: source, period, n', build: 'TODO: which build, and why this page needs it' }) });`))
      .join('\n');
    const evidence = format !== 'talk';
    const html = fs
      .readFileSync(evidence ? EVIDENCE_TEMPLATE : CAST_TEMPLATE, 'utf8')
      .replace(PLACEHOLDERS, fill)
      .replace('/*BEATDECK:BEATS*/', () => (evidence ? evidencePages : castBeats));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    for (const name of evidence ? ['beatdeck-stage.js', 'beatdeck-figures.js'] : ['beatdeck-stage.js']) {
      const from = path.join(RUNTIME, name);
      const to = path.join(path.dirname(outPath), name);
      if (!fs.existsSync(to) || flags.force) fs.copyFileSync(from, to);
      else if (fs.readFileSync(to, 'utf8') !== fs.readFileSync(from, 'utf8')) {
        console.warn(`WARN: kept the existing ${to}, which differs from the skill's runtime; copy runtime/${name} over it to upgrade (or pass --force).`);
      }
    }
    console.log(`NEW DECK (${ids.length} beat(s), cast runtime) -> ${outPath}`);
    console.log(evidence
      ? 'Next: work the data, fill meta.spine and N, give every page a title, an exhibit and a finding, work out the builds for this subject (references/deep-decks.md §4), then run lint.mjs and realtime.mjs.'
      : 'Next: design the cast (actors in #world), fill META.spine, write each beat as actor states, then run lint.mjs and realtime.mjs.');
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
    //   // Quiet by default: what belongs together arrives together, within half a second of the click.
    //   unveil(scene.querySelector("h1"));
    //   rise(scene.querySelectorAll(".point"));
    //   draw(scene.querySelector("path.trend"), 600, { ease: "inOut" });
    //   countUp(scene.querySelector(".metric"), 92.5, 600, { from: 80, decimals: 1, suffix: "%" });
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
