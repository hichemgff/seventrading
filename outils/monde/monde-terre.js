/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la terre (outils/monde/).
   Un archipel IDENTIQUE pour tous les traders (choix de l'utilisateur : un open world où l'on se croise) :
   au centre Cnossos, autour une île par prop firm du comparateur (rangées par identifiant, donc les mêmes pour
   tout le monde). Une CITÉ ANTIQUE (choix de l'utilisateur : la Grèce antique, l'univers du Minotaure) : Cnossos
   est une ville en étoile (l'agora et le Labyrinthe au centre, deux boulevards circulaires, une avenue vers chaque
   pont, des îlots de palais, un quai sur la mer) ; chaque île a son quartier en damier (des rues de 8 m, des îlots
   de 27 m bordés de trottoirs, le temple de la firme sur sa place), une grande avenue qui mène au pont, et la
   nature autour (plages, collines, la montagne). Les comptes du trader deviennent SES édifices, sur les parcelles.
   Toute la ville est de niveau : jamais rien de bâti sur une pente.
   Unités : le mètre. Mer à y = 0. Le nord est vers −z.
   ══════════════════════════════════════════════════════════════════════ */
var MD_HUB_R=140, MD_ILE_R=110, MD_ANNEAU=465;
// Le damier des îles : pas de 35 m = un îlot de 27 m (trottoirs de 2,5 m compris) + une rue de 8 m.
var MD_PAS=35, MD_ILOT=27, MD_TROT=2.5, MD_RUE=8, MD_QUART=11, MD_TROT_H=.15;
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

/* ── Le plan du monde : la cité, les îles, leurs villes, les ponts. Ne dépend que de la liste des firmes. ── */
function mdPlanMonde(firmes){
  var W={iles:[],ponts:[],passerelles:[],pontons:[]};
  // La Cité du Trésor : une côte régulière (c'est un quai).
  W.hub={id:'_hub',nom:'La Cité du Trésor',x:0,z:0,R:MD_HUB_R,seed:7,hub:true,harm:mdHarm(7,.025)};
  var N=firmes.length||1;
  firmes.forEach(function(f,i){
    var a=-Math.PI/2+i/N*Math.PI*2, seed=mdHash(f.id);
    var il={id:f.id,nom:f.nom,logo:f.logo||'',x:Math.cos(a)*MD_ANNEAU,z:Math.sin(a)*MD_ANNEAU,a:a,R:MD_ILE_R,seed:seed,harm:mdHarm(seed,.065)};
    // La ville regarde la cité ; la montagne se dresse de l'autre côté.
    il.vers=Math.atan2(-il.z,-il.x);
    var am=il.vers+Math.PI+(mdAlea(seed)()-.5)*.9;
    il.mx=il.x+Math.cos(am)*il.R*.76; il.mz=il.z+Math.sin(am)*il.R*.76;
    il.mh=17+mdAlea(seed+1)()*12; il.ms=il.R*.16;
    W.iles.push(il);
  });
  // Les villes : le damier de chaque île, l'étoile de la cité.
  mdUrbanismeHub(W);
  W.iles.forEach(function(il){mdUrbanisme(W,il)});
  // Les grands ponts : du quai de la cité au bout de l'avenue de chaque île (une route à deux voies et ses trottoirs).
  W.iles.forEach(function(il){
    var U=il.urb, dx=Math.cos(il.a), dz=Math.sin(il.a), r0=mdRayonCote(W.hub,il.a)-1.5;
    W.ponts.push({ile:il.id,x0:dx*r0,z0:dz*r0,x1:U.pont.x,z1:U.pont.z,l:12,type:'route',h:3.6,ya:W.hub.urb.placeH,yb:U.placeH});
  });
  // Les passerelles entre voisines : de plage à plage.
  for(var i=0;i<W.iles.length&&W.iles.length>2;i++){
    var A=W.iles[i], B=W.iles[(i+1)%W.iles.length], ab=Math.atan2(B.z-A.z,B.x-A.x);
    var ra=mdRayonCote(A,ab)-5, rb=mdRayonCote(B,ab+Math.PI)-5;
    var d=Math.hypot(B.x-A.x,B.z-A.z);
    if(d-ra-rb<8)continue;
    W.passerelles.push({x0:A.x+Math.cos(ab)*ra,z0:A.z+Math.sin(ab)*ra,x1:B.x-Math.cos(ab)*rb,z1:B.z-Math.sin(ab)*rb,l:3.2,type:'passerelle',h:2.2});
  }
  // Les pontons de la marina : du quai de la cité vers le large, entre deux ponts.
  W.hub.urb.ports.forEach(function(p){W.pontons.push({x0:p.x0,z0:p.z0,x1:p.x1,z1:p.z1,l:3,type:'ponton',h:0,ya:W.hub.urb.placeH,yb:1.1,profil:'ponton'})});
  W.tous=W.ponts.concat(W.passerelles,W.pontons);
  W.tous.forEach(function(p){p.dx=p.x1-p.x0;p.dz=p.z1-p.z0;p.L=Math.hypot(p.dx,p.dz);p.ux=p.dx/p.L;p.uz=p.dz/p.L});
  return W;
}
function mdHarm(seed,amp){var r=mdAlea(seed+99);return [[2,amp*(.4+r()),r()*6.28],[3,amp*(.3+r()*.7),r()*6.28],[5,amp*.35*r(),r()*6.28],[7,amp*.2*r(),r()*6.28]]}
function mdForme(il,th){var r=1;il.harm.forEach(function(h){r+=h[1]*Math.sin(h[0]*th+h[2])});return r}
function mdRayonCote(il,th){return il.R*mdForme(il,th)}

