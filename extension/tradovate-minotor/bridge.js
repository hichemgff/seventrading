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
      chrome.runtime.sendMessage({
        k: 'tv', env: d.env,
        rows: Array.isArray(d.rows) ? d.rows : [],
        comptes: Array.isArray(d.comptes) ? d.comptes : [],
        soldes: Array.isArray(d.soldes) ? d.soldes : [],
        complet: !!d.complet
      }, function () { void chrome.runtime.lastError; });
    } catch (e) { /* extension rechargée : la page Tradovate doit être rechargée */ }
  }, false);
})();
