/* ═══ COMMUNAUTÉ · COMPARER LES SÉANCES ET LE CLASSEMENT ═══════════════════════
   outils/communaute/comparer.js (styles : comparer.css), injecté par
   python3 outils/comparateur/injecte.py après le Mode Trading et l'Équation.
   Les fonctions d'index.html du même nom (socComparerHTML, socClassementHTML,
   rpBarre, rpMaj, wowCineOuvrir, scMonter…) sont redéfinies ici : une
   déclaration plus tardive remplace la globale.

   Comparer : pour le jour choisi dans le rail de dates, un menu déroulant par
   trader — avatar, couleur, comptes, trades, net publié et la frise de ses
   trades sur l'axe commun du jour. Replié par défaut. Déplié, toutes ses séances
   de la journée, « Regroupé » par défaut : un seul graphique, où les trades
   copiés d'un compte à l'autre (même entrée, sortie, heures, sens et quantité :
   les comptes linkés) n'en font qu'un, marqué « ×N comptes » ; le net reste la
   vraie somme des comptes. « Par compte » : un graphique par compte. Les vraies
   bougies (sc*), le rejeu (rp*), le plein écran (wowCine*), le tracé de secours
   (.sc-repli), « la même bougie » et « le consensus » marchent dans les deux.
   Les choix (déplié, mode) se gardent par trader pendant la visite (CC).

   Classement : les payouts certifiés seulement (18 octobre 2026) — podium
   (médailles d'or, d'argent, de bronze), rangs, ta place, « Certifier » pour
   les payouts qui n'ont pas encore leur certificat. Des nombres seulement :
   aucun montant n'est affiché.

   Au style d'Apple (13 octobre 2026) : plus de violet ni de lavande, plus de mot
   géant, de sol ni de halo dans la tête (le mot géant reste au pupitre du haut) ;
   la couleur d'un trader ne sert plus qu'à sa pastille de légende et au graphique.

   Refait le 19 octobre 2026 (« fais-moi quelque chose de plus exceptionnel », sans
   rien ajouter) : le podium — trois marches de verre qui portent leur rang en grand,
   les avatars posés dessus, la médaille, le nombre de payouts certifiés en grand
   chiffre —, « Ta place » en carte, la suite en liste d'Apple, les sans-payout à
   part ; Comparer en liste groupée (l'axe du jour en tête, une ligne par trader),
   le panneau aéré (le graphique en écran sombre, le rejeu à plat, les trades en
   lignes à filets), la même bougie et le consensus sans plaque autour. Une arrivée
   se joue une fois (cc-arrive : le podium se pose, les lignes en cascade) ; un
   nouveau rendu sur place, d'autres données, se fond (cc-maj) ; le même, rien.
   ═══ */
var CC={ouv:{},mode:{},communs:false,jour:null,centrer:true,clTout:false};
/* Une couleur par trader, du bleu au magenta, et l'argent : ni vert, ni rouge,
   ni or, ni turquoise. Les premières sont les plus éloignées les unes des autres. */
var CC_COULEURS=['#6E9BFF','#F26BC9','#DCDFE5','#C2B5FD','#FFB0E6','#9B7BFF','#5468F0','#D98BFF'];
(function(){try{if(typeof SOC_COULEURS!=='undefined'&&Array.isArray(SOC_COULEURS))Array.prototype.splice.apply(SOC_COULEURS,[0,SOC_COULEURS.length].concat(CC_COULEURS))}catch(e){}})();
var CC_IC={
  chev:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  jouer:'<svg class="cci f" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.4-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6z"/></svg>',
  pause:'<svg class="cci f" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
  plein:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/></svg>',
  croix:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  gauche:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  droite:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  copies:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/></svg>',
  bougie:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5v3.5M7 17v3.5M17 5v3M17 16v3"/><rect x="4.5" y="7" width="5" height="10" rx="1.3"/><rect x="14.5" y="8" width="5" height="8" rx="1.3"/></svg>',
  cible:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/></svg>',
  rejouer:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  seances:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16"/><path d="M6.5 15.5l4-4.5 3 3 4.5-6"/></svg>',
  trophee:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.6 3.6M16 6h2.5a2.5 2.5 0 0 1-2.6 3.6M12 13.5V17M8.5 20h7"/></svg>',
  cadenas:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  vide:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16"/><path d="M7 15v-4M12 15V7M17 15v-2"/></svg>',
  profil:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c.9-3.7 3.7-5.7 7.2-5.7s6.3 2 7.2 5.7"/></svg>',
  verifie:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.3 1.7 2.9-.2.9 2.8 2.4 1.6-1 2.7 1 2.7-2.4 1.6-.9 2.8-2.9-.2L12 21.2l-2.3-1.7-2.9.2-.9-2.8-2.4-1.6 1-2.7-1-2.7 2.4-1.6.9-2.8 2.9.2z"/><path d="M8.7 12.1l2.2 2.2 4.4-4.6"/></svg>'
};
/* Ce qui ne se lit qu'avec un lecteur d'écran (cc-sr) ; l'action d'un état vide : régler ta présence. */
function ccPresOuvrir(){
  if(typeof cmPresBascule==='function')cmPresBascule(true);
  var s=document.querySelector('#soc-profil .cm-pres');if(s)s.scrollIntoView({block:'center',behavior:ccCalme()?'auto':'smooth'});
}
/* L'arrivée se joue une fois : cc-arrive quand la page n'est pas déjà là ; cc-maj quand elle est déjà là mais que ses
   données ont changé (une autre période, un autre jour) ; rien quand c'est le même rendu. */
function ccArrivee(cle,sig){
  var prev=document.querySelector('#soc-host .cc[data-cc="'+cle+'"]');
  return !prev?' cc-arrive':(prev.dataset.sig!==sig?' cc-maj':'');
}
/* Le sceau d'une séance vérifiée (ses trades viennent de Tradovate) : celui de « Certifié » (outils/tradovate/verifiee.js). */
function ccSceau(){return typeof tvvSceau==='function'?tvvSceau('cc-sceau'):''}
/* Les séances vérifiées n'existent que pour qui a la synchro (Hichem, tvvVoir de verifiee.js ; 31 octobre 2026) : pour un
   autre membre, Comparer ne dit d'aucun trade qu'il vient de Tradovate, et le Classement n'a ni colonne, ni chiffre, ni
   record, ni légende des séances vérifiées. */
function ccVerif(){return typeof tvvVoir==='function'&&tvvVoir()}

/* Les bulles data-tip de la maison s'ouvrent au survol : ici aussi au clavier. */
document.addEventListener('focusin',function(e){var t=e.target;try{if(t&&t.matches&&t.matches('#soc-host .cc [data-tip]:focus-visible'))t.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))}catch(_){}});
document.addEventListener('focusout',function(e){var t=e.target;if(t&&t.matches&&t.matches('#soc-host .cc [data-tip]'))document.body.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))});

