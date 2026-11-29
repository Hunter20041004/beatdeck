import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import {
  getBrowserExecutablePath,
  parseCliArgs,
  resolveDeckUrl,
  virtualClockInitScript,
  waitForDeckReady,
} from './lib/browser.mjs';

function printUsage() {
  console.error(
    'Usage: node scripts/filmstrip.mjs <deck.html> [--beats 2,5,9 | --all] [--times 0,200,450,800,1300,2200] [--slow 3] [--settle 2600] [--out filmstrip.png]'
  );
}

const parseList = (raw) =>
  String(raw)
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));

async function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2), new Set(['all']));
  if (positional.length === 0) {
    printUsage();
    process.exit(1);
  }
  const deckInput = positional[0];
  const slow = flags.slow !== undefined ? Number(flags.slow) : 3;
  const settle = flags.settle !== undefined ? Number(flags.settle) : 2600;
  const times = flags.times ? parseList(flags.times) : [0, 200, 450, 800, 1300, 2200];
  if (!Number.isFinite(slow) || slow < 1) throw new Error(`Invalid --slow value: ${flags.slow}`);
  if (!times.length) throw new Error('--times must list at least one millisecond offset');
  const name = path.basename(deckInput).replace(/\.html?$/i, '') || 'deck';
  const outPath = path.resolve(String(flags.out || `${name}-filmstrip.png`));

  const executablePath = getBrowserExecutablePath();
  if (!fs.existsSync(executablePath)) {
    throw new Error(`Playwright bundled Chromium not found at ${executablePath}. Run: npx playwright install chromium`);
  }

  const browser = await chromium.launch({ headless: true });
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'beatdeck-strip-'));
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await context.addInitScript(virtualClockInitScript, slow);
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow });
    await page.goto(resolveDeckUrl(deckInput, { bare: true, p: 1 }), { waitUntil: 'domcontentloaded' });
    await waitForDeckReady(page);

    const list = await page.evaluate(() => window.__beatdeck.list());
    const total = list.length;
    if (total < 2) throw new Error('Deck needs at least 2 beats for a filmstrip.');

    // Targets are 1-based beats; each row shows the transition (target - 1) -> target.
    let targets;
    if (flags.all) targets = Array.from({ length: total - 1 }, (_, i) => i + 2);
    else if (flags.beats) targets = parseList(flags.beats);
    else {
      const k = Math.min(6, total - 1);
      targets = Array.from({ length: k }, (_, i) => 2 + Math.round((i * (total - 2)) / Math.max(1, k - 1)));
      targets = [...new Set(targets)];
    }
    targets = targets.filter((t) => t >= 2 && t <= total);
    if (!targets.length) throw new Error(`No valid --beats in 2..${total}`);

    const rows = [];
    for (const t of targets) {
      await page.evaluate((i) => window.__beatdeck.goTo(i), t - 2);
      await page.waitForTimeout(settle * slow);
      await page.evaluate((i) => window.__beatdeck.goTo(i), t - 1);
      const t0 = Date.now();
      const frames = [];
      for (const ms of times) {
        const wait = ms * slow - (Date.now() - t0);
        if (wait > 0) await page.waitForTimeout(wait);
        const actual = Math.round((Date.now() - t0) / slow);
        const file = path.join(workDir, `b${t}-${ms}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 70 });
        frames.push({ actual, data: fs.readFileSync(file).toString('base64') });
      }
      const meta = list[t - 1] || {};
      rows.push({ from: t - 1, to: t, id: meta.id || '', cut: Boolean(meta.cut), frames });
      console.log(`  beat ${t - 1} -> ${t}: ${frames.map((f) => `+${f.actual}ms`).join(' ')}`);
    }
    await context.close();

    const thumb = 300;
    const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;padding:18px;background:#111;color:#e6e6e6;font:20px -apple-system,'PingFang TC',sans-serif">
<div style="font-size:16px;color:#999;margin-bottom:6px">${name} — frames after each click (deck time; slow=${slow})</div>
${rows
  .map(
    (r) => `<div style="margin:16px 0 6px">beat ${r.from} → ${r.to}${r.id ? ` · ${r.id}` : ''}${r.cut ? ' <span style="color:#e2482e">(chapter cut: whole-picture change expected)</span>' : ''}</div><div style="display:flex;gap:8px">${r.frames
      .map(
        (f) => `<div><img src="data:image/jpeg;base64,${f.data}" style="width:${thumb}px;display:block"><div style="font-size:13px;color:#999;margin-top:3px">+${f.actual}ms</div></div>`
      )
      .join('')}</div>`
  )
  .join('')}
</body>`;
    const sheet = await browser.newPage({ viewport: { width: Math.max(900, times.length * (thumb + 8) + 36), height: 600 } });
    await sheet.setContent(html, { waitUntil: 'load' });
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await sheet.screenshot({ path: outPath, fullPage: true });
    console.log(`FILMSTRIP PASS (${rows.length} transition(s), ${times.length} frames each) -> ${outPath}`);
  } finally {
    await browser.close().catch(() => {});
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(`FILMSTRIP ERROR: ${err.message}`);
  process.exit(1);
});
