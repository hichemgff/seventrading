/* ═══ MINOTOR — LE MARCHÉ, LU POUR TA STRATÉGIE (outils/stats/marche-strategie.js) ═══
   Demande de l'utilisateur (25 octobre 2026) : « adapter selon la stratégie qu'utilise l'user, qu'il aura au préalable rentrée
   dans l'équation du risque qu'on va renommer en « Ma stratégie » : adapter les statistiques de marché — même si on doit garder
   des statistiques généralistes bien sûr —, personnalisées selon la stratégie utilisée par l'user ».
   Dans Statistiques → Le marché, juste après le bilan, la partie « Pour ta stratégie » (#stm-strat) lit le marché avec ce que
   le trader a dit dans Ma stratégie (data.eqProfil : sa stratégie, son marché, son amplitude de base, ses heures, ses
   annonces ; la stratégie elle-même : EQ_STRATS ou les siennes, data.eqStrategies) :
   - ce que sa stratégie demande au marché (ses lectures notées et leur meilleure lecture) et combien de séances l'ont offert ;
   - sa fenêtre (ses heures, à Paris, jour par jour, les changements d'heure suivis) : l'amplitude qu'elle offre, sa base
     atteinte, la part de la journée qui s'y fait, le plus haut ou le plus bas du jour qui s'y forme, heure par heure, jour
     par jour ;
   - ce qui compte pour sa famille de stratégie : les retours d'un mouvement (contrarien, VWAP, range), la cassure d'un range
     (ORB, range asiatique), la tendance et ses replis (pullback), le balayage d'un plus haut ou d'un plus bas (Silver Bullet),
     le gap et son comblement heure par heure, le prix moyen de la séance, le range de la veille, la bougie de 8 h 30 (annonces) ;
     une stratégie à soi prend les familles que disent ses lectures (un retracement net pour elle : les retours ; aucun : la
     cassure ; une tendance : la tendance ; une news majeure : les annonces).
   Les stats générales du marché restent toutes. Les heures : les bougies d'une heure des deux dernières années, celles de
   l'indice (sa séance de Wall Street) quand ta fenêtre y tombe juste, sinon celles du future (NQ=F…, presque 24 h sur 24) ;
   les séances quotidiennes suivent la période choisie. Une lecture du passé, jamais une prévision ni un conseil d'achat ou de
   vente. Le marché de ta stratégie est celui que la page ouvre tant que le trader n'en a pas choisi un autre (STM.kc).
   La refonte des Statistiques (31 octobre 2026, §10.3 et §10.4 du cahier) : les mots de tout le monde — « tes heures » (plus
   « ta fenêtre »), « ton mouvement minimum » (plus « ta base »), « le prix revient d'au moins la moitié », « l'heure » (plus « la
   bougie d'une heure ») — et tes heures dites une seule fois : tes heures habituelles à Paris dans la pastille, et, les semaines
   où les changements d'heure de New York et de Paris se décalent, celles de cette semaine ; le pied redit les mêmes. */

// Les marchés de Ma stratégie dans « Le marché » : l'indice (ou le future lui-même) et son future, pour les heures de la nuit.
var STS_MK={NQ:{k:'nq',f:'NQ=F'},ES:{k:'es',f:'ES=F'},YM:{k:'ym',f:'YM=F'},RTY:{k:'rty',f:'RTY=F'},CL:{k:'cl',f:'CL=F'},GC:{k:'gc',f:'GC=F'}};
// Les familles de chaque stratégie de la bibliothèque (une stratégie à toi : d'après ses lectures, stsFamilles).
var STS_FAM={minotor:['retour'],orb:['cassure'],vwap:['moyenne','retour'],pullback:['tendance'],silver:['balayage'],asie:['nuit'],
  gap:['gap'],scalp:['heures'],range:['veille','retour'],annonces:['annonce']};
var STS_MIN=12; // le moins de jours lus pour dire un chiffre
// Le symbole de chaque famille de stratégie (EQ_ST_STYLES : un symbole, jamais une couleur).
var STS_STYLE_SF={contrarien:'arrow_2_circlepath',cassure:'arrow_up_right',tendance:'chart_bar',moyenne:'waveform',range:'arrow_up_arrow_down',liquidite:'scope',scalping:'bolt',annonces:'bell',perso:'square_pencil'};

/* ══════════ 1. Le moteur (rien de la page) ══════════ */
function stsMed(l){return typeof stmMed==='function'?stmMed(l):null}
// Les bougies d'une heure en objets : l'instant, la minute de Paris et de New York (absolues), le jour de Paris et de New York.
function stsBougies(HH){
  if(!HH||!HH.b||!HH.b.length)return null;
  var L=[];
  HH.b.forEach(function(x){
    var ms=x[0]*1000,o=x[1],h=x[2],l=x[3],c=x[4];
    if(!(o>0&&h>0&&l>0&&c>0)||h<l)return;
    var m=Math.floor(ms/60000),A=m+stmDec(ms,'Europe/Paris'),N=m+stmDec(ms,'America/New_York');
    L.push({ms:ms,o:o,h:h,l:l,c:c,A:A,pj:Math.floor(A/1440),pm:((A%1440)+1440)%1440,nj:Math.floor(N/1440),nm:((N%1440)+1440)%1440});
  });
  L.sort(function(a,b){return a.ms-b.ms});
  return L.length?L:null;
}
// Les bougies de chaque jour de Paris.
function stsParJour(B){var J={};B.forEach(function(x){(J[x.pj]||(J[x.pj]=[])).push(x)});return J}
/* Les fenêtres du trader, jour par jour : fen(pj) rend ses tranches en minutes de Paris ({de, a}, a au-delà de 1440 pour une
   tranche qui passe minuit). Une bougie compte quand au moins la moitié de son heure tombe dans la tranche ; un jour de semaine
   sans les trois quarts de ses bougies (un jour férié, une demi-séance) n'est pas lu. */
function stsFenetres(B,fen){
  var out=[];if(!B||!B.length)return out;
  var J0=B[0].pj,J1=B[B.length-1].pj,i0=0;
  for(var j=J0;j<=J1;j++){
    var w=((j+4)%7+7)%7;if(w===0||w===6)continue;
    var S=fen(j)||[];
    for(var si=0;si<S.length;si++){
      var s=S[si],A0=j*1440+s.de,A1=j*1440+s.a,b=[];
      while(i0<B.length&&B[i0].A+60<=A0-1440)i0++;
      for(var i=i0;i<B.length&&B[i].A<A1;i++){var x=B[i],ov=Math.min(A1,x.A+60)-Math.max(A0,x.A);if(ov>=30)b.push(x)}
      var att=Math.max(1,Math.round((A1-A0)/60));
      if(b.length>=Math.max(1,Math.ceil(att*.75)))out.push({j:j,w:w,si:si,A0:A0,A1:A1,b:b});
    }
  }
  return out;
}
// Le chemin d'une suite de bougies : ouverture, puis le plus bas et le plus haut dans l'ordre le plus probable, puis la clôture.
function stsChemin(b){var p=[];b.forEach(function(x){p.push(x.o);if(x.c>=x.o)p.push(x.l,x.h);else p.push(x.h,x.l);p.push(x.c)});return p}
function stsHL(b){var h=-Infinity,l=Infinity;b.forEach(function(x){if(x.h>h)h=x.h;if(x.l<l)l=x.l});return {h:h,l:l}}

/* Ta fenêtre : par jour, l'amplitude de ta fenêtre (la plus grande de ses tranches), ta base atteinte ou non, la part de
   l'amplitude du jour (toutes les bougies du jour de Paris : la séance de l'indice, ou la journée du future) qui s'y fait, le
   plus haut ou le plus bas du jour qui s'y forme ; heure par heure (l'amplitude d'une bougie) ; jour par jour de la semaine. */
