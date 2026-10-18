
/* ═══ Les comptes démo — dm-obj ═══
   Les Objectifs (outils/objectifs/, #obj ; « Configurer » #obj-cfg), mode Scalping et mode Swing : le sélecteur « Réel · Démo »
   du pupitre (jdMondeSegHTML('obj'), posé par objSalleHTML ; objMonde() lit la vue), et ce que la vue « Démo » change :
   - un objectif créé en vue « Démo » porte demo:true (objNouveau) et ne mesure que les comptes démo (goalSeries, goalValue
     d'index.html ; les mesures du swing, swoMesure, sur les positions des comptes démo) ; chaque vue ne montre que ses
     objectifs (la page, l'historique, la mesure par mesure, « Configurer », « Reprendre ») ;
   - la bibliothèque n'offre pas l'argent (payouts, dépenses, net réel, comptes achetés) ni les financés (un compte démo reste
     un challenge) ; elle offre « P&L de tes séances » (la mesure pl, ci-dessous : le P&L des séances des comptes du monde de
     l'objectif) ; en Swing, « Argent » devient « Résultat » (le gain et le R des positions démo) ;
   - les suggestions d'une période vide et les cibles proposées viennent de l'historique démo ;
   - la pastille du menu (#nav-goals) reste celle des objectifs réels (renderGoals, swoBadge).
   Un réglage ouvert depuis l'accueil (objCfgOuvrir avec l'id d'un objectif) passe la page dans le monde de cet objectif. */
JD_MONDE_RENDU.obj=function(){if(typeof renderGoals==='function')renderGoals()};

/* ── La mesure « P&L de tes séances » (pl) : le P&L des séances des comptes du monde de l'objectif, jour par jour (une séance
   swing — les positions clôturées d'un compte — n'est pas une séance : elle a ses mesures du swing). La portée d'une prop
   firm ou d'une taille, comme les autres mesures. ── */
var DMO_PL={id:'pl',name:'P&L de tes séances',unit:'$',kind:'flow',firm:true,size:true,dir:'up'};
if(typeof GOAL_SOURCES!=='undefined'&&!GOAL_SOURCES.some(function(s){return s.id==='pl'}))GOAL_SOURCES.push(DMO_PL);
if(typeof OBJ_SRC_ICO==='object')OBJ_SRC_ICO.pl='courbe';
if(typeof OBJ_SRC_LU==='object')OBJ_SRC_LU.pl='Lu sur tes séances';
function dmoPlSerie(g){
  var days=periodDays(g.period,g.periodKey), out={};days.forEach(function(k){out[k]=0});
  if(!days.length)return out;
  var d=getUserData()||{}, A=d.accounts||{}, m=g.demo?'demo':'reel';
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a||!jdMondeOk(a,m)||!goalMatch(g,a.propFirm,a.size))return;
    ['challenge','funded'].forEach(function(ph){
      ((a[ph]&&a[ph].days)||[]).forEach(function(j){
        if(!j||j.sw&&typeof j.sw==='object')return;
        var b=goalBucket(g,days,String(j.date||'').slice(0,10));if(b)out[b]+=parseFloat(j.pl)||0;
      });
    });
  });
  Object.keys(out).forEach(function(k){out[k]=Math.round(out[k]*100)/100});
  return out;
}
function dmoPlPropose(per){
  var sem=per==='week', p=sem?'par semaine':'par mois', M=objMoyenne('pl',per), m=M.moy, t, pq, dm=objMonde()==='demo';
  if(m>0){t=objArrondi(m*1.1,true);pq='Tes séances'+(dm?' démo':'')+' font '+objM(Math.round(m))+' '+p+' en moyenne, sur les 6 dernières.'}
  else{t=sem?500:2000;pq=m<0?'Ton P&L moyen est de '+objM(Math.round(m))+' '+p+' : repasse au-dessus.':dm?'Un premier palier pour ton entraînement.':'Un premier palier pour tes séances.'}
  return {t:t,pq:pq,moy:m,act:M.act};
}

