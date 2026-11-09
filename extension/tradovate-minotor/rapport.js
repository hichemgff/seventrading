/* Le relevé tel qu'il s'affiche (0.10.4, 9 novembre 2026) — dans chaque cadre des pages de Tradovate et de son serveur de
 * rapports, monde isolé.
 *
 * Le vrai Tradovate n'a jamais livré un seul relevé à Minotor : le relevé « Performance » s'affiche dans un cadre (une page du
 * serveur de rapports, ses tableaux et ses graphiques), que l'extension ne regardait pas — ni sa requête, ni son contenu. Ce
 * script lit, en lecture seule, ce qui est À L'ÉCRAN : le tableau des trades (SYMBOL, QTY, BUY PRICE, BUY TIME… P&L) et le bloc
 * ALL TRADES (les frais réels), les met au format que Minotor sait lire (parse.js : tableauPerf, resumePerf) et les confie au
 * service worker. Jamais le jeton, aucune requête.
 *
 * Et quand l'ouverture automatique du relevé (releve.js, dans la page principale) le lui demande (relever, sur le disque de
 * l'extension), le cadre qui porte le bouton « Aller » choisit « Cette année » dans sa liste « Date » (une vraie liste ou une
 * liste maison) et clique « Aller » — rien d'autre. */
(function () {
  'use strict';
  if (window.__tvxRapport) return;
  window.__tvxRapport = true;
  var P = (typeof self !== 'undefined' && self.TVXParse) || (typeof window !== 'undefined' && window.TVXParse);
  if (!P) return;

  var CETTE_ANNEE = /^(cette ann[ée]e|this year)$/i;
  var UN_JOUR = /^(date personnalis[ée]e|custom date)$/i;          // 0.10.6 : une seule journée (le champ « JOUR »)
  var PERIODES = /^(aujourd['’]hui|today|hier|yesterday|cette semaine|this week|semaine derni[eè]re|last week|ce mois(-ci)?|this month|mois dernier|last month|cette ann[ée]e|this year|ann[ée]e derni[eè]re|last year|plage personnalis[ée]e|date personnalis[ée]e|personnalis[ée]e?|custom( range| date)?|--)$/i;
  var vus = {}, dernierLu = null;
  // les journées d'un relevé lu (la date la plus tôt de chaque ligne, telle que Tradovate l'affiche : MM/DD/YYYY)
  function joursDe(csv) {
    var J = {};
    String(csv || '').split('\n').slice(1).forEach(function (l) {
      var m, re = /\b(\d{2})\/(\d{2})\/(\d{4})\b/g, min = '';
      while ((m = re.exec(l))) { var iso = m[3] + '-' + m[1] + '-' + m[2]; if (!min || iso < min) min = iso; }
      if (min) J[min] = 1;
    });
    return Object.keys(J).sort();
  }
  function txt(el) { return String((el && el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function visible(el) { try { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; } catch (e) { return false; } }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function envici() { var h = location.host; return /live/i.test(h) ? 'live' : /demo/i.test(h) ? 'demo' : ''; }

  // Les lignes des tableaux de la page : une liste de cellules (texte) par ligne.
  function lignes() {
    var out = [], trs = document.querySelectorAll('tr');
    for (var i = 0; i < trs.length; i++) {
      var c = [], cs = trs[i].querySelectorAll('th,td');
      for (var k = 0; k < cs.length; k++) c.push(txt(cs[k]));
      if (c.length) out.push(c);
    }
    return out;
  }
  // Le compte du relevé : l'adresse du cadre (account=…), sinon un texte « LIVE •2171512 ».
  function compteIci() {
    try { var q = new URLSearchParams(location.search); var v = q.get('account') || q.get('accountName') || q.get('accountId'); if (v) return v; } catch (e) {}
    var m = /\b(?:LIVE|DEMO|SIM)\s*[•·]\s*([A-Za-z0-9_-]{3,40})/.exec(txt(document.body).slice(0, 20000));
    return m ? m[1] : '';
  }
  // 0.10.5 : un relevé dessiné en grille (des div, pas un <table>) — l'en-tête « BUY PRICE », la rangée qui le porte (avec SYMBOL et
  // SELL PRICE), puis les rangées sœurs du même nombre de cellules (ou celles du bloc qui suit) ; et le bloc ALL TRADES en paires
  // libellé / valeur.
  function cellules(r) { return [].slice.call(r.children).map(function (c) { return txt(c); }); }
  function lignesGrille() {
    var els = document.querySelectorAll('body *'), h = null;
    for (var i = 0; i < els.length && !h; i++) if (els[i].children.length === 0 && /^buy price$/i.test(txt(els[i]))) h = els[i];
    if (!h) return [];
    var rang = null;
    for (var c = h.parentElement, k = 0; c && k < 6 && !rang; c = c.parentElement, k++) {
      var t = cellules(c).join('|');
      if (c.children.length >= 6 && /symbol/i.test(t) && /sell price/i.test(t)) rang = c;
    }
    if (!rang) return [];
    var n = rang.children.length, out = [cellules(rang)];
    var soeurs = [].slice.call(rang.parentElement.children).filter(function (r) { return r !== rang && r.children.length === n; });
    if (!soeurs.length && rang.parentElement.nextElementSibling) soeurs = [].slice.call(rang.parentElement.nextElementSibling.children).filter(function (r) { return r.children.length === n; });
    soeurs.forEach(function (r) { out.push(cellules(r)); });
    // ALL TRADES : « Trade Fees & Comm. » et sa valeur, côte à côte
    for (var j = 0; j < els.length; j++) {
      var e = els[j]; if (e.children.length || !/^(trade fees & comm\.?|# of contracts|gross p\/l|total p\/l)$/i.test(txt(e))) continue;
      var v = e.nextElementSibling || (e.parentElement && e.parentElement.nextElementSibling);
      if (v) out.push([txt(e), txt(v)]);
    }
    return out;
  }
  // Une page qui a l'air d'un relevé mais que rien ne lit : ce qu'on y voit, pour Mon profil (jamais le contenu).
  var ditVide = 0;
  function direVide(raison) {
    if (Date.now() - ditVide < 30000) return; ditVide = Date.now();
    var d = { at: Date.now(), hote: location.host || location.protocol, chemin: location.pathname.slice(0, 60), statut: 200, nom: raison, compte: compteIci(), forme: 'vide', n: 0,
      cles: ['tableaux ' + document.querySelectorAll('table').length, 'lignes ' + document.querySelectorAll('tr').length, 'cadres ' + document.querySelectorAll('iframe').length,
        'canvas ' + document.querySelectorAll('canvas').length, window === window.top ? 'page' : 'cadre'], taille: 0 };
    try { chrome.runtime.sendMessage({ k: 'reldiag', d: d }, function () { void chrome.runtime.lastError; }); } catch (e) {}
  }
  function texteVu() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentElement; return p && /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(p.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), b = [], n, k = 0;
    while ((n = w.nextNode()) && k < 20000) { b.push(n.nodeValue); k++; }
    return b.join(' ');
  }
  function lire() {
    if (!document.body) return;
    // le texte de la page hors scripts et styles (innerText rend celui des scripts tant que le cadre n'est pas dessiné), calculé
    // seulement quand le texte brut en parle
    var brut = String(document.body.textContent || '');
    if (!/buy price/i.test(brut)) return;
    var tx = texteVu().slice(0, 200000);
    var aLAir = /buy price/i.test(tx) && /sell price/i.test(tx);
    if (!aLAir) return;
    var L = lignes(), csv = P.tableauPerf(L), res = P.resumePerf ? P.resumePerf(L) : null;
    if (!csv || csv.split('\n').length < 2) { var G = lignesGrille(); if (G.length) { csv = P.tableauPerf(G); res = res || (P.resumePerf ? P.resumePerf(G) : null); } }
    var n = csv ? Math.max(0, csv.split('\n').length - 1) : 0;
    if (!n) { direVide('tableau illisible'); return; }
    var compte = compteIci(), env = envici();
    var emp = env + '|' + compte + '|' + csv.length + '|' + csv.slice(0, 80) + '|' + csv.slice(-80) + '|' + JSON.stringify(res);
    dernierLu = { at: Date.now(), jours: joursDe(csv), compte: compte };
    if (vus[emp]) return; vus[emp] = 1;
    try {
      chrome.runtime.sendMessage({ k: 'histo', env: env, compte: compte, csv: csv, vue: 1, res: res }, function () { void chrome.runtime.lastError; });
      chrome.runtime.sendMessage({ k: 'reldiag', d: { at: Date.now(), hote: location.host, chemin: location.pathname.slice(0, 60), statut: 200, nom: 'page', compte: compte, forme: 'page', n: n, cles: [], taille: csv.length } }, function () { void chrome.runtime.lastError; });
    } catch (e) { /* extension rechargée : la page doit être rechargée */ }
  }
  var plan = 0, dernier = 0;
  function bientot() {
    if (plan) return;
    var att = Math.max(400, 1500 - (Date.now() - dernier));
    plan = setTimeout(function () { plan = 0; dernier = Date.now(); try { lire(); } catch (e) {} }, att);
  }
  try { new MutationObserver(bientot).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  bientot();
  // dans un cadre (une page de relevé, légère), une relecture toutes les 2 s en plus : on ne dépend pas des seuls changements vus
  if (window !== window.top) setInterval(function () { try { lire(); } catch (e) {} }, 2000);

  /* ── Relever (à la demande de releve.js) : « Cette année », puis Aller — seulement dans le cadre qui porte « Aller » ── */
  function boutonAller() {
    var bs = document.querySelectorAll('button, [role=button], a, input[type=button], input[type=submit]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], t = b.tagName === 'INPUT' ? String(b.value || '').trim() : txt(b);
      if (/^(aller|go)$/i.test(t) && visible(b)) return b;
    }
    return null;
  }
  function presser(el) {
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) {
      try { el.dispatchEvent(new (t.indexOf('pointer') === 0 && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window })); } catch (e) {}
    });
  }
  async function attendre(fn, ms) { var t0 = Date.now(); for (;;) { var v = fn(); if (v) return v; if (Date.now() - t0 > ms) return null; await pause(200); } }
  // « Cette année » : dans une vraie liste (le setter natif, puis input et change), sinon une liste maison (l'élément qui montre la
  // période, puis l'option).
  function choisirAnnee() { return choisirPeriode(CETTE_ANNEE); }
  async function choisirPeriode(RE) {
    var ss = document.querySelectorAll('select');
    for (var i = 0; i < ss.length; i++) for (var k = 0; k < ss[i].options.length; k++) {
      if (RE.test(String(ss[i].options[k].text || '').trim())) {
        if (ss[i].selectedIndex === k) return true;
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(ss[i], ss[i].options[k].value);
        ss[i].dispatchEvent(new Event('input', { bubbles: true })); ss[i].dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
    }
    var els = document.querySelectorAll('body *'), cand = null;
    for (var j = 0; j < els.length && !cand; j++) {
      var e = els[j]; if (e.children.length > 2 || !visible(e) || !PERIODES.test(txt(e))) continue;
      cand = e.closest('[role=combobox],[aria-haspopup],[class*=select],[class*=Select],[class*=dropdown],[class*=Dropdown],button') || e;
    }
    if (!cand) return false;
    if (RE.test(txt(cand))) return true;                      // déjà sur cette période
    presser(cand);
    var opt = await attendre(function () {
      var o = document.querySelectorAll('li, [role=option], div, span, a, button');
      for (var x = 0; x < o.length; x++) if (o[x] !== cand && o[x].children.length <= 1 && RE.test(txt(o[x])) && visible(o[x])) return o[x];
      return null;
    }, 3000);
    if (!opt) return false;
    presser(opt);
    await pause(400);
    return true;
  }
  // Dans un cadre, une fenêtre de relevé (un bouton « Aller ») : la page principale le sait (releve.js apprend le chemin du clic
  // qui l'a ouverte, et attend ce cadre pour relever).
  var signale = 0;
  function signaler() {
    if (window === window.top || Date.now() - signale < 4000 || !boutonAller()) return;
    signale = Date.now();
    try { chrome.storage.local.set({ rapportVu: { at: signale, ou: location.host } }); } catch (e) {}
  }
  try { new MutationObserver(function () { setTimeout(signaler, 300); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  setTimeout(signaler, 500);
  /* ── 0.10.6 : chaque journée relevée seule (9 novembre 2026 : « il doit prendre le Total P/L dans All trades » — le relevé de
     l'année ne donne qu'un total de frais ; celui d'une journée, ses frais exacts). Après le relevé de l'année, sur l'ordre de
     releve.js (relever.parJour) : pour chaque journée de ce relevé (les plus récentes d'abord, quarante au plus, jamais
     aujourd'hui — sa séance peut continuer —, jamais une journée déjà relevée seule : joursLus), « Date personnalisée », le champ
     « JOUR » à cette date, Aller, puis on attend que le tableau de cette journée soit lu (il part au worker comme tout relevé :
     Minotor en prend les frais exacts). Un vrai geste du trader dans le cadre, ou l'arrêt demandé par la page (releverStop),
     arrête tout. Une étape qui ne répond pas arrête la suite et le dit (releverFait.etat). ── */
  var arret = 0;
  ['mousedown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) {
    window.addEventListener(t, function (e) { if (e.isTrusted && enCours) arret = Date.now(); }, true);
  });
  function champJour() {
    var ins = [].slice.call(document.querySelectorAll('input')).filter(function (i) { return visible(i) && !/^(hidden|button|submit|checkbox|radio|range|color|file)$/i.test(i.type || ''); });
    var els = document.querySelectorAll('body *');
    for (var k = 0; k < els.length; k++) {
      var e = els[k]; if (e.children.length || !/^(jour|day)\s*:?$/i.test(txt(e))) continue;
      for (var c = e.parentElement, h = 0; c && h < 4; c = c.parentElement, h++) {
        var i = [].slice.call(c.querySelectorAll('input')).filter(function (x) { return ins.indexOf(x) >= 0; })[0];
        if (i) return i;
      }
    }
    return ins.filter(function (i) { return /^(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})$/.test(String(i.value || '').trim()); })[0] || null;
  }
  function poserJour(inp, iso) {
    var v = (inp.type === 'date' || /^\d{4}-/.test(String(inp.value || ''))) ? iso : iso.slice(5, 7) + '/' + iso.slice(8, 10) + '/' + iso.slice(0, 4);
    try { inp.focus(); } catch (e) {}
    try { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, v); } catch (e) { inp.value = v; }
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
    try { inp.blur(); } catch (e) {}
    inp.dispatchEvent(new Event('blur', { bubbles: false })); inp.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    return v;
  }
  function stocke(cles) { return new Promise(function (r) { try { chrome.storage.local.get(cles, function (o) { void chrome.runtime.lastError; r(o || {}); }); } catch (e) { r({}); } }); }
  function aujourdhui() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  async function parJour(ordre) {
    var M = dernierLu;
    if (!M || M.jours.length < 2 || Date.now() - M.at > 300000) return { etat: 'rien', ok: 0, n: 0 };
    var o = await stocke(['joursLus']), L = o.joursLus || {}, cle = M.compte || '?', faits = L[cle] || {}, auj = aujourdhui();
    var J = M.jours.filter(function (j) { return j < auj && !faits[j]; }).sort().reverse().slice(0, 40);
    try { chrome.storage.local.set({ releverFait: { at: Date.now(), ordre: ordre.at, etat: 'encours', n: J.length } }); } catch (e) {}
    var ok = 0, etat = 'ok';
    for (var i = 0; i < J.length; i++) {
      var stop = (await stocke(['releverStop'])).releverStop;
      if (arret > ordre.at || (stop && stop.at > ordre.at)) { etat = 'geste'; break; }
      if (!(await choisirPeriode(UN_JOUR))) { etat = 'perso'; break; }
      await pause(300);
      var inp = await attendre(champJour, 3000); if (!inp) { etat = 'champ'; break; }
      poserJour(inp, J[i]);
      await pause(300);
      var a = boutonAller(); if (!a) { etat = 'aller'; break; }
      var t0 = Date.now();
      a.click();
      var lu = await attendre(function () { return dernierLu && dernierLu.at > t0 && dernierLu.jours.length === 1 && dernierLu.jours[0] === J[i] ? 1 : null; }, 15000);
      if (!lu) { etat = dernierLu && dernierLu.at > t0 ? 'autre' : 'lecture'; break; }
      faits[J[i]] = Date.now(); ok++;
      L[cle] = faits; try { chrome.storage.local.set({ joursLus: L }); } catch (e) {}
      await pause(400);
    }
    return { etat: etat, ok: ok, n: J.length, j: etat === 'ok' ? undefined : J[i] };
  }
  var enCours = false;
  async function relever(ordre) {
    if (enCours || !ordre || Date.now() - (ordre.at || 0) > 60000) return;
    var aller = boutonAller(); if (!aller) return;               // pas le cadre du relevé
    if (ordre.parJour) {
      enCours = true; var r = { etat: 'erreur', ok: 0, n: 0 };
      try { r = await parJour(ordre); } catch (e) {}
      enCours = false;
      try { chrome.storage.local.set({ releverFait: Object.assign({ at: Date.now(), ordre: ordre.at, jours: 1 }, r, { etat: 'jours-' + r.etat }) }); } catch (e) {}
      return;
    }
    enCours = true;
    var etat = 'date';
    try {
      if (await choisirAnnee()) { await pause(500); var a2 = boutonAller(); if (a2) { a2.click(); etat = 'aller'; } }
    } catch (e) {}
    enCours = false;
    try { chrome.storage.local.set({ releverFait: { at: Date.now(), ordre: ordre.at, etat: etat, ou: location.host } }); } catch (e) {}
  }
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) { if (zone === 'local' && ch.relever && ch.relever.newValue) relever(ch.relever.newValue); });
  } catch (e) {}
})();
