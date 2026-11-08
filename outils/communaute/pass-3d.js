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
   · un doublon : des pièces des Mint’or jaillissent (l'objet se change en Mint’or).
   Ni confettis, ni son. Un clic passe au résultat ; Échap ferme. Sans WebGL, sans three (hors ligne) ou en mouvement réduit :
   l'ouverture d'avant, en CSS (pass.js).
   ══════════════════════════════════════════════════════════════════════ */
var PS3={pret:false,ch:null,ko:false,ren:null,comp:null,rp:null,bloom:null,env:null,raf:0,S:null,gl:null};
// La matière de chaque coffre (7 novembre 2026 : « des coffres 3D de qualité » — de vraies matières, dessinées une fois en
// textures : le bois et son fil, le cuir des sangles et ses coutures, le métal martelé, l'obsidienne) : le bois (ou la pierre) du
// corps et ses deux teintes, le cuir des sangles, le métal des ferrures et ses rivets, les filets lumineux.
var PS3_COF={
  bronze:{corps:0x2b1a10,metal:0xB8733A,rugo:.3,bois:.62,essence:'chêne',b1:[118,76,42],b2:[58,32,16],cuir:[70,42,24],nomMetal:'bronze'},
  argent:{corps:0x1b1e25,metal:0xCDD3DC,rugo:.2,bois:.5,essence:'noyer',b1:[86,60,42],b2:[34,22,15],cuir:[30,28,29],nomMetal:'argent'},
  or:{corps:0x15110d,metal:0xE3AA3C,rugo:.17,bois:.45,essence:'ébène',b1:[52,36,26],b2:[16,11,8],cuir:[84,24,18],nomMetal:'or'},
  minotaure:{corps:0x0b0a10,metal:0xD9A441,rugo:.18,bois:.3,cornes:true,pierre:true,essence:'obsidienne',b1:[30,27,36],b2:[6,6,9],cuir:[22,20,22],nomMetal:'or'}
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
  try{var c=document.createElement('canvas'), g=c.getContext('webgl2')||c.getContext('webgl');PS3.gl=!!(window.WebGLRenderingContext&&g);
    // un rendu logiciel (sans carte graphique : SwiftShader, llvmpipe) : la vitrine et les portraits se font plus légers
    if(g){var x=g.getExtension('WEBGL_debug_renderer_info'), n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');
      PS3.logiciel=/swiftshader|llvmpipe|software|basic render/i.test(n);
      var l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext()}
  }catch(_){PS3.gl=false}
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
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,PS3.logiciel?1:2));
  r.setClearColor(0x000000,1);
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;
  r.domElement.className='ps3-cv';r.domElement.setAttribute('aria-hidden','true');
  var pm=new T.PMREMGenerator(r);
  PS3.env=T.RoomEnvironment?pm.fromScene(new T.RoomEnvironment(),.04).texture:null;
  pm.dispose();
  // Le post-traitement en demi-flottants (sinon les dégradés sombres de la lueur font des marches), puis la sortie en sRGB
  // avec un tramage d'un 255e (la passe finale maison).
  var hf={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.HalfFloatType};
  // Plus aucun bord en escalier : la scène passe par un tampon multiéchantillonné (WebGL 2 et une carte graphique), sinon la sortie
  // l'adoucit d'un FXAA (le post-traitement perdait l'anticrénelage du canevas).
  // 8 novembre 2026 : le tampon multiéchantillonné rendait un carré noir sur de vraies cartes graphiques (capture de l'utilisateur ; les
  // tests, en rendu logiciel, ne passaient jamais par lui) : la sortie l'adoucit toujours d'un FXAA, le chemin éprouvé.
  var ms=false, rt;
  if(ms){rt=new T.WebGLMultisampleRenderTarget(256,256,hf);rt.samples=4}else rt=new T.WebGLRenderTarget(256,256,hf);
  PS3.ms=ms;PS3.fxaa=!ms;
  PS3.comp=new T.EffectComposer(r,rt);
  PS3.rp=new T.RenderPass(new T.Scene(),new T.PerspectiveCamera());
  PS3.bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.5,.38,.92);
  [PS3.bloom.renderTargetBright].concat(PS3.bloom.renderTargetsHorizontal||[],PS3.bloom.renderTargetsVertical||[]).forEach(function(x){if(x&&x.texture)x.texture.type=T.HalfFloatType});
  var sortie=new T.ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new T.Vector2(1/256,1/256)},fx:{value:ms?0:1}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 px;uniform float fx;varying vec2 vUv;float rnd(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}'
      +'vec3 tx(vec2 u){return texture2D(tDiffuse,u).rgb;}float lu(vec3 c){return dot(min(c,vec3(4.)),vec3(.299,.587,.114));}'
      +'void main(){vec3 c=tx(vUv);'
      // le FXAA (sans multiéchantillonnage) : l'arête cherchée sur la luminance, adoucie le long d'elle
      +'if(fx>.5){vec3 a1=tx(vUv+vec2(-1.,-1.)*px),a2=tx(vUv+vec2(1.,-1.)*px),a3=tx(vUv+vec2(-1.,1.)*px),a4=tx(vUv+vec2(1.,1.)*px);'
      +'float l1=lu(a1),l2=lu(a2),l3=lu(a3),l4=lu(a4),lm=lu(c),mn=min(lm,min(min(l1,l2),min(l3,l4))),mx=max(lm,max(max(l1,l2),max(l3,l4)));'
      +'vec2 d=vec2(-((l1+l2)-(l3+l4)),(l1+l3)-(l2+l4));float rd=max((l1+l2+l3+l4)*.03125,1./128.);float rc=1./(min(abs(d.x),abs(d.y))+rd);'
      +'d=clamp(d*rc,-8.,8.)*px;vec3 A=.5*(tx(vUv+d*(-1./6.))+tx(vUv+d*(1./6.)));vec3 B=A*.5+.25*(tx(vUv-d*.5)+tx(vUv+d*.5));float lb=lu(B);c=(lb<mn||lb>mx)?A:B;}'
      +'vec3 s=LinearTosRGB(vec4(max(c,0.),1.)).rgb;s+=(rnd(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(s,1.);}'});
  PS3.sortie=sortie;
  PS3.comp.addPass(PS3.rp);PS3.comp.addPass(PS3.bloom);PS3.comp.addPass(sortie);
  PS3.ren=r;
  return r;
}

