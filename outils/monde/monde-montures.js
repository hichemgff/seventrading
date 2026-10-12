/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — les montures et les chars (outils/monde/). La Grèce antique (choix de l'utilisateur : « on remplacera
   les véhicules par des chevaux, des chars et des bateaux anciens ») : des CHEVAUX que l'on monte et des CHARS que l'on
   mène, attachés à une borne le long des trottoirs, dans la circulation (cavaliers et chars, à droite), le tien, ceux des
   autres. E à côté d'une monture attachée pour monter (ou en selle), ou « Mes montures » pour appeler la tienne (débloquées
   par les faits du trader, comme les skins) ; Z / S pour presser et retenir (puis reculer), Q / D tourner, Espace pour
   s'arrêter net, Maj pour lâcher la bride ; E pour descendre. Le cheval (3d/ville/cheval.glb, « Horse » de Nicole Harris,
   CC BY 4.0 : crédits obligatoires, dans 3d/ville/LICENCE.txt et le panneau « Les commandes ») est animé par le jeu : le
   pas, le trot, le galop et la course ventre à terre, l'arrêt (il respire, chasse les mouches de la queue, repose un
   postérieur) sont calculés une fois sur son squelette au chargement, puis cuits dans une texture (une ligne par pose) :
   tous les chevaux du monde sont dessinés en instances, deux appels de dessin (près et loin), chacun à sa pose, sa robe
   (bai, alezan, noir, gris pommelé, isabelle, blanc, pie) et son tapis de selle. Les chars (bige, char de course, char de
   guerre, quadrige, char d'apparat) sont faits en code (caisse, roues à rayons, timon, joug) et tirés par leurs chevaux.
   Les autres traders voient ta monture : « v:<modèle>.<couleur>.<vitesse> » dans le champ g de monde/{uid} (la règle ne
   change pas).
   ══════════════════════════════════════════════════════════════════════ */
var MDVH=null, MDCH=null;
// Jusqu'où un cheval est dessiné en détail (au-delà, sa version allégée), et un char avec ses détails.
var MDVH_PRES=40;
// Les réglages : vitesse de pointe (m/s), accélération et freinage (m/s²), braquage (rad), adhérence (g), recul de la
// caméra (m), recul maximal (m/s). Un cheval tourne court (il pivote presque sur place au pas) ; un char tourne large.
var MDVH_DEF={cheval:{vmax:13,acc:3.4,frein:6.5,dmax:.95,adh:.75,cam:5.4,vrev:1.4},char:{vmax:12,acc:2.8,frein:5.5,dmax:.5,adh:.7,cam:8.6,vrev:1.1}};
/* Les montures et les chars, et ce qui les débloque (les faits du trader, mdFaits). robe : celle du cheval (ou de chaque
   cheval d'un char) ; ci : la couleur du tapis (ou de la caisse) par défaut. */
var MDVH_CAT={
  bai:{nom:'Cheval bai',quoi:'Ta première monture',ok:function(){return true},robe:'bai',vmax:12},
  alezan:{nom:'Cheval alezan',quoi:'Ta première monture',ok:function(){return true},robe:'alezan',vmax:12.5},
  bige:{nom:'Bige',quoi:'Le premier pas dans l’empire',ok:function(){return true},char:'bige',robe:'bai',vmax:10.5},
  noir:{nom:'Cheval noir',quoi:'10 séances tradées',ok:function(F){return F.seances>=10},prog:function(F){return [F.seances,10]},robe:'noir',vmax:13.5,acc:3.8},
  course:{nom:'Char de course',quoi:'10 séances tradées',ok:function(F){return F.seances>=10},prog:function(F){return [F.seances,10]},char:'course',robe:'noir',vmax:13,acc:3.3},
  gris:{nom:'Cheval gris pommelé',quoi:'Un challenge validé',ok:function(F){return F.val>=1},prog:function(F){return [F.val,1]},robe:'gris',vmax:14,acc:3.9},
  guerre:{nom:'Char de guerre',quoi:'Un challenge validé',ok:function(F){return F.val>=1},prog:function(F){return [F.val,1]},char:'guerre',robe:'gris',vmax:12,acc:3},
  isabelle:{nom:'Cheval isabelle',quoi:'Un compte financé',ok:function(F){return F.fin>=1},prog:function(F){return [F.fin,1]},robe:'isabelle',vmax:14.5,acc:4.1},
  quadrige:{nom:'Quadrige',quoi:'Un compte financé',ok:function(F){return F.fin>=1},prog:function(F){return [F.fin,1]},char:'quadrige',robe:'alezan',vmax:14,acc:3.6},
  blanc:{nom:'Cheval blanc',quoi:'Ton premier payout',ok:function(F){return F.nbPay>=1},prog:function(F){return [F.nbPay,1]},robe:'blanc',vmax:15.5,acc:4.4},
  pie:{nom:'Cheval pie',quoi:'5 journées vertes d’affilée',ok:function(F){return F.serie>=5},prog:function(F){return [F.serie,5]},robe:'pie',vmax:14.5,acc:4.2},
  apparat:{nom:'Char d’apparat',quoi:'5 payouts',ok:function(F){return F.nbPay>=5},prog:function(F){return [F.nbPay,5]},char:'apparat',robe:'blanc',vmax:14.5,acc:3.8},
  pegase:{nom:'Pégase',quoi:'Un compte en live',ok:function(F){return F.live>=1},prog:function(F){return [F.live,1]},robe:'pegase',ailes:true,vmax:18,acc:5.2,adh:.95}
};
function mdvhC(id){var V=MDVH&&MDVH[id], c=MDVH_CAT[id]||{}, d=MDVH_DEF[V&&V.cat==='char'?'char':'cheval'], o={};for(var k in d)o[k]=d[k];for(var k2 in c)o[k2]=c[k2];o.nom=o.nom||id;return o}

/* ── Les robes (couleurs linéaires) : le corps, les crins et les membres (les « extrémités »), pie (des taches blanches),
   pommelé (des pommelures). La texture du modèle donne le modelé ; on la recolore dans le shader. ── */
var MDCH_ROBES={
  bai:{b:[.30,.125,.05],p:[.022,.016,.013]},
  alezan:{b:[.42,.16,.055],p:[.33,.13,.045]},
  noir:{b:[.028,.026,.026],p:[.011,.01,.01]},
  gris:{b:[.47,.47,.46],p:[.13,.13,.13],pom:1},
  isabelle:{b:[.47,.33,.16],p:[.026,.018,.014]},
  blanc:{b:[.74,.73,.7],p:[.55,.54,.52]},
  pie:{b:[.30,.125,.05],p:[.022,.016,.013],pie:1},
  pegase:{b:[.86,.86,.84],p:[.78,.78,.76]}
};
// Les tapis de selle et les caisses des chars : les teintures de l'Antiquité (pourpre de Tyr, garance, indigo, safran,
// vert de cuivre, noir, lin écru, ocre).
var MDCH_TAPIS=[0x5B1F4A,0x9A2A22,0x2A3E6E,0xC8902E,0x3E5B3A,0x1E1C1A,0xE0D6C0,0xA0602E];
var MDCH_TC=[];function mdvhCouleur(i){if(!MDCH_TC.length)MDCH_TAPIS.forEach(function(h){MDCH_TC.push(new THREE.Color(h).convertSRGBToLinear())});return MDCH_TC[Math.max(0,i||0)%MDCH_TC.length]}

/* ══ Le cheval : charger, normaliser, animer sur le squelette, cuire les poses ══ */
function mdChevalCharger(){
  if(mdChevalCharger.p)return mdChevalCharger.p;
  var T=THREE;
  mdChevalCharger.p=mdPersosScripts().then(function(){
    var L=new T.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    return new Promise(function(ok,ko){L.load(MDV_URL+'cheval.glb',ok,undefined,ko)});
  }).then(function(g){MDCH=mdchCuire(g);return MDCH}).catch(function(e){mdChevalCharger.p=null;throw e});
  return mdChevalCharger.p;
}
/* Les allures : durée du cycle (s), part du cycle où le sabot porte (D), décalage de chaque membre (avant gauche, avant
   droit, arrière gauche, arrière droit), amplitudes (rad) — épaule / hanche, coude, genou, boulet, grasset, jarret —,
   tangage du corps, hochement de l'encolure, port de la queue ; n = poses cuites par cycle. */
var MDCH_ALLURES={
  pas:{T:.98,D:.63,ph:[.25,.75,0,.5],Af:.29,Ah:.27,E:.24,K:1.1,Pf:1,S:.44,H:.78,Ph:.88,tg:.012,nod:.06,nodN:2,queue:.05,n:32},
  trot:{T:.68,D:.44,ph:[0,.5,.5,0],Af:.39,Ah:.36,E:.36,K:1.6,Pf:1.3,S:.64,H:1.08,Ph:1.12,tg:.018,nod:.035,nodN:2,queue:.12,n:24},
  galop:{T:.56,D:.38,ph:[.42,.52,0,.1],Af:.46,Ah:.44,E:.46,K:1.8,Pf:1.45,S:.78,H:1.18,Ph:1.25,tg:.07,nod:.12,nodN:1,queue:.3,n:22},
  course:{T:.46,D:.31,ph:[.44,.56,0,.12],Af:.54,Ah:.52,E:.56,K:1.95,Pf:1.6,S:.9,H:1.28,Ph:1.35,tg:.09,nod:.15,nodN:1,queue:.42,n:20}
};
var MDCH_ARRET_N=48, MDCH_ARRET_T=4;
// Les seuils (m/s) d'une allure à l'autre : on passe au trot dès 2 m/s, au galop dès 5, ventre à terre dès 9,5.
var MDCH_SEUILS=[[.12,'pas'],[2,'trot'],[5,'galop'],[9.5,'course']];
function mdchCuire(g){
  var T=THREE, sc=g.scene;sc.updateMatrixWorld(true);
  var mP=null, mL=null;sc.traverse(function(o){if(o.isSkinnedMesh){if(/loin/.test(o.name))mL=o;else mP=o}});
  if(!mP)throw new Error('cheval : pas de maillage');
  var sk=mP.skeleton, os=sk.bones, nb=os.length, ix={};os.forEach(function(b,i){ix[b.name]=i});
  var os_=function(n){var i=ix[n];if(i==null){for(var k in ix)if(k.indexOf(n)===0){i=ix[k];break}}return i};
  var q0=os.map(function(b){return b.quaternion.clone()}), p0=os.map(function(b){return b.position.clone()});
  var qW=os.map(function(b){return b.getWorldQuaternion(new T.Quaternion())});
  // L'axe du monde (latéral X, vertical Y, longitudinal Z) dans le repère de chaque os, au repos.
  var axe=function(v){return os.map(function(b,i){return v.clone().applyQuaternion(qW[i].clone().invert()).normalize()})};
  var aX=axe(new T.Vector3(1,0,0)), aY=axe(new T.Vector3(0,1,0)), aZ=axe(new T.Vector3(0,0,1));
  var pW=function(i){return os[i].getWorldPosition(new T.Vector3())};
  // Les sommets au repos (dans le monde du modèle) : le sol, la hauteur du dos.
  var pos=mP.geometry.attributes.position, v=new T.Vector3(), N=pos.count, rest=new Float32Array(N*3), ymin=1e9;
  for(var i=0;i<N;i++){mP.boneTransform(i,v);v.applyMatrix4(mP.matrixWorld);rest[i*3]=v.x;rest[i*3+1]=v.y;rest[i*3+2]=v.z;if(v.y<ymin)ymin=v.y}
  var iS=os_('Soine'), iC=os_('Chest'), zS=pW(iS).z, yDos=-1e9;
  for(var j=0;j<N;j++)if(Math.abs(rest[j*3+2]-zS)<12&&Math.abs(rest[j*3])<10)yDos=Math.max(yDos,rest[j*3+1]);
  // Les quatre membres (avant gauche, avant droit, arrière gauche, arrière droit) : épaule ou hanche, coude ou grasset,
  // genou ou jarret, boulet, sabot.
  var jambes=[['L_F',1],['R_F',1],['L_B',0],['R_B',0]].map(function(q){var p=q[0];
    var ch=[os_(p+'_Leg_0'),os_(p+'_Leg_Top'),os_(p+'_Leg_Bot'),os_(p+'_Hoof_Top'),os_(p+'_Hoof_Bot')];
    return {av:q[1],ch:ch,y0:pW(ch[4]).y-ymin}});
  var zF=(pW(jambes[0].ch[4]).z+pW(jambes[1].ch[4]).z)/2, zH=(pW(jambes[2].ch[4]).z+pW(jambes[3].ch[4]).z)/2, z0=(zF+zH)/2;
  // La normalisation : en mètres (le dos à 1,52 m), le sol à y = 0, le milieu entre les sabots à z = 0.
  var s=1.52/(yDos-ymin), Nm=new T.Matrix4().makeTranslation(0,-ymin*s,-z0*s).multiply(new T.Matrix4().makeScale(s,s,s));
  var Q=new T.Quaternion(), M=new T.Matrix4(), M2=new T.Matrix4();
  var iN=os_('Neck'), iH=os_('Head'), queue=[os_('Tail_04'),os_('Tail_Top'),os_('Tail_Mid'),os_('Tail_End')].filter(function(x){return x!=null});
  var oreilles=[os_('R_Ear_Bot'),os_('L_Ear_Bot')].filter(function(x){return x!=null}), iBu=os_('Butt');
  var rot=function(i,ax,a){if(i==null||!a)return;os[i].quaternion.multiply(Q.setFromAxisAngle(ax[i],a))};
  var repos=function(){for(var k=0;k<nb;k++){os[k].quaternion.copy(q0[k]);os[k].position.copy(p0[k])}};
  // Une jambe à la phase p de sa foulée (0 = le sabot se pose ; D = il se lève).
  var jambe=function(J,A,p){
    var D=A.D, st=p<D, u=st?p/D:(p-D)/(1-D), sw=st?0:Math.sin(Math.PI*u), c=J.ch;
    var amp=J.av?A.Af:A.Ah, th=st?-amp+2*amp*u:amp-2*amp*(.5-.5*Math.cos(Math.PI*u));
    // (au poser, le membre est tendu devant ; il passe sous le corps puis s'étend derrière ; puis il se plie et revient)
    rot(c[0],aX,th);
    if(J.av){rot(c[1],aX,-A.E*sw);rot(c[2],aX,A.K*Math.pow(sw,.8));rot(c[3],aX,A.Pf*sw*(u<.5?1:.6)-(st?.28*A.Pf*Math.sin(Math.PI*u)*.5:0))}
    else{rot(c[1],aX,A.S*sw);rot(c[2],aX,-A.H*sw);rot(c[3],aX,A.Ph*sw*.9-(st?.25*A.Ph*Math.sin(Math.PI*u)*.5:0))}
  };
  var lignes=[], gaits={}, dys=[], pieds=[];
  var cuire=function(){sc.updateMatrixWorld(true);var L=new Float32Array(nb*16);
    for(var k=0;k<nb;k++){M.multiplyMatrices(os[k].matrixWorld,sk.boneInverses[k]).multiply(mP.bindMatrix);M2.multiplyMatrices(Nm,M);L.set(M2.elements,k*16)}
    return L};
  var sabots=function(){return jambes.map(function(J){return (pW(J.ch[4]).y-ymin)*s-J.y0*s})};
  Object.keys(MDCH_ALLURES).forEach(function(nom){
    var A=MDCH_ALLURES[nom], d0=lignes.length, dy=[], zs=[];
    for(var f=0;f<A.n;f++){var ph=f/A.n;repos();
      // Le corps : le tangage (le galop berce), l'encolure qui hoche, la queue qui suit, les oreilles.
      rot(iC,aX,A.tg*Math.sin(Math.PI*2*ph+.6));
      rot(iN,aX,A.nod*Math.sin(Math.PI*2*A.nodN*ph+1.2));rot(iH,aX,-A.nod*.6*Math.sin(Math.PI*2*A.nodN*ph+1.2));
      queue.forEach(function(q,k){rot(q,aX,-A.queue*(k===0?1:.4));rot(q,aY,.06*Math.sin(Math.PI*2*ph-k*.7))});
      jambes.forEach(function(J,k){jambe(J,A,(ph+A.ph[k])%1)});
      sc.updateMatrixWorld(true);
      // Le sol : les sabots qui portent touchent terre (le corps monte et descend de lui-même).
      var h=sabots(), por=[];jambes.forEach(function(J,k){if((ph+A.ph[k])%1<A.D)por.push(h[k])});
      dy.push(por.length?-Math.min.apply(null,por):null);
      zs.push(jambes.map(function(J){return pW(J.ch[4]).z*s}));
      lignes.push(cuire());
    }
    // (en l'air, au galop : le corps suit sa course entre deux appuis)
    for(var f2=0;f2<A.n;f2++)if(dy[f2]==null){var a=f2,b=f2;while(dy[(a+A.n)%A.n]==null)a--;while(dy[b%A.n]==null)b++;var ya=dy[(a+A.n)%A.n], yb=dy[b%A.n], t=(f2-a)/(b-a);dy[f2]=ya+(yb-ya)*t+.04*Math.sin(Math.PI*t)}
    for(var f3=0;f3<A.n;f3++){var Lg=lignes[d0+f3];for(var k3=0;k3<nb;k3++)Lg[k3*16+13]+=dy[f3]}
    // La vitesse où les sabots ne glissent pas : ce qu'un sabot qui porte recule, par seconde.
    var rec=0, nr=0;jambes.forEach(function(J,k){for(var f4=0;f4<A.n;f4++){var p1=(f4/A.n+A.ph[k])%1, p2=((f4+1)/A.n+A.ph[k])%1;if(p1<A.D&&p2<A.D&&p2>p1){rec+=zs[f4][k]-zs[(f4+1)%A.n][k];nr++}}});
    gaits[nom]={d:d0,n:A.n,T:A.T,vref:nr?rec/nr*A.n/A.T:1};
  });
  // L'arrêt : il respire, l'encolure se baisse un peu et se relève, la queue chasse les mouches, une oreille pivote, il
  // repose un postérieur (le droit) ; 48 poses sur 4 s.
  var d1=lignes.length;
  for(var f5=0;f5<MDCH_ARRET_N;f5++){var t5=f5/MDCH_ARRET_N, w=Math.PI*2*t5;repos();
    rot(iN,aX,.05+.05*Math.sin(w));rot(iH,aX,-.04*Math.sin(w+.5));
    var fouet=Math.max(0,Math.sin(w*2-1.1)), fy=Math.sin(w*6)*fouet*.42;
    queue.forEach(function(q,k){rot(q,aX,-.03);rot(q,aY,fy*(k===0?.5:1))});
    oreilles.forEach(function(q,k){rot(q,aY,(k?.28:-.18)*Math.max(0,Math.sin(w+k*2.4)))});
    var J=jambes[3];rot(J.ch[3],aX,.55);rot(J.ch[2],aX,-.18);rot(J.ch[0],aX,-.04);
    rot(iBu,aZ,-.02);
    lignes.push(cuire());
  }
  // (posé : chaque sabot à terre, le repos du postérieur compris)
  var dyA=0;sc.updateMatrixWorld(true);dyA=-Math.min.apply(null,sabots().slice(0,3));
  for(var f6=0;f6<MDCH_ARRET_N;f6++){var La=lignes[d1+f6];for(var k6=0;k6<nb;k6++)La[k6*16+13]+=dyA}
  gaits.arret={d:d1,n:MDCH_ARRET_N,T:MDCH_ARRET_T,vref:1};
  repos();sc.updateMatrixWorld(true);
  // La texture des poses : une ligne par pose, quatre texels par os (les colonnes de sa matrice).
  var nF=lignes.length, W=nb*4, data=new Float32Array(W*nF*4);
  lignes.forEach(function(L,f){data.set(L,f*W*4)});
  var tex=new T.DataTexture(data,W,nF,T.RGBAFormat,T.FloatType);tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  // Les points du cavalier au repos (dans le repère du cheval) : la selle, les rênes, les mollets ; l'os qui les porte.
  var pt=function(x,y,z){return new T.Vector3(x,y,z)};
  var zSel=(pW(iS).z*s-z0*s)*.55+(pW(iC).z*s-z0*s)*.45, dos=1.52;
  var geoP=mP.geometry, geoL=mL?mL.geometry:mP.geometry, carte=mP.material.map, nrm=mP.material.normalMap;
  // Les matrices de repos de quelques os (pour suivre un point du corps d'une pose à l'autre).
  repos();sc.updateMatrixWorld(true);var Rinv={};[iS,iC,iH].forEach(function(i){M.multiplyMatrices(os[i].matrixWorld,sk.boneInverses[i]).multiply(mP.bindMatrix);Rinv[i]=new T.Matrix4().multiplyMatrices(Nm,M).invert()});
  var iNo=os_('Nose'), nez=pW(iNo), bouche=pt(0,(nez.y-ymin)*s-.1,(nez.z-z0)*s-.04);
  // Le tapis de selle : la peau du dos et des flancs, décollée d'un centimètre, qui suit le corps (les mêmes os) ; sa
  // bordure, la sangle de cuir qui fait le tour du ventre.
  var geoT=mdchTapis(geoP,rest,ymin,z0,s,zSel);
  return {nb:nb,tex:tex,data:data,W:W,nF:nF,gaits:gaits,s:s,N:Nm,iS:iS,iC:iC,iN:iN,iH:iH,geoP:geoP,geoL:geoL,geoT:geoT,carte:carte,nrm:nrm,Rinv:Rinv,
    siege:pt(0,dos+.02,zSel),renes:pt(0,dos+.2,zSel+.5),mollet:pt(.33,dos-.62,zSel+.08),bouche:bouche,
    L:((nez.z-z0)*s-(pW(queue[0]).z-z0)*s)+.25,z0:z0,ymin:ymin,
    tete:(nez.z-z0)*s,croupe:(pW(queue[0]).z-z0)*s,garrot:(pW(iC).z-z0)*s,
    emp:(zF-zH)*s};
}
/* Le tapis de selle : les triangles de la peau sur le dos (entre le garrot et les reins) et ceux d'une bande autour du
   ventre (la sangle), copiés et décollés le long de leur normale ; leur place au repos (aTz : z et hauteur, en mètres) dit
   au shader ce qui est l'étoffe, sa bordure et la sangle, et ce qui ne l'est pas (des bords nets, quelle que soit la
   taille des triangles). */
var MDCH_TAPIS_Z=null;
function mdchTapis(geo,rest,ymin,z0,s,zSel){
  var T=THREE, P=geo.attributes.position, Nn=geo.attributes.normal, I=geo.index, SI=geo.attributes.skinIndex, SW=geo.attributes.skinWeight;
  var yN=function(i){return (rest[i*3+1]-ymin)*s}, zN=function(i){return (rest[i*3+2]-z0)*s};
  var Z=MDCH_TAPIS_Z={c0:zSel-.3,c1:zSel+.24,bas:1.18,g:zSel+.1,gl:.035};
  var pres=function(i){var y=yN(i), z=zN(i);return (z>Z.c0-.12&&z<Z.c1+.12&&y>Z.bas-.12)||(Math.abs(z-Z.g)<Z.gl+.1&&y>.7)};
  var pos=[], nor=[], si=[], sw=[], tz=[], n=I?I.count:P.count, d=.016/s;
  for(var k=0;k<n;k+=3){var a=I?I.getX(k):k, b=I?I.getX(k+1):k+1, c=I?I.getX(k+2):k+2;
    if(!pres(a)&&!pres(b)&&!pres(c))continue;
    [a,b,c].forEach(function(i){var nx=Nn.getX(i), ny=Nn.getY(i), nz=Nn.getZ(i);
      pos.push(P.getX(i)+nx*d,P.getY(i)+ny*d,P.getZ(i)+nz*d);nor.push(nx,ny,nz);si.push(SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i));sw.push(SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i));tz.push(zN(i),yN(i))})}
  var g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('skinIndex',new T.Float32BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setAttribute('aTz',new T.Float32BufferAttribute(tz,2));
  return g;
}
/* La pose (ligne de la texture) d'un cheval et sa matrice d'un os (dans le repère du cheval) pour y poser le cavalier. */
function mdchOs(f,i,out){var C=MDCH, o=f*C.W*4+i*16;return (out||new THREE.Matrix4()).fromArray(C.data,o)}
/* L'allure d'un cheval selon sa vitesse : l'état {g, ph, g2, ph2, m} avance ; les poses A, B et le mélange sortent dans aa. */
function mdchAvancer(st,v,dt,aa){
  var C=MDCH, av=Math.abs(v), g='arret';
  for(var i=0;i<MDCH_SEUILS.length;i++)if(av>MDCH_SEUILS[i][0]*(st.g===MDCH_SEUILS[i][1]?.85:1))g=MDCH_SEUILS[i][1];
  if(g!==st.g){
    // (revenu à l'allure d'où l'on partait, au milieu du fondu : on rebrousse le fondu ; sinon la foulée continue au même
    // endroit du cycle, et à l'arrêt il reprend son souffle n'importe où)
    if(st.m>0&&st.g2===g){var g0=st.g, p0=st.ph;st.g=st.g2;st.ph=st.ph2;st.g2=g0;st.ph2=p0;st.m=1-st.m}
    else{st.g2=st.g;st.ph2=st.ph;st.m=1;if(g==='arret')st.ph=Math.random();else if(st.g==='arret')st.ph=0;st.g=g}
  }
  var G=C.gaits[st.g], k=st.g==='arret'?1:Math.max(.65,Math.min(1.8,av/G.vref));if(v<0&&st.g!=='arret')k=-k;
  st.ph=((st.ph+dt*k/G.T)%1+1)%1;
  if(st.m>0){st.m=Math.max(0,st.m-dt/.28);var G2=C.gaits[st.g2];st.ph2=((st.ph2+dt/G2.T*(st.g2==='arret'?1:k))%1+1)%1}
  var x=st.ph*G.n, f0=Math.floor(x)%G.n;
  if(st.m>0){var G3=C.gaits[st.g2];aa[0]=G.d+Math.round(x)%G.n;aa[1]=G3.d+Math.round(st.ph2*G3.n)%G3.n;aa[2]=st.m}
  else{aa[0]=G.d+f0;aa[1]=G.d+(f0+1)%G.n;aa[2]=x-Math.floor(x)}
  return aa;
}
function mdchEtat(){return {g:'arret',ph:Math.random(),g2:'arret',ph2:0,m:0}}

