/* ═══ MINOTOR — LES DEUX MODES : SCALPING ET SWING (outils/swing/mode.js) ═══
   Demande de l'utilisateur (16 octobre 2026) : « Minotor est adapté au scalping, c'est parfait ; il faut refaire un tableau
   de bord pour le swing, un bouton en haut du tableau de bord pour passer de l'un à l'autre. À l'onboarding : Swing seul →
   le tableau swing ; les deux → les deux modes ; Scalping seul → le tableau scalping. Chacun peut changer de mode depuis
   son tableau de bord. La partie actuelle, qui devient le scalping, ne change absolument pas. »
   - data.mode = 'scalping' | 'swing' (absent = scalping : rien ne change pour qui ne bascule pas) ; data.modes = les modes
     déclarés à l'onboarding (jdModesDeStyles) : ['scalping'], ['swing'] ou les deux. Tout le monde a la bascule.
   - html.jd-swing : posé en mode Swing ; ce qui change ailleurs (le menu, la Discipline…) s'y accroche. Le mode Scalping
     n'a aucune adaptation : sans cette classe, tout est exactement comme avant.
   - La bascule #jdm, dans la barre du haut, avant la recherche (choix de l'utilisateur : « sur la barre du haut, pour ne pas
     dérégler le design du dashboard » ; le tableau de bord n'a rien en plus) : le sélecteur segmenté d'Apple (radiogroup ;
     ← → Début Fin), le pouce qui glisse ; au téléphone (moins de 560 px), un bouton rond comme la recherche et la cloche,
     au symbole du mode en cours, qui passe à l'autre. Changer de mode joue « le temps change d'échelle » (#jdm-zoom) : la
     règle du temps glisse de la minute à la semaine (ou l'inverse) ; seulement transform et opacity, rien en mouvement
     réduit. Depuis une autre page, la bascule mène au tableau de bord du nouveau mode.
   - En mode Swing, renderHome dessine le cockpit swing (#sw, outils/swing/swing.js) à la place du bandeau « Bonjour » et
     de #acc2, qui ne sont ni dessinés ni montrés ; revenir au Scalping redessine l'accueil d'avant, tel quel.
   - Le menu en mode Swing (jdModeMenu) : « Ma journée » devient « Ma semaine », « Équation du risque » devient « Plan de la
     semaine » (swAller('plan')), et « Mes positions » s'y ajoute. Revenir au Scalping rend le menu d'origine.
   - La palette ⌘K (jdModePalette), Mon profil → Préférences (jdModeProfilHTML) et l'onboarding (obEcrire) passent par ici.
   L'ancien thème n'a qu'un mode : la bascule et le cockpit n'existent qu'avec le nouveau design (html.v2). */

var JDM={tr:null,menu:null};
var JDM_MODES=[
  {id:'scalping',l:'Scalping',sf:'bolt',tip:'Scalping : la séance, minute par minute',sous:'la minute'},
  {id:'swing',l:'Swing',sf:'moon',tip:'Swing : tes positions, jour après jour',sous:'la semaine'}
];
function jdmE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function jdModeV2(){return document.documentElement.classList.contains('v2')}
function jdMode(d){
  if(!jdModeV2())return 'scalping';
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  return d.mode==='swing'?'swing':'scalping';
}
/* Le style déclaré à l'onboarding → les modes : Swing seul = Swing ; Swing et un style de la journée (Scalping, Day
   trading) = les deux, le Scalping d'abord ; sinon (Scalping, Day trading, rien) = Scalping. */
function jdModesDeStyles(st){
  st=Array.isArray(st)?st:[];
  var sw=st.indexOf('Swing')>=0,jour=st.indexOf('Scalping')>=0||st.indexOf('Day trading')>=0;
  if(sw&&!jour)return {mode:'swing',modes:['swing']};
  if(sw&&jour)return {mode:'scalping',modes:['scalping','swing']};
  return {mode:'scalping',modes:['scalping']};
}
function jdmIco(n){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n):''}

