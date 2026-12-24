import { open } from './browser.mjs';
const b=await open(), p=await b.newPage({viewport:{width:2400,height:600}}); await p.goto('file://'+process.cwd()+'/stamp.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({path:'prints/stamp.png',omitBackground:true}); await b.close();
