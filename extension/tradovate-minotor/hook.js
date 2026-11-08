/* Le crochet, dans la page de trading (monde principal), à document_start.
 *
 * Il enveloppe window.WebSocket pour ÉCOUTER, en lecture seule, le flux que
 * l'appli Tradovate reçoit déjà. Il ne touche jamais à ce que l'appli ENVOIE
 * (la trame « authorize » y porte le jeton en clair), ni au stockage de session,
 * ni aux en-têtes. Il ne rejoue aucune requête de l'appli. C'est ce qui permet de
 * dire honnêtement : « nous ne voyons jamais ton mot de passe ni ton jeton ».
 *
 * Nos seules demandes (0.6, 0.7) : pour un compte que le trader a relié à
 * Minotor, une fois, son historique (les mouvements et les soldes de son compte,
 * ses ordres, ses exécutions et leurs paires : des lectures) sur la socket que
 * l'appli a déjà ouverte et authentifiée — sans lire ni porter le jeton : la
 * socket l'a déjà. Minotor en fait les séances passées du compte dès la
 * liaison. Jamais un ordre, jamais une écriture.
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

  /* ── L'historique d'un compte relié (0.6, élargi en 0.7) ──
   *
   * Le pont (bridge.js) nous donne les comptes reliés à Minotor dont l'historique
   * n'est pas encore là. Pour chacun, une fois par page, dès que l'instantané de
   * la socket le connaît (elle est donc authentifiée), on lui demande sur cette
   * socket — en lecture seule, jamais le jeton — :
   *   cashBalanceLog/deps : les mouvements de son solde (0.6) ;
   *   cashBalance/deps    : ses soldes jour par jour (0.7) ;
   *   order/deps          : ses ordres (0.7 : ils disent à quel compte va une exécution) ;
   * et, une fois par page pour tous les comptes : fill/list et fillPair/list (ses
   * exécutions et leurs paires), puis contract/items pour les contrats inconnus.
   * 0.7 (8 novembre 2026) : le premier essai réel (le live Take Profit Trader de
   * l'utilisateur) n'a donné qu'une ligne « NewSession » dans les mouvements du
   * solde ; on demande donc toutes les sources à la fois. Les exécutions, leurs
   * paires, les ordres et les contrats passés entrent dans le magasin comme ceux
   * du jour : rows() en fait des trades, publiés comme d'habitude (mêmes
   * identifiants que le relevé : jamais de doublon). Le reste part à Minotor
   * réduit, avec ce que chaque source a donné (etendue : le code, le nombre de
   * lignes du compte, la première et la dernière journée — jamais un montant).
   * Nos requêtes ont des ids à part (97…), que l'appli ne connaît pas. */
  var RID_PFX = '97';
  var rid = 970000000 + Math.floor(Math.random() * 90000) * 100;
  var voulus = {};        // env|id → 1 : les comptes dont Minotor attend l'historique
  var demandes = {};      // env|id → 1 : déjà demandé pendant cette page
  var listes = {};        // env → 1 : fill/list et fillPair/list déjà demandés pendant cette page
  var attente = {};       // id de requête → {S (la sonde), cle}
  var nAttente = 0;
  function demander(env) {
    var sock = socks[env], st = stores[env];
    if (!sock || sock.readyState !== 1 || !st) return;
    var ids = [];
    Object.keys(voulus).forEach(function (k) {
      var i = k.indexOf('|'), e = k.slice(0, i), id = k.slice(i + 1);
      if (e !== env || demandes[k] || !st.account[id]) return;   // pas encore dans l'instantané : la socket n'est pas prête
      demandes[k] = 1; ids.push(id);
    });
    if (!ids.length) return;
    var S = { env: env, sock: sock, ids: ids, att: 0, res: {}, fini: false, contrats: false, listes: !listes[env] };
    ids.forEach(function (id) {
      envoyer(S, 'cbl|' + id, 'cashBalanceLog/deps', 'masterid=' + id);
      envoyer(S, 'cb|' + id, 'cashBalance/deps', 'masterid=' + id);
      envoyer(S, 'ord|' + id, 'order/deps', 'masterid=' + id);
    });
    if (S.listes) { listes[env] = 1; envoyer(S, 'fill', 'fill/list', ''); envoyer(S, 'fillPair', 'fillPair/list', ''); }
    setTimeout(function () { finir(S); }, 30000);      // une source muette n'empêche pas les autres
  }
  function envoyer(S, cle, ep, q) {
    var r = ++rid;
    attente[r] = { S: S, cle: cle }; nAttente++; S.att++;
    try { S.sock.send(ep + '\n' + r + '\n' + q + '\n'); }
    catch (x) { delete attente[r]; nAttente--; S.att--; S.res[cle] = { s: -1 }; }
    setTimeout(function () { if (attente[r]) { delete attente[r]; nAttente--; } }, 60000);
  }
  // Ce qui entre dans le magasin (comme le flux du jour) : les exécutions, leurs paires, les ordres, les contrats.
  var TYPE_DE = { fill: 'fill', fillPair: 'fillPair', ord: 'order', contrats: 'contract' };
  function lireReponses(env, data) {
    var L = TVXParse.reponses(data, function (i) { return !!attente[i]; });
    L.forEach(function (x) {
      var q = attente[x.i]; if (!q) return;
      delete attente[x.i]; nAttente--;
      var S = q.S, s = Number(x.s) || 0, t = TYPE_DE[q.cle.split('|')[0]];
      S.res[q.cle] = { s: s, d: x.d };
      if (t && s === 200 && Array.isArray(x.d)) {
        try { stores[S.env].ingest(x.d.map(function (e) { return { t: t, ev: 'Created', e: e }; })); } catch (e) {}
        bientot(S.env, 250);
      }
      S.att--;
      contratsManquants(S);
      if (S.att <= 0) finir(S);
    });
  }
  // Les contrats des exécutions passées que le magasin ne connaît pas encore (rows() attend leur nom).
  function contratsManquants(S) {
    if (S.contrats || !S.res.fill || S.res.fill.s !== 200 || !Array.isArray(S.res.fill.d)) return;
    var st = stores[S.env], vu = {}, ids = [];
    S.res.fill.d.forEach(function (f) { var c = f && f.contractId; if (c != null && !st.contract[c] && !vu[c]) { vu[c] = 1; ids.push(c); } });
    S.contrats = true;
    if (ids.length) envoyer(S, 'contrats', 'contract/items', 'ids=' + ids.slice(0, 200).join(','));
  }
  function finir(S) {
    if (S.fini) return;
    S.fini = true;
    var st = stores[S.env];
    try { publier(S.env); } catch (e) {}
    S.ids.forEach(function (id) {
      // Tradovate n'a rien répondu pour ce compte : rien n'est publié (la page suivante redemandera).
      if (!S.res['cbl|' + id] && !S.res['cb|' + id] && !S.res['ord|' + id]) return;
      var cbl = S.res['cbl|' + id] || { s: 0 }, cb = S.res['cb|' + id];
      var src = {
        mouvements: TVXParse.etendue('cbl', S.res['cbl|' + id], st, id),
        soldes: TVXParse.etendue('cb', cb, st, id),
        ordres: TVXParse.etendue('order', S.res['ord|' + id], st, id),
        executions: TVXParse.etendue('fill', S.res.fill, st, id),
        trades: TVXParse.etendue('fillPair', S.res.fillPair, st, id)
      };
      var o = { env: S.env, cid: Number(id) || id, s: Number(cbl.s) || 0,
        liste: cbl.s === 200 ? TVXParse.journalSolde(cbl.d) : null, diag: TVXParse.diagSolde(cbl.d),
        cbh: cb && cb.s === 200 ? TVXParse.soldesHisto(cb.d, id) : null, src: src };
      try { window.postMessage({ __tvx: 1, dir: 'hook', v: 2, cbl: o }, window.location.origin); } catch (e) {}
    });
    S.res = {};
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
