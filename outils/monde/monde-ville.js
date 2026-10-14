/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la cité antique (outils/monde/). Choix de l'utilisateur : le monde de l'Empire passe en Grèce
   antique, dans l'univers de la marque (le Minotaure). Tout est modélisé en code (aucun kit de temples n'est libre) :
   - les maisons des îles : enduit blanc, ocre ou rosé, socle de pierre, toit de tuiles à quatre pans, fenêtres à volets
     peints, portes de bois sous leur linteau, parfois un portique, un balcon, une échoppe (taberna) et son auvent ;
   - à Cnossos (la cité du centre), les palais minoens : murs ocre, poutres rouges, colonnes rouges qui s'évasent vers le
     haut et leurs chapiteaux noirs, toits plats, cornes de consécration ;
   - un compte = un ÉDIFICE, un trésor comme ceux de Delphes (soubassement à trois degrés, colonnes doriques cannelées,
     architrave, frise à triglyphes, fronton, toit de tuiles) : challenge en cours = chantier (les colonnes montent tambour
     par tambour avec ta progression, échafaudage, grue de bois, blocs à terre), validé = achevé (oriflamme verte), financé
     = tétrastyle peint, payé = doré, live = tholos de porphyre, cramé = colonnes tombées ;
   - sur la place de chaque île, LE TEMPLE DE LA FIRME (périptère dorique, 6 × 9 colonnes, son logo au fronton) ;
   - au centre de Cnossos, LE LABYRINTHE (sept couloirs, un seul chemin) et, en son cœur, le Minotaure de bronze qui garde
     le trésor des payouts ; autour, la colonnade circulaire de l'agora.
   Tout est en instances (MdInst) : chaque pièce (un bloc, une colonne, un pan de toit…) est une instance d'une forme et
   d'une matière partagées ; de près les détails (volets, triglyphes, chapiteaux…), au loin seulement les volumes.
   Les matières lisent leurs textures dans le repère de la pièce (les joints suivent les murs, les rangs de tuiles
   suivent l'égout du toit) : peu de programmes de shader pour toute la cité.
   ══════════════════════════════════════════════════════════════════════ */
var MDV=null, MDV_URL='3d/ville/', MDV_MATS=null;
// La distance jusqu'à laquelle un édifice a tous ses détails.
var MDV_PRES=52;
// Les uniformes partagés par toutes les matières : la nuit (0 → 1), la part des fenêtres allumées, le temps, la pluie.
var MDV_U={uNuit:{value:0},uLumP:{value:.5},uTemps:{value:0},uPluie:{value:0}};
function mdvU(){return MDV_U}

/* ── Charger la nature (arbres, buissons, rochers : 3d/ville/nature.glb) ── */
function mdVilleCharger(){
  if(mdVilleCharger.p)return mdVilleCharger.p;
  var T=THREE;
  mdVilleCharger.p=mdPersosScripts().then(function(){
    var L=new T.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    return new Promise(function(ok,ko){L.load(MDV_URL+'nature.glb',ok,undefined,ko)});
  }).then(function(g){
    var V={pieces:{}};
    g.scene.updateMatrixWorld(true);
    g.scene.children.forEach(function(n){
      var prims=[];
      n.traverse(function(o){if(o.isMesh){
        var geo=o.geometry;if(geo.attributes.uv&&!geo.attributes.uv2)geo.setAttribute('uv2',geo.attributes.uv);
        prims.push({geo:geo,mat:o.material.name,m:o.matrixWorld.clone()});if(o.material.dispose)o.material.dispose()}});
      var box=new T.Box3();prims.forEach(function(p){p.geo.computeBoundingBox();box.union(p.geo.boundingBox.clone().applyMatrix4(p.m))});
      V.pieces[n.name]={nom:n.name,prims:prims,box:box};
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
var MDV_TOUTES=['enduit','tuiles','pierre_taille','pierre_blanche','maconnerie','bois','voie'].reduce(function(a,b){return a.concat([b+'.jpg',b+'_n.jpg',b+'_orm.jpg'])},[])
  .concat(['ecorce.jpg','ecorce_morte.jpg','rochers.jpg','feuilles.webp','aiguilles.webp','feuilles_buisson.webp','feuillage.webp','fleurs.webp','herbe.webp',
    'sol_herbe.jpg','sol_herbe_n.jpg','sol_colline.jpg','sol_sable.jpg','sol_sable_n.jpg','sol_roche.jpg','sol_roche_n.jpg','sol_dalle.jpg','sol_dalle_n.jpg','sol_place.jpg','sol_place_n.jpg']);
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
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMdPos;\nuniform float uNuit;uniform float uLumP;uniform float uTemps;uniform float uPluie;\nfloat mdH1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\nfloat mdN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mdH1(i),mdH1(i+vec3(1,0,0)),f.x),mix(mdH1(i+vec3(0,1,0)),mdH1(i+vec3(1,1,0)),f.x),f.y),mix(mix(mdH1(i+vec3(0,0,1)),mdH1(i+vec3(1,0,1)),f.x),mix(mdH1(i+vec3(0,1,1)),mdH1(i+vec3(1,1,1)),f.x),f.y),f.z);}');
    f(sh);
  };
  m.customProgramCacheKey=function(){return 'mdv-'+cle};
  return m;
}
/* La pluie mouille ce qui est dehors : plus sombre, plus brillant (les dessus surtout). */
var MDV_MOUILLE='\n{float mdUp=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));float mdMo=uPluie*(.35+.65*clamp(mdUp,0.,1.));diffuseColor.rgb*=1.-.35*mdMo;roughnessFactor=mix(roughnessFactor,.16,mdMo);}\n';
function mdvMouille(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+MDV_MOUILLE)}
/* Le repère de la pièce : sa position (à l'échelle, en mètres) et sa normale dans le repère de l'instance, son décalage
   (pour que deux murs voisins n'aient pas les mêmes pierres), sa hauteur depuis son pied. */
var MDV_LOC_V='{vec3 mdS=vec3(1.);vec2 mdO=vec2(0.);\n#ifdef USE_INSTANCING\nmdS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));mdO=instanceMatrix[3].xz;\n#else\nmdS=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));mdO=modelMatrix[3].xz;\n#endif\nvLp=position*mdS;vLn=normalize(objectNormal/mdS);vLo=mdO;vLb=(position.y+.5)*mdS.y;}';
function mdvLocV(sh){
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;varying vec3 vLn;varying vec2 vLo;varying float vLb;')
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+MDV_LOC_V);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;varying vec3 vLn;varying vec2 vLo;varying float vLb;');
}
/* Les matières à texture (enduit, pierre, tuiles, bois…) : texture, normales et rugosité lues dans le repère de la
   pièce, sur la face dominante (les pièces sont des blocs : chaque face a sa projection exacte). toit : les rangs suivent
   l'égout du pan, quel qu'il soit. sale : le pied des murs se salit. */
function mdvTexMat(env,base,ech,o,mode){
  var T=THREE, u={uE:{value:ech}}, opt=Object.assign({map:mdvTx(base+'.jpg',true),normalMap:mdvTx(base+'_n.jpg'),roughnessMap:mdvTx(base+'_orm.jpg'),roughness:1,metalness:0,envMap:env,envMapIntensity:1},o||{});
  var m=new T.MeshStandardMaterial(opt);
  return mdvPatch(m,'tex-'+(mode||'b'),function(sh){
    sh.uniforms.uE=u.uE;mdvLocV(sh);
    var uv=mode==='toit'
      ?'vec2 mdUv;{vec3 an=abs(vLn);if(an.y>.985)mdUv=vLp.xz;else{vec2 h=normalize(vLn.xz);mdUv=vec2(dot(vLp.xz,vec2(-h.y,h.x)),-vLp.y/max(length(vLn.xz),.25));}}'
      :'vec2 mdUv;{vec3 an=abs(vLn);if(an.y>an.x&&an.y>an.z)mdUv=vLp.xz;else if(an.x>an.z)mdUv=vec2(vLp.z*sign(vLn.x),vLp.y);else mdUv=vec2(-vLp.x*sign(vLn.z),vLp.y);}';
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uE;\n'+MDV_PERTURBE)
      .replace('#include <map_fragment>',uv+'\nmdUv=mdUv*uE+fract(vLo*vec2(.1371,.0913))*vec2(5.,3.);\nvec4 mdTc=mapTexelToLinear(texture2D(map,mdUv));vec3 mdOrm=texture2D(roughnessMap,mdUv).rgb;\n'
        +'diffuseColor.rgb*=mdTc.rgb*mix(1.,mdOrm.r,.6);\n'
        // De grandes nuances (un mur n'est jamais d'un seul ton), le pied des murs plus sombre (la poussière, l'eau).
        +'diffuseColor.rgb*=.9+.2*mdN3(vMdPos*.23);\n'
        +(mode==='sale'?'diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,1.1,vLb))*(1.-.12*smoothstep(.6,.9,mdN3(vMdPos*vec3(1.4,.25,1.4))));\n':''))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*mdOrm.g;')
      .replace('#include <normal_fragment_maps>','{vec3 mapN=texture2D(normalMap,mdUv).xyz*2.-1.;mapN.xy*=normalScale;normal=mdPerturbe(-vViewPosition,normal,mapN,faceDirection,mdUv);}'+MDV_MOUILLE);
  });
}
/* Le marbre (sans texture : un blanc chaud aux veines discrètes), et le fût des colonnes doriques : vingt cannelures,
   dessinées par la lumière (un relief calculé), qui s'effacent au loin. */
