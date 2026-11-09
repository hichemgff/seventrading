/* Le service worker de l'extension (extension/tradovate-minotor/sw.js), dans un
 * bac à sable Node (chrome.* simulé), sans navigateur. Les trades lui arrivent
 * déjà calculés par l'onglet Tradovate (hook.js) ; il les garde sur le disque de
 * l'extension jusqu'à ce que Minotor les accuse. On vérifie : la file, les
 * comptes vus, la liaison (ready), l'accusé trade par trade (un trade arrivé
 * entre le tirage et l'accusé reste), le signal `maj` qui réveille l'onglet
 * Minotor, et surtout le REDÉMARRAGE : Chrome endort le worker après 30 s sans
 * activité — un worker neuf, relancé sur le même disque, doit tout retrouver.
 *
 *   node outils/tests/tvxsw.mjs
 */
import vm from 'vm';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const ICI = dirname(fileURLToPath(import.meta.url));
const EXT = join(ICI, '..', '..', 'extension', 'tradovate-minotor');
const SRC = fs.readFileSync(join(EXT, 'sw.js'), 'utf8');

let ok = 0, ko = 0;
function t(nom, cond) { if (cond) { ok++; console.log('OK   ' + nom); } else { ko++; console.error('ÉCHEC ' + nom); } }

// ── Le disque de l'extension (survit au worker) ──
let horloge = Date.parse('2026-10-17T14:00:00Z');
const local = {}, session = {};
const ecrits = [];                                   // l'historique des écritures (pour le signal maj)
function zone(obj, nom) {
  return {
    get: (keys, cb) => { const o = {}; (keys || []).forEach(k => { if (k in obj) o[k] = JSON.parse(JSON.stringify(obj[k])); }); cb(o); },
    set: (o) => { const c = JSON.parse(JSON.stringify(o)); Object.assign(obj, c); ecrits.push({ zone: nom, cles: Object.keys(c), maj: c.maj }); }
  };
}

// Un worker neuf : un contexte vierge, le même disque. C'est ce que fait Chrome au réveil.
function demarrer() {
  const L = { message: null, installed: null };
  const chrome = {
    storage: { local: zone(local, 'local'), session: zone(session, 'session') },
    runtime: {
      onMessage: { addListener: (fn) => { L.message = fn; } },
      onInstalled: { addListener: (fn) => { L.installed = fn; } },
      getURL: (p) => p
    },
    tabs: { create: () => {} }
  };
  const FakeDate = function (...a) { return a.length ? new Date(...a) : new Date(horloge); };
  FakeDate.now = () => horloge; FakeDate.parse = Date.parse; FakeDate.UTC = Date.UTC;
  const ctx = { self: {}, chrome, console, Date: FakeDate, URL, Object, Array, JSON, Math, String, Number, Boolean, Promise, setTimeout };
  ctx.importScripts = () => { throw new Error('le worker n’a plus besoin de parse.js'); };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'sw.js' });
  // Un appel au worker, comme chrome.runtime.sendMessage, qui rend la réponse.
  return function envoyer(msg, sender) {
    return new Promise((res) => { L.message(msg, sender || {}, (x) => res(x)); });
  };
}

// Une ligne telle que hook.js la publie (parse.rows).
const R = (id, cid, hh, extra) => Object.assign({
  id, sym: 'MNQZ6', q: 2, pa: 21000.25, pv: 21010.25, vpp: 2,
  tb: Date.parse('2026-10-17T' + hh + ':00Z'), ts: Date.parse('2026-10-17T' + hh + ':40Z'),
  td: '2026-10-17', cid, cnom: 'APEX-123456-07', env: 'demo'
}, extra || {});
const CPT = [{ env: 'demo', id: 88, nom: 'APEX-123456-07', nickname: '', taille: 50000 }, { env: 'demo', id: 99, nom: 'TPT-777', nickname: '', taille: 25000 }];
const SLD = [{ cid: 88, td: '2026-10-17', pnl: 40 }];