/* ── La matière du cheval : la peau cuite (les poses dans la texture), la robe recolorée, la pommelure, les taches. ── */
var MDCH_PEAU=[
  'attribute vec3 aAnim;attribute vec3 aRb;attribute vec3 aRp;attribute vec2 aRx;',
  'uniform sampler2D uOs;uniform vec2 uOsT;',
  'varying vec3 vRb;varying vec3 vRp;varying vec2 vRx;varying vec3 vPl;',
  'mat4 mdchO(float i,float f){float x=(i*4.+.5)/uOsT.x, y=(f+.5)/uOsT.y, dx=1./uOsT.x;return mat4(texture2D(uOs,vec2(x,y)),texture2D(uOs,vec2(x+dx,y)),texture2D(uOs,vec2(x+2.*dx,y)),texture2D(uOs,vec2(x+3.*dx,y)));}',
  'mat4 mdchK(float f){return mdchO(skinIndex.x,f)*skinWeight.x+mdchO(skinIndex.y,f)*skinWeight.y+mdchO(skinIndex.z,f)*skinWeight.z+mdchO(skinIndex.w,f)*skinWeight.w;}'].join('\n');
function mdchPatch(sh,depth){
  var C=MDCH;sh.uniforms.uOs={value:C.tex};sh.uniforms.uOsT={value:new THREE.Vector2(C.W,C.nF)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 skinIndex;attribute vec4 skinWeight;\n'+MDCH_PEAU)
    .replace('#include <skinbase_vertex>','mat4 mdK=mdchK(aAnim.x)*(1.-aAnim.z)+mdchK(aAnim.y)*aAnim.z;vRb=aRb;vRp=aRp;vRx=aRx;vPl=position*.01;')
    .replace('#include <skinning_vertex>','transformed=(mdK*vec4(transformed,1.)).xyz;');
  if(!depth)sh.vertexShader=sh.vertexShader.replace('#include <skinnormal_vertex>','objectNormal=normalize(mat3(mdK)*objectNormal);');
}
var MDCH_ROBE_F=[
  'varying vec3 vRb;varying vec3 vRp;varying vec2 vRx;varying vec3 vPl;',
  'float mdchH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}',
  'float mdchN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mdchH(i),mdchH(i+vec3(1,0,0)),f.x),mix(mdchH(i+vec3(0,1,0)),mdchH(i+vec3(1,1,0)),f.x),f.y),mix(mix(mdchH(i+vec3(0,0,1)),mdchH(i+vec3(1,0,1)),f.x),mix(mdchH(i+vec3(0,1,1)),mdchH(i+vec3(1,1,1)),f.x),f.y),f.z);}'].join('\n');
function mdchMatiere(env,loin){
  var T=THREE, C=MDCH, m=new T.MeshStandardMaterial({map:C.carte,normalMap:loin?null:C.nrm,roughness:.62,metalness:0,envMap:env,envMapIntensity:.9});
  m.onBeforeCompile=function(sh){mdchPatch(sh,false);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+MDCH_ROBE_F)
      .replace('#include <map_fragment>',['#include <map_fragment>',
        '{vec3 c0=diffuseColor.rgb;float L=dot(c0,vec3(.2126,.7152,.0722));float t=smoothstep(.035,.14,L);',
        'float sh=clamp(L/mix(.02,.27,t),.35,1.7);vec3 rb=vRb;',
        // (gris pommelé : des pommelures plus claires sur le corps, plus sombres vers les membres)
        'if(vRx.y>0.){float n=mdchN(vPl*vec3(9.,9.,9.));rb*=mix(1.,.72+.55*smoothstep(.35,.65,n),vRx.y*t);}',
        'vec3 col=mix(vRp,rb,t)*sh;',
        // (pie : de grandes taches blanches, nettes, qui suivent le corps)
        'if(vRx.x>0.){float n=mdchN(vPl*vec3(1.7,1.3,1.7)+vec3(3.1,.7,1.9))*.75+mdchN(vPl*4.)*.25;float w=smoothstep(.57,.61,n)*smoothstep(.2,.32,vPl.y+.25);col=mix(col,vec3(.8,.78,.74)*clamp(sh,.7,1.3),w*vRx.x);}',
        'diffuseColor.rgb=col;}'].join('\n'))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.42,.7,smoothstep(.035,.14,dot(texture2D(map,vUv).rgb,vec3(.2126,.7152,.0722))));');
  };
  m.customProgramCacheKey=function(){return 'mdch-'+(loin?'l':'p')};
  return m;
}
function mdchProfondeur(){
  var T=THREE, m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  m.onBeforeCompile=function(sh){mdchPatch(sh,true)};m.customProgramCacheKey=function(){return 'mdch-ombre'};return m;
}

