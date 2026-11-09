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

// ── 0.5 : le solde du compte et son heure (un payout se lit dans le solde qui baisse sans trade) ──
const store3 = new P.Store();
store3.ingest(P.frames('a' + JSON.stringify([{ s: 200, i: 1, d: { users: [{ id: 7 }],
  accounts: [{ id: 88, name: 'LFE-0001' }],
  cashBalances: [{ id: 5, accountId: 88, timestamp: '2026-10-16T15:00:00Z', tradeDate: { year: 2026, month: 10, day: 16 }, realizedPnL: 120, amount: 26420.5 }] } }])));
let sl = P.soldes(store3)[0];
eq('solde : montant et heure', [sl.amt, sl.ts], [26420.5, Date.parse('2026-10-16T15:00:00Z')]);
store3.ingest(P.frames('a' + JSON.stringify([{ e: 'props', d: { entityType: 'cashBalance', eventType: 'Updated', entity: { id: 5, accountId: 88, timestamp: '2026-10-16T16:00:00Z', tradeDate: { year: 2026, month: 10, day: 16 }, realizedPnL: 120, amount: 24920.5 } } }])));
sl = P.soldes(store3)[0];
eq('solde mis à jour (un retrait de 1 500 $)', sl.amt, 24920.5);
eq('… le même jour, une seule ligne', P.soldes(store3).length, 1);

// ── 0.5 : les positions ouvertes et l'heure où elles se sont ouvertes ──
const F = (id, ord, h, action, qty, price) => ({ e: 'props', d: { entityType: 'fill', eventType: 'Created', entity: { id, orderId: ord, contractId: 200, timestamp: '2026-10-16T' + h + 'Z', tradeDate: { year: 2026, month: 10, day: 16 }, action, qty, price } } });
const store4 = new P.Store();
store4.ingest(P.frames(snap));                   // le compte 88, MNQZ6 ; un aller-retour 13:31 → 13:35 (à plat)
store4.ingest(P.frames('a' + JSON.stringify([
  { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 950, accountId: 88 } } },
  { e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 951, accountId: 88 } } },
  F(120, 950, '14:10:05', 'Buy', 1, 21050), F(121, 951, '14:12:40', 'Buy', 1, 21056),
  { e: 'props', d: { entityType: 'position', eventType: 'Updated', entity: { id: 77, accountId: 88, contractId: 200, netPos: 2, netPrice: 21053, prevPos: 0, tradeDate: { year: 2026, month: 10, day: 16 } } } }
])));
let pos = P.positions(store4, 'demo');
eq('une position ouverte', pos.length, 1);
eq('… son compte, son contrat, sa taille, son prix moyen', [pos[0].cid, pos[0].cnom, pos[0].sym, pos[0].q, pos[0].px, pos[0].vpp], [88, 'APEX-123456-07', 'MNQZ6', 2, 21053, 2]);
eq('… ouverte au premier fill qui l’a ouverte (pas à l’aller-retour d’avant)', pos[0].t0, Date.parse('2026-10-16T14:10:05Z'));
// Retournée (vente de 3 : de +2 à −1) : elle s'ouvre de nouveau, à l'heure du retournement.
store4.ingest(P.frames('a' + JSON.stringify([{ e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 952, accountId: 88 } } }, F(122, 952, '14:20:00', 'Sell', 3, 21060),
  { e: 'props', d: { entityType: 'position', eventType: 'Updated', entity: { id: 77, accountId: 88, contractId: 200, netPos: -1, netPrice: 21060, prevPos: 0 } } }])));
pos = P.positions(store4, 'demo');
eq('retournée : short d’un contrat, ouverte au retournement', [pos[0].q, pos[0].t0], [-1, Date.parse('2026-10-16T14:20:00Z')]);
// À plat : plus de position.
store4.ingest(P.frames('a' + JSON.stringify([{ e: 'props', d: { entityType: 'order', eventType: 'Created', entity: { id: 953, accountId: 88 } } }, F(123, 953, '14:25:00', 'Buy', 1, 21050),
  { e: 'props', d: { entityType: 'position', eventType: 'Updated', entity: { id: 77, accountId: 88, contractId: 200, netPos: 0, netPrice: null, prevPos: 0 } } }])));
