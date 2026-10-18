/* Le pont, dans la page de trading (monde isolé), à document_start.
 *
 * La CSP de Tradovate empêche le monde principal d'appeler quoi que ce soit hors
 * de Tradovate. Le crochet publie donc ses trades (déjà calculés) par
 * window.postMessage ; ce pont les reçoit et les passe au service worker, le seul
 * qui ait le droit de sortir de la page. Un worker endormi est réveillé par le
 * message lui-même.
 *
 * Dans l'autre sens, il passe au crochet la liste des comptes reliés dont
 * l'historique est à demander (`demandes`, sur le disque de l'extension), et
 * rend au worker ce que Tradovate a répondu (`essai`). */
(function () {
  'use strict';
  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.__tvx !== 1 || d.dir !== 'hook' || d.v !== 2) return;
    try {
      if (d.essai) {
        // La réponse de Tradovate à la demande d'historique (reçu ou refusé).
        chrome.runtime.sendMessage({ k: 'essai', env: d.essai.env, compte: d.essai.compte, ok: !!d.essai.ok, statut: d.essai.statut, n: d.essai.n, msg: d.essai.msg }, function () { void chrome.runtime.lastError; });
        return;
      }
      if (d.histo && d.histo.csv) {
        // Le relevé « Performance » : tout l'historique du compte.
        chrome.runtime.sendMessage({ k: 'histo', env: d.histo.env, compte: d.histo.compte, csv: d.histo.csv }, function () { void chrome.runtime.lastError; });
        return;
      }
      chrome.runtime.sendMessage({
        k: 'tv', env: d.env,
        rows: Array.isArray(d.rows) ? d.rows : [],
        comptes: Array.isArray(d.comptes) ? d.comptes : [],
        soldes: Array.isArray(d.soldes) ? d.soldes : [],
        complet: !!d.complet
      }, function () { void chrome.runtime.lastError; });
    } catch (e) { /* extension rechargée : la page Tradovate doit être rechargée */ }
  }, false);

  // Les comptes dont l'historique est à demander : au chargement, puis à chaque changement.
  function versCrochet(l) {
    try { window.postMessage({ __tvx: 1, dir: 'bridge', v: 2, demandes: Array.isArray(l) ? l : [] }, window.location.origin); } catch (e) {}
  }
  function lire() {
    try { chrome.storage.local.get(['demandes'], function (o) { void chrome.runtime.lastError; versCrochet(o && o.demandes); }); } catch (e) {}
  }
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) {
      if (zone === 'local' && ch.demandes) versCrochet(ch.demandes.newValue);
    });
  } catch (e) {}
  lire();
})();
