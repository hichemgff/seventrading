/* La synchro Tradovate côté Minotor (outils/tradovate/sync.js) : l'arrivée des
 * trades depuis l'extension, de bout en bout, en simulant les messages que
 * l'extension envoie (le vrai flux Tradovate est testé par tvxparse.mjs et le
 * service worker par tvxsw.mjs). On vérifie : la détection, le choix des comptes
 * à recevoir, la liaison, la conversion (mêmes id que le CSV, donc aucun
 * doublon), le dédoublonnage par signature, la garde « depuis », le contrôle de
 * complétude, le fuseau, et que l'onglet écrit par le chemin habituel.
 *
 *   node outils/tests/tvsync.mjs 1440 900   (et 390 844)
 */
import fs from 'fs';
import { ouvrir, empireGros, S } from './base.mjs';
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900);
const { p, errs, fin } = await ouvrir(8614 + (W % 97), W, H, false);
let ko = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m); if (!c) { ko++; process.exitCode = 1; } };
const pause = ms => p.waitForTimeout(ms);

await empireGros(p);

// ── −1. avant la connexion (bug du 18 octobre 2026) : l'extension donne ses comptes dès que la page est prête,
// avant enterApp, et ne les redonne plus. La page doit déjà écouter, et garder les comptes pour après.
const avant = await p.evaluate(async () => {
  const demarre = !!(window.TVX && TVX.demarre);
  const sansUid = !(typeof currentUser !== 'undefined' && currentUser && currentUser.uid);
  window.postMessage({ source: 'minotor-tvx-ext', type: 'comptes', liste: [{ cle: 'demo|777', env: 'demo', id: 777, nom: 'LFF-AVANT-1' }] }, location.origin);
  window.postMessage({ source: 'minotor-tvx-ext', type: 'lot', lot: { id: 'demo|777', env: 'demo', cid: 777, cnom: 'LFF-AVANT-1', rows: [], rp: [] } }, location.origin);
  await new Promise(r => setTimeout(r, 200));
  const vu = !!(TVX.vus && TVX.vus['demo|777']);
  delete TVX.vus['demo|777'];
  return { demarre, sansUid, vu };
});
ok(!avant.demarre && avant.sansUid, 'le cas se joue bien avant la connexion (pas de tvxDemarrer, pas d’uid)');
ok(avant.vu, 'un compte Tradovate reçu avant la connexion est gardé (il apparaîtra à relier)');

// Un compte challenge en cours, carnet vidé, pour recevoir la synchro.
const C = await p.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).find(k => A[k].phase === 'challenge' && (A[k].state || 'active') === 'active');
  A[nom].challenge.tv = { frais: 1.3, trades: [], fraisJour: {} };
  getUserData().tvFuseau = 'Europe/Paris';
  // Le « let currentUser » d'index.html, comme dans l'app (pas window.currentUser, qui n'existe pas). D'abord un membre
  // comme les autres : la synchro n'est qu'au compte de Hichem (tvxAutorise).
  window.fbFns = null; currentUser = { uid: 'u-test', email: 't@e.fr' };
  // On capte ce que la page envoie à l'extension.
  window.__page = []; window.addEventListener('message', e => { if (e.data && e.data.source === 'minotor-tvx-page') window.__page.push(e.data); });
  tvxDemarrer();
  return { nom };
});

// Simule un message de l'extension vers la page.
const ext = (type, extra) => p.evaluate(a => { window.postMessage(Object.assign({ source: 'minotor-tvx-ext', type: a.type }, a.extra || {}), location.origin); }, { type, extra });
const pageMsgs = () => p.evaluate(() => window.__page.slice());
const carnet = () => p.evaluate(n => (getUserData().accounts[n].challenge.tv.trades || []).map(t => ({ id: t.id, sens: t.sens, brut: t.brut, date: t.date, t0: t.t0, o: t.o })), C.nom);
const jour0 = () => p.evaluate(n => (getUserData().accounts[n].challenge.days || []).map(d => ({ date: String(d.date || '').slice(0, 10), pl: d.pl, st: d.status })), C.nom);

// Un lot comme l'extension l'enverrait (deux horodatages UTC ms).
function lot(rows, rp, cid, cnom, env) {
  return { id: (env || 'demo') + '|' + (cid || 88), env: env || 'demo', cid: cid || 88, cnom: cnom || 'APEX-123456-07', at: 1, rows, rp: rp || [] };
}
// Les trades du direct sont datés d'aujourd'hui. La liaison ne pose plus de plancher « depuis »
// (on veut tout l'historique) ; le garde-fou « depuis » est testé à part (section 7), posé à la main.
const auj = await p.evaluate(() => todayISO());
const T = (hms) => Date.parse(auj + 'T' + hms + 'Z');
const RL = { id: '101-103', sym: 'MNQZ6', q: 2, pa: 21000.25, pv: 21010.25, vpp: 2,
  tb: T('13:31:02'), ts: T('13:35:10'), td: auj };
// L'heure locale de 13:31:02 UTC aujourd'hui, à Paris et à New York (l'heure d'été change selon le jour du test).
const HL = await p.evaluate(ms => { const f = tz => new Date(ms).toLocaleTimeString('fr-FR', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }); return { paris: f('Europe/Paris'), ny: f('America/New_York') }; }, T('13:31:02'));

// ── 0. La synchro n'est qu'au compte de Hichem (31 octobre 2026) : un membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), n'en ont rien ──
// Même avec l'extension qui parle, et même avec un compte relié d'un passage d'avant : ni écoute, ni « ready », ni trade
// rangé, ni position, ni notification, ni panneau ; et les notifications de la synchro déjà dans la cloche partent.
const sansSynchro = (email) => p.evaluate(async (a) => {
  currentUser = Object.assign({}, currentUser, { email: a.em });
  window.__page.length = 0;
  const d = getUserData(), A = d.accounts;
  // Une liaison d'un passage d'avant, et des notifications de la synchro restées dans la cloche.
  A[a.nom].tvx = { env: 'demo', id: 88, nom: 'APEX-123456-07' };
  d.notifs = { liste: [{ id: 'tvn-demo|88', t: 'tvx-compte', cle: 'demo|88', nom: 'APEX-123456-07', ts: Date.now() },
    { id: 'tvp-x', t: 'tvx-payout', k: a.nom, nom: 'X', montant: 1500, td: a.auj, ts: Date.now() },
    { id: 'db-x', t: 'debrief', k: a.nom, iso: a.auj, nom: 'X', n: 2, net: 40, ts: Date.now() },
    { id: 'garde', t: 'respect', uid: 'u2', ts: Date.now() }], vu: 0, abonnes: [], posts: {}, rep: 0 };
  tvxDemarrer();
  const post = (o) => window.postMessage(Object.assign({ source: 'minotor-tvx-ext' }, o), location.origin);
  post({ type: 'hello' });
  post({ type: 'comptes', liste: [{ cle: 'demo|88', env: 'demo', id: 88, nom: 'APEX-123456-07', taille: 50000 }, { cle: 'demo|99', env: 'demo', id: 99, nom: 'APEX-99', taille: 50000 }] });
  post({ type: 'lot', lot: { id: 'demo|88', env: 'demo', cid: 88, cnom: 'APEX-123456-07', at: 1, rows: [a.RL], rp: [] } });
  post({ type: 'positions', positions: { 'demo|88': { at: Date.now(), liste: [{ cid: 88, cnom: 'APEX-123456-07', env: 'demo', sym: 'MNQZ6', q: 1, px: 21000, vpp: 2, t0: Date.now() - 60000 }] } } });
  post({ type: 'histo', env: 'demo', compte: 'APEX-123456-07', csv: 'x', emp: 'e0', cle: 'demo|APEX-123456-07' });
  await new Promise(r => setTimeout(r, 450));
  const N = notifEtat(d);
  const r = { autorise: tvxAutorise(), envoye: window.__page.map(m => m.type), ecoute: !!TVX.ecoute, ext: !!TVX.ext,
    attr: document.documentElement.dataset.tvxExt || '', vus: Object.keys(TVX.vus).length, positions: tvxPositions().length,
    carnet: (A[a.nom].challenge.tv.trades || []).length, bulle: !!document.querySelector('#tvx-banc .tvx-toast'),
    notifs: N.liste.map(x => x.t), propose: Object.keys(N.nv || {}).filter(k => /^tvn:/.test(k)).length };
  delete A[a.nom].tvx; await tvxLierCle('demo|99', a.nom); r.lie = A[a.nom].tvx && A[a.nom].tvx.id;
  openSettings(); await new Promise(res => setTimeout(res, 400));
  const pr = document.getElementById('pf-s-pref') || document.querySelector('.settings-overlay') || document.body;
  r.mot = /Synchro Tradovate|synchro Tradovate/.test(pr.textContent);
  try { closeSettings(); } catch (e) { document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m => m.classList.remove('open', 'show')); }
  // 9 novembre 2026 : la synchro vit dans Mes comptes (comptes-sync.js) — ni plaque, ni pastille pour lui
  openPhase('challenge'); await new Promise(res => setTimeout(res, 400));
  r.panneau = !!document.getElementById('tsc') || !!document.getElementById('tvx-pref') || !!document.querySelector('.tsc-pt');
  delete A[a.nom].tvx; d.notifs = { liste: [], vu: 0, abonnes: [], posts: {}, rep: 0 };
  return r;
}, { em: email, nom: C.nom, RL, auj });
for (const em of ['t@e.fr', 'eyniss.bouzned@outlook.fr', '  Eyniss.Bouzned@Outlook.FR ']) {
  const r = await sansSynchro(em);
  const qui = em.trim().startsWith('t@') ? 'un membre' : 'l’adresse voisine d’un admin' + (em !== em.trim() ? ' (casse et espaces)' : '');
  ok(!r.autorise, qui + ' : tvxAutorise() est faux');
  ok(!r.envoye.length, qui + ' : rien n’est envoyé à l’extension (ni whois, ni ready, ni accusé) — ' + JSON.stringify(r.envoye));
  ok(!r.ecoute && !r.ext && !r.attr && !r.vus, qui + ' : on n’écoute plus l’extension, rien n’en est gardé (ext, data-tvx-ext, comptes vus)');
  ok(r.carnet === 0 && !r.bulle, qui + ' : un lot d’un compte relié d’avant n’écrit rien, sans bulle');
  ok(r.positions === 0, qui + ' : aucune position (tvxPositions vide)');
  ok(!r.propose && JSON.stringify(r.notifs) === JSON.stringify(['respect']), qui + ' : aucun « Nouveau compte Tradovate », et les notifications de la synchro déjà là partent (reste : ' + JSON.stringify(r.notifs) + ')');
  ok(!r.lie, qui + ' : relier un compte ne fait rien');
  ok(!r.panneau && !r.mot, qui + ' : ni plaque « Synchro Tradovate » dans Mes comptes, ni mention dans Mon profil');
}

// ── 0 bis. Les deux admins ont la synchro (8 novembre 2026 : « aient accès à tout » ; adtAdmin d'outils/admin/tout.js) : Eyniss
// sous ses deux écritures (l'adresse Gmail lue sans points ni « +étiquette »), avec la casse et les espaces ; son panneau dans Mon
// profil, même sans l'extension.
for (const em of ['eyniss.bouzned@gmail.com', 'eynissbouzned@gmail.com', '  Eyniss.Bouzned+essai@GMAIL.com ']) {
  const r = await p.evaluate(async (e) => {
    // (une « +étiquette » ne vaut que pour une adresse vérifiée par Google : outils/admin/tout.js, 8 novembre 2026)
    const c = currentUser; currentUser = Object.assign({}, currentUser, { email: e, emailVerified: /\+/.test(e) ? true : currentUser.emailVerified });
    const out = { autorise: tvxAutorise() };
    openPhase('challenge'); await new Promise(res => setTimeout(res, 400));
    const el = document.getElementById('tvx-pref'); out.panneau = !!el && /Extension non détectée/.test(el.textContent);
    try { closeSettings(); } catch (_) { document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m => m.classList.remove('open', 'show')); }
    currentUser = c; return out;
  }, em);
  ok(r.autorise && r.panneau, 'l’autre admin (' + em.trim() + ') : tvxAutorise() est vrai, sa plaque « Synchro Tradovate » dans Mes comptes');
}

