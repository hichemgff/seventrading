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
  function tvxAutorise() { var e = tvxEmail(); return !!e && (TVX_EMAILS.indexOf(e) >= 0 || (typeof adtAdmin === 'function' && adtAdmin(e))); }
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
  function envoyerReady() { if (TVX.ext && on() && uid() && tvxAutorise()) { versExt('ready', { uid: uid(), envoyer: liens().envoyer }); cblRelire(); } }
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
    var sign = {}; C.tv.trades.forEach(function (t) { sign[tvxSign(t)] = t; });
    var neuf = [], conf = 0;
    (lot.rows || []).forEach(function (r) {
      var t = tvDepuisExt(r, tz);
      // `depuis` : un reset ou un rachat ignore les trades d'avant la liaison.
      if (x.depuis && t.date < x.depuis) return;
      // Même id qu'un trade déjà là (CSV ou extension), ou même trade importé autrement (CSV repassé par Excel) :
      // on ne le double pas ; s'il venait d'un relevé déposé et que Tradovate le redit à l'identique, il devient vérifié.
      var ex = deja[t.id] || sign[tvxSign(t)];
      if (ex) { if (tvxConfirmer(ex, t, 'x')) conf++; return; }
      deja[t.id] = t; sign[tvxSign(t)] = t; neuf.push(t);
    });
    if (!neuf.length && conf) { try { await saveUserData(d); } catch (e) {} redessiner(nom); }
    if (neuf.length) {
      C.tv.trades = (typeof tvTrier === 'function') ? tvTrier(C.tv.trades.concat(neuf)) : C.tv.trades.concat(neuf);
      var MAX = (typeof TV_MAX === 'number') ? TV_MAX : 3000;
      if (C.tv.trades.length > MAX) C.tv.trades = C.tv.trades.slice(-MAX);
      if (x.id != null) { acc.tvx = Object.assign({}, x, { vu: Date.now() }); }
      try { await tvAppliquer(true, C); } catch (e) { try { await saveUserData(d); } catch (_) {} }
      annoncer(lot, nom, neuf);
      redessiner(nom);
      // La séance du jour continue : son débrief arrivera quand plus aucun trade ne viendra (outils/comptes/debrief.js).
      var der = neuf.reduce(function (m, t) { return t.date > m ? t.date : m; }, '');
      if (typeof dbfVeiller === 'function' && der) dbfVeiller(nom, der);
    }
    // On garde le dernier solde du jour, pour le contrôle de complétude.
    if (lot.rp && lot.rp.length) { acc.tvx = Object.assign({}, acc.tvx, { rp: dernierRp(lot.rp) }); try { await saveUserData(d); } catch (e) {} }
    versExt('ack', { lotId: lot.id, ids: (lot.rows || []).map(function (r) { return String(r.id); }) });
  }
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
    var deja = {}; C.tv.trades.forEach(function (t) { deja[t.id] = t; });
    var sign = {}; C.tv.trades.forEach(function (t) { sign[tvxSign(t)] = t; });
    var neuf = [], conf = 0;
    trades.forEach(function (t) {
      if (x.depuis && t.date < x.depuis) return;        // un plancher éventuel (après un reset) reste respecté
      // Le relevé vient de Tradovate lui-même (la réponse que l'extension a captée, pas un fichier retouché) :
      // ses trades sont marqués o:'h' ; un trade déjà là (même paire d'exécutions, ou importé autrement) n'est pas
      // doublé, mais devient vérifié s'il est identique.
      t.o = 'h';
      var ex = deja[t.id] || sign[tvxSign(t)];
      if (ex) { if (tvxConfirmer(ex, t, 'h')) conf++; return; }
      deja[t.id] = t; sign[tvxSign(t)] = t; neuf.push(t);
    });
    if (!neuf.length) {
      // Tout était déjà au carnet (un relevé déposé avant la liaison) : l'historique est là, et ce que Tradovate redit
      // à l'identique devient vérifié.
      var marquer = x.id != null && !x.histo;
      if (marquer) acc.tvx = Object.assign({}, x, { histo: todayISOsafe() });
      if (conf || marquer) { try { await saveUserData(d); } catch (e) {} }
      if (conf) { toastVerifies(nom, conf); redessiner(nom); }
      rafraichirPanneau();
    }
    if (neuf.length) {
      C.tv.trades = (typeof tvTrier === 'function') ? tvTrier(C.tv.trades.concat(neuf)) : C.tv.trades.concat(neuf);
      var MAX = (typeof TV_MAX === 'number') ? TV_MAX : 3000;
      if (C.tv.trades.length > MAX) C.tv.trades = C.tv.trades.slice(-MAX);
      if (x.id != null) acc.tvx = Object.assign({}, x, { vu: Date.now(), histo: todayISOsafe() });
      try { await tvAppliquer(true, C); } catch (e) { try { await saveUserData(d); } catch (_) {} }
      toastHisto(nom, neuf.length);
      redessiner(nom);
      rafraichirPanneau();                              // le panneau de Mon profil passe à « ✓ historique importé »
    }
    versExt('histoAck', { cle: h.cle, emp: h.emp });
  }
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
  function toastHisto(nom, n) {
    var nm = (typeof nomDe === 'function') ? nomDe(nom) : nom;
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
    var parDate = {}; C.tv.trades.forEach(function (t) { parDate[t.date] = (parDate[t.date] || 0) + t.brut; });
    var pire = '';
    lot.rp.forEach(function (r) {
      var somme = Math.round((parDate[r.td] || 0) * 100) / 100;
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
      toast('Nouveau compte Tradovate : ' + esc(c.nom || c.id), 'Relie-le à un compte Minotor dans Mon profil → Synchro Tradovate.');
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
  function tvSyncProfilHTML() {
    // La synchro est celle de Hichem seulement : pour tout autre membre, pas même le panneau (ni son nom).
    if (!tvxAutorise()) return '';
    var d = (typeof getUserData === 'function') ? getUserData() : null;
    if (!d) return '';
    var relies = Object.keys(d.accounts || {}).filter(function (n) { return d.accounts[n].tvx; });
    // Sans l'extension ni compte relié, le panneau ne s'affiche que pour un admin (les deux le sont ; adtAdmin lit aussi l'adresse
    // Gmail sans ses points).
    if (!TVX.ext && !relies.length && !((typeof adminAutorise === 'function' && adminAutorise()) || (typeof adtAdmin === 'function' && adtAdmin(tvxEmail())))) return '';
    var vus = Object.keys(TVX.vus).filter(function (cle) { return !relies.some(function (n) { return (d.accounts[n].tvx.env + '|' + d.accounts[n].tvx.id) === cle; }) && !ignores()[cle]; });
    var actif = on();
    // L'état dit la vérité : « active » (vert) ne veut pas dire qu'un compte est relié.
    var etat;
    if (!TVX.ext) etat = '<span class="tvx-pt"></span> Extension non détectée';
    else if (!actif) etat = '<span class="tvx-pt att"></span> Extension présente · synchro en pause';
    else if (relies.length) etat = '<span class="tvx-pt on"></span> ' + relies.length + ' compte' + (relies.length > 1 ? 's' : '') + ' relié' + (relies.length > 1 ? 's' : '') + ' · synchro active';
    else if (vus.length) etat = '<span class="tvx-pt on"></span> Extension active · choisis un compte à relier';
    else etat = '<span class="tvx-pt att"></span> Extension active · en attente de ton onglet Tradovate';

    var h = '<div class="pf-pref tvx-pref" id="tvx-pref"><div style="flex:1">'
      + '<b>Synchro Tradovate</b>'
      + '<span>Tes trades arrivent tout seuls dans Minotor pendant que tu trades, via l’extension de navigateur. En lecture seule : jamais ton mot de passe.</span>'
      + '<div class="tvx-etat">' + etat + '</div>';

    if (!TVX.ext) {
      h += '<div class="tvx-aide">Installe l’extension « Minotor pour Tradovate » dans ce navigateur (Chrome, Edge, Brave ou Arc), ouvre <b>trader.tradovate.com</b>, puis reviens ici.</div>';
    } else {
      if (relies.length) {
        h += '<div class="tvx-relies">';
        relies.forEach(function (n) {
          var x = d.accounts[n].tvx, cb = x.cbl || null, ok = !!(cb && (cb.s === 200 || cb.jours));
          var marque = x.histo ? ' · <em class="tvx-ok">✓ historique importé</em>'
            : ok && cb.jours ? ' · <em class="tvx-ok">✓ ' + cb.jours + ' jour' + (cb.jours > 1 ? 's' : '') + ' repris</em>' : '';
          h += '<div class="tvx-lie"><div><b>' + esc(typeof nomDe === 'function' ? nomDe(n) : n) + (estDemoMinotor(d.accounts[n]) && typeof jdDemoPil === 'function' ? jdDemoPil() : '') + '</b>'
            + '<span>' + esc(x.nom) + ' · ' + envHTML(x.env) + marque + '</span>' + cblLigne(x) + (x.cbl ? srcLigne(x.cbl.src) : '') + soldeLigne(n, d) + '</div>'
            + '<button type="button" class="settings-btn tvx-x" onclick="tvxDelier(\'' + esc(n).replace(/'/g, "\\'") + '\')">Délier</button></div>';
          // L'étape guidée : tant que le relevé n'est pas importé, les trois clics à faire dans Tradovate — pour tout
          // l'historique, ou, quand le solde l'a déjà donné jour par jour, pour le détail de chaque trade.
          if (!x.histo) {
            h += '<div class="tvx-guide"><div class="tvx-guide-t">' + (ok && cb.jours ? 'Le détail de chaque trade (facultatif)' : 'Récupérer tout l’historique de ce compte') + '</div>'
              + '<ol class="tvx-guide-l">'
              + '<li>Dans <b>Tradovate</b>, ouvre <b>Rapports&nbsp;→&nbsp;Performance</b>.</li>'
              + '<li>Choisis <b>' + esc(x.nom) + '</b> et la période depuis l’ouverture du compte.</li>'
              + '<li>Clique sur <b>Download CSV</b>.</li>'
              + '</ol>'
              + '<div class="tvx-guide-f">' + (ok && cb.jours
                ? 'Minotor complète tes séances passées avec leurs trades (heures, prix, sens), sans doublon. Le P&amp;L de chaque jour, lui, est déjà là.'
                : 'Minotor range tout seul tes trades passés sur la carte, sans doublon. À faire une fois par compte ; le direct, lui, arrive tout seul pendant que tu trades.') + '</div></div>';
          }
        });
        h += '</div>';
      }
      if (vus.length) {
        h += '<div class="tvx-vus"><div class="tvx-vus-t">Comptes Tradovate vus, à relier :</div>';
        vus.forEach(function (cle) {
          var c = TVX.vus[cle];
          h += '<div class="tvx-vu"><div><b>' + esc(c.nom || c.id) + '</b><span>' + envHTML(c.env) + (c.taille ? ' · $' + Math.round(c.taille / 1000) + 'K' : '') + '</span></div>'
            + '<div class="tvx-vu-a">' + (typeof tvnOuvrir === 'function' ? '<button type="button" class="settings-btn tvx-cree" onclick="tvnOuvrir(\'' + esc(cle) + '\')">Créer dans Minotor</button>' : '')
            + '<select class="jd-sel" data-cle="' + esc(cle) + '" onchange="tvxLier(this)">' + optionsComptes(cle) + '</select>'
            + '<button type="button" class="settings-btn tvx-x" onclick="tvxIgnorer(\'' + esc(cle) + '\')" data-tip="Ne plus proposer ce compte">Ignorer</button></div></div>';
        });
        h += '</div>';
      }
      if (!relies.length && !vus.length) {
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
    if (!cb) return x.histo ? '' : '<span class="tvx-cbl">L’historique de son solde arrive tout seul dès que ton onglet Tradovate est ouvert.</span>';
    var tr = cb.src && cb.src.trades && cb.src.trades.s === 200 ? cb.src.trades.n : 0;
    if (tr && !cb.n) return '<span class="tvx-cbl">' + tr + ' trade' + (tr > 1 ? 's' : '') + ' de ce compte repris de Tradovate, avec leurs heures et leurs prix.</span>';
    if (cb.s !== 200 && !cb.n && !cb.jours) return x.histo ? '' : '<span class="tvx-cbl">Tradovate n’a pas donné l’historique du solde' + (cb.s ? ' (code ' + esc(String(cb.s)) + ')' : '') + ' : il reste le relevé Performance.</span>';
    if (cb.n) return '<span class="tvx-cbl">' + cb.n + ' séance' + (cb.n > 1 ? 's' : '') + ' reprise' + (cb.n > 1 ? 's' : '') + (cb.par === 'soldes' ? ' de tes soldes Tradovate jour par jour' : ' de ton solde Tradovate') + (cb.de ? ', depuis le ' + esc(jourCourt(cb.de)) : '') + (cb.deja ? ' ; ' + cb.deja + ' déjà dans Minotor' : '') + '.</span>';
    if (cb.jours) return '<span class="tvx-cbl">Ses journées passées étaient déjà dans Minotor.</span>';
    var g = '';
    if (cb.ex && cb.ex.length) g = ' (' + cb.ex.map(function (e) { return esc(e.t) + (e.d ? ' le ' + esc(jourCourt(e.d)) : '') + ' : ' + (e.v > 0 ? '+' : '') + tvxUsd(e.v); }).join(' ; ') + ')';
    else if (cb.diag && cb.diag.n) {
      g = ' (' + cb.diag.n + ' ligne' + (cb.diag.n > 1 ? 's' : '') + (cb.diag.types && cb.diag.types.length ? ' : ' + esc(cb.diag.types.join(', ')) : '');
      if (cb.lus != null && cb.diag.n > cb.lus) g += ' — ' + (cb.diag.n - cb.lus) + ' sans montant lisible' + (cb.diag.cles && cb.diag.cles.length ? ', champs : ' + esc(cb.diag.cles.join(', ')) : '');
      g += ')';
    }
    return '<span class="tvx-cbl">Aucune journée de trading passée dans l’historique de son solde' + g + '.</span>';
  }
  /* Ce que Tradovate a donné, source par source (0.7) : « 94 exécutions (6 nov.) · 2 soldes de jour · 1 mouvement du solde ».
     Une source refusée dit son code. */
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
  function srcLigne(src) {
    if (!src) return '';
    var p = [];
    SRC_NOMS.forEach(function (k) {
      var x = src[k[0]]; if (!x) return;
      if (x.s !== 200) { p.push(k[2] + ' : code ' + esc(String(x.s || '?'))); return; }
      var t = x.n + ' ' + (x.n > 1 ? k[2] : k[1]);
      if (x.n && x.de) t += ' (' + esc(jourMini(x.de)) + (x.a && x.a !== x.de ? ' → ' + esc(jourMini(x.a)) : '') + ')';
      p.push(t);
    });
    return p.length ? '<span class="tvx-cbl tvx-src">Tradovate a donné : ' + p.join(' · ') + '.</span>' : '';
  }
  function jourMini(iso) { var t = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return isNaN(t) ? iso : t.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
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
    var pref = document.getElementById('tvx-pref');
    if (pref && pref.parentNode) { var tmp = document.createElement('div'); tmp.innerHTML = tvSyncProfilHTML(); var neuf = tmp.firstChild; if (neuf) pref.parentNode.replaceChild(neuf, pref); }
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
