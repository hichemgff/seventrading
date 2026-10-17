/* Le cœur de lecture du flux Tradovate (extension/tradovate-minotor/parse.js),
 * sur des trames synthétiques au format documenté. Sans navigateur ni réseau.
 *
 *   node outils/tests/tvxparse.mjs
 */
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const require = createRequire(import.meta.url);
const ICI = dirname(fileURLToPath(import.meta.url));
const P = require(join(ICI, '..', '..', 'extension', 'tradovate-minotor', 'parse.js'));

let ok = 0, ko = 0;
function t(nom, cond) { if (cond) { ok++; } else { ko++; console.error('✗', nom); } }
function eq(nom, a, b) { t(nom + ' (' + JSON.stringify(a) + ' = ' + JSON.stringify(b) + ')', JSON.stringify(a) === JSON.stringify(b)); }

// ── L'hôte de la socket ──
eq('demo reconnu', P.envDeUrl('wss://demo.tradovateapi.com/v1/websocket?r=0.5'), 'demo');
eq('live reconnu', P.envDeUrl('wss://live.tradovateapi.com/v1/websocket'), 'live');
t('marché ignoré', P.envDeUrl('wss://md.tradovateapi.com/v1/websocket') === null);
t('rejeu ignoré', P.envDeUrl('wss://replay.tradovateapi.com/v1/websocket') === null);
t('risk monitor ignoré', P.envDeUrl('wss://risk-monitor-api-demo.ninjatrader.com/') === null);

// ── Trames ──
t('trame o vide', P.frames('o').length === 0);
t('battement h vide', P.frames('h').length === 0);
t('trame invalide vide', P.frames('a{pasdutout').length === 0);

// Un instantané de synchro (reconnu à d.users), comme la réponse de user/syncrequest.
const snap = 'a' + JSON.stringify([{ s: 200, i: 1, d: {
  users: [{ id: 7 }],
  accounts: [{ id: 88, name: 'APEX-123456-07', nickname: '', evaluationSize: 50000 }],
  products: [{ id: 2, name: 'MNQ', valuePerPoint: 2 }, { id: 3, name: 'NQ', valuePerPoint: 20 }],
  contractMaturities: [{ id: 20, productId: 2 }, { id: 30, productId: 3 }],
  contracts: [{ id: 200, name: 'MNQZ6', contractMaturityId: 20 }, { id: 300, name: 'NQZ6', contractMaturityId: 30 }],
  orders: [{ id: 900, accountId: 88 }, { id: 901, accountId: 88 }],
  fills: [
    { id: 101, orderId: 900, contractId: 200, timestamp: '2026-10-16T13:31:02Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Buy', qty: 2, price: 21000.25 },
    { id: 103, orderId: 901, contractId: 200, timestamp: '2026-10-16T13:35:10Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Sell', qty: 2, price: 21010.25 }
  ],
  fillPairs: [{ id: 50, positionId: 5, buyFillId: 101, sellFillId: 103, qty: 2, buyPrice: 21000.25, sellPrice: 21010.25, active: true }],
  cashBalances: [{ accountId: 88, tradeDate: { year: 2026, month: 10, day: 16 }, realizedPnL: 40 }]
} }]);

const store = new P.Store();
store.ingest(P.frames(snap));
let r = P.rows(store, 'demo');
eq('un trade long', r.length, 1);
eq('id = buy-sell', r[0].id, '101-103');
eq('symbole', r[0].sym, 'MNQZ6');
eq('valeur du point (produit)', r[0].vpp, 2);
eq('compte via l’ordre', r[0].cid, 88);
eq('nom du compte', r[0].cnom, 'APEX-123456-07');
eq('tradeDate', r[0].td, '2026-10-16');
// brut = (21010.25 - 21000.25) × 2 × 2 = 40
eq('brut calculé côté Minotor plus tard, mais vpp/prix bons', (r[0].pv - r[0].pa) * r[0].q * r[0].vpp, 40);

// ── Un short, en événements props (vente d'abord) ──
const props = 'a' + JSON.stringify([
  { e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id: 110, orderId: 902, contractId: 300, timestamp: '2026-10-16T14:00:00Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Sell', qty: 1, price: 21100 } } },
  { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 902, accountId: 88 } } },
  { e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id: 111, orderId: 903, contractId: 300, timestamp: '2026-10-16T14:05:00Z', tradeDate: { year: 2026, month: 10, day: 16 }, action: 'Buy', qty: 1, price: 21080 } } },
  { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 903, accountId: 88 } } },
  { e: 'props', d: { entityType: 'fillPair', eventType: 'Created', entity: { id: 51, positionId: 6, buyFillId: 111, sellFillId: 110, qty: 1, buyPrice: 21080, sellPrice: 21100, active: true } } }
]);
store.ingest(P.frames(props));
r = P.rows(store, 'demo');
eq('deux trades', r.length, 2);
const sh = r.find(x => x.id === '111-110');
t('short présent', !!sh);
// Pour un short, le fill de vente (110) précède l'achat (111) : ts(sell 14:00) < tb(buy 14:05)
t('short : vente avant achat', sh && sh.ts < sh.tb);
eq('short : symbole NQ', sh && sh.sym, 'NQZ6');
eq('short : vpp NQ', sh && sh.vpp, 20);

// ── Idempotence : le même instantané rejoué n'ajoute rien ──
store.ingest(P.frames(snap));
eq('rejeu sans doublon', P.rows(store, 'demo').length, 2);

// ── Deleted/Invalidate n'efface pas ──
store.ingest(P.frames('a' + JSON.stringify([{ e: 'props', d: { entityType: 'fillPair', eventType: 'Deleted', entity: { id: 50 } } }])));
eq('archivage n’efface pas', P.rows(store, 'demo').length, 2);

// ── Une paire sans son contrat attend (rien de deviné) ──
const store2 = new P.Store();
store2.ingest(P.frames('a' + JSON.stringify([
  { e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id: 1, orderId: 10, contractId: 999, timestamp: '2026-10-16T13:00:00Z', action: 'Buy', qty: 1, price: 100 } } },
  { e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id: 2, orderId: 10, contractId: 999, timestamp: '2026-10-16T13:10:00Z', action: 'Sell', qty: 1, price: 110 } } },
  { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 10, accountId: 88 } } },
  { e: 'props', d: { entityType: 'fillPair', eventType: 'Created', entity: { id: 70, buyFillId: 1, sellFillId: 2, qty: 1, buyPrice: 100, sellPrice: 110 } } }
])));
eq('paire sans contrat : attend', P.rows(store2, 'demo').length, 0);
// Le contrat arrive (à la demande, forme liste) : la paire sort, vpp de secours par la racine.
store2.ingest(P.frames('a' + JSON.stringify([{ s: 200, i: 9, d: [{ id: 999, name: 'ESZ6', contractMaturityId: 40 }] }])));
r = P.rows(store2, 'demo');
eq('contrat arrivé : un trade', r.length, 1);
eq('vpp de secours (ES=50)', r[0].vpp, 50);

// ── Comptes et soldes ──
eq('un compte vu', P.comptes(store, 'demo').length, 1);
eq('compte : taille', P.comptes(store, 'demo')[0].taille, 50000);
eq('solde du jour', P.soldes(store).find(s => s.cid === 88 && s.td === '2026-10-16').pnl, 40);

console.log((ko ? '✗' : '✓') + ' parse.js : ' + ok + ' passent, ' + ko + ' échouent');
process.exit(ko ? 1 : 0);
