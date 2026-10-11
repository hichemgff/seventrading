/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la ville moderne (outils/monde/).
   Les immeubles sont assemblés à partir des pièces modulaires du kit « Downtown City » (CC0, Quaternius) :
   murs de briques, de pierre ou de métal, fenêtres à vrais intérieurs, vitrines, portes, colonnes d'angle,
   corniches, toits mansardés d'ardoise. Les tours sont de verre. Tout est en instances : une pièce = quelques
   appels de dessin pour toute la ville, et seuls les immeubles proches (90 m) sont détaillés — au-delà, chacun
   est une façade dessinée par un shader (mêmes proportions, mêmes couleurs, fenêtres qui s'allument la nuit).
   Fichiers : 3d/ville/ville.glb (pièces), nature.glb (arbres), rue.glb (voitures, lampadaires), tx/ (textures).
   ══════════════════════════════════════════════════════════════════════ */
var MDV=null, MDV_URL='3d/ville/', MDV_MATS=null;
// La distance jusqu'à laquelle un immeuble est en pièces (au-delà, sa façade photographiée).
var MDV_PRES=48;
// Les uniformes partagés par toutes les matières : la nuit (0 → 1), la part des fenêtres allumées, le temps, la pluie.
var MDV_U={uNuit:{value:0},uLumP:{value:.5},uTemps:{value:0},uPluie:{value:0}};
function mdvU(){return MDV_U}

/* ── Charger les trois fichiers du décor (et attendre les textures) ── */
function mdVilleCharger(){
  if(mdVilleCharger.p)return mdVilleCharger.p;
  var T=THREE;
  mdVilleCharger.p=mdPersosScripts().then(function(){
    var L=new T.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    var un=function(f){return new Promise(function(ok,ko){L.load(MDV_URL+f,ok,undefined,ko)})};
    return Promise.all([un('ville.glb'),un('nature.glb'),un('rue.glb')]);
  }).then(function(gs){
    var V={pieces:{}};
    gs.forEach(function(g){
      g.scene.updateMatrixWorld(true);
      g.scene.children.forEach(function(n){
        var prims=[];
        n.traverse(function(o){if(o.isMesh){
          var geo=o.geometry;if(geo.attributes.uv&&!geo.attributes.uv2)geo.setAttribute('uv2',geo.attributes.uv);
          prims.push({geo:geo,mat:o.material.name,m:o.matrixWorld.clone()});if(o.material.dispose)o.material.dispose()}});
        var box=new T.Box3();prims.forEach(function(p){p.geo.computeBoundingBox();box.union(p.geo.boundingBox.clone().applyMatrix4(p.m))});
        V.pieces[n.name]={nom:n.name,prims:prims,box:box};
      });
    });
    MDV=V;return V;
  }).catch(function(e){mdVilleCharger.p=null;throw e});
  return mdVilleCharger.p;
}
/* Les textures : chargées une fois, partagées. */
var MDV_TX={}, MDV_TXP=[];
function mdvTx(nom,couleur,rep){
  var k=nom+(rep||'');if(MDV_TX[k])return MDV_TX[k];
  var T=THREE, t=new T.Texture(), img=new Image();
  img.crossOrigin='anonymous';
  MDV_TXP.push(new Promise(function(ok){img.onload=function(){t.image=img;t.needsUpdate=true;ok()};img.onerror=function(){ok()}}));
  img.src=MDV_URL+'tx/'+nom;
  t.wrapS=t.wrapT=T.RepeatWrapping;if(couleur)t.encoding=T.sRGBEncoding;t.anisotropy=8;
  if(rep)t.repeat.set(rep,rep);
  MDV_TX[k]=t;return t;
}
function mdvTexturesPretes(){return Promise.all(MDV_TXP.slice())}
/* Tout précharger avant de bâtir (sinon les premières images montreraient des murs noirs). */
var MDV_TOUTES=['brique','pierre','metal','ardoise','beton','ornements','terre'].reduce(function(a,b){return a.concat([b+'.jpg',b+'_n.jpg',b+'_orm.jpg'])},[])
  .concat(['asphalte_kit.jpg','interieur_1.jpg','interieur_2.jpg','interieur_3.jpg','ecorce.jpg','ecorce_morte.jpg','rochers.jpg','feuilles.webp','aiguilles.webp','feuilles_buisson.webp','feuillage.webp','fleurs.webp','herbe.webp',
    'sol_herbe.jpg','sol_herbe_n.jpg','sol_colline.jpg','sol_sable.jpg','sol_sable_n.jpg','sol_roche.jpg','sol_roche_n.jpg','sol_asphalte.jpg','sol_trottoir.jpg','sol_trottoir_n.jpg','sol_place.jpg','sol_place_n.jpg']);
function mdvPrecharger(){
  var couleur=function(n){return !/_n\.jpg$|_orm\.jpg$/.test(n)};
  MDV_TOUTES.forEach(function(n){mdvTx(n,couleur(n))});
  return Promise.race([mdvTexturesPretes(),new Promise(function(ok){setTimeout(ok,15000)})]);
}

/* ── Les matières ── */
/* Une retouche de shader : la position dans le monde (vMdPos) pour les motifs, et des uniformes partagés. */
function mdvPatch(m,cle,f){
  m.onBeforeCompile=function(sh){
    Object.keys(MDV_U).forEach(function(k){sh.uniforms[k]=MDV_U[k]});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMdPos;')
      .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 mdW=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nmdW=instanceMatrix*mdW;\n#endif\nvMdPos=(modelMatrix*mdW).xyz;}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMdPos;\nuniform float uNuit;uniform float uLumP;uniform float uTemps;uniform float uPluie;\nfloat mdH1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}');
    f(sh);
  };
  m.customProgramCacheKey=function(){return 'mdv-'+cle};
  return m;
}
/* La pluie mouille ce qui est dehors : plus sombre, plus brillant (les dessus surtout). */
var MDV_MOUILLE='\n{float mdUp=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));float mdMo=uPluie*(.35+.65*clamp(mdUp,0.,1.));diffuseColor.rgb*=1.-.35*mdMo;roughnessFactor=mix(roughnessFactor,.16,mdMo);}\n';
function mdvMouille(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+MDV_MOUILLE)}
function mdVilleMats(env){
  if(MDV_MATS)return MDV_MATS;
  var T=THREE, M={};
  var pbr=function(base,o,cle){
    var orm=mdvTx(base+'_orm.jpg');
    var m=new T.MeshStandardMaterial(Object.assign({map:mdvTx(base+'.jpg',true),normalMap:mdvTx(base+'_n.jpg'),roughnessMap:orm,metalnessMap:orm,aoMap:orm,aoMapIntensity:.85,roughness:1,metalness:1,envMap:env,envMapIntensity:.55},o||{}));
    return mdvPatch(m,'pbr',mdvMouille);
  };
  M.brique=pbr('brique');M.brique_pale=pbr('brique',{color:0xF0DCC8},'brique_pale');
  M.pierre=pbr('pierre');M.pierre_sombre=pbr('pierre',{color:0x6A6A6E},'pierre_sombre');M.pierre_verte=pbr('pierre',{color:0x46604F},'pierre_verte');
  M.metal=pbr('metal');M.ardoise=pbr('ardoise',{envMapIntensity:.8});M.beton=pbr('beton');M.ornements=pbr('ornements');M.terre=pbr('terre');
  M.mur_int=new T.MeshStandardMaterial({color:0xC9BFB2,roughness:.92,metalness:0});
  M.asphalte=mdvPatch(new T.MeshStandardMaterial({map:mdvTx('asphalte_kit.jpg',true),roughness:.95,metalness:0,envMap:env,envMapIntensity:.4}),'asph',mdvMouille);
  // Le verre : transparent de face, miroir en incidence rasante (comme le vrai).
  M.verre=mdvPatch(new T.MeshStandardMaterial({color:0x8FA3B3,roughness:.03,metalness:.1,transparent:true,opacity:.22,envMap:env,envMapIntensity:1.6,depthWrite:false}),'verre',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float mdFr=pow(1.-clamp(dot(normalize(vViewPosition),-normal)*-1.,0.,1.),4.);gl_FragColor = vec4( outgoingLight, clamp(diffuseColor.a+mdFr*.75,0.,1.) );');
  });
  // Les intérieurs : trois pièces (deux éclairées, une sombre) ; la nuit, une fenêtre sur deux ou trois s'allume.
  var i1=mdvTx('interieur_1.jpg',true), i2=mdvTx('interieur_2.jpg',true), i3=mdvTx('interieur_3.jpg',true);
  M.interieur=mdvPatch(new T.MeshStandardMaterial({map:i1,roughness:.9,metalness:0,emissive:0xffffff,emissiveIntensity:1}),'int',function(sh){
    sh.uniforms.tInt2={value:i2};sh.uniforms.tInt3={value:i3};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aInt;varying vec2 vInt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvInt=aInt;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tInt2;uniform sampler2D tInt3;varying vec2 vInt;')
      .replace('#include <map_fragment>','vec4 mdTi=vInt.x<.5?texture2D(map,vUv):(vInt.x<1.5?texture2D(tInt2,vUv):texture2D(tInt3,vUv));mdTi=mapTexelToLinear(mdTi);\nfloat mdAl=step(vInt.y,uLumP)*step(0.,vInt.y);diffuseColor*=vec4(mdTi.rgb*.55,1.);')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=mdTi.rgb*vec3(1.,.86,.66)*mdAl*uNuit*2.2;');
  });
  // La nature (le feuillage en découpe, double face ; il ondule au vent).
  var vent=function(m,amp){var u={value:amp};return mdvPatch(m,'vent',function(sh){
    sh.uniforms.uVentA=u;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTemps;uniform float uVentA;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 mdB=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;\n#ifdef USE_INSTANCING\nmdB+=instanceMatrix[3].xyz;\n#endif\nfloat mdS=sin(uTemps*1.7+mdB.x*.37+mdB.z*.23+position.y*.6)*uVentA*max(position.y,0.);transformed.x+=mdS;transformed.z+=mdS*.6;}');
  })};
  var feuille=function(t,cle,amp){return vent(new T.MeshStandardMaterial({map:mdvTx(t,true),alphaTest:.45,side:T.DoubleSide,roughness:.82,metalness:0}),amp||.04)};
  M.feuilles=feuille('feuilles.webp','fe');M.aiguilles=feuille('aiguilles.webp','ai',.02);M.feuilles_buisson=feuille('feuilles_buisson.webp','fb');
  M.feuillage=feuille('feuillage.webp','fg',.05);M.fleurs=feuille('fleurs.webp','fl',.06);M.herbe=feuille('herbe.webp','he',.08);
  M.ecorce=new T.MeshStandardMaterial({map:mdvTx('ecorce.jpg',true),roughness:.95,metalness:0});
  M.ecorce_morte=new T.MeshStandardMaterial({map:mdvTx('ecorce_morte.jpg',true),roughness:.95,metalness:0});
  M.rochers=new T.MeshStandardMaterial({map:mdvTx('rochers.jpg',true),roughness:.9,metalness:0});
  // La rue : carrosseries teintées par voiture (peinture métallisée), vitres sombres, phares allumés la nuit.
  var nuit=function(m,coul,k){var u={value:new T.Vector3().fromArray(coul.split(',').map(parseFloat)).multiplyScalar(k)};return mdvPatch(m,'nuit',function(sh){sh.uniforms.uNuitC=u;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uNuitC;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=uNuitC*uNuit;')})};
  M.carrosserie=new T.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.55,envMap:env,envMapIntensity:1});
  M.vitre_auto=new T.MeshStandardMaterial({color:0x0A0E12,roughness:.05,metalness:.3,envMap:env,envMapIntensity:1.2});
  M.auto_noir=new T.MeshStandardMaterial({color:0x111214,roughness:.85,metalness:0});
  M.auto_gris=new T.MeshStandardMaterial({color:0x9AA0A6,roughness:.35,metalness:.8,envMap:env,envMapIntensity:.8});
  M.phare=nuit(new T.MeshStandardMaterial({color:0xF4F1E6,roughness:.2,metalness:0}),'1.,.95,.85',3.5);
  M.feu_arriere=nuit(new T.MeshStandardMaterial({color:0x9E1A16,roughness:.3,metalness:0}),'1.,.08,.05',2.2);
  M.gyrophare=new T.MeshStandardMaterial({color:0x2050D0,roughness:.3,metalness:0});
  M.fonte=new T.MeshStandardMaterial({color:0x1C2C22,roughness:.45,metalness:.55,envMap:env,envMapIntensity:.6});
  M.lanterne=nuit(new T.MeshStandardMaterial({color:0xE9E2CC,roughness:.15,metalness:0,transparent:true,opacity:.85}),'1.,.78,.45',3);
  M.ampoule=nuit(new T.MeshStandardMaterial({color:0xFFE2A8,roughness:.3,metalness:0}),'1.,.8,.5',5);
  M.feu_boitier=new T.MeshStandardMaterial({color:0x26282C,roughness:.6,metalness:.3});
  M.feu_mat=new T.MeshStandardMaterial({color:0x5C6066,roughness:.5,metalness:.6,envMap:env,envMapIntensity:.5});
  // Les feux tricolores : le cycle vert (24 s) → orange (3 s) → rouge (27 s) ; les deux axes d'un carrefour sont en
  // opposition (la phase dépend de la direction du feu : deux directions perpendiculaires sont en décalage d'un demi-cycle).
  var feu=function(c,k0,k1){var u={c:{value:new T.Color(c)},k:{value:new T.Vector2(k0,k1)}};return mdvPatch(new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(.25),roughness:.3,metalness:0}),'feu',function(sh){
    sh.uniforms.uFeuC=u.c;sh.uniforms.uFeuK=u.k;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vFeuPh;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 mdF=vec3(0.,0.,1.);\n#ifdef USE_INSTANCING\nmdF=normalize(instanceMatrix[2].xyz);\n#endif\nvFeuPh=step(0.,sin(2.*atan(mdF.z,mdF.x)+.785));}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFeuPh;uniform vec3 uFeuC;uniform vec2 uFeuK;').replace('#include <emissivemap_fragment>','{float mdC=mod(uTemps+vFeuPh*27.,54.);float mdOn=step(uFeuK.x,mdC)*step(mdC,uFeuK.y);totalEmissiveRadiance=uFeuC*mdOn*(2.+uNuit*3.);}')})};
  M.feu_vert=feu(0x2AD45A,0,24);M.feu_orange=feu(0xF0A020,24,27);M.feu_rouge=feu(0xE02424,27,54);
  M.panneau_mat=M.feu_mat;M.panneau_blanc=new T.MeshStandardMaterial({color:0xF2F2F0,roughness:.4,metalness:0});M.panneau_noir=M.auto_noir;
  M.panneau_rouge=new T.MeshStandardMaterial({color:0xC42020,roughness:.4,metalness:0});M.panneau_jaune=new T.MeshStandardMaterial({color:0xE0C020,roughness:.4,metalness:0});
  // Les volumes simples (chantiers, ruines, toits, auvents, mobilier) : une texture posée en projection triplanaire,
  // pour qu'un cube étiré garde des briques ou un béton à la bonne échelle.
  var tri=function(base,o,ech){
    var m=new T.MeshStandardMaterial(Object.assign({map:base?mdvTx(base,true):null,roughness:.9,metalness:0,envMap:env,envMapIntensity:1},o||{})), u={value:ech||.25};
    return mdvPatch(m,'tri-'+(base?'t':'u'),function(sh){
      sh.uniforms.uTriE=u;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMdN;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{vec3 mdN=objectNormal;\n#ifdef USE_INSTANCING\nmdN=mat3(instanceMatrix)*mdN;\n#endif\nvMdN=normalize(mat3(modelMatrix)*mdN);}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMdN;uniform float uTriE;');
      if(base)sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','{vec3 mdA=abs(vMdN);mdA/=(mdA.x+mdA.y+mdA.z);vec3 mdP=vMdPos*uTriE;vec4 mdT=texture2D(map,mdP.zy)*mdA.x+texture2D(map,mdP.xz)*mdA.y+texture2D(map,mdP.xy)*mdA.z;diffuseColor*=mapTexelToLinear(mdT);}');
      mdvMouille(sh);
    });
  };
  M.c_beton=tri('beton.jpg',{},.25);M.c_brique=tri('brique.jpg',{},.33);M.c_pierre=tri('sol_place.jpg',{},.25);
  M.c_metal=tri(null,{color:0xB8BCC0,roughness:.35,metalness:.85},0);M.c_grue=tri(null,{color:0xEDEDEA,roughness:.5,metalness:.4},0);
  M.c_rouge=tri(null,{color:0xB0261F,roughness:.6,metalness:.2},0);M.c_bois=tri('ecorce.jpg',{color:0x9A7A5A},.5);
  M.c_suie=tri('beton.jpg',{color:0x2A2522},.3);M.c_gravats=tri('beton.jpg',{color:0x6E6862},.5);
  M.c_toile=tri(null,{roughness:.95,side:T.DoubleSide},0);M.c_filet=tri(null,{color:0x2E7A44,roughness:1,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false},0);
  M.c_noir=tri(null,{color:0x15171A,roughness:.4,metalness:.5},0);M.c_or=tri(null,{color:0xD4AF37,roughness:.22,metalness:1,envMapIntensity:1.2},0);
  M.c_violet=nuit(new T.MeshStandardMaterial({color:0x6D45C9,roughness:.3,metalness:0}),'.62,.4,1.',4);
  M.c_vert=new T.MeshStandardMaterial({color:0x2FCB6E,roughness:.8,metalness:0,side:T.DoubleSide});
  M.c_pelouse=tri('sol_colline.jpg',{},.16);
  M.c_eau=new T.MeshStandardMaterial({color:0x2B5F6E,roughness:.05,metalness:.2,envMap:env,envMapIntensity:1.2});
  // Le reflet du ciel est la lumière d'ambiance de toute la ville : chaque matière le reçoit (sinon l'ombre serait noire).
  Object.keys(M).forEach(function(k){var m=M[k];if(m&&m.isMeshStandardMaterial&&!m.envMap){m.envMap=env;m.envMapIntensity=1}});
  ['brique','brique_pale','pierre','pierre_sombre','pierre_verte','metal','beton','ornements','terre','asphalte','carrosserie','fonte','feu_mat','auto_gris'].forEach(function(k){if(M[k])M[k].envMapIntensity=1});
  MDV_MATS=M;return M;
}

/* ── Les instances : chaque type de pièce = quelques InstancedMesh (une par matière de la pièce) qui partagent leurs
   matrices. On range les pièces par « groupes » (un immeuble, un arbre, un tronçon de rue) ; seuls les groupes proches
   de la caméra sont dans les instances, et la liste n'est refaite que pour les types dont un groupe est entré ou sorti. ── */
var MDV_BLANC=null, MDV_M4=null;
var MDV_TEINTE={brique:1,brique_pale:1,pierre:1,pierre_sombre:1,pierre_verte:1,metal:1,carrosserie:1,c_toile:1};
function MdInst(scene){if(!MDV_M4){MDV_M4=new THREE.Matrix4();MDV_BLANC=new THREE.Color(1,1,1)}this.sc=scene;this.types={};this.groupes=[];this.cx=1e9;this.cz=1e9;this.tMaj=0;this.racine=new THREE.Group();this.racine.name='mdv-instances';scene.add(this.racine)}
MdInst.prototype.type=function(nom,geo,mat){
  var ty=this.types[nom];if(ty)return ty;
  var prims;
  if(geo){prims=[{geo:geo,mat:mat,m:new THREE.Matrix4()}]}
  else{var P=MDV&&MDV.pieces[nom];if(!P)return null;prims=P.prims}
  ty={nom:nom,prims:prims,pm:prims[0].m,membres:[],total:0,sale:true,meshes:null,col:false,lum:prims.some(function(p){return p.mat==='interieur'}),ombre:false};
  this.types[nom]=ty;return ty;
};
/* Un groupe : un centre, un rayon, la distance à laquelle il devient détaillé. */
MdInst.prototype.groupe=function(x,z,r,dProche,o){
  var g=Object.assign({x:x,z:z,r:r||1,d:dProche||90,parts:{},proche:false,inst:this},o||{});
  this.groupes.push(g);return g;
};
/* Poser une pièce dans un groupe : m = Matrix4 dans le monde ; teinte (Color) ; lum = [variante, graine] pour les fenêtres. */
MdInst.prototype.poser=function(g,nom,m,teinte,lum){
  var ty=this.type(nom);if(!ty)return;
  var p=g.parts[nom];
  if(!p){p=g.parts[nom]={ty:ty,g:g,m:[],c:[],l:[]};ty.membres.push(p)}
  // La matrice de la pièce (sa déquantification) vient en premier : instance × pièce.
  MDV_M4.multiplyMatrices(m,ty.pm);
  p.m.push.apply(p.m,MDV_M4.elements);
  var c=teinte||MDV_BLANC;p.c.push(c.r,c.g,c.b);
  if(ty.lum){p.l.push(lum?lum[0]:Math.floor(Math.random()*2),lum?lum[1]:Math.random())}
  ty.total++;
};
/* Créer les InstancedMesh d'un type (à la capacité totale : toute la ville pourrait être proche). */
MdInst.prototype.creer=function(ty){
  var T=THREE, M=MDV_MATS, self=this, cap=Math.max(1,ty.total);
  ty.arr=new Float32Array(cap*16);ty.attr=new T.InstancedBufferAttribute(ty.arr,16);ty.attr.setUsage(T.DynamicDrawUsage);
  ty.carr=new Float32Array(cap*3);ty.cattr=new T.InstancedBufferAttribute(ty.carr,3);ty.cattr.setUsage(T.DynamicDrawUsage);
  if(ty.lum){ty.larr=new Float32Array(cap*2);ty.lattr=new T.InstancedBufferAttribute(ty.larr,2);ty.lattr.setUsage(T.DynamicDrawUsage)}
  ty.meshes=[];
  ty.prims.forEach(function(pr){
    var mat=M[pr.mat]||M.pierre;
    var geo=pr.geo;
    if(pr.mat==='interieur'&&ty.lum){geo=geo.clone();geo.setAttribute('aInt',ty.lattr)}
    var mesh=new T.InstancedMesh(geo,mat,cap);
    mesh.instanceMatrix=ty.attr;if(MDV_TEINTE[pr.mat])mesh.instanceColor=ty.cattr;
    mesh.count=0;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
    mesh.castShadow=!!ty.ombre;mesh.receiveShadow=true;
    if(ty.ombre&&mat.alphaTest){mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest})}
    mesh.name='mdv-'+ty.nom+'-'+pr.mat;
    self.racine.add(mesh);ty.meshes.push({mesh:mesh});
  });
};
/* Refaire la liste d'un type : seulement les groupes proches. */
MdInst.prototype.refaire=function(ty){
  if(!ty.meshes)this.creer(ty);
  var n=0, a=ty.arr, c=ty.carr, l=ty.larr;
  for(var i=0;i<ty.membres.length;i++){var p=ty.membres[i];if(!p.g.proche)continue;
    a.set(p.m,n*16);c.set(p.c,n*3);if(l)l.set(p.l,n*2);n+=p.m.length/16}
  ty.n=n;
  ty.meshes.forEach(function(q){q.mesh.count=n});
  ty.attr.needsUpdate=true;ty.attr.updateRange={offset:0,count:n*16};
  ty.cattr.needsUpdate=true;ty.cattr.updateRange={offset:0,count:n*3};
  if(ty.lattr){ty.lattr.needsUpdate=true;ty.lattr.updateRange={offset:0,count:n*2}}
  ty.sale=false;
};
/* Chaque image : qui est proche ? (refait au plus 4 fois par seconde, ou dès qu'on a bougé de 3 m). */
MdInst.prototype.maj=function(cam,dt,force){
  this.tMaj-=dt;var dx=cam.x-this.cx, dz=cam.z-this.cz;
  if(!force&&this.tMaj>0&&dx*dx+dz*dz<9)return;
  this.tMaj=.25;this.cx=cam.x;this.cz=cam.z;
  var self=this, cy=Math.max(0,cam.y-20);
  for(var i=0;i<this.groupes.length;i++){
    var g=this.groupes[i], d=Math.hypot(g.x-cam.x,g.z-cam.z,cy*.5)-g.r, pr=g.proche?d<g.d+8:d<g.d;
    if(pr!==g.proche){g.proche=pr;for(var k in g.parts)g.parts[k].ty.sale=true;if(g.bascule)g.bascule(pr)}
  }
  for(var n in this.types){var ty=this.types[n];if(ty.sale||!ty.meshes)this.refaire(ty)}
};
MdInst.prototype.stats=function(){var n=0,t=0;for(var k in this.types){var ty=this.types[k];n+=ty.n||0;t+=(ty.n||0)*ty.prims.length}return {instances:n,dessins:t}};

