/* ═══ MINOTOR — LES OBJECTIFS EN MODE SWING (outils/swing/sw-obj.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». La page Objectifs
   (outils/objectifs/, #obj, « Configurer » #obj-cfg), en mode Swing ; le mode Scalping ne change pas.
   - Un objectif créé en mode Swing porte mode:'swing' : en mode Swing, la page ne montre que ceux-là ; en mode Scalping,
     ceux qui n'en ont pas (les objectifs d'avant ne bougent pas) ; la pastille du menu (#nav-goals) compte ceux du mode
     affiché ; l'accueil du mode Scalping ne montre jamais un objectif du swing.
   - Les mesures du swing (GOAL_SOURCES, préfixées sw-), sur les positions clôturées de la période (leur date de clôture),
     ou ouvertes pour ce qui se juge à l'entrée :
       · sw-gain « Gain de tes positions » : le net (frais de la firme déduits ; une position copiée sur deux comptes compte
         ses deux nets ; la portée d'une prop firm, la part de ses comptes) ;
       · sw-r « R de la période » : la somme des R (le résultat face au risque de départ, son premier stop) ;
       · sw-nb « Positions clôturées » : leur nombre (au moins, ou un plafond) ;
       · sw-reussite « Réussite » : la part des positions clôturées en gain ;
       · sw-stop « Stop à l'entrée » : la part des positions ouvertes sur la période qui avaient un stop dès l'entrée ;
       · sw-plan « Plan de la semaine posé » : les semaines de la période où le plan du cockpit a été posé ;
       · sw-risque « Risque par position » (plafond) : le plus gros risque au stop de départ d'une position ouverte sur la
         période, en part du drawdown restant de son compte ce jour-là (une position sans stop compte pour 100 %) ;
       · sw-we « Week-ends exposés » (plafond) : les positions gardées un week-end (une par week-end passé) ;
       · sw-simul « Positions en même temps » (plafond) : le plus de positions ouvertes au même moment.
     Une somme (le gain, le R, les positions, les plans, les week-ends) suit le rythme de la période comme les autres
     objectifs ; une part (la réussite, le stop) ou un plus haut (le risque, les positions en même temps) se juge à la cible,
     sans rythme : sa courbe dit la part (ou le plus haut) jour après jour.
   - « Configurer » en mode Swing : la bibliothèque du swing (Argent, Positions, Discipline, Exposition, Libre) ; les cibles
     proposées et les trois suggestions d'une période vide sont tirées de l'historique swing.
   - Les cartes : la courbe jour par jour sur la date de clôture ; « par position » au lieu de « par séance » ; le détail par
     prop firm sur les comptes des positions ; les jours de bourse au lieu des séances.
   - Les comptes démo (outils/demo/) : un objectif de la vue « Démo » (demo:true) ne mesure que les positions de ses comptes
     démo (swgFermees(d,{monde}), swoPosDuMonde) ; les autres, celles des comptes réels et hors compte Minotor.
   Jamais un conseil d'achat ou de vente. */