/* ── Le tapis de selle : l'étoffe teinte et rayée, sa bordure plus sombre, la sangle de cuir. ── */
function mdchTapisMatiere(env){
  var T=THREE, m=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,metalness:0,envMap:env,envMapIntensity:.8,side:T.DoubleSide});
  m.onBeforeCompile=function(sh){mdchPatch(sh,false);
    var Z=MDCH_TAPIS_Z;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aTz;varying vec2 vTz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTz=aTz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRb;varying vec3 vRp;varying vec2 vTz;')
      .replace('#include <map_fragment>',['#include <map_fragment>',
        '{float zc='+((Z.c0+Z.c1)/2).toFixed(4)+', hz='+((Z.c1-Z.c0)/2).toFixed(4)+', yb='+Z.bas.toFixed(4)+';',
        'float dz=hz-abs(vTz.x-zc), dy=vTz.y-yb, cl=step(0.,dz)*step(0.,dy), sa=step(abs(vTz.x-'+Z.g.toFixed(4)+'),'+Z.gl.toFixed(4)+')*step(.72,vTz.y)*(1.-cl);',
        'if(cl+sa<.5)discard;',
        'float bo=cl*(1.-step(.05,min(dz,dy)));',
        // (l'étoffe rayée, sa bordure plus sombre — d'or sur un char d'apparat —, la sangle de cuir)
        'vec3 tis=vRb*(.84+.16*step(.5,fract(vTz.x*9.)));vec3 bor=mix(vRb*.32,vRp,step(.5,vRp.r+vRp.g));',
        'diffuseColor.rgb=sa>.5?vec3(.075,.04,.022):mix(tis,bor,bo);}'].join('\n'));
  };
  m.customProgramCacheKey=function(){return 'mdch-tapis'};return m;
}
/* Les ailes de Pégase : deux grandes ailes blanches levées en arrière du garrot (la silhouette et les plumes dessinées sur
   un canevas puis découpées : le bord d'attaque et son poignet, les rémiges qui s'ouvrent en éventail au bout), un peu
   creusées et cambrées, portées par l'os du garrot. */
function mdchAiles(){
  var T=THREE, C=MDCH, cv=document.createElement('canvas');cv.width=512;cv.height=256;var x=cv.getContext('2d');
  // (x : de l'épaule à la pointe ; y : du bord d'attaque, en haut, au bout des plumes)
  var le=function(u){return u<.42?30-24*Math.sin(Math.PI/2*u/.42):6+34*Math.pow((u-.42)/.58,1.5)};
  var cvt=function(u){return le(u)+58-26*u};
  var X=function(u){return 4+u*496};
  x.clearRect(0,0,512,256);
  // Une plume : son calamus en (x0, y0), sa direction (ang, depuis le bas), sa longueur, sa largeur ; le rachis sombre, les
  // barbes plus claires au bord.
  var plume=function(x0,y0,ang,L,w,c){x.save();x.translate(x0,y0);x.rotate(ang);
    var g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'rgb('+(c-34)+','+(c-38)+','+(c-46)+')');g.addColorStop(.42,'rgb('+c+','+(c-2)+','+(c-7)+')');g.addColorStop(1,'rgb('+(c-22)+','+(c-26)+','+(c-33)+')');
    x.fillStyle=g;x.beginPath();x.moveTo(-w*.4,0);x.lineTo(-w*.5,L*.72);x.quadraticCurveTo(-w*.48,L,w*.08,L);x.quadraticCurveTo(w*.5,L*.96,w*.5,L*.66);x.lineTo(w*.4,0);x.closePath();x.fill();
    x.strokeStyle='rgba(110,100,86,.55)';x.lineWidth=1.3;x.beginPath();x.moveTo(-w*.05,0);x.quadraticCurveTo(-w*.08,L*.5,0,L*.97);x.stroke();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;for(var b=1;b<5;b++){var yb=L*b/5;x.beginPath();x.moveTo(-w*.05,yb-6);x.lineTo(-w*.45,yb);x.moveTo(w*.02,yb-6);x.lineTo(w*.45,yb+2);x.stroke()}
    x.restore()};
  // Les rémiges primaires (au bout de l'aile) : longues, inclinées vers la pointe, écartées comme des doigts.
  for(var k=11;k>=0;k--){var u=.42+.4*k/11, a=-(.15+.75*Math.pow(k/11,1.2)), x0=X(u)-6, y0=cvt(u)-14, L=190+20*Math.sin(Math.PI*Math.min(1,k/9))-k*4;
    L=Math.min(L,(506-x0)/Math.max(.01,-Math.sin(a)),(250-y0)/Math.cos(a));plume(x0,y0,a,L,21-k*.5,246-k)}
  // Les rémiges secondaires (vers l'épaule) : serrées, presque droites, le bout arrondi.
  for(var k2=0;k2<13;k2++){var u2=.02+.44*k2/12;plume(X(u2),cvt(u2)-14,-.08-.1*u2,236-cvt(u2)-8*u2,30,250-k2)}
  // Les couvertures : la partie haute de l'aile, en rangs d'écailles qui se recouvrent.
  x.fillStyle='#F7F4EE';x.beginPath();x.moveTo(X(0),le(0));for(var i=1;i<=40;i++){var u3=i/40;x.lineTo(X(u3),le(u3))}
  x.quadraticCurveTo(X(1)+8,le(1)+14,X(.96),cvt(.96)-8);for(var i2=40;i2>=0;i2--){var u4=i2/40;x.lineTo(X(u4)-4*Math.sin(i2*1.7),cvt(u4)+4*Math.sin(i2*2.3))}x.closePath();x.fill();
  x.save();x.clip();
  for(var r=0;r<5;r++)for(var c2=0;c2<36;c2++){var u5=c2/35, ya=le(u5)+8+r*((cvt(u5)-le(u5))/5), xa=X(u5)+(r%2)*7;
    x.fillStyle='rgba(120,112,98,'+(.1+.05*r)+')';x.beginPath();x.arc(xa,ya+5,9-r*.6,.15*Math.PI,.85*Math.PI);x.lineTo(xa,ya);x.closePath();x.fill()}
  var g1=x.createLinearGradient(0,0,0,90);g1.addColorStop(0,'rgba(255,255,255,.5)');g1.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g1;x.fillRect(0,0,512,90);
  x.restore();
  var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  // La surface : 16 × 6 points ; l'envergure monte en dehors et en arrière (et se relève vers le bout), la corde descend
  // vers l'arrière ; le dessin découpe la silhouette.
  var pos=[], uv=[], idx=[], si=[], sw=[], Ri=C.Rinv[C.iC], v=new T.Vector3(), nu=16, nv=6;
  [-1,1].forEach(function(sg){var o=pos.length/3, ax=new T.Vector3(sg*.72,.6,-.34).normalize(), co=new T.Vector3(0,-.3,-.95).normalize(), nn=new T.Vector3().crossVectors(ax,co).normalize(), r0=new T.Vector3(sg*.16,1.62,C.garrot+.05);
    for(var j=0;j<=nv;j++)for(var i=0;i<=nu;i++){var u=i/nu, w=j/nv, sp=u*1.5, ch=w*1.02, cam=.12*Math.sin(Math.PI*w)*(1-u*.35), rel=.22*u*u;
      v.copy(r0).addScaledVector(ax,sp).addScaledVector(co,ch).addScaledVector(nn,cam*sg);v.y+=rel;v.applyMatrix4(Ri);
      pos.push(v.x,v.y,v.z);uv.push(u,1-w);si.push(C.iC,0,0,0);sw.push(1,0,0,0)}
    for(var j2=0;j2<nv;j2++)for(var i3=0;i3<nu;i3++){var a=o+j2*(nu+1)+i3, b=a+1, c=a+nu+1, d=c+1;idx.push(a,c,b,b,c,d)}});
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new T.Float32BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(idx);g.computeVertexNormals();
  return {g:g,tex:tex};
}