/* ── Petits outils ── */
function ccH(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
function ccCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function ccHM(s){s=((Math.round(s)%86400)+86400)%86400;return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')}
function ccS(n,un,plur){return n+' '+(n>1?(plur||un+'s'):un)}
function ccEt(l){l=l.filter(Boolean);return l.length<2?(l[0]||''):l.slice(0,-1).join(', ')+' et '+l[l.length-1]}
function ccOrd(n){return n===1?'1er':n+'e'}
function ccIso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ccMaj1(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
/* Les secondes à ajouter à une heure du relevé (dans le fuseau du trader) pour
   l'avoir en heure de Paris, celle du graphique. */
var CC_DEC={};
function ccDec(iso,tz){
  tz=tz||'Europe/Paris';if(tz==='Europe/Paris')return 0;
  var k=iso+'|'+tz;if(k in CC_DEC)return CC_DEC[k];
  var v=0;try{var m=Date.parse(iso+'T12:00:00Z');v=sgDecalage(m,'Europe/Paris')-sgDecalage(m,tz)}catch(e){}
  return CC_DEC[k]=v;
}

/* ── Les séances du jour ── */
/* Un trade partagé : « t0|t1|ent|sor|sens|qty|net|sec|compte|contrat|fuseau|v » — v = 1 quand il vient de Tradovate
   par la synchro (outils/tradovate/verifiee.js ; absent d'un relevé déposé et des partages d'autrefois). */
function ccLire(x,u,iso){
  var a=String(x).split('|'), n=function(k){var v=Number(a[k]);return isFinite(v)?v:0};
  var tz=(typeof SC_TZ!=='undefined'&&SC_TZ[a[10]])||'Europe/Paris';
  var t={t0:a[0]||'',t1:a[1]||'',ent:n(2),sor:n(3),sens:a[4],qty:n(5),brut:n(6),sec:n(7),cpt:a[8]||'',sym:a[9]||'',tz:tz,v:a[11]==='1'&&ccVerif(),qui:u.pseudo,uid:u.uid};
  var d=ccDec(iso,tz);
  t.p0=coachSec(t.t0)+d;t.p1=coachSec(t.t1)+d;if(t.p1<t.p0)t.p1+=86400;
  return t;
}
/* Regrouper : un trade copié sur plusieurs comptes (même entrée, sortie, heures,
   sens, quantité et contrat) n'en fait qu'un. Deux trades identiques d'un même
   compte restent deux : la k-ième copie d'un compte rejoint la k-ième des autres.
   Le net du trade regroupé est la vraie somme de ses copies. */
function ccRegrouper(l){
  var occ={}, rang={}, cles=[];
  l.forEach(function(t){
    var k=[t.t0,t.t1,t.ent,t.sor,t.sens,t.qty,t.sym].join('|'), kc=k+'#'+t.cpt;
    var i=rang[kc]=(kc in rang)?rang[kc]+1:0;
    if(!occ[k]){occ[k]=[];cles.push(k)}
    (occ[k][i]=occ[k][i]||[]).push(t);
  });
  var out=[];
  cles.forEach(function(k){occ[k].forEach(function(g){
    var m=Object.assign({},g[0]);
    m.n=g.length;m.comptes=g.map(function(x){return x.cpt});m.u=g[0].brut;
    m.brut=Math.round(g.reduce(function(s,x){return s+x.brut},0)*100)/100;
    m.egaux=g.every(function(x){return Math.abs(x.brut-g[0].brut)<0.005});
    out.push(m);
  })});
  return out.sort(function(a,b){return (a.p0-b.p0)||String(a.t0).localeCompare(String(b.t0))});
}
function ccTrader(u,iso,coul){
  var moi=!!(currentUser&&u.uid===currentUser.uid);
  var pseudo=u.pseudo||(typeof sf!=='undefined'&&sf.noms&&sf.noms[u.uid])||'Trader';
  var l=(u.jours[iso]||[]).map(function(x){return ccLire(x,{uid:u.uid,pseudo:pseudo},iso)});
  l.sort(function(a,b){return (a.p0-b.p0)||String(a.t0).localeCompare(String(b.t0))});
  var parCompte={};l.forEach(function(t){(parCompte[t.cpt]=parCompte[t.cpt]||[]).push(t)});
  var comptes=Object.keys(parCompte).sort(function(a,b){return a.localeCompare(b,'fr',{numeric:true})});
  var g=ccRegrouper(l), syms=[];
  g.forEach(function(t){var r=scRacine([t]);if(r&&syms.indexOf(r)<0)syms.push(r)});
  // La séance vérifiée : tous ses trades du jour viennent de Tradovate ; compte par compte, de même.
  var nV=l.filter(function(t){return t.v}).length, verC={};
  comptes.forEach(function(c){verC[c]=parCompte[c].every(function(t){return t.v})});
  return {uid:u.uid,pseudo:pseudo,moi:moi,c:coul,l:l,parCompte:parCompte,comptes:comptes,g:g,syms:syms,nV:nV,ver:l.length>0&&nV===l.length,verC:verC,
    net:Math.round(l.reduce(function(s,t){return s+t.brut},0)*100)/100,tz:(l[0]&&l[0].tz)||'Europe/Paris',
    d0:l.length?Math.min.apply(null,l.map(function(t){return t.p0})):0,d1:l.length?Math.max.apply(null,l.map(function(t){return t.p1})):0};
}
function ccDonnees(){
  var src=socSourcesCmp(), parJour={};
  src.forEach(function(u){Object.keys(u.jours||{}).forEach(function(iso){if((u.jours[iso]||[]).length)(parJour[iso]=parJour[iso]||[]).push(u)})});
  return {src:src,parJour:parJour,dates:Object.keys(parJour).sort(),ordre:src.map(function(u){return u.uid}).sort()};
}
/* La couleur suit le trader : sa place dans l'ordre de tous les traders ; un même
   jour, deux traders n'ont jamais la même (tant qu'ils sont huit au plus). */
function ccCouleurs(us,ordre){
  var N=CC_COULEURS.length, pris={}, out={};
  us.map(function(u){return u.uid}).sort(function(a,b){return ordre.indexOf(a)-ordre.indexOf(b)}).forEach(function(uid){
    var k=Math.max(0,ordre.indexOf(uid))%N, e=0;
    while(pris[k]&&e<N){k=(k+1)%N;e++}
    pris[k]=1;out[uid]=CC_COULEURS[k];
  });
  return out;
}
/* L'axe commun de la journée (heure de Paris), en demi-heures, deux heures au moins. */
function ccBornes(Ts){
  var d=Math.min.apply(null,Ts.map(function(T){return T.d0})), f=Math.max.apply(null,Ts.map(function(T){return T.d1}));
  var d0=d,f0=f;
  d=Math.floor(d/1800)*1800;f=Math.ceil((f+1)/1800)*1800;
  if(f-d<7200){var m=(d+f)/2;d=Math.floor((m-3600)/1800)*1800;f=d+7200}
  return {d:d,f:f,d0:d0,f0:f0};
}
function ccTraderDe(uid){return CC.jour&&CC.jour.Ts.find(function(T){return T.uid===uid})}
function ccModeDe(T){return T.comptes.length<2?'groupe':(CC.mode[T.uid]||'groupe')}

/* ═══ La page ═══ */
function socComparerHTML(){
  if(soc.partage===null)return '<div class="cc cc-cmp" data-casse="non">'+ccChargeHTML('Chargement des séances…','cmp')+'</div>';
  try{if(typeof sfIndexer==='function')sfIndexer()}catch(e){}
  var D=ccDonnees();
  if(!D.dates.length){CC.jour=null;return '<div class="cc cc-cmp" data-casse="non">'+ccVideHTML(CC_IC.seances,'Aucune séance partagée pour l’instant',
    'Les trades importés depuis un CSV Tradovate apparaîtront ici, jour par jour, pour comparer tes séances à celles des autres traders.',
    '<button type="button" class="cc-btn" onclick="ccPresOuvrir()">'+CC_IC.profil+'<span>Régler ma présence</span></button>')+'</div>'}
  var communes=D.dates.filter(function(iso){return D.parJour[iso].length>=2});
  if(!soc.jourCmp||!D.parJour[soc.jourCmp])soc.jourCmp=communes[communes.length-1]||D.dates[D.dates.length-1];
  var iso=soc.jourCmp, cols=ccCouleurs(D.parJour[iso],D.ordre);
  var Ts=D.parJour[iso].map(function(u){return ccTrader(u,iso,cols[u.uid])}).filter(function(T){return T.l.length});
  Ts.sort(function(a,b){return (b.moi-a.moi)||a.pseudo.localeCompare(b.pseudo,'fr',{sensitivity:'base'})});
  CC.jour={iso:iso,Ts:Ts,B:ccBornes(Ts),D:D};
  if(typeof tvBrancherTip==='function')tvBrancherTip();
  var sig=ccH(iso+'|'+CC.communs+'|'+Ts.map(function(T){return T.uid+':'+T.l.length}).join(','));
  return '<div class="cc cc-cmp'+ccArrivee('cmp',sig)+'" data-cc="cmp" data-sig="'+sig+'" data-casse="non">'
    +ccTeteHTML(D,iso,Ts,communes)
    +ccListeHTML(Ts,iso)
    +ccEnsembleHTML(Ts,iso)
  +'</div>';
}
/* Le chargement : un squelette immobile aux mesures de la page qui arrive (rien ne saute quand elle arrive). */
function ccChargeHTML(txt,sorte){
  var li=function(n){var h='';for(var i=0;i<n;i++)h+='<span class="cc-sq-li"><i class="r"></i><i class="l"></i><i class="v"></i></span>';return h};
  var corps=sorte==='cl'
    ?'<span class="cc-sq-t"><i></i><i></i><i></i></span><span class="cc-sq-pod">'+[2,1,3].map(function(r){return '<span class="cc-sq-c p'+r+'"><i class="a"></i><i class="m"></i><i class="n"></i></span>'}).join('')+'</span>'
      +'<span class="cc-sq-g">'+li(4)+'</span>'
    :'<span class="cc-sq-tete"><i></i><i></i><i></i></span><span class="cc-sq-g">'+li(4)+'</span>';
  return '<div class="cc-charge '+(sorte||'')+'" role="status"><span class="cc-sr">'+esc(txt)+'</span>'+corps+'</div>';
}
/* Un état vide : la tuile grise au symbole blanc, une phrase, une action. */
function ccVideHTML(ic,titre,txt,act){
  return '<div class="cc-vide"><span class="cc-vide-i">'+ic+'</span><b>'+esc(titre)+'</b><p>'+esc(txt)+'</p>'+(act||'')+'</div>';
}

/* ── La tête : le jour choisi, ses chiffres, le rail des dates ── */
function ccTeteHTML(D,iso,Ts,communes){
  var dt=new Date(iso+'T00:00:00'), auj=iso===todayISO(), B=CC.jour.B;
  var titre=ccMaj1(dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}));
  var nTr=Ts.reduce(function(s,T){return s+T.g.length},0), nC=Ts.reduce(function(s,T){return s+T.comptes.length},0);
  var moi=Ts.some(function(T){return T.moi});
  var k=function(v,l){return '<div class="cc-k"><b>'+v+'</b><span>'+l+'</span></div>'};
  return '<section class="cc-tete">'
    +'<div class="cc-tete-h">'
      +'<div class="cc-tete-t">'
        +'<span class="cc-sur">'+(auj?'Aujourd’hui · ':'')+'Comparer les séances</span>'
        +'<h2>'+esc(titre)+' <span>'+dt.getFullYear()+'</span></h2>'
        +'<p>'+(Ts.length>=2?'<b class="cc-commun">Jour commun</b>'+ccPileHTML(Ts)+'<span>'+esc(ccS(Ts.length,'trader'))+' ont partagé leurs trades'+(moi?', toi compris':'')+'.</span>'
          :'<span>'+(moi?'Tu es seul à avoir partagé tes trades ce jour-là.':'Un seul trader a partagé ses trades ce jour-là.')+'</span>')+'</p>'
      +'</div>'
      +'<div class="cc-kpi">'+k(Ts.length,Ts.length>1?'traders':'trader')+k(nTr,nTr>1?'trades':'trade')+k(nC,nC>1?'comptes':'compte')
        +k(ccHM(B.d0)+'<i>–</i>'+ccHM(B.f0),'heure de Paris')+'</div>'
    +'</div>'
    +ccRailHTML(D,iso,communes)
  +'</section>';
}
/* Les avatars du jour, empilés (séparés d'un filet sombre, sans anneau de couleur). */
function ccPileHTML(Ts){
  return '<span class="cc-pile" aria-hidden="true">'+Ts.slice(0,5).map(function(T){return '<span>'+sfAvatar(T.uid,T.pseudo,'cc-av',false)+'</span>'}).join('')
    +(Ts.length>5?'<em>+'+(Ts.length-5)+'</em>':'')+'</span>';
}
function ccRailHTML(D,iso,communes){
  var moi=currentUser&&currentUser.uid, auj=todayISO();
  var dates=D.dates.filter(function(d){return !CC.communs||D.parJour[d].length>=2||d===iso});
  var puces=dates.map(function(d){
    var us=D.parJour[d], dt=new Date(d+'T00:00:00'), n=us.length, cols=ccCouleurs(us,D.ordre);
    var noms=us.map(function(u){return u.uid===moi?'toi':(u.pseudo||'Trader')});
    var tip=ccMaj1(dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+' · '
      +(n>1?n+' traders : '+ccEt(noms):'seulement '+noms[0]);
    return '<button type="button" class="cc-j'+(d===iso?' on':'')+(n>=2?' commun':'')+(d===auj?' auj':'')+'" data-iso="'+d+'" aria-pressed="'+(d===iso)+'"'
      +' tabindex="'+(d===iso?0:-1)+'" aria-label="'+esc(tip)+'" data-tip="'+esc(tip)+'" onclick="ccJour(\''+d+'\')">'
      +'<span class="cc-j-s">'+esc(dt.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.',''))+'</span>'
      +'<b>'+dt.getDate()+'</b>'
      +'<span class="cc-j-m">'+esc(dt.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''))+'</span>'
      +'<span class="cc-j-p" aria-hidden="true">'+us.slice(0,3).map(function(u){return '<i style="--c:'+cols[u.uid]+'"></i>'}).join('')+'<em>'+n+'</em></span>'
    +'</button>';
  }).join('');
  return '<div class="cc-rail">'
    +'<div class="cc-rail-h"><span>'+esc(ccS(D.dates.length,'jour partagé','jours partagés'))+' · <b>'+esc(ccS(communes.length,'jour commun','jours communs'))+'</b></span>'
      +'<button type="button" role="switch" aria-checked="'+CC.communs+'" class="cc-sw'+(CC.communs?' on':'')+'" onclick="ccCommuns()"><i aria-hidden="true"></i><span>Seulement les jours communs</span></button></div>'
    +'<div class="cc-rail-b">'
      +'<button type="button" class="cc-rail-fl g" aria-label="Jours précédents" onclick="ccRailDefiler(this,-1)">'+CC_IC.gauche+'</button>'
      +'<div class="cc-rail-f" role="group" aria-label="Choisir le jour" onscroll="ccRailEtat(this)" onkeydown="ccRailTouche(event)">'+puces+'</div>'
      +'<button type="button" class="cc-rail-fl d" aria-label="Jours suivants" onclick="ccRailDefiler(this,1)">'+CC_IC.droite+'</button>'
    +'</div>'
  +'</div>';
}
function ccJour(iso){
  if(iso===soc.jourCmp)return;
  if(typeof socReplayStop==='function')socReplayStop();
  soc.jourCmp=iso;CC.centrer=true;
  renderCommu();
  var b=document.querySelector('.cc-j[data-iso="'+iso+'"]');if(b)b.focus({preventScroll:true});
}
function ccCommuns(){
  CC.communs=!CC.communs;CC.centrer=true;renderCommu();
  var b=document.querySelector('.cc-rail .cc-sw');if(b)b.focus({preventScroll:true});
}
function ccRailDefiler(b,sens){
  var r=b.parentElement.querySelector('.cc-rail-f');if(!r)return;
  r.scrollBy({left:sens*Math.max(160,r.clientWidth*.8),behavior:ccCalme()?'auto':'smooth'});
}
function ccRailEtat(r){
  var p=r.parentElement;if(!p)return;
  var g=p.querySelector('.cc-rail-fl.g'), d=p.querySelector('.cc-rail-fl.d');
  if(g)g.disabled=r.scrollLeft<=2;
  if(d)d.disabled=r.scrollLeft+r.clientWidth>=r.scrollWidth-2;
}
function ccRailTouche(e){
  var b=e.target.closest&&e.target.closest('.cc-j');if(!b)return;
  var l=[].slice.call(e.currentTarget.querySelectorAll('.cc-j')), i=l.indexOf(b), j=-1;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=i+1;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=i-1;
  else if(e.key==='Home')j=0;else if(e.key==='End')j=l.length-1;else return;
  e.preventDefault();
  var n=l[Math.max(0,Math.min(l.length-1,j))];
  if(n){l.forEach(function(x){x.tabIndex=x===n?0:-1});n.focus();n.scrollIntoView({block:'nearest',inline:'nearest',behavior:ccCalme()?'auto':'smooth'})}
}
/* Après chaque rendu : le jour choisi au milieu du rail, les flèches à jour. */
function ccApres(){
  var r=document.querySelector('#soc-host .cc-rail-f');
  if(r){
    var on=r.querySelector('.cc-j.on');
    if(on&&CC.centrer){r.scrollLeft=Math.max(0,on.offsetLeft-r.clientWidth/2+on.offsetWidth/2);CC.centrer=false}
    ccRailEtat(r);
  }
}

/* ── Les traders du jour : un menu déroulant chacun ── */
function ccListeHTML(Ts,iso){
  var B=CC.jour.B, tous=Ts.length&&Ts.every(function(T){return CC.ouv[T.uid]});
  return '<section class="cc-liste" aria-label="Les traders du jour">'
    +'<div class="cc-liste-h"><h3>'+esc(ccS(Ts.length,'trader'))+' ce jour-là</h3>'
      +'<p>Clique sur un trader pour voir toutes ses séances de la journée.</p>'
      +(Ts.length>1?'<button type="button" class="cc-btn" onclick="ccTout('+(!tous)+')">'+(tous?'Tout replier':'Tout déplier')+'</button>':'')+'</div>'
    // Une liste groupée d'Apple : l'axe commun du jour en tête, une ligne par trader, séparées d'un filet.
    +'<div class="cc-liste-g">'
      +ccAxeHTML(B)
      +Ts.map(function(T,i){return ccTraderHTML(T,B,iso,i)}).join('')
    +'</div>'
  +'</section>';
}
function ccAxeHTML(B){
  var s=B.f-B.d, pas=s<=4*3600?1800:s<=10*3600?3600:7200, h='', l=[];
  for(var t=Math.ceil(B.d/pas)*pas;t<=B.f;t+=pas)l.push(t);
  // Quand l'axe est étroit, une heure sur deux (.imp), puis sur quatre (.imp2) : voir comparer.css.
  l.forEach(function(t,k){
    var p=(t-B.d)/s*100;
    h+='<span class="'+(p<4?'deb':p>96?'fin':'')+(k%2&&l.length>5?' imp':'')+(k%4&&l.length>5?' imp2':'')+'" style="left:'+p.toFixed(2)+'%">'+ccHM(t)+'</span>';
  });
  return '<div class="cc-axe" aria-hidden="true"><span class="cc-axe-v">Heure de Paris</span><span class="cc-axe-f">'+h+'</span><span class="cc-axe-n">Net du jour</span></div>';
}
function ccFriseHTML(T,B){
  var s=(B.f-B.d)||1;
  return '<span class="cc-fr" data-tip="'+esc(ccS(T.g.length,'trade')+' de '+ccHM(T.d0)+' à '+ccHM(T.d1)+' (heure de Paris)')+'"><span class="cc-fr-l" aria-hidden="true">'+T.g.map(function(t){
    var g=(t.p0-B.d)/s*100, w=Math.max(.4,(t.p1-t.p0)/s*100);
    return '<i class="'+(t.brut>0?'g':t.brut<0?'r':'n')+(t.n>1?' x':'')+'" style="left:'+g.toFixed(2)+'%;width:'+w.toFixed(2)+'%"></i>';
  }).join('')+'</span></span>';
}
/* Une ligne : l'avatar, la pastille de sa couleur et son pseudo (le contrat en pastille grise), « 5 comptes · 5 trades »
   et ses heures, la frise de ses trades sur l'axe du jour, son net publié, le chevron. */
function ccTraderHTML(T,B,iso,i){
  var ouv=!!CC.ouv[T.uid], h=ccH(T.uid), nT=T.g.length, nC=T.comptes.length;
  return '<div class="cc-tr'+(ouv?' on':'')+(T.moi?' moi':'')+'" data-uid="'+esc(T.uid)+'" style="--cc-t:'+T.c+';--i:'+Math.min(i,12)+'">'
    +'<h3 class="cc-tr-h"><button type="button" class="cc-tr-b" id="cc-b-'+h+'" aria-expanded="'+ouv+'" aria-controls="cc-p-'+h+'" onclick="ccBasculer(this)">'
      +'<span class="cc-qui"><span class="cc-av-w">'+sfAvatar(T.uid,T.pseudo,'cc-av',false)+'</span>'
        +'<span class="cc-qui-t"><b><i class="cc-pt" aria-hidden="true"></i><span class="cc-nom">'+esc(T.pseudo)+'</span>'+(T.moi?'<em class="cc-toi">Toi</em>':'')+ccVerHTML(T)
          +(T.syms.length?'<em class="cc-ct">'+esc(T.syms.join(' · '))+'</em>':'')+'</b>'
        +'<small class="cc-qui-m">'+esc(ccS(nC,'compte')+' · '+ccS(nT,'trade'))+'<span class="cc-qui-h"> · '+ccHM(T.d0)+' → '+ccHM(T.d1)+'</span></small></span></span>'
      +ccFriseHTML(T,B)
      +'<span class="cc-net '+tvCls(T.net)+'"><span class="cc-sr">Net du jour </span>'+tvSigne(T.net)+'</span>'
      +'<span class="cc-chev" aria-hidden="true">'+CC_IC.chev+'</span>'
    +'</button></h3>'
    +'<div class="cc-tr-p" id="cc-p-'+h+'" role="region" aria-labelledby="cc-b-'+h+'"'+(ouv?'':' hidden')+'>'+(ouv?ccPanneauHTML(T,iso):'')+'</div>'
  +'</div>';
}
/* « Vérifiée » à côté du pseudo : sa séance du jour vient de Tradovate, trade par trade (la synchro de Minotor), pas
   d'une saisie. Le sceau dit tout au survol ; un lecteur d'écran l'entend dans le nom du bouton. */
function ccVerTxt(T){
  return T.ver?'Séance vérifiée : '+(T.l.length>1?'ses '+T.l.length+' trades viennent':'son trade vient')+' de Tradovate, par la synchro de Minotor — pas d’une saisie à la main.'
    :T.nV?ccS(T.nV,'trade')+' sur '+T.l.length+' '+(T.nV>1?'viennent':'vient')+' de Tradovate : la séance n’est pas entièrement vérifiée.':'';
}
function ccVerHTML(T){
  if(!T.ver)return '';
  return '<span class="cc-ver" data-tip="'+esc(ccVerTxt(T))+'">'+ccSceau()+'<span class="cc-ver-l" aria-hidden="true">Vérifiée</span><span class="cc-sr">, séance vérifiée par Tradovate</span></span>';
}
/* Déplier / replier : seul le panneau change, les autres graphiques restent. */
function ccBasculer(btn){
  var el=btn.closest('.cc-tr');if(!el||!CC.jour)return;
  var T=ccTraderDe(el.dataset.uid);if(!T)return;
  CC.ouv[T.uid]=!CC.ouv[T.uid];
  ccAppliquer(el,T,CC.ouv[T.uid],true);
  ccToutMaj();
}
function ccArreter(p){
  p.querySelectorAll('.rp-block').forEach(function(b){
    var E=rpEtat[b.id.replace(/^blk-/,'')];if(E&&E.timer){clearInterval(E.timer);E.timer=null}
  });
}
function ccAppliquer(el,T,ouvrir,anim){
  var b=el.querySelector('.cc-tr-b'), p=el.querySelector('.cc-tr-p');
  b.setAttribute('aria-expanded',String(ouvrir));
  el.classList.toggle('on',ouvrir);
  if(ouvrir){
    p.innerHTML=ccPanneauHTML(T,CC.jour.iso);p.hidden=false;
    if(anim&&!ccCalme()){p.classList.remove('cc-ouvre');void p.offsetWidth;p.classList.add('cc-ouvre')}
    setTimeout(scMonterTout,0);
  }else{
    ccArreter(p);p.hidden=true;p.innerHTML='';p.classList.remove('cc-ouvre');
    scMonterTout();
  }
}
function ccTout(ouvrir){
  if(!CC.jour)return;
  document.querySelectorAll('#soc-host .cc-tr').forEach(function(el){
    var T=ccTraderDe(el.dataset.uid);if(!T||!!CC.ouv[T.uid]===ouvrir)return;
    CC.ouv[T.uid]=ouvrir;ccAppliquer(el,T,ouvrir,true);
  });
  ccToutMaj();
}
function ccToutMaj(){
  var b=document.querySelector('#soc-host .cc-liste-h .cc-btn');if(!b||!CC.jour)return;
  var tous=CC.jour.Ts.every(function(T){return CC.ouv[T.uid]});
  b.textContent=tous?'Tout replier':'Tout déplier';
  b.setAttribute('onclick','ccTout('+(!tous)+')');
}

/* ── Le panneau d'un trader : Regroupé (par défaut) ou Par compte ── */
function ccSegBtn(v,l,on,quoi,clic){
  return '<button type="button" role="radio" aria-checked="'+(v===on)+'" tabindex="'+(v===on?0:-1)+'" class="'+(v===on?'on':'')+'" data-focus="'+esc(quoi+'-'+v)+'" onclick="'+clic+'">'+l+'</button>';
}
function ccPanneauHTML(T,iso){
  var mode=ccModeDe(T), plus=T.comptes.length>1, h=ccH(T.uid);
  var bar='<div class="cc-p-bar">'
    +(plus?'<div class="cc-seg" role="radiogroup" aria-label="Affichage des séances de '+esc(T.pseudo)+'" onkeydown="ccSegTouche(event)">'
      +ccSegBtn('groupe','Regroupé',mode,'mode-'+h,'ccMode(this,\'groupe\')')+ccSegBtn('compte','Par compte',mode,'mode-'+h,'ccMode(this,\'compte\')')+'</div>':'')
    +'<p class="cc-p-txt">'+ccResume(T,mode)+'</p>'
  +'</div>';
  var vues='';
  if(mode==='groupe'||!plus){
    var P=ccParContrat(T.g);
    vues=P.map(function(x){return ccVueHTML(T,iso,'g|'+x.sym,x.l,P.length>1?x.sym:'',null)}).join('');
  }else{
    vues=T.comptes.map(function(c){return ccVueHTML(T,iso,'c|'+c,T.parCompte[c],'',c)}).join('');
  }
  return '<div class="cc-p-in">'+bar+'<div class="cc-vues">'+vues+'</div></div>';
}
function ccResume(T,mode){
  var v=T.nV?' '+esc(ccVerTxt(T)):'';
  return ccResume0(T,mode)+v;
}
function ccResume0(T,mode){
  var nB=T.l.length, nG=T.g.length, nC=T.comptes.length;
  if(nC<2)return T.comptes[0]?'Un seul compte ce jour-là : <b>'+esc(T.comptes[0])+'</b>.':'Toutes ses séances du jour, sur un seul graphique.';
  if(mode==='compte')return 'Un graphique par compte : <b>'+esc(ccS(nC,'compte'))+'</b>, '+esc(ccS(nB,'trade'))+' en tout.';
  if(nB>nG)return '<b>'+esc(ccS(nB,'trade'))+'</b> sur '+nC+' comptes, réunis en <b>'+nG+'</b> : un trade copié d’un compte à l’autre ne compte qu’une fois (×N). Le net reste la somme des comptes.';
  return '<b>'+esc(ccS(nB,'trade'))+'</b> sur '+nC+' comptes, tous différents : chacun garde sa ligne.';
}
/* Deux contrats le même jour (MNQ et MES) : un graphique chacun. */
function ccParContrat(l){
  var m={}, o=[];
  l.forEach(function(t){var s=scRacine([t])||'';if(!m[s]){m[s]=[];o.push(s)}m[s].push(t)});
  return o.map(function(s){return {sym:s,l:m[s]}});
}
function ccVueHTML(T,iso,cle,l,sym,compte){
  var id='soc-cmp-chart-'+ccH(iso+'|'+T.uid+'|'+cle);
  var E=rpEtat[id]=rpEtat[id]||{t:null,timer:null};
  E.dec=ccDec(iso,T.tz);E.coul=T.c;E.uid=T.uid;E.qui=T.pseudo;
  var net=Math.round(l.reduce(function(s,t){return s+t.brut},0)*100)/100, nom=compte!=null?(compte||'tous ses comptes'):'';
  var col={};col[T.uid]=T.c;
  var titre='Séance du '+tvJourTxt(iso)+' · '+T.pseudo+(nom?' · '+nom:(T.comptes.length>1?' · '+T.comptes.length+' comptes regroupés':''))+(sym?' · '+sym:'');
  var nb='<span class="cc-vue-nb">'+esc(ccS(l.length,'trade'))+'</span><em class="'+tvCls(net)+'">'+tvSigne(net)+'</em>';
  var vc=compte!=null&&T.verC&&T.verC[compte]?'<span class="cc-ver mini" data-tip="'+esc('Vérifié : les trades de ce compte viennent de Tradovate, par la synchro de Minotor.')+'">'+ccSceau()+'<span class="cc-sr">, vérifié par Tradovate</span></span>':'';
  var tete=compte!=null
    ?'<div class="cc-vue-h">'+(fLogo(compte,'sm')||'<i class="cc-pt" style="--c:'+T.c+'" aria-hidden="true"></i>')+'<b>'+esc(compte||'Tous ses comptes')+'</b>'+vc+nb+'</div>'
    :(sym?'<div class="cc-vue-h"><span class="cc-sym">'+esc(sym)+'</span>'+nb+'</div>':'');
  return '<div class="cc-vue">'+tete
    +rpBloc(id,rpBarre(id,l)+scBlocHTML(id,l,iso)+'<div class="tv-chart sc-repli" hidden>'+socCmpChart(l,iso,col,id,nom)+'</div>',titre)
    +ccTradesHTML(l,T,id,compte!=null)
  +'</div>';
}
function ccMode(btn,mode){
  var el=btn.closest('.cc-tr');if(!el)return;
  var T=ccTraderDe(el.dataset.uid);if(!T||ccModeDe(T)===mode)return;
  CC.mode[T.uid]=mode;
  var p=el.querySelector('.cc-tr-p');ccArreter(p);
  p.innerHTML=ccPanneauHTML(T,CC.jour.iso);
  setTimeout(scMonterTout,0);
}
/* Un groupe de choix (role=radiogroup) : les flèches passent au voisin. */
function ccSegTouche(e){
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].indexOf(k)<0)return;
  var l=[].slice.call(e.currentTarget.querySelectorAll('[role=radio]'));if(!l.length)return;
  var i=l.indexOf(document.activeElement);if(i<0)i=l.findIndex(function(b){return b.getAttribute('aria-checked')==='true'});
  e.preventDefault();
  var j=k==='Home'?0:k==='End'?l.length-1:(i+((k==='ArrowRight'||k==='ArrowDown')?1:-1)+l.length)%l.length;
  var b=l[j], f=b.dataset.focus;b.click();
  var n=f&&document.querySelector('[data-focus="'+f+'"]');(n||b).focus({preventScroll:true});
}
function ccCopiesTip(t){
  return 'Copié sur '+t.n+' comptes : '+ccEt(t.comptes.map(function(c){return c||'sans nom'}))+(t.egaux?' · '+tvSigne(t.u)+' chacun':'');
}
/* Les trades sous le graphique (heure de Paris) ; survoler une ligne allume le trade. */
function ccTradesHTML(l,T,id,parCompte){
  if(!l.length)return '';
  var plus=!parCompte&&T.comptes.length>1;
  return '<div class="cc-tl" data-gid="'+id+'">'
    +'<div class="cc-tl-t"><span>Les trades</span><em>Heure de Paris · survole une ligne pour l’allumer sur le graphique</em></div>'
    +'<div class="cc-tl-g">'+l.map(function(t,k){
      var pts=socPts(t);
      return '<div class="cc-tl-l" data-k="'+k+'" onmouseenter="ccSurligne(this,true)" onmouseleave="ccSurligne(this,false)">'
        +'<span class="cc-tl-h">'+ccHM(t.p0)+'<i>→</i>'+ccHM(t.p1)+'</span>'
        +'<span class="cc-sens '+(t.sens==='L'?'l':'s')+'">'+(t.sens==='L'?'Long':'Short')+'</span>'
        +'<span class="cc-tl-q">'+t.qty+' c.</span>'
        +'<span class="cc-tl-p">'+tvPrix(t.ent)+'<i>→</i>'+tvPrix(t.sor)+'</span>'
        +'<span class="cc-tl-pts '+tvCls(pts)+'">'+tvPts(pts)+' pts</span>'
        +(t.n>1?'<span class="cc-x" tabindex="0" role="img" aria-label="'+esc('×'+t.n+' comptes. '+ccCopiesTip(t))+'" data-tip="'+esc(ccCopiesTip(t))+'">'+CC_IC.copies+'×'+t.n+' comptes</span>'
          :(plus&&t.cpt?'<span class="cc-cpt">'+esc(t.cpt)+'</span>':'<span class="cc-cpt vide"></span>'))
        +'<b class="cc-tl-n '+tvCls(t.brut)+'">'+tvSigne(t.brut)+'</b>'
      +'</div>';
    }).join('')+'</div>'
  +'</div>';
}
function ccSurligne(el,on){
  var box=el.closest('.cc-tl'), G=box&&scGraphes[box.dataset.gid];
  el.classList.toggle('vise',!!on);
  if(G&&G.prim&&G.hote&&G.hote.isConnected)G.prim.surligner(on?+el.dataset.k:-1);
}