/* ─── La bascule (dans la barre du haut) et l'hôte du cockpit (dans l'accueil), posés une fois ─── */
function jdModeMonter(){
  var st=document.querySelector('.hud-bar .hud-status');
  if(st&&!document.getElementById('jdm')){
    var b=document.createElement('div');b.id='jdm';b.className='jdm';b.setAttribute('data-casse','non');b.setAttribute('data-carre','');
    st.insertBefore(b,st.querySelector('.hud-act')||st.firstChild);
    b.addEventListener('click',function(e){var x=e.target.closest('[data-jdm]');if(x)jdModeChoisir(x.getAttribute('data-jdm'),{focus:true,aller:true})});
    b.addEventListener('keydown',jdModeTouche);
  }
  var c=document.querySelector('#view-home>.container');if(!c)return;
  if(!document.getElementById('sw')){
    var s=document.createElement('div');s.id='sw';s.className='sw';s.setAttribute('data-casse','non');
    var a=document.getElementById('acc2');
    if(a&&a.parentNode===c)c.insertBefore(s,a.nextSibling);else c.appendChild(s);
  }
  jdModeBascule();
}
function jdModeBascule(){
  var b=document.getElementById('jdm');if(!b)return;
  var m=jdMode(),A=JDM_MODES.filter(function(x){return x.id===m})[0],B=JDM_MODES.filter(function(x){return x.id!==m})[0];
  b.innerHTML='<div class="jdm-seg" role="radiogroup" aria-label="Mode du tableau de bord" style="--i:'+(m==='swing'?1:0)+'">'
    +'<i class="jdm-pouce" aria-hidden="true"></i>'
    +JDM_MODES.map(function(x){var on=x.id===m;
      return '<button type="button" role="radio" class="jdm-b'+(on?' on':'')+'" data-jdm="'+x.id+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-tip="'+jdmE(x.tip)+'">'
        +'<span class="jdm-i" aria-hidden="true">'+jdmIco(x.sf)+'</span><span class="jdm-l">'+x.l+'</span></button>'}).join('')
    +'</div>'
    // Au téléphone : un bouton rond, au symbole du mode en cours ; il passe à l'autre.
    +'<button type="button" class="jdm-rond" data-jdm="'+B.id+'" aria-label="'+jdmE('Mode '+A.l+'. Passer en mode '+B.l)+'" data-tip="'+jdmE('Mode '+A.l+' · passer en '+B.l)+'">'
      +'<span class="jdm-i" aria-hidden="true">'+jdmIco(A.sf)+'</span></button>';
}
function jdModeTouche(e){
  var b=e.target.closest('.jdm-b');if(!b)return;
  var L=JDM_MODES.map(function(x){return x.id}),i=L.indexOf(b.getAttribute('data-jdm')),j=i;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=Math.min(L.length-1,i+1);
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=Math.max(0,i-1);
  else if(e.key==='Home')j=0;else if(e.key==='End')j=L.length-1;
  else return;
  e.preventDefault();
  if(j!==i)jdModeChoisir(L[j],{focus:true,aller:true});
}

/* ─── Le mode appliqué : la classe, la bascule, le menu ─── */
function jdModeAppliquer(d){
  jdModeV2Envelopper();
  var sw=jdMode(d)==='swing';
  document.documentElement.classList.toggle('jd-swing',sw);
  var b=document.getElementById('jdm');
  if(b){var seg=b.querySelector('.jdm-seg');if(seg&&seg.style.getPropertyValue('--i')!==(sw?'1':'0'))jdModeBascule()}
  jdModeMenu(sw);
}
/* Le menu en mode Swing : « Ma semaine », « Plan de la semaine », « Mes positions ». Les originaux sont gardés et
   rendus tels quels en mode Scalping (et quand le nouveau design repose ses icônes, jdV2Maj). */