/* La hauteur « naturelle » d'une île (avant la ville). */
function mdHautNat(il,x,z){
  var dx=x-il.x, dz=z-il.z, d=Math.hypot(dx,dz), th=Math.atan2(dz,dx), Rc=il.R*mdForme(il,th), p=d/Rc;
  if(il.hub){
    // La cité : un quai de pierre, à pic sur la mer.
    if(p<1)return il.urb?il.urb.placeH:3.2;
    return Math.max(-14,-4-(p-1)*80);
  }
  if(p>1.6)return -14;
  if(p>=1)return Math.max(-14,.4-(p-1)*24);
  // La plage puis le plateau.
  var h=.4+mdLiss(1,.86,p)*1.6+mdLiss(.9,.62,p)*2.6;
  // Des ondulations douces, plus fortes loin de la ville.
  var nv=mdFbm(x*.025+il.seed%31,z*.025+il.seed%17);
  var loinVille=mdLiss(il.R*.6,il.R*1.02,Math.hypot(x-il.x-Math.cos(il.vers)*il.R*.1,z-il.z-Math.sin(il.vers)*il.R*.1));
  h+=nv*(.5+1.8*loinVille)*mdLiss(1,.8,p);
  // La montagne.
  if(il.mh){var dm=Math.hypot(x-il.mx,z-il.mz)/il.ms;h+=il.mh*Math.exp(-dm*dm*.9)*(1+mdFbm(x*.08,z*.08)*.25)}
  return h;
}
/* La hauteur finale : la nature, puis la ville mise de niveau. Là où deux îles se frôlent (sous l'eau), on garde la
   plus haute des deux. */