var MDV_PERTURBE='vec3 mdPerturbe(vec3 ep,vec3 sn,vec3 mapN,float fd,vec2 uv){vec3 q0=dFdx(ep),q1=dFdy(ep);vec2 st0=dFdx(uv),st1=dFdy(uv);vec3 N=sn;vec3 q1p=cross(q1,N),q0p=cross(N,q0);vec3 T=q1p*st0.x+q0p*st1.x;vec3 B=q1p*st0.y+q0p*st1.y;float det=max(dot(T,T),dot(B,B));float sc=(det==0.)?0.:fd*inversesqrt(det);return normalize(T*(mapN.x*sc)+B*(mapN.y*sc)+N*mapN.z);}';
var MDV_BUMP='vec3 mdBump(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;vec3 g=sign(det)*(dH.x*r1+dH.y*r2);return normalize(abs(det)*sn-g);}';
function mdvMarbre(env,cannel,o){
  var T=THREE, m=new T.MeshStandardMaterial(Object.assign({color:0xffffff,roughness:.42,metalness:0,envMap:env,envMapIntensity:1},o||{}));
  return mdvPatch(m,'marbre-'+(cannel?'c':'l'),function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vCu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCu=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vCu;\n'+MDV_BUMP)
      .replace('#include <map_fragment>','#include <map_fragment>\n{float v=mdN3(vMdPos*vec3(.9,2.2,.9))*.6+mdN3(vMdPos*3.1)*.4;float vn=1.-smoothstep(.0,.035,abs(v-.52));diffuseColor.rgb*=(.9+.12*mdN3(vMdPos*.5))*(1.-.065*vn);}')
      .replace('#include <normal_fragment_maps>',cannel
        // (le creux de chaque cannelure : 2,8 cm au plus profond, sa pente calculée — pas lue d'un pixel à l'autre, qui
        // grouillait en tirets ; une cannelure qui ne couvre plus quatre pixels s'efface : sinon les fûts moirent)
        ?'{float dd=length(vMdPos-cameraPosition);float fq=vCu.x*20.;float aa=(1.-smoothstep(.2,.42,fwidth(fq)))*(1.-smoothstep(25.,60.,dd));float t=fract(fq);float dp=sin(3.14159*t);vec2 dH=-cos(3.14159*t)*3.14159*.028*aa*vec2(dFdx(fq),dFdy(fq));normal=mdBump(-vViewPosition,normal,dH,faceDirection);diffuseColor.rgb*=1.-.1*aa*dp;}'+MDV_MOUILLE
        :MDV_MOUILLE);
  });
}
function mdVilleMats(env){
  if(MDV_MATS)return MDV_MATS;
  var T=THREE, M={};
  M.enduit=mdvTexMat(env,'enduit',.33,{},'sale');
  M.pierre=mdvTexMat(env,'pierre_taille',.22,{},'sale');
  M.blanc=mdvTexMat(env,'pierre_blanche',.3,{},'sale');
  M.maconnerie=mdvTexMat(env,'maconnerie',.25,{},'sale');
  M.tuiles=mdvTexMat(env,'tuiles',.27,{},'toit');
  M.bois=mdvTexMat(env,'bois',.45,{},'b');
  M.marbre=mdvMarbre(env,false);
  M.colonne=mdvMarbre(env,true);
  // Le bronze patiné : un brun chaud et sourd (il ne miroite pas comme un chrome), le vert-de-gris par plaques.
  M.bronze=mdvPatch(new T.MeshStandardMaterial({color:0x6E4A2A,roughness:.46,metalness:.82,envMap:env,envMapIntensity:.8}),'bronze',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float p=smoothstep(.5,.78,mdN3(vMdPos*1.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.3,.24),p*.55);}')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-.6*smoothstep(.5,.78,mdN3(vMdPos*1.7));');
  });
  M.or=new T.MeshStandardMaterial({color:0xD9AE45,roughness:.24,metalness:1,envMap:env,envMapIntensity:1.25});
  // Le porphyre du live : il luit doucement la nuit.
  M.pourpre=mdvPatch(new T.MeshStandardMaterial({color:0x6A2E8E,roughness:.3,metalness:.1,envMap:env,envMapIntensity:1}),'pourpre',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vec3(.55,.3,1.)*uNuit*1.6;');
  });
  M.tissu=mdvPatch(new T.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0,side:T.DoubleSide,envMap:env,envMapIntensity:1}),'tissu',mdvMouille);
  M.noir=new T.MeshStandardMaterial({color:0x17181B,roughness:.6,metalness:.2,envMap:env,envMapIntensity:1});
  // Les braises des braseros : un charbon mat le jour, qui rougeoie la nuit par plaques qui palpitent.
  M.braise=mdvPatch(new T.MeshStandardMaterial({color:0x1E1712,roughness:.95,metalness:0,envMap:env,envMapIntensity:.25,emissive:0xFF5A1E,emissiveIntensity:1}),'braise',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float b=mdN3(vMdPos*9.+vec3(0.,uTemps*.7,0.));totalEmissiveRadiance*=uNuit*smoothstep(.35,.8,b)*(.75+.25*sin(uTemps*4.+b*9.))*1.5;}');
  });
  M.eau=new T.MeshStandardMaterial({color:0x2B5F6E,roughness:.05,metalness:.2,envMap:env,envMapIntensity:1.2});
  // Les fenêtres : un creux sombre (on devine l'intérieur) ; la nuit, une sur deux ou trois luit d'une lampe à huile.
  M.fenetre=mdvPatch(new T.MeshStandardMaterial({color:0x14110E,roughness:.9,metalness:0,envMap:env,envMapIntensity:.3}),'fenetre',function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vFen;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 p=vec3(0.);\n#ifdef USE_INSTANCING\np=instanceMatrix[3].xyz;\n#endif\nvFen=fract(sin(dot(floor(p*2.),vec3(12.9898,78.233,37.719)))*43758.5453);}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFen;')
      .replace('#include <emissivemap_fragment>','{float on=step(vFen,uLumP*.85)*uNuit;float fl=.85+.15*sin(uTemps*7.+vFen*40.)*sin(uTemps*3.1+vFen*17.);totalEmissiveRadiance=vec3(1.,.62,.3)*on*fl*2.4;}');
  });
  // Le feu des braseros : des flammes qui dansent, seulement la nuit (le jour, la vasque est éteinte).
  // (en mélange normal : une flamme ajoutée à un mur qu'elle éclaire devenait blanche)
  M.feu=mdvPatch(new T.MeshBasicMaterial({color:0xFFB050,transparent:true,depthWrite:false,toneMapped:false}),'feu',function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 b=vec3(0.);\n#ifdef USE_INSTANCING\nb=instanceMatrix[3].xyz;\n#endif\nfloat ph=b.x*1.7+b.z*.9;float k=smoothstep(.04,.35,uNuit);float h=position.y+.5;\ntransformed.xz*=k*(1.-.25*sin(uTemps*9.+ph+h*6.));transformed.y=(transformed.y+.5)*k*(1.+.22*sin(uTemps*6.3+ph))-.5;transformed.x+=sin(uTemps*5.+ph+h*4.)*.08*h*k;}');
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uNuit;uniform float uTemps;varying float vFh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFh=position.y+.5;');
    // (la flamme : rouge orangé au pied, jaune vers la pointe, qui s'efface en haut ; jamais un cône blanc)
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFh;').replace('vec4 diffuseColor = vec4( diffuse, opacity );',
      'vec4 diffuseColor = vec4( mix(vec3(1.,.36,.05),vec3(1.,.8,.4),smoothstep(.05,.7,vFh)), opacity*smoothstep(.04,.35,uNuit)*(1.-smoothstep(.5,1.,vFh))*.86 );');
  });
  // Le feu sacré (les braseros du Labyrinthe) : il brûle aussi le jour, plus bas et plus pâle.
  M.feuSacre=M.feu.clone();M.feuSacre.onBeforeCompile=function(sh){M.feu.onBeforeCompile(sh);
    sh.vertexShader=sh.vertexShader.replace('float k=smoothstep(.04,.35,uNuit);','float k=mix(.55,1.,smoothstep(.04,.35,uNuit));');
    sh.fragmentShader=sh.fragmentShader.replace('opacity*smoothstep(.04,.35,uNuit)','opacity*mix(.62,1.,smoothstep(.04,.35,uNuit))')};
  M.feuSacre.customProgramCacheKey=function(){return 'feu-sacre'};
  M.pelouse=mdvPatch(new T.MeshStandardMaterial({map:mdvTx('sol_colline.jpg',true),roughness:.95,metalness:0,envMap:env,envMapIntensity:1}),'pelouse',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','diffuseColor*=mapTexelToLinear(texture2D(map,vMdPos.xz*.16));');
  });
  // La nature (le feuillage en découpe, double face ; il ondule au vent).
  var vent=function(m,amp){var u={value:amp};return mdvPatch(m,'vent',function(sh){
    sh.uniforms.uVentA=u;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTemps;uniform float uVentA;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 mdB=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;\n#ifdef USE_INSTANCING\nmdB+=instanceMatrix[3].xyz;\n#endif\nfloat mdS=sin(uTemps*1.7+mdB.x*.37+mdB.z*.23+position.y*.6)*uVentA*max(position.y,0.);transformed.x+=mdS;transformed.z+=mdS*.6;}');
  })};
  var feuille=function(t,amp){return vent(new T.MeshStandardMaterial({map:mdvTx(t,true),alphaTest:.45,side:T.DoubleSide,roughness:.82,metalness:0}),amp||.04)};
  M.feuilles=feuille('feuilles.webp');M.aiguilles=feuille('aiguilles.webp',.02);M.feuilles_buisson=feuille('feuilles_buisson.webp');
  M.feuillage=feuille('feuillage.webp',.05);M.fleurs=feuille('fleurs.webp',.06);M.herbe=feuille('herbe.webp',.08);
  M.ecorce=new T.MeshStandardMaterial({map:mdvTx('ecorce.jpg',true),roughness:.95,metalness:0});
  // Le cyprès : ses couleurs sont dans ses sommets (les creux plus sombres) ; de près, des touffes en relief calculé.
  M.cypres=mdvPatch(new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.93,metalness:0,envMap:env,envMapIntensity:.55}),'cypres',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+MDV_BUMP)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float dd=length(vMdPos-cameraPosition);float k=1.-smoothstep(25.,60.,dd);float hb=mdN3(vMdPos*vec3(9.,5.,9.))*.55+mdN3(vMdPos*vec3(19.,13.,19.))*.45;vec2 dH=vec2(dFdx(hb),dFdy(hb))*.9*k;normal=mdBump(-vViewPosition,normal,dH,faceDirection);diffuseColor.rgb*=mix(1.,.8+.34*hb,k);}');
  });
  M.ecorce_morte=new T.MeshStandardMaterial({map:mdvTx('ecorce_morte.jpg',true),roughness:.95,metalness:0});
  M.rochers=new T.MeshStandardMaterial({map:mdvTx('rochers.jpg',true),roughness:.9,metalness:0});
  // Le reflet du ciel est la lumière d'ambiance de toute la ville : chaque matière le reçoit (sinon l'ombre serait noire).
  Object.keys(M).forEach(function(k){var m=M[k];if(m&&m.isMeshStandardMaterial&&!m.envMap){m.envMap=env;m.envMapIntensity=1}});
  MDV_MATS=M;return M;
}

/* ── Les formes : un bloc, des cylindres (la colonne dorique a son galbe), le chapiteau, le fronton, le toit à quatre pans
   (un par rapport largeur / profondeur), le cône, la sphère. Toutes centrées, de taille 1 (posées à l'échelle). ── */
var MDV_GEOS={};
function mdvGeo(n){
  if(MDV_GEOS[n])return MDV_GEOS[n];
  var T=THREE, g=null;
  if(n==='boite')g=new T.BoxGeometry(1,1,1);
  else if(n==='cyl')g=new T.CylinderGeometry(.5,.5,1,20);
  else if(n==='cyl8')g=new T.CylinderGeometry(.5,.5,1,8);
  else if(n==='disque')g=new T.CylinderGeometry(.5,.5,1,28);
  else if(n==='col'||n==='colmin'){
    // Le fût : la dorique s'amincit vers le haut avec un léger galbe (l'entasis : quatre rangées de facettes suffisent) ;
    // la minoenne s'évase vers le haut, en ligne droite (une seule rangée).
    g=new T.CylinderGeometry(.5,.5,1,24,n==='col'?4:1);var p=g.attributes.position;
    for(var i=0;i<p.count;i++){var y=p.getY(i), t=y+.5, x=p.getX(i), z=p.getZ(i), r=Math.hypot(x,z);if(r<1e-6)continue;
      var R=n==='col'?(.5-.09*t+.018*Math.sin(Math.PI*t)):(.38+.12*t);p.setX(i,x/r*R);p.setZ(i,z/r*R)}
    g.computeVertexNormals();
  }
  else if(n==='echine')g=new T.CylinderGeometry(.5,.36,1,24);
  else if(n==='vasque'){
    // La vasque d'un brasero (tournée : le dehors, la lèvre, le creux), de y = -0,5 à 0,5, 1 de large.
    var pr=[[0,-.5],[.16,-.5],[.2,-.42],[.3,-.3],[.42,-.06],[.5,.36],[.5,.5],[.45,.5],[.41,.18],[.3,-.12],[.14,-.24],[0,-.26]].map(function(q){return new T.Vector2(q[0],q[1])});
    g=new T.LatheGeometry(pr,14);
  }
  else if(n==='vasque6'){
    // La même, vue de loin : six pans, le profil réduit à l'essentiel.
    g=new T.LatheGeometry([[0,-.5],[.2,-.42],[.42,-.06],[.5,.5],[.41,.18],[0,-.26]].map(function(q){return new T.Vector2(q[0],q[1])}),6);
  }
  else if(n==='anneau')g=new T.TorusGeometry(.5,.07,6,28);
  else if(n==='tas'){
    // Un tas de pièces d'or : un dôme bas et bosselé (des pièces qui ont glissé), la base à y = 0.
    g=new T.SphereGeometry(.5,18,8,0,Math.PI*2,0,Math.PI/2);var pt=g.attributes.position;
    for(var i2=0;i2<pt.count;i2++){var x2=pt.getX(i2), y2=pt.getY(i2), z2=pt.getZ(i2), a2=Math.atan2(z2,x2), b2=1+.08*Math.sin(a2*5)+.05*Math.sin(a2*9+1.3);pt.setXYZ(i2,x2*b2,y2*(.9+.1*Math.cos(a2*3)),z2*b2)}
    g.translate(0,0,0);g.computeVertexNormals();
  }
  else if(/^cavea|^analemme/.test(n))g=mdvThGeo(n);
  else if(n==='cone')g=new T.ConeGeometry(.5,1,20);
  else if(n==='cone6')g=new T.ConeGeometry(.5,1,6);
  else if(n==='sph')g=new T.SphereGeometry(.5,16,12);
  else if(n==='sph10')g=new T.SphereGeometry(.5,10,7);
  else if(n==='pignon'){
    // Le fronton (ou un pignon) : un prisme triangulaire, la base en bas, la pointe en haut, l'épaisseur le long de z.
    var P=[-.5,-.5,.5, .5,-.5,.5, 0,.5,.5,  .5,-.5,-.5, -.5,-.5,-.5, 0,.5,-.5,
      -.5,-.5,-.5, -.5,-.5,.5, 0,.5,.5, -.5,-.5,-.5, 0,.5,.5, 0,.5,-.5,
      .5,-.5,.5, .5,-.5,-.5, 0,.5,-.5, .5,-.5,.5, 0,.5,-.5, 0,.5,.5];
    g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(P.length/3*2).fill(0),2));g.computeVertexNormals();
  }
  else if(/^toit4/.test(n)){
    // Le toit à quatre pans : un faîtage le long du plus grand côté (q = largeur ÷ profondeur), de y = 0 à 1, et la sous-face.
    var q=parseFloat(n.slice(5))||1, A=[-.5,0,-.5], B=[.5,0,-.5], C=[.5,0,.5], D=[-.5,0,.5], R1, R2, tri=[];
    if(q<=1){var rz=.5*(1-q);R1=[0,1,-rz];R2=[0,1,rz];tri.push(D,C,R2, B,A,R1, C,B,R1, C,R1,R2, A,D,R2, A,R2,R1)}
    else{var rx=.5*(1-1/q);R1=[-rx,1,0];R2=[rx,1,0];tri.push(A,D,R1, C,B,R2, D,C,R2, D,R2,R1, B,A,R1, B,R1,R2)}
    tri.push(A,B,C, A,C,D);
    var f=[];tri.forEach(function(v){f.push(v[0],v[1],v[2])});
    g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(f.length/3*2).fill(0),2));g.computeVertexNormals();
  }
  MDV_GEOS[n]=g;return g;
}
// Les matières qui prennent une teinte par exemplaire (l'enduit ocre ou blanc, les volets peints, le porphyre…).
var MDV_TEINTE={enduit:1,pierre:1,blanc:1,maconnerie:1,tuiles:1,bois:1,marbre:1,colonne:1,tissu:1,bronze:1};
// Les formes et matières d'autrefois (embellissements, enseignes, mobilier) : un nom, une forme, une matière.
var MDV_ANCIENS={'#c_pierre':['boite','pierre'],'#c_noir':['boite','noir'],'#c_metal':['boite','bronze'],'#c_bois':['boite','bois'],'#c_or':['boite','or'],
  '#c_eau':['boite','eau'],'#c_vert_pelouse':['boite','pelouse'],'#c_violet':['boite','pourpre'],'#cyl_pierre':['cyl','marbre'],'#cyl_bois':['cyl','bois'],'#cone_toit':['cone','tuiles'],'#cyl_metal':['cyl8','bronze']};
/* Le type d'instances d'une forme et d'une matière (créé à la demande). */
function mdvT(I,geo,mat){
  var nom='#'+geo+'.'+mat, ty=I.types[nom];if(ty)return nom;
  ty=I.type(nom,mdvGeo(geo),mat);ty.ombre=mat!=='fenetre'&&!/^feu/.test(mat)&&mat!=='eau';return nom;
}
/* La même chose pour une pièce vue de loin seulement : sans ombre (la carte des ombres ne couvre que les abords du joueur,
   mais une instance qui porte ombre y est dessinée une seconde fois, où qu'elle soit). */
