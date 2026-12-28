{
const D = window.DATA;
const V = document.getElementById('view');
const MAIN = document.getElementById('main');
const SYR = document.getElementById('syr'), SPV = document.getElementById('spv'), SNX = document.getElementById('snx');
const MB = document.getElementById('mb'), MORE = document.getElementById('more');
const SEASONS = Object.keys(D.seasons).sort();
const MON = ['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];
const MONL = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const RM = matchMedia('(prefers-reduced-motion: reduce)');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => String(Math.round(n * 100) / 100).replace('.', ',');
const pd = s => { const [y,m,d] = s.split('-').map(Number); return {y, m, d}; };
const fdate = s => { const {d,m} = pd(s); return `${d}. ${MON[m-1]}`; };
const fdateL = s => { const {y,m,d} = pd(s); return `${d}. ${MONL[m-1]} ${y}`; };
const P = id => D.players[id] || { name: id, tag: '' };
const tag = id => P(id).tag ? `<span class="tg">${esc(P(id).tag)}</span>` : '';
const plink = id => `<a href="#spieler-${esc(id)}" data-vtn>${esc(P(id).name)}</a>${tag(id)}`;

let season = D.currentSeason;
let sort = { key: 'pts', dir: -1 };

/* Sieger eines Locals bestimmen */
function winnersOf(l) {
  if (l.winners) return l.winners;
  const st = l.standings || [];
  if (!st.length) return [];
  if (l.final) {
    const f = st.find(s => s.p === l.final);
    return [{ p: l.final, deck: f ? f.deck : '' }];
  }
  const best = Math.max(...st.map(s => s.w));
  return st.filter(s => s.w === best).map(s => ({ p: s.p, deck: s.deck }));
}
const countOf = l => l.players || (l.standings ? l.standings.length : 0);
/* Punkte pro Sieger.
   "spieler": 1 Punkt pro Teilnehmer, bei geteiltem Sieg aufgeteilt
   "siege":   alte Wertung, Einzelsieg 1 Punkt, geteilter Sieg 0,5 Punkte */
const MODE = D.settings.scoring || 'spieler';
const ptsOf = l => {
  const n = winnersOf(l).length || 1;
  if (MODE === 'siege') return n === 1 ? D.settings.soloWinPoints : D.settings.sharedWinPoints;
  return countOf(l) / n;
};
const RULE = MODE === 'siege'
  ? `Einzelsieg ${num(D.settings.soloWinPoints)} Punkt, geteilter Sieg (Final nicht gespielt) ${num(D.settings.sharedWinPoints)} Punkte.`
  : 'Pro Teilnehmer gibt es 1 Punkt für den Sieger. Bei einem geteilten Sieg (Final nicht gespielt) werden die Punkte aufgeteilt.';

/* Saisonstatistik berechnen (zwischengespeichert) */
const cache = {};
function stats(se) {
  if (cache[se]) return cache[se];
  const L = [...(D.seasons[se] || [])].sort((a,b) => a.date.localeCompare(b.date));
  const pl = {}, dk = {};
  const get = id => pl[id] ||= { id, pts: 0, solo: 0, shared: 0, wins: [], decks: {}, att: 0, w: 0, l: 0 };
  const deck = n => dk[n] ||= { name: n, pts: 0, wins: 0, by: {}, played: 0 };
  let total = 0;
  for (const l of L) {
    total += countOf(l);
    const W = winnersOf(l), pts = ptsOf(l);
    for (const x of W) {
      const p = get(x.p);
      p.pts += pts; W.length === 1 ? p.solo++ : p.shared++;
      p.wins.push({ date: l.date, deck: x.deck, shared: W.length > 1, players: countOf(l) });
      p.decks[x.deck] = (p.decks[x.deck] || 0) + 1;
      const d = deck(x.deck); d.pts += pts; d.wins++; d.by[x.p] = 1;
    }
    for (const s of (l.standings || [])) {
      const p = get(s.p); p.att++; p.w += s.w; p.l += s.l;
      if (s.deck) deck(s.deck).played++;
    }
  }
  const players = Object.values(pl).sort((a,b) => b.pts - a.pts || b.solo - a.solo || P(a.id).name.localeCompare(P(b.id).name));
  let r = 0; players.forEach((p,i) => { if (i === 0 || p.pts !== players[i-1].pts) r = i + 1; p.rank = r; });
  const decks = Object.values(dk).sort((a,b) => b.pts - a.pts || b.played - a.played || a.name.localeCompare(b.name));
  return cache[se] = { L, players, decks, total, hasSt: L.some(l => l.standings), winners: players.filter(p => p.pts > 0).length, shared: L.filter(l => winnersOf(l).length > 1).length };
}

const empty = t => `<div class="empty">${t}</div>`;
const cnt = (v, txt) => `<b data-count="${esc(v)}">${esc(v)}</b>`;
const bars = (items, max) => items.map(d => `<div class="bar"><div class="l"><span>${esc(d.name)}</span><b>${num(d.pts)}</b></div><div class="t"><div class="f" style="width:${max ? d.pts / max * 100 : 0}%"></div></div></div>`).join('');
const kick = t => `<div class="kick">${t}</div>`;

/* Ziegenbild für die Top Deck Box */
const GOAT = '<img class="goat" src="img/goat.webp" width="160" height="160" alt="">';

/* Ansichten */
const views = {
  home() {
    const s = stats(season);
    const head = `<div class="hero"><div>${kick(`Carab Goat Format Locals ${esc(season)}`)}<h1>Saison ${esc(season)}</h1>
      <div class="stats"><div>${cnt(s.L.length)}Locals</div><div>${cnt(s.total)}Spieler</div><div>${cnt(s.winners)}verschiedene Sieger</div><div>${cnt(s.shared)}geteilte Siege</div></div></div>
      <img src="img/logo.svg" width="190" height="190" alt="Goat Gang Logo"></div>`;
    if (!s.L.length) return { title: `Saison ${season}`, html: head + `<div style="margin-top:32px">${empty('Diese Saison hat noch keine Locals. Sobald das erste Resultat eingetragen ist, erscheint hier die Rangliste.')}</div>${ggpBand()}` };
    const [p1, p2, p3] = s.players;
    const rest = s.players.slice(3, 10);
    const last = s.L[s.L.length - 1], lw = winnersOf(last);
    const big = [...s.L].sort((a,b) => countOf(b) - countOf(a))[0], bw = winnersOf(big);
    const td = s.decks[0];
    const row = (p, pl) => p ? `<a class="pod" href="#spieler-${esc(p.id)}" data-vt><span class="d pr">${pl}</span><span class="pn"><b data-vtn>${esc(P(p.id).name)}</b><small>${esc(P(p.id).tag)}</small></span><span class="d pp">${num(p.pts)}</span></a>` : '';
    const g = D.ggp;
    return { title: `Saison ${season}`, html: head + `
      <div class="bento">
        <section class="tile t-top">
          <div class="tl">Spitze der Rangliste</div>
          <a class="champ" href="#spieler-${esc(p1.id)}" data-vt><span class="d cr">1</span><span class="cn"><b data-vtn>${esc(P(p1.id).name)}</b><small>${esc(P(p1.id).tag)}</small></span><span class="cp"><span class="d" data-count="${num(p1.pts)}">${num(p1.pts)}</span><small>Punkte · ${p1.solo} Einzelsiege, ${p1.shared} geteilt</small></span></a>
          ${row(p2, '2')}${row(p3, '3')}
          <div class="tlinks"><a class="more" href="#rangliste">Ganze Rangliste →</a><a class="more" href="#regeln">So funktioniert die Wertung →</a></div>
        </section>
        <a class="tile t-last" href="#local-${last.date}" data-vt><div class="tl">Letztes Local</div><div class="big d" data-count="${countOf(last)}">${countOf(last)}</div><div class="sub">Spieler am <span data-vtn>${fdateL(last.date)}</span></div><div class="win">${lw.map(w => `${esc(P(w.p).name)} <span class="tg">${esc(w.deck)}</span>`).join('<br>')}</div></a>
        <a class="tile t-big" href="#local-${big.date}" data-vt><div class="tl">Grösstes Local</div><div class="big d" data-count="${countOf(big)}">${countOf(big)}</div><div class="sub">Spieler am <span data-vtn>${fdateL(big.date)}</span></div><div class="win">${bw.map(w => `${esc(P(w.p).name)} <span class="tg">${esc(w.deck)}</span>`).join('<br>')}</div></a>
        <a class="tile t-deck" href="#decks"><div class="dh"><div class="tl">Top Deck</div>${GOAT}</div><div class="dn">${esc(td.name)}</div><div class="sub"><span class="d">${num(td.pts)}</span> Punkte · ${td.wins} Siege</div></a>
        <a class="tile t-ggp" href="#ggp"><div class="tl">${esc(g.date) || 'Datum folgt'}</div><div class="dn">${esc(g.title)}</div>${g.wip !== false ? '<span class="wip sm">In Arbeit</span>' : ''}</a>
        <section class="tile t-rank"><div class="tl">Rangliste 4 bis ${3 + rest.length}</div>
          <table><tbody>${rest.map(p => `<tr class="link" data-go="spieler-${esc(p.id)}"><td class="n">${p.rank}</td><td class="name">${plink(p.id)}</td><td class="num">${num(p.pts)}</td></tr>`).join('')}</tbody></table>
          <a class="more" href="#rangliste">Alle ${s.players.length} Spieler →</a></section>
        <section class="tile t-decks"><div class="tl">Decks nach Punkten</div>${bars(s.decks.slice(0,5), td.pts)}<a class="more" href="#decks">Alle Decks →</a></section>
        <section class="tile t-locals"><div class="tl">Letzte Locals</div>
          <div class="swipe" tabindex="0" aria-label="Letzte Locals, seitlich scrollbar">${s.L.slice(-6).reverse().map(l => { const W = winnersOf(l); return `<a class="lc" href="#local-${l.date}" data-vt><span class="ld" data-vtn>${fdate(l.date)}</span><span class="d lp">${countOf(l)}</span><span class="lw">${W.map(w => esc(P(w.p).name)).join(' & ')}</span><span class="tg" style="margin:0">${W.map(w => esc(w.deck)).join(' & ')}</span></a>`; }).join('')}</div>
          <a class="more" href="#locals">Alle Locals →</a></section>
      </div>` };
  },

  rangliste() {
    const s = stats(season);
    if (!s.L.length) return { title: 'Rangliste', html: `${kick(`Saison ${esc(season)}`)}<h1>Rangliste</h1>${empty('Noch keine Resultate in dieser Saison.')}` };
    const cols = [['name','Spieler',''],['solo','Einzel','num'],['shared','Geteilt','num'], ...(s.hasSt ? [['att','Teiln.','num'],['w','Siege','num']] : []), ['pts','Punkte','num']];
    const val = (p,k) => k === 'name' ? P(p.id).name.toLowerCase() : p[k];
    const rows = s.players.filter(p => p.pts > 0 || p.att).sort((a,b) => {
      const x = val(a,sort.key), y = val(b,sort.key);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir || a.rank - b.rank;
    });
    const th = ([k,l,c]) => `<th class="${c}" ${sort.key === k ? `aria-sort="${sort.dir < 0 ? 'descending' : 'ascending'}"` : ''}><button type="button" data-sort="${k}">${l}</button></th>`;
    return { title: 'Rangliste', html: `${kick(`Saison ${esc(season)}`)}<h1>Rangliste</h1><h2>Punkte</h2>
      <div class="scroll${s.hasSt ? '' : ' fit'}"><table><thead><tr><th>#</th>${cols.map(th).join('')}</tr></thead><tbody>
      ${rows.map(p => `<tr class="link" data-go="spieler-${esc(p.id)}"><td class="n">${p.rank}</td><td class="name">${plink(p.id)}</td><td class="num">${p.solo}</td><td class="num">${p.shared}</td>${s.hasSt ? `<td class="num">${p.att}</td><td class="num">${p.w}:${p.l}</td>` : ''}<td class="num">${num(p.pts)}</td></tr>`).join('')}
      </tbody></table></div><p class="note">Spaltentitel antippen zum Sortieren. ${RULE}</p>` };
  },

  locals() {
    const s = stats(season);
    if (!s.L.length) return { title: 'Locals', html: `${kick(`Saison ${esc(season)}`)}<h1>Locals</h1>${empty('Noch keine Locals in dieser Saison.')}` };
    const by = {};
    for (const l of [...s.L].reverse()) (by[pd(l.date).m] ||= []).push(l);
    return { title: 'Locals', html: `${kick(`Saison ${esc(season)} · ${s.L.length} Locals`)}<h1>Locals</h1>` +
      Object.keys(by).sort((a,b) => b - a).map(m => `<section><h2>${MONL[m-1]}</h2>${by[m].map(localRow).join('')}</section>`).join('') +
      `<p class="note">Zahl rechts: Anzahl Spieler</p>` };
  },

  local(date) {
    const l = Object.values(D.seasons).flat().find(x => x.date === date);
    if (!l) return notFound();
    season = String(pd(date).y);
    const W = winnersOf(l);
    const st = [...(l.standings || [])].sort((a,b) => b.w - a.w || a.l - b.l);
    return { title: fdateL(date), html: `${backLink('locals')}${kick('Carab Goat Format Locals')}<h1 class="vt-h">${fdateL(date)}</h1>
      <div class="stats"><div>${cnt(countOf(l))}Spieler</div><div><b>${num(ptsOf(l))}</b>${W.length > 1 ? 'Punkte pro Sieger' : (ptsOf(l) === 1 ? 'Punkt' : 'Punkte')}</div></div>
      <h2>${W.length > 1 ? 'Geteilter Sieg' : 'Sieger'}</h2>
      <table><tbody>${W.map(w => `<tr class="link" data-go="spieler-${esc(w.p)}"><td>${plink(w.p)}</td><td class="muted num" style="font-family:inherit;font-weight:400;font-size:inherit">${esc(w.deck)}</td></tr>`).join('')}</tbody></table>
      ${st.length ? `<h2>Tabelle</h2><div class="scroll stack"><table><thead><tr><th>#</th><th>Spieler</th><th class="num">Resultat</th><th>Deck</th></tr></thead><tbody>${st.map((x,i) => `<tr><td class="n">${i+1}</td><td>${plink(x.p)}</td><td class="num">${x.w}:${x.l}</td><td class="sub muted">${esc(x.deck)}</td></tr>`).join('')}</tbody></table></div>`
        : `<p class="note">Für dieses Local sind nur die Sieger erfasst.</p>`}` };
  },

  spieler() {
    const s = stats(season);
    if (!s.players.length) return { title: 'Spieler', html: `${kick(`Saison ${esc(season)}`)}<h1>Spieler</h1>${empty('Noch keine Spieler in dieser Saison.')}` };
    return { title: 'Spieler', html: `${kick(`Saison ${esc(season)}`)}<h1>Spieler</h1><h2>${s.players.length} Spieler</h2>
      <div class="search"><label class="sr" for="q">Spieler suchen</label><input id="q" type="search" placeholder="Name oder Gamertag suchen" autocomplete="off" enterkeyhint="search"><span class="muted" id="qn" aria-live="polite"></span></div>
      <div class="pcards" id="pc">` +
      s.players.map(p => `<a class="pcard" href="#spieler-${esc(p.id)}" data-vt data-q="${esc((P(p.id).name + ' ' + P(p.id).tag).toLowerCase())}"><div class="nm" data-vtn>${esc(P(p.id).name)}</div><div class="tgl">${esc(P(p.id).tag)}</div>
        <div class="row"><span>${p.solo + p.shared} Siege · ${Object.keys(p.decks).length} Decks</span><b>${num(p.pts)}</b></div></a>`).join('') + '</div>' };
  },

  profil(id) {
    if (!D.players[id]) return notFound();
    const s = stats(season), p = s.players.find(x => x.id === id);
    const seasons = Object.keys(D.seasons).map(se => ({ se, p: stats(se).players.find(x => x.id === id) })).filter(x => x.p);
    const dl = p ? Object.entries(p.decks).sort((a,b) => b[1] - a[1]) : [];
    return { title: P(id).name, html: `${backLink('spieler')}${kick(esc(P(id).tag) || 'Spieler')}<h1 class="vt-h">${esc(P(id).name)}</h1>
      ${p ? `<div class="stats"><div><b>${p.rank}.</b>Rang ${esc(season)}</div><div><b data-count="${num(p.pts)}">${num(p.pts)}</b>Punkte</div><div>${cnt(p.solo)}Einzelsiege</div><div>${cnt(p.shared)}geteilt</div>${p.att ? `<div><b>${p.w}:${p.l}</b>Matches</div>` : ''}</div>
      <div class="grid2"><section><h2>Siege</h2><table><tbody>${[...p.wins].reverse().map(w => `<tr class="link" data-go="local-${w.date}"><td class="datecol"><a href="#local-${w.date}">${fdate(w.date)}</a></td><td>${esc(w.deck)}${w.shared ? ' <span class="tg">geteilt</span>' : ''}</td><td class="num">${w.players}</td></tr>`).join('') || '<tr><td class="muted">Noch kein Sieg</td></tr>'}</tbody></table><p class="note">Zahl rechts: Anzahl Spieler</p></section>
      <section><h2>Siegerdecks</h2><div class="chips">${dl.map(([d,c]) => `<span class="chip">${esc(d)}<b>${c}</b></span>`).join('') || '<span class="muted">Keine</span>'}</div>
      ${seasons.length > 1 ? `<h2>Saisons</h2><table><tbody>${seasons.map(x => `<tr><td>${esc(x.se)}</td><td class="muted">${x.p.rank}. Rang</td><td class="num">${num(x.p.pts)}</td></tr>`).join('')}</tbody></table>` : ''}</section></div>`
      : empty(`Keine Resultate in der Saison ${esc(season)}.`)}` };
  },

  decks() {
    const s = stats(season);
    if (!s.decks.length) return { title: 'Decks', html: `${kick(`Saison ${esc(season)}`)}<h1>Decks</h1>${empty('Noch keine Decks in dieser Saison.')}` };
    const chaos = s.decks.filter(d => /chaos/i.test(d.name)).reduce((a,d) => a + d.pts, 0);
    const crea = s.players.map(p => ({ p, n: Object.keys(p.decks).length })).sort((a,b) => b.n - a.n)[0];
    return { title: 'Decks', html: `${kick(`Saison ${esc(season)}`)}<h1>Decks</h1>
      <div class="grid2"><section><h2>Punkte nach Deck</h2>${bars(s.decks.filter(d => d.pts), s.decks[0].pts)}</section>
      <section><h2>Übersicht</h2>
        <div class="fact"><b>Verschiedene Siegerdecks</b><span>${s.decks.filter(d => d.wins).length}</span></div>
        <div class="fact"><b>Chaos Varianten gesamt</b><span>${num(chaos)} Punkte</span></div>
        ${crea ? `<div class="fact"><b>Meiste verschiedene Decks</b><span>${esc(P(crea.p.id).name)}, ${crea.n} Decks</span></div>` : ''}
        <h2>Alle Decks</h2><div class="stack"><table><thead><tr><th>Deck</th><th class="num">Siege</th>${s.hasSt ? '<th class="num">Gespielt</th>' : ''}<th>Gewonnen von</th></tr></thead><tbody>
        ${s.decks.map(d => `<tr><td>${esc(d.name)}</td><td class="num">${d.wins}</td>${s.hasSt ? `<td class="num">${d.played}</td>` : ''}<td class="sub muted">${Object.keys(d.by).map(id => esc(P(id).name)).join(', ')}</td></tr>`).join('')}</tbody></table></div>
      </section></div>` };
  },

  regeln() {
    const ex = MODE === 'siege'
      ? [['Einzelsieg', `${num(D.settings.soloWinPoints)} Punkt`], ['Geteilter Sieg', `${num(D.settings.sharedWinPoints)} Punkte pro Sieger`]]
      : [['10 Spieler, ein Sieger', '10 Punkte'], ['24 Spieler, ein Sieger', '24 Punkte'], ['15 Spieler, zwei Sieger', '7,5 Punkte pro Sieger'], ['11 Spieler, zwei Sieger', '5,5 Punkte pro Sieger']];
    return { title: 'Regeln', html: `${kick('Carab Goat Format Locals')}<h1>Regeln</h1>
      <section><h2>Punkte</h2>
      ${MODE === 'siege'
        ? `<p>Ein Einzelsieg gibt ${num(D.settings.soloWinPoints)} Punkt. Teilen sich zwei Spieler den Sieg, bekommt jeder ${num(D.settings.sharedWinPoints)} Punkte.</p>`
        : `<p>Pro Spieler, der an einem Local teilnimmt, gibt es 1 Punkt. Diese Punkte gehen an den Sieger. Je mehr Spieler, desto mehr ist ein Sieg wert.</p>
           <p>Teilen sich zwei Spieler den Sieg, werden die Punkte gleichmässig aufgeteilt.</p>`}
      <table class="ex"><thead><tr><th>Beispiel</th><th class="num">Punkte</th></tr></thead><tbody>${ex.map(([k,v]) => `<tr><td>${k}</td><td class="num rl">${v}</td></tr>`).join('')}</tbody></table></section>
      <section><h2>Turnierablauf</h2>
      <p>Jedes Local wird im Carab mit 3 Runden Schweizer System gespielt. Mehr Runden sind aus Zeitgründen nicht möglich.</p>
      <p>Haben nach 3 Runden zwei Spieler gleich viele Siege, wird das Final im Bourbaki gespielt. Der Gewinner des Finals bekommt alle Punkte.</p>
      <p>Wird das Final nicht gespielt, gilt es als geteilter Sieg und die Punkte werden aufgeteilt. Wer das Final spielt, kann also die vollen Punkte holen.</p></section>
      <section><h2>Rangliste</h2>
      <p>Die Punkte aller Locals einer Saison werden zusammengezählt. Eine Saison ist ein Kalenderjahr.</p>
      <p>Bei gleich vielen Punkten teilen sich die Spieler den Rang.</p></section>
      <section><h2>Decks</h2>
      <p>Die Deckstatistik zählt gleich wie die Spielerwertung: Das Siegerdeck bekommt die Punkte des Siegers.</p></section>` };
  },

  ggp() {
    const g = D.ggp, tba = 'Wird bekanntgegeben';
    const rows = [['Datum', g.date], ['Zeit', g.time], ['Ort', g.location], ['Startgeld', g.fee], ['Format', g.format], ['Preise', g.prizes]];
    const spots = g.maxPlayers ? `${g.registered} von ${g.maxPlayers} Plätzen belegt` : `${g.registered} angemeldet`;
    return { title: g.title, html: `<div class="hero"><div>${kick('Carab Goat Format')}<h1>${esc(g.title)}</h1>
      ${g.wip !== false ? `<div style="margin-top:18px"><span class="wip">In Arbeit</span></div><p class="wipnote">Datum, Ort und Anmeldung werden noch geplant. Alle Infos erscheinen hier, sobald sie feststehen.</p>` : ''}
      ${g.registrationUrl ? `<div class="stats"><div>${cnt(g.registered)}${g.maxPlayers ? `von ${g.maxPlayers} Plätzen` : 'Anmeldungen'}</div></div>` : ''}</div><img src="img/logo.svg" width="190" height="190" alt="Goat Gang Logo"></div>
      <h2>Infos</h2><div class="info">${rows.map(([k,v]) => `<div><b>${k}</b><span class="${v ? '' : 'muted'}">${esc(v || tba)}</span></div>`).join('')}</div>
      <h2>Regeln</h2>${g.rules.length ? `<table><tbody>${g.rules.map(r => `<tr><td>${esc(r)}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${tba}</p>`}
      <h2>Anmeldung</h2>${g.registrationUrl ? `<p class="muted">${spots}</p><a class="btn" href="${esc(g.registrationUrl)}" target="_blank" rel="noopener">Jetzt anmelden</a>` : `<p class="muted">Die Anmeldung öffnet bald.</p><span class="btn off" aria-disabled="true">Anmeldung noch nicht offen</span>`}` };
  }
};

function notFound() { return { title: 'Nicht gefunden', html: `<h1>Nicht gefunden</h1><p class="muted">Diese Seite gibt es nicht.</p><a class="more" href="#">← Zur Übersicht</a>` }; }

function localRow(l) {
  const W = winnersOf(l);
  return `<table><tbody><tr class="link" data-go="local-${l.date}"><td class="datecol"><a href="#local-${l.date}" data-vtn>${fdate(l.date)}</a></td>
    <td>${W.map(w => `${esc(P(w.p).name)} <span class="tg" style="margin-left:4px">${esc(w.deck)}</span>`).join('<br>')}${W.length > 1 ? '<div class="tg" style="margin-left:0">geteilter Sieg</div>' : ''}</td>
    <td class="num">${countOf(l)}</td></tr></tbody></table>`;
}

function ggpBand() {
  const g = D.ggp;
  return `<a class="band" href="#ggp"><div><div class="kick">${esc(g.date) || 'Datum folgt'}</div><div class="t">${esc(g.title)}</div>${D.ggp.wip !== false ? '<div style="margin-top:12px"><span class="wip">In Arbeit</span></div>' : ''}</div><span class="btn">${g.registrationUrl ? 'Zur Anmeldung' : 'Infos'}</span></a>`;
}

/* Zahlen kurz hochzählen */
function countUp() {
  if (RM.matches) return;
  V.querySelectorAll('[data-count]').forEach(el => {
    const raw = el.dataset.count, target = parseFloat(raw.replace(',', '.'));
    if (!isFinite(target) || target === 0) return;
    const dec = raw.includes(',') ? 1 : 0, t0 = performance.now(), dur = 600;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3;
      el.textContent = (target * e).toFixed(dec).replace('.', ',');
      if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
    };
    requestAnimationFrame(step);
  });
}

/* Routing über den Hash: #rangliste, #local-2026-01-02, #spieler-martin */
let first = true;
/* Zurück Link: führt dorthin, wo man herkam (z.B. Übersicht), sonst zur Liste */
let prevHash = null, curHash = location.hash;
const NAMES = { '': 'zur Übersicht', home: 'zur Übersicht', rangliste: 'zur Rangliste', locals: 'zu den Locals', spieler: 'zu den Spielern', decks: 'zu den Decks', ggp: 'zum GGP', regeln: 'zu den Regeln' };
function backLink(defHash) {
  const p = prevHash == null ? null : prevHash.replace(/^#/, '');
  let href = '#' + defHash, label = NAMES[defHash];
  if (p !== null && p !== location.hash.slice(1)) {
    href = '#' + p;
    if (p.startsWith('spieler-')) label = 'zu ' + P(p.slice(8)).name;
    else if (p.startsWith('local-')) label = 'zum ' + fdateL(p.slice(6));
    else label = NAMES[p] || label;
  }
  const home = href === '#' ? '' : '<a class="more" href="#">Übersicht</a>';
  return `<div class="backs"><a class="more" href="${esc(href)}">← Zurück ${esc(label)}</a>${home}</div>`;
}
addEventListener('hashchange', () => { prevHash = curHash; curHash = location.hash; }, true);
function render(keep) {
  const h = decodeURIComponent(location.hash.slice(1));
  let r, v = h || 'home';
  if (h.startsWith('local-')) { r = views.local(h.slice(6)); v = 'locals'; }
  else if (h.startsWith('spieler-')) { r = views.profil(h.slice(8)); v = 'spieler'; }
  else if (views[v] && v !== 'local' && v !== 'profil') r = views[v]();
  else { r = notFound(); v = ''; }
  const swap = () => {
    V.innerHTML = r.html;
    V.style.animation = 'none'; V.offsetHeight; V.style.animation = '';
    syncSeason();
    document.title = v === 'home' ? 'Goat Gang' : `${r.title} · Goat Gang`;
    document.querySelectorAll('#nav a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    MB.classList.toggle('cur', !!MORE.querySelector('[aria-current]'));
    closeMore();
    if (keep) { countUp(); return; }
    window.scrollTo(0, 0);
    if (!first) V.querySelector('h1')?.setAttribute('tabindex', '-1'), V.querySelector('h1')?.focus({ preventScroll: true });
    first = false;
    countUp();
  };
  if (document.startViewTransition && !RM.matches && !first && !keep) document.startViewTransition(swap); else swap();
}

function syncSeason() {
  const i = SEASONS.indexOf(season);
  SYR.textContent = season;
  SPV.setAttribute('aria-disabled', i <= 0);
  SNX.setAttribute('aria-disabled', i >= SEASONS.length - 1);
}
function stepSeason(d) {
  const i = SEASONS.indexOf(season) + d;
  if (i < 0 || i >= SEASONS.length) return;
  season = SEASONS[i];
  if (location.hash.startsWith('#local-')) location.hash = 'locals'; else render(true);
}
SPV.addEventListener('click', () => stepSeason(-1));
SNX.addEventListener('click', () => stepSeason(1));

function closeMore() { MORE.classList.remove('on'); MB.setAttribute('aria-expanded', 'false'); }
MB.addEventListener('click', e => {
  e.stopPropagation();
  const on = !MORE.classList.contains('on');
  MORE.classList.toggle('on', on); MB.setAttribute('aria-expanded', on);
  if (on) MORE.querySelector('a')?.focus();
});
document.addEventListener('click', e => { if (!e.target.closest('#more')) closeMore(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && MORE.classList.contains('on')) { closeMore(); MB.focus(); } });

V.addEventListener('click', e => {
  const sb = e.target.closest('[data-sort]');
  if (sb) {
    const k = sb.dataset.sort;
    sort = sort.key === k ? { key: k, dir: -sort.dir } : { key: k, dir: k === 'name' ? 1 : -1 };
    render(true); V.querySelector(`[data-sort="${k}"]`)?.focus();
    return;
  }
  if (e.target.closest('a,button,input')) return;
  const tr = e.target.closest('[data-go]');
  if (tr) location.hash = tr.dataset.go;
});
V.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  V.querySelectorAll('#pc .pcard').forEach(c => { const ok = c.dataset.q.includes(q); c.hidden = !ok; n += ok; });
  document.getElementById('qn').textContent = q ? `${n} gefunden` : '';
});
document.getElementById('frule').textContent = RULE;

/* Gemeinsamer Übergang: angeklickter Name fliegt in den Seitentitel */
function markVT(src) {
  document.querySelectorAll('[style*="view-transition-name"]').forEach(el => el.style.viewTransitionName = '');
  if (!src || RM.matches || !document.startViewTransition) return;
  const el = src.matches('[data-vtn]') ? src : src.querySelector('[data-vtn]');
  if (el) { document.querySelectorAll('.vt-h').forEach(h => h.style.viewTransitionName = 'none'); el.style.viewTransitionName = 'vt-title'; }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-vt],[data-go],a[data-vtn]');
  if (t) markVT(t.matches('[data-go]') ? t : t);
}, true);

