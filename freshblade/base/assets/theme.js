/* Mois & Moi: maandkiezer, winkelwagen en menu. Geen bibliotheken nodig. */
(() => {
  const root = document.documentElement;
  const T = () => JSON.parse(document.getElementById('theme-data').textContent);
  const KEY = 'fb-month';

  const setMonth = (month, source) => {
    if (!month || root.dataset.month === month && source === undefined) return;
    root.dataset.month = month;
    try { localStorage.setItem(KEY, month); } catch (e) {}
    document.dispatchEvent(new CustomEvent('month:change', { detail: { month, source } }));
  };
  document.addEventListener('month:pick', (e) => setMonth(e.detail.month, e.detail.source));
  const savedMonth = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };

  const current = (el, on) => { if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); };

  /* Rustige overgangen: alleen als het ontwerp data-motion="slow" op <html> zet */
  const calm = () => root.dataset.motion === 'slow' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slow = (part = 1) => (parseFloat(getComputedStyle(root).getPropertyValue('--slow')) || 1000) * part;
  const fadeIn = (el) => { if (calm()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow(0.8), easing: 'ease' }); };
  const write = (el, text) => { if (el.textContent !== text) { el.textContent = text; fadeIn(el); } };

  /* De oude foto blijft liggen tot de nieuwe er langzaam overheen is gekomen */
  const crossfade = async (img, swap) => {
    const box = img.getBoundingClientRect();
    if (!calm() || !img.complete || !box.width || box.bottom < 0 || box.top > innerHeight) { swap(); return false; }
    const old = img.cloneNode();
    old.removeAttribute('srcset');
    old.src = img.currentSrc || img.src;
    old.alt = '';
    old.setAttribute('aria-hidden', 'true');
    old.className = 'is-old';
    Object.assign(old.style, { position: 'absolute', zIndex: -1, left: `${img.offsetLeft}px`, top: `${img.offsetTop}px`, width: `${img.offsetWidth}px`, height: `${img.offsetHeight}px`, opacity: getComputedStyle(img).opacity });
    img.before(old);
    img.getAnimations().forEach((a) => a.cancel());
    swap();
    const turn = img.turn = (img.turn || 0) + 1;
    img.style.opacity = 0;
    await Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
    if (img.turn === turn) {
      img.style.opacity = '';
      img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow(), easing: 'ease-in-out' });
    }
    old.animate([{ opacity: old.style.opacity }, { opacity: old.style.opacity, offset: 0.6 }, { opacity: 0 }], { duration: slow(1.15), fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
    return true;
  };

  const showImage = (holder, variant) => {
    const img = holder && holder.querySelector('img:not(.is-old)');
    if (!img || !variant.image || img.getAttribute('src') === variant.image) return;
    crossfade(img, () => {
      img.removeAttribute('srcset');
      img.src = variant.image;
      img.alt = variant.alt;
    });
    holder.classList.remove('is-new');
    void holder.offsetWidth;
    holder.classList.add('is-new');
  };

  /* Bedrag in centen volgens de valuta-instelling van de winkel */
  const money = (cents) => T().money.replace(/<[^>]+>/g, '').replace(/\{\{\s*(\w+)\s*\}\}/, (_, key) => {
    const noDecimals = key.includes('no_decimals');
    const comma = key.includes('comma');
    const [whole, part] = (cents / 100).toFixed(noDecimals ? 0 : 2).split('.');
    return whole.replace(/\B(?=(\d{3})+$)/g, comma ? '.' : ',') + (part ? (comma ? ',' : '.') + part : '');
  });

  class MonthForm extends HTMLElement {
    connectedCallback() {
      if (this.variants) return;
      this.variants = JSON.parse(this.querySelector('[data-variants]').textContent);
      this.addEventListener('change', (e) => {
        if (e.target.name === 'id') this.show(e.target.value, true);
        if (e.target.name === 'second') this.render(this.current);
        if (e.target.matches('[data-set]')) this.toggleSet(e.target.value === '2');
      });
      this.addEventListener('click', (e) => {
        const thumb = e.target.closest('[data-thumb]');
        if (thumb) this.thumb(thumb);
      });
      this.addEventListener('submit', (e) => { e.preventDefault(); this.add(e.target); });
      this.onMonth = (e) => {
        if (e.detail.source === this) return;
        const v = this.variants.find((x) => x.month === e.detail.month);
        if (v) this.pick(v);
      };
      document.addEventListener('month:change', this.onMonth);

      const field = this.field();
      const start = this.variants.find((x) => String(x.id) === (field && field.value));
      const saved = this.hasAttribute('data-explicit') ? null : this.variants.find((x) => x.month && x.month === (savedMonth() || root.dataset.month));
      if (saved) this.pick(saved);
      else if (start) { this.render(start); setMonth(start.month, this); }
    }
    disconnectedCallback() { document.removeEventListener('month:change', this.onMonth); }
    field() { return this.querySelector('[name="id"]:checked') || this.querySelector('select[name="id"], input[type="hidden"][name="id"]'); }
    pick(v) {
      const radio = this.querySelector(`input[name="id"][value="${v.id}"]`);
      if (radio) radio.checked = true;
      this.render(v);
    }
    /* Set van twee: laat een tweede maand kiezen */
    toggleSet(on) {
      const extra = this.querySelector('[data-second]');
      extra.hidden = !on;
      extra.disabled = !on;
      if (on && !extra.querySelector(':checked')) {
        const other = this.variants.find((v) => v.available && v.id !== this.current.id);
        const radio = other && extra.querySelector(`[value="${other.id}"]`);
        if (radio) radio.checked = true;
      }
      this.render(this.current);
    }
    second() {
      const picked = this.querySelector('[data-second]:not([disabled]) [name="second"]:checked');
      return picked ? this.variants.find((v) => String(v.id) === picked.value) : null;
    }
    show(id, byUser) {
      const v = this.variants.find((x) => String(x.id) === String(id));
      if (!v) return;
      this.render(v);
      setMonth(v.month, this);
      if (byUser && this.dataset.updateUrl) history.replaceState({}, '', `${this.dataset.updateUrl}?variant=${v.id}`);
    }
    render(v) {
      const t = T();
      const set = (sel, fn) => this.querySelectorAll(sel).forEach(fn);
      const two = this.second();
      const available = v.available && (!two || two.available);
      set('[data-title]', (el) => write(el, v.title));
      set('[data-colour]', (el) => write(el, v.colour));
      set('[data-price]', (el) => { const was = el.textContent.trim(); if (two) this.setPrice(el, v.cents + two.cents); else el.innerHTML = v.price; if (el.textContent.trim() !== was) fadeIn(el); });
      set('[data-second-title]', (el) => write(el, two ? two.title : ''));
      set('[data-second-colour]', (el) => write(el, two ? two.colour : ''));
      set('[data-hang-second]', (el) => { if (two) showImage(el, two); });
      set('[data-side="1"]', (el) => { el.dataset.month = v.month; });
      set('[data-side="2"]', (el) => { if (two) el.dataset.month = two.month; });
      set('[data-product-link]', (el) => { el.href = `${el.href.split('?')[0]}?variant=${v.id}`; });
      set('[data-add]', (el) => { el.disabled = !available; });
      set('[data-add-label]', (el) => write(el, available ? t.add : t.soon));
      set('[data-hang]', (el) => showImage(el, v));
      set('[data-variant-thumb]', (el) => { if (v.image) el.src = v.image; });
      set('[data-thumb]', (el) => current(el, el.dataset.thumb === 'variant'));
      set('[data-error]', (el) => { el.hidden = true; });
      this.current = v;
      const chosen = this.querySelector('.stone:has(:checked)');
      const strip = chosen && chosen.parentElement;
      if (strip && strip.scrollWidth > strip.clientWidth + 2) {
        const a = chosen.getBoundingClientRect(); const b = strip.getBoundingClientRect();
        strip.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: 'smooth' });
      }
    }
    /* Prijs van de set. Is er een setkorting, dan staat de prijs zonder korting er doorgestreept bij. */
    setPrice(el, total) {
      const off = Number(this.dataset.setOff) || 0;
      const look = this.querySelector('[data-set-price]');
      if (!off || !look) { el.textContent = money(total); return; }
      el.replaceChildren(look.content.cloneNode(true));
      el.querySelector('[data-now]').textContent = money(total - off);
      el.querySelector('[data-was]').textContent = money(total);
    }
    thumb(button) {
      const stage = this.querySelector('[data-hang]');
      const photo = button.dataset.thumb !== 'variant';
      showImage(stage, photo ? { image: button.dataset.thumb, alt: button.dataset.alt || '' } : this.current);
      stage.classList.toggle('is-photo', photo);
      this.querySelectorAll('[data-thumb]').forEach((el) => current(el, el === button));
    }
    async add(form) {
      const t = T();
      const label = this.querySelector('[data-add-label]');
      const button = this.querySelector('[data-add]');
      const error = this.querySelector('[data-error]');
      error.hidden = true;
      button.disabled = true;
      label.textContent = t.adding;
      try {
        const body = new FormData(form);
        const two = this.second();
        body.delete('second');
        body.delete('set');
        if (two) {
          body.append('items[0][id]', body.get('id'));
          body.append('items[0][quantity]', '1');
          body.append('items[1][id]', two.id);
          body.append('items[1][quantity]', '1');
          body.delete('id');
        }
        body.append('sections', sectionIds().join(','));
        body.append('sections_url', location.pathname);
        const res = await fetch(`${t.cartAdd}.js`, { method: 'POST', headers: { Accept: 'application/json' }, body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.description || data.message || t.error);
        updateCart(data.sections);
        if (t.drawer) openDialog('CartDrawer'); else location.href = t.cart;
      } catch (e) {
        error.textContent = e.message || t.error;
        error.hidden = false;
      }
      button.disabled = false;
      label.textContent = t.add;
    }
  }

  /* Losse foto die de gekozen maand volgt */
  class MonthImage extends HTMLElement {
    connectedCallback() {
      this.variants = JSON.parse(this.querySelector('[data-variants]').textContent);
      this.update = () => {
        const v = this.variants.find((x) => x.month === root.dataset.month);
        if (v) showImage(this, v);
      };
      document.addEventListener('month:change', this.update);
      this.update();
    }
    disconnectedCallback() { document.removeEventListener('month:change', this.update); }
  }

  /* Winkelwagen */
  const bodies = () => [...document.querySelectorAll('[data-cart-body]')];
  const sectionIds = () => bodies().map((el) => el.dataset.section);
  const updateCart = (sections) => {
    if (!sections) return;
    bodies().forEach((el) => {
      const html = sections[el.dataset.section];
      if (!html) return;
      const next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-cart-body]');
      if (!next) return;
      const keys = (box) => new Set([...box.querySelectorAll('.line__title')].map((a) => a.getAttribute('href')));
      const total = (box) => box.querySelector('.summary__total')?.textContent;
      const had = keys(el); const was = total(el);
      /* Na het verversen blijven de plek in de lijst en de knop onder je vinger hetzelfde */
      const at = el.querySelector('[data-cart-scroll]')?.scrollTop || 0; const on = el.contains(document.activeElement) && document.activeElement;
      const spot = on && on.dataset.line ? `[data-line="${on.dataset.line}"][aria-label="${CSS.escape(on.getAttribute('aria-label'))}"]` : '';
      el.innerHTML = next.innerHTML;
      const list = el.querySelector('[data-cart-scroll]'); if (list) list.scrollTop = at;
      if (on) (spot && el.querySelector(spot) || el.querySelector('[data-close]') || el).focus({ preventScroll: true });
      if (calm()) {
        el.querySelectorAll('.line').forEach((line) => { if (!had.has(line.querySelector('.line__title').getAttribute('href'))) fold(line, false); });
        if (was && total(el) && was !== total(el)) fadeIn(el.querySelector('.summary__total span:last-child'));
        if (had.size && !keys(el).size) [...el.children].forEach(fadeIn);
      }
      el.dataset.count = next.dataset.count;
      document.querySelectorAll('[data-cart-count]').forEach((c) => { c.textContent = next.dataset.count; });
    });
  };
  /* Regel in de winkelwagen langzaam open- of dichtvouwen */
  const fold = (line, away) => {
    const look = getComputedStyle(line);
    const open = { height: `${line.offsetHeight}px`, minHeight: look.minHeight, opacity: 1, paddingBlock: look.paddingTop, marginBottom: look.marginBottom };
    const shut = { height: '0px', minHeight: '0px', opacity: 0, paddingBlock: '0px', marginBottom: '0px' };
    line.style.overflow = 'clip';
    const a = line.animate(away ? [open, shut] : [shut, open], { duration: slow(0.8), easing: 'cubic-bezier(.45, 0, .3, 1)', fill: away ? 'forwards' : 'none' });
    return a.finished.then(() => { if (!away) line.style.overflow = ''; }, () => {});
  };
  const changeLine = async (line, quantity) => {
    const t = T();
    const leaving = Number(quantity) <= 0 && calm() ? Promise.all(bodies().map((el) => el.querySelectorAll('.line')[line - 1]).filter((el) => el && el.offsetHeight).map((el) => fold(el, true))) : null;
    bodies().forEach((el) => el.setAttribute('aria-busy', 'true'));
    try {
      const res = await fetch(`${t.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: Number(line), quantity: Number(quantity), sections: sectionIds(), sections_url: location.pathname }),
      });
      const data = await res.json();
      await leaving;
      if (res.ok) updateCart(data.sections);
    } finally {
      bodies().forEach((el) => el.removeAttribute('aria-busy'));
    }
  };

  /* Een tweede sieraad erbij, zonder de winkelwagen te verlaten */
  const quickAdd = async (button) => {
    const t = T(); const text = button.textContent;
    const body = new FormData();
    body.append('id', button.dataset.quickAdd); body.append('quantity', '1');
    body.append('sections', sectionIds().join(',')); body.append('sections_url', location.pathname);
    button.disabled = true; button.textContent = t.adding;
    try {
      const res = await fetch(`${t.cartAdd}.js`, { method: 'POST', headers: { Accept: 'application/json' }, body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message || t.error);
      updateCart(data.sections);
      document.querySelectorAll('[data-cart-scroll]').forEach((el) => el.scrollTo({ top: 0, behavior: calm() ? 'smooth' : 'instant' }));
    } catch (e) { button.disabled = false; button.textContent = text; button.insertAdjacentHTML('afterend', '<p class="form-error" role="alert"></p>'); button.nextElementSibling.textContent = e.message || t.error; }
  };
  /* Tip weggeklikt? Dan blijft hij weg tot de klant terugkomt. */
  const noTip = () => { try { return sessionStorage.getItem('fb-geen-tip'); } catch (e) { return null; } };
  if (noTip()) root.dataset.noTip = '';
  const closeTip = (tip) => {
    try { sessionStorage.setItem('fb-geen-tip', '1'); } catch (e) {}
    (calm() ? fold(tip, true) : Promise.resolve()).then(() => { root.dataset.noTip = ''; });
  };

  /* Vensters: menu en winkelwagen */
  const openDialog = (id) => { const d = document.getElementById(id); if (d && !d.open) d.showModal(); };
  document.addEventListener('click', (e) => {
    const qty = e.target.closest('[data-qty]');
    if (qty) { e.preventDefault(); changeLine(qty.dataset.line, qty.dataset.qty); return; }
    const quick = e.target.closest('[data-quick-add]');
    if (quick) { quickAdd(quick); return; }
    const shut = e.target.closest('[data-tip-close]');
    if (shut) { closeTip(shut.closest('[data-tip]')); return; }
    const open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); openDialog(open.dataset.open); return; }
    const cart = e.target.closest('[data-cart-open]');
    if (cart && T().drawer && !document.querySelector('.cart')) { e.preventDefault(); openDialog('CartDrawer'); return; }
    const dialog = e.target.closest('dialog');
    if (dialog && (e.target === dialog || e.target.closest('[data-close]') || e.target.closest('a[href]'))) dialog.close();
  });
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-qty-input]')) changeLine(e.target.dataset.line, e.target.value);
  });

  customElements.define('month-form', MonthForm);
  customElements.define('month-image', MonthImage);
})();