function mdvTLoin(I,geo,mat){var nom=mdvT(I,geo,mat);I.types[nom].ombre=false;return nom}

/* ── Les instances : chaque type de pièce = un InstancedMesh (une forme, une matière) ; on range les pièces par « groupes »
   (un édifice, un tronçon de rue). Un groupe proche est dans les instances ; un groupe « loin » (le volume d'un édifice
   vu de loin) n'y est que lorsqu'il ne l'est pas ; la liste n'est refaite que pour les types dont un groupe a changé. ── */
var MDV_BLANC=null, MDV_M4=null;
function MdInst(scene){if(!MDV_M4){MDV_M4=new THREE.Matrix4();MDV_BLANC=new THREE.Color(1,1,1)}this.sc=scene;this.types={};this.groupes=[];this.cx=1e9;this.cz=1e9;this.tMaj=0;this.racine=new THREE.Group();this.racine.name='mdv-instances';scene.add(this.racine)}
MdInst.prototype.type=function(nom,geo,mat){
  var ty=this.types[nom];if(ty)return ty;
  var prims;
  if(!geo&&MDV_ANCIENS[nom]){var a=MDV_ANCIENS[nom];geo=mdvGeo(a[0]);mat=a[1]}
  if(geo){prims=[{geo:geo,mat:mat,m:new THREE.Matrix4()}]}
  else{var P=MDV&&MDV.pieces[nom];if(!P)return null;prims=P.prims}
  ty={nom:nom,prims:prims,pm:prims[0].m,membres:[],total:0,sale:true,meshes:null,col:false,ombre:!!geo&&mat!=='fenetre'&&!/^feu/.test(mat)};
  this.types[nom]=ty;return ty;
};
/* Un groupe : un centre, un rayon, la distance à laquelle il devient détaillé (o.loin : le volume vu de loin). */
MdInst.prototype.groupe=function(x,z,r,dProche,o){
  var g=Object.assign({x:x,z:z,r:r||1,d:dProche||90,parts:{},proche:false,inst:this},o||{});
  this.groupes.push(g);return g;
};
/* Poser une pièce dans un groupe : m = Matrix4 dans le monde ; teinte (Color). */
MdInst.prototype.poser=function(g,nom,m,teinte){
  var ty=this.type(nom);if(!ty)return;
  var p=g.parts[nom];
  if(!p){p=g.parts[nom]={ty:ty,g:g,m:[],c:[]};ty.membres.push(p)}
  MDV_M4.multiplyMatrices(m,ty.pm);
  p.m.push.apply(p.m,MDV_M4.elements);
  var c=teinte||MDV_BLANC;p.c.push(c.r,c.g,c.b);
  ty.total++;
};
/* Créer les InstancedMesh d'un type (à la capacité totale : toute la ville pourrait être proche). */
MdInst.prototype.creer=function(ty){
  var T=THREE, M=MDV_MATS, self=this, cap=Math.max(1,ty.total);
  ty.arr=new Float32Array(cap*16);ty.attr=new T.InstancedBufferAttribute(ty.arr,16);ty.attr.setUsage(T.DynamicDrawUsage);
  ty.carr=new Float32Array(cap*3);ty.cattr=new T.InstancedBufferAttribute(ty.carr,3);ty.cattr.setUsage(T.DynamicDrawUsage);
  ty.meshes=[];
  ty.prims.forEach(function(pr){
    var mat=M[pr.mat]||M.pierre;
    var mesh=new T.InstancedMesh(pr.geo,mat,cap);
    mesh.instanceMatrix=ty.attr;if(MDV_TEINTE[pr.mat])mesh.instanceColor=ty.cattr;
    mesh.count=0;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
    mesh.castShadow=!!ty.ombre;mesh.receiveShadow=!/^feu/.test(pr.mat);
    if(/^feu/.test(pr.mat))mesh.renderOrder=4;
    if(ty.ombre&&mat.alphaTest){mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest})}
    mesh.name='mdv-'+ty.nom+'-'+pr.mat;
    self.racine.add(mesh);ty.meshes.push({mesh:mesh});
  });
};
/* Refaire la liste d'un type : les groupes proches, et les volumes lointains des groupes qui ne le sont pas. */
MdInst.prototype.refaire=function(ty){
  if(!ty.meshes)this.creer(ty);
  var n=0, a=ty.arr, c=ty.carr;
  for(var i=0;i<ty.membres.length;i++){var p=ty.membres[i];if(p.g.loin?p.g.proche:!p.g.proche)continue;
    a.set(p.m,n*16);c.set(p.c,n*3);n+=p.m.length/16}
  ty.n=n;
  ty.meshes.forEach(function(q){q.mesh.count=n});
  ty.attr.needsUpdate=true;ty.attr.updateRange={offset:0,count:n*16};
  ty.cattr.needsUpdate=true;ty.cattr.updateRange={offset:0,count:n*3};
  ty.sale=false;
};
/* Chaque image : qui est proche ? (refait au plus 4 fois par seconde, ou dès qu'on a bougé de 3 m). */
MdInst.prototype.maj=function(cam,dt,force){
  this.tMaj-=dt;var dx=cam.x-this.cx, dz=cam.z-this.cz;
  if(!force&&this.tMaj>0&&dx*dx+dz*dz<9)return;
  this.tMaj=.25;this.cx=cam.x;this.cz=cam.z;
  var cy=Math.max(0,cam.y-20);
  for(var i=0;i<this.groupes.length;i++){
    var g=this.groupes[i], d=Math.hypot(g.x-cam.x,g.z-cam.z,cy*.5)-g.r, pr=g.proche?d<g.d+8:d<g.d;
    if(pr!==g.proche){g.proche=pr;for(var k in g.parts)g.parts[k].ty.sale=true;if(g.bascule)g.bascule(pr)}
  }
  for(var n in this.types){var ty=this.types[n];if(ty.sale||!ty.meshes)this.refaire(ty)}
};
MdInst.prototype.stats=function(){var n=0,t=0;for(var k in this.types){var ty=this.types[k];n+=ty.n||0;t+=(ty.n||0)*ty.prims.length}return {instances:n,dessins:t}};

/* ── Les matrices : la parcelle (centre au sol, angle), puis la pièce (place, angles Y-X-Z, taille). ── */
var MDV_V3=null, MDV_Q=null, MDV_S=null, MDV_ML=null, MDV_MP=null, MDV_Y=null, MDV_RX=null, MDV_SC=null, MDV_E=null;
function mdvInit(){var T=THREE;if(!MDV_V3){MDV_V3=new T.Vector3();MDV_Q=new T.Quaternion();MDV_S=new T.Vector3();MDV_ML=new T.Matrix4();MDV_MP=new T.Matrix4();MDV_E=new T.Euler(0,0,0,'YXZ')}if(!MDV_Y)MDV_Y=new T.Vector3(0,1,0)}
function mdvMat(L,x,y,z,ry,sx,sy,sz,out){return mdvMatE(L,x,y,z,ry||0,0,0,sx,sy,sz,out)}
function mdvMatE(L,x,y,z,ry,rx,rz,sx,sy,sz,out){
  mdvInit();
  MDV_ML.compose(MDV_V3.set(L.x,L.h,L.z),MDV_Q.setFromAxisAngle(MDV_Y,L.ry),MDV_S.set(1,1,1));
  MDV_E.set(rx||0,ry||0,rz||0,'YXZ');
  MDV_MP.compose(MDV_V3.set(x,y,z),MDV_Q.setFromEuler(MDV_E),MDV_S.set(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz));
  return (out||new THREE.Matrix4()).multiplyMatrices(MDV_ML,MDV_MP);
}
function mdvRotX(a){return (MDV_RX||(MDV_RX=new THREE.Matrix4())).makeRotationX(a)}
function mdvEch(x,y,z){return (MDV_SC||(MDV_SC=new THREE.Matrix4())).makeScale(x,y,z)}
var MDV_COUL={};
function mdvC(h){if(h==null)return null;if(h.isColor)return h;var c=MDV_COUL[h];if(!c)c=MDV_COUL[h]=new THREE.Color(h).convertSRGBToLinear();return c}

/* ── Le plan d'un édifice : des pièces [forme, matière, x, y, z, sx, sy, sz, ry, rx, rz, teinte], dans trois listes :
   « tj » (toujours : le volume), « pr » (les détails, de près), « lo » (ce qui remplace les détails, au loin). ── */
function MdbP(){this.tj=[];this.pr=[];this.lo=[];this.cur=this.tj}
MdbP.prototype.ici=function(l){this.cur=this[l];return this};
MdbP.prototype.a=function(geo,mat,x,y,z,sx,sy,sz,ry,rx,rz,c){this.cur.push([geo,mat,x,y,z,sx,sy,sz,ry||0,rx||0,rz||0,c==null?null:c]);return this};
MdbP.prototype.b=function(mat,x,y,z,sx,sy,sz,ry,c){return this.a('boite',mat,x,y,z,sx,sy,sz,ry,0,0,c)};
/* Poser un plan sur sa parcelle (L : x, z, h, ry) : trois groupes d'instances. */
function mdvPoserPlan(I,L,P,r,dPres){
  var m4=new THREE.Matrix4();
  var poser=function(liste,g){liste.forEach(function(q){I.poser(g,mdvT(I,q[0],q[1]),mdvMatE(L,q[2],q[3],q[4],q[8],q[9],q[10],q[5],q[6],q[7],m4),mdvC(q[11]))})};
  if(P.tj.length)poser(P.tj,I.groupe(L.x,L.z,r,1e9));
  if(P.pr.length)poser(P.pr,I.groupe(L.x,L.z,r,dPres||MDV_PRES));
  if(P.lo.length)poser(P.lo,I.groupe(L.x,L.z,r,dPres||MDV_PRES,{loin:true}));
}

/* ── Les couleurs prises au vrai : les enduits des maisons (chaux blanche, ocre jaune, ocre rouge pâle, sable), les volets
   peints (bleu, vert, ocre, sang de bœuf), les terres cuites. ── */
var MDV_ENDUITS=[0xF4F1EA,0xF2EEE4,0xEFE6D2,0xE9D6A8,0xE6C88E,0xE7C1A0,0xF0E2C8,0xDDB98C];
var MDV_VOLETS=[0x2F5D8A,0x3E6B4A,0xB5833A,0x7A2E26,0x4A6A80,0x5C7A3A];
var MDV_MINOENS=[0xE8C88A,0xEFD9A8,0xE2B07A,0xF0E0C0];
var MDV_TERRE=0xB0603A, MDV_TRIGLYPHE=0x27344C, MDV_TENIA=0x8E3B2A, MDV_ROUGE_MIN=0x9E2A1E;
function mdvPick(L,rnd){return L[Math.floor(rnd()*L.length)]}

/* ── Une maison des îles ──
   Socle de pierre, murs d'enduit, corniche, toit de tuiles à quatre pans (pente de 20°, débord de 45 cm) ; des fenêtres à
   volets peints sur les côtés qui donnent sur la rue (au rez-de-chaussée, haut placées et rares, comme dans une maison
   grecque), la porte au milieu de la façade sous son linteau ; parfois un portique, un balcon à l'étage, une échoppe. */
