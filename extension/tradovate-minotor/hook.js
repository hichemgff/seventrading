/* Le crochet, dans la page de trading (monde principal), à document_start.
 *
 * Il enveloppe window.WebSocket pour ÉCOUTER, en lecture seule, le flux que
 * l'appli Tradovate reçoit déjà. Il ne touche jamais à ce que l'appli ENVOIE
 * (la trame « authorize » y porte le jeton en clair), ni au stockage de session,
 * ni aux en-têtes. Il ne rejoue aucune requête de l'appli. C'est ce qui permet de
 * dire honnêtement : « nous ne voyons jamais ton mot de passe ni ton jeton ».
 *
 * Une seule demande de notre fait (0.6) : pour un compte que le trader a relié à
 * Minotor, une fois, l'historique de son solde (« cashBalanceLog/deps », une
 * lecture) sur la socket que l'appli a déjà ouverte et authentifiée — sans lire
 * ni porter le jeton : la socket l'a déjà. Minotor en fait les séances passées
 * du compte (le P&L de chaque jour, frais compris) dès la liaison. Jamais un
 * ordre, jamais une écriture.
 *
 * Le magasin des entités vit ICI, le temps de la page : le service worker de
 * l'extension, lui, est endormi par Chrome après 30 s sans activité (Manifest V3)
 * et perdrait tout ce qu'il a en mémoire — le trade suivant, privé de son contrat
 * ou de son ordre, ne sortirait plus. On ne publie donc que des trades déjà
 * calculés (parse.js : la paire d'exécutions, son contrat, la valeur du point),
 * la liste des comptes, les soldes du jour (P&L réalisé, solde du compte) et les
 * positions ouvertes (l'horloge de la position du Mode Trading) ; jamais les trames
 * elles-mêmes.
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
  var socks = {};         // env → la socket de trading de la page (pour la seule demande de l'historique du solde)

  // Un préfiltre : on n'analyse que les trames qui portent nos entités.
  function utile(s) {
    if (s.charAt(0) !== 'a') return false;
    return s.indexOf('"fillPair') >= 0 || s.indexOf('"fills"') >= 0 ||
           s.indexOf('"e":"props"') >= 0 || s.indexOf('"users"') >= 0 ||
           s.indexOf('"entityType"') >= 0 || s.indexOf('"positions"') >= 0;
  }

  function publier(env) {
    plans[env] = 0;
    var st = stores[env]; if (!st) return;
    demander(env);                          // l'historique du solde d'un compte relié, si la socket le connaît maintenant
    var rows, cpt, sld, pos;
    try { rows = TVXParse.rows(st, env); cpt = TVXParse.comptes(st, env); sld = TVXParse.soldes(st); pos = TVXParse.positions ? TVXParse.positions(st, env) : []; } catch (e) { return; }
    var maintenant = Date.now(), complet = maintenant - (complets[env] || 0) >= TOUT_MS;
    var sig = JSON.stringify([cpt, sld, pos]);
    var neuf = complet ? rows : rows.filter(function (r) { return !publies[env + '|' + r.id]; });
    if (!complet && !neuf.length && sig === sigs[env]) return;   // rien de neuf
    neuf.forEach(function (r) { publies[env + '|' + r.id] = 1; });
    sigs[env] = sig;
    if (complet) complets[env] = maintenant;
    try {
      window.postMessage({ __tvx: 1, dir: 'hook', v: 2, env: env, rows: neuf, comptes: cpt, soldes: sld, positions: pos, complet: complet }, window.location.origin);
    } catch (e) {}
  }
  function bientot(env, ms) {
    if (!plans[env]) plans[env] = setTimeout(function () { publier(env); }, ms);
  }

  function surSocket(sock, url) {
    var env = TVXParse.envDeUrl(url);
    if (!env) return;                       // ni md, ni replay, ni tryit, ni risk-monitor
    if (!stores[env]) stores[env] = new TVXParse.Store();
    socks[env] = sock;
    try {
      sock.addEventListener('message', function (ev) {
        var data = ev && ev.data;
        if (typeof data !== 'string') return;
        // La réponse à notre demande de l'historique du solde (un id à nous, jamais celui d'une requête de l'appli).
        if (nAttente && data.indexOf('"i":' + RID_PFX) >= 0) setTimeout(function () { lireReponses(env, data); }, 0);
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

  /* ── L'historique du solde d'un compte relié (0.6) ──
   *
   * Le pont (bridge.js) nous donne les comptes reliés à Minotor dont l'historique
   * n'est pas encore là. Pour chacun, une fois par page, dès que l'instantané de
   * la socket le connaît (elle est donc authentifiée), on envoie sur cette socket
   * « cashBalanceLog/deps » : les mouvements du solde du compte (les trades payés,
   * les commissions, l'argent sorti). Nos requêtes ont des ids à part (97…), que
   * l'appli ne connaît pas ; on n'en publie que la réduction de parse.js
   * (journalSolde) et un diagnostic sans montant. */
  var RID_PFX = '97';
  var rid = 970000000 + Math.floor(Math.random() * 90000) * 100;
  var voulus = {};        // env|id → 1 : les comptes dont Minotor attend l'historique du solde
  var demandes = {};      // env|id → 1 : déjà demandé pendant cette page
  var attente = {};       // id de requête → {env, id}
  var nAttente = 0;
  function demander(env) {
    var sock = socks[env], st = stores[env];
    if (!sock || sock.readyState !== 1 || !st) return;
    Object.keys(voulus).forEach(function (k) {
      var i = k.indexOf('|'), e = k.slice(0, i), id = k.slice(i + 1);
      if (e !== env || demandes[k] || !st.account[id]) return;   // pas encore dans l'instantané : la socket n'est pas prête
      demandes[k] = 1;
      var r = ++rid;
      attente[r] = { env: env, id: id }; nAttente++;
      try { sock.send('cashBalanceLog/deps\n' + r + '\nmasterid=' + id + '\n'); }
      catch (x) { delete attente[r]; nAttente--; demandes[k] = 0; }
      // Sans réponse en une minute, on n'attend plus (la page suivante redemandera).
      setTimeout(function () { if (attente[r]) { delete attente[r]; nAttente--; } }, 60000);
    });
  }
  function lireReponses(env, data) {
    var L = TVXParse.reponses(data, function (i) { return !!attente[i]; });
    L.forEach(function (x) {
      var q = attente[x.i]; if (!q) return;
      delete attente[x.i]; nAttente--;
      var s = Number(x.s) || 0, liste = s === 200 ? TVXParse.journalSolde(x.d) : null;
      var diag = TVXParse.diagSolde(x.d);
      try {
        window.postMessage({ __tvx: 1, dir: 'hook', v: 2, cbl: { env: q.env, cid: Number(q.id) || q.id, s: s, liste: liste, diag: diag } }, window.location.origin);
      } catch (e) {}
    });
  }
  // Le pont : {__tvx:1, dir:'pont', type:'demandes', liste:['demo|123', …]}.
  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.__tvx !== 1 || d.dir !== 'pont' || d.type !== 'demandes' || !Array.isArray(d.liste)) return;
    voulus = {};
    d.liste.forEach(function (k) { if (typeof k === 'string' && /^(demo|live)\|[^|]+$/.test(k)) voulus[k] = 1; });
    Object.keys(socks).forEach(demander);
  }, false);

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
