/* Entwurf A „Werkbank“: Kopfleiste mit Personen-Menü, Bühne mit Luftkanal-Bögen, Laufband, Personenkarten, großer Fuß. */
(function () {
  'use strict';
  const { $, $$, reveal, words, onView } = window.Entwurf;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Personen-Links in ein Ausklapp-Menü packen
  function dropdown() {
    const g = $('#nav-persons'); if (!g || $('.ew-drop', g)) return;
    const links = $$(':scope > a', g); if (!links.length) return setTimeout(dropdown, 150);
    const d = document.createElement('div'); d.className = 'ew-drop'; links.forEach(a => d.append(a)); g.append(d);
    g.querySelector('h2').tabIndex = 0;
  }
  // Kopfleiste beim Herunterscrollen ausblenden, beim Hochscrollen zeigen
  let y0 = scrollY;
  addEventListener('scroll', () => { const y = scrollY; document.body.classList.toggle('ew-hide', y > 240 && y > y0); y0 = y; }, { passive: true });

  // Großer Fuß; Design-Schalter, Ablage-Einstellungen und Stand ziehen dorthin um
  function foot() {
    if ($('.ew-foot')) return;
    const f = document.createElement('footer'); f.className = 'ew-foot';
    f.innerHTML = `<div class="ew-cols">
      <div><span class="ew-k">Seiten</span>${$$('.nav-group:not(#nav-persons) > a').map(a => `<a href="${a.getAttribute('href')}">${esc(a.textContent)}</a>`).join('')}</div>
      <div><span class="ew-k">Personen</span><div class="ew-fp"></div></div>
      <div><span class="ew-k">Einstellungen</span><div class="ew-fs"></div></div>
      <div><span class="ew-k">Projektakte</span><p>Luftpfad Anlagentechnik GmbH, Haus am Bogenfeld. Webseite einer Studierendengruppe zur KI-Vorlesung.</p></div>
    </div><div class="ew-big" aria-hidden="true">Luftpfad</div>`;
    document.body.insertBefore(f, $('#drawer'));
    ['#theme-btn', '#open-settings', '#stand'].forEach(s => { const el = $(s); if (el) $('.ew-fs', f).append(el); });
    const fill = () => { const ps = $$('#nav-persons a'); if (!ps.length) return setTimeout(fill, 200);
      $('.ew-fp', f).innerHTML = ps.map(a => `<a href="${a.getAttribute('href')}">${esc(a.textContent.replace((a.querySelector('small') || {}).textContent || '', '').trim())}</a>`).join(''); };
    fill();
  }

  function numberBlocks(main) {
    let n = 0;
    $$(':scope > .block > h2:first-child, :scope > .block > .row-between:first-child > h2, :scope > .ew-team > h2', main).forEach(h => { h.dataset.n = String(++n).padStart(2, '0'); });
  }

  function home(main) {
    const hero = $('.hero', main); if (!hero || hero.dataset.ew) return; hero.dataset.ew = '1'; hero.dataset.scrub = '';
    const h1 = $('h1', hero), lead = $('.lead', hero);
    const sub = h1.querySelector('span'); if (sub) sub.classList.add('ew-sub');
    const parts = $$('.timeline', main)[0] ? $$('li', $$('.timeline', main)[0]) : [];
    const nd = $('.next-date', main);
    const due = nd && (nd.textContent.match(/Abgabe bis ([^.]+\.\d+\.\d{4}, [\d:]+ Uhr)/) || [])[1];
    // Kopfzeile, Bögen, Fußzeile der Bühne
    hero.insertAdjacentHTML('afterbegin', `<div class="ew-kick"><span><b>Projektakte</b> · KI-Vorlesung</span><span>Haus am Bogenfeld · Stuttgart-Vaihingen</span><span>${esc(($('#stand') || {}).textContent || '')}</span></div>`);
    // Konzentrische Kanalbögen wie im Logo: waagerecht herein, Bogen, senkrecht hinaus
    const arc = k => { const y = 220 + 50 * k, x = 300 + 50 * k, r = 80 + 50 * k; return `M-200 ${y} H${x - r} A${r} ${r} 0 0 0 ${x} ${y - r} V-200`; };
    const arcs = [0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path class="d" style="--k:${k}" d="${arc(k)}"/>`).join('');
    const flows = [2, 5].map(k => `<path class="f" d="${arc(k)}"/>`).join('');
    hero.insertAdjacentHTML('afterbegin', `<svg class="ew-arcs" viewBox="0 0 700 620" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${arcs}${flows}</svg>`);
    const row = document.createElement('div'); row.className = 'ew-row';
    row.append(lead);
    row.insertAdjacentHTML('beforeend', `<div class="ew-due">Prüfungsleistung<b>${due ? 'Abgabe ' + esc(due) : 'Fünf Teile, ein Vortrag'}</b></div><a class="ew-scroll" href="#/" data-jump="ew-team">Weiter <i>↓</i></a>`);
    hero.append(row);
    $('.ew-scroll', row).onclick = e => { e.preventDefault(); $('.ew-marquee').scrollIntoView({ behavior: 'smooth' }); };
    words(h1.firstChild && h1.firstChild.nodeType === 3 ? wrapFirst(h1) : h1);
    // Laufband mit den Terminen
    if (parts.length) {
      const items = parts.map(li => `<span><a href="${li.querySelector('a').getAttribute('href')}">${esc(li.querySelector('time').textContent.trim().replace('–', ''))} ${esc(li.querySelector('a').textContent.trim())}</a></span>`).join('');
      hero.insertAdjacentHTML('afterend', `<div class="ew-marquee" aria-hidden="true"><div>${items}${items}${items}${items}</div></div>`);
      const big = 'Luftpfad <i>✱</i> Projektakte <i>✱</i> Haus am Bogenfeld <i>✱</i> ';
      $('.ew-marquee', main).insertAdjacentHTML('afterend', `<div class="ew-mq2" aria-hidden="true"><div>${big}${big}${big}</div></div>`);
    }
    // Personen als Karten
    const list = $('.schema-list', hero);
    if (list) {
      const sec = document.createElement('section'); sec.className = 'ew-team ew-split'; sec.id = 'ew-team';
      sec.innerHTML = '<h2>Die Gruppe</h2>';
      $$('li', list).forEach((li, i) => li.querySelector('a').insertAdjacentHTML('afterbegin', `<span class="ew-n">Person ${String(i + 1).padStart(2, '0')}</span>`));
      sec.append(list); ($('.ew-mq2', main) || hero).after(sec);
      sec.insertAdjacentHTML('afterend', '<div class="ew-stats"><div><b data-to="0">0</b><span>Tage bis zum Vortrag</span></div><div><b data-to="0">0</b><span>Projekte</span></div><div><b data-to="5">0</b><span>Personen</span></div><div><b data-to="0">0</b><span>Originaldateien</span></div></div>');
      stats(main);
    }
  }
  // Zahlenreihe: zählt hoch, sobald sie sichtbar wird
  function stats(main) {
    const box = $('.ew-stats', main); if (!box) return;
    fetch('data/site.json').then(r => r.json()).then(S => {
      const b = $$('b', box), m = (($('.next-date', main) || {}).textContent || '').match(/Vortrag am [^,]+, (\d{1,2})\.(\d{1,2})\.(\d{4})/);
      const days = m ? Math.max(0, Math.ceil((new Date(+m[3], +m[2] - 1, +m[1]) - new Date().setHours(0, 0, 0, 0)) / 86400000)) : 0;
      b[0].dataset.to = days; b[1].dataset.to = S.projekte.length; b[3].dataset.to = S.dateien.length;
      const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.disconnect();
        b.forEach(x => { const to = +x.dataset.to, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 1600); x.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); }));
      io.observe(box);
    }).catch(() => {});
  }
  function wrapFirst(h1) { const s = document.createElement('span'); s.textContent = h1.firstChild.textContent; h1.firstChild.replaceWith(s); return s; }

  // Scroll-Fortschritt, Laufschrift nach Scrollen, Mauszeiger, Kippen der Kacheln, Zeichen-Rauschen
  let tk = false;
  addEventListener('scroll', () => { if (tk) return; tk = true; requestAnimationFrame(() => { tk = false;
    $$('[data-scrub]').forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / Math.max(1, r.height))).toFixed(4)); });
    const q = $('.ew-mq2 div'); if (q) q.style.setProperty('--x', (-(scrollY * .45) % (q.scrollWidth / 3)) + 'px');
  }); }, { passive: true });
  const cur = document.createElement('div'); cur.className = 'ew-cur'; cur.setAttribute('aria-hidden', 'true'); document.body.append(cur);
  addEventListener('pointermove', e => {
    cur.style.setProperty('--cx', e.clientX + 'px'); cur.style.setProperty('--cy', e.clientY + 'px');
    const t = e.target.closest ? e.target : null;
    const tile = t && t.closest('.projlist li, .ew-team li');
    cur.classList.toggle('big', !!tile); cur.textContent = tile ? 'Öffnen' : '';
    cur.classList.toggle('link', !tile && !!(t && t.closest('a, button, summary, select, input')));
    const li = t && t.closest('.projlist li');
    if (li) { const r = li.getBoundingClientRect(); li.style.setProperty('--rx', (((e.clientX - r.left) / r.width) - .5) * 8 + 'deg'); li.style.setProperty('--ry', (.5 - ((e.clientY - r.top) / r.height)) * 8 + 'deg'); }
  }, { passive: true });
  document.addEventListener('pointerout', e => { const li = e.target.closest && e.target.closest('.projlist li'); if (li && !li.contains(e.relatedTarget)) { li.style.setProperty('--rx', '0deg'); li.style.setProperty('--ry', '0deg'); } });
  const CH = '01#%&*+<>/[]=ABCDEFX';
  function scramble(el) {
    const fin = el.dataset.n, n0 = performance.now();
    const f = t => { const p = Math.min(1, (t - n0) / 700); el.dataset.n = fin.split('').map((c, i) => p * fin.length > i + .5 ? c : CH[Math.floor(Math.random() * CH.length)]).join(''); if (p < 1) requestAnimationFrame(f); else el.dataset.n = fin; };
    requestAnimationFrame(f);
  }
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sio.unobserve(e.target); scramble(e.target); } }));
  // Magnetischer Knopf
  addEventListener('pointermove', e => { const b = $('.ew-scroll i'); if (!b) return; const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    b.style.transform = Math.hypot(dx, dy) < 120 ? `translate(${dx * .3}px, ${dy * .3}px)` : ''; }, { passive: true });

  onView((view, main) => {
    dropdown(); foot();
    if (view === 'home') home(main);
    if (view === 'person') { const h = $('.person-head', main); const n = (location.hash.split('/')[2] || ''); if (h && n) h.dataset.nr = n; }
    numberBlocks(main);
    $$('[data-n]', main).forEach(h => { if (!h.dataset.sc) { h.dataset.sc = '1'; sio.observe(h); } });
    reveal(':scope > *:not(.hero):not(.ew-marquee), .projlist li, .timeline li, .ew-team li, .contact > div, .claims > li, .ueb li', main);
  });
})();
