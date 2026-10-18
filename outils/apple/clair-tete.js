/* Le mode clair (outils/apple/clair.js) : l'apparence choisie, posée avant le premier dessin — pas d'éclair sombre
   quand on a choisi le clair. « sombre » par défaut ; « auto » suit le réglage de l'appareil. */
(function(){
  var a='sombre';try{a=localStorage.getItem('jd-apparence')||'sombre'}catch(e){}
  var c=a==='clair'||(a==='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);
  if(c){document.documentElement.classList.add('clair');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#F2F2F7')}
})();
