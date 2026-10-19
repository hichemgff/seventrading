/* ═══ MINOTOR — LE MODE TRADING EN MODE SWING (outils/swing/sw-trading.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». Le Mode Trading est la salle
   qu'on garde ouverte pendant la séance ; en Swing, on y suit ses positions gardées plusieurs jours, la nuit, le week-end et
   les annonces qui les menacent. Le mode Scalping ne voit rien de tout cela : chaque adaptation passe par swtSw() (le mode
   du tableau de bord, jdMode), et sans lui chaque fonction enveloppée rend exactement ce qu'elle rendait.
   1. Les blocs. « Tes comptes en séance » (comptes, magenta) devient « Tes positions » — même place, même couleur, même
      mécanique (déplacer, redimensionner, masquer) : en haut le latent, le risque au stop et « Ouvrir une position » ; les
      lignes du week-end, de la nuit et de l'annonce qui vient ; puis une ligne par position ouverte (l'actif, son sens, sa
      taille, ses comptes et leurs logos, l'entrée et le cours — le direct estimé de la salle quand il est là, sinon le
      différé, et le bloc le dit —, le latent en $ et en R, la distance au stop en points et la part du chemin déjà faite vers
      lui, le risque au stop face au drawdown, ce qui l'attend : la règle de nuit de ses comptes, l'annonce forte, le
      rollover, les résultats d'un poids lourd), « Déplacer le stop » et « Clôturer » (les feuilles du cockpit,
      outils/swing/positions.js, par-dessus la salle ; le focus revient au bloc) ; enfin les comptes du swing en résumé (le
      drawdown restant avec le latent, le risque au stop, la nuit). « Ta discipline » ne coche que les règles du swing (celles
      qui portent mode:'swing' ou n'ont pas de mode, sans les horaires du scalping) et dit, à côté de chacune, ce que Minotor
      voit maintenant ; sa frise est celle de la semaine. Le briefing parle des positions (la plus menacée, le latent, la
      fermeture du week-end, les comptes qui demandent d'être à plat, l'annonce qui vient et ce qu'elle trouve ouvert) ; son
      bandeau est le plan de la semaine (ta forme, le feu, « Poser mon plan »).
   2. La disposition : une à elle (pref.sw.mur / pref.sw.colonne de « jd-mt »), par défaut le briefing, tes positions en
      grand, le chrono et son calendrier, la Fed, les obligations, les niveaux, la carte et le fil (la discipline, le
      mouvement attendu et les poids lourds masqués : Personnaliser les rend). Celle du Scalping ne bouge jamais : un élément
      de la bibliothèque ajouté en Swing ne va que dans la salle du swing (pref.sw.bib), « Rétablir » ne touche que la sienne.
   3. L'assistant : les bulles « à plat » (15, 5, 1 min) seulement pour les comptes qui portent une position et n'autorisent
      pas la nuit ; une heure puis un quart d'heure avant la fermeture du week-end ; la bulle des 5 minutes et le compte à
      rebours plein écran avant une annonce forte rappellent les positions exposées ; la zone news des firmes ne vise que
      les comptes qui portent une position ; la pause rappelle le plan de la semaine.
   4. Les sources : ce que la salle lit (les cotes, le direct estimé, l'agenda, la Fed, les résultats) passe au carnet du
      swing (swtMiroir) — un même latent est le même dans la salle, le cockpit et les feuilles ; la salle lit en plus les
      cours des autres actifs (spark) et, tant que le plan n'est pas posé, les bougies qui allument le feu.
   5. Le mode qui change pendant que la salle est ouverte : elle se redessine sur place (jdModeAppliquer, et chaque seconde
      par sécurité), avec la disposition du mode.
   Au dessin du Mode Trading (ses blocs, ses couleurs, ses composants mt-*) et aux règles d'Apple pour les chiffres : le vert
   ne dit qu'un gain, le rouge une perte, l'ambre de la salle ce qui avertit (« Hors règle », un stop qui approche) ; l'or
   pour la seule action principale (« Ouvrir une position », « Poser mon plan »). Jamais un conseil d'achat ou de vente. */

var SWT={rendu:'',prefVu:null,charge:0,aFaire:{},tA:0,dp:null};
function swtSw(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swtOk(){return typeof MT!=='undefined'&&typeof swS==='function'}

/* ══════════ 1. Les blocs nommés selon le mode ══════════
   Un getter sur le titre, le sous-titre, le nom court et l'icône : chaque lecture (l'en-tête, le briefing, les bulles, le
   journal, Personnaliser) dit le nom du mode en cours ; la couleur ne change pas. */
var SWT_BLOCS={
  comptes:{t:'Tes positions',s:'Gardées la nuit, le week-end, à travers les annonces',n:'Tes positions',i:'positions'},
  discipline:{s:'Tes règles du swing, à cocher'}
};
if(typeof MT_ICO!=='undefined')Object.assign(MT_ICO,{
  positions:'<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12.2l8.5 4.5 8.5-4.5"/><path d="M3.5 16.4l8.5 4.5 8.5-4.5"/>',
  cycle:'<path d="M19.6 9.2A8 8 0 0 0 5.4 6.6L3.8 8.4M3.8 3.8v4.6h4.6M4.4 14.8a8 8 0 0 0 14.2 2.6l1.6-1.8M20.2 20.2v-4.6h-4.6"/>'
});
(function(){
  if(typeof MT_BLOCS==='undefined')return;
  Object.keys(SWT_BLOCS).forEach(function(b){
    var B=MT_BLOCS[b];if(!B)return;
    Object.keys(SWT_BLOCS[b]).forEach(function(k){
      var v=B[k];
      Object.defineProperty(B,k,{configurable:true,enumerable:true,get:function(){return swtSw()?SWT_BLOCS[b][k]:v},set:function(x){v=x}});
    });
  });
})();

/* ══════════ 2. La disposition du swing ══════════ */
var SWT_DEF={
  mur:{blocs:[['briefing',0,0,12],['comptes',0,1,8],['chrono',8,1,4],['fed',0,2,4],['oblig',4,2,4],['fil',8,2,4],['niveaux',0,3,4],['carte',4,3,4],['discipline',8,3,4],['mouvement',0,4,4],['lourds',4,4,4]]
    .map(function(a){return {b:a[0],x:a[1],y:a[2],w:a[3],h:30,auto:true}}),caches:['discipline','mouvement','lourds']},
  colonne:{blocs:['briefing','comptes','chrono','fed','oblig','niveaux','carte','fil','discipline','mouvement','lourds'].map(function(b,i){return {b:b,x:0,y:i,w:1,h:30,auto:true}}),
    caches:['discipline','mouvement','lourds']}
};
// Les éléments de la bibliothèque ajoutés en Swing (lus avant que la salle ait ses réglages : au premier mtPref).
function swtBibSw(){
  var P=typeof MT!=='undefined'&&MT.pref;
  if(P)return P.sw&&P.sw.bib&&typeof P.sw.bib==='object'?P.sw.bib:{};
  try{var r=JSON.parse(localStorage.getItem(typeof MT_CLE!=='undefined'?MT_CLE:'jd-mt')||'{}');return r&&r.sw&&r.sw.bib&&typeof r.sw.bib==='object'?r.sw.bib:{}}catch(_){return {}}
}
function swtInst(P,sw){var o={},B=P.sw&&P.sw.bib||{};Object.keys(P.biblio||{}).forEach(function(k){if(!!B[k]===sw)o[k]=P.biblio[k]});return o}
// Une disposition sûre pour le swing : la règle de mtDispoPropre, avec la disposition par défaut du swing et ses seuls éléments.
function swtDispoPropre(d,f,P){
  var av=MT_DEF[f];MT_DEF[f]=SWT_DEF[f];
  try{return SWT.dp(d,f,swtInst(P,true))}finally{MT_DEF[f]=av}
}
// Les réglages de la salle, avec ceux du swing (pref.sw : mur, colonne, bib) remis d'aplomb une fois par lecture des réglages.
// Jamais appelé en mode Scalping : ses réglages restent ceux d'avant, au caractère près.
function swtPref(){
  var P=mtPref();
  if(SWT.prefVu!==P||!P.sw){
    var S=P.sw&&typeof P.sw==='object'&&!Array.isArray(P.sw)?P.sw:{},bib={};
    if(S.bib&&typeof S.bib==='object')Object.keys(S.bib).forEach(function(k){if(P.biblio&&P.biblio[k])bib[k]=1});
    P.sw={bib:bib};
    P.sw.mur=swtDispoPropre(S.mur,'mur',P);P.sw.colonne=swtDispoPropre(S.colonne,'colonne',P);
    SWT.prefVu=P;
  }
  return P;
}
function swtFormat(P){return P.format==='colonne'?'colonne':'mur'}

/* ══════════ 3. Les sources ══════════
   La salle lit déjà les cotes (toutes les minutes), le direct estimé (toutes les 5 s pendant la séance de Wall Street),
   l'agenda, la Fed et les résultats : ils passent au carnet du swing quand ils sont plus frais que les siens. */
function swtMiroir(){
  if(!swtOk()||typeof swSrc!=='function')return;
  try{
    var put=function(k,d,t){if(!d||!t)return;var S=swSrc(k);if(!S.d||!S.ok||t>S.ok){S.d=d;S.ok=t;if(!S.t||t>S.t)S.t=t;S.err=false}};
    if(MT.cotes&&MT.cotes.c&&!MT.cotes.err&&Object.keys(MT.cotes.c).length)put('cotes',MT.cotes.c,MT.cotes.t);
    if(MT.direct&&MT.direct.d)put('direct',MT.direct.d,MT.direct.t);
    if(MT.agenda&&MT.agenda.evts&&!MT.agenda.err)put('agenda',{evts:MT.agenda.evts,faibles:MT.agenda.faibles||[],sem:MT.agenda.sem||[]},MT.agenda.t);
    if(MT.fed&&MT.fed.d&&!MT.fed.err)put('fed',MT.fed.d,MT.fed.t);
    if(MT.resultats&&Array.isArray(MT.resultats.r)&&MT.resultats.t)put('res',MT.resultats.r,MT.resultats.t);
  }catch(_){}
}
// Ce que la salle ne lit pas elle-même : les cours des autres actifs (actions, crypto…) et, tant que le plan de la semaine
// n'est pas posé, les bougies qui allument son feu (chaque source garde son délai : rien n'est relu pour rien).
function swtCharger(){
  if(typeof swCharger!=='function')return;
  try{
    var P=swOuvertes();
    var autres=P.map(swInst).filter(function(I){return !I.c&&I.y}).map(function(I){return I.y}).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,20);
    if(autres.length)swCharger('spark',autres.join(','));
    var pl=swPlan();
    if(!(pl&&pl.posee))swMarches().forEach(function(m){swCharger('j',m);swCharger('w',m)});
  }catch(e){console.error('mode trading, swing :',e)}
}