/* ── La bibliothèque de la vue « Démo » ── */
var DMO_OBJ_HORS=['payout','net','expense','bought','funded'];
function dmoObjBiblio(B,swing){
  var out=[];
  if(!swing)out.push(['Résultat','courbe',[['pl','up','P&L de tes séances','Le P&L de tes séances démo sur la période : ton entraînement, séance après séance.']]]);
  (B||[]).forEach(function(c){
    var L=c[2].filter(function(x){return DMO_OBJ_HORS.indexOf(x[0])<0});
    if(L.length)out.push([c[0]==='Argent'?'Résultat':c[0],c[0]==='Argent'?'courbe':c[1],L]);
  });
  return out;
}
// Les suggestions d'une période vide en vue « Démo » (mode Scalping) : d'après les comptes démo et la Discipline.
function dmoObjSuggestions(per){
  var d=getUserData()||{}, A=Object.values(d.accounts||{}).filter(function(a){return estDemo(a)});
  var act=A.filter(function(a){return (a.state||'active')==='active'});
  var reg=typeof riskData==='function'&&(riskData().regles||[]).length>0, l=[];
  var add=function(x){if(!l.some(function(y){return y[0]===x[0]}))l.push(x)};
  if(act.length)add(['pl','up']);
  if(act.some(function(a){return Number(a.challenge&&a.challenge.target)>0}))add(['passed','up']);
  if(reg)add(['discipline','up']);
  [['pl','up'],['passed','up'],['noted','up'],['blown','down']].forEach(add);
  return l.slice(0,3).map(function(x){
    var b=objBiblioDe(x[0],x[1]), P=objPropose(x[0],per,x[1]);
    return {source:x[0],dir:x[1],label:b?b[2]:goalSrc(x[0]).name,target:P.t,pq:P.pq};
  });
}
// D'où vient le chiffre d'une carte démo (son pied).
var DMO_OBJ_LU={passed:'Lu sur tes comptes démo',blown:'Lu sur tes comptes démo',active:'Compté sur tes comptes démo',pl:'Lu sur tes séances démo',
  'sw-gain':'Lu sur tes positions démo clôturées','sw-r':'Lu sur tes positions démo clôturées','sw-nb':'Lu sur tes positions démo clôturées','sw-reussite':'Lu sur tes positions démo clôturées',
  'sw-stop':'Lu sur tes positions démo, à leur entrée','sw-risque':'Lu sur tes positions démo, à leur entrée','sw-we':'Lu sur tes positions démo, jour après jour','sw-simul':'Lu sur tes positions démo, jour après jour'};

/* ── Les branchements (après outils/objectifs/ et outils/swing/sw-obj.js : ces enveloppes passent devant les leurs) ── */
(function(){
  var W=function(nom,f){var o=window[nom];if(typeof o==='function')window[nom]=f(o)};
  var demo=function(){return typeof objMonde==='function'&&objMonde()==='demo'};
  var swing=function(){return typeof swoOn==='function'&&swoOn()};
  W('goalSeries',function(o){return function(g){return g&&g.source==='pl'?dmoPlSerie(g):o.apply(this,arguments)}});
  W('objPropose',function(o){return function(source,per){return source==='pl'?dmoPlPropose(per):o.apply(this,arguments)}});
  // La bibliothèque du mode affiché (swoBiblio), puis celle de la vue « Démo ».
  if(typeof swoBiblio==='function')W('swoBiblio',function(o){return function(){var r=o.apply(this,arguments);try{if(demo())OBJ_BIBLIO=dmoObjBiblio(OBJ_BIBLIO,swing())}catch(e){console.warn('démo, objectifs',e)}return r}});
  W('objSuggestions',function(o){return function(per){return demo()&&!swing()?dmoObjSuggestions(per):o.apply(this,arguments)}});
  // Les mots de la vue « Démo ».
  W('objSalleHTML',function(o){return function(){
    var h=o.apply(this,arguments);if(!demo())return h;
    return h.replace('mesuré tout seul depuis tes comptes, tes registres et ta Discipline','mesuré tout seul depuis tes comptes démo et ta Discipline')
      .replace('mesuré tout seul depuis tes positions, ton plan de la semaine et ta Discipline','mesuré tout seul depuis tes positions démo, ton plan de la semaine et ta Discipline');
  }});
  W('objCfgBiblioHTML',function(o){return function(){
    var h=o.apply(this,arguments);if(!demo())return h;
    return h.replace('Des objectifs qui se mesurent tout seuls, depuis tes registres, tes comptes et ta Discipline.','Des objectifs d’entraînement qui se mesurent tout seuls, depuis tes comptes démo et ta Discipline.')
      .replace('Des objectifs de swing qui se mesurent tout seuls, depuis tes positions, ton plan de la semaine et ta Discipline.','Des objectifs de swing qui se mesurent tout seuls, depuis tes positions démo, ton plan de la semaine et ta Discipline.');
  }});
  W('objCfgRendre',function(o){return function(){
    var r=o.apply(this,arguments);
    if(demo()){var s=document.querySelector('#obj-cfg .cpa-sur');if(s&&!/· Démo$/.test(s.textContent))s.textContent+=' · Démo'}
    return r;
  }});
  W('objCarteHTML',function(o){return function(E){
    var h=o.apply(this,arguments), g=E&&E.g, lu=g&&g.demo&&typeof OBJ_SRC_LU==='object'?OBJ_SRC_LU[g.source]:'';
    if(lu&&DMO_OBJ_LU[g.source])h=h.replace('>'+esc(lu)+'</span><button type="button" class="obj-lien"','>'+esc(DMO_OBJ_LU[g.source])+'</span><button type="button" class="obj-lien"');
    return h;
  }});
  // Régler un objectif (un clic sur sa carte, depuis la page ou l'accueil) : la page passe dans le monde de cet objectif.
  W('objCfgOuvrir',function(o){return function(op){
    try{
      if(op&&op.id&&typeof jdADemo==='function'&&jdADemo()){
        var g=((getUserData()||{}).goals||[]).find(function(x){return x&&x.id===op.id}), m=g&&(g.demo?'demo':'reel');
        if(m&&jdMondeVue('obj')!==m)jdMondeChoisir('obj',m,{sansFocus:true});
      }
    }catch(e){console.warn('démo, objectifs',e)}
    return o.apply(this,arguments);
  }});
})();