eq('à plat : aucune position', P.positions(store4, 'demo').length, 0);
// Une position venue d'un autre jour (prevPos), sans exécution aujourd'hui : son heure est inconnue.
const store5 = new P.Store();
store5.ingest(P.frames(snap));
store5.ingest(P.frames('a' + JSON.stringify([{ e: 'props', d: { entityType: 'position', eventType: 'Updated', entity: { id: 78, accountId: 88, contractId: 300, netPos: 1, netPrice: 21000, prevPos: 1 } } }])));
pos = P.positions(store5, 'demo');
eq('venue d’un autre jour : t0 inconnu', [pos.length, pos[0].sym, pos[0].t0], [1, 'NQZ6', null]);
// Dans l'instantané (positions au pluriel).
const store6 = new P.Store();
store6.ingest(P.frames('a' + JSON.stringify([{ s: 200, i: 1, d: { users: [{ id: 7 }], accounts: [{ id: 88, name: 'X' }], contracts: [{ id: 200, name: 'MNQZ6', contractMaturityId: 20 }],
  positions: [{ id: 79, accountId: 88, contractId: 200, netPos: -2, netPrice: 21000, prevPos: 0 }] } }])));
eq('les positions de l’instantané', P.positions(store6, 'demo').map(x => x.q), [-2]);

// ── 0.6 : l'historique du solde (la réponse de cashBalanceLog/deps) ──
const CBL = [
  { id: 1, accountId: 88, timestamp: '2026-11-02T14:00:00Z', tradeDate: { year: 2026, month: 11, day: 2 }, cashChangeType: 'TradePaired', delta: 312.5, fillPairId: 9, comment: 'secret', senderId: 4 },
  { id: 2, accountId: 88, timestamp: '2026-11-02T14:00:01Z', tradeDate: { year: 2026, month: 11, day: 2 }, cashChangeType: 'Commission', delta: -2.58, fillId: 11 },
  { id: 3, accountId: 88, timestamp: '2026-11-03T15:00:00Z', cashChangeType: 'Withdrawal', delta: -1000 },
  { id: 4, accountId: 88, timestamp: 'pas une date', cashChangeType: 'TradePaired', delta: 'abc' },
  { id: 5, accountId: 88, cashChangeType: 'Deposit', amount: 50000 }
];
const J = P.journalSolde(CBL);
eq('journalSolde : les mouvements lisibles, réduits', J, [
  { ts: Date.parse('2026-11-02T14:00:00Z'), td: '2026-11-02', t: 'TradePaired', v: 312.5, fp: 1 },
  { ts: Date.parse('2026-11-02T14:00:01Z'), td: '2026-11-02', t: 'Commission', v: -2.58, fp: 1 },
  { ts: Date.parse('2026-11-03T15:00:00Z'), td: '', t: 'Withdrawal', v: -1000, fp: 0 }
]);
t('journalSolde : ni commentaire ni opérateur', !JSON.stringify(J).includes('secret') && !JSON.stringify(J).includes('senderId'));
t('journalSolde : une réponse qui n’est pas une liste → null', P.journalSolde({ errorText: 'x' }) === null && P.journalSolde(null) === null);
const D = P.diagSolde(CBL);
t('diagSolde : le nombre, les champs, les genres — jamais un montant', D.n === 5 && D.cles.includes('delta') && D.types.join() === 'Commission,Deposit,TradePaired,Withdrawal' && !JSON.stringify(D).includes('312'));
const tr = 'a' + JSON.stringify([{ s: 200, i: 970000123, d: CBL }, { s: 200, i: 5, d: {} }]);
const rep = P.reponses(tr, i => i === 970000123);
t('reponses : seulement les ids demandés', rep.length === 1 && rep[0].i === 970000123 && Array.isArray(rep[0].d));
t('reponses : une trame illisible → rien', P.reponses('a[{', () => true).length === 0 && P.reponses('o', () => true).length === 0);

// ── 0.7 : les soldes jour par jour, et ce que chaque source a donné ──
const CB = [{ id: 1, accountId: 88, tradeDate: { year: 2026, month: 11, day: 9 }, amount: 932.28, realizedPnL: 0, timestamp: '2026-11-08T23:00:00Z' },
  { id: 2, accountId: 88, tradeDate: { year: 2026, month: 11, day: 6 }, amount: 0, realizedPnL: 1027, timestamp: '2026-11-05T23:00:00Z' },
  { id: 3, accountId: 99, tradeDate: { year: 2026, month: 11, day: 6 }, amount: 5, realizedPnL: 1 }];
