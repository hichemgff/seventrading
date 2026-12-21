/* ═══ MINOTOR — LA SYNCHRO TRADOVATE DANS MES COMPTES (outils/tradovate/comptes-sync.js, préfixe tsc, état TSC) ═══
   Demande de l'utilisateur, 9 novembre 2026 : « Il faut ajouter dans les comptes, quand on ajoute un compte, le fait de pouvoir
   synchroniser automatiquement les comptes et faire l'explication de comment ça fonctionne ainsi que le lien de l'extension ;
   ensuite, quand un compte est détecté, mettre une pastille pour indiquer à la personne qu'un compte est détecté — à côté de
   Challenges, Financés, Live, Démo — et également envoyer une notification ; ensuite déplacer les infos qu'on retrouve dans Mon
   profil concernant la synchronisation dans Mes comptes (challenge, financé, live et démo) : ça doit être visible dans Mes comptes,
   pas dans Mon profil. »
   - La plaque « Synchro Tradovate » (#tsc) sous la barre de Mes comptes, phase par phase : son en-tête (l'état, les comptes reliés
     et détectés de la phase) qui se replie ; dedans, le panneau de sync.js filtré sur la phase (tvSyncProfilHTML({phase})) et
     « Comment ça marche ? » (les trois étapes, le lien de l'extension, son installation).
   - Les pastilles : sur Challenges, Financés, Live et Démo (la bascule de Mes comptes et le menu), le nombre de comptes détectés
     dans Tradovate, ni reliés ni ignorés, rangés dans la phase devinée (tvxDetectes de sync.js). La notification « Nouveau compte
     Tradovate » existe déjà (nouveau.js, une par compte).
   - « Nouveau compte » : à la première étape, « Synchronisation automatique » — les comptes détectés (« Créer et relier »), relier
     le compte qu'on crée à l'un d'eux, l'explication et le lien de l'extension.
   Réservé comme toute la synchro (tvxAutorise : les deux admins aujourd'hui) : pour un autre membre, rien. */
