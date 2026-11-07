/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ EN PLEIN ÉCRAN (outils/communaute/plein.js, avec plein.css)
   Demande de l'utilisateur, 19 octobre 2026 : « mets-moi la section communauté en plein écran comme tu l'as fait sur
   le Mode Trading, et améliore la communauté pour que ce soit un vrai réseau social de trading ».
   Dans le nouveau design, la vue Communauté prend tout l'écran (html.cmx) : la barre du haut de l'app, sa bande
   défilante et le menu s'effacent ; la Communauté a sa propre barre (#cmx-barre : le taureau, « Communauté » et ce qui
   se passe en direct, les rubriques au milieu, la bascule Scalping · Swing, la recherche, l'activité, les messages,
   « Publier », le plein écran du navigateur et Quitter) et, au téléphone, une barre d'onglets flottante en verre
   (#cmx-onglets, celle d'iOS 26) qui se fait petite quand on fait défiler vers le bas.
   On y entre depuis le menu comme on ouvre une app sur iPhone (une View Transition qui part de l'entrée du menu) ; on
   en sort par Quitter ou Échap : la vue d'avant revient et l'app se referme vers le menu.
   Rien de la page ne change : la piste des rubriques (#cm-tabs), la recherche (.cm-q, #sf-q) et la bascule des modes
   (#jdm) sont déplacées dans la barre le temps du plein écran, puis remises à leur place (CMX.place).
   Pas de plein écran pendant la visite guidée ni l'onboarding (ils montrent la barre et le menu de l'app), ni dans
   l'ancien thème. Mouvement réduit : rien ne bouge.
   ══════════════════════════════════════════════════════════════════════ */
var CMX={on:false,avant:'home',place:{},scroll:{},onglet:null,mini:false,y:0,raf:0,ouvert:'',retour:null,vuDonnees:false,D:null,tEntree:0};
Object.assign(CM_IC,{
  plein:'<path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5"/>',
  sortir:'<path d="M20 4l-6 6M14 5v5h5M4 20l6-6M10 19v-5H5"/>',
  plume:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M14.5 6.5l3 3"/>'
});
function cmxTel(){return !!(window.matchMedia&&matchMedia('(max-width:900px)').matches)}
function cmxPossible(){
  var h=document.documentElement.classList;
  return currentView==='commu'&&!!currentUser&&h.contains('v2')&&!h.contains('tu-actif')&&!h.contains('ob-actif');
}
/* Une View Transition est possible : le navigateur la connaît, la page se voit, le mouvement n'est pas réduit. */
function cmxVTPossible(){
  return typeof document.startViewTransition==='function'&&document.visibilityState==='visible'&&!cmCalme()
    &&document.documentElement.classList.contains('v2')&&window.JD_VT!==false;
}

/* ═══ LA CHARPENTE : la barre, la barre d'onglets du téléphone, les panneaux ═══ */
function cmxMonter(){
  if(document.getElementById('cmx-barre'))return;
  var bar=document.createElement('header');
  bar.id='cmx-barre';bar.className='cmx cmx-barre';bar.setAttribute('data-casse','non');bar.setAttribute('data-lx','non');
  bar.setAttribute('aria-label','Communauté');
  bar.innerHTML='<div class="cmx-g">'
      +'<button type="button" class="cmx-marque" onclick="cmxEnHaut()" aria-label="Communauté · revenir en haut">'
        +'<svg class="cmx-sceau" viewBox="0 0 120 120" aria-hidden="true"><use href="#jd-seal"/></svg>'
        +'<span class="cmx-mt"><b class="cmx-titre">Communauté</b><span class="cmx-sous" id="cmx-sous"><i aria-hidden="true"></i><span>En direct</span></span></span></button>'
    +'</div>'
    +'<div class="cmx-m" id="cmx-m"></div>'
    +'<div class="cmx-d">'
      +'<span class="cmx-jdm" id="cmx-jdm"></span>'
      +'<button type="button" class="cmx-b" id="cmx-b-rech" aria-label="Rechercher dans la communauté" aria-haspopup="dialog" aria-expanded="false" aria-controls="cmx-pan" data-tip="Rechercher · /" onclick="cmxPanneau(\'rech\')">'+cmI('loupe')+'</button>'
      +'<button type="button" class="cmx-b" id="cmx-b-act" aria-label="Activité" aria-haspopup="dialog" aria-expanded="false" aria-controls="cmx-pan" data-tip="Activité" onclick="cmxPanneau(\'act\')">'+cmI('coeur')+'<b class="cmx-n" id="cmx-n-act" hidden></b></button>'
      +'<button type="button" class="cmx-b" id="cmx-b-msg" aria-label="Messages" data-tip="Messages" onclick="cmxMessages()">'+cmI('avion')+'<b class="cmx-n" id="cmx-n-msg" hidden></b></button>'
      +'<button type="button" class="cmx-pub" id="cmx-b-pub" onclick="cmxPublier()" data-tip="Publier dans le fil">'+cmI('plus')+'<span>Publier</span></button>'
      +'<button type="button" class="cmx-b cmx-b-plein" id="cmx-b-plein" onclick="cmxPleinEcran()" aria-label="Plein écran" data-tip="Plein écran">'+cmI('plein')+'</button>'
      +'<button type="button" class="cmx-b cmx-quitter" id="cmx-quitter" onclick="cmxQuitter()" aria-label="Quitter la Communauté" data-tip="Quitter la Communauté (Échap)">'+cmI('croix')+'</button>'
    +'</div>';
  // La barre suit la barre de l'app dans la page (collée en haut, dans le flux : la vue commence dessous).
  var hud=document.querySelector('body>.hud-bar');
  if(hud&&hud.parentNode)hud.parentNode.insertBefore(bar,hud.nextSibling);else document.body.insertBefore(bar,document.body.firstChild);
  var ong=document.createElement('nav');
  ong.id='cmx-onglets';ong.className='cmx cmx-onglets';ong.setAttribute('data-casse','non');ong.setAttribute('data-lx','non');
  ong.setAttribute('aria-label','Rubriques de la communauté');
  document.body.appendChild(ong);
  var pan=document.createElement('div');
  pan.id='cmx-pan';pan.className='cmx cmx-pan';pan.setAttribute('role','dialog');pan.setAttribute('aria-modal','false');
  pan.setAttribute('data-casse','non');pan.setAttribute('data-lx','non');pan.hidden=true;
  pan.innerHTML='<div class="cmx-pan-rech" id="cmx-pan-rech" hidden><div class="cmx-pan-t"><b id="cmx-rech-t">Rechercher</b>'
      +'<button type="button" class="cmx-pan-x" aria-label="Fermer" onclick="cmxPanneau(\'\')">'+cmI('croix')+'</button></div>'
      +'<div class="cmx-q-hote" id="cmx-q-hote"></div><div class="cmx-rech-plus" id="cmx-rech-plus"></div></div>'
    +'<div class="cmx-pan-act" id="cmx-pan-act" hidden></div>';
  document.body.appendChild(pan);
  document.addEventListener('mousedown',function(e){
    if(!CMX.ouvert)return;
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest('#cmx-pan')||t.closest('#cmx-b-rech')||t.closest('#cmx-b-act'))return;
    cmxPanneau('');
  });
}

/* ═══ ENTRER, SORTIR ═══ */
/* L'état suit la vue et la page : appelé après chaque changement de vue et quand une classe de <html> change (la
   visite guidée, l'onboarding, le thème). */
function cmxSuivre(){
  var doit=cmxPossible();
  if(doit&&!CMX.on)cmxEntrer();
  else if(!doit&&CMX.on)cmxSortir();
}
function cmxEntrer(){
  cmxMonter();
  CMX.on=true;CMX.vuDonnees=false;CMX.tEntree=Date.now();CMX.mini=false;CMX.y=window.scrollY||0;
  var h=document.documentElement;
  h.classList.add('cmx');h.classList.remove('cmx-mini','cmx-defile');
  // au téléphone, le bas de l'écran s'efface sous la barre d'onglets (le « bord de défilement » d'iOS 26) : rien ne passe lisible
  // à moitié dessous (7 novembre 2026)
  if(!document.getElementById('cmx-fondu')){var fd=document.createElement('div');fd.id='cmx-fondu';fd.setAttribute('aria-hidden','true');document.body.appendChild(fd)}
  if(!cmCalme()){h.classList.add('cmx-entree');clearTimeout(CMX.tE);CMX.tE=setTimeout(function(){h.classList.remove('cmx-entree')},1700)}
  cmxPlacer();
  cmxBadges();cmxSousMaj(CMX.D);cmxPleinMaj();
  window.addEventListener('scroll',cmxDefileDemande,{passive:true});
  document.addEventListener('fullscreenchange',cmxPleinMaj);
  if(!CMX.mq&&window.matchMedia){CMX.mq=matchMedia('(max-width:900px)');var f=function(){if(CMX.on)cmxPlacer()};if(CMX.mq.addEventListener)CMX.mq.addEventListener('change',f);else if(CMX.mq.addListener)CMX.mq.addListener(f)}
  if(typeof ntfBanc==='function'&&document.getElementById('ntf-banc'))ntfBanc();
  if(typeof cmmDemarrer==='function')try{cmmDemarrer()}catch(e){console.error('communauté, messages :',e)}
}
function cmxSortir(){
  CMX.on=false;
  cmxPanneau('');
  var h=document.documentElement;
  h.classList.remove('cmx','cmx-entree','cmx-mini','cmx-defile');
  window.removeEventListener('scroll',cmxDefileDemande);
  document.removeEventListener('fullscreenchange',cmxPleinMaj);
  // Les éléments de la page reviennent à leur place, dans l'ordre inverse.
  ['jdm','q','tabs'].forEach(cmxRendre);
  var t=document.getElementById('cm-tabs');if(t){CM.pil.tabs=null;cmPil(t,'tabs')}
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
}
function cmxGarder(k,el){if(!el||CMX.place[k])return;CMX.place[k]={el:el,p:el.parentNode,n:el.nextSibling}}
function cmxRendre(k){
  var P=CMX.place[k];if(!P)return;delete CMX.place[k];
  if(!P.p||!P.p.isConnected)return;
  try{P.p.insertBefore(P.el,P.n&&P.n.parentNode===P.p?P.n:null)}catch(_){P.p.appendChild(P.el)}
}
/* Les rubriques vont au milieu de la barre (au téléphone, dans la barre d'onglets du bas), la recherche dans son panneau,
   la bascule des modes à droite de la barre. */
function cmxPlacer(){
  if(!CMX.on)return;
  var tabs=document.getElementById('cm-tabs'), q=document.querySelector('.cm-q.sf-cherche'), jdm=document.getElementById('jdm');
  cmxGarder('tabs',tabs);cmxGarder('q',q);cmxGarder('jdm',jdm);
  var dest=document.getElementById(cmxTel()?'cmx-onglets':'cmx-m');
  if(tabs&&dest&&tabs.parentNode!==dest){dest.appendChild(tabs);CM.pil.tabs=null;cmPil(tabs,'tabs');requestAnimationFrame(function(){cmPil(tabs,'tabs')})}
  var rq=document.getElementById('cmx-q-hote');if(q&&rq&&q.parentNode!==rq)rq.appendChild(q);
  var sj=document.getElementById('cmx-jdm');if(jdm&&sj&&jdm.parentNode!==sj)sj.appendChild(jdm);
}

/* ═══ L'APP QUI S'OUVRE, L'APP QUI SE REFERME ═══
   La Communauté s'ouvre depuis l'entrée du menu (un rectangle arrondi qui grandit jusqu'à l'écran entier, l'app
   derrière recule et s'assombrit, le taureau de la barre passe dans celle de la Communauté) et se referme vers elle.
   Une View Transition : le navigateur photographie l'avant et l'après, rien d'autre ne bouge. Sans elle (un ancien
   navigateur, mouvement réduit), le changement est immédiat et la page arrive en fondu. */
function cmxRect(el){
  var W=window.innerWidth,H=window.innerHeight,r=el&&el.getBoundingClientRect?el.getBoundingClientRect():null;
  if(!r||!r.width||!r.height||r.bottom<0||r.top>H||r.right<0||r.left>W){var c=Math.min(W,H)*.16;r={left:W/2-c,right:W/2+c,top:H/2-c,bottom:H/2+c}}
  return {t:Math.max(0,Math.round(r.top)),r:Math.max(0,Math.round(W-r.right)),b:Math.max(0,Math.round(H-r.bottom)),l:Math.max(0,Math.round(r.left))};
}
function cmxVTStyle(R){
  var s=document.getElementById('cmx-vt-style');
  if(!s){s=document.createElement('style');s.id='cmx-vt-style';document.head.appendChild(s)}
  var i='inset('+R.t+'px '+R.r+'px '+R.b+'px '+R.l+'px round 14px)';
  s.textContent='@keyframes cmx-vt-ouvre{0%{clip-path:'+i+';opacity:.25}35%{opacity:1}100%{clip-path:inset(0 0 0 0 round 0);opacity:1}}'
    +'@keyframes cmx-vt-ferme{0%{clip-path:inset(0 0 0 0 round 0);opacity:1}70%{opacity:1}100%{clip-path:'+i+';opacity:0}}';
}
function cmxVT(sens,fn,el){
  if(!cmxVTPossible()){fn();return}
  var h=document.documentElement;
  if(sens==='ouvre')cmxVTStyle(cmxRect(el));
  h.classList.add('cmx-vt','cmx-vt-'+sens);
  var vt, fait=false;
  try{
    vt=document.startViewTransition(function(){
      fait=true;
      fn();
      // Se refermer vers l'entrée du menu : elle se voit de nouveau une fois la vue changée.
      if(sens==='ferme')cmxVTStyle(cmxRect(document.querySelector('.sidebar .nav-item[data-view="commu"]')));
    });
  }catch(e){h.classList.remove('cmx-vt','cmx-vt-'+sens);fn();return}
  var fin=function(){h.classList.remove('cmx-vt','cmx-vt-'+sens)};
  vt.finished.then(fin,fin);
  if(vt.ready&&vt.ready.catch)vt.ready.catch(function(){});
  // Le navigateur n'a toujours pas photographié l'écran de départ (un appareil lent, un rendu logiciel) : la transition
  // est sautée et la vue change tout de suite — on n'attend jamais l'animation.
  setTimeout(function(){if(!fait)try{vt.skipTransition()}catch(_){}},700);
}
function cmxQuitter(){
  if(!CMX.on&&currentView!=='commu')return;
  var v=CMX.avant&&CMX.avant!=='commu'?CMX.avant:'home';
  cmxPanneau('');
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
  // Le focus revient à l'entrée du menu (un clavier repart d'où il était), une fois la vue changée.
  cmxVT('ferme',function(){
    switchView(v);
    setTimeout(function(){var n=document.querySelector('.sidebar .nav-item[data-view="'+v+'"]');if(n&&n.offsetParent&&n.focus)try{n.focus({preventScroll:true})}catch(_){}},60);
  });
}
/* Le plein écran du navigateur (comme le Mode Trading) : toute la page, pour garder les fenêtres de l'app. */
function cmxPleinEcran(){
  try{
    if(document.fullscreenElement)document.exitFullscreen();
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(function(){});
  }catch(_){}
}
function cmxPleinMaj(){
  var b=document.getElementById('cmx-b-plein');if(!b)return;
  var fs=!!document.fullscreenElement,l=fs?'Quitter le plein écran':'Plein écran';
  b.innerHTML=cmI(fs?'sortir':'plein');b.setAttribute('aria-label',l);b.setAttribute('data-tip',l);b.classList.toggle('on',fs);
  if(!document.fullscreenEnabled&&!document.documentElement.requestFullscreen)b.hidden=true;
}

/* ═══ LA BARRE : ce qui se passe, les pastilles ═══ */
function cmxSousMaj(D){
  var s=document.getElementById('cmx-sous');if(!s)return;
  var t='En direct';
  if(D&&D.pret)t=D.nA?'En direct · '+cmPl(D.nA,'trader')+' aujourd’hui':'En direct · la séance se prépare';
  var sp=s.querySelector('span');if(sp&&sp.textContent!==t)sp.textContent=t;
}
function cmxPastille(id,n,lib,base){
  var e=document.getElementById(id);if(!e)return;
  e.textContent=n>9?'9+':String(n||'');e.hidden=!n;
  var b=e.parentNode;if(b&&b.setAttribute)b.setAttribute('aria-label',base+(n?', '+n+' '+lib+(n>1?'s':''):''));
}
function cmxBadges(){
  var na=cmxActNonLues();
  cmxPastille('cmx-n-act',na,'nouveauté','Activité');
  var nm=typeof cmmNonLus==='function'?cmmNonLus():0;
  cmxPastille('cmx-n-msg',nm,'conversation non lue','Messages');
}
/* Revenir en haut (le taureau de la barre, ou la rubrique choisie touchée de nouveau, comme sur iPhone). */
function cmxEnHaut(){window.scrollTo({top:0,behavior:cmCalme()?'auto':'smooth'})}
/* « Publier » : le fil, et le compositeur déplié qui prend la main. */
function cmxPublier(){
  cmxPanneau('');
  if(soc.onglet!=='fil'){soc.onglet='fil';renderCommu()}
  CM.compoOuvert=true;
  var c=document.querySelector('#soc-host .cm-compo');if(c)c.classList.add('deplie');
  if(typeof cmCompoVoir==='function')cmCompoVoir();
}
function cmxMessages(){
  cmxPanneau('');
  // Déjà dans une conversation : l'avion ramène à la boîte (comme la rubrique touchée de nouveau).
  if(soc.onglet==='messages'&&typeof CMM!=='undefined'&&CMM.cid&&typeof cmmFermer==='function'){cmmFermer();return}
  if(typeof cmmOuvrir==='function')cmmOuvrir();
}

/* ═══ LES PANNEAUX : la recherche, l'activité ═══
   Sous leur bouton, à droite de la barre (au téléphone, sur toute la largeur sous la barre) ; un clic à côté ou Échap
   les ferme et rend le focus au bouton. */
function cmxPanneau(k){
  var pan=document.getElementById('cmx-pan');if(!pan)return;
  if(k&&CMX.ouvert===k)k='';
  var av=CMX.ouvert;CMX.ouvert=k||'';
  // L'Activité qu'on quitte (fermée, ou la recherche ouverte à sa place) : ce qu'elle a montré est vu.
  if(av==='act'&&k!=='act')cmxActFermer();
  ['rech','act'].forEach(function(x){
    var b=document.getElementById('cmx-b-'+x),z=document.getElementById('cmx-pan-'+x);
    if(b){b.setAttribute('aria-expanded',String(x===k));b.classList.toggle('on',x===k)}
    if(z)z.hidden=x!==k;
  });
  if(!k){
    pan.hidden=true;pan.classList.remove('on');CMX.actVu=null;
    if(av==='rech'&&typeof sfChercherFermer==='function')sfChercherFermer();
    var rb=CMX.retour;CMX.retour=null;
    if(av&&rb&&rb.isConnected&&document.activeElement&&pan.contains(document.activeElement)===false&&document.activeElement!==document.body)rb=null;
    if(rb&&rb.isConnected)try{rb.focus({preventScroll:true})}catch(_){}
    return;
  }
  CMX.retour=document.getElementById('cmx-b-'+k);
  pan.hidden=false;pan.setAttribute('aria-label',k==='rech'?'Rechercher dans la communauté':'Activité');
  pan.classList.remove('on');void pan.offsetWidth;pan.classList.add('on');
  cmxPanPoser();
  if(k==='rech'){
    var q=document.getElementById('sf-q');
    if(q){try{q.focus({preventScroll:true})}catch(_){q.focus()}if(typeof sfChercher==='function')sfChercher(q.value)}
    cmxRechPlus();
  }else if(k==='act'){cmxActOuvrir();cmxActivite();var x=document.querySelector('#cmx-pan-act .cmx-pan-x');if(x)try{x.focus({preventScroll:true})}catch(_){}}
}
/* Le panneau sous son bouton : son bord droit aligné sur le bouton (dans l'écran). */
function cmxPanPoser(){
  var pan=document.getElementById('cmx-pan'),b=document.getElementById('cmx-b-'+CMX.ouvert),bar=document.getElementById('cmx-barre');
  if(!pan||!b||!bar)return;
  var rb=b.getBoundingClientRect(),rr=bar.getBoundingClientRect();
  pan.style.setProperty('--cmx-pan-y',Math.round(rr.bottom+8)+'px');
  pan.style.setProperty('--cmx-pan-d',Math.max(12,Math.round(window.innerWidth-rb.right-4))+'px');
}
/* Sous la recherche des traders : les hashtags et les prop firms du moment, à un clic. */
function cmxRechPlus(){
  var h=document.getElementById('cmx-rech-plus');if(!h)return;
  var lim=Date.now()-30*864e5, L=(soc.posts||[]).filter(function(p){return p&&Number(p.cree||0)>=lim&&!sfPrive(p.uid)});
  var tags=typeof exTags==='function'?exTags(L):[];
  var x='';
  if(tags.length)x+='<div class="cmx-rp"><span class="cmx-rp-t">Hashtags du moment</span><div class="cmx-rp-l">'
    +tags.map(function(t){return '<button type="button" class="cmx-rp-c" onclick="cmxTag(\''+esc(t.k)+'\')">#'+esc(t.t)+'<em>'+t.n+'</em></button>'}).join('')+'</div></div>';
  h.innerHTML=x;
}
function cmxTag(t){cmxPanneau('');if(typeof sfTag==='function')sfTag(t)}

/* ═══ LE CLAVIER ═══
   Échap : un panneau de la barre se ferme ; sinon, si rien d'autre n'est ouvert (une publication en grand, une
   feuille, un menu, une story, une liste, une fenêtre de l'app) et que le focus n'est pas dans un champ, la Communauté
   se referme (comme le Mode Trading). « / » ouvre la recherche. Écouté avant tout le monde (capture sur window) : on
   lit l'état avant qu'un autre geste ne ferme quelque chose. */
function cmxCouvert(){
  var L=document.querySelectorAll('[role=dialog]:not(#cmx-pan),[aria-modal="true"],.cm-menu.on,.cm-res.on,.jd-cf-pop,.jda-ov,.cm-ov.on,#soc-lb.on,.jdk,.v2-aide,.modal-overlay');
  for(var i=0;i<L.length;i++){
    var e=L[i];if(e.hidden)continue;
    var r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
    var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)continue;
    return true;
  }
  return false;
}
function cmxClavier(e){
  if(!CMX.on||currentView!=='commu')return;
  var t=e.target, champ=!!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""]'));
  if(e.key==='Escape'){
    if(CMX.ouvert){
      // Échap dans la recherche : la liste des traders se ferme d'abord (sfChercherTouche), puis le panneau.
      e.preventDefault();e.stopPropagation();cmxPanneau('');return;
    }
    if(cmxCouvert())return;
    // Dans les messages : la conversation se referme, puis on revient à la rubrique d'avant (messages.js).
    if(typeof cmmEchap==='function'&&cmmEchap(champ)){e.preventDefault();e.stopPropagation();return}
    if(champ)return;
    e.preventDefault();e.stopPropagation();cmxQuitter();return;
  }
  if(e.key==='/'&&!champ&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!cmxCouvert()){e.preventDefault();cmxPanneau('rech')}
}
window.addEventListener('keydown',cmxClavier,true);