function mdbMaison(L,rnd,o){
  var P=new MdbP(), E=o.etages||1, W=Math.min(L.w-1.3,10), D=Math.min(L.d-1.3,10);
  var portique=!o.ruine&&E===1&&rnd()<.28, echoppe=!portique&&o.echoppe&&rnd()<.55, balcon=E>=2&&rnd()<.35;
  if(portique)D-=1.3;
  var zc=portique?-.65:0, H=E*3.3+.3, mur=mdvPick(MDV_ENDUITS,rnd), volet=mdvPick(MDV_VOLETS,rnd), hR=(Math.min(W,D)/2+.45)*Math.tan(.35);
  // Le volume : socle, murs, corniche, toit.
  P.b('pierre',0,.28,zc,W+.14,.56,D+.14);
  P.b('enduit',0,H/2,zc,W,H,D,0,mur);
  P.b('pierre',0,H-.1,zc,W+.3,.2,D+.3,0,0xEDE6D8);
  var q=Math.round((W+.9)/(D+.9)*8)/8;q=Math.max(.5,Math.min(2,q));
  P.a('toit4-'+q,'tuiles',0,H,zc,W+.9,hR,D+.9,0,0,0,mdvPick([0xffffff,0xF4E4D8,0xE8D0C0,0xFFEFE0],rnd));
  // Les côtés sur rue : la façade (+z), l'autre rue d'une parcelle d'angle (à droite ou à gauche), les quatre si isolée.
  var cotes=[{ry:0,L:W,d:D/2,nx:0,nz:1}];
  if(L.quatre||L.cote===1)cotes.push({ry:Math.PI/2,L:D,d:W/2,nx:1,nz:0});
  if(L.quatre||L.cote===-1)cotes.push({ry:-Math.PI/2,L:D,d:W/2,nx:-1,nz:0});
  if(L.quatre)cotes.push({ry:Math.PI,L:W,d:D/2,nx:0,nz:-1});
  cotes.forEach(function(s,ci){
    var n=Math.max(1,Math.floor((s.L-1.4)/2.7)), pas=s.L/n;
    for(var k=0;k<n;k++){
      var u=-s.L/2+pas*(k+.5), porte=ci===0&&k===Math.floor(n/2);
      for(var f=0;f<E;f++){
        if(porte&&f===0)continue;
        if(f===0&&!(k%2===0||echoppe&&ci===0))continue;
        var y=f===0?2.15:f*3.3+1.55, hf=f===0?.75:1.1, wf=f===0?.7:.8;
        if(echoppe&&ci===0&&f===0){y=1.35;hf=2.1;wf=Math.min(2.2,pas-.6)}
        mdbFenetre(P,s,u,y,wf,hf,zc,volet,!(echoppe&&ci===0&&f===0));
      }
      if(porte){var pd=mdbLoc(s,u,1.2,.05,zc);P.ici('tj').a('boite','bois',pd.x,pd.y,pd.z,1.25,2.3,.1,s.ry,0,0,0x6A4A32);
        P.ici('pr');var l1=mdbLoc(s,u,2.48,.09,zc);P.b('pierre',l1.x,l1.y,l1.z,1.75,.26,.2,s.ry);
        [-1,1].forEach(function(sg){var j=mdbLoc(s,u+sg*.73,1.18,.08,zc);P.b('pierre',j.x,j.y,j.z,.22,2.36,.18,s.ry)});
        var st=mdbLoc(s,u,.08,.45,zc);P.b('pierre',st.x,st.y,st.z,1.6,.16,.6,s.ry)}
    }
  });
  P.ici('pr');
  // Le portique : deux colonnes, un pan de tuiles en appentis au-dessus de la porte.
  if(portique){var zp=zc+D/2+1.25;[-1,1].forEach(function(sg){P.a('col','colonne',sg*1.55,1.4,zp,.34,2.8,.34);P.b('marbre',sg*1.55,2.86,zp,.46,.12,.46)});
    P.b('bois',0,3.0,zp,3.7,.2,.3,0,0x6A4A32);P.a('boite','tuiles',0,3.24,zc+D/2+.62,3.9,.1,1.5,0,-.3)}
  // L'échoppe : un auvent de toile sur deux perches, des jarres devant.
  if(echoppe){var aw=mdvPick([0xC9B48A,0x8E3B2A,0x3E5A7A,0xD8CDB8,0x5C6E3A],rnd);P.a('boite','tissu',0,2.95,zc+D/2+.78,Math.min(W-.6,4.4),.04,1.5,0,-.26,0,aw);
    [-1,1].forEach(function(sg){P.a('cyl8','bois',sg*Math.min(W-.8,4.2)/2,1.4,zc+D/2+1.45,.07,2.8,.07,0,0,0,0x6A4A32)});
    for(var j=0;j<3;j++)P.a('cyl','enduit',-1.6+j*.55+rnd()*.2,.4,zc+D/2+.4+rnd()*.2,.42,.8,.42,0,0,0,MDV_TERRE)}
  // Le balcon de bois de l'étage.
  if(balcon){var bw=Math.min(W*.5,3.4);P.b('bois',0,3.32,zc+D/2+.5,bw,.12,1,0,0x6A4A32);P.b('bois',0,4.25,zc+D/2+.97,bw,.06,.06,0,0x6A4A32);
    for(var b=0;b<=6;b++)P.b('bois',-bw/2+b*bw/6,3.8,zc+D/2+.97,.05,.9,.05,0,0x6A4A32)}
  // Des jarres et un pot de basilic sur le seuil, parfois.
  if(!echoppe&&rnd()<.5)P.a('cyl','enduit',W/2-.6,.35,zc+D/2+.35,.4,.7,.4,0,0,0,MDV_TERRE);
  return {P:P,W:W,D:D+(portique?1.3:0),H:H+hR,zc:zc,hx:W/2+.1,hz:D/2+.1,oz:zc};
}
/* Une position sur un côté de l'édifice : u le long du côté, y en hauteur, e en avant du mur. */
function mdbLoc(s,u,y,e,zc){var c=Math.cos(s.ry), si=Math.sin(s.ry), lx=u, lz=s.d+e;return {x:lx*c+lz*si,y:y,z:-lx*si+lz*c+(zc||0)}}
/* Une fenêtre : le creux sombre (allumé la nuit), l'appui de pierre, les volets ouverts contre le mur. */
function mdbFenetre(P,s,u,y,w,h,zc,volet,volets){
  var c=mdbLoc(s,u,y,.02,zc);P.ici('tj').a('boite','fenetre',c.x,c.y,c.z,w,h,.08,s.ry);
  P.ici('pr');var a=mdbLoc(s,u,y-h/2-.05,.07,zc);P.b('pierre',a.x,a.y,a.z,w+.22,.09,.16,s.ry);
  var li=mdbLoc(s,u,y+h/2+.06,.05,zc);P.b('pierre',li.x,li.y,li.z,w+.14,.1,.1,s.ry);
  if(volets)[-1,1].forEach(function(sg){var v=mdbLoc(s,u+sg*(w/2+w*.27),y,.05,zc);P.b('bois',v.x,v.y,v.z,w*.5,h,.04,s.ry,volet)});
}

/* ── Un palais de Cnossos (les parcelles du centre) : deux ou trois étages, murs ocre, poutres peintes en rouge à
   chaque plancher, fenêtres en rangs à cadre rouge, toit plat bordé d'un parapet et de cornes de consécration, et en
   façade un portique de colonnes minoennes (rouges, plus larges en haut, chapiteau noir en coussin). ── */
function mdbMinoen(L,rnd,o){
  var P=new MdbP(), E=o.etages||2, W=L.w-.9, D=L.d-.9, por=D>7.5, Dc=por?D-2:D, zc=por?-1:0, H=E*3.2, mur=mdvPick(MDV_MINOENS,rnd);
  P.b('pierre',0,.3,zc,W+.14,.6,Dc+.14);
  P.b('enduit',0,H/2,zc,W,H,Dc,0,mur);
  for(var f=1;f<=E;f++)P.b('enduit',0,f*3.2-.12,zc,W+.06,.24,Dc+.06,0,0x8A3B22);
  P.b('enduit',0,H+.3,zc,W+.1,.6,Dc+.1,0,mur);
  // Le toit-terrasse : souvent un étage en retrait (sa frise rouge, ses fenêtres), sinon une treille de bois et des jarres.
  var Hx=H+1.2;
  if(rnd()<.62){var wp=W*(.36+rnd()*.24), dp=Dc*(.42+rnd()*.26), xp=(rnd()<.5?-1:1)*(W-wp)/2*.85, zq=zc-(Dc-dp)/2*.75, hp=2.9;
    P.ici('tj').b('enduit',xp,H+.6+hp/2,zq,wp,hp,dp,0,mur);P.b('enduit',xp,H+.6+hp+.12,zq,wp+.12,.24,dp+.12,0,0x8A3B22);
    P.ici('pr');var nw=Math.max(1,Math.floor((wp-.8)/2.1));
    for(var w2=0;w2<nw;w2++){var xw=xp-wp/2+wp*(w2+.5)/nw;P.ici('tj').a('boite','fenetre',xw,H+.6+1.55,zq+dp/2+.02,.7,1,.08);P.ici('pr').a('boite','enduit',xw,H+.6+1.55,zq+dp/2+.04,.92,1.2,.04,0,0,0,0x8A3B22)}
    Hx=H+.6+hp+.3}
  else{P.ici('pr');var wt=Math.min(W-1.2,5.2), dt=Math.min(Dc-1.4,3.6), zt=zc-Dc/4;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){P.a('cyl8','bois',q[0]*wt/2,H+.6+1.1,zt+q[1]*dt/2,.12,2.2,.12,0,0,0,0x7A5A3A)});
    for(var b3=0;b3<5;b3++)P.b('bois',-wt/2+wt*b3/4,H+.6+2.24,zt,.1,.1,dt+.5,0,0x7A5A3A);
    P.b('bois',0,H+.6+2.16,zt-dt/2,wt+.4,.12,.12,0,0x7A5A3A);P.b('bois',0,H+.6+2.16,zt+dt/2,wt+.4,.12,.12,0,0x7A5A3A);
    for(var j3=0;j3<3;j3++)P.a('cyl','enduit',W/2-.8-j3*.6,H+.6+.38,zc+Dc/2-.8,.44,.76,.44,0,0,0,MDV_TERRE)}
  // Les cornes de consécration sur le parapet de la façade.
  P.ici('pr');
  var nc=Math.max(2,Math.floor(W/3.2));
  for(var k=0;k<nc;k++){var x=-W/2+W*(k+.5)/nc, z=zc+Dc/2-.12;
    P.b('enduit',x,H+.72,z,.7,.24,.22,0,0xF2EEE4);[-1,1].forEach(function(sg){P.a('cone','enduit',x+sg*.26,H+1.02,z,.16,.42,.16,0,0,sg*-.28,0xF2EEE4)})}
  // Les fenêtres, à chaque étage, sur les côtés qui donnent sur la rue (les cadres rouges).
  var cotes=[{ry:0,L:W,d:Dc/2,nz:1}];
  if(L.quatre||L.cote===1)cotes.push({ry:Math.PI/2,L:Dc,d:W/2});
  if(L.quatre||L.cote===-1)cotes.push({ry:-Math.PI/2,L:Dc,d:W/2});
  if(L.quatre)cotes.push({ry:Math.PI,L:W,d:Dc/2});
  cotes.forEach(function(s){var n=Math.max(1,Math.floor((s.L-1)/2.2));
    for(var k=0;k<n;k++){var u=-s.L/2+s.L/n*(k+.5);
      for(var f=(por&&s.nz?1:0);f<E;f++){var y=f*3.2+1.75, c=mdbLoc(s,u,y,.02,zc);
        P.ici('tj').a('boite','fenetre',c.x,c.y,c.z,.8,1.15,.08,s.ry);P.ici('pr');var cf=mdbLoc(s,u,y,.04,zc);P.a('boite','enduit',cf.x,cf.y,cf.z,1.04,1.38,.04,s.ry,0,0,0x8A3B22)}}});
  // Le portique et sa porte.
  if(por){var nP=Math.max(2,Math.floor(W/3)), zp=zc+Dc/2+1.45;
    P.ici('tj').b('enduit',0,3.22,zc+Dc/2+.95,W,.3,2.05,0,mur);
    P.ici('pr');
    for(var i=0;i<nP;i++){var x2=-W/2+.6+(W-1.2)*i/(nP-1);
      P.a('colmin','enduit',x2,1.4,zp,.46,2.6,.46,0,0,0,MDV_ROUGE_MIN);P.a('sph','noir',x2,2.82,zp,.66,.3,.66);P.b('noir',x2,3.0,zp,.7,.12,.7)}
    P.ici('lo');for(var i2=0;i2<nP;i2++){var x3=-W/2+.6+(W-1.2)*i2/(nP-1);P.a('cyl8','enduit',x3,1.5,zp,.48,3,.48,0,0,0,MDV_ROUGE_MIN)}
    P.ici('tj').a('boite','bois',0,1.2,zc+Dc/2+.05,1.3,2.4,.1,0,0,0,0x5A3A26);
    P.ici('pr').b('enduit',0,2.55,zc+Dc/2+.08,1.8,.3,.16,0,0x8A3B22)}
  return {P:P,W:W,D:D,H:Hx,zc:0,hx:W/2+.1,hz:Dc/2+.1,oz:zc};
}

/* ── Un temple (un trésor de compte, le temple d'une firme) : soubassement à degrés, colonnes doriques (périptère, en
   façade, ou deux entre les antes), cella de pierre, architrave, frise à triglyphes, corniche, frontons, toit de tuiles,
   acrotères. o : W, D (le soubassement), n (colonnes en façade), ns (sur les côtés, périptère), antes, dc (diamètre),
   hc (hauteur), pente, poly (frise peinte), puis l'état : f (chantier, 0 → 1), ruine, or (payé), vert (validé),
   pourpre (live). ── */
