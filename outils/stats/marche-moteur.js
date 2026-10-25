/* ═══ MINOTOR — LES STATISTIQUES DE MARCHÉ : LE MOTEUR (outils/stats/marche-moteur.js) ═══
   Demande de l'utilisateur (25 octobre 2026) : « rajouter une partie à l'intérieur des statistiques, des statistiques de
   marché sur le Nasdaq, le S&P 500, le Dow Jones, l'or… pour donner des statistiques sur le marché dans le temps, depuis
   1 an, 2 ans, 5 ans, 10 ans, 20 ans : comment il s'est comporté, les mois compliqués ou pas, les jours qui sont
   directionnels ou qui ont du retracement et bien d'autres choses ».
   Ici, les calculs seuls (aucune page, aucun réseau : outils/stats/marche-page.js les dessine ; outils/tests/marche.mjs les
   recalcule à part, sur des séances fabriquées). Une lecture du passé, jamais une prévision ni un conseil.
   Les séances viennent de api/serie.js (?h=1 : tout l'historique, une séance par jour de bourse ; ?hh=1 : les bougies
   d'une heure des deux dernières années). Les années où la source n'a pas les vraies ouvertures (les indices américains
   avant 2001 ou 2007 : l'ouverture y vaut la clôture de la veille) ou pas les vrais extrêmes (l'or avant 2012) sont
   écartées de ce qui en a besoin (la nature des journées, l'amplitude, les gaps) — et la page le dit. */

/* ══════════ 1. Les marchés ══════════
   s = le symbole de la source ; sess = la séance : us (Wall Street, 9:30 → 16:00 à New York : l'indice « cash », ses gaps
   d'ouverture), eu (Francfort et Paris, 9:00 → 17:30), 24 (un future ou une devise qui traite presque 24 h sur 24 : pas de
   gap d'ouverture), 7j (le bitcoin, tous les jours) ; u = l'unité d'un mouvement (points, dollars, pips) ; gros = le seuil
   d'une grosse journée (clôture à clôture) ; ech = les seuils des journées qui bougent. */
var STM_INSTR=[
  {k:'nq',s:'^NDX',nom:'Nasdaq 100',court:'Nasdaq 100',sigle:'NQ',sess:'us',u:'pts',ech:[1,2,3],tip:'L’indice Nasdaq 100 (la séance de Wall Street). Ses futures : NQ et MNQ.'},
  {k:'es',s:'^GSPC',nom:'S&P 500',court:'S&P 500',sigle:'ES',sess:'us',u:'pts',ech:[1,2,3],tip:'L’indice S&P 500 (la séance de Wall Street). Ses futures : ES et MES.'},
  {k:'ym',s:'^DJI',nom:'Dow Jones',court:'Dow Jones',sigle:'YM',sess:'us',u:'pts',ech:[1,2,3],tip:'L’indice Dow Jones (la séance de Wall Street). Ses futures : YM et MYM.'},
  {k:'rty',s:'^RUT',nom:'Russell 2000',court:'Russell 2000',sigle:'RTY',sess:'us',u:'pts',ech:[1,2,3],tip:'L’indice Russell 2000 (la séance de Wall Street). Ses futures : RTY et M2K.'},
  {k:'gc',s:'GC=F',nom:'Or',court:'Or',sigle:'GC',sess:'24',u:'usd',ech:[1,2,3],tip:'Le future de l’or (COMEX), en dollars l’once. Ses contrats : GC et MGC.'},
  {k:'cl',s:'CL=F',nom:'Pétrole WTI',court:'Pétrole',sigle:'CL',sess:'24',u:'usd',ech:[2,4,6],tip:'Le future du pétrole brut WTI (NYMEX), en dollars le baril. Ses contrats : CL et MCL.'},
  {k:'dax',s:'^GDAXI',nom:'DAX 40',court:'DAX',sigle:'DAX',sess:'eu',u:'pts',ech:[1,2,3],tip:'L’indice DAX 40 de Francfort (sa séance de 9:00 à 17:30). Ses futures : FDAX et FDXM.'},
  {k:'cac',s:'^FCHI',nom:'CAC 40',court:'CAC 40',sigle:'CAC',sess:'eu',u:'pts',ech:[1,2,3],tip:'L’indice CAC 40 de Paris (sa séance de 9:00 à 17:30).'},
  {k:'btc',s:'BTC-USD',nom:'Bitcoin',court:'Bitcoin',sigle:'BTC',sess:'7j',u:'usd',ech:[3,5,10],tip:'Le bitcoin en dollars, sept jours sur sept (la journée de minuit à minuit, heure de Londres).'},
  {k:'eur',s:'6E=F',nom:'Euro / dollar',court:'EUR/USD',sigle:'6E',sess:'24',u:'pips',ech:[.5,1,1.5],tip:'Le future de l’euro face au dollar (CME, la journée de 18:00 à 17:00 à New York). Ses contrats : 6E et M6E.'}];
function stmInstr(k){for(var i=0;i<STM_INSTR.length;i++)if(STM_INSTR[i].k===k)return STM_INSTR[i];return STM_INSTR[0]}
/* Les périodes : 1, 2, 5, 10, 20, 30 ans (des mois entiers : 10 ans = les 120 derniers mois, celui en cours compris), ou
   tout l'historique. */
var STM_PER=[['1','1 an'],['2','2 ans'],['5','5 ans'],['10','10 ans'],['20','20 ans'],['30','30 ans'],['tout','Tout']];
/* Une journée directionnelle : le corps (ouverture → clôture) fait au moins 60 % de l'amplitude du jour (plus haut − plus
   bas) ; une journée de retracement : au plus 30 % (le marché est allé loin, puis revenu près de son ouverture). */
var STM_DIR=.6, STM_RET=.3;
var STM_MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var STM_MOIS_C=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var STM_MOIS_1=['J','F','M','A','M','J','J','A','S','O','N','D'];
var STM_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var STM_JOURS_C=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];

