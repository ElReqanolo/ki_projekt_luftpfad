/* Gemeinsame Helfer der Designentwürfe: erkennt Seitenwechsel (main wird neu gefüllt), blendet Inhalte beim Scrollen ein
   und teilt große Überschriften in Wörter für die Einflug-Animation. Ändert keine Daten und keine Logik von app.js. */
(function () {
  'use strict';
  const main = document.getElementById('main');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = /standbild/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px' }) : null;

  function reveal(sel, root = main) {
    $$(sel, root).forEach(el => {
      if (el.dataset.rv) return;
      el.dataset.rv = '1';
      if (still || !io) return;
      const sib = el.parentElement ? [...el.parentElement.children].filter(x => x.dataset.rv) : [];
      el.style.setProperty('--i', Math.max(0, sib.indexOf(el)));
      el.classList.add('rv'); io.observe(el);
    });
  }
  function words(el) {
    if (!el || el.classList.contains('ew-words')) return;
    let j = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = t; i.style.setProperty('--j', j++);
          w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('q')) walk(n);
    });
    walk(el);
    el.classList.add('ew-words');
  }
  const view = () => (location.hash || '#/').split('/')[1].split('?')[0] || 'home';
  const hooks = [];
  let timer = 0;
  function run() {
    document.documentElement.dataset.view = view();
    hooks.forEach(fn => { try { fn(view(), main); } catch (e) { console.error(e); } });
  }
  new MutationObserver(muts => {
    // Nur bei neu gefülltem main (Seitenwechsel) oder angehängten Abschnitten
    if (!muts.some(m => m.addedNodes.length)) return;
    clearTimeout(timer); timer = setTimeout(run, 0);
  }).observe(main, { childList: true });
  let lastHash = location.hash;
  window.addEventListener('hashchange', () => {
    const a = lastHash.split('?')[0], b = location.hash.split('?')[0]; lastHash = location.hash;
    if (a === b || still) return;
    main.classList.remove('ew-enter'); void main.offsetWidth; main.classList.add('ew-enter');
  });
  window.Entwurf = { $, $$, reveal, words, view, still, onView: fn => { hooks.push(fn); if (main.children.length) fn(view(), main); } };
})();