/* ── Le générateur d'immeubles : des pièces de 2 m × 3 m, façade vers +z, posées étage par étage.
   o = {style:'brique'|'pierre'|'metal', nx, nz, etages, toit:'plat'|'mansarde', cote (+1/−1 : l'autre rue à droite /
   à gauche), quatre (isolé : quatre façades), corniche, fenetres:[…], chantier (étages bâtis), ruine, valide, paye}.
   Retourne {p:[[nom, x, y, z, ry, sx?, sy?, sz?]], W, D, H}. ── */
var MDV_STYLES={
  brique:{coin:1,fen:['Brick_Window_Trim_Single','Brick_Window_Square_Single','Brick_Window_Trim'],plein:'Brick_Plain_3',
    vitrine:'Trim_FirstFloor_Window_001',rdcMur:'Trim_FirstFloor_Wall',porte:'DoorFrame_Trim',battant:'Door_2',corniche:'Cornice_Trim',
    col:['Brick_CornerColumn_Bottom','Brick_CornerColumn_Center','Brick_CornerColumn_Top']},
  pierre:{coin:0,fen:['Trim_Window'],plein:'Trim_Plain_3',vitrine:'Trim_FirstFloor_Window_001',rdcMur:'Trim_FirstFloor_Wall',porte:'DoorFrame_Trim',battant:'Door_2',
    corniche:'Cornice_Trim',col:['Trim_Column_Bottom','Trim_Column_Center','Trim_Column_Top']},
  metal:{coin:0,fen:['Metal_FullWindow','Metal_Window_Half'],plein:'Metal_Plain_3',vitrine:'Metal_FirstFloor_Window',rdcMur:'Metal_FirstFloor_Wall',porte:'DoorFrame_Metal_Single',battant:'Door_3',
    corniche:'Cornice_Metal',col:['Metal_Column_Bottom','Metal_Column_Center','Metal_Column_Top']}
};
function mdImmeuble(o,rnd){
  var St=MDV_STYLES[o.style]||MDV_STYLES.brique, nx=o.nx, nz=o.nz, E=Math.max(1,o.etages), c=St.coin;
  var W=nx*2+c*2, D=nz*2+c*2, out=[], P=function(n,x,y,z,ry,sx,sy,sz){out.push([n,x,y,z,ry||0,sx||1,sy||1,sz||1])};
  var bati=o.chantier==null?E:Math.max(1,Math.min(E,o.chantier));
  var cotes=[{th:0,n:[0,1],t:[1,0],L:W,nu:nx,d:D/2},{th:Math.PI/2,n:[1,0],t:[0,-1],L:D,nu:nz,d:W/2},{th:Math.PI,n:[0,-1],t:[-1,0],L:W,nu:nx,d:D/2},{th:-Math.PI/2,n:[-1,0],t:[0,1],L:D,nu:nz,d:W/2}];
  // Les côtés sur rue : la façade, l'autre rue (à droite ou à gauche), ou les quatre pour un immeuble isolé.
  var rue=[true,o.quatre||o.cote===1,o.quatre,o.quatre||o.cote===-1];
  var fen=o.fenetres||[St.fen[Math.floor(rnd()*St.fen.length)]], porteK=Math.floor(nx/2);
  var ruine=!!o.ruine, hauteurs=[];
  cotes.forEach(function(s,ci){
    for(var k=0;k<s.nu;k++){
      var u=-s.L/2+c+1+2*k, x=s.n[0]*s.d+s.t[0]*u, z=s.n[1]*s.d+s.t[1]*u;
      // Une ruine : les murs tombent d'autant plus qu'on monte.
      var hk=E;if(ruine){hk=1+Math.floor(rnd()*rnd()*E*1.3);if(k===0||k===s.nu-1)hk=Math.max(hk,Math.ceil(E*.6))}
      hauteurs.push(hk);
      for(var f=0;f<Math.min(bati,hk);f++){
        var nom;
        if(f===0){
          if(ci===0&&k===porteK)nom=St.porte;
          else nom=rue[ci]?(o.rdcFen?fen[0]:St.vitrine):St.rdcMur;
        }else nom=rue[ci]?fen[(k+f*(o.alterne?1:0))%fen.length]:St.plein;
        P(nom,x,f*3,z,s.th);
      }
      if(f===0)continue;
      if(ci===0&&k===porteK&&!ruine)P(St.battant,x+.5*s.t[0],0,z+.5*s.t[1]-.04*s.n[1],s.th);
      // Le bandeau de pierre au-dessus du rez-de-chaussée (immeubles de briques).
      if(o.style==='brique'&&rue[ci]&&bati>1&&hk>1)P('Brick_Ornament_Horizontal',x,3,z,s.th);
      // La corniche, puis le brisis d'ardoise de la mansarde.
      if(bati===E&&!ruine){
        var cn=St.corniche, end=(ci%2===0)?(k===0?'_L':k===s.nu-1?'_R':'_Center'):'_Center';
        if(!rue[ci]&&o.style==='brique')P('Cornice_Brick_Center',x,E*3,z,s.th);
        else P(cn+end,x,E*3,z,s.th);
        if(o.toit==='mansarde'&&k>0&&k<s.nu-1)P(rue[ci]&&k%2===1?'Roof_SlateCornice_Window_1':'Roof_SlateCornice_Center',x,E*3+1,z,s.th);
      }
    }
    // L'angle de la mansarde, à l'extrémité droite de chaque côté.
    if(o.toit==='mansarde'&&bati===E&&!ruine)P('Roof_SlateCornice_Corner',s.n[0]*(s.d-1)+s.t[0]*s.L/2,E*3+1,s.n[1]*(s.d-1)+s.t[1]*s.L/2,s.th+Math.PI/2);
  });
  // Les colonnes d'angle.
  [[W/2,D/2,0],[W/2,-D/2,Math.PI/2],[-W/2,-D/2,Math.PI],[-W/2,D/2,-Math.PI/2]].forEach(function(a,i){
    var hk=ruine?Math.ceil(E*.6)-(i%2):Math.min(bati,E);
    for(var f=0;f<hk;f++)P(f===0?St.col[0]:(f===E-1?St.col[2]:St.col[1]),a[0],f*3,a[1],a[2]);
    if(o.style==='brique'&&bati===E&&!ruine)P('Brick_CornerColumn_Cap',a[0],E*3-2,a[1],a[2]);
  });
  var H=E*3+(bati===E&&!ruine?1:0);
  // Le toit.
  if(!ruine&&bati===E){
    if(o.toit==='mansarde'){var yt=E*3+1+3.05;P('Roof_4x4',0,yt+.2,0,0,(W-4)/4,1,(D-4)/4);H=yt;
      // Les cheminées de Paris, en rangées le long des murs mitoyens.
      for(var q=0;q<2+Math.floor(rnd()*3);q++){var cx=(rnd()-.5)*(W-6), cz=(rnd()<.5?-1:1)*(D/2-2.6);P('#c_brique',cx,yt+.6,cz,0,.7,1.2,1.6)}
    }else{
      P('Roof_4x4',0,E*3+.2,0,0,W/4,1,D/4);
      // Les climatiseurs, l'édicule de l'escalier, parfois un château d'eau de bois (New York).
      var na=1+Math.floor(rnd()*3);for(var q2=0;q2<na;q2++)P('Prop_ACUnit',(rnd()-.5)*(W-3),E*3,(rnd()-.5)*(D-3),Math.floor(rnd()*4)*Math.PI/2);
      P('#c_beton',-W/2+2.2,E*3+1.3,-D/2+2.2,0,2.4,2.6,2.4);
      if(o.style==='brique'&&rnd()<.35){var wx=W/4, wz=-D/4;P('#cyl_bois',wx,E*3+4.6,wz,0,1.5,3,1.5);P('#cone_toit',wx,E*3+6.9,wz,0,1.65,1.4,1.65);
        [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(l){P('#c_metal',wx+l[0]*1.1,E*3+1.55,wz+l[1]*1.1,0,.14,3.1,.14)});P('#c_metal',wx,E*3+3.1,wz,0,2.6,.14,2.6)}
    }
  }
  // Un chantier (challenge en cours) : les étages à venir sont une ossature de béton sous filets, et une grue.
  if(bati<E&&!ruine){
    for(var f2=bati;f2<=E;f2++){P('#c_beton',0,f2*3+.12,0,0,W-.2,.25,D-.2)}
    for(var f3=bati;f3<E;f3++){
      for(var px=-1;px<=1;px+=2)for(var pz=-1;pz<=1;pz+=2)P('#c_beton',px*(W/2-.3),f3*3+1.5,pz*(D/2-.3),0,.4,3,.4);
      P('#c_beton',0,f3*3+1.5,0,0,.5,3,.5);
    }
    // L'échafaudage le long de la façade, du sol au dernier étage bâti.
    var hE=bati*3+1.8;
    for(var e=-W/2;e<=W/2+.01;e+=2)P('#c_metal',e,hE/2,D/2+.9,0,.06,hE,.06);
    for(var y2=2;y2<=hE;y2+=2){P('#c_metal',0,y2,D/2+.9,0,W,.06,.06);P('#c_bois',0,y2-.05,D/2+.55,0,W,.05,.7)}
    // La grue à tour, posée sur la dalle du dernier étage bâti (une grue qui monte avec l'immeuble).
    var gx=W/2-1.4, gz=-D/2+1.4, g0=bati*3, gh=E*3-bati*3+12;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(l){P('#c_grue',gx+l[0]*.75,g0+gh/2,gz+l[1]*.75,0,.12,gh,.12)});
    for(var gy=1.5;gy<gh;gy+=3){P('#c_grue',gx,g0+gy,gz-.75,0,1.5,.08,.08);P('#c_grue',gx,g0+gy,gz+.75,0,1.5,.08,.08);P('#c_grue',gx-.75,g0+gy,gz,0,.08,.08,1.5);P('#c_grue',gx+.75,g0+gy,gz,0,.08,.08,1.5)}
    var ga=(o.grueA!=null?o.grueA:rnd()*Math.PI*2), ca=Math.cos(ga), sa=Math.sin(ga), top=g0+gh;
    P('#c_grue',gx+ca*9,top+.6,gz-sa*9,ga,22,.9,.9);P('#c_grue',gx-ca*5,top+.5,gz+sa*5,ga,7,.7,1.1);P('#c_rouge',gx-ca*7.5,top+.2,gz+sa*7.5,ga,2,1.6,1.4);
    P('#c_grue',gx,top+2.2,gz,0,.25,4.4,.25);P('#c_rouge',gx+ca*.9,top-.6,gz-sa*.9,ga,1.4,1.4,1.4);
    var cr=12+rnd()*6;P('#c_noir',gx+ca*cr,top-gh*.4,gz-sa*cr,0,.03,gh*.8,.03);P('#c_noir',gx+ca*cr,top-gh*.8,gz-sa*cr,0,.4,.3,.4);
    H=E*3;
  }
  // Une ruine : planchers effondrés, poutres calcinées, gravats, et la palissade du chantier de déblaiement.
  if(ruine){
    P('#c_suie',0,.1,0,0,W-.4,.2,D-.4);
    for(var g=0;g<14;g++)P('#c_gravats',(rnd()-.5)*(W-2),.2+rnd()*.5,(rnd()-.5)*(D-2),rnd()*3,.5+rnd()*1.4,.3+rnd()*.7,.5+rnd()*1.2);
    for(var b=0;b<5;b++)P('#c_suie',(rnd()-.5)*W*.6,.6+rnd()*2.5,(rnd()-.5)*D*.6,rnd()*3,.25,.25,3+rnd()*3);
    var hp=2;[[0,D/2+1.3,W+2.6,0],[W/2+1.3,0,D+2.6,1],[0,-D/2-1.3,W+2.6,0],[-W/2-1.3,0,D+2.6,1]].forEach(function(s){P('#c_toile',s[0],hp/2,s[1],s[3]?Math.PI/2:0,s[2],hp,.04)});
    H=Math.max.apply(null,hauteurs)*3;
  }
  return {p:out,W:W,D:D,H:H,E:E,bati:bati,fen:fen[0]};
}

