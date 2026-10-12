/* Le tube du certificat (choix de l'utilisateur : « cet effet sur l'anneau, le sombre ») : un filtre SVG commun —
   l'anneau vert garde son liseré, son cœur devient sombre, comme la pastille « Financé ». vert.css le pose sur les anneaux. */
(function(){
  function poser(){
    if(document.getElementById('jd-tube'))return;
    var d=document.createElement('div');d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML='<svg width="0" height="0" focusable="false"><filter id="jd-tube" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">'
      +'<feMorphology in="SourceAlpha" operator="erode" radius="1.1" result="m"/>'
      +'<feComponentTransfer in="m" result="c"><feFuncA type="linear" slope="30"/></feComponentTransfer>'
      +'<feFlood flood-color="#0F2318"/><feComposite in2="c" operator="in" result="coeur"/>'
      +'<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="coeur"/></feMerge></filter></svg>';
    document.body.appendChild(d);
  }
  if(document.body)poser();else document.addEventListener('DOMContentLoaded',poser);
})();
/* ═══ LE FILET DE SÉCURITÉ DES COINS ARRONDIS ═══
   Les vieux composants dessinés par le code (et ceux qui n'apparaissent qu'avec
   certaines données) peuvent encore arriver avec des angles vifs. Après chaque
   rendu, on repère les « cartes » à coins carrés — un fond ou un cadre, assez
   grandes pour être des blocs — et on les arrondit (classe jd-arr). Les petits
   éléments (pastilles, onglets, petits boutons) deviennent des pilules ou
   prennent des coins de 8 px. Un bloc
   collé au bord d'une carte déjà arrondie n'arrondit que les coins qu'il
   partage avec elle. Tableaux, champs, graphiques et la carte 3D sont laissés
   tels quels ; data-carre exclut un élément. Nouveau design seulement. */
(function(){
  var R=document.documentElement;
  var EXCLUS=/^(TABLE|TBODY|THEAD|TFOOT|TR|TD|TH|INPUT|SELECT|TEXTAREA|IMG|CANVAS|SVG|VIDEO|IFRAME|HR|OPTION|HTML|BODY|NAV|HEADER|MAIN|ASIDE)$/;
  var HORS='.ch-tip,.tv-tip,[role=tooltip],svg,.mapx-scene,.cpf-th,#boot-overlay,#login-overlay,.jd-cf-pop,.jd-cal,.cpf-tip,[data-carre],.v2-tick,.lk-pile';
  function transparent(c){return !c||c==='transparent'||/rgba\([^)]*,\s*0\)$/.test(c)}
  function rayon(s){return Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderTopRightRadius)||0,parseFloat(s.borderBottomLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0)}
  function traiter(e){
    // Déjà vu — sauf si le code a réécrit sa classe (className = …) et effacé l'arrondi.
    if(e._jdArr===2||e._jdArr&&e.classList.contains('jd-arr')||EXCLUS.test(e.tagName)||e.closest(HORS))return;
    var r=e.getBoundingClientRect(); if(r.width>=innerWidth-4)return;
    // Les petits (pastilles, onglets, petits boutons) : de 14 à 40 px de haut.
    var petit=r.width<70||r.height<26; if(petit&&(r.width<14||r.height<14||r.height>40))return;
    var s=getComputedStyle(e); if(s.display==='none'||s.display==='contents'||s.visibility==='hidden')return;
    // Le biseau de l'ancien thème (clip-path en polygone « calc(100% - 4px) ») est un angle vif comme un autre.
    var biseau=/^polygon\(.*calc\(100% - \d/.test(s.clipPath||'');
    if(rayon(s)>=(petit?4:6)&&!biseau||s.clipPath&&s.clipPath!=='none'&&!biseau)return;
    if(biseau)e.classList.add('jd-arr-nc');
    var bords=['Top','Right','Bottom','Left'].filter(function(k){return parseFloat(s['border'+k+'Width'])>0&&!transparent(s['border'+k+'Color'])}).length;
    var fond=!transparent(s.backgroundColor)||(s.backgroundImage!=='none'&&s.backgroundClip!=='text'&&s.webkitBackgroundClip!=='text');
    if(!(fond||bords>=3||/inset/.test(s.boxShadow)))return;
    e._jdArr=1;
    // Collé aux bords d'un parent arrondi : seulement les coins communs.
    var pa=e.parentElement, ps=pa&&getComputedStyle(pa), pr=pa&&pa.getBoundingClientRect(), prad=ps?rayon(ps):0;
    // Un parent arrondi qui découpe ses enfants (overflow) règle déjà les coins.
    if(prad>=6&&ps.overflow!=='visible'){e._jdArr=2;return}
    // Pilule : le rayon est figé en pixels (moitié de la hauteur vue), pour qu'un élément
    // qui grandit ensuite (une bulle remplie après coup) ne devienne pas un ovale.
    if(petit){var pil=r.height<=30&&r.width>=r.height*1.6;if(pil)e.style.setProperty('--jd-arr-r',Math.round(r.height/2)+'px');
      e.classList.add('jd-arr',pil?'jd-arr-pil':'jd-arr-s');return}
    if(prad>=6&&Math.abs(pr.left-r.left)<2&&Math.abs(pr.right-r.right)<2){
      var haut=Math.abs(pr.top-r.top)<2, bas=Math.abs(pr.bottom-r.bottom)<2;
      if(!haut&&!bas){e._jdArr=2;return}          // une bande au milieu : droite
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
    // Ce qui s'ouvre au clic (une séance dépliée, un onglet) n'ajoute souvent rien au DOM :
    // on repasse sur la fenêtre ou la vue où l'on a cliqué.
    document.addEventListener('click',function(ev){var t=ev.target;planifier((t&&t.closest&&t.closest('.modal-overlay,.settings-overlay,.view'))||vue())});
  }
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  window.jdArrondir=function(n){planifier(n||document.body)};
})();
