/* Le pont, dans la page de trading (monde isolé), à document_start.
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
      // 0.10.4 : ce que le crochet a vu d'une réponse de rapport (sa forme, jamais son contenu), pour Mon profil
      if (d.reldiag) { chrome.runtime.sendMessage({ k: 'reldiag', d: d.reldiag }, function () { void chrome.runtime.lastError; }); return; }
      if (d.histo && d.histo.csv) {
        // Le relevé « Performance » que le trader vient d'ouvrir : tout l'historique du compte.
        // vue : 1 quand il a été lu sur la vue « Aller » (HTML, 0.8), sans les identifiants des exécutions.
        chrome.runtime.sendMessage({ k: 'histo', env: d.histo.env, compte: d.histo.compte, csv: d.histo.csv, vue: d.histo.vue ? 1 : 0, res: d.histo.res || null }, function () { void chrome.runtime.lastError; });
        return;
      }
      chrome.runtime.sendMessage({
        k: 'tv', env: d.env,
        rows: Array.isArray(d.rows) ? d.rows : [],
        comptes: Array.isArray(d.comptes) ? d.comptes : [],
        soldes: Array.isArray(d.soldes) ? d.soldes : [],
        positions: Array.isArray(d.positions) ? d.positions : null,
        diag: d.diag && typeof d.diag === 'object' ? d.diag : null,
        complet: !!d.complet
      }, function () { void chrome.runtime.lastError; });
    } catch (e) { /* extension rechargée : la page Tradovate doit être rechargée */ }
  }, false);

})();
