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
 *   rp      : le P&L réalisé du jour de chaque compte (contrôle de complétude) ;
 *   maj     : change quand un trade attend Minotor (l'onglet Minotor l'écoute) ;
 *   origine : l'adresse du dernier onglet Minotor qui s'est présenté.
 *   demandes : les comptes reliés dont l'historique est à demander (l'onglet Tradovate les lit) ;
 *   essais   : {env|compte : {at, ok, statut, n, msg}}, ce qu'a répondu Tradovate.
 * Dans chrome.storage.session (survit au sommeil du worker) : la santé du flux.
 * Il ne contacte jamais Tradovate ni aucun serveur : il relaie seulement, de
 * l'onglet Tradovate vers l'onglet Minotor du même navigateur. La demande de
 * l'historique part de l'onglet Tradovate lui-même, par sa connexion déjà ouverte. */
'use strict';

var CLES = ['file', 'envoye', 'comptes', 'envoyer', 'uid', 'rp', 'origine', 'maj', 'histo', 'histoAck', 'demandes', 'essais'];
var REESSAI_MS = 6 * 3600e3;              // un historique refusé n'est redemandé qu'après 6 h
var JOURS = 10;                             // au-delà, le relevé CSV prend le relais
// histo    : {env|compte : {csv, at, emp}}, le relevé « Performance » capté (tout l'historique) ;
// histoAck : {env|compte : emp}, le relevé déjà importé par Minotor.
var S = { file: {}, envoye: {}, comptes: {}, envoyer: [], uid: '', rp: {}, origine: '', maj: 0, histo: {}, histoAck: {}, demandes: [], essais: {} };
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
        S.histo = o.histo || {}; S.histoAck = o.histoAck || {};
        S.demandes = Array.isArray(o.demandes) ? o.demandes : []; S.essais = o.essais || {};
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