function mdbTemple(P,o,rnd){
  var ns=o.degres||3, ri=o.marche||.32, tr=o.giron||.36, W=o.W, D=o.D, dc=o.dc, hc=o.hc;
  var gris=o.ruine?0xB2ADA2:null, cm=o.pourpre?'pourpre':'colonne';
  for(var k=0;k<ns;k++)P.ici('tj').b(o.ruine&&k===ns-1&&rnd()<.5?'pierre':'pierre',0,ri*(k+.5),0,W-2*k*tr,ri,D-2*k*tr,0,gris);
  var ys=ri*ns, Ws=W-2*(ns-1)*tr, Ds=D-2*(ns-1)*tr, mc=dc*.85;
  // Les places des colonnes.
  var cols=[], xs=function(n){var L=[];for(var i=0;i<n;i++)L.push(-Ws/2+mc+(Ws-2*mc)*i/(n-1));return L};
  if(o.ns){var X=xs(o.n), zf=Ds/2-mc;X.forEach(function(x){cols.push([x,zf],[x,-zf])});
    for(var j=1;j<o.ns-1;j++){var z=-zf+2*zf*j/(o.ns-1);cols.push([-Ws/2+mc,z],[Ws/2-mc,z])}}
  else xs(o.antes?4:o.n).forEach(function(x,i,a){if(o.antes&&(i===0||i===a.length-1))return;cols.push([x,Ds/2-mc])});
  // La cella.
  var cw=o.ns?Ws-2*mc-dc*2.2:Ws-.5, cz1=o.ns?Ds/2-mc-dc*1.9-1.2:Ds/2-mc-dc*1.1-1.6, cz0=o.ns?-(Ds/2-mc-dc*1.4):-(Ds/2-.25);
  var hCel=hc, f=o.f==null?1:o.f, chantier=f<1&&!o.ruine;
  if(chantier)hCel=Math.max(.6,hc*Math.min(1,f*1.15));
  if(o.ruine){
    // Les murs effondrés de la cella : des tronçons de hauteurs inégales.
    for(var s=0;s<6;s++){var t=s/6, hh=.4+rnd()*1.5;P.ici('tj').b('pierre',-cw/2+.3,ys+hh/2,cz0+(cz1-cz0)*(t+1/12),.6,hh,(cz1-cz0)/6+.02,0,gris);
      var h2=.3+rnd()*1.2;P.b('pierre',cw/2-.3,ys+h2/2,cz0+(cz1-cz0)*(t+1/12),.6,h2,(cz1-cz0)/6+.02,0,gris)}
    P.b('pierre',0,ys+.35,cz0+.3,cw,.7,.6,0,gris);
  }else{
    P.ici('tj').b('pierre',0,ys+hCel/2,(cz0+cz1)/2,cw,hCel,cz1-cz0,0,o.celCoul||null);
    if(o.antes&&!chantier)[-1,1].forEach(function(sg){P.b('pierre',sg*(cw/2-.3),ys+hc/2,(cz1+Ds/2-mc)/2,.6,hc,Ds/2-mc-cz1,0,o.celCoul||null)});
    if(!chantier)P.ici('pr').a('boite','bronze',0,ys+1.45,cz1+.05,Math.min(1.5,cw*.3),2.9,.1);
  }
  // Les colonnes : fût cannelé, échine, abaque (sur un chantier, les tambours montent ; une ruine garde quelques tronçons).
  var capH=dc*.55, fut=hc-capH;
  var renv=[];
  cols.forEach(function(c,i){
    if(o.ruine){var debout=rnd()<.4;
      if(debout){var nd=1+Math.floor(rnd()*3), hd=fut/5;for(var q=0;q<nd;q++)P.ici('tj').a('col',cm,c[0],ys+hd*(q+.5),c[1],dc*(1-.09*q/5),hd-.02,dc*(1-.09*q/5),rnd()*6,(rnd()-.5)*.04,0,gris)}
      else renv.push(c);return}
    if(chantier){var nd2=5, hd2=fut/nd2, b=Math.max(i%3===0?1:0,Math.min(nd2,Math.round(f*nd2+(i%2)*.4)));
      for(var q2=0;q2<b;q2++)P.ici('tj').a('col',cm,c[0],ys+hd2*(q2+.5),c[1],dc*(1-.09*q2/5),hd2-.02,dc*(1-.09*q2/5),i*.7+q2,0,0,o.colCoul||null);return}
    // (un compte qui paie a ses chapiteaux dorés : on le voit de loin)
    var chap=o.or?'or':'marbre';
    // (de près, le fût cannelé galbé ; de loin, un fût simple à huit pans : bien moins de triangles)
    P.ici('pr').a('col',cm,c[0],ys+fut/2,c[1],dc,fut,dc,0,0,0,o.colCoul||null);
    P.ici('lo').a('cyl8',cm,c[0],ys+fut/2,c[1],dc*.94,fut,dc*.94,0,0,0,o.colCoul||null);
    P.ici('pr').a('echine',chap,c[0],ys+fut+dc*.17,c[1],dc*1.24,dc*.34,dc*1.24,0,0,0,o.or?null:o.colCoul||null);
    P.b(chap,c[0],ys+hc-dc*.1,c[1],dc*1.3,dc*.2,dc*1.3,0,o.or?null:o.colCoul||null);
    P.ici('lo').b(chap,c[0],ys+hc-dc*.25,c[1],dc*1.2,dc*.5,dc*1.2);
  });
  if(o.ruine){
    // Les tambours tombés, roulés au pied du soubassement ; des blocs de l'architrave brisés.
    renv.forEach(function(c){var a=rnd()*Math.PI*2, n=2+Math.floor(rnd()*3), hd=fut/5;
      for(var q=0;q<n;q++){var dd=q*hd*1.02+rnd()*.3, x=c[0]+Math.cos(a)*dd*.9, z=c[1]+Math.sin(a)*dd*.9, out=Math.abs(x)>Ws/2||Math.abs(z)>Ds/2;
        P.ici('tj').a('col',cm,x,(out?0:ys)+dc*.48,z,dc*.98,hd-.03,dc*.98,a+Math.PI/2+(rnd()-.5)*.3,Math.PI/2,0,gris)}});
    for(var r2=0;r2<4;r2++){var x4=(rnd()-.5)*(W+2), z4=(rnd()<.5?-1:1)*(D/2+.4+rnd()*1.2);P.b('pierre',x4,.3,z4,1.6+rnd(),.6,.7,rnd()*3,gris)}
    for(var g2=0;g2<10;g2++)P.ici('pr').b('pierre',(rnd()-.5)*W,ys+.12,(rnd()-.5)*D,.3+rnd()*.5,.2+rnd()*.3,.3+rnd()*.5,rnd()*3,gris);
    return {H:ys+hc*.5,ys:ys};
  }
  if(chantier){
    // L'échafaudage de bois autour de la cella, la grue (deux mâts en A, un palan, un bloc qui pend), les blocs à terre.
    var he=hCel+1.4, bx=cw/2+.6, bz0=cz0-.6, bz1=cz1+.6, BO=0xD2B086, BO2=0xC09A6C;
    P.ici('tj');
    [[-bx,bz0],[bx,bz0],[-bx,bz1],[bx,bz1],[-bx,(bz0+bz1)/2],[bx,(bz0+bz1)/2]].forEach(function(p){P.b('bois',p[0],ys+he/2,p[1],.13,he,.13,0,BO)});
    for(var y=1.6;y<=he;y+=1.8){P.b('bois',-bx,ys+y,(bz0+bz1)/2,.09,.09,bz1-bz0,0,BO);P.b('bois',bx,ys+y,(bz0+bz1)/2,.09,.09,bz1-bz0,0,BO);P.b('bois',0,ys+y,bz1,2*bx,.09,.09,0,BO);
      P.b('bois',-bx+.3,ys+y-.04,(bz0+bz1)/2,.62,.05,bz1-bz0,0,BO2)}
    // La chèvre (la grue à deux mâts) : ses mâts penchés vers le temple, la poulie, le câble, le bloc qui monte ; à son
    // pied, la roue à cage où marchent les ouvriers, qui enroule le câble.
    var gh=hc+5, gz=Ds/2+.6, a2=.2;
    [-1,1].forEach(function(sg){P.a('boite','bois',sg*1.1,gh/2*Math.cos(a2),gz-gh/2*Math.sin(a2),.26,gh,.26,0,-a2,0,BO2)});
    var tx=0, ty=gh*Math.cos(a2), tz=gz-gh*Math.sin(a2);
    P.b('bois',tx,ty,tz,2.6,.22,.22,0,BO2);P.a('cyl','bois',tx,ty-.32,tz,.34,.12,.34,0,0,Math.PI/2,0x8A6A48);
    P.b('noir',tx,ty-2.2,tz,.03,4.4,.03);P.b('pierre',tx,ty-4.6,tz,.9,.55,.55);
    P.b('noir',tx,ys+.6,gz+1.2,.03,1,.03);
    var rx2=2.3, ryw=1.75, rz2=gz+.9;
    P.a('anneau','bois',rx2,ryw,rz2,3.4,3.4,2.2,Math.PI/2,0,0,BO2);P.a('anneau','bois',rx2+.7,ryw,rz2,3.4,3.4,2.2,Math.PI/2,0,0,BO2);
    for(var w2=0;w2<8;w2++){var aw=w2/8*Math.PI;P.a('boite','bois',rx2+.35,ryw,rz2,.08,3.3,.08,0,aw,0,BO)}
    for(var w3=0;w3<16;w3++){var aw3=w3/16*Math.PI*2;P.b('bois',rx2+.35,ryw+Math.cos(aw3)*1.66,rz2+Math.sin(aw3)*1.66,.78,.06,.09,0,BO)}
    P.a('cyl8','bois',rx2+.35,ryw,rz2,.16,1.3,.16,0,0,Math.PI/2,0x8A6A48);
    [-1,1].forEach(function(sg){P.a('boite','bois',rx2+.35+sg*.62,ryw/2,rz2,.14,ryw,.14,0,0,0,BO2)});
    var cdx=tx-rx2, cdy=ty-.3-ryw, cdz=tz-rz2, cl=Math.hypot(cdx,cdy,cdz);
    P.a('boite','noir',(rx2+tx)/2,(ryw+ty-.3)/2,(rz2+tz)/2,.025,cl,.025,Math.atan2(cdx,cdz),Math.acos(cdy/cl),0);
    // (de près : les blocs taillés qui attendent, les tambours couchés)
    P.ici('pr');
    for(var s2=0;s2<5;s2++)P.b('pierre',(rnd()-.5)*(W+2),.28,D/2+.6+rnd()*1.4,.9+rnd()*.5,.55,.6,rnd()*.6);
    for(var s3=0;s3<2;s3++)P.a('col','colonne',(s3?1:-1)*(W/2+.2),dc*.48,-D/2+1+rnd()*D*.6,dc,fut/5-.03,dc,Math.PI/2*(s3?1:-1),Math.PI/2,0);
    return {H:ys+hc+5,ys:ys};
  }
  // L'entablement : architrave, frise (triglyphes sombres, la bande peinte), corniche ; puis frontons et toit.
  var Wa=Ws-2*mc+dc*1.3, Da=o.ns?Ds-2*mc+dc*1.3:Ds-.1, ye=ys+hc, ha=dc*.72, hf=dc*.82, hg=dc*.3;
  P.ici('tj').b('marbre',0,ye+ha/2,0,Wa,ha,Da,0,o.entCoul||null);
  P.b('marbre',0,ye+ha+hf/2,0,Wa-.04,hf,Da-.04,0,o.entCoul||null);
  P.b('marbre',0,ye+ha+hf+hg/2,0,Wa+.5,hg,Da+.5,0,o.entCoul||null);
  P.ici('pr');
  if(o.or)P.b('or',0,ye+ha+.05,0,Wa+.03,.1,Da+.03);
  else if(o.poly)P.b('enduit',0,ye+ha+.05,0,Wa+.03,.1,Da+.03,0,MDV_TENIA);
  // Les triglyphes, au-dessus de chaque colonne et de chaque entrecolonnement, sur les quatre côtés.
  var tg=function(len,nb,fixe,axe){for(var i=0;i<nb;i++){var u=-len/2+dc*.35+(len-dc*.7)*i/(nb-1);
    if(axe)P.b('enduit',u,ye+ha+hf/2,fixe,dc*.42,hf,.06,0,MDV_TRIGLYPHE);else P.b('enduit',fixe,ye+ha+hf/2,u,.06,hf,dc*.42,0,MDV_TRIGLYPHE)}};
  var nfr=Math.max(3,(o.ns?o.n:4)*2-1), nsd=Math.max(3,Math.round(Da/(Wa/(nfr-1))));
  tg(Wa,nfr,Da/2,true);tg(Wa,nfr,-Da/2,true);tg(Da,nsd,Wa/2,false);tg(Da,nsd,-Wa/2,false);
  // Les frontons et le toit (pente de 14° : un temple grec est bas).
  var yt=ye+ha+hf+hg, pe=o.pente||.245, sp=(Wa+.5)/2, hp=sp*Math.tan(pe);
  P.ici('tj');
  [1,-1].forEach(function(sg){P.a('pignon','marbre',0,yt+hp/2,sg*(Da/2+.05),Wa+.3,hp,.5,0,0,0,o.entCoul||null)});
  var lg=sp/Math.cos(pe)+.25;
  [-1,1].forEach(function(sg){P.a('boite','tuiles',sg*(sp/2+.05),yt+hp/2+.1,0,lg,.16,Da+1,0,0,-sg*pe)});
  if(o.or)P.ici('tj').b('or',0,yt+hp+.08,0,.36,.16,Da+1);else P.ici('pr').a('boite','tuiles',0,yt+hp+.08,0,.36,.16,Da+1,0,0,0,0xE8D8C8);
  P.ici('pr');
  // Les acrotères : au sommet de chaque fronton et à ses angles (d'or s'il paie).
  var ac=o.or?'or':'marbre';
  [1,-1].forEach(function(sg){P.a('cone',ac,0,yt+hp+.42,sg*(Da/2+.3),.5,.85,.18);[-1,1].forEach(function(s2){P.a('cone',ac,s2*(sp+.05),yt+.32,sg*(Da/2+.3),.32,.62,.14)})});
  // L'oriflamme verte d'un challenge validé, d'or d'un payout ; les boucliers d'or sur l'architrave.
  // (l'étendard pend d'une traverse, comme un vexillum : vert d'un challenge validé, d'or d'un payout)
  if(o.vert||o.or){var zb=Da/2-.6;P.a('cyl8','bronze',0,yt+hp+1.6,zb,.07,3.2,.07);P.a('boite','bronze',0,yt+hp+3.12,zb,.95,.05,.05);P.a('sph',o.or?'or':'bronze',0,yt+hp+3.3,zb,.16,.2,.16);
    P.a('boite','tissu',0,yt+hp+2.48,zb+.06,.84,1.2,.02,0,0,0,o.or?0xD9AE45:0x2FCB6E);P.a('boite','tissu',0,yt+hp+1.84,zb+.06,.84,.08,.025,0,0,0,o.or?0x8A5A10:0x1C6E3E)}
  if(o.or){var nb=o.ns?o.n-1:3;[1,-1].forEach(function(sg){for(var i3=0;i3<nb;i3++){var xb=-Wa/2+Wa*(i3+.5)/nb;P.a('disque','or',xb,ye+ha/2,sg*(Da/2+.05),ha*.82,.06,ha*.82,0,Math.PI/2,0)}})}
  if(o.pourpre){[-1,1].forEach(function(sg){P.a('boite','tissu',sg*dc*1.1,ye-1.7,Ds/2-mc,.95,3,.02,0,0,0,0x5B2A86)})}
  return {H:yt+hp+(o.vert||o.or?3.2:.9),ys:ys,yt:yt,hp:hp,Da:Da,Wa:Wa};
}
/* La tholos du live : un temple rond de porphyre (dix colonnes autour d'une cella ronde, un toit conique de tuiles). */
function mdbTholos(P,o,rnd){
  var R=o.R, ri=.3, ys=ri*3, rc=R-.9, hc=4.2, dc=.55;
  for(var k=0;k<3;k++)P.ici('tj').a('cyl','pierre',0,ri*(k+.5),0,2*(R-k*.35),ri,2*(R-k*.35));
  var n=10;for(var i=0;i<n;i++){var a=i/n*Math.PI*2, x=Math.cos(a)*rc, z=Math.sin(a)*rc;
    P.ici('tj').a('col','pourpre',x,ys+(hc-.3)/2,z,dc,hc-.3,dc);P.ici('pr').a('echine','marbre',x,ys+hc-.2,z,dc*1.25,.2,dc*1.25);P.b('marbre',x,ys+hc-.05,z,dc*1.3,.1,dc*1.3)}
  P.ici('tj').a('cyl','pierre',0,ys+hc/2,0,2*(rc-1.1),hc,2*(rc-1.1));
  P.a('cyl','marbre',0,ys+hc+.35,0,2*(rc+.45),.7,2*(rc+.45));
  P.a('cone','tuiles',0,ys+hc+.7+1.1,0,2*(rc+.75),2.2,2*(rc+.75));
  P.ici('pr').a('boite','bronze',0,ys+1.4,rc-1.12,1.2,2.6,.1);
  P.a('cone',o.or?'or':'bronze',0,ys+hc+3.3,0,.4,.9,.4);
  P.a('boite','pourpre',0,ys+hc+.35,0,.01,.01,.01);
  return {H:ys+hc+3.8,ys:ys};
}

