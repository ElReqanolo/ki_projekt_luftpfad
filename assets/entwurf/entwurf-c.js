/* Entwurf C „Magazin“: Titelkopf mit Datumszeile, der zur Rubrikenleiste schrumpft, Lesefortschritt, Vorhang beim Seitenwechsel,
   Rubrik-Nummern, römische Ziffern für die Gruppe, seitliches Inhaltsverzeichnis, Kolophon. */
(function () {
  'use strict';
  const { $, $$, reveal, onView, still } = window.Entwurf;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ROM = ['I', 'II', 'III', 'IV', 'V'];
  const nav = $('#nav');

  function masthead() {
    if (nav.dataset.ew) return; nav.dataset.ew = '1';
    const d = new Date();
    nav.dataset.date = d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · Ausgabe ' + weekNo(d);
    $('.brand-big', nav).insertAdjacentHTML('afterend', '<p class="ew-tag">Anlagentechnik GmbH · Projektakte der Gruppe zur KI-Vorlesung</p>');
    document.body.insertAdjacentHTML('afterbegin', '<div class="ew-progress" aria-hidden="true"></div><div class="ew-curtain" aria-hidden="true"></div>');
    document.body.insertBefore(Object.assign(document.createElement('footer'), { className: 'ew-colophon',
      innerHTML: '<span>Luftpfad Anlagentechnik GmbH · Haus am Bogenfeld</span><b>Luftpfad</b><span class="ew-st"></span>' }), $('#drawer'));
    const st = () => { const s = $('#stand'); if (s && s.textContent) $('.ew-st').textContent = s.textContent; else setTimeout(st, 300); }; st();
    measure(); addEventListener('resize', measure);
  }
  const weekNo = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7); };
  // Kopf klebt oben, sodass nur die Rubrikenleiste sichtbar bleibt
  function measure() {
    const links = $('.nav-group:not(#nav-persons)', nav);
    if (!links || innerWidth <= 860) return;
    nav.style.setProperty('--mast-top', -(links.offsetTop) + 'px');
  }
  // Lesefortschritt
  addEventListener('scroll', () => {
    const p = $('.ew-progress'); if (!p) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    p.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
  }, { passive: true });
  // Vorhang beim Seitenwechsel
  let last = location.hash.split('?')[0];
  addEventListener('hashchange', () => {
    const now = location.hash.split('?')[0]; if (now === last || still) { last = now; return; } last = now;
    const c = $('.ew-curtain'); if (!c) return; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
  });

  function sections(main) {
    let n = 0;
    $$(':scope > .block > h2:first-child, :scope > .block > .row-between:first-child h2', main).forEach(h => {
      if (h.querySelector('.ew-rub')) return;
      const w = document.createElement('span'); w.className = 'ew-ht'; w.append(...h.childNodes); h.append(w);
      w.insertAdjacentHTML('afterbegin', `<span class="ew-rub">Rubrik ${String(++n).padStart(2, '0')}</span>`);
    });
    const first = $(':scope > .block .next-date + p:not(.ruht-note), :scope > .block > h2 + p:not(.hint):not(.next-date)', main); if (first) first.classList.add('ew-drop');
  }
  function home(main) {
    const hero = $('.hero', main); if (!hero || hero.dataset.ew) return; hero.dataset.ew = '1';
    $$('.schema-list li', hero).forEach((li, i) => { const a = li.querySelector('a'); a.dataset.rn = ROM[i] || ''; a.querySelector('b').insertAdjacentHTML('beforebegin', `<span class="ew-k">Person ${i + 1}</span>`); });
  }
  // „In diesem Artikel“ an der Seite
  let tocIO = null;
  function toc(main) {
    let t = $('.ew-toc'); if (!t) { t = document.createElement('nav'); t.className = 'ew-toc'; t.setAttribute('aria-label', 'In diesem Artikel'); document.body.append(t); }
    const hs = $$(':scope > .block > h2:first-child, :scope > .block > .row-between:first-child h2', main);
    t.classList.toggle('on', hs.length >= 3);
    t.innerHTML = '<b>In diesem Artikel</b>' + hs.map((h, i) => { h.id = h.id || 'ew-h' + i; return `<a href="#" data-to="${h.id}"><i>${ROM[i] || i + 1}</i>${esc(h.textContent.replace(/^Rubrik \d+/, '').replace(/\d+$/, '').trim())}</a>`; }).join('');
    $$('a', t).forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.to).scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    if (tocIO) tocIO.disconnect();
    tocIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('a', t).forEach(a => a.classList.toggle('act', a.dataset.to === e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    hs.forEach(h => tocIO.observe(h));
  }
  function masks(main) {
    $$(':scope h1, :scope > .block > h2:first-child, :scope > .block > .row-between:first-child h2', main).forEach(h => {
      if (h.dataset.mk || still) return; h.dataset.mk = '1'; h.classList.add('ew-mask');
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('in'), 80); io.disconnect(); } }));
      io.observe(h);
    });
  }

  onView((view, main) => {
    masthead();
    if (view === 'home') home(main);
    sections(main); masks(main); toc(main); measure();
    reveal('.timeline li, .projlist li, .schema-list li, .claims > li, .contact > div, .ueb li, :scope > .block > :not(h2):not(.row-between)', main);
  });
})();
