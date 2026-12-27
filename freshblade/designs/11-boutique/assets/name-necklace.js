/* Naamketting: tekent de naam terwijl je typt, volgt de gekozen maand en zet hem met de naam in de winkelwagen. */
(() => {
  const root = document.documentElement;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slow = (part) => (parseFloat(getComputedStyle(root).getPropertyValue('--slow')) || 1200) * part;
  const KEEP = 'mois-naam';
  const Base = customElements.get('month-form');
  if (!Base || customElements.get('name-form')) return;

  customElements.define('name-form', class extends Base {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true;
      const data = this.querySelector('[data-variants]');
      this.variants = data ? JSON.parse(data.textContent) : [];
      this.stones = JSON.parse(this.querySelector('[data-stones]').textContent);
      this.svg = this.querySelector('[data-necklace]');
      this.input = this.querySelector('[data-name]');
      this.shop = !!data;
      this.addEventListener('input', (e) => { if (e.target === this.input) { this.fault(''); this.draw(); } });
      this.addEventListener('change', (e) => { if (e.target.matches('[data-month-pick], [data-metal-pick]')) this.choose(true); });
      this.addEventListener('submit', (e) => { e.preventDefault(); if (this.check(true)) this.add(e.target); });
      this.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === this.input && !this.shop) { e.preventDefault(); this.querySelector('[data-go]').click(); } });
      this.addEventListener('click', (e) => { if (e.target.closest('[data-go]') && this.check(false)) { try { sessionStorage.setItem(KEEP, this.input.value.trim()); } catch (x) {} } });
      this.onMonth = (e) => { if (e.detail.source !== this) { this.tick(e.detail.month); this.choose(false); } };
      document.addEventListener('month:change', this.onMonth);
      if (this.shop) try { const kept = sessionStorage.getItem(KEEP); if (kept) this.input.value = kept.slice(0, this.input.maxLength); } catch (x) {}
      if (!this.hasAttribute('data-explicit')) this.tick(root.dataset.month);
      this.choose(false);
      document.fonts.load('100px Sacramento').then(() => this.draw(), () => {});
      this.draw();
    }
    disconnectedCallback() { document.removeEventListener('month:change', this.onMonth); }
    tick(month) { const radio = this.querySelector(`[data-month-pick][value="${month}"]`); if (radio) radio.checked = true; else this.month = month; }
    fault(text) {
      const box = this.querySelector('[data-error]');
      if (box) { box.textContent = text; box.hidden = !text; }
      if (this.input) this.input.toggleAttribute('aria-invalid', !!text);
    }
    check(must) {
      const name = this.input.value.trim();
      const text = !name ? (must ? this.dataset.empty : '') : /^[\p{L}\p{M}][\p{L}\p{M} '’\-]*$/u.test(name) ? '' : this.dataset.wrong;
      this.fault(text);
      if (text) this.input.focus(); else this.input.value = name;
      return !text;
    }
    choose(byUser) {
      const month = (this.querySelector('[data-month-pick]:checked') || {}).value || this.month || root.dataset.month;
      const metal = (this.querySelector('[data-metal-pick]:checked') || {}).value || 'gold';
      this.svg.dataset.metal = metal;
      this.stone(this.stones[month - 1]);
      const v = this.variants.find((x) => x.month === month && x.metal === metal);
      if (v) { this.querySelector('[name="id"]').value = v.id; this.render(v); }
      if (byUser) document.dispatchEvent(new CustomEvent('month:pick', { detail: { month, source: this } }));
    }
    stone(src) {
      const box = this.svg.querySelector('[data-stone]');
      const old = box.lastElementChild;
      if (old.getAttribute('href') === src) return;
      if (still() || !this.svg.getBoundingClientRect().width) { old.setAttribute('href', src); return; }
      const next = old.cloneNode();
      next.setAttribute('href', src);
      box.append(next);
      next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow(1), easing: 'ease-in-out' }).finished.then(() => { while (box.children.length > 1 && box.firstElementChild !== next) box.firstElementChild.remove(); }, () => {});
    }
    /* De naam hangt schuin aan de linkerkant. Een lange naam wordt kleiner, een korte laat de ketting dichterbij komen. */
    draw() {
      const typed = this.input ? this.input.value.trim() : '';
      const name = typed || this.dataset.example;
      const text = this.svg.querySelector('[data-letters]');
      const [first, ...rest] = [...name];
      text.replaceChildren(first);
      if (rest.length) { const tail = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); tail.textContent = rest.join(''); tail.setAttribute('dx', /\p{Lu}/u.test(first) ? '-0.06em' : '0'); text.append(tail); }
      text.setAttribute('font-size', 230);
      const wide = text.getComputedTextLength() || 300;
      const size = Math.min(230, (230 * 470) / wide);
      text.setAttribute('font-size', size);
      const J = { x: 560, y: 690 }; const turn = (40 * Math.PI) / 180; const long = (wide * size) / 230 + 18;
      const A = { x: J.x - long * Math.cos(turn), y: J.y - long * Math.sin(turn) };
      const path = `M${A.x < 230 ? 140 : 180},-40 C${A.x - 90},${A.y * 0.42} ${A.x - 46},${A.y - 120} ${A.x},${A.y}`;
      this.svg.querySelectorAll('[data-left]').forEach((p) => p.setAttribute('d', path));
      this.svg.querySelector('[data-word]').setAttribute('transform', `translate(${J.x - 13},${J.y - 6}) rotate(40)`);
      this.svg.querySelector('[data-ring]').setAttribute('transform', `translate(${A.x},${A.y})`);
      const label = this.svg.getAttribute('aria-label'); const was = this.shown || this.dataset.example;
      this.svg.setAttribute('aria-label', label.replace(was, () => name)); this.shown = name;
    }
  });
})();