// Un trade de plus de 10 jours quitte la file (et son accusé avec lui).
function elaguer() {
  var limite = Date.now() - JOURS * 864e5;
  Object.keys(S.file).forEach(function (cle) {
    var f = S.file[cle], e = S.envoye[cle] || {};
    Object.keys(f).forEach(function (id) {
      if ((f[id].ts || f[id].tb || 0) < limite) { delete f[id]; delete e[id]; }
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
    if (f[id]) return;                      // déjà là : la publication complète de chaque minute ne double rien
    f[id] = r; change = true;
    if (S.envoyer.indexOf(cle) >= 0 && !(S.envoye[cle] || {})[id]) attend = true;
  });
  var parCle = {};
  (m.soldes || []).forEach(function (s) {
    if (!s || s.cid == null) return;
    var cle = env + '|' + s.cid;
    (parCle[cle] = parCle[cle] || []).push({ cid: s.cid, td: s.td, pnl: s.pnl });
  });
  Object.keys(parCle).forEach(function (cle) {
    var l = parCle[cle].sort(function (a, b) { return a.td < b.td ? -1 : a.td > b.td ? 1 : 0; });
    if (JSON.stringify(S.rp[cle]) !== JSON.stringify(l)) { S.rp[cle] = l; change = true; }
  });
  if (attend) S.maj = Date.now();           // l'onglet Minotor écoute ce changement
  if (change) { elaguer(); majDemandes(); sauver(); }
  sante[env] = { derniere: Date.now() };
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
function elaguerHisto() {
  var limite = Date.now() - JOURS * 864e5;
  Object.keys(S.histo).forEach(function (key) {
    if ((S.histo[key].at || 0) < limite) { delete S.histo[key]; delete S.histoAck[key]; }
  });
}
// Le trader a ouvert son relevé Performance : on garde le dernier par compte.
function recevoirHisto(m) {
  var env = m.env; if (env !== 'demo' && env !== 'live') return;
  var compte = String(m.compte || ''), csv = String(m.csv || '');
  if (!csv) return;
  var emp = csv.length + ':' + csv.slice(0, 80);
  var key = env + '|' + compte, cur = S.histo[key];
  sante[env] = { derniere: Date.now() };
  try { chrome.storage.session.set({ sante: sante }); } catch (e) {}
  if (cur && cur.emp === emp) return;        // le même relevé : rien à refaire
  S.histo[key] = { csv: csv, at: Date.now(), emp: emp };
  elaguerHisto();
  if (compteLie(env, compte)) S.maj = Date.now();   // l'onglet Minotor écoute ce changement
  majDemandes();
  sauver(['histo', 'histoAck', 'maj', 'demandes']);
}
// Les relevés qui attendent Minotor : seulement pour un compte relié, pas encore importé.
function histoEnAttente() {
  var out = [];
  Object.keys(S.histo).forEach(function (key) {
    var h = S.histo[key]; if (S.histoAck[key] === h.emp) return;
    var i = key.indexOf('|'), env = key.slice(0, i), nom = key.slice(i + 1);
    if (!compteLie(env, nom)) return;
    out.push({ cle: key, env: env, compte: nom, csv: h.csv, emp: h.emp });
  });
  return out;
}
function accuserHisto(cle, emp) { if (cle && emp) { S.histoAck[cle] = emp; majDemandes(); sauver(['histoAck', 'demandes']); } }

// ── L'historique demandé à la liaison ──
// Un compte relié dont on n'a ni importé ni capté l'historique : l'onglet Tradovate le demandera
// (une fois ; refusé, pas avant 6 h). Rien n'est envoyé d'ici : c'est la liste que l'onglet lit.
function majDemandes() {
  var l = [];
  S.envoyer.forEach(function (cle) {
    var c = S.comptes[cle]; if (!c || !c.nom) return;
    var key = c.env + '|' + c.nom, e = S.essais[key];
    if (S.histoAck[key] || S.histo[key]) return;            // déjà là
    if (e && (e.ok || Date.now() - (e.at || 0) < REESSAI_MS)) return;
    l.push({ env: c.env, nom: c.nom, id: c.id });
  });
  if (JSON.stringify(l) === JSON.stringify(S.demandes)) return false;
  S.demandes = l; return true;
}
// Ce que Tradovate a répondu à la demande d'historique.
function recevoirEssai(m) {
  var env = m.env; if (env !== 'demo' && env !== 'live') return;
  var key = env + '|' + String(m.compte || '');
  S.essais[key] = { at: Date.now(), ok: !!m.ok, statut: m.statut == null ? null : m.statut, n: Number(m.n) || 0, msg: String(m.msg || '').slice(0, 160) };
  majDemandes();
  sauver(['essais', 'demandes']);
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
    if (msg.k === 'essai') { recevoirEssai(msg); repondre({ ok: 1 }); return; }
    if (msg.k === 'pull') { repondre({ comptes: S.comptes, lots: lotsEnAttente(), histo: histoEnAttente(), essais: S.essais }); return; }
    if (msg.k === 'ready') {
      S.uid = String(msg.uid || '');
      S.envoyer = Array.isArray(msg.envoyer) ? msg.envoyer.slice() : [];
      var o = '';
      try { o = (sender && (sender.origin || (sender.url && new URL(sender.url).origin))) || ''; } catch (e) {}
      if (/^https:\/\//.test(o)) S.origine = o;
      majDemandes();
      sauver(['uid', 'envoyer', 'origine', 'demandes']);
      repondre({ comptes: S.comptes, lots: lotsEnAttente(), histo: histoEnAttente(), essais: S.essais });
      return;
    }
    if (msg.k === 'ack') { accuser(msg.lotId, msg.ids); repondre({ ok: 1 }); return; }
    if (msg.k === 'histoAck') { accuserHisto(msg.cle, msg.emp); repondre({ ok: 1 }); return; }
    if (msg.k === 'etat') {
      var n = 0; lotsEnAttente().forEach(function (l) { n += l.rows.length; });
      repondre({ uid: S.uid, envoyer: S.envoyer, comptes: S.comptes, enAttente: n, histo: histoEnAttente().length, sante: sante, origine: S.origine, essais: S.essais });
      return;
    }
    repondre({});
  });
  return true;                              // réponse asynchrone
});