// Une image toute noire ? Lue juste après le rendu (le tampon n'est pas encore effacé) : 25 points au centre de la scène.
function ps3Noir(r){
  try{var gl=r.getContext(), w=gl.drawingBufferWidth, h=gl.drawingBufferHeight, px=new Uint8Array(4), mx=0;
    for(var i=1;i<=5;i++)for(var j=1;j<=5;j++){gl.readPixels(Math.floor(w*(.2+.6*i/6)),Math.floor(h*(.2+.6*j/6)),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);mx=Math.max(mx,px[0],px[1],px[2])}
    return mx<4}catch(e){return false}
}

/* ── Les textures dessinées (une lueur ronde, la pièce des Mint’or) ── */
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
// La face de la pièce des Mint’or (vague 4) : la même que le symbole #ps-mintor de la page (pass.js : psMintCorps) — le listel d'or,
// le champ d'onyx, le grènetis, le « M » aux cornes de taureau frappé en or —, dessinée au canevas (Path2D) pour la 3D.
function ps3Delta(N){
  N=N||128;var c=document.createElement('canvas');c.width=c.height=N;var x=c.getContext('2d'), k=N/64;x.scale(k,k);
  var or=x.createLinearGradient(0,0,64,64);[[0,'#fff0bd'],[.22,'#f3cf72'],[.48,'#b8862a'],[.7,'#f6d98c'],[1,'#7a5414']].forEach(function(z){or.addColorStop(z[0],z[1])});
  x.fillStyle=or;x.fillRect(0,0,64,64);
  x.lineWidth=1.2;x.strokeStyle='rgba(36,22,4,.85)';
  var on=x.createRadialGradient(25.6,21.8,1,32,32,26.4);on.addColorStop(0,'#2a2014');on.addColorStop(.62,'#110d08');on.addColorStop(1,'#050403');
  x.beginPath();x.arc(32,32,26.4,0,Math.PI*2);x.fillStyle=on;x.fill();x.stroke();
  x.globalAlpha=.7;x.lineWidth=.55;x.strokeStyle=or;x.beginPath();x.arc(32,32,25.4,0,Math.PI*2);x.stroke();x.globalAlpha=1;
  x.fillStyle=or;x.globalAlpha=.8;for(var i=0;i<40;i++){var t=i/40*Math.PI*2;x.beginPath();x.arc(32+23.4*Math.cos(t),32+23.4*Math.sin(t),.72,0,Math.PI*2);x.fill()}x.globalAlpha=1;
  var m=typeof PS_MINT_M!=='undefined'?new Path2D(PS_MINT_M):null;
  if(m){x.lineCap='round';x.lineJoin='round';x.lineWidth=4.6;x.save();x.translate(.6,.9);x.strokeStyle='rgba(0,0,0,.7)';x.stroke(m);x.restore();x.strokeStyle=or;x.stroke(m)}
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
// La tranche cannelée (vague 4) : des stries fines tout autour, en relief (bumpMap du côté du cylindre).
function ps3Cannelure(){
  var c=document.createElement('canvas');c.width=512;c.height=4;var x=c.getContext('2d');
  for(var i=0;i<128;i++){x.fillStyle=i%2?'#202020':'#e0e0e0';x.fillRect(i*4,0,4,4)}
  var t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t;
}
/* ── La scène : le coffre, le sol, les lumières, la colonne, les rayons, l'onde, la poussière, la relique, les pièces ── */
function ps3Scene(t,rar,doublon){
  var T=THREE, M=PS3_COF[t]||PS3_COF.bronze, Rg=PS3_R[rar]||PS3_R.commun, col=new T.Color((PS_RARE[rar]||PS_RARE.commun).c);
  var S={T:T,M:M,Rg:Rg,col:col,rar:rar,doublon:!!doublon,t0:0,sc:new T.Scene(),cam:new T.PerspectiveCamera(32,1,.1,120),tex:[],vit:false};
  var sc=S.sc;sc.background=new T.Color(0x000000);sc.fog=new T.FogExp2(0x000000,.07);
  if(PS3.env)sc.environment=PS3.env;
  var lueur=ps3Lueur();S.tex.push(lueur);
  var mat=function(o){return new T.MeshStandardMaterial(o)};
  // Le coffre (ps3Coffre : le même pour l'ouverture, la vitrine et les portraits).
  var K=ps3Coffre(T,M,col);
  S.filet=K.filet;S.cof=K.cof;S.fond=K.fond;S.fuite=K.fuite;S.piv=K.piv;sc.add(K.cof);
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
  // Les pièces des Mint’or d'un doublon.
  if(doublon){
    var dt=ps3Delta(256), cn=ps3Cannelure();cn.repeat.set(1,1);S.tex.push(dt,cn);
    var ors=mat({color:0xE7C25A,roughness:.22,metalness:1,envMapIntensity:1.3,bumpMap:cn,bumpScale:.004}), face2=mat({map:dt,roughness:.3,metalness:.85,envMapIntensity:1.2});
    var pg=new T.CylinderGeometry(.17,.17,.035,32);
    S.pieces=[];
    for(var k=0;k<16;k++){var pc=new T.Mesh(pg,[ors,face2,face2]);pc.castShadow=true;pc.visible=false;sc.add(pc);
      var an=k/16*Math.PI*2+Math.random()*.3, vr=1.1+Math.random()*1.6;
      S.pieces.push({m:pc,p:new T.Vector3(0,1.25,0),v:new T.Vector3(Math.cos(an)*vr,4.2+Math.random()*2.4,Math.sin(an)*vr*.8+.6),w:new T.Vector3(Math.random()*14-7,Math.random()*6-3,Math.random()*14-7),pose:false})}
  }
  return S;
}
/* ── Les matières dessinées (une fois, gardées pour toutes les scènes : PS3.tx) ──
   Un bruit de valeur (fbm) en JavaScript, puis des textures en canevas : le bois (ses planches, son fil, ses nœuds), le cuir (son
   grain et ses coutures), le grain du métal martelé, l'obsidienne veinée. Chacune a sa couleur (sRGB) et ses données (le relief dans
   le rouge, que lit bumpMap ; la rugosité dans le vert, que lit roughnessMap). */
function ps3Bruit(graine){
  var P=new Uint8Array(512), V=new Float32Array(256), r=graine||7, i, j, t;
  var al=function(){r=(r*16807)%2147483647;return r/2147483647};
  for(i=0;i<256;i++){P[i]=i;V[i]=al()}
  for(i=255;i>0;i--){j=Math.floor(al()*(i+1));t=P[i];P[i]=P[j];P[j]=t}
  for(i=0;i<256;i++)P[i+256]=P[i];
  var n=function(x,y){var xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;xi&=255;yi&=255;
    var a=V[P[P[xi]+yi]], b=V[P[P[xi+1]+yi]], c=V[P[P[xi]+yi+1]], d=V[P[P[xi+1]+yi+1]], u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
    return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
  return function(x,y,o){var s=0, f=1, am=.5;for(var k=0;k<(o||4);k++){s+=n(x*f,y*f)*am;f*=2.03;am*=.5}return s/(1-Math.pow(.5,o||4))};
}
function ps3Canevas(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'), im=x.createImageData(w,h);f(im.data,w,h);x.putImageData(im,0,0);return c}
function ps3Texture(c,srgb,rep){
  var T=THREE, t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
  if(srgb)t.encoding=T.sRGBEncoding;if(rep)t.repeat.set(rep[0],rep[1]);return t;
}
// Le bois d'un coffre (b1 : la teinte claire, b2 : le fil sombre) : quatre planches, leur fil ondé, leurs joints, un nœud.
function ps3TexBois(M){
  var N=ps3Bruit(11+M.b1[0]), W=512, H=256, pl=4, ph=H/pl;
  var c=ps3Canevas(W,H,function(d){
    for(var y=0;y<H;y++){var p=Math.floor(y/ph), yl=y-p*ph, tein=.9+.2*N(p*3.1,7.7,1);
      for(var x=0;x<W;x++){
        var v=N(x*.004+p*5,y*.05+p*13,4)*7+y*.11, g=.5+.5*Math.sin(v*6.283), fin=N(x*.08,y*.8+p*3,2);
        var k=Math.min(1,Math.pow(g,3)*.58+fin*.22);
        // un nœud par planche (sa place tirée du bruit)
        var nx=(N(p*7.3,1.1,1)*.8+.1)*W, ny=p*ph+ph*.5, dn=Math.hypot((x-nx)*.6,(y-ny)*1.4);if(dn<18)k=Math.min(1,k+.55*(1-dn/18));
        var joint=yl<1.6||yl>ph-1.6?1:0, o=(y*W+x)*4;
        for(var q=0;q<3;q++)d[o+q]=Math.max(0,Math.min(255,(M.b1[q]*(1-k)+M.b2[q]*k)*tein*(joint?.45:1)));
        d[o+3]=255;
      }}
  });
  var dt=ps3Canevas(W,H,function(d){
    for(var y=0;y<H;y++){var p=Math.floor(y/ph), yl=y-p*ph;
      for(var x=0;x<W;x++){var v=N(x*.004+p*5,y*.05+p*13,4)*7+y*.11, g=.5+.5*Math.sin(v*6.283), joint=yl<1.6||yl>ph-1.6, o=(y*W+x)*4;
        d[o]=joint?20:150+g*60+N(x*.1,y*.9,2)*40;d[o+1]=200+g*40;d[o+2]=0;d[o+3]=255}}
  });
  return {map:ps3Texture(c,true),data:ps3Texture(dt,false),c:c,dc:dt};
}
// L'obsidienne du Minotaure : un noir profond, veiné de gris violet, presque poli.
function ps3TexPierre(M){
  var N=ps3Bruit(97), W=512, H=256;
  var c=ps3Canevas(W,H,function(d){for(var y=0;y<H;y++)for(var x=0;x<W;x++){
    var v=Math.abs(N(x*.006,y*.012,5)-.5), ve=Math.max(0,1-v*22), o=(y*W+x)*4, k=.6+.4*N(x*.02,y*.03,3);
    for(var q=0;q<3;q++)d[o+q]=M.b2[q]*k+(M.b1[q]-M.b2[q])*ve*.9;d[o+3]=255}});
  var dt=ps3Canevas(W,H,function(d){for(var y=0;y<H;y++)for(var x=0;x<W;x++){var o=(y*W+x)*4, v=Math.abs(N(x*.006,y*.012,5)-.5);
    d[o]=128+N(x*.05,y*.05,3)*50;d[o+1]=150+Math.max(0,1-v*22)*90;d[o+2]=0;d[o+3]=255}});
  return {map:ps3Texture(c,true),data:ps3Texture(dt,false)};
}
// Le cuir des sangles : un grain fin, des bords usés, une couture à chaque bord.
function ps3TexCuir(M){
  var N=ps3Bruit(31+M.cuir[0]), S=256;
  var cout=function(x,y){var e=13, l=S-14, dans=(Math.abs(x-e)<1.3||Math.abs(x-l)<1.3)&&y>e&&y<l||(Math.abs(y-e)<1.3||Math.abs(y-l)<1.3)&&x>e&&x<l;
    if(!dans)return 0;var t=(Math.abs(x-e)<1.3||Math.abs(x-l)<1.3)?y:x;return (t%9)<5.5?1:0};
  var c=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)for(var x=0;x<S;x++){
    var g=N(x*.35,y*.35,3), us=Math.min(1,Math.min(x,y,S-1-x,S-1-y)/26), k=(.78+.3*g)*(.72+.28*us), st=cout(x,y), o=(y*S+x)*4;
    for(var q=0;q<3;q++)d[o+q]=st?Math.min(255,M.cuir[q]*1.9+46):Math.min(255,M.cuir[q]*k);d[o+3]=255}});
  var dt=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)for(var x=0;x<S;x++){var o=(y*S+x)*4, st=cout(x,y);
    d[o]=st?210:120+N(x*.35,y*.35,3)*90;d[o+1]=170+N(x*.2,y*.2,2)*70;d[o+2]=0;d[o+3]=255}});
  return {map:ps3Texture(c,true),data:ps3Texture(dt,false)};
}
// Le métal martelé : de petites facettes (le relief) et un poli inégal (la rugosité).
function ps3TexMetal(){
  var N=ps3Bruit(53), S=256;
  var dt=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)for(var x=0;x<S;x++){var o=(y*S+x)*4, m=N(x*.09,y*.09,3), b=N(x*.6,y*.02,2);
    d[o]=100+m*120;d[o+1]=165+m*50+b*40;d[o+2]=0;d[o+3]=255}});
  return {data:ps3Texture(dt,false,[2,2])};
}
function ps3Tex(M){
  var X=PS3.tx||(PS3.tx={});
  var k=M.essence;if(!X[k])X[k]=M.pierre?ps3TexPierre(M):ps3TexBois(M);
  var kc='cuir-'+M.cuir.join('-');if(!X[kc])X[kc]=ps3TexCuir(M);
  if(!X.metal)X.metal=ps3TexMetal();
  return {bois:X[k],cuir:X[kc],metal:X.metal};
}
/* Un environnement léger (le rendu logiciel) : un studio dessiné sur les six faces d'un cube — un ciel sombre, une boîte à lumière
   chaude au-dessus, un contre-jour froid, le sol noir — que les métaux reflètent sans passes de flou (ses niveaux de détail suffisent
   à la rugosité). */
