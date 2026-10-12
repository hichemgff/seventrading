/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — l'atelier des volumes (outils/monde/) : les matières à couleurs de sommets, les formes de base,
   le chantier qui empile des pièces puis les fusionne (une géométrie par matière, peu d'appels de dessin), et les
   navires de l'Antiquité. La cité elle-même (édifices, voies, ponts) est dans monde-ville.js et monde-rue.js.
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

/* ── Les navires de l'Antiquité (choix de l'utilisateur : « des bateaux anciens »), faits en code : la coque lissée
   station par station (quille, bouchain, flancs, la tonture qui se relève aux deux bouts), poix noire sous la bande peinte,
   le pont, et selon le navire : l'éperon de bronze, les yeux peints à la proue, l'acrostole en volute, l'aphlaste en
   éventail à la poupe (ou le cou de cygne d'un marchand), les rames (trois rangs pour une trière : elles battent quand on
   avance), les deux rames-gouvernails, le mât, la vergue et la voile (le taureau de Minotor), les amphores d'un marchand.
   La flotte est dessinée en instances (mdFlotteInstances) : une matière = un appel de dessin pour tous les navires de ce
   type. Le long de +z, la proue devant ; la flottaison à y = 0. ── */
var MDB=null;
var MDNAV_TYPES={
  Triere:{nom:'Trière',L:36,B:4.9,D:1.95,T:1.05,proue:1.5,poupe:2.4,plein:.5,rangs:[[1.35,4.6],[.95,4.1],[.6,3.6]],nr:24,eperon:true,yeux:true,aphlaste:true,
    mat:13,matZ:.06,voile:'pliee',coque:0x1B1815,bande:0x8E2A22,pont:0xB89A72,or:true,vmax:9,acc:.8,vrev:1.6,tour:.16,etrave:.05,tirant:1.15},
  Galere:{nom:'Galère',L:24,B:4,D:1.7,T:.9,proue:1.2,poupe:1.9,plein:.52,rangs:[[.95,4]],nr:17,eperon:true,yeux:true,aphlaste:true,
    mat:10,matZ:.08,voile:'pliee',coque:0x221E1B,bande:0x2A4E7A,pont:0xB89A72,vmax:7.5,acc:1.1,vrev:1.8,tour:.24,etrave:.06,tirant:1},
  Marchand:{nom:'Navire marchand',L:17,B:5.4,D:2.2,T:1.35,proue:.9,poupe:2,plein:.4,rangs:[],cygne:true,cargaison:true,
    mat:11,matZ:.1,voile:'haute',coque:0x5A3E28,bande:0xB08A3A,pont:0xA88A62,vmax:5.6,acc:.6,vrev:1.2,tour:.28,etrave:.05,tirant:1.5},
  Barque:{nom:'Barque',L:7.4,B:2.15,D:.9,T:.42,proue:.45,poupe:.5,plein:.5,rangs:[[.62,2.6]],nr:3,ouverte:true,
    mat:4.6,matZ:.12,voile:'pliee',coque:0x2F5D8A,bande:0xEDE6D8,pont:0x9A7A58,vmax:4.4,acc:1.3,vrev:1.4,tour:.5,etrave:.12,tirant:.6}
};
function mdBateauxCharger(){return Promise.resolve(true)}
/* La voile : de lin écru, deux bandes de garance, une grecque au bas, le taureau de Minotor au milieu. */
function mdnVoileTex(){
  var T=THREE, cv=document.createElement('canvas');cv.width=256;cv.height=320;var x=cv.getContext('2d');
  x.fillStyle='#E6DCC6';x.fillRect(0,0,256,320);
  for(var i=0;i<60;i++){x.fillStyle='rgba(120,100,70,'+(.03+.03*Math.random())+')';x.fillRect(0,Math.random()*320,256,1)}
  x.fillStyle='#8E2A22';x.fillRect(46,0,16,320);x.fillRect(194,0,16,320);
  x.strokeStyle='#5A1E18';x.lineWidth=5;var y=292;x.beginPath();for(var k=0;k<12;k++){var a=k*22;x.moveTo(a,y+14);x.lineTo(a,y);x.lineTo(a+16,y);x.lineTo(a+16,y+10);x.lineTo(a+8,y+10);x.lineTo(a+8,y+5)}x.stroke();
  var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  var im=document.getElementById('jd-seal'), peindre=function(){try{x.globalAlpha=.9;x.drawImage(im,64,86,128,128);x.globalAlpha=1;tex.needsUpdate=true}catch(e){}};
  if(im){if(im.complete)peindre();else im.addEventListener('load',peindre)}
  return tex;
}
var MDN_MATS=null;
function mdnMats(env){
  if(MDN_MATS)return MDN_MATS;
  var T=THREE, V=mdVilleMats(env), bois=function(c){var m=mdvTexMat(env,'bois',.45,{color:c,side:T.DoubleSide},'b');return m}, M={};
  ['Triere','Galere','Marchand','Barque'].forEach(function(t){var K=MDNAV_TYPES[t];M[t]={coque:bois(K.coque),bande:new T.MeshStandardMaterial({color:K.bande,roughness:.7,metalness:0,envMap:env,envMapIntensity:.9,side:T.DoubleSide}),pont:bois(K.pont)}});
  M.bois=bois(0xC8A47A);M.mat=bois(0x9A7650);M.bronze=V.bronze;M.or=V.or;M.blanc=V.marbre;M.noir=V.noir;M.argile=new T.MeshStandardMaterial({color:0xA85A34,roughness:.85,metalness:0,envMap:env,envMapIntensity:.8});
  M.voile=new T.MeshStandardMaterial({map:mdnVoileTex(),roughness:.9,metalness:0,side:T.DoubleSide,envMap:env,envMapIntensity:.8});
  M.toile=V.tissu;
  // Les rames : elles battent (dans l'eau, on tire ; au retour, la pale se lève), toutes ensemble, quand le navire avance.
  M.rame=mdvTexMat(env,'bois',.45,{color:0xD2B086},'b');var ob=M.rame.onBeforeCompile;
  M.rame.onBeforeCompile=function(sh){ob(sh);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aPiv;attribute float aRame;uniform float uTemps;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 q=transformed-aPiv.xyz;float ph=uTemps*2.4;float a=sin(ph)*.36*aRame*aPiv.w, b=(.5+.5*cos(ph))*.14*aRame*aPiv.w;'
        +'q=vec3(q.x*cos(a)+q.z*sin(a),q.y,-q.x*sin(a)+q.z*cos(a));q=vec3(q.x*cos(b)-q.y*sin(b),q.x*sin(b)+q.y*cos(b),q.z);transformed=aPiv.xyz+q;}');
  };
  M.rame.customProgramCacheKey=function(){return 'mdv-rame'};
  MDN_MATS=M;return M;
}
/* La coque : des sections de la poupe (t = 0) à la proue (t = 1) ; w la demi-largeur, k le creux sous la flottaison, h la
   tonture (la hauteur du livet), qui se relève aux deux bouts. */