// ── 0 ter. Hichem : sans l'extension, le panneau (« Extension non détectée ») ──
const panneauSans = async (email) => p.evaluate(async (em) => {
  currentUser = Object.assign({}, currentUser, { email: em });
  openPhase('challenge'); await new Promise(r => setTimeout(r, 400));
  const el = document.getElementById('tvx-pref');
  const r = el ? { la: true, txt: el.textContent, html: el.innerHTML } : { la: false };
  try { closeSettings(); } catch (e) { document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m => m.classList.remove('open', 'show')); }
  return r;
}, email);
const ps = await panneauSans('hichemgff@gmail.com');
ok(ps.la && /Extension non détectée/.test(ps.txt), 'Hichem, sans l’extension : le panneau et « Extension non détectée »');
ok(ps.la && !/href=/.test(ps.html), '… sans lien mort vers l’accueil');
ok(await p.evaluate(() => { currentUser = Object.assign({}, currentUser, { email: '  HichemGFF@Gmail.com ' }); return tvxAutorise(); }), 'Hichem, l’adresse en majuscules et entourée d’espaces : tvxAutorise() reste vrai');
ok(await p.evaluate(() => { const c = currentUser; currentUser = null; window.currentUser = { uid: 'x', email: 'hichemgff@gmail.com' }; const r = tvxAutorise(); currentUser = c; delete window.currentUser; return !r; }), 'window.currentUser ne donne pas la synchro (seul le « let currentUser » compte)');

// ── 1. Hichem : hello, détection, et la page répond « ready » ──
await p.evaluate(() => { currentUser = Object.assign({}, currentUser, { email: 'hichemgff@gmail.com' }); window.__page.length = 0; tvxDemarrer(); });
await pause(100);
ok(await p.evaluate(() => tvxAutorise() && !!TVX.ecoute), 'Hichem : tvxAutorise() est vrai, la page écoute l’extension');
await ext('hello'); await pause(200);
let msgs = await pageMsgs();
ok(msgs.some(m => m.type === 'whois'), 'la page a demandé « whois » au démarrage');
let ready = msgs.filter(m => m.type === 'ready').pop();
ok(ready && ready.uid === 'u-test', 'après hello, la page envoie « ready » avec l’uid');
ok(ready && ready.envoyer.length === 0, '… et aucun compte à recevoir tant que rien n’est relié');
const detecte = await p.evaluate(() => !!(window.TVX && window.TVX.ext) && document.documentElement.dataset.tvxExt === '1');
ok(detecte, 'l’extension est détectée (TVX.ext, data-tvx-ext)');

// ── 2. comptes : un compte Tradovate vu, non relié ──
await ext('comptes', { liste: [{ cle: 'demo|88', env: 'demo', id: 88, nom: 'APEX-123456-07', taille: 50000 }] });
await pause(200);
const vu = await p.evaluate(() => Object.keys(window.TVX.vus));
ok(vu.includes('demo|88'), 'le compte Tradovate vu est retenu');

// ── 3. un lot AVANT liaison : rien n’est écrit, pas d’accusé ──
await ext('lot', { lot: lot([RL], [{ cid: 88, td: auj, pnl: 40 }]) });
await pause(300);
ok((await carnet()).length === 0, 'un lot avant liaison n’écrit rien');
ok(!(await pageMsgs()).some(m => m.type === 'ack'), '… et n’est pas accusé (il attend dans l’extension)');

// ── 4. la liaison ──
await p.evaluate(a => tvxLierCle('demo|88', a), C.nom); await pause(300);
const lie = await p.evaluate(n => getUserData().accounts[n].tvx, C.nom);
ok(lie && lie.env === 'demo' && lie.id === 88, 'le compte Minotor est relié au compte Tradovate');
ok(lie && !lie.depuis, '… sans plancher « depuis » : tout l’historique sera accepté');
ready = (await pageMsgs()).filter(m => m.type === 'ready').pop();
ok(ready && ready.envoyer.includes('demo|88'), 'la liaison redemande le compte à l’extension (ready · envoyer)');

// ── 5. le lot, après liaison : le trade arrive, converti comme le CSV ──
await ext('lot', { lot: lot([RL], [{ cid: 88, td: auj, pnl: 40 }]) });
await pause(400);
let c = await carnet();
ok(c.length === 1, 'le trade arrive dans le carnet');
ok(c[0] && c[0].id === '101-103', 'même id que le relevé CSV (buyFillId-sellFillId)');
ok(c[0] && c[0].sens === 'L' && c[0].brut === 40, 'sens et brut calculés : long, +$40');
ok(c[0] && c[0].date === auj && c[0].t0 === HL.paris, 'heure ramenée au fuseau du compte (Paris, ' + HL.paris + ')');
ok(c[0] && c[0].o === 'x', 'le trade est marqué « extension »');
const j = await jour0();
ok(j.some(d => d.date === auj && d.st === 'validated'), 'la séance est créée, P&L positif');
const toast1 = await p.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/1 trade arrivé/.test(toast1) && /APEX-123456-07/.test(toast1), 'une bulle annonce l’arrivée : ' + JSON.stringify(toast1.slice(0, 60)));
ok((await pageMsgs()).some(m => m.type === 'ack' && m.lotId === 'demo|88' && Array.isArray(m.ids) && m.ids.includes('101-103')), 'le lot est accusé, trade par trade (ids)');
await p.screenshot({ path: S + 'shots/tvsync_arrivee_' + W + '.png' });

// ── 6. dédoublonnage : même id, puis même signature avec un autre id ──
await ext('lot', { lot: lot([RL]) }); await pause(300);
ok((await carnet()).length === 1, 'le même lit rejoué ne double pas (id)');
// 0.10.1 (bug du 9 novembre 2026, 56 trades au lieu de 62) : un autre identifiant de Tradovate, mêmes secondes et mêmes prix,
// c'est un deuxième morceau d'un même ordre — gardé. La signature ne reconnaît qu'un trade sans identifiant de Tradovate (un CSV
// repassé par Excel), une fois.
const RL2 = Object.assign({}, RL, { id: '999-998' });
await ext('lot', { lot: lot([RL2]) }); await pause(300);
ok((await carnet()).length === 2, 'un autre identifiant de Tradovate, mêmes secondes et mêmes prix : un deuxième morceau du même ordre, gardé');
await p.evaluate(n => { const tv = getUserData().accounts[n].challenge.tv; tv.trades = tv.trades.filter(t => t.id !== '999-998'); tv.trades[0].id = '1,01E+02-1,03E+02'; delete tv.trades[0].o; }, C.nom);
await ext('lot', { lot: lot([RL]) }); await pause(300);
{const c6 = await carnet(); ok(c6.length === 1 && c6[0].id === '1,01E+02-1,03E+02' && c6[0].o === 'x', 'un trade d’un CSV repassé par Excel (identifiants perdus) : reconnu à sa signature, pas doublé, et vérifié');}
await p.evaluate(n => { getUserData().accounts[n].challenge.tv.trades[0].id = '101-103'; }, C.nom);

// ── 7. garde « depuis » : un trade plus ancien que la liaison est ignoré ──
await p.evaluate(n => { getUserData().accounts[n].tvx.depuis = '2026-10-16'; }, C.nom);
const vieux = Object.assign({}, RL, { id: '77-78', tb: Date.parse('2026-10-10T14:00:00Z'), ts: Date.parse('2026-10-10T14:05:00Z'), td: '2026-10-10' });
await ext('lot', { lot: lot([vieux]) }); await pause(300);
ok(!(await carnet()).some(t => t.id === '77-78'), 'un trade d’avant « depuis » est ignoré (reset / rachat)');

// ── 8. contrôle de complétude : écart avec le realizedPnL de Tradovate ──
const RL3 = Object.assign({}, RL, { id: '201-202', tb: T('16:00:00'), ts: T('16:04:00') });
await ext('lot', { lot: lot([RL3], [{ cid: 88, td: auj, pnl: 500 }]) }); // le compte dit +500, on n’a capté que +80
await pause(400);
const toast2 = await p.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/Écart de/.test(toast2) && /importe ton relevé/.test(toast2), 'une séance incomplète le dit : ' + JSON.stringify(toast2.slice(0, 90)));

// ── 9. le fuseau : un compte en heure de New York ──
await p.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).filter(k => A[k].phase === 'challenge' && (A[k].state || 'active') === 'active')[1];
  A[nom].challenge.tv = { frais: 1.3, trades: [], fraisJour: {} };
  A[nom].tvx = { env: 'demo', id: 77, nom: 'NY-1', depuis: '2026-01-01' };
  getUserData().tvFuseau = 'America/New_York';
  window.__ny = nom;
});
await ext('lot', { lot: lot([Object.assign({}, RL, { id: '301-303' })], [], 77, 'NY-1') });
await pause(400);
const ny = await p.evaluate(() => { const t = getUserData().accounts[window.__ny].challenge.tv.trades[0]; return t ? { date: t.date, t0: t.t0 } : null; });
ok(ny && ny.date === auj && ny.t0 === HL.ny, 'à New York, 13:31 UTC devient ' + HL.ny + ' : ' + JSON.stringify(ny));

// ── 10. Mes comptes → la plaque « Synchro Tradovate » montre le compte relié (Mon profil jusqu'au 9 novembre 2026) ──
// __synchro(motif) : ouvre Mes comptes sur la phase du compte relié dont le nom Tradovate répond au motif (le premier relié sans motif).
await p.evaluate(() => { window.__synchro = async (re) => {
  const A = getUserData().accounts, R = re ? new RegExp(re) : null;
  const n = Object.keys(A).find(k => A[k].tvx && (!R || R.test(String(A[k].tvx.nom) + ' ' + String(A[k].tvx.id))));
  const ph = n && typeof tvxPhaseCompte === 'function' ? tvxPhaseCompte(n) : 'challenge';
  try { closeSettings(); } catch (e) {}
  openPhase(ph || 'challenge'); await new Promise(r => setTimeout(r, 350)); return ph; }; });
await p.evaluate(() => __synchro()); await pause(200);
const panneau = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); if (!el) return null;
  return { relies: el.querySelectorAll('.tvx-lie').length, texte: /Reliée|synchro active|présente/.test(el.textContent), sw: !!el.querySelector('.pf-sw') };
});
ok(panneau && panneau.relies >= 1, 'la plaque de Mes comptes liste le(s) compte(s) relié(s) de la phase (' + (panneau && panneau.relies) + ')');
ok(panneau && panneau.texte && panneau.sw, '… avec l’état et l’interrupteur de synchro');
await p.screenshot({ path: S + 'shots/tvsync_profil_' + W + '.png' });
try { await p.evaluate(() => closeSettings()); } catch (e) {}
await pause(200);

