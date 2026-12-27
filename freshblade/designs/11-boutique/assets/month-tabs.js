/* Tabs met vier maanden per keer. Opent op de eerste tab, of op die van de maand die de bezoeker koos, en wisselt rustig. */
if (!customElements.get('month-tabs')) customElements.define('month-tabs', class extends HTMLElement {
  connectedCallback() {
    this.tabs = [...this.querySelectorAll('[role="tab"]')];
    this.panels = [...this.querySelectorAll('[role="tabpanel"]')];
    this.addEventListener('click', (e) => { const i = this.tabs.indexOf(e.target.closest('[role="tab"]')); if (i >= 0) this.show(i); });
    this.addEventListener('keydown', (e) => {
      const i = this.tabs.indexOf(e.target);
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (i < 0 || !step) return;
      e.preventDefault();
      const next = (i + step + this.tabs.length) % this.tabs.length;
      this.show(next); this.tabs[next].focus();
    });
    const month = document.documentElement.dataset.month;
    this.show(month === this.dataset.start ? 0 : Math.floor((Number(month) - 1) / 4) || 0, true);
  }
  async show(i, now) {
    const turn = this.turn = (this.turn || 0) + 1;
    this.tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', n === i); tab.tabIndex = n === i ? 0 : -1; });
    const old = this.panels.find((panel) => !panel.hidden);
    const next = this.panels[i];
    const swap = () => this.panels.forEach((panel) => { panel.hidden = panel !== next; });
    if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) { swap(); return; }
    if (old === next) { old.querySelectorAll('li').forEach((li) => { const from = getComputedStyle(li).opacity; li.getAnimations().forEach((a) => a.cancel()); li.animate([{ opacity: from }, { opacity: 1 }], 400); }); return; }
    const time = parseFloat(getComputedStyle(this).getPropertyValue('--slow')) || 1200;
    const cards = [...old.querySelectorAll('li')];
    await Promise.all(cards.map((li) => li.animate([{ opacity: getComputedStyle(li).opacity }, { opacity: 0 }], { duration: time * 0.4, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    if (this.turn === turn) {
      swap();
      next.querySelectorAll('li').forEach((li, n) => { li.getAnimations().forEach((a) => a.cancel()); li.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: time * 0.85, delay: n * time * 0.09, easing: 'cubic-bezier(.3, .1, .2, 1)', fill: 'backwards' }); });
    }
    cards.forEach((li) => li.getAnimations().forEach((a) => { if (a.playState === 'finished') a.cancel(); }));
  }
});
