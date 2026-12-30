// Builds every shop into a complete Shopify theme: node build.mjs <output folder>
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import english from './designs.mjs'; import dutch from './designs-nl.mjs';
const designs = [...english, ...dutch.map((d) => ({ ...d, nl: true }))];
const here = path.dirname(fileURLToPath(import.meta.url)), core = path.join(here, '../wakezy-theme');
const out = path.resolve(process.argv[2] || path.join(here, 'dist')), only = process.argv[3];
const dirs = ['layout', 'config', 'locales', 'assets', 'sections', 'snippets', 'templates'];
for (const d of designs) {
  if (only && !d.slug.includes(only)) continue;
  const t = path.join(out, d.slug); fs.rmSync(t, { recursive: true, force: true });
  for (const x of dirs) fs.cpSync(path.join(core, x), path.join(t, x), { recursive: true });
  const write = (f, s) => fs.writeFileSync(path.join(t, f), typeof s === 'string' ? s : JSON.stringify(s, null, 2));
  const schema = JSON.parse(fs.readFileSync(path.join(t, 'config/settings_schema.json'), 'utf8')); schema[0].theme_name = d.theme || `Wakezy ${d.name}`;
  if (!d.core) {
    for (const s of schema.find((g) => g.name === 'Colors').settings) s.default = d.colors[s.id.replace('color_', '')];
    write('config/settings_data.json', { current: { ...Object.fromEntries(Object.entries(d.colors).map(([k, c]) => ['color_' + k, c])), logo_width: 120, ...d.settings } });
    fs.readdirSync(path.join(t, 'assets')).filter((f) => f.startsWith('barlow')).forEach((f) => fs.rmSync(path.join(t, 'assets', f)));
    const face = d.fonts.map((f) => { fs.copyFileSync(path.join(here, 'fonts', `${f.file}-normal.woff2`), path.join(t, 'assets', `${f.file}.woff2`)); return `@font-face{font-family:"${f.family}";font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ''}font-display:swap;src:url({{ '${f.file}.woff2' | asset_url }}) format("woff2")}`; });
    write('snippets/fonts.liquid', `{% style %}\n${face.join('\n')}\n:root{--head:${d.head};--body:${d.body};--head-w:${d.headWeight}}\n{% endstyle %}\n`);
    fs.copyFileSync(path.join(here, 'styles', d.slug + '.css'), path.join(t, 'assets/design.css'));
    if (d.nl) fs.writeFileSync(path.join(t, 'assets/design.css'), fs.readFileSync(path.join(here, 'styles/palette.css'), 'utf8') + fs.readFileSync(path.join(here, 'styles', d.slug + '.css'), 'utf8'));
    if (d.tube === 'dark') fs.copyFileSync(path.join(here, 'assets/hero-tube-dark.webp'), path.join(t, 'assets/hero-tube.webp'));
    if (d.nl) {
      // Dutch is the shop's main language, and these shops bring their own photos
      fs.renameSync(path.join(t, 'locales/nl.json'), path.join(t, 'locales/nl.default.json')); fs.renameSync(path.join(t, 'locales/en.default.json'), path.join(t, 'locales/en.json'));
      fs.readdirSync(path.join(t, 'assets')).filter((f) => /^(serum-|hero-tube)/.test(f)).forEach((f) => fs.rmSync(path.join(t, 'assets', f)));
      fs.cpSync(path.join(here, 'assets/nl'), path.join(t, 'assets'), { recursive: true });
      if (d.assets) fs.cpSync(path.join(here, 'assets', d.assets), path.join(t, 'assets'), { recursive: true });
      for (const f of ['tiles', 'story', 'fact-sheet']) fs.rmSync(path.join(t, `sections/${f}.liquid`));
      const product = JSON.parse(fs.readFileSync(path.join(t, 'templates/product.json'), 'utf8')); product.sections.steps.settings.heading = 'Zo gebruik je het'; product.sections.related.settings.heading = 'Meer uit de shop'; write('templates/product.json', product);
      const pass = JSON.parse(fs.readFileSync(path.join(t, 'templates/password.json'), 'utf8')); pass.sections.main.settings.text = 'We gaan bijna open.'; write('templates/password.json', pass);
    }
    const unfold = (from) => { const sections = {}; for (const [k, { blocks, block_type, list, ...s }] of Object.entries(from)) sections[k] = list ? { ...s, blocks: Object.fromEntries(list.map((b, i) => [`b${i + 1}`, b])), block_order: list.map((b, i) => `b${i + 1}`) } : blocks ? { ...s, blocks: Object.fromEntries(Object.entries(blocks).map(([b, [label, value]]) => [b, { type: block_type, settings: { label, value } }])), block_order: Object.keys(blocks) } : s; return { sections, order: Object.keys(sections) }; };
    write('templates/index.json', unfold(d.home));
    if (d.product) write(`templates/product.${d.product.suffix}.json`, unfold(d.product.sections));
  }
  write('config/settings_schema.json', schema);
  const zip = path.join(here, 'zips', `wakezy-${d.slug}.zip`); fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-qr', zip, ...dirs], { cwd: t });
}
console.log('built into', out);