var TSC_EXT = { ver: '0.10.6', url: '/telechargements/minotor-tradovate.zip' };
var TSC = { aide: null };
function tscOk() { try { return typeof tvxAutorise === 'function' && tvxAutorise(); } catch (e) { return false; } }
function tscPhase() { try { return typeof phaseVue === 'function' ? phaseVue() : 'challenge'; } catch (e) { return 'challenge'; } }
function tscDetectes() { try { return typeof tvxDetectes === 'function' ? tvxDetectes() : []; } catch (e) { return []; } }
function tscEsc(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var TSC_NOMS = { challenge: 'Challenges', funded: 'Financés', live: 'Live', demo: 'Démo' };
// Le symbole de la synchro (deux flèches en cercle), au trait.
function tscIc(c) {
  return '<svg class="' + (c || 'tsc-ic') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/></svg>';
}
function tscOuvert(defaut) { try { var v = localStorage.getItem('jd-tsc-ouv'); return v === '1' ? true : v === '0' ? false : defaut; } catch (e) { return defaut; } }

/* ── Comment ça marche, et le lien de l'extension ── */
function tscAideHTML(ouvert) {
  var o = TSC.aide == null ? !!ouvert : TSC.aide;
  return '<div class="tsc-aide' + (o ? ' ouvert' : '') + '">'
    + '<button type="button" class="tsc-aide-b" aria-expanded="' + o + '" onclick="tscAide(this)"><span>Comment ça marche ?</span><em>Installer l’extension</em><i aria-hidden="true">›</i></button>'
    + '<div class="tsc-aide-c">'
    + '<ol class="tsc-etapes">'
    + '<li><b>Installe l’extension « Minotor pour Tradovate »</b> dans ton navigateur (Chrome, Edge, Brave ou Arc).'
    + '<a class="tsc-dl" href="' + TSC_EXT.url + '" download="minotor-tradovate.zip">' + tscIc('tsc-dl-ic') + 'Télécharger l’extension · version ' + TSC_EXT.ver + '</a>'
    + '<span>Décompresse le fichier, ouvre <code>chrome://extensions</code>, active le <b>mode développeur</b> (en haut à droite), clique sur <b>Charger l’extension non empaquetée</b> et choisis le dossier <b>tradovate-minotor</b>. Pour une nouvelle version : retire l’ancienne, installe la nouvelle, puis recharge ton onglet Tradovate.</span></li>'
    + '<li><b>Ouvre Tradovate</b> (trader.tradovate.com) dans le même navigateur et connecte-toi : l’extension voit tes comptes, et Minotor te les propose ici — une pastille sur la phase du compte et une notification.</li>'
    + '<li><b>Relie chaque compte</b> à son compte Minotor, ou crée-le d’un clic : tes trades arrivent en direct pendant que tu trades, et ton historique depuis tes rapports Tradovate, que l’extension ouvre toute seule quand tu n’as aucune position.</li>'
    + '</ol>'
    + '<p class="tsc-promesse">En lecture seule : l’extension lit ce que ton onglet Tradovate reçoit déjà. Elle n’envoie aucun ordre et ne voit jamais ton mot de passe ni ton jeton de connexion. Garde ton onglet Minotor ouvert dans le même navigateur pour recevoir tes trades.</p>'
    + '</div></div>';
}
function tscAide(b) {
  var box = b && b.closest('.tsc-aide'); if (!box) return;
  var o = !box.classList.contains('ouvert'); TSC.aide = o;
  box.classList.toggle('ouvert', o); b.setAttribute('aria-expanded', String(o));
}

/* ── La plaque de Mes comptes ── */
function tscResume(ph, D) {
  var d = typeof getUserData === 'function' ? getUserData() : null, n = 0;
  if (d && d.accounts) Object.keys(d.accounts).forEach(function (k) { if (d.accounts[k].tvx && typeof tvxPhaseCompte === 'function' && tvxPhaseCompte(k) === ph) n++; });
  var ext = !!(window.TVX && TVX.ext), on = true; try { on = localStorage.getItem('jd-tvx-on') !== '0'; } catch (e) {}
  var det = D.filter(function (x) { return x.phase === ph; }).length, p = [];
  if (!ext) p.push('Extension non installée');
  else if (!on) p.push('En pause sur cet appareil');
  if (n) p.push(n + ' compte' + (n > 1 ? 's' : '') + ' relié' + (n > 1 ? 's' : ''));
  if (det) p.push(det + ' détecté' + (det > 1 ? 's' : '') + ' à relier');
  if (ext && on && !n && !det) p.push('Aucun compte de cette phase relié');
  return { t: p.join(' · '), n: n, det: det, ext: ext, on: on, etat: !ext ? '' : !on ? 'att' : n || det ? 'on' : 'att' };
}
function tscRendre() {
  var hote = document.getElementById('view-dashboard'), box = document.getElementById('tsc');
  if (!tscOk() || !hote) { if (box) box.remove(); return; }
  var ph = tscPhase(), D = tscDetectes(), R = tscResume(ph, D);
  var corps = typeof tvSyncProfilHTML === 'function' ? tvSyncProfilHTML({ phase: ph }) : '';
  if (!corps) { if (box) box.remove(); return; }
  if (!box) {
    box = document.createElement('section'); box.id = 'tsc'; box.className = 'tsc';
    box.setAttribute('data-casse', 'non'); box.setAttribute('data-lx', 'non'); box.setAttribute('aria-label', 'Synchro Tradovate');
    var bar = document.getElementById('acc-bar'), grille = document.getElementById('accounts-grid');
    if (grille && grille.parentNode) grille.parentNode.insertBefore(box, grille);
    else if (bar && bar.parentNode) bar.parentNode.insertBefore(box, bar.nextSibling);
    else (hote.querySelector('.container') || hote).appendChild(box);
  }
  // ouverte d'office quand il y a quelque chose à faire (un compte détecté, l'extension à installer) ; sinon le dernier choix du
  // trader (dépliée tant qu'il ne l'a pas repliée : « ça doit être visible dans Mes comptes »)
  // Sur un téléphone ou une tablette (tactile, sans souris), l'extension ne s'installe pas : la plaque ne s'ouvre pas d'office pour elle.
  var tactile = !!(window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches);
  var ouv = R.det || (!R.ext && !tactile) ? true : tscOuvert(!tactile);
  // ne pas redessiner sous les doigts du trader (une liste ouverte, un champ)
  if (box.contains(document.activeElement) && /SELECT|INPUT/.test((document.activeElement || {}).tagName || '')) return;
  var html = '<button type="button" class="tsc-tete" aria-expanded="' + ouv + '" aria-controls="tsc-corps" onclick="tscBasculer()">'
    + '<span class="tsc-tu">' + tscIc() + '</span>'
    + '<span class="tsc-tt"><b>Synchro Tradovate</b><em><i class="tsc-etat ' + R.etat + '"></i>' + tscEsc(R.t) + '</em></span>'
    + (R.det ? '<span class="tsc-pt" role="img" aria-label="' + R.det + ' compte' + (R.det > 1 ? 's' : '') + ' détecté' + (R.det > 1 ? 's' : '') + '">' + (R.det > 9 ? '9+' : R.det) + '</span>' : '')
    + '<i class="tsc-chev" aria-hidden="true">›</i></button>'
    + '<div class="tsc-corps" id="tsc-corps">' + corps + tscAideHTML(!R.ext) + '</div>';
  // rien n'a changé : on ne touche à rien (la synchro parle souvent : flux, soldes, positions)
  var cls = 'tsc' + (ouv ? ' ouvert' : '');
  if (box._tsc === html && box.className === cls && box.getAttribute('data-phase') === ph) return;
  box.className = cls; box.setAttribute('data-phase', ph);
  box.innerHTML = html; box._tsc = html;
}
function tscBasculer() {
  var box = document.getElementById('tsc'); if (!box) return;
  var o = !box.classList.contains('ouvert');
  try { localStorage.setItem('jd-tsc-ouv', o ? '1' : '0'); } catch (e) {}
  box.classList.toggle('ouvert', o);
  var b = box.querySelector('.tsc-tete'); if (b) b.setAttribute('aria-expanded', String(o));
}

/* ── Les pastilles des phases : la bascule de Mes comptes et le menu ── */
function tscPastilles() {
  var c = { challenge: 0, funded: 0, live: 0, demo: 0 };
  if (tscOk()) tscDetectes().forEach(function (x) { c[x.phase] = (c[x.phase] || 0) + 1; });
  var ids = { challenge: 'btn-c', funded: 'btn-f', live: 'btn-l', demo: 'btn-d' };
  var poser = function (el, n, ph) {
    if (!el) return;
    var p = el.querySelector(':scope>.tsc-pt');
    if (!n) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('span'); p.className = 'tsc-pt'; p.setAttribute('role', 'img'); el.appendChild(p); }
    p.textContent = n > 9 ? '9+' : String(n);
    var t = n + ' compte' + (n > 1 ? 's' : '') + ' Tradovate détecté' + (n > 1 ? 's' : '') + ' : à relier dans ' + TSC_NOMS[ph];
    p.setAttribute('aria-label', t); p.setAttribute('data-tip', t);
  };
  Object.keys(ids).forEach(function (ph) {
    poser(document.getElementById(ids[ph]), c[ph], ph);
    document.querySelectorAll('.nav-item[data-phase="' + ph + '"]').forEach(function (el) { poser(el, c[ph], ph); });
  });
  return c;
}