/* ── La même bougie et le consensus, sur les trades regroupés de chacun ── */
function ccEnsembleHTML(Ts,iso){
  if(Ts.length<2)return '<div class="cc-ens"><p class="cc-ens-seul">'+CC_IC.bougie+'<span><b>La même bougie</b> et <b>le consensus du jour</b> s’ouvrent dès que deux traders partagent la même journée : choisis un jour commun dans le rail.</span></p></div>';
  var couleur={}, tout=[];
  Ts.forEach(function(T){couleur[T.uid]=T.c;T.g.forEach(function(t){tout.push(Object.assign({date:iso},t))})});
  return '<div class="cc-ens">'+socMemeBougieHTML(tout,couleur)+socConsensusHTML(tout,couleur)+'</div>';
}
function ccEnsembleMaj(){
  var el=document.querySelector('#soc-host .cc-ens');if(!el||!CC.jour)return;
  var t=document.createElement('div');t.innerHTML=ccEnsembleHTML(CC.jour.Ts,CC.jour.iso);
  el.replaceWith(t.firstChild);
}
function ccSecTete(ic,titre,txt){
  return '<header class="cc-sec-h"><span class="cc-sec-i">'+ic+'</span><span><h3>'+esc(titre)+'</h3><p>'+esc(txt)+'</p></span></header>';
}
/* La même bougie, deux décisions : les trades de traders différents entrés dans
   la même tranche de 5 minutes (heure de Paris), côte à côte. */
function socMemeBougieHTML(T,couleur){
  var b={};
  T.forEach(function(t){var s=t.p0!=null?t.p0:coachSec(t.t0), k=Math.floor(s/300)*300;(b[k]=b[k]||[]).push(t)});
  var cles=Object.keys(b).map(Number).filter(function(k){return new Set(b[k].map(function(t){return t.uid})).size>=2}).sort(function(x,y){return x-y});
  var tete=ccSecTete(CC_IC.bougie,'La même bougie, deux décisions','Les moments où plusieurs traders sont entrés dans la même bougie de 5 minutes (heure de Paris), et ce que chacun en a fait.');
  if(!cles.length)return '<section class="cc-sec">'+tete+'<p class="cc-sec-vide">Personne n’est entré dans la même bougie ce jour-là.</p></section>';
  var lim=CC.mbTout?1e9:6;
  return '<section class="cc-sec">'+tete+'<div class="cc-mb">'+cles.slice(0,lim).map(function(k,i){
    var l=b[k].slice().sort(function(x,y){return y.brut-x.brut}), best=l[0]&&l[0].brut>0?l[0]:null;
    var nU=new Set(l.map(function(t){return t.uid})).size;
    return '<article class="cc-mb-c" style="--i:'+i+'"><header><b>'+ccHM(k)+' – '+ccHM(k+300)+'</b><span>'+nU+' traders · '+esc(ccS(l.length,'décision'))+'</span></header>'
      +l.map(function(t){
        var pts=socPts(t);
        return '<div class="cc-mb-l'+(t===best?' top':'')+'"><i class="cc-pt" style="--c:'+(couleur[t.uid]||'#DCDFE5')+'" aria-hidden="true"></i>'
          +'<span class="cc-mb-a"><b class="cc-mb-q">'+esc(t.qui)+'</b><span class="cc-sens '+(t.sens==='L'?'l':'s')+'">'+(t.sens==='L'?'Long':'Short')+'</span>'
            +(t===best?'<span class="cc-mb-top">La meilleure</span>':'')+'</span>'
          +'<em class="cc-mb-n '+tvCls(t.brut)+'">'+tvSigne(t.brut)+'</em>'
          +'<span class="cc-mb-b"><span class="cc-mb-d">'+t.qty+' c. · '+ccHM(t.p0)+' → '+ccHM(t.p1)+' · '+tvPrix(t.ent)+' → '+tvPrix(t.sor)+'</span>'
            +'<span class="cc-mb-pts '+tvCls(pts)+'">'+tvPts(pts)+' pts</span>'
            +(t.n>1?'<span class="cc-x" tabindex="0" role="img" aria-label="'+esc('×'+t.n+' comptes. '+ccCopiesTip(t))+'" data-tip="'+esc(ccCopiesTip(t))+'">'+CC_IC.copies+'×'+t.n+' comptes</span>':'')+'</span>'
        +'</div>';
      }).join('')+'</article>';
  }).join('')+'</div>'
  +(cles.length>lim?'<button type="button" class="cc-btn cc-plus" onclick="CC.mbTout=true;ccEnsembleMaj()">Voir les '+(cles.length-lim)+' autres bougies</button>':'')
  +'</section>';
}
/* Le consensus : les niveaux de 10 points où plusieurs traders sont entrés, et ce
   qui leur est arrivé. Une majorité de perdants = zone piège. */
