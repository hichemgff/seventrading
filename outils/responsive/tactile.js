/* ═══ Les téléphones et les tablettes (outils/responsive/tactile.js, 21 décembre 2026) ═══
   Seulement sur un appareil tactile sans souris ((hover:none) and (pointer:coarse)) : l'ordinateur ne
   change pas. Les bulles d'aide (data-tip) ne s'ouvrent qu'au survol de la souris : au doigt, on ne les
   voyait jamais. Un appui long (0,45 s) sur un élément qui en porte une la montre, au-dessus du doigt ;
   elle s'efface au lever du doigt (1,6 s après), au défilement ou au toucher suivant. */
(function () {
  var mq = window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)');
  if (!mq || !mq.matches) return;
  document.documentElement.classList.add('jd-tactile');
  var b = null, minu = null, efface = null, x0 = 0, y0 = 0, montre = false;
  function cacher() { clearTimeout(minu); clearTimeout(efface); minu = null; if (b) b.classList.remove('on'); }
  function montrer(t) {
    var txt = t.getAttribute('data-tip'); if (!txt) return;
    if (!b) { b = document.createElement('div'); b.className = 'cpf-tip jd-tip-doigt'; b.setAttribute('role', 'tooltip'); document.body.appendChild(b); }
    b.textContent = txt; b.classList.add('on'); montre = true;
    var r = t.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight;
    var x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - h - 10;
    if (y < 8) y = r.bottom + 10;
    b.style.left = x + 'px'; b.style.top = y + 'px';
  }
  document.addEventListener('touchstart', function (e) {
    cacher(); montre = false;
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (!t || e.touches.length > 1) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    minu = setTimeout(function () { minu = null; montrer(t); }, 450);
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', function (e) {
    if (!minu || !e.touches[0]) return;
    if (Math.abs(e.touches[0].clientX - x0) > 10 || Math.abs(e.touches[0].clientY - y0) > 10) cacher();
  }, { passive: true, capture: true });
  document.addEventListener('touchend', function () {
    clearTimeout(minu); minu = null;
    if (montre) { efface = setTimeout(cacher, 1600); }
  }, { passive: true, capture: true });
  document.addEventListener('touchcancel', cacher, { passive: true, capture: true });
  // l'appui long qui montre une bulle n'ouvre ni le menu du navigateur ni le clic qui suit
  document.addEventListener('contextmenu', function (e) { if (montre && e.target.closest && e.target.closest('[data-tip]')) e.preventDefault(); }, true);
  document.addEventListener('click', function (e) { if (montre) { montre = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('scroll', cacher, true);
})();
