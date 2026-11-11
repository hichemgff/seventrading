/* La synchro Tradovate de bout en bout, avec la VRAIE extension chargée dans
 * Chromium (extension/tradovate-minotor, --load-extension) : le crochet dans la
 * page Tradovate, le pont, le service worker, le relais dans l'onglet Minotor, et
 * le module de Minotor (outils/tradovate/sync.js) dans index.html.
 *
 * Rien ne sort vers Tradovate : trader.tradovate.com est une page simulée (routée,
 * avec une CSP comme la vraie), ses sockets sont simulées par Playwright
 * (routeWebSocket : jamais de connexion au vrai serveur ; ce que la page y envoie est
 * gardé — depuis la 0.8, l'extension n'y envoie rien), et
 * le test pose les trames, au format de Tradovate, sur la vraie socket enveloppée
 * par le crochet. minotortrading.com est routé vers l'index.html du dépôt.
 *
 * Le parcours : l'extension détectée par Minotor ; l'instantané de Tradovate ; le
 * compte vu, relié depuis Mon profil (la liste de choix maison) ; le trade du jour
 * qui arrive ; un trade en direct (le délai) ; le worker ARRÊTÉ pour de bon comme
 * Chrome le fait après 30 s sans activité, puis un trade (il doit passer : c'était
 * le défaut de la v0.1) ; la socket du marché jamais lue ; la synchro en pause puis
 * reprise ; l'onglet Minotor fermé, puis rouvert ; le popup ; l'historique (le relevé Performance) ; et depuis la
 * 0.5, la position ouverte jusqu'à l'horloge du Mode Trading, et le solde d'un financé qui baisse sans trade (le payout
 * détecté) ; depuis la 0.8, rien n'est envoyé à Tradovate, et le relevé vu par « Aller » (HTML) range les séances
 * passées.
 *
 *   node outils/tests/tvxe2e.mjs 1440 900
 */
import { chromium } from 'playwright';
import fs from 'fs'; import os from 'os'; import path from 'path'; import crypto from 'crypto';
import { execFileSync } from 'child_process';
import { S, empireGros } from './base.mjs';

const RACINE = path.resolve(S, '../..');
const EXT = path.join(RACINE, 'extension', 'tradovate-minotor');
const INDEX = path.join(RACINE, 'index.html');
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900);
let ko = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m); if (!c) { ko++; process.exitCode = 1; } };
const pause = ms => new Promise(r => setTimeout(r, ms));
async function attendre(fn, ms, pas) { const t0 = Date.now(); for (;;) { let v; try { v = await fn(); } catch (e) { v = null; } if (v) return v; if (Date.now() - t0 > ms) return null; await pause(pas || 100); } }

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tvx-e2e-'));
const ctx = await chromium.launchPersistentContext(dir, {
  executablePath: '/opt/pw-browsers/chromium', headless: true, viewport: { width: W, height: H },
  args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT,
         '--host-resolver-rules=MAP *.tradovateapi.com 127.0.0.1:9, MAP *.tradovate.com 127.0.0.1:9']
});
// la synchro réservée comme dans les autres tests (ouverte à tous en production depuis le 11 novembre 2026 : JD_TVX_TOUS=1)
await ctx.addInitScript(o => { window.JD_TVX_TOUS = o; }, process.env.JD_TVX_TOUS === '1');
const errs = [];
function suivre(p, nom) {
  p.on('pageerror', e => errs.push(nom + ' PAGEERROR ' + e.message));
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/ERR_|CERT_|fbFns|Failed to load resource|WebSocket connection/.test(t)) errs.push(nom + ' CONSOLE ' + t); });
}

// ── Les routes : Minotor (le dépôt), les CDN et les polices comme base.mjs, Tradovate simulé ──
await ctx.route(/(cdnjs|jsdelivr|unpkg)/, r => {
  const u = r.request().url(); const m = u.match(/examples\/js\/(.+\.js)$/);
  const f = /lightweight-charts/.test(u) ? S + 'node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.js'
    : m ? S + 'node_modules/three/examples/js/' + m[1] : (/three(\.min)?\.js$/.test(u) ? S + 'node_modules/three/build/three.min.js' : null);
  if (!f || !fs.existsSync(f)) return r.abort();
  r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f, 'utf8') });
});
await ctx.route(/fonts\.(gstatic|googleapis)\.com/, r => {
  const u = r.request().url(); const f = S + 'fcache/' + crypto.createHash('md5').update(u).digest('hex');
  try { if (!fs.existsSync(f)) execFileSync('curl', ['-sS', '-f', '-A', 'Mozilla/5.0', '-o', f, u]);
    r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: /googleapis/.test(u) ? 'text/css' : 'font/woff2', body: fs.readFileSync(f) }); } catch (e) { r.abort(); }
});
await ctx.route('https://minotortrading.com/**', r => {
  const u = new URL(r.request().url());
  if (u.pathname.startsWith('/api/agenda')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ t: Date.now(), evts: [], faibles: [], sem: [{ de: '2000-01-01', a: '2100-12-31' }] }) });
  if (u.pathname.startsWith('/api/')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  if (u.pathname !== '/' && u.pathname !== '/index.html') return r.fulfill({ status: 404, body: '' });
  r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(INDEX) });
});
const TRADOVATE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Tradovate (simulé)</title></head><body>
<h1>Tradovate simulé</h1><script>
  // Comme l'appli : la socket de trading (demo) et celle du marché (md-demo), que le crochet ne doit pas lire.
  window.__ws = [];
  window.__ouvrir = function () {
    var a = new WebSocket('wss://demo.tradovateapi.com/v1/websocket'), b = new WebSocket('wss://md-demo.tradovateapi.com/v1/websocket');
    window.__ws = [a, b];
    return { instance: a instanceof WebSocket, natif: a.send === WebSocket.prototype.send && typeof a.close === 'function', open: WebSocket.OPEN === 1 };
  };
  window.__recevoir = function (i, data) { window.__ws[i].dispatchEvent(new MessageEvent('message', { data: data })); };
  // Le relevé « Performance » : comme l'appli (superagent → XHR POST), avec un jeton en en-tête que le crochet ne doit jamais lire.
  window.__rapport = function (url, body) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open('POST', url);
      x.setRequestHeader('Authorization', 'Bearer JETON-NE-DOIT-JAMAIS-ETRE-LU');
      x.setRequestHeader('Content-Type', 'application/json');
      x.onload = function () { res(x.status); };
      x.onerror = function () { rej(new Error('xhr')); };
      x.send(body);
    });
  };
