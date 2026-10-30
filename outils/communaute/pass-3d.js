/* ══════════════════════════════════════════════════════════════════════
   LE PASS : L'OUVERTURE D'UN COFFRE EN 3D (outils/communaute/pass-3d.js, préfixe ps3, état PS3)
   Demande de l'utilisateur, 30 octobre 2026 : « l'animation de l'ouverture des coffres, fais-moi une vraie animation 3D
   de qualité, quelque chose avec un vrai effet wow ». Une scène three.js (r128, chargée à la demande par m3Charger, comme le
   monde) derrière la fenêtre d'ouverture (#ps-ouv) :
   · le coffre en volume, à la matière de son dieu — Hermès le bronze, Ploutos l'argent, Midas l'or, le Minotaure
     l'obsidienne, ses cornes et ses filets — tombe du ciel et se pose (le sol tremble, la poussière s'écarte) ;
   · il tremble de plus en plus, la lumière fuit par la fente et ses filets s'allument ; plus la rareté est haute, plus
     l'attente est longue, et la lumière monte d'un palier à chaque battement (Mortel, puis Héroïque, Titan…) ;
   · le couvercle saute : une colonne de lumière à la couleur de la rareté, une onde au sol, l'éclat (bloom), une
     poussière de lumière qui s'élève ; Divin et Primordial ajoutent des rayons qui tournent et la caméra qui tourne ;
   · une relique de cristal sort du coffre, monte, éclate : la carte de l'objet (le HTML de toujours) prend sa place ;
   · un doublon : des pièces Δ jaillissent (l'objet se change en deltas).
   Ni confettis, ni son. Un clic passe au résultat ; Échap ferme. Sans WebGL, sans three (hors ligne) ou en mouvement réduit :
   l'ouverture d'avant, en CSS (pass.js).
   ══════════════════════════════════════════════════════════════════════ */
var PS3={pret:false,ch:null,ko:false,ren:null,comp:null,rp:null,bloom:null,env:null,raf:0,S:null,gl:null};
// La matière de chaque coffre : le bois (ou la pierre) du corps, le métal des ferrures, les filets lumineux.
var PS3_COF={
  bronze:{corps:0x2b1a10,metal:0xB8733A,rugo:.32,bois:.62},
  argent:{corps:0x1b1e25,metal:0xCDD3DC,rugo:.2,bois:.5},
  or:{corps:0x15110d,metal:0xE3AA3C,rugo:.16,bois:.45},
  minotaure:{corps:0x0b0a10,metal:0xD9A441,rugo:.18,bois:.3,cornes:true}
};
// Ce que chaque rareté met en scène : l'attente (s), la colonne, la poussière de lumière, les rayons, l'éclat, la caméra.
var PS3_R={
  commun:{att:.95,col:.6,mot:70,ray:0,bl:.5,orb:.05},
  peucommun:{att:1.05,col:.72,mot:100,ray:0,bl:.62,orb:.07},
  rare:{att:1.2,col:.85,mot:140,ray:0,bl:.75,orb:.12},
  epique:{att:1.4,col:1,mot:180,ray:5,bl:.9,orb:.2},
  legendaire:{att:1.7,col:1.2,mot:230,ray:8,bl:1.08,orb:.3},
  mythique:{att:2,col:1.42,mot:290,ray:12,bl:1.25,orb:.42}
};
var PS3_ORDRE=['commun','peucommun','rare','epique','legendaire','mythique'];
var PS3_EXTRAS=['geometries/RoundedBoxGeometry','environments/RoomEnvironment'];

