// Datenablage je Person: zwei Speicherorte mit derselben Schnittstelle.
//  - GitHub: Dateien werden als Commits im Repository unter ablage/Person_N/ gespeichert
//    (für die ganze Gruppe sichtbar; Schreiben braucht ein persönliches GitHub-Token).
//  - Lokal: IndexedDB im eigenen Browser (nur auf diesem Gerät).
(function () {
  const C = window.LUFTPFAD_CONFIG;
  const host = location.hostname.match(/^([^.]+)\.github\.io$/);
  if (host) {
    C.owner = host[1];
    const seg = location.pathname.split('/').filter(Boolean)[0];
    if (seg) C.repo = seg;
  }
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem('luftpfad.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('luftpfad.' + k, JSON.stringify(v)); } catch (e) { /* privat */ } }
  };
  const HIDDEN = ['.gitkeep', '.meta.json'];
  // Login-Dienst (Cloudflare Worker): Adresse aus config.js oder aus den Einstellungen
  const workerUrl = () => String(LS.get('workerUrl', '') || C.workerUrl || '').replace(/\/+$/, '');
  const session = () => LS.get('session', null);
  const sessionUser = () => { const s = session(); return s && s.user ? s.user : null; };
  async function wfetch(path, opts = {}) {
    const headers = Object.assign({}, opts.headers || {});
    const s = session(); if (s && s.token) headers.Authorization = 'Bearer ' + s.token;
    if (opts.body && typeof opts.body !== 'string') { opts = Object.assign({}, opts, { body: JSON.stringify(opts.body) }); headers['Content-Type'] = 'application/json'; }
    let res;
    try { res = await fetch(workerUrl() + path, Object.assign({}, opts, { headers })); }
    catch (e) { const err = new Error('Login-Dienst nicht erreichbar (' + workerUrl() + '). Adresse in den Einstellungen prüfen.'); err.status = 0; throw err; }
    if (res.status === 401 && s) { LS.set('session', null); window.dispatchEvent(new Event('luftpfad-auth')); }
    if (!res.ok) {
      let msg = res.status + ' ' + res.statusText;
      try { const j = await res.clone().json(); msg = j.error || j.message || msg; } catch (e) { /* leer */ }
      if (res.status === 409 || res.status === 422) msg = 'Die Datei wurde gerade von jemand anderem geändert. Bitte erneut versuchen.';
      const err = new Error(msg); err.status = res.status; throw err;
    }
    return res;
  }
  const isHidden = p => HIDDEN.includes(p.split('/').pop());

  // ------------------------------------------------------------ GitHub
  const api = (p) => `https://api.github.com/repos/${C.owner}/${C.repo}/${p}`;
  const encPath = p => p.split('/').map(encodeURIComponent).join('/');
  let treeCache = null, treeTime = 0;

  async function gh(path, opts = {}) {
    if (workerUrl()) {
      const [p, q] = path.split('?');
      const qs = new URLSearchParams(q || ''); qs.delete('t');
      let body;
      if (opts.body) {
        const b = JSON.parse(opts.body);
        if (b.sha) qs.set('sha', b.sha);
        if (opts.method === 'PUT') body = b.content || '';
        if (b.message) qs.set('m', b.message.replace(/^Ablage [^:]+: /, '').replace(/^Status [^:]+: /, '').slice(0, 100));
      }
      return wfetch('/gh/' + p + (qs.toString() ? '?' + qs : ''), { method: opts.method || 'GET', headers: opts.headers && opts.headers.Accept ? { Accept: opts.headers.Accept } : {}, body });
    }
    const token = LS.get('token', '');
    const headers = Object.assign({ Accept: 'application/vnd.github+json' }, opts.headers || {});
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(api(path), Object.assign({}, opts, { headers }));
    if (!res.ok) {
      let msg = res.status + ' ' + res.statusText;
      try { const j = await res.json(); if (j.message) msg = j.message; } catch (e) { /* leer */ }
      const err = new Error(ghMessage(res.status, msg));
      err.status = res.status;
      throw err;
    }
    return res;
  }
  function ghMessage(status, msg) {
    if (status === 401) return 'GitHub lehnt das Token ab. Prüfen Sie es in den Ablage-Einstellungen.';
    if (status === 403 && /rate limit/i.test(msg)) return 'GitHub-Abfragelimit erreicht. Mit hinterlegtem Token gilt ein höheres Limit.';
    if (status === 403) return 'Das Token darf in diesem Repository nicht schreiben. Beim Token unter „Repository access“ dieses Repository wählen und bei „Contents“ „Read and write“ einstellen. (GitHub: ' + msg + ')';
    if (status === 404) return 'Repository oder Datei nicht gefunden. Bei einem privaten Repository braucht auch das Lesen ein Token.';
    if (status === 409 || status === 422) return 'Die Datei wurde gerade von jemand anderem geändert. Bitte erneut versuchen.';
    return 'GitHub: ' + msg;
  }
  async function tree(force) {
    if (!force && treeCache && Date.now() - treeTime < 20000) return treeCache;
    const r = await gh(`git/trees/${encodeURIComponent(C.branch)}?recursive=1&t=${Date.now()}`);
    const j = await r.json();
    treeCache = j.tree; treeTime = Date.now();
    return treeCache;
  }
  const root = person => `${C.ablagePfad}/${person}`;
  function b64(file) {
    return new Promise((ok, fail) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result).split(',')[1] || '');
      fr.onerror = () => fail(fr.error);
      fr.readAsDataURL(file);
    });
  }
  const textB64 = s => btoa(unescape(encodeURIComponent(s)));

  const GitHub = {
    name: 'github',
    label: () => workerUrl() ? `Gemeinsame Ablage (GitHub ${C.owner}/${C.repo})` : `GitHub: ${C.owner}/${C.repo}`,
    canWrite: () => workerUrl() ? !!sessionUser() : !!LS.get('token', ''),
    canWritePerson(person) {
      if (!workerUrl()) return !!LS.get('token', '');
      const u = sessionUser(); if (!u) return false;
      return u.role === 'admin' || `Person_${u.person}` === person;
    },
    async list(person) {
      const pre = root(person) + '/';
      return (await tree()).filter(e => e.path.startsWith(pre)).map(e => ({
        path: e.path.slice(pre.length), type: e.type === 'tree' ? 'dir' : 'file', size: e.size || 0, sha: e.sha
      })).filter(e => !isHidden(e.path));
    },
    async listAll() {
      const pre = C.ablagePfad + '/';
      return (await tree()).filter(e => e.path.startsWith(pre) && e.type === 'blob' && !isHidden(e.path)).map(e => {
        const rest = e.path.slice(pre.length).split('/');
        return { person: rest[0], path: rest.slice(1).join('/'), type: 'file', size: e.size };
      });
    },
    async put(path, base64, message) {
      let sha;
      try { sha = (await (await gh(`contents/${encPath(path)}?ref=${encodeURIComponent(C.branch)}`)).json()).sha; } catch (e) { if (e.status !== 404) throw e; }
      await gh(`contents/${encPath(path)}`, { method: 'PUT', body: JSON.stringify({ message, content: base64, branch: C.branch, sha }) });
      treeCache = null;
    },
    async mkdir(person, dir) {
      await this.put(`${root(person)}/${dir}/.gitkeep`, '', `Ablage ${person}: Ordner ${dir} angelegt`);
    },
    async upload(person, dir, file) {
      const path = `${root(person)}/${dir ? dir + '/' : ''}${file.relPath || file.name}`;
      await this.put(path, await b64(file), `Ablage ${person}: ${file.relPath || file.name} hochgeladen`);
    },
    async remove(person, path) {
      const full = `${root(person)}/${path}`;
      const all = (await tree(true)).filter(e => e.type === 'blob' && (e.path === full || e.path.startsWith(full + '/')));
      for (const e of all) {
        await gh(`contents/${encPath(e.path)}`, { method: 'DELETE', body: JSON.stringify({ message: `Ablage ${person}: ${path} gelöscht`, sha: e.sha, branch: C.branch }) });
      }
      treeCache = null;
    },
    async read(person, path) {
      const r = await gh(`contents/${encPath(root(person) + '/' + path)}?ref=${encodeURIComponent(C.branch)}`, { headers: { Accept: 'application/vnd.github.raw' } });
      return r.blob();
    },
    async getMeta(person) {
      try {
        const r = await gh(`contents/${encPath(root(person) + '/.meta.json')}?ref=${encodeURIComponent(C.branch)}&t=${Date.now()}`, { headers: { Accept: 'application/vnd.github.raw' } });
        return JSON.parse(await r.text());
      } catch (e) { return {}; }
    },
    async setMeta(person, changes) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const meta = await this.getMeta(person);
          for (const [k, v] of Object.entries(changes)) { if (v === null) delete meta[k]; else meta[k] = v; }
          await this.put(`${root(person)}/.meta.json`, textB64(JSON.stringify(meta, null, 1)), `Ablage ${person}: Herkunftsangaben aktualisiert`);
          return;
        } catch (e) { if (attempt === 1 || ![409, 422].includes(e.status)) throw e; }
      }
    }
  };

  // ------------------------------------------------------------ Lokal (IndexedDB)
  let dbp;
  function db() {
    dbp = dbp || new Promise((ok, fail) => {
      const r = indexedDB.open('luftpfad-ablage', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'key' });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => fail(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((ok, fail) => {
      const t = d.transaction('items', mode);
      const res = fn(t.objectStore('items'));
      t.oncomplete = () => ok(res && res.result !== undefined ? res.result : undefined);
      t.onerror = () => fail(t.error);
    });
  }
  const Local = {
    name: 'local',
    label: () => 'Nur dieser Browser',
    canWrite: () => true,
    canWritePerson: () => true,
    async all() { return (await tx('readonly', s => s.getAll())) || []; },
    async list(person) {
      return (await this.all()).filter(i => i.person === person).map(i => ({ path: i.path, type: i.type, size: i.size || 0 }));
    },
    async listAll() {
      return (await this.all()).filter(i => i.type === 'file').map(i => ({ person: i.person, path: i.path, type: 'file', size: i.size }));
    },
    async mkdir(person, dir) {
      const parts = dir.split('/');
      await tx('readwrite', s => {
        for (let i = 1; i <= parts.length; i++) {
          const p = parts.slice(0, i).join('/');
          s.put({ key: person + '/' + p, person, path: p, type: 'dir', mtime: Date.now() });
        }
      });
    },
    async upload(person, dir, file) {
      const path = (dir ? dir + '/' : '') + (file.relPath || file.name);
      const parent = path.split('/').slice(0, -1).join('/');
      if (parent) await this.mkdir(person, parent);
      await tx('readwrite', s => s.put({ key: person + '/' + path, person, path, type: 'file', blob: file, size: file.size, mtime: Date.now() }));
    },
    async remove(person, path) {
      const items = (await this.all()).filter(i => i.person === person && (i.path === path || i.path.startsWith(path + '/')));
      await tx('readwrite', s => items.forEach(i => s.delete(i.key)));
    },
    async read(person, path) {
      const i = await tx('readonly', s => s.get(person + '/' + path));
      return i.blob;
    },
    async getMeta(person) { return LS.get('meta.' + person, {}); },
    async setMeta(person, changes) {
      const m = LS.get('meta.' + person, {});
      for (const [k, v] of Object.entries(changes)) { if (v === null) delete m[k]; else m[k] = v; }
      LS.set('meta.' + person, m);
    }
  };

  // ------------------------------------------------------------ Projektstatus (status.json im Repo)
  // offen -> ki_erledigt (KI hat bearbeitet) -> ueberprueft (Gruppe hat Feedback geschrieben)
  // -> ki_erledigt (KI hat überarbeitet, Runde +1) ... -> fertig (Haken gesetzt)
  const Status = {
    data: null,
    // Von der Webseite abgeleitete Angaben, die nicht in status.json stehen (z. B. Präsentation
    // abgenommen, weil alle Teile fertig sind); überschreiben beim Lesen die Werte aus der Datei
    abgeleitet: {},
    async load(force) {
      if (this.data && !force) return this.data;
      const tries = [];
      if (workerUrl()) tries.push(async () => JSON.parse(await (await gh(`contents/status.json?ref=${encodeURIComponent(C.branch)}`, { headers: { Accept: 'application/vnd.github.raw' } })).text()));
      if (!workerUrl() && LS.get('token', '')) tries.push(async () => JSON.parse(await (await gh(`contents/status.json?ref=${encodeURIComponent(C.branch)}&t=${Date.now()}`, { headers: { Accept: 'application/vnd.github.raw' } })).text()));
      tries.push(async () => { const r = await fetch(`https://raw.githubusercontent.com/${C.owner}/${C.repo}/${C.branch}/status.json?t=${Date.now()}`); if (!r.ok) throw new Error(r.status); return r.json(); });
      tries.push(async () => { const r = await fetch('status.json?t=' + Date.now()); if (!r.ok) throw new Error(r.status); return r.json(); });
      for (const t of tries) { try { this.data = await t(); return this.data; } catch (e) { /* nächste Quelle */ } }
      this.data = { projekte: {} };
      return this.data;
    },
    get(id) {
      const p = (this.data && this.data.projekte[id]) || {};
      return Object.assign({ status: 'offen', runde: 0, ergebnis: [], hinweis: '', feedback: [], verlauf: [] }, p, this.abgeleitet[id]);
    },
    // fn(projektObjekt) ändert das Projekt; wird bei Konflikt mit frischen Daten wiederholt
    async update(id, fn, message) {
      return this.mutate(data => {
        data.projekte[id] = Object.assign({ status: 'offen', runde: 0, ergebnis: [], hinweis: '', feedback: [], verlauf: [] }, data.projekte[id]);
        fn(data.projekte[id]);
        return data.projekte[id];
      }, message);
    },
    // fn(ganzerStatus) ändert beliebige Projekte (z. B. neues Projekt anlegen oder löschen) und gibt
    // einen Wert zurück; bei Konflikt wird mit frischen Daten wiederholt
    async mutate(fn, message) {
      if (workerUrl() ? !sessionUser() : !LS.get('token', '')) throw new Error(workerUrl() ? 'Zum Speichern bitte zuerst anmelden.' : 'Zum Speichern bitte in den Ablage-Einstellungen ein GitHub-Token hinterlegen.');
      for (let attempt = 0; attempt < 3; attempt++) {
        const r = await gh(`contents/status.json?ref=${encodeURIComponent(C.branch)}&t=${Date.now()}`);
        const file = await r.json();
        const data = JSON.parse(decodeURIComponent(escape(atob(file.content.replace(/\n/g, '')))));
        data.projekte = data.projekte || {};
        const out = fn(data);
        try {
          await gh('contents/status.json', { method: 'PUT', body: JSON.stringify({ message, content: textB64(JSON.stringify(data, null, 1) + '\n'), sha: file.sha, branch: C.branch }) });
          this.data = data;
          return out;
        } catch (e) { if (attempt === 2 || ![409, 422].includes(e.status)) throw e; }
      }
    }
  };

  // Beliebige Datei aus dem Repository lesen (z. B. Ergebnisse des Agenten)
  async function readRepo(path) {
    if (workerUrl() || LS.get('token', '')) {
      return (await gh(`contents/${encPath(path)}?ref=${encodeURIComponent(C.branch)}&t=${Date.now()}`, { headers: { Accept: 'application/vnd.github.raw' } })).blob();
    }
    const r = await fetch(`https://raw.githubusercontent.com/${C.owner}/${C.repo}/${C.branch}/${encPath(path)}?t=${Date.now()}`);
    if (!r.ok) throw new Error(`Datei ${path} nicht gefunden (${r.status}).`);
    return r.blob();
  }

  // JSON-Datei im Repository lesen und ändern (z. B. Folien einer Person in ihrer Ablage).
  // fn(daten) ändert die Daten; bei einem Konflikt wird mit frischen Daten wiederholt.
  const RepoJson = {
    async read(path) { return JSON.parse(await (await readRepo(path)).text()); },
    async update(path, fn, message, init) {
      if (workerUrl() ? !sessionUser() : !LS.get('token', '')) throw new Error(workerUrl() ? 'Zum Speichern bitte zuerst anmelden.' : 'Zum Speichern bitte in den Ablage-Einstellungen ein GitHub-Token hinterlegen.');
      for (let attempt = 0; attempt < 3; attempt++) {
        let data, sha;
        try {
          const file = await (await gh(`contents/${encPath(path)}?ref=${encodeURIComponent(C.branch)}&t=${Date.now()}`)).json();
          data = JSON.parse(decodeURIComponent(escape(atob(file.content.replace(/\n/g, '')))));
          sha = file.sha;
        } catch (e) {
          if (e.status !== 404 || !init) throw e;
          data = JSON.parse(JSON.stringify(init));
        }
        fn(data);
        try {
          await gh(`contents/${encPath(path)}`, { method: 'PUT', body: JSON.stringify({ message, content: textB64(JSON.stringify(data, null, 1) + '\n'), sha, branch: C.branch }) });
          treeCache = null;
          return data;
        } catch (e) { if (attempt === 2 || ![409, 422].includes(e.status)) throw e; }
      }
    }
  };

  // Prüft das Token Schritt für Schritt, ohne etwas zu ändern
  async function checkToken(token) {
    const steps = [];
    const call = async (path, opts = {}) => {
      const headers = { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token };
      if (opts.body) headers['Content-Type'] = 'application/json';
      const r = await fetch('https://api.github.com/' + path, Object.assign({}, opts, { headers }));
      let j = {}; try { j = await r.json(); } catch (e) { /* leer */ }
      return { status: r.status, j };
    };
    try {
      const u = await call('user');
      if (u.status !== 200) { steps.push([false, 'Token wird von GitHub nicht angenommen (abgelaufen, gelöscht oder falsch kopiert): ' + (u.j.message || u.status)]); return steps; }
      steps.push([true, 'Token gültig, angemeldet als ' + u.j.login]);
      const r = await call(`repos/${C.owner}/${C.repo}`);
      if (r.status !== 200) { steps.push([false, `Das Token sieht das Repository ${C.owner}/${C.repo} nicht. Beim Token unter „Repository access“ dieses Repository auswählen.`]); return steps; }
      steps.push([true, 'Repository erreichbar']);
      const f = await call(`repos/${C.owner}/${C.repo}/contents/status.json?ref=${C.branch}`);
      // Schreibprobe ohne Änderung: absichtlich falsche Prüfsumme. 409/422 = Schreiben erlaubt, 403/404 = nicht erlaubt.
      const w = await call(`repos/${C.owner}/${C.repo}/contents/status.json`, { method: 'PUT', body: JSON.stringify({ message: 'Schreibprobe', content: btoa('{}'), sha: '0000000000000000000000000000000000000000', branch: C.branch }) });
      if (w.status === 409 || w.status === 422) steps.push([true, 'Schreiben erlaubt']);
      else steps.push([false, `Schreiben nicht erlaubt (${w.status}: ${w.j.message || ''}). Beim Token unter „Permissions › Repository permissions › Contents“ „Read and write“ einstellen.`]);
      if (f.status !== 200) steps.push([false, 'status.json nicht lesbar: ' + (f.j.message || f.status)]);
    } catch (e) {
      steps.push([false, 'Keine Verbindung zu api.github.com (' + e.message + '). Ein Firmen-/Uni-Netz oder ein Werbeblocker kann das sperren.']);
    }
    return steps;
  }

  const Auth = {
    enabled: () => !!workerUrl(),
    url: workerUrl,
    user: sessionUser,
    async login(login, password) {
      const r = await (await wfetch('/login', { method: 'POST', body: { login, password } })).json();
      LS.set('session', r); treeCache = null; Status.data = null;
      window.dispatchEvent(new Event('luftpfad-auth'));
      return r.user;
    },
    logout() { LS.set('session', null); treeCache = null; window.dispatchEvent(new Event('luftpfad-auth')); },
    async changePassword(oldPassword, newPassword) {
      await wfetch('/password', { method: 'POST', body: { oldPassword, newPassword } });
      this.logout();
    },
    async ping() { return (await wfetch('/')).json(); },
    async users() { return (await (await wfetch('/users')).json()).users; },
    async saveUser(u) { return (await (await wfetch('/users', { method: 'POST', body: u })).json()).user; },
    async deleteUser(login) { await wfetch('/users/' + encodeURIComponent(login), { method: 'DELETE' }); }
  };

  window.Ablage = {
    github: GitHub,
    auth: Auth,
    checkToken,
    status: Status,
    readRepo,
    repoJson: RepoJson,
    config: C, LS,
    // Mit Login-Dienst gibt es nur die gemeinsame Ablage
    backend() { return !workerUrl() && LS.get('mode', 'github') === 'local' ? Local : GitHub; },
    setMode(m) { LS.set('mode', m); treeCache = null; },
    setToken(t) { LS.set('token', t); treeCache = null; },
    token() { return LS.get('token', ''); },
    repoUrl() { return `https://github.com/${C.owner}/${C.repo}`; }
  };
})();
