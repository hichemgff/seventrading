/* Le service worker de l'extension (extension/tradovate-minotor/sw.js) : la file
 * d'attente, les comptes vus, l'accusé de réception. Dans un bac à sable Node
 * (chrome.* et importScripts simulés), sans navigateur.
 *
 *   node outils/tests/tvxsw.mjs
 */
import vm from 'vm';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const ICI = dirname(fileURLToPath(import.meta.url));
const EXT = join(ICI, '..', '..', 'extension', 'tradovate-minotor');

let ok = 0, ko = 0;
function t(nom, cond) { if (cond) ok++; else { ko++; console.error('✗', nom); } }

// ── Le bac à sable : un faux chrome, un faux stockage, importScripts ──
let horloge = 1000;
const store = {};
const listeners = { message: null, installed: null };
const chrome = {
  storage: { local: {
    get: (keys, cb) => { const o = {}; (keys || []).forEach(k => { if (k in store) o[k] = store[k]; }); cb(o); },
    set: (o) => { Object.assign(store, JSON.parse(JSON.stringify(o))); }
  } },
  runtime: {
    onMessage: { addListener: (fn) => { listeners.message = fn; } },
    onInstalled: { addListener: (fn) => { listeners.installed = fn; } },
    getURL: (p) => p
  },
  tabs: { create: () => {} }
};
const FakeDate = function (...a) { return new Date(...a); };
FakeDate.now = () => horloge; FakeDate.parse = Date.parse; FakeDate.UTC = Date.UTC;
const ctx = {
  self: {}, chrome, console,
  Date: FakeDate,
  Object, Array, JSON, Math, String, Number, Boolean,
  setTimeout: (f) => f && f(), Promise
};
ctx.self.importScripts = (f) => vm.runInContext(fs.readFileSync(join(EXT, f), 'utf8'), ctx, { filename: f });
ctx.importScripts = ctx.self.importScripts;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(join(EXT, 'sw.js'), 'utf8'), ctx, { filename: 'sw.js' });

const P = ctx.self.TVXParse;
t('parse.js chargé par importScripts', !!P);

// Un appel au worker, comme chrome.runtime.sendMessage, qui rend la réponse.
function envoyer(msg) {
  return new Promise((res) => {
    let rep = {};
    const r = listeners.message(msg, {}, (x) => { rep = x; });
    // onMessage rend true (asynchrone) ; la réponse arrive dans le callback, résolu par nos faux setTimeout/Promise.
    setTimeout(() => res(rep), 0);
  });
}

// Une trame de synchro avec un compte et un trade complet.
function trame() {
  return 'a' + JSON.stringify([{ s: 200, i: 1, d: {
    users: [{ id: 7 }],
    accounts: [{ id: 88, name: 'APEX-123456-07', evaluationSize: 50000 }],
    products: [{ id: 2, name: 'MNQ', valuePerPoint: 2 }],
    contractMaturities: [{ id: 20, productId: 2 }],
    contracts: [{ id: 200, name: 'MNQZ6', contractMaturityId: 20 }],
    orders: [{ id: 900, accountId: 88 }, { id: 901, accountId: 88 }],
    fills: [
      { id: 101, orderId: 900, contractId: 200, timestamp: '2026-10-16T13:31:02Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Buy', qty: 2, price: 21000.25 },
      { id: 103, orderId: 901, contractId: 200, timestamp: '2026-10-16T13:35:10Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Sell', qty: 2, price: 21010.25 }
    ],
    fillPairs: [{ id: 50, buyFillId: 101, sellFillId: 103, qty: 2, buyPrice: 21000.25, sellPrice: 21010.25, active: true }],
    cashBalances: [{ accountId: 88, tradeDate: { year: 2026, month: 10, day: 16 }, realizedPnL: 40 }]
  } }]);
}

async function run() {
  // Le flux arrive, mais aucun compte n'est encore demandé par Minotor.
  await envoyer({ k: 'ev', env: 'demo', events: P.frames(trame()) });
  let e = await envoyer({ k: 'etat' });
  t('le compte est vu', e.comptes['demo|88'] && e.comptes['demo|88'].nom === 'APEX-123456-07');
  t('aucun lot tant que le compte n’est pas relié', e.enAttente === 0);

  // Minotor relie le compte (ready) : le lot apparaît.
  let r = await envoyer({ k: 'ready', uid: 'u1', envoyer: ['demo|88'] });
  t('ready rend le lot en attente', r.lots.length === 1 && r.lots[0].rows.length === 1);
  t('le lot porte l’id buy-sell', r.lots[0].rows[0].id === '101-103');
  t('le lot porte le realizedPnL', r.lots[0].rp[0].pnl === 40);

  // Un pull rend le même lot ; sans accusé, il reste.
  r = await envoyer({ k: 'pull' });
  t('pull rend le lot', r.lots.length === 1);

  // Accusé de réception : le lot part et ne revient pas.
  await envoyer({ k: 'ack', lotId: 'demo|88' });
  r = await envoyer({ k: 'pull' });
  t('après l’accusé, plus de lot', r.lots.length === 0);

  // La même trame rejouée n'ajoute rien (déjà accusé).
  await envoyer({ k: 'ev', env: 'demo', events: P.frames(trame()) });
  r = await envoyer({ k: 'pull' });
  t('rejeu après accusé : rien de neuf', r.lots.length === 0);

  // Un nouveau trade sur le même compte refait un lot.
  horloge = 2000;
  const t2 = 'a' + JSON.stringify([
    { e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id: 110, orderId: 902, contractId: 200, timestamp: '2026-10-16T14:00:00Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Buy', qty: 1, price: 21050 } } },
    { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 902, accountId: 88 } } },
    { e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id: 111, orderId: 903, contractId: 200, timestamp: '2026-10-16T14:04:00Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Sell', qty: 1, price: 21060 } } },
    { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 903, accountId: 88 } } },
    { e: 'props', d: { entityType: 'fillPair', eventType: 'Created', entity: { id: 51, buyFillId: 110, sellFillId: 111, qty: 1, buyPrice: 21050, sellPrice: 21060, active: true } } }
  ]);
  await envoyer({ k: 'ev', env: 'demo', events: P.frames(t2) });
  r = await envoyer({ k: 'pull' });
  t('un nouveau trade refait un lot', r.lots.length === 1 && r.lots[0].rows.length === 1 && r.lots[0].rows[0].id === '110-111');

  console.log((ko ? '✗' : '✓') + ' sw.js : ' + ok + ' passent, ' + ko + ' échouent');
  process.exit(ko ? 1 : 0);
}
run();