async function run() {
  let sw = demarrer();

  // 1. Le flux arrive, mais Minotor n'a encore relié aucun compte.
  await sw({ k: 'tv', env: 'demo', rows: [R('101-103', 88, '13:31')], comptes: CPT, soldes: SLD, complet: true });
  let e = await sw({ k: 'etat' });
  t('les comptes vus sont retenus', e.comptes['demo|88'] && e.comptes['demo|88'].nom === 'APEX-123456-07' && e.comptes['demo|99']);
  t('aucun trade en attente tant que rien n’est relié', e.enAttente === 0);
  t('la santé du flux est notée', e.sante.demo && e.sante.demo.derniere === horloge);
  t('… le trade est quand même gardé sur le disque', local.file && local.file['demo|88'] && local.file['demo|88']['101-103']);
  t('un compte d’un autre environnement ne passe pas', (await sw({ k: 'tv', env: 'replay', rows: [R('1-2', 5, '13:00')], comptes: [], soldes: [] }), !local.file['replay|5']));

  // 2. Minotor relie le compte 88 : le lot part dans la réponse, et l'origine est notée pour le popup.
  let r = await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88'] }, { origin: 'https://seventrading-abc.vercel.app' });
  t('ready rend le trade d’avant la liaison', r.lots.length === 1 && r.lots[0].rows.length === 1 && r.lots[0].rows[0].id === '101-103');
  t('… avec le nom du compte et le P&L réalisé du jour', r.lots[0].cnom === 'APEX-123456-07' && r.lots[0].rp[0].pnl === 40);
  t('… et l’origine de l’onglet Minotor est notée', (await sw({ k: 'etat' })).origine === 'https://seventrading-abc.vercel.app');

  // 3. Sans accusé, le lot reste.
  r = await sw({ k: 'pull' });
  t('pull rend le même lot tant qu’il n’est pas accusé', r.lots.length === 1);

  // 4. La course : un trade arrive entre le tirage et l'accusé. L'accusé nomme les trades rangés : le nouveau reste.
  const avantMaj = local.maj;
  horloge += 5000;
  await sw({ k: 'tv', env: 'demo', rows: [R('110-111', 88, '14:00')], comptes: CPT, soldes: SLD });
  t('un trade neuf d’un compte relié change « maj » (l’onglet Minotor est réveillé)', local.maj && local.maj !== avantMaj);
  await sw({ k: 'ack', lotId: 'demo|88', ids: ['101-103'] });
  r = await sw({ k: 'pull' });
  t('après l’accusé, seul le trade arrivé entre-temps attend', r.lots.length === 1 && r.lots[0].rows.length === 1 && r.lots[0].rows[0].id === '110-111');

  // 5. LE REDÉMARRAGE : Chrome endort le worker (mémoire perdue) ; un worker neuf relit le disque.
  sw = demarrer();
  r = await sw({ k: 'pull' });
  t('après un redémarrage, le trade en attente est toujours là', r.lots.length === 1 && r.lots[0].rows[0].id === '110-111');
  t('… les comptes vus aussi', r.comptes && r.comptes['demo|88'] && r.comptes['demo|99']);
  e = await sw({ k: 'etat' });
  t('… la liaison et l’origine aussi', e.envoyer.includes('demo|88') && e.origine === 'https://seventrading-abc.vercel.app');
  t('… et la santé du flux (storage.session)', e.sante.demo && e.sante.demo.derniere > 0);

  // 6. La republication complète de chaque minute ne double rien et ne réveille pas Minotor pour rien.
  const n0 = ecrits.filter(w => w.zone === 'local').length, maj0 = local.maj;
  horloge += 60000;
  await sw({ k: 'tv', env: 'demo', rows: [R('101-103', 88, '13:31'), R('110-111', 88, '14:00')], comptes: CPT, soldes: SLD, complet: true });
  t('la republication complète n’écrit rien sur le disque', ecrits.filter(w => w.zone === 'local').length === n0);
  t('… et ne change pas « maj »', local.maj === maj0);
  r = await sw({ k: 'pull' });
  t('… le trade déjà accusé ne revient pas', r.lots.length === 1 && r.lots[0].rows.length === 1);

  // 7. L'accusé du reste ; puis un trade d'un compte non relié ne réveille pas Minotor.
  await sw({ k: 'ack', lotId: 'demo|88', ids: ['110-111'] });
  t('plus rien en attente', (await sw({ k: 'pull' })).lots.length === 0);
  const maj1 = local.maj;
  horloge += 5000;
  await sw({ k: 'tv', env: 'demo', rows: [R('300-301', 99, '15:00', { cnom: 'TPT-777' })], comptes: CPT, soldes: SLD });
  t('un trade d’un compte non relié ne change pas « maj »', local.maj === maj1);
  r = await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88', 'demo|99'] }, { origin: 'https://minotortrading.com' });
  t('relier le second compte rend son trade', r.lots.length === 1 && r.lots[0].id === 'demo|99' && r.lots[0].rows[0].id === '300-301');
  t('… et l’origine suit le dernier onglet Minotor', (await sw({ k: 'etat' })).origine === 'https://minotortrading.com');
  await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88', 'demo|99'] }, { origin: 'http://localhost:8080' });
  t('une origine qui n’est pas en https n’est pas retenue', (await sw({ k: 'etat' })).origine === 'https://minotortrading.com');

  // 8. Un accusé sans ids (une page d'avant) accuse tout le compte, comme autrefois.
  await sw({ k: 'ack', lotId: 'demo|99' });
  t('un accusé sans ids accuse tout le compte', (await sw({ k: 'pull' })).lots.length === 0);

  // 9. Au-delà de 10 jours, un trade déjà rangé quitte la file ; l'accusé d'un compte relié reste (0.7 : republié, le trade
  // ne repart pas vers Minotor).
  horloge = Date.parse('2026-10-29T10:00:00Z');
  await sw({ k: 'tv', env: 'demo', rows: [R('400-401', 88, '13:00', { tb: Date.parse('2026-10-29T09:00:00Z'), ts: Date.parse('2026-10-29T09:01:00Z'), td: '2026-10-29' })], comptes: CPT, soldes: [] });
  t('les trades rangés de plus de 10 jours sont élagués', !local.file['demo|88']['101-103'] && local.file['demo|88']['400-401']);
  t('… l’accusé d’un compte relié reste', !!local.envoye['demo|88']['101-103']);
  const majE = local.maj;
  await sw({ k: 'tv', env: 'demo', rows: [R('101-103', 88, '13:31')], comptes: CPT, soldes: [], complet: true });
  t('… et republié, le vieux trade rangé ne repart pas', !local.file['demo|88']['101-103'] && local.maj === majE);
  // 0.7 : l'historique d'un compte relié (un trade de trois semaines, demandé à la liaison) attend Minotor, même vieux.
  await sw({ k: 'tv', env: 'demo', rows: [R('050-051', 88, '14:00', { tb: Date.parse('2026-10-08T14:00:00Z'), ts: Date.parse('2026-10-08T14:02:00Z'), td: '2026-10-08' })], comptes: CPT, soldes: [] });
  t('un trade passé d’un compte relié, pas encore rangé, n’est pas élagué', !!local.file['demo|88']['050-051']);
  r = await sw({ k: 'pull' });
  t('… et il part vers Minotor', r.lots.some(l => l.id === 'demo|88' && l.rows.some(x => x.id === '050-051')));
  await sw({ k: 'ack', lotId: 'demo|88', ids: ['050-051'] });
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: [] });
  await sw({ k: 'tv', env: 'demo', rows: [R('400-402', 88, '13:05', { tb: Date.parse('2026-10-29T09:05:00Z'), ts: Date.parse('2026-10-29T09:06:00Z'), td: '2026-10-29' })], comptes: CPT, soldes: [] });
  t('… une fois rangé, il quitte la file à son tour', !local.file['demo|88']['050-051'] && !!local.envoye['demo|88']['050-051']);
  r = await sw({ k: 'pull' });
  t('… et le trade du jour attend', r.lots.length === 1 && r.lots[0].rows[0].id === '400-401' && r.lots[0].rows.length === 2);

  // 10. L'état pour le popup compte les trades en attente.
  t('le popup sait combien de trades attendent', (await sw({ k: 'etat' })).enAttente === 2);   // 400-401 et 400-402 (la section 9)

  // 11. L'HISTORIQUE : le relevé « Performance » capté (tous les trades passés du compte).
  //     Les comptes 88 (APEX-123456-07) et 99 (TPT-777) sont reliés ; le relevé attend le compte relié,
  //     part une fois, ne revient pas ; un même relevé ne crée aucun remous ; un plus complet repart ;
  //     un relevé d'un compte non relié est gardé mais pas livré ; tout survit au redémarrage, et s'élague.
  const CSV = 'symbol,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp\r\n'
    + 'MNQZ6,2001,2002,2,21000.25,21010.25,40,10/03/2026 15:31:00,10/03/2026 15:33:00';
  const majH0 = local.maj;
  horloge += 5000;
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSV });
  t('un relevé Performance capté est gardé sur le disque', local.histo && [].concat(local.histo['demo|APEX-123456-07'] || []).some(h => h.csv.indexOf('buyFillId') >= 0));
  t('… et réveille l’onglet Minotor (le compte est relié)', local.maj !== majH0);
  r = await sw({ k: 'pull' });
  t('pull rend l’historique du compte relié', r.histo && r.histo.length === 1 && r.histo[0].compte === 'APEX-123456-07' && r.histo[0].csv === CSV);
  const empH = r.histo[0].emp;
  await sw({ k: 'histoAck', cle: 'demo|APEX-123456-07', emp: empH });
  t('après l’accusé, l’historique ne revient plus', (await sw({ k: 'pull' })).histo.length === 0);
  const majAvant = local.maj, ecritsAvant = ecrits.filter(w => w.zone === 'local').length;
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSV });
  t('rouvrir le même relevé ne réveille pas Minotor', local.maj === majAvant);
  t('… n’écrit rien sur le disque', ecrits.filter(w => w.zone === 'local').length === ecritsAvant);
  t('… et ne le réoffre pas', (await sw({ k: 'pull' })).histo.length === 0);
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSV + '\r\nMNQZ6,2003,2004,1,21010.25,21005.25,-10,10/16/2026 15:40:00,10/16/2026 15:42:00' });
  r = await sw({ k: 'pull' });
  t('un relevé plus complet repart (empreinte neuve)', r.histo.length === 1 && r.histo[0].emp !== empH);
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-NON-RELIÉ', csv: CSV });
  r = await sw({ k: 'pull' });
  t('un relevé d’un compte non relié n’est pas livré', !r.histo.some(function (h) { return h.compte === 'APEX-NON-RELIÉ'; }));
  t('… mais il est gardé pour quand on le reliera', !!local.histo['demo|APEX-NON-RELIÉ']);
  sw = demarrer();
  r = await sw({ k: 'pull' });
  t('après un redémarrage, l’historique non accusé est toujours là', r.histo.some(function (h) { return h.compte === 'APEX-123456-07'; }));
  horloge += 11 * 864e5;                        // 11 jours plus tard
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSV + ' encore' });
  t('un relevé de plus de 10 jours est élagué', !local.histo['demo|APEX-NON-RELIÉ'] && !!local.histo['demo|APEX-123456-07']);
  // 0.8 : le relevé lu sur la vue « Aller » garde sa marque jusqu'à Minotor ; deux périodes au même début ne se confondent pas.
  const CSVV = 'symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId\n"MNQZ6","1","27132.50","27145.50","$26.00","11/06/2026 15:32:33","11/06/2026 15:33:10","v1","w1"';
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSVV, vue: 1 });
  r = await sw({ k: 'pull' });
  const hv = r.histo.filter(h => h.compte === 'APEX-123456-07').pop();
  t('0.8 : la vue « Aller » garde sa marque jusqu’à Minotor', hv && hv.vue === 1 && hv.csv === CSVV);
  const emV = hv && hv.emp;
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSVV.slice(0, -10) + 'v9","w99"', vue: 1 });
  t('… une autre période (même début, même longueur) a une autre empreinte', (await sw({ k: 'pull' })).histo.filter(h => h.compte === 'APEX-123456-07').pop().emp !== emV);
  // 0.9 : les frais réels du relevé passent ; le même relevé avec ses frais est un autre relevé (il repart vers Minotor).
  const RES = { frais: 94.72, contrats: 148, brut: 1027, net: 932.28 };
  const emAvant = (await sw({ k: 'pull' })).histo.filter(h => h.compte === 'APEX-123456-07').pop().emp;
  await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: CSVV.slice(0, -10) + 'v9","w99"', vue: 1, res: RES });
  const hr = (await sw({ k: 'pull' })).histo.filter(h => h.compte === 'APEX-123456-07').pop();
  t('0.9 : le relevé et ses frais réels passent jusqu’à Minotor (une autre empreinte)', hr && JSON.stringify(hr.res) === JSON.stringify(RES) && hr.emp !== emAvant);
  // 0.9 : les comptes dont l'onglet Tradovate ouvre le relevé (seulement des comptes reliés), et où il en est.
  await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88', 'demo|99'], releves: ['demo|88', 'demo|12345'] }, { origin: 'https://minotortrading.com' });
  t('0.9 : ready garde les comptes à relever, reliés seulement', JSON.stringify(local.releves) === JSON.stringify(['demo|88']));
  local.autoHisto = { 'demo|88': { at: horloge, etat: 'ok', n: 1 } };
  r = await sw({ k: 'pull' });
  t('… et pull dit où en est le relevé ouvert seul (relu sur le disque)', r.auto && r.auto['demo|88'] && r.auto['demo|88'].etat === 'ok');
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: [] });
  t('… le worker ne l’écrase jamais', local.autoHisto && local.autoHisto['demo|88'] && local.autoHisto['demo|88'].etat === 'ok');

  // 12. 0.5 : LES SOLDES ET LES POSITIONS des comptes reliés (88 et 99 le sont).
  horloge += 5000;
  const POS = [{ cid: 88, cnom: 'APEX-123456-07', env: 'demo', sym: 'MNQZ6', q: 2, px: 21053, vpp: 2, t0: horloge - 60000 }];
  const SLD2 = [{ cid: 88, td: '2026-11-09', pnl: 120, amt: 26420.5, ts: horloge }];
  let majP = local.maj;
  const P77t0 = horloge;
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT.concat([{ env: 'demo', id: 77, nom: 'NON-RELIE', nickname: '', taille: null }]), soldes: SLD2, positions: POS.concat([{ cid: 77, cnom: 'NON-RELIE', env: 'demo', sym: 'MESZ6', q: 1, px: 5800, vpp: 5, t0: P77t0 }]), complet: false });
  t('une position ouverte d’un compte relié réveille Minotor', local.maj !== majP);
  r = await sw({ k: 'pull' });
  t('pull rend ses positions (et l’heure de fraîcheur)', r.positions && r.positions['demo|88'] && r.positions['demo|88'].liste.length === 1 && r.positions['demo|88'].liste[0].q === 2 && r.positions['demo|88'].at === horloge);
  t('… jamais celles d’un compte non relié', !r.positions['demo|77']);
  t('pull rend les soldes des comptes reliés, montant et heure compris', r.soldes && r.soldes['demo|88'] && r.soldes['demo|88'][0].amt === 26420.5 && r.soldes['demo|88'][0].ts === horloge);
  // La même publication : rien ne bouge.
  majP = local.maj;
  const nP = ecrits.filter(w => w.zone === 'local').length;
  // (la même publication, la position du compte non relié comprise : la liste publiée est complète, une position absente est
  // refermée)
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT.concat([{ env: 'demo', id: 77, nom: 'NON-RELIE', nickname: '', taille: null }]), soldes: SLD2, positions: POS.concat([{ cid: 77, cnom: 'NON-RELIE', env: 'demo', sym: 'MESZ6', q: 1, px: 5800, vpp: 5, t0: P77t0 }]), complet: false });
  t('la même position redite ne réveille pas Minotor et n’écrit rien', local.maj === majP && ecrits.filter(w => w.zone === 'local').length === nP);
  // La publication complète de chaque minute, la position toujours ouverte : Minotor est réveillé (sa fraîcheur).
  horloge += 60000;
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: SLD2, positions: POS, complet: true });
  t('une minute plus tard, la position ouverte se redit (Minotor la sait fraîche)', local.maj !== majP && (await sw({ k: 'pull' })).positions['demo|88'].at === horloge);
  // Le solde qui baisse sans trade (un retrait) : Minotor est réveillé pour le lire.
  majP = local.maj; horloge += 5000;
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: [{ cid: 88, td: '2026-11-09', pnl: 120, amt: 24920.5, ts: horloge }], positions: POS, complet: false });
  r = await sw({ k: 'pull' });
  t('un solde qui baisse sans trade réveille Minotor, le nouveau montant dans pull', local.maj !== majP && r.soldes['demo|88'][0].amt === 24920.5);
  // Le redémarrage : les positions sont sur le disque.
  sw = demarrer();
  r = await sw({ k: 'pull' });
  t('après un redémarrage, la position ouverte est toujours là', r.positions['demo|88'] && r.positions['demo|88'].liste.length === 1);
  t('… et le popup la compte', (await sw({ k: 'etat' })).positions === 1);
  // À plat : la liste vide part une fois (Minotor éteint l'horloge), puis l'entrée s'efface.
  majP = local.maj; horloge += 5000;
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: SLD2, positions: [], complet: false });
  r = await sw({ k: 'pull' });
  t('à plat : Minotor est réveillé, la liste vide part', local.maj !== majP && r.positions['demo|88'] && r.positions['demo|88'].liste.length === 0);
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: SLD2, positions: [], complet: true });
  t('… puis l’entrée s’efface', !(await sw({ k: 'pull' })).positions['demo|88']);
  // 0.9 : une position d'un compte que la publication ne nomme pas (un onglet rechargé) se referme quand elle n'y est plus.
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: SLD2, positions: [{ cid: 89, cnom: 'PA-X', env: 'demo', sym: 'MNQZ6', q: 1, px: 21000, vpp: 2, t0: horloge }], complet: false });
  t('0.9 : la position d’un compte que la publication ne nomme pas est gardée…', local.pos['demo|89'] && local.pos['demo|89'].liste.length === 1);
  await sw({ k: 'tv', env: 'demo', rows: [], comptes: CPT, soldes: SLD2, positions: [], complet: false });
  t('… et refermée quand la liste publiée ne l’a plus', !local.pos['demo|89'] || local.pos['demo|89'].liste.length === 0);

  // ── 0.6 : l'historique du solde d'un compte relié (le crochet l'a demandé à Tradovate) ──
  await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88'] }, { origin: 'https://minotortrading.com' });
  const LISTE = [{ ts: horloge - 3 * 864e5, td: '2026-11-06', t: 'TradePaired', v: 240, fp: 1 }, { ts: horloge - 3 * 864e5, td: '2026-11-06', t: 'Commission', v: -3.1, fp: 1 }];
  majP = local.maj; horloge += 1000;
  await sw({ k: 'cbl', env: 'demo', cid: 77, s: 200, liste: LISTE, diag: { n: 2 } });
  t('l’historique d’un compte non relié n’est pas gardé', !(local.cbl || {})['demo|77'] && local.maj === majP);
  await sw({ k: 'cbl', env: 'demo', cid: 88, s: 200, liste: LISTE, diag: { n: 2, cles: ['delta'], types: ['Commission', 'TradePaired'] } });
  t('l’historique d’un compte relié est gardé sur le disque et réveille Minotor', local.cbl && local.cbl['demo|88'] && local.cbl['demo|88'].s === 200 && local.maj !== majP);
  r = await sw({ k: 'pull' });
  t('pull le rend (liste, code, empreinte)', Array.isArray(r.cbl) && r.cbl.length === 1 && r.cbl[0].cle === 'demo|88' && r.cbl[0].liste.length === 2 && r.cbl[0].s === 200 && !!r.cbl[0].emp);
  const empC = r.cbl[0].emp;
  sw = demarrer();
  r = await sw({ k: 'pull' });
  t('après un redémarrage, il attend toujours Minotor', r.cbl.length === 1 && r.cbl[0].emp === empC);
  await sw({ k: 'cblAck', cle: 'demo|88', emp: empC });
  r = await sw({ k: 'pull' });
  t('accusé par Minotor, il ne se redonne plus', r.cbl.length === 0);
  majP = local.maj;
  await sw({ k: 'cbl', env: 'demo', cid: 88, s: 200, liste: LISTE, diag: { n: 2 } });
  t('le même historique redit ne réveille pas Minotor', local.maj === majP && (await sw({ k: 'pull' })).cbl.length === 0);
  // Délier : son historique et son accusé s'en vont (relié de nouveau, il sera redemandé).
  await sw({ k: 'ready', uid: 'u1', envoyer: [] }, { origin: 'https://minotortrading.com' });
  t('délié : l’historique et l’accusé quittent le disque', !(local.cbl || {})['demo|88'] && !(local.cblAck || {})['demo|88']);
  // Un échec (Tradovate refuse) : gardé avec son code, dit une fois à Minotor.
  await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88'] }, { origin: 'https://minotortrading.com' });
  await sw({ k: 'cbl', env: 'demo', cid: 88, s: 404, liste: null, diag: { n: 0, liste: false } });
  r = await sw({ k: 'pull' });
  t('un refus de Tradovate est gardé avec son code et dit à Minotor', r.cbl.length === 1 && r.cbl[0].s === 404 && r.cbl[0].liste === null && local.cbl['demo|88'].at === horloge);
  // 0.7 : les soldes jour par jour et ce que chaque source a donné passent avec l'historique ; marqué fv 3.
  const CBH = [{ td: '2026-11-06', amt: 0, pnl: 1027, ts: horloge }, { td: '2026-11-09', amt: 932.28, pnl: 0, ts: horloge }];
  const SRC = { executions: { s: 200, n: 94, de: '2026-11-06', a: '2026-11-06' }, mouvements: { s: 200, n: 1, de: '2026-11-06', a: '2026-11-06' } };
  await sw({ k: 'cbl', env: 'demo', cid: 88, s: 200, liste: [{ ts: horloge, t: 'NewSession', v: 0, fp: 0 }], diag: { n: 1 }, cbh: CBH, src: SRC });
  r = await sw({ k: 'pull' });
  t('0.7 : les soldes jour par jour et les sources passent jusqu’à Minotor', r.cbl.length === 1 && JSON.stringify(r.cbl[0].cbh) === JSON.stringify(CBH) && r.cbl[0].src.executions.n === 94 && local.cbl['demo|88'].fv === 3);
  const empS = r.cbl[0].emp;
  await sw({ k: 'cbl', env: 'demo', cid: 88, s: 200, liste: [{ ts: horloge, t: 'NewSession', v: 0, fp: 0 }], diag: { n: 1 }, cbh: CBH.slice(0, 1), src: SRC });
  t('… des soldes différents font une autre empreinte', (await sw({ k: 'pull' })).cbl[0].emp !== empS);

  // 0.10 : le diagnostic du flux de l'onglet Tradovate (exécutions, paires, trades, ce qui manque) : gardé avec la santé du
  // flux, montré au popup (etat) et livré à Minotor (flux, dans pull et ready) ; une publication sans diagnostic garde le dernier.
  {
    const DG = { at: 1, exec: 6, paires: 0, trades: 3, secours: 3, attente: 0, contrat: 0, compte: 0, position: 0, incomplet: 0 };
    await sw({ k: 'tv', env: 'live', rows: [], comptes: [], soldes: [], diag: DG });
    const e1 = await sw({ k: 'etat' }), p1 = await sw({ k: 'pull' });
    t('le diagnostic gardé avec la santé du flux (etat)', e1.sante && e1.sante.live && e1.sante.live.diag && e1.sante.live.diag.secours === 3);
    t('… et livré à Minotor (pull : flux)', p1.flux && p1.flux.live && p1.flux.live.diag.trades === 3);
    await sw({ k: 'tv', env: 'live', rows: [], comptes: [], soldes: [] });
    t('une publication sans diagnostic garde le dernier', (await sw({ k: 'pull' })).flux.live.diag.exec === 6);
    t('ready le livre aussi', !!(await sw({ k: 'ready', uid: 'u1', envoyer: [] })).flux);
  }

  // 0.10.1 : relire — les trades déjà livrés d'un compte relié, depuis une date, repartent (leurs accusés s'effacent) ; un compte
  // non relié ou une date plus récente que les trades : rien.
  {
    await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88'] });
    const L0 = (await sw({ k: 'pull' })).lots || [];
    if (L0.length) await sw({ k: 'ack', lotId: L0[0].id, ids: L0[0].rows.map(r => String(r.id)) });
    const avant = ((await sw({ k: 'pull' })).lots || []).length;
    const n0 = Object.keys(local.envoye['demo|88'] || {}).length;
    const r1 = await sw({ k: 'relire', cle: 'demo|77', depuis: '2000-01-01' });
    t('relire un compte non relié : rien', r1.n === 0);
    const r2 = await sw({ k: 'relire', cle: 'demo|88', depuis: '2999-01-01' });
    t('relire depuis une date à venir : rien', r2.n === 0);
    const r3 = await sw({ k: 'relire', cle: 'demo|88', depuis: '2000-01-01' });
    const apres = (await sw({ k: 'pull' })).lots || [];
    const dansFile = Object.keys(local.file['demo|88'] || {}).length;
    t('relire : les trades déjà livrés encore gardés repartent (' + r3.n + ' sur ' + dansFile + ' gardés, ' + avant + ' lot avant)', avant === 0 && r3.n === dansFile && r3.n > 0 && apres.length === 1 && apres[0].rows.length === r3.n);
  }

  // 0.10.2 : plusieurs relevés par compte — « Aujourd'hui » (que Tradovate charge en ouvrant ses rapports) ne chasse plus « Cette
  // année » ; livrés du plus ancien au plus récent ; « relire » efface les accusés du compte ; un disque d'avant (un objet, une
  // chaîne) se relit.
  {
    const K = 'demo|APEX-123456-07', AN = 'symbol,qty\nannee', AU = 'symbol,qty\naujourdhui';
    local.histo[K] = { csv: 'ancien', at: horloge, emp: 'E0', vue: 1, res: null }; local.histoAck[K] = 'E0';
    sw = demarrer();
    t('un disque d’avant (un relevé seul, un accusé en chaîne) se relit : rien à livrer', !(await sw({ k: 'pull' })).histo.some(h => h.cle === K));
    horloge += 1000; await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: AN, vue: 1 });
    horloge += 1000; await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: AU, vue: 1 });
    let L = (await sw({ k: 'pull' })).histo.filter(h => h.cle === K);
    t('« Cette année » puis « Aujourd’hui » : les deux livrés, dans l’ordre (' + L.map(h => h.csv.split('\n')[1]).join(', ') + ')', L.length === 2 && L[0].csv === AN && L[1].csv === AU);
    await sw({ k: 'histoAck', cle: K, emp: L[0].emp });
    L = (await sw({ k: 'pull' })).histo.filter(h => h.cle === K);
    t('un accusé ne vaut que pour son relevé', L.length === 1 && L[0].csv === AU);
    await sw({ k: 'histoAck', cle: K, emp: L[0].emp });
    t('tous accusés : plus rien', !(await sw({ k: 'pull' })).histo.some(h => h.cle === K));
    await sw({ k: 'histoAck', cle: K, emp: 'relire-3' });
    L = (await sw({ k: 'pull' })).histo.filter(h => h.cle === K);
    t('« relire » : tous les relevés gardés du compte repartent (' + L.length + ')', L.length === 3 && L[0].csv === 'ancien');
    for (let i = 0; i < 8; i++) { horloge += 1000; await sw({ k: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: AU + i }); }
    t('six relevés au plus par compte', [].concat(local.histo[K]).length === 6);
  }

  // 0.10.4 : un relevé lu à l'écran (rapport.js) sans serveur ni compte : le seul compte relié le prend ; la forme des relevés vus
  // (reldiag) est gardée (cinq) et livrée à Minotor.
  {
    await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88'] });
    horloge += 1000;
    await sw({ k: 'histo', env: '', compte: '', csv: 'symbol,qty\necran-sans-compte', vue: 1 });
    const L = (await sw({ k: 'pull' })).histo.filter(h => h.csv === 'symbol,qty\necran-sans-compte');
    t('un relevé lu à l’écran sans serveur ni compte : le seul compte relié le prend (' + (L[0] && L[0].cle) + ')', L.length === 1 && L[0].env === 'demo' && L[0].compte === 'APEX-123456-07');
    await sw({ k: 'ready', uid: 'u1', envoyer: ['demo|88', 'demo|90'] }); local.comptes['demo|90'] = { env: 'demo', id: 90, nom: 'APEX-90', cle: 'demo|90' };
    horloge += 1000;
    await sw({ k: 'histo', env: '', compte: '', csv: 'symbol,qty\ndeux-comptes', vue: 1 });
    t('… deux comptes reliés : il attend (on ne devine pas)', !(await sw({ k: 'pull' })).histo.some(h => h.csv === 'symbol,qty\ndeux-comptes'));
    for (let i = 0; i < 7; i++) await sw({ k: 'reldiag', d: { at: i, hote: 'rpt-live.tradovateapi.com', forme: 'page', n: i } });
    const p = await sw({ k: 'pull' });
    t('la forme des relevés vus est gardée (cinq) et livrée à Minotor', Array.isArray(p.reldiag) && p.reldiag.length === 5 && p.reldiag[4].n === 6);
  }

  console.log((ko ? '\n✗' : '\n✓') + ' sw.js : ' + ok + ' passent, ' + ko + ' échouent');
  process.exit(ko ? 1 : 0);
}
run().catch(e => { console.error(e); process.exit(1); });
