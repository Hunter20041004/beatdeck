// still.mjs "page?query" outprefix t1,t2,... : single pictures at given seconds, 1280x720, or 1920x1080 with SCALE=1
import { open } from './browser.mjs';
const D=process.cwd()+'/',[page,out,ts]=process.argv.slice(2),br=await open(),p=await br.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:+(process.env.SCALE||2/3)}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+D+page); await p.evaluate(()=>seek(0)); await p.evaluate(()=>document.fonts.ready);
for(const t of ts.split(',').map(Number)){await p.evaluate(t=>seek(t),t);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(120);await p.screenshot({path:D+`look1/${out}-${t}.png`})} await br.close(); console.log(out,'done');
