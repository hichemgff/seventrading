/* Minotor pour Tradovate — le cœur de lecture du flux.
 *
 * Ce fichier ne lit QUE ce que l'onglet Tradovate du trader reçoit déjà. Il ne
 * parle à aucun serveur, n'ouvre aucune socket, ne touche jamais au mot de passe
 * ni au jeton. Il transforme les trames du WebSocket de trader.tradovate.com en
 * trades aller-retour, au format que Minotor sait déjà importer (le relevé CSV
 * « Performance »). Rien de plus.
 *
 * Il tourne à deux endroits : dans l'onglet Tradovate (monde principal, via
 * hook.js) et dans le service worker de l'extension (importScripts). Il est aussi
 * lu tel quel par le test Node (outils/tests/tvxparse.mjs), d'où le double export
 * en pied (CommonJS + global), sans aucune syntaxe de module.
 *
 * Protocole Tradovate (documenté : partner.tradovate.com, docs.ninjatrader.com) :
 *   - trames entrantes : 'o' (ouverture), 'h' (battement), 'a'+<tableau JSON>,
 *     'c' (fermeture) ;
 *   - un élément du tableau est soit un événement {e:"props", d:{entityType,
 *     eventType, entity}}, soit la réponse d'une requête {s:<statut>, i:<id>,
 *     d:<corps>} ;
 *   - la première réponse de user/syncrequest (reconnue à d.users) porte tout
 *     l'état : accounts, fills, fillPairs, orders, contracts, products…
 * Les noms de champs (buyFillId, valuePerPoint…) viennent du schéma officiel.
 */
