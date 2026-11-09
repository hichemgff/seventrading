/* Le service worker : le seul maillon qui a le droit de sortir des pages.
 *
 * Chrome l'endort après 30 s sans activité (Manifest V3) : il ne garde donc en
 * mémoire que ce qu'il peut relire sur le disque de l'extension. Les trades lui
 * arrivent déjà calculés de l'onglet Tradovate (hook.js garde le magasin des
 * entités le temps de la page) et attendent dans `file` jusqu'à ce que Minotor
 * les accuse (`envoye`). Sur le disque (chrome.storage.local) :
 *   file    : {env|compte : {id du trade : trade}}, les 10 derniers jours ;
 *   envoye  : {env|compte : {id du trade : 1}}, ce que Minotor a accusé ;
 *   comptes : les comptes Tradovate vus ; envoyer : ceux que Minotor veut ;
 *   rp      : les soldes du jour de chaque compte : le P&L réalisé (contrôle de complétude),
 *             le solde du compte et son heure (Minotor y voit un payout : le solde qui baisse sans trade) ;
 *   pos     : {env|compte : {at, liste}}, ses positions ouvertes (l'horloge de la position) ;
 *   maj     : change quand un trade attend Minotor (l'onglet Minotor l'écoute) ;
 *   origine : l'adresse du dernier onglet Minotor qui s'est présenté ;
 *   cbl     : {env|compte : {at, fv, s, emp, liste, diag, cbh, src}}, l'historique d'un compte relié (0.6 : le crochet le
 *             demande une fois à Tradovate ; 0.7, fv 3 : les soldes jour par jour et ce que chaque source a donné) ;
 *             cblAck : {env|compte : emp}, celui que Minotor a déjà rangé.
 * Dans chrome.storage.session (survit au sommeil du worker) : la santé du flux.
 * Il ne contacte jamais Tradovate ni aucun serveur : il relaie seulement, de
 * l'onglet Tradovate vers l'onglet Minotor du même navigateur (la seule demande de
 * l'extension à Tradovate, l'historique du solde d'un compte relié, part de
 * l'onglet Tradovate lui-même, sur sa connexion déjà ouverte). */
'use strict';

var CLES = ['file', 'envoye', 'comptes', 'envoyer', 'uid', 'rp', 'origine', 'maj', 'histo', 'histoAck', 'pos', 'cbl', 'cblAck', 'releves', 'relDiag'];
var JOURS = 10;                             // au-delà, le relevé CSV prend le relais
// histo    : {env|compte : {csv, at, emp}}, le relevé « Performance » capté (tout l'historique) ;
// histoAck : {env|compte : emp}, le relevé déjà importé par Minotor.
var S = { file: {}, envoye: {}, comptes: {}, envoyer: [], uid: '', rp: {}, origine: '', maj: 0, histo: {}, histoAck: {}, pos: {}, cbl: {}, cblAck: {}, releves: [], relDiag: [] };
var sante = {};                             // env → {derniere}
var pret = charger();

function charger() {
  return new Promise(function (ok) {
    var n = 0; function un() { if (++n === 2) ok(); }
    try {
      chrome.storage.local.get(CLES, function (o) {
        o = o || {};
        S.file = o.file || {}; S.envoye = o.envoye || {}; S.comptes = o.comptes || {};
        S.envoyer = Array.isArray(o.envoyer) ? o.envoyer : []; S.uid = o.uid || '';
        S.rp = o.rp || {}; S.origine = o.origine || ''; S.maj = o.maj || 0;
        S.histo = o.histo || {}; S.histoAck = o.histoAck || {}; S.pos = o.pos || {}; S.relDiag = Array.isArray(o.relDiag) ? o.relDiag : [];
        S.cbl = o.cbl || {}; S.cblAck = o.cblAck || {}; S.releves = Array.isArray(o.releves) ? o.releves : [];
        un();
      });
    } catch (e) { un(); }
    try { chrome.storage.session.get(['sante'], function (o) { sante = (o && o.sante) || {}; un(); }); } catch (e) { un(); }
  });
}
function sauver(cles) {
  var o = {};
  (cles || CLES).forEach(function (k) { o[k] = S[k]; });
  try { chrome.storage.local.set(o); } catch (e) {}
}