function jdModeMenu(sw){
  var sb=document.querySelector('.sidebar');if(!sb)return;
  var eq=sb.querySelector('.nav-item[data-view="equation"]');
  var grp=null;sb.querySelectorAll('.nav-group').forEach(function(g){if(/Ma journ/.test(g.dataset.v1||g.textContent)||g.dataset.jdmGrp)grp=g});
  if(sw&&jdModeV2()){
    if(grp){if(!grp.dataset.jdmGrp)grp.dataset.jdmGrp=grp.textContent;grp.textContent='Ma semaine'}
    if(eq){
      if(!eq.dataset.jdmOrig)eq.dataset.jdmOrig=eq.innerHTML,eq.dataset.jdmClic=eq.getAttribute('onclick')||'';
      var ic=jdmIco('calendar');
      eq.innerHTML='<span class="nav-item-icon">'+(ic||'✦')+'</span> Plan de la semaine';
      eq.setAttribute('onclick',"closeSidebar();if(typeof swAller==='function')swAller('plan')");
      eq.classList.add('jdm-nav');
    }
    if(eq&&!sb.querySelector('.nav-item[data-view="positions"]')){
      var p=document.createElement('div');p.className='nav-item jdm-nav';p.setAttribute('data-view','positions');p.setAttribute('data-jdm-ajout','1');
      p.setAttribute('onclick',"closeSidebar();if(typeof swAller==='function')swAller('pos')");
      p.innerHTML='<span class="nav-item-icon">'+(jdmIco('layers')||'◆')+'</span> Mes positions';
      eq.parentNode.insertBefore(p,eq.nextSibling);
    }
  }else{
    if(grp&&grp.dataset.jdmGrp){grp.textContent=grp.dataset.jdmGrp;delete grp.dataset.jdmGrp}
    if(eq&&eq.dataset.jdmOrig){eq.innerHTML=eq.dataset.jdmOrig;eq.setAttribute('onclick',eq.dataset.jdmClic);delete eq.dataset.jdmOrig;delete eq.dataset.jdmClic;eq.classList.remove('jdm-nav')}
    sb.querySelectorAll('[data-jdm-ajout]').forEach(function(x){x.remove()});
  }
}

/* ─── Changer de mode ─── */
function jdModeCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function jdModeChoisir(m,o){
  o=o||{};
  if(m!=='swing'&&m!=='scalping')return;
  var d=typeof getUserData==='function'?getUserData():null;if(!d)return;
  var de=jdMode(d);
  if(de===m){if(o.focus)jdModeFocus();return}
  d.mode=m;
  if(!Array.isArray(d.modes)||d.modes.indexOf(m)<0)d.modes=(Array.isArray(d.modes)?d.modes:['scalping']).concat([m]).filter(function(x,i,a){return a.indexOf(x)===i});
  try{if(typeof saveUserData==='function')saveUserData(d)}catch(e){console.error('mode:',e)}
  var accueil=typeof currentView==='undefined'||currentView==='home';
  // Les pages qui ont leur version swing (Mes comptes, la fiche d'un compte : outils/swing/sw-comptes.js, sw-fiche.js ; le
  // comparateur) passent au nouveau mode sur place ; depuis une autre page, la bascule de la barre du haut (o.aller) mène au tableau de
  // bord du nouveau mode.
  var ici=!accueil&&jdModePageSur(currentView);
  var poser=function(){
    jdModeAppliquer(d);
    if(accueil){window.a2oEntree=1;window.swEntree=1;try{renderHome()}catch(e){console.error('mode:',e)}}
    else if(ici){try{jdModePageRendre(currentView)}catch(e){console.error('mode:',e)}}
    else if(o.aller&&typeof switchView==='function'){try{switchView('home');window.scrollTo(0,0)}catch(e){console.error('mode:',e)}}
    if(o.focus)jdModeFocus();
  };
  if(!accueil&&!ici&&!o.aller||!o.focus&&o.sans||jdModeCalme()||!jdModeV2()){poser();return}
  jdModeZoom(de,m,poser);
}
// Les pages qui ont leur version swing, redessinées sur place quand le mode change : Mes comptes et la fiche d'un compte
// (sw-comptes.js, sw-fiche.js), puis chaque section adaptée (18 octobre 2026 : la Discipline, les Statistiques, le
// Calendrier, les Objectifs, la comptabilité, le coffre, l'Empire, la Communauté, le comparateur, Cycles).
var JDM_PAGES=['risk','stats','calendar','goals','compta-global','compta-mensuel','payout','empire','commu','comparateur','sim'];
function jdModePageSur(v){return v==='dashboard'||v==='account'&&typeof currentAccount!=='undefined'&&!!currentAccount||JDM_PAGES.indexOf(v)>=0}
function jdModePageRendre(v){
  if(v==='dashboard'){window.cptEntree=true;if(typeof renderAccounts==='function')renderAccounts();window.scrollTo(0,0)}
  else if(v==='comparateur'){if(typeof cpf!=='undefined')cpf.fiche='';if(typeof renderComparateur==='function')renderComparateur();window.scrollTo(0,0)}
  else if(v==='account'&&typeof openAccountPage==='function'){var d=getUserData();if(d&&d.accounts&&d.accounts[currentAccount]){openAccountPage(currentAccount);window.scrollTo(0,0)}else if(typeof switchView==='function')switchView('home')}
  else if(jdModeRenduSection(v)){}
  else if(JDM_PAGES.indexOf(v)>=0&&typeof switchView==='function')switchView(v);
}
// Une section qui sait se redessiner elle-même (la comptabilité garde son journal : sw-argent.js) passe d'abord.
var JDM_RENDUS=['swa'];
function jdModeRenduSection(v){
  for(var i=0;i<JDM_RENDUS.length;i++){
    var p=JDM_RENDUS[i], sur=window[p+'PageSur'], rendre=window[p+'PageRendre'];
    try{if(typeof sur==='function'&&typeof rendre==='function'&&sur(v)){rendre(v);return true}}catch(e){console.error('mode:',e)}
  }
  return false;
}
// Le focus revient à la bascule : le mode coché, ou le bouton rond au téléphone.
function jdModeFocus(){
  var L=[document.querySelector('#jdm .jdm-b.on'),document.querySelector('#jdm .jdm-rond')];
  for(var i=0;i<L.length;i++){var b=L[i];if(b&&b.offsetParent!==null){b.focus({preventScroll:true});return}}
}