function mdnForme(K){
  var w=function(t){t=Math.min(1,Math.max(0,t));return K.B/2*Math.pow(Math.sin(Math.PI*t),K.plein)};
  var k=function(t){return K.T*(1-Math.pow(Math.abs(2*t-1),5))};
  var h=function(t){return K.D+K.proue*Math.pow(Math.max(0,(t-.74)/.26),2.2)+K.poupe*Math.pow(Math.max(0,(.26-t)/.26),2.2)};
  return {w:w,k:k,h:h,z:function(t){return (t-.5)*K.L}};
}
function mdnCoqueGeo(K,F,y0,y1,dec){
  // (y0, y1 : la part de la hauteur des flancs, de la quille (-1) au livet (1) ; dec : décollée du bordé)
  var T=THREE, n=40, pos=[], idx=[], m=9, row=m*2;
  for(var i=0;i<=n;i++){var t=i/n, W=Math.max(.015,F.w(t)), kk=F.k(t), hh=F.h(t), z=F.z(t);
    for(var j=0;j<m;j++){var s=y0+(y1-y0)*j/(m-1), x, y;
      // (sous la flottaison : la carène arrondie jusqu'à la quille ; au-dessus : le flanc qui s'évase un peu)
      if(s<0){var a=-s;x=W*Math.cos(a*Math.PI/2)*(1-.12*a);y=-kk*Math.sin(a*Math.PI/2)}else{x=W*(1+.04*s);y=hh*s}
      x+=dec;pos.push(x,y,z);pos.push(-x,y,z)}
  }
  for(var i2=0;i2<n;i2++)for(var j2=0;j2<m-1;j2++){var a0=i2*row+j2*2, b0=a0+2, c0=a0+row, d0=c0+2;
    idx.push(a0,c0,b0,b0,c0,d0);idx.push(a0+1,b0+1,c0+1,b0+1,d0+1,c0+1)}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
  return g;
}
function mdnPont(K,F,dy){
  var T=THREE, n=30, pos=[], idx=[];
  for(var i=0;i<=n;i++){var t=.04+.92*i/n, W=F.w(t)*.97, y=F.h(t)-dy, z=F.z(t);pos.push(-W,y,z,W,y,z)}
  for(var i2=0;i2<n;i2++){var a=i2*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));return g;
}
function mdnFaire(t){
  var T=THREE, K=MDNAV_TYPES[t], F=mdnForme(K), P={}, ajout=function(mat,g,m){(P[mat]=P[mat]||[]).push({g:g,m:m||new T.Matrix4()})}, M4=function(x,y,z,rx,ry,rz,sx,sy,sz){return mdchM(x,y,z,rx,ry,rz,sx,sy,sz)};
  var L=K.L, h0=F.h(.06), zP=F.z(.06), hP=F.h(.94), zA=F.z(.97);
  // La coque (poix noire), la bande peinte en haut des flancs, le pont (ou, pour une barque, ses bancs).
  ajout('coque',mdnCoqueGeo(K,F,-1,1,0));
  ajout('bande',mdnCoqueGeo(K,F,.62,.9,.012));
  if(!K.ouverte)ajout('pont',mdnPont(K,F,.12));
  else{ajout('pont',mdnPont(K,F,K.D*.78));for(var b=0;b<4;b++){var tb=.22+b*.17;ajout('pont',new T.BoxGeometry(F.w(tb)*1.9,.06,.26),M4(0,F.h(tb)*.62,F.z(tb)))}}
  // La lisse (le plat-bord) : une baguette le long du livet.
  [-1,1].forEach(function(sg){var pts=[];for(var i=0;i<=20;i++){var tt=.03+.94*i/20;pts.push([sg*F.w(tt)*1.02,F.h(tt)+.03,F.z(tt)])}ajout('bande',mdchTube(pts,.045))});
  // L'éperon de bronze à la flottaison, ses trois lames ; les yeux peints de chaque côté de la proue.
  if(K.eperon){ajout('bronze',new T.ConeGeometry(.34,2.1,4),M4(0,.02,L/2+.75,Math.PI/2,0,0,1,1,.62));
    [-.16,0,.16].forEach(function(y){ajout('bronze',new T.BoxGeometry(.06,.07,1.6),M4(0,.02+y,L/2+.5))});
    ajout('bronze',new T.BoxGeometry(.14,.5,.4),M4(0,.1,L/2-.05))}
  if(K.yeux)[-1,1].forEach(function(sg){var ty=.9, x=sg*(F.w(ty)*1.05+.02), y=F.h(ty)*.42, z=F.z(ty), ry=-sg*.25;
    ajout(K.or?'or':'blanc',new T.CylinderGeometry(.3,.3,.03,20),M4(x,y,z,0,ry,Math.PI/2));ajout('noir',new T.CylinderGeometry(.12,.12,.04,14),M4(x+sg*.012,y,z+.03,0,ry,Math.PI/2))});
  // La proue : l'étrave qui monte en volute (l'acrostole).
  var hp=F.h(1), ac=K.or?'or':'bande';
  ajout('coque',mdchTube([[0,hp-.4,L/2-.05],[0,hp+.2,L/2+.1],[0,hp+.8,L/2+.05],[0,hp+1.15,L/2-.25],[0,hp+1.05,L/2-.55]],.11));
  ajout(ac,new T.TorusGeometry(.18,.05,6,12),M4(0,hp+.95,L/2-.48,0,Math.PI/2,0));
  // La poupe : l'aphlaste (un éventail de planches recourbées vers l'avant) ou le cou de cygne d'un marchand.
  var hs=F.h(0);
  if(K.aphlaste)for(var a=0;a<5;a++){var x=(a-2)*.14, e=1-Math.abs(a-2)*.12;
    ajout('coque',mdchTube([[x,hs-.6,-L/2+.25],[x,hs+.4*e,-L/2-.25],[x,hs+1.5*e,-L/2-.05],[x,hs+2.1*e,-L/2+.6],[x,hs+1.9*e,-L/2+1.1]],.07));
    if(K.or)ajout('or',new T.SphereGeometry(.09,8,6),M4(x,hs+1.9*e,-L/2+1.1))}
  if(K.cygne){ajout('coque',mdchTube([[0,hs-.5,-L/2+.3],[0,hs+.6,-L/2-.25],[0,hs+1.7,-L/2-.1],[0,hs+2.2,-L/2+.4],[0,hs+2,-L/2+.85]],.13));
    ajout('bande',new T.SphereGeometry(.22,10,8),M4(0,hs+2.02,-L/2+.92,0,0,0,1,.8,1.5));ajout('or',new T.ConeGeometry(.07,.28,8),M4(0,hs+1.98,-L/2+1.18,Math.PI/2,0,0))}
  // Les deux rames-gouvernails, de chaque côté de la poupe ; le banc du timonier.
  [-1,1].forEach(function(sg){var tt=.1, x=sg*(F.w(tt)+.18), y=F.h(tt), z=F.z(tt), l=Math.max(2.4,K.L*.12);
    var g1=mdchTube([[x,y+.5,z+.15],[x+sg*.15,y-l*.45,z-l*.28],[x+sg*.25,-l*.62+y,z-l*.44]],.06);ajout('bois',g1);
    ajout('bois',new T.BoxGeometry(.06,.9,.36),M4(x+sg*.25,-l*.62+y-.1,z-l*.48,0,0,sg*.15))});
  // Le mât, la vergue, la voile (déployée sur un marchand ; ailleurs, carguée sur sa vergue).
  var zm=F.z(.5+K.matZ), ym=F.h(.5+K.matZ)-.1, hm=K.mat, rv=Math.max(.08,hm*.012), lv=K.B*1.7;
  ajout('mat',new T.CylinderGeometry(rv*.8,rv,hm,10),M4(0,ym+hm/2,zm));
  var yv=ym+hm*(K.voile==='haute'?.9:.82);
  ajout('mat',new T.CylinderGeometry(rv*.6,rv*.6,lv,8),M4(0,yv,zm,0,0,Math.PI/2));
  if(K.voile==='haute'){var hv=hm*.62, gv=new T.PlaneGeometry(lv*.94,hv,10,8), pv=gv.attributes.position;
    for(var i3=0;i3<pv.count;i3++){var u=pv.getX(i3)/(lv*.47), v=pv.getY(i3)/hv+.5;pv.setZ(i3,(1-u*u)*(.35+.4*Math.sin(Math.PI*v))*hv*.16)}gv.computeVertexNormals();
    ajout('voile',gv,M4(0,yv-hv/2-.1,zm+.25))}
  else ajout('toile',new T.CylinderGeometry(.2,.2,lv*.9,10),M4(0,yv-.22,zm,0,0,Math.PI/2));
  // Les haubans et l'étai (de fins cordages du haut du mât au plat-bord).
  [[0,F.h(.88),F.z(.88)],[0,F.h(.1),F.z(.1)],[F.w(.5+K.matZ),F.h(.5+K.matZ),zm-.3],[-F.w(.5+K.matZ),F.h(.5+K.matZ),zm-.3]].forEach(function(q){
    var dx=q[0], dy=q[1]-(ym+hm*.95), dz=q[2]-zm, l=Math.hypot(dx,dy,dz);ajout('noir',new T.CylinderGeometry(.015,.015,l,4),M4(dx/2,ym+hm*.95+dy/2,zm+dz/2,Math.acos(dy/l),Math.atan2(dx,dz),0))});
  // La cargaison d'un marchand : des rangs d'amphores sur le pont.
  if(K.cargaison)for(var r=0;r<4;r++)for(var c=0;c<4;c++){var tz=.26+r*.09, x2=(c-1.5)*.62, y2=F.h(tz)-.12;
    ajout('argile',new T.SphereGeometry(.24,10,8),M4(x2,y2+.38,F.z(tz),0,0,0,1,1.45,1));ajout('argile',new T.CylinderGeometry(.07,.09,.3,8),M4(x2,y2+.8,F.z(tz)))}
  // Les rames : chaque rang, de chaque côté, sur le flanc ; leur pivot (pour qu'elles battent) dans aPiv.
  var rames=[];
  K.rangs.forEach(function(R,ri){var yP=R[0], lr=R[1], n=K.nr, t0=.2, t1=.8;
    for(var i=0;i<n;i++){var tt=t0+(t1-t0)*(i+.5+(ri%2)*.5)/n, z=F.z(tt), w=F.w(tt)*(1+.04*Math.max(0,yP/F.h(tt)))+.04+(ri===0&&K.rangs.length>2?.55:0);
      [-1,1].forEach(function(sg){var desc=Math.asin(Math.min(.9,(yP+.08)/(lr*.88)));rames.push({x:sg*w,y:yP,z:z,sg:sg,l:lr,d:desc})})}});
  if(K.rangs.length>2)[-1,1].forEach(function(sg){var pts=[];for(var i=0;i<=16;i++){var tt=.18+.64*i/16;pts.push([sg*(F.w(tt)+.5),1.42,F.z(tt)])}ajout('bande',mdchTube(pts,.1))});
  var prims=Object.keys(P).map(function(k){return {geo:mdchFusion(P[k]),mat:k}});
  if(rames.length){var Lg=[], piv=[];
    rames.forEach(function(q){var g=new T.CylinderGeometry(.035,.045,q.l,6);g.translate(0,q.l/2,0);var b=new T.BoxGeometry(.17,.68,.03);b.translate(0,q.l-.32,0);
      var m=mdchM(q.x,q.y,q.z,0,0,-q.sg*(Math.PI/2+q.d));Lg.push({g:g,m:m},{g:b,m:m.clone()})});
    var gr=mdchFusion(Lg), np=gr.attributes.position.count, A=new Float32Array(np*4), per=gr.attributes.position.count/rames.length;
    rames.forEach(function(q,i){for(var k2=0;k2<per;k2++){var o=(i*per+k2)*4;A[o]=q.x;A[o+1]=q.y;A[o+2]=q.z;A[o+3]=q.sg}});
    gr.setAttribute('aPiv',new T.Float32BufferAttribute(A,4));prims.push({geo:gr,mat:'rame',rames:true})}
  // Le poste du timonier : sur le pont de poupe, entre les deux rames-gouvernails.
  var zb=F.z(.12), yb=K.ouverte?F.h(.12)*.62+.05:F.h(.12)-.12;
  return {nom:t,K:K,prims:prims,pav:[0,ym+hm+.35,zm],L:L+(K.eperon?2:0)+.6,l:K.B+(K.rangs.length?(K.rangs[0][1]*.9):0)*.6,h:ym+hm+.6,
    barre:{x:0,y:yb,z:zb},spec:{nom:K.nom,vmax:K.vmax,acc:K.acc,vrev:K.vrev,tour:K.tour,etrave:K.etrave,tirant:K.tirant}};
}
/* Les navires, faits une fois (avec leurs matières, au reflet du ciel de ce monde-ci). */
function mdNaviresFaire(S){
  var M=mdnMats(S.env), B={};
  Object.keys(MDNAV_TYPES).forEach(function(t){var N=mdnFaire(t);N.prims.forEach(function(p){p.m=new THREE.Matrix4();p.mat=(M[t]&&M[t][p.mat])||M[p.mat]||M.bois});B[t]=N});
  MDB=B;return B;
}