// Un trade de plus de 10 jours quitte la file (et son accusé avec lui) — sauf, depuis la 0.7, le trade passé d'un compte
// relié que Minotor n'a pas encore reçu (l'historique demandé à la liaison) ; et l'accusé d'un compte relié reste : republié,
// le trade ne repart pas vers Minotor.
function elaguer() {
  var limite = Date.now() - JOURS * 864e5;
  Object.keys(S.file).forEach(function (cle) {
    var f = S.file[cle], e = S.envoye[cle] || {}, lie = S.envoyer.indexOf(cle) >= 0;
    Object.keys(f).forEach(function (id) {
      if ((f[id].ts || f[id].tb || 0) >= limite) return;
      if (lie && !e[id]) return;
      delete f[id];
      if (!lie) delete e[id];
    });
  });
}

// Ce que l'onglet Tradovate publie : des trades calculés, les comptes, les soldes du jour.
function recevoir(m) {
  var env = m.env;
  if (env !== 'demo' && env !== 'live') return;
  var change = false, attend = false;
  (m.comptes || []).forEach(function (c) {
    if (!c || c.id == null) return;
    var cle = env + '|' + c.id;
    var neuf = { cle: cle, env: env, id: c.id, nom: c.nom || String(c.id), nickname: c.nickname || '', taille: c.taille == null ? null : c.taille };
    if (JSON.stringify(S.comptes[cle]) !== JSON.stringify(neuf)) { S.comptes[cle] = neuf; change = true; }
  });
  (m.rows || []).forEach(function (r) {
    if (!r || r.id == null || r.cid == null) return;
    var cle = env + '|' + r.cid, f = S.file[cle] = S.file[cle] || {}, id = String(r.id);
    if (f[id] || (S.envoye[cle] || {})[id]) return;   // déjà là, ou déjà rangé par Minotor : rien ne repart
    f[id] = r; change = true;
    if (S.envoyer.indexOf(cle) >= 0 && !(S.envoye[cle] || {})[id]) attend = true;
  });
  var parCle = {};
  (m.soldes || []).forEach(function (s) {
    if (!s || s.cid == null) return;
    var cle = env + '|' + s.cid, o = { cid: s.cid, td: s.td, pnl: s.pnl };
    if (s.amt != null) o.amt = s.amt;
    if (s.ts != null) o.ts = s.ts;
    (parCle[cle] = parCle[cle] || []).push(o);
  });
  Object.keys(parCle).forEach(function (cle) {
    var l = parCle[cle].sort(function (a, b) { return a.td < b.td ? -1 : a.td > b.td ? 1 : 0; });
    if (JSON.stringify(S.rp[cle]) !== JSON.stringify(l)) {
      S.rp[cle] = l; change = true;
      if (S.envoyer.indexOf(cle) >= 0) attend = true;   // un solde qui bouge (un payout ?) : Minotor le lit
    }
  });
  // Les positions ouvertes : chaque compte de la publication en a une liste (vide = à plat). Une position d'un compte
  // relié réveille Minotor quand elle change, et à chaque publication complète (une par minute) tant qu'elle est ouverte.
  if (Array.isArray(m.positions)) {
    var parPos = {}, at = Date.now();
    (m.comptes || []).forEach(function (c) { if (c && c.id != null) parPos[env + '|' + c.id] = []; });
    m.positions.forEach(function (p) { if (p && p.cid != null) (parPos[env + '|' + p.cid] = parPos[env + '|' + p.cid] || []).push(p); });
    // La liste publiée est complète pour ce serveur : une position gardée qui n'y est plus est refermée (même pour un compte
    // que la publication ne nomme pas — un onglet rechargé ne redit pas toujours tous ses comptes).
    Object.keys(S.pos).forEach(function (k) { if (k.indexOf(env + '|') === 0 && !parPos[k]) parPos[k] = []; });
    Object.keys(parPos).forEach(function (cle) {
      var avant = S.pos[cle] ? JSON.stringify(S.pos[cle].liste) : '[]', l = parPos[cle], lie = S.envoyer.indexOf(cle) >= 0;
      if (avant !== JSON.stringify(l)) { if (lie) attend = true; change = true; }
      else if (lie && l.length && m.complet) attend = true;
      if (l.length || S.pos[cle]) S.pos[cle] = { at: at, liste: l };
      if (!l.length && avant === '[]') delete S.pos[cle];
    });
  }
  if (attend) S.maj = Date.now();           // l'onglet Minotor écoute ce changement
  if (change || attend) { elaguer(); sauver(); }
  // 0.10 : le diagnostic du flux (combien d'exécutions, de paires, de trades ; ce qui manque) — le popup et Minotor le montrent.
  sante[env] = { derniere: Date.now(), diag: m.diag && typeof m.diag === 'object' ? m.diag : (sante[env] && sante[env].diag) || null };
  try { chrome.storage.session.set({ sante: sante }); } catch (e) {}
}