function ps3EnvLeger(){
  var T=THREE, S=64;
  var face=function(f){var c=document.createElement('canvas');c.width=c.height=S;var x=c.getContext('2d'), g;
    if(f==='py'){g=x.createRadialGradient(S/2,S/2,2,S/2,S/2,S*.62);g.addColorStop(0,'#fff6e6');g.addColorStop(.35,'#c9bca8');g.addColorStop(1,'#2a2622');x.fillStyle=g;x.fillRect(0,0,S,S)}
    else if(f==='ny'){x.fillStyle='#050505';x.fillRect(0,0,S,S)}
    else{g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,f==='nz'?'#5d6a86':'#6e655a');g.addColorStop(.45,'#1c1b1a');g.addColorStop(1,'#060606');x.fillStyle=g;x.fillRect(0,0,S,S);
      if(f==='pz'||f==='px'){x.fillStyle='rgba(255,236,206,.9)';x.fillRect(S*.18,S*.12,S*.3,S*.22)}
      if(f==='nz'){x.fillStyle='rgba(190,206,255,.85)';x.fillRect(S*.55,S*.1,S*.25,S*.2)}}
    return c};
  var t=new T.CubeTexture(['px','nx','py','ny','pz','nz'].map(face));t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t;
}

/* Le coffre en volume : le corps de bois (ou d'obsidienne) aux arêtes arrondies, ses sangles de cuir cousues, ses ferrures et ses
   rivets de métal martelé, la serrure ; l'intérieur (le puits de lumière) et la fente ; le couvercle bombé de planches, cerclé de cuir,
   qui tourne autour de sa charnière (à l'arrière) ; les cornes d'ivoire du Minotaure. Les filets lumineux ont leur matière (éteinte au
   départ, à la couleur col) : l'ouverture les allume battement après battement ; la vitrine les pose doux, les portraits les laissent
   éteints. Même modèle, mêmes noms et mêmes pièces animées qu'avant (cof, piv, filet, fond, fuite). */