// ── 11. L'HISTORIQUE : le relevé « Performance » capté importe tout le passé sur la carte ──
const HN = await p.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).filter(k => A[k].phase === 'challenge' && (A[k].state || 'active') === 'active' && !A[k].tvx)[0];
  // Un trade déjà présent (même id qu'une ligne du relevé) : il ne doit pas doubler.
  A[nom].challenge.tv = { frais: 1.3, trades: [{ id: '501-502', sym: 'MNQZ6', qty: 1, sens: 'L', ent: 21000, sor: 21012, brut: 24, date: '2026-10-03', t0: '15:31:00', t1: '15:33:00', sec: 120 }], fraisJour: {} };
  A[nom].tvx = { env: 'demo', id: 55, nom: 'HIST-1' };
  getUserData().tvFuseau = 'Europe/Paris';
  return nom;
});
const CSVH = [
  'symbol,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp',
  'MNQZ6,501,502,1,21000,21012,24,10/03/2026 15:31:00,10/03/2026 15:33:00',
  'MNQZ6,503,504,2,21010,21030,80,10/06/2026 16:00:00,10/06/2026 16:05:00',
  'MNQZ6,505,506,1,21040,21020,-40,10/14/2026 14:20:00,10/14/2026 14:26:00'
].join('\r\n');
const carnetH = () => p.evaluate(n => (getUserData().accounts[n].challenge.tv.trades || []).map(t => ({ id: t.id, date: t.date, brut: t.brut })), HN);
// Le panneau, pour le compte Tradovate « HIST-1 » : l'étape guidée est-elle là, l'historique est-il importé ?
const panneauHist = async () => { await p.evaluate(() => __synchro('HIST-1')); await pause(200); const r = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); if (!el) return {};
  const guides = [...el.querySelectorAll('.tvx-guide')].map(g => g.textContent);
  const lie = [...el.querySelectorAll('.tvx-lie')].find(l => /HIST-1/.test(l.textContent));
  return { guide: guides.some(t => /HIST-1/.test(t) && /Rapports.*Performance/.test(t) && /Plage personnalisée/.test(t) && /Aller/.test(t) && /Télécharger le CSV/.test(t)), importe: !!(lie && /✓ historique importé/.test(lie.textContent)) };
}); try { await p.evaluate(() => closeSettings()); } catch (e) {} await pause(150); return r; };
// ── 11a. À la liaison, l'étape guidée (les trois clics) s'affiche pour ce compte ──
let pg = await panneauHist();
ok(pg.guide && !pg.importe, 'à la liaison, le panneau guide l’import : Rapports → Performance → Plage personnalisée → Aller, pour HIST-1');
// Un relevé pour un compte NON relié : rien, pas d'accusé (il attend dans l'extension).
await ext('histo', { env: 'demo', compte: 'INCONNU-1', csv: CSVH, emp: 'eX', cle: 'demo|INCONNU-1' });
await pause(300);
ok((await carnetH()).length === 1, 'un relevé d’un compte non relié n’est pas importé');
ok(!(await pageMsgs()).some(m => m.type === 'histoAck' && m.cle === 'demo|INCONNU-1'), '… et n’est pas accusé');
// Le relevé du compte relié : tout l'historique arrive, sans doubler l'existant.
await ext('histo', { env: 'demo', compte: 'HIST-1', csv: CSVH, emp: 'e1', cle: 'demo|HIST-1' });
await pause(600);
let ch = await carnetH();
ok(ch.length === 3, 'le relevé Performance ramène tout l’historique sur la carte (3 trades, ' + ch.length + ')');
ok(ch.filter(t => t.id === '501-502').length === 1, 'le trade déjà présent (même id) n’est pas doublé');
ok(ch.some(t => t.id === '503-504' && t.date === '2026-10-06') && ch.some(t => t.id === '505-506' && t.date === '2026-10-14'), 'les trades des semaines passées sont datés correctement');
const toastH = await p.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/2 trades d’historique importés/.test(toastH), 'une bulle annonce l’import de l’historique : ' + JSON.stringify(toastH.slice(0, 60)));
ok((await pageMsgs()).some(m => m.type === 'histoAck' && m.cle === 'demo|HIST-1' && m.emp === 'e1'), 'le relevé est accusé (il ne sera plus réoffert)');
// ── 11b. Une fois importé, le panneau confirme et l'étape guidée disparaît ──
pg = await panneauHist();
ok(pg.importe && !pg.guide, 'l’historique importé : le panneau dit « ✓ historique importé » et l’étape guidée s’efface');
// Rejoué : aucun doublon.
await ext('histo', { env: 'demo', compte: 'HIST-1', csv: CSVH, emp: 'e2', cle: 'demo|HIST-1' });
await pause(400);
ok((await carnetH()).length === 3, 'le même relevé rejoué ne double rien');

// ── 12. 0.6 : L'HISTORIQUE DU SOLDE — un compte qu'on relie arrive avec ses journées passées, sans rien ouvrir ──
// (8 novembre 2026 : « quand une personne connecte un compte qui a déjà du PNL, ça importe ça de manière automatique »)
const FN = await p.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).find(k => A[k].phase === 'funded' && (A[k].state || 'active') === 'active' && !A[k].tvx);
  const pd = A[nom].funded;
  // Une séance déjà là, saisie à la main : jamais touchée. Ni payout, ni relevé.
  pd.days = [{ date: '2026-10-20', pl: 150, status: 'validated', validated: true, notes: 'à la main', sessions: [], score: 0, plages: [] }];
  pd.retraits = []; pd.tv = { frais: 1.3, trades: [], fraisJour: {} };
  A[nom].tvx = { env: 'demo', id: 66, nom: 'PA-66' };
  return nom;
});
const U = (iso, hms) => Date.parse(iso + 'T' + (hms || '14:00:00') + 'Z');
const tvxRep = n => p.evaluate(async n => { await tvxRepriseSolde(n); }, n);
const CBL = [
  { ts: U('2026-10-10'), td: '2026-10-10', t: 'TradePaired', v: 999, fp: 1 },        // avant l'ouverture du compte : pas compté
  { ts: U('2026-10-15', '12:00:00'), td: '2026-10-15', t: 'Deposit', v: 50000, fp: 0 }, // l'ouverture
  { ts: U('2026-10-16'), td: '2026-10-16', t: 'TradePaired', v: 300, fp: 1 },
  { ts: U('2026-10-16', '14:00:01'), td: '2026-10-16', t: 'Commission', v: -4.5, fp: 1 },
  { ts: U('2026-10-16', '15:10:00'), td: '2026-10-16', t: 'TradePaired', v: -100, fp: 1 },
  { ts: U('2026-10-20'), td: '2026-10-20', t: 'TradePaired', v: 500, fp: 1 },          // le jour saisi à la main
  { ts: U('2026-10-21'), td: '2026-10-21', t: 'Commission', v: -2, fp: 0 },            // des frais seuls : pas une séance
  { ts: U('2026-10-22'), td: '2026-10-22', t: 'Withdrawal', v: -1000, fp: 0 },         // l'argent sorti : un payout ?
  { ts: U('2026-10-23'), td: '2026-10-23', t: 'TradePaired', v: -80.25, fp: 1 },
  { ts: U('2026-10-24'), td: '2026-10-24', t: 'Mystere', v: 10, fp: 0 },               // un genre inconnu : ignoré
  { ts: T('13:40:00'), td: auj, t: 'TradePaired', v: 40, fp: 1 }                        // aujourd'hui : le direct le porte
];
const joursF = () => p.evaluate(n => (getUserData().accounts[n].funded.days || []).map(d => ({ date: String(d.date || '').slice(0, 10), pl: d.pl, st: d.status, notes: d.notes, tvs: d.tvs || null })), FN);
// La lecture seule, sans rien écrire (tvxSoldeLire) : le départ, les journées, l'argent sorti.
const lu = await p.evaluate(L => { const R = tvxSoldeLire(L, 'Europe/Paris', true); return { debut: R.debut, jours: R.jours, retraits: R.retraits }; }, CBL);
ok(lu.debut === '2026-10-15' && !lu.jours['2026-10-10'], 'le départ : le dépôt d’ouverture, ce qui le précède n’est pas compté');
ok(lu.jours['2026-10-16'] && lu.jours['2026-10-16'].v === 195.5 && lu.jours['2026-10-16'].n === 2 && lu.jours['2026-10-16'].f === -4.5, 'le P&L d’un jour : ses trades et ses frais (195,50 $, 2 trades)');
ok(lu.jours['2026-10-21'] && lu.jours['2026-10-21'].n === 0 && !lu.jours['2026-10-24'], 'des frais seuls : un jour sans trade ; un genre inconnu n’est pas compté');
ok(lu.retraits.length === 1 && lu.retraits[0].m === 1000 && lu.retraits[0].td === '2026-10-22', 'l’argent sorti d’un financé est lu (1 000 $ le 22 octobre)');
// Le même historique pour un challenge : un ajustement est un reset, l'argent sorti n'est pas un payout.
const luC = await p.evaluate(() => tvxSoldeLire([
  { ts: Date.parse('2026-10-27T14:00:00Z'), t: 'TradePaired', v: 400, fp: 1 },
  { ts: Date.parse('2026-10-28T09:00:00Z'), t: 'ManualAdjustment', v: -400, fp: 0 },
  { ts: Date.parse('2026-10-29T14:00:00Z'), t: 'TradePaired', v: 120, fp: 1 },
  { ts: Date.parse('2026-10-30T14:00:00Z'), t: 'Withdrawal', v: -50, fp: 0 }], 'Europe/Paris', false));
