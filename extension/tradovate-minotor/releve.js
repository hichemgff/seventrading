/* Le relevé ouvert pour toi (0.9, 8 novembre 2026) — dans l'onglet Tradovate, monde isolé.
 *
 * Tradovate ne donne les séances passées que dans ses relevés (Rapports → Performance → Aller). L'utilisateur a choisi
 * (« les deux ») : Minotor reprend tout de suite le gain manquant d'après le solde, et l'extension ouvre elle-même ce relevé
 * pour en ramener le détail — le crochet (hook.js) en lit la réponse, comme quand le trader clique. C'est l'appli Tradovate
 * qui fait la requête : jamais ton jeton.
 *
 * Ce que ce script touche, et rien d'autre :
 *   - le bouton « Rapports » de Tradovate, trouvé par son nom (title, aria-label, bulle) ou par le chemin retenu quand le
 *     trader l'a ouvert lui-même (cheminRapports) ;
 *   - dans la fenêtre « Rapports du compte » seulement : l'onglet « Performance », la liste « Date » (« Cette année »), le
 *     bouton « Aller », puis la croix qui referme la fenêtre.
 * Jamais un bouton d'ordre (INTERDIT), jamais pour un autre compte que celui affiché (son nom lu en haut de Tradovate et dans
 * la fenêtre), jamais avec une position ouverte, jamais pendant que le trader agit (un vrai clic, une touche, la molette dans
 * les 20 dernières secondes ; un geste pendant le relevé l'arrête, la fenêtre laissée telle quelle). Une fenêtre de rapports
 * déjà ouverte est au trader : on n'y touche pas. Au plus une tentative par compte toutes les six heures (cinq minutes après
 * un geste) ; où on en est, pour Minotor : autoHisto = {env|compte : {at, etat, n}}. */
