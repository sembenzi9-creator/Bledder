/* Naamketting: tekent de naam terwijl je typt, volgt de gekozen maand en zet hem met de naam in de winkelwagen. */
(() => {
  const root = document.documentElement;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slow = (part) => (parseFloat(getComputedStyle(root).getPropertyValue('--slow')) || 1200) * part;
  const KEEP = 'mois-naam'; const KEEP_STONE = 'mois-steen';
  const Base = customElements.get('month-form');
  if (!Base || customElements.get('name-form')) return;
  /* De muur met stenen: pas een steen aanwijzen als de klant er echt een heeft gekozen */
  const wall = () => { const form = document.querySelector('name-form[data-picker]'); document.querySelectorAll('[data-wall-month]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.wallMonth === root.dataset.month && (!form || form.hasAttribute('data-picked')))); };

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
      /* Op de productpagina kiest de klant zelf een steen. Tot die tijd hangt er een voorbeeld aan de ketting. */
      this.picked = !this.hasAttribute('data-picker') || this.hasAttribute('data-picked');
      this.addEventListener('input', (e) => { if (e.target === this.input) { this.fault(''); this.draw(); if (this.input.value.trim()) this.view(0); } });
      this.addEventListener('change', (e) => {
        if (!e.target.matches('[data-month-pick], [data-metal-pick]')) return;
        if (e.target.matches('[data-month-pick]')) this.own = true;
        this.choose(this.picked); this.view(0); if (this.float) this.float();
      });
      this.addEventListener('click', (e) => {
        const card = e.target.closest('[data-stone-pick]');
        if (!card) return;
        this.tick(card.dataset.stonePick); this.picked = true; this.choose(true); this.view(0); if (this.float) { this.float(); this.near(this.querySelector('.lux__stone')); }
        /* Even laten zien welke steen het is. Daarna gaat het paneel rustig dicht. */
        const panel = card.closest('dialog'); setTimeout(() => panel.close(), still() ? 0 : slow(0.35));
      });
      this.addEventListener('submit', (e) => { e.preventDefault(); if (this.check(true)) this.add(e.target); });
      this.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === this.input && !this.shop) { e.preventDefault(); this.querySelector('[data-go]').click(); } });
      this.addEventListener('click', (e) => {
        if (!e.target.closest('[data-go]') || !this.check(false)) return;
        try {
          sessionStorage.setItem(KEEP, this.input.value.trim());
          if (this.own) sessionStorage.setItem(KEEP_STONE, this.querySelector('[data-month-pick]:checked').value); else sessionStorage.removeItem(KEEP_STONE);
        } catch (x) {}
      });
      this.onMonth = (e) => { if (e.detail.source !== this) { this.tick(e.detail.month); if (this.shop) this.picked = true; this.choose(false); } };
      document.addEventListener('month:change', this.onMonth);
      /* Een voorbeeld op de pagina kan de naam, steen en kleur invullen. Een close-up neemt ze juist over. */
      this.onUse = (e) => {
        this.input.value = e.detail.name; this.fault('');
        const metal = this.querySelector(`[data-metal-pick][value="${e.detail.metal}"]`); if (metal) metal.checked = true;
        this.tick(e.detail.month); this.picked = true; this.choose(true); this.draw(); this.view(0);
      };
      this.onName = (e) => { this.dataset.example = e.detail.name; this.svg.dataset.metal = e.detail.metal; this.draw(); };
      if (this.shop) document.addEventListener('name:use', this.onUse);
      if (this.hasAttribute('data-follow')) document.addEventListener('name:change', this.onName);
      if (this.dataset.month) { this.month = this.dataset.month; this.svg.dataset.metal = this.dataset.metal || 'gold'; document.removeEventListener('month:change', this.onMonth); this.stone(this.stones[this.month - 1]); document.fonts.load('100px Sacramento').then(() => this.draw(), () => {}); this.draw(); return; }
      if (this.shop) try { const kept = sessionStorage.getItem(KEEP); if (kept) { this.input.value = kept.slice(0, this.input.maxLength); this.view(0, true); } } catch (x) {}
      if (this.shop) this.gallery();
      if (!this.hasAttribute('data-explicit')) {
        let stone = null; try { stone = this.shop && sessionStorage.getItem(KEEP_STONE); } catch (x) {}
        if (stone) this.picked = true;
        this.tick(stone || root.dataset.month);
      } else if (this.shop) this.month = (this.variants.find((v) => String(v.id) === this.querySelector('[name="id"]').value) || {}).month;
      this.choose(false);
      document.fonts.load('100px Sacramento').then(() => this.draw(), () => {});
      this.draw();
    }
    /* De foto's en de ketting met de naam liggen op elkaar. 0 is de ketting, de rest zijn foto's. */
    view(n, now) {
      const stage = this.querySelector('[data-stage]');
      if (!stage || stage.dataset.view === String(n)) return;
      const old = stage.querySelector('.lux__photo.is-on'); const next = stage.querySelector(`[data-slide="${n}"]`);
      if (next) next.loading = 'eager';
      stage.dataset.view = n;
      stage.classList.toggle('is-now', !!now);
      if (old) {
        old.classList.remove('is-on');
        if (next && !now) { old.classList.add('is-under'); setTimeout(() => { old.style.transition = 'none'; old.classList.remove('is-under'); void old.offsetWidth; old.style.transition = ''; }, slow(1)); }
      }
      if (next) { next.classList.remove('is-under'); next.classList.add('is-on'); }
      stage.toggleAttribute('data-example', !next || next.hasAttribute('data-example'));
      this.querySelectorAll('[data-view-to]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.viewTo === String(n)));
      const thumb = this.querySelector(`[data-view-to="${n}"]`);
      if (this.again) this.again();
      if (thumb) { const row = thumb.parentElement; row.scrollTo({ left: thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2, behavior: still() || now ? 'instant' : 'smooth' }); }
    }
    gallery() {
      const stage = this.querySelector('[data-stage]');
      if (!stage) return;
      const on = stage.querySelector('.lux__photo.is-on');
      stage.toggleAttribute('data-example', !on || on.hasAttribute('data-example'));
      this.addEventListener('click', (e) => { const b = e.target.closest('[data-view-to]'); if (b) this.view(Number(b.dataset.viewTo)); });
      /* Vegen op de telefoon */
      const order = [...this.querySelectorAll('[data-view-to]')].map((b) => b.dataset.viewTo); let x = 0; let y = 0;
      stage.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
      stage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - x; const dy = e.changedTouches[0].clientY - y;
        if (order.length < 2 || Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        const at = order.indexOf(stage.dataset.view) + (dx < 0 ? 1 : -1);
        if (order[at] !== undefined) this.view(Number(order[at]));
      }, { passive: true });
      this.hover(stage);
    }
    /* Telefoon: wie een naam typt of een steen kiest, houdt de ketting boven in beeld. Hij krimpt mee met het scrollen, zodat de naam altijd te zien is. Ook als het toetsenbord open is. */
    hover(stage) {
      const frame = stage.parentElement; const phone = matchMedia('(max-width: 999px)'); const eye = window.visualViewport;
      const first = this.querySelector('.metals'); const field = this.querySelector('.lux__name'); const head = document.querySelector('.header');
      let busy = false; let on = false; let leaving = null;
      const size = () => {
        const high = eye ? eye.height : innerHeight; const keys = innerHeight - high > 120 || (high < 520 && document.activeElement === this.input);
        const from = (eye ? eye.offsetTop : 0) + (keys || !head ? 0 : Math.max(0, head.getBoundingClientRect().bottom));
        return { from, keys, high, tall: Math.round(Math.min(300, Math.max(150, high * (keys ? 0.42 : 0.34)))) };
      };
      const land = (quick) => {
        if (!on) return; on = false;
        const drop = () => { leaving = null; stage.classList.remove('is-float', 'is-top'); ['--tall', '--from', '--high', '--lift'].forEach((v) => stage.style.removeProperty(v)); };
        if (quick || still()) return drop();
        leaving = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: slow(0.35), easing: 'ease-in-out' }); leaving.finished.then(drop, () => {});
      };
      const place = () => {
        busy = false;
        const box = frame.getBoundingClientRect(); const s = size(); const need = s.from + s.tall;
        if (!phone.matches || !this.engaged || stage.dataset.view !== '0' || box.top >= s.from) return land(true);
        if (field.getBoundingClientRect().bottom < need + 30 || first.getBoundingClientRect().top > s.high + (eye ? eye.offsetTop : 0)) return land();
        const tall = s.keys ? s.tall : Math.max(s.tall, Math.round(box.bottom - s.from));
        const part = Math.min(1, (tall - s.tall) / Math.max(1, box.height - s.tall)); const mix = (small, large) => small + (large - small) * part;
        const put = { '--tall': tall, '--from': s.from, '--high': mix(1.5 * s.tall, 1.04 * box.height), '--lift': mix(-0.4 * s.tall, -0.13 * box.width) };
        Object.entries(put).forEach(([key, value]) => stage.style.setProperty(key, `${value.toFixed(1)}px`)); stage.classList.toggle('is-top', s.keys);
        if (on) return;
        on = true; if (leaving) { leaving.cancel(); leaving = null; }
        stage.classList.add('is-float');
        /* Nog deels in beeld: dan glijdt hij naar zijn plek. Helemaal uit beeld: dan komt hij langzaam op. */
        const glide = box.bottom > s.from + 40;
        if (!still()) stage.animate(glide ? [{ transform: `translateY(${box.top - s.from}px)` }, { transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], { duration: slow(0.6), easing: 'ease-in-out' });
      };
      const soon = () => { if (!busy) { busy = true; requestAnimationFrame(place); } };
      this.float = () => { this.engaged = true; soon(); };
      this.again = soon;
      /* Na het kiezen van een steen staat de ketting boven in beeld en de keuze er net onder */
      this.near = (el) => {
        const s = size(); const gap = el.getBoundingClientRect().top - (s.from + s.tall + 14);
        if (phone.matches && gap < 0 && frame.getBoundingClientRect().top < s.from) scrollBy({ top: gap, behavior: 'instant' });
      };
      let later; const again = () => { clearTimeout(later); later = setTimeout(() => settle(), 140); };
      this.unhook = () => { removeEventListener('scroll', soon); removeEventListener('resize', soon); removeEventListener('resize', again); if (eye) { eye.removeEventListener('resize', again); eye.removeEventListener('resize', soon); eye.removeEventListener('scroll', soon); } };
      addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon);
      if (eye) { eye.addEventListener('resize', soon); eye.addEventListener('scroll', soon); }
      /* Het veld komt net onder de ketting te staan, zodat je allebei ziet */
      const settle = () => {
        if (!phone.matches || document.activeElement !== this.input) return;
        place(); if (!on) return;
        const s = size(); const gap = field.getBoundingClientRect().top - (s.from + s.tall + 14);
        if (gap < 0 || this.input.getBoundingClientRect().bottom > (eye ? eye.offsetTop : 0) + s.high - 12) scrollBy({ top: gap, behavior: 'instant' });
      };
      addEventListener('resize', again); if (eye) eye.addEventListener('resize', again);
      this.input.addEventListener('focus', () => { this.view(0); this.float(); setTimeout(settle, 60); setTimeout(settle, 420); setTimeout(settle, 800); });
    }
    disconnectedCallback() { if (this.unhook) this.unhook(); document.removeEventListener('month:change', this.onMonth); document.removeEventListener('name:use', this.onUse); document.removeEventListener('name:change', this.onName); }
    tick(month) { const radio = this.querySelector(`[data-month-pick][value="${month}"]`); if (radio) radio.checked = true; else this.month = month; }
    fault(text) {
      const box = this.querySelector('[data-error]');
      if (box) { box.textContent = text; box.hidden = !text; }
      if (this.input) this.input.toggleAttribute('aria-invalid', !!text);
    }
    /* Nog geen steen: zeg het erbij en doe het paneel vast open */
    missing() {
      const box = this.querySelector('[data-stone-error]'); const button = this.querySelector('[data-stone-button]');
      box.textContent = this.dataset.chooseFirst; box.hidden = false;
      const at = button.getBoundingClientRect();
      if (at.top < 120 || at.bottom > innerHeight - 120) button.scrollIntoView({ block: 'center', behavior: still() ? 'instant' : 'smooth' });
      document.getElementById(button.dataset.open).showModal();
    }
    check(must) {
      if (must && !this.picked) { this.missing(); return false; }
      const name = this.input.value.trim();
      const text = !name ? (must ? this.dataset.empty : '') : /^[\p{L}\p{M}][\p{L}\p{M} '’\-]*$/u.test(name) ? '' : this.dataset.wrong;
      this.fault(text);
      if (text) this.input.focus(); else this.input.value = name;
      return !text;
    }
    choose(byUser) {
      const month = (this.querySelector('[data-month-pick]:checked') || {}).value || this.month || root.dataset.month;
      const metal = (this.querySelector('[data-metal-pick]:checked') || {}).value || 'gold';
      if (!this.hasAttribute('data-follow')) this.svg.dataset.metal = metal;
      this.stone(this.stones[month - 1]);
      const v = this.variants.find((x) => x.month === month && x.metal === metal);
      if (v) { this.querySelector('[name="id"]').value = v.id; this.render(v); this.draw(); }
      this.mark(month);
      if (byUser) document.dispatchEvent(new CustomEvent('month:pick', { detail: { month, source: this } }));
    }
    /* Knop, paneel en kleurnaam bijwerken */
    mark(month) {
      const button = this.querySelector('[data-stone-button]');
      if (!button) return;
      this.toggleAttribute('data-picked', this.picked);
      const img = button.querySelector('[data-stone-image]'); const src = this.stones[month - 1];
      if (img.getAttribute('src') !== src) { img.src = src; if (this.picked && !still()) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow(0.8), easing: 'ease' }); }
      if (this.picked) this.querySelector('[data-stone-error]').hidden = true;
      this.querySelectorAll('[data-stone-pick]').forEach((b) => b.setAttribute('aria-pressed', this.picked && b.dataset.stonePick === month));
      const metal = this.querySelector('[data-metal-pick]:checked'); const label = this.querySelector('[data-metal-name]');
      if (metal && label.textContent !== metal.dataset.label) { label.textContent = metal.dataset.label; if (!still()) label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow(0.8), easing: 'ease' }); }
      wall();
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
      if (this.shop) document.dispatchEvent(new CustomEvent('name:change', { detail: { name, typed: !!typed, metal: this.svg.dataset.metal } }));
      const counter = this.querySelector('[data-used]');
      if (counter) counter.textContent = [...typed].length;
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

  /* Naam op andere plekken van de pagina, bijvoorbeeld in een kop */
  document.addEventListener('name:change', (e) => document.querySelectorAll('[data-name-echo]').forEach((el) => { if (el.textContent !== e.detail.name) el.textContent = e.detail.name; }));
  document.addEventListener('click', (e) => {
    const use = e.target.closest('[data-use]');
    if (use) document.dispatchEvent(new CustomEvent('name:use', { detail: { name: use.dataset.use, month: use.dataset.useMonth, metal: use.dataset.useMetal } }));
    const stone = e.target.closest('[data-wall-month]');
    if (stone) document.dispatchEvent(new CustomEvent('month:pick', { detail: { month: stone.dataset.wallMonth, source: null } }));
  });
  customElements.define('stone-wall', class extends HTMLElement { connectedCallback() { wall(); } });
  document.addEventListener('month:change', wall);
})();
