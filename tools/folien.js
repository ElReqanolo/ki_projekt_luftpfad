#!/usr/bin/env node
/* Gemeinsame Präsentation (PL-FOLIEN) ohne Browser prüfen und als PowerPoint bauen.
 *
 *   node tools/folien.js                 prüft die fünf Teil-Dateien (Pflichtangaben, Längen)
 *   node tools/folien.js <ziel.pptx>     baut zusätzlich die PowerPoint-Datei
 *
 * Gleicher Code wie auf der Webseite (assets/folien.js, assets/zip.js). Die Teil-Dateien liegen unter
 * ablage/Person_<N>/PL-FOLIEN_Praesentation/Folien_Teil_<k>.json, die Namen kommen aus data/site.json.
 * Ob ein Text in sein Feld passt, zeigt nur die Vorschau auf der Webseite genau; hier gelten die Richtwerte.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const Folien = require(path.join(ROOT, 'assets', 'folien.js'));
const sandbox = { window: {}, Uint32Array, Uint8Array, DataView, ArrayBuffer, TextEncoder, Blob, Date };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'zip.js'), 'utf8'), sandbox);
const makeZip = sandbox.window.makeZip;

function teile() {
  const out = [];
  for (const p of fs.readdirSync(path.join(ROOT, 'ablage'))) {
    const dir = path.join(ROOT, 'ablage', p, 'PL-FOLIEN_Praesentation');
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      const m = f.match(/^Folien_Teil_(\d)\.json$/);
      if (m) out.push({ person: +p.split('_')[1], datei: path.join('ablage', p, 'PL-FOLIEN_Praesentation', f), daten: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) });
    }
  }
  return out.sort((a, b) => a.daten.teil - b.daten.teil);
}

async function main() {
  const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'site.json'), 'utf8'));
  const name = {};
  site.personen.forEach(p => { name[p.nr] = p.name; });
  const list = teile();
  let fehler = 0;
  const namen = {};
  for (let k = 1; k <= 5; k++) {
    const t = list.filter(x => +x.daten.teil === k);
    if (t.length !== 1) { console.log(`Teil ${k}: ${t.length ? 'mehrere Dateien' : 'keine Datei'} gefunden`); fehler++; continue; }
    namen[k] = name[t[0].person];
    const probleme = Folien.pruefen(t[0].daten);
    console.log(`Teil ${k} (${namen[k]}, ${t[0].datei}): ${probleme.length ? probleme.length + ' Hinweise' : 'vollständig'}`);
    probleme.forEach(x => console.log('  - ' + x));
  }
  const slides = Folien.deck({ teile: list.map(x => x.daten), namen });
  console.log(`${slides.length} Folien (höchstens 12 laut Prüfungsblatt)`);
  if (slides.length > 12) fehler++;
  const ziel = process.argv[2];
  if (ziel) {
    const blob = await Folien.pptx(slides, {
      load: async p => new Uint8Array(fs.readFileSync(path.join(ROOT, 'assets', 'praesentation', p))),
      bild: async p => ({ data: new Uint8Array(fs.readFileSync(path.join(ROOT, p))), ext: path.extname(p).slice(1) }),
      zip: makeZip
    });
    fs.writeFileSync(ziel, Buffer.from(await blob.arrayBuffer()));
    console.log('Geschrieben: ' + ziel);
  }
  process.exit(fehler ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(2); });