ok(Object.keys(luC.jours).join() === '2026-10-29' && !luC.retraits.length, 'un challenge : le reset coupe l’historique d’avant, aucun payout proposé');
// L'historique arrive de l'extension.
await p.evaluate(() => { window.__page.length = 0; });
await ext('cbl', { cle: 'demo|66', s: 200, liste: CBL, diag: { n: CBL.length, cles: ['delta'], types: ['Commission', 'Deposit', 'TradePaired', 'Withdrawal'] }, emp: 'c1' });
await pause(700);
let jf = await joursF();
const j16 = jf.find(d => d.date === '2026-10-16'), j23 = jf.find(d => d.date === '2026-10-23'), j20 = jf.find(d => d.date === '2026-10-20');
ok(jf.length === 3, 'deux séances reprises, une déjà là (' + jf.length + ' séances : ' + jf.map(d => d.date).join(', ') + ')');
ok(j16 && j16.pl === 195.5 && j16.st === 'validated' && j16.tvs && j16.tvs.n === 2, 'le 16 octobre : +195,50 $, frais compris, marquée « reprise du solde »');
ok(j23 && j23.pl === -80.25 && j23.st === 'failed', 'le 23 octobre : −80,25 $');
ok(j20 && j20.pl === 150 && j20.notes === 'à la main' && !j20.tvs, 'la séance saisie à la main n’est pas touchée');
ok(!jf.some(d => d.date === auj || d.date === '2026-10-21' || d.date === '2026-10-10'), 'ni aujourd’hui, ni un jour de frais seuls, ni l’avant de l’ouverture');
ok(jf.map(d => d.date).join() === '2026-10-16,2026-10-20,2026-10-23', 'les séances sont rangées dans l’ordre des dates');
const toastC = await p.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/2 séances reprises de ton historique Tradovate/.test(toastC), 'une bulle l’annonce : ' + JSON.stringify(toastC.slice(0, 70)));
ok((await pageMsgs()).some(m => m.type === 'cblAck' && m.cle === 'demo|66' && m.emp === 'c1'), 'l’historique est accusé (l’extension ne le redonne plus)');
const prop = await p.evaluate(n => { const L = tvpEnAttente(n); const h = tvpBandeauHTML(n); return { L: L.map(r => ({ td: r.td, m: r.montant, h: r.h })), h }; }, FN);
ok(prop.L.length === 1 && prop.L[0].m === 1000 && prop.L[0].td === '2026-10-22' && prop.L[0].h === 1, 'l’argent sorti devient une proposition de payout (1 000 $ le 22 octobre)');
ok(/Dans l’historique de ton solde Tradovate/.test(prop.h) && !/NaN|undefined/.test(prop.h), 'le bandeau de la fiche la dit, sans solde d’avant ni d’après');
// Le panneau : où en est l'historique, et le solde face à celui de Tradovate.
const panneauF = async () => { await p.evaluate(() => __synchro('PA-66')); await pause(200); const r = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); if (!el) return {};
  const lie = [...el.querySelectorAll('.tvx-lie')].find(l => /PA-66/.test(l.textContent));
  const guide = [...el.querySelectorAll('.tvx-guide')].find(g => /PA-66/.test(g.textContent));
  return { lie: lie ? lie.textContent : '', guide: guide ? guide.textContent : '', ecart: lie ? !!lie.querySelector('.tvx-ecart') : false };
}); try { await p.evaluate(() => closeSettings()); } catch (e) {} await pause(150); return r; };
let pf = await panneauF();
ok(/✓ 3 jours repris/.test(pf.lie) && /2 séances reprises de ton solde Tradovate, depuis le 16 octobre 2026 ; 1 déjà dans Minotor/.test(pf.lie), 'le panneau dit ce qui a été repris : ' + JSON.stringify(pf.lie.slice(0, 120)));
ok(/Le détail de chaque trade \(facultatif\)/.test(pf.guide), 'l’étape guidée devient facultative : le détail des trades');
// Le solde de Tradovate face à celui de Minotor.
const soldeM = await p.evaluate(n => cptEtat(n, getUserData(), 'funded').solde, FN);
await p.evaluate(a => { const x = getUserData().accounts[a.n].tvx; x.cb = { td: a.auj, amt: a.s, pnl: 0, ts: Date.now() }; }, { n: FN, auj, s: soldeM });
pf = await panneauF();
ok(/le même dans Minotor/.test(pf.lie) && !pf.ecart, 'le même solde des deux côtés : il le dit');
await p.evaluate(a => { getUserData().accounts[a.n].tvx.cb.amt = a.s - 1000; }, { n: FN, s: soldeM });
pf = await panneauF();
ok(pf.ecart && /écart −\$1,000\.00/.test(pf.lie), 'un écart (le payout pas encore enregistré) se voit en orange : ' + JSON.stringify((pf.lie.match(/Solde.*$/) || [''])[0].slice(0, 90)));
// Relu plus tard (une autre empreinte) : rien ne double, le panneau dit la même chose.
await ext('cbl', { cle: 'demo|66', s: 200, liste: CBL, diag: { n: CBL.length }, emp: 'c2' });
await pause(500);
jf = await joursF();
ok(jf.length === 3 && (await p.evaluate(n => tvpEnAttente(n).length, FN)) === 1, 'relu plus tard : aucune séance ni proposition en double');
pf = await panneauF();
ok(/2 séances reprises/.test(pf.lie), 'le panneau garde ce qui a été repris : ' + JSON.stringify(pf.lie.slice(0, 160)));
// Le relevé Performance arrive ensuite : la séance reprise prend ses trades (et n'est plus une reprise).
await ext('histo', { env: 'demo', compte: 'PA-66', csv: ['symbol,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp',
  'MNQZ6,701,702,1,21000,21050,100,10/16/2026 16:00:00,10/16/2026 16:05:00'].join('\r\n'), emp: 'p1', cle: 'demo|PA-66' });
await pause(600);
jf = await joursF();
const j16b = jf.find(d => d.date === '2026-10-16');
ok(jf.length === 3 && j16b && !j16b.tvs && j16b.pl !== 195.5, 'le relevé Performance réécrit la séance reprise d’après ses trades (' + (j16b && j16b.pl) + ')');
// Un refus de Tradovate : dit dans le panneau, l'étape guidée reste.
await p.evaluate(() => { const A = getUserData().accounts; const n = Object.keys(A).find(k => A[k].phase === 'challenge' && (A[k].state || 'active') === 'active' && !A[k].tvx); A[n].tvx = { env: 'demo', id: 67, nom: 'EVAL-67' }; window.__n67 = n; });
await ext('cbl', { cle: 'demo|67', s: 404, liste: null, diag: { n: 0 }, emp: 'r1' });
await pause(400);
const pr = await (async () => { await p.evaluate(() => __synchro('EVAL-67')); await pause(200); const r = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); const lie = el && [...el.querySelectorAll('.tvx-lie')].find(l => /EVAL-67/.test(l.textContent));
  const guide = el && [...el.querySelectorAll('.tvx-guide')].find(g => /EVAL-67/.test(g.textContent));
  return { lie: lie ? lie.textContent : '', guide: guide ? guide.textContent : '' }; }); try { await p.evaluate(() => closeSettings()); } catch (e) {} await pause(150); return r; })();
ok(!/historique du solde/.test(pr.lie) && /Récupérer tout l’historique de ce compte/.test(pr.guide), 'un refus de Tradovate (une 0.6) : rien d’inutile dans le panneau, l’étape guidée reste');
ok((await pageMsgs()).some(m => m.type === 'cblAck' && m.cle === 'demo|67'), '… et il est accusé (redemandé par l’extension après six heures)');

// ── 12 bis. Le compte live de Take Profit Trader (8 novembre 2026, le vrai compte de l'utilisateur) : une seule ligne,
// « NewSession », porte toute sa journée du vendredi ; et chez Tradovate son solde part de 0 $, pas de la taille du compte. ──
const jsN = await p.evaluate(() => {
  const R1 = tvxSoldeLire([{ ts: Date.parse('2026-11-06T22:00:00Z'), t: 'NewSession', v: 932.28, fp: 0 }], 'Europe/Paris', true);
  const R2 = tvxSoldeLire([{ ts: Date.parse('2026-11-08T23:00:00Z'), t: 'NewSession', v: 50, fp: 0 }, { ts: Date.parse('2026-11-04T23:30:00Z'), t: 'NewSession', v: 0, fp: 0 }], 'Europe/Paris', true);
  const R3 = tvxSoldeLire([{ ts: Date.parse('2026-11-05T15:00:00Z'), t: 'TradePaired', v: 100, fp: 1 }, { ts: Date.parse('2026-11-05T22:00:00Z'), t: 'NewSession', v: 100, fp: 0 }], 'Europe/Paris', true);
  return { r1: R1.jours, r2: R2.jours, r3: R3.jours, s1: R1.somme };
});
ok(jsN.r1['2026-11-06'] && jsN.r1['2026-11-06'].v === 932.28 && jsN.r1['2026-11-06'].s === 1 && jsN.s1 === 932.28, 'une ligne « NewSession » du vendredi soir porte le P&L du vendredi (+932,28 $)');
ok(Object.keys(jsN.r2).join() === '2026-11-06', 'une ligne de séance passée le dimanche soir revient au vendredi ; une ligne à 0 $ n’est pas une journée');
ok(jsN.r3['2026-11-05'] && jsN.r3['2026-11-05'].v === 100, 'avec des trades dans l’historique, la ligne de séance ne les redouble pas');
const LV = await p.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).find(k => A[k].phase === 'funded' && (A[k].state || 'active') === 'active' && !A[k].tvx);
  const pd = A[nom].funded; pd.days = []; pd.retraits = []; pd.tv = { frais: 1.3, trades: [], fraisJour: {} };
  A[nom].live = true; A[nom].size = 25000;
  // Relié, son solde déjà lu : $932.28 (le live part de 0 $ chez Tradovate).
  A[nom].tvx = { env: 'live', id: 2171512, nom: '2171512', cb: { td: '2026-11-09', amt: 932.28, pnl: 0, ts: Date.now() } };
  return nom;
});
await ext('cbl', { cle: 'live|2171512', s: 200, liste: [{ ts: Date.parse('2026-11-06T22:00:00Z'), td: '2026-11-09', t: 'NewSession', v: 932.28, fp: 0 }], diag: { n: 1, cles: ['delta'], types: ['NewSession'] }, emp: 'tpt1' });
await pause(600);
const lv = await p.evaluate(n => { const a = getUserData().accounts[n]; return { days: a.funded.days.map(d => [String(d.date).slice(0, 10), d.pl, d.tvs]), cbl: a.tvx.cbl }; }, LV);
ok(lv.days.length === 1 && lv.days[0][0] === '2026-11-06' && lv.days[0][1] === 932.28 && lv.days[0][2] && lv.days[0][2].s === 1, 'le compte live reçoit sa séance du vendredi 6 novembre : +932,28 $ (' + JSON.stringify(lv.days) + ')');
ok(lv.cbl && lv.cbl.depart === 0 && lv.cbl.v === 2, 'son solde de départ chez Tradovate est lu : 0 $');
const panneauLV = async () => { await p.evaluate(() => __synchro('2171512')); await pause(200); const r = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); const lie = el && [...el.querySelectorAll('.tvx-lie')].find(l => /2171512/.test(l.textContent));
  return lie ? { t: lie.textContent, ecart: !!lie.querySelector('.tvx-ecart') } : { t: '' }; }); try { await p.evaluate(() => closeSettings()); } catch (e) {} await pause(150); return r; };
let plv = await panneauLV();
ok(/Gain \+\$932\.28 · le même dans Minotor/.test(plv.t) && !plv.ecart && !/24,067/.test(plv.t), 'le panneau compare les gains : « Gain +$932.28 · le même dans Minotor » (' + JSON.stringify((plv.t.match(/Gain.*?Minotor[^·]*/) || [''])[0]) + ')');
// Rien de reconnu : le panneau montre ce que Tradovate a donné.
await ext('cbl', { cle: 'live|2171512', s: 200, liste: [{ ts: Date.parse('2026-11-06T22:00:00Z'), t: 'Mystere', v: 12.5, fp: 0 }], diag: { n: 2, cles: ['amount', 'cashChangeType'], types: ['Mystere'] }, emp: 'tpt2' });
await pause(500);
plv = await panneauLV();
ok(!/Mystere|Aucune journée/.test(plv.t) && (await p.evaluate(n => (getUserData().accounts[n].tvx.cbl.ex || [])[0], LV)).t === 'Mystere', 'rien de reconnu : gardé pour le diagnostic, rien d’inutile dans le panneau (0.8)');
ok(!/Gain/.test(plv.t) && (await p.evaluate(n => getUserData().accounts[n].tvx.cbl.depart, LV)) === undefined, '… et sans rien de reconnu, pas de départ deviné ni de gain comparé');
// La relecture : un historique lu par la version d'avant est redemandé à l'extension (sans rien redemander à Tradovate).
await p.evaluate(n => { const x = getUserData().accounts[n].tvx; delete x.cbl.v; x.cbl.emp = 'vieux'; window.__page.length = 0; TVX.relu = {}; }, LV);
await p.evaluate(() => window.postMessage({ source: 'minotor-tvx-ext', type: 'hello' }, location.origin));
await pause(900);
const pm = await pageMsgs();
ok(pm.some(m => m.type === 'cblAck' && m.cle === 'live|2171512' && m.emp === 'relire-2') && pm.some(m => m.type === 'whois'), 'un historique lu par la version d’avant est redemandé à l’extension (accusé remplacé, puis un tirage)');
await ext('cbl', { cle: 'live|2171512', s: 200, liste: [{ ts: Date.parse('2026-11-06T22:00:00Z'), t: 'NewSession', v: 932.28, fp: 0 }], diag: { n: 1 }, emp: 'vieux' });
await pause(500);
ok((await p.evaluate(n => getUserData().accounts[n].tvx.cbl.v, LV)) === 2 && (await pageMsgs()).some(m => m.type === 'cblAck' && m.emp === 'vieux'), '… relu avec la lecture d’aujourd’hui (même empreinte), puis accusé');

