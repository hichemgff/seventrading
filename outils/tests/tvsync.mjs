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
  r.panneau = !!document.getElementById('tvx-pref'); r.mot = /Synchro Tradovate|synchro Tradovate/.test(pr.textContent);
  try { closeSettings(); } catch (e) { document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m => m.classList.remove('open', 'show')); }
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
  ok(!r.panneau && !r.mot, qui + ' : Mon profil n’a ni panneau ni mention « Synchro Tradovate »');
}

// ── 0 bis. Les deux admins ont la synchro (8 novembre 2026 : « aient accès à tout » ; adtAdmin d'outils/admin/tout.js) : Eyniss
// sous ses deux écritures (l'adresse Gmail lue sans points ni « +étiquette »), avec la casse et les espaces ; son panneau dans Mon
// profil, même sans l'extension.
for (const em of ['eyniss.bouzned@gmail.com', 'eynissbouzned@gmail.com', '  Eyniss.Bouzned+essai@GMAIL.com ']) {
  const r = await p.evaluate(async (e) => {
    // (une « +étiquette » ne vaut que pour une adresse vérifiée par Google : outils/admin/tout.js, 8 novembre 2026)
    const c = currentUser; currentUser = Object.assign({}, currentUser, { email: e, emailVerified: /\+/.test(e) ? true : currentUser.emailVerified });
    const out = { autorise: tvxAutorise() };
    openSettings(); await new Promise(res => setTimeout(res, 400));
    const el = document.getElementById('tvx-pref'); out.panneau = !!el && /Extension non détectée/.test(el.textContent);
    try { closeSettings(); } catch (_) { document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m => m.classList.remove('open', 'show')); }
    currentUser = c; return out;
  }, em);
  ok(r.autorise && r.panneau, 'l’autre admin (' + em.trim() + ') : tvxAutorise() est vrai, son panneau dans Mon profil');
}

// ── 0 ter. Hichem : sans l'extension, le panneau (« Extension non détectée ») ──
const panneauSans = async (email) => p.evaluate(async (em) => {
  currentUser = Object.assign({}, currentUser, { email: em });
  openSettings(); await new Promise(r => setTimeout(r, 400));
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
const RL2 = Object.assign({}, RL, { id: '999-998' });  // autre id, même trade
await ext('lot', { lot: lot([RL2]) }); await pause(300);
ok((await carnet()).length === 1, 'le même trade sous un autre id ne double pas (signature)');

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

// ── 10. Mon profil → le panneau montre le compte relié ──
await p.evaluate(() => openSettings()); await pause(500);
await p.evaluate(() => { const a = [...document.querySelectorAll('#pf-s-pref .pf-pref b')].find(b => /Synchro Tradovate/.test(b.textContent)); if (a) a.scrollIntoView(); });
const panneau = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); if (!el) return null;
  return { relies: el.querySelectorAll('.tvx-lie').length, texte: /Reliée|synchro active|présente/.test(el.textContent), sw: !!el.querySelector('.pf-sw') };
});
ok(panneau && panneau.relies >= 1, 'le panneau Mon profil liste le(s) compte(s) relié(s) (' + (panneau && panneau.relies) + ')');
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
const panneauHist = async () => { await p.evaluate(() => openSettings()); await pause(400); const r = await p.evaluate(() => {
  const el = document.getElementById('tvx-pref'); if (!el) return {};
  const guides = [...el.querySelectorAll('.tvx-guide')].map(g => g.textContent);
  const lie = [...el.querySelectorAll('.tvx-lie')].find(l => /HIST-1/.test(l.textContent));
  return { guide: guides.some(t => /HIST-1/.test(t) && /Rapports.*Performance/.test(t) && /Download CSV/.test(t)), importe: !!(lie && /✓ historique importé/.test(lie.textContent)) };
}); try { await p.evaluate(() => closeSettings()); } catch (e) {} await pause(150); return r; };
// ── 11a. À la liaison, l'étape guidée (les trois clics) s'affiche pour ce compte ──
let pg = await panneauHist();
ok(pg.guide && !pg.importe, 'à la liaison, le panneau guide l’import : Rapports → Performance → Download CSV, pour HIST-1');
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

ok(errs.length === 0, 'aucune erreur de page' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
await fin();
console.log(ko ? ('\n✗ ' + ko + ' échec(s)') : '\n✓ tvsync : tout passe');
process.exit(ko ? 1 : 0);
