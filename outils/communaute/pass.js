/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LA PAGE (outils/communaute/pass.js, avec pass.css ; préfixe ps, état PSU)
   La sixième rubrique de la Communauté, « Le Pass » (et sa capsule dans la barre de la Communauté en plein écran), dans un
   univers de trading et de finance depuis le 29 octobre 2026 (« adapter ça au trading… orienté trading et finance ») :
   · en tête, le bandeau des cotes de la Communauté (chaque trader coté cette saison, son cours et sa variation du jour,
     qui défile), ta carte de trader en fiche de cotation (ton symbole « $PSEUDO », ton cours en points, sa variation, la
     courbe de tes 30 jours ; à télécharger, à partager) et la saison : le niveau dans son emblème, la ligue (Micro cap →
     Blue chip), les points vers le niveau suivant, ceux du jour et de la semaine, ta constance, tes ticks, et « Tout
     réclamer » (la seule action principale) ;
   · sept onglets : Saison (la piste à deux voies — évaluation et financée —, de 1 à 100, et les grandes récompenses),
     Défis (du jour, de la semaine, du mois, les premiers pas), Lots (les ouvrir — un ordre qui s'exécute —, les acheter),
     Bourse (l'indice, l'opportunité du jour, la sélection à la cote), Portefeuille (sa valeur à la cote, porter, vendre au
     prix acheteur), Succès (les échelles) et Historique (la courbe de la saison, les points jour par jour, tes mouvements).
   Rien de natif, aucun title ; les chiffres comptent à l'arrivée, rien ne bouge en mouvement réduit ; pas de confettis.
   ══════════════════════════════════════════════════════════════════════ */
var PSU={onglet:'saison',col:'cadre',ag:'tout',tic:0,ouv:null,pisteX:null,arr:true,ppOuv:false};
// Les identifiants d'autrefois restent (coffres, agora, collection, activite) : seuls les noms changent.
var PS_ONGLETS=[['saison','Saison','piste'],['defis','Défis','defis'],['coffres','Lots','coffre'],['agora','Bourse','agora'],['collection','Portefeuille','collection'],['succes','Succès','trophee'],['activite','Historique','activite']];
var PS_SF={soleil:'sun_max',discipline:'checkmark_shield',etoile:'star_fill',equation:'function',journal:'square_pencil',verifie:'checkmark_seal',
  payout:'money_dollar_circle',chal:'flag',plume:'square_pencil',bulle:'chat_bubble',coeur:'heart_fill',sondage:'chart_bar',suivre:'person_badge_plus',
  abonne:'person_2',trophee:'rosette',coffre:'doc_text',collection:'briefcase',profil:'person_crop_circle',photo:'camera',cadre:'person_crop_circle',
  agora:'graph_square',piste:'arrow_up_right',defis:'scope',activite:'chart_bar_square',verrou:'lock',coche:'checkmark',droite:'chevron_right',gauche:'chevron_left',
  partager:'square_arrow_up',telecharger:'arrow_down_to_line',temps:'timer',flamme:'flame',podium:'chart_bar',eclat:'sparkles',fil:'checkmark_shield',croix:'xmark'};
function psI(n,cls){
  if(n==='arobase')return '<svg class="ps-ic ps-ic-tr'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm0 0v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/></svg>';
  // Le tick, la monnaie du Pass : un jeton d'argent frappé d'une marche de cotation.
  if(n==='drachme')return '<svg class="ps-ic ps-dr-ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="#D1D1D6"/><circle cx="12" cy="12" r="7" fill="none" stroke="#8E8E93" stroke-width="1.2"/><path d="M7.4 15.4h3.1v-3.2h3v-3.4h3.1" fill="none" stroke="#1C1C1E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var s=PS_SF[n];
  if(s&&typeof jdSF==='function')return jdSF(s,'ps-ic'+(cls?' '+cls:''));
  return typeof cmI==='function'?cmI(n):'';
}
function psCalmeU(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function psPl(n,s,p){return psNb(n)+' '+(Math.abs(n)>1?(p||s+'s'):s)}
function psDr(n,cls){return '<span class="ps-dr'+(cls?' '+cls:'')+'">'+psI('drachme')+'<b>'+psNb(n)+'</b></span>'}
function psGl(n){return '<span class="ps-gl"><b>+'+psNb(n)+'</b> pts</span>'}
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
    +'<nav class="ps-tabs" id="ps-tabs" role="tablist" aria-label="Le Pass" onkeydown="psTabsTouche(event)">'+psTabsHTML()+'</nav>'
    +'<div class="ps-corps" id="ps-corps" role="tabpanel" aria-labelledby="ps-t-'+PSU.onglet+'">'+psCorpsHTML(C)+'</div>'
  +'</div>';
  psApres(neuf);
  PSU.arr=false;
}
function psApres(neuf){
  psPisteCaler(neuf);
  psCompteurs(neuf);
  psTicDemarrer();
  psChipMaj();
}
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
    psPisteCaler(true);psTicMaj();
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

/* ═══ EN TÊTE : le bandeau des cotes, ta carte de trader et ta saison ═══ */
function psHeroHTML(C){
  var S=C.S, N=C.N, L=C.L, Ls=psLigueSuiv(N.n), R=psAReclamer(), moi=typeof sfMoi==='function'?sfMoi():'';
  var rang=psRangSemaine(C);
  return '<b class="ps-mot" aria-hidden="true" style="--n:'+S.mot.length+'">'+esc(S.mot)+'</b>'
    +psTapeHTML(C)
    +'<div class="ps-h-g">'+psCarteDe(moi,'ps-tc-moi')
      +'<div class="ps-tc-act"><button type="button" class="ps-b" onclick="psCartePartager()">'+psI('partager')+'<span>Partager ma carte</span></button>'
      +'<button type="button" class="ps-b ps-rond" aria-label="Télécharger ma carte en image" data-tip="Télécharger ma carte en image" onclick="psCarteTelecharger()">'+psI('telecharger')+'</button></div></div>'
    +'<div class="ps-h-d">'
      +'<span class="ps-sur">'+psI('piste')+'Saison '+S.n+' · '+esc(S.nom)+'<time data-ps-fin="saison">'+esc(psJoursTxt(S))+'</time></span>'
      +'<div class="ps-niv">'
        +'<span class="ps-em l-'+L.id+'" aria-hidden="true"><b data-ps-n="'+N.n+'">'+N.n+'</b></span>'
        +'<span class="ps-niv-t"><h2>Niveau <span data-ps-n="'+N.n+'">'+N.n+'</span></h2>'
          +'<span class="ps-lg"><i style="--c:'+L.c+'"></i>Ligue '+L.nom+(Ls?'<em> · ligue '+Ls.nom+' au niveau '+Ls.de+'</em>':'')+'</span></span>'
      +'</div>'
      +'<div class="ps-xp" style="--c:'+L.c+'"><span class="ps-xp-l"><b data-ps-n="'+N.g+'">'+psNb(N.g)+'</b> points de la saison</span>'
        +'<span class="ps-xp-r">'+(N.max?'Niveau maximal':psNb(N.reste)+' avant le niveau '+(N.n+1))+'</span>'
        +'<span class="ps-xp-p" role="progressbar" aria-label="Vers le niveau '+(N.n+1)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(N.p*100)+'"><i style="--p:'+N.p.toFixed(4)+'"></i></span></div>'
      +'<div class="ps-ks">'
        +psK('soleil','Aujourd’hui','+'+psNb(C.jour.g),'Les points gagnés aujourd’hui')
        +psK('flamme','Cette semaine','+'+psNb(C.sem.g),(rang?'Tu es '+rang.txt+' de la semaine au classement de la saison':'Les points de la semaine, depuis lundi'),rang?'psRangVoir()':'')
        +psK('fil','Constance',psNb(C.fils),'Tes bilans de Discipline de la saison : la voie financée les demande, comme la règle de constance d’une prop firm')
        +'<span class="ps-k ps-k-dr" data-tip="Les ticks : la monnaie du Pass, pour les lots et la Bourse">'+psI('drachme')+'<span><b data-ps-dr="'+C.P.dr+'">'+psNb(C.P.dr)+'</b><em>Ticks</em></span></span>'
      +'</div>'
      +(R.n?'<div class="ps-rec"><span class="ps-rec-t"><b>'+psPl(R.n,'récompense')+'</b> '+(R.n>1?'t’attendent':'t’attend')+'</span>'
          +'<button type="button" class="ps-b ps-or" onclick="psToutClic()">'+psI('eclat')+'<span>Tout réclamer</span></button></div>'
        :'<div class="ps-rec vide"><span class="ps-rec-t">'+psI('coche')+'Tout est réclamé · la prochaine récompense au niveau '+Math.min(PS_NMAX,N.n+1)+'</span></div>')
    +'</div>';
}
// Le bandeau des cotes : les traders de la Communauté cotés cette saison (toi compris), leur symbole, leur cours et leur
// variation du jour, qui défile comme un ruban de Bourse (il s'arrête au survol et au focus ; immobile en mouvement
// réduit, il défile alors à la main). Un clic ouvre le profil. Rien sans un autre trader coté.
function psTapeL(C){
  var L=(typeof soc!=='undefined'&&soc.public)||[], moi=typeof sfMoi==='function'?sfMoi():'', out=[];
  L.forEach(function(u){if(!u||!u.uid||u.uid===moi||u.prive||!u.pass)return;var p=psLirePublic(u.pass);if(!p||!p.n)return;
    out.push({uid:u.uid,nom:(typeof sf!=='undefined'&&sf.noms&&sf.noms[u.uid])||u.pseudo||'Trader',g:p.g,d:p.d,c:psLigue(p.n).c})});
  if(!out.length)return [];
  var P=typeof socProfil==='function'?socProfil():{};
  out.push({uid:moi,nom:P.pseudo||'Toi',g:C.g,d:C.jour.g,c:C.L.c,moi:1});
  return out.sort(function(a,b){return b.g-a.g}).slice(0,24);
}
function psTapePct(g,d){d=Math.max(0,Number(d)||0);var av=(Number(g)||0)-d;if(!d)return '0 %';if(av<=0)return '+'+psNb(d);return '+'+(d/av*100).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %'}
function psTapeHTML(C){
  var L=psTapeL(C);if(!L.length)return '';
  var it=function(x,cache){return '<button type="button" class="ps-tp-i'+(x.moi?' moi':'')+'"'+(cache?' tabindex="-1" aria-hidden="true"':'')
    +' aria-label="'+esc((x.moi?'Toi':x.nom)+' : '+psNb(x.g)+' points, '+(x.d>0?'plus '+psNb(x.d)+' aujourd’hui':'inchangé aujourd’hui'))+'" onclick="psTapeVoir(\''+esc(x.uid)+'\')">'
    +'<i style="--c:'+x.c+'" aria-hidden="true"></i><b>$'+esc(psTicker(x.nom))+'</b><span>'+psNb(x.g)+'</span><em class="'+(x.d>0?'hausse':'egal')+'">'+(x.d>0?'▲ ':'')+psTapePct(x.g,x.d)+'</em></button>'};
  var a=L.map(function(x){return it(x)}).join(''), b=L.map(function(x){return it(x,1)}).join('');
  return '<div class="ps-tape" role="group" aria-label="La cote de la Communauté : les traders cotés cette saison" style="--n:'+L.length+'">'
    +'<span class="ps-tp-t" aria-hidden="true">'+psI('agora')+'Cote</span><div class="ps-tp-v"><div class="ps-tp-r">'+a+b+'</div></div></div>';
}
function psTapeVoir(uid){if(typeof sfProfil==='function'&&uid)sfProfil(uid)}
function psK(ic,l,v,tip,clic){
  return '<'+(clic?'button type="button" onclick="'+clic+'"':'span')+' class="ps-k" data-tip="'+esc(tip)+'">'+psI(ic)+'<span><b>'+v+'</b><em>'+esc(l)+'</em></span></'+(clic?'button':'span')+'>';
}
function psJoursTxt(S){var n=psJoursRestants(S);return n>1?'encore '+n+' jours':n===1?'dernier jour':'terminée'}
// Ta place au classement de la saison, cette semaine (des profils publics de la saison).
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
    +'<div class="ps-pl" aria-hidden="true"><span class="ps-pl-v a">'+psI('piste')+'<b>Voie évaluation</b><em>Chaque niveau</em></span>'
      +'<span class="ps-pl-v b">'+psI('fil')+'<b>Voie financée</b><em>'+psPl(C.fils,'bilan')+' de Discipline</em></span></div>'
    +'<div class="ps-pv"><button type="button" class="ps-b ps-rond ps-pg" aria-label="Niveaux précédents" onclick="psPisteDefiler(-1)">'+psI('gauche')+'</button>'
      +'<div class="ps-piste" id="ps-piste" role="list" tabindex="0" aria-label="La piste de la saison, du niveau 1 au niveau 100" onscroll="psPisteBords(this)" onkeydown="psPisteTouche(event)" style="--p:'+p.toFixed(4)+'">'
        +'<span class="ps-rail" aria-hidden="true"><i></i></span>'+cols+'</div>'
      +'<button type="button" class="ps-b ps-rond ps-pd" aria-label="Niveaux suivants" onclick="psPisteDefiler(1)">'+psI('droite')+'</button></div>'
    +'<div class="ps-p-bas"><button type="button" class="ps-lien" onclick="psPisteCaler(true,true)">'+psI('piste')+'Revenir à mon niveau</button>'
      +'<span class="ps-p-note">'+psI('fil')+'Comme chez une prop firm, la voie financée s’ouvre à la constance : '+psFilRequis(10)+' bilans de Discipline dans la saison pour le niveau 10, '+psFilRequis(50)+' pour le 50.</span></div>'
  +'</div>';
  return psSec('La piste de la saison','Monte de niveau avec tes points : chaque niveau a sa récompense, et la voie financée la sienne.',piste,'ps-sec-piste')
    +psSec('Les grandes récompenses','Seulement sur la piste de la saison '+esc(C.S.nom)+'.',psGrandesHTML(C),'ps-sec-gr')
    +psSec('D’où viennent tes points','Rien ne demande de trader ni de gagner : ta cote monte avec tes habitudes.',psSourcesHTML(),'ps-sec-src');
}
function psColHTML(C,n){
  var etat=n<C.N.n?'passe':n===C.N.n?'ici':'loin';
  return '<div class="ps-col '+etat+'" role="listitem" data-n="'+n+'" aria-label="Niveau '+n+'">'
    +'<span class="ps-nd" aria-hidden="true">'+(n<C.N.n?psI('coche'):'<b>'+n+'</b>')+'</span>'
    +psCaseHTML(C,n,'a')+psCaseHTML(C,n,'b')+'</div>';
}
function psCaseHTML(C,n,v){
  var R=psRecompense(n,v), e=psCase(C,n,v), o=R.o?psObjet(R.o):null;
  var ap=o?psApercuHTML(R.o,'s'):R.co?psCoffreSVG(R.co,'s'):'<span class="ps-ap-dr">'+psI('drachme')+'</span>';
  var lib=o?o.nom:R.co?PS_COFFRES[R.co].nom:psNb(R.dr)+' ticks';
  var sous=o?'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+'</span>':'';
  var pied=e==='fait'?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>'
    :e==='pret'?'<button type="button" class="ps-b ps-recl" onclick="psReclamerClic('+n+',\''+v+'\',this)">Réclamer</button>'
    :e==='ariane'?'<span class="ps-cs ar" data-tip="'+esc('La voie financée demande '+psFilRequis(n)+' bilans de Discipline dans la saison ; tu en as '+C.fils)+'">'+psI('fil')+C.fils+' / '+psFilRequis(n)+'</span>'
    :'<span class="ps-cs vr">'+psI('verrou')+'Niveau '+n+'</span>';
  return '<div class="ps-rc '+v+' e-'+e+(o?' r-'+o.r:'')+'" aria-label="'+esc((v==='b'?'Voie financée':'Voie évaluation')+', niveau '+n+' : '+lib+' — '+{fait:'réclamé',pret:'à réclamer',ariane:'il manque des bilans de Discipline',verrou:'pas encore atteint'}[e])+'">'
    +'<span class="ps-rc-ap">'+ap+'</span><span class="ps-rc-l">'+esc(lib)+'</span>'+sous+pied+'</div>';
}
function psGrandesHTML(C){
  var L=[];
  Object.keys(PS_PISTE_A).forEach(function(n){if(PS_PISTE_A[n].o)L.push({n:+n,v:'a',o:PS_PISTE_A[n].o})});
  Object.keys(PS_PISTE_B).forEach(function(n){if(PS_PISTE_B[n].o)L.push({n:+n,v:'b',o:PS_PISTE_B[n].o})});
  L.sort(function(a,b){return PS_RARE[psObjet(b.o).r].rang-PS_RARE[psObjet(a.o).r].rang||a.n-b.n});
  return '<div class="ps-gr">'+L.slice(0,8).map(function(x){
    var o=psObjet(x.o), e=psCase(C,x.n,x.v), a=C.P.inv[x.o];
    return '<button type="button" class="ps-grc r-'+o.r+(a?' a':'')+'" onclick="psPisteAller('+x.n+')" aria-label="'+esc(o.nom+', '+PS_RARE[o.r].l+', niveau '+x.n+(x.v==='b'?' de la voie financée':'')+(a?' : à toi':''))+'">'
      +'<span class="ps-grc-ap">'+(o.t==='titre'||o.t==='citation'?'<span class="ps-ap-sym'+(o.t==='citation'?' ps-ap-q':'')+'" style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true">'+(o.t==='citation'?'“':psI('trophee'))+'</span>':psApercuHTML(x.o,'m'))+'</span>'
      +'<span class="ps-grc-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+' · '+PS_TYPE_NOM[o.t]+'</span><b>'+esc(o.nom)+'</b>'
        +'<em>'+(a?psI('coche')+'À toi':e==='pret'?'À réclamer':(x.v==='b'?'Voie financée · ':'')+'Niveau '+x.n)+'</em></span></button>';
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
  var bonus=function(tout,pris,co,txt){return '<li class="ps-df bonus'+(tout?' fait':'')+'"><span class="ps-tu">'+psCoffreSVG(co,'xs')+'</span><span class="ps-df-t"><b>'+txt+'</b><em>'+esc(PS_COFFRES[co].nom)+' en plus</em></span><span class="ps-df-r"></span>'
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

/* ── Les lots : des tickets d'ordre ── */
// Un lot : un ticket d'ordre, son bandeau à la couleur de sa taille (micro, mini, standard, bloc), ses lignes, ses bougies.
var PS_LOT_C={bronze:['#E2A26C','#6B3F1C'],argent:['#E5E5EA','#636366'],or:['#FFE38A','#8A6512'],minotaure:['#9FB8FF','#2A3F8F']};
function psCoffreSVG(t,taille){
  var c=PS_LOT_C[t]||['#AEAEB2','#3A3A3C'], g='psg-'+t+'-'+(taille||'m'), K=PS_COFFRES[t];
  return '<svg class="ps-co ps-co-'+t+(taille?' t-'+taille:'')+'" viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient></defs>'
    +'<g class="ps-co-c"><rect x="16" y="10" width="88" height="80" rx="11" fill="#141416" stroke="url(#'+g+')" stroke-width="2"/>'
    +'<path d="M16 21a11 11 0 0 1 11-11h66a11 11 0 0 1 11 11v8H16z" fill="url(#'+g+')"/>'
    +'<text x="60" y="25.5" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="10" font-weight="800" letter-spacing=".08em" fill="#0b0b0d">'+esc(((K&&K.court)||'').toUpperCase())+'</text>'
    +'<rect x="26" y="40" width="34" height="5" rx="2.5" fill="#48484A"/><rect x="26" y="51" width="24" height="5" rx="2.5" fill="#3A3A3C"/><rect x="26" y="62" width="30" height="5" rx="2.5" fill="#3A3A3C"/>'
    +'<g fill="#AEAEB2"><rect x="70" y="47" width="6" height="14" rx="1.2"/><rect x="72.4" y="42" width="1.2" height="24"/><rect x="81" y="41" width="6" height="12" rx="1.2"/><rect x="83.4" y="37" width="1.2" height="21"/><rect x="92" y="36" width="6" height="11" rx="1.2"/><rect x="94.4" y="32" width="1.2" height="19"/></g>'
    +'<path d="M24 76h72" stroke="#3A3A3C" stroke-width="1.6" stroke-dasharray="3 3"/></g>'
    +'<g class="ps-co-l"><circle cx="60" cy="83" r="3" fill="url(#'+g+')"/></g></svg>';
}
function psCoffresHTML(C){
  var P=C.P;
  var carte=function(t){
    var K=PS_COFFRES[t], n=Number(P.co[t])||0, peut=P.dr>=K.prix;
    var tir=Object.keys(K.tir).map(function(r){return '<li><i class="ps-rd" style="--c:'+PS_RARE[r].c+'"></i><span>'+PS_RARE[r].nom+'</span><b>'+K.tir[r]+' %</b></li>'}).join('');
    return '<div class="ps-cof c-'+t+(n?' a':'')+'"><span class="ps-cof-v">'+psCoffreSVG(t)+(n?'<em class="ps-cof-n" aria-label="'+n+' à ouvrir">×'+n+'</em>':'')+'</span>'
      +'<b class="ps-cof-t">'+esc(K.nom)+'</b>'
      +'<ul class="ps-cof-tir" aria-label="Les notations qu’il peut contenir">'+tir+'</ul>'
      +'<span class="ps-cof-a">'
        +(n?'<button type="button" class="ps-b ps-recl" onclick="psOuvrirClic(\''+t+'\',this)">Ouvrir</button>':'')
        +'<button type="button" class="ps-b'+(peut?'':' off')+'" onclick="psAcheterCoffreClic(\''+t+'\',this)"'+(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(K.prix-P.dr)+' ticks')+'"')+'>Acheter · '+psDr(K.prix)+'</button>'
      +'</span></div>';
  };
  return psSec('Tes lots','Chacun s’exécute comme un ordre au marché et livre un objet, noté de BB à AAA — et parfois un cygne noir. Un objet que tu as déjà se vend au prix acheteur (40 % de sa cote).','<div class="ps-cofs">'+PS_COFFRES_ORDRE.map(carte).join('')+'</div>','ps-sec-cof',
      '<span class="ps-fin">'+psDr(P.dr)+'</span>')
    +psSec('Où les gagner','',
      '<ul class="ps-src"><li><span class="ps-tu">'+psI('piste')+'</span><span class="ps-src-l">La piste de la saison</span><span class="ps-src-v"><em>micro, mini, standard, bloc</em></span></li>'
      +'<li><span class="ps-tu">'+psI('defis')+'</span><span class="ps-src-l">Les trois défis du jour, de la semaine ; le défi du mois</span><span class="ps-src-v"><em>micro, mini, standard</em></span></li>'
      +'<li><span class="ps-tu">'+psI('drachme')+'</span><span class="ps-src-l">Avec tes ticks</span><span class="ps-src-v"><em>de 300 à 5 000</em></span></li></ul>','ps-sec-src');
}

/* ── La Bourse : l'indice, l'opportunité du jour, la sélection à la cote ── */
var PS_AG_F=[['tout','Tout'],['cadre','Cadres'],['banniere','Bannières'],['titre','Titres'],['citation','Citations'],['cert','Certificats']];
// Une variation en capsule pleine, comme l'appli Bourse : verte en hausse, rouge en baisse, grise inchangée.
function psVarHTML(v,cls){
  var p=Math.round(v*1000)/10, k=p>0?'hausse':p<0?'baisse':'egal';
  return '<span class="ps-vr '+k+(cls?' '+cls:'')+'">'+(p>0?'+':p<0?'−':'')+Math.abs(p).toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})+' %</span>';
}
// Une petite courbe (30 jours) en trait plein ; sa couleur suit le sens de la période (vert, rouge, gris), sans aire.
function psCourbeSVG(L,cls){
  if(!L||L.length<2)return '';
  var mn=Math.min.apply(null,L), mx=Math.max.apply(null,L), W=100, H=30, n=L.length-1, k=L[n]>L[0]?'hausse':L[n]<L[0]?'baisse':'egal';
  var y=function(v){return mx>mn?H-2-(v-mn)/(mx-mn)*(H-4):H/2};
  return '<svg class="ps-cb '+k+(cls?' '+cls:'')+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+L.map(function(v,i){return (i/n*W).toFixed(1)+','+y(v).toFixed(1)}).join(' ')+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}
function psAgoraHTML(C){
  var A=psAgora(), P=C.P, U=psObjet(A.une), aU=!!P.inv[A.une], auj=psAuj();
  var ix=psIndice(auj), ixH=[];for(var i=29;i>=0;i--)ixH.push(psIndice(psDec(auj,-i)));
  var ixV=ixH[28]?(ix-ixH[28])/ixH[28]:0;
  var tete='<div class="ps-ix"><span class="ps-ix-t"><span class="ps-sur">'+psI('agora')+'L’indice de la Bourse</span>'
      +'<b>'+ix.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})+'</b>'+psVarHTML(ixV)
      +'<em>La cote moyenne des objets face à leur prix de notation, base 1 000 · 30 jours</em></span>'
    +'<span class="ps-ix-c" role="img" aria-label="'+esc('L’indice sur 30 jours, de '+ixH[0].toFixed(1)+' à '+ix.toFixed(1))+'">'+psCourbeSVG(ixH)+'</span></div>';
  var cU=psCote(A.une);
  var une='<div class="ps-une r-'+U.r+'"><span class="ps-une-ap">'+psApercuHTML(A.une,'l')+'</span>'
    +'<span class="ps-une-t"><span class="ps-sur">'+psI('eclat')+'L’opportunité du jour</span>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[U.r].c+'"></i>'+PS_RARE[U.r].nom+' · '+PS_TYPE_NOM[U.t]+'</span><b>'+esc(U.nom)+'</b>'
      +'<span class="ps-une-c">'+psCourbeSVG(psCoteSerie(A.une,30))+psVarHTML(psCoteVar(A.une))+'</span>'
      +'<span class="ps-px"><s aria-label="'+esc('Cote : '+psNb(cU)+' ticks')+'">'+psNb(cU)+'</s>'+psDr(A.uneP)+'<em>−20 %</em></span>'
      +psAchatBtn(A.une,A.uneP,aU,P)+'</span></div>';
  var L=A.items.filter(function(id){return PSU.ag==='tout'||psObjet(id).t===PSU.ag});
  var seg='<div class="ps-seg" role="radiogroup" aria-label="Filtrer la Bourse" onkeydown="psSegTouche(event)">'+PS_AG_F.map(function(x){var on=PSU.ag===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="PSU.ag=\''+x[0]+'\';psOnglet(\'agora\')">'+x[1]+'</button>'}).join('')+'</div>';
  var liste='<ul class="ps-wl" aria-label="La sélection du jour, à la cote">'+(L.length?L.map(function(id){var o=psObjet(id), a=!!P.inv[id], px=psPrixAgora(id);
    return '<li class="ps-agc r-'+o.r+(a?' a':'')+'"><span class="ps-agc-ap">'+psApercuHTML(id,'s')+'</span>'
      +'<span class="ps-wl-t"><b>'+esc(o.nom)+'</b><span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+' · '+PS_TYPE_NOM[o.t]+'</span></span>'
      +'<span class="ps-wl-c">'+psCourbeSVG(psCoteSerie(id,30))+'</span>'
      +'<span class="ps-wl-p"><b>'+psNb(px)+'</b>'+psVarHTML(psCoteVar(id))+'</span>'
      +psAchatBtn(id,px,a,P)+'</li>'}).join(''):'<li class="ps-vide-t">Rien de ce genre aujourd’hui : la sélection change à minuit.</li>')+'</ul>';
  return psSec('La Bourse','La cote de chaque objet bouge chaque jour à minuit, la même pour toute la Communauté. On achète à la cote ; on revend au prix acheteur (40 %).',tete+une,'ps-sec-une',
      '<span class="ps-fin">'+psI('temps')+'Nouvelle séance dans <time data-ps-fin="'+A.fin+'">'+psRebours(A.fin)+'</time></span>')
    +psSec('La sélection du jour','Six valeurs à leur cote, en ticks.',seg+liste,'ps-sec-ag','<span class="ps-fin">'+psDr(P.dr)+'</span>');
}
function psAchatBtn(id,px,a,P){
  if(a)return '<span class="ps-cs fait">'+psI('coche')+'À toi</span>';
  var peut=P.dr>=px;
  return '<button type="button" class="ps-b'+(peut?'':' off')+'" onclick="psAcheterClic(\''+id+'\',this)"'+(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(px-P.dr)+' ticks')+'"')+' aria-label="'+esc('Acheter '+psObjet(id).nom+' pour '+psNb(px)+' ticks')+'">Acheter · '+psDr(px)+'</button>';
}
function psSegTouche(e){
  var g=e.currentTarget, L=[].slice.call(g.querySelectorAll('[role=radio]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;if(j<0)return;
  e.preventDefault();j=(j+L.length)%L.length;var id=g.id;L[j].click();
  requestAnimationFrame(function(){var g2=id?document.getElementById(id):document.querySelector('#ps .ps-seg');var b=g2&&g2.querySelectorAll('[role=radio]')[j];if(b)b.focus()});
}

/* ── Le portefeuille : sa valeur à la cote, porter, vendre au prix acheteur ── */
function psCollectionHTML(C){
  var P=C.P, moi=sfMoi(), auj=psAuj();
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
      +'<span class="ps-ob-q" aria-label="'+esc('Cote du jour : '+psNb(psCote(id))+' ticks')+'">'+psNb(psCote(id))+psI('drachme')+psVarHTML(psCoteVar(id),'p')+'</span>'
      +(a?(on?'<span class="ps-cs fait">'+psI('coche')+'Porté</span>':'<span class="ps-ob-a"><button type="button" class="ps-b" onclick="psPorterClic(\''+id+'\',this)">Porter</button>'
          +(!o.depart?'<button type="button" class="ps-lien" onclick="psVendreClic(\''+id+'\')" aria-label="Vendre '+esc(o.nom)+' au prix acheteur, '+psRemb(id)+' ticks">Vendre · '+psNb(psRemb(id))+'</button>':'')+'</span>')
        :'<em class="ps-ob-src">'+esc(psObjSource(id))+'</em>')+'</div>'}).join('')+'</div>';
  var tot=Object.keys(PS_OBJ).length, aT=Object.keys(P.inv).filter(function(id){return PS_OBJ[id]}).length;
  // La valeur du portefeuille à la cote, sa variation du jour et sa courbe des 30 jours.
  var V=[];for(var i=29;i>=0;i--)V.push(psValeur(P,psDec(auj,-i)));
  var v=V[29], vV=V[28]?(v-V[28])/V[28]:0, nP=['c','b','t','q'].filter(function(k){return P.eq[k]&&P.inv[P.eq[k]]}).length;
  var val='<div class="ps-ix ps-pfv"><span class="ps-ix-t"><span class="ps-sur">'+psI('collection')+'La valeur de ton portefeuille</span>'
      +'<b>'+psNb(v)+'<em> ticks</em></b>'+psVarHTML(vV)
      +'<em>'+psPl(aT,'objet')+' sur '+tot+' · '+(nP?nP+' porté'+(nP>1?'s':''):'rien de porté')+' · revendu, il rapporterait '+psNb(Math.round(v*.4))+' ticks (le prix acheteur)</em></span>'
    +'<span class="ps-ix-c" role="img" aria-label="'+esc('La valeur du portefeuille sur 30 jours, de '+psNb(V[0])+' à '+psNb(v)+' ticks')+'">'+psCourbeSVG(V)+'</span></div>';
  return '<div class="ps-col-g"><div class="ps-col-m">'
      +psSec('Ton portefeuille',psPl(aT,'objet')+' sur '+tot+' · ce que tu portes se voit partout dans la Communauté.',val+seg+grille,'ps-sec-col')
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
    +psSec('Tous les succès','Sur toute ton histoire : chaque palier donne des ticks, et un lot dès le palier III.',grille,'ps-sec-suc');
}

/* ── L'historique : la courbe de la saison, les points jour par jour, tes mouvements ── */
// La courbe de la saison : le cours cumulé (trait plein, à la couleur de ta ligue) et, dessous, les points de chaque jour en
// barres pleines grises, comme le volume sous un graphique de cours ; le jour le plus fort en blanc.
function psSaisonCourbeHTML(C){
  var S=C.S, fin=C.jour.k<S.a?C.jour.k:S.a, J=[];for(var iso=S.de;iso<=fin;iso=psDec(iso,1))J.push({iso:iso,g:(C.jours[iso]||{}).g||0});
  if(!J.length)return '';
  var c=0;J.forEach(function(x){c+=x.g;x.c=c});
  var W=640, H=200, hv=46, n=J.length, mx=Math.max(1,c), mxV=Math.max(1,Math.max.apply(null,J.map(function(x){return x.g}))), best=J.reduce(function(a,x){return x.g>a.g?x:a},J[0]);
  var X=function(i){return n>1?i/(n-1)*W:W/2}, Y=function(v){return H-hv-12-v/mx*(H-hv-26)};
  var bw=Math.max(1.5,Math.min(10,W/n*.62));
  var bars=J.map(function(x,i){if(!x.g)return '';var h=Math.max(2,x.g/mxV*hv);return '<rect class="'+(x===best?'max':'')+'" x="'+(X(i)-bw/2).toFixed(1)+'" y="'+(H-h).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+Math.min(2,bw/2).toFixed(1)+'"/>'}).join('');
  var ligne=J.map(function(x,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(x.c).toFixed(1)}).join(' ');
  var actifs=J.filter(function(x){return x.g>0}).length, d=new Date(best.iso+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  var lib='Ta saison : '+psNb(c)+' points en '+psPl(actifs,'jour actif','jours actifs')+(best.g?' ; le jour le plus fort, '+d+', +'+psNb(best.g)+' points':'');
  return '<div class="ps-crb" style="--c:'+C.L.c+'"><div class="ps-crb-k">'
      +'<span><b>'+psNb(c)+'</b><em>points de la saison</em></span>'
      +'<span><b>'+psNb(actifs)+'</b><em>'+(actifs>1?'jours actifs':'jour actif')+'</em></span>'
      +'<span><b>'+(actifs?psNb(Math.round(c/actifs)):'—')+'</b><em>par jour actif</em></span>'
      +'<span><b>'+(best.g?'+'+psNb(best.g):'—')+'</b><em>'+(best.g?'le '+esc(d):'meilleur jour')+'</em></span></div>'
    +'<svg class="ps-crb-g" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="'+esc(lib)+'">'
      +'<path class="ps-crb-z" d="M0 '+(H-hv-12)+'H'+W+'" vector-effect="non-scaling-stroke"/><g class="ps-crb-v">'+bars+'</g>'
      +'<path class="ps-crb-l" d="'+ligne+'" vector-effect="non-scaling-stroke"/></svg>'
    +'<div class="ps-crb-x" aria-hidden="true"><span>'+esc(new Date(S.de+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))+'</span><span>'+esc(new Date(fin+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))+'</span></div></div>';
}
function psActiviteHTML(C){
  var J=Object.keys(C.jours).sort().reverse().slice(0,30);
  var jours=J.length?'<ol class="ps-act">'+J.map(function(iso){
    var x=C.jours[iso], d=new Date(iso+'T12:00:00');
    var page='<span class="ap-date" aria-hidden="true"><em>'+d.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')+'</em><b>'+d.getDate()+'</b><i>'+d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+'</i></span>';
    var det=Object.keys(x.det).sort(function(a,b){return x.det[b].g-x.det[a].g}).map(function(k){var S=PS_SRC[k];return '<span class="ps-act-c">'+psI(S.ic)+esc(S.l)+(x.det[k].n>1&&k!=='b'?' ×'+x.det[k].n:'')+'<b>+'+psNb(x.det[k].g)+'</b></span>'}).join('');
    return '<li>'+page+'<span class="ps-act-t"><b>+'+psNb(x.g)+' pts</b><span class="ps-act-l">'+det+'</span></span></li>';
  }).join('')+'</ol>':'<p class="ps-vide-t">Tes points de la saison s’écriront ici, jour après jour.</p>';
  var tx=C.P.tx.slice(0,40).map(function(t){
    var ic=t.co?psCoffreSVG(t.co,'xs'):t.o?'<i class="ps-rd g" style="--c:'+psRareC(t.o)+'"></i>':psI(t.dr<0?'agora':'eclat');
    var v=(t.dr?'<b class="'+(t.dr<0?'moins':'')+'">'+(t.dr>0?'+':'−')+psNb(Math.abs(t.dr))+'</b>'+psI('drachme'):'')+(t.g?'<b>+'+psNb(t.g)+' pts</b>':'');
    return '<li><span class="ps-tu">'+ic+'</span><span class="ps-tx-t"><b>'+esc(psTxLib(t))+'</b><em>'+(t.o&&psObjet(t.o)?esc((t.db?'Déjà à toi : ':'')+psObjet(t.o).nom+' · '+psRareNom(t.o)):'')+(t.ts&&typeof sfTemps==='function'?(t.o?' · ':'')+esc(sfTemps(t.ts)):'')+'</em></span><span class="ps-tx-v">'+v+'</span></li>';
  }).join('');
  return psSec('Ta courbe de saison','La saison '+esc(C.S.nom)+', jour après jour : ton cours et, dessous, les points de chaque jour.',psSaisonCourbeHTML(C),'ps-sec-crb')
    +psSec('Tes points, jour par jour','Du plus récent.',jours,'ps-sec-act')
    +psSec('Tes mouvements','Les récompenses, les lots, la Bourse.',tx?'<ul class="ps-tx">'+tx+'</ul>':'<p class="ps-vide-t">Rien encore.</p>','ps-sec-tx');
}
// Un mouvement, dit avec les mots d'aujourd'hui : ceux d'un objet ou d'un lot se refont sur leur nom ; les libellés écrits
// avant le 29 octobre 2026 (le Pass au fil du mythe) se traduisent.
var PS_TX_ANCIENS=[[/Coffre de bronze/g,'Lot micro'],[/Coffre d’argent/g,'Lot mini'],[/Coffre d’or/g,'Lot standard'],[/Coffre du Minotaure/g,'Bloc institutionnel'],
  [/premier coffre/g,'premier lot'],[/ à l’Agora/g,' à la Bourse'],[/voie d’Ariane/g,'voie financée'],[/voie du trader/g,'voie évaluation'],
  [/Le fil d’Ariane/g,'La constance'],[/L’oracle/g,'Le plan de trading'],[/La tablette/g,'Le journal'],[/La toison d’or/g,'Payday'],[/Thésée/g,'Financé'],
  [/La plume/g,'L’analyste'],[/L’agora/g,'Le desk'],[/Le meneur/g,'Le leader'],[/Le fidèle/g,'Toujours à l’ouverture'],[/Chasseur de trésors/g,'Les exécutions'],
  [/Le collectionneur/g,'Le portefeuille']];
function psTxLib(t){
  var o=t.o&&psObjet(t.o), K=t.co&&PS_COFFRES[t.co];
  if(t.k==='porte'&&o)return o.nom+' porté';
  if(t.k==='vente'&&o)return o.nom+' vendu';
  if(t.k==='achat')return o?o.nom+' acheté à la Bourse':K?K.nom+' acheté':String(t.l||'');
  if(t.k==='coffre'&&K)return K.nom+' ouvert';
  var l=String(t.l||'');PS_TX_ANCIENS.forEach(function(x){l=l.replace(x[0],x[1])});return l;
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
  var p=[];if(r.g)p.push('+'+psNb(r.g)+' pts');if(r.dr)p.push('+'+psNb(r.dr)+' ticks'+(r.doublon?' (déjà à toi : vendu au prix acheteur)':''));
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
  psToast({t:'Niveau '+n+(v==='b'?' · voie financée':''),b:esc(psResultatTxt(r)),ap:r.o?psApercuHTML(r.o,'s'):r.co?psCoffreSVG(r.co,'s'):psI('drachme')});
  psFocusSuivant();
}
function psDefiClic(q,id){
  var r=psDefiReclamer(q,id);if(!r)return;
  psToast({t:'Défi relevé',b:esc(psResultatTxt(r)),ap:psI('defis')});
  psFocusSuivant();
}
function psSucClic(id){
  var r=psSucReclamer(id);if(!r)return;
  var s=PS_SUC.find(function(x){return x.id===id});
  psToast({t:'Succès : '+(s?s.t:''),b:esc(psResultatTxt(r)),ap:psI(s?s.ic:'trophee')});
  psFocusSuivant();
}
function psToutClic(){
  var av=psCalc().N.n, B=psToutReclamer();if(!B||!B.n)return;
  var p=[];if(B.g)p.push('+'+psNb(B.g)+' pts');if(B.dr)p.push('+'+psNb(B.dr)+' ticks');
  Object.keys(B.co).forEach(function(k){p.push(B.co[k]+' × '+PS_COFFRES[k].nom)});
  if(B.o.length)p.push(psPl(B.o.length,'objet'));
  psToast({t:psPl(B.n,'récompense')+' '+(B.n>1?'réclamées':'réclamée'),b:esc(p.join(' · ')),ap:psI('eclat'),ms:3600});
  var ap=psCalc().N.n;if(ap>av)setTimeout(function(){psToast({t:'Niveau '+ap,b:'Ta cote t’a fait monter : '+(ap-av>1?(ap-av)+' niveaux':'un niveau')+' de plus.',ap:'<span class="ps-em l-'+psLigue(ap).id+' t-s"><b>'+ap+'</b></span>'})},3700);
}
function psAcheterCoffreClic(t,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=psCoffreAcheter(t);if(r.err)return;
  psToast({t:PS_COFFRES[t].nom,b:'Dans tes lots : ouvre-le quand tu veux.',ap:psCoffreSVG(t,'s')});
}
function psAcheterClic(id,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=psAcheter(id);if(r.err)return;
  var o=psObjet(id);
  psToast({t:o.nom,b:'Dans ton portefeuille · porte-le quand tu veux.',ap:psApercuHTML(id,'s')});
}
function psPorterClic(id){if(psEquiper(id)){var o=psObjet(id);psToast({t:o.nom,b:'Tu le portes maintenant, partout dans la Communauté.',ap:psApercuHTML(id,'s')})}}
function psRetirerClic(type){psRetirer(type)}
async function psVendreClic(id){
  var o=psObjet(id);if(!o)return;
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Vendre '+o.nom+' ?',texte:'Au prix acheteur : tu reçois '+psNb(psRemb(id))+' ticks (40 % de sa cote du jour, '+psNb(psCote(id))+'). Pour le retrouver, il faudra le racheter à la Bourse ou le regagner.',ok:'Vendre',annuler:'Garder'}):true;
  if(!ok)return;
  var r=psVendre(id);
  if(r.err==='porte'){if(typeof jdAlerte==='function')jdAlerte({titre:'Tu le portes',texte:'Choisis un autre objet avant de vendre celui-ci.',type:'info'});return}
  if(r.ok)psToast({t:o.nom+' vendu',b:'+'+psNb(r.dr)+' ticks, au prix acheteur',ap:psI('drachme')});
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

/* ═══ OUVRIR UN LOT : un ordre qui s'exécute ═══
   La page s'assombrit, le ticket d'ordre se pose (« Achat · 1 lot mini · au marché »), sa barre d'exécution se remplit,
   « En attente… » devient « Exécuté », une lumière à la couleur de la notation, l'objet monte et se retourne ; puis sa
   notation, son nom, « Nouveau » ou ce qu'il rapporte au prix acheteur. Ni confettis, ni son. Échap ferme. */
function psOuvrirClic(t,b){
  var r=psCoffreOuvrir(t);if(!r)return;
  PSU.ouvAvant=b||document.activeElement;
  var ov=document.getElementById('ps-ouv');
  if(!ov){ov=document.createElement('div');ov.id='ps-ouv';ov.className='ps-ouv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','ps-ouv-t');ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('mousedown',function(e){if(e.target===ov)psOuvFermer()})}
  var o=psObjet(r.o), R=PS_RARE[o.r], K=PS_COFFRES[t], P=psEtat(), reste=Number(P.co[t])||0, porter=!r.doublon&&o.t!=='cert';
  var hm=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Paris'});
  ov.style.setProperty('--rc',R.c);
  ov.innerHTML='<div class="ps-ouv-b r-'+o.r+'">'
    +'<div class="ps-ouv-sc" aria-hidden="true"><span class="ps-ouv-lum"></span>'
      +'<span class="ps-ouv-cof ps-tk c-'+t+'"><span class="ps-tk-h"><b>Ordre</b><em>Au marché · '+esc(hm)+'</em></span>'
        +'<span class="ps-tk-l"><span>Achat</span><b>1 × '+esc(K.nom)+'</b></span>'
        +'<span class="ps-tk-l"><span>Notation</span><b class="ps-tk-r"><i class="ps-rd" style="--c:'+R.c+'"></i>'+esc(R.nom)+'</b></span>'
        +'<span class="ps-tk-bar"><i></i></span>'
        +'<span class="ps-tk-st"><em class="att">En attente…</em><b class="ok">'+psI('coche')+'Exécuté</b></span></span>'
      +'<span class="ps-ouv-obj"><span class="ps-ouv-dos"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><span class="ps-ouv-face">'+psApercuHTML(r.o,'l')+'</span></span></div>'
    +'<div class="ps-ouv-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+esc(R.l)+' · '+PS_TYPE_NOM[o.t]+'</span>'
      +'<h2 id="ps-ouv-t">'+esc(o.nom)+'</h2>'
      +'<p>'+(r.doublon?'Déjà dans ton portefeuille : vendu au prix acheteur, <b>+'+psNb(r.dr)+' ticks</b>.':'<b>Nouveau</b> dans ton portefeuille · cote du jour '+psNb(psCote(r.o))+' ticks.')+'</p></div>'
    +'<div class="ps-ouv-a">'
      +(porter?'<button type="button" class="ps-b ps-or" onclick="psPorterClic(\''+r.o+'\');psOuvFermer()">Le porter</button>':'')
      +(reste?'<button type="button" class="ps-b" onclick="psOuvFermer(true);psOuvrirClic(\''+t+'\')">Ouvrir un autre · '+reste+'</button>':'')
      +'<button type="button" class="ps-b" onclick="psOuvFermer()">Fermer</button></div>'
  +'</div>';
  document.documentElement.classList.add('ps-ouv-on');
  var to=document.getElementById('ps-toast');if(to)to.classList.remove('on');
  ov.classList.remove('on','joue');void ov.offsetWidth;ov.classList.add('on');if(!psCalmeU())ov.classList.add('joue');
  var f=ov.querySelector('.ps-ouv-a .ps-b');setTimeout(function(){if(f)f.focus({preventScroll:true})},psCalmeU()?0:2100);
  var vif=document.getElementById('ps-vif');if(!vif){vif=document.createElement('div');vif.id='ps-vif';vif.className='cm-sr';vif.setAttribute('aria-live','polite');document.body.appendChild(vif)}
  vif.textContent=K.nom+' exécuté : '+o.nom+', '+R.l+(r.doublon?', déjà à toi, vendu au prix acheteur, '+r.dr+' ticks':', nouveau');
}
function psOuvFermer(enchaine){
  var ov=document.getElementById('ps-ouv');if(!ov)return;
  ov.classList.remove('on','joue');
  if(!enchaine){document.documentElement.classList.remove('ps-ouv-on');var b=PSU.ouvAvant;if(b&&b.isConnected)b.focus({preventScroll:true});else psFocusSuivant()}
}
document.addEventListener('keydown',function(e){
  var ov=document.getElementById('ps-ouv');
  if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();psOuvFermer();return}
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
  var y=window.scrollY, foc=document.activeElement, fid=foc&&foc.id;
  var s=document.getElementById('ps-salle');if(s){var h=psHeroHTML(C);if(s.dataset.h!==h){s.innerHTML=h;s.dataset.h=h}}
  var t=document.getElementById('ps-tabs');if(t)t.innerHTML=psTabsHTML();
  var c=document.getElementById('ps-corps');if(c){var hc=psCorpsHTML(C);if(c.dataset.h!==hc){c.innerHTML=hc;c.dataset.h=hc;psPisteCaler(false)}}
  psCompteurs(false);
  if(fid){var f=document.getElementById(fid);if(f&&f!==document.activeElement)f.focus({preventScroll:true})}
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);
}
// Les chiffres qui comptent à l'arrivée (le niveau, les points, les ticks), et les ticks quand ils changent.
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
  if(typeof currentView==='undefined'||currentView!=='commu'||soc.onglet!=='pass'||!document.getElementById('ps')){clearInterval(PSU.tic);PSU.tic=0;return}
  document.querySelectorAll('#ps time[data-ps-fin]').forEach(function(el){var k=el.dataset.psFin;if(k==='saison')return;el.textContent=psRebours(k)});
  // minuit : les défis et la vitrine changent
  if(PSU.jour&&PSU.jour!==psAuj()){PSU.jour=psAuj();PS.memo=null;psMajVue()}PSU.jour=psAuj();
}
// La capsule du Pass dans la barre de la Communauté (plein écran) : le sceau, les points vers le niveau suivant, ce qui attend.
function psChipMaj(){
  var b=document.getElementById('cmx-b-pass');if(!b||!psPeut())return;
  var C=psCalc();if(!C)return;var R=psAReclamer();
  // Ton niveau dans l'anneau des points, et tes ticks (comme l'en-tête du Prop Pass) ; le nombre à réclamer est sur l'onglet.
  var h='<span class="ps-chip-an" style="--p:'+C.N.p.toFixed(3)+';--c:'+C.L.c+'" aria-hidden="true"><b>'+C.N.n+'</b></span><span class="ps-chip-t">'+psI('drachme')+'<b>'+psNb(C.P.dr)+'</b></span>'+(R.n?'<i class="ps-chip-p" aria-hidden="true"></i>':'');
  if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}
  b.setAttribute('aria-label','Le Pass : niveau '+C.N.n+', ligue '+C.L.nom+', '+psPl(C.P.dr,'tick')+(R.n?', '+psPl(R.n,'récompense')+' à réclamer':''));
  b.setAttribute('data-tip','Le Pass · niveau '+C.N.n+' · '+psPl(C.P.dr,'tick'));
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
  // Une notification du Pass (le niveau qui monte) : ce qu'elle dit, où elle mène.
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='pass'){var L=psLigue(x.n||1);return {t:'Niveau '+(x.n||''),b:'Tu passes au <b>niveau '+(x.n||'')+'</b> de la saison '+esc(psSaison().nom)+' (ligue '+L.nom+'). Tes récompenses t’attendent dans le Pass.',a:['pass']}}
    return bC.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bA=notifAller;notifAller=function(type){if(type==='pass'){if(typeof notifFermer==='function')notifFermer();psOuvrir('saison');return}return bA.apply(this,arguments)}}
  // Mon profil (la Communauté) : la carte de trader, à côté de l'Aperçu.
})();
