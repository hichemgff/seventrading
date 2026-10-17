/* Le pont, dans la page de trading (monde isolé), à document_start.
 *
 * La CSP de Tradovate empêche le monde principal d'appeler quoi que ce soit hors
 * de Tradovate. Le crochet publie donc ses données par window.postMessage ; ce
 * pont les reçoit et les passe au service worker, le seul qui ait le droit de
 * sortir de la page. */
(function () {
  'use strict';
  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.__tvx !== 1 || d.dir !== 'hook' || !d.events) return;
    try {
      chrome.runtime.sendMessage({ k: 'ev', env: d.env, events: d.events });
    } catch (e) { /* le service worker dort : il sera réveillé au prochain message */ }
  }, false);
})();