/* ══════════ 2. Les outils ══════════ */
function stmN(v){return typeof v==='number'&&isFinite(v)?v:null}
function stmMoy(l){if(!l.length)return null;var s=0;for(var i=0;i<l.length;i++)s+=l[i];return s/l.length}
function stmMed(l){if(!l.length)return null;var s=l.slice().sort(function(a,b){return a-b}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
function stmQ(l,q){if(!l.length)return null;var s=l.slice().sort(function(a,b){return a-b}),x=(s.length-1)*q,i=Math.floor(x),f=x-i;return i+1<s.length?s[i]+(s[i+1]-s[i])*f:s[i]}
function stmEc(l){if(l.length<2)return null;var m=stmMoy(l),s=0;for(var i=0;i<l.length;i++)s+=(l[i]-m)*(l[i]-m);return Math.sqrt(s/(l.length-1))}
function stmPart(n,N){return N?n/N:null}
function stmPad(n){return (n<10?'0':'')+n}
function stmIsoPlus(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function stmJoursEntre(a,b){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5)}
/* Un jour (le nombre de jours depuis le 1er janvier 1970) en date : l'algorithme « civil from days » (H. Hinnant), sans
   objet Date — quarante mille séances se datent en quelques millisecondes. */
function stmCivil(z){
  z+=719468;var era=Math.floor(z/146097),doe=z-era*146097,yoe=Math.floor((doe-Math.floor(doe/1460)+Math.floor(doe/36524)-Math.floor(doe/146096))/365);
  var y=yoe+era*400,doy=doe-(365*yoe+Math.floor(yoe/4)-Math.floor(yoe/100)),mp=Math.floor((5*doy+2)/153),d=doy-Math.floor((153*mp+2)/5)+1,m=mp<10?mp+3:mp-9;
  if(m<=2)y++;
  return {y:y,m:m-1,d:d};
}

/* ══════════ 3. Les séances ══════════
   La réponse de l'API en séances datées : {iso, y, m (0-11), w (0 = dimanche), o, h, l, c, pc (la clôture d'avant), r (le
   rendement clôture à clôture), a (l'amplitude du jour : (plus haut − plus bas) ÷ la clôture d'avant), ok (les extrêmes sont
   vrais), okO (l'ouverture aussi)}. Une année où plus de 30 % des ouvertures valent la clôture de la veille n'a pas de vraies
   ouvertures ; plus de 20 % de journées plates (plus haut = plus bas), pas de vrais extrêmes ; seules comptent les années
   d'après la dernière qui ne les a pas (le S&P 500 a de vraies ouvertures en 1988, puis plus jusqu'en 2006 : elles
   commencent en 2007). Une séance d'indice qui ouvre exactement à la clôture de la veille n'a pas de vraie ouverture (un
   future ou une devise, qui traite toute la nuit, si). Un rendement de plus de 60 % en un jour, ou un cours négatif (le
   pétrole du 20 avril 2020), n'est pas lu. */
function stmPrep(R,I){
  if(!R||!R.c||!R.c.length||!R.d0)return null;
  var j0=Math.floor(Date.parse(R.d0+'T12:00:00Z')/864e5),n=R.c.length,B=[];
  for(var i=0;i<n;i++){
    var c=stmN(R.c[i]);if(c==null)continue;
    var jn=j0+R.j[i],C=stmCivil(jn);
    B.push({iso:C.y+'-'+stmPad(C.m+1)+'-'+stmPad(C.d),jn:jn,y:C.y,m:C.m,w:((jn+4)%7+7)%7,o:stmN(R.o[i]),h:stmN(R.h[i]),l:stmN(R.l[i]),c:c});
  }
  if(!B.length)return null;
  var Y={};
  B.forEach(function(b,i){
    b.i=i;b.pc=i?B[i-1].c:null;
    var y=Y[b.y]||(Y[b.y]={n:0,eqO:0,plat:0});y.n++;
    if(b.pc!=null&&b.o!=null&&Math.abs(b.o-b.pc)<=Math.abs(b.pc)*1e-9)y.eqO++;
    if(b.h==null||b.l==null||b.h-b.l<=Math.abs(b.c)*1e-9)y.plat++;
  });
  // La première année vraie : celle d'après la dernière qui ne l'est pas.
  var ys=Object.keys(Y).map(Number).sort(function(a,b){return a-b}),yHL=ys[0],yO=ys[0];
  ys.forEach(function(y){var o=Y[y];if(o.plat>o.n*.2)yHL=y+1;if(o.eqO>o.n*.3)yO=y+1});
  var ouv=!!(I&&(I.sess==='us'||I.sess==='eu'));
  B.forEach(function(b){
    var okHL=b.y>=yHL,okO=b.y>=yO&&b.y>=yHL&&!(ouv&&b.pc!=null&&b.o!=null&&Math.abs(b.o-b.pc)<=Math.abs(b.pc)*1e-9),tol=Math.abs(b.c)*1e-6;
    b.r=b.pc>0&&b.c>0?b.c/b.pc-1:null;
    if(b.r!=null&&Math.abs(b.r)>.6)b.r=null;
    b.ok=!!(okHL&&b.h!=null&&b.l!=null&&b.o!=null&&b.pc>0&&b.l>0&&b.h-b.l>tol&&b.h>=Math.max(b.o,b.c)-tol&&b.l<=Math.min(b.o,b.c)+tol&&(b.h-b.l)/b.pc<.5);
    b.okO=b.ok&&okO;
    b.a=b.ok?(b.h-b.l)/b.pc:null;
    if(b.okO){var rg=b.h-b.l;b.corps=Math.abs(b.c-b.o)/rg;b.nat=b.corps>=STM_DIR?'dir':b.corps<=STM_RET?'ret':'mix';b.clv=(b.c-b.l)/rg}
  });
  var D={B:B,Y:Y,M:stmMoisDe(B)};
  // Les premières années vraies : ce que la page dit (« la nature des journées commence en 2001 »).
  D.okDe=null;D.okODe=null;
  for(var k=0;k<B.length;k++){if(D.okDe==null&&B[k].ok)D.okDe=B[k].iso;if(D.okODe==null&&B[k].okO){D.okODe=B[k].iso;break}}
  return D;
}
/* Les mois de toute la série : la dernière clôture de chaque mois et son rendement face à celle du mois d'avant. */
function stmMoisDe(B){
  var M=[],cur=null;
  B.forEach(function(b){
    if(!cur||cur.y!==b.y||cur.m!==b.m){cur={y:b.y,m:b.m,cle:b.y*12+b.m,i0:b.i,i1:b.i,n:0};M.push(cur)}
    cur.i1=b.i;cur.n++;
  });
  M.forEach(function(x,i){
    x.c=B[x.i1].c;
    var av=M[i-1];
    x.ret=av&&av.cle===x.cle-1&&av.c>0&&x.c>0?x.c/av.c-1:null;
  });
  return M;
}

/* ══════════ 4. La période ══════════
   N ans = les N × 12 derniers mois entiers (le mois en cours compris) : 1 an au 23 octobre 2026 = de novembre 2025 à
   octobre 2026. La base = la dernière clôture d'avant la période (la performance part d'elle). */
function stmPeriode(D,per){
  var B=D.B,z=B[B.length-1];
  if(per==='tout'||!(+per>0))return {per:'tout',i0:0,i1:B.length-1,deb:B[0].iso,fin:z.iso,base:null,cle0:B[0].y*12+B[0].m,N:null};
  var N=+per,cle0=z.y*12+z.m-N*12+1,deb=Math.floor(cle0/12)+'-'+stmPad(cle0%12+1)+'-01',i0=0;
  while(i0<B.length&&B[i0].iso<deb)i0++;
  if(i0>=B.length)i0=B.length-1;
  return {per:String(N),i0:i0,i1:B.length-1,deb:B[i0].iso,fin:z.iso,base:i0>0?B[i0-1]:null,cle0:cle0,N:N,court:i0===0&&B[0].iso>deb};
}
function stmTranche(D,P){return D.B.slice(P.i0,P.i1+1)}

/* ══════════ 5. Le bilan ══════════
   La performance (depuis la base, sinon la première clôture), par an, la volatilité (l'écart-type des rendements
   quotidiens, en log, × √252 ; √365 pour le bitcoin), la plus forte baisse (du plus haut au plus bas, et le jour où le plus
   haut a été repris), les séances en hausse, l'amplitude moyenne, le plus haut historique. */
function stmBilan(D,P,I){
  var B=D.B,T=stmTranche(D,P),z=T[T.length-1],b0=P.base||T[0],c0=b0.c;
  var perf=c0>0&&z.c>0?z.c/c0-1:null,ans=(z.jn-b0.jn)/365.25;
  var lr=[],up=0,n=0,am=[];
  T.forEach(function(b){if(b.r!=null){lr.push(Math.log(1+b.r));n++;if(b.r>0)up++}if(b.a!=null)am.push(b.a)});
  var sd=stmEc(lr),j=I&&I.sess==='7j'?365:252;
  var dd=stmBaisses(T,b0,1)[0]||null;
  var ath=null;B.forEach(function(b){if(!ath||b.c>ath.c)ath=b});
  return {perf:perf,ans:ans,cagr:perf!=null&&ans>=.9?Math.pow(1+perf,1/ans)-1:null,vol:sd!=null?sd*Math.sqrt(j):null,
    dd:dd,up:up,n:n,taux:stmPart(up,n),ampl:stmMoy(am),amplMed:stmMed(am),nAmpl:am.length,
    c0:c0,b0:b0,z:z,ath:ath,dAth:ath&&ath.c>0?z.c/ath.c-1:null,nSeances:T.length};
}
/* Les plus fortes baisses (du plus haut au plus bas des clôtures), sans se chevaucher : {pic, creux, fin (le jour où le
   plus haut est repris, null sinon), dd, jours (pic → creux), rep (creux → fin)}. */
function stmBaisses(T,b0,nb){
  var L=[],pic=b0,creux=null,ddm=0;
  function clore(fin){if(creux&&ddm<0)L.push({pic:pic,creux:creux,fin:fin,dd:ddm,jours:creux.jn-pic.jn,rep:fin?fin.jn-creux.jn:null})}
  T.forEach(function(b){
    if(!(b.c>0))return;
    if(b.c>=pic.c){clore(b===pic?null:b);pic=b;creux=null;ddm=0;return}
    var d=b.c/pic.c-1;if(d<ddm){ddm=d;creux=b}
  });
  clore(null);
  L.sort(function(a,b){return a.dd-b.dd});
  return L.slice(0,nb||3);
}

/* ══════════ 6. Les mois ══════════
   La carte des mois : chaque mois de la période et son rendement (le premier mois d'une période sans base n'en a pas), le
   total de chaque année ; puis chaque mois de l'année en moyenne, sur les mois entiers (le mois en cours n'est pas
   compté) : moyenne, médiane, en hausse combien de fois, meilleur, pire, amplitude moyenne d'une séance, part des journées
   directionnelles. */
function stmMois(D,P){
  var B=D.B,M=D.M,z=B[B.length-1],cleZ=z.y*12+z.m;
  var dans=M.filter(function(x){return x.cle>=P.cle0});
  var ans={};
  dans.forEach(function(x){
    var am=[],dir=0,ret=0,nn=0;
    for(var i=x.i0;i<=x.i1;i++){var b=B[i];if(b.a!=null)am.push(b.a);if(b.nat){nn++;if(b.nat==='dir')dir++;else if(b.nat==='ret')ret++}}
    x.ampl=stmMoy(am);x.dir=stmPart(dir,nn);x.retr=stmPart(ret,nn);x.nNat=nn;x.enCours=x.cle===cleZ;
    var a=ans[x.y]||(ans[x.y]={y:x.y,mois:new Array(12),ret:null});a.mois[x.m]=x;
  });
  // Le total d'une année : sa dernière clôture face à celle de l'année d'avant (dans la période), sinon depuis la base.
  var Ys=Object.keys(ans).map(Number).sort(function(a,b){return a-b});
  Ys.forEach(function(y,k){
    var a=ans[y],prem=null,der=null;a.mois.forEach(function(x){if(x){if(!prem)prem=x;der=x}});
    var base=null;
    if(k){var avDer=null;ans[Ys[k-1]].mois.forEach(function(x){if(x)avDer=x});base=avDer?avDer.c:null}
    else if(P.base)base=P.base.c;
    a.ret=base>0&&der&&der.c>0?der.c/base-1:null;
    a.partiel=prem.m>0||der.m<11||der.enCours;a.der=der;
  });
  var parM=[];
  for(var m=0;m<12;m++){
    var L=dans.filter(function(x){return x.m===m&&x.ret!=null&&!x.enCours}),R=L.map(function(x){return x.ret});
    var am=L.map(function(x){return x.ampl}).filter(function(v){return v!=null}),di=L.filter(function(x){return x.dir!=null});
    var best=null,pire=null;L.forEach(function(x){if(!best||x.ret>best.ret)best=x;if(!pire||x.ret<pire.ret)pire=x});
    parM.push({m:m,n:L.length,moy:stmMoy(R),med:stmMed(R),hausse:L.filter(function(x){return x.ret>0}).length,taux:stmPart(L.filter(function(x){return x.ret>0}).length,L.length),
      best:best,pire:pire,ampl:stmMoy(am),dir:di.length?stmMoy(di.map(function(x){return x.dir})):null,retr:di.length?stmMoy(di.map(function(x){return x.retr})):null});
  }
  var tous=dans.filter(function(x){return x.ret!=null&&!x.enCours});
  var amTous=tous.map(function(x){return x.ampl}).filter(function(v){return v!=null});
  return {ans:Ys.slice().reverse().map(function(y){return ans[y]}),parM:parM,n:tous.length,
    taux:stmPart(tous.filter(function(x){return x.ret>0}).length,tous.length),moy:stmMoy(tous.map(function(x){return x.ret})),ampl:stmMoy(amTous),
    echelle:stmQ(tous.map(function(x){return Math.abs(x.ret)}),.9)||.05};
}
/* Les mois compliqués : chaque mois noté sur ce qui rend un mois difficile à trader — souvent en baisse, en baisse en
   moyenne, plus agité que les autres — et rangé du plus compliqué au plus simple. Un mois compliqué n'est pas un mois
   à éviter : une lecture du passé. */
function stmCompliques(Mo){
  var L=Mo.parM.filter(function(x){return x.n>=2}),amG=Mo.ampl||0;
  var R=Mo.parM.filter(function(y){return y.retr!=null}),mr=R.length?stmMoy(R.map(function(y){return y.retr})):null;
  L.forEach(function(x){
    var t=[];
    if(x.taux!=null&&x.taux<.5)t.push('baisse');
    if(x.moy!=null&&x.moy<0)t.push('neg');
    if(amG&&x.ampl!=null&&x.ampl>amG*1.12)t.push('agite');
    if(amG&&x.ampl!=null&&x.ampl<amG*.9)t.push('calme');
    if(x.retr!=null&&mr!=null&&x.retr>mr*1.15)t.push('retr');
    x.tags=t;
    // La note : la part des années en baisse, l'écart à la moyenne des mois, l'agitation face aux autres mois.
    x.note=(1-(x.taux||0))*2+(x.moy!=null&&Mo.moy!=null&&Mo.echelle?Math.max(-1,Math.min(1,(Mo.moy-x.moy)/Mo.echelle)):0)+(amG&&x.ampl!=null?(x.ampl/amG-1)*2:0);
  });
  return L.slice().sort(function(a,b){return b.note-a.note});
}
/* « Sell in May » : de fin octobre à fin avril face à de fin avril à fin octobre, année par année. */
function stmSemestres(D,P){
  var M=D.M,par={};M.forEach(function(x){par[x.cle]=x});
  var hiv=[],ete=[];
  for(var cle=P.cle0;cle<=M[M.length-1].cle;cle++){
    var x=par[cle];if(!x)continue;
    if(x.m===3){var a=par[cle-6];if(a&&a.c>0&&x.c>0&&cle-6>=P.cle0-1)hiv.push({y:x.y,r:x.c/a.c-1})}
    if(x.m===9){var b=par[cle-6];if(b&&b.c>0&&x.c>0&&cle-6>=P.cle0-1)ete.push({y:x.y,r:x.c/b.c-1})}
  }
  var f=function(L){var R=L.map(function(x){return x.r});return {n:L.length,moy:stmMoy(R),med:stmMed(R),taux:stmPart(L.filter(function(x){return x.r>0}).length,L.length),L:L}};
  return {hiv:f(hiv),ete:f(ete)};
}

/* ══════════ 7. Les jours de la semaine ══════════ */
function stmJours(D,P,I){
  var T=stmTranche(D,P),par={};
  T.forEach(function(b){
    var o=par[b.w]||(par[b.w]={w:b.w,r:[],a:[],nat:0,dir:0,ret:0,g:[]});
    if(b.r!=null)o.r.push(b.r);if(b.a!=null)o.a.push(b.a);
    if(b.nat){o.nat++;if(b.nat==='dir')o.dir++;else if(b.nat==='ret')o.ret++}
  });
  var ordre=I&&I.sess==='7j'?[1,2,3,4,5,6,0]:[1,2,3,4,5];
  return ordre.filter(function(w){return par[w]&&par[w].r.length}).map(function(w){
    var o=par[w];return {w:w,n:o.r.length,moy:stmMoy(o.r),med:stmMed(o.r),taux:stmPart(o.r.filter(function(v){return v>0}).length,o.r.length),
      ampl:stmMoy(o.a),dir:stmPart(o.dir,o.nat),retr:stmPart(o.ret,o.nat),nNat:o.nat};
  });
}

/* ══════════ 8. La nature des journées ══════════
   Directionnelle, mixte ou de retracement (le corps face à l'amplitude) ; où la clôture se pose dans l'amplitude du jour ;
   ce qu'une journée rend de son chemin avant la clôture (une journée haussière : de son plus haut à sa clôture, sur le
   chemin de l'ouverture au plus haut) ; ce qui suit une journée de chaque sorte ; les journées incluses (dans l'amplitude
   de la veille) et englobantes ; la journée la plus étroite des 7 (NR7) et l'amplitude du lendemain ; année par année. */
function stmNature(D,P){
  var B=D.B,T=stmTranche(D,P),L=T.filter(function(b){return b.nat});
  var c={dir:0,mix:0,ret:0,dirH:0,dirB:0},clv=[0,0,0,0,0],rendH=[],rendB=[],trans={dir:{dir:0,mix:0,ret:0,n:0},mix:{dir:0,mix:0,ret:0,n:0},ret:{dir:0,mix:0,ret:0,n:0}};
  var inc=0,eng=0,nIE=0,nr7=[],nr7Dir=0,base=[],parY={};
  L.forEach(function(b){
    c[b.nat]++;if(b.nat==='dir'){if(b.c>b.o)c.dirH++;else c.dirB++}
    clv[Math.min(4,Math.floor(b.clv*5))]++;
    if(b.c>b.o&&b.h>b.o)rendH.push((b.h-b.c)/(b.h-b.o));
    if(b.c<b.o&&b.o>b.l)rendB.push((b.c-b.l)/(b.o-b.l));
    var s=B[b.i+1];
    if(s&&s.nat){var t=trans[b.nat];t.n++;t[s.nat]++}
    var v=B[b.i-1];
    if(v&&v.ok){nIE++;if(b.h<=v.h&&b.l>=v.l)inc++;else if(b.h>v.h&&b.l<v.l)eng++}
    var y=parY[b.y]||(parY[b.y]={y:b.y,n:0,dir:0,ret:0,mix:0});y.n++;y[b.nat]++;
  });
  // NR7 : l'amplitude du jour est la plus petite des 7 dernières séances ; le lendemain face à la moyenne des 20 séances.
  T.forEach(function(b){
    if(b.a==null)return;var i=b.i,k,ok=true,a20=[];
    for(k=1;k<=6;k++){var v=B[i-k];if(!v||v.a==null){ok=false;break}if(v.a<=b.a){ok=false;break}}
    var s=B[i+1];if(!s||s.a==null)return;
    for(k=0;k<20;k++){var w=B[i-k];if(w&&w.a!=null)a20.push(w.a)}
    var m20=stmMoy(a20);if(!m20)return;
    if(ok){nr7.push(s.a/m20);if(s.nat==='dir')nr7Dir++}
    base.push(s.a/m20);
  });
  var n=L.length;
  return {n:n,c:c,part:{dir:stmPart(c.dir,n),mix:stmPart(c.mix,n),ret:stmPart(c.ret,n),dirH:stmPart(c.dirH,n),dirB:stmPart(c.dirB,n)},
    clv:clv.map(function(v){return stmPart(v,n)}),rendH:stmMoy(rendH),rendB:stmMoy(rendB),nRendH:rendH.length,nRendB:rendB.length,
    trans:trans,inc:stmPart(inc,nIE),eng:stmPart(eng,nIE),nIE:nIE,
    nr7:{n:nr7.length,lend:stmMoy(nr7),base:stmMoy(base),dir:stmPart(nr7Dir,nr7.length)},
    parY:Object.keys(parY).map(function(y){return parY[y]}).sort(function(a,b){return a.y-b.y}),
    corpsMoy:stmMoy(L.map(function(b){return b.corps}))};
}

/* ══════════ 9. L'amplitude ══════════
   L'amplitude d'une séance (plus haut − plus bas, en % de la clôture d'avant) : moyenne, médiane, les 10 % les plus calmes
   et les plus agitées, en points au cours d'aujourd'hui, sa répartition, année par année ; les 20 dernières séances face à
   toute la période ; les journées qui bougent de plus de 1, 2, 3 % (clôture à clôture). */
function stmAmplitude(D,P,I){
  var B=D.B,T=stmTranche(D,P),A=T.filter(function(b){return b.a!=null}).map(function(b){return b.a}),z=B[B.length-1];
  var R=T.filter(function(b){return b.r!=null}).map(function(b){return Math.abs(b.r)});
  var parY={};T.forEach(function(b){if(b.a==null)return;var y=parY[b.y]||(parY[b.y]={y:b.y,a:[]});y.a.push(b.a)});
  // Les 20 dernières séances, et la part des fenêtres de 20 séances de la période plus calmes qu'elles.
  var fen=[],der=null;
  if(A.length>=40){
    var s=0,q=[];
    T.forEach(function(b){if(b.a==null)return;q.push(b.a);s+=b.a;if(q.length>20)s-=q.shift();if(q.length===20)fen.push(s/20)});
    der=fen[fen.length-1];
  }
  var rang=der!=null?stmPart(fen.filter(function(v){return v<der}).length,fen.length):null;
  // La répartition : des tranches au pas rond, jusqu'aux 95 % les plus calmes.
  var p95=stmQ(A,.95)||0,pas=stmPasRond(p95/7),bins=[];
  if(A.length&&pas>0){
    var nb=Math.max(1,Math.ceil(p95/pas));
    for(var k=0;k<nb;k++)bins.push({de:k*pas,a:(k+1)*pas,n:0});
    bins.push({de:nb*pas,a:null,n:0});
    A.forEach(function(v){var k=Math.min(bins.length-1,Math.floor(v/pas));bins[k].n++});
  }
  var ech=(I&&I.ech)||[1,2,3];
  return {n:A.length,moy:stmMoy(A),med:stmMed(A),p10:stmQ(A,.1),p90:stmQ(A,.9),cours:z.c,
    pts:stmMoy(A)!=null?stmMoy(A)*z.c:null,ptsMed:stmMed(A)!=null?stmMed(A)*z.c:null,
    parY:Object.keys(parY).map(function(y){return {y:+y,moy:stmMoy(parY[y].a),n:parY[y].a.length}}).sort(function(a,b){return a.y-b.y}),
    der20:der,rang:rang,bins:bins,pas:pas,
    bouge:ech.map(function(e){return {e:e,part:stmPart(R.filter(function(v){return v*100>=e}).length,R.length)}}),nR:R.length};
}
function stmPasRond(x){
  if(!(x>0))return 0;
  var p=Math.pow(10,Math.floor(Math.log10(x))),f=x/p;
  return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;
}

/* ══════════ 10. Les gaps d'ouverture ══════════
   Seulement pour une séance qui s'arrête (les indices) : l'ouverture face à la clôture de la veille. Un gap se comble dans la
   séance quand le cours revient à la clôture de la veille (un gap haussier : le plus bas ≤ la clôture d'avant) ; il tient
   quand la séance clôture du côté du gap. Par taille : moins de 0,1 % (pas de gap), 0,1 à 0,3, 0,3 à 0,6, 0,6 à 1, plus de 1 %. */
var STM_GAPS=[[0,.001,'Moins de 0,1 %'],[.001,.003,'0,1 à 0,3 %'],[.003,.006,'0,3 à 0,6 %'],[.006,.01,'0,6 à 1 %'],[.01,Infinity,'Plus de 1 %']];
function stmGaps(D,P,I){
  if(!I||(I.sess!=='us'&&I.sess!=='eu'))return null;
  var T=stmTranche(D,P).filter(function(b){return b.okO});
  var par=STM_GAPS.map(function(g){return {de:g[0],a:g[1],lib:g[2],h:{n:0,comble:0,tient:0},b:{n:0,comble:0,tient:0}}});
  var tot={h:{n:0,comble:0,tient:0},b:{n:0,comble:0,tient:0},n:0,taille:[]};
  T.forEach(function(b){
    var g=b.o/b.pc-1,ag=Math.abs(g),k=0;
    while(k<STM_GAPS.length-1&&ag>=STM_GAPS[k][1])k++;
    tot.n++;
    if(k===0)return;
    var s=g>0?'h':'b',o=par[k][s],comble=g>0?b.l<=b.pc:b.h>=b.pc,tient=g>0?b.c>b.pc:b.c<b.pc;
    o.n++;tot[s].n++;tot.taille.push(ag);
    if(comble){o.comble++;tot[s].comble++}
    if(tient){o.tient++;tot[s].tient++}
  });
  return {n:tot.n,T:tot,par:par,taille:stmMoy(tot.taille),partGap:stmPart(tot.h.n+tot.b.n,tot.n),
    comble:stmPart(tot.h.comble+tot.b.comble,tot.h.n+tot.b.n),combleH:stmPart(tot.h.comble,tot.h.n),combleB:stmPart(tot.b.comble,tot.b.n),
    tientH:stmPart(tot.h.tient,tot.h.n),tientB:stmPart(tot.b.tient,tot.b.n)};
}

/* ══════════ 11. Les séries et ce qui suit ══════════
   Les plus longues séries de hausses et de baisses (et la série en cours) ; le lendemain de k baisses d'affilée ; ce qui
   suit une grosse journée (au-delà de deux écarts-types, arrondi) : le lendemain, 5 et 20 séances plus tard. */
function stmSeries(D,P){
  var B=D.B,T=stmTranche(D,P).filter(function(b){return b.r!=null});
  var maxH=null,maxB=null,cur=null;
  T.forEach(function(b){
    var s=b.r>0?1:b.r<0?-1:0;
    if(!cur||cur.s!==s)cur={s:s,n:0,de:b,a:b};
    cur.n++;cur.a=b;
    if(s>0&&(!maxH||cur.n>maxH.n))maxH={n:cur.n,de:cur.de.iso,a:b.iso};
    if(s<0&&(!maxB||cur.n>maxB.n))maxB={n:cur.n,de:cur.de.iso,a:b.iso};
  });
  // Après k séances d'affilée dans le même sens : le lendemain.
  var apres={b:[],h:[]};
  for(var k=1;k<=5;k++){apres.b.push({k:k,r:[]});apres.h.push({k:k,r:[]})}
  var run=0;
  for(var i=0;i<T.length;i++){
    var b=T[i];run=b.r<0?(run<0?run-1:-1):b.r>0?(run>0?run+1:1):0;
    var s=B[b.i+1];if(!s||s.r==null||run===0)continue;
    var kk=Math.min(5,Math.abs(run));(run<0?apres.b:apres.h)[kk-1].r.push(s.r);
  }
  var resume=function(L){return L.map(function(o){return {k:o.k,n:o.r.length,moy:stmMoy(o.r),taux:stmPart(o.r.filter(function(v){return v>0}).length,o.r.length)}})};
  // Les grosses journées.
  var sd=stmEc(T.map(function(b){return b.r}))||.01,seuil=Math.max(.005,Math.round(2*sd*200)/200);
  var suite=function(sens){
    var L=T.filter(function(b){return sens<0?b.r<=-seuil:b.r>=seuil}),o={n:L.length,j1:[],j5:[],j20:[]};
    L.forEach(function(b){
      var c=b.c,x1=B[b.i+1],x5=B[b.i+5],x20=B[b.i+20];
      if(x1&&x1.r!=null)o.j1.push(x1.r);
      if(x5&&c>0&&x5.c>0)o.j5.push(x5.c/c-1);
      if(x20&&c>0&&x20.c>0)o.j20.push(x20.c/c-1);
    });
    var f=function(l){return {n:l.length,moy:stmMoy(l),taux:stmPart(l.filter(function(v){return v>0}).length,l.length)}};
    return {n:o.n,j1:f(o.j1),j5:f(o.j5),j20:f(o.j20),der:L.length?L[L.length-1].iso:null};
  };
  // La base : n'importe quel jour de la période.
  var base={j1:[],j5:[],j20:[]};
  T.forEach(function(b){var x1=B[b.i+1],x5=B[b.i+5],x20=B[b.i+20];if(x1&&x1.r!=null)base.j1.push(x1.r);if(x5&&b.c>0&&x5.c>0)base.j5.push(x5.c/b.c-1);if(x20&&b.c>0&&x20.c>0)base.j20.push(x20.c/b.c-1)});
  var fb=function(l){return {n:l.length,moy:stmMoy(l),taux:stmPart(l.filter(function(v){return v>0}).length,l.length)}};
  var z=T[T.length-1],enCours=null;
  if(z){var n=0,s0=z.r>0?1:z.r<0?-1:0;for(var j=T.length-1;j>=0;j--){var sj=T[j].r>0?1:T[j].r<0?-1:0;if(sj!==s0||s0===0)break;n++}enCours={s:s0,n:n}}
  return {maxH:maxH,maxB:maxB,enCours:enCours,apresB:resume(apres.b),apresH:resume(apres.h),seuil:seuil,
    baisse:suite(-1),hausse:suite(1),base:{j1:fb(base.j1),j5:fb(base.j5),j20:fb(base.j20)},tauxBase:stmPart(T.filter(function(b){return b.r>0}).length,T.length)};
}

/* ══════════ 12. Les records ══════════ */
function stmRecords(D,P,Mo){
  var T=stmTranche(D,P).filter(function(b){return b.r!=null});
  var tri=T.slice().sort(function(a,b){return b.r-a.r});
  var mois=[];Mo.ans.forEach(function(a){a.mois.forEach(function(x){if(x&&x.ret!=null)mois.push(x)})});
  mois.sort(function(a,b){return b.ret-a.ret});
  // Les années entières d'abord (une année entamée ne fait pas un record, sauf s'il n'y en a pas d'autre).
  var ans=Mo.ans.filter(function(a){return a.ret!=null}),pleines=ans.filter(function(a){return !a.partiel});
  if(pleines.length>=2)ans=pleines;
  ans=ans.slice().sort(function(a,b){return b.ret-a.ret});
  var nA=Math.min(3,Math.floor(ans.length/2)),nM=Math.min(3,Math.floor(mois.length/2));
  // Les semaines (du lundi au vendredi) : la dernière clôture de chaque semaine face à celle d'avant.
  var sem=[],cur=null;
  stmTranche(D,P).forEach(function(b){var l=b.jn-(b.w+6)%7;if(!cur||cur.l!==l){cur={l:l,c:b.c,i1:b.i};sem.push(cur)}else{cur.c=b.c;cur.i1=b.i}});
  sem.forEach(function(x){var C=stmCivil(x.l);x.l=C.y+'-'+stmPad(C.m+1)+'-'+stmPad(C.d)});
  var S=[];sem.forEach(function(x,i){var av=i?sem[i-1]:(P.base?{c:P.base.c}:null);if(av&&av.c>0&&x.c>0)S.push({l:x.l,r:x.c/av.c-1})});
  S.sort(function(a,b){return b.r-a.r});
  var nJ=Math.min(5,Math.floor(tri.length/2)),nS=Math.min(3,Math.floor(S.length/2));
  return {joursH:tri.slice(0,nJ),joursB:tri.slice(tri.length-nJ).reverse(),moisH:mois.slice(0,nM),moisB:mois.slice(mois.length-nM).reverse(),
    anH:ans.slice(0,nA),anB:ans.slice(ans.length-nA).reverse(),semH:S.slice(0,nS),semB:S.slice(S.length-nS).reverse(),
    baisses:stmBaisses(stmTranche(D,P),P.base||stmTranche(D,P)[0],3)};
}

/* ══════════ 13. Les jours particuliers ══════════
   Le premier et le dernier jour de bourse du mois, le troisième vendredi (l'échéance des options, « OPEX » ; les quatre
   sorcières en mars, juin, septembre et décembre), la veille et le lendemain d'un jour férié (un jour de semaine sans
   séance), face à tous les jours. */
function stmSpeciaux(D,P,I){
  var B=D.B,T=stmTranche(D,P),gr={tous:[],prem:[],der:[],opex:[],sorc:[],veille:[],lend:[]};
  var sem=!I||I.sess!=='7j';
  T.forEach(function(b){
    if(b.r==null)return;gr.tous.push(b);
    var av=B[b.i-1],ap=B[b.i+1];
    if(av&&(av.m!==b.m||av.y!==b.y))gr.prem.push(b);
    if(ap&&(ap.m!==b.m||ap.y!==b.y))gr.der.push(b);
    if(b.w===5){var j=+b.iso.slice(8,10);if(j>=15&&j<=21){gr.opex.push(b);if(b.m%3===2)gr.sorc.push(b)}}
    if(sem&&ap&&b.w>=1&&b.w<=5){
      // Le prochain jour de semaine attendu : s'il manque (et que ce n'est pas la fin des données), un jour férié.
      if(ap.jn>b.jn+(b.w===5?3:1))gr.veille.push(b);
    }
    if(sem&&av&&b.w>=1&&b.w<=5&&av.w>=1&&av.w<=5&&b.jn>av.jn+(av.w===5?3:1))gr.lend.push(b);
  });
  var f=function(L){var R=L.map(function(b){return b.r}),A=L.filter(function(b){return b.a!=null}).map(function(b){return b.a});
    return {n:L.length,moy:stmMoy(R),taux:stmPart(R.filter(function(v){return v>0}).length,R.length),ampl:stmMoy(A)}};
  var o={};Object.keys(gr).forEach(function(k){o[k]=f(gr[k])});
  return o;
}

/* ══════════ 14. Les heures (les bougies d'une heure des deux dernières années) ══════════
   L'heure de la place, changements d'heure compris (le décalage lu une fois par jour, heure par heure le jour d'un
   changement). Une séance de Wall Street : 7 tranches d'une heure depuis 9:30 à New York (15:30 à Paris, sauf deux semaines
   par an) ; Francfort et Paris : 9 tranches depuis 9:00 ; ce qui traite presque 24 h sur 24 : les heures de Paris. Pour
   chaque séance (assez complète) : l'heure de son plus haut et de son plus bas ; pour chaque tranche : son amplitude
   moyenne, son mouvement moyen (de son ouverture à sa clôture), la part de ses tranches en hausse ; la première heure face à
   toute la séance. */
var STM_TZF={},STM_TZO={};
function stmFmtTz(tz){return STM_TZF[tz]||(STM_TZF[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}))}
function stmDecLu(ms,tz){
  var p={};stmFmtTz(tz).formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  return Math.round((Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute)-Math.floor(ms/60000)*60000)/60000);
}
function stmDec(ms,tz){
  var j=Math.floor(ms/864e5),k=tz+'|'+j,D=STM_TZO[k];
  if(D==null){var a=stmDecLu(j*864e5,tz),b=stmDecLu(j*864e5+864e5-60000,tz);D=STM_TZO[k]=a===b?a:{}}
  if(typeof D==='number')return D;
  var h=Math.floor(ms/3600e3);return D[h]!=null?D[h]:(D[h]=stmDecLu(h*3600e3,tz));
}
function stmLocal(ms,tz){var d=new Date(ms+stmDec(ms,tz)*60000);return {iso:d.toISOString().slice(0,10),min:d.getUTCHours()*60+d.getUTCMinutes(),w:d.getUTCDay()}}
function stmCreneaux(I){
  if(I.sess==='us')return {tz:'America/New_York',de:570,n:7,pas:60,min:6,lib:['15:30','16:30','17:30','18:30','19:30','20:30','21:30']};
  if(I.sess==='eu')return {tz:'Europe/Paris',de:540,n:9,pas:60,min:8,lib:['9:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00']};
  var L=[];for(var h=0;h<24;h++)L.push(stmPad(h)+':00');
  return {tz:'Europe/Paris',de:0,n:24,pas:60,min:I.sess==='7j'?22:20,lib:L};
}
function stmHeures(HH,I){
  if(!HH||!HH.b||!HH.b.length)return null;
  var C=stmCreneaux(I),par={},jours=[];
  var cr=[];for(var k=0;k<C.n;k++)cr.push({k:k,lib:C.lib[k],n:0,rg:[],mv:[],up:0,hautN:0,basN:0});
  HH.b.forEach(function(x){
    var ms=x[0]*1000,o=x[1],h=x[2],l=x[3],c=x[4];if(!(o>0&&h>0&&l>0&&c>0)||h<l)return;
    var L=stmLocal(ms,C.tz),k=Math.round((L.min-C.de)/C.pas);
    if(C.n===24)k=Math.floor(L.min/60);
    if(k<0||k>=C.n)return;
    var j=par[L.iso];if(!j){j=par[L.iso]={iso:L.iso,w:L.w,b:[]};jours.push(j)}
    j.b.push({k:k,o:o,h:h,l:l,c:c});
  });
  var premiere=[],extreme1=0,nJ=0,haut=[],bas=[];
  jours.forEach(function(j){
    var b=j.b;b.forEach(function(x){var t=cr[x.k];t.n++;t.rg.push((x.h-x.l)/x.o);t.mv.push(x.c/x.o-1);if(x.c>x.o)t.up++});
    if(b.length<C.min)return;
    var H=null,Lb=null;b.forEach(function(x){if(!H||x.h>H.h)H=x;if(!Lb||x.l<Lb.l)Lb=x});
    var rg=H.h-Lb.l;if(!(rg>0))return;
    nJ++;cr[H.k].hautN++;cr[Lb.k].basN++;haut.push(H.k);bas.push(Lb.k);
    var p=b.filter(function(x){return x.k===0})[0];
    if(p&&C.n!==24){premiere.push((p.h-p.l)/rg);if(H.k===0||Lb.k===0)extreme1++}
  });
  cr.forEach(function(t){t.rgMoy=stmMoy(t.rg);t.mvMoy=stmMoy(t.mv);t.taux=stmPart(t.up,t.n);t.haut=stmPart(t.hautN,nJ);t.bas=stmPart(t.basN,nJ);t.ext=stmPart(t.hautN+t.basN,2*nJ);delete t.rg;delete t.mv});
  var vivant=cr.filter(function(t){return t.n>=20});
  var plusAgitee=null,plusCalme=null;vivant.forEach(function(t){if(!plusAgitee||t.rgMoy>plusAgitee.rgMoy)plusAgitee=t;if(!plusCalme||t.rgMoy<plusCalme.rgMoy)plusCalme=t});
  var deb=jours.length?jours[0].iso:null,fin=jours.length?jours[jours.length-1].iso:null;
  return {C:C,cr:cr,nJ:nJ,premiere:stmMoy(premiere),extreme1:stmPart(extreme1,premiere.length),plusAgitee:plusAgitee,plusCalme:plusCalme,deb:deb,fin:fin,
    modeHaut:stmMode(haut,C.n),modeBas:stmMode(bas,C.n)};
}
function stmMode(L,n){var c=new Array(n).fill(0);L.forEach(function(k){c[k]++});var m=0;for(var k=1;k<n;k++)if(c[k]>c[m])m=k;return L.length?{k:m,part:c[m]/L.length}:null}

