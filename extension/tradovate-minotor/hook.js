/* Le crochet, dans la page de trading (monde principal), à document_start.
 *
 * Il enveloppe window.WebSocket pour ÉCOUTER, en lecture seule, le flux que
 * l'appli Tradovate reçoit déjà. Il ne touche jamais à ce que l'appli ENVOIE
 * (la trame « authorize » y porte le jeton en clair), ni au stockage de session,
 * ni aux en-têtes. Il n'envoie aucune requête et ne rejoue aucune de celles de
 * l'appli. C'est ce qui permet de dire honnêtement : « nous ne voyons jamais ton
 * mot de passe ni ton jeton ».
 *
 * (0.6 et 0.7, le 8 novembre 2026, lui faisaient demander l'historique d'un compte
 * relié sur la socket de l'appli ; le vrai compte de l'utilisateur a montré que
 * Tradovate n'y donne que la séance en cours : la 0.8 ne demande plus rien.)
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

  // 0.10.4 : le crochet tourne aussi dans les cadres (about:blank y a une origine « null ») : il se parle à lui-même.
  var CIBLE = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
  var Natif = window.WebSocket;
  if (typeof Natif !== 'function') return;

  var stores = {};        // env → TVXParse.Store, le temps de la page
  var publies = {};       // env|id → 1 : les trades déjà publiés
  var sigs = {};          // env → signature des comptes et des soldes publiés
  var plans = {};         // env → publication prévue
  var complets = {};      // env → heure de la dernière publication complète
  var TOUT_MS = 60000;    // une publication complète par minute

  // Un préfiltre : on n'analyse que les trames qui portent des données — un événement (« props ») ou la réponse réussie d'une
  // requête de l'appli (« "s":200 »). 0.10 : avant, il exigeait aussi certains mots (users, fills, positions…) ; or l'appli
  // reçoit son instantané en morceaux (splitResponses) et ses contrats un par un (contract/find) : le morceau des ordres
  // (le compte de chaque exécution) et celui des contrats (le symbole) étaient jetés, et aucun trade du jour ne sortait.
  function utile(s) {
    if (s.charAt(0) !== 'a') return false;
    return s.indexOf('"e":"props"') >= 0 || s.indexOf('"s":200') >= 0 || s.indexOf('"entityType"') >= 0 ||
           s.indexOf('"fillPair') >= 0 || s.indexOf('"fills"') >= 0 || s.indexOf('"users"') >= 0;
  }
  var relances = {};      // env → la publication qui suit une exécution, le temps que le secours apparie (parse.js)

  function publier(env) {
    plans[env] = 0;
    var st = stores[env]; if (!st) return;
    var rows, cpt, sld, pos, dg = null;
    try { rows = TVXParse.rows(st, env); cpt = TVXParse.comptes(st, env); sld = TVXParse.soldes(st); pos = TVXParse.positions ? TVXParse.positions(st, env) : []; } catch (e) { return; }
    try { dg = TVXParse.diag ? TVXParse.diag(st, env) : null; } catch (e) { dg = null; }
    var maintenant = Date.now(), complet = maintenant - (complets[env] || 0) >= TOUT_MS;
    var dgSig = dg ? [dg.exec, dg.paires, dg.trades, dg.attente, dg.contrat, dg.compte, dg.position, dg.incomplet] : null;
    var sig = JSON.stringify([cpt, sld, pos, dgSig]);
    // Chaque minute, tout repart (le worker reprend ce qu'il aurait manqué) — sauf l'historique de plus de trois jours, déjà
    // parti une fois (0.7 : des centaines de trades passés ne repartent pas chaque minute).
    var recent = maintenant - 3 * 864e5;
    var neuf = complet ? rows.filter(function (r) { return !publies[env + '|' + r.id] || (r.ts || r.tb || 0) >= recent; })
      : rows.filter(function (r) { return !publies[env + '|' + r.id]; });
    if (!complet && !neuf.length && sig === sigs[env]) return;   // rien de neuf
    neuf.forEach(function (r) { publies[env + '|' + r.id] = 1; });
    sigs[env] = sig;
    if (complet) complets[env] = maintenant;
    try {
      window.postMessage({ __tvx: 1, dir: 'hook', v: 2, env: env, rows: neuf, comptes: cpt, soldes: sld, positions: pos, diag: dg, complet: complet }, CIBLE);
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
          // une exécution : on republie quand le secours a pu l'apparier (si Tradovate ne donne pas la paire)
          if (events.some(function (x) { return x.t === 'fill'; })) {
            clearTimeout(relances[env]);
            relances[env] = setTimeout(function () { publier(env); }, (TVXParse.SECOURS_MS || 8000) + 600);
          }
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
  // 0.10.4 (9 novembre 2026 : « ça ne récupère pas les autres jours » — Minotor n'avait jamais reçu un seul relevé) : le serveur
  // des rapports n'est plus attendu sous le seul nom rpt-live / rpt-demo ; l'environnement se lit dans son nom (live, demo), sinon
  // c'est celui des sockets de trading de la page.
  function envRpt(url) {
    try {
      var h = new URL(url, window.location.href).host;
      if (/live/i.test(h)) return 'live';
      if (/demo/i.test(h)) return 'demo';
    } catch (e) {}
    var E = Object.keys(stores);
    return E.length === 1 ? E[0] : (E.indexOf('live') >= 0 ? 'live' : (E[0] || ''));
  }
  // Une requête de rapport de Tradovate (requestreport, ou une adresse /reports/).
  function estRapport(u) { return /requestreport|\/reports?\//i.test(String(u || '')); }
  // Le nom du compte, lu dans le corps de la requête (jamais dans les en-têtes) ; '' s'il n'y est pas. Le relevé lui-même dira
  // s'il est le bon (son tableau des trades) : un autre relevé n'en a pas.
  function lireCorps(body) {
    if (body == null) return null;
    if (typeof body === 'string') { try { return JSON.parse(body); } catch (e) { try { var q = {}; new URLSearchParams(body).forEach(function (v, k) { q[k] = v; }); return q; } catch (_) { return null; } } }
    if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) { var o = {}; body.forEach(function (v, k) { o[k] = v; }); return o; }
    return typeof body === 'object' ? body : null;
  }
  function comptePerf(body) {
    try {
      var o = lireCorps(body); if (!o) return '';
      var p = (Array.isArray(o.params) ? o.params : []).filter(function (x) { return x && /account/i.test(String(x.name || '')); })[0];
      var v = p && p.value != null ? p.value : (o.account != null ? o.account : (o.accountName != null ? o.accountName : o.accountId));
      return v != null && typeof v !== 'object' ? String(v) : '';
    } catch (e) { return ''; }
  }
  function nomRapport(body) {
    try { var o = lireCorps(body); return o ? String(o.name || o.reportName || o.report || '').slice(0, 40) : ''; } catch (e) { return ''; }
  }
  // Le texte du relevé dans une réponse JSON : un tableau HTML ou un CSV, où qu'il soit (quatre niveaux) ; une liste d'objets
  // aux champs d'un trade aller-retour devient un CSV.
  function texteRelevé(j, k) {
    if (k > 4 || j == null) return null;
    if (typeof j === 'string') return (/<t[dh][\s>]/i.test(j) || j.indexOf('buyFillId') >= 0) ? j : null;
    if (Array.isArray(j)) {
      if (j.length && j[0] && typeof j[0] === 'object' && 'buyPrice' in j[0] && 'sellPrice' in j[0]) {
        var C = ['symbol', 'qty', 'buyPrice', 'sellPrice', 'pnl', 'boughtTimestamp', 'soldTimestamp', 'buyFillId', 'sellFillId'];
        return [C.join(',')].concat(j.map(function (r) { return C.map(function (c) { return r[c] == null ? '' : '"' + String(r[c]).replace(/"/g, '""') + '"'; }).join(','); })).join('\n');
      }
      for (var i = 0; i < j.length && i < 50; i++) { var t = texteRelevé(j[i], k + 1); if (t) return t; }
      return null;
    }
    if (typeof j === 'object') { var ks = Object.keys(j); for (var x = 0; x < ks.length; x++) { var u = texteRelevé(j[ks[x]], k + 1); if (u) return u; } }
    return null;
  }
  // Ce que l'extension a vu d'une réponse de rapport (pour Mon profil dans Minotor) : jamais le contenu, seulement sa forme.
  function noterRapport(u, statut, corps, texte, forme, n) {
    var h = '', ch = '', cles = [];
    try { var U = new URL(u, window.location.href); h = U.host; ch = U.pathname.slice(0, 60); } catch (e) {}
    try { if (forme === 'json') cles = Object.keys(JSON.parse(texte) || {}).slice(0, 8); } catch (e) {}
    try { window.postMessage({ __tvx: 1, dir: 'hook', v: 2, reldiag: { at: Date.now(), hote: h, chemin: ch, statut: statut, nom: nomRapport(corps), compte: comptePerf(corps), forme: forme, n: n, cles: cles, taille: String(texte || '').length } }, CIBLE); } catch (e) {}
  }
  function publierHisto(env, compte, texte, u, statut, corps) {
    if (typeof texte !== 'string') return;
    var csv = texte, vue = 0, res = null, forme = 'autre';
    var c0 = csv.replace(/^\s+/, '').charAt(0);
    if (c0 === '{' || c0 === '[') { forme = 'json'; try { csv = texteRelevé(JSON.parse(csv), 0) || ''; } catch (e) { csv = ''; } }
    else if (/<t[dh][\s>]/i.test(csv)) forme = 'html';
    else if (csv.indexOf('buyFillId') >= 0) forme = 'csv';
    // 0.8 : le relevé vu par « Aller » arrive en HTML — on en lit le tableau des trades (jamais un script : DOMParser
    // n'exécute rien), mis au format CSV que Minotor sait lire. C'est le geste que fait le trader (8 novembre 2026 :
    // « il faut aller dans Rapports, choisir la date ou une plage personnalisée et cliquer sur Aller »). 0.9 : et son bloc
    // ALL TRADES (les frais réels, que Minotor met à la place du barème).
    if (csv && csv.indexOf('buyFillId') < 0 && /<t[dh][\s>]/i.test(csv)) {
      var lignes = lignesHtml(csv);
      csv = TVXParse.tableauPerf(lignes); res = TVXParse.resumePerf(lignes); vue = 1;
    }
    var n = csv ? Math.max(0, csv.split('\n').length - 1) : 0;
    if (!csv || csv.indexOf('buyFillId') < 0) n = 0;
    noterRapport(u, statut, corps, texte, forme, n);
    if (!env || !csv || csv.indexOf('buyFillId') < 0) return;      // pas un relevé Performance aller-retour
    var emp = env + '|' + (compte || '') + '|' + csv.length + '|' + csv.slice(0, 80) + '|' + csv.slice(-80) + '|' + JSON.stringify(res);
    if (histoVus[emp]) return; histoVus[emp] = 1;
    try { window.postMessage({ __tvx: 1, dir: 'hook', v: 2, histo: { env: env, compte: compte || '', csv: csv, vue: vue, res: res } }, CIBLE); } catch (e) {}
  }
  // Les lignes des tableaux d'une page HTML : une liste de cellules (texte) par ligne.
  function lignesHtml(html) {
    try {
      var doc = new DOMParser().parseFromString(html, 'text/html'), out = [];
      var trs = doc.querySelectorAll('tr');
      for (var i = 0; i < trs.length; i++) {
        var c = [], cs = trs[i].querySelectorAll('th,td');
        for (var k = 0; k < cs.length; k++) c.push(String(cs[k].textContent || '').replace(/\s+/g, ' ').trim());
        if (c.length) out.push(c);
      }
      return out;
    } catch (e) { return []; }
  }

  function enveloppeHttp() {
    // XHR : l'appli Tradovate passe par superagent, donc par XMLHttpRequest.
    try {
      var O = XMLHttpRequest.prototype.open, S = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.open = function (m, u) { try { this.__tvxUrl = u; } catch (e) {} return O.apply(this, arguments); };
      XMLHttpRequest.prototype.send = function (b) {
        try {
          var u = this.__tvxUrl;
          if (u && estRapport(u)) {
            var corps = b;
            this.addEventListener('load', function () {
              try {
                var self = this, st = this.status;
                if (st !== 200) { noterRapport(u, st, corps, '', 'erreur', 0); return; }
                var txt = (self.responseType === '' || self.responseType === 'text') ? self.responseText : (typeof self.response === 'string' ? self.response : JSON.stringify(self.response));
                setTimeout(function () { publierHisto(envRpt(u), comptePerf(corps), txt, u, st, corps); }, 0);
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
            if (u && estRapport(u)) {
              var cf = init && init.body;
              p.then(function (res) {
                try { if (!res.ok) { noterRapport(u, res.status, cf, '', 'erreur', 0); return; } res.clone().text().then(function (txt) { publierHisto(envRpt(u), comptePerf(cf), txt, u, res.status, cf); }); } catch (e) {}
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
