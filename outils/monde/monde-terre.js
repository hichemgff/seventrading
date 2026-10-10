/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la terre (outils/monde/).
   Un archipel IDENTIQUE pour tous les traders (choix de l'utilisateur : un open world où l'on se croise) :
   au centre la Cité du Trésor, autour une île par prop firm du comparateur (rangées par identifiant, donc
   les mêmes pour tout le monde), reliées à la cité par de grands ponts de pierre et entre voisines par des
   passerelles de bois. Les comptes du trader deviennent SES bâtiments, posés sur les parcelles de l'île de
   leur firme — les fondations reposent toujours sur un sol aplani (plus rien de bâti sur une pente).
   Unités : le mètre. Mer à y = 0.
   ══════════════════════════════════════════════════════════════════════ */
var MD_HUB_R=130, MD_ILE_R=80, MD_ANNEAU=345;
function mdHash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mdAlea(seed){var t=seed>>>0;return function(){t=(t+0x6D2B79F5)>>>0;var r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return ((r^r>>>14)>>>0)/4294967296}}
function mdLiss(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function mdHash2(x,y){var s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function mdBruit(x,y){
  var xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  var a=mdHash2(xi,yi), b=mdHash2(xi+1,yi), c=mdHash2(xi,yi+1), d=mdHash2(xi+1,yi+1);
  return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1;
}
function mdFbm(x,y){return mdBruit(x,y)*.6+mdBruit(x*2.1+7,y*2.1+3)*.28+mdBruit(x*4.3+1,y*4.3+9)*.12}

/* ── Le plan du monde : la cité, les îles, les ponts. Ne dépend que de la liste des firmes. ── */
function mdPlanMonde(firmes){
  var W={iles:[],ponts:[],passerelles:[]};
  // La Cité du Trésor.
  W.hub={id:'_hub',nom:'La Cité du Trésor',x:0,z:0,R:MD_HUB_R,seed:7,hub:true,harm:mdHarm(7,.05)};
  var N=firmes.length||1;
  firmes.forEach(function(f,i){
    var a=-Math.PI/2+i/N*Math.PI*2, seed=mdHash(f.id);
    var il={id:f.id,nom:f.nom,logo:f.logo||'',x:Math.cos(a)*MD_ANNEAU,z:Math.sin(a)*MD_ANNEAU,a:a,R:MD_ILE_R,seed:seed,harm:mdHarm(seed,.09)};
    // La ville regarde la cité ; la montagne se dresse de l'autre côté.
    il.vers=Math.atan2(-il.z,-il.x);
    il.tx=il.x+Math.cos(il.vers)*il.R*.1; il.tz=il.z+Math.sin(il.vers)*il.R*.1;
    var am=il.vers+Math.PI+(mdAlea(seed)()-.5)*.9;
    il.mx=il.x+Math.cos(am)*il.R*.74; il.mz=il.z+Math.sin(am)*il.R*.74;
    il.mh=17+mdAlea(seed+1)()*12; il.ms=il.R*.17;
    W.iles.push(il);
  });
  // Les grands ponts : du rivage de la cité au rivage de chaque île.
  W.iles.forEach(function(il){
    var dx=Math.cos(il.a), dz=Math.sin(il.a);
    var r0=mdRayonCote(W.hub,il.a)-4, r1=MD_ANNEAU-mdRayonCote(il,il.a+Math.PI)+4;
    W.ponts.push({ile:il.id,x0:dx*r0,z0:dz*r0,x1:dx*r1,z1:dz*r1,l:3.4,type:'pierre',h:4.6});
  });
  // Les passerelles de bois entre voisines.
  for(var i=0;i<W.iles.length&&W.iles.length>2;i++){
    var A=W.iles[i], B=W.iles[(i+1)%W.iles.length], ab=Math.atan2(B.z-A.z,B.x-A.x);
    var ra=mdRayonCote(A,ab)-4, rb=mdRayonCote(B,ab+Math.PI)-4;
    var d=Math.hypot(B.x-A.x,B.z-A.z);
    if(d-ra-rb<6)continue;
    W.passerelles.push({x0:A.x+Math.cos(ab)*ra,z0:A.z+Math.sin(ab)*ra,x1:B.x-Math.cos(ab)*rb,z1:B.z-Math.sin(ab)*rb,l:2.2,type:'bois',h:2.6});
  }
  W.tous=W.ponts.concat(W.passerelles);
  W.tous.forEach(function(p){p.dx=p.x1-p.x0;p.dz=p.z1-p.z0;p.L=Math.hypot(p.dx,p.dz);p.ux=p.dx/p.L;p.uz=p.dz/p.L});
  // Les parcelles et les rues de chaque île (et du faubourg de la cité).
  W.iles.forEach(function(il){mdUrbanisme(W,il)});
  mdUrbanismeHub(W);
  return W;
}
function mdHarm(seed,amp){var r=mdAlea(seed+99);return [[2,amp*(.4+r()),r()*6.28],[3,amp*(.3+r()*.7),r()*6.28],[5,amp*.35*r(),r()*6.28],[7,amp*.2*r(),r()*6.28]]}
function mdForme(il,th){var r=1;il.harm.forEach(function(h){r+=h[1]*Math.sin(h[0]*th+h[2])});return r}
function mdRayonCote(il,th){return il.R*mdForme(il,th)}

/* La hauteur « naturelle » d'une île (avant urbanisme). */
function mdHautNat(il,x,z){
  var dx=x-il.x, dz=z-il.z, d=Math.hypot(dx,dz), th=Math.atan2(dz,dx), Rc=il.R*mdForme(il,th), p=d/Rc;
  if(p>1.6)return -14;
  if(p>=1)return Math.max(-14,.4-(p-1)*24);
  // La plage puis le plateau.
  var h=.4+mdLiss(1,.86,p)*1.6+mdLiss(.9,.62,p)*(il.hub?1.4:2.6);
  // Des ondulations douces, plus fortes loin de la ville.
  var nv=mdFbm(x*.025+il.seed%31,z*.025+il.seed%17);
  var loinVille=il.hub?.25:mdLiss(il.R*.66,il.R*1.02,Math.hypot(x-il.tx,z-il.tz));
  h+=nv*(.5+1.6*loinVille)*mdLiss(1,.8,p);
  // La montagne.
  if(il.mh){var dm=Math.hypot(x-il.mx,z-il.mz)/il.ms;h+=il.mh*Math.exp(-dm*dm*.9)*(1+mdFbm(x*.08,z*.08)*.25)}
  return h;
}
/* La hauteur finale : la nature, puis la place et les parcelles aplanies. Là où deux îles se frôlent (sous l'eau),
   on garde la plus haute des deux. */
function mdHaut(W,x,z){
  var L=mdIlesPres(W,x,z), h=-14;
  for(var i=0;i<L.length;i++)h=Math.max(h,mdHautIle(L[i],x,z));
  return h;
}
function mdHautIle(il,x,z){
  var h=mdHautNat(il,x,z), U=il.urb;if(!U)return h;
  var dc=Math.hypot(x-U.cx,z-U.cz);
  if(dc<U.place+8)h+=(U.placeH-h)*mdLiss(U.place+8,U.place,dc);
  // Chaque point suit la parcelle qui le tient le plus : une voisine ne déforme jamais une fondation.
  var best=0, bh=0;
  for(var i=0;i<U.lots.length;i++){
    var Lo=U.lots[i], d=Math.hypot(x-Lo.x,z-Lo.z);
    if(d<Lo.r+6){var w=mdLiss(Lo.r+6,Lo.r+.8,d);if(w>best){best=w;bh=Lo.h}}
  }
  if(best>0)h+=(bh-h)*best;
  return h;
}
function mdIlesPres(W,x,z){
  var out=[];
  if(Math.hypot(x,z)<W.hub.R*1.6)out.push(W.hub);
  var a=Math.atan2(z,x), N=W.iles.length, k=Math.round(((a+Math.PI/2)/(Math.PI*2))*N);
  for(var j=-1;j<=1;j++){var il=W.iles[((k+j)%N+N)%N];if(il&&out.indexOf(il)<0&&Math.hypot(x-il.x,z-il.z)<il.R*1.6)out.push(il)}
  return out;
}
/* L'île d'un point : la plus proche, rapportée à sa taille. */
function mdIleDe(W,x,z){
  var L=mdIlesPres(W,x,z), best=null, bd=1e9;
  L.forEach(function(il){var d=Math.hypot(x-il.x,z-il.z)/il.R;if(d<bd){bd=d;best=il}});
  return best;
}
/* Là où l'on peut marcher : la terre au-dessus de la plage mouillée, ou le tablier d'un pont. */
function mdSolMarche(W,x,z){
  var t=mdHaut(W,x,z), p=mdSurPont(W,x,z);
  if(p&&p.y>t-.2)return {y:p.y,pont:true,ok:true};
  return {y:t,pont:false,ok:t>.35};
}
function mdSurPont(W,x,z){
  for(var i=0;i<W.tous.length;i++){
    var P=W.tous[i], rx=x-P.x0, rz=z-P.z0, s=rx*P.ux+rz*P.uz, o=Math.abs(-rx*P.uz+rz*P.ux);
    if(s<-1||s>P.L+1||o>P.l*.5-.15)continue;
    return {y:mdTablier(W,P,Math.max(0,Math.min(P.L,s))),P:P};
  }
  return null;
}
/* Le tablier monte depuis les rives, culmine au milieu (une arche douce), redescend. */
function mdTablier(W,P,s){
  if(!P.ya){P.ya=Math.max(.6,mdHaut(W,P.x0,P.z0));P.yb=Math.max(.6,mdHaut(W,P.x1,P.z1))}
  var t=s/P.L, base=P.ya+(P.yb-P.ya)*t, bosse=Math.sin(t*Math.PI)*P.h;
  return base+bosse;
}

/* ── L'urbanisme d'une île : la place au cœur, une rue en anneau par couronne de parcelles, des rues qui
   rayonnent (dont une vers le pont), et des parcelles le long des anneaux, seulement là où le terrain s'y prête. */
function mdUrbanisme(W,il){
  var U={cx:il.tx,cz:il.tz,place:16.5,anneaux:[],radiales:[],lots:[]};
  U.placeH=Math.max(2.4,mdHautNat(il,U.cx,U.cz));
  var rayons=[[26,7.2,'coeur'],[39,5.5,'ville'],[51,5.2,'frontiere'],[63,5,'frontiere']];
  // Les rues radiales : vers le pont, puis tous les 72°.
  for(var k=0;k<5;k++)U.radiales.push(il.vers+k*Math.PI*2/5);
  var nr=U.radiales.length, sect=Math.PI*2/nr;
  rayons.forEach(function(R,ri){
    var rr=R[0]-R[1]-2.6;
    U.anneaux.push(rr);
    // Secteur par secteur, entre deux rues radiales : autant de parcelles régulières qu'il en tient.
    for(var k=0;k<nr;k++){
      var a0=U.radiales[k], arc=sect*R[0], marge=R[1]+2.8, utile=arc-2*marge;
      var m=Math.max(0,Math.floor((utile+2)/(R[1]*2+2)));
      for(var j=0;j<m;j++){
        var a=a0+(marge+(m>1?j*(utile/(m-1)):utile/2))/R[0], x=U.cx+Math.cos(a)*R[0], z=U.cz+Math.sin(a)*R[0];
        // Pas trop près du rivage, ni sur le flanc de la montagne.
        var th=Math.atan2(z-il.z,x-il.x), p=Math.hypot(x-il.x,z-il.z)/mdRayonCote(il,th);
        if(p>.8)continue;
        var hs=[0,1,2,3,4,5,6,7].map(function(q){var b=q/8*Math.PI*2;return mdHautNat(il,x+Math.cos(b)*R[1],z+Math.sin(b)*R[1])}).concat([mdHautNat(il,x,z)]);
        var mn=Math.min.apply(null,hs), mx=Math.max.apply(null,hs);
        if(mx-mn>2.6||mn<2.2)continue;
        U.lots.push({x:x,z:z,r:R[1],h:Math.round((hs.reduce(function(s,v){return s+v},0)/hs.length)*4)/4,rot:a+Math.PI,ring:ri,zone:R[2],a:a});
      }
    }
  });
  il.urb=U;
}
/* Le faubourg de la cité : des parcelles pour les comptes dont la firme n'a pas d'île. */
function mdUrbanismeHub(W){
  var il=W.hub, U={cx:0,cz:0,place:34,anneaux:[52,86],radiales:[],lots:[],hub:true};
  U.placeH=3.2;
  W.iles.forEach(function(i){U.radiales.push(i.a)});
  var R=96, n=28;
  for(var j=0;j<n;j++){
    var a=(j+.5)/n*Math.PI*2;
    var surRue=U.radiales.some(function(b){var d=Math.abs(((a-b+Math.PI*3)%(Math.PI*2))-Math.PI);return d*R<9});
    if(surRue)continue;
    var x=Math.cos(a)*R, z=Math.sin(a)*R;
    U.lots.push({x:x,z:z,r:6,h:3.2,rot:a+Math.PI,ring:0,zone:'faubourg',a:a});
  }
  il.urb=U;
}
/* Distance d'un point à une rue de l'île (anneaux et radiales). */
function mdDistRue(il,x,z){
  var U=il.urb;if(!U)return 99;
  var dx=x-U.cx, dz=z-U.cz, d=Math.hypot(dx,dz), a=Math.atan2(dz,dx), best=99;
  U.anneaux.forEach(function(r){best=Math.min(best,Math.abs(d-r))});
  var rmax=(U.anneaux[U.anneaux.length-1]||40)+(U.hub?30:14);
  if(d>U.place-2&&d<rmax)U.radiales.forEach(function(b){var da=Math.abs(((a-b+Math.PI*3)%(Math.PI*2))-Math.PI);best=Math.min(best,Math.sin(Math.min(da,Math.PI/2))*d)});
  return best;
}

/* ── Les comptes du trader sur les parcelles : les lives et les financés au cœur, les challenges en ville
   puis sur la frontière, du plus ancien au plus récent. ── */
function mdPeupler(W,D,firmeDe){
  var parIle={};
  D.liste.forEach(function(c){
    var id=firmeDe(c);
    var il=id&&W.iles.find(function(x){return x.id===id});
    (parIle[il?il.id:'_hub']=parIle[il?il.id:'_hub']||[]).push(c);
  });
  var places=[];W.memoriaux=[];
  Object.keys(parIle).forEach(function(k){
    var il=k==='_hub'?W.hub:W.iles.find(function(x){return x.id===k}), lots=il.urb.lots.slice();
    var tous=parIle[k], mort=function(c){return c.etat==='blown'};
    // Qui a sa parcelle : les comptes en vie d'abord, puis les validés, puis les ruines les plus récentes.
    // Quand l'île est pleine, les plus vieilles ruines sont déblayées (le mémorial de la place les compte).
    var rang=function(c){return mort(c)?2:(c.phase==='challenge'&&c.etat==='passed')?1:0};
    var tri=tous.slice().sort(function(a,b){return rang(a)-rang(b)||String(b.crameLe||b.ne||'').localeCompare(String(a.crameLe||a.ne||''))});
    var garde=tri.slice(0,lots.length), deblaye=tri.slice(lots.length);
    var cs=garde.sort(function(a,b){
      var ra=a.live?0:a.phase==='funded'?(mort(a)?3:1):(mort(a)?4:2), rb=b.live?0:b.phase==='funded'?(mort(b)?3:1):(mort(b)?4:2);
      return ra-rb||String(a.ne||'').localeCompare(String(b.ne||''))||a.i-b.i;
    });
    // Du cœur vers la frontière, et sur chaque anneau en partant du pont.
    lots.sort(function(a,b){return a.ring-b.ring||((a.a-il.vers+Math.PI*4)%(Math.PI*2))-((b.a-il.vers+Math.PI*4)%(Math.PI*2))});
    cs.forEach(function(c,i){if(lots[i])places.push({c:c,lot:lots[i],ile:il})});
    il.nbComptes=tous.length;il.nbDeblaye=deblaye.length;
    var tombes=tous.filter(mort).length;
    if(tombes)W.memoriaux.push({ile:il,n:tombes,deblaye:deblaye.length});
  });
  return places;
}
