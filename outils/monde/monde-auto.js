/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — les voitures et les motos (outils/monde/). De vrais modèles (3d/ville/vehicules.glb, sources et
   crédits dans 3d/ville/LICENCE.txt) garés le long des trottoirs, dans la circulation, et que le joueur CONDUIT (choix
   de l'utilisateur) : E à côté d'un véhicule garé pour monter, ou « Mes véhicules » pour appeler le sien (débloqués par
   les faits du trader, comme les skins) ; Z / S accélérer et freiner (puis marche arrière), Q / D tourner, Espace frein
   à main, Maj un peu plus vite, E pour descendre ; au doigt, le pad. Une conduite d'arcade mais fidèle : le modèle de la
   bicyclette (on tourne autour de l'essieu arrière, rayon = empattement ÷ tan du braquage), un braquage qui diminue avec
   la vitesse, l'adhérence qui borne le virage (au frein à main l'arrière décroche), des roues qui tournent et braquent,
   une caisse qui suit le relief et s'incline, une moto qui se penche dans le virage ; on ne traverse ni un immeuble, ni un
   arbre, ni une voiture ; on ne roule ni dans l'eau ni sur un ponton (une moto passe les passerelles). Les autres
   traders voient ton véhicule : « v:<modèle>.<couleur>.<vitesse> » dans le champ g de monde/{uid} (la règle ne change pas).
   ══════════════════════════════════════════════════════════════════════ */
var MDVH=null;
// Jusqu'où un véhicule est le vrai modèle (au-delà, sa version allégée).
var MDVH_PRES=38;
// Les réglages de chaque modèle : vitesse de pointe (m/s), accélération et freinage (m/s²), braquage maximal (rad),
// adhérence en virage (g), recul de la caméra (m) ; et ce qui le débloque (les faits du trader, mdFaits). Une moto : où se
// posent les chevilles du pilote (repose-pieds gauche, x > 0 ; le droit en miroir) : en avant sur la custom, sous la selle
// sur le scrambler, haut et en arrière sur la sportive.
var MDVH_DEF={auto:{vmax:38,acc:6.5,frein:11,dmax:.62,adh:.95,cam:7.4,vrev:7},moto:{vmax:42,acc:7.5,frein:10,dmax:.55,adh:1.05,cam:5.2,vrev:2.5}};
var MDVH_CAT={
  citadine:{nom:'Citadine',quoi:'Ta première voiture',ok:function(){return true},vmax:34,acc:5.8},
  roadster:{nom:'Moto scrambler',quoi:'Ta première moto',ok:function(){return true},vmax:40,acc:7.8,dmax:.58,pieds:[.22,.42,-.16]},
  van:{nom:'Fourgon',quoi:'Le premier pas dans l’empire',ok:function(){return true},vmax:32,acc:4.6,adh:.78,cam:8.6},
  berline:{nom:'Berline',quoi:'10 séances tradées',ok:function(F){return F.seances>=10},prog:function(F){return [F.seances,10]},vmax:42,acc:6.4},
  taxi:{nom:'Taxi',quoi:'10 séances tradées',ok:function(F){return F.seances>=10},prog:function(F){return [F.seances,10]},vmax:38,acc:6},
  suv:{nom:'SUV',quoi:'Un challenge validé',ok:function(F){return F.val>=1},prog:function(F){return [F.val,1]},vmax:40,acc:6.2,adh:.85},
  pickup:{nom:'Pick-up',quoi:'Un challenge validé',ok:function(F){return F.val>=1},prog:function(F){return [F.val,1]},vmax:38,acc:6,adh:.82,cam:8.4},
  coupe:{nom:'Coupé sport',quoi:'Un compte financé',ok:function(F){return F.fin>=1},prog:function(F){return [F.fin,1]},vmax:54,acc:8.6,adh:1.05},
  police:{nom:'Police',quoi:'Un compte financé',ok:function(F){return F.fin>=1},prog:function(F){return [F.fin,1]},vmax:54,acc:8.6},
  sportive:{nom:'Muscle car',quoi:'Ton premier payout',ok:function(F){return F.nbPay>=1},prog:function(F){return [F.nbPay,1]},vmax:60,acc:10,adh:1.05,frein:12},
  moto_sport:{nom:'Moto sportive',quoi:'Ton premier payout',ok:function(F){return F.nbPay>=1},prog:function(F){return [F.nbPay,1]},vmax:68,acc:11.5,adh:1.2,pieds:[.2,.55,-.18]},
  ancienne:{nom:'Cabriolet ancien',quoi:'5 journées vertes d’affilée',ok:function(F){return F.serie>=5},prog:function(F){return [F.serie,5]},vmax:40,acc:5.4,adh:.88},
  custom:{nom:'Moto custom',quoi:'5 journées vertes d’affilée',ok:function(F){return F.serie>=5},prog:function(F){return [F.serie,5]},vmax:46,acc:7,adh:.95,pieds:[.3,.4,.34]},
  luxe:{nom:'Limousine',quoi:'5 payouts',ok:function(F){return F.nbPay>=5},prog:function(F){return [F.nbPay,5]},vmax:48,acc:7,adh:.95},
  supercar:{nom:'Supercar',quoi:'Un compte en live',ok:function(F){return F.live>=1},prog:function(F){return [F.live,1]},vmax:80,acc:13,adh:1.3,frein:14}
};
function mdvhC(id){var V=MDVH&&MDVH[id], c=MDVH_CAT[id]||{}, d=MDVH_DEF[V&&V.cat==='moto'?'moto':'auto'], o={};for(var k in d)o[k]=d[k];for(var k2 in c)o[k2]=c[k2];o.nom=o.nom||id;return o}

/* ── Charger les modèles : un nœud par véhicule (« <id> »), sa caisse (« <id>-corps »), une géométrie par sorte de roue
   (« <id>-<roue> », centrée sur son moyeu, l'essieu le long de x), le guidon d'une moto ; les mesures dans ses extras. ── */
function mdVehiculesCharger(){
  if(mdVehiculesCharger.p)return mdVehiculesCharger.p;
  var T=THREE;
  mdVehiculesCharger.p=mdPersosScripts().then(function(){
    var L=new T.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    return new Promise(function(ok,ko){L.load(MDV_URL+'vehicules.glb',ok,undefined,ko)});
  }).then(function(g){
    g.scene.updateMatrixWorld(true);var V={};
    g.scene.children.forEach(function(n){
      var x=n.userData||{};if(!x.cat)return;
      var piece=function(nom){var o=null;n.children.forEach(function(c){if(c.name===nom)o=c});if(!o)return [];var ps=[];o.traverse(function(q){if(q.isMesh)ps.push({geo:q.geometry,mat:q.material,m:q.matrixWorld.clone()})});return ps};
      var roues=(x.roues||[]).map(function(r){return {c:new T.Vector3(r[0],r[1],r[2]),av:!!r[3],g:!!r[4],p:r[5]}});
      var geos={};roues.forEach(function(r){if(!geos[r.p])geos[r.p]=piece(n.name+'-'+r.p)});
      V[n.name]={id:n.name,cat:x.cat,corps:piece(n.name+'-corps'),guidon:piece(n.name+'-guidon'),loin:piece(n.name+'-loin'),roues:roues,geos:geos,
        L:x.long||4.4,l:x.larg||1.8,h:x.haut||1.45,emp:x.emp||2.6,voie:x.voie||1.55,r:x.r||.33,siege:x.siege||[-.36,.45,-.1],
        pivot:x.pivot||null,chasse:x.chasse||.42,peint:x.peinture||null,portes:x.portes||null,poignees:x.poignees||null,penche:x.penche!=null?x.penche:.3};
    });
    MDVH=V;return V;
  }).catch(function(e){mdVehiculesCharger.p=null;throw e});
  return mdVehiculesCharger.p;
}
function mdvhIds(cat){return MDVH?Object.keys(MDVH).filter(function(k){return !cat||MDVH[k].cat===cat}):[]}

/* ── Le rendu : toutes les voitures et les motos (garées, de la circulation, la tienne, celles des autres) en instances.
   Chaque matière d'un modèle = un appel de dessin pour tous ses exemplaires ; une seule géométrie par sorte de roue. ── */
var MDA=null;
function MdAutos(S){
  var T=THREE, self=this;this.S=S;this.ty={};
  mdvhIds().forEach(function(id){
    var V=MDVH[id], cap=id==='supercar'||id==='police'?24:56, e={V:V,cap:cap,n:0,nl:0,corps:[],guidon:[],roues:{},loin:[]};
    var faire=function(p,n,peint){
      var m=p.mat, feu=/light/i.test(m.name||''), fa=null;m.envMap=S.env;m.envMapIntensity=1;m.needsUpdate=true;if(feu)mdvhFeux(m);
      var im=new T.InstancedMesh(p.geo,m,n);im.count=0;im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.name='mdvh-'+id;
      im.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if(peint){im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);im.instanceColor.setUsage(T.DynamicDrawUsage)}
      // Les feux, exemplaire par exemplaire : allumés quand on roule, éteints une fois garé.
      if(feu){fa=new T.InstancedBufferAttribute(new Float32Array(n),1);fa.setUsage(T.DynamicDrawUsage);p.geo.setAttribute('aFeu',fa)}
      S.scene.add(im);return {im:im,m:p.m,n:0,feu:fa};
    };
    V.corps.forEach(function(p){var pe=/^peinture/.test(p.mat.name||'');e.corps.push(Object.assign(faire(p,cap,pe),{peint:pe}))});
    // Au loin : la version allégée, ses couleurs dans les sommets ; seule la carrosserie (_peint) prend la teinte.
    V.loin.forEach(function(p){mdvhLoinMat(p.mat);var o=faire(p,cap*2,true);o.im.castShadow=false;e.loin.push(o)});
    V.guidon.forEach(function(p){e.guidon.push(faire(p,cap,false))});
    Object.keys(V.geos).forEach(function(k){var nb=V.roues.filter(function(r){return r.p===k}).length;e.roues[k]=V.geos[k].map(function(p){return faire(p,cap*nb,false)})});
    self.ty[id]=e;
  });
}
MdAutos.prototype.debut=function(){for(var k in this.ty){var e=this.ty[k];e.n=0;e.nl=0;for(var r in e.roues)e.roues[r].forEach(function(w){w.n=0})}};
/* Un véhicule : sa place, son cap, son tangage et son roulis (la moto penchée), sa couleur, l'angle des roues, le braquage,
   la version lointaine ou non, les feux (allumés en roulant). */
