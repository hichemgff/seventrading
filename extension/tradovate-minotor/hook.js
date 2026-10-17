/* Le crochet, dans la page de trading (monde principal), à document_start.
 *
 * Il enveloppe window.WebSocket pour ÉCOUTER, en lecture seule, le flux que
 * l'appli Tradovate reçoit déjà. Il ne touche jamais à ce que l'appli ENVOIE
 * (la trame « authorize » y porte le jeton en clair), ni au stockage de session,
 * ni aux en-têtes. Il ne rejoue aucune requête. C'est ce qui permet de dire
 * honnêtement : « nous ne voyons jamais ton mot de passe ni ton jeton ».
 *
 * Le magasin des entités vit ICI, le temps de la page : le service worker de
 * l'extension, lui, est endormi par Chrome après 30 s sans activité (Manifest V3)
 * et perdrait tout ce qu'il a en mémoire — le trade suivant, privé de son contrat
 * ou de son ordre, ne sortirait plus. On ne publie donc que des trades déjà
 * calculés (parse.js : la paire d'exécutions, son contrat, la valeur du point),
 * la liste des comptes et le P&L réalisé du jour ; jamais les trames elles-mêmes.
 * Une fois par minute, tout est republié : le service worker reprend ce qu'il
 * aurait manqué, et sait que l'onglet écoute.
 *
 * Le travail est repoussé hors du fil des ordres (setTimeout) et précédé d'un
 * test de chaîne bon marché, pour ne jamais ralentir l'appli. */
(function () {
  'use strict';
  if (window.__tvxHook) return;            // une seule fois par page
  window.__tvxHook = true;
  var TVXParse = window.TVXParse;
  if (!TVXParse) return;                    // parse.js absent : on ne touche à rien

  var Natif = window.WebSocket;
  if (typeof Natif !== 'function') return;

  var stores = {};        // env → TVXParse.Store, le temps de la page
  var publies = {};       // env|id → 1 : les trades déjà publiés
  var sigs = {};          // env → signature des comptes et des soldes publiés
  var plans = {};         // env → publication prévue
  var complets = {};      // env → heure de la dernière publication complète
  var TOUT_MS = 60000;    // une publication complète par minute

  // Un préfiltre : on n'analyse que les trames qui portent nos entités.
  function utile(s) {
    if (s.charAt(0) !== 'a') return false;
    return s.indexOf('"fillPair') >= 0 || s.indexOf('"fills"') >= 0 ||
           s.indexOf('"e":"props"') >= 0 || s.indexOf('"users"') >= 0 ||
           s.indexOf('"entityType"') >= 0;
  }

  function publier(env) {
    plans[env] = 0;
    var st = stores[env]; if (!st) return;
    var rows, cpt, sld;
    try { rows = TVXParse.rows(st, env); cpt = TVXParse.comptes(st, env); sld = TVXParse.soldes(st); } catch (e) { return; }
    var maintenant = Date.now(), complet = maintenant - (complets[env] || 0) >= TOUT_MS;
    var sig = JSON.stringify([cpt, sld]);
    var neuf = complet ? rows : rows.filter(function (r) { return !publies[env + '|' + r.id]; });
    if (!complet && !neuf.length && sig === sigs[env]) return;   // rien de neuf
    neuf.forEach(function (r) { publies[env + '|' + r.id] = 1; });
    sigs[env] = sig;
    if (complet) complets[env] = maintenant;
    try {
      window.postMessage({ __tvx: 1, dir: 'hook', v: 2, env: env, rows: neuf, comptes: cpt, soldes: sld, complet: complet }, window.location.origin);
    } catch (e) {}
  }
  function bientot(env, ms) {
    if (!plans[env]) plans[env] = setTimeout(function () { publier(env); }, ms);
  }

  function surSocket(sock, url) {
    var env = TVXParse.envDeUrl(url);
    if (!env) return;                       // ni md, ni replay, ni tryit, ni risk-monitor
    if (!stores[env]) stores[env] = new TVXParse.Store();
    try {
      sock.addEventListener('message', function (ev) {
        var data = ev && ev.data;
        if (typeof data !== 'string') return;
        if (!utile(data)) {
          // Un battement (« h ») ou une trame sans nos entités : une fois par minute, tout repart.
          if (Date.now() - (complets[env] || 0) >= TOUT_MS) bientot(env, 0);
          return;
        }
        // Hors du chemin de l'ordre : l'appli reste prioritaire.
        setTimeout(function () {
          var events;
          try { events = TVXParse.frames(data); } catch (e) { return; }
          if (!events || !events.length) return;
          try { stores[env].ingest(events); } catch (e) { return; }
          bientot(env, 250);                // une rafale d'exécutions ne fait qu'une publication
        }, 0);
      }, { passive: true });
    } catch (e) {}
  }

  // Un Proxy sur le constructeur : on rend TOUJOURS l'instance native, telle
  // quelle. Tout le reste est dans un try/catch — en cas d'échec, on ne fait
  // rien, l'appli se connecte normalement.
  function enveloppe() {
    try {
      window.WebSocket = new Proxy(Natif, {
        construct: function (Cible, args) {
          var sock = new Cible(args[0], args[1]);
          try { surSocket(sock, args[0]); } catch (e) {}
          return sock;
        }
      });
      // Les constantes et le prototype restent ceux du natif (le Proxy les relaie).
    } catch (e) {
      window.WebSocket = Natif;             // au moindre doute, on remet l'original
    }
  }
  enveloppe();
})();