function ps3Coffre(T,M,col){
  var rb=function(w,h,d,r){return T.RoundedBoxGeometry?new T.RoundedBoxGeometry(w,h,d,6,r):new T.BoxGeometry(w,h,d)};
  var mat=function(o){return new T.MeshStandardMaterial(o)};
  var X=null;try{X=ps3Tex(M)}catch(e){console.error('pass 3d, matières :',e)}
  var bois=mat({color:X?0xffffff:M.corps,map:X&&X.bois.map,roughnessMap:X&&X.bois.data,bumpMap:X&&X.bois.data,bumpScale:M.pierre?.004:.012,
    roughness:M.pierre?.32:Math.max(.55,M.bois+.12),metalness:M.pierre?.05:0,envMapIntensity:M.pierre?.9:.32});
  // le couvercle : les mêmes planches, le fil dans le sens de la longueur
  var boisL=bois;if(X&&!M.pierre){var m2=X.bois.map.clone(), d2=X.bois.data.clone();[m2,d2].forEach(function(t){t.center.set(.5,.5);t.rotation=Math.PI/2;t.repeat.set(.9,1.4);t.needsUpdate=true});
    boisL=mat({map:m2,roughnessMap:d2,bumpMap:d2,bumpScale:.012,roughness:Math.max(.55,M.bois+.12),metalness:0,envMapIntensity:.32})}
  var metal=mat({color:M.metal,roughness:M.rugo+.08,metalness:1,envMapIntensity:1,roughnessMap:X&&X.metal.data,bumpMap:X&&X.metal.data,bumpScale:.0016});
  var cuir=mat({color:X?0xffffff:0x3a2416,map:X&&X.cuir.map,roughnessMap:X&&X.cuir.data,bumpMap:X&&X.cuir.data,bumpScale:.006,roughness:.72,metalness:0,envMapIntensity:.4});
  var filet=new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false});
  var cof=new T.Group();
  // le corps
  var corps=new T.Mesh(rb(2.4,1.2,1.5,.09),bois);corps.position.y=.6;cof.add(corps);
  // les sangles de cuir (de bas en haut, autour du corps) et leurs filets
  var bandes=[[-.86,0],[.86,0]];
  bandes.forEach(function(b){var m=new T.Mesh(rb(.2,1.235,1.545,.035),cuir);m.position.set(b[0],.6,0);cof.add(m);
    var f=new T.Mesh(new T.PlaneGeometry(.035,.95),filet);f.position.set(b[0],.6,.776);cof.add(f)});
  // les ferrures : le pied, le bord haut, les quatre montants
  var bas=new T.Mesh(rb(2.48,.13,1.58,.045),metal);bas.position.y=.065;cof.add(bas);
  var haut=new T.Mesh(rb(2.46,.11,1.56,.04),metal);haut.position.y=1.15;cof.add(haut);
  var fh=new T.Mesh(new T.PlaneGeometry(2.2,.025),filet);fh.position.set(0,1.15,.786);cof.add(fh);
  [[-1.16,-.71],[1.16,-.71],[-1.16,.71],[1.16,.71]].forEach(function(p){var m=new T.Mesh(rb(.17,1.27,.17,.05),metal);m.position.set(p[0],.6,p[1]);cof.add(m)});
  // la serrure : sa plaque, son trou, sa fente lumineuse
  var serr=new T.Mesh(rb(.4,.48,.09,.04),metal);serr.position.set(0,.98,.79);cof.add(serr);
  var trou=new T.Mesh(new T.CircleGeometry(.055,32),filet);trou.position.set(0,1.0,.84);cof.add(trou);
  var fente=new T.Mesh(new T.PlaneGeometry(.035,.1),filet);fente.position.set(0,.93,.84);cof.add(fente);
  // les rivets (bombés) : sur les sangles, aux coins de la serrure, sur les montants
  var riv=[], R=function(x,y,z,ax){riv.push([x,y,z,ax])};
  bandes.forEach(function(b){[.24,.96].forEach(function(y){R(b[0],y,.774,'z');R(b[0],y,-.774,'z')})});
  [[-.15,1.17],[.15,1.17],[-.15,.79],[.15,.79]].forEach(function(p){R(p[0],p[1],.836,'z')});
  [[-1.16,.71],[1.16,.71],[-1.16,-.71],[1.16,-.71]].forEach(function(p){[.3,.9].forEach(function(y){R(p[0],y,p[1]+(p[1]>0?.087:-.087),'z')})});
  var rg=new T.SphereGeometry(.034,16,10,0,Math.PI*2,0,Math.PI/2);rg.rotateX(Math.PI/2);rg.scale(1,1,.7);
  var rivets=new T.InstancedMesh(rg,metal,riv.length), mx=new T.Matrix4(), qz=new T.Quaternion(), qb=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
  riv.forEach(function(p,i){mx.compose(new T.Vector3(p[0],p[1],p[2]),p[2]<0?qb:qz,new T.Vector3(1,1,1));rivets.setMatrixAt(i,mx)});cof.add(rivets);
  // L'intérieur : un puits de lumière (le fond s'allume à l'ouverture).
  var fond=new T.Mesh(new T.PlaneGeometry(2.2,1.3),new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false}));
  fond.rotation.x=-Math.PI/2;fond.position.y=1.08;cof.add(fond);
  // La fente : la lumière qui fuit entre le corps et le couvercle.
  var fuite=new T.Mesh(new T.BoxGeometry(2.36,.03,1.46),new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false}));
  fuite.position.y=1.215;cof.add(fuite);
  // Le couvercle : un demi-cylindre aplati de planches, ses sangles de cuir, son bord et son moraillon de métal ; le groupe pivote à
  // l'arrière.
  var piv=new T.Group();piv.position.set(0,1.2,-.75);cof.add(piv);
  var dome=new T.CylinderGeometry(.75,.75,2.4,96,1,false,0,Math.PI);dome.rotateZ(Math.PI/2);dome.scale(1,.72,1);
  var cv=new T.Mesh(dome,boisL);cv.position.z=.75;piv.add(cv);
  bandes.forEach(function(b){var g=new T.CylinderGeometry(.772,.772,.2,96,1,false,0,Math.PI);g.rotateZ(Math.PI/2);g.scale(1,.72,1);
    var m=new T.Mesh(g,cuir);m.position.set(b[0],0,.75);piv.add(m)});
  var bord=new T.Mesh(rb(2.46,.1,1.56,.04),metal);bord.position.set(0,.05,.75);piv.add(bord);
  var mor=new T.Mesh(rb(.22,.3,.08,.035),metal);mor.position.set(0,-.02,1.53);piv.add(mor);
  var fc=new T.Mesh(new T.PlaneGeometry(2.2,.022),filet);fc.position.set(0,.05,1.535);piv.add(fc);
  // le dessous du couvercle : un panneau sombre (on le voit une fois le coffre ouvert), éclairé par le dedans
  var dessous=new T.Mesh(new T.PlaneGeometry(2.34,1.44),mat({color:0x0d0c10,roughness:.7,metalness:.2,envMapIntensity:.2}));
  dessous.rotation.x=Math.PI/2;dessous.position.set(0,0,.75);piv.add(dessous);
  // Le Minotaure : deux cornes d'ivoire, effilées et vernies, qui s'écartent du couvercle.
  if(M.cornes)[-1,1].forEach(function(s){
    var cb=new T.CatmullRomCurve3([new T.Vector3(s*.75,.32,.75),new T.Vector3(s*1.12,.55,.78),new T.Vector3(s*1.32,.98,.86),new T.Vector3(s*1.22,1.38,.95)]);
    var g=new T.TubeGeometry(cb,64,.11,20,false), P=g.attributes.position, n=64;
    for(var i=0;i<=n;i++){var c=cb.getPointAt(i/n), k=1-.9*i/n;for(var j=0;j<=20;j++){var a=i*21+j;P.setXYZ(a,c.x+(P.getX(a)-c.x)*k,c.y+(P.getY(a)-c.y)*k,c.z+(P.getZ(a)-c.z)*k)}}
    g.computeVertexNormals();
    var iv=T.MeshPhysicalMaterial?new T.MeshPhysicalMaterial({color:0xEDE3CF,roughness:.42,metalness:0,clearcoat:.6,clearcoatRoughness:.25,envMapIntensity:.9})
      :mat({color:0xEDE3CF,roughness:.4,metalness:0,envMapIntensity:.9});
    var m=new T.Mesh(g,iv);piv.add(m);
  });
  cof.traverse(function(o){if(o.isMesh&&o.material!==filet&&o.material.type!=='MeshBasicMaterial'){o.castShadow=true;o.receiveShadow=true}});
  return {cof:cof,piv:piv,filet:filet,fond:fond,fuite:fuite,mat:(M.pierre?'obsidienne':'bois de '+M.essence)+', cuir, '+M.nomMetal+(M.cornes?', ivoire':'')+(X?'':' (sans textures)')};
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
  if(PS3.sortie){var dp=r.getPixelRatio();PS3.sortie.uniforms.px.value.set(1/(W*dp),1/(H*dp))}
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
    // Le filet : une fois le coffre posé, l'image doit montrer quelque chose ; une image toute noire (un pilote qui ne dessine rien)
    // retire le canevas — la scène de la page reste, le résultat suit — et les ouvertures suivantes passent sans 3D.
    if(!S.vu&&PS3.tFixe==null&&now-S.t0>900){S.vu=true;if(ps3Noir(PS3.ren)){PS3.ko=true;cancelAnimationFrame(PS3.raf);PS3.raf=0;if(cv.parentNode)cv.parentNode.removeChild(cv)}}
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
  // 6. Les pièces des Mint’or d'un doublon : elles jaillissent, tournent, retombent et rebondissent.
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