/* ═══ LE DÉFILEMENT ═══
   La barre se pose sur la page (un filet) dès qu'on a défilé ; au téléphone, la barre d'onglets se fait petite quand on
   descend et revient quand on remonte (comme sur iOS 26). */
function cmxDefileDemande(){if(CMX.raf)return;CMX.raf=requestAnimationFrame(function(){CMX.raf=0;cmxDefile()})}
function cmxDefile(){
  if(!CMX.on)return;
  var y=window.scrollY||0,d=y-CMX.y,h=document.documentElement;
  h.classList.toggle('cmx-defile',y>4);
  if(Math.abs(d)<8)return;
  var mini=y>140&&d>0;
  if(mini!==CMX.mini){CMX.mini=mini;h.classList.toggle('cmx-mini',mini);cmxPilSuivre()}
  CMX.y=y;
  if(CMX.ouvert)cmxPanPoser();
}
/* La capsule du bas change de taille (petite ⇄ grande, ~0,45 s) : le pouce de la rubrique choisie suit ses boutons pendant tout le
   mouvement (7 novembre 2026 : petite, il restait à la place d'avant, sous la rubrique voisine). */
function cmxPilSuivre(){
  var t=document.getElementById('cm-tabs');if(!t||typeof cmPil!=='function')return;
  var pil=t.querySelector(':scope>.cm-pil'), t0=performance.now(), o=document.getElementById('cmx-onglets');
  cancelAnimationFrame(CMX.pilRaf);clearTimeout(CMX.pilT);
  if(pil)pil.style.transition='none';
  var fini=function(){cancelAnimationFrame(CMX.pilRaf);clearTimeout(CMX.pilT);cmPil(t,'tabs');if(pil)pil.style.transition=''};
  (function f(){cmPil(t,'tabs');if(performance.now()-t0<900)CMX.pilRaf=requestAnimationFrame(f);else fini()})();
  // un appareil lent finit son mouvement plus tard que prévu : la fin de la transition replace le pouce une dernière fois
  if(o&&!o._pilFin){o._pilFin=1;o.addEventListener('transitionend',function(e){if(e.target===o&&/max-width|padding/.test(e.propertyName)&&typeof cmPil==='function')cmPil(document.getElementById('cm-tabs'),'tabs')})}
  CMX.pilT=setTimeout(fini,1200);
}