/* La stoa : un portique dorique d'un étage le long de la rue (quatre colonnes, l'entablement à triglyphes, un toit de
   tuiles), et derrière, la salle aux boutiques dont les portes donnent sous le portique. Les stoas voisines se suivent. */
function mdbStoa(L,rnd,o){
  var P=new MdbP(), W=Math.min(L.w-1.1,10.2), D=Math.min(L.d-1.3,10), dc=.56, nc=4, ri=.2, ys=ri*2, hc=3.9, capH=dc*.55, fut=hc-capH, pd=3.5;
  var mur=mdvPick(MDV_ENDUITS,rnd), zc=D/2-dc*.75, zh1=D/2-pd, ha=dc*.72, hf=dc*.82, hg=dc*.3, ye=ys+hc, yt=ye+ha+hf+hg;
  // Le soubassement à deux degrés, la salle du fond, les murs des deux bouts (jusqu'au toit).
  P.ici('tj').b('pierre',0,ri*.5,0,W+.4,ri,D+.4);P.b('pierre',0,ri*1.5,0,W,ri,D);
  P.b('enduit',0,(ys+yt)/2,(zh1-D/2)/2,W-.1,yt-ys,zh1+D/2,0,mur);
  [-1,1].forEach(function(sg){P.b('enduit',sg*(W/2-.25),(ys+yt)/2,(zh1+D/2)/2,.5,yt-ys,D/2-zh1,0,mur)});
  // Les colonnes (de près le fût cannelé, de loin un fût à huit pans), leurs chapiteaux.
  for(var i=0;i<nc;i++){var x=-W/2+.5+dc*.9+(W-1-dc*1.8)*i/(nc-1);
    P.ici('pr').a('col','colonne',x,ys+fut/2,zc,dc,fut,dc);P.ici('lo').a('cyl8','colonne',x,ys+fut/2,zc,dc*.94,fut,dc*.94);
    P.ici('pr').a('echine','marbre',x,ys+fut+dc*.17,zc,dc*1.24,dc*.34,dc*1.24);P.b('marbre',x,ys+hc-dc*.1,zc,dc*1.3,dc*.2,dc*1.3);
    P.ici('lo').b('marbre',x,ys+hc-dc*.25,zc,dc*1.2,dc*.5,dc*1.2)}
  // L'entablement de la façade : architrave, frise, corniche ; la bande peinte et les triglyphes.
  P.ici('tj').b('marbre',0,ye+ha/2,zc,W,ha,dc*1.3);P.b('marbre',0,ye+ha+hf/2,zc,W-.04,hf,dc*1.26);P.b('marbre',0,ye+ha+hf+hg/2,zc+.12,W+.3,hg,dc*1.3+.5);
  P.ici('pr').b('enduit',0,ye+ha+.05,zc,W+.03,.1,dc*1.33,0,MDV_TENIA);
  for(var t=0;t<nc*2-1;t++){var u=-W/2+.5+dc*.9+(W-1-dc*1.8)*t/(nc*2-2);P.b('enduit',u,ye+ha+hf/2,zc+dc*.64,dc*.42,hf,.06,0,MDV_TRIGLYPHE)}
  // Le toit à quatre pans sur tout l'édifice ; sous le portique, les poutres du plafond.
  var hR=(Math.min(W,D)/2+.3)*Math.tan(.3), q=Math.max(.5,Math.min(2,Math.round((W+.6)/(D+.6)*8)/8));
  P.ici('tj').a('toit4-'+q,'tuiles',0,yt,0,W+.6,hR,D+.6,0,0,0,mdvPick([0xffffff,0xF4E4D8,0xE8D0C0],rnd));
  P.ici('pr');for(var b=0;b<7;b++)P.b('bois',-W/2+.6+(W-1.2)*b/6,yt-.12,(zc+zh1)/2,.16,.2,zc-zh1,0,0x6A4A32);
  // Les boutiques : trois portes sous le portique, leur linteau ; des jarres, un banc de pierre.
  for(var k=0;k<3;k++){var xd=-W/3+W/3*k;P.a('boite','fenetre',xd,ys+1.25,zh1+.03,1.35,2.5,.06);P.b('pierre',xd,ys+2.62,zh1+.08,1.8,.26,.16)}
  // (entre les portes : les jarres d'un côté, le banc de l'autre)
  for(var j=0;j<3;j++)P.a('cyl','enduit',-W/6-.5+j*.5+(rnd()-.5)*.1,ys+.38,zh1+.45+rnd()*.25,.4,.76,.4,0,0,0,MDV_TERRE);
  P.b('pierre',W/6,ys+.25,zh1+.42,1.6,.5,.5);
  // Deux hermès sous le portique, près des murs des bouts : un pilier de marbre et le buste d'un poète ou d'un philosophe
  // (Homère, Socrate : de vrais moulages, monde-statues.js), tournés vers la rue.
  if(typeof mdstGeo==='function'&&mdstGeo('homere')&&mdstGeo('socrate')){var hb=rnd()<.5;[-1,1].forEach(function(sg){
    var xh=sg*(W/2-1.05), zh=zh1+1.6, bu=(sg<0)===hb?'homere':'socrate';
    P.ici('tj').b('marbre',xh,ys+.09,zh,.62,.18,.56,0,0xE6DECE);P.b('marbre',xh,ys+.18+.56,zh,.34,1.12,.3,0,0xEEE7D9);P.b('marbre',xh,ys+1.36,zh,.46,.12,.4,0,0xE6DECE);
    P.ici('pr').a('st-'+bu,'marbre',xh,ys+1.42,zh,1.15,1.15,1.15,0,0,0,0xDCD3C3)})}
  return {P:P,W:W,D:D,H:yt+hR,hx:W/2+.2,hz:D/2+.2,oz:0};
}
/* Le théâtre : sur tout un îlot, une cavea en demi-cercle de neuf gradins de pierre blanche (montés sur leur remblai,
   tenus par deux murs de soutènement et un mur courbe), l'orchestra et son autel, le proskénion à colonnes et la skéné
   tournée vers la rue. On entre dans l'orchestra par les deux parodoi. Le long de +z, de la cavea vers la skéné. */
var MDV_TH={r0:3.6,ann:.9,n:9,dr:.66,dh:.42,ep:.6,para:.9,seg:30};
function mdvThGeo(n){
  var T=THREE, K=MDV_TH, R=K.r0+K.ann+K.n*K.dr, H=K.n*K.dh, V=function(r,y){return new T.Vector2(r,y)}, pts=[];
  if(n==='cavea'){
    // (de l'arrière vers l'orchestra : les marches regardent vers le haut et vers la scène ; chaque angle doublé, vif)
    pts.push(V(R,H));
    for(var i=K.n;i>=1;i--){var rin=K.r0+K.ann+(i-1)*K.dr;pts.push(V(rin,i*K.dh),V(rin,i*K.dh),V(rin,(i-1)*K.dh));if(i>1)pts.push(V(rin,(i-1)*K.dh))}
    pts.push(V(K.r0,0));
    return new T.LatheGeometry(pts,K.seg,Math.PI/2,Math.PI);
  }
  if(n==='cavea-mur'){
    pts.push(V(R+K.ep,-.05),V(R+K.ep,H+K.para),V(R+K.ep,H+K.para),V(R,H+K.para),V(R,H+K.para),V(R,H-.02));
    return new T.LatheGeometry(pts,K.seg,Math.PI/2,Math.PI);
  }
  if(n==='analemme'){
    // Le mur de soutènement d'un bout de la cavea (dans le plan z = 0, épais de 0,7 m), son haut qui suit les gradins.
    var s=new T.Shape();s.moveTo(K.r0+K.ann-.2,0);s.lineTo(R+K.ep,0);s.lineTo(R+K.ep,H+K.para);s.lineTo(R-.2,H+K.para);s.lineTo(K.r0+K.ann-.2,K.dh+.25);s.lineTo(K.r0+K.ann-.2,0);
    var g=new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false});g.translate(0,0,-.35);return g;
  }
}
function mdbTheatre(rnd){
  var P=new MdbP(), K=MDV_TH, R=K.r0+K.ann+K.n*K.dr, H=K.n*K.dh;
  // La cavea, son mur courbe, ses deux murs de soutènement (à l'est et à l'ouest de l'orchestra).
  P.ici('tj').a('cavea','blanc',0,0,0,1,1,1);P.a('cavea-mur','pierre',0,0,0,1,1,1);
  P.a('analemme','pierre',0,0,0,1,1,1);P.a('analemme','pierre',0,0,0,1,1,1,Math.PI);
  // (le mur courbe rythmé de contreforts, de 15 en 15°)
  for(var cf=1;cf<12;cf++){var ac=Math.PI/2+Math.PI*cf/12, rc=R+K.ep+.14;P.a('boite','pierre',Math.sin(ac)*rc,(H+K.para)/2-.03,Math.cos(ac)*rc,.62,H+K.para+.06,.32,ac,0,0,0xD8CFC0)}
  // L'orchestra (terre battue cerclée de dalles), l'autel au milieu.
  P.a('disque','pierre',0,.03,0,2*(K.r0+K.ann),.06,2*(K.r0+K.ann),0,0,0,0xD8CCB8);P.a('disque','enduit',0,.05,0,2*K.r0,.06,2*K.r0,0,0,0,0xC9B28C);
  // (l'autel de Dionysos : un tambour de marbre mouluré)
  P.ici('pr').a('cyl','marbre',0,.1,0,1.3,.2,1.3);P.a('cyl','marbre',0,.55,0,1,.7,1);P.a('cyl','marbre',0,.95,0,1.2,.1,1.2);P.a('cyl','pierre',0,1.03,0,.7,.06,.7,0,0,0,0x8A7A66);
  // Les escaliers (cinq, en rayons) : une demi-marche sur le devant de chaque gradin.
  for(var e=0;e<5;e++){var a=Math.PI/2+Math.PI*(e+.5)/5;
    for(var g=1;g<=K.n;g++){var rg=K.r0+K.ann+(g-1)*K.dr+K.dr*.25;P.a('boite','pierre',Math.sin(a)*rg,g*K.dh+K.dh/4,Math.cos(a)*rg,.85,K.dh/2,K.dr/2,a,0,0,0xB8AE9E)}}
  // Le proskénion : la plateforme du jeu, sa façade à demi-colonnes ; la skéné derrière, ses trois portes vers la cavea.
  var zp=K.r0+.4, dp=1.6, hp=2.6, wp=12, zs=zp+dp, ds=3.6, hs=5.2, ws=14, mur=mdvPick([0xEFE6D2,0xF2EEE4,0xE9D6A8],rnd);
  P.ici('tj').b('pierre',0,hp/2,zp+dp/2,wp,hp,dp);P.b('pierre',0,hp+.1,zp+dp/2-.05,wp+.3,.2,dp+.1);
  P.ici('pr');for(var c=0;c<8;c++){var xc=-wp/2+.6+(wp-1.2)*c/7;P.a('col','colonne',xc,(hp-.3)/2,zp-.02,.34,hp-.3,.34);P.b('marbre',xc,hp-.2,zp-.02,.42,.14,.42)}
  P.ici('tj').b('enduit',0,hs/2,zs+ds/2,ws,hs,ds,0,mur);P.b('marbre',0,hs+.12,zs+ds/2,ws+.3,.24,ds+.3);
  // (un toit en long : le faîtage court presque d'un bout à l'autre)
  var qr=Math.round((ws+.6)/(ds+.6)*4)/4;P.a('toit4-'+qr,'tuiles',0,hs+.24,zs+ds/2,ws+.6,(ds/2+.3)*Math.tan(.3),ds+.6);
  P.ici('pr');[-3.2,0,3.2].forEach(function(x){P.a('boite','fenetre',x,hp+1.25,zs-.03,1.3,2.3,.06);P.b('marbre',x,hp+2.52,zs-.07,1.8,.24,.12)});
  // Côté rue : le portail entre deux pilastres, sous son fronton ; des fenêtres hautes de part et d'autre.
  P.a('boite','fenetre',0,1.6,zs+ds+.03,2,3.2,.06);[-1.5,1.5].forEach(function(x){P.b('marbre',x,1.8,zs+ds+.12,.5,3.6,.24)});
  P.b('marbre',0,3.75,zs+ds+.14,3.6,.3,.3);P.a('pignon','marbre',0,4.3,zs+ds+.14,3.6,.8,.3);
  [-5.4,-3.2,3.2,5.4].forEach(function(x){P.a('boite','fenetre',x,3.4,zs+ds+.03,.7,1,.06)});
  return {P:P,H:hs+2,R:R+K.ep+.32,H2:H+K.para,zs:zs,zp:zp,ds:ds,ws:ws};
}
/* Le théâtre de l'île : un îlot du deuxième rang (ou plus loin) dont les quatre parcelles sont libres, la scène tournée
   vers la place ; ses parcelles ne reçoivent rien d'autre. */