/* ══════════ 15. Tout, d'un coup ══════════ */
function stmCalcul(D,per,I,HH){
  var P=stmPeriode(D,per),Mo=stmMois(D,P);
  return {P:P,I:I,D:D,bilan:stmBilan(D,P,I),mois:Mo,compliques:stmCompliques(Mo),semestres:stmSemestres(D,P),jours:stmJours(D,P,I),
    nature:stmNature(D,P),ampl:stmAmplitude(D,P,I),gaps:stmGaps(D,P,I),series:stmSeries(D,P),records:stmRecords(D,P,Mo),
    speciaux:stmSpeciaux(D,P,I),heures:HH?stmHeures(HH,I):null};
}
/* Les corrélations des rendements quotidiens de deux marchés, sur les jours où les deux ont traité. */
function stmCorr(Da,Db,P){
  var ra={};Da.B.forEach(function(b){if(b.r!=null&&b.iso>=P.deb)ra[b.iso]=b.r});
  var x=[],y=[];Db.B.forEach(function(b){if(b.r!=null&&b.iso>=P.deb&&ra[b.iso]!=null){x.push(ra[b.iso]);y.push(b.r)}});
  if(x.length<30)return null;
  var mx=stmMoy(x),my=stmMoy(y),sxy=0,sxx=0,syy=0;
  for(var i=0;i<x.length;i++){var dx=x[i]-mx,dy=y[i]-my;sxy+=dx*dy;sxx+=dx*dx;syy+=dy*dy}
  return sxx>0&&syy>0?{r:sxy/Math.sqrt(sxx*syy),n:x.length}:null;
}
/* Le résumé d'un marché pour « Comparer les marchés ». */
function stmResume(D,per,I){
  var P=stmPeriode(D,per),Bi=stmBilan(D,P,I),Na=stmNature(D,P),Mo=stmMois(D,P),A=stmAmplitude(D,P,I);
  var best=null,pire=null;Mo.parM.forEach(function(x){if(x.n<2||x.moy==null)return;if(!best||x.moy>best.moy)best=x;if(!pire||x.moy<pire.moy)pire=x});
  return {I:I,P:P,perf:Bi.perf,cagr:Bi.cagr,vol:Bi.vol,dd:Bi.dd?Bi.dd.dd:null,taux:Bi.taux,ampl:A.moy,dir:Na.part.dir,retr:Na.part.ret,nNat:Na.n,best:best,pire:pire,deb:P.deb};
}
