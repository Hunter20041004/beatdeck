import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { allowLocalRoot, getBrowserExecutablePath, launchBrowser, parseCliArgs } from '../scripts/lib/browser.mjs';
import { checkText, isSentenceTitle, isSloganHeadline } from '../scripts/lib/copy-rules.mjs';
import { namesProtagonist } from '../scripts/lib/spine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DEMO_DECK = path.join(ROOT, 'examples', 'beatdeck-intro', 'deck.html');
const MOTION_DECK = path.join(ROOT, 'examples', 'motion-gallery', 'deck.html');
const CAST_DECK = path.join(ROOT, 'examples', 'cast-intro', 'deck.html');
const EVIDENCE_DECK = path.join(ROOT, 'examples', 'evidence', 'deck.html');
const REPORT_DECK = path.join(ROOT, 'examples', 'foundry-report', 'deck.html');
const RUNTIME = path.join(ROOT, 'runtime', 'beatdeck-stage.js');

// Same clock as record-video.mjs: timers and performance.now() slowed by `slow`, rAF on the clock.
function recorderClock(slow) {
  const origSetTimeout = window.setTimeout.bind(window);
  const origPerfNow = performance.now.bind(performance);
  const origRAF = window.requestAnimationFrame.bind(window);
  const t0 = origPerfNow();
  window.setTimeout = (fn, delay = 0, ...args) => origSetTimeout(fn, (Number(delay) || 0) * slow, ...args);
  performance.now = () => t0 + (origPerfNow() - t0) / slow;
  window.requestAnimationFrame = (cb) => origRAF(() => cb(t0 + (origPerfNow() - t0) / slow));
}

/** Goes to a page and returns every value a number shows on the way, read inside the page on each frame. */
const watchCount = (page, selector, index) => page.evaluate(([sel, n]) => new Promise((done) => {
  const seen = [];
  const t0 = performance.now();
  window.__beatdeck.goTo(n);
  const look = () => {
    const value = Number(document.querySelector(sel).textContent.replace(/,/g, ''));
    if (seen[seen.length - 1] !== value) seen.push(value);
    if (performance.now() - t0 < 1200) requestAnimationFrame(look); else done(seen);
  };
  look();
}), [selector, index]);

// 1x1 valid PNG (68 bytes)
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

/** How large Chromium drew the first sheet of a PDF: 1, or less when it shrank the page to fit something too wide. */
function printScale(pdf) {
  for (let i = pdf.indexOf('stream'); i >= 0; i = pdf.indexOf('stream', i + 6)) {
    if (pdf.subarray(i - 3, i).toString() === 'end') continue;
    let from = i + 6;
    while (pdf[from] === 13 || pdf[from] === 10) from += 1;
    let drawn = '';
    try { drawn = zlib.inflateSync(pdf.subarray(from, pdf.indexOf('endstream', from))).toString('latin1'); } catch { continue; } // fonts and pictures packed another way
    const scale = /cm\s+q\s+([\d.]+) 0 0 [\d.]+ [\d.]+ [\d.]+ cm/.exec(drawn);
    if (scale) return Math.round((Number(scale[1]) / (300 / 96)) * 100) / 100;
  }
  return 0;
}

function runNode(scriptRelPath, args = []) {
  const scriptPath = path.join(ROOT, scriptRelPath);
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
  });
}

// Minimal stage fit + key/click navigation for hand-written fixtures, so they meet lint's
// stage-fit and controls checks (stage-contract.md §1). Injected right before </body>.
const FIXTURE_STAGE_RUNTIME = `<style>
  html, body { overflow: hidden; }
  #stage { position: absolute !important; left: 0; top: 0; transform-origin: 0 0; }
</style>
<script>
  (() => {
    const st = document.getElementById('stage');
    const fit = () => {
      const w = window.innerWidth, h = window.innerHeight, s = Math.min(w / 1920, h / 1080);
      st.style.transform = 'translate(' + (w - 1920 * s) / 2 + 'px,' + (h - 1080 * s) / 2 + 'px) scale(' + s + ')';
    };
    fit();
    window.addEventListener('resize', fit);
    const go = (d) => window.__beatdeck.goTo(Math.max(0, Math.min(window.__beatdeck.list().length - 1, window.__beatdeck.current() + d)));
    window.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    document.addEventListener('click', (e) => go(e.clientX < window.innerWidth * 0.25 ? -1 : 1));
  })();
</script>
`;

function buildNegativeFixtureHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #111; }
  #stage {
    position: relative;
    width: 1920px;
    height: 1080px;
    background: #f6f2ea;
    overflow: hidden;
  }
  .overflow-box {
    position: absolute;
    left: 1780px;
    top: 100px;
    width: 400px;
    font-size: 36px;
    color: #18181b;
  }
  .wrap-box {
    position: absolute;
    left: 100px;
    top: 240px;
    width: 220px;
    font-size: 32px;
    line-height: 1.25;
    color: #18181b;
  }
</style>
</head>
<body>
  <div id="stage">
    <div class="overflow-box">This text clearly overflows past 1920px stage right edge</div>
    <h1 class="wrap-box" data-expected-lines="1">This headline wraps across multiple lines unexpectedly</h1>
  </div>
  <script>
    window.__beatdeck = {
      version: '1.0',
      meta: { title: 'Negative Fixture', width: 1920, height: 1080 },
      list: () => [{ index: 0, id: 'bad', chapter: 'Bad', speaker: 'Tester', say: 'Bad layout' }],
      current: () => 0,
      goTo: () => {},
      setSubtitle: () => {},
    };
    document.fonts.ready.then(() => { document.body.dataset.ready = '1'; });
  </script>
</body>
</html>`;
}

function buildCraftWarningFixtureHtml() {
  const cards = (prefix) =>
    [0, 1, 2, 3]
      .map(
        (i) =>
          `<div class="card" style="left:${120 + i * 430}px">${prefix} card ${i + 1}<div class="inner">Nested panel</div></div>`
      )
      .join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; }
  #stage { position: relative; width: 1920px; height: 1080px; background: #fff; overflow: hidden; font: 28px/1.2 sans-serif; }
  .beat { display: none; }
  .beat.on { display: block; }
  .card { position: absolute; top: 300px; width: 380px; height: 320px; padding: 20px; box-sizing: border-box; border: 2px solid #999; border-radius: 12px; }
  .inner { margin-top: 40px; height: 140px; padding: 10px; border: 1px solid #bbb; }
  .a { position: absolute; left: 120px; top: 120px; font-size: 64px; }
  .b { position: absolute; left: 300px; top: 140px; font-size: 32px; }
</style>
</head>
<body>
  <div id="stage">
    <div class="beat on" id="b0">${cards('First')}<img alt="capture" style="position:absolute;left:1500px;top:40px;width:300px;height:169px" src="data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='900'%3E%3Crect width='1600' height='900' fill='%23ccc'/%3E%3C/svg%3E"><p class="a">Headline \u{1F680}</p><p class="b">Colliding label</p></div>
    <div class="beat" id="b1">${cards('Second')}</div>
  </div>
  <script>
    let cur = 0;
    window.__beatdeck = {
      version: '1.0',
      meta: { title: 'Craft Warnings', width: 1920, height: 1080 },
      list: () => [{ index: 0, say: 'one' }, { index: 1, say: 'two' }],
      current: () => cur,
      goTo: (i) => { cur = i; document.querySelectorAll('.beat').forEach((b, k) => b.classList.toggle('on', k === i)); },
      setSubtitle: () => {},
    };
    document.body.dataset.ready = '1';
  </script>
${FIXTURE_STAGE_RUNTIME}</body>
</html>`;
}