/* ── Les façades dessinées : un cube par immeuble, vu de loin (ou une tour de verre, de près comme de loin).
   Le motif suit celui des pièces : travées de 2 m, étages de 3 m, colonnes d'angle, corniche, brisis d'ardoise ;
   les tours ont leur mur-rideau (meneaux tous les 1,5 m, allèges sombres à chaque étage de 3,5 m) qui reflète le
   ciel. La nuit, une part des fenêtres s'allume (selon l'heure). ── */
/* L'atlas des façades : chaque pièce du kit (une travée de 2 m × 3 m) photographiée de face une fois au chargement,
   avec un masque de ses vitres. Au loin, la façade d'un immeuble est faite de ces photos, travée par travée : elle
   ressemble trait pour trait aux pièces de près (seul le relief manque). */
var MDV_TUILES=[['Brick_Window_Trim_Single'],['Brick_Window_Square_Single'],['Brick_Window_Trim'],['Brick_Plain_3'],['Trim_FirstFloor_Window_001'],['Trim_FirstFloor_Wall'],
  ['DoorFrame_Trim','Door_2'],['Trim_Window'],['Trim_Plain_3'],['Metal_FullWindow'],['Metal_Window_Half'],['Metal_Plain_3'],['Metal_FirstFloor_Window'],['Metal_FirstFloor_Wall'],
  ['DoorFrame_Metal_Single','Door_3'],['Cornice_Trim_Center'],['Cornice_Metal_Center'],['Cornice_Brick_Center'],['Roof_SlateCornice_Center'],['Roof_SlateCornice_Window_1']];
