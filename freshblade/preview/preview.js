// Alleen voor het voorbeeld: doet alsof Shopify er is (pagina's wisselen, winkelwagen onthouden).
import { Liquid } from './liquid.js';
import { createSite } from './engine.js';

const get = (u) => fetch(u).then((r) => r.text());
const bundle = document.getElementById('bundle').textContent; const content = await get('../../shared/content.json');
const site = createSite({ Liquid, files: JSON.parse(bundle), content: JSON.parse(content), base: '../../shared/' });
const lines = [];
const main = document.getElementById('main');

const realFetch = window.fetch.bind(window);
const reply = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
window.fetch = async (url, init = {}) => {
  const u = String(url);
  if (!u.startsWith('/cart/')) return realFetch(url, init);
  let sections;
  if (u.startsWith('/cart/add')) {
    sections = init.body.get('sections').split(',');
    const ids = init.body.get('id') ? [init.body.get('id')] : [init.body.get('items[1][id]'), init.body.get('items[0][id]')];
    const properties = {}; for (const [k, v] of init.body) { const m = k.match(/^properties\[(.+)\]$/); if (m && v) properties[m[1]] = v; }
    const key = JSON.stringify(properties);
    ids.map(Number).forEach((id) => { const found = lines.find((l) => l.id === id && JSON.stringify(l.properties || {}) === key); if (found) found.quantity += 1; else lines.unshift({ id, quantity: 1, properties }); });
  } else {
    const b = JSON.parse(init.body); sections = b.sections;
    if (b.quantity <= 0) lines.splice(b.line - 1, 1); else lines[b.line - 1].quantity = b.quantity;
  }
  await new Promise((r) => setTimeout(r, 180));
  return reply({ sections: Object.fromEntries(sections.map((id) => [id, site.sectionById(id, lines)])) });
};
const realReplace = history.replaceState.bind(history);
history.replaceState = (s, t, url) => { if (!String(url).startsWith('/')) realReplace(s, t, url); };

const go = (path, push = true) => {
  const calm = document.documentElement.dataset.motion === 'slow' && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm) { show(path, push); return; }
  const change = window.calmChange = document.startViewTransition(() => show(path, push));
  change.finished.finally(() => { if (window.calmChange === change) window.calmChange = null; });
};
const show = (path, push) => {
  const { html, route } = site.mainHtml(path, lines);
  if (route.variant) {
    const v = site.variantById(route.variant);
    if (v && /\d/.test(v.image)) document.documentElement.dataset.month = monthOf(v);
  }
  main.innerHTML = html;
  main.querySelectorAll('script[src]').forEach((old) => { if (!document.head.querySelector(`script[src="${old.getAttribute('src')}"]`)) { const s = document.createElement('script'); s.src = old.getAttribute('src'); document.head.append(s); } });
  document.body.className = `template-${route.type}`;
  document.querySelectorAll('.header__nav a').forEach((a) => (a.getAttribute('href') === path ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  const anchor = path.split('#')[1];
  if (anchor && document.getElementById(anchor)) document.getElementById(anchor).scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' });
  if (push) { stack.push(path); }
  parent.postMessage({ freshblade: 'route', type: route.type }, '*');
};
const monthOf = (v) => String(Number(v.image.match(/\d+/)[0]));
const stack = ['/'];

const note = (text) => {
  let el = document.getElementById('preview-note');
  if (!el) { el = document.createElement('p'); el.id = 'preview-note'; el.setAttribute('role', 'status'); el.style.cssText = 'position:fixed;left:50%;bottom:20px;translate:-50% 0;z-index:99;margin:0;padding:12px 20px;background:#111;color:#fff;font:500 15px/1.4 system-ui,sans-serif;border-radius:8px;max-width:calc(100% - 32px)'; }
  (document.querySelector('dialog[open]') || document.body).append(el);
  el.textContent = text; clearTimeout(note.t); note.t = setTimeout(() => el.remove(), 3500);
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || a.closest('[data-qty]')) return;
  const href = a.getAttribute('href');
  if (e.defaultPrevented) return;
  if (href.startsWith('#')) { const el = document.getElementById(href.slice(1)); if (el) { e.preventDefault(); el.scrollIntoView(); } return; }
  if (href.startsWith('mailto:')) { e.preventDefault(); note(`Mailen kan straks naar ${href.slice(7)}`); return; }
  if (!href.startsWith('/')) return;
  e.preventDefault(); go(href);
});
document.addEventListener('submit', (e) => {
  if (e.defaultPrevented || e.target.closest('month-form')) return;
  e.preventDefault();
  if (e.target.getAttribute('role') === 'search') { e.target.closest('dialog')?.close(); go(`/search?q=${encodeURIComponent(new FormData(e.target).get('q'))}`); return; }
  note(['contact', 'customer'].includes(e.target.dataset.form) ? 'Dit formulier werkt zodra de winkel op Shopify staat.' : 'Afrekenen werkt zodra de winkel op Shopify staat.');
});
addEventListener('message', (e) => { if (e.data?.freshblade === 'go') go(e.data.path); });
window.__go = go;
document.documentElement.dataset.ready = '';
