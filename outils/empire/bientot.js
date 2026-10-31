/* ═══ MINOTOR — L'EMPIRE, BIENTÔT DISPONIBLE (outils/empire/bientot.js et bientot.css) ═══
   Demande de l'utilisateur, 31 octobre 2026 : « masque empire pour l'instant mais ne l'efface surtout pas […] quand on clique
   dessus mets un truc du style ça arrive prochainement ». Rien n'est effacé : la page (empire.js, sw-empire.js) et le monde
   (outils/monde/) restent tels quels ; un seul interrupteur, EMP_DISPO, les rallume partout.
   Tant qu'il est éteint :
   - l'entrée du menu reste, avec la capsule grise « Bientôt » ;
   - la vue « empire » (le menu, ⌘K, G puis E, l'adresse #empire, la bascule Scalping · Swing, l'ancien thème) montre le
     panneau « Bientôt disponible » (#emp-bientot) : renderEmpire et empRendre passent la main à ebtRendre ;
   - le monde en 3D ne s'ouvre pas (m3Ouvrir, mdOuvrir) : on revient au panneau ;
   - la palette (⌘K) et l'aide (?) le disent à côté d'« Empire » ; la visite guidée aussi (tutoriel.js lit empDispo).
   Les tests gardent l'Empire ouvert (window.JD_EMPIRE=true, posé par base.mjs) ; JD_EMPIRE=0 montre ce que voit la
   production (empbientot.mjs). Pour un essai dans la console : window.JD_EMPIRE=true;ebtMaj() (false;ebtMaj() referme). */
