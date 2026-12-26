/* Freshblade: maandkiezer, winkelwagen en menu. Geen bibliotheken nodig. */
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
  const savedMonth = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };

  const current = (el, on) => { if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); };

  const showImage = (holder, variant) => {
    const img = holder && holder.querySelector('img');
    if (!img || !variant.image || img.getAttribute('src') === variant.image) return;
    img.removeAttribute('srcset');
    img.src = variant.image;
    img.alt = variant.alt;
    holder.classList.remove('is-new');
    void holder.offsetWidth;
    holder.classList.add('is-new');
  };

  class MonthForm extends HTMLElement {
    connectedCallback() {
      if (this.variants) return;
      this.variants = JSON.parse(this.querySelector('[data-variants]').textContent);
      this.addEventListener('change', (e) => {
        if (e.target.name === 'id') this.show(e.target.value, true);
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
      const radio = this.querySelector(`input[type="radio"][value="${v.id}"]`);
      if (radio) radio.checked = true;
      this.render(v);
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
      set('[data-title]', (el) => { el.textContent = v.title; });
      set('[data-colour]', (el) => { el.textContent = v.colour; });
      set('[data-price]', (el) => { el.innerHTML = v.price; });
      set('[data-product-link]', (el) => { el.href = `${el.href.split('?')[0]}?variant=${v.id}`; });
      set('[data-add]', (el) => { el.disabled = !v.available; });
      set('[data-add-label]', (el) => { el.textContent = v.available ? t.add : t.soon; });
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
      el.innerHTML = next.innerHTML;
      el.dataset.count = next.dataset.count;
      document.querySelectorAll('[data-cart-count]').forEach((c) => { c.textContent = next.dataset.count; });
    });
  };
  const changeLine = async (line, quantity) => {
    const t = T();
    bodies().forEach((el) => el.setAttribute('aria-busy', 'true'));
    try {
      const res = await fetch(`${t.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: Number(line), quantity: Number(quantity), sections: sectionIds(), sections_url: location.pathname }),
      });
      const data = await res.json();
      if (res.ok) updateCart(data.sections);
    } finally {
      bodies().forEach((el) => el.removeAttribute('aria-busy'));
    }
  };

  /* Vensters: menu en winkelwagen */
  const openDialog = (id) => { const d = document.getElementById(id); if (d && !d.open) d.showModal(); };
  document.addEventListener('click', (e) => {
    const qty = e.target.closest('[data-qty]');
    if (qty) { e.preventDefault(); changeLine(qty.dataset.line, qty.dataset.qty); return; }
    const open = e.target.closest('[data-open]');
    if (open) { openDialog(open.dataset.open); return; }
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
