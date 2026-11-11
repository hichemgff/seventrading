/* Synchro Tradovate — le côté Minotor (outils/tradovate/sync.js, préfixe tvx).
 *
 * Reçoit les trades que l'extension « Minotor pour Tradovate » lit dans l'onglet
 * trader.tradovate.com du trader, et les range dans le carnet du bon compte, par
 * le même chemin que l'import CSV (mêmes id, donc jamais de doublon entre les
 * deux). Rien n'est écrit tant que le trader n'a pas relié l'extension et choisi
 * quel compte Tradovate va vers quel compte Minotor.
 *
 * Transport v1 : par l'onglet Minotor ouvert (postMessage), sans aucun secret,
 * sans écriture extérieure dans Firestore. C'est l'onglet (la page) qui écrit,
 * par saveUserData, avec la fusion entre appareils habituelle.
 *
 * Protocole (voir extension/tradovate-minotor/minotor.js) :
 *   page → ext : {source:'minotor-tvx-page', type:'whois'|'ready'|'ack'}
 *   ext → page : {source:'minotor-tvx-ext',  type:'hello'|'comptes'|'lot'}
 *
 * Réservée au compte de Hichem (demande de l'utilisateur, 31 octobre 2026 : « enlève la synchro tradovate, ça c'est
 * que pour hichemgff@gmail.com ») : tvxAutorise() est vrai seulement quand le membre connecté est hichemgff@gmail.com —
 * et, depuis le 8 novembre 2026 (« aient accès à tout, comme ça on peut tout tester »), l'autre admin aussi : adtAdmin
 * (outils/admin/tout.js) reconnaît les deux, l'adresse Gmail lue sans points ni « +étiquette ».
 * Pour tout autre membre — quoi qu'il ait installé —, rien de la synchro ne tourne ni ne se
 * voit : ni écoute ni poignée de main avec l'extension (elle ne reçoit jamais « ready »), ni panneau, ni bulle, ni
 * notification de la synchro (celles qu'un passage d'avant a laissées dans la cloche partent), ni horloge de la position,
 * ni direct, ni sceau « Vérifiée » (verifiee.js, et chaque module qui les montre, lisent ce même prédicat). Ce qui marche
 * avec le relevé CSV reste à tout le monde.
 */