(function (root) {
  'use strict';

  // Les hôtes dont on lit la socket de trading : seulement demo et live, jamais
  // le marché (md*), le rejeu (replay) ni le mode d'essai (tryit).
  function envDeUrl(url) {
    var m = /^wss?:\/\/(demo|live)\.tradovateapi\.com\/v1\/websocket/i.exec(String(url || ''));
    return m ? m[1].toLowerCase() : null;
  }

  // Les types d'entités qu'on garde. Tout le reste est jeté à la source.
  var TYPES = {
    account: 1, order: 1, fill: 1, fillPair: 1, fillFee: 1,
    contract: 1, contractMaturity: 1, product: 1, cashBalance: 1, position: 1
  };
  // Les clés des tableaux de l'instantané (au pluriel) → le type (au singulier).
  var PLURIELS = {
    accounts: 'account', orders: 'order', fills: 'fill', fillPairs: 'fillPair',
    fillFees: 'fillFee', contracts: 'contract', contractMaturities: 'contractMaturity',
    products: 'product', cashBalances: 'cashBalance', positions: 'position'
  };

  /* Une trame entrante brute → la liste des événements {entityType, eventType,
   * entity} qu'elle porte. Robuste : une trame mal formée rend []. */
  function frames(raw) {
    var s = typeof raw === 'string' ? raw : '';
    if (!s || s.charAt(0) !== 'a') return []; // seules les trames 'a' portent des données
    var arr;
    try { arr = JSON.parse(s.slice(1)); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var m = arr[i];
      if (!m || typeof m !== 'object') continue;
      if (m.e === 'props' && m.d && m.d.entityType) {
        pousser(out, m.d.entityType, m.d.eventType, m.d.entity);
      } else if (typeof m.s === 'number' && m.d) {
        // La réponse d'une requête : soit l'instantané de synchro (d.users),
        // soit une liste/lecture (contract/items…). On ne prend que du 200.
        if (m.s === 200) snapshot(out, m.d);
      }
    }
    return out;
  }

  function pousser(out, type, eventType, entity) {
    if (!TYPES[type] || entity == null) return;
    var ev = eventType || 'Updated';
    if (Array.isArray(entity)) {
      for (var i = 0; i < entity.length; i++) out.push({ t: type, ev: ev, e: entity[i] });
    } else {
      out.push({ t: type, ev: ev, e: entity });
    }
  }

  /* Un corps de réponse. L'instantané de synchro est un objet de tableaux
   * nommés (d.users existe). Une lecture à la demande (contract/items) est un
   * tableau d'entités du type demandé — mais on ne connaît pas le type depuis
   * le corps seul ; on devine par les champs (un contrat a name + contractMaturityId). */
  function snapshot(out, d) {
    if (d && typeof d === 'object' && !Array.isArray(d)) {
      var vu = false;
      Object.keys(PLURIELS).forEach(function (k) {
        var l = d[k];
        if (Array.isArray(l)) { vu = true; for (var i = 0; i < l.length; i++) pousser(out, PLURIELS[k], 'Created', l[i]); }
      });
      // 0.10 : la lecture d'UNE entité, que l'appli demande pour elle-même (contract/find, contract/item, product/find…) :
      // c'est souvent ainsi qu'arrive le contrat qu'on trade (son nom, MNQZ5), qui n'est pas toujours dans l'instantané.
      if (!vu) { var type = devinerType(d); if (type) pousser(out, type, 'Updated', d); }
      return;
    }
    if (Array.isArray(d)) {
      for (var i = 0; i < d.length; i++) {
        var type = devinerType(d[i]);
        if (type) pousser(out, type, 'Updated', d[i]);
      }
    }
  }

  // Une entité d'une liste à la demande, sans son type : on le reconnaît aux champs.
  function devinerType(e) {
    if (!e || typeof e !== 'object') return null;
    if (e.contractMaturityId != null && e.name != null) return 'contract';
    if (e.valuePerPoint != null) return 'product';
    if (e.productId != null && e.expirationMonth !== undefined) return 'contractMaturity';
    if (e.buyFillId != null && e.sellFillId != null) return 'fillPair';
    // 0.10 : les listes que l'appli demande pour ses onglets (ordres, exécutions, positions, soldes, comptes). Un rapport
    // d'exécution (execType, ordStatus) n'est jamais pris pour une exécution.
    if (e.accountId != null && e.realizedPnL !== undefined) return 'cashBalance';
    if (e.accountId != null && e.contractId != null && e.netPos !== undefined) return 'position';
    if (e.orderId != null && e.contractId != null && e.price != null && (e.action === 'Buy' || e.action === 'Sell')
        && e.execType === undefined && e.ordStatus === undefined) return 'fill';
    if (e.accountId != null && e.ordStatus !== undefined && e.execType === undefined) return 'order';
    if (e.clearingFee !== undefined || e.commission !== undefined) return 'fillFee';
    if (e.name != null && e.userId != null && e.accountType !== undefined) return 'account';
    return null;
  }

  /* Le magasin d'entités, par type et par id. Idempotent : la même entité reçue
   * deux fois (reconnexion, écho) n'ajoute rien. On n'efface jamais sur Deleted
   * ni Invalidate : l'archivage de fin de séance ne doit pas retirer un trade
   * déjà envoyé à Minotor. */
  function Store() {
    this.account = {}; this.order = {}; this.fill = {}; this.fillPair = {};
    this.fillFee = {}; this.contract = {}; this.contractMaturity = {}; this.product = {};
    this.cashBalance = {}; this.position = {};
  }
  Store.prototype.ingest = function (events) {
    for (var i = 0; i < events.length; i++) {
      var ev = events[i], e = ev.e;
      if (!e || e.id == null) {
        // cashBalance est repéré par (accountId, tradeDate) plutôt que par id.
        if (ev.t === 'cashBalance' && e && e.accountId != null) {
          this.cashBalance[e.accountId + '|' + tdIso(e.tradeDate)] = e;
        }
        continue;
      }
      if (ev.ev === 'Deleted' || ev.ev === 'Invalidate') continue;
      var tbl = this[ev.t];
      if (tbl) tbl[e.id] = Object.assign({}, tbl[e.id], e);
    }
  };

  // tradeDate peut être {year,month,day} (objet du flux) ou déjà 'YYYY-MM-DD'.
  function tdIso(td) {
    if (!td) return '';
    if (typeof td === 'string') return td.slice(0, 10);
    if (td.year) return td.year + '-' + p2(td.month) + '-' + p2(td.day);
    return '';
  }
  function p2(n) { n = String(n == null ? '' : n); return n.length < 2 ? '0' + n : n; }

  // L'horodatage d'un fill en millisecondes UTC (timestamp ISO « 2026-10-16T13:31:02Z »).
  function ms(iso) { var t = Date.parse(String(iso || '')); return isFinite(t) ? t : null; }

  // La racine d'un contrat : « MNQZ6 » → « MNQ » (secours quand le produit manque).
  function racine(sym) {
    var s = String(sym || '').toUpperCase().trim();
    var m = /^([A-Z0-9]{1,4}?)([FGHJKMNQUVXZ])(\d{1,2})$/.exec(s);
    return m ? m[1] : s.replace(/\d+$/, '');
  }
  // Valeur du point de secours, par racine (vérifiée au CME). Ne sert que si le
  // produit n'est pas encore arrivé dans le flux.
  var VPP = { NQ: 20, MNQ: 2, ES: 50, MES: 5, YM: 5, MYM: 0.5, RTY: 5, M2K: 5, CL: 1000, MCL: 100, GC: 100, MGC: 10, '6E': 125000, '6A': 100000, '6B': 62500, '6C': 100000, '6J': 12500000, ZB: 1000, ZN: 1000, ZF: 1000, ZT: 2000, NG: 10000, SI: 5000, HG: 25000, ZC: 50, ZS: 50, ZW: 50 };

  /* Retrouver le compte d'un fill (un fill n'a pas d'accountId) : par son ordre. */
  function compteDuFill(store, fill) {
    if (!fill) return null;
    if (fill.accountId != null) return fill.accountId;
    var o = fill.orderId != null ? store.order[fill.orderId] : null;
    return o && o.accountId != null ? o.accountId : null;
  }

  // La valeur du point d'un contrat : contract → contractMaturity → product.
  function vppDuContrat(store, contractId, sym) {
    var c = contractId != null ? store.contract[contractId] : null;
    if (c && c.contractMaturityId != null) {
      var cm = store.contractMaturity[c.contractMaturityId];
      if (cm && cm.productId != null) {
        var pr = store.product[cm.productId];
        if (pr && pr.valuePerPoint != null) return Number(pr.valuePerPoint);
      }
    }
    var r = racine(sym);
    return VPP[r] != null ? VPP[r] : null;
  }

  function symDuContrat(store, contractId) {
    var c = contractId != null ? store.contract[contractId] : null;
    return c && c.name ? String(c.name) : '';
  }

  /* Les trades (paires d'exécutions) prêts pour Minotor. Chaque fillPair donne
   * une ligne, reliée à ses deux fills, au contrat et au produit. On n'émet une
   * ligne que lorsqu'on a tout ce qu'il faut : les deux fills (donc les heures),
   * le symbole et la valeur du point. Les paires incomplètes attendent le reste
   * du flux. Jamais de P&L deviné.
   * 0.10 : quand Tradovate ne donne pas la paire (l'appli web ne s'abonne pas toujours aux fillPairs), le secours
   * l'apparie lui-même, premier entré premier sorti comme Tradovate (`secours`), 8 s après la sortie (le temps que la
   * vraie paire arrive : elle a les mêmes identifiants). `info` (facultatif) reçoit ce qui manque, pour le diagnostic. */
  var SECOURS_MS = 8000;
  function ligne(store, env, b, s, q, pa, pv) {
    var tb = ms(b.timestamp), ts = ms(s.timestamp);
    if (tb == null || ts == null) return { manque: 'heure' };
    var contractId = b.contractId != null ? b.contractId : s.contractId;
    var sym = symDuContrat(store, contractId);
    if (!sym) return { manque: 'contrat' };
    var vpp = vppDuContrat(store, contractId, sym);
    if (vpp == null) return { manque: 'valeur' };
    var cid = compteDuFill(store, b);
    if (cid == null) cid = compteDuFill(store, s);
    if (cid == null) return { manque: 'compte' };
    var acc = store.account[cid];
    return { row: {
      id: b.id + '-' + s.id,
      sym: sym,
      q: Math.abs(Number(q) || 0),
      pa: Number(pa),
      pv: Number(pv),
      vpp: vpp,
      tb: tb, ts: ts,
      td: tdIso(b.tradeDate || s.tradeDate),
      cid: cid,
      cnom: acc && acc.name ? String(acc.name) : String(cid),
      env: env || null
    } };
  }
  function rows(store, env, now, info) {
    now = now || Date.now();
    var out = [], pris = {}, vues = {};
    var keys = Object.keys(store.fillPair);
    for (var i = 0; i < keys.length; i++) {
      var fp = store.fillPair[keys[i]];
      if (!fp || fp.buyFillId == null || fp.sellFillId == null) continue;
      var q = Math.abs(Number(fp.qty) || 0);
      pris[fp.buyFillId] = (pris[fp.buyFillId] || 0) + q; pris[fp.sellFillId] = (pris[fp.sellFillId] || 0) + q;
      vues[fp.buyFillId + '-' + fp.sellFillId] = 1;
      var bf = store.fill[fp.buyFillId], sf = store.fill[fp.sellFillId];
      if (!bf || !sf) { if (info) info.sansExec = (info.sansExec || 0) + 1; continue; }
      var r = ligne(store, env, bf, sf, fp.qty, fp.buyPrice, fp.sellPrice);
      if (r.row) out.push(r.row); else if (info) info[r.manque] = (info[r.manque] || 0) + 1;
    }
    if (info) info.paires = keys.length;
    secours(store, env, now, pris, vues, out, info);
    return out;
  }
  /* Le secours : les exécutions du jour d'un compte et d'un contrat appariées premier entré premier sorti, à partir de la
   * position du matin (prevPos : refermée d'abord, sans ligne — son exécution d'ouverture est d'un autre jour). Seulement
   * quand on a TOUTES les exécutions du jour : leur somme égale ce que la position dit avoir acheté et vendu (bought,
   * sold). Jamais une paire que Tradovate a donnée, ni une exécution qu'elle a déjà appariée. */
  function secours(store, env, now, pris, vues, out, info) {
    var G = {};
    Object.keys(store.fill).forEach(function (id) {
      var f = store.fill[id];
      if (!f || f.active === false || (f.action !== 'Buy' && f.action !== 'Sell')) return;
      var t = ms(f.timestamp), q = Math.abs(Number(f.qty) || 0);
      if (t == null || !q || f.contractId == null) return;
      var cid = compteDuFill(store, f);
      if (cid == null) { if (info) info.sansCompte = (info.sansCompte || 0) + 1; return; }
      var k = cid + '|' + f.contractId + '|' + tdIso(f.tradeDate);
      (G[k] = G[k] || []).push({ f: f, t: t, q: q, s: f.action === 'Buy' ? 1 : -1 });
    });
    if (info) info.exec = Object.keys(store.fill).length;
    Object.keys(G).forEach(function (k) {
      var p = k.split('|'), cid = p[0], contractId = p[1], td = p[2];
      // toutes ses exécutions déjà appariées par Tradovate : rien à faire (ni à dire)
      if (!G[k].some(function (x) { return (pris[x.f.id] || 0) < x.q; })) return;
      var pos = null;
      Object.keys(store.position).some(function (pk) {
        var x = store.position[pk];
        if (x && String(x.accountId) === cid && String(x.contractId) === contractId && tdIso(x.tradeDate) === td) { pos = x; return true; }
        return false;
      });
      if (!pos) { if (info) info.sansPosition = (info.sansPosition || 0) + 1; return; }
      var L = G[k].sort(function (a, b) { return a.t - b.t || (Number(a.f.id) - Number(b.f.id)); });
      var achat = 0, vente = 0;
      L.forEach(function (x) { if (x.s > 0) achat += x.q; else vente += x.q; });
      if ((pos.bought != null && Number(pos.bought) !== achat) || (pos.sold != null && Number(pos.sold) !== vente)) {
        if (info) info.incomplet = (info.incomplet || 0) + 1; return;
      }
      var prev = Number(pos.prevPos) || 0;
      var file = prev ? [{ fantome: true, s: prev > 0 ? 1 : -1, reste: Math.abs(prev) }] : [];
      L.forEach(function (x) {
        var reste = x.q;
        while (reste > 0 && file.length && file[0].s === -x.s) {
          var lot = file[0], q = Math.min(lot.reste, reste);
          if (!lot.fantome) paire(lot.x, x, q);
          lot.reste -= q; reste -= q;
          if (!lot.reste) file.shift();
        }
        if (reste > 0) file.push({ x: x, s: x.s, reste: reste });
      });
    });
    function paire(a, b, q) {
      var buy = a.s > 0 ? a : b, sell = a.s > 0 ? b : a;
      var bf = buy.f, sf = sell.f;
      if (vues[bf.id + '-' + sf.id]) return;                                          // Tradovate l'a donnée
      if ((pris[bf.id] || 0) >= Math.abs(Number(bf.qty) || 0) || (pris[sf.id] || 0) >= Math.abs(Number(sf.qty) || 0)) return;
      if (now - Math.max(buy.t, sell.t) < SECOURS_MS) { if (info) info.attente = (info.attente || 0) + 1; return; }
      var r = ligne(store, env, bf, sf, q, bf.price, sf.price);
      if (r.row) { out.push(r.row); if (info) info.secours = (info.secours || 0) + 1; }
      else if (info) info[r.manque] = (info[r.manque] || 0) + 1;
    }
  }
  /* Le diagnostic du flux (0.10), pour le popup et Mon profil : combien d'exécutions, de paires et de trades l'onglet a
   * lus, et ce qui manque (le contrat, le compte, la position…). Que des nombres, jamais un montant. */
  function diag(store, env, now) {
    var info = {};
    var L = rows(store, env, now, info);
    return { at: now || Date.now(), exec: info.exec || 0, paires: info.paires || 0, trades: L.length, secours: info.secours || 0,
      attente: info.attente || 0, contrat: info.contrat || 0, compte: (info.compte || 0) + (info.sansCompte || 0),
      position: info.sansPosition || 0, incomplet: info.incomplet || 0, sansExec: info.sansExec || 0,
      contrats: Object.keys(store.contract).length, ordres: Object.keys(store.order).length, comptes: Object.keys(store.account).length };
  }

  // La liste des comptes vus dans le flux, pour proposer la liaison à Minotor.
  function comptes(store, env) {
    return Object.keys(store.account).map(function (id) {
      var a = store.account[id];
      return { env: env || null, id: Number(id) || id, nom: a && a.name ? String(a.name) : String(id),
               nickname: a && a.nickname ? String(a.nickname) : '', taille: a && a.evaluationSize != null ? Number(a.evaluationSize) : null };
    });
  }

  // Les soldes du jour par compte : le P&L réalisé (realizedPnL, le contrôle de complétude), le solde du compte
  // (amount) et son heure — Minotor y voit un retrait (un payout) quand le solde baisse sans trade.
  function soldes(store) {
    return Object.keys(store.cashBalance).map(function (k) {
      var cb = store.cashBalance[k];
      var o = { cid: cb.accountId, td: tdIso(cb.tradeDate), pnl: Number(cb.realizedPnL) || 0 };
      if (cb.amount != null && isFinite(Number(cb.amount))) o.amt = Math.round(Number(cb.amount) * 100) / 100;
      var t = ms(cb.timestamp); if (t != null) o.ts = t;
      return o;
    });
  }

  /* Les positions ouvertes, compte par compte (l'horloge de la position du Mode Trading) : la position de Tradovate
   * (netPos, netPrice) et l'heure où elle s'est ouverte, lue sur les exécutions du jour — depuis la position du matin
   * (prevPos), le dernier passage de zéro à une position, ou d'un sens à l'autre. Une position venue d'un jour
   * d'avant, sans exécution qui l'ouvre aujourd'hui : t0 = null (« depuis un autre jour »). */
  function positions(store, env) {
    var out = [];
    Object.keys(store.position).forEach(function (k) {
      var p = store.position[k];
      if (!p || p.accountId == null || p.contractId == null) return;
      var net = Number(p.netPos) || 0;
      if (!net) return;
      var sym = symDuContrat(store, p.contractId);
      if (!sym) return;
      var fills = Object.keys(store.fill).map(function (id) { return store.fill[id]; }).filter(function (f) {
        return f && f.contractId === p.contractId && compteDuFill(store, f) === p.accountId && ms(f.timestamp) != null && (f.action === 'Buy' || f.action === 'Sell');
      }).sort(function (a, b) { return ms(a.timestamp) - ms(b.timestamp); });
      var run = Number(p.prevPos) || 0, t0 = null;
      fills.forEach(function (f) {
        var avant = run, d = (f.action === 'Buy' ? 1 : -1) * Math.abs(Number(f.qty) || 0);
        run += d;
        if ((avant === 0 && run !== 0) || (avant * run < 0)) t0 = ms(f.timestamp);
      });
      var acc = store.account[p.accountId];
      out.push({ cid: p.accountId, cnom: acc && acc.name ? String(acc.name) : String(p.accountId), env: env || null,
        sym: sym, q: net, px: p.netPrice != null && isFinite(Number(p.netPrice)) ? Number(p.netPrice) : null,
        vpp: vppDuContrat(store, p.contractId, sym), t0: t0 });
    });
    return out.sort(function (a, b) { return String(a.cid).localeCompare(String(b.cid)) || a.sym.localeCompare(b.sym); });
  }

  /* L'historique du solde d'un compte (0.6) : la réponse de « cashBalanceLog/deps », réduite à ce que Minotor en lit —
   * l'heure (ts, ms UTC), la journée de bourse (td), le genre du mouvement (t : TradePaired, Commission, Withdrawal…),
   * son montant (v, le delta) et s'il vient d'une exécution (fp). Rien d'autre : ni commentaire, ni identifiant
   * d'opérateur. Un mouvement sans montant lisible est laissé. null si la réponse n'est pas une liste. */
  function journalSolde(d) {
    if (!Array.isArray(d)) return null;
    var out = [];
    d.forEach(function (e) {
      if (!e || typeof e !== 'object' || e.delta == null) return;
      var v = Number(e.delta);
      if (!isFinite(v)) return;
      out.push({ ts: ms(e.timestamp), td: tdIso(e.tradeDate), t: String(e.cashChangeType || ''),
        v: Math.round(v * 100) / 100, fp: (e.fillPairId != null || e.fillId != null) ? 1 : 0 });
    });
    return out;
  }
  // Ce que la réponse a d'utile au diagnostic, sans aucun montant : le nombre de lignes, les champs, les genres vus.
  function diagSolde(d) {
    if (!Array.isArray(d)) return { n: 0, cles: [], types: [], liste: false };
    var cles = {}, types = {};
    d.slice(0, 50).forEach(function (e) { if (e && typeof e === 'object') Object.keys(e).forEach(function (k) { cles[k] = 1; }); });
    d.forEach(function (e) { if (e && e.cashChangeType != null) types[String(e.cashChangeType)] = 1; });
    return { n: d.length, cles: Object.keys(cles).sort().slice(0, 30), types: Object.keys(types).sort().slice(0, 30), liste: true };
  }
  // Les réponses à des requêtes dans une trame « a[...] » : [{i, s, d}] (seulement celles dont l'id est demandé).
  function reponses(data, veut) {
    if (typeof data !== 'string' || data.charAt(0) !== 'a') return [];
    var arr; try { arr = JSON.parse(data.slice(1)); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (x) { return x && typeof x === 'object' && x.i != null && veut(x.i); });
  }

  /* 0.7 : les soldes d'un compte jour par jour (la réponse de « cashBalance/deps ») — un par journée de bourse : la journée,
   * le solde du compte (amount), le P&L réalisé de la journée (realizedPnL) et l'heure. Seulement ce compte. */
  function soldesHisto(d, cid) {
    if (!Array.isArray(d)) return null;
    var out = [];
    d.forEach(function (e) {
      if (!e || typeof e !== 'object' || (cid != null && e.accountId != null && String(e.accountId) !== String(cid))) return;
      var td = tdIso(e.tradeDate); if (!td || e.amount == null || !isFinite(Number(e.amount))) return;
      out.push({ td: td, amt: Math.round(Number(e.amount) * 100) / 100, pnl: Math.round((Number(e.realizedPnL) || 0) * 100) / 100, ts: ms(e.timestamp) });
    });
    return out.sort(function (a, b) { return a.td < b.td ? -1 : a.td > b.td ? 1 : 0; });
  }
  /* Ce qu'une source a donné pour un compte, sans montant : le code, le nombre de lignes du compte, la première et la dernière
   * journée. Pour les exécutions et leurs paires, le compte se lit par l'ordre (magasin). r = {s, d} ou rien (pas demandée). */
  function etendue(type, r, store, cid) {
    if (!r) return null;
    var o = { s: Number(r.s) || 0, n: 0, de: '', a: '' };
    if (!Array.isArray(r.d)) return o;
    var c = String(cid);
    r.d.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var compte = null, jour = '';
      if (type === 'fill') { compte = compteDuFill(store, e); jour = tdIso(e.tradeDate) || isoDe(e.timestamp); }
      else if (type === 'fillPair') { var f = store && store.fill[e.buyFillId]; compte = f ? compteDuFill(store, f) : null; jour = f ? (tdIso(f.tradeDate) || isoDe(f.timestamp)) : ''; }
      else { compte = e.accountId; jour = tdIso(e.tradeDate) || isoDe(e.timestamp); }
      if (compte == null || String(compte) !== c) return;
      o.n++;
      if (jour && (!o.de || jour < o.de)) o.de = jour;
      if (jour && (!o.a || jour > o.a)) o.a = jour;
    });
    return o;
  }
  function isoDe(t) { var x = ms(t); return x == null ? '' : new Date(x).toISOString().slice(0, 10); }

  /* 0.8 : le relevé « Performance » vu par « Aller » (Go) arrive en HTML, pas en CSV. Ses lignes de tableau (une liste de
   * cellules par ligne, lues par le crochet) → le CSV que Minotor sait lire (tvLire) : symbole, quantité, prix, heures, P&L.
   * L'en-tête est cherché parmi les lignes (« SYMBOL · QTY · BUY PRICE · BUY TIME · DURATION · SELL TIME · SELL PRICE ·
   * P&L ») ; le relevé n'y donne pas les identifiants des exécutions : chaque ligne reçoit les siens (v<n>, w<n>), pour que
   * deux lignes identiques (un ordre scindé) restent deux trades. '' si aucun tableau de trades n'est trouvé. */
  function cleCol(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, ''); }
  var COLS_VUE = { symbol: ['symbol', 'contract'], qty: ['qty', 'quantity'], buyPrice: ['buyprice'], sellPrice: ['sellprice'],
    pnl: ['pandl', 'pnl', 'pl'], boughtTimestamp: ['buytime', 'boughttimestamp', 'boughttime'], soldTimestamp: ['selltime', 'soldtimestamp', 'soldtime'] };
  function tableauPerf(lignes) {
    if (!Array.isArray(lignes)) return '';
    var col = null, out = [], n = 0;
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    for (var i = 0; i < lignes.length; i++) {
      var L = Array.isArray(lignes[i]) ? lignes[i] : [];
      if (!col) {
        var cles = L.map(cleCol), c = {}, ok = true;
        Object.keys(COLS_VUE).forEach(function (k) {
          var j = -1; COLS_VUE[k].some(function (a) { j = cles.indexOf(a); return j >= 0; });
          if (j < 0) ok = false; c[k] = j;
        });
        if (ok) col = c;
        continue;
      }
      var v = {}; Object.keys(col).forEach(function (k) { v[k] = L[col[k]] == null ? '' : String(L[col[k]]).trim(); });
      if (!v.symbol || !/\d/.test(v.qty) || !/\d/.test(v.boughtTimestamp) || !/\d/.test(v.soldTimestamp)) continue;
      n++;
      out.push([v.symbol, v.qty, v.buyPrice, v.sellPrice, v.pnl, v.boughtTimestamp, v.soldTimestamp, 'v' + n, 'w' + n].map(q).join(','));
    }
    if (!out.length) return '';
    return 'symbol,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,buyFillId,sellFillId\n' + out.join('\n');
  }
  /* 0.9 : le bloc « ALL TRADES » du même relevé — ses frais réels (« Trade Fees & Comm. »), ses contrats, son brut et son net
   * (demande de l'utilisateur, 8 novembre 2026 : « le total n'est pas bon, il faut récupérer le montant ici »). Le premier de
   * chaque libellé (les blocs PROFIT et LOSING TRADES ne les ont pas). null s'il n'y a pas de frais. */
  function montantVue(s) {
    var t = String(s == null ? '' : s).replace(/[$\s,]/g, ''), neg = /^\(.*\)$/.test(t) || /^-/.test(t);
    var n = parseFloat(t.replace(/[()\-]/g, ''));
    return isFinite(n) ? (neg ? -n : n) : null;
  }
  var RES_VUE = { tradefeesandcomm: 'frais', tradefeesandcommission: 'frais', ofcontracts: 'contrats', grosspl: 'brut', grosspandl: 'brut', totalpl: 'net', totalpandl: 'net' };
  function resumePerf(lignes) {
    if (!Array.isArray(lignes)) return null;
    var o = {};
    lignes.forEach(function (L) {
      if (!Array.isArray(L) || L.length < 2) return;
      var k = RES_VUE[cleCol(L[0])]; if (!k || o[k] != null) return;
      var v = montantVue(L[1]); if (v != null) o[k] = v;
    });
    if (o.frais == null) return null;
    o.frais = Math.abs(o.frais);
    return o;
  }

  var API = {
    envDeUrl: envDeUrl, frames: frames, Store: Store, rows: rows, diag: diag, SECOURS_MS: SECOURS_MS,
    comptes: comptes, soldes: soldes, positions: positions, racine: racine, tdIso: tdIso, VPP: VPP,
    journalSolde: journalSolde, diagSolde: diagSolde, reponses: reponses, soldesHisto: soldesHisto, etendue: etendue,
    tableauPerf: tableauPerf, resumePerf: resumePerf
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root) root.TVXParse = API;
})(typeof self !== 'undefined' ? self : this);