/* ── Les chevaux en instances : près (le modèle complet, avec ombre), loin (allégé), leurs tapis, les ailes de Pégase ;
   chaque image, on les ajoute. ── */
function MdChevaux(scene,env,capP,capL){
  var T=THREE, C=MDCH;this.sc=scene;
  var faire=function(geo,mat,cap,nom,ombre){
    var g=geo.clone();
    var at={aAnim:3,aRb:3,aRp:3,aRx:2}, A={};
    Object.keys(at).forEach(function(k){var a=new T.InstancedBufferAttribute(new Float32Array(cap*at[k]),at[k]);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);A[k]=a});
    var im=new T.InstancedMesh(g,mat,cap);im.count=0;im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    im.castShadow=!!ombre;im.receiveShadow=true;if(ombre)im.customDepthMaterial=mdchProfondeur();im.name='mdch-'+nom;
    scene.add(im);return {im:im,A:A,n:0,cap:cap};
  };
  capP=capP||48;capL=capL||200;
  this.P=faire(C.geoP,mdchMatiere(env,false),capP,'pres',true);this.L=faire(C.geoL,mdchMatiere(env,true),capL,'loin',false);
  this.T=faire(C.geoT,mdchTapisMatiere(env),capP+capL,'tapis',false);
  var A=C.ailes||(C.ailes=mdchAiles()), ma=new T.MeshStandardMaterial({map:A.tex,alphaTest:.5,side:T.DoubleSide,roughness:.7,metalness:0,envMap:env,envMapIntensity:1});
  ma.onBeforeCompile=function(sh){mdchPatch(sh,false)};ma.customProgramCacheKey=function(){return 'mdch-ailes'};
  this.A=faire(A.g,ma,12,'ailes',true);
  this.m=new T.Matrix4();this.q=new T.Quaternion();this.e=new T.Euler(0,0,0,'YXZ');this.v=new T.Vector3();this.u=new T.Vector3(1,1,1);
}
MdChevaux.prototype.debut=function(){this.P.n=0;this.L.n=0;this.T.n=0;this.A.n=0};
MdChevaux.prototype.poser=function(B,aa,R,c){var n=B.n++, A=B.A;B.im.setMatrixAt(n,this.m);A.aAnim.setXYZ(n,aa[0],aa[1],aa[2]);
  if(c){A.aRb.setXYZ(n,c.r,c.g,c.b);A.aRp.setXYZ(n,R.or?1:0,R.or?.62:0,0)}else{A.aRb.setXYZ(n,R.b[0],R.b[1],R.b[2]);A.aRp.setXYZ(n,R.p[0],R.p[1],R.p[2]);A.aRx.setXY(n,R.pie||0,R.pom||0)}};
/* Un cheval : sa place (au sol, entre ses sabots), son cap, tangage et roulis, ses poses (aa), sa robe, près ou loin, son
   tapis (une couleur, ou rien) et ses ailes. Rend sa matrice (pour y asseoir le cavalier), ou null s'il n'y a plus de place. */
MdChevaux.prototype.ajouter=function(x,y,z,ry,tg,rl,aa,robe,pres,tapis,ailes,orne){
  var B=pres?this.P:this.L;if(B.n>=B.cap){if(!pres)return null;B=this.L;if(B.n>=B.cap)return null}
  var R=MDCH_ROBES[robe]||MDCH_ROBES.bai;
  this.e.set(tg||0,ry,rl||0,'YXZ');this.q.setFromEuler(this.e);this.m.compose(this.v.set(x,y,z),this.q,this.u.set(1,1,1));
  this.poser(B,aa,R,null);
  if(tapis&&this.T.n<this.T.cap)this.poser(this.T,aa,{or:!!orne},tapis);
  if(ailes&&this.A.n<this.A.cap)this.poser(this.A,aa,R,null);
  return this.m;
};
MdChevaux.prototype.fin=function(){
  [this.P,this.L,this.T,this.A].forEach(function(B){B.im.count=B.n;B.im.visible=B.n>0;B.im.instanceMatrix.needsUpdate=true;for(var k in B.A){B.A[k].needsUpdate=true;B.A[k].updateRange={offset:0,count:B.n*B.A[k].itemSize}}});
};
/* Un point du corps d'un cheval à sa pose (dans le repère du cheval) : la selle sur le dos, les rênes au garrot, la bouche. */
var MDCH_PT=null;
function mdchPoint(aa,i,p,out){
  var T=THREE, Z=MDCH_PT||(MDCH_PT={a:new T.Matrix4(),b:new T.Matrix4(),v:new T.Vector3(),w:new T.Vector3()});
  mdchOs(aa[0],i,Z.a);mdchOs(aa[1],i,Z.b);
  Z.v.copy(p).applyMatrix4(MDCH.Rinv[i]);Z.w.copy(Z.v).applyMatrix4(Z.b);Z.v.applyMatrix4(Z.a);
  return out.copy(Z.v).lerp(Z.w,aa[2]);
}

/* ══ Les chars : faits en code ══
   Le repère d'un char : au sol, au milieu entre son essieu et les sabots avant de ses chevaux, +z vers l'avant. La caisse
   (plancher à 60 cm, la rambarde en demi-ellipse devant, ouverte derrière), deux roues de 96 cm à six rayons (huit pour le
   char d'apparat) sur l'essieu, le timon qui monte au joug posé sur le garrot des chevaux (deux, ou quatre de front). */
var MDCH_CHARS={
  bige:{n:2,caisse:'bois',coul:1,garni:'bronze',haut:.92},
  course:{n:2,caisse:'bois',coul:1,garni:'bronze',haut:.74,leger:true},
  guerre:{n:2,caisse:'bronze',garni:'bronze',haut:1.02,boucliers:true},
  quadrige:{n:4,caisse:'bois',coul:1,garni:'bronze',haut:.96},
  apparat:{n:4,caisse:'pourpre',garni:'or',haut:1.02,or:true,rayons:8}
};
function mdchCharDims(K){
  var C=MDCH, e=C.emp, zA=-(.42+.3-C.croupe+.1+e/2+e/2)/2, zH=zA+.42+.3-C.croupe+.1+e/2, l=K.n===4?3.4:1.95;
  var xs=K.n===4?[-1.45,-.5,.5,1.45]:[-.5,.5];
  return {E:-2*zA,zA:zA,zH:zH,zY:zH+C.garrot+.02,yY:1.5,xs:xs,l:l,L:(zH+C.tete+.1)-(zA-.46),Rr:.48,voie:1.64};
}
/* Fusionner des pièces (géométrie + matrice) en une seule géométrie (positions, normales, uv). */
function mdchFusion(L){
  var T=THREE, pos=[], nor=[], uv=[];
  L.forEach(function(q){var g=(q.g.index?q.g.toNonIndexed():q.g.clone());g.applyMatrix4(q.m);
    var P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv;
    for(var i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));if(U)uv.push(U.getX(i),U.getY(i));else uv.push(0,0)}});
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  return g;
}
function mdchM(x,y,z,rx,ry,rz,sx,sy,sz){var T=THREE;return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0,'YXZ')),new T.Vector3(sx==null?1:sx,sy==null?sx==null?1:sx:sy,sz==null?sx==null?1:sx:sz))}
/* Un tube le long d'une courbe (le timon, le joug). */
function mdchTube(pts,r){var T=THREE;return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function(p){return new T.Vector3(p[0],p[1],p[2])})),24,r,8,false)}
/* Une coque double face : le dehors et le dedans (le cocher la voit de l'intérieur). */
function mdchCoque(r,h,th0,thL,e){
  var T=THREE, a=new T.CylinderGeometry(r,r,h,18,1,true,th0,thL), b=new T.CylinderGeometry(r-e,r-e,h,18,1,true,th0,thL);
  b=b.toNonIndexed();var P=b.attributes.position, N=b.attributes.normal;
  for(var i=0;i<P.count;i+=3){var x=P.getX(i+1),y=P.getY(i+1),z=P.getZ(i+1);P.setXYZ(i+1,P.getX(i+2),P.getY(i+2),P.getZ(i+2));P.setXYZ(i+2,x,y,z)}
  b.computeVertexNormals();return mdchFusion([{g:a,m:new T.Matrix4()},{g:b,m:new T.Matrix4()}]);
}
function mdchCharGeo(type){
  var T=THREE, K=MDCH_CHARS[type], D=mdchCharDims(K), parts={}, ajout=function(mat,g,m){(parts[mat]=parts[mat]||[]).push({g:g,m:m||new T.Matrix4()})};
  var zA=D.zA, yP=.6, H=K.haut, cais=K.caisse, gar=K.garni;
  // Le plancher, la rambarde de devant (une demi-ellipse), les côtés bas, le bord supérieur garni de métal.
  ajout(cais,new T.BoxGeometry(1.24,.06,.88),mdchM(0,yP,zA-.02));
  ajout(cais,mdchCoque(.62,H,-Math.PI/2,Math.PI,.04),mdchM(0,yP+H/2,zA+.02,0,0,0,1,1,.62));
  [-1,1].forEach(function(sg){ajout(cais,new T.BoxGeometry(.04,H*.58,.44),mdchM(sg*.6,yP+H*.29,zA-.22));
    ajout(gar,new T.CylinderGeometry(.025,.025,H*.58+.06,8),mdchM(sg*.6,yP+H*.29,zA-.44));
    ajout(gar,new T.BoxGeometry(.06,.04,.46),mdchM(sg*.6,yP+H*.58+.02,zA-.22))});
  ajout(gar,new T.TorusGeometry(.62,.03,6,24,Math.PI),mdchM(0,yP+H,zA+.02,Math.PI/2,0,0,1,1,1).multiply(new T.Matrix4().makeScale(1,.62,1)));
  ajout(gar,new T.TorusGeometry(.62,.022,6,24,Math.PI),mdchM(0,yP+.08,zA+.02,Math.PI/2,0,0,1,1,1).multiply(new T.Matrix4().makeScale(1,.62,1)));
  // (le char de course : léger, la caisse en osier tressé ; le char de guerre : ses deux boucliers ronds ; le char
  // d'apparat : un disque solaire d'or devant)
  if(K.boucliers)[-1,1].forEach(function(sg){ajout('bronze',new T.CylinderGeometry(.36,.36,.05,24),mdchM(sg*.66,yP+H*.48,zA-.16,0,0,Math.PI/2));ajout('or',new T.CylinderGeometry(.08,.08,.07,12),mdchM(sg*.69,yP+H*.48,zA-.16,0,0,Math.PI/2))});
  if(K.or){ajout('or',new T.CylinderGeometry(.22,.22,.04,24),mdchM(0,yP+H*.6,zA+.42,Math.PI/2,0,0));for(var r=0;r<12;r++){var a=r/12*Math.PI*2;ajout('or',new T.BoxGeometry(.03,.1,.02),mdchM(Math.cos(a)*.28,yP+H*.6+Math.sin(a)*.28,zA+.43,0,0,a-Math.PI/2))}}
  // L'essieu, le timon, le joug et ses deux fourches par paire de chevaux du milieu.
  ajout(gar,new T.CylinderGeometry(.035,.035,D.voie+.14,8),mdchM(0,D.Rr,zA,0,0,Math.PI/2));
  ajout('bois',mdchTube([[0,.5,zA+.12],[0,.52,zA+.6],[0,.72,(zA+D.zY)/2+.2],[0,1.2,D.zY-.25],[0,D.yY-.02,D.zY+.02],[0,D.yY+.06,D.zY+.2]],.042));
  var xj=.8;
  ajout('bois',mdchTube([[-xj,D.yY+.12,D.zY],[-xj*.5,D.yY+.02,D.zY],[0,D.yY,D.zY],[xj*.5,D.yY+.02,D.zY],[xj,D.yY+.12,D.zY]],.04));
  [-.5,.5].forEach(function(x){[-1,1].forEach(function(sg){ajout(gar,new T.CylinderGeometry(.018,.018,.32,6),mdchM(x+sg*.12,D.yY-.13,D.zY,0,0,sg*.38))})});
  // Les roues : la jante et les rayons de bois, le bandage et le moyeu de métal (centrées sur le moyeu, l'essieu le long de x).
  var nr=K.rayons||6, bois=[], met=[];
  bois.push({g:new T.TorusGeometry(D.Rr-.05,.04,6,32),m:mdchM(0,0,0,0,Math.PI/2,0)});
  for(var i=0;i<nr;i++){var b=i/nr*Math.PI*2;bois.push({g:new T.BoxGeometry(.03,D.Rr-.1,.04),m:mdchM(0,Math.cos(b)*(D.Rr-.05)/2,Math.sin(b)*(D.Rr-.05)/2,b,0,0)})}
  bois.push({g:new T.CylinderGeometry(.075,.075,.26,10),m:mdchM(0,0,0,0,0,Math.PI/2)});
  met.push({g:new T.TorusGeometry(D.Rr-.012,.022,5,32),m:mdchM(0,0,0,0,Math.PI/2,0)});
  [-1,1].forEach(function(sg){met.push({g:new T.CylinderGeometry(.088,.088,.04,10),m:mdchM(sg*.14,0,0,0,0,Math.PI/2)})});
  var corps=Object.keys(parts).map(function(mat){return {mat:mat,geo:mdchFusion(parts[mat]),teinte:!!(K.coul&&mat===cais)}});
  return {K:K,D:D,corps:corps,roue:[{mat:K.leger?'bois':'bois',geo:mdchFusion(bois)},{mat:K.or?'or':gar,geo:mdchFusion(met)}]};
}
/* Les chars en instances : une matière = un dessin pour tous les chars de cette sorte. */
function MdChars(S){
  var T=THREE, M=mdVilleMats(S.env), self=this;this.ty={};
  Object.keys(MDCH_CHARS).forEach(function(t){
    var G=mdchCharGeo(t), cap=t==='quadrige'||t==='apparat'?10:24, e={G:G,n:0,cap:cap,corps:[],roues:[]};
    var faire=function(geo,mat,n,teinte){var im=new T.InstancedMesh(geo,M[mat]||M.bois,n);im.count=0;im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if(teinte||MDV_TEINTE[mat]){im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);im.instanceColor.setUsage(T.DynamicDrawUsage)}
      im.name='mdch-char-'+t+'-'+mat;S.scene.add(im);return {im:im,teinte:!!teinte,n:0}};
    G.corps.forEach(function(c){e.corps.push(faire(c.geo,c.mat,cap,c.teinte))});
    G.roue.forEach(function(c){e.roues.push(faire(c.geo,c.mat,cap*2,false))});
    self.ty[t]=e;
  });
  this.m=new T.Matrix4();this.w=new T.Matrix4();this.r=new T.Matrix4();
}
MdChars.prototype.debut=function(){for(var k in this.ty){var e=this.ty[k];e.n=0;e.roues.forEach(function(w){w.n=0})}};
/* Un char à la matrice m (dans le monde), ses roues tournées de rot, sa caisse peinte de coul. */
MdChars.prototype.ajouter=function(t,m,rot,coul){
  var e=this.ty[t];if(!e||e.n>=e.cap)return false;var n=e.n++, D=e.G.D, self=this;
  e.corps.forEach(function(c){c.im.setMatrixAt(n,m);if(c.im.instanceColor)c.im.setColorAt(n,c.teinte&&coul?coul:MDVH_BLANC())});
  [-1,1].forEach(function(sg){self.w.copy(m).multiply(self.r.makeTranslation(sg*D.voie/2,D.Rr,D.zA)).multiply(self.r.makeRotationX(rot||0));
    e.roues.forEach(function(w){if(w.n<e.cap*2){w.im.setMatrixAt(w.n,self.w);if(w.im.instanceColor)w.im.setColorAt(w.n,MDVH_BLANC());w.n++}})});
  return true;
};
MdChars.prototype.fin=function(){
  for(var k in this.ty){var e=this.ty[k];
    e.corps.forEach(function(c){c.im.count=e.n;c.im.visible=e.n>0;c.im.instanceMatrix.needsUpdate=true;if(c.im.instanceColor)c.im.instanceColor.needsUpdate=true});
    e.roues.forEach(function(w){w.im.count=w.n;w.im.visible=w.n>0;w.im.instanceMatrix.needsUpdate=true;if(w.im.instanceColor)w.im.instanceColor.needsUpdate=true})}
};
var MDVH_B=null;function MDVH_BLANC(){return MDVH_B||(MDVH_B=new THREE.Color(1,1,1))}