</script></body></html>`;
// La vraie liste connect-src de trader.tradovate.com (relevée dans la console le 18 octobre 2026) : le relevé
// Performance (rpt-*.tradovateapi.com) et les sockets de trading tombent sous *.tradovateapi.com / *.tradovate.com ;
// tout le reste (Google Analytics, Bugsnag, Plaid…) est la télémétrie de Tradovate, que le crochet ne lit jamais.
const TV_CONNECT = "'self' wss://*.tradovate.com https://*.tradovate.com wss://*.tradovateapi.com https://*.tradovateapi.com "
  + "https://*.ninjatrader.com wss://*.ninjatrader.com https://apiproxy.ninjatrader.com https://api.stripe.com "
  + "https://maps.googleapis.com https://accounts.google.com https://www.google.com https://www.googletagmanager.com "
  + "https://firebaseinstallations.googleapis.com https://firebaseremoteconfig.googleapis.com "
  + "https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net "
  + "https://sessions.bugsnag.com https://notify.bugsnag.com https://*.plaid.com https://*.launchdarkly.com https://*.braze.com";
await ctx.route('https://trader.tradovate.com/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8',
  headers: { 'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; frame-src https://*.tradovateapi.com; connect-src " + TV_CONNECT },
  body: TRADOVATE }));
// Le relevé « Performance » : Playwright le sert (jamais de vrai réseau). Une ligne redit le trade du jour
// (même id 101-103 → pas de doublon), deux ramènent des semaines passées.
const CSVH = [
  'symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration',
  'MNQZ6,0.01,0,0.25,101,103,2,21000.25,21010.25,40,10/03/2026 15:31:02,10/03/2026 15:35:10,248',
  'MNQZ6,0.01,0,0.25,701,702,1,21000,21012,24,10/03/2026 15:31:00,10/03/2026 15:33:00,120',
  'MNQZ6,0.01,0,0.25,703,704,2,21010,21030,80,10/06/2026 16:00:00,10/06/2026 16:05:00,300'
].join('\r\n');
// La vue « Aller » du relevé (0.8) : les tableaux de la page, dont celui des trades — le 28 octobre, un ordre scindé en deux
// lignes identiques et une perte notée « $(35.00) » ; un script dans la page, que le crochet ne doit jamais exécuter.
const HTMLV = '<div><h3>ALL TRADES</h3><table><tr><td>Gross P/L</td><td>$17.00</td></tr></table><script>window.__xss = 1</script>'
  + '<h3>TRADES</h3><table><tr><th>SYMBOL</th><th>QTY</th><th>BUY PRICE</th><th>BUY TIME</th><th>DURATION</th><th>SELL TIME</th><th>SELL PRICE</th><th>P&amp;L</th></tr>'
  + '<tr><td>MNQZ6</td><td>1</td><td>21132.50</td><td>10/28/2026 15:32:33</td><td>37sec</td><td>10/28/2026 15:33:10</td><td>21145.50</td><td>$26.00</td></tr>'
  + '<tr><td>MNQZ6</td><td>1</td><td>21132.50</td><td>10/28/2026 15:32:33</td><td>37sec</td><td>10/28/2026 15:33:10</td><td>21145.50</td><td>$26.00</td></tr>'
  + '<tr><td>MNQZ6</td><td>1</td><td>21100.00</td><td>10/28/2026 15:34:28</td><td>45sec</td><td>10/28/2026 15:35:13</td><td>21082.50</td><td>$(35.00)</td></tr></table></div>';
// 0.9 : le relevé du financé, que l'extension ouvre seule — son bloc ALL TRADES (les frais réels : $3.00) et deux trades du
// 21 octobre (brut +$10).
const HTMLF = '<table><tr><td>Gross P/L</td><td>$10.00</td></tr><tr><td># of Contracts</td><td>4</td></tr><tr><td>Trade Fees &amp; Comm.</td><td>$(3.00)</td></tr><tr><td>Total P/L</td><td>$7.00</td></tr></table>'
  + '<table><tr><th>SYMBOL</th><th>QTY</th><th>BUY PRICE</th><th>BUY TIME</th><th>DURATION</th><th>SELL TIME</th><th>SELL PRICE</th><th>P&amp;L</th></tr>'
  + '<tr><td>MNQZ6</td><td>1</td><td>21000.00</td><td>10/21/2026 15:31:00</td><td>1min</td><td>10/21/2026 15:32:00</td><td>21005.00</td><td>$10.00</td></tr>'
  + '<tr><td>MNQZ6</td><td>1</td><td>21010.00</td><td>10/21/2026 15:40:00</td><td>1min</td><td>10/21/2026 15:41:00</td><td>21010.00</td><td>$0.00</td></tr></table>';
// 0.10.4 : le relevé tel que le vrai Tradovate le montre (supposé) — une page du serveur de rapports dans un cadre, sa liste
// « Date » maison (pas un <select>), « Aller », puis ses tableaux (ALL TRADES et les trades) ; le deuxième « Aller » ajoute un trade.
const VUE_CADRE = `<!doctype html><html><head><meta charset="utf-8"><title>Rapport</title></head><body style="background:#111;color:#fff;font:14px sans-serif">
<div>DATE : <div id="dd" class="dropdown" style="display:inline-block;min-width:120px;background:#333">Aujourd’hui</div></div>
<div><label>JOUR :</label> <input id="jour" type="text" value="11/09/2026"></div>
<button id="aller">Aller</button><button>Télécharger le CSV</button><div id="res"></div>
<script>
var per = 'jour', n = Number(sessionStorage.getItem('n') || 0), dd = document.getElementById('dd');
dd.addEventListener('click', function () {
  if (document.getElementById('dd-l')) return;
  var l = document.createElement('ul'); l.id = 'dd-l';
  ['Aujourd’hui', 'Cette semaine', 'Cette année', 'Date personnalisée'].forEach(function (t, i) { var li = document.createElement('li'); li.textContent = t;
    li.addEventListener('click', function () { per = ['jour', 'semaine', 'annee', 'perso'][i]; dd.textContent = t; l.remove(); }); l.appendChild(li); });
  document.body.appendChild(l);
});
document.getElementById('aller').addEventListener('click', function () {
  n++; sessionStorage.setItem('n', String(n));
  var L = per === 'annee' ? ['<tr><td>MNQZ6</td><td>1</td><td>21000.00</td><td>11/06/2026 15:31:00</td><td>1min</td><td>11/06/2026 15:32:00</td><td>21012.00</td><td>$24.00</td></tr>',
    '<tr><td>MNQZ6</td><td>2</td><td>21020.00</td><td>11/06/2026 15:40:00</td><td>1min</td><td>11/06/2026 15:41:00</td><td>21010.00</td><td>$(40.00)</td></tr>'] : [];
  var JEU = '<tr><td>MNQZ6</td><td>1</td><td>21050.00</td><td>11/05/2026 15:00:00</td><td>1min</td><td>11/05/2026 15:01:00</td><td>21060.00</td><td>$20.00</td></tr>';
  if (per === 'annee' && n > 1) L.push(JEU);
  // l'année : un seul total de frais ($(2.00) pour 4 contrats) ; une journée seule (« Date personnalisée ») : ses frais exacts —
  // vendredi $(1.20) pour 3 contrats, jeudi $(0.80) pour 1 (le prorata de l'année aurait donné 1,50 et 0,50)
  var fr = per === 'annee' ? (n > 1 ? '$(2.00)' : '$(1.20)') : '$(2.00)', ct = n > 1 ? 4 : 3;
  if (per === 'perso') {
    var j = document.getElementById('jour').value.trim();
    if (j === '11/06/2026') { L = L.length ? L : ['<tr><td>MNQZ6</td><td>1</td><td>21000.00</td><td>11/06/2026 15:31:00</td><td>1min</td><td>11/06/2026 15:32:00</td><td>21012.00</td><td>$24.00</td></tr>',
      '<tr><td>MNQZ6</td><td>2</td><td>21020.00</td><td>11/06/2026 15:40:00</td><td>1min</td><td>11/06/2026 15:41:00</td><td>21010.00</td><td>$(40.00)</td></tr>']; fr = '$(1.20)'; ct = 3; }
    else if (j === '11/05/2026') { L = [JEU]; fr = '$(0.80)'; ct = 1; }
    else { L = []; fr = '$0.00'; ct = 0; }
    window.__jours = (window.__jours || []).concat([j]);
  }
  if (/grille/.test(location.search)) {      // 0.10.5 : un relevé dessiné en grille (des div), pas un tableau
    var C = ['SYMBOL', 'QTY', 'BUY PRICE', 'BUY TIME', 'DURATION', 'SELL TIME', 'SELL PRICE', 'P&L'], R = [['MNQZ6', '1', '21000.00', '11/03/2026 15:00:00', '1min', '11/03/2026 15:01:00', '21015.00', '$30.00']];
    var row = function (c) { return '<div class="r">' + c.map(function (x) { return '<div class="c">' + x.replace(/&/g, '&amp;') + '</div>'; }).join('') + '</div>'; };
    document.getElementById('res').innerHTML = '<div class="tot"><div>Trade Fees &amp; Comm.</div><div>$(0.64)</div></div><div class="g">' + row(C) + R.map(row).join('') + '</div>';
    return;
  }
  document.getElementById('res').innerHTML = '<table><tr><td>Trade Fees &amp; Comm.</td><td>' + fr + '</td></tr><tr><td># of Contracts</td><td>' + ct + '</td></tr></table>'
    + '<table><tr><th>SYMBOL</th><th>QTY</th><th>BUY PRICE</th><th>BUY TIME</th><th>DURATION</th><th>SELL TIME</th><th>SELL PRICE</th><th>P&amp;L</th></tr>' + L.join('') + '</table>';
});
</script></body></html>`;
await ctx.route('https://rpt-demo.tradovateapi.com/**', r => {
  if (/\/vue\.html/.test(r.request().url())) return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: VUE_CADRE });
  // Comme le serveur de Tradovate : un relevé cross-origin avec un jeton en en-tête → pré-vol CORS.
  const cors = { 'access-control-allow-origin': 'https://trader.tradovate.com', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'POST,OPTIONS' };
  if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors, body: '' });
  // 0.8 : la vue « Aller » rend le relevé en HTML (ses tableaux, dont celui des trades), sans identifiants d'exécution.
  if (/"representationType":"html"/.test(r.request().postData() || '')) return r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify({ data: /PA-APEX-123456-02/.test(r.request().postData() || '') ? HTMLF : HTMLV }) });
  r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify({ data: CSVH }) });
});

// Les sockets de Tradovate sont simulées ici, jamais ouvertes vers le vrai serveur (8 novembre 2026 : l'agent proxy de
// l'environnement de test les menait jusqu'à demo.tradovateapi.com malgré --host-resolver-rules). Ce que la page y envoie
// est gardé (depuis la 0.8, l'extension n'y envoie rien).
const wsRoutes = [], wsRecus = [];
await ctx.routeWebSocket(/tradovateapi\.com/, ws => {
  wsRoutes.push(ws.url());
  ws.onMessage(m => {
    const t = String(m); wsRecus.push({ url: ws.url(), m: t });
  });
});

// ── L'extension ──
let sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 15000 });
const EXT_ID = sw.url().split('/')[2];
ok(/sw\.js$/.test(sw.url()), 'l’extension est chargée (worker ' + EXT_ID + ')');
const disque = async () => { const w = ctx.serviceWorkers()[0]; return w.evaluate(() => new Promise(r => chrome.storage.local.get(null, r))); };

// ── L'onglet Minotor ──
async function ouvrirMinotor(donnees) {
  const m = await ctx.newPage(); suivre(m, 'minotor');
  await m.goto('https://minotortrading.com/');
  await m.waitForFunction(() => { const o = document.getElementById('boot-overlay'); return !o || o.classList.contains('hidden'); }, null, { timeout: 16000 }).catch(() => {});
  if (donnees) {
    await m.evaluate(s => {
      userDataCache = JSON.parse(s); window.saveUserData = async function (d) { userDataCache = d; };
      document.getElementById('login-overlay').style.display = 'none'; document.getElementById('boot-overlay').style.display = 'none';
      switchView('dashboard');
    }, donnees);
  } else await empireGros(m);
  return m;
}
let m = await ouvrirMinotor(null);

// ── La synchro n'est qu'au compte de Hichem (tvxAutorise, 31 octobre 2026) ──
// Connecté sous un autre compte — un membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026) —, Minotor se tait devant la vraie extension : il cesse de
// l'écouter, ne dit jamais « ready » (le worker ne retient aucun onglet Minotor) et Mon profil n'a pas de panneau.
for (const em of ['t@e.fr', 'eyniss.bouzned@outlook.fr']) {
  const qui = em === 't@e.fr' ? 'un membre' : 'l’adresse voisine d’un admin';
  const r = await m.evaluate(async e => {
    window.fbFns = null; currentUser = { uid: 'u-e2e', email: e }; tvxDemarrer();
    await new Promise(res => setTimeout(res, 2200));
    return { ext: !!(window.TVX && TVX.ext), marque: document.documentElement.hasAttribute('data-tvx-ext'), panneau: tvSyncProfilHTML() };
  }, em);
  const d = await disque();
  ok(!r.ext && !r.marque, qui + ' : Minotor ne retient pas l’extension (ni TVX.ext, ni data-tvx-ext)');
  ok(!r.panneau, qui + ' : Mon profil n’a pas de panneau « Synchro Tradovate »');
  ok(!d.origine && !(d.envoyer && d.envoyer.length), qui + ' : le worker n’a reçu aucun « ready » (ni onglet Minotor retenu, ni compte demandé)');
}
const C = await m.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).find(k => A[k].phase === 'challenge' && (A[k].state || 'active') === 'active');
  A[nom].challenge.tv = { frais: 1.3, trades: [], fraisJour: {} };
  getUserData().tvFuseau = 'Europe/Paris';
  // Hichem, le seul compte qui a la synchro (tvxAutorise).
  window.fbFns = null; currentUser = { uid: 'u-e2e', email: 'hichemgff@gmail.com' };   // comme enterApp
  tvxDemarrer();
  return { nom, lib: nomDe(nom), auj: todayISO() };
});
ok(!!(await attendre(() => m.evaluate(() => window.TVX && TVX.ext), 4000)), 'Minotor détecte l’extension (« hello » du vrai relais minotor.js)');
const carnet = () => m.evaluate(n => (getUserData().accounts[n].challenge.tv.trades || []).map(t => t.id + ':' + t.sens + ':' + t.brut + ':' + t.t0), C.nom);

// ── Les trames de Tradovate ──
const auj = C.auj, [Y, Mo, D] = auj.split('-').map(Number), td = { year: Y, month: Mo, day: D };
const iso = h => auj + 'T' + h + 'Z';                    // l'heure UTC du jour de Paris (le trade tombe le jour même à Paris)
// L'heure de Paris de cette heure UTC (+2 l'été, +1 l'hiver : le test ne dépend pas du changement d'heure).
const paris = h => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date(iso(h)));
const SNAP = 'a' + JSON.stringify([{ s: 200, i: 3, d: {
  users: [{ id: 7, name: 'trader' }],
  accounts: [{ id: 88, name: 'APEX-123456-07', userId: 7, active: true, evaluationSize: 50000 }],
  products: [{ id: 2, name: 'MNQ', valuePerPoint: 2 }],
  contractMaturities: [{ id: 20, productId: 2, expirationMonth: 202612 }],
  contracts: [{ id: 200, name: 'MNQZ6', contractMaturityId: 20 }],
  orders: [{ id: 900, accountId: 88, contractId: 200 }, { id: 901, accountId: 88, contractId: 200 }],
  fills: [
    { id: 101, orderId: 900, contractId: 200, timestamp: iso('13:31:02'), tradeDate: td, action: 'Buy', qty: 2, price: 21000.25, active: true },
    { id: 103, orderId: 901, contractId: 200, timestamp: iso('13:35:10'), tradeDate: td, action: 'Sell', qty: 2, price: 21010.25, active: true }],
  fillPairs: [{ id: 50, buyFillId: 101, sellFillId: 103, qty: 2, buyPrice: 21000.25, sellPrice: 21010.25, active: true }],
  cashBalances: [{ id: 5, accountId: 88, tradeDate: td, amount: 50040, realizedPnL: 40 }]
} }]);
// Un trade en deux temps, comme le flux : l'entrée, puis la sortie avec la paire et le solde.
const props = (t, e, ev) => ({ e: 'props', d: { entityType: t, eventType: ev || 'Created', entity: e } });
function trade(n, h0, h1, achat, vente, q, court, pnlJour) {
  const ob = 900 + n * 2, os = ob + 1, fb = 100 + n * 10, fs_ = fb + 1;
  const entree = court ? { id: fs_, orderId: os, action: 'Sell', price: vente, timestamp: iso(h0) } : { id: fb, orderId: ob, action: 'Buy', price: achat, timestamp: iso(h0) };
  const sortie = court ? { id: fb, orderId: ob, action: 'Buy', price: achat, timestamp: iso(h1) } : { id: fs_, orderId: os, action: 'Sell', price: vente, timestamp: iso(h1) };
  const f = x => Object.assign({ contractId: 200, tradeDate: td, qty: q, active: true }, x);
  return {
    id: fb + '-' + fs_,
    a: 'a' + JSON.stringify([props('order', { id: entree.orderId, accountId: 88, contractId: 200 }), props('fill', f(entree))]),
    b: 'a' + JSON.stringify([props('order', { id: sortie.orderId, accountId: 88, contractId: 200 }), props('fill', f(sortie)),
      props('fillPair', { id: 60 + n, buyFillId: fb, sellFillId: fs_, qty: q, buyPrice: achat, sellPrice: vente, active: true }),
      props('cashBalance', { id: 5, accountId: 88, tradeDate: td, realizedPnL: pnlJour }, 'Updated')])
  };
}

// ── L'onglet Tradovate ──
const tv = await ctx.newPage(); suivre(tv, 'tradovate');
// (les sockets ouvertes sont comptées par wsRoutes, plus haut : routeWebSocket les simule toutes)
await tv.goto('https://trader.tradovate.com/welcome');
const crochet = await tv.evaluate(() => ({ hook: window.__tvxHook === true, parse: !!window.TVXParse }));
ok(crochet.hook && crochet.parse, 'le crochet est dans la page Tradovate, malgré sa CSP');
const nat = await tv.evaluate(() => window.__ouvrir());
ok(nat.instance && nat.natif && nat.open, 'la socket reste la socket native (instanceof, send, constantes) : l’appli n’y voit rien');
await tv.evaluate(s => window.__recevoir(0, s), SNAP);
// La socket du marché : une paire au même format, qui ne doit jamais être lue.
await tv.evaluate(s => window.__recevoir(1, s), 'a' + JSON.stringify([props('fillPair', { id: 999, buyFillId: 1, sellFillId: 2, qty: 1, buyPrice: 1, sellPrice: 2 })]));
ok(!!(await attendre(async () => { const d = await disque(); return d.comptes && d.comptes['demo|88']; }, 4000)), 'le worker a reçu le compte Tradovate');
let d0 = await disque();
ok(!!((d0.file || {})['demo|88'] || {})['101-103'], '… et le trade du jour, déjà calculé dans l’onglet Tradovate');
ok(!JSON.stringify(d0.file || {}).includes('"1-2"'), 'la socket du marché (md) n’est jamais lue');
ok((await carnet()).length === 0, 'rien n’entre dans Minotor tant que le compte n’est pas relié');

// ── La liaison, depuis Mes comptes (la plaque « Synchro Tradovate » de la phase ; Mon profil jusqu'au 9 novembre 2026), par la liste de choix maison ──
ok(!!(await attendre(() => m.evaluate(() => !!TVX.vus['demo|88']), 4000)), 'Minotor voit le compte Tradovate (comptes, par le stockage de l’extension)');
await m.evaluate(() => openPhase('challenge')); await pause(600);
await m.evaluate(() => { const e = document.getElementById('tvx-pref'); if (e) e.scrollIntoView({ block: 'center' }); }); await pause(300);
const pan = await m.evaluate(() => { const e = document.getElementById('tvx-pref'); return e ? e.textContent : ''; });
ok(/Extension active|Extension présente|synchro active/.test(pan) && /APEX-123456-07/.test(pan), 'le panneau « Synchro Tradovate » propose le compte à relier');
await m.screenshot({ path: S + 'shots/tvxe2e_relier_' + W + '.png' });
const sel = m.locator('#tvx-pref select.jd-sel').first();
let parListe = false;
if (await sel.count()) {
  await sel.click(); await pause(250);
  const opt = m.locator('.jd-cf-pop button', { hasText: C.lib }).first();
  if (await opt.count()) { await opt.click(); parListe = true; } else await sel.selectOption(C.nom);
}
const lie = await attendre(() => m.evaluate(n => getUserData().accounts[n].tvx, C.nom), 3000);
ok(lie && lie.env === 'demo' && lie.id === 88, 'relié par la liste de choix' + (parListe ? ' maison (souris)' : ' (selectOption)') + ' : ' + C.lib + ' ← APEX-123456-07');
let c = await attendre(async () => { const l = await carnet(); return l.length === 1 ? l : null; }, 4000);
ok(c && c[0] === '101-103:L:40:' + paris('13:31:02'), 'le trade du jour entre dans le carnet (long, +$40, ' + paris('13:31:02').slice(0, 5) + ' à Paris) : ' + JSON.stringify(c));
ok(!!(await attendre(async () => { const d = await disque(); return d.envoye && d.envoye['demo|88'] && d.envoye['demo|88']['101-103']; }, 3000)), '… et il est accusé dans l’extension');
await m.evaluate(() => { try { closeSettings(); } catch (e) {} });

// ── Un trade en direct ──
const T1 = trade(1, '14:02:00', '14:06:30', 21008.5, 21020, 1, true, 63);    // un short gagnant : vendu 21020 à 14:02, racheté 21008.5
let t0 = Date.now();
await tv.evaluate(s => window.__recevoir(0, s), T1.a);
await pause(120);
await tv.evaluate(s => window.__recevoir(0, s), T1.b);
c = await attendre(async () => { const l = await carnet(); return l.some(x => x.startsWith(T1.id)) ? l : null; }, 6000, 50);
const delai = Date.now() - t0;
ok(c && c.find(x => x.startsWith(T1.id)) === T1.id + ':S:23:' + paris('14:02:00'), 'un trade en direct arrive (short, +$23) : ' + JSON.stringify(c && c.find(x => x.startsWith(T1.id))));
ok(c && delai < 3000, 'en direct : ' + delai + ' ms de la trame au carnet');
const toast = await m.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/1 trade arrivé/.test(toast) && /APEX-123456-07/.test(toast), 'une bulle l’annonce dans Minotor : ' + JSON.stringify(toast.slice(0, 70)));
await m.screenshot({ path: S + 'shots/tvxe2e_direct_' + W + '.png' });

// ── Le worker arrêté pour de bon (Chrome le fait après 30 s sans activité), puis un trade ──
await ctx.serviceWorkers()[0].evaluate(() => { self.__marque = 'avant l’arrêt'; });
const cdp = await ctx.newCDPSession(tv);
await cdp.send('ServiceWorker.enable'); await cdp.send('ServiceWorker.stopAllWorkers');
await pause(800);
const T2 = trade(2, '14:20:00', '14:24:10', 21030, 21040, 3, false, 123);    // long 3 contrats : +$60
await tv.evaluate(s => window.__recevoir(0, s), T2.a);
await tv.evaluate(s => window.__recevoir(0, s), T2.b);
c = await attendre(async () => { const l = await carnet(); return l.some(x => x.startsWith(T2.id)) ? l : null; }, 8000, 100);
const marque = await ctx.serviceWorkers()[0].evaluate(() => self.__marque || 'neuf').catch(() => '?');
ok(marque === 'neuf', 'le worker a vraiment été arrêté puis relancé (sa mémoire est neuve)');
ok(c && c.find(x => x.startsWith(T2.id)) === T2.id + ':L:60:' + paris('14:20:00'), 'après l’arrêt du worker, le trade suivant arrive quand même : ' + JSON.stringify(c && c.find(x => x.startsWith(T2.id))));

// ── La synchro en pause sur cet appareil : le trade attend, puis entre à la reprise ──
await m.evaluate(() => { openPhase('challenge'); }); await pause(500);
await m.evaluate(() => tvxActiver(document.querySelector('#tvx-pref .pf-sw'))); await pause(400);
const T3 = trade(3, '15:00:00', '15:01:00', 21050, 21045, 1, false, 113);   // long perdant : −$10
await tv.evaluate(s => window.__recevoir(0, s), T3.a); await tv.evaluate(s => window.__recevoir(0, s), T3.b);
await pause(1500);
ok(!(await carnet()).some(x => x.startsWith(T3.id)), 'synchro en pause : le trade n’entre pas');
let dd = await disque();
ok(!!((dd.file || {})['demo|88'] || {})[T3.id] && !((dd.envoye || {})['demo|88'] || {})[T3.id], '… il attend dans l’extension');
await m.evaluate(() => tvxActiver(document.querySelector('#tvx-pref .pf-sw')));
c = await attendre(async () => { const l = await carnet(); return l.some(x => x.startsWith(T3.id)) ? l : null; }, 5000);
ok(c && c.find(x => x.startsWith(T3.id)) === T3.id + ':L:-10:' + paris('15:00:00'), 'à la reprise, il entre : ' + JSON.stringify(c && c.find(x => x.startsWith(T3.id))));
await m.evaluate(() => { try { closeSettings(); } catch (e) {} });

// ── L'onglet Minotor fermé : le trade attend ; rouvert, il entre ──
const sauve = await m.evaluate(() => JSON.stringify(getUserData()));
await m.close();
const T4 = trade(4, '15:30:00', '15:33:00', 21060, 21075, 1, false, 143);   // +$30
await tv.evaluate(s => window.__recevoir(0, s), T4.a); await tv.evaluate(s => window.__recevoir(0, s), T4.b);
await pause(1200);
const pop = await ctx.newPage(); suivre(pop, 'popup');
await pop.goto('chrome-extension://' + EXT_ID + '/popup.html'); await pause(700);
const popup = await pop.evaluate(() => ({ etat: document.getElementById('tx-etat-t').textContent, att: document.getElementById('tx-att').hidden ? '' : document.getElementById('tx-att').textContent,
  badge: [...document.querySelectorAll('.tx-badge')].map(b => b.textContent).join(','), lien: document.getElementById('tx-ouvrir').getAttribute('href') }));
ok(/En écoute/.test(popup.etat), 'le popup : « ' + popup.etat + ' »');
ok(/1 trade attend/.test(popup.att), 'le popup dit qu’un trade attend l’onglet Minotor : « ' + popup.att + ' »');
ok(popup.badge === 'Relié', 'le popup montre le compte relié');
ok(popup.lien === 'https://minotortrading.com/', '« Ouvrir Minotor » mène au dernier onglet Minotor vu : ' + popup.lien);
await pop.screenshot({ path: S + 'shots/tvxe2e_popup.png' });
await pop.close();
m = await ouvrirMinotor(sauve);
await m.evaluate(() => { window.fbFns = null; currentUser = { uid: 'u-e2e', email: 'hichemgff@gmail.com' }; tvxDemarrer(); });
c = await attendre(async () => { const l = await carnet(); return l.some(x => x.startsWith(T4.id)) ? l : null; }, 6000);
ok(c && c.find(x => x.startsWith(T4.id)) === T4.id + ':L:30:' + paris('15:30:00'), 'l’onglet Minotor rouvert reçoit le trade qui attendait : ' + JSON.stringify(c && c.find(x => x.startsWith(T4.id))));
ok(c && c.length === 5, 'le carnet a les 5 trades, sans doublon (' + (c && c.length) + ')');
const seances = await m.evaluate(n => (getUserData().accounts[n].challenge.days || []).filter(d => String(d.date || '').slice(0, 10) === todayISO()).map(d => d.pl), C.nom);
ok(seances.length === 1, 'une seule séance pour le jour : P&L net ' + JSON.stringify(seances));

// ── L'HISTORIQUE : le trader ouvre son relevé « Performance » dans Tradovate ──
// Le crochet en lit la RÉPONSE (ses trades passés), jamais l'en-tête (le jeton). Minotor l'importe sur la carte.
const REPORT = 'https://rpt-demo.tradovateapi.com/v1/reports/requestreport';
const avant = (await carnet()).length;
await tv.evaluate(a => window.__rapport(a.url, JSON.stringify({ name: 'Performance', params: [{ name: 'account', value: 'APEX-123456-07' }], representationType: 'csv', timezone: 0 })), { url: REPORT });
ok(!!(await attendre(async () => { const d = await disque(); return d.histo && d.histo['demo|APEX-123456-07']; }, 5000)), 'le worker a reçu le relevé Performance capté');
const dh = await disque();
ok(!JSON.stringify(dh.histo || {}).includes('JETON'), 'le relevé stocké ne contient pas le jeton (jamais lu dans l’en-tête)');
c = await attendre(async () => { const l = await carnet(); return l.length === avant + 2 ? l : null; }, 7000, 100);
ok(c && c.length === avant + 2, 'l’historique arrive sur la carte : +2 trades passés (' + (c && c.length) + ' au total)');
ok(c && c.some(x => x.startsWith('701-702')) && c.some(x => x.startsWith('703-704')), 'les trades des semaines passées sont là (701-702, 703-704)');
ok(c && c.filter(x => x.startsWith('101-103')).length === 1, 'le trade du jour (même id) n’est pas doublé');
const histoDates = await m.evaluate(n => (getUserData().accounts[n].challenge.days || []).map(d => String(d.date || '').slice(0, 10)).filter(d => d === '2026-10-03' || d === '2026-10-06'), C.nom);
ok(histoDates.includes('2026-10-03') && histoDates.includes('2026-10-06'), 'les séances passées sont créées (03 et 06 octobre)');
const toastH = await m.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/d’historique import/.test(toastH), 'une bulle annonce l’import de l’historique : ' + JSON.stringify(toastH.slice(0, 70)));
// Rouvrir le même relevé : aucun doublon.
await tv.evaluate(a => window.__rapport(a.url, JSON.stringify({ name: 'Performance', params: [{ name: 'account', value: 'APEX-123456-07' }], representationType: 'csv', timezone: 0 })), { url: REPORT });
await pause(1500);
ok((await carnet()).length === avant + 2, 'rouvrir le même relevé ne double rien');
await m.screenshot({ path: S + 'shots/tvxe2e_histo_' + W + '.png' });

// ── 0.5 : la position ouverte arrive au Mode Trading (l'horloge de ta position) ──
const ent = new Date(Date.now() - 45000).toISOString();
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('order', { id: 960, accountId: 88, contractId: 200 }),
  props('fill', { id: 9601, orderId: 960, contractId: 200, timestamp: ent, tradeDate: td, action: 'Buy', qty: 2, price: 21100.25, active: true }),
  props('position', { id: 300, accountId: 88, contractId: 200, tradeDate: td, netPos: 2, netPrice: 21100.25, prevPos: 0 })]));
ok(!!(await attendre(async () => { const d = await disque(); return d.pos && d.pos['demo|88'] && d.pos['demo|88'].liste.length === 1; }, 4000)), 'le worker garde la position ouverte du compte relié');
const P0 = await attendre(() => m.evaluate(() => { const l = tvxPositions(); return l.length ? l[0] : null; }), 5000);
ok(P0 && P0.sym === 'MNQZ6' && P0.q === 2 && P0.px === 21100.25 && Math.abs(P0.t0 - Date.parse(ent)) < 1000, 'Minotor la reçoit : long 2 MNQZ6 à 21100.25, ouverte à l’heure de son exécution');
await m.evaluate(() => mtOuvrir()); await pause(1600);
const ilot = await attendre(() => m.evaluate(() => { const e = document.getElementById('mt-hor'); return e ? { d: e.querySelector('.mth-d').textContent, pos: e.querySelector('.mth-pos').textContent } : null; }), 4000);
ok(ilot && /^En position depuis \d+ s$/.test(ilot.d) && ilot.pos === 'Long 2 MNQ à 21,100.25', 'le Mode Trading montre l’horloge : « ' + (ilot && ilot.d) + ' · ' + (ilot && ilot.pos) + ' »');
await m.screenshot({ path: S + 'shots/tvxe2e_horloge_' + W + '.png' });
// À plat : la position revient à zéro.
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('order', { id: 961, accountId: 88, contractId: 200 }),
  props('fill', { id: 9602, orderId: 961, contractId: 200, timestamp: new Date().toISOString(), tradeDate: td, action: 'Sell', qty: 2, price: 21104, active: true }),
  props('position', { id: 300, accountId: 88, contractId: 200, tradeDate: td, netPos: 0, netPrice: null, prevPos: 0 }, 'Updated')]));
ok(!!(await attendre(() => m.evaluate(() => !document.getElementById('mt-hor')), 5000)), 'à plat : l’horloge s’en va');
await m.evaluate(() => mtFermer()); await pause(400);
// Sans paire de Tradovate, Minotor apparie l'achat et la vente lui-même 8 s après la sortie (le secours de la 0.10) : on attend ce
// trade ici — arrivé plus tard, pendant le relevé de la 0.8, il faisait échouer « rouvrir la même vue ne double rien ».
ok(!!(await attendre(async () => (await carnet()).some(x => x.startsWith('9601-9602')), 15000)), '… et le trade de la position (9601-9602) arrive, apparié par Minotor');

// ── 0.5 : le solde d'un compte financé qui baisse sans trade (le payout détecté) ──
const F = await m.evaluate(() => { const A = getUserData().accounts; const k = Object.keys(A).find(k => A[k].phase === 'funded' && A[k].state === 'active' && !(A[k].funded.retraits || []).length); return { k, lib: nomDe(k) }; });
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('account', { id: 89, name: 'PA-APEX-123456-02', userId: 7, active: true }),
  props('cashBalance', { id: 6, accountId: 89, tradeDate: td, amount: 52000, realizedPnL: 0, timestamp: new Date().toISOString() })]));
ok(!!(await attendre(() => m.evaluate(() => !!TVX.vus['demo|89']), 5000)), 'un compte financé apparaît dans Tradovate (PA-APEX-123456-02)');
await m.evaluate(k => tvxLierCle('demo|89', k), F.k);
const cb0 = await attendre(() => m.evaluate(k => { const a = getUserData().accounts[k]; return a.tvx && a.tvx.cb; }, F.k), 5000);
ok(cb0 && cb0.amt === 52000, 'relié, sa première lecture du solde est gardée ($52,000), rien n’est proposé');
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('cashBalance', { id: 6, accountId: 89, tradeDate: td, amount: 50500, realizedPnL: 0, timestamp: new Date(Date.now() + 1000).toISOString() }, 'Updated')]));
const prop = await attendre(() => m.evaluate(k => { const a = getUserData().accounts[k], N = notifEtat(getUserData());
  const r = (a.tvx.retraits || [])[0], n = (N.liste || []).find(x => x.t === 'tvx-payout' && x.k === k); return r && n ? { m: r.montant, td: r.td, n: n.montant } : null; }, F.k), 6000);
ok(prop && prop.m === 1500 && prop.n === 1500 && prop.td === auj, 'le solde baisse de $1,500 sans trade : « Payout détecté » sur ' + F.lib);

// ── 0.8 : rien n'est demandé à Tradovate ; le relevé vu par « Aller » range les séances passées ──
// (8 novembre 2026 : sur le vrai compte, la socket ne donne que la séance en cours ; « il faut aller dans Rapports, choisir la
// date ou une plage personnalisée et cliquer sur Aller ».)
ok(wsRecus.length === 0, 'l’extension n’a rien envoyé à Tradovate, même après deux liaisons : ' + JSON.stringify(wsRecus.map(x => x.m.split('\n')[0])));
const avant28 = (await carnet()).length;
await tv.evaluate(a => window.__rapport(a.url, JSON.stringify({ name: 'Performance', params: [{ name: 'account', value: 'APEX-123456-07' }], representationType: 'html', timezone: 0 })), { url: REPORT });
const v28 = await attendre(() => m.evaluate(n => { const a = getUserData().accounts[n].challenge; const t = (a.tv.trades || []).filter(x => x.date === '2026-10-28'); const d = (a.days || []).find(x => String(x.date).slice(0, 10) === '2026-10-28'); return t.length && d ? { n: t.length, bruts: t.map(x => x.brut).sort(), o: t.every(x => x.o === 'h'), pl: d.pl } : null; }, C.nom), 8000);
ok(v28 && v28.n === 3 && v28.bruts.join() === '-35,26,26' && v28.o, 'la vue « Aller » du relevé range le 28 octobre : 3 trades, l’ordre scindé gardé en deux, la perte lue (' + JSON.stringify(v28) + ')');
ok((await carnet()).length === avant28 + 3, '… et rien d’autre n’entre (' + ((await carnet()).length - avant28) + ' trades)');
ok(!(await tv.evaluate(() => window.__xss)), '… le script de la page du relevé n’a pas été exécuté');
await tv.evaluate(a => window.__rapport(a.url, JSON.stringify({ name: 'Performance', params: [{ name: 'account', value: 'APEX-123456-07' }], representationType: 'html', timezone: 0 })), { url: REPORT });
await pause(1500);
{ const cR = await carnet(); ok(cR.length === avant28 + 3, 'rouvrir la même vue ne double rien (' + (cR.length - avant28) + ' trades de plus : ' + JSON.stringify(cR.slice(-5)) + ')'); }
// L'onglet Tradovate rechargé : toujours rien vers Tradovate.
await tv.reload(); await tv.evaluate(() => window.__ouvrir());
await tv.evaluate(s => window.__recevoir(0, s), SNAP);
await pause(1500);
ok(wsRecus.length === 0, 'l’onglet Tradovate rechargé n’envoie toujours rien');

// ── 0.9 : le relevé que l'extension ouvre seule (« que ça l'importe automatiquement », 8 novembre 2026) ──
// L'interface de Tradovate, simulée : le compte affiché en haut (le financé), un onglet de graphique et sa croix, un bouton
// d'ordre, le bouton « Rapports » du rail, et la fenêtre « Rapports du compte » qu'il ouvre (Performance, la liste Date, Aller,
// Télécharger le CSV, la croix). L'extension ne doit cliquer que sur Rapports, Performance, Aller et la croix de la fenêtre.
await tv.evaluate(a => {
  window.__ordre = 0; window.__ongletFerme = 0; window.__ouvertures = 0; window.__compteAffiche = a.compte;
  const h = document.createElement('div'); h.style.cssText = 'position:fixed;top:0;left:0;right:0;height:40px;background:#111;color:#fff;font:14px sans-serif';
  h.innerHTML = '<span>COMPTE</span> <span id="tv-compte">' + a.compte + '</span> <span id="onglet">MNQZ6 <span id="onglet-x">×</span></span> <button id="acheter">Marché</button>';
  document.body.appendChild(h);
  // (la CSP de la page simulée refuse les attributs style : les tailles passent par le CSSOM)
  Object.assign(document.getElementById('onglet-x').style, { display: 'inline-block', width: '16px', height: '16px' });
  document.getElementById('onglet-x').addEventListener('click', () => { window.__ongletFerme++; });
  document.getElementById('acheter').addEventListener('click', () => { window.__ordre++; });
  const r = document.createElement('div'); r.style.cssText = 'position:fixed;right:0;top:60px;width:40px';
  r.innerHTML = '<i id="btn-rapports" title="Rapports"></i>';
  document.body.appendChild(r);
  Object.assign(document.getElementById('btn-rapports').style, { display: 'inline-block', width: '24px', height: '24px', background: '#555' });
  document.getElementById('btn-rapports').addEventListener('click', () => {
    if (document.getElementById('rap-modale')) return;
    window.__ouvertures++;
    const m = document.createElement('div'); m.id = 'rap-modale'; m.style.cssText = 'position:fixed;top:50px;left:50px;width:900px;height:600px;background:#222;color:#fff';
    m.innerHTML = '<span id="rap-x">×</span>'
      + '<h1>Rapports du compte</h1><div>LIVE •' + window.__compteAffiche + '</div>'
      + '<div><button>Performance</button><button>Ordres</button><button>Position History</button></div>'
      + '<div><select id="rap-date"><option value="">--</option><option value="jour" selected>Aujourd’hui</option><option value="semaine">Cette semaine</option><option value="annee">Cette année</option></select>'
      + '<button id="rap-aller">Aller</button><button>Télécharger le CSV</button><button>Télécharger le PDF</button></div>';
    document.body.appendChild(m);
    Object.assign(document.getElementById('rap-x').style, { position: 'absolute', top: '8px', right: '8px', width: '20px', height: '20px', display: 'inline-block' });
    document.getElementById('rap-x').addEventListener('click', () => m.remove());
    document.getElementById('rap-aller').addEventListener('click', () => {
      window.__periode = document.getElementById('rap-date').value;
      window.__rapport(a.url, JSON.stringify({ name: 'Performance', params: [{ name: 'account', value: window.__compteAffiche }], representationType: 'html', periode: window.__periode, timezone: 0 }));
    });
  });
}, { compte: 'PA-APEX-123456-02', url: REPORT });
// L'onglet a été rechargé : l'instantané redit le financé.
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('account', { id: 89, name: 'PA-APEX-123456-02', userId: 7, active: true })]));
// Minotor redit ses comptes à relever (la synchro en pause puis reprise) : le script de l'onglet Tradovate se réveille.
const relancer = async () => { await m.evaluate(() => { tvxActiver(null); }); await pause(400); await m.evaluate(() => { tvxActiver(null); }); };
ok(((await disque()).releves || []).includes('demo|89'), '0.9 : Minotor a donné à l’extension le compte dont elle ouvre le relevé (le financé, sans historique)');
// Une position ouverte : rien.
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('position', { id: 302, accountId: 89, contractId: 200, tradeDate: td, netPos: 1, netPrice: 21000, prevPos: 0 }, 'Updated')]));
ok(!!(await attendre(async () => { const d = await disque(); return d.pos && d.pos['demo|89'] && d.pos['demo|89'].liste.length === 1; }, 4000)), '… une position est ouverte sur le financé');
await relancer();
await pause(6000);
ok((await tv.evaluate(() => window.__ouvertures)) === 0 && !((await disque()).autoHisto || {})['demo|89'], 'avec une position ouverte, l’extension ne touche à rien');
// À plat : elle ouvre le relevé, choisit « Cette année », clique Aller, et referme.
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('position', { id: 302, accountId: 89, contractId: 200, tradeDate: td, netPos: 0, netPrice: null, prevPos: 0 }, 'Updated')]));
await attendre(async () => { const d = await disque(); return d.pos && !(d.pos['demo|89'] && d.pos['demo|89'].liste.length); }, 4000);
await relancer();
const au = await attendre(async () => { const d = await disque(); return d.autoHisto && d.autoHisto['demo|89']; }, 20000);
ok(au && au.etat === 'ok', 'à plat, l’extension ouvre seule le relevé du compte affiché : ' + JSON.stringify(au));
const ui = await tv.evaluate(() => ({ ouv: window.__ouvertures, per: window.__periode, modale: !!document.getElementById('rap-modale'), ordre: window.__ordre, onglet: window.__ongletFerme }));
ok(ui.ouv === 1 && ui.per === 'annee' && !ui.modale, '… « Cette année », Aller, puis la fenêtre refermée (' + JSON.stringify(ui) + ')');
ok(ui.ordre === 0 && ui.onglet === 0, '… sans jamais toucher au bouton d’ordre ni à la croix de l’onglet du graphique');
const f21 = await attendre(() => m.evaluate(k => { const a = getUserData().accounts[k]; const t = (a.funded.tv.trades || []).filter(x => x.date === '2026-10-21'); const d = (a.funded.days || []).find(x => String(x.date).slice(0, 10) === '2026-10-21'); return t.length === 2 && d ? { pl: d.pl, fj: a.funded.tv.fraisJour['2026-10-21'], hfr: a.tvx.hfr } : null; }, F.k), 8000);
ok(f21 && f21.pl === 7 && f21.fj === 3 && f21.hfr === 1, '… ses trades du 21 octobre arrivent dans Minotor avec les frais réels de Tradovate : 10 − 3 = +7 $ (' + JSON.stringify(f21) + ')');
await relancer();
await pause(6000);
ok((await tv.evaluate(() => window.__ouvertures)) === 1, 'l’historique est là : le relevé n’est plus rouvert');

// ── 0.10 : la journée en direct sans paire de Tradovate, l'instantané en morceaux, le contrat lu seul ──
// Le cas du vrai compte (9 novembre 2026, « j'ai toujours besoin d'aller dans Rapports pour que le P&L se mette à jour ») :
// les ordres arrivent dans un morceau de l'instantané sans « users », le contrat dans la réponse de contract/find, et l'appli
// ne reçoit pas de fillPair. Avant la 0.10, le crochet jetait ces deux trames et rien ne sortait.
{
  const n0 = Date.now(), e0 = new Date(n0 - 150e3).toISOString(), e1 = new Date(n0 - 30e3).toISOString();
  const hP = s => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date(s));
  await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([{ s: 200, i: 40, d: { orders: [{ id: 1201, accountId: 88, ordStatus: 'Filled' }, { id: 1202, accountId: 88, ordStatus: 'Filled' }] } }]));
  await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([{ s: 200, i: 41, d: { id: 210, name: 'MESZ6', contractMaturityId: 21 } }]));
  const tA = Date.now();
  await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('fill', { id: 1301, orderId: 1201, contractId: 210, timestamp: e0, tradeDate: td, action: 'Buy', qty: 1, price: 6000.25, active: true })]));
  await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('fill', { id: 1302, orderId: 1202, contractId: 210, timestamp: e1, tradeDate: td, action: 'Sell', qty: 1, price: 6004.25, active: true }),
    props('position', { id: 310, accountId: 88, contractId: 210, tradeDate: td, netPos: 0, prevPos: 0, bought: 1, sold: 1 }, 'Updated')]));
  c = await attendre(async () => { const l = await carnet(); return l.some(x => x.startsWith('1301-1302')) ? l : null; }, 25000, 200);
  ok(c && c.find(x => x.startsWith('1301-1302')) === '1301-1302:L:20:' + hP(e0), 'sans paire de Tradovate, l’instantané en morceaux et le contrat lu seul : le trade arrive quand même (long MES, +$20) : ' + JSON.stringify(c && c.find(x => x.startsWith('1301-1302'))));
  ok(c && Date.now() - tA < 15000, '… en ' + ((Date.now() - tA) / 1000).toFixed(1) + ' s (le temps laissé à la vraie paire)');
  await m.evaluate(() => { try { openPhase('challenge'); } catch (e) {} }); await pause(700);
  const fl = await attendre(() => m.evaluate(() => { const e = document.querySelector('#tvx-pref .tvx-flux'); return e ? e.textContent : ''; }), 4000);
  ok(/a lu \d+ exécutions → \d+ trades/.test(fl || '') && /apparié/.test(fl || ''), 'Mes comptes dit ce que l’onglet Tradovate a lu aujourd’hui : « ' + fl + ' »');
  await m.screenshot({ path: S + 'shots/tvxe2e_flux_' + W + '.png' });
  await m.evaluate(() => { try { closeSettings(); } catch (e) {} });
}

// ── 0.10.3 : « Rapports » dans un menu qui se referme (9 novembre 2026, le vrai Tradovate : « L'extension ne trouve pas le bouton
// Rapports de Tradovate », alors que le trader l'ouvrait lui-même — le chemin n'était jamais retenu) ──
{
  await tv.evaluate(() => {
    window.__menu = 0;
    const vieux = document.getElementById('btn-rapports'); vieux.style.display = 'none';      // plus de bouton nommé visible
    const b = document.createElement('span'); b.id = 'menu'; b.textContent = '☰';
    Object.assign(b.style, { position: 'fixed', top: '60px', right: '60px', width: '24px', height: '24px', display: 'inline-block', background: '#444', color: '#fff' });
    b.addEventListener('click', () => {
      window.__menu++;
      if (document.getElementById('menu-l')) return;
      const l = document.createElement('div'); l.id = 'menu-l';
      Object.assign(l.style, { position: 'fixed', top: '90px', right: '60px', width: '140px', background: '#333', color: '#fff' });
      l.innerHTML = '<div class="mi">Comptes</div><div class="mi">Rapports</div><div class="mi">Réglages</div>';
      [...l.children].forEach(x => Object.assign(x.style, { height: '24px', display: 'block' }));
      l.children[1].addEventListener('click', () => { l.remove(); setTimeout(() => vieux.click(), 400); });   // le menu se referme, la fenêtre s'ouvre ensuite
      document.body.appendChild(l);
    });
    document.body.appendChild(b);
  });
  // le trader ouvre lui-même ses rapports (de vrais clics) : le chemin est retenu en deux étapes
  await tv.click('#menu'); await pause(300);
  await tv.click('#menu-l >> text=Rapports');
  const ch = await attendre(async () => { const d = await disque(); return d.cheminRapports && d.cheminRapports.v === 2 ? d.cheminRapports : null; }, 8000);
  ok(ch && ch.etapes.length === 2 && ch.etapes[0].txt === '☰' && ch.etapes[1].txt === 'Rapports', 'le chemin vers Rapports est retenu, même quand le menu se referme : ' + JSON.stringify(ch && ch.etapes.map(e => e.txt)));
  await tv.click('#rap-x'); await pause(300);
  // le compte redevient à relever : l'extension refait le chemin seule (le menu, puis Rapports), « Cette année », Aller
  await m.evaluate(() => { const A = getUserData().accounts; Object.keys(A).forEach(k => { const x = A[k].tvx; if (x && x.id === 89) { delete x.histo; delete x.hfr; delete x.hde; } }); });
  await ctx.serviceWorkers()[0].evaluate(() => new Promise(r => chrome.storage.local.remove('autoHisto', r)));
  const ouv0 = await tv.evaluate(() => window.__ouvertures), menu0 = await tv.evaluate(() => window.__menu), tA = Date.now();
  await relancer();
  const au2 = await attendre(async () => { const d = await disque(); const a = (d.autoHisto || {})['demo|89']; return a && a.at > tA ? a : null; }, 90000, 1000);
  const ui2 = await tv.evaluate(() => ({ ouv: window.__ouvertures, menu: window.__menu, per: window.__periode, modale: !!document.getElementById('rap-modale'), ordre: window.__ordre }));
  // (le relevé servi est le même que tout à l'heure : le crochet ne republie pas un relevé identique — « reponse » ; un vrai
  // relevé neuf donne « ok »)
  ok(au2 && (au2.etat === 'ok' || au2.etat === 'reponse') && ui2.ouv === ouv0 + 1 && ui2.menu === menu0 + 1 && ui2.per === 'annee' && !ui2.modale && ui2.ordre === 0,
    'l’extension refait seule le chemin appris (le menu, Rapports), choisit « Cette année », clique Aller et referme : ' + JSON.stringify({ au2, ui2 }));
}

// ── 0.10.4 : le relevé dans un cadre du serveur de rapports (9 novembre 2026 : « ça ne récupère pas les autres jours » ; aucun
// relevé n'était jamais arrivé à Minotor — l'extension ne regardait ni les cadres ni le serveur de rapports) ──
{
  const KF = await m.evaluate(() => Object.keys(getUserData().accounts).find(k => getUserData().accounts[k].tvx && getUserData().accounts[k].tvx.id === 89));
  await tv.evaluate(() => {
    const l = document.getElementById('menu-l'); if (l) l.remove();
    const b = document.getElementById('menu'), nb = b.cloneNode(true); b.replaceWith(nb);       // le menu ouvre maintenant la fenêtre au cadre
    nb.addEventListener('click', () => {
      window.__menu++;
      if (document.getElementById('menu-l')) return;
      const l2 = document.createElement('div'); l2.id = 'menu-l';
      Object.assign(l2.style, { position: 'fixed', top: '90px', right: '60px', width: '140px', background: '#333', color: '#fff' });
      l2.innerHTML = '<div class="mi">Comptes</div><div class="mi">Rapports</div>';
      [...l2.children].forEach(x => Object.assign(x.style, { height: '24px', display: 'block' }));
      l2.children[1].addEventListener('click', () => {
        l2.remove(); window.__ouvertures++;
        const mo = document.createElement('div'); mo.id = 'rap-cadre';
        Object.assign(mo.style, { position: 'fixed', top: '50px', left: '50px', width: '900px', height: '600px', background: '#222' });
        mo.innerHTML = '<span id="cadre-x">×</span><iframe id="cadre" src="https://rpt-demo.tradovateapi.com/vue.html?account=PA-APEX-123456-02"></iframe>';
        document.body.appendChild(mo);
        Object.assign(document.getElementById('cadre-x').style, { position: 'absolute', top: '8px', right: '8px', width: '20px', height: '20px', display: 'inline-block' });
        Object.assign(document.getElementById('cadre').style, { position: 'absolute', top: '40px', left: '0', width: '880px', height: '540px', border: '0' });
        document.getElementById('cadre-x').addEventListener('click', () => mo.remove());
      });
      document.body.appendChild(l2);
    });
  });
  const ch0 = ((await disque()).cheminRapports || {}).at || 0;
  // le trader ouvre lui-même : le chemin est appris quand le cadre du relevé paraît
  await tv.click('#menu'); await pause(300);
  await tv.click('#menu-l >> text=Rapports');
  const chA = await attendre(async () => { const d = await disque(); return d.cheminRapports && d.cheminRapports.at > ch0 ? d.cheminRapports : null; }, 10000);
  ok(chA && chA.etapes.map(e => e.txt).join(' › ') === '☰ › Rapports', 'le relevé s’ouvre dans un cadre : le chemin est appris quand le cadre paraît (' + JSON.stringify(chA && chA.etapes.map(e => e.txt)) + ')');
  // il choisit « Cette année » et clique Aller DANS le cadre : le tableau à l'écran est lu, vendredi arrive dans Minotor
  const fCadre = () => tv.frames().find(x => /vue\.html/.test(x.url()));
  await fCadre().evaluate(async () => { document.getElementById('dd').click(); await new Promise(r => setTimeout(r, 200));
    [...document.querySelectorAll('#dd-l li')].find(li => li.textContent === 'Cette année').click(); await new Promise(r => setTimeout(r, 200)); document.getElementById('aller').click(); });
  const ven = await attendre(() => m.evaluate(k => { const a = getUserData().accounts[k]; const T = (a.funded.tv.trades || []).filter(t => t.date === '2026-11-06'); return T.length === 2 ? { n: T.length, o: T.every(t => t.o === 'h'), hder: a.tvx.hder } : null; }, KF), 15000);
  ok(ven && ven.o && ven.hder && ven.hder.de === '2026-11-06', 'le relevé lu à l’écran dans son cadre : les trades du vendredi arrivent dans Minotor (' + JSON.stringify(ven) + ')');
  await m.evaluate(() => { try { openPhase('challenge'); } catch (e) {} }); await pause(800);
  const pr = await m.evaluate(() => { const e = document.getElementById('tvx-pref'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; });
  ok(/Dernier relevé vu par l’extension à \d\d:\d\d : rpt-demo\.tradovateapi\.com · lu à l’écran · compte PA-APEX-123456-02 · 2 trades lus/.test(pr), 'Mes comptes dit ce que l’extension a vu : « ' + (pr.match(/Dernier relevé vu[^.]*\./) || [''])[0] + ' »');
  await m.evaluate(() => { try { closeSettings(); } catch (e) {} });
  await tv.click('#cadre-x'); await pause(300);
  // l'ouverture automatique, de bout en bout : le menu, Rapports, puis « Cette année » et Aller dans le cadre, la fenêtre refermée
  await m.evaluate(k => { const x = getUserData().accounts[k].tvx; delete x.histo; delete x.hfr; delete x.hde; }, KF);
  await ctx.serviceWorkers()[0].evaluate(() => new Promise(r => chrome.storage.local.remove('autoHisto', r)));
  const ouvA = await tv.evaluate(() => window.__ouvertures), tB = Date.now();
  await relancer();
  const au3 = await attendre(async () => { const d = await disque(); const a = (d.autoHisto || {})['demo|89']; return a && a.at > tB ? a : null; }, 150000, 1000);
  const fait = (await disque()).releverFait;
  const ui3 = await tv.evaluate(() => ({ ouv: window.__ouvertures, cadre: !!document.getElementById('rap-cadre'), ordre: window.__ordre }));
  ok(au3 && au3.etat === 'ok' && fait && fait.etat === 'jours-ok' && ui3.ouv === ouvA + 1 && !ui3.cadre && ui3.ordre === 0,
    'seule : le menu, Rapports, « Cette année » et Aller dans le cadre (liste maison), le relevé lu, la fenêtre refermée (' + JSON.stringify({ au3, fait, ui3 }) + ')');
  const jeu = await attendre(() => m.evaluate(k => (getUserData().accounts[k].funded.tv.trades || []).some(t => t.date === '2026-11-05'), KF), 10000);
  ok(jeu, '… et le trade du jeudi qu’il ajoute arrive dans Minotor');
  // 0.10.6 : puis chaque journée relevée seule (« Date personnalisée », le champ JOUR, Aller) : ses frais exacts, son Total P/L
  ok(fait && fait.ok === 2 && fait.n === 2 && au3.jours && au3.jours.etat === 'ok' && au3.jours.ok === 2,
    '0.10.6 : après l’année, vendredi et jeudi relevés seuls, l’un après l’autre (' + JSON.stringify({ fait, jours: au3 && au3.jours }) + ')');
  const fx = await attendre(() => m.evaluate(k => { const tv = getUserData().accounts[k].funded.tv; const v = tv.fraisJour['2026-11-06'], j = tv.fraisJour['2026-11-05'];
    return v === 1.2 && j === 0.8 ? { v, j, sv: tv.fraisS['2026-11-06'], sj: tv.fraisS['2026-11-05'], pl: (getUserData().accounts[k].funded.days.find(d => String(d.date).slice(0, 10) === '2026-11-06') || {}).pl } : null; }, KF), 10000);
  ok(fx && fx.sv === 'r1' && fx.sj === 'r1' && fx.pl === Math.round((24 - 40 - 1.2) * 100) / 100,
    '… chaque journée prend ses frais exacts (vendredi 1,20 $, jeudi 0,80 $, au lieu de 1,50 et 0,50 au prorata de l’année) : vendredi à ' + (fx && fx.pl) + ' $ (' + JSON.stringify(fx) + ')');
  const jl = (await disque()).joursLus || {};
  ok(Object.keys(jl['PA-APEX-123456-02'] || {}).sort().join(',') === '2026-11-05,2026-11-06', '… et l’extension retient les journées déjà relevées seules (' + JSON.stringify(Object.keys(jl['PA-APEX-123456-02'] || {})) + ')');
}

// ── 0.10.5 : un relevé dessiné en grille (des div, pas un tableau) — lu quand même ──
{
  const KF = await m.evaluate(() => Object.keys(getUserData().accounts).find(k => getUserData().accounts[k].tvx && getUserData().accounts[k].tvx.id === 89));
  await tv.evaluate(() => {
    const mo = document.createElement('div'); mo.id = 'rap-grille';
    Object.assign(mo.style, { position: 'fixed', top: '50px', left: '50px', width: '900px', height: '600px', background: '#222' });
    mo.innerHTML = '<iframe id="cadre2" src="https://rpt-demo.tradovateapi.com/vue.html?account=PA-APEX-123456-02&grille=1"></iframe>';
    document.body.appendChild(mo);
    Object.assign(document.getElementById('cadre2').style, { width: '880px', height: '540px', border: '0' });
  });
  const fG = await attendre(async () => tv.frames().find(x => /grille=1/.test(x.url())), 8000);
  await pause(800);
  await fG.evaluate(async () => { document.getElementById('dd').click(); await new Promise(r => setTimeout(r, 200));
    [...document.querySelectorAll('#dd-l li')].find(li => li.textContent === 'Cette année').click(); await new Promise(r => setTimeout(r, 200)); document.getElementById('aller').click(); });
  const g3 = await attendre(() => m.evaluate(k => { const L = (getUserData().accounts[k].funded.tv.trades || []).filter(t => t.date === '2026-11-03').map(t => t.brut); return L.length ? L : null; }, KF), 15000);
  ok(g3 && g3.length === 1 && g3[0] === 30, 'un relevé dessiné en grille (des div) : lu quand même, le trade du 3 novembre arrive (' + JSON.stringify(g3) + ')');
  await tv.evaluate(() => document.getElementById('rap-grille').remove());
}

// ── 0.10.5 : « Rapports » caché dans un menu que personne n'a montré (« l'extension doit aller d'elle-même regarder les autres
// jours ») — elle ouvre elle-même les menus de la barre du haut, jamais « Se déconnecter », referme celui qui n'a pas Rapports ──
{
  const KF = await m.evaluate(() => Object.keys(getUserData().accounts).find(k => getUserData().accounts[k].tvx && getUserData().accounts[k].tvx.id === 89));
  await tv.evaluate(() => {
    const vieux = document.getElementById('menu'); if (vieux) vieux.remove();
    const vl = document.getElementById('menu-l'); if (vl) vl.remove();
    window.__deco = 0; window.__plus = 0; window.__nav = 0;
    const barre = document.createElement('div'); barre.id = 'barre2';
    Object.assign(barre.style, { position: 'fixed', top: '4px', right: '200px', height: '32px', display: 'flex', gap: '8px' });
    barre.innerHTML = '<button id="deco" aria-haspopup="menu" class="menu-user">Se déconnecter</button><button id="plus" aria-haspopup="menu" class="more-btn">⋮</button>'
      + '<div id="nav" class="nav-toggle" aria-expanded="false"><i class="icon-bars"></i></div>';
    document.body.appendChild(barre);
    ['plus', 'nav'].forEach(id => Object.assign(document.getElementById(id).style, { width: '30px', height: '30px', display: 'inline-block', background: '#444' }));
    document.getElementById('deco').addEventListener('click', () => { window.__deco++; });
    const basculer = (id, items, surRapports) => document.getElementById(id).addEventListener('click', () => {
      window['__' + id]++;
      const ex = document.getElementById(id + '-l'); if (ex) { ex.remove(); return; }
      const l = document.createElement('div'); l.id = id + '-l';
      Object.assign(l.style, { position: 'fixed', top: '44px', right: '200px', width: '180px', background: '#333', color: '#fff' });
      l.innerHTML = items.map(t => '<div class="mi">' + t + '</div>').join('');
      [...l.children].forEach(x => Object.assign(x.style, { height: '24px', display: 'block' }));
      if (surRapports) [...l.children].find(x => x.textContent === 'Rapports du compte').addEventListener('click', () => { l.remove(); surRapports(); });
      document.body.appendChild(l);
    });
    basculer('plus', ['Réglages', 'Aide', 'Thème'], null);
    basculer('nav', ['Comptes', 'Rapports du compte'], () => {
      window.__ouvertures++;
      const mo = document.createElement('div'); mo.id = 'rap-cadre';
      Object.assign(mo.style, { position: 'fixed', top: '50px', left: '50px', width: '900px', height: '600px', background: '#222' });
      mo.innerHTML = '<span id="cadre-x">×</span><iframe id="cadre" src="https://rpt-demo.tradovateapi.com/vue.html?account=PA-APEX-123456-02"></iframe>';
      document.body.appendChild(mo);
      Object.assign(document.getElementById('cadre-x').style, { position: 'absolute', top: '8px', right: '8px', width: '20px', height: '20px', display: 'inline-block' });
      Object.assign(document.getElementById('cadre').style, { position: 'absolute', top: '40px', left: '0', width: '880px', height: '540px', border: '0' });
      document.getElementById('cadre-x').addEventListener('click', () => mo.remove());
    });
  });
  const sw = ctx.serviceWorkers()[0];
  await m.evaluate(k => { const x = getUserData().accounts[k].tvx; delete x.histo; delete x.hfr; delete x.hde; }, KF);
  await sw.evaluate(() => new Promise(r => chrome.storage.local.remove(['autoHisto', 'cheminRapports'], r)));
  const ouvC = await tv.evaluate(() => window.__ouvertures), tC = Date.now();
  await relancer();
  const au4 = await attendre(async () => { const d = await disque(); const a = (d.autoHisto || {})['demo|89']; return a && a.at > tC ? a : null; }, 150000, 1000);
  const dk4 = await disque(), ch4 = dk4.cheminRapports;
  const ui4 = await tv.evaluate(() => ({ ouv: window.__ouvertures, deco: window.__deco, plus: window.__plus, nav: window.__nav, plusOuvert: !!document.getElementById('plus-l'), navOuvert: !!document.getElementById('nav-l'), cadre: !!document.getElementById('rap-cadre'), ordre: window.__ordre }));
  ok(au4 && au4.etat === 'ok' && au4.v === '0.10.6' && ui4.ouv === ouvC + 1 && ui4.nav === 1 && !ui4.navOuvert && !ui4.cadre && ui4.ordre === 0,
    'personne n’a montré le chemin : l’extension ouvre elle-même le menu qui porte « Rapports du compte », relève « Cette année » dans le cadre et referme (' + JSON.stringify({ au4, ui4 }) + ')');
  ok(ui4.deco === 0, '… sans jamais toucher à « Se déconnecter »');
  ok(ui4.plus === 2 && !ui4.plusOuvert, '… le menu ⋮ sans Rapports ouvert puis refermé (' + ui4.plus + ' clics)');
  ok(ch4 && ch4.auto === 1 && ch4.etapes.length === 2 && ch4.etapes[1].txt === 'Rapports du compte', '… et le chemin trouvé est retenu pour la fois suivante (' + JSON.stringify(ch4 && ch4.etapes.map(e => e.txt || e.cls)) + ')');
  // aucun menu n'a Rapports : l'échec dit ce qu'elle a ouvert et vu, dans Mon profil
  await tv.evaluate(() => { document.getElementById('nav').remove(); });
  await m.evaluate(k => { const x = getUserData().accounts[k].tvx; delete x.histo; delete x.hfr; delete x.hde; }, KF);
  await sw.evaluate(() => new Promise(r => chrome.storage.local.remove(['autoHisto', 'cheminRapports'], r)));
  const tD = Date.now();
  await relancer();
  const au5 = await attendre(async () => { const d = await disque(); const a = (d.autoHisto || {})['demo|89']; return a && a.at > tD ? a : null; }, 150000, 1000);
  const ui5 = await tv.evaluate(() => ({ deco: window.__deco, plusOuvert: !!document.getElementById('plus-l') }));
  const vu5 = au5 && au5.menus && au5.menus.vus.find(x => x.m === '⋮');
  ok(au5 && au5.etat === 'bouton' && vu5 && vu5.l.join(',') === 'Réglages,Aide,Thème' && ui5.deco === 0 && !ui5.plusOuvert,
    'aucun menu ne porte Rapports : « bouton », avec les menus ouverts et ce qu’ils montraient (' + JSON.stringify({ au5, ui5 }) + ')');
  await m.evaluate(() => { try { openPhase('funded'); } catch (e) {} });
  const pr5 = await attendre(() => m.evaluate(() => { const e = document.getElementById('tvx-pref'); const t = e ? e.textContent.replace(/\s+/g, ' ') : ''; return /Menus ouverts/.test(t) ? t : null; }), 8000);
  ok(pr5 && /Menus ouverts : « ⋮ » \(Réglages, Aide, Thème\)/.test(pr5), 'Mes comptes dit les menus que l’extension a ouverts : « ' + ((pr5 || '').match(/L’extension ne trouve pas[^.]*\.[^.]*\./) || [''])[0] + ' »');
  await m.screenshot({ path: S + 'shots/tvxe2e_menus_' + W + '.png' });
  await m.evaluate(() => { try { closeSettings(); } catch (e) {} });
  await tv.evaluate(() => { const b = document.getElementById('barre2'); if (b) b.remove(); });
}

// ── Rien vers Tradovate, rien de cassé ──
ok(wsRoutes.every(u => /^wss:\/\/(demo|md-demo)\.tradovateapi\.com\//.test(u)) && wsRoutes.length === 4, 'seules les sockets de la page simulée ont été ouvertes, deux par chargement (l’extension n’en ouvre aucune) : ' + wsRoutes.length);
ok(errs.length === 0, 'aucune erreur de page' + (errs.length ? ' — ' + errs.slice(0, 4).join(' | ') : ''));
await ctx.close();
console.log(ko ? ('\n✗ ' + ko + ' échec(s)') : '\n✓ tvxe2e : tout passe');
process.exit(ko ? 1 : 0);
