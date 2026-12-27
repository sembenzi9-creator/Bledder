/* Maakt de extra foto's van de naamketting: node maak_ketting.cjs <map met grote druppels> <uitvoermap>
   Tekent met de ketting van de productpagina zelf (dist/site), dus vorm en letters zijn overal gelijk. Bouw eerst de preview. */
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [druppels, uit] = process.argv.slice(2); const root = path.join(__dirname, '../dist/site');
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; const f = p.startsWith('/groot/') ? path.join(druppels, p.slice(7)) : path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': mime[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
/* x, y: plek van het oogje waar naam, ketting en steen samenkomen, op een vlak van 900 x 900. s: grootte. */
const FOTO = {
  'ketting-dichtbij': { zon: '30% 20%', kettingen: [{ naam: 'Noor', maand: 3, metaal: 'gold', x: 545, y: 470, s: 1.22 }] },
  'ketting-goud-en-zilver': { zon: '60% 50%', kettingen: [{ naam: 'Lotte', maand: 6, metaal: 'silver', x: 246, y: 590, s: .60 }, { naam: 'Emma', maand: 10, metaal: 'gold', x: 694, y: 590, s: .60 }] },
  'ketting-drie-namen': { zon: '20% 80%', kettingen: [{ naam: 'Oma', maand: 9, metaal: 'gold', x: 172, y: 510, s: .44 }, { naam: 'Sophie', maand: 7, metaal: 'gold', x: 486, y: 610, s: .44 }, { naam: 'Mila', maand: 5, metaal: 'gold', x: 800, y: 510, s: .44 }] },
  'ketting-stenen': { zon: '80% 10%', kaart: true },
};
(async () => {
  await new Promise((r) => srv.listen(0, r)); fs.mkdirSync(uit, { recursive: true }); const b = await chromium.launch(); const alleen = process.env.ALLEEN;
  await Promise.all(Object.entries(FOTO).filter(([n]) => !alleen || alleen.split(',').includes(n)).map(async ([naam, foto]) => {
    const pg = await (await b.newContext({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })).newPage(); pg.on('pageerror', (e) => console.log(naam, e.message));
    await pg.goto(`http://localhost:${srv.address().port}/d/11/`); await pg.waitForSelector('html[data-ready]'); await pg.evaluate(() => window.__go('/products/naamketting-met-geboortesteen')); await pg.waitForSelector('.lux__stage [data-necklace]');
    await pg.evaluate(async (foto) => {
      await Promise.all([document.fonts.load('100px Sacramento'), document.fonts.load('30px Marcellus'), document.fonts.load('20px Cabin')]);
      const doek = document.createElement('div'); doek.id = 'doek'; doek.className = 'stage'; doek.style.cssText = `position:fixed;left:0;top:0;width:900px;height:900px;z-index:99999;overflow:hidden;background-size:190%;background-position:${foto.zon}`;
      const zon = document.querySelector('.stage__sun').cloneNode(); zon.style.animation = 'none'; doek.append(zon);
      const bron = document.querySelector('.lux__stage [data-necklace]'); let nr = 0;
      for (const k of foto.kettingen || []) {
        document.dispatchEvent(new CustomEvent('name:use', { detail: { name: k.naam, month: String(k.maand), metal: k.metaal } })); await new Promise((r) => setTimeout(r, 150));
        const uid = bron.querySelector('[id^="g-"]').id.slice(2); const t = document.createElement('div'); t.innerHTML = bron.outerHTML.split(`-${uid}`).join(`-k${nr += 1}`); const svg = t.firstElementChild;
        /* ketting naar boven doortrekken, zodat hij buiten beeld begint */
        svg.querySelectorAll('path').forEach((p) => { const d = p.getAttribute('d') || ''; const m = d.match(/^M(-?[\d.]+),-40 C(-?[\d.]+),(-?[\d.]+)/); if (!m) return; const [x, cx, cy] = m.slice(1).map(Number); const l = Math.hypot(x - cx, -40 - cy); p.setAttribute('d', `M${x + ((x - cx) / l) * 900},${-40 + ((-40 - cy) / l) * 900} L${d.slice(1)}`); });
        svg.querySelectorAll('mask, mask rect').forEach((m) => { m.setAttribute('y', -1200); m.setAttribute('height', 2400); m.setAttribute('x', -600); m.setAttribute('width', 2200); });
        svg.querySelectorAll('[data-stone] image').forEach((i) => i.setAttribute('href', `/groot/druppel-${String(k.maand).padStart(2, '0')}.webp`));
        svg.removeAttribute('class'); svg.classList.add('necklace'); svg.style.cssText = `position:absolute;z-index:2;overflow:visible;width:${1000 * k.s}px;height:${1080 * k.s}px;max-width:none;left:${k.x - 560 * k.s}px;top:${k.y - 694 * k.s}px;margin:0`;
        svg.setAttribute('viewBox', '0 0 1000 1080'); doek.append(svg);
      }
      if (foto.kaart) {
        const kaart = document.createElement('div'); kaart.style.cssText = 'position:absolute;inset:0;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);padding:44px 40px 36px;text-align:center;color:#2b211a;place-items:center';
        document.querySelectorAll('[data-wall-month]').forEach((k) => { const n = k.dataset.wallMonth.padStart(2, '0'); const v = document.createElement('div');
          v.innerHTML = `<img src="/groot/druppel-${n}.webp" style="display:block;width:126px;height:168px;margin:0 auto 20px;filter:drop-shadow(3px 5px 3px rgba(74,48,24,.38)) drop-shadow(8px 13px 11px rgba(74,48,24,.24))"><strong style="display:block;font:400 27px/1.1 Marcellus">${k.querySelector('strong').textContent}</strong><span style="display:block;margin-top:5px;font:400 17px/1.2 Cabin;color:#5d5046">${k.querySelector('span').textContent}</span>`; kaart.append(v); });
        doek.append(kaart);
      }
      document.body.append(doek); await Promise.all([...doek.querySelectorAll('img, image')].map((i) => new Promise((r) => { const p = new Image(); p.onload = p.onerror = r; p.src = i.getAttribute('src') || i.getAttribute('href'); })));
    }, foto);
    await pg.waitForTimeout(500); await pg.screenshot({ path: `${uit}/${naam}.png`, clip: { x: 0, y: 0, width: 900, height: 900 } }); console.log(naam);
  }));
  await b.close(); srv.close();
})();
