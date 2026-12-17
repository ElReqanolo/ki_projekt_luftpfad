/* Gemeinsame Präsentation zur Prüfungsleistung (Projekt PL-FOLIEN).
 * Ein Folienmodell für beides: die Vorschau auf der Webseite (HTML) und die PowerPoint-Datei (.pptx).
 * Design „Kino“ wie die Webseite: dunkel, Creme und Orange, große Überschriften in Versalien, Marken in eckigen
 * Klammern. Schriften, die es auf jedem Windows- und Mac-Rechner gibt: Arial Black (Überschriften), Arial (Text),
 * Consolas (Marken). Folienmaster und Layouts unter assets/praesentation/vorlage/ (Farben und Schriften im Design).
 * Ohne Abhängigkeiten; läuft im Browser (window.Folien) und unter Node (module.exports, für tools/folien.js).
 */
(function (root) {
  'use strict';
  const W = 13.333, H = 7.5, EMU = 914400;
  const C = {
    grund: '0A0A09', flaeche: '151412', flaeche2: '1D1B18', linie: '2F2C26', text: 'ECE4D0', grau: '948E80',
    akzent: 'FF5A1F', oliv: 'A4A57A', creme: 'ECE4D0', tinte: '0A0A09', tinteGrau: '5C574D', glut: '2A1A12', kreis: '2A2723'
  };
  // Schriften: h = Überschrift, m = Marke (Schreibmaschine); ohne Angabe gilt die Textschrift des Designs (Arial)
  const FONT = { h: 'Arial Black', m: 'Consolas' };
  const CSSFONT = { h: "'Arial Black','Archivo Black',Archivo,sans-serif", m: "Consolas,'IBM Plex Mono',ui-monospace,monospace" };
  const URTEILE = {
    stimmt: { label: 'Stimmt', farbe: C.oliv },
    widerspricht: { label: 'Widerspricht der Unterlage', farbe: C.akzent },
    nicht_belegt: { label: 'Nicht belegt', farbe: C.grau }
  };
  const TEILE = {
    1: 'Ausgangssatz Ingenieur', 2: 'Verfahren nach § 4', 3: 'Näherung mit dem Index',
    4: 'Laufzeit und Kündigung', 5: 'Empfehlung'
  };
  const RAHMEN = {
    titel: 'Stundensatz Ingenieur zum 1. Januar 2027',
    untertitel: 'Prüfungsleistung · Wartungsvertrag VTR-1005 mit Kantbogen',
    datum: '18.12.2026',
    firma: 'LUFTPFAD ANLAGENTECHNIK',
    dateiname: 'PL_02_Luftpfad'
  };
  // Höchstlängen (Zeichen). Richtwerte für die Eingabe; maßgeblich ist, ob der Text in der Vorschau in sein Feld passt.
  const LIMIT = {
    titel: 38, untertitel: 100, tTitel: 60, tUntertitel: 70, tDatum: 40, wert: 11, wertText: 100, wertQuelle: 80, kWert: 10, kText: 60,
    schritt: 40, rechnung: 46, quelle: 52, zeilen: 7, kacheln: 2, befund: 300, befundQuelle: 110,
    kiAntwort: 260, stelle: 120, urteilText: 230, zusatz: 3, bilder: 3, zTitel: 30, zText: 230,
    werkzeug: 70, wofuer: 150, wieGeprueft: 230, notiz: 1500
  };

  // ------------------------------------------------------------------ Bausteine
  const R = (t, o) => Object.assign({ t: String(t == null ? '' : t) }, o || {});
  const P = (runs, o) => Object.assign({ runs: Array.isArray(runs) ? runs : [runs] }, o || {});
  const lines = s => String(s == null ? '' : s).split(/\r?\n/);
  const shape = (geom, x, y, w, h, o) => Object.assign({ k: 'shape', geom, x, y, w, h }, o || {});
  const text = (x, y, w, h, paras, o) => Object.assign({ k: 'text', x, y, w, h, paras, anchor: 't', ins: [0, 0, 0, 0] }, o || {});
  const img = (x, y, w, h, src, alt) => ({ k: 'img', x, y, w, h, src, alt: alt || '' });
  const card = (x, y, w, h, o) => shape('roundRect', x, y, w, h, Object.assign({ adj: 1800, fill: C.flaeche, line: C.linie }, o || {}));
  // Marke in eckigen Klammern wie auf der Webseite: [ RECHENWEG ]
  const marke = (t, o) => R('[ ' + t + ' ]', Object.assign({ sz: 9, font: 'm', c: C.akzent, spc: 100, cap: true }, o || {}));
  const leer = s => !String(s == null ? '' : s).trim();
  // Direkt auf der Folie bearbeiten: ed ist true für den Teil, der gerade bearbeitet wird.
  // f() hängt an einen Textlauf den Pfad seines Feldes; die HTML-Vorschau macht ihn dann editierbar.
  const fld = (ed, path, ph, ml) => (ed ? { f: path, ph: ph || '', ml: !!ml } : {});
  // Mehrzeiliges Feld: in der Folie je Zeile ein Absatz, beim Bearbeiten ein Lauf mit Zeilenumbrüchen
  const mehr = (ed, path, ph, v, ro, po) => (ed ? [P(R(v, Object.assign({}, ro, fld(ed, path, ph, true))), po)] : lines(v).map(l => P(R(l, ro), po)));

  // Bild in einen Rahmen einpassen (Seitenverhältnis bleibt)
  // Bilder der Prüffolie: Liste pruefung.bilder; ältere Dateien haben nur ein einzelnes pruefung.bild
  function bilder(p) {
    p = p || {};
    return (Array.isArray(p.bilder) ? p.bilder : p.bild ? [p.bild] : []).filter(b => b && b.pfad).slice(0, LIMIT.bilder);
  }

  function fit(x, y, w, h, iw, ih) {
    if (!iw || !ih) return { x, y, w, h };
    const s = Math.min(w / iw, h / ih), nw = iw * s, nh = ih * s;
    return { x: x + (w - nw) / 2, y: y + (h - nh) / 2, w: nw, h: nh };
  }

  // Kopf einer Inhaltsfolie: Folienmarke, Namensschild der Person (Pflicht laut Prüfungsblatt), Titel in Versalien, Untertitel.
  // Die Folienmarke [ 02 ] füllt deck() aus, sobald die Nummer feststeht.
  function kopf(titel, untertitel, wer, ed, pre) {
    const els = [
      text(0.6, 0.42, 0.75, 0.3, [P(marke('##'))], { anchor: 'ctr', name: 'Folienmarke' }),
      text(0.6, 0.78, 11.2, 0.62, [P(R(titel, Object.assign({ sz: 26, font: 'h', cap: true, c: C.text, spc: -50 }, fld(ed, pre + '.titel', 'Titel'))))], { ph: 'title', anchor: 'ctr', name: 'Titel' }),
      text(0.6, 1.36, 12.13, 0.36, [P(R(untertitel, Object.assign({ sz: 13, c: C.grau }, fld(ed, pre + '.untertitel', 'Untertitel'))))], { ph: 'body', anchor: 'ctr', name: 'Untertitel' })
    ];
    if (wer) {
      const t = wer.name + ' · Teil ' + wer.teil, w = Math.max(1.8, t.length * 0.09 + 0.4);
      els.push(shape('roundRect', 1.4, 0.42, w, 0.3, { adj: 50000, line: C.akzent, name: 'Namensschild' }));
      els.push(text(1.4, 0.42, w, 0.3, [P(R(t, { sz: 9.5, font: 'm', cap: true, spc: 60, c: C.text }), { algn: 'ctr' })], { anchor: 'ctr', name: 'Name' }));
    } else {
      els.push(text(1.4, 0.42, 4, 0.3, [P(R('Alle fünf', { sz: 9.5, font: 'm', cap: true, spc: 60, c: C.grau }))], { anchor: 'ctr', name: 'Name' }));
    }
    return els;
  }
  // Was das Folienlayout in PowerPoint selbst zeichnet; in der HTML-Vorschau nachgebaut
  function rahmenHtml(nr) {
    return [
      img(12.2, 0.5, 0.55, 0.55, 'logo-kino', 'Luftpfad'),
      text(0.6, 7.02, 8.0, 0.3, [P(R('Luftpfad Anlagentechnik GmbH  ·  Prüfungsleistung Stundensatz Ingenieur  ·  ' + RAHMEN.datum, { sz: 9, font: 'm', cap: true, spc: 100, c: C.grau }))], { anchor: 'ctr' }),
    ].map(e => Object.assign(e, { nurHtml: true })).concat([
      text(12.3, 7.02, 0.45, 0.3, [P(R(String(nr), { sz: 10, c: C.grau }), { algn: 'r' })], { anchor: 'ctr', ph: 'sldNum', name: 'Foliennummer' })
    ]);
  }

  // ------------------------------------------------------------------ Folien
  // Titelfolie: Titel, Untertitel und Datumszeile stehen in titelfolie einer der fünf Teil-Dateien
  // (jede Person darf sie ändern und schreibt in ihre eigene Datei); es gilt die zuletzt gespeicherte Fassung
  // (titelfolie.stand), sonst die Vorgabe aus RAHMEN. Die Namen kommen automatisch aus den Teilen.
  function titelDaten(teile) {
    const t = (teile || []).map(x => x && x.titelfolie).filter(x => x && typeof x === 'object')
      .sort((a, b) => String(b.stand || '').localeCompare(String(a.stand || '')))[0] || {};
    const v = (k, def) => (t[k] == null ? def : String(t[k]));
    return { titel: v('titel', RAHMEN.titel), untertitel: v('untertitel', RAHMEN.untertitel), datum: v('datum', RAHMEN.datum + ' · Vortrag'), notiz: v('notiz', ''), stand: t.stand || '' };
  }
  function titelFolie(d) {
    const t = d.titel, ed = !!d.ed;
    const els = [
      img(0, 0, W, H, 'licht', ''),
      img(8.05, 1.0, 4.64, 5.26, 'objekt', 'Luftpfad Bildmarke räumlich'),
      img(0.75, 0.62, 0.48, 0.48, 'logo-kino', 'Luftpfad Bildmarke'),
      text(1.35, 0.62, 6, 0.48, [P(R(RAHMEN.firma, { sz: 10, font: 'm', c: C.text, spc: 300 }))], { anchor: 'ctr', name: 'Firma' }),
      text(0.73, 1.45, 7.5, 0.3, [P(marke('Prüfungsleistung'))], { anchor: 'ctr', name: 'Marke' }),
      text(0.73, 1.8, 7.5, 1.75, [P(R(t.titel, Object.assign({ sz: 32, font: 'h', cap: true, spc: -80, c: C.text }, fld(ed, 'titelfolie.titel', 'Titel'))), { ln: 88 })], { ph: 'title', anchor: 'b', name: 'Titel' }),
      text(0.73, 3.62, 7.4, 0.62, [P(R(t.untertitel, Object.assign({ sz: 16, c: C.oliv }, fld(ed, 'titelfolie.untertitel', 'Untertitel'))))], { ph: 'body', name: 'Untertitel' }),
      shape('rect', 0.73, 4.42, 6.9, 0.014, { fill: C.linie, name: 'Linie' }),
      text(0.73, 4.55, 7.2, 1.85, d.wer.map(w => P([R(w.name, { sz: 13, b: true, c: C.text }), R('   Teil ' + w.teil + ' · ' + TEILE[w.teil], { sz: 9.5, font: 'm', cap: true, spc: 50, c: C.grau })], { after: 5 })), { name: 'Namen' }),
      text(0.73, 6.6, 5, 0.32, [P(R(t.datum, Object.assign({ sz: 10, font: 'm', cap: true, spc: 100, c: C.akzent }, fld(ed, 'titelfolie.datum', 'Datum'))))], { anchor: 'ctr', name: 'Datum' })
    ];
    return { layout: 'titel', els, titel: t.titel };
  }

  // Tabelle im Kino-Stil: Kopfzeile mit Marken, Zeilen abwechselnd Grund und Fläche, hervorgehobene Zeile glühend
  const kopfZelle = h => ({ paras: [P(R(h, { sz: 9, font: 'm', cap: true, spc: 80, c: C.akzent }))], fill: C.flaeche2 });

  function ergebnisFolie(t, wer, ed) {
    const e = t.ergebnis || {};
    const F = (path, ph, o) => Object.assign({}, o, fld(ed, path, ph));
    const els = kopf(e.titel, e.untertitel, wer, ed, 'ergebnis');
    // Ergebniskarte in Creme wie das Titelblatt auf der Webseite
    els.push(shape('roundRect', 0.6, 1.85, 3.95, 2.35, { adj: 1800, fill: C.creme, name: 'Ergebnis' }));
    els.push(text(0.85, 1.98, 3.45, 2.12, [
      P(marke('Ergebnis', { c: C.akzent }), { after: 3 }),
      P(R(e.wert, F('ergebnis.wert', 'Zahl', { sz: 32, font: 'h', spc: -60, c: C.tinte })), { after: 3 }),
      ...mehr(ed, 'ergebnis.wertText', 'Was die Zahl bedeutet', e.wertText, { sz: 12.5, c: C.tinte }, { after: 6 }),
      P(R(e.wertQuelle, F('ergebnis.wertQuelle', 'Quelle zur Zahl', { sz: 9.5, b: true, c: C.tinteGrau })))
    ], { name: 'Ergebnistext' }));
    // Kacheln
    (e.kacheln || []).slice(0, LIMIT.kacheln).forEach((k, i) => {
      const x = 0.6 + i * 2.025, j = k._i != null ? k._i : i;
      els.push(shape('roundRect', x, 4.35, 1.925, 1.2, { adj: 3000, fill: C.flaeche, line: C.linie, name: 'Kachel ' + (i + 1) }));
      els.push(text(x + 0.17, 4.45, 1.6, 1.05, [P(R(k.wert, F(`ergebnis.kacheln.${j}.wert`, 'Wert', { sz: 18, font: 'h', spc: -40, c: C.text })), { after: 3 }), ...mehr(ed, `ergebnis.kacheln.${j}.text`, 'Text', k.text, { sz: 10, c: C.grau })], { name: 'Kacheltext ' + (i + 1) }));
    });
    // Rechenweg
    els.push(text(4.85, 1.82, 7.88, 0.24, [P(marke('Rechenweg'))], { anchor: 'ctr', name: 'Rechenweg Kopf' }));
    const rows = [{ h: 0.34, cells: ['Schritt', 'Rechnung', 'Quelle'].map(kopfZelle) }].concat((e.rechenweg || []).slice(0, LIMIT.zeilen).map((r, i) => {
      const f = !!r.fett, fill = f ? C.glut : i % 2 ? C.flaeche : C.grund, z = 'ergebnis.rechenweg.' + (r._i != null ? r._i : i);
      return {
        h: 0.36, cells: [
          { paras: [P(R(r.schritt, F(z + '.schritt', 'Schritt', { sz: 11, b: f, c: C.text })))], fill },
          { paras: [P(R(r.rechnung, F(z + '.rechnung', 'Rechnung', { sz: 11, b: true, c: f ? C.akzent : C.text })))], fill },
          { paras: [P(R(r.quelle, F(z + '.quelle', 'Quelle', { sz: 9.5, c: C.grau })))], fill }
        ]
      };
    }));
    els.push({ k: 'table', x: 4.85, y: 2.1, w: 7.88, h: 3.45, cols: [2.3, 3.15, 2.43], rows, name: 'Rechenweg' });
    // Befund
    els.push(shape('rect', 0.6, 5.72, 12.13, 1.18, { fill: C.flaeche, line: C.linie, name: 'Befund' }));
    els.push(shape('rect', 0.6, 5.72, 0.06, 1.18, { fill: C.akzent, name: 'Befund Kante' }));
    els.push(text(0.9, 5.8, 11.6, 1.04, [
      P([R('Befund  ', { sz: 12, font: 'h', cap: true, c: C.akzent }), R(e.befund, F('ergebnis.befund', 'Befund in einem Satz', { sz: 12.5, c: C.text }))], { after: 3 }),
      P(R(e.befundQuelle, F('ergebnis.befundQuelle', 'Quelle zum Befund', { sz: 9.5, b: true, c: C.oliv })))
    ], { anchor: 'ctr', name: 'Befundtext' }));
    return { layout: 'inhalt', els, titel: e.titel };
  }

  function pruefungFolie(t, wer, name, ed) {
    const p = t.pruefung || {};
    const F = (path, ph, o) => Object.assign({}, o, fld(ed, path, ph));
    const els = kopf(p.titel, p.untertitel, wer, ed, 'pruefung');
    const u = URTEILE[p.urteil];
    const kartenKopf = t => [P(R(t, { sz: 14, font: 'h', cap: true, spc: -20, c: C.text }))];
    // Antwort der KI
    els.push(card(0.6, 1.85, 5.9, 2.7, { name: 'Antwort der KI' }));
    els.push(shape('ellipse', 0.85, 2.05, 0.55, 0.55, { fill: C.kreis, name: 'Kreis KI' }));
    els.push(img(0.97, 2.17, 0.31, 0.31, 'ki', 'Antwort der KI'));
    els.push(text(1.55, 2.05, 4.7, 0.55, kartenKopf('Antwort der KI'), { anchor: 'ctr' }));
    els.push(text(0.85, 2.78, 5.4, 1.65, mehr(ed, 'pruefung.kiAntwort', 'Antwort der KI, wörtlich', p.kiAntwort, { sz: 14, i: true, c: C.text }, { after: 6 }), { name: 'Antwort' }));
    // Prüfung an der Unterlage
    els.push(card(6.83, 1.85, 5.9, 2.7, { name: 'Geprüft' }));
    els.push(shape('ellipse', 7.08, 2.05, 0.55, 0.55, { fill: u ? u.farbe : C.grau, name: 'Kreis Urteil' }));
    els.push(img(7.2, 2.17, 0.31, 0.31, 'geprueft', 'Geprüft'));
    els.push(text(7.78, 2.05, 4.7, 0.55, kartenKopf('Geprüft an der Unterlage'), { anchor: 'ctr' }));
    els.push(text(7.08, 2.78, 5.4, 1.65, [
      P([R('Stelle  ', { sz: 9.5, font: 'm', cap: true, c: C.grau }), R(p.stelle, F('pruefung.stelle', 'Dokumentnummer, Seite, Abschnitt', { sz: 11.5, b: true, c: C.oliv }))], { after: 6 }),
      P([R('Urteil  ', { sz: 9.5, font: 'm', cap: true, c: C.grau }), u ? R(u.label, Object.assign({ sz: 15, font: 'h', cap: true, c: u.farbe }, ed ? { wahl: 'pruefung.urteil' } : {})) : R(ed ? 'hier wählen' : 'fehlt noch, trägt ' + name + ' ein', Object.assign({ sz: 13, i: true, c: C.akzent }, ed ? { wahl: 'pruefung.urteil' } : {}))], { after: 6 }),
      ...(ed ? mehr(ed, 'pruefung.urteilText', 'Begründung: wie geprüft', p.urteilText, { sz: 12, c: C.text }, { after: 4 }) : lines(p.urteilText).filter(l => l.trim()).map(l => P(R(l, { sz: 12, c: C.text }), { after: 4 })))
    ], { name: 'Urteil' }));
    // Zusatz (z. B. wo gesucht, Entscheidung, Ort im Haus) und optional Bilder
    const z = (p.zusatz || []).filter(x => !leer(x.titel) || !leer(x.text)).slice(0, LIMIT.zusatz);
    const bs = bilder(p), n = bs.length;
    if (z.length || n) {
      els.push(shape('rect', 0.6, 4.75, 12.13, 2.1, { fill: C.flaeche2, name: 'Zusatz' }));
      els.push(shape('rect', 0.6, 4.75, 0.06, 2.1, { fill: C.akzent, name: 'Zusatz Kante' }));
      // Bilder rechts nebeneinander; je mehr Bilder, desto breiter der Bildbereich (ohne Zusatztext die ganze Breite)
      const aw = !n ? 0 : !z.length ? 11.7 : n === 1 ? 3.6 : n === 2 ? 5 : 6.2, ax = 12.55 - aw, gap = 0.12;
      const tw = n ? ax - 0.9 - 0.2 : 11.6;
      if (z.length) els.push(text(0.9, 4.9, tw, 1.8, z.map((x, i) => { const j = 'pruefung.zusatz.' + (x._i != null ? x._i : i); return P(ed ? [R(x.titel, F(j + '.titel', 'Überschrift', { sz: 13, b: true, c: C.akzent })), R('  ', { sz: 13 }), R(x.text, F(j + '.text', 'Text', { sz: 12.5, c: C.text }))] : [R(x.titel ? x.titel + '  ' : '', { sz: 13, b: true, c: C.akzent }), R(x.text, { sz: 12.5, c: C.text })], { after: 8 }); }), { anchor: 'ctr', name: 'Zusatztext' }));
      const cw = n ? (aw - gap * (n - 1)) / n : 0;
      bs.forEach((b, i) => { const f = fit(ax + i * (cw + gap), 4.88, cw, 1.84, b.w, b.h); els.push(img(f.x, f.y, f.w, f.h, 'bild:' + b.pfad, b.alt || 'Bild ' + (i + 1))); });
    }
    return { layout: 'inhalt', els, titel: p.titel };
  }

  function kiFolie(d) {
    const els = kopf('Wie wir KI eingesetzt haben', 'Werkzeug, Zweck und Art der Prüfung je Person, nach der Vorlage im Prüfungsblatt', null);
    const rows = [{ h: 0.4, cells: ['Wer', 'Werkzeug', 'Wofür', 'Wie geprüft'].map(kopfZelle) }].concat(d.teile.map((t, i) => {
      const z = t.kiZeile || {}, fill = i % 2 ? C.flaeche : C.grund, w = d.wer[i], ed = +t.teil === d.edit;
      const cell = (k, ph) => ({ paras: [P(R(z[k], Object.assign({ sz: 10.5, c: C.text }, fld(ed, 'kiZeile.' + k, ph))))], fill });
      return { h: 0.7, cells: [{ paras: [P(R(w.name, { sz: 11, b: true, c: C.text })), P(R('Teil ' + w.teil, { sz: 9, font: 'm', cap: true, c: C.akzent }))], fill }, cell('werkzeug', 'Werkzeug'), cell('wofuer', 'Wofür'), cell('wieGeprueft', 'Wie geprüft')] };
    }));
    els.push({ k: 'table', x: 0.6, y: 1.85, w: 12.13, h: 5.0, cols: [1.95, 2.45, 3.6, 4.13], rows, name: 'KI-Einsatz' });
    return { layout: 'inhalt', els, titel: 'Wie wir KI eingesetzt haben' };
  }

  // Aus den fünf Teil-Dateien die 12 Folien bauen: Titel, je Teil Ergebnis und Prüfung, KI-Tabelle
  // d = { teile: [t1..t5], namen: {teil: 'Name'}, edit: Nummer des Teils, der direkt auf der Folie bearbeitet wird (nur Vorschau) }
  function deck(d) {
    const teile = [1, 2, 3, 4, 5].map(n => d.teile.find(t => t && +t.teil === n) || leererTeil(n));
    const wer = teile.map(t => ({ teil: t.teil, name: (d.namen && d.namen[t.teil]) || 'Person ' + t.teil }));
    const titel = titelDaten(teile);
    const slides = [Object.assign(titelFolie({ wer, titel, ed: d.edit != null }), { typ: 'titel', notiz: titel.notiz })];
    teile.forEach((t, i) => {
      const ed = d.edit != null && +t.teil === +d.edit;
      slides.push(Object.assign(ergebnisFolie(t, wer[i], ed), { typ: 'ergebnis', teil: t.teil, notiz: (t.ergebnis || {}).notiz || '' }));
      slides.push(Object.assign(pruefungFolie(t, wer[i], wer[i].name, ed), { typ: 'pruefung', teil: t.teil, notiz: (t.pruefung || {}).notiz || '' }));
    });
    slides.push(Object.assign(kiFolie({ teile, wer, edit: d.edit == null ? null : +d.edit }), { typ: 'ki', notiz: '' }));
    slides.forEach((s, i) => {
      s.nr = i + 1;
      s.els.forEach(e => { if (e.name === 'Folienmarke') e.paras = [P(marke(String(s.nr).padStart(2, '0')))]; });
      if (s.layout === 'inhalt') s.els = s.els.concat(rahmenHtml(s.nr));
    });
    return slides;
  }

  function leererTeil(n) {
    return {
      version: 1, projekt: 'PL-FOLIEN', teil: n, quelle: 'PL' + n,
      ergebnis: { titel: 'Teil ' + n + ': ' + TEILE[n], untertitel: '', wert: '', wertText: '', wertQuelle: '', kacheln: [], rechenweg: [], befund: '', befundQuelle: '', notiz: '' },
      pruefung: { titel: 'Teil ' + n + ': Antwort der KI geprüft', untertitel: 'Eine Stelle, an der wir die KI mit der Unterlage verglichen haben', kiAntwort: '', stelle: '', urteil: '', urteilText: '', zusatz: [], bilder: [], notiz: '' },
      kiZeile: { werkzeug: '', wofuer: '', wieGeprueft: '' },
      fertig: false, offen: [], verbesserungen: [], protokoll: []
    };
  }

  // Prüft Pflichtangaben laut Prüfungsblatt (S. 3 und 4) und die Richtwerte für die Länge
  function pruefen(t) {
    const out = [], e = t.ergebnis || {}, p = t.pruefung || {}, z = t.kiZeile || {};
    const need = (v, msg) => { if (leer(v)) out.push(msg); };
    need(e.wert, 'Ergebnisfolie: die Zahl fehlt');
    need(e.befund, 'Ergebnisfolie: der Befund in einem Satz fehlt');
    if (!(e.rechenweg || []).length) out.push('Ergebnisfolie: der Rechenweg fehlt');
    (e.rechenweg || []).forEach((r, i) => { if (leer(r.quelle)) out.push(`Rechenweg Zeile ${i + 1}: Quelle fehlt (Dokumentnummer und Seite, oder „Rechnung“)`); });
    need(e.wertQuelle, 'Ergebnisfolie: Quelle zur Zahl fehlt');
    need(e.befundQuelle, 'Ergebnisfolie: Quelle zum Befund fehlt');
    need(p.kiAntwort, 'Prüffolie: die Antwort der KI fehlt');
    need(p.stelle, 'Prüffolie: die Stelle in der Unterlage fehlt');
    if (!URTEILE[p.urteil]) out.push('Prüffolie: das Urteil fehlt (stimmt, widerspricht oder nicht belegt)');
    if (leer(z.werkzeug) || leer(z.wofuer) || leer(z.wieGeprueft)) out.push('Letzte Folie: Werkzeug, Wofür und Wie geprüft vollständig ausfüllen');
    const len = (v, max, wo) => { if (String(v || '').length > max) out.push(`${wo}: ${String(v).length} Zeichen, Richtwert höchstens ${max}`); };
    len(e.titel, LIMIT.titel, 'Titel Ergebnisfolie'); len(e.untertitel, LIMIT.untertitel, 'Untertitel Ergebnisfolie');
    len(e.wert, LIMIT.wert, 'Zahl'); len(e.wertText, LIMIT.wertText, 'Text zur Zahl'); len(e.wertQuelle, LIMIT.wertQuelle, 'Quelle zur Zahl');
    (e.kacheln || []).forEach((k, i) => { len(k.wert, LIMIT.kWert, `Kachel ${i + 1} Wert`); len(k.text, LIMIT.kText, `Kachel ${i + 1} Text`); });
    if ((e.rechenweg || []).length > LIMIT.zeilen) out.push(`Rechenweg: höchstens ${LIMIT.zeilen} Zeilen`);
    (e.rechenweg || []).forEach((r, i) => { len(r.schritt, LIMIT.schritt, `Rechenweg Zeile ${i + 1} Schritt`); len(r.rechnung, LIMIT.rechnung, `Rechenweg Zeile ${i + 1} Rechnung`); len(r.quelle, LIMIT.quelle, `Rechenweg Zeile ${i + 1} Quelle`); });
    len(e.befund, LIMIT.befund, 'Befund'); len(e.befundQuelle, LIMIT.befundQuelle, 'Quelle zum Befund');
    len(p.titel, LIMIT.titel, 'Titel Prüffolie'); len(p.untertitel, LIMIT.untertitel, 'Untertitel Prüffolie');
    len(p.kiAntwort, LIMIT.kiAntwort, 'Antwort der KI'); len(p.stelle, LIMIT.stelle, 'Stelle'); len(p.urteilText, LIMIT.urteilText, 'Begründung des Urteils');
    (p.zusatz || []).forEach((x, i) => { len(x.titel, LIMIT.zTitel, `Zusatz ${i + 1} Überschrift`); len(x.text, LIMIT.zText, `Zusatz ${i + 1} Text`); });
    len(z.werkzeug, LIMIT.werkzeug, 'Werkzeug'); len(z.wofuer, LIMIT.wofuer, 'Wofür'); len(z.wieGeprueft, LIMIT.wieGeprueft, 'Wie geprüft');
    return out;
  }

  // ------------------------------------------------------------------ HTML-Vorschau
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cq = inch => (inch / W * 100).toFixed(4) + 'cqw';
  const pt = p => cq(p / 72);
  const pct = (v, of) => (v / of * 100).toFixed(4) + '%';
  function runHtml(r) {
    const st = `font-size:${pt(r.sz || 14)};color:#${r.c || C.text};${r.font ? `font-family:${CSSFONT[r.font]};` : ''}${r.font === 'h' ? 'font-weight:900;' : r.b ? 'font-weight:700;' : ''}${r.i ? 'font-style:italic;' : ''}${r.cap ? 'text-transform:uppercase;' : ''}${r.spc ? `letter-spacing:${pt(r.spc / 100)};` : ''}`;
    if (r.f) return `<span class="fo-ed${r.ml ? ' fo-ml' : ''}" contenteditable="true" spellcheck="true" role="textbox"${r.ml ? ' aria-multiline="true"' : ''} aria-label="${esc(r.ph)}" data-f="${esc(r.f)}" data-ph="${esc(r.ph)}" style="${st}">${esc(r.t)}</span>`;
    if (r.wahl) return `<span class="fo-wahl" role="button" tabindex="0" data-wahl="${esc(r.wahl)}" title="Urteil wählen" style="${st}">${esc(r.t)} ▾</span>`;
    if (!r.t) return '';
    return `<span style="${st}">${esc(r.t)}</span>`;
  }
  function parasHtml(paras) {
    return paras.map(p => {
      const sz = Math.max(...p.runs.map(r => r.sz || 14));
      const inner = p.runs.map(runHtml).join('');
      return `<p style="text-align:${p.algn === 'ctr' ? 'center' : p.algn === 'r' ? 'right' : 'left'};margin:0 0 ${pt(p.after || 0)};font-size:${pt(sz)}${p.ln ? `;line-height:${(1.2 * p.ln / 100).toFixed(3)}` : ''}">${inner || '&#8203;'}</p>`;
    }).join('');
  }
  function elHtml(e, opt) {
    const box = `left:${pct(e.x, W)};top:${pct(e.y, H)};width:${pct(e.w, W)};height:${pct(e.h, H)}`;
    const data = e.name ? ` data-el="${esc(e.name)}"` : '';
    if (e.k === 'shape') {
      const r = e.geom === 'ellipse' ? '50%' : e.geom === 'roundRect' ? cq((e.adj || 16667) / 100000 * Math.min(e.w, e.h)) : '0';
      return `<div class="fo-sh" style="${box};background:${e.fill ? '#' + e.fill : 'transparent'};border-radius:${r};${e.line ? `box-shadow:inset 0 0 0 ${cq(0.0104)} #${e.line}${e.shadow ? ',' : ';'}` : e.shadow ? 'box-shadow:' : ''}${e.shadow ? `0 ${cq(0.028)} ${cq(0.11)} rgba(0,0,0,.4);` : ''}"></div>`;
    }
    if (e.k === 'img') {
      const src = opt.img(e.src);
      return src ? `<img class="fo-img" style="${box}" src="${esc(src)}" alt="${esc(e.alt)}">` : `<div class="fo-img fo-img-leer" style="${box}">Bild wird geladen</div>`;
    }
    if (e.k === 'text') {
      const [l, t, r, b] = e.ins;
      const just = e.anchor === 'ctr' ? 'center' : e.anchor === 'b' ? 'flex-end' : 'flex-start';
      return `<div class="fo-tx" style="${box};padding:${cq(t)} ${cq(r)} ${cq(b)} ${cq(l)};justify-content:${just}"${data}><div class="fo-fit">${parasHtml(e.paras)}</div></div>`;
    }
    if (e.k === 'table') {
      const cols = e.cols.map(c => `<col style="width:${pct(c, e.w)}">`).join('');
      const rows = e.rows.map(r => `<tr style="height:${pt(r.h * 72)}">${r.cells.map(c => `<td style="background:#${c.fill || C.grund};padding:${cq(0.05)} ${cq(0.09)}">${parasHtml(c.paras)}</td>`).join('')}</tr>`).join('');
      return `<div class="fo-tb" style="${box}"${data}><table><colgroup>${cols}</colgroup>${rows}</table></div>`;
    }
    return '';
  }
  // opt.img(key) liefert die Bildadresse; Symbole und Logo aus assets/praesentation/
  function html(slide, opt) {
    opt = Object.assign({ basis: 'assets/praesentation/', img: null }, opt || {});
    const basis = opt.basis;
    const own = opt.img;
    opt.img = k => (k.startsWith('bild:') ? (own ? own(k.slice(5)) : '') : basis + k + '.png');
    return `<div class="fo-slide ${slide.layout === 'titel' ? 'fo-titel' : ''}" data-nr="${slide.nr}"><div class="fo-in">${slide.els.map(e => elHtml(e, opt)).join('')}</div></div>`;
  }
  // Nach dem Einfügen ins Dokument: Felder, deren Text nicht hineinpasst
  function ueberlauf(slideEl) {
    const out = [];
    slideEl.querySelectorAll('.fo-tx, .fo-tb').forEach(el => {
      const inner = el.classList.contains('fo-tb') ? el.firstElementChild : el.firstElementChild;
      const avail = el.clientHeight - (el.classList.contains('fo-tx') ? parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom) : 0);
      const tooHigh = inner.scrollHeight > avail + 1, tooWide = inner.scrollWidth > el.clientWidth + 1;
      el.classList.toggle('fo-zuviel', tooHigh || tooWide);
      if ((tooHigh || tooWide) && el.dataset.el) out.push(el.dataset.el);
    });
    return out;
  }

  // ------------------------------------------------------------------ PowerPoint (OOXML)
  const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const xe = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const emu = v => Math.round(v * EMU);
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const fillX = c => c ? `<a:solidFill><a:srgbClr val="${c}"/></a:solidFill>` : '<a:noFill/>';
  function rPr(r, tag) {
    const f = r.font && FONT[r.font];
    return `<a:${tag || 'rPr'} lang="de-DE" sz="${Math.round((r.sz || 14) * 100)}"${r.b ? ' b="1"' : ''}${r.i ? ' i="1"' : ''}${r.cap ? ' cap="all"' : ''}${r.spc ? ` spc="${r.spc}"` : ''} dirty="0">${fillX(r.c || C.text)}${f ? `<a:latin typeface="${f}"/><a:cs typeface="${f}"/>` : ''}</a:${tag || 'rPr'}>`;
  }
  function parasX(paras) {
    return paras.map(p => {
      const algn = p.algn === 'ctr' ? ' algn="ctr"' : p.algn === 'r' ? ' algn="r"' : '';
      const runs = p.runs.filter(r => r.t).map(r => `<a:r>${rPr(r)}<a:t>${xe(r.t)}</a:t></a:r>`).join('');
      const last = p.runs[p.runs.length - 1] || {};
      return `<a:p><a:pPr marL="0" indent="0"${algn}>${p.ln ? `<a:lnSpc><a:spcPct val="${p.ln * 1000}"/></a:lnSpc>` : ''}${p.after ? `<a:spcAft><a:spcPts val="${Math.round(p.after * 100)}"/></a:spcAft>` : ''}<a:buNone/></a:pPr>${runs}${rPr(last, 'endParaRPr')}</a:p>`;
    }).join('');
  }
  const xfrm = e => `<a:xfrm><a:off x="${emu(e.x)}" y="${emu(e.y)}"/><a:ext cx="${emu(e.w)}" cy="${emu(e.h)}"/></a:xfrm>`;
  const shadowX = '<a:effectLst><a:outerShdw blurRad="101600" dist="25400" dir="5400000" algn="bl" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="40000"/></a:srgbClr></a:outerShdw></a:effectLst>';
  function slideXml(slide, media) {
    let id = 2;
    const parts = slide.els.filter(e => !e.nurHtml).map(e => {
      const nid = id++, nm = xe(e.name || (e.k + ' ' + nid));
      if (e.k === 'shape') {
        const geom = e.geom === 'roundRect' ? `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.round(e.adj || 16667)}"/></a:avLst></a:prstGeom>` : `<a:prstGeom prst="${e.geom}"><a:avLst/></a:prstGeom>`;
        return `<p:sp><p:nvSpPr><p:cNvPr id="${nid}" name="${nm}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(e)}${geom}${fillX(e.fill)}${e.line ? `<a:ln w="9525"><a:solidFill><a:srgbClr val="${e.line}"/></a:solidFill></a:ln>` : '<a:ln><a:noFill/></a:ln>'}${e.shadow ? shadowX : ''}</p:spPr></p:sp>`;
      }
      if (e.k === 'text') {
        if (e.ph === 'sldNum') return `<p:sp><p:nvSpPr><p:cNvPr id="${nid}" name="${nm}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldNum" sz="quarter" idx="4294967295"/></p:nvPr></p:nvSpPr><p:spPr>${xfrm(e)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="r"/><a:fld id="{F7021451-1387-4CA6-816F-3879F97B5CBC}" type="slidenum">${rPr(e.paras[0].runs[0])}<a:t>${slide.nr}</a:t></a:fld><a:endParaRPr lang="de-DE"/></a:p></p:txBody></p:sp>`;
        const ph = e.ph === 'title' ? '<p:ph type="title" idx="100" hasCustomPrompt="1"/>' : e.ph === 'body' ? '<p:ph type="body" idx="101" hasCustomPrompt="1"/>' : '';
        const [l, t, r, b] = e.ins.map(emu);
        return `<p:sp><p:nvSpPr><p:cNvPr id="${nid}" name="${nm}"/><p:cNvSpPr${ph ? '><a:spLocks noGrp="1"/></p:cNvSpPr>' : ' txBox="1"/>'}<p:nvPr>${ph}</p:nvPr></p:nvSpPr><p:spPr>${xfrm(e)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="${l}" tIns="${t}" rIns="${r}" bIns="${b}" rtlCol="0" anchor="${e.anchor || 't'}"><a:noAutofit/></a:bodyPr><a:lstStyle/>${parasX(e.paras)}</p:txBody></p:sp>`;
      }
      if (e.k === 'img') {
        const rid = media(e.src);
        if (!rid) return '';
        return `<p:pic><p:nvPicPr><p:cNvPr id="${nid}" name="${nm}" descr="${xe(e.alt)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(e)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
      }
      if (e.k === 'table') {
        const ln = s => `<a:${s} w="9525"><a:solidFill><a:srgbClr val="${C.linie}"/></a:solidFill></a:${s}>`;
        const rows = e.rows.map(r => `<a:tr h="${emu(r.h)}">${r.cells.map(c => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>${parasX(c.paras)}</a:txBody><a:tcPr marL="${emu(0.09)}" marR="${emu(0.09)}" marT="${emu(0.05)}" marB="${emu(0.05)}" anchor="ctr">${ln('lnL')}${ln('lnR')}${ln('lnT')}${ln('lnB')}${fillX(c.fill || C.grund)}</a:tcPr></a:tc>`).join('')}</a:tr>`).join('');
        const h = e.rows.reduce((s, r) => s + r.h, 0);
        return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${nid}" name="${nm}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${emu(e.x)}" y="${emu(e.y)}"/><a:ext cx="${emu(e.w)}" cy="${emu(h)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${e.cols.map(c => `<a:gridCol w="${emu(c)}"/>`).join('')}</a:tblGrid>${rows}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
      }
      return '';
    }).join('');
    return `${XML}<p:sld ${NS}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${parts}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
  }
  function notesXml(text, nr) {
    const paras = lines(text).map(l => `<a:p><a:r><a:rPr lang="de-DE" dirty="0"/><a:t>${xe(l)}</a:t></a:r></a:p>`).join('') || '<a:p><a:endParaRPr lang="de-DE"/></a:p>';
    return `${XML}<p:notes ${NS}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Folienbild"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notizen"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="4" name="Foliennummer"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldNum" sz="quarter" idx="10"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:fld id="{F7021451-1387-4CA6-816F-3879F97B5CBC}" type="slidenum"><a:rPr lang="de-DE"/><a:t>${nr}</a:t></a:fld><a:endParaRPr lang="de-DE"/></a:p></p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`;
  }
  const rels = list => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${type.startsWith('http') ? type : REL + '/' + type}" Target="${xe(target)}"/>`).join('')}</Relationships>`;

  const VORLAGE = [
    'ppt/theme/theme1.xml', 'ppt/theme/theme2.xml', 'ppt/slideMasters/slideMaster1.xml', 'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    'ppt/slideLayouts/slideLayout1.xml', 'ppt/slideLayouts/slideLayout2.xml', 'ppt/slideLayouts/slideLayout3.xml', 'ppt/slideLayouts/slideLayout4.xml',
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels', 'ppt/slideLayouts/_rels/slideLayout2.xml.rels', 'ppt/slideLayouts/_rels/slideLayout3.xml.rels', 'ppt/slideLayouts/_rels/slideLayout4.xml.rels',
    'ppt/notesMasters/notesMaster1.xml', 'ppt/notesMasters/_rels/notesMaster1.xml.rels', 'ppt/media/image1.png', 'ppt/media/image2.png',
    'ppt/presProps.xml', 'ppt/viewProps.xml', 'ppt/tableStyles.xml'
  ];
  const SYMBOLE = ['logo-kino', 'objekt', 'licht', 'ki', 'geprueft'];

  // slides: Ergebnis von deck(). io.load(pfad) -> Promise<Uint8Array> für Dateien unter assets/praesentation/
  // io.bild(repoPfad) -> Promise<{data: Uint8Array, ext}> für hochgeladene Bilder, io.zip(entries) -> Blob/Buffer
  async function pptx(slides, io) {
    const enc = new TextEncoder();
    const files = [];
    const add = (name, data) => files.push({ name, data: typeof data === 'string' ? enc.encode(data) : data });
    for (const f of VORLAGE) add(f, await io.load('vorlage/' + f));
    const mediaFiles = new Map(); // key -> {name}
    let mediaNr = 10;
    async function medium(key) {
      if (mediaFiles.has(key)) return mediaFiles.get(key);
      let entry = null;
      try {
        if (key.startsWith('bild:')) {
          const b = await io.bild(key.slice(5));
          const ext = /jpe?g/i.test(b.ext) ? 'jpeg' : 'png';
          entry = { name: `image${mediaNr++}.${ext}` }; add('ppt/media/' + entry.name, b.data);
        } else {
          entry = { name: `image${mediaNr++}.png` }; add('ppt/media/' + entry.name, await io.load(key + '.png'));
        }
      } catch (e) { entry = null; }
      mediaFiles.set(key, entry);
      return entry;
    }
    const n = slides.length;
    for (const s of slides) {
      const keys = [...new Set(s.els.filter(e => e.k === 'img' && !e.nurHtml).map(e => e.src))];
      const relList = [['rId1', 'slideLayout', `../slideLayouts/slideLayout${s.layout === 'titel' ? 2 : 3}.xml`], ['rId2', 'notesSlide', `../notesSlides/notesSlide${s.nr}.xml`]];
      const rid = {};
      for (const k of keys) {
        const m = await medium(k);
        if (m) { rid[k] = 'rId' + (relList.length + 1); relList.push([rid[k], 'image', '../media/' + m.name]); }
      }
      add(`ppt/slides/slide${s.nr}.xml`, slideXml(s, k => rid[k]));
      add(`ppt/slides/_rels/slide${s.nr}.xml.rels`, rels(relList));
      add(`ppt/notesSlides/notesSlide${s.nr}.xml`, notesXml(s.notiz, s.nr));
      add(`ppt/notesSlides/_rels/notesSlide${s.nr}.xml.rels`, rels([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${s.nr}.xml`]]));
    }
    const sl = slides.map(s => s.nr);
    add('ppt/presentation.xml', `${XML}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>${sl.map(i => `<p:sldId id="${255 + i}" r:id="rId${10 + i}"/>`).join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:lvl1pPr marL="0" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr></p:defaultTextStyle></p:presentation>`);
    add('ppt/_rels/presentation.xml.rels', rels([
      ['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'notesMaster', 'notesMasters/notesMaster1.xml'],
      ['rId3', 'theme', 'theme/theme1.xml'], ['rId4', 'presProps', 'presProps.xml'], ['rId5', 'viewProps', 'viewProps.xml'], ['rId6', 'tableStyles', 'tableStyles.xml']
    ].concat(sl.map(i => [`rId${10 + i}`, 'slide', `slides/slide${i}.xml`]))));
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    add('docProps/core.xml', `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe((slides[0] && slides[0].titel) || RAHMEN.titel)}</dc:title><dc:creator>Luftpfad Anlagentechnik GmbH</dc:creator><cp:lastModifiedBy>Projektakte Luftpfad</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`);
    add('docProps/app.xml', `${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>Microsoft Office PowerPoint</Application><Slides>${n}</Slides><Notes>${n}</Notes><Company>Luftpfad Anlagentechnik GmbH</Company></Properties>`);
    add('_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml'], ['rId2', 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml'], ['rId3', 'extended-properties', 'docProps/app.xml']]));
    const ov = (part, type) => `<Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}"/>`;
    add('[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${ov('ppt/presentation.xml', 'presentationml.presentation.main+xml')}${ov('ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster+xml')}${[1, 2, 3, 4].map(i => ov(`ppt/slideLayouts/slideLayout${i}.xml`, 'presentationml.slideLayout+xml')).join('')}${ov('ppt/notesMasters/notesMaster1.xml', 'presentationml.notesMaster+xml')}${ov('ppt/theme/theme1.xml', 'theme+xml')}${ov('ppt/theme/theme2.xml', 'theme+xml')}${ov('ppt/presProps.xml', 'presentationml.presProps+xml')}${ov('ppt/viewProps.xml', 'presentationml.viewProps+xml')}${ov('ppt/tableStyles.xml', 'presentationml.tableStyles+xml')}${sl.map(i => ov(`ppt/slides/slide${i}.xml`, 'presentationml.slide+xml') + ov(`ppt/notesSlides/notesSlide${i}.xml`, 'presentationml.notesSlide+xml')).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${ov('docProps/app.xml', 'extended-properties+xml')}</Types>`);
    // [Content_Types].xml muss als erste Datei im Archiv stehen
    files.unshift(files.pop());
    return io.zip(files);
  }

  const api = { W, H, C, FONT, URTEILE, TEILE, RAHMEN, LIMIT, SYMBOLE, deck, titelDaten, leererTeil, pruefen, bilder, html, ueberlauf, pptx };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Folien = api;
})(typeof window !== 'undefined' ? window : globalThis);