function mdHaut(W,x,z){
  var L=mdIlesPres(W,x,z), h=-14;
  for(var i=0;i<L.length;i++)h=Math.max(h,mdHautIle(L[i],x,z));
  return h;
}
function mdHautIle(il,x,z){
  var h=mdHautNat(il,x,z), U=il.urb;if(!U||il.hub)return h;
  // La ville est de niveau ; autour, un talus doux sur 12 m rejoint la nature.
  var d=mdDistVille(U,x,z);
  if(d<12)h+=(U.placeH-h)*mdLiss(12,.5,d);
  return h;
}
function mdIlesPres(W,x,z){
  var out=[];
  if(Math.hypot(x,z)<W.hub.R*1.25)out.push(W.hub);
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
/* Là où l'on peut marcher : la terre au-dessus de la plage mouillée, les trottoirs (15 cm plus haut que la
   chaussée), ou le tablier d'un pont. */
function mdSolMarche(W,x,z){
  var t=mdHaut(W,x,z), p=mdSurPont(W,x,z);
  if(p&&p.y>t-.2)return {y:p.y,pont:true,ok:true};
  var tr=mdTrottoir(W,x,z);
  return {y:t+(tr?MD_TROT_H:0),pont:false,ok:t>.35,trottoir:tr};
}
function mdSurPont(W,x,z){
  for(var i=0;i<W.tous.length;i++){
    var P=W.tous[i], rx=x-P.x0, rz=z-P.z0, s=rx*P.ux+rz*P.uz, o=Math.abs(-rx*P.uz+rz*P.ux);
    if(s<-1||s>P.L+1||o>P.l*.5-.15)continue;
    return {y:mdTablier(W,P,Math.max(0,Math.min(P.L,s))),P:P};
  }
  return null;
}
/* Le tablier : il part de niveau avec la rue, culmine au milieu en une arche douce (6 % de pente au plus), redescend.
   Un ponton de la marina descend du quai par une passerelle puis flotte à fleur d'eau. */
function mdTablier(W,P,s){
  if(P.ya==null||P.yb==null){P.ya=Math.max(.6,mdHaut(W,P.x0,P.z0));P.yb=Math.max(.6,mdHaut(W,P.x1,P.z1))}
  if(P.profil==='ponton')return s<9?P.ya+(P.yb-P.ya)*mdLiss(0,9,s):P.yb;
  var t=s/P.L, base=P.ya+(P.yb-P.ya)*t, bosse=Math.sin(t*Math.PI)*P.h;
  return base+bosse;
}

/* ── Les repères d'une ville en damier : (u, v) le long des axes de l'île (u vers la cité). ── */
function mdLocal(U,x,z){var dx=x-U.ox, dz=z-U.oz;return {u:dx*U.ux+dz*U.uz,v:dx*U.vx+dz*U.vz}}
function mdMonde(U,u,v){return {x:U.ox+U.ux*u+U.vx*v,z:U.oz+U.uz*u+U.vz*v}}
/* Distance d'un point à un rectangle orienté (centre, demi-tailles, axes). */
function mdDistRect(du,dv,hu,hv){var qu=Math.abs(du)-hu, qv=Math.abs(dv)-hv;return Math.hypot(Math.max(qu,0),Math.max(qv,0))+Math.min(Math.max(qu,qv),0)}

/* L'urbanisme d'une île : un damier orienté vers la cité. La place (et la tour de la firme) est l'îlot (0, 0) ;
   on garde les îlots qui tiennent sur le plateau (loin du rivage et de la montagne) et qui se rattachent à la
   place ; les rues bordent les îlots gardés ; une avenue file vers le pont. */
function mdUrbanisme(W,il){
  var T=MD_PAS, h2=MD_ILOT/2;
  var ux=Math.cos(il.vers), uz=Math.sin(il.vers), vx=-uz, vz=ux;
  // L'origine du damier : 10 m vers la cité, et décalée d'un demi-pas pour que l'axe du pont soit une rue.
  var U={type:'grille',ile:il,ux:ux,uz:uz,vx:vx,vz:vz,pas:T,ilots:[],rues:[],noeuds:{},lots:[],ilotsCle:{}};
  U.ox=il.x+ux*il.R*.1+vx*T/2;U.oz=il.z+uz*il.R*.1+vz*T/2;
  U.cx=U.ox;U.cz=U.oz;
  U.placeH=Math.max(3,Math.min(6,Math.round(mdHautNat(il,U.ox,U.oz)*4)/4));
  // Les îlots candidats.
  var ok={}, cle=function(i,j){return i+','+j};
  for(var i=-3;i<=3;i++)for(var j=-3;j<=3;j++){
    if(i===0&&j===0){ok[cle(i,j)]=true;continue}
    var bon=true;
    for(var a=-1;a<=1&&bon;a+=.5)for(var b=-1;b<=1&&bon;b+=.5){
      var q=mdMonde(U,i*T+a*(h2+3),j*T+b*(h2+3));
      var th=Math.atan2(q.z-il.z,q.x-il.x), p=Math.hypot(q.x-il.x,q.z-il.z)/mdRayonCote(il,th), hn=mdHautNat(il,q.x,q.z);
      if(p>.84||hn>U.placeH+3||hn<1.6)bon=false;
    }
    if(bon)ok[cle(i,j)]=true;
  }
  // Seulement les îlots reliés à la place (de proche en proche).
  var vus={'0,0':true}, file=[[0,0]];
  while(file.length){var c=file.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var k=cle(c[0]+d[0],c[1]+d[1]);if(ok[k]&&!vus[k]){vus[k]=true;file.push([c[0]+d[0],c[1]+d[1]])}})}
  Object.keys(vus).forEach(function(k){
    var ij=k.split(',').map(Number), c=mdMonde(U,ij[0]*T,ij[1]*T);
    var B={i:ij[0],j:ij[1],u:ij[0]*T,v:ij[1]*T,x:c.x,z:c.z,place:ij[0]===0&&ij[1]===0,d:Math.hypot(ij[0],ij[1])};
    U.ilots.push(B);U.ilotsCle[k]=B;
  });
  // Les rues : les arêtes du damier dual qui bordent un îlot gardé ; un nœud à chaque croisement.
  var a0=99,a1=-99,b0=99,b1=-99;U.ilots.forEach(function(B){a0=Math.min(a0,B.i);a1=Math.max(a1,B.i);b0=Math.min(b0,B.j);b1=Math.max(b1,B.j)});
  var noeud=function(a,b){var k=a+','+b;if(!U.noeuds[k]){var c=mdMonde(U,(a+.5)*T,(b+.5)*T);U.noeuds[k]={a:a,b:b,u:(a+.5)*T,v:(b+.5)*T,x:c.x,z:c.z,n:0}}U.noeuds[k].n++;return U.noeuds[k]};
  for(var a2=a0-1;a2<=a1;a2++)for(var b2=b0-1;b2<=b1;b2++){
    // Arête le long de u : de (a2, b2) à (a2+1, b2), entre les îlots (a2+1, b2) et (a2+1, b2+1).
    if(U.ilotsCle[cle(a2+1,b2)]||U.ilotsCle[cle(a2+1,b2+1)]){var n0=noeud(a2,b2), n1=noeud(a2+1,b2);U.rues.push({n0:n0,n1:n1,sens:'u',l:MD_RUE})}
    // Arête le long de v : de (a2, b2) à (a2, b2+1), entre les îlots (a2, b2+1) et (a2+1, b2+1).
    if(U.ilotsCle[cle(a2,b2+1)]||U.ilotsCle[cle(a2+1,b2+1)]){var n2=noeud(a2,b2), n3=noeud(a2,b2+1);U.rues.push({n0:n2,n1:n3,sens:'v',l:MD_RUE})}
  }
  // L'avenue du pont : sur l'axe du pont (v = −½ pas), du dernier croisement jusqu'au rivage.
  var thc=il.vers, rc=mdRayonCote(il,thc), fin=mdLocal(U,il.x+ux*(rc-3),il.z+uz*(rc-3));
  var amax=-99;Object.keys(U.noeuds).forEach(function(k){var n=U.noeuds[k];if(n.b===-1&&n.a>amax)amax=n.a});
  var nA=U.noeuds[amax+',-1'];
  if(nA&&fin.u>nA.u+4){
    var pf=mdMonde(U,fin.u,-T/2);
    U.avenue={n0:nA,x1:pf.x,z1:pf.z,u0:nA.u,u1:fin.u,v:-T/2,l:MD_RUE};
    U.pont={x:pf.x,z:pf.z};
  }else{var pp=mdMonde(U,(nA?nA.u:T/2)+4,-T/2);U.pont={x:pp.x,z:pp.z}}
  U.rues.forEach(function(R){R.x0=R.n0.x;R.z0=R.n0.z;R.x1=R.n1.x;R.z1=R.n1.z});
  // Les trottoirs du bord de la ville : une rue qui n'a pas d'îlot d'un côté a quand même son trottoir (2,5 m, à bordure) ;
  // un carrefour sans rue d'un côté est bordé lui aussi, et les angles se referment — jamais une chaussée qui donne sur
  // l'herbe. Rien ne se chevauche (deux dalles au même niveau scintilleraient) : les bandes le long des rues « u » prennent
  // les coins, celles des rues « v » s'arrêtent avant. U.bandes : des rectangles {cu, cv, hu, hv} en (u, v).
  U.bandes=[];var hR=MD_RUE/2, Tr=MD_TROT, pris={}, dirs={};
  var bande=function(u0,u1,v0,v1){if(Math.abs(u1-u0)<.05||Math.abs(v1-v0)<.05)return;U.bandes.push({cu:(u0+u1)/2,cv:(v0+v1)/2,hu:Math.abs(u1-u0)/2,hv:Math.abs(v1-v0)/2})};
  var ici=function(n,du,dv){dirs[n.a+','+n.b+','+du+','+dv]=1};
  U.rues.forEach(function(R){if(R.sens==='u'){ici(R.n0,1,0);ici(R.n1,-1,0)}else{ici(R.n0,0,1);ici(R.n1,0,-1)}});
  // (l'avenue du pont a ses trottoirs, qui prennent les deux angles de son départ)
  if(U.avenue){var nA=U.avenue.n0;ici(nA,1,0);pris[nA.a+','+nA.b+',1,1']=1;pris[nA.a+','+nA.b+',1,-1']=1}
  U.rues.forEach(function(R){if(R.sens!=='u')return;var a=R.n0.a, b=R.n0.b;
    [[a+1,b,-1],[a+1,b+1,1]].forEach(function(c){if(U.ilotsCle[cle(c[0],c[1])])return;
      bande(R.n0.u+hR,R.n1.u-hR,R.n0.v+c[2]*hR,R.n0.v+c[2]*(hR+Tr));pris[a+','+b+',1,'+c[2]]=1;pris[(a+1)+','+b+',-1,'+c[2]]=1})});
  U.rues.forEach(function(R){if(R.sens!=='v')return;var a=R.n0.a, b=R.n0.b;
    [[a,b+1,-1],[a+1,b+1,1]].forEach(function(c){if(U.ilotsCle[cle(c[0],c[1])])return;
      var v0=R.n0.v+hR+(pris[a+','+b+','+c[2]+',1']?Tr:0), v1=R.n1.v-hR-(pris[a+','+(b+1)+','+c[2]+',-1']?Tr:0);
      bande(R.n0.u+c[2]*hR,R.n0.u+c[2]*(hR+Tr),v0,v1);pris[a+','+b+','+c[2]+',1']=1;pris[a+','+(b+1)+','+c[2]+',-1']=1})});
  // Les carrefours du bord : le côté sans rue, et l'angle extérieur quand ses deux côtés sont sans rue.
  Object.keys(U.noeuds).forEach(function(k){var n=U.noeuds[k], sans=function(du,dv){return !dirs[n.a+','+n.b+','+du+','+dv]};
    [[1,0],[-1,0]].forEach(function(d){if(sans(d[0],0))bande(n.u+d[0]*hR,n.u+d[0]*(hR+Tr),n.v-hR,n.v+hR)});
    [[0,1],[0,-1]].forEach(function(d){if(sans(0,d[1]))bande(n.u-hR,n.u+hR,n.v+d[1]*hR,n.v+d[1]*(hR+Tr))});
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(q){if(sans(q[0],0)&&sans(0,q[1])&&!pris[n.a+','+n.b+','+q[0]+','+q[1]])bande(n.u+q[0]*hR,n.u+q[0]*(hR+Tr),n.v+q[1]*hR,n.v+q[1]*(hR+Tr))});
  });
  // Les parcelles : quatre par îlot (11 × 11 m), chacune d'angle (deux façades sur rue, deux murs mitoyens).
  U.ilots.forEach(function(B){
    if(B.place)return;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s,q){
      var cu=B.u+s[0]*MD_QUART/2, cv=B.v+s[1]*MD_QUART/2, c=mdMonde(U,cu,cv);
      // La façade principale : la rue qui mène le plus droit à la place (sinon celle du côté v).
      var faceU=Math.abs(B.u+s[0]*T/2)<=Math.abs(B.v+s[1]*T/2);
      var fu=faceU?s[0]:0, fv=faceU?0:s[1];
      var fx=U.ux*fu+U.vx*fv, fz=U.uz*fu+U.vz*fv, ry=Math.atan2(fx,fz);
      // L'autre rue est à droite (+x local) ou à gauche : x local = (cos ry, −sin ry).
      var ox=faceU?U.vx*s[1]:U.ux*s[0], oz=faceU?U.vz*s[1]:U.uz*s[0], cote=(ox*Math.cos(ry)-oz*Math.sin(ry))>0?1:-1;
      U.lots.push({x:c.x,z:c.z,w:MD_QUART,d:MD_QUART,ry:ry,fx:fx,fz:fz,cote:cote,h:U.placeH+MD_TROT_H,ilot:B,q:q,ring:Math.max(Math.abs(B.i),Math.abs(B.j)),
        a:Math.atan2(c.z-il.z,c.x-il.x),dc:Math.hypot(c.x-U.ox,c.z-U.oz),zone:'ville',ile:il});
    });
  });
  il.urb=U;
}
/* Distance (signée, négative dedans) d'un point à la ville d'une île : îlots, rues, avenue du pont. */
function mdDistVille(U,x,z){
  if(U.type!=='grille')return 99;
  var l=mdLocal(U,x,z), T=U.pas, i=Math.round(l.u/T), j=Math.round(l.v/T), best=99, m=MD_RUE+MD_TROT+1;
  for(var a=i-1;a<=i+1;a++)for(var b=j-1;b<=j+1;b++){
    if(!U.ilotsCle[a+','+b])continue;
    best=Math.min(best,mdDistRect(l.u-a*T,l.v-b*T,MD_ILOT/2+m,MD_ILOT/2+m));
  }
  var A=U.avenue;
  if(A){var cu=(A.u0+A.u1)/2;best=Math.min(best,mdDistRect(l.u-cu,l.v-A.v,(A.u1-A.u0)/2+2,MD_RUE/2+MD_TROT+1))}
  return best;
}
/* Les trottoirs (îlots, place, quais) : 15 cm au-dessus de la chaussée. */
function mdTrottoir(W,x,z){
  var il=mdIleDe(W,x,z);if(!il||!il.urb)return null;var U=il.urb;
  if(U.type==='grille'){
    var l=mdLocal(U,x,z), T=U.pas, i=Math.round(l.u/T), j=Math.round(l.v/T), B=U.ilotsCle[i+','+j];
    if(B&&Math.abs(l.u-i*T)<=MD_ILOT/2&&Math.abs(l.v-j*T)<=MD_ILOT/2)return B;
    if(U.bandes)for(var k=0;k<U.bandes.length;k++){var R=U.bandes[k];if(Math.abs(l.u-R.cu)<=R.hu&&Math.abs(l.v-R.cv)<=R.hv)return R}
    var A=U.avenue;
    if(A&&l.u>=A.u0+MD_RUE/2&&l.u<=A.u1){var o=Math.abs(l.v-A.v);if(o>MD_RUE/2&&o<=MD_RUE/2+MD_TROT)return A}
    return null;
  }
  return mdIlotEtoile(U,x,z);
}
/* La ville en étoile de Cnossos : l'agora (le Labyrinthe au milieu), le boulevard circulaire, une avenue vers chaque
   pont, une rue en anneau, la rue du quai et la promenade au bord de l'eau. Six palais par secteur. */
