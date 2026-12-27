/* Alles beweegt rustig: secties bij het scrollen, sprongen binnen de pagina en de armband die meeloopt naar de productpagina. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const slow = (part = 1) => (parseFloat(getComputedStyle(root).getPropertyValue('--slow')) || 1200) * part;
  const soft = 'cubic-bezier(.3, .1, .2, 1)';

  /* Secties: tekst en kaarten komen langzaam omhoog, foto's zakken langzaam op hun plek */
  const RISE = '.nameteaser__view, .nameteaser__text > *, .pair__view, .pair__text > *, .closeup__text > *, .closeup__view, .ideas h2, .ideas li, .wall__head, stone-wall button, .trust li, .tabs__head, .cards > li, .banner, .duo__head, .duo__pair, .duo__buy, .anatomy__head, .anatomy__stage > month-image, .part, .gift__text, .gift__media, .steps h2, .steps li, .promise__text, .faq h2, .faq details, .reviews h2, .reviews li, .mosaic__grid > div, .footer__cols > *';
  const PHOTO = '.banner img, .promise__photo img, .cards .big img, .mosaic__grid > div > img';
  const seen = new WeakSet();
  const watcher = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    let n = 0;
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      watcher.unobserve(target);
      const photo = target.classList.contains('settle');
      target.classList.remove('rise', 'settle');
      if (still.matches) return;
      if (photo) target.animate([{ scale: 1.12 }, { scale: 1 }], { duration: slow(1.8), easing: soft });
      else target.animate([{ opacity: 0, translate: '0 32px' }, { opacity: 1, translate: '0 0' }], { duration: slow(), delay: Math.min(n++, 7) * slow(0.09), easing: soft, fill: 'backwards' });
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  const scan = () => {
    if (!watcher || still.matches) return;
    document.querySelectorAll(`${RISE}, ${PHOTO}`).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      const box = el.getBoundingClientRect();
      /* Al in beeld, in een gesloten tab of buiten beeld in een veegrij: gewoon laten staan */
      if (!box.height || box.top < innerHeight || box.left >= innerWidth) return;
      el.classList.add(el.matches(PHOTO) ? 'settle' : 'rise');
      watcher.observe(el);
    });
  };

  /* Begin van de homepage */
  const intro = () => {
    if (still.matches) return;
    document.querySelectorAll('.hero__text > *').forEach((el, i) => el.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: slow(), delay: slow(0.15) * (i + 1), easing: soft, fill: 'backwards' }));
    document.querySelectorAll('.hero__photo img').forEach((el) => el.animate([{ scale: 1.08 }, { scale: 1 }], { duration: slow(2), easing: soft }));
  };

  /* Sprong binnen de pagina */
  const glideTo = (el) => {
    const from = scrollY;
    const to = Math.min(from + el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0), root.scrollHeight - innerHeight);
    const start = performance.now(); const time = slow(1.1);
    let stop = false;
    const halt = () => { stop = true; };
    ['wheel', 'touchstart', 'keydown'].forEach((type) => addEventListener(type, halt, { once: true, passive: true }));
    const step = (now) => {
      const p = Math.min((now - start) / time, 1);
      if (stop) return;
      scrollTo({ top: from + (to - from) * (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step); else { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    };
    requestAnimationFrame(step);
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = link.getAttribute('href');
    if (href.length > 1 && href.startsWith('#') && !link.matches('.skip')) {
      const el = document.getElementById(href.slice(1));
      if (el && !still.matches) { e.preventDefault(); glideTo(el); }
      return;
    }
    /* De aangeklikte armband loopt mee naar de productpagina */
    const img = href.includes('/products/') && link.querySelector('.card__hang img');
    if (img && !document.querySelector('.mosaic__main')) img.style.viewTransitionName = 'armband';
  }, true);
  addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.card__hang img').forEach((img) => { img.style.viewTransitionName = ''; }); });

  /* Tijdens het wisselen van pagina negeert de browser elke tik. Daarom stopt een tik de beweging en doen we hem daarna alsnog. */
  let tap = null;
  const change = () => window.calmChange || document.activeViewTransition;
  addEventListener('pointerdown', (e) => {
    const running = change();
    if (!running || e.target !== root) return;
    running.skipTransition();
    window.calmChange = null;
    tap = { x: e.clientX, y: e.clientY };
  }, true);
  addEventListener('click', (e) => {
    if (!tap || e.target !== root) { tap = null; return; }
    const { x, y } = tap; tap = null;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.elementFromPoint(x, y)?.closest('a, button, label, input, summary');
      if (el) el.click();
    }));
  });

  scan(); intro();
  const main = document.getElementById('main');
  if (main) new MutationObserver(() => { scan(); intro(); }).observe(main, { childList: true });
  document.addEventListener('shopify:section:load', scan);
})();