var MDV_TUILE_FEN={Brick_Window_Trim_Single:0,Brick_Window_Square_Single:1,Brick_Window_Trim:2,Trim_Window:7,Metal_FullWindow:9,Metal_Window_Half:10};
var MDV_ATLAS=null;
function mdvAtlas(S){
  if(!MDV||!S.renderer)return null;
  var T=THREE, r=S.renderer, M=mdVilleMats(S.env), cols=8, rows=3, tw=128, th=192;
  var opt={format:T.RGBAFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter};
  var rtC=new T.WebGLRenderTarget(cols*tw,rows*th,opt), rtM=new T.WebGLRenderTarget(cols*tw,rows*th,opt);
  rtC.texture.encoding=T.sRGBEncoding;rtC.texture.anisotropy=4;
  // Une lumière neutre, sans ombre : la photo garde la couleur propre des matières (la lumière du jeu s'y ajoutera).
  var sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0xb8b0a4,1));
  var blanc=new T.MeshBasicMaterial({color:0xffffff}), noir=new T.MeshBasicMaterial({color:0x000000});
  var ancien=r.getRenderTarget(), ac=r.getClearColor(new T.Color()).clone(), aa=r.getClearAlpha(), ombres=r.shadowMap.enabled;
  r.shadowMap.enabled=false;
  // Sans le reflet du ciel pendant la photo (il serait compté deux fois : la façade lointaine le reçoit aussi).
  var envs={};Object.keys(M).forEach(function(k){var m=M[k];if(m&&m.envMapIntensity!==undefined){envs[k]=m.envMapIntensity;m.envMapIntensity=0}});
  [[rtC,false],[rtM,true]].forEach(function(q){
    var rt=q[0], masque=q[1];
    rt.scissorTest=false;rt.viewport.set(0,0,cols*tw,rows*th);r.setRenderTarget(rt);r.setClearColor(masque?0x000000:0x6b5446,1);r.clear();
    MDV_TUILES.forEach(function(L,i){
      var g=new T.Group(), haut=/^Roof_Slate/.test(L[0])?3.2:3;
      L.forEach(function(nom,k){var P=MDV.pieces[nom];if(!P)return;P.prims.forEach(function(pr){
        var mat=masque?((pr.mat==='verre'||pr.mat==='interieur')?blanc:noir):(M[pr.mat]||M.pierre);
        var me=new T.Mesh(pr.geo,mat);me.applyMatrix4(pr.m);if(k>0)me.position.x+=.5;g.add(me)})});
      sc.add(g);
      var cam=new T.OrthographicCamera(-1,1,haut,0,.01,30);cam.position.set(0,0,8);cam.updateProjectionMatrix();
      var x=(i%cols)*tw, y=Math.floor(i/cols)*th;
      rt.viewport.set(x,y,tw,th);rt.scissor.set(x,y,tw,th);rt.scissorTest=true;r.setRenderTarget(rt);
      r.render(sc,cam);sc.remove(g);
    });
  });
  rtC.scissorTest=rtM.scissorTest=false;
  Object.keys(envs).forEach(function(k){M[k].envMapIntensity=envs[k]});
  r.shadowMap.enabled=ombres;r.setRenderTarget(ancien);r.setClearColor(ac,aa);
  MDV_ATLAS={c:rtC,m:rtM};
  return MDV_ATLAS;
}
var MDV_FACADE_GLSL=[
'vec4 mdTuile(float i,vec2 f){vec2 uv=(vec2(mod(i,8.),floor(i/8.))+clamp(f,.008,.992))/vec2(8.,3.);return vec4(sRGBToLinear(texture2D(tFacC,uv)).rgb,texture2D(tFacM,uv).r);}',
'vec3 mdFacade(out float rough,out float metal,out vec3 emi){',
'  vec3 n=vFn; float H=vFs.y; float y=vFl.y; float st=floor(vFa.x+.5); float seed=vFa.y; float E=vFa.z;',
'  rough=.88; metal=0.; emi=vec3(0.);',
'  vec3 mur=vFb.rgb;',
'  float nz=fract(sin(dot(floor(vFl.xz*.5)+floor(y*.5),vec2(12.99,78.23)))*43758.5)*.06;',
'  if(n.y>.5){ rough=.95; return vec3(.05,.048,.045)*(1.-nz); }',
'  if(n.y<-.5){ return vec3(.1); }',
'  float h, L; if(abs(n.x)>.5){h=-vFl.z*sign(n.x);L=vFs.z;}else{h=vFl.x*sign(n.z);L=vFs.x;}',
'  float hh=h+L*.5;',
'  if(st>2.5&&st<3.5){',
     // La tour de verre : meneaux tous les 1,5 m, allège sombre à chaque étage, couronnement de métal.
'    float mv=step(fract(hh/1.5),.022)+step(.978,fract(hh/1.5));',
'    float fl=floor(y/3.5); float fy=fract(y/3.5);',
'    float all=step(fy,.16);',
'    float crown=step(H-2.2,y);',
'    float cell=floor(hh/3.);',
'    if(crown>.5){rough=.35;metal=.85;return vec3(.3,.31,.33);}',
'    if(mv>.5){rough=.35;metal=.85;return vec3(.18,.19,.2);}',
'    if(all>.5){rough=.2;metal=.6;return mur*.35;}',
'    float lit=step(fract(sin(dot(vec3(cell,fl,seed),vec3(12.9898,78.233,37.719)))*43758.5453),uLumP*.9)*uNuit;',
'    rough=.04; metal=.92; emi=vec3(.82,.9,1.)*lit*1.4;',
'    return mur;',
'  }',
     // Les immeubles du kit : quelle face, sur rue ou mitoyenne ?
'  float fa=abs(n.x)>.5?(n.x>0.?1.:3.):(n.z>0.?0.:2.);',
'  float fl0=vFa.w, rdcFen=mod(fl0,2.), quatre=mod(floor(fl0/2.),2.), dr=mod(floor(fl0/4.),2.), ga=mod(floor(fl0/8.),2.);',
'  float rue=max(max(step(fa,.5),quatre),max(step(.5,fa)*step(fa,1.5)*dr,step(2.5,fa)*ga));',
'  float coin=st<.5?1.23:.3;',
'  float top=E*3.;',
'  float brique=step(st,.5), metalS=step(1.5,st)*step(st,2.5);',
'  if(hh<coin||hh>L-coin){ if(y>=top+1.&&st>3.5)return vec3(.045,.05,.058); if(y>=top)return vec3(.3,.26,.16); return mur*(brique>.5?vec3(.24,.13,.085):(metalS>.5?vec3(.13,.11,.1):vec3(.3,.25,.14))); }',
'  float u=(hh-coin)/2.; float cel=floor(u); float fx=fract(u); float nu=floor((L-2.*coin)/2.+.5);',
'  float fl=floor(y/3.); float fy=fract(y/3.);',
'  vec4 t;',
'  if(y>=top+1.){',
'    if(st<3.5)return vec3(.05,.048,.045);',
'    float lu=rue*step(.5,mod(cel,2.))*step(1.,cel)*step(cel,nu-2.);',
'    t=mdTuile(lu>.5?19.:18.,vec2(fx,(y-top-1.)/3.05));',
'  }else if(y>=top){',
'    t=mdTuile(metalS>.5?16.:(brique>.5&&rue<.5?17.:15.),vec2(fx,(y-top)/3.));',
'  }else if(fl<.5){',
'    float porte=step(fa,.5)*step(abs(cel-floor(nu/2.)),.1);',
'    t=porte>.5?mdTuile(metalS>.5?14.:6.,vec2(fx,fy)):(rue>.5?(rdcFen>.5?mdTuile(vFb.a,vec2(fx,fy)):mdTuile(metalS>.5?12.:4.,vec2(fx,fy))):mdTuile(metalS>.5?13.:5.,vec2(fx,fy)));',
'  }else{',
'    t=rue>.5?mdTuile(vFb.a,vec2(fx,fy)):mdTuile(metalS>.5?11.:(brique>.5?3.:8.),vec2(fx,fy));',
'  }',
'  vec3 c=t.rgb;',
'  if(t.a>.5){',
'    float lit=step(fract(sin(dot(vec3(cel+floor(abs(h)*7.),fl,seed),vec3(12.9898,78.233,37.719)))*43758.5453),uLumP)*uNuit;',
'    rough=.06; emi=c*vec3(1.,.82,.62)*lit*(fl<.5?3.2:2.4);',
'    return c*.55;',
'  }',
'  return c*mur;',
'}'].join('\n');
/* Sans le kit (réseau coupé), un atlas uni : les façades restent des volumes aux bonnes couleurs. */
function mdvAtlasVide(){var T=THREE, t=new T.DataTexture(new Uint8Array([150,130,110,255]),1,1,T.RGBAFormat), m=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1,T.RGBAFormat);t.needsUpdate=m.needsUpdate=true;return {c:{texture:t},m:{texture:m}}}
function mdFacadeMat(env){
  var T=THREE, m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMap:env,envMapIntensity:1});
  return mdvPatch(m,'facade',function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aFa;attribute vec4 aFb;varying vec4 vFa;varying vec4 vFb;varying vec3 vFl;varying vec3 vFn;varying vec3 vFs;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvFa=aFa;vFb=aFb;vFn=normal;\n#ifdef USE_INSTANCING\nvFs=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n#else\nvFs=vec3(1.);\n#endif\nvFl=position*vFs;');
    var A=MDV_ATLAS||mdvAtlasVide();sh.uniforms.tFacC={value:A.c.texture};sh.uniforms.tFacM={value:A.m.texture};
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vFa;varying vec4 vFb;varying vec3 vFl;varying vec3 vFn;varying vec3 vFs;uniform sampler2D tFacC;uniform sampler2D tFacM;').replace('void main() {',MDV_FACADE_GLSL+'\nvoid main() {')
      .replace('#include <map_fragment>','float mdRo,mdMe;vec3 mdEm;vec3 mdCo=mdFacade(mdRo,mdMe,mdEm);diffuseColor.rgb*=mdCo;')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mdRo;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=mdMe;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=mdEm;');
    mdvMouille(sh);
  });
}
/* Le gestionnaire des façades : un InstancedMesh pour tout (un cube de base 1 × 1 × 1 posé sur y = 0), et un second,
   invisible, qui porte les ombres de tous les immeubles (un cube un peu rentré : il ne fait pas d'ombre à la façade). */