// ── 12 ter. 0.7 : toutes les sources à la fois — les soldes jour par jour prennent le relais quand les mouvements du solde ne
// disent rien ; le panneau dit ce que chaque source a donné ; des trades passés arrivés par leurs exécutions marquent l'historique. ──
const sj = await p.evaluate(() => {
  const A = tvxSoldesJours([{ td: '2026-11-09', amt: 932.28, pnl: 0 }, { td: '2026-11-06', amt: 0, pnl: 1027 }]);
  const B = tvxSoldesJours([{ td: '2026-11-04', amt: 25000, pnl: 0 }, { td: '2026-11-05', amt: 25300, pnl: 310 }, { td: '2026-11-06', amt: 24800, pnl: 200 }]);
  return { a: A.jours, ad: A.depart, am: A.mode, b: B.jours, bm: B.mode };
});
ok(sj.a['2026-11-06'] && sj.a['2026-11-06'].v === 932.28 && sj.a['2026-11-06'].f === -94.72 && sj.ad === 0 && sj.am === 'debut', 'les soldes jour par jour : le vendredi vaut l’écart du solde (+932,28 $, frais −94,72 $), départ 0 $');
ok(sj.b['2026-11-05'] && sj.b['2026-11-05'].v === 300 && sj.b['2026-11-06'] && sj.b['2026-11-06'].v === 200, 'un retrait le même jour (le solde baisse de 500 $) laisse le P&L réalisé (+200 $)');
const LV2 = await p.evaluate(n => { const a = getUserData().accounts[n]; a.funded.days = []; delete a.tvx.cbl; return n; }, LV);
await ext('cbl', { cle: 'live|2171512', s: 200, liste: [{ ts: Date.parse('2026-11-08T23:00:00Z'), t: 'NewSession', v: 0, fp: 0 }], diag: { n: 1 },
  cbh: [{ td: '2026-11-06', amt: 0, pnl: 1027 }, { td: '2026-11-09', amt: 932.28, pnl: 0 }],
  src: { executions: { s: 200, n: 0 }, trades: { s: 404, n: 0 }, ordres: { s: 200, n: 3, de: '2026-11-06', a: '2026-11-06' }, soldes: { s: 200, n: 2, de: '2026-11-06', a: '2026-11-09' }, mouvements: { s: 200, n: 1, de: '2026-11-08', a: '2026-11-08' } }, emp: 'tpt3' });
await pause(600);
const lv2 = await p.evaluate(n => { const a = getUserData().accounts[n]; return { days: a.funded.days.map(d => [String(d.date).slice(0, 10), d.pl, d.tvs]), cbl: a.tvx.cbl }; }, LV2);
ok(lv2.days.length === 1 && lv2.days[0][0] === '2026-11-06' && lv2.days[0][1] === 932.28 && lv2.days[0][2].c === 1 && lv2.cbl.par === 'soldes' && lv2.cbl.depart === 0, 'sans journée dans les mouvements, les soldes jour par jour donnent la séance du vendredi (+932,28 $)');
plv = await panneauLV();
ok(/1 séance reprise de tes soldes Tradovate jour par jour/.test(plv.t) && !/Tradovate a donné/.test(plv.t) && lv2.cbl.src && lv2.cbl.src.ordres.n === 3, 'le panneau dit la séance reprise ; ce que chaque source a donné reste gardé (diagnostic)');
ok(/Gain \+\$932\.28 · le même dans Minotor/.test(plv.t), '… et le gain est le même des deux côtés');
// Les trades passés sont arrivés par leurs exécutions : l'historique est marqué importé, l'étape guidée s'efface.
await p.evaluate(n => { const a = getUserData().accounts[n]; delete a.tvx.histo; delete a.tvx.cbl; }, LV2);
await ext('cbl', { cle: 'live|2171512', s: 200, liste: [], diag: { n: 0 }, src: { executions: { s: 200, n: 94, de: '2026-11-06', a: '2026-11-06' }, trades: { s: 200, n: 47, de: '2026-11-06', a: '2026-11-06' } }, emp: 'tpt4' });
await pause(500);
const h4 = await p.evaluate(n => getUserData().accounts[n].tvx.histo, LV2);
plv = await panneauLV();
ok(!!h4 && /✓ historique importé/.test(plv.t), 'des trades passés arrivés par leurs exécutions : « ✓ historique importé » (' + JSON.stringify(plv.t.slice(0, 120)) + ')');

// ── 13. 0.8 : le relevé vu par « Aller » (le geste de l'utilisateur, 8 novembre 2026 : « aller dans Rapports, choisir la
// date ou une plage personnalisée et cliquer sur Aller ») — sans identifiants d'exécution : il ne remplit que les journées vides. ──
await p.evaluate(n => { const a = getUserData().accounts[n]; a.funded.days = []; delete a.tvx.histo; delete a.tvx.cbl;
  a.funded.tv = { frais: 1.3, fraisJour: {}, trades: [{ id: '9-10', sym: 'MNQZ6', qty: 1, sens: 'L', ent: 27000, sor: 27010, brut: 20, date: '2026-11-05', t0: '15:31:00', t1: '15:33:00', sec: 120, o: 'x' }] }; }, LV);
const VUE = ['symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId',
  '"MNQZ6","1","27000.00","27050.00","$100.00","11/05/2026 16:00:00","11/05/2026 16:02:00","v1","w1"',
  '"MNQZ6","1","27132.50","27145.50","$26.00","11/06/2026 15:32:33","11/06/2026 15:33:10","v2","w2"',
  '"MNQZ6","1","27132.50","27145.50","$26.00","11/06/2026 15:32:33","11/06/2026 15:33:10","v3","w3"',
  '"MNQZ6","1","27100.00","27082.50","$(35.00)","11/06/2026 15:34:28","11/06/2026 15:35:13","v4","w4"'].join('\n');
await p.evaluate(() => { window.__page.length = 0; });
await ext('histo', { env: 'live', compte: '2171512', csv: VUE, vue: 1, emp: 'vue1', cle: 'live|2171512' });
await pause(700);
const vu13 = await p.evaluate(n => { const a = getUserData().accounts[n]; return { tr: a.funded.tv.trades.map(t => [t.date, t.brut, t.o, t.id]), days: a.funded.days.map(d => [String(d.date).slice(0, 10), d.pl]), histo: a.tvx.histo }; }, LV);
const t06 = vu13.tr.filter(t => t[0] === '2026-11-06');
ok(t06.length === 3 && t06.filter(t => t[1] === 26).length === 2 && t06.some(t => t[1] === -35) && t06.every(t => t[2] === 'h'), 'la vue « Aller » range le vendredi : 3 trades, les deux identiques gardés, la perte lue « $(35.00) » (' + JSON.stringify(t06) + ')');
{const t05 = vu13.tr.filter(t => t[0] === '2026-11-05');
 ok(t05.length === 2 && t05.some(t => t[1] === 100 && t[2] === 'h') && t05.some(t => t[3] === '9-10'), '0.10.1 : une journée qui a déjà ses trades reçoit ceux du relevé qui lui manquent ; le trade du direct, hors de la fenêtre du relevé (avant son premier trade), reste : ' + JSON.stringify(t05));}
ok(vu13.days.some(d => d[0] === '2026-11-06') && !!vu13.histo, 'la séance du vendredi est créée, l’historique marqué importé');
ok((await pageMsgs()).some(m => m.type === 'histoAck' && m.emp === 'vue1'), 'le relevé est accusé');
await ext('histo', { env: 'live', compte: '2171512', csv: VUE, vue: 1, emp: 'vue2', cle: 'live|2171512' });
await pause(500);
ok((await p.evaluate(n => getUserData().accounts[n].funded.tv.trades.length, LV)) === 5, 'le même relevé rouvert ne double rien');

// ── 14. 0.9 : la reprise du solde (le gain manquant, tout de suite), les frais réels du relevé, et le relevé que l'extension
// ouvre seule (8 novembre 2026 : « que ça l'importe automatiquement » ; « le total n'est pas bon… il faut récupérer le montant ici »). ──
const prep14 = () => p.evaluate(n => { const a = getUserData().accounts[n]; a.funded.days = []; a.funded.retraits = []; a.funded.tv = { frais: 1.3, trades: [], fraisJour: {} };
  a.tvx = { env: 'live', id: 2171512, nom: '2171512', cb: { td: '2026-11-09', amt: 932.28, pnl: 0, ts: Date.now() } }; window.__page.length = 0; }, LV);
await prep14();
// Le jour attendu : le dernier jour de semaine passé (le compte n'a aucune séance).
const J14 = await p.evaluate(() => { const j = new Date(todayISO() + 'T12:00:00Z'); do { j.setUTCDate(j.getUTCDate() - 1); } while (j.getUTCDay() === 0 || j.getUTCDay() === 6); return j.toISOString().slice(0, 10); });
const soldes14 = (pnl, amt) => ext('soldes', { soldes: { 'live|2171512': [{ cid: 2171512, td: '2026-11-09', pnl, amt, ts: Date.now() }] } });
await soldes14(50, 932.28);
await pause(500);
ok((await p.evaluate(n => getUserData().accounts[n].funded.days.length, LV)) === 0, 'une séance en cours (du P&L réalisé aujourd’hui) : la reprise attend qu’elle soit close');
await soldes14(0, 932.28);
await pause(600);
const r14 = await p.evaluate(n => { const a = getUserData().accounts[n]; return { days: a.funded.days.map(d => [String(d.date).slice(0, 10), d.pl, d.tvs]), rep: a.tvx.rep }; }, LV);
ok(r14.days.length === 1 && r14.days[0][0] === J14 && r14.days[0][1] === 932.28 && r14.days[0][2] && r14.days[0][2].r === 1 && r14.rep && r14.rep.d === J14, 'la reprise du solde : +932,28 $ au dernier jour de semaine passé (' + JSON.stringify(r14.days) + ')');
const toast14 = await p.evaluate(() => { const l = [...document.querySelectorAll('#tvx-banc .tvx-toast')]; return l.length ? l[l.length - 1].textContent : ''; });
ok(/Reprise du solde Tradovate : \+\$932\.28/.test(toast14), 'une bulle l’annonce : ' + JSON.stringify(toast14.slice(0, 70)));
await soldes14(0, 1200);
await pause(400);
ok((await p.evaluate(n => getUserData().accounts[n].funded.days.length, LV)) === 1, 'une seule reprise par compte');
let plv14 = await panneauLV();
ok(/Reprise du solde Tradovate : \+\$932\.28 au /.test(plv14.t), 'le panneau dit la reprise');
// Minotor dit à l'extension quel relevé ouvrir (un compte sans historique), et le panneau dit où elle en est.
await p.evaluate(() => { window.__page.length = 0; window.postMessage({ source: 'minotor-tvx-ext', type: 'hello' }, location.origin); });
await pause(400);
const rd14 = (await pageMsgs()).filter(m => m.type === 'ready').pop();
ok(rd14 && Array.isArray(rd14.releves) && rd14.releves.includes('live|2171512'), '« ready » donne à l’extension les comptes dont elle ouvre le relevé : ' + JSON.stringify(rd14 && rd14.releves));
await ext('auto', { auto: { 'live|2171512': { at: Date.now(), etat: 'bouton', n: 1 } } });
await pause(300);
plv14 = await panneauLV();
ok(/ne trouve pas le bouton Rapports/.test(plv14.t), 'le panneau dit où en est le relevé ouvert seul (le bouton introuvable)');
// Le relevé arrive (vue « Aller », avec son bloc ALL TRADES) : la reprise devient les vrais trades, avec les frais réels.
const md = iso => iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4);
const VUE14 = ['symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId',
  '"MNQZ6","1","27132.50","27145.50","$26.00","' + md(J14) + ' 15:32:33","' + md(J14) + ' 15:33:10","v1","w1"',
  '"MNQZ6","1","27132.50","27145.50","$26.00","' + md(J14) + ' 15:32:33","' + md(J14) + ' 15:33:10","v2","w2"',
  '"MNQZ6","1","27100.00","27082.50","$(35.00)","' + md(J14) + ' 15:34:28","' + md(J14) + ' 15:35:13","v3","w3"'].join('\n');
