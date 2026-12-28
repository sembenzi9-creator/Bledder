// Rendert het echte Shopify-thema (Liquid) buiten Shopify, met de productgegevens van freshblade.nl.
// Wordt gebruikt door build.mjs (Node) en door preview.js (browser).
const strip = (s) => s.replace(/^\s*\/\*[\s\S]*?\*\//, '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);

export function createSite({ Liquid, Tokenizer, files, content, base }) {
  const settingsData = JSON.parse(strip(files['config/settings_data.json'])).current;
  const settingsSchema = JSON.parse(files['config/settings_schema.json']);
  const locale = JSON.parse(files['locales/nl.default.json']);
  const settings = {};
  settingsSchema.forEach((g) => (g.settings || []).forEach((s) => { if (s.id) settings[s.id] = settingsData[s.id] ?? s.default ?? null; }));

  const themeProducts = settingsSchema.flatMap((g) => g.settings || []).filter((s) => s.type === 'product').map((s) => s.id);
  const image = (name, alt = '') => name && ({
    __img: name, src: name, alt, id: name,
    width: /^armband/.test(name) ? 1200 : 1588, height: /^armband/.test(name) ? 1380 : 1588,
    aspect_ratio: /^armband/.test(name) ? 0.87 : 1,
  });
  const imgUrl = (v) => {
    if (v?.__url) return v.__url;
    const i = v?.__img || v?.preview_image?.__img || v?.featured_image?.__img || (typeof v === 'string' ? v : '');
    return i ? `${base}img/${i.replace(/\.(png|jpg)$/, '.webp')}` : '';
  };

  // --- winkelgegevens ---
  const make = (p) => {
  const product = { id: p.id, title: p.title, handle: p.handle, url: `/products/${p.handle}`, type: '', vendor: content.shop.name, object_type: 'product',
    options: p.options, description: '', template_suffix: p.template_suffix || '', has_only_default_variant: false, price_varies: false, available: true };
  product.variants = p.variants.map((v) => ({ ...v, featured_image: { ...image(v.image, ''), attached_to_variant: true }, featured_media: { id: v.image, media_type: 'image', preview_image: image(v.image, '') }, compare_at_price: v.compare_at_price || null, url: `${product.url}?variant=${v.id}`, product }));
  product.price = product.price_min = product.variants[0].price;
  product.selected_or_first_available_variant = product.variants.find((v) => v.available) || product.variants[0];
  const eigen = [...new Set(p.variants.map((v) => v.image))];  // in Shopify staat elke foto er een keer in
  product.media = [...product.variants.filter((v, i) => p.variants.findIndex((x) => x.image === p.variants[i].image) === i).map((v) => ({ id: v.image, media_type: 'image', alt: '', preview_image: v.featured_image })),
    ...p.extra_images.filter((n) => !eigen.includes(n)).map((n) => ({ id: n, media_type: 'image', alt: product.title, preview_image: image(n) }))];
  product.featured_image = image(p.extra_images[0]);
  return product; };
  const product = make(content.product);
  const products = [product, ...(content.extra || []).map(make)];
  themeProducts.forEach((id) => { settings[id] = products.find((q) => q.handle === settings[id]) || null; });
  const variantById = (id) => products.flatMap((q) => q.variants).find((v) => String(v.id) === String(id));
  const collection = { title: 'Toi et Moi armbanden', handle: 'toi-et-moi-armbanden', url: '/collections/toi-et-moi-armbanden', description: '<p>Twaalf maanden, twaalf kleurenparen. Welke geboortestenen zijn van jou?</p>', products: [product], products_count: 1, sort_options: [] };
  const linklists = Object.fromEntries(Object.entries(content.menus).map(([h, l]) => [h, { handle: h, links: l.map(([title, url]) => ({ title, url })) }]));
  const pages = Object.fromEntries(Object.entries(content.pages).map(([h, x]) => [h, { ...x, handle: h, url: `/pages/${h}` }]));
  const shop = { name: content.shop.name, url: '/', description: '', customer_accounts_enabled: false, policies: [{ title: 'Privacybeleid', url: '/policies/privacy-policy' }], enabled_payment_types: [], money_format: '€{{amount_with_comma_separator}}' };
  const routes = { root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', cart_change_url: '/cart/change', account_url: '/account', search_url: '/search', all_products_collection_url: collection.url };

  // --- Liquid ---
  const engine = new Liquid({ templates: Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith('snippets/')).map(([k, v]) => [k.slice(9, -7), v])), relativeReference: false, strictFilters: true });
  const money = (c) => `€${(Math.round(c) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  const t = (key, ...args) => {
    const vars = Object.fromEntries(args.filter(Array.isArray));
    let v = String(key).split('.').reduce((o, k) => o?.[k], locale);
    if (v && typeof v === 'object') v = vars.count === 1 ? v.one : v.other;
    if (v == null) throw new Error(`Vertaling mist: ${key}`);
    return v.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => esc(vars[k]));
  };
  const F = {
    t, money, money_without_currency: (c) => money(c).slice(1), money_without_trailing_zeros: (c) => money(c).replace(/,00$/, ""),
    image_url: imgUrl,
    image_tag: (src, ...a) => { const o = Object.fromEntries(a.filter(Array.isArray)); return `<img src="${src}" alt="${esc(o.alt || '')}" loading="${o.loading || 'lazy'}"${o.class ? ` class="${o.class}"` : ''} width="1588" height="1588">`; },
    asset_url: (n) => (/^(steen-\d|armband-\d|ketting-(goud|zilver)\.)/.test(n) ? `${base}img/${n}` : `assets/${n}`),
    stylesheet_tag: (u) => `<link rel="stylesheet" href="${u}">`,
    placeholder_svg_tag: (n, c = '') => `<svg class="${c}" viewBox="0 0 10 10"></svg>`,
    structured_data: () => '{}', payment_button: () => '', payment_type_svg_tag: () => '', font_face: () => '', format_code: (x) => x, default_errors: () => '', time_tag: (x) => x, handleize: (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  };
  Object.entries(F).forEach(([k, f]) => engine.registerFilter(k, f));

  const raw = (name, wrap) => engine.registerTag(name, {
    parse(token, rest) { this.body = []; const s = this.liquid.parser.parseStream(rest); s.on(`tag:end${name}`, () => s.stop()).on('template', (x) => this.body.push(x)).on('end', () => { throw new Error(`${name} niet gesloten`); }); s.start(); },
    * render(ctx, emitter) { emitter.write(wrap[0]); yield this.liquid.renderer.renderTemplates(this.body, ctx, emitter); emitter.write(wrap[1]); },
  });
  raw('style', ['<style>', '</style>']);
  engine.registerTag('schema', { parse(token, rest) { let x; while ((x = rest.shift())) if (x.name === 'endschema') return; }, render() {} });
  engine.registerTag('form', {
    parse(token, rest) { this.args = token.args; this.body = []; const s = this.liquid.parser.parseStream(rest); s.on('tag:endform', () => s.stop()).on('template', (x) => this.body.push(x)); s.start(); },
    * render(ctx, emitter) {
      const type = this.args.match(/'(\w+)'/)[1]; const attr = (n) => (this.args.match(new RegExp(`${n}:\\s*'([^']*)'`)) || [])[1];
      const action = { product: '/cart/add', contact: '/contact', customer: '/contact', storefront_password: '/password' }[type];
      emitter.write(`<form method="post" action="${action}" accept-charset="UTF-8"${attr('id') ? ` id="${attr('id')}"` : ''}${attr('class') ? ` class="${attr('class')}"` : ''}${attr('novalidate') ? ' novalidate' : ''} data-form="${type}">`);
      ctx.push({ form: { errors: null } }); yield this.liquid.renderer.renderTemplates(this.body, ctx, emitter); ctx.pop(); emitter.write('</form>');
    },
  });
  engine.registerTag('paginate', {
    parse(token, rest) { this.body = []; const s = this.liquid.parser.parseStream(rest); s.on('tag:endpaginate', () => s.stop()).on('template', (x) => this.body.push(x)); s.start(); },
    * render(ctx, emitter) { ctx.push({ paginate: { pages: 1, current_page: 1 } }); yield this.liquid.renderer.renderTemplates(this.body, ctx, emitter); ctx.pop(); },
  });

  // --- secties ---
  const schemas = {};
  const schemaOf = (type) => schemas[type] ??= JSON.parse(files[`sections/${type}.liquid`].match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/)[1]);
  const link = (u) => (u ? String(u).replace(/^shopify:\/\//, '/') : u);
  const resolve = (defs = [], values = {}) => {
    const out = {};
    for (const d of defs) {
      if (!d.id) continue;
      let v = values[d.id] ?? d.default ?? null;
      if (v != null && v !== '') {
        if (d.type === 'image_picker') v = image(v.replace('shopify://shop_images/', ''));
        else if (d.type === 'video') { const n = v.replace('shopify://files/videos/', ''); v = { alt: '', preview_image: { __url: `assets/${n.replace('.mp4', '.webp')}`, width: 720, height: 1280 }, sources: [{ format: 'm3u8', mime_type: 'application/x-mpegURL', url: 'leeg', width: 720, height: 1280 }, { format: 'mp4', mime_type: 'video/mp4', url: 'te-klein', width: 270, height: 480 }, { format: 'mp4', mime_type: 'video/mp4', url: `assets/${n}`, width: 720, height: 1280 }] }; }
        else if (d.type === 'product') v = products.find((q) => q.handle === v) || null;
        else if (d.type === 'collection') v = collection;
        else if (d.type === 'link_list') v = linklists[v] || { links: [] };
        else if (d.type === 'url') v = link(v);
      }
      out[d.id] = v;
    }
    return out;
  };
  const tpl = {};
  const sectionHtml = (type, id, conf, globals) => {
    const schema = schemaOf(type);
    const blocks = (conf.block_order || []).filter((bid) => !conf.blocks[bid].disabled).map((bid) => { const b = conf.blocks[bid]; return { id: bid, type: b.type, shopify_attributes: '', settings: resolve(schema.blocks?.find((x) => x.type === b.type)?.settings, b.settings) }; });
    const section = { id, settings: resolve(schema.settings, conf.settings), blocks };
    const parsed = tpl[type] ??= engine.parse(files[`sections/${type}.liquid`], undefined);
    const html = engine.renderSync(parsed, { ...globals, section }, { globals });
    return `<div id="shopify-section-${id}" class="shopify-section section-${type}">${html}</div>`;
  };
  /* Doet de automatische Setkorting van Shopify na: vanaf twee armbanden de helft van de setkorting per armband */
  const setkorting = (items) => {
    const mee = items.filter((i) => settings.month_product && i.product.handle === settings.month_product.handle); const off = (settings.set_off || 0) * 50;
    if (off && mee.reduce((a, i) => a + i.quantity, 0) >= 2) mee.forEach((i) => { i.final_line_price -= off * i.quantity; i.line_level_discount_allocations = [{ amount: off * i.quantity, discount_application: { title: 'Setkorting' } }]; });
  };
  const cartObject = (lines) => {
    const items = lines.map((l, index) => { const v = variantById(l.id); return { index, quantity: l.quantity, product: v.product, variant: v, properties: Object.entries(l.properties || {}), title: v.title, url: v.url, image: v.featured_image, original_line_price: v.price * l.quantity, final_line_price: v.price * l.quantity, line_level_discount_allocations: [], url_to_remove: '#' }; });
    setkorting(items);
    return { items, item_count: items.reduce((a, b) => a + b.quantity, 0), total_price: items.reduce((a, b) => a + b.final_line_price, 0), cart_level_discount_applications: [], currency: { iso_code: 'EUR' } };
  };
  const searchFor = (q) => { const hits = q ? products.filter((x) => `${x.title} ${x.variants.map((v) => v.title)}`.toLowerCase().includes(q.toLowerCase())) : []; return { performed: !!q, terms: q || '', results: hits, results_count: hits.length }; };
  const globalsFor = (route, lines) => ({
    settings, shop, routes, linklists, pages, product: route.type === 'product' ? route.product : undefined, collection: route.type === 'collection' ? collection : undefined,
    page: route.page, cart: cartObject(lines), search: searchFor(route.q), collections: [collection],
    page_title: route.title, page_description: '', canonical_url: '', request: { page_type: route.type, locale: { iso_code: 'nl' }, design_mode: false }, template: { name: route.type },
  });
  const routeOf = (path) => {
    const [clean, query = ''] = path.replace(/#.*/, '').split('?');
    if (clean === '/' || clean === '') return { type: 'index', template: 'index', title: shop.name };
    if (clean.startsWith('/products/')) { const q = products.find((x) => clean === x.url) || product; const own = `product.${q.template_suffix || new URLSearchParams(query).get('view') || ''}`; return { type: 'product', product: q, template: files[`templates/${own}.json`] ? own : 'product', title: q.title, variant: new URLSearchParams(query).get('variant') }; }
    if (clean.startsWith('/collections')) return { type: 'collection', template: 'collection', title: collection.title };
    if (clean === '/cart') return { type: 'cart', template: 'cart', title: 'Winkelwagen' };
    if (clean === '/search') return { type: 'search', template: 'search', title: 'Zoeken', q: new URLSearchParams(query).get('q') };
    if (clean.startsWith('/policies/')) return { type: 'page', template: 'page', title: 'Beleid', page: { title: clean.includes('privacy') ? 'Privacybeleid' : 'Algemene voorwaarden', content: '<p>Deze tekst komt straks uit Shopify, bij Instellingen en dan Beleid.</p>' } };
    const pg = pages[clean.replace('/pages/', '')];
    if (pg) return { type: 'page', template: pg.template_suffix ? `page.${pg.template_suffix}` : 'page', title: pg.title, page: pg };
    return { type: '404', template: '404', title: 'Niet gevonden' };
  };
  const mainHtml = (path, lines) => {
    const route = routeOf(path);
    const product = route.product || products[0]; const chosen = route.variant && product.variants.find((v) => String(v.id) === route.variant);
    product.selected_variant = chosen || null;
    product.selected_or_first_available_variant = chosen || product.variants[0];
    const g = globalsFor(route, lines);
    const j = JSON.parse(strip(files[`templates/${route.template}.json`]));
    const html = j.order.filter((id) => !j.sections[id].disabled).map((id) => sectionHtml(j.sections[id].type, `t__${id}`, j.sections[id], g)).join('');
    product.selected_variant = null;
    return { html, route };
  };
  const group = (name, lines) => {
    const j = JSON.parse(files[`sections/${name}.json`]); const g = globalsFor({ type: 'index', title: shop.name }, lines);
    return j.order.map((id) => sectionHtml(j.sections[id].type, id, j.sections[id], g)).join('');
  };
  const sectionById = (id, lines) => (id === 'cart-drawer' ? sectionHtml('cart-drawer', id, {}, globalsFor({ type: 'index' }, lines))
    : sectionHtml('main-cart', id, {}, globalsFor({ type: 'cart' }, lines)));

  const page = (path) => {
    const { html, route } = mainHtml(path, []);
    let layout = files['layout/theme.liquid'];
    layout = layout.replace("{% sections 'header-group' %}", '%%HEADER%%').replace("{% sections 'footer-group' %}", '%%FOOTER%%').replace("{% section 'cart-drawer' %}", '%%DRAWER%%').replace('{{ content_for_header }}', '%%HEAD%%').replace('{{ content_for_layout }}', '%%MAIN%%');
    const g = globalsFor(route, []);
    const fill = { '%%HEADER%%': group('header-group', []), '%%FOOTER%%': group('footer-group', []), '%%DRAWER%%': sectionById('cart-drawer', []), '%%MAIN%%': html };
    return engine.renderSync(engine.parse(layout), g, { globals: g }).replace(/%%(HEADER|FOOTER|DRAWER|MAIN)%%/g, (m) => fill[m]);
  };
  return { page, mainHtml, sectionById, cartObject, product, variantById, routeOf };
}