/* ══ Charger : le cheval, puis le catalogue des montures (MDVH) ══
   Une monture : cat 'cheval' (montée) ou 'char' (menée) ; L, l, h : longueur, largeur, hauteur ; emp : de l'appui arrière
   (les postérieurs, l'essieu) à l'appui avant (les antérieurs) ; voie ; r : le rayon des roues ; siege : la racine du
   personnage (assis sur le dos, ou debout dans la caisse) ; poignees : ses mains (les rênes) ; pieds : ses chevilles. */
// (dans la pose assise, le bassin est 0,56 m au-dessus de la racine du personnage et 0,31 m derrière elle)
var MDCH_ASSIS={y:.6,z:.31};
function mdVehiculesCharger(){
  if(mdVehiculesCharger.p)return mdVehiculesCharger.p;
  mdVehiculesCharger.p=mdChevalCharger().then(function(C){
    var V={};
    Object.keys(MDVH_CAT).forEach(function(id){var c=MDVH_CAT[id];
      if(c.char){var G=mdchCharDims(MDCH_CHARS[c.char]);
        V[id]={id:id,cat:'char',type:c.char,robe:c.robe,L:G.L,l:G.l,h:1.9,emp:G.E,voie:G.voie,r:G.Rr,D:G,siege:[0,.63,G.zA-.1],poignees:[.17,1.24,G.zA+.34],penche:.12,ci:c.ci!=null?c.ci:1}}
      else V[id]={id:id,cat:'cheval',robe:c.robe,ailes:!!c.ailes,L:C.L,l:.72,h:1.8,emp:C.emp,voie:.3,r:.4,
        siege:[0,C.siege.y-MDCH_ASSIS.y,C.siege.z+MDCH_ASSIS.z],poignees:[.13,C.renes.y,C.renes.z],pieds:[C.mollet.x,C.mollet.y,C.mollet.z],penche:.1,ci:c.ci!=null?c.ci:0};
    });
    MDVH=V;return V;
  }).catch(function(e){mdVehiculesCharger.p=null;throw e});
  return mdVehiculesCharger.p;
}
function mdvhIds(cat){return MDVH?Object.keys(MDVH).filter(function(k){return !cat||MDVH[k].cat===cat}):[]}

/* ══ Le rendu : tous les chevaux et les chars (attachés, de la circulation, le tien, ceux des autres) ══ */
function MdMontures(S){
  var T=THREE;this.S=S;
  this.ch=new MdChevaux(S.scene,S.env,window.matchMedia&&matchMedia('(pointer:coarse)').matches?28:48,220);
  this.ca=new MdChars(S);
  // Les rênes des montures proches : deux traits par cheval, de la bouche aux mains (un seul dessin).
  var n=64, g=new T.BufferGeometry(), p=new Float32Array(n*4*3);g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  this.renes=new T.LineSegments(g,new T.LineBasicMaterial({color:0x2A1A10}));this.renes.frustumCulled=false;this.renes.name='mdch-renes';S.scene.add(this.renes);
  this.rN=0;this.rCap=n;this.aa=[0,0,0];
  this.v=new T.Vector3();this.w=new T.Vector3();this.m=new T.Matrix4();this.mm=new T.Matrix4();this.q=new T.Quaternion();this.e=new T.Euler(0,0,0,'YXZ');this.u=new T.Vector3(1,1,1);
}
MdMontures.prototype.debut=function(){this.ch.debut();this.ca.debut();this.rN=0};
MdMontures.prototype.fin=function(){this.ch.fin();this.ca.fin();var g=this.renes.geometry;g.setDrawRange(0,this.rN*2);g.attributes.position.needsUpdate=true;this.renes.visible=this.rN>0};
/* Une rêne : de a à b (dans le monde). */
MdMontures.prototype.rene=function(a,b){if(this.rN>=this.rCap*2)return;var P=this.renes.geometry.attributes.position.array, i=this.rN*6;P[i]=a.x;P[i+1]=a.y;P[i+2]=a.z;P[i+3]=b.x;P[i+4]=b.y;P[i+5]=b.z;this.rN++};
/* Une monture : o = {id, x, y, z, ry, tg, rl, v (sa vitesse), an (l'état de ses allures : un par cheval), rot (les roues),
   c (la couleur), pres, mains (les mains du cavalier, pour les rênes)}. Rend la matrice du cheval monté ou du char. */
MdMontures.prototype.ajouter=function(o,dt){
  var V=MDVH[o.id];if(!V)return null;var self=this, T=THREE;
  if(!o.an)o.an=V.cat==='char'?V.D.xs.map(function(){return mdchEtat()}):[mdchEtat()];
  this.e.set(o.tg||0,o.ry,o.rl||0,'YXZ');this.q.setFromEuler(this.e);this.m.compose(this.v.set(o.x,o.y,o.z),this.q,this.u);
  if(V.cat==='cheval'){
    mdchAvancer(o.an[0],o.v||0,dt,this.aa);o.aa=o.aa||[0,0,0];o.aa[0]=this.aa[0];o.aa[1]=this.aa[1];o.aa[2]=this.aa[2];
    this.ch.ajouter(o.x,o.y,o.z,o.ry,o.tg,o.rl,this.aa,V.robe,o.pres,o.c,V.ailes,false);
    if(o.mains&&o.pres)this.renesDe(this.m,this.aa,o.mains);
    return this.m;
  }
  // Un char : la caisse et ses roues, puis chaque cheval à sa place sous le joug (un rien décalés dans leur foulée).
  var mc=this.mm.copy(this.m), D=V.D, K=MDCH_CHARS[V.type];
  this.ca.ajouter(V.type,mc,o.rot||0,o.c);
  D.xs.forEach(function(x,i){var st=o.an[i];if(st.dec==null){st.dec=i*.13+.05*Math.random();st.ph=(st.ph+st.dec)%1}
    mdchAvancer(st,o.v||0,dt,self.aa);
    self.w.set(x,0,D.zH).applyMatrix4(mc);
    self.ch.ajouter(self.w.x,self.w.y,self.w.z,o.ry,o.tg,o.rl,self.aa,V.robe,o.pres,K.or?mdvhCouleur(0):null,false,!!K.or);
    if(o.mains&&o.pres&&Math.abs(x)<1){self.m.compose(self.w,self.q,self.u);self.renesDe(self.m,self.aa,o.mains,true)}
  });
  this.m.copy(mc);return mc;
};
/* Les rênes d'un cheval : de chaque côté de sa bouche aux mains (une seule main pour un cheval de char). */
var MDCH_RV=null;
MdMontures.prototype.renesDe=function(m,aa,mains,un){
  var T=THREE, Z=MDCH_RV||(MDCH_RV={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3()}), C=MDCH;
  mdchPoint(aa,C.iH,C.bouche,Z.a);
  [-1,1].forEach(function(sg){Z.b.copy(Z.a);Z.b.x+=sg*.07;Z.b.applyMatrix4(m);var h=sg<0?mains.g:mains.d;if(!h)return;this.rene(Z.b,h)},this);
};

