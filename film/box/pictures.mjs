// The lettered lids, and the small text in the corners of the two pages. From the film folder: node box/pictures.mjs
import { open } from '../browser.mjs'; const D=process.cwd()+'/', b=await open(), p=await b.newPage({viewport:{width:1400,height:1400}});
await p.goto('file://'+D+'box/lids.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(300);
for(const id of await p.evaluate(()=>[...document.querySelectorAll('svg')].map(e=>e.id))) await (await p.$('#'+id)).screenshot({path:`${D}prints/${id}.png`,omitBackground:true});
await p.setViewportSize({width:1280,height:720});
for(const [f,c,t,s,n] of [['o-cups','#FFF3D6','手搖飲市場','資料來源：經濟部','3 / 9'],['o-ball','#FFFFFF','12 強冠軍賽','','2 / 8']]){await p.goto('file://'+D+'box/over.html?'+new URLSearchParams({c,t,s,n}));await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${D}box/${f}.png`,omitBackground:true})} await b.close();
