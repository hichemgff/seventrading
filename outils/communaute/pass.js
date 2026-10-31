/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LA PAGE (outils/communaute/pass.js, avec pass.css ; préfixe ps, état PSU)
   La sixième rubrique de la Communauté, « Le Pass » (et sa capsule dans la barre de la Communauté en plein écran) :
   · en tête, ta carte de trader (la bannière, le cadre, le sceau du niveau, le titre, la citation ; à télécharger, à
     partager) et la saison : le niveau dans son emblème, l'alpha vers le niveau suivant, la ligue, l'alpha du jour et
     de la semaine, les fils d'Ariane, les deltas, et « Tout réclamer » (la seule action principale) ;
   · sept onglets : Saison (la piste à deux voies, de 1 à 100, et les grandes récompenses), Défis (du jour, de la semaine,
     du mois, les premiers pas), Coffres (les ouvrir, les acheter), Néo-Agora (la vitrine du jour), Trésor (porter, vendre),
     Succès (les échelles) et Grand Livre (l'alpha jour par jour, tes mouvements).
   Rien de natif, aucun title ; les chiffres comptent à l'arrivée, rien ne bouge en mouvement réduit ; pas de confettis.
   ══════════════════════════════════════════════════════════════════════ */
var PSU={onglet:'saison',col:'cadre',ag:'tout',tic:0,ouv:null,pisteX:null,arr:true,ppOuv:false};
var PS_ONGLETS=[['saison','Saison','piste'],['defis','Défis','defis'],['coffres','Coffres','coffre'],['agora','Néo-Agora','agora'],['collection','Trésor','collection'],['succes','Succès','trophee'],['activite','Grand Livre','activite']];
var PS_SF={soleil:'sun_max',discipline:'checkmark_shield',etoile:'star_fill',equation:'function',journal:'square_pencil',verifie:'checkmark_seal',
  payout:'money_dollar_circle',chal:'flag',plume:'square_pencil',bulle:'chat_bubble',coeur:'heart_fill',sondage:'chart_bar',suivre:'person_badge_plus',
  abonne:'person_2',trophee:'rosette',coffre:'archivebox',collection:'square_stack_3d_up',profil:'person_crop_circle',photo:'camera',cadre:'person_crop_circle',
  agora:'building_columns',piste:'sparkles',defis:'scope',activite:'list_bullet',verrou:'lock',coche:'checkmark',droite:'chevron_right',gauche:'chevron_left',
  partager:'square_arrow_up',telecharger:'arrow_down_to_line',temps:'timer',flamme:'flame',podium:'chart_bar',eclat:'sparkles',fil:'link',croix:'xmark'};
function psI(n,cls){
  if(n==='arobase')return '<svg class="ps-ic ps-ic-tr'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm0 0v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/></svg>';
  if(n==='drachme')return '<svg class="ps-ic ps-dr-ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="#E7C25A"/><circle cx="12" cy="12" r="7" fill="none" stroke="#8A6512" stroke-width="1.2"/><path d="M12 7.6l4 7.6H8z" fill="none" stroke="#5E4300" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var s=PS_SF[n];
  if(s&&typeof jdSF==='function')return jdSF(s,'ps-ic'+(cls?' '+cls:''));
  return typeof cmI==='function'?cmI(n):'';
}
function psCalmeU(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function psPl(n,s,p){return psNb(n)+' '+(Math.abs(n)>1?(p||s+'s'):s)}
function psDr(n,cls){return '<span class="ps-dr'+(cls?' '+cls:'')+'">'+psI('drachme')+'<b>'+psNb(n)+'</b></span>'}
function psGl(n){return '<span class="ps-gl"><b>+'+psNb(n)+'</b> alpha</span>'}
function psRecHTML(R){
  if(!R)return '';
  var out=[];
  if(R.g)out.push(psGl(R.g));
  if(R.dr)out.push(psDr(R.dr,'p'));
  if(R.co)out.push('<span class="ps-rch">'+psI('coffre')+esc(PS_COFFRES[R.co].nom)+'</span>');
  if(R.o)out.push('<span class="ps-rch"><i class="ps-rd" style="--c:'+psRareC(R.o)+'"></i>'+esc(psObjet(R.o).nom)+'</span>');
  return out.join('');
}
// Une durée jusqu'à minuit (heure de l'appareil, ramenée à Paris par todayISO).
function psRebours(iso){
  var t=new Date(iso+'T00:00:00').getTime()-Date.now();
  try{var off=psOffParis();t=new Date(iso+'T00:00:00').getTime()-off-Date.now()}catch(e){}
  t=Math.max(0,Math.round(t/1000));var j=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),s=t%60;
  return j>0?j+' j '+h+' h':psPad(h)+':'+psPad(m)+':'+psPad(s);
}
// Le décalage entre l'heure de Paris et celle de l'appareil (ms à retrancher à une heure « de Paris » lue en local).
function psOffParis(){
  if(PSU.off!=null&&Date.now()-PSU.offT<36e5)return PSU.off;
  var d=new Date(), p=new Date(d.toLocaleString('en-US',{timeZone:'Europe/Paris'}));PSU.off=p.getTime()-d.getTime();PSU.offT=Date.now();return PSU.off;
}

/* ═══ LA PAGE ═══ */
function psRendre(h){
  if(!h)return;
  if(typeof sfIndexer==='function')try{sfIndexer()}catch(e){}
  psSymboles();
  var C=psCalc();
  if(!C){h.innerHTML='<div class="ps ps-vide" data-casse="non"><p>Connecte-toi pour ouvrir ton Pass.</p></div>';return}
  var neuf=!document.getElementById('ps');
  h.innerHTML='<div class="ps'+(neuf&&PSU.arr&&!psCalmeU()?' ps-arrive':'')+'" id="ps" data-casse="non" data-lx="non" data-o="'+PSU.onglet+'">'
    +'<section class="ps-salle" id="ps-salle" aria-label="Ton Pass">'+psHeroHTML(C)+'</section>'
    // La barre collante : ta plaque (quand le pupitre est parti) au-dessus des onglets.
    +'<div class="ps-barre" id="ps-barre">'
      +'<div class="ps-plq" id="ps-plq" role="region" aria-label="Ta plaque de trader" hidden inert>'+psPlaqueHTML(C)+'</div>'
      +'<nav class="ps-tabs" id="ps-tabs" role="tablist" aria-label="Le Pass" onkeydown="psTabsTouche(event)">'+psTabsHTML()+'</nav>'
    +'</div>'
    +'<div class="ps-corps" id="ps-corps" role="tabpanel" aria-labelledby="ps-t-'+PSU.onglet+'">'+psCorpsHTML(C)+'</div>'
  +'</div>';
  psApres(neuf);
  PSU.arr=false;
}
function psApres(neuf){
  psCmxH();
  psPlqSuivre();
  psPisteCaler(neuf);
  psCofApres();
  psCompteurs(neuf);
  psTicDemarrer();
  psChipMaj();
}

/* ═══ LA BARRE COLLANTE : sous la barre de la Communauté, jamais dessous ═══
   Bug du 31 octobre 2026 : en plein écran, les onglets collants du Pass passaient sous la barre de la Communauté (--cmx-h n'était
   défini nulle part). La hauteur de ce qui est collé en haut de l'écran (la barre de la Communauté en plein écran ; sinon la barre
   de l'app et sa bande défilante) est posée sur #ps : --cmx-h ; --ps-pile dit où finit la barre du Pass (plaque et onglets). */
function psBarreHaut(){
  var m=0;
  [document.getElementById('cmx-barre'),document.querySelector('body>.hud-bar'),document.querySelector('.v2-tick')].forEach(function(b){
    if(!b)return;var cs=getComputedStyle(b);
    if(cs.display==='none'||cs.visibility==='hidden'||(cs.position!=='sticky'&&cs.position!=='fixed'))return;
    var t=parseFloat(cs.top);if(!isFinite(t))return;
    var r=b.getBoundingClientRect();if(!r.height)return;
    m=Math.max(m,t+r.height);
  });
  return Math.max(0,Math.round(m));
}
// Rend true quand la hauteur a changé (la plaque recale alors son observateur).
function psCmxH(){
  var ps=document.getElementById('ps');if(!ps)return false;
  var v=psBarreHaut(), tabs=document.getElementById('ps-tabs');
  ps.style.setProperty('--cmx-h',v+'px');
  var place=parseFloat(getComputedStyle(ps).getPropertyValue('--ps-plq-place'))||0;
  ps.style.setProperty('--ps-pile',Math.round(v+8+place+(tabs?tabs.offsetHeight:42))+'px');
  var cle=v+'|'+place, ch=PSU.cmxCle!==cle;PSU.cmxCle=cle;PSU.cmxH=v;
  if(!PSU.cmxEcoute){PSU.cmxEcoute=1;
    var f=function(){clearTimeout(PSU.tCmx);PSU.tCmx=setTimeout(function(){if(document.getElementById('ps')&&psCmxH())psPlqSuivre()},90)};
    window.addEventListener('resize',f,{passive:true});window.addEventListener('orientationchange',f)}
  return ch;
}

/* ═══ TA PLAQUE DE TRADER (comme celle du Prop Pass de Lucid, au langage de Minotor) ═══
   Quand le pupitre est passé sous la barre, ta plaque se colle au-dessus des onglets : ta photo dans son cadre, ton pseudo, ton
   niveau et ta ligue, l'alpha vers le niveau suivant, tes deltas, la fin de la saison (une date, jamais un décompte) et, s'il
   reste des récompenses, « Tout réclamer » — la seule capsule d'or à l'écran (celle du pupitre est alors partie). Elle se pose
   dans la place gardée au-dessus des onglets collés : rien d'autre ne bouge. */
function psPlaqueHTML(C){
  var N=C.N, L=C.L, R=psAReclamer(), moi=typeof sfMoi==='function'?sfMoi():'', P=C.P;
  var nom=(typeof socProfil==='function'&&socProfil().pseudo)||(typeof sf!=='undefined'&&sf.noms&&sf.noms[moi])||'Toi';
  var av=typeof cmAv==='function'?cmAv(moi,nom,'s',false):'';
  var xp=N.max?'Niveau maximal · '+psNb(N.g)+' alpha':psNb(N.g)+' alpha · niveau '+(N.n+1)+' dans '+psNb(N.reste);
  return '<span class="ps-plq-av" aria-hidden="true">'+av+'</span>'
    +'<b class="ps-plq-ps">'+esc(nom)+'</b>'
    +'<span class="ps-plq-lv"><i style="--c:'+L.c+'" aria-hidden="true"></i><span aria-hidden="true">Niv. '+N.n+'</span><em aria-hidden="true"> · '+L.nom+'</em><span class="cm-sr">Niveau '+N.n+', ligue '+L.nom+'</span></span>'
    +'<span class="ps-plq-xp" role="img" aria-label="'+esc(xp)+'" style="--c:'+L.c+'"><i style="--p:'+N.p.toFixed(4)+'"></i></span>'
    +'<b class="ps-plq-g" aria-hidden="true">'+psNb(N.g)+' α</b>'
    +'<span class="ps-plq-dr">'+psI('drachme')+'<b>'+psNb(P.dr)+'</b><span class="cm-sr"> deltas</span></span>'
    +'<span class="ps-plq-fin">Saison '+C.S.n+' · jusqu’au '+esc(psDateCourte(C.S.a))+'</span>'
    +(R.n?'<button type="button" class="ps-b ps-or ps-plq-tout" id="ps-plq-tout" onclick="psPlqTout()" aria-label="'+esc('Tout réclamer : '+psPl(R.n,'récompense'))+'" data-tip="'+esc(PS_RIEN_SE_PERD)+'">'
      +psI('eclat')+'<span>Tout réclamer</span><em> · '+psNb(R.n)+'</em></button>':'');
}
var PS_RIEN_SE_PERD='Rien ne se perd : ce que tu n’as pas réclamé t’est remis à la fin de la saison';
// « Tout réclamer » de la plaque : le même geste que celui du pupitre ; le focus reste dans la barre quand la capsule s'en va.
function psPlqTout(){
  psToutClic();
  var b=document.getElementById('ps-plq-tout');
  if(!b){var t=document.getElementById('ps-t-'+PSU.onglet);if(t)t.focus({preventScroll:true})}
}
// La plaque paraît quand les onglets se collent (le pupitre est passé sous la barre) et s'en va quand il revient.
function psPlqSuivre(){
  if(PSU.plqIO){try{PSU.plqIO.disconnect()}catch(e){}PSU.plqIO=null}
  var ps=document.getElementById('ps'), salle=document.getElementById('ps-salle');if(!ps||!salle)return;
  if(typeof IntersectionObserver!=='function'){psPlqMontrer(false);return}
  var cs=getComputedStyle(ps), place=parseFloat(cs.getPropertyValue('--ps-plq-place'))||0, gap=parseFloat(cs.rowGap)||0;
  // les onglets se collent quand le bas du pupitre passe cette ligne (la hauteur de la barre, la place de la plaque, l'écart)
  var ligne=Math.max(0,Math.round((PSU.cmxH||0)+8+place-gap));
  PSU.plqIO=new IntersectionObserver(function(L){
    var e=L[L.length-1];if(!e)return;
    psPlqMontrer(!e.isIntersecting&&e.boundingClientRect.bottom<=ligne+1);
  },{rootMargin:'-'+ligne+'px 0px 0px 0px',threshold:0});
  PSU.plqIO.observe(salle);
}
function psPlqMontrer(on){
  var ps=document.getElementById('ps'), q=document.getElementById('ps-plq');if(!ps||!q)return;
  clearTimeout(PSU.tPlq);
  if(on){
    q.classList.remove('part');
    if(q.hidden){q.hidden=false;q.inert=false;q.removeAttribute('inert')}
    ps.classList.add('colle');return;
  }
  ps.classList.remove('colle');
  if(q.hidden)return;
  // le focus ne reste pas dans une plaque qui s'en va
  if(q.contains(document.activeElement)){var t=document.getElementById('ps-t-'+PSU.onglet);if(t)t.focus({preventScroll:true})}
  var cache=function(){q.hidden=true;q.inert=true;q.setAttribute('inert','');q.classList.remove('part')};
  if(psCalmeU())return cache();
  q.classList.add('part');PSU.tPlq=setTimeout(cache,170);
}
// Le dernier jour d'une saison, en court : « 31 janv. 2027 ».
function psDateCourte(iso){var d=new Date(iso+'T12:00:00');return (d.getDate()===1?'1er':d.getDate())+' '+d.toLocaleDateString('fr-FR',{month:'short'})+' '+d.getFullYear()}
function psDateLongue(iso){var d=new Date(iso+'T12:00:00');return (d.getDate()===1?'1er':d.getDate())+' '+d.toLocaleDateString('fr-FR',{month:'long'})+' '+d.getFullYear()}
function psOnglet(t){
  if(!PS_ONGLETS.some(function(x){return x[0]===t}))t='saison';
  PSU.onglet=t;
  if(typeof currentView!=='undefined'&&currentView==='commu'&&soc.onglet==='pass'&&document.getElementById('ps')){
    var C=psCalc(), p=document.getElementById('ps');p.dataset.o=t;
    // les onglets se redessinent : le focus, s'il y était, passe à l'onglet choisi
    var dansTabs=!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#ps-tabs'));
    document.getElementById('ps-tabs').innerHTML=psTabsHTML();
    var c=document.getElementById('ps-corps');c.setAttribute('aria-labelledby','ps-t-'+t);c.innerHTML=psCorpsHTML(C);
    if(!psCalmeU()){c.classList.remove('ps-change');void c.offsetWidth;c.classList.add('ps-change')}
    psPisteCaler(true);psTicMaj();psCofApres();
    var b=document.getElementById('ps-t-'+t);if(b&&dansTabs)b.focus({preventScroll:true});
    return;
  }
  if(typeof socOnglet==='function')socOnglet('pass');
}
// Ouvrir le Pass depuis ailleurs (la capsule de la barre, une notification, la palette).
function psOuvrir(t){
  if(t)PSU.onglet=t;
  if(typeof switchView==='function'&&typeof currentView!=='undefined'&&currentView!=='commu')switchView('commu');
  if(typeof socOnglet==='function')socOnglet('pass');
}
function psTabsHTML(){
  var R=psAReclamer(), n={saison:R.piste,defis:R.def,succes:R.suc}, P=psEtat(), co=Object.keys(P.co).reduce(function(a,k){return a+(Number(P.co[k])||0)},0);
  n.coffres=co;
  return PS_ONGLETS.map(function(x){
    var on=x[0]===PSU.onglet, b=n[x[0]]||0;
    return '<button type="button" role="tab" id="ps-t-'+x[0]+'" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" aria-controls="ps-corps" onclick="psOnglet(\''+x[0]+'\')"'
      +(b?' aria-label="'+esc(x[1]+', '+b+(x[0]==='coffres'?' à ouvrir':' à réclamer'))+'"':'')+'>'+psI(x[2])+'<span>'+x[1]+'</span>'+(b?'<em class="ps-tn">'+(b>9?'9+':b)+'</em>':'')+'</button>';
  }).join('');
}
function psTabsTouche(e){
  var L=[].slice.call(document.querySelectorAll('#ps-tabs [role=tab]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;
  if(j<0)return;e.preventDefault();j=(j+L.length)%L.length;L[j].focus();psOnglet(L[j].id.slice(5));
}

/* ═══ EN TÊTE : ta carte de trader et ta saison ═══ */
function psHeroHTML(C){
  var S=C.S, N=C.N, L=C.L, Ls=psLigueSuiv(N.n), R=psAReclamer(), moi=typeof sfMoi==='function'?sfMoi():'';
  var rang=psRangSemaine(C);
  return '<b class="ps-mot" aria-hidden="true" style="--n:'+S.mot.length+'">'+esc(S.mot)+'</b>'
    +'<div class="ps-h-g">'+psCarteDe(moi,'ps-tc-moi')
      +'<div class="ps-tc-act"><button type="button" class="ps-b" onclick="psCartePartager()">'+psI('partager')+'<span>Partager ma carte</span></button>'
      +'<button type="button" class="ps-b ps-rond" aria-label="Télécharger ma carte en image" data-tip="Télécharger ma carte en image" onclick="psCarteTelecharger()">'+psI('telecharger')+'</button></div></div>'
    +'<div class="ps-h-d">'
      // la saison : « encore N jours » et sa date de fin (une date, jamais un compte à rebours)
      +'<span class="ps-sur ps-sur-s">'+psI('piste')+'<span>Saison '+S.n+' · '+esc(S.nom)+'</span><time data-ps-fin="saison" datetime="'+S.a+'">'+esc(psJoursTxt(S))+' · jusqu’au '+esc(psDateLongue(S.a))+'</time></span>'
      +'<div class="ps-niv">'
        +'<span class="ps-em l-'+L.id+'" aria-hidden="true"><b data-ps-n="'+N.n+'">'+N.n+'</b></span>'
        +'<span class="ps-niv-t"><h2>Niveau <span data-ps-n="'+N.n+'">'+N.n+'</span></h2>'
          +'<span class="ps-lg"><i style="--c:'+L.c+'"></i>Ligue '+L.nom+(Ls?'<em> · ligue '+Ls.nom+' au niveau '+Ls.de+'</em>':'')+'</span>'
          +psArianeHTML(C)+'</span>'
      +'</div>'
      +'<div class="ps-xp" style="--c:'+L.c+'"><span class="ps-xp-l"><b data-ps-n="'+N.g+'">'+psNb(N.g)+'</b> alpha de la saison</span>'
        +'<span class="ps-xp-r">'+(N.max?'Niveau maximal':psNb(N.reste)+' avant le niveau '+(N.n+1))+'</span>'
        +'<span class="ps-xp-p" role="progressbar" aria-label="Vers le niveau '+(N.n+1)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(N.p*100)+'"><i style="--p:'+N.p.toFixed(4)+'"></i></span></div>'
      +'<div class="ps-ks">'
        +psK('soleil','Aujourd’hui','+'+psNb(C.jour.g),'L’alpha gagné aujourd’hui')
        +psK('flamme','Cette semaine','+'+psNb(C.sem.g),(rang?'Tu es '+rang.txt+' de la semaine dans le Classement de l’alpha':'L’alpha de la semaine, depuis lundi'),rang?'psRangVoir()':'')
        +psK('fil','Fils d’Ariane',psNb(C.fils),'Tes bilans de Discipline de la saison : la voie d’Ariane les demande')
        +'<span class="ps-k ps-k-dr" data-tip="Les deltas (Δ) : la monnaie du Pass, pour les coffres et la Néo-Agora">'+psI('drachme')+'<span><b data-ps-dr="'+C.P.dr+'">'+psNb(C.P.dr)+'</b><em>Deltas</em></span></span>'
      +'</div>'
      +(R.n?'<div class="ps-rec"><span class="ps-rec-t"><b>'+psPl(R.n,'récompense')+'</b> '+(R.n>1?'t’attendent':'t’attend')+'</span>'
          +'<button type="button" class="ps-b ps-or" onclick="psToutClic()" data-tip="'+esc(PS_RIEN_SE_PERD)+'">'+psI('eclat')+'<span>Tout réclamer</span></button></div>'
        :'<div class="ps-rec vide"><span class="ps-rec-t">'+psI('coche')+'Tout est réclamé · la prochaine récompense au niveau '+Math.min(PS_NMAX,N.n+1)+'</span></div>')
    +'</div>';
}
function psK(ic,l,v,tip,clic){
  return '<'+(clic?'button type="button" onclick="'+clic+'"':'span')+' class="ps-k" data-tip="'+esc(tip)+'">'+psI(ic)+'<span><b>'+v+'</b><em>'+esc(l)+'</em></span></'+(clic?'button':'span')+'>';
}
function psJoursTxt(S){var n=psJoursRestants(S);return n>1?'encore '+n+' jours':n===1?'dernier jour':'terminée'}
/* La voie d'Ariane ouverte (l'équivalent du « Premium unlocked » de Lucid, gagné par la Discipline, jamais payé) : le plus haut
   niveau dont la récompense d'Ariane est à portée de tes bilans de la saison (psFilRequis : 3 bilans pour 5 niveaux). */
function psArianeJusqua(fils){
  fils=Math.max(0,Math.floor(Number(fils)||0));
  for(var n=PS_NMAX;n>=1;n--)if(psFilRequis(n)<=fils)return n;
  return 0;
}
function psArianeHTML(C){
  var n=psArianeJusqua(C.fils);
  var t=n>=PS_NMAX?'Voie d’Ariane ouverte jusqu’au bout':n>0?'Voie d’Ariane ouverte jusqu’au niveau '+n:'La voie d’Ariane s’ouvre au premier bilan de Discipline';
  var tip='Tes bilans de Discipline ouvrent la voie d’Ariane : 3 bilans pour 5 niveaux';
  return '<span class="ps-ar'+(n?' ouv':'')+'" data-n="'+n+'" data-tip="'+esc(tip)+'">'+psI('fil')+'<span>'+esc(t)+'</span><span class="cm-sr"> · '+esc(tip)+'</span></span>';
}
// Ta place dans le Classement de l'alpha, cette semaine (des profils publics de la saison).
function psRangSemaine(C){
  var L=(typeof soc!=='undefined'&&soc.public)||[];if(!L.length)return null;
  var moi=sfMoi(), mien=C.sem.g, mieux=0, n=0;
  L.forEach(function(u){if(!u||u.uid===moi||u.prive||!u.visible||!u.pass)return;var p=psLirePublic(u.pass);if(!p)return;n++;if(p.w>mien)mieux++});
  if(!n||!mien)return null;var r=mieux+1;
  return {r:r,txt:r===1?'1er':r+'e'};
}
function psRangVoir(){soc.clBoard='gloire';soc.periode='semaine';if(typeof CC!=='undefined')CC.clTout=false;if(typeof socOnglet==='function')socOnglet('classement')}

/* ═══ LE CORPS : un onglet à la fois ═══ */
function psCorpsHTML(C){
  var t=PSU.onglet;
  if(t==='defis')return psDefisHTML(C);
  if(t==='coffres')return psCoffresHTML(C);
  if(t==='agora')return psAgoraHTML(C);
  if(t==='collection')return psCollectionHTML(C);
  if(t==='succes')return psSuccesHTML(C);
  if(t==='activite')return psActiviteHTML(C);
  return psSaisonHTML(C);
}
function psSec(t,sous,corps,cls,act){
  return '<section class="ps-sec'+(cls?' '+cls:'')+'"><header class="ps-sec-h"><h3>'+t+'</h3>'+(sous?'<p>'+sous+'</p>':'')+(act||'')+'</header>'+corps+'</section>';
}

/* ── Saison : la piste ── */
function psSaisonHTML(C){
  var cols='';
  for(var n=1;n<=PS_NMAX;n++)cols+=psColHTML(C,n);
  var p=Math.max(0,Math.min(1,(C.N.n-1+C.N.p)/(PS_NMAX-1)));
  var piste='<div class="ps-pw">'
    +'<div class="ps-pl" aria-hidden="true"><span class="ps-pl-v a">'+psI('piste')+'<b>Voie du trader</b><em>Chaque niveau</em></span>'
      +'<span class="ps-pl-v b">'+psI('fil')+'<b>Voie d’Ariane</b><em>'+psPl(C.fils,'fil')+' d’Ariane</em></span></div>'
    +'<div class="ps-pv"><button type="button" class="ps-b ps-rond ps-pg" aria-label="Niveaux précédents" onclick="psPisteDefiler(-1)">'+psI('gauche')+'</button>'
      +'<div class="ps-piste" id="ps-piste" role="list" tabindex="0" aria-label="La piste de la saison, du niveau 1 au niveau 100" onscroll="psPisteBords(this)" onkeydown="psPisteTouche(event)" style="--p:'+p.toFixed(4)+'">'
        +'<span class="ps-rail" aria-hidden="true"><i></i></span>'+cols+'</div>'
      +'<button type="button" class="ps-b ps-rond ps-pd" aria-label="Niveaux suivants" onclick="psPisteDefiler(1)">'+psI('droite')+'</button></div>'
    +'<div class="ps-p-bas"><button type="button" class="ps-lien" onclick="psPisteCaler(true,true)">'+psI('piste')+'Revenir à mon niveau</button>'
      +'<span class="ps-p-note">'+psI('fil')+'La voie d’Ariane demande des bilans de Discipline dans la saison : '+psFilRequis(10)+' pour le niveau 10, '+psFilRequis(50)+' pour le 50.</span></div>'
  +'</div>';
  return psSec('La piste de la saison','Monte de niveau avec ton alpha : chaque niveau a sa récompense, et la voie d’Ariane la sienne.',piste,'ps-sec-piste')
    +psSec('Ta récolte d’alpha','Les défis du jour et tes premiers pas : tout ce que tu fais ici compte dans ta saison.',psRecolteHTML(C),'ps-sec-rk')
    +psSec('Les grandes récompenses','Seulement sur la piste de la saison '+esc(C.S.nom)+'.',psGrandesHTML(C),'ps-sec-gr')
    +psSec('D’où vient ton alpha','Ton vrai alpha, c’est ta discipline : rien ne demande de trader ni de gagner.',psSourcesHTML(),'ps-sec-src');
}
/* Une colonne de la piste en grand : la voie du trader en haut, l'épine au milieu (le nœud du niveau, à la couleur de la ligue du
   niveau une fois passé ; sous chaque niveau à venir, l'alpha de la saison qu'il demande), la voie d'Ariane en bas. */
function psColHTML(C,n){
  var etat=n<C.N.n?'passe':n===C.N.n?'ici':'loin', s=psSeuil(n);
  var seuil=n>C.N.n?'<em class="ps-nd-s" aria-hidden="true">'+psNb(s)+' α</em><span class="cm-sr">'+psNb(s)+' alpha de la saison pour le niveau '+n+'</span>':'';
  return '<div class="ps-col '+etat+' l-'+psLigue(n).id+'" role="listitem" data-n="'+n+'" aria-label="Niveau '+n+'">'
    +psCaseHTML(C,n,'a')
    +'<span class="ps-ep"><span class="ps-nd" aria-hidden="true">'+(n<C.N.n?psI('coche'):'<b>'+n+'</b>')+'</span>'+seuil+'</span>'
    +psCaseHTML(C,n,'b')+'</div>';
}
// Le visuel d'un coffre (la piste, les coffres, les récompenses, les messages, le Grand Livre) : son portrait en 3D (pass-3d.js,
// fait une fois par visite quand l'onglet Coffres s'ouvre), sinon le dessin d'avant. La pièce Δ de même (psDeltaVisuel).
function psCoffreVisuel(t,taille){
  var u=typeof ps3PortraitUrl==='function'&&PS_COFFRES[t]?ps3PortraitUrl(t):'';
  if(u)return '<img class="ps-co ps-co-'+t+' ps-co-3d'+(taille?' t-'+taille:'')+'" src="'+u+'" alt="" aria-hidden="true" draggable="false">';
  return psCoffreSVG(t,taille);
}
function psDeltaVisuel(){
  var u=typeof ps3PortraitUrl==='function'?ps3PortraitUrl('delta'):'';
  return u?'<img class="ps-dr-3d" src="'+u+'" alt="" aria-hidden="true" draggable="false">':psI('drachme');
}
function psCaseHTML(C,n,v){
  var R=psRecompense(n,v), e=psCase(C,n,v), o=R.o?psObjet(R.o):null;
  var ap=o?psApercuHTML(R.o,'m'):R.co?psCoffreVisuel(R.co,'m'):'<span class="ps-ap-dr">'+psDeltaVisuel()+'</span>';
  var lib=o?o.nom:R.co?PS_COFFRES[R.co].nom:psNb(R.dr)+' deltas';
  var genre=o?(PS_TYPE_NOM[o.t]||''):R.co?'Coffre':'Deltas';
  var sous=o?'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+'</span>':'';
  var pied=e==='fait'?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>'
    :e==='pret'?'<button type="button" class="ps-b ps-recl" onclick="psReclamerClic('+n+',\''+v+'\',this)">Réclamer</button>'
    :e==='ariane'?'<span class="ps-cs ar" data-tip="'+esc('La voie d’Ariane demande '+psFilRequis(n)+' bilans de Discipline dans la saison ; tu en as '+C.fils)+'">'+psI('fil')+C.fils+' / '+psFilRequis(n)+'</span>'
    :'<span class="ps-cs vr">'+psI('verrou')+'Niveau '+n+'</span>';
  return '<div class="ps-rc '+v+' e-'+e+(o?' r-'+o.r:R.co?' k-co':' k-dr')+'" aria-label="'+esc((v==='b'?'Voie d’Ariane':'Voie du trader')+', niveau '+n+' : '+lib+' — '+{fait:'réclamé',pret:'à réclamer',ariane:'il manque des bilans de Discipline',verrou:'pas encore atteint'}[e])+'">'
    +'<span class="ps-rc-ap">'+ap+'</span><span class="ps-rc-k">'+esc(genre)+'</span><span class="ps-rc-l">'+esc(lib)+'</span>'+sous+pied+'</div>';
}
/* ── Ta récolte d'alpha (l'« Aura Farm » de Lucid) : les trois défis du jour, puis deux premiers pas qui restent ; chacun se
   réclame ici ou mène là où il se fait. ── */
function psRecolteHTML(C){
  var D=psDefis();if(!D)return '';
  var L=D.jour.map(function(e){return {e:e,q:'jour'}});
  var pp=D.pp.filter(function(e){return !e.pris});
  pp.sort(function(a,b){return (b.fait?1:0)-(a.fait?1:0)});
  pp.slice(0,2).forEach(function(e){L.push({e:e,q:'pp'})});
  var ligne=function(z){
    var e=z.e, x=e.x, pp=z.q==='pp', R=pp?null:PS_DEF_R.jour;
    var etat=e.pris?'Fait · ajouté à ton alpha':e.fait?'Fait · à réclamer':pp?'À faire':e.v+' / '+e.q;
    var rec=pp?psDr(x.dr,'p'):psRecHTML(R);
    var act=e.pris?'':e.fait?'<button type="button" class="ps-b ps-recl" onclick="psRkClic(\''+z.q+'\',\''+x.id+'\')" aria-label="'+esc('Réclamer : '+x.t)+'">Réclamer</button>'
      :'<button type="button" class="ps-lien" onclick="psAller(\''+x.aller+'\')" aria-label="'+esc('Y aller : '+x.t)+'">Y aller'+psI('droite')+'</button>';
    return '<li class="ps-rk'+(e.fait?' fait':'')+(e.pris?' pris':'')+'"><span class="ps-rk-o" aria-hidden="true">'+(e.fait?psI('coche'):'')+'</span>'
      +'<span class="ps-rk-t"><b>'+esc(x.t)+'</b><em>'+esc(etat)+'</em></span>'
      +'<span class="ps-rk-r">'+rec+'</span>'+act+'</li>';
  };
  return '<ul class="ps-rk-l">'+L.map(ligne).join('')+'</ul>'
    +'<div class="ps-rk-pied"><button type="button" class="ps-lien" onclick="psOnglet(\'defis\')">Tous les défis'+psI('droite')+'</button>'
      +'<span class="ps-rk-note">Ce que Minotor lit dans tes données compte quand tu ouvres l’app ; tes gestes dans la Communauté comptent tout de suite.</span></div>';
}
function psGrandesHTML(C){
  var L=[];
  Object.keys(PS_PISTE_A).forEach(function(n){if(PS_PISTE_A[n].o)L.push({n:+n,v:'a',o:PS_PISTE_A[n].o})});
  Object.keys(PS_PISTE_B).forEach(function(n){if(PS_PISTE_B[n].o)L.push({n:+n,v:'b',o:PS_PISTE_B[n].o})});
  L.sort(function(a,b){return PS_RARE[psObjet(b.o).r].rang-PS_RARE[psObjet(a.o).r].rang||a.n-b.n});
  return '<div class="ps-gr">'+L.slice(0,8).map(function(x){
    var o=psObjet(x.o), e=psCase(C,x.n,x.v), a=C.P.inv[x.o];
    return '<button type="button" class="ps-grc r-'+o.r+(a?' a':'')+'" onclick="psPisteAller('+x.n+')" aria-label="'+esc(o.nom+', '+PS_RARE[o.r].nom+', niveau '+x.n+(x.v==='b'?' de la voie d’Ariane':'')+(a?' : à toi':''))+'">'
      +'<span class="ps-grc-ap">'+(o.t==='titre'||o.t==='citation'?'<span class="ps-ap-sym'+(o.t==='citation'?' ps-ap-q':'')+'" style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true">'+(o.t==='citation'?'“':psI('trophee'))+'</span>':psApercuHTML(x.o,'m'))+'</span>'
      +'<span class="ps-grc-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+' · '+PS_TYPE_NOM[o.t]+'</span><b>'+esc(o.nom)+'</b>'
        +'<em>'+(a?psI('coche')+'À toi':e==='pret'?'À réclamer':(x.v==='b'?'Voie d’Ariane · ':'')+'Niveau '+x.n)+'</em></span></button>';
  }).join('')+'</div>';
}
function psSourcesHTML(){
  return '<ul class="ps-src">'+Object.keys(PS_SRC).filter(function(k){return k!=='b'}).map(function(k){var S=PS_SRC[k];
    return '<li><span class="ps-tu">'+psI(S.ic)+'</span><span class="ps-src-l">'+esc(S.l)+'</span><span class="ps-src-v"><b>+'+S.g+'</b>'+(S.max<1e8&&S.max>S.g?'<em>jusqu’à '+S.max+' par jour</em>':'')+'</span></li>'}).join('')+'</ul>';
}
function psPisteCaler(neuf,doux){
  var el=document.getElementById('ps-piste');if(!el)return;
  if(!neuf&&PSU.pisteX!=null){el.scrollLeft=PSU.pisteX;psPisteBords(el);return}
  var C=psCalc(), c=el.querySelector('.ps-col[data-n="'+C.N.n+'"]');if(!c)return;
  var x=Math.max(0,c.offsetLeft-el.clientWidth*.3);
  if(doux&&!psCalmeU())el.scrollTo({left:x,behavior:'smooth'});else el.scrollLeft=x;
  psPisteBords(el);
}
function psPisteBords(el){PSU.pisteX=el.scrollLeft;el.classList.toggle('a-g',el.scrollLeft>4);el.classList.toggle('a-d',el.scrollLeft<el.scrollWidth-el.clientWidth-4)}
function psPisteDefiler(s){var el=document.getElementById('ps-piste');if(el)el.scrollBy({left:s*el.clientWidth*.8,behavior:psCalmeU()?'auto':'smooth'})}
function psPisteAller(n){
  PSU.onglet='saison';psOnglet('saison');
  var el=document.getElementById('ps-piste'), c=el&&el.querySelector('.ps-col[data-n="'+n+'"]');if(!c)return;
  el.scrollTo({left:Math.max(0,c.offsetLeft-el.clientWidth*.4),behavior:psCalmeU()?'auto':'smooth'});
  c.classList.remove('vise');void c.offsetWidth;c.classList.add('vise');
  el.scrollIntoView({block:'nearest',behavior:psCalmeU()?'auto':'smooth'});
}
function psPisteTouche(e){
  var el=document.getElementById('ps-piste');
  // Début et Fin : la piste entière d'un geste (la piste elle-même a le focus : elle défile au clavier).
  if((e.key==='Home'||e.key==='End')&&el&&e.target===el){e.preventDefault();el.scrollTo({left:e.key==='Home'?0:el.scrollWidth,behavior:psCalmeU()?'auto':'smooth'});return}
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  var L=[].slice.call(document.querySelectorAll('#ps-piste button.ps-recl'));
  if(!L.length){psPisteDefiler(e.key==='ArrowRight'?1:-1);e.preventDefault();return}
  var i=L.indexOf(document.activeElement), j=i<0?0:i+(e.key==='ArrowRight'?1:-1);
  if(j>=0&&j<L.length){e.preventDefault();L[j].focus();L[j].scrollIntoView({block:'nearest',inline:'center',behavior:psCalmeU()?'auto':'smooth'})}
}

/* ── Défis ── */
function psDefisHTML(C){
  var D=psDefis();if(!D)return '';
  var row=function(e,quand){
    var x=e.x, R=quand==='sem'?PS_DEF_R.sem:quand==='mois'?PS_DEF_R.mois:PS_DEF_R.jour;
    var act=e.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>'
      :e.fait?'<button type="button" class="ps-b ps-recl" onclick="psDefiClic(\''+quand+'\',\''+x.id+'\',this)">Réclamer</button>'
      :'<button type="button" class="ps-lien" onclick="psAller(\''+x.aller+'\')">Y aller'+psI('droite')+'</button>';
    return '<li class="ps-df'+(e.fait?' fait':'')+(e.pris?' pris':'')+'"><span class="ps-tu">'+psI(x.ic)+'</span>'
      +'<span class="ps-df-t"><b>'+esc(x.t)+'</b><span class="ps-df-p"><span class="ps-pg'+(e.fait?' ok':'')+'"><i style="--p:'+(e.v/e.q).toFixed(3)+'"></i></span><em>'+e.v+' / '+e.q+'</em></span></span>'
      +'<span class="ps-df-r">'+psRecHTML(R)+'</span>'+act+'</li>';
  };
  var bonus=function(tout,pris,co,txt){return '<li class="ps-df bonus'+(tout?' fait':'')+'"><span class="ps-tu">'+psCoffreVisuel(co,'xs')+'</span><span class="ps-df-t"><b>'+txt+'</b><em>'+esc(PS_COFFRES[co].nom)+' en plus</em></span><span class="ps-df-r"></span>'
    +(pris?'<span class="ps-cs fait">'+psI('coche')+'Reçu</span>':tout?'<span class="ps-cs fait">'+psI('coche')+'Avec le dernier</span>':'<span class="ps-cs vr">'+psI('verrou')+'Les trois</span>')+'</li>'};
  var M=D.mois, part=psDefiMoisParticipants(M);
  var mois='<div class="ps-mo'+(M.fait?' fait':'')+'"><span class="ps-mo-an">'+(typeof apAnneau==='function'?apAnneau(M.v/M.q,{t:M.fait?'pos':'neu',ep:9,w:112,c:'<b class="ps-an-n">'+M.v+'<em>/'+M.q+'</em></b>',lib:M.v+' sur '+M.q}):'<b class="ps-an-n">'+M.v+'<em>/'+M.q+'</em></b>')+'</span>'
    +'<span class="ps-mo-t"><span class="ps-sur">'+psI('flamme')+'Le défi '+esc(psMoisNom(C.mois.k))+'</span><b>'+esc(M.x.t)+'</b><em>'+esc(M.x.d)+'</em>'
      +'<span class="ps-mo-r">'+psRecHTML(PS_DEF_R.mois)+'</span>'
      +(part?'<span class="ps-mo-pa">'+psI('abonne')+esc(part)+'</span>':'')+'</span>'
    +'<span class="ps-mo-a">'+(M.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>':M.fait?'<button type="button" class="ps-b ps-recl" onclick="psDefiClic(\'mois\',\'\',this)">Réclamer</button>'
      :'<button type="button" class="ps-lien" onclick="psAller(\''+M.x.aller+'\')">Y aller'+psI('droite')+'</button>')+'</span></div>';
  var ppFaits=D.pp.filter(function(e){return e.pris}).length, ppTout=ppFaits===D.pp.length;
  var pp=D.pp.map(function(e){var x=e.x;
    return '<li class="ps-df'+(e.fait?' fait':'')+(e.pris?' pris':'')+'"><span class="ps-tu">'+psI(x.ic)+'</span><span class="ps-df-t"><b>'+esc(x.t)+'</b></span><span class="ps-df-r">'+psDr(x.dr,'p')+'</span>'
      +(e.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>':e.fait?'<button type="button" class="ps-b ps-recl" onclick="psDefiClic(\'pp\',\''+x.id+'\',this)">Réclamer</button>'
        :'<button type="button" class="ps-lien" onclick="psAller(\''+x.aller+'\')">Y aller'+psI('droite')+'</button>')+'</li>'}).join('');
  return psSec('Aujourd’hui','Trois défis, les mêmes pour toute la Communauté.','<ul class="ps-dfl">'+D.jour.map(function(e){return row(e,'jour')}).join('')+bonus(D.jourTout,D.jourToutPris,'bronze','Les trois du jour')+'</ul>','ps-sec-df',
      '<span class="ps-fin">'+psI('temps')+'Nouveaux défis dans <time data-ps-fin="'+D.finJour+'">'+psRebours(D.finJour)+'</time></span>')
    +psSec('Cette semaine','Jusqu’à dimanche soir.','<ul class="ps-dfl">'+D.sem.map(function(e){return row(e,'sem')}).join('')+bonus(D.semTout,D.semToutPris,'argent','Les trois de la semaine')+'</ul>','ps-sec-df',
      '<span class="ps-fin">'+psI('temps')+'<time data-ps-fin="'+D.finSem+'">'+psRebours(D.finSem)+'</time></span>')
    +psSec('Le défi du mois','Comme un défi du mois sur Strava : toute la Communauté y est inscrite.',mois,'ps-sec-mo',
      '<span class="ps-fin">'+psI('temps')+'<time data-ps-fin="'+D.finMois+'">'+psRebours(D.finMois)+'</time></span>')
    +psSec('Premiers pas',ppTout?'Tous faits. Bienvenue dans la Communauté.':ppFaits+' sur '+D.pp.length+' faits.',
      '<ul class="ps-dfl ps-pp'+(ppTout&&!PSU.ppOuv?' plie':'')+'">'+pp+'</ul>'+(ppTout?'<button type="button" class="ps-lien" aria-expanded="'+!!PSU.ppOuv+'" onclick="PSU.ppOuv=!PSU.ppOuv;psOnglet(\'defis\')">'+(PSU.ppOuv?'Replier':'Les revoir')+'</button>':''),'ps-sec-df');
}
function psMoisNom(mk){var x=new Date(mk+'-01T12:00:00');var m=x.toLocaleDateString('fr-FR',{month:'long'});return (/^[aeiouyéèêàâôîœ]/i.test(m)?'d’':'de ')+m}
// Ceux qui y participent (leur profil public le dit) et ceux qui l'ont fini.
function psDefiMoisParticipants(M){
  var L=(typeof soc!=='undefined'&&soc.public)||[];if(!L.length)return '';
  var mk=psAuj().slice(0,7), n=0, f=0, moi=sfMoi();
  L.forEach(function(u){if(!u||u.prive||u.uid===moi||!u.pass||!u.pass.dm||u.pass.dm.k!==mk)return;var v=Number(u.pass.dm.v)||0;if(v>0){n++;if(v>=(Number(u.pass.dm.q)||M.q))f++}});
  if(M.v>0){n++;if(M.fait)f++}
  return n?psPl(n,'trader')+' en route'+(f?' · '+f+' l’'+(f>1?'ont':'a')+' déjà fini':''):'';
}

/* ── Coffres ── */
function psCoffreSVG(t,taille){
  var c={bronze:['#E2A26C','#6B3F1C'],argent:['#E5E5EA','#636366'],or:['#FFE38A','#8A6512'],minotaure:['#FF8AD0','#5c0f3b']}[t]||['#AEAEB2','#3A3A3C'];
  return '<svg class="ps-co ps-co-'+t+(taille?' t-'+taille:'')+'" viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="psg-'+t+'-'+(taille||'m')+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient></defs>'
    +'<g class="ps-co-c"><rect x="14" y="44" width="92" height="48" rx="8" fill="#141416"/><rect x="14" y="44" width="92" height="48" rx="8" fill="url(#psg-'+t+'-'+(taille||'m')+')" opacity=".9"/>'
    +'<rect x="20" y="50" width="80" height="36" rx="5" fill="#0b0b0d" opacity=".55"/><path d="M14 60h92" stroke="#0b0b0d" stroke-opacity=".5" stroke-width="2"/></g>'
    +'<g class="ps-co-l"><path d="M14 46c0-14 10-26 24-26h44c14 0 24 12 24 26z" fill="url(#psg-'+t+'-'+(taille||'m')+')"/><path d="M14 46h92" stroke="#0b0b0d" stroke-opacity=".55" stroke-width="2"/>'
    +'<rect x="52" y="38" width="16" height="18" rx="4" fill="#0b0b0d" opacity=".85"/><circle cx="60" cy="47" r="3" fill="'+c[0]+'"/></g>'
    +'<svg x="44" y="58" width="32" height="32" viewBox="0 0 120 120"><use href="#jd-seal" opacity=".85"/></svg></svg>';
}
/* ── Coffres (le lot 2 du Pass inspiré du Prop Pass de Lucid, 31 octobre 2026) : la rangée des quatre coffres (un sélecteur au
   clavier), « Une clé secrète ? » (pass-cles.js), puis le panneau du coffre choisi — la vitrine en 3D qu'on fait tourner à la
   main (pass-3d.js ; rien ne tourne seul), son dieu, sa phrase, « Ouvrir » et « Acheter » — et TOUT ce qu'il peut contenir :
   la chance de chaque rareté et de chaque objet (là où Lucid montre des « ? », Minotor montre tout). ── */
var PS_COF_DIEU={
  bronze:{d:'Hermès',r:'le dieu du commerce',p:'Le coffre du desk : des objets de tous les jours, pour commencer ta collection.'},
  argent:{d:'Ploutos',r:'le dieu de la richesse',p:'La richesse qui dure : plus de chances de tomber sur un Titan.'},
  or:{d:'Midas',r:'le roi qui changeait tout en or',p:'Tout ce qu’il touche devient rare : jamais un Mortel.'},
  minotaure:{d:'Le Minotaure',r:'le gardien du Labyrinthe',p:'Le cœur du Labyrinthe : le seul coffre qui peut donner un Primordial.'}
};
var PS_RAR_ORDRE=['commun','peucommun','rare','epique','legendaire','mythique'];
// Le coffre montré : celui que tu as choisi, sinon le premier que tu possèdes, sinon celui d'Hermès.
function psCofCourant(P){
  if(PSU.cof&&PS_COFFRES[PSU.cof])return PSU.cof;
  var t=PS_COFFRES_ORDRE.find(function(k){return Number(P.co[k])>0})||'bronze';
  PSU.cof=t;return t;
}
// Une chance en pour cent, à la française (« 70 % », « 2,8 % », « 0,42 % »).
function psPct(v){
  var d=v>=10?1:v>=1?1:2, x=Number(v.toFixed(d));
  return x.toLocaleString('fr-FR',{maximumFractionDigits:d})+' %';
}
// Ce qu'un coffre peut contenir : par rareté, sa chance, ses objets (la liste même du tirage, psCoffrePool) et la chance de chacun.
function psCofContenu(t){
  var K=PS_COFFRES[t];if(!K)return [];
  return PS_RAR_ORDRE.filter(function(r){return K.tir[r]>0}).map(function(r){
    var ty=function(o){var i=PS_TYPES.findIndex(function(x){return x[0]===o.t});return i<0?99:i};
    var L=psCoffrePool(r).slice().sort(function(a,b){var A=psObjet(a),B=psObjet(b);return (ty(A)-ty(B))||A.nom.localeCompare(B.nom,'fr')});
    return {r:r,p:K.tir[r],L:L,c:L.length?K.tir[r]/L.length:0};
  });
}
// L'aperçu d'un objet dans « Ce qu'il peut contenir » : l'objet en petit ; un titre ou une citation, leur symbole (comme les grandes
// récompenses : le texte entier se lit sous la tuile).
function psCofApHTML(id){
  var o=psObjet(id);if(!o)return '';
  if(o.t==='titre'||o.t==='citation')return '<span class="ps-ap-sym'+(o.t==='citation'?' ps-ap-q':'')+'" style="--c:'+PS_RARE[o.r].c+'">'+(o.t==='citation'?'“':psI('trophee'))+'</span>';
  return psApercuHTML(id,'s')||'<span class="ps-ap-sym" style="--c:'+PS_RARE[o.r].c+'">'+psI('eclat')+'</span>';
}
function psCoffreCarteHTML(t,P,cur){
  var K=PS_COFFRES[t], n=Number(P.co[t])||0, on=t===cur;
  return '<button type="button" role="radio" id="ps-cofc-'+t+'" class="ps-cofc c-'+t+(on?' on':'')+(n?' a':'')+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" onclick="psCofChoisir(\''+t+'\')"'
    +' aria-label="'+esc(K.nom+', '+psNb(K.prix)+' deltas'+(n?', '+psPl(n,'à ouvrir','à ouvrir'):''))+'">'
    +'<span class="ps-cofc-px" aria-hidden="true">'+psDr(K.prix)+'</span>'
    +(n?'<em class="ps-cof-n" aria-hidden="true">×'+n+'</em>':'')
    +'<span class="ps-cofc-v" aria-hidden="true">'+psCoffreVisuel(t,'m')+'</span>'
    +'<b class="ps-cofc-t" aria-hidden="true">'+esc(K.nom)+'</b>'
    +'<span class="ps-cofc-s" aria-hidden="true">'+esc(PS_COF_DIEU[t].d)+'</span></button>';
}
function psCofDetailHTML(C,t){
  var P=C.P, K=PS_COFFRES[t], D=PS_COF_DIEU[t], n=Number(P.co[t])||0, peut=P.dr>=K.prix, Z=psCofContenu(t);
  var tot=Z.reduce(function(a,z){return a+z.p},0);
  var rars='<ul class="ps-cofd-rar" aria-label="'+esc('Les chances de chaque rareté, '+psPct(tot)+' en tout')+'">'+Z.map(function(z){var R=PS_RARE[z.r];
    return '<li class="r-'+z.r+'" data-p="'+z.p+'"><i class="ps-rd" style="--c:'+R.c+'"></i><span class="ps-cofd-rn">'+R.nom+'</span>'
      +'<span class="ps-cofd-bar" aria-hidden="true"><i style="width:'+z.p+'%"></i></span><b>'+psPct(z.p)+'</b></li>'}).join('')+'</ul>';
  var objets=Z.map(function(z){var R=PS_RARE[z.r], nb=z.L.filter(function(id){return psPossede(P,id)}).length;
    return '<section class="ps-cofd-g r-'+z.r+'" aria-label="'+esc(R.nom+' : '+psPct(z.p)+', '+psPl(z.L.length,'objet')+', '+psPct(z.c)+' chacun')+'">'
      +'<h5><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+'<span>'+psPct(z.p)+' · '+psPl(z.L.length,'objet')+' · '+psPct(z.c)+' chacun</span>'+(nb?'<em>'+nb+' à toi</em>':'')+'</h5>'
      +'<ul class="ps-cofd-o">'+z.L.map(function(id){var o=psObjet(id), a=psPossede(P,id);
        return '<li class="ps-cofo t-'+o.t+(a?' a':'')+'" data-o="'+id+'" data-c="'+z.c+'" aria-label="'+esc(o.nom+', '+(PS_TYPE_NOM[o.t]||'')+', '+psPct(z.c)+(a?', à toi':', pas encore à toi'))+'">'
          +'<span class="ps-cofo-ap" aria-hidden="true">'+psCofApHTML(id)+'</span>'
          +'<span class="ps-cofo-t" aria-hidden="true"><b>'+esc(o.nom)+'</b><em>'+esc(PS_TYPE_NOM[o.t]||'')+' · '+psPct(z.c)+'</em></span>'
          +'<span class="ps-cofo-e" aria-hidden="true">'+(a?psI('coche')+'À toi':psI('verrou'))+'</span></li>'}).join('')+'</ul></section>'}).join('');
  // la vitrine n'est qu'un dessin tant que la 3D n'y est pas : c'est elle (pass-3d.js, V.montrer) qui la rend focalisable, la dit
  // « en 3D » et la décrit par son aide ; sans 3D possible (three injoignable, pas de WebGL), l'aide n'est même pas écrite
  var lib='Le '+K.nom.replace(/^Coffre /,'coffre '), sans3d=typeof PS3!=='undefined'&&(PS3.ko||PS3.gl===false);
  return '<div class="ps-cofd c-'+t+'" id="ps-cofd">'
    +'<div class="ps-cofd-a">'
      +'<div class="ps-cofd-v" id="ps-cofd-v" data-t="'+t+'" role="img" aria-label="'+esc(lib)+'" data-l2d="'+esc(lib)+'" data-l3d="'+esc(lib+' en 3D')+'"'+(sans3d?'':' data-aide="ps-cofd-aide"')+'>'
        +'<span class="ps-cofd-r" aria-hidden="true">'+psCoffreVisuel(t,'l')+'</span></div>'
      +(sans3d?'':'<p class="ps-cofd-aide" id="ps-cofd-aide">'+psI('gauche')+'Glisse, ou utilise ← et →, pour le faire tourner'+psI('droite')+'</p>')
      +'<span class="ps-sur">'+esc(D.d+' · '+D.r)+'</span>'
      +'<h3 class="ps-cofd-t" aria-live="polite">'+esc(K.nom)+'</h3>'
      +'<p class="ps-cofd-p">'+esc(D.p)+'</p>'
      +'<div class="ps-cofd-b">'
        +(n?'<button type="button" class="ps-b ps-recl" id="ps-cofd-ouv" onclick="psOuvrirClic(\''+t+'\',this)">Ouvrir · ×'+n+'</button>':'')
        +'<button type="button" class="ps-b'+(peut?'':' off')+'" id="ps-cofd-ach" onclick="psAcheterCoffreClic(\''+t+'\',this)"'+(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(K.prix-P.dr)+' deltas')+'"')+'>Acheter · '+psDr(K.prix)+'</button>'
      +'</div>'
    +'</div>'
    +'<div class="ps-cofd-c">'
      +'<h4>Ce qu’il peut contenir</h4>'+rars+objets
      +'<p class="ps-cofd-n">Un objet que tu as déjà se change en deltas (40 % de son prix).</p>'
    +'</div>'
  +'</div>';
}
function psCoffresHTML(C){
  var P=C.P, cur=psCofCourant(P);
  var rangee='<div class="ps-cofr" id="ps-cofr" role="radiogroup" aria-label="Choisir un coffre" onkeydown="psCofTouche(event)">'+PS_COFFRES_ORDRE.map(function(t){return psCoffreCarteHTML(t,P,cur)}).join('')+'</div>';
  var cle=typeof pskFormHTML==='function'?pskFormHTML():'';
  return psSec('Tes coffres','Chacun cache un objet forgé dans le Labyrinthe. Choisis-en un : tu vois tout ce qu’il peut contenir.',
      '<div class="ps-cof-haut'+(cle?'':' sans-cle')+'">'+rangee+cle+'</div>'+psCofDetailHTML(C,cur),'ps-sec-cof',
      '<span class="ps-fin">'+psDr(P.dr)+'</span>')
    +psSec('Où les gagner','',
      '<ul class="ps-src"><li><span class="ps-tu">'+psI('piste')+'</span><span class="ps-src-l">La piste de la saison</span><span class="ps-src-v"><em>Hermès, Ploutos, Midas, Minotaure</em></span></li>'
      +'<li><span class="ps-tu">'+psI('defis')+'</span><span class="ps-src-l">Les trois défis du jour, de la semaine ; le défi du mois</span><span class="ps-src-v"><em>Hermès, Ploutos, Midas</em></span></li>'
      +'<li><span class="ps-tu">'+psI('drachme')+'</span><span class="ps-src-l">Avec tes deltas</span><span class="ps-src-v"><em>de 300 à 5 000</em></span></li>'
      +'<li><span class="ps-tu">'+psI('verrou')+'</span><span class="ps-src-l">Une clé secrète, d’un live ou d’un concours</span><span class="ps-src-v"><em>dans « Une clé secrète ? »</em></span></li></ul>','ps-sec-src')
    +(typeof pskAdminHTML==='function'?pskAdminHTML():'');
}
// Choisir un coffre : la rangée et le panneau suivent (la vitrine change de coffre) ; le focus reste sur la rangée.
function psCofChoisir(t,focus){
  if(!PS_COFFRES[t])return;
  PSU.cof=t;
  var C=psCalc();if(!C)return;
  var r=document.getElementById('ps-cofr'), d=document.getElementById('ps-cofd');
  if(!r||!d){psMajVue();return}
  r.querySelectorAll('[role=radio]').forEach(function(b){var on=b.id==='ps-cofc-'+t;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;b.classList.toggle('on',on)});
  var x=document.createElement('div');x.innerHTML=psCofDetailHTML(C,t);d.parentNode.replaceChild(x.firstChild,d);
  var c=document.getElementById('ps-corps');if(c)c.dataset.h=psCorpsHTML(C);
  psCofApres();
  if(focus){var b=document.getElementById('ps-cofc-'+t);if(b){b.focus({preventScroll:true});psCofVoir(b)}}
}
// Au téléphone, la rangée défile : le coffre choisi vient dans l'écran.
function psCofVoir(b){var r=b.parentNode;if(!r||r.scrollWidth<=r.clientWidth+2)return;var x=b.offsetLeft-(r.clientWidth-b.offsetWidth)/2;r.scrollTo({left:Math.max(0,x),behavior:psCalmeU()?'auto':'smooth'})}
function psCofTouche(e){
  var L=[].slice.call(document.querySelectorAll('#ps-cofr [role=radio]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'||e.key==='ArrowDown'?i+1:e.key==='ArrowLeft'||e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;
  if(j<0)return;e.preventDefault();j=(j+L.length)%L.length;psCofChoisir(L[j].id.replace('ps-cofc-',''),true);
}
/* Après chaque dessin de l'onglet : la vitrine 3D se monte dans le panneau (le même rendu suit le panneau quand la page se
   redessine ; un autre coffre en refait la scène) ; three se charge s'il ne l'est pas, les portraits se font ensuite. Ailleurs
   que dans l'onglet des coffres, la vitrine et son rendu s'en vont. */
function psCofApres(){
  if(PSU.onglet!=='coffres'||!document.getElementById('ps')){psCofQuitter();return}
  var h=document.getElementById('ps-cofd-v');if(!h)return;
  var t=h.dataset.t, V=typeof PS3!=='undefined'?PS3.vit:null;
  if(typeof ps3Vitrine==='function'&&PS3.pret){
    if(V&&V.t===t&&!V.mort)V.montrer(h);else ps3Vitrine(h,t);
    psPortraitsLancer();
  }else{
    if(V)psCofQuitter();
    if(typeof ps3Prechauffer!=='function'||PSU.cofCh||(typeof PS3!=='undefined'&&PS3.ko))return;
    var ch=ps3Prechauffer();
    if(ch){PSU.cofCh=1;ch.then(function(){PSU.cofCh=0;if(PS3.pret)psCofApres()},function(){PSU.cofCh=0})}
  }
}
function psCofQuitter(){if(typeof ps3VitrineFin==='function'&&typeof PS3!=='undefined'&&(PS3.vit||PS3.vr))ps3VitrineFin()}
// Les portraits 3D des coffres (pass-3d.js) : faits une fois, au calme ; la page les pose dès qu'ils sont là.
function psPortraitsLancer(){
  if(typeof ps3Portraits!=='function'||PSU.portr)return;
  PSU.portr=1;
  setTimeout(function(){
    // l'onglet quitté entre-temps : rien ne se fait (la prochaine visite de l'onglet reprendra)
    if(PSU.onglet!=='coffres'||!document.getElementById('ps-cofd-v')){PSU.portr=0;return}
    if(!ps3Portraits(psPortraitsPoser,function(){PSU.portr=0}))PSU.portr=0;
  },400);
}
/* Les portraits faits : posés à la place des dessins, sans redessiner la page — la clé qu'on écrit et le coffre qu'on fait tourner
   continuent (relecture du lot 2 : la page redessinée à leur arrivée refaisait le champ, le curseur revenait au début, et coupait le
   geste sur la vitrine). Les empreintes des blocs (dataset.h) suivent la même substitution : le prochain dessin ne refait que ce
   qui a vraiment changé. */
function psPortraitsPoser(){
  var p=document.getElementById('ps');if(!p||typeof ps3PortraitUrl!=='function')return;
  var paires=[], dU=ps3PortraitUrl('delta');
  PS_COFFRES_ORDRE.forEach(function(t){if(ps3PortraitUrl(t))['xs','s','m','l'].forEach(function(ta){paires.push([psCoffreSVG(t,ta),psCoffreVisuel(t,ta)])})});
  if(dU)paires.push(['<span class="ps-ap-dr">'+psI('drachme')+'</span>','<span class="ps-ap-dr">'+psDeltaVisuel()+'</span>']);
  if(!paires.length)return;
  p.querySelectorAll('svg.ps-co').forEach(function(s){
    var c=s.getAttribute('class')||'', m=/(?:^|\s)ps-co-(\w+)(?:\s|$)/.exec(c), ta=/(?:^|\s)t-(\w+)(?:\s|$)/.exec(c);
    if(!m||!PS_COFFRES[m[1]]||!ps3PortraitUrl(m[1])||s.closest('.ps-ouv'))return;
    var x=document.createElement('div');x.innerHTML=psCoffreVisuel(m[1],ta?ta[1]:undefined);
    if(x.firstChild)s.parentNode.replaceChild(x.firstChild,s);
  });
  if(dU)p.querySelectorAll('.ps-ap-dr').forEach(function(z){if(!z.querySelector('img'))z.innerHTML=psDeltaVisuel()});
  ['ps-salle','ps-plq','ps-corps'].forEach(function(id){var z=document.getElementById(id);if(!z||!z.dataset.h)return;
    var h=z.dataset.h;paires.forEach(function(q){if(h.indexOf(q[0])>=0)h=h.split(q[0]).join(q[1])});z.dataset.h=h});
}
/* ── L'Agora ── */
var PS_AG_F=[['tout','Tout'],['cadre','Cadres'],['banniere','Bannières'],['titre','Titres'],['citation','Citations'],['cert','Certificats']];
function psAgoraHTML(C){
  var A=psAgora(), P=C.P, U=psObjet(A.une), aU=!!P.inv[A.une];
  var une='<div class="ps-une r-'+U.r+'"><span class="ps-une-ap">'+psApercuHTML(A.une,'l')+'</span>'
    +'<span class="ps-une-t"><span class="ps-sur">'+psI('eclat')+'À la une aujourd’hui</span>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[U.r].c+'"></i>'+PS_RARE[U.r].nom+' · '+PS_TYPE_NOM[U.t]+'</span><b>'+esc(U.nom)+'</b>'
      +'<span class="ps-px"><s>'+psNb(PS_RARE[U.r].prix)+'</s>'+psDr(A.uneP)+'<em>−20 %</em></span>'
      +psAchatBtn(A.une,A.uneP,aU,P)+'</span></div>';
  var L=A.items.filter(function(id){return PSU.ag==='tout'||psObjet(id).t===PSU.ag});
  var seg='<div class="ps-seg" role="radiogroup" aria-label="Filtrer la Néo-Agora" onkeydown="psSegTouche(event)">'+PS_AG_F.map(function(x){var on=PSU.ag===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="PSU.ag=\''+x[0]+'\';psOnglet(\'agora\')">'+x[1]+'</button>'}).join('')+'</div>';
  var grille='<div class="ps-ag">'+(L.length?L.map(function(id){var o=psObjet(id), a=!!P.inv[id], px=psPrixAgora(id);
    return '<div class="ps-agc r-'+o.r+(a?' a':'')+'"><span class="ps-agc-ap">'+psApercuHTML(id,'m')+'</span>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+' · '+PS_TYPE_NOM[o.t]+'</span><b>'+esc(o.nom)+'</b>'
      +psAchatBtn(id,px,a,P)+'</div>'}).join(''):'<p class="ps-vide-t">Rien de ce genre aujourd’hui : la vitrine change à minuit.</p>')+'</div>';
  return psSec('La Néo-Agora','Le marché des dieux : la vitrine change chaque jour à minuit, la même pour toute la Communauté.',une,'ps-sec-une',
      '<span class="ps-fin">'+psI('temps')+'Nouvelle vitrine dans <time data-ps-fin="'+A.fin+'">'+psRebours(A.fin)+'</time></span>')
    +psSec('Dans la vitrine','',seg+grille,'ps-sec-ag','<span class="ps-fin">'+psDr(P.dr)+'</span>');
}
function psAchatBtn(id,px,a,P){
  if(a||psPossede(P,id))return '<span class="ps-cs fait">'+psI('coche')+'À toi</span>';
  var peut=P.dr>=px;
  return '<button type="button" class="ps-b'+(peut?'':' off')+'" onclick="psAcheterClic(\''+id+'\',this)"'+(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(px-P.dr)+' deltas')+'"')+'>Acheter · '+psDr(px)+'</button>';
}
function psSegTouche(e){
  var g=e.currentTarget, L=[].slice.call(g.querySelectorAll('[role=radio]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;if(j<0)return;
  e.preventDefault();j=(j+L.length)%L.length;var id=g.id;L[j].click();
  requestAnimationFrame(function(){var g2=id?document.getElementById(id):document.querySelector('#ps .ps-seg');var b=g2&&g2.querySelectorAll('[role=radio]')[j];if(b)b.focus()});
}

/* ── La collection ── */
function psCollectionHTML(C){
  var P=C.P, moi=sfMoi();
  var seg='<div class="ps-seg" id="ps-col-seg" role="radiogroup" aria-label="Le genre d’objet" onkeydown="psSegTouche(event)">'+PS_TYPES.map(function(x){var on=PSU.col===x[0];
    var tous=Object.keys(PS_OBJ).filter(function(id){return PS_OBJ[id].t===x[0]}), a=tous.filter(function(id){return P.inv[id]}).length;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="PSU.col=\''+x[0]+'\';psOnglet(\'collection\')">'+x[2]+'<em>'+a+'/'+tous.length+'</em></button>'}).join('')+'</div>';
  var f=psFente(PSU.col), porte=P.eq[f];
  var ids=Object.keys(PS_OBJ).filter(function(id){return PS_OBJ[id].t===PSU.col}).sort(function(a,b){return (P.inv[b]?1:0)-(P.inv[a]?1:0)||PS_RARE[PS_OBJ[a].r].rang-PS_RARE[PS_OBJ[b].r].rang});
  var sans=PSU.col!=='cert'?'<div class="ps-ob sans'+(!porte?' porte':'')+'"><span class="ps-ob-ap">'+(PSU.col==='cadre'?'<span class="ps-ap ps-ap-cadre t-m">'+psAvMoi('l')+'</span>':'<span class="ps-ap-vide">'+psI('croix')+'</span>')+'</span>'
    +'<b>'+(PSU.col==='cadre'?'Sans cadre':PSU.col==='banniere'?'La bannière de départ':PSU.col==='titre'?'Sans titre':'Sans citation')+'</b>'
    +(!porte?'<span class="ps-cs fait">'+psI('coche')+'Porté</span>':'<button type="button" class="ps-b" onclick="psRetirerClic(\''+PSU.col+'\')">Choisir</button>')+'</div>':'';
  var grille='<div class="ps-obs">'+sans+ids.map(function(id){var o=PS_OBJ[id], a=!!P.inv[id], on=porte===id;
    return '<div class="ps-ob r-'+o.r+(a?' a':' non')+(on?' porte':'')+'"><span class="ps-ob-ap">'+psApercuHTML(id,'m')+(a?'':'<span class="ps-ob-v">'+psI('verrou')+'</span>')+'</span>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+'</span><b>'+esc(o.nom)+'</b>'
      +(a?(on?'<span class="ps-cs fait">'+psI('coche')+'Porté</span>':'<span class="ps-ob-a"><button type="button" class="ps-b" onclick="psPorterClic(\''+id+'\',this)">Porter</button>'
          +(!o.depart?'<button type="button" class="ps-lien" onclick="psVendreClic(\''+id+'\')" aria-label="Vendre '+esc(o.nom)+' pour '+psRemb(id)+' deltas">Vendre · '+psNb(psRemb(id))+'</button>':'')+'</span>')
        :'<em class="ps-ob-src">'+esc(psObjSource(id))+'</em>')+'</div>'}).join('')+'</div>';
  var tot=Object.keys(PS_OBJ).length, aT=Object.keys(P.inv).filter(function(id){return PS_OBJ[id]}).length;
  return '<div class="ps-col-g"><div class="ps-col-m">'
      +psSec('Ton trésor',psPl(aT,'objet')+' sur '+tot+' · ce que tu portes se voit partout dans la Communauté.',seg+grille,'ps-sec-col')
    +'</div><aside class="ps-col-c" aria-label="Ta carte, telle que la voient les autres">'+psCarteDe(moi,'ps-tc-col')+'<p class="ps-col-c-n">Ta carte, telle que la voient les autres traders.</p></aside></div>';
}

/* ── Les succès ── */
function psSuccesHTML(C){
  var L=psSucces()||[], tot=L.length*5, pris=L.reduce(function(a,e){return a+e.pris},0), att=L.reduce(function(a,e){return a+e.atteint},0);
  var proche=L.filter(function(e){return e.suiv}).sort(function(a,b){return b.p-a.p});
  var nx=proche[0];
  var med=function(e){return '<span class="ps-meds" aria-hidden="true">'+PS_PALIERS.map(function(r,i){return '<i class="'+(i<e.pris?'pris':i<e.atteint?'pret':'')+'">'+r+'</i>'}).join('')+'</span>'};
  var next=nx?'<div class="ps-nx"><span class="ps-nx-an">'+(typeof apAnneau==='function'?apAnneau(nx.p,{t:'neu',ep:8,w:96,c:'<span class="ps-tu g">'+psI(nx.s.ic)+'</span>',lib:Math.round(nx.p*100)+' %'}):'<span class="ps-tu g">'+psI(nx.s.ic)+'</span>')+'</span>'
    +'<span class="ps-nx-t"><span class="ps-sur">'+psI('eclat')+'Le prochain</span><b>'+esc(nx.s.t)+' '+PS_PALIERS[nx.atteint]+'</b>'
      +'<em>'+psNb(nx.v)+' / '+psNb(nx.suiv)+' '+esc(nx.s.u[1])+'</em><span class="ps-mo-r">'+psRecHTML({dr:PS_SUC_R.dr[nx.atteint],co:PS_SUC_R.co[nx.atteint]||''})+'</span></span></div>':'';
  var aussi=proche.slice(1,4).map(function(e){return '<li class="ps-df"><span class="ps-tu">'+psI(e.s.ic)+'</span><span class="ps-df-t"><b>'+esc(e.s.t+' '+PS_PALIERS[e.atteint])+'</b><span class="ps-df-p"><span class="ps-pg"><i style="--p:'+e.p.toFixed(3)+'"></i></span><em>'+psNb(e.v)+' / '+psNb(e.suiv)+'</em></span></span></li>'}).join('');
  var grille='<div class="ps-sucs">'+L.map(function(e){var s=e.s;
    return '<div class="ps-suc'+(e.pret?' pret':'')+(e.atteint===5?' fini':'')+'"><span class="ps-tu">'+psI(s.ic)+'</span>'
      +'<span class="ps-suc-t"><b>'+esc(s.t)+'</b><em>'+psNb(e.v)+' '+esc(e.v>1?s.u[1]:s.u[0])+'</em></span>'+med(e)
      +(e.suiv?'<span class="ps-pg"><i style="--p:'+e.p.toFixed(3)+'"></i></span><span class="ps-suc-n">Palier '+PS_PALIERS[e.atteint]+' à '+psNb(e.suiv)+'</span>':'<span class="ps-suc-n">'+psI('coche')+'Les cinq paliers</span>')
      +(e.pret?'<button type="button" class="ps-b ps-recl" onclick="psSucClic(\''+s.id+'\',this)">Réclamer '+PS_PALIERS[e.pris]+'</button>':'')
    +'</div>'}).join('')+'</div>';
  return '<div class="ps-suc-h"><div class="ps-suc-tot"><b>'+att+'<em> / '+tot+'</em></b><span>paliers atteints</span><span class="ps-pg"><i style="--p:'+(att/tot).toFixed(3)+'"></i></span>'
      +'<em class="ps-suc-tn">'+(att>pris?psPl(att-pris,'palier')+' à réclamer':'Tout est réclamé')+'</em></div>'+next
      +(aussi?'<div class="ps-aussi"><h4>Presque</h4><ul class="ps-dfl">'+aussi+'</ul></div>':'')+'</div>'
    +psSec('Tous les succès','Sur toute ton histoire : chaque palier donne des deltas, et un coffre dès le palier III.',grille,'ps-sec-suc');
}

/* ── L'activité (le Grand Livre) ── */
// Les mouvements déjà écrits gardent leur libellé d'origine : il se refait ici avec les noms d'aujourd'hui (les objets et
// les coffres par leur identifiant ; les anciens noms des coffres, des succès et des voies, ceux du mythe d'avant le
// 29 octobre 2026 et ceux du marché des 29 et 30 octobre, se traduisent).
var PS_TX_ANCIENS=[[/Coffre de bronze|Lot micro/g,'Coffre d’Hermès'],[/Coffre d’argent|Lot mini/g,'Coffre de Ploutos'],[/Coffre d’or|Lot standard/g,'Coffre de Midas'],
  [/Bloc institutionnel/g,'Coffre du Minotaure'],[/premier lot/g,'premier coffre'],[/ à l’Agora| à la Bourse/g,' à la Néo-Agora'],
  [/voie financée/g,'voie d’Ariane'],[/voie évaluation/g,'voie du trader']];
var PS_TX_SUC={'Main de fer':'L’Égide','L’oracle':'L’Oracle quant','Le plan de trading':'L’Oracle quant','La tablette':'Les tablettes de Cnossos',
  'Le journal':'Les tablettes de Cnossos','Vérifié':'L’œil d’Argus','La toison d’or':'Le toucher de Midas','Payday':'Le toucher de Midas',
  'Thésée':'Les Travaux d’Héraclès','Financé':'Les Travaux d’Héraclès','La plume':'La voix d’Hermès','L’analyste':'La voix d’Hermès',
  'L’agora':'Le Symposium','Le desk':'Le Symposium','Le meneur':'Le Colosse de Rhodes','Le leader':'Le Colosse de Rhodes','Le mentor':'Mentor',
  'Le fidèle':'Pénélope','Toujours à l’ouverture':'Pénélope','Chasseur de trésors':'L’Argonaute','Les exécutions':'L’Argonaute',
  'Le collectionneur':'Le trésor de Crésus','Le portefeuille':'Le trésor de Crésus','La constance':'Le fil d’Ariane'};
function psTxLib(t){
  var o=t.o&&psObjet(t.o), K=t.co&&PS_COFFRES[t.co];
  if(t.k==='porte'&&o)return o.nom+' porté';
  if(t.k==='vente'&&o)return o.nom+' vendu';
  if(t.k==='achat')return o?o.nom+' acheté à la Néo-Agora':K?K.nom+' acheté':String(t.l||'');
  if(t.k==='coffre'&&K)return K.nom+' ouvert';
  var l=String(t.l||'');PS_TX_ANCIENS.forEach(function(x){l=l.replace(x[0],x[1])});
  return l.replace(/^Succès : (.+) (I|II|III|IV|V)$/,function(m,n,p){return 'Succès : '+(PS_TX_SUC[n]||n)+' '+p});
}
function psActiviteHTML(C){
  var J=Object.keys(C.jours).sort().reverse().slice(0,30);
  var jours=J.length?'<ol class="ps-act">'+J.map(function(iso){
    var x=C.jours[iso], d=new Date(iso+'T12:00:00');
    var page='<span class="ap-date" aria-hidden="true"><em>'+d.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')+'</em><b>'+d.getDate()+'</b><i>'+d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+'</i></span>';
    var det=Object.keys(x.det).sort(function(a,b){return x.det[b].g-x.det[a].g}).map(function(k){var S=PS_SRC[k];return '<span class="ps-act-c">'+psI(S.ic)+esc(S.l)+(x.det[k].n>1&&k!=='b'?' ×'+x.det[k].n:'')+'<b>+'+psNb(x.det[k].g)+'</b></span>'}).join('');
    return '<li>'+page+'<span class="ps-act-t"><b>+'+psNb(x.g)+' alpha</b><span class="ps-act-l">'+det+'</span></span></li>';
  }).join('')+'</ol>':'<p class="ps-vide-t">Ton alpha de la saison s’écrira ici, jour après jour.</p>';
  var tx=C.P.tx.slice(0,40).map(function(t){
    var ic=t.co?psCoffreVisuel(t.co,'xs'):t.o?'<i class="ps-rd g" style="--c:'+psRareC(t.o)+'"></i>':psI(t.dr<0?'agora':'eclat');
    var v=(t.dr?'<b class="'+(t.dr<0?'moins':'')+'">'+(t.dr>0?'+':'−')+psNb(Math.abs(t.dr))+'</b>'+psI('drachme'):'')+(t.g?'<b>+'+psNb(t.g)+' alpha</b>':'');
    return '<li><span class="ps-tu">'+ic+'</span><span class="ps-tx-t"><b>'+esc(psTxLib(t))+'</b><em>'+(t.o&&psObjet(t.o)?esc((t.db?'Déjà à toi : ':'')+psObjet(t.o).nom+' · '+psRareNom(t.o)):'')+(t.ts&&typeof sfTemps==='function'?(t.o?' · ':'')+esc(sfTemps(t.ts)):'')+'</em></span><span class="ps-tx-v">'+v+'</span></li>';
  }).join('');
  return psSec('Ton alpha, jour par jour','La saison '+esc(C.S.nom)+', du plus récent.',jours,'ps-sec-act')
    +psSec('Tes mouvements','Le Grand Livre : les récompenses, les coffres, la Néo-Agora.',tx?'<ul class="ps-tx">'+tx+'</ul>':'<p class="ps-vide-t">Rien encore.</p>','ps-sec-tx');
}

/* ═══ LES GESTES ═══ */
function psToast(o){
  var el=document.getElementById('ps-toast');
  if(!el){el=document.createElement('div');el.id='ps-toast';el.className='ps-toast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.setAttribute('data-casse','non');document.body.appendChild(el)}
  el.innerHTML=(o.ap?'<span class="ps-toast-ap">'+o.ap+'</span>':'')+'<span class="ps-toast-t"><b>'+esc(o.t||'')+'</b>'+(o.b?'<span>'+o.b+'</span>':'')+'</span>';
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},o.ms||2800);
}
function psResultatTxt(r){
  if(!r)return '';
  var p=[];if(r.g)p.push('+'+psNb(r.g)+' alpha');if(r.dr)p.push('+'+psNb(r.dr)+' deltas'+(r.doublon?' (déjà à toi)':''));
  if(r.co)p.push(PS_COFFRES[r.co].nom);if(r.o)p.push(psObjet(r.o).nom);
  if(r.bonus){var b=psResultatTxt(r.bonus);if(b)p.push(b)}
  return p.join(' · ');
}
function psApresGeste(focusSel){
  var av=psCalc().N.n;
  psMajVue(true);
  if(focusSel){var f=document.querySelector(focusSel);if(f)f.focus({preventScroll:true})}
  return av;
}
function psFocusSuivant(){var b=document.querySelector('#ps-corps button.ps-recl');if(b)b.focus({preventScroll:true});else{var t=document.getElementById('ps-t-'+PSU.onglet);if(t)t.focus({preventScroll:true})}}
function psReclamerClic(n,v){
  var r=psReclamer(n,v);if(!r)return;
  psToast({t:'Niveau '+n+(v==='b'?' · voie d’Ariane':''),b:esc(psResultatTxt(r)),ap:r.o?psApercuHTML(r.o,'s'):r.co?psCoffreVisuel(r.co,'s'):psI('drachme')});
  psFocusSuivant();
}
function psDefiClic(q,id){
  var r=psDefiReclamer(q,id);if(!r)return;
  psToast({t:'Défi relevé',b:esc(psResultatTxt(r)),ap:psI('defis')});
  psFocusSuivant();
}
// Réclamer depuis la récolte d'alpha : le focus reste dans la récolte (le suivant à réclamer, sinon « Tous les défis »).
function psRkClic(q,id){
  var r=psDefiReclamer(q,id);if(!r)return;
  psToast({t:q==='pp'?'Premier pas':'Défi relevé',b:esc(psResultatTxt(r)),ap:psI('defis')});
  var b=document.querySelector('#ps-corps .ps-rk-l button.ps-recl')||document.querySelector('#ps-corps .ps-rk-pied .ps-lien');
  if(b)b.focus({preventScroll:true});else psFocusSuivant();
}
function psSucClic(id){
  var r=psSucReclamer(id);if(!r)return;
  var s=PS_SUC.find(function(x){return x.id===id});
  psToast({t:'Succès : '+(s?s.t:''),b:esc(psResultatTxt(r)),ap:psI(s?s.ic:'trophee')});
  psFocusSuivant();
}
function psToutClic(){
  var av=psCalc().N.n, B=psToutReclamer();if(!B||!B.n)return;
  var p=[];if(B.g)p.push('+'+psNb(B.g)+' alpha');if(B.dr)p.push('+'+psNb(B.dr)+' deltas');
  Object.keys(B.co).forEach(function(k){p.push(B.co[k]+' × '+PS_COFFRES[k].nom)});
  if(B.o.length)p.push(psPl(B.o.length,'objet'));
  psToast({t:psPl(B.n,'récompense')+' '+(B.n>1?'réclamées':'réclamée'),b:esc(p.join(' · ')),ap:psI('eclat'),ms:3600});
  var ap=psCalc().N.n;if(ap>av)setTimeout(function(){psToast({t:'Niveau '+ap,b:'Ton alpha t’a fait monter : '+(ap-av>1?(ap-av)+' niveaux':'un niveau')+' de plus.',ap:'<span class="ps-em l-'+psLigue(ap).id+' t-s"><b>'+ap+'</b></span>'})},3700);
}
function psAcheterCoffreClic(t,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=psCoffreAcheter(t);if(r.err)return;
  psToast({t:PS_COFFRES[t].nom,b:'Dans tes coffres : ouvre-le quand tu veux.',ap:psCoffreVisuel(t,'s')});
}
function psAcheterClic(id,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=psAcheter(id);if(r.err)return;
  var o=psObjet(id);
  psToast({t:o.nom,b:'À toi · porte-le depuis ton trésor.',ap:psApercuHTML(id,'s')});
}
function psPorterClic(id){if(psEquiper(id)){var o=psObjet(id);psToast({t:o.nom,b:'Tu le portes maintenant, partout dans la Communauté.',ap:psApercuHTML(id,'s')})}}
function psRetirerClic(type){psRetirer(type)}
async function psVendreClic(id){
  var o=psObjet(id);if(!o)return;
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Vendre '+o.nom+' ?',texte:'Tu reçois '+psNb(psRemb(id))+' deltas. Pour le retrouver, il faudra le regagner.',ok:'Vendre',annuler:'Garder'}):true;
  if(!ok)return;
  var r=psVendre(id);
  if(r.err==='porte'){if(typeof jdAlerte==='function')jdAlerte({titre:'Tu le portes',texte:'Choisis un autre objet avant de vendre celui-ci.',type:'info'});return}
  if(r.ok)psToast({t:o.nom+' vendu',b:'+'+psNb(r.dr)+' deltas',ap:psI('drachme')});
}
// Aller faire un défi.
function psAller(k){
  var h=function(t){if(typeof socOnglet==='function')socOnglet(t)};
  if(k==='eq'){if(typeof ouvrirRituel==='function')ouvrirRituel();return}
  if(k==='dsc'){if(typeof switchView==='function')switchView('risk');return}
  if(k==='pub'){if(typeof cmxPublier==='function'&&typeof CMX!=='undefined'&&CMX.on)cmxPublier();else{h('fil');setTimeout(function(){var t=document.getElementById('sf-ta');if(t)t.focus()},120)}return}
  if(k==='fil'||k==='explorer'){h(k);return}
  if(k==='presence'){h('classement');if(typeof ccPresOuvrir==='function')setTimeout(ccPresOuvrir,80);return}
  if(k==='photo'){if(typeof spEditer==='function')spEditer();else if(typeof openSettings==='function')openSettings();return}
  if(k==='cert'){if(typeof switchView==='function')switchView('payout');return}
  if(k==='tvx'){if(typeof openSettings==='function')openSettings();return}
  if(k==='coffres'||k==='collection'){psOnglet(k);return}
}

/* ═══ OUVRIR UN COFFRE ═══
   En 3D (pass-3d.js, 30 octobre 2026) : le coffre tombe, tremble, la lumière fuit, il s'ouvre dans une colonne de lumière, une
   relique monte et la carte de l'objet prend sa place ; un clic passe au résultat. Sans WebGL ou sans three, ou en mouvement
   réduit, l'ouverture d'avant : la page s'assombrit, le coffre se pose, son couvercle se lève, une lumière à la couleur de la
   rareté, l'objet monte et se retourne. Puis sa rareté, son nom, « Nouveau » ou ce qu'il rapporte en deltas. Ni confettis,
   ni son. Échap ferme. */
function psOuvrirClic(t,b){
  var r=psCoffreOuvrir(t);if(!r)return;
  PSU.ouvAvant=b||document.activeElement;
  var ov=document.getElementById('ps-ouv');
  if(!ov){ov=document.createElement('div');ov.id='ps-ouv';ov.className='ps-ouv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','ps-ouv-t');ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('mousedown',function(e){
      if(e.target.closest&&e.target.closest('.ps-ouv-a'))return;
      if(psOuvPasser())return;
      if(e.target===ov||e.target.classList.contains('ps3-cv'))psOuvFermer();
    })}
  var o=psObjet(r.o), R=PS_RARE[o.r], P=psEtat(), reste=Number(P.co[t])||0, porter=!r.doublon&&o.t!=='cert';
  ov.style.setProperty('--rc',R.c);
  ov.innerHTML='<div class="ps-ouv-b r-'+o.r+'">'
    +'<div class="ps-ouv-sc" aria-hidden="true"><span class="ps-ouv-lum"></span><span class="ps-ouv-cof">'+psCoffreSVG(t,'l')+'</span>'
      +'<span class="ps-ouv-obj"><span class="ps-ouv-dos"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><span class="ps-ouv-face">'+psApercuHTML(r.o,'l')+'</span></span></div>'
    +'<div class="ps-ouv-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+' · '+PS_TYPE_NOM[o.t]+'</span>'
      +'<h2 id="ps-ouv-t">'+esc(o.nom)+'</h2>'
      +'<p>'+(r.doublon?'Déjà dans ton trésor : il devient <b>'+psNb(r.dr)+' deltas</b>.':'<b>Nouveau</b> dans ton trésor.')+'</p></div>'
    +'<div class="ps-ouv-a">'
      +(porter?'<button type="button" class="ps-b ps-or" onclick="psPorterClic(\''+r.o+'\');psOuvFermer()">Le porter</button>':'')
      +(reste?'<button type="button" class="ps-b" onclick="psOuvFermer(true);psOuvrirClic(\''+t+'\')">Ouvrir un autre · '+reste+'</button>':'')
      +'<button type="button" class="ps-b" onclick="psOuvFermer()">Fermer</button></div>'
  +'</div>';
  document.documentElement.classList.add('ps-ouv-on');
  var to=document.getElementById('ps-toast');if(to)to.classList.remove('on');
  ov.classList.remove('on','joue','p3d','p3d-vite','p3d-att');void ov.offsetWidth;ov.classList.add('on');
  var cle=PSU.ouvN=(PSU.ouvN||0)+1;
  var lancer=function(){
    if(PSU.ouvN!==cle||!ov.classList.contains('on'))return;
    ov.classList.remove('p3d-att');
    var A=!psCalmeU()&&typeof ps3Jouer==='function'?ps3Jouer(ov,t,o,R,r):null;
    if(A){ov.classList.add('p3d');ov.style.setProperty('--p3-rev',A.rev.toFixed(2)+'s');ov.style.setProperty('--p3-txt',A.txt.toFixed(2)+'s')}
    if(!psCalmeU())ov.classList.add('joue');
    psOuvFocus(psCalmeU()?0:A?A.txt*1000+200:1500);
  };
  // three se charge encore (la première ouverture) : la fenêtre attend 1,2 s au plus, puis l'ouverture d'avant.
  var ch=!psCalmeU()&&typeof ps3Prechauffer==='function'&&!PS3.pret?ps3Prechauffer():null;
  if(ch){ov.classList.add('p3d-att');var fait=false, go=function(){if(fait)return;fait=true;lancer()};ch.then(go,go);setTimeout(go,1200)}
  else lancer();
  var vif=document.getElementById('ps-vif');if(!vif){vif=document.createElement('div');vif.id='ps-vif';vif.className='cm-sr';vif.setAttribute('aria-live','polite');document.body.appendChild(vif)}
  vif.textContent=PS_COFFRES[t].nom+' ouvert : '+o.nom+', '+R.nom+(r.doublon?', déjà à toi, '+r.dr+' deltas':', nouveau');
}
function psOuvFocus(ms){
  var ov=document.getElementById('ps-ouv');clearTimeout(PSU.ouvF);
  PSU.ouvF=setTimeout(function(){var f=ov&&ov.classList.contains('on')&&ov.querySelector('.ps-ouv-a .ps-b');if(f&&!ov.contains(document.activeElement))f.focus({preventScroll:true})},ms);
}
// Un clic (ou Entrée, Espace) pendant la scène 3D : on passe au résultat.
function psOuvPasser(){
  var ov=document.getElementById('ps-ouv');if(!ov||!ov.classList.contains('p3d')||typeof ps3Passer!=='function')return false;
  var v=ps3Passer();if(!v)return false;if(v.rien)return true;
  ov.classList.add('p3d-vite');psOuvFocus(v.txt*1000+200);
  return true;
}
function psOuvFermer(enchaine){
  var ov=document.getElementById('ps-ouv');if(!ov)return;
  if(typeof ps3Arreter==='function')ps3Arreter();
  clearTimeout(PSU.ouvF);PSU.ouvN=(PSU.ouvN||0)+1;
  ov.classList.remove('on','joue','p3d','p3d-vite','p3d-att');
  if(!enchaine){document.documentElement.classList.remove('ps-ouv-on');var b=PSU.ouvAvant;if(b&&b.isConnected)b.focus({preventScroll:true});else psFocusSuivant()}
}
document.addEventListener('keydown',function(e){
  var ov=document.getElementById('ps-ouv');
  if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();psOuvFermer();return}
  if((e.key==='Enter'||e.key===' ')&&!ov.contains(document.activeElement)&&psOuvPasser()){e.preventDefault();return}
  if(e.key==='Tab'){var L=[].slice.call(ov.querySelectorAll('button'));if(!L.length)return;var i=L.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&i===L.length-1){e.preventDefault();L[0].focus()}}
},true);

/* ═══ LA VUE QUI SUIT : la page, la capsule de la barre, la pastille de la rubrique ═══ */
function psMajVue(){
  psChipMaj();
  psTabBadge();
  if(typeof currentView==='undefined'||currentView!=='commu'||typeof soc==='undefined'||soc.onglet!=='pass')return;
  var p=document.getElementById('ps');if(!p)return;
  // Une saisie en cours (rien ici) ou une fenêtre ouverte : on attend.
  var C=psCalc();if(!C)return;
  var y=window.scrollY, foc=document.activeElement, fid=foc&&foc.id, sel=null;
  // un champ où l'on écrit (la clé, les champs de l'admin) : refait, il reprend aussi son curseur (sinon il revenait au début)
  try{if(foc&&typeof foc.selectionStart==='number')sel=[foc.selectionStart,foc.selectionEnd,foc.selectionDirection||'none']}catch(e){}
  var s=document.getElementById('ps-salle');if(s){var h=psHeroHTML(C);if(s.dataset.h!==h){s.innerHTML=h;s.dataset.h=h}}
  var q=document.getElementById('ps-plq');if(q){var hq=psPlaqueHTML(C);if(q.dataset.h!==hq){q.innerHTML=hq;q.dataset.h=hq}}
  var t=document.getElementById('ps-tabs');if(t)t.innerHTML=psTabsHTML();
  var c=document.getElementById('ps-corps');if(c){var hc=psCorpsHTML(C);if(c.dataset.h!==hc){c.innerHTML=hc;c.dataset.h=hc;psPisteCaler(false);psCofApres()}}
  psCompteurs(false);
  if(fid){var f=document.getElementById(fid);if(f&&f!==document.activeElement){f.focus({preventScroll:true});if(sel&&f.setSelectionRange)try{f.setSelectionRange(sel[0],sel[1],sel[2])}catch(e){}}}
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);
}
// Les chiffres qui comptent à l'arrivée (le niveau, l'alpha, les deltas), et les deltas quand ils changent.
function psCompteurs(neuf){
  if(psCalmeU())return;
  document.querySelectorAll('#ps [data-ps-dr]').forEach(function(el){
    var v=Number(el.dataset.psDr)||0, av=PSU.drVu;PSU.drVu=v;
    if(av==null||av===v)return;psCompterEl(el,av,v);
  });
  if(!neuf)return;
  document.querySelectorAll('#ps .ps-xp [data-ps-n]').forEach(function(el){psCompterEl(el,0,Number(el.dataset.psN)||0)});
}
function psCompterEl(el,de,a){
  var t0=performance.now(),D=900;
  (function f(t){var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=psNb(de+(a-de)*e);if(k<1)requestAnimationFrame(f)})(t0);
}
function psTicDemarrer(){if(PSU.tic)return;PSU.tic=setInterval(psTicMaj,1000)}
function psTicMaj(){
  if(typeof currentView==='undefined'||currentView!=='commu'||soc.onglet!=='pass'||!document.getElementById('ps')){clearInterval(PSU.tic);PSU.tic=0;psCofQuitter();return}
  document.querySelectorAll('#ps time[data-ps-fin]').forEach(function(el){var k=el.dataset.psFin;if(k==='saison')return;el.textContent=psRebours(k)});
  // minuit : les défis et la vitrine changent
  if(PSU.jour&&PSU.jour!==psAuj()){PSU.jour=psAuj();PS.memo=null;psMajVue()}PSU.jour=psAuj();
}
// La capsule du Pass dans la barre de la Communauté (plein écran) : le sceau, l'alpha vers le niveau suivant, ce qui attend.
function psChipMaj(){
  var b=document.getElementById('cmx-b-pass');if(!b||!psPeut())return;
  var C=psCalc();if(!C)return;var R=psAReclamer();
  // Ton niveau dans l'anneau de l'alpha, et tes deltas (comme l'en-tête du Prop Pass) ; le nombre à réclamer est sur l'onglet.
  var h='<span class="ps-chip-an" style="--p:'+C.N.p.toFixed(3)+';--c:'+C.L.c+'" aria-hidden="true"><b>'+C.N.n+'</b></span><span class="ps-chip-t">'+psI('drachme')+'<b>'+psNb(C.P.dr)+'</b></span>'+(R.n?'<i class="ps-chip-p" aria-hidden="true"></i>':'');
  if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}
  b.setAttribute('aria-label','Le Pass : niveau '+C.N.n+', ligue '+C.L.nom+', '+psPl(C.P.dr,'delta')+(R.n?', '+psPl(R.n,'récompense')+' à réclamer':''));
  b.setAttribute('data-tip','Le Pass · niveau '+C.N.n+' · '+psPl(C.P.dr,'delta'));
  b.classList.toggle('on',typeof soc!=='undefined'&&soc.onglet==='pass');
}
function psTabBadge(){
  var b=document.querySelector('#cm-tabs button[data-t="pass"]');if(!b||!psPeut())return;
  var R=psAReclamer(), em=b.querySelector('.cm-tab-n');
  if(em){em.textContent=R.n?(R.n>9?'9+':String(R.n)):'';em.hidden=!R.n}
  b.setAttribute('aria-label','Le Pass'+(R.n?', '+psPl(R.n,'récompense')+' à réclamer':''));
}

/* ═══ L'ENTRÉE DANS LA COMMUNAUTÉ ═══ */
(function(){
  // La capsule dans la barre de la Communauté en plein écran (avant la recherche).
  if(typeof cmxMonter==='function'){var bM=cmxMonter;cmxMonter=function(){
    var r=bM.apply(this,arguments);
    try{var d=document.querySelector('#cmx-barre .cmx-d'), q=document.getElementById('cmx-b-rech');
      if(d&&!document.getElementById('cmx-b-pass')){var b=document.createElement('button');b.type='button';b.id='cmx-b-pass';b.className='cmx-pass';b.setAttribute('data-tip','Le Pass');b.onclick=function(){psOuvrir()};d.insertBefore(b,q||d.firstChild);psChipMaj()}}catch(e){}
    return r}}
  // La pastille de la rubrique et la capsule suivent chaque rendu de la Communauté.
  if(typeof cmTabsMaj==='function'){var bT=cmTabsMaj;cmTabsMaj=function(){var r=bT.apply(this,arguments);try{psTabBadge();psChipMaj()}catch(e){}return r}}
  // La Communauté entre en plein écran ou en sort (sa barre remplace celle de l'app) : la barre du Pass se recale dessous.
  ['cmxEntrer','cmxSortir'].forEach(function(f){var b=window[f];if(typeof b!=='function')return;
    window[f]=function(){var r=b.apply(this,arguments);try{if(document.getElementById('ps')&&psCmxH())psPlqSuivre()}catch(e){}return r}});
  // Une notification du Pass (le niveau qui monte) : ce qu'elle dit, où elle mène.
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='pass'){var L=psLigue(x.n||1);return {t:'Niveau '+(x.n||''),b:'Tu passes au <b>niveau '+(x.n||'')+'</b> de la saison '+esc(psSaison().nom)+' (ligue '+L.nom+'). Tes récompenses t’attendent dans le Pass.',a:['pass']}}
    return bC.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bA=notifAller;notifAller=function(type){if(type==='pass'){if(typeof notifFermer==='function')notifFermer();psOuvrir('saison');return}return bA.apply(this,arguments)}}
  // Mon profil (la Communauté) : la carte de trader, à côté de l'Aperçu.
})();
