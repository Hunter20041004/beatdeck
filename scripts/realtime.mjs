#!/usr/bin/env node
/**
 * Real-speed check of every beat change. Plays the deck at normal speed in headless Chromium, records the
 * screen (CDP screencast, ~30-60 fps), and writes one contact sheet per change: frames every 100 ms from
 * the moment the viewer clicks. Slow-motion stills hide what the audience actually sees; this does not.
 *
 * It also measures each change and reports what real-speed recordings keep catching:
 *   - empty-frame: a frame during or right after the change that is far emptier than both pages
 *     (a gap between the old page leaving and the new one arriving);
 *   - late-settle: the new page is still assembling well after the change ended (content waits to enter, or comes in one by one);
 *   - flat-frame: a colour from neither page takes over the stage mid-change (a zoom blown up into one shape).
 *
 * Usage: node scripts/realtime.mjs <deck.html> [--beats 2-5] [--back] [--hold 2000] [--width 960]
 *        [--step 100] [--strict] [--out dir]
 *   --beats   which beats to arrive at (default: all, 2..N); each is entered from the beat before it
 *   --back    also play every change backwards (N..1), as a presenter going back would
 *   --hold    how long to record after each click, in ms (default 2000)
 *   --width   viewport width; 844 approximates a phone held sideways (default 960)
 *   --strict  exit 1 when any change is flagged
 */
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, parseBeatSelection, parseCliArgs, resolveDeckUrl, waitForDeckReady } from './lib/browser.mjs';

