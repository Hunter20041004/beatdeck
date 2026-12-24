import { open } from './browser.mjs';
const b=await open(), p=await b.newPage({viewport:{width:1400,height:1400}}); await p.goto('file://'+process.cwd()+'/prints.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(300);
for(const id of await p.evaluate(()=>[...document.querySelectorAll('svg')].map(e=>e.id))) await (await p.$('#'+id)).screenshot({path:`prints/${id}.png`,omitBackground:true}); await b.close();
