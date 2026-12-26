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
    const query = this.input.value.trim();
    const words = this.clean(query).split(/\s+/).filter(Boolean);
    this.items.forEach((li) => { const text = this.clean(li.dataset.words); li.hidden = !words.every((w) => text.includes(w)); });
    if (!this.status) return;
    const n = this.hits().length;
    if (!words.length) this.status.textContent = this.dataset.all;
    else if (!n) this.status.textContent = this.dataset.none.replace('%q%', () => query);
    else this.status.textContent = n === 1 ? this.dataset.one : this.dataset.many.replace('99', n);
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