function mdvTheatreIle(S,I,il){
  var U=il.urb, par={};
  U.lots.forEach(function(L){if(!L.ilot)return;var k=L.ilot.i+','+L.ilot.j;(par[k]=par[k]||[]).push(L)});
  var cands=Object.keys(par).map(function(k){return par[k]}).filter(function(G){var B=G[0].ilot;return G.length===4&&B.d>=1.9&&G.every(function(L){return !L.compte})});
  if(!cands.length)return null;
  cands.sort(function(a,b){return a[0].ilot.d-b[0].ilot.d||(a[0].ilot.i*7+a[0].ilot.j)-(b[0].ilot.i*7+b[0].ilot.j)});
  var G=cands[mdHash(il.id)%Math.min(3,cands.length)], B=G[0].ilot, c=mdMonde(U,B.u,B.v);
  // (la scène vers la place : l'axe du damier le plus proche de la direction de la place)
  var du=-B.u, dv=-B.v, fu=Math.abs(du)>=Math.abs(dv)?Math.sign(du):0, fv=fu?0:Math.sign(dv);
  var fx=U.ux*fu+U.vx*fv, fz=U.uz*fu+U.vz*fv, ry=Math.atan2(fx,fz), h=G[0].h;
  var L={x:c.x,z:c.z,h:h,ry:ry,w:22,d:22,ilot:B,ile:il,theatre:true};
  G.forEach(function(q){q.theatre=L});
  var R=mdbTheatre(mdAlea(il.seed+77));
  mdvPoserPlan(I,L,R.P,16);
  // (la marche : la cavea et la skéné arrêtent ; l'orchestra et les parodoi restent ouvertes)
  var K=MDV_TH, ri=(K.r0+K.ann)*.7;
  S.cols.push(mdvObstacle(L,R.R,(R.R-ri)/2,R.H2,0,-(R.R+ri)/2));
  [-1,1].forEach(function(sg){S.cols.push(mdvObstacle(L,(R.R-ri)/2,(ri+.4)/2,R.H2,sg*(R.R+ri)/2,(.4-ri)/2))});
  S.cols.push(mdvObstacle(L,R.ws/2+.1,(R.zs+R.ds-R.zp+.1)/2,R.H,0,(R.zp+R.zs+R.ds)/2));
  (S.edifices=S.edifices||[]).push({L:L,tj:R.P.tj.length,pr:R.P.pr.length,lo:R.P.lo.length,sorte:'theatre',n:4});
  il.theatre=L;return L;
}

/* ── Ce que devient une parcelle : l'édifice d'un compte, ou une maison de la cité (ou un jardin). ── */
function mdSpecCompte(c,e,L){
  var k=e.k, sp={compte:c,k:k,seed:mdHash(c.cle)%1000};
  if(c.live&&!/crame/.test(k)){sp.tholos=true;sp.or=e.nbP>0}
  else if(k==='c-actif')sp.f=Math.max(.06,Math.min(.97,c.prog||0));
  else if(k==='c-valide')sp.vert=true;
  else if(k==='f-actif')sp.finance=true;
  else if(k==='f-payout'){sp.finance=true;sp.or=true}
  else sp.ruine=true;
  return sp;
}
function mdSpecVille(L){
  var r=mdAlea(mdHash(Math.round(L.x*10)+','+Math.round(L.z*10))), hub=L.ile&&L.ile.hub, u=r();
  if(!hub&&u<.16)return null;
  if(hub)return {minoen:true,etages:2+(r()<.45?1:0),seed:Math.floor(r()*1000)};
  if(L.ring<=1&&r()<.3)return {stoa:true,seed:Math.floor(r()*1000)};
  return {maison:true,etages:r()<.42?2:1,echoppe:L.ring<=1,seed:Math.floor(r()*1000)};
}

/* ── Bâtir la cité ── */
function mdVilleBatir(S){
  var W=S.W, I=new MdInst(S.scene);S.inst=I;mdVilleMats(S.env);
  S.batis=[];S.squares=[];
  var lots=[];[W.hub].concat(W.iles).forEach(function(il){il.urb.lots.forEach(function(L){L.theatre=null;lots.push(L)})});
  // Le théâtre de chaque île (sur un îlot entier, loin de la place).
  W.iles.forEach(function(il){il.theatre=null;mdvTheatreIle(S,I,il)});
  lots.forEach(function(L){
    if(L.theatre)return;
    var c=L.compte, e=c?(mapxEtat(c,S.D.fin,true)||{k:'c-actif',nbP:0}):null;
    var sp=c?mdSpecCompte(c,e,L):mdSpecVille(L);
    if(!sp){S.squares.push(L);L.square=true;return}
    var b=mdvPoserBatiment(S,I,L,sp);
    if(c)S.batis.push({c:c,k:e.k,e:e,x:L.x,z:L.z,y:L.h+b.H+3,ile:L.ile,lot:L,H:b.H});
  });
  // Le temple de chaque firme, au centre de la place de son île ; au centre de Cnossos, le Labyrinthe et le Minotaure.
  W.iles.forEach(function(il){mdvTempleFirme(S,I,il)});
  mdvCnossos(S,I);
  return I;
}
/* Un édifice sur sa parcelle : ses pièces, son obstacle. */
function mdvPoserBatiment(S,I,L,sp){
  var rnd=mdAlea(sp.seed*7919+13), P, R, hx, hz, oz=0;
  if(sp.maison){var m=mdbMaison(L,rnd,sp);P=m.P;R={H:m.H};hx=m.hx;hz=m.hz;oz=m.oz}
  else if(sp.stoa){var st=mdbStoa(L,rnd,sp);P=st.P;R={H:st.H};hx=st.hx;hz=st.hz}
  else if(sp.minoen){var mn=mdbMinoen(L,rnd,sp);P=mn.P;R={H:mn.H};hx=mn.hx;hz=mn.hz;oz=mn.oz}
  else{
    P=new MdbP();
    var Wt=Math.min(L.w-1.4,9.6), Dt=Math.min(L.d-1.2,10.6);
    if(sp.tholos){R=mdbTholos(P,{R:Math.min(Wt,Dt)/2,or:sp.or},rnd);hx=hz=Math.min(Wt,Dt)/2}
    else{
      var fin=!!sp.finance;
      R=mdbTemple(P,{W:Wt,D:Dt,n:fin?4:2,antes:!fin,dc:.72,hc:4.5,f:sp.f,ruine:sp.ruine,or:sp.or,vert:sp.vert,poly:fin,
        celCoul:sp.ruine?0xB2ADA2:null,colCoul:null},rnd);hx=Wt/2;hz=Dt/2;
    }
  }
  mdvPoserPlan(I,L,P,Math.hypot(L.w,L.d)/2+2);
  (S.edifices=S.edifices||[]).push({L:L,tj:P.tj.length,pr:P.pr.length,lo:P.lo.length,sorte:sp.maison?'maison':sp.stoa?'stoa':sp.minoen?'palais':sp.tholos?'tholos':sp.ruine?'ruine':sp.f!=null?'chantier':'temple'});
  if(sp.ruine)S.cols.push(mdvObstacle(L,hx,hz,1.2,0,oz));
  else S.cols.push(mdvObstacle(L,hx+.05,hz+.05,R.H,0,oz));
  return R;
}
/* Un obstacle rectangulaire orienté (pour la marche, la caméra et les étiquettes). */
function mdvObstacle(L,hx,hz,h,dx,dz){
  var c=Math.cos(L.ry), s=Math.sin(L.ry), x=L.x+(dx||0)*c+(dz||0)*s, z=L.z-(dx||0)*s+(dz||0)*c;
  return {x:x,z:z,r:Math.hypot(hx,hz),bx:true,hx:hx,hz:hz,c:c,s:s,h:h||10,y0:L.h};
}
/* Le temple de la firme : sur la place de son île, un périptère dorique de 6 × 9 colonnes tourné vers Cnossos, la frise
   peinte, le logo de la firme au centre de chaque fronton (un bouclier de bronze, lumineux la nuit). */
function mdvTempleFirme(S,I,il){
  var U=il.urb, rnd=mdAlea(il.seed+5), ry=Math.atan2(U.ux,U.uz);
  var L={x:U.ox,z:U.oz,h:U.placeH+MD_TROT_H,ry:ry,w:14.6,d:19.6};
  var P=new MdbP();
  var R=mdbTemple(P,{W:14.6,D:19.6,n:6,ns:9,dc:1.12,hc:6.6,degres:3,marche:.38,giron:.5,poly:true,celCoul:0xF2E8D6},rnd);
  // Les fanions des deux colonnes du milieu, à la couleur de la firme (enseignes) ; les marches de l'entrée.
  mdvPoserPlan(I,L,P,13,140);
  S.cols.push(mdvObstacle(L,14.6/2+.05,19.6/2+.05,R.H));
  il.tour={x:L.x,z:L.z,H:R.H,ry:ry,temple:R,L:L};
  mdvLogoFronton(S,il,L,R);
}
/* Le logo au fronton : un bouclier rond (la tuile du site, cerclée de la couleur de la firme) sur les deux tympans. */
function mdvLogoFronton(S,il,L,R){
  var T=THREE, cv=document.createElement('canvas');cv.width=cv.height=256;var x=cv.getContext('2d');
  var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  var peindre=function(im){x.clearRect(0,0,256,256);x.fillStyle='#B08A4C';x.beginPath();x.arc(128,128,126,0,Math.PI*2);x.fill();
    x.fillStyle=typeof mdeCouleur==='function'?mdeCouleur(il):'#8A8F98';x.beginPath();x.arc(128,128,114,0,Math.PI*2);x.fill();
    if(typeof mdeTuile==='function')mdeTuile(x,im,30,30,196,il,true);tex.needsUpdate=true};
  peindre(null);if(typeof mdeLogo==='function')mdeLogo(il).then(function(im){if(im)peindre(im)});
  var mat=new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.5,roughness:.45,metalness:.2,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0,envMap:S.env,envMapIntensity:.8});
  mat.onBeforeCompile=function(sh){sh.uniforms.uNuit=MDV_U.uNuit;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNuit;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.05+uNuit*1.3;')};
  var grp=new T.Group(), s=Math.min(R.hp*.92,1.9);
  [1,-1].forEach(function(sg){var p=new T.Mesh(new T.PlaneGeometry(s,s),mat);p.position.set(0,R.yt+R.hp*.42,sg*(R.Da/2+.32));p.rotation.y=sg>0?0:Math.PI;grp.add(p)});
  grp.position.set(L.x,L.h,L.z);grp.rotation.y=L.ry;grp.name='mdv-logo-'+il.id;S.scene.add(grp);
}

/* ── Cnossos : le Labyrinthe, le Minotaure et la colonnade de l'agora ──
   Le Labyrinthe : huit murs concentriques (de 6 à 27 m), sept couloirs, un seul chemin. On entre face au sud (là où l'on
   arrive), chaque couloir se parcourt presque en entier (un mur en travers barre le raccourci) avant de laisser passer
   au couloir suivant, une fois dans un sens, une fois dans l'autre — jusqu'à la salle du centre, où le Minotaure de bronze
   garde le trésor (un tas d'or par payout). Autour, une colonnade circulaire à deux rangs de colonnes minoennes, coupée
   par les douze avenues. */