/* ── Les montures attachées : posées par la rue (mdBordRue) le long des trottoirs, chacune à sa borne ; un obstacle. ── */
function mdvhGarer(S,x,y,z,ry,rnd,cat){
  if(!MDVH)return false;
  var veut=cat||(rnd()<.24?'char':'cheval');
  var ids=mdvhIds(veut).filter(function(k){return k!=='pegase'&&k!=='apparat'&&k!=='quadrige'||rnd()<.1});if(!ids.length)return false;
  var id=ids[Math.floor(rnd()*ids.length)], V=MDVH[id];
  // (un char a besoin de deux places : pas si un voisin attaché est trop près)
  if(V.cat==='char'&&(S.garees||[]).some(function(g){return Math.hypot(g.x-x,g.z-z)<V.L*.5+2.6})){id=mdvhIds('cheval').filter(function(k){return k!=='pegase'})[0];V=MDVH[id]}
  var col=mdvhObstacle(V,x,z,ry), ci=Math.floor(rnd()*MDCH_TAPIS.length);
  S.garees=S.garees||[];S.garees.push({id:id,x:x,y:y,z:z,ry:ry,ci:ci,c:mdvhTeinte(id,ci),col:col,rl:0});
  S.cols.push(col);
  // La borne d'attache, sur le trottoir à la droite de la monture, à hauteur de la tête ; son anneau de bronze.
  if(S.inst){var I=S.inst, m4=new THREE.Matrix4(), hx=Math.sin(ry), hz=Math.cos(ry), bx=x-hz*1.32+hx*(V.cat==='char'?V.D.zH+.9:.9), bz=z+hx*1.32+hz*(V.cat==='char'?V.D.zH+.9:.9), by=y+MD_TROT_H, gb=I.groupe(bx,bz,1,90);
    I.poser(gb,mdvT(I,'cyl8','marbre'),mdvMatM(bx,by+.42,bz,0,.26,.84,.26,m4),mdvC(0xD8D0C0));I.poser(gb,mdvT(I,'sph','marbre'),mdvMatM(bx,by+.86,bz,0,.28,.16,.28,m4),mdvC(0xD8D0C0));
    I.poser(gb,mdvT(I,'anneau','bronze'),mdvMatM(bx+hz*.14,by+.66,bz-hx*.14,Math.atan2(hx,hz),.2,.2,.2,m4));
    S.cols.push({x:bx,z:bz,r:.2,h:1})}
  return true;
}
function mdvhObstacle(V,x,z,ry){
  var hx=V.l*.5+.05, hz=V.L*.5+.05, c=Math.cos(ry), s=Math.sin(ry);
  // (le centre d'un cheval est entre ses sabots ; sa tête dépasse devant)
  var dz=V.cat==='cheval'?.3:(V.D.zH+MDCH.tete+(V.D.zA-.46))/2, cx=x+Math.sin(ry)*dz, cz=z+Math.cos(ry)*dz;
  return {x:cx,z:cz,r:Math.hypot(hx,hz),h:V.h,auto:true,bx:true,hx:hx,hz:hz,c:c,s:s};
}
// La couleur d'un exemplaire : le tapis de selle d'un cheval, la caisse peinte d'un char (le char de guerre et le char
// d'apparat gardent leur métal).
function mdvhTeinte(id,ci){var V=MDVH&&MDVH[id];if(!V)return null;if(V.cat==='char'&&!MDCH_CHARS[V.type].coul)return null;return mdvhCouleur(ci)}
function mdvhBequille(){return 0}
// La demi-largeur de la monture : ce qui doit passer à côté d'une autre.
function mdvhDemiL(V){return !V?.9:V.cat==='cheval'?.38:V.l*.5}
/* ── Chaque image : les attachées (à moins de 170 m), la circulation, la tienne, celles des autres. ── */
function mdvhFrame(S,dt){
  var A=S.montures;if(!A)return;
  var cp=S.cam.position, pres=function(x,z){var dx=x-cp.x, dz=z-cp.z;return dx*dx+dz*dz<MDVH_PRES*MDVH_PRES};
  A.debut();
  (S.garees||[]).forEach(function(g){if(Math.abs(g.x-cp.x)>170||Math.abs(g.z-cp.z)>170)return;g.v=0;g.pres=pres(g.x,g.z);g.mains=null;A.ajouter(g,dt)});
  if(S.trafic&&S.trafic.vh)S.trafic.vh.forEach(function(c){if(c.loin)return;var o=c.mt||(c.mt={});o.id=c.vh;o.x=c.x;o.y=c.y;o.z=c.z;o.ry=c.ry;o.tg=0;o.rl=c.rl||0;o.v=c.vit;o.rot=c.rot;o.c=c.c;o.pres=pres(c.x,c.z);o.mains=c.mains||null;
    c.mat=A.ajouter(o,dt);c.mat=c.mat&&(c.matC||(c.matC=new THREE.Matrix4())).copy(c.mat);c.aa=o.aa});
  var V=S.vh&&S.vh.moi;if(V){V.pres=true;V.mains=S.moi.userData.guidon&&S.moi.userData.guidon.g?S.moi.userData.guidon:null;var mm=A.ajouter(V,dt);if(mm)(V.mat||(V.mat=new THREE.Matrix4())).copy(mm)}
  if(S.autres)Object.keys(S.autres).forEach(function(k){var o=S.autres[k];if(!o.vh||!o.obj.visible)return;var q=o.vh;q.x=o.x;q.z=o.z;q.ry=o.r;q.pres=pres(o.x,o.z);q.mains=o.obj.userData.guidon||null;var m2=A.ajouter(q,dt);if(m2)(q.mat||(q.mat=new THREE.Matrix4())).copy(m2)});
  if(S.statues)mdcavFrame(S);
  A.fin();
}

/* ── Monter, descendre ── */
function mdvhProche(S){
  var P=S.p, best=null, dm=3.2;
  (S.garees||[]).forEach(function(g){var V=MDVH[g.id];if(!V)return;var hx=Math.sin(g.ry), hz=Math.cos(g.ry), cz=V.cat==='char'?V.D.zA:0, x=g.x+hx*cz, z=g.z+hz*cz, d=Math.hypot(x-P.x,z-P.z)-(V.cat==='char'?.7:.5);
    if(d<dm&&Math.abs(g.y-P.y)<1.6){dm=d;best=g}});
  return best;
}
function mdvhMonter(S,g){
  if(!g||!MDVH||!MDVH[g.id])return;
  var V=MDVH[g.id];
  // La monture attachée quitte sa borne (son obstacle aussi) ; elle devient la tienne.
  if(g.col){g.col.r=0;g.col.hx=0;g.col.hz=0;g.col.off=true}
  S.garees=(S.garees||[]).filter(function(x){return x!==g});
  S.vh.moi={id:g.id,x:g.x,y:g.y,z:g.z,ry:g.ry,v:0,dir:0,rot:0,tg:0,rl:0,ci:g.ci||0,c:g.c,glisse:0,choc:0,t0:S.t,an:g.an||null};
  S.geste=null;S.p.v=0;S.camYaw=g.ry+Math.PI;S.camLache=0;S.p.nage=false;S.p.mouille=false;
  mdInvite(S,null);S.proche=null;S.vhProche=null;
  mdvhHud(S,true);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}
function mdvhSortir(S,force){
  var V=S.vh&&S.vh.moi;if(!V)return;
  if(!force&&Math.abs(V.v)>2.2){mdvhInfo(S,'Ralentis pour descendre');return}
  var M=MDVH[V.id], hx=Math.sin(V.ry), hz=Math.cos(V.ry), lx=hz, lz=-hx, zc=M.cat==='char'?M.D.zA-.3:0;
  // On descend à gauche, sinon à droite, sinon derrière (d'un char, par l'arrière de la caisse).
  var essais=M.cat==='char'?[[0,zc-.9],[M.l*.5+.7,zc],[-(M.l*.5+.7),zc]]:[[M.l*.5+.75,0],[-(M.l*.5+.75),0],[0,-(M.L*.5+.9)],[0,M.L*.5+.9]], P=S.p, pose=null;
  for(var i=0;i<essais.length&&!pose;i++){var x=V.x+lx*essais[i][0]+hx*essais[i][1], z=V.z+lz*essais[i][0]+hz*essais[i][1], s=mdSolMarche(S.W,x,z);
    if(!s.ok||Math.abs(s.y-V.y)>.8)continue;var ob=mdObstacles(S,x,z), libre=true;for(var k=0;k<ob.length;k++)if(!ob[k].off&&s.y<mdHautObs(S,ob[k])-.2&&mdDedans(ob[k],x,z,1.05))libre=false;if(libre)pose={x:x,z:z,y:s.y}}
  if(!pose&&force)pose={x:V.x,z:V.z,y:V.y};
  if(!pose){mdvhInfo(S,'Pas la place de descendre ici');return}
  // La monture reste où tu l'as laissée (au repos), avec son obstacle.
  var col=mdvhObstacle(M,V.x,V.z,V.ry);
  S.cols.push(col);mdGrilleAjouter(S,col);
  // (laissée par toi, peut-être en travers de la chaussée : la circulation s'arrête derrière, puis la double)
  S.garees.push({id:V.id,x:V.x,y:V.y,z:V.z,ry:V.ry,ci:V.ci,c:V.c,col:col,rl:0,laisse:true,an:V.an||null});
  S.vh.moi=null;S.moi.userData.guidon=null;P.x=pose.x;P.z=pose.z;P.y=pose.y;P.vy=0;P.sol=true;P.v=0;P.ry=V.ry;
  S.moi.rotation.set(0,P.ry,0);S.camDist=Math.min(S.camDist,9);
  mdvhHud(S,false);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}
function mdGrilleAjouter(S,o){var G=S.grille;if(!G)return;var i0=Math.floor((o.x-o.r)/12),i1=Math.floor((o.x+o.r)/12),j0=Math.floor((o.z-o.r)/12),j1=Math.floor((o.z+o.r)/12);
  for(var i=i0;i<=i1;i++)for(var j=j0;j<=j1;j++)(G[i+','+j]=G[i+','+j]||[]).push(o)}

/* ── Mener : le cheval presse et retient son allure (pas, trot, galop, ventre à terre), il tourne court et peut pivoter à
   l'arrêt ; un char tourne large autour de son essieu. On ne traverse ni un édifice, ni un arbre, ni une autre monture ; on
   ne va ni dans l'eau ni sur un ponton (un cheval passe les passerelles, pas un char). ── */
var MDVH_T=null;
function mdConduire(S,dt){
  var V=S.vh.moi, M=MDVH[V.id], C=mdvhC(V.id), K=S.cle, j=S.joy, W=S.W, ch=M.cat==='cheval';
  var gaz=K.av?1:0, frein=K.ar?1:0, vol=(K.g?1:0)-(K.d?1:0);
  if(j){gaz=Math.max(0,-j.y*1.25);frein=Math.max(0,j.y*1.25);vol=-j.x;gaz=Math.min(1,gaz);frein=Math.min(1,frein)}
  var stop=!!K.saut, v=V.v, vmax=C.vmax*(K.run?1:.72);
  // (sans Maj, il trotte ou galope sans forcer ; avec Maj, il lâche tout)
  if(gaz>0){if(v<-.3)v=Math.min(0,v+C.frein*gaz*dt);else v+=C.acc*gaz*Math.max(.12,1-Math.pow(Math.max(0,v)/vmax,2))*dt}
  if(frein>0){if(v>.3)v=Math.max(0,v-C.frein*frein*dt);else v=Math.max(-C.vrev,v-C.acc*.5*frein*dt)}
  if(!gaz&&!frein){var dec=.9+.02*v*v;v=v>0?Math.max(0,v-dec*dt):Math.min(0,v+dec*dt)}
  if(v>vmax&&gaz)v=Math.max(vmax,v-C.frein*.4*dt);
  if(stop)v=v>0?Math.max(0,v-C.frein*1.2*dt):Math.min(0,v+C.frein*1.2*dt);
  v=Math.max(-C.vrev,Math.min(C.vmax,v));
  var dmax=C.dmax/(1+Math.abs(v)/(ch?7:9)), cible=vol*dmax, vr=(vol?2.4:3.2)*dt;V.dir+=Math.max(-vr,Math.min(vr,cible-V.dir));
  // Le virage : la bicyclette (autour de l'appui arrière) ; à l'arrêt, un cheval pivote sur ses hanches.
  var w=v*Math.tan(V.dir)/M.emp, lim=C.adh*9.81, alat=Math.abs(v*w);
  if(alat>lim)w*=lim/alat;
  if(ch&&Math.abs(v)<.6&&vol)w=vol*1.35*(1-Math.abs(v)/.6)+w*Math.abs(v)/.6;
  var ry2=V.ry+w*dt;
  var hx=Math.sin(ry2), hz=Math.cos(ry2);
  var nx=V.x+hx*v*dt, nz=V.z+hz*v*dt, sol=mdvhSol(S,M,nx,nz,ry2,V.y);
  if(!sol){var s0=mdvhSol(S,M,V.x,V.z,ry2,V.y);if(s0)V.ry=ry2;if(!(V.choc>0))v=-v*.1;else v*=.5;V.choc=.35}
  else{V.x=nx;V.z=nz;V.ry=ry2;V.y+=(sol.y-V.y)*Math.min(1,dt*12);V.tg+=(sol.tg-V.tg)*Math.min(1,dt*8);if(!ch)V.rl+=(sol.rl-V.rl)*Math.min(1,dt*8)}
  // Les chocs : des cercles le long du corps (un cheval : deux ; un char : trois) contre édifices, arbres, braseros, montures.
  var Rr=ch?.42:M.l*.5, n=ch?[-.28,.28]:[-.3,0,.3], choc=false, px=0, pz=0, dz=ch?.3:0;
  for(var it=0;it<2;it++)n.forEach(function(f){
    var cx=V.x+hx*(f*M.L+dz), cz=V.z+hz*(f*M.L+dz), Q={x:cx,z:cz}, ob=mdObstacles(S,cx,cz);
    for(var i=0;i<ob.length;i++){var o=ob[i];if(o.off||(o.h!=null&&V.y>mdHautObs(S,o)-.1))continue;if(mdRepousse(o,Q,Rr))choc=true}
    if(S.trafic&&S.trafic.v)S.trafic.v.forEach(function(c){var ex=Q.x-c.x, ez=Q.z-c.z, d=Math.hypot(ex,ez), rr=Rr+.9;if(d<rr&&d>1e-3&&Math.abs(c.y-V.y)<2){Q.x=c.x+ex/d*rr;Q.z=c.z+ez/d*rr;choc=true}});
    V.x+=Q.x-cx;V.z+=Q.z-cz;px+=Q.x-cx;pz+=Q.z-cz;
  });
  if(choc){var pl=Math.hypot(px,pz)||1, face=(px*hx+pz*hz)/pl*(v<0?-1:1);if(face<-.55&&!(V.choc>0)){v=-v*.15;V.choc=.35}else v*=.9}
  V.choc=Math.max(0,(V.choc||0)-dt);
  V.v=v;
  // Les roues d'un char tournent ; un cheval se penche un peu dans le virage.
  V.rot=(V.rot+v*dt/M.r)%(Math.PI*2);
  if(ch){var pen=Math.max(-.16,Math.min(.16,Math.atan(v*w/9.81)*.5));V.rl+=(-pen-V.rl)*Math.min(1,dt*4)}
  // Le cavalier ou le cocher : à sa place, il suit sa monture (sur le dos qui monte et descend).
  var P=S.p, st=MDVH_T||(MDVH_T={m:new THREE.Matrix4(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),v:new THREE.Vector3(),u:new THREE.Vector3(1,1,1)});
  st.e.set(V.tg,V.ry,V.rl,'YXZ');st.q.setFromEuler(st.e);st.m.compose(st.v.set(V.x,V.y,V.z),st.q,st.u);
  mdvhSiege(M,st.m,V.aa,st.v);P.x=st.v.x;P.y=st.v.y;P.z=st.v.z;P.ry=V.ry;P.v=0;P.sol=true;P.vy=0;
  S.moi.quaternion.copy(st.q);mdvhPoignees(S.moi,M,st.m,V.dir,V.aa);
  // La caméra : derrière la monture (elle s'y remet seule quand tu ne regardes plus autour), plus loin au galop.
  S.camLache=(S.camLache||0)+dt;
  if(S.camLache>1.2){var cy=V.ry+Math.PI+(v<-.6?Math.PI:0), dy=((cy-S.camYaw+Math.PI*3)%(Math.PI*2))-Math.PI;S.camYaw+=dy*Math.min(1,dt*(1.6+Math.abs(v)*.08))}
  var fov=55+Math.min(8,Math.abs(v)*.32);if(Math.abs(S.cam.fov-fov)>.05){S.cam.fov+=(fov-S.cam.fov)*Math.min(1,dt*2);S.cam.updateProjectionMatrix()}
  mdCamSuivre(S,dt,V.x,V.y+(ch?1.85:1.7),V.z,C.cam+Math.min(2,Math.abs(v)*.1),.2);
  mdvhHudMaj(S,v);
  // Où es-tu ?
  var il=mdIleDe(W,V.x,V.z), z0=il?(il.hub?'Cnossos':il.nom):'En mer';
  if(mdSurPont(W,V.x,V.z))z0='Sur le pont'+(il&&!il.hub?' de '+il.nom:'');
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
}
/* La place du cavalier (la racine de son personnage) : sur le dos du cheval à sa pose du moment (il monte et descend avec
   lui), ou debout dans la caisse du char. */