function stsFenetre(F,J,amp){
  var parJ={};F.forEach(function(f){(parJ[f.j]||(parJ[f.j]=[])).push(f)});
  var jours=[],parW={},parH={};
  Object.keys(parJ).forEach(function(k){
    var L=parJ[k],j=+k,D=J[j];if(!D)return;
    var rg=0,pc=null,bars=[];L.forEach(function(f){var x=stsHL(f.b);if(x.h-x.l>rg){rg=x.h-x.l;pc=(x.h-x.l)/f.b[0].o}f.b.forEach(function(b){bars.push(b)})});
    var d=stsHL(D),dr=d.h-d.l,ext=bars.some(function(b){return b.h>=d.h})||bars.some(function(b){return b.l<=d.l});
    var o={j:j,w:L[0].w,rg:rg,pc:pc,base:rg>=amp,part:dr>0?Math.min(1,rg/dr):null,ext:ext};
    jours.push(o);
    var W=parW[o.w]||(parW[o.w]={w:o.w,rg:[],base:0,n:0});W.rg.push(rg);W.n++;if(o.base)W.base++;
    // Heure par heure : la place de la bougie dans sa tranche (les jours d'un autre écart d'heure entre Paris et New York
    // tombent avec les autres) ; l'heure de Paris d'aujourd'hui la nomme (stsHeureLib).
    L.forEach(function(f){f.b.forEach(function(b){var k=f.si+'|'+(b.A-f.A0),H=parH[k]||(parH[k]={si:f.si,off:b.A-f.A0,rg:[],up:0,n:0});H.rg.push(b.h-b.l);H.n++;if(b.c>b.o)H.up++})});
  });
  jours.sort(function(a,b){return a.j-b.j});
  var R=jours.map(function(o){return o.rg}),P=jours.map(function(o){return o.part}).filter(function(v){return v!=null});
  var n=jours.length;
  return {n:n,rgMoy:stmMoy(R),rgMed:stsMed(R),pcMoy:stmMoy(jours.map(function(o){return o.pc}).filter(function(v){return v!=null})),
    base:stmPart(jours.filter(function(o){return o.base}).length,n),part:stmMoy(P),ext:stmPart(jours.filter(function(o){return o.ext}).length,n),
    der20:n>=40?stmPart(jours.slice(-20).filter(function(o){return o.base}).length,20):null,
    parW:[1,2,3,4,5].filter(function(w){return parW[w]}).map(function(w){var x=parW[w];return {w:w,n:x.n,rg:stmMoy(x.rg),base:stmPart(x.base,x.n)}}),
    parH:Object.keys(parH).map(function(k){var x=parH[k];return {si:x.si,off:x.off,n:x.n,rg:stmMoy(x.rg),up:stmPart(x.up,x.n)}}).filter(function(x){return x.n>=STS_MIN}).sort(function(a,b){return a.si-b.si||a.off-b.off}),
    deb:jours.length?jours[0].j:null,fin:jours.length?jours[n-1].j:null};
}
/* Les retours (contrarien, VWAP, range) : dans chaque fenêtre qui fait au moins ta base, le mouvement va de son premier extrême
   au second ; ce que le prix en reprend ensuite, avant la fin de ta fenêtre et avant la fin de la journée, en part du
   mouvement. */
function stsRetour(F,J,amp){
  var n=0,nm=0,R=[],RF=[],bins=[0,0,0,0];
  F.forEach(function(f){
    n++;var p=stsChemin(f.b),iH=0,iL=0;
    for(var i=1;i<p.length;i++){if(p[i]>p[iH])iH=i;if(p[i]<p[iL])iL=i}
    var rg=p[iH]-p[iL];if(!(rg>=amp)||rg<=0)return;nm++;
    var up=iL<iH,k=Math.max(iH,iL),ext=p[k];
    var apres=p.slice(k+1),r=0;apres.forEach(function(v){var d=up?ext-v:v-ext;if(d>r)r=d});
    var ret=Math.min(1,r/rg);R.push(ret);bins[Math.min(3,Math.floor(ret*4))]++;
    // Jusqu'à la fin de la journée : les bougies du jour d'après ta fenêtre.
    var suite=(J[f.j]||[]).filter(function(b){return b.A>=f.A1}),rf=r;
    stsChemin(suite).forEach(function(v){var d=up?ext-v:v-ext;if(d>rf)rf=d});
    RF.push(Math.min(1,rf/rg));
  });
  return {n:n,nm:nm,part:stmPart(nm,n),med:stsMed(R),ret50:stmPart(R.filter(function(v){return v>=.5}).length,R.length),
    ret50Fin:stmPart(RF.filter(function(v){return v>=.5}).length,RF.length),bins:bins.map(function(v){return stmPart(v,R.length)})};
}
/* La cassure d'un range (ORB, range asiatique) : paires {R (les bougies du range), A (celles d'après)}. La première sortie du
   range, son sens ; ce que fait la fin de la séance : la sortie tient (clôture du côté de la cassure), le prix revient dans le
   range, ou il sort de l'autre côté ; l'extension au-delà, en tailles du range ; les ranges étroits face aux larges. */
function stsCassure(paires){
  var L=[];
  paires.forEach(function(q){
    if(!q.R.length||!q.A.length)return;
    var r=stsHL(q.R),sz=r.h-r.l;if(!(sz>0))return;
    var dir=0,ext=0,autre=false,dbl=false;
    for(var i=0;i<q.A.length;i++){var x=q.A[i];
      if(!dir){if(x.h>r.h&&x.l<r.l){dbl=true;dir=x.c>=x.o?1:-1}else if(x.h>r.h)dir=1;else if(x.l<r.l)dir=-1}
      if(dir){var e=dir>0?x.h-r.h:r.l-x.l;if(e>ext)ext=e;if(dir>0&&x.l<r.l)autre=true;if(dir<0&&x.h>r.h)autre=true}
    }
    var c=q.A[q.A.length-1].c,fin=!dir?'aucune':(dir>0?(c>r.h?'suite':c<r.l?'inverse':'retour'):(c<r.l?'suite':c>r.h?'inverse':'retour'));
    L.push({sz:sz,pc:sz/q.R[0].o,dir:dir,fin:fin,ext:dir?ext/sz:null,autre:autre,dbl:dbl});
  });
  var C=L.filter(function(x){return x.dir}),n=L.length,medSz=stsMed(L.map(function(x){return x.pc}));
  var taux=function(l,k){var c=l.filter(function(x){return x.dir});return stmPart(c.filter(function(x){return x.fin===k}).length,c.length)};
  var et=L.filter(function(x){return x.pc<=medSz}),la=L.filter(function(x){return x.pc>medSz});
  return {n:n,casse:stmPart(C.length,n),haut:stmPart(C.filter(function(x){return x.dir>0}).length,C.length),
    suite:taux(L,'suite'),retour:taux(L,'retour'),inverse:taux(L,'inverse'),deux:stmPart(C.filter(function(x){return x.autre}).length,C.length),
    ext:stsMed(C.map(function(x){return x.ext})),szMed:stsMed(L.map(function(x){return x.sz})),
    etroit:{n:et.length,suite:taux(et,'suite'),casse:stmPart(et.filter(function(x){return x.dir}).length,et.length)},
    large:{n:la.length,suite:taux(la,'suite'),casse:stmPart(la.filter(function(x){return x.dir}).length,la.length)}};
}
/* La tendance et ses replis (pullback) : une fenêtre en tendance (de son ouverture à sa clôture, au moins 60 % de son
   amplitude, comme une séance directionnelle) ; le plus profond repli pendant qu'elle avance, en part de son amplitude. */
function stsTendance(F){
  var n=0,T=[],rep=[];
  F.forEach(function(f){
    var p=stsChemin(f.b),h=Math.max.apply(null,p),l=Math.min.apply(null,p),rg=h-l;if(!(rg>0))return;n++;
    var mv=p[p.length-1]-p[0];if(Math.abs(mv)<.6*rg)return;
    T.push(f);var up=mv>0,ex=p[0],r=0;
    p.forEach(function(v){if(up){if(v>ex)ex=v;else if(ex-v>r)r=ex-v}else{if(v<ex)ex=v;else if(v-ex>r)r=v-ex}});
    rep.push(r/rg);
  });
  return {n:n,nT:T.length,part:stmPart(T.length,n),rep:stsMed(rep),rep33:stmPart(rep.filter(function(v){return v<=1/3}).length,rep.length)};
}
/* Le balayage (Silver Bullet) : avant ta fenêtre, le plus haut et le plus bas de la journée (depuis minuit à Paris, l'ouverture
   de la journée du future) ; ta fenêtre les dépasse-t-elle, et le prix y revient-il à la clôture de ta fenêtre (le balayage
   est rejeté), puis à la fin de la séance ? */
