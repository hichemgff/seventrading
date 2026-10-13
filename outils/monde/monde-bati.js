/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — l'atelier des volumes (outils/monde/) : les matières à couleurs de sommets, les formes de base,
   le chantier qui empile des pièces puis les fusionne (une géométrie par matière, peu d'appels de dessin), et les
   yachts. La ville elle-même (immeubles, rues, ponts) est dans monde-ville.js et monde-rue.js.
   ══════════════════════════════════════════════════════════════════════ */
var MD_MATS=null, MD_GEO=null;
function mdMatieres(){
  if(MD_MATS)return MD_MATS;
  var T=THREE, std=function(o){return new T.MeshStandardMaterial(Object.assign({vertexColors:true},o))};
  MD_MATS={
    pierre:std({roughness:.92,metalness:0}),
    enduit:std({roughness:.96,metalness:0}),
    bois:std({roughness:.82,metalness:0}),
    tuile:std({roughness:.72,metalness:0}),
    metal:std({roughness:.45,metalness:.65}),
    or:std({roughness:.28,metalness:1}),
    verre:new T.MeshStandardMaterial({color:0x26323C,emissive:0xffb35a,emissiveIntensity:.06,roughness:.12,metalness:.55}),
    tissu:std({roughness:.9,metalness:0,side:T.DoubleSide}),
    feuille:std({roughness:.88,metalness:0}),
    lumiere:new T.MeshBasicMaterial({color:0xffd9a0})
  };
  // Le métal ne brille que s'il reflète quelque chose : le ciel (sans lui, le dôme d'or du temple était noir).
  // Le reflet du ciel est la lumière d'ambiance de tout le monde (et ce qui fait briller le métal, l'or et le verre).
  var env=MD&&MD.env;
  if(env)Object.keys(MD_MATS).forEach(function(k){var m=MD_MATS[k];if(m.isMeshStandardMaterial){m.envMap=env;m.envMapIntensity=1}});
  return MD_MATS;
}
function mdGeos(){
  if(MD_GEO)return MD_GEO;
  var T=THREE, ni=function(g){return g.index?g.toNonIndexed():g};
  MD_GEO={
    boite:ni(new T.BoxGeometry(1,1,1)),
    cyl:ni(new T.CylinderGeometry(1,1,1,14)),
    cyl8:ni(new T.CylinderGeometry(1,1,1,8)),
    cyl6:ni(new T.CylinderGeometry(1,1,1,6)),
    cone:ni(new T.ConeGeometry(1,1,16)),
    cone8:ni(new T.ConeGeometry(1,1,8)),
    pyr:ni(new T.ConeGeometry(1,1,4)),
    sphere:ni(new T.SphereGeometry(1,14,10)),
    sph6:ni(new T.SphereGeometry(1,8,6)),
    dome:ni(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2)),
    plan:ni(new T.PlaneGeometry(1,1)),
    roche:ni(new T.DodecahedronGeometry(1,0))
  };
  return MD_GEO;
}
/* Le chantier : on y empile des pièces (forme, place, taille, rotation, couleur, matière), puis on fusionne. */
function MdChantier(){this.parts={};this.base=null;this.cols=[]}
MdChantier.prototype.poser=function(x,y,z,ry,s){
  var T=THREE;this.base=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,0)),new T.Vector3(s||1,s||1,s||1));
  this.bx=x;this.by=y;this.bz=z;this.bry=ry||0;
};
MdChantier.prototype.p=function(mat,forme,x,y,z,sx,sy,sz,coul,ry,rx,rz){
  var T=THREE, m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(sx,sy,sz));
  if(this.base)m.premultiply(this.base);
  (this.parts[mat]=this.parts[mat]||[]).push({g:mdGeos()[forme],m:m,c:new T.Color(coul).convertSRGBToLinear()});
};
/* Un collisionneur au sol (cercle), en coordonnées du monde. */
MdChantier.prototype.bloque=function(lx,lz,r,h){
  var c=Math.cos(this.bry), s=Math.sin(this.bry);
  this.cols.push({x:this.bx+lx*c+lz*s,z:this.bz-lx*s+lz*c,r:r,h:h||10});
};
MdChantier.prototype.fusion=function(groupe,ombre){
  var T=THREE, M=mdMatieres(), self=this;
  Object.keys(this.parts).forEach(function(k){
    var L=self.parts[k], n=0;L.forEach(function(q){n+=q.g.attributes.position.count});
    var pos=new Float32Array(n*3), nor=new Float32Array(n*3), col=new Float32Array(n*3), v=new T.Vector3(), nm=new T.Matrix3(), o=0;
    L.forEach(function(q){
      var a=q.g.attributes.position, b=q.g.attributes.normal;nm.getNormalMatrix(q.m);
      for(var i=0;i<a.count;i++){
        v.fromBufferAttribute(a,i).applyMatrix4(q.m);pos[o*3]=v.x;pos[o*3+1]=v.y;pos[o*3+2]=v.z;
        v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();nor[o*3]=v.x;nor[o*3+1]=v.y;nor[o*3+2]=v.z;
        col[o*3]=q.c.r;col[o*3+1]=q.c.g;col[o*3+2]=q.c.b;o++;
      }
    });
    var g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));
    g.computeBoundingSphere();
    var mesh=new T.Mesh(g,M[k]);
    mesh.castShadow=ombre!==false&&k!=='verre'&&k!=='lumiere';mesh.receiveShadow=k!=='lumiere'&&k!=='verre';
    groupe.add(mesh);
  });
  this.parts={};
};