var MD_LAB={r0:6,pas:3,n:7,h:2.7,ep:.62,porte:2.3,entree:Math.PI/2};
function mdLabPlan(){
  if(mdLabPlan.p)return mdLabPlan.p;
  var L=MD_LAB, R=[];for(var k=0;k<=L.n;k++)R.push(L.r0+k*L.pas);
  // Les ouvertures : dans le mur k (de rayon R[k]), un passage vers le couloir intérieur ; des murs en travers.
  var ouv=[], trav=[], e=L.entree, sens=1;
  ouv[L.n]=e;
  for(var j=L.n;j>=1;j--){
    // Le couloir j (entre R[j-1] et R[j]) : on y entre à l'angle e ; la sortie (dans le mur R[j-1]) est juste à côté, de
    // l'autre côté d'un mur en travers : il faut faire le tour.
    var rm=(R[j-1]+R[j])/2, d=(L.porte*.5+1.6)/rm;
    trav.push({j:j,a:e+sens*d,r0:R[j-1],r1:R[j]});
    var sx=e+sens*2*d;ouv[j-1]=sx;e=sx;sens=-sens;
  }
  mdLabPlan.p={R:R,ouv:ouv,trav:trav};return mdLabPlan.p;
}
function mdvCnossos(S,I){
  var U=S.W.hub.urb, y0=U.placeH+MD_TROT_H, Lc={x:0,z:0,h:y0,ry:0}, P=new MdbP(), LP=mdLabPlan(), Lb=MD_LAB;
  var mur=function(r,a0,a1){
    // Un mur courbe : des blocs droits d'environ 2 m, chacun son obstacle (on ne traverse pas, la caméra passe au-dessus).
    var n=Math.max(1,Math.ceil(Math.abs(a1-a0)*r/2));
    for(var k=0;k<n;k++){var b0=a0+(a1-a0)*k/n, b1=a0+(a1-a0)*(k+1)/n, x0=Math.cos(b0)*r, z0=Math.sin(b0)*r, x1=Math.cos(b1)*r, z1=Math.sin(b1)*r;
      var mx=(x0+x1)/2, mz=(z0+z1)/2, l=Math.hypot(x1-x0,z1-z0)+.06, ry=Math.atan2(x1-x0,z1-z0);
      P.ici('tj').b('blanc',mx,Lb.h/2,mz,Lb.ep,Lb.h,l,ry);P.ici('pr').b('pierre',mx,Lb.h+.08,mz,Lb.ep+.14,.16,l,ry,0xE8E2D4);
      S.cols.push({x:mx,z:mz,r:l/2+Lb.ep,bx:true,hx:Lb.ep/2+.02,hz:l/2,c:Math.cos(ry),s:Math.sin(ry),h:Lb.h,y0:y0,lab:true})}
  };
  LP.R.forEach(function(r,k){
    var o=LP.ouv[k], w=Lb.porte/r;
    if(o==null)mur(r,0,Math.PI*2);else mur(r,o+w/2,o+Math.PI*2-w/2);
  });
  LP.trav.forEach(function(t){var x0=Math.cos(t.a)*t.r0, z0=Math.sin(t.a)*t.r0, x1=Math.cos(t.a)*t.r1, z1=Math.sin(t.a)*t.r1, mx=(x0+x1)/2, mz=(z0+z1)/2, l=t.r1-t.r0, ry=Math.atan2(x1-x0,z1-z0);
    P.ici('tj').b('blanc',mx,Lb.h/2,mz,Lb.ep,Lb.h,l,ry);P.ici('pr').b('pierre',mx,Lb.h+.08,mz,Lb.ep+.14,.16,l,ry,0xE8E2D4);
    S.cols.push({x:mx,z:mz,r:l/2+Lb.ep,bx:true,hx:Lb.ep/2+.02,hz:l/2,c:Math.cos(ry),s:Math.sin(ry),h:Lb.h,y0:y0,lab:true})});
  // L'entrée : deux piliers et deux grands braseros.
  var e=Lb.entree, Re=LP.R[Lb.n], ce=Math.cos(e), se=Math.sin(e), te=[-se,ce];
  [-1,1].forEach(function(sg){var x=ce*(Re+.4)+te[0]*sg*(Lb.porte/2+.5), z=se*(Re+.4)+te[1]*sg*(Lb.porte/2+.5);
    P.ici('tj').b('enduit',x,1.8,z,1.1,3.6,1.1,0,MDV_ROUGE_MIN);P.ici('pr').b('noir',x,3.7,z,1.35,.22,1.35);
    mdbBrasero(P,S,Lc,x+ce*1.6,0,z+se*1.6,1.2,true)});
  // La salle du centre : le dallage, le socle, le trésor.
  P.ici('tj').a('cyl','marbre',0,.06,0,2*(Lb.r0-.4),.12,2*(Lb.r0-.4),0,0,0,0xEDE5D2);
  P.a('cyl','pierre',0,.6,0,4.2,1.2,4.2);P.a('cyl','marbre',0,1.3,0,3.6,.2,3.6);
  var nPay=(S.D.payouts||[]).length, nT=Math.min(14,nPay);
  // (un tas de pièces par payout, plus haut quand il est gros ; des pièces ont glissé autour)
  for(var t=0;t<nT;t++){var a=t/14*Math.PI*2+.3, rr=3.3+(t%2)*.7, h=.22+Math.min(.5,((S.D.payouts[t]||{}).montant||1000)/7000), xa=Math.cos(a)*rr, za=Math.sin(a)*rr;
    P.ici('tj').a('tas','or',xa,0,za,1.05,h*2,1.05,a);
    P.ici('pr');for(var t2=0;t2<4;t2++){var b2=a*3+t2*1.7, d2=.62+.18*((t+t2)%3);P.a('disque','or',xa+Math.cos(b2)*d2,.02+.012*(t2%2),za+Math.sin(b2)*d2,.13,.02,.13,0,(t2%2)*.3,0)}}
  if(nPay>0){[[-2.6,-3.5],[2.6,-3.5]].forEach(function(q,i){if(i>=nPay)return;P.ici('tj').b('bois',q[0],.35,q[1],1,.7,.6,.5-i,0x6A4A32);P.b('or',q[0],.74,q[1],.9,.12,.5,.5-i)})}
  [0,1,2,3].forEach(function(q){var a=Math.PI/4+q*Math.PI/2;mdbBrasero(P,S,Lc,Math.cos(a)*4.6,0,Math.sin(a)*4.6,.9,true)});
  // La colonnade circulaire de l'agora (deux rangs, une toiture de tuiles), coupée au droit de chaque avenue.
  var r1=34, r2=37.6, hcm=4.2, rad=U.radiales, N=rad.length, dA=Math.PI*2/N;
  rad.forEach(function(a){
    // (l'entrée de chaque avenue : un passage de 6,6 m, assez pour un char)
    var g0=a+3.3/r2, g1=a+dA-3.3/r2, nb=Math.max(2,Math.round((g1-g0)*r2/3.1));
    for(var i=0;i<=nb;i++){var b=g0+(g1-g0)*i/nb;
      [r1,r2].forEach(function(r){var x=Math.cos(b)*r, z=Math.sin(b)*r;
        P.ici('tj').a('colmin','enduit',x,hcm/2-.1,z,.5,hcm-.2,.5,0,0,0,MDV_ROUGE_MIN);P.ici('pr').a('sph','noir',x,hcm-.06,z,.7,.3,.7);P.b('noir',x,hcm+.12,z,.74,.14,.74);
        S.cols.push({x:x,z:z,r:.32,h:hcm+.6})})}
    // L'architrave et le toit, bay par bay.
    for(var i2=0;i2<nb;i2++){var b0=g0+(g1-g0)*i2/nb, b1=g0+(g1-g0)*(i2+1)/nb, bm=(b0+b1)/2;
      [r1,r2].forEach(function(r){var x0=Math.cos(b0)*r, z0=Math.sin(b0)*r, x1=Math.cos(b1)*r, z1=Math.sin(b1)*r;
        P.ici('tj').b('enduit',(x0+x1)/2,hcm+.45,(z0+z1)/2,.62,.5,Math.hypot(x1-x0,z1-z0)+.08,Math.atan2(x1-x0,z1-z0),0x8A3B22)});
      var rm=(r1+r2)/2, xm=Math.cos(bm)*rm, zm=Math.sin(bm)*rm, lb=(b1-b0)*r2+.3;
      P.ici('tj').a('boite','tuiles',xm,hcm+1.08,zm,r2-r1+1.6,.14,lb,Math.atan2(Math.cos(bm),Math.sin(bm))+Math.PI/2,0,.14);
      P.b('enduit',xm,hcm+.72,zm,r2-r1,.08,lb,Math.atan2(Math.cos(bm),Math.sin(bm))+Math.PI/2,0xEFE3C8)}
  });
  // Des braseros sur l'agora, entre la colonnade et le Labyrinthe (ils encadrent chaque avenue).
  rad.forEach(function(a){var b=a+(MD_ETOILE.avenue/2+.9)/31;mdbBrasero(P,S,Lc,Math.cos(b)*31,0,Math.sin(b)*31,1)});
  mdvPoserPlan(I,Lc,P,40,400);
  // Le Minotaure de bronze, bras croisés, sur son socle (un vrai personnage figé dans le bronze, une tête de taureau).
  if(typeof mdMinotaure==='function')try{S.minotaure=mdMinotaure(S,0,y0+1.4,0,Math.atan2(Math.cos(LP.ouv[0]),Math.sin(LP.ouv[0])))}catch(er){console.warn('Minotaure :',er)}
  S.cols.push({x:0,z:0,r:2.2,h:9,y0:y0});
  S.tresorH=y0+1.4+6.2;
  S.labyrinthe={R:LP.R,ouv:LP.ouv,y:y0};
}
/* Un brasero : un trépied de bronze, sa vasque et son feu (allumé la nuit) ; il éclaire pour de bon (S.lumieres). */
function mdbBrasero(P,S,L,x,y,z,k,sacre){
  // Un trépied de bronze : trois pieds griffus qui s'écartent, un anneau qui les tient, la vasque, les braises ; le feu
  // la nuit (le feu sacré du Labyrinthe brûle aussi le jour, plus bas).
  k=k||1;var c=Math.cos(L.ry||0), s=Math.sin(L.ry||0), wx=L.x+x*c+z*s, wz=L.z-x*s+z*c, hv=1.32*k;
  var cur=P.cur;
  P.ici('tj');[0,1,2].forEach(function(i){var a=i/3*Math.PI*2+.4, ca=Math.cos(a), sa=Math.sin(a), r0=.42*k, r1=.2*k, h=hv-.06*k, rx=x+ca*(r0+r1)/2, rz=z+sa*(r0+r1)/2, inc=Math.atan2(r0-r1,h);
    P.a('cyl8','bronze',rx,y+h/2,rz,.055*k,Math.hypot(h,r0-r1),.055*k,-a,0,inc);
    P.ici('pr').a('sph','bronze',x+ca*r0,y+.05*k,z+sa*r0,.13*k,.1*k,.13*k);P.ici('tj')});
  P.ici('pr').a('anneau','bronze',x,y+.55*k,z,.64*k,.64*k,.64*k,0,Math.PI/2,0);
  P.ici('tj').a('vasque','bronze',x,y+hv+.17*k,z,.78*k,.34*k,.78*k);
  P.ici('pr').a('sph','braise',x,y+hv+.22*k,z,.58*k,.14*k,.58*k);
  P.ici('tj').a('cone',sacre?'feuSacre':'feu',x,y+hv+.62*k,z,.5*k,.85*k,.5*k);
  P.cur=cur;
  (S.lumieres=S.lumieres||[]).push({x:wx,y:L.h+y+hv+1.3*k,z:wz,feu:true,sol:L.h+y,halo:.62});
  S.cols.push({x:wx,z:wz,r:.45*k,h:hv+.4*k});
}
/* Le Minotaure de bronze : un vrai personnage (le skin du Minotaure, sans aura) figé bras croisés, trois fois plus grand
   qu'un homme, coulé dans le bronze ; sa tête est une tête de taureau (crâne, mufle, naseaux, oreilles, grandes cornes),
   posée sur l'os de la tête. */
function mdMinotaure(S,x,y,z,ry){
  var T=THREE, sk=mdSkin('minotaure'), s2=Object.assign({},sk,{p:Object.assign({},sk.p,{cornes:false,aura:null,cape:0x2A2420})});
  var P=mdPerso(s2,{corps:'h',teint:3});P.position.set(x,y,z);P.rotation.y=ry;P.scale.setScalar(3.1);P.name='md-minotaure';S.scene.add(P);P.statue=true;
  var M=mdVilleMats(S.env), br=M.bronze, brS=M.bronzeS||(M.bronzeS=mdvPatch(new T.MeshStandardMaterial({color:0x5C3E24,roughness:.5,metalness:.74,envMap:S.env,envMapIntensity:.6,skinning:true}),'bronze-s',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float p=smoothstep(.55,.8,mdN3(vMdPos*1.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.32,.26),p*.45);}')}));
  var essais=0, figer=function(){
    if(MD!==S||P.jete)return;
    if(!P.reel){if(++essais<60)setTimeout(figer,300);return}
    P.reel.pieces.forEach(function(m){m.material=brS;m.castShadow=true});
    P.traverse(function(o){if(o.isMesh&&!o.isSkinnedMesh){o.material=br;o.castShadow=true}});
    var A=P.reel.anim;if(typeof mdJouer==='function'){mdJouer(A,'bras',0);A.mixer.update(2.2)}
    // La tête de taureau, sur l'os de la tête (dans le repère du personnage au repos).
    var tpl=A.tpl, H=tpl.tete, b=A.os.Head, R=tpl.repos.Head;if(!H||!b||!R)return;
    var h=new T.Object3D();b.add(h);h.quaternion.copy(R.qW).invert();var o=R.pW;
    var piece=function(geo,px,py,pz,sx,sy,sz,rx,rz){var m=new T.Mesh(geo,br);m.position.set(px-o.x,py-o.y,pz-o.z);m.scale.set(sx,sy,sz);m.rotation.set(rx||0,0,rz||0);m.castShadow=true;h.add(m);return m};
    // (le crâne large et le front bombé, le chignon entre les cornes, le long chanfrein, le mufle carré et ses naseaux, la
    // mâchoire, le fanon sous la gorge ; les cornes en lyre : vers le dehors, puis vers le haut et l'avant)
    var sph=new T.SphereGeometry(1,22,16), cx=H.cx, cz=H.cz, yh=H.haut;
    piece(sph,cx,yh-.1,cz-.02,.18,.16,.19);
    piece(sph,cx,yh-.02,cz-.04,.12,.06,.1);
    piece(sph,cx,yh-.18,cz+.14,.12,.1,.17,-.32);
    piece(sph,cx,yh-.26,cz+.27,.105,.075,.07);
    [-1,1].forEach(function(sg){piece(sph,cx+sg*.045,yh-.255,cz+.325,.026,.02,.015);piece(sph,cx+sg*.1,yh-.07,cz+.1,.03,.03,.02)});
    piece(sph,cx,yh-.32,cz+.08,.1,.06,.13,-.15);
    piece(sph,cx,yh-.36,cz-.03,.12,.13,.14);
    [-1,1].forEach(function(sg){
      piece(new T.ConeGeometry(1,1,10),cx+sg*.2,yh-.09,cz-.05,.045,.13,.025,0,sg*1.85);
      var cv=new T.CatmullRomCurve3([new T.Vector3(cx+sg*.12,yh-.02,cz-.02),new T.Vector3(cx+sg*.3,yh-.01,cz+.0),new T.Vector3(cx+sg*.46,yh+.08,cz+.05),new T.Vector3(cx+sg*.52,yh+.26,cz+.12),new T.Vector3(cx+sg*.47,yh+.4,cz+.16)]);
      var g=new T.TubeGeometry(cv,28,.055,12,false), p=g.attributes.position;
      for(var i=0;i<=28;i++){var f=i/28, c=cv.getPointAt(f), e=1-f*.88;for(var k=0;k<=12;k++){var q=i*13+k;p.setXYZ(q,c.x+(p.getX(q)-c.x)*e,c.y+(p.getY(q)-c.y)*e,c.z+(p.getZ(q)-c.z)*e)}}
      g.computeVertexNormals();var m=new T.Mesh(g,br);m.position.set(-o.x,-o.y,-o.z);m.castShadow=true;h.add(m);
    });
  };
  figer();
  return P;
}