/* ══════════════════════════════════════════════════════════════════════
   LES PORTRAITS ET LA VITRINE (le Pass inspiré du Prop Pass de Lucid, lot 2, 31 octobre 2026)
   · Les portraits (ps3Portrait) : chaque coffre fermé, et la pièce des Mint’or, dessinés une fois en 3D, vus de trois quarts, filets
     éteints, sous une lumière de studio, sur un fond transparent, dans un petit rendu à part jeté ensuite : une image gardée
     pour la visite (PS3.portraits et sessionStorage — jamais localStorage, qui garde les copies de secours de la sauvegarde).
     psCoffreVisuel (pass.js) la pose partout où un coffre se montre (la piste, les coffres, les messages, le Grand Livre) ;
     sans elle, le dessin d'avant. Ils se font quand l'onglet Coffres s'ouvre, quand le navigateur est libre.
   · La vitrine (ps3Vitrine) : le coffre choisi, en 3D, dans le panneau de l'onglet Coffres. On le fait tourner au doigt, à la
     souris ou au clavier (← → de 15°, Début : de face) ; rien ne tourne tout seul — l'élan d'un geste s'éteint vite, et pas
     du tout en mouvement réduit. Une image n'est dessinée que quand l'angle (ou la taille) change. Jetée en changeant de coffre ;
     son rendu, en quittant l'onglet (ps3VitrineFin).
   ══════════════════════════════════════════════════════════════════════ */