MdAutos.prototype.ajouter=function(id,x,y,z,ry,tg,rl,coul,rot,braq,loin,feux){
  var e=this.ty[id];if(!e)return false;var T=THREE, V=e.V;
  if(!MDA)MDA={m:new T.Matrix4(),mm:new T.Matrix4(),w:new T.Matrix4(),t:new T.Matrix4(),r:new T.Matrix4(),f:new T.Matrix4().makeRotationY(Math.PI),q:new T.Quaternion(),eu:new T.Euler(0,0,0,'YXZ'),v:new T.Vector3(),un:new T.Vector3(1,1,1),ax:new T.Vector3()};
  var M=MDA;
  M.eu.set(tg||0,ry,rl||0,'YXZ');M.q.setFromEuler(M.eu);M.m.compose(M.v.set(x,y,z),M.q,M.un);
  if(loin&&e.loin.length){if(e.nl>=e.cap*2)return false;e.loin.forEach(function(c){M.mm.multiplyMatrices(M.m,c.m);c.im.setMatrixAt(e.nl,M.mm);c.im.setColorAt(e.nl,coul||MDVH_BLANC())});e.nl++;return true}
  if(e.n>=e.cap)return false;
  var n=e.n;
  e.corps.forEach(function(c){M.mm.multiplyMatrices(M.m,c.m);c.im.setMatrixAt(n,M.mm);if(c.peint)c.im.setColorAt(n,coul||MDVH_BLANC());if(c.feu)c.feu.array[n]=feux?1:0});
  // Le guidon (et la fourche) d'une moto tourne autour de la colonne de direction, inclinée de la chasse.
  var piv=V.pivot, ax=null;
  if(piv&&braq){ax=M.ax.set(0,Math.cos(V.chasse),-Math.sin(V.chasse));M.r.makeRotationAxis(ax,braq);M.t.makeTranslation(piv[0],piv[1],piv[2]).multiply(M.r).multiply(M.w.makeTranslation(-piv[0],-piv[1],-piv[2]))}
  e.guidon.forEach(function(c){if(ax)M.mm.multiplyMatrices(M.m,M.t).multiply(c.m);else M.mm.multiplyMatrices(M.m,c.m);c.im.setMatrixAt(n,M.mm)});
  // Les roues : la place du moyeu, le braquage (roues avant), la rotation autour de l'essieu ; celles de droite retournées.
  V.roues.forEach(function(w){
    var L=e.roues[w.p];if(!L)return;
    if(ax&&w.av)M.w.multiplyMatrices(M.m,M.t);else M.w.copy(M.m);
    M.w.multiply(M.mm.makeTranslation(w.c.x,w.c.y,w.c.z));
    // (une moto d'un seul bloc, sans colonne de direction à part, garde sa roue dans l'axe de sa fourche)
    if(w.av&&braq&&!ax&&V.cat!=='moto')M.w.multiply(M.mm.makeRotationY(braq));
    M.w.multiply(M.mm.makeRotationX(rot||0));
    if(!w.g&&V.cat!=='moto')M.w.multiply(M.f);
    L.forEach(function(q){M.mm.multiplyMatrices(M.w,q.m);q.im.setMatrixAt(q.n++,M.mm)});
  });
  e.n++;return true;
};
MdAutos.prototype.fin=function(){
  for(var k in this.ty){var e=this.ty[k];
    e.corps.concat(e.guidon).forEach(function(c){c.im.count=e.n;c.im.visible=e.n>0;c.im.instanceMatrix.needsUpdate=true;if(c.peint&&c.im.instanceColor)c.im.instanceColor.needsUpdate=true;if(c.feu)c.feu.needsUpdate=true});
    e.loin.forEach(function(c){c.im.count=e.nl;c.im.visible=e.nl>0;c.im.instanceMatrix.needsUpdate=true;if(c.im.instanceColor)c.im.instanceColor.needsUpdate=true});
    for(var r in e.roues)e.roues[r].forEach(function(w){w.im.count=w.n;w.im.visible=w.n>0;w.im.instanceMatrix.needsUpdate=true})}
};
var MDVH_B=null;function MDVH_BLANC(){return MDVH_B||(MDVH_B=new THREE.Color(1,1,1))}
/* Les phares et les feux (les matières « …lights » des modèles) s'allument la nuit : leur texture devient leur lueur —
   seulement sur les véhicules qui roulent (aFeu, exemplaire par exemplaire) : une voiture garée a les feux éteints. */