await ext('histo', { env: 'live', compte: '2171512', csv: VUE14, vue: 1, res: { frais: 4.5, contrats: 6, brut: 17, net: 12.5 }, emp: 'r14', cle: 'live|2171512' });
await pause(700);
const f14 = await p.evaluate(a => { const x = getUserData().accounts[a.n]; const d = x.funded.days.find(d => String(d.date).slice(0, 10) === a.j); return { pl: d && d.pl, tvs: d && d.tvs, fj: x.funded.tv.fraisJour[a.j], hfr: x.tvx.hfr, histo: x.tvx.histo, n: x.funded.days.length }; }, { n: LV, j: J14 });
ok(f14.n === 1 && f14.pl === 12.5 && !f14.tvs && f14.fj === 4.5 && f14.hfr === 1 && !!f14.histo, 'le relevé remplace la reprise par ses trades, avec les frais réels de Tradovate : 17 − 4,50 = +12,50 $ (' + JSON.stringify(f14) + ')');
await p.evaluate(() => { window.__page.length = 0; window.postMessage({ source: 'minotor-tvx-ext', type: 'hello' }, location.origin); });
await pause(400);
const rd14b = (await pageMsgs()).filter(m => m.type === 'ready').pop();
ok(rd14b && !rd14b.releves.includes('live|2171512'), 'l’historique et ses frais réels sont là : l’extension n’ouvre plus ce relevé');
// Des trades de la vue « Aller » d'avant la 0.9 (sans frais réels) : rouvert pour ses frais, qui s'appliquent aux trades déjà là.
await p.evaluate(n => { const x = getUserData().accounts[n]; delete x.tvx.hfr; x.funded.tv.fraisJour = {}; }, LV);
await p.evaluate(() => { window.__page.length = 0; window.postMessage({ source: 'minotor-tvx-ext', type: 'hello' }, location.origin); });
await pause(400);
ok(((await pageMsgs()).filter(m => m.type === 'ready').pop() || { releves: [] }).releves.includes('live|2171512'), 'des trades lus sur la vue « Aller » sans leurs frais réels : l’extension rouvrira ce relevé');
await ext('histo', { env: 'live', compte: '2171512', csv: VUE14, vue: 1, res: { frais: 4.5, contrats: 6, brut: 17, net: 12.5 }, emp: 'r14b', cle: 'live|2171512' });
await pause(600);
const f14b = await p.evaluate(a => { const x = getUserData().accounts[a.n]; return { pl: x.funded.days.find(d => String(d.date).slice(0, 10) === a.j).pl, n: x.funded.tv.trades.length, hfr: x.tvx.hfr }; }, { n: LV, j: J14 });
ok(f14b.pl === 12.5 && f14b.n === 3 && f14b.hfr === 1, '… et ses frais réels s’appliquent aux trades déjà là, sans les doubler (' + JSON.stringify(f14b) + ')');
// Une reprise datée d'un jour sans trade dans le relevé s'en va quand le relevé arrive.
await prep14();
await soldes14(0, 932.28);
await pause(600);
const J14m = await p.evaluate(j => { const d = new Date(j + 'T12:00:00Z'); do { d.setUTCDate(d.getUTCDate() - 1); } while (d.getUTCDay() === 0 || d.getUTCDay() === 6); return d.toISOString().slice(0, 10); }, J14);
await ext('histo', { env: 'live', compte: '2171512', csv: VUE14.split(md(J14)).join(md(J14m)), vue: 1, res: { frais: 4.5, contrats: 6 }, emp: 'r14c', cle: 'live|2171512' });
await pause(700);
const g14 = await p.evaluate(n => getUserData().accounts[n].funded.days.map(d => [String(d.date).slice(0, 10), d.pl, d.tvs || null]), LV);
ok(g14.length === 1 && g14[0][0] === J14m && g14[0][1] === 12.5, 'une reprise restée sans trade s’en va quand le relevé arrive (' + JSON.stringify(g14) + ')');
// Un financé dont le solde est sous Minotor : jamais écrit en perte (peut-être un payout pas encore enregistré).
const neg14 = await p.evaluate(n => { const a = getUserData().accounts[n]; delete a.tvx.histo; delete a.tvx.rep; delete a.tvx.cbl;
  const E = cptEtat(n, getUserData(), 'funded'); a.tvx.cb = { td: '2026-11-09', amt: E.solde - 500, pnl: 0, ts: Date.now() }; return { n: a.funded.days.length }; }, FN);
await tvxRep(FN);
const neg14b = await p.evaluate(n => { const a = getUserData().accounts[n]; return { n: a.funded.days.length, rep: a.tvx.rep }; }, FN);
ok(neg14b.n === neg14.n && neg14b.rep && neg14b.rep.non === 1, 'un financé dont le solde est sous Minotor : pas de perte écrite, le panneau le dira');

// ── 15. 0.10.1 (9 novembre 2026, « c'est faux ce qu'il dit » : 56 trades et +$872 dans Minotor, 62 et $661.58 chez Tradovate ;
// « il n'a importé que la session d'aujourd'hui alors qu'il y avait une session vendredi ») ──
{
  const auj = await p.evaluate(() => todayISO()), md2 = iso => iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4);
  // a. Deux morceaux identiques d'un même ordre (mêmes secondes, mêmes prix, même quantité) : deux trades.
  await p.evaluate(a => { const x = getUserData().accounts[a.n]; x.createdAt = '2026-10-01'; x.funded.days = []; x.funded.tv = { frais: 1.3, trades: [], fraisJour: {} };
    x.tvx = { env: 'live', id: 2171512, nom: '2171512', histo: a.auj, lv: 2 }; window.__page.length = 0; }, { n: LV, auj });
  const tb = Date.parse(auj + 'T00:00:07Z'), ts = Date.parse(auj + 'T00:00:31Z');
  const row = id => ({ id, sym: 'MNQZ6', q: 1, pa: 26962.75, pv: 26979.75, vpp: 2, tb, ts, td: auj });
  await ext('lot', { lot: { id: 'live|2171512', env: 'live', cid: 2171512, cnom: '2171512', at: 1, rows: [row('7001-7003'), row('7002-7003')], rp: [] } });
  await pause(700);
  const a15 = await p.evaluate(n => getUserData().accounts[n].funded.tv.trades.map(t => t.id), LV);
  ok(a15.length === 2 && a15.includes('7001-7003') && a15.includes('7002-7003'), 'deux morceaux identiques d’un même ordre restent deux trades (' + JSON.stringify(a15) + ')');
  // b. La migration : un historique « importé » par un relevé qui ne remontait pas avant aujourd'hui redevient à importer ;
  //    une reprise de vendredi retirée à tort peut revenir ; l'extension (0.10.1) se voit redemander les trades déjà livrés.
  await p.evaluate(n => { const x = getUserData().accounts[n]; x.tvx = Object.assign({}, x.tvx, { rep: { at: 1, v: 932.28, d: '2026-11-06' } }); delete x.tvx.lv; delete x.tvx.hde; window.__page.length = 0; }, LV);
  await ext('hello', { ver: '0.10.1' });
  await pause(500);
  const b15 = await p.evaluate(n => { const x = getUserData().accounts[n].tvx; return { histo: x.histo || null, hRevu: x.hRevu, rep: x.rep || null, lv: x.lv }; }, LV);
  const m15 = await pageMsgs(), rd15 = m15.filter(m => m.type === 'ready').pop(), rl15 = m15.filter(m => m.type === 'relire' && m.cle === 'live|2171512');
  ok(!b15.histo && b15.hRevu === auj && !b15.rep, 'un historique marqué importé par un relevé d’aujourd’hui seulement redevient à importer, la reprise de vendredi peut revenir (' + JSON.stringify(b15) + ')');
  ok(rd15 && rd15.releves.includes('live|2171512'), '… l’extension rouvrira son relevé (« Cette année »)');
  ok(rl15.length === 1 && rl15[0].cle === 'live|2171512' && /^\d{4}-\d{2}-\d{2}$/.test(rl15[0].depuis) && b15.lv === 2, '… et elle se voit redemander une fois les trades déjà livrés (relire ' + JSON.stringify(rl15[0] || null) + ')');
  await p.evaluate(() => { window.__page.length = 0; }); await ext('hello', { ver: '0.10.1' }); await pause(400);
  ok(!(await pageMsgs()).some(m => m.type === 'relire'), '… une seule fois');
  await p.evaluate(() => { window.__page.length = 0; }); await ext('hello', { ver: '0.10.0' }); await pause(300);
  // c. Le relevé « Aujourd'hui » : il fait foi pour aujourd'hui (le morceau manquant et la perte arrivent, les frais réels
  //    s'appliquent), mais ne marque pas l'historique importé et laisse la reprise de vendredi.
  await p.evaluate(a => { const x = getUserData().accounts[a.n]; x.tvx.histo = undefined; delete x.tvx.histo;
    x.funded.tv.trades = x.funded.tv.trades.filter(t => t.id === '7001-7003');
    const dd = emptyDay(); dd.date = '2026-11-06'; dd.pl = 932.28; dd.status = 'validated'; dd.validated = true; dd.tvs = { r: 1 }; x.funded.days.unshift(dd); }, { n: LV });
  const t1 = await p.evaluate(n => getUserData().accounts[n].funded.tv.trades[0], LV);
  const R15 = ['symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId',
    '"MNQZ6","1","26962.75","26979.75","$34.00","' + md2(auj) + ' ' + t1.t0 + '","' + md2(auj) + ' ' + t1.t1 + '","v1","w1"',
    '"MNQZ6","1","26962.75","26979.75","$34.00","' + md2(auj) + ' ' + t1.t0 + '","' + md2(auj) + ' ' + t1.t1 + '","v2","w2"',
    '"MNQZ6","2","26990.00","26967.00","$(92.00)","' + md2(auj) + ' 23:50:00","' + md2(auj) + ' 23:55:00","v3","w3"'].join('\n');
  await ext('histo', { env: 'live', compte: '2171512', csv: R15, vue: 1, res: { frais: 2.56, contrats: 4, brut: -24, net: -26.56 }, emp: 'r15', cle: 'live|2171512' });
  await pause(800);
  const c15 = await p.evaluate(a => { const x = getUserData().accounts[a.n], T = x.funded.tv.trades.filter(t => t.date === a.auj);
    return { n: T.length, brut: Math.round(T.reduce((s, t) => s + t.brut, 0) * 100) / 100, ids: T.map(t => t.id), fj: x.funded.tv.fraisJour[a.auj], histo: x.tvx.histo || null,
      ven: x.funded.days.filter(d => String(d.date).slice(0, 10) === '2026-11-06').map(d => [d.pl, !!(d.tvs && d.tvs.r)]),
      pl: (x.funded.days.find(d => String(d.date).slice(0, 10) === a.auj) || {}).pl }; }, { n: LV, auj });
  ok(c15.n === 3 && c15.brut === -24 && c15.ids.includes('7001-7003'), 'le relevé du jour fait foi : le morceau manquant et la perte arrivent, le trade du direct reste (3 trades, brut −24 $ : ' + JSON.stringify(c15.ids) + ')');
  ok(c15.fj === 2.56 && c15.pl === -26.56, '… avec les frais réels de Tradovate : la séance à −26,56 $, comme le « Total P/L » (' + c15.pl + ')');
  ok(!c15.histo && c15.ven.length === 1 && c15.ven[0][0] === 932.28 && c15.ven[0][1], '… sans marquer l’historique importé, et la reprise de vendredi reste (' + JSON.stringify(c15) + ')');
  await ext('histo', { env: 'live', compte: '2171512', csv: R15, vue: 1, res: { frais: 2.56, contrats: 4, brut: -24, net: -26.56 }, emp: 'r15b', cle: 'live|2171512' });
  await pause(600);
  ok((await p.evaluate(a => getUserData().accounts[a.n].funded.tv.trades.filter(t => t.date === a.auj).length, { n: LV, auj })) === 3, '… rouvert, il ne double rien');
  // d. Le relevé « Cette année » : vendredi arrive avec ses trades, la reprise s'en va, l'historique est importé.
  const R15y = [R15, '"MNQZ6","1","27132.50","27145.50","$26.00","11/06/2026 15:32:33","11/06/2026 15:33:10","v9","w9"'].join('\n');
  await ext('histo', { env: 'live', compte: '2171512', csv: R15y, vue: 1, res: { frais: 3.2, contrats: 5, brut: 2, net: -1.2 }, emp: 'r15c', cle: 'live|2171512' });
  await pause(800);
  const d15 = await p.evaluate(n => { const x = getUserData().accounts[n]; return { histo: x.tvx.histo || null, hde: x.tvx.hde, ven: x.funded.days.filter(d => String(d.date).slice(0, 10) === '2026-11-06').map(d => [d.pl, !!d.tvs]),
    tv: x.funded.tv.trades.filter(t => t.date === '2026-11-06').length }; }, LV);
  ok(d15.histo && d15.hde === '2026-11-06' && d15.tv === 1 && d15.ven.length === 1 && !d15.ven[0][1], '« Cette année » : vendredi arrive avec ses trades à la place de la reprise, l’historique est importé (' + JSON.stringify(d15) + ')');
}