var PS3_PORTRAIT_CLE='ps3-portrait-v2-';
var PS3_PORTRAITS=['bronze','argent','or','minotaure','delta'];
// La plus haute rareté qu'un coffre peut donner (les filets de la vitrine en prennent la couleur, doucement).
function ps3Meilleure(t){
  var K=typeof PS_COFFRES!=='undefined'&&PS_COFFRES[t], m='commun';
  if(K)PS3_ORDRE.forEach(function(r){if(K.tir[r])m=r});
  return m;
}
// Un portrait déjà fait (cette visite, ou plus tôt dans l'onglet : sessionStorage) : l'adresse de son image, sinon ''.
function ps3PortraitUrl(t){
  var P=PS3.portraits||(PS3.portraits={});
  if(P[t])return P[t].url||'';
  if(P[t]===false)return '';
  var d=null;try{d=sessionStorage.getItem(PS3_PORTRAIT_CLE+t)}catch(e){}
  var u=d&&/^data:image\/(webp|png);base64,[A-Za-z0-9+\/=]+$/.test(d)?ps3BlobUrl(d):'';
  P[t]=u?{url:u}:false;
  return u;
}
// Une image en data: devient une adresse blob: (courte : la piste montre des dizaines de coffres, la page compare ses chaînes).
function ps3BlobUrl(d){
  try{var i=d.indexOf(','), type=d.slice(5,d.indexOf(';')), b=atob(d.slice(i+1)), u=new Uint8Array(b.length);
    for(var k=0;k<b.length;k++)u[k]=b.charCodeAt(k);
    return URL.createObjectURL(new Blob([u],{type:type}))}catch(e){return ''}
}
function ps3Repos(f){if(window.requestIdleCallback)requestIdleCallback(f,{timeout:1600});else setTimeout(f,140)}
/* Les portraits qui manquent, un par moment libre, dans le rendu de la vitrine (un seul contexte WebGL, un seul environnement) ;
   fini() quand il y en a de nouveaux (la page les pose alors). L'onglet quitté en route : la suite attend la prochaine fois. */
function ps3Portraits(fini,apres){
  if(PS3.pf||PS3.pko||!PS3.pret||!ps3Webgl()||!window.THREE)return false;
  // ceux qui manquent (un portrait déjà tenté et raté ne se refait pas pendant la visite)
  var manque=PS3_PORTRAITS.filter(function(t){return !ps3PortraitUrl(t)&&!(PS3.portraits[t]&&typeof PS3.portraits[t]==='object')});
  if(!manque.length)return false;
  try{ps3VitMoteur()}catch(e){console.error('pass 3d, portraits :',e);PS3.pko=1;return false}
  PS3.pf=1;var neufs=0;
  var etape=function(){
    var E=PS3.vr, t=E&&manque.shift();
    if(t){try{if(ps3Portrait(t,E))neufs++}catch(e){console.error('pass 3d, portrait :',e);PS3.pko=1;manque=[]}}
    if(E&&manque.length){ps3Repos(etape);return}
    PS3.pf=0;
    if(neufs&&typeof fini==='function')try{fini()}catch(e){console.error('pass 3d :',e)}
    if(typeof apres==='function')apres();
  };
  ps3Repos(etape);
  return true;
}
function ps3Env(r){
  var T=THREE;if(!T.RoomEnvironment)return null;
  var pm=new T.PMREMGenerator(r), e=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose();return e;
}
function ps3MoteurJeter(r,env){
  try{if(env)env.dispose()}catch(e){}
  try{r.dispose();if(r.forceContextLoss)r.forceContextLoss()}catch(e){}
  var cv=r&&r.domElement;if(cv&&cv.parentNode)cv.parentNode.removeChild(cv);
}
// La lumière de studio (les portraits et la vitrine), celle de l'ouverture sans sa couleur : un ciel très bas, la clé chaude en
// douche, un contre-jour froid, un appoint de face — le bois reste sombre, le métal brille.
function ps3Studio(sc,rim){
  var T=THREE;
  sc.add(new T.HemisphereLight(0x9fb0ff,0x000000,.14));
  if(!sc.environment)sc.add(new T.HemisphereLight(0xe6ecff,0x2a2522,.6));
  var cle=new T.SpotLight(0xfff3e0,2.8,30,.34,.85,1.4);cle.position.set(3.2,8.5,6);cle.target.position.set(0,.7,0);sc.add(cle);sc.add(cle.target);
  var contre=new T.SpotLight(rim||0xb8c6ff,2.2,24,.36,.9,1.2);contre.position.set(-3.5,5.5,-6);contre.target.position.set(0,1,0);sc.add(contre);sc.add(contre.target);
  var face=new T.PointLight(0xffe7c7,.4,20,2);face.position.set(0,1.6,5);sc.add(face);
}
// L'ombre de contact (une tache noire et douce sous l'objet).
function ps3Ombre(sc,l,p){
  var T=THREE, lu=ps3Lueur(), o=new T.Mesh(new T.PlaneGeometry(l,p),new T.MeshBasicMaterial({map:lu,color:0x000000,transparent:true,opacity:.7,depthWrite:false}));
  o.rotation.x=-Math.PI/2;o.position.y=.01;sc.add(o);return lu;
}
// La pièce des Mint’or en volume : la tranche d'or et ses deux faces frappées.
function ps3PieceDelta(){
  var T=THREE, g=new T.Group(), tx=ps3Delta(512), cn=ps3Cannelure();
  var or=new T.MeshStandardMaterial({color:0xE7C25A,roughness:.22,metalness:1,envMapIntensity:1.2,bumpMap:cn,bumpScale:.01});
  var c=new T.Mesh(new T.CylinderGeometry(1,1,.16,72),or);c.rotation.x=Math.PI/2;g.add(c);
  var mf=new T.MeshStandardMaterial({map:tx,roughness:.32,metalness:.85,envMapIntensity:1.1});
  [1,-1].forEach(function(s){var f=new T.Mesh(new T.CircleGeometry(.985,72),mf);f.position.z=s*.081;if(s<0)f.rotation.y=Math.PI;g.add(f)});
  return {g:g,tex:[tx,cn]};
}
/* Cadrer la caméra : vue depuis (az, el), elle recule jusqu'à ce que la boîte B (ses huit coins) tienne dans la marge, centrée. */
function ps3Cadre(cam,B,az,el,marge){
  var T=THREE, P=[], c=B.getCenter(new T.Vector3());
  for(var i=0;i<8;i++)P.push(new T.Vector3(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z));
  var dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)), d=7, cible=c.clone();
  for(var k=0;k<6;k++){
    cam.position.copy(cible).addScaledVector(dir,d);cam.lookAt(cible);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    var mx=-9,nx=9,my=-9,ny=9;
    P.forEach(function(p){var q=p.clone().project(cam);mx=Math.max(mx,q.x);nx=Math.min(nx,q.x);my=Math.max(my,q.y);ny=Math.min(ny,q.y)});
    var h=Math.tan(cam.fov*Math.PI/360)*d, w=h*cam.aspect;
    cible.addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),(mx+nx)/2*w).addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1),(my+ny)/2*h);
    d*=Math.max((mx-nx)/2,(my-ny)/2)/marge;
  }
  cam.position.copy(cible).addScaledVector(dir,d);cam.lookAt(cible);cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