eq('soldesHisto : ce compte, dans l’ordre des journées', P.soldesHisto(CB, 88).map(x => [x.td, x.amt, x.pnl]), [['2026-11-06', 0, 1027], ['2026-11-09', 932.28, 0]]);
t('soldesHisto : une réponse qui n’est pas une liste → null', P.soldesHisto({}, 88) === null);
const st7 = new P.Store();
st7.ingest([{ t: 'order', ev: 'Created', e: { id: 900, accountId: 88 } }, { t: 'order', ev: 'Created', e: { id: 901, accountId: 99 } },
  { t: 'fill', ev: 'Created', e: { id: 1, orderId: 900, timestamp: '2026-11-06T15:00:00Z', tradeDate: { year: 2026, month: 11, day: 6 } } },
  { t: 'fill', ev: 'Created', e: { id: 2, orderId: 900, timestamp: '2026-10-28T15:00:00Z', tradeDate: { year: 2026, month: 10, day: 28 } } },
  { t: 'fill', ev: 'Created', e: { id: 3, orderId: 901, timestamp: '2026-11-02T15:00:00Z' } }]);
const fl = [st7.fill[1], st7.fill[2], st7.fill[3]];
eq('etendue : les exécutions d’un compte (par leur ordre), première et dernière journée', P.etendue('fill', { s: 200, d: fl }, st7, 88), { s: 200, n: 2, de: '2026-10-28', a: '2026-11-06' });
eq('etendue : les paires par leur exécution d’achat', P.etendue('fillPair', { s: 200, d: [{ id: 7, buyFillId: 2, sellFillId: 1 }] }, st7, '88'), { s: 200, n: 1, de: '2026-10-28', a: '2026-10-28' });
eq('etendue : une source refusée dit son code', P.etendue('cb', { s: 404, d: { errorText: 'x' } }, st7, 88), { s: 404, n: 0, de: '', a: '' });
t('etendue : une source pas demandée → null', P.etendue('cb', undefined, st7, 88) === null);

// ── 0.8 : le relevé vu par « Aller » (HTML) → le CSV que Minotor lit ──
const VUE = [['ALL TRADES'], ['Gross P/L', '$1,027.00'], ['TRADES'],
  ['SYMBOL', 'QTY', 'BUY PRICE', 'BUY TIME', 'DURATION', 'SELL TIME', 'SELL PRICE', 'P&L'],
  ['MNQZ6', '1', '27132.50', '11/06/2026 15:32:33', '37sec', '11/06/2026 15:33:10', '27145.50', '$26.00'],
  ['MNQZ6', '1', '27132.50', '11/06/2026 15:32:33', '37sec', '11/06/2026 15:33:10', '27145.50', '$26.00'],
  ['MNQZ6', '1', '27100.00', '11/06/2026 15:34:28', '45sec', '11/06/2026 15:35:13', '27082.50', '$(35.00)'],
  ['', '', '', '', '', '', '', '']];
const cv = P.tableauPerf(VUE).split('\n');
t('tableauPerf : l’en-tête que Minotor lit, une ligne par trade', cv[0] === 'symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId' && cv.length === 4);
t('tableauPerf : deux lignes identiques (un ordre scindé) restent deux trades, chacune ses identifiants', /"v1","w1"$/.test(cv[1]) && /"v2","w2"$/.test(cv[2]) && cv[1].replace(/"v1","w1"$/, '') === cv[2].replace(/"v2","w2"$/, ''));
t('tableauPerf : les prix, les heures et le P&L tels quels', cv[3] === '"MNQZ6","1","27100.00","27082.50","$(35.00)","11/06/2026 15:34:28","11/06/2026 15:35:13","v3","w3"');
t('tableauPerf : sans tableau des trades → rien', P.tableauPerf([['Gross P/L', '$1']]) === '' && P.tableauPerf(null) === '');

// ── 0.9 : le bloc ALL TRADES du relevé (les frais réels) ──
eq('resumePerf : frais, contrats, brut, net', P.resumePerf([['ALL TRADES'], ['Gross P/L', '$1,027.00'], ['# of Trades', '47'], ['# of Contracts', '148'], ['Trade Fees & Comm.', '$(94.72)'], ['Total P/L', '$932.28'], ['Total Loss', '$(550.50)']]), { brut: 1027, contrats: 148, frais: 94.72, net: 932.28 });
t('resumePerf : sans la ligne des frais → null', P.resumePerf([['Gross P/L', '$1']]) === null);


