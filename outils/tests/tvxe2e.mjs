/* La synchro Tradovate de bout en bout, avec la VRAIE extension chargée dans
 * Chromium (extension/tradovate-minotor, --load-extension) : le crochet dans la
 * page Tradovate, le pont, le service worker, le relais dans l'onglet Minotor, et
 * le module de Minotor (outils/tradovate/sync.js) dans index.html.
 *
 * Rien ne sort vers Tradovate : trader.tradovate.com est une page simulée (routée,
 * avec une CSP comme la vraie), ses sockets sont simulées par Playwright
 * (routeWebSocket : jamais de connexion au vrai serveur ; ce que la page y envoie est
 * gardé, et le serveur simulé répond à la demande de l'historique du solde, 0.6), et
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
 * détecté) ; depuis la 0.6, l'historique du solde d'un compte relié, demandé une fois sur la socket de trading,
 * jusqu'aux séances passées et au payout proposé.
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
  headers: { 'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src " + TV_CONNECT },
  body: TRADOVATE }));
// Le relevé « Performance » : Playwright le sert (jamais de vrai réseau). Une ligne redit le trade du jour
// (même id 101-103 → pas de doublon), deux ramènent des semaines passées.
const CSVH = [
  'symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration',
  'MNQZ6,0.01,0,0.25,101,103,2,21000.25,21010.25,40,10/03/2026 15:31:02,10/03/2026 15:35:10,248',
  'MNQZ6,0.01,0,0.25,701,702,1,21000,21012,24,10/03/2026 15:31:00,10/03/2026 15:33:00,120',
  'MNQZ6,0.01,0,0.25,703,704,2,21010,21030,80,10/06/2026 16:00:00,10/06/2026 16:05:00,300'
].join('\r\n');
await ctx.route('https://rpt-demo.tradovateapi.com/**', r => {
  // Comme le serveur de Tradovate : un relevé cross-origin avec un jeton en en-tête → pré-vol CORS.
  const cors = { 'access-control-allow-origin': 'https://trader.tradovate.com', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'POST,OPTIONS' };
  if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors, body: '' });
  r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify({ data: CSVH }) });
});

// Les sockets de Tradovate sont simulées ici, jamais ouvertes vers le vrai serveur (8 novembre 2026 : l'agent proxy de
// l'environnement de test les menait jusqu'à demo.tradovateapi.com malgré --host-resolver-rules). Ce que la page y envoie
// est gardé ; le serveur simulé répond à la demande de l'historique du solde (0.6) quand le test le lui dit (wsRepond).
const wsRoutes = [], wsRecus = []; let wsRepond = null;
await ctx.routeWebSocket(/tradovateapi\.com/, ws => {
  wsRoutes.push(ws.url());
  ws.onMessage(m => {
    const t = String(m); wsRecus.push({ url: ws.url(), m: t });
    // 0.7 : toutes les sources — les mouvements, les soldes et les ordres d'un compte ; les exécutions, leurs paires, les contrats.
    const q = /^([a-zA-Z]+\/[a-zA-Z]+)\n(\d+)\n(?:masterid=(\d+)|ids=([\d,]+))?\n$/.exec(t);
    if (!q || !wsRepond) return;
    const R = { 'cashBalanceLog/deps': (wsRepond.cbl || {})[q[3]], 'cashBalance/deps': (wsRepond.cb || {})[q[3]], 'order/deps': (wsRepond.ord || {})[q[3]],
      'fill/list': wsRepond.fills, 'fillPair/list': wsRepond.pairs, 'contract/items': wsRepond.contrats }[q[1]];
    ws.send('a' + JSON.stringify([{ s: 200, i: Number(q[2]), d: R || [] }]));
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

// ── La liaison, depuis Mon profil, par la liste de choix maison ──
ok(!!(await attendre(() => m.evaluate(() => !!TVX.vus['demo|88']), 4000)), 'Minotor voit le compte Tradovate (comptes, par le stockage de l’extension)');
await m.evaluate(() => openSettings()); await pause(600);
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
await m.evaluate(() => { openSettings(); }); await pause(500);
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

// ── 0.6 : l'historique du solde d'un compte relié, demandé une fois à Tradovate sur la socket déjà ouverte ──
// (8 novembre 2026 : « quand une personne connecte un compte qui a déjà du PNL, ça importe ça de manière automatique »)
const U = (d, h) => d + 'T' + (h || '14:00:00') + '.000Z';
const L88 = [
  { id: 1, accountId: 88, timestamp: U('2026-09-30', '09:00:00'), cashChangeType: 'Deposit', delta: 50000 },
  { id: 2, accountId: 88, timestamp: U('2026-10-03'), cashChangeType: 'TradePaired', delta: 64, fillPairId: 5 },   // la séance du 3 est déjà là (le relevé)
  { id: 3, accountId: 88, timestamp: U('2026-10-08'), cashChangeType: 'TradePaired', delta: 150, fillPairId: 6, comment: 'NE-DOIT-PAS-PASSER' },
  { id: 4, accountId: 88, timestamp: U('2026-10-08', '14:00:02'), cashChangeType: 'Commission', delta: -2.6, fillId: 61 }
];
const L89 = [
  { id: 11, accountId: 89, timestamp: U('2026-10-14', '09:00:00'), cashChangeType: 'Deposit', delta: 50000 },
  { id: 12, accountId: 89, timestamp: U('2026-10-20'), cashChangeType: 'TradePaired', delta: 500, fillPairId: 7 },
  { id: 13, accountId: 89, timestamp: U('2026-10-27'), cashChangeType: 'Withdrawal', delta: -1000 }
];
const demandesCbl = () => wsRecus.filter(x => /^cashBalanceLog\//.test(x.m));
const avantCbl = demandesCbl().length;
ok(avantCbl >= 1 && demandesCbl().every(x => /^wss:\/\/demo\./.test(x.url)), 'à la liaison, l’extension a demandé l’historique du solde sur la socket de trading (jamais celle du marché)');
// Le serveur simulé répond désormais ; l'onglet Tradovate rouvert (le cas d'un trader qui relie puis revient sur Tradovate).
// 0.7 : une exécution aller-retour du 28 octobre sur le compte 88, sur un contrat que l'onglet ne connaît pas (MESZ6).
const PASSE = { fills: [{ id: 801, orderId: 980, contractId: 201, timestamp: U('2026-10-28', '14:00:00'), tradeDate: { year: 2026, month: 10, day: 28 }, action: 'Buy', qty: 1, price: 5800, active: true },
    { id: 802, orderId: 981, contractId: 201, timestamp: U('2026-10-28', '14:05:00'), tradeDate: { year: 2026, month: 10, day: 28 }, action: 'Sell', qty: 1, price: 5810, active: true }],
  pairs: [{ id: 501, positionId: 77, buyFillId: 801, sellFillId: 802, qty: 1, buyPrice: 5800, sellPrice: 5810, active: true }],
  ord: { 88: [{ id: 980, accountId: 88, contractId: 201 }, { id: 981, accountId: 88, contractId: 201 }] },
  contrats: [{ id: 201, name: 'MESZ6', contractMaturityId: 21 }] };
wsRepond = Object.assign({ cbl: { 88: L88, 89: L89 }, cb: { 89: [{ id: 5, accountId: 89, tradeDate: { year: 2026, month: 10, day: 20 }, amount: 50000, realizedPnL: 500 }] } }, PASSE);
await tv.reload(); await tv.evaluate(() => window.__ouvrir());
await tv.evaluate(s => window.__recevoir(0, s), SNAP);
await tv.evaluate(s => window.__recevoir(0, s), 'a' + JSON.stringify([props('account', { id: 89, name: 'PA-APEX-123456-02', userId: 7, active: true })]));
ok(!!(await attendre(async () => { const d = await disque(); return d.cbl && d.cbl['demo|88'] && d.cbl['demo|89'] && d.cbl['demo|88'].s === 200 && d.cbl['demo|89'].s === 200; }, 8000)), 'Tradovate répond : le worker garde les deux historiques');
const apres = demandesCbl().slice(avantCbl);
const dem = apres.map(x => /^cashBalanceLog\/deps\n(97\d+)\nmasterid=(\d+)\n$/.exec(x.m)).filter(Boolean);
ok(dem.length === 2 && dem.map(x => x[2]).sort().join() === '88,89', 'une demande par compte relié, une fois, avec un identifiant à part (97…) : ' + JSON.stringify(apres.map(x => x.m.replace(/\n/g, '⏎'))));
const EPS = /^(cashBalanceLog\/deps|cashBalance\/deps|order\/deps|fill\/list|fillPair\/list|contract\/items)\n97\d+\n/;
ok(wsRecus.every(x => !/authorize|JETON|Bearer/i.test(x.m)) && wsRecus.every(x => EPS.test(x.m)), 'seules des lectures de l’historique partent vers Tradovate, jamais un jeton : ' + JSON.stringify([...new Set(wsRecus.map(x => x.m.split('\n')[0]))]));
const eps = apres.length ? wsRecus.slice(wsRecus.indexOf(apres[0])).map(x => x.m.split('\n')[0]) : [];
ok(['cashBalance/deps', 'order/deps', 'fill/list', 'fillPair/list', 'contract/items'].every(e => eps.includes(e)) && eps.filter(e => e === 'fill/list').length === 1, '0.7 : toutes les sources, les listes une fois par page, les contrats inconnus ensuite : ' + JSON.stringify(eps));
const t28 = await attendre(() => m.evaluate(n => { const a = getUserData().accounts[n].challenge; const t = (a.tv.trades || []).find(x => x.id === '801-802'); const d = (a.days || []).find(x => String(x.date).slice(0, 10) === '2026-10-28'); return t && d ? { sym: t.sym, brut: t.brut, date: t.date, pl: d.pl, o: t.o } : null; }, C.nom), 8000);
ok(t28 && t28.sym === 'MESZ6' && t28.brut === 50 && t28.date === '2026-10-28' && typeof t28.pl === 'number', '0.7 : une exécution passée du 28 octobre arrive comme un trade, avec sa séance (' + JSON.stringify(t28) + ')');
const srcP = await attendre(() => m.evaluate(n => { const c = getUserData().accounts[n].tvx.cbl; return c && c.src && c.src.trades ? c.src : null; }, C.nom), 5000);
ok(srcP && srcP.trades.n === 1 && srcP.executions.n === 2 && srcP.ordres.n === 2 && srcP.trades.de === '2026-10-28', '… et Minotor sait ce que chaque source a donné : ' + JSON.stringify(srcP));
ok(!JSON.stringify((await disque()).cbl || {}).includes('NE-DOIT-PAS-PASSER'), '… la réponse est réduite : ni commentaire ni opérateur sur le disque');
const s08 = await attendre(() => m.evaluate(n => { const d = (getUserData().accounts[n].challenge.days || []).find(x => String(x.date).slice(0, 10) === '2026-10-08'); return d ? { pl: d.pl, tvs: d.tvs } : null; }, C.nom), 6000);
ok(s08 && s08.pl === 147.4 && s08.tvs, 'le challenge relié reçoit sa séance passée du 8 octobre : +147,40 $ frais compris (' + JSON.stringify(s08) + ')');
ok((await m.evaluate(n => (getUserData().accounts[n].challenge.days || []).filter(x => String(x.date).slice(0, 10) === '2026-10-03').length, C.nom)) === 1, '… la séance du 3 octobre (du relevé) n’est pas doublée');
const f20 = await attendre(() => m.evaluate(k => { const a = getUserData().accounts[k]; const d = (a.funded.days || []).find(x => String(x.date).slice(0, 10) === '2026-10-20'); const r = (a.tvx.retraits || []).find(x => x.h); return d && r ? { pl: d.pl, m: r.montant, td: r.td } : null; }, F.k), 6000);
ok(f20 && f20.pl === 500 && f20.m === 1000 && f20.td === '2026-10-27', 'le financé relié reçoit sa séance du 20 octobre (+500 $) et son payout du 27 proposé (1 000 $)');
ok(!!(await attendre(async () => { const d = await disque(); return d.cblAck && d.cblAck['demo|88'] === d.cbl['demo|88'].emp && d.cblAck['demo|89'] === d.cbl['demo|89'].emp; }, 5000)), 'Minotor les accuse : l’extension ne les redonne plus');
// L'onglet Tradovate rechargé encore : rien n'est redemandé (l'historique est là).
const n2 = demandesCbl().length;
await tv.reload(); await tv.evaluate(() => window.__ouvrir());
await tv.evaluate(s => window.__recevoir(0, s), SNAP);
await pause(1500);
ok(demandesCbl().length === n2, 'l’onglet Tradovate rechargé ne redemande rien');

// ── Rien vers Tradovate, rien de cassé ──
ok(wsRoutes.every(u => /^wss:\/\/(demo|md-demo)\.tradovateapi\.com\//.test(u)) && wsRoutes.length === 6, 'seules les sockets de la page simulée ont été ouvertes, deux par chargement (l’extension n’en ouvre aucune) : ' + wsRoutes.length);
ok(errs.length === 0, 'aucune erreur de page' + (errs.length ? ' — ' + errs.slice(0, 4).join(' | ') : ''));
await ctx.close();
console.log(ko ? ('\n✗ ' + ko + ' échec(s)') : '\n✓ tvxe2e : tout passe');
process.exit(ko ? 1 : 0);