function socConsensusHTML(T,couleur){
  var b={};
  T.forEach(function(t){var k=Math.floor(t.ent/10)*10;(b[k]=b[k]||[]).push(t)});
  var lv=Object.keys(b).map(Number).filter(function(k){return new Set(b[k].map(function(t){return t.uid})).size>=2}).sort(function(x,y){return y-x});
  var tete=ccSecTete(CC_IC.cible,'Le consensus du jour','Les niveaux de prix (par tranches de 10 points) où au moins deux traders sont entrés. Une majorité de perdants : zone piège.');
  if(!lv.length)return '<section class="cc-sec">'+tete+'<p class="cc-sec-vide">Aucun niveau commun à deux traders ce jour-là.</p></section>';
  return '<section class="cc-sec">'+tete+'<div class="cc-cs" role="table" aria-label="Le consensus du jour">'
    +'<div class="cc-cs-l cc-cs-t" role="row"><span role="columnheader">Niveau</span><span role="columnheader">Traders</span><span role="columnheader">Longs / shorts</span>'
      +'<span role="columnheader">Gagnants / perdants</span><span role="columnheader">Net cumulé</span><span role="columnheader">Verdict</span></div>'
    +lv.slice(0,CC.csTout?1e9:8).map(function(k,i){
      var l=b[k], us={};l.forEach(function(t){us[t.uid]=t.qui});
      var lo=l.filter(function(t){return t.sens==='L'}).length, sh=l.length-lo, g=l.filter(function(t){return t.brut>0}).length, p=l.filter(function(t){return t.brut<0}).length;
      var net=Math.round(l.reduce(function(s,t){return s+t.brut},0)*100)/100;
      var piege=p>=Math.max(2,l.length*0.6), paie=!piege&&g>=Math.max(2,l.length*0.6);
      return '<div class="cc-cs-l'+(piege?' piege':paie?' paie':'')+'" role="row" style="--i:'+i+'">'
        +'<span class="cc-cs-niv" role="cell"><b>'+k.toLocaleString('en-US')+'</b><i>–</i>'+(k+10).toLocaleString('en-US')+'</span>'
        +'<span class="cc-cs-qui" role="cell">'+Object.keys(us).map(function(u){return '<span><i class="cc-pt" style="--c:'+(couleur[u]||'#DCDFE5')+'" aria-hidden="true"></i>'+esc(us[u])+'</span>'}).join('')+'</span>'
        +'<span class="cc-cs-ls" role="cell"><i class="cc-fendu" style="--cc-a:'+(lo/l.length*100).toFixed(1)+'%" aria-hidden="true"></i>'+lo+' / '+sh+'</span>'
        +'<span class="cc-cs-gp" role="cell"><b class="pos">'+g+'</b> / <b class="neg">'+p+'</b></span>'
        +'<span class="cc-cs-net '+tvCls(net)+'" role="cell">'+tvSigne(net)+'</span>'
        +'<span class="cc-cs-v" role="cell">'+(piege?'<em class="cc-v r">Zone piège</em>':paie?'<em class="cc-v g">Zone qui paie</em>':'<em class="cc-v">Partagé</em>')+'</span>'
      +'</div>';
    }).join('')+'</div>'
    +(!CC.csTout&&lv.length>8?'<button type="button" class="cc-btn cc-plus" onclick="CC.csTout=true;ccEnsembleMaj()">Voir les '+(lv.length-8)+' autres niveaux</button>':'')
  +'</section>';
}

/* ═══ Le rejeu : la même logique (rpEtat, rpJouer, rpAller, rpStop), habillée ═══ */
var CC_VIT=[[30,'×1'],[60,'×2'],[150,'×5']];
function rpBarre(id,l){
  var B=rpBornes(l), E=rpEtat[id]||{}, v=soc.vitesse||30, t=E.t!=null?E.t:B.f, dec=E.dec||0;
  var p=B.f>B.d?Math.max(0,Math.min(100,(t-B.d)/(B.f-B.d)*100)):100;
  var net=E.t!=null?rpNetAt(Object.assign({},E,{l:l,taux:0})):l.reduce(function(s,x){return s+(Number(x.brut)||0)},0);
  return '<div class="cc-rp" data-casse="non">'
    +'<button type="button" class="cc-rp-go'+(E.timer?' on':'')+'" id="rp-go-'+id+'" aria-pressed="'+!!E.timer+'" onclick="rpJouer(\''+id+'\')">'
      +(E.timer?CC_IC.pause:CC_IC.jouer)+'<span>'+(E.timer?'Pause':'Rejouer la séance')+'</span></button>'
    +'<span class="cc-rp-piste"><input type="range" class="cc-rp-r" id="rp-t-'+id+'" min="'+B.d+'" max="'+B.f+'" step="30" value="'+t+'" style="--p:'+p.toFixed(2)+'%"'
      +' aria-label="Instant du rejeu (heure de Paris)" aria-valuetext="'+(E.t!=null?rpHM(E.t+dec):'Séance entière')+'" oninput="rpAller(\''+id+'\',+this.value)"/>'
      +'<span class="cc-rp-b" aria-hidden="true"><i>'+rpHM(B.d+dec)+'</i><i>'+rpHM(B.f+dec)+'</i></span></span>'
    +'<span class="cc-rp-h"><b id="rp-h-'+id+'">'+(E.t!=null?rpHM(E.t+dec):'Séance entière')+'</b>'
      +'<em id="rp-n-'+id+'" class="cc-rp-n '+tvCls(net)+'">'+tvSigne(Math.round(net*100)/100)+'</em></span>'
    +'<span class="cc-vit" role="radiogroup" aria-label="Vitesse du rejeu" onkeydown="ccSegTouche(event)">'
      +CC_VIT.map(function(x){return '<button type="button" role="radio" aria-checked="'+(v===x[0])+'" tabindex="'+(v===x[0]?0:-1)+'" class="'+(v===x[0]?'on':'')+'" data-v="'+x[0]+'" onclick="ccVitesse('+x[0]+')">'+x[1]+'</button>'}).join('')+'</span>'
    +'<button type="button" class="cc-rp-x" id="rp-x-'+id+'" onclick="rpStop(\''+id+'\')"'+(E.t!=null?'':' hidden')+'>'+CC_IC.rejouer+'<span>Voir tout</span></button>'
    +'<button type="button" class="cc-rp-pe" onclick="wowCineOuvrir(\'blk-'+id+'\')" aria-label="Rejeu en plein écran">'+CC_IC.plein+'<span>Plein écran</span></button>'
  +'</div>';
}
/* La vitesse vaut pour tous les rejeux de la page. */
function ccVitesse(v){
  soc.vitesse=v;
  document.querySelectorAll('.cc-vit').forEach(function(g){g.querySelectorAll('button').forEach(function(b){
    var on=+b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;
  })});
}
function rpMaj(id){
  var E=rpEtat[id];if(!E)return;
  var el=document.getElementById(id);
  if(el)el.innerHTML=tvNiveaux(E.l,E.taux,Object.assign({},E.o,{jusqua:E.t}));
  if(typeof scMaj==='function')scMaj(id);
  var h=document.getElementById('rp-h-'+id), t=document.getElementById('rp-t-'+id), g=document.getElementById('rp-go-'+id),
      x=document.getElementById('rp-x-'+id), n=document.getElementById('rp-n-'+id), dec=E.dec||0;
  var txt=E.t!=null?rpHM(E.t+dec):'Séance entière';
  if(h)h.textContent=txt;
  if(t){
    var B=E.l&&E.l.length?rpBornes(E.l):null, v=E.t!=null?E.t:(B?B.f:0);
    // « Séance entière » : le curseur revient au bout de la piste.
    if(E.t!=null||B)t.value=v;
    if(B&&B.f>B.d)t.style.setProperty('--p',Math.max(0,Math.min(100,(v-B.d)/(B.f-B.d)*100)).toFixed(2)+'%');
    t.setAttribute('aria-valuetext',txt);
  }
  if(g){
    g.classList.toggle('on',!!E.timer);g.setAttribute('aria-pressed',String(!!E.timer));
    g.innerHTML=(E.timer?CC_IC.pause:CC_IC.jouer)+'<span>'+(E.timer?'Pause':'Rejouer la séance')+'</span>';
  }
  if(x){x.hidden=E.t==null;x.style.display=''}
  var net=rpNetAt(E);
  if(n){n.textContent=tvSigne(Math.round(net*100)/100);n.className='cc-rp-n '+tvCls(net)}
  // Le ticker du plein écran, quand ce bloc y est affiché.
  var tk=document.getElementById('wow-cine-tk'), blk=document.getElementById('blk-'+id);
  if(tk&&blk&&blk.closest('#wow-cine')){tk.textContent=tvSigne(Math.round(net*100)/100);tk.className='cc-cine-n '+tvCls(net)}
}