function stsBalayage(F,J,cloNy){
  var n=0,bal=0,bH=0,bL=0,rej=0,rejFin=0,nb=0;
  F.forEach(function(f){
    var av=(J[f.j]||[]).filter(function(b){return b.A<f.A0});if(av.length<4)return;n++;
    var p=stsHL(av),w=stsHL(f.b),wc=f.b[f.b.length-1].c,sH=w.h>p.h,sL=w.l<p.l;
    if(!sH&&!sL)return;bal++;if(sH)bH++;if(sL)bL++;
    if(sH&&sL)return;nb++;
    var dedans=sH?wc<p.h:wc>p.l;if(dedans)rej++;
    var ap=(J[f.j]||[]).filter(function(b){return b.A>=f.A1&&b.nm<cloNy}),cf=ap.length?ap[ap.length-1].c:wc;
    if(sH?cf<p.h:cf>p.l)rejFin++;
  });
  return {n:n,bal:stmPart(bal,n),bH:stmPart(bH,n),bL:stmPart(bL,n),rej:stmPart(rej,nb),rejFin:stmPart(rejFin,nb),nb:nb};
}
/* Le gap d'ouverture de l'indice (comblement du gap), sur les bougies de la séance : l'ouverture face à la clôture de la
   séance d'avant ; la bougie où le prix y revient (la première heure, la deuxième, avant la clôture), par taille. */
var STS_GAPS=[[.001,.003,'0,1 à 0,3 %'],[.003,.006,'0,3 à 0,6 %'],[.006,Infinity,'Plus de 0,6 %']];
function stsGap(B){
  var J=stsParJour(B),ks=Object.keys(J).map(Number).sort(function(a,b){return a-b}),L=[];
  for(var i=1;i<ks.length;i++){
    var av=J[ks[i-1]],d=J[ks[i]];if(av.length<5||d.length<5)continue;
    var pc=av[av.length-1].c,o=d[0].o,g=o/pc-1;if(Math.abs(g)<.001)continue;
    var k=-1;for(var t=0;t<d.length;t++){if(g>0?d[t].l<=pc:d[t].h>=pc){k=t;break}}
    L.push({g:g,k:k,pts:Math.abs(o-pc)});
  }
  var f=function(l){return {n:l.length,h1:stmPart(l.filter(function(x){return x.k===0}).length,l.length),h2:stmPart(l.filter(function(x){return x.k>=0&&x.k<=1}).length,l.length),
    jour:stmPart(l.filter(function(x){return x.k>=0}).length,l.length)}};
  var o=f(L);o.pts=stsMed(L.map(function(x){return x.pts}));o.par=STS_GAPS.map(function(t){var l=L.filter(function(x){var a=Math.abs(x.g);return a>=t[0]&&a<t[1]});var r=f(l);r.lib=t[2];return r});
  return o;
}
/* Le prix moyen de la séance (retour à la VWAP) : faute de volumes, la moyenne des prix typiques des bougies depuis
   l'ouverture ; les séances où le prix y revient au moins une fois après la première heure (des séances qui tournent),
   et celles qui finissent près de lui. */
function stsMoyenne(B){
  var J=stsParJour(B),n=0,rot=0,pres=0,nX=[];
  Object.keys(J).forEach(function(k){
    var d=J[k];if(d.length<5)return;n++;
    var s=0,cnt=0,m=null,x=0,hl=stsHL(d);
    d.forEach(function(b,i){if(i>=1&&m!=null&&b.l<=m&&b.h>=m)x++;s+=(b.h+b.l+b.c)/3;cnt++;m=s/cnt});
    if(x)rot++;nX.push(x);
    if(hl.h>hl.l&&Math.abs(d[d.length-1].c-m)<=.25*(hl.h-hl.l))pres++;
  });
  return {n:n,rot:stmPart(rot,n),pres:stmPart(pres,n),x:stmMoy(nX)};
}
/* Le range de la veille (range) : les séances qui restent dans l'amplitude de la veille ; celles qui en dépassent le plus haut
   (ou le plus bas) puis y reviennent à la clôture — un faux départ — face à celles qui tiennent dehors. */
function stsVeille(D,P){
  var B=D.B,n=0,inc=0,bH=0,fH=0,bL=0,fL=0;
  for(var i=Math.max(1,P.i0);i<=P.i1;i++){
    var b=B[i],v=B[i-1];if(!b.ok||!v.ok)continue;n++;
    if(b.h<=v.h&&b.l>=v.l){inc++;continue}
    if(b.h>v.h){bH++;if(b.c<=v.h)fH++}
    if(b.l<v.l){bL++;if(b.c>=v.l)fL++}
  }
  return {n:n,inc:stmPart(inc,n),faux:stmPart(fH+fL,bH+bL),fauxH:stmPart(fH,bH),fauxL:stmPart(fL,bL),nB:bH+bL};
}
/* La bougie des chiffres (trading des annonces) : sur le future, la bougie de 8 h à New York (le chiffre de 8 h 30 tombe
   dedans) face aux autres heures de la matinée (7 h → 12 h) ; les matins où elle bouge au moins deux fois plus que d'habitude
   (les jours de gros chiffre), et ce que fait ensuite la séance : elle continue dans son sens jusqu'à la clôture, ou repasse
   de l'autre côté de son ouverture. */
function stsAnnonce(B,cloNy){
  var N={};B.forEach(function(b){(N[b.nj]||(N[b.nj]=[])).push(b)});
  var L=[];
  Object.keys(N).forEach(function(k){
    var d=N[k],w=((+k+4)%7+7)%7;if(w===0||w===6)return;
    var b8=d.filter(function(b){return b.nm>=480&&b.nm<540})[0];if(!b8)return;
    var au=d.filter(function(b){return b!==b8&&b.nm>=420&&b.nm<720}).map(function(b){return b.h-b.l});if(au.length<3)return;
    var fin=d.filter(function(b){return b.nm<cloNy&&b.nm>=540});if(!fin.length)return;
    L.push({rg:b8.h-b8.l,ref:stsMed(au),dir:b8.c>b8.o?1:b8.c<b8.o?-1:0,o:b8.o,c:b8.c,cf:fin[fin.length-1].c});
  });
  var med=stsMed(L.map(function(x){return x.rg})),G=L.filter(function(x){return med&&x.rg>=2*med&&x.dir});
  var suit=function(x){return x.dir>0?x.cf>x.c:x.cf<x.c},inv=function(x){return x.dir>0?x.cf<x.o:x.cf>x.o};
  return {n:L.length,ratio:stsMed(L.filter(function(x){return x.ref>0}).map(function(x){return x.rg/x.ref})),rgMed:med,
    gros:stmPart(G.length,L.length),nG:G.length,suite:stmPart(G.filter(suit).length,G.length),inverse:stmPart(G.filter(inv).length,G.length)};
}

/* ══════════ 2. Ta stratégie, vue de la page ══════════ */
// Ce que le trader a dit dans Ma stratégie (sa stratégie conseillée tant qu'il n'a rien réglé).
function stsCtx(){
  if(typeof eqProfilEff!=='function'||typeof eqStActive!=='function'||typeof eqMarche!=='function')return null;
  var d=(typeof getUserData==='function'&&getUserData())||{},P=eqProfilEff(d),st=eqStActive(d),M=eqMarche(P.marche),mk=STS_MK[M.id]||STS_MK.NQ;
  var h=typeof eqHeuresNet==='function'?eqHeuresNet(P.heures):{sessions:['ouverture'],perso:[]};
  var amp=+P.ampMin>0?+P.ampMin:M.amp;
  return {d:d,P:P,st:st,M:M,mk:mk,I:stmInstr(mk.k),defaut:typeof eqProfil==='function'?!eqProfil(d):true,h:h,amp:amp,ann:P.annonces||'reduis',
    sig:[st.id,M.id,amp,JSON.stringify(h),P.annonces||''].join('|')};
}
// Les familles : celles de la bibliothèque, sinon ce que disent les lectures d'une stratégie à toi (leur meilleure lecture).
function stsMeilleure(st,id){
  if(typeof eqStRole!=='function'||eqStRole(st,id)!=='note')return null;
  var o=typeof eqStOrd==='function'?eqStOrd(st,id):[0,1,2];return o[2];
}
function stsFamilles(st){
  if(STS_FAM[st.id])return STS_FAM[st.id].slice();
  var L=[],r=stsMeilleure(st,'retracement'),c=stsMeilleure(st,'carnet'),m=stsMeilleure(st,'macro');
  if(r===2)L.push('retour');else if(r===0)L.push('cassure');
  if(c===0||c===1)L.push('tendance');
  if(m===0)L.push('annonce');
  return L;
}
// Tes tranches de Paris un jour de Paris (pj) : celles de Ma stratégie (eqHeuresFen), les changements d'heure suivis.
function stsFen(cx){
  var memo={};
  return function(pj){
    var t=pj*864e5+432e5,k=stmDec(t,'America/New_York')-stmDec(t,'Europe/Paris');
    if(memo[k])return memo[k];
    var C=stmCivil(pj),iso=C.y+'-'+stmPad(C.m+1)+'-'+stmPad(C.d);
    var L=typeof eqHeuresFen==='function'?eqHeuresFen(cx.h,cx.M,iso).L:[{de:930,a:1050}];
    return memo[k]=L.map(function(w){return {de:w.de,a:w.a}});
  };
}
/* Les bougies qui lisent ta fenêtre : celles de l'indice (sa séance de Wall Street, une bougie toutes les heures depuis 9 h 30)
   quand ta fenêtre tombe dans sa séance et s'y cale au moins aussi bien ; sinon celles du future (sur l'heure, presque 24 h
   sur 24). L'écart : la distance des bords de tes tranches aux bords des bougies. */
