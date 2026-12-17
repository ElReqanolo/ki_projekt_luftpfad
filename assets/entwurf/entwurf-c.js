/* Entwurf C „Kino“: Kopfleiste mit Menü, Filmkorn, Scroll-Geschichte mit räumlichem Zeichen, quer laufende Gruppe,
   Zeitschriften-Block mit Countdown, gestapelte Karten, Vorhang beim Seitenwechsel, großer Fuß.
   Liest nur, was app.js in die Seite schreibt; Daten und Logik bleiben unverändert. */
(function () {
  'use strict';
  const { $, $$, reveal, onView, still } = window.Entwurf;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MARK = '<svg viewBox="0 0 40 34" aria-hidden="true"><path class="m1" d="M0 18H13a8 8 0 0 0 8-8V0" fill="none" stroke-width="6"/><path class="m2" d="M0 28.5H15a16 16 0 0 0 16-16V0" fill="none" stroke-width="5.5"/></svg>';
  const two = n => String(n).padStart(2, '0');

  // ---------------------------------------------- Rahmen: Kopfleiste, Korn, Lichtflecken, Vorhang, Fuß
  function chrome() {
    if ($('.ew-top')) return;
    const top = document.createElement('header'); top.className = 'ew-top';
    top.innerHTML = `<a class="ew-logo" href="#/">${MARK}Luftpfad</a><nav aria-label="Schnellzugriff">
      <a href="#/" data-nav="home">Übersicht</a><a href="#/projekte" data-nav="projekte">Projekte</a><a href="#/gebaeude" data-nav="gebaeude">Gebäude</a><a href="#/dateien" data-nav="dateien">Dateien</a></nav>`;
    const mb = $('.menu-btn'); mb.innerHTML = 'Menü <i aria-hidden="true"></i>'; top.append(mb);
    document.body.prepend(top);
    document.body.insertAdjacentHTML('beforeend', `<div class="ew-grain" aria-hidden="true"></div><div class="ew-leak a" aria-hidden="true"></div><div class="ew-leak b" aria-hidden="true"></div><div class="ew-wipe" aria-hidden="true">${MARK}</div>`);
    const f = document.createElement('footer'); f.className = 'ew-foot';
    f.innerHTML = `<p class="ew-say2">Fünf Personen, ein Haus am Bogenfeld und jede Aussage mit Quelle.</p>
      <div class="ew-cols"><div><span class="ew-k">Seiten</span>${$$('.nav-group:not(#nav-persons) > a').map(a => `<a href="${a.getAttribute('href')}">${esc(a.textContent)}</a>`).join('')}</div>
      <div><span class="ew-k">Personen</span><div class="ew-fp"></div></div>
      <div><span class="ew-k">Projektakte</span><a href="#/" class="ew-up">Nach oben ↑</a></div></div>
      <div class="ew-wm" aria-hidden="true">Luftpfad</div><div class="ew-legal"><span>Luftpfad Anlagentechnik GmbH · Haus am Bogenfeld</span><span class="ew-st"></span></div>`;
    document.body.insertBefore(f, $('#drawer'));
    $('.ew-up', f).onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); };
    const fill = () => {
      const ps = $$('#nav-persons a'), st = $('#stand');
      if (!ps.length || !st || !st.textContent) return setTimeout(fill, 250);
      $('.ew-fp', f).innerHTML = ps.map(a => `<a href="${a.getAttribute('href')}">${esc(a.textContent.replace((a.querySelector('small') || {}).textContent || '', '').trim())}</a>`).join('');
      $('.ew-st', f).textContent = st.textContent;
    };
    fill();
  }
  let last = location.hash.split('?')[0];
  addEventListener('hashchange', () => {
    const now = location.hash.split('?')[0]; if (now === last || still) { last = now; return; } last = now;
    const w = $('.ew-wipe'); if (!w) return; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
  });

  // ---------------------------------------------- Scroll-Fortschritt für [data-scrub]
  let ticking = false;
  function scrub() {
    ticking = false;
    $$('[data-scrub]').forEach(el => {
      const r = el.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
      el.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / span)).toFixed(4));
    });
  }
  function track() { const t = $('.ew-track'); if (t) t.closest('.ew-hscroll').style.setProperty('--dx', Math.max(0, t.scrollWidth - innerWidth) + 'px'); }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(scrub); } }, { passive: true });
  addEventListener('resize', () => { track(); scrub(); });
  addEventListener('pointermove', e => {
    const o = $('.ew-obj'); if (!o) return;
    o.style.setProperty('--tx', ((e.clientX / innerWidth) - .5).toFixed(3)); o.style.setProperty('--ty', ((e.clientY / innerHeight) - .5).toFixed(3));
  }, { passive: true });

  // Text in Wörter teilen, die beim Scrollen nacheinander aufleuchten (Quellenmarken bleiben ganz)
  function litWords(p) {
    let i = 0;
    [...p.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return; if (/^\s+$/.test(t)) { frag.append(t); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = t; s.style.setProperty('--i', i++); frag.append(s);
      });
      n.replaceWith(frag);
    });
    p.style.setProperty('--n', i);
  }

  // ---------------------------------------------- Übersicht
  let deadline = null;
  function home(main) {
    const hero = $('.hero', main); if (!hero || hero.dataset.ew) return; hero.dataset.ew = '1';
    const lead = $('.lead', hero);
    const people = $$('.schema-list li', hero).map((li, i) => ({ cls: li.className, href: li.querySelector('a').getAttribute('href'), name: li.querySelector('b').textContent, role: li.querySelector('span:not(.dot)').textContent, n: i + 1 }));
    const first = $(':scope > .block', main);
    const nd = first && $('.next-date', first);
    const tl = first && $('.timeline', first);
    const h3 = tl && tl.previousElementSibling && tl.previousElementSibling.tagName === 'H3' ? tl.previousElementSibling : null;
    const parts = tl ? $$('li', tl).map(li => {
      const a = li.querySelector('a'), b = a.querySelector('b').textContent, who = li.querySelector('.who');
      const whoName = who ? [...who.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim() : '';
      return { cls: li.className, href: a.getAttribute('href'), b, t: a.textContent.replace(b, '').trim(), who: whoName || (who ? who.textContent.trim() : ''), st: li.querySelector('[data-st]') };
    }) : [];
    const ndText = nd ? [...nd.childNodes].filter(n => !(n.classList && (n.classList.contains('qs') || n.classList.contains('q')))).map(n => n.textContent).join('').trim() : '';
    const m = ndText.match(/(\d{1,2})\.(\d{1,2})\.(\d{4}),\s*(\d{1,2}):(\d{2})/);
    if (m) deadline = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime();
    const vortrag = (ndText.match(/Vortrag am ([^,]+, \d{1,2}\.\d{1,2}\.\d{4})/) || [])[1];

    // 1 Bühne mit Zeichen
    const inner = MARK.replace(/^<svg[^>]*>|<\/svg>$/g, '');
    const layers = Array.from({ length: 28 }, (_, k) => `<svg viewBox="-4 -6 48 46" class="${k === 27 ? 'front' : ''}" style="--k:${k}">${inner}</svg>`).join('');
    const giant = 'Luftpfad'.split('').map((c, j) => `<span style="--j:${j}">${c}</span>`).join('');
    const story = document.createElement('div'); story.className = 'ew-story'; story.dataset.scrub = '';
    story.innerHTML = `<div class="ew-stage">
        <div class="ew-giant" aria-hidden="true">${giant}</div>
        <div class="ew-obj-wrap" aria-hidden="true"><div class="ew-obj">${layers}</div></div>
        <div class="ew-cap"><span class="ew-k">Projektakte · KI-Vorlesung</span><p>Anlagentechnik GmbH im Haus am Bogenfeld, Stuttgart-Vaihingen.</p></div>
        <div class="ew-cue">Weiterscrollen<i></i></div>
        <div class="ew-meta">Abgabe Prüfungsleistung<b>${m ? `${m[1]}.${m[2]}. · ${m[4]}:${m[5]} Uhr` : ''}</b></div>
        <div class="ew-say"><span class="ew-k">Was Luftpfad tut</span><p></p></div>
      </div>`;
    $('.ew-say p', story).append(...lead.childNodes);
    litWords($('.ew-say p', story));
    const h1 = document.createElement('h1'); h1.className = 'vh'; h1.textContent = $('h1', hero).textContent; story.prepend(h1);
    hero.prepend(story);

    // 2 Gruppe quer
    const hs = document.createElement('section'); hs.className = 'ew-hscroll'; hs.dataset.scrub = '';
    hs.innerHTML = `<div class="ew-pin"><header><h2>Die<br>Gruppe</h2><p>Fünf Figuren, fünf Ordner, ein Auftrag. Jede Person führt ihre eigenen Projekte.</p></header>
      <div class="ew-track">${people.map(p => `<a class="ew-card ${p.cls}" href="${p.href}"><span class="ew-row"><span>[ Person ${two(p.n)} ]</span><span>↗</span></span>
        <span class="ew-num">${two(p.n)}</span><span><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></a>`).join('')}</div>
      <div class="ew-prog"><i></i></div></div>`;
    hero.after(hs);

    // 3 Zeitschrift
    const mag = document.createElement('section'); mag.className = 'ew-mag'; mag.dataset.scrub = '';
    const d = new Date();
    mag.innerHTML = `<div class="ew-pin"><article class="ew-cover">
        <div class="ew-mh"><span>Ausgabe Nr. ${two(d.getDate())}</span><span>${d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</span><span>Prüfungsleistung</span></div>
        <h2 class="ew-title">Fünf Teile, <i>ein</i> Vortrag.</h2>
        <div class="ew-cols"><p><b>Worum es geht</b>${esc(ndText)}</p>
          <div><b>Abgabe in</b><span class="ew-count">--:--:--</span></div>
          <div><b>Vortrag</b><p>${esc(vortrag || '')}</p><p style="margin-top:.6rem"><a href="#/projekt/PL-FOLIEN">Zur Präsentation →</a></p></div></div>
      </article></div>`;
    hs.after(mag);

    // 4 Gestapelte Karten
    if (parts.length) {
      const st = document.createElement('section'); st.className = 'ew-stack';
      st.innerHTML = `<header><h2>Die fünf<br>Teile</h2><p>Jede Person bearbeitet ihren Teil und trägt ihn vor. Der Stand kommt aus der Ablage.</p></header>
        <ol>${parts.map((p, i) => `<li class="${p.cls}" style="--i:${i}"><a class="ew-sc" href="${p.href}"><span class="ew-n">${i < 5 ? two(i + 1) : '+'}</span>
          <span class="ew-t"><b>${esc(p.t)}</b><small>${esc(p.b)} · ${esc(p.who)}</small></span>
          <span class="ew-side"><span class="ew-stc" data-i="${i}"></span><em>${m ? `${m[1]}.${m[2]}.` : ''}</em>[ Abgabe ]</span></a></li>`).join('')}</ol>`;
      mag.after(st);
      const copy = () => $$('.ew-stc', st).forEach(s => { const o = parts[+s.dataset.i].st; if (o) s.innerHTML = o.innerHTML; });
      [300, 1500, 3500, 7000].forEach(t => setTimeout(copy, t));
      if (nd) nd.classList.add('ew-hidden'); tl.classList.add('ew-hidden'); if (h3) h3.classList.add('ew-hidden');
    }
    requestAnimationFrame(() => { track(); scrub(); });
    tick();
  }
  function tick() {
    const c = $('.ew-count'); if (!c || !deadline) return;
    const ms = deadline - Date.now();
    if (ms <= 0) { c.textContent = 'vorbei'; return; }
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    c.textContent = (d ? d + ' T ' : '') + two(Math.floor(s / 3600) % 24) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60);
  }
  setInterval(tick, 1000);

  onView((view, main) => {
    chrome();
    $$('.ew-top nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (view === 'projekt' ? 'projekte' : view === 'datei' ? 'dateien' : view)));
    if (view === 'home') home(main);
    let n = 0;
    $$(':scope > .block > h2:first-child, :scope > .block > .row-between:first-child h2', main).forEach(h => { h.dataset.n = two(++n); });
    reveal(':scope > .block, :scope > .page-head, .projlist li, .contact > div, .claims > li, .timeline li, .ew-hscroll header, .ew-stack > header', main);
    scrub();
  });
})();