/* ═══ Le plein écran : le même bloc, déplacé dans une salle noire ═══ */
function wowCineOuvrir(blockId){
  var vieux=document.getElementById('wow-cine');
  if(vieux){if(vieux.classList.contains('ferme'))vieux.remove();else return}
  var el=document.getElementById(blockId);if(!el)return;
  var id=blockId.replace(/^blk-/,''), E=rpEtat[id]||{};
  var home=document.createElement('div');home.id='wow-cine-home';home.style.display='none';
  el.parentNode.insertBefore(home,el);
  var ov=document.createElement('div');ov.id='wow-cine';ov.className='cc-cine';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',E.titre||'Rejeu de la séance');ov.setAttribute('data-casse','non');
  if(E.coul)ov.style.setProperty('--cc-t',E.coul);
  var av=E.uid&&typeof sfAvatar==='function'?'<span class="cc-cine-av">'+sfAvatar(E.uid,E.qui||'','cc-av',false)+'</span>':'';
  ov.innerHTML='<div class="cc-cine-hd">'+av
      +'<span class="cc-cine-t"><small>Rejeu de la séance</small><b>'+esc(E.titre||'Rejeu de la séance')+'</b></span>'
      +'<span class="cc-cine-k"><small>Net à l’instant</small><span id="wow-cine-tk" class="cc-cine-n tv-mu">$0.00</span></span>'
      +'<button type="button" class="cc-cine-x" onclick="wowCineFermer()">'+CC_IC.croix+'<span>Fermer</span></button></div>'
    +'<div class="wow-cine-stage"></div>';
  document.body.appendChild(ov);
  ov.querySelector('.wow-cine-stage').appendChild(el);
  document.body.classList.add('wow-cine-actif');
  document.addEventListener('keydown',ccCineTouche,true);
  requestAnimationFrame(function(){ov.classList.add('on');var x=ov.querySelector('.cc-cine-x');if(x)x.focus({preventScroll:true})});
  rpMaj(id);
}
function wowCineFermer(){
  var ov=document.getElementById('wow-cine');if(!ov)return;
  var home=document.getElementById('wow-cine-home'), el=ov.querySelector('.rp-block');
  if(home&&el){home.parentNode.insertBefore(el,home);home.remove()}
  document.body.classList.remove('wow-cine-actif');
  document.removeEventListener('keydown',ccCineTouche,true);
  ov.classList.remove('on');ov.classList.add('ferme');
  setTimeout(function(){ov.remove()},280);
  var b=el&&el.querySelector('.cc-rp-pe');if(b)b.focus({preventScroll:true});
}
function ccCineTouche(e){
  var ov=document.getElementById('wow-cine');if(!ov||ov.classList.contains('ferme'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();wowCineFermer();return}
  // Tab reste dans la fenêtre du plein écran.
  if(e.key==='Tab'){
    var l=[].slice.call(ov.querySelectorAll('button:not([hidden]),input,[tabindex="0"],a[href]')).filter(function(x){return x.offsetParent!==null});
    if(!l.length)return;
    var i=l.indexOf(document.activeElement);
    if(e.shiftKey&&(i<=0)){e.preventDefault();l[l.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===l.length-1)){e.preventDefault();l[0].focus()}
  }
}

/* ═══ Les vraies bougies : la bulle dit les copies (plus d'étiquette « ×N » sur le graphique) ═══ */
async function scMonter(el){
  var id=el.dataset.sgc, iso=el.dataset.iso, E=rpEtat[id];
  if(!E||!E.l||!E.l.length)return;
  var racine=scRacine(E.l);
  if(!racine){scRepli(el,'Contrat inconnu : tracé simplifié');return}
  var tf=scChoix[id]||sgTfDefaut(iso);
  var T=E.l.map(function(t){var e=sgUtc(iso,t.t0,t.tz||'Europe/Paris');return {t:t,e:e,x:e+Math.max(0,Number(t.sec)||0),net:Number(t.brut)||0}});
  var de=Math.min.apply(null,T.map(function(x){return x.e})), a=Math.max.apply(null,T.map(function(x){return x.x}));
  sgEtat(el,'Chargement…');
  var D=await sgCharger(racine,tf,de,a);
  if(!el.isConnected)return;
  var err=sgErreur(D);
  if(err){scRepli(el,err+' : tracé simplifié');return}
  sgEtat(el,D.tf!==tf?('Affiché en '+D.tf+' : le '+tf+' n\'existe plus pour cette date'):'',D.tf!==tf?'info':'');
  var ancien=scGraphes[id];
  if(ancien){try{ancien.chart.remove()}catch(_){}}
  var G=sgCreer(el.querySelector('.sg-c'),el.querySelector('.sg-tip'),D,T,de,a,function(x){
    var t=x.t, pts=tvPoints(t);
    return '<div><b>'+(t.sens==='L'?'Long':'Short')+' '+t.qty+' '+esc(racine)+'</b>'
      +' <span class="'+(x.net>=0?'up':'down')+'">'+tvSigne(x.net)+'</span>'
      +'<em>'+esc(t.qui||'')+(t.n>1?' · ×'+t.n+' comptes'+(t.egaux?' ('+tvSigne(t.u)+' chacun)':''):(t.cpt?' · '+esc(t.cpt):''))+'</em>'
      +'<em>Entrée '+String(t.t0).slice(0,8)+' à '+tvPrix(t.ent)+'</em>'
      +'<em>Sortie '+String(t.t1||'').slice(0,8)+' à '+tvPrix(t.sor)+'</em>'
      +'<em>'+tvPts(pts)+' pts · '+tvDuree(t.sec)+'</em></div>';
  });
  G.T=T;G.tz=(E.l[0]&&E.l[0].tz)||'Europe/Paris';G.iso=iso;G.n=G.barres.length;
  // Le réticule : le gris plein d'Apple, l'étiquette sur une pastille grise.
  try{var rv={color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#3A3A3C'};G.chart.applyOptions({crosshair:{vertLine:rv,horzLine:rv}})}catch(_){}
  scGraphes[id]=G;
  scMaj(id);
}
function scMaj(id){
  var G=scGraphes[id], E=rpEtat[id];
  if(!G||!E||!G.hote.isConnected)return;
  var lim=null;
  if(E.t!=null){
    var hms=[Math.floor(E.t/3600),Math.floor(E.t%3600/60),E.t%60].map(function(v){return String(v).padStart(2,'0')}).join(':');
    lim=sgUtc(G.iso,hms,G.tz);
  }
  var n=lim==null?G.barres.length:G.barres.filter(function(b){return b.time-G.off<=lim}).length;
  if(n!==G.n){
    // Le cadrage ne bouge pas : sinon la bibliothèque se recale sur la dernière bougie montrée.
    var ts=G.chart.timeScale(), lr=ts.getVisibleLogicalRange();
    G.serie.setData(G.barres.slice(0,Math.max(1,n)));G.n=n;
    if(lr)ts.setVisibleLogicalRange(lr);
  }
  G.prim.rejeu(lim);
}
function scMonterTout(){
  Object.keys(scGraphes).forEach(function(k){
    var g=scGraphes[k];
    if(g&&g.hote&&!g.hote.isConnected){try{g.chart.remove()}catch(_){}delete scGraphes[k]}
  });
  document.querySelectorAll('.sg[data-sgc]').forEach(function(el){
    var g=scGraphes[el.dataset.sgc], c=el.querySelector('.sg-c');
    if((!g||g.hote!==c)&&!el._ccM){el._ccM=1;Promise.resolve(scMonter(el)).catch(function(){}).then(function(){el._ccM=0})}
  });
  ccApres();
}
/* ═══ LE CLASSEMENT ═══
   Refait le 23 octobre 2026 (demande de l'utilisateur : « fais quelque chose comme ce qu'a fait Lucid — ne prends pas leur
   design, on garde le nôtre, je parle de la façon dont les sections sont faites ; un classement par payouts, et aussi les
   challenges validés ; par jour, par mois et depuis le début »). Les sections, dans l'ordre :
     · la tête : le titre, « Ta place », puis trois choix en sélecteurs segmentés — le classement (Payouts · Challenges
       validés), la période (Aujourd'hui · Cette semaine · Ce mois · Depuis le début) et qui (Tous les traders · Mes
       abonnements) ;
     · la période en chiffres : payouts certifiés, challenges validés, séances vérifiées, traders actifs ;
     · le champion, en grande carte ; les 2e et 3e côte à côte ;
     · le classement complet : une ligne par trader, ses colonnes (rien que des nombres) ;
     · les records de la Communauté, depuis le début.
   Les payouts : seuls ceux qui ont le certificat de la prop firm comptent (cmCertifies, publier.js). Les challenges
   validés : ceux des comptes réels (jamais un compte démo), au jour de leur validation (stats.jours[jour].cv, publier.js ;
   depuis le début, stats.val). Des nombres seulement, aucun montant : à égalité, le montant des payouts départage, sans
   jamais être affiché. Les profils privés n'y sont pas. */
var CC_PER=[['jour','Aujourd’hui','Jour'],['semaine','Cette semaine','Semaine'],['mois','Ce mois','Mois'],['tout','Depuis le début','Tout']];
var CC_BRD=[['gloire','Alpha','Alpha'],['pay','Payouts','Payouts'],['chal','Challenges validés','Challenges']];
var CC_QUI=[['tous','Tous les traders','Tous'],['abos','Mes abonnements','Abonnements']];
// Les symboles du Classement (apple-icones.js leur donne leur symbole façon SF Symbols par leur nom).
Object.assign(CC_IC,{
  payout:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2.1-.5-2.6-1.4M12 6.5v11"/></svg>',
  check:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/></svg>',
  flamme:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c.6 3 3.9 4.6 3.9 9a3.9 3.9 0 0 1-7.8 0c0-1.9 1-3 1.9-3.9.2 1.4.9 2.3 1.9 2.3 0-2.6-1.3-4.7.1-7.4z"/><path d="M7 14.5a5 5 0 0 0 10 0"/></svg>',
  chrono:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.8M10 3.5h4M17.6 7.2l1.3-1.3"/></svg>',
  traders:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="16.6" cy="9.3" r="2.6"/><path d="M15.8 14.1c2.4.1 4.1 1.6 4.7 4.4"/></svg>',
  eclair:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 3.5L5.8 13.4h5.4l-1.1 7.1 7.4-9.9h-5.4z"/></svg>',
  calendrier:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  etincelle:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l1.9 5.4 5.6 1.6-5.6 1.6L12 17.5l-1.9-5.4-5.6-1.6 5.6-1.6z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
  haut:'<svg class="cci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
});
/* L'alpha de la saison (le Pass, pass-donnees.js : publiée dans public/{uid}.pass) : le classement par défaut. */
function ccClBrd(){return soc.clBoard==='chal'?'chal':soc.clBoard==='pay'?'pay':typeof psLirePublic==='function'?'gloire':'pay'}
function ccClGl(){return ccClBrd()==='gloire'}
function ccClQui(){return soc.clQui==='abos'?'abos':'tous'}
function ccClPerLib(){return {jour:'aujourd’hui',semaine:'cette semaine',mois:'ce mois-ci',tout:ccClGl()?'cette saison':'depuis le début'}[soc.periode]||''}
function ccClPerDe(){return {jour:'du jour',semaine:'de la semaine',mois:'du mois',tout:ccClGl()?'de la saison':'de tous les temps'}[soc.periode]||''}
function ccClSuivis(){var S=typeof socProfil==='function'?socProfil():{};return S.suivis||[]}
// Les profils classables : publics, qui veulent apparaître ; « Mes abonnements », ceux que tu suis et toi.
function ccClProfils(){
  var moi=currentUser&&currentUser.uid, abos=ccClQui()==='abos', suivis=ccClSuivis();
  return (soc.public||[]).filter(function(u){return u&&u.visible&&u.stats&&!u.prive&&(!abos||u.uid===moi||suivis.indexOf(u.uid)>=0)});
}
/* Chaque trader sur la période : ses payouts certifiés (pay = leur montant, jamais montré ; nPay leur nombre ; payJ les jours
   de payout ; un ancien profil sans pn compte un payout par jour), ses challenges validés (cv), ses séances vérifiées (sv,
   un jour compte une fois), ses jours tradés (jT : les traders actifs de la période), sa réussite des challenges depuis le
   début (stats.taux). Pas de jours verts : le classement ne parle que de payouts et de challenges (choix de l'utilisateur,
   18 octobre 2026 : « pour les classements, laisser seulement les payouts »). */
function ccClListe(P){
  var moi=currentUser&&currentUser.uid, brd=ccClBrd(), suivis=ccClSuivis(), vf=ccVerif();
  var l=ccClProfils().map(function(u){
    var J=u.stats.jours||{}, t=Number(u.stats.taux);
    var x={uid:u.uid,pseudo:u.pseudo||'Trader',moi:u.uid===moi,suivi:suivis.indexOf(u.uid)>=0,pay:0,nPay:0,payJ:0,der:'',cv:0,derCv:'',sv:0,jT:0,
      taux:u.stats.taux!=null&&isFinite(t)?t:null,firmes:Array.isArray(u.firmes)?u.firmes.filter(Boolean).slice(0,8):[]};
    Object.keys(J).forEach(function(iso){
      if(iso>P.a||(!P.tout&&iso<P.de))return;
      var j=J[iso]||{}, py=Number(j.pay)||0, cv=Number(j.cv)||0, pnl=Number(j.pnl)||0;
      if(py>0){x.pay+=py;x.nPay+=Number(j.pn)||1;x.payJ++;if(iso>x.der)x.der=iso}
      if(cv>0){x.cv+=cv;if(iso>x.derCv)x.derCv=iso}
      // Ses séances vérifiées (leurs trades viennent de Tradovate par la synchro) : un jour compte une fois.
      if(vf&&Number(j.sv)>0)x.sv++;
      if(pnl)x.jT++;
    });
    if(P.tout){
      if(u.stats.pay!=null&&isFinite(Number(u.stats.pay)))x.pay=Number(u.stats.pay);
      if(u.stats.nPay!=null&&isFinite(Number(u.stats.nPay)))x.nPay=Number(u.stats.nPay);
      // depuis le début : les challenges validés de son profil (stats.val), au-delà des 400 jours publiés jour par jour
      if(u.stats.val!=null&&isFinite(Number(u.stats.val)))x.cv=Math.max(x.cv,Number(u.stats.val));
    }
    // Le Pass : le niveau, la ligue, ce qu'il porte, l'alpha de la période (la saison pour « depuis le début »).
    var pp=null;try{pp=u.uid===moi&&typeof psDe==='function'?psDe(moi):(u.pass&&typeof psLirePublic==='function'?psLirePublic(u.pass):null)}catch(e){}
    x.n=pp&&pp.n||0;x.eq=(pp&&pp.eq)||{};x.fils=pp&&pp.f||0;
    // ses insignes (le Classement de l'alpha) : ceux qu'il montre (eq.in), sinon ses trois derniers
    x.ins=pp?((Array.isArray(x.eq.in)&&x.eq.in.length?x.eq.in:(Array.isArray(pp.ins)?pp.ins:[])).slice(0,3)):[];
    x.gl=pp&&pp.n?Number({jour:pp.d,semaine:pp.w,mois:pp.m,tout:pp.g}[soc.periode]||0):0;
    x.val=brd==='chal'?x.cv:brd==='gloire'?x.gl:x.nPay;
    x.histo=brd==='gloire'?[]:ccClHisto(J,P,brd);
    return x;
  });
  var cle=brd==='chal'?function(x){return [x.cv,x.nPay,x.pay]}:brd==='gloire'?function(x){return [x.gl,x.n,x.nPay,x.pay]}:function(x){return [x.nPay,x.pay]};
  l.sort(function(a,b){var A=cle(a),B=cle(b);for(var i=0;i<A.length;i++)if(B[i]!==A[i])return B[i]-A[i];return a.pseudo.localeCompare(b.pseudo,'fr',{sensitivity:'base'})});
  var r=0;
  l.forEach(function(x,i){var p=l[i-1];if(!p||cle(p).join('|')!==cle(x).join('|'))r=i+1;x.rang=x.val>0?r:0});
  return l;
}
/* L'histogramme d'un trader : ses payouts certifiés (ou ses challenges validés) mois par mois sur les 12 derniers mois
   depuis le début, jour par jour sur la semaine ou le mois ; rien pour aujourd'hui. Des nombres, jamais un montant. */
function ccClHisto(J,P,brd){
  var n=function(j){return brd==='chal'?(Number(j.cv)||0):(Number(j.pay)>0?(Number(j.pn)||1):0)}, out=[];
  if(P.tout){
    var a=new Date(P.a+'T12:00:00');
    for(var m=11;m>=0;m--){
      var d=new Date(a.getFullYear(),a.getMonth()-m,1,12), k=ccIso(d).slice(0,7), t=0;
      Object.keys(J).forEach(function(i){if(i.slice(0,7)===k)t+=n(J[i]||{})});
      out.push({k:k,n:t,l:d.toLocaleDateString('fr-FR',{month:'narrow'}).toUpperCase(),tip:d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})});
    }
    return out;
  }
  if(P.de===P.a)return out;
  for(var x=new Date(P.de+'T12:00:00'), fin=new Date(P.a+'T12:00:00');x<=fin&&out.length<31;x.setDate(x.getDate()+1)){
    var i=ccIso(x), w=(x.getDay()+6)%7, q=x.getDate();
    out.push({k:i,n:n(J[i]||{}),l:soc.periode==='semaine'?'LMMJVSD'[w]:(q===1||q%5===0?String(q):''),tip:x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})});
  }
  return out;
}
function ccClHistoHTML(x){
  var H=x.histo||[];if(H.length<2)return '';
  var mx=Math.max.apply(null,H.map(function(h){return h.n}).concat([1])), brd=ccClBrd();
  return '<span class="cc-hb" style="--n:'+H.length+'">'+H.map(function(h,i){
    return '<span class="cc-hb-c" data-tip="'+esc(ccMaj1(h.tip)+' : '+(h.n?h.n+' '+ccClUniteL(h.n):(brd==='chal'?'aucun challenge validé':'aucun payout certifié')))+'">'
      +'<i class="'+(h.n?'p':'z')+'" style="--h:'+(h.n/mx).toFixed(3)+';--j:'+i+'"></i><em>'+esc(h.l)+'</em></span>'}).join('')+'</span>';
}
function ccClUnite(x,brd){brd=brd||ccClBrd();return brd==='gloire'?'alpha':brd==='chal'?(x.val>1?'challenges':'challenge'):(x.val>1?'payouts':'payout')}
function ccClUniteL(n,brd){brd=brd||ccClBrd();return brd==='gloire'?'alpha':brd==='chal'?(n>1?'challenges validés':'challenge validé'):(n>1?'payouts certifiés':'payout certifié')}
function ccClDer(x){var b=ccClBrd();return b==='gloire'?'':b==='chal'?x.derCv:x.der}
function ccClNb(n){return ccClGl()?Math.round(n).toLocaleString('fr-FR'):String(n)}
// Une date proche, dite comme on la dit : « aujourd'hui », « hier », « il y a 3 jours », « le 12 oct. ».
function ccClQuand(iso){
  if(!iso)return '';
  var j=Math.round((new Date(todayISO()+'T12:00:00')-new Date(iso+'T12:00:00'))/864e5);
  return j<=0?'aujourd’hui':j===1?'hier':j<7?'il y a '+j+' jours':'le '+new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace('.','');
}
function ccClQuandC(iso){return iso?new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace('.',''):'—'}
/* Ses séances vérifiées sur la période (leurs trades viennent de Tradovate, par la synchro de Minotor). */
function ccClSvTxt(x){return x.sv?x.sv+' séance'+(x.sv>1?'s':'')+' vérifiée'+(x.sv>1?'s':''):''}
function ccClSvHTML(x){
  if(!x.sv)return '';
  return ccSceau()+'<span class="l" aria-hidden="true">'+esc(ccClSvTxt(x))+'</span><span class="c" aria-hidden="true">'+x.sv+'</span><span class="cc-sr">'+esc(ccClSvTxt(x))+' par Tradovate</span>';
}
// La phrase sous un nom : « certifiés · dernier il y a 2 jours » ou « validés · dernier hier ».
function ccClSous(x){
  var brd=ccClBrd(), d=ccClDer(x), q=brd==='chal'?'validé':'certifié';
  if(brd==='gloire')return x.n&&typeof psLigue==='function'?'ligue '+psLigue(x.n).nom+' · niveau '+x.n:'pas encore dans la saison';
  if(!d)return x.val?q+(x.val>1?'s':''):(brd==='chal'?'aucun challenge validé':'aucun payout certifié');
  return q+(x.val>1?'s':'')+' · dernier '+ccClQuand(d);
}
function ccClSousC(x){if(ccClGl())return x.n?'niv. '+x.n:'—';var d=ccClDer(x);return d?'dernier '+ccClQuandC(d):(x.val?(ccClBrd()==='chal'?'validés':'certifiés'):'—')}

