/* Le crochet, dans la page de trading (monde principal), à document_start.
 *
 * Il enveloppe window.WebSocket pour ÉCOUTER, en lecture seule, le flux que
 * l'appli Tradovate reçoit déjà. Il ne touche jamais à ce que l'appli ENVOIE
 * (la trame « authorize » y porte le jeton en clair), ni au stockage de session,
 * ni aux en-têtes. Il ne rejoue aucune requête. C'est ce qui permet de dire
 * honnêtement : « nous ne voyons jamais ton mot de passe ni ton jeton ».
 * Une seule chose part de lui : à la liaison d'un compte dans Minotor, une
 * demande de son relevé « Performance » (lecture seule), sur la connexion déjà
 * ouverte par l'appli — voir « L'historique demandé à la liaison ».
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

  /* ── L'historique demandé à la liaison (choix du trader, 18 octobre 2026 : « voie 2 ») ──
   *
   * Pour un compte que le trader vient de relier dans Minotor, on demande UNE fois
   * son relevé « Performance » (tout l'historique) à Tradovate, par la connexion
   * que l'appli a déjà ouverte et authentifiée. On ne lit ni n'envoie jamais le
   * jeton : on écrit seulement une demande de relevé sur cette connexion, au
   * format des requêtes de Tradovate (« point d'accès \n id \n \n corps »).
   * Une seule demande est permise : reports/requestreport, relevé « Performance »,
   * en lecture seule. La réponse (le CSV) suit le même chemin que le relevé que le
   * trader ouvre lui-même ; un refus est dit au trader (popup et Minotor). */
  var socks = {};         // env → la connexion authentifiée (elle a livré nos entités)
  var demandes = [];      // [{env, nom, id}] : les comptes dont l'historique est à demander
  var tentes = {};        // env|nom → 1 : une demande par compte et par page
  var enCours = {};       // id de la demande → {env, nom, minuteur}
  var seq = 0;
  var ATTENTE_MS = 45000; // sans réponse au bout de 45 s : on le dit

  function mmjjaaaa(d) { return ('0' + (d.getMonth() + 1)).slice(-2) + '/' + ('0' + d.getDate()).slice(-2) + '/' + d.getFullYear(); }
  function essai(env, nom, ok, statut, n, msg) {
    try { window.postMessage({ __tvx: 1, dir: 'hook', v: 2, essai: { env: env, compte: nom, ok: ok, statut: statut, n: n, msg: msg || '' } }, window.location.origin); } catch (e) {}
  }
  function lancer() {
    demandes.forEach(function (d) {
      if (!d || !d.nom || (d.env !== 'demo' && d.env !== 'live')) return;
      var k = d.env + '|' + d.nom, sock = socks[d.env];
      if (tentes[k] || !sock || sock.readyState !== 1) return;
      tentes[k] = 1;
      var id = 900000000 + (++seq);
      var fin = new Date(), debut = new Date(fin.getTime() - 400 * 864e5);
      var tz = 'America/Chicago';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
      var corps = {
        name: 'Performance',
        params: [
          { name: 'startDate', value: mmjjaaaa(debut) },
          { name: 'endDate', value: mmjjaaaa(fin) },
          { name: 'account', value: d.nom }
        ],
        representationType: 'csv',
        timezone: tz
      };
      enCours[id] = { env: d.env, nom: d.nom, minuteur: setTimeout(function () {
        if (!enCours[id]) return;
        delete enCours[id];
        essai(d.env, d.nom, false, null, 0, 'Pas de réponse de Tradovate');
      }, ATTENTE_MS) };
      try { sock.send('reports/requestreport\n' + id + '\n\n' + JSON.stringify(corps)); }
      catch (e) { clearTimeout(enCours[id].minuteur); delete enCours[id]; essai(d.env, d.nom, false, null, 0, 'Envoi impossible'); }
    });
  }
  // La réponse à une de nos demandes : a[{"s":200,"i":id,"d":…}].
  function reponse(data) {
    var ids = Object.keys(enCours);
    if (!ids.length || data.charAt(0) !== 'a') return;
    var vise = ids.filter(function (id) { return data.indexOf('"i":' + id) >= 0; });
    if (!vise.length) return;
    var arr; try { arr = JSON.parse(data.slice(1)); } catch (e) { return; }
    (Array.isArray(arr) ? arr : []).forEach(function (it) {
      if (!it || it.i == null) return;
      var r = enCours[String(it.i)]; if (!r) return;
      clearTimeout(r.minuteur); delete enCours[String(it.i)];
      var d = it.d, csv = typeof d === 'string' ? d : (d && typeof d.data === 'string' ? d.data : '');
      if (it.s === 200 && csv && csv.indexOf('buyFillId') >= 0) {
        var n = csv.split(/\r?\n/).filter(function (l) { return l.trim(); }).length - 1;
        publierHisto(r.env, r.nom, csv);
        essai(r.env, r.nom, true, 200, Math.max(0, n), '');
      } else {
        var msg = d && (d.errorText || d.errorMessage || d.message) ? String(d.errorText || d.errorMessage || d.message) : (it.s === 200 ? 'Réponse sans relevé' : '');
        essai(r.env, r.nom, false, it.s == null ? null : it.s, 0, msg.slice(0, 160));
      }
    });
  }
  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.__tvx !== 1 || d.dir !== 'bridge' || d.v !== 2 || !Array.isArray(d.demandes)) return;
    demandes = d.demandes.slice(0, 50);
    lancer();
  }, false);

  function surSocket(sock, url) {
    var env = TVXParse.envDeUrl(url);
    if (!env) return;                       // ni md, ni replay, ni tryit, ni risk-monitor
    if (!stores[env]) stores[env] = new TVXParse.Store();
    try {
      sock.addEventListener('message', function (ev) {
        var data = ev && ev.data;
        if (typeof data !== 'string') return;
        try { reponse(data); } catch (e) {}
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
          // Elle livre nos entités : elle est authentifiée, on peut y demander un historique.
          if (socks[env] !== sock) { socks[env] = sock; lancer(); }
          bientot(env, 250);              // une rafale d'exécutions ne fait qu'une publication
        }, 0);
      }, { passive: true });
    } catch (e) {}
  }

  /* ── L'historique : le relevé « Performance » que le trader ouvre dans Tradovate ──
   *
   * Le flux de la socket ne porte que la journée de bourse en cours ; tout
   * l'historique vit derrière le relevé « Performance », que l'appli Tradovate
   * va chercher par HTTP quand le trader ouvre sa page d'historique. On lit, en
   * lecture seule, la RÉPONSE de ce relevé (les trades passés) et le nom du
   * compte dans les PARAMÈTRES de la requête (pour le ranger sur le bon compte).
   * On ne lit JAMAIS l'en-tête Authorization (où passe le jeton), on n'envoie
   * aucune requête : le trader reste le seul à demander son relevé. La page
   * Minotor l'importe par son chemin CSV habituel (mêmes identifiants de paire
   * d'exécutions → jamais de doublon avec le direct ou un CSV). */
  var histoVus = {};      // empreinte → 1 : un même relevé n'est publié qu'une fois
  function envRpt(url) {
    try {
      var h = new URL(url, window.location.href).host;
      if (/(^|[.\/])rpt-live\b/.test(h)) return 'live';
      if (/(^|[.\/])rpt-demo\b/.test(h)) return 'demo';
    } catch (e) {}
    return '';
  }
  // Le nom du compte, lu dans le corps de la requête (jamais dans les en-têtes).
  // null = ce n'est pas le relevé « Performance » (format aller-retour) : on l'ignore.
  function comptePerf(body) {
    try {
      var o = typeof body === 'string' ? JSON.parse(body) : body;
      if (!o || o.name !== 'Performance') return null;
      var p = (o.params || []).filter(function (x) { return x && x.name === 'account'; })[0];
      return p && p.value != null ? String(p.value) : '';
    } catch (e) { return null; }
  }
  function publierHisto(env, compte, texte) {
    if (!env || typeof texte !== 'string') return;
    var csv = texte;
    if (csv.charAt(0) === '{') { try { var j = JSON.parse(csv); if (j && typeof j.data === 'string') csv = j.data; } catch (e) {} }
    if (!csv || csv.indexOf('buyFillId') < 0) return;      // pas un relevé Performance aller-retour
    var emp = env + '|' + (compte || '') + '|' + csv.length + '|' + csv.slice(0, 80);
    if (histoVus[emp]) return; histoVus[emp] = 1;
    try { window.postMessage({ __tvx: 1, dir: 'hook', v: 2, histo: { env: env, compte: compte || '', csv: csv } }, window.location.origin); } catch (e) {}
  }

  function enveloppeHttp() {
    // XHR : l'appli Tradovate passe par superagent, donc par XMLHttpRequest.
    try {
      var O = XMLHttpRequest.prototype.open, S = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.open = function (m, u) { try { this.__tvxUrl = u; } catch (e) {} return O.apply(this, arguments); };
      XMLHttpRequest.prototype.send = function (b) {
        try {
          var u = this.__tvxUrl;
          if (u && String(u).indexOf('requestreport') >= 0) {
            var corps = b;
            this.addEventListener('load', function () {
              try {
                if (this.status !== 200) return;
                var compte = comptePerf(corps);           // null si ce n'est pas le relevé Performance
                if (compte === null) return;              // on ne lit même pas la réponse des autres relevés
                var env = envRpt(u), self = this;
                setTimeout(function () { publierHisto(env, compte, self.responseText); }, 0);
              } catch (e) {}
            }, { passive: true });
          }
        } catch (e) {}
        return S.apply(this, arguments);
      };
    } catch (e) {}
    // fetch : au cas où l'appli y migre un jour.
    try {
      var F = window.fetch;
      if (typeof F === 'function') {
        window.fetch = function (input, init) {
          var u = (input && input.url) || input;
          var p = F.apply(this, arguments);
          try {
            if (u && String(u).indexOf('requestreport') >= 0 && comptePerf(init && init.body) !== null) {
              p.then(function (res) {
                try { res.clone().text().then(function (txt) { publierHisto(envRpt(u), comptePerf(init && init.body), txt); }); } catch (e) {}
              });
            }
          } catch (e) {}
          return p;
        };
      }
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
  enveloppeHttp();
})();
