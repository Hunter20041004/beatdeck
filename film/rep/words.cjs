// The words of the last picture, printed on the table
(async () => {
  const { open } = await import('../browser.mjs'); const b = await open(); const p = await (await b.newContext({ viewport: { width: 2000, height: 900 }, deviceScaleFactor: 1.6 })).newPage(); const D = `${__dirname}/`;
  require('fs').writeFileSync(D + 'words.html', `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:N;font-weight:500;src:url(../fonts/cap500.ttf)}@font-face{font-family:N;font-weight:700;src:url(../fonts/cap700.ttf)}*{margin:0}body{width:2000px;height:900px;color:#0D1526;font-family:N}p{position:absolute;left:0;top:0;white-space:nowrap}</style><p id="a" style="font:700 128px/1.35 N">這些都是用 Beatdeck 做的</p><p id="b" style="font:500 92px/1.5 N">跟 Claude 說你要報告什麼，<br>它會幫你做成簡報</p>`);
  await p.goto('file://' + D + 'words.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  for (const k of ['a', 'b']) { await p.evaluate((q) => ['a', 'b'].forEach((i) => { document.getElementById(i).style.visibility = i === q ? 'visible' : 'hidden'; }), k); const r = await p.evaluate((q) => { const r = document.getElementById(q).getBoundingClientRect(); return [r.width, r.height]; }, k); await p.screenshot({ path: `${D}tex/line-${k}.png`, omitBackground: true, clip: { x: 0, y: 0, width: Math.ceil(r[0]), height: Math.ceil(r[1]) } }); console.log(k, r); }
  await b.close();
})();
