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
  var PERIODES = /^(aujourd['’]hui|today|hier|yesterday|cette semaine|this week|semaine derni[eè]re|last week|ce mois(-ci)?|this month|mois dernier|last month|cette ann[ée]e|this year|ann[ée]e derni[eè]re|last year|plage personnalis[ée]e|personnalis[ée]e?|custom( range)?|--)$/i;
  var vus = {};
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
  function lire() {
    if (!document.body) return;
    var ths = document.querySelectorAll('th, td'), tete = false;
    for (var i = 0; i < ths.length && i < 4000; i++) { if (/^buy price$/i.test(txt(ths[i]))) { tete = true; break; } }
    if (!tete) return;
    var L = lignes(), csv = P.tableauPerf(L), res = P.resumePerf ? P.resumePerf(L) : null;
    var n = csv ? Math.max(0, csv.split('\n').length - 1) : 0;
    if (!n) return;
    var compte = compteIci(), env = envici();
    var emp = env + '|' + compte + '|' + csv.length + '|' + csv.slice(0, 80) + '|' + csv.slice(-80) + '|' + JSON.stringify(res);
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
  async function choisirAnnee() {
    var ss = document.querySelectorAll('select');
    for (var i = 0; i < ss.length; i++) for (var k = 0; k < ss[i].options.length; k++) {
      if (CETTE_ANNEE.test(String(ss[i].options[k].text || '').trim())) {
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
    presser(cand);
    var opt = await attendre(function () {
      var o = document.querySelectorAll('li, [role=option], div, span, a, button');
      for (var x = 0; x < o.length; x++) if (o[x] !== cand && o[x].children.length <= 1 && CETTE_ANNEE.test(txt(o[x])) && visible(o[x])) return o[x];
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
  var enCours = false;
  async function relever(ordre) {
    if (enCours || !ordre || Date.now() - (ordre.at || 0) > 60000) return;
    var aller = boutonAller(); if (!aller) return;               // pas le cadre du relevé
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