/* « Le temps change d'échelle » : une règle du temps (de la seconde au mois) glisse sous une fenêtre de verre — la
   minute pour le Scalping, la semaine pour le Swing. 1,1 s ; la vue nouvelle est posée sous le voile à mi-chemin. */
var JDM_TEMPS=['1 s','10 s','1 min','5 min','15 min','1 h','4 h','1 j','3 j','1 sem','1 mois'];
function jdModeZoom(de,vers,poser){
  var z=document.getElementById('jdm-zoom');
  if(!z){
    z=document.createElement('div');z.id='jdm-zoom';z.className='jdm-z';z.setAttribute('aria-hidden','true');z.setAttribute('data-casse','non');
    z.innerHTML='<div class="jdm-z-c"><div class="jdm-z-m"><b class="de"></b><b class="vers"></b></div><div class="jdm-z-s"><span class="de"></span><span class="vers"></span></div>'
      +'<div class="jdm-z-r"><div class="jdm-z-p">'+JDM_TEMPS.map(function(t,i){return '<span class="jdm-z-t" style="--k:'+i+'"><i></i><em>'+t+'</em></span>'}).join('')
      +JDM_TEMPS.slice(0,-1).map(function(t,i){return '<i class="jdm-z-mi" style="--k:'+(i+.5)+'"></i>'}).join('')+'</div><i class="jdm-z-f"></i></div></div>';
    document.body.appendChild(z);
  }
  var A=JDM_MODES.filter(function(x){return x.id===de})[0],B=JDM_MODES.filter(function(x){return x.id===vers})[0];
  z.querySelector('.jdm-z-m .de').textContent=A.l;z.querySelector('.jdm-z-m .vers').textContent=B.l;
  z.querySelector('.jdm-z-s .de').textContent=A.sous;z.querySelector('.jdm-z-s .vers').textContent=B.sous;
  // Le centre de la fenêtre : « 5 min » pour le Scalping, « 3 j » pour le Swing.
  var c=function(m){return m==='swing'?8:3};
  z.style.setProperty('--de',c(de));z.style.setProperty('--vers',c(vers));
  // La règle part sous la barre du haut et sa bande défilante.
  var hud=document.querySelector('.hud');var hb=0;try{var r=hud&&hud.getBoundingClientRect();hb=r?Math.max(0,r.bottom):0;var tk=document.querySelector('.v2-tick');if(tk){var rt=tk.getBoundingClientRect();if(rt.height)hb=Math.max(hb,rt.bottom)}}catch(_){}
  z.style.setProperty('--haut',hb+'px');
  clearTimeout(JDM.tr&&JDM.tr.a);clearTimeout(JDM.tr&&JDM.tr.b);clearTimeout(JDM.tr&&JDM.tr.c);
  z.classList.remove('on','va','sort');void z.offsetWidth;
  z.classList.add('on');
  JDM.tr={a:setTimeout(function(){z.classList.add('va')},40),
    b:setTimeout(function(){poser()},520),
    c:setTimeout(function(){z.classList.add('sort');setTimeout(function(){z.classList.remove('on','va','sort')},420)},980)};
}