function mdvhFeux(m){
  if(m.userData.mdvhFeux||!m.map)return;m.userData.mdvhFeux=true;
  m.emissive=new THREE.Color(1,1,1);m.emissiveMap=m.map;m.emissiveIntensity=1.6;
  m.onBeforeCompile=function(sh){sh.uniforms.uNuit=MDV_U.uNuit;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFeu;\nvarying float vFeu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFeu=aFeu;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNuit;\nvarying float vFeu;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=uNuit*vFeu;')};
  m.customProgramCacheKey=function(){return 'mdvh-feux'};
}
/* La matière lointaine (partagée par tous les modèles) : la teinte de l'exemplaire ne colore que la carrosserie. */
function mdvhLoinMat(m){
  if(m.userData.mdvh)return;m.userData.mdvh=true;m.vertexColors=true;
  m.onBeforeCompile=function(sh){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float _peint;')
    .replace('vColor.xyz *= instanceColor.xyz;','vColor.xyz *= mix(vec3(1.0),instanceColor.xyz,_peint);')};
  m.customProgramCacheKey=function(){return 'mdvh-loin'};
}

/* ── Les véhicules garés : posés par la rue (mdBordRue) quand les modèles sont là ; chacun a son obstacle. ── */
function mdvhGarer(S,x,y,z,ry,rnd,cat){
  if(!MDVH)return false;
  var ids=mdvhIds(cat||(rnd()<.14?'moto':'auto')).filter(function(k){return k!=='police'&&k!=='supercar'||rnd()<.25});if(!ids.length)return false;
  var id=ids[Math.floor(rnd()*ids.length)], V=MDVH[id], col=mdvhObstacle(V,x,z,ry);
  var ci=Math.floor(rnd()*MDR_PEINTURES.length);
  S.garees=S.garees||[];S.garees.push({id:id,x:x,y:y,z:z,ry:ry,ci:ci,c:mdvhTeinte(id,ci),col:col,rl:mdvhBequille(V)});
  S.cols.push(col);return true;
}

function mdvhObstacle(V,x,z,ry){
  if(V.cat==='moto')return {x:x,z:z,r:V.L*.42,h:V.h,auto:true};
  var hx=V.l*.5+.05, hz=V.L*.5+.05;return {x:x,z:z,r:Math.hypot(hx,hz),h:V.h,auto:true,bx:true,hx:hx,hz:hz,c:Math.cos(ry),s:Math.sin(ry)};
}
// La teinte d'un exemplaire : seulement s'il a une carrosserie à peindre (la citadine, le taxi et la police gardent la leur —
// sinon sa version lointaine, elle, se teintait : la citadine changeait de couleur à 38 m).
function mdvhTeinte(id,ci){var V=MDVH&&MDVH[id];return !V||!V.peint?null:mdvhCouleur(ci)}
// Une moto garée penche sur sa béquille latérale, à gauche (le flanc gauche, +x, descend) ; une voiture reste droite.
function mdvhBequille(V){return V&&V.cat==='moto'?-.13:0}
// La demi-largeur de la caisse (sans les rétroviseurs) : ce qui doit passer à côté d'un autre véhicule.
function mdvhDemiL(V){return !V?.9:V.cat==='moto'?.32:Math.min(V.l*.5,V.voie*.5+.2)}
/* ── Chaque image : garés (à moins de 170 m), la circulation, le tien, ceux des autres. ── */
function mdvhFrame(S,dt){
  var A=S.autos;if(!A)return;
  var cp=S.cam.position;A.debut();
  var loin=function(x,z){var dx=x-cp.x, dz=z-cp.z;return dx*dx+dz*dz>MDVH_PRES*MDVH_PRES};
  (S.garees||[]).forEach(function(g){if(Math.abs(g.x-cp.x)>170||Math.abs(g.z-cp.z)>170)return;A.ajouter(g.id,g.x,g.y,g.z,g.ry,0,g.rl||0,g.c,0,0,loin(g.x,g.z))});
  if(S.trafic&&S.trafic.vh)S.trafic.vh.forEach(function(c){if(c.loin)return;A.ajouter(c.vh,c.x,c.y,c.z,c.ry,0,c.rl||0,c.c,c.rot,c.braq||0,loin(c.x,c.z),1)});
  var V=S.vh&&S.vh.moi;if(V)A.ajouter(V.id,V.x,V.y,V.z,V.ry,V.tg,V.rl,V.c,V.rot,V.dir,false,1);
  if(S.autres)Object.keys(S.autres).forEach(function(k){var o=S.autres[k];if(o.vh&&o.obj.visible)A.ajouter(o.vh.id,o.x,o.vh.y,o.z,o.r,0,o.vh.rl,o.vh.c,o.vh.rot,0,loin(o.x,o.z),1)});
  A.fin();
}

/* ── Monter, descendre ── */
function mdvhProche(S){
  var P=S.p, best=null, dm=3.6;
  (S.garees||[]).forEach(function(g){var V=MDVH[g.id], d=Math.hypot(g.x-P.x,g.z-P.z)-V.l*.3;if(d<dm&&Math.abs(g.y-P.y)<1.6){dm=d;best=g}});
  return best;
}
function mdvhMonter(S,g){
  if(!g||!MDVH||!MDVH[g.id])return;
  var V=MDVH[g.id];
  // La voiture garée quitte le trottoir (son obstacle aussi) ; elle devient la tienne.
  if(g.col){g.col.r=0;g.col.hx=0;g.col.hz=0;g.col.off=true}
  S.garees=(S.garees||[]).filter(function(x){return x!==g});
  S.vh.moi={id:g.id,x:g.x,y:g.y,z:g.z,ry:g.ry,v:0,dir:0,rot:0,tg:0,rl:g.rl||0,ci:g.ci||0,c:g.c,glisse:0,choc:0,t0:S.t};
  S.geste=null;S.p.v=0;S.camYaw=g.ry+Math.PI;S.camLache=0;S.p.nage=false;S.p.mouille=false;
  mdInvite(S,null);S.proche=null;S.vhProche=null;
  mdvhHud(S,true);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}
function mdvhSortir(S,force){
  var V=S.vh&&S.vh.moi;if(!V)return;
  if(!force&&Math.abs(V.v)>3){mdvhInfo(S,'Ralentis pour descendre');return}
  var M=MDVH[V.id], hx=Math.sin(V.ry), hz=Math.cos(V.ry), lx=hz, lz=-hx;
  // On descend du côté du conducteur (à gauche), sinon de l'autre côté, sinon derrière.
  var essais=[[M.l*.5+.7,0],[-(M.l*.5+.7),0],[0,-(M.L*.5+1)],[0,M.L*.5+1]], P=S.p, pose=null;
  for(var i=0;i<essais.length&&!pose;i++){var x=V.x+lx*essais[i][0]+hx*essais[i][1], z=V.z+lz*essais[i][0]+hz*essais[i][1], s=mdSolMarche(S.W,x,z);
    if(!s.ok||Math.abs(s.y-V.y)>.8)continue;var ob=mdObstacles(S,x,z), libre=true;for(var k=0;k<ob.length;k++)if(!ob[k].off&&s.y<mdHautObs(S,ob[k])-.2&&mdDedans(ob[k],x,z,1.05))libre=false;if(libre)pose={x:x,z:z,y:s.y}}
  if(!pose&&force)pose={x:V.x,z:V.z,y:V.y};
  if(!pose){mdvhInfo(S,'Pas la place de descendre ici');return}
  // Le véhicule reste où tu l'as laissé : il redevient un véhicule garé, avec son obstacle.
  var col=mdvhObstacle(M,V.x,V.z,V.ry);
  S.cols.push(col);mdGrilleAjouter(S,col);
  // (laissé par toi, peut-être en travers de la chaussée : la circulation s'arrête derrière, puis le double)
  S.garees.push({id:V.id,x:V.x,y:V.y,z:V.z,ry:V.ry,ci:V.ci,c:V.c,col:col,rl:mdvhBequille(M),laisse:true});
  S.vh.moi=null;S.moi.userData.guidon=null;P.x=pose.x;P.z=pose.z;P.y=pose.y;P.vy=0;P.sol=true;P.v=0;P.ry=V.ry;
  S.moi.rotation.set(0,P.ry,0);S.camDist=Math.min(S.camDist,9);
  mdvhHud(S,false);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}
function mdGrilleAjouter(S,o){var G=S.grille;if(!G)return;var i0=Math.floor((o.x-o.r)/12),i1=Math.floor((o.x+o.r)/12),j0=Math.floor((o.z-o.r)/12),j1=Math.floor((o.z+o.r)/12);
  for(var i=i0;i<=i1;i++)for(var j=j0;j<=j1;j++)(G[i+','+j]=G[i+','+j]||[]).push(o)}

/* ── Conduire ── */
var MDVH_T=null;
function mdConduire(S,dt){
  var V=S.vh.moi, M=MDVH[V.id], C=mdvhC(V.id), K=S.cle, j=S.joy, W=S.W, moto=M.cat==='moto';
  var gaz=K.av?1:0, frein=K.ar?1:0, vol=(K.g?1:0)-(K.d?1:0);
  if(j){gaz=Math.max(0,-j.y*1.25);frein=Math.max(0,j.y*1.25);vol=-j.x;gaz=Math.min(1,gaz);frein=Math.min(1,frein)}
  var main=!!K.saut, v=V.v, vmax=C.vmax*(K.run?1.12:1);
  // Le moteur, les freins, la marche arrière, le roulement et l'air.
  if(gaz>0){if(v<-.4)v=Math.min(0,v+C.frein*gaz*dt);else v+=C.acc*gaz*Math.max(.1,1-Math.pow(Math.max(0,v)/vmax,2))*dt}
  if(frein>0){if(v>.4)v=Math.max(0,v-C.frein*frein*dt);else v=Math.max(-C.vrev,v-C.acc*.55*frein*dt)}
  if(!gaz&&!frein){var dec=.45+.0045*v*v;v=v>0?Math.max(0,v-dec*dt):Math.min(0,v+dec*dt)}
  if(main)v=v>0?Math.max(0,v-C.frein*.75*dt):Math.min(0,v+C.frein*.75*dt);
  v=Math.max(-C.vrev,Math.min(vmax,v));
  // Le volant : moins de braquage à haute vitesse, il revient seul au centre.
  var dmax=C.dmax/(1+Math.abs(v)/11), cible=vol*dmax, vr=(vol?2.6:3.4)*dt;V.dir+=Math.max(-vr,Math.min(vr,cible-V.dir));
  // Le virage : la bicyclette (autour de l'essieu arrière) ; l'adhérence le borne ; au frein à main, l'arrière décroche.
  var w=v*Math.tan(V.dir)/M.emp, lim=C.adh*9.81*(main?.6:1), alat=Math.abs(v*w);
  if(alat>lim)w*=lim/alat;
  V.glisse+=((main&&Math.abs(v)>5?Math.sign(w)*.32:0)-V.glisse)*Math.min(1,dt*3);
  var ry2=V.ry+w*dt*(1+Math.abs(V.glisse)*.9);
  // Avancer, puis vérifier : le sol sous les roues (ni eau, ni ponton, ni marche trop haute), les obstacles.
  var hx=Math.sin(ry2), hz=Math.cos(ry2), dirx=Math.sin(ry2-V.glisse), dirz=Math.cos(ry2-V.glisse);
  var nx=V.x+dirx*v*dt, nz=V.z+dirz*v*dt, sol=mdvhSol(S,M,nx,nz,ry2,V.y);
  if(!sol){var s0=mdvhSol(S,M,V.x,V.z,ry2,V.y);if(s0)V.ry=ry2;if(!(V.choc>0))v=-v*.15;else v*=.5;V.choc=.35}
  else{V.x=nx;V.z=nz;V.ry=ry2;V.y+=(sol.y-V.y)*Math.min(1,dt*14);V.tg+=(sol.tg-V.tg)*Math.min(1,dt*8);if(!moto)V.rl+=(sol.rl-V.rl)*Math.min(1,dt*8)}
  // Les chocs : trois cercles le long de la caisse (une moto : deux) contre les immeubles, arbres, lampadaires, voitures.
  var Rr=moto?.45:M.l*.5, n=moto?[-.3,.3]:[-.33,0,.33], choc=false, px=0, pz=0;
  for(var it=0;it<2;it++)n.forEach(function(f){
    var cx=V.x+hx*f*M.L, cz=V.z+hz*f*M.L, Q={x:cx,z:cz}, ob=mdObstacles(S,cx,cz);
    for(var i=0;i<ob.length;i++){var o=ob[i];if(o.off||(o.h!=null&&V.y>mdHautObs(S,o)-.1))continue;if(mdRepousse(o,Q,Rr))choc=true}
    if(S.trafic&&S.trafic.v)S.trafic.v.forEach(function(c){var ex=Q.x-c.x, ez=Q.z-c.z, d=Math.hypot(ex,ez), rr=Rr+.95;if(d<rr&&d>1e-3&&Math.abs(c.y-V.y)<2){Q.x=c.x+ex/d*rr;Q.z=c.z+ez/d*rr;choc=true}});
    V.x+=Q.x-cx;V.z+=Q.z-cz;px+=Q.x-cx;pz+=Q.z-cz;
  });
  if(choc){var pl=Math.hypot(px,pz)||1, face=(px*dirx+pz*dirz)/pl*(v<0?-1:1);if(face<-.55&&!(V.choc>0)){v=-v*.2;V.choc=.35}else v*=.9}
  V.choc=Math.max(0,(V.choc||0)-dt);
  V.v=v;
  // Les roues tournent (rayon r), la moto se penche dans le virage (l'accélération latérale), le cadre suit.
  V.rot=(V.rot+v*dt/M.r)%(Math.PI*2);
  if(moto){var pen=Math.atan(v*w/9.81);pen=Math.max(-.62,Math.min(.62,pen));V.rl+=(-pen-V.rl)*Math.min(1,dt*5);if(Math.abs(v)<1)V.rl+=(.0-V.rl)*Math.min(1,dt*3)}
  // Le conducteur : assis à sa place, il suit le véhicule.
  var P=S.p, st=MDVH_T||(MDVH_T={m:new THREE.Matrix4(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),v:new THREE.Vector3(),u:new THREE.Vector3(1,1,1)});
  st.e.set(V.tg,V.ry,V.rl,'YXZ');st.q.setFromEuler(st.e);st.m.compose(st.v.set(V.x,V.y,V.z),st.q,st.u);
  st.v.set(M.siege[0],M.siege[1],M.siege[2]).applyMatrix4(st.m);P.x=st.v.x;P.y=st.v.y;P.z=st.v.z;P.ry=V.ry;P.v=0;P.sol=true;P.vy=0;
  S.moi.quaternion.copy(st.q);mdvhPoignees(S.moi,M,st.m,V.dir);
  // La caméra : derrière le véhicule (elle s'y remet seule quand tu ne regardes plus autour), plus loin à pleine vitesse.
  S.camLache=(S.camLache||0)+dt;
  if(S.camLache>1.2){var cy=V.ry+Math.PI+(v<-1?Math.PI:0), dy=((cy-S.camYaw+Math.PI*3)%(Math.PI*2))-Math.PI;S.camYaw+=dy*Math.min(1,dt*(1.6+Math.abs(v)*.06))}
  var fov=55+Math.min(9,Math.abs(v)*.16);if(Math.abs(S.cam.fov-fov)>.05){S.cam.fov+=(fov-S.cam.fov)*Math.min(1,dt*2);S.cam.updateProjectionMatrix()}
  mdCamSuivre(S,dt,V.x,V.y+M.h*.72,V.z,C.cam+Math.min(2.4,Math.abs(v)*.05),.2);
  mdvhHudMaj(S,v);
  // Où es-tu ?
  var il=mdIleDe(W,V.x,V.z), z0=il?(il.hub?'La Cité du Trésor':il.nom):'En mer';
  if(mdSurPont(W,V.x,V.z))z0='Sur le pont'+(il&&!il.hub?' de '+il.nom:'');
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
}
/* Le sol sous les quatre roues (deux pour une moto) : null s'il manque (eau, bord du pont, ponton) ou s'il monte trop
   d'un coup (un mur, un escalier) ; sinon la hauteur, le tangage et le roulis. Une bordure de trottoir (15 cm) passe. */
function mdvhSol(S,M,x,z,ry,y0){
  var W=S.W, hx=Math.sin(ry), hz=Math.cos(ry), lx=hz, lz=-hx, e=M.emp*.5, v=M.cat==='moto'?0:M.voie*.5, ys=[], moto=M.cat==='moto';
  var pts=moto?[[e,0],[-e,0]]:[[e,v],[e,-v],[-e,v],[-e,-v]];
  for(var i=0;i<pts.length;i++){
    var px=x+hx*pts[i][0]+lx*pts[i][1], pz=z+hz*pts[i][0]+lz*pts[i][1], s=mdSolMarche(W,px,pz);
    if(!s.ok)return null;
    if(s.pont){var P=mdSurPont(W,px,pz);if(P&&P.P&&(P.P.type==='ponton'||(P.P.type==='passerelle'&&!moto)))return null}
    if(s.y-y0>.42)return null;
    ys.push(s.y);
  }
  if(moto)return {y:(ys[0]+ys[1])/2,tg:-Math.atan2(ys[0]-ys[1],M.emp),rl:0};
  var av=(ys[0]+ys[1])/2, ar=(ys[2]+ys[3])/2, g=(ys[0]+ys[2])/2, d=(ys[1]+ys[3])/2;
  return {y:(av+ar)/2,tg:-Math.atan2(av-ar,M.emp),rl:Math.atan2(g-d,M.voie)};
}

/* ── L'interface : l'invite (monter), le tableau de bord (vitesse, descendre), « Mes véhicules ». ── */
function mdvhInvite(S,g){
  var C=mdvhC(g.id);
  mdInvite(S,'<b>'+mdE(C.nom)+'</b><span>'+(MDVH[g.id].cat==='moto'?'Une moto garée':'Une voiture garée')+'</span><button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Conduire</button>');
}
function mdvhInfo(S,txt){var h=document.getElementById('md-vh');if(!h)return;var i=h.querySelector('.md-vh-i');if(!i)return;i.textContent=txt;i.classList.add('on');clearTimeout(S.vhInfoT);S.vhInfoT=setTimeout(function(){i.classList.remove('on')},1800)}
function mdvhHud(S,on){
  var h=document.getElementById('md-vh');if(!h)return;
  if(!on){h.classList.remove('on');document.getElementById('md').classList.remove('md-au-volant');return}
  var V=S.vh.moi, C=mdvhC(V.id);
  h.innerHTML='<div class="md-vh-c"><b id="md-vh-v">0</b><em>km/h</em></div><div class="md-vh-n"><b>'+mdE(C.nom)+'</b><span><kbd>Z</kbd><kbd>S</kbd> · <kbd>Q</kbd><kbd>D</kbd> · <kbd>Espace</kbd> frein à main</span></div>'
    +'<button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Descendre</button><i class="md-vh-i"></i>';
  h.classList.add('on');document.getElementById('md').classList.add('md-au-volant');
}
function mdvhHudMaj(S,v){var b=document.getElementById('md-vh-v');if(!b)return;var k=String(Math.round(Math.abs(v)*3.6));if(b.textContent!==k)b.textContent=k;var c=document.querySelector('#md-vh .md-vh-c');if(c)c.style.setProperty('--p',Math.min(1,Math.abs(v)/mdvhC(S.vh.moi.id).vmax).toFixed(3))}
/* « Mes véhicules » : chaque modèle, débloqué ou non (comme les skins) ; « Prendre le volant » l'amène à côté de toi. */
function mdVehiculesOuvrir(){
  var S=MD;if(!S)return;var pan=document.getElementById('md-pan');if(!pan)return;
  if(!MDVH){pan.innerHTML='<header><div><b>Mes véhicules</b><em>Les voitures et les motos arrivent…</em></div><button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header>';pan.classList.add('on');return}
  var F=S.F||mdFaits(), ordre=Object.keys(MDVH_CAT).filter(function(k){return MDVH[k]});
  mdvhIds().forEach(function(k){if(ordre.indexOf(k)<0)ordre.push(k)});
  var cartes=ordre.map(function(id){var C=mdvhC(id), ok=!C.ok||C.ok(F), pr=!ok&&C.prog?C.prog(F):null;
    return '<div class="md-vc'+(ok?'':' bloque')+'"><span class="md-vc-i">'+mdIco(MDVH[id].cat==='moto'?'moto':'auto')+'</span><div><b>'+mdE(C.nom)+'</b><em>'+(ok?Math.round(C.vmax*3.6)+' km/h':mdE(C.quoi)+(pr?' · '+Math.min(pr[0],pr[1])+' / '+pr[1]:''))+'</em></div>'
      +(ok?'<button type="button" class="md-btn" onclick="mdVehiculeAppeler(\''+id+'\')">Prendre le volant</button>':'<i class="md-vc-k" aria-hidden="true">'+mdIco('cadenas')+'</i>')+'</div>'}).join('');
  pan.innerHTML='<header><div><b>Mes véhicules</b><em>Débloqués par tes séances, tes validations et tes payouts. Une voiture garée se conduit aussi : approche-toi et appuie sur <kbd>E</kbd>.</em></div>'
    +'<button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header><div class="md-pan-b"><div class="md-vcs">'+cartes+'</div></div>';
  pan.classList.add('on');
}
function mdVehiculeAppeler(id){
  var S=MD;if(!S||!MDVH||!MDVH[id]||S.mode!=='marche')return;
  if(S.vh.moi){if(Math.abs(S.vh.moi.v)>3)return;mdvhSortir(S);if(S.vh.moi)return}
  var M=MDVH[id], P=S.p, ry=P.ry, hx=Math.sin(ry), hz=Math.cos(ry), lx=hz, lz=-hx, pose=null;
  // Une place libre et plate à côté de toi (à droite, à gauche, devant, derrière).
  var essais=[[-(M.l*.5+1.3),0],[M.l*.5+1.3,0],[0,M.L*.5+1.5],[0,-(M.L*.5+1.5)],[-(M.l*.5+3),0],[M.l*.5+3,0]];
  for(var i=0;i<essais.length&&!pose;i++){var x=P.x+lx*essais[i][0]+hx*essais[i][1], z=P.z+lz*essais[i][0]+hz*essais[i][1], s=mdvhSol(S,M,x,z,ry,P.y+.3);
    if(!s)continue;var ok=true;[-.35,0,.35].forEach(function(f){var cx=x+hx*f*M.L, cz=z+hz*f*M.L, ob=mdObstacles(S,cx,cz);for(var k=0;k<ob.length;k++)if(!ob[k].off&&s.y<mdHautObs(S,ob[k])-.2&&mdDedans(ob[k],cx,cz,1.1))ok=false});
    if(ok)pose={x:x,z:z,y:s.y}}
  if(!pose){mdInvite(S,'<b>Pas la place ici</b><span>Va sur une rue dégagée pour appeler ton véhicule.</span>');document.getElementById('md-invite').classList.add('info');return}
  mdPanFermer();
  var ci=Math.floor(Math.random()*MDR_PEINTURES.length), g={id:id,x:pose.x,y:pose.y,z:pose.z,ry:ry,ci:ci,c:mdvhTeinte(id,ci),col:null};
  (S.garees=S.garees||[]).push(g);mdvhMonter(S,g);
}

/* ── Les conducteurs de la circulation (PNJ, choix de l'utilisateur) : des passants au volant et en selle. Une poignée de
   personnages (10, 6 au doigt), aux tenues, coiffures, corps et teints variés, prend place dans les véhicules qui roulent
   le plus près — d'abord les motos, jusqu'à 120 m (une moto ne roule pas sans pilote), puis les voitures, jusqu'à 36 m
   (au-delà, la voiture est dans sa version allégée, aux vitres sombres). Libéré, un PNJ disparaît ; repris, il s'assoit
   dans un autre véhicule. Animés à plein régime de près, plus rarement au loin, pas du tout hors de l'écran. ── */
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
  // Qui conduit quoi (refait trois fois par seconde) : les motos d'abord, puis les voitures, du plus près au plus loin.
  S.pnjT-=dt;
  if(S.pnjT<=0){S.pnjT=.3;
    var vx=[];S.trafic.vh.forEach(function(c){var M=c.vh&&MDVH[c.vh];if(!M||c.loin)return;var d=Math.hypot(c.x-cp.x,c.z-cp.z), moto=M.cat==='moto';if(d<(moto?120:36))vx.push({c:c,p:(moto?0:500)+d})});
    vx.sort(function(a,b){return a.p-b.p});var voulus=vx.slice(0,L.length).map(function(v){return v.c});
    var pris=[];L.forEach(function(o){if(o.c&&voulus.indexOf(o.c)>=0)pris.push(o.c);else{o.c=null;o.obj.visible=false;o.obj.userData.guidon=null}});
    voulus.forEach(function(c){if(pris.indexOf(c)>=0)return;for(var i=0;i<L.length;i++)if(!L[i].c){L[i].c=c;L[i].acc=1;pris.push(c);break}});
  }
  var st=MDPNJ_T||(MDPNJ_T={m:new T.Matrix4(),q:new T.Quaternion(),e:new T.Euler(0,0,0,'YXZ'),v:new T.Vector3(),u:new T.Vector3(1,1,1),fr:new T.Frustum(),pm:new T.Matrix4(),sp:new T.Sphere(new T.Vector3(),1.4)});
  S.cam.updateMatrixWorld();st.pm.multiplyMatrices(S.cam.projectionMatrix,S.cam.matrixWorldInverse);st.fr.setFromProjectionMatrix(st.pm);
  L.forEach(function(o){
    var c=o.c;if(!c)return;var M=MDVH[c.vh];
    // Assis à la place du conducteur, comme le véhicule (son cap, la moto penchée), les mains aux poignées.
    st.e.set(0,c.ry,c.rl||0,'YXZ');st.q.setFromEuler(st.e);st.m.compose(st.v.set(c.x,c.y,c.z),st.q,st.u);
    st.v.set(M.siege[0],M.siege[1],M.siege[2]).applyMatrix4(st.m);
    o.obj.position.copy(st.v);o.obj.quaternion.copy(st.q);o.obj.visible=true;
    mdvhPoignees(o.obj,M,st.m,c.braq||0);
    var d=Math.hypot(c.x-cp.x,c.z-cp.z), pas=d<25?0:d<60?1/15:1/6;o.acc+=dt;
    st.sp.center.copy(st.v);
    if(o.acc>=pas&&st.fr.intersectsSphere(st.sp)){o.obj.updateMatrixWorld(true);mdAnimer(o.obj,Math.min(o.acc,.2),0,false,mdvhGeste(c.vh),S.t);o.acc=0}
  });
}

