// cut.mjs page?query name first last step : one picture per frame, 1280x720, or 1920x1080 with SCALE=1
import fs from 'node:fs'; import { open } from './browser.mjs';
const D=process.cwd()+'/',[page,name,a,b,s='1']=process.argv.slice(2),br=await open(),p=await br.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:+(process.env.SCALE||2/3)}); p.on('pageerror',e=>console.log('ERR',e.message)); fs.mkdirSync(D+'rough/'+name,{recursive:true});
await p.goto('file://'+D+page); await p.evaluate(()=>seek(0)); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(250); const t0=Date.now(); let n=0;
for(let i=+a;i<+b;i+=+s){await p.evaluate(t=>seek(t),i/24);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:D+`rough/${name}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});n++} console.log(name,n,'pictures',((Date.now()-t0)/1000).toFixed(1)+'s'); await br.close();