var MD_ETOILE={place:40,b1:[40,50],b2:[76,84],quai:[108,116],avenue:10};
function mdUrbanismeHub(W){
  var il=W.hub, E=MD_ETOILE, U={type:'etoile',ile:il,cx:0,cz:0,ox:0,oz:0,placeH:3.2,place:E.place,anneaux:[E.b1,E.b2,E.quai],radiales:[],lots:[],secteurs:[],ports:[]};
  var N=W.iles.length||12;
  for(var k=0;k<N;k++)U.radiales.push(-Math.PI/2+k/N*Math.PI*2);
  var dA=Math.PI*2/N;
  U.radiales.forEach(function(a,k){
    var bis=a+dA/2, er=[Math.cos(bis),Math.sin(bis)], et=[-er[1],er[0]];
    U.secteurs.push({k:k,a0:a,a1:a+dA,bis:bis});
    // Un palais : façade avant à rf (vers le centre si dedans, vers le large sinon), profondeur d, largeur w, décalé de s.
    var lot=function(rf,dedans,d,w,s,zone){
      var rc=rf+(dedans?d/2:-d/2), x=er[0]*rc+et[0]*s, z=er[1]*rc+et[1]*s, fx=dedans?-er[0]:er[0], fz=dedans?-er[1]:er[1];
      U.lots.push({x:x,z:z,w:w,d:d,ry:Math.atan2(fx,fz),fx:fx,fz:fz,cote:0,h:U.placeH+MD_TROT_H,secteur:k,ring:rf<80?0:1,a:bis,dc:Math.hypot(x,z),zone:zone,ile:il,quatre:true});
    };
    lot(52.5,true,10,12,0,'coeur');
    lot(73,false,10,18,0,'coeur');
    lot(86.5,true,9,14,-7.5,'faubourg');lot(86.5,true,9,14,7.5,'faubourg');
    lot(104.5,false,9,15,-8.5,'quai');lot(104.5,false,9,15,8.5,'quai');
  });
  // La marina : trois pontons entre deux ponts, au bord du quai.
  [0,1,2].forEach(function(q){
    var a=U.radiales[(q*4+1)%N]+dA/2, r0=mdRayonCote(il,a)-1, c=Math.cos(a), s=Math.sin(a);
    U.ports.push({a:a,r:r0,x0:c*r0,z0:s*r0,x1:c*(r0+34),z1:s*(r0+34)});
  });
  il.urb=U;
}
/* Le trottoir d'un îlot de l'étoile (ou la place, ou la promenade du quai) sous un point. */
function mdIlotEtoile(U,x,z){
  var E=MD_ETOILE, r=Math.hypot(x-U.cx,z-U.cz);
  if(r<E.place)return {place:true};
  // Sur une avenue ? (elles traversent la promenade jusqu'aux ponts)
  for(var k=0;k<U.radiales.length;k++){var b=U.radiales[k], o=Math.abs(-(x)*Math.sin(b)+(z)*Math.cos(b)), s=x*Math.cos(b)+z*Math.sin(b);if(s>0&&o<E.avenue/2)return null}
  if(r>E.quai[1])return {quai:true};
  var dansAnneau=(r>=E.b1[0]&&r<E.b1[1])||(r>=E.b2[0]&&r<E.b2[1])||(r>=E.quai[0]&&r<=E.quai[1]);
  if(dansAnneau)return null;
  return {etoile:true};
}
/* Distance d'un point à la chaussée la plus proche (pour la végétation, le mobilier). */
function mdDistRue(il,x,z){
  var U=il.urb;if(!U)return 99;
  if(U.type==='etoile'){
    var E=MD_ETOILE, r=Math.hypot(x-U.cx,z-U.cz), best=99;
    [E.b1,E.b2,E.quai].forEach(function(A){best=Math.min(best,Math.max(0,Math.max(A[0]-r,r-A[1])))});
    if(r>E.place)U.radiales.forEach(function(b){var s=x*Math.cos(b)+z*Math.sin(b), o=Math.abs(-x*Math.sin(b)+z*Math.cos(b));if(s>0)best=Math.min(best,Math.max(0,o-E.avenue/2))});
    return best;
  }
  var l=mdLocal(U,x,z), T=U.pas, du=Math.abs(l.u-Math.round(l.u/T)*T), dv=Math.abs(l.v-Math.round(l.v/T)*T);
  // Dans le damier, la chaussée est à (½ pas) du centre d'un îlot.
  var bu=Math.abs(du-T/2), bv=Math.abs(dv-T/2), d=Math.max(0,Math.min(bu,bv)-MD_RUE/2);
  if(mdDistVille(U,x,z)>2)d=99;
  var A=U.avenue;if(A&&l.u>A.u0-2&&l.u<A.u1+2)d=Math.min(d,Math.max(0,Math.abs(l.v-A.v)-MD_RUE/2));
  return d;
}

