{
/* Goat Gang Admin
   Liest und schreibt data.js direkt im GitHub Repository.
   Ohne gültigen GitHub Schlüssel mit Schreibrecht kann nichts gespeichert werden. */
const OWNER = '44K33', REPO = 'ggs', BRANCH = 'main', FILE = 'data.js';
const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
const DEMO = window.ADMIN_DEMO === true || new URLSearchParams(location.search).has('demo');
const MON = ['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => String(Math.round(n * 100) / 100).replace('.', ',');
const fdate = s => { const [y,m,d] = s.split('-').map(Number); return `${d}. ${MON[m-1]} ${y}`; };
const today = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; };

let D = null, sha = null, token = null, dirty = false, tab = 'neu', listSeason = null;
let draft = newDraft(), editing = null;

function newDraft() { return { date: today(), mode: 'table', rows: Array.from({ length: 8 }, () => ({ name: '', deck: '', w: '', l: '' })), players: '', winners: [{ name: '', deck: '' }], final: '' }; }

/* ---------- Hilfsfunktionen für Daten ---------- */
const P = id => D.players[id] || { name: id, tag: '' };
const slug = n => n.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[^a-z0-9]/g,'') || 'spieler';
function findPlayer(name) {
  const n = name.trim().toLowerCase();
  return Object.keys(D.players).find(id => id === n || D.players[id].name.toLowerCase() === n || (D.players[id].tag || '').toLowerCase() === n);
}
function ensurePlayer(name) {
  const id0 = findPlayer(name);
  if (id0) return id0;
  let id = slug(name), i = 2;
  while (D.players[id]) id = slug(name) + i++;
  D.players[id] = { name: name.trim(), tag: '' };
  return id;
}
const allDecks = () => [...new Set(Object.values(D.seasons).flat().flatMap(l => [...(l.winners || []), ...(l.standings || [])].map(x => x.deck)).filter(Boolean))].sort();
const countOf = l => l.players || (l.standings ? l.standings.length : 0);
function winnersOf(l) {
  if (l.winners) return l.winners;
  const st = l.standings || [];
  if (!st.length) return [];
  if (l.final) { const f = st.find(s => s.p === l.final); return [{ p: l.final, deck: f ? f.deck : '' }]; }
  const best = Math.max(...st.map(s => s.w));
  return st.filter(s => s.w === best).map(s => ({ p: s.p, deck: s.deck }));
}
function pointsFor(players, n) {
  const s = D.settings;
  if ((s.scoring || 'spieler') === 'siege') return n === 1 ? s.soloWinPoints : s.sharedWinPoints;
  return players / n;
}

