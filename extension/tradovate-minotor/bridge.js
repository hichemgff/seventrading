/* Le pont, dans la page de trading (monde isolé), à document_start.
 *
 * Dans l'autre sens (0.6), il dit au crochet quels comptes reliés attendent encore
 * l'historique de leur solde (lu sur le disque de l'extension).
 *
 * La CSP de Tradovate empêche le monde principal d'appeler quoi que ce soit hors
 * de Tradovate. Le crochet publie donc ses trades (déjà calculés) par
 * window.postMessage ; ce pont les reçoit et les passe au service worker, le seul
 * qui ait le droit de sortir de la page. Un worker endormi est réveillé par le
 * message lui-même. */
(function () {
  'use strict';
  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.__tvx !== 1 || d.dir !== 'hook' || d.v !== 2) return;
    try {
      if (d.cbl && d.cbl.env) {
        // L'historique du solde d'un compte relié (0.6), réduit par le crochet : le service worker le garde pour Minotor.
        chrome.runtime.sendMessage({ k: 'cbl', env: d.cbl.env, cid: d.cbl.cid, s: d.cbl.s, liste: Array.isArray(d.cbl.liste) ? d.cbl.liste : null, diag: d.cbl.diag || null,
          cbh: Array.isArray(d.cbl.cbh) ? d.cbl.cbh : null, src: d.cbl.src || null }, function () { void chrome.runtime.lastError; });
        return;
      }
      if (d.histo && d.histo.csv) {
        // Le relevé « Performance » que le trader vient d'ouvrir : tout l'historique du compte.
        chrome.runtime.sendMessage({ k: 'histo', env: d.histo.env, compte: d.histo.compte, csv: d.histo.csv }, function () { void chrome.runtime.lastError; });
        return;
      }
      chrome.runtime.sendMessage({
        k: 'tv', env: d.env,
        rows: Array.isArray(d.rows) ? d.rows : [],
        comptes: Array.isArray(d.comptes) ? d.comptes : [],
        soldes: Array.isArray(d.soldes) ? d.soldes : [],
        positions: Array.isArray(d.positions) ? d.positions : null,
        complet: !!d.complet
      }, function () { void chrome.runtime.lastError; });
    } catch (e) { /* extension rechargée : la page Tradovate doit être rechargée */ }
  }, false);

  /* Les demandes (0.6) : les comptes reliés à Minotor (`envoyer`) dont l'historique n'est pas encore là (`cbl`), ou a
   * été lu par une version d'avant (0.7 : `fv` 3, toutes les sources), ou n'a pas pu être lu depuis plus de six heures. Le
   * crochet les demande à Tradovate, une fois par page.
   * Relu à chaque changement de ces clés (un compte qu'on vient de relier part tout de suite). */
  var REPRISE_MS = 6 * 3600e3;
  function demandes() {
    try {
      chrome.storage.local.get(['envoyer', 'cbl'], function (o) {
        void chrome.runtime.lastError;
        o = o || {};
        var env = Array.isArray(o.envoyer) ? o.envoyer : [], cbl = o.cbl || {}, m = Date.now();
        var liste = env.filter(function (cle) {
          var c = cbl[cle];
          return !c || c.fv !== 3 || (c.s !== 200 && m - (c.at || 0) > REPRISE_MS);
        });
        try { window.postMessage({ __tvx: 1, dir: 'pont', type: 'demandes', liste: liste }, window.location.origin); } catch (e) {}
      });
    } catch (e) {}
  }
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) {
      if (zone === 'local' && (ch.envoyer || ch.cbl)) demandes();
    });
  } catch (e) {}
  demandes();
})();