/* Un bateau de la flotte : un repère (Object3D) que le jeu déplace ; ses instances le suivent (mdFlotteSync). */
function mdBateau(flotte,type,L,or){
  var g=new THREE.Object3D();g.userData.type=type;g.userData.or=!!or;flotte.add(g);return g;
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
      // (les rames : combien elles battent, navire par navire)
      var ra=null;if(p.rames){ra=new T.InstancedBufferAttribute(new Float32Array(liste.length),1);ra.setUsage(T.DynamicDrawUsage);p.geo.setAttribute('aRame',ra)}
      flotte.add(im);S.flotteI.push({im:im,m:p.m,liste:liste,rame:ra});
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
/* Combien les rames d'un navire battent : à la barre, selon sa vitesse ; au large, il rame ; à quai, rames au repos. */
function mdnRame(S,n){var N=n.userData.N;if(!N)return 0;
  if(N.pilote&&S.barre&&S.barre.N===N)return Math.min(1,Math.abs(S.barre.v)/2.5);
  if(N.distant)return .7;if(N.quai)return 0;if(N.libre)return Math.min(1,Math.abs(N.vDerive||0)/2.5);return N.voile?0:.8}
/* Chaque image : les instances suivent leurs repères. Seuls les bateaux dans le champ de la caméra (celui de l'image d'avant,
   avec de la marge) sont dessinés — et font de l'ombre : les autres passent en fin de liste, hors du compte. */
function mdFlotteSync(S){
  if(!S.flotteI)return;
  var T=THREE;if(!MDB_M)MDB_M={m:new T.Matrix4(),pm:new T.Matrix4(),f:new T.Frustum(),sp:new T.Sphere(),q:new T.Quaternion(),v:new T.Vector3(),s:new T.Vector3(1,1,1),y:new T.Vector3(0,1,0)};var M=MDB_M;
  var cam=S.cam;cam.updateMatrixWorld();M.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);M.f.setFromProjectionMatrix(M.pm);
  var vu=function(n){var B=MDB[n.userData.type];M.sp.center.set(n.position.x,B.h*.4,n.position.z);M.sp.radius=B.L*.55+B.h*.5+4;return M.f.intersectsSphere(M.sp)};
  S.flotteI.forEach(function(e){
    var j=0;e.liste.forEach(function(n){if(!vu(n))return;n.updateMatrix();M.m.multiplyMatrices(n.matrix,e.m);if(e.rame)e.rame.setX(j,mdnRame(S,n));e.im.setMatrixAt(j++,M.m)});
    e.im.count=j;e.im.instanceMatrix.needsUpdate=true;if(e.rame)e.rame.needsUpdate=true});
  var D=S.flotteDr;if(!D)return;
  var v=S.ciel2?S.ciel2.vent:{x:1,y:.3}, a=Math.atan2(-v.y,v.x), j=0;M.q.setFromAxisAngle(M.y,a);
  D.liste.forEach(function(n,i){if(!vu(n))return;var p=MDB[n.userData.type].pav;M.v.set(p[0],p[1],p[2]).applyMatrix4(n.matrix);M.m.compose(M.v,M.q,M.s);
    D.im.setMatrixAt(j,M.m);D.im.setColorAt(j,D.cols[i]);j++});
  D.im.count=j;D.im.instanceMatrix.needsUpdate=true;if(D.im.instanceColor)D.im.instanceColor.needsUpdate=true;
}
