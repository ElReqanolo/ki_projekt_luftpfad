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
    const hero = $('.hero', main); if (!hero || hero.dataset.ew) return; hero.dataset.ew = '1';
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
    }
    // Personen als Karten
    const list = $('.schema-list', hero);
    if (list) {
      const sec = document.createElement('section'); sec.className = 'ew-team ew-split'; sec.id = 'ew-team';
      sec.innerHTML = '<h2>Die Gruppe</h2>';
      $$('li', list).forEach((li, i) => li.querySelector('a').insertAdjacentHTML('afterbegin', `<span class="ew-n">Person ${String(i + 1).padStart(2, '0')}</span>`));
      sec.append(list); ($('.ew-marquee', main) || hero).after(sec);
    }
  }
  function wrapFirst(h1) { const s = document.createElement('span'); s.textContent = h1.firstChild.textContent; h1.firstChild.replaceWith(s); return s; }

  onView((view, main) => {
    dropdown(); foot();
    if (view === 'home') home(main);
    if (view === 'person') { const h = $('.person-head', main); const n = (location.hash.split('/')[2] || ''); if (h && n) h.dataset.nr = n; }
    numberBlocks(main);
    reveal(':scope > *:not(.hero):not(.ew-marquee), .projlist li, .timeline li, .ew-team li, .contact > div, .claims > li, .ueb li', main);
  });
})();