/* ═══ LES RUBRIQUES ═══
   Chaque rubrique garde sa place dans la page (comme les onglets d'une app) ; toucher la rubrique déjà choisie remonte
   en haut. Le pupitre ne reste qu'au Fil : les autres rubriques ont leur propre titre. */
(function(){
  var base=socOnglet;
  socOnglet=function(t){
    if(!CMX.on)return base(t);
    var av=soc.onglet;
    if(av===t&&!(t==='profil'&&sf.profil!==sfMoi())){cmxEnHaut();return}
    CMX.scroll[av]=window.scrollY||0;
    soc.onglet=t;renderCommu();
    var y=CMX.scroll[t]||0;
    window.scrollTo(0,y);
    requestAnimationFrame(function(){if(CMX.on&&soc.onglet===t&&Math.abs((window.scrollY||0)-y)>2)window.scrollTo(0,y)});
  };
})();
/* La vue change : le plein écran suit. Le menu de l'app ouvre la Communauté comme une app. */
(function(){
  var base=window.switchView;
  window.switchView=function(v){
    var av=currentView;
    if(v==='commu'&&av!=='commu')CMX.avant=av||'home';
    var r=base.apply(this,arguments);
    cmxSuivre();
    return r;
  };
  document.addEventListener('click',function(e){
    var it=e.target&&e.target.closest&&e.target.closest('.sidebar .nav-item[data-view="commu"]');
    if(!it||currentView==='commu'||!cmxVTPossible()||!document.documentElement.classList.contains('v2'))return;
    var h=document.documentElement.classList;if(h.contains('tu-actif')||h.contains('ob-actif'))return;
    e.preventDefault();e.stopPropagation();
    cmxVT('ouvre',function(){switchView('commu')},it);
  },true);
  // Une classe de <html> change (visite guidée, onboarding, thème) : le plein écran suit.
  try{new MutationObserver(function(){if(CMX.on!==cmxPossible())cmxSuivre()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})}catch(_){}
})();
/* Après chaque rendu : la place des éléments, les pastilles ; la première fois que le fil arrive, ses stories entrent. */
(function(){
  var base=renderCommu;
  renderCommu=function(){
    var r=base.apply(this,arguments);
    if(CMX.on){cmxPlacer();cmxBadges();if(CMX.ouvert==='rech')cmxRechPlus()}
    return r;
  };
  var bP=cmPouls;
  cmPouls=function(){var D=bP.apply(this,arguments);CMX.D=D;if(CMX.on)cmxSousMaj(D);return D};
  var bR=sfRendre;
  sfRendre=function(host){
    var r=bR.apply(this,arguments);
    if(CMX.on&&!CMX.vuDonnees&&soc.posts!==null&&!cmCalme()&&Date.now()-CMX.tEntree<6000){
      CMX.vuDonnees=true;
      var st=host&&host.querySelector('.cm-st');if(st){st.classList.add('cmx-pop');setTimeout(function(){st.classList.remove('cmx-pop')},1400)}
    }
    return r;
  };
  // Le rail du fil reste collé sous la barre de la Communauté (plus de bande défilante au-dessus).
  var bC=cmRailCaler;
  cmRailCaler=function(){
    if(!CMX.on)return bC.apply(this,arguments);
    var bar=document.getElementById('cmx-barre');
    return bC.call(this,(bar?Math.round(bar.getBoundingClientRect().height):64)+16);
  };
  // La pastille de la cloche : celle de l'Activité la suit.
  if(typeof notifBadge==='function'){var bN=notifBadge;notifBadge=function(){var x=bN.apply(this,arguments);if(CMX.on)cmxBadges();return x}}
  // Les bulles des notifications arrivent sous la barre de la Communauté.
  if(typeof ntfBanc==='function'){var bB=ntfBanc;ntfBanc=function(){var b=bB.apply(this,arguments);
    if(CMX.on&&b){var bar=document.getElementById('cmx-barre');if(bar)b.style.setProperty('--ntf-haut',Math.round(bar.getBoundingClientRect().bottom)+10+'px')}return b}}
})();

