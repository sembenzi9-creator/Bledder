// node render.js <out.png> [query]   e.g. node render.js ad-nl.png "lang=nl"
const {chromium}=require('playwright'),path=require('path');
(async()=>{const[,,out,q='']=process.argv;const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+path.join(__dirname,'ad.html')+'?'+q);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.screenshot({path:out});await b.close();})();