// ── 0.10 : la journée en direct sans le relevé ──
// L'instantané en morceaux (splitResponses : les ordres seuls, sans « users »), le contrat lu seul (contract/find), le
// produit et l'échéance lus seuls ; puis les exécutions du jour, SANS paire de Tradovate (l'appli web ne s'y abonne pas
// toujours) : le secours les apparie premier entré premier sorti.
{
  const a = x => 'a' + JSON.stringify(x), R = (i, d) => ({ s: 200, i, d }), pr = (t, e, ev) => ({ e: 'props', d: { entityType: t, eventType: ev || 'Created', entity: e } });
  const TD = { year: 2026, month: 11, day: 9 }, T = h => '2026-11-09T' + h + 'Z', T0 = Date.parse(T('14:00:00'));
  const st = new P.Store();
  st.ingest(P.frames(a([R(1, { accounts: [{ id: 77, name: 'TPT-LIVE-25K' }] })])));
  st.ingest(P.frames(a([R(2, { orders: [{ id: 500, accountId: 77, ordStatus: 'Filled' }] })])));
  st.ingest(P.frames(a([R(3, { id: 4001, name: 'MNQZ5', contractMaturityId: 61 })])));
  st.ingest(P.frames(a([R(4, { id: 61, productId: 9, expirationMonth: 12 })])));
  st.ingest(P.frames(a([R(5, { id: 9, name: 'MNQ', valuePerPoint: 2 })])));
  eq('contract/find lu seul : le contrat MNQZ5', st.contract[4001] && st.contract[4001].name, 'MNQZ5');
  eq('product/find lu seul : la valeur du point', st.product[9] && st.product[9].valuePerPoint, 2);
  eq('le morceau des ordres seul est lu', st.order[500] && st.order[500].accountId, 77);
  // un rapport d'exécution (execType, ordStatus) n'est jamais pris pour une exécution
  st.ingest(P.frames(a([R(6, [{ id: 7001, orderId: 500, contractId: 4001, action: 'Buy', price: 1, qty: 1, execType: 'Trade', ordStatus: 'Filled', accountId: 77 }])])));
  t('rapport d’exécution écarté', !st.fill[7001]);
  // La journée : position du matin longue 1 (d'hier) ; vente 1 (referme hier), achat 2, vente 1, vente 1 ; puis vente 1, achat 1 (short).
  const F = (id, o, act, q, px, h) => pr('fill', { id, orderId: o, contractId: 4001, timestamp: T(h), tradeDate: TD, action: act, qty: q, price: px, active: true });
  const fr = [pr('order', { id: 501, accountId: 77, ordStatus: 'Filled' }), pr('order', { id: 502, accountId: 77, ordStatus: 'Filled' }),
    F(9001, 501, 'Sell', 1, 25000, '13:00:00'), F(9002, 502, 'Buy', 2, 25010, '13:10:00'), F(9003, 501, 'Sell', 1, 25020, '13:15:00'),
    F(9004, 501, 'Sell', 1, 25005, '13:20:00'), F(9005, 501, 'Sell', 1, 25030, '13:30:00'), F(9006, 502, 'Buy', 1, 25025, '13:40:00')];
  st.ingest(P.frames(a(fr)));
  t('sans la position du jour : rien n’est apparié (on ne sait pas ce qui restait d’hier)', P.rows(st, 'live', T0).length === 0);
  eq('… et le diagnostic le dit', P.diag(st, 'live', T0).position, 1);
  st.ingest(P.frames(a([pr('position', { id: 3, accountId: 77, contractId: 4001, tradeDate: TD, netPos: 0, prevPos: 1, bought: 3, sold: 4 }, 'Updated')])));
  let L = P.rows(st, 'live', T0);
  eq('le secours : trois trades (la vente d’hier refermée d’abord, sans ligne)', L.map(r => r.id + ':' + r.q), ['9002-9003:1', '9002-9004:1', '9006-9005:1']);
  eq('… leurs prix, leur valeur du point, leur compte', [L[0].pa, L[0].pv, L[0].vpp, L[0].sym, L[0].cid, L[0].cnom, L[0].td], [25010, 25020, 2, 'MNQZ5', 77, 'TPT-LIVE-25K', '2026-11-09']);
  t('… le short : l’achat après la vente', L[2].tb > L[2].ts);
  t('moins de 8 s après la sortie : il attend la vraie paire', P.rows(st, 'live', Date.parse(T('13:40:03'))).every(r => r.id !== '9006-9005'));
  eq('… le diagnostic le compte en attente', P.diag(st, 'live', Date.parse(T('13:40:03'))).attente, 1);
  // La vraie paire de Tradovate arrive : la même (mêmes ids), jamais deux fois ; une paire qui diffère prend la place du secours.
  st.ingest(P.frames(a([pr('fillPair', { id: 61, positionId: 3, buyFillId: 9002, sellFillId: 9003, qty: 1, buyPrice: 25010, sellPrice: 25020 })])));
  L = P.rows(st, 'live', T0);
  eq('la vraie paire égale au secours : un seul trade', L.filter(r => r.id === '9002-9003').length, 1);
  eq('… trois trades en tout', L.length, 3);
  const st2 = new P.Store();
  st2.ingest(P.frames(a([R(1, { accounts: [{ id: 77, name: 'X' }], orders: [{ id: 501, accountId: 77 }, { id: 502, accountId: 77 }], contracts: [{ id: 4001, name: 'MNQZ5', contractMaturityId: 61 }] })])));
  st2.ingest(P.frames(a([F(1, 502, 'Buy', 1, 100, '13:00:00'), F(2, 502, 'Buy', 1, 101, '13:01:00'), F(3, 501, 'Sell', 2, 110, '13:05:00'),
    pr('position', { id: 4, accountId: 77, contractId: 4001, tradeDate: TD, netPos: 0, prevPos: 0, bought: 2, sold: 2 }),
    pr('fillPair', { id: 70, buyFillId: 2, sellFillId: 3, qty: 1, buyPrice: 101, sellPrice: 110 }), pr('fillPair', { id: 71, buyFillId: 1, sellFillId: 3, qty: 1, buyPrice: 100, sellPrice: 110 })])));
  eq('des paires de Tradovate dans un autre ordre : elles seules, sans doublon', P.rows(st2, 'live', T0).map(r => r.id).sort(), ['1-3', '2-3']);
  // Il manque une exécution du jour (la position dit 3 achats, on en a 2) : rien n'est deviné.
  const st3 = new P.Store();
  st3.ingest(P.frames(a([R(1, { accounts: [{ id: 77, name: 'X' }], orders: [{ id: 501, accountId: 77 }], contracts: [{ id: 4001, name: 'MNQZ5', contractMaturityId: 61 }] })])));
  st3.ingest(P.frames(a([F(1, 501, 'Buy', 1, 100, '13:00:00'), F(2, 501, 'Sell', 1, 105, '13:01:00'),
    pr('position', { id: 4, accountId: 77, contractId: 4001, tradeDate: TD, netPos: 1, prevPos: 0, bought: 2, sold: 1 })])));
  t('une exécution du jour manque : aucun trade deviné', P.rows(st3, 'live', T0).length === 0);
  eq('… le diagnostic : incomplet', P.diag(st3, 'live', T0).incomplet, 1);
  // Le contrat inconnu : le diagnostic le dit (la paire attend son contrat).
  const st4 = new P.Store();
  st4.ingest(P.frames(a([R(1, { accounts: [{ id: 77, name: 'X' }], orders: [{ id: 501, accountId: 77 }] })])));
  st4.ingest(P.frames(a([pr('fill', { id: 1, orderId: 501, contractId: 999, timestamp: T('13:00:00'), tradeDate: TD, action: 'Buy', qty: 1, price: 1 }),
    pr('fill', { id: 2, orderId: 501, contractId: 999, timestamp: T('13:01:00'), tradeDate: TD, action: 'Sell', qty: 1, price: 2 }),
    pr('fillPair', { id: 9, buyFillId: 1, sellFillId: 2, qty: 1, buyPrice: 1, sellPrice: 2 })])));
  const D4 = P.diag(st4, 'live', T0);
  eq('contrat inconnu : 0 trade, 1 attend son contrat, 2 exécutions, 1 paire', [D4.trades, D4.contrat, D4.exec, D4.paires], [0, 1, 2, 1]);
  st4.ingest(P.frames(a([R(9, { id: 999, name: 'MESZ5', contractMaturityId: 1 })])));
  eq('… le contrat lu seul plus tard : le trade sort (valeur du point de secours : MES 5)', P.rows(st4, 'live', T0).map(r => r.sym + ':' + r.vpp), ['MESZ5:5']);
}

console.log((ko ? '✗' : '✓') + ' parse.js : ' + ok + ' passent, ' + ko + ' échouent');
process.exit(ko ? 1 : 0);