var MDVH_SV=null;
function mdvhSiege(M,m,aa,out){
  var T=THREE;
  if(M.cat==='cheval'&&aa&&MDCH){var Z=MDVH_SV||(MDVH_SV={p:new T.Vector3()});mdchPoint(aa,MDCH.iS,MDCH.siege,Z.p);out.set(M.siege[0],Z.p.y-MDCH_ASSIS.y,Z.p.z+MDCH_ASSIS.z).applyMatrix4(m);return out}
  return out.set(M.siege[0],M.siege[1],M.siege[2]).applyMatrix4(m);
}
/* Le sol sous les appuis (les sabots d'un cheval ; les roues et les chevaux d'un char) : null s'il manque (l'eau, le bord
   du pont, un ponton) ou s'il monte trop d'un coup (un mur, un escalier) ; sinon la hauteur, le tangage et le roulis. */
function mdvhSol(S,M,x,z,ry,y0){
  var W=S.W, hx=Math.sin(ry), hz=Math.cos(ry), lx=hz, lz=-hx, e=M.emp*.5, v=M.cat==='cheval'?0:M.voie*.5, ys=[], ch=M.cat==='cheval';
  var pts=ch?[[e,0],[-e,0]]:[[e,v],[e,-v],[-e,v],[-e,-v]];
  for(var i=0;i<pts.length;i++){
    var px=x+hx*pts[i][0]+lx*pts[i][1], pz=z+hz*pts[i][0]+lz*pts[i][1], s=mdSolMarche(W,px,pz);
    if(!s.ok)return null;
    if(s.pont){var P=mdSurPont(W,px,pz);if(P&&P.P&&(P.P.type==='ponton'||(P.P.type==='passerelle'&&!ch)))return null}
    if(s.y-y0>(ch?.5:.42))return null;
    ys.push(s.y);
  }
  if(ch)return {y:(ys[0]+ys[1])/2,tg:-Math.atan2(ys[0]-ys[1],M.emp),rl:0};
  var av=(ys[0]+ys[1])/2, ar=(ys[2]+ys[3])/2, g=(ys[0]+ys[2])/2, d=(ys[1]+ys[3])/2;
  return {y:(av+ar)/2,tg:-Math.atan2(av-ar,M.emp),rl:Math.atan2(g-d,M.voie)};
}

/* ── L'interface : l'invite (monter), la plaque (l'allure, la vitesse, descendre), « Mes montures ». ── */
var MDVH_ALLURES={arret:'À l’arrêt',pas:'Au pas',trot:'Au trot',galop:'Au galop',course:'Ventre à terre'};
function mdvhInvite(S,g){
  var C=mdvhC(g.id), ch=MDVH[g.id].cat==='cheval';
  mdInvite(S,'<b>'+mdE(C.nom)+'</b><span>'+(ch?'Un cheval attaché à sa borne':'Un char attelé')+'</span><button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>'+(ch?'Monter':'Mener le char')+'</button>');
}
function mdvhInfo(S,txt){var h=document.getElementById('md-vh');if(!h)return;var i=h.querySelector('.md-vh-i');if(!i)return;i.textContent=txt;i.classList.add('on');clearTimeout(S.vhInfoT);S.vhInfoT=setTimeout(function(){i.classList.remove('on')},1800)}
function mdvhHud(S,on){
  var h=document.getElementById('md-vh');if(!h)return;
  if(!on){h.classList.remove('on');document.getElementById('md').classList.remove('md-au-volant');return}
  var V=S.vh.moi, C=mdvhC(V.id);
  h.innerHTML='<div class="md-vh-c"><b id="md-vh-v">0</b><em>km/h</em></div><div class="md-vh-n"><b>'+mdE(C.nom)+'</b><span id="md-vh-a">'+MDVH_ALLURES.arret+'</span><span><kbd>Z</kbd><kbd>S</kbd> · <kbd>Q</kbd><kbd>D</kbd> · <kbd>Maj</kbd> au galop · <kbd>Espace</kbd> halte</span></div>'
    +'<button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Descendre</button><i class="md-vh-i"></i>';
  h.classList.add('on');document.getElementById('md').classList.add('md-au-volant');
}
function mdvhHudMaj(S,v){var b=document.getElementById('md-vh-v');if(!b)return;var k=String(Math.round(Math.abs(v)*3.6));if(b.textContent!==k)b.textContent=k;var c=document.querySelector('#md-vh .md-vh-c');if(c)c.style.setProperty('--p',Math.min(1,Math.abs(v)/mdvhC(S.vh.moi.id).vmax).toFixed(3));
  var V=S.vh.moi, a=document.getElementById('md-vh-a'), g=V.an&&V.an[0]?V.an[0].g:'arret', t=MDVH_ALLURES[g]||'';if(a&&a.textContent!==t)a.textContent=t}
/* « Mes montures » : chaque cheval et chaque char, débloqué ou non (comme les skins) ; « Monter » l'amène à côté de toi. */
function mdVehiculesOuvrir(){
  var S=MD;if(!S)return;var pan=document.getElementById('md-pan');if(!pan)return;
  if(!MDVH){pan.innerHTML='<header><div><b>Mes montures</b><em>Les chevaux arrivent des écuries…</em></div><button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header>';pan.classList.add('on');return}
  var F=S.F||mdFaits(), ordre=Object.keys(MDVH_CAT).filter(function(k){return MDVH[k]});
  var cartes=ordre.map(function(id){var C=mdvhC(id), ok=!C.ok||C.ok(F), pr=!ok&&C.prog?C.prog(F):null, ch=MDVH[id].cat==='cheval';
    return '<div class="md-vc'+(ok?'':' bloque')+'"><span class="md-vc-i">'+mdIco(ch?'cheval':'char')+'</span><div><b>'+mdE(C.nom)+'</b><em>'+(ok?(ch?'Monture':'Char')+' · '+Math.round(C.vmax*3.6)+' km/h':mdE(C.quoi)+(pr?' · '+Math.min(pr[0],pr[1])+' / '+pr[1]:''))+'</em></div>'
      +(ok?'<button type="button" class="md-btn" onclick="mdVehiculeAppeler(\''+id+'\')">'+(ch?'Monter':'Mener')+'</button>':'<i class="md-vc-k" aria-hidden="true">'+mdIco('cadenas')+'</i>')+'</div>'}).join('');
  pan.innerHTML='<header><div><b>Mes montures</b><em>Débloquées par tes séances, tes validations et tes payouts. Un cheval attaché à sa borne se monte aussi : approche-toi et appuie sur <kbd>E</kbd>.</em></div>'
    +'<button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header><div class="md-pan-b"><div class="md-vcs">'+cartes+'</div></div>';
  pan.classList.add('on');
}
function mdVehiculeAppeler(id){
  var S=MD;if(!S||!MDVH||!MDVH[id]||S.mode!=='marche')return;
  if(S.vh.moi){if(Math.abs(S.vh.moi.v)>2.2)return;mdvhSortir(S);if(S.vh.moi)return}
  var M=MDVH[id], P=S.p, ry=P.ry, hx=Math.sin(ry), hz=Math.cos(ry), lx=hz, lz=-hx, pose=null;
  // Une place libre et plate à côté de toi (à droite, à gauche, devant, derrière).
  var essais=[[-(M.l*.5+1.3),0],[M.l*.5+1.3,0],[0,M.L*.5+1.5],[0,-(M.L*.5+1.5)],[-(M.l*.5+3),0],[M.l*.5+3,0]];
  for(var i=0;i<essais.length&&!pose;i++){var x=P.x+lx*essais[i][0]+hx*essais[i][1], z=P.z+lz*essais[i][0]+hz*essais[i][1], s=mdvhSol(S,M,x,z,ry,P.y+.3);
    if(!s)continue;var ok=true;[-.35,0,.35].forEach(function(f){var cx=x+hx*f*M.L, cz=z+hz*f*M.L, ob=mdObstacles(S,cx,cz);for(var k=0;k<ob.length;k++)if(!ob[k].off&&s.y<mdHautObs(S,ob[k])-.2&&mdDedans(ob[k],cx,cz,1.1))ok=false});
    if(ok)pose={x:x,z:z,y:s.y}}
  if(!pose){mdInvite(S,'<b>Pas la place ici</b><span>Va sur une voie dégagée pour appeler ta monture.</span>');document.getElementById('md-invite').classList.add('info');return}
  mdPanFermer();
  var ci=M.ci||0, g={id:id,x:pose.x,y:pose.y,z:pose.z,ry:ry,ci:ci,c:mdvhTeinte(id,ci),col:null};
  (S.garees=S.garees||[]).push(g);mdvhMonter(S,g);
}

/* ── Les cavaliers et les cochers de la circulation (PNJ) : une poignée de personnages (10, 6 au doigt), aux tenues,
   coiffures, corps et teints variés, prennent place sur les montures qui passent le plus près ; au-delà, des cavaliers
   cuits (une pose figée, en instances : mdcav*) — jamais un cheval sans cavalier, jamais un char sans cocher. ── */
var MD_PNJ_TENUES=[{t:'paysan',v:1},{t:'rodeur',v:1},{t:'paysan',v:2},{t:'rodeur',v:3},{t:'rodeur',v:1,fx:{h:.61,s:.85,v:.78}},
  {t:'rodeur',v:3,fx:{h:.975,s:.85,v:.62}},{t:'paysan',v:2,fx:{gris:1,s:.12,v:.72}},{t:'rodeur',v:1,fx:{h:.08,s:.7,v:.72}}];