/* ══════════ 4. Les positions, lues une fois par rendu ══════════ */
// Les comptes actifs qui portent une position ouverte (dans l'ordre des comptes de la salle).
function swtSel(){
  var d=getUserData()||{},A=d.accounts||{},o={};
  swOuvertes(d).forEach(function(p){(p.comptes||[]).forEach(function(k){var a=A[k];if(a&&(a.state||'active')==='active')o[k]=1})});
  return (typeof mtActifs==='function'?mtActifs():Object.keys(A)).filter(function(n){return o[n]});
}
/* Chaque position : le cours (le direct estimé quand il est frais), le latent (tous ses comptes), le R, le stop, la distance
   au stop et la part du chemin entrée → stop déjà faite (0 % à l'entrée et du bon côté, 100 % au stop), le risque au stop,
   le compte le plus exposé (le risque face à son drawdown restant), ce qui l'attend (swAlertes) et la règle de nuit. */
function swtLire(now){
  swtMiroir();
  var d=getUserData()||{},A=d.accounts||{};
  var L=swOuvertes(d).map(function(p){
    var I=swInst(p),c=swCours(p),n=swNbC(p),pl1=c?swPL1(p,c.p):null,r1=swRisque1(p);
    var st=swNum(+p.stop)?+p.stop:null,tot=st!=null&&swNum(+p.entree)?(p.entree-st)*swDir(p):null;
    var fait=c&&tot>0?Math.min(1,Math.max(0,(p.entree-c.p)*swDir(p)/tot)):null;
    var cs=(p.comptes||[]).filter(function(k){return A[k]}),pire=null;
    cs.forEach(function(k){var E=swDD(A[k]);if(E&&E.room>0&&r1!=null&&r1>0){var q=r1/E.room;if(!pire||q>pire.q)pire={k:k,q:q}}});
    return {p:p,I:I,c:c,n:n,pl1:pl1,pl:pl1!=null?pl1*n:null,R:c?swRmult(p,c.p):null,r1:r1,ris:r1!=null&&r1>0?r1*n:0,verr:r1!=null&&r1<0?-r1*n:0,
      st:st,dist:c&&st!=null?Math.abs(c.p-st):null,tot:tot,fait:fait,cs:cs,pire:pire,al:swAlertes(p,c,now),regle:swRegle(p,now)};
  });
  var X={L:L,lat:0,n:0,ris:0,verr:0,sans:0,est:false,fut:false,hors:0};
  L.forEach(function(x){
    if(x.pl!=null){X.lat+=x.pl;X.n++}
    if(x.c&&x.c.est)X.est=true;if(x.I.fut)X.fut=true;
    if(x.st==null)X.sans++;X.ris+=x.ris;X.verr+=x.verr;
    if(x.regle.some(function(r){return r.etat==='hors'}))X.hors++;
  });
  return X;
}
function swtTon(v){return v>0?'swt-h':v<0?'swt-b':''}
function swtR(v){return v==null||!swNum(v)?'R inconnu':(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R'}
function swtDist(x){
  if(x.dist==null)return '—';
  return x.I.fut?swPts(x.dist,x.p.sym).replace(/^[+−-]/,''):'$'+x.dist.toLocaleString('en-US',{maximumFractionDigits:2});
}
// « 3 positions ouvertes, 1 sans stop » (les bulles, le compte à rebours, le chrono).
function swtExpoTxt(X){
  if(!X||!X.L.length)return '';
  return swPlur(X.L.length,'position ouverte','positions ouvertes')+(X.sans?', '+X.sans+' sans stop':'');
}
// « à 23:00 », « demain à 23:00 », « lundi à 00:00 » (heure de Paris).
function swtQuand(ms,now){
  var j=mtParts(ms,'Europe/Paris').iso,auj=mtParts(now,'Europe/Paris').iso;
  return (j===auj?'':j===mtIsoPlus(auj,1)?'demain ':mtJourTxt(ms,{weekday:'long'})+' ')+'à '+mtHM(ms);
}
// Les icônes des alertes du cockpit (symboles façon SF Symbols), dans le jeu au trait de la salle.
var SWT_ALI={exclamationmark_triangle:'alerte',checkmark_shield:'bouclier',clock:'horloge',building_columns:'banque',percent:'agenda',person_2:'agenda',
  chart_bar:'agenda',chart_bar_square:'lourds',hourglass:'chrono',arrow_2_circlepath:'cycle',calendar:'agenda',lock:'alerte',calendar_today:'agenda'};
// Le plan de la semaine en cours : son feu (posé, sinon tel que les voyants l'allument quand ta forme est dite) et la part du
// drawdown restant qu'une position peut coûter.
function swtFeuSem(now){
  var d=getUserData()||{},pl=swPlan(d),forme=pl&&swNum(pl.forme)?pl.forme:null,F=null;
  if(pl&&pl.posee&&pl.feu)return {pl:pl,forme:forme,feu:pl.feu,s:swNum(pl.s)?pl.s:null,pose:true,rm:swRisqueMax(pl.feu,d)};
  try{F=swFeu(swLectures(now),forme)}catch(_){F=null}
  return {pl:pl,forme:forme,feu:F&&F.feu,s:F&&F.max?F.s:null,pose:false,rm:F&&F.feu?swRisqueMax(F.feu,d):null,F:F};
}

/* ══════════ 5. Le bloc « Tes positions » ══════════ */
function swtPositionHTML(x,now){
  var p=x.p,I=x.I,c=x.c,A=(getUserData()||{}).accounts||{},sens=p.sens==='short'?'Short':'Long',o=swOuvMs(p),id=swE(p.id);
  // Un compte démo (outils/demo/) porte la pastille « Démo », après les comptes réels de la position.
  var cs=typeof dmopReelsDabord==='function'?dmopReelsDabord(x.cs):x.cs;
  var cps=cs.length?cs.map(function(k){var f=String(A[k].propFirm||'');return '<span class="swt-cp'+(typeof estDemo==='function'&&estDemo(A[k])?' demo':'')+'">'+(typeof fLogo==='function'&&fLogo(f,'mt-lg')||'<i>'+swE(f.slice(0,2)||'?')+'</i>')+'<b>'+swE(swNom(k))+'</b>'+(typeof dmopPil==='function'?dmopPil(A[k]):'')+'</span>'}).join('')
    :'<span class="swt-cp hc">Hors compte Minotor</span>';
  var px=c?(c.est?'≈ ':'')+swPx(c.p,p.sym):'—';
  var src=c?(c.est?'direct estimé':I.fut?'différé ~10 min':'différé'):(swErr('cotes')?'source indisponible':'le cours arrive…');
  var stK=x.st==null?{c:'swt-k-r',v:'Sans stop',s:'perte non bornée'}
    :x.tot!=null&&x.tot<=0?{c:'',v:swtDist(x),s:'stop '+swPx(x.st,p.sym)+' · '+(x.tot===0?'au point mort':'gain verrouillé')}
    :{c:x.fait!=null&&x.fait>=.8?'swt-k-r':x.fait!=null&&x.fait>=.5?'swt-k-o':'',v:swtDist(x),s:'stop '+swPx(x.st,p.sym)+(x.fait>0?' · '+Math.round(x.fait*100)+' % du chemin':'')};
  var riK=x.r1==null?{l:'Risque au stop',v:'—',c:'',s:'sans stop'}
    :x.r1<0?{l:'Verrouillé au stop',v:swUsd(x.verr),c:'swt-h',s:x.n>1?swUsd(-x.r1)+' par compte':'le stop protège ce gain'}
    :{l:'Risque au stop',v:swUsd(x.ris),c:'',s:x.pire?Math.round(x.pire.q*100)+' % du DD · '+swE(swNom(x.pire.k)):x.n>1?swUsd(x.r1)+' par compte':x.cs.length?'drawdown non renseigné':'hors compte'};
  var al=x.al.map(function(a){var t=a.t==='neg'?'swt-r':a.t==='ora'?'swt-o':'';
    return '<span class="'+t+'" data-tip="'+swE(a.d)+'">'+mtIco(SWT_ALI[a.sf]||'alerte')+'<b>'+swE(a.l)+'</b>'+(a.cd?'<em data-mt-dans="'+a.cd+'">'+mtDuree(a.cd-now)+'</em>':'')+'</span>'}).join('');
  return '<article class="swt-p" id="mt-swp-'+id+'" aria-label="'+swE(sens+' '+I.court)+'">'
    +'<header><span class="swt-ic" aria-hidden="true">'+swE((I.fut?I.court:I.y).slice(0,5))+'</span>'
      +'<div class="swt-p-n"><b><span>'+swE(I.nom)+'</span><em class="swt-sens" data-lx="non">'+sens+'</em></b>'
        +'<small>'+swPlur(+p.qty||1,I.fut?'contrat':'unité')+(x.n>1?' × '+x.n+' comptes':'')+(o!=null?' · tenue '+swDuree(now-o):'')+'</small></div></header>'
    +'<div class="swt-p-cs">'+cps+'</div>'
    +'<div class="mt-cpt-g swt-g">'
      +'<div class="mt-kv" data-tip="'+swE('Entrée '+swPx(+p.entree,p.sym)+(c?' · cours '+swPx(c.p,p.sym)+(c.est?', estimé en direct d’après son indice (à quelques points du vrai cours)':', '+src):''))+'"><em>Entrée → cours</em><b>'+px+'</b><small>entrée '+swPx(+p.entree,p.sym)+' · '+src+'</small></div>'
      +'<div class="mt-kv"><em>Latent</em><b class="'+(x.pl==null?'':swtTon(x.pl))+'">'+(x.pl==null?'—':swUsd(x.pl,true))+'</b><small>'+swtR(x.R)+(x.n>1&&x.pl1!=null?' · '+swUsd(x.pl1,true)+' par compte':'')+'</small></div>'
      +'<div class="mt-kv '+stK.c+'"'+(x.tot>0?' data-tip="'+swE('La part du chemin de l’entrée au stop que le cours a déjà faite : 0 % à l’entrée (ou du bon côté), 100 % au stop.')+'"':'')+'><em>Stop</em><b>'+stK.v+'</b><small>'+stK.s+'</small></div>'
      +'<div class="mt-kv"><em>'+riK.l+'</em><b class="'+riK.c+'">'+riK.v+'</b><small>'+riK.s+'</small></div>'
    +'</div>'
    +(al?'<div class="swt-al">'+al+'</div>':'')
    +(p.invalid||p.these?'<p class="swt-p-th"'+(p.these?' data-tip="'+swE('Ta thèse : '+p.these)+'"':'')+'>'+(p.invalid?'<em>Invalidée si</em> '+swE(p.invalid):'<em>Ta thèse</em> '+swE(p.these))+'</p>':'')
    +'<div class="swt-p-a">'
      +'<button type="button" class="mt-bt" data-id="'+id+'" data-mf="swp-stop-'+id+'" onclick="swtStop(this.dataset.id)" aria-haspopup="dialog" aria-label="'+swE('Déplacer le stop de '+sens.toLowerCase()+' '+I.court)+'">'+mtIco('reglage')+'<span>Déplacer le stop</span></button>'
      +'<button type="button" class="mt-bt" data-id="'+id+'" data-mf="swp-fermer-'+id+'" onclick="swtFermer(this.dataset.id)" aria-haspopup="dialog" aria-label="'+swE('Clôturer '+sens.toLowerCase()+' '+I.court)+'">'+mtIco('ok')+'<span>Clôturer</span></button>'
    +'</div>'
  +'</article>';
}
// Un compte du swing en résumé : le drawdown restant avec le latent de ses positions, le risque au stop, la nuit. rm : ce que
// le plan de la semaine permet par position (quand le compte n'en porte aucune).
function swtCompteHTML(E,now,rm){
  var a=E.a,ph=typeof mtPhase==='function'?mtPhase(a):'challenge',DD=E.DD,F=E.F,dm=typeof estDemo==='function'&&estDemo(a);
  var ddv=E.ddLat!=null?E.ddLat:(DD&&isFinite(DD.room)?DD.room:null),pc=DD&&DD.base>0&&ddv!=null?Math.max(0,Math.min(100,ddv/DD.base*100)):null;
  // La nuit : la règle de sa formule (le comparateur : la nuit et le week-end, ou la nuit seule et le flat du vendredi), sinon
  // l'heure de flat de la firme ; « Ce compte l'autorise » la fait taire.
  var fl=F&&E.flat&&typeof mtFlat==='function'?mtFlat(F,now,E.sw):null;
  var nuit=E.nuitF?{v:'Autorisée',s:(E.formule?swE(E.formule)+' : ':'')+'nuit et week-end',c:''}
    :E.nuitM?{v:'Autorisée',s:'ce compte l’autorise',c:''}
    :!E.flat?{v:'—',s:'pas d’heure de flat',c:''}
    :E.hors?{v:'Hors règle',s:'à plat à '+swE(E.flat)+' chez '+swE(F.nom||'la firme'),c:'swt-k-o'}
    :E.ven&&!(fl&&fl>now)?{v:'Gardée',s:'à plat '+swE(E.flat),c:''}
    :{v:'À plat '+(fl?mtHM(fl):swE(E.flat)),s:fl&&fl>now?'dans <span data-mt-dans="'+fl+'">'+mtDuree(fl-now)+'</span>':swE(F.nom||''),c:fl&&fl>now&&fl-now<15*60000&&E.ouv.length?'swt-k-o':''};
  var tipN=E.nuitF?(E.formule||'Sa formule')+' garde la nuit et le week-end, d’après le comparateur : rien à régler.'
    :F&&E.flat?(E.ven?(E.formule||'Sa formule')+' garde la nuit, pas le week-end : à plat '+E.flat+' (heure de Paris), d’après le comparateur.'
      :(F.nom||'La firme')+' demande d’être à plat à '+E.flat+' (heure de Paris), d’après le comparateur.')+(E.nuitM?' Ce compte l’autorise : sa règle ne signale plus rien.':''):'';
  var q=DD&&DD.room>0&&E.ris>0?E.ris/DD.room:null;
  var risq=E.sans?{v:'Sans stop',c:'swt-k-r',s:'perte non bornée'}
    :E.ouv.length?{v:swUsd(E.ris),c:q!=null&&q>=.5?'swt-k-r':q!=null&&q>=.25?'swt-k-o':'',s:q!=null?Math.round(q*100)+' % du drawdown restant':E.verr?'gain verrouillé '+swUsd(E.verr):'—'}
    :rm!=null&&DD&&DD.room>0?{v:rm?swUsd(DD.room*rm/100):'Aucune',c:'',s:rm?'ce que ton plan permet par position':'ton feu est au stop'}
    :{v:'—',c:'',s:'aucune position'};
  return '<article class="mt-cpt swt-c '+ph+(dm?' demo':'')+'">'
    +'<header><span class="mt-cpt-lg">'+(typeof fLogo==='function'&&fLogo(a.propFirm||'','mt-lg')||'<i>'+swE(String(swNom(E.k)).slice(0,2))+'</i>')+'</span>'
      +'<div class="mt-cpt-n"><b>'+swE(swNom(E.k))+'</b><small>'+(dm&&typeof jdDemoPil==='function'?jdDemoPil()+'<span>'+(F&&F.nom?swE(F.nom):'')+(E.ouv.length?(F&&F.nom?' · ':'')+swPlur(E.ouv.length,'position'):'')+'</span>'
        :'<i class="mt-ph '+ph+'"></i><span>'+(typeof MT_PH!=='undefined'?MT_PH[ph]:'')+(F&&F.nom?' · '+swE(F.nom):'')
        +(E.ouv.length?' · '+swPlur(E.ouv.length,'position'):'')+'</span>')+'</small></div></header>'
    +'<div class="mt-cpt-g swt-g3">'
      +(DD&&pc!=null?'<div class="mt-kv dd '+(pc<25?'rouge':pc<50?'ambre':'')+'" data-tip="'+swE('Drawdown restant '+swUsd(DD.room)+' sur '+swUsd(DD.base)+(E.latN?' ; avec le latent de ses positions ('+swUsd(E.lat,true)+') : '+swUsd(ddv):''))+'">'
          +'<em>Drawdown'+(E.latN?' avec le latent':'')+'</em><b>'+swUsd(ddv)+'</b><i style="--w:'+pc.toFixed(1)+'%"></i></div>'
        :'<div class="mt-kv" data-tip="Drawdown non renseigné"><em>Drawdown</em><b class="gris">—</b></div>')
      +'<div class="mt-kv '+risq.c+'"><em>Risque au stop</em><b>'+risq.v+'</b><small>'+risq.s+'</small></div>'
      +'<div class="mt-kv '+nuit.c+'"'+(tipN?' data-tip="'+swE(tipN)+'"':'')+'><em>La nuit</em><b>'+nuit.v+'</b><small>'+nuit.s+'</small></div>'
    +'</div></article>';
}
function swtComptesHTML(now,rm){
  var d=getUserData()||{},A=d.accounts||{},po=typeof swcPortes==='function'?swcPortes(d):{};
  var K=(typeof mtActifs==='function'?mtActifs():Object.keys(A)).filter(function(k){var a=A[k];return a&&typeof a==='object'&&(typeof jdCompteDuMode!=='function'||jdCompteDuMode(k,'swing',d,po))});
  if(!K.length)return '';
  var avec=[],sans=[];
  K.forEach(function(k){var E=typeof swcEtat==='function'?swcEtat(k,d,now):null;if(!E)return;(E.ouv.length||rm!=null?avec:sans).push(E)});
  var h='<div class="mt-st">Tes comptes en swing<em>'+K.length+'</em></div>';
  if(avec.length)h+='<div class="mt-cpts swt-cs">'+avec.map(function(E){return swtCompteHTML(E,now,rm)}).join('')+'</div>';
  if(sans.length)h+='<p class="mt-src swt-sans">Sans position : '+sans.map(function(E){return swE(swNom(E.k))}).join(', ')+'.</p>';
  return h;
}
function swtPositions(el,x){
  var now=Date.now(),X=swtLire(now),d=getUserData()||{},S=swS(d),A=d.accounts||{};
  var blc=document.getElementById('mt-b-comptes'),ae=document.activeElement,avait=!!(blc&&ae&&ae!==blc&&blc.contains(ae)),mf=avait&&ae.getAttribute('data-mf');
  if(x)x.innerHTML=!X.L.length?''
    :X.est?'<span class="mt-pil mt-pil-dir" data-tip="Le NQ, l’ES et le Dow estimés en direct d’après leur indice : à quelques points du vrai cours. Les autres actifs restent différés."><i aria-hidden="true"></i>Estimé en direct</span>'
    :'<span class="mt-pil gris" data-tip="Les cours des futures arrivent avec une dizaine de minutes de retard (source gratuite) ; pendant la séance de Wall Street, le NQ, l’ES et le Dow sont estimés en direct.">Différé ~10 min</span>';
  var h='';
  if(!X.L.length){
    var FS=swtFeuSem(now),rm=FS.feu?FS.rm:null;
    h+='<div class="swt-vide">'+mtVide('Aucune position ouverte','Note ta position dans ton carnet : son entrée, son stop, ses cibles. La salle suit alors son risque, la nuit, le week-end et les annonces qui l’attendent.')
      +'<ul class="swt-vide-l">'
        +'<li>'+mtIco('agenda')+'<span>'+(FS.pose?'Ton plan de la semaine : <b>'+SW_FEUX[FS.feu].l+'</b> · '+(FS.rm?FS.rm+' % du drawdown restant par position au plus':'aucune nouvelle position'):FS.feu?'Ton feu de la semaine : <b>'+SW_FEUX[FS.feu].l+'</b>, pas encore posé (le briefing).':'Ton plan de la semaine n’est pas posé : ta forme d’abord, dans le briefing.')+'</span></li>'
        +'<li>'+mtIco('bouclier')+'<span>Une firme qui demande d’être à plat chaque soir ne laisse pas une position passer la nuit : choisis un compte dont la formule la garde (le comparateur, en mode swing) ou que ta firme autorise (« Ce compte l’autorise », dans le tableau de bord).</span></li>'
      +'</ul>'
      +'<div class="mt-dsc-a"><button type="button" class="mt-bt or" data-mf="swp-ouvrir" onclick="swtOuvrir()" aria-haspopup="dialog">'+mtIco('plus')+'<span>Ouvrir une position</span></button></div></div>'
      +swtComptesHTML(now,rm);
  }else{
    var k=function(l,v,cls,s){return '<div class="swt-x-k"><em>'+l+'</em><b class="'+(cls||'')+'">'+v+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'};
    h+='<div class="swt-x">'
      +k('Latent',X.n?swUsd(X.lat,true):'—',X.n?swtTon(X.lat):'',X.n<X.L.length?(X.L.length-X.n)+' sans cours':'')
      +k('Risque au stop',X.sans&&!X.ris?'Sans stop':swUsd(X.ris),X.sans&&!X.ris?'swt-b':'',X.sans?swPlur(X.sans,'position')+' sans stop':X.verr?'verrouillé '+swUsd(X.verr):'si tous tes stops sautaient')
      +k('Positions',String(X.L.length),'',X.hors?swPlur(X.hors,'hors règle','hors règle'):'')
      +'<button type="button" class="mt-bt or swt-ouvrir" data-mf="swp-ouvrir" onclick="swtOuvrir()" aria-haspopup="dialog">'+mtIco('plus')+'<span>Ouvrir une position</span></button>'
    +'</div>';
    // Les lignes du haut : la fermeture du week-end, la nuit, l'annonce qui vient.
    var lg=[],W=typeof swcWe==='function'?swcWe(now):null;
    if(W&&W.dedans)lg.push('<p class="mt-ln swt-ln-o">'+mtIco('lune')+'<span>Marché fermé · réouverture <b>'+swtQuand(W.rouvre,now)+'</b> · <b>'+swPlur(X.L.length,'position exposée','positions exposées')+'</b> au gap</span><em data-mt-dans="'+W.rouvre+'">'+mtDuree(W.rouvre-now)+'</em></p>');
    else if(W&&W.proche)lg.push('<p class="mt-ln'+(W.ferme-now<3*3600e3?' swt-ln-o':'')+'">'+mtIco('lune')+'<span>Fermeture du week-end <b>'+swtQuand(W.ferme,now)+'</b> · <b>'+swPlur(X.L.length,'position exposée','positions exposées')+'</b></span><em data-mt-dans="'+W.ferme+'">'+mtDuree(W.ferme-now)+'</em></p>');
    var H={},fl=null;
    X.L.forEach(function(z){z.regle.forEach(function(r){if(r.etat!=='hors')return;var f=r.F&&r.F.nom||'La firme';(H[f]=H[f]||[]);if(H[f].indexOf(r.k)<0)H[f].push(r.k)})});
    swtSel().forEach(function(kk){if(S.overnight[kk]||!A[kk])return;var N=swNuitDe(A[kk]),t=N.F&&N.flat?swFlatMs(N.F,now,N.sw):null;if(t&&t>now&&(!fl||t<fl.t))fl={t:t,k:kk}});
    var nh=Object.keys(H);
    if(nh.length)lg.push('<p class="mt-ln swt-ln-o">'+mtIco('bouclier')+'<span><b>Hors règle</b> · gardée'+(X.hors>1?'s':'')+' la nuit chez '+swE(nh.map(function(f){return f+(H[f].length>1?' ('+H[f].length+' comptes)':'')}).join(', '))+'</span></p>');
    if(fl)lg.push('<p class="mt-ln'+(fl.t-now<15*60000?' swt-ln-o':'')+'">'+mtIco('horloge')+'<span>À plat à <b>'+mtHM(fl.t)+'</b> · '+swE(swNom(fl.k))+'</span><em data-mt-dans="'+fl.t+'">'+mtDuree(fl.t-now)+'</em></p>');
    var N=mtProchaine(now),Z=N&&N.phase!=='tombe'&&N.ts-now<12*3600e3&&typeof mtZones==='function'?mtZones(N):null,zn=Z?Z.G.reduce(function(s,g){return s+g.noms.length},0):0;
    if(zn)lg.push('<p class="mt-ln swt-ln-o">'+mtIco('alerte')+'<span><b>'+swPlur(zn,'compte')+'</b> à mettre à plat pour '+swE(mtNomCourt(N.evts[0]))+'</span><em>'+mtHM(N.ts)+'</em></p>');
    if(lg.length)h+='<div class="mt-cpt-tete">'+lg.join('')+'</div>';
    h+='<div class="mt-cpt-l"><div class="swt-ps">'+X.L.map(function(z){return swtPositionHTML(z,now)}).join('')+'</div>'+swtComptesHTML(now,null)+'</div>';
  }
  if(el._swtH!==h){el._swtH=h;el.innerHTML=h}
  // Une position clôturée (son bouton parti) : le focus revient au bloc.
  if(avait&&!blc.contains(document.activeElement)&&!(mf&&el.querySelector('[data-mf="'+mf+'"]')))try{blc.focus({preventScroll:true})}catch(_){}
}
// Les gestes : les feuilles du cockpit (outils/swing/positions.js), par-dessus la salle, avec les cours les plus frais.
function swtOuvrir(){swtMiroir();if(typeof swPosOuvrir==='function')swPosOuvrir()}
function swtStop(id){swtMiroir();if(typeof swPosStop==='function')swPosStop(id)}
function swtFermer(id){swtMiroir();if(typeof swPosFermer==='function')swPosFermer(id)}

/* ══════════ 6. Ta discipline : les règles du swing ══════════ */
var SWT_HEURES=/^Trader uniquement (de |en )/i;
function swtDscEtat(){
  if(typeof riskItems!=='function'||typeof riskData!=='function')return null;
  var k=todayISO(),R=riskData(),dj=R.days[k]||{},ch=dj.checks||{},d=getUserData()||{},po=typeof swcPortes==='function'?swcPortes(d):{},reg={};
  try{(typeof dscRegles==='function'?dscRegles():[]).forEach(function(r){if(r&&r.id)reg[r.id]=r})}catch(_){}
  var it=riskItems(k).filter(function(i){
    if(i.group==='Horaires')return false;
    if(i.compte&&typeof jdCompteDuMode==='function'&&!jdCompteDuMode(i.compte,'swing',d,po))return false;
    var r=i.regle?reg[i.regle]:null;
    if(r&&r.mode==='scalping')return false;
    if(!(r&&r.mode==='swing')&&SWT_HEURES.test(String(i.label||'').trim()))return false;
    return true;
  });
  return {it:it,ch:ch,done:it.filter(function(i){return ch[i.key]}).length,tot:it.length};
}
// Ce que Minotor voit maintenant, à côté d'une règle du swing qu'il sait lire (jamais un conseil : un état).
function swtDscTag(i,X,now){
  var t=String(i.label||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),L=X.L;
  if(/plan de la semaine/.test(t)){var pl=swPlan();return pl&&pl.posee?['vert','maintenant : posé '+(pl.jour&&pl.jour!==swAuj()?swJourC(pl.jour)+' ':'')+'à '+pl.posee]:['ambre','maintenant : pas encore posé']}
  if(!L.length)return null;
  if(/stop/.test(t)&&/entree|pose/.test(t))return X.sans?['ambre','maintenant : '+swPlur(X.sans,'position')+' sans stop']:['vert','maintenant : '+(L.length>1?'tes '+L.length+' positions ont':'ta position a')+' un stop'];
  if(/a plat/.test(t)&&/regle|firme/.test(t))return X.hors?['ambre','maintenant : '+swPlur(X.hors,'position gardée','positions gardées')+' hors règle']:['vert','maintenant : aucune position hors règle'];
  if(/risque par position/.test(t)){
    var FS=swtFeuSem(now);if(!FS.pose)return null;
    if(!FS.rm)return ['ambre','maintenant : ton feu de la semaine est au stop'];
    var over=L.filter(function(x){return x.pire&&x.pire.q*100>FS.rm}).sort(function(a,b){return b.pire.q-a.pire.q});
    return over.length?['ambre','maintenant : '+over[0].I.court+' à '+Math.round(over[0].pire.q*100)+' % du drawdown (ton plan : '+FS.rm+' %)']:['vert','maintenant : chaque position sous '+FS.rm+' % du drawdown'];
  }
  if(/annonce/.test(t)&&/proteg/.test(t)){
    var N=mtProchaine(now);if(!N||N.phase==='tombe'||N.ts-now>24*3600e3)return null;
    return ['ambre','maintenant : '+mtNomCourt(N.evts[0])+' '+swtQuand(N.ts,now)+' · '+swtExpoTxt(X)];
  }
  if(/week-end/.test(t)&&/exposition/.test(t)){
    var W=swcWe(now);if(!W.proche&&!W.dedans)return null;
    return ['ambre','maintenant : '+swPlur(L.length,'position exposée','positions exposées')+' au week-end'];
  }
  return null;
}
// La frise de la semaine (heure de Paris) : la séance des futures de chaque jour, le week-end fermé, maintenant.
function swtSemaineHTML(now){
  var p=mtParts(now,'Europe/Paris'),auj=p.iso,lun=mtIsoPlus(auj,-((mtWd(auj)+6)%7)),tot=7*1440;
  var mP=function(ms){var q=mtParts(ms,'Europe/Paris');return swEcart(lun,q.iso)*1440+q.h*60+q.mi};
  var pc=function(m){return (Math.max(0,Math.min(tot,m))/tot*100).toFixed(2)};
  var seg=function(de,a,cls,tip){return '<i class="'+cls+'" style="left:'+pc(de)+'%;width:'+(pc(a)-pc(de)).toFixed(2)+'%" data-tip="'+swE(tip)+'"></i>'};
  var h='',lab='',J=['Lun','Mar','Mer','Jeu','Ven'];
  for(var i=0;i<5;i++){
    var ny=mtIsoPlus(lun,i),de=mP(mtNyMs(mtIsoPlus(ny,-1),1080)),a=mP(mtNyMs(ny,1020)),jour=mtIsoPlus(lun,i);
    h+=seg(de,a,'swt-j'+(jour===auj?' auj':jour<auj?' passe':''),swJourL(jour).replace(/^./,function(c){return c.toUpperCase()})+' · séance des futures de '+mtHM(mtNyMs(mtIsoPlus(ny,-1),1080))+' à '+mtHM(mtNyMs(ny,1020)));
    lab+='<span style="left:'+pc((de+a)/2)+'%">'+J[i]+'</span>';
  }
  var W=typeof swcWe==='function'?swcWe(now):null,fe=W?mP(W.ferme):5*1440-60,ro=W?mP(W.rouvre):tot;
  if(fe<tot)h+=seg(fe,Math.min(tot,ro),'swt-we','Le week-end : le marché ferme vendredi à '+(W?mtHM(W.ferme):'23:00')+' et rouvre à '+(W?mtHM(W.rouvre):'00:00')+' (heure de Paris)');
  lab+='<span style="left:'+pc((fe+tot)/2)+'%">Week-end</span>';
  var m=mP(now);
  return '<div class="mt-ses swt-sem">'
    +'<div class="mt-ses-l">'+h+'<b class="mt-ses-now" style="left:'+pc(m)+'%"><em>'+mtDeux(p.h)+':'+mtDeux(p.mi)+'</em></b></div>'
    +'<div class="mt-ses-e swt-sem-e">'+lab+'</div></div>';
}
function swtDiscipline(el,x){
  var DS=swtDscEtat(),now=Date.now();
  if(!DS){if(x)x.innerHTML='';el.innerHTML=mtVide('La Discipline n’est pas chargée');return}
  var it=DS.it,ch=DS.ch,done=DS.done,tot=DS.tot,pct=tot?Math.round(done/tot*100):0,X=swtLire(now),FS=swtFeuSem(now),W=typeof swcWe==='function'?swcWe(now):null;
  if(x)x.innerHTML=tot?'<span class="mt-pil mt-dsc-sc'+(done===tot?' plein':'')+'" data-tip="Tes règles du swing cochées aujourd’hui"><span><b>'+done+'</b>/'+tot+'</span></span>':'';
  var etat=FS.pose?'<span class="vert">'+mtIco('ok')+'Plan de la semaine posé · '+SW_FEUX[FS.feu].l+'</span>'
    :'<span class="ambre">'+mtIco('alerte')+'Plan de la semaine pas encore posé</span>';
  if(W&&X.L.length&&!W.dedans&&W.proche)etat+=' <span class="swt-sem-we">'+mtIco('lune')+'Fermeture du week-end '+swtQuand(W.ferme,now)+'</span>';
  var h='<div class="mt-dsc-v">'+swtSemaineHTML(now)+'<div class="mt-ses-s">'+etat+'</div>';
  if(!tot){
    h+=mtVide('Pas encore de règles du swing pour aujourd’hui','Pose tes règles dans la Discipline (en mode Swing, sa bibliothèque est celle du swing) : elles s’afficheront ici.')
      +'<div class="mt-dsc-a"><button type="button" class="mt-bt or" onclick="mtVersDiscipline()">'+mtIco('bouclier')+'Poser mes règles</button></div></div>';
    el.innerHTML=h;return;
  }
  var tag=function(i){var g=swtDscTag(i,X,now);return g?'<em class="mt-dsc-tag '+g[0]+'">'+swE(g[1])+'</em>':''};
  var item=function(i,m){
    var keys=m?m.keys:[i.key],nb=keys.filter(function(k){return ch[k]}).length,on=nb===keys.length,mix=nb>0&&!on;
    return '<button type="button" class="mt-it'+(on?' on':mix?' mix':'')+'" role="checkbox" aria-checked="'+(on?'true':mix?'mixed':'false')+'" data-k="'+swE(keys.length>1?JSON.stringify(keys):keys[0])+'" data-mf="dsc-'+swE(keys.join('|'))+'"'
      +' onclick="mtCocher('+(keys.length>1?'JSON.parse(this.dataset.k)':'this.dataset.k')+')">'
      +'<span class="mt-ck">'+mtIco(mix?'moins':'ok')+'</span><span class="mt-it-t"><b>'+swE(i.label)+'</b>'+(i.desc?'<small>'+swE(i.desc)+'</small>':'')+tag(i)+'</span>'
      +(keys.length>1?'<em class="mt-it-x" data-tip="'+swE(mtNoms(m.noms,6)+(mix?' · '+nb+' sur '+keys.length+' cochés':''))+'">×'+keys.length+'</em>':'')+'</button>';
  };
  var grp=function(t,L,lg){var ok=L.filter(function(i){return ch[i.key]}).length;
    return '<div class="mt-dsc-g"><div class="mt-st mt-dsc-gt">'+(lg||'')+'<span>'+t+'</span><em class="mt-dsc-n'+(ok===L.length?' vert':'')+'">'+ok+'/'+L.length+'</em></div>'+L.map(function(i){return item(i)}).join('')+'</div>'};
  h+='<div class="mt-dsc-an"><div class="mt-an'+(done===tot?' plein':'')+'" style="--p:'+pct+'" role="img" aria-label="'+pct+' % de tes règles du swing cochées"><b>'+pct+'<i>%</i></b></div>'
    +'<div><b>'+(done===tot?'Tout est tenu pour l’instant':'Tes engagements du swing')+'</b><span>'+done+' sur '+tot+' cochés · ils rejoignent ton bilan du soir</span></div></div></div>';
  h+='<div class="mt-dsc-l">';
  var gen=it.filter(function(i){return !i.compte}),par={};
  it.forEach(function(i){if(i.compte)(par[i.compte]=par[i.compte]||[]).push(i)});
  if(gen.length)h+=grp('Pour tous les comptes',gen);
  var avec=Object.keys(par);if(avec.length>1&&typeof dmopReelsDabord==='function')avec=dmopReelsDabord(avec);
  var GR=typeof mtGroupes==='function'?mtGroupes(avec,now):{G:[],seuls:[]},nG=GR.G.length,ouv=GR.G.map(function(g){return mtOuvert('d',g.cle,nG)});
  if(nG)h+='<div class="mt-gr-a"><span>Par groupe de comptes</span>'+mtGroupesToutHTML('d',ouv.some(Boolean))+'</div>';
  var dg=function(g,gi){
    var M=[],ix={};
    g.I.forEach(function(z){(par[z.n]||[]).forEach(function(i){
      var c=i.group+'\u0001'+i.label+'\u0001'+(i.desc||'');
      if(!ix[c]){ix[c]={i:i,keys:[],noms:[]};M.push(ix[c])}
      ix[c].keys.push(i.key);ix[c].noms.push(i.compte);
    })});
    var ok=M.filter(function(m){return m.keys.every(function(k){return ch[k]})}).length,pc2=M.length?Math.round(ok/M.length*100):0;
    var res='<span class="mt-gr-s dsc"><span class="mt-dsc-sc2'+(ok===M.length?' plein':'')+'"><span><b>'+ok+'</b>/'+M.length+'</span><i style="--w:'+pc2+'%"></i></span></span>';
    return mtGroupeHTML('d',g,ouv[gi],'mt-gd-'+gi,res,typeof mtGrSous==='function'?mtGrSous(g):g.I.length+' compte'+(g.I.length>1?'s':'')+' · '+swE(mtPhases(g.I)),
      '<div class="mt-dsc-gl">'+M.map(function(m){return item(m.i,m)}).join('')+'</div>');
  };
  h+=GR.G.map(function(g,gi){return g.demo?'':dg(g,gi)}).join('');
  GR.seuls.forEach(function(z){h+=grp(swE(swNom(z.n))+(z.demo&&typeof jdDemoPil==='function'?jdDemoPil():''),par[z.n],typeof fLogo==='function'?fLogo(z.a.propFirm||'','mt-lg'):'')});
  // Les groupes des comptes démo, après tout le réel (outils/demo/).
  h+=GR.G.map(function(g,gi){return g.demo?dg(g,gi):''}).join('');
  el.innerHTML='<div class="mt-dsc-cols">'+h+'</div></div>';
}

/* ══════════ 7. Le briefing du swing ══════════ */
var SWT_MOMENTS={
  asie:'La nuit asiatique : le marché est mince, un stop peut partir sur un mouvement court.',
  europe:'Londres a ouvert : tes positions ont passé la nuit, les niveaux de la nuit se dessinent.',
  avant:'Avant l’ouverture de Wall Street : relis tes positions, leurs stops et les annonces du jour.',
  ouverture:'Les 30 premières minutes : la volatilité est au plus haut, tes stops sont les plus exposés.',
  coeur:'Ton plan de la semaine, tes stops, ta thèse : rien d’autre.',
  fin:'La clôture approche : pense aux comptes qui demandent d’être à plat.',
  apres:'Wall Street a fermé : les résultats tombent, tes positions passent la nuit.',
  ferme:'Le marché est fermé : ce que tu gardes passe le week-end, exposé au gap de dimanche soir.',
  ferie:'Wall Street est fermée aujourd’hui : les futures tournent au ralenti.'
};
// Le bandeau du plan de la semaine : posé (le feu, la taille, le score, la part du drawdown), sinon ta forme d'abord (trois
// choix, ← →), le feu tel que les voyants l'allument et « Poser mon plan ».
var SWT_FEU_PJ={vert:'vert',ambre:'prudence',rouge:'stop'};
function swtPlanHTML(now){
  var FS=swtFeuSem(now),pl=FS.pl,FE=FS.feu?SW_FEUX[FS.feu]:null;
  if(FS.pose)return '<div class="mt-pj swt-pj '+SWT_FEU_PJ[FS.feu]+'"><span class="mt-pj-feu" aria-hidden="true"><i></i></span><div class="mt-pj-l"><b>'+FE.l+' · '+FE.t+'</b>'
      +'<span>Ton plan de la semaine'+(FS.s!=null?' · '+Math.round(FS.s)+'/10':'')+' · posé '+(pl.jour&&pl.jour!==swAuj()?swJourC(pl.jour)+' ':'')+'à '+swE(pl.posee)
        +(FS.rm?' · <b>'+FS.rm+' %</b> du drawdown restant par position au plus':' · aucune nouvelle position')+'</span></div>'
    +'<div class="mt-pj-a"><button type="button" class="mt-bt" data-mf="swt-plan" onclick="swtVersPlan()" data-tip="Ton plan dans le tableau de bord (la salle se ferme)">'+mtIco('agenda')+'<span>Revoir</span></button></div></div>';
  var fo='<div class="mt-rail petit swt-fo" role="radiogroup" aria-label="Ta forme cette semaine" onkeydown="swtFormeTouche(event)">'+SW_FORME.slice().reverse().map(function(z){var on=FS.forme===z.n;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on||FS.forme==null&&z.n===2?0:-1)+'" class="'+(on?'on':'')+'" data-n="'+z.n+'" data-mf="swt-fo-'+z.n+'" onclick="swtForme('+z.n+')" data-tip="'+swE(z.dit)+'">'+swE(z.mot)+'</button>'}).join('')+'</div>';
  if(FS.forme==null)return '<div class="mt-pj vide swt-pj"><span class="mt-pj-i">'+mtIco('agenda')+'</span><div class="mt-pj-l"><b>Ton plan de la semaine n’est pas posé</b>'
      +'<span>Ta forme d’abord : elle passe avant le feu de la semaine.</span></div><div class="mt-pj-a">'+fo+'</div></div>';
  return '<div class="mt-pj swt-pj '+(FE?SWT_FEU_PJ[FS.feu]:'vide')+'">'+(FE?'<span class="mt-pj-feu" aria-hidden="true"><i></i></span>':'<span class="mt-pj-i">'+mtIco('agenda')+'</span>')
    +'<div class="mt-pj-l"><b>'+(FE?FE.l+' · '+FE.t:'Ton feu arrive…')+'</b><span>Ton plan de la semaine, pas encore posé'+(FS.s!=null?' · '+Math.round(FS.s)+'/10':'')
      +(FE&&FS.F&&FS.F.parForme?' · ta forme le limite':'')+'</span></div>'
    +'<div class="mt-pj-a">'+fo+(FE?'<button type="button" class="mt-bt or" data-mf="swt-poser" onclick="swtPoser()">'+mtIco('ok')+'<span>Poser mon plan</span></button>':'')+'</div></div>';
}
function swtForme(n){if(typeof swForme==='function')swForme(n)}
function swtFormeTouche(e){
  var b=e.target.closest&&e.target.closest('[role="radio"]');if(!b)return;
  var L=[].slice.call(b.parentNode.querySelectorAll('[role="radio"]')),i=L.indexOf(b),j=i;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=Math.min(L.length-1,i+1);else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=Math.max(0,i-1);
  else if(e.key==='Home')j=0;else if(e.key==='End')j=L.length-1;else return;
  e.preventDefault();if(j!==i){L[j].focus();L[j].click()}
}
function swtPoser(){if(typeof swPlanPoser==='function')swPlanPoser()}
function swtVersPlan(){mtFermer();if(typeof swAller==='function')swAller('plan')}
function swtBriefing(el,x){
  if(typeof mtJournalPil==='function')mtJournalPil();else if(x)x.innerHTML='';
  var now=Date.now(),auj=mtParts(now,'Europe/Paris').iso,L=mtEvts(),Nv=MT.niveaux.n,C=MT.cotes.c,N=mtProchaine(now),X=swtLire(now),d=getUserData()||{},S=swS(d),A=d.accounts||{};
  var J=L.filter(function(e){return e.impact!=='Holiday'&&mtParts(e.ts,'Europe/Paris').iso===auj}),fort=J.filter(function(e){return e.impact==='High'});
  var fer=L.filter(function(e){return e.impact==='Holiday'&&mtParts(e.ts,'America/New_York').iso===mtParts(now,'America/New_York').iso});
  var nq=Nv&&Nv.NQ,vxn=C&&C.VXN,att=nq&&vxn&&vxn.p>0?(nq.veille&&nq.veille.c||nq.prix)*vxn.p/100/Math.sqrt(252):null;
  var jr=mtJourTxt(now,{weekday:'long',day:'numeric',month:'long'});
  var phrase=jr.charAt(0).toUpperCase()+jr.slice(1)+' · semaine '+swSemaine(swAuj()).n+' · '+(X.L.length?swPlur(X.L.length,'position ouverte','positions ouvertes'):'aucune position ouverte')
    +' · '+(fort.length?fort.length+' annonce'+(fort.length>1?'s':'')+' à fort impact':'aucune annonce à fort impact')+(fer.length?' · jour férié aux États-Unis':'');
  var lig=[],dans=function(ts){var dd=ts-now;return dd<3600e3?'<b data-mt-chrono="'+ts+'">'+mtChrono(dd)+'</b>':'<b data-mt-dans="'+ts+'">'+mtDuree(dd)+'</b>'};
  // Le chrono : la prochaine annonce forte et ce qu'elle trouve ouvert, ou le chiffre qui vient de tomber.
  if(N){
    var n0=swE(mtNomCourt(N.evts[0]))+(N.evts.length>1?' et '+(N.evts.length-1)+' autre'+(N.evts.length>2?'s':''):'');
    if(N.phase==='tombe'){
      var rr=null,ee=null;N.evts.some(function(e){var q=mtResultat(e);if(q){rr=q;ee=e}return !!q});
      lig.push({b:'chrono',p:100,h:rr?'<b>'+swE(mtNomCourt(ee))+' : '+swE(rr.actuel)+'</b> '+({haut:'au-dessus des attentes',bas:'en dessous des attentes',egal:'conforme aux attentes'}[rr.ecart]||'publié')
        +' ('+swE(rr.prevu||ee.prevu||'—')+' attendu)'+(X.L.length?' · '+swtExpoTxt(X):''):'<b>'+n0+'</b> vient de tomber · chiffre en attente'});
    }else{
      var ajd=mtParts(N.ts,'Europe/Paris').iso===auj,dn=N.ts-now;
      lig.push({b:'chrono',p:ajd?(N.phase==='calme'?92:100):X.L.length&&dn<24*3600e3?70:50,
        h:'<b>'+n0+'</b> '+(ajd?'à <b>'+mtHM(N.ts)+'</b>':mtJourTxt(N.ts,{weekday:'long'})+' à '+mtHM(N.ts))+(dn<12*3600e3?' · dans '+dans(N.ts):'')
          +(X.L.length?' · <b>'+swtExpoTxt(X)+'</b>':'')});
    }
  }else if(MT.agenda.evts||MT.agenda.err)lig.push({b:'chrono',p:30,h:'Aucune annonce à fort impact à venir'});
  // Tes positions : la plus menacée (sans stop, sinon le plus de chemin fait vers son stop), le latent, le risque au stop.
  if(X.L.length){
    var cp=[],pc=58,ss=X.L.filter(function(z){return z.st==null})[0],me=X.L.filter(function(z){return z.fait>0}).sort(function(a,b){return b.fait-a.fait})[0];
    var nomP=function(z){return '<b>'+swE(z.I.court)+' '+(z.p.sens==='short'?'short':'long')+'</b>'};
    if(ss){cp.push(nomP(ss)+' sans stop');pc=90}
    else if(me){cp.push(nomP(me)+' à '+swtDist(me)+' de son stop ('+Math.round(me.fait*100)+' % du chemin)');pc=me.fait>=.8?97:me.fait>=.5?86:60}
    cp.push('latent <b class="'+swtTon(X.lat)+'">'+swUsd(X.lat,true)+'</b>');
    if(cp.length<3&&X.ris)cp.push('risque au stop <b>'+swUsd(X.ris)+'</b>');
    lig.push({b:'comptes',p:pc,h:cp.join(' · ')});
    // Le week-end : la fermeture du vendredi (17 h à New York), ce qui passera le gap du dimanche soir.
    var W=typeof swcWe==='function'?swcWe(now):null;
    if(W&&(W.dedans||W.proche)){var dw=W.ferme-now;
      lig.push({b:'comptes',k:'Le week-end',p:W.dedans?72:dw<3600e3?95:dw<3*3600e3?82:dw<12*3600e3?70:44,
        h:W.dedans?'Marché fermé · réouverture '+swtQuand(W.rouvre,now)+' · <b>'+swPlur(X.L.length,'position exposée','positions exposées')+'</b>'
          :'Fermeture '+swtQuand(W.ferme,now)+' · dans '+dans(W.ferme)+' · <b>'+swPlur(X.L.length,'position exposée','positions exposées')+'</b>'});
    }
    // La nuit : les positions gardées hors règle, le prochain flat d'un compte qui porte une position et n'autorise pas la nuit.
    var H={},fl=null;
    X.L.forEach(function(z){z.regle.forEach(function(r){if(r.etat!=='hors')return;var f=r.F&&r.F.nom||'La firme';(H[f]=H[f]||[]);if(H[f].indexOf(r.k)<0)H[f].push(r.k)})});
    swtSel().forEach(function(kk){if(S.overnight[kk]||!A[kk])return;var N=swNuitDe(A[kk]),t=N.F&&N.flat?swFlatMs(N.F,now,N.sw):null;if(t&&t>now&&(!fl||t<fl.t))fl={t:t,k:kk}});
    var nh=Object.keys(H);
    if(nh.length||fl){
      var np=[],df=fl?fl.t-now:Infinity;
      if(nh.length)np.push('<b>Hors règle</b> chez '+swE(nh.map(function(f){return f+(H[f].length>1?' ('+H[f].length+' comptes)':'')}).join(', ')));
      if(fl&&np.length<2)np.push((df<3600e3?'à plat dans '+dans(fl.t):'à plat à <b>'+mtHM(fl.t)+'</b>')+' ('+swE(swNom(fl.k))+')');
      lig.push({b:'comptes',k:'La nuit',p:df<30*60000?98:df<3600e3?90:nh.length?80:56,h:np.join(' · ')});
    }
  }
  // Ta discipline : les règles du swing cochées.
  var DS=swtDscEtat();
  if(DS&&DS.tot)lig.push({b:'discipline',p:48,h:'<b>'+DS.done+'/'+DS.tot+'</b> cochée'+(DS.done>1?'s':'')+' · tes règles du swing'});
  // Le fil, les niveaux, le mouvement attendu, les taux, les poids lourds : comme en Scalping.
  var tfL=(MT.fil.titres||[]).filter(function(t){return t.d>now-3*3600e3}).sort(function(a,b){return b.d-a.d}),nxb=typeof mtNxAnalyse==='function';
  var tf=tfL.filter(function(t){return mtImportant(t)==='rouge'})[0],ti=!tf&&nxb?tfL.filter(function(t){return t.d>now-90*60000&&mtNxNiveau(t)==='important'})[0]:null,tt=tf||ti;
  if(tt){var ag=now-tt.d,An=nxb?mtNxAnalyse(tt):null;
    lig.push({b:'fil',p:tf?(ag<15*60000?85:ag<3600e3?64:38):(ag<15*60000?60:36),h:'<time>'+mtHM(tt.d)+'</time> '+(An?mtNxPilHTML(An,{sansTip:true})+' ':'')+swE(mtFilTexte(tt))})}
  if(nq&&isFinite(nq.prix)){
    var Lv=mtLevels(nq),px=mtPrixEst('NQ',nq.prix),ha=Lv.filter(function(l){return l[0]>px}).sort(function(a,b){return a[0]-b[0]})[0],ba=Lv.filter(function(l){return l[0]<px}).sort(function(a,b){return b[0]-a[0]})[0];
    var pres=att&&[ha,ba].some(function(l){return l&&Math.abs(l[0]-px)<att*.08});
    lig.push({b:'niveaux',p:pres?78:58,h:'NQ <b>'+(mtEst('NQ')?'≈ ':'')+mtPx(px)+'</b>'+(ha?' · '+ha[2]+' <b>'+mtPts(ha[0]-px)+'</b>':'')+(ba?' · '+ba[2]+' <b>'+mtPts(ba[0]-px)+'</b>':'')+(ha||ba?' pts':'')});
  }
  if(att&&nq){var ref=nq.veille&&nq.veille.c||nq.prix,fa=Math.round(Math.abs(mtPrixEst('NQ',nq.prix)-ref)/att*100);
    lig.push({b:'mouvement',p:fa>=80?80:45,h:'NQ a fait <b>'+fa+' %</b> du mouvement attendu (±'+mtPx(att,0)+' pts)'})}
  var fb=mtFedBrief(now);if(fb)lig.push({b:'fed',p:fb.p,h:fb.h});
  var ob=mtOblBrief(now);if(ob)lig.push({b:'oblig',p:ob.p,h:ob.h});
  var aNY=mtParts(now,'America/New_York').iso,Rr=(MT.resultats.r||[]).filter(function(r){return r.date===aNY||r.date===mtIsoPlus(aNY,1)});
  if(Rr.length)lig.push({b:'lourds',p:Rr.some(function(r){return r.date===aNY})?72:55,h:Rr.map(function(r){var l=MT_LOURDS.find(function(z){return z[0]===r.sym});return '<b>'+(l?l[1]:swE(r.sym))+'</b> publie '+swE(mtResTxt(r))}).join(' · ')});
  else if(C){var LL=MT_LOURDS.filter(function(l){return C[l[0]]});if(LL.length)lig.push({b:'lourds',p:25,h:'<b>'+LL.filter(function(l){return C[l[0]].pct>0}).length+' sur '+LL.length+'</b> en hausse'})}
  lig.sort(function(a,b){return b.p-a.p||MT_BF_ORDRE.indexOf(a.b)-MT_BF_ORDRE.indexOf(b.b)});
  var D=mtDispo(),mo=typeof mtMoment==='function'?mtMoment(now):null,ph=mo?(mo.id==='pause'?mo.phrase:SWT_MOMENTS[mo.id]||mo.phrase):'';
  el.innerHTML='<div class="mt-bf-tete">'+(mo?'<span class="mt-mo"><i aria-hidden="true"></i>'+swE(mo.nom)+'</span>':'')+'<p class="mt-bf-ph">'+swE(phrase)+'</p></div>'
    +(ph?'<p class="mt-bf-cs">'+swE(ph)+'</p>':'')
    +swtPlanHTML(now)
    +(lig.length?'<div class="mt-bf">'+lig.slice(0,5).map(function(l){
      var B=MT_BLOCS[l.b],off=D.caches.indexOf(l.b)>=0,c='<span class="mt-bf-k">'+swE(l.k||B.n)+(off?'':mtIco('droite'))+'</span><span class="mt-bf-v">'+l.h+'</span>';
      return off?'<div class="mt-bf-l off" data-vers="'+l.b+'" style="'+mtCouleur(l.b)+'">'+c+'</div>'
        :'<button type="button" class="mt-bf-l" data-vers="'+l.b+'" style="'+mtCouleur(l.b)+'" onclick="mtAller(\''+l.b+'\')" data-tip="Aller à « '+swE(B.t)+' »">'+c+'</button>';
    }).join('')+'</div>':mtVide('Le briefing arrive…','Les données de la séance se chargent.'))
    +(typeof mtJournalHTML==='function'?mtJournalHTML():'');
}

/* ══════════ 8. Le chrono et le compte à rebours : ce que l'annonce trouve ouvert ══════════ */
function swtExpoListe(X){
  return X.L.slice(0,4).map(function(z){return swE(z.I.court)+' '+(z.p.sens==='short'?'short':'long')+(z.st==null?' (sans stop)':'')}).join(', ')+(X.L.length>4?' et '+(X.L.length-4)+' autres':'');
}
function swtChZonesHTML(N,Zs){
  var X=swtLire(Date.now());
  if(!X.L.length&&!Zs.G.length&&!Zs.libres)return '';
  return '<div class="mt-zones swt-zones"><div class="mt-zones-t">Tes positions pendant l’annonce</div>'
    +(X.L.length?'<div class="mt-zone swt-zone-p">'+mtIco('positions')+'<span><b>'+swtExpoTxt(X)+'</b> : '+swtExpoListe(X)+'</span></div>':'')
    +Zs.G.map(function(g){
      return '<div class="mt-zone">'+mtIco('alerte')+'<span><b>'+swE(mtNoms(g.noms))+'</b> : '
        +(g.min==null?(/^tier 1 interdites$/i.test(g.r.txt)?'annonces Tier 1 interdites':swE(g.r.txt))+' — sois flat avant '+mtHM(N.ts)
          :'sois flat de <b>'+mtHM(g.de)+'</b> à <b>'+mtHM(g.a)+'</b> (±'+g.min+' min)')+'</span></div>';
    }).join('')
    +(Zs.libres?'<small class="mt-zone-ok">'+mtIco('ok')+(Zs.G.length?Zs.libres+' autre'+(Zs.libres>1?'s':'')+' compte'+(Zs.libres>1?'s':''):(Zs.libres>1?'Tes '+Zs.libres+' comptes':'Ton compte'))+' : news autorisées par la firme</small>':'')
  +'</div>';
}
function swtCinePosHTML(){
  var X=swtLire(Date.now());if(!X.L.length)return '';
  var L=X.L.slice(0,4).map(function(z){
    return '<p class="mtc-rg'+(z.st==null?'':' st')+'">'+mtIco(z.st==null?'alerte':'positions')+'<span><b>'+swE(z.I.court)+' '+(z.p.sens==='short'?'short':'long')+'</b>'
      +(z.pl!=null?' · latent '+swUsd(z.pl,true):'')+' · '+(z.st==null?'sans stop':'stop à '+swtDist(z))+'</span></p>'});
  if(X.L.length>4)L.push('<p class="mtc-rg st">'+mtIco('positions')+'<span>et '+swPlur(X.L.length-4,'autre position','autres positions')+'</span></p>');
  return '<div class="mtc-regles swt-cine"><div class="mtc-regles-t">Tes positions pendant l’annonce · '+swE(swtExpoTxt(X))+'</div>'+L.join('')+'</div>';
}

/* ══════════ 9. L'assistant du swing ══════════ */
// L'heure de flat : seulement les comptes qui portent une position et n'autorisent pas la nuit (15, 5 et 1 minute avant).
function swtFlatVeille(now,P){
  if(!P.flat)return;
  var d=getUserData()||{},S=swS(d),G={},nP={};
  // Les positions de chaque compte (une position copiée sur deux comptes reste une position).
  swOuvertes(d).forEach(function(p){(p.comptes||[]).forEach(function(k){(nP[k]=nP[k]||{})[p.id]=1})});
  swtSel().forEach(function(n){if(S.overnight[n])return;var a=mtCompte(n),R=a&&mtRegles(a),t=R&&R.F?mtFlat(R.F,now,R.sw):null;if(t&&t>now)(G[t]=G[t]||[]).push(n)});
  Object.keys(G).forEach(function(k){
    var t=+k,dd=t-now,et=dd<=60000?1:dd<=300000?5:dd<=900000?15:0;if(!et)return;
    var ids={};G[k].forEach(function(n){Object.keys(nP[n]||{}).forEach(function(i){ids[i]=1})});
    var noms=mtNoms(G[k],2),np=Object.keys(ids).length;
    mtAlerter({cle:'swflat:'+t+':'+et,b:'comptes',ton:et===1?'rouge':et===5?'ambre':'',ico:'horloge',critique:et<=5,fin:et===1?t:Math.min(t,now+(et===5?30000:12000)),cpt:t,
      titre:et===1?'Mets-toi à plat · flat à '+mtHM(t):'Flat à '+mtHM(t)+' · dans '+Math.max(1,Math.ceil(dd/60000))+' min',
      texte:noms+' : la firme veut que tu sois à plat à '+mtHM(t)+' · '+swPlur(np,'position ouverte','positions ouvertes')+' dessus.'});
  });
}
// La fermeture du week-end : une heure, puis un quart d'heure avant, quand une position est ouverte.
function swtWeVeille(now,P){
  if(!P.flat||typeof swcWe!=='function')return;
  var L=swOuvertes();if(!L.length)return;
  var W=swcWe(now);if(W.dedans||now>=W.ferme)return;
  var dd=W.ferme-now,et=dd<=15*60000?15:dd<=3600e3?60:0;if(!et)return;
  var sans=L.filter(function(p){return !swNum(+p.stop)}).length;
  mtAlerter({cle:'swwe:'+W.ferme+':'+et,b:'comptes',ton:et===15?'ambre':'',ico:'lune',critique:true,fin:Math.min(W.ferme,now+(et===15?60000:20000)),cpt:W.ferme,cptL:'fermeture dans',
    titre:'Fermeture du week-end à '+mtHM(W.ferme)+' · '+swPlur(L.length,'position exposée','positions exposées'),
    texte:'Le marché rouvre '+swtQuand(W.rouvre,now)+' : ce que tu gardes passe le week-end, exposé au gap du dimanche soir.'+(sans?' '+swPlur(sans,'position')+' sans stop.':'')});
}
function swtVeiller(now){
  if(!MT.ouvert)return;
  var m=swtSw()?'swing':'scalping';
  if(SWT.rendu&&SWT.rendu!==m){swtRedessiner();return}
  if(m!=='swing')return;
  swtWeVeille(now,mtPref().as);
  if(now-(SWT.charge||0)>=60e3){SWT.charge=now;swtCharger()}
}
// Le mode a changé pendant que la salle est ouverte : elle se redessine sur place, avec la disposition du mode.
function swtRedessiner(){
  if(!MT.ouvert)return;
  MT.choix=false;MT.cartePosee='';SWT.charge=0;
  mtBarre();mtGrille();if(MT.edition)mtEditRendre();
}
// Ce qui arrive (une source, une écriture du carnet) : les blocs du swing qui la lisent se redessinent, une fois.
function swtApres(k){
  if(!MT.ouvert||!swtSw())return;
  SWT.aFaire[k]=1;if(SWT.tA)return;
  SWT.tA=setTimeout(function(){
    SWT.tA=0;var K=SWT.aFaire;SWT.aFaire={};if(!MT.ouvert||!swtSw())return;
    mtRendreBloc('comptes');mtRendreBloc('briefing');
    if(K.pos||K.forme)mtRendreBloc('discipline');
    if(K.pos)mtRendreBloc('chrono');
  },0);
}

/* ══════════ 10. Les branchements (chaque enveloppe rend la fonction d'origine telle quelle en mode Scalping) ══════════ */
(function(){
  if(typeof mtPref!=='function'||typeof mtDispoPropre!=='function'||typeof MT_DEF==='undefined')return;   // le Mode Trading n'est pas chargé
  var W=function(nom,f){var o=window[nom];if(typeof o!=='function')return;window[nom]=f(o)};
  SWT.dp=mtDispoPropre;
  // La disposition du Scalping ne reçoit jamais un élément de la bibliothèque ajouté en Swing.
  W('mtDispoPropre',function(o){return function(d,f,inst){
    var B=swtBibSw();if(!Object.keys(B).length)return o.apply(this,arguments);
    inst=inst||(MT.pref&&MT.pref.biblio)||{};var x={};Object.keys(inst).forEach(function(k){if(!B[k])x[k]=inst[k]});
    return o.call(this,d,f,x);
  }});
  W('mtDispo',function(o){return function(){if(!swtSw())return o.apply(this,arguments);var P=swtPref();return P.sw[swtFormat(P)]}});
  W('mtRetablir',function(o){return function(){
    if(!swtSw())return o.apply(this,arguments);
    var P=swtPref(),f=swtFormat(P);P.sw[f]=swtDispoPropre(null,f,P);mtGarder();MT.cartePosee='';mtGrille();mtEditRendre();
  }});
  // La bibliothèque : en Swing, un élément ajouté va dans les deux formats de la salle du swing, et seulement là.
  W('mtBibAjouter',function(o){return function(){
    if(!swtSw())return o.apply(this,arguments);
    var P=swtPref(),mur=P.mur,col=P.colonne,k=null;
    P.mur=P.sw.mur;P.colonne=P.sw.colonne;
    try{k=o.apply(this,arguments)}finally{P.sw.mur=P.mur;P.sw.colonne=P.colonne;P.mur=mur;P.colonne=col}
    if(k){
      P.sw.bib[k]=1;mtGarder();
      // La carte de la bibliothèque compte ce qui est dans la salle du swing (« Déjà dans ta salle ×N ») : redessinée une fois marquée.
      if(typeof MTB!=='undefined'&&MTB.ouvert&&typeof mtBibCarteMaj==='function')try{mtBibCarteMaj(arguments[0])}catch(_){}
    }
    return k;
  }});
  // « Voir » dans la bibliothèque : l'exemplaire de la salle du mode en cours.
  W('mtBibVoir',function(o){return function(id){
    var P=MT.pref||mtPref(),B=P.sw&&P.sw.bib||{},sw=swtSw();
    if(!sw&&!Object.keys(B).length)return o.apply(this,arguments);
    var L=Object.keys(P.biblio||{}).filter(function(k){return P.biblio[k].e===id&&!!B[k]===sw});
    if(L.length&&typeof mtBibVoirCle==='function')mtBibVoirCle(L[L.length-1]);
  }});
  W('mtBibOter',function(o){return function(b){
    var P=MT.pref,B=P&&P.sw&&P.sw.bib;if(!B||!B[b])return o.apply(this,arguments);
    var mur=P.mur,col=P.colonne;P.mur=P.sw.mur;P.colonne=P.sw.colonne;
    try{o.apply(this,arguments)}finally{P.sw.mur=P.mur;P.sw.colonne=P.colonne;P.mur=mur;P.colonne=col}
    delete B[b];mtGarder();
  }});
  W('mtBibCombien',function(o){return function(id){
    var P=MT.pref||mtPref(),B=P.sw&&P.sw.bib||{},sw=swtSw();
    if(!sw&&!Object.keys(B).length)return o.apply(this,arguments);
    return Object.keys(P.biblio||{}).filter(function(k){return P.biblio[k].e===id&&!!B[k]===sw}).length;
  }});
  // La salle se dessine : le mode avec lequel elle l'est (pour la redessiner s'il change) ; « Swing » à côté du titre.
  W('mtGrille',function(o){return function(){
    var sw=swtSw();SWT.rendu=sw?'swing':'scalping';
    var el=document.getElementById('mt');if(el&&el.classList.contains('swt')!==sw)el.classList.toggle('swt',sw);
    return o.apply(this,arguments);
  }});
  W('mtBarre',function(o){return function(){
    var r=o.apply(this,arguments);
    if(swtSw()){var b=document.querySelector('#mt-barre .mt-marque b');if(b&&!b.querySelector('.swt-mq'))b.insertAdjacentHTML('beforeend',' <em class="swt-mq" data-tip="La salle du swing : tes positions, la nuit, le week-end">Swing</em>')}
    return r;
  }});
  W('mtEditRendre',function(o){return function(){
    var r=o.apply(this,arguments);
    if(swtSw()){
      var e=document.getElementById('mt-edit'),b=e&&e.querySelector('.mt-edit-t b'),s=e&&e.querySelector('.mt-edit-t span');
      if(b)b.innerHTML=mtIco('reglage')+'Ton écran swing'+(mtPref().format==='mur'?' en mur':' en colonne');
      if(s&&!/Scalping/.test(s.textContent))s.textContent=s.textContent.replace('Chaque format garde sa disposition.','Chaque format garde sa disposition ; celle du Scalping ne bouge pas.');
    }
    return r;
  }});
  // Les blocs : tes positions, ta discipline du swing, le briefing du swing.
  W('mtB_comptes',function(o){return function(el,x){return swtSw()?swtPositions(el,x):o.apply(this,arguments)}});
  W('mtB_discipline',function(o){return function(el,x){return swtSw()?swtDiscipline(el,x):o.apply(this,arguments)}});
  W('mtB_briefing',function(o){return function(el,x){return swtSw()?swtBriefing(el,x):o.apply(this,arguments)}});
  // Les comptes « en séance » du swing : ceux qui portent une position (la règle news des firmes pendant une annonce).
  W('mtSel',function(o){return function(){return swtSw()?swtSel():o.apply(this,arguments)}});
  // La stratégie de l'équation (la journée du scalping) ne parle pas des positions gardées : le swing a son plan de la semaine.
  W('mtStrategie',function(o){return function(){return swtSw()?'':o.apply(this,arguments)}});
  W('mtPlan',function(o){return function(){
    if(!swtSw())return o.apply(this,arguments);
    return {k:typeof todayISO==='function'?todayISO():'',etat:'aucune',f:null};
  }});
  W('mtChZonesHTML',function(o){return function(N,Zs){return swtSw()?swtChZonesHTML(N,Zs):o.apply(this,arguments)}});
  W('mtCineReglesHTML',function(o){return function(){var h=o.apply(this,arguments);return swtSw()?swtCinePosHTML()+h:h}});
  W('mtPauseHTML',function(o){return function(){
    var h=o.apply(this,arguments);if(!swtSw())return h;
    var FS=swtFeuSem(Date.now());if(!FS.feu)return h;
    var FE=SW_FEUX[FS.feu];
    return h.replace('</ul>','<li>'+mtIco('agenda')+'<span>Ton plan de la semaine : <b>'+swE(FE.l)+'</b> · '+swE(FE.t.toLowerCase())+(FS.pose?'':' (pas encore posé)')+'</span></li></ul>');
  }});
  W('mtAsEditHTML',function(o){return function(){
    var h=o.apply(this,arguments);if(!swtSw())return h;
    return h.replace('15, 5 et 1 minute avant l’heure de flat de chaque firme, et la zone news de tes comptes.',
      '15, 5 et 1 minute avant l’heure de flat des comptes qui portent une position, une heure puis un quart d’heure avant la fermeture du week-end, et la zone news de ces comptes.');
  }});
  // La bulle des 5 minutes avant une annonce forte rappelle ce qu'elle trouvera ouvert. Le vendredi soir, celle du Scalping
  // (« Les futures ferment pour le week-end à 23:00 ») se tait : les bulles du week-end de tes positions (une heure, puis un
  // quart d'heure avant, swtWeVeille) le disent déjà.
  W('mtAlerter',function(o){return function(a){
    if(a&&swtSw()&&/^jal:[^:]+:pau5$/.test(a.cle||'')&&/week-end/.test(a.titre||''))return;
    if(a&&swtSw()&&/^ann5:/.test(a.cle||'')&&!(typeof MTA!=='undefined'&&MTA.vus[a.cle])){var t=swtExpoTxt(swtLire(Date.now()));if(t)a=Object.assign({},a,{texte:String(a.texte||'')+' '+t.charAt(0).toUpperCase()+t.slice(1)+'.'})}
    return o.call(this,a);
  }});
  // Le nom reste « mtFlatVeille » : l'assistant le cite quand un veilleur échoue.
  W('mtFlatVeille',function(o){return function mtFlatVeille(now,P){return swtSw()?swtFlatVeille(now,P):o.apply(this,arguments)}});
  W('mtVeiller',function(o){return function(now){
    var r=o.apply(this,arguments);
    try{swtVeiller(now||Date.now())}catch(e){console.error('mode trading, swing :',e)}
    return r;
  }});
  // Une feuille du cockpit (ou son menu) ouverte par-dessus la salle se ferme d'abord elle-même à Échap.
  W('mtClavier',function(o){return function(e){
    if(e&&e.key==='Escape'){var f=document.getElementById('sw-f'),m=document.getElementById('sw-menu');if(f&&f.classList.contains('on')||m&&m.classList.contains('on'))return}
    return o.apply(this,arguments);
  }});
  // Les cours de la salle arrivent : tes positions suivent (le direct estimé, toutes les 5 s pendant la séance de Wall Street).
  W('mtCotes',function(o){return function(){
    var p=o.apply(this,arguments);
    return p&&typeof p.then==='function'?p.then(function(v){if(MT.ouvert&&swtSw())mtRendreBloc('comptes');return v}):p;
  }});
  W('mtDirectMaj',function(o){return function(){
    var s=MT.direct.sig,r=o.apply(this,arguments);
    if(MT.direct.sig!==s&&MT.ouvert&&swtSw())mtRendreBloc('comptes');
    return r;
  }});
  // Les sources du cockpit (les cours des autres actifs, les bougies) et chaque geste sur une position.
  // (Le cockpit affiché, swArrive passe par swMaj, qui redessine déjà la salle.)
  W('swArrive',function(o){return function(k){var r=o.apply(this,arguments);if(typeof MT!=='undefined'&&MT.ouvert&&swtSw()&&!(typeof swActif==='function'&&swActif()))swtApres(k);return r}});
  W('swMaj',function(o){return function(K){
    var r=o.apply(this,arguments);
    if(typeof MT!=='undefined'&&MT.ouvert&&swtSw()){
      mtRendreBloc('comptes');mtRendreBloc('briefing');
      if(K&&(K.indexOf('pos')>=0||K.indexOf('forme')>=0))mtRendreBloc('discipline');
      if(K&&K.indexOf('pos')>=0)mtRendreBloc('chrono');
    }
    return r;
  }});
  // Le mode change pendant que la salle est ouverte (la bascule, Mon profil, un autre appareil) : elle se redessine sur place.
  W('jdModeAppliquer',function(o){return function(){
    var r=o.apply(this,arguments);
    try{if(MT.ouvert&&SWT.rendu&&SWT.rendu!==(swtSw()?'swing':'scalping'))swtRedessiner()}catch(e){console.error('mode trading, swing :',e)}
    return r;
  }});
})();
