/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — ce qui est bâti (outils/monde/). Tout est assemblé en quelques géométries par matière
   (pierre, enduit, bois, tuile, métal, or, verre, tissu, feuillage) : un monde entier en peu d'appels de dessin.
   Les proportions sont celles du vrai : un trader mesure 1,8 m, une porte 2,2 m, un étage 3 m.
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
  var env=MD&&MD.env;
  if(env){MD_MATS.or.envMap=env;MD_MATS.or.envMapIntensity=.8;MD_MATS.metal.envMap=env;MD_MATS.metal.envMapIntensity=.7;MD_MATS.verre.envMap=env;MD_MATS.verre.envMapIntensity=.6}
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
    pignon:mdGeoPignon(),
    roche:ni(new T.DodecahedronGeometry(1,0))
  };
  return MD_GEO;
}
/* Un toit à deux pans : largeur 1 (x), profondeur 1 (z), faîte à 1 (y), pignons sur les côtés z. */
function mdGeoPignon(){
  var T=THREE, p=[], a=[-.5,0,-.5], b=[.5,0,-.5], c=[.5,0,.5], d=[-.5,0,.5], e=[0,1,-.5], f=[0,1,.5];
  var tri=function(u,v,w){p.push(u[0],u[1],u[2],v[0],v[1],v[2],w[0],w[1],w[2])};
  tri(a,e,b);tri(c,f,d);            // pignons
  tri(b,e,f);tri(b,f,c);            // pan droit
  tri(a,d,f);tri(a,f,e);            // pan gauche
  tri(a,b,c);tri(a,c,d);            // dessous
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;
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

/* ── Les teintes, prises au vrai : pierre calcaire, enduit à la chaux, chêne, tuiles de terre cuite, ardoise. ── */
var MDC={pierre:0xCFC8BA,pierreF:0xA39C90,pierreS:0x857F76,enduit:0xF1EBDD,enduitR:0xEBD9BC,chene:0x5C3E26,cheneF:0x3E2A1A,
  tuile:0xA4563A,tuileF:0x7E3F2B,ardoise:0x47505A,ardoiseF:0x343B44,porte:0x5A3920,volet:0x47705A,suie:0x5C5650,brule:0x3A2C24,
  vert:0x1F7A48,violet:0x5B3AA8,or:0xD9B44A,blanc:0xF2EEE6,toile:0xEDE3CC,corde:0x8A7350};

/* Une maison à colombages (challenge en cours), ou sa variante validée. Façade vers +z. */
function mdMaison(C,valide,rnd){
  var W=7, P=6, h1=3.1, h2=2.7, d=MDC, toit=rnd()<.35?[d.ardoise,d.ardoiseF]:[d.tuile,d.tuileF];
  // Les fondations descendent sous le sol : la maison ne flotte jamais.
  C.p('pierre','boite',0,-.6,0,W+.6,1.8,P+.6,d.pierreF);
  // Rez-de-chaussée en pierre, étage en encorbellement à pans de bois.
  C.p('pierre','boite',0,.3+h1/2,0,W,h1,P,d.pierre);
  C.p('enduit','boite',0,.3+h1+h2/2,0,W+.5,h2,P+.5,valide?d.enduitR:d.enduit);
  C.p('bois','boite',0,.3+h1+.08,0,W+.62,.16,P+.62,d.chene);
  // Les colombes de la façade et du dos.
  [-1,1].forEach(function(f){
    var z=f*(P/2+.27);
    [-W/2-.2,-1.2,1.2,W/2+.2].forEach(function(x){C.p('bois','boite',x,.3+h1+h2/2,z,.2,h2,.08,d.chene)});
    C.p('bois','boite',0,.3+h1+h2-.1,z,W+.5,.18,.08,d.chene);
    C.p('bois','boite',-2.3,.3+h1+h2/2,z,.14,h2*1.15,.08,d.cheneF,0,0,.7);
    C.p('bois','boite',2.3,.3+h1+h2/2,z,.14,h2*1.15,.08,d.cheneF,0,0,-.7);
  });
  // Le toit à deux pans, avec ses débords.
  C.p('tuile','pignon',0,.3+h1+h2,0,W+1.4,3.3,P+1.2,toit[0],Math.PI/2);
  C.p('tuile','boite',0,.3+h1+h2+3.3,0,.3,.22,W+1.5,toit[1],Math.PI/2);
  // La cheminée.
  C.p('pierre','boite',W/2-1.4,.3+h1+h2+2.3,-P/4,.9,3.4,.9,d.pierreF);
  C.p('pierre','boite',W/2-1.4,.3+h1+h2+4.05,-P/4,1.1,.18,1.1,d.pierreS);
  // La porte, les fenêtres et leurs volets.
  C.p('bois','boite',0,.3+1.1,P/2+.02,1.2,2.2,.12,d.porte);
  C.p('pierre','boite',0,.3+2.3,P/2+.05,1.6,.25,.16,d.pierreF);
  C.p('pierre','boite',0,.15,P/2+.55,1.8,.3,.9,d.pierreF);
  [[-2.2,.3+1.6],[2.2,.3+1.6],[-1.6,.3+h1+1.3],[1.6,.3+h1+1.3]].forEach(function(w,i){
    var z=(i<2?P/2:P/2+.25)+.03;
    C.p('verre','boite',w[0],w[1],z,.9,1.1,.06,0x000000);
    C.p('bois','boite',w[0]-.75,w[1],z+.02,.55,1.2,.06,d.volet);
    C.p('bois','boite',w[0]+.75,w[1],z+.02,.55,1.2,.06,d.volet);
    C.p('pierre','boite',w[0],w[1]-.66,z+.04,1.15,.12,.18,d.pierreF);
  });
  [-1.6,1.6].forEach(function(z){C.p('verre','boite',W/2+.27,.3+h1+1.3,z,.06,1,.8,0x000000);C.p('verre','boite',-W/2-.02,.3+1.6,z,.06,1,.8,0x000000)});
  C.bloque(0,0,4.6,8);
  if(valide){
    // Un challenge validé : un mât au drapeau vert et un jardin clos.
    C.p('bois','cyl',W/2+1.4,3.6,P/2+.6,.08,7.2,.08,d.chene);
    C.p('tissu','plan',W/2+2.3,6.4,P/2+.6,1.8,1.1,1,d.vert);
    C.p('or','sphere',W/2+1.4,7.3,P/2+.6,.13,.13,.13,d.or);
    for(var i=-3;i<=3;i++)C.p('bois','boite',i*1.1,.45,P/2+2.2,.12,.9,.12,d.chene);
    C.p('bois','boite',0,.75,P/2+2.2,6.8,.1,.08,d.chene);
    C.p('feuille','sph6',-2.4,.5,P/2+1.3,.6,.45,.5,0x4E7A34);C.p('feuille','sph6',2.6,.5,P/2+1.4,.55,.4,.5,0x5A8A3A);
  }
}
/* Un manoir de financé : un logis à deux étages, une tour carrée, une cour fermée. Payé : ses toits s'ornent d'or. */
function mdManoir(C,paye,live,rnd){
  var d=MDC, W=9, P=7, h=6.4, ban=live?d.violet:d.vert;
  C.p('pierre','boite',0,-.7,0,W+1.4,2,P+1.4,d.pierreF);
  C.p('pierre','boite',0,.4,0,W+.9,.2,P+.9,d.pierreS);
  C.p('pierre','boite',0,.5+h/2,0,W,h,P,d.pierre);
  C.p('pierre','boite',0,.5+3.2,0,W+.2,.2,P+.2,d.pierreF);
  C.p('ardoise','pyr',0,.5+h+2.2,0,W*.8,4.4,P*.8,d.ardoise,Math.PI/4);
  // La tour carrée d'angle, plus haute, au toit en flèche.
  var tx=-W/2+1.3, tz=-P/2+1.3, th=12;
  C.p('pierre','boite',tx,.5+th/2,tz,3.6,th,3.6,d.pierre);
  C.p('pierre','boite',tx,.5+th,tz,4.1,.45,4.1,d.pierreF);
  C.p('ardoise','pyr',tx,.5+th+3.1,tz,3.1,5.8,3.1,d.ardoise,Math.PI/4);
  C.p(paye?'or':'metal','cyl8',tx,.5+th+6.6,tz,.07,1.4,.07,paye?d.or:0x8A8F96);
  if(paye){C.p('or','sphere',tx,.5+th+7.4,tz,.3,.3,.3,d.or);C.p('or','cone8',W/2-1.6,.5+h+4.2,0,.22,1.2,.22,d.or)}
  // La porte et les fenêtres à meneaux.
  C.p('bois','boite',1,.5+1.3,P/2+.02,1.6,2.6,.14,d.porte);
  C.p('pierre','boite',1,.5+2.8,P/2+.06,2.2,.28,.2,d.pierreF);
  C.p('pierre','boite',1,.25,P/2+.5,2.4,.3,.8,d.pierreF);
  [-2.6,3.4].forEach(function(x){C.p('verre','boite',x,.5+1.8,P/2+.03,1,1.4,.06,0);C.p('pierre','boite',x,.5+1.8,P/2+.06,.1,1.5,.1,d.pierreF)});
  [-2.6,1,3.4].forEach(function(x){C.p('verre','boite',x,.5+4.7,P/2+.03,.95,1.3,.06,0)});
  [-1.6,1.6].forEach(function(z){C.p('verre','boite',W/2+.03,.5+4.7,z,.06,1.3,.95,0);C.p('verre','boite',W/2+.03,.5+1.8,z,.06,1.3,.95,0)});
  [4,7.2,10].forEach(function(y){C.p('verre','boite',tx,.5+y,tz+1.83,.55,.95,.06,0)});
  // Les bannières aux couleurs du compte.
  [-1.2,2.8].forEach(function(x){C.p('tissu','plan',x,.5+4.1,P/2+.16,.9,2.3,1,ban)});
  // Une haie taillée de part et d'autre de l'entrée.
  [-3.4,3.8].forEach(function(x){C.p('feuille','boite',x,.55,P/2+1.1,2.4,.9,.8,0x3E6A32)});
  C.bloque(0,0,5.6,10);C.bloque(tx,tz,2.4,18);
}
/* Une tour de live : ronde, élancée, bannières violettes. */
function mdTourLive(C,paye){
  var d=MDC;
  C.p('pierre','cyl',0,-.6,0,5.4,1.8,5.4,d.pierreF);
  C.p('pierre','cyl',0,.3+9,0,4.2,18,4.2,d.pierre);
  C.p('pierre','cyl',0,.3+18.3,0,4.8,.6,4.8,d.pierreF);
  for(var i=0;i<12;i++){var a=i/12*Math.PI*2;C.p('pierre','boite',Math.cos(a)*4.5,.3+19,Math.sin(a)*4.5,1.1,1,.8,d.pierre,-a)}
  C.p('ardoise','cone',0,.3+23,0,4.4,8,4.4,d.ardoise);
  C.p(paye?'or':'metal','sphere',0,.3+27.2,0,.35,.35,.35,paye?d.or:0x8A8F96);
  C.p('bois','boite',0,.3+1.3,4.2,1.4,2.6,.2,d.porte);
  [4,8,12,15.5].forEach(function(y,i){var a=i*1.3;C.p('verre','boite',Math.sin(a)*4.22,.3+y,Math.cos(a)*4.22,.7,1.2,.08,0,a)});
  C.p('tissu','plan',0,.3+13,4.3,1.6,6,1,d.violet);
  C.bloque(0,0,5,26);
}
/* Une ruine : des murs écroulés à hauteurs inégales, des poutres calcinées, des gravats. */
function mdRuine(C,grand,rnd){
  var d=MDC, W=grand?11:7, P=grand?8:6;
  C.p('pierre','boite',0,-.6,0,W+.6,1.6,P+.6,d.pierreS);
  var mur=function(x,z,l,ax){
    var n=Math.max(2,Math.round(l/1.4));
    for(var i=0;i<n;i++){var hh=.6+rnd()*rnd()*(grand?5.5:3.4), o=(i+.5)/n*l-l/2;
      C.p('pierre','boite',ax?x:x+o,.2+hh/2,ax?z+o:z,ax?.6:l/n+.02,hh,ax?l/n+.02:.6,rnd()<.5?d.pierreS:d.suie)}
  };
  mur(0,-P/2,W,false);mur(0,P/2,W*.6,false);mur(-W/2,0,P,true);mur(W/2,0,P*.5,true);
  for(var k=0;k<4;k++)C.p('bois','boite',(rnd()-.5)*W*.6,.4+rnd()*.6,(rnd()-.5)*P*.6,.25,.25,3+rnd()*2.4,d.brule,rnd()*3,(rnd()-.5)*.6,(rnd()-.5)*.5);
  for(var g=0;g<9;g++)C.p('pierre','roche',(rnd()-.5)*W,.25,(rnd()-.5)*P,.3+rnd()*.5,.25+rnd()*.3,.3+rnd()*.5,d.pierreS,rnd()*3);
  C.bloque(0,0,grand?6:4.2);
}

/* Le château d'une prop firm, au cœur de son île : un donjon carré crénelé, quatre tourelles, une porte. */
function mdChateau(C){
  var d=MDC, S=12, H=17;
  C.p('pierre','boite',0,-1,0,S+10,2.4,S+10,d.pierreF);
  // L'enceinte basse et ses tours d'angle.
  var E=S+7;
  [[0,-E/2,E,1.4],[0,E/2,E,1.4],[-E/2,0,1.4,E],[E/2,0,1.4,E]].forEach(function(m,i){
    if(i===1){C.p('pierre','boite',-E/4-1.6,.2+2.5,E/2,E/2-3.2,5,1.4,d.pierre);C.p('pierre','boite',E/4+1.6,.2+2.5,E/2,E/2-3.2,5,1.4,d.pierre)}
    else C.p('pierre','boite',m[0],.2+2.5,m[1],m[2],5,m[3],d.pierre);
  });
  for(var c=0;c<4;c++){var cx=(c%2?1:-1)*E/2, cz=(c<2?-1:1)*E/2;
    C.p('pierre','cyl',cx,.2+4.5,cz,2.4,9,2.4,d.pierre);
    C.p('pierre','cyl',cx,.2+9.2,cz,2.8,.5,2.8,d.pierreF);
    C.p('ardoise','cone',cx,.2+12.2,cz,2.9,5.6,2.9,d.ardoise);
    C.bloque(cx,cz,3)}
  // Le donjon, ses créneaux et sa toiture.
  C.p('pierre','boite',0,.2+H/2,0,S,H,S,d.pierre);
  C.p('pierre','boite',0,.2+H,0,S+1.2,.6,S+1.2,d.pierreF);
  for(var i=0;i<8;i++)[-1,1].forEach(function(f){var o=-S/2+.9+i*(S-1.8)/7;C.p('pierre','boite',o,.2+H+1,f*(S/2+.3),1,1.4,.7,d.pierre);C.p('pierre','boite',f*(S/2+.3),.2+H+1,o,.7,1.4,1,d.pierre)});
  C.p('ardoise','pyr',0,.2+H+4,0,S*.6,7,S*.6,d.ardoise,Math.PI/4);
  // La porte et les fenêtres hautes.
  C.p('bois','boite',0,.2+2.2,E/2+.75,3.2,4.4,.3,d.porte);
  C.p('pierre','boite',0,.2+4.8,E/2+.75,4.4,.8,1.6,d.pierreF);
  C.p('bois','boite',0,.2+2.4,S/2+.02,2.4,3.6,.14,d.porte);
  [6,10,14].forEach(function(y){[-4,0,4].forEach(function(x){C.p('verre','boite',x,.2+y,S/2+.03,.8,1.6,.06,0);C.p('verre','boite',S/2+.03,.2+y,x,.06,1.6,.8,0);C.p('verre','boite',-S/2-.03,.2+y,x,.06,1.6,.8,0)})});
  C.bloque(0,0,S*.95,24);
}
/* Le temple du Trésor, au centre de la cité : un emmarchement, une colonnade, un dôme d'or. */
function mdTemple(C){
  var d=MDC;
  [[22,1],[19.5,1],[17,1]].forEach(function(m,i){C.p('pierre','cyl',0,-.6+i*1+.5,0,m[0],1+(i?0:1.4),m[0],i%2?d.pierreF:d.pierre)});
  var R=14, n=16;
  for(var i=0;i<n;i++){var a=i/n*Math.PI*2, x=Math.cos(a)*R, z=Math.sin(a)*R;
    C.p('pierre','cyl',x,3.4+.4,z,1.15,.8,1.15,d.pierreF);
    C.p('pierre','cyl',x,3.4+.8+4.6,z,.8,9.2,.8,0xE8E0D0);
    C.p('pierre','boite',x,3.4+10.3,z,1.8,.6,1.8,d.pierreF,-a)}
  C.p('pierre','cyl',0,3.4+11.1,0,R+1.6,1.2,R+1.6,0xE8E0D0);
  C.p('pierre','cyl',0,3.4+12.1,0,R+.6,.8,R+.6,d.pierreF);
  C.p('pierre','cyl',0,3.4+5.6,0,9,11.2,9,d.pierre);
  C.p('or','dome',0,3.4+12.4,0,R-.4,10.5,R-.4,d.or);
  C.p('or','cyl8',0,3.4+23.6,0,1.2,2,1.2,d.or);
  C.p('or','cone',0,3.4+26.4,0,1.4,3.6,1.4,d.or);
  C.p('bois','boite',0,3.4+3,9.02,3.6,6,.2,0x6B4A1E);
  C.p('or','boite',0,3.4+3,9.15,.3,4.6,.05,d.or);
  C.bloque(0,0,R+1.6,30);
}
/* Le mémorial d'une île : un obélisque de pierre sombre sur son socle, pour les comptes tombés. */
function mdMemorial(C){
  var d=MDC;
  C.p('pierre','boite',0,-.4,0,3.4,1.6,3.4,d.pierreF);
  C.p('pierre','boite',0,.6,0,2.6,.5,2.6,d.pierreS);
  C.p('pierre','boite',0,1.1,0,1.8,.5,1.8,d.pierreF);
  C.p('pierre','boite',0,3.6,0,1,4.6,1,0x6E6A64);
  C.p('pierre','pyr',0,6.25,0,.75,.7,.75,0x6E6A64,Math.PI/4);
  C.p('metal','boite',0,2.2,.51,.6,.4,.04,0x8A6A3A);
  C.bloque(0,0,2,7);
}
/* La fontaine de la place. */
function mdFontaine(C){
  var d=MDC;
  C.p('pierre','cyl',0,.4,0,5.2,.8,5.2,d.pierre);
  C.p('pierre','cyl',0,.75,0,4.6,.2,4.6,0x3E6C78);
  C.p('pierre','cyl',0,1.6,0,.7,2.4,.7,d.pierreF);
  C.p('pierre','cyl',0,2.9,0,2,.3,2,d.pierre);
  C.p('pierre','cyl',0,3.6,0,.35,1.2,.35,d.pierreF);
  C.bloque(0,0,5.4);
}
/* Un réverbère : poteau de fonte et lanterne allumée. */
function mdReverbere(C){
  C.p('metal','cyl8',0,2,0,.09,4,.09,0x2B2E33);
  C.p('metal','boite',.35,3.95,0,.75,.07,.07,0x2B2E33);
  C.p('metal','pyr',.7,3.9,0,.28,.3,.28,0x2B2E33,Math.PI/4);
  C.p('lumiere','boite',.7,3.6,0,.26,.4,.26,0xffd9a0);
  C.bloque(0,0,.3);
}
/* Un banc de parc. */
function mdBanc(C){
  C.p('bois','boite',0,.48,0,1.8,.08,.5,MDC.chene);C.p('bois','boite',0,.8,-.24,1.8,.4,.06,MDC.chene);
  [-.75,.75].forEach(function(x){C.p('metal','boite',x,.24,0,.08,.48,.5,0x2B2E33)});
}

/* ── Les ponts ── */
function mdPont(C,W,P){
  var d=MDC, n=Math.ceil(P.L/2.2), ang=Math.atan2(P.ux,P.uz), pierre=P.type==='pierre';
  C.base=null;
  for(var i=0;i<n;i++){
    var s0=i/n*P.L, s1=(i+1)/n*P.L, sm=(s0+s1)/2, y0=mdTablier(W,P,s0), y1=mdTablier(W,P,s1), ym=(y0+y1)/2;
    var x=P.x0+P.ux*sm, z=P.z0+P.uz*sm, pente=Math.atan2(y1-y0,s1-s0);
    if(pierre){
      C.p('pierre','boite',x,ym-.45,z,P.l+.8,.9,s1-s0+.02,d.pierre,ang,-pente);
      C.p('pierre','boite',x,ym+.02,z,P.l-.2,.06,s1-s0+.02,0x9C9282,ang,-pente);
      [-1,1].forEach(function(f){var ox=Math.cos(ang)*f*(P.l/2+.25), oz=-Math.sin(ang)*f*(P.l/2+.25);
        C.p('pierre','boite',x+ox,ym+.55,z+oz,.4,1.1,s1-s0+.02,d.pierreF,ang,-pente)});
    }else{
      C.p('bois','boite',x,ym-.1,z,P.l,.2,s1-s0-.08,i%2?d.chene:d.cheneF,ang,-pente);
      [-1,1].forEach(function(f){var ox=Math.cos(ang)*f*(P.l/2), oz=-Math.sin(ang)*f*(P.l/2);
        C.p('bois','cyl8',x+ox,ym+.5,z+oz,.08,1,.08,d.chene);
        C.p('bois','boite',x+ox,ym+.95,z+oz,.07,.07,s1-s0+.02,d.corde,ang,-pente)});
    }
  }
  // Les piles qui plongent dans la mer, et les réverbères du grand pont.
  var pas=pierre?18:9;
  for(var s=pas;s<P.L-pas*.6;s+=pas){
    var y=mdTablier(W,P,s), x2=P.x0+P.ux*s, z2=P.z0+P.uz*s, sol=Math.min(0,mdHaut(W,x2,z2));
    if(y-sol<1.5)continue;
    if(pierre){C.p('pierre','boite',x2,(y-1+sol-1)/2,z2,P.l+.6,y-1-(sol-1),2,d.pierreF,ang);C.p('pierre','boite',x2,.15,z2,P.l+1.4,.3,2.8,0x7E776C,ang)}
    else C.p('bois','cyl8',x2,(y+sol-3)/2,z2,.25,y-sol+3,.25,d.cheneF);
  }
  if(pierre)for(var r=10;r<P.L-6;r+=30){
    var yy=mdTablier(W,P,r), xr=P.x0+P.ux*r, zr=P.z0+P.uz*r;
    [-1,1].forEach(function(f){var ox=Math.cos(ang)*f*(P.l/2+.25), oz=-Math.sin(ang)*f*(P.l/2+.25);
      C.poser(xr+ox,yy+1.1,zr+oz,ang+(f>0?0:Math.PI));C.p('metal','cyl8',0,1.4,0,.08,2.8,.08,0x2B2E33);C.p('lumiere','boite',0,2.95,0,.3,.42,.3,0xffd9a0);C.p('metal','pyr',0,3.3,0,.3,.3,.3,0x2B2E33,Math.PI/4);C.base=null});
  }
}

/* ── La végétation : des pins, des chênes, des palmiers sur les plages, et des rochers. En instances. ── */
function mdArbreGeo(type){
  var C=new MdChantier(), g=new THREE.Group();
  if(type==='pin'){
    C.p('bois','cyl8',0,1.4,0,.22,2.8,.22,0x4A3424);
    [[2.6,2.8,2.4],[4.2,2.2,2.3],[5.6,1.6,2.1],[6.8,1,1.6]].forEach(function(c,i){C.p('feuille','cone8',0,c[0],0,c[1],c[2],c[1],[0x274A2C,0x2D5432,0x315C36,0x386641][i])});
  }else if(type==='chene'){
    C.p('bois','cyl8',0,1.6,0,.3,3.2,.3,0x4E3828);
    [[0,4.4,0,2.4],[1.3,4,.6,1.7],[-1.2,4.1,-.5,1.8],[.3,5.4,-.6,1.6],[-.4,3.9,1.2,1.5]].forEach(function(s,i){C.p('feuille','sph6',s[0],s[1],s[2],s[3],s[3]*.85,s[3],[0x3F6A30,0x4A7A36,0x3A6230,0x52843A,0x44713A][i])});
  }else if(type==='palmier'){
    for(var i=0;i<7;i++)C.p('bois','cyl8',Math.sin(i*.25)*.4*i/6,.5+i*.95,0,.2-i*.012,1,.2-i*.012,i%2?0x7A6040:0x8A7050,0,0,-.06*i);
    for(var k=0;k<7;k++){var a=k/7*Math.PI*2;C.p('feuille','boite',Math.cos(a)*1.4+.4,6.6,Math.sin(a)*1.4,2.8,.06,.7,0x4C7E36,-a,0,-.45)}
  }else{
    C.p('pierre','roche',0,.3,0,1,.7,1.1,0x8C8478);
  }
  C.fusion(g,true);
  return g;
}
function mdForet(scene,W,ombre){
  var T=THREE, rnd=mdAlea(42), types={pin:[],chene:[],palmier:[],roche:[]};
  var lieux=W.iles.concat([W.hub]);
  lieux.forEach(function(il){
    var n=il.hub?140:240;
    for(var i=0;i<n*3&&types.pin.length+types.chene.length<99999;i++){
      var a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*il.R*1.02, x=il.x+Math.cos(a)*r, z=il.z+Math.sin(a)*r;
      var h=mdHaut(W,x,z);if(h<.6)continue;
      var U=il.urb, dc=U?Math.hypot(x-U.cx,z-U.cz):99;
      if(U&&dc<(U.hub?118:(U.anneaux[U.anneaux.length-1]+10)))continue;
      if(mdDistRue(il,x,z)<4)continue;
      if(U&&U.lots.some(function(L){return Math.hypot(x-L.x,z-L.z)<L.r+4}))continue;
      var pente=Math.abs(mdHaut(W,x+1.5,z)-h)+Math.abs(mdHaut(W,x,z+1.5)-h);
      var t=h<1.8?(rnd()<.5?'palmier':null):(pente>2.2?(rnd()<.6?'roche':null):(h>12?(rnd()<.7?'pin':'roche'):(rnd()<.55?'pin':'chene')));
      if(!t)continue;
      types[t].push({x:x,y:h-.15,z:z,s:.75+rnd()*.6,r:rnd()*6.28});
      if(types[t].length>n*.6&&t!=='roche')continue;
    }
  });
  var cols=[];
  Object.keys(types).forEach(function(t){
    var L=types[t];if(!L.length)return;
    var proto=mdArbreGeo(t), m4=new T.Matrix4(), q=new T.Quaternion();
    proto.children.forEach(function(ch){
      var inst=new T.InstancedMesh(ch.geometry,ch.material,L.length);
      L.forEach(function(o,i){m4.compose(new T.Vector3(o.x,o.y,o.z),q.setFromEuler(new T.Euler(0,o.r,0)),new T.Vector3(o.s,o.s*(t==='roche'?.8+o.s*.3:1),o.s));inst.setMatrixAt(i,m4)});
      inst.castShadow=ombre;inst.receiveShadow=true;scene.add(inst);
    });
    L.forEach(function(o){cols.push({x:o.x,z:o.z,r:t==='roche'?.9*o.s:.45*o.s})});
  });
  return cols;
}

/* ── Les navires : un vrai trois-mâts. Coque galbée en couples, pont, gaillards, mâts, vergues, voiles gonflées,
   gréement et pavillon. Le long de +z, l'étrave devant. ── */
function mdCoqueGeo(L,B,Hc){
  var T=THREE, n=22, m=10, pos=[], idx=[];
  // La demi-largeur et le creux le long de la coque (avant arrondi, arrière à tableau).
  var demi=function(t){var a=t<.75?Math.sin(Math.min(1,(t+.08)/.5)*Math.PI/2):Math.cos((t-.75)/.25*Math.PI/2*.92);return B/2*Math.max(.04,a)};
  var tonture=function(t){return Hc+(t>.82?(t-.82)*3.2:0)+(t<.18?(.18-t)*4:0)};
  for(var i=0;i<=n;i++){
    var t=i/n, z=(t-.5)*L, w=demi(t), top=tonture(t);
    for(var j=0;j<=m;j++){
      var u=j/m, ang=u*Math.PI;
      // Un couple : arrondi sous l'eau, droit au-dessus.
      var x=-Math.cos(ang)*w*(1-.12*Math.pow(Math.sin(ang),2)), y=-Math.sin(ang)*Hc*.95*(.35+.65*Math.sin(Math.min(1,t*3)*Math.PI/2));
      pos.push(x,y+top*.0,z);
    }
  }
  for(var i2=0;i2<n;i2++)for(var j2=0;j2<m;j2++){var a=i2*(m+1)+j2,b=a+1,c=a+m+1,d=c+1;idx.push(a,c,b,b,c,d)}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return {g:g,demi:demi,tonture:tonture};
}
function mdNavire(groupe,taille,or){
  var T=THREE, M=mdMatieres(), L=24*taille, B=6.4*taille, Hc=2.6*taille, d=MDC;
  var nav=new T.Group();
  var co=mdCoqueGeo(L,B,Hc);
  var coque=new T.Mesh(co.g,new T.MeshStandardMaterial({color:0x4A2E1A,roughness:.75,side:T.DoubleSide}));
  coque.castShadow=true;coque.receiveShadow=true;nav.add(coque);
  var C=new MdChantier();
  // Le bordé au-dessus de l'eau : une préceinte claire et une bande de sabords.
  var N=18;
  for(var i=0;i<N;i++){
    var t=(i+.5)/N, z=(t-.5)*L, w=co.demi(t), z1=(1/N)*L+.05;
    [-1,1].forEach(function(f){
      C.p('bois','boite',f*w,Hc*.18,z,.18,1.2*taille,z1,0x3A2414);
      C.p('bois','boite',f*(w+.04),Hc*.42,z,.1,.28*taille,z1,0xC9A66B);
      C.p('bois','boite',f*w*.98,Hc*.72,z,.14,.9*taille,z1,0x2B1A0E);
      if(i>2&&i<N-3&&i%2)C.p('bois','boite',f*(w+.05),Hc*.18,z,.06,.5*taille,.6*taille,0x15100A);
    });
    C.p('bois','boite',0,Hc*.62,z,w*2-.2,.12,z1,0x8A6A44);
  }
  // Les gaillards d'avant et d'arrière, la poupe sculptée et ses fenêtres.
  C.p('bois','boite',0,Hc*.95,-L*.36,B*.8,1.6*taille,L*.22,0x4A2E1A);
  C.p('bois','boite',0,Hc*.95+.85*taille,-L*.36,B*.82,.12,L*.22,0x8A6A44);
  C.p('bois','boite',0,Hc*.9,L*.38,B*.6,1.2*taille,L*.14,0x4A2E1A);
  [-1.2,0,1.2].forEach(function(x){C.p('verre','boite',x*taille,Hc*.95,-L*.47-.02,.6*taille,.5*taille,.08,0)});
  C.p(or?'or':'bois','boite',0,Hc*.95+1.2*taille,-L*.47,B*.5,.3,.2,or?d.or:0xC9A66B);
  // Le beaupré.
  C.p('bois','cyl8',0,Hc*1.25,L*.56,.18*taille,L*.3,.18*taille,0x5C3E26,0,Math.PI/2-.35);
  // Les trois mâts, leurs hunes et leurs vergues.
  var mats=[[L*.24,15*taille],[0,19*taille],[-L*.26,13*taille]];
  mats.forEach(function(mt,k){
    C.p('bois','cyl8',0,Hc*.6+mt[1]/2,mt[0],.22*taille,mt[1],.22*taille,0x5C3E26);
    C.p('bois','cyl8',0,Hc*.6+mt[1]*.62,mt[0],.9*taille,.2,.9*taille,0x4A2E1A);
    [.3,.62,.88].forEach(function(f,v){if(k===2&&v===2)return;C.p('bois','cyl8',0,Hc*.6+mt[1]*f,mt[0],.1*taille,(B*1.3-v*1.4)*(k===2?.8:1),.1*taille,0x5C3E26,0,0,Math.PI/2)});
  });
  C.fusion(nav,true);
  // Les voiles carrées, gonflées par le vent.
  var voile=function(w,h,x,y,z){
    var g=new T.PlaneGeometry(w,h,6,6), p=g.attributes.position;
    for(var i=0;i<p.count;i++){var u=p.getX(i)/w*2, v=p.getY(i)/h*2;p.setZ(i,(1-u*u)*(1-v*v*.4)*w*.16)}
    g.computeVertexNormals();
    var m=new T.Mesh(g,new T.MeshStandardMaterial({color:or?0xF3E6C4:0xEFE6D2,roughness:.95,side:T.DoubleSide}));
    m.position.set(x,y,z);m.castShadow=true;nav.add(m);return m;
  };
  nav.voiles=[];
  mats.forEach(function(mt,k){
    [[.3,.62,1],[.62,.88,.78]].forEach(function(b,v){
      if(k===2&&v===1)return;
      var y0=Hc*.6+mt[1]*b[0], y1=Hc*.6+mt[1]*b[1], w=(B*1.25-v*1.3)*(k===2?.8:1)*b[2];
      nav.voiles.push(voile(w,(y1-y0)*.95,0,(y0+y1)/2,mt[0]+.25));
    });
  });
  // Le foc, triangulaire, du beaupré au mât de misaine.
  var fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([0,Hc*1.4,L*.66, 0,Hc*.6+15*taille*.85,L*.25, 0,Hc*.9,L*.3],3));fg.computeVertexNormals();
  nav.add(new T.Mesh(fg,new T.MeshStandardMaterial({color:0xEFE6D2,roughness:.95,side:T.DoubleSide})));
  // Le gréement : haubans et étais.
  var lp=[];
  mats.forEach(function(mt){var top=Hc*.6+mt[1]*.95;[-1,1].forEach(function(f){for(var q=-1;q<=1;q++)lp.push(0,top,mt[0], f*B*.48,Hc*.75,mt[0]+q*1.2*taille)})});
  lp.push(0,Hc*.6+19*taille*.95,0, 0,Hc*1.35,L*.68, 0,Hc*.6+19*taille*.95,0, 0,Hc*.6+15*taille*.95,L*.24, 0,Hc*.6+19*taille*.95,0, 0,Hc*.6+13*taille*.95,-L*.26);
  var lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));
  nav.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:0x2A2018,transparent:true,opacity:.75})));
  // Le pavillon en tête du grand mât : vert, ou d'or pour un navire chargé d'un payout.
  var pav=new T.Mesh(new T.PlaneGeometry(2.2*taille,1.3*taille),new T.MeshStandardMaterial({color:or?0xD9B44A:0x2FCB6E,roughness:.8,side:T.DoubleSide,metalness:or?.4:0}));
  pav.position.set(0,Hc*.6+19*taille+.6,1.1*taille);pav.rotation.y=Math.PI/2;nav.add(pav);nav.pavillon=pav;
  // La cargaison d'or sur le pont.
  if(or){var C2=new MdChantier();for(var k2=0;k2<6;k2++)C2.p('or','boite',(k2%3-1)*.9*taille,Hc*.75,(Math.floor(k2/3)-.5)*1.1*taille+2*taille,.8*taille,.5*taille,.5*taille,d.or,k2*.3);C2.fusion(nav,true)}
  groupe.add(nav);
  return nav;
}
/* Un ponton de bois sur pilotis. */
function mdPonton(C,L){
  for(var s=0;s<L;s+=1.1)C.p('bois','boite',0,1.25,s,3.2,.16,1,s%2.2<1.1?MDC.chene:MDC.cheneF);
  for(var s2=0;s2<=L;s2+=3.3)[-1.5,1.5].forEach(function(x){C.p('bois','cyl8',x,-1.5,s2,.18,5.6,.18,MDC.cheneF)});
  C.p('bois','cyl8',1.5,1.9,L,.22,1.4,.22,MDC.cheneF);C.p('bois','cyl8',-1.5,1.9,L,.22,1.4,.22,MDC.cheneF);
}
