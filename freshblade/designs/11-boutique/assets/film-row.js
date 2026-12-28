/* Videoslider: de pijlen schuiven langzaam een filmpje op, een tik opent het filmpje groot. Er speelt er altijd maar een. */
(() => {
  if (customElements.get('film-row')) return;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slow = (part) => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--slow')) || 1200) * part;
  const ease = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

  customElements.define('film-row', class extends HTMLElement {
    connectedCallback() {
      if (this.row) return;
      this.row = this.querySelector('[data-row]');
      this.cards = [...this.querySelectorAll('[data-film]')];
      this.box = this.querySelector('dialog');
      this.film = this.box.querySelector('[data-video]');
      this.addEventListener('click', (e) => {
        const arrow = e.target.closest('[data-dir]'); const card = e.target.closest('[data-film]'); const turn = e.target.closest('[data-turn]');
        if (arrow) this.slide(Number(arrow.dataset.dir));
        else if (card) this.open(this.cards.indexOf(card));
        else if (turn) this.turn(Number(turn.dataset.turn));
        else if (e.target.closest('[data-toggle]')) { if (this.film.paused) this.film.play().catch(() => {}); else this.film.pause(); }
      });
      this.row.addEventListener('scroll', () => this.ends(), { passive: true });
      /* Zelf vegen of scrollen gaat altijd voor */
      ['touchstart', 'wheel', 'pointerdown'].forEach((type) => this.row.addEventListener(type, () => this.halt(), { passive: true }));
      this.watch = new ResizeObserver(() => this.ends()); this.watch.observe(this.row);
      this.box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') this.turn(-1); if (e.key === 'ArrowRight') this.turn(1); });
      /* Op een telefoon veeg je naar het volgende filmpje */
      this.box.addEventListener('touchstart', (e) => { this.from = e.changedTouches[0].clientX; }, { passive: true });
      this.box.addEventListener('touchend', (e) => { const way = e.changedTouches[0].clientX - this.from; if (Math.abs(way) > 50) this.turn(way < 0 ? 1 : -1); }, { passive: true });
      /* De pagina erachter blijft stilstaan */
      this.box.addEventListener('wheel', (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
      this.box.addEventListener('close', () => { this.film.pause(); this.clean = setTimeout(() => { this.film.removeAttribute('src'); this.film.load(); }, still() ? 0 : slow(0.8)); });
      ['play', 'pause'].forEach((type) => this.film.addEventListener(type, () => this.state()));
      this.film.addEventListener('timeupdate', () => { this.querySelector('[data-line]').style.scale = `${this.film.duration ? this.film.currentTime / this.film.duration : 0} 1`; });
      /* Thema-editor: het gekozen blok in beeld schuiven */
      this.addEventListener('shopify:block:select', (e) => { this.row.scrollLeft = e.target.offsetLeft - (this.row.clientWidth - e.target.offsetWidth) / 2; });
      this.ends();
    }
    disconnectedCallback() { if (this.watch) this.watch.disconnect(); this.halt(); }
    step() { const [a, b] = this.cards.map((c) => c.closest('li')); return b ? b.offsetLeft - a.offsetLeft : this.row.clientWidth; }
    halt() { cancelAnimationFrame(this.move); this.goal = null; if (this.row) this.row.style.scrollSnapType = ''; }
    slide(way) {
      const row = this.row; const step = this.step(); const end = row.scrollWidth - row.clientWidth; const from = row.scrollLeft;
      const goal = Math.max(0, Math.min(end, Math.round(((this.goal ?? from) + way * step) / step) * step));
      cancelAnimationFrame(this.move);
      this.goal = goal; row.style.scrollSnapType = 'none';
      if (still()) { row.scrollLeft = goal; this.halt(); this.ends(); return; }
      const start = performance.now(); const time = slow(0.75);
      const go = (now) => {
        const p = Math.min(Math.max(now - start, 0) / time, 1);
        row.scrollLeft = from + (goal - from) * ease(p);
        if (p < 1) this.move = requestAnimationFrame(go); else this.halt();
      };
      this.move = requestAnimationFrame(go);
    }
    /* Aan het begin en het eind wordt een pijl lichter. Past alles in beeld, dan zijn er geen pijlen nodig. */
    ends() {
      const end = this.row.scrollWidth - this.row.clientWidth; const at = this.row.scrollLeft;
      this.querySelector('[data-nav]').hidden = end < 4;
      this.querySelectorAll('[data-dir]').forEach((b) => b.setAttribute('aria-disabled', b.dataset.dir === '-1' ? at < 4 : at > end - 4));
    }
    open(i) { clearTimeout(this.clean); if (!this.box.open) this.box.showModal(); this.show(i, true); }
    turn(way) { if (this.cards.length > 1) this.show(this.at + way); }
    show(i, first) {
      const n = this.cards.length; const film = this.film;
      if (!first && !still()) this.fade(this.cards[this.at]);
      this.at = (i + n) % n; const card = this.cards[this.at];
      /* De kleine foto staat er al, dus nooit een zwart beeld tijdens het laden */
      this.querySelector('[data-frame]').style.backgroundImage = `url("${card.querySelector('img').currentSrc}")`;
      film.poster = card.dataset.cover; film.src = card.dataset.film;
      this.querySelector('[data-line]').style.scale = '0 1';
      /* Meteen starten: anders weigert een iPhone het geluid */
      film.play().catch(() => this.state());
    }
    /* Het laatste beeld van het vorige filmpje blijft liggen en vervaagt langzaam over het nieuwe */
    fade(card) {
      const old = this.film.videoWidth ? this.film : card.querySelector('img'); const layer = this.querySelector('[data-old]');
      if (!old.videoWidth && !old.naturalWidth) return;
      layer.width = old.videoWidth || old.naturalWidth; layer.height = old.videoHeight || old.naturalHeight;
      layer.getContext('2d').drawImage(old, 0, 0, layer.width, layer.height);
      layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: slow(0.8), easing: 'ease' });
    }
    state() { const button = this.querySelector('[data-toggle]'); this.box.toggleAttribute('data-paused', this.film.paused); button.setAttribute('aria-label', this.film.paused ? this.dataset.play : this.dataset.pause); }
  });
})();