function printUsage() {
  console.error('Usage: node scripts/realtime.mjs <deck.html> [--beats 2-5] [--back] [--hold 2000] [--width 960] [--step 100] [--strict] [--out dir]');
}

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2), new Set(['back', 'strict']));
  if (!positional.length) { printUsage(); process.exit(1); }
  const input = positional[0];
  const outDir = path.resolve(flags.out || path.join(path.dirname(path.resolve(input)), 'realtime'));
  const hold = Number(flags.hold) || 2000;
  const step = Number(flags.step) || 100;
  const width = Number(flags.width) || 960;
  const height = Math.round((width * 9) / 16);
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await launchBrowser();
  const report = [];
  try {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message || e)));
    await page.goto(resolveDeckUrl(input, { bare: true, p: 1 }), { waitUntil: 'domcontentloaded' });
    await waitForDeckReady(page);
    const beats = await page.evaluate(() => window.__beatdeck.list().map((b) => ({ id: b.id, transition: b.transition, cut: Boolean(b.cut), runs: b.runs || 0 })));
    const total = beats.length;
    const targets = (flags.beats ? parseBeatSelection(String(flags.beats), total) : beats.map((_, i) => i)).filter((i) => i >= 1);
    const plan = targets.map((i) => ({ from: i - 1, to: i }));
    if (flags.back) [...targets].reverse().forEach((i) => plan.push({ from: i, to: i - 1 }));

    const cdp = await context.newCDPSession(page);
    let frames = [];
    cdp.on('Page.screencastFrame', async (f) => {
      frames.push({ t: f.metadata.timestamp * 1000, d: f.data });
      await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: width, maxHeight: height, everyNthFrame: 1 });

    const sheet = await context.newPage();
    for (const [k, { from, to }] of plan.entries()) {
      // Settle on the starting beat first, then click and record.
      await page.evaluate((i) => window.__beatdeck.goTo(i), from);
      await page.waitForTimeout(k ? 1200 : 2400); // longer for the first: a page that has just loaded drops frames and looks frozen
      frames = frames.slice(-1); // a still page sends no frames, so keep the one it settled on
      await page.waitForTimeout(150);
      const t0 = await page.evaluate((i) => {
        const now = Date.now();
        window.__beatdeck.goTo(i);
        return now;
      }, to);
      // On the cast runtime the change is the move itself: the actors (--bd-move) and the camera (--bd-cam).
      const { changeMs, cast } = await page.evaluate(() => {
        const world = document.querySelector('#world');
        const ms = (name) => { const v = world ? getComputedStyle(world).getPropertyValue(name).trim() : ''; return parseFloat(v) * (/ms$/.test(v) ? 1 : 1000) || 0; };
        const move = Math.max(ms('--bd-move'), ms('--bd-cam'));
        const change = document.getAnimations().filter((a) => a.id === 'bd-change' && a.effect).map((a) => a.effect.getComputedTiming().endTime || 0);
        return { changeMs: Math.max(move, ...change), cast: move > 0 };
      });
      await page.waitForTimeout(hold);
      const shot = frames.slice();
      if (!shot.length) continue;
      const pick = [];
      for (let ms = -100; ms <= hold; ms += step) {
        const want = t0 + ms;
        let best = shot[0]; // what was on screen at that moment: the last frame sent before it
        for (const f of shot) if (f.t <= want) best = f;
        pick.push({ ms, src: `data:image/jpeg;base64,${best.d}` });
      }
      const dir = to > from ? 'fwd' : 'back';
      const name = `change-${String(k + 1).padStart(2, '0')}-${dir}-${String(from + 1).padStart(2, '0')}-${String(to + 1).padStart(2, '0')}`;
      const label = `${from + 1} ${beats[from].id} → ${to + 1} ${beats[to].id} · ${beats[dir === 'fwd' ? to : from].transition || 'default'}${dir === 'back' ? ' (back)' : ''} · change ${Math.round(changeMs)} ms`;
      const cols = 6;
      const tw = 300, th = Math.round((tw * 9) / 16);
      const html = `<!doctype html><meta charset="utf-8"><style>
        *{box-sizing:border-box;margin:0} body{width:${cols * (tw + 8) + 24}px;padding:12px;background:#1b1b1d;color:#e7e5e0;font:13px/1.3 system-ui,sans-serif}
        h1{font-size:15px;margin:0 0 10px} .g{display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:8px}
        figure{position:relative} img{width:${tw}px;height:${th}px;display:block;border-radius:3px}
        figcaption{position:absolute;left:4px;top:3px;background:rgba(0,0,0,.6);padding:0 5px;border-radius:3px;font-size:11px}
        .end img{outline:2px solid #e0a33a}</style>
        <h1>${esc(label)}</h1><div class="g">${pick.map((p) => `<figure class="${Math.abs(p.ms - changeMs) < step / 2 + 1 ? 'end' : ''}"><img src="${p.src}"><figcaption>${p.ms} ms</figcaption></figure>`).join('')}</div>`;
      await sheet.setContent(html);
      await sheet.waitForFunction(() => [...document.images].every((i) => i.complete));
      const metrics = await sheet.evaluate(async () => {
        const c = document.createElement('canvas');
        c.width = 160; c.height = 90;
        const g = c.getContext('2d', { willReadFrequently: true });
        const stats = [...document.images].map((img) => {
          g.drawImage(img, 0, 0, 160, 90);
          const d = g.getImageData(0, 0, 160, 90).data;
          const lum = [];
          for (let i = 0; i < d.length; i += 4) lum.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
          const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
          const sd = Math.sqrt(lum.reduce((a, b) => a + (b - mean) ** 2, 0) / lum.length);
          // share of pixels within 12 levels of the most common colour (flat-fill detection)
          const hist = new Map();
          for (let i = 0; i < d.length; i += 4) { const key = `${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`; hist.set(key, (hist.get(key) || 0) + 1); }
          const flat = Math.max(...hist.values()) / (d.length / 4);
          return { sd, lum, flat, mean };
        });
        const last = stats[stats.length - 1].lum;
        return stats.map((s) => ({ sd: s.sd, flat: s.flat, mean: s.mean, diff: s.lum.reduce((a, v, i) => a + Math.abs(v - last[i]), 0) / last.length }));
      });
      const file = path.join(outDir, `${name}.png`);
      await (await sheet.$('body')).screenshot({ path: file });

      const issues = [];
      const ref = Math.min(metrics[0].sd, metrics[metrics.length - 1].sd);
      const during = metrics.map((m, i) => ({ ...m, ms: pick[i].ms })).filter((m) => m.ms > 0 && m.ms <= changeMs + 600);
      // One blurred frame mid-flight is motion blur; two in a row (200 ms or more) is a visible gap.
      const run2 = (xs) => xs.filter((m, i) => xs.some((n) => n !== m && Math.abs(n.ms - m.ms) <= step + 1));
      const empty = run2(during.filter((m) => ref > 8 && m.sd < ref * 0.35));
      // A cast-runtime chapter cut dips to the paper colour on purpose (it hides the cast rearranging).
      const intoCut = beats[to] && beats[to].cut;
      if (empty.length && !intoCut) issues.push({ type: 'empty-frame', message: `the stage is nearly empty at ${empty.map((m) => `${m.ms}ms`).slice(0, 4).join(', ')}; the new page should be arriving while the old one leaves` });
      // A colour that belongs to neither page taking over the stage: usually a zoom that blew one shape up.
      const m0 = metrics[0].mean, m1 = metrics[metrics.length - 1].mean;
      const flat = run2(during.filter((m) => Math.abs(m.mean - m0) > 50 && Math.abs(m.mean - m1) > 50));
      if (flat.length) issues.push({ type: 'flat-frame', message: `a colour from neither page fills the stage at ${flat.map((m) => `${m.ms}ms`).slice(0, 4).join(', ')}; cross the two pages over before a zoom blows one shape up to full screen` });
      let settle = pick[pick.length - 1].ms;
      for (let i = metrics.length - 1; i >= 0; i -= 1) { if (metrics[i].diff > 3) break; settle = pick[i].ms; }
      // A figure told to run for some seconds (`over`) is meant to keep moving after the change.
      const runs = dir === 'fwd' && beats[to] ? beats[to].runs : 0;
      if (!(runs && settle < runs * 1000 + 600) && settle > changeMs + (cast ? 400 : 800)) issues.push({ type: 'late-settle', message: `the new page keeps assembling until ~${settle}ms, ${Math.round(settle - changeMs)}ms after the change ends; let its content arrive with the change, all of it together` });
      report.push({ change: name, from: from + 1, to: to + 1, transition: beats[dir === 'fwd' ? to : from].transition || null, changeMs: Math.round(changeMs), settleMs: settle, sheet: file, issues, frames: metrics.map((m, i) => ({ ms: pick[i].ms, sd: Math.round(m.sd * 10) / 10, mean: Math.round(m.mean), flat: Math.round(m.flat * 100) / 100, diff: Math.round(m.diff * 10) / 10 })) });
    }
    await cdp.send('Page.stopScreencast').catch(() => {});
    if (errors.length) report.push({ change: 'page', issues: errors.map((m) => ({ type: 'runtime', message: m })) });
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(outDir, 'realtime.json'), JSON.stringify(report, null, 2));
  let flagged = 0;
  for (const r of report) {
    for (const i of r.issues) { flagged += 1; console.warn(`  WARN [${r.change}] (${i.type}) ${i.message}`); }
  }
  console.log(`REALTIME: ${report.filter((r) => r.sheet).length} change(s) recorded -> ${outDir}${flagged ? ` with ${flagged} warning(s)` : ''}. Open the sheets: the outlined frame is where the change ends.`);
  if (flags.strict && flagged) process.exit(1);
}

main().catch((err) => { console.error(`REALTIME ERROR: ${err.message}`); process.exit(1); });
