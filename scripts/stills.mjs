import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { getBrowserExecutablePath, parseCliArgs, resolveDeckUrl, waitForDeckReady } from './lib/browser.mjs';

function printUsage() {
  console.error('Usage: node scripts/stills.mjs <deck.html> [--cols 4] [--width 480] [--out stills.png]');
}

async function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (positional.length === 0) {
    printUsage();
    process.exit(1);
  }
  const deckInput = positional[0];
  const cols = flags.cols !== undefined ? Math.max(1, Number(flags.cols)) : 4;
  const width = flags.width !== undefined ? Math.max(160, Number(flags.width)) : 480;
  const name = path.basename(deckInput).replace(/\.html?$/i, '') || 'deck';
  const outPath = path.resolve(String(flags.out || `${name}-stills.png`));

  const executablePath = getBrowserExecutablePath();
  if (!fs.existsSync(executablePath)) {
    throw new Error(`Playwright bundled Chromium not found at ${executablePath}. Run: npx playwright install chromium`);
  }
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(resolveDeckUrl(deckInput, { still: true, bare: true, p: 1 }), { waitUntil: 'domcontentloaded' });
    await waitForDeckReady(page);
    const list = await page.evaluate(() => window.__beatdeck.list());
    const shots = [];
    for (let i = 0; i < list.length; i += 1) {
      await page.evaluate((idx) => window.__beatdeck.goTo(idx), i);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const buf = await page.screenshot({ type: 'jpeg', quality: 72 });
      shots.push({ i, id: list[i].id || '', cut: Boolean(list[i].cut), skip: Boolean(list[i].pdfSkip), data: buf.toString('base64') });
    }
    const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;padding:12px;background:#111;color:#aaa;font:14px -apple-system,'PingFang TC',sans-serif;display:grid;grid-template-columns:repeat(${cols},${width}px);gap:10px">
${shots
  .map(
    (s) => `<div><img src="data:image/jpeg;base64,${s.data}" style="width:${width}px;display:block"><div style="margin-top:3px">${s.i + 1}${s.id ? ` · ${s.id}` : ''}${s.cut ? ' · cut' : ''}${s.skip ? ' · pdfSkip' : ''}</div></div>`
  )
  .join('')}
</body>`;
    const sheet = await browser.newPage({ viewport: { width: cols * (width + 10) + 24, height: 600 } });
    await sheet.setContent(html, { waitUntil: 'load' });
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await sheet.screenshot({ path: outPath, fullPage: true });
    console.log(`STILLS PASS (${shots.length} beat(s)) -> ${outPath}`);
  } finally {
    await browser.close().catch(() => {});
  }
}

main().catch((err) => {
  console.error(`STILLS ERROR: ${err.message}`);
  process.exit(1);
});