var EMP_DISPO=false;  // ← l'interrupteur : true rallume l'Empire et son monde
function empDispo(){return window.JD_EMPIRE!=null?!!window.JD_EMPIRE:EMP_DISPO}
function ebtSF(n,c){return typeof empSF==='function'?empSF(n,'ebt-sf'+(c?' '+c:'')):''}
function ebtHTML(){
  var L=[['building_2','Tes comptes, en édifices','Un challenge se bâtit, un financé tient, un payout rentre au Trésor.'],
    ['map','Une terre par prop firm','Ce qu’elle t’a coûté, ce qu’elle t’a rendu.'],
    ['cube','Ta cité en 3D','Tu y marcheras, et tu y croiseras les autres traders.']];
  return '<header class="ebt-tete"><h1>Empire</h1><p>Ton parcours de trader, bâti pierre par pierre.</p></header>'
    +'<section class="ebt-carte" aria-labelledby="ebt-t">'
    +'<span class="ebt-ic" aria-hidden="true">'+ebtSF('building_columns')+'</span>'
    +'<div class="ebt-t"><span class="ap-badge ebt-badge">'+ebtSF('hammer')+'<span>Bientôt disponible</span></span>'
    +'<h2 id="ebt-t">On bâtit ton Empire</h2>'
    +'<p>Il arrive prochainement : chaque compte y deviendra un édifice, chaque payout rentrera au Trésor, et ta cité se visitera en 3D.</p>'
    +'<p class="ebt-s">Rien à faire de ton côté : il se bâtira avec ce que tu suis déjà dans Minotor.</p></div>'
    +'<div class="ebt-act"><button type="button" class="ebt-b1" data-ebt="home">'+ebtSF('square_grid_2x2')+'<span>Revenir au tableau de bord</span></button>'
    +'<button type="button" class="emp-b2 ebt-b2" data-ebt="stats">'+ebtSF('chart_bar')+'<span>Voir mes statistiques</span></button></div>'
    +'</section>'
    // La liste groupée d'iOS, lue comme une liste (son titre est un intertitre pour le lecteur d'écran).
    +'<div class="ap-gr ebt-gr"><div class="ap-gr-t" role="heading" aria-level="2"><span>Ce qui t’attend</span></div><div class="ap-gr-b" role="list">'
    +L.map(function(l){return '<div class="ap-li ebt-li" role="listitem"><span class="ap-tu" aria-hidden="true">'+ebtSF(l[0])+'</span><span class="ap-li-t"><b>'+l[1]+'</b><em>'+l[2]+'</em></span></div>'}).join('')
    +'</div></div>';
}
function ebtRendre(){
  var v=document.querySelector('#view-empire .container');if(!v)return;
  document.documentElement.classList.add('emp-ferme');
  // La page de l'Empire ne tourne pas derrière (ni la carte d'autrefois de l'ancien thème).
  var e=document.getElementById('emp');if(e&&e.firstChild)e.innerHTML='';
  var oh=document.getElementById('emp-host');if(oh&&oh.firstChild)oh.innerHTML='';
  try{if(typeof mapxStop==='function'&&typeof MAPX!=='undefined'&&MAPX)mapxStop()}catch(_){}
  var h=document.getElementById('emp-bientot');
  if(!h){h=document.createElement('div');h.id='emp-bientot';h.setAttribute('data-casse','non');v.appendChild(h)}
  // (la typographie française : une espace insécable avant « : », « ? », « ! » et dans les guillemets)
  var html=ebtHTML().replace(/ ([:?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
  // Redessiné seulement s'il a changé : un nouveau passage (le menu recliqué, la bascule Scalping · Swing, un changement de
  // design) ne fait pas perdre le focus d'un bouton.
  if(h._ebt!==html){h.innerHTML=html;h._ebt=html}
  h.onclick=function(ev){var b=ev.target.closest('[data-ebt]');if(!b||!h.contains(b))return;
    if(b.dataset.ebt==='home')switchView('home');else if(b.dataset.ebt==='stats')switchView('stats')};
}
// Le monde en 3D, demandé alors que l'Empire est fermé : on montre le panneau.
function ebtAuPanneau(){try{if(typeof currentView==='undefined'||currentView!=='empire')switchView('empire');else ebtRendre()}catch(_){}}
/* Le menu, l'aide des raccourcis et la vue ouverte suivent l'interrupteur (au chargement ; à rappeler après l'avoir changé). */
function ebtMaj(){
  var ferme=!empDispo();
  document.documentElement.classList.toggle('emp-ferme',ferme);
  document.querySelectorAll('.sidebar .nav-item[data-view="empire"]').forEach(function(n){
    var c=n.querySelector('.ebt-nav');
    if(ferme&&!c){c=document.createElement('span');c.className='nav-badge ebt-nav';c.textContent='Bientôt';n.appendChild(c)}
    else if(!ferme&&c)c.remove();
  });
  document.querySelectorAll('.v2-aide-t[data-k="e"]').forEach(function(t){
    var c=t.querySelector('.ebt-aide'), b=t.querySelector('b');
    if(ferme&&!c&&b)b.insertAdjacentHTML('afterend','<em class="ebt-aide">Bientôt</em>');
    else if(!ferme&&c)c.remove();
  });
  ebtPalette();
  try{if(typeof currentView!=='undefined'&&currentView==='empire'&&typeof renderEmpire==='function')renderEmpire()}catch(_){}
}
// La palette (⌘K) redessine sa liste à chaque frappe : la ligne « Empire » des destinations dit « Bientôt disponible ».
function ebtPalette(){
  var l=document.getElementById('jdk-l');if(!l||l._ebt||!window.MutationObserver)return;l._ebt=1;
  new MutationObserver(function(){if(empDispo())return;
    l.querySelectorAll('.jdk-it').forEach(function(it){var b=it.querySelector(':scope>b');
      if(b&&b.textContent==='Empire'&&!it.querySelector(':scope>em'))b.insertAdjacentHTML('afterend','<em class="ebt-pal">Bientôt disponible</em>')});
  }).observe(l,{childList:true});
}
(function(){
  // Ouvert : la classe tombe d'elle-même (l'interrupteur changé à chaud sans ebtMaj ne cache pas la vraie page).
  var ouvre=function(){document.documentElement.classList.remove('emp-ferme')};
  var oR=window.renderEmpire;
  if(typeof oR==='function')window.renderEmpire=function(){if(!empDispo())return ebtRendre();ouvre();return oR.apply(this,arguments)};
  var oE=window.empRendre;
  if(typeof oE==='function')window.empRendre=function(){if(!empDispo())return ebtRendre();ouvre();return oE.apply(this,arguments)};
  ['m3Ouvrir','mdOuvrir'].forEach(function(n){var o=window[n];if(typeof o!=='function')return;
    window[n]=function(){if(!empDispo()){ebtAuPanneau();return}return o.apply(this,arguments)}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ebtMaj);else ebtMaj();
})();