// Sans environnement préfiltré (le rendu logiciel), un métal pur ne refléterait rien (il paraîtrait noir) : il garde un peu de
// couleur diffuse, pour que le bronze, l'argent et l'or se lisent sous la lumière de studio.
function ps3SansEnv(obj){
  var vus=[];
  obj.traverse(function(o){var m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(function(x){
    if(vus.indexOf(x)>=0||x.type!=='MeshStandardMaterial'||!(x.metalness>=.9))return;vus.push(x);x.metalness=.45;x.roughness=Math.max(.32,x.roughness)})});
}
function ps3Jeter(sc,tex){
  sc.traverse(function(o){if(o.geometry)o.geometry.dispose();var m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(function(x){x.dispose()})});
  (tex||[]).forEach(function(x){try{x.dispose()}catch(e){}});
}
// Un portrait : la scène, une image, puis la scène jetée.
function ps3Portrait(t,R){
  var T=THREE, sc=new T.Scene(), tex=[], obj, cam=new T.PerspectiveCamera(28,1.2,.1,80);
  if(R.env)sc.environment=R.env;
  if(t==='delta'){var D=ps3PieceDelta();obj=D.g;tex=tex.concat(D.tex);obj.rotation.set(-.12,-.62,0);obj.position.y=1.05}
  else{var K=ps3Coffre(T,PS3_COF[t]||PS3_COF.bronze,new T.Color(0xffffff));obj=K.cof}
  if(!R.env)ps3SansEnv(obj);
  sc.add(obj);
  if(t!=='delta')tex.push(ps3Ombre(sc,3.9,2.8));
  ps3Studio(sc);
  obj.updateMatrixWorld(true);
  var B=new T.Box3().setFromObject(obj);if(t!=='delta')B.min.y=0;
  ps3Cadre(cam,B,t==='delta'?.05:.6,t==='delta'?.12:.32,.86);
  // le portrait (360 × 300, en double densité) se lit dans la même tâche que son rendu ; la vitrine reprend aussitôt sa taille
  var r=R.r, pr=r.getPixelRatio(), V=PS3.vit, d='';
  r.setPixelRatio(2);r.setSize(360,300,false);r.setClearColor(0x000000,0);
  r.render(sc,cam);
  try{d=r.domElement.toDataURL('image/webp',.86)}catch(e){}
  r.setPixelRatio(pr);
  if(V&&!V.mort&&V.w&&V.h){r.setSize(V.w,V.h,false);V.rendre(true)}
  ps3Jeter(sc,tex);
  // une image ratée (un canevas vide, un navigateur qui ne l'encode pas) : le dessin d'avant reste, pour la visite
  if(!/^data:image\/(webp|png);base64,/.test(d)){PS3.portraits[t]={url:''};return false}
  try{sessionStorage.setItem(PS3_PORTRAIT_CLE+t,d)}catch(e){}
  var u=ps3BlobUrl(d);PS3.portraits[t]={url:u};
  return !!u;
}

