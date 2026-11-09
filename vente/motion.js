/* ═══ Le motion de l'accueil : l'appli entière, vivante (9 novembre 2026) ═══
   « Chaque section montre l'appli EN ENTIER dans une fenêtre, qui vit toute seule » (choix de l'utilisateur) : la barre du haut, le
   bandeau des comptes, le menu et la vue de chaque écran sont de vrais morceaux de l'appli en HTML (vente/instantanes/, écrits par
   outils/vente/instantanes.mjs), recomposés à leur place (1 440 × 900) dans une fenêtre. Au défilement, un curseur clique dans le
   menu, les écrans s'enchaînent, la vue défile, ses chiffres et ses courbes s'animent, et le panneau clé sort de la fenêtre en 3D.
   Chaque chapitre ([data-chapitre]) est une section collante ; son animation suit le défilement (Web Animations en pause, 1 000 pas).
   Rien ne bouge en mouvement réduit : chaque chapitre se pose sur son dernier écran. */
(function () {
  'use strict';
  var BASE = document.documentElement.getAttribute('data-base') || '/';
  var calme = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var T = 1000, DOUX = 'cubic-bezier(.2,.7,.2,1)', RESSORT = 'cubic-bezier(.34,1.3,.64,1)', LIN = 'linear', W = 1440, H = 900;
  function $(s, r) { return (r || document).querySelector(s) }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)) }
  function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
  function lisse(x) { x = borne(x); return x * x * (3 - 2 * x) }
  var cache = {};
  function charge(nom) {
    if (!cache[nom]) cache[nom] = fetch(BASE + 'instantanes/' + nom + '.html').then(function (r) { return r.ok ? r.text() : '' });
    return cache[nom];
  }
  function geo(h) { var m = h.match(/, (\d+) × (\d+) px(?: @ (-?\d+),(-?\d+))?/); return m ? { w: +m[1], h: +m[2], x: +(m[3] || 0), y: +(m[4] || 0) } : { w: 0, h: 0, x: 0, y: 0 } }

  /* ─── La ligne de temps ─── */
  function Scene(el) { this.el = el; this.anims = []; this.majs = []; this.t = -1 }
  Scene.prototype.a = function (cible, kf, de, a, ease) {
    if (!cible) return null;
    // la première animation d'un élément tient aussi son état de départ ; les suivantes seulement leur état d'arrivée (sinon la
    // dernière créée l'emporterait dès le début de la ligne de temps)
    cible._nA = (cible._nA || 0) + 1;
    var an = cible.animate(kf, { duration: Math.max(1, a - de), delay: de, fill: cible._nA > 1 ? 'forwards' : 'both', easing: ease || DOUX });
    an.pause(); an.currentTime = 0; this.anims.push(an); return an;
  };
  Scene.prototype.f = function (fn) { this.majs.push(fn) };
  Scene.prototype.regle = function (p) {
    var t = Math.round(borne(p) * T); if (t === this.t) return; this.t = t;
    this.anims.forEach(function (an) { an.currentTime = t });
    this.majs.forEach(function (fn) { fn(t) });
  };

  /* ─── Les gestes sur un morceau d'appli ─── */
  var NOMBRE = /^([+\-−]?\s?\$?)\s?(\d{1,3}(?:[,   ]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?)(\s?%|\s?\$|\s?K)?$/;
  function chiffres(sc, racine, de, a, max) {
    var n = 0;
    $$('*', racine).forEach(function (e) {
      if (e.childElementCount || (max && n >= max)) return;
      var txt = e.textContent.trim(), m = txt.match(NOMBRE); if (!m || txt.length > 14) return;
      if (e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().top - racine.getBoundingClientRect().top > 1600) return;
      var brut = m[2], dm = brut.match(/[.,](\d{1,2})$/), dec = dm && !/[,   ]\d{3}$/.test(brut) ? dm[1].length : 0;
      var sepD = dec ? brut.charAt(brut.length - dec - 1) : '.', sepM = (brut.match(/\d([,   ])\d{3}/) || [])[1] || '';
      var v = parseFloat(brut.replace(/[,   ](?=\d{3}(\D|$))/g, '').replace(',', '.')); if (!isFinite(v) || v === 0) return;
      var pre = m[1], suf = m[3] || ''; n++;
      sc.f(function (t) {
        var x = v * (1 - Math.pow(1 - borne((t - de) / (a - de)), 3)), s = Math.abs(x).toFixed(dec).split('.');
        if (sepM) s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, sepM);
        e.textContent = pre + s[0] + (dec ? sepD + s[1] : '') + suf;
      });
    });
  }
  function traces(sc, racine, de, a) {
    $$('path, polyline', racine).forEach(function (pth) {
      var cs = getComputedStyle(pth); if (cs.stroke === 'none' || cs.fill !== 'none' || !pth.getTotalLength) return;
      var L; try { L = pth.getTotalLength() } catch (x) { return } if (!L || L < 30) return;
      pth.style.strokeDasharray = L; sc.a(pth, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], de, a, 'cubic-bezier(.45,0,.2,1)');
    });
  }
  function barres(sc, racine, de, a) {
    var R = $$('svg rect', racine).filter(function (r) { var b = r.getBoundingClientRect(); return b.width > 1 && b.width < 30 && b.height > 2 });
    R.forEach(function (r, i) {
      r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 100%';
      var d = de + (a - de) * .6 * i / Math.max(1, R.length);
      sc.a(r, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], d, d + (a - de) * .4, RESSORT);
    });
  }

  /* ─── La fenêtre : l'appli recomposée à sa place ─── */
  function couche(cls, nom, h) {
    var d = document.createElement('div'); d.className = 'fen-c ' + cls; d.setAttribute('data-nom', nom);
    var g = geo(h); d.innerHTML = h; d.style.left = g.x + 'px'; d.style.top = g.y + 'px';
    var r = d.querySelector(':scope > :not(style)'); if (r) r.style.margin = '0';
    d._g = g; return d;
  }
  // Construit la fenêtre d'un chapitre : promesse résolue avec { fen, app, vues:{nom:couche}, menus:{}, ovs:{}, s (échelle) }
  function fenetre(hote, etapes) {
    var noms = ['coque-barre', 'coque-tick'];
    etapes.forEach(function (e) { if (e.vue) { noms.push('vue-' + e.vue); if (e.menu !== false) noms.push('menu-' + (e.menu || e.vue)) } if (e.ov) noms.push(e.ov) });
    noms = noms.filter(function (n, i) { return noms.indexOf(n) === i });
    return Promise.all(noms.map(charge)).then(function (H_) {
      var htm = {}; noms.forEach(function (n, i) { htm[n] = H_[i] });
      var fen = document.createElement('div'); fen.className = 'fen';
      fen.innerHTML = '<div class="fen-barre"><i></i><i></i><i></i><span>minotortrading.com/app</span></div><div class="fen-ecran"><div class="fen-app"></div></div><div class="fen-sorties"></div>';
      hote.appendChild(fen);
      var app = $('.fen-app', fen), o = { fen: fen, app: app, vues: {}, menus: {}, ovs: {} };
      etapes.forEach(function (e) {
        if (e.vue && !o.vues[e.vue] && htm['vue-' + e.vue]) { var v = couche('fen-vue', e.vue, htm['vue-' + e.vue]); app.appendChild(v); o.vues[e.vue] = v }
      });
      var b = couche('fen-coque', 'barre', htm['coque-barre']), t = couche('fen-coque', 'tick', htm['coque-tick']); app.appendChild(b); app.appendChild(t); o.barre = b; o.tick = t;
      etapes.forEach(function (e) {
        var m = e.vue && e.menu !== false ? (e.menu || e.vue) : null;
        if (m && !o.menus[m] && htm['menu-' + m] && geo(htm['menu-' + m]).w) { var c = couche('fen-menu', m, htm['menu-' + m]); app.appendChild(c); o.menus[m] = c }
        if (e.ov && !o.ovs[e.ov] && htm[e.ov]) { var ov = couche('fen-ov', e.ov, htm[e.ov]); app.appendChild(ov); o.ovs[e.ov] = ov }
      });
      var cur = document.createElement('div'); cur.className = 'fen-curseur';
      cur.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8.2-6.3 1.4 3.6 7-2.6 1.3-3.6-7L5 18.6z"/></svg><i></i>';
      app.appendChild(cur); o.cur = cur;
      // au téléphone, la fenêtre cadre la zone de contenu (sans le menu) : l'appli y est plus grande
      o.ajuste = function () { var l = $('.fen-ecran', fen).clientWidth, tel = innerWidth <= 900, lw = tel ? 1150 : W, dx = tel ? -285 : 0;
        o.s = l / lw; app.style.transform = 'scale(' + o.s + ') translateX(' + dx + 'px)'; $('.fen-ecran', fen).style.height = (tel ? 1060 : H) * o.s + 'px' };
      o.ajuste(); $('.fen-sorties', fen).style.top = $('.fen-ecran', fen).offsetTop + 'px'; return o;
    });
  }
  // La position d'un élément dans l'appli (en pixels de l'appli, 1 440 × 900), décalée du défilement de sa vue
  function dans(o, el, dy) { var a = el.getBoundingClientRect(), b = o.app.getBoundingClientRect(); return { x: (a.left - b.left) / o.s, y: (a.top - b.top) / o.s + (dy || 0), w: a.width / o.s, h: a.height / o.s } }
  function trouve(racine, texte, sel) {
    var L = $$(sel || '*', racine).filter(function (e) { var t = e.textContent.trim(); return t && t.indexOf(texte) === 0 && t.length < texte.length + 40 && e.getBoundingClientRect().width > 0 });
    L.sort(function (a, b) { return a.textContent.length - b.textContent.length }); return L[0];
  }

  /* ─── Un chapitre : l'intro, puis chaque étape (le clic, l'écran, le défilement, le panneau qui sort) ─── */
  function chapitre(sc, o, etapes, opts) {
    opts = opts || {};
    var n = etapes.length, d0 = opts.intro || 90, part = (T - d0) / n, curPos = { x: 760, y: 560 };
    // l'entrée de la fenêtre en 3D
    var ent = opts.entree || [{ transform: 'perspective(1800px) rotateX(24deg) rotateY(-16deg) translate3d(0,80px,-200px)', opacity: 0 }, { transform: 'perspective(1800px) rotateX(6deg) rotateY(-6deg)', opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }];
    sc.a(o.fen, ent, 0, d0 + part * .4);
    var montres = {};
    // au départ, seul le premier écran (et son menu) se voit
    Object.keys(o.vues).forEach(function (k) { o.vues[k].style.opacity = 0 });
    Object.keys(o.menus).forEach(function (k) { o.menus[k].style.opacity = 0 });
    Object.keys(o.ovs).forEach(function (k) { o.ovs[k].style.opacity = 0 });
    var prec = null;
    etapes.forEach(function (e, i) {
      var s0 = d0 + i * part, u = function (x) { return s0 + part * x };
      var vue = e.vue ? o.vues[e.vue] : null, menu = e.vue && e.menu !== false ? o.menus[e.menu || e.vue] : null, ov = e.ov ? o.ovs[e.ov] : null;
      // le clic : dans le menu de l'écran d'avant (ou dans la vue d'avant, e.clicVue)
      var cible = null;
      if (e.clic && i > 0) {
        var ou = e.clicVue && prec && prec.vue ? o.vues[prec.vue.dataset ? prec.vue.getAttribute('data-nom') : prec.vue] : (prec && prec.menu) || null;
        if (ou) { var el = trouve(ou, e.clic, e.clicSel); if (el) { var p = dans(o, el, e.clicVue && prec && prec.dy ? -prec.dy : 0); if (p.y > 20 && p.y < H - 20) cible = { x: p.x + Math.min(30, p.w / 2), y: p.y + p.h / 2 } } }
      }
      if (cible) {
        sc.a(o.cur, [{ transform: 'translate(' + curPos.x + 'px,' + curPos.y + 'px)', opacity: o.cur._nA ? 1 : 0 }, { transform: 'translate(' + cible.x + 'px,' + cible.y + 'px)', opacity: 1 }], u(0), u(.13), 'cubic-bezier(.65,0,.35,1)');
        sc.a($('i', o.cur), [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.2)', opacity: .9, offset: .05 }, { transform: 'scale(1.6)', opacity: 0 }], u(.13), u(.2), LIN);
        curPos = cible;
      }
      // l'écran change
      var tC = i === 0 ? 0 : u(.15), tF = i === 0 ? 1 : u(.22);
      if (vue && (!prec || prec.vueEl !== vue)) {
        if (prec && prec.vueEl) sc.a(prec.vueEl, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,0,-60px)' }], tC, tF);
        sc.a(vue, [{ opacity: 0, transform: 'translate3d(0,30px,0)' }, { opacity: 1, transform: 'none' }], tC, tF);
      }
      if (menu && (!prec || prec.menuEl !== menu)) {
        if (prec && prec.menuEl) sc.a(prec.menuEl, [{ opacity: 1 }, { opacity: 0 }], tC, tF, LIN);
        sc.a(menu, [{ opacity: 0 }, { opacity: 1 }], tC, tF, LIN);
      } else if (!menu && prec && prec.menuEl) sc.a(prec.menuEl, [{ opacity: 1 }, { opacity: 0 }], tC, tF, LIN);
      if (ov) {
        sc.a(ov, [{ opacity: 0, transform: 'translate3d(0,60px,0) scale(.94)' }, { opacity: 1, transform: 'none' }], tC, u(.28));
        if (i < n - 1) sc.a(ov, [{ opacity: 1 }, { opacity: 0 }], u(.94), u(1), LIN);
      }
      if (prec && prec.ovEl && prec.ovEl !== ov) sc.a(prec.ovEl, [{ opacity: 1 }, { opacity: 0 }], tC, tF, LIN);
      // la vue défile, ses chiffres et ses courbes s'animent
      var cible2 = ov || vue, dy = 0;
      if (vue && !ov && e.defile !== 0) {
        dy = Math.max(0, Math.min(e.defile || 900, (vue._g.h || H) - 820));
        if (dy > 20) sc.a($(':scope > :not(style)', vue), [{ transform: 'translateY(0)' }, { transform: 'translateY(' + -dy + 'px)' }], u(.3), u(.92), 'cubic-bezier(.45,0,.35,1)');
      }
      if (cible2) { chiffres(sc, cible2, u(.2), u(.55), 40); traces(sc, cible2, u(.24), u(.6)); barres(sc, cible2, u(.26), u(.6)) }
      // le Mode Trading : le chrono de l'annonce défile jusqu'à zéro ; son cadre passe à l'ambre (5 min) puis au rouge (1 min)
      if (e.chrono && ov) {
        var ch = $$('*', ov).filter(function (x) { return !x.childElementCount && /^\d{2}:\d{2}$/.test(x.textContent.trim()) }).sort(function (a, b) { return b.getBoundingClientRect().height - a.getBoundingClientRect().height })[0];
        if (ch) { var bloc = ch.closest('.mt-b') || ch.parentElement, mm = ch.textContent.trim().split(':'), dep = (+mm[0]) * 60 + (+mm[1]);
          sc.f(function (t) { var r = Math.max(0, Math.round(dep * (1 - borne((t - u(.3)) / (u(.95) - u(.3))))));
            ch.textContent = String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0');
            bloc.style.outline = t < u(.3) ? 'none' : r <= 60 ? '3px solid #FF453A' : r <= 300 ? '3px solid #FF9F43' : 'none'; bloc.style.outlineOffset = '-2px' }) }
      }
      // le panneau clé sort de la fenêtre en 3D (une copie, au-dessus de la fenêtre)
      if (e.sortie && cible2) {
        var src = typeof e.sortie === 'string' ? $(e.sortie, cible2) : null;
        if (src) {
          var p2 = dans(o, src, 0), copie = document.createElement('div'); copie.className = 'fen-sortie';
          copie.innerHTML = src.outerHTML; var c0 = copie.firstElementChild; c0.style.margin = '0';
          // si la vue défile, on prend le panneau à l'endroit où il sera à l'instant de la sortie
          var dyAt = dy * lisse(borne((.42 - .3) / .62));
          copie.style.left = p2.x * o.s + 'px'; copie.style.top = (p2.y - dyAt) * o.s + 'px';
          copie.style.width = p2.w + 'px'; copie.style.height = p2.h + 'px'; copie.style.transform = 'scale(' + o.s + ')';
          $('.fen-sorties', o.fen).appendChild(copie);
          var z = e.z || 260, gx = e.vers || 0;
          sc.a(copie, [{ opacity: 0, transform: 'scale(' + o.s + ')' }, { opacity: 1, transform: 'scale(' + o.s + ')', offset: .08 },
            { opacity: 1, transform: 'translate3d(' + gx + 'px,-30px,' + z + 'px) scale(' + o.s * 1.18 + ') rotateY(' + (gx > 0 ? -8 : gx < 0 ? 8 : 0) + 'deg)', offset: .45 },
            { opacity: 1, transform: 'translate3d(' + gx + 'px,-30px,' + z + 'px) scale(' + o.s * 1.18 + ') rotateY(' + (gx > 0 ? -8 : gx < 0 ? 8 : 0) + 'deg)', offset: .8 },
            { opacity: 0, transform: 'scale(' + o.s + ')' }], u(.4), u(.95));
          chiffres(sc, copie, u(.45), u(.7), 20); traces(sc, copie, u(.45), u(.75)); barres(sc, copie, u(.45), u(.75));
        }
      }
      prec = { vue: e.vue, vueEl: vue, menuEl: menu || (prec && !e.vue ? prec.menuEl : null), menu: menu || (prec ? prec.menu : null), ovEl: ov, dy: dy };
      if (!menu && prec) prec.menu = o.menus[Object.keys(o.menus)[0]];
    });
    // les légendes du texte s'allument avec leur étape
    $$('.ch-etape', sc.el).forEach(function (l, i) {
      var s0 = d0 + i * part;
      sc.a(l, [{ opacity: .32 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .9 }, { opacity: i === n - 1 ? 1 : .32 }], s0, s0 + part, LIN);
    });
    o.cur.style.opacity = 0;
  }

  /* ─── Les chapitres ─── */
  var CHAPITRES = {
    // Le haut : l'appli éclatée en couches dans l'espace se rassemble ; puis le tableau de bord s'anime
    haut: function (sc, o) {
      var titre = $('.ch-titre', sc.el);
      sc.a(titre, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-70px) scale(.96)' }], 0, 280, LIN);
      sc.a($('.ch-scene', sc.el), [{ transform: 'translateY(0)' }, { transform: 'translateY(' + -titre.offsetHeight * .9 + 'px)' }], 0, 420);
      sc.a(o.fen, [{ transform: 'perspective(2000px) rotateX(48deg) rotateZ(-14deg) scale(.86)' }, { transform: 'none' }], 0, 620);
      var V = o.vues.accueil, panneaux = $$(':scope > :not(style) > * > *', V).filter(function (e) { var b = e.getBoundingClientRect(); return b.height > 60 && b.width > 200 }).slice(0, 8);
      $('.fen-app', o.fen).style.transformStyle = 'preserve-3d'; $('.fen-ecran', o.fen).style.transformStyle = 'preserve-3d';
      sc.a(o.menus.accueil, [{ transform: 'translateZ(260px)' }, { transform: 'none' }], 0, 640);
      sc.a(o.barre, [{ transform: 'translateZ(200px)' }, { transform: 'none' }], 0, 640);
      sc.a(o.tick, [{ transform: 'translateZ(140px)' }, { transform: 'none' }], 0, 640);
      panneaux.forEach(function (pn, i) { sc.a(pn, [{ transform: 'translateZ(' + (60 + i * 40) + 'px)' }, { transform: 'none' }], 0, 680) });
      chiffres(sc, V, 420, 860, 40); traces(sc, V, 460, 900); barres(sc, V, 480, 900);
      sc.a($(':scope > :not(style)', V), [{ transform: 'translateY(0)' }, { transform: 'translateY(-520px)' }], 700, 1000, 'cubic-bezier(.45,0,.35,1)');
    }
  };
  // Les chapitres d'écrans : leurs étapes viennent du balisage (data-etapes)
  function generique(sc, o, etapes) { chapitre(sc, o, etapes) }

  /* ─── Le montage ─── */
  var vivantes = [];
  function monte(el) {
    var nom = el.getAttribute('data-chapitre'), etapes = JSON.parse(el.getAttribute('data-etapes') || '[]');
    fenetre($('.ch-fen', el), etapes).then(function (o) {
      requestAnimationFrame(function () {
        var sc = new Scene(el);
        try { (CHAPITRES[nom] || generique)(sc, o, etapes) } catch (x) { if (window.console) console.warn('chapitre', nom, x) }
        el.classList.add('ch-pret'); sc.regle(calme ? 1 : 0); if (!calme) vivantes.push(sc); defile();
        addEventListener('resize', function () { o.ajuste() });
      });
    });
  }
  var attend = false;
  function defile() {
    attend = false; var Hv = innerHeight;
    vivantes.forEach(function (sc) {
      var r = sc.el.getBoundingClientRect(); if (r.bottom < -Hv || r.top > 2 * Hv) return;
      sc.regle(borne(-r.top / Math.max(1, r.height - Hv)));
    });
  }
  function demande() { if (!attend) { attend = true; requestAnimationFrame(defile) } }
  addEventListener('scroll', demande, { passive: true });
  var io = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); monte(x.target) } }) }, { rootMargin: '150% 0px' });
  $$('[data-chapitre]').forEach(function (s) { io.observe(s) });
})();