function mdPnjInit(S){
  var r=mdAlea(4242), n=window.matchMedia&&matchMedia('(pointer:coarse)').matches?6:10, cc=Object.keys(MD_CHEV).map(function(k){return MD_CHEV[k]});
  S.pnj=[];
  for(var i=0;i<n;i++){
    var te=MD_PNJ_TENUES[i%MD_PNJ_TENUES.length], fem=r()<.42;
    var sk={id:'pnj',nom:'',look:MD_SKINS[0].look,p:{t:te.t,v:te.v,fx:te.fx||null,ch:{h:r()<.5?'raie':'rase',f:['chignons','longs','rases'][Math.floor(r()*3)]},barbe:!fem&&r()<.4,cc:cc[Math.floor(r()*cc.length)]}};
    var o=mdPerso(sk,{corps:fem?'f':'h',teint:Math.floor(r()*4)});o.visible=false;o.name='md-pnj';S.scene.add(o);
    S.pnj.push({obj:o,c:null,acc:0});
  }
  S.pnjT=0;
}
var MDPNJ_T=null;
function mdPnjFrame(S,dt){
  var L=S.pnj;if(!L||!S.trafic||!S.trafic.vh)return;
  var T=THREE, cp=S.cam.position;
  // (les cavaliers cuits, dès que quatre personnages sont prêts ; on réessaie chaque seconde)
  if(!S.statues&&(S.cavT=(S.cavT||0)-dt)<=0){S.cavT=1;try{mdcavCuire(S)}catch(e){console.warn('cavaliers :',e);S.cavT=1e9}}
  // Qui monte quoi (refait trois fois par seconde) : du plus près au plus loin, à moins de 120 m.
  S.pnjT-=dt;
  if(S.pnjT<=0){S.pnjT=.3;
    var vx=[];S.trafic.vh.forEach(function(c){var M=c.vh&&MDVH[c.vh];if(!M||c.loin)return;var d=Math.hypot(c.x-cp.x,c.z-cp.z);if(d<120)vx.push({c:c,p:d})});
    vx.sort(function(a,b){return a.p-b.p});var voulus=vx.slice(0,L.length).map(function(v){return v.c});
    var pris=[];L.forEach(function(o){if(o.c&&voulus.indexOf(o.c)>=0)pris.push(o.c);else{if(o.c)o.c.pnj=null;o.c=null;o.obj.visible=false;o.obj.userData.guidon=null}});
    voulus.forEach(function(c){if(pris.indexOf(c)>=0)return;for(var i=0;i<L.length;i++)if(!L[i].c){L[i].c=c;c.pnj=L[i];L[i].acc=1;pris.push(c);break}});
  }
  var st=MDPNJ_T||(MDPNJ_T={fr:new T.Frustum(),pm:new T.Matrix4(),sp:new T.Sphere(new T.Vector3(),1.6),v:new T.Vector3(),q:new T.Quaternion(),e:new T.Euler(0,0,0,'YXZ')});
  S.cam.updateMatrixWorld();st.pm.multiplyMatrices(S.cam.projectionMatrix,S.cam.matrixWorldInverse);st.fr.setFromProjectionMatrix(st.pm);
  L.forEach(function(o){
    var c=o.c;if(!c||!c.mat)return;var M=MDVH[c.vh];
    // À sa place : sur le dos du cheval (à sa pose), ou debout dans la caisse ; les mains aux rênes.
    mdvhSiege(M,c.mat,c.aa,st.v);o.obj.position.copy(st.v);st.e.set(0,c.ry,c.rl||0,'YXZ');o.obj.quaternion.setFromEuler(st.e);o.obj.visible=true;
    mdvhPoignees(o.obj,M,c.mat,0,c.aa);c.mains=o.obj.userData.guidon;
    var d=Math.hypot(c.x-cp.x,c.z-cp.z), pas=d<25?0:d<60?1/15:1/6;o.acc+=dt;
    st.sp.center.copy(st.v);
    if(o.acc>=pas&&st.fr.intersectsSphere(st.sp)){o.obj.updateMatrixWorld(true);mdAnimer(o.obj,Math.min(o.acc,.2),0,false,mdvhGeste(c.vh),S.t);o.acc=0}
  });
}

/* ── Les cavaliers cuits : quatre personnages des PNJ, figés dans la pose du cavalier et dans celle du cocher, cuits en
   une géométrie à couleurs de sommets (la couleur lue dans leurs textures) ; dessinés en instances sur les montures de la
   circulation qui n'ont pas de PNJ. ── */
function mdcavCuire(S){
  var T=THREE, L=(S.pnj||[]).slice(0,4).filter(function(o){return o.obj.reel});if(L.length<4||!MDVH)return false;
  var px={}, pixels=function(t){if(!t||!t.image)return null;var k=t.uuid;if(px[k]!==undefined)return px[k];
    try{var im=t.image, cv=document.createElement('canvas'), w=Math.min(256,im.width||256), h=Math.min(256,im.height||256);cv.width=w;cv.height=h;var x=cv.getContext('2d');x.drawImage(im,0,0,w,h);px[k]={d:x.getImageData(0,0,w,h).data,w:w,h:h,fy:t.flipY}}catch(e){px[k]=null}return px[k]};
  var cuire=function(o){var r=o.obj.reel;o.obj.updateMatrixWorld(true);var inv=new T.Matrix4().copy(o.obj.matrixWorld).invert(), pos=[], col=[], idx=[], n0=0, v=new T.Vector3(), M=new T.Matrix4();
    r.pieces.forEach(function(m){var g=m.geometry, P=g.attributes.position, U=g.attributes.uv, I=g.index, mat=m.material, X=pixels(mat.map), c=mat.color||{r:1,g:1,b:1};
      M.multiplyMatrices(inv,m.matrixWorld);
      for(var i=0;i<P.count;i++){m.boneTransform(i,v);v.applyMatrix4(M);pos.push(v.x,v.y,v.z);
        var cr=1,cg=1,cb=1;if(X&&U){var u=U.getX(i)%1, w=U.getY(i)%1;if(u<0)u+=1;if(w<0)w+=1;var xx=Math.min(X.w-1,Math.floor(u*X.w)), yy=Math.min(X.h-1,Math.floor((X.fy?1-w:w)*X.h)), q=(yy*X.w+xx)*4;
          cr=Math.pow(X.d[q]/255,2.2);cg=Math.pow(X.d[q+1]/255,2.2);cb=Math.pow(X.d[q+2]/255,2.2)}
        col.push(cr*c.r,cg*c.g,cb*c.b)}
      if(I)for(var k=0;k<I.count;k++)idx.push(I.getX(k)+n0);else for(var k2=0;k2<P.count;k2++)idx.push(k2+n0);
      n0+=P.count});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g};
  var mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMap:S.env,envMapIntensity:1});
  var Z={m:new T.Matrix4(),v:new T.Vector3()}, G=[];
  // Chaque personnage, posé au repos sur un cheval (puis debout dans un char) au centre du monde, le temps de le cuire.
  [['cheval','bai'],['char','bige']].forEach(function(q){var id=q[1], M=MDVH[id], m=new T.Matrix4(), aa=[MDCH.gaits.arret.d,MDCH.gaits.arret.d,0];
    L.forEach(function(o){var vis=o.obj.visible, p0=o.obj.position.clone(), q0=o.obj.quaternion.clone();
      mdvhSiege(M,m,aa,Z.v);o.obj.position.copy(Z.v);o.obj.quaternion.set(0,0,0,1);mdvhPoignees(o.obj,M,m,0,aa);
      for(var i=0;i<4;i++){o.obj.updateMatrixWorld(true);mdAnimer(o.obj,.06,0,false,mdvhGeste(id),S.t)}
      o.obj.position.copy(Z.v);var g=cuire(o);
      // (la racine du personnage cuit : à sa place sur la monture, dans le repère de la monture)
      G.push({cat:q[0],geo:g});
      o.obj.position.copy(p0);o.obj.quaternion.copy(q0);o.obj.visible=vis;o.obj.userData.guidon=null});
  });
  S.statues=G.map(function(q){var im=new T.InstancedMesh(q.geo,mat,40);im.count=0;im.frustumCulled=false;im.castShadow=true;im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.name='mdcav-'+q.cat;S.scene.add(im);return {cat:q.cat,im:im,n:0}});
  return true;
}
var MDCAV_M=null, MDCAV_V=null, MDCAV_I=null;
function mdcavFrame(S){
  var L=S.statues, T=THREE, m=MDCAV_M||(MDCAV_M=new T.Matrix4()), v=MDCAV_V||(MDCAV_V=new T.Vector3()), I=MDCAV_I||(MDCAV_I=new T.Matrix4());
  L.forEach(function(q){q.n=0});
  if(S.trafic&&S.trafic.vh)S.trafic.vh.forEach(function(c,i){if(c.loin||c.pnj||!c.mat)return;var M=MDVH[c.vh];if(!M)return;
    var cand=L.filter(function(q){return q.cat===M.cat}), q=cand[i%cand.length];if(!q||q.n>=40)return;
    // (à sa place sur la monture, à la pose du moment : le dos du cheval monte et descend)
    mdvhSiege(M,I.identity(),c.aa,v);m.copy(c.mat).multiply(I.makeTranslation(v.x,v.y,v.z));
    q.im.setMatrixAt(q.n++,m)});
  L.forEach(function(q){q.im.count=q.n;q.im.visible=q.n>0;q.im.instanceMatrix.needsUpdate=true});
}

/* ── Le réseau : ta monture dans le champ g, celle des autres reconnue et dessinée (leur personnage en selle). ── */
function mdvhCode(S){var V=S.vh&&S.vh.moi;if(!V)return '';return 'v:'+V.id+'.'+(V.ci||0)+'.'+Math.round(V.v)}
function mdvhLire(g){var m=/^v:([a-z_0-9]+)\.(\d+)\.(-?\d+)$/.exec(String(g||''));if(!m||!MDVH||!MDVH[m[1]])return null;return {id:m[1],ci:+m[2],v:+m[3]}}
function mdvhAutre(S,o,dt){
  var L=mdvhLire(o.g);
  if(!L){if(o.vh){o.vh=null;o.obj.quaternion.set(0,0,0,1);o.obj.userData.guidon=null}return false}
  var M=MDVH[L.id];if(!o.vh||o.vh.id!==L.id)o.vh={id:L.id,y:o.y,rot:0,rl:0,c:null,an:null};
  o.vh.c=mdvhTeinte(L.id,L.ci);o.vh.v=L.v;
  var sol=mdSolMarche(S.W,o.x,o.z);o.vh.y=sol.ok?sol.y:o.y;
  o.vh.rot=(o.vh.rot+L.v*dt/M.r)%(Math.PI*2);
  // Son personnage, en selle ou debout dans son char (la pose de sa monture : celle de l'image d'avant).
  var st=MDVH_T||(MDVH_T={m:new THREE.Matrix4(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),v:new THREE.Vector3(),u:new THREE.Vector3(1,1,1)});
  st.e.set(0,o.r,o.vh.rl,'YXZ');st.q.setFromEuler(st.e);st.m.compose(st.v.set(o.x,o.vh.y,o.z),st.q,st.u);
  mdvhSiege(M,st.m,o.vh.aa,st.v);o.obj.position.copy(st.v);o.obj.quaternion.copy(st.q);
  mdvhPoignees(o.obj,M,st.m,0,o.vh.aa);
  return true;
}
/* Les mains du cavalier sur les rênes (au garrot, à la pose du cheval), ses chevilles le long des flancs (pas d'étriers dans
   l'Antiquité : les jambes pendent) ; les mains du cocher devant lui, à hauteur de taille. Le buste penche un peu. */
var MDVH_PG=null;
function mdvhPoignees(obj,M,m,braq,aa){
  var T=THREE, G=obj.userData.guidon||(obj.userData.guidon={g:new T.Vector3(),d:new T.Vector3(),pen:.1}), q=M.poignees, Z=MDVH_PG||(MDVH_PG={p:new T.Vector3()});
  if(M.cat==='cheval'&&aa&&MDCH){mdchPoint(aa,MDCH.iC,MDCH.renes,Z.p);G.g.set(q[0],Z.p.y,Z.p.z).applyMatrix4(m);G.d.set(-q[0],Z.p.y,Z.p.z).applyMatrix4(m);
    mdchPoint(aa,MDCH.iS,MDCH.mollet,Z.p);if(!G.pg){G.pg=new T.Vector3();G.pd=new T.Vector3()}G.pg.set(M.pieds[0],Z.p.y,Z.p.z).applyMatrix4(m);G.pd.set(-M.pieds[0],Z.p.y,Z.p.z).applyMatrix4(m)}
  else{G.g.set(q[0],q[1],q[2]).applyMatrix4(m);G.d.set(-q[0],q[1],q[2]).applyMatrix4(m);G.pg=G.pd=null}
  G.pen=M.penche;
}
function mdvhGeste(id){return MDVH&&MDVH[id]&&MDVH[id].cat==='char'?'char':'moto'}