// ── 16. 0.10.2 (« toujours la même chose, le chiffre ne colle pas… ça importe que la session d'aujourd'hui ») : les relevés que
// l'extension garde sont relus une fois par la lecture d'aujourd'hui ; le tarif réel de Tradovate (frais / contrats) est appris d'un
// relevé et donne les frais des séances en direct ; un relevé de plusieurs journées ne remplace pas les frais exacts d'une journée.
{
  await p.evaluate(n => { const x = getUserData().accounts[n]; delete x.tvx.hv; window.__page.length = 0; }, LV);
  await ext('hello', { ver: '0.10.2' }); await pause(800);
  const m16 = await pageMsgs();
  ok(m16.some(m => m.type === 'histoAck' && m.cle === 'live|2171512' && m.emp === 'relire-4') && m16.some(m => m.type === 'whois'), 'les relevés gardés par l’extension sont redemandés une fois (relire-4), puis tirés');
  ok((await p.evaluate(n => getUserData().accounts[n].tvx.hv, LV)) === 4, '… une fois par compte (hv = 4)');
  const f16 = await p.evaluate(n => { const x = getUserData().accounts[n]; return { fpc: x.tvx.fpc, hder: x.tvx.hder }; }, LV);
  ok(f16.fpc === 0.64, 'le tarif réel appris du relevé : 2,56 $ / 4 contrats = 0,64 $ par contrat (' + f16.fpc + ')');
  // une séance en direct d'un jour sans relevé : ses frais au tarif réel
  const J3 = '2026-11-03', T3 = h => Date.parse(J3 + 'T' + h + 'Z');
  await ext('lot', { lot: { id: 'live|2171512', env: 'live', cid: 2171512, cnom: '2171512', at: 1, rows: [{ id: '8101-8102', sym: 'MNQZ6', q: 2, pa: 27000, pv: 27010, vpp: 2, tb: T3('14:00:00'), ts: T3('14:02:00'), td: J3 }], rp: [] } });
  await pause(700);
  const g16 = await p.evaluate(a => { const x = getUserData().accounts[a.n].funded; return { fj: x.tv.fraisJour[a.j], src: (x.tv.fraisS || {})[a.j], pl: (x.days.find(d => String(d.date).slice(0, 10) === a.j) || {}).pl }; }, { n: LV, j: J3 });
  ok(g16.fj === 1.28 && g16.src === 'f' && g16.pl === 38.72, 'une séance en direct sans relevé : ses frais au tarif réel (2 contrats × 0,64 = 1,28 $), la séance à +38,72 $ (' + JSON.stringify(g16) + ')');
  // les frais exacts d'un relevé d'une journée restent quand un relevé de plusieurs journées arrive
  const auj = await p.evaluate(() => todayISO());
  const avant = await p.evaluate(a => getUserData().accounts[a.n].funded.tv.fraisJour[a.auj], { n: LV, auj });
  const md3 = iso => iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4);
  const lignes = await p.evaluate(a => getUserData().accounts[a.n].funded.tv.trades.filter(t => t.date === a.auj || t.date === '2026-11-03').map(t => ({ d: t.date, q: t.qty, e: t.ent, s: t.sor, t0: t.t0, t1: t.t1, sens: t.sens, b: t.brut })), { n: LV, auj });
  const CSV16 = ['symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId'].concat(lignes.map((t, i) => {
    const L = t.sens === 'L', bp = L ? t.e : t.s, sp = L ? t.s : t.e, bt = L ? t.t0 : t.t1, st = L ? t.t1 : t.t0;
    return '"MNQZ6","' + t.q + '","' + bp + '","' + sp + '","' + (t.b < 0 ? '$(' + Math.abs(t.b).toFixed(2) + ')' : '$' + t.b.toFixed(2)) + '","' + md3(t.d) + ' ' + bt + '","' + md3(t.d) + ' ' + st + '","v' + i + '","w' + i + '"'; })).join('\n');
  await ext('histo', { env: 'live', compte: '2171512', csv: CSV16, vue: 1, res: { frais: 10, contrats: 7 }, emp: 'r16', cle: 'live|2171512' });
  await pause(800);
  const h16 = await p.evaluate(a => { const x = getUserData().accounts[a.n].funded.tv; return { auj: x.fraisJour[a.auj], j3: x.fraisJour['2026-11-03'], s: x.fraisS }; }, { n: LV, auj });
  ok(h16.auj === avant && h16.s[auj] === 'r1', 'un relevé de plusieurs journées ne remplace pas les frais exacts d’un relevé d’une journée (' + h16.auj + ')');
  ok(h16.s['2026-11-03'] === 'r' && h16.j3 !== 1.28, '… mais remplace le tarif estimé d’une séance en direct (' + h16.j3 + ', ' + h16.s['2026-11-03'] + ')');
  const pan16 = await panneauLV();
  ok(/Dernier relevé lu à \d\d:\d\d : du 3 novembre 2026 au \d+ novembre 2026 · \d+ trades sur 2 journées · frais réels 1,4286 \$ par contrat/.test(pan16.t), 'Mon profil dit le dernier relevé lu : « ' + (pan16.t.match(/Dernier relevé lu[^.]*/) || [''])[0] + ' »');
}

// ── 17. 0.10.3 (« le montant n'est toujours pas bon » : +$642 dans Minotor, $661.58 chez Tradovate, les 62 trades là) : les frais
// réels du jour d'après le P&L que Tradovate donne pour la journée (net de ses frais), sans relevé ──
{
  const auj = await p.evaluate(() => todayISO()), TJ = h => Date.parse(auj + 'T' + h + 'Z');
  await p.evaluate(a => { const x = getUserData().accounts[a.n]; x.funded.tv.trades = x.funded.tv.trades.filter(t => t.date !== a.auj); delete x.funded.tv.fraisJour[a.auj];
    if (x.funded.tv.fraisS) delete x.funded.tv.fraisS[a.auj]; delete x.tvx.fpc; window.__page.length = 0; }, { n: LV, auj });
  await ext('lot', { lot: { id: 'live|2171512', env: 'live', cid: 2171512, cnom: '2171512', at: 1, rows: [
    { id: '9201-9202', sym: 'MNQZ6', q: 1, pa: 27000, pv: 27010, vpp: 2, tb: TJ('09:00:00'), ts: TJ('09:01:00'), td: auj },
    { id: '9203-9204', sym: 'MNQZ6', q: 1, pa: 27020, pv: 27035, vpp: 2, tb: TJ('09:05:00'), ts: TJ('09:06:00'), td: auj }], rp: [] } });
  await pause(700);
  // le barème du comparateur pour ces deux trades (ce que Minotor comptait jusqu'ici)
  const bar = await p.evaluate(a => { const x = getUserData().accounts[a.n], pd = x.funded, pd2 = Object.assign({}, pd, { tv: Object.assign({}, pd.tv, { fraisJour: {} }) }), f = tvTauxFn(pd2, x);
    return Math.round(pd.tv.trades.filter(t => t.date === a.auj).reduce((s, t) => s + tvFrais(t, f), 0) * 100) / 100; }, { n: LV, auj });
  const vrais = Math.round(bar * 0.8 * 100) / 100, net = Math.round((50 - vrais) * 100) / 100;
  const sol = pnl => ext('soldes', { soldes: { 'live|2171512': [{ cid: 2171512, td: auj, pnl, amt: 2161.58, ts: Date.now() }] } });
  await sol(50);                                   // un P&L brut (égal à la somme des trades) : rien n'est déduit
  await pause(500);
  ok((await p.evaluate(a => (getUserData().accounts[a.n].funded.tv.fraisS || {})[a.auj] || null, { n: LV, auj })) === null, 'un P&L de Tradovate égal à la somme brute des trades : rien n’est déduit, le barème reste');
  await sol(-200);                                 // un écart absurde (des trades qui manquent) : rien
  await pause(500);
  ok((await p.evaluate(a => (getUserData().accounts[a.n].funded.tv.fraisS || {})[a.auj] || null, { n: LV, auj })) === null, 'un écart sans rapport avec des frais (des trades qui manquent) : rien n’est déduit');
  await sol(net);                                  // le P&L de Tradovate, net de ses frais
  await pause(700);
  const r17 = await p.evaluate(a => { const x = getUserData().accounts[a.n]; return { fj: x.funded.tv.fraisJour[a.auj], src: x.funded.tv.fraisS[a.auj], fpc: x.tvx.fpc,
    pl: (x.funded.days.find(d => String(d.date).slice(0, 10) === a.auj) || {}).pl }; }, { n: LV, auj });
  ok(r17.fj === vrais && r17.src === 's' && r17.pl === net, 'le P&L de Tradovate, net de ses frais : les frais réels du jour (' + vrais + ' $ au lieu de ' + bar + ' $ au barème), la séance à ' + net + ' $, comme Tradovate (' + JSON.stringify(r17) + ')');
  ok(r17.fpc === Math.round(vrais / 2 * 10000) / 10000, '… et le tarif réel par contrat appris (' + r17.fpc + ' $)');
  const pan17 = await panneauLV();
  ok(/Frais réels du jour : \$[\d.,]+, d’après ton P&L Tradovate/.test(pan17.t), 'Mon profil le dit : « ' + (pan17.t.match(/Frais réels du jour[^.]*\.\d\d[^.]*/) || [''])[0] + ' »');
  // un trade de plus arrive avec son nouveau P&L : les frais suivent
  await ext('lot', { lot: { id: 'live|2171512', env: 'live', cid: 2171512, cnom: '2171512', at: 1, rows: [
    { id: '9205-9206', sym: 'MNQZ6', q: 2, pa: 27040, pv: 27030, vpp: 2, tb: TJ('09:10:00'), ts: TJ('09:11:00'), td: auj }], rp: [] } });
  await pause(500);
  const vrais2 = Math.round(vrais * 2 * 100) / 100, net2 = Math.round((50 - 40 - vrais2) * 100) / 100;
  await sol(net2); await pause(700);
  const r17b = await p.evaluate(a => { const x = getUserData().accounts[a.n]; return { fj: x.funded.tv.fraisJour[a.auj], pl: (x.funded.days.find(d => String(d.date).slice(0, 10) === a.auj) || {}).pl }; }, { n: LV, auj });
  ok(r17b.fj === vrais2 && r17b.pl === net2, 'un trade de plus et son nouveau P&L : les frais suivent, la séance reste celle de Tradovate (' + JSON.stringify(r17b) + ')');
  const toasts = await p.evaluate(() => [...document.querySelectorAll('#tvx-banc .tvx-toast')].map(e => e.textContent).join(' | '));
  ok(!/Écart de/.test(toasts), 'aucune bulle « Écart » pour des frais (le P&L de Tradovate est net)');
}