(function () {
  'use strict';
  if (window.__tvxReleve) return;
  window.__tvxReleve = true;

  var OUVRIR = /^(rapports?|reports?|rapports? du compte|account reports?)$/i;
  // 0.10.5 : ce qu'on n'ouvre jamais en cherchant les menus (une déconnexion, un effacement) ; ce qui a l'air d'un déclencheur de menu
  var DANGER = /d[ée]connex|logout|log ?out|sign ?out|se d[ée]connecter|quitter|supprim|delete|effacer|r[ée]initialis|reset|liquid/i;
  var MENU = /menu|burger|\bbars?\b|toggle|dropdown|kebab|ellipsis|\bmore\b|overflow|options/i;
  var VER = (function () { try { return chrome.runtime.getManifest().version; } catch (e) { return ''; } })();
  var explore = null;                 // ce que la dernière recherche des menus a vu (pour Mon profil)
  var INTERDIT = /march[ée]|market|achat|acheter|vente|vendre|\bbuy\b|\bsell\b|limit|stop|flatten|aplatir|reverse|inverser|annuler|cancel|\bjoin\b|\bbid\b|\bask\b|ordre|order|position/i;
  var CETTE_ANNEE = /^(cette ann[ée]e|this year)$/i;
  var enCours = false, abandon = '', dernierGeste = 0, recu = false, disque = {}, rapportVuA = 0, fait = null, jours = null;
  // 0.10.4 : un relevé reçu par le service worker (lu dans un cadre par rapport.js), une fenêtre de relevé vue dans un cadre.
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) {
      if (zone !== 'local') return;
      // un relevé reçu, ou lu à l'écran (même identique au précédent) — jamais une trace sans trade lu
      if (ch.histo) recu = true;
      if (ch.relDiag && Array.isArray(ch.relDiag.newValue)) { var dr = ch.relDiag.newValue[ch.relDiag.newValue.length - 1]; if (dr && dr.n > 0) recu = true; }
      if (ch.rapportVu && ch.rapportVu.newValue) rapportVuA = Number(ch.rapportVu.newValue.at) || Date.now();
      if (ch.releverFait && ch.releverFait.newValue) fait = ch.releverFait.newValue;
    });
  } catch (e) {}
  function ouverteAilleurs(t0) { return rapportVuA >= t0 - 500; }

  // Le trader agit : un vrai geste (jamais les nôtres, isTrusted faux) repousse le relevé, et arrête celui en cours.
  ['mousedown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) {
    window.addEventListener(t, function (e) { if (e.isTrusted) { dernierGeste = Date.now(); if (enCours) abandon = 'geste'; } }, true);
  });
  // La réponse du relevé, lue par le crochet : le relevé est arrivé.
  window.addEventListener('message', function (ev) {
    if (ev.source !== window) return;
    var d = ev.data;
    if (d && d.__tvx === 1 && d.dir === 'hook' && d.histo) recu = true;
  }, false);

  function txt(el) { return String((el && el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function libelle(el) {
    if (!el || !el.getAttribute) return '';
    return ['title', 'aria-label', 'data-original-title', 'data-tooltip', 'data-tip', 'data-title']
      .map(function (a) { return el.getAttribute(a) || ''; }).filter(Boolean).join(' ').trim();
  }
  function visible(el) { try { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; } catch (e) { return false; } }
  function sur(el) { return !!el && visible(el) && !INTERDIT.test(txt(el).slice(0, 80) + ' ' + libelle(el)); }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function attendre(fn, ms) {
    var t0 = Date.now();
    for (;;) { var v = fn(); if (v) return v; if (abandon || Date.now() - t0 > ms) return null; await pause(200); }
  }

  /* ── La fenêtre des rapports : le bouton « Aller » dans un bloc qui porte aussi « Performance » et « Télécharger le CSV » ── */
  function fenetre() {
    var bs = document.querySelectorAll('button, [role=button], a, input[type=button], input[type=submit]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], t = b.tagName === 'INPUT' ? String(b.value || '').trim() : txt(b);
      if (!/^(aller|go)$/i.test(t) || !visible(b)) continue;
      for (var c = b.parentElement, k = 0; c && k < 10; c = c.parentElement, k++) {
        var tc = txt(c);
        if (/performance/i.test(tc) && /(t[ée]l[ée]charger le csv|download csv)/i.test(tc)) return { racine: c, aller: b };
      }
    }
    return null;
  }
  // La fenêtre entière (jusqu'à son titre « Rapports du compte »), pour son compte et sa croix.
  function modale(f) {
    for (var c = f.racine, k = 0; c && k < 15; c = c.parentElement, k++) if (/rapports du compte|account reports/i.test(txt(c))) return c;
    return f.racine;
  }
  // Le compte de la fenêtre : un texte qui finit par son nom (« LIVE •2171512 »), hors d'une liste de choix.
  function deCompte(m, nom) {
    var els = m.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.children.length || e.closest('select, option')) continue;
      var t = txt(e);
      if (t === nom || (t.length <= nom.length + 16 && t.slice(-nom.length) === nom && /[\s•·:-]$/.test(t.slice(0, -nom.length) || ' '))) return true;
    }
    return false;
  }
  function parTexte(m, re) {
    var els = m.querySelectorAll('button, [role=tab], a, li, div, span');
    for (var i = 0; i < els.length; i++) if (re.test(txt(els[i])) && els[i].children.length <= 2 && sur(els[i])) return els[i];
    return null;
  }
  function listeDates(m) {
    var ss = m.querySelectorAll('select');
    for (var i = 0; i < ss.length; i++) for (var k = 0; k < ss[i].options.length; k++) {
      if (CETTE_ANNEE.test(String(ss[i].options[k].text || '').trim())) return { sel: ss[i], opt: ss[i].options[k] };
    }
    return null;
  }
  // 0.10.4 : une liste maison (pas un <select>) : l'élément qui montre la période (« Aujourd'hui »…), puis l'option « Cette année »
  // (dans la fenêtre, ou posée à part dans la page).
  var PERIODES = /^(aujourd['’]hui|today|hier|yesterday|cette semaine|this week|semaine derni[eè]re|last week|ce mois(-ci)?|this month|mois dernier|last month|cette ann[ée]e|this year|plage personnalis[ée]e|custom( range)?|--)$/i;
  function presser(el) {
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) {
      try { el.dispatchEvent(new (t.indexOf('pointer') === 0 && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window })); } catch (e) {}
    });
  }
  async function listeMaison(m) {
    var els = m.querySelectorAll('*'), cand = null;
    for (var j = 0; j < els.length && !cand; j++) {
      var e = els[j]; if (e.children.length > 2 || !visible(e) || !PERIODES.test(txt(e))) continue;
      cand = e.closest('[role=combobox],[aria-haspopup],[class*=select],[class*=Select],[class*=dropdown],[class*=Dropdown],button') || e;
    }
    if (!cand || !sur(cand)) return false;
    presser(cand);
    var opt = await attendre(function () {
      var o = document.querySelectorAll('li, [role=option], div, span, a, button');
      for (var x = 0; x < o.length; x++) if (o[x] !== cand && o[x].children.length <= 1 && CETTE_ANNEE.test(txt(o[x])) && visible(o[x])) return o[x];
      return null;
    }, 3000);
    if (!opt) return false;
    presser(opt); await pause(500);
    return true;
  }
  // Une liste de React : la valeur posée par le setter natif, puis input et change (React compare et réagit).
  function choisir(o) {
    var set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    set.call(o.sel, o.opt.value);
    o.sel.dispatchEvent(new Event('input', { bubbles: true }));
    o.sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  // La croix de la fenêtre : dans la fenêtre (ou son cadre), en haut à droite de celle-ci — jamais une autre croix de
  // Tradovate (celle d'un onglet de graphique, par exemple). Sans croix, la fenêtre reste ouverte (jamais Échap).
  function fermer(m) {
    for (var c = m, k = 0; c && k < 2; c = c.parentElement, k++) {
      var R = c.getBoundingClientRect(), els = c.querySelectorAll('button, [role=button], a, span, i, div');
      for (var i = 0; i < els.length; i++) {
        var e = els[i], t = txt(e), cl = String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className || '');
        var croix = /^[×✕✖]$/.test(t) || /(^|\s)(close|fermer|modal-close|btn-close)(\s|$)/i.test(cl) || /^(close|fermer)$/i.test(libelle(e));
        if (!croix || e.children.length > 1 || !sur(e)) continue;
        var r = e.getBoundingClientRect();
        if (r.top < R.top - 2 || r.top > R.top + 90 || r.right < R.right - 140 || r.right > R.right + 2) continue;
        e.click(); return true;
      }
    }
    return false;
  }

  /* ── Le bouton « Rapports » : par son nom, sinon par le chemin retenu ── */
  // Un élément cliquable qui porte ce nom : son attribut (title, aria-label, bulle), ou son texte — aussi un texte posé dans un
  // span d'un élément de menu (on clique alors l'élément de menu).
  function boutonRapports() {
    var c = [];
    document.querySelectorAll('[title],[aria-label],[data-original-title],[data-tooltip],[data-tip],[data-title]').forEach(function (el) {
      if (OUVRIR.test(libelle(el)) && sur(el)) c.push(el);          // 0.10.5 : un élément caché qui porte le nom ne masque plus le texte visible
    });
    if (!c.length) document.querySelectorAll('button, a, li, [role=button], [role=menuitem], [role=tab], span, div').forEach(function (el) {
      if (el.children.length > 2 || !OUVRIR.test(txt(el))) return;
      c.push(el.closest('button, a, li, [role=button], [role=menuitem], [role=tab]') || el);
    });
    c = c.filter(sur);
    return c[0] || null;
  }
  /* Le trader ouvre lui-même ses rapports : le chemin de ses clics est retenu (0.10.3, 9 novembre 2026 — le chemin n'était jamais
     retenu : l'élément cliqué était décrit 1,5 s après le clic, quand le menu qui le portait s'était refermé, et le décrire
     exigeait qu'il soit encore visible). Chaque vrai clic est décrit À L'INSTANT du clic ; quand la fenêtre des rapports paraît
     (on la guette 12 s), le dernier clic est l'étape qui l'ouvre, et le clic d'avant, s'il a eu lieu dans les 6 s, celle qui a
     ouvert le menu (deux étapes au plus). Jamais un bouton d'ordre (sur). */
  var clics = [];
  document.addEventListener('click', function (e) {
    if (!e.isTrusted || enCours) return;
    var ouverte = !!fenetre();
    clics.push({ t: Date.now(), d: decrire(e.target), ouverte: ouverte });
    if (clics.length > 8) clics.shift();
    if (ouverte) return;
    var t0 = Date.now();
    (function guetter() {
      if (fenetre() || ouverteAilleurs(t0)) { retenir(); return; }
      if (Date.now() - t0 < 12000) setTimeout(guetter, 300);
    })();
  }, true);
  function chemin(el) {
    var p = [];
    while (el && el !== document.body && p.length < 30) { var i = 0, s = el; while ((s = s.previousElementSibling)) i++; p.unshift(i); el = el.parentElement; }
    return p;
  }
  function decrire(el) {
    var b = el && el.closest ? (el.closest('button, a, li, [role=button], [role=menuitem], [role=tab], [role=option], [title], [aria-label], [data-tooltip], [data-original-title]') || el) : null;
    if (!b || !sur(b)) return null;
    var cls = [].slice.call(b.classList || []).filter(function (c) { return !/active|hover|focus|selected|open|show/i.test(c); }).slice(0, 6);
    return { tag: b.tagName, id: b.id || '', cls: cls, lib: libelle(b).slice(0, 60), txt: txt(b).slice(0, 40), chemin: chemin(b) };
  }
  var retenuA = 0;
  function retenir() {
    if (Date.now() - retenuA < 3000) return;                  // deux guets pour la même ouverture : une seule fois
    var L = clics.filter(function (c) { return !c.ouverte; });
    var der = L[L.length - 1]; if (!der || !der.d) return;
    var etapes = [der.d], av = L[L.length - 2];
    if (av && av.d && der.t - av.t < 6000) etapes.unshift(av.d);
    retenuA = Date.now();
    disque.cheminRapports = { v: 2, at: Date.now(), etapes: etapes };
    try { chrome.storage.local.set({ cheminRapports: disque.cheminRapports }); } catch (e) {}
  }
  // Un élément d'après sa description : son id, ses classes et son texte, son nom, sinon sa place dans la page.
  function trouver(d) {
    if (!d || !d.tag) return null;
    var c = null;
    if (d.id) c = document.getElementById(d.id);
    if (!c && (d.txt || d.lib)) {
      var l = document.querySelectorAll(d.tag);
      for (var i = 0; i < l.length && !c; i++) if (((d.txt && txt(l[i]) === d.txt) || (d.lib && libelle(l[i]) === d.lib)) && visible(l[i])) c = l[i];
    }
    if (!c && d.cls && d.cls.length) {
      var m = [];
      try { m = document.querySelectorAll(d.tag + '.' + d.cls.map(function (x) { return CSS.escape(x); }).join('.')); } catch (e) {}
      if (m.length === 1) c = m[0];
    }
    if (!c && Array.isArray(d.chemin)) {
      var e = document.body;
      for (var k = 0; k < d.chemin.length && e; k++) e = e.children[d.chemin[k]];
      if (e && e.tagName === d.tag) c = e;
    }
    return c && sur(c) ? c : null;
  }
  // Ouvrir la fenêtre des rapports : le bouton par son nom, sinon les étapes retenues (une étape de menu n'est cliquée que si la
  // suivante n'est pas déjà là : elle sert à la montrer).
  async function ouvrirRapports() {
    explore = null;
    var b = boutonRapports();
    if (b) { b.click(); return true; }
    if (await parChemin()) return true;
    if (abandon) return false;
    return await explorerMenus();
  }
  async function parChemin() {
    var C = disque.cheminRapports; if (!C) return false;
    var E = C.v === 2 && Array.isArray(C.etapes) ? C.etapes : [C];
    for (var i = 0; i < E.length; i++) {
      if (i < E.length - 1 && trouver(E[i + 1])) continue;
      var el = trouver(E[i]) || await attendre(function () { return trouver(E[i]); }, 3000);
      if (!el || abandon) return false;
      el.click();
      await pause(500);
    }
    return true;
  }

  /* ── 0.10.5 : « Rapports » caché dans un menu — l'extension ouvre elle-même les menus de Tradovate (9 novembre 2026 : « le
     souci, c'est que l'extension doit aller d'elle-même regarder les autres jours »). Seulement les déclencheurs de menu de la
     barre du haut ou du rail de gauche (un menu ☰, ⋮, une liste déroulante, un élément aria-haspopup / aria-expanded), jamais un
     bouton d'ordre (sur), une déconnexion (DANGER) ni un lien qui quitte la page ; chaque menu ouvert est refermé (un second clic
     sur son déclencheur). Dès que « Rapports » paraît, le chemin est retenu (le menu, puis Rapports) : la fois suivante, il est
     rejoué directement. Sinon, ce qui a été vu (les menus et leurs intitulés, jamais un montant : des libellés de l'interface)
     part dans autoHisto pour Mon profil — c'est ce qu'il faut pour corriger. ── */
  function classes(el) { var c = el && el.className; return String(c && typeof c === 'object' ? c.baseVal || '' : c || ''); }
  function declencheurs() {
    var vus = new Set(), out = [];
    var els = document.querySelectorAll('button, [role=button], [aria-haspopup], [aria-expanded], a, span, div, i, svg');
    for (var i = 0; i < els.length && out.length < 10; i++) {
      var el = els[i], r;
      try { r = el.getBoundingClientRect(); } catch (e) { continue; }
      if (!(r.width > 0 && r.height > 0) || r.width > 320 || r.height > 90) continue;
      if (!((r.top < 90 && r.bottom < 130) || (r.left < 70 && r.width < 90))) continue;     // la barre du haut, le rail de gauche
      var b = el.closest('button, [role=button], [aria-haspopup], [aria-expanded], a') || el;
      if (vus.has(b)) continue; vus.add(b);
      if (b.tagName === 'A' && (/^(https?:|\/|mailto:)/i.test(b.getAttribute('href') || '') || b.getAttribute('target') === '_blank')) continue;
      var t = txt(b);
      if (t.length > 40 || DANGER.test(t + ' ' + libelle(b)) || !sur(b)) continue;
      var sig = (b.hasAttribute('aria-haspopup') ? 'menu ' : '') + (b.hasAttribute('aria-expanded') ? 'toggle ' : '') + classes(b) + ' ' + libelle(b) + ' '
        + [].slice.call(b.querySelectorAll('*')).slice(0, 6).map(classes).join(' ');
      if (MENU.test(sig) || /^(☰|≡|⋮|⋯|…|\.\.\.|menu)$/i.test(t)) out.push(b);
    }
    return out;
  }
  // les intitulés visibles de la page (des feuilles courtes) : ce qu'un menu ouvert ajoute
  function etiquettes() {
    var out = new Set(), els = document.querySelectorAll('body *');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.children.length) continue;
      var t = txt(e); if (t.length < 2 || t.length > 32 || out.has(t) || !visible(e)) continue;
      out.add(t);
    }
    return out;
  }
  function nouveaux(avant) { var n = []; etiquettes().forEach(function (t) { if (!avant.has(t)) n.push(t); }); return n; }
  async function explorerMenus() {
    var D = declencheurs(), vus = [];
    for (var i = 0; i < D.length && !abandon; i++) {
      var d = D[i]; if (!document.contains(d) || !visible(d)) continue;
      var avant = etiquettes(), desc = decrire(d);
      presser(d); await pause(700);
      if (abandon) break;
      var b = boutonRapports();
      if (b) {
        var db = decrire(b);
        if (desc && db) {
          disque.cheminRapports = { v: 2, at: Date.now(), etapes: [desc, db], auto: 1 };
          try { chrome.storage.local.set({ cheminRapports: disque.cheminRapports }); } catch (e) {}
        }
        b.click();
        return true;
      }
      var neuf = nouveaux(avant);
      vus.push({ m: String(libelle(d) || txt(d) || classes(d).split(/\s+/)[0] || d.tagName.toLowerCase()).slice(0, 24), l: neuf.slice(0, 10).map(function (x) { return x.slice(0, 32); }) });
      if (neuf.length && document.contains(d) && visible(d)) { presser(d); await pause(300); }       // le refermer
    }
    explore = { n: D.length, vus: vus.slice(0, 6) };
    return false;
  }

  /* ── Une tentative, pour le compte affiché ── */
  function noter(cle, etat) {
    try {
      chrome.storage.local.get(['autoHisto'], function (o) {
        void chrome.runtime.lastError;
        var A = (o && o.autoHisto) || {}, p = A[cle] || {};
        A[cle] = { at: Date.now(), etat: etat, n: (p.n || 0) + 1, v: VER };
        if (jours) A[cle].jours = jours;
        if (etat === 'bouton' && explore) A[cle].menus = explore;
        disque.autoHisto = A;
        chrome.storage.local.set({ autoHisto: A });
      });
    } catch (e) {}
  }
  /* 0.10.6 : après le relevé de l'année, chaque journée relevée seule (rapport.js, dans le document qui porte « Aller ») — ses
     frais exacts, son Total P/L. On attend qu'il commence (6 s), puis qu'il finisse (20 s par journée, quinze minutes au plus) ;
     un vrai geste du trader l'arrête (releverStop). */
  async function chaqueJour() {
    var t = Date.now(); fait = null; jours = null;
    try { chrome.storage.local.set({ relever: { at: t, parJour: 1 } }); } catch (e) {}
    var debut = await attendre(function () { return fait && fait.ordre === t ? fait : null; }, 6000);
    if (!debut) return;
    var lim = Math.min(15 * 60e3, 20000 * ((debut.n || 0) + 1));
    var fin = await attendre(function () { return fait && fait.ordre === t && /^jours-/.test(String(fait.etat || '')) ? fait : null; }, lim);
    if (abandon) { try { chrome.storage.local.set({ releverStop: { at: Date.now() } }); } catch (e) {} }
    var F = fin || fait || {};
    jours = { etat: String(F.etat || 'jours-attente').replace(/^jours-/, ''), ok: F.ok || 0, n: F.n || debut.n || 0 };
  }
  async function tenter(cible) {
    enCours = true; abandon = ''; recu = false; jours = null;
    var etat = 'erreur';
    try {
      etat = await etapes(cible);
    } catch (e) { etat = 'erreur'; }
    enCours = false;
    noter(cible.cle, etat);
    return etat;
  }
  async function etapes(cible) {
    if (fenetre()) return 'deja';                       // une fenêtre de rapports déjà ouverte : elle est au trader
    var t0 = Date.now();
    if (!(await ouvrirRapports())) return 'bouton';
    var f = await attendre(function () { return fenetre() || (ouverteAilleurs(t0) ? 'cadre' : null); }, 8000); if (!f) return abandon || 'fenetre';
    if (f === 'cadre') {
      // le relevé s'affiche dans un cadre (le serveur de rapports) : rapport.js y choisit « Cette année » et clique Aller, puis en
      // lit le tableau ; on attend que le service worker le reçoive, puis on referme la fenêtre qui porte le cadre
      try { chrome.storage.local.set({ relever: { at: Date.now() } }); } catch (e) {}
      var ok2 = await attendre(function () { return recu; }, 40000);
      if (abandon) return abandon;
      if (ok2) await chaqueJour();
      if (abandon) return abandon;
      var cad = [].slice.call(document.querySelectorAll('iframe')).filter(visible)[0];
      if (cad) { for (var c = cad.parentElement, k = 0; c && k < 12; c = c.parentElement, k++) if (fermer(c)) break; }
      return ok2 ? 'ok' : 'cadre';
    }
    var m = modale(f);
    if (!deCompte(m, cible.nom)) { fermer(m); return 'compte'; }
    var perf = parTexte(m, /^performance$/i);
    if (perf) { perf.click(); await pause(700); }
    f = await attendre(fenetre, 4000); if (!f) return abandon || 'perf';
    m = modale(f);
    var o = listeDates(m);
    if (o) { if (abandon) return abandon; choisir(o); await pause(600); }
    else if (!(await listeMaison(m))) { fermer(m); return 'date'; }
    f = fenetre(); if (!f) return abandon || 'date';
    if (abandon) return abandon;
    f.aller.click();
    var ok = await attendre(function () { return recu; }, 30000);
    if (abandon) return abandon;
    if (ok) await chaqueJour();
    if (abandon) return abandon;
    var f2 = fenetre(); fermer(modale(f2 || f));
    return ok ? 'ok' : 'reponse';
  }

  /* ── Quand : chaque minute, si un compte relié attend son relevé, qu'il est affiché, sans position, et que le trader
     n'agit pas (ou que l'onglet est caché) ── */
  function lire(fn) {
    try {
      chrome.storage.local.get(['releves', 'comptes', 'pos', 'autoHisto', 'cheminRapports'], function (o) { void chrome.runtime.lastError; disque = o || {}; fn(); });
    } catch (e) { /* extension rechargée : la page Tradovate doit être rechargée */ }
  }
  function aPlat() { var P = disque.pos || {}; return !Object.keys(P).some(function (k) { return P[k] && (P[k].liste || []).length; }); }
  // Le compte affiché en haut de Tradovate (« COMPTE 2171512 »).
  function affiche(nom) {
    var els = document.querySelectorAll('body *');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.children.length || txt(e) !== nom) continue;
      var r = e.getBoundingClientRect(); if (r.width > 0 && r.top >= 0 && r.top < 140) return true;
    }
    return false;
  }
  function cibles() {
    var R = Array.isArray(disque.releves) ? disque.releves : [], C = disque.comptes || {}, A = disque.autoHisto || {}, m = Date.now();
    return R.map(function (cle) { var c = C[cle]; return c ? { cle: cle, nom: String(c.nom || c.id) } : null; }).filter(function (c) {
      if (!c) return false;
      var a = A[c.cle]; if (!a) return true;
      if (VER && a.v !== VER) return true;                          // 0.10.5 : une nouvelle version réessaie tout de suite (Minotor redemande ce compte)
      var ch = disque.cheminRapports;
      if (a.etat === 'bouton' && ch && (ch.at || 0) > (a.at || 0)) return true;      // un chemin appris depuis l'échec : on réessaie
      var jg = a.jours && a.jours.etat === 'geste';                // le relevé jour par jour interrompu par un geste : il reprend où il en était
      var att = a.etat === 'geste' || a.etat === 'deja' || jg ? 5 * 60e3 : (a.etat === 'bouton' ? 3 * 3600e3 : (a.jours && !/^(ok|rien)$/.test(a.jours.etat) ? 24 * 3600e3 : 6 * 3600e3));
      return m - (a.at || 0) > att;
    });
  }
  function tic() {
    if (enCours) return;
    lire(function () {
      if (enCours || !aPlat()) return;
      if (!document.hidden && Date.now() - dernierGeste < 20000) return;
      var c = cibles().filter(function (x) { return affiche(x.nom); })[0];
      if (c) tenter(c);
    });
  }
  try {
    chrome.storage.onChanged.addListener(function (ch, zone) {
      if (zone === 'local' && (ch.releves || ch.cheminRapports)) setTimeout(tic, 3000);
    });
  } catch (e) {}
  setTimeout(tic, 15000);
  setInterval(tic, 60000);
})();