function MdFacades(scene,cap,env){
  var T=THREE, g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0);
  this.cap=cap;this.n=0;
  this.a=new Float32Array(cap*4);this.b=new Float32Array(cap*4);this.m=[];
  g.setAttribute('aFa',new T.InstancedBufferAttribute(this.a,4));g.setAttribute('aFb',new T.InstancedBufferAttribute(this.b,4));
  this.mesh=new T.InstancedMesh(g,mdFacadeMat(env),cap);this.mesh.count=0;this.mesh.frustumCulled=false;this.mesh.receiveShadow=true;this.mesh.name='mdv-facades';
  var gs=new T.BoxGeometry(1,1,1);gs.translate(0,.5,0);
  this.ombre=new T.InstancedMesh(gs,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),cap);this.ombre.count=0;this.ombre.frustumCulled=false;this.ombre.castShadow=true;this.ombre.name='mdv-ombres';
  scene.add(this.mesh);scene.add(this.ombre);
}
var MDV_STYLE_ID={brique:0,pierre:1,metal:2,verre:3,mansarde:4};
/* Ajouter un immeuble : centre au sol, angle, tailles, style, graine, étages, teinte du mur. Retourne son indice. */
MdFacades.prototype.ajouter=function(x,y,z,ry,W,H,D,style,seed,E,coul,o){
  var T=THREE, i=this.n++;if(i>=this.cap)return -1;
  var m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(W,H,D));
  this.m[i]=m;this.mesh.setMatrixAt(i,m);
  var ms=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(Math.max(.5,W-.5),Math.max(.5,H-.25),Math.max(.5,D-.5)));
  this.ombre.setMatrixAt(i,ms);
  this.a.set([MDV_STYLE_ID[style]||0,seed,E||1,o&&o.drap||0],i*4);
  var c=coul||new T.Color(1,1,1);this.b.set([c.r,c.g,c.b,o&&o.fen!=null?o.fen:0],i*4);
  this.mesh.count=this.n;this.ombre.count=this.n;
  this.mesh.instanceMatrix.needsUpdate=true;this.ombre.instanceMatrix.needsUpdate=true;
  this.mesh.geometry.attributes.aFa.needsUpdate=true;this.mesh.geometry.attributes.aFb.needsUpdate=true;
  return i;
};
var MDV_ZERO=null;
MdFacades.prototype.montrer=function(i,oui){
  if(i<0)return;if(!MDV_ZERO)MDV_ZERO=new THREE.Matrix4().makeScale(0,0,0);
  this.mesh.setMatrixAt(i,oui?this.m[i]:MDV_ZERO);this.mesh.instanceMatrix.needsUpdate=true;
};