// Les trades qui attendent Minotor, compte par compte (seulement les comptes reliés).
function lotsEnAttente() {
  var out = [];
  S.envoyer.forEach(function (cle) {
    var f = S.file[cle]; if (!f) return;
    var e = S.envoye[cle] || {};
    var rows = Object.keys(f).filter(function (id) { return !e[id]; })
      .map(function (id) { return f[id]; })
      .sort(function (a, b) { return (a.tb || 0) - (b.tb || 0); });
    if (!rows.length) return;
    var p = cle.split('|'), c = S.comptes[cle] || {};
    out.push({ id: cle, env: p[0], cid: Number(p[1]) || p[1], cnom: c.nom || rows[0].cnom || p[1], at: S.maj, rows: rows, rp: S.rp[cle] || [] });
  });
  return out;
}

// Les soldes et les positions des comptes reliés (seulement eux).
function soldesLies() { var o = {}; S.envoyer.forEach(function (cle) { if (S.rp[cle]) o[cle] = S.rp[cle]; }); return o; }
function positionsLiees() { var o = {}; S.envoyer.forEach(function (cle) { if (S.pos[cle]) o[cle] = S.pos[cle]; }); return o; }

// Minotor accuse les trades qu'il a rangés, un par un : un trade arrivé entre-temps reste dans la file.
function accuser(cle, ids) {
  if (!cle) return;
  var e = S.envoye[cle] = S.envoye[cle] || {};
  (Array.isArray(ids) ? ids : Object.keys(S.file[cle] || {})).forEach(function (id) { e[String(id)] = 1; });
  sauver(['envoye']);
}