/* Weihnachtsmütze vom 1. Dezember bis 6. Januar */
{ const d = new Date(), m = d.getMonth(), day = d.getDate(); document.documentElement.classList.toggle('xmas', m === 11 || (m === 0 && day <= 6)); }


/* Schneefall im Hintergrund, nur in der Weihnachtszeit */
(function snow() {
  if (!document.documentElement.classList.contains('xmas')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.id = 'snow'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const x = c.getContext('2d');
  let W = 0, H = 0, dpr = 1, flakes = [];
  const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0 };
  function make(top) {
    const r = Math.random() * 1.6 + 0.6;
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r, vy: r * 0.22 + 0.12, vx: 0, ph: Math.random() * 6.28, a: Math.random() * 0.45 + 0.25 };
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, W * H / 14000));
    while (flakes.length < n) flakes.push(make(false));
    flakes.length = n;
  }
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now(), dt = Math.max(16, now - mouse.t);
    mouse.vx = (e.clientX - mouse.x) / dt; mouse.vy = (e.clientY - mouse.y) / dt;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = now;
  }, { passive: true });
  document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
  let last = performance.now(), run = true;
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { last = performance.now(); requestAnimationFrame(tick); } });
  const SEL = '.tile,.pcard,.golinks a,.lc,.band,.chip,table,.card,.drop';
  let boxEls = [], boxAt = 0;
  function rects() {
    const out = [];
    for (const el of boxEls) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < H && r.width > 0) out.push({ el, l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    return out;
  }
  function inside(rs, px, py) { for (const b of rs) if (px > b.l && px < b.r && py > b.t && py < b.b) return b; return null; }
  function tick(now) {
    if (!run) return;
    const dt = Math.min(50, now - last) / 16.67; last = now;
    const R = 110, fresh = now - mouse.t < 120;
    if (now - boxAt > 600) { boxEls = [...document.querySelectorAll(SEL)]; boxAt = now; }
    const rs = rects();
    x.clearRect(0, 0, W, H); x.fillStyle = '#fff';
    for (const f of flakes) {
      if (f.land) {
        const r = f.land.el.getBoundingClientRect();
        const lx = r.left + f.land.ox, ly = r.top - f.r;
        f.land.life -= 0.004 * dt;
        const near = (lx - mouse.x) ** 2 + (ly - mouse.y) ** 2 < 45 * 45;
        if (f.land.life <= 0 || !r.width || near || lx > r.right) {
          if (near) { f.x = lx; f.y = ly - 2; f.vx = mouse.vx * 2; f.vy = -0.6; delete f.land; }
          else { Object.assign(f, make(true)); delete f.land; }
        } else {
          x.globalAlpha = f.a * Math.min(1, f.land.life * 3); x.beginPath(); x.arc(lx, ly, f.r, 0, 6.283); x.fill();
        }
        continue;
      }
      const py = f.y;
      f.ph += 0.012 * dt;
      const dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < R * R) {
        const d = Math.sqrt(d2) || 1, k = (1 - d / R);
        f.vx += (dx / d) * k * 0.35 * dt;
        if (fresh) { f.vx += mouse.vx * k * 0.6 * dt; f.vy += mouse.vy * k * 0.3 * dt; }
      }
      f.vx *= Math.pow(0.95, dt);
      f.vy += ((f.r * 0.22 + 0.12) - f.vy) * 0.04 * dt;
      f.x += (f.vx + Math.sin(f.ph) * 0.25) * dt; f.y += f.vy * dt;
      if (f.y > H + 6) Object.assign(f, make(true));
      if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
      const hit = inside(rs, f.x, f.y);
      if (hit) {
        if (py <= hit.t && f.vy > 0 && Math.random() < 0.7) { f.land = { el: hit.el, ox: f.x - hit.l, life: 1 }; continue; }
        continue;
      }
      x.globalAlpha = f.a; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* LED Ticker mit den letzten Resultaten */
function ticker() {
  const T = document.getElementById('ticker');
  if (!T) return;
  const se = SEASONS.filter(x => (D.seasons[x] || []).length).pop();
  const L = se ? stats(se).L.slice(-10).reverse() : [];
  if (!L.length) { T.hidden = true; return; }
  const box = (c, t) => `<span class="tb ${c}">${t}</span>`;
  const item = l => `<span class="ti">${box('tdate', fdate(l.date))}${winnersOf(l).map(w => box('', esc(P(w.p).name)) + box('tdeck', esc(w.deck))).join('<span class="tamp">&amp;</span>')}${box('tcnt', countOf(l) + ' Spieler')}</span>`;
  const line = L.map(item).join('<span class="sep" aria-hidden="true"></span>') + '<span class="sep" aria-hidden="true"></span>';
  T.querySelector('.tk').innerHTML = `<span class="tr">${line}</span><span class="tr" aria-hidden="true">${line}</span>`;
  tickerMotion(T);
}

/* Ticker läuft von selbst und lässt sich mit Maus oder Finger anschieben.
   Nach dem Loslassen gleitet er mit Schwung weiter und läuft dann langsam wieder in die normale Geschwindigkeit über. */
function tickerMotion(T) {
  const tk = T.querySelector('.tk');
  const base = -0.04;   // normale Geschwindigkeit in Pixel pro Millisekunde (nach links)
  const tau = 900;      // wie lange der Schwung nachwirkt (ms)
  let x = 0, half = 0, v = base, hover = false, afterDrag = false, drag = null, dragEnd = 0, last = performance.now();
  const measure = () => { half = tk.firstElementChild.getBoundingClientRect().width; };
  const wrap = () => { if (half) { x %= half; if (x > 0) x -= half; } };
  const paint = () => { tk.style.transform = `translate3d(${x}px,0,0)`; };
  measure(); addEventListener('resize', measure);
  const loop = t => {
    const dt = Math.min(64, t - last); last = t;
    if (!drag) {
      const target = RM.matches ? 0 : base;
      v = target + (v - target) * Math.exp(-dt / tau);
      if (v) { x += v * dt; wrap(); paint(); }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  T.addEventListener('pointerdown', e => {
    drag = { start: e.clientX, x0: x, id: e.pointerId, lx: e.clientX, lt: e.timeStamp, vel: 0 };
    T.setPointerCapture(e.pointerId); T.classList.add('dragging');
  });
  T.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dt = e.timeStamp - drag.lt;
    if (dt > 0) drag.vel = drag.vel * 0.6 + ((e.clientX - drag.lx) / dt) * 0.4;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
    x = drag.x0 + (e.clientX - drag.start); wrap(); paint();
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const still = e.timeStamp - drag.lt > 80;           // kurz angehalten vor dem Loslassen: kein Schwung
    v = still ? 0 : Math.max(-4, Math.min(4, drag.vel));
    drag = null; afterDrag = true; dragEnd = performance.now(); T.classList.remove('dragging');
  };
  T.addEventListener('pointerup', end); T.addEventListener('pointercancel', end);
  /* Tastatur: Pfeiltasten geben einen Schubs */
  T.tabIndex = 0;
  T.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); v = e.key === 'ArrowLeft' ? 1.2 : -1.2; afterDrag = true;
  });
}
ticker();

/* Kopfzeile kompakt beim Scrollen, Tab Leiste unten blendet beim Runterscrollen aus */
{
  let lastY = scrollY, ticking = false;
  const upd = () => {
    const y = scrollY, down = y > lastY;
    document.body.classList.toggle('compact', y > 80);
    const atBottom = innerHeight + y >= document.documentElement.scrollHeight - 40;
    document.body.classList.toggle('hidebar', down && y > 160 && !atBottom && !MORE.classList.contains('on'));
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
}

addEventListener('hashchange', () => render());
render();
}