/* ── Les couleurs prises au vrai : briques rouges, brunes, orangées ; pierre calcaire de Paris ; béton et métal. ── */
var MDV_TEINTES={
  brique:[0xFFFFFF,0xF2D2C2,0xE0B8A6,0xFFE2C8,0xD9A992,0xC9C0B8],
  pierre:[0xFFFFFF,0xFFF6E6,0xF2EAD8,0xE8E4DC,0xFFF0DA],
  metal:[0xFFFFFF,0xD8DCE0,0xBFC4C8,0xE6E0D6]
};
// La couleur d'ensemble d'une façade de près (pour que la façade dessinée au loin lui ressemble), en sRGB.
var MDV_MOY={brique:0x7C4A3A,pierre:0xC9BB9C,metal:0x8E8A85};
// Les verres des tours (teinte de la réflexion, en linéaire) : bleu acier, bronze, vert d'eau, argent, bleu nuit.
var MDV_VERRES=[[.16,.23,.29],[.24,.19,.14],[.13,.22,.21],[.27,.29,.31],[.10,.13,.20]];

/* La façade lointaine d'un immeuble du kit (mêmes tailles, même fenêtre, mêmes faces sur rue que ses pièces). */
function mdvFacadeDe(F,L,b,style,teinte,seed){
  var T=THREE, c=new T.Color(teinte||0xffffff);
  var st=style==='pierre'&&b.mansarde?'mansarde':style;
  var drap=(b.rdcFen?1:0)+(L.quatre?2:0)+(L.cote===1?4:0)+(L.cote===-1?8:0);
  return F.ajouter(L.x,L.h,L.z,L.ry,b.W+(style==='brique'?.46:.6),b.H,b.D+(style==='brique'?.46:.6),st,seed,b.E,c,{drap:drap,fen:MDV_TUILE_FEN[b.fen]!=null?MDV_TUILE_FEN[b.fen]:(style==='metal'?9:style==='pierre'?7:0)});
}
/* ── Ce que devient une parcelle : l'immeuble d'un compte, ou un immeuble de la ville (ou un square). ── */
function mdvEtages(c){var t=c.taille||50000;return t>=250000?7:t>=150000?6:t>=100000?6:t>=50000?5:4}
function mdvDims(style,w,d){var m=style==='brique'?2.5:.8;return {nx:Math.max(2,Math.floor((w-m)/2)),nz:Math.max(2,Math.floor((d-m)/2))}}
function mdSpecCompte(c,e,L){
  var k=e.k, E=mdvEtages(c), sp;
  if(c.live&&!/crame/.test(k))sp={tour:true,etages:12+E*2,live:true,paye:e.nbP>0,verre:4};
  else if(c.phase==='funded')sp={style:'pierre',etages:E+1,toit:'mansarde',paye:k==='f-payout',ruine:k==='f-crame'};
  else{
    sp={style:'brique',etages:E,toit:'plat',ruine:k==='c-crame',valide:k==='c-valide'};
    // Un challenge en cours est un chantier : autant d'étages bâtis que d'avancement vers l'objectif.
    if(k==='c-actif'){var b=Math.max(1,Math.round(E*Math.max(0,Math.min(1,c.prog||0))));if(b<E)sp.chantier=b}
  }
  sp.compte=c;sp.k=k;sp.seed=mdHash(c.cle)%1000;
  return mdvAjuster(sp,L);
}
function mdSpecVille(L){
  var r=mdAlea(mdHash(Math.round(L.x*10)+','+Math.round(L.z*10))), hub=L.ile&&L.ile.hub, u=r(), sp;
  if(!hub&&u<.18)return null;
  if(u>(hub?.84:.93))sp={tour:true,etages:hub?9+Math.floor(r()*14):7+Math.floor(r()*7),verre:Math.floor(r()*4)};
  else{
    var s=r(), style=hub?(s<.58?'pierre':s<.84?'brique':'metal'):(s<.45?'brique':s<.8?'pierre':'metal');
    sp={style:style,etages:hub?5+Math.floor(r()*4):3+Math.floor(r()*4),rdcFen:r()<.22,alterne:r()<.4};
    sp.toit=style==='pierre'&&r()<.8?'mansarde':'plat';
  }
  sp.seed=Math.floor(r()*1000);
  return mdvAjuster(sp,L);
}
function mdvAjuster(sp,L){
  if(sp.tour){sp.style='metal'}
  var d=mdvDims(sp.style,L.w,L.d);sp.nx=d.nx;sp.nz=d.nz;
  sp.cote=L.cote;sp.quatre=!!L.quatre;
  return sp;
}

