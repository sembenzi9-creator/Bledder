// npm install && npm run build   (of: node build.mjs <uitvoermap> [ontwerp])   Bouwt per ontwerp een compleet thema en een voorbeeld.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.join(here, '..');
const out = path.resolve(process.argv[2]); const only = process.argv[3];
const tools = here; const imgDir = `${here}/img`; const { Liquid } = await import(pathToFileURL(path.join(tools, 'node_modules/liquidjs/dist/liquid.node.mjs')));
const { createSite } = await import(pathToFileURL(path.join(here, 'engine.mjs')));
const walk = (d, b = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), b) : [path.relative(b, path.join(d, e.name))]));
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const J = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const content = { product: J(`${root}/content/product.json`), menus: J(`${root}/content/menus.json`), pages: J(`${root}/content/pages.json`), shop: J(`${root}/content/shop.json`), extra: [J(`${root}/content/ketting.json`), J(`${root}/content/tennis.json`)] };
// "live": hetzelfde thema, maar met de producten zoals ze nu in de winkel staan en zonder menu's en pagina's die er nog niet zijn
const live = process.argv[4] === 'live';
const names = new Map([content.product, ...content.extra].map((q) => [q.handle, q.live_handle]));
const toLive = (v, key) => {
  if (Array.isArray(v)) return v.map((x) => toLive(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toLive(x, k)]));
  if (typeof v !== 'string') return v;
  if (names.has(v)) return names.get(v);
  if (v.startsWith('shopify://products/')) return `shopify://products/${names.get(v.slice(19)) || v.slice(19)}`;
  if (v.startsWith('shopify://collections/')) return '#kies-je-maand';
  return key === 'menu' ? '' : v;
};
if (live) {
  for (const q of [content.product, ...content.extra]) { q.handle = q.live_handle; q.title = q.live_title; delete q.template_suffix; }
  content.menus = {}; content.pages = { contact: content.pages.contact }; content.live = true;
}
const shared = `${out}/site/shared`; fs.mkdirSync(`${shared}/img`, { recursive: true });
fs.writeFileSync(`${shared}/content.json`, JSON.stringify(content));
cp(path.join(tools, 'node_modules/liquidjs/dist/liquid.browser.mjs'), `${shared}/liquid.js`);
cp(`${here}/engine.mjs`, `${shared}/engine.js`);
for (const f of fs.readdirSync(imgDir).filter((x) => x.endsWith('.webp'))) cp(`${imgDir}/${f}`, `${shared}/img/${f}`);
for (const slug of fs.readdirSync(`${root}/designs`).sort()) {
  if (only && !slug.startsWith(only)) continue;
  const dir = `${root}/designs/${slug}`; const d = J(`${dir}/design.json`); const theme = `${out}/themes/${slug}`;
  fs.rmSync(theme, { recursive: true, force: true });
  for (const f of walk(`${root}/base`)) cp(`${root}/base/${f}`, `${theme}/${f}`);
  for (const f of walk(dir)) if (f !== 'design.json') cp(`${dir}/${f}`, `${theme}/${f}`);
  // letters
  let css = '';
  for (const f of d.fonts) {
    const src = `${tools}/node_modules/${f.file}`; const name = path.basename(src).replace(/-latin.*$/, '') + (f.style ? `-${f.style}` : '') + (f.suffix || '') + '.woff2';
    cp(src, `${theme}/assets/${name}`);
    css += `  @font-face { font-family: "${f.family}"; src: url("{{ '${name}' | asset_url }}") format("woff2"); font-weight: ${f.weight}; font-style: ${f.style || 'normal'}; font-display: swap;${f.range ? ` unicode-range: ${f.range};` : ''} }\n`;
  }
  css += `  :root { --display: ${d.display}; --body: ${d.body}; }\n`;
  fs.writeFileSync(`${theme}/snippets/brand-fonts.liquid`, css);
  // instellingen per ontwerp
  const sp = `${theme}/config/settings_data.json`; const sd = J(sp); Object.assign(sd.current, d.settings || {}); sd.presets = { Standaard: { ...sd.current } }; fs.writeFileSync(sp, JSON.stringify(sd, null, 2));
  const ss = `${theme}/config/settings_schema.json`; const sch = J(ss); sch[0].theme_name = `Mois & Moi ${d.name}`.slice(0, 25); fs.writeFileSync(ss, JSON.stringify(sch, null, 2));
  if (d.index) {
    const ip = `${theme}/templates/index.json`; const ix = J(ip);
    for (const [id, set] of Object.entries(d.index.settings || {})) Object.assign(ix.sections[id].settings, set);
    for (const [id, sec] of Object.entries(d.index.sections || {})) ix.sections[id] = { ...ix.sections[id], ...sec };
    if (d.index.order) ix.order = d.index.order;
    fs.writeFileSync(ip, JSON.stringify(ix, null, 2));
  }
  if (live) for (const f of walk(theme)) if (/^(templates|sections|config)\/.*\.json$/.test(f) && !f.endsWith('schema.json')) fs.writeFileSync(`${theme}/${f}`, JSON.stringify(toLive(J(`${theme}/${f}`)), null, 2));
  // voorbeeld
  const files = {}; for (const f of walk(theme)) if (/\.(liquid|json)$/.test(f)) files[f] = fs.readFileSync(`${theme}/${f}`, 'utf8');
  const site = createSite({ Liquid, files, content, base: '../../shared/' });
  const web = `${out}/site/d/${slug.slice(0, 2)}`; fs.rmSync(web, { recursive: true, force: true }); fs.mkdirSync(`${web}/assets`, { recursive: true });
  const key = `fb-mnd-${slug.slice(0, 2)}`;
  let html = site.page('/').replaceAll("'fb-month'", `'${key}'`).replace('%%HEAD%%', '<script type="module" src="../../shared/preview.js"></script>').replace(/<title>[^<]*<\/title>/, `<title>${d.name}</title>`).replace(/<link rel="canonical"[^>]*>/, '');
  const asset = (n) => fs.readFileSync(`${theme}/assets/${n}`, 'utf8');
  html = html.replace('<link rel="stylesheet" href="assets/theme.css">', () => `<style>${asset('theme.css')}</style>`).replace('<link rel="stylesheet" href="assets/design.css">', () => `<style>${asset('design.css')}</style>`)
    .replace('<script src="assets/theme.js" defer></script>', '').replace('</body>', () => `<script type="application/json" id="bundle">${JSON.stringify(files).replace(/</g, '\\u003c')}</script><script>${asset('theme.js').replace("'fb-month'", `'${key}'`)}</script></body>`);
  if (/href="assets\/(theme|design)|src="assets\/theme/.test(html)) throw new Error('niet alles ingevoegd');
  fs.writeFileSync(`${web}/index.html`, html);
  for (const f of walk(`${theme}/assets`)) if (f.endsWith('.woff2') || /^(lach-|pols-|bord-|druppel-|podium|zonlicht|foto-|groot-|sluiting|belofte-|zandgolven|tennis-)/.test(f) || (f.endsWith('.js') && f !== 'theme.js')) cp(`${theme}/assets/${f}`, `${web}/assets/${f}`);
  // filmpjes staan in Shopify bij Bestanden, niet in het thema
  if (fs.existsSync(`${root}/fotos/films`)) for (const f of walk(`${root}/fotos/films`)) if (/\.(mp4|webp)$/.test(f) && slug.startsWith('11')) cp(`${root}/fotos/films/${f}`, `${web}/assets/${f}`);
  // elke pagina één keer renderen zodat fouten nu opvallen
  for (const p of ['/products/x', `/products/x?variant=${content.product.variants[0].id}`, '/collections/x', '/cart', '/search', `/products/${content.extra[0].handle}`, `/products/${content.extra[1].handle}`, `/products/${content.extra[1].handle}?variant=${content.extra[1].variants[5].id}`, '/404', '/policies/privacy-policy', ...Object.keys(content.pages).map((x) => `/pages/${x}`)]) site.mainHtml(p, [{ id: content.product.variants[0].id, quantity: 2 }]);
  site.sectionById('cart-drawer', [{ id: content.product.variants[1].id, quantity: 1 }]);
  console.log('ok', slug);
}
fs.copyFileSync(`${here}/preview.js`, `${shared}/preview.js`); fs.copyFileSync(`${here}/gallery.html`, `${out}/site/index.html`);