function socClassementHTML(){
  if(soc.public===null)return '<div class="cc cc-cl" data-casse="non">'+ccChargeHTML('Chargement du classement…','cl')+'</div>';
  soc.periode=soc.periode||'tout';
  try{if(typeof sfIndexer==='function')sfIndexer()}catch(e){}
  var P=socPeriode(), brd=ccClBrd(), qui=ccClQui(), L=ccClListe(P);
  var classes=L.filter(function(x){return x.rang>0}), autres=L.filter(function(x){return !x.rang});
  var sans=brd==='pay'&&typeof cmPayListe==='function'?cmPayListe().filter(function(x){return !x.cert}).length:0;
  var sig=ccH(brd+'|'+qui+'|'+soc.periode+'|'+L.map(function(x){return x.uid+':'+x.val+':'+x.rang}).join(','));
  var vide='', perB=soc.periode!=='tout'?'<button type="button" class="cc-btn" onclick="soc.periode=\'tout\';renderCommu()">Voir depuis le début</button>':'';
  if(!L.length)vide=qui==='abos'
    ?ccVideHTML(CC_IC.traders,'Personne de tes abonnements dans le classement','Suis des traders dans Explorer : leur classement s’affichera ici, à côté du tien.',
      '<button type="button" class="cc-btn" onclick="socOnglet(\'explorer\')">'+CC_IC.traders+'<span>Trouver des traders</span></button>')
    :ccVideHTML(CC_IC.trophee,'Personne n’est encore dans le classement','Coche « Apparaître dans le classement » pour ouvrir le bal.',
      '<button type="button" class="cc-btn" onclick="ccPresOuvrir()">'+CC_IC.profil+'<span>Régler ma présence</span></button>');
  else if(!classes.length)vide=brd==='gloire'
    ?ccVideHTML(CC_IC.etincelle||CC_IC.trophee,'Pas encore d’alpha '+ccClPerLib(),'Un bilan de Discipline, une équation posée, une publication : ton alpha vient de tes habitudes.',
      '<button type="button" class="cc-btn" onclick="psOuvrir(\'defis\')">'+CC_IC.trophee+'<span>Ouvrir mon Minotor Pass</span></button>')
    :brd==='chal'
    ?ccVideHTML(CC_IC.check,'Pas encore de challenge validé '+ccClPerLib(),'Le champion arrive au premier challenge validé sur un compte réel.',perB)
    :ccVideHTML(CC_IC.trophee,'Pas encore de payout certifié '+ccClPerLib(),'Le champion arrive au premier payout encaissé avec son certificat.',
      perB||(sans?'<button type="button" class="cc-btn" onclick="cmCertFeuille()">'+CC_IC.verifie+'<span>Certifier mes payouts</span></button>':''));
  return '<div class="cc cc-cl'+ccArrivee('cl',sig)+'" data-cc="cl" data-sig="'+sig+'" data-brd="'+brd+'" data-casse="non">'
    +ccClTeteHTML(P,L,classes,sans)
    +(L.length?ccClSommeHTML(L):'')
    +(vide||ccPodiumHTML(classes))
    +(brd==='gloire'&&L.length?ccLiguesHTML(L):'')
    +(brd==='gloire'?ccChampionsHTML():'')
    +(classes.length?ccClTableHTML(classes):'')
    +(autres.length?ccClSansHTML(autres):'')
    +(brd==='gloire'?ccRecordsGloireHTML(L):ccRecordsHTML())
    +'<p class="cc-cl-leg">'
      +(brd==='gloire'?'<em>L’alpha de la saison récompense les habitudes : le bilan de Discipline, l’équation du risque, '+(ccVerif()?'les séances vérifiées et notées':'les séances notées')+', la Communauté, Learning et l’Oracle ; le tableau des tâches y ajoute le trading des comptes réels. Jamais un montant affiché, jamais un compte démo. </em>':'')
      +(L.some(function(x){return x.sv})?'<span class="cc-leg-sv">'+ccSceau()+'séances vérifiées : leurs trades viennent de Tradovate</span>':'')
      +'<em>Seuls les payouts qui ont le certificat de la prop firm, rangé dans le coffre-fort, comptent ; les challenges validés viennent des comptes réels, jamais d’un compte démo. '
      +'À égalité, le montant des payouts départage, sans jamais être affiché. Les profils privés n’apparaissent pas. Aucun montant n’est montré : seulement des nombres.</em></p>'
  +'</div>';
}
/* La tête : le titre, « Ta place » en carte à côté ; dessous les trois choix en sélecteurs segmentés et, sur les payouts,
   discret, « N payouts sans certificat ne comptent pas · Certifier ». */