/* ─── renderHome et switchView : le mode s'applique avant le rendu ─── */
(function(){
  if(typeof renderHome==='function'){
    var rh=renderHome;
    renderHome=function(){
      try{jdModeMonter();jdModeAppliquer()}catch(e){console.error('mode:',e)}
      if(jdMode()==='swing'&&typeof swRendre==='function'){
        try{swRendre()}catch(e){console.error('swing:',e)}
        return;
      }
      return rh.apply(this,arguments);
    };
  }
  if(typeof switchView==='function'){
    var sv=switchView;
    switchView=function(v){
      try{jdModeMonter();jdModeAppliquer();if(v==='home')window.swEntree=1}catch(_){}
      var r=sv.apply(this,arguments);
      try{if(typeof swQuitter==='function'&&v!=='home')swQuitter()}catch(_){}
      return r;
    };
  }
})();
// Le nouveau design repose ses icônes et ses titres de menu (jdV2Maj, défini plus bas dans la page) : le mode Swing
// repasse derrière. Enveloppé au premier rendu, une fois.
function jdModeV2Envelopper(){
  if(typeof jdV2Maj!=='function'||jdV2Maj._jdm)return;
  var vm=jdV2Maj;
  window.jdV2Maj=function(){var r=vm.apply(this,arguments);try{var sw=document.documentElement.classList.contains('jd-swing');jdModeMenu(false);if(sw)jdModeMenu(true)}catch(_){}return r};
  window.jdV2Maj._jdm=1;
}

/* ─── La palette ⌘K ─── */
function jdModePalette(add){
  if(!jdModeV2()||typeof getUserData!=='function'||!getUserData())return;
  var sw=jdMode()==='swing';
  add('Mode',sw?'eclair':'lune',sw?'Passer en mode Scalping':'Passer en mode Swing',sw?'La séance, minute par minute':'Tes positions, jour après jour',function(){
    if(typeof currentView!=='undefined'&&currentView!=='home')switchView('home');
    setTimeout(function(){jdModeChoisir(sw?'scalping':'swing')},60);
  });
  if(sw){
    add('Mode','calendrier','Plan de la semaine','Ton feu de la semaine et ce qui l’allume',function(){if(typeof swAller==='function')swAller('plan')});
    add('Mode','plus','Ouvrir une position','Le carnet de tes positions swing',function(){if(typeof swAller==='function')swAller('pos');setTimeout(function(){if(typeof swPosOuvrir==='function')swPosOuvrir()},260)});
    add('Mode','stats','Le stress test','Et si le marché bougeait d’un coup ?',function(){if(typeof swAller==='function')swAller('stress')});
  }
}

/* ─── Mon profil → Préférences ─── */
function jdModeProfilHTML(){
  if(!jdModeV2())return '';
  var m=jdMode();
  return '<div class="pf-pref"><div><b>Mode du tableau de bord</b><span>Scalping : la séance, minute par minute. Swing : tes positions, jour après jour. La bascule est aussi en haut du tableau de bord.</span></div>'
    +'<div class="pf-seg" role="radiogroup" aria-label="Mode du tableau de bord" id="pf-mode">'+JDM_MODES.map(function(x){var on=x.id===m;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="jdModeProfil(\''+x.id+'\')">'+x.l+'</button>'}).join('')+'</div></div>';
}
function jdModeProfil(m){
  jdModeChoisir(m,{sans:1});
  document.querySelectorAll('#pf-mode button').forEach(function(b){var on=b.getAttribute('onclick').indexOf("'"+m+"'")>=0;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});
}