function buildAiTellFixtureHtml() {
  const words = Array.from({ length: 7 }, (_, i) =>
    `<li>Item ${i + 1} covers regional quarterly figures across every market segment we track</li>`
  ).join('');
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; }
  #stage { position: relative; width: 1920px; height: 1080px; background: #f4f1ea; overflow: hidden; font: 28px/1.3 sans-serif; }
  .beat { display: none; position: absolute; inset: 0; }
  .beat.on { display: block; }
  .grad { position: absolute; left: 0; top: 0; width: 1920px; height: 200px; background: linear-gradient(90deg, #6d28d9, #2563eb); }
  h1 { position: absolute; left: 100px; top: 260px; margin: 0; font-size: 120px; background: linear-gradient(90deg, #7c3aed, #db2777); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .glass { position: absolute; top: 500px; width: 400px; height: 200px; backdrop-filter: blur(12px); background: rgba(255,255,255,0.3); }
  .copy { position: absolute; left: 100px; top: 760px; width: 1700px; }
  ul { position: absolute; left: 100px; top: 80px; width: 1700px; margin: 0; }
  .copy2 { position: absolute; left: 100px; top: 760px; width: 1700px; }
</style>
</head>
<body>
  <div id="stage">
    <div class="beat on">
      <div class="grad"></div>
      <h1>議程</h1>
      <div class="glass" style="left:100px">A</div><div class="glass" style="left:600px">B</div>
      <p class="copy">在當今數位時代，我們以AI賦能團隊,打造極致體驗。这个視頻很棒——真的。經過三輪審查與 5 次調整。躲起來，是一場賭。</p>
    </div>
    <div class="beat">
      <ul>${words}</ul>
      <p class="copy2">Quarterly revenue grew in every region we measured this year. TODO 不僅省時，更省錢 — Done! <span data-lint-allow="ai-phrase">我們的賦能方案</span></p>
    </div>
  </div>
  <script>
    let cur = 0;
    window.__beatdeck = {
      version: '1.0',
      meta: { title: 'AI Tells', lang: 'zh-Hant', width: 1920, height: 1080 },
      list: () => [
        { index: 0, id: 'one', say: '這不是工具，而是夥伴！' },
        { index: 1, id: 'two', say: "Quarterly revenue grew in every region we measured this year, let's delve in." },
      ],
      current: () => cur,
      goTo: (i) => { cur = i; document.querySelectorAll('.beat').forEach((b, k) => b.classList.toggle('on', k === i)); },
      setSubtitle: () => {},
    };
    document.body.dataset.ready = '1';
  </script>
${FIXTURE_STAGE_RUNTIME}</body>
</html>`;
}

function buildRegressionFixtures(tmpDir) {
  const regDir = path.join(tmpDir, 'regression');
  fs.mkdirSync(regDir, { recursive: true });
  fs.writeFileSync(path.join(regDir, 'my img.png'), TINY_PNG);

  // Fixture A: bundle-share + script-export note + pdfSkip index mapping + display:contents lint pass
  const bundleAndPdfDeck = path.join(regDir, 'bundle-pdf-note.html');
  fs.writeFileSync(
    bundleAndPdfDeck,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; }
  #stage { position: relative; width: 1920px; height: 1080px; background: #f6f2ea; overflow: hidden; }
  .contents-wrap { display: contents; }
  .card { position: absolute; left: 120px; top: 120px; font-size: 36px; color: #18181b; }
</style>
</head>
<body>
  <div id="stage">
    <div class="contents-wrap" data-expected-lines="1">
      <span class="card" id="headline">Beat 01</span>
    </div>
    <img src="my%20img.png" data-src="ignored-lazy.png" alt="tiny" style="position:absolute;left:40px;top:40px;width:32px;height:32px;">
  </div>
  <script>
    const sampleHtml = '<img src="x.png">';
    const BEATS = [
      { index: 0, chapter: 'Skip', speaker: 'Host', say: 'Skipped slide', note: 'Pause 1s', pdfSkip: true },
      { index: 1, chapter: 'Keep A', speaker: 'Host', say: 'Kept second beat', note: 'Cue visual' },
      { index: 2, chapter: 'Keep B', speaker: 'Guest', say: 'Kept third beat' }
    ];
    let cur = 0;
    const h = document.getElementById('headline');
    window.__beatdeck = {
      version: '1.0',
      meta: { title: 'Regression\\nDeck', subtitle: 'Line1\\nLine2', width: 1920, height: 1080 },
      list: () => BEATS,
      current: () => cur,
      goTo: (i) => { cur = i; h.textContent = 'Beat 0' + (i + 1) + ' (' + sampleHtml.length + ')'; },
      setSubtitle: () => {},
    };
    document.fonts.ready.then(() => { document.body.dataset.ready = '1'; });
  </script>
${FIXTURE_STAGE_RUNTIME}</body>
</html>`,
    'utf8'
  );

  // Fixture B: non-1920x1080 #stage + display:contents unexpected line-wrap
  const badStageDeck = path.join(regDir, 'bad-stage.html');
  fs.writeFileSync(
    badStageDeck,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; }
  #stage { position: relative; width: 1280px; height: 720px; background: #fff; }
  .contents-box { display: contents; }
  .narrow { position: absolute; left: 40px; top: 40px; width: 140px; font-size: 32px; }
</style>
</head>
<body>
  <div id="stage">
    <div class="contents-box" data-expected-lines="1">
      <div class="narrow">Wraps across multiple lines inside display contents</div>
    </div>
  </div>
  <script>
    window.__beatdeck = {
      version: '1.0',
      meta: { title: 'Bad Stage', width: 1920, height: 1080 },
      list: () => [{ index: 0, chapter: 'Bad', say: 'Wrong stage size' }],
      current: () => 0,
      goTo: () => {},
      setSubtitle: () => {},
    };
    document.fonts.ready.then(() => { document.body.dataset.ready = '1'; });
  </script>
</body>
</html>`,
    'utf8'
  );

  return { bundleAndPdfDeck, badStageDeck };
}

async function runTests() {
  assert.ok(fs.existsSync(DEMO_DECK), `Demo deck not found at ${DEMO_DECK}`);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'beatdeck-e2e-'));
  // This process opens its own fixtures with launchBrowser directly; the tools it spawns
  // run in separate processes and keep the default boundary (the deck's own folder).
  allowLocalRoot(ROOT);
  allowLocalRoot(tmpDir);
  try {
    // 1) Verify Playwright bundled Chromium isolation
    const execPath = getBrowserExecutablePath();
    console.log('1) Browser executablePath:', execPath);
    assert.ok(fs.existsSync(execPath), `Playwright Chromium executable does not exist: ${execPath}`);
    assert.ok(
      !execPath.includes('Google Chrome.app'),
      `Browser executable must not use system Google Chrome.app: ${execPath}`
    );

    // 2) Run lint.mjs on demo deck (must exit 0)
    console.log('2) Running lint.mjs on demo deck...');
    const lintDemo = runNode('scripts/lint.mjs', [DEMO_DECK]);
    assert.equal(
      lintDemo.status,
      0,
      `lint.mjs failed on demo deck:\n${lintDemo.stdout}\n${lintDemo.stderr}`
    );
    console.log('   ', lintDemo.stdout.trim());

    // 3) Run lint.mjs on negative fixture (must exit non-zero and catch both overflow & line-wrap)
    console.log('3) Running lint.mjs on negative fixture...');
    const negPath = path.join(tmpDir, 'negative-deck.html');
    fs.writeFileSync(negPath, buildNegativeFixtureHtml(), 'utf8');
    const lintNeg = runNode('scripts/lint.mjs', [negPath]);
    assert.notEqual(lintNeg.status, 0, 'lint.mjs unexpectedly passed on negative fixture');
    assert.match(lintNeg.stderr, /overflow/i, 'Negative lint should report overflow');
    assert.match(lintNeg.stderr, /line-wrap/i, 'Negative lint should report line-wrap');
    console.log('   Negative fixture caught expected failures.');

    // 4) Run script-export.mjs
    console.log('4) Running script-export.mjs...');
    const scriptOut = path.join(tmpDir, 'script.md');
    const scriptRes = runNode('scripts/script-export.mjs', [DEMO_DECK, '--out', scriptOut]);
    assert.equal(
      scriptRes.status,
      0,
      `script-export.mjs failed:\n${scriptRes.stdout}\n${scriptRes.stderr}`
    );
    const md = fs.readFileSync(scriptOut, 'utf8');
    assert.match(md, /Beatdeck/i);
    assert.match(md, /\| Beat \| Start \| Sec \| Chapter \| Speaker \| Line \|/);
    assert.match(md, /\| 1 \| 00:00\.0 \|/);
    console.log('   ', scriptRes.stdout.trim());

    // 5) Run pdf-export.mjs --mode slides and --mode storyboard
    console.log('5) Running pdf-export.mjs (slides & storyboard)...');
    const slidesPdf = path.join(tmpDir, 'slides.pdf');
    const storyboardPdf = path.join(tmpDir, 'storyboard.pdf');

    const pdfSlidesRes = runNode('scripts/pdf-export.mjs', [
      DEMO_DECK,
      '--mode',
      'slides',
      '--out',
      slidesPdf,
    ]);
    assert.equal(
      pdfSlidesRes.status,
      0,
      `pdf-export slides failed:\n${pdfSlidesRes.stdout}\n${pdfSlidesRes.stderr}`
    );
    const slidesBuf = fs.readFileSync(slidesPdf);
    assert.equal(slidesBuf.subarray(0, 5).toString('utf8'), '%PDF-');
    assert.ok(slidesBuf.length > 10 * 1024, `slides.pdf too small: ${slidesBuf.length}`);
    console.log('   ', pdfSlidesRes.stdout.trim());

    const pdfBoardRes = runNode('scripts/pdf-export.mjs', [
      DEMO_DECK,
      '--mode',
      'storyboard',
      '--cols',
      '2',
      '--out',
      storyboardPdf,
    ]);
    assert.equal(
      pdfBoardRes.status,
      0,
      `pdf-export storyboard failed:\n${pdfBoardRes.stdout}\n${pdfBoardRes.stderr}`
    );
    const boardBuf = fs.readFileSync(storyboardPdf);
    assert.equal(boardBuf.subarray(0, 5).toString('utf8'), '%PDF-');
    assert.ok(boardBuf.length > 10 * 1024, `storyboard.pdf too small: ${boardBuf.length}`);
    console.log('   ', pdfBoardRes.stdout.trim());

    // 6) Run bundle-share.mjs -> verify HTML exists and passes lint.mjs
    console.log('6) Running bundle-share.mjs...');
    const shareOut = path.join(tmpDir, 'deck-share.html');
    const bundleRes = runNode('scripts/bundle-share.mjs', [DEMO_DECK, '--out', shareOut]);
    assert.equal(
      bundleRes.status,
      0,
      `bundle-share.mjs failed:\n${bundleRes.stdout}\n${bundleRes.stderr}`
    );
    assert.ok(fs.existsSync(shareOut), 'deck-share.html was not created');
    const lintShare = runNode('scripts/lint.mjs', [shareOut]);
    assert.equal(
      lintShare.status,
      0,
      `Bundled share HTML failed lint.mjs:\n${lintShare.stdout}\n${lintShare.stderr}`
    );
    const picturesBrowser = await launchBrowser();
    try {
      for (const [javaScriptEnabled, seen] of [[false, 12], [true, 0]]) {
        const page = await (await picturesBrowser.newContext({ javaScriptEnabled, viewport: { width: 390, height: 844 } })).newPage();
        await page.goto(pathToFileURL(shareOut).href);
        assert.equal(await page.locator('img[src^="data:image/jpeg"]:visible').count(), seen, 'where scripts are blocked the share file shows a picture of every page, and only there');
        assert.equal(await page.locator('#viewport').isVisible(), javaScriptEnabled);
      }
    } finally {
      await picturesBrowser.close();
    }
    const lightOut = path.join(tmpDir, 'light-share.html');
    assert.equal(runNode('scripts/bundle-share.mjs', [DEMO_DECK, '--out', lightOut, '--pictures=false']).status, 0);
    assert.ok(!fs.readFileSync(lightOut, 'utf8').includes('<noscript>') && fs.statSync(lightOut).size < fs.statSync(shareOut).size / 2, '--pictures=false leaves the pictures out');
    console.log('   ', bundleRes.stdout.trim());

    // 7) Run record-video.mjs on a quick 2-beat 4-second plan at 30fps, slow=2
    console.log('7) Running record-video.mjs (2 beats, 4s @ 30fps, slow=2)...');
    const ffmpegCheck = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    assert.equal(
      ffmpegCheck.status,
      0,
      'ffmpeg is required for record-video.mjs e2e test (install ffmpeg or check PATH).'
    );

    const planPath = path.join(tmpDir, 'plan.json');
    fs.writeFileSync(
      planPath,
      JSON.stringify(
        {
          totalDuration: 4,
          beats: [
            { beat: 0, at: 0, duration: 2, subtitle: 'Beat 1: Static slides keep audiences asleep.' },
            { beat: 1, at: 2, duration: 2, subtitle: 'Beat 2: Direct one visual stage per beat.' },
          ],
        },
        null,
        2
      ),
      'utf8'
    );

    const mp4Out = path.join(tmpDir, 'demo-clip.mp4');
    const recRes = runNode('scripts/record-video.mjs', [
      DEMO_DECK,
      '--plan',
      planPath,
      '--fps',
      '30',
      '--slow',
      '2',
      '--out',
      mp4Out,
    ]);
    assert.equal(
      recRes.status,
      0,
      `record-video.mjs failed:\n${recRes.stdout}\n${recRes.stderr}`
    );
    assert.ok(fs.existsSync(mp4Out), 'MP4 output was not created');

    const probeOut = execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=codec_name,width,height',
        '-of',
        'json',
        mp4Out,
      ],
      { encoding: 'utf8' }
    );
    const probeJson = JSON.parse(probeOut);
    const stream = probeJson.streams?.[0];
    assert.ok(stream, `No video stream found by ffprobe in ${mp4Out}`);
    assert.equal(stream.codec_name, 'h264', `Expected h264 codec, got ${stream.codec_name}`);
    assert.equal(stream.width, 1920, `Expected width 1920, got ${stream.width}`);
    assert.equal(stream.height, 1080, `Expected height 1080, got ${stream.height}`);
    console.log('   ffprobe verified:', JSON.stringify(stream));

    // 8) Regression suite for review fixes
    console.log('8) Running regression tests...');

    // 8a) parseCliArgs missing value throws & --flag=false returns boolean false
    assert.throws(() => parseCliArgs(['deck.html', '--out']), /Missing value for flag --out/);
    assert.throws(
      () => parseCliArgs(['deck.html', '--out', '--fps', '60']),
      /Missing value for flag --out/
    );
    const parsedBool = parseCliArgs(
      ['deck.html', '--frames-only=false'],
      new Set(['frames-only'])
    );
    assert.equal(parsedBool.flags['frames-only'], false);

    const { bundleAndPdfDeck, badStageDeck } = buildRegressionFixtures(tmpDir);

    // 8b) script-export preserves beat.note & collapses multiline title/subtitle
    const regScript = runNode('scripts/script-export.mjs', [bundleAndPdfDeck]);
    assert.equal(regScript.status, 0, regScript.stderr);
    assert.match(regScript.stdout, /# Regression Deck/);
    assert.match(regScript.stdout, /> Line1 Line2/);
    assert.match(regScript.stdout, /\*\(Note: Pause 1s\)\*/);

    // 8c) bundle-share ignores script string '<img src="x.png">', ignores data-src, decodes %20
    const regShareOut = path.join(tmpDir, 'reg-share.html');
    const regBundle = runNode('scripts/bundle-share.mjs', [bundleAndPdfDeck, '--out', regShareOut]);
    assert.equal(regBundle.status, 0, regBundle.stderr);
    const bundledHtml = fs.readFileSync(regShareOut, 'utf8');
    assert.match(bundledHtml, /src="data:image\/png;base64,/);
    assert.match(bundledHtml, /data-src="ignored-lazy\.png"/);
    assert.match(bundledHtml, /const sampleHtml = '<img src="x\.png">';/);

    // 8c-2) Local-file boundary: a deck may not pull in files from outside its own folder.
    // Regression for the audit of 2026-12-02: bundle-share inlined "../outside.txt" into the
    // share HTML, and an <iframe src="../outside.txt"> was rendered into snapshots.
    const secDir = path.join(tmpDir, 'sec');
    const secDeckDir = path.join(secDir, 'deck');
    fs.mkdirSync(secDeckDir, { recursive: true });
    const SECRET = 'OUTSIDE-SECRET-MARKER-7f3a';
    const outsideFile = path.join(secDir, 'outside.txt');
    fs.writeFileSync(outsideFile, SECRET);
    fs.symlinkSync(outsideFile, path.join(secDeckDir, 'link.txt'));
    const secShareOut = path.join(secDeckDir, 'out.html');
    const escapeRefs = {
      'script-src': '<script src="../outside.txt"></script>',
      'link-href': '<link rel="stylesheet" href="../outside.txt">',
      'img-src': '<img src="../outside.txt">',
      'css-url': '<style>body{background:url(../outside.txt)}</style>',
      'css-import': '<style>@import "../outside.txt";</style>',
      absolute: `<img src="${outsideFile}">`,
      symlink: '<script src="link.txt"></script>',
    };
    for (const [label, tag] of Object.entries(escapeRefs)) {
      const attackDeck = path.join(secDeckDir, `attack-${label}.html`);
      fs.writeFileSync(attackDeck, `<!doctype html><html><head></head><body>${tag}</body></html>`);
      fs.rmSync(secShareOut, { force: true });
      const res = runNode('scripts/bundle-share.mjs', [attackDeck, '--out', secShareOut]);
      assert.notEqual(res.status, 0, `bundle-share must refuse an outside file (${label})`);
      assert.match(res.stderr, /BUNDLE FAIL: Refusing to bundle/, `${label}: ${res.stderr}`);
      assert.equal(fs.existsSync(secShareOut), false, `no share file may be written (${label})`);
    }
    // The owner of a deck can still opt out for their own files.
    const optOut = spawnSync(
      process.execPath,
      [path.join(ROOT, 'scripts/bundle-share.mjs'), path.join(secDeckDir, 'attack-script-src.html'), '--out', secShareOut],
      { cwd: ROOT, encoding: 'utf8', env: { ...process.env, BEATDECK_ALLOW_OUTSIDE_FILES: '1' } }
    );
    assert.equal(optOut.status, 0, optOut.stderr);
    assert.ok(fs.readFileSync(secShareOut, 'utf8').includes(SECRET));

    // Headless tools: the outside file is blocked, a file inside the folder still loads.
    fs.writeFileSync(path.join(secDeckDir, 'inside.html'), '<!doctype html><html><body>inside</body></html>');
    const frameDeck = path.join(secDeckDir, 'frame.html');
    fs.writeFileSync(
      frameDeck,
      `<!doctype html><html><body style="margin:0;background:#fff">
<iframe id="out" src="../outside.txt"></iframe><iframe id="link" src="link.txt"></iframe>
<iframe id="in" src="inside.html"></iframe></body></html>`
    );
    const secShots = path.join(secDir, 'shots');
    const secSnap = runNode('scripts/snapshot.mjs', [frameDeck, '--raw', '--out', secShots]);
    assert.equal(secSnap.status, 0, secSnap.stderr);
    assert.match(secSnap.stderr, /BLOCKED local file outside the deck folder: .*outside\.txt/);
    assert.doesNotMatch(secSnap.stderr, /BLOCKED[^\n]*inside\.html/);
    const { isInsideLocalRoots } = await import('../scripts/lib/browser.mjs');
    assert.equal(isInsideLocalRoots(path.join(secDeckDir, 'inside.html'), [secDeckDir]), true);
    assert.equal(isInsideLocalRoots(outsideFile, [secDeckDir]), false);
    assert.equal(isInsideLocalRoots(path.join(secDeckDir, 'link.txt'), [secDeckDir]), false);
    assert.equal(isInsideLocalRoots(`${secDeckDir}-sibling/x.txt`, [secDeckDir]), false);
    assert.equal(isInsideLocalRoots(path.join(secDeckDir, '..hidden.png'), [secDeckDir]), true);
    assert.equal(isInsideLocalRoots(path.join(secDeckDir, '..'), [secDeckDir]), false);

    // 8d) lint.mjs passes display:contents valid deck and fails non-1920x1080 #stage + display:contents wrap
    const regLintOk = runNode('scripts/lint.mjs', [bundleAndPdfDeck]);
    assert.equal(regLintOk.status, 0, regLintOk.stderr);

    const regLintBad = runNode('scripts/lint.mjs', [badStageDeck]);
    assert.notEqual(regLintBad.status, 0, 'badStageDeck must fail lint.mjs');
    assert.match(regLintBad.stderr, /1920x1080/);
    assert.match(regLintBad.stderr, /line-wrap/i);

    // 8e) pdf-export preserves original beat indices across pdfSkip
    const regPdfOut = path.join(tmpDir, 'reg-skip.pdf');
    const regPdf = runNode('scripts/pdf-export.mjs', [
      bundleAndPdfDeck,
      '--mode',
      'slides',
      '--out',
      regPdfOut,
    ]);
    assert.equal(regPdf.status, 0, regPdf.stderr);
    assert.match(regPdf.stdout, /2 beat\(s\)/);
    assert.equal(fs.readFileSync(regPdfOut).subarray(0, 5).toString('utf8'), '%PDF-');

    // 8f) record-video --frames-only normalizes .mp4 --out to -frames dir & reports active-motion stats
    const framesMp4Arg = path.join(tmpDir, 'frames-only-check.mp4');
    const expectedFramesDir = path.join(tmpDir, 'frames-only-check-frames');
    const shortPlan = path.join(tmpDir, 'frames-plan.json');
    fs.writeFileSync(
      shortPlan,
      JSON.stringify({ total: 1.5, events: [{ at: 0, beat: 0, duration: 1.5, subtitle: 'Test' }] }),
      'utf8'
    );
    const framesRes = runNode('scripts/record-video.mjs', [
      bundleAndPdfDeck,
      '--plan',
      shortPlan,
      '--fps',
      '20',
      '--slow',
      '1',
      '--frames-only',
      '--out',
      framesMp4Arg,
    ]);
    assert.equal(framesRes.status, 0, framesRes.stderr);
    assert.equal(fs.existsSync(framesMp4Arg), false, 'Must not create a .mp4 directory/file in --frames-only');
    assert.ok(fs.existsSync(path.join(expectedFramesDir, 's000001.jpg')), 'Expected s000001.jpg');
    assert.match(framesRes.stdout, /Active-motion drops/);
    console.log('   Regression tests passed.');

    // 9) v1.3 tooling: new-deck scaffold, lint --json/--strict craft warnings, snapshot, browser override
    console.log('9) Running v1.3 tooling tests...');

    // 9a) new-deck.mjs scaffolds a contract-valid skeleton that lint passes but --strict rejects
    const skelPath = path.join(tmpDir, 'skeleton', 'deck.html');
    const scaffold = runNode('scripts/new-deck.mjs', ['--engine', 'scenes', 
      skelPath, '--title', 'Skeleton </script> "Check"', '--lang', 'zh-Hant', '--ids', 'opening,shift,proof',
    ]);
    assert.equal(scaffold.status, 0, scaffold.stderr);
    const refuse = runNode('scripts/new-deck.mjs', ['--engine', 'scenes', skelPath]);
    assert.notEqual(refuse.status, 0, 'new-deck must refuse to overwrite without --force');
    const skelLint = runNode('scripts/lint.mjs', [skelPath, '--json']);
    assert.equal(skelLint.status, 0, skelLint.stdout + skelLint.stderr);
    const skelReport = JSON.parse(skelLint.stdout);
    assert.equal(skelReport.beats, 3);
    assert.equal(skelReport.errors.length, 0);
    assert.equal(skelReport.warnings.filter((w) => w.type === 'skeleton').length, 3);
    const skelStrict = runNode('scripts/lint.mjs', [skelPath, '--strict']);
    assert.notEqual(skelStrict.status, 0, 'lint --strict must fail while skeleton placeholders remain');
    const skelScript = runNode('scripts/script-export.mjs', [skelPath]);
    assert.equal(skelScript.status, 0, skelScript.stderr);
    assert.match(skelScript.stdout, /# Skeleton <\/script> "Check"/);
    // `$` sequences in --title must be inserted literally (no String.replace pattern expansion)
    const dollarPath = path.join(tmpDir, 'skeleton', 'dollar.html');
    const dollar = runNode('scripts/new-deck.mjs', ['--engine', 'scenes', dollarPath, '--title', 'Save $$ and $& now', '--beats', '1']);
    assert.equal(dollar.status, 0, dollar.stderr);
    const dollarHtml = fs.readFileSync(dollarPath, 'utf8');
    assert.ok(dollarHtml.includes('<title>Save $$ and $&amp; now</title>'), 'title tag must keep $ sequences');
    assert.ok(dollarHtml.includes('title: "Save $$ and $& now"'), 'META.title must keep $ sequences');

    // 9b) craft fixture triggers card-shell, nested-card, emoji and text-collision warnings
    const craftPath = path.join(tmpDir, 'craft-warn.html');
    fs.writeFileSync(craftPath, buildCraftWarningFixtureHtml(), 'utf8');
    const craftLint = runNode('scripts/lint.mjs', [craftPath, '--json']);
    assert.equal(craftLint.status, 0, 'craft warnings alone must not fail lint without --strict');
    const craftTypes = new Set(JSON.parse(craftLint.stdout).warnings.map((w) => w.type));
    for (const t of ['card-shell', 'nested-card', 'emoji', 'text-collision', 'layout-repeat', 'small-capture']) {
      assert.ok(craftTypes.has(t), `expected ${t} warning, got ${[...craftTypes].join(', ')}`);
    }

    // 9c) snapshot.mjs writes selected beat PNGs + contact sheet, and --raw captures a hero page
    const snapDir = path.join(tmpDir, 'snaps');
    const snap = runNode('scripts/snapshot.mjs', [DEMO_DECK, '--beats', '1,3-4', '--out', snapDir]);
    assert.equal(snap.status, 0, snap.stderr);
    for (const name of ['beat-01.png', 'beat-03.png', 'beat-04.png', 'contact-sheet.png']) {
      const buf = fs.readFileSync(path.join(snapDir, name));
      assert.equal(buf.subarray(1, 4).toString('latin1'), 'PNG', `${name} is not a PNG`);
    }
    assert.equal(fs.existsSync(path.join(snapDir, 'beat-02.png')), false);
    const heroPath = path.join(tmpDir, 'hero.html');
    fs.writeFileSync(heroPath, '<!doctype html><body style="margin:0;background:#123"><svg width="1920" height="1080"><circle cx="960" cy="540" r="300" fill="#e0542b"/></svg></body>', 'utf8');
    const rawSnap = runNode('scripts/snapshot.mjs', [heroPath, '--raw', '--out', snapDir]);
    assert.equal(rawSnap.status, 0, rawSnap.stderr);
    assert.ok(fs.existsSync(path.join(snapDir, 'hero.png')), 'raw snapshot hero.png missing');

    // 9d) BEATDECK_CHROMIUM override is honored and validated
    const badOverride = spawnSync(process.execPath, [path.join(ROOT, 'scripts/lint.mjs'), DEMO_DECK], {
      cwd: ROOT, encoding: 'utf8', env: { ...process.env, BEATDECK_CHROMIUM: path.join(tmpDir, 'no-such-chrome') },
    });
    assert.notEqual(badOverride.status, 0);
    assert.match(badOverride.stderr, /BEATDECK_CHROMIUM points to a missing file/);
    console.log('   v1.3 tooling tests passed.');

    // 10) AI-tell checks: visual defaults + EN/zh-Hant wording on stage and in narration
    console.log('10) Running AI-tell lint tests...');
    const aiPath = path.join(tmpDir, 'ai-tells.html');
    fs.writeFileSync(aiPath, buildAiTellFixtureHtml(), 'utf8');
    const aiLint = runNode('scripts/lint.mjs', [aiPath, '--json']);
    assert.equal(aiLint.status, 0, 'AI-tell warnings alone must not fail lint without --strict');
    const aiWarnings = JSON.parse(aiLint.stdout).warnings;
    const aiTypes = new Set(aiWarnings.map((w) => w.type));
    for (const t of [
      'ai-gradient', 'gradient-text', 'glassmorphism', 'label-headline', 'ai-phrase', 'zh-punct',
      'zh-variant', 'zh-term', 'contrast-frame', 'exclamation', 'em-dash', 'bullet-stack',
      'text-density', 'read-aloud', 'placeholder', 'internal-process', 'metaphor-frame',
    ]) {
      assert.ok(aiTypes.has(t), `expected ${t} warning, got ${[...aiTypes].join(', ')}`);
    }
    assert.ok(
      aiWarnings.some((w) => w.type === 'ai-phrase' && /beat 2\/2 \(two\) say/.test(w.beat) && /delve/.test(w.message)),
      'narration ai-phrase must be reported against the say line'
    );
    assert.ok(
      !aiWarnings.some((w) => w.type === 'ai-phrase' && /beat 2\/2 \(two\) stage/.test(w.beat)),
      'data-lint-allow="ai-phrase" must exempt the stage span'
    );
    // Slogan cadence is a deck-level headline rhythm check
    assert.equal(isSloganHeadline('死一次，只賠一夜。'), true);
    assert.equal(isSloganHeadline('Three lenses.Zero broken frames.'), true);
    assert.equal(isSloganHeadline('被怪看見躲進衣櫃，牠會守在門口等你出來'), false);
    assert.equal(isSloganHeadline('Beatdeck v1.3 ships today.'), false);
    const aiStrict = runNode('scripts/lint.mjs', [aiPath, '--strict']);
    assert.notEqual(aiStrict.status, 0, 'lint --strict must fail on AI tells');
    const demoStrict = runNode('scripts/lint.mjs', [DEMO_DECK, '--strict']);
    assert.equal(demoStrict.status, 0, `demo deck must pass --strict:\n${demoStrict.stderr}`);
    console.log('   AI-tell lint tests passed.');

    // 11) Stage fitting: centred and fully visible at any viewport size, not only 1920x1080
    console.log('11) Checking stage fit at several viewport sizes...');
    const fitBrowser = await launchBrowser();
    try {
      for (const file of [DEMO_DECK, skelPath]) {
        for (const [w, h] of [[1000, 515], [1280, 1000], [420, 800]]) {
          const page = await fitBrowser.newPage({ viewport: { width: w, height: h } });
          await page.goto(pathToFileURL(file).href);
          await page.waitForFunction(() => document.body.dataset.ready === '1');
          const r = await page.evaluate(() => {
            const b = document.getElementById('stage').getBoundingClientRect();
            return { l: b.left, t: b.top, r: b.right, b: b.bottom };
          });
          await page.close();
          const where = `${path.basename(path.dirname(file))}/${path.basename(file)} @ ${w}x${h}: ${JSON.stringify(r)}`;
          assert.ok(r.l >= -1 && r.t >= -1 && r.r <= w + 1 && r.b <= h + 1, `stage leaves the viewport ${where}`);
          assert.ok(Math.abs(r.l - (w - r.r)) <= 2 && Math.abs(r.t - (h - r.b)) <= 2, `stage not centred ${where}`);
        }
      }
    } finally {
      await fitBrowser.close();
    }
    console.log('   Stage fit checks passed.');

    // 12) lint catches the old centre-origin scaling (the "opens skewed inside Claude" bug) and dead controls
    console.log('12) Checking lint stage-fit / controls failures...');
    const skelSrc = fs.readFileSync(skelPath, 'utf8');
    const legacyFit = skelSrc
      .replace(/#viewport \{[^}]*\}/, '#viewport { position: relative; width: 100%; height: 100%; display: grid; place-items: center; }')
      .replace('position: absolute; left: 0; top: 0; width: 1920px; height: 1080px;\n    transform-origin: 0 0;', 'position: relative; width: 1920px; height: 1080px; flex: none;\n    transform-origin: center center;')
      .replace(/stage\.style\.transform = `translate\([^`]*`;/, 'stage.style.transform = `scale(${s})`;');
    assert.notEqual(legacyFit, skelSrc, 'legacy-fit fixture must differ from the skeleton');
    const legacyPath = path.join(tmpDir, 'legacy-fit.html');
    fs.writeFileSync(legacyPath, legacyFit, 'utf8');
    const legacyLint = runNode('scripts/lint.mjs', [legacyPath]);
    assert.notEqual(legacyLint.status, 0, 'lint must fail a deck scaled around its centre');
    assert.match(legacyLint.stderr, /\(stage-fit\)/);
    const deadKeysPath = path.join(tmpDir, 'dead-keys.html');
    fs.writeFileSync(deadKeysPath, skelSrc.replace('window.addEventListener("keydown"', 'window.addEventListener("keydown-disabled"'), 'utf8');
    const deadKeysLint = runNode('scripts/lint.mjs', [deadKeysPath]);
    assert.notEqual(deadKeysLint.status, 0, 'lint must fail a deck whose keyboard navigation is dead');
    assert.match(deadKeysLint.stderr, /\(controls\) ArrowRight/);
    console.log('   Stage-fit / controls lint failures caught.');

    // 13) Motion: gallery passes strict lint, helpers settle under ?still, beat changes play and clean up,
    //     filmstrip renders, lint flags effect excess and asks a quiet deck for one signature moment.
    console.log('13) Checking motion helpers, beat changes, filmstrip and motion lint...');
    const galleryLint = runNode('scripts/lint.mjs', [MOTION_DECK, '--strict', '--json']);
    assert.equal(galleryLint.status, 0, `motion gallery must pass lint --strict:\n${galleryLint.stdout}${galleryLint.stderr}`);

    const motionBrowser = await launchBrowser();
    try {
      const page = await (await motionBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const stillAt = async (p) => {
        await page.goto(`${pathToFileURL(MOTION_DECK).href}?still&p=${p}`);
        await page.waitForFunction(() => document.body.dataset.ready === '1');
      };
      await stillAt(2);
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.s2-stamp')).opacity), '1', 'stamp must settle visible under ?still');
      await stillAt(3);
      assert.match(await page.evaluate(() => getComputedStyle(document.querySelector('.s3-new')).clipPath), /^inset\(0(px|%)?( 0(px|%)?)*\)$|^none$/, 'wipe must settle open under ?still');
      await stillAt(4);
      const marker = await page.evaluate(() => document.querySelector('#b4-marker').getAttribute('transform'));
      assert.match(marker || '', /^translate\(17[12]\d/, `followPath must settle at the end of the route, got ${marker}`);
      await stillAt(5);
      assert.equal(await page.evaluate(() => document.querySelector('#b5-num').textContent), '12', 'countUp must settle on its target');
      await stillAt(7);
      const d = await page.evaluate(() => document.querySelector('#b7-curve').getAttribute('d'));
      assert.notEqual(d.split('L').length, 2, 'morph must settle on the spring curve');

      await page.goto(pathToFileURL(MOTION_DECK).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const state = () => page.evaluate(() => ({
        t: document.body.dataset.beatTransition,
        leaving: document.querySelectorAll('.scene.is-leaving').length,
        active: document.querySelectorAll('.scene.is-active').length,
      }));
      await page.evaluate(() => window.__beatdeck.goTo(1));
      assert.deepEqual(await state(), { t: 'cut', leaving: 0, active: 1 }, 'cut must not keep a leaving scene');
      await page.evaluate(() => window.__beatdeck.goTo(2));
      assert.deepEqual(await state(), { t: 'wipe', leaving: 1, active: 1 }, 'wipe must keep the old scene during the change');
      await page.evaluate(() => { window.__beatdeck.goTo(3); window.__beatdeck.goTo(4); });
      assert.equal((await state()).leaving, 1, 'a change interrupted by the next one must finish first');
      await page.waitForTimeout(1300);
      assert.deepEqual(await state(), { t: 'match', leaving: 0, active: 1 }, 'leaving scene must be released after the change');
      await page.evaluate(() => window.__beatdeck.goTo(3));
      assert.equal((await state()).t, 'match', 'going back must replay the left beat\'s change');
      assert.deepEqual(errors, [], `runtime errors while changing beats: ${errors.join('; ')}`);
    } finally {
      await motionBrowser.close();
    }

    const stripDir = path.join(tmpDir, 'filmstrip');
    const strip = runNode('scripts/filmstrip.mjs', [MOTION_DECK, '--beats', '5', '--times', '0,400', '--out', stripDir]);
    assert.equal(strip.status, 0, strip.stderr);
    assert.ok(fs.existsSync(path.join(stripDir, 'filmstrip.png')) && fs.existsSync(path.join(stripDir, 'motion-05.png')));

    // A deck that throws effects at every beat must be flagged as excessive...
    const ids6 = ['a', 'b', 'c', 'd', 'e', 'f'];
    const makeFixture = (name, choreo, changes) => {
      const file = path.join(tmpDir, name, 'deck.html');
      assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', file, '--ids', ids6.join(',')]).status, 0);
      let src = fs.readFileSync(file, 'utf8');
      const before = src;
      src = src.replace(/\/\/ "a": \(scene[\s\S]*?\/\/ \},/, ids6.map((id) => `"${id}": ${choreo},`).join('\n'));
      if (changes) ids6.forEach((id, k) => { src = src.replace(`{ id: "${id}",`, `{ id: "${id}", transition: "${changes[k % changes.length]}",`); });
      assert.notEqual(src, before, `${name} fixture must inject choreography`);
      fs.writeFileSync(file, src, 'utf8');
      return file;
    };
    const loudPath = makeFixture(
      'loud-motion',
      '(scene, { spring, stamp, shake, splitText, stagger }) => { const h = scene.querySelector("h1"); stagger(splitText(h), (el, delay) => spring(el, { translate: ["0 300px", "0 0"], opacity: [0, 1] }, { delay, damping: 8 }), { each: 30 }); stamp(scene.querySelector("p"), { impact: h }); }',
      ['iris', 'zoom', 'push-left', 'blur', 'cover-up']
    );
    const loudTypes = new Set(JSON.parse(runNode('scripts/lint.mjs', [loudPath, '--json']).stdout).warnings.map((w) => w.type));
    for (const t of ['motion-accent-overuse', 'motion-busy', 'motion-bounce', 'motion-travel', 'transition-variety']) {
      assert.ok(loudTypes.has(t), `lint must flag ${t} on a deck that uses effects everywhere (got ${[...loudTypes].join(', ')})`);
    }
    // ...while a quiet deck passes the excess checks and is only asked for a signature moment and a bridge.
    const quietPath = makeFixture('quiet-motion', '(scene, { rise, unveil }) => { unveil(scene.querySelector("h1")); rise(scene.querySelectorAll("p"), { delay: 200 }); }');
    const quietTypes = JSON.parse(runNode('scripts/lint.mjs', [quietPath, '--json']).stdout).warnings.map((w) => w.type).filter((t) => /^motion-|^transition-/.test(t));
    assert.deepEqual(quietTypes.sort(), ['motion-no-signature', 'transition-monotone'], `a quiet all-fade deck must only be asked for a signature moment and a bridge (got ${quietTypes.join(', ')})`);
    // carry(): an element shared with the previous beat starts where it was there.
    const carryPath = path.join(tmpDir, 'carry', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', carryPath, '--ids', 'a,b']).status, 0);
    let carrySrc = fs.readFileSync(carryPath, 'utf8');
    carrySrc = carrySrc
      .replace(/(<section class="scene" data-beat="a"[^>]*>)/, '$1<div class="bd-probe" data-match="m" style="position:absolute;left:100px;top:500px;width:40px;height:40px"></div>')
      .replace(/(<section class="scene" data-beat="b"[^>]*>)/, '$1<div class="bd-probe" data-match="m" style="position:absolute;left:900px;top:500px;width:40px;height:40px"></div>')
      .replace(/\/\/ "a": \(scene[\s\S]*?\/\/ \},/, '"b": (scene, { carry }) => { carry(null, { ms: 4000 }); },')
      .replace('{ id: "b",', '{ id: "b", transition: "cut",');
    fs.writeFileSync(carryPath, carrySrc, 'utf8');
    const carryBrowser = await launchBrowser();
    try {
      const page = await (await carryBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      await page.goto(pathToFileURL(carryPath).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      await page.evaluate(() => window.__beatdeck.goTo(1));
      const kf = await page.evaluate(() => {
        const a = document.querySelector('[data-beat="b"] .bd-probe').getAnimations()[0];
        return a ? a.effect.getKeyframes()[0].translate : null;
      });
      assert.match(String(kf), /^-800px/, `carry must start the element where it was in the previous beat (got ${kf})`);
      await page.goto(`${pathToFileURL(carryPath).href}?still&p=2`);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const settled = await page.evaluate(() => document.querySelector('[data-beat="b"] .bd-probe').getBoundingClientRect().left);
      assert.equal(Math.round(settled), 900, 'carry must settle at its own place under ?still');
    } finally {
      await carryBrowser.close();
    }
    const noMotion = JSON.parse(runNode('scripts/lint.mjs', [loudPath, '--json', '--motion=false']).stdout);
    assert.ok(!noMotion.warnings.some((w) => /^motion-|^transition-/.test(w.type)), '--motion=false must skip the motion pass');
    console.log('   Motion checks passed.');

    // 14) v1.7: fixes from the cold test
    console.log('14) Checking v1.7 fixes (fonts, carry size, placeholders, frames)...');
    // [missing: …] is the skill's own gap marker; on stage it must not pass --strict.
    assert.ok(checkText('網址：[missing: 正式網址]').some((w) => w.type === 'placeholder'), '[missing: …] must be a placeholder');
    assert.ok(checkText('Ship date: [ Missing: date ]').some((w) => w.type === 'placeholder'), '[missing: …] match must be case/space tolerant');
    assert.ok(!checkText('時間由演算法和模型計算', { lang: 'zh-Hant' }).some((w) => w.type === 'zh-term'), '演算法 is the Taiwan term and must not be flagged as 算法');
    assert.ok(checkText('用算法排行程', { lang: 'zh-Hant' }).some((w) => w.type === 'zh-term'), 'a bare 算法 must still be flagged');
    assert.ok(!checkText('早餐店的菜單有 24 項', { lang: 'zh-Hant' }).some((w) => w.type === 'zh-term'), 'a restaurant has a 菜單 in Taiwan too');
    assert.ok(checkText('從下拉菜單選一家店', { lang: 'zh-Hant' }).some((w) => w.type === 'zh-term'), 'the 菜單 of an interface must still be flagged');
    assert.ok(!checkText('每個點是一趟的抵達時間', { lang: 'zh-Hant' }).some((w) => w.type === 'metaphor-frame'), 'a literal count (是一趟) is not a metaphor');

    // carry({ size: true }) eases width instead of stretching with scale.
    const sizePath = path.join(tmpDir, 'carry-size', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', sizePath, '--ids', 'a,b']).status, 0);
    let sizeSrc = fs.readFileSync(sizePath, 'utf8');
    sizeSrc = sizeSrc
      .replace(/(<section class="scene" data-beat="a"[^>]*>)/, '$1<div class="bd-probe" data-match="m" style="position:absolute;left:100px;top:500px;width:400px;height:40px;padding:0 10px">課</div>')
      .replace(/(<section class="scene" data-beat="b"[^>]*>)/, '$1<div class="bd-probe" data-match="m" style="position:absolute;left:100px;top:500px;width:200px;height:40px;padding:0 10px">課</div>')
      .replace(/\/\/ "a": \(scene[\s\S]*?\/\/ \},/, '"b": (scene, { carry }) => { carry(null, { size: true, ms: 4000 }); },')
      .replace('{ id: "b",', '{ id: "b", transition: "cut",');
    fs.writeFileSync(sizePath, sizeSrc, 'utf8');
    const sizeBrowser = await launchBrowser();
    try {
      const page = await (await sizeBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      await page.goto(pathToFileURL(sizePath).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      await page.evaluate(() => window.__beatdeck.goTo(1));
      const kf = await page.evaluate(() => {
        const a = document.querySelector('[data-beat="b"] .bd-probe').getAnimations()[0];
        const k = a ? a.effect.getKeyframes() : [];
        return k.length ? { w0: k[0].width, w1: k[k.length - 1].width, scale: k[0].scale } : null;
      });
      assert.ok(kf, 'carry size must animate');
      assert.equal(kf.w0, '400px', `size must start at the previous content width (got ${kf.w0})`);
      assert.equal(kf.w1, '200px', `size must end at its own content width (got ${kf.w1})`);
      assert.ok(!kf.scale, 'size must not use a transform scale');
    } finally {
      await sizeBrowser.close();
    }

    // fonts.mjs subsets a face to the deck's characters and links it; lint notes text that falls back.
    const fontPath = path.join(tmpDir, 'fonts', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', fontPath, '--ids', 'a', '--lang', 'zh-Hant']).status, 0);
    let fontSrc = fs.readFileSync(fontPath, 'utf8');
    fontSrc = fontSrc.replace(/(<section class="scene" data-beat="a"[^>]*>)/, '$1<p class="ff" style="position:absolute;left:200px;top:800px;font:40px BeatdeckFixtureFace, BeatdeckNoSuchFace">選課測試</p>');
    fs.writeFileSync(fontPath, fontSrc, 'utf8');
    const before = JSON.parse(runNode('scripts/lint.mjs', [fontPath, '--json', '--motion=false']).stdout);
    assert.ok(before.notes.some((n) => n.type === 'font-fallback' && /選|課/.test(n.message)), 'lint must note CJK text no named font provides');
    assert.equal(before.pass, true, 'font-fallback notes must never fail lint');
    const cjkSource = ['/usr/share/fonts/opentype/unifont/unifont.otf', '/usr/share/fonts/truetype/unifont/unifont.ttf'].find((f) => fs.existsSync(f));
    if (cjkSource) {
      const fontsRun = runNode('scripts/fonts.mjs', [fontPath, '--font', `BeatdeckFixtureFace:400=${cjkSource}`]);
      assert.equal(fontsRun.status, 0, fontsRun.stdout + fontsRun.stderr);
      assert.ok(fs.existsSync(path.join(tmpDir, 'fonts', 'fonts', 'BeatdeckFixtureFace-400.woff2')), 'fonts.mjs must write the subset');
      assert.match(fs.readFileSync(fontPath, 'utf8'), /<link rel="stylesheet" href="fonts\/fonts.css">/, 'fonts.mjs must link fonts.css');
      const after = JSON.parse(runNode('scripts/lint.mjs', [fontPath, '--json', '--motion=false']).stdout);
      assert.ok(!after.notes.some((n) => n.type === 'font-fallback' && /選|課/.test(n.message)), `embedded face must clear the note: ${JSON.stringify(after.notes)}`);
    } else {
      console.log('   (no Unifont on this machine: skipped the fonts.mjs round trip)');
    }
    const badFont = runNode('scripts/fonts.mjs', [fontPath, '--font', 'NoWeight=/nope.ttf']);
    assert.notEqual(badFont.status, 0, 'fonts.mjs must reject a malformed --font');

    // filmstrip --frames saves full-size PNGs of single moments.
    const framesDir = path.join(tmpDir, 'frames');
    const framesRun = runNode('scripts/filmstrip.mjs', [MOTION_DECK, '--beats', '2', '--times', '0,300', '--frames', '--out', framesDir]);
    assert.equal(framesRun.status, 0, framesRun.stdout + framesRun.stderr);
    const framePng = fs.readdirSync(framesDir).filter((f) => /^frame-02-0300ms\.png$/.test(f));
    assert.equal(framePng.length, 1, `filmstrip --frames must write frame-02-0300ms.png (got ${fs.readdirSync(framesDir)})`);
    console.log('   v1.7 checks passed.');

    // 15) v1.8: bridges, transition-monotone, rotate hint
    console.log('15) Checking v1.8 bridges, transition-monotone and the rotate hint...');
    const fadePath = path.join(tmpDir, 'bridge', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', fadePath, '--ids', 'a,b,c,d,e,f', '--lang', 'zh-Hant']).status, 0);
    const fades = JSON.parse(runNode('scripts/lint.mjs', [fadePath, '--json']).stdout);
    assert.ok(fades.warnings.some((w) => w.type === 'transition-monotone'), 'an all-cut deck must get transition-monotone');
    let bridgeSrc = fs.readFileSync(fadePath, 'utf8');
    bridgeSrc = bridgeSrc
      .replace('    bridges: {},', `    bridges: {
      spine: ({ from, to, layer, run, reverse }) => {
        const bar = document.createElement("div");
        bar.className = "probe-bar";
        bar.style.cssText = "position:absolute;top:0;bottom:0;width:14px;background:#c33";
        layer.append(bar);
        run(bar, { left: reverse ? ["1920px", "-14px"] : ["-14px", "1920px"] });
        run(from, { opacity: [1, 0.2] });
        return run(to, { clipPath: [reverse ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", "inset(0 0 0 0)"] });
      },
    },`)
      .replace('{ id: "b",', '{ id: "b", transition: "match",')
      .replace('{ id: "c",', '{ id: "c", transition: { type: "spine", ms: 3000 },')
      .replace('{ id: "e",', '{ id: "e", transition: "spine",');
    fs.writeFileSync(fadePath, bridgeSrc, 'utf8');
    const bridged = JSON.parse(runNode('scripts/lint.mjs', [fadePath, '--json']).stdout);
    assert.ok(!bridged.warnings.some((w) => w.type === 'transition-monotone'), 'designed changes on most beat changes must clear transition-monotone');
    assert.ok(!bridged.warnings.some((w) => w.type === 'transition-variety'), 'bridges must not count as showy stock changes');
    assert.ok(!bridged.errors.some((f) => /runtime|console|page/i.test(`${f.type} ${f.message}`)), `bridge must not throw: ${JSON.stringify(bridged.errors)}`);
    const bridgeBrowser = await launchBrowser();
    try {
      const page = await (await bridgeBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(pathToFileURL(fadePath).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      assert.deepEqual(await page.evaluate(() => window.__beatdeck.bridges), ['spine']);
      await page.evaluate(() => { window.__beatdeck.goTo(1); window.__beatdeck.goTo(2); });
      const mid = await page.evaluate(() => ({ t: document.body.dataset.beatTransition, layer: Boolean(document.querySelector('#stage > .bd-bridge .probe-bar')) }));
      assert.equal(mid.t, 'spine');
      assert.ok(mid.layer, 'the bridge must draw in a layer above the scenes');
      await page.evaluate(() => window.__beatdeck.goTo(1)); // clicking on mid-change cancels and cleans up, then plays reversed
      await page.waitForFunction(() => !document.querySelector('.bd-bridge'), null, { timeout: 5000 });
      assert.deepEqual(errors, [], 'bridge must run without page errors');
      await page.goto(pathToFileURL(fadePath).href + '?still&p=3');
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      assert.equal(await page.evaluate(() => document.querySelectorAll('.bd-bridge').length), 0, '?still must never play a bridge');

      const phone = await bridgeBrowser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const pp = await phone.newPage();
      await pp.goto(pathToFileURL(fadePath).href);
      await pp.waitForFunction(() => document.body.dataset.ready === '1');
      const hint = await pp.evaluate(() => { const el = document.getElementById('rotate-hint'); return { shown: getComputedStyle(el).display !== 'none', text: el.textContent }; });
      assert.ok(hint.shown && /橫向/.test(hint.text), `portrait phone must show the rotate hint (${JSON.stringify(hint)})`);
      await pp.setViewportSize({ width: 844, height: 390 });
      // the runtime listens for the orientation change, which arrives on the next frame
      await pp.waitForFunction(() => getComputedStyle(document.getElementById('rotate-hint')).display === 'none', null, { timeout: 3000 })
        .catch(() => assert.fail('landscape must hide the hint'));
    } finally {
      await bridgeBrowser.close();
    }
    console.log('   v1.8 checks passed.');

    // 16) v1.9: protagonist, transition-repeat, frame-crossing
    console.log('16) Checking v1.9 protagonist, transition-repeat and frame-crossing...');
    const v19 = (name, { scenes = {}, choreo = '', beats = {}, bridges = '', spineProtagonist = '' }) => {
      const file = path.join(tmpDir, 'v19', name, 'deck.html');
      assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', file, '--ids', 'a,b,c,d,e,f', '--lang', 'zh-Hant']).status, 0);
      let src = fs.readFileSync(file, 'utf8');
      for (const [id, html] of Object.entries(scenes)) src = src.replace(new RegExp(`(<section class="scene" data-beat="${id}"[^>]*>)`), `$1${html}`);
      for (const [id, extra] of Object.entries(beats)) src = src.replace(`{ id: "${id}",`, `{ id: "${id}", ${extra}`);
      if (choreo) src = src.replace(/\/\/ "a": \(scene[\s\S]*?\/\/ \},/, choreo);
      if (bridges) src = src.replace('    bridges: {},', `    bridges: { ${bridges} },`);
      if (spineProtagonist) src = src.replace('protagonist: ""', () => `protagonist: ${JSON.stringify(spineProtagonist)}`);
      fs.writeFileSync(file, src, 'utf8');
      const out = JSON.parse(runNode('scripts/lint.mjs', [file, '--json']).stdout);
      assert.ok(Array.isArray(out.warnings), `lint must report on v19/${name} (${out.fatal || 'no warnings array'})`);
      return out.warnings;
    };
    const hero = '<div data-protagonist style="position:absolute;left:1500px;top:700px;width:160px;height:160px;border-radius:50%;background:#6f86b4"></div>';
    let w = v19('no-hero', {});
    assert.ok(!w.some((x) => x.type === 'protagonist'), 'a deck whose spine names no protagonist must not be asked for one');
    w = v19('named-unmarked', { spineProtagonist: '會重排一週的排課助手' });
    assert.ok(w.some((x) => x.type === 'protagonist' && /data-protagonist/.test(x.message)), 'a protagonist the spine names but nothing marks must be flagged');
    w = v19('named-none', { spineProtagonist: '無主角' });
    assert.ok(!w.some((x) => x.type === 'protagonist'), 'a spine that says the deck has no protagonist must not be asked to mark one');
    w = v19('named-dollar', { spineProtagonist: "the $& planner $1" });
    assert.ok(w.some((x) => x.type === 'protagonist' && /data-protagonist/.test(x.message)), 'a protagonist name containing $ must reach the deck intact and be flagged when unmarked');
    for (const none of ['', '  ', 'TODO', 'TBD', 'None.', 'n/a', '-', '—', '無', '待定', '無主角', '沒有主角。', null, undefined, 42]) {
      assert.equal(namesProtagonist({ protagonist: none }), false, `spine.protagonist ${JSON.stringify(none)} must count as no protagonist`);
    }
    for (const name of ['會重排一週的排課助手', 'the planner', 'Nana', 'TODO list app']) {
      assert.equal(namesProtagonist({ protagonist: name }), true, `spine.protagonist ${JSON.stringify(name)} must count as a name`);
    }
    w = v19('hidden-hero', { scenes: { a: hero.replace('left:1500px', 'left:1500px;display:none') } });
    assert.ok(w.some((x) => x.type === 'protagonist' && /never shows/.test(x.message)), 'a marked protagonist that never shows must be flagged');
    w = v19('late-hero', { scenes: { e: hero } });
    assert.ok(!w.some((x) => x.type === 'protagonist'), 'a protagonist that appears only where it has a part to play (beat 5) must pass');
    w = v19('good-hero', { scenes: { a: hero, b: hero, d: hero } });
    assert.ok(!w.some((x) => x.type === 'protagonist'), `a protagonist met early and often must pass (${JSON.stringify(w.filter((x) => x.type === 'protagonist'))})`);

    const sweep = 'sweep: ({ to, run }) => run(to, { clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"] }),';
    w = v19('repeat', { bridges: sweep, beats: { b: 'transition: "sweep",', c: 'transition: "sweep",', d: 'transition: "sweep",', e: 'transition: "sweep",', f: 'transition: "sweep",' } });
    assert.ok(w.some((x) => x.type === 'transition-repeat'), 'one bridge on every change must be flagged');
    w = v19('varied', { bridges: sweep + ' lift: ({ to, run }) => run(to, { clipPath: ["inset(100% 0 0 0)", "inset(0 0 0 0)"] }),', beats: { b: 'transition: "sweep",', d: 'transition: "lift",', f: 'transition: "sweep",' } });
    assert.ok(!w.some((x) => x.type === 'transition-repeat'), `a varied vocabulary must pass (${JSON.stringify(w.filter((x) => x.type === 'transition-repeat'))})`);

    const phone = (inner) => `<div class="phone" style="position:absolute;left:900px;top:200px;width:360px;height:640px;border:14px solid #222;border-radius:48px;overflow:hidden;background:#fff">${inner}</div>`;
    const card = '<div class="flyer" style="position:absolute;left:300px;top:400px;width:240px;height:120px;background:#c4524d"></div>';
    const fly = '"b": (scene, { tween }) => { tween(scene.querySelector(".flyer"), { transform: ["translateX(0px)", "translateX(820px)"] }, { ms: 4000, ease: "linear" }); },';
    w = v19('crossing', { scenes: { b: phone('') + card }, choreo: fly });
    assert.ok(w.some((x) => x.type === 'frame-crossing' && x.beat === 'beat 2'), `a card flying over a phone bezel must be flagged (${JSON.stringify(w.map((x) => x.type))})`);
    const inside = '<div class="flyer" style="position:absolute;left:-500px;top:200px;width:240px;height:120px;background:#c4524d"></div>';
    w = v19('clipped', { scenes: { b: phone(inside) }, choreo: fly.replace('820px', '560px') });
    assert.ok(!w.some((x) => x.type === 'frame-crossing'), `a card entering through the screen (clipped by it) must pass (${JSON.stringify(w.filter((x) => x.type === 'frame-crossing'))})`);
    console.log('   v1.9 checks passed.');

    // 17) v1.10: the story spine is confirmed, recorded in META.spine, and the beats follow it
    console.log('17) Checking v1.10 story spine (lint + script)...');
    const spineDeck = (name, spine, chapters) => {
      const file = path.join(tmpDir, 'v110', name, 'deck.html');
      assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', file, '--ids', 'a,b,c,d,e,f', '--lang', 'zh-Hant']).status, 0);
      let src = fs.readFileSync(file, 'utf8');
      if (spine) src = src.replace('spine: { promise: "", protagonist: "", shape: "", from: "", to: "", sections: [] }', `spine: ${JSON.stringify(spine)}`);
      ['a', 'b', 'c', 'd', 'e', 'f'].forEach((id, k) => {
        src = src.replace(new RegExp(`(\\{ id: "${id}", chapter: )"[^"]*"`), `$1${JSON.stringify(chapters[k] ?? '')}`);
      });
      fs.writeFileSync(file, src, 'utf8');
      return file;
    };
    const spineWarn = (file) => JSON.parse(runNode('scripts/lint.mjs', [file, '--json', '--motion=false']).stdout).warnings.filter((x) => x.type === 'spine');
    const goodSpine = {
      promise: '新生五分鐘排出不衝堂的課表，因為排課助手會幫他重排。', protagonist: '會重排一週的排課助手', shape: '情境 → 衝突 → 解決',
      from: '選課是我抽不到的樂透', to: '這學期試試看',
      sections: [
        { chapter: '01 · 週五晚上', claim: '選課週讓新生熬掉一整晚。', why: '從他們現在的處境開始' },
        { chapter: '02 · 衝堂', claim: '一門課額滿，整份課表就垮了。', why: 'but：計畫在一門課上斷掉' },
        { chapter: '03 · 重排', claim: '助手繞過額滿的課，保留其他安排。', why: 'so' },
      ],
    };
    const good = ['01 · 週五晚上', '01 · 週五晚上', '02 · 衝堂', '', '03 · 重排', '03 · 重排'];
    let sw = spineWarn(spineDeck('none', null, good));
    assert.ok(sw.length === 1 && /no META\.spine/.test(sw[0].message), `a 6-beat deck without a spine must be asked for one (${JSON.stringify(sw)})`);
    const goodFile = spineDeck('good', goodSpine, good);
    sw = spineWarn(goodFile);
    assert.deepEqual(sw, [], 'a complete spine that the beats follow must pass');
    const listy = JSON.parse(JSON.stringify(goodSpine));
    listy.sections[2].why = '另外';
    delete listy.to;
    sw = spineWarn(spineDeck('listy', listy, good));
    assert.ok(sw.length === 1 && /come next/.test(sw[0].message) && /no to/.test(sw[0].message), `an "and also" section and a missing "to" must be flagged (${JSON.stringify(sw)})`);
    sw = spineWarn(spineDeck('stray', goodSpine, ['01 · 週五晚上', '02 · 衝堂', '01 · 週五晚上', '04 · 功能', '03 · 重排', '03 · 重排']));
    assert.ok(sw.length === 1 && /returns to "01/.test(sw[0].message) && /"04 · 功能"/.test(sw[0].message), `beats that stray from or go back in the spine must be flagged (${JSON.stringify(sw)})`);
    sw = spineWarn(spineDeck('skipped', goodSpine, ['01 · 週五晚上', '01 · 週五晚上', '01 · 週五晚上', '03 · 重排', '03 · 重排', '03 · 重排']));
    assert.ok(sw.length === 1 && /no beat belongs to "02/.test(sw[0].message), `a spine section with no beats must be flagged (${JSON.stringify(sw)})`);
    const spineScript = runNode('scripts/script-export.mjs', [goodFile]);
    assert.equal(spineScript.status, 0, spineScript.stderr);
    assert.match(spineScript.stdout, /## Story Spine/);
    assert.match(spineScript.stdout, /\| 02 · 衝堂 \| but：計畫在一門課上斷掉 \| 一門課額滿，整份課表就垮了。 \| 2 \|/, 'the script must print each section with its beat count (a chapterless beat continues the section)');
    assert.ok(spineScript.stdout.indexOf('## Story Spine') < spineScript.stdout.indexOf('## Script'), 'the spine comes before the script');
    console.log('   v1.10 checks passed.');

    // 18) v1.12: designed beat changes, steady edges, the kit, real-speed recording
    console.log('18) Checking v1.12 edges, anchors, fades, relations, kit and realtime...');
    const v112 = (name, { edit = (x) => x, lint = true } = {}) => {
      const file = path.join(tmpDir, 'v112', name, 'deck.html');
      assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', file, '--ids', 'a,b,c,d,e,f', '--lang', 'zh-Hant']).status, 0);
      const src = edit(fs.readFileSync(file, 'utf8'));
      fs.writeFileSync(file, src, 'utf8');
      return lint ? { file, warnings: JSON.parse(runNode('scripts/lint.mjs', [file, '--json']).stdout).warnings } : { file };
    };
    const inScene = (src, id, html) => src.replace(new RegExp(`(<section class="scene" data-beat="${id}"[^>]*>)`), `$1${html}`);
    const big = (left, text) => `<h2 style="position:absolute;left:${left}px;top:300px;width:1100px;margin:0;font-size:120px;line-height:1.1;text-align:left">${text}</h2>`;
    let r = v112('drift', { edit: (x) => inScene(inScene(x, 'a', big(140, '先看問題')), 'b', big(164, '再看解法')) });
    assert.ok(r.warnings.some((x) => x.type === 'edge-drift' && /140px/.test(x.message) && /164px/.test(x.message)), `headlines at 140px and 164px must be flagged (${JSON.stringify(r.warnings.filter((x) => x.type === 'edge-drift'))})`);
    r = v112('same-edge', { edit: (x) => inScene(inScene(x, 'a', big(140, '先看問題')), 'b', big(140, '再看解法')) });
    assert.ok(!r.warnings.some((x) => x.type === 'edge-drift'), 'headlines on one margin must pass edge-drift');
    const dot = (left) => `<div data-protagonist style="position:absolute;left:${left}px;top:700px;width:160px;height:160px;border-radius:50%;background:#6f86b4"></div>`;
    r = v112('jump', { edit: (x) => inScene(inScene(inScene(x, 'a', dot(1500)), 'b', dot(1540)), 'c', dot(1540)) });
    assert.ok(r.warnings.some((x) => x.type === 'anchor-jump' && x.beat.startsWith('beat 2')), `a protagonist hopping 40px must be flagged (${JSON.stringify(r.warnings.map((x) => x.type))})`);
    assert.ok(!r.warnings.some((x) => x.type === 'anchor-jump' && x.beat.startsWith('beat 3')), 'a protagonist that holds still must pass');
    const allFade = (x) => ['b', 'c', 'd', 'e', 'f'].reduce((acc, id) => acc.replace(`{ id: "${id}",`, `{ id: "${id}", transition: "fade",`), x);
    r = v112('fades', { edit: allFade });
    assert.ok(r.warnings.some((x) => x.type === 'transition-fade') && r.warnings.some((x) => x.type === 'transition-monotone'), `an all-fade deck must get transition-fade and transition-monotone (${JSON.stringify(r.warnings.map((x) => x.type))})`);
    const chapters = (x, list) => ['a', 'b', 'c', 'd', 'e', 'f'].reduce((acc, id, k) => acc.replace(new RegExp(`(\\{ id: "${id}", chapter: )"[^"]*"`), `$1"${list[k]}"`), x);
    const kitDeck = (x) => chapters(x, ['01', '01', '01', '02', '02', '02'])
      .replace('    bridges: {},', '    bridges: { ink: { kit: "brush" }, deal: { kit: "card" }, open: { kit: "dive" } },')
      .replace('    relations: {},', '    relations: { ink: "new chapter", deal: "next page in the same chapter", open: "a closer look" },')
      .replace('{ id: "b",', '{ id: "b", transition: "deal",')
      .replace('{ id: "c",', '{ id: "c", transition: "open",')
      .replace('{ id: "d",', '{ id: "d", transition: "ink",')
      .replace('{ id: "e",', '{ id: "e", transition: "deal",')
      .replace('{ id: "f",', '{ id: "f", transition: "deal",')
      .replace(/(<section class="scene" data-beat="b"[^>]*>)/, '$1<div data-dive style="position:absolute;left:900px;top:500px;width:120px;height:80px;background:#c33"></div>');
    r = v112('kit', { edit: kitDeck });
    const kitTypes = r.warnings.map((x) => x.type).filter((t) => /^transition-/.test(t));
    assert.deepEqual(kitTypes, [], `a deck whose kit bridges carry declared relations must pass every transition check (${kitTypes.join(', ')})`);
    const kitFile = r.file;
    r = v112('wrong-relation', { edit: (x) => kitDeck(x).replace('{ id: "c", transition: "open",', '{ id: "c", transition: "ink",') });
    assert.ok(r.warnings.some((x) => x.type === 'transition-relation' && /beat 3/.test(x.message)), `a chapter change inside a chapter must be flagged (${JSON.stringify(r.warnings.map((x) => x.type))})`);
    const kitBrowser = await launchBrowser();
    try {
      const page = await (await kitBrowser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(pathToFileURL(kitFile).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      assert.deepEqual((await page.evaluate(() => window.__beatdeck.bridges)).sort(), ['deal', 'ink', 'open']);
      assert.equal(await page.evaluate(() => window.__beatdeck.relations.ink), 'new chapter');
      for (const i of [1, 2, 3, 2, 1]) {
        await page.evaluate((n) => window.__beatdeck.goTo(n), i);
        await page.waitForTimeout(250);
        assert.ok(await page.evaluate(() => Boolean(document.querySelector('#stage > .bd-bridge'))) || i === 2, `kit bridge into beat ${i + 1} must draw in a bridge layer`);
        await page.waitForFunction(() => !document.querySelector('.bd-bridge'), null, { timeout: 5000 });
        assert.equal(await page.evaluate(() => window.__beatdeck.current()), i);
      }
      assert.deepEqual(errors, [], 'kit bridges must run without page errors, forward and back');
      assert.deepEqual(await page.evaluate(() => window.__beatdeck.kits), { ink: 'brush', deal: 'card', open: 'dive' });
    } finally {
      await kitBrowser.close();
    }
    const rtDir = path.join(tmpDir, 'v112', 'realtime');
    const rt = runNode('scripts/realtime.mjs', [kitFile, '--beats', '2-3', '--back', '--hold', '900', '--out', rtDir]);
    assert.equal(rt.status, 0, rt.stderr);
    assert.match(rt.stdout, /REALTIME: 4 change\(s\) recorded/);
    const rtReport = JSON.parse(fs.readFileSync(path.join(rtDir, 'realtime.json'), 'utf8'));
    assert.ok(rtReport.length === 4 && rtReport.every((x) => fs.existsSync(x.sheet) && x.frames.length >= 8 && x.changeMs > 0), 'realtime must write one sheet with frames per change, forward and back');
    assert.deepEqual(rtReport.map((x) => `${x.from}-${x.to}`), ['1-2', '2-3', '3-2', '2-1']);
    const longTalk = v112('target', { lint: false, edit: (x) => x.replace('speechRate: 3.6,', 'speechRate: 3.6, targetMinutes: 20,') });
    const lenScript = runNode('scripts/script-export.mjs', [longTalk.file]);
    assert.equal(lenScript.status, 0, lenScript.stderr);
    assert.match(lenScript.stderr, /WARN \(length\).*20 min slot/, 'a 20-minute slot filled with a few seconds of talk must be flagged');
    console.log('   v1.12 checks passed.');

    // 19) Cast runtime (v2.0): shipped copy, deterministic folding, persistent cast, edge cases, scaffold, review tools
    console.log('19) Checking the v2.0 cast runtime...');
    assert.equal(
      fs.readFileSync(path.join(path.dirname(CAST_DECK), 'beatdeck-stage.js'), 'utf8'),
      fs.readFileSync(RUNTIME, 'utf8'),
      'examples/cast-intro/beatdeck-stage.js must be an exact copy of runtime/beatdeck-stage.js'
    );

    const browser = await launchBrowser();
    try {
      const snapshot = (page) =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll('.cast')).map((el) => [
            el.dataset.cast || el.dataset.member,
            ['--bd-x', '--bd-y', '--bd-s', '--bd-o'].map((v) => el.style.getPropertyValue(v)).join(','),
            el.style.width,
            el.className,
          ].join('|'))
        );
      const stillPage = async (p) => {
        const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
        await page.goto(`${pathToFileURL(CAST_DECK).href}?still&p=${p}`);
        await page.waitForFunction(() => document.body.dataset.ready === '1');
        return page;
      };

      // 19a) Any route to a beat yields the same actor state (fold from beat 1).
      const direct = await stillPage(10);
      const directState = await snapshot(direct);
      await direct.evaluate(() => { window.__beatdeck.goTo(21); window.__beatdeck.goTo(15); window.__beatdeck.goTo(9); });
      assert.deepEqual(await snapshot(direct), directState, 'beat 10 state must not depend on navigation path');
      await direct.close();

      // 19b) Live mode: the same DOM nodes carry over and change between beats 7 -> 8 (43 -> 37 sign-ups).
      const live = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      await live.goto(`${pathToFileURL(CAST_DECK).href}?bare&p=7`);
      await live.waitForFunction(() => document.body.dataset.ready === '1');
      await live.waitForTimeout(700);
      await live.evaluate(() => {
        window.__t = {
          dot: document.querySelector('[data-member="people.40"]'),
          stat: document.querySelector('#bd-text [data-k="stat"]'),
        };
      });
      const rolled = await watchCount(live, '#bd-text [data-k="stat"] [data-count]', 7);
      assert.ok(rolled[0] === 43 && rolled.at(-1) === 37 && rolled.length > 2 && rolled.every((v) => v >= 37 && v <= 43), `the number must roll on from 43 to 37, not restart from 0 (saw ${rolled})`);
      const carried = await live.evaluate(() => ({
        sameDot: window.__t.dot === document.querySelector('[data-member="people.40"]'),
        dotGray: window.__t.dot.classList.contains('gray'),
        dotVisible: getComputedStyle(window.__t.dot).opacity,
        sameStat: window.__t.stat === document.querySelector('#bd-text [data-k="stat"]'),
        statText: document.querySelector('#bd-text [data-k="stat"] [data-count]').textContent,
      }));
      assert.ok(carried.sameDot, 'group member must be the same element across beats');
      assert.ok(carried.dotGray, 'people.40 must turn gray on beat 8');
      assert.equal(carried.dotVisible, '1', 'people.40 must stay on stage');
      assert.ok(carried.sameStat, 'keyed text must persist as the same element');
      assert.equal(carried.statText, '37', 'counter must roll to 37');
      await live.close();

      // 19c) Counters must finish rolling under the recorder's clock (virtual clock + CDP playback rate).
      const recCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      await recCtx.addInitScript(recorderClock, 3);
      const rec = await recCtx.newPage();
      const recCdp = await recCtx.newCDPSession(rec);
      await recCdp.send('Animation.enable');
      await recCdp.send('Animation.setPlaybackRate', { playbackRate: 1 / 3 });
      await rec.goto(`${pathToFileURL(CAST_DECK).href}?video&p=7`);
      await rec.waitForFunction(() => document.body.dataset.ready === '1');
      await rec.evaluate(() => window.__beatdeck.goTo(7));
      const recCount = () => rec.evaluate(() => document.querySelector('#bd-text [data-count]').textContent);
      assert.equal(await recCount(), '43', 'the roll to 37 starts from what was on the page');
      await rec.waitForTimeout(4000); // ~1.3s of deck time at slow=3
      assert.equal(await recCount(), '37', 'a number must reach its value under the recorder clock');
      await recCtx.close();

      // 19d) Engine edge cases on a small fixture deck.
      fs.copyFileSync(RUNTIME, path.join(tmpDir, 'beatdeck-stage.js'));
      const edgeDeck = path.join(tmpDir, 'edge.html');
      fs.writeFileSync(edgeDeck, `<!doctype html><html><head><meta charset="utf-8"><title>Edge</title>
<style>.box{width:100px;height:100px;background:#000}.mine{outline:1px solid red}</style></head><body>
<div id="viewport"><div id="stage"><div id="world">
<div data-cast="a" class="box mine" data-x="300" data-y="300"></div><div data-group="g"><div class="box"></div><div class="box"></div></div>
</div></div></div>
<script src="beatdeck-stage.js"></script>
<script>
const N = (n) => ({ k: 'n', at: 'left:100px;top:100px', html: '<div>' + Beatdeck.count(n, { from: 0 }) + '</div>' });
Beatdeck.stage({ beats: [
  { say: '0', cast: { a: { x: 500, w: 300 } }, groups: { g: () => ({ x: 900 }) }, text: [N(1000)] },
  { say: '1', cast: { a: { x: 600, cls: 'mine big' } }, keep: ['g'], text: [N(1000)] },
  { say: '2', cast: { a: { x: 700, w: undefined } }, keep: ['g'], groups: { g: (i) => (i === 0 ? null : { x: 950 }) },
    text: [{ k: 'dup', at: 'left:0;top:0', html: 'A' }, { k: 'dup', at: 'left:0;top:0', html: 'B' }] },
  { say: '3', cut: true, cast: { a: { x: 800, w: null } } },
  { say: '4', cast: { a: { x: 900 } } },
] });
</script></body></html>`, 'utf8');
      const edge = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const edgeErrors = [];
      edge.on('console', (m) => { if (m.type() === 'error') edgeErrors.push(m.text()); });
      await edge.goto(`${pathToFileURL(edgeDeck).href}?bare`);
      await edge.waitForFunction(() => document.body.dataset.ready === '1');
      // Interrupt a counter roll with a beat whose text is identical: it must still land on 1,000.
      const interrupted = await edge.evaluate(() => new Promise((done) => {
        const shown = () => document.querySelector('[data-k="n"] [data-count]').textContent;
        window.__beatdeck.goTo(4);
        window.__beatdeck.goTo(0);
        setTimeout(() => { const was = shown(); window.__beatdeck.goTo(1); setTimeout(() => done([was, shown()]), 900); }, 100);
      }));
      assert.ok(Number(interrupted[0]) < 1000 && interrupted[1] === '1,000', `an interrupted roll must settle on its target (saw ${interrupted.join(' then ')})`);
      const afterKeep = await edge.evaluate(() => {
        window.__beatdeck.goTo(2);
        const a = document.querySelector('[data-cast="a"]');
        return {
          width: a.style.width,
          ownClassKept: a.classList.contains('mine'),
          g0: document.querySelector('[data-member="g.0"]').style.getPropertyValue('--bd-o'),
          g1: document.querySelector('[data-member="g.1"]').style.getPropertyValue('--bd-o'),
          dupNodes: document.querySelectorAll('#bd-text [data-k="dup"]').length,
          dupText: document.querySelector('#bd-text [data-k="dup"]').textContent,
        };
      });
      assert.equal(afterKeep.width, '300px', 'w: undefined must carry the previous width over');
      assert.ok(afterKeep.ownClassKept, "the engine must not remove the author's own class");
      assert.equal(afterKeep.g0, '0', 'a group member returned as null must exit even when the group is kept');
      assert.equal(afterKeep.g1, '1', 'a kept group member must stay visible');
      assert.equal(afterKeep.dupNodes, 1, 'a duplicate text key must not leave an extra node');
      assert.equal(afterKeep.dupText, 'A', 'the first entry wins for a duplicate text key');
      assert.ok(edgeErrors.some((t) => /duplicate text key "dup"/.test(t)), 'duplicate keys must be reported');
      // Click through a chapter cut quickly: the veil must not stay up.
      await edge.evaluate(() => { window.__beatdeck.goTo(3); });
      await edge.waitForTimeout(50);
      await edge.evaluate(() => { window.__beatdeck.goTo(4); });
      await edge.waitForTimeout(800);
      const veilAfter = await edge.evaluate(() => ({
        on: document.getElementById('bd-veil').classList.contains('on'),
        opacity: getComputedStyle(document.getElementById('bd-veil')).opacity,
        width: document.querySelector('[data-cast="a"]').style.width,
      }));
      assert.equal(veilAfter.on, false, 'the cut veil must clear when the next beat interrupts it');
      assert.equal(veilAfter.opacity, '0', 'the cut veil must be transparent after an interrupted cut');
      assert.equal(veilAfter.width, '', 'w: null must return the actor to its CSS size');
      await edge.close();

      // 19e) The runtime must reach ready in an opaque-origin document (data: URL), where history.replaceState throws.
      const inlined = fs.readFileSync(edgeDeck, 'utf8').replace(
        '<script src="beatdeck-stage.js"></script>',
        () => `<script>${fs.readFileSync(RUNTIME, 'utf8')}</script>`
      );
      const dataPage = await browser.newPage();
      await dataPage.goto(`data:text/html;base64,${Buffer.from(inlined).toString('base64')}`);
      await dataPage.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 5000 });
      await dataPage.close();

      // 19f) data-stay actors, carried-over vars, and number-only text changes.
      const stayDeck = path.join(tmpDir, 'stay.html');
      fs.writeFileSync(stayDeck, `<!doctype html><html><head><meta charset="utf-8"><title>Stay</title>
<style>.box{width:80px;height:80px;background:#000}</style></head><body>
<div id="viewport"><div id="stage"><div id="world">
<div data-cast="hero" class="box" data-stay></div><div data-cast="prop" class="box"></div>
<div data-group="kit" data-stay><div class="box"></div><div class="box"></div></div>
</div></div></div>
<script src="beatdeck-stage.js"></script>
<script>
const N = (n, label) => ({ k: 'n', at: 'left:100px;top:100px', html: '<div><b>' + label + '</b>' + Beatdeck.count(n) + '</div>' });
Beatdeck.stage({ beats: [
  { say: '0', cast: { hero: { x: 400, vars: { '--beam': '100px', '--bd-o': '0.2' } }, prop: { x: 600 } }, groups: { kit: () => ({ x: 800 }) }, text: [N(10, 'A')] },
  { say: '1', text: [N(20, 'A')] },
  { say: '2', cast: { hero: { x: 500, vars: { '--beam': null } } }, groups: { kit: (i) => (i === 0 ? null : undefined) }, text: [N(20, 'B')] },
] });
</script></body></html>`, 'utf8');
      const stay = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const stayErrors = [];
      stay.on('console', (m) => { if (m.type() === 'error') stayErrors.push(m.text()); });
      await stay.goto(`${pathToFileURL(stayDeck).href}?bare`);
      await stay.waitForFunction(() => document.body.dataset.ready === '1');
      const between = await watchCount(stay, '#bd-text [data-k="n"] [data-count]', 1);
      const mid = await stay.evaluate(() => {
        const el = document.querySelector('#bd-text [data-k="n"]');
        const o = (sel) => document.querySelector(sel).style.getPropertyValue('--bd-o');
        return {
          cls: el.className,
          heroO: o('[data-cast="hero"]'),
          heroBeam: document.querySelector('[data-cast="hero"]').style.getPropertyValue('--beam'),
          propO: o('[data-cast="prop"]'),
          kitO: o('[data-member="kit.1"]'),
        };
      });
      assert.ok(/bd-stay/.test(mid.cls) && !/bd-swap/.test(mid.cls), `number-only change must not swap/fade the block (class: ${mid.cls})`);
      assert.ok(between[0] === 10 && between.at(-1) === 20 && between.some((v) => v > 10 && v < 20), `the number must roll on from 10 to 20 (saw ${between})`);
      assert.equal(mid.heroO, '1', 'a data-stay actor must hold its state when a beat does not mention it (and vars must not override --bd-o)');
      assert.ok(stayErrors.some((t) => /vars cannot set the engine's own "--bd-o"/.test(t)), 'reserved vars must be reported');
      assert.equal(mid.heroBeam, '100px', 'vars must carry over to the next beat');
      assert.equal(mid.propO, '0', 'an actor without data-stay must exit when not mentioned');
      assert.equal(mid.kitO, '1', 'members of a data-stay group must hold their state');
      const end = await stay.evaluate(() => {
        window.__beatdeck.goTo(2);
        return {
          beam: document.querySelector('[data-cast="hero"]').style.getPropertyValue('--beam'),
          kit0: document.querySelector('[data-member="kit.0"]').style.getPropertyValue('--bd-o'),
          kit1: document.querySelector('[data-member="kit.1"]').style.getPropertyValue('--bd-o'),
          swapped: document.querySelector('#bd-text [data-k="n"]').className,
        };
      });
      assert.equal(end.beam, '', 'vars: { --beam: null } must remove the property');
      assert.equal(end.kit0, '0', 'returning null must make a data-stay member exit');
      assert.equal(end.kit1, '1', 'returning undefined must leave a data-stay member as it was');
      assert.ok(/bd-swap/.test(end.swapped), 'a text change beyond numbers must swap the block');
      await stay.close();
    } finally {
      await browser.close();
    }

    // 19g) Unknown actor names are authoring bugs that lint.mjs must catch.
    fs.copyFileSync(RUNTIME, path.join(tmpDir, 'beatdeck-stage.js'));
    const unknownDeck = path.join(tmpDir, 'unknown-actor.html');
    fs.writeFileSync(
      unknownDeck,
      `<!doctype html><html><head><meta charset="utf-8"><title>Unknown actor</title></head><body>
<div id="viewport"><div id="stage"><div id="world"><div data-cast="hero" style="width:40px;height:40px;background:#000"></div></div></div></div>
<script src="beatdeck-stage.js"></script>
<script>Beatdeck.stage({ beats: [{ say: 'One.', cast: { hero: { x: 900 } } }, { say: 'Two.', cast: { heroo: { x: 1000 } } }] });</script>
</body></html>`,
      'utf8'
    );
    const unknownLint = runNode('scripts/lint.mjs', [unknownDeck]);
    assert.notEqual(unknownLint.status, 0, 'lint.mjs must fail on an unknown actor name');
    assert.match(unknownLint.stderr, /unknown actor "heroo"/);

    // 19h) new-deck scaffolds a cast deck by default that lint accepts (errors only), with the runtime beside it.
    const castNew = path.join(tmpDir, 'cast-new', 'deck.html');
    const castScaffold = runNode('scripts/new-deck.mjs', [castNew, '--title', 'Cast $& test', '--lang', 'zh-Hant', '--beats', '3']);
    assert.equal(castScaffold.status, 0, castScaffold.stderr);
    assert.match(castScaffold.stdout, /cast runtime/);
    const castHtml = fs.readFileSync(castNew, 'utf8');
    assert.ok(castHtml.includes('<title>Cast $&amp; test</title>') && castHtml.includes('title: "Cast $& test"'), 'the title must be inserted literally');
    const tricky = path.join(tmpDir, 'cast-tricky', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', [tricky, '--title', 'A {{LANG}} b', '--lang', 'zh-Hant', '--beats', '1']).status, 0);
    assert.ok(fs.readFileSync(tricky, 'utf8').includes('<title>A {{LANG}} b</title>'), 'placeholders inside the title must not be expanded');
    assert.equal(
      fs.readFileSync(path.join(path.dirname(castNew), 'beatdeck-stage.js'), 'utf8'),
      fs.readFileSync(RUNTIME, 'utf8'),
      'new-deck must copy the cast runtime next to the deck'
    );
    // Beat 1 is a cover with the title on stage and no chapter; the others ask for the point of the page.
    assert.match(castHtml, /text: cover\(\["Cast \$&amp; test"\]/);
    assert.equal((castHtml.match(/chapter: "/g) || []).length, 2, 'every beat but the cover belongs to a chapter');
    const castNewLint = runNode('scripts/lint.mjs', [castNew]);
    assert.equal(castNewLint.status, 0, castNewLint.stdout + castNewLint.stderr);

    // 19i) The cast example passes --strict lint, and the review tools run on a cast deck.
    const castStrict = runNode('scripts/lint.mjs', [CAST_DECK, '--strict']);
    assert.equal(castStrict.status, 0, `cast example must pass --strict:\n${castStrict.stderr}`);
    // 16 -> 17 used to leave a near-empty frame; 20 -> 21 is a chapter cut whose paper veil is intended
    // and whose old captions used to ghost back after the veil lifted.
    const castRt = runNode('scripts/realtime.mjs', [CAST_DECK, '--beats', '8,16-17,20-21', '--out', path.join(tmpDir, 'cast-rt')]);
    assert.equal(castRt.status, 0, castRt.stderr);
    const castRtReport = JSON.parse(fs.readFileSync(path.join(tmpDir, 'cast-rt', 'realtime.json'), 'utf8'));
    const castEmpty = castRtReport.filter((c) => c.issues.some((i) => i.type === 'empty-frame'));
    assert.equal(castEmpty.length, 0, `cast example changes must not leave empty frames: ${castEmpty.map((c) => c.change).join(', ')}`);
    // After a cut, nothing from the previous chapter may come back once the veil has lifted.
    const cutBrowser = await launchBrowser();
    try {
      const cutPage = await cutBrowser.newPage({ viewport: { width: 1920, height: 1080 } });
      await cutPage.goto(`${pathToFileURL(CAST_DECK).href}?bare&p=20`);
      await cutPage.waitForFunction(() => document.body.dataset.ready === '1');
      await cutPage.waitForTimeout(2500);
      await cutPage.evaluate(() => window.__beatdeck.goTo(20));
      await cutPage.waitForTimeout(450);
      const ghost = await cutPage.evaluate(() => document.querySelectorAll('#bd-text-out > *').length);
      assert.equal(ghost, 0, 'no exiting captions may remain after a cut veil lifts');
      await cutPage.close();
    } finally {
      await cutBrowser.close();
    }
    // upgrade-runtime refuses cast decks with a clean message instead of a stack trace.
    const castUpgrade = runNode('scripts/upgrade-runtime.mjs', [CAST_DECK]);
    assert.notEqual(castUpgrade.status, 0);
    assert.match(castUpgrade.stderr, /cast runtime/);
    assert.doesNotMatch(castUpgrade.stderr, /at .*upgrade-runtime\.mjs/);
    console.log('   v2.0 cast runtime checks passed.');

    // 20) The page makes the point: claims on stage, comparisons, no composition that runs on.
    console.log('20) Checking claims, repeated compositions and whole-headline reading...');
    fs.mkdirSync(path.join(tmpDir, 'claims'), { recursive: true });
    fs.copyFileSync(RUNTIME, path.join(tmpDir, 'claims', 'beatdeck-stage.js'));
    const claimDeck = (name, beats, room = '') => {
      const file = path.join(tmpDir, 'claims', `${name}.html`);
      fs.writeFileSync(file, `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>${name}</title>
<style>.box{width:600px;height:600px;background:#264}.num{font-size:260px;line-height:1}.lab{font-size:54px}.head{font-size:84px;line-height:1.2}.sign{font-size:60px;transform:scale(.4)}</style></head><body>
<div id="viewport"><div id="stage"><div id="world">${room}<div data-cast="a" class="box"><div class="sign">想丟的教科書都可以放上來</div></div></div></div></div>
<script src="beatdeck-stage.js"></script>
<script>
const at = (x) => \`left:\${x}px;top:200px;width:820px\`;
const num = (n, label, x = 140) => ({ k: 'n', at: at(x), html: \`<div class="lab">第二週</div><div class="num">\${n}<span style="font-size:100px">本</span></div><div class="lab">\${label}</div>\` });
const head = (a, b, x = 140) => ({ k: 'h', at: at(x), html: \`<div class="head" data-expected-lines="2">\${Beatdeck.lines([a, b])}</div>\` });
Beatdeck.stage({ meta: { title: 'T', lang: 'zh-Hant' }, beats: [${beats}] });
</script></body></html>`, 'utf8');
      return JSON.parse(runNode('scripts/lint.mjs', [file, '--json', '--motion=false']).stdout).warnings;
    };
    const L = "{ say: 'x', cast: { a: { x: 1400, y: 560 } }, text: [", R = "{ say: 'x', cast: { a: { x: 440, y: 560 } }, text: [";
    const cover = `${R}head('校園二手', '教科書交換', 960)] }`;
    // Five pages of a number over a label, all framed alike. The small print on the prop does not count as a claim.
    let cw = claimDeck('numbers', [cover, ...[9, 28, 74, 52, 22].map((n) => `${L}num(${n}, '上架')] }`)].join(','));
    assert.ok(cw.some((x) => x.type === 'no-claim' && /5 of 6 pages/.test(x.message) && /beats 2, 3, 4, 5, 6/.test(x.message)), `number-only pages must be flagged (${JSON.stringify(cw)})`);
    assert.ok(cw.some((x) => x.type === 'layout-repeat' && /beats 2–6 hold one composition for 5 pages/.test(x.message)), `one framing for five pages must be flagged (${JSON.stringify(cw)})`);
    // The same facts as sentences, with the framing changing after two pages. A long headline is fine.
    const claims = [cover,
      `${L}head('在系學會群組發了書單照片之後，', '上架的書才多起來')] }`, `${L}head('五週上架的七十四本書裡，', '有五十二本被同學拿走')] }`,
      `${R}head('沒被拿走的書，', '多半是用不到的舊版', 960)] }`, `${R}head('所以下學期上架時，', '我們會先標註版次', 960)] }`].join(',');
    // In a room whose lit wall and floor fill every page, only what stands in it counts as the composition.
    const room = '<div style="position:absolute;left:0;top:0;width:1920px;height:900px;background:linear-gradient(100deg,#eef3ea,#c4d3c8)"></div><div style="position:absolute;left:0;top:900px;width:1920px;height:180px;background:linear-gradient(#8a9c90,#6d7f74)"></div>';
    for (const [name, scenery] of [['claims', ''], ['claims-room', room]]) {
      cw = claimDeck(name, claims, scenery);
      assert.deepEqual(cw.filter((x) => ['no-claim', 'layout-repeat', 'line-wrap'].includes(x.type)), [], `${name}: pages that say their point, in changing framings, must pass`);
    }
    cw = claimDeck('numbers-room', [cover, ...[9, 28, 74, 52, 22].map((n) => `${L}num(${n}, '上架')] }`)].join(','), room);
    assert.ok(cw.some((x) => x.type === 'layout-repeat' && /beats 2–6/.test(x.message)), `one framing for five pages must be flagged in a room too (${JSON.stringify(cw)})`);
    // A headline set as masked lines is read whole, not only its first line.
    cw = claimDeck('slogans', [cover, ...['一次點擊。|一個變化。', '一份檔案。|五種輸出。', '一個舞台。|一組演員。', '少一點字。|多一點戲。'].map((t, i) => `${i % 2 ? L : R}head('${t.split('|')[0]}', '${t.split('|')[1]}', ${i % 2 ? 140 : 960})] }`)].join(','));
    assert.ok(cw.some((x) => x.type === 'slogan-cadence' && /4 of 5/.test(x.message)), `two-line slogans on the cast runtime must be flagged (${JSON.stringify(cw)})`);
    // A title names what the page holds. Sentences, verdicts and colon pairs are flagged; the same facts under headings pass.
    const named = (t, says, x) => `{ say: 'x', cast: { a: { x: ${x === 140 ? 1400 : 440}, y: 560 } }, text: [{ k: 't', at: at(${x}), html: '<div class="head" data-title style="font-size:60px">${t}</div>${says ? `<div style="font-size:40px">${says}</div>` : ''}' }] }`;
    const verdicts = ['週末人多一倍，座位卻一樣多', '缺席的人少了一半', '三個原因讓公車越來越慢', '滿意度大揭密：數字會說話'];
    const headings = ['平日與週末的到館人數（2025 年）', '線上報名前後的缺席率', '公車平均車速與停等時間', '住戶滿意度，2025 年'];
    cw = claimDeck('verdicts', [cover, ...verdicts.map((t, i) => named(t, '', i % 2 ? 960 : 140))].join(','));
    assert.ok(cw.some((x) => x.type === 'sentence-title' && /4 of 5 titles/.test(x.message)), `titles written as verdicts must be flagged (${JSON.stringify(cw)})`);
    assert.ok(!cw.some((x) => x.type === 'no-claim'), 'a verdict in the title is badly placed, not missing');
    cw = claimDeck('headings', [cover, ...headings.map((t, i) => named(t, `${verdicts[i]}，這是這一頁要說的`, i % 2 ? 960 : 140))].join(','));
    assert.deepEqual(cw.filter((x) => ['sentence-title', 'no-claim', 'label-headline'].includes(x.type)), [], 'headings with the finding on the page must pass');
    cw = claimDeck('headings-only', [cover, ...headings.map((t, i) => named(t, '', i % 2 ? 960 : 140))].join(','));
    assert.ok(cw.some((x) => x.type === 'no-claim' && /4 of 5 pages/.test(x.message)), `a heading alone does not say what the page shows (${JSON.stringify(cw)})`);
    // The recorder allows the runtime's own move time, and still flags a page that keeps assembling after it.
    claimDeck('late', [cover, `${L}head('第一句先到，', '方塊跟著到')] }`, "{ say: 'x', cast: { a: { x: 440, y: 560, d: 1800 } }, text: [head('第二句先到，', '方塊兩秒後才動', 960)] }"].join(','));
    const lateRun = runNode('scripts/realtime.mjs', [path.join(tmpDir, 'claims', 'late.html'), '--out', path.join(tmpDir, 'claims', 'late-rt')]);
    assert.equal(lateRun.status, 0, lateRun.stderr);
    const late = JSON.parse(fs.readFileSync(path.join(tmpDir, 'claims', 'late-rt', 'realtime.json'), 'utf8')).map((c) => c.issues.map((i) => i.type));
    assert.deepEqual(late, [[], ['late-settle']], `only the late actor must be flagged (${JSON.stringify(late)})`);
    console.log('   Claim and composition checks passed.');

    // 21) Deep decks and reports: scaffold, room for text, sources, chart kit, jump links, speaker window.
    console.log('21) Checking deep decks: formats, chart kit, links and the speaker window...');
    const deepDir = path.join(tmpDir, 'deep');
    const lintOf = (file) => JSON.parse(runNode('scripts/lint.mjs', [file, '--json', '--motion=false']).stdout);
    for (const format of ['deep', 'read']) {
      const file = path.join(deepDir, format, 'deck.html');
      const made = runNode('scripts/new-deck.mjs', [file, '--format', format, '--title', 'A <b> & `${c}`', '--ids', 'cover,contents,first,second']);
      assert.equal(made.status, 0, made.stderr);
      assert.ok(['beatdeck-stage.js', 'beatdeck-figures.js'].every((f) => fs.existsSync(path.join(deepDir, format, f))), 'both runtime files must sit next to the deck');
      const fresh = lintOf(file);
      assert.equal(fresh.errors.length, 0, `a fresh ${format} deck must lint without errors: ${JSON.stringify(fresh.errors)}`);
    }
    const back = path.join(deepDir, 'back', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', [back, '--format', 'deep', '--title', 'T', '--ids', 'cover,first,a-early,close,table']).status, 0);
    assert.deepEqual([...fs.readFileSync(back, 'utf8').matchAll(/^beats\.push\(\{ id: "([^"]+)".*$/gm)].slice(1).map((m) => [m[1], /appendix: true/.test(m[0])]), [['first', false], ['a-early', true], ['close', false], ['table', true]], 'what follows the close, or is called a-…, is an appendix page');
    assert.equal(lintOf(back).errors.length, 0);
    assert.notEqual(runNode('scripts/new-deck.mjs', [path.join(deepDir, 'x.html'), '--format', 'read', '--engine', 'scenes']).status, 0, 'reports run on the cast engine only');
    assert.notEqual(runNode('scripts/new-deck.mjs', [path.join(deepDir, 'y.html'), '--format', 'slides']).status, 0, 'an unknown format must be refused');

    for (const example of [EVIDENCE_DECK, REPORT_DECK]) {
      const name = path.basename(path.dirname(example));
      for (const f of ['beatdeck-stage.js', 'beatdeck-figures.js']) assert.equal(fs.readFileSync(path.join(path.dirname(example), f), 'utf8'), fs.readFileSync(path.join(ROOT, 'runtime', f), 'utf8'), `examples/${name}/${f} must match runtime/`);
      const strict = runNode('scripts/lint.mjs', [example, '--strict', '--motion=false']);
      assert.equal(strict.status, 0, `the ${name} example must pass --strict:\n${strict.stderr}`);
    }
    // A report that recommends something: its usual pages start with what belongs on them, and the section names stand on every page.
    const report = path.join(deepDir, 'report', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', [report, '--format', 'deep', '--title', 'T', '--ids', 'cover,recommendation,demand,compare,calculation,cases,risks,close,a-accounts']).status, 0);
    const outlines = [...fs.readFileSync(report, 'utf8').matchAll(/^ {2}title: '(TODO: [^']+)'/gm)].map((m) => m[1]);
    assert.equal(new Set(outlines).size, 6, `recommendation, compare, calculation, cases and risks each have an outline of their own (${JSON.stringify(outlines)})`);
    assert.equal(lintOf(report).errors.length, 0);
    let filled = 0;
    fs.writeFileSync(report, fs.readFileSync(report, 'utf8').replace("const SECTIONS = '';", 'const SECTIONS = at(100, 1018, 1400);').replace('sections: []', "sections: [{ chapter: 'Answer', claim: 'a' }, { chapter: 'Reasons', claim: 'b' }, { chapter: 'Not written yet', claim: 'c' }]")
      .replace(/chapter: "TODO chapter"/g, () => `chapter: "${(filled += 1) === 1 ? 'Answer' : 'Reasons'}"`), 'utf8');

    for (const [title, sentence] of [['先進製程的時程', false], ['請假天數和人數', false], ['別墅的成交價', false], ['把手的尺寸', false], ['先看市場有多大', true], ['請大家投票', true], ['別再等了', true], ['把錢花在客人身上', true], ['讓客人留下來', true]]) {
      assert.equal(isSentenceTitle(title), sentence, `「${title}」 ${sentence ? 'opens like an order' : 'only begins like one'}`);
    }

    for (const f of ['beatdeck-stage.js', 'beatdeck-figures.js']) fs.copyFileSync(path.join(ROOT, 'runtime', f), path.join(deepDir, f));
    const deepDeck = (name, format, beats, allow = "'layout-repeat'") => {
      const file = path.join(deepDir, `${name}.html`);
      fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${name}</title><style>.head{font-size:60px;line-height:1.2}.body{font-size:30px;line-height:1.5}</style></head><body>
<div id="viewport"><div id="stage"><div id="world"></div></div></div>
<script src="beatdeck-stage.js"></script><script src="beatdeck-figures.js"></script><script>
const head = (t) => ({ k: 'h', at: 'left:110px;top:70px;width:1700px', html: \`<div class="head">\${t}</div>\` });
const body = (t, top = 300) => ({ k: 'b' + top, at: \`left:110px;top:\${top}px;width:1500px\`, html: \`<div class="body">\${t}</div>\` });
const p = Beatdeck.plot({ w: 900, h: 500, x: { domain: [2000, 2020] }, y: { domain: [0, 40], unit: '%' }, pad: { r: 200 } });
Beatdeck.stage({ meta: { title: 'T', lang: 'en', format: '${format}', lintAllow: [${allow}] }, beats: [${beats}] });
</script></body></html>`, 'utf8');
      return file;
    };
    const words = (n) => Array.from({ length: n }, (_, i) => ['rain', 'fell', 'on', 'most', 'of', 'the', 'hills'][i % 7]).join(' ');
    const typesOf = (file) => lintOf(file).warnings.map((w) => w.type);
    const wordy = `{ id: 'a', say: 'x', text: [head('A page that explains itself to a reader'), body('${words(170)}')] }`;
    assert.ok(typesOf(deepDeck('w-talk', 'talk', wordy)).includes('text-density'), '170 words are too many for a talk');
    assert.ok(typesOf(deepDeck('w-deep', 'deep', wordy)).includes('text-density'), '170 words are too many to present');
    assert.ok(!typesOf(deepDeck('w-read', 'read', wordy)).includes('text-density'), '170 words are fine in a report people read');
    const growing = (n) => Array.from({ length: n }, (_, i) => `{ id: 'p${i}', say: 'x', text: [head('The line has reached the year ${2002 + i}'), { k: 'fig', at: 'left:110px;top:260px', html: p.svg(p.axes(), p.line([[2000, 5], [${2002 + i}, ${8 + i * 2}]])) }] }`).join(',');
    assert.ok(typesOf(deepDeck('g-talk', 'talk', growing(6), '')).includes('layout-repeat'), 'six pages in one framing are too many for a short talk');
    assert.ok(!typesOf(deepDeck('g-deep', 'deep', growing(6), '')).includes('layout-repeat'), 'a deep deck may let one chart grow over six pages');
    assert.ok(typesOf(deepDeck('g-long', 'deep', growing(10), '')).includes('layout-repeat'), 'ten pages in one framing are too many for any deck');
    // The template gives a deep deck no layout, and lint notices a deck that puts every title in one place.
    assert.ok(!/\bat\(\d/.test(fs.readFileSync(back, 'utf8').split('// ---------- pages ----------')[1]), 'a fresh deep deck must not bring places for the parts of its pages');
    assert.ok(typesOf(deepDeck('one-frame', 'deep', growing(10), "'layout-repeat'")).includes('same-build'), 'one frame for every page must be flagged');
    assert.ok(!typesOf(deepDeck('one-frame-short', 'deep', growing(6), "'layout-repeat'")).includes('same-build'), 'a short deck may keep one frame');
    const numbers = (tail) => ['cover', 'b', 'c', 'd'].map((id, i) => `{ id: '${id}', say: 'x', text: [head('Rain fell on more days than before ${i}'), body('12 days in 1990, 19 in 2000, 31 in 2010${tail}', ${300 + i})] }`).join(',');
    assert.ok(typesOf(deepDeck('unsourced', 'deep', numbers(''))).includes('no-source'), 'number pages without a source line must be flagged');
    assert.ok(!typesOf(deepDeck('sourced', 'deep', numbers('. Source: weather service'))).includes('no-source'), 'a source line is enough');
    assert.ok(!typesOf(deepDeck('short', 'talk', numbers(''))).includes('no-source'), 'short talks are not held to it');

    const linked = deepDeck('links', 'read', `{ id: 'contents', say: '', text: [head('Where to find each part'), body('<span data-goto="last">to the last page</span>')] }, { id: 'mid', say: '', text: [head('The page in the middle')] },
      { id: 'last', say: 'The spoken line of the last page.', text: [head('Two series, named at their ends'), body('<span data-goto="contents">back to contents</span>', 900),
        { k: 'fig', at: 'left:110px;top:250px', html: p.svg(p.axes(), p.line([[2000, 10], [2010, null], [2020, 21]], {}), p.names([{ y: 21, label: 'North', color: '#125' }, { y: 20.5, label: 'South', color: '#512' }]), p.level({ y: 30, label: 'Target' }), p.note(2000, 10, 'start')) }] }`);
    // A table grows with its words: what stood under it is reported once it lies on a filled cell. A title in the empty corner is where it belongs.
    const grown = (top) => `{ id: 'a', say: 'x', text: [{ k: 'h', at: 'left:110px;top:70px;width:380px', html: '<div class="head">Two shops</div>' }, { k: 't', at: 'left:110px;top:60px', html: Beatdeck.table({ w: 1500, names: 400, size: 34, cols: ['', 'North', 'South'], rows: [['Rent', 12, 9], ['Staff', 30, 41], ['Open on', 'every day of the week', 'five days a week']] }) }, body('The southern shop pays less rent and more staff', ${top})] }`;
    assert.ok(lintOf(deepDeck('table-over', 'deep', grown(255))).warnings.some((w) => w.type === 'text-collision' && /lies over a table/.test(w.message)), 'text on top of a table must be flagged');
    assert.ok(!typesOf(deepDeck('table-clear', 'deep', grown(600))).includes('text-collision'), 'a table with room under it, and a title in its empty corner, are fine');
    const kit = deepDeck('kit', 'deep', `{ id: 'a', say: 'x', text: [head('The parts of a report'),
      { k: 'table', at: 'left:110px;top:200px', html: Beatdeck.table({ w: 700, cols: ['', 2025, '2026 E', { label: '2027 E', note: 'base case' }], from: 2, pick: 3, pickRow: 1, rows: [['Sales', 1200, 1400, 1700], { cells: ['Share', '69%', '73%', '75%'], strong: true }] }) },
      { k: 'rating', at: 'left:900px;top:200px', html: Beatdeck.rating([{ at: -1, label: 'A' }, { at: 1, label: 'B' }], { w: 400 }) },
      { k: 'fc', at: 'left:110px;top:560px', html: p.svg(p.axes(), p.line([[2000, 10], [2010, 20]]), p.forecast([2010, 20], [[2020, 15, 25, 38]], { words: ['worse', 'likely', 'better'] })) },
      { k: 'st', at: 'left:1100px;top:560px', html: (() => { const q = Beatdeck.plot({ w: 500, h: 400, x: { bands: ['25Q3', '26Q3'], format: (b) => b.slice(2) }, y: { domain: [0, 100] } }); return q.svg(q.axes(), q.stack([['25Q3', [20, 80]], ['26Q3', [40, 60]]], { colors: ['#125', '#9ab'], names: ['new', 'old'] })); })() }] },
      { id: 'b', say: 'x', text: [head('Two makers on one axis of years'), { k: 'ln', at: 'left:110px;top:260px', html: (() => { const q = Beatdeck.plot({ w: 1500, h: 500, x: { domain: [2025, 2028], spans: [[2025, 2026, '2025'], [2026, 2027, '2026'], [2027, 2028, '2027']] }, pad: { l: 200, t: 60 } });
        return q.svg(q.axes({ y: false, above: true }), q.lanes([{ label: 'North', items: [{ at: 2025.5, label: 'first' }, { at: 2026.5, label: 'second', plan: true }] }, { label: 'South', items: [{ was: 2026.5, at: 2027.5, label: 'late', plan: true }] }], { joins: [{ at: [2026.5, 2027.5], label: 'same step' }] })); })() }] }`);
    const deepBrowser = await launchBrowser();
    try {
      const context = await deepBrowser.newContext({ viewport: { width: 1280, height: 720 } });
      const kitPage = await context.newPage();
      const said = [];
      kitPage.on('console', (m) => { if (m.type() === 'error') said.push(m.text()); });
      await kitPage.goto(pathToFileURL(kit).href);
      await kitPage.waitForFunction(() => document.body.dataset.ready === '1');
      const parts = await kitPage.evaluate(() => {
        const all = (q) => [...document.querySelectorAll(`#bd-text ${q}`)]; const text = (q) => all(q).map((e) => e.textContent.trim()); const right = (t) => all('.fig text').find((e) => e.textContent === t).getBoundingClientRect();
        const fig = (word) => all('svg.fig').find((e) => e.textContent.includes(word));
        return { picked: text('td.is-pick'), est: text('td.is-est').length, first: text('th.is-from'), total: text('tr.is-total > *').length, row: text('tr.is-pick > *').length, plain: text('td')[0],
          marks: [...fig('A').querySelectorAll('circle')].map((c) => Number(c.getAttribute('cx'))), ends: ['worse 15%', 'likely 25%', 'better 38%'].map((t) => right(t).top), hollow: fig('likely').querySelector('circle').style.fill, dashes: Boolean(fig('likely').querySelector('path[style*=dasharray]')),
          old: right('old').top, fresh: right('new').top, bands: [...fig('old').querySelectorAll('rect')].length };
      });
      assert.deepEqual([parts.picked, parts.est, parts.first, parts.total, parts.row, parts.plain], [['1,700', '75%'], 4, ['2026 E'], 4, 4, '1,200'], `a table marks its chosen column, its estimates and its total (${JSON.stringify(parts)})`);
      assert.ok(parts.marks.length === 2 && parts.marks[1] - parts.marks[0] > 300, 'two candidates stand at the two ends of one scale');
      assert.ok(parts.ends[0] > parts.ends[1] && parts.ends[1] > parts.ends[2] && /paper/.test(parts.hollow) && parts.dashes, `a forecast is dashed, ends hollow and names its three ends (${JSON.stringify(parts)})`);
      assert.ok(parts.bands === 4 && parts.old < parts.fresh, 'the first part of a stack stands at the base');
      await kitPage.keyboard.press('ArrowRight');
      const lanes = await kitPage.evaluate(() => { const svg = [...document.querySelectorAll('#bd-text svg.fig')].pop(); return { circles: svg.querySelectorAll('circle').length, hollow: [...svg.querySelectorAll('circle')].filter((c) => /paper/.test(c.style.fill)).length, words: [...svg.querySelectorAll('text')].map((t) => t.textContent), nan: /NaN|undefined/.test(svg.innerHTML) }; });
      assert.deepEqual([lanes.circles, lanes.hollow, lanes.nan], [4, 3, false], `dates, plans and a date that moved (${JSON.stringify(lanes)})`);
      assert.ok(['2025', '2026', '2027', 'North', 'South', 'same step', 'late'].every((w) => lanes.words.includes(w)));
      assert.deepEqual(said, [], 'the report helpers draw without errors');
      await kitPage.evaluate(() => { Beatdeck.plot({ w: 500, h: 400, x: { bands: ['Q3', 'Q3'] } }); });
      assert.ok(said.length === 1 && /two bands of a plot have the same name/.test(said[0]), 'two bands with one name would stand in one place: say so');
      await kitPage.goto(`${pathToFileURL(report).href}?p=4`);
      await kitPage.waitForFunction(() => document.body.dataset.ready === '1');
      const nav = () => kitPage.evaluate(() => [...document.querySelectorAll('#bd-text .sections span')].map((s) => [s.textContent, s.getAttribute('aria-current'), s.dataset.goto || null]));
      assert.deepEqual(await nav(), [['Answer', null, 'recommendation'], ['Reasons', 'page', null]], 'the section line marks the present section and links to the others');
      await kitPage.click('#bd-text .sections [data-goto]');
      assert.equal(await kitPage.evaluate(() => window.__beatdeck.current()), 1);
      await kitPage.close();
      const page = await context.newPage();
      const complaints = [];
      page.on('console', (m) => { if (m.type() === 'error') complaints.push(m.text()); });
      page.on('pageerror', (e) => complaints.push(e.message));
      await page.goto(pathToFileURL(linked).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const now = () => page.evaluate(() => window.__beatdeck.current());
      await page.click('text=to the last page');
      assert.equal(await now(), 2, 'a data-goto link must jump to its page instead of advancing by one');
      await page.waitForTimeout(400);
      const fig = await page.evaluate(() => {
        const box = (t) => Array.from(document.querySelectorAll('.fig text')).find((e) => e.textContent === t)?.getBoundingClientRect();
        return { north: box('North')?.bottom, south: box('South')?.top, southTop: box('South')?.bottom, northTop: box('North')?.top, top: Boolean(box('40%')), pieces: (document.querySelector('.fig path').getAttribute('d').match(/M/g) || []).length };
      });
      assert.ok(fig.north <= fig.south + 1 || fig.southTop <= fig.northTop + 1, `names at the line ends must not overlap (${JSON.stringify(fig)})`);
      assert.ok(fig.top, 'the unit stands on the top tick');
      assert.equal(fig.pieces, 2, 'a missing value must break the line');
      const [speaker] = await Promise.all([page.waitForEvent('popup'), page.keyboard.press('p')]);
      await speaker.waitForFunction(() => /The spoken line of the last page/.test(document.body.innerText));
      await speaker.keyboard.press('ArrowLeft');
      await page.waitForFunction(() => window.__beatdeck.current() === 1);
      assert.equal(await page.evaluate(() => document.querySelector('#notes').classList.contains('on')), false, 'the speaker window must leave the stage clean');
      assert.deepEqual(complaints, [], 'no console errors');
      const lost = deepDeck('lost', 'read', `{ id: 'a', say: '', text: [head('A link that leads nowhere at all'), body('<span data-goto="nope">go</span>')] }`);
      assert.ok(lintOf(lost).errors.some((f) => /links to unknown beat "nope"/.test(f.message)), 'a link to a missing page must fail lint');
    } finally {
      await deepBrowser.close();
    }
    console.log('   Deep deck checks passed.');

    // 22) Figures drawn from numbers, grounds, appendix pages, print and swipe, and errors that only show while playing.
    console.log('22) Checking number-driven figures, grounds, appendix, print, swipe and live errors...');
    const figDir = path.join(tmpDir, 'figure');
    fs.mkdirSync(figDir, { recursive: true });
    for (const f of ['beatdeck-stage.js', 'beatdeck-figures.js']) fs.copyFileSync(path.join(ROOT, 'runtime', f), path.join(figDir, f));
    const figDeck = (name, { css = '', world = '', setup = '', meta: extra = '', beats }) => {
      const file = path.join(figDir, `${name}.html`);
      fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${name}</title><style>.head{font-size:60px;line-height:1.2;font-weight:700}.body{font-size:34px;line-height:1.5}
:root{--s:#c33}.pin{width:60px;height:60px;background:var(--s)}[data-ground=paper]{--bd-paper:#fff;--ink:#111}[data-ground=field]{--bd-paper:#123;--ink:#fff}.bd-tx{color:var(--ink)}${css}</style></head><body>
<div id="viewport"><div id="stage"><div id="world">${world}</div></div></div>
<script src="beatdeck-stage.js"></script><script src="beatdeck-figures.js"></script><script>
const head = (t) => ({ k: 'h' + t, at: 'left:110px;top:70px;width:1700px', html: \`<div class="head">\${t}</div>\` });
const body = (t, top = 300) => ({ k: 'b' + top, at: \`left:110px;top:\${top}px;width:1500px\`, html: \`<div class="body">\${t}</div>\` });
${setup}
Beatdeck.stage({ meta: { title: 'T', lang: 'en'${extra} }, beats: [${beats}] });
</script></body></html>`, 'utf8');
      return file;
    };
    const tank = figDeck('tank', {
      world: '<div data-cast="tank"></div><div data-cast="pin" class="pin"></div><div data-cast="late" class="pin" data-x="100" data-y="1000"></div>',
      setup: "window.calls = []; Beatdeck.figure('tank', (s) => { window.calls.push(s); return `<svg width=\"900\" height=\"300\"><circle cx=\"${100 + s.t * 20}\" cy=\"150\" r=\"${s.r}\"/></svg>`; });",
      beats: `{ id: 'a', say: 'x', cast: { tank: { x: 960, y: 600, draw: { t: 0, r: 10 } }, pin: { x: 300, y: 300 } }, text: [head('An empty tank before the tap opens')] },
  { id: 'b', say: 'x', ground: 'field', cast: { tank: { x: 960, y: 600, draw: { t: 20 }, over: 2 } }, text: [head('Twenty minutes at an even pace')] },
  { id: 'c', say: 'x', cast: { tank: { x: 960, y: 600, draw: { r: 40 } }, pin: { x: 1500, y: 300 }, late: { x: 1700, y: 900 } }, text: [head('A wider pipe from here on')] },
  { id: 'd', appendix: true, say: '', text: [head('The whole table, for when somebody asks')] }`,
    });
    const figBrowser = await launchBrowser();
    try {
      const context = await figBrowser.newContext({ viewport: { width: 1920, height: 1080 } });
      const page = await context.newPage();
      const complaints = [];
      page.on('console', (m) => { if (m.type() === 'error') complaints.push(m.text()); });
      page.on('pageerror', (e) => complaints.push(e.message));
      await page.goto(pathToFileURL(tank).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const last = () => page.evaluate(() => window.calls[window.calls.length - 1]);
      const at = (id) => page.evaluate((k) => { const r = document.querySelector(`[data-cast=${k}]`).getBoundingClientRect(); return Math.round(r.x + r.width / 2); }, id);
      assert.deepEqual(await last(), { t: 0, r: 10 });
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.pin')).backgroundColor), 'rgb(204, 51, 51)', "a deck's own --s must not collide with the engine");
      await page.keyboard.press('ArrowRight');
      assert.deepEqual(await page.evaluate(() => [document.querySelector('#stage').dataset.ground, document.querySelector('#bd-text-out').dataset.ground]), ['field', 'paper'], 'leaving text keeps the ground it was set on');
      await page.waitForTimeout(1000);
      const mid = await last();
      assert.ok(mid.t > 6 && mid.t < 14 && mid.r === 10, `half way through a 2 s run the clock stands near the middle (${JSON.stringify(mid)})`);
      await page.waitForFunction(() => window.calls[window.calls.length - 1].t === 20);
      const early = await page.evaluate(() => new Promise((done) => {
        const x = (id) => { const r = document.querySelector(`[data-cast=${id}]`).getBoundingClientRect(); return Math.round(r.x + r.width / 2); };
        window.__beatdeck.goTo(2);
        requestAnimationFrame(() => requestAnimationFrame(() => done({ pin: x('pin'), late: x('late') })));
      }));
      assert.equal(early.pin, 1500, 'an actor that comes back appears where it belongs');
      assert.ok(early.late < 1690, 'an actor with a start of its own travels in from it');
      await page.waitForFunction(() => window.calls[window.calls.length - 1].r === 40);
      const before = await page.evaluate(() => window.calls.length);
      await page.keyboard.press('ArrowLeft');
      await page.waitForFunction(() => window.calls[window.calls.length - 1].r === 10);
      assert.ok(await page.evaluate((n) => window.calls.slice(n).every((s) => s.t === 20), before), 'going back must not run the clock again');
      assert.deepEqual(await page.evaluate(() => window.__beatdeck.list().map((b) => [b.runs, b.appendix])), [[0, false], [2, false], [0, false], [0, true]]);
      await page.goto(`${pathToFileURL(tank).href}?still&p=2`);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      assert.deepEqual(await last(), { t: 20, r: 10 }, '?still lands on the end state');

      await page.goto(`${pathToFileURL(tank).href}?p=2`);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const sheets = await page.evaluate(() => { dispatchEvent(new Event('beforeprint')); return { n: document.querySelectorAll('.bd-sheet').length, heads: [...document.querySelectorAll('.bd-sheet .head')].map((h) => h.textContent), at: window.__beatdeck.current(), r: document.querySelectorAll('.bd-sheet')[2].querySelector('circle').getAttribute('r') }; });
      assert.equal(sheets.n, 4, 'one sheet of paper per page');
      assert.equal(sheets.heads[2], 'A wider pipe from here on');
      assert.equal(sheets.r, '40', 'figures print in their settled state');
      assert.equal(sheets.at, 1, 'printing leaves the reader on the same page');
      const swipe = (dx) => page.evaluate((d) => {
        const t = (x) => new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 400 });
        document.body.dispatchEvent(new TouchEvent('touchstart', { touches: [t(400)], changedTouches: [t(400)], bubbles: true }));
        document.body.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(400 + d)], bubbles: true }));
        return window.__beatdeck.current();
      }, dx);
      assert.deepEqual([await swipe(-150), await swipe(150), await swipe(-20)], [2, 1, 1], 'a swipe turns the page, a small move does not');
      assert.deepEqual(complaints, [], 'no console errors');
    } finally {
      await figBrowser.close();
    }

    const first = figDeck('first', {
      world: '<div data-cast="clock"></div><div data-cast="pin" class="pin"></div><div data-cast="pic"><svg width="200" height="200"><defs><linearGradient id="warm"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#ff0"/></linearGradient></defs><rect width="200" height="200" fill="url(#warm)"/></svg><canvas width="40" height="40"></canvas></div><div data-cast="half"><svg class="cut" width="200" height="200"><defs><clipPath id="left"><rect width="100" height="200"/></clipPath></defs><rect width="200" height="200" fill="#00f" clip-path="url(#left)"/></svg></div>',
      setup: "window.calls = []; Beatdeck.figure('clock', (s) => { window.calls.push(s.t); return `<svg width=\"300\" height=\"100\"><rect width=\"${s.t * 10}\" height=\"50\"/></svg>`; }); const cx = document.querySelector('canvas').getContext('2d'); cx.fillStyle = 'rgb(0,128,0)'; cx.fillRect(0, 0, 40, 40);",
      beats: `{ id: 'a', say: 'x', cast: { clock: { x: 960, y: 500, draw: { t: 10 }, from: { t: 0 }, over: 1 }, pic: { x: 400, y: 700 }, half: { x: 800, y: 800 } }, text: [head('A clock that starts on the cover'), body('<span data-goto="c">to the third page</span>', 400)] },
  { id: 'b', say: 'x', cast: { pin: { x: 1500, y: 300 } }, text: [head('A pin far to the right')] },
  { id: 'c', say: 'x', text: [head('The page that closes the talk')] },
  { id: 'd', appendix: true, say: '', text: [head('A table for later'), { k: 'foot', at: 'left:1690px;top:1018px;width:120px', html: '<div class="body">4</div>' }] }`,
    });
    const firstBrowser = await launchBrowser();
    try {
      const page = await (await firstBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      await page.goto(pathToFileURL(first).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      await page.waitForFunction(() => window.calls[window.calls.length - 1] === 10);
      const run = await page.evaluate(() => window.calls);
      assert.ok(run[0] < 2 && run.length > 5, `a run with \`from\` must play the first time its figure appears, on the cover too (${JSON.stringify(run.slice(0, 5))})`);
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#bd-text-out [data-goto]')).pointerEvents), 'none', 'a link on a page that is leaving is no longer a link');
      await page.waitForTimeout(1600);
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(250);
      const pinX = await page.evaluate(() => { const r = document.querySelector('.pin').getBoundingClientRect(); return Math.round(r.x + r.width / 2); });
      assert.equal(pinX, 1500, 'stepping back past its first page, an actor fades where it stands instead of sliding to the middle');
      await page.keyboard.press('End');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.evaluate(() => document.querySelector('#bd-progress').style.transform), 'scaleX(1)', 'the way to go ends at the close, not after the appendix');
      await page.emulateMedia({ media: 'print' });
      const paper = await page.evaluate(() => { dispatchEvent(new Event('beforeprint')); const c = document.querySelector('.bd-sheet canvas'); return { display: getComputedStyle(document.querySelector('#viewport')).display, box: document.querySelector('#viewport').getBoundingClientRect().width, pixel: [...c.getContext('2d').getImageData(20, 20, 1, 1).data] }; });
      assert.notEqual(paper.display, 'none', 'gradients found by id need the original to stay in the document while printing');
      assert.equal(paper.box, 0, 'the original takes no room on paper');
      assert.deepEqual(paper.pixel, [0, 128, 0, 255], 'canvas pictures are printed too');
      // The real thing: Chromium shrinks every sheet when something in the document is wider than the paper, here a page number that is just leaving.
      await page.emulateMedia({ media: null });
      await page.setViewportSize({ width: 1280, height: 720 });
      assert.equal(printScale(await page.pdf({ preferCSSPageSize: true, printBackground: true })), 1, 'printed sheets fill the paper');
      // A shape cut with a clip path found by id: on paper as on the screen, the right half is gone.
      await page.emulateMedia({ media: 'print' });
      await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
      const box = await page.evaluate(() => { const r = document.querySelector('.bd-sheet .cut').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; });
      const half = await page.evaluate(async (png) => { const im = new Image(); im.src = `data:image/png;base64,${png}`; await im.decode(); const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }); const x = c.getContext('2d'); x.drawImage(im, 0, 0); return [0.25, 0.75].map((q) => [...x.getImageData(Math.round(im.width * q), Math.round(im.height / 2), 1, 1).data].slice(0, 3)); }, (await page.screenshot({ clip: box, fullPage: true })).toString('base64'));
      assert.deepEqual(half, [[0, 0, 255], [255, 255, 255]], 'a clip path found by id still clips, and does not clip everything away');
    } finally {
      await firstBrowser.close();
    }

    const clock = figDeck('clock', {
      world: '<div data-cast="wave"></div>',
      setup: "window.calls = []; Beatdeck.figure('wave', (s) => { window.calls.push([s.t, s.end]); return `<svg width=\"900\" height=\"300\"><rect width=\"${s.t * 20}\" height=\"50\"/></svg>`; });",
      beats: `{ id: 'a', say: 'x', cast: { wave: { x: 960, y: 600, draw: { t: 5, end: 5 } } }, text: [head('Five years into the record')] },
  { id: 'b', say: 'x', cast: { wave: { x: 960, y: 600, draw: { t: 10, end: 10 }, from: { t: 5 }, over: 1 } }, text: [head('Ten years into the record')] }`,
    });
    const clockBrowser = await launchBrowser();
    try {
      const page = await (await clockBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      await page.goto(pathToFileURL(clock).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1' && window.calls.length > 0);
      await page.evaluate(() => { window.calls.length = 0; });
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => window.calls.at(-1)?.[0] === 10);
      const calls = await page.evaluate(() => window.calls);
      assert.ok(calls[0][0] < 6 && calls.length > 5 && calls.every(([, end]) => end === 10), `in a run only the numbers in \`from\` run; the rest are set at once (${JSON.stringify(calls.slice(0, 4))})`);
    } finally {
      await clockBrowser.close();
    }

    const timed = (n) => runNode('scripts/script-export.mjs', [figDeck('timed', { meta: ", targetMinutes: 1, spine: { promise: 'P', from: 'F', to: 'T', shape: 'question → answer', sections: [{ chapter: 'One', claim: 'It rained more.', why: 'starts there' }] }",
      beats: `{ id: 'a', say: '${'word '.repeat(n).trim()}', text: [head('The cover of the talk')] }, { id: 'b', chapter: 'One', say: '${'word '.repeat(n).trim()}', text: [head('It rained more than before')] }, { id: 'c', appendix: true, say: '${'word '.repeat(400).trim()}', text: [head('Every month in one table')] }` })]);
    const script = timed(40);
    assert.equal(script.status, 0, script.stderr);
    assert.match(script.stdout, /Estimated Duration\*\*: 00:32/, 'an appendix page takes no time from the talk');
    assert.match(script.stderr, /WARN \(length\)/, 'half a minute of lines leaves too much of a one-minute slot empty');
    assert.doesNotMatch(timed(60).stderr, /WARN \(length\)/, 'lines for four fifths of the slot leave room for questions and pauses');

    const spoken = (say) => Number(/Estimated Duration\*\*: 00:(\d+\.\d)/.exec(runNode('scripts/script-export.mjs', [figDeck('spoken', { beats: `{ id: 'a', say: '${say}', text: [head('The year in question')] }` })]).stdout)[1]);
    assert.ok(spoken('從一九五一年到二零二五年的夏天') === spoken('從1951年到2025年的夏天'), 'digits in Chinese speech take the time they take to say');
    // Numbers crowd a talk, not a data deck; a comma or a line box below the stage is no overflow, letters below it are.
    const crowd = (n, format = 'talk', extra = '') => figDeck(`crowd-${n}-${format}${extra ? '-x' : ''}`, { css: extra.includes('26px') ? '.body{font-size:26px}' : '', meta: `, format: '${format}', lintAllow: ['layout-repeat']${extra ? ", density: 'dense'" : ''}`,
      beats: ['a', 'b', 'c', 'd', 'e'].map((id, i) => `{ id: '${id}', say: 'x', text: [head('Rain fell on more days than before'), body('${Array.from({ length: i ? n : 0 }, (_, k) => `town ${k + 11}`).join(', ')}', ${300 + i * 60})] }`).join(',') });
    const crowdTypes = (file) => JSON.parse(runNode('scripts/lint.mjs', [file, '--json', '--motion=false']).stdout).warnings.map((w) => w.type);
    assert.ok(crowdTypes(crowd(14)).includes('number-crowd'), 'a talk with fourteen numbers on every page must be reported');
    assert.ok(!crowdTypes(crowd(5)).includes('number-crowd') && !crowdTypes(crowd(14, 'deep')).includes('number-crowd'));
    const denseTalk = crowdTypes(crowd(14, 'talk', 'dense'));
    assert.ok(!denseTalk.includes('number-crowd') && !denseTalk.includes('small-text'), 'a talk may be dense when its maker says that the audience needs it');
    assert.ok(crowdTypes(crowd(14, 'talk', 'dense 26px')).includes('small-text'), 'but then it still has to be readable');
    const gap = JSON.parse(runNode('scripts/lint.mjs', [figDeck('gap', { beats: "{ id: 'a', say: 'x', text: [head('A cover that is fine')] }, { id: 'b', say: 'x', text: [head('One shop has no last year'), body('Last year: ' + ({}).last)] }" }), '--json', '--motion=false']).stdout);
    assert.ok(gap.errors.some((e) => e.type === 'broken-value'), 'a value that is missing must not reach the page as "undefined"');
    const low = (top) => JSON.parse(runNode('scripts/lint.mjs', [figDeck(`low-${top}`, { beats: `{ id: 'a', say: 'x', text: [head('A cover that is fine')] }, { id: 'b', say: 'x', text: [head('A number that stands at the very foot'), { k: 'n', at: 'left:110px;top:${top}px', html: '<div style="font:700 200px/1 serif">2189</div>' }] }` }), '--json', '--motion=false']).stdout).errors.filter((e) => e.type === 'overflow').length;
    assert.deepEqual([low(884), low(960)], [0, 1], 'only letters that leave the stage are an overflow');
    const broken = figDeck('broken', { beats: "{ id: 'a', say: 'x', text: [head('A first page that is fine')] }, { id: 'b', say: 'x', enter: ({ at }) => at(200, () => { nothingHere.go(); }, { liveOnly: true }), text: [head('A second page that breaks while it plays')] }" });
    const live = JSON.parse(runNode('scripts/lint.mjs', [broken, '--json']).stdout);
    assert.ok(live.errors.some((e) => e.type === 'runtime' && /nothingHere/.test(e.message)), `an error that only shows while playing must fail lint (${JSON.stringify(live.errors)})`);

    const small = (size, appendix = '') => figDeck(`small-${size}${appendix ? '-a' : ''}`, { css: `.body{font-size:${size}px}`, meta: ", format: 'deep', lintAllow: ['layout-repeat']",
      beats: ['a', 'b', 'c', 'd'].map((id, i) => `{ id: '${id}', say: 'x'${i ? appendix : ''}, text: [head('Rain fell on more days in the ${i + 5}0s'), body('It rained on most days of the week in every one of the towns by the sea, and on few of them further inland, year after year.', ${300 + i * 20})] }`).join(',') });
    assert.ok(typesOf(small(26)).includes('small-text'), 'pages made mostly of 26px text cannot be read from the back row');
    assert.ok(!typesOf(small(34)).includes('small-text'));
    assert.ok(!typesOf(small(26, ', appendix: true')).includes('small-text'), 'an appendix may be small');
    const table = figDeck('table', { css: 'td{font-size:32px}', meta: ", format: 'deep'", beats: `{ id: 'a', say: 'x', text: [head('Every measure of the year in one table'), { k: 't', at: 'left:110px;top:260px;width:1700px', html: '<table>${'<tr><td>rain days</td><td>12 of 30</td><td>better than last year</td><td>north and south alike</td></tr>'.repeat(14)}</table>' }] }` });
    assert.ok(!typesOf(table).includes('text-density'), 'a table is an exhibit in a deep deck');
    const lead = lintOf(figDeck('lead', { css: '.lead{display:block;font-weight:700}', beats: "{ id: 'a', say: 'x', text: [head('A note with a lead-in of its own'), body('<span class=\"lead\">What follows</span>first line of the note<br>second line of the note')] }" }));
    assert.ok(!lead.errors.some((e) => e.type === 'line-wrap'), 'a block lead-in is not one of the lines a <br> counts');
    const paragraph = lintOf(figDeck('paragraph', { meta: ", format: 'read'", beats: "{ id: 'a', say: '', text: [head('A paragraph that is meant to wrap'), { k: 'p', at: 'left:110px;top:300px;width:500px', html: '<div class=\"body\"><b>What follows.</b><br>A sentence long enough to take three lines in a column as narrow as this one is.</div>' }] }" }));
    assert.ok(!paragraph.errors.some((e) => e.type === 'line-wrap'), 'in a report a paragraph may wrap after its lead-in');
    const missing = JSON.parse(runNode('scripts/lint.mjs', [path.join(figDir, 'not-there.html'), '--json']).stdout);
    assert.ok(missing.pass === false && missing.errors.length === 1, 'a deck that does not load must report an error in the usual place');
    assert.ok(!checkText('一個點是一種算法', { lang: 'zh-Hant' }).some((w) => w.type === 'metaphor-frame'), 'explaining the marks of a chart is not a metaphor');
    assert.ok(checkText('躲起來是一場賭注', { lang: 'zh-Hant' }).some((w) => w.type === 'metaphor-frame'));
    for (const [t, flagged] of [['用算法排行程', true], ['換 8 種算法都一樣', false], ['算法同第 12 頁', false], ['提升產品質量', true], ['提升質量', true], ['質量守恆', false]]) {
      assert.equal(checkText(t, { lang: 'zh-Hant' }).some((w) => w.type === 'zh-term'), flagged, `${t} ${flagged ? 'must' : 'must not'} be flagged`);
    }
    const anyTtf = ['/usr/share/fonts/truetype', '/usr/share/fonts', '/Library/Fonts'].filter((d) => fs.existsSync(d)).flatMap((d) => fs.readdirSync(d, { recursive: true }).map((f) => path.join(d, String(f)))).find((f) => /\.ttf$/i.test(f));
    if (anyTtf) {
      const cache = path.join(figDir, 'beatdeck-fonts', 'fixture-face');
      fs.mkdirSync(cache, { recursive: true });
      fs.copyFileSync(anyTtf, path.join(cache, 'FixtureFace_600SemiBold.ttf'));
      const named = spawnSync(process.execPath, [path.join(ROOT, 'scripts/fonts.mjs'), tank, '--font', 'Fixture Face:600'], { encoding: 'utf8', env: { ...process.env, TMPDIR: figDir } });
      assert.equal(named.status, 0, named.stderr);
      assert.match(fs.readFileSync(path.join(figDir, 'fonts', 'fonts.css'), 'utf8'), /font-family:'Fixture Face'.*font-weight:600/, 'a family name alone must be enough');
      const env = { ...process.env, TMPDIR: figDir };
      const edit = (letter) => fs.writeFileSync(tank, fs.readFileSync(tank, 'utf8').replace("head('", `head('${letter} `), 'utf8');
      const isStale = () => lintOf(tank).warnings.some((w) => w.type === 'font-stale');
      assert.ok(!isStale(), 'freshly embedded fonts hold every character on the pages');
      edit('Ω');
      assert.ok(isStale(), 'a letter added after the fonts were embedded must be reported');
      assert.equal(spawnSync(process.execPath, [path.join(ROOT, 'scripts/fonts.mjs'), tank], { encoding: 'utf8', env }).status, 0, 'fonts.mjs must remember the faces of the deck');
      assert.ok(!isStale());
      edit('Ж');
      const packed = spawnSync(process.execPath, [path.join(ROOT, 'scripts/bundle-share.mjs'), tank], { encoding: 'utf8', env });
      assert.ok(packed.status === 0 && /1 new character\(s\) added.*Ж/.test(packed.stdout), `bundle-share must cut the fonts again when the copy has changed (${packed.stdout}${packed.stderr})`);
      assert.notEqual(runNode('scripts/fonts.mjs', [figDeck('no-faces', { beats: "{ id: 'a', say: 'x', text: [head('A deck without faces')] }" })]).status, 0, 'without a record a face must be named');
    }
    console.log('   Figure, ground, appendix, print and live-error checks passed.');

    // 23) Pages people can operate: values, controls, what follows them, and lint that tries every setting
    console.log('23) Checking pages people can operate...');
    const opDir = path.join(tmpDir, 'operate');
    fs.mkdirSync(opDir, { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'runtime', 'beatdeck-stage.js'), path.join(opDir, 'beatdeck-stage.js'));
    const opDeck = (name, { world = '', setup = '', extra = '', beats }) => {
      const file = path.join(opDir, `${name}.html`);
      fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${name}</title><style>.head{font:700 60px/1.2 sans-serif}.fig{width:1000px;height:300px}.pin{width:60px;height:60px;background:#c33}.tiny{font-size:20px;height:30px}</style></head><body>
<div id="viewport"><div id="stage"><div id="world">${world}</div></div></div><script src="beatdeck-stage.js"></script><script>
const { figure, slider, choices, spawn } = Beatdeck;
const head = (k, html) => ({ k, at: 'left:110px;top:70px;width:1700px', html: typeof html === 'function' ? (v) => \`<div class="head">\${html(v)}</div>\` : \`<div class="head">\${html}</div>\` });
${setup}
Beatdeck.stage({ meta: { title: 'T', lang: 'en'${extra} }, beats: [${beats}] });
</script></body></html>`, 'utf8');
      return file;
    };
    const opGood = opDeck('good', {
      world: '<div class="fig" data-cast="bar"></div><div class="fig" data-cast="marks"></div><div class="fig" data-cast="clock"></div><div data-group="pins"></div>',
      setup: `spawn('[data-group="pins"]', 3, 'pin'); window.widths = []; window.times = [];
figure('bar', (n) => { window.widths.push(n.w); return \`<svg width="1000" height="300"><rect width="\${n.w}" height="80"/></svg>\`; });
figure('marks', (n, el, v) => \`<svg width="1000" height="300">\${['north', 'south'].map((s, i) => \`<g data-set="shop=\${s}"><rect x="\${i * 300}" width="200" height="200" fill="\${v.shop === s ? '#246' : '#bbb'}"/></g>\`).join('')}</svg>\`);
figure('clock', (n) => { window.times.push(n.t); return \`<svg width="1000" height="300"><text y="100" font-size="80">\${n.t.toFixed(1)}</text><rect data-set="fast=true" x="600" width="120" height="120"/></svg>\`; });`,
      beats: `{ id: 'cover', say: 'x', text: [head('h0', 'A deck that people can operate')] },
{ id: 'price', say: 'x', values: { price: 20, shop: 'north' },
  cast: { bar: { x: 1300, y: 500, draw: (v) => ({ w: v.price * 10 }) }, marks: { x: 1300, y: 850 } },
  groups: { pins: (i, n, v) => ({ x: 200 + i * v.price * 4, y: 980 }) },
  text: [head('h1', (v) => \`At \${v.price} percent the \${v.shop} shop earns \${v.price * 3}\`), { k: 's', at: 'left:110px;top:300px;width:600px', html: slider({ name: 'price', label: 'Price', min: 0, max: 50, unit: '%', low: 'free', high: 'half' }) },
    { k: 'c', at: 'left:110px;top:560px', html: choices({ name: 'shop', label: 'Shop', options: [['north', 'North'], ['south', 'South']] }) }] },
{ id: 'plain', say: 'x', text: [head('h2', 'A page with nothing to operate on it')] },
{ id: 'run', say: 'x', values: { fast: false }, cast: { clock: { x: 900, y: 500, draw: () => ({ t: 2 }), from: { t: 0 }, over: 2 } },
  text: [head('h3', (v) => \`A process that runs for two seconds\${v.fast ? ', set' : ''}\`), { k: 'r', at: 'left:110px;top:700px', html: '<button data-run style="font-size:40px;padding:20px">Again</button> <button data-run="4" style="font-size:40px;padding:20px">Fast</button> <button data-set="fast=true" style="font-size:40px;padding:20px">Set</button>' }] }`,
    });
    const opBrowser = await launchBrowser();
    try {
      const page = await (await opBrowser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
      const wrong = [];
      page.on('pageerror', (e) => wrong.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') wrong.push(m.text()); });
      page.setDefaultTimeout(8000);
      const on = () => page.evaluate(() => window.__beatdeck.list()[window.__beatdeck.current()].id);
      const headline = () => page.evaluate(() => document.querySelector('#bd-text .head').textContent);
      const go = async (n) => { await page.evaluate((i) => window.__beatdeck.goTo(i), n); await page.waitForTimeout(1600); };
      await page.goto(pathToFileURL(opGood).href);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      await page.waitForTimeout(1200);
      const top = await page.evaluate(() => { const r = document.querySelector('[data-cast=marks]').getBoundingClientRect(); return Boolean(document.elementFromPoint(r.x + r.width / 2, r.y + 20)?.closest('[data-cast=marks]')); });
      assert.ok(!top, 'an actor that cannot be seen must not catch clicks');
      await go(1);
      assert.equal(await headline(), 'At 20 percent the north shop earns 60');
      assert.equal(await page.evaluate(() => document.querySelector('[data-out=price]').textContent), '20%');

      // dragging: the headline, the figure and the actors follow at once, and the page stays
      const box = await page.locator('input[type=range]').boundingBox();
      await page.mouse.move(box.x + 32 + (box.width - 64) * 0.4, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, { steps: 6 });
      assert.equal(await headline(), 'At 50 percent the north shop earns 150', 'the headline follows the slider while it is dragged');
      assert.equal(await page.evaluate(() => window.widths.at(-1)), 500, 'a figure is at its numbers while the slider moves');
      await page.mouse.up();
      assert.deepEqual(await page.evaluate(() => window.__beatdeck.values()), { price: 50, shop: 'north' }, 'a number stays a number');
      assert.equal(await on(), 'price', 'using a slider does not turn the page');
      await page.waitForTimeout(1500);
      assert.equal(await page.evaluate(() => { const r = document.querySelectorAll('.pin')[2].getBoundingClientRect(); return Math.round(r.x + r.width / 2); }), 600, 'group members move with the values');
      await page.keyboard.press('ArrowRight');
      assert.equal(await on(), 'plain', 'after a drag the arrow keys turn pages again');
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(1600);
      assert.equal(await headline(), 'At 20 percent the north shop earns 60', 'every visit starts from the declared values');

      // picking: buttons and marks in the picture
      await page.getByRole('button', { name: 'South' }).click();
      assert.equal(await headline(), 'At 20 percent the south shop earns 60');
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.bd-choices button')].map((b) => b.getAttribute('aria-pressed'))), ['false', 'true']);
      const marks = await page.locator('[data-cast=marks]').boundingBox();
      await page.mouse.click(marks.x + 100, marks.y + 100);
      assert.equal(await headline(), 'At 20 percent the north shop earns 60', 'a mark in a figure is a control');
      assert.equal(await page.evaluate(() => document.querySelector('[data-set="shop=north"] rect').getAttribute('fill')), '#246', 'the figure gets the values as well');
      const slide = await page.locator('.bd-choices').boundingBox();
      await page.mouse.click(slide.x + slide.width + 24, slide.y + slide.height / 2);
      assert.equal(await on(), 'price', 'a near miss is not "next page"');
      await page.mouse.click(1880, 300);
      assert.equal(await on(), 'plain', 'elsewhere a click still turns the page');
      await go(1);

      // keyboard and touch
      await page.locator('.bd-choices button').nth(1).focus();
      await page.keyboard.press('Enter');
      assert.ok(await on() === 'price' && /south/.test(await headline()), 'Enter presses the focused control');
      await page.keyboard.press('Escape');
      await page.keyboard.press('ArrowRight');
      assert.equal(await on(), 'plain', 'Esc gives the keys back to the pages');
      await go(1);
      const swipe = (sel) => page.evaluate((q) => {
        const el = document.querySelector(q); const r = el.getBoundingClientRect(); const y = r.y + r.height / 2;
        const t = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
        el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(r.x + 300)], changedTouches: [t(r.x + 300)], bubbles: true }));
        el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(r.x + 100)], bubbles: true }));
      }, sel);
      await swipe('input[type=range]');
      assert.equal(await on(), 'price', 'dragging a slider with a finger is not a swipe');
      await swipe('.head');
      assert.equal(await on(), 'plain');

      // a mark can be picked while the figure it belongs to is being redrawn on every frame
      await go(3);
      await page.evaluate(() => [...document.querySelectorAll('#bd-text button')].find((b) => b.textContent === 'Again').click());
      await page.waitForTimeout(200);
      const flag = await page.locator('[data-cast=clock]').boundingBox(); // the mark itself is new on every frame
      await page.mouse.move(flag.x + 630, flag.y + 30);
      await page.mouse.down();
      await page.waitForTimeout(120);
      await page.mouse.up();
      assert.equal((await page.evaluate(() => window.__beatdeck.values())).fast, true, 'a press on a mark must survive the redrawing of its figure');
      await page.waitForFunction(() => window.times.at(-1) === 2);

      // a timed run starts again on request, at the speed asked for, and when a value changes
      await go(3);
      await page.waitForFunction(() => window.times.at(-1) === 2);
      for (const [name, limit] of [['Again', 4000], ['Fast', 1200], ['Set', 4000]]) {
        const took = await page.evaluate(async (label) => {
          window.times = []; const t0 = performance.now();
          [...document.querySelectorAll('#bd-text button')].find((b) => b.textContent === label).click();
          while (window.times.at(-1) !== 2) await new Promise((r) => setTimeout(r, 20));
          return { ms: performance.now() - t0, first: window.times[0] };
        }, name);
        assert.ok(took.first < 0.5 && took.ms < limit, `${name}: the run must start from the beginning (${JSON.stringify(took)})`);
      }

      // stills and paper show the setting the page opens on
      await go(1);
      await page.evaluate(() => window.__beatdeck.set({ price: 40 }));
      assert.match(await headline(), /At 40 percent/);
      assert.match(await page.evaluate(() => { dispatchEvent(new Event('beforeprint')); return document.querySelectorAll('.bd-sheet .head')[1].textContent; }), /At 20 percent/);
      await page.goto(`${pathToFileURL(opGood).href}?still=1&p=2`);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      assert.equal(await headline(), 'At 20 percent the north shop earns 60');
      assert.deepEqual((await page.evaluate(() => window.__beatdeck.reach())).map((r) => r.label).sort(), ['price=0', 'price=50', 'shop=north', 'shop=south']);
      assert.deepEqual(wrong, [], 'operating the deck must not raise errors');
    } finally {
      await opBrowser.close();
    }

    const opLint = (file) => JSON.parse(runNode('scripts/lint.mjs', [file, '--json', '--motion=false']).stdout);
    const opFine = opLint(opGood);
    assert.ok(!opFine.errors.length && !opFine.warnings.some((w) => /control|text-collision/.test(w.type)), JSON.stringify([opFine.errors, opFine.warnings]));
    const opBad = opLint(opDeck('bad', {
      world: '<div class="fig" data-cast="bar"></div><div class="fig" data-cast="fixed"></div>',
      setup: `figure('bar', (n) => \`<svg width="1000" height="300"><rect width="\${Math.min(900, n.w)}" height="200"/></svg>\`); figure('fixed', () => '<svg width="1000" height="300"><rect width="300" height="200"/></svg>');`,
      beats: `{ id: 'cover', say: 'x', text: [head('h0', 'A deck whose controls go wrong')] },
{ id: 'divide', say: 'x', values: { share: 50 }, cast: { bar: { x: 900, y: 500, draw: (v) => ({ w: v.share }) } }, text: [head('h1', (v) => \`Everybody gets \${(v.share / v.share).toFixed(1)} parts of the whole\`), { k: 's', at: 'left:110px;top:800px;width:600px', html: slider({ name: 'share', label: 'Share', min: 0, max: 100 }) }] },
{ id: 'dead', say: 'x', values: { price: 10 }, cast: { fixed: { x: 900, y: 500 } }, text: [head('h2', 'A headline that never hears its slider'), { k: 's', at: 'left:110px;top:800px;width:600px', html: slider({ name: 'price', label: 'Price', min: 0, max: 100 }) }] },
{ id: 'long', say: 'x', values: { who: 'a' }, text: [head('h3', (v) => (v.who === 'a' ? 'Short words fit on the page' : '<span style="white-space:nowrap">Words that are much too long for the page once somebody picks the other answer from the list</span>')), { k: 'c', at: 'left:110px;top:900px', html: choices({ name: 'who', options: [['a', 'First'], ['b', 'Second']] }) + ' <button class="tiny" data-set="who=a">x</button>' }] },
{ id: 'none', say: 'x', values: { ghost: 1 }, text: [head('h4', 'Values that nothing on the page can set')] },
{ id: 'wrong', say: 'x', values: { a: 1 }, text: [head('h5', (v) => \`A page whose button is wired wrong \${v.a}\`), { k: 'b', at: 'left:110px;top:700px', html: '<button data-set="b=2" style="font-size:40px;padding:20px">Set</button>' }] }`,
    }));
    const opSaw = (list, type, where) => list.some((w) => w.type === type && where.test(w.beat));
    assert.ok(opSaw(opBad.errors, 'broken-value', /divide.*at share=0/), 'NaN at one end of a slider is an error');
    assert.ok(opSaw(opBad.errors, 'overflow', /long.*at who=b/), 'a headline that overflows at another setting is an error');
    assert.ok(opSaw(opBad.errors, 'runtime', /wrong.*at b=2/), 'a control for an unknown value is an error');
    assert.ok(opSaw(opBad.warnings, 'dead-control', /dead/) && opSaw(opBad.warnings, 'dead-control', /none/), 'a control that changes nothing must be reported');
    assert.equal(opBad.warnings.filter((w) => w.type === 'control-size').length, 1, 'a control too small for a finger is reported once');
    // Years without a comma; big digits close above a small label, and a number of the deck's own just above a slider, are not collisions.
    const near = (gap) => opDeck(`near${gap}`, { beats: `{ id: 'cover', say: 'x', text: [head('h0', 'A deck with a slider over years')] },
{ id: 'born', say: 'x', values: { born: 2005, price: 1500 }, text: [head('h1', (v) => \`Born in \${v.born}, paying \${v.price}\`),
  { k: 'big', at: 'left:110px;top:300px;width:600px', html: '<div style="font:700 140px serif">2005</div>' }, { k: 'small', at: 'left:110px;top:${300 + gap}px;width:600px', html: '<div style="font:30px sans-serif">people born that year</div>' },
  { k: 'own', at: 'left:900px;top:560px;width:300px', html: '<div style="font:700 60px sans-serif" data-out="born" data-plain="1"></div>' },
  { k: 's', at: 'left:110px;top:560px;width:1100px', html: slider({ name: 'born', label: 'Born', min: 1952, max: 2008 }) },
  { k: 't', at: 'left:110px;top:800px;width:1100px', html: slider({ name: 'price', label: 'Price', min: 0, max: 5000, step: 100 }) }] }` });
    const nearFile = near(136);
    const readings = await (async () => { const b = await launchBrowser(); try { const page = await b.newPage(); await page.goto(`${pathToFileURL(nearFile).href}?still&p=2`); await page.waitForFunction(() => document.body.dataset.ready === '1'); return await page.evaluate(() => [...document.querySelectorAll('output')].map((o) => o.textContent)); } finally { await b.close(); } })();
    assert.deepEqual(readings, ['2005', '1,500'], 'a year has no thousands separator, other numbers keep it');
    assert.deepEqual(opLint(nearFile).warnings.filter((w) => w.type === 'text-collision'), [], 'line boxes that cross in their empty space are no collision');
    assert.ok(opLint(near(70)).warnings.some((w) => w.type === 'text-collision'), 'letters that touch still are');
    const opStill = opDeck('still', { extra: ", format: 'deep'", beats: `{ id: 'a', say: 'x', text: [head('h', 'A deep deck with nothing to operate')] }, { id: 'b', say: 'x', text: [head('i', 'A second page that is just as still')] }` });
    assert.ok(opLint(opStill).notes.some((n) => n.type === 'nothing-to-operate') && !opFine.notes.some((n) => n.type === 'nothing-to-operate'));
    const opShots = path.join(opDir, 'shots');
    assert.equal(runNode('scripts/snapshot.mjs', [opGood, '--beats', '2', '--out', opShots]).status, 0);
    assert.deepEqual(fs.readdirSync(opShots).sort(), ['beat-02-price=0.png', 'beat-02-price=50.png', 'beat-02-shop=south.png', 'beat-02.png', 'contact-sheet.png'], 'snapshots show the ends of the range');
    console.log('   Values, controls, keys, touch, runs, stills and the settings lint tries passed.');

    // 24) The pace: a page stands complete at once, and what belongs together arrives together.
    console.log('24) Checking the pace: text at once, quick leaving, figures in step, nothing one by one...');
    const paceDir = path.join(tmpDir, 'pace');
    fs.mkdirSync(paceDir);
    fs.copyFileSync(RUNTIME, path.join(paceDir, 'beatdeck-stage.js'));
    const paceDeck = (name, { setup = '', beats }) => {
      const file = path.join(paceDir, `${name}.html`);
      fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${name}</title><style>.head{font:700 60px/1.2 sans-serif}.box{width:60px;height:60px;background:#c33}</style></head><body>
<div id="viewport"><div id="stage"><div id="world"><div data-cast="drops" class="box"></div><div data-cast="fades" class="box"></div><div data-cast="slow"></div><div data-cast="fast"></div><div data-group="bars"></div></div></div></div>
<script src="beatdeck-stage.js"></script><script>
Beatdeck.spawn('[data-group="bars"]', 6, 'box');
const head = (t) => ({ k: 'h' + t, at: 'left:110px;top:70px;width:1700px', html: \`<div class="head">\${t}</div>\` });
const bars = (d) => ({ bars: (i) => ({ x: 400 + i * 200, y: 800, d: i * d }) });
${setup}
Beatdeck.stage({ meta: { title: 'T', lang: 'en', lintAllow: ['spine', 'protagonist', 'layout-repeat', 'same-build'] }, beats: [${beats}] });
</script></body></html>`, 'utf8');
      return file;
    };
    const pace = paceDeck('pace', {
      setup: "window.moved = { slow: [], fast: [] }; ['slow', 'fast'].forEach((id) => Beatdeck.figure(id, (s) => { window.moved[id].push([performance.now(), s.v]); return '<svg width=\"100\" height=\"100\"></svg>'; }));",
      beats: `{ say: 'x', cast: { drops: { x: 400, y: 300 }, fades: { x: 700, y: 300 }, slow: { x: 1000, y: 300, draw: { v: 0 } }, fast: { x: 1300, y: 300, draw: { v: 0 }, vars: { '--bd-move': '.2s' } } }, text: [head('The first page')] },
  { say: 'x', cast: { drops: { x: 400, y: 900, o: 0 }, slow: { x: 1000, y: 300, draw: { v: 1 } }, fast: { x: 1300, y: 300, draw: { v: 1 } } },
    text: [{ k: 'new', at: 'left:110px;top:70px;width:1700px', html: '<div class="head">' + Beatdeck.lines(['Two lines of a title', 'standing together']) + '</div><b>' + Beatdeck.count(312) + '</b>' }] },
  { say: 'x', text: [{ k: 'masked', at: 'left:110px;top:70px;width:1700px', html: '<div class="head">' + Beatdeck.lines(['One line', 'and then another'], 100, 90) + '</div>' }] }`,
    });
    const paceBrowser = await launchBrowser();
    try {
      const page = await paceBrowser.newPage({ viewport: { width: 1920, height: 1080 } });
      await page.goto(`${pathToFileURL(pace).href}?bare`);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      await page.waitForTimeout(300);
      const change = await page.evaluate(() => new Promise((done) => {
        const actor = (id) => document.querySelector(`[data-cast=${id}]`);
        const seen = { drops: [], fades: [], text: [] };
        const t0 = performance.now();
        window.moved.slow.length = window.moved.fast.length = 0;
        window.__beatdeck.goTo(1);
        const look = () => {
          const t = performance.now() - t0;
          for (const id of ['drops', 'fades']) seen[id].push([t, Number(getComputedStyle(actor(id)).opacity), actor(id).getBoundingClientRect().y]);
          const words = document.querySelector('#bd-text [data-k=new]');
          seen.text.push([t, Number(getComputedStyle(words).opacity), words.getBoundingClientRect().y, words.querySelector('b').textContent, words.getAnimations({ subtree: true }).length]);
          if (t < 1000) requestAnimationFrame(look); else done({ ...seen, slow: window.moved.slow, fast: window.moved.fast });
        };
        look();
      }));
      const gone = (rows) => rows.find(([, o]) => o < 0.03)[0];
      assert.ok(new Set(change.text.map(([, , y]) => Math.round(y))).size === 1, 'text stands in its place from the first frame: it does not slide in');
      assert.ok(change.text.every(([, , , n]) => n === '312'), 'a number that is new on the page stands there, it does not count up');
      assert.ok(Math.max(...change.text.map(([, , , , n]) => n)) === 1, 'the lines of a text appear together, as one block');
      assert.ok(gone(change.fades) < 350, `what leaves is out of the way at once (took ${Math.round(gone(change.fades))} ms)`);
      const falling = change.drops.filter(([, o]) => o > 0.1);
      assert.ok(gone(change.drops) > gone(change.fades) + 100 && falling.at(-1)[2] - falling[0][2] > 200, 'what leaves by going somewhere is seen going');
      const span = (rows) => rows.at(-1)[0] - rows[0][0];
      assert.ok(change.slow.at(-1)[1] === 1 && span(change.slow) > 400 && span(change.slow) < 900, `a figure keeps the pace of the actors (${Math.round(span(change.slow))} ms)`);
      assert.ok(change.fast.at(-1)[1] === 1 && span(change.fast) < 400, `...and of the actor it is drawn in (${Math.round(span(change.fast))} ms)`);
      const masked = await page.evaluate(() => { window.__beatdeck.goTo(2); return document.querySelector('#bd-text [data-k=masked]').getAnimations({ subtree: true }).length; });
      assert.equal(masked, 3, 'lines rise one by one only when a delay or a step asks for it');
    } finally {
      await paceBrowser.close();
    }
    const oneByOne = (name, delays) => JSON.parse(runNode('scripts/lint.mjs', [paceDeck(name, { beats: `{ say: 'x', text: [head('A cover for the bars')] }, ${delays.map((d, i) => `{ say: 'x', groups: bars(${d}), text: [head('Bars on page ${i}')] }, { say: 'x', text: [head('A quiet page after ${i}')] }`).join(', ')}` }), '--json']).stdout).warnings.filter((w) => w.type === 'motion-one-by-one');
    const [queueing, together, once] = [oneByOne('queueing', [90, 90, 90]), oneByOne('together', [0, 0, 0]), oneByOne('once', [0, 90, 0])];
    assert.equal(queueing.length, 1, 'bars that queue up to appear on page after page are reported once');
    assert.match(queueing[0].message, /^3 beats .*beat 2: 6 things over 0\.[45]/);
    assert.deepEqual([together, once], [[], []], 'bars that arrive together, or one sequence in the whole deck, are fine');
    const typedPath = path.join(tmpDir, 'typed', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', typedPath, '--ids', 'a,b,c']).status, 0);
    const typedSrc = fs.readFileSync(typedPath, 'utf8');
    fs.writeFileSync(typedPath, typedSrc.replace(/\/\/ "a": \(scene[\s\S]*?\/\/ \},/, ['b', 'c'].map((id) => `"${id}": (scene, { typewriter }) => typewriter(scene.querySelector("h1"), "a sentence that is typed out", 600),`).join('\n')), 'utf8');
    assert.match(JSON.parse(runNode('scripts/lint.mjs', [typedPath, '--json']).stdout).warnings.find((w) => w.type === 'motion-one-by-one')?.message || '', /beat 2: text typed out/);
    // Scenes share one paper: past half way through any stock change, the old page no longer stands in the new one.
    const stock = ['fade', 'dip', 'push-left', 'cover-up', 'reveal-right', 'wipe-down', 'iris', 'zoom', 'blur', 'match'];
    const stockPath = path.join(tmpDir, 'stock', 'deck.html');
    assert.equal(runNode('scripts/new-deck.mjs', ['--engine', 'scenes', stockPath, '--ids', ['start', ...stock].join(',')]).status, 0);
    let stockSrc = fs.readFileSync(stockPath, 'utf8').replace(/(<section class="scene"[^>]*>)/g, '$1<div class="sheet" style="position:absolute;inset:0;pointer-events:auto"></div>');
    stock.forEach((t) => { stockSrc = stockSrc.replace(`{ id: "${t}",`, `{ id: "${t}", transition: "${t}",`); });
    fs.writeFileSync(stockPath, stockSrc, 'utf8');
    const stockBrowser = await launchBrowser();
    try {
      const page = await stockBrowser.newPage({ viewport: { width: 1920, height: 1080 } });
      await page.goto(`${pathToFileURL(stockPath).href}?bare`);
      await page.waitForFunction(() => document.body.dataset.ready === '1');
      const doubled = (n) => page.evaluate((index) => {
        window.__beatdeck.goTo(index);
        const change = document.getAnimations().filter((a) => a.id === 'bd-change');
        const end = Math.max(...change.map((a) => a.effect.getComputedTiming().endTime));
        change.forEach((a) => { a.pause(); a.currentTime = end * 0.6; });
        let both = 0;
        for (let x = 60; x < 1920; x += 120) for (let y = 60; y < 1080; y += 120) {
          const seen = new Set(document.elementsFromPoint(x, y).filter((el) => el.classList.contains('sheet')).map((el) => el.closest('.scene')).filter((s) => Number(getComputedStyle(s).opacity) > 0.1));
          both += seen.size > 1 ? 1 : 0;
        }
        return `${document.body.dataset.beatTransition} ${change.length > 0} ${both}`;
      }, n);
      for (const [i, t] of stock.entries()) {
        const type = t.split('-')[0];
        assert.equal(await doubled(i + 1), `${type} true 0`, `${t}: the old page must have made room`);
        assert.equal(await doubled(i), `${type} true 0`, `${t}, going back: the page that leaves must have made room`);
        await doubled(i + 1);
      }
    } finally {
      await stockBrowser.close();
    }
    console.log('   Pace checks passed.');

    console.log('ALL E2E TESTS PASSED');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
