/* Le relais, dans l'onglet Minotor (monde isolé).
 *
 * Il fait le pont entre la page Minotor et le service worker. Rien ne part vers
 * un serveur : l'extension se contente de remettre à la page ce qu'elle a lu
 * dans l'onglet Tradovate, et la page l'écrit elle-même, par son chemin habituel.
 *
 * Messages page → extension : {source:'minotor-tvx-page', type:'whois'|'ready'|'ack'}
 * Messages extension → page : {source:'minotor-tvx-ext', type:'hello'|'comptes'|'lot'} */
(function () {
  'use strict';
  var VER = '0.1.0';

  function versPage(type, extra) {
    try { window.postMessage(Object.assign({ source: 'minotor-tvx-ext', type: type, ver: VER }, extra || {}), window.location.origin); } catch (e) {}
  }
  function auWorker(msg) {
    return new Promise(function (ok) {
      try { chrome.runtime.sendMessage(msg, function (r) { ok(r || {}); }); } catch (e) { ok({}); }
    });
  }

  var comptesVus = '';
  function pousser(r) {
    if (!r) return;
    if (r.comptes) {
      var liste = Object.keys(r.comptes).map(function (k) { return r.comptes[k]; });
      var sig = JSON.stringify(liste.map(function (c) { return c.cle + ':' + (c.nom || '') + ':' + (c.taille || ''); }));
      if (sig !== comptesVus) { comptesVus = sig; versPage('comptes', { liste: liste }); }
    }
    if (r.lots) r.lots.forEach(function (lot) { versPage('lot', { lot: lot }); });
  }

  function tirer() { auWorker({ k: 'pull' }).then(pousser); }

  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.source !== 'minotor-tvx-page') return;
    if (d.type === 'whois') { versPage('hello'); tirer(); return; }
    if (d.type === 'ready') { auWorker({ k: 'ready', uid: d.uid, envoyer: d.envoyer || [] }).then(pousser); return; }
    if (d.type === 'ack') { auWorker({ k: 'ack', lotId: d.lotId }); return; }
  }, false);

  // Quand le service worker reçoit de nouveaux trades, le disque change : on tire.
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) {
      if (zone === 'local' && (ch.comptes || ch.envoye)) tirer();
    });
  } catch (e) {}

  // On se présente, et on relaie ce qui attend déjà.
  versPage('hello');
  tirer();
})();