/* ── Les teintes, prises au vrai. ── */
var MDC={pierre:0xCFC8BA,pierreF:0xA39C90,pierreS:0x857F76,enduit:0xF1EBDD,enduitR:0xEBD9BC,chene:0x5C3E26,cheneF:0x3E2A1A,
  tuile:0xA4563A,tuileF:0x7E3F2B,ardoise:0x47505A,ardoiseF:0x343B44,porte:0x5A3920,volet:0x47705A,suie:0x5C5650,brule:0x3A2C24,
  vert:0x1F7A48,violet:0x5B3AA8,or:0xD9B44A,blanc:0xF2EEE6,toile:0xEDE3CC,corde:0x8A7350};

/* ── Un yacht moderne : une coque à étrave fine et tableau arrière (gelcoat blanc, liston bleu nuit à la flottaison),
   un pont de teck, trois ponts de superstructure en retrait aux vitrages fumés, un fly et son arceau radar, des
   garde-corps d'inox. Un yacht « payout » porte des listons et un pavillon d'or. Le long de +z, l'étrave devant. ── */
function mdYachtCoque(L,B,F){
  var T=THREE, n=26, pos=[], idx=[], m=7;
  var demi=function(t){return B/2*(t<.62?.97+.03*Math.sin(t/.62*Math.PI/2):Math.pow(Math.cos((t-.62)/.38*Math.PI/2),.75))};
  var franc=function(t){return F*(.92+.25*Math.pow(t,2.2))};
  var tirant=function(t){return 1.15*(t<.8?1:1-(t-.8)/.2*.65)};
  for(var i=0;i<=n;i++){var t=i/n, z=(t-.5)*L, w=Math.max(.04,demi(t)), h=franc(t), d=tirant(t);
    // Une section : quille, bouchain, flanc évasé jusqu'au livet (la moitié tribord, puis la moitié bâbord en miroir).
    var sect=[[0,-d],[w*.42,-d*.62],[w*.86,-d*.18],[w*.97,.25],[w,h*.55],[w*1.01,h*.9],[w*1.0,h]];
    sect.forEach(function(q){pos.push(q[0],q[1],z)});
    sect.forEach(function(q){pos.push(-q[0],q[1],z)});
  }
  var st=m*2;
  for(var i2=0;i2<n;i2++)for(var j=0;j<m-1;j++){
    var a=i2*st+j, b=a+1, c=a+st, d2=c+1;idx.push(a,b,c,b,d2,c);
    var a2=i2*st+m+j, b2=a2+1, c2=a2+st, d3=c2+1;idx.push(a2,c2,b2,b2,c2,d3);
  }
  // Le tableau arrière : la section 0 fermée.
  for(var j2=0;j2<m-1;j2++){idx.push(j2,m+j2,j2+1,j2+1,m+j2,m+j2+1)}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return {g:g,demi:demi,franc:franc};
}
function mdYacht(groupe,L,or){
  var T=THREE, M=mdMatieres(), B=L/4.3, F=1.25+L*.03, nav=new T.Group(), co=mdYachtCoque(L,B,F);
  // La coque : gelcoat blanc, le liston de flottaison dessiné par un dégradé de couleurs de sommets.
  var col=[], p=co.g.attributes.position, blanc=new T.Color(0xF4F4F2).convertSRGBToLinear(), bleu=new T.Color(or?0x1B2433:0x16233A).convertSRGBToLinear(), anti=new T.Color(0x2A2E36).convertSRGBToLinear(), c=new T.Color();
  for(var i=0;i<p.count;i++){var y=p.getY(i);c.copy(y<-.05?anti:(y<.42?bleu:blanc));col.push(c.r,c.g,c.b)}
  co.g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  var coque=new T.Mesh(co.g,new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.05,envMap:MD.env,envMapIntensity:1,side:T.DoubleSide}));
  coque.castShadow=true;coque.receiveShadow=true;nav.add(coque);
  var C=new MdChantier(), d=MDC, teck=0x9A6A3E, inox=0xC8CCD0;
  // Le pont de teck.
  for(var k=0;k<14;k++){var t0=k/14, t1=(k+1)/14, z0=(t0-.5)*L, z1=(t1-.5)*L, w=Math.min(co.demi(t0),co.demi(t1))*1.98-.2, h=Math.min(co.franc(t0),co.franc(t1));
    if(w>.3)C.p('bois','boite',0,h-.04,(z0+z1)/2,w,.08,z1-z0+.02,teck)}
  // La superstructure : trois ponts en retrait, vitrés de fumé, le fly et son arceau.
  var hp=co.franc(.5), dk=[[.12,.72,.78,2.1],[.2,.64,.66,2],[.3,.52,.5,1.6]];
  dk.forEach(function(q,i){var z0=(q[0]-.5)*L, z1=(q[1]-.5)*L, w=B*q[2], y0=hp+i*2.15, h=q[3];
    C.p('enduit','boite',0,y0+h/2,(z0+z1)/2,w,h,z1-z0,0xF6F6F4);
    C.p('verre','boite',0,y0+h*.55,(z0+z1)/2,w+.04,h*.42,(z1-z0)*.86,0);
    C.p('verre','boite',0,y0+h*.55,z1-.25,w*.86,h*.46,.6,0,0,-.5);
    if(or)C.p('or','boite',0,y0+h+.03,(z0+z1)/2,w+.06,.06,z1-z0+.06,d.or);
  });
  var yf=hp+3*2.15+.2;
  C.p('metal','boite',0,yf+1.5,(.33-.5)*L,B*.5,.18,.3,inox);
  [-1,1].forEach(function(s){C.p('metal','boite',s*B*.24,yf+.75,(.33-.5)*L,.16,1.5,.3,inox)});
  C.p('enduit','cyl',0,yf+1.85,(.33-.5)*L,.5,.35,.5,0xF2F2F2);C.p('metal','cyl8',0,yf+2.6,(.33-.5)*L,.05,1.4,.05,inox);
  // Les garde-corps d'inox autour du pont, la plate-forme de bain à l'arrière.
  for(var q2=0;q2<18;q2++){var t2=.06+q2/18*.84, z2=(t2-.5)*L, w2=co.demi(t2)*.97, h2=co.franc(t2);
    [-1,1].forEach(function(s){C.p('metal','cyl8',s*w2,h2+.5,z2,.025,1,.025,inox)})}
  C.p('bois','boite',0,.55,-L/2-.6,B*.9,.12,1.3,teck);
  C.fusion(nav,true);
  // Le pavillon (vert ; d'or pour un payout).
  var pav=new T.Mesh(new T.PlaneGeometry(1.4,.9),new T.MeshStandardMaterial({color:or?0xD4AF37:0x2FCB6E,roughness:.7,metalness:or?.6:0,side:T.DoubleSide,envMap:MD.env}));
  pav.position.set(0,co.franc(0)+1.6,-L/2+.6);pav.rotation.y=Math.PI/2;nav.add(pav);
  var mat=new T.Mesh(new T.CylinderGeometry(.03,.03,1.8,6),new T.MeshStandardMaterial({color:inox,metalness:.9,roughness:.3,envMap:MD.env}));mat.position.set(0,co.franc(0)+.9,-L/2+.2);nav.add(mat);
  groupe.add(nav);
  return nav;
}

