// Takes the real report apart for the film: every page whole, the same page without the things that will stand up in 3D, and where those things are.
const fs = require('fs');
const PART = process.argv[2]; const D = `${__dirname}/tex/`;
(async () => {
  const { open: browser } = await import('../browser.mjs'); const b = await browser(); const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 })).newPage(); const geo = {};
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const shot = (name, clear) => p.screenshot({ path: `${D}${name}.png`, omitBackground: !!clear });
  await p.addInitScript(() => {
    window.zz_vis = (e) => { for (let q = e; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return true; };
    window.zz_op = (e) => { let o = 1; for (let q = e; q && q !== document.body; q = q.parentElement) o *= +getComputedStyle(q).opacity; return +o.toFixed(3); };
    window.zz_box = (e) => { const q = e.getBoundingClientRect(); return [q.x, q.y, q.width, q.height].map((v) => +v.toFixed(2)); };
    window.zz_hide = (list) => list.forEach((e) => { e.style.visibility = 'hidden'; });
    window.zz_shapes = () => [...document.querySelectorAll('#stage rect, #stage circle, #stage path')].filter((e) => zz_vis(e) && !e.closest('defs')).map((e) => { const c = getComputedStyle(e); return { e, tag: e.tagName, box: zz_box(e), fill: c.fill, stroke: c.stroke, sw: parseFloat(c.strokeWidth), op: zz_op(e) }; });
    window.zz_strip = (l) => l.map(({ e, ...r }) => r);
    window.zz_letters = (e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [q.x, q.y, q.width, q.height]; };
  });
  const open = async (n, q = '') => { await p.goto(`file://${__dirname}/../../examples/foundry-report/deck.html?still&bare&p=${n}${q}`); await p.waitForFunction(() => document.body.dataset.ready === '1'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); };
  if (PART === 'full') { for (let n = 1; n <= 13; n += 1) { await open(n); await shot(`full-${String(n).padStart(2, '0')}`); } }
  if (PART === 'a') {
  // the dies, their seats and colours
  await open(1);
  geo.dies = await p.evaluate(() => SEAT.map((c, i) => ({ x: c.x, y: c.y, t: isTsmc(i), now: i < NOW_ALL }))); geo.now = await p.evaluate(() => NOW_ALL);
  geo.lying = await p.evaluate(() => LYING); geo.small = await p.evaluate(() => SMALL); geo.facing = await p.evaluate(() => FACING);
  geo.callout = await p.evaluate(() => [[5.5, -7.5], [-8.5, 0.5]].map(([u, v]) => see(u, v, LYING)));
  // 1: only the words, on nothing
  await p.evaluate(() => { zz_hide([...document.querySelectorAll('.die,.disc')]); const s = document.createElement('style'); s.textContent = 'html,body,#viewport,#stage,#stage>*{background:transparent!important}'; document.head.append(s); }); await shot('words-01', true);
  // 2: the ratings, the big figure and the wafer leave the page
  await open(2); geo.p2 = await p.evaluate(() => { const c = zz_shapes().filter((s) => s.tag === 'circle'); zz_hide(c.map((s) => s.e)); zz_hide([...document.querySelectorAll('.die,.disc')]); const g = [...document.querySelectorAll('#stage .big')].filter(zz_vis)[0]; const cs = getComputedStyle(g); const m = document.createElement('canvas').getContext('2d'); m.font = `${cs.fontWeight} ${cs.fontSize} "Noto Sans TC"`; const t = m.measureText(g.textContent); const mark = document.createElement('span'); mark.style.cssText = 'display:inline-block;width:0;height:0'; g.prepend(mark); const base = mark.getBoundingClientRect().bottom; mark.remove(); const x = zz_letters(g)[0]; zz_hide([g]); return { circles: zz_strip(c), big: { text: g.textContent, x0: x - t.actualBoundingBoxLeft, x1: x + t.actualBoundingBoxRight, y0: base - t.actualBoundingBoxAscent, y1: base + t.actualBoundingBoxDescent } }; }); await shot('base-02');
  // 3: the columns
  await open(3); geo.p3 = await p.evaluate(() => { const r = zz_shapes().filter((s) => s.tag === 'rect'); zz_hide(r.map((s) => s.e)); zz_hide([...document.querySelectorAll('.die,.disc')]); return { rects: zz_strip(r), last: Array.from({ length: NOW_ALL }, (_, i) => { const s = seat(5, i); return [s.x, s.y]; }) }; }); await shot('base-03');
  }
  // 4: the stacks, with their figures on top
  const over = async (n, name, tall) => { const g = await p.evaluate((big) => { const r = zz_shapes().filter((s) => s.tag === 'rect' && s.box[3] > .5); zz_hide(r.map((s) => s.e)); const inside = [...document.querySelectorAll('#stage text')].filter((t) => zz_vis(t) && r.some((s) => { const q = zz_box(t); const x = q[0] + q[2] / 2, y = q[1] + q[3] / 2; return x > s.box[0] && x < s.box[0] + s.box[2] && y > s.box[1] && y < s.box[1] + s.box[3]; })); window.INSIDE = inside; zz_hide(inside); return { rects: zz_strip(r), over: inside.length }; }, tall); return g; };
  const only = async (name) => { await p.evaluate(() => { const s = document.createElement('style'); s.id = 'only'; s.textContent = 'html,body,#viewport,#stage,#stage>*{background:transparent!important} #stage *{visibility:hidden!important} #stage .show,#stage .show *{visibility:visible!important}'; document.head.append(s); INSIDE.forEach((e) => { e.style.visibility = ''; e.classList.add('show'); }); }); await shot(name, true); };
  if (PART === 'b') {
  await open(4); geo.p4 = await over(4); await shot('base-04'); await only('over-04');
  for (const n of [5, 6]) { await open(n); geo[`p${n}`] = await p.evaluate(() => { const c = zz_shapes().filter((s) => s.tag === 'circle' && !(s.sw === 3)); zz_hide(c.map((s) => s.e)); return { circles: zz_strip(c) }; }); await shot(`base-0${n}`); }
  // 7: the chosen column can be lifted off
  await open(7); geo.p7 = await p.evaluate(() => { const c = [...document.querySelectorAll('#stage .is-pick')].filter(zz_vis); const q = c.map(zz_box); const r = [Math.min(...q.map((b) => b[0])), Math.min(...q.map((b) => b[1])), 0, 0]; r[2] = Math.max(...q.map((b) => b[0] + b[2])) - r[0]; r[3] = Math.max(...q.map((b) => b[1] + b[3])) - r[1]; c.forEach((e) => { e.style.background = 'none'; e.style.boxShadow = 'none'; [...e.childNodes].forEach((k) => { const s = document.createElement('span'); s.style.visibility = 'hidden'; k.replaceWith(s); s.append(k); }); }); return { slab: r }; }); await shot('base-07');
  await open(9); geo.p9 = await p.evaluate(() => { const c = zz_shapes().filter((s) => s.tag === 'circle'); zz_hide(c.map((s) => s.e)); return { circles: zz_strip(c) }; }); await shot('base-09');
  }
  if (PART === 'c' || PART === 'd') {
  // 8: the calculation at every step of the drag
  geo.p8 = {};
  for (let v = PART === 'c' ? 34 : 26; v >= (PART === 'c' ? 27 : 20); v -= 1) {
    await open(8); await p.evaluate((x) => { window.__beatdeck.set({ up: x }); }, v); await p.waitForTimeout(260);
    if (v === 20 || v === 34) await shot(`full-08-${v}`);
    const g = await over(8); g.inputs = await p.evaluate(() => { const l = [...document.querySelectorAll('#stage input[type=range]')].filter(zz_vis); const r = l.map((i) => ({ box: zz_box(i), at: (i.value - i.min) / (i.max - i.min) })); zz_hide(l); return r; }); g.find = await p.evaluate(() => [...document.querySelectorAll('#stage .find')].filter(zz_vis)[0].textContent); geo.p8[v] = g; await shot(`base-08-${v}`); await only(`over-08-${v}`);
  }
  }
  if (PART === 'e') {
  await open(10); geo.p10 = await p.evaluate(() => { const l = zz_shapes().filter((s) => s.tag === 'circle' || (s.tag === 'path' && s.sw === 12)); zz_hide(l.map((s) => s.e)); return { marks: zz_strip(l) }; }); await shot('base-10');
  await open(11); await p.evaluate(() => zz_hide([...document.querySelectorAll('.die,.disc')])); await shot('base-11');
  }
  fs.writeFileSync(`${D}../geo-${PART}.json`, JSON.stringify(geo)); console.log(PART, Object.keys(geo).join(' '));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
