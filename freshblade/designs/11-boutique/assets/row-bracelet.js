/* Tennisarmband: kies een maand en een kleur, de grote foto verandert langzaam mee. De foto's en het vegen komen van de naamketting. */
(() => {
  const Base = customElements.get('name-form');
  if (!Base || customElements.get('row-form')) return;
  const root = document.documentElement;

  customElements.define('row-form', class extends Base {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true; this.shop = true; this.picked = true;
      this.variants = JSON.parse(this.querySelector('[data-variants]').textContent);
      this.addEventListener('change', (e) => { if (e.target.matches('[data-month-pick], [data-metal-pick]')) { this.choose(true); this.view(1); } });
      this.addEventListener('submit', (e) => { e.preventDefault(); this.add(e.target); });
      this.onMonth = (e) => { if (e.detail.source !== this) { this.tick(e.detail.month); this.choose(false); } };
      document.addEventListener('month:change', this.onMonth);
      this.gallery();
      if (!this.hasAttribute('data-explicit')) this.tick(root.dataset.month);
      this.choose(false);
    }
    choose(byUser) {
      const month = this.querySelector('[data-month-pick]:checked').value; const metal = this.querySelector('[data-metal-pick]:checked');
      const v = this.variants.find((x) => x.month === month && x.metal === metal.value);
      if (!v) return;
      this.querySelector('[name="id"]').value = v.id;
      this.render(v);
      const thumb = this.querySelector('[data-thumb-live]'); const small = v.image.replace(/width=\d+/, 'width=240');
      if (thumb && thumb.getAttribute('src') !== small) thumb.src = small;
      const label = this.querySelector('[data-metal-name]');
      if (label.textContent !== metal.dataset.label) label.textContent = metal.dataset.label;
      if (!byUser) return;
      document.dispatchEvent(new CustomEvent('month:pick', { detail: { month, source: this } }));
      history.replaceState({}, '', `${this.dataset.updateUrl}?variant=${v.id}`);
    }
  });
})();