// ── 18. 0.10.6 (« pourquoi cette différence ? » : −$852 dans Minotor, Total P/L $(859.12) chez Tradovate ; vendredi +$926 contre
// $932.28 : « il doit prendre le Total P/L dans All trades ») : le relevé de l'année ne donne qu'un total de frais — les journées aux
// frais exacts gardent les leurs, le reste du total va aux autres ; une journée relevée seule prend ses frais exacts ──
{
  const auj = await p.evaluate(() => todayISO());
  const md3 = iso => iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4);
  const L18 = await p.evaluate(a => getUserData().accounts[a].funded.tv.trades.filter(t => t.o === 'x' || t.o === 'h').map(t => ({ d: t.date, q: t.qty, e: t.ent, s: t.sor, t0: t.t0, t1: t.t1, sens: t.sens, b: t.brut })), LV);
  const csvDe = L => ['symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId'].concat(L.map((t, i) => {
    const Lg = t.sens === 'L', bp = Lg ? t.e : t.s, sp = Lg ? t.s : t.e, bt = Lg ? t.t0 : t.t1, st = Lg ? t.t1 : t.t0;
    return '"MNQZ6","' + t.q + '","' + bp + '","' + sp + '","' + (t.b < 0 ? '$(' + Math.abs(t.b).toFixed(2) + ')' : '$' + t.b.toFixed(2)) + '","' + md3(t.d) + ' ' + bt + '","' + md3(t.d) + ' ' + st + '","v' + i + '","w' + i + '"'; })).join('\n');
  const jours = [...new Set(L18.map(t => t.d))].sort(), Q = L18.reduce((s, t) => s + t.q, 0);
  const etat = () => p.evaluate(a => { const tv = getUserData().accounts[a.n].funded.tv, F = {}, S = {}; a.j.forEach(j => { F[j] = tv.fraisJour[j]; S[j] = (tv.fraisS || {})[j]; }); return { F, S }; }, { n: LV, j: jours });
  const e0 = await etat(), E = e0.F[auj];
  ok(jours.length >= 3 && e0.S[auj] === 's' && E > 0, 'le compte a ' + jours.length + ' journées de Tradovate, aujourd’hui aux frais exacts (' + E + ' $, d’après le P&L de Tradovate)');
  const F18 = Math.round((E + 6) * 100) / 100;
  await ext('histo', { env: 'live', compte: '2171512', csv: csvDe(L18), vue: 1, res: { frais: F18, contrats: Q }, emp: 'r18', cle: 'live|2171512' });
  await pause(900);
  const e1 = await etat(), autres = jours.filter(j => j !== auj), som = js => Math.round(js.reduce((s, j) => s + (e1.F[j] || 0), 0) * 100) / 100;
  ok(e1.F[auj] === E && e1.S[auj] === 's', 'le relevé de l’année : aujourd’hui garde ses frais exacts (' + e1.F[auj] + ')');
  ok(som(autres) === 6 && autres.every(j => e1.S[j] === 'r'), '… le reste du total (6 $) va aux autres journées, au prorata de leurs contrats (' + JSON.stringify(autres.map(j => [j, e1.F[j], e1.S[j]])) + ')');
  ok(som(jours) === F18, '… le total des frais est celui du relevé, au centime (' + som(jours) + ' = ' + F18 + ')');
  // une journée relevée seule (« Date personnalisée ») : ses frais exacts, et le reste se répartit de nouveau
  const D = autres.find(j => j !== '2026-11-03') || autres[0];
  await ext('histo', { env: 'live', compte: '2171512', csv: csvDe(L18.filter(t => t.d === D)), vue: 1, res: { frais: 1.11, contrats: L18.filter(t => t.d === D).reduce((s, t) => s + t.q, 0) }, emp: 'r18-' + D, cle: 'live|2171512' });
  await pause(900);
  const e2 = await etat(), reste = autres.filter(j => j !== D), som2 = js => Math.round(js.reduce((s, j) => s + (e2.F[j] || 0), 0) * 100) / 100;
  ok(e2.F[D] === 1.11 && e2.S[D] === 'r1', 'une journée relevée seule prend ses frais exacts, son Total P/L (' + D + ' : ' + e2.F[D] + ' $, ' + e2.S[D] + ')');
  ok(som2(reste) === Math.round((6 - 1.11) * 100) / 100 && som2(jours) === F18 && e2.F[auj] === E, '… le reste se répartit de nouveau : le total est toujours celui du relevé (' + som2(jours) + ')');
  const pl18 = await p.evaluate(a => { const x = getUserData().accounts[a.n].funded; const dd = x.days.find(d => String(d.date).slice(0, 10) === a.j); return dd ? dd.pl : null; }, { n: LV, j: D });
  const brutD = Math.round(L18.filter(t => t.d === D).reduce((s, t) => s + t.b, 0) * 100) / 100;
  ok(pl18 === Math.round((brutD - 1.11) * 100) / 100, '… et sa séance est celle de Tradovate : brut ' + brutD + ' − 1,11 = ' + pl18);
  const pan18 = await panneauLV();
  ok(/Frais de Tradovate : total du relevé \$[\d.,]+ · 2 journées au centime, \d+ qui se partagen?t? le reste/.test(pan18.t), 'Mon profil le dit : « ' + (pan18.t.match(/Frais de Tradovate[^)]*\)/) || [''])[0] + ' »');
}

// ── 19. 0.10.7 (« j'ai repris un trade, ça s'est mis à jour en temps réel mais de manière fausse » : +$668 dans Minotor, $663.00
// chez Tradovate) : le relevé « Aujourd'hui », lu à l'ouverture des Rapports, figeait les frais du jour ; un trade de plus, et le P&L
// de Tradovate du jour reprend la main ──
{
  const auj = await p.evaluate(() => todayISO()), TJ = h => Date.parse(auj + 'T' + h + 'Z');
  const md3 = iso => iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4);
  const LT = await p.evaluate(a => getUserData().accounts[a.n].funded.tv.trades.filter(t => t.date === a.auj && (t.o === 'x' || t.o === 'h')).map(t => ({ d: t.date, q: t.qty, e: t.ent, s: t.sor, t0: t.t0, t1: t.t1, sens: t.sens, b: t.brut })), { n: LV, auj });
  const csv = ['symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId'].concat(LT.map((t, i) => {
    const Lg = t.sens === 'L', bp = Lg ? t.e : t.s, sp = Lg ? t.s : t.e, bt = Lg ? t.t0 : t.t1, st = Lg ? t.t1 : t.t0;
    return '"MNQZ6","' + t.q + '","' + bp + '","' + sp + '","' + (t.b < 0 ? '$(' + Math.abs(t.b).toFixed(2) + ')' : '$' + t.b.toFixed(2)) + '","' + md3(t.d) + ' ' + bt + '","' + md3(t.d) + ' ' + st + '","v' + i + '","w' + i + '"'; })).join('\n');
  const Q = LT.reduce((s, t) => s + t.q, 0), B = Math.round(LT.reduce((s, t) => s + t.b, 0) * 100) / 100, F1 = Math.round(0.64 * Q * 100) / 100;
  await ext('histo', { env: 'live', compte: '2171512', csv, vue: 1, res: { frais: F1, contrats: Q }, emp: 'r19', cle: 'live|2171512' });
  await pause(800);
  const lire = () => p.evaluate(a => { const x = getUserData().accounts[a.n].funded; return { f: x.tv.fraisJour[a.auj], s: x.tv.fraisS[a.auj], pl: (x.days.find(d => String(d.date).slice(0, 10) === a.auj) || {}).pl }; }, { n: LV, auj });
  const a19 = await lire();
  ok(a19.s === 'r1' && a19.f === F1 && a19.pl === Math.round((B - F1) * 100) / 100, 'le relevé « Aujourd’hui » : les frais exacts du jour (' + JSON.stringify(a19) + ')');
  // le trader reprend un trade : il arrive en direct, puis le P&L de Tradovate du jour (net de ses 1,28 $ de frais)
  await ext('lot', { lot: { id: 'live|2171512', env: 'live', cid: 2171512, cnom: '2171512', at: 1, rows: [{ id: '9301-9302', sym: 'MNQZ6', q: 2, pa: 27100, pv: 27110, vpp: 2, tb: TJ('10:20:00'), ts: TJ('10:21:00'), td: auj }], rp: [] } });
  await pause(600);
  const R = Math.round((B + 40 - F1 - 1.28) * 100) / 100;
  await ext('soldes', { soldes: { 'live|2171512': [{ cid: 2171512, td: auj, pnl: R, amt: 2161.58, ts: Date.now() }] } });
  await pause(800);
  const b19 = await lire();
  ok(b19.s === 's' && b19.f === Math.round((F1 + 1.28) * 100) / 100 && b19.pl === R, 'un trade de plus après le relevé du jour : le P&L de Tradovate reprend la main, la séance est la sienne au centime (' + R + ' : ' + JSON.stringify(b19) + ')');
  // un trade de plus sans P&L de Tradovate (l'onglet se tait) : ses frais au tarif réel, ajoutés aux frais exacts
  const fpc = await p.evaluate(n => getUserData().accounts[n].tvx.fpc, LV);
  await p.evaluate(a => { const tv = getUserData().accounts[a.n].funded.tv; tv.fraisS[a.auj] = 'r1'; }, { n: LV, auj });      // comme un relevé du jour
  await p.evaluate(() => { TVX.soldes = {}; });
  await ext('lot', { lot: { id: 'live|2171512', env: 'live', cid: 2171512, cnom: '2171512', at: 1, rows: [{ id: '9303-9304', sym: 'MNQZ6', q: 1, pa: 27100, pv: 27110, vpp: 2, tb: TJ('10:30:00'), ts: TJ('10:31:00'), td: auj }], rp: [] } });
  await pause(800);
  const c19 = await lire();
  ok(c19.s === 'f' && c19.f === Math.round((F1 + 1.28 + fpc) * 100) / 100, '… sans P&L de Tradovate : le trade de plus compte ses frais au tarif réel (' + fpc + ' $), ajoutés aux frais exacts (' + JSON.stringify(c19) + ')');
}

ok(errs.length === 0, 'aucune erreur de page' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
await fin();
console.log(ko ? ('\n✗ ' + ko + ' échec(s)') : '\n✓ tvsync : tout passe');
process.exit(ko ? 1 : 0);