// ── L'historique capté (le relevé « Performance ») ──
// Un compte Tradovate (par son nom) est-il relié à un compte Minotor ?
// Le relevé nomme le compte par son nom ; par prudence, l'identifiant ou le surnom valent aussi.
function memeCompte(c, nom) {
  var n = String(nom == null ? '' : nom).trim();
  return !!n && (String(c.nom) === n || String(c.id) === n || (!!c.nickname && String(c.nickname) === n));
}
function compteLie(env, nom) {
  for (var i = 0; i < S.envoyer.length; i++) {
    var c = S.comptes[S.envoyer[i]];
    if (c && c.env === env && memeCompte(c, nom)) return true;
  }
  return false;
}
// 0.10.2 : plusieurs relevés par compte (HISTO_MAX, les plus récents), plus seulement le dernier — Tradovate charge « Aujourd'hui »
// en ouvrant ses rapports, qui chassait « Cette année » avant que Minotor l'ait lu (9 novembre 2026 : « ça importe que la session
// d'aujourd'hui »). S.histo[clé] = une liste (un objet seul sur un disque d'avant) ; S.histoAck[clé] = {empreinte: 1} (une chaîne
// sur un disque d'avant).
var HISTO_MAX = 6;
function listeHisto(key) { var v = S.histo[key]; return !v ? [] : Array.isArray(v) ? v : [v]; }
function acksHisto(key) { var a = S.histoAck[key]; if (!a) return {}; if (typeof a === 'string') { var o = {}; o[a] = 1; return o; } return a; }
function elaguerHisto() {
  var limite = Date.now() - JOURS * 864e5;
  Object.keys(S.histo).forEach(function (key) {
    var l = listeHisto(key).filter(function (h) { return h && (h.at || 0) >= limite; });
    if (!l.length) { delete S.histo[key]; delete S.histoAck[key]; } else S.histo[key] = l;
  });
}
// Le trader a ouvert son relevé Performance : on le garde avec les précédents de ce compte.
function recevoirHisto(m) {
  var env = m.env, compte = String(m.compte || ''), csv = String(m.csv || '');
  if (!csv) return;
  // 0.10.4 : un relevé lu à l'écran (rapport.js) ne dit pas toujours son serveur ni son compte : le seul compte relié qui
  // convient (de cet environnement, de ce nom) le prend.
  if ((env !== 'demo' && env !== 'live') || !compte) {
    var lies = S.envoyer.filter(function (c) { return (env !== 'demo' && env !== 'live') || c.indexOf(env + '|') === 0; })
      .filter(function (c) { return !compte || memeCompte(S.comptes[c] || {}, compte); });
    if (lies.length === 1) { var cc = S.comptes[lies[0]] || {}; env = cc.env || lies[0].split('|')[0]; compte = compte || String(cc.nom || cc.id || ''); }
  }
  if (env !== 'demo' && env !== 'live') return;
  var emp = csv.length + ':' + csv.slice(0, 80) + ':' + csv.slice(-80) + ':' + JSON.stringify(m.res || null);   // deux périodes (ou un relevé avec ses frais) ne se confondent pas
  var key = env + '|' + compte, l = listeHisto(key);
  sante[env] = Object.assign({}, sante[env] || {}, { derniere: Date.now() });
  try { chrome.storage.session.set({ sante: sante }); } catch (e) {}
  if (l.some(function (h) { return h && h.emp === emp; })) return;        // le même relevé : rien à refaire
  l = l.concat([{ csv: csv, at: Date.now(), emp: emp, vue: m.vue ? 1 : 0, res: m.res || null }])
    .sort(function (a, b) { return (a.at || 0) - (b.at || 0); }).slice(-HISTO_MAX);
  S.histo[key] = l;
  elaguerHisto();
  if (compteLie(env, compte)) S.maj = Date.now();   // l'onglet Minotor écoute ce changement
  sauver(['histo', 'histoAck', 'maj']);
}
// Les relevés qui attendent Minotor : seulement pour un compte relié, pas encore importés, du plus ancien au plus récent (le plus
// récent a le dernier mot sur une journée).
function histoEnAttente() {
  var out = [];
  Object.keys(S.histo).forEach(function (key) {
    var i = key.indexOf('|'), env = key.slice(0, i), nom = key.slice(i + 1);
    if (!compteLie(env, nom)) return;
    var acks = acksHisto(key);
    listeHisto(key).forEach(function (h) {
      if (!h || acks[h.emp]) return;
      out.push({ cle: key, env: env, compte: nom, csv: h.csv, emp: h.emp, vue: h.vue ? 1 : 0, res: h.res || null, at: h.at || 0 });
    });
  });
  return out.sort(function (a, b) { return a.at - b.at; });
}
// L'accusé d'un relevé ; « relire… » (Minotor relit ce qu'il a déjà lu, 0.10.2) efface les accusés de ce compte.
function accuserHisto(cle, emp) {
  if (!cle || !emp) return;
  if (/^relire/.test(String(emp))) S.histoAck[cle] = {};
  else { var a = acksHisto(cle); a[emp] = 1; S.histoAck[cle] = a; }
  sauver(['histoAck']);
}