/* ── Les vrais bateaux (3d/ville/bateaux.glb, modèles CC BY 4.0 : auteurs dans 3d/ville/LICENCE.txt) ──
   « Superyacht » (40 m : un par payout), « Yacht » (24 m), « Voilier » (17 m, voiles hautes) et « Voilier_amarre »
   (le même, voiles affalées, au port). La flotte est dessinée en instances : chaque matière d'un modèle = un appel de
   dessin pour tous les bateaux de ce modèle. Sans le fichier, le yacht dessiné d'autrefois (mdYacht) les remplace. */
var MDB=null;
function mdBateauxCharger(){
  if(mdBateauxCharger.p)return mdBateauxCharger.p;
  var T=THREE;
  mdBateauxCharger.p=mdPersosScripts().then(function(){
    var L=new T.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    return new Promise(function(ok,ko){L.load(MDV_URL+'bateaux.glb',ok,undefined,ko)});
  }).then(function(g){
    g.scene.updateMatrixWorld(true);var B={};
    g.scene.children.forEach(function(n){
      var prims=[];n.traverse(function(o){if(o.isMesh)prims.push({geo:o.geometry,mat:o.material,m:o.matrixWorld.clone()})});
      var x=n.userData||{};B[n.name]={nom:n.name,prims:prims,pav:x.pavillon||[0,8,0],L:x.longueur||20,l:x.largeur||5,h:x.hauteur||8};
    });
    MDB=B;return B;
  }).catch(function(e){mdBateauxCharger.p=null;throw e});
  return mdBateauxCharger.p;
}
/* Un bateau de la flotte : un repère (Object3D) que le jeu déplace ; ses instances le suivent (mdFlotteSync). */
function mdBateau(flotte,type,L,or){
  if(MDB&&MDB[type]){var g=new THREE.Object3D();g.userData.type=type;g.userData.or=!!or;flotte.add(g);return g}
  return mdYacht(flotte,L,or);
}
function mdFlotteInstances(S,flotte){
  var T=THREE, par={}, drap=[];
  S.navires.forEach(function(N){var ty=N.n.userData.type;if(!ty)return;(par[ty]=par[ty]||[]).push(N.n);drap.push(N.n)});
  S.flotteI=[];
  Object.keys(par).forEach(function(ty){
    var B=MDB[ty], liste=par[ty];
    B.prims.forEach(function(p){
      // (le reflet du ciel de ce monde-ci : les matières restent d'une ouverture à l'autre, le reflet change)
      var m=p.mat;m.envMap=S.env;m.envMapIntensity=1;m.needsUpdate=true;
      var im=new T.InstancedMesh(p.geo,m,liste.length);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.name='mdb-'+ty;
      flotte.add(im);S.flotteI.push({im:im,m:p.m,liste:liste});
    });
  });
  // Les pavillons en tête de mât : d'or pour un payout, verts sinon ; ils flottent dans le vent de Paris.
  if(drap.length){
    var g=new T.PlaneGeometry(1.6,1,8,1);g.translate(.8,-.5,0);
    var mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.75,metalness:0,side:T.DoubleSide,envMap:S.env,envMapIntensity:1});
    mat.onBeforeCompile=function(sh){sh.uniforms.uTemps=MDV_U.uTemps;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTemps;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat mdOnd=position.x/1.6;float mdPh=0.;\n#ifdef USE_INSTANCING\nmdPh=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;\n#endif\ntransformed.z+=sin(position.x*3.1-uTemps*6.5+mdPh)*.16*mdOnd;transformed.y-=mdOnd*mdOnd*.08;');};
    mat.customProgramCacheKey=function(){return 'mdb-pavillon'};
    var dr=new T.InstancedMesh(g,mat,drap.length), or=new T.Color(0xD4AF37).convertSRGBToLinear(), vert=new T.Color(0x2FCB6E).convertSRGBToLinear();
    var cols=drap.map(function(n){return n.userData.or?or:vert});cols.forEach(function(c,i){dr.setColorAt(i,c)});
    dr.castShadow=true;dr.frustumCulled=false;dr.name='mdb-pavillons';flotte.add(dr);S.flotteDr={im:dr,liste:drap,cols:cols};
  }
  mdFlotteSync(S);
}
var MDB_M=null;
/* Chaque image : les instances suivent leurs repères. Seuls les bateaux dans le champ de la caméra (celui de l'image d'avant,
   avec de la marge) sont dessinés — et font de l'ombre : les autres passent en fin de liste, hors du compte. */