/* ═══ L'ACTIVITÉ ═══
   Le cœur de la barre (comme sur Instagram) : les demandes d'abonnement à traiter, puis tes nouveautés — les likes, les
   commentaires, les nouveaux abonnés (« Suivre en retour ») — rangées Nouveau, Aujourd'hui, Cette semaine, Plus tôt, la
   vignette de la publication à droite ; un clic l'ouvre en grand (ou ouvre le profil). Les mêmes données que la cloche
   de l'app (users/{uid}.notifs, barre.js) : ouvrir l'activité, c'est avoir vu ce qu'elle montre (notifs.vuAct : sa pastille
   s'éteint, et la cloche ne compte plus ces notifications). Les annonces économiques, les débriefs et les comptes restent à la
   cloche de l'app, avec leur pastille : ici, la vie sociale. */
// sp, cmp : les traders que je suis — une publication neuve, une séance arrivée dans « Comparer les séances » (7 novembre 2026).
var CMX_ACT_T={abonne:1,respect:1,com:1,signal:1,sp:1,cmp:1};
// Les données de la cloche (la vue lecture seule d'un membre garde celles de l'admin : ntfD, barre.js).
function cmxActD(){return typeof ntfD==='function'?ntfD():(typeof getUserData==='function'&&getUserData())}
// Ce que l'Activité montre et qui n'est pas vu : la vie sociale seule (bug du 31 octobre 2026 : sa pastille comptait les
// annonces, les comptes, les débriefs… qu'elle ne montre pas), et les demandes à traiter.
function cmxActVu(N){return Math.max(Number(N.vu)||0,Number(N.vuAct)||0)}
function cmxActMontre(x){return !!(x&&CMX_ACT_T[x.t]&&(x.t!=='signal'||(typeof adminAutorise==='function'&&adminAutorise())))}
function cmxActNonLues(){
  var d=cmxActD();if(!d||typeof notifEtat!=='function')return 0;
  var N=notifEtat(d),vu=cmxActVu(N);
  return N.liste.filter(function(x){return cmxActMontre(x)&&x.ts>vu}).length+((typeof notif!=='undefined'&&notif.dem)||[]).length;
}
function cmxActOuvrir(){
  var d=cmxActD();if(!d||typeof notifEtat!=='function')return;
  var N=notifEtat(d);
  CMX.actVu=cmxActVu(N);CMX.actTs=0;
  // Ouvrir l'Activité, c'est avoir vu ce qu'elle montre (notifs.vuAct) — pas le reste de la cloche, qui garde sa pastille.
  N.vuAct=Math.max(Number(N.vuAct)||0,Date.now());
  if(typeof notifSauver==='function')notifSauver(d);
  if(typeof notifBadge==='function')notifBadge();
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(function(b){if(typeof ntfBulleFermer==='function')ntfBulleFermer(b)});
  if(typeof notifRafraichir==='function')notifRafraichir();
}
// Ce qui est arrivé pendant que l'Activité était ouverte, et qu'elle a montré, est vu à sa fermeture (cmxPanneau).
function cmxActFermer(){
  var t=CMX.actTs||0;CMX.actTs=0;if(!t)return;
  var d=cmxActD();if(!d||typeof notifEtat!=='function')return;
  var N=notifEtat(d);if(t>(Number(N.vuAct)||0)){N.vuAct=t;if(typeof notifSauver==='function')notifSauver(d);if(typeof notifBadge==='function')notifBadge()}
}
function cmxActivite(){
  var z=document.getElementById('cmx-pan-act');if(!z)return;
  var d=cmxActD();
  if(!d||typeof notifEtat!=='function'){z.innerHTML='';return}
  var N=notifEtat(d), vu=CMX.actVu!=null?CMX.actVu:cmxActVu(N), now=Date.now();
  var dem=(typeof notif!=='undefined'&&notif.dem)||[];
  var L=N.liste.filter(cmxActMontre);
  // (jamais au-delà de maintenant : une mention porte l'heure de l'horloge de son auteur)
  if(CMX.ouvert==='act'){var mt=Date.now();L.forEach(function(x){var t=Math.min(Number(x.ts)||0,mt);if(t>(CMX.actTs||0))CMX.actTs=t})}
  var minuit=new Date(todayISO()+'T00:00:00').getTime(), sem=minuit-6*864e5;
  var grp={neuf:[],auj:[],sem:[],tot:[]};
  L.forEach(function(x){var t=x.ts||0;(t>vu?grp.neuf:t>=minuit?grp.auj:t>=sem?grp.sem:grp.tot).push(x)});
  var h='<div class="cmx-pan-t"><b>Activité</b><button type="button" class="cmx-pan-x" aria-label="Fermer" onclick="cmxPanneau(\'\')">'+cmI('croix')+'</button></div>';
  if(dem.length)h+='<section class="cmx-ag"><h3 class="cmx-ag-t">Demandes d’abonnement <em>'+dem.length+'</em></h3>'+dem.map(function(u){return cmxActDemHTML(u)}).join('')+'</section>';
  [['neuf','Nouveau'],['auj','Aujourd’hui'],['sem','Cette semaine'],['tot','Plus tôt']].forEach(function(g){
    if(grp[g[0]].length)h+='<section class="cmx-ag"><h3 class="cmx-ag-t">'+g[1]+'</h3>'+grp[g[0]].map(function(x){return cmxActItemHTML(x,vu)}).join('')+'</section>';
  });
  if(!dem.length&&!L.length)h+='<div class="cmx-act-vide"><span class="cmx-act-vi">'+cmI('coeur')+'</span><b>Rien de neuf pour l’instant</b>'
    +'<span>Les likes, les commentaires, tes nouveaux abonnés et ce que publient les traders que tu suis arriveront ici.</span></div>';
  // Rien n'a changé : rien ne se redessine. Sinon, le focus du clavier (ou du lecteur d'écran) reste sur la même ligne
  // (bug du 31 octobre 2026 : chaque relevé le faisait tomber sur la page).
  if(z.__h===h&&z.childNodes.length)return;
  var a=document.activeElement, F=null;
  if(a&&a!==z&&z.contains(a)){var it=a.closest('.cmx-ai'),b0=it&&it.querySelector('.cmx-ai-b');
    F={k:b0?b0.getAttribute('onclick'):'',c:a.classList.contains('cmx-ai-ok')?'.cmx-ai-ok':a.classList.contains('cmx-ai-non')?'.cmx-ai-non':a.classList.contains('cmx-pan-x')?'.cmx-pan-x':'.cmx-ai-b',
      i:[].indexOf.call(z.querySelectorAll('.cmx-ai'),it)}}
  z.innerHTML=h;z.__h=h;
  cmxActImages(z);
  if(F){var el=null;
    if(F.c==='.cmx-pan-x')el=z.querySelector('.cmx-pan-x');
    else{var L2=[].slice.call(z.querySelectorAll('.cmx-ai')),m=L2.find(function(e){var x=e.querySelector('.cmx-ai-b');return x&&F.k&&x.getAttribute('onclick')===F.k});
      m=m||L2[Math.min(Math.max(F.i,0),L2.length-1)];el=m&&(m.querySelector(F.c)||m.querySelector('.cmx-ai-b'))}
    el=el||z.querySelector('.cmx-pan-x');if(el)try{el.focus({preventScroll:true})}catch(_){}}
}
function cmxActNom(uid){return (typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||(typeof notifNom==='function'?notifNom(uid):'Un trader')}
function cmxActPost(pid){
  return (soc.posts||[]).find(function(p){return p.id===pid})||((typeof notif!=='undefined'&&notif.posts)||[]).find(function(p){return p.id===pid})||(CM.orig&&CM.orig[pid])||null;
}
/* La vignette d'une publication : son image, sinon la courbe de sa séance, sinon le symbole de ce qu'elle est. */
function cmxActVignette(pid){
  var p=cmxActPost(pid);
  if(!p)return '<span class="cmx-av-vg vide" aria-hidden="true">'+cmI('bulle')+'</span>';
  if(p.img||cmNi(p)>0)return '<span class="cmx-av-vg" aria-hidden="true"><img alt="" data-cmx-pid="'+esc(p.id)+'"/></span>';
  var s=typeof sfPayload==='function'?sfPayload(p):null, E=typeof cmEnv==='function'?cmEnv(p):{};
  var pts=s&&s.pts&&s.pts.length>1?s.pts:null;
  if(pts){
    var mn=Math.min.apply(null,pts),mx=Math.max.apply(null,pts),rg=mx-mn||1,W=40,H=40;
    var d=pts.map(function(v,i){return (i?'L':'M')+(3+i/(pts.length-1)*(W-6)).toFixed(1)+' '+(H-6-(v-mn)/rg*(H-12)).toFixed(1)}).join(' ');
    return '<span class="cmx-av-vg courbe" aria-hidden="true"><svg viewBox="0 0 40 40"><path class="'+(pts[pts.length-1]>=0?'pos':'neg')+'" d="'+d+'"/></svg></span>';
  }
  return '<span class="cmx-av-vg vide" aria-hidden="true">'+cmI(E.pay||E.bil?'payout':E.chal?'check':E.ev?'globe':E.g?'bougies':'bulle')+'</span>';
}
function cmxActImages(z){
  z.querySelectorAll('img[data-cmx-pid]').forEach(async function(el){
    var pid=el.getAttribute('data-cmx-pid');
    try{
      if(typeof socImgCache!=='undefined'&&socImgCache[pid]===undefined){
        var F=window.fbFns,s=await F.getDoc(F.doc(window.fbDb,'postImg',pid)),x=s.exists()?String(s.data().data||''):'';
        socImgCache[pid]=x.indexOf('data:image/')===0?x:'';
      }
      if(typeof socImgCache!=='undefined'&&socImgCache[pid])el.src=socImgCache[pid];else el.parentNode.classList.add('vide');
    }catch(_){}
  });
}
function cmxActDemHTML(uid){
  var nom=cmxActNom(uid);
  return '<div class="cmx-ai dem"><button type="button" class="cmx-ai-b" onclick="cmxPanneau(\'\');sfProfil(\''+esc(uid)+'\')">'+cmAv(uid,nom,'m',false)
      +'<span class="cmx-ai-tx"><b>'+esc(nom)+'</b> demande à te suivre.</span></button>'
    +'<span class="cmx-ai-act"><button type="button" class="cmx-ai-ok" onclick="cmxActRepondre(\''+esc(uid)+'\',true)">Accepter</button>'
      +'<button type="button" class="cmx-ai-non" onclick="cmxActRepondre(\''+esc(uid)+'\',false)">Refuser</button></span></div>';
}
async function cmxActRepondre(uid,oui){
  if(typeof notifRepondre==='function')await notifRepondre(uid,oui);
  cmxActivite();
}
// L'extrait d'une publication : jamais son enveloppe JSON (une notification rangée avant le 31 octobre 2026 peut la porter :
// ntfEx de barre.js, comme la cloche).
function cmxActEx(ex){return typeof ntfEx==='function'?ntfEx(ex):String(ex||'')}
function cmxActItemHTML(x,vu){
  var quand='<time>'+(x.ts?cmQuandHTML(x.ts):'')+'</time>', neuf=x.ts>vu?' neuf':'', av='', tx='', droite='', go='';
  if(x.t==='abonne'){
    var nom=cmxActNom(x.uid), e=typeof sfEtatSuivi==='function'?sfEtatSuivi(x.uid):{on:false,l:'Suivre'};
    av=cmAv(x.uid,nom,'m',false);tx='<b>'+esc(nom)+'</b> s’est abonné à toi. '+quand;
    go="cmxPanneau('');sfProfil('"+esc(x.uid)+"')";
    droite='<button type="button" class="cmx-ai-suivre'+(e.on?' on':'')+'" onclick="event.stopPropagation();cmxActSuivre(\''+esc(x.uid)+'\')">'+(e.on?esc(e.l):'Suivre en retour')+'</button>';
  }else if(x.t==='respect'){
    var U=(x.uids||[]).slice(0,2), n0=cmxActNom(U[0]);
    av='<span class="cmx-ai-pile'+(U.length>1?' deux':'')+'">'+U.map(function(u){return cmAv(u,cmxActNom(u),'s',false)}).join('')+'</span>';
    tx='<b>'+esc(n0)+'</b>'+(x.n>1?' et '+cmPl(x.n-1,'autre'):'')+' '+(x.n>1?'ont':'a')+' liké ta publication « '+esc(cmxActEx(x.ex))+' ». '+quand;
    go="cmxActPublication('"+esc(x.pid)+"')";droite=cmxActVignette(x.pid);
  }else if(x.t==='com'&&Array.isArray(x.uids)&&x.uids.length&&!(Array.isArray(x.tr)&&x.tr.length)){
    // Qui a commenté (7 novembre 2026) ; les annotations d'une revue gardent leur texte (revues.js le remplace).
    var CU=x.uids.slice(0,2), c0=typeof ntfNomDe==='function'?ntfNomDe(CU[0],x.ps):cmxActNom(CU[0]);
    av='<span class="cmx-ai-pile'+(CU.length>1?' deux':'')+'">'+CU.map(function(u,i){return cmAv(u,i?cmxActNom(u):c0,'s',false)}).join('')+'</span>';
    tx='<b>'+esc(c0)+'</b>'+(x.uids.length>1?' et '+cmPl(x.uids.length-1,'autre'):'')+' '+(x.uids.length>1?'ont':'a')+' commenté ta publication « '+esc(cmxActEx(x.ex))+' »'
      +(x.cx&&x.uids.length===1&&(x.n||1)===1?' : « '+esc(x.cx)+' »':'')+'. '+quand;
    go="cmxActPublication('"+esc(x.pid)+"')";droite=cmxActVignette(x.pid);
  }else if(x.t==='com'){
    av='<span class="cmx-ai-ic" aria-hidden="true">'+cmI('bulle')+'</span>';
    tx=(x.n>1?'<b>'+x.n+' nouveaux commentaires</b>':'<b>Un nouveau commentaire</b>')+' sur ta publication « '+esc(cmxActEx(x.ex))+' ». '+quand;
    go="cmxActPublication('"+esc(x.pid)+"')";droite=cmxActVignette(x.pid);
  }else if(x.t==='sp'){
    var sn=typeof ntfNomDe==='function'?ntfNomDe(x.uid,x.ps):cmxActNom(x.uid);
    av=cmAv(x.uid,sn,'m',false);
    tx='<b>'+esc(sn)+'</b> '+(typeof ntfSpQuoi==='function'?ntfSpQuoi(x.k):'a publié')+(x.ex?' : « '+esc(x.ex)+' »':'')+'. '+quand;
    go="cmxActPublication('"+esc(x.pid)+"')";droite=cmxActVignette(x.pid);
  }else if(x.t==='cmp'){
    var cn=typeof ntfNomDe==='function'?ntfNomDe(x.uid,x.ps):cmxActNom(x.uid);
    av=cmAv(x.uid,cn,'m',false);
    tx='<b>'+esc(cn)+'</b> a publié sa séance '+(typeof ntfJourTxt==='function'?ntfJourTxt(x.iso):'')+' : elle t’attend dans « Comparer les séances ». '+quand;
    go="cmxPanneau('');notifAller('cmp','"+esc(x.uid)+"','"+esc(x.iso)+"')";
  }else if(x.t==='signal'){
    av='<span class="cmx-ai-ic" aria-hidden="true">'+cmI('drapeau')+'</span>';
    tx='<b>'+(x.n>1?x.n+' nouveaux signalements':'Un nouveau signalement')+'</b> à examiner. '+quand;
    go="cmxPanneau('');switchView('admin');if(typeof cpfAdmOnglet==='function')cpfAdmOnglet('com')";
  }
  return '<div class="cmx-ai'+neuf+'"><button type="button" class="cmx-ai-b" onclick="'+go+'">'+av+'<span class="cmx-ai-tx">'+tx+'</span></button>'+droite+'</div>';
}
function cmxActPublication(pid){
  cmxPanneau('');
  if(typeof cmPostOuvrir==='function'){
    // Une publication déjà dans le fil affiché : cmPostOuvrir y va et l'allume ; sinon elle s'ouvre en grand.
    cmPostOuvrir(pid);
  }
}
async function cmxActSuivre(uid){
  if(typeof sfSuivre==='function')await sfSuivre(uid);
  if(CMX.ouvert==='act')cmxActivite();
}
(function(){
  // La pastille de l'activité, et le panneau ouvert, suivent chaque relevé des notifications.
  if(typeof notifBadge==='function'){var b=notifBadge;notifBadge=function(){var x=b.apply(this,arguments);if(CMX.on&&CMX.ouvert==='act')cmxActivite();return x}}
})();
