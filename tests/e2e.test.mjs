import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { getBrowserExecutablePath, parseCliArgs, virtualClockInitScript } from '../scripts/lib/browser.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DEMO_DECK = path.join(ROOT, 'examples', 'beatdeck-intro', 'deck.html');
const RUNTIME = path.join(ROOT, 'runtime', 'beatdeck-stage.js');

// 1x1 valid PNG (68 bytes)
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

function runNode(scriptRelPath, args = []) {
  const scriptPath = path.join(ROOT, scriptRelPath);
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
  });
}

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
</body>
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

    // 9) Stage runtime: shipped copy, deterministic folding, persistent cast, authoring errors, filmstrip
    console.log('9) Running stage runtime tests...');
    assert.equal(
      fs.readFileSync(path.join(path.dirname(DEMO_DECK), 'beatdeck-stage.js'), 'utf8'),
      fs.readFileSync(RUNTIME, 'utf8'),
      'examples/beatdeck-intro/beatdeck-stage.js must be an exact copy of runtime/beatdeck-stage.js'
    );

    const browser = await chromium.launch({ headless: true });
    try {
      const snapshot = (page) =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll('.cast')).map((el) => [
            el.dataset.cast || el.dataset.member,
            ['--x', '--y', '--s', '--o'].map((v) => el.style.getPropertyValue(v)).join(','),
            el.style.width,
            el.className,
          ].join('|'))
        );
      const stillPage = async (p) => {
        const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
        await page.goto(`${pathToFileURL(DEMO_DECK).href}?still&p=${p}`);
        await page.waitForFunction(() => document.body.dataset.ready === '1');
        return page;
      };

      // 9a) Any route to a beat yields the same actor state (fold from beat 1).
      const direct = await stillPage(10);
      const directState = await snapshot(direct);
      await direct.evaluate(() => { window.__beatdeck.goTo(21); window.__beatdeck.goTo(15); window.__beatdeck.goTo(9); });
      assert.deepEqual(await snapshot(direct), directState, 'beat 10 state must not depend on navigation path');
      await direct.close();

      // 9b) Live mode: the same DOM nodes carry over and change between beats 7 -> 8 (43 -> 37 sign-ups).
      const live = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      await live.goto(`${pathToFileURL(DEMO_DECK).href}?bare&p=7`);
      await live.waitForFunction(() => document.body.dataset.ready === '1');
      await live.waitForTimeout(2000); // let beat 7's own 0 -> 43 roll finish first
      await live.evaluate(() => {
        window.__t = {
          dot: document.querySelector('[data-member="people.40"]'),
          stat: document.querySelector('#bd-text [data-k="stat"]'),
        };
        window.__beatdeck.goTo(7);
      });
      await live.waitForTimeout(450);
      const midRoll = Number(await live.evaluate(() => document.querySelector('#bd-text [data-k="stat"] [data-count]').textContent));
      assert.ok(midRoll >= 37 && midRoll <= 43, `counter must roll on from 43 toward 37, not restart from 0 (saw ${midRoll} mid-roll)`);
      await live.waitForTimeout(1750);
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

      // 9c) Counters must finish rolling under the recorder's clock (virtual clock + CDP playback rate).
      const recCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      await recCtx.addInitScript(virtualClockInitScript, 3);
      const rec = await recCtx.newPage();
      const recCdp = await recCtx.newCDPSession(rec);
      await recCdp.send('Animation.enable');
      await recCdp.send('Animation.setPlaybackRate', { playbackRate: 1 / 3 });
      await rec.goto(`${pathToFileURL(DEMO_DECK).href}?video&p=6`);
      await rec.waitForFunction(() => document.body.dataset.ready === '1');
      await rec.evaluate(() => window.__beatdeck.goTo(6));
      await rec.waitForTimeout(6000); // ~2s of deck time at slow=3
      const recCount = await rec.evaluate(() => document.querySelector('#bd-text [data-count]').textContent);
      assert.equal(recCount, '43', `counter must reach 43 under the recorder clock (got ${recCount})`);
      await recCtx.close();

      // 9d) Engine edge cases on a small fixture deck.
      fs.copyFileSync(RUNTIME, path.join(tmpDir, 'beatdeck-stage.js'));
      const edgeDeck = path.join(tmpDir, 'edge.html');
      fs.writeFileSync(edgeDeck, `<!doctype html><html><head><meta charset="utf-8"><title>Edge</title>
<style>.box{width:100px;height:100px;background:#000}.mine{outline:1px solid red}</style></head><body>
<div id="viewport"><div id="stage"><div id="world">
<div data-cast="a" class="box mine" data-x="300" data-y="300"></div><div data-group="g"><div class="box"></div><div class="box"></div></div>
</div></div></div>
<script src="beatdeck-stage.js"></script>
<script>
const N = (n) => ({ k: 'n', at: 'left:100px;top:100px', html: '<div>' + Beatdeck.count(n) + '</div>' });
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
      await edge.waitForTimeout(500);
      await edge.evaluate(() => window.__beatdeck.goTo(1));
      await edge.waitForTimeout(1500);
      const settled = await edge.evaluate(() => document.querySelector('[data-k="n"] [data-count]').textContent);
      assert.equal(settled, '1,000', `interrupted counter must settle on its target (saw ${settled})`);
      const afterKeep = await edge.evaluate(() => {
        window.__beatdeck.goTo(2);
        const a = document.querySelector('[data-cast="a"]');
        return {
          width: a.style.width,
          ownClassKept: a.classList.contains('mine'),
          g0: document.querySelector('[data-member="g.0"]').style.getPropertyValue('--o'),
          g1: document.querySelector('[data-member="g.1"]').style.getPropertyValue('--o'),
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

      // 9e) The runtime must reach ready in an opaque-origin document (data: URL), where history.replaceState throws.
      const inlined = fs.readFileSync(edgeDeck, 'utf8').replace(
        '<script src="beatdeck-stage.js"></script>',
        () => `<script>${fs.readFileSync(RUNTIME, 'utf8')}</script>`
      );
      const dataPage = await browser.newPage();
      await dataPage.goto(`data:text/html;base64,${Buffer.from(inlined).toString('base64')}`);
      await dataPage.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 5000 });
      await dataPage.close();

      // 9h) data-stay actors, carried-over vars, and number-only text changes.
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
  { say: '0', cast: { hero: { x: 400, vars: { '--beam': '100px', '--o': '0.2' } }, prop: { x: 600 } }, groups: { kit: () => ({ x: 800 }) }, text: [N(10, 'A')] },
  { say: '1', text: [N(20, 'A')] },
  { say: '2', cast: { hero: { x: 500, vars: { '--beam': null } } }, groups: { kit: (i) => (i === 0 ? null : undefined) }, text: [N(20, 'B')] },
] });
</script></body></html>`, 'utf8');
      const stay = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const stayErrors = [];
      stay.on('console', (m) => { if (m.type() === 'error') stayErrors.push(m.text()); });
      await stay.goto(`${pathToFileURL(stayDeck).href}?bare`);
      await stay.waitForFunction(() => document.body.dataset.ready === '1');
      await stay.waitForTimeout(1600);
      await stay.evaluate(() => window.__beatdeck.goTo(1));
      await stay.waitForTimeout(450);
      const mid = await stay.evaluate(() => {
        const el = document.querySelector('#bd-text [data-k="n"]');
        const o = (sel) => document.querySelector(sel).style.getPropertyValue('--o');
        return {
          cls: el.className,
          value: Number(el.querySelector('[data-count]').textContent),
          heroO: o('[data-cast="hero"]'),
          heroBeam: document.querySelector('[data-cast="hero"]').style.getPropertyValue('--beam'),
          propO: o('[data-cast="prop"]'),
          kitO: o('[data-member="kit.1"]'),
        };
      });
      assert.ok(/bd-stay/.test(mid.cls) && !/bd-swap/.test(mid.cls), `number-only change must not swap/fade the block (class: ${mid.cls})`);
      assert.ok(mid.value > 10 && mid.value < 20, `number must roll on from 10 toward 20 (saw ${mid.value} mid-roll)`);
      assert.equal(mid.heroO, '1', 'a data-stay actor must hold its state when a beat does not mention it (and vars must not override --o)');
      assert.ok(stayErrors.some((t) => /vars cannot set the engine's own "--o"/.test(t)), 'reserved vars must be reported');
      assert.equal(mid.heroBeam, '100px', 'vars must carry over to the next beat');
      assert.equal(mid.propO, '0', 'an actor without data-stay must exit when not mentioned');
      assert.equal(mid.kitO, '1', 'members of a data-stay group must hold their state');
      const end = await stay.evaluate(() => {
        window.__beatdeck.goTo(2);
        return {
          beam: document.querySelector('[data-cast="hero"]').style.getPropertyValue('--beam'),
          kit0: document.querySelector('[data-member="kit.0"]').style.getPropertyValue('--o'),
          kit1: document.querySelector('[data-member="kit.1"]').style.getPropertyValue('--o'),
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

    // 9f) Unknown actor names are authoring bugs that lint.mjs must catch.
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

    // 9i) stills.mjs renders a contact sheet of every beat.
    const stillsOut = path.join(tmpDir, 'stills.png');
    const stillsRes = runNode('scripts/stills.mjs', [DEMO_DECK, '--cols', '6', '--width', '240', '--out', stillsOut]);
    assert.equal(stillsRes.status, 0, `stills.mjs failed:\n${stillsRes.stdout}\n${stillsRes.stderr}`);
    assert.match(stillsRes.stdout, /STILLS PASS \(22 beat/);
    assert.equal(fs.readFileSync(stillsOut).subarray(1, 4).toString('utf8'), 'PNG');

    // 9g) filmstrip.mjs renders a contact sheet.
    const stripOut = path.join(tmpDir, 'strip.png');
    const stripRes = runNode('scripts/filmstrip.mjs', [DEMO_DECK, '--beats', '8', '--times', '0,800', '--out', stripOut]);
    assert.equal(stripRes.status, 0, `filmstrip.mjs failed:\n${stripRes.stdout}\n${stripRes.stderr}`);
    assert.equal(fs.readFileSync(stripOut).subarray(1, 4).toString('utf8'), 'PNG');
    console.log('   ', stripRes.stdout.trim().split('\n').pop());
    console.log('   Stage runtime tests passed.');

    console.log('ALL E2E TESTS PASSED');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