function mdFlotteSync(S){
  if(!S.flotteI)return;
  var T=THREE;if(!MDB_M)MDB_M={m:new T.Matrix4(),pm:new T.Matrix4(),f:new T.Frustum(),sp:new T.Sphere(),q:new T.Quaternion(),v:new T.Vector3(),s:new T.Vector3(1,1,1),y:new T.Vector3(0,1,0)};var M=MDB_M;
  var cam=S.cam;cam.updateMatrixWorld();M.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);M.f.setFromProjectionMatrix(M.pm);
  var vu=function(n){var B=MDB[n.userData.type];M.sp.center.set(n.position.x,B.h*.4,n.position.z);M.sp.radius=B.L*.55+B.h*.5+4;return M.f.intersectsSphere(M.sp)};
  S.flotteI.forEach(function(e){
    var j=0;e.liste.forEach(function(n){if(!vu(n))return;n.updateMatrix();M.m.multiplyMatrices(n.matrix,e.m);e.im.setMatrixAt(j++,M.m)});
    e.im.count=j;e.im.instanceMatrix.needsUpdate=true});
  var D=S.flotteDr;if(!D)return;
  var v=S.ciel2?S.ciel2.vent:{x:1,y:.3}, a=Math.atan2(-v.y,v.x), j=0;M.q.setFromAxisAngle(M.y,a);
  D.liste.forEach(function(n,i){if(!vu(n))return;var p=MDB[n.userData.type].pav;M.v.set(p[0],p[1],p[2]).applyMatrix4(n.matrix);M.m.compose(M.v,M.q,M.s);
    D.im.setMatrixAt(j,M.m);D.im.setColorAt(j,D.cols[i]);j++});
  D.im.count=j;D.im.instanceMatrix.needsUpdate=true;if(D.im.instanceColor)D.im.instanceColor.needsUpdate=true;
}
