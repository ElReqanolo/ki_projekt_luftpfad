/* Entwurf B „Nachtschicht“: Symbole in der Leiste, Statusleiste mit Uhr und Countdown, Bento-Übersicht mit Zählern, Lichtkegel. */
(function () {
  'use strict';
  const { $, $$, reveal, onView, still } = window.Entwurf;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = {
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    firma: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/>',
    gebaeude: '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-5h6v5M9 11h6"/>',
    projekte: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    notizen: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h8M8 16h6"/>',
    dateien: '<path d="M3 6h7l2 2h9v11H3z"/>'
  };
  // Leiste: Symbole und Personennummern einsetzen, Text in Spannen für das Ein- und Ausblenden
  function rail() {
    $$('.nav-group:not(#nav-persons) > a[data-nav]').forEach(a => {
      if (a.querySelector('.ew-ic')) return;
      const t = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (t) { const s = document.createElement('span'); s.className = 'ew-t'; s.textContent = t.textContent; t.replaceWith(s); }
      a.insertAdjacentHTML('afterbegin', `<svg class="ew-ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[a.dataset.nav] || ''}</svg>`);
    });
    const ps = $$('#nav-persons > a'); if (!ps.length) return setTimeout(rail, 150);
    ps.forEach(a => { if (!a.querySelector('.ew-pn')) a.insertAdjacentHTML('afterbegin', `<i class="ew-pn" aria-hidden="true">${a.dataset.nav.split('-')[1]}</i>`); });
  }
  // Statusleiste oben
  let deadline = null, deadlineText = '';
  function bar() {
    if (!$('.ew-bar')) {
      document.body.insertAdjacentHTML('afterbegin', `<div class="ew-bar" aria-hidden="true"><span class="ew-crumb"></span><span class="ew-sp ew-live">Ablage verbunden</span><span class="ew-pill ew-cd"></span><span class="ew-pill ew-now"></span></div>`);
      setInterval(tick, 1000);
    }
    const h1 = $('main h1');
    $('.ew-bar .ew-crumb').innerHTML = `<span>Luftpfad /</span> ${esc(h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '')}`;
    tick();
  }
  const two = n => String(n).padStart(2, '0');
  function left() {
    if (!deadline) return null;
    const ms = deadline - Date.now(); if (ms <= 0) return null;
    const s = Math.floor(ms / 1000);
    return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  }
  function tick() {
    const now = new Date();
    const nw = $('.ew-now'); if (nw) nw.textContent = now.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ' · ' + two(now.getHours()) + ':' + two(now.getMinutes()) + ':' + two(now.getSeconds());
    const L = left(), cd = $('.ew-cd');
    if (cd) { cd.style.display = deadline ? '' : 'none'; cd.innerHTML = L ? `Abgabe in <b>${L.d ? L.d + ' T ' : ''}${two(L.h)}:${two(L.m)}:${two(L.s)}</b>` : 'Abgabe <b>vorbei</b>'; }
    const big = $('.ew-clock');
    if (big) big.innerHTML = L ? `${L.d ? L.d + '<i>T</i> ' : ''}${two(L.h)}<i>:</i>${two(L.m)}<i>:</i>${two(L.s)}` : 'vorbei';
    const mt = $('.t-count .ew-meter i');
    if (mt && deadline) { const start = deadline - 14 * 86400000; mt.style.setProperty('--w', Math.min(100, Math.max(0, (Date.now() - start) / (deadline - start) * 100)).toFixed(1) + '%'); }
  }
  function findDeadline() {
    if (deadline) return;
    const src = ($('.next-date') || {}).textContent || '';
    const m = src.match(/(\d{1,2})\.(\d{1,2})\.(\d{4}),\s*(\d{1,2}):(\d{2})/);
    if (m) { deadline = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime(); deadlineText = `${m[1]}.${m[2]}., ${m[4]}:${m[5]} Uhr`; }
  }

  // Zähler für die Status-Kachel
  let SITE = null;
  const ST = [['offen', 'Offen', 'var(--muted)'], ['ki_erledigt', 'Von KI erledigt', 'var(--p2)'], ['infos', 'Infos fehlen', 'var(--p5)'], ['ueberprueft', 'Überprüft', 'var(--p3)'], ['fertig', 'Abgenommen', 'var(--olive)']];
  function counts(tile) {
    if (!SITE || typeof Ablage === 'undefined' || !Ablage.status.data) return setTimeout(() => counts(tile), 300);
    const ids = SITE.projekte.filter(p => !p.ruht).map(p => p.id);
    const n = k => ids.filter(id => Ablage.status.get(id).status === k).length;
    const vals = ST.map(([k, t, c]) => ({ k, t, c, v: n(k) }));
    tile.querySelector('.ew-stack').innerHTML = vals.filter(x => x.v).map(x => `<i style="--n:${x.v};--c:${x.c}"></i>`).join('');
    tile.querySelector('.ew-legend').innerHTML = vals.map(x => `<li style="--c:${x.c}">${x.t}<b>${x.v}</b></li>`).join('');
    countUp(tile.querySelector('.ew-big'), ids.length);
    requestAnimationFrame(() => tile.querySelector('.ew-stack').classList.add('in'));
  }
  function countUp(el, to) {
    if (still) { el.textContent = to; return; }
    const t0 = performance.now(), D = 1400;
    const f = t => { const p = Math.min(1, (t - t0) / D); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  function home(main) {
    const hero = $('.hero', main); if (!hero || hero.dataset.ew) return; hero.dataset.ew = '1';
    findDeadline();
    const h1 = $('h1', hero), lead = $('.lead', hero);
    const people = $$('.schema-list li', hero).map(li => ({ cls: li.className, href: li.querySelector('a').getAttribute('href'), name: li.querySelector('b').textContent, role: li.querySelector('span:not(.dot)').textContent }));
    const b = document.createElement('div'); b.className = 'ew-bento';
    b.innerHTML = `
      <div class="ew-tile t-hero"><div class="ew-lbl"><span>Projektakte · KI-Vorlesung</span><b>● Live</b></div><div class="ew-h"></div></div>
      <div class="ew-tile t-count"><div class="ew-lbl"><span>Abgabe Prüfungsleistung</span><b>${esc(deadlineText)}</b></div><div class="ew-clock">--:--:--</div>
        <div><p>Vortrag am Freitag, 18.12.2026</p><div class="ew-meter"><i></i></div></div></div>
      <div class="ew-tile t-status"><div class="ew-lbl"><span>Projekte im Umlauf</span><b>ohne ruhende</b></div><div class="ew-big">0</div><div class="ew-stack"></div><ul class="ew-legend"></ul></div>
      ${people.map((p, i) => `<a class="ew-tile t-person ${p.cls}" href="${p.href}"><span class="ew-pn">${i + 1}</span><span><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></a>`).join('')}
      <a class="ew-tile t-link" href="#/gebaeude"><span class="ew-lbl"><span>3D-Modell</span></span><b>Gebäude Bogenfeld 12</b><span class="ew-arr">↗</span></a>`;
    const h = b.querySelector('.ew-h'); h.append(h1, lead);
    hero.prepend(b);
    counts(b.querySelector('.t-status'));
    tick();
  }

  // Lichtkegel folgt dem Mauszeiger auf Kacheln
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('.ew-tile, main > .block, .projlist li, .page-head.proj, .person-head');
    if (!t) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  fetch('data/site.json').then(r => r.json()).then(s => { SITE = s; }).catch(() => {});
  onView((view, main) => {
    rail();
    if (view === 'home') home(main);
    let n = 0;
    $$(':scope > .block > h2:first-child, :scope > .block > .row-between:first-child h2', main).forEach(h => { h.dataset.n = String(++n).padStart(2, '0'); });
    bar();
    reveal(':scope > *:not(.hero), .ew-bento > *, .projlist li, .contact > div', main);
  });
})();
