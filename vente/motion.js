/* ═══ Le motion de l'accueil (9 novembre 2026 : « motion et 3D sur toute la page », « pas de vidéos ») ═══
   Chaque scène ([data-scene]) est une section collante : son animation suit le défilement (p de 0 à 1, rejouée sur une ligne de
   temps de 1 000 pas). Les acteurs sont de vrais morceaux de l'appli en HTML (vente/instantanes/<nom>.html, écrits par
   outils/vente/instantanes.mjs) chargés à l'approche : leurs chiffres défilent, leurs courbes se tracent, leurs barres poussent,
   leurs couches s'écartent en 3D. Les animations sont des Web Animations en pause, dont on règle currentTime. Rien ne bouge en
   mouvement réduit : chaque scène se pose dans son état final. */
(function () {
  'use strict';
  var BASE = document.documentElement.getAttribute('data-base') || '/';
  var calme = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var T = 1000, DOUX = 'cubic-bezier(.2,.7,.2,1)', RESSORT = 'cubic-bezier(.34,1.3,.64,1)', LIN = 'linear';
  function $(s, r) { return (r || document).querySelector(s) }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)) }
  function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
  function lisse(x) { x = borne(x); return x * x * (3 - 2 * x) }
  var cache = {};
  function charge(nom) {
    if (!cache[nom]) cache[nom] = fetch(BASE + 'instantanes/' + nom + '.html').then(function (r) { return r.text() });
    return cache[nom];
  }

  /* ─── Une scène : ses animations en pause, ses mises à jour à la main ─── */
  function Scene(el) { this.el = el; this.anims = []; this.majs = []; this.t = -1 }
  Scene.prototype.a = function (cible, kf, de, a, ease) {
    if (!cible) return null;
    var an = cible.animate(kf, { duration: Math.max(1, a - de), delay: de, fill: 'both', easing: ease || DOUX });
    an.pause(); an.currentTime = 0; this.anims.push(an); return an;
  };
  Scene.prototype.f = function (fn) { this.majs.push(fn) };
  Scene.prototype.regle = function (p) {
    var t = Math.round(borne(p) * T); if (t === this.t) return; this.t = t;
    this.anims.forEach(function (an) { an.currentTime = t });
    this.majs.forEach(function (fn) { fn(t) });
  };

  /* ─── Les gestes ─── */
  // Un morceau à sa taille : l'échelle qui le fait tenir dans la largeur voulue
  function taille(inst, l) {
    var r = inst.firstElementChild && inst._w ? inst : null; if (!r) return 1;
    var s = Math.min(l / inst._w, (innerHeight * (innerWidth > 900 ? .66 : .44)) / inst._h); inst.style.width = inst._w * s + 'px'; inst.style.height = inst._h * s + 'px';
    inst._racine.style.transform = 'scale(' + s + ')'; inst._s = s; return s;
  }
  // Les chiffres d'un morceau : chaque feuille qui porte un montant, un pourcentage ou un nombre défile depuis zéro
  var NOMBRE = /^([+\-−]?\s?\$?)\s?(\d{1,3}(?:[,   ]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?)(\s?%|\s?\$|\s?K)?$/;
  function chiffres(sc, racine, de, a, filtre) {
    $$('*', racine).forEach(function (e) {
      if (e.childElementCount || (filtre && !filtre(e))) return;
      var txt = e.textContent.trim(), m = txt.match(NOMBRE); if (!m || txt.length > 14) return;
      var brut = m[2], dec = (brut.match(/[.,](\d{1,2})$/) && !/[,   ]\d{3}$/.test(brut)) ? brut.match(/[.,](\d{1,2})$/)[1].length : 0;
      var sepD = dec ? brut.charAt(brut.length - dec - 1) : '.', sepM = (brut.match(/\d([,   ])\d{3}/) || [])[1] || '';
      var v = parseFloat(brut.replace(/[,   ](?=\d{3}(\D|$))/g, '').replace(',', '.')); if (!isFinite(v) || v === 0) return;
      var pre = m[1], suf = m[3] || '';
      function ecrit(x) {
        var s = Math.abs(x).toFixed(dec).split('.'); if (sepM) s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, sepM);
        e.textContent = pre + s[0] + (dec ? sepD + s[1] : '') + suf;
      }
      sc.f(function (t) { ecrit(v * (1 - Math.pow(1 - borne((t - de) / (a - de)), 3))) });
    });
  }
  // Les courbes : chaque tracé au trait se dessine
  function traces(sc, racine, de, a) {
    $$('path, polyline, line', racine).forEach(function (pth) {
      var cs = getComputedStyle(pth); if (cs.stroke === 'none' || !pth.getTotalLength) return;
      var L; try { L = pth.getTotalLength() } catch (x) { return } if (!L || L < 20) return;
      pth.style.strokeDasharray = L; sc.a(pth, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], de, a, 'cubic-bezier(.45,0,.2,1)');
    });
  }
  // Les barres d'un graphique : elles poussent depuis leur pied
  function barres(sc, racine, de, a) {
    var R = $$('svg rect', racine).filter(function (r) { var b = r.getBoundingClientRect(); return b.width < 30 && b.height > 2 });
    R.forEach(function (r, i) {
      r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 100%';
      var d = de + (a - de) * .6 * i / Math.max(1, R.length);
      sc.a(r, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], d, d + (a - de) * .4, RESSORT);
    });
  }
  // Des éléments qui arrivent l'un après l'autre
  function cascade(sc, L, de, a, kf) {
    L.forEach(function (e, i) { var d = de + (a - de) * .55 * i / Math.max(1, L.length - 1 || 1); sc.a(e, kf, d, d + (a - de) * .45) });
  }
  // Le curseur et son clic
  function curseur(scene) {
    var c = document.createElement('div'); c.className = 'mo-curseur';
    c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8.2-6.3 1.4 3.6 7-2.6 1.3-3.6-7L5 18.6z"/></svg><i></i>';
    scene.appendChild(c); return c;
  }
  // La position d'un élément dans la scène (au repos, avant les transformations)
  function pos(el, scene) { var a = el.getBoundingClientRect(), b = scene.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 } }
  function trouve(racine, sel, texte) { return $$(sel, racine).filter(function (e) { return e.textContent.trim().indexOf(texte) === 0 })[0] }

  /* ─── Les scènes ─── */
  var SCENES = {
    // Le haut : le tableau de bord se construit en 3D, pièce par pièce
    tableau: function (sc, I, L) {
      var st = $('.mo-plateau', sc.el), titre = $('.mo-titre', sc.el);
      var lb = Math.min(L, 980);
      taille(I['accueil-haut'], lb); taille(I.carte, lb * .26); taille(I['carte-finance'], lb * .26); taille(I.payouts, lb * .32);
      sc.a($('.mo-scene', sc.el), [{ transform: 'none' }, { transform: 'translateY(' + (-titre.offsetHeight * .92) + 'px)' }], 0, 420);
      sc.a(titre, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-60px) scale(.96)' }], 0, 260, LIN);
      sc.a(st, [{ transform: 'translateY(4%) rotateX(52deg) rotateZ(-22deg) scale(.82)' }, { transform: 'none' }], 0, 640);
      sc.a(I['accueil-haut'], [{ transform: 'translateZ(-260px)', opacity: .55 }, { transform: 'none', opacity: 1 }], 0, 620);
      sc.a(I.carte, [{ transform: 'translate3d(-140px,120px,320px) rotateY(18deg)' }, { transform: 'none' }], 60, 680);
      sc.a(I['carte-finance'], [{ transform: 'translate3d(140px,140px,420px) rotateY(-18deg)' }, { transform: 'none' }], 120, 720);
      sc.a(I.payouts, [{ transform: 'translate3d(160px,-120px,260px) rotateX(-20deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 240, 760);
      [I['accueil-haut'], I.carte, I['carte-finance'], I.payouts].forEach(function (x, k) { chiffres(sc, x, 360 + k * 50, 860); traces(sc, x, 380 + k * 40, 900); barres(sc, x, 420, 900) });
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], +l.dataset.de, +l.dataset.de + 120) });
    },
    // Mes comptes : la carte en vue éclatée, puis elle se referme et rejoint sa voisine
    comptes: function (sc, I, L) {
      var c = I.carte, f = I['carte-finance'], carte = $('.account-card', c);
      taille(c, Math.min(340, L * .44)); taille(f, Math.min(340, L * .44));
      var couches = [].slice.call(carte.children);
      sc.a(c, [{ transform: 'rotateX(24deg) rotateY(-34deg) translateX(18%)' }, { transform: 'rotateX(16deg) rotateY(-30deg) translateX(18%)', offset: .45 }, { transform: 'none' }], 0, 860);
      couches.forEach(function (k, i) {
        var z = (i + 1) * 46;
        sc.a(k, [{ transform: 'translateZ(0)' }, { transform: 'translateZ(' + z + 'px)', offset: .35 }, { transform: 'translateZ(' + z + 'px)', offset: .7 }, { transform: 'translateZ(0)' }], 40 + i * 25, 820);
      });
      var md = $('.cpt-md', c); sc.a(md, [{ transform: 'rotate(-160deg) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 180, 520, RESSORT);
      chiffres(sc, c, 200, 600); traces(sc, c, 260, 640); barres(sc, c, 280, 660);
      sc.a(f, [{ transform: 'translate3d(60%,0,-300px) rotateY(-40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 640, 980);
      chiffres(sc, f, 700, 980); traces(sc, f, 720, 1000); barres(sc, f, 720, 1000);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    },
    // Saisir une séance : la feuille s'ouvre, le curseur choisit Gain, le montant s'écrit, on enregistre, la carte se met à jour
    seance: function (sc, I, L) {
      var v = I['seance-vide'], p = I['seance-pleine'], c = I.carte, scene = $('.mo-plateau', sc.el);
      taille(v, Math.min(470, L * .56)); taille(p, Math.min(470, L * .56)); taille(c, Math.min(300, L * .36));
      var gain = trouve(p, 'button', 'Gain'), mt = $('input[data-f=montant]', p), enr = trouve(p, 'button', 'Enregistrer');
      var cur = curseur(scene), o = pos(v, scene), g = gain ? pos(gain, scene) : o, m = mt ? pos(mt, scene) : o, e = enr ? pos(enr, scene) : o;
      sc.a(v, [{ transform: 'translateY(90px) rotateX(28deg) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 0, 200);
      sc.a(cur, [{ transform: 'translate(' + (o.x + 160) + 'px,' + (o.y + 260) + 'px)', opacity: 0 }, { transform: 'translate(' + (o.x + 160) + 'px,' + (o.y + 260) + 'px)', opacity: 1, offset: .2 },
        { transform: 'translate(' + g.x + 'px,' + g.y + 'px)', opacity: 1, offset: .45 }, { transform: 'translate(' + g.x + 'px,' + g.y + 'px)', offset: .55 },
        { transform: 'translate(' + (m.x + 20) + 'px,' + m.y + 'px)', offset: .7 }, { transform: 'translate(' + e.x + 'px,' + e.y + 'px)', offset: .92 },
        { transform: 'translate(' + e.x + 'px,' + e.y + 'px)', opacity: 0 }], 150, 760, LIN);
      var onde = $('i', cur); sc.a(onde, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.2)', opacity: .9, offset: .01 }, { transform: 'scale(1.5)', opacity: 0, offset: .08 },
        { opacity: 0, offset: .86 }, { transform: 'scale(.2)', opacity: .9, offset: .87 }, { transform: 'scale(1.5)', opacity: 0, offset: .95 }, { opacity: 0 }], 425, 760, LIN);
      sc.a(p, [{ opacity: 0 }, { opacity: 1 }], 430, 470, LIN);
      if (mt) sc.f(function (t) { var k = borne((t - 470) / 140); mt.setAttribute('value', k <= 0 ? '' : String(Math.round(450 * k))); });
      [v, p].forEach(function (x) { sc.a(x, [{ transform: 'none', opacity: 1 }, { transform: 'translate3d(-30%,0,-500px) rotateY(30deg)', opacity: 0 }], 770, 900) });
      sc.a(c, [{ transform: 'translate3d(40%,0,-400px) rotateY(-35deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 800, 980);
      chiffres(sc, c, 830, 990); barres(sc, c, 840, 1000); traces(sc, c, 840, 1000);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    },
    // Comptabilité : les comptes des firmes tombent comme des tickets, le bilan se pose, le net s'imprime
    compta: function (sc, I, L) {
      var f = I.firmes, b = I.bilan;
      taille(f, Math.min(700, L * .66)); taille(b, Math.min(1000, L * .92));
      var tickets = $$('.cp-firmes > * > *', f).filter(function (x) { return x.getBoundingClientRect().height > 60 });
      if (tickets.length < 2) tickets = [].slice.call(f.firstElementChild.children);
      tickets.forEach(function (k, i) { var d = 40 + i * 90;
        sc.a(k, [{ transform: 'translate3d(0,-260px,120px) rotateX(-60deg) rotateZ(' + (i % 2 ? 8 : -8) + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], d, d + 260, RESSORT) });
      chiffres(sc, f, 120, 520); barres(sc, f, 120, 520);
      sc.a(f, [{ transform: 'none', opacity: 1 }, { transform: 'translate3d(0,-70px,-320px) rotateX(18deg)', opacity: .32 }], 470, 680);
      sc.a(b, [{ transform: 'translate3d(0,260px,200px) rotateX(-30deg)', opacity: 0 }, { transform: 'translateY(90px)', opacity: 1 }], 480, 760);
      chiffres(sc, b, 560, 900); traces(sc, b, 580, 940); barres(sc, b, 600, 940);
      sc.a($('.mo-plateau', sc.el), [{ transform: 'rotateX(10deg) rotateY(-8deg)' }, { transform: 'rotateX(0) rotateY(4deg)' }], 0, 1000, LIN);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    },
    // Statistiques : la caméra survole la carte des séances, les jours se colorent, puis le P&L se trace devant
    stats: function (sc, I, L) {
      var cal = I['calendrier-seances'], s = I.stats;
      taille(cal, Math.min(860, L * .9)); taille(s, Math.min(900, L * .94));
      sc.a(cal, [{ transform: 'rotateX(58deg) rotateZ(-16deg) translateY(-6%) scale(.9)' }, { transform: 'rotateX(18deg) rotateZ(-4deg) scale(.92)', offset: .5 }, { transform: 'translateZ(-420px) rotateX(10deg) scale(.86)', opacity: .22 }], 0, 900);
      var cases = $$('*', cal).filter(function (e) { var t = e.textContent.trim(); var r = e.getBoundingClientRect(); return !e.childElementCount && /^[+\-−]\$?\d/.test(t) && r.width > 30 && r.width < 140 }).map(function (e) { return e.parentElement });
      cascade(sc, cases, 60, 520, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
      sc.a(s, [{ transform: 'translate3d(0,320px,300px) rotateX(-24deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 520, 820);
      chiffres(sc, s, 600, 920); traces(sc, s, 620, 980); barres(sc, s, 640, 980);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    },
    // Discipline et Ma stratégie : les règles se cochent, la série monte, la forme du jour se choisit
    discipline: function (sc, I, L) {
      var r = I.regles, d = I.discipline, st = I.strategie;
      taille(r, Math.min(980, L * .9)); taille(d, Math.min(940, L * .86)); taille(st, Math.min(940, L * .86));
      sc.a(r, [{ transform: 'rotateX(30deg) translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 0, 160);
      var ronds = $$('*', r).filter(function (e) { var b = e.getBoundingClientRect(), cs = getComputedStyle(e); return b.width > 12 && b.width < 26 && Math.abs(b.width - b.height) < 2 && parseFloat(cs.borderTopLeftRadius) >= b.width / 2 - 1 && !e.childElementCount });
      ronds.forEach(function (o, i) {
        var k = document.createElement('i'); k.className = 'mo-coche'; k.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 8.4l2.6 2.6L12 5.4"/></svg>'; o.appendChild(k);
        var t0 = 170 + i * (330 / Math.max(1, ronds.length)); sc.a(k, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], t0, t0 + 60, RESSORT);
      });
      sc.a(r, [{ transform: 'none' }, { transform: 'translate3d(0,-40px,-260px) rotateX(24deg)', opacity: .3 }], 520, 700);
      sc.a(d, [{ transform: 'translate3d(0,240px,200px) rotateX(-30deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 520, 720);
      chiffres(sc, d, 560, 800); traces(sc, d, 560, 820); barres(sc, d, 580, 820);
      sc.a(d, [{ transform: 'none' }, { transform: 'translate3d(0,-60px,-260px) rotateX(20deg)', opacity: .3 }], 800, 900);
      sc.a(st, [{ transform: 'translate3d(0,240px,200px) rotateX(-30deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 800, 960);
      var forme = trouve(st, '*', 'En forme'); var carteForme = forme && forme.parentElement;
      if (carteForme) sc.a(carteForme, [{ boxShadow: '0 0 0 0 rgba(48,209,88,0)' }, { boxShadow: '0 0 0 3px #30D158' }], 940, 1000);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    },
    // Le Mode Trading : le chrono de l'annonce défile jusqu'à zéro, le cadre s'allume, le fil Minotor s'écrit
    trading: function (sc, I, L) {
      var c = I['mt-chrono'], f = I['mt-fil'];
      taille(c, Math.min(400, L * .46)); taille(f, Math.min(420, L * .48));
      sc.a(c, [{ transform: 'rotateY(32deg) translateZ(-120px)', opacity: 0 }, { transform: 'rotateY(10deg)', opacity: 1, offset: .2 }, { transform: 'none' }], 0, 1000);
      sc.a(f, [{ transform: 'rotateY(-32deg) translateZ(-120px)', opacity: 0 }, { transform: 'rotateY(-10deg)', opacity: 1, offset: .2 }, { transform: 'none' }], 0, 1000);
      var ch = $$('*', c).filter(function (e) { return !e.childElementCount && /^\d{2}:\d{2}$/.test(e.textContent.trim()) && e.getBoundingClientRect().height > 30 })[0];
      var bloc = c._racine, depart = 34 * 60 + 57;
      if (ch) sc.f(function (t) {
        var rest = Math.max(0, Math.round(depart * (1 - borne((t - 120) / 720))));
        ch.textContent = String(Math.floor(rest / 60)).padStart(2, '0') + ':' + String(rest % 60).padStart(2, '0');
        bloc.style.outline = rest <= 60 ? '3px solid #FF453A' : rest <= 300 ? '3px solid #FF9F43' : 'none'; bloc.style.outlineOffset = '-3px';
      });
      var lignes = $$('*', f).filter(function (e) { var t = e.textContent.trim(); return /^\d{2}:\d{2}\S/.test(t) && e.childElementCount > 0 && e.getBoundingClientRect().height < 90 }).slice(0, 8);
      cascade(sc, lignes.reverse(), 160, 860, [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    },
    // La Communauté : une séance publiée arrive, le Classement se réordonne, la semaine se remplit
    commu: function (sc, I, L) {
      var p = I.post, pay = I.payouts, se = I.semaine;
      taille(p, Math.min(680, L * .78)); taille(pay, Math.min(320, L * .4)); taille(se, Math.min(280, L * .36));
      sc.a(p, [{ transform: 'translate3d(0,260px,-200px) rotateX(36deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 0, 340);
      chiffres(sc, p, 160, 520); traces(sc, p, 180, 600);
      sc.a(pay, [{ transform: 'translate3d(200px,-60px,240px) rotateY(-36deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, 620);
      var rangs = $$('*', pay).filter(function (e) { return /payout/.test(e.textContent) && e.childElementCount > 1 && e.getBoundingClientRect().height < 60 && e.getBoundingClientRect().height > 30 });
      if (rangs.length >= 2) { var dy = rangs[1].getBoundingClientRect().top - rangs[0].getBoundingClientRect().top;
        sc.a(rangs[0], [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], 640, 820, RESSORT);
        sc.a(rangs[1], [{ transform: 'translateY(' + -dy + 'px)' }, { transform: 'none' }], 640, 820, RESSORT); }
      sc.a(se, [{ transform: 'translate3d(-200px,80px,240px) rotateY(36deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 600, 840);
      barres(sc, se, 700, 980);
      $$('.mo-legende', sc.el).forEach(function (l) { sc.a(l, [{ opacity: .25 }, { opacity: 1 }], +l.dataset.de, +l.dataset.de + 80) });
    }
  };

  /* ─── Le montage : charger les morceaux, poser les scènes, suivre le défilement ─── */
  var vivantes = [];
  function monte(el) {
    var nom = el.getAttribute('data-scene'), insts = $$('[data-inst]', el), I = {};
    Promise.all(insts.map(function (i) { return charge(i.getAttribute('data-inst')).then(function (h) {
      i.innerHTML = h; var r = i.querySelector(':scope > :not(style)'); i._racine = r;
      var m = h.match(/, (\d+) × (\d+) px/); i._w = m ? +m[1] : r.offsetWidth; i._h = m ? +m[2] : r.offsetHeight;
      r.style.transformOrigin = '0 0'; I[i.getAttribute('data-inst')] = i;
    }) })).then(function () {
      var sc = new Scene(el), L = $('.mo-scene', el).getBoundingClientRect().width;
      try { SCENES[nom](sc, I, L) } catch (x) { if (window.console) console.warn('scène', nom, x) }
      el.classList.add('mo-pret'); sc.regle(calme ? 1 : 0); if (!calme) vivantes.push(sc); defile();
    });
  }
  var attend = false;
  function defile() { attend = false; var H = innerHeight;
    vivantes.forEach(function (sc) { var r = sc.el.getBoundingClientRect(); if (r.bottom < -H || r.top > 2 * H) return;
      var p = sc.el.hasAttribute('data-haut') ? borne(-r.top / Math.max(1, r.height - H)) : borne((H * .35 - r.top) / Math.max(1, r.height - H * .65));
      sc.regle(lisse(p)) }) }
  function demande() { if (!attend) { attend = true; requestAnimationFrame(defile) } }
  addEventListener('scroll', demande, { passive: true });
  var io = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); monte(x.target) } }) }, { rootMargin: '120% 0px' });
  $$('[data-scene]').forEach(function (s) { io.observe(s) });
})();
