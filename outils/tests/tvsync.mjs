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

// Un compte challenge en cours, carnet vidé, pour recevoir la synchro.
const C = await p.evaluate(() => {
  const A = getUserData().accounts;
  const nom = Object.keys(A).find(k => A[k].phase === 'challenge' && (A[k].state || 'active') === 'active');
  A[nom].challenge.tv = { frais: 1.3, trades: [], fraisJour: {} };
  getUserData().tvFuseau = 'Europe/Paris';
  // Le « let currentUser » d'index.html, comme dans l'app (pas window.currentUser, qui n'existe pas).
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
// Les trades sont datés d'aujourd'hui : la liaison fixe « depuis » à aujourd'hui, et un trade d'avant est (à raison) ignoré.
const auj = await p.evaluate(() => todayISO());
const T = (hms) => Date.parse(auj + 'T' + hms + 'Z');
const RL = { id: '101-103', sym: 'MNQZ6', q: 2, pa: 21000.25, pv: 21010.25, vpp: 2,
  tb: T('13:31:02'), ts: T('13:35:10'), td: auj };

// ── 0. sans l'extension : rien pour un membre, le panneau pour un admin ──
const panneauSans = async (email) => p.evaluate(async (em) => {
  currentUser = Object.assign({}, currentUser, { email: em });
  openSettings(); await new Promise(r => setTimeout(r, 400));
  const el = document.getElementById('tvx-pref');
  const r = el ? { la: true, txt: el.textContent, html: el.innerHTML } : { la: false };
  try { closeSettings(); } catch (e) { document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m => m.classList.remove('open', 'show')); }
  return r;
}, email);
let ps = await panneauSans('t@e.fr');
ok(!ps.la, 'sans l’extension, un membre ne voit pas « Synchro Tradovate »');
ps = await panneauSans('eyniss.bouzned@gmail.com');
ok(ps.la && /Extension non détectée/.test(ps.txt), 'sans l’extension, un admin voit le panneau et « Extension non détectée »');
ok(ps.la && !/href=/.test(ps.html), '… sans lien mort vers l’accueil');
await p.evaluate(() => { currentUser = Object.assign({}, currentUser, { email: 't@e.fr' }); });

// ── 1. hello : détection + la page répond « ready » ──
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
ok(lie && lie.depuis, '… avec une date « depuis »');
ready = (await pageMsgs()).filter(m => m.type === 'ready').pop();
ok(ready && ready.envoyer.includes('demo|88'), 'la liaison redemande le compte à l’extension (ready · envoyer)');

// ── 5. le lot, après liaison : le trade arrive, converti comme le CSV ──
await ext('lot', { lot: lot([RL], [{ cid: 88, td: auj, pnl: 40 }]) });
await pause(400);
let c = await carnet();
ok(c.length === 1, 'le trade arrive dans le carnet');
ok(c[0] && c[0].id === '101-103', 'même id que le relevé CSV (buyFillId-sellFillId)');
ok(c[0] && c[0].sens === 'L' && c[0].brut === 40, 'sens et brut calculés : long, +$40');
ok(c[0] && c[0].date === auj && c[0].t0 === '15:31:02', 'heure ramenée au fuseau du compte (Paris)');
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
ok(ny && ny.date === auj && ny.t0 === '09:31:02', 'à New York, 13:31 UTC devient 09:31 : ' + JSON.stringify(ny));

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

ok(errs.length === 0, 'aucune erreur de page' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
await fin();
console.log(ko ? ('\n✗ ' + ko + ' échec(s)') : '\n✓ tvsync : tout passe');
process.exit(ko ? 1 : 0);
