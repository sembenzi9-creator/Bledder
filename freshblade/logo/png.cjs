// node png.cjs : maakt van elke SVG in deze map een PNG van 2048 x 2048
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2048, height: 2048 }, deviceScaleFactor: 1 });
  for (const n of fs.readdirSync(__dirname).filter((x) => x.endsWith('.svg'))) { await pg.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:2048px;height:2048px}</style>${fs.readFileSync(path.join(__dirname, n), 'utf8')}`); await pg.screenshot({ path: path.join(__dirname, n.replace('.svg', '.png')), omitBackground: true }); }
  await b.close(); })();
