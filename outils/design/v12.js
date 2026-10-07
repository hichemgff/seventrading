/* ═══ LE FILET DE SÉCURITÉ DES COINS ARRONDIS ═══
   Les vieux composants dessinés par le code (et ceux qui n'apparaissent qu'avec
   certaines données) peuvent encore arriver avec des angles vifs. Après chaque
   rendu, on repère les « cartes » à coins carrés — un fond ou un cadre, assez
   grandes pour être des blocs — et on les arrondit (classe jd-arr). Un bloc
   collé au bord d'une carte déjà arrondie n'arrondit que les coins qu'il
   partage avec elle. Tableaux, champs, graphiques et la carte 3D sont laissés
   tels quels ; data-carre exclut un élément. Nouveau design seulement. */
(function(){
  var R=document.documentElement;
  var EXCLUS=/^(TABLE|TBODY|THEAD|TFOOT|TR|TD|TH|INPUT|SELECT|TEXTAREA|IMG|CANVAS|SVG|VIDEO|IFRAME|HR|OPTION|HTML|BODY|NAV|HEADER|MAIN|ASIDE)$/;
  var HORS='svg,.mapx-scene,.cpf-th,#boot-overlay,#login-overlay,.jd-cf-pop,.jd-cal,.cpf-tip,[data-carre],.v2-tick,.lk-pile';
  function transparent(c){return !c||c==='transparent'||/rgba\([^)]*,\s*0\)$/.test(c)}
  function rayon(s){return Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderTopRightRadius)||0,parseFloat(s.borderBottomLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0)}
  function traiter(e){
    if(e._jdArr||EXCLUS.test(e.tagName)||e.closest(HORS))return;
    var r=e.getBoundingClientRect(); if(r.width<70||r.height<26||r.width>=innerWidth-4)return;
    var s=getComputedStyle(e); if(s.display==='none'||s.display==='contents'||s.visibility==='hidden')return;
    if(rayon(s)>=6||s.clipPath&&s.clipPath!=='none')return;
    var bords=['Top','Right','Bottom','Left'].filter(function(k){return parseFloat(s['border'+k+'Width'])>0&&!transparent(s['border'+k+'Color'])}).length;
    var fond=!transparent(s.backgroundColor)||(s.backgroundImage!=='none'&&s.backgroundClip!=='text'&&s.webkitBackgroundClip!=='text');
    if(!(fond||bords>=3||/inset/.test(s.boxShadow)))return;
    e._jdArr=1;
    // Collé aux bords d'un parent arrondi : seulement les coins communs.
    var pa=e.parentElement, ps=pa&&getComputedStyle(pa), pr=pa&&pa.getBoundingClientRect(), prad=ps?rayon(ps):0;
    // Un parent arrondi qui découpe ses enfants (overflow) règle déjà les coins.
    if(prad>=6&&ps.overflow!=='visible')return;
    if(prad>=6&&Math.abs(pr.left-r.left)<2&&Math.abs(pr.right-r.right)<2){
      var haut=Math.abs(pr.top-r.top)<2, bas=Math.abs(pr.bottom-r.bottom)<2;
      if(!haut&&!bas)return;                      // une bande au milieu : droite
      e.style.setProperty('--jd-arr-h',haut?prad+'px':'0px');e.style.setProperty('--jd-arr-b',bas?prad+'px':'0px');
      e.classList.add('jd-arr','jd-arr-bord');return;
    }
    e.classList.add('jd-arr',r.height<48||r.width<120?'jd-arr-p':'jd-arr-g');
  }
  var file=new Set(), prevu=0;
  function planifier(n){file.add(n);if(!prevu){prevu=1;setTimeout(passe,140)}}
  function passe(){
    prevu=0; if(!R.classList.contains('v2')){file.clear();return}
    var L=[];file.forEach(function(n){if(n.isConnected)L.push(n)});file.clear();
    L.forEach(function(n){traiter(n);if(n.querySelectorAll)n.querySelectorAll('*').forEach(traiter)});
  }
  function vue(){return document.querySelector('.view.active')||document.body}
  function go(){
    planifier(document.body);
    new MutationObserver(function(M){M.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)planifier(n)})})}).observe(document.body,{childList:true,subtree:true});
    // Un écran caché puis montré n'ajoute rien au DOM : on repasse après chaque changement de vue.
    var sv=window.switchView;if(typeof sv==='function')window.switchView=function(){var x=sv.apply(this,arguments);planifier(vue());return x};
    addEventListener('resize',function(){planifier(vue())});
  }
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  window.jdArrondir=function(n){planifier(n||document.body)};
})();