/* ── « Nouveau compte » : la synchronisation automatique ── */
function tscWizMaj() {
  var st = document.querySelector('#size-picker-overlay .wiz-step[data-step="0"]'), box = document.getElementById('wiz-tvx');
  if (!tscOk() || !st) { if (box) box.remove(); return; }
  if (typeof wizState === 'undefined' || wizState.reel || wizState.src) { if (box) box.remove(); return; }   // passer en réel, dupliquer : rien
  if (!box) {
    box = document.createElement('div'); box.id = 'wiz-tvx'; box.className = 'tsc-wiz'; box.setAttribute('data-lx', 'non'); box.setAttribute('data-casse', 'non');
    var apres = document.getElementById('wiz-type-hint');
    if (apres && apres.parentNode === st) st.insertBefore(box, apres.nextSibling); else st.appendChild(box);
  }
  if (box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  var D = tscDetectes(), ext = !!(window.TVX && TVX.ext), n = wizState.n || 1;
  if (wizState.tvxCle && !D.some(function (x) { return x.cle === wizState.tvxCle; })) wizState.tvxCle = '';
  var h = '<div class="wiz-label" style="margin-top:20px">Synchronisation automatique</div><div class="tsc-wiz-c">'
    + '<div class="tsc-wiz-e"><span class="tsc-tu">' + tscIc() + '</span><span><b>Tradovate</b><em><i class="tsc-etat ' + (ext ? 'on' : '') + '"></i>'
    + (ext ? (D.length ? D.length + ' compte' + (D.length > 1 ? 's' : '') + ' détecté' + (D.length > 1 ? 's' : '') + ', pas encore dans Minotor' : 'Extension active : tes comptes Tradovate apparaîtront ici') : 'Extension non installée : ce compte se remplira à la main, ou par ton relevé') + '</em></span></div>';
  if (D.length) {
    h += '<div class="tsc-wiz-l">';
    D.forEach(function (x) {
      var dv = typeof tvnDevine === 'function' ? tvnDevine(x.c) : null, f = dv && dv.f && typeof tvnFirme === 'function' ? tvnFirme(dv.f) : null;
      var sous = (f ? f.nom + (dv.t ? ' ' + Math.round(dv.t / 1000) + 'K' : '') + ' ? · ' : '') + TSC_NOMS[x.phase] + ' · ' + (x.env === 'live' ? 'Tradovate live' : 'Tradovate démo');
      h += '<div class="tsc-wiz-r"><span><b>' + tscEsc(x.nom) + '</b><em>' + tscEsc(sous) + '</em></span>'
        + (typeof tvnOuvrir === 'function' ? '<button type="button" class="tsc-b dore" onclick="tscWizCreer(\'' + tscEsc(x.cle) + '\')">Créer et relier</button>' : '') + '</div>';
    });
    h += '</div>';
    if (n === 1) {
      var opt = function (v, t) { var on = (wizState.tvxCle || '') === v; return '<button type="button" role="radio" aria-checked="' + on + '" class="lk-wiz-o' + (on ? ' on' : '') + '" data-v="' + tscEsc(v) + '" onclick="tscWizRelier(this.dataset.v)"><i aria-hidden="true"></i><span>' + tscEsc(t) + '</span></button>'; };
      h += '<div class="tsc-wiz-q">Ou relier le compte que tu crées ici à :</div><div class="lk-wiz" role="radiogroup" aria-label="Relier ce compte à Tradovate">'
        + opt('', 'Ne pas le relier') + D.map(function (x) { return opt(x.cle, x.nom); }).join('') + '</div>';
    } else h += '<div class="wiz-hint">Pour créer plusieurs comptes d’un coup, relie-les ensuite dans Mes comptes → Synchro Tradovate.</div>';
  }
  h += tscAideHTML(!ext) + '</div>';
  box.innerHTML = h;
}
function tscWizRelier(v) { if (typeof wizState === 'undefined') return; wizState.tvxCle = v || ''; tscWizMaj(); }
function tscWizCreer(cle) {
  try { if (typeof closeSizePicker === 'function') closeSizePicker(); } catch (e) {}
  if (typeof tvnOuvrir === 'function') tvnOuvrir(cle);
}

/* ── Tout, quand quelque chose change (sync.js appelle tscMaj après chaque changement de la synchro) ── */
function tscMajMaintenant() {
  TSC.plan = 0;
  tscPastilles();
  try { if (typeof currentView === 'undefined' || currentView === 'dashboard') tscRendre(); } catch (e) {}
  var ov = document.getElementById('size-picker-overlay');
  if (ov && ov.classList.contains('active')) tscWizMaj();
}
// Un seul redessin pour une rafale de messages de la synchro (250 ms au plus) : le direct passe avant.
function tscMaj() { if (TSC.plan) return; TSC.plan = setTimeout(tscMajMaintenant, 250); }
window.tscMaj = tscMaj;
(function () {
  var env = function (nom, apres) {
    var o = window[nom]; if (typeof o !== 'function' || o._tsc) return;
    var f = function () { var r = o.apply(this, arguments); try { apres.apply(this, arguments); } catch (e) {} return r; };
    f._tsc = 1; window[nom] = f;
  };
  // Mes comptes redessiné, une autre phase : la plaque et les pastilles suivent
  env('renderAccounts', function () { tscPastilles(); tscRendre(); });
  env('applyPhase', function () { tscPastilles(); tscRendre(); });
  // « Nouveau compte » : le bloc de la synchro à la première étape
  env('renderWiz', function () { tscWizMaj(); });
  // le compte créé, relié au compte Tradovate choisi (un seul compte à la fois)
  var oC = window.createAccountFromWizard;
  if (typeof oC === 'function' && !oC._tsc) {
    window.createAccountFromWizard = function () {
      var cle = typeof wizState !== 'undefined' && (wizState.n || 1) === 1 ? wizState.tvxCle || '' : '';
      var d0 = typeof getUserData === 'function' ? getUserData() : null, avant = d0 && d0.accounts ? Object.keys(d0.accounts) : [];
      var r = oC.apply(this, arguments);
      if (cle && tscOk()) {
        var d1 = getUserData(), neufs = d1 && d1.accounts ? Object.keys(d1.accounts).filter(function (k) { return avant.indexOf(k) < 0; }) : [];
        if (neufs.length === 1 && typeof tvxLierCle === 'function') {
          Promise.resolve(tvxLierCle(cle, neufs[0])).then(function () {
            if (typeof toast === 'function') toast('Compte relié à Tradovate', tscEsc(typeof nomDe === 'function' ? nomDe(neufs[0]) : neufs[0]) + ' recevra ses trades tout seul.');
          }).catch(function () {});
        }
      }
      if (typeof wizState !== 'undefined') wizState.tvxCle = '';
      return r;
    };
    window.createAccountFromWizard._tsc = 1;
  }
  setTimeout(tscPastilles, 0);
})();
