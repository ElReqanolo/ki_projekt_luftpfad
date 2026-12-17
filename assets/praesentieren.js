/* Präsentationsmodus für die gemeinsame Präsentation (PL-FOLIEN).
 * Zeigt die Folien aus assets/folien.js bildschirmfüllend, eine nach der anderen, wie die Bildschirmpräsentation in PowerPoint.
 * Weiter: Pfeil rechts/unten, Leertaste, Bild ab, Enter, Klick (rechte zwei Drittel), Wischen nach links.
 * Zurück: Pfeil links/oben, Bild auf, Rücktaste, Klick ins linke Drittel, Wischen nach rechts.
 * Pos1/Ende: erste/letzte Folie; Ziffern + Enter: zu Folie N; B oder Punkt: schwarzer Bildschirm;
 * F: Vollbild an/aus; R: Referentenansicht (eigenes Fenster mit Notizen, nächster Folie und Zeit); Esc: beenden.
 * Ohne Abhängigkeiten außer window.Folien; app.js ruft Praesentieren.start() auf.
 */
(function (root) {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zeit = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
  const uhr = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const HILFE = [
    ['→  ↓  Leertaste  Bild ab  Klick', 'nächste Folie'],
    ['←  ↑  Rücktaste  Bild auf', 'vorige Folie'],
    ['Wischen', 'nach links weiter, nach rechts zurück'],
    ['Pos1 / Ende', 'erste / letzte Folie'],
    ['Zahl, dann Enter', 'zu dieser Folie springen'],
    ['B oder .', 'Bildschirm schwarz und zurück'],
    ['F', 'Vollbild an oder aus'],
    ['R', 'Referentenansicht mit Notizen (zweites Fenster)'],
    ['Esc', 'Präsentation beenden']
  ];

  let P = null; // laufender Vortrag

  function start(o) {
    if (P) return;
    const slides = o.slides();
    if (!slides.length) return;
    const el = document.createElement('div');
    el.className = 'pr';
    el.tabIndex = -1;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Präsentation');
    el.innerHTML = `
      <div class="pr-stage"><div class="pr-folie"></div></div>
      <div class="pr-schwarz" hidden></div>
      <div class="pr-sprung" hidden></div>
      <div class="pr-bar" role="toolbar" aria-label="Steuerung der Präsentation">
        <button type="button" data-a="prev" aria-label="Vorige Folie" title="Vorige Folie (←)">‹</button>
        <span class="pr-nr" aria-hidden="true"></span>
        <button type="button" data-a="next" aria-label="Nächste Folie" title="Nächste Folie (→)">›</button>
        <span class="pr-trenn"></span>
        <button type="button" data-a="ref" title="Referentenansicht in einem zweiten Fenster (R)">Referentenansicht</button>
        <button type="button" data-a="voll" title="Vollbild an oder aus (F)">Vollbild</button>
        <button type="button" data-a="hilfe" aria-label="Tastenkürzel" title="Tastenkürzel (?)">?</button>
        <button type="button" data-a="ende" title="Präsentation beenden (Esc)">Beenden</button>
      </div>
      <div class="pr-hilfe" hidden><h2>Tastenkürzel</h2><dl>${HILFE.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        <p>Zwei Bildschirme: Präsentation auf dem Beamer, mit R die Referentenansicht öffnen und ihr Fenster auf den eigenen Bildschirm ziehen. Danach im Präsentationsfenster F für Vollbild drücken.</p>
        <button type="button" data-a="hilfe">Schließen</button></div>
      <p class="vh" aria-live="polite" data-live></p>`;
    P = { o, slides, el, i: Math.min(Math.max(1, o.start || 1), slides.length) - 1, t0: Date.now(), pause: 0, pauseAb: 0, schwarz: false, ref: null, sprung: '', halten: 0, fokus: document.activeElement, timer: null, uhr: null };
    document.body.appendChild(el);
    document.body.classList.add('pr-an');

    const q = s => el.querySelector(s);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (b) { aktion(b.dataset.a); return; }
    });
    // Klick und Wischen auf der Folie: Zeiger-Ereignisse, damit Maus, Stift und Finger gleich behandelt werden
    let down = null;
    const stage = q('.pr-stage');
    stage.addEventListener('pointerdown', e => { if (e.button === 0) down = { x: e.clientX, y: e.clientY, t: Date.now() }; });
    stage.addEventListener('pointerup', e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? weiter(1) : weiter(-1);
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        if (P.schwarz) return schwarz(false);
        const r = stage.getBoundingClientRect();
        weiter(e.clientX < r.left + r.width / 3 ? -1 : 1);
      }
    });
    stage.addEventListener('pointercancel', () => { down = null; });
    q('.pr-schwarz').addEventListener('click', () => schwarz(false));
    let rad = 0;
    el.addEventListener('wheel', e => { e.preventDefault(); const now = Date.now(); if (now - rad < 350 || Math.abs(e.deltaY) < 8) return; rad = now; weiter(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    // Steuerleiste und Mauszeiger nach kurzer Ruhe ausblenden
    let ruhe = 0;
    const wach = () => { el.classList.remove('pr-ruhe'); clearTimeout(ruhe); ruhe = setTimeout(() => { if (P && !q('.pr-bar').matches(':hover')) el.classList.add('pr-ruhe'); }, 2500); };
    el.addEventListener('pointermove', wach);
    P.wach = wach;
    wach();

    document.addEventListener('keydown', taste, true);
    document.addEventListener('fullscreenchange', vollAus);
    document.addEventListener('webkitfullscreenchange', vollAus);
    window.addEventListener('hashchange', ende);
    window.addEventListener('pagehide', ende);
    P.uhr = setInterval(refZeit, 1000);

    zeichnen();
    el.focus();
    vollbild(true);
  }

  function aktion(a) {
    if (!P) return;
    if (a === 'next') weiter(1);
    else if (a === 'prev') weiter(-1);
    else if (a === 'ende') ende();
    else if (a === 'voll') vollbild(!fsEl());
    else if (a === 'ref') referent();
    else if (a === 'hilfe') { const h = P.el.querySelector('.pr-hilfe'); h.hidden = !h.hidden; }
  }

  function taste(e) {
    if (!P) return;
    // Tasten aus der Referentenansicht kommen über dieselbe Funktion
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    const hilfe = P.el.querySelector('.pr-hilfe');
    let ok = true;
    if (/^[0-9]$/.test(k)) { P.sprung = (P.sprung + k).slice(-3); sprungZeigen(); }
    else if (k === 'Enter' && P.sprung) { const n = +P.sprung; P.sprung = ''; sprungZeigen(); if (n >= 1 && n <= P.slides.length) gehe(n - 1); }
    else if (k === 'Escape') { if (P.sprung) { P.sprung = ''; sprungZeigen(); } else if (!hilfe.hidden) hilfe.hidden = true; else ende(); }
    else if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n', 'N'].includes(k)) {
      // Leertaste und Enter auf einem Knopf der Steuerleiste lösen den Knopf aus, nicht „weiter“
      if ((k === ' ' || k === 'Enter') && e.target && e.target.closest && e.target.closest('button')) return;
      weiter(1);
    }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p', 'P'].includes(k)) weiter(-1);
    else if (k === 'Home') gehe(0);
    else if (k === 'End') gehe(P.slides.length - 1);
    else if (k === 'b' || k === 'B' || k === '.') schwarz(!P.schwarz);
    else if (k === 'f' || k === 'F') vollbild(!fsEl());
    else if (k === 'r' || k === 'R' || k === 's' || k === 'S') referent();
    else if (k === '?' || k === 'h' || k === 'H') hilfe.hidden = !hilfe.hidden;
    else ok = false;
    if (ok) { e.preventDefault(); e.stopPropagation(); }
  }

  function sprungZeigen() {
    const s = P.el.querySelector('.pr-sprung');
    s.hidden = !P.sprung;
    s.textContent = P.sprung ? 'Zu Folie ' + P.sprung + ' … (Enter)' : '';
  }

  function weiter(d) {
    if (!P) return;
    if (P.schwarz) return schwarz(false);
    gehe(P.i + d);
  }
  function gehe(i) {
    if (!P) return;
    i = Math.min(Math.max(0, i), P.slides.length - 1);
    if (i === P.i) return;
    P.richtung = i > P.i ? 1 : -1;
    P.i = i;
    zeichnen();
  }
  function schwarz(an) {
    P.schwarz = an;
    P.el.querySelector('.pr-schwarz').hidden = !an;
    refZeichnen();
  }

  const folieHtml = (s, redraw) => P.o.html(s, redraw);

  function zeichnen() {
    if (!P) return;
    const s = P.slides[P.i], f = P.el.querySelector('.pr-folie');
    f.innerHTML = folieHtml(s, zeichnen);
    f.classList.remove('pr-rein', 'pr-zurueck');
    if (P.richtung) { void f.offsetWidth; f.classList.add('pr-rein'); if (P.richtung < 0) f.classList.add('pr-zurueck'); }
    P.el.querySelector('.pr-nr').textContent = `${P.i + 1} / ${P.slides.length}`;
    P.el.querySelector('[data-a="prev"]').disabled = P.i === 0;
    P.el.querySelector('[data-a="next"]').disabled = P.i === P.slides.length - 1;
    P.el.querySelector('[data-live]').textContent = `Folie ${P.i + 1} von ${P.slides.length}${s.titel ? ': ' + s.titel : ''}`;
    refZeichnen();
  }

  // ------------------------------------------------------------------ Vollbild
  function vollbild(an) {
    if (!P) return;
    const d = document.documentElement;
    try {
      if (an && !fsEl()) {
        const r = (d.requestFullscreen || d.webkitRequestFullscreen || (() => null)).call(d);
        if (r && r.catch) r.catch(() => {});
      } else if (!an && fsEl()) {
        P.halten = Date.now() + 1500; // Vollbild verlassen, Präsentation bleibt
        const r = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        if (r && r.catch) r.catch(() => {});
      }
    } catch (e) { /* ohne Vollbild weiter im Fenster */ }
  }
  // Esc im Vollbild fängt der Browser ab und beendet nur das Vollbild. Darum beim Verlassen des Vollbilds
  // auch die Präsentation beenden, außer es war gewollt (Knopf, F) oder das Öffnen der Referentenansicht.
  function vollAus() {
    if (!P) return;
    P.el.classList.toggle('pr-voll', !!fsEl());
    if (!fsEl() && Date.now() > P.halten) ende();
  }

  // ------------------------------------------------------------------ Referentenansicht
  function referent() {
    if (!P) return;
    if (P.ref && !P.ref.closed) { P.ref.focus(); return; }
    P.halten = Date.now() + 2500; // manche Browser verlassen beim Öffnen eines Fensters das Vollbild
    const w = window.open('', 'luftpfad-referent', 'popup=yes,width=1200,height=760');
    if (!w) { hinweis('Das Fenster für die Referentenansicht wurde blockiert. Bitte Pop-ups für diese Seite erlauben.'); return; }
    // Stile als Text übernehmen: Verweise (<link>) in einem per document.write gefüllten Fenster lädt nicht jeder Browser
    const css = [...document.styleSheets].filter(s => s.href && /assets\/style\.css|praesentieren\.css/.test(s.href)).map(s => {
      try { return `<style>${[...s.cssRules].map(r => r.cssText).join('\n').replace(/<\/style/gi, '')}</style>`; } catch (e) { return `<link rel="stylesheet" href="${esc(s.href)}">`; }
    }).join('') + [...document.querySelectorAll('link[rel="stylesheet"][href*="fonts.googleapis"]')].map(l => `<link rel="stylesheet" href="${esc(l.href)}">`).join('');
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Referentenansicht – Luftpfad</title>${css}</head>
      <body class="pr-refdoc">
        <header class="pr-ref-kopf">
          <div class="pr-ref-zeit"><b data-r="lauf">00:00</b><button type="button" data-r="pause">Pause</button><button type="button" data-r="null">Zurücksetzen</button></div>
          <div class="pr-ref-nr" data-r="nr"></div>
          <div class="pr-ref-uhr" data-r="uhr"></div>
        </header>
        <div class="pr-ref-haupt">
          <section class="pr-ref-jetzt"><h2>Aktuelle Folie</h2><div class="pr-ref-folie" data-r="jetzt"></div></section>
          <aside class="pr-ref-seite">
            <section><h2>Nächste Folie</h2><div class="pr-ref-folie pr-ref-klein" data-r="naechste"></div></section>
            <section class="pr-ref-notiz"><h2>Notizen <span><button type="button" data-r="klein" aria-label="Schrift kleiner">A−</button><button type="button" data-r="gross" aria-label="Schrift größer">A+</button></span></h2><div data-r="notiz"></div></section>
          </aside>
        </div>
        <footer class="pr-ref-fuss"><button type="button" data-r="prev">‹ Zurück</button><button type="button" data-r="schwarz">Schwarz (B)</button><button type="button" data-r="ende">Präsentation beenden</button><button type="button" data-r="next" class="pr-ref-weiter">Weiter ›</button></footer>
      </body></html>`);
    w.document.close();
    P.ref = w;
    P.notizGroesse = P.notizGroesse || 1.25;
    const r = s => w.document.querySelector(`[data-r="${s}"]`);
    w.document.addEventListener('keydown', taste, true);
    w.document.addEventListener('click', e => {
      const b = e.target.closest('[data-r]');
      if (!b || !P) return;
      const a = b.dataset.r;
      if (a === 'next') weiter(1);
      else if (a === 'prev') weiter(-1);
      else if (a === 'schwarz') schwarz(!P.schwarz);
      else if (a === 'ende') ende();
      else if (a === 'pause') { if (P.pauseAb) { P.pause += Date.now() - P.pauseAb; P.pauseAb = 0; } else P.pauseAb = Date.now(); refZeit(); }
      else if (a === 'null') { P.t0 = Date.now(); P.pause = 0; P.pauseAb = P.pauseAb ? Date.now() : 0; refZeit(); }
      else if (a === 'klein' || a === 'gross') { P.notizGroesse = Math.min(3, Math.max(.8, P.notizGroesse + (a === 'gross' ? .15 : -.15))); r('notiz').style.fontSize = P.notizGroesse + 'rem'; }
    });
    // Klick auf die nächste Folie: weiter
    r('naechste').addEventListener('click', () => weiter(1));
    w.addEventListener('pagehide', () => { if (P && P.ref === w) P.ref = null; });
    r('notiz').style.fontSize = P.notizGroesse + 'rem';
    refZeichnen();
    refZeit();
  }
  function refZeichnen() {
    if (!P || !P.ref || P.ref.closed) return;
    const d = P.ref.document, r = s => d.querySelector(`[data-r="${s}"]`);
    if (!r('jetzt')) return;
    const s = P.slides[P.i], n = P.slides[P.i + 1];
    r('jetzt').innerHTML = folieHtml(s, zeichnen);
    r('naechste').innerHTML = n ? folieHtml(n, zeichnen) : '<p class="pr-ref-ende">Ende der Präsentation</p>';
    const notiz = String(s.notiz || '').trim();
    r('notiz').innerHTML = notiz ? notiz.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') : '<p class="pr-ref-leer">Keine Notizen zu dieser Folie. Notizen tragen Sie im Folien-Editor unter „Notizen für den Vortrag“ ein.</p>';
    r('nr').textContent = `Folie ${P.i + 1} von ${P.slides.length}${P.schwarz ? ' · Bildschirm schwarz' : ''}`;
    r('prev').disabled = P.i === 0;
    r('next').disabled = P.i === P.slides.length - 1;
    r('schwarz').classList.toggle('an', P.schwarz);
  }
  function refZeit() {
    if (!P || !P.ref || P.ref.closed) return;
    const d = P.ref.document, l = d.querySelector('[data-r="lauf"]');
    if (!l) return;
    const lauf = (P.pauseAb || Date.now()) - P.t0 - P.pause;
    l.textContent = zeit(lauf);
    d.querySelector('[data-r="pause"]').textContent = P.pauseAb ? 'Weiter' : 'Pause';
    d.querySelector('[data-r="uhr"]').textContent = uhr() + ' Uhr';
  }

  function hinweis(t) {
    if (!P) return;
    let h = P.el.querySelector('.pr-hinweis');
    if (!h) { h = document.createElement('p'); h.className = 'pr-hinweis'; h.setAttribute('role', 'status'); P.el.appendChild(h); }
    h.textContent = t;
    clearTimeout(P.hinweisT);
    P.hinweisT = setTimeout(() => h.remove(), 6000);
  }

  function ende() {
    if (!P) return;
    const p = P;
    P = null;
    document.removeEventListener('keydown', taste, true);
    document.removeEventListener('fullscreenchange', vollAus);
    document.removeEventListener('webkitfullscreenchange', vollAus);
    window.removeEventListener('hashchange', ende);
    window.removeEventListener('pagehide', ende);
    clearInterval(p.uhr);
    if (p.ref && !p.ref.closed) p.ref.close();
    if (fsEl()) { try { const r = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (r && r.catch) r.catch(() => {}); } catch (e) { /* egal */ } }
    p.el.remove();
    document.body.classList.remove('pr-an');
    if (p.o.ende) p.o.ende(p.i + 1);
    if (p.fokus && p.fokus.focus && document.contains(p.fokus)) p.fokus.focus();
  }

  root.Praesentieren = { start, ende, aktiv: () => !!P };
})(window);