function stsSourceFen(cx){
  var I=cx.I;if(I.sess!=='us')return 'idx';
  var L=stsFen(cx)(Math.floor(Date.now()/864e5));
  var o=typeof eqNyVersParis==='function'&&typeof eqAuj==='function'?eqNyVersParis(eqAuj(),570):930,c=o+390;
  var dans=L.every(function(w){return w.de>=o&&w.a<=c});if(!dans)return 'fut';
  var e=function(m,ph){var x=((m-ph)%60+60)%60;return Math.min(x,60-x)};
  var eI=0,eF=0;L.forEach(function(w){eI+=e(w.de,o%60)+e(w.a,o%60);eF+=e(w.de,0)+e(w.a,0)});
  return eI<=eF?'idx':'fut';
}
// Les séries d'heures dont ta stratégie a besoin : 'idx' (l'indice, STM.hh) et 'fut' (le future, STM.hf).
function stsBesoins(cx,fam){
  var b={};b[stsSourceFen(cx)]=1;
  fam.forEach(function(f){if(f==='balayage'||f==='annonce'||f==='nuit')b.fut=1;if(f==='gap'||f==='moyenne')b.idx=1});
  if(cx.I.sess!=='us'){if(b.fut){delete b.fut;b.idx=1}}
  return b;
}
function stsSym(cx,src){return src==='fut'&&cx.I.sess==='us'?cx.mk.f:cx.I.s}
function stsSrc(cx,src){
  if(src==='fut'&&cx.I.sess==='us'){var S=STM.hf&&STM.hf[cx.mk.f];return S}
  return STM.hh[cx.mk.k];
}
// Lire les heures qui manquent (le future d'un indice : /api/serie?s=NQ=F&hh=1).
function stsCharger(){
  var cx=stsCtx();if(!cx||cx.mk.k!==STM.k)return;
  var b=stsBesoins(cx,stsFamilles(cx.st));
  if(b.idx&&typeof stmChargerHH==='function')stmChargerHH(cx.mk.k);
  if(b.fut&&cx.I.sess==='us'){
    STM.hf=STM.hf||{};var sym=cx.mk.f,S=STM.hf[sym];
    if(S&&(S.HH||S.att||S.err))return;
    STM.hf[sym]={att:1};
    fetch('/api/serie?s='+encodeURIComponent(sym)+'&hh=1').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(HH){STM.hf[sym]={HH:HH}})
      .catch(function(e){STM.hf[sym]={err:String(e&&e.message||e)}}).then(function(){stsArrive()});
  }
}
function stsArrive(){
  if(STM.vue!=='marche')return;
  var el=document.getElementById('stm-strat');if(el&&typeof stmSectionMaj==='function')stmSectionMaj('strat');
}
// Les calculs des heures, gardés tant que ta stratégie et les séries ne changent pas.
function stsCalcHeures(cx,fam){
  STM.stc=STM.stc||{};
  var bes=stsBesoins(cx,fam),srcF=stsSourceFen(cx),S={idx:bes.idx?stsSrc(cx,'idx'):null,fut:bes.fut?stsSrc(cx,'fut'):null};
  var att=Object.keys(bes).some(function(k){var s=S[k];return !s||s.att||(!s.HH&&!s.err)});
  var err=Object.keys(bes).filter(function(k){var s=S[k];return s&&s.err});
  var cle=cx.sig+'|'+fam.join(',')+'|'+Object.keys(bes).map(function(k){var s=S[k];return k+(s&&s.HH?':ok':s&&s.err?':err':':att')}).join(',');
  if(STM.stc[cle])return STM.stc[cle];
  if(att&&!err.length)return {att:true};
  var Bi=S.idx&&S.idx.HH?stsBougies(S.idx.HH):null,Bf=S.fut&&S.fut.HH?stsBougies(S.fut.HH):null;
  var BF=srcF==='fut'?(Bf||Bi):(Bi||Bf),srcLu=BF===Bf&&Bf?'fut':'idx';
  var r={src:srcLu,err:err,fen:null};
  if(BF){
    var J=stsParJour(BF),F=stsFenetres(BF,stsFen(cx)),M=cx.M,clo=M.clo||960;
    r.F=F;r.fen=stsFenetre(F,J,cx.amp);
    r.lue=stsLue(F);
    if(fam.indexOf('retour')>=0)r.retour=stsRetour(F,J,cx.amp);
    if(fam.indexOf('tendance')>=0)r.tendance=stsTendance(F);
    if(fam.indexOf('cassure')>=0){
      var pq=[],vu={};
      F.forEach(function(f){if(vu[f.j])return;vu[f.j]=1;var R=[f.b[0]],A=(J[f.j]||[]).filter(function(b){return b.A>f.b[0].A&&b.nm<clo&&b.nj===f.b[0].nj});pq.push({R:R,A:A})});
      r.cassure=stsCassure(pq);r.orLib=srcLu==='idx'?'le range de ta première heure':'le range de ta première heure pleine';
    }
  }
  if(fam.indexOf('nuit')>=0){
    var BN=Bf||Bi;
    if(BN){
      var JN=stsParJour(BN),pqN=[],F2=r.F||[];
      Object.keys(JN).forEach(function(k){
        var d=JN[k],j=+k,w=((j+4)%7+7)%7;if(w===0||w===6)return;
        var R=d.filter(function(b){return b.pm<540});if(R.length<6)return;
        var fs=F2.filter(function(f){return f.j===j&&f.b[0].pm>=540}),A=fs.length?fs[0].b:d.filter(function(b){return b.pm>=540&&b.pm<930});
        pqN.push({R:R,A:A});
      });
      r.nuit=stsCassure(pqN);
    }
  }
  if(fam.indexOf('balayage')>=0&&(Bf||BF)){var BB=Bf||BF,JB=stsParJour(BB),FB=BB===BF?r.F:stsFenetres(BB,stsFen(cx));r.balayage=stsBalayage(FB,JB,cx.M.clo||960)}
  if(fam.indexOf('annonce')>=0&&(Bf||Bi)){r.annonce=stsAnnonce(Bf||Bi,cx.M.clo||960)}
  if(fam.indexOf('gap')>=0&&Bi&&cx.I.sess==='us')r.gap=stsGap(Bi);
  if(fam.indexOf('moyenne')>=0&&Bi&&cx.I.sess==='us')r.moyenne=stsMoyenne(Bi);
  return STM.stc[cle]=r;
}
// La fenêtre telle qu'elle a été lue : de la première à la dernière bougie de la dernière fenêtre lue.
function stsLue(F){
  if(!F||!F.length)return null;
  var z=F[F.length-1],j=z.j,L=F.filter(function(f){return f.j===j});
  return L.map(function(f){var a=f.b[0].pm,b=(f.b[f.b.length-1].pm+60)%1440;return stsHm(a)+' → '+stsHm(b)}).join(' · ');
}
/* Tes heures, dites une seule fois (§10.4) : tes heures habituelles à Paris — un jour où New York et Paris ont leur écart
   ordinaire (le 15 janvier : six heures) — et, les semaines où leurs changements d'heure se décalent, celles de cette semaine
   (sem, sinon null). La pastille et le pied les disent avec les mêmes mots. */