function ccClTeteHTML(P,L,classes,sans){
  var moi=L.find(function(x){return x.moi}), brd=ccClBrd(), qui=ccClQui();
  var seg=function(cle,v,lib,on,clic){return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-focus="'+cle+'-'+v+'" onclick="'+clic+'">'+lib+'</button>'};
  var lib=function(x){return '<span class="l">'+x[1]+'</span><span class="c">'+x[2]+'</span>'};
  return '<section class="cc-tete cc-cl-tete">'
    +'<div class="cc-tete-h">'
      +'<div class="cc-tete-t"><span class="cc-sur">Classement '+(brd==='gloire'?'de l’alpha · '+esc(ccSaisonTxt()):brd==='chal'?'des challenges validés':'des payouts')+'</span>'
        +'<h2>'+(brd==='gloire'?'Qui monte le plus haut':brd==='chal'?'Qui valide le plus de challenges':'Qui encaisse le plus de payouts')+'</h2>'
        +'<p>'+esc((classes.length?ccS(classes.length,'trader')+' '+(classes.length>1?'classés':'classé'):'Classés')+(brd==='gloire'?' à l’alpha':' au nombre de '+(brd==='chal'?'challenges validés':'payouts certifiés'))
          +' · '+ccClPerLib()+(qui==='abos'?' · tes abonnements':''))+'</p></div>'
      +ccClMoiHTML(moi,classes)
    +'</div>'
    +'<div class="cc-cl-ctl">'
      +'<div class="cc-seg cc-cl-brd" role="radiogroup" aria-label="Le classement" onkeydown="ccSegTouche(event)">'+CC_BRD.map(function(x){return seg('brd',x[0],lib(x),brd===x[0],'soc.clBoard=\''+x[0]+'\';CC.clTout=false;renderCommu()')}).join('')+'</div>'
      +'<div class="cc-seg cc-cl-per" role="radiogroup" aria-label="Période" onkeydown="ccSegTouche(event)">'+CC_PER.map(function(x){var y=brd==='gloire'&&x[0]==='tout'?['tout','La saison','Saison']:x;return seg('per',x[0],lib(y),soc.periode===x[0],'soc.periode=\''+x[0]+'\';CC.clTout=false;renderCommu()')}).join('')+'</div>'
      +'<div class="cc-seg cc-cl-qui" role="radiogroup" aria-label="Qui" onkeydown="ccSegTouche(event)">'+CC_QUI.map(function(x){return seg('qui',x[0],lib(x),qui===x[0],'soc.clQui=\''+x[0]+'\';CC.clTout=false;renderCommu()')}).join('')+'</div>'
      +(sans?'<button type="button" class="cc-cert" onclick="cmCertFeuille()">'+(typeof cmI==='function'?cmI('certif'):CC_IC.verifie)
        +'<span><b>'+ccS(sans,'payout')+' sans certificat</b> ne '+(sans>1?'comptent':'compte')+' pas</span><em>Certifier</em>'+CC_IC.droite+'</button>':'')
    +'</div>'
  +'</section>';
}
/* « Ta place » : une carte — ton avatar (et ta médaille dans les trois premiers), ton rang en grand, ce qui te classe ; un
   clic t'amène à ta ligne du classement complet, qui s'allume. Hors du classement, la raison. */
function ccClMoiHTML(moi,classes){
  if(!moi){
    var S=typeof socProfil==='function'?socProfil():{};
    var pq=S.prive?'Ton profil est privé : il reste hors du classement.':(!S.pseudo?'Choisis un pseudo pour entrer dans le classement.'
      :'Active « Apparaître dans le classement » dans tes réglages de la Communauté pour y entrer.');
    return '<div class="cc-moi off"><span class="cc-moi-i">'+(S.prive?CC_IC.cadenas:CC_IC.trophee)+'</span><span class="cc-moi-t"><b>Ta place</b><em>'+esc(pq)+'</em></span></div>';
  }
  var av='<span class="cc-moi-av">'+sfAvatar(moi.uid,moi.pseudo,'cc-av',false)+(moi.rang&&moi.rang<=3?ccMedHTML(moi.rang,'mini'):'')+'</span>';
  if(!moi.rang)return '<div class="cc-moi nc">'+av+'<span class="cc-moi-t"><b>Pas encore classé</b><em>'+esc((ccClBrd()==='chal'?'Aucun challenge validé ':'Aucun payout certifié ')+ccClPerLib()+(moi.sv?' · '+ccClSvTxt(moi):''))+'.</em></span></div>';
  var dev=moi.rang>1?classes.filter(function(x){return x.rang<moi.rang}).pop():null, ec=dev?Math.max(1,dev.val-moi.val+(ccClGl()?1:0)):0;
  var ecT=dev?(ccClGl()?'+'+ccClNb(ec)+' alpha pour passer devant '+dev.pseudo:ec+' '+ccClUniteL(ec)+' de plus pour rejoindre '+dev.pseudo):'';
  return '<button type="button" class="cc-moi" onclick="ccClVoirMoi()" aria-label="Ta place : '+esc(ccOrd(moi.rang))+' sur '+classes.length+(ecT?'. '+ecT:'')+'. Voir ta ligne">'+av
    +'<span class="cc-moi-r"><b>'+ccOrd(moi.rang)+'</b><small>sur '+classes.length+'</small></span>'
    +'<span class="cc-moi-t"><b>'+(moi.rang===1?'Tu es le champion':moi.rang<=3?'Tu es sur le podium':'Ta place')+'</b><em>'+esc(ccClNb(moi.val)+' '+ccClUniteL(moi.val)+(ccClDer(moi)?' · dernier '+ccClQuand(ccClDer(moi)):'')+(moi.sv?' · '+ccClSvTxt(moi):''))+'</em>'
      +(ecT?'<span class="cc-moi-ec">'+(CC_IC.haut||'')+esc(ecT)+'</span>':'')+'</span>'
    +'<span class="cc-moi-ch" aria-hidden="true">'+CC_IC.droite+'</span></button>';
}
function ccClVoirMoi(){
  var sel='#soc-host .cc-cl .cc-cl-tab .cc-cl-l.moi';
  var el=document.querySelector(sel);
  if(!el&&!CC.clTout){CC.clTout=true;renderCommu();el=document.querySelector(sel)}
  if(!el)return;
  el.scrollIntoView({block:'center',behavior:ccCalme()?'auto':'smooth'});
  el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');
}
/* La période en chiffres : ce que la Communauté (ou tes abonnements) a fait — des nombres, jamais un montant. */
function ccClSommeHTML(L){
  var s=function(k){return L.reduce(function(a,x){return a+(Number(x[k])||0)},0)}, act=L.filter(function(x){return x.jT>0}).length, qui=ccClQui();
  var tete={jour:'Aujourd’hui',semaine:'Cette semaine',mois:'Ce mois-ci',tout:ccClBrd()==='gloire'?'Toute la saison':'Depuis le début'}[soc.periode]||'';
  var c=function(ic,n,l,tip){return '<span class="cc-som-c" data-tip="'+esc(tip)+'"><span class="cc-som-i">'+ic+'</span><b>'+n+'</b><em>'+esc(l)+'</em></span>'};
  var nP=s('nPay'), nC=s('cv'), nS=s('sv'), vf=ccVerif(), cls='cc-som-l'+(vf?'':' n3');
  if(ccClGl()){
    var gT=s('gl'), niv=L.filter(function(x){return x.n>0}), moy=niv.length?Math.round(niv.reduce(function(a,x){return a+x.n},0)/niv.length):0;
    return '<section class="cc-som" aria-label="'+esc(tete+(qui==='abos'?' chez tes abonnements':' dans la Communauté'))+'">'
      +'<h3>'+esc(tete)+'<span>'+(qui==='abos'?'chez tes abonnements':'dans la Communauté')+'</span></h3>'
      +'<div class="'+cls+'">'
        +c(CC_IC.etincelle||CC_IC.trophee,ccClNb(gT),'Alpha gagné','L’alpha de la période, tous les traders classés réunis')
        +c(CC_IC.trophee,moy||'—','niveau moyen','Le niveau moyen des traders de la saison')
        +(!vf?'':c(CC_IC.verifie,nS,'séance'+(nS>1?'s':'')+' vérifiée'+(nS>1?'s':''),'Les séances dont les trades viennent de Tradovate, par la synchro de Minotor'))
        +c(CC_IC.traders,act,'trader'+(act>1?'s':'')+' actif'+(act>1?'s':''),'Les traders qui ont tradé sur la période')
      +'</div></section>';
  }
  return '<section class="cc-som" aria-label="'+esc(tete+(qui==='abos'?' chez tes abonnements':' dans la Communauté'))+'">'
    +'<h3>'+esc(tete)+'<span>'+(qui==='abos'?'chez tes abonnements':'dans la Communauté')+'</span></h3>'
    +'<div class="'+cls+'">'
      +c(CC_IC.payout,nP,ccClUniteL(nP,'pay'),'Les payouts certifiés des traders classés : le certificat de la prop firm est dans leur coffre-fort')
      +c(CC_IC.check,nC,ccClUniteL(nC,'chal'),'Les challenges validés sur des comptes réels')
      +(!vf?'':c(CC_IC.verifie,nS,'séance'+(nS>1?'s':'')+' vérifiée'+(nS>1?'s':''),'Les séances dont les trades viennent de Tradovate, par la synchro de Minotor'))
      +c(CC_IC.traders,act,'trader'+(act>1?'s':'')+' actif'+(act>1?'s':''),'Les traders qui ont tradé sur la période')
    +'</div></section>';
}
// Les prop firms d'un trader : leurs logos (le comparateur), quatre au plus.
function ccClFirmesHTML(x,n){
  var f=(x.firmes||[]).slice(0,n||4);if(!f.length)return '';
  return '<span class="cc-fm" aria-label="Trade chez '+esc(ccEt(f.map(function(v){return typeof jdNomFirme==='function'?jdNomFirme(v):v})))+'">'
    +f.map(function(v){var lg=typeof fLogo==='function'?fLogo(v):'';return '<i>'+(lg||esc(String(v).trim().slice(0,1).toUpperCase()))+'</i>'}).join('')+'</span>';
}
// Les chiffres d'une carte : selon le classement, ce qui complète le nombre qui classe.
function ccClStats(x){
  var brd=ccClBrd(), d=ccClDer(x), out=[];
  if(brd==='gloire'){
    out.push(['Niveau',x.n?String(x.n):'—']);
    out.push(['Ligue',x.n&&typeof psLigue==='function'?psLigue(x.n).nom:'—']);
    out.push(['Payouts certifiés',String(x.nPay)]);
  }else if(brd==='chal'){
    out.push(['Dernier validé',d?ccClQuand(d):'—']);
    out.push(['Réussite',x.taux!=null?x.taux+' %':'—','Ses challenges validés sur ses challenges terminés, depuis le début']);
    out.push(['Payouts certifiés',String(x.nPay)]);
  }else{
    out.push(['Jours de payout',String(x.payJ)]);
    out.push(['Dernier payout',d?ccClQuand(d):'—']);
    out.push(['Challenges validés',String(x.cv)]);
  }
  if(ccVerif())out.push(['Séances vérifiées',String(x.sv),'Leurs trades viennent de Tradovate, par la synchro de Minotor']);
  return out;
}
function ccClStatsHTML(x,n){
  return '<span class="cc-kps">'+ccClStats(x).slice(0,n||5).map(function(s){
    return '<span class="cc-kp"'+(s[2]?' data-tip="'+esc(s[2])+'"':'')+'><em>'+esc(s[0])+'</em><b>'+esc(s[1])+'</b></span>'}).join('')+'</span>';
}
function ccClLib(x){
  return ccOrd(x.rang)+' : '+x.pseudo+', '+x.val+' '+ccClUniteL(x.val)+' '+ccClPerLib()
    +ccClStats(x).map(function(s){return ', '+s[0].toLowerCase()+' : '+s[1]}).join('')+(x.sv?', '+ccClSvTxt(x)+' par Tradovate':'')
    +(ccClGl()&&(x.ins||[]).length&&typeof psInsNom==='function'?', insignes : '+x.ins.map(psInsNom).filter(Boolean).join(', ').replace(/\.$/,''):'')+'. Voir le profil';
}
// Ses insignes après le pseudo (le Classement de l'alpha seulement) : trois médaillons au plus, et leur bulle.
function ccClInsHTML(x){
  if(!ccClGl()||!(x.ins||[]).length||typeof psInsIcoHTML!=='function')return '';
  return '<span class="cc-cl-ins">'+x.ins.map(psInsIcoHTML).join('')+'</span>';
}
/* Les champions de l'alpha : le champion de la semaine dernière et celui du mois dernier (leur insigne, lu dans leur Pass publié :
   public.pass.ins ; le tien, dans ton calcul). Sa photo dans son cadre, son pseudo, « Champion de la semaine du 19 oct. ».
   Jamais un montant ; rien s'il n'y a personne. */
function ccChampionsHTML(){
  if(typeof psInsInfo!=='function'||typeof psLirePublic!=='function'||typeof psAuj!=='function')return '';
  var moi=currentUser&&currentUser.uid, auj=psAuj(), lw=psDec(psLundi(auj),-7), MA=psMoisAvant(auj), mp=MA.k;
  var L=(soc.public||[]).filter(function(u){return u&&u.uid&&u.visible&&u.stats&&!u.prive}), C=[];
  ['w1:'+lw,'m1:'+mp].forEach(function(id){
    // Chacun se classe seul, d'après le dernier Pass publié des autres : un trader dont la publication avait du retard a pu se
    // croire 1er. Un seul champion par période : celui qui a le plus d'alpha sur elle (les ex aequo restent ensemble).
    var w=id.charAt(0)==='w', T=[];
    L.forEach(function(u){
      var p=null;try{p=u.uid===moi&&typeof psDe==='function'?psDe(moi):(u.pass?psLirePublic(u.pass):null)}catch(e){}
      if(!p||(p.ins||[]).indexOf(id)<0)return;
      var g=0;try{g=u.uid===moi?(w?psAlphaEntre(lw,psDec(lw,6)):psAlphaEntre(MA.de,MA.a)):psInsAlphaDe(u.pass,w?'w':'m',w?lw:mp)}catch(e){}
      T.push({uid:u.uid,pseudo:u.pseudo||'Trader',moi:u.uid===moi,id:id,g:g});
    });
    var max=T.reduce(function(m,c){return Math.max(m,c.g)},0);
    T.filter(function(c){return c.g===max}).slice(0,3).forEach(function(c){C.push(c)});
  });
  if(!C.length)return '';
  return '<section class="cc-chp" aria-label="Les champions de l’alpha"><h3>Les champions de l’alpha<span>La semaine dernière et le mois dernier</span></h3>'
    +'<div class="cc-chp-g">'+C.map(function(c,i){var I=psInsInfo(c.id);
      return '<button type="button" class="cc-chp-c'+(c.moi?' moi':'')+'" style="--i:'+i+'" data-uid="'+esc(c.uid)+'" onclick="sfProfil(\''+esc(c.uid)+'\')" aria-label="'+esc(c.pseudo+', '+(I.nom.charAt(0).toLowerCase()+I.nom.slice(1)).replace(/\.$/,'')+'. Voir le profil')+'">'
        +'<span class="cc-chp-av">'+sfAvatar(c.uid,c.pseudo,'cc-av',false)+(typeof psInsMedHTML==='function'?psInsMedHTML(c.id,'pastille'):'')+'</span>'
        +'<span class="cc-chp-t"><span class="cc-chp-n"><b>'+esc(c.pseudo)+'</b>'+(c.moi?'<em class="cc-toi">Toi</em>':'')+'</span><em>'+esc(I.nom)+'</em></span>'
        +'<span class="cc-cl-ch" aria-hidden="true">'+CC_IC.droite+'</span></button>'}).join('')+'</div></section>';
}
/* Le champion : une grande carte de verre — sa photo et la médaille d'or, son pseudo, le nombre qui le classe en très grand,
   ses chiffres, les jours de la période en barres (un jour de payout ou de validation en vert) et ses prop firms. */
function ccChampionHTML(x){
  if(!x)return '';
  var brd=ccClBrd();
  return '<section class="cc-champ-w" aria-label="Le champion '+esc(ccClPerDe())+'">'
    +'<button type="button" class="cc-champ'+(x.moi?' moi':'')+'" data-uid="'+esc(x.uid)+'" onclick="sfProfil(\''+esc(x.uid)+'\')" aria-label="'+esc('Champion '+ccClPerDe()+', '+ccClLib(x))+'">'
      +'<span class="cc-champ-k">'+CC_IC.trophee+'<span>Champion '+esc(ccClPerDe())+'</span>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+'</span>'
      +'<span class="cc-champ-id">'
        +'<span class="cc-champ-av">'+sfAvatar(x.uid,x.pseudo,'cc-av',false)+ccMedHTML(1)+'</span>'
        +'<span class="cc-champ-n"><b>'+esc(x.pseudo)+'</b>'
          +(x.sv?'<span class="cc-champ-sv">'+ccSceau()+esc(ccClSvTxt(x))+'</span>':'')
          +ccClFirmesHTML(x,5)+'</span>'
      +'</span>'
      +'<span class="cc-champ-v"><b>'+x.val+'</b><em>'+esc(ccClUniteL(x.val))+'</em></span>'
      +ccClStatsHTML(x,5)
      +((x.histo||[]).length>1?'<span class="cc-champ-j"><em>'+esc((brd==='chal'?'Ses challenges validés':'Ses payouts certifiés')+(soc.periode==='tout'?', mois par mois':', jour par jour'))+'</em>'+ccClHistoHTML(x)+'</span>':'')
      +'<span class="cc-champ-go" aria-hidden="true">Voir le profil'+CC_IC.droite+'</span>'
    +'</button></section>';
}
/* Les 2e et 3e : deux cartes côte à côte, la médaille d'argent et de bronze ; une place libre le dit. */
function ccDuoHTML(L){
  var c=function(x,r){
    if(!x)return '<div class="cc-duo-c vide"><span class="cc-duo-l">'+ccMedHTML(r)+'</span><b>La '+ccOrd(r)+' place est libre</b><em>'
      +esc(ccClBrd()==='chal'?'Un challenge validé suffit pour y monter.':'Un payout certifié suffit pour y monter.')+'</em></div>';
    return '<button type="button" class="cc-duo-c'+(x.moi?' moi':'')+'" data-uid="'+esc(x.uid)+'" onclick="sfProfil(\''+esc(x.uid)+'\')" aria-label="'+esc(ccClLib(x))+'">'
      +'<span class="cc-duo-h"><span class="cc-duo-av">'+sfAvatar(x.uid,x.pseudo,'cc-av',false)+ccMedHTML(x.rang<=3?x.rang:r)+'</span>'
        +'<span class="cc-duo-n"><em>'+ccOrd(x.rang)+'</em><b>'+esc(x.pseudo)+'</b>'+(x.moi?'<i class="cc-toi">Toi</i>':'')+'</span></span>'
      +'<span class="cc-duo-v"><b>'+x.val+'</b><em>'+esc(ccClUniteL(x.val))+'</em></span>'
      +ccClStatsHTML(x,3)
      +(x.sv?'<span class="cc-duo-sv">'+ccSceau()+esc(ccClSvTxt(x))+'</span>':'')
    +'</button>';
  };
  return '<section class="cc-duo" aria-label="Les 2e et 3e places">'+c(L[0],2)+c(L[1],3)+'</section>';
}
/* Le classement complet : une ligne par trader classé, le rang (la médaille pour les trois premiers), sa photo, son pseudo,
   puis ses colonnes — le nombre qui classe en premier ; les colonnes partent du moins utile au plus utile quand la place
   manque (requête de conteneur cclb). */
function ccClCols(){
  var C=ccClGl()?[['v','Alpha'],['niv','Niveau'],['nPay','Payouts'],['cv','Challenges'],['sv','Séances vérifiées']]
    :ccClBrd()==='chal'
    ?[['v','Challenges'],['taux','Réussite','Ses challenges validés sur ses challenges terminés, depuis le début'],['nPay','Payouts'],['sv','Séances vérifiées'],['der','Dernier validé']]
    :[['v','Payouts'],['payJ','Jours de payout'],['cv','Challenges'],['sv','Séances vérifiées'],['der','Dernier payout']];
  return ccVerif()?C:C.filter(function(c){return c[0]!=='sv'});
}
function ccClCell(x,k){
  if(k==='v')return '<b>'+ccClNb(x.val)+'</b>';
  if(k==='niv')return x.n&&typeof psSceauHTML==='function'?psSceauHTML(x.n):'<b class="z">—</b>';
  if(k==='taux')return x.taux!=null?'<b>'+x.taux+' %</b>':'<b class="z">—</b>';
  if(k==='der'){var d=ccClDer(x);return d?'<b class="d">'+esc(ccClQuandC(d))+'</b>':'<b class="z">—</b>'}
  var n=Number(x[k])||0;return '<b'+(n?'':' class="z"')+'>'+n+'</b>';
}
function ccClLigneHTML(x,i){
  var C=ccClCols();
  return '<li style="--i:'+Math.min(i||0,12)+'"><button type="button" class="cc-cl-l'+(x.moi?' moi':'')+'" data-uid="'+esc(x.uid)+'" onclick="sfProfil(\''+esc(x.uid)+'\')" aria-label="'+esc(ccClLib(x))+'">'
    +'<span class="cc-cl-rg">'+(x.rang<=3?ccMedHTML(x.rang,'mini'):x.rang)+'</span>'
    +sfAvatar(x.uid,x.pseudo,'cc-av',false)
    +'<span class="cc-cl-who"><span class="cc-cl-nom"><b>'+esc(x.pseudo)+'</b>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+(x.n&&!ccClGl()&&typeof psSceauHTML==='function'?psSceauHTML(x.n,'mini'):'')+ccClInsHTML(x)
      +(x.sv?'<span class="cc-cl-se" data-tip="'+esc(ccClSvTxt(x)+' : leurs trades viennent de Tradovate, par la synchro de Minotor')+'">'+ccClSvHTML(x)+'</span>':'')+'</span>'
      +'<span class="cc-cl-j"><span class="l">'+esc(ccClSous(x))+'</span><span class="c">'+esc(ccClSousC(x))+'</span>'+ccTitreHTML(x)+'</span></span>'
    +C.map(function(c,k){return '<span class="cc-cl-c k'+k+' c-'+c[0]+'">'+ccClCell(x,c[0])+(k===0?'<em>'+esc(ccClUnite(x))+'</em>':'')+'</span>'}).join('')
    +'<span class="cc-cl-ch" aria-hidden="true">'+CC_IC.droite+'</span>'
  +'</button></li>';
}
function ccClTableHTML(L){
  var lim=CC.clTout?1e9:20, moiI=L.findIndex(function(x){return x.moi}), vus=L.slice(0,lim), C=ccClCols();
  return '<section class="cc-cl-b cc-cl-tab'+(C.length===4?' c4':'')+'" aria-label="Le classement complet">'
    +'<h3>Le classement complet<span>'+ccS(L.length,'trader')+'</span></h3>'
    +'<div class="cc-cl-t">'
      +'<div class="cc-cl-th" aria-hidden="true"><span class="cc-cl-rg">#</span><span class="th-av"></span><span class="cc-cl-who">Trader</span>'
        +C.map(function(c,k){return '<span class="cc-cl-c k'+k+'"'+(c[2]?' data-tip="'+esc(c[2])+'"':'')+'>'+esc(c[1])+'</span>'}).join('')+'<span class="cc-cl-ch"></span></div>'
      +'<ol class="cc-cl-ol">'+vus.map(ccClLigneHTML).join('')
        +(moiI>=lim?'<li class="cc-cl-sep" aria-hidden="true">…</li>'+ccClLigneHTML(L[moiI],lim):'')+'</ol>'
    +'</div>'
    +(L.length>lim?'<button type="button" class="cc-btn cc-cl-plus" onclick="CC.clTout=true;renderCommu()">Afficher les '+(L.length-lim)+' suivants</button>':'')
  +'</section>';
}
/* Sans payout (ou sans challenge validé) sur la période : à part, en pastilles (l'avatar et le pseudo). */
function ccClSansHTML(autres){
  var brd=ccClBrd();
  return '<section class="cc-cl-b nc" aria-label="Pas encore classés"><h3>'+esc((brd==='gloire'?'Sans alpha ':brd==='chal'?'Sans challenge validé ':'Sans payout certifié ')+ccClPerLib())+'<span>'+autres.length+'</span></h3><ol class="cc-cl-ol">'
    +autres.map(function(x){return '<li><button type="button" class="cc-cl-p'+(x.moi?' moi':'')+'" data-uid="'+esc(x.uid)+'" onclick="sfProfil(\''+esc(x.uid)+'\')" aria-label="'
      +esc(x.pseudo+' : '+(brd==='gloire'?'pas d’alpha ':brd==='chal'?'aucun challenge validé ':'aucun payout certifié ')+ccClPerLib())+'">'+sfAvatar(x.uid,x.pseudo,'cc-av',false)
      +'<span class="cc-cl-nom"><b>'+esc(x.pseudo)+'</b>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+'</span></button></li>'}).join('')+'</ol></section>';
}
/* Les records de la Communauté, depuis le début (ou chez tes abonnements) : six catégories, chacune son détenteur. */
var CC_REC=[
  {k:'nPay',ic:'payout',t:'Le plus de payouts certifiés',u:['payout certifié','payouts certifiés']},
  {k:'pj',ic:'eclair',t:'Le plus de payouts en un jour',u:['payout','payouts'],date:'pjIso'},
  {k:'cv',ic:'check',t:'Le plus de challenges validés',u:['challenge validé','challenges validés']},
  {k:'cvSe',ic:'chrono',t:'Le challenge validé le plus vite',u:['séance','séances'],min:true,tip:'Le moins de séances tradées pour valider un challenge'},
  {k:'mois',ic:'calendrier',t:'Le plus de mois avec un payout',u:['mois avec un payout certifié','mois avec un payout certifié'],tip:'Les mois où il a encaissé au moins un payout certifié'},
  {k:'sv',ic:'verifie',t:'Le plus de séances vérifiées',u:['séance vérifiée','séances vérifiées'],tip:'Leurs trades viennent de Tradovate, par la synchro de Minotor'}
];
function ccClRecords(){
  var moi=currentUser&&currentUser.uid, vf=ccVerif();
  var P=ccClProfils().map(function(u){
    var J=u.stats.jours||{}, x={uid:u.uid,pseudo:u.pseudo||'Trader',moi:u.uid===moi,nPay:0,pj:0,pjIso:'',cv:0,sv:0,cvSe:null,mois:0}, M={};
    Object.keys(J).forEach(function(i){var j=J[i]||{}, n=Number(j.pay)>0?(Number(j.pn)||1):0;
      x.nPay+=n;if(n){M[i.slice(0,7)]=1}if(n>x.pj||(n&&n===x.pj&&i>x.pjIso)){x.pj=n;x.pjIso=i}
      x.cv+=Number(j.cv)||0;if(vf&&Number(j.sv)>0)x.sv++});
    if(u.stats.nPay!=null&&isFinite(Number(u.stats.nPay)))x.nPay=Math.max(x.nPay,Number(u.stats.nPay));
    if(u.stats.val!=null&&isFinite(Number(u.stats.val)))x.cv=Math.max(x.cv,Number(u.stats.val));
    var se=Number(u.stats.cvSe);if(isFinite(se)&&se>0)x.cvSe=se;
    x.mois=Object.keys(M).length;
    return x;
  });
  return CC_REC.filter(function(r){return vf||r.k!=='sv'}).map(function(r){
    var c=P.filter(function(x){return r.min?x[r.k]!=null:x[r.k]>0});
    c.sort(function(a,b){return (r.min?a[r.k]-b[r.k]:b[r.k]-a[r.k])||a.pseudo.localeCompare(b.pseudo,'fr',{sensitivity:'base'})});
    var h=c[0]||null, eg=h?c.filter(function(x){return x[r.k]===h[r.k]}).length-1:0;
    return Object.assign({},r,{h:h,v:h?h[r.k]:0,eg:eg,d:h&&r.date?h[r.date]:''});
  });
}
function ccRecordsHTML(){
  var R=ccClRecords(), qui=ccClQui();
  return '<section class="cc-rec" aria-label="Les records">'
    +'<h3>Les records<span>'+(qui==='abos'?'de tes abonnements':'de la Communauté')+' · depuis le début</span></h3>'
    +'<div class="cc-rec-g'+(R.length===5?' n5':'')+'">'+R.map(function(r,i){
      var ic='<span class="cc-rec-i">'+(CC_IC[r.ic]||CC_IC.trophee)+'</span>', tip=r.tip?' data-tip="'+esc(r.tip)+'"':'';
      if(!r.h)return '<div class="cc-rec-c vide" style="--i:'+i+'">'+ic+'<span class="cc-rec-t"'+tip+'>'+esc(r.t)+'</span><b class="cc-rec-v">—</b><em class="cc-rec-q">À prendre : personne encore</em></div>';
      var u=r.v>1?r.u[1]:r.u[0];
      return '<button type="button" class="cc-rec-c'+(r.h.moi?' moi':'')+'" style="--i:'+i+'" onclick="sfProfil(\''+esc(r.h.uid)+'\')" aria-label="'
          +esc(r.t+' : '+r.v+' '+u+(r.d?', le '+ccClQuandC(r.d):'')+', '+r.h.pseudo+(r.eg?' et '+r.eg+' autre'+(r.eg>1?'s':''):'')+'. Voir le profil')+'">'
        +ic+'<span class="cc-rec-t"'+tip+'>'+esc(r.t)+'</span>'
        +'<span class="cc-rec-v"><b>'+r.v+'</b><em>'+esc(u)+(r.d?' · '+esc(ccClQuandC(r.d)):'')+'</em></span>'
        +'<span class="cc-rec-q">'+sfAvatar(r.h.uid,r.h.pseudo,'cc-av',false)+'<b>'+esc(r.h.pseudo)+'</b>'+(r.h.moi?'<em class="cc-toi">Toi</em>':'')
          +(r.eg?'<em class="cc-rec-eg">+'+r.eg+'</em>':'')+'</span>'
      +'</button>';
    }).join('')+'</div></section>';
}
/* La médaille du classement : frappée d'or, d'argent ou de bronze (l'un des rares ors permis), sans lueur. */
// (med1, med2, med3 : la classe globale « .m3 » est prise par le monde 3D — fixe, invisible — et cachait la médaille de bronze)
function ccMedHTML(r,cls){return '<span class="cc-med med'+r+(cls?' '+cls:'')+'" aria-hidden="true"><b>'+r+'</b></span>'}

/* ═══ LE CLASSEMENT DE LA GLOIRE, LE PODIUM, LES LIGUES (23 octobre 2026) ═══
   Demande de l'utilisateur : « pour la partie classement, tu peux faire beaucoup mieux que ça, calque-toi sur Lucid en
   gardant notre design ». Le podium : les trois premiers en cartes de trader — la bannière qu'ils portent (le Pass), la
   photo dans son cadre et la médaille, le pseudo, le titre, la ligue et le niveau, le nombre qui les classe en grand et
   leurs chiffres ; le champion au milieu, plus haut, avec ses barres et ses prop firms. Sur l'alpha : les ligues de la
   saison (combien de traders dans chacune, la tienne, ce qui te manque pour la suivante) et les records de la saison. */
function ccSaisonTxt(){if(typeof psSaison!=='function')return '';var S=psSaison(),n=psJoursRestants(S);return 'Saison '+S.n+' · '+S.nom+(n>0?' · encore '+n+' j':'')}
function ccTitreHTML(x){
  var t=x&&x.eq&&x.eq.t, o=t&&typeof PS_OBJ!=='undefined'&&PS_OBJ[t];if(!o||o.t!=='titre')return '';
  return '<span class="ps-titre" data-r="'+o.r+'"><i style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true"></i>'+esc(o.nom)+'</span>';
}
function ccPodiumHTML(classes){
  var L=classes.slice(0,3);if(!L.length)return '';
  var brd=ccClBrd();
  var carte=function(x,r){
    if(!x)return '<div class="cc-pod-c r'+r+' vide"><span class="cc-pod-av">'+ccMedHTML(r)+'</span><b class="cc-pod-ps">La '+ccOrd(r)+' place est libre</b><em class="cc-pod-l">'
      +esc(brd==='gloire'?'Un peu d’alpha suffit pour y monter.':brd==='chal'?'Un challenge validé suffit pour y monter.':'Un payout certifié suffit pour y monter.')+'</em></div>';
    var ban=x.eq&&x.eq.b&&typeof PS_OBJ!=='undefined'&&PS_OBJ[x.eq.b]?x.eq.b:'b-nuit', top=r===1, L0=x.n&&typeof psLigue==='function'?psLigue(x.n):null;
    return '<button type="button" class="cc-pod-c r'+r+' ps-ban ps-'+ban+(x.moi?' moi':'')+'" data-uid="'+esc(x.uid)+'" onclick="sfProfil(\''+esc(x.uid)+'\')" aria-label="'+esc((top?'Champion '+ccClPerDe()+', ':'')+ccClLib(x))+'">'
      +(typeof psBanX==='function'?psBanX(ban):'')
      +'<span class="cc-pod-k">'+(top?CC_IC.trophee+'<span>Champion '+esc(ccClPerDe())+'</span>':'<span>'+ccOrd(r)+' place</span>')+'</span>'
      +'<span class="cc-pod-av">'+sfAvatar(x.uid,x.pseudo,'cc-av',false)+ccMedHTML(r)+'</span>'
      +'<span class="cc-pod-id"><b class="cc-pod-ps'+(typeof psPolCls==='function'?psPolCls(x.uid):'')+'">'+esc(x.pseudo)+'</b>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+'</span>'
      +ccTitreHTML(x)
      +(L0?'<span class="cc-pod-lg"><i style="--c:'+L0.c+'"></i>Ligue '+L0.nom+' · niveau '+x.n+'</span>':'')
      +'<span class="cc-pod-v"><b>'+ccClNb(x.val)+'</b><em>'+esc(ccClUniteL(x.val))+'</em></span>'
      +ccClStatsHTML(x,3)
      +(top&&(x.histo||[]).length>1?'<span class="cc-champ-j"><em>'+esc((brd==='chal'?'Ses challenges validés':'Ses payouts certifiés')+(soc.periode==='tout'?', mois par mois':', jour par jour'))+'</em>'+ccClHistoHTML(x)+'</span>':'')
      +(top?ccClFirmesHTML(x,5):'')
      +(x.sv?'<span class="cc-pod-sv">'+ccSceau()+esc(ccClSvTxt(x))+'</span>':'')
      +'<span class="cc-champ-go" aria-hidden="true">Voir le profil'+CC_IC.droite+'</span>'
    +'</button>';
  };
  return '<section class="cc-pod" aria-label="Le podium '+esc(ccClPerDe())+'">'+carte(L[0],1)+carte(L[1],2)+carte(L[2],3)+'</section>';
}
function ccLiguesHTML(L){
  if(typeof PS_LIGUES==='undefined')return '';
  var moi=L.find(function(x){return x.moi}), n={}, mien=moi&&moi.n?psLigue(moi.n):null, Ls=moi&&moi.n?psLigueSuiv(moi.n):null;
  L.forEach(function(x){if(x.n>0){var l=psLigue(x.n).id;n[l]=(n[l]||0)+1}});
  var sous=mien?(Ls?'Encore '+(Ls.de-moi.n)+' niveau'+(Ls.de-moi.n>1?'x':'')+' pour la ligue '+Ls.nom:'Tu es dans la plus haute ligue'):'Au niveau de la saison, pour tous';
  return '<section class="cc-lg" aria-label="Les ligues de la saison"><h3>Les ligues de la saison<span>'+esc(sous)+'</span></h3>'
    +'<ol class="cc-lg-l">'+PS_LIGUES.map(function(l,i){var on=mien&&mien.id===l.id, a=PS_LIGUES[i+1], k=n[l.id]||0;
      return '<li class="cc-lg-c'+(on?' moi':'')+(k?'':' z')+'"><span class="ps-em l-'+l.id+' t-s" aria-hidden="true"><b>'+l.de+'</b></span>'
        +'<span class="cc-lg-t"><b>'+l.nom+'</b><em>Niveau '+l.de+(a?' à '+(a.de-1):' et plus')+'</em></span>'
        +'<span class="cc-lg-n"><b>'+k+'</b> trader'+(k>1?'s':'')+'</span>'+(on?'<em class="cc-toi">Toi</em>':'')+'</li>'}).join('')+'</ol></section>';
}
function ccRecordsGloireHTML(){
  if(typeof psLirePublic!=='function')return '';
  var moi=currentUser&&currentUser.uid, qui=ccClQui();
  var P=ccClProfils().map(function(u){var p=u.uid===moi&&typeof psDe==='function'?psDe(moi):psLirePublic(u.pass);return p&&p.n?{uid:u.uid,pseudo:u.pseudo||'Trader',moi:u.uid===moi,n:p.n,w:p.w||0,f:p.f||0,g:p.g||0}:null}).filter(Boolean);
  var R=[{k:'n',ic:'trophee',t:'Le plus haut niveau',f:function(v){return 'Niveau '+v},u:''},
    {k:'g',ic:'etincelle',t:'Le plus grand alpha de la saison',f:function(v){return ccClNbG(v)},u:'alpha'},
    {k:'w',ic:'flamme',t:'La plus grosse semaine',f:function(v){return ccClNbG(v)},u:'alpha cette semaine'},
    {k:'f',ic:'check',t:'Le plus de fils d’Ariane',f:function(v){return String(v)},u:'bilans de Discipline',tip:'Les bilans de Discipline faits dans la saison'}];
  return '<section class="cc-rec" aria-label="Les records de la saison">'
    +'<h3>Les records de la saison<span>'+(qui==='abos'?'de tes abonnements':'de la Communauté')+' · '+esc(ccSaisonTxt())+'</span></h3>'
    +'<div class="cc-rec-g">'+R.map(function(r,i){
      var c=P.filter(function(x){return x[r.k]>0}).sort(function(a,b){return b[r.k]-a[r.k]||a.pseudo.localeCompare(b.pseudo,'fr',{sensitivity:'base'})});
      var h=c[0], ic='<span class="cc-rec-i">'+(CC_IC[r.ic]||CC_IC.trophee)+'</span>', tip=r.tip?' data-tip="'+esc(r.tip)+'"':'';
      if(!h)return '<div class="cc-rec-c vide" style="--i:'+i+'">'+ic+'<span class="cc-rec-t"'+tip+'>'+esc(r.t)+'</span><b class="cc-rec-v">—</b><em class="cc-rec-q">À prendre : personne encore</em></div>';
      var eg=c.filter(function(x){return x[r.k]===h[r.k]}).length-1;
      return '<button type="button" class="cc-rec-c'+(h.moi?' moi':'')+'" style="--i:'+i+'" onclick="sfProfil(\''+esc(h.uid)+'\')" aria-label="'+esc(r.t+' : '+r.f(h[r.k])+' '+r.u+', '+h.pseudo+(eg?' et '+eg+' autre'+(eg>1?'s':''):'')+'. Voir le profil')+'">'
        +ic+'<span class="cc-rec-t"'+tip+'>'+esc(r.t)+'</span><span class="cc-rec-v"><b>'+esc(r.f(h[r.k]))+'</b><em>'+esc(r.u)+'</em></span>'
        +'<span class="cc-rec-q">'+sfAvatar(h.uid,h.pseudo,'cc-av',false)+'<b>'+esc(h.pseudo)+'</b>'+(h.moi?'<em class="cc-toi">Toi</em>':'')+(eg?'<em class="cc-rec-eg">+'+eg+'</em>':'')+'</span></button>';
    }).join('')+'</div></section>';
}
function ccClNbG(n){return Math.round(n).toLocaleString('fr-FR')}
