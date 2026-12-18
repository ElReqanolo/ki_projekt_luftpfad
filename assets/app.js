/* Luftpfad Anlagentechnik – Projektakte. Einseitige Anwendung ohne Abhängigkeiten. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const main = $('#main');
  let S, FILES = {}, PROJ = {}, PERS = {}, CITES = {}, SEARCH = null;

  const COLORS = { 1: 'p1', 2: 'p2', 3: 'p3', 4: 'p4', 5: 'p5' };
  const AREA_LABEL = { Allgemein: 'Allgemein', Datenraum: 'Datenraum (Kursteam)', Person_1: 'Person 1', Person_2: 'Person 2', Person_3: 'Person 3', Person_4: 'Person 4', Person_5: 'Person 5' };
  const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
  const fileUrl = f => 'files/' + f.path.split('/').map(encodeURIComponent).join('/');
  const slug = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 42).replace(/_$/, '');
  const projFolder = p => p.ordner || `${p.id}_${slug(p.titel.split(':')[0])}`;
  const personDot = n => `<span class="dot ${COLORS[n]}" aria-hidden="true"></span>`;
  const personLink = n => { const p = PERS[n]; if (!p) return '<span class="muted">noch nicht zugeteilt</span>'; return `<a class="plink ${COLORS[n]}" href="#/person/${n}">${personDot(n)}${esc(p.name)}</a>`; };
  const ext = f => `<span class="ext ext-${f.ext}">${esc(f.ext)}</span>`;

  // ------------------------------------------------------------------ Projektstatus
  const ST = {
    offen: { cls: 'st-offen', label: () => 'Offen' },
    ki_erledigt: { cls: 'st-ki', label: o => o.runde > 1 ? `Von KI überarbeitet (Runde ${o.runde})` : 'Von KI erledigt' },
    infos: { cls: 'st-info', label: () => 'Infos benötigt' },
    ueberprueft: { cls: 'st-check', label: () => 'Überprüft, KI bessert nach' },
    fertig: { cls: 'st-done', label: () => 'Abgenommen' }
  };
  const AGENT_ZEIT = 'montags um 9:30 Uhr';
  // Zuteilbare Projekte (Prüfungsteile): die Person steht in status.json, nicht im Inhalt
  function syncAssign() {
    if (!Ablage.status.data) return false;
    let changed = syncCustom();
    S.projekte.filter(p => p.zuteilbar).forEach(p => {
      const v = +Ablage.status.get(p.id).person || null;
      if (p.person !== v) { p.person = v; p.persons = v ? [v] : []; changed = true; }
    });
    return changed;
  }
  // Eigene Projekte der Gruppe (G01, G02 …): auf der Webseite angelegt, die Angaben stehen in
  // status.json unter "eigen". Sie kommen zu den Projekten aus data/site.json hinzu.
  const EIGEN_KETTE = 'Eigene Projekte der Gruppe';
  const BASE_IDS = new Set();
  const isoToDe = v => { const m = String(v || '').match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; };
  const deToIso = v => { const m = String(v || '').match(/^(\d\d)\.(\d\d)\.(\d{4})$/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  function customProject(id, o) {
    const e = o.eigen || {}, person = +o.person || null;
    const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
    return {
      id, eigen: true, titel: String(e.titel || id).slice(0, 120), person,
      persons: [...new Set([person, ...(e.beteiligt || []).map(Number)])].filter(n => PERS[n]),
      kette: EIGEN_KETTE, due: /^\d\d\.\d\d\.\d{4}$/.test(e.due || '') ? e.due : '', aufwand: String(e.aufwand || 'nach Absprache'),
      worum: esc(e.worum || '').replace(/\n/g, '<br>'), fakten: [], abgabe: lines(e.abgabe).map(esc), beteiligte: [],
      angelegt: { von: e.von || '', am: e.am || '' }, roh: e,
      ordner: /^G\d+_[A-Za-z0-9_]+$/.test(e.ordner || '') && e.ordner.startsWith(id + '_') ? e.ordner : ''
    };
  }
  function syncCustom() {
    const sp = Ablage.status.data.projekte || {};
    const ids = Object.keys(sp).filter(id => sp[id] && sp[id].eigen && !BASE_IDS.has(id)).sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
    const sig = JSON.stringify(ids.map(id => [id, sp[id].eigen, sp[id].person]));
    if (sig === (syncCustom.sig || '[]')) return false;
    syncCustom.sig = sig;
    S.projekte = S.projekte.filter(p => !p.eigen);
    Object.keys(PROJ).forEach(id => { if (PROJ[id].eigen) delete PROJ[id]; });
    ids.forEach(id => { const p = customProject(id, sp[id]); S.projekte.push(p); PROJ[id] = p; });
    S.ketten[EIGEN_KETTE] = 'von der Gruppe auf der Webseite angelegt';
    return true;
  }
  // Anlegen darf jede angemeldete Person mit Personennummer und das Admin-Konto
  const canCreate = () => { const me = Ablage.auth.user(); return !!(me && (me.person || me.role === 'admin')); };
  const canEditCustom = p => { const me = Ablage.auth.user(); return !!(p && p.eigen && me && (me.role === 'admin' || me.person === p.person)); };
  const newBtn = () => canCreate() ? '<a class="btn primary" href="#/neu">Neues Projekt anlegen</a>'
    : Ablage.auth.enabled() && !Ablage.auth.user() ? '<button type="button" class="link" data-login>Zum Anlegen eines Projekts anmelden</button>' : '';
  const fmtDT = iso => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? esc(iso) : d.toLocaleDateString('de-DE') + ', ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr'; };
  const stBadge = o => { const d = ST[o.status] || ST.offen; return `<span class="badge ${d.cls}">${o.status === 'fertig' ? '<span aria-hidden="true">✓ </span>' : ''}${esc(d.label(o))}</span>`; };
  function paintStatus() {
    if (!Ablage.status.data) return;
    $$('[data-st]').forEach(el => { el.innerHTML = stBadge(Ablage.status.get(el.dataset.st)); });
    $$('[data-due]').forEach(el => el.classList.toggle('overdue', overdue(PROJ[el.dataset.due])));
    // Zähler am Menüpunkt: eigene Projekte, die auf Prüfung (von KI erledigt) oder Infos warten
    const me = Ablage.auth.user(), pl = $('.nav a[data-nav="projekte"]');
    const todo = me && me.person ? S.projekte.filter(p => p.person === me.person && ['ki_erledigt', 'infos'].includes(Ablage.status.get(p.id).status)).length : 0;
    const old = pl.querySelector('.nav-count'); if (old) old.remove();
    if (todo) pl.insertAdjacentHTML('beforeend', `<span class="nav-count">${todo}<span class="vh"> eigene Projekte warten auf Sie</span></span>`);
    const sum = $('#st-summary');
    if (sum) {
      const ids = S.projekte.map(p => p.id);
      const n = k => ids.filter(id => Ablage.status.get(id).status === k).length;
      const last = Ablage.status.data.letzterLauf;
      sum.innerHTML = `${Object.keys(ST).map(k => `<span>${stBadge({ status: k, runde: 1 })} <b>${n(k)}</b></span>`).join('')}
        <span class="muted">Letzter Lauf des Agenten: ${last ? fmtDT(last) : 'noch keiner'} · läuft ${AGENT_ZEIT}</span>`;
    }
  }

  function toast(msg, ms = 3200) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms);
  }
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  async function zipFiles(list, name) {
    toast(`ZIP wird gepackt (${list.length} Dateien) …`, 60000);
    const entries = [];
    for (const f of list) entries.push({ name: f.path, data: new Uint8Array(await (await fetch(fileUrl(f))).arrayBuffer()) });
    download(makeZip(entries), name); toast('ZIP heruntergeladen.');
  }

  // ------------------------------------------------------------------ Laden
  async function boot() {
    try { S = await (await fetch('data/site.json', { cache: 'no-cache' })).json(); } catch (e) {
      main.innerHTML = `<div class="empty"><h1>Daten nicht gefunden</h1><p>Die Datei data/site.json fehlt. Bauen Sie die Daten mit <code>python3 tools/build.py</code> und öffnen Sie die Seite über einen Webserver (nicht als Datei).</p></div>`;
      return;
    }
    S.dateien.forEach(f => FILES[f.id] = f);
    S.projekte.forEach(p => { PROJ[p.id] = p; BASE_IDS.add(p.id); });
    S.personen.forEach(p => PERS[p.nr] = p);
    indexCitations();
    $('#stand').textContent = 'Stand der Unterlagen: ' + S.stand;
    $('#nav-persons').insertAdjacentHTML('beforeend', S.personen.map(p =>
      `<a href="#/person/${p.nr}" data-nav="person-${p.nr}" class="${COLORS[p.nr]}">${personDot(p.nr)}<span>${esc(p.name)}<small>${esc(p.funktion.split(' (')[0])}</small></span></a>`).join(''));
    window.addEventListener('hashchange', route);
    route();
    Ablage.status.load().then(() => { if (syncAssign() || /nach=status/.test(location.hash)) route(); paintStatus(); const sp = $('#st-panel'); if (sp) { statusPanel(sp, PROJ[sp.dataset.id]); projFiles(PROJ[sp.dataset.id]); } foStatusAbgleich(); });
  }
  function indexCitations() {
    const add = (html, where) => (String(html).match(/data-file="([0-9a-f]+)"/g) || []).forEach(m => {
      const id = m.slice(11, -1); (CITES[id] = CITES[id] || new Map()).set(where.key, where);
    });
    const walk = (o, where) => { if (typeof o === 'string') add(o, where); else if (o && typeof o === 'object') Object.values(o).forEach(v => walk(v, where)); };
    S.projekte.forEach(p => walk(p, { key: 'p' + p.id, label: `${p.id} ${p.titel}`, href: `#/projekt/${p.id}` }));
    S.personen.forEach(p => walk(p.profil.concat([p.quelle]), { key: 'n' + p.nr, label: p.name, href: `#/person/${p.nr}` }));
    walk(S.firma, { key: 'firma', label: 'Unternehmen', href: '#/firma' });
  }

  // ------------------------------------------------------------------ Routing
  function route() {
    const [, view, a, b] = (location.hash || '#/').split('/');
    closeDrawer();
    document.body.classList.remove('nav-open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
    const nav = view === 'person' ? 'person-' + a : view === 'projekt' || view === 'neu' ? 'projekte' : view === 'datei' ? 'dateien' : (view || 'home');
    $$('.nav a[data-nav]').forEach(x => x.toggleAttribute('aria-current', x.dataset.nav === nav));
    const views = { '': home, firma, gebaeude, projekte, projekt: () => b === 'bearbeiten' ? projektForm(PROJ[a] || null, a) : projekt(a), dateien, datei: () => datei(a, b), person: () => person(a, b), suche: () => suche(decodeURIComponent(a || '')), admin, notizen: () => notizen(a, b), folien: foVollbild, neu: () => projektForm(null) };
    const fp = $('#fo-page'); if (fp && view !== 'folien') fp.remove();
    document.body.classList.toggle('fo-vollbild', view === 'folien');
    (views[view || ''] || home)();
    paintStatus();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ Übersicht
  function home() {
    const ps = S.personen;
    const W = 980, y = 70, xs = ps.map((_, i) => 100 + i * 192);
    const svg = `<svg class="schema" viewBox="0 0 ${W} 230" role="img" aria-label="Die fünf Personen der Gruppe, verbunden wie Abzweige eines Luftkanals">
      <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="arrow"/></marker></defs>
      <rect x="10" y="${y - 16}" width="${W - 40}" height="32" rx="4" class="duct"/>
      <path d="M24 ${y} H${W - 50}" class="flow" marker-end="url(#arr)"/>
      ${ps.map((p, i) => `<a href="#/person/${p.nr}" class="branch ${COLORS[p.nr]}">
          <rect x="${xs[i] - 9}" y="${y + 16}" width="18" height="62" class="stub"/>
          <circle cx="${xs[i]}" cy="${y + 96}" r="17" class="node"/>
          <text x="${xs[i]}" y="${y + 101}" class="node-n">${p.nr}</text>
          <text x="${xs[i]}" y="${y + 138}" class="node-name">${esc(p.name)}</text>
          <text x="${xs[i]}" y="${y + 156}" class="node-role">${esc(p.funktion.split(' (')[0].replace('Servicetechniker ', 'Service '))}</text>
        </a>`).join('')}
    </svg>`;
    const A = S.firma.ansteht;
    const blaetter = S.projekte.filter(p => p.ruht).slice().sort((a, b) => a.person - b.person || a.id.localeCompare(b.id));
    const lage = S.firmenbriefing.sections.find(s => s.title.startsWith('19'));
    const eigene = S.projekte.filter(p => p.eigen);
    main.innerHTML = `
      <section class="hero">
        <h1>Luftpfad <span>Anlagentechnik GmbH</span></h1>
        <p class="lead">${S.firma.kurz} <span class="qs">${S.firma.kurzQuelle}</span></p>
        ${svg}
        <ul class="schema-list">${ps.map(p => `<li class="${COLORS[p.nr]}"><a href="#/person/${p.nr}">${personDot(p.nr)}<b>${esc(p.name)}</b> <span>${esc(p.funktion.split(' (')[0])}</span></a></li>`).join('')}</ul>
      </section>
      <section class="block">
        <h2>Was ansteht</h2>
        <p class="next-date">${A.sitzung}</p>
        ${(m => m && toDate(m[0]) < today())(A.sitzung.match(/\d{1,2}\.\d{1,2}\.\d{4}/)) ? `<p class="ruht-note"><b>Dieser Termin ist vorbei.</b> Die Angaben stammen aus den Unterlagen (Stand ${esc(S.stand)}) und werden erst mit neuen Unterlagen aktualisiert.</p>` : ''}
        <p>${A.pflicht}</p>
        ${A.pruefung ? `<h3>Die fünf Teile</h3>
        <ol class="timeline">${A.pruefung.map(t => ({ ...t, person: (PROJ[t.id] || {}).person })).map(t => `<li class="${COLORS[t.person] || ''}">
          <time>${esc((PROJ[t.id] || {}).due ? PROJ[t.id].due.slice(0, 6) : '')}</time>
          <a href="#/projekt/${t.id}"><b>${esc(t.t.split(',')[0])}</b> ${esc(t.t.split(', ').slice(1).join(', '))}</a>
          <span class="who"><span data-st="${t.id}"></span>${t.person ? personDot(t.person) + esc(PERS[t.person].name) : '<span class="muted">noch nicht zugeteilt</span>'}</span></li>`).join('')}${(f => f ? `<li class="fo-alle">
          <time>${esc(f.due.slice(0, 6))}</time>
          <a href="#/projekt/${f.id}"><b>Präsentation</b> ${esc(f.titel)}</a>
          <span class="who"><span data-st="${f.id}"></span>alle fünf, jede Person ihren Teil</span></li>` : '')(PROJ['PL-FOLIEN'])}</ol>` : ''}
        <h3>Was erwartet ist</h3>
        <ul class="claims">${A.erwartet.map(li).join('')}</ul>
        <h3>Freiwillige Übungen</h3>
        <ul class="ueb">${A.freiwillig.map(u => `<li><span class="size">${esc(u.g)}</span><a href="#/projekt/${u.id}">${esc(u.t)}</a><span data-st="${u.id}"></span> <span class="qs">${u.q}</span></li>`).join('')}</ul>
      </section>
      <section class="block" id="eigene">
        <div class="row-between"><h2>Eigene Projekte der Gruppe <small>${eigene.length}</small></h2>${newBtn()}</div>
        <p class="hint">Projekte, die jemand aus der Gruppe hier auf der Webseite angelegt hat. Federführend ist, wer das Projekt angelegt hat; der KI-Agent bearbeitet sie wie die übrigen Projekte (${AGENT_ZEIT}).</p>
        ${eigene.length ? `<ol class="timeline">${eigene.map(p => `<li class="${COLORS[p.person] || ''}">
          <time>${p.due ? esc(p.due.slice(0, 6)) : '–'}</time>
          <a href="#/projekt/${p.id}"><b>${esc(p.id)}</b> ${esc(p.titel)}</a>
          <span class="who"><span data-st="${p.id}"></span>${PERS[p.person] ? personDot(p.person) + esc(PERS[p.person].name) : '<span class="muted">ohne Person</span>'}</span></li>`).join('')}</ol>`
          : `<p class="muted">${Ablage.status.data ? 'Noch keine eigenen Projekte.' : 'Wird geladen …'}</p>`}
      </section>
      <section class="block">
        <h2>Aufgabenblätter der Figuren</h2>
        <p class="hint">${A.ruht}</p>
        <p class="st-summary" id="st-summary"></p>
        <ol class="timeline">${blaetter.map(p => `<li class="${COLORS[p.person]}">
          <time class="rest">ruht</time>
          <a href="#/projekt/${p.id}"><b>${esc(p.id)}</b> ${esc(p.titel)}</a>
          <span class="who"><span data-st="${p.id}"></span>${personDot(p.person)}${esc(PERS[p.person].name)}</span></li>`).join('')}</ol>
      </section>
      ${lage ? `<section class="block">
        <h2>Die Lage im November 2026</h2>
        <div class="prose">${lage.parts.map(x => x.html).join('')}</div>
        <p class="src-note">Quelle: ${qLink(S.firmenbriefing.file, 'Abschnitt 19, S. ' + lage.page)}</p>
      </section>` : ''}`;
  }
  const dueText = p => p.eigen && !p.due ? 'ohne feste Frist' : p.pruefung ? 'Abgabe bis ' + esc(p.due) + ', 18:00 Uhr' : p.ruht ? 'ruht bis auf Weiteres' : p.freiwillig ? 'freiwillig bis ' + esc(p.due.slice(0, 6)) : 'bis ' + esc(p.due);
  const toDate = d => { const [t, m, j] = d.split('.'); return new Date(+j, +m - 1, +t).getTime(); };
  const today = () => new Date().setHours(0, 0, 0, 0);
  const overdue = p => !!p.due && !p.ruht && !p.freiwillig && toDate(p.due) < today() && Ablage.status.get(p.id).status !== 'fertig';
  function qLink(fileId, loc) {
    const f = FILES[fileId]; if (!f) return '';
    const lab = (f.name.startsWith('Firmenbriefing') ? 'Firmenbriefing' : f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ')) + (loc ? ', ' + loc : '');
    return `<a class="q" href="#/datei/${f.id}" data-file="${f.id}" data-loc="${esc(loc || '')}" title="Quelle: ${esc(f.path)}">${esc(lab)}</a>`;
  }

  // ------------------------------------------------------------------ Gebäude (3D-Modell Objektwelt)
  let GEB = null;
  async function gebaeude() {
    main.innerHTML = '<p class="hint">Gebäudedaten werden geladen …</p>';
    if (!GEB) {
      try { GEB = await (await fetch('data/gebaeude.json', { cache: 'no-cache' })).json(); }
      catch (e) { main.innerHTML = '<p class="hint">Die Gebäudedaten konnten nicht geladen werden.</p>'; return; }
    }
    if (!location.hash.startsWith('#/gebaeude')) return;
    const G = GEB, C = S.gebaeude || {};
    const mq = (id) => `<a class="q ext" href="${esc(G.quelle)}" target="_blank" rel="noopener" title="Quelle: 3D-Modell Objektwelt${id ? ', Objekt ' + esc(id) : ''}">3D-Modell${id ? ', ' + esc(id) : ''}</a>`;
    const fl = G.geschosse.map(g => g.label);
    const k = G.klappen;
    main.innerHTML = `
      <header class="page-head"><h1>Gebäude Bogenfeld 12</h1>
        <p class="lead">Räume, Lüftungsanlagen und Brandschutzklappen aus dem 3D-Modell „Objektwelt“, Modellstand ${esc(G.stand)} (Version ${esc(G.version)}, ${G.objekte.toLocaleString('de-DE')} Objekte). ${mq('')}</p>
        <p><a class="btn" href="${esc(G.quelle)}" target="_blank" rel="noopener">3D-Modell öffnen</a></p></header>
      <nav class="toc" aria-label="Auf dieser Seite">
        <a href="#/gebaeude" data-jump="g-einordnung">Einordnung</a><a href="#/gebaeude" data-jump="g-geschosse">Geschosse</a><a href="#/gebaeude" data-jump="g-nutzer">Nutzer</a><a href="#/gebaeude" data-jump="g-lueftung">Lüftungsanlagen</a><a href="#/gebaeude" data-jump="g-klappen">Brandschutzklappen</a><a href="#/gebaeude" data-jump="g-raeume">Raumliste</a>
      </nav>
      <section class="block" id="g-einordnung"><h2>Einordnung</h2>
        <ul class="claims">
          <li>Das Modell ist ein Planungsmodell des Hauses mit Räumen, Technik und Brandschutz. Viele Werte darin sind abgeleitet oder als Kandidat markiert. Was tatsächlich gebaut ist und was Luftpfad vertraglich schuldet, entscheiden weiter die Unterlagen im Paket. ${mq('')}</li>
          ${(C.einordnung || []).map(li).join('')}
        </ul>
        ${C.projekte ? `<h3>Wofür das in unseren Projekten hilft</h3><ul class="claims">${C.projekte.map(x => PROJ[x.id] ? `<li><a href="#/projekt/${x.id}"><b>${esc(x.id)}</b></a> ${esc(x.t)}</li>` : '').join('')}</ul>` : ''}
      </section>
      <section class="block" id="g-geschosse"><h2>Geschosse</h2>
        <table class="grid"><thead><tr><th>Geschoss</th><th class="num">Räume</th><th class="num">Fläche m²</th><th class="num">Brandschutzklappen</th></tr></thead>
        <tbody>${G.geschosse.slice().reverse().map(g => `<tr><th scope="row">${esc(g.label)}</th><td class="num">${g.raeume}</td><td class="num">${g.flaeche.toLocaleString('de-DE')}</td><td class="num">${(k.nachGeschoss.find(x => x.geschoss === g.label) || {}).anzahl || '–'}</td></tr>`).join('')}</tbody></table>
        <p class="src-note">Netto-Raumflächen laut Modell. ${mq('')}</p>
      </section>
      <section class="block" id="g-nutzer"><h2>Nutzer laut Raumbezeichnung</h2>
        <p class="hint">Im Modell tragen die Räume den Namen ihres Nutzers als Vorsilbe, zum Beispiel „Signalsteg Büro Entwicklung West“. Daraus ergibt sich diese Liste.</p>
        <table class="grid"><thead><tr><th>Nutzer</th><th>Geschoss</th><th class="num">Räume</th><th class="num">Fläche m²</th></tr></thead>
        <tbody>${G.nutzer.map(n => `<tr><th scope="row"><a href="#/gebaeude" data-nutzer="${esc(n.name)}">${esc(n.name)}</a></th><td>${n.geschosse.map(esc).join(', ')}</td><td class="num">${n.raeume}</td><td class="num">${n.flaeche.toLocaleString('de-DE')}</td></tr>`).join('')}</tbody></table>
        <p class="src-note">${mq('')}</p>
      </section>
      <section class="block" id="g-lueftung"><h2>Lüftungsanlagen</h2>
        <table class="grid"><thead><tr><th>Anlage</th><th>Geschosse mit Auslässen</th><th class="num">Zuluft</th><th class="num">Abluft</th><th class="num">Räume</th></tr></thead>
        <tbody>${G.lueftung.map(l => `<tr><th scope="row">${esc(l.name)}<div class="qs">${mq(l.id)}</div></th><td>${l.geschosse.map(esc).join(', ') || '–'}</td><td class="num">${l.zuluft || '–'}</td><td class="num">${l.abluft || '–'}</td><td class="num">${l.raeume || '–'}</td></tr>`).join('')}</tbody></table>
        <p class="src-note">Gezählt sind Zu- und Abluftauslässe, die das Modell einem Raum zuordnet. Räume ohne eigene Auslässe, etwa über Raumgeräte versorgt, fehlen in dieser Zählung.</p>
      </section>
      <section class="block" id="g-klappen"><h2>Brandschutzklappen</h2>
        <p class="next-date">${k.gesamt} Brandschutzklappen im Modell, dazu ${k.kuechenabluft} Absperrvorrichtung in der Küchenabluft. ${mq('')}</p>
        <table class="grid"><thead><tr><th>Klasse</th><th>Einbau</th><th class="num">Anzahl</th></tr></thead>
        <tbody>${k.nachKlasse.map(x => `<tr><td>${esc(x.klasse)}</td><td>${esc(x.einbau)}</td><td class="num">${x.anzahl}</td></tr>`).join('')}
          <tr><td colspan="2">davon Überströmklappen</td><td class="num">${k.ueberstroem}</td></tr></tbody></table>
        ${C.klappenAbgleich ? `<h3>Abgleich mit den Prüfprotokollen von Luftpfad</h3><p>${C.klappenAbgleich}</p>
          <p class="ok-note"><b>Ergebnis:</b> Modell und Prüfprotokolle stimmen in der Gesamtzahl, je Geschoss und je Klasse überein.</p>` : ''}
        <p class="src-note">Status aller Klappen im Modell: Maßnahme zugeordnet, Produkt und Nachweis offen. ${mq('')}</p>
      </section>
      <section class="block" id="g-raeume"><h2>Raumliste</h2>
        <div class="proj-tools">
          <label class="proj-filter">Geschoss <select id="g-fl"><option value="">alle</option>${fl.map(f => `<option>${esc(f)}</option>`).join('')}</select></label>
          <label class="proj-filter">Nutzer <select id="g-nu"><option value="">alle</option>${G.nutzer.map(n => `<option>${esc(n.name)}</option>`).join('')}</select></label>
          <label class="proj-filter">Suche <input id="g-q" type="search" placeholder="Raumname oder Nummer"></label>
          <span class="count" id="g-count"></span>
        </div>
        <table class="grid"><thead><tr><th>Nr.</th><th>Raum</th><th>Geschoss</th><th>Nutzung</th><th class="num">Fläche m²</th></tr></thead><tbody id="g-rows"></tbody></table>
        <p class="src-note">Raumnummer = Endung der Raum-ID im Modell. ${mq('')}</p>
      </section>`;
    const paint = () => {
      const f = $('#g-fl').value, n = $('#g-nu').value, q = $('#g-q').value.trim().toLowerCase();
      const rows = G.raeume.filter(r => (!f || r.geschoss === f) && (!n || r.nutzer === n) && (!q || (r.nr + ' ' + r.name).toLowerCase().includes(q)));
      $('#g-rows').innerHTML = rows.map(r => `<tr title="${esc(r.id)}"><td class="num">${esc(r.nr)}</td><td>${esc(r.name)}</td><td>${esc(r.geschoss)}</td><td>${esc(r.nutzung)}</td><td class="num">${r.flaeche.toLocaleString('de-DE')}</td></tr>`).join('');
      $('#g-count').textContent = `${rows.length} von ${G.raeume.length} Räumen`;
    };
    ['g-fl', 'g-nu'].forEach(id => $('#' + id).onchange = paint);
    $('#g-q').oninput = paint;
    main.querySelectorAll('[data-jump]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.jump).scrollIntoView({ behavior: 'smooth' }); });
    main.querySelectorAll('[data-nutzer]').forEach(a => a.onclick = e => { e.preventDefault(); $('#g-nu').value = a.dataset.nutzer; paint(); document.getElementById('g-raeume').scrollIntoView({ behavior: 'smooth' }); });
    paint();
  }

  // ------------------------------------------------------------------ Unternehmen
  function firma() {
    const F = S.firma;
    main.innerHTML = `
      <header class="page-head"><h1>${esc(F.name)}</h1><p class="lead">${F.kurz} <span class="qs">${F.kurzQuelle}</span></p></header>
      <nav class="toc" aria-label="Auf dieser Seite">
        <a href="#steckbrief">Steckbrief</a><a href="#leistung">Leistung</a><a href="#vertraege">Verträge</a><a href="#gegenueber">Gegenüber</a><a href="#chronik">Chronik</a><a href="#abweichungen">Abweichungen</a><a href="#briefing">Firmenbriefing</a><a href="#kurs">Kursunterlagen</a>
      </nav>
      <section class="block" id="steckbrief"><h2>Steckbrief</h2>
        <table class="facts"><tbody>${F.steckbrief.map(r => `<tr><th scope="row">${esc(r.k)}</th><td>${r.v}<div class="qs">${r.q}</div></td></tr>`).join('')}</tbody></table>
      </section>
      <section class="block" id="leistung"><h2>Was wir tun und was nicht</h2><ul class="claims">${F.leistung.map(li).join('')}</ul>
        <h3>Unsere Rolle im Haus Bogenfeld 12</h3><ul class="claims">${F.rolle.map(li).join('')}</ul></section>
      <section class="block" id="vertraege"><h2>Verträge</h2>
        <table class="grid"><thead><tr><th>Vertrag</th><th>Partner</th><th>Beginn</th><th>Stand</th><th>Quelle</th></tr></thead>
        <tbody>${F.vertraege.map(v => `<tr><td>${v.name}</td><td>${v.partner}</td><td class="num">${v.beginn}</td><td>${v.stand}</td><td class="qs">${v.q}</td></tr>`).join('')}</tbody></table></section>
      <section class="block" id="gegenueber"><h2>Mit wem wir zu tun haben</h2>
        <table class="grid"><thead><tr><th>Firma</th><th>Rolle</th><th>Ansprechpersonen</th><th>Quelle</th></tr></thead>
        <tbody>${F.gegenueber.map(v => `<tr><td>${v.firma}</td><td>${v.rolle}</td><td>${v.personen}</td><td class="qs">${v.q}</td></tr>`).join('')}</tbody></table></section>
      <section class="block" id="chronik"><h2>Chronik</h2>
        <ol class="chron">${F.chronik.map(c => `<li><time>${c.d}</time><span>${c.t}</span><span class="qs">${c.q}</span></li>`).join('')}</ol></section>
      <section class="block" id="abweichungen"><h2>Wo sich Quellen widersprechen</h2>
        <p class="hint">Beide Fundstellen stehen nebeneinander. Was gilt, entscheidet die Gruppe nach Prüfung am Original.</p>
        <table class="grid diff"><thead><tr><th>Angabe</th><th>Quelle A</th><th>Quelle B</th></tr></thead>
        <tbody>${F.abweichungen.map(v => `<tr><th scope="row">${v.was}</th><td>${v.a}</td><td>${v.b}</td></tr>`).join('')}</tbody></table></section>
      <section class="block" id="briefing"><h2>Firmenbriefing, alle Abschnitte</h2>
        <p class="hint">Wortlaut aus ${qLink(S.firmenbriefing.file, '')}, Stand 18.11.2026. Jeder Abschnitt nennt seine Seite.</p>
        ${briefingHtml(S.firmenbriefing, null)}</section>
      <section class="block" id="kurs"><h2>Kursunterlagen der Gruppe</h2>
        ${[['00_Start_Gruppe', 'Startblatt der Gruppe'], ['00_Ablauf', 'Ablauf'], ['00_Bis_zum_2_12', 'Bis zum 2.12.'], ['00_Startfrage', 'Startfrage'], ['00_Inhaltsverzeichnis', 'Inhaltsverzeichnis']]
          .map(([k, t]) => `<details class="acc"><summary>${t}</summary><div class="prose">${S.allgemein[k].html}</div><p class="src-note">Quelle: ${qLink(S.allgemein[k].file, '')}</p></details>`).join('')}
      </section>`;
  }
  const li = s => `<li>${s}</li>`;

  function briefingHtml(b, owner) {
    return `${b.intro.trim() ? `<div class="prose intro">${b.intro}</div>` : ''}` + b.sections.map(sec => `
      <details class="acc">
        <summary><span>${esc(sec.title)}</span><span class="pg">S. ${sec.page}</span></summary>
        ${sec.parts.map(p => p.private ? `
          <div class="private" data-private>
            <h4>${esc(p.title)}</h4>
            <p>Diesen Teil legt laut Aufgabe A097 nur ${esc(owner || 'die Person')} selbst offen.</p>
            <button class="btn small" data-reveal>Trotzdem anzeigen</button>
            <div class="prose" hidden>${p.html}</div>
            <p class="src-note">Quelle: ${qLink(b.file, `${sec.title.split(' ')[0] === sec.title ? '' : 'Abschnitt ' + sec.title.split(' ')[0] + ', '}S. ${p.page}`)}</p>
          </div>` : `
          ${p.title ? `<h4>${esc(p.title)}</h4>` : ''}<div class="prose">${p.html}</div>`).join('')}
        <p class="src-note">Quelle: ${qLink(b.file, `Abschnitt ${esc(sec.title.split(' ')[0])}, S. ${sec.page}`)}</p>
      </details>`).join('');
  }

  // ------------------------------------------------------------------ Person
  function person(n, tab) {
    const p = PERS[n]; if (!p) return home();
    tab = tab || 'projekte';
    const lead = S.projekte.filter(x => x.person === p.nr);
    const part = S.projekte.filter(x => x.person !== p.nr && (x.persons || []).includes(p.nr));
    const tabs = [['projekte', 'Projekte'], ['ablage', 'Datenablage'], ['briefing', 'Personenbriefing'], ['dateien', 'Unterlagen im Ordner']];
    main.innerHTML = `
      <header class="person-head ${COLORS[p.nr]}">
        <p class="folder">${esc(p.ordner.replace('_', ' '))}</p>
        <h1>${esc(p.name)}</h1>
        <p class="role">${esc(p.funktion)}</p>
        <dl class="contact">
          <div><dt>Kürzel</dt><dd>${esc(p.kuerzel)}</dd></div>
          <div><dt>Im Unternehmen seit</dt><dd>${esc(p.seit)}</dd></div>
          <div><dt>Jahrgang</dt><dd>${esc(p.jahrgang)}</dd></div>
          <div><dt>Mail</dt><dd><a href="mailto:${esc(p.mail)}">${esc(p.mail)}</a></dd></div>
          <div><dt>Telefon</dt><dd>${esc(p.telefon)}</dd></div>
        </dl>
        <p class="qs">${p.quelle}</p>
      </header>
      <section class="block profile"><ul class="claims">${p.profil.map(li).join('')}</ul>
        <p>Erste Aufgabe im Aufgabenblatt (ruht bis auf Weiteres): <b>${esc(p.beginnt)}</b> <span class="qs">${p.beginntQuelle}</span></p></section>
      <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<a role="tab" href="#/person/${n}/${k}" aria-selected="${k === tab}">${t}</a>`).join('')}</div>
      <section class="block" id="tab"></section>`;
    const el = $('#tab');
    if (tab === 'projekte') {
      el.innerHTML = `<h2>Federführend</h2>${projList(lead)}${part.length ? `<h2>Beteiligt</h2>${projList(part)}` : ''}`;
    } else if (tab === 'briefing') {
      el.innerHTML = `<p class="hint">Persönliches Briefing, Stand 18.11.2026: ${qLink(p.briefing.file, '')} · Startblatt: ${qLink(p.startblatt, '')}</p>${briefingHtml(p.briefing, p.name)}`;
    } else if (tab === 'dateien') {
      const fs = S.dateien.filter(f => f.area === p.ordner);
      el.innerHTML = `<div class="row-between"><h2>Unterlagen im Ordner ${esc(p.ordner)}</h2><button class="btn" id="zip-person">Ordner als ZIP</button></div>${fileTable(fs, true)}`;
      $('#zip-person').onclick = () => zipFiles(fs, `${p.ordner}_${slug(p.name)}.zip`);
    } else if (tab === 'ablage') {
      ablage(el, p);
    }
  }
  function projList(list) {
    if (!list.length) return '<p class="hint">Keine Projekte.</p>';
    return `<ul class="projlist">${list.map(p => `<li class="${COLORS[p.person] || ''}">
      <a href="#/projekt/${p.id}"><b>${esc(p.id)}</b><span>${esc(p.titel)}</span></a>
      <span class="meta"><span data-st="${p.id}"></span> <span data-due="${p.id}">${dueText(p)}</span> · ${esc(p.aufwand)} · ${esc(p.kette)}</span></li>`).join('')}</ul>`;
  }

  // ------------------------------------------------------------------ Projekte
  function projekte() {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const by = ['person', 'frist', 'status'].includes(q.get('nach')) ? q.get('nach') : 'kette';
    const me = Ablage.auth.user();
    // Filter: alle, eine Person (federführend) oder "meine"; Auswahl bleibt im Browser gespeichert
    let wer = q.has('wer') ? q.get('wer') : Ablage.LS.get('projektFilter', '');
    if (wer === 'meine' && !(me && me.person)) wer = '';
    Ablage.LS.set('projektFilter', wer);
    const nr = wer === 'meine' ? me.person : +wer || null;
    const list = S.projekte.filter(p => !nr || p.person === nr);
    const groups = new Map();
    list.forEach(p => {
      const k = by === 'person' ? p.person : by === 'frist' ? (p.ruht ? 'ruht' : p.due || 'ohne') : by === 'status' ? Ablage.status.get(p.id).status : p.kette;
      if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p);
    });
    // Frist "TT.MM.JJJJ" → "JJJJMMTT" zum Sortieren; ruhende Projekte ans Ende
    const dkey = k => k === 'ruht' ? '99999999' : k === 'ohne' ? '99999998' : k.split('.').reverse().join('');
    const order = by === 'status' ? Object.keys(ST) : by === 'person' ? [...groups.keys()].sort((a, b) => (a || 99) - (b || 99)) : by === 'frist' ? [...groups.keys()].sort((a, b) => dkey(a).localeCompare(dkey(b))) : [...groups.keys()];
    const link = (nach, w) => '#/projekte/?' + new URLSearchParams({ nach, wer: w }).toString();
    main.innerHTML = `
      <header class="page-head"><div class="row-between"><h1>Projekte</h1>${newBtn()}</div>
        <p class="lead">Jede Aufgabe ist ein Projekt mit Zusammenfassung, Fristen und allen zugehörigen Dateien. Jede Aussage verweist auf die Stelle, aus der sie stammt. Eigene Projekte der Gruppe kann jede angemeldete Person anlegen.</p></header>
      <div class="proj-tools">
        <div class="seg" role="group" aria-label="Gruppieren nach">
          <a href="${link('kette', wer)}" aria-pressed="${by === 'kette'}">nach Vorgang</a><a href="${link('person', wer)}" aria-pressed="${by === 'person'}">nach Person</a><a href="${link('frist', wer)}" aria-pressed="${by === 'frist'}">nach Frist</a><a href="${link('status', wer)}" aria-pressed="${by === 'status'}">nach Status</a></div>
        <div class="seg" role="group" aria-label="Projekte anzeigen">
          <a href="${link(by, '')}" aria-pressed="${!nr}">Alle</a>
          ${me && me.person ? `<a href="${link(by, 'meine')}" aria-pressed="${wer === 'meine'}">Nur meine</a>` : ''}
        </div>
        <label class="proj-filter">Federführend
          <select id="pf">${['', 1, 2, 3, 4, 5].map(n => `<option value="${n}" ${String(nr || '') === String(n) ? 'selected' : ''}>${n ? esc(PERS[n].name) : 'alle Personen'}</option>`).join('')}</select></label>
        <span class="count">${list.length} von ${S.projekte.length} Projekten</span>
      </div>
      ${!me && !nr && Ablage.auth.enabled() ? '<p class="hint">Angemeldet erscheint hier zusätzlich „Nur meine“.</p>' : ''}
      ${by === 'status' ? '<div class="board">' : ''}${order.map(k => `<section class="block"><h2>${by === 'status' ? esc(ST[k].label({ runde: 1 })) + ` <small>${(groups.get(k) || []).length}</small>` : by === 'person' ? (PERS[k] ? personDot(k) + esc(PERS[k].name) : 'Noch nicht zugeteilt') : by === 'frist' ? (k === 'ruht' ? 'Ruht bis auf Weiteres' : k === 'ohne' ? 'Ohne feste Frist' : 'Fällig bis ' + esc(k)) : esc(k)}
        ${by === 'kette' && S.ketten[k] ? `<small>${esc(S.ketten[k])}</small>` : ''}</h2>${projList(groups.get(k) || [])}</section>`).join('')}${by === 'status' ? '</div>' : ''}`;
    $('#pf').onchange = e => { location.hash = link(by, me && +e.target.value === me.person ? 'meine' : e.target.value); };
  }

  async function projekt(id) {
    const p = PROJ[id];
    if (!p && /^G\d+$/.test(id || '') && !Ablage.status.data) { main.innerHTML = '<p class="hint">Projekt wird geladen …</p>'; return; }
    if (!p) return projekte();
    main.innerHTML = `
      <header class="page-head proj ${COLORS[p.person] || ''}">
        <p class="folder"><a href="#/projekte">Projekte</a> / ${esc(p.kette)}</p>
        <h1><span class="pid">${esc(p.id)}</span> ${esc(p.titel)}</h1>
        <dl class="contact">
          <div><dt>${p.zuteilbar ? 'Bearbeitet von' : 'Federführend'}</dt><dd>${p.gemeinsam ? 'Alle fünf, jede Person ihren Teil' : personLink(p.person)}${p.zuteilbar ? ' <span id="assign"></span>' : ''}</dd></div>
          <div><dt>Beteiligt</dt><dd>${(p.persons || []).filter(n => n !== p.person).map(personLink).join(' ') || '–'}</dd></div>
          <div><dt>Fertig bis</dt><dd data-due="${p.id}">${dueText(p)}</dd></div>
          <div><dt>Aufwand</dt><dd>${esc(p.aufwand)}</dd></div>
          <div><dt>Status</dt><dd data-st="${p.id}"></dd></div>
        </dl>
        <button class="btn" type="button" id="print-btn">Drucken</button>
      </header>
      ${p.ruht ? `<p class="ruht-note"><b>Ruht bis auf Weiteres.</b> ${S.firma.ansteht.ruht}</p>` : ''}
      <section class="block status-panel" id="st-panel" data-id="${p.id}"><p class="hint">Status wird geladen …</p></section>
      ${p.eigen ? `<section class="block summary">
        <div class="row-between"><h2>Worum es geht</h2>${canEditCustom(p) ? '<span class="btnrow"><a class="btn" href="#/projekt/' + p.id + '/bearbeiten">Angaben bearbeiten</a></span>' : ''}</div>
        <p class="hint">Eigenes Projekt der Gruppe, angelegt${p.angelegt.von ? ' von ' + esc(p.angelegt.von) : ''}${p.angelegt.am ? ' am ' + fmtDT(p.angelegt.am) : ''}. Die Angaben stammen von der Gruppe, nicht aus den Unterlagen; Änderungen stehen unten im Verlauf.</p>
        <p class="claim">${p.worum || '<span class="muted">Noch keine Beschreibung.</span>'}</p>
        ${p.abgabe.length ? `<h3>Was herauskommen soll</h3><ul class="claims">${p.abgabe.map(li).join('')}</ul>` : ''}
      </section>` : `<section class="block summary">
        <h2>Zusammenfassung</h2>
        <p class="hint">Aus den Unterlagen zusammengestellt. Die Markierung hinter jeder Aussage zeigt, aus welcher Datei und Stelle sie stammt.</p>
        <h3>Worum es geht</h3><p class="claim">${p.worum}</p>
        <h3>Was die Unterlagen sagen</h3><ul class="claims">${p.fakten.map(li).join('')}</ul>
        <h3>Abgabe und Fristen</h3><ul class="claims">${p.abgabe.map(li).join('')}</ul>
        <h3>Beteiligte und Übergaben</h3><ul class="claims">${p.beteiligte.map(li).join('')}</ul>
      </section>`}
      <section class="block" id="proj-files"></section>
      <section class="block" id="proj-ablage"><h2>In der Datenablage abgelegt</h2><p class="hint">Wird geladen …</p></section>
      ${p.aufgabenblatt ? `<section class="block"><details class="acc"><summary>Aufgabenblatt im Wortlaut</summary>
        <div class="prose">${p.aufgabenblatt.html}</div><p class="src-note">Quelle: ${qLink(p.aufgabenblatt.file, '')}</p></details></section>` : ''}`;
    $('#print-btn').onclick = () => print();
    notes().then(all => {
      const ls = all.filter(n => linksTo(n, p.id));
      if (ls.length && location.hash === '#/projekt/' + p.id) main.insertAdjacentHTML('beforeend', `<section class="block"><h2>Notizen dazu</h2><ul class="backlinks">${ls.map(noteItem).join('')}</ul></section>`);
    }).catch(() => { /* Notizen sind hier nur Zusatz */ });
    if (Ablage.status.data) statusPanel($('#st-panel'), p);
    assignUI(p);
    projFiles(p);
    projAblage($('#proj-ablage'), p);
  }

  // Dateien zum Projekt: fest zugeordnete (site.json) und alle Dateien, die das neueste KI-Ergebnis
  // als Quelle zitiert. So steht jede Unterlage, die die KI nutzt, ohne Nacharbeit beim Projekt.
  const CITED = {};
  function projFiles(p, zitiert) {
    const box = $('#proj-files'); if (!box || !p) return;
    const fest = S.dateien.filter(f => f.projects.includes(p.id));
    const dazu = (zitiert || []).map(i => FILES[i]).filter(f => f && !fest.includes(f));
    const fs = fest.concat(dazu);
    const folders = [...new Set(fs.map(f => f.path.split('/').slice(0, -1).join('/')))];
    box.innerHTML = `<div class="row-between"><h2>Dateien zum Projekt <small>${fs.length}</small></h2><button class="btn" id="zip-proj" title="Unterlagen, Textfassungen, Datenablage mit allen KI-Fassungen, Feedback und Verlauf">Alles als ZIP</button></div>
        ${fs.length ? folders.map(d => `<h4 class="folderpath">${esc(d)}</h4>${fileTable(fs.filter(f => f.path.startsWith(d + '/') && !f.path.slice(d.length + 1).includes('/')), false)}`).join('') : p.eigen ? `<p class="hint">Eigene Projekte haben keine fest zugeordneten Dateien aus dem Paket. Nennen Sie benötigte Unterlagen in der Beschreibung (mit Dokumentnummer) oder legen Sie Dateien in der Datenablage im Ordner „${esc(projFolder(p))}“ ab.</p>` : '<p class="hint">Die Unterlagen zu dieser Übung liegen im Kursteam und sind nicht Teil des Pakets.</p>'}
        ${p.eigen ? '' : `<p class="src-note">Zuordnung nach Spalte „gebraucht für“ in ${qLink(S.allgemein['00_Inhaltsverzeichnis'].file, 'Dateien')} und dem Aufgabenblatt.</p>`}
        ${dazu.length ? `<p class="src-note">Davon ${dazu.length === 1 ? 'eine Datei' : dazu.length + ' Dateien'} zusätzlich, weil das neueste KI-Ergebnis sie als Quelle zitiert: ${dazu.map(f => esc(f.name)).join(', ')}.</p>` : ''}`;
    const zb = $('#zip-proj', box); if (zb) zb.onclick = () => zipProject(p, fs).catch(e => toast('ZIP fehlgeschlagen: ' + e.message));
    if (zitiert || !Ablage.status.data) return;
    const md = Ablage.status.get(p.id).ergebnis.filter(x => /\.md$/i.test(x));
    if (!md.length) return;
    const key = md.join('|');
    (CITED[key] = CITED[key] || Promise.all(md.map(x => Ablage.readRepo(x).catch(() => fetch(x).then(r => r.ok ? r.blob() : Promise.reject(r.status))).then(b => b.text()).then(t => citedFiles(t, x)).catch(() => []))).then(l => [...new Set(l.flat())]))
      .then(ids => { if (location.hash.split('/')[2] === p.id && ids.length) projFiles(p, ids); });
  }
  // Alles zum Projekt in einer ZIP: Unterlagen, deren Textfassungen (data/text, auf die sich die Zitate
  // beziehen), die ganze Datenablage des Projekts (alle KI-Fassungen mit CSV, Skripte, Uploads),
  // der Projektstatus (Feedback, Verlauf) und eine Übersicht.
  async function zipProject(p, fs) {
    toast('ZIP wird gepackt …', 60000);
    const enc = new TextEncoder(), entries = [], fehlt = [];
    const bin = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return new Uint8Array(await r.arrayBuffer()); };
    for (const f of fs) {
      try { entries.push({ name: 'Unterlagen/' + f.path, data: await bin(fileUrl(f)) }); } catch (e) { fehlt.push(f.path); }
      try { entries.push({ name: 'Textfassungen/' + f.path + '.txt', data: await bin('data/text/' + f.id + '.txt') }); } catch (e) { /* nicht jede Datei hat Text */ }
    }
    let abl = [];
    try {
      const ordner = projFolder(p);
      abl = (await Ablage.backend().listAll()).filter(x => x.path.split('/').some(seg => seg === p.id || seg === ordner || seg.startsWith(p.id + '_')));
    } catch (e) { fehlt.push('Liste der Datenablage (' + e.message + ')'); }
    for (const h of abl) {
      const repo = `${Ablage.config.ablagePfad}/${h.person}/${h.path}`;
      try { entries.push({ name: 'Datenablage/' + h.person + '/' + h.path, data: new Uint8Array(await (await Ablage.backend().read(h.person, h.path).catch(() => Ablage.readRepo(repo))).arrayBuffer()) }); }
      catch (e) { try { entries.push({ name: 'Datenablage/' + h.person + '/' + h.path, data: await bin(repo) }); } catch (e2) { fehlt.push(repo); } }
    }
    const st = Ablage.status.data ? Ablage.status.get(p.id) : null;
    const info = { id: p.id, titel: p.titel, kette: p.kette, frist: p.due, aufwand: p.aufwand,
      worum: strip(p.worum), fakten: (p.fakten || []).map(strip), abgabe: (p.abgabe || []).map(strip), beteiligte: (p.beteiligte || []).map(strip),
      status: st, gepackt: new Date().toISOString() };
    entries.push({ name: `Projekt_${p.id}.json`, data: enc.encode(JSON.stringify(info, null, 1) + '\n') });
    const liste = entries.map(e => '- ' + e.name).join('\n');
    entries.unshift({ name: 'LIESMICH.md', data: enc.encode(`# ${p.id} ${p.titel}\n\nGepackt am ${new Date().toLocaleString('de-DE')} von ${location.origin + location.pathname}#/projekt/${p.id}\n\n` +
      '- `Unterlagen/`: alle Dateien zum Projekt aus dem Kurspaket, Pfade wie im Kursteam.\n' +
      '- `Textfassungen/`: dieselben Dateien als Text (im Repository `data/text/`). Seitenangaben und Zitate der KI beziehen sich auf diese Fassung (`--- Seite N ---`), bei Scans per Texterkennung.\n' +
      '- `Datenablage/`: alles, was in der Ablage zum Projekt liegt, auch frühere KI-Fassungen und Tabellen (CSV).\n' +
      `- \`Projekt_${p.id}.json\`: Auftrag aus der Webseite und Projektstatus mit Feedback und Verlauf.\n\n` +
      'Nicht enthalten: der vollständige Datenraum des Kursteams. Er liegt der Gruppe nicht vor; im Paket gibt es nur den Auszug `00_Auszug_Datenraumindex.xlsx` und einzelne nachgereichte Dateien (`92_Datenraum`).\n' +
      (fehlt.length ? '\nKonnte nicht geladen werden:\n' + fehlt.map(x => '- ' + x).join('\n') + '\n' : '') + '\n## Inhalt\n\n' + liste + '\n') });
    download(makeZip(entries), `${p.id}_${slug(p.titel)}.zip`);
    toast(`ZIP heruntergeladen (${entries.length} Dateien)${fehlt.length ? ', ' + fehlt.length + ' nicht geladen' : ''}.`);
  }
  const strip = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.trim(); };
  // Ids aller Dateien, auf die die Quellenangaben eines KI-Ergebnisses verweisen (dieselbe Auflösung wie in der Ansicht)
  function citedFiles(md, path) {
    const cite = citer(md, path), ids = new Set();
    for (const m of md.matchAll(/\[([^[\]\u0000]{2,300})\](?!\()/g)) {
      const h = cite(m[1]); if (h) for (const x of h.matchAll(/data-file="([^"]+)"/g)) ids.add(x[1]);
    }
    return [...ids];
  }

  // Dateien aus der Ablage, die in einem Ordner mit der Projektnummer liegen; dazu Hochladen (mehrere Dateien auf einmal)
  // direkt in den Projektordner der eigenen Ablage. Admin und Token-Betrieb wählen die Ablage, Standard ist die federführende Person.
  async function projAblage(box, p) {
    const id = p.id, ordner = projFolder(p);
    const ziele = () => {
      const me = Ablage.auth.user();
      if (Ablage.backend().name === 'github' && Ablage.auth.enabled()) {
        if (!me) return [];
        return me.role === 'admin' ? [1, 2, 3, 4, 5] : me.person ? [+me.person] : [];
      }
      return [1, 2, 3, 4, 5];
    };
    const zs = ziele();
    const vorwahl = zs.includes(p.person) ? p.person : (p.persons || []).find(n => zs.includes(n)) || zs[0];
    let hits = [], fehler = '';
    try {
      const all = await Ablage.backend().listAll();
      hits = all.filter(x => x.path.split('/').some(seg => seg === id || seg === ordner || seg.startsWith(id + '_')));
    } catch (e) { fehler = e.message; }
    if (!document.body.contains(box)) return;
    const wahl = zs.length > 1 ? `<label class="pa-ziel">in die Ablage von <select id="pa-person">${zs.map(n => `<option value="${n}" ${n === vorwahl ? 'selected' : ''}>${esc(PERS[n] ? PERS[n].name : 'Person ' + n)}</option>`).join('')}</select></label>` : '';
    const hint = !Ablage.auth.enabled() || Ablage.backend().name !== 'github' ? ''
      : !Ablage.auth.user() ? `Zum Hochladen bitte <button type="button" class="link" data-login>anmelden</button>.`
      : !zs.length ? 'Ihr Konto hat keine Personennummer und keine eigene Ablage; hochladen kann hier nur eine Person aus der Gruppe oder das Admin-Konto.'
      : '';
    box.innerHTML = `<div class="row-between"><h2>In der Datenablage abgelegt <small>${hits.length}</small></h2>
        <div class="btnrow">${wahl}<label class="btn ${zs.length ? '' : 'disabled'}">Dateien hochladen<input type="file" id="pa-files" multiple hidden ${zs.length ? '' : 'disabled'}></label></div></div>
      <p class="hint">Mehrere Dateien auf einmal auswählen oder hierher ziehen. Sie landen in der Datenablage${zs.length === 1 ? ` von ${esc(PERS[zs[0]] ? PERS[zs[0]].name : 'Person ' + zs[0])}` : ''} im Ordner „${esc(ordner)}“. ${hint}</p>
      <div class="dropzone pa-drop" id="pa-drop">${fehler ? `<p class="hint">${esc(fehler)}</p>` : hits.length ? `<table class="grid files"><thead><tr><th>Datei</th><th>Person</th><th>Größe</th><th></th></tr></thead><tbody>
        ${hits.map(h => { const n = +h.person.split('_')[1]; return `<tr><td>${esc(h.path)}</td><td>${PERS[n] ? personLink(n) : esc(h.person)}</td><td class="num">${fmtSize(h.size || 0)}</td>
          <td class="act">${canView(h.path) ? viewBtn('data-view-ablage', h.person + '|' + h.path) : ''}<button class="btn small" data-dl-ablage="${esc(h.person)}|${esc(h.path)}">Herunterladen</button></td></tr>`; }).join('')}</tbody></table>`
        : `<p class="hint">Noch nichts abgelegt. Dateien im Ordner „${esc(ordner)}“ einer Datenablage erscheinen hier.</p>`}
        <p class="drop-hint">Dateien hierher ziehen, um sie hochzuladen.</p></div>`;

    async function hochladen(fileList) {
      const list = [...fileList].filter(f => f.size || f.type); if (!list.length) return;
      const be = Ablage.backend(), me = Ablage.auth.user();
      if (be.name === 'github' && Ablage.auth.enabled() && !me) { loginDialog('Zum Hochladen bitte anmelden.'); return; }
      if (!zs.length) { toast('Ihr Konto hat keine eigene Ablage.', 5000); return; }
      const nr = +(($('#pa-person', box) || {}).value || zs[0]), person = `Person_${nr}`;
      if (!be.canWritePerson(person)) { if (be.name === 'github' && !Ablage.auth.enabled()) settings('Zum Hochladen braucht die gemeinsame Ablage ein GitHub-Token.'); else toast(`In die Ablage von ${PERS[nr] ? PERS[nr].name : person} dürfen Sie nicht schreiben.`, 5000); return; }
      const zuGross = list.find(f => f.size > 50 * 1048576);
      if (zuGross) { toast(`${zuGross.name} ist größer als 50 MB.`, 5000); return; }
      const info = await ask(`${list.length} ${list.length === 1 ? 'Datei' : 'Dateien'} zu ${id} hochladen`, [
        { name: 'herkunft', label: 'Herkunft oder Quelle', value: `Zu Projekt ${id}`, hint: list.map(f => f.name).join(', ') },
        { name: 'von', label: 'Abgelegt von', value: (me || {}).name || Ablage.LS.get('name', '') }], 'Hochladen', `Ziel: ablage/${person}/${ordner}`);
      if (!info) return;
      if (info.von) Ablage.LS.set('name', info.von);
      box.classList.add('busy');
      const am = new Date().toLocaleDateString('de-DE'), meta = {};
      let fertig = 0;
      try {
        for (const f of list) {
          f.relPath = f.name;
          toast(`Lade hoch: ${f.name} (${fertig + 1}/${list.length})`, 60000);
          await be.upload(person, ordner, f);
          meta[`${ordner}/${f.name}`] = { herkunft: info.herkunft, von: info.von, am };
          fertig++;
        }
        toast(`${list.length} ${list.length === 1 ? 'Datei' : 'Dateien'} hochgeladen.`);
      } catch (e) { toast(`Nach ${fertig} von ${list.length} abgebrochen: ${e.message}`, 7000); }
      try { if (fertig) await be.setMeta(person, meta); } catch (e) { toast('Herkunftsangaben nicht gespeichert: ' + e.message, 6000); }
      box.classList.remove('busy');
      projAblage(box, p);
    }
    const inp = $('#pa-files', box);
    inp.onchange = () => { const fl = [...inp.files]; inp.value = ''; hochladen(fl); };
    const drop = $('#pa-drop', box);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); hochladen(e.dataTransfer.files); };
  }

  // ------------------------------------------------------------------ Eigenes Projekt anlegen oder bearbeiten
  // Die Angaben liegen in status.json unter projekte.<G..>.eigen; jede Änderung kommt in den Verlauf.
  function projektForm(p, wantId) {
    const me = Ablage.auth.user(), admin = !!(me && me.role === 'admin');
    if (wantId && Ablage.status.data === null) { main.innerHTML = '<p class="hint">Projekt wird geladen …</p>'; return; }
    if (wantId && !(p && p.eigen)) { location.hash = '#/projekt/' + wantId; return; }
    const edit = !!p;
    const head = `<header class="page-head"><p class="folder"><a href="#/projekte">Projekte</a> / ${esc(EIGEN_KETTE)}</p>
      <h1>${edit ? `<span class="pid">${esc(p.id)}</span> Angaben bearbeiten` : 'Neues Projekt anlegen'}</h1></header>`;
    if (!me) { main.innerHTML = head + `<p class="hint">Zum ${edit ? 'Bearbeiten' : 'Anlegen'} bitte <button type="button" class="link" data-login>anmelden</button>.</p>`; return; }
    if (edit ? !canEditCustom(p) : !canCreate()) {
      main.innerHTML = head + `<p class="hint">${edit ? `Bearbeiten kann nur ${PERS[p.person] ? esc(PERS[p.person].name) : 'die federführende Person'} (oder das Admin-Konto).` : 'Ihr Konto ist keiner Person zugeordnet. Das Admin-Konto kann das unter „Benutzer verwalten“ ändern.'}</p>`; return;
    }
    const e = edit ? p.roh : {};
    const lead = edit ? p.person : admin ? null : me.person;
    const st = edit ? Ablage.status.get(p.id) : null;
    const canDelete = edit && st.status === 'offen' && !st.runde && !st.ergebnis.length;
    main.innerHTML = head + `
      <section class="block"><form class="fb-form pf-form" id="pf-form">
        <p class="hint">${edit ? 'Was Sie hier ändern, steht mit Ihrem Namen im Verlauf des Projekts.' : `Federführend ist, wer das Projekt anlegt${admin ? ' (als Admin wählen Sie die Person)' : ''}: nur diese Person (und das Admin-Konto) kann es später bearbeiten, Verbesserungen eintragen und abhaken. Der KI-Agent bearbeitet es beim nächsten Lauf (${AGENT_ZEIT}) und legt das Ergebnis in der Ablage dieser Person ab.`}</p>
        <label for="pf-titel">Titel</label>
        <input id="pf-titel" required maxlength="100" value="${esc(e.titel || '')}" placeholder="Zum Beispiel: Wartungsplan 2027 für die Lüftungsanlagen">
        <label for="pf-worum">Worum es geht (Auftrag für die Gruppe und die KI)</label>
        <textarea id="pf-worum" rows="6" required maxlength="4000" placeholder="Was soll geklärt oder erstellt werden? Welche Unterlagen gehören dazu (mit Dokumentnummer, z. B. 04.03.01.018)?">${esc(e.worum || '')}</textarea>
        <label for="pf-abgabe">Was herauskommen soll <small class="muted">(optional, ein Punkt je Zeile)</small></label>
        <textarea id="pf-abgabe" rows="4" maxlength="3000" placeholder="Zum Beispiel: Tabelle mit allen Anlagen und Terminen&#10;Kurze Begründung je Termin mit Quelle">${esc(e.abgabe || '')}</textarea>
        <div class="pf-row">
          <label>Fertig bis <small class="muted">(optional)</small><input type="date" id="pf-due" value="${esc(deToIso(e.due))}"></label>
          <label>Aufwand <small class="muted">(optional)</small><input id="pf-aufwand" maxlength="80" value="${esc(e.aufwand || '')}" placeholder="z. B. rund 2 Stunden"></label>
          ${admin ? `<label>Federführend<select id="pf-person" required><option value="">bitte wählen</option>${S.personen.map(x => `<option value="${x.nr}" ${x.nr === lead ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`
            : `<span class="pf-lead"><span class="muted small">Federführend</span><br>${personLink(lead)}</span>`}
        </div>
        <fieldset class="pf-bet"><legend>Beteiligt <small class="muted">(optional)</small></legend>
          ${S.personen.map(x => `<label><input type="checkbox" name="pf-bet" value="${x.nr}" ${(e.beteiligt || []).map(Number).includes(x.nr) ? 'checked' : ''}> ${personDot(x.nr)}${esc(x.name)}</label>`).join('')}</fieldset>
        ${edit ? '' : `<fieldset class="pf-dateien"><legend>Zugehörige Dateien <small class="muted">(optional, mehrere möglich)</small></legend>
          <div class="dropzone pf-drop" id="pf-drop">
            <label class="btn">Dateien auswählen<input type="file" id="pf-files" multiple hidden></label>
            <span class="muted small">oder hierher ziehen. Sie landen im Projektordner der federführenden Person und der KI-Agent liest sie mit.</span>
            <ul class="fb-picked" id="pf-picked"></ul></div>
          <label for="pf-herkunft">Herkunft oder Quelle der Dateien <small class="muted">(optional)</small></label>
          <input id="pf-herkunft" maxlength="200" placeholder="Zum Beispiel: Antwort Kantbogen vom 30.11. oder eigene Auswertung"></fieldset>`}
        <div class="btnrow"><button class="btn primary">${edit ? 'Änderungen speichern' : 'Projekt anlegen'}</button>
          <a class="btn" href="${edit ? '#/projekt/' + p.id : '#/projekte'}">Abbrechen</a>
          ${canDelete ? '<button type="button" class="btn danger" id="pf-del">Projekt löschen</button>' : ''}</div>
        ${edit && !canDelete ? '<p class="hint small">Löschen geht nur, solange der KI-Agent das Projekt noch nicht bearbeitet hat.</p>' : ''}
      </form></section>`;
    $('#pf-titel').focus();
    const form = $('#pf-form');
    // Dateien zum neuen Projekt: Auswahl sammelt sich, einzelne lassen sich entfernen
    const pfFiles = [];
    const pfDraw = () => { $('#pf-picked').innerHTML = pfFiles.map((x, i) => `<li>${esc(x.name)} <span class="muted small">${fmtSize(x.size)}</span> <button type="button" class="link" data-pf-rm="${i}" aria-label="${esc(x.name)} entfernen">entfernen</button></li>`).join(''); };
    const pfAdd = list => {
      for (const x of list) {
        if (!x.size && !x.type) continue;
        if (x.size > 50 * 1048576) { toast(`${x.name} ist größer als 50 MB.`, 5000); continue; }
        if (!pfFiles.some(y => y.name === x.name && y.size === x.size)) pfFiles.push(x);
      }
      pfDraw();
    };
    if (!edit) {
      const fin = $('#pf-files'), drop = $('#pf-drop');
      fin.onchange = () => { pfAdd([...fin.files]); fin.value = ''; };
      $('#pf-picked').onclick = ev => { const b = ev.target.closest('[data-pf-rm]'); if (b) { pfFiles.splice(+b.dataset.pfRm, 1); pfDraw(); } };
      drop.ondragover = ev => { ev.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = ev => { ev.preventDefault(); drop.classList.remove('over'); pfAdd([...ev.dataTransfer.files]); };
    }
    const workerHint = err => err.status === 403 && !admin
      ? 'Der Login-Dienst lässt das noch nicht zu. Das Admin-Konto muss den Worker einmal neu einfügen und deployen (worker/EINRICHTEN.md). (' + err.message + ')' : err.message;
    form.onsubmit = async ev => {
      ev.preventDefault();
      const val = id => $(id).value.trim();
      const person = admin ? +$('#pf-person').value || null : lead;
      if (!val('#pf-titel')) return toast('Bitte einen Titel angeben.');
      if (!val('#pf-worum')) return toast('Bitte kurz beschreiben, worum es geht.');
      if (!person) return toast('Bitte die federführende Person wählen.');
      const neu = {
        titel: val('#pf-titel').replace(/\s+/g, ' ').slice(0, 100), worum: val('#pf-worum').slice(0, 4000), abgabe: val('#pf-abgabe').slice(0, 3000),
        due: isoToDe($('#pf-due').value), aufwand: val('#pf-aufwand').slice(0, 80),
        beteiligt: $$('input[name="pf-bet"]:checked').map(x => +x.value).filter(n => n !== person)
      };
      form.classList.add('busy');
      const now = new Date().toISOString();
      try {
        if (!edit) {
          const id = await Ablage.status.mutate(data => {
            const used = Object.keys(data.projekte).filter(k => /^G\d+$/.test(k)).map(k => +k.slice(1));
            const nid = 'G' + String(Math.max(0, ...used) + 1).padStart(2, '0');
            data.projekte[nid] = { person, status: 'offen', runde: 0, ergebnis: [], hinweis: '', feedback: [],
              verlauf: [{ datum: now, von: me.name, art: 'neu', text: 'Projekt auf der Webseite angelegt' }],
              eigen: Object.assign(neu, { von: me.name, am: now, ordner: `${nid}_${slug(neu.titel.split(':')[0])}` }) };
            return nid;
          }, `Status neu: Projekt „${neu.titel.slice(0, 60)}“ angelegt`);
          syncAssign();
          const ordner = projFolder(PROJ[id]), pers = 'Person_' + person;
          if (pfFiles.length) {
            // Dateien direkt in den Projektordner der federführenden Person
            const am = new Date().toLocaleDateString('de-DE'), herkunft = val('#pf-herkunft') || `Beim Anlegen von Projekt ${id} hochgeladen`, meta = {};
            let n = 0;
            try {
              for (const x of pfFiles) {
                x.relPath = x.name;
                toast(`Projekt ${id} angelegt. Lade hoch: ${x.name} (${n + 1}/${pfFiles.length})`, 60000);
                await Ablage.github.upload(pers, ordner, x);
                meta[`${ordner}/${x.name}`] = { herkunft, von: me.name, am };
                n++;
              }
              toast(`Projekt ${id} angelegt, ${n} ${n === 1 ? 'Datei' : 'Dateien'} hochgeladen.`);
            } catch (err) {
              toast(`Projekt ${id} angelegt, aber nur ${n} von ${pfFiles.length} Dateien hochgeladen (${err.message}). Den Rest bitte auf der Projektseite hochladen.`, 10000);
            }
            try { if (n) await Ablage.github.setMeta(pers, meta); } catch (err) { /* Herkunft lässt sich in der Ablage nachtragen */ }
          } else {
            // Projektordner in der Ablage der federführenden Person; schlägt das fehl, legt ihn der Agent an
            try { await Ablage.github.mkdir(pers, ordner); } catch (err) { /* nicht nötig */ }
            toast(`Projekt ${id} angelegt.`);
          }
          location.hash = '#/projekt/' + id;
        } else {
          const NAMES = { titel: 'Titel', worum: 'Beschreibung', abgabe: 'Was herauskommen soll', due: 'Frist', aufwand: 'Aufwand', beteiligt: 'Beteiligte' };
          const changed = Object.keys(NAMES).filter(k => JSON.stringify(neu[k] || (k === 'beteiligt' ? [] : '')) !== JSON.stringify(e[k] || (k === 'beteiligt' ? [] : '')));
          const moved = person !== p.person;
          if (!changed.length && !moved) { location.hash = '#/projekt/' + p.id; return; }
          const what = changed.map(k => NAMES[k]).concat(moved ? ['Federführung an ' + PERS[person].name] : []).join(', ');
          await Ablage.status.update(p.id, x => {
            x.eigen = Object.assign({}, x.eigen, neu);
            x.person = person;
            x.verlauf.push({ datum: now, von: me.name, art: 'geaendert', text: 'Angaben geändert: ' + what });
          }, `Status ${p.id}: ${p.id} Angaben geändert (${what.slice(0, 60)})`);
          syncAssign(); toast('Gespeichert.'); location.hash = '#/projekt/' + p.id;
        }
      } catch (err) { toast(workerHint(err), 8000); }
      form.classList.remove('busy');
    };
    const del = $('#pf-del');
    if (del) del.onclick = async () => {
      if (!await ask('Projekt löschen', [], 'Löschen', `Projekt ${p.id} „${p.titel}“ wirklich löschen? Hinweise und Verlauf gehen dabei verloren; Dateien in der Ablage bleiben.`)) return;
      form.classList.add('busy');
      try {
        await Ablage.status.mutate(data => { delete data.projekte[p.id]; }, `Status ${p.id}: Projekt ${p.id} gelöscht`);
        syncAssign(); toast(`Projekt ${p.id} gelöscht.`); location.hash = '#/projekte';
      } catch (err) { toast(workerHint(err), 8000); form.classList.remove('busy'); }
    };
  }

  // ------------------------------------------------------------------ Statuspanel je Projekt
  // Zuteilung eines Prüfungsteils: übernehmen (eigene Person), abgeben oder durch das Admin-Konto zuteilen
  function assignUI(p) {
    const el = $('#assign'); if (!el || !p.zuteilbar) return;
    const me = Ablage.auth.user(), admin = me && me.role === 'admin';
    if (admin) {
      el.innerHTML = `<label class="assign"><span class="vh">Zuteilen an</span><select id="as-p"><option value="">nicht zugeteilt</option>${S.personen.map(x => `<option value="${x.nr}" ${x.nr === p.person ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`;
    } else if (me && me.person && !p.person) {
      el.innerHTML = '<button class="btn small primary" type="button" id="as-take">Diesen Teil übernehmen</button>';
    } else if (me && me.person && me.person === p.person) {
      el.innerHTML = '<button class="btn small" type="button" id="as-give">Teil abgeben</button>';
    } else if (!me && Ablage.auth.enabled() && !p.person) {
      el.innerHTML = '<button type="button" class="link" data-login>Zum Übernehmen anmelden</button>';
    } else el.innerHTML = '';
    const set = async (n, text) => {
      el.classList.add('busy');
      try {
        await Ablage.status.update(p.id, x => {
          x.person = n;
          x.verlauf = x.verlauf || [];
          x.verlauf.push({ datum: new Date().toISOString(), von: me.name, art: 'zuteilung', text });
        }, `Status ${p.id}: ${text}`);
        syncAssign(); toast(text + '.'); route();
      } catch (e) { toast(e.message, 6000); el.classList.remove('busy'); }
    };
    const sel = $('#as-p'), take = $('#as-take'), give = $('#as-give');
    if (sel) sel.onchange = () => { const n = +sel.value || null; set(n, n ? `Zugeteilt an ${PERS[n].name}` : 'Zuteilung aufgehoben'); };
    if (take) take.onclick = () => set(me.person, `Übernommen von ${me.name}`);
    if (give) give.onclick = async () => { if (await ask('Teil abgeben', [], 'Abgeben', `Teil ${p.id} wirklich abgeben? Danach ist er wieder frei und kann neu übernommen werden.`)) set(null, `Abgegeben von ${me.name}`); };
  }
  function statusPanel(el, p) {
    if (!el || !p) return;
    if (p.praesentation) return foPanel(el, p);
    const o = Ablage.status.get(p.id);
    const me = Ablage.auth.user();
    const isLead = me && (me.role === 'admin' || me.person === p.person);
    const canWrite = Ablage.auth.enabled() ? !!isLead : !!Ablage.token();
    const open = o.feedback.filter(f => !f.erledigt);
    const steps = [['offen', 'Offen'], o.status === 'infos' ? ['infos', 'Infos benötigt'] : ['ki_erledigt', 'Von KI erledigt'], ['ueberprueft', 'Überprüft'], ['fertig', 'Abgenommen']];
    const idx = steps.findIndex(s => s[0] === o.status);
    const need = (o.benoetigt || []);
    el.innerHTML = `
      <div class="row-between"><h2>Bearbeitung durch den KI-Agenten</h2>${stBadge(o)}</div>
      <ol class="steps">${steps.map((s, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}">${s[1]}</li>`).join('')}</ol>
      ${o.status === 'offen' ? `<p>Der Agent bearbeitet dieses Projekt ${AGENT_ZEIT} und legt sein Ergebnis in der Datenablage der federführenden Person ab. Hinweise, die Sie vorher eintragen, berücksichtigt er.</p>` : ''}
      ${o.status === 'infos' ? `<div class="need-box"><h3>Diese Infos fehlen dem Agenten noch</h3>
        ${need.length ? `<ul>${need.map(n => `<li><b>${esc(n.was || n)}</b>${n.von ? ` <span class="muted">von ${esc(n.von)}</span>` : ''}${n.wo ? ` <span class="muted">· ${esc(n.wo)}</span>` : ''}${n.bis ? ` <span class="muted">· erwartet bis ${esc(n.bis)}</span>` : ''}</li>`).join('')}</ul>` : '<p>Der Agent hat keine Einzelheiten angegeben, siehe Hinweis unten.</p>'}
        <p>Von wem die Infos kommen, steht bei jedem Punkt: aus der Gruppe, vom Dozenten oder von einer anderen Firma. Tragen Sie sie unten ein oder hängen Sie Dateien an. Danach macht der Agent beim nächsten Lauf (${AGENT_ZEIT}) weiter.</p></div>` : ''}
      ${o.status === 'ueberprueft' ? `<p>Ihre Verbesserungen sind gespeichert. Der Agent arbeitet sie beim nächsten Lauf (${AGENT_ZEIT}) ein.</p>` : ''}
      ${o.status === 'fertig' ? `<p class="done-note">✓ Abgenommen${(o.verlauf.slice().reverse().find(v => v.art === 'abgenommen') || {}).von ? ' von ' + esc(o.verlauf.slice().reverse().find(v => v.art === 'abgenommen').von) : ''}. Der Agent fasst dieses Projekt nicht mehr an.</p>` : ''}
      ${o.ergebnis.length ? `<h3>Ergebnis der KI${o.runde ? ` <small>Runde ${o.runde}</small>` : ''}</h3>
        ${o.hinweis ? `<p class="ki-note">${esc(o.hinweis)}</p>` : ''}
        <ul class="results">${o.ergebnis.map(path => `<li><span>${esc(path.split('/').pop())}</span><span class="muted small">${esc(path.split('/').slice(0, -1).join('/'))}</span>
          <span class="act">${canView(path) ? viewBtn('data-view-repo', path) : ''}<button class="btn small" data-get-repo="${esc(path)}">Herunterladen</button></span></li>`).join('')}</ul>` : ''}
      ${o.feedback.length ? `<h3>Verbesserungen, Infos und Fehler</h3><ul class="feedback">${o.feedback.slice().reverse().map(f => `
        <li class="${f.erledigt ? 'fb-done' : 'fb-open'}"><div class="fb-head"><b>${esc(f.von || 'Gruppe')}</b> <span class="muted small">${fmtDT(f.datum)}${f.runde ? ' · zu Runde ' + f.runde : ''}</span>
          ${f.art === 'infos' ? '<span class="badge st-info">Infos</span>' : ''}<span class="badge ${f.erledigt ? 'st-done' : 'st-check'}">${f.erledigt ? 'eingearbeitet' : 'offen'}</span></div>
          <p>${esc(f.text).replace(/\n/g, '<br>')}</p>
          ${(f.dateien || []).length ? `<ul class="fb-files">${f.dateien.map(d => `<li><span>${esc(d.split('/').pop().replace(/^\d{4}-\d\d-\d\d_\d{4}_/, ''))}</span>${canView(d) ? viewBtn('data-view-repo', d) : ''}<button type="button" class="btn small" data-get-repo="${esc(d)}">Herunterladen</button></li>`).join('')}</ul>` : ''}${f.antwort ? `<p class="fb-answer"><b>Antwort der KI:</b> ${esc(f.antwort)}</p>` : ''}</li>`).join('')}</ul>` : ''}
      ${o.status !== 'fertig' ? `
        <form class="fb-form" id="fb-form">
          <label for="fb-text">${o.status === 'offen' ? 'Hinweis für die KI (optional)' : o.status === 'infos' ? 'Fehlende Infos eintragen' : 'Verbesserungen oder Fehler'}</label>
          <textarea id="fb-text" rows="5" placeholder="${o.status === 'infos' ? 'Zum Beispiel: Funktion laut meinem Personenbriefing: Technische Geschäftsführung (Henrike Baum) …' : o.status === 'offen' ? 'Zum Beispiel: Bitte die Zinsen bis zum 18.11. rechnen.' : 'Was ist falsch, was fehlt, was soll anders werden? Gern mit Datei und Stelle.'}" ${canWrite ? '' : 'disabled'}></textarea>
          <label class="fb-attach">Dateien anhängen (optional, mehrere möglich)<input type="file" id="fb-files" multiple ${canWrite ? '' : 'disabled'}>
            <small>Zum Beispiel eine korrigierte Tabelle, ein Bildschirmfoto der richtigen Stelle oder eine Antwort aus dem Kursteam. Die Dateien landen in der Ablage von ${p.person ? esc(PERS[p.person].name) : 'der zugeteilten Person'} unter „${esc(projFolder(p))}/Verbesserungen“.</small></label>
          <ul class="fb-picked" id="fb-picked"></ul>
          <div class="fb-row">${me ? `<span class="muted small">Eingetragen als <b>${esc(me.name)}</b></span><input type="hidden" id="fb-von" value="${esc(me.name)}">` : `<label>Name <input id="fb-von" value="${esc(Ablage.LS.get('name', ''))}" placeholder="Ihr Name" ${canWrite ? '' : 'disabled'}></label>`}
            <button class="btn primary" ${canWrite ? '' : 'disabled'}>${o.status === 'infos' ? 'Infos an KI geben' : o.status === 'offen' ? 'Hinweis speichern' : 'Als überprüft markieren und an KI geben'}</button></div>
          ${canWrite ? '' : Ablage.auth.enabled() ? (me ? `<p class="hint">Verbesserungen eintragen und abhaken kann nur ${p.person ? esc(PERS[p.person].name) : 'die zugeteilte Person'} als federführende Person (oder das Admin-Konto). Sehen können alle.</p>` : `<p class="hint">Verbesserungen eintragen und abhaken kann ${p.person ? esc(PERS[p.person].name) : 'die zugeteilte Person'} als federführende Person. Bitte <button type="button" class="link" data-login>anmelden</button>.</p>`) : `<p class="hint">Zum Eintragen ein GitHub-Token in den <button type="button" class="link" data-settings-global>Ablage-Einstellungen</button> hinterlegen.</p>`}
        </form>` : ''}
      ${o.status === 'ki_erledigt' ? `<label class="perfect"><input type="checkbox" id="fb-ok" ${canWrite ? '' : 'disabled'}> <span><b>Passt so, perfekt.</b> Haken setzen, um das Projekt abzunehmen.</span></label>` : ''}
      ${o.status === 'fertig' ? `<label class="perfect is-done"><input type="checkbox" id="fb-reopen" checked ${canWrite ? '' : 'disabled'}> <span><b>Abgenommen.</b> Haken entfernen, um die Abnahme zurückzunehmen.</span></label>` : ''}
      ${o.verlauf.length ? `<details class="acc"><summary>Verlauf (${o.verlauf.length})</summary><ol class="verlauf">${o.verlauf.slice().reverse().map(v => `<li><span class="muted small">${fmtDT(v.datum)}</span> <b>${esc(v.von || '')}</b> ${esc(v.text || v.art)}</li>`).join('')}</ol></details>` : ''}`;

    const now = () => new Date().toISOString();
    const fbPicked = [];
    const save = async (fn, msg, done) => {
      el.classList.add('busy');
      try { await Ablage.status.update(p.id, fn, msg); toast(done); } catch (e) { toast(e.message, 6000); }
      el.classList.remove('busy'); paintStatus(); statusPanel(el, p);
    };
    const form = $('#fb-form', el);
    if (form) form.onsubmit = async e => {
      e.preventDefault();
      const picked = fbPicked.slice();
      let text = $('#fb-text', el).value.trim(); const von = $('#fb-von', el).value.trim();
      if (!text && picked.length) text = 'Siehe angehängte Dateien.';
      if (!text) { toast('Bitte zuerst eintragen, was verbessert werden soll.'); $('#fb-text', el).focus(); return; }
      if (!von) { toast('Bitte Ihren Namen angeben.'); $('#fb-von', el).focus(); return; }
      Ablage.LS.set('name', von);
      const dateien = [];
      if (picked.length) {
        el.classList.add('busy');
        try {
          if (!p.person) throw new Error('Bitte den Teil zuerst einer Person zuteilen; die Dateien liegen in ihrer Ablage.');
          const gh = Ablage.github, person = `Person_${p.person}`, dir = `${projFolder(p)}/Verbesserungen`;
          const d0 = new Date(), z = n => String(n).padStart(2, '0'), stamp = `${d0.getFullYear()}-${z(d0.getMonth() + 1)}-${z(d0.getDate())}_${z(d0.getHours())}${z(d0.getMinutes())}`;
          const meta = {};
          for (let i = 0; i < picked.length; i++) {
            const f = picked[i];
            if (f.size > 50 * 1048576) throw new Error(`${f.name} ist größer als 50 MB.`);
            f.relPath = `${stamp}_${f.name}`;
            toast(`Lade hoch: ${f.name} (${i + 1}/${picked.length})`, 60000);
            await gh.upload(person, dir, f);
            dateien.push(`${Ablage.config.ablagePfad}/${person}/${dir}/${f.relPath}`);
            meta[`${dir}/${f.relPath}`] = { herkunft: `Verbesserung zu ${p.id}${o.runde ? ', Runde ' + o.runde : ''}`, von, am: new Date().toLocaleDateString('de-DE') };
          }
          await gh.setMeta(person, meta);
        } catch (er) { el.classList.remove('busy'); toast('Dateien nicht hochgeladen: ' + er.message, 7000); return; }
        el.classList.remove('busy');
      }
      save(x => {
        x.feedback.push(Object.assign({ datum: now(), von, text, runde: x.runde, erledigt: false }, dateien.length ? { dateien } : {}));
        const wasInfo = x.status === 'infos';
        const toCheck = x.status === 'ki_erledigt' || wasInfo;
        if (wasInfo) x.feedback[x.feedback.length - 1].art = 'infos';
        if (toCheck) x.status = 'ueberprueft';
        x.verlauf.push({ datum: now(), von, art: wasInfo ? 'infos' : 'feedback', text: wasInfo ? 'Fehlende Infos eingetragen, Status „Überprüft“' : toCheck ? 'Verbesserungen eingetragen, Status „Überprüft“' : 'Hinweis für die KI eingetragen' });
      }, `Status ${p.id}: ${o.status === 'infos' ? 'Infos' : 'Feedback'} von ${von}`, o.status === 'offen' ? 'Hinweis gespeichert.' : 'Gespeichert. Status: Überprüft.');
    };
    // Auswahl sammelt sich: weitere Dateien (auch aus anderen Ordnern) kommen dazu, einzelne lassen sich wieder entfernen
    const fi = $('#fb-files', el), fbList = $('#fb-picked', el);
    const fbDraw = () => { fbList.innerHTML = fbPicked.map((f, i) => `<li>${esc(f.name)} <span class="muted small">${fmtSize(f.size)}</span> <button type="button" class="link" data-fb-rm="${i}" aria-label="${esc(f.name)} entfernen">entfernen</button></li>`).join(''); };
    if (fi) fi.onchange = () => {
      for (const f of fi.files) if (!fbPicked.some(x => x.name === f.name && x.size === f.size)) fbPicked.push(f);
      fi.value = ''; fbDraw();
    };
    if (fbList) fbList.onclick = e => { const b = e.target.closest('[data-fb-rm]'); if (b) { fbPicked.splice(+b.dataset.fbRm, 1); fbDraw(); } };
    const ok = $('#fb-ok', el);
    if (ok) ok.onchange = async () => {
      const von = (me && me.name) || Ablage.LS.get('name', '') || (await ask('Projekt abnehmen', [{ name: 'von', label: 'Ihr Name' }], 'Abnehmen') || {}).von;
      if (!von) { ok.checked = false; return; }
      Ablage.LS.set('name', von);
      save(x => { x.status = 'fertig'; x.verlauf.push({ datum: now(), von, art: 'abgenommen', text: 'Haken gesetzt: abgenommen' }); }, `Status ${p.id}: abgenommen von ${von}`, 'Projekt abgenommen.');
    };
    const ro = $('#fb-reopen', el);
    if (ro) ro.onchange = () => {
      const von = (me && me.name) || Ablage.LS.get('name', '') || 'Gruppe';
      save(x => { x.status = 'ki_erledigt'; x.verlauf.push({ datum: now(), von, art: 'zurueckgenommen', text: 'Abnahme zurückgenommen' }); }, `Status ${p.id}: Abnahme zurückgenommen`, 'Abnahme zurückgenommen.');
    };
  }

  // ------------------------------------------------------------------ Dateien
  function fileTable(list, showFolder) {
    if (!list.length) return '<p class="hint">Keine Dateien.</p>';
    return `<table class="grid files"><thead><tr><th>Datei</th>${showFolder ? '<th>Ordner</th>' : ''}<th>Typ</th><th>Größe</th><th>Projekte</th><th><span class="vh">Aktionen</span></th></tr></thead><tbody>
      ${list.map(f => `<tr>
        <td><a href="#/datei/${f.id}">${esc(f.name)}</a></td>
        ${showFolder ? `<td class="muted">${esc(f.path.split('/').slice(0, -1).join('/'))}</td>` : ''}
        <td>${ext(f)}</td><td class="num">${fmtSize(f.size)}</td>
        <td><div class="tags">${f.projects.map(x => x === 'ALLG' ? '<span class="muted small">Allgemein</span>' : `<a href="#/projekt/${x}" class="tag">${x}</a>`).join('')}</div></td>
        <td class="act"><a class="btn small" href="${fileUrl(f)}" download>Herunterladen</a></td></tr>`).join('')}</tbody></table>`;
  }

  function dateien() {
    const q = new URLSearchParams((location.hash.split('?')[1]) || '');
    const area = q.get('bereich') || '', cat = q.get('art') || '', typ = q.get('typ') || '';
    const cats = [...new Set(S.dateien.map(f => f.category))], typs = [...new Set(S.dateien.map(f => f.ext))].sort();
    const fs = S.dateien.filter(f => (!area || f.area === area) && (!cat || f.category === cat) && (!typ || f.ext === typ));
    const opt = (v, cur, lab) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(lab || v)}</option>`;
    const folders = [...new Set(fs.map(f => f.path.split('/').slice(0, -1).join('/')))];
    main.innerHTML = `
      <header class="page-head"><h1>Alle Dateien</h1><p class="lead">${S.dateien.length} Originaldateien aus dem Paket, nach Ordnern wie im Kursteam. Jede Datei lässt sich ansehen und herunterladen.</p></header>
      <form class="filters" id="ff">
        <label>Bereich <select name="bereich">${opt('', area, 'alle')}${Object.keys(AREA_LABEL).map(k => opt(k, area, AREA_LABEL[k] + (PERS[k.split('_')[1]] ? ' – ' + PERS[k.split('_')[1]].name : ''))).join('')}</select></label>
        <label>Art <select name="art">${opt('', cat, 'alle')}${cats.map(c => opt(c, cat)).join('')}</select></label>
        <label>Typ <select name="typ">${opt('', typ, 'alle')}${typs.map(c => opt(c, typ)).join('')}</select></label>
        <span class="count">${fs.length} Dateien · ${fmtSize(fs.reduce((s, f) => s + f.size, 0))}</span>
        <button type="button" class="btn" id="zip-all">Auswahl als ZIP</button>
      </form>
      ${folders.map(d => `<section class="block tight"><h2 class="folderpath">${esc(d)}</h2>${fileTable(fs.filter(f => f.path.split('/').slice(0, -1).join('/') === d), false)}</section>`).join('')}`;
    $('#ff').onchange = e => {
      const fd = new URLSearchParams(new FormData(e.currentTarget)); [...fd.keys()].forEach(k => !fd.get(k) && fd.delete(k));
      location.hash = '#/dateien/?' + fd.toString();
    };
    $('#zip-all').onclick = () => zipFiles(fs, 'Luftpfad_Anlagentechnik_Auswahl.zip');
  }

  async function datei(id, pageArg) {
    const f = FILES[id]; if (!f) return dateien();
    const page = (pageArg || '').match(/seite-(\d+)/) ? +pageArg.split('-')[1] : null;
    const cites = [...(CITES[id] || new Map()).values()];
    main.innerHTML = `
      <header class="page-head"><p class="folder"><a href="#/dateien">Dateien</a> / ${esc(f.path.split('/').slice(0, -1).join(' / '))}</p>
        <h1 class="fname">${esc(f.name)}</h1>
        <div class="btnrow"><a class="btn primary" href="${fileUrl(f)}" download>Herunterladen (${fmtSize(f.size)})</a>
          <a class="btn" href="${fileUrl(f)}${page ? '#page=' + page : ''}" target="_blank" rel="noopener">Original im neuen Tab öffnen</a></div></header>
      <section class="block cols">
        <dl class="kv"><div><dt>Typ</dt><dd>${esc(f.kind)}</dd></div><div><dt>Bereich</dt><dd>${esc(AREA_LABEL[f.area] || f.area)}</dd></div>
          ${f.pages ? `<div><dt>Seiten</dt><dd>${f.pages}${f.ocr ? ' (Scan, Text per Texterkennung)' : ''}</dd></div>` : ''}
          ${f.hint ? `<div><dt>Laut Inhaltsverzeichnis gebraucht für</dt><dd>${esc(f.hint)}</dd></div>` : ''}
          <div><dt>Projekte</dt><dd><div class="tags">${f.projects.map(x => x === 'ALLG' ? '<span class="tag">Allgemein</span>' : `<a class="tag" href="#/projekt/${x}">${x} ${esc(PROJ[x] ? PROJ[x].titel : '')}</a>`).join('')}</div></dd></div>
          <div><dt>Zitiert auf</dt><dd>${cites.length ? cites.map(c => `<a href="${c.href}">${esc(c.label)}</a>`).join('<br>') : 'noch nirgends'}</dd></div></dl>
      </section>
      <section class="block" id="preview"><h2>Inhalt</h2></section>`;
    const pv = $('#preview');
    if (f.ext === 'pdf') pv.insertAdjacentHTML('beforeend', `<iframe class="pdf" src="${fileUrl(f)}#page=${page || 1}&view=FitH" title="${esc(f.name)}"></iframe>`);
    if (f.ext === 'png') pv.insertAdjacentHTML('beforeend', `<img class="plan" src="${fileUrl(f)}" alt="${esc(f.name)}">`);
    const txt = await (await fetch(`data/text/${f.id}.txt`)).text();
    if (txt.trim()) pv.insertAdjacentHTML('beforeend', `<details class="acc" ${f.ext === 'pdf' || f.ext === 'png' ? '' : 'open'}><summary>Textfassung${f.ocr ? ' (Texterkennung, kann Lesefehler enthalten)' : ''}</summary>${textView(txt, f)}</details>`);
    if (page) { const el = $(`#seite-${page}`); if (el) { el.closest('details').open = true; } }
  }
  function textView(txt, f) {
    if (f.ext === 'csv' || f.ext === 'xlsx') {
      const lines = txt.split('\n');
      const rows = lines.slice(0, 400).map(l => l.startsWith('--- Blatt') ? `<tr class="sheet"><th colspan="40">${esc(l.replace(/-/g, '').trim())}</th></tr>`
        : `<tr>${l.split(f.ext === 'csv' ? /[;,](?=(?:[^"]*"[^"]*")*[^"]*$)/ : ' | ').map(c => `<td>${esc(c.replace(/^"|"$/g, ''))}</td>`).join('')}</tr>`).join('');
      return `<div class="scroll"><table class="sheet-t"><tbody>${rows}</tbody></table></div>${lines.length > 400 ? `<p class="hint">Erste 400 von ${lines.length} Zeilen. Vollständig in der Originaldatei.</p>` : ''}`;
    }
    return `<pre class="text">${esc(txt).replace(/^--- Seite (\d+) ---$/gm, '<span class="pagemark" id="seite-$1">Seite $1</span>')}</pre>`;
  }

  // ------------------------------------------------------------------ Suche
  async function suche(q) {
    $('#q').value = q;
    main.innerHTML = `<header class="page-head"><h1>Suche</h1><p class="lead">„${esc(q)}“ in Dateinamen, Projekten und im Text aller Unterlagen.</p></header><section class="block" id="res"><p class="hint">Suche läuft …</p></section>`;
    if (q.trim().length < 2) { $('#res').innerHTML = '<p class="hint">Bitte mindestens zwei Zeichen eingeben.</p>'; return; }
    SEARCH = SEARCH || await (await fetch('data/search.json')).json();
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const projHits = S.projekte.filter(p => terms.every(t => (p.id + ' ' + p.titel + ' ' + p.worum).toLowerCase().includes(t)));
    const fileHits = [];
    for (const f of S.dateien) {
      const body = SEARCH[f.id] || '', low = body.toLowerCase(), name = f.path.toLowerCase();
      if (!terms.every(t => low.includes(t) || name.includes(t))) continue;
      const i = low.indexOf(terms[0]);
      const pageMatch = i >= 0 ? (body.slice(0, i).match(/--- Seite (\d+) ---/g) || []).pop() : null;
      const snip = i >= 0 ? body.slice(Math.max(0, i - 90), i + 160) : '';
      fileHits.push({ f, page: pageMatch ? pageMatch.match(/\d+/)[0] : null, snip, n: terms.reduce((s, t) => s + low.split(t).length - 1, 0) });
    }
    fileHits.sort((a, b) => b.n - a.n);
    const mark = s => { let h = esc(s); terms.forEach(t => { h = h.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`); }); return h; };
    $('#res').innerHTML = `
      ${projHits.length ? `<h2>Projekte</h2>${projList(projHits)}` : ''}
      <h2>Unterlagen <small>${fileHits.length}</small></h2>
      ${fileHits.length ? `<ol class="hits">${fileHits.map(h => `<li><a href="#/datei/${h.f.id}${h.page ? '/seite-' + h.page : ''}">${esc(h.f.name)}</a>
        <span class="muted">${esc(h.f.path.split('/').slice(0, -1).join('/'))}${h.page ? ', Seite ' + h.page : ''} · ${h.n} Treffer</span>
        ${h.snip ? `<p>… ${mark(h.snip.replace(/--- Seite \d+ ---/g, ' '))} …</p>` : ''}</li>`).join('')}</ol>` : '<p class="hint">Keine Unterlagen enthalten alle Suchwörter. Versuchen Sie ein einzelnes Wort oder eine Belegnummer wie 2026/3328.</p>'}`;
  }
  let searchT;
  $('#q').addEventListener('input', e => { clearTimeout(searchT); const v = e.target.value; searchT = setTimeout(() => { if (v.trim().length > 1) location.hash = '#/suche/' + encodeURIComponent(v); }, 350); });

  // ------------------------------------------------------------------ Quellen-Leiste
  async function openDrawer(fileId, loc, box) {
    const f = FILES[fileId]; if (!f) return;
    let page = (loc.match(/S\.\s*(\d+)/) || [])[1];
    const d = $('#drawer'), inner = box || $('.drawer-inner', d);
    inner.innerHTML = `
      <button class="close" aria-label="Schließen">Schließen</button>
      <p class="folder">Quelle</p>
      <h2>${esc(f.name)}</h2>
      <p class="muted">${esc(f.path)}</p>
      ${loc ? `<p class="loc">Stelle: <b>${esc(loc)}</b></p>` : ''}
      <div class="btnrow">
        <a class="btn primary" href="#/datei/${f.id}${page ? '/seite-' + page : ''}" target="_blank" rel="noopener">Datei ansehen</a>
        <a class="btn" href="${fileUrl(f)}" download>Herunterladen</a>
        ${f.ext === 'pdf' ? `<a class="btn" href="${fileUrl(f)}#page=${page || 1}" target="_blank" rel="noopener">PDF${page ? ' an Seite ' + page : ''} öffnen</a>` : ''}
      </div>
      <div class="excerpt"><p class="hint">Auszug wird geladen …</p></div>`;
    if (box) { box.hidden = false; box.closest('.ki-split').classList.add('has-src'); $('.close', box).onclick = () => { box.hidden = true; box.closest('.ki-split').classList.remove('has-src'); }; }
    else { d.classList.add('on'); d.setAttribute('aria-hidden', 'false'); $('.close', d).onclick = closeDrawer; }
    $('.close', inner).focus();
    const txt = await (await fetch(`data/text/${f.id}.txt`)).text();
    let part = txt;
    if (page) { const m = txt.split(/^--- Seite \d+ ---$/m); part = m[+page] || txt; }
    let mk = markText(part, loc, f);
    if (!mk.n && page && part !== txt) { const all = markText(txt, loc, f); if (all.n) { mk = all; part = txt; page = null; } }
    $('.excerpt', inner).innerHTML = `<h3>${page ? 'Text von Seite ' + page : 'Text der Datei'}</h3>
      ${mk.n ? '' : !loc || /^(S\.\s*[\d–-]+)?[,\s]*(vollständig gelesen|am Bild gelesen)?$/.test(loc.trim()) ? '<p class="hint small">Die Quellenangabe nennt keine genaue Stelle, nur Datei oder Seite.</p>' : '<p class="hint small">Die Stelle ließ sich im Text nicht automatisch finden.</p>'}
      <pre class="text">${mk.n ? mk.html : esc(part.trim().slice(0, 6000)) + (part.length > 6000 ? '\n…' : '')}</pre>`;
    const first = $('.excerpt mark', inner); if (first) first.scrollIntoView({ block: 'center' });
  }
  // Markiert die Stelle aus der Quellenangabe im Text: „Zitat“, § N / Abschnitt N, Postfach Nr. N, Zeile N
  function markText(txt, loc, f) {
    const R = [], lines = [], add = (a, b) => { if (a >= 0 && b > a) R.push([a, b]); };
    let off = 0; txt.split('\n').forEach(l => { lines.push([off, off + l.length, l]); off += l.length + 1; });
    const low = txt.toLowerCase();
    const nums = s => [...s.matchAll(/(\d+)\s*[–-]\s*(\d+)|(\d+)/g)].flatMap(x => x[3] ? [+x[3]] : Array.from({ length: Math.min(+x[2] - +x[1], 50) + 1 }, (_, i) => +x[1] + i));
    // Zitate auch über Zeilenumbrüche und Trennstriche hinweg finden
    for (const m of loc.matchAll(/[„“"]([^„“”"]{3,200})[“”"]/g)) {
      const w = m[1].trim().split(/\s+/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const hit = new RegExp(w.join('(?:-?\\s+)'), 'i').exec(txt); if (hit) add(hit.index, hit.index + hit[0].length);
    }
    // OCR liest § oft als $, S, 5 oder 8; Überschriften stehen als „N Titel“ am Zeilenanfang
    // Ganzer Abschnitt: von der Überschrift bis vor die nächste Überschrift (höchstens 60 Zeilen)
    const head = n => new RegExp(`^\\s*(?:[§$S58]\\s*)?${n}\\.?\\s+[A-ZÄÖÜ]|^\\s*§\\s*${n}(?!\\d)`);
    for (const m of loc.matchAll(/(?:§§?|Abschn(?:itte?|\.)?)\s*(\d+(?:\s*(?:,|und|–|-)\s*\d+)*)/g)) for (const n of nums(m[1])) {
      const i = lines.findIndex(x => head(n).test(x[2])); if (i < 0) continue;
      let j = lines.findIndex((x, k) => k > i && (head(n + 1).test(x[2]) || /^\s*§\s*\d+/.test(x[2]) || /^--- Seite/.test(x[2])));
      if (j < 0 || j - i > 60) j = Math.min(lines.length, i + 60);
      while (j - 1 > i && !lines[j - 1][2].trim()) j--;
      add(lines[i][0], lines[j - 1][1]);
    }
    // Teil N im Prüfungsblatt: von „Teil N, …“ bis vor den nächsten Teil oder den Schlussteil
    for (const m of loc.matchAll(/\bTeil\s+(\d)\b/g)) {
      const i = lines.findIndex(x => new RegExp(`^Teil ${m[1]},`).test(x[2])); if (i < 0) continue;
      let j = lines.findIndex((x, k) => k > i && /^(Teil \d+,|Die Nummern stehen|So gehen Sie vor|--- Seite)/.test(x[2]));
      if (j < 0) j = lines.length;
      while (j - 1 > i && !lines[j - 1][2].trim()) j--;
      add(lines[i][0], lines[j - 1][1]);
    }
    // Absatz N im Brieftext: Absätze enden an Leerzeilen oder an kurzen Zeilen mit Satzende
    const ORD = { erster: 1, zweiter: 2, dritter: 3, vierter: 4, fünfter: 5, letzter: -1 };
    const ord = loc.match(/\b(erster|zweiter|dritter|vierter|fünfter|letzter) Absatz/);
    const abs = !/§|Abschn/.test(loc) && (loc.match(/Abs(?:atz|ätze|\.)\s*(\d[\d\s,–-]*(?:und\s*\d+)?)/) || (ord && [0, String(ORD[ord[1]])]));
    if (abs) {
      const start = Math.max(0, lines.findIndex(x => /^\s*(Sehr geehrte|Guten Tag|Hallo|Liebe)/.test(x[2])) + 1);
      const wid = Math.max(...lines.slice(start).map(x => x[2].trimEnd().length)), P = [];
      let cur = null;
      lines.slice(start).forEach(x => {
        const t = x[2].trim();
        if (!t) { cur = null; return; }
        if (!cur) P.push(cur = [x[0], x[1]]); else cur[1] = x[1];
        if (/[.:!?]$/.test(t) && x[2].trimEnd().length < wid * 0.85) cur = null;
      });
      (abs[1] === '-1' ? [P.length] : nums(abs[1])).forEach(n => { const q = P[n - 1]; if (q) add(q[0], q[1]); });
    }
    const nr = loc.match(/Nr\.\s*([\d\s,–-]+(?:und\s*\d+)?)/);
    if (nr && /Postfach/.test(f.name)) nums(nr[1]).forEach(n => {
      const i = lines.findIndex(x => x[2].trim() === 'Nr. ' + n); if (i < 0) return;
      const j = lines.findIndex((x, k) => k > i && /^Nr\. \d+$/.test(x[2].trim()));
      add(lines[i][0], lines[j < 0 ? lines.length - 1 : j - 1][1]);
    });
    const zl = loc.match(/Zeilen?\s*([\d\s,–-]+(?:und\s*\d+)?)/);
    if (zl && ['md', 'txt', 'csv'].includes(f.ext)) nums(zl[1]).forEach(n => { const l = lines[n - 1]; if (l) add(l[0], l[1]); });
    if (!R.length) {
      // Ersatz: Teile der Angabe wörtlich, dann Daten und Belegnummern, bei „Kopf“ die ersten Zeilen
      loc.split(/[,;]/).map(x => x.trim()).filter(x => x.length >= 6 && !/^(S\.|Seite)\s*[\d–-]+$/.test(x)).forEach(x => { const i = low.indexOf(x.toLowerCase()); add(i, i + x.length); });
      if (!R.length) for (const m of loc.matchAll(/\b\d{2}\.\d{2}\.\d{4}\b|\b\d{4}\/\d{3,5}\b|\b\d{5,}\b/g)) lines.filter(l => l[2].includes(m[0])).slice(0, 10).forEach(l => add(l[0], l[1]));
      if (!R.length && /\bKopf\b/.test(loc)) lines.filter(l => l[2].trim() && !/^--- /.test(l[2])).slice(0, 4).forEach(l => add(l[0], l[1]));
    }
    if (!R.length) return { n: 0 };
    R.sort((a, b) => a[0] - b[0]);
    let html = '', pos = 0;
    R.forEach(([a, b]) => { if (b <= pos) return; a = Math.max(a, pos); html += esc(txt.slice(pos, a)) + '<mark>' + esc(txt.slice(a, b)) + '</mark>'; pos = b; });
    return { n: R.length, html: html + esc(txt.slice(pos)) };
  }

  // ------------------------------------------------------------------ Quellen in KI-Ergebnissen
  // Der Agent schreibt [Quelle, Stelle; Quelle, Stelle] und erklärt Kurzformen im Ergebnis, z. B. **VTR** = 04.03.01.018 …
  const pickFile = hits => {
    if (hits.length > 1 && new Set(hits.map(h => h.path.replace(/\.[^.]+$/, ''))).size === 1) hits = hits.filter(h => h.ext === 'pdf').concat(hits.filter(h => h.ext === 'md'), hits).slice(0, 1);
    return hits.length === 1 ? hits[0] : null;
  };
  function fileFor(src, person) {
    src = src.replace(/[`*]/g, '').replace(/^files\//, '').trim();
    if (/^(Postfach|PF)\b|^Nr\.\s*\d/.test(src)) return pickFile(S.dateien.filter(f => f.name === '00_Postfach_als_Text.txt'));
    if (/^(Personenbriefing|PB)\b/.test(src)) {
      const n = (src.match(/Personenbriefing[ _]([A-ZÄÖÜ]\w+[ _][A-ZÄÖÜ]\w+)/) || [])[1], who = n || (PERS[person] && PERS[person].name);
      return who ? pickFile(S.dateien.filter(f => f.name.startsWith('Personenbriefing_' + who.replace(' ', '_')))) : null;
    }
    if (/Prüfungs(blatt|leistung)/.test(src)) return pickFile(S.dateien.filter(f => f.name.startsWith('00_Prüfungsleistung')));
    if (/^(Firmenbriefing|FB)\b/.test(src)) return pickFile(S.dateien.filter(f => f.name.startsWith('Firmenbriefing')));
    const pre = src.match(/^([^\s…]+?)_?…/);
    if (pre) return pickFile(S.dateien.filter(f => f.name.startsWith(pre[1])));
    const key = (src.match(/\b\d{2}\.\d{2}(?:\.\d{2})?\.\d{3}\b/) || src.match(/[\wäöüÄÖÜß./-]+\.(?:pdf|md|txt|xlsx|csv|docx|eml|png|jpg)\b/i) || [])[0];
    return key ? pickFile(S.dateien.filter(f => f.path.includes(key))) : null;
  }
  function citer(md, path) {
    const L = {};
    // Kurzformen fett (**VTR** = …) oder als Listenpunkt (- VTR = …)
    const legend = [...md.matchAll(/\*\*([^*\n]{1,24})\*\*\s*[=:]\s*([^;\n]+)/g), ...md.matchAll(/^\s*[-*]\s+([^\s=*`][^=\n]{0,23}?)\s+=\s+(.+)$/gm)];
    for (const m of legend) {
      const ks = m[1].split(/\s*\/\s*/), vs = m[2].split(/\s*(?:\/|\bbzw\.)\s*/);
      ks.forEach((k, i) => { if (!(k.trim() in L)) L[k.trim()] = (ks.length > 1 && vs[i]) || m[2]; });
    }
    const abbrs = Object.keys(L).sort((a, b) => b.length - a.length), person = +((path.match(/Person_(\d)/) || [])[1]);
    return inner => {
      let hit = false;
      const out = inner.split(/\s*;\s*/).map(seg => {
        const a = abbrs.find(k => seg === k || seg.startsWith(k + ',') || seg.startsWith(k + ' '));
        const f = fileFor(a ? L[a] : seg.split(',')[0], person) || (!a && fileFor(seg, person));
        if (!f) return esc(seg);
        hit = true;
        const loc = /Postfach/.test(f.name) ? seg : (a ? seg.slice(a.length) : seg.slice(seg.split(',')[0].length)).replace(/^[,\s]+/, '');
        return `<a class="q" href="#/datei/${f.id}" data-file="${f.id}" data-loc="${esc(loc)}" title="Quelle: ${esc(f.path)}">${esc(seg)}</a>`;
      });
      return hit ? '[' + out.join('; ') + ']' : null;
    };
  }
  function closeDrawer() { const d = $('#drawer'); d.classList.remove('on'); d.setAttribute('aria-hidden', 'true'); }

  document.addEventListener('click', e => {
    const q = e.target.closest('a.q[data-file]');
    if (q && !e.metaKey && !e.ctrlKey) { e.preventDefault(); const box = q.closest('.ki-split'); openDrawer(q.dataset.file, q.dataset.loc || '', box && $('.ki-src', box)); return; }
    const cn = e.target.closest('[data-cancel]');
    if (cn) { const dl = cn.closest('dialog'); if (dl) dl.close('cancel'); return; }
    const rv = e.target.closest('[data-reveal]');
    if (rv) { const box = rv.closest('[data-private]'); $('.prose', box).hidden = false; rv.remove(); return; }
    const gr = e.target.closest('[data-get-repo]');
    if (gr) { Ablage.readRepo(gr.dataset.getRepo).then(b => download(b, gr.dataset.getRepo.split('/').pop())).catch(err => toast(err.message)); return; }
    const vr = e.target.closest('[data-view-repo]');
    if (vr) { viewFile(vr.dataset.viewRepo, () => Ablage.readRepo(vr.dataset.viewRepo)); return; }
    const va = e.target.closest('[data-view-ablage]');
    if (va) { const [pers, path] = va.dataset.viewAblage.split('|'); viewFile(`${pers}/${path}`, () => Ablage.backend().read(pers, path)); return; }
    if (e.target.closest('[data-settings-global]')) { settings(); return; }
    if (e.target.closest('[data-login]')) { loginDialog(); return; }
    const dl = e.target.closest('[data-dl-ablage]');
    if (dl) { const [pers, path] = dl.dataset.dlAblage.split('|'); Ablage.backend().read(pers, path).then(b => download(b, path.split('/').pop())).catch(err => toast(err.message)); }
    if (!e.target.closest('#drawer') && $('#drawer').classList.contains('on') && !q) closeDrawer();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  $('.menu-btn').onclick = () => { const o = document.body.classList.toggle('nav-open'); $('.menu-btn').setAttribute('aria-expanded', String(o)); };

  // ------------------------------------------------------------------ Datenablage
  function ablage(el, p) {
    const B = () => Ablage.backend();
    let cwd = sessionStorage.getItem('cwd.' + p.ordner) || '';
    let items = [], meta = {};
    const myProjects = S.projekte.filter(x => x.person === p.nr || (x.persons || []).includes(p.nr));

    el.innerHTML = `
      <div class="row-between"><h2>Datenablage von ${esc(p.name)}</h2><span class="store-badge" id="badge"></span></div>
      <p class="hint" id="store-hint"></p>
      <div class="toolbar">
        <nav class="crumbs" id="crumbs" aria-label="Ordnerpfad"></nav>
        <div class="btnrow">
          <button class="btn" id="b-mkdir">Neuer Ordner</button>
          <label class="btn">Dateien hochladen<input type="file" id="b-files" multiple hidden></label>
          <label class="btn">Ordner hochladen<input type="file" id="b-dir" webkitdirectory multiple hidden></label>
          <button class="btn" id="b-zip">Ordner als ZIP</button>
        </div>
      </div>
      <div class="dropzone" id="drop"><div id="listing"><p class="hint">Wird geladen …</p></div>
        <p class="drop-hint">Dateien hierher ziehen, um sie in diesen Ordner hochzuladen.</p></div>
      <div id="proj-folders"></div>`;

    async function refresh() {
      const be = B();
      $('#badge').textContent = be.label();
      const me = Ablage.auth.user();
      $('#store-hint').innerHTML = be.name === 'github' && Ablage.auth.enabled()
        ? (!me ? `Lesen geht ohne Anmeldung. Zum Anlegen und Hochladen bitte <button class="link" data-login>anmelden</button>.`
          : be.canWritePerson(p.ordner) ? `Angemeldet als <b>${esc(me.name)}</b>. Dateien werden in <a href="${Ablage.repoUrl()}/tree/${Ablage.config.branch}/${Ablage.config.ablagePfad}/${p.ordner}" target="_blank" rel="noopener">ablage/${p.ordner}</a> gespeichert und sind für die ganze Gruppe sichtbar.`
          : `Angemeldet als <b>${esc(me.name)}</b>. In dieser Ablage dürfen nur ${esc(p.name)} und das Admin-Konto schreiben; lesen und herunterladen können alle.`)
        : be.name === 'github'
        ? (be.canWrite() ? `Dateien werden als Commit in <a href="${Ablage.repoUrl()}/tree/${Ablage.config.branch}/${Ablage.config.ablagePfad}/${p.ordner}" target="_blank" rel="noopener">ablage/${p.ordner}</a> gespeichert und sind für die ganze Gruppe sichtbar.`
          : `Lesen geht ohne Anmeldung. Zum Hochladen ein GitHub-Token in den <button class="link" data-settings>Ablage-Einstellungen</button> hinterlegen oder dort auf „Nur dieser Browser“ umstellen.`)
        : `Dateien bleiben nur in diesem Browser auf diesem Gerät. Für eine gemeinsame Ablage in den <button class="link" data-settings>Ablage-Einstellungen</button> GitHub wählen.`;
      try {
        [items, meta] = await Promise.all([be.list(p.ordner), be.getMeta(p.ordner)]);
      } catch (e) { $('#listing').innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
      if (cwd && !items.some(i => i.type === 'dir' && i.path === cwd)) cwd = '';
      draw();
    }
    function draw() {
      sessionStorage.setItem('cwd.' + p.ordner, cwd);
      const segs = cwd ? cwd.split('/') : [];
      $('#crumbs').innerHTML = `<button class="link" data-cd="">${esc(p.ordner)}</button>` + segs.map((s, i) => ` / <button class="link" data-cd="${esc(segs.slice(0, i + 1).join('/'))}">${esc(s)}</button>`).join('');
      const pre = cwd ? cwd + '/' : '';
      const here = items.filter(i => i.path.startsWith(pre) && i.path.length > pre.length && !i.path.slice(pre.length).includes('/'));
      const dirs = here.filter(i => i.type === 'dir').sort((a, b) => a.path.localeCompare(b.path));
      const files = here.filter(i => i.type === 'file').sort((a, b) => a.path.localeCompare(b.path));
      const count = d => items.filter(i => i.type === 'file' && i.path.startsWith(d + '/')).length;
      const pid = (cwd.split('/')[0].match(/^(A\d{3}|START|UEB-[A-Z]+)(_|$)/) || [])[1];
      $('#listing').innerHTML = (pid && PROJ[pid] ? `<p class="proj-link">Dieser Ordner gehört zum Projekt <a href="#/projekt/${pid}">${pid} ${esc(PROJ[pid].titel)}</a>.</p>` : '') +
        (dirs.length || files.length ? `<table class="grid files ablage"><thead><tr><th>Name</th><th>Herkunft</th><th>Größe</th><th><span class="vh">Aktionen</span></th></tr></thead><tbody>
        ${cwd ? `<tr><td colspan="4"><button class="link" data-cd="${esc(segs.slice(0, -1).join('/'))}">.. eine Ebene höher</button></td></tr>` : ''}
        ${dirs.map(d => `<tr class="dir"><td><button class="link folder-btn" data-cd="${esc(d.path)}">${esc(d.path.slice(pre.length))}</button></td><td class="muted">${count(d.path)} Dateien</td><td></td>
          <td class="act"><button class="btn small danger" data-rm="${esc(d.path)}" data-type="dir">Löschen</button></td></tr>`).join('')}
        ${files.map(f => { const m = meta[f.path] || {}; return `<tr><td>${esc(f.path.slice(pre.length))}</td>
          <td class="herkunft">${m.herkunft ? esc(m.herkunft) : '<span class="muted">nicht angegeben</span>'}${m.von || m.am ? `<small>${esc([m.von, m.am].filter(Boolean).join(', '))}</small>` : ''}</td>
          <td class="num">${fmtSize(f.size)}</td>
          <td class="act">${canView(f.path) ? viewBtn('data-view', f.path) : ''}<button class="btn small" data-get="${esc(f.path)}">Herunterladen</button><button class="btn small" data-edit="${esc(f.path)}">Herkunft</button><button class="btn small danger" data-rm="${esc(f.path)}" data-type="file">Löschen</button></td></tr>`; }).join('')}
        </tbody></table>` : `<div class="empty"><p>${cwd ? 'Dieser Ordner ist leer.' : 'Die Ablage ist noch leer.'} Laden Sie Dateien hoch oder legen Sie einen Ordner an.</p></div>`);
      // Projektordner vorschlagen
      const missing = myProjects.filter(x => !items.some(i => i.type === 'dir' && !i.path.includes('/') && (i.path === x.id || i.path.startsWith(x.id + '_'))));
      $('#proj-folders').innerHTML = !cwd && missing.length ? `<div class="suggest"><p>Ordner je Projekt halten die Ablage projektweise sortiert. Was in einem Projektordner liegt, erscheint auch auf der Projektseite.</p>
        <button class="btn" id="b-projdirs">${missing.length} Projektordner anlegen</button> <span class="muted">${missing.map(x => esc(projFolder(x))).join(', ')}</span></div>` : '';
      const pb = $('#b-projdirs'); if (pb) pb.onclick = () => guard(async () => { for (const x of missing) await B().mkdir(p.ordner, projFolder(x)); toast('Projektordner angelegt.'); });
    }
    const needWrite = () => {
      if (B().name === 'github' && Ablage.auth.enabled()) {
        if (!Ablage.auth.user()) { loginDialog('Zum Anlegen von Ordnern und Hochladen bitte anmelden.'); return true; }
        if (!B().canWritePerson(p.ordner)) { toast(`In dieser Ablage dürfen nur ${p.name} und das Admin-Konto schreiben.`, 5000); return true; }
        return false;
      }
      if (B().canWrite()) return false; settings('Zum Anlegen von Ordnern und Hochladen braucht die gemeinsame Ablage ein GitHub-Token. Tragen Sie es unten ein und klicken Sie auf „Token prüfen“. Alternativ „Nur dieser Browser“ wählen.'); return true; };
    async function guard(fn) {
      if (needWrite()) return;
      el.classList.add('busy');
      let err = null;
      try { await fn(); } catch (e) { err = e; toast(e.message, 6000); }
      el.classList.remove('busy');
      await refresh();
      if (err) $('#listing').insertAdjacentHTML('afterbegin', `<p class="error ablage-err">Nicht gespeichert: ${esc(err.message)}</p>`);
    }
    async function uploadFiles(fileList) {
      const list = [...fileList]; if (!list.length || needWrite()) return;
      list.forEach(f => { f.relPath = f.webkitRelativePath || f.name; });
      const info = await ask(`${list.length} ${list.length === 1 ? 'Datei' : 'Dateien'} nach „${p.ordner}${cwd ? '/' + cwd : ''}“ hochladen`, [
        { name: 'herkunft', label: 'Herkunft oder Quelle', hint: 'Woher stammt der Inhalt? Zum Beispiel „Antwort Kantbogen aus Uebergaben/K61 vom 30.11.“ oder „eigene Auswertung aus Trend_EZ_EG…csv“.' },
        { name: 'von', label: 'Abgelegt von', value: (Ablage.auth.user() || {}).name || Ablage.LS.get('name', p.name) }], 'Hochladen');
      if (!info) return;
      Ablage.LS.set('name', info.von);
      await guard(async () => {
        const am = new Date().toLocaleDateString('de-DE');
        const changes = {};
        for (let i = 0; i < list.length; i++) {
          toast(`Lade hoch: ${list[i].relPath} (${i + 1}/${list.length})`, 60000);
          if (list[i].size > 50 * 1048576) throw new Error(`${list[i].name} ist größer als 50 MB.`);
          await B().upload(p.ordner, cwd, list[i]);
          changes[(cwd ? cwd + '/' : '') + list[i].relPath] = { herkunft: info.herkunft, von: info.von, am };
        }
        await B().setMeta(p.ordner, changes);
        toast(`${list.length} ${list.length === 1 ? 'Datei' : 'Dateien'} hochgeladen.`);
      });
    }
    el.onclick = async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.matches('[data-settings]')) return settings();
      if (t.matches('[data-login]')) return;
      if (t.dataset.cd !== undefined) { cwd = t.dataset.cd; draw(); return; }
      if (t.dataset.view) { viewFile(`${p.ordner}/${t.dataset.view}`, () => B().read(p.ordner, t.dataset.view)); return; }
      if (t.dataset.get) { try { download(await B().read(p.ordner, t.dataset.get), t.dataset.get.split('/').pop()); } catch (err) { toast(err.message); } return; }
      if (t.dataset.edit) {
        const m = meta[t.dataset.edit] || {};
        const r = await ask(`Herkunft von „${t.dataset.edit}“`, [{ name: 'herkunft', label: 'Herkunft oder Quelle', value: m.herkunft || '' }, { name: 'von', label: 'Abgelegt von', value: m.von || Ablage.LS.get('name', p.name) }], 'Speichern');
        if (r) guard(() => B().setMeta(p.ordner, { [t.dataset.edit]: Object.assign({}, m, r) }));
        return;
      }
      if (t.dataset.rm) {
        const isDir = t.dataset.type === 'dir';
        const ok = await ask(`${isDir ? 'Ordner' : 'Datei'} „${t.dataset.rm}“ löschen?`, [], 'Löschen', isDir ? 'Der Ordner wird mit allen enthaltenen Dateien gelöscht.' : 'Die Datei wird aus der Ablage entfernt.');
        if (ok) guard(async () => {
          await B().remove(p.ordner, t.dataset.rm);
          const gone = Object.keys(meta).filter(k => k === t.dataset.rm || k.startsWith(t.dataset.rm + '/'));
          if (gone.length) await B().setMeta(p.ordner, Object.fromEntries(gone.map(k => [k, null])));
          toast(`${isDir ? 'Ordner' : 'Datei'} gelöscht.`);
        });
      }
    };
    $('#b-mkdir').onclick = async () => {
      if (needWrite()) return;
      const r = await ask('Neuer Ordner' + (cwd ? ` in „${cwd}“` : ''), [{ name: 'name', label: 'Ordnername', hint: 'Tipp: mit Projektnummer beginnen, z. B. „A018_Angebot_Raumlot“, dann erscheint der Inhalt auf der Projektseite.' }], 'Ordner anlegen');
      if (r && r.name.trim()) guard(async () => { await B().mkdir(p.ordner, (cwd ? cwd + '/' : '') + r.name.trim().replace(/[\\/:*?"<>|]+/g, '_')); toast('Ordner angelegt.'); });
    };
    $('#b-files').onchange = e => { uploadFiles(e.target.files); e.target.value = ''; };
    $('#b-dir').onchange = e => { uploadFiles(e.target.files); e.target.value = ''; };
    $('#b-zip').onclick = () => guardRead(async () => {
      const pre = cwd ? cwd + '/' : '';
      const fs = items.filter(i => i.type === 'file' && i.path.startsWith(pre));
      if (!fs.length) return toast('In diesem Ordner liegen keine Dateien.');
      const entries = [];
      for (const f of fs) { toast(`Packe ${f.path} …`, 60000); entries.push({ name: f.path.slice(pre.length), data: new Uint8Array(await (await B().read(p.ordner, f.path)).arrayBuffer()) }); }
      download(makeZip(entries), `${p.ordner}${cwd ? '_' + cwd.replace(/\//g, '_') : ''}.zip`); toast('ZIP heruntergeladen.');
    });
    async function guardRead(fn) { try { await fn(); } catch (e) { toast(e.message, 6000); } }
    const drop = $('#drop');
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); uploadFiles(e.dataTransfer.files); };
    el.addEventListener('ablage-changed', refresh);
    refresh();
  }

  // ------------------------------------------------------------------ Gemeinsame Präsentation (PL-FOLIEN)
  // Jede Person hat eine Datei ablage/Person_N/PL-FOLIEN_Praesentation/Folien_Teil_<k>.json mit ihren zwei Folien,
  // ihrer Zeile auf der letzten Folie, ihren Verbesserungen für die KI und dem Änderungsprotokoll.
  // Damit gelten die Rechte des Login-Dienstes: Jede Person ändert nur ihren Teil, das Admin-Konto alles.
  const FO = { teile: null, bilder: {}, laden: null };
  const FO_DIR = 'PL-FOLIEN_Praesentation';
  const foOwner = k => +((Ablage.status.data && Ablage.status.get('PL' + k).person) || 0) || null;
  async function foLoad(force) {
    if (FO.laden && !force) return FO.laden;
    FO.laden = (async () => {
      const all = await Ablage.github.listAll();
      const teile = {};
      for (let k = 1; k <= 5; k++) {
        const hits = all.filter(x => x.path === `${FO_DIR}/Folien_Teil_${k}.json`);
        const own = foOwner(k);
        const hit = hits.find(h => h.person === 'Person_' + own) || hits[0];
        const person = hit ? +hit.person.split('_')[1] : own;
        const pfad = `${Ablage.config.ablagePfad}/Person_${person || own}/${FO_DIR}/Folien_Teil_${k}.json`;
        let daten = null;
        if (hit) { try { daten = await Ablage.repoJson.read(pfad); } catch (e) { daten = null; } }
        teile[k] = { k, person, pfad, neu: !daten, daten: daten || Folien.leererTeil(k) };
      }
      FO.teile = teile;
      return teile;
    })();
    FO.laden.catch(() => { FO.laden = null; });
    return FO.laden;
  }
  // Der Haken „fertig“ steht je Teil in der Folien-Datei, nicht in status.json (dort ist person null,
  // nur das Admin-Konto dürfte den Status setzen). Sind alle fünf Teile fertig, gilt die Präsentation
  // auf der Webseite als abgenommen; der Agent trägt das beim nächsten Lauf in status.json nach.
  const foAlleFertig = () => !!FO.teile && [1, 2, 3, 4, 5].every(k => FO.teile[k] && !FO.teile[k].neu && FO.teile[k].daten.fertig);
  function foSyncStatus() {
    if (!Ablage.status.data || !FO.teile) return false;
    const on = foAlleFertig();
    let changed = false;
    S.projekte.filter(p => p.praesentation).forEach(p => {
      const ab = Ablage.status.abgeleitet, datei = (Ablage.status.data.projekte || {})[p.id] || {};
      const soll = on && datei.status !== 'fertig';
      if (soll && !ab[p.id]) { ab[p.id] = { status: 'fertig', alleTeileFertig: true }; changed = true; }
      if (!soll && ab[p.id]) { delete ab[p.id]; changed = true; }
    });
    return changed;
  }
  function foStatusAbgleich(force) {
    if (!S.projekte.some(p => p.praesentation)) return;
    foLoad(force).then(() => {
      if (!foSyncStatus()) return;
      paintStatus();
      const sp = $('#st-panel'); if (sp && PROJ[sp.dataset.id] && !PROJ[sp.dataset.id].praesentation) statusPanel(sp, PROJ[sp.dataset.id]);
    }).catch(() => {});
  }
  const foNamen = () => Object.fromEntries(Object.values(FO.teile).map(t => [t.k, PERS[t.person] ? PERS[t.person].name : 'Person ' + t.k]));
  const foDeck = (over, edit) => Folien.deck({ teile: Object.values(FO.teile).map(t => over && over.k === t.k ? over.daten : t.daten), namen: foNamen(), edit });
  const foCanEdit = t => { const me = Ablage.auth.user(); return Ablage.auth.enabled() ? !!(me && (me.role === 'admin' || me.person === t.person)) : !!Ablage.token(); };
  // Hochgeladene Bilder (Bildschirmfotos) als Objekt-Adresse; nach dem Laden wird neu gezeichnet
  function foBild(pfad, redraw) {
    if (FO.bilder[pfad]) return FO.bilder[pfad] === 'laedt' ? '' : FO.bilder[pfad];
    FO.bilder[pfad] = 'laedt';
    Ablage.readRepo(pfad).then(b => { FO.bilder[pfad] = URL.createObjectURL(b); if (redraw) redraw(); }).catch(() => { FO.bilder[pfad] = ''; });
    return '';
  }
  // Präsentationsmodus (assets/praesentieren.js): Folie für Folie im Vollbild, mit Referentenansicht
  async function foPraesentieren(start) {
    if (!window.Praesentieren) return toast('Präsentationsmodus nicht geladen. Seite neu laden.', 5000);
    try { await foLoad(); } catch (e) { return toast('Folien nicht geladen: ' + e.message, 6000); }
    // Absolute Bildadressen, damit auch das Fenster der Referentenansicht Logo und Symbole findet
    const basis = new URL('assets/praesentation/', location.href).href;
    Praesentieren.start({ slides: () => foDeck(), start, html: (s, redraw) => Folien.html(s, { basis, img: p => foBild(p, redraw) }) });
  }
  function foSlidesHtml(slides, redraw, cls, imgFn) {
    return slides.map(s => `<figure class="fo-fig ${cls || ''}" data-teil="${s.teil || ''}" data-typ="${s.typ || ''}">${Folien.html(s, { img: imgFn || (p => foBild(p, redraw)) })}
      <figcaption><span>Folie ${s.nr}${s.teil ? ` · Teil ${s.teil} · ${esc(foNamen()[s.teil])}` : s.typ === 'titel' ? ' · Titel' : ' · alle fünf'}</span><span class="fo-warn" hidden></span></figcaption></figure>`).join('');
  }
  function foCheck(box) {
    $$('.fo-fig', box).forEach(f => {
      const bad = Folien.ueberlauf($('.fo-slide', f));
      const w = $('.fo-warn', f); if (!w) return;
      w.hidden = !bad.length; w.textContent = bad.length ? `Text zu lang: ${bad.join(', ')}` : '';
    });
  }
  async function foPptx(btn) {
    btn.disabled = true; toast('PowerPoint wird erstellt …', 60000);
    try {
      const slides = foDeck();
      const blob = await Folien.pptx(slides, {
        load: async p => { const r = await fetch('assets/praesentation/' + p); if (!r.ok) throw new Error(p + ' fehlt'); return new Uint8Array(await r.arrayBuffer()); },
        bild: async p => ({ data: new Uint8Array(await (await Ablage.readRepo(p)).arrayBuffer()), ext: p.split('.').pop() }),
        zip: makeZip
      });
      download(new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), Folien.RAHMEN.dateiname + '.pptx');
      toast('PowerPoint heruntergeladen.');
    } catch (e) { toast('PowerPoint nicht erstellt: ' + e.message, 7000); }
    btn.disabled = false;
  }

  async function foPanel(el, p) {
    el.classList.add('fo-panel');
    if (!FO.teile) el.innerHTML = '<h2>Gemeinsame Präsentation</h2><p class="hint">Folien werden geladen …</p>';
    try { await foLoad(); } catch (e) { el.innerHTML = `<h2>Gemeinsame Präsentation</h2><p class="hint">Folien nicht geladen: ${esc(e.message)}</p>`; return; }
    if (!document.body.contains(el)) return;
    if (foSyncStatus()) paintStatus();
    const o = Ablage.status.get(p.id), me = Ablage.auth.user();
    const teile = Object.values(FO.teile);
    const log = teile.flatMap(t => (t.daten.protokoll || []).map(x => Object.assign({ teil: t.k }, x))).sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
    const redraw = () => { const g = $('#fo-grid', el); if (g) { g.innerHTML = foSlidesHtml(foDeck(), redraw); foCheck(g); } };
    el.innerHTML = `
      <div class="row-between"><h2>Gemeinsame Präsentation <small>12 Folien</small></h2>${stBadge(o)}</div>
      <p>Die Präsentation für die Abgabe am 17.12.2026 baut auf den abgenommenen Ergebnissen PL1 bis PL5 auf: Titelfolie, je Teil eine Folie mit Zahl, Rechenweg und Befund und eine Folie mit der geprüften Antwort der KI, am Ende die Tabelle zum KI-Einsatz. Jede Person bearbeitet ihren Teil; vor dem Speichern fragt die Seite, was geändert wurde, und schreibt es ins Änderungsprotokoll unten. Der KI-Agent überarbeitet die Folien ${AGENT_ZEIT} nach den Verbesserungen, die Sie unten eintragen.</p>
      ${o.status === 'fertig' ? `<p class="done-note">✓ Abgenommen${o.alleTeileFertig ? ': Alle fünf Teile sind als fertig markiert' : ''}.</p>` : ''}
      ${o.hinweis && !o.alleTeileFertig ? `<p class="ki-note">${esc(o.hinweis)}</p>` : ''}
      <div class="btnrow"><button class="btn primary" type="button" id="fo-start">▶ Präsentieren</button><button class="btn" type="button" id="fo-pptx">PowerPoint herunterladen (${Folien.RAHMEN.dateiname}.pptx)</button>
        <a class="btn" href="#/folien">Alle Folien und PDF</a></div>
      <p class="hint small">„Präsentieren“ zeigt die Folien im Vollbild wie in PowerPoint: weiter mit Pfeiltasten, Leertaste, Klick oder Wischen, Esc beendet. Mit R öffnet sich die Referentenansicht mit Notizen, nächster Folie und Zeit in einem zweiten Fenster.</p>
      <p class="hint small">Abgabe laut Prüfungsblatt: dieselbe Fassung als ${Folien.RAHMEN.dateiname}.pptx und ${Folien.RAHMEN.dateiname}.pdf im Ordner 91_Abgabe/Luftpfad_Anlagentechnik/. Das PDF am besten in PowerPoint mit „Speichern unter › PDF“ erzeugen, sonst über „Alle Folien und PDF“.</p>
      <h3>Die fünf Teile</h3>
      <div class="fo-teile">${teile.map(t => {
        const d = t.daten, probleme = Folien.pruefen(d), offen = (d.verbesserungen || []).filter(v => !v.erledigt), can = foCanEdit(t);
        return `<article class="fo-teil ${COLORS[t.person] || ''}" id="fo-teil-${t.k}">
          <header><h4>Teil ${t.k}: ${esc(Folien.TEILE[t.k])}</h4>${personLink(t.person)}
            ${d.fertig ? '<span class="badge st-done">✓ Teil fertig</span>' : '<span class="badge st-offen">in Arbeit</span>'}</header>
          ${probleme.length || (d.offen || []).length ? `<details class="acc"><summary>Noch zu tun (${probleme.length + (d.offen || []).length})</summary><ul class="fo-todo">${(d.offen || []).map(x => `<li>${esc(x)}</li>`).join('')}${probleme.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : '<p class="fo-ok">Alle Pflichtangaben laut Prüfungsblatt sind da.</p>'}
          <div class="btnrow">${can ? `<button class="btn small primary" type="button" data-fo-edit="${t.k}">Folien bearbeiten</button>` : ''}
            ${can ? `<label class="fo-done"><input type="checkbox" data-fo-fertig="${t.k}" ${d.fertig ? 'checked' : ''}> Mein Teil ist fertig</label>` : ''}</div>
          <div class="fo-verb">
            <h5>Verbesserungen für die KI ${offen.length ? `<span class="badge st-check">${offen.length} offen</span>` : ''}</h5>
            ${(d.verbesserungen || []).length ? `<ul class="feedback">${d.verbesserungen.slice().reverse().map(v => `<li class="${v.erledigt ? 'fb-done' : 'fb-open'}"><div class="fb-head"><b>${esc(v.von)}</b> <span class="muted small">${fmtDT(v.datum)}</span><span class="badge ${v.erledigt ? 'st-done' : 'st-check'}">${v.erledigt ? 'eingearbeitet' : 'offen'}</span></div><p>${esc(v.text).replace(/\n/g, '<br>')}</p>${(v.dateien || []).length ? `<ul class="fb-files">${v.dateien.map(d => `<li><span>${esc(d.split('/').pop().replace(/^\d{4}-\d\d-\d\d_\d{4}_/, ''))}</span>${canView(d) ? viewBtn('data-view-repo', d) : ''}<button type="button" class="btn small" data-get-repo="${esc(d)}">Herunterladen</button></li>`).join('')}</ul>` : ''}${v.antwort ? `<p class="fb-answer"><b>Antwort der KI:</b> ${esc(v.antwort)}</p>` : ''}</li>`).join('')}</ul>` : ''}
            ${can ? `<form class="fb-form" data-fo-verb="${t.k}"><label for="fo-v-${t.k}" class="vh">Verbesserung für Teil ${t.k}</label>
              <textarea id="fo-v-${t.k}" rows="3" placeholder="Was soll die KI an den Folien von Teil ${t.k} verbessern? Zum Beispiel: Rechenweg kürzer, Urteil anders formulieren …"></textarea>
              <label class="fb-attach">Dateien anhängen (optional, mehrere möglich)<input type="file" multiple data-fo-files></label>
              <ul class="fb-picked"></ul>
              <div class="fb-row"><span class="muted small">Eingetragen als <b>${esc(me ? me.name : 'Token')}</b></span><button class="btn small">An die KI geben</button></div></form>`
              : `<p class="hint small">${me ? `Verbesserungen für diesen Teil trägt ${esc(foNamen()[t.k])} ein.` : Ablage.auth.enabled() ? 'Zum Bearbeiten und für Verbesserungen bitte <button type="button" class="link" data-login>anmelden</button>.' : 'Zum Bearbeiten ein GitHub-Token in den <button type="button" class="link" data-settings-global>Ablage-Einstellungen</button> hinterlegen.'}</p>`}
          </div></article>`;
      }).join('')}</div>
      <h3>Alle Folien</h3>
      <p class="hint small">Ein rot gestrichelter Rahmen heißt: Der Text passt nicht in sein Feld und muss kürzer werden.</p>
      <div class="fo-grid" id="fo-grid"></div>
      <h3 id="fo-protokoll">Änderungsprotokoll <small>${log.length}</small></h3>
      ${log.length ? `<div class="scroll"><table class="grid fo-log"><thead><tr><th>Wann</th><th>Wer</th><th>Teil</th><th>Was geändert</th></tr></thead><tbody>
        ${log.map(x => `<tr><td class="nowrap">${fmtDT(x.datum)}</td><td>${esc(x.von)}</td><td>Teil ${x.teil}</td><td>${esc(x.was)}${(x.felder || []).length ? `<br><span class="muted small">Felder: ${esc(x.felder.join(', '))}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">Noch keine Änderungen.</p>'}
      ${o.verlauf.length ? `<details class="acc"><summary>Verlauf des KI-Agenten (${o.verlauf.length})</summary><ol class="verlauf">${o.verlauf.slice().reverse().map(v => `<li><span class="muted small">${fmtDT(v.datum)}</span> <b>${esc(v.von || '')}</b> ${esc(v.text || v.art)}</li>`).join('')}</ol></details>` : ''}`;
    redraw();
    $('#fo-pptx', el).onclick = e => foPptx(e.currentTarget);
    $('#fo-start', el).onclick = () => foPraesentieren(1);
    $$('[data-fo-edit]', el).forEach(b => { b.onclick = () => foEditor(el, p, FO.teile[b.dataset.foEdit]); });
    // Klick auf eine Folie des eigenen Teils öffnet sie zum Bearbeiten
    const grid = $('#fo-grid', el);
    // Die Titelfolie gehört allen: sie öffnet sich im Editor des ersten Teils, den die Person bearbeiten darf
    const eigenTeil = () => Object.values(FO.teile).find(t => foCanEdit(t));
    const figTeil = f => (f.dataset.typ === 'titel' ? eigenTeil() : f.dataset.teil ? FO.teile[f.dataset.teil] : null);
    const ownFig = x => { const f = x.closest && x.closest('.fo-fig'); const t = f && figTeil(f); return t && foCanEdit(t) ? f : null; };
    grid.onclick = e => { const f = ownFig(e.target); if (f) foEditor(el, p, figTeil(f), +$('.fo-slide', f).dataset.nr); };
    grid.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && ownFig(e.target)) { e.preventDefault(); e.target.click(); } };
    const markOwn = () => $$('.fo-fig', grid).forEach(f => { if (ownFig(f)) { f.classList.add('fo-klick'); f.tabIndex = 0; f.title = 'Klicken, um diese Folie direkt zu bearbeiten'; } });
    markOwn(); new MutationObserver(markOwn).observe(grid, { childList: true });
    const reload = async () => { await foLoad(true); foPanel(el, p); };
    $$('[data-fo-fertig]', el).forEach(cb => {
      cb.onchange = async () => {
        const t = FO.teile[cb.dataset.foFertig], on = cb.checked, who = (Ablage.auth.user() || {}).name || 'Gruppe';
        el.classList.add('busy');
        try {
          await Ablage.repoJson.update(t.pfad, d => { d.fertig = on; (d.protokoll = d.protokoll || []).push({ datum: new Date().toISOString(), von: who, was: on ? 'Teil als fertig markiert' : 'Markierung „fertig“ zurückgenommen', felder: [] }); },
            `Ablage Person_${t.person}: Folien Teil ${t.k} ${on ? 'fertig' : 'wieder in Arbeit'}`, t.daten);
          toast(on ? 'Teil als fertig markiert.' : 'Wieder in Arbeit.');
        } catch (e) { toast(e.message, 6000); }
        el.classList.remove('busy'); reload();
      };
    });
    $$('[data-fo-verb]', el).forEach(f => {
      // Dateien sammeln sich über mehrere Auswahlen; einzelne lassen sich entfernen
      const picked = [], fin = $('[data-fo-files]', f), lst = $('.fb-picked', f);
      const draw = () => { lst.innerHTML = picked.map((x, i) => `<li>${esc(x.name)} <span class="muted small">${fmtSize(x.size)}</span> <button type="button" class="link" data-fb-rm="${i}" aria-label="${esc(x.name)} entfernen">entfernen</button></li>`).join(''); };
      fin.onchange = () => { for (const x of fin.files) if (!picked.some(y => y.name === x.name && y.size === x.size)) picked.push(x); fin.value = ''; draw(); };
      lst.onclick = e => { const b = e.target.closest('[data-fb-rm]'); if (b) { picked.splice(+b.dataset.fbRm, 1); draw(); } };
      f.onsubmit = async e => {
        e.preventDefault();
        const t = FO.teile[f.dataset.foVerb], who = (Ablage.auth.user() || {}).name || Ablage.LS.get('name', '') || 'Gruppe';
        let text = $('textarea', f).value.trim();
        if (!text && picked.length) text = 'Siehe angehängte Dateien.';
        if (!text) { toast('Bitte zuerst eintragen, was verbessert werden soll.'); return; }
        const zuGross = picked.find(x => x.size > 50 * 1048576);
        if (zuGross) { toast(`${zuGross.name} ist größer als 50 MB.`, 5000); return; }
        el.classList.add('busy');
        const dateien = [];
        try {
          if (picked.length) {
            const person = `Person_${t.person}`, dir = `${FO_DIR}/Verbesserungen`, meta = {};
            const d0 = new Date(), z = n => String(n).padStart(2, '0'), stamp = `${d0.getFullYear()}-${z(d0.getMonth() + 1)}-${z(d0.getDate())}_${z(d0.getHours())}${z(d0.getMinutes())}`;
            for (let i = 0; i < picked.length; i++) {
              const x = picked[i]; x.relPath = `${stamp}_${x.name}`;
              toast(`Lade hoch: ${x.name} (${i + 1}/${picked.length})`, 60000);
              await Ablage.github.upload(person, dir, x);
              dateien.push(`${Ablage.config.ablagePfad}/${person}/${dir}/${x.relPath}`);
              meta[`${dir}/${x.relPath}`] = { herkunft: `Verbesserung zu Folien Teil ${t.k}`, von: who, am: d0.toLocaleDateString('de-DE') };
            }
            await Ablage.github.setMeta(person, meta);
          }
          await Ablage.repoJson.update(t.pfad, d => {
            const now = new Date().toISOString();
            (d.verbesserungen = d.verbesserungen || []).push(Object.assign({ datum: now, von: who, text, erledigt: false }, dateien.length ? { dateien } : {}));
            (d.protokoll = d.protokoll || []).push({ datum: now, von: who, was: 'Verbesserung für die KI eingetragen: ' + (text.length > 140 ? text.slice(0, 140) + ' …' : text), felder: [] });
          }, `Ablage Person_${t.person}: Verbesserung zu Folien Teil ${t.k}`, t.daten);
          toast(`Gespeichert. Der KI-Agent arbeitet es ${AGENT_ZEIT} ein.`, 5000);
        } catch (er) { toast(er.message, 6000); }
        el.classList.remove('busy'); reload();
      };
    });
  }

  // ------------------------------------------------------------------ Folien eines Teils bearbeiten
  // Einheiten, die beim Speichern einzeln verglichen und übernommen werden (Listen als Ganzes)
  const FO_FELDER = [
    ['ergebnis.titel', 'Titel (Ergebnisfolie)'], ['ergebnis.untertitel', 'Untertitel (Ergebnisfolie)'], ['ergebnis.wert', 'Zahl'], ['ergebnis.wertText', 'Text zur Zahl'],
    ['ergebnis.wertQuelle', 'Quelle zur Zahl'], ['ergebnis.kacheln', 'Kacheln'], ['ergebnis.rechenweg', 'Rechenweg'], ['ergebnis.befund', 'Befund'], ['ergebnis.befundQuelle', 'Quelle zum Befund'],
    ['ergebnis.notiz', 'Notizen Ergebnisfolie'], ['pruefung.titel', 'Titel (Prüffolie)'], ['pruefung.untertitel', 'Untertitel (Prüffolie)'], ['pruefung.kiAntwort', 'Antwort der KI'],
    ['pruefung.stelle', 'Stelle in der Unterlage'], ['pruefung.urteil', 'Urteil'], ['pruefung.urteilText', 'Begründung des Urteils'], ['pruefung.zusatz', 'Zusatzkasten'], ['pruefung.bilder', 'Bilder'],
    ['pruefung.notiz', 'Notizen Prüffolie'], ['kiZeile.werkzeug', 'KI-Tabelle: Werkzeug'], ['kiZeile.wofuer', 'KI-Tabelle: Wofür'], ['kiZeile.wieGeprueft', 'KI-Tabelle: Wie geprüft'],
    ['titelfolie.titel', 'Titelfolie: Titel'], ['titelfolie.untertitel', 'Titelfolie: Untertitel'], ['titelfolie.datum', 'Titelfolie: Datum'], ['titelfolie.notiz', 'Notizen Titelfolie']
  ];
  const getP = (o, path) => path.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
  const setP = (o, path, v) => { const ks = path.split('.'), last = ks.pop(); const t = ks.reduce((x, k) => (x[k] = x[k] == null ? (/^\d+$/.test(k) ? [] : {}) : x[k]), o); t[last] = v; };
  function foNorm(d) {
    const e = d.ergebnis, p = d.pruefung;
    e.kacheln = (e.kacheln || []).filter(k => k && (String(k.wert || '').trim() || String(k.text || '').trim()));
    e.rechenweg = (e.rechenweg || []).filter(r => r && (String(r.schritt || '').trim() || String(r.rechnung || '').trim() || String(r.quelle || '').trim())).map(r => ({ schritt: r.schritt || '', rechnung: r.rechnung || '', quelle: r.quelle || '', fett: !!r.fett }));
    p.zusatz = (p.zusatz || []).filter(z => z && (String(z.titel || '').trim() || String(z.text || '').trim()));
    p.bilder = Folien.bilder(p).map(b => ({ pfad: b.pfad, w: b.w, h: b.h, alt: b.alt || '' }));
    return d;
  }
  function foEditor(panel, proj, t, startNr) {
    const orig = foNorm(JSON.parse(JSON.stringify(t.daten)));
    // Titelfolie gehört allen: Ausgangspunkt ist die zuletzt gespeicherte Fassung aus irgendeinem Teil
    const tf = Folien.titelDaten(Object.values(FO.teile).map(x => x.daten));
    orig.titelfolie = { titel: tf.titel, untertitel: tf.untertitel, datum: tf.datum, notiz: tf.notiz };
    const d = JSON.parse(JSON.stringify(orig));
    // Bilder der Prüffolie: vorhandene {pfad, w, h, alt}, neue zusätzlich {neu, file, url}
    let bilder = d.pruefung.bilder.map(b => Object.assign({}, b));
    const bilderWert = () => bilder.map((b, i) => ({ pfad: b.neu ? '__neu__' + i : b.pfad, w: b.w, h: b.h, alt: b.alt || '' }));
    const L = Folien.LIMIT;
    const inp = (path, label, max, o = {}) => {
      const v = getP(d, path) == null ? '' : getP(d, path);
      const area = o.rows || String(v).length > 70;
      return `<label class="fo-f ${o.cls || ''}"><span>${esc(label)}${max ? ` <small class="fo-cnt" data-max="${max}"></small>` : ''}</span>${area
        ? `<textarea data-p="${path}" rows="${o.rows || 2}" ${max ? `data-max="${max}"` : ''}>${esc(v)}</textarea>`
        : `<input data-p="${path}" value="${esc(v)}" ${max ? `data-max="${max}"` : ''}>`}${o.hint ? `<small>${esc(o.hint)}</small>` : ''}</label>`;
    };
    for (let i = 0; i < L.zeilen; i++) d.ergebnis.rechenweg[i] = d.ergebnis.rechenweg[i] || { schritt: '', rechnung: '', quelle: '', fett: false };
    for (let i = 0; i < L.kacheln; i++) d.ergebnis.kacheln[i] = d.ergebnis.kacheln[i] || { wert: '', text: '' };
    for (let i = 0; i < L.zusatz; i++) d.pruefung.zusatz[i] = d.pruefung.zusatz[i] || { titel: '', text: '' };
    const name = foNamen()[t.k];
    panel.innerHTML = `
      <div class="row-between"><h2>Teil ${t.k} bearbeiten <small>${esc(name)}</small></h2><button class="btn" type="button" id="fo-close">Zurück ohne Speichern</button></div>
      <p class="hint">Klicken Sie direkt in einen Text auf der Folie und schreiben Sie los; das Urteil wählen Sie mit einem Klick auf „Urteil“. Rechts stehen alle Felder noch einmal als Formular, dort auch Zeilen im Rechenweg, Kacheln, Zusatzkästen, das Bild und die Notizen für den Vortrag. Zu jeder Zahl und Aussage aus einer Unterlage gehört die Dokumentnummer mit Seite, Abschnitt oder Tabellenblatt direkt auf die Folie (Prüfungsblatt S. 3). Beim Speichern fragt die Seite, was Sie geändert haben, und trägt es ins Änderungsprotokoll ein.</p>
      <div class="fo-edit">
        <div class="fo-prev"><div class="fo-prev-in" id="fo-prev"></div><ul class="fo-todo" id="fo-probleme"></ul></div>
        <form class="fo-form" id="fo-form" autocomplete="off">
          <h3 class="fo-form-h">Alle Felder als Formular</h3>
          <fieldset><legend>Folie 1: Titelfolie (gemeinsam)</legend>
            <p class="muted small">Die Titelfolie gilt für alle. Wer sie zuletzt speichert, dessen Fassung steht in der Präsentation. Die Namen darunter kommen automatisch aus den fünf Teilen.</p>
            ${inp('titelfolie.titel', 'Titel', L.tTitel)}${inp('titelfolie.untertitel', 'Untertitel', L.tUntertitel)}${inp('titelfolie.datum', 'Datumszeile unten', L.tDatum)}
            ${inp('titelfolie.notiz', 'Notizen für den Vortrag', L.notiz, { rows: 2 })}
          </fieldset>
          <fieldset><legend>Folie ${t.k * 2}: Ergebnis</legend>
            ${inp('ergebnis.titel', 'Titel', L.titel)}${inp('ergebnis.untertitel', 'Untertitel (die Frage des Teils)', L.untertitel)}
            <div class="fo-2">${inp('ergebnis.wert', 'Die Zahl', L.wert)}${inp('ergebnis.wertQuelle', 'Quelle zur Zahl', L.wertQuelle)}</div>
            ${inp('ergebnis.wertText', 'Was die Zahl bedeutet', L.wertText, { rows: 2 })}
            <div class="fo-2">${[0, 1].map(i => `<div class="fo-box"><b>Kachel ${i + 1}</b>${inp(`ergebnis.kacheln.${i}.wert`, 'Wert', L.kWert)}${inp(`ergebnis.kacheln.${i}.text`, 'Text', L.kText, { rows: 2 })}</div>`).join('')}</div>
            <div class="fo-rw"><b>Rechenweg</b> <small class="muted">höchstens ${L.zeilen} Zeilen; leere Zeilen fallen weg; „fett“ hebt das Ergebnis hervor</small>
              <div class="fo-rw-h"><span>Schritt</span><span>Rechnung oder Wert</span><span>Quelle</span><span>fett</span></div>
              ${d.ergebnis.rechenweg.map((r, i) => `<div class="fo-rw-r">
                <input data-p="ergebnis.rechenweg.${i}.schritt" value="${esc(r.schritt)}" data-max="${L.schritt}" aria-label="Zeile ${i + 1} Schritt">
                <input data-p="ergebnis.rechenweg.${i}.rechnung" value="${esc(r.rechnung)}" data-max="${L.rechnung}" aria-label="Zeile ${i + 1} Rechnung">
                <input data-p="ergebnis.rechenweg.${i}.quelle" value="${esc(r.quelle)}" data-max="${L.quelle}" aria-label="Zeile ${i + 1} Quelle">
                <input type="checkbox" data-p="ergebnis.rechenweg.${i}.fett" ${r.fett ? 'checked' : ''} aria-label="Zeile ${i + 1} fett"></div>`).join('')}</div>
            ${inp('ergebnis.befund', 'Befund in einem Satz', L.befund, { rows: 3 })}${inp('ergebnis.befundQuelle', 'Quelle zum Befund', L.befundQuelle)}
            ${inp('ergebnis.notiz', 'Notizen für den Vortrag (nur in der Referentenansicht)', L.notiz, { rows: 3 })}
          </fieldset>
          <fieldset><legend>Folie ${t.k * 2 + 1}: Antwort der KI geprüft</legend>
            ${inp('pruefung.titel', 'Titel', L.titel)}${inp('pruefung.untertitel', 'Untertitel', L.untertitel)}
            ${inp('pruefung.kiAntwort', 'Antwort der KI (wörtlich)', L.kiAntwort, { rows: 3 })}
            ${inp('pruefung.stelle', 'Stelle in der Unterlage (Dokumentnummer, Seite, Abschnitt)', L.stelle)}
            <label class="fo-f"><span>Urteil</span><select data-p="pruefung.urteil"><option value="">noch offen</option>${Object.entries(Folien.URTEILE).map(([k, u]) => `<option value="${k}" ${d.pruefung.urteil === k ? 'selected' : ''}>${esc(u.label)}</option>`).join('')}</select></label>
            ${inp('pruefung.urteilText', 'Begründung des Urteils (wie geprüft)', L.urteilText, { rows: 3 })}
            ${[0, 1, 2].map(i => `<div class="fo-box"><b>Zusatz ${i + 1}</b> <small class="muted">z. B. Wo gesucht, Entscheidung, Ort im Haus</small>${inp(`pruefung.zusatz.${i}.titel`, 'Überschrift', L.zTitel)}${inp(`pruefung.zusatz.${i}.text`, 'Text', L.zText, { rows: 2 })}</div>`).join('')}
            <div class="fo-box"><b>Bilder</b> <small class="muted">z. B. Bildschirmfotos aus dem 3D-Modell; bis zu ${L.bilder} PNG oder JPG, mehrere auf einmal wählbar; erscheinen nebeneinander im Zusatzkasten</small>
              <div class="fo-bild" id="fo-bild"></div>
              <label class="fo-f"><span>Bilder hinzufügen</span><input type="file" id="fo-bild-in" accept="image/png,image/jpeg" multiple></label></div>
            ${inp('pruefung.notiz', 'Notizen für den Vortrag', L.notiz, { rows: 3 })}
          </fieldset>
          <fieldset><legend>Folie 12: Ihre Zeile in der Tabelle zum KI-Einsatz</legend>
            ${inp('kiZeile.werkzeug', 'Werkzeug', L.werkzeug)}${inp('kiZeile.wofuer', 'Wofür', L.wofuer, { rows: 2 })}${inp('kiZeile.wieGeprueft', 'Wie geprüft', L.wieGeprueft, { rows: 3 })}
          </fieldset>
        </form>
      </div>
      <div class="fo-save"><span id="fo-state" class="muted small"></span><button class="btn primary" type="submit" form="fo-form">Speichern …</button></div>`;
    panel.scrollIntoView({ block: 'start' });
    const form = $('#fo-form', panel), prev = $('#fo-prev', panel);
    // Stand zum Speichern (leere Zeilen fallen weg)
    const werte = () => foNorm(JSON.parse(JSON.stringify(d)));
    // Folien neu zeichnen; Zeilen, Kacheln und Zusätze behalten ihre Nummer im Formular (_i), damit Klicks auf der Folie das richtige Feld treffen
    const render = () => {
      const v = JSON.parse(JSON.stringify(d));
      v.ergebnis.rechenweg.forEach((r, i) => { r._i = i; }); v.ergebnis.kacheln.forEach((k, i) => { k._i = i; }); v.pruefung.zusatz.forEach((z, i) => { z._i = i; });
      foNorm(v);
      v.ergebnis.rechenweg = d.ergebnis.rechenweg.map((r, i) => Object.assign({ _i: i }, r)).filter(r => String(r.schritt || '').trim() || String(r.rechnung || '').trim() || String(r.quelle || '').trim());
      v.pruefung.bilder = bilderWert(); v.pruefung.bild = null;
      v.titelfolie = Object.assign({}, d.titelfolie, { stand: '9999' });
      const all = foDeck({ k: t.k, daten: v }, t.k);
      const mine = all.filter(s => s.typ === 'titel').concat(all.filter(s => s.teil === t.k), all.filter(s => s.typ === 'ki'));
      prev.innerHTML = foSlidesHtml(mine, view, 'gross', p => (p.startsWith('__neu__') ? ((bilder[+p.slice(7)] || {}).url || '') : foBild(p, view)));
    };
    const view = () => { render(); return status(); };
    const status = () => {
      const w = werte();
      w.pruefung.bilder = bilderWert();
      foCheck(prev);
      const pr = Folien.pruefen(w);
      $('#fo-probleme', panel).innerHTML = pr.map(x => `<li>${esc(x)}</li>`).join('');
      $$('input[data-max], textarea[data-max]', form).forEach(x => {
        const n = x.value.length, max = +x.dataset.max, c = x.closest('label') && $('.fo-cnt', x.closest('label'));
        x.classList.toggle('fo-lang', n > max); if (c) c.textContent = `${n}/${max}`;
      });
      const changed = foChanges(orig, w);
      $('#fo-state', panel).textContent = changed.length ? `Geändert: ${changed.map(c => c[1]).join(', ')}` : 'Noch nichts geändert.';
      return w;
    };
    // ---- Direkt auf der Folie schreiben
    const plain = (x, ml) => { const v = x.innerText.replace(/\u00a0/g, ' ').replace(/\r/g, ''); return ml ? v.replace(/\n$/, '') : v.replace(/\n+/g, ' '); };
    const syncForm = (path, v) => { const f = form.querySelector(`[data-p="${path}"]`); if (f && f !== document.activeElement) { if (f.type === 'checkbox') f.checked = !!v; else f.value = v; } };
    let stTimer;
    prev.addEventListener('input', e => {
      const x = e.target.closest && e.target.closest('.fo-ed'); if (!x) return;
      const v = plain(x, x.classList.contains('fo-ml'));
      setP(d, x.dataset.f, v); syncForm(x.dataset.f, v);
      x.classList.toggle('fo-leer', !v);
      if (!v && x.innerHTML) x.innerHTML = '';
      clearTimeout(stTimer); stTimer = setTimeout(status, 150);
    });
    prev.addEventListener('keydown', e => {
      const x = e.target.closest && e.target.closest('.fo-ed');
      if (x) {
        if (e.key === 'Escape') { e.preventDefault(); x.blur(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (x.classList.contains('fo-ml') && !e.ctrlKey && !e.metaKey) document.execCommand('insertText', false, '\n'); else x.blur(); }
        return;
      }
      const wv = e.target.closest && e.target.closest('.fo-wahl');
      if (wv && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); wahl(wv); }
    });
    prev.addEventListener('paste', e => {
      const x = e.target.closest && e.target.closest('.fo-ed'); if (!x) return;
      e.preventDefault();
      let v = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
      if (!x.classList.contains('fo-ml')) v = v.replace(/\s*\n\s*/g, ' ');
      document.execCommand('insertText', false, v);
    });
    prev.addEventListener('drop', e => { if (e.target.closest && e.target.closest('.fo-ed')) e.preventDefault(); });
    // Nach dem Verlassen eines Feldes neu zeichnen (Zeilenumbrüche, leere Felder), außer es geht direkt im nächsten Feld weiter
    prev.addEventListener('focusout', e => {
      if (!(e.target.closest && e.target.closest('.fo-ed'))) return;
      const n = e.relatedTarget;
      if (n && n.closest && (n.closest('.fo-ed') || n.closest('.fo-menu'))) return;
      setTimeout(() => { if (!prev.contains(document.activeElement) || !document.activeElement.closest('.fo-ed')) view(); }, 0);
    });
    prev.addEventListener('click', e => { const wv = e.target.closest && e.target.closest('.fo-wahl'); if (wv) wahl(wv); });
    // Urteil auf der Folie wählen
    const wahl = anchor => {
      $$('.fo-menu', panel).forEach(m => m.remove());
      const path = anchor.dataset.wahl, cur = getP(d, path) || '';
      const m = document.createElement('div');
      m.className = 'fo-menu'; m.setAttribute('role', 'menu');
      m.innerHTML = [['', 'noch offen']].concat(Object.entries(Folien.URTEILE).map(([k, u]) => [k, u.label])).map(([k, l]) => `<button type="button" role="menuitemradio" aria-checked="${k === cur}" data-v="${k}">${esc(l)}</button>`).join('');
      const r = anchor.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      m.style.left = (r.left - pr.left) + 'px'; m.style.top = (r.bottom - pr.top + 4) + 'px';
      panel.appendChild(m);
      const zu = () => { m.remove(); document.removeEventListener('mousedown', aussen, true); };
      const aussen = ev => { if (!m.contains(ev.target)) zu(); };
      document.addEventListener('mousedown', aussen, true);
      m.onkeydown = ev => { if (ev.key === 'Escape') { zu(); anchor.focus(); } };
      m.onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return;
        setP(d, path, b.dataset.v); syncForm(path, b.dataset.v); zu(); view();
        const nw = prev.querySelector(`[data-wahl="${path}"]`); if (nw) nw.focus();
      };
      (m.querySelector('[aria-checked="true"]') || m.firstElementChild).focus();
    };
    const showBild = () => {
      const box = $('#fo-bild', panel);
      box.innerHTML = bilder.length ? bilder.map((b, i) => `<div class="fo-bild-e"><span><b>Bild ${i + 1}</b> ${esc(b.neu ? b.file.name : b.pfad.split('/').pop())}${b.neu ? ' <span class="muted small">(neu)</span>' : ''}</span>
        <label class="fo-f"><span>Beschreibung (für Screenreader)</span><input data-bild-alt="${i}" value="${esc(b.alt || '')}"></label>
        <span class="btnrow">${i ? `<button type="button" class="btn small" data-bild-hoch="${i}" aria-label="Bild ${i + 1} nach links">◀</button>` : ''}<button type="button" class="btn small" data-bild-weg="${i}">Bild entfernen</button></span></div>`).join('') : '<span class="muted small">Kein Bild.</span>';
      $$('[data-bild-alt]', box).forEach(x => { x.oninput = () => { bilder[+x.dataset.bildAlt].alt = x.value; view(); }; });
      $$('[data-bild-weg]', box).forEach(x => { x.onclick = () => { bilder.splice(+x.dataset.bildWeg, 1); showBild(); view(); }; });
      $$('[data-bild-hoch]', box).forEach(x => { x.onclick = () => { const i = +x.dataset.bildHoch; [bilder[i - 1], bilder[i]] = [bilder[i], bilder[i - 1]]; showBild(); view(); }; });
      const lab = $('#fo-bild-in', panel).closest('label');
      lab.hidden = bilder.length >= L.bilder;
    };
    let timer;
    form.addEventListener('input', e => {
      const x = e.target; if (!x.dataset.p) return;
      setP(d, x.dataset.p, x.type === 'checkbox' ? x.checked : x.value);
      clearTimeout(timer); timer = setTimeout(view, 120);
    });
    form.addEventListener('change', e => { const x = e.target; if (x.dataset.p) { setP(d, x.dataset.p, x.type === 'checkbox' ? x.checked : x.value); view(); } });
    $('#fo-bild-in', panel).onchange = async e => {
      const files = [...e.target.files]; e.target.value = '';
      const platz = L.bilder - bilder.length;
      if (files.length > platz) toast(`Höchstens ${L.bilder} Bilder pro Folie; ${platz ? `nur die ersten ${platz} werden übernommen` : 'erst ein Bild entfernen'}.`, 5000);
      for (const f of files.slice(0, Math.max(0, platz))) {
        if (!/^image\/(png|jpeg)$/.test(f.type)) { toast(`${f.name}: bitte ein PNG- oder JPG-Bild wählen.`); continue; }
        if (f.size > 8 * 1048576) { toast(`${f.name} ist größer als 8 MB.`); continue; }
        const url = URL.createObjectURL(f), im = new Image();
        const ok = await new Promise(res => { im.onload = () => res(true); im.onerror = () => res(false); im.src = url; });
        if (!ok) { toast(`${f.name} lässt sich nicht als Bild lesen.`); continue; }
        bilder.push({ neu: true, file: f, url, w: im.naturalWidth, h: im.naturalHeight, alt: '' });
      }
      showBild(); view();
    };
    $('#fo-close', panel).onclick = async () => {
      if (foChanges(orig, view()).length) { if (!await ask('Änderungen verwerfen?', [], 'Verwerfen', 'Ihre Änderungen an den Folien sind noch nicht gespeichert.')) return; }
      foPanel(panel, proj);
    };
    form.onsubmit = async e => {
      e.preventDefault();
      const w = view();
      const changes = foChanges(orig, w);
      if (!changes.length) { toast('Es gibt nichts zu speichern.'); return; }
      const lang = $$('.fo-warn', prev).filter(x => !x.hidden).length;
      const was = await foWasDialog(changes.map(c => c[1]), lang);
      if (!was) return;
      if (was.length < 5) { toast('Bitte kurz beschreiben, was Sie geändert haben (mindestens 5 Zeichen).', 5000); return; }
      const me = Ablage.auth.user(), who = me ? me.name : (Ablage.LS.get('name', '') || 'Gruppe');
      panel.classList.add('busy');
      try {
        const neue = bilder.filter(b => b.neu);
        if (neue.length) {
          const z = n => String(n).padStart(2, '0'), d0 = new Date(), stamp = `${d0.getFullYear()}-${z(d0.getMonth() + 1)}-${z(d0.getDate())}_${z(d0.getHours())}${z(d0.getMinutes())}`;
          const person = `Person_${t.person}`, dir = `${FO_DIR}/bilder`, meta = {};
          for (let i = 0; i < neue.length; i++) {
            const b = neue[i];
            const fname = `${stamp}_${slug(b.file.name.replace(/\.[^.]+$/, '')) || 'bild'}${neue.length > 1 ? '_' + (i + 1) : ''}.${b.file.type === 'image/png' ? 'png' : 'jpg'}`;
            toast(neue.length > 1 ? `Bild ${i + 1} von ${neue.length} wird hochgeladen …` : 'Bild wird hochgeladen …', 60000);
            await Ablage.github.upload(person, dir, new File([b.file], fname, { type: b.file.type }));
            meta[`${dir}/${fname}`] = { herkunft: `Bild für Folie ${t.k * 2 + 1} der gemeinsamen Präsentation`, von: who, am: d0.toLocaleDateString('de-DE') };
            Object.assign(b, { neu: false, pfad: `${Ablage.config.ablagePfad}/${person}/${dir}/${fname}` });
          }
          await Ablage.github.setMeta(person, meta);
        }
        w.pruefung.bilder = bilderWert();
        await Ablage.repoJson.update(t.pfad, fresh => {
          for (const [path] of changes) setP(fresh, path, JSON.parse(JSON.stringify(getP(w, path) === undefined ? null : getP(w, path))));
          if (changes.some(c => c[0] === 'pruefung.bilder') && fresh.pruefung) delete fresh.pruefung.bild;
          if (changes.some(c => c[0].startsWith('titelfolie.'))) fresh.titelfolie = Object.assign({}, w.titelfolie, { stand: new Date().toISOString(), von: who });
          (fresh.protokoll = fresh.protokoll || []).push({ datum: new Date().toISOString(), von: who, was, felder: changes.map(c => c[1]) });
        }, `Ablage Person_${t.person}: Folien Teil ${t.k}: ${was.slice(0, 80)}`, t.daten);
        toast('Gespeichert und im Änderungsprotokoll eingetragen.', 4000);
        await foLoad(true);
        foPanel(panel, proj);
      } catch (er) { toast('Nicht gespeichert: ' + er.message, 7000); }
      panel.classList.remove('busy');
    };
    showBild(); view();
    if (startNr) { const s = prev.querySelector(`.fo-slide[data-nr="${startNr}"]`); if (s) s.scrollIntoView({ block: 'nearest' }); }
  }
  function foChanges(a, b) {
    return FO_FELDER.filter(([path]) => JSON.stringify(getP(a, path) == null ? '' : getP(a, path)) !== JSON.stringify(getP(b, path) == null ? '' : getP(b, path)));
  }
  // Pflichtfeld vor dem Hochladen: was wurde geändert (geht ins Änderungsprotokoll)
  function foWasDialog(felder, lang) {
    const d = $('#dlg'), me = Ablage.auth.user();
    d.innerHTML = `<form method="dialog" class="dlg"><h2>Was haben Sie geändert?</h2>
      <p>Ihre Angabe steht im Änderungsprotokoll der Präsentation, zusammen mit Ihrem Namen und der Uhrzeit.</p>
      <p class="muted small">Geänderte Felder: ${esc(felder.join(', '))}</p>
      ${lang ? `<p class="warn-note">Achtung: Auf ${lang} Folie${lang > 1 ? 'n' : ''} passt ein Text nicht in sein Feld. Sie können trotzdem speichern und später kürzen.</p>` : ''}
      <label>Beschreibung der Änderung (Pflicht)<textarea name="was" rows="3" required minlength="5" placeholder="Zum Beispiel: Urteil eingetragen und Quelle zum Befund ergänzt."></textarea></label>
      <p class="muted small">Eingetragen als <b>${esc(me ? me.name : Ablage.LS.get('name', '') || 'Gruppe')}</b></p>
      <div class="btnrow"><button type="button" class="btn" data-cancel>Abbrechen</button><button value="ok" class="btn primary">Speichern und hochladen</button></div></form>`;
    return new Promise(res => {
      d.onclose = () => res(d.returnValue === 'ok' ? d.querySelector('[name="was"]').value.trim() : null);
      d.returnValue = ''; d.showModal(); d.querySelector('textarea').focus();
    });
  }
  // Vollbild: alle Folien untereinander, zum Durchklicken und zum Drucken als PDF
  async function foVollbild() {
    main.innerHTML = `<header class="page-head fo-nodruck"><p class="folder"><a href="#/projekt/PL-FOLIEN">PL-FOLIEN Gemeinsame Präsentation</a></p><h1>Präsentation</h1>
      <p class="lead">Alle 12 Folien. „Präsentieren“ zeigt sie im Vollbild, Folie für Folie; ein Klick auf eine Folie startet ab dort. „Drucken“ und als Ziel „Als PDF speichern“ wählen ergibt eine Folie je Seite im Format 16:9.</p>
      <div class="btnrow"><button class="btn primary" id="fo-start2" type="button">▶ Präsentieren</button><button class="btn" id="fo-print" type="button">Drucken / als PDF speichern</button><button class="btn" id="fo-pptx2" type="button">PowerPoint herunterladen</button></div></header>
      <div class="fo-voll" id="fo-voll"><p class="hint">Folien werden geladen …</p></div>`;
    if (!$('#fo-page')) document.head.insertAdjacentHTML('beforeend', '<style id="fo-page">@page { size: 13.333in 7.5in; margin: 0; }</style>');
    try { await Ablage.status.load(); await foLoad(); } catch (e) { $('#fo-voll').innerHTML = `<p class="hint">${esc(e.message)}</p>`; return; }
    if (!location.hash.startsWith('#/folien')) return;
    const draw = () => { const v = $('#fo-voll'); if (v) v.innerHTML = foDeck().map(s => Folien.html(s, { img: p => foBild(p, draw) })).join(''); };
    draw();
    $('#fo-start2').onclick = () => foPraesentieren(1);
    const voll = $('#fo-voll');
    voll.classList.add('fo-voll-start');
    voll.onclick = e => { const s = e.target.closest('.fo-slide'); if (s) foPraesentieren(+s.dataset.nr); };
    $('#fo-print').onclick = () => print();
    $('#fo-pptx2').onclick = e => foPptx(e.currentTarget);
  }

  // ------------------------------------------------------------------ Dialoge
  function ask(title, fields, okLabel, text) {
    const d = $('#dlg');
    d.innerHTML = `<form method="dialog" class="dlg"><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}
      ${fields.map(f => `<label>${esc(f.label)}<input name="${f.name}" value="${esc(f.value || '')}" ${f.type ? `type="${f.type}"` : ''}>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</label>`).join('')}
      <div class="btnrow"><button type="button" class="btn" data-cancel>Abbrechen</button><button value="ok" class="btn primary ${okLabel === 'Löschen' ? 'danger' : ''}">${esc(okLabel)}</button></div></form>`;
    return new Promise(res => {
      d.onclose = () => res(d.returnValue === 'ok' ? Object.fromEntries(fields.map(f => [f.name, d.querySelector(`[name="${f.name}"]`).value])) : null);
      d.returnValue = ''; d.showModal();
      const first = d.querySelector('input'); if (first) first.focus();
    });
  }
  function showText(path, txt) {
    const d = $('#dlg'), cite = citer(txt, path), html = mdLite(txt, null, cite);
    d.innerHTML = `<form method="dialog" class="dlg wide"><h2>${esc(path.split('/').pop())}</h2><p class="muted small">${esc(path)}</p>
      ${html.includes('class="q"') ? '<p class="hint small">Quellenangaben anklicken: Die Quelle erscheint rechts, die Stelle ist markiert.</p>' : ''}
      <div class="ki-split"><div class="md">${html}</div><aside class="ki-src" hidden></aside></div>
      <div class="btnrow"><button class="btn primary" value="ok">Schließen</button></div></form>`;
    d.onclose = null; d.showModal();
  }
  // Ansehen statt nur Herunterladen. Die GitHub-API liefert Dateien als application/octet-stream;
  // ein Browser zeigt so einen Blob nicht an, sondern speichert ihn. Deshalb den Typ nach der Endung neu setzen.
  const VIEW_TYPES = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
  const viewExt = path => (path.match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';
  const canView = path => /^(pdf|png|jpe?g|gif|webp|md|txt|csv)$/.test(viewExt(path));
  const viewBtn = (attr, val) => `<button type="button" class="btn small" ${attr}="${esc(val)}">Ansehen</button>`;
  async function viewFile(path, load) {
    const ext = viewExt(path), name = path.split('/').pop();
    toast(`Lade ${name} …`, 30000);
    let blob;
    try { blob = await load(); } catch (e) { toast(e.message, 6000); return; }
    $('#toast').classList.remove('on');
    if (/^(md|txt|csv)$/.test(ext)) return showText(path, await blob.text());
    const type = VIEW_TYPES[ext];
    if (!type) return download(blob, name);
    const url = URL.createObjectURL(new Blob([blob], { type }));
    const d = $('#dlg');
    d.innerHTML = `<form method="dialog" class="dlg wide viewer"><h2>${esc(name)}</h2><p class="muted small">${esc(path)} · ${fmtSize(blob.size)}</p>
      ${ext === 'pdf' ? `<iframe class="pdf" src="${url}#view=FitH" title="${esc(name)}"></iframe>
        <p class="hint small">Keine Anzeige? Manche Browser, vor allem auf dem Handy, zeigen PDFs nicht eingebettet an. Dann „Im neuen Tab öffnen“ wählen.</p>`
        : `<div class="viewer-img"><img src="${url}" alt="${esc(name)}"></div>`}
      <div class="btnrow"><a class="btn" href="${url}" target="_blank" rel="noopener">Im neuen Tab öffnen</a><button type="button" class="btn" data-viewer-dl>Herunterladen</button><button class="btn primary" value="ok">Schließen</button></div></form>`;
    d.querySelector('[data-viewer-dl]').onclick = () => download(blob, name);
    // Die Adresse erst nach dem Schließen freigeben, aber verzögert, damit ein geöffneter Tab sie noch laden kann
    d.onclose = () => setTimeout(() => URL.revokeObjectURL(url), 60000);
    d.returnValue = ''; d.showModal();
  }
  // ------------------------------------------------------------------ Notizen
  // Markdown-Dateien in ablage/Person_N/Notizen/. Damit gelten die Rechte des Login-Dienstes:
  // jede Person schreibt nur ihre eigenen Notizen, lesen dürfen alle.
  let NOTES = null;
  const notes = () => NOTES || (NOTES = loadNotes().catch(e => { NOTES = null; throw e; }));
  async function loadNotes() {
    const list = (await Ablage.github.listAll()).filter(e => /^Notizen\/[^/]+\.md$/.test(e.path));
    return Promise.all(list.map(async e => {
      const full = `${Ablage.config.ablagePfad}/${e.person}/${e.path}`;
      // Erst die veröffentlichte Seite (kein API-Aufruf), bei ganz neuen Notizen direkt aus dem Repository
      const r = await fetch(full.split('/').map(encodeURIComponent).join('/'), { cache: 'no-cache' }).catch(() => null);
      const text = r && r.ok ? await r.text() : await (await Ablage.readRepo(full)).text();
      return { person: e.person, name: e.path.slice(8), title: e.path.slice(8, -3), text };
    }));
  }
  const noteHref = n => `#/notizen/${n.person}/${encodeURIComponent(n.name)}`;
  const noteItem = n => `<li><a href="${noteHref(n)}">${personDot(+n.person.slice(7))}${esc(n.title)}</a></li>`;
  const reEsc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const linksTo = (n, title) => new RegExp('\\[\\[\\s*' + reEsc(title) + '\\s*(\\||\\]\\])', 'i').test(n.text);
  const wikiLinks = all => (t, lab) => {
    if (PROJ[t]) return `<a class="wl" href="#/projekt/${esc(t)}">${esc(lab)}</a>`;
    const n = all.find(x => x.title.toLowerCase() === t.toLowerCase());
    return n ? `<a class="wl" href="${noteHref(n)}">${esc(lab)}</a>`
      : `<a class="wl wl-missing" href="#/notizen/neu/${encodeURIComponent(t)}" title="Diese Notiz gibt es noch nicht. Klicken zum Anlegen.">${esc(lab)}</a>`;
  };

  async function notizen(a, b) {
    main.innerHTML = `<header class="page-head"><h1>Notizen</h1>
      <p class="lead">Gemeinsamer Notizraum der Gruppe. Verknüpfen Sie mit <code>[[Titel einer Notiz]]</code> oder <code>[[A161]]</code>; unter jeder Notiz steht, welche Notizen auf sie verweisen.</p></header>
      <div class="notes" id="nz"><p class="hint">Notizen werden geladen …</p></div>`;
    let all;
    try { all = await notes(); } catch (e) { $('#nz').innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
    if (!location.hash.startsWith('#/notizen')) return;
    const me = Ablage.auth.user(), admin = me && me.role === 'admin';
    const canNew = Ablage.github.canWrite() && me && (me.person || admin);
    all.sort((x, y) => x.title.localeCompare(y.title, 'de'));
    const cur = a === 'neu' ? null : all.find(n => n.person === a && n.name === decodeURIComponent(b || '')) || (!a && all[0]);
    $('#nz').innerHTML = `<aside class="notes-list">
        <input type="search" id="nz-q" placeholder="Notizen filtern" aria-label="Notizen filtern">
        ${canNew ? '<a class="btn primary" href="#/notizen/neu">Neue Notiz</a>' : '<p class="hint small">Zum Schreiben bitte anmelden.</p>'}
        <ul id="nz-ul">${all.map(n => `<li data-t="${esc((n.title + ' ' + n.text).toLowerCase())}"><a href="${noteHref(n)}" ${n === cur ? 'aria-current="page"' : ''}>${personDot(+n.person.slice(7))}${esc(n.title)}</a></li>`).join('') || '<li class="hint">Noch keine Notizen.</li>'}</ul>
      </aside><article class="note" id="nz-view"></article>`;
    $('#nz-q').oninput = e => { const q = e.target.value.toLowerCase(); $$('#nz-ul li[data-t]').forEach(li => { li.hidden = !li.dataset.t.includes(q); }); };
    if (a === 'neu') return canNew ? noteEditor(all, null, decodeURIComponent(b || '')) : ($('#nz-view').innerHTML = '<p>Zum Anlegen einer Notiz bitte anmelden.</p>');
    if (!cur) { $('#nz-view').innerHTML = `<p class="hint">${a ? 'Diese Notiz gibt es nicht (mehr).' : 'Legen Sie die erste Notiz an.'}</p>`; return; }
    const back = all.filter(n => n !== cur && linksTo(n, cur.title));
    $('#nz-view').innerHTML = `<div class="row-between"><h2>${esc(cur.title)}</h2>
        <span>${personLink(+cur.person.slice(7))}${Ablage.github.canWritePerson(cur.person) ? '<button class="btn" id="nz-edit">Bearbeiten</button>' : ''}</span></div>
      <div class="prose">${mdLite(cur.text, wikiLinks(all))}</div>
      <h3>Verlinkt von</h3>${back.length ? `<ul class="backlinks">${back.map(noteItem).join('')}</ul>` : '<p class="hint">Noch keine Notiz verweist hierher.</p>'}`;
    const ed = $('#nz-edit'); if (ed) ed.onclick = () => noteEditor(all, cur, cur.title);
  }

  function noteEditor(all, n, title) {
    const me = Ablage.auth.user(), admin = me.role === 'admin';
    const view = $('#nz-view');
    view.innerHTML = `<form class="fb-form" id="nz-form">
      <label for="nz-t">Titel</label><input id="nz-t" value="${esc(title)}" required maxlength="80">
      ${admin ? `<label for="nz-p">Person</label><select id="nz-p">${S.personen.map(x => `<option value="Person_${x.nr}" ${(n ? n.person : 'Person_1') === 'Person_' + x.nr ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}
      <label for="nz-x">Text (Markdown; Verknüpfungen mit [[Titel]] oder [[A161]])</label>
      <textarea id="nz-x" rows="18">${esc(n ? n.text : '')}</textarea>
      <div class="btnrow"><button class="btn primary">Speichern</button><button type="button" class="btn" id="nz-cancel">Abbrechen</button>
        ${n ? '<button type="button" class="btn danger" id="nz-del">Löschen</button>' : ''}</div></form>`;
    $('#nz-t').focus();
    const go = x => { const h = x ? noteHref(x) : '#/notizen'; if (location.hash === h) route(); else location.hash = h; };
    $('#nz-cancel').onclick = () => go(n);
    $('#nz-form').onsubmit = async e => {
      e.preventDefault();
      const t = $('#nz-t').value.replace(/[\\/:*?"<>|#^[\]]/g, '').trim().replace(/^\.+/, '');
      if (!t) return toast('Bitte einen Titel angeben.');
      const person = admin ? $('#nz-p').value : 'Person_' + me.person, name = t + '.md';
      if (all.some(x => x !== n && x.person === person && x.title.toLowerCase() === t.toLowerCase())) return toast('Eine Notiz mit diesem Titel gibt es schon.');
      view.classList.add('busy');
      try {
        await Ablage.github.upload(person, 'Notizen', new File([$('#nz-x').value], name));
        if (n && (n.name !== name || n.person !== person)) await Ablage.github.remove(n.person, 'Notizen/' + n.name);
        const x = { person, name, title: t, text: $('#nz-x').value };
        if (n) all.splice(all.indexOf(n), 1);
        all.push(x); toast('Notiz gespeichert.'); go(x);
      } catch (err) { toast(err.message, 6000); } finally { view.classList.remove('busy'); }
    };
    const del = $('#nz-del');
    if (del) del.onclick = async () => {
      if (!confirm(`Notiz „${n.title}“ löschen?`)) return;
      view.classList.add('busy');
      try { await Ablage.github.remove(n.person, 'Notizen/' + n.name); all.splice(all.indexOf(n), 1); toast('Notiz gelöscht.'); go(null); }
      catch (err) { toast(err.message, 6000); } finally { view.classList.remove('busy'); }
    };
  }

  // Sehr kleiner Markdown-Darsteller für die Ergebnisse des Agenten
  function mdLite(md, wl, cite) {
    // [[Ziel]] oder [[Ziel|Text]] und Quellenangaben [Quelle, Stelle]: vor dem Maskieren herausnehmen, danach als Link einsetzen
    const inline = t => {
      const w = [], keep = h => '\u0000' + (w.push(h) - 1) + '\u0000';
      if (wl) t = t.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, a, b) => keep(wl(a.trim(), (b || a).trim())));
      if (cite) t = t.replace(/\[([^[\]\u0000]{2,300})\](?!\()/g, (m, a) => { const h = cite(a); return h ? keep(h) : m; }); return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\u0000(\d+)\u0000/g, (m, i) => w[i]); };
    const lines = md.replace(/\r/g, '').split('\n'); let out = '', i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length; out += `<h${n + 1}>${inline(l.replace(/^#+ /, ''))}</h${n + 1}>`; i++; }
      else if (/^\s*\|/.test(l)) { const rows = []; while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]); out += '<div class="scroll"><table class="grid">' + rows.filter(r => !/^\s*\|[\s:|-]+\|\s*$/.test(r)).map((r, k) => '<tr>' + r.trim().replace(/^\||\|$/g, '').split('|').map(c => k === 0 ? `<th>${inline(c.trim())}</th>` : `<td>${inline(c.trim())}</td>`).join('') + '</tr>').join('') + '</table></div>'; }
      else if (/^\s*[-*] /.test(l)) { out += '<ul>'; while (i < lines.length && /^\s*[-*] /.test(lines[i])) out += `<li>${inline(lines[i++].replace(/^\s*[-*] /, ''))}</li>`; out += '</ul>'; }
      else if (/^\s*\d+\. /.test(l)) { out += '<ol>'; while (i < lines.length && /^\s*\d+\. /.test(lines[i])) out += `<li>${inline(lines[i++].replace(/^\s*\d+\. /, ''))}</li>`; out += '</ol>'; }
      else if (!l.trim()) i++;
      else { const para = []; while (i < lines.length && lines[i].trim() && !/^(#|\s*[-*] |\s*\||\s*\d+\. )/.test(lines[i])) para.push(lines[i++]); out += `<p>${inline(para.join(' '))}</p>`; }
    }
    return out;
  }
  function settings(reason) {
    const d = $('#dlg'), mode = Ablage.LS.get('mode', 'github'), C = Ablage.config;
    d.innerHTML = `<form method="dialog" class="dlg"><h2>Ablage-Einstellungen</h2>${typeof reason === 'string' ? `<p class="reason">${esc(reason)}</p>` : ''}
      <fieldset><legend>Wo die Datenablage gespeichert wird</legend>
        <label class="radio"><input type="radio" name="mode" value="github" ${mode === 'github' ? 'checked' : ''}> <span><b>GitHub-Repository ${esc(C.owner)}/${esc(C.repo)}</b><small>Gemeinsam für die ganze Gruppe. Jede Änderung ist ein Commit mit Datum, nachvollziehbar in der Historie.</small></span></label>
        <label class="radio"><input type="radio" name="mode" value="local" ${mode === 'local' ? 'checked' : ''}> <span><b>Nur dieser Browser</b><small>Ohne Anmeldung, aber nur auf diesem Gerät sichtbar.</small></span></label>
      </fieldset>
      <label>Adresse des Login-Dienstes<input name="worker" value="${esc(Ablage.LS.get('workerUrl', '') || '')}" placeholder="${esc(C.workerUrl || 'https://luftpfad-login.<name>.workers.dev')}" autocomplete="off">
        <small>${C.workerUrl ? 'Leer lassen, um die Adresse aus der Seite zu verwenden.' : 'Nach dem Einrichten des Cloudflare Workers hier eintragen (siehe worker/EINRICHTEN.md).'} Mit Login-Dienst braucht niemand ein GitHub-Token.</small></label>
      <div class="btnrow" style="margin-top:0"><button type="button" class="btn" id="w-check">Login-Dienst prüfen</button></div>
      <ul class="tok-result" id="w-result" aria-live="polite"></ul>
      <details ${Ablage.auth.enabled() ? '' : 'open'}><summary>Ohne Login-Dienst: eigenes GitHub-Token</summary>
      <label>GitHub-Token zum Hochladen<input name="token" type="password" value="${esc(Ablage.token())}" autocomplete="off" placeholder="github_pat_…">
        <small>Auf GitHub unter Settings › Developer settings › Fine-grained tokens anlegen, nur für dieses Repository, Berechtigung „Contents: Read and write“. Das Token bleibt nur in diesem Browser gespeichert.</small></label>
      <div class="btnrow" style="margin-top:0"><button type="button" class="btn" id="tok-check">Token prüfen</button></div>
      <ul class="tok-result" id="tok-result" aria-live="polite"></ul></details>
      <div class="btnrow"><button type="button" class="btn" data-cancel>Abbrechen</button><button value="ok" class="btn primary">Speichern</button></div></form>`;
    d.onclose = () => {
      if (d.returnValue !== 'ok') return;
      Ablage.setMode(d.querySelector('[name=mode]:checked').value);
      Ablage.setToken(d.querySelector('[name=token]').value.trim());
      const w = d.querySelector('[name=worker]').value.trim().replace(/\/+$/, '');
      if (w !== (Ablage.LS.get('workerUrl', '') || '')) { Ablage.LS.set('workerUrl', w); Ablage.LS.set('session', null); renderAccount(); }
      toast('Einstellungen gespeichert.');
      Ablage.status.data = null;
      route();
      Ablage.status.load(true).then(() => { if (syncAssign()) route(); paintStatus(); const sp = $('#st-panel'); if (sp) { statusPanel(sp, PROJ[sp.dataset.id]); projFiles(PROJ[sp.dataset.id]); } foStatusAbgleich(); });
    };
    $('#w-check', d).onclick = async () => {
      const out = $('#w-result', d), w = d.querySelector('[name=worker]').value.trim().replace(/\/+$/, '') || Ablage.config.workerUrl;
      if (!w) { out.innerHTML = '<li class="bad">✗ Bitte zuerst die Adresse eintragen.</li>'; return; }
      out.innerHTML = '<li>Prüfe …</li>';
      try {
        const r = await (await fetch(w + '/')).json();
        out.innerHTML = r.ok ? `<li class="good">✓ Login-Dienst erreichbar, Repository ${esc(r.repo || '?')}</li>` : '<li class="bad">✗ Unerwartete Antwort.</li>';
      } catch (e) { out.innerHTML = `<li class="bad">✗ Nicht erreichbar (${esc(e.message)}). Adresse und ALLOWED_ORIGINS im Worker prüfen.</li>`; }
    };
    $('#tok-check', d).onclick = async () => {
      const t = d.querySelector('[name=token]').value.trim(), out = $('#tok-result', d);
      if (!t) { out.innerHTML = '<li class="bad">Bitte zuerst ein Token eintragen.</li>'; return; }
      out.innerHTML = '<li>Prüfe …</li>';
      const steps = await Ablage.checkToken(t);
      out.innerHTML = steps.map(([ok, txt]) => `<li class="${ok ? 'good' : 'bad'}">${ok ? '✓' : '✗'} ${esc(txt)}</li>`).join('');
    };
    d.returnValue = ''; d.showModal();
  }
  $('#open-settings').onclick = settings;

  // Design: System → Hell → Dunkel → System; ohne gespeicherte Wahl gilt die Systemeinstellung
  const themeBtn = $('#theme-btn'), root = document.documentElement;
  const NEXT = { '': 'light', light: 'dark', dark: '' }, NAME = { '': 'wie System', light: 'Hell', dark: 'Dunkel' };
  const showTheme = () => { themeBtn.textContent = 'Design: ' + NAME[root.dataset.theme || '']; };
  themeBtn.onclick = () => {
    const t = NEXT[root.dataset.theme || ''];
    if (t) root.dataset.theme = t; else delete root.dataset.theme;
    try { t ? localStorage.setItem('theme', t) : localStorage.removeItem('theme'); } catch (e) { /* ohne Speicher gilt die Wahl nur bis zum Neuladen */ }
    showTheme();
  };
  showTheme();

  // ------------------------------------------------------------------ Anmeldung
  function renderAccount() {
    const el = $('#account'); if (!el) return;
    const sb = $('#open-settings');
    if (!Ablage.auth.enabled()) { el.innerHTML = ''; if (sb) sb.hidden = false; return; }
    const u = Ablage.auth.user();
    // Mit Login braucht niemand die Ablage-Einstellungen; nur das Admin-Konto sieht sie noch
    if (sb) { sb.hidden = !(u && u.role === 'admin'); sb.textContent = 'Technische Einstellungen'; }
    el.innerHTML = u ? `<span>Angemeldet als <b>${esc(u.name)}</b>${u.role === 'admin' ? ' (Admin)' : u.person ? ` (Person ${u.person})` : ''}</span>
        <span class="acc-links">${u.role === 'admin' ? '<a href="#/admin">Benutzer verwalten</a>' : '<button class="link" id="acc-pw">Passwort ändern</button>'}<button class="link" id="acc-out">Abmelden</button></span>`
      : `<button class="btn small acc-in" data-login>Anmelden</button>`;
    const o = $('#acc-out'); if (o) o.onclick = () => { Ablage.auth.logout(); toast('Abgemeldet.'); };
    const pw = $('#acc-pw'); if (pw) pw.onclick = changePasswordDialog;
  }
  function loginDialog(reason) {
    const d = $('#dlg');
    d.innerHTML = `<form method="dialog" class="dlg" id="login-form"><h2>Anmelden</h2>${typeof reason === 'string' ? `<p class="reason">${esc(reason)}</p>` : ''}
      <label>Benutzername<input name="login" autocomplete="username" required autocapitalize="none"></label>
      <label>Passwort<input name="password" type="password" autocomplete="current-password" required></label>
      <p class="error" id="login-err" hidden></p>
      <div class="btnrow"><button type="button" class="btn" data-cancel>Abbrechen</button><button value="ok" class="btn primary">Anmelden</button></div></form>`;
    const f = $('#login-form', d);
    f.onsubmit = async e => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault();
      const err = $('#login-err', d); err.hidden = true;
      try {
        const u = await Ablage.auth.login(f.login.value.trim(), f.password.value);
        d.close(); toast(`Angemeldet als ${u.name}.`);
      } catch (x) { err.textContent = x.message; err.hidden = false; }
    };
    d.onclose = null; d.returnValue = ''; d.showModal(); f.login.focus();
  }
  async function changePasswordDialog() {
    const r = await ask('Passwort ändern', [{ name: 'old', label: 'Bisheriges Passwort', type: 'password' }, { name: 'neu', label: 'Neues Passwort (mindestens 8 Zeichen)', type: 'password' }], 'Ändern');
    if (!r) return;
    try { await Ablage.auth.changePassword(r.old, r.neu); toast('Passwort geändert. Bitte mit dem neuen Passwort anmelden.', 5000); loginDialog(); }
    catch (e) { toast(e.message, 6000); }
  }
  window.addEventListener('luftpfad-auth', () => {
    renderAccount();
    Ablage.status.data = null;
    route();
    Ablage.status.load(true).then(() => { if (syncAssign()) route(); paintStatus(); const sp = $('#st-panel'); if (sp) { statusPanel(sp, PROJ[sp.dataset.id]); projFiles(PROJ[sp.dataset.id]); } foStatusAbgleich(); });
  });

  // ------------------------------------------------------------------ Benutzerverwaltung (Admin)
  const pwGen = () => { const c = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const a = crypto.getRandomValues(new Uint32Array(12)); return [...a].map(x => c[x % c.length]).join(''); };
  const loginOf = name => slug(name.split(' ')[0]).toLowerCase();
  async function admin() {
    const u = Ablage.auth.user();
    main.innerHTML = `<header class="page-head"><h1>Benutzer verwalten</h1>
      <p class="lead">Jede Person meldet sich mit eigenem Konto an und darf in ihrer eigenen Datenablage und im Projektstatus schreiben. Das Admin-Konto darf alles.</p></header>
      <section class="block" id="adm"></section>`;
    const el = $('#adm');
    if (!Ablage.auth.enabled()) { el.innerHTML = '<p class="hint">Der Login-Dienst ist noch nicht eingerichtet. Anleitung: worker/EINRICHTEN.md im Repository, danach die Adresse in den Ablage-Einstellungen eintragen.</p>'; return; }
    if (!u || u.role !== 'admin') { el.innerHTML = `<p class="hint">Diese Seite ist nur für das Admin-Konto. <button class="link" data-login>Als Admin anmelden</button></p>`; return; }
    let users = [];
    try { users = await Ablage.auth.users(); } catch (e) { el.innerHTML = `<p class="error">${esc(e.message)}</p>`; return; }
    const missing = S.personen.filter(p => !users.some(x => x.person === p.nr));
    el.innerHTML = `
      ${missing.length ? `<div class="suggest"><p>Für ${missing.map(p => esc(p.name)).join(', ')} gibt es noch kein Konto.</p>
        <button class="btn" id="adm-all">${missing.length} Konten mit Startpasswort anlegen</button></div>` : ''}
      <div id="adm-new-pw"></div>
      <h2>Konten <small>${users.length}</small></h2>
      <table class="grid"><thead><tr><th>Benutzername</th><th>Name</th><th>Person</th><th>Rolle</th><th><span class="vh">Aktionen</span></th></tr></thead><tbody>
        <tr><td><b>admin</b></td><td>Admin</td><td>–</td><td>Admin</td><td class="muted small">Passwort im Cloudflare-Dashboard (ADMIN_PASSWORD)</td></tr>
        ${users.map(x => `<tr><td><b>${esc(x.login)}</b></td><td>${esc(x.name)}</td><td>${x.person ? personLink(x.person) : '–'}</td><td>${x.role === 'admin' ? 'Admin' : 'Person'}</td>
          <td class="act"><button class="btn small" data-adm-pw="${esc(x.login)}">Neues Passwort</button><button class="btn small" data-adm-edit="${esc(x.login)}">Bearbeiten</button><button class="btn small danger" data-adm-del="${esc(x.login)}">Löschen</button></td></tr>`).join('')}
      </tbody></table>
      <h2>Konto anlegen</h2>
      <form class="adm-form" id="adm-form">
        <label>Benutzername<input name="login" required pattern="[a-z0-9._\-]{2,32}" placeholder="z. B. elena" autocapitalize="none"></label>
        <label>Name<input name="name" required placeholder="z. B. Elena Voss"></label>
        <label>Person<select name="person"><option value="">keine</option>${S.personen.map(p => `<option value="${p.nr}">${p.nr} – ${esc(p.name)}</option>`).join('')}</select></label>
        <label>Rolle<select name="role"><option value="person">Person</option><option value="admin">Admin</option></select></label>
        <label>Passwort<input name="password" value="${pwGen()}" minlength="8"></label>
        <button class="btn primary">Konto anlegen</button>
      </form>`;
    const showPw = list => { $('#adm-new-pw').innerHTML = `<div class="pwbox"><h3>Zugangsdaten zum Weitergeben</h3><p>Diese Passwörter werden nur jetzt angezeigt. Jede Person kann ihr Passwort danach unter „Passwort ändern“ selbst ändern.</p>
      <table class="grid"><thead><tr><th>Name</th><th>Benutzername</th><th>Passwort</th></tr></thead><tbody>${list.map(x => `<tr><td>${esc(x.name)}</td><td><code>${esc(x.login)}</code></td><td><code>${esc(x.password)}</code></td></tr>`).join('')}</tbody></table>
      <p class="small">Seite: ${esc(location.origin + location.pathname)}</p></div>`; };
    const allBtn = $('#adm-all');
    if (allBtn) allBtn.onclick = async () => {
      const made = [];
      try {
        for (const p of missing) {
          let login = loginOf(p.name); if (users.some(x => x.login === login)) login += p.nr;
          const password = pwGen();
          await Ablage.auth.saveUser({ login, name: p.name, person: p.nr, role: 'person', password });
          made.push({ name: p.name, login, password });
        }
      } catch (e) { toast(e.message, 6000); }
      await admin(); if (made.length) showPw(made);
    };
    $('#adm-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target, data = Object.fromEntries(new FormData(f));
      try { await Ablage.auth.saveUser(data); await admin(); if (data.password) showPw([{ name: data.name, login: data.login.toLowerCase(), password: data.password }]); toast('Konto gespeichert.'); }
      catch (x) { toast(x.message, 6000); }
    };
    el.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.admPw) {
        const x = users.find(y => y.login === b.dataset.admPw), password = pwGen();
        const ok = await ask(`Neues Passwort für ${x.name}`, [{ name: 'password', label: 'Neues Passwort', value: password }], 'Speichern', 'Die bisherige Anmeldung dieser Person wird dabei beendet.');
        if (!ok) return;
        try { await Ablage.auth.saveUser({ ...x, password: ok.password }); await admin(); showPw([{ name: x.name, login: x.login, password: ok.password }]); } catch (er) { toast(er.message, 6000); }
      }
      if (b.dataset.admEdit) {
        const x = users.find(y => y.login === b.dataset.admEdit), f = $('#adm-form');
        f.login.value = x.login; f.name.value = x.name; f.person.value = x.person || ''; f.role.value = x.role; f.password.value = '';
        f.password.placeholder = 'leer lassen = Passwort bleibt'; f.querySelector('button').textContent = 'Änderungen speichern'; f.scrollIntoView({ behavior: 'smooth' }); f.name.focus();
      }
      if (b.dataset.admDel) {
        const ok = await ask(`Konto „${b.dataset.admDel}“ löschen?`, [], 'Löschen', 'Die Person kann sich danach nicht mehr anmelden. Ihre Dateien bleiben in der Ablage.');
        if (ok) { try { await Ablage.auth.deleteUser(b.dataset.admDel); await admin(); toast('Konto gelöscht.'); } catch (er) { toast(er.message, 6000); } }
      }
    };
  }
  renderAccount();

  boot();
})();