function stsJourHab(){var y=+String(typeof eqAuj==='function'?eqAuj():new Date().toISOString()).slice(0,4);return {iso:y+'-01-15',pj:Math.floor(Date.UTC(y,0,15)/864e5)}}
function stsHeuresDites(cx){
  if(typeof eqHeuresFen!=='function')return {hab:'',sem:null};
  var hab=eqHeuresFen(cx.h,cx.M,stsJourHab().iso).t,auj=eqHeuresFen(cx.h,cx.M,typeof eqAuj==='function'?eqAuj():undefined).t;
  return {hab:hab,sem:auj&&auj!==hab?auj:null};
}
// L'heure de Paris d'une heure de tes heures, à l'heure habituelle : le début de sa tranche, plus sa place dans la tranche.
function stsHeureLib(cx,x){var L=stsFen(cx)(stsJourHab().pj),w=L[x.si]||L[0]||{de:0};return w.de+x.off}
function stsHm(m){m=((m%1440)+1440)%1440;return stmPad(Math.floor(m/60))+':'+stmPad(m%60)}
function stsPts(v,cx){if(v==null||!isFinite(v))return '—';return typeof eqPts==='function'?eqPts(v,cx.M):stmFr(v,1)+' pts'}
function stsJour(j){return STM_JOURS[((j+4)%7+7)%7]}

/* ══════════ 3. La partie « Pour ta stratégie » ══════════ */
function stsHTML(C){
  var cx=stsCtx();if(!cx)return '';
  STM.stSig=cx.sig;
  var st=cx.st,M=cx.M,I=C.I,mkI=cx.I;
  var nomH=typeof eqHeuresNom==='function'?eqHeuresNom(cx.h,M,typeof eqAuj==='function'?eqAuj():undefined):'Ouverture US';
  var HD=stsHeuresDites(cx),hab=HD.hab||nomH;
  var ann=typeof EQ_ANN!=='undefined'&&EQ_ANN[cx.ann]?EQ_ANN[cx.ann].court:'';
  var ico='<span class="sts-ic" aria-hidden="true">'+stmIco(STS_STYLE_SF[st.style]||'square_pencil')+'</span>';
  // Tes heures : les habituelles, et celles de cette semaine quand les changements d'heure se décalent (dites ici, une fois).
  var tete='<div class="sts-tete">'+ico+'<div class="sts-tete-t"><p class="sts-k">'+(cx.defaut?'Stratégie conseillée':'Ta stratégie')+(typeof eqStStyleNom==='function'?' · '+stmE(eqStStyleNom(st)):'')+'</p>'
    +'<h3 class="sts-n">'+stmE(st.nom)+'</h3>'
    +'<p class="sts-puces"><span class="sts-pu">'+stmIco('globe')+stmE(M.nom)+'</span><span class="sts-pu sts-pu-h"'+stmTip('<div class="a2-tt-h"><b>Tes heures</b></div><div>'+stmE(nomH)+' (Ma stratégie), à l’heure de Paris.</div>'
      +(HD.sem?'<em>Cette semaine, les changements d’heure de New York et de Paris se décalent : '+stmE(HD.sem)+'.</em>':''))+' tabindex="0">'+stmIco('clock')+'<span>'+stmE(hab)+'</span></span>'+(HD.sem?'<span class="sts-pu sts-pu-s">cette semaine : '+stmE(HD.sem)+'</span>':'')
    +'<span class="sts-pu"'+stmTip('<div class="a2-tt-h"><b>Ton mouvement minimum</b></div><div>Le mouvement que tu attends dans tes heures, réglé dans Ma stratégie.</div>')+' tabindex="0">'+stmIco('arrow_up_arrow_down')+'Mouvement minimum '+stmE(stsPts(cx.amp,cx))+'</span>'
    +(ann?'<span class="sts-pu">'+stmIco('bell')+'Annonces : '+stmE(ann)+'</span>':'')+'</p></div>'
    +'<button type="button" class="stm-btn sts-ouv" data-stm-act="strat">'+stmIco(cx.defaut?'slider_horizontal_3':'scope')+'<span>'+(cx.defaut?'Régler Ma stratégie':'Ouvrir Ma stratégie')+'</span></button></div>';
  // Un autre marché que celui de ta stratégie : la partie le dit et y mène.
  if(I.k!==mkI.k){
    STM.court.strat=stmE(st.court||st.nom)+' se lit sur '+stmE(mkI.court);
    return stmSecHTML('strat','Pour ta stratégie','scope','Le marché, lu pour ta stratégie',
      'Ta stratégie se trade sur <b>'+stmE(mkI.nom)+'</b> : ses chiffres se lisent sur lui.',
      '<div class="stm-bl">'+tete+'<div class="sts-autre"><p>Tu regardes '+stmE(stmLe(I))+'. '+stmE(st.court||st.nom)+' se trade sur '+stmE(stmLe(mkI))+' : ses heures, '
      +'ce qu’elle demande au marché et ce que le marché lui a offert se lisent sur lui.</p><button type="button" class="stm-btn" data-stm-k="'+mkI.k+'">'+stmIco('arrow_right')+'<span>Voir '+stmE(stmLe(mkI))+'</span></button></div></div>');
  }
  var fam=stsFamilles(st),H=stsCalcHeures(cx,fam),perl=stmPerLib(C.P,I);
  var dem=stsDemandeHTML(C,cx,H);
  var corps='<div class="stm-bl">'+tete+dem+'</div>';
  var rep;
  if(H.att){
    setTimeout(stsCharger,0);
    corps+='<div class="stm-bl stm-hh-att" aria-busy="true"><div class="stm-sq stm-sq-h"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="stm-vide-t">Lecture de tes heures sur les deux dernières années…</p></div>';
    rep='Tes heures se lisent sur les deux dernières années, heure par heure : un instant.';
    STM.court.strat='Lecture de tes heures';
  }else if(!H.fen||H.fen.n<STS_MIN){
    corps+='<div class="stm-bl"><p class="stm-vide-t">'+(H.err&&H.err.length?'Les heures '+stmE(stmDu(mkI))+' n’arrivent pas pour l’instant. <button type="button" class="stm-btn" data-stm-act="strat-hh">Réessayer</button>'
      :'Pas assez de séances dans tes heures sur les deux dernières années pour en dire quelque chose.')+'</p></div>';
    rep='Tes heures ne se lisent pas pour l’instant ; les chiffres du marché, eux, sont tous là.';
    STM.court.strat='Tes heures ne se lisent pas';
  }else{
    var Fe=H.fen;
    rep='Dans tes heures, '+stmE(stmLe(mkI))+' a fait au moins ton mouvement minimum ('+stmE(stsPts(cx.amp,cx))+') <b>'+stmPart0(Fe.base)+'</b> des jours'
      +stsRepFam(fam,H,cx)+'.';
    STM.court.strat='Ton minimum atteint '+stmPart0(Fe.base)+' des jours';
    corps+=stsFenHTML(Fe,H,cx);
    fam.forEach(function(f){corps+=stsFamHTML(f,H,C,cx)});
    corps+='<p class="stm-note">'+stmE('Les heures : celles '+(H.src==='fut'?'du future '+cx.mk.f.replace('=F',''):'de l’indice')+' sur les deux dernières années ('+stmPlur(Fe.n,'jour')+' lus) ; tes heures habituelles, '+hab+' à Paris'
      +(HD.sem?' (cette semaine : '+HD.sem+')':'')+'. Les séances : '+perl+'.')+'</p>';
  }
  return stmSecHTML('strat','Pour ta stratégie','scope','Le marché, lu pour ta stratégie',rep,corps);
}
// La réponse, complétée de ce qui compte le plus pour la famille de ta stratégie.
function stsRepFam(fam,H,cx){
  var f=fam[0];
  if(f==='retour'&&H.retour&&H.retour.nm>=STS_MIN)return ' ; après un tel mouvement, le prix est revenu d’au moins la moitié avant leur fin <b>'+stmPart0(H.retour.ret50)+'</b> du temps';
  if(f==='cassure'&&H.cassure&&H.cassure.n>=STS_MIN)return ' ; quand '+H.orLib+' est cassé, la sortie a tenu jusqu’à la clôture <b>'+stmPart0(H.cassure.suite)+'</b> du temps';
  if(f==='nuit'&&H.nuit&&H.nuit.n>=STS_MIN)return ' ; le range de la nuit a été cassé <b>'+stmPart0(H.nuit.casse)+'</b> des jours, la sortie a tenu <b>'+stmPart0(H.nuit.suite)+'</b> du temps';
  if(f==='tendance'&&H.tendance&&H.tendance.n>=STS_MIN)return ' ; tes heures ont été en tendance <b>'+stmPart0(H.tendance.part)+'</b> des jours';
  if(f==='balayage'&&H.balayage&&H.balayage.n>=STS_MIN)return ' ; elles ont balayé le plus haut ou le plus bas de la journée <b>'+stmPart0(H.balayage.bal)+'</b> des jours';
  if(f==='gap'&&H.gap&&H.gap.n>=STS_MIN)return ' ; un gap s’est refermé dans la première heure <b>'+stmPart0(H.gap.h1)+'</b> du temps';
  if(f==='moyenne'&&H.moyenne&&H.moyenne.n>=STS_MIN)return ' ; le prix est revenu à son prix moyen après la première heure <b>'+stmPart0(H.moyenne.rot)+'</b> des séances';
  if(f==='annonce'&&H.annonce&&H.annonce.n>=STS_MIN)return ' ; l’heure de 8 h (New York) bouge <b>'+stmFr(H.annonce.ratio,1)+' fois</b> plus que les autres heures du matin';
  return '';
}
/* Ce que ta stratégie demande au marché : ses lectures notées, leur meilleure lecture (son nom dans la bulle), et combien de
   séances (sur la période) ou de jours (sur deux ans) l'ont offerte. */