/* ── Le réseau : ton véhicule dans le champ g, celui des autres reconnu et dessiné (leur personnage au volant). ── */
function mdvhCode(S){var V=S.vh&&S.vh.moi;if(!V)return '';return 'v:'+V.id+'.'+(V.ci||0)+'.'+Math.round(V.v)}
function mdvhLire(g){var m=/^v:([a-z_0-9]+)\.(\d+)\.(-?\d+)$/.exec(String(g||''));if(!m||!MDVH||!MDVH[m[1]])return null;return {id:m[1],ci:+m[2],v:+m[3]}}
function mdvhAutre(S,o,dt){
  var L=mdvhLire(o.g);
  if(!L){if(o.vh){o.vh=null;o.obj.quaternion.set(0,0,0,1);o.obj.userData.guidon=null}return false}
  var M=MDVH[L.id];if(!o.vh||o.vh.id!==L.id)o.vh={id:L.id,y:o.y,rot:0,rl:0,c:null};
  o.vh.c=mdvhTeinte(L.id,L.ci);o.vh.v=L.v;
  var sol=mdSolMarche(S.W,o.x,o.z);o.vh.y=sol.ok?sol.y:o.y;
  o.vh.rot=(o.vh.rot+L.v*dt/M.r)%(Math.PI*2);
  // Son personnage, assis au volant.
  var st=MDVH_T||(MDVH_T={m:new THREE.Matrix4(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),v:new THREE.Vector3(),u:new THREE.Vector3(1,1,1)});
  st.e.set(0,o.r,o.vh.rl,'YXZ');st.q.setFromEuler(st.e);st.m.compose(st.v.set(o.x,o.vh.y,o.z),st.q,st.u);
  st.v.set(M.siege[0],M.siege[1],M.siege[2]).applyMatrix4(st.m);o.obj.position.copy(st.v);o.obj.quaternion.copy(st.q);
  mdvhPoignees(o.obj,M,st.m,0);
  return true;
}
/* Les poignées d'une moto dans le monde (pour les mains du pilote) : relevées sur le modèle (extras), elles tournent avec le
   guidon autour de la colonne de direction quand il en a une ; l'inclinaison du buste est celle du modèle. Rien pour une voiture. */
