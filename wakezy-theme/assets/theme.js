(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = window.Shopify?.routes?.root || '/';
  const drawer = () => $('#cart-drawer');

  // swap in fresh cart markup from Shopify's section rendering
  function paint(html) {
    const next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-cart-body]');
    const now = $('[data-cart-body]');
    if (!next || !now) return;
    now.replaceWith(next);
    $$('[data-cart-count]').forEach((n) => (n.textContent = next.dataset.count));
  }
  async function cart(path, body) {
    body.append('sections', 'cart-drawer');
    const res = await fetch(root + path, { method: 'POST', headers: { Accept: 'application/json' }, body });
    const data = await res.json();
    if (!res.ok) throw new Error(data.description || data.message || '');
    if (data.sections) paint(data.sections['cart-drawer']);
  }

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-add]');
    if (!form || !drawer()?.showModal) return;
    e.preventDefault();
    const btn = e.submitter, err = $('[data-error]', form);
    btn?.classList.add('busy');
    if (err) err.hidden = true;
    try {
      await cart('cart/add.js', new FormData(form));
      drawer().showModal();
    } catch (x) {
      if (err && x.message) { err.textContent = x.message; err.hidden = false; }
      else form.submit();
    } finally { btn?.classList.remove('busy'); }
  });

  document.addEventListener('click', async (e) => {
    const line = e.target.closest('[data-line]');
    if (line) {
      e.preventDefault();
      const body = new FormData();
      body.append('line', line.dataset.line);
      body.append('quantity', line.dataset.qty);
      try {
        await cart('cart/change.js', body);
        if (document.body.classList.contains('t-cart')) location.reload();
      } catch { location.href = line.href; }
      return;
    }
    if (e.target.closest('[data-cart-open]') && drawer()?.showModal && !document.body.classList.contains('t-cart')) { e.preventDefault(); drawer().showModal(); return; }
    if (e.target.closest('[data-cart-close]') || e.target === drawer()) { drawer().close(); return; }
    const go = e.target.closest('[data-go]');
    if (go) show(go.dataset.go);
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-autosubmit]')) e.target.form.submit();
    if (e.target.matches('[data-packs] [name=quantity]')) pack(e.target);
    if (e.target.matches('.counts input')) $$('[data-stick-price]').forEach((n) => (n.textContent = e.target.dataset.total));
  });

  // pack chooser: the photo and the total follow the choice
  function pack(input) {
    const box = input.closest('[data-packs]');
    $$('[data-shot]', box).forEach((s) => s.toggleAttribute('data-on', s.dataset.shot === input.value));
    $$('[data-packs-total]').forEach((n) => (n.textContent = input.dataset.total));
  }

  function show(id) {
    const n = document.getElementById(id), gal = $('[data-gallery]');
    if (n && gal) gal.scrollTo({ left: n.offsetLeft - gal.offsetLeft });
  }

  // everything tied to elements on the page; runs again when the theme editor reloads a section
  let watch;
  function init() {
    // gallery
    const gal = $('[data-gallery]');
    if (gal && !gal.dataset.on) {
      gal.dataset.on = 1;
      const mark = () => {
        const i = Math.round(gal.scrollLeft / gal.clientWidth);
        $$('[data-go]').forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      };
      let t; gal.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(mark, 60); }, { passive: true });
      gal.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); gal.scrollBy({ left: d * gal.clientWidth }); }
      });
    }

    // hair test: one question at a time, then the advice that goes with the answers
    $$('[data-quiz]').forEach((quiz) => {
      if (quiz.dataset.on) return;
      quiz.dataset.on = 1;
      const steps = $$('[data-step]', quiz), end = $('[data-result]', quiz), buy = quiz.parentElement.querySelector('[data-quiz-buy]');
      const go = (n) => {
        steps.forEach((s, i) => (s.hidden = i !== n));
        end.hidden = buy.querySelector('[data-again]').hidden = n < steps.length;
        if (n === steps.length) {
          $('[data-tips]', quiz).replaceChildren(...$$('input:checked', quiz).map((i) => i.dataset.tip).filter(Boolean).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
          end.focus({ preventScroll: true });
        }
      };
      // a tap moves on by itself; with the keyboard you confirm with the Next button
      quiz.addEventListener('click', (e) => { const f = e.target.closest('[data-step]'); if (f && e.target.matches('input') && quiz.dataset.tap) setTimeout(() => go(steps.indexOf(f) + 1), 180); });
      quiz.addEventListener('pointerdown', () => (quiz.dataset.tap = 1));
      quiz.addEventListener('keydown', () => delete quiz.dataset.tap);
      quiz.addEventListener('submit', (e) => { e.preventDefault(); const n = steps.findIndex((s) => !s.hidden); if (n >= 0 && $('input:checked', steps[n])) go(n + 1); });
      buy.querySelector('[data-again]').addEventListener('click', () => { quiz.reset(); go(0); });
      go(0);
    });

    // options
    const data = $('[data-variants]');
    if (data && !data.dataset.on) {
      data.dataset.on = 1;
      const variants = JSON.parse(data.textContent), box = $('[data-product]'), btn = $('[data-add-btn]');
      const update = (first) => {
        const pick = $$('[data-option]:checked', box).map((n) => n.value);
        $$('[data-option]', box).forEach((n) => {
          const want = [...pick]; want[n.dataset.option - 1] = n.value;
          n.parentElement.classList.toggle('gone', !variants.some((v) => v.available && v.options.every((o, i) => o === want[i])));
        });
        const v = variants.find((x) => x.options.every((o, i) => o === pick[i]));
        btn.disabled = !v?.available;
        btn.textContent = v?.available ? btn.dataset.on : btn.dataset.off;
        if (!v || first === true) return;
        $('[data-variant-id]').value = v.id;
        const price = $('[data-price] .price'), strong = document.createElement('strong');
        strong.textContent = v.price; price.replaceChildren();
        if (v.was) { const s = document.createElement('s'); s.textContent = v.was; price.append(s); }
        price.append(strong);
        const sp = $('[data-stick-price]'); if (sp) sp.textContent = v.price;
        if (v.media) show('m-' + v.media);
        const url = new URL(location); url.searchParams.set('variant', v.id); try { history.replaceState({}, '', url); } catch {}
      };
      box.addEventListener('change', (e) => e.target.matches('[data-option]') && update());
      update(true);
    }

    // the browser can restore an earlier choice after going back
    $$('[data-packs] [name=quantity]:checked').forEach(pack);

    // phone buy bar appears once the main button has scrolled away
    const stick = $('[data-stick]'), main = $('[data-add-btn]');
    watch?.disconnect();
    if (stick && main && 'IntersectionObserver' in window) {
      watch = new IntersectionObserver(([x]) => (stick.hidden = x.isIntersecting || x.boundingClientRect.top > 0));
      watch.observe(main);
    }
  }
  init();
  document.addEventListener('shopify:section:load', init);
})();