function stsDemandeHTML(C,cx,H){
  var st=cx.st,L=[],N=C.nature,dirC=N.trans&&N.trans.dir&&N.trans.dir.n?N.trans.dir.dir/N.trans.dir.n:null,perl=stmPerLib(C.P,C.I);
  var nom=function(id,i){return typeof EQ_ST_LECT!=='undefined'&&EQ_ST_LECT[id]?EQ_ST_LECT[id][i]:''};
  if(H&&H.fen&&H.fen.n>=STS_MIN)L.push({t:'Ton mouvement minimum, dans tes heures',v:H.fen.base,s:stmPlur(H.fen.n,'jour')+' sur deux ans'+(H.fen.der20!=null?' · 20 derniers : '+stmPart0(H.fen.der20):''),tip:'Ton mouvement minimum de '+stsPts(cx.amp,cx)+' (Ma stratégie) face au mouvement de tes heures, jour par jour.'});
  var r=stsMeilleure(st,'retracement');
  if(r===2)L.push({t:'Le prix revient d’au moins la moitié',v:H&&H.retour&&H.retour.nm>=STS_MIN?H.retour.ret50:N.part.ret,s:H&&H.retour&&H.retour.nm>=STS_MIN?'après un mouvement, dans tes heures':'séances de retracement · '+perl,tip:'Ta stratégie note le retracement : « '+nom('retracement',2)+' » est pour elle.'});
  else if(r===0)L.push({t:'Des mouvements qui ne reviennent pas',v:N.part.dir,s:'séances directionnelles · '+perl,tip:'Ta stratégie note le retracement : « '+nom('retracement',0)+' » est pour elle (un mouvement qui part et ne revient pas).'});
  else if(r===1)L.push({t:'Des retours partiels',v:N.part.mix,s:'séances mixtes · '+perl,tip:'Ta stratégie note le retracement : « '+nom('retracement',1)+' » est pour elle.'});
  var c=stsMeilleure(st,'carnet');
  if(c===2)L.push({t:'Un marché équilibré',v:N.part.mix!=null&&N.part.ret!=null?N.part.mix+N.part.ret:null,s:'séances sans direction franche · '+perl,tip:'Ta stratégie note la tendance au carnet : « Équilibré » est pour elle.'});
  else if(c===0||c===1)L.push({t:'Une tendance qui dure',v:dirC,s:'séances directionnelles suivies d’une autre · '+perl,tip:'Ta stratégie note la tendance au carnet : « '+nom('carnet',c)+' » est pour elle.'});
  var m=stsMeilleure(st,'macro');
  if(m===0&&H&&H.annonce&&H.annonce.n>=STS_MIN)L.push({t:'Des matins de gros chiffre',v:H.annonce.gros,s:'l’heure de 8 h au moins deux fois plus agitée · deux ans',tip:'Ta stratégie note le contexte macro : « News majeure » est pour elle.'});
  if(!L.length)return '';
  return '<div class="sts-dem"><h4 class="sts-dem-t">Ce que ta stratégie demande au marché</h4><ul>'+L.map(function(x){
    return '<li class="sts-dem-l" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+stmE(x.t)+'</b></div><div>'+stmE(x.tip)+'</div>')+'><span class="sts-dem-n">'+stmE(x.t)+'<em>'+stmE(x.s)+'</em></span>'
      +(typeof apProg==='function'?apProg(x.v||0,{t:'neu',cls:'stm-pg'}):'')+'<b>'+stmPart0(x.v)+'</b></li>';
  }).join('')+'</ul></div>';
}
// Tes heures : quatre chiffres, heure par heure, jour par jour (le titre ne redit pas les heures : la pastille les dit).
function stsFenHTML(Fe,H,cx){
  var k='<div class="stm-ks3">'
    +'<div class="stm-kc"><span class="stm-kc-t">Mouvement de tes heures</span><span class="stm-kc-v"><b>'+stmE(stsPts(Fe.rgMoy,cx))+'</b></span><span class="stm-kc-s">en moyenne · '+stmPc(Fe.pcMoy,2,false)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Part de la journée</span><span class="stm-kc-v"><b>'+stmPart0(Fe.part)+'</b></span><span class="stm-kc-s">du mouvement du jour s’y fait</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Plus haut ou plus bas du jour</span><span class="stm-kc-v"><b>'+stmPart0(Fe.ext)+'</b></span><span class="stm-kc-s">des jours, il s’y forme</span></div></div>';
  // Heure par heure : le mouvement d'une heure de tes heures.
  var mxH=Math.max.apply(null,Fe.parH.map(function(x){return x.rg||0}))||1,best=null;Fe.parH.forEach(function(x){if(!best||x.rg>best.rg)best=x});
  var hh=Fe.parH.length?'<div class="sts-hr" style="--n:'+Fe.parH.length+'">'+Fe.parH.map(function(x){
    return '<div class="sts-hc'+(x===best?' max':'')+'" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+stsHm(stsHeureLib(cx,x))+' → '+stsHm(stsHeureLib(cx,x)+60)+' à Paris</b></div><div>Mouvement moyen : '+stmE(stsPts(x.rg,cx))+'. En hausse '+stmPart0(x.up)+' du temps.</div><em>'+stmPlur(x.n,'heure')+' lue'+(x.n>1?'s':'')+'</em>')+'>'
      +'<span class="sts-hc-v">'+stmE(stsPts(x.rg,cx).replace(/\s?(pts?|ticks?)$/,''))+'</span><span class="sts-hc-b"><i style="--h:'+((x.rg||0)/mxH*100).toFixed(1)+'%"></i></span><span class="sts-hc-l">'+stsHm(stsHeureLib(cx,x))+'</span></div>';
  }).join('')+'</div>':'';
  // Jour par jour : ton mouvement minimum atteint.
  var jj=Fe.parW.length?'<div class="sts-jr" style="--n:'+Fe.parW.length+'">'+Fe.parW.map(function(x){
    return '<div class="sts-jc" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>Le '+STM_JOURS[x.w]+'</b></div><div>Ton minimum atteint '+stmPart0(x.base)+' du temps ; mouvement de tes heures : '+stmE(stsPts(x.rg,cx))+' en moyenne.</div><em>'+stmPlur(x.n,'jour')+'</em>')+'>'
      +'<span class="sts-jc-n">'+stmCap(STM_JOURS_C[x.w])+'</span>'+(typeof apProg==='function'?apProg(x.base||0,{t:'neu',cls:'stm-pg'}):'')+'<b>'+stmPart0(x.base)+'</b><span class="sts-jc-s">'+stmE(stsPts(x.rg,cx))+'</span></div>';
  }).join('')+'</div>':'';
  var bestJ=null,pireJ=null;Fe.parW.forEach(function(x){if(!bestJ||x.base>bestJ.base)bestJ=x;if(!pireJ||x.base<pireJ.base)pireJ=x});
  return '<div class="stm-bl" id="stm-b-fen"><div class="stm-bl-h"><h3>Tes heures</h3><p class="stm-lec">'
    +(best?'Ton heure la plus vive : <b>'+stsHm(stsHeureLib(cx,best))+'</b> ('+stmE(stsPts(best.rg,cx))+')':'')+(bestJ&&pireJ&&bestJ!==pireJ?' ; ton minimum tombe le plus souvent le <b>'+STM_JOURS[bestJ.w]+'</b> ('+stmPart0(bestJ.base)+'), le moins le <b>'+STM_JOURS[pireJ.w]+'</b> ('+stmPart0(pireJ.base)+')':'')+'.</p></div>'
    +k+(hh||jj?'<div class="sts-hj">'+(hh?'<div class="sts-hj-h"><h4 class="sts-st">Heure par heure</h4>'+hh+'</div>':'')+(jj?'<div class="sts-hj-j"><h4 class="sts-st">Ton minimum, jour par jour</h4>'+jj+'</div>':'')+'</div>':'')+'</div>';
}
// Un bloc par famille.
function stsBloc(id,titre,lec,ks,suite){
  return '<div class="stm-bl sts-fam" id="stm-b-'+id+'"><div class="stm-bl-h"><h3>'+titre+'</h3><p class="stm-lec">'+lec+'</p></div><div class="stm-ks'+(ks.length===4?'4':'3')+'">'
    +ks.map(function(x){return '<div class="stm-kc"'+(x.tip?stmTip('<div class="a2-tt-h"><b>'+stmE(x.t)+'</b></div><div>'+stmE(x.tip)+'</div>')+' tabindex="0"':'')+'><span class="stm-kc-t">'+stmE(x.t)+'</span><span class="stm-kc-v"><b>'+x.v+'</b></span><span class="stm-kc-s">'+stmE(x.s)+'</span></div>'}).join('')
    +'</div>'+(suite||'')+'</div>';
}
// Une barre de parts : des segments pleins (vert, gris, orange, rouge) et leur légende.
function stsParts(L){
  var tot=L.reduce(function(a,x){return a+(x.v||0)},0)||1;
  return '<div class="sts-pa" role="img" aria-label="'+stmE(L.map(function(x){return x.l+' '+stmPart0(x.v)}).join(', '))+'"><div class="sts-pa-b">'+L.map(function(x){return '<i class="'+x.c+'" style="flex-grow:'+((x.v||0)/tot*1000).toFixed(0)+'"></i>'}).join('')+'</div>'
    +'<div class="sts-pa-l">'+L.map(function(x){return '<span><i class="'+x.c+'" aria-hidden="true"></i>'+stmE(x.l)+' <b>'+stmPart0(x.v)+'</b></span>'}).join('')+'</div></div>';
}
function stsFamHTML(f,H,C,cx){
  var mkI=cx.I,N=C.nature,perl=stmPerLib(C.P,C.I);
  if(f==='retour'){var R=H.retour;if(!R||R.nm<STS_MIN)return '';
    var moitie=function(v){return v>=.5?'d’au moins la moitié':'de moins de la moitié'};
    return stsBloc('retour','Après un mouvement, le retour','Le plus souvent, le prix revient '+moitie(R.ret50)+' du mouvement avant la fin de tes heures'+(moitie(R.ret50Fin)===moitie(R.ret50)?' et de la journée.':', '+moitie(R.ret50Fin)+' avant la fin de la journée.'),
      [{t:'Revenu de moitié, dans tes heures',v:stmPart0(R.ret50),s:'au moins 50 % du mouvement',tip:'Ce que le prix reprend du mouvement après son second extrême, avant la fin de tes heures (le mouvement va de son premier extrême au second).'},
       {t:'Revenu de moitié, dans la journée',v:stmPart0(R.ret50Fin),s:'avant la fin de la journée'},
       {t:'Un retour sur deux',v:stmPart0(R.med),s:'du mouvement ou plus'}],
      stsParts([{l:'Moins d’un quart',v:R.bins[0],c:'g1'},{l:'Un quart à la moitié',v:R.bins[1],c:'g2'},{l:'La moitié aux trois quarts',v:R.bins[2],c:'g3'},{l:'Plus des trois quarts',v:R.bins[3],c:'g4'}]));
  }
  if(f==='cassure'||f==='nuit'){var K=f==='nuit'?H.nuit:H.cassure;if(!K||K.n<STS_MIN)return '';
    var quoi=f==='nuit'?'le range de la nuit (00:00 → 09:00 à Paris)':H.orLib;
    return stsBloc(f,f==='nuit'?'La cassure du range de la nuit':'La cassure du range d’ouverture','Quand '+quoi.replace('range',stmDef('range','range'))+' est cassé, la sortie tient jusqu’à la clôture <b>'+stmPart0(K.suite)+'</b> du temps, le prix revient dans le range <b>'+stmPart0(K.retour)+'</b>, sort de l’autre côté <b>'+stmPart0(K.inverse)+'</b>.',
      [{t:'Range cassé',v:stmPart0(K.casse),s:'des jours · par le haut '+stmPart0(K.haut),tip:'La première sortie du range, avant la clôture de la séance.'},
       {t:'La sortie tient',v:stmPart0(K.suite),s:'clôture du côté de la cassure'},
       {t:'Extension',v:'×'+stmFr(K.ext,1),s:'la taille du range, au-delà de la sortie',tip:'Jusqu’où le prix va au-delà du range après sa sortie, en tailles du range : un jour sur deux, au moins autant.'},
       {t:'Taille du range',v:stmE(stsPts(K.szMed,cx)),s:'un range sur deux fait moins',tip:'Du plus haut au plus bas du range.'}],
      stsParts([{l:'La sortie tient',v:K.suite,c:'g4'},{l:'Retour dans le range',v:K.retour,c:'ret'},{l:'L’autre côté',v:K.inverse,c:'g2'}])
      +(K.etroit.n>=STS_MIN&&K.large.n>=STS_MIN?'<p class="stm-note">Un range étroit (plus petit qu’un range sur deux) : la sortie tient '+stmPart0(K.etroit.suite)+' du temps ; un range large : '+stmPart0(K.large.suite)+'.</p>':''));
  }
  if(f==='tendance'){var T=H.tendance,dirC=N.trans&&N.trans.dir&&N.trans.dir.n?N.trans.dir.dir/N.trans.dir.n:null;if(!T||T.n<STS_MIN)return '';
    return stsBloc('tendance','La tendance et ses replis','Tes heures avancent dans un sens (au moins 60 % de leur mouvement, de leur ouverture à leur clôture) <b>'+stmPart0(T.part)+'</b> des jours ; un repli sur deux y fait <b>'+stmPart0(T.rep)+'</b> du mouvement ou moins.',
      [{t:'Heures en tendance',v:stmPart0(T.part),s:stmFr(T.nT,0)+' sur '+stmFr(T.n,0)},
       {t:'Un repli sur deux',v:stmPart0(T.rep),s:'du mouvement de tes heures, ou moins',tip:'Pendant qu’elles avancent, le plus grand recul depuis leur dernier extrême.'},
       {t:'Replis d’un tiers au plus',v:stmPart0(T.rep33),s:'des heures en tendance'},
       {t:'Séances directionnelles',v:stmPart0(N.part.dir),s:perl+(dirC!=null?' · suivies d’une autre '+stmPart0(dirC):'')}]);
  }
  if(f==='balayage'){var Bz=H.balayage;if(!Bz||Bz.n<STS_MIN)return '';
    return stsBloc('balayage','Le balayage dans tes heures','Tes heures dépassent le plus haut ou le plus bas de la journée <b>'+stmPart0(Bz.bal)+'</b> des jours ; le balayage est rejeté à leur fin <b>'+stmPart0(Bz.rej)+'</b> du temps, à la fin de la séance <b>'+stmPart0(Bz.rejFin)+'</b>.',
      [{t:'Un extrême balayé',v:stmPart0(Bz.bal),s:'plus haut '+stmPart0(Bz.bH)+' · plus bas '+stmPart0(Bz.bL),tip:'Le plus haut ou le plus bas de la journée avant tes heures (depuis minuit à Paris), dépassé dans tes heures.'},
       {t:'Rejeté dans tes heures',v:stmPart0(Bz.rej),s:'clôture revenue de l’autre côté',tip:'Tes heures clôturent de nouveau sous le plus haut balayé (au-dessus du plus bas balayé).'},
       {t:'Rejeté à la clôture',v:stmPart0(Bz.rejFin),s:'à la fin de la séance'}]);
  }
  if(f==='gap'){var G=H.gap,Gd=C.gaps;if(!G||G.n<STS_MIN)return '';
    var lignes=G.par.filter(function(x){return x.n}).map(function(x){return '<li class="stm-gp-l"><span class="stm-gp-t">'+x.lib+'</span><span class="stm-gp-c"><span class="stm-gp-n">'+stmFr(x.n,0)+' gaps</span>'+(typeof apProg==='function'?apProg(x.h1||0,{t:'neu',cls:'stm-pg'}):'')+'<b>'+stmPart0(x.h1)+'</b></span><span class="stm-gp-c">'+(typeof apProg==='function'?apProg(x.jour||0,{t:'neu',cls:'stm-pg'}):'')+'<b>'+stmPart0(x.jour)+'</b></span></li>'}).join('');
    return stsBloc('gap','Le gap, refermé ou non','Un '+stmDef('gap','gap')+' d’au moins 0,1 % se referme dans la première heure <b>'+stmPart0(G.h1)+'</b> du temps, avant la clôture <b>'+stmPart0(G.jour)+'</b>'+(Gd&&Gd.comble!=null?' ('+perl+' : '+stmPart0(Gd.comble)+')':'')+'.',
      [{t:'Refermé, première heure',v:stmPart0(G.h1),s:stmPlur(G.n,'gap')+' · deux ans'},{t:'Refermé, deux heures',v:stmPart0(G.h2),s:'avant la fin de la deuxième heure'},{t:'Refermé, dans la séance',v:stmPart0(G.jour),s:'avant la clôture'},{t:'Taille des gaps',v:stmE(stsPts(G.pts,cx)),s:'un gap sur deux fait moins'}],
      '<ul class="stm-gp"><li class="stm-gp-l stm-gp-h" aria-hidden="true"><span class="stm-gp-t">Taille du gap</span><span class="stm-gp-c">Refermé, première heure</span><span class="stm-gp-c">Refermé, dans la séance</span></li>'+lignes+'</ul>');
  }
  if(f==='moyenne'){var Mo=H.moyenne;if(!Mo||Mo.n<STS_MIN)return '';
    return stsBloc('moyenne','Le retour au prix moyen','Après la première heure, le prix est revenu au moins une fois à son prix moyen de la séance <b>'+stmPart0(Mo.rot)+'</b> des séances ; la séance a fini près de lui <b>'+stmPart0(Mo.pres)+'</b> du temps.',
      [{t:'Retour au prix moyen',v:stmPart0(Mo.rot),s:'des séances, après la première heure',tip:'Faute de volumes, le prix moyen est la moyenne des prix typiques de chaque heure depuis l’ouverture (proche de la VWAP).'},
       {t:'Passages par séance',v:stmFr(Mo.x,1),s:'en moyenne'},
       {t:'Clôture près de lui',v:stmPart0(Mo.pres),s:'à moins d’un quart du mouvement de la séance'}]);
  }
  if(f==='veille'){var V=stsVeille(C.D,C.P);if(V.n<STS_MIN)return '';
    return stsBloc('veille','Le range de la veille','<b>'+stmPart0(V.inc)+'</b> des séances restent dans les limites de la veille ; quand une séance en sort, elle y revient à la clôture <b>'+stmPart0(V.faux)+'</b> du temps (un faux départ).',
      [{t:'Dans les limites de la veille',v:stmPart0(V.inc),s:perl},
       {t:'Faux départs',v:stmPart0(V.faux),s:'sur '+stmPlur(V.nB,'sortie'),tip:'La séance dépasse le plus haut (ou le plus bas) de la veille, puis clôture de nouveau dans ses limites.'},
       {t:'Par le haut · par le bas',v:stmPart0(V.fauxH)+' · '+stmPart0(V.fauxL),s:'faux départs'}]);
  }
  if(f==='annonce'){var A=H.annonce;if(!A||A.n<STS_MIN)return '';
    return stsBloc('annonce','L’heure des chiffres','L’heure de 8 h à New York (le chiffre de 8 h 30 tombe dedans) bouge <b>'+stmFr(A.ratio,1)+' fois</b> plus que les autres heures du matin ; les matins de gros chiffre, la séance continue dans son sens <b>'+stmPart0(A.suite)+'</b> du temps.',
      [{t:'Face aux autres heures',v:'×'+stmFr(A.ratio,1),s:'un jour sur deux · '+stmE(stsPts(A.rgMed,cx))+' pour elle',tip:'Le mouvement de l’heure de 8 h (New York) face à celui des autres heures de 7 h à 12 h, le même jour.'},
       {t:'Matins de gros chiffre',v:stmPart0(A.gros),s:stmPlur(A.nG,'matin')+' · deux ans',tip:'L’heure de 8 h bouge au moins deux fois plus que d’habitude.'},
       {t:'La séance continue',v:stmPart0(A.suite),s:'dans le sens de cette heure, à la clôture'},
       {t:'Elle se retourne',v:stmPart0(A.inverse),s:'sous (ou au-dessus de) son ouverture'}]);
  }
  if(f==='heures'){var Fe=H.fen;if(!Fe||!Fe.parH.length)return '';
    var tri=Fe.parH.slice().sort(function(a,b){return b.rg-a.rg}),vives=tri.slice(0,Math.min(2,tri.length));
    return stsBloc('heures','Les heures les plus vives','Pour un scalping au carnet, l’activité compte : tes heures les plus vives sont <b>'+vives.map(function(x){return stsHm(stsHeureLib(cx,x))}).join('</b> et <b>')+'</b>.',
      [{t:'Heure la plus vive',v:stsHm(stsHeureLib(cx,tri[0])),s:stsPts(tri[0].rg,cx)+' en moyenne'},
       {t:'Heure la plus calme',v:stsHm(stsHeureLib(cx,tri[tri.length-1])),s:stsPts(tri[tri.length-1].rg,cx)+' en moyenne'},
       {t:'Écart',v:'×'+stmFr(tri[tri.length-1].rg?tri[0].rg/tri[tri.length-1].rg:null,1),s:'entre la plus vive et la plus calme'}]);
  }
  return '';
}
// Une phrase pour la nature des séances : ce que ta stratégie y cherche (sa part, quand la réponse ne l'a pas déjà dite).
function stsNatureMot(C){
  var cx=stsCtx();if(!cx||cx.I.k!==C.I.k)return '';
  var r=stsMeilleure(cx.st,'retracement'),N=C.nature,nom=stmE(cx.st.court||cx.st.nom);
  if(r===2)return ' Pour ta stratégie ('+nom+'), les séances de retracement sont celles qui comptent.';
  if(r===0)return ' Pour ta stratégie ('+nom+'), les séances directionnelles sont celles qui comptent.';
  if(r===1)return ' Pour ta stratégie ('+nom+'), les séances mixtes : <b>'+stmPart0(N.part.mix)+'</b>.';
  return '';
}
// Une colonne des heures (marche-page.js) dans tes heures ? (le marché de ta stratégie, aujourd'hui à Paris)
function stsHeureFen(k,t,Hc){
  var cx=stsCtx();if(!cx||cx.I.k!==k||!Hc)return false;
  var L=stsFen(cx)(Math.floor(Date.now()/864e5)),C=Hc.C,de;
  if(C.n===24)de=t.k*60;
  else if(C.tz==='America/New_York')de=typeof eqNyVersParis==='function'&&typeof eqAuj==='function'?eqNyVersParis(eqAuj(),C.de+t.k*C.pas):C.de+360+t.k*C.pas;
  else de=C.de+t.k*C.pas;
  return L.some(function(w){var ov=Math.min(w.a,de+60)-Math.max(w.de,de),ov2=Math.min(w.a,de+60+1440)-Math.max(w.de,de+1440);return ov>=30||ov2>=30});
}
// Le marché ouvert par défaut : celui de ta stratégie, tant que le trader n'en a pas choisi un autre.
function stsMarcheDefaut(){
  if(STM.kc||STM.kAuto)return;STM.kAuto=1;
  var cx=stsCtx();if(!cx)return;
  if(cx.mk.k!==STM.k&&STM_INSTR.some(function(I){return I.k===cx.mk.k}))STM.k=cx.mk.k;
}
// Ma stratégie vient de se fermer (equation.js, eqFermer) : la partie suit la stratégie, son marché si le trader n'en a pas choisi.
function stsApresStrategie(){
  if(typeof STM==='undefined'||STM.vue!=='marche')return;
  var h=document.getElementById('stm');if(!h||h.hidden)return;
  var cx=stsCtx();if(!cx||cx.sig===STM.stSig)return;
  STM.kAuto=0;if(typeof stmRendre==='function')stmRendre({garder:true});
}
