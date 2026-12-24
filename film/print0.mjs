import { open } from './browser.mjs';
const D=process.cwd()+'/',b=await open(),p=await b.newPage({viewport:{width:1400,height:1400}}); await p.goto('file://'+D+'prints0.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(300); await (await p.$('#main0')).screenshot({path:D+'prints/main0.png',omitBackground:true}); await b.close();