// ── L'historique du solde d'un compte relié (0.6, 0.7) ──
// Le crochet de la 0.6 et de la 0.7 le demandait à Tradovate ; la 0.8 ne demande plus rien (Tradovate n'y donne que la séance
// en cours). Gardé pour ce qu'un disque d'avant porte encore : Minotor le lit, l'accuse, et il part avec un compte délié.
function empCbl(c) {
  var l = c.liste || [], h = 0, t = JSON.stringify([l, c.cbh || null, c.src || null]);
  for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return c.s + ':' + l.length + ':' + h;
}
function recevoirCbl(m) {
  var env = m.env; if (env !== 'demo' && env !== 'live') return;
  if (m.cid == null) return;
  var cle = env + '|' + m.cid;
  if (S.envoyer.indexOf(cle) < 0) return;    // plus relié entre-temps : on ne garde rien
  var c = { at: Date.now(), fv: 3, s: Number(m.s) || 0, liste: Array.isArray(m.liste) ? m.liste : null, diag: m.diag || null,
    cbh: Array.isArray(m.cbh) ? m.cbh : null, src: m.src || null };
  c.emp = empCbl(c);
  var cur = S.cbl[cle];
  if (cur && cur.emp === c.emp && cur.s === 200) return;
  S.cbl[cle] = c;
  S.maj = Date.now();                        // l'onglet Minotor écoute ce changement
  sauver(['cbl', 'maj']);
}
// Ce qui attend Minotor : l'historique d'un compte relié pas encore rangé (ou un échec pas encore dit).
function cblEnAttente() {
  var out = [];
  S.envoyer.forEach(function (cle) {
    var c = S.cbl[cle]; if (!c || S.cblAck[cle] === c.emp) return;
    out.push({ cle: cle, s: c.s, liste: c.liste, diag: c.diag, cbh: c.cbh || null, src: c.src || null, emp: c.emp });
  });
  return out;
}
function accuserCbl(cle, emp) { if (cle && emp) { S.cblAck[cle] = emp; sauver(['cblAck']); } }
// Un compte délié : son historique et son accusé s'en vont (relié de nouveau, il sera redemandé).
function oublierCbl() {
  var ch = false;
  Object.keys(S.cbl).concat(Object.keys(S.cblAck)).forEach(function (cle) {
    if (S.envoyer.indexOf(cle) < 0 && (S.cbl[cle] || S.cblAck[cle])) { delete S.cbl[cle]; delete S.cblAck[cle]; ch = true; }
  });
  return ch;
}

// 0.9 : où en est le relevé que l'onglet Tradovate ouvre seul (releve.js écrit `autoHisto` sur le disque ; le worker ne le
// garde pas en mémoire — il ne l'écrase jamais — : il le relit pour Minotor).
function avecAuto(o, repondre) {
  try { chrome.storage.local.get(['autoHisto'], function (x) { void chrome.runtime.lastError; o.auto = (x && x.autoHisto) || {}; repondre(o); }); }
  catch (e) { o.auto = {}; repondre(o); }
}