/* ── La vitrine ── */
function ps3VitMoteur(){
  if(PS3.vr)return PS3.vr;
  // l'anticrénelage : le multiéchantillonnage du canevas avec une carte graphique ; en rendu logiciel (sans lui), la vitrine est
  // dessinée au double de sa taille et réduite par le navigateur (un suréchantillonnage : plus aucun bord en escalier)
  var T=THREE, r=new T.WebGLRenderer({antialias:!PS3.logiciel,alpha:true}), ss=PS3.logiciel?2:1;
  r.setPixelRatio(PS3.logiciel?2:Math.min(window.devicePixelRatio||1,2));r.setClearColor(0x000000,0);
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;r.outputEncoding=T.sRGBEncoding;
  var cv=r.domElement;cv.className='ps3-vit';cv.setAttribute('aria-hidden','true');
  // rendu logiciel : sans l'environnement préfiltré (ses passes de flou coûtaient des dizaines de secondes sans carte graphique) ;
  // la lumière de studio s'éclaire un peu plus pour le métal (ps3Studio)
  var E={r:r,env:PS3.logiciel?ps3EnvLeger():ps3Env(r),ss:ss,leger:!!PS3.logiciel};
  // un contexte perdu (trop de 3D ouverte ailleurs) : la vitrine rend la main au portrait
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();if(PS3.vr===E){PS3.vr=null;var V=PS3.vit;if(V)V.detruire()}},false);
  PS3.vr=E;return E;
}
function ps3Vitrine(hote,t){
  if(!hote||!PS3.pret||!ps3Webgl()||!window.THREE||!PS3_COF[t])return null;
  var T=THREE, E;
  try{E=ps3VitMoteur()}catch(e){console.error('pass 3d, vitrine :',e);return null}
  if(PS3.vit)PS3.vit.detruire();
  var col=new T.Color((PS_RARE[ps3Meilleure(t)]||PS_RARE.commun).c);
  var sc=new T.Scene();if(E.env)sc.environment=E.env;
  var K=ps3Coffre(T,PS3_COF[t],col);
  K.filet.color.copy(col).multiplyScalar(.22);
  if(!E.env)ps3SansEnv(K.cof);
  E.mat=K.mat;
  var piv=new T.Group();piv.add(K.cof);sc.add(piv);
  var tex=[ps3Ombre(sc,3.9,2.8)];
  ps3Studio(sc);
  var cam=new T.PerspectiveCamera(28,1.2,.1,80);
  // la boîte qui tient le coffre sous tous ses angles (un cylindre autour de son axe)
  K.cof.updateMatrixWorld(true);
  var b=new T.Box3().setFromObject(K.cof), R=0;
  [[b.min.x,b.min.z],[b.max.x,b.min.z],[b.min.x,b.max.z],[b.max.x,b.max.z]].forEach(function(p){R=Math.max(R,Math.hypot(p[0],p[1]))});
  var B=new T.Box3(new T.Vector3(-R,0,-R),new T.Vector3(R,b.max.y,R));
  var V={t:t,ang:-.6,n:0,mort:false,hote:null,w:0,h:0};
  V.rendre=function(force){
    if(V.mort||!V.hote||PS3.vr!==E)return;
    var w=Math.max(1,Math.round(V.hote.clientWidth)), h=Math.max(1,Math.round(V.hote.clientHeight));
    if(w!==V.w||h!==V.h){V.w=w;V.h=h;E.r.setSize(w,h,false);cam.aspect=w/h;ps3Cadre(cam,B,0,.3,.9);force=true}
    if(!force)return;
    piv.rotation.y=V.ang;E.r.render(sc,cam);V.n++;
    if(!V.vu){V.vu=1;V.hote.classList.add('v3d')}
  };
  V.poser=function(a){V.ang=a;V.rendre(true)};
  V.calme=function(){return typeof psCalmeU==='function'&&psCalmeU()};
  V.arreter=function(){if(V.raf)cancelAnimationFrame(V.raf);V.raf=0};
  // tourner de da (radians) : en 180 ms (rien en mouvement réduit)
  V.tourner=function(da){V.aller(V.cible!=null&&V.raf?V.cible+da:V.ang+da)};
  V.aller=function(a){
    V.arreter();V.cible=a;
    if(V.calme()){V.poser(a);V.cible=null;return}
    var a0=V.ang, t0=performance.now();
    var f=function(now){var k=Math.min(1,(now-t0)/180), e=1-Math.pow(1-k,3);V.poser(a0+(a-a0)*e);if(k<1)V.raf=requestAnimationFrame(f);else{V.raf=0;V.cible=null}};
    V.raf=requestAnimationFrame(f);
  };
  // l'élan d'un geste : il s'éteint en une seconde au plus ; aucun en mouvement réduit
  V.elan=function(v){
    V.arreter();if(V.calme()||Math.abs(v)<.002)return;
    var t0=performance.now(), prec=t0;
    var f=function(now){var dt=Math.min(3,(now-prec)/16.7);prec=now;v*=Math.pow(.9,dt);V.poser(V.ang+v*dt);
      if(Math.abs(v)>.0008&&now-t0<1100)V.raf=requestAnimationFrame(f);else V.raf=0};
    V.raf=requestAnimationFrame(f);
  };
  var gl=null;
  var bas=function(e){if(e.button>0)return;V.arreter();gl={x:e.clientX,t:performance.now(),v:0,id:e.pointerId};try{V.hote.setPointerCapture(e.pointerId)}catch(_){}};
  // une souris sans son bouton n'entraîne rien : un geste dont on a perdu la fin (relâché hors de la vitrine) s'arrête là
  var bouge=function(e){if(!gl||e.pointerId!==gl.id)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){gl=null;return}
    var dx=e.clientX-gl.x, now=performance.now(), dt=Math.max(1,now-gl.t);gl.x=e.clientX;gl.t=now;
    var da=dx/Math.max(220,V.hote.clientWidth)*Math.PI*1.25;gl.v=da/dt*16.7;if(da)V.poser(V.ang+da)};
  var haut=function(e){if(!gl||e.pointerId!==gl.id)return;var v=gl.v;gl=null;try{V.hote.releasePointerCapture(e.pointerId)}catch(_){}V.elan(v)};
  var touche=function(e){
    var k=e.key, d=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0;
    if(d){e.preventDefault();V.tourner(d*Math.PI/12);return}
    if(k==='Home'){e.preventDefault();V.aller(0)}
  };
  var ro=window.ResizeObserver?new ResizeObserver(function(){V.rendre()}):null;
  // délier l'hôte (la page redessinée, la vitrine jetée) : le geste en cours et son élan s'arrêtent avec lui — sa capture partie avec
  // l'ancien hôte, sa fin n'arriverait jamais (relecture du lot 2 : le coffre tournait ensuite au simple survol) ; l'hôte redevient
  // un dessin (ni focalisable, ni « en 3D », ni décrit par une aide qui ne vaut que pour la 3D)
  V.delier=function(){var h=V.hote;gl=null;V.arreter();if(!h)return;
    h.removeEventListener('pointerdown',bas);h.removeEventListener('pointermove',bouge);h.removeEventListener('pointerup',haut);h.removeEventListener('pointercancel',haut);
    h.removeEventListener('lostpointercapture',haut);h.removeEventListener('keydown',touche);if(ro)ro.disconnect();h.classList.remove('v3d');
    h.removeAttribute('tabindex');h.removeAttribute('aria-describedby');if(h.dataset.l2d)h.setAttribute('aria-label',h.dataset.l2d);
    V.hote=null};
  // montrer dans un hôte (le même canevas suit l'hôte quand la page se redessine) : il devient l'objet qu'on fait tourner — au
  // clavier, « en 3D », décrit par son aide (data-l3d, data-aide, posés par la page)
  V.montrer=function(h){
    if(V.mort||!h)return;
    if(V.hote!==h){V.delier();V.hote=h;V.w=V.h=0;V.vu=0;
      h.addEventListener('pointerdown',bas);h.addEventListener('pointermove',bouge);h.addEventListener('pointerup',haut);h.addEventListener('pointercancel',haut);
      h.addEventListener('lostpointercapture',haut);h.addEventListener('keydown',touche);if(ro)ro.observe(h);
      h.tabIndex=0;if(h.dataset.aide&&document.getElementById(h.dataset.aide))h.setAttribute('aria-describedby',h.dataset.aide);if(h.dataset.l3d)h.setAttribute('aria-label',h.dataset.l3d)}
    if(E.r.domElement.parentNode!==h){h.appendChild(E.r.domElement);V.rendre(true)}else V.rendre();
  };
  V.detruire=function(){
    if(V.mort)return;V.mort=true;V.arreter();V.delier();
    var cv=E.r.domElement;if(cv.parentNode)cv.parentNode.removeChild(cv);
    ps3Jeter(sc,tex);if(PS3.vit===V)PS3.vit=null;
  };
  PS3.vit=V;
  V.montrer(hote);
  return V;
}
// Quitter l'onglet des coffres : la vitrine et son rendu s'en vont.
function ps3VitrineFin(){
  if(PS3.vit)PS3.vit.detruire();
  var E=PS3.vr;PS3.vr=null;if(E)ps3MoteurJeter(E.r,E.env);
}