/* ── Les comptes du trader sur les parcelles : les lives et les financés au plus près de la place (du temple de la
   firme), les challenges ensuite, du plus ancien au plus récent. Une île pleine déblaie ses plus vieilles ruines (le
   mémorial de la place les compte). Les parcelles restantes reçoivent les maisons de la cité, ou un square. ── */
function mdPeupler(W,D,firmeDe){
  var parIle={};
  D.liste.forEach(function(c){
    var id=firmeDe(c);
    var il=id&&W.iles.find(function(x){return x.id===id});
    (parIle[il?il.id:'_hub']=parIle[il?il.id:'_hub']||[]).push(c);
  });
  var places=[];W.memoriaux=[];
  [W.hub].concat(W.iles).forEach(function(il){il.nbComptes=0;il.nbDeblaye=0;il.urb.lots.forEach(function(L){L.compte=null})});
  Object.keys(parIle).forEach(function(k){
    var il=k==='_hub'?W.hub:W.iles.find(function(x){return x.id===k}), lots=il.urb.lots.slice();
    var tous=parIle[k], mort=function(c){return c.etat==='blown'};
    // Qui a sa parcelle : les comptes en vie d'abord, puis les validés, puis les ruines les plus récentes.
    var rang=function(c){return mort(c)?2:(c.phase==='challenge'&&c.etat==='passed')?1:0};
    var tri=tous.slice().sort(function(a,b){return rang(a)-rang(b)||String(b.crameLe||b.ne||'').localeCompare(String(a.crameLe||a.ne||''))});
    var garde=tri.slice(0,lots.length), deblaye=tri.slice(lots.length);
    var cs=garde.sort(function(a,b){
      var ra=a.live?0:a.phase==='funded'?(mort(a)?3:1):(mort(a)?4:2), rb=b.live?0:b.phase==='funded'?(mort(b)?3:1):(mort(b)?4:2);
      return ra-rb||String(a.ne||'').localeCompare(String(b.ne||''))||a.i-b.i;
    });
    // Du plus près de la place au plus loin (dans la cité : le cœur, puis le faubourg, puis le quai).
    lots.sort(function(a,b){return a.ring-b.ring||a.dc-b.dc||a.a-b.a});
    cs.forEach(function(c,i){if(lots[i]){lots[i].compte=c;places.push({c:c,lot:lots[i],ile:il})}});
    il.nbComptes=tous.length;il.nbDeblaye=deblaye.length;
    var tombes=tous.filter(mort).length;
    if(tombes)W.memoriaux.push({ile:il,n:tombes,deblaye:deblaye.length});
  });
  return places;
}
