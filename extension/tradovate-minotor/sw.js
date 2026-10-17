/* Le service worker : le seul maillon qui a le droit de sortir des pages.
 *
 * Il garde, en mémoire, le magasin d'entités par environnement (reconstruit au
 * prochain instantané de synchro si le worker s'est endormi), et, sur le disque
 * de l'extension, ce qui a déjà été accusé par Minotor (`envoye`), la liste des
 * comptes vus (`comptes`), les comptes que Minotor veut recevoir (`envoyer`) et
 * la santé du flux. Il ne contacte jamais Tradovate ni aucun serveur : il relaie
 * seulement, de l'onglet Tradovate vers l'onglet Minotor du même navigateur. */
'use strict';
importScripts('parse.js');
var P = self.TVXParse;

var stores = { demo: new P.Store(), live: new P.Store() };
var etat = { demo: { derniere: 0, trames: 0 }, live: { derniere: 0, trames: 0 } };
var S = { envoye: {}, comptes: {}, envoyer: [], uid: '', lots: {} };
var pret = charger();

function charger() {
  return new Promise(function (ok) {
    try {
      chrome.storage.local.get(['envoye', 'comptes', 'envoyer', 'uid'], function (o) {
        o = o || {};
        S.envoye = o.envoye || {};
        S.comptes = o.comptes || {};
        S.envoyer = o.envoyer || [];
        S.uid = o.uid || '';
        ok();
      });
    } catch (e) { ok(); }
  });
}
function sauver() {
  try { chrome.storage.local.set({ envoye: S.envoye, comptes: S.comptes, envoyer: S.envoyer, uid: S.uid }); } catch (e) {}
}

// Recalcule les comptes vus et les lots en attente à partir des magasins.
function recalculer() {
  var changed = false;
  ['demo', 'live'].forEach(function (env) {
    var st = stores[env];
    var rows = P.rows(st, env);
    var sld = P.soldes(st);
    var parCid = {};
    rows.forEach(function (r) { (parCid[r.cid] = parCid[r.cid] || []).push(r); });
    P.comptes(st, env).forEach(function (c) {
      var cle = env + '|' + c.id;
      S.comptes[cle] = Object.assign({}, S.comptes[cle], c, { cle: cle });
      changed = true;
    });
    Object.keys(parCid).forEach(function (cid) {
      var cle = env + '|' + cid;
      if (S.envoyer.indexOf(cle) < 0) return;      // compte non relié : pas de lot
      var vus = S.envoye[cle] || {};
      var neuf = parCid[cid].filter(function (r) { return !vus[r.id]; });
      if (neuf.length) {
        var acc = S.comptes[cle] || {};
        S.lots[cle] = {
          id: cle, env: env, cid: Number(cid) || cid,
          cnom: (neuf[0] && neuf[0].cnom) || acc.nom || String(cid),
          at: Date.now(), rows: neuf,
          rp: sld.filter(function (s) { return String(s.cid) === String(cid); })
        };
      } else {
        delete S.lots[cle];
      }
    });
  });
  if (changed) sauver();
}

function ack(cle) {
  var lot = S.lots[cle];
  if (!lot) return;
  S.envoye[cle] = S.envoye[cle] || {};
  lot.rows.forEach(function (r) { S.envoye[cle][r.id] = 1; });
  delete S.lots[cle];
  sauver();
}

function lotsEnAttente() { return Object.keys(S.lots).map(function (k) { return S.lots[k]; }); }

// À l'installation : la page de bienvenue et de consentement, une fois.
chrome.runtime.onInstalled.addListener(function (d) {
  if (d && d.reason === 'install') {
    try { chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') }); } catch (e) {}
  }
});

chrome.runtime.onMessage.addListener(function (msg, sender, repondre) {
  pret.then(function () {
    if (!msg || !msg.k) { repondre({}); return; }
    if (msg.k === 'ev') {
      var env = msg.env;
      if (stores[env]) {
        try { stores[env].ingest(msg.events || []); } catch (e) {}
        etat[env].derniere = Date.now();
        etat[env].trames += (msg.events ? msg.events.length : 0);
        recalculer();
      }
      repondre({ ok: 1 });
      return;
    }
    if (msg.k === 'pull') { repondre({ comptes: S.comptes, lots: lotsEnAttente() }); return; }
    if (msg.k === 'ready') {
      S.uid = String(msg.uid || '');
      S.envoyer = Array.isArray(msg.envoyer) ? msg.envoyer.slice() : [];
      sauver(); recalculer();
      repondre({ comptes: S.comptes, lots: lotsEnAttente() });
      return;
    }
    if (msg.k === 'ack') { ack(msg.lotId); repondre({ ok: 1 }); return; }
    if (msg.k === 'etat') {
      repondre({
        uid: S.uid, envoyer: S.envoyer,
        comptes: S.comptes, enAttente: lotsEnAttente().length,
        sante: etat
      });
      return;
    }
    repondre({});
  });
  return true;                              // réponse asynchrone
});
