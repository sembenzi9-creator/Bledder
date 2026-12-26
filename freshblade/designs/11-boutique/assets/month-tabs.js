/* Tabs met vier maanden per keer. Opent op de tab van de gekozen maand. */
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
    this.show(Math.floor((Number(document.documentElement.dataset.month) - 1) / 4) || 0);
  }
  show(i) {
    this.tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', n === i); tab.tabIndex = n === i ? 0 : -1; });
    this.panels.forEach((panel, n) => { panel.hidden = n !== i; });
  }
});