/* ── Bâtir la ville ── */
var MDV_V3=null, MDV_Q=null, MDV_S=null, MDV_ML=null, MDV_MP=null;
function mdvMat(L,x,y,z,ry,sx,sy,sz,out){
  var T=THREE;if(!MDV_V3){MDV_V3=new T.Vector3();MDV_Q=new T.Quaternion();MDV_S=new T.Vector3();MDV_ML=new T.Matrix4();MDV_MP=new T.Matrix4()}
  MDV_ML.compose(MDV_V3.set(L.x,L.h,L.z),MDV_Q.setFromAxisAngle(MDV_Y||(MDV_Y=new T.Vector3(0,1,0)),L.ry),MDV_S.set(1,1,1));
  MDV_MP.compose(MDV_V3.set(x,y,z),MDV_Q.setFromAxisAngle(MDV_Y,ry||0),MDV_S.set(sx||1,sy||1,sz||1));
  return (out||new T.Matrix4()).multiplyMatrices(MDV_ML,MDV_MP);
}
var MDV_Y=null, MDV_RX=null, MDV_SC=null;
function mdvRotX(a){return (MDV_RX||(MDV_RX=new THREE.Matrix4())).makeRotationX(a)}
function mdvEch(x,y,z){return (MDV_SC||(MDV_SC=new THREE.Matrix4())).makeScale(x,y,z)}
function mdVilleBatir(S){
  var T=THREE, W=S.W, M=mdVilleMats(S.env), I=new MdInst(S.scene);S.inst=I;
  var cube=new T.BoxGeometry(1,1,1);
  ['c_beton','c_brique','c_pierre','c_metal','c_grue','c_rouge','c_bois','c_suie','c_gravats','c_toile','c_filet','c_noir','c_or','c_violet','c_vert','c_eau'].forEach(function(k){I.type('#'+k,cube,k)});
  I.type('#cyl_bois',new T.CylinderGeometry(1,1,1,18),'c_bois');I.type('#cone_toit',new T.ConeGeometry(1,1,18),'c_bois');
  I.type('#cyl_pierre',new T.CylinderGeometry(1,1,1,48),'c_pierre');I.type('#cyl_metal',new T.CylinderGeometry(1,1,1,12),'c_metal');I.type('#c_vert_pelouse',cube,'c_pelouse');
  var lots=[];[W.hub].concat(W.iles).forEach(function(il){il.urb.lots.forEach(function(L){lots.push(L)})});
  mdvAtlas(S);
  var F=new MdFacades(S.scene,lots.length+W.iles.length+16,S.env);S.fac=F;
  S.batis=[];S.squares=[];
  var m4=new T.Matrix4();
  lots.forEach(function(L){
    var c=L.compte, e=c?(mapxEtat(c,S.D.fin,true)||{k:'c-actif',nbP:0}):null;
    var sp=c?mdSpecCompte(c,e,L):mdSpecVille(L);
    if(!sp){S.squares.push(L);L.square=true;return}
    var b=mdvPoserBatiment(S,I,F,L,sp,m4);
    if(c)S.batis.push({c:c,k:e.k,e:e,x:L.x,z:L.z,y:L.h+b.H+3,ile:L.ile,lot:L,H:b.H});
  });
  // La tour de chaque firme, au centre de la place de son île.
  W.iles.forEach(function(il){mdvTourFirme(S,I,F,il)});
  mdvTresor(S,I);
  return I;
}
/* Un immeuble sur sa parcelle : ses pièces (détaillées de près), sa façade lointaine, son ombre, son obstacle. */
function mdvPoserBatiment(S,I,F,L,sp,m4){
  var T=THREE, rnd=mdAlea(sp.seed*7919+13);
  if(sp.tour)return mdvTour(S,I,F,L,sp,m4,rnd);
  var b=mdImmeuble(sp,rnd);
  var tl=MDV_TEINTES[sp.style]||MDV_TEINTES.brique, teinte=new T.Color(tl[Math.floor(rnd()*tl.length)]);
  if(sp.ruine)teinte.multiplyScalar(.32);
  var g=I.groupe(L.x,L.z,Math.hypot(b.W,b.D)/2,MDV_PRES);
  var varInt=Math.floor(rnd()*2);
  b.p.forEach(function(q,i){
    var nom=q[0], lum=null;
    if(sp.ruine)lum=[2,-1];else lum=[(i*7+varInt)%5===0?2:(i+varInt)%2,mdHash2(i*.37+sp.seed,sp.seed*.11)];
    var col=teinte;
    if(nom==='#c_toile'&&!sp.ruine)col=mdvAuvents()[Math.floor(rnd()*6)];
    I.poser(g,nom,mdvMat(L,q[1],q[2],q[3],q[4],q[5],q[6],q[7],m4),col,lum);
  });
  // Les auvents des boutiques, au-dessus d'une vitrine sur deux (de toile, aux couleurs des commerces).
  if(!sp.ruine&&!sp.rdcFen&&sp.style!=='metal'){
    var aw=mdvAuvents()[Math.floor(rnd()*6)], kp=Math.floor(sp.nx/2), cc=sp.style==='brique'?1:0;
    for(var k=0;k<sp.nx;k++){if(k===kp||rnd()<.45)continue;var u=-b.W/2+cc+1+2*k;
      I.poser(g,'#c_toile',mdvMat(L,u,2.82,b.D/2+.62,0,1,1,1,m4).multiply(mdvRotX(.42)).multiply(mdvEch(1.8,.05,1.3)),aw)}
  }
  // Le drapeau d'un challenge validé (vert), d'un financé payé (or), et le jardin sur le toit d'un validé.
  if(sp.valide||sp.paye){
    var hx=b.W/2-.8, hz=b.D/2-.8, h0=b.H;
    I.poser(g,'#c_metal',mdvMat(L,hx,h0+2.6,hz,0,.07,5.2,.07,m4));
    I.poser(g,sp.paye?'#c_or':'#c_vert',mdvMat(L,hx-.85,h0+4.6,hz,0,1.6,1,.03,m4));
    if(sp.paye)I.poser(g,'#c_or',mdvMat(L,1.3,1.6,b.D/2+.06,0,.9,.6,.04,m4));
    if(sp.valide){[[-1,-1],[1,-1],[-1,1]].forEach(function(s){var x=s[0]*(b.W/2-2.2), z=s[1]*(b.D/2-2.2);I.poser(g,'Prop_Planter_Single',mdvMat(L,x,b.E*3,z,0,1,1,1,m4));I.poser(g,'Bush_Common',mdvMat(L,x,b.E*3+.55,z,rnd()*6,.55,.55,.55,m4))})}
  }
  var fi=mdvFacadeDe(F,L,{W:b.W,D:b.D,H:sp.ruine?b.H*.8:(sp.chantier?sp.chantier*3:b.H),E:sp.chantier?sp.chantier:b.E,mansarde:sp.toit==='mansarde'&&!sp.ruine&&!sp.chantier,rdcFen:sp.rdcFen,fen:b.fen},sp.style,teinte.getHex(),sp.seed);
  g.bascule=function(pr){F.montrer(fi,!pr)};
  S.cols.push(mdvObstacle(L,b.W/2+(sp.style==='brique'?.25:.35),b.D/2+(sp.style==='brique'?.25:.35),b.H));
  return b;
}
var MDV_AUVENTS=null;
function mdvAuvents(){if(!MDV_AUVENTS)MDV_AUVENTS=[0x2E5A3C,0x7A2230,0x22314F,0x1A1A1C,0x6B4A2E,0x3C6E6A].map(function(h){return new THREE.Color(h)});return MDV_AUVENTS}
/* Un obstacle rectangulaire orienté (pour la marche, la caméra et les étiquettes). */
function mdvObstacle(L,hx,hz,h,dx,dz){
  var c=Math.cos(L.ry), s=Math.sin(L.ry), x=L.x+(dx||0)*c+(dz||0)*s, z=L.z-(dx||0)*s+(dz||0)*c;
  return {x:x,z:z,r:Math.hypot(hx,hz),bx:true,hx:hx,hz:hz,c:c,s:s,h:h||10,y0:L.h};
}
/* Une tour de verre : un socle de boutiques (pièces du kit), le mur-rideau dessiné, son couronnement. */
function mdvTour(S,I,F,L,sp,m4,rnd){
  var T=THREE, nx=sp.nx, nz=sp.nz, W=nx*2, D=nz*2, hp=3, E=sp.etages, H=hp+E*3.5+2.2;
  var g=I.groupe(L.x,L.z,Math.hypot(W,D)/2,95);
  var socle=mdImmeuble({style:'metal',nx:nx,nz:nz,etages:1,quatre:true,cote:sp.cote},rnd);
  socle.p.forEach(function(q){if(/^Cornice|^Roof|^Prop_AC|^#/.test(q[0]))return;I.poser(g,q[0],mdvMat(L,q[1],q[2],q[3],q[4],q[5],q[6],q[7],m4),null,[1,mdHash2(q[1],q[3])])});
  I.poser(g,'#c_metal',mdvMat(L,0,hp-.15,0,0,W+.7,.3,D+.7,m4));
  var verre=MDV_VERRES[(sp.verre!=null?sp.verre:Math.floor(rnd()*MDV_VERRES.length))%MDV_VERRES.length];
  var c=new T.Color(verre[0],verre[1],verre[2]);
  F.ajouter(L.x,L.h+hp,L.z,L.ry,W,H-hp,D,'verre',sp.seed||Math.floor(rnd()*999),E,c,{verre:true});
  // Le couronnement : un bandeau de lumière (violet pour un live), une antenne, le feu d'obstacle rouge.
  var ht=H;
  if(sp.live){I.poser(g,'#c_violet',mdvMat(L,0,ht-1.1,0,0,W+.08,.35,D+.08,m4));I.poser(g,'#c_violet',mdvMat(L,0,ht+4,0,0,.5,.5,.5,m4))}
  I.poser(g,'#c_metal',mdvMat(L,0,ht+1.2,0,0,.18,2.4,.18,m4));
  g.d=180;
  S.cols.push(mdvObstacle(L,W/2+.4,D/2+.4,H));
  return {W:W,D:D,H:H,E:E};
}
/* La tour de la firme : sur la place de son île, 100 m de verre, son logo sur les quatre faces. */
function mdvTourFirme(S,I,F,il){
  var T=THREE, U=il.urb, rnd=mdAlea(il.seed+5), W=16, D=16, hp=6, E=26+Math.floor(rnd()*8), H=hp+E*3.5+2.2;
  var ry=Math.atan2(U.ux,U.uz);
  var L={x:U.ox,z:U.oz,h:U.placeH+MD_TROT_H,ry:ry,w:W,d:D};
  var g=I.groupe(L.x,L.z,13,140), m4=new T.Matrix4();
  [0,3].forEach(function(y0,et){
    var socle=mdImmeuble({style:'metal',nx:8,nz:8,etages:1,quatre:true,fenetres:['Metal_FullWindow']},rnd);
    socle.p.forEach(function(q){if(/^Cornice|^Roof|^Prop_AC|^#/.test(q[0]))return;if(et===1&&/Door/.test(q[0]))return;
      var nom=et===1&&/FirstFloor|DoorFrame/.test(q[0])?'Metal_FullWindow':q[0];I.poser(g,nom,mdvMat(L,q[1],q[2]+y0,q[3],q[4],1,1,1,m4),null,[1,mdHash2(q[1]+y0,q[3])])});
  });
  I.poser(g,'#c_metal',mdvMat(L,0,hp-.2,0,0,W+1,.4,D+1,m4));
  var v=MDV_VERRES[il.seed%MDV_VERRES.length];
  F.ajouter(L.x,L.h+hp,L.z,ry,W,H-hp,D,'verre',il.seed%997,E,new T.Color(v[0],v[1],v[2]),{verre:true});
  I.poser(g,'#c_metal',mdvMat(L,0,H+3,0,0,.3,6,.3,m4));I.poser(g,'#c_rouge',mdvMat(L,0,H+6.1,0,0,.35,.35,.35,m4));
  S.cols.push(mdvObstacle(L,W/2+.5,D/2+.5,H));
  il.tour={x:L.x,z:L.z,H:H,ry:ry};
  // Le logo, en enseigne lumineuse sur les quatre faces, sous le couronnement.
  mdvLogoTour(S,il,L,W,H);
}
function mdvLogoTour(S,il,L,W,H){
  var T=THREE, mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0,transparent:true,emissive:0xffffff,emissiveIntensity:0});
  if(il.logo){var tl=new T.TextureLoader();tl.setCrossOrigin('anonymous');tl.load(il.logo,function(t){t.encoding=T.sRGBEncoding;mat.map=t;mat.emissiveMap=t;mat.needsUpdate=true},undefined,function(){})}
  else mat.color.set(0x2B2E36);
  mat.onBeforeCompile=function(sh){sh.uniforms.uNuit=MDV_U.uNuit;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNuit;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=uNuit*1.6;')};
  var grp=new T.Group(), s=W*.62;
  for(var k=0;k<4;k++){var p=new T.Mesh(new T.PlaneGeometry(s,s),mat), a=k*Math.PI/2;
    p.position.set(Math.sin(a)*(W/2+.06),H-s/2-3.2,Math.cos(a)*(W/2+.06));p.rotation.y=a;grp.add(p)}
  grp.position.set(L.x,L.h,L.z);grp.rotation.y=L.ry;S.scene.add(grp);
}
/* Le Trésor : au centre de la place de la Cité, une rotonde de pierre à fenêtres hautes (les pièces du kit, posées
   sur un polygone de 40 côtés), une colonnade de 20 colonnes, un dôme d'or et sa lanterne. */
function mdvTresor(S,I){
  var T=THREE, U=S.W.hub.urb, y0=U.placeH+MD_TROT_H, g=I.groupe(0,0,26,260), m4=new T.Matrix4(), L={x:0,z:0,h:y0,ry:0};
  // L'emmarchement.
  [[24,.4],[22.6,.8],[21.2,1.2]].forEach(function(e){I.poser(g,'#cyl_pierre',mdvMat(L,0,e[1]/2,0,0,e[0],e[1],e[0],m4))});
  var b0=1.2;
  // La colonnade.
  for(var i=0;i<20;i++){var a=i/20*Math.PI*2, x=Math.cos(a)*18.4, z=Math.sin(a)*18.4;
    ['Trim_Column_Bottom','Trim_Column_Center','Trim_Column_Top'].forEach(function(n,f){I.poser(g,n,mdvMat(L,x,b0+f*3,z,-a,1.25,1,1.25,m4))})}
  I.poser(g,'#cyl_pierre',mdvMat(L,0,b0+9.6,0,0,19.4,1.2,19.4,m4));I.poser(g,'#cyl_pierre',mdvMat(L,0,b0+10.45,0,0,18.6,.5,18.6,m4));
  // La rotonde : 40 panneaux de 2 m sur trois niveaux, autour d'un tambour.
  var n=40, ap=1/Math.tan(Math.PI/n);
  for(var k=0;k<n;k++){var a2=(k+.5)/n*Math.PI*2, cx=Math.cos(a2)*ap, cz=Math.sin(a2)*ap, ry=Math.atan2(cx,cz);
    for(var f=0;f<4;f++){var nom=f===0?(k%10===0?'DoorFrame_Trim':'Trim_FirstFloor_Wall'):(f===3?'Trim_Plain_3':'Trim_Window');
      I.poser(g,nom,mdvMat(L,cx,b0+f*3,cz,ry,1,1,1,m4),null,[0,mdHash2(k,f)])}
    if(k%10===0)I.poser(g,'Door_2',mdvMat(L,cx+Math.cos(ry)*.5,b0,cz-Math.sin(ry)*.5,ry,1,1,1,m4));
    I.poser(g,'Cornice_Trim_Center',mdvMat(L,cx,b0+12,cz,ry,1,1,1,m4))}
  I.poser(g,'#cyl_pierre',mdvMat(L,0,b0+12.5,0,0,ap-.1,1,ap-.1,m4));
  g.d=400;
  // Le dôme d'or et sa lanterne (des maillages à part : ils sont vus de toute la ville).
  var or=mdVilleMats(S.env).c_or;
  var dome=new T.Mesh(new T.SphereGeometry(ap+.4,48,20,0,Math.PI*2,0,Math.PI/2),or);dome.position.set(0,y0+b0+13,0);dome.castShadow=true;S.scene.add(dome);
  var lant=new T.Mesh(new T.CylinderGeometry(1.4,1.6,3.2,16),or);lant.position.set(0,y0+b0+13+ap+.4+1.4,0);lant.castShadow=true;S.scene.add(lant);
  var fl=new T.Mesh(new T.ConeGeometry(1.6,4.2,16),or);fl.position.set(0,y0+b0+13+ap+.4+5,0);S.scene.add(fl);
  S.cols.push({x:0,z:0,r:24.5,h:40});
  S.tresorH=y0+b0+13+ap+7;
}