/* ── Charger three (une fois) : le cœur et le post-traitement de m3Charger, puis nos trois extras ── */
function ps3Webgl(){
  if(PS3.gl!=null)return PS3.gl;
  try{var c=document.createElement('canvas');PS3.gl=!!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(_){PS3.gl=false}
  return PS3.gl;
}
function ps3Prechauffer(){
  if(PS3.pret||PS3.ch||PS3.ko||!ps3Webgl()||typeof m3Charger!=='function'||typeof m3Script!=='function')return PS3.ch;
  var base=['https://cdn.jsdelivr.net/npm/three@0.128.0/','https://unpkg.com/three@0.128.0/'];
  PS3.ch=m3Charger().then(function(){
    return PS3_EXTRAS.reduce(function(pr,nom){return pr.then(function(){
      if(THREE[nom.split('/')[1]])return;
      return m3Script(base.map(function(b){return b+'examples/js/'+nom+'.js'})).catch(function(){});
    })},Promise.resolve());
  }).then(function(){
    PS3.pret=!!(window.THREE&&THREE.EffectComposer&&THREE.RenderPass&&THREE.UnrealBloomPass&&THREE.ShaderPass);
    if(!PS3.pret)PS3.ko=true;
  }).catch(function(){PS3.ko=true});
  return PS3.ch;
}

/* ── Le moteur : un seul rendu (le canevas revient à chaque ouverture), une scène par ouverture ── */
function ps3Moteur(){
  if(PS3.ren)return PS3.ren;
  var T=THREE, r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
  r.setClearColor(0x000000,1);
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;
  r.domElement.className='ps3-cv';r.domElement.setAttribute('aria-hidden','true');
  var pm=new T.PMREMGenerator(r);
  PS3.env=T.RoomEnvironment?pm.fromScene(new T.RoomEnvironment(),.04).texture:null;
  pm.dispose();
  // Le post-traitement en demi-flottants (sinon les dégradés sombres de la lueur font des marches), puis la sortie en sRGB
  // avec un tramage d'un 255e (la passe finale maison).
  var hf={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.HalfFloatType};
  PS3.comp=new T.EffectComposer(r,new T.WebGLRenderTarget(256,256,hf));
  PS3.rp=new T.RenderPass(new T.Scene(),new T.PerspectiveCamera());
  PS3.bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.5,.38,.92);
  [PS3.bloom.renderTargetBright].concat(PS3.bloom.renderTargetsHorizontal||[],PS3.bloom.renderTargetsVertical||[]).forEach(function(x){if(x&&x.texture)x.texture.type=T.HalfFloatType});
  var sortie=new T.ShaderPass({uniforms:{tDiffuse:{value:null}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;float rnd(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 s=LinearTosRGB(vec4(max(c.rgb,0.),1.)).rgb;s+=(rnd(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(s,1.);}'});
  PS3.comp.addPass(PS3.rp);PS3.comp.addPass(PS3.bloom);PS3.comp.addPass(sortie);
  PS3.ren=r;
  return r;
}

/* ── Les textures dessinées (une lueur ronde, la pièce Δ) ── */
function ps3Lueur(){
  var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'), g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);
}
function ps3Runes(){
  var N=1024, c=document.createElement('canvas');c.width=c.height=N;var x=c.getContext('2d'), m=N/2;
  x.translate(m,m);x.strokeStyle='#fff';x.fillStyle='#fff';x.lineCap='square';
  [[.47,3],[.42,1.5],[.3,2],[.27,1]].forEach(function(r){x.lineWidth=r[1]*2;x.beginPath();x.arc(0,0,N*r[0],0,Math.PI*2);x.stroke()});
  // le méandre (la grecque) entre les deux cercles du milieu
  var n=40, r0=N*.31, r1=N*.405;x.lineWidth=5;
  for(var i=0;i<n;i++){
    x.save();x.rotate(i/n*Math.PI*2);var w=(r1-r0), a=Math.PI*2*r0/n*.9;
    x.beginPath();x.moveTo(-a/2,-r0);x.lineTo(-a/2,-r0-w*.85);x.lineTo(a/2,-r0-w*.85);x.lineTo(a/2,-r0-w*.3);x.lineTo(-a/6,-r0-w*.3);x.lineTo(-a/6,-r0-w*.6);x.lineTo(a/4,-r0-w*.6);x.stroke();x.restore();
  }
  // l'alphabet grec, tout autour
  var L='ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';x.font='700 '+Math.round(N*.034)+'px Georgia, serif';x.textAlign='center';x.textBaseline='middle';
  for(var j=0;j<L.length;j++){x.save();x.rotate(j/L.length*Math.PI*2);x.fillText(L[j],0,-N*.445);x.restore()}
  // des repères fins, comme un cadran
  x.lineWidth=2;for(var k=0;k<120;k++){x.save();x.rotate(k/120*Math.PI*2);x.beginPath();x.moveTo(0,-N*.27);x.lineTo(0,-N*.27+(k%5?8:18));x.stroke();x.restore()}
  return new THREE.CanvasTexture(c);
}
function ps3Delta(){
  var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');
  x.fillStyle='#E7C25A';x.fillRect(0,0,128,128);
  x.strokeStyle='#8A6512';x.lineWidth=7;x.beginPath();x.arc(64,64,52,0,Math.PI*2);x.stroke();
  x.lineWidth=9;x.lineJoin='round';x.strokeStyle='#5E4300';x.beginPath();x.moveTo(64,30);x.lineTo(96,90);x.lineTo(32,90);x.closePath();x.stroke();
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}

/* ── La scène : le coffre, le sol, les lumières, la colonne, les rayons, l'onde, la poussière, la relique, les pièces ── */
function ps3Scene(t,rar,doublon){
  var T=THREE, M=PS3_COF[t]||PS3_COF.bronze, Rg=PS3_R[rar]||PS3_R.commun, col=new T.Color((PS_RARE[rar]||PS_RARE.commun).c);
  var S={T:T,M:M,Rg:Rg,col:col,rar:rar,doublon:!!doublon,t0:0,sc:new T.Scene(),cam:new T.PerspectiveCamera(32,1,.1,120),tex:[],vit:false};
  var sc=S.sc;sc.background=new T.Color(0x000000);sc.fog=new T.FogExp2(0x000000,.07);
  if(PS3.env)sc.environment=PS3.env;
  var lueur=ps3Lueur();S.tex.push(lueur);
  var rb=function(w,h,d,r){return T.RoundedBoxGeometry?new T.RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d)};
  var mat=function(o){return new T.MeshStandardMaterial(o)};
  var bois=mat({color:M.corps,roughness:Math.max(.45,M.bois),metalness:.1,envMapIntensity:.25});
  var metal=mat({color:M.metal,roughness:M.rugo,metalness:1,envMapIntensity:.85});
  var filet=new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false});
  S.filet=filet;
  // Le coffre : le corps, ses ferrures, la serrure ; le couvercle bombé tourne autour de sa charnière (à l'arrière).
  var cof=new T.Group();S.cof=cof;sc.add(cof);
  var corps=new T.Mesh(rb(2.4,1.2,1.5,.07),bois);corps.position.y=.6;cof.add(corps);
  var bandes=[[-.86,0],[.86,0]];
  bandes.forEach(function(b){var m=new T.Mesh(rb(.18,1.24,1.55,.03),metal);m.position.set(b[0],.6,0);cof.add(m);
    var f=new T.Mesh(new T.PlaneGeometry(.035,.95),filet);f.position.set(b[0],.6,.778);cof.add(f)});
  var bas=new T.Mesh(rb(2.48,.13,1.58,.03),metal);bas.position.y=.065;cof.add(bas);
  var haut=new T.Mesh(rb(2.46,.11,1.56,.03),metal);haut.position.y=1.15;cof.add(haut);
  var fh=new T.Mesh(new T.PlaneGeometry(2.2,.025),filet);fh.position.set(0,1.15,.786);cof.add(fh);
  [[-1.16,-.71],[1.16,-.71],[-1.16,.71],[1.16,.71]].forEach(function(p){var m=new T.Mesh(rb(.16,1.26,.16,.03),metal);m.position.set(p[0],.6,p[1]);cof.add(m)});
  var serr=new T.Mesh(rb(.38,.46,.09,.03),metal);serr.position.set(0,.98,.79);cof.add(serr);
  var trou=new T.Mesh(new T.CircleGeometry(.055,24),filet);trou.position.set(0,1.0,.84);cof.add(trou);
  var fente=new T.Mesh(new T.PlaneGeometry(.035,.1),filet);fente.position.set(0,.93,.84);cof.add(fente);
  // L'intérieur : un puits de lumière (le fond s'allume à l'ouverture).
  var fond=new T.Mesh(new T.PlaneGeometry(2.2,1.3),new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false}));
  fond.rotation.x=-Math.PI/2;fond.position.y=1.08;cof.add(fond);S.fond=fond;
  // La fente : la lumière qui fuit entre le corps et le couvercle.
  var fuite=new T.Mesh(new T.BoxGeometry(2.36,.03,1.46),new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false}));
  fuite.position.y=1.215;cof.add(fuite);S.fuite=fuite;
  // Le couvercle : un demi-cylindre aplati, ses ferrures, son moraillon ; le groupe pivote à l'arrière.
  var piv=new T.Group();piv.position.set(0,1.2,-.75);cof.add(piv);S.piv=piv;
  var dome=new T.CylinderGeometry(.75,.75,2.4,48,1,false,0,Math.PI);dome.rotateZ(Math.PI/2);dome.scale(1,.72,1);
  var cv=new T.Mesh(dome,bois);cv.position.z=.75;piv.add(cv);
  bandes.forEach(function(b){var g=new T.CylinderGeometry(.775,.775,.18,48,1,false,0,Math.PI);g.rotateZ(Math.PI/2);g.scale(1,.72,1);
    var m=new T.Mesh(g,metal);m.position.set(b[0],0,.75);piv.add(m)});
  var bord=new T.Mesh(rb(2.46,.1,1.56,.03),metal);bord.position.set(0,.05,.75);piv.add(bord);
  var mor=new T.Mesh(rb(.22,.3,.08,.03),metal);mor.position.set(0,-.02,1.53);piv.add(mor);
  var fc=new T.Mesh(new T.PlaneGeometry(2.2,.022),filet);fc.position.set(0,.05,1.535);piv.add(fc);
  // le dessous du couvercle : un panneau sombre (on le voit une fois le coffre ouvert), éclairé par le dedans
  var dessous=new T.Mesh(new T.PlaneGeometry(2.34,1.44),mat({color:0x0d0c10,roughness:.7,metalness:.2,envMapIntensity:.2}));
  dessous.rotation.x=Math.PI/2;dessous.position.set(0,0,.75);piv.add(dessous);
  // Le Minotaure : deux cornes d'or, effilées, qui s'écartent du couvercle.
  if(M.cornes)[-1,1].forEach(function(s){
    var cb=new T.CatmullRomCurve3([new T.Vector3(s*.75,.32,.75),new T.Vector3(s*1.12,.55,.78),new T.Vector3(s*1.32,.98,.86),new T.Vector3(s*1.22,1.38,.95)]);
    var g=new T.TubeGeometry(cb,40,.11,14,false), P=g.attributes.position, n=40;
    for(var i=0;i<=n;i++){var c=cb.getPointAt(i/n), k=1-.88*i/n;for(var j=0;j<=14;j++){var a=i*15+j;P.setXYZ(a,c.x+(P.getX(a)-c.x)*k,c.y+(P.getY(a)-c.y)*k,c.z+(P.getZ(a)-c.z)*k)}}
    g.computeVertexNormals();
    var m=new T.Mesh(g,mat({color:0xEDE3CF,roughness:.35,metalness:.3,envMapIntensity:.9}));piv.add(m);
  });
  cof.traverse(function(o){if(o.isMesh&&o.material!==filet&&o.material.type!=='MeshBasicMaterial'){o.castShadow=true;o.receiveShadow=true}});
  // Le sol : sombre, presque miroir ; sa lueur à la couleur de la rareté.
  var sol=new T.Mesh(new T.CircleGeometry(60,64),mat({color:0x070708,roughness:.82,metalness:0,envMapIntensity:.06}));
  sol.rotation.x=-Math.PI/2;sc.add(sol);
  // l'ombre de contact : une tache noire et douce sous le coffre (elle suit sa chute)
  var omb=new T.Mesh(new T.PlaneGeometry(3.8,2.9),new T.MeshBasicMaterial({map:lueur,color:0x000000,transparent:true,opacity:.85,depthWrite:false}));
  omb.rotation.x=-Math.PI/2;omb.position.y=.012;sc.add(omb);S.omb=omb;
  // le cercle des runes : un méandre grec et les lettres de l'alphabet, qui s'allume au sol pendant l'attente et tourne
  var rt=ps3Runes();S.tex.push(rt);
  var runes=new T.Mesh(new T.PlaneGeometry(6.4,6.4),new T.MeshBasicMaterial({map:rt,color:col.clone(),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  runes.rotation.x=-Math.PI/2;runes.position.y=.015;sc.add(runes);S.runes=runes;
  var halo=new T.Mesh(new T.PlaneGeometry(5.5,5.5),new T.MeshBasicMaterial({map:lueur,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  halo.rotation.x=-Math.PI/2;halo.position.y=.01;sc.add(halo);S.halo=halo;
  // Les lumières : la clé (et ses ombres), le contre-jour à la couleur de la rareté, le dedans du coffre.
  sc.add(new T.HemisphereLight(0x9fb0ff,0x000000,.12));
  var cle=new T.SpotLight(0xfff3e0,3,30,.24,.85,1.4);cle.position.set(3.2,8.5,6);cle.target.position.set(0,.7,0);sc.add(cle);sc.add(cle.target);
  var contre=new T.SpotLight(col,2.6,24,.3,.9,1.2);contre.position.set(-3.5,5.5,-6);contre.target.position.set(0,1,0);sc.add(contre);sc.add(contre.target);S.contre=contre;
  var face=new T.PointLight(0xffe7c7,.35,20,2);face.position.set(0,1.6,5);sc.add(face);
  var dedans=new T.PointLight(col,0,9,2);dedans.position.set(0,1.5,.1);sc.add(dedans);S.dedans=dedans;
  // La colonne de lumière (un cylindre ouvert, plus clair au pied et sur les bords, qui ruisselle) et son cœur.
  var colonne=function(rb0,rh,a){
    var g=new T.CylinderGeometry(rh,rb0,10,64,1,true);g.translate(0,5,0);
    var m=new T.ShaderMaterial({uniforms:{c:{value:col.clone()},k:{value:0},t:{value:0},a:{value:a}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:'varying vec2 vU;varying float vF;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=1.-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 c;uniform float k;uniform float t;uniform float a;varying vec2 vU;varying float vF;void main(){float h=pow(1.-vU.y,1.5);float s=.78+.22*sin(vU.y*34.-t*6.+vU.x*25.13);float al=h*(.5+.5*pow(vF,1.3))*s*k*a;gl_FragColor=vec4(c*al,al);}'});
    var o=new T.Mesh(g,m);o.position.y=1.15;o.scale.y=.001;sc.add(o);return o;
  };
  S.col=colonne(.62,1.25,.55);S.coeur=colonne(.22,.42,1.5);
  // Les rayons (Épique et au-dessus) : des pales de lumière qui tournent autour de l'axe.
  S.rayons=new T.Group();S.rayons.position.y=1.2;sc.add(S.rayons);
  for(var i=0;i<Rg.ray;i++){
    var g=new T.PlaneGeometry(.42,8);g.translate(0,4,0);
    var m=new T.ShaderMaterial({uniforms:{c:{value:col.clone()},k:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform vec3 c;uniform float k;varying vec2 vU;void main(){float x=1.-abs(vU.x-.5)*2.;float a=pow(1.-vU.y,1.8)*x*x*k;gl_FragColor=vec4(c*a,a);}'});
    var p=new T.Mesh(g,m), ang=i/Rg.ray*Math.PI*2;p.rotation.order='YXZ';p.rotation.y=ang;p.rotation.z=.32+.22*((i*37)%5)/5;S.rayons.add(p);
  }
  // L'onde au sol : deux anneaux qui s'élargissent.
  S.ondes=[0,1].map(function(){var m=new T.Mesh(new T.RingGeometry(.92,1,96),new T.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
    m.rotation.x=-Math.PI/2;m.position.y=.02;sc.add(m);return m});
  // La poussière de l'atterrissage : un anneau de grains gris qui s'écarte.
  S.pous=ps3Grains(sc,48,new T.Color(0x8e8e93));
  // La poussière de lumière : attirée par la fente pendant l'attente, puis elle s'élève dans la colonne.
  S.mots=ps3Grains(sc,Rg.mot,col);
  // La relique : un cristal à facettes à la couleur de la rareté, et son halo.
  var cr=new T.OctahedronGeometry(.4,0);cr.scale(1,1.55,1);
  var relique=new T.Mesh(cr,mat({color:col,emissive:col,emissiveIntensity:1.1,roughness:.08,metalness:.35,flatShading:true,envMapIntensity:1.6,transparent:true,opacity:0}));
  relique.position.set(0,.9,0);relique.scale.setScalar(.01);sc.add(relique);S.rel=relique;
  var aura=new T.Sprite(new T.SpriteMaterial({map:lueur,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  aura.scale.setScalar(2.6);relique.add(aura);S.aura=aura;
  // Les pièces Δ d'un doublon.
  if(doublon){
    var dt=ps3Delta();S.tex.push(dt);
    var ors=mat({color:0xE7C25A,roughness:.22,metalness:1,envMapIntensity:1.3}), face2=mat({map:dt,roughness:.3,metalness:.85,envMapIntensity:1.2});
    var pg=new T.CylinderGeometry(.17,.17,.035,32);
    S.pieces=[];
    for(var k=0;k<16;k++){var pc=new T.Mesh(pg,[ors,face2,face2]);pc.castShadow=true;pc.visible=false;sc.add(pc);
      var an=k/16*Math.PI*2+Math.random()*.3, vr=1.1+Math.random()*1.6;
      S.pieces.push({m:pc,p:new T.Vector3(0,1.25,0),v:new T.Vector3(Math.cos(an)*vr,4.2+Math.random()*2.4,Math.sin(an)*vr*.8+.6),w:new T.Vector3(Math.random()*14-7,Math.random()*6-3,Math.random()*14-7),pose:false})}
  }
  return S;
}
// Des grains de lumière (points ronds et doux, additifs) : leurs positions vivent dans un tableau mis à jour à chaque image.
function ps3Grains(sc,n,col){
  var T=THREE, g=new T.BufferGeometry(), P=new Float32Array(n*3), Z=new Float32Array(n), A=new Float32Array(n);
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('sz',new T.BufferAttribute(Z,1));g.setAttribute('al',new T.BufferAttribute(A,1));
  var m=new T.ShaderMaterial({uniforms:{c:{value:col.clone()},px:{value:400}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'attribute float sz;attribute float al;varying float vA;uniform float px;void main(){vA=al;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*px/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);a=a*a*vA;gl_FragColor=vec4(mix(c,vec3(1.),.4)*a,a);}'});
  var o=new T.Points(g,m);o.frustumCulled=false;sc.add(o);
  var G=[];for(var i=0;i<n;i++)G.push({p:new T.Vector3(),v:new T.Vector3(),vie:0,dur:1,sz:.05+Math.random()*.09,ph:Math.random()*6.28,etat:0});
  return {o:o,g:g,P:P,Z:Z,A:A,G:G,n:n};
}

/* ── Le cadrage : le coffre se pose au pied de la scène HTML, sa relique monte jusqu'à la carte ── */
function ps3Cadrer(S){
  var T=THREE, r=PS3.ren, W=window.innerWidth, H=window.innerHeight;
  r.setSize(W,H,false);PS3.comp.setSize(W,H);
  var ov=document.getElementById('ps-ouv'), sc=ov&&ov.querySelector('.ps-ouv-sc'), ob=ov&&ov.querySelector('.ps-ouv-obj');
  var R=sc?sc.getBoundingClientRect():{left:W/2-160,width:320,top:H/2-170,bottom:H/2+170};
  var px=Math.min(250,R.width*(W<600?.62:.8)), cx=R.left+R.width/2, cy=R.bottom-122;
  var tan=Math.tan(T.MathUtils.degToRad(S.cam.fov/2));
  S.dist=2.5*H/(2*tan*px);S.cx=cx;S.cy=cy;S.W=W;S.H=H;
  S.cam.aspect=W/H;S.cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);S.cam.updateProjectionMatrix();
  ps3Camera(S,0,1.06,0);
  // La relique monte jusqu'au centre de la carte HTML (l'intersection du rayon de ce point avec le plan du coffre).
  var O=ob?ob.getBoundingClientRect():{left:cx-100,width:200,top:R.top,height:176};
  var nd=new T.Vector2(((O.left+O.width/2)/W)*2-1,-((O.top+O.height/2)/H)*2+1), rc=new T.Raycaster();
  S.cam.updateMatrixWorld();rc.setFromCamera(nd,S.cam);
  var pt=new T.Vector3();if(rc.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),0),pt)){S.relY=Math.max(2,Math.min(4.6,pt.y));S.relX=pt.x}else{S.relY=3;S.relX=0}
  var pts=r.getPixelRatio()*H*.5;S.mots.o.material.uniforms.px.value=pts;S.pous.o.material.uniforms.px.value=pts;
  PS3.bloom.resolution.set(W,H);
}
// La caméra tourne autour du coffre (az), s'approche (k : la distance relative) et tremble (sec).
function ps3Camera(S,az,k,sec){
  var d=S.dist*k, el=.21, cible=new THREE.Vector3(0,.95,0);
  S.cam.position.set(Math.sin(az)*Math.cos(el)*d,cible.y+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);
  if(sec){S.cam.position.x+=(Math.random()-.5)*sec;S.cam.position.y+=(Math.random()-.5)*sec}
  S.cam.lookAt(cible);
}

/* ── Jouer : le minutage, puis une image après l'autre ── */
function ps3Jouer(ov,t,o,R,r){
  if(!PS3.pret||!ps3Webgl())return null;
  try{ps3Moteur()}catch(e){PS3.ko=true;return null}
  ps3Arreter();
  var S;try{S=ps3Scene(t,o.r,r.doublon)}catch(e){console.error('pass 3d :',e);return null}
  var Rg=S.Rg;
  // Le minutage (s) : la chute, l'impact, l'attente, l'ouverture, la relique, la carte, le texte.
  S.tImp=.55;S.tAnt=.85;S.tOuv=S.tAnt+Rg.att;S.tRev=S.tOuv+1.05;S.tTxt=S.tRev+.45;
  // Les paliers de lumière de l'attente : de la plus petite rareté jusqu'à la sienne.
  var i=PS3_ORDRE.indexOf(o.r);S.paliers=PS3_ORDRE.slice(0,Math.max(1,i+1)).map(function(k){return new THREE.Color(PS_RARE[k].c)});
  S.vue=new THREE.Color();
  var cv=PS3.ren.domElement;ov.insertBefore(cv,ov.firstChild);
  PS3.rp.scene=S.sc;PS3.rp.camera=S.cam;PS3.S=S;
  ps3Cadrer(S);
  S.t0=performance.now();S.prec=S.t0;
  var boucle=function(now){
    if(PS3.S!==S)return;
    PS3.raf=requestAnimationFrame(boucle);
    if(window.innerWidth!==S.W||window.innerHeight!==S.H)ps3Cadrer(S);
    var dt=Math.min(.05,(now-S.prec)/1000);S.prec=now;
    if(PS3.tFixe!=null){if(S.fixe!==PS3.tFixe){S.fixe=PS3.tFixe;S.tf=S.tf||0;if(S.tf>S.fixe)S.tf=0;while(S.tf<S.fixe){S.tf=Math.min(S.fixe,S.tf+1/60);ps3Image(S,S.tf,1/60)}}}
    else ps3Image(S,(now-S.t0)/1000,dt);
    PS3.comp.render(dt);
  };
  PS3.raf=requestAnimationFrame(boucle);
  return {rev:S.tRev,txt:S.tTxt};
}
// Passer au résultat (un clic pendant la scène) : le coffre s'ouvre tout de suite, la carte suit.
function ps3Passer(){
  var S=PS3.S;if(!S||S.vit)return false;
  var t=(performance.now()-S.t0)/1000;
  // la carte paraît déjà : le clic ne fait rien (il ne ferme pas la fenêtre avant que le texte soit posé)
  if(t>=S.tRev)return t<S.tTxt+.8?{rien:true}:false;
  S.vit=true;var cible=Math.max(t,S.tOuv-.02);S.t0-=(cible-t)*1000;
  // la carte et le texte n'attendent plus que la relique (0,6 s)
  S.tRev=cible+.6;S.tTxt=S.tRev+.3;
  return {rev:.6,txt:.9};
}
function ps3Arreter(){
  if(PS3.raf)cancelAnimationFrame(PS3.raf);PS3.raf=0;
  var S=PS3.S;PS3.S=null;if(!S)return;
  S.sc.traverse(function(o){
    if(o.geometry)o.geometry.dispose();
    var m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(function(x){x.dispose()});
  });
  S.tex.forEach(function(x){x.dispose()});
  var cv=PS3.ren&&PS3.ren.domElement;if(cv&&cv.parentNode)cv.parentNode.removeChild(cv);
}

/* ── Une image : tout ce qui bouge, à l'instant t (s) ── */
function ps3Ease(x){return 1-Math.pow(1-Math.max(0,Math.min(1,x)),3)}
function ps3Image(S,t,dt){
  var T=THREE, Rg=S.Rg, cof=S.cof, ouvert=t>=S.tOuv, u=t-S.tOuv;
  // 1. La chute et l'impact (un petit rebond), puis le coffre se tasse et revient.
  var y=0;
  if(t<S.tImp){var f=t/S.tImp;y=4.6*(1-f*f)}
  else if(t<S.tAnt){var b=(t-S.tImp)/(S.tAnt-S.tImp);y=.16*Math.sin(b*Math.PI)*(1-b)}
  cof.position.y=y;
  var sq=t>=S.tImp&&t<S.tImp+.18?1-.07*Math.sin((t-S.tImp)/.18*Math.PI):1;
  if(ouvert&&u<.3)sq*=1-.05*Math.sin(u/.3*Math.PI);
  cof.scale.set(1+(1-sq)*.6,sq,1+(1-sq)*.6);
  var hs=Math.min(1,y/4.6);S.omb.scale.setScalar(1+hs*.8);S.omb.material.opacity=.85*(1-hs*.85);
  // 2. L'attente : le coffre tremble de plus en plus, la lumière monte d'un palier à chaque battement.
  var ant=t>=S.tAnt&&!ouvert?(t-S.tAnt)/Rg.att:ouvert?1:0;
  var amp=!ouvert&&t>=S.tAnt?(.004+.028*ant*ant)*(1+PS3_ORDRE.indexOf(S.rar)*.12):0;
  cof.rotation.z=amp?Math.sin(t*57)*amp:0;cof.rotation.x=amp?Math.sin(t*43+1)*amp*.5:0;
  var np=S.paliers.length, pi=ouvert?np-1:Math.min(np-1,Math.floor(ant*np)), pf=ouvert?1:(ant*np)%1;
  S.vue.copy(S.paliers[pi]);
  var bat=!ouvert&&t>=S.tAnt?Math.exp(-pf*7):0;
  var lum=t<S.tAnt?0:ouvert?Math.max(.6,2.6*Math.exp(-u*1.6)):(.25+1.5*ant)+bat*1.2;
  S.filet.color.copy(S.vue).multiplyScalar(lum*1.4);
  S.fuite.material.color.copy(S.vue).multiplyScalar(ouvert?0:lum*2.2);
  // à chaque palier, le couvercle se soulève un instant (il veut s'ouvrir)
  var leve=!ouvert&&t>=S.tAnt?.045*bat+.012*Math.sin(t*31)*ant:0;
  // 3. L'ouverture : le couvercle saute (un ressort amorti), le dedans s'allume, la colonne monte.
  var ang=0;
  if(ouvert){var w=11, z=.32;ang=1.98*(1-Math.exp(-z*w*u)*Math.cos(w*Math.sqrt(1-z*z)*u))}
  S.piv.rotation.x=-(ang+leve);
  S.fond.material.color.copy(S.vue).multiplyScalar(ouvert?1.2+1.1*Math.exp(-u*2.5):lum*.3);
  S.dedans.color.copy(S.vue);S.dedans.intensity=ouvert?2.5+6*Math.exp(-u*2.2):lum*.6;
  S.contre.color.copy(S.vue);
  var cp=ouvert?ps3Ease(u/.45):0, souffle=1+.08*Math.sin(t*2.4);
  S.col.scale.y=Math.max(.001,cp);S.col.material.uniforms.k.value=cp*Rg.col*(.75+.9*Math.exp(-u*1.8))*souffle;S.col.material.uniforms.t.value=t;S.col.material.uniforms.c.value.copy(S.vue);
  S.coeur.scale.y=Math.max(.001,ouvert?ps3Ease(u/.3):0);S.coeur.material.uniforms.k.value=(ouvert?1:0)*Rg.col*(.5+.8*Math.exp(-u*2.4));S.coeur.material.uniforms.t.value=t*1.4;S.coeur.material.uniforms.c.value.copy(S.vue);
  S.rayons.rotation.y=t*.35;S.rayons.children.forEach(function(p,i){p.material.uniforms.k.value=ouvert?ps3Ease(u/.6)*(.28+.12*Math.sin(t*1.7+i))*(1+1.4*Math.exp(-u*2)):0;p.material.uniforms.c.value.copy(S.vue)});
  S.runes.material.color.copy(S.vue);S.runes.rotation.z=t*.12;
  S.runes.material.opacity=t<S.tAnt?0:ouvert?.28+.5*Math.exp(-u*2.2):(.08+.42*ant)*(1+.6*bat);
  S.runes.scale.setScalar(ouvert?1+.06*ps3Ease(u/.6):1);
  S.halo.material.color.copy(S.vue);S.halo.material.opacity=t<S.tAnt?0:ouvert?.3+.35*Math.exp(-u*1.5):.06+.2*ant;
  // L'onde au sol, à l'impact (petite, grise) et à l'ouverture (deux anneaux à la couleur de la rareté).
  S.ondes.forEach(function(o,i){
    var d=ouvert?u-i*.16:-1;
    if(d>=0&&d<1.3){var e=ps3Ease(d/1.3);o.scale.setScalar(1+e*(6+i*2));o.material.opacity=(1-e)*(.9-i*.3);o.material.color.copy(S.vue)}
    else o.material.opacity=0;
  });
  // 4. Les grains : la poussière de l'impact, la lumière qui tourne vers la fente puis s'élève.
  ps3Poussiere(S,t,dt);ps3Lumiere(S,t,dt,ouvert,u);
  // 5. La relique : elle sort, monte en tournant jusqu'à la carte, puis éclate (la carte HTML prend sa place).
  var rel=S.rel;
  if(ouvert&&t<S.tRev+.3){
    var a=ps3Ease((u-.12)/(S.tRev-S.tOuv-.12));
    rel.position.set(S.relX*a,1+(S.relY-1)*a,0);
    rel.rotation.y+=dt*(1.5+11*(1-a));rel.rotation.x=.25*Math.sin(t*2);
    var fin=t>S.tRev?(t-S.tRev)/.3:0;
    rel.scale.setScalar(Math.max(.01,(.2+.8*a)*(1+fin*.9)));
    rel.material.opacity=u<.12?0:Math.max(0,1-fin);rel.material.emissiveIntensity=1.1+3*fin;
    S.aura.material.opacity=(u<.12?0:.9*(1-fin))+fin*.6*(1-fin)*4;
  }else{rel.material.opacity=0;S.aura.material.opacity=0}
  // 6. Les pièces Δ d'un doublon : elles jaillissent, tournent, retombent et rebondissent.
  if(S.pieces)S.pieces.forEach(function(c){
    c.m.visible=ouvert;if(!ouvert||c.pose)return;
    c.v.y-=9.8*dt;c.p.addScaledVector(c.v,dt);
    c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;c.m.rotation.z+=c.w.z*dt;
    if(c.p.y<.02){c.p.y=.02;if(Math.abs(c.v.y)<1.1){c.pose=true;c.m.rotation.set(0,c.m.rotation.y,0)}else{c.v.y*=-.36;c.v.x*=.6;c.v.z*=.6;c.w.multiplyScalar(.5)}}
    c.m.position.copy(c.p);
  });
  // 7. La caméra (elle s'approche pendant l'attente, tremble à l'impact et à l'ouverture, tourne pour les grandes raretés)
  //    et l'éclat (le bloom, l'exposition).
  var sec=(t>=S.tImp&&t<S.tImp+.22?.09*(1-(t-S.tImp)/.22):0)+(ouvert&&u<.35?.16*(1-u/.35):0)+(!ouvert&&t>=S.tAnt?.012*ant*bat:0);
  var k=1.06-.13*ps3Ease((t-S.tAnt)/Math.max(.1,Rg.att))+(ouvert?.06*ps3Ease(u/1.2):0);
  var az=ouvert?Rg.orb*Math.sin(u*.42)*ps3Ease(u/1.5):0;
  ps3Camera(S,az,k,sec);
  PS3.bloom.strength=Rg.bl*(.32+.32*Math.min(1,lum/2.6))+(ouvert?.95*Math.exp(-u*4.5):0);
  PS3.ren.toneMappingExposure=1+(ouvert?.5*Math.exp(-u*5):0);
}
function ps3Poussiere(S,t,dt){
  var D=S.pous, part=t>=S.tImp&&t<S.tImp+1.2;
  for(var i=0;i<D.n;i++){
    var g=D.G[i];
    if(part&&g.etat===0){var a=i/D.n*Math.PI*2;g.p.set(Math.cos(a)*1.3,.05,Math.sin(a)*.95);g.v.set(Math.cos(a)*(1.8+Math.random()*1.6),.4+Math.random()*.6,Math.sin(a)*(1.4+Math.random()*1.2));g.vie=0;g.dur=.8+Math.random()*.5;g.etat=1}
    if(g.etat===1){g.vie+=dt;g.v.multiplyScalar(1-2.6*dt);g.v.y-=1.2*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<.02)g.p.y=.02;var f=g.vie/g.dur;D.A[i]=f<1?.5*(1-f):0;if(f>=1)g.etat=2}
    else D.A[i]=0;
    D.P[i*3]=g.p.x;D.P[i*3+1]=g.p.y;D.P[i*3+2]=g.p.z;D.Z[i]=g.sz*1.4;
  }
  D.g.attributes.position.needsUpdate=true;D.g.attributes.al.needsUpdate=true;D.g.attributes.sz.needsUpdate=true;
}
function ps3Lumiere(S,t,dt,ouvert,u){
  var L=S.mots, fente=new THREE.Vector3(0,1.22+S.cof.position.y,0);
  for(var i=0;i<L.n;i++){
    var g=L.G[i];
    if(!ouvert){
      // l'attente : des grains naissent autour du coffre et tournent en spirale vers la fente
      if(t<S.tAnt){L.A[i]=0;continue}
      if(g.etat!==1){var a=Math.random()*Math.PI*2, rr=2.6+Math.random()*2.2;g.p.set(Math.cos(a)*rr,.3+Math.random()*2.6,Math.sin(a)*rr*.8);g.vie=0;g.dur=1+Math.random()*1.2;g.etat=1}
      g.vie+=dt;var dx=fente.x-g.p.x, dz=fente.z-g.p.z;
      g.p.x+=(dx*1.6-dz*1.9)*dt;g.p.z+=(dz*1.6+dx*1.9)*dt;g.p.y+=(fente.y-g.p.y)*1.4*dt;
      var d=Math.hypot(dx,dz);L.A[i]=Math.min(1,g.vie*2)*.7;if(d<.35||g.vie>g.dur)g.etat=0;
    }else{
      // l'ouverture : tout jaillit de la bouche du coffre, puis une lumière continue monte dans la colonne
      if(g.etat!==2&&g.etat!==3){var a2=Math.random()*Math.PI*2, f=Math.random();g.p.set(Math.cos(a2)*.6*f,1.25,Math.sin(a2)*.45*f);
        var sp=u<.2?1:0;g.v.set(Math.cos(a2)*(sp?2+Math.random()*3:.3),sp?3+Math.random()*6:.6+Math.random()*1.4,Math.sin(a2)*(sp?2+Math.random()*3:.3));
        g.vie=0;g.dur=sp?1.4+Math.random()*1.6:2+Math.random()*2.5;g.etat=sp?2:3;g.ph=Math.random()*6.28}
      g.vie+=dt;
      if(g.etat===2){g.v.multiplyScalar(1-1.8*dt);g.v.y+=.6*dt}
      var sw=.9*dt;var x=g.p.x, z=g.p.z;g.p.x=x*Math.cos(sw)-z*Math.sin(sw);g.p.z=x*Math.sin(sw)+z*Math.cos(sw);
      g.p.addScaledVector(g.v,dt);
      var fv=g.vie/g.dur;L.A[i]=fv<1?Math.sin(Math.min(1,fv)*Math.PI)*(g.etat===2?1:.7):0;
      if(fv>=1)g.etat=0;
    }
    L.P[i*3]=g.p.x;L.P[i*3+1]=g.p.y;L.P[i*3+2]=g.p.z;L.Z[i]=g.sz*(g.etat===2?1.6:1.15);
  }
  L.o.material.uniforms.c.value.copy(S.vue);
  L.g.attributes.position.needsUpdate=true;L.g.attributes.al.needsUpdate=true;L.g.attributes.sz.needsUpdate=true;
}