(function () {
  'use strict';
  var TVX = { ext: false, vus: {}, dernier: 0, demarre: false };
  window.TVX = TVX;

  function on() { try { return localStorage.getItem('jd-tvx-on') !== '0'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem('jd-tvx-on', v ? '1' : '0'); } catch (e) {} }
  // currentUser, currentView, currentAccount sont des « let » d'index.html : des noms globaux, pas des propriétés de window.
  function uid() {
    try { if (typeof currentUser !== 'undefined' && currentUser && currentUser.uid) return currentUser.uid; } catch (e) {}
    return (window.currentUser && window.currentUser.uid) || '';
  }

  /* ── Qui a la synchro : le compte de Hichem, et les deux admins (adtAdmin, outils/admin/tout.js : retiré, Hichem seul) ── */
  var TVX_EMAILS = ['hichemgff@gmail.com'];
  // L'adresse du membre connecté, en minuscules et sans espaces ('' tant que personne n'est connecté). Le « let
  // currentUser » d'index.html, jamais window.currentUser : une propriété posée sur window ne donne pas la synchro.
  function tvxEmail() {
    var e = '';
    try { if (typeof currentUser !== 'undefined' && currentUser && currentUser.email) e = currentUser.email; } catch (_) {}
    return String(e || '').replace(/\s+/g, '').toLowerCase();
  }
  /* 11 novembre 2026 (demande de l'utilisateur : « tu peux donner accès à la synchro Tradovate à tout le monde ») : la synchro et
     tout ce qu'elle nourrit (Mes comptes, séances vérifiées, direct, salle en direct, horloge, payout détecté, nouveau compte) sont
     ouverts à tout membre connecté. Un seul interrupteur : TVX_POUR_TOUS (false = de nouveau réservée à Hichem et aux deux admins) ;
     les tests le posent par window.JD_TVX_TOUS (base.mjs : réservée par défaut, pour garder les scénarios « un membre : rien »). */
  var TVX_POUR_TOUS = true;
  function tvxTous() { return window.JD_TVX_TOUS != null ? !!window.JD_TVX_TOUS : TVX_POUR_TOUS; }
  function tvxAutorise() { var e = tvxEmail(); return !!e && (tvxTous() || TVX_EMAILS.indexOf(e) >= 0 || (typeof adtAdmin === 'function' && adtAdmin(e))); }
  window.tvxAutorise = tvxAutorise;
  // Un membre connecté qui n'a pas la synchro (avant la connexion, on ne sait pas encore qui c'est).
  function horsSynchro() { return !!tvxEmail() && !tvxAutorise(); }

  /* ── La conversion d'une ligne de l'extension au format de tvLire ──
     Une ligne : {id:'buyFillId-sellFillId', sym, q, pa (buyPrice), pv (sellPrice),
     vpp, tb (ms UTC du fill d'achat), ts (ms UTC du fill de vente), td, cnom}.
     On refait exactement ce que tvLire fait d'un relevé CSV : sens par l'ordre
     des horodatages, entrée/sortie, brut = (vente−achat)×qty×valeur du point,
     heures tronquées à la seconde et ramenées au fuseau du compte (data.tvFuseau),
     la date = l'ouverture. Marquée o:'x' (provenance : la synchro en direct ; o:'h' pour l'historique capté — c'est ce
     qui fait une séance « vérifiée », outils/tradovate/verifiee.js). */
  function tvxLocal(ms, tz) {
    var sec = Math.floor(ms / 1000) * 1000;          // tronqué à la seconde, comme tvLire
    var off = (typeof sgDecalage === 'function') ? sgDecalage(sec, tz) : 0;
    var d = new Date(sec + off * 1000);
    var s = d.toISOString();
    return { iso: s.slice(0, 10), hms: s.slice(11, 19), ms: sec };
  }
  function tvDepuisExt(row, tz) {
    tz = tz || ((typeof sgFuseau === 'function') ? sgFuseau() : 'Europe/Paris');
    var tb = tvxLocal(Number(row.tb), tz), ts = tvxLocal(Number(row.ts), tz);
    var pa = Number(row.pa), pv = Number(row.pv), q = Math.abs(Number(row.q) || 0), vpp = Number(row.vpp);
    var long = tb.ms <= ts.ms;
    var ouvre = long ? tb : ts, ferme = long ? ts : tb;
    var brut = Math.round((pv - pa) * q * vpp * 100) / 100;
    return {
      id: String(row.id),
      sym: String(row.sym || ''),
      qty: q, sens: long ? 'L' : 'S',
      ent: long ? pa : pv, sor: long ? pv : pa, brut: brut,
      date: ouvre.iso, t0: ouvre.hms, t1: ferme.hms,
      sec: Math.round(Math.abs(ts.ms - tb.ms) / 1000),
      o: 'x'
    };
  }
  window.tvDepuisExt = tvDepuisExt;

  /* ── Le dialogue avec l'extension ── */
  // Rien ne part vers l'extension (whois, ready, accusés) tant que le membre connecté n'est pas Hichem.
  function versExt(type, extra) {
    if (!tvxAutorise()) return;
    try { window.postMessage(Object.assign({ source: 'minotor-tvx-page', type: type }, extra || {}), window.location.origin); } catch (e) {}
  }
  // Les comptes Tradovate reliés (acc.tvx) : la carte compte Minotor par clé env|id, et la liste à recevoir.
  function liens() {
    var d = (typeof getUserData === 'function') ? getUserData() : null, map = {}, envoyer = [];
    if (d && d.accounts) Object.keys(d.accounts).forEach(function (nom) {
      var x = d.accounts[nom] && d.accounts[nom].tvx;
      if (x && x.env && x.id != null) { var cle = x.env + '|' + x.id; map[cle] = nom; envoyer.push(cle); }
    });
    return { map: map, envoyer: envoyer };
  }
  function envoyerReady() { if (TVX.ext && on() && uid() && tvxAutorise()) { histoRevoir(); versExt('ready', { uid: uid(), envoyer: liens().envoyer, releves: aRelever() }); cblRelire(); lotRelire(); histoRelire(); } }
  /* 0.10.2 (9 novembre 2026, « toujours la même chose, le chiffre ne colle pas ») : les relevés que l'extension garde (dix jours)
     ont été lus par une version d'avant, qui laissait une journée déjà tradée : leur accusé est remplacé une fois par compte
     (HISTO_V), l'extension les redonne, et la lecture d'aujourd'hui les applique (le relevé fait foi, ses frais réels). Marche
     avec toute version de l'extension (une 0.10.1 ou d'avant redonne le dernier, une 0.10.2 tous). */
  var HISTO_V = 4;            // 4 : 0.10.6, la répartition des frais du relevé de l'année
  function histoRelire() {
    var d = (typeof getUserData === 'function') ? getUserData() : null; if (!d || !d.accounts) return;
    var ch = false;
    Object.keys(d.accounts).forEach(function (n) {
      var x = d.accounts[n].tvx; if (!x || x.env == null || x.id == null || x.hv === HISTO_V) return;
      var cles = [x.env + '|' + x.nom, x.env + '|' + x.id].filter(function (c, i, L) { return L.indexOf(c) === i; });
      cles.forEach(function (cle) { versExt('histoAck', { cle: cle, emp: 'relire-' + HISTO_V }); });
      d.accounts[n].tvx = Object.assign({}, x, { hv: HISTO_V }); ch = true;
    });
    if (ch) { try { Promise.resolve(saveUserData(d)).catch(function () {}); } catch (e) {} setTimeout(function () { versExt('whois'); }, 500); }
  }
  /* 0.10.1 (9 novembre 2026, « il n'a importé que la session d'aujourd'hui alors qu'il y avait une session vendredi ») : un
     historique marqué importé par un relevé qui ne remontait pas avant son jour (« Aujourd'hui ») ne l'était pas — aucun trade
     du relevé (o:'h') d'avant. Il redevient à importer (l'extension rouvrira « Cette année », l'étape guidée revient) ; une
     reprise du solde retirée à tort peut revenir. Une fois par compte (hde, la première journée de l'historique importé). */
  function histoRevoir() {
    var d = (typeof getUserData === 'function') ? getUserData() : null; if (!d || !d.accounts) return;
    var ch = false;
    Object.keys(d.accounts).forEach(function (n) {
      var a = d.accounts[n], x = a.tvx; if (!x || !x.histo || x.hde) return;
      var h = String(x.histo).slice(0, 10), min = '';
      ['challenge', 'funded'].forEach(function (ph) { ((a[ph] || {}).tv || { trades: [] }).trades.forEach(function (t) { if (t && t.o === 'h' && t.date && (!min || t.date < min)) min = t.date; }); });
      var x2 = Object.assign({}, x);
      if (min && min < h) x2.hde = min;
      else {
        delete x2.histo; delete x2.hsr; x2.hRevu = h;
        var r = x2.rep, phd = (a[phaseDe(n, d)] || {}).days || [];
        if (r && r.d && !phd.some(function (dd) { return dd && dd.tvs && dd.tvs.r && String(dd.date || '').slice(0, 10) === r.d; })) delete x2.rep;
      }
      a.tvx = x2; ch = true;
    });
    if (ch) { try { Promise.resolve(saveUserData(d)).catch(function () {}); } catch (e) {} rafraichirPanneau(); }
  }
  /* 0.10.1 : les trades déjà livrés des dix derniers jours, redemandés une fois à l'extension (0.10.1 et plus) — Minotor en avait
     écarté à tort (des morceaux identiques d'un même ordre) ; il ne garde que ceux qui lui manquent, par leur identifiant. */
  var LOT_V = 2;
  function verAu(v, min) { var a = String(v || '0').split('.').map(Number), b = min.split('.').map(Number); for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i]; } return true; }
  function lotRelire() {
    if (!verAu(TVX.ver, '0.10.1')) return;
    var d = (typeof getUserData === 'function') ? getUserData() : null; if (!d || !d.accounts) return;
    var depuis = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10), ch = false;
    Object.keys(d.accounts).forEach(function (n) {
      var x = d.accounts[n].tvx; if (!x || x.env == null || x.id == null || x.lv === LOT_V) return;
      versExt('relire', { cle: x.env + '|' + x.id, depuis: depuis });
      d.accounts[n].tvx = Object.assign({}, x, { lv: LOT_V }); ch = true;
    });
    if (ch) { try { Promise.resolve(saveUserData(d)).catch(function () {}); } catch (e) {} }
  }
  /* 0.9 : les comptes reliés dont l'extension ouvre elle-même le relevé (releve.js) : sans historique, ou dont l'historique a
     été lu sur la vue « Aller » sans ses frais réels (des trades v<n>-w<n> d'avant la 0.9, ou acc.tvx.hsr). */
  function aRelever() {
    var d = (typeof getUserData === 'function') ? getUserData() : null, out = [];
    if (!d || !d.accounts) return out;
    Object.keys(d.accounts).forEach(function (n) {
      var a = d.accounts[n], x = a.tvx; if (!x || x.env == null || x.id == null || a.state === 'blown') return;
      var tvp = (a[phaseDe(n, d)] || {}).tv || { trades: [] };
      var sansFrais = !x.hfr && (x.hsr || tvp.trades.some(function (t) { return /^v\d+-w\d+$/.test(String(t.id)); }));
      // 0.10.6 : des journées aux frais répartis (le total de l'année, pas le leur) — l'extension 0.10.6 les relève une à une
      var FS = tvp.fraisS || {}, parJour = verAu(TVX.ver, '0.10.6') && Object.keys(FS).some(function (j) { return FS[j] === 'r'; });
      if (!x.histo || sansFrais || parJour) out.push(x.env + '|' + x.id);
    });
    return out;
  }
  /* L'historique du solde lu par une version d'avant de Minotor (CBL_V) : l'extension le garde sur son disque ; on le lui
     redemande (son accusé remplacé, puis un tirage) pour le relire avec la lecture d'aujourd'hui — sans rien redemander à
     Tradovate, et sans changer d'extension. Une fois par compte et par chargement. */
  var CBL_V = 2;
  function cblRelire() {
    var d = (typeof getUserData === 'function') ? getUserData() : null; if (!d || !d.accounts) return;
    TVX.relu = TVX.relu || {};
    var a = false;
    Object.keys(d.accounts).forEach(function (n) {
      var x = d.accounts[n].tvx; if (!x || !x.cbl || x.cbl.s !== 200 || x.cbl.v === CBL_V) return;
      var cle = x.env + '|' + x.id; if (TVX.relu[cle]) return;
      TVX.relu[cle] = 1; a = true;
      versExt('cblAck', { cle: cle, emp: 'relire-' + CBL_V });
    });
    if (a) setTimeout(function () { versExt('whois'); }, 400);
  }
  function marquerExt() { try { document.documentElement.dataset.tvxExt = '1'; } catch (e) {} }

  function surMessage(ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (!d || d.source !== 'minotor-tvx-ext') return;
    // Un membre connecté qui n'a pas la synchro : on cesse d'écouter, et rien de ce que dit l'extension n'est gardé.
    if (horsSynchro()) { tvxArreter(); return; }
    if (d.ver) TVX.ver = String(d.ver);
    // Avant la connexion (on ne sait pas encore qui c'est), on retient seulement que l'extension est là et les comptes
    // qu'elle a vus (elle ne les redit plus ensuite) ; tvxDemarrer s'en sert pour Hichem, les efface pour les autres.
    var connu = !!uid();
    if (d.type === 'hello') {
      TVX.ext = true;
      if (!connu) return;
      marquerExt();
      envoyerReady();
      rafraichirPanneau();
      return;
    }
    if (d.type === 'comptes') {
      (d.liste || []).forEach(function (c) { if (c && c.cle) TVX.vus[c.cle] = c; });
      if (!connu) return;
      rafraichirPanneau();
      proposerLiaison();
      return;
    }
    // Avant la connexion, un lot, un relevé, un solde ou une position n'a pas encore de compte où aller : l'extension
    // les réoffre au « whois » de la connexion.
    if (!connu) return;
    if (d.type === 'lot') {
      // Un lot à la fois : deux tirages rapprochés ne rangent jamais deux fois le même trade.
      TVX.file = (TVX.file || Promise.resolve()).then(function () { return appliquerLot(d.lot); })
        .catch(function (e) { console.error('Synchro Tradovate :', e); });
      return;
    }
    // 0.5 : les soldes des comptes reliés (un payout se lit dans le solde qui baisse sans trade, payout.js) et leurs
    // positions ouvertes (l'horloge de la position du Mode Trading, outils/trading/horloge.js).
    if (d.type === 'soldes') { recevoirSoldes(d.soldes || {}); return; }
    if (d.type === 'positions') { recevoirPositions(d.positions || {}); return; }
    if (d.type === 'auto') { TVX.auto = d.auto && typeof d.auto === 'object' ? d.auto : {}; rafraichirPanneau(); return; }
    // 0.10 : ce que l'onglet Tradovate a lu du jour (exécutions, paires, trades, ce qui manque), pour Mon profil.
    if (d.type === 'flux') { TVX.flux = d.flux && typeof d.flux === 'object' ? d.flux : {}; rafraichirPanneau(); return; }
    // 0.10.4 : les relevés que l'extension a vus (leur forme, combien de trades lus), pour Mon profil
    if (d.type === 'reldiag') { TVX.reldiag = Array.isArray(d.liste) ? d.liste.slice(-5) : []; rafraichirPanneau(); return; }
    if (d.type === 'histo') {
      // Le relevé « Performance » capté : tout l'historique du compte, dans la même file.
      TVX.file = (TVX.file || Promise.resolve()).then(function () { return appliquerHisto(d); })
        .catch(function (e) { console.error('Synchro Tradovate (historique) :', e); });
      return;
    }
    if (d.type === 'cbl') {
      // 0.6 : l'historique du solde d'un compte qu'on vient de relier — ses journées passées, dans la même file.
      TVX.file = (TVX.file || Promise.resolve()).then(function () { return appliquerCbl(d); })
        .catch(function (e) { console.error('Synchro Tradovate (historique du solde) :', e); });
      return;
    }
  }

  function recevoirSoldes(S) {
    if (!on() || !tvxAutorise()) return;
    Object.keys(S).forEach(function (cle) {
      var nom = compteDe(cle); if (!nom || !Array.isArray(S[cle])) return;
      if (typeof window.tvpSoldes === 'function') { try { window.tvpSoldes(nom, S[cle]); } catch (e) { console.error('Synchro Tradovate (solde) :', e); } }
      TVX.soldes = TVX.soldes || {}; TVX.soldes[cle] = S[cle];
      // 0.10.3 : les frais réels du jour, d'après le P&L que Tradovate donne pour la journée (dans la file, après les trades)
      TVX.file = (TVX.file || Promise.resolve()).then(function () { return fraisSoldeAppliquer(nom, S[cle]); }).catch(function (e) { console.error('Synchro Tradovate (frais) :', e); });
      // La reprise du solde, dans la file des lots (après les trades qui arrivent avec lui).
      TVX.file = (TVX.file || Promise.resolve()).then(function () { return repriseSolde(nom); }).catch(function (e) { console.error('Synchro Tradovate (reprise) :', e); });
    });
  }
  function recevoirPositions(P) {
    if (!tvxAutorise()) return;
    TVX.positions = TVX.positions || {};
    var recu = Date.now();
    Object.keys(P).forEach(function (cle) {
      var x = P[cle] || {}, nom = compteDe(cle);
      if (!nom) { delete TVX.positions[cle]; return; }
      TVX.positions[cle] = { nom: nom, at: Number(x.at) || recu, recu: recu, liste: Array.isArray(x.liste) ? x.liste : [] };
    });
    try { window.dispatchEvent(new CustomEvent('jd-tvx-positions')); } catch (e) {}
  }
  /* Les positions ouvertes des comptes reliés, encore fraîches (l'onglet Tradovate les redit chaque minute ; au-delà de
     2 min 30 sans nouvelles, il est fermé et on ne sait plus rien). */
  window.tvxPositions = function () {
    var out = [], m = Date.now();
    if (!on() || !tvxAutorise()) return out;
    Object.keys(TVX.positions || {}).forEach(function (cle) {
      var x = TVX.positions[cle];
      if (!x || m - x.recu > 150000) return;
      (x.liste || []).forEach(function (p) { out.push(Object.assign({ cle: cle, nom: x.nom, at: x.at }, p)); });
    });
    return out;
  };

  // Le compte Minotor relié à une clé Tradovate (env|id).
  function compteDe(cle) {
    var d = getUserData(); if (!d || !d.accounts) return null;
    var noms = Object.keys(d.accounts);
    for (var i = 0; i < noms.length; i++) {
      var x = d.accounts[noms[i]].tvx;
      if (x && (x.env + '|' + x.id) === cle) return noms[i];
    }
    return null;
  }
  function phaseDe(nom, d) {
    if (typeof lkPhaseDe === 'function') return lkPhaseDe(nom, d);
    var a = (d || getUserData()).accounts[nom];
    return (a && a.phase) || 'challenge';
  }

  /* ── L'arrivée d'un lot ── */
  async function appliquerLot(lot) {
    if (!lot || !on() || !tvxAutorise()) return;        // synchro coupée (ou pas la sienne) : les trades attendent dans l'extension
    var cle = lot.env + '|' + lot.cid;
    TVX.vus[cle] = Object.assign({}, TVX.vus[cle], { env: lot.env, id: lot.cid, nom: lot.cnom, cle: cle });
    var nom = compteDe(cle);
    if (!nom) { rafraichirPanneau(); proposerLiaison(); return; } // pas encore relié : on n'accuse pas réception
    var d = getUserData();
    var acc = d.accounts[nom], x = acc.tvx || {};
    var C = (typeof tvCtxDe === 'function') ? tvCtxDe(nom, phaseDe(nom, d)) : null;
    if (!C) return;                                    // pas de carnet : les trades attendent dans l'extension
    var tz = (typeof sgFuseau === 'function') ? sgFuseau() : 'Europe/Paris';
    var deja = {}; C.tv.trades.forEach(function (t) { deja[t.id] = t; });
    // 0.10.1 (bug du 9 novembre 2026 : 56 trades au lieu des 62 de Tradovate) : la signature ne reconnaît qu'un trade venu
    // sans l'identifiant de Tradovate (la vue « Aller », un CSV repassé par Excel), une fois chacun ; deux morceaux identiques
    // d'un même ordre (mêmes secondes, mêmes prix, même quantité) restent deux trades.
    var sign = parSignature(C.tv.trades, function (t) { return !idTv(t.id); });
    var neuf = [], conf = 0;
    (lot.rows || []).forEach(function (r) {
      var t = tvDepuisExt(r, tz);
      // `depuis` : un reset ou un rachat ignore les trades d'avant la liaison.
      if (x.depuis && t.date < x.depuis) return;
      // Même id qu'un trade déjà là (CSV ou extension), ou même trade importé autrement (CSV repassé par Excel) :
      // on ne le double pas ; s'il venait d'un relevé déposé et que Tradovate le redit à l'identique, il devient vérifié.
      var ex = deja[t.id] || prendreSign(sign, t);
      if (ex) { if (tvxConfirmer(ex, t, 'x')) conf++; return; }
      deja[t.id] = t; neuf.push(t);
    });
    if (!neuf.length && conf) { try { await saveUserData(d); } catch (e) {} redessiner(nom); }
    if (neuf.length) {
      C.tv.trades = (typeof tvTrier === 'function') ? tvTrier(C.tv.trades.concat(neuf)) : C.tv.trades.concat(neuf);
      var MAX = (typeof TV_MAX === 'number') ? TV_MAX : 3000;
      if (C.tv.trades.length > MAX) C.tv.trades = C.tv.trades.slice(-MAX);
      if (x.id != null) { acc.tvx = Object.assign({}, x, { vu: Date.now() }); }
      fraisDuSolde(nom, (TVX.soldes || {})[cle], C);
      fraisAuTarif(C, acc.tvx, neuf.map(function (t) { return t.date; }));
      try { await tvAppliquer(true, C); } catch (e) { try { await saveUserData(d); } catch (_) {} }
      annoncer(lot, nom, neuf);
      redessiner(nom);
      // La salle des traders (outils/communaute/salle-live.js) : le direct se réécrit tout de suite.
      try { window.dispatchEvent(new CustomEvent('jd-tvx-trades', { detail: { nom: nom, n: neuf.length } })); } catch (e) {}
      // La séance du jour continue : son débrief arrivera quand plus aucun trade ne viendra (outils/comptes/debrief.js).
      var der = neuf.reduce(function (m, t) { return t.date > m ? t.date : m; }, '');
      if (typeof dbfVeiller === 'function' && der) dbfVeiller(nom, der);
    }
    // On garde le dernier solde du jour, pour le contrôle de complétude.
    if (lot.rp && lot.rp.length) { acc.tvx = Object.assign({}, acc.tvx, { rp: dernierRp(lot.rp) }); try { await saveUserData(d); } catch (e) {} }
    versExt('ack', { lotId: lot.id, ids: (lot.rows || []).map(function (r) { return String(r.id); }) });
  }
  // Un identifiant de Tradovate : « achat-vente », deux nombres (la vue « Aller » donne v<n>-w<n>, un CSV repassé par Excel autre chose).
  function idTv(id) { return /^\d+-\d+$/.test(String(id == null ? '' : id)); }
  // Les trades par signature, en listes : deux trades identiques restent deux, chacun ne sert qu'une fois (prendreSign).
  function parSignature(L, garder) { var m = {}; L.forEach(function (t) { if (garder && !garder(t)) return; var k = tvxSign(t); (m[k] = m[k] || []).push(t); }); return m; }
  function prendreSign(m, t) { var l = m[tvxSign(t)]; return l && l.length ? l.shift() : null; }
  function tvxSign(t) { return t.date + '|' + t.t0 + '|' + t.t1 + '|' + t.sens + '|' + (t.sym || '') + '|' + t.qty + '|' + t.ent + '|' + t.sor; }
  /* Un trade déjà au carnet, venu d'un relevé déposé, que Tradovate redit à l'identique (mêmes heures, sens, contrat,
     quantité, prix et brut) : il prend la provenance de la synchro — sa séance peut devenir « vérifiée »
     (outils/tradovate/verifiee.js). Un trade qui diffère reste tel quel : on ne réécrit jamais ce qui est là. */
  function tvxConfirmer(ex, t, o) {
    if (!ex || typeof ex !== 'object' || ex.o === 'x' || ex.o === 'h') return false;
    if (tvxSign(ex) !== tvxSign(t) || Math.abs((Number(ex.brut) || 0) - (Number(t.brut) || 0)) > 0.005) return false;
    ex.o = o; return true;
  }
  window.tvxConfirmer = tvxConfirmer;
  function dernierRp(rp) { var o = {}; rp.forEach(function (r) { o[r.td] = r.pnl; }); return o; }

  // Le compte Minotor relié à un compte Tradovate désigné par son nom (le relevé Performance le porte, pas l'id).
  function compteParNom(env, nom) {
    var d = getUserData(); if (!d || !d.accounts) return null;
    var noms = Object.keys(d.accounts);
    for (var i = 0; i < noms.length; i++) {
      var x = d.accounts[noms[i]].tvx;
      var n = String(nom == null ? '' : nom).trim();
      if (x && x.env === env && n && (String(x.nom) === n || String(x.id) === n)) return noms[i];
    }
    return null;
  }

  /* ── L'arrivée de l'historique (le relevé « Performance ») ──
     Le flux en direct ne porte que la journée en cours ; quand le trader ouvre son
     relevé d'historique dans Tradovate, l'extension en capte la réponse (jamais le
     jeton) et nous l'envoie ici. On l'importe par le MÊME parseur que l'import CSV
     (tvLire) : les paires d'exécutions portent les mêmes identifiants que le direct
     et qu'un CSV déposé, donc rien n'est jamais compté deux fois. */
  async function appliquerHisto(h) {
    if (!h || !h.csv || !on() || !tvxAutorise()) return;
    var nom = compteParNom(h.env, String(h.compte || ''));
    if (!nom) { return; }                               // pas (encore) relié : on n'accuse pas, le relevé attend
    if (typeof tvLire !== 'function') return;
    var lu = tvLire(h.csv);
    var trades = (lu && lu.trades) || [];
    if (!trades.length) { versExt('histoAck', { cle: h.cle, emp: h.emp }); return; } // vide ou illisible : inutile de le réoffrir
    var d = getUserData();
    var acc = d.accounts[nom], x = acc.tvx || {};
    var C = (typeof tvCtxDe === 'function') ? tvCtxDe(nom, phaseDe(nom, d)) : null;
    if (!C) return;                                     // pas de carnet : on réessaiera au prochain tirage
    var auj = todayISOsafe();
    // 0.10.1 : le relevé fait foi pour les journées qu'il couvre (9 novembre 2026, « c'est faux ce qu'il dit » : 56 trades et
    // +$872 dans Minotor, 62 trades et $661.58 chez Tradovate). Journée par journée, chaque trade du relevé retrouve le sien au
    // carnet — son identifiant de Tradovate, sinon sa signature, une fois chacun (deux morceaux identiques d'un ordre restent
    // deux) — ; ceux qui manquent s'ajoutent ; un trade venu de Tradovate (le direct, un relevé) que le relevé n'a pas, entré
    // entre son premier et son dernier trade, s'en va (le relevé est la vérité de Tradovate). Ses trades sont marqués o:'h'.
    var garde = trades.filter(function (t) { return !(x.depuis && t.date < x.depuis); });
    garde.forEach(function (t) { t.o = 'h'; });
    var parJour = {}; garde.forEach(function (t) { (parJour[t.date] = parJour[t.date] || []).push(t); });
    var J = Object.keys(parJour).sort();
    var neuf = [], conf = 0, partis = [];
    var tous = {}; C.tv.trades.forEach(function (t) { if (idTv(t.id)) tous[t.id] = t; });   // un identifiant de Tradovate n'entre jamais deux fois
    J.forEach(function (j) {
      var R = parJour[j], E = C.tv.trades.filter(function (t) { return t.date === j; });
      var parId = {}; E.forEach(function (t) { if (idTv(t.id)) parId[t.id] = t; });
      var sg = parSignature(E), pris = [];
      var ote = function (t) { var l = sg[tvxSign(t)]; if (l) { var k = l.indexOf(t); if (k >= 0) l.splice(k, 1); } };
      R.forEach(function (t) {
        var ex = idTv(t.id) && parId[t.id] && pris.indexOf(parId[t.id]) < 0 ? parId[t.id] : null;
        if (ex) ote(ex); else ex = prendreSign(sg, t);
        if (ex) { pris.push(ex); if (tvxConfirmer(ex, t, 'h')) conf++; }
        else if (!(idTv(t.id) && tous[t.id])) neuf.push(t);
      });
      // la fenêtre du relevé ce jour-là (son premier et son dernier trade) : rien n'est retiré hors d'elle (un relevé pris en
      // cours de séance, une plage horaire)
      var deb = R.reduce(function (m, t) { return !m || String(t.t0) < m ? String(t.t0) : m; }, '');
      var fin = R.reduce(function (m, t) { return String(t.t0) > m ? String(t.t0) : m; }, '');
      E.forEach(function (t) { if (pris.indexOf(t) < 0 && (t.o === 'x' || t.o === 'h') && String(t.t0) >= deb && String(t.t0) <= fin) partis.push(t); });
    });
    if (partis.length) C.tv.trades = C.tv.trades.filter(function (t) { return partis.indexOf(t) < 0; });
    if (neuf.length) {
      C.tv.trades = (typeof tvTrier === 'function') ? tvTrier(C.tv.trades.concat(neuf)) : C.tv.trades.concat(neuf);
      var MAX = (typeof TV_MAX === 'number') ? TV_MAX : 3000;
      if (C.tv.trades.length > MAX) C.tv.trades = C.tv.trades.slice(-MAX);
    }
    // L'historique n'est « importé » que si le relevé remonte avant aujourd'hui (ou couvre toute la vie du compte) : un relevé
    // « Aujourd'hui » ne l'est pas (même jour : il avait marqué l'historique importé, et vendredi n'est jamais venu).
    var cree = String(acc.createdAt || '').slice(0, 10);
    var plein = !!(J.length && (J[0] < auj || (cree && J[0] <= cree)));
    // 0.9 : les vrais frais du relevé (demande de l'utilisateur, 8 novembre 2026 : « le total n'est pas bon, ça doit être un
    // souci de frais, il faut récupérer le montant ici » — la ligne « Trade Fees & Comm. » du bloc ALL TRADES). Le barème du
    // comparateur laisse la place à ce que Tradovate a vraiment facturé, journée par journée (fraisJour, au prorata des
    // contrats), là où le carnet a tous les trades de la journée du relevé.
    var FJ = h.vue && h.res ? fraisReleve(h.res, garde, C.tv.trades) : null, aFrais = false;
    // 0.10.2 : la provenance des frais d'une journée (C.tv.fraisS) — « r1 » un relevé de cette seule journée (exact), « r » un
    // relevé de plusieurs journées (réparti), « s » le P&L de Tradovate du jour (exact), « f » le tarif réel appris (fraisAuTarif).
    // 0.10.6 (9 novembre 2026 : « pourquoi cette différence ? » — −$852 dans Minotor, Total P/L $(859.12) chez Tradovate ; vendredi
    // +$926 contre $932.28 : « il doit prendre le Total P/L dans All trades ») : le bloc ALL TRADES d'un relevé de plusieurs journées
    // ne donne qu'UN total de frais ; le répartir au prorata des contrats donnait 0,68 $ à chaque contrat, quand Tradovate avait
    // facturé 0,64 $ vendredi et aujourd'hui — et les frais exacts du jour gardés, le reste n'était pas réajusté : 7,47 $ manquaient
    // au total. Le relevé de plusieurs journées est gardé (C.tv.frel : son total, les contrats et les trades de chaque journée) ;
    // les journées aux frais exacts (r1, s) gardent les leurs, LE RESTE du total se répartit sur les autres (fraisRepartir) — le
    // total du compte est celui de Tradovate au centime, et chaque journée relevée seule (Date personnalisée) devient exacte.
    C.tv.fraisS = C.tv.fraisS || {}; C.tv.fraisN = C.tv.fraisN || {};
    if (FJ && J.length === 1) Object.keys(FJ).forEach(function (iso) {
      C.tv.fraisS[iso] = 'r1'; C.tv.fraisN[iso] = garde.length;
      C.tv.fraisQ = C.tv.fraisQ || {}; C.tv.fraisQ[iso] = garde.reduce(function (s, t) { return s + (Number(t.qty) || 0); }, 0);
      if (C.tv.fraisJour[iso] !== FJ[iso]) { C.tv.fraisJour[iso] = FJ[iso]; aFrais = true; }
    });
    if (FJ && J.length > 1) {
      var qJ = {}, nJ = {};
      garde.forEach(function (t) { qJ[t.date] = (qJ[t.date] || 0) + (Number(t.qty) || 0); nJ[t.date] = (nJ[t.date] || 0) + 1; });
      var frel = { de: J[0], a: J[J.length - 1], f: Math.round(Math.abs(Number(h.res.frais)) * 100) / 100, q: qJ, n: nJ, at: Date.now() };
      var anc = C.tv.frel;
      if (!anc || !anc.de || frel.de <= anc.de) C.tv.frel = frel;      // le relevé qui remonte le plus loin garde le dernier mot
    }
    if (fraisRepartir(C)) aFrais = true;
    // le tarif réel de Tradovate par contrat (aller-retour), appris du bloc ALL TRADES : les séances en direct le prennent
    var fpc = h.res && Number(h.res.contrats) > 0 && isFinite(Number(h.res.frais)) ? Math.round(Math.abs(Number(h.res.frais)) / Number(h.res.contrats) * 10000) / 10000 : null;
    if (fpc != null && !(fpc > 0 && fpc < 20)) fpc = null;
    var hder = { at: Date.now(), de: J[0] || '', a: J[J.length - 1] || '', n: garde.length, j: J.length };
    if (fpc != null) hder.fpc = fpc;
    if (x.id != null) { x = acc.tvx = Object.assign({}, acc.tvx || x, { hder: hder }, fpc != null ? { fpc: fpc } : {}); }
    if (fraisAuTarif(C, acc.tvx, J)) aFrais = true;
    if (!neuf.length && !partis.length && !aFrais) {
      // Tout était déjà au carnet (un relevé déposé avant la liaison) : l'historique est là, et ce que Tradovate redit
      // à l'identique devient vérifié.
      var marquer = x.id != null && plein && (!x.histo || (FJ && !x.hfr));
      if (marquer) acc.tvx = Object.assign({}, x, { histo: x.histo || auj, hde: x.hde || J[0] }, FJ ? { hfr: 1 } : {});
      try { await saveUserData(d); } catch (e) {}          // au moins le résumé du relevé lu (hder)
      if (conf) { toastVerifies(nom, conf); redessiner(nom); }
      rafraichirPanneau();
    } else {
      if (x.id != null) {
        var x2 = Object.assign({}, x, { vu: Date.now() });
        if (plein) { x2.histo = auj; x2.hde = J[0]; if (FJ) { x2.hfr = 1; delete x2.hsr; } else if (h.vue && !x2.hfr) x2.hsr = 1; }   // lu sans ses frais réels : à relire
        else if (FJ) { x2.hfr = 1; delete x2.hsr; }
        acc.tvx = x2;
      }
      // Le relevé est là : une reprise du solde qui n'a pas reçu de trades (une journée regroupée) s'en va — seulement quand le
      // relevé remonte jusqu'à elle (un relevé « Aujourd'hui » la laisse : elle tient lieu des jours d'avant).
      if ((neuf.length || partis.length) && plein) retirerReprises(C, J[0]);
      try { await tvAppliquer(true, C); } catch (e) { try { await saveUserData(d); } catch (_) {} }
      if (neuf.length || partis.length) toastHisto(nom, neuf.length, partis.length);
      else toast('Frais réels de Tradovate appliqués · ' + esc((typeof nomDe === 'function') ? nomDe(nom) : nom), 'Tes séances passées comptent maintenant ce que Tradovate t’a vraiment facturé.');
      redessiner(nom);
      rafraichirPanneau();                              // le panneau de Mon profil passe à « ✓ historique importé »
    }
    versExt('histoAck', { cle: h.cle, emp: h.emp });
  }
  /* 0.10.3 (9 novembre 2026 : « le montant n'est toujours pas bon » — +$642 dans Minotor, $661.58 chez Tradovate, les 62 trades
     là : Minotor comptait le barème du comparateur, 0,75 $ par contrat, Tradovate a facturé 0,64 $). Tradovate donne, pour chaque
     journée d'un compte, son P&L réalisé (cashBalance.realizedPnL, ce que son tableau des comptes appelle « Total ») : net de ses
     frais. Les frais réels du jour = la somme brute des trades de Tradovate de la journée − ce P&L. Seulement s'ils sont plausibles
     (entre la moitié et 1,6 fois le barème, de 0,05 à 8 $ par contrat) : un P&L brut, ou des trades qui manquent encore, ne
     donnent rien. Provenance « s » ; un relevé de cette seule journée (« r1 ») garde le dernier mot. Le tarif par contrat est
     appris au passage (tvx.fpc). */
  function baremeJour(C, acc, td) {
    try {
      var pd2 = Object.assign({}, C.pd, { tv: Object.assign({}, C.tv, { fraisJour: {} }) }), f = tvTauxFn(pd2, acc), s = 0;
      C.tv.trades.forEach(function (t) { if (t.date === td && (t.o === 'x' || t.o === 'h')) s += tvFrais(t, f); });
      return Math.round(s * 100) / 100;
    } catch (e) { return null; }
  }
  function fraisPlausibles(f, q, bar) {
    if (!(f > 0.004) || !(q > 0) || f / q < 0.05 || f / q > 8) return false;
    return !(bar > 0) || (f >= 0.5 * bar && f <= 1.6 * bar);
  }
  function fraisDuSolde(nom, L, C) {
    var d = getUserData(), acc = d && d.accounts && d.accounts[nom]; if (!acc || !acc.tvx || !Array.isArray(L)) return false;
    C = C || tvCtxDe(nom, phaseDe(nom, d)); if (!C || !C.tv) return false;
    C.tv.fraisS = C.tv.fraisS || {};
    var ch = false;
    L.forEach(function (so) {
      var td = String(so && so.td || ''), R = Number(so && so.pnl);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(td) || !isFinite(R)) return;
      var src = C.tv.fraisS[td];
      var brut = 0, q = 0, nT = 0;
      C.tv.trades.forEach(function (t) { if (t.date === td && (t.o === 'x' || t.o === 'h')) { brut += Number(t.brut) || 0; q += Number(t.qty) || 0; nT++; } });
      // un relevé de la journée (r1) garde le dernier mot TANT QU'il couvre tous ses trades (0.10.7, 9 novembre 2026 : « j'ai repris
      // un trade, ça s'est mis à jour en temps réel mais de manière fausse » — le relevé « Aujourd'hui », lu à l'ouverture des
      // Rapports, figeait les frais du jour : le trade d'après arrivait sans les siens, +$668 contre $663.00 chez Tradovate) ;
      // un trade de plus : le P&L de Tradovate du jour (net de ses frais) reprend la main. Des frais corrigés à la main restent.
      if ((src === 'r1' && C.tv.fraisN && C.tv.fraisN[td] === nT) || (src == null && typeof C.tv.fraisJour[td] === 'number')) return;
      var f = Math.round((brut - R) * 100) / 100;
      if (!fraisPlausibles(f, q, baremeJour(C, acc, td))) return;
      C.tv.fraisN = C.tv.fraisN || {}; C.tv.fraisQ = C.tv.fraisQ || {};
      if (C.tv.fraisJour[td] !== f || src !== 's' || C.tv.fraisN[td] !== nT) { C.tv.fraisJour[td] = f; C.tv.fraisS[td] = 's'; C.tv.fraisN[td] = nT; C.tv.fraisQ[td] = q; ch = true; }
      var fpc = Math.round(f / q * 10000) / 10000;
      if (acc.tvx.fpc !== fpc) { acc.tvx = Object.assign({}, acc.tvx, { fpc: fpc, fpcJ: td }); ch = true; }
    });
    if (ch && fraisRepartir(C)) ch = true;                  // 0.10.6 : le reste du total de l'année suit
    return ch;
  }
  async function fraisSoldeAppliquer(nom, L) {
    var d = getUserData(); if (!d || !d.accounts || !d.accounts[nom]) return;
    var C = tvCtxDe(nom, phaseDe(nom, d)); if (!C) return;
    if (!fraisDuSolde(nom, L, C)) return;
    try { await tvAppliquer(true, C); } catch (e) { try { await saveUserData(d); } catch (_) {} }
    redessiner(nom); rafraichirPanneau();
  }
  window.tvxFraisDuSolde = function (nom, L) { return fraisDuSolde(nom, L); };
  /* Les frais d'une journée au tarif réel de Tradovate (acc.tvx.fpc, appris d'un relevé : frais / contrats) — pour une séance en
     direct, avant son relevé : le P&L du jour colle à celui de Tradovate. Seulement une journée sans frais d'un relevé ni
     corrigés à la main (fraisS absent et pas de fraisJour, ou fraisS « f »). Rend vrai si quelque chose change. */
  function fraisAuTarif(C, x, jours) {
    var fpc = x && Number(x.fpc);
    if (!(fpc > 0) || !C || !C.tv) return false;
    C.tv.fraisS = C.tv.fraisS || {};
    var vus = {}, ch = false;
    (jours || []).forEach(function (j) {
      if (!j || vus[j]) return; vus[j] = 1;
      var src = C.tv.fraisS[j];
      var q = 0, nT = 0; C.tv.trades.forEach(function (t) { if (t.date === j && (t.o === 'x' || t.o === 'h')) { q += Number(t.qty) || 0; nT++; } });
      if (!q) return;
      var fn = C.tv.fraisN && C.tv.fraisN[j], fq = C.tv.fraisQ && C.tv.fraisQ[j], base = 0;
      if (src === 'r1' || src === 's') {
        // 0.10.7 : exacts pour fn trades ; des trades de plus depuis : leurs contrats au tarif réel, ajoutés aux frais exacts
        if (!(typeof fn === 'number' && nT > fn && typeof fq === 'number' && q > fq)) return;
        base = Number(C.tv.fraisJour[j]) || 0; q = q - fq;
      } else if (src === 'r' || (src !== 'f' && typeof C.tv.fraisJour[j] === 'number')) return;
      var v = Math.round((base + fpc * q) * 100) / 100;
      if (C.tv.fraisJour[j] !== v || src !== 'f') { C.tv.fraisJour[j] = v; C.tv.fraisS[j] = 'f'; if (C.tv.fraisN) delete C.tv.fraisN[j]; if (C.tv.fraisQ) delete C.tv.fraisQ[j]; ch = true; }
    });
    return ch;
  }
  /* Les frais réels d'un relevé (son bloc ALL TRADES : {frais, contrats, brut, net}), répartis sur ses journées au prorata
     des contrats. Seulement les journées dont le carnet a autant de trades que le relevé (ses trades, et rien d'autre). */
  function fraisReleve(res, rt, ct) {
    if (!res || res.frais == null || !isFinite(Number(res.frais))) return null;
    var F = Math.abs(Number(res.frais)), q = {}, n = {}, tot = 0, nc = {};
    rt.forEach(function (t) { q[t.date] = (q[t.date] || 0) + (Number(t.qty) || 0); n[t.date] = (n[t.date] || 0) + 1; tot += Number(t.qty) || 0; });
    if (!tot) return null;
    ct.forEach(function (t) { nc[t.date] = (nc[t.date] || 0) + 1; });
    var jours = Object.keys(q).sort(), out = {}, cumul = 0, tous = jours.every(function (j) { return nc[j] === n[j]; });
    jours.forEach(function (j, i) {
      var v = tous && i === jours.length - 1 ? Math.round((F - cumul) * 100) / 100 : Math.round(F * q[j] / tot * 100) / 100;
      cumul += v;
      if (nc[j] === n[j]) out[j] = Math.max(0, v);
    });
    return Object.keys(out).length ? out : null;
  }
  window.tvxFraisReleve = fraisReleve;
  /* 0.10.6 : les frais du dernier relevé de plusieurs journées (C.tv.frel), journée par journée. Une journée aux frais exacts
     (r1 : son propre relevé ; s : le P&L de Tradovate du jour) garde les siens — tant qu'ils couvrent autant de trades que le
     relevé ce jour-là (fraisN ; inconnu d'avant : gardés) ; une journée que le carnet n'a pas entière garde sa part au prorata
     (sans l'écrire) ; le reste du total va aux autres journées au prorata de leurs contrats, la dernière au centime près. Un reste
     négatif (des frais exacts plus grands que le total) : le prorata d'avant, sans toucher aux journées exactes. Rend vrai si des
     frais changent. */
  function fraisRepartir(C) {
    var R = C && C.tv && C.tv.frel; if (!R || !R.q || !(R.f >= 0)) return false;
    C.tv.fraisS = C.tv.fraisS || {}; C.tv.fraisN = C.tv.fraisN || {};
    var nc = {}, jours = Object.keys(R.q).sort(), totQ = 0;
    C.tv.trades.forEach(function (t) { nc[t.date] = (nc[t.date] || 0) + 1; });
    jours.forEach(function (j) { totQ += Number(R.q[j]) || 0; });
    if (!totQ) return false;
    var fixes = 0, horsQ = 0, libres = [], libQ = 0, exacts = {};
    jours.forEach(function (j) {
      var s = C.tv.fraisS[j], v = C.tv.fraisJour[j], fn = C.tv.fraisN[j];
      if ((s === 'r1' || s === 's') && typeof v === 'number' && v >= 0 && (fn == null || fn === R.n[j])) {
        fixes += v; exacts[j] = 1;
        if (nc[j] === R.n[j]) { R.fx = R.fx || {}; R.fx[j] = v; }      // sa part exacte du total, retenue
        return;
      }
      // 0.10.7 : une journée qui a reçu des trades après ce relevé (aujourd'hui qui continue) : sa part du total reste celle qu'elle avait
      if (R.fx && typeof R.fx[j] === 'number' && nc[j] > R.n[j]) { fixes += R.fx[j]; return; }
      if (nc[j] !== R.n[j]) { horsQ += Number(R.q[j]) || 0; return; }
      libres.push(j); libQ += Number(R.q[j]) || 0;
    });
    var reste = R.f - fixes - R.f * horsQ / totQ;
    if (reste < -0.005) {                                   // incohérent : le prorata d'avant, les journées exactes laissées
      reste = R.f * (libQ / totQ);
    }
    reste = Math.max(0, Math.round(reste * 100) / 100);
    var ch = false, cumul = 0;
    libres.forEach(function (j, i) {
      var v = i === libres.length - 1 ? Math.round((reste - cumul) * 100) / 100 : (libQ ? Math.round(reste * R.q[j] / libQ * 100) / 100 : 0);
      cumul += v; v = Math.max(0, v);
      if (C.tv.fraisJour[j] !== v || C.tv.fraisS[j] !== 'r') { C.tv.fraisJour[j] = v; C.tv.fraisS[j] = 'r'; ch = true; }
      delete C.tv.fraisN[j];
    });
    return ch;
  }
  window.tvxFraisRepartir = function (nom) { var d = getUserData(); var C = d && d.accounts && d.accounts[nom] ? tvCtxDe(nom, phaseDe(nom, d)) : null; return C ? fraisRepartir(C) : false; };
  // Les reprises du solde restées sans trades (tvAppliquer retire la marque d'une journée qui a reçu les siens) : retirées ;
  // une reprise où le trader a écrit (notes, note, vocal, vidéo) reste, à 0 $.
  function retirerReprises(C, de) {
    var avant = C.pd.days.slice(), garde = [];
    C.pd.days.forEach(function (dd) {
      if (!(dd && dd.tvs && dd.tvs.r)) { garde.push(dd); return; }
      if (de && String(dd.date || '').slice(0, 10) < de) { garde.push(dd); return; }   // le relevé ne remonte pas jusqu'à elle
      if (String(dd.notes || '').trim() || dd.score || (dd.vocaux && dd.vocaux.length) || dd.video) { delete dd.tvs; dd.pl = 0; dd.status = 'zero'; dd.validated = false; garde.push(dd); }
    });
    if (garde.length === C.pd.days.length && garde.every(function (dd, i) { return dd === avant[i]; })) return false;
    C.pd.days.length = 0; garde.forEach(function (dd) { C.pd.days.push(dd); });
    try { if (typeof jourPlisSuivre === 'function') jourPlisSuivre(C.nom + '|' + C.phase, avant, C.pd.days); } catch (e) {}
    return true;
  }

  /* ── La reprise du solde (8 novembre 2026, choix de l'utilisateur : « les deux » — la reprise tout de suite, et le relevé que
     l'extension ouvre seule) ──
     Tradovate ne donne les séances passées que dans ses relevés. Dès la liaison, Minotor lit donc le solde du compte : le gain
     que Tradovate y voit (le solde moins son départ) face à celui de Minotor (ses séances moins ses payouts) ; l'écart est
     ajouté en une séance « Reprise du solde » datée du dernier jour de semaine passé sans séance (marque d.tvs.r). Le relevé,
     quand il arrive, la remplace par les vrais trades (retirerReprises). Une seule fois par compte (acc.tvx.rep) ; jamais quand
     l'historique est déjà là ; jamais pendant une séance (du P&L réalisé aujourd'hui : le solde ne le compte peut-être pas
     encore) ; jamais une perte d'un financé (ce serait peut-être un payout pas encore enregistré : le panneau le dit). */
  var REP_MIN = 5;
  function departTv(x, amt, size) {
    if (x.cbl && x.cbl.depart != null && isFinite(Number(x.cbl.depart))) return Number(x.cbl.depart);
    if (size > 0 && Math.abs(amt - size) < size * 0.5) return size;   // le solde part de la taille du compte (la plupart des firmes)
    if (size > 0 && amt >= 0 && amt < size * 0.5) return 0;          // le solde, c'est le profit (le live de Take Profit Trader)
    return null;
  }
  function dernierJourLibre(pd, auj) {
    var pris = {}; (pd.days || []).forEach(function (dd) { pris[String(dd.date || '').slice(0, 10)] = 1; });
    var j = new Date(auj + 'T12:00:00Z');
    for (var k = 0; k < 21; k++) {
      j.setUTCDate(j.getUTCDate() - 1);
      var w = j.getUTCDay(), iso = j.toISOString().slice(0, 10);
      if (w !== 0 && w !== 6 && !pris[iso]) return iso;
    }
    return '';
  }
  async function repriseSolde(nom) {
    if (!on() || !tvxAutorise()) return;
    var d = getUserData(), acc = d && d.accounts && d.accounts[nom], x = acc && acc.tvx;
    if (!x || x.histo || x.rep || acc.state === 'blown' || !x.cb || typeof cptEtat !== 'function') return;
    var amt = Number(x.cb.amt);
    if (!isFinite(amt) || Number(x.cb.pnl)) return;     // une séance en cours : on attend qu'elle soit close
    var ph = phaseDe(nom, d), pd = acc[ph];
    if (!pd || typeof pd !== 'object') return;
    var tz = (typeof sgFuseau === 'function') ? sgFuseau() : 'Europe/Paris', auj = tvxLocal(Date.now(), tz).iso;
    if ((pd.days || []).some(function (dd) { return String(dd.date || '').slice(0, 10) >= auj && (parseFloat(dd.pl) || 0) !== 0; })) return;
    var E; try { E = cptEtat(nom, d, ph); } catch (e) { return; }
    if (!E || !isFinite(E.solde) || !isFinite(E.size)) return;
    var dep = departTv(x, amt, E.size); if (dep == null) return;
    var gt = Math.round((amt - dep) * 100) / 100, gm = Math.round((E.solde - E.size) * 100) / 100, ec = Math.round((gt - gm) * 100) / 100;
    var rep = { at: todayISOsafe(), v: ec };
    if (Math.abs(ec) < REP_MIN) rep.v = 0;
    else if (ec < 0 && ph === 'funded') rep.non = 1;    // peut-être un payout pas encore enregistré : on ne l'écrit pas en perte
    else {
      if (!Array.isArray(pd.days)) pd.days = [];
      var jour = dernierJourLibre(pd, auj); if (!jour) return;
      var avant = pd.days.slice();
      var dd = (typeof emptyDay === 'function') ? emptyDay() : { pl: 0, notes: '', validated: false, status: '', date: '', sessions: [], score: 0, plages: [] };
      dd.date = jour; dd.pl = ec; dd.status = ec > 0 ? 'validated' : 'failed'; dd.validated = ec > 0;
      dd.tvs = { r: 1 };
      var at = -1;
      for (var q = 0; q < pd.days.length; q++) { var dq = String(pd.days[q].date || '').slice(0, 10); if (dq && dq > jour) { at = q; break; } }
      if (at < 0) pd.days.push(dd); else pd.days.splice(at, 0, dd);
      try { if (typeof jourPlisSuivre === 'function') jourPlisSuivre(nom + '|' + ph, avant, pd.days); } catch (e) {}
      if (ph === 'funded' && !(pd.phaseTotal > 0) && typeof objectifGlobal === 'function') { try { pd.phaseTotal = objectifGlobal(pd, 'funded'); } catch (e) {} }
      rep.d = jour;
    }
    acc.tvx = Object.assign({}, x, { rep: rep });
    try { if (rep.d) await saveUserData(d); else await sauverMuet(d); } catch (e) {}
    if (rep.d) {
      var nm = (typeof nomDe === 'function') ? nomDe(nom) : nom;
      toast('Reprise du solde Tradovate : ' + (ec > 0 ? '+' : '') + tvxUsd(ec) + ' · ' + esc(nm), 'Ajoutés au ' + jourCourt(rep.d) + '. Le détail des trades arrivera avec ton relevé Performance.');
      redessiner(nom);
    }
    rafraichirPanneau();
  }
  window.tvxRepriseSolde = function (nom) { return repriseSolde(nom); };
  function todayISOsafe() { return (typeof todayISO === 'function') ? todayISO() : new Date().toISOString().slice(0, 10); }

  /* ── L'historique du solde d'un compte qu'on relie (extension 0.6) ──
     Demande de l'utilisateur (8 novembre 2026) : « quand une personne connecte un compte qui a déjà du PNL, ça importe ça
     de manière automatique ». À la liaison, l'extension demande une fois à Tradovate l'historique du solde du compte
     (« cashBalanceLog », sur la connexion que l'onglet Tradovate a déjà ouverte, jamais le jeton) et nous en remet une
     liste réduite : {ts (ms UTC), td (journée de bourse), t (le genre : TradePaired, Commission, Withdrawal…), v (le
     montant), fp (une exécution)}. On en fait une séance par jour de trading (le P&L du jour, frais compris : ce que
     Tradovate a vraiment payé), là où le compte n'en a pas encore — jamais une séance déjà là n'est touchée, ni la journée
     en cours (le direct la porte) —, et l'argent sorti d'un financé devient une proposition de payout (payout.js). Le
     détail trade par trade (heures, prix) reste au relevé « Performance » : quand il arrive, tvAppliquer réécrit ces
     séances d'après leurs trades. */
  // Le genre d'un mouvement du solde de Tradovate : frais d'abord (une commission porte aussi son exécution).
  function tvsGenre(e) {
    var t = String((e && e.t) || '').toLowerCase();
    if (/commission|fee|clearing|exchange|nfa|routing|brokerage/.test(t)) return 'frais';
    if ((e && e.fp) || /trade|pair|realiz|pnl|deliver/.test(t)) return 'trade';
    if (/withdraw|payout/.test(t)) return 'retrait';
    // Le passage d'une séance à la suivante (« NewSession ») : le P&L de la séance close entre dans le solde (8 novembre
    // 2026, le compte live Take Profit Trader de l'utilisateur : une seule ligne, NewSession, pour toute sa journée).
    if (/session|settle/.test(t)) return 'session';
    if (/deposit|transfer|adjust|reset|credit|initial|fund/.test(t)) return 'mouv';
    return 'autre';
  }
  /* La journée de bourse qu'une ligne de séance clôt : la dernière séance close à son heure (une séance se ferme l'après-midi
     de New York ; une ligne passée la nuit ou le week-end revient au dernier jour ouvré). */
  function tvsJourSession(e) {
    if (!e.ts) return String(e.td || '').slice(0, 10);
    var ny = tvxLocal(Number(e.ts), 'America/New_York');
    var j = new Date(ny.iso + 'T12:00:00Z');
    if (ny.hms < '15:00:00') j.setUTCDate(j.getUTCDate() - 1);
    while (j.getUTCDay() === 0 || j.getUTCDay() === 6) j.setUTCDate(j.getUTCDate() - 1);
    return j.toISOString().slice(0, 10);
  }
  /* Les journées de trading, lues dans l'historique du solde : le P&L de chaque jour (trades et frais, à la date du
     fuseau du relevé, comme tvLire), l'argent sorti d'un financé, et le départ — le dernier dépôt ou ajustement (l'ouverture
     du compte, un reset ; pour un financé, seulement un mouvement qui remet de l'argent : une sortie est un payout) : ce
     qui précède n'est pas compté. */
  function tvsLire(liste, tz, finance) {
    tz = tz || ((typeof sgFuseau === 'function') ? sgFuseau() : 'Europe/Paris');
    var L = (Array.isArray(liste) ? liste : []).filter(function (e) { return e && isFinite(Number(e.v)) && (e.ts || e.td); })
      .slice().sort(function (a, b) { return (Number(a.ts) || 0) - (Number(b.ts) || 0); });
    var deb = -1;
    L.forEach(function (e, i) { var v = Number(e.v); if (tvsGenre(e) === 'mouv' && v !== 0 && (!finance || v > 0)) deb = i; });
    var J = {}, R = [], G = {}, SE = [], nT = 0, somme = 0;
    L.forEach(function (e, i) {
      var g = tvsGenre(e), v = Number(e.v);
      G[String(e.t || '?')] = g;
      if (i <= deb) return;
      somme += v;                                       // tout ce qui a bougé le solde depuis le départ
      if (g === 'session') { if (v) SE.push(e); return; }
      var iso = e.ts ? tvxLocal(Number(e.ts), tz).iso : String(e.td || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
      if (g === 'trade' || g === 'frais') {
        var j = J[iso] = J[iso] || { v: 0, n: 0, f: 0 };
        j.v += v; if (g === 'trade') { j.n++; nT++; } else j.f += v;
      } else if (finance && (g === 'retrait' || (g === 'mouv' && v < 0))) {
        R.push({ td: iso, m: Math.round(-v * 100) / 100, ts: Number(e.ts) || 0 });
      }
    });
    // Sans aucun trade dans l'historique, ce sont les lignes de séance qui portent le P&L de chaque journée (déjà net de
    // ses frais) ; avec des trades, elles redoubleraient ce qu'ils disent : on les laisse.
    if (!nT) SE.forEach(function (e) {
      var iso = tvsJourSession(e); if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
      var j = J[iso] = J[iso] || { v: 0, n: 0, f: 0 };
      j.v += Number(e.v); j.n++; j.s = 1;
    });
    Object.keys(J).forEach(function (k) { J[k].v = Math.round(J[k].v * 100) / 100; J[k].f = Math.round(J[k].f * 100) / 100; });
    return { jours: J, retraits: R.filter(function (r) { return r.m > 0; }), debut: deb >= 0 && L[deb].ts ? tvxLocal(Number(L[deb].ts), tz).iso : null, genres: G,
      somme: Math.round(somme * 100) / 100, L: L };
  }
  window.tvxSoldeLire = tvsLire;
  /* 0.7 : les journées lues dans les soldes jour par jour (cashBalance : la journée, le solde, le P&L réalisé — brut). Le net
     d'une journée = l'écart du solde d'un jour à l'autre ; on ne sait pas d'avance si le solde d'une journée est celui de son
     début ou de sa fin : on garde la lecture qui colle le mieux au P&L réalisé. Un écart trop loin de ce P&L (un retrait ce
     jour-là) laisse le P&L réalisé. Rend aussi le solde de départ. */
  function tvsSoldesJours(cbh) {
    var L = (Array.isArray(cbh) ? cbh : []).filter(function (x) { return x && /^\d{4}-\d{2}-\d{2}$/.test(String(x.td)) && isFinite(Number(x.amt)); })
      .slice().sort(function (a, b) { return a.td < b.td ? -1 : a.td > b.td ? 1 : 0; });
    var eA = 0, nA = 0, eB = 0, nB = 0;
    L.forEach(function (x, i) {
      var p = Number(x.pnl) || 0; if (!p) return;
      if (L[i + 1]) { eA += Math.abs((L[i + 1].amt - x.amt) - p); nA++; }
      if (L[i - 1]) { eB += Math.abs((x.amt - L[i - 1].amt) - p); nB++; }
    });
    var mode = nA && (!nB || eA / nA <= eB / nB) ? 'debut' : (nB ? 'fin' : '');
    var J = {}, r2 = function (v) { return Math.round(v * 100) / 100; };
    L.forEach(function (x, i) {
      var p = Number(x.pnl) || 0; if (!p) return;
      var net = mode === 'debut' && L[i + 1] ? L[i + 1].amt - x.amt : (mode === 'fin' && L[i - 1] ? x.amt - L[i - 1].amt : null);
      var v = net != null && Math.abs(net - p) <= Math.abs(p) * 0.25 + 50 ? net : p;
      J[x.td] = { v: r2(v), n: 1, f: r2(v - p), c: 1 };
    });
    var dep = null;
    if (L.length) dep = mode === 'fin' ? r2(L[0].amt - (J[L[0].td] ? J[L[0].td].v : 0)) : L[0].amt;
    return { jours: J, depart: dep, mode: mode };
  }
  window.tvxSoldesJours = tvsSoldesJours;
  function sauverMuet(d) { try { window.jdSauverMuet = 1; return saveUserData(d); } finally { window.jdSauverMuet = 0; } }
  async function appliquerCbl(m) {
    if (!m || !m.cle || !on() || !tvxAutorise()) return;
    var nom = compteDe(m.cle);
    if (!nom) return;                                   // pas (ou plus) relié : on n'accuse pas
    var d0 = getUserData(), x0 = (d0.accounts[nom].tvx) || {};
    if (x0.cbl && x0.cbl.emp === m.emp && x0.cbl.v === CBL_V) { versExt('cblAck', { cle: m.cle, emp: m.emp }); return; }
    var ph = phaseDe(nom, d0);
    var C = (typeof tvCtxDe === 'function') ? tvCtxDe(nom, ph) : null;
    if (!C) return;                                     // pas de carnet : on réessaiera au prochain tirage
    var d = C.data, acc = C.acc, pd = C.pd, x = acc.tvx || {};
    if (!Array.isArray(pd.days)) pd.days = [];
    // Ce que Minotor garde de la réponse : son code, et un diagnostic sans montant (les champs, les genres vus).
    var g = m.diag && typeof m.diag === 'object' ? m.diag : null;
    var etat = { at: todayISOsafe(), s: Number(m.s) || 0, emp: String(m.emp || ''), v: CBL_V, lus: Array.isArray(m.liste) ? m.liste.length : 0 };
    if (g) etat.diag = { n: Number(g.n) || 0, types: (Array.isArray(g.types) ? g.types : []).slice(0, 20).map(String), cles: (Array.isArray(g.cles) ? g.cles : []).slice(0, 30).map(String) };
    // Ce que chaque source a donné (0.7) : gardé, sans montant, pour le panneau.
    if (m.src && typeof m.src === 'object') etat.src = srcPropre(m.src);
    var aCbh = Array.isArray(m.cbh) && m.cbh.length;
    var trS0 = etat.src && etat.src.trades;
    if (trS0 && trS0.s === 200 && trS0.n > 0 && !x.histo) x = Object.assign({}, x, { histo: todayISOsafe() });   // voir plus bas
    if ((etat.s !== 200 || !Array.isArray(m.liste)) && !aCbh) {
      acc.tvx = Object.assign({}, x, { cbl: etat });
      try { await sauverMuet(d); } catch (e) {}
      rafraichirPanneau();
      versExt('cblAck', { cle: m.cle, emp: m.emp });
      return;
    }
    var tz = (typeof sgFuseau === 'function') ? sgFuseau() : 'Europe/Paris';
    var fin = ph === 'funded';
    var R = tvsLire(Array.isArray(m.liste) ? m.liste : [], tz, fin);
    // Les mouvements du solde ne disent aucune journée : les soldes jour par jour prennent le relais (0.7).
    var JJ = R.jours, parSoldes = null;
    if (!Object.keys(JJ).some(function (k) { return JJ[k].n; }) && aCbh) {
      parSoldes = tvsSoldesJours(m.cbh);
      if (Object.keys(parSoldes.jours).length) JJ = parSoldes.jours; else parSoldes = null;
    }
    var auj = tvxLocal(Date.now(), tz).iso;
    // repris = les journées que le solde a données (créées maintenant ou à une lecture d'avant) ; deja = celles que Minotor
    // avait déjà (saisies, relevé) : un historique relu plus tard dit toujours la même chose.
    var avant = pd.days.slice(), cree = 0, deja = 0, repris = 0, total = 0, prem = '';
    Object.keys(JJ).sort().forEach(function (iso) {
      var j = JJ[iso];
      if (!j.n || iso >= auj) return;                   // un jour de frais seuls n'est pas une séance ; aujourd'hui, le direct le porte
      if (x.depuis && iso < x.depuis) return;           // un plancher éventuel (après un reset) reste respecté
      total++;
      var ex = null;
      pd.days.forEach(function (dd) { if (!ex && String(dd.date || '').slice(0, 10) === iso) ex = dd; });
      if (ex) { if (ex.tvs) { repris++; if (!prem || iso < prem) prem = iso; } else deja++; return; }
      var dd = (typeof emptyDay === 'function') ? emptyDay() : { pl: 0, notes: '', validated: false, status: '', date: '', sessions: [], score: 0, plages: [] };
      dd.date = iso;
      dd.pl = j.v;
      dd.status = j.v > 0 ? 'validated' : (j.v < 0 ? 'failed' : 'zero');
      dd.validated = dd.status === 'validated';
      dd.tvs = { n: j.n, f: j.f };                      // reprise du solde Tradovate : le P&L du jour, sans ses trades
      if (j.s) dd.tvs.s = 1;                            // lu sur la ligne de fin de séance (le nombre de trades n'est pas connu)
      if (j.c) dd.tvs.c = 1;                            // lu dans les soldes jour par jour (0.7)
      var at = -1;
      for (var q = 0; q < pd.days.length; q++) { var dq = String(pd.days[q].date || '').slice(0, 10); if (dq && dq > iso) { at = q; break; } }
      if (at < 0) pd.days.push(dd); else pd.days.splice(at, 0, dd);
      cree++; repris++; if (!prem || iso < prem) prem = iso;
    });
    if (cree) {
      try { if (typeof jourPlisSuivre === 'function') jourPlisSuivre(nom + '|' + ph, avant, pd.days); } catch (e) {}
      // Comme « + Séance » : l'objectif d'un financé ne suit pas le nombre de séances.
      if (fin && !(pd.phaseTotal > 0) && typeof objectifGlobal === 'function') { try { pd.phaseTotal = objectifGlobal(pd, 'funded'); } catch (e) {} }
    }
    // L'argent sorti d'un financé (pas d'un compte cramé) : proposé comme un payout, s'il n'est pas déjà enregistré.
    var neufsP = [];
    if (fin && acc.state !== 'blown') {
      var xr = Array.isArray(x.retraits) ? x.retraits.slice() : [];
      var MIN = (typeof TVP_MIN === 'number') ? TVP_MIN : 100;
      R.retraits.forEach(function (r) {
        if (r.td >= auj || (x.depuis && r.td < x.depuis)) return;   // aujourd'hui : payout.js le lit dans le solde du jour
        var mt = Math.round(r.m);
        if (mt < MIN) return;
        if (typeof tvpDeja === 'function' && tvpDeja(pd, mt, r.td)) return;
        if (xr.some(function (y) { return y && y.td === r.td && Math.abs(Number(y.montant) - mt) <= 1; })) return;
        var P = { id: 'h' + r.td.replace(/-/g, '') + '-' + mt, td: r.td, montant: mt, ts: r.ts || Date.now(), etat: '', h: 1 };
        xr.push(P); neufsP.push(P);
      });
      if (neufsP.length) x = Object.assign({}, x, { retraits: xr.slice(-20) });
    }
    etat.jours = total; etat.n = repris; etat.deja = deja;
    if (prem) etat.de = prem;
    // Le solde de départ du compte chez Tradovate : le solde lu moins tout ce qui l'a bougé depuis l'ouverture. Il n'est pas
    // toujours la taille du compte (le live de Take Profit Trader part de 0 $) : c'est lui qui rend les gains comparables.
    var cbS = x.cb || (acc.tvx && acc.tvx.cb);
    etat.somme = R.somme;
    // Seulement quand l'historique dit quelque chose (une ouverture, ou des journées reconnues) : vide, il ferait passer tout
    // le solde pour le départ, et le panneau dirait « le même » à tort.
    if (parSoldes && parSoldes.depart != null) etat.depart = parSoldes.depart;
    else if (cbS && cbS.amt != null && isFinite(Number(cbS.amt)) && (R.debut || total)) etat.depart = Math.round((Number(cbS.amt) - R.somme) * 100) / 100;
    // Rien de reconnu : quelques lignes telles que Tradovate les a données (genre, jour, montant), pour savoir quoi corriger.
    if (parSoldes) etat.par = 'soldes';
    if (!total) etat.ex = R.L.slice(-4).map(function (e) { return { t: String(e.t || '?').slice(0, 30), d: e.ts ? tvxLocal(Number(e.ts), tz).iso : String(e.td || ''), v: Math.round(Number(e.v) * 100) / 100 }; });
    // (Plus haut : les trades passés arrivés par leurs exécutions — 0.7, rangés juste avant par appliquerLot — marquent
    // l'historique importé, x.histo.)
    acc.tvx = Object.assign({}, x, { cbl: etat });
    try { if (cree) await saveUserData(d); else await sauverMuet(d); } catch (e) {}
    if (cree) { toastCbl(nom, cree); redessiner(nom); }
    // Une seule notification, la sortie la plus récente : les autres suivent dans le bandeau de la fiche.
    if (neufsP.length && typeof tvpNotifier === 'function') { try { tvpNotifier(nom, neufsP[neufsP.length - 1]); } catch (e) {} }
    rafraichirPanneau();
    versExt('cblAck', { cle: m.cle, emp: m.emp });
  }
  function toastCbl(nom, n) {
    var nm = (typeof nomDe === 'function') ? nomDe(nom) : nom;
    toast(n + ' séance' + (n > 1 ? 's' : '') + ' reprise' + (n > 1 ? 's' : '') + ' de ton historique Tradovate · ' + esc(nm),
      'Le P&L de chaque jour, frais compris. Pour le détail de chaque trade, ouvre ton relevé Performance dans Tradovate.');
  }
  function toastHisto(nom, n, r) {
    var nm = (typeof nomDe === 'function') ? nomDe(nom) : nom;
    if (r) { toast('Séances alignées sur ton relevé Tradovate · ' + esc(nm), (n ? n + ' trade' + (n > 1 ? 's' : '') + ' ajouté' + (n > 1 ? 's' : '') + ', ' : '') + r + ' remplacé' + (r > 1 ? 's' : '') + ' : chaque journée du relevé est maintenant celle de Tradovate.'); return; }
    toast(n + ' trade' + (n > 1 ? 's' : '') + ' d’historique importé' + (n > 1 ? 's' : '') + ' · ' + esc(nm), '');
  }
  function toastVerifies(nom, n) {
    var nm = (typeof nomDe === 'function') ? nomDe(nom) : nom;
    toast(n + ' trade' + (n > 1 ? 's' : '') + ' déjà là, vérifié' + (n > 1 ? 's' : '') + ' par Tradovate · ' + esc(nm), (n > 1 ? 'Leurs séances portent' : 'Sa séance porte') + ' maintenant « Vérifiée » quand tous ses trades viennent de Tradovate.');
  }

  // La vue ouverte se redessine comme après une synchro entre appareils : à la même hauteur, jamais pendant une saisie.
  function redessiner(nom) {
    try {
      if (typeof jdSyncVue === 'function') { jdSyncVue(); return; }
      var vue = (typeof currentView !== 'undefined') ? currentView : '', cpt = (typeof currentAccount !== 'undefined') ? currentAccount : null;
      if (vue === 'account' && cpt === nom && typeof openAccountPage === 'function') openAccountPage(nom);
      else if (typeof renderAccounts === 'function') renderAccounts();
    } catch (e) {}
  }

  /* ── Les messages à l'écran ── */
  function annoncer(lot, nom, neuf) {
    var nm = (typeof nomDe === 'function') ? nomDe(nom) : nom;
    var dates = {}; neuf.forEach(function (t) { dates[t.date] = (dates[t.date] || 0) + 1; });
    var manque = completude(lot, nom);
    var txt = neuf.length + ' trade' + (neuf.length > 1 ? 's' : '') + ' arrivé' + (neuf.length > 1 ? 's' : '')
      + ' · ' + esc(lot.cnom) + ' → ' + esc(nm);
    toast(txt, manque);
  }
  // L'écart entre la somme des bruts captés d'une journée et le P&L réalisé que donne Tradovate.
  function completude(lot, nom) {
    if (!lot.rp || !lot.rp.length) return '';
    var C = tvCtxDe(nom, phaseDe(nom)); if (!C) return '';
    var parDate = {}, qte = {}; C.tv.trades.forEach(function (t) { parDate[t.date] = (parDate[t.date] || 0) + t.brut; qte[t.date] = (qte[t.date] || 0) + (Number(t.qty) || 0); });
    var pire = '', acc = (getUserData().accounts || {})[nom];
    lot.rp.forEach(function (r) {
      var somme = Math.round((parDate[r.td] || 0) * 100) / 100, dif = Math.round((somme - r.pnl) * 100) / 100;
      // le P&L de Tradovate est net de ses frais : un écart qui est celui des frais n'en est pas un
      if (dif > 0 && acc && fraisPlausibles(dif, qte[r.td] || 0, baremeJour(C, acc, r.td))) return;
      if (Math.abs(somme - r.pnl) > 1) pire = 'Écart de ' + tvxUsd(r.pnl - somme) + ' le ' + r.td + ' : importe ton relevé pour compléter.';
    });
    return pire;
  }
  function tvxUsd(v) { var n = Number(v) || 0; return (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  function toast(txt, sous) {
    var banc = document.getElementById('tvx-banc');
    if (!banc) { banc = document.createElement('div'); banc.id = 'tvx-banc'; banc.setAttribute('aria-live', 'polite'); document.body.appendChild(banc); }
    var el = document.createElement('div'); el.className = 'tvx-toast';
    el.innerHTML = '<span class="tvx-toast-logo"></span><div><b>' + txt + '</b>' + (sous ? '<span>' + esc(sous) + '</span>' : '') + '</div>';
    banc.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('vu'); });
    setTimeout(function () { el.classList.remove('vu'); setTimeout(function () { el.remove(); }, 400); }, sous ? 8000 : 5000);
  }

  // Une bulle discrète quand un compte Tradovate inconnu apparaît.
  var proposeFait = {};
  function proposerLiaison() {
    if (!on() || !uid() || !tvxAutorise()) return;
    var l = liens().map;
    Object.keys(TVX.vus).forEach(function (cle) {
      if (l[cle] || proposeFait[cle] || (ignores()[cle])) return;
      proposeFait[cle] = 1;
      var c = TVX.vus[cle];
      // La cloche le propose (outils/tradovate/nouveau.js) : le créer dans Minotor, sa prop firm devinée, ou le relier.
      if (typeof window.tvnProposer === 'function') { try { if (window.tvnProposer(cle, c)) return; } catch (e) {} }
      toast('Nouveau compte Tradovate : ' + esc(c.nom || c.id), 'Relie-le à un compte Minotor dans Mes comptes → Synchro Tradovate.');
    });
  }
  function ignores() { var d = getUserData(); return (d && d.tvsync && d.tvsync.ignores) || {}; }

  /* ── Les liaisons ── */
  async function tvxLier(cle, nom) {
    if (!tvxAutorise()) return;
    var d = getUserData(); if (!d || !d.accounts[nom]) return;
    var p = cle.split('|'), env = p[0], id = Number(p[1]) || p[1];
    // Un compte Tradovate ne va qu'à un seul compte Minotor : on défait une liaison concurrente.
    Object.keys(d.accounts).forEach(function (n) {
      var x = d.accounts[n].tvx; if (x && (x.env + '|' + x.id) === cle && n !== nom) delete d.accounts[n].tvx;
    });
    var c = TVX.vus[cle] || {};
    // Pas de plancher « depuis » à la liaison : on veut TOUT l'historique du compte sur la carte
    // (le relevé Performance capté le ramène, le direct ne porte que la journée). Les identifiants de
    // paire d'exécutions évitent les doublons. `depuis` ne sert qu'à écarter l'avant d'un reset, s'il est posé un jour.
    d.accounts[nom].tvx = { env: env, id: id, nom: c.nom || String(id) };
    await saveUserData(d);
    envoyerReady();
    rafraichirPanneau();
  }
  window.tvxLier = function (sel) { var cle = sel.getAttribute('data-cle'); var nom = sel.value; if (nom) tvxLier(cle, nom); };
  window.tvxLierCle = function (cle, nom) { return tvxLier(cle, nom); };   // liaison directe (tests, futur)
  window.tvxDelier = async function (nom) {
    if (!tvxAutorise()) return;
    var d = getUserData(); if (!d || !d.accounts[nom] || !d.accounts[nom].tvx) return;
    if (typeof jdConfirmer === 'function' && !await jdConfirmer({ titre: 'Délier ce compte de Tradovate ?', texte: 'Les trades déjà reçus restent dans son carnet. Les nouveaux ne seront plus synchronisés.', ok: 'Délier' })) return;
    delete d.accounts[nom].tvx; await saveUserData(d); envoyerReady(); rafraichirPanneau();
  };
  window.tvxIgnorer = async function (cle) {
    if (!tvxAutorise()) return;
    var d = getUserData(); if (!d) return; d.tvsync = d.tvsync || {}; d.tvsync.ignores = d.tvsync.ignores || {}; d.tvsync.ignores[cle] = 1;
    await saveUserData(d); rafraichirPanneau();
  };
  window.tvxActiver = function (btn) {
    if (!tvxAutorise()) return;
    var v = !on(); setOn(v); if (btn) { btn.classList.toggle('on', v); btn.setAttribute('aria-checked', String(v)); }
    if (v) envoyerReady(); else versExt('ready', { uid: uid(), envoyer: [] });
    rafraichirPanneau();
  };

  /* ── Mon profil → Préférences → Synchro Tradovate ── */
  /* Un compte démo de Minotor (outils/demo/) se relie aussi : la liste le range à part, « Comptes démo », et son nom le dit.
     L'environnement « demo » de Tradovate ne dit rien de lui (les comptes des prop firms y sont aussi) : rien n'est supposé. */
  function estDemoMinotor(a) { return typeof estDemo === 'function' && estDemo(a); }
  function nomOption(n, a) {
    var nm = String(typeof nomDe === 'function' ? nomDe(n) : n);
    return estDemoMinotor(a) && !/d[ée]mo\b/i.test(nm) ? nm + ' · démo' : nm;
  }
  function optionsComptes(selCle) {
    var d = getUserData(); if (!d || !d.accounts) return '';
    var dejaLie = {}; Object.keys(d.accounts).forEach(function (n) { var x = d.accounts[n].tvx; if (x) dejaLie[x.env + '|' + x.id] = n; });
    var html = '<option value="">Choisir un compte…</option>';
    ['challenge', 'funded', 'demo'].forEach(function (ph) {
      var noms = Object.keys(d.accounts).filter(function (n) {
        var a = d.accounts[n]; if (a.tvx) return false;
        return ph === 'demo' ? estDemoMinotor(a) : !estDemoMinotor(a) && (a.phase || 'challenge') === ph;
      });
      if (!noms.length) return;
      html += '<optgroup label="' + (ph === 'challenge' ? 'Challenges' : ph === 'demo' ? 'Comptes démo' : 'Financés / Live') + '">';
      noms.forEach(function (n) { html += '<option value="' + esc(n) + '">' + esc(nomOption(n, d.accounts[n])) + '</option>'; });
      html += '</optgroup>';
    });
    return html;
  }
  // Le serveur Tradovate d'un compte : « Démo » / « Live » ; pour qui a des comptes démo dans Minotor, « Tradovate démo » (sa bulle
  // dit que ce n'est pas un compte démo de Minotor).
  function envHTML(env) {
    var d = getUserData(), dm = d && d.accounts && Object.keys(d.accounts).some(function (n) { return estDemoMinotor(d.accounts[n]); });
    if (!dm) return env === 'live' ? 'Live' : 'Démo';
    return '<span class="tvx-env" data-tip="' + esc(env === 'live' ? 'Le serveur réel de Tradovate.' : 'Le serveur démo de Tradovate, celui des comptes des prop firms aussi : ce n’est pas un compte démo de Minotor.') + '">'
      + (env === 'live' ? 'Tradovate live' : 'Tradovate démo') + '</span>';
  }
  /* 9 novembre 2026 (demande de l'utilisateur : « déplacer les infos qu'on retrouve dans Mon profil concernant la synchronisation
     dans Mes comptes (challenge, financé, live et démo) : ça doit être visible dans Mes comptes, pas dans Mon profil ») : le
     panneau ne se dessine plus que pour une phase de Mes comptes (opts.phase : challenge, funded, live, demo — comptes-sync.js) ;
     sans phase (l'appel de Mon profil), rien. Une phase montre ses comptes reliés et les comptes détectés dans Tradovate qui lui
     reviennent (la phase devinée par tvnDevine). */
  function phaseMesComptes(n, d) {
    var a = d.accounts[n]; if (estDemoMinotor(a)) return 'demo';
    var ph = phaseDe(n, d);
    return ph === 'funded' && typeof estLive === 'function' && estLive(a) ? 'live' : ph;
  }
  function phaseDetecte(c) {
    try { var t = typeof window.tvnDevine === 'function' ? window.tvnDevine(c).type : ''; return t === 'funded' || t === 'live' ? t : 'challenge'; } catch (e) { return 'challenge'; }
  }
  // Les comptes vus dans Tradovate, ni reliés ni ignorés, et la phase où ils se rangeraient (les pastilles de Mes comptes).
  window.tvxDetectes = function () {
    if (!tvxAutorise() || !on()) return [];
    var d = (typeof getUserData === 'function') ? getUserData() : null; if (!d || !d.accounts) return [];
    var lies = {}; Object.keys(d.accounts).forEach(function (n) { var x = d.accounts[n].tvx; if (x) lies[x.env + '|' + x.id] = 1; });
    var ig = ignores();
    return Object.keys(TVX.vus).filter(function (cle) { return !lies[cle] && !ig[cle]; }).map(function (cle) {
      var c = TVX.vus[cle] || {};
      return { cle: cle, nom: String(c.nom || c.id || cle), env: c.env, taille: c.taille || 0, phase: phaseDetecte(c), c: c };
    });
  };
  window.tvxPhaseCompte = function (n) { var d = getUserData(); return d && d.accounts && d.accounts[n] ? phaseMesComptes(n, d) : ''; };
  function tvSyncProfilHTML(opts) {
    var ph = opts && opts.phase; if (!ph) return '';          // plus dans Mon profil : dans Mes comptes, phase par phase
    // La synchro est celle de Hichem seulement : pour tout autre membre, pas même le panneau (ni son nom).
    if (!tvxAutorise()) return '';
    var d = (typeof getUserData === 'function') ? getUserData() : null;
    if (!d) return '';
    var tous = Object.keys(d.accounts || {}).filter(function (n) { return d.accounts[n].tvx; });
    var relies = tous.filter(function (n) { return phaseMesComptes(n, d) === ph; });
    // Sans l'extension ni compte relié, le panneau ne s'affiche que pour un admin (les deux le sont ; adtAdmin lit aussi l'adresse
    // Gmail sans ses points).
    if (!TVX.ext && !tous.length && !((typeof adminAutorise === 'function' && adminAutorise()) || (typeof adtAdmin === 'function' && adtAdmin(tvxEmail())))) return '';
    var vusTous = Object.keys(TVX.vus).filter(function (cle) { return !tous.some(function (n) { return (d.accounts[n].tvx.env + '|' + d.accounts[n].tvx.id) === cle; }) && !ignores()[cle]; });
    var vus = vusTous.filter(function (cle) { return phaseDetecte(TVX.vus[cle]) === ph; });
    var actif = on();
    // L'état dit la vérité : « active » (vert) ne veut pas dire qu'un compte est relié.
    var etat;
    if (!TVX.ext) etat = '<span class="tvx-pt"></span> Extension non détectée';
    else if (!actif) etat = '<span class="tvx-pt att"></span> Extension présente · synchro en pause';
    else if (relies.length) etat = '<span class="tvx-pt on"></span> ' + relies.length + ' compte' + (relies.length > 1 ? 's' : '') + ' relié' + (relies.length > 1 ? 's' : '') + ' · synchro active';
    else if (vus.length) etat = '<span class="tvx-pt on"></span> Extension active · ' + (vus.length > 1 ? vus.length + ' comptes détectés' : '1 compte détecté') + ' à relier';
    else if (tous.length) etat = '<span class="tvx-pt on"></span> Synchro active · aucun compte de cette phase relié';
    else etat = '<span class="tvx-pt att"></span> Extension active · en attente de ton onglet Tradovate';

    var h = '<div class="pf-pref tvx-pref" id="tvx-pref" data-phase="' + esc(ph) + '"><div style="flex:1">'
      + '<b>Synchro Tradovate</b>'
      + '<span>Tes trades arrivent tout seuls dans Minotor pendant que tu trades, via l’extension de navigateur. En lecture seule : jamais ton mot de passe.</span>'
      + '<div class="tvx-etat">' + etat + '</div>' + (TVX.ext && actif ? fluxLigne() + relDiagLigne() : '');

    if (!TVX.ext) {
      h += '<div class="tvx-aide">Installe l’extension « Minotor pour Tradovate » dans ce navigateur (Chrome, Edge, Brave ou Arc : les étapes et le lien juste en dessous), ouvre <b>trader.tradovate.com</b>, puis reviens ici.</div>';
    } else {
      if (relies.length) {
        h += '<div class="tvx-relies">';
        relies.forEach(function (n) {
          var x = d.accounts[n].tvx, cb = x.cbl || null, ok = !!(cb && (cb.s === 200 || cb.jours));
          var marque = x.histo ? ' · <em class="tvx-ok">✓ historique importé</em>'
            : ok && cb.jours ? ' · <em class="tvx-ok">✓ ' + cb.jours + ' jour' + (cb.jours > 1 ? 's' : '') + ' repris</em>' : '';
          h += '<div class="tvx-lie"><div><b>' + esc(typeof nomDe === 'function' ? nomDe(n) : n) + (estDemoMinotor(d.accounts[n]) && typeof jdDemoPil === 'function' ? jdDemoPil() : '') + '</b>'
            + '<span>' + esc(x.nom) + ' · ' + envHTML(x.env) + marque + '</span>' + cblLigne(x) + repLigne(x) + autoLigne(x) + releveLigne(x) + exactesLigne(n, d) + fraisLigne(n, d) + soldeLigne(n, d) + '</div>'
            + '<button type="button" class="settings-btn tvx-x" onclick="tvxDelier(\'' + esc(n).replace(/'/g, "\\'") + '\')">Délier</button></div>';
          // L'étape guidée : tant que le relevé n'est pas importé, les trois clics à faire dans Tradovate — pour tout
          // l'historique, ou, quand le solde l'a déjà donné jour par jour, pour le détail de chaque trade.
          if (!x.histo) {
            h += '<div class="tvx-guide"><div class="tvx-guide-t">' + (ok && cb.jours ? 'Le détail de chaque trade (facultatif)' : 'Récupérer tout l’historique de ce compte') + '</div>'
              + '<div class="tvx-guide-f tvx-guide-a">L’extension ouvre ce relevé toute seule dans Tradovate quand ce compte y est affiché et que tu n’as aucune position. Tu peux aussi le faire toi-même :</div>'
              + '<ol class="tvx-guide-l">'
              + '<li>Dans <b>Tradovate</b>, ouvre <b>Rapports</b> (onglet <b>Performance</b>) sur le compte <b>' + esc(x.nom) + '</b>.</li>'
              + '<li>Dans <b>Date</b>, choisis <b>Plage personnalisée</b> depuis l’ouverture du compte (ou <b>Semaine dernière</b>, <b>Ce mois</b>…).</li>'
              + '<li>Clique sur <b>Aller</b> (ou <b>Télécharger le CSV</b>).</li>'
              + '</ol>'
              + '<div class="tvx-guide-f">' + (ok && cb.jours
                ? 'Minotor complète tes séances passées avec leurs trades (heures, prix, sens), sans doublon. Le P&amp;L de chaque jour, lui, est déjà là.'
                : 'Dès que le relevé s’affiche, Minotor range tout seul tes séances passées sur la carte, sans doublon : Tradovate ne les donne que dans ses relevés. À faire une fois par compte, ton onglet Minotor ouvert ; le direct, lui, arrive tout seul pendant que tu trades.') + '</div></div>';
          }
        });
        h += '</div>';
      }
      if (vus.length) {
        h += '<div class="tvx-vus"><div class="tvx-vus-t">Détectés dans Tradovate, à relier :</div>';
        vus.forEach(function (cle) {
          var c = TVX.vus[cle];
          h += '<div class="tvx-vu"><div><b>' + esc(c.nom || c.id) + '</b><span>' + envHTML(c.env) + (c.taille ? ' · $' + Math.round(c.taille / 1000) + 'K' : '') + '</span></div>'
            + '<div class="tvx-vu-a">' + (typeof tvnOuvrir === 'function' ? '<button type="button" class="settings-btn tvx-cree" onclick="tvnOuvrir(\'' + esc(cle) + '\')">Créer dans Minotor</button>' : '')
            + '<select class="jd-sel" data-cle="' + esc(cle) + '" onchange="tvxLier(this)">' + optionsComptes(cle) + '</select>'
            + '<button type="button" class="settings-btn tvx-x" onclick="tvxIgnorer(\'' + esc(cle) + '\')" data-tip="Ne plus proposer ce compte">Ignorer</button></div></div>';
        });
        h += '</div>';
      }
      if (!relies.length && !vus.length && (tous.length || vusTous.length)) {
        h += '<div class="tvx-aide">Aucun compte de cette phase n’est relié. Un compte détecté dans Tradovate apparaît dans la phase qui lui correspond (une pastille sur Challenges, Financés ou Live) ; tu peux le relier à n’importe quel compte Minotor.</div>';
      } else if (!relies.length && !vus.length) {
        h += '<div class="tvx-aide">Ouvre <b>trader.tradovate.com</b>, connecte-toi et va jusqu’à tes comptes : ils apparaîtront ici, à relier. Si tu viens de mettre l’extension à jour, <b>recharge l’onglet Tradovate</b> — un onglet ouvert avant la mise à jour garde l’ancien code et ne parle plus à l’extension.</div>';
      }
    }
    h += '</div>'
      + '<button type="button" class="pf-sw' + (actif ? ' on' : '') + '" role="switch" aria-checked="' + actif + '" aria-label="Synchro Tradovate sur cet appareil" onclick="tvxActiver(this)"><i></i></button>'
      + '</div>';
    return h;
  }
  window.tvSyncProfilHTML = tvSyncProfilHTML;
  /* Où en est l'historique du solde d'un compte relié (0.6) : en route, repris, déjà là, ou refusé par Tradovate (avec
     ce que Minotor a vu, pour qu'on sache quoi corriger). */
  function cblLigne(x) {
    var cb = x.cbl;
    // 0.8 : l'extension ne demande plus rien à Tradovate (il n'y donne que la séance en cours) ; ce qu'une 0.6 ou une 0.7 a
    // rapporté n'est dit que s'il a servi (des séances reprises).
    if (!cb || !(cb.n || cb.jours)) return '';
    if (cb.n) return '<span class="tvx-cbl">' + cb.n + ' séance' + (cb.n > 1 ? 's' : '') + ' reprise' + (cb.n > 1 ? 's' : '') + (cb.par === 'soldes' ? ' de tes soldes Tradovate jour par jour' : ' de ton solde Tradovate') + (cb.de ? ', depuis le ' + esc(jourCourt(cb.de)) : '') + (cb.deja ? ' ; ' + cb.deja + ' déjà dans Minotor' : '') + '.</span>';
    return '<span class="tvx-cbl">Ses journées passées étaient déjà dans Minotor.</span>';
  }
  /* Ce que chaque source de Tradovate a donné (0.7 : le code, le nombre de lignes, la première et la dernière journée), gardé
     avec l'historique du solde. */
  var SRC_NOMS = [['executions', 'exécution', 'exécutions'], ['trades', 'trade', 'trades'], ['ordres', 'ordre', 'ordres'],
    ['soldes', 'solde de jour', 'soldes de jour'], ['mouvements', 'mouvement du solde', 'mouvements du solde']];
  function srcPropre(src) {
    var o = {};
    SRC_NOMS.forEach(function (k) {
      var x = src[k[0]]; if (!x || typeof x !== 'object') return;
      o[k[0]] = { s: Number(x.s) || 0, n: Number(x.n) || 0, de: /^\d{4}-\d{2}-\d{2}$/.test(String(x.de)) ? x.de : '', a: /^\d{4}-\d{2}-\d{2}$/.test(String(x.a)) ? x.a : '' };
    });
    return o;
  }
  // La reprise du solde (repriseSolde), tant que le relevé n'est pas arrivé.
  function repLigne(x) {
    var r = x.rep; if (!r || x.histo) return '';
    if (r.d) return '<span class="tvx-cbl">Reprise du solde Tradovate : ' + (r.v > 0 ? '+' : '') + tvxUsd(r.v) + ' au ' + esc(jourCourt(r.d)) + ', en attendant le détail de ton relevé.</span>';
    if (r.non) return '<span class="tvx-cbl">Ton solde Tradovate est ' + tvxUsd(-r.v) + ' sous celui de Minotor : un payout pas encore enregistré ? Le relevé tranchera.</span>';
    return '';
  }
  // Le relevé que l'extension ouvre seule (releve.js, 0.9) : où elle en est pour ce compte.
  var AUTO_ETAPES = { fenetre: 'la fenêtre des rapports', date: 'la période', aller: 'le bouton Aller', reponse: 'la réponse du relevé', perf: 'l’onglet Performance', cadre: 'le relevé affiché dans sa fenêtre', erreur: 'une erreur' };
  function autoLigne(x) {
    if (x.histo && !x.hsr) return '';
    var a = TVX.auto && TVX.auto[x.env + '|' + x.id];
    if (!TVX.ext) return '';
    if (!a) return '<span class="tvx-cbl">L’extension ouvrira son relevé toute seule dès que ce compte sera affiché dans Tradovate, sans position ouverte.</span>';
    var h = a.at ? new Date(a.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
    if (a.etat === 'ok') {
      // 0.10.6 : les journées relevées une à une après l'année
      var jj = a.jours, sj = '';
      if (jj && jj.etat === 'ok' && jj.n > 0) sj = ' Puis ' + jj.ok + ' journée' + (jj.ok > 1 ? 's' : '') + ' relevée' + (jj.ok > 1 ? 's' : '') + ' une à une : chacune prend son Total P/L de Tradovate.';
      else if (jj && JOURS_ETAPES[jj.etat]) sj = ' Les journées une à une se sont arrêtées (' + JOURS_ETAPES[jj.etat] + ')' + (jj.n ? ' : ' + (jj.ok || 0) + ' sur ' + jj.n : '') + '.';
      return '<span class="tvx-cbl">Relevé ouvert tout seul dans Tradovate' + (h ? ' à ' + h : '') + ' : tes séances arrivent.' + esc(sj) + '</span>';
    }
    if (a.etat === 'bouton') {
      // 0.10.5 : les menus que l'extension a ouverts elle-même, et ce qu'elle y a vu (des intitulés de l'interface de Tradovate)
      var M = a.menus && Array.isArray(a.menus.vus) ? a.menus : null, vu = '';
      if (M && M.vus.length) vu = ' Menus ouverts : ' + M.vus.slice(0, 4).map(function (x) { return '« ' + String(x.m || '?').slice(0, 24) + ' »' + (x.l && x.l.length ? ' (' + x.l.slice(0, 6).map(function (y) { return String(y).slice(0, 32); }).join(', ') + ')' : ' (rien ne s’est ouvert)'); }).join(' · ') + '.';
      else if (M) vu = ' Elle n’a trouvé aucun menu à ouvrir en haut de Tradovate.';
      return '<span class="tvx-cbl">L’extension ne trouve pas le bouton Rapports de Tradovate' + (h ? ' (essai à ' + h + ')' : '') + '.' + esc(vu) + ' Ouvre tes rapports une fois toi-même : elle retiendra le chemin.</span>';
    }
    if (a.etat === 'compte') return '<span class="tvx-cbl">Le relevé ouvert montrait un autre compte : affiche ce compte dans Tradovate (en haut, « Compte »).</span>';
    return '<span class="tvx-cbl">L’extension n’a pas pu lire ton relevé (' + esc(AUTO_ETAPES[a.etat] || a.etat || '?') + ') : ouvre-le une fois toi-même, comme ci-dessous.</span>';
  }
  /* Ce que l'onglet Tradovate a lu aujourd'hui (extension 0.10) : les exécutions, les trades qui en sortent, et ce qui en
     retient (le contrat — le symbole —, l'ordre — le compte —, la position du jour). Rien quand l'onglet se tait. */
  function fluxLigne() {
    var F = TVX.flux || {}, L = [];
    Object.keys(F).forEach(function (env) {
      var x = F[env], g = x && x.diag;
      if (!g || Date.now() - Number(x.derniere || 0) > 150000) return;
      var pl = function (n, s, p) { return n + ' ' + (n > 1 ? p : s); };
      var t = (Object.keys(F).length > 1 ? (env === 'live' ? 'Live · ' : 'Démo · ') : '') + 'Aujourd’hui, ton onglet Tradovate a lu '
        + pl(g.exec || 0, 'exécution', 'exécutions') + ' → ' + pl(g.trades || 0, 'trade', 'trades') + (g.secours ? ' (dont ' + g.secours + (g.secours > 1 ? ' appariés' : ' apparié') + ' par Minotor)' : '');
      var m = [];
      if (g.attente) m.push(pl(g.attente, 'trade s’apparie', 'trades s’apparient') + ' (quelques secondes)');
      if (g.contrat) m.push(pl(g.contrat, 'trade attend', 'trades attendent') + ' son contrat : recharge l’onglet Tradovate');
      if (g.compte) m.push(pl(g.compte, 'exécution attend', 'exécutions attendent') + ' son ordre : recharge l’onglet Tradovate');
      if (g.incomplet || g.position) m.push('une partie des exécutions du jour manque : recharge l’onglet Tradovate');
      L.push('<span class="tvx-flux">' + esc(t) + (m.length ? ' · <em class="tvx-ecart">' + esc(m.join(' · ')) + '</em>' : '') + '.</span>');
    });
    return L.join('');
  }
  // Ce que l'extension a vu des relevés (0.10.4) : le dernier, sa forme et ce qu'elle en a lu — ce qu'il faut pour corriger.
  function relDiagLigne() {
    var L = TVX.reldiag || [], r = L[L.length - 1];
    if (!TVX.ext) return '';
    if (!r) return '<span class="tvx-flux">Aucun relevé vu par l’extension pour l’instant : ouvre Rapports dans Tradovate, Date « Cette année », puis Aller.</span>';
    var h = r.at ? new Date(r.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
    var forme = { page: 'lu à l’écran', html: 'page HTML', csv: 'CSV', json: 'JSON' + (r.cles && r.cles.length ? ' (' + r.cles.join(', ') + ')' : ''), erreur: 'refusé (' + r.statut + ')', autre: 'forme inconnue',
      vide: 'vu mais illisible : ' + (r.nom || '?') + (r.cles && r.cles.length ? ' (' + r.cles.join(', ') + ')' : '') }[r.forme] || r.forme;
    return '<span class="tvx-flux">Dernier relevé vu par l’extension' + (h ? ' à ' + h : '') + ' : ' + esc(String(r.hote || '')) + ' · ' + esc(forme) + (r.compte ? ' · compte ' + esc(String(r.compte)) : '')
      + ' · ' + (r.n ? r.n + ' trade' + (r.n > 1 ? 's' : '') + ' lu' + (r.n > 1 ? 's' : '') : 'aucun trade lu') + '.</span>';
  }
  // Les frais réels du jour, lus dans Tradovate (0.10.3).
  function fraisLigne(n, d) {
    var C = tvCtxDe(n, phaseDe(n, d)); if (!C || !C.tv || !C.tv.fraisS) return '';
    var j = todayISOsafe(), src = C.tv.fraisS[j], f = C.tv.fraisJour[j];
    if (typeof f !== 'number') return '';
    if (src === 's') return '<span class="tvx-cbl">Frais réels du jour : ' + tvxUsd(f) + ', d’après ton P&amp;L Tradovate.</span>';
    if (src === 'r1') return '<span class="tvx-cbl">Frais réels du jour : ' + tvxUsd(f) + ', d’après ton relevé Tradovate.</span>';
    if (src === 'f') return '<span class="tvx-cbl">Frais du jour : ' + tvxUsd(f) + ' au tarif réel de Tradovate (' + String(d.accounts[n].tvx.fpc).replace('.', ',') + ' $ par contrat).</span>';
    return '';
  }
  // Le dernier relevé que Minotor a lu pour ce compte (0.10.2) : ses journées, ses trades, le tarif réel appris.
  var JOURS_ETAPES = { perso: 'la période « Date personnalisée » introuvable', champ: 'le champ « Jour » introuvable', aller: 'le bouton Aller', lecture: 'le relevé de la journée n’est pas venu', autre: 'Tradovate a montré une autre période', attente: 'pas de réponse du relevé', erreur: 'une erreur', geste: 'tu as repris la main' };
  /* 0.10.6 : combien de journées ont leurs frais exacts (leur propre relevé, ou le P&L de Tradovate du jour) et combien se
     partagent le reste du total de l'année. */
  function exactesLigne(n, d) {
    var C = tvCtxDe(n, phaseDe(n, d)); if (!C || !C.tv || !C.tv.frel || !C.tv.fraisS) return '';
    var R = C.tv.frel, ex = 0, rp = 0;
    Object.keys(R.q || {}).forEach(function (j) { var s = C.tv.fraisS[j]; if (s === 'r1' || s === 's') ex++; else if (s === 'r') rp++; });
    if (!ex && !rp) return '';
    var t = 'Frais de Tradovate : total du relevé ' + tvxUsd(R.f) + (rp ? ' · ' + ex + ' journée' + (ex > 1 ? 's' : '') + ' au centime, ' + rp + ' qui se partage' + (rp > 1 ? 'nt' : '') + ' le reste (l’extension les relève une à une)' : ' · toutes les journées au centime') + '.';
    return '<span class="tvx-cbl">' + esc(t) + '</span>';
  }
  function releveLigne(x) {
    var r = x.hder; if (!r || !r.de) return '';
    var per = r.de === r.a ? 'du ' + jourCourt(r.de) : 'du ' + jourCourt(r.de) + ' au ' + jourCourt(r.a);
    var h = r.at ? new Date(r.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
    return '<span class="tvx-cbl">Dernier relevé lu' + (h ? ' à ' + h : '') + ' : ' + esc(per) + ' · ' + r.n + ' trade' + (r.n > 1 ? 's' : '') + ' sur ' + r.j + ' journée' + (r.j > 1 ? 's' : '')
      + (x.fpc ? ' · frais réels ' + String(x.fpc).replace('.', ',') + ' $ par contrat' : '') + (r.j === 1 && !x.histo ? '. Pour tes séances d’avant, ouvre-le sur « Cette année ».' : '.') + '</span>';
  }
  function jourCourt(iso) { var t = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return isNaN(t) ? iso : t.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  /* Le gain que Tradovate donne, face à celui de Minotor (séances − payouts) : l'écart se voit. Le gain, pas le solde : chez
     Tradovate, le solde de départ n'est pas toujours la taille du compte (le live de Take Profit Trader part de 0 $ — bug du
     8 novembre 2026 : « écart −$24,067.72 » sur un compte à +$932.28). Le départ vient de l'historique du solde (cbl.depart) ;
     sans lui, la taille du compte seulement quand le solde en est proche, sinon rien n'est dit. */
  function soldeLigne(n, d) {
    var a = d.accounts[n], x = a && a.tvx, cb = x && x.cb;
    if (!cb || cb.amt == null || !isFinite(Number(cb.amt)) || typeof cptEtat !== 'function' || a.state === 'blown') return '';
    var E; try { E = cptEtat(n, d, phaseDe(n, d)); } catch (e) { return ''; }
    if (!E || !isFinite(E.solde) || !isFinite(E.size)) return '';
    var t = Number(cb.amt), dep = x.cbl && x.cbl.depart != null && isFinite(Number(x.cbl.depart)) ? Number(x.cbl.depart) : null;
    if (dep == null && E.size > 0 && Math.abs(t - E.size) < E.size * 0.5) dep = E.size;
    if (dep == null) return '';
    var gt = Math.round((t - dep) * 100) / 100, gm = Math.round((E.solde - E.size) * 100) / 100, ec = Math.round((gt - gm) * 100) / 100;
    if (Math.abs(ec) < 1) return '<span class="tvx-solde">Gain ' + (gt > 0 ? '+' : '') + tvxUsd(gt) + ' · le même dans Minotor.</span>';
    return '<span class="tvx-solde">Gain chez Tradovate ' + (gt > 0 ? '+' : '') + tvxUsd(gt) + ' · dans Minotor ' + (gm > 0 ? '+' : '') + tvxUsd(gm)
      + (Math.abs(ec) >= 5 ? ' · <em class="tvx-ecart">écart ' + (ec > 0 ? '+' : '') + tvxUsd(ec) + '</em>' : '') + '</span>';
  }

  function rafraichirPanneau() {
    // Mes comptes : la plaque de la synchro (le panneau dedans), les pastilles des phases, le bloc de « Nouveau compte »
    // (comptes-sync.js, un redessin par rafale) ; sans elle, le panneau seul
    if (typeof window.tscMaj === 'function') { try { window.tscMaj(); } catch (e) {} return; }
    var pref = document.getElementById('tvx-pref');
    if (pref && pref.parentNode) { var tmp = document.createElement('div'); tmp.innerHTML = tvSyncProfilHTML({ phase: pref.getAttribute('data-phase') }); var neuf = tmp.firstChild; if (neuf) pref.parentNode.replaceChild(neuf, pref); else pref.remove(); }
  }

  /* ── Démarrage ── */
  function tvxDemarrer() {
    // Un autre membre que Hichem : la synchro n'existe pas pour lui (elle s'arrête, l'extension n'apprend rien).
    if (!tvxAutorise()) { tvxArreter(); return; }
    if (TVX.ext) marquerExt();
    if (TVX.demarre) { envoyerReady(); return; }
    TVX.demarre = true;
    ecouter();
    versExt('whois');
    // L'extension peut se charger après nous : on redemande une fois.
    setTimeout(function () { versExt('whois'); }, 1500);
    // Les comptes que l'extension avait donnés avant la connexion : à relier, ou proposés à la création.
    if (Object.keys(TVX.vus).length) { rafraichirPanneau(); proposerLiaison(); }
  }
  window.tvxDemarrer = tvxDemarrer;
  /* La synchro à l'arrêt, pour un membre qui ne l'a pas : on cesse d'écouter l'extension et on oublie ce qu'elle a dit
     avant la connexion (sa présence, ses comptes, ses positions). Rien ne lui est envoyé. */
  function tvxArreter() {
    if (TVX.ecoute) { window.removeEventListener('message', surMessage, false); TVX.ecoute = false; }
    TVX.ext = false; TVX.vus = {}; TVX.positions = {}; TVX.demarre = false;
    try { delete document.documentElement.dataset.tvxExt; } catch (e) {}
    var b = document.getElementById('tvx-banc'); if (b) b.remove();
  }
  window.tvxArreter = tvxArreter;
  // On écoute l'extension dès le chargement, AVANT la connexion : elle donne les comptes Tradovate vus
  // dès que la page est prête, et ne les redonne plus ensuite (bug du 18 octobre 2026 : un onglet Tradovate
  // déjà ouvert, la page Minotor rechargée → « en attente de ton onglet Tradovate » pour toujours). Avant la connexion,
  // rien n'est envoyé ni montré ; un membre connecté qui n'est pas Hichem arrête tout (surMessage, tvxDemarrer).
  function ecouter() { if (TVX.ecoute) return; TVX.ecoute = true; window.addEventListener('message', surMessage, false); }
  ecouter();

  /* Les notifications de la synchro (un nouveau compte Tradovate, un payout vu dans le solde, la fin d'une séance que la
     synchro a vue) : seulement pour qui a la synchro. Pour un autre membre connecté, celles qu'un passage d'avant a
     laissées dans la cloche en partent — ni dans la liste, ni dans le compte de la pastille, ni en bulle. L'état des
     notifications (notifEtat, outils/barre/barre.js) est la seule source de la cloche : c'est là qu'on les retire. */
  var TVX_NOTIFS = { 'tvx-compte': 1, 'tvx-payout': 1, 'debrief': 1 };
  function tvxNotifPropre(N) {
    if (!N || !Array.isArray(N.liste) || !horsSynchro()) return N;
    if (N.liste.some(function (x) { return x && TVX_NOTIFS[x.t]; })) N.liste = N.liste.filter(function (x) { return !(x && TVX_NOTIFS[x.t]); });
    return N;
  }
  window.tvxNotifPropre = tvxNotifPropre;
  (function () {
    var oN = window.notifEtat;
    if (typeof oN === 'function') window.notifEtat = function () { return tvxNotifPropre(oN.apply(this, arguments)); };
  })();
  // Au cas où la page est déjà prête et connectée.
  if (document.readyState !== 'loading') setTimeout(function () { if (uid()) tvxDemarrer(); }, 300);
})();