/* ---------- GitHub ---------- */
const b64e = s => btoa(unescape(encodeURIComponent(s)));
const b64d = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
async function gh(path, opt = {}) {
  const r = await fetch(API + path, { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
  if (!r.ok) { const e = new Error(r.status === 401 ? 'Schlüssel ungültig oder abgelaufen.' : r.status === 404 ? 'Repository nicht gefunden oder kein Zugriff.' : r.status === 409 ? 'Konflikt: Die Datei wurde inzwischen geändert.' : `GitHub Fehler ${r.status}`); e.status = r.status; throw e; }
  return r.json();
}
function parseData(txt) { const w = {}; new Function('window', txt)(w); return w.DATA; }
function serialize() {
  return `// Alle Daten der Goat Gang Website.\n// Diese Datei wird vom Admin Panel (admin.html) geschrieben.\n// Von Hand bearbeiten geht auch, das Format ist JSON.\n\nwindow.DATA = ${JSON.stringify(D, null, 2)};\n`;
}
async function load() {
  if (DEMO) { D = structuredClone(window.DATA); return; }
  const f = await gh(`/contents/${FILE}?ref=${BRANCH}`);
  sha = f.sha; D = parseData(b64d(f.content));
}
async function save() {
  if (DEMO) { toast('Demo: Nichts wurde gespeichert.'); return; }
  const btn = $('#save'); btn.disabled = true; setStatus('Speichere…');
  try {
    const r = await gh(`/contents/${FILE}`, { method: 'PUT', body: JSON.stringify({ message: `Admin: Daten aktualisiert (${today()})`, content: b64e(serialize()), sha, branch: BRANCH }) });
    sha = r.content.sha; dirty = false; setStatus('Gespeichert. Die Seite ist in etwa einer Minute aktuell.', 'saved');
  } catch (e) {
    setStatus(e.status === 409 ? 'Konflikt: Seite neu laden, deine Änderungen gehen sonst verloren.' : e.message, 'dirty');
    btn.disabled = false;
  }
}

/* ---------- Status und Meldungen ---------- */
function setStatus(t, cls) { $('#status').textContent = t; const b = $('#savebar'); b.classList.toggle('dirty', cls === 'dirty'); b.classList.toggle('saved', cls === 'saved'); }
function changed(msg) { dirty = true; $('#save').disabled = false; setStatus('Ungespeicherte Änderungen', 'dirty'); if (msg) toast(msg); fillLists(); }
let tt; function toast(t) { document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 3200); }
function ask(text, yes = 'Löschen') { return new Promise(res => { const dl = $('#confirm'); $('#confirmText').textContent = text; $('#cYes').textContent = yes; dl.showModal(); dl.onclose = () => res(dl.returnValue === 'yes'); $('#cNo').onclick = () => dl.close('no'); $('#cYes').onclick = () => dl.close('yes'); }); }
function fillLists() {
  $('#decklist').innerHTML = allDecks().map(d => `<option value="${esc(d)}">`).join('');
  $('#playerlist').innerHTML = Object.values(D.players).map(p => `<option value="${esc(p.name)}">`).join('');
}

/* ---------- Bereich: Neues Local ---------- */
function computeDraft() {
  if (draft.mode === 'winners') {
    const W = draft.winners.filter(w => w.name.trim());
    const n = Number(draft.players) || 0;
    return { ok: n > 0 && W.length > 0, players: n, winners: W, tie: [], msg: !n ? 'Anzahl Spieler eintragen.' : !W.length ? 'Mindestens einen Sieger eintragen.' : '' };
  }
  const R = draft.rows.filter(r => r.name.trim());
  if (!R.length) return { ok: false, players: 0, winners: [], tie: [], msg: 'Spieler mit Resultat eintragen.' };
  const best = Math.max(...R.map(r => Number(r.w) || 0));
  const top = R.filter(r => (Number(r.w) || 0) === best);
  let winners = top;
  if (top.length > 1 && draft.final) winners = top.filter(r => r.name === draft.final);
  return { ok: true, players: R.length, winners, tie: top.length > 1 ? top : [], msg: '' };
}
function previewHtml() {
  const c = computeDraft();
  if (!c.ok) return `<div class="preview"><span class="msg">${c.msg}</span></div>`;
  const pts = pointsFor(c.players, c.winners.length);
  return `<div class="preview"><span><b>${c.players}</b>Spieler</span><span><b>${num(pts)}</b>Punkte ${c.winners.length > 1 ? 'pro Sieger' : ''}</span>
    <span class="msg">${c.winners.length > 1 ? 'Geteilter Sieg: ' : 'Sieger: '}${c.winners.map(w => `${esc(w.name)}${w.deck ? ` <span class="tg">${esc(w.deck)}</span>` : ''}`).join(' & ')}</span></div>`;
}
function tieHtml() {
  const c = computeDraft();
  if (draft.mode !== 'table' || !c.tie.length) return '';
  return `<div class="card"><b>Gleichstand nach 3 Runden.</b> Wurde das Final im Bourbaki gespielt?
    <div class="seg" style="margin-top:10px;flex-wrap:wrap" role="group" aria-label="Final">
      <button type="button" data-final="" aria-pressed="${!draft.final}">Nicht gespielt (geteilt)</button>
      ${c.tie.map(r => `<button type="button" data-final="${esc(r.name)}" aria-pressed="${draft.final === r.name}">${esc(r.name)} gewinnt</button>`).join('')}
    </div></div>`;
}
function viewNeu() {
  const rowsHtml = draft.rows.map((r, i) => `<div class="grid" data-i="${i}">
      <input type="text" list="playerlist" data-k="name" value="${esc(r.name)}" placeholder="Spieler" aria-label="Spieler ${i+1}" autocomplete="off">
      <input class="deckc" type="text" list="decklist" data-k="deck" value="${esc(r.deck)}" placeholder="Deck" aria-label="Deck ${i+1}" autocomplete="off">
      <input type="number" inputmode="numeric" min="0" max="9" data-k="w" value="${esc(r.w)}" placeholder="S" aria-label="Siege ${i+1}">
      <input type="number" inputmode="numeric" min="0" max="9" data-k="l" value="${esc(r.l)}" placeholder="N" aria-label="Niederlagen ${i+1}">
      <button type="button" class="icon" data-del="${i}" aria-label="Zeile entfernen">✕</button></div>`).join('');
  const winHtml = draft.winners.map((w, i) => `<div class="grid w" data-wi="${i}">
      <input type="text" list="playerlist" data-k="name" value="${esc(w.name)}" placeholder="Sieger" aria-label="Sieger ${i+1}" autocomplete="off">
      <input class="deckc" type="text" list="decklist" data-k="deck" value="${esc(w.deck)}" placeholder="Deck" aria-label="Deck ${i+1}" autocomplete="off">
      ${i ? `<button type="button" class="icon" data-wdel="${i}" aria-label="Sieger entfernen">✕</button>` : '<span></span>'}</div>`).join('');
  return `<h1>${editing ? 'Local bearbeiten' : 'Neues Local'}</h1>
    <p class="lead">${editing ? `Du bearbeitest das Local vom ${fdate(editing.date)}.` : 'Datum wählen, Resultate eintragen, hinzufügen. Danach unten speichern.'}</p>
    <div class="row"><label class="f"><span>Datum</span><input type="date" id="dDate" value="${esc(draft.date)}"></label>
      <div class="f" style="margin:14px 0"><span style="display:block;font-size:13px;color:var(--mute);margin-bottom:6px">Erfassen als</span>
        <div class="seg" role="group"><button type="button" data-mode="table" aria-pressed="${draft.mode === 'table'}">Ganze Tabelle</button><button type="button" data-mode="winners" aria-pressed="${draft.mode === 'winners'}">Nur Sieger</button></div></div></div>
    ${draft.mode === 'table' ? `
      <h2>Tabelle</h2>
      <p class="note">S = Siege, N = Niederlagen. Neue Spieler werden automatisch angelegt. Leere Zeilen werden ignoriert.</p>
      <div class="grid head"><span>Spieler</span><span>Deck</span><span>Siege</span><span>Nied.</span><span></span></div>
      <div id="rows">${rowsHtml}</div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn ghost sm" id="addRow">+ Zeile</button><button type="button" class="btn ghost sm" id="add4">+ 4 Zeilen</button></div>`
    : `
      <h2>Sieger</h2>
      <label class="f" style="max-width:220px"><span>Anzahl Spieler</span><input type="number" inputmode="numeric" min="1" id="dPlayers" value="${esc(draft.players)}"></label>
      <div id="wins">${winHtml}</div>
      ${draft.winners.length < 2 ? '<button type="button" class="btn ghost sm" id="addWin" style="margin-top:10px">+ Zweiter Sieger (geteilt)</button>' : ''}`}
    <div id="tie">${tieHtml()}</div>
    <div id="prev">${previewHtml()}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn" id="addLocal">${editing ? 'Änderungen übernehmen' : 'Local hinzufügen'}</button>
      ${editing ? '<button type="button" class="btn ghost" id="cancelEdit">Abbrechen</button>' : '<button type="button" class="btn ghost" id="resetDraft">Leeren</button>'}</div>`;
}
function refreshPreview() { $('#prev').innerHTML = previewHtml(); $('#tie').innerHTML = tieHtml(); }
function commitDraft() {
  const c = computeDraft();
  if (!draft.date) return toast('Bitte ein Datum wählen.');
  if (!c.ok) return toast(c.msg);
  const year = draft.date.slice(0, 4);
  let entry;
  if (draft.mode === 'winners') {
    entry = { date: draft.date, players: c.players, winners: c.winners.map(w => ({ p: ensurePlayer(w.name), deck: w.deck.trim() })) };
  } else {
    const st = draft.rows.filter(r => r.name.trim()).map(r => ({ p: ensurePlayer(r.name), deck: r.deck.trim(), w: Number(r.w) || 0, l: Number(r.l) || 0 }));
    entry = { date: draft.date, standings: st };
    if (c.tie.length && draft.final) entry.final = findPlayer(draft.final);
  }
  if (editing) { const arr = D.seasons[editing.season]; const i = arr.indexOf(editing.ref); if (i >= 0) arr.splice(i, 1); }
  (D.seasons[year] ||= []);
  const dup = D.seasons[year].findIndex(l => l.date === draft.date);
  if (dup >= 0 && !editing) { ask(`Am ${fdate(draft.date)} gibt es schon ein Local. Ersetzen?`, 'Ersetzen').then(ok => { if (ok) { D.seasons[year].splice(dup, 1); finishCommit(year, entry); } }); return; }
  finishCommit(year, entry);
}
function finishCommit(year, entry) {
  D.seasons[year].push(entry);
  D.seasons[year].sort((a, b) => a.date.localeCompare(b.date));
  const wasEdit = !!editing;
  editing = null; draft = newDraft();
  changed(wasEdit ? 'Local geändert. Jetzt unten speichern.' : 'Local hinzugefügt. Jetzt unten speichern.');
  render();
}

/* ---------- Bereich: Locals ---------- */
function viewLocals() {
  const years = Object.keys(D.seasons).sort().reverse();
  listSeason ||= years[0];
  const L = [...(D.seasons[listSeason] || [])].reverse();
  return `<h1>Locals</h1><p class="lead">Alle eingetragenen Locals. Bearbeiten öffnet das Local im Formular.</p>
    <div class="seg" role="group" aria-label="Saison" style="margin:12px 0">${years.map(y => `<button type="button" data-ls="${y}" aria-pressed="${y === listSeason}">${y}</button>`).join('')}</div>
    ${L.length ? `<div class="list">${L.map(l => { const W = winnersOf(l); return `<div class="li"><span class="dt">${fdate(l.date).replace(/ \d{4}$/, '')}</span>
      <span>${W.map(w => `${esc(P(w.p).name)} <span class="tg">${esc(w.deck)}</span>`).join(' & ') || '<span class="note">Kein Sieger</span>'}${l.standings ? ' <span class="tg">· Tabelle</span>' : ''}</span>
      <span class="n">${countOf(l)}</span>
      <span class="acts"><button type="button" class="btn ghost sm" data-edit="${l.date}">Bearbeiten</button><button type="button" class="icon" data-ldel="${l.date}" aria-label="Local löschen">✕</button></span></div>`; }).join('')}</div>`
    : '<p class="note">In dieser Saison gibt es noch keine Locals.</p>'}`;
}
function startEdit(date) {
  const l = D.seasons[listSeason].find(x => x.date === date);
  editing = { season: listSeason, ref: l, date };
  if (l.standings) draft = { ...newDraft(), date, mode: 'table', rows: l.standings.map(s => ({ name: P(s.p).name, deck: s.deck, w: String(s.w), l: String(s.l) })), final: l.final ? P(l.final).name : '' };
  else draft = { ...newDraft(), date, mode: 'winners', players: String(l.players), winners: l.winners.map(w => ({ name: P(w.p).name, deck: w.deck })) };
  setTab('neu');
}

/* ---------- Bereich: Spieler ---------- */
function usage(id) { return Object.values(D.seasons).flat().filter(l => [...(l.winners || []), ...(l.standings || [])].some(x => x.p === id)).length; }
function viewSpieler() {
  const ids = Object.keys(D.players).sort((a, b) => D.players[a].name.localeCompare(D.players[b].name));
  return `<h1>Spieler</h1><p class="lead">Namen und Gamertags ändern sich überall auf der Seite mit. Neue Spieler entstehen auch automatisch beim Eintragen eines Locals.</p>
    <div class="card"><div class="row"><label class="f"><span>Name</span><input type="text" id="npName" placeholder="z.B. Cyril"></label><label class="f"><span>Gamertag (optional)</span><input type="text" id="npTag"></label></div>
      <button type="button" class="btn sm" id="addPlayer">Spieler hinzufügen</button></div>
    <div class="list">${ids.map(id => { const u = usage(id); return `<div class="li" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) 3em 44px">
      <input type="text" data-pn="${id}" value="${esc(D.players[id].name)}" aria-label="Name">
      <input type="text" data-pt="${id}" value="${esc(D.players[id].tag)}" placeholder="Gamertag" aria-label="Gamertag von ${esc(D.players[id].name)}">
      <span class="n" title="Locals">${u}</span>
      ${u ? '<span></span>' : `<button type="button" class="icon" data-pdel="${id}" aria-label="Spieler löschen">✕</button>`}</div>`; }).join('')}</div>
    <p class="note">Die Zahl zeigt, in wie vielen Locals der Spieler vorkommt. Nur Spieler ohne Locals können gelöscht werden.</p>`;
}

/* ---------- Bereich: GGP ---------- */
const GF = [['title','Titel','text'],['date','Datum','text','z.B. Samstag, 12. Juni 2027'],['time','Zeit','text','z.B. Einlass 10:00, Start 11:00'],['location','Ort','text','z.B. Carab Spielcafé, Luzern'],['fee','Startgeld','text','z.B. CHF 20'],['format','Format','text','z.B. Goat Format, 5 Swiss Runden, Top 8'],['prizes','Preise','text'],['registrationUrl','Link zur Anmeldung','url','https://…'],['registered','Anmeldungen','number'],['maxPlayers','Maximale Spieler (0 = kein Limit)','number']];
function viewGGP() {
  const g = D.ggp;
  return `<h1>GGP</h1><p class="lead">Alles zum Goat Grand Prix. Leere Felder erscheinen auf der Seite als «Wird bekanntgegeben».</p>
    <label style="display:flex;gap:12px;align-items:center;margin:16px 0;min-height:44px"><input type="checkbox" data-g="wip" ${g.wip !== false ? 'checked' : ''} style="width:22px;height:22px"> «In Arbeit» anzeigen</label>
    <div class="row">${GF.map(([k, l, t, ph]) => `<label class="f"><span>${l}</span><input type="${t}" data-g="${k}" value="${esc(g[k] ?? '')}" placeholder="${esc(ph || '')}"></label>`).join('')}</div>
    <label class="f"><span>Regeln (eine pro Zeile)</span><textarea data-g="rules">${esc((g.rules || []).join('\n'))}</textarea></label>`;
}

/* ---------- Bereich: Einstellungen ---------- */
function viewEinst() {
  const s = D.settings, years = Object.keys(D.seasons).sort().reverse();
  return `<h1>Einstellungen</h1>
    <h2>Saison</h2>
    <label class="f" style="max-width:260px"><span>Diese Saison zeigt die Seite beim Öffnen</span><select id="curSeason">${years.map(y => `<option ${y === D.currentSeason ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
    <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap"><label class="f" style="max-width:160px;margin-bottom:0"><span>Neue Saison</span><input type="number" id="newSeason" value="${Number(years[0]) + 1}"></label><button type="button" class="btn ghost" id="addSeason">Saison anlegen</button></div>
    <h2>Wertung</h2>
    <div class="seg" role="group" aria-label="Wertung"><button type="button" data-sc="spieler" aria-pressed="${(s.scoring || 'spieler') === 'spieler'}">1 Punkt pro Spieler</button><button type="button" data-sc="siege" aria-pressed="${s.scoring === 'siege'}">Punkte pro Sieg</button></div>
    <p class="note" style="margin-top:10px">${(s.scoring || 'spieler') === 'spieler' ? 'Der Sieger bekommt 1 Punkt pro Teilnehmer. Bei geteiltem Sieg werden die Punkte aufgeteilt.' : 'Einzelsieg und geteilter Sieg geben feste Punkte:'}</p>
    ${s.scoring === 'siege' ? `<div class="row" style="max-width:440px"><label class="f"><span>Einzelsieg</span><input type="number" step="0.5" data-s="soloWinPoints" value="${s.soloWinPoints}"></label><label class="f"><span>Geteilter Sieg</span><input type="number" step="0.5" data-s="sharedWinPoints" value="${s.sharedWinPoints}"></label></div>` : ''}`;
}

/* ---------- Darstellung und Ereignisse ---------- */
const VIEWS = { neu: viewNeu, locals: viewLocals, spieler: viewSpieler, ggp: viewGGP, einst: viewEinst };
function render() { $('#panel').innerHTML = VIEWS[tab](); }
function setTab(t) { tab = t; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); render(); scrollTo(0, 0); }

function bind() {
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
  const panel = $('#panel');
  panel.addEventListener('input', e => {
    const t = e.target;
    if (tab === 'neu') {
      if (t.id === 'dDate') draft.date = t.value;
      else if (t.id === 'dPlayers') draft.players = t.value;
      else if (t.closest('[data-i]')) { draft.rows[+t.closest('[data-i]').dataset.i][t.dataset.k] = t.value; if (t.dataset.k !== 'deck') draft.final = draft.final && computeDraft().tie.some(r => r.name === draft.final) ? draft.final : ''; }
      else if (t.closest('[data-wi]')) draft.winners[+t.closest('[data-wi]').dataset.wi][t.dataset.k] = t.value;
      refreshPreview();
    } else if (tab === 'ggp' && t.dataset.g) {
      const k = t.dataset.g;
      D.ggp[k] = k === 'wip' ? t.checked : k === 'rules' ? t.value.split('\n').map(x => x.trim()).filter(Boolean) : t.type === 'number' ? Number(t.value) || 0 : t.value;
      changed();
    } else if (tab === 'einst' && t.dataset.s) { D.settings[t.dataset.s] = Number(t.value) || 0; changed(); }
  });
  panel.addEventListener('change', e => {
    const t = e.target;
    if (tab === 'spieler' && (t.dataset.pn || t.dataset.pt)) {
      const id = t.dataset.pn || t.dataset.pt;
      if (t.dataset.pn) { if (!t.value.trim()) { t.value = D.players[id].name; return; } D.players[id].name = t.value.trim(); } else D.players[id].tag = t.value.trim();
      changed();
    } else if (t.id === 'curSeason') { D.currentSeason = t.value; changed('Start Saison geändert.'); }
  });
  panel.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.mode) { draft.mode = d.mode; render(); }
    else if (t.id === 'addRow') { draft.rows.push({ name: '', deck: '', w: '', l: '' }); render(); panel.querySelector(`[data-i="${draft.rows.length - 1}"] input`).focus(); }
    else if (t.id === 'add4') { for (let i = 0; i < 4; i++) draft.rows.push({ name: '', deck: '', w: '', l: '' }); render(); }
    else if (d.del !== undefined) { draft.rows.splice(+d.del, 1); render(); }
    else if (t.id === 'addWin') { draft.winners.push({ name: '', deck: '' }); render(); }
    else if (d.wdel !== undefined) { draft.winners.splice(+d.wdel, 1); render(); }
    else if (d.final !== undefined) { draft.final = d.final; refreshPreview(); }
    else if (t.id === 'addLocal') commitDraft();
    else if (t.id === 'resetDraft') { draft = newDraft(); render(); }
    else if (t.id === 'cancelEdit') { editing = null; draft = newDraft(); setTab('locals'); }
    else if (d.ls) { listSeason = d.ls; render(); }
    else if (d.edit) startEdit(d.edit);
    else if (d.ldel) { if (await ask(`Local vom ${fdate(d.ldel)} wirklich löschen?`)) { D.seasons[listSeason] = D.seasons[listSeason].filter(l => l.date !== d.ldel); changed('Local gelöscht. Jetzt unten speichern.'); render(); } }
    else if (t.id === 'addPlayer') { const n = $('#npName').value.trim(); if (!n) return toast('Bitte einen Namen eingeben.'); if (findPlayer(n)) return toast('Diesen Spieler gibt es schon.'); const id = ensurePlayer(n); D.players[id].tag = $('#npTag').value.trim(); changed(`${n} hinzugefügt.`); render(); }
    else if (d.pdel) { if (await ask(`${D.players[d.pdel].name} löschen?`)) { delete D.players[d.pdel]; changed(); render(); } }
    else if (t.id === 'addSeason') { const y = String($('#newSeason').value); if (!/^\d{4}$/.test(y)) return toast('Bitte ein Jahr eingeben.'); if (D.seasons[y]) return toast('Diese Saison gibt es schon.'); D.seasons[y] = []; changed(`Saison ${y} angelegt.`); render(); }
    else if (d.sc) { D.settings.scoring = d.sc; changed('Wertung geändert.'); render(); }
  });
  $('#save').addEventListener('click', save);
  $('#logout').addEventListener('click', async () => {
    if (dirty && !(await ask('Es gibt ungespeicherte Änderungen. Trotzdem abmelden?', 'Abmelden'))) return;
    try { localStorage.removeItem('ggs-token'); } catch {} dirty = false; location.reload();
  });
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
}

async function start() {
  $('#login').hidden = true; $('#app').hidden = false;
  setStatus('Lade Daten…');
  try { await load(); } catch (e) { $('#app').hidden = true; $('#login').hidden = false; $('#loginErr').textContent = e.message; return; }
  setStatus(DEMO ? 'Demo Modus: Änderungen werden nicht gespeichert' : 'Alles gespeichert');
  fillLists(); bind(); render();
}

/* Anmeldung */
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('#loginBtn'); btn.disabled = true; $('#loginErr').textContent = '';
  token = $('#token').value.trim();
  try {
    const repo = await gh('');
    if (!repo.permissions?.push) throw new Error('Dieser Schlüssel hat kein Schreibrecht für das Repository.');
    try { if ($('#remember').checked) localStorage.setItem('ggs-token', token); } catch {}
    $('#token').value = '';
    start();
  } catch (err) { $('#loginErr').textContent = err.message; token = null; }
  btn.disabled = false;
});

if (DEMO) { start(); }
else {
  try { token = localStorage.getItem('ggs-token'); } catch {}
  if (token) start(); else $('#login').hidden = false;
}
}