// À l'installation : la page de bienvenue, une fois.
chrome.runtime.onInstalled.addListener(function (d) {
  if (d && d.reason === 'install') {
    try { chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') }); } catch (e) {}
  }
});

chrome.runtime.onMessage.addListener(function (msg, sender, repondre) {
  pret.then(function () {
    if (!msg || !msg.k) { repondre({}); return; }
    if (msg.k === 'tv') { recevoir(msg); repondre({ ok: 1 }); return; }
    if (msg.k === 'histo') { recevoirHisto(msg); repondre({ ok: 1 }); return; }
    // 0.10.4 : les réponses de rapport vues par le crochet (leur forme), les cinq dernières
    if (msg.k === 'reldiag') { if (msg.d && typeof msg.d === 'object') { S.relDiag = S.relDiag.concat([msg.d]).slice(-5); S.maj = Date.now(); sauver(['relDiag', 'maj']); } repondre({ ok: 1 }); return; }
    if (msg.k === 'cbl') { recevoirCbl(msg); repondre({ ok: 1 }); return; }
    if (msg.k === 'pull') { avecAuto({ comptes: S.comptes, lots: lotsEnAttente(), histo: histoEnAttente(), cbl: cblEnAttente(), soldes: soldesLies(), positions: positionsLiees(), flux: sante, reldiag: S.relDiag }, repondre); return; }
    if (msg.k === 'ready') {
      S.uid = String(msg.uid || '');
      S.envoyer = Array.isArray(msg.envoyer) ? msg.envoyer.slice() : [];
      // 0.9 : les comptes dont l'onglet Tradovate ouvre lui-même le relevé (releve.js) ; seulement des comptes reliés.
      S.releves = (Array.isArray(msg.releves) ? msg.releves : []).filter(function (c) { return S.envoyer.indexOf(c) >= 0; });
      var o = '';
      try { o = (sender && (sender.origin || (sender.url && new URL(sender.url).origin))) || ''; } catch (e) {}
      if (/^https:\/\//.test(o)) S.origine = o;
      sauver(oublierCbl() ? ['uid', 'envoyer', 'origine', 'releves', 'cbl', 'cblAck'] : ['uid', 'envoyer', 'origine', 'releves']);
      avecAuto({ comptes: S.comptes, lots: lotsEnAttente(), histo: histoEnAttente(), cbl: cblEnAttente(), soldes: soldesLies(), positions: positionsLiees(), flux: sante, reldiag: S.relDiag }, repondre);
      return;
    }
    if (msg.k === 'ack') { accuser(msg.lotId, msg.ids); repondre({ ok: 1 }); return; }
    // 0.10.1 : Minotor redemande les trades déjà livrés d'un compte relié depuis une date (il en avait écarté à tort : des
    // morceaux identiques d'un même ordre). Leurs accusés s'effacent ; ils repartent au prochain tirage, Minotor ne garde
    // que ceux qui lui manquent (par leur identifiant).
    if (msg.k === 'relire') {
      var cr = String(msg.cle || ''), dep = /^\d{4}-\d{2}-\d{2}$/.test(String(msg.depuis || '')) ? String(msg.depuis) : '', nr = 0;
      if (S.envoyer.indexOf(cr) >= 0 && S.envoye[cr]) {
        var fr = S.file[cr] || {};
        Object.keys(S.envoye[cr]).forEach(function (id) { var r = fr[id]; if (r && (!dep || String(r.td || '') >= dep)) { delete S.envoye[cr][id]; nr++; } });
        if (nr) { S.maj = Date.now(); sauver(); }
      }
      repondre({ ok: 1, n: nr });
      return;
    }
    if (msg.k === 'histoAck') { accuserHisto(msg.cle, msg.emp); repondre({ ok: 1 }); return; }
    if (msg.k === 'cblAck') { accuserCbl(msg.cle, msg.emp); repondre({ ok: 1 }); return; }
    if (msg.k === 'etat') {
      var n = 0; lotsEnAttente().forEach(function (l) { n += l.rows.length; });
      var np = 0; Object.keys(positionsLiees()).forEach(function (k) { np += (S.pos[k].liste || []).length; });
      repondre({ uid: S.uid, envoyer: S.envoyer, comptes: S.comptes, enAttente: n, histo: histoEnAttente().length, positions: np, sante: sante, origine: S.origine });
      return;
    }
    repondre({});
  });
  return true;                              // réponse asynchrone
});