function mdvhPoignees(obj,M,m,braq){
  if(M.cat!=='moto'||!M.poignees){obj.userData.guidon=null;return}
  var T=THREE, G=obj.userData.guidon||(obj.userData.guidon={g:new T.Vector3(),d:new T.Vector3(),pen:.3}), q=M.poignees, p=M.pivot, b=p?(braq||0):0, c=Math.cos(b), s=Math.sin(b);
  [[G.g,q[0]],[G.d,-q[0]]].forEach(function(e){var rx=e[1]-(p?p[0]:0), rz=q[2]-(p?p[2]:0);e[0].set((p?p[0]:0)+rx*c+rz*s,q[1],(p?p[2]:0)-rx*s+rz*c).applyMatrix4(m)});
  // Les pieds sur les repose-pieds (fixés au cadre : ils ne tournent pas avec le guidon).
  var pi=(MDVH_CAT[M.id]||{}).pieds;
  if(pi){if(!G.pg){G.pg=new T.Vector3();G.pd=new T.Vector3()}G.pg.set(pi[0],pi[1],pi[2]).applyMatrix4(m);G.pd.set(-pi[0],pi[1],pi[2]).applyMatrix4(m)}else G.pg=G.pd=null;
  G.pen=M.penche;
}
function mdvhGeste(id){return MDVH&&MDVH[id]&&MDVH[id].cat==='moto'?'moto':'conduite'}
var MDVH_COUL=[];function mdvhCouleur(i){if(!MDVH_COUL.length)MDR_PEINTURES.forEach(function(h){MDVH_COUL.push(new THREE.Color(h).convertSRGBToLinear())});return MDVH_COUL[Math.max(0,i)%MDVH_COUL.length]}