function swoOn(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swoEst(g){return !!g&&g.mode==='swing'}
// Le mode affiché : un objectif du swing en mode Swing, les autres en mode Scalping.
function swoDuMode(g){return swoOn()?swoEst(g):!swoEst(g)}
function swoDec(v,d){return (+v||0).toFixed(d==null?1:d).replace('.',',')}
function swoPlur(n,s,p){return n+' '+(Math.abs(n)>1?(p||s+'s'):s)}
// « 14 oct. », « 1er oct. » (la date courte du cockpit, le premier du mois à la française).
function swoDateC(iso){return swDateC(iso).replace(/^1 /,'1er ')}

/* ══════════ 1. Les mesures du swing ══════════
   sw : 'flow' (une somme), 'ratio' (une part, en %), 'max' (un plus haut) ; vide : ce que vaut une période close sans
   aucune position (le stop tenu ; la réussite manquée). */
var SWO_SOURCES=[
  {id:'sw-gain',name:'Gain de tes positions',unit:'$',kind:'flow',sw:'flow',firm:true,size:false,dir:'up'},
  {id:'sw-r',name:'R de la période',unit:'R',kind:'flow',sw:'flow',firm:true,size:false,dir:'up'},
  {id:'sw-nb',name:'Positions clôturées',unit:'',kind:'flow',sw:'flow',firm:true,size:false,dir:'up'},
  {id:'sw-reussite',name:'Réussite',unit:'%',kind:'flow',sw:'ratio',vide:'manque',firm:true,size:false,dir:'up'},
  {id:'sw-stop',name:'Stop à l’entrée',unit:'%',kind:'flow',sw:'ratio',vide:'ok',firm:false,size:false,dir:'up'},
  {id:'sw-plan',name:'Plan de la semaine posé',unit:'',kind:'flow',sw:'flow',firm:false,size:false,dir:'up'},
  {id:'sw-risque',name:'Risque par position',unit:'%',kind:'flow',sw:'max',firm:false,size:false,dir:'down'},
  {id:'sw-we',name:'Week-ends exposés',unit:'',kind:'flow',sw:'flow',firm:false,size:false,dir:'down'},
  {id:'sw-simul',name:'Positions en même temps',unit:'',kind:'flow',sw:'max',firm:false,size:false,dir:'down'}
];
if(typeof GOAL_SOURCES!=='undefined')SWO_SOURCES.forEach(function(s){if(!GOAL_SOURCES.some(function(x){return x.id===s.id}))GOAL_SOURCES.push(s)});
function swoSrc(g){var s=g&&typeof goalSrc==='function'?goalSrc(g.source):null;return s&&s.sw&&g.source===s.id?s:null}
if(typeof OBJ_SRC_ICO==='object')Object.assign(OBJ_SRC_ICO,{'sw-gain':'coffre','sw-r':'rythme','sw-nb':'pile','sw-reussite':'medaille','sw-stop':'bouclier','sw-plan':'calendrier','sw-risque':'cible','sw-we':'lune','sw-simul':'grille'});
if(typeof OBJ_SRC_LU==='object')Object.assign(OBJ_SRC_LU,{'sw-gain':'Lu sur tes positions clôturées','sw-r':'Lu sur tes positions clôturées','sw-nb':'Lu sur tes positions clôturées','sw-reussite':'Lu sur tes positions clôturées',
  'sw-stop':'Lu sur tes positions, à leur entrée','sw-risque':'Lu sur tes positions, à leur entrée','sw-plan':'Lu dans ton plan de la semaine','sw-we':'Lu sur tes positions, jour après jour','sw-simul':'Lu sur tes positions, jour après jour'});

/* La bibliothèque de « Configurer » en mode Swing : [source, sens, titre, ce que ça compte], rangée par catégories. */
var OBJ_BIBLIO_SC=typeof OBJ_BIBLIO!=='undefined'?OBJ_BIBLIO:[];
var OBJ_BIBLIO_SWING=[
  ['Argent','coffre',[
    ['sw-gain','up','Gain de tes positions','Le net de tes positions clôturées sur la période, frais de la firme déduits.'],
    ['sw-r','up','R de la période','La somme des R de tes positions clôturées : ce qu’elles ont rapporté face à leur risque de départ.']]],
  ['Positions','pile',[
    ['sw-nb','up','Positions clôturées','Les positions menées jusqu’à leur sortie sur la période.'],
    ['sw-reussite','up','Réussite','La part de tes positions clôturées en gain.']]],
  ['Discipline','bouclier',[
    ['sw-stop','up','Stop à l’entrée','La part de tes positions ouvertes avec un stop dès l’entrée.'],
    ['sw-plan','up','Plan de la semaine posé','Les semaines où ton plan est posé : ton feu, ta forme, le risque par position.'],
    ['sw-risque','down','Risque par position','Le plus gros risque au stop d’une position, en part du drawdown restant de son compte.']]],
  ['Exposition','lune',[
    ['sw-we','down','Week-ends exposés','Les positions gardées un week-end : le gap du dimanche soir peut sauter leur stop.'],
    ['sw-simul','down','Positions en même temps','Le plus de positions ouvertes au même moment sur la période.']]],
  ['Libre','plume',[
    ['manual','up','Ton propre objectif','Tu le nommes, tu fixes la cible et tu saisis ta progression jour par jour.']]]
];
// La bibliothèque du mode affiché (OBJ_BIBLIO est lue par la page et par « Configurer »).
function swoBiblio(){if(typeof OBJ_BIBLIO!=='undefined')OBJ_BIBLIO=swoOn()?OBJ_BIBLIO_SWING:OBJ_BIBLIO_SC}

/* ══════════ 2. Le moteur ══════════ */
function swoD(){return (typeof getUserData==='function'?getUserData():null)||{}}
/* Un passage de la page (un rendu, « Configurer », l'historique) demande la même mesure des dizaines de fois : les positions
   clôturées, la prop firm de chaque compte, le drawdown d'un compte un jour donné, chaque mesure, sont gardés le temps du
   passage, puis oubliés (une microtâche, après le code en cours : une donnée qui change se relit toujours au geste suivant). */
var SWO_T=null;
function swoTic(){
  if(!SWO_T){
    SWO_T={m:{},f:{},g:{},room:{},ev:{},j:{}};
    var vider=function(){SWO_T=null};
    try{Promise.resolve().then(vider)}catch(_){setTimeout(vider,0)}
  }
  return SWO_T;
}
/* Le monde d'un objectif (outils/demo/) : un objectif de la vue « Démo » (demo:true) ne mesure que les positions de ses
   comptes démo ; les autres, celles des comptes réels (et hors compte Minotor). Une position sur un compte réel et un compte
   démo compte la part de chacun de son côté (swgFermees). */
function swoMonde(g){return g&&g.demo?'demo':'reel'}
function swoBase(d,m){var T=swoTic(), k=m||'reel';return T.f[k]||(T.f[k]=swgFermees(d,{monde:k}))}
// Une position est du monde m si l'un de ses comptes en est ; sans compte Minotor, du réel.
function swoPosDuMonde(p,A,m){
  if(typeof jdMondeOk!=='function')return true;
  var ex=((p&&p.comptes)||[]).filter(function(k){return !!A[k]});
  if(!ex.length)return m!=='demo';
  return ex.some(function(k){return jdMondeOk(A[k],m)});
}
// La prop firm d'un compte, comme la lit goalMatch (firmGroupOf relit tout le catalogue à chaque appel).
function swoGrp(A,k){var T=swoTic();if(!(k in T.g)){var a=A[k];T.g[k]=a?firmGroupOf(a.propFirm):''}return T.g[k]}
// Les positions clôturées dans la portée d'un objectif (sa prop firm, sa taille) : les parts de ses comptes qui en sont ;
// une position hors compte seulement sans portée.
function swoFermees(g,d){
  var A=d.accounts||{}, f=g.firm?firmGroupOf(g.firm):'', z=Number(g.size)||0;
  return swoBase(d,swoMonde(g)).map(function(x){
    if(x.hors)return f||z?null:{x:x,iso:x.iso,net:x.net,R:x.R};
    if(!f&&!z)return {x:x,iso:x.iso,net:x.net,R:x.R};
    var P=x.parC.filter(function(c){var a=A[c.k];return a&&(!f||swoGrp(A,c.k)===f)&&(!z||Number(a.size||0)===z)});
    return P.length?{x:x,iso:x.iso,net:Math.round(P.reduce(function(s,c){return s+c.net},0)*100)/100,R:x.R}:null;
  }).filter(Boolean);
}
/* Le stop dès l'entrée : un stop de départ (stop0), posé à la création de la position — positions.js note le premier stop à la
   minute de la création ; un stop ajouté plus tard l'est à une autre minute. Sans historique (des données d'avant), le stop
   de départ suffit. */
function swoStopEntree(p){
  if(!p||!swNum(+p.stop0))return false;
  var S=Array.isArray(p.stops)?p.stops.filter(function(x){return x&&x.t}):[];
  if(!+p.cree||!S.length)return true;
  if(+S[0].v!==+p.stop0)return true;
  var c=swParts(+p.cree+60000,'Europe/Paris'), ct=c.iso+' '+swPad(c.h)+':'+swPad(c.mi);
  return String(S[0].t)<=ct;
}
// Le drawdown restant d'un compte au matin d'un jour : son état (ddEtat) sur ses séances et ses retraits d'avant ce jour.
function swoRoom(a,iso,k){
  var T=swoTic(), cle=k?k+'|'+iso:null;
  if(cle&&cle in T.room)return T.room[cle];
  var v=swoRoom0(a,iso);if(cle)T.room[cle]=v;return v;
}
function swoRoom0(a,iso){
  try{
    if(typeof ddEtat!=='function'||!a)return null;
    var ph=(a.phase||'challenge')==='funded'?'funded':'challenge', pd=a[ph]||{}, c=Object.assign({},a), q=Object.assign({},pd);
    q.days=(Array.isArray(pd.days)?pd.days:[]).filter(function(x){return String(x&&x.date||'').slice(0,10)<iso});
    if(Array.isArray(pd.retraits))q.retraits=pd.retraits.filter(function(r){return String(r&&r.date||'').slice(0,10)<iso});
    c[ph]=q;
    var D=ddEtat(c,ph);return D&&isFinite(D.room)?D.room:null;
  }catch(_){return null}
}
// Le risque au stop de départ d'une position, en part du drawdown restant de son compte le plus exposé (sans stop : 100 %) ;
// m : les comptes de ce monde seulement.
function swoRisquePct(p,A,de,m){
  var best=null, I=swInst(p), s0=swNum(+p.stop0)?+p.stop0:(swNum(+p.stop)?+p.stop:null);
  (p.comptes||[]).forEach(function(k){
    if(m&&A[k]&&typeof jdMondeOk==='function'&&!jdMondeOk(A[k],m))return;
    var room=swoRoom(A[k],de,k);if(!(room>0))return;
    var r=s0==null?room:Math.max(0,(+p.entree-s0)*swDir(p)*I.pv*(+p.qty||1));
    var q=r/room*100;if(best==null||q>best)best=q;
  });
  return best;
}
function swoFermeMs(p){var m=/^(\d{1,2}):(\d{2})/.exec(String(p.ferme&&p.ferme.heure||''));return swTzMs(String(p.ferme.date).slice(0,10),m?(+m[1])*60+(+m[2]):17*60,'Europe/Paris')}
// Le lundi d'une semaine « 2026-S42 ».
function swoLundiDe(key){var m=/^(\d{4})-S(\d{1,2})$/.exec(key||'');return m?swPlus(swLundi(swIso(+m[1],1,4)),(+m[2]-1)*7):''}
// Une part jour après jour : la série porte l'écart de la part d'un jour à l'autre, son cumul est la part du moment.
function swoRatioSerie(days,N,G,S){var n=0,g=0,prev=0;days.forEach(function(k){n+=N[k]||0;g+=G[k]||0;var r=n?g/n*100:0;S[k]=r-prev;prev=r})}
// Un plus haut jour après jour : la série porte la hausse du plus haut, son cumul est le plus haut du moment.
function swoMaxSerie(days,B,S){var cur=0;days.forEach(function(k){var v=B[k]!=null?Math.max(cur,B[k]):cur;S[k]=v-cur;cur=v});return cur}
/* La mesure d'un objectif du swing : {serie (jour de bourse → valeur, pour la courbe), val, n (positions mesurées), g
   (gagnantes, ou avec un stop), x (le détail)}. Les jours d'un week-end reviennent sur le vendredi (goalBucket). */
function swoMesure(g){
  var T=swoTic(), cle=[g.source,g.period,g.periodKey,g.firm||'',Number(g.size)||0,swoMonde(g)].join('|');
  return T.m[cle]||(T.m[cle]=swoMesure0(g));
}
function swoMesure0(g){
  var s=swoSrc(g), d=swoD(), A=d.accounts||{}, days=periodDays(g.period,g.periodKey), auj=todayISO(), R=periodRange(g.period,g.periodKey);
  var S={};days.forEach(function(k){S[k]=0});
  var M={serie:S,val:0,n:0,g:0,nR:0,x:{}};
  if(!s||!days.length)return M;
  var at=function(iso){return goalBucket(g,days,String(iso||'').slice(0,10))};
  // Les positions du monde de l'objectif (outils/demo/) ; ouvertes : celles du monde aussi.
  var mo=swoMonde(g), src=g.source, P=swS(d).positions.filter(function(p){return p&&swoPosDuMonde(p,A,mo)});
  var nOuv=swOuvertes(d).filter(function(p){return swoPosDuMonde(p,A,mo)}).length;
  if(src==='sw-gain'||src==='sw-r'||src==='sw-nb'){
    swoFermees(g,d).forEach(function(y){var b=at(y.iso);if(!b)return;M.n++;if(y.net>0)M.g++;
      if(src==='sw-gain')S[b]+=y.net;else if(src==='sw-r'){if(swNum(y.R)){S[b]+=y.R;M.nR++}}else S[b]+=1});
  }else if(src==='sw-reussite'){
    var N={},G={};
    swoFermees(g,d).forEach(function(y){var b=at(y.iso);if(!b)return;N[b]=(N[b]||0)+1;M.n++;if(y.net>0){G[b]=(G[b]||0)+1;M.g++}});
    swoRatioSerie(days,N,G,S);M.val=M.n?M.g/M.n*100:0;
  }else if(src==='sw-stop'){
    var N2={},G2={};
    P.forEach(function(p){if(!p)return;var b=at(p.date);if(!b)return;N2[b]=(N2[b]||0)+1;M.n++;if(swoStopEntree(p)){G2[b]=(G2[b]||0)+1;M.g++}});
    swoRatioSerie(days,N2,G2,S);M.val=M.n?M.g/M.n*100:0;
  }else if(src==='sw-plan'){
    var pl=swS(d).plans;
    Object.keys(pl).forEach(function(key){
      var x=pl[key];if(!x||!x.feu)return;
      var lun=swoLundiDe(key);if(!lun)return;
      var j=/^\d{4}-\d{2}-\d{2}$/.test(x.jour||'')&&x.jour>=lun&&x.jour<=swPlus(lun,4)?x.jour:lun;
      var b=at(j);if(!b)return;S[b]+=1;M.n++;
    });
  }else if(src==='sw-risque'){
    var B={},pire=null;
    P.forEach(function(p){if(!p)return;var de=String(p.date||'').slice(0,10);var b=at(de);if(!b)return;
      var q=swoRisquePct(p,A,de,mo);if(q==null)return;M.n++;
      if(B[b]==null||q>B[b])B[b]=q;if(!pire||q>pire.q)pire={q:q,p:p,de:de}});
    M.val=swoMaxSerie(days,B,S);M.x.pire=pire;
  }else if(src==='sw-we'){
    var lo=swPlus(R.from,-3), hi=swPlus(R.to,3), sam={}, W=0;
    for(var j=R.from;j<=R.to&&j<=auj;j=swPlus(j,1))if(swWd(j)===6)W++;
    P.forEach(function(p){if(!p)return;var de=String(p.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(de))return;
      var a=p.ferme?String(p.ferme.date||'').slice(0,10):'';
      for(var x=swPlus(de>lo?de:lo,0);x<=hi;x=swPlus(x,1)){
        if(x<=de)continue;if(a?x>=a:x>auj)break;if(swWd(x)!==6)continue;
        var b=at(x);if(!b)continue;S[b]+=1;M.n++;sam[x]=1;
      }});
    M.x.we=Object.keys(sam).length;M.x.weT=W;M.x.now=nOuv;
  }else if(src==='sw-simul'){
    var Tc=swoTic(), ev=Tc.ev[mo];
    if(!ev){ev=Tc.ev[mo]=[];P.forEach(function(p){if(!p)return;var t0=swOuvMs(p);if(t0==null)return;var t1=p.ferme&&/^\d{4}-\d{2}-\d{2}/.test(String(p.ferme.date||''))?swoFermeMs(p):Infinity;if(t1<t0)t1=t0;ev.push([t0,t1])})}
    var bornes=function(j){return Tc.j[j]||(Tc.j[j]=swTzMs(j,0,'Europe/Paris'))};
    var B2={},pic=null, fin=R.to<auj?R.to:auj;
    for(var jj=R.from;jj<=fin;jj=swPlus(jj,1)){
      var a0=bornes(jj), a1=bornes(swPlus(jj,1)), E=[];
      ev.forEach(function(x){if(x[0]<a1&&x[1]>a0){E.push([Math.max(x[0],a0),1]);if(x[1]<a1)E.push([x[1],-1])}});
      if(!E.length)continue;
      E.sort(function(u,v){return u[0]-v[0]||u[1]-v[1]});
      var c=0,m=0;E.forEach(function(e){c+=e[1];if(c>m)m=c});
      var b=at(jj);if(!b||!m)continue;M.n=Math.max(M.n,1);
      if(B2[b]==null||m>B2[b])B2[b]=m;if(!pic||m>pic.m)pic={m:m,j:jj};
    }
    M.val=swoMaxSerie(days,B2,S);M.x.pic=pic;M.x.now=nOuv;
  }
  // Une somme : au centime (un R garde sa précision : « 2,6 R » ici comme dans le calendrier, pas 2,55 arrondi à 2,5).
  if(s.sw==='flow'){var t=0,q=s.unit==='R'?1e6:100;Object.keys(S).forEach(function(k){S[k]=Math.round(S[k]*q)/q;t+=S[k]});M.val=Math.round(t*q)/q}
  return M;
}

/* ══════════ 3. Les cartes ══════════ */
// Les trois instruments d'une carte du swing : ce qui reste (ou la marge), ce que ça dit par position, et la suite.
function swoCksHTML(E){
  var s=E.src, M=E.M||swoMesure(E.g), f=function(v){return objF(s,v)}, k=[];
  var dif=function(v){return s.unit==='%'?Math.round(Math.abs(v))+' pts':f(Math.abs(v))};
  var cell=function(lab,val,sub,cls,tip){return '<span class="obj-ck'+(cls?' '+cls:'')+'"'+(tip?' data-tip="'+esc(tip)+'"':'')+'><em>'+lab+'</em><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'};
  var sem=E.g.period==='week';
  // 1. Ce qui reste, la marge, ou ce qui a manqué.
  if(!(E.tgt>0))k.push(cell('Cible','—','à fixer'));
  else if(E.vide&&!E.passe)k.push(cell('Cible',f(E.tgt),s.id==='sw-stop'?'sur tes positions ouvertes':'sur tes positions clôturées'));
  else if(E.bas){
    if(E.val>E.tgt)k.push(cell('Dépassé de',dif(E.val-E.tgt),'au-dessus du plafond','r'));
    else k.push(cell('Marge',dif(E.tgt-E.val),E.passe?'plafond tenu':'avant le plafond',E.passe?'v':''));
  }else{
    // (la coche seule reste blanche : un vert sans chiffre serait un accent)
    if(E.val>=E.tgt)k.push(cell('Au-delà',E.val>E.tgt?'+'+dif(E.val-E.tgt):'✓',E.val>E.tgt?'de la cible':'cible atteinte',E.val>E.tgt?'v':''));
    else if(E.passe)k.push(cell('Manqué de',dif(E.tgt-E.val),'à la clôture','r'));
    else k.push(cell('Reste',dif(E.tgt-E.val),'avant la cible'));
  }
  // La projection d'une somme : la moyenne des jours passés, prolongée jusqu'à la fin de la période.
  var rythme=function(){
    var pj=null;
    if(E.tgt>0&&!E.passe&&!E.futur&&E.avant>0&&E.val!==0&&!E.ok&&E.st!=='depasse')pj=E.val/E.avant*E.tot;
    if(pj!=null){var bon=E.bas?pj<=E.tgt:pj>=E.tgt;
      return cell('Au rythme',s.unit==='$'?objFr(s,pj):s.unit==='R'?f(pj):swoDec(pj).replace(',0',''),'en fin de '+(sem?'semaine':'mois'),bon?'v':'r','La moyenne de tes jours passés, prolongée jusqu’à la fin de la période.')}
    return cell('Avancement',E.tgt>0?Math.round(E.pct)+' %':'—',E.bas?'du plafond':'de la cible',E.ok?'v':E.mal?'r':'');
  };
  var x=M.x||{};
  if(s.id==='sw-gain'){
    var moy=M.n?E.val/M.n:null;
    k.push(cell('Par position',moy==null?'—':objM(Math.abs(moy)>=20?Math.round(moy):moy),M.n?'sur '+swoPlur(M.n,'position'):'aucune encore',moy>0?'v':moy<0?'r':''));
    k.push(rythme());
  }else if(s.id==='sw-r'){
    var rm=M.nR?E.val/M.nR:null;
    k.push(cell('R moyen',rm==null?'—':swcR(rm),M.nR?'par position':'aucune encore',rm>0?'v':rm<0?'r':''));
    k.push(rythme());
  }else if(s.id==='sw-nb'){
    k.push(cell('Réussite',M.n?Math.round(M.g/M.n*100)+' %':'—',M.n?swoPlur(M.g,'gagnante')+' sur '+M.n:'aucune encore'));
    k.push(rythme());
  }else if(s.id==='sw-reussite'){
    k.push(cell('Positions',String(M.n),M.n?swoPlur(M.g,'gagnante')+' · '+swoPlur(M.n-M.g,'autre'):'aucune encore'));
    var t=E.tgt/100;
    if(!M.n||!(E.tgt>0))k.push(cell('Pour la cible','—','dès ta première position'));
    else if(E.val>=E.tgt){var L=t>0?Math.floor(M.g/t-M.n+1e-9):0;k.push(cell('Marge',swoPlur(L,'perte'),'avant de passer sous la cible',L>0?'v':''))}
    else if(t>=1)k.push(cell('Pour la cible','—','une perdante est déjà là'));
    else{var w=Math.ceil((t*M.n-M.g)/(1-t)-1e-9);k.push(cell('Pour la cible',swoPlur(w,'gagnante'),'d’affilée'))}
  }else if(s.id==='sw-stop'){
    k.push(cell('Positions',String(M.n),M.n?swoPlur(M.g,'avec stop','avec stop')+' dès l’entrée':'aucune ouverte encore'));
    k.push(cell('Sans stop',String(M.n-M.g),M.n-M.g?'à l’entrée':'aucune'));
  }else if(s.id==='sw-plan'){
    var cette=swCleSem(swAuj()), pl=swS().plans[cette], dedans=!E.passe&&!E.futur;
    // (« Posé » reste blanc : le vert ne dit qu'un gain ; « À poser » attend, en orange)
    if(dedans)k.push(cell('Cette semaine',pl&&pl.feu?'Posé':'À poser',pl&&pl.feu&&typeof SW_FEUX!=='undefined'&&SW_FEUX[pl.feu]?SW_FEUX[pl.feu].l:'ton feu, ta forme',pl&&pl.feu?'':'o'));
    else k.push(cell('Plans',String(M.n),E.futur?'à venir':'posés'));
    var sems={};E.jours.forEach(function(j){sems[swCleSem(j)]=1});
    k.push(cell('Semaines',M.n+' / '+Object.keys(sems).length,'avec un plan posé'));
  }else if(s.id==='sw-risque'){
    var pi=x.pire;
    k.push(cell('La plus risquée',pi?esc(swInst(pi.p).court)+' '+(pi.p.sens==='short'?'short':'long'):'—',pi?'ouverte le '+swoDateC(pi.de):'aucune position mesurée'));
    k.push(cell('Positions',String(M.n),'ouvertes sur la période'));
  }else if(s.id==='sw-we'){
    if(!E.passe&&!E.futur)k.push(cell('En ce moment',x.now?swoPlur(x.now,'position'):'À plat',x.now?'ouverte'+(x.now>1?'s':'')+' : le week-end les attend':'rien d’exposé'));
    else k.push(cell('Week-ends',(x.we||0)+' / '+(x.weT||0),'avec une position'));
    k.push(rythme());
  }else if(s.id==='sw-simul'){
    k.push(cell('En ce moment',String(x.now||0),swoPlur(x.now||0,'position ouverte','positions ouvertes').replace(/^\d+ /,'')));
    k.push(cell('Le pic',x.pic?'le '+swoDateC(x.pic.j):'—',x.pic?swoPlur(x.pic.m,'position')+' en même temps':'aucune position'));
  }
  return '<div class="obj-cks">'+k.join('')+'</div>';
}
// Une phrase qui dit exactement ce que la carte compte.
function swoHint(g,s,fname){
  var R=periodRange(g.period,g.periodKey), port=(g.firm?' chez '+(fname||g.firm):'');
  var sem=g.period==='week'?' Semaine de trading : 5 jours, lundi au vendredi — ce qui tombe le week-end est rattaché au vendredi.':'';
  var T={
    'sw-gain':'Le net de tes positions clôturées'+port+' (frais de la firme déduits), cumulé '+R.label+'. Une position copiée sur plusieurs comptes compte chacun de ses nets.',
    'sw-r':'La somme des R de tes positions clôturées'+port+' '+R.label+' : le résultat de chaque position face à son risque de départ (son premier stop).',
    'sw-nb':'Tes positions clôturées'+port+', comptées '+R.label+' à leur date de clôture.',
    'sw-reussite':'La part de tes positions clôturées'+port+' en gain (un net positif), '+R.label+'.',
    'sw-stop':'La part des positions ouvertes '+R.label+' qui avaient un stop dès l’entrée. Une période sans position tient l’objectif.',
    'sw-plan':'Les semaines où ton plan de la semaine a été posé (le cockpit Swing), '+R.label+'.',
    'sw-risque':'Le plus gros risque au stop de départ d’une position ouverte '+R.label+', en part du drawdown restant de son compte ce jour-là. Une position sans stop compte pour 100 % ; un compte sans drawdown renseigné ne compte pas.',
    'sw-we':'Chaque week-end passé par une position (ouverte le vendredi soir, encore là au retour), '+R.label+'.',
    'sw-simul':'Le plus de positions ouvertes au même moment '+R.label+' (heure de Paris).'
  };
  return (T[s.id]||s.name)+sem;
}
// La cible proposée d'après l'historique swing, et la phrase qui la justifie.
function swoPropose(source,per,dir){
  var sem=per==='week', p=sem?'par semaine':'par mois', M=objMoyenne(source,per), m=M.moy, ma=M.act?m*6/M.act:0, t, pq;
  if(source==='sw-gain'){t=m>0?objArrondi(m*1.1,true):(sem?300:1200);pq=m>0?'Tes positions rapportent '+objM(Math.round(m))+' '+p+' en moyenne, sur les 6 dernières.':'Un premier palier pour tes positions.'}
  else if(source==='sw-r'){t=m>0?Math.max(.5,Math.round(m*1.1*2)/2):(sem?1:3);pq=m>0?'Tu fais '+swoDec(m)+' R '+p+' en moyenne.':'Un R par semaine : un risque bien payé.'}
  else if(source==='sw-nb'){
    if(dir==='down'){t=m>0?Math.max(1,Math.ceil(m*1.2)):(sem?4:12);pq='Pas plus de positions que ton plan n’en porte.'}
    else{t=m>0?Math.max(1,Math.round(m)):(sem?2:6);pq=m>0?'Tu clôtures '+swoDec(m)+' position(s) '+p+' en moyenne.':'Mène tes positions jusqu’à leur sortie.'}}
  else if(source==='sw-reussite'){t=ma>0?Math.max(40,Math.min(90,Math.round((ma+5)/5)*5)):55;pq=ma>0?'Ta réussite moyenne : '+Math.round(ma)+' % '+p+'.':'Plus d’une position sur deux en gain.'}
  else if(source==='sw-stop'){t=100;pq='Un stop dès l’entrée, à chaque position : le gap du week-end ne prévient pas.'}
  else if(source==='sw-plan'){t=sem?1:4;pq='Ton plan posé chaque semaine, avant ta première position.'}
  else if(source==='sw-risque'){var r=+swS().pref.risque>0?+swS().pref.risque:20;t=r;pq='Ton plan de la semaine : '+r+' % du drawdown restant au plus par position.'}
  else if(source==='sw-we'){t=m>0?Math.max(1,Math.round(m)):(sem?1:3);pq=m>0?'Tu gardes '+swoDec(m)+' position(s) le week-end '+p+' en moyenne.':'Choisis ce que tu exposes au gap du dimanche soir.'}
  else{t=ma>0?Math.max(1,Math.round(ma)):3;pq=ma>0?'Au plus '+swoDec(ma)+' position(s) en même temps, en moyenne.':'Pas plus de positions que tu ne peux en suivre.'}
  return {t:t,pq:pq,moy:m,act:M.act};
}
// Trois objectifs suggérés pour une période vide, d'après ce que le trader fait en swing.
function swoSuggestions(per){
  // Le monde affiché de la page (outils/demo/) : en vue « Démo », d'après les positions des comptes démo.
  var mo=typeof objMonde==='function'?objMonde():'reel', d=swoD(), A=d.accounts||{}, F=swoBase(d,mo), l=[];
  var P=swS(d).positions.filter(function(p){return p&&swoPosDuMonde(p,A,mo)});
  var add=function(x){if(!l.some(function(y){return y[0]===x[0]}))l.push(x)};
  if(F.length)add(['sw-gain','up']);
  if(P.length)add(['sw-stop','up']);
  add(['sw-plan','up']);
  if(F.some(function(x){return x.we>0})||P.some(function(p){return !p.ferme}))add(['sw-we','down']);
  [['sw-gain','up'],['sw-reussite','up'],['sw-r','up']].forEach(add);
  return l.slice(0,3).map(function(x){
    var b=objBiblioDe(x[0],x[1]), Pp=swoPropose(x[0],per,x[1]);
    return {source:x[0],dir:x[1],label:b?b[2]:goalSrc(x[0]).name,target:Pp.t,pq:Pp.pq};
  });
}
// En mode Swing, les jours de bourse au lieu des séances (le temps de la période, une carte).
function swoJours(h){
  return String(h).replace(/Séance (\d+) sur (\d+)/g,'Jour $1 sur $2').replace(/Séance (\d+)\/(\d+)/g,'Jour $1/$2')
    .replace(/>Par séance</g,'>Par jour<').replace(/>Séances</g,'>Jours<').replace(/Hors séance/g,'Hors jour de bourse').replace(/Plus aucune séance/g,'Plus aucun jour de bourse')
    .replace(/ par séance/g,' par jour')
    .replace(/(\d+) séances/g,'$1 jours').replace(/(\d+) séance\b/g,'$1 jour');
}
// Le badge de la pastille du menu : les objectifs de la semaine et du mois en cours, du mode affiché ; les objectifs réels
// seulement (un objectif démo reste dans la vue « Démo » de la page, outils/demo/).
function swoBadge(){
  var nb=document.getElementById('nav-goals');if(!nb||typeof goalDone!=='function'||typeof mondayOf!=='function')return;
  var d=swoD(), L=(d.goals||[]).filter(function(g){return g&&!g.demo&&swoDuMode(g)&&g.periodKey===(g.period==='week'?mondayOf(parisNow()):todayISO().slice(0,7))});
  nb.textContent=L.length?L.filter(goalDone).length+'/'+L.length:'—';
}
// La courbe d'une part, d'un R ou d'un plus haut : la bulle du viseur dit la valeur du jour dans son unité.
function swoCourbeLier(c){
  var P=(c.getAttribute('data-pts')||'').split(';').filter(Boolean).map(function(z){var q=z.split('|');return {x:+q[0],y:+q[1],j:q[2],v:+q[3],c:+q[4]}});
  if(!P.length)return;
  var cv=c.querySelector('.obj-cv'), vx=c.querySelector('.obj-cv-x'), tip=c.querySelector('.obj-cv-tip'), u=c.getAttribute('data-u'), tgt=+c.getAttribute('data-t')||0;
  if(!cv||!vx||!tip)return;
  cv.onpointermove=function(e){
    var q=cv.getBoundingClientRect(), r=(e.clientX-q.left)/q.width*100, b=P[0];
    P.forEach(function(p){if(Math.abs(p.x-r)<Math.abs(b.x-r))b=p});
    c.classList.add('vise');vx.style.left=b.x+'%';vx.style.setProperty('--py',b.y+'%');
    var h;
    if(u==='%')h='<small>'+esc(b.j)+'</small><b>'+Math.round(b.c)+' %</b><em>'+(Math.abs(b.v)>=.5?(b.v>0?'+':'−')+Math.round(Math.abs(b.v))+' pts ce jour':'inchangé ce jour')+(tgt>0?' · cible '+Math.round(tgt)+' %':'')+'</em>';
    else if(u==='R')h='<small>'+esc(b.j)+'</small><b>'+swcR(b.v)+'</b><em>cumul '+swcR(b.c)+(tgt>0?' · '+Math.round(b.c/tgt*100)+' %':'')+'</em>';
    else h='<small>'+esc(b.j)+'</small><b>'+(Math.round(b.c*10)/10).toLocaleString('fr-FR')+'</b><em>'+(b.v>0?'un nouveau plus haut':'le plus haut jusqu’ici')+(tgt>0?' · plafond '+tgt.toLocaleString('fr-FR'):'')+'</em>';
    tip.innerHTML=h;
    tip.style.left=b.x+'%';tip.style.top=b.y+'%';tip.classList.toggle('g',b.x>60);tip.classList.toggle('d',b.x<22);
  };
  cv.onpointerleave=function(){c.classList.remove('vise')};
}

/* ══════════ 4. Les branchements ══════════ */
(function(){
  var W=function(nom,f){var o=window[nom];if(typeof o==='function')window[nom]=f(o)};
  // Les mesures du swing.
  W('goalValue',function(o){return function(g){return swoSrc(g)?swoMesure(g).val:o.apply(this,arguments)}});
  W('goalSeries',function(o){return function(g){return swoSrc(g)?Object.assign({},swoMesure(g).serie):o.apply(this,arguments)}});
  W('goalHint',function(o){return function(g,src,fname){var s=swoSrc(g);return s?swoHint(g,s,fname):o.apply(this,arguments)}});
  // Les objectifs du mode affiché.
  W('objDe',function(o){return function(){return o.apply(this,arguments).filter(swoDuMode)}});
  W('objBasHTML',function(o){return function(per,k,L,H){return o.call(this,per,k,(L||[]).filter(swoDuMode),H)}});
  W('objNouveau',function(o){return function(){var g=o.apply(this,arguments);if(g&&swoOn())g.mode='swing';return g}});
  W('a2ObjectifsHTML',function(o){return function(data){
    if(data&&Array.isArray(data.goals)&&data.goals.some(swoEst))data=Object.assign({},data,{goals:data.goals.filter(function(g){return !swoEst(g)})});
    return o.call(this,data);
  }});
  W('renderGoals',function(o){return function(){swoBiblio();var r=o.apply(this,arguments);try{swoBadge()}catch(_){}return r}});
  W('jdModeAppliquer',function(o){return function(){var r=o.apply(this,arguments);try{swoBiblio();swoBadge()}catch(_){}return r}});
  // La bibliothèque du mode affiché, à chaque geste qui la lit.
  ['objRendre','objCfgBiblio','objCfgMesure','objCfgChamp'].forEach(function(n){W(n,function(o){return function(){swoBiblio();return o.apply(this,arguments)}})});
  W('objCfgRendre',function(o){return function(){
    swoBiblio();var r=o.apply(this,arguments);
    if(swoOn()){var s=document.querySelector('#obj-cfg .cpa-sur');if(s)s.textContent='Objectifs · Swing'}
    return r;
  }});
  W('objSuggestions',function(o){return function(per){return swoOn()?swoSuggestions(per):o.apply(this,arguments)}});
  W('objPropose',function(o){return function(source){return swoSrc({source:source})?swoPropose.apply(this,arguments):o.apply(this,arguments)}});
  // Les unités du swing : une part (« 67 % »), un R (« 2,4 R ») ; les pas de la cible.
  W('objF',function(o){return function(src,v){
    if(src&&src.unit==='%')return Math.round(+v||0)+' %';
    if(src&&src.unit==='R'){var n=+v||0;return (n<0?'−':'')+swoDec(Math.abs(n))+' R'}
    return o.apply(this,arguments);
  }});
  W('objPas',function(o){return function(src){return src&&src.unit==='%'?5:src&&src.unit==='R'?.5:o.apply(this,arguments)}});
  W('objParSeance',function(o){return function(src){return src&&src.sw?false:o.apply(this,arguments)}});
  // L'état d'un objectif d'une part ou d'un plus haut : à la cible, sans rythme ; une période sans position.
  W('objEtat',function(o){return function(g){
    var E=o.apply(this,arguments), s=swoSrc(g);if(!s)return E;
    var M=swoMesure(g);E.M=M;E.n=M.n;
    if(s.sw==='flow'||!(E.tgt>0))return E;
    E.vide=!M.n;
    if(!E.bas){
      if(E.vide){E.st=E.passe?(s.vide==='ok'?'atteint':'manque'):'avenir';E.prog=E.passe&&s.vide==='ok'?1:0}
      else if(E.val>=E.tgt){E.st='atteint';E.prog=1}
      else{E.st=E.passe?'manque':E.futur?'avenir':'retard';E.prog=Math.max(0,Math.min(1,E.val/E.tgt))}
    }else{
      if(E.val>E.tgt){E.st='depasse';E.prog=0}
      else if(E.passe){E.st='tenu';E.prog=1}
      else if(E.futur){E.st='avenir';E.prog=0}
      else{E.st='avance';E.prog=E.tot?E.avant/E.tot:0}
    }
    E.ok=E.st==='atteint'||E.st==='tenu';E.mal=E.st==='manque'||E.st==='depasse';
    return E;
  }});
  W('objStLib',function(o){return function(E){
    var s=E&&E.src;
    if(s&&s.sw&&s.sw!=='flow'&&E.tgt>0){
      if(E.vide&&!E.passe&&!E.futur)return s.id==='sw-stop'?'Aucune position ouverte encore':'Aucune position encore';
      if(E.vide&&E.passe)return s.vide==='ok'?'Tenu · aucune position':'Aucune position';
      if(E.st==='atteint')return 'Atteint';
      if(E.st==='retard')return 'Sous la cible';
      if(E.st==='avance'&&E.bas)return 'Sous le plafond';
    }
    return o.apply(this,arguments);
  }});
  W('objCksHTML',function(o){return function(E){return E&&E.src&&E.src.sw?swoCksHTML(E):o.apply(this,arguments)}});
  // La courbe : une part, un R, un plus haut — sans la ligne du rythme pour une part ou un plus haut.
  W('objCourbeHTML',function(o){return function(E){
    var h=o.apply(this,arguments), s=E&&E.src;if(!s||!s.sw||!h)return h;
    var u=s.unit==='%'?'%':s.unit==='R'?'R':s.sw==='max'?'max':'';
    if(u)h=h.replace(' data-u=""',' data-u="'+u+'"');
    if(s.sw!=='flow')h=h.replace(/<line class="id"[^>]*\/>/,'').replace('<em><i></i>le rythme</em>','<em>jour après jour</em>');
    return h;
  }});
  W('objCourbeLier',function(o){return function(c){var u=c&&c.getAttribute&&c.getAttribute('data-u');return u==='%'||u==='R'||u==='max'?swoCourbeLier(c):o.apply(this,arguments)}});
  // Une carte du swing : les jours de bourse au lieu des séances ; une part sans position, « — » au centre.
  W('objCarteHTML',function(o){return function(E){
    var h=o.apply(this,arguments);if(!E||!swoEst(E.g))return h;
    if(E.vide)h=h.replace(/(<span class="obj-c-v"><b[^>]*>)[^<]*(<\/b>)/,'$1—$2');
    return swoJours(h);
  }});
  // Le pupitre et « Configurer » en mode Swing : le mode dit, les jours de bourse, ce qui est mesuré.
  W('objSalleHTML',function(o){return function(){
    var h=o.apply(this,arguments);if(!swoOn())return h;
    return h.replace('<span class="obj-s-lab">Objectifs</span>','<span class="obj-s-lab">Objectifs</span><span class="ap-badge swo-badge">Swing</span>')
      .replace('mesuré tout seul depuis tes comptes, tes registres et ta Discipline','mesuré tout seul depuis tes positions, ton plan de la semaine et ta Discipline');
  }});
  W('objTempsHTML',function(o){return function(){var h=o.apply(this,arguments);return swoOn()?swoJours(h):h}});
  W('objCfgBiblioHTML',function(o){return function(){
    var h=o.apply(this,arguments);if(!swoOn())return h;
    return h.replace('Des objectifs qui se mesurent tout seuls, depuis tes registres, tes comptes et ta Discipline.','Des objectifs de swing qui se mesurent tout seuls, depuis tes positions, ton plan de la semaine et ta Discipline.');
  }});
  W('objCfgApercu',function(o){return function(){
    var r=o.apply(this,arguments);
    if(swoOn()){var h=document.querySelector('#obj-cfg [data-slot=ap]');if(h)h.querySelectorAll('.obj-ap-c').forEach(function(x){x.innerHTML=swoJours(x.innerHTML)})}
    return r;
  }});
  // Une position ouverte, clôturée ou un plan posé : la page des objectifs suit, si elle est affichée.
  W('swMaj',function(o){return function(K){var r=o.apply(this,arguments);try{if(K&&(K.indexOf('pos')>=0||K.indexOf('forme')>=0)&&typeof currentView!=='undefined'&&currentView==='goals'&&swoOn())setTimeout(function(){if(currentView==='goals')renderGoals()},0)}catch(_){}return r}});
})();
