/* Le crochet, dans la page de trading (monde principal), à document_start.
 *
 * Il enveloppe window.WebSocket pour ÉCOUTER, en lecture seule, le flux que
 * l'appli Tradovate reçoit déjà. Il ne touche jamais à ce que l'appli ENVOIE
 * (la trame « authorize » y porte le jeton en clair), ni au stockage de session,
 * ni aux en-têtes. Il ne rejoue aucune requête. C'est ce qui permet de dire
 * honnêtement : « nous ne voyons jamais ton mot de passe ni ton jeton ».
 *
 * Les trames reconnues sont analysées par parse.js (chargé juste avant, même
 * monde), filtrées, et passées au pont isolé par window.postMessage. Le travail
 * est repoussé hors du fil des ordres (setTimeout 0) et précédé d'un test de
 * chaîne bon marché, pour ne jamais ralentir l'appli. */
(function () {
  'use strict';
  if (window.__tvxHook) return;            // une seule fois par page
  window.__tvxHook = true;
  var TVXParse = window.TVXParse;
  if (!TVXParse) return;                    // parse.js absent : on ne touche à rien

  var Natif = window.WebSocket;
  if (typeof Natif !== 'function') return;

  // Un préfiltre : on n'analyse que les trames qui portent nos entités.
  function utile(s) {
    if (typeof s !== 'string' || s.charAt(0) !== 'a') return false;
    return s.indexOf('"fillPair') >= 0 || s.indexOf('"fills"') >= 0 ||
           s.indexOf('"e":"props"') >= 0 || s.indexOf('"users"') >= 0 ||
           s.indexOf('"entityType"') >= 0;
  }

  function surSocket(sock, url) {
    var env = TVXParse.envDeUrl(url);
    if (!env) return;                       // ni md, ni replay, ni tryit, ni risk-monitor
    try {
      sock.addEventListener('message', function (ev) {
        var data = ev && ev.data;
        if (typeof data !== 'string' || !utile(data)) return;
        // Hors du chemin de l'ordre : l'appli reste prioritaire.
        setTimeout(function () {
          var events;
          try { events = TVXParse.frames(data); } catch (e) { return; }
          if (!events || !events.length) return;
          try {
            window.postMessage({ __tvx: 1, dir: 'hook', env: env, events: events }, window.location.origin);
          } catch (e) {}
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
