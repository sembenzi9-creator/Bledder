/* Zoekbalk: laat tijdens het typen de maanden zien die passen bij een maand of kleur. */
if (!customElements.get('month-search')) customElements.define('month-search', class extends HTMLElement {
  connectedCallback() {
    this.input = this.querySelector('[name="q"]');
    this.items = [...this.querySelectorAll('[data-words]')];
    this.status = this.querySelector('[data-status]');
    this.addEventListener('input', () => this.filter());
    this.querySelector('form').addEventListener('submit', (e) => this.submit(e));
    this.closest('dialog').addEventListener('close', () => { this.input.value = ''; setTimeout(() => this.filter(), 1200); });
  }
  clean(text) { return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  hits() { return this.items.filter((li) => !li.hidden); }
  filter() {
    const before = this.measure();
    const query = this.input.value.trim();
    const words = this.clean(query).split(/\s+/).filter(Boolean);
    this.items.forEach((li) => { const text = this.clean(li.dataset.words); li.hidden = !words.every((w) => text.includes(w)); });
    this.glide(before);
    if (!this.status) return;
    const n = this.hits().length;
    if (!words.length) this.status.textContent = this.dataset.all;
    else if (!n) this.status.textContent = this.dataset.none.replace('%q%', () => query);
    else this.status.textContent = n === 1 ? this.dataset.one : this.dataset.many.replace('99', n);
  }
  /* Tegels schuiven rustig naar hun nieuwe plek, nieuwe tegels komen langzaam op */
  measure() { return { height: this.offsetHeight, spots: new Map(this.items.map((li) => [li, li.hidden ? null : li.getBoundingClientRect()])) }; }
  glide({ height, spots }) {
    if (!height || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const time = (parseFloat(getComputedStyle(this).getPropertyValue('--slow')) || 1200) * 0.7;
    const easing = 'cubic-bezier(.45, 0, .3, 1)';
    this.style.overflow = 'clip';
    this.grow?.cancel();
    this.grow = this.animate([{ height: `${height}px` }, { height: `${this.offsetHeight}px` }], { duration: time, easing });
    this.grow.finished.then(() => { this.style.overflow = ''; }, () => {});
    this.items.forEach((li) => {
      li.getAnimations().forEach((a) => a.cancel());
      if (li.hidden) return;
      const old = spots.get(li); const box = li.getBoundingClientRect();
      if (!old) li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time, easing: 'ease' });
      else if (old.left !== box.left || old.top !== box.top) li.animate([{ translate: `${old.left - box.left}px ${old.top - box.top}px` }, { translate: '0 0' }], { duration: time, easing });
    });
  }
  /* Eén maand gevonden: ga erheen. Meer gevonden: spring naar de eerste. Niets gevonden: zoek in de hele winkel. */
  submit(e) {
    const hits = this.input.value.trim() ? this.hits() : [];
    if (!hits.length) return;
    e.preventDefault();
    const link = hits[0].querySelector('a');
    if (hits.length === 1) link.click(); else link.focus();
  }
});
