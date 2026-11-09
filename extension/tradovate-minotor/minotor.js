/* Le relais, dans l'onglet Minotor (monde isolé).
 *
 * Il fait le pont entre la page Minotor et le service worker. Rien ne part vers
 * un serveur : l'extension se contente de remettre à la page ce qu'elle a lu
 * dans l'onglet Tradovate, et la page l'écrit elle-même, par son chemin habituel.
 *
 * Messages page → extension : {source:'minotor-tvx-page', type:'whois'|'ready'|'ack'|'histoAck'|'cblAck'|'relire'}
 *   (relire, 0.10.1 : {cle, depuis} — redonner les trades déjà livrés de ce compte depuis cette date)
 *   (ack porte lotId et les ids des trades rangés ; histoAck et cblAck portent cle et emp)
 * Messages extension → page : {source:'minotor-tvx-ext', type:'hello'|'comptes'|'lot'|'histo'|'cbl'|'soldes'|'positions'|'flux'}
 *   (flux, 0.10 : {env: {derniere, diag}} — ce que l'onglet Tradovate a lu du jour : exécutions, paires, trades, ce qui manque)
 *   (soldes : les soldes du jour des comptes reliés ; positions : leurs positions ouvertes, {at, liste} ;
 *   cbl, 0.6 : l'historique du solde d'un compte relié, {cle, s, liste, diag, cbh, src, emp} — cbh et src depuis la 0.7) */
(function () {
  'use strict';
  var VER = '0.10.5';

  function versPage(type, extra) {
    try { window.postMessage(Object.assign({ source: 'minotor-tvx-ext', type: type, ver: VER }, extra || {}), window.location.origin); } catch (e) {}
  }
  function auWorker(msg) {
    return new Promise(function (ok) {
      try {
        chrome.runtime.sendMessage(msg, function (r) { void chrome.runtime.lastError; ok(r || {}); });
      } catch (e) { ok({}); }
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
    if (r.histo) r.histo.forEach(function (h) { versPage('histo', { env: h.env, compte: h.compte, csv: h.csv, emp: h.emp, cle: h.cle, vue: h.vue ? 1 : 0, res: h.res || null }); });
    // 0.9 : où en est le relevé que l'onglet Tradovate ouvre seul — seulement quand ça change.
    if (r.auto) { var s0 = JSON.stringify(r.auto); if (s0 !== autoVu) { autoVu = s0; versPage('auto', { auto: r.auto }); } }
    // L'historique du solde d'un compte relié (0.6) : redit à chaque tirage tant que Minotor ne l'a pas accusé.
    if (r.cbl) r.cbl.forEach(function (c) { versPage('cbl', { cle: c.cle, s: c.s, liste: c.liste, diag: c.diag, cbh: c.cbh, src: c.src, emp: c.emp }); });
    // Les soldes (un payout se lit dans le solde qui baisse sans trade) et les positions (l'horloge de la position) :
    // seulement quand ils changent ; une position ouverte se redit à chaque tirage (son heure de fraîcheur, at).
    // 0.10 : ce que l'onglet Tradovate a lu aujourd'hui (exécutions, paires, trades, ce qui manque) — quand ça change.
    if (r.flux) { var s3 = JSON.stringify(Object.keys(r.flux).map(function (k) { var x = r.flux[k] || {}; return [k, x.diag || null, Math.floor((x.derniere || 0) / 60000)]; }));
      if (s3 !== fluxVu) { fluxVu = s3; versPage('flux', { flux: r.flux }); } }
    // 0.10.4 : les réponses de rapport vues par le crochet, quand elles changent
    if (r.reldiag) { var s4 = JSON.stringify(r.reldiag); if (s4 !== relVu) { relVu = s4; versPage('reldiag', { liste: r.reldiag }); } }
    if (r.soldes) { var s1 = JSON.stringify(r.soldes); if (s1 !== soldesVus) { soldesVus = s1; versPage('soldes', { soldes: r.soldes }); } }
    if (r.positions) {
      var ouvertes = Object.keys(r.positions).some(function (k) { return (r.positions[k].liste || []).length; });
      var s2 = JSON.stringify(Object.keys(r.positions).map(function (k) { return [k, r.positions[k].liste]; }));
      if (s2 !== positionsVues || ouvertes) { positionsVues = s2; versPage('positions', { positions: r.positions }); }
    }
  }
  var soldesVus = '', positionsVues = '', autoVu = '', fluxVu = '', relVu = '';

  function tirer() { auWorker({ k: 'pull' }).then(pousser); }

  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.source !== 'minotor-tvx-page') return;
    if (d.type === 'whois') { versPage('hello'); tirer(); return; }
    if (d.type === 'ready') { auWorker({ k: 'ready', uid: d.uid, envoyer: d.envoyer || [], releves: Array.isArray(d.releves) ? d.releves : [] }).then(pousser); return; }
    if (d.type === 'ack') { auWorker({ k: 'ack', lotId: d.lotId, ids: Array.isArray(d.ids) ? d.ids : undefined }); return; }
    if (d.type === 'histoAck') { auWorker({ k: 'histoAck', cle: d.cle, emp: d.emp }); return; }
    if (d.type === 'cblAck') { auWorker({ k: 'cblAck', cle: d.cle, emp: d.emp }); return; }
    if (d.type === 'relire') { auWorker({ k: 'relire', cle: d.cle, depuis: d.depuis }).then(function () { tirer(); }); return; }
  }, false);

  // Un trade attend Minotor (maj), ou un compte Tradovate apparaît : on tire.
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) {
      if (zone === 'local' && (ch.maj || ch.comptes || ch.autoHisto)) tirer();
    });
  } catch (e) {}

  // On se présente, et on relaie ce qui attend déjà.
  versPage('hello');
  tirer();
})();
