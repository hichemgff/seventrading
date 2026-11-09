/* ═══ L'accroche (9 novembre 2026) : les lignes s'empilent au défilement ═══
   Les lignes sont posées l'une sous l'autre ; la pile monte pour garder la ligne en cours au centre. La ligne qui arrive monte du
   flou ; celles d'avant restent au-dessus, estompées ; à la question, les autres s'effacent et elle reste seule au centre. Le
   défilement est lissé image par image. Rien ne bouge en mouvement réduit. */
(function () {
  var sec = document.querySelector('[data-accroche]');
  if (!sec || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var pile = sec.querySelector('.ac-pile'), L = [].slice.call(sec.querySelectorAll('.ac-l')), N = L.length;
  var cible = 0, cour = 0, vu = true, derniere = -1, centres = [];
  var borne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x }, lisse = function (x) { x = borne(x); return x * x * (3 - 2 * x) };
  function mesure() { centres = L.map(function (el) { return el.offsetTop + el.offsetHeight / 2 }); derniere = -1 }
  function lit() { var r = sec.getBoundingClientRect(); cible = borne(-r.top / Math.max(1, r.height - innerHeight)) }
  function pose(p) {
    // t va de 0 (la première ligne arrive) à N - 1 (la question est là), puis la question tient le dernier quart
    var t = Math.min(N - 1, p / .78 * (N - 1)), i0 = Math.floor(t), f = lisse(t - i0), i1 = Math.min(N - 1, i0 + 1);
    var c = centres[i0] + (centres[i1] - centres[i0]) * f;
    pile.style.transform = 'translate3d(0,' + (innerHeight / 2 - c).toFixed(1) + 'px,0)';
    var seule = lisse((t - (N - 2)) / 1);                      // la question chasse les autres
    L.forEach(function (el, i) {
      var k = t - i, o, y, b;
      if (k < -1) { o = 0; y = 30; b = 12 }
      else if (k < 0) { var e = lisse(1 + k); o = e; y = (1 - e) * 30; b = (1 - e) * 12 }
      else { o = i === N - 1 ? 1 : Math.max(.2, 1 - lisse(k) * .8) * (1 - seule); y = 0; b = 0 }
      el.style.opacity = o.toFixed(3); el.style.transform = y ? 'translateY(' + y.toFixed(1) + 'px)' : 'none';
      el.style.filter = b > .1 ? 'blur(' + b.toFixed(1) + 'px)' : 'none';
    });
  }
  function image() {
    if (!vu) return;
    cour += (cible - cour) * .1; if (Math.abs(cible - cour) < .0003) cour = cible;
    if (cour !== derniere) { pose(cour); derniere = cour }
    requestAnimationFrame(image);
  }
  sec.classList.add('ac-vif'); mesure();
  addEventListener('scroll', lit, {passive: true}); addEventListener('resize', mesure);
  if (document.fonts) document.fonts.ready.then(mesure);
  new IntersectionObserver(function (e) { vu = e[0].isIntersecting; if (vu) requestAnimationFrame(image) }).observe(sec);
  lit(); cour = cible; pose(cour); requestAnimationFrame(image);
})();
