/* ══════════════════════════════════════════════════════════════════════
   LE PASS : L'OUVERTURE D'UN COFFRE EN 3D (outils/communaute/pass-3d.js, préfixe ps3, état PS3)
   Demande de l'utilisateur, 30 octobre 2026 : « l'animation de l'ouverture des coffres, fais-moi une vraie animation 3D
   de qualité, quelque chose avec un vrai effet wow ». Refaite le 8 novembre 2026 en motion design, d'après le storyboard
   validé par l'utilisateur (note communaute-pass-ouverture) — la mythologie grecque mêlée au trading et au futur :
   A le faisceau : le noir, la brume, un faisceau tombe d'un oculus de temple ; le coffre chute dans la lumière, en noir et
     blanc (seul l'or de ses ferrures brille) ;
   B l'impact : il frappe un socle rond de pierre noire, gravé du labyrinthe de Cnossos (le dessus), la grecque sur sa tranche, une
     couronne de petites lumières sur le bord comme un cadran de marché ; la caméra secouée, des éclats de pierre qui volent et
     retombent, la poussière s'écarte ;
   C les ondes : des anneaux de grecque gravée s'élargissent derrière lui ; il tremble de plus en plus, la lumière fuit par la
     fente (blanche) ;
   D l'éclair : le disque d'Hélios traverse l'écran ; le couvercle se décroche (un claquement de lumière) ;
   E les stèles : des stèles géantes s'allument derrière lui et alternent nos œuvres or sur noir et le trading gravé en or ;
   F le nom : retour au noir, le nom du coffre s'écrit en lettres de lumière gravées ; le couvercle s'ouvre, la couleur paraît ;
   G la rareté : son nom empilé en colonne et répété en géant, flou ; la couleur monte de palier en palier (Mortel, Héroïque…)
     jusqu'à la rareté tirée, puis s'arrête dans une impulsion ; une sphère de lumière sort du coffre et flotte ;
   H la sphère grossit et remplit l'écran ; I la carte de l'objet (le HTML de #ps-ouv) paraît sur un champ de sa couleur.
   Plus la rareté est haute, plus il y a d'étapes (PS3_PH). Un doublon : la sphère se condense en une pièce de Mint’or qui tourne
   et se pose. Ni confettis, ni son, ni rayons qui tournent. « Passer » (un clic, Entrée, Espace) va droit à la sphère. Sans WebGL,
   sans three (hors ligne) ou en mouvement réduit : l'ouverture en CSS (pass.js), habillée du même champ de couleur.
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
// Les durées validées par l'utilisateur (s), phase par phase : A le faisceau, B l'impact, C les ondes, D l'éclair, E les stèles,
// F le nom, G la rareté, H la sphère, I la carte (0 : la phase n'existe pas pour cette rareté). Un doublon garde A à G, puis sa fin
// (la pièce, PS3_DBL) remplace H et I.
var PS3_PH={
  commun:[.45,.45,0,0,0,.35,.45,.25,.65],
  peucommun:[.5,.55,.5,0,0,.5,.6,.25,.7],
  rare:[.5,.6,.8,.4,0,.65,.7,.3,.85],
  epique:[.55,.7,1,.45,.8,.7,.75,.3,.75],
  legendaire:[.55,.75,1.4,.5,1.1,.8,.85,.35,1],
  mythique:[.55,.75,2,.55,1.35,.9,1,.4,1.2]
};
var PS3_PH_K='ABCDEFGHI', PS3_DBL=1, PS3_PASSER=.3;
// Ce que chaque rareté met en scène en plus : les anneaux de grecque (C), le rayon de la sphère, l'éclat, la poussière de lumière.
var PS3_R={
  commun:{ann:0,sph:.3,bl:.55,mot:50},
  peucommun:{ann:1,sph:.36,bl:.62,mot:70},
  rare:{ann:2,sph:.42,bl:.72,mot:100},
  epique:{ann:3,sph:.48,bl:.82,mot:130},
  legendaire:{ann:4,sph:.54,bl:.95,mot:170},
  mythique:{ann:6,sph:.6,bl:1.08,mot:210}
};
var PS3_ORDRE=['commun','peucommun','rare','epique','legendaire','mythique'];
var PS3_EXTRAS=['geometries/RoundedBoxGeometry','environments/RoomEnvironment'];
// Les œuvres des stèles (E) : les petites images du Codex, servies à /pass-art/ (or sur noir), chargées pendant la chute.
var PS3_OEUVRES=['zeus','minotaure','labyrinthe'];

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
  // la police gravée des noms (Cinzel, déjà dans la page) : ses graisses chargées d'avance pour les canevas de l'ouverture
  try{if(document.fonts&&!PS3.pol){PS3.pol=1;['700 64px Cinzel','900 64px Cinzel'].forEach(function(f){document.fonts.load(f).catch(function(){})})}}catch(e){}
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
// Le rendu léger : sans carte graphique (le rendu logiciel). window.JD_PS3_PLEIN (les captures des tests) force le rendu entier.
function ps3Logiciel(){return !!PS3.logiciel&&!window.JD_PS3_PLEIN}

/* ── Le moteur : un seul rendu (le canevas revient à chaque ouverture), une scène par ouverture ── */
function ps3Moteur(){
  if(PS3.ren)return PS3.ren;
  var T=THREE, lg=ps3Logiciel(), r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,lg?1:2));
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
  // une lueur serrée autour de ce qui brille : les niveaux les plus larges du flou (qui voilaient tout l'écran de gris) pèsent peu
  var bf=PS3.bloom.compositeMaterial&&PS3.bloom.compositeMaterial.uniforms.bloomFactors;if(bf)bf.value=[1,.82,.52,.2,.05];
  // sans carte graphique, la lueur se calcule à demi-résolution de plus (ses passes de flou sont le gros du travail)
  if(lg){var bs=PS3.bloom.setSize;PS3.bloom.setSize=function(w,h){bs.call(this,Math.max(2,Math.round(w/2)),Math.max(2,Math.round(h/2)))}}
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

/* ── Les dessins de l'ouverture (des canevas, faits une fois et gardés dans PS3.tx quand la police est là) ── */
// Un hasard fixe (mulberry32) : la même scène à chaque ouverture d'une rareté, et la même image quand on la rejoue (PS3.tFixe).
function ps3Alea(g){return function(){g|=0;g=g+0x6D2B79F5|0;var t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// Cinzel prête ? (sinon les canevas prennent Georgia et seront redessinés quand elle arrive)
function ps3Police(){try{return !!(document.fonts&&document.fonts.check('900 40px Cinzel'))}catch(e){return false}}
var PS3_SERIF='Cinzel,"Trajan Pro",Georgia,serif';
function ps3Canv(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ps3CTex(c,srgb){var T=THREE, t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;t.generateMipmaps=false;if(srgb)t.encoding=T.sRGBEncoding;return t}
// L'or de Minotor (les dégradés des cadres du Pass, psa-g-or) en travers d'un rectangle.
function ps3Or(x,x0,y0,x1,y1){var g=x.createLinearGradient(x0,y0,x1,y1);[[0,'#6b4c1a'],[.17,'#f0d793'],[.33,'#ad8235'],[.5,'#fbedbe'],[.68,'#a87b30'],[.85,'#e8c97f'],[1,'#5f4314']].forEach(function(s){g.addColorStop(s[0],s[1])});return g}
// La clé de la grecque du Pass (pass-art.js, psaSprite) : un crochet sur sa ligne de base, dans une case de 12 sur 12.
function ps3Cle(x,ox,oy,u){
  var z=function(n){return n*u/12};
  x.moveTo(ox+z(1.6),oy+z(10.4));x.lineTo(ox+z(1.6),oy+z(1.6));x.lineTo(ox+z(9.4),oy+z(1.6));x.lineTo(ox+z(9.4),oy+z(7.6));
  x.lineTo(ox+z(4.6),oy+z(7.6));x.lineTo(ox+z(4.6),oy+z(4.6));x.lineTo(ox+z(7),oy+z(4.6));
  x.moveTo(ox+z(1.6),oy+z(10.4));x.lineTo(ox+z(13.6),oy+z(10.4));
}
// Du grain de pierre (des points fins tirés d'un hasard fixe).
function ps3Grain(x,w,h,n,a){var r=ps3Alea(91);for(var i=0;i<n;i++){var v=Math.floor(40+r()*90);x.fillStyle='rgba('+v+','+v+','+(v+4)+','+(a*(.4+r()*.6)).toFixed(3)+')';x.fillRect(r()*w,r()*h,1+r()*1.6,1+r()*1.6)}}
/* Le labyrinthe de Cnossos : le labyrinthe classique à sept circuits (le chemin 3-2-1-4-7-6-5, puis le centre), dessiné en cercles
   concentriques, tous ses demi-tours sur l'axe — l'axe (l'entrée) tourné vers la caméra, devant le coffre. Les murs : [mur, début,
   fin] (angles depuis l'axe, a : la largeur angulaire d'un couloir) ; les radiales : [angle, du mur, au mur]. */
function ps3LabyTracer(x,c,R0,pas,a){
  var D=Math.PI*2, r=function(k){return R0-k*pas};
  [[0,a,D],[1,2*a,D-a],[2,a,D-2*a],[3,0,D-a],[4,a,D],[5,2*a,D-a],[6,a,D-2*a],[7,0,D-a]].forEach(function(m){
    x.moveTo(c+r(m[0])*Math.cos(m[1]),c+r(m[0])*Math.sin(m[1]));x.arc(c,c,r(m[0]),m[1],m[2])});
  [[0,0,7],[a,0,2],[a,4,6],[D-a,1,3],[D-a,5,7]].forEach(function(q){var co=Math.cos(q[0]), si=Math.sin(q[0]);
    x.moveTo(c+r(q[1])*co,c+r(q[1])*si);x.lineTo(c+r(q[2])*co,c+r(q[2])*si)});
}
/* Le socle : son dessus (la pierre noire polie, le labyrinthe gravé — sa couleur, son relief et le masque de ses sillons, que la
   lumière parcourt) et sa tranche (la grecque gravée entre deux filets). Le dessus d'un CylinderGeometry : le canevas couvre le
   disque, +x du canevas vers l'avant (z), le haut du canevas vers la droite (x). */
var PS3_SOCLE={R:3.15,H:.62,mur:2.93,pas:.268,a:.106};
function ps3TexSocle(N){
  var X=PS3.tx||(PS3.tx={}), k='socle-'+N;if(X[k])return X[k];
  var c=N/2, s=c/PS3_SOCLE.R, R0=PS3_SOCLE.mur*s, pas=PS3_SOCLE.pas*s, g=Math.max(3,.1*s), A=PS3_SOCLE.a;
  // la couleur : la pierre noire, son poli plus clair au milieu, les sillons sombres et leur arête claire, deux filets au bord
  var cc=ps3Canv(N,N), x=cc.getContext('2d'), gr=x.createRadialGradient(c,c,0,c,c,c);
  gr.addColorStop(0,'#141416');gr.addColorStop(.7,'#0e0e10');gr.addColorStop(1,'#09090a');x.fillStyle=gr;x.fillRect(0,0,N,N);
  ps3Grain(x,N,N,N*3,.16);
  x.lineCap='round';x.lineJoin='round';
  x.beginPath();ps3LabyTracer(x,c,R0,pas,A);x.lineWidth=g+N/340;x.strokeStyle='rgba(120,120,128,.42)';x.stroke();
  x.beginPath();ps3LabyTracer(x,c,R0,pas,A);x.lineWidth=g;x.strokeStyle='#040405';x.stroke();
  x.save();x.translate(-N/900,-N/900);x.beginPath();ps3LabyTracer(x,c,R0,pas,A);x.lineWidth=Math.max(1,N/700);x.strokeStyle='rgba(170,170,180,.22)';x.stroke();x.restore();
  [[3.06,1.4,'rgba(150,150,160,.5)'],[3.11,N/300,'#050506']].forEach(function(f){x.beginPath();x.arc(c,c,f[0]*s,0,Math.PI*2);x.lineWidth=f[1];x.strokeStyle=f[2];x.stroke()});
  // le relief : gris moyen, les sillons creusés
  var cb=ps3Canv(N,N), b=cb.getContext('2d');b.fillStyle='#808080';b.fillRect(0,0,N,N);b.lineCap='round';
  b.filter='blur('+Math.max(1,N/600)+'px)';b.beginPath();ps3LabyTracer(b,c,R0,pas,A);b.lineWidth=g;b.strokeStyle='#141414';b.stroke();
  b.beginPath();b.arc(c,c,3.11*s,0,Math.PI*2);b.lineWidth=N/300;b.stroke();
  // le masque des sillons (la lumière qui les parcourt) : blanc sur noir, adouci
  var cm=ps3Canv(N,N), m=cm.getContext('2d');m.fillStyle='#000';m.fillRect(0,0,N,N);m.lineCap='round';
  m.filter='blur('+Math.max(1,N/420)+'px)';m.beginPath();ps3LabyTracer(m,c,R0,pas,A);m.lineWidth=g*.62;m.strokeStyle='#fff';m.stroke();
  // la tranche : la grecque gravée entre deux filets (la case de la clé est carrée sur le pourtour : 2 répétitions du canevas)
  var W=N*2, H=Math.round(N/8), ct=ps3Canv(W,H), t=ct.getContext('2d'), ctb=ps3Canv(W,H), tb=ctb.getContext('2d');
  t.fillStyle='#101012';t.fillRect(0,0,W,H);ps3Grain(t,W,H,W*2,.14);tb.fillStyle='#808080';tb.fillRect(0,0,W,H);
  var u=H*.4, n=Math.round(W/u), du=W/n, y0=H*.27;
  [[t,'rgba(150,150,160,.45)','#050506',1],[tb,null,'#141414',0]].forEach(function(z){var q=z[0];q.lineCap='square';
    if(z[1]){q.beginPath();for(var i=0;i<n;i++)ps3Cle(q,i*du+H/700,y0+H/700,du);q.lineWidth=Math.max(2,H/30);q.strokeStyle=z[1];q.stroke()}
    q.beginPath();for(var j=0;j<n;j++)ps3Cle(q,j*du,y0,du);q.lineWidth=Math.max(2,H/38);q.strokeStyle=z[2];q.stroke();
    [H*.12,H*.9].forEach(function(yy){q.beginPath();q.moveTo(0,yy);q.lineTo(W,yy);q.lineWidth=Math.max(1.5,H/50);q.strokeStyle=z[2];q.stroke();
      if(z[1]){q.beginPath();q.moveTo(0,yy+H/40);q.lineTo(W,yy+H/40);q.lineWidth=1;q.strokeStyle=z[1];q.stroke()}})});
  var T=THREE, rep=function(tt){tt.wrapS=T.RepeatWrapping;tt.repeat.set(2,1);return tt};
  var R={haut:ps3Texture(cc,true),relief:ps3Texture(cb,false),masque:ps3CTex(cm,false),tranche:rep(ps3Texture(ct,true)),trancheR:rep(ps3Texture(ctb,false))};
  [R.haut,R.relief].forEach(function(tt){tt.wrapS=tt.wrapT=T.ClampToEdgeWrapping});
  X[k]=R;return R;
}
// La case de la grecque des anneaux (C) : la clé blanche sur le transparent, répétée tout autour de l'anneau.
function ps3TexMeandre(){
  var X=PS3.tx||(PS3.tx={});if(X.meandre)return X.meandre;
  var c=ps3Canv(128,128), x=c.getContext('2d');x.lineCap='square';x.lineJoin='miter';
  x.strokeStyle='#fff';x.lineWidth=13;x.beginPath();ps3Cle(x,0,-4,128);x.stroke();
  var t=ps3CTex(c,false);t.wrapS=THREE.RepeatWrapping;X.meandre=t;return t;
}
// Le nom d'un coffre sur deux lignes : « COFFRE DU » en petit, « MINOTAURE » en grand.
function ps3NomLignes(nom){
  var m=/^(Coffre (?:du|des|de la|de))\s+(.+)$/i.exec(nom||'')||/^(Coffre)\s+(.+)$/i.exec(nom||'');
  return m?[m[1].toUpperCase(),m[2].toUpperCase()]:['',String(nom||'').toUpperCase()];
}
// Des lettres de lumière gravées (F) : un contour de lumière, un cœur à peine allumé, la lueur autour (Cinzel).
function ps3TexNom(nom,N){
  var X=PS3.tx||(PS3.tx={}), k='nom2-'+nom+'-'+N;if(X[k])return X[k];
  var L=ps3NomLignes(nom), W=N, H=N/2, c=ps3Canv(W,H), x=c.getContext('2d');
  x.textAlign='center';x.textBaseline='alphabetic';try{x.letterSpacing='0.06em'}catch(e){}
  var f2=H*.4;x.font='900 '+f2+'px '+PS3_SERIF;var w2=x.measureText(L[1]).width;if(w2>W*.9)f2*=W*.9/w2;
  var f1=Math.min(f2*.42,H*.17), y1=H*.3, y2=y1+f2*.98;
  var trace=function(t,f,y,poids,esp){x.font=poids+' '+f+'px '+PS3_SERIF;try{x.letterSpacing=esp}catch(e){}
    x.shadowColor='rgba(255,255,255,.42)';x.shadowBlur=f*.16;x.lineJoin='round';
    x.lineWidth=Math.max(1.2,f*.045);x.strokeStyle='rgba(255,255,255,.95)';x.strokeText(t,W/2,y);
    x.shadowBlur=0;var g=x.createLinearGradient(0,y-f*.8,0,y);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.55,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,.12)');
    x.fillStyle=g;x.fillText(t,W/2,y);
    x.lineWidth=Math.max(.8,f*.012);x.strokeStyle='rgba(255,255,255,.55)';x.save();x.translate(0,f*.035);x.strokeText(t,W/2,y);x.restore()};
  if(L[0])trace(L[0],f1,y1,'700','0.32em');
  trace(L[1],f2,y2,'900','0.06em');
  var t=ps3CTex(c,false);if(ps3Police())X[k]=t;else PS3.txPol=true;return t;
}
// Le nom d'une rareté, une ligne de la colonne (G) : blanc, sa lueur cuite autour.
function ps3TexMot(mot,N){
  var X=PS3.tx||(PS3.tx={}), k='mot-'+mot+'-'+N;if(X[k])return X[k];
  var W=N, H=N/4, c=ps3Canv(W,H), x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  var f=H*.62;x.font='800 '+f+'px '+PS3_SERIF;try{x.letterSpacing='0.16em'}catch(e){}
  var w=x.measureText(mot).width;if(w>W*.94){f*=W*.94/w;x.font='800 '+f+'px '+PS3_SERIF}
  x.shadowColor='rgba(255,255,255,.85)';x.shadowBlur=f*.28;x.fillStyle='#fff';x.fillText(mot,W/2,H*.54);x.shadowBlur=0;x.fillText(mot,W/2,H*.54);
  var t=ps3CTex(c,false);if(ps3Police())X[k]=t;else PS3.txPol=true;return t;
}
// Le même nom en géant et flou (G), en travers de l'écran : sa largeur suit le mot (t.ps3r = largeur / hauteur).
function ps3TexGeant(mot,N){
  var X=PS3.tx||(PS3.tx={}), k='geant-'+mot+'-'+N;if(X[k])return X[k];
  var H=N/4, f=H*.74, m=ps3Canv(8,8).getContext('2d');m.font='900 '+f+'px '+PS3_SERIF;try{m.letterSpacing='0.04em'}catch(e){}
  var W=Math.min(N*2,Math.ceil(m.measureText(mot).width+H*.6)), c=ps3Canv(W,H), x=c.getContext('2d');
  x.font=m.font;try{x.letterSpacing='0.04em'}catch(e){}x.textAlign='center';x.textBaseline='middle';x.filter='blur('+Math.round(H*.045)+'px)';x.fillStyle='#fff';x.fillText(mot,W/2,H*.53);
  var t=ps3CTex(c,false);t.ps3r=W/H;if(ps3Police())X[k]=t;else PS3.txPol=true;return t;
}
/* Le trading gravé en or (E) : un graphique en chandeliers (creux quand ça monte, plein quand ça baisse, comme le cadre
   « Chandeliers gravés ») et un ruban de cotations, sur le noir des œuvres, au trait d'une estampe (des hachures fines). */
function ps3Planche(x,W,H){
  x.fillStyle='#060504';x.fillRect(0,0,W,H);
  x.save();x.globalAlpha=.07;x.strokeStyle=ps3Or(x,0,0,W,H);x.lineWidth=1;x.beginPath();for(var i=-H;i<W;i+=5){x.moveTo(i,0);x.lineTo(i+H,H)}x.stroke();x.restore();
  x.strokeStyle=ps3Or(x,0,0,W,H);x.lineWidth=Math.max(1.5,W/120);x.strokeRect(W*.04,W*.04,W*.92,H-W*.08);x.lineWidth=Math.max(1,W/240);x.strokeRect(W*.065,W*.065,W*.87,H-W*.13);
}
function ps3TexChandeliers(W,H,graine){
  var X=PS3.tx||(PS3.tx={}), k='chand-'+W+'-'+graine;if(X[k])return X[k];
  var c=ps3Canv(W,H), x=c.getContext('2d');ps3Planche(x,W,H);
  var or=ps3Or(x,0,0,W,H), r=ps3Alea(graine), n=15, p=50, P=[];
  for(var i=0;i<n;i++){var o=p, cl=o+(r()-.38)*9, hi=Math.max(o,cl)+r()*4, lo=Math.min(o,cl)-r()*4;P.push([o,cl,hi,lo]);p=cl}
  var mn=Math.min.apply(null,P.map(function(q){return q[3]})), mx=Math.max.apply(null,P.map(function(q){return q[2]}));
  var x0=W*.13, x1=W*.87, y0=H*.22, y1=H*.8, Y=function(v){return y1-(v-mn)/(mx-mn||1)*(y1-y0)};
  x.globalAlpha=.22;x.strokeStyle=or;x.lineWidth=1;for(var g=0;g<5;g++){var yy=y0+(y1-y0)*g/4;x.beginPath();x.moveTo(x0,yy);x.lineTo(x1,yy);x.stroke()}x.globalAlpha=1;
  var dx=(x1-x0)/n, bw=dx*.56;x.lineWidth=Math.max(1,W/150);
  P.forEach(function(q,i){var cx=x0+dx*(i+.5), up=q[1]>=q[0], ya=Y(Math.max(q[0],q[1])), yb=Y(Math.min(q[0],q[1]));
    x.strokeStyle=or;x.fillStyle=or;x.beginPath();x.moveTo(cx,Y(q[2]));x.lineTo(cx,ya);x.moveTo(cx,yb);x.lineTo(cx,Y(q[3]));x.stroke();
    if(up)x.strokeRect(cx-bw/2,ya,bw,Math.max(2,yb-ya));else x.fillRect(cx-bw/2,ya,bw,Math.max(2,yb-ya))});
  x.fillStyle=or;x.textAlign='center';x.font='700 '+Math.round(H*.055)+'px '+PS3_SERIF;try{x.letterSpacing='0.2em'}catch(e){}
  x.fillText('NASDAQ · 5 MIN',W/2,H*.15);x.font='600 '+Math.round(H*.04)+'px '+PS3_SERIF;x.fillText('LE LABYRINTHE DES COURS',W/2,H*.9);
  var t=ps3CTex(c,true);if(ps3Police())X[k]=t;else PS3.txPol=true;return t;
}
function ps3TexRuban(W,H){
  var X=PS3.tx||(PS3.tx={}), k='ruban-'+W;if(X[k])return X[k];
  var c=ps3Canv(W,H), x=c.getContext('2d');ps3Planche(x,W,H);
  var or=ps3Or(x,0,0,W,H), L=[['NQ',1,'21 486,25'],['ES',0,'6 012,50'],['YM',1,'44 120'],['GC',1,'2 685,4'],['CL',0,'71,32'],['6E',1,'1,0842']];
  x.fillStyle=or;x.strokeStyle=or;x.textBaseline='middle';x.font='700 '+Math.round(H*.05)+'px '+PS3_SERIF;x.textAlign='center';try{x.letterSpacing='0.22em'}catch(e){}
  x.fillText('COTATIONS',W/2,H*.13);
  var y0=H*.21, dy=(H*.88-y0)/L.length;
  L.forEach(function(l,i){var y=y0+dy*(i+.5);
    x.globalAlpha=.35;x.lineWidth=1;x.beginPath();x.moveTo(W*.1,y0+dy*i);x.lineTo(W*.9,y0+dy*i);x.stroke();x.globalAlpha=1;
    x.font='700 '+Math.round(H*.058)+'px '+PS3_SERIF;try{x.letterSpacing='0.08em'}catch(e){}x.textAlign='left';x.fillText(l[0],W*.12,y);
    var tx=W*.36, s=H*.022;x.beginPath();if(l[1]){x.moveTo(tx-s,y+s*.7);x.lineTo(tx+s,y+s*.7);x.lineTo(tx,y-s*.9)}else{x.moveTo(tx-s,y-s*.7);x.lineTo(tx+s,y-s*.7);x.lineTo(tx,y+s*.9)}x.closePath();if(l[1])x.stroke();else x.fill();
    x.font='600 '+Math.round(H*.05)+'px '+PS3_SERIF;try{x.letterSpacing='0.02em'}catch(e){}x.textAlign='right';x.fillText(l[2],W*.88,y)});
  var t=ps3CTex(c,true);if(ps3Police())X[k]=t;else PS3.txPol=true;return t;
}
// Le noir et blanc des premières phases (A à E) : les matières de la scène se teignent de gris, sauf le métal — l'or des ferrures
// brille seul ; uMono (partagé) passe à 0 quand la couleur paraît (F). Une seule fonction pour toutes (le même programme compilé).
var PS3_MONO=function(sh){sh.uniforms.uMono=this.userData.mono;
  sh.fragmentShader='uniform float uMono;\n'+sh.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n\tgl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))),uMono);')};
function ps3MonoPatch(obj,U){
  var vus=[];
  obj.traverse(function(o){var m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(function(x){
    if(vus.indexOf(x)>=0||!x.isMeshStandardMaterial||x.metalness>=.9)return;vus.push(x);x.userData.mono=U;x.onBeforeCompile=PS3_MONO})});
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

/* ══════════════════════════════════════════════════════════════════════
   L'OUVERTURE (8 novembre 2026) : le minutage, la scène, la caméra, une image à l'instant t
   ══════════════════════════════════════════════════════════════════════ */
// Le minutage d'une ouverture (s) : chaque phase [début, fin] (une phase absente : début = fin), X la fin d'un doublon (la pièce),
// rev l'instant où la carte paraît (--p3-rev), txt celui où le texte et les boutons commencent à venir (ils sont là à fin).
function ps3Minutage(rar,dbl){
  var d=PS3_PH[rar]||PS3_PH.commun, M={}, t=0;
  for(var i=0;i<9;i++){var k=PS3_PH_K[i];if(dbl&&(k==='H'||k==='I')){M[k]=[t,t];continue}M[k]=[t,t+d[i]];t+=d[i]}
  M.X=dbl?[t,t+PS3_DBL]:[t,t];if(dbl)t+=PS3_DBL;
  M.fin=t;M.rev=dbl?M.X[0]+.32:M.I[0];M.txt=Math.max(M.rev+.25,M.fin-.42);
  return M;
}
function ps3Clamp(x){return x<0?0:x>1?1:x}
function ps3Ease(x){return 1-Math.pow(1-ps3Clamp(x),3)}
function ps3EaseIn(x){x=ps3Clamp(x);return x*x*x}
function ps3Lisse(x){x=ps3Clamp(x);return x*x*(3-2*x)}
function ps3Ressort(x){x=ps3Clamp(x);var c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
// L'avancement d'une phase à l'instant t (0 avant, 1 après ; une phase absente : 1 dès son instant)
function ps3Av(S,k,t){var p=S.ph[k], d=p[1]-p[0];return d>0?ps3Clamp((t-p[0])/d):t>=p[0]?1:0}
function ps3PhaseDe(S,t){var K='ABCDEFGHIX';for(var i=0;i<K.length;i++){var p=S.ph[K[i]];if(p[1]>p[0]&&t<p[1])return K[i]}return 'fin'}

/* Les œuvres des stèles : chargées pendant la chute (le cache du navigateur les garde pour la fois suivante) ; en rendu léger, réduites. */
function ps3Oeuvres(S){
  S.oeuvres=[null,null,null];
  var base=typeof PSA_BASE!=='undefined'?PSA_BASE:'/pass-art/', v=typeof PSA_V!=='undefined'?PSA_V:'1';
  PS3_OEUVRES.forEach(function(id,i){
    var im=new Image();im.decoding='async';
    im.onload=function(){if(PS3.S!==S)return;var T=THREE, tx;
      if(S.leger){var c=ps3Canv(120,160);c.getContext('2d').drawImage(im,0,0,120,160);tx=ps3CTex(c,true)}
      else{tx=new T.Texture(im);tx.encoding=T.sRGBEncoding;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;tx.needsUpdate=true}
      S.tex.push(tx);S.oeuvres[i]=tx};
    im.src=base+id+'-p.webp?v='+v;
  });
}
// L'image d'une stèle au battement i : une œuvre, puis le trading gravé, en alternance (une œuvre pas encore là : la gravure).
function ps3SteleTex(S,i){
  var s=['o0','ch','o1','ru','o2','ch2'][i%6];
  if(s[0]==='o')return S.oeuvres[+s[1]]||(i%4<2?S.txRu:S.txCh2);
  return s==='ch'?S.txCh:s==='ru'?S.txRu:S.txCh2;
}
function ps3Garde(S,t){if(t&&!(PS3.tx&&Object.keys(PS3.tx).some(function(k){return PS3.tx[k]===t})))S.tex.push(t);return t}

/* ── La scène : le coffre, le socle gravé, le faisceau, les éclats, les anneaux, Hélios, les stèles, le nom, la rareté, la
   sphère, la pièce d'un doublon. Tout est posé une fois (les lumières aussi : leur nombre ne change jamais, pas de recompilation) ;
   ps3Image les règle à chaque instant. ── */
function ps3Scene(t,rar,doublon){
  var T=THREE, M=PS3_COF[t]||PS3_COF.bronze, Rg=PS3_R[rar]||PS3_R.commun, col=new T.Color((PS_RARE[rar]||PS_RARE.commun).c);
  var lg=ps3Logiciel(), leger=lg||Math.min(window.innerWidth,window.innerHeight)<560;
  var S={T:T,M:M,Rg:Rg,col:col,rar:rar,t:t,doublon:!!doublon,lg:lg,leger:leger,t0:0,sc:new T.Scene(),cam:new T.PerspectiveCamera(32,1,.1,240),tex:[],vit:false,obs:{}};
  S.ph=ps3Minutage(rar,doublon);S.ri=Math.max(0,PS3_ORDRE.indexOf(rar));
  S.paliers=PS3_ORDRE.slice(0,S.ri+1).map(function(k){return new T.Color(PS_RARE[k].c)});
  S.noms=PS3_ORDRE.slice(0,S.ri+1).map(function(k){return PS_RARE[k].nom.toUpperCase()});
  S.vue=new T.Color(1,1,1);S.blanc=new T.Color(1,1,1);S.mono={value:1};
  var sc=S.sc;sc.background=new T.Color(0);sc.fog=new T.FogExp2(0,.03);
  if(PS3.env)sc.environment=PS3.env;
  var lueur=ps3Lueur();S.tex.push(lueur);
  var mat=function(o){return new T.MeshStandardMaterial(o)};
  var add=function(o){o.transparent=true;o.depthWrite=false;o.blending=T.AdditiveBlending;o.toneMapped=false;return o};
  var vs='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  // Le coffre (ps3Coffre : le même pour l'ouverture, la vitrine et les portraits), en noir et blanc jusqu'à F, sauf son métal.
  var K=ps3Coffre(T,M,col);
  S.filet=K.filet;S.cof=K.cof;S.fond=K.fond;S.fuite=K.fuite;S.piv=K.piv;sc.add(K.cof);
  ps3MonoPatch(K.cof,S.mono);
  // Le socle : la pierre noire, le labyrinthe gravé dessus, la grecque sur la tranche ; son dessus à y = 0 (le coffre s'y pose).
  var SO=PS3_SOCLE, X=ps3TexSocle(lg?512:1024);
  var pierre=mat({color:0xffffff,map:X.tranche,bumpMap:X.trancheR,bumpScale:.014,roughness:.46,metalness:.2,envMapIntensity:.32});
  var dessus=mat({color:0xffffff,map:X.haut,bumpMap:X.relief,bumpScale:.022,roughness:.3,metalness:.28,envMapIntensity:.34});
  var socle=new T.Mesh(new T.CylinderGeometry(SO.R,SO.R*1.015,SO.H,leger?80:128,1,false),[pierre,dessus,mat({color:0x050506,roughness:.9})]);
  socle.position.y=-SO.H/2;sc.add(socle);
  var sol=new T.Mesh(new T.CircleGeometry(80,64),new T.MeshBasicMaterial({color:0x000000}));
  sol.rotation.x=-Math.PI/2;sol.position.y=-SO.H;sc.add(sol);
  // la lumière qui parcourt les sillons du labyrinthe (l'onde de l'impact, la couleur de la rareté)
  S.lab=new T.Mesh(new T.CircleGeometry(SO.R*.99,leger?80:128),new T.ShaderMaterial(add({uniforms:{m:{value:X.masque},c:{value:new T.Color(1,1,1)},k:{value:1},o:{value:-1},b:{value:0},R:{value:SO.R}},
    vertexShader:'uniform float R;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vU=vec2(.5+.5*w.z/R,.5+.5*w.x/R);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float k,o,b;varying vec2 vU;void main(){float a=texture2D(m,vU).r;float r=length(vU-.5)*2.;'
      +'float w=o<0.?0.:exp(-pow((r-o)*6.5,2.))*1.6;float al=a*(w+b)*k;gl_FragColor=vec4(c*al,al);}'})));
  S.lab.rotation.x=-Math.PI/2;S.lab.position.y=.006;sc.add(S.lab);
  // la couronne de petites lumières sur le bord, comme un cadran de marché (un repère plus fort toutes les six)
  var nL=leger?64:96, gL=new T.BufferGeometry(), PL=new Float32Array(nL*3), AL=new Float32Array(nL);
  for(var i=0;i<nL;i++){var a=i/nL*Math.PI*2;PL[i*3]=Math.sin(a)*(SO.R-.075);PL[i*3+1]=.02;PL[i*3+2]=Math.cos(a)*(SO.R-.075);AL[i]=i}
  gL.setAttribute('position',new T.BufferAttribute(PL,3));gL.setAttribute('ai',new T.BufferAttribute(AL,1));
  S.cour=new T.Points(gL,new T.ShaderMaterial(add({uniforms:{c:{value:new T.Color(1,1,1)},k:{value:0},on:{value:0},tete:{value:-9},n:{value:nL},px:{value:400}},
    vertexShader:'attribute float ai;uniform float on,tete,n,px;varying float vB;void main(){float a=ai/n*6.2831853;float d=abs(mod(a+3.14159265,6.2831853)-3.14159265);'
      +'float maj=mod(ai,6.)<.5?1.:.5;float sw=smoothstep(on*3.3-.14,on*3.3,d);float dt=abs(mod(a-tete+3.14159265,6.2831853)-3.14159265);'
      +'vB=maj*(1.-sw)+exp(-dt*dt*70.)*1.8;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(maj>.9?1.3:1.)*.25*px/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;uniform float k;varying float vB;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d);a*=a*vB*k;gl_FragColor=vec4(mix(c,vec3(1.),.3)*a,a);}'})));
  S.cour.frustumCulled=false;sc.add(S.cour);
  // l'ombre de contact (elle suit la chute) et la lueur de la rareté sur le socle
  S.omb=new T.Mesh(new T.PlaneGeometry(3.8,2.9),new T.MeshBasicMaterial({map:lueur,color:0x000000,transparent:true,opacity:.85,depthWrite:false}));
  S.omb.rotation.x=-Math.PI/2;S.omb.position.y=.012;sc.add(S.omb);
  S.halo=new T.Mesh(new T.PlaneGeometry(6.4,6.4),new T.MeshBasicMaterial(add({map:lueur,color:col.clone(),opacity:0})));
  S.halo.rotation.x=-Math.PI/2;S.halo.position.y=.014;sc.add(S.halo);
  // Les lumières (toutes posées d'emblée) : le ciel bas, la clé, le contre-jour, l'appoint, le dedans du coffre, le faisceau, la sphère.
  S.hemi=new T.HemisphereLight(0x9fb0ff,0x000000,.1);sc.add(S.hemi);
  S.cle=new T.SpotLight(0xfff3e0,0,30,.26,.85,1.4);S.cle.position.set(3.2,8.5,6);S.cle.target.position.set(0,.7,0);sc.add(S.cle);sc.add(S.cle.target);
  S.contre=new T.SpotLight(0xffffff,0,26,.32,.9,1.2);S.contre.position.set(-3.5,5.5,-6);S.contre.target.position.set(0,1,0);sc.add(S.contre);sc.add(S.contre.target);
  S.face=new T.PointLight(0xffe7c7,0,7,2);S.face.position.set(0,1.6,4.2);sc.add(S.face);
  S.dedans=new T.PointLight(0xffffff,0,9,2);S.dedans.position.set(0,1.5,.1);sc.add(S.dedans);
  S.lFx=new T.SpotLight(0xffffff,0,60,.27,.6,1);S.lFx.position.set(0,12,0);S.lFx.target.position.set(0,0,0);sc.add(S.lFx);sc.add(S.lFx.target);
  S.lSph=new T.PointLight(col.clone(),0,10,2);sc.add(S.lSph);
  // A. Le faisceau : un cône de lumière depuis l'oculus (plus dense au milieu, il ruisselle), sa flaque sur le socle, la brume
  // éclairée derrière lui, l'oculus lui-même. Sa hauteur est posée par ps3Cadrer (juste au-dessus de l'image).
  var gF=new T.CylinderGeometry(.55,1.95,1,48,1,true);gF.translate(0,-.5,0);
  S.fx=new T.Mesh(gF,new T.ShaderMaterial(add({uniforms:{k:{value:0},rev:{value:0},t:{value:0}},side:T.DoubleSide,
    vertexShader:'varying vec2 vU;varying float vF;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float k,rev,t;varying vec2 vU;varying float vF;void main(){float h=vU.y;float a=pow(vF,1.8)*(.28+.72*h)*k;'
      +'a*=.84+.16*sin(vU.x*62.83+t*.7)*sin(vU.x*25.13-t*.45);a*=smoothstep(1.-rev-.07,1.-rev+.01,h);gl_FragColor=vec4(vec3(a),a);}'})));
  sc.add(S.fx);
  S.flaque=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial(add({map:lueur,color:0xffffff,opacity:0})));
  S.flaque.rotation.x=-Math.PI/2;S.flaque.position.y=.016;sc.add(S.flaque);
  S.brume=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial(add({map:lueur,color:0xffffff,opacity:0,fog:false})));S.brume.position.z=-3.6;sc.add(S.brume);
  S.ocu=new T.Mesh(new T.CircleGeometry(.66,48),new T.MeshBasicMaterial({color:0x000000,toneMapped:false,fog:false,side:T.DoubleSide}));S.ocu.rotation.x=Math.PI/2;sc.add(S.ocu);
  S.ocuH=new T.Sprite(new T.SpriteMaterial(add({map:lueur,color:0xffffff,opacity:0,fog:false})));sc.add(S.ocuH);
  // la brume dans le faisceau : des grains qui flottent et descendent lentement dans la lumière
  var ra=ps3Alea(5);S.mouches=ps3Grains(sc,leger?22:44,new T.Color(1,1,1));S.mouches.G.forEach(function(g){g.h=ra();g.a=ra()*Math.PI*2;g.r=Math.sqrt(ra())*.92;g.sz=.03+ra()*.05});
  // B. Les éclats de pierre (instanciés, d'un hasard fixe) et la poussière de l'impact.
  var rr=ps3Alea(17+S.ri*31), nE=leger?14:36, gE=new T.IcosahedronGeometry(1,0);gE.scale(1,.62,.86);
  var mE=mat({color:0x2c2c30,roughness:.5,metalness:.12,flatShading:true,envMapIntensity:.7});
  S.eclats={m:new T.InstancedMesh(gE,mE,nE),L:[],part:false,o:new T.Object3D()};S.eclats.m.frustumCulled=false;sc.add(S.eclats.m);
  for(var e=0;e<nE;e++)S.eclats.L.push({p:new T.Vector3(),v:new T.Vector3(),w:new T.Vector3(rr()*16-8,rr()*12-6,rr()*16-8),r:new T.Euler(rr()*6,rr()*6,rr()*6),
    s:new T.Vector3(.05+rr()*.11,.04+rr()*.08,.05+rr()*.1),a:rr()*Math.PI*2,r0:1.05+rr()*.55,vr:1.4+rr()*3.6,vy:2.4+rr()*4.6,pose:false});
  ps3MonoPatch(S.eclats.m,S.mono);
  S.pous=ps3Grains(sc,leger?32:48,new T.Color(0x8e8e93));
  // C. Les ondes : des anneaux de grecque gravée qui s'élargissent derrière le coffre, dans le plan vertical.
  S.anneaux=[];var mt=ps3TexMeandre();
  for(var q=0;q<Rg.ann;q++){
    var an=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(add({uniforms:{m:{value:mt},k:{value:0},r:{value:.2},lw:{value:.04},n:{value:34},c:{value:new T.Color(1,1,1)}},vertexShader:vs,
      fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float k,r,lw,n;varying vec2 vU;void main(){vec2 p=(vU-.5)*2.;float d=length(p);float b=(d-(r-lw*.5))/lw;'
        +'if(b<-.9||b>1.9)discard;float an=atan(p.y,p.x)/6.2831853+.5;float m1=texture2D(m,vec2(an*n,1.-clamp(b,0.,1.))).a*step(0.,b)*step(b,1.);'
        +'float fil=exp(-pow((b+.12)*11.,2.))+exp(-pow((b-1.12)*11.,2.));float gl=exp(-pow((b-.5)*1.4,2.))*.16;'
        +'float a=(m1*.95+fil*.75+gl)*k;gl_FragColor=vec4(c*a,a);}'})));
    an.position.set(0,.78,-1.3);an.scale.setScalar(16);an.visible=false;sc.add(an);S.anneaux.push(an)}
  // D. Le disque d'Hélios : un grand disque de lumière (le bord assombri, de fins cercles gravés, sa couronne) qui traverse l'écran.
  S.hel=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(add({uniforms:{k:{value:0},c:{value:new T.Color(1,1,1)}},vertexShader:vs,
    fragmentShader:'uniform float k;uniform vec3 c;varying vec2 vU;void main(){vec2 p=(vU-.5)*2.;float d=length(p);'
      +'float disc=smoothstep(.56,.548,d);float limb=mix(1.,.6,pow(clamp(d/.56,0.,1.),2.4));float gr=.95+.05*sin(d*130.);'
      +'float cor=exp(-max(0.,d-.55)*7.5)*.34*smoothstep(1.,.9,d);float a=(disc*limb*gr*.95+cor*(1.-disc))*k;gl_FragColor=vec4(c*a,a);}'})));
  S.hel.visible=false;sc.add(S.hel);
  // E. Les stèles : trois dalles de pierre (corniche, fronton, socle) et leur image allumée, qui change en rythme.
  var cS=lg?[120,160]:[240,320];
  S.txCh=ps3Garde(S,ps3TexChandeliers(cS[0],cS[1],7));S.txCh2=ps3Garde(S,ps3TexChandeliers(cS[0],cS[1],23));S.txRu=ps3Garde(S,ps3TexRuban(cS[0],cS[1]));
  var pS=mat({color:0x101013,roughness:.72,metalness:.08,envMapIntensity:.16});
  var stele=function(w,h){var g=new T.Group(), B=function(x,y,z){return new T.Mesh(new T.BoxGeometry(x,y,z),pS)};
    g.add(B(w,h,.3));var co=B(w+.34,.22,.44);co.position.y=h/2+.11;g.add(co);var so=B(w+.3,.3,.44);so.position.y=-h/2-.15;g.add(so);
    var sh=new T.Shape();sh.moveTo(-(w+.34)/2,0);sh.lineTo((w+.34)/2,0);sh.lineTo(0,.5);sh.closePath();
    var fg=new T.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:false});fg.translate(0,0,-.17);var fr=new T.Mesh(fg,pS);fr.position.y=h/2+.22;g.add(fr);
    var pw=w-.44, ph=pw*4/3, pan=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({map:S.txCh,color:0x000000,toneMapped:false}));pan.position.set(0,-.04,.152);g.add(pan);
    var lu=new T.Mesh(new T.PlaneGeometry(w*2.3,h*1.7),new T.MeshBasicMaterial(add({map:lueur,color:0x000000,fog:false})));lu.position.set(0,0,-.4);g.add(lu);
    g.visible=false;sc.add(g);return {g:g,pan:pan,lu:lu}};
  S.steles=Rg&&S.ph.E[1]>S.ph.E[0]?[stele(3.1,4.5),stele(2.6,3.8),stele(2.6,3.8)]:[];
  // F. Le nom du coffre, en lettres de lumière gravées (Titan et au-dessus), qui s'écrit de gauche à droite.
  if(S.ri>=2){var tn=ps3Garde(S,ps3TexNom((typeof PS_COFFRES!=='undefined'&&PS_COFFRES[t]||{}).nom||'',lg?512:1024));
    S.nom=new T.Mesh(new T.PlaneGeometry(1,.5),new T.ShaderMaterial(add({uniforms:{m:{value:tn},k:{value:0},w:{value:0},c:{value:new T.Color(1,1,1)}},vertexShader:vs,
      fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float k,w;varying vec2 vU;void main(){float x=texture2D(m,vU).a;float v=smoothstep(w,w-.05,vU.x);float b=exp(-pow((vU.x-w)*34.,2.));'
        +'float a=x*(v+b*1.2)*k;gl_FragColor=vec4(c*a,a);}'})));
    S.nom.visible=false;sc.add(S.nom)}
  // G. La rareté : son nom empilé en colonne (des lignes de lumière) et répété en géant, flou ; Mortel : le mot seul.
  S.motsT=S.noms.map(function(n){return ps3Garde(S,ps3TexMot(n,lg?256:512))});
  S.geantsT=S.ri>=1?S.noms.map(function(n){return ps3Garde(S,ps3TexGeant(n,lg?512:1024))}):null;
  S.nl=S.ri>=1?9:1;
  S.colonne=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(add({uniforms:{m:{value:S.motsT[0]},k:{value:0},n:{value:S.nl},rev:{value:1},c:{value:new T.Color(1,1,1)}},vertexShader:vs,
    fragmentShader:'uniform sampler2D m;uniform vec3 c;uniform float k,n,rev;varying vec2 vU;void main(){float y=vU.y*n;float li=floor(y);float x=texture2D(m,vec2(vU.x,fract(y))).a;'
      +'float on=smoothstep(li-.3,li+.7,rev*n);float r=n>1.5?li/(n-1.):.4;float br=.42+.58*exp(-pow((r-.58)*2.,2.));float a=x*on*br*k;gl_FragColor=vec4(mix(c,vec3(1.),.12)*a,a);}'})));
  S.colonne.visible=false;sc.add(S.colonne);
  if(S.geantsT){S.geant=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial(add({map:S.geantsT[0],color:0x000000,fog:false})));S.geant.visible=false;sc.add(S.geant)}
  // La sphère de lumière : une coquille (plus vive sur son bord, comme du verre) et un cœur, additifs ; sa lumière éclaire le coffre.
  var sg=leger?28:48;
  S.sph=new T.Group();S.sph.visible=false;sc.add(S.sph);
  S.sphC=new T.Mesh(new T.SphereGeometry(1,sg,Math.round(sg*.66)),new T.ShaderMaterial(add({uniforms:{c:{value:col.clone()},k:{value:0},t:{value:0}},side:T.DoubleSide,
    vertexShader:'varying vec3 vN,vV,vP;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vP=position;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;uniform float k,t;varying vec3 vN,vV,vP;void main(){float f=1.-abs(dot(vN,vV));float fr=pow(f,2.3);'
      +'float ve=sin(vP.x*6.+t*1.4)*sin(vP.y*5.-t*1.1)*sin(vP.z*7.+t*.8);float a=(fr*1.25+.07+.05*ve)*k;gl_FragColor=vec4(mix(c,vec3(1.),fr*.18)*a,a);}'})));
  S.sph.add(S.sphC);
  S.sphN=new T.Sprite(new T.SpriteMaterial(add({map:lueur,color:col.clone(),opacity:1,fog:false})));S.sphN.scale.setScalar(2.5);S.sph.add(S.sphN);
  // La pièce des Mint’or d'un doublon (la face frappée du « M » aux cornes, la tranche cannelée) et sa lueur.
  if(doublon){var Pd=ps3PieceDelta();S.piece=Pd.g;Pd.tex.forEach(function(x){S.tex.push(x)});S.piece.visible=false;sc.add(S.piece);
    S.pieceL=new T.Sprite(new T.SpriteMaterial(add({map:lueur,color:col.clone(),opacity:0,fog:false})));sc.add(S.pieceL)}
  // La poussière de lumière : blanche vers la fente pendant l'attente, puis elle monte de la bouche du coffre.
  S.mots=ps3Grains(sc,Math.round(Rg.mot*(leger?.55:1)),new T.Color(1,1,1));
  return S;
}

/* ── Le cadrage : le coffre se pose au pied de la scène HTML ; la sphère flotte au centre de la carte ── */
function ps3Cadrer(S){
  var T=THREE, r=PS3.ren, W=window.innerWidth, H=window.innerHeight;
  r.setSize(W,H,false);PS3.comp.setSize(W,H);
  if(PS3.sortie){var dp=r.getPixelRatio();PS3.sortie.uniforms.px.value.set(1/(W*dp),1/(H*dp))}
  var ov=document.getElementById('ps-ouv'), sc=ov&&ov.querySelector('.ps-ouv-sc'), ob=ov&&ov.querySelector('.ps-ouv-obj');
  var R=sc?sc.getBoundingClientRect():{left:W/2-160,width:320,top:H/2-170,bottom:H/2+170};
  var px=Math.min(250,R.width*(W<600?.62:.8)), cx=R.left+R.width/2, cy=R.bottom-122;
  var tan=Math.tan(T.MathUtils.degToRad(S.cam.fov/2));
  S.dist=2.5*H/(2*tan*px);S.cx=cx;S.cy=cy;S.W=W;S.H=H;S.tan=tan;S.asp=W/H;
  S.cam.aspect=W/H;S.cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);S.cam.updateProjectionMatrix();
  // La sphère flotte au centre de la carte HTML (le rayon de ce point, vu de la caméra posée, coupe le plan du coffre).
  ps3Camera(S,0,1,.21,0,0);
  var O=ob?ob.getBoundingClientRect():{left:cx-100,width:200,top:R.top,height:176};
  var nd=new T.Vector2(((O.left+O.width/2)/W)*2-1,-((O.top+O.height/2)/H)*2+1), rc=new T.Raycaster();
  S.cam.updateMatrixWorld();rc.setFromCamera(nd,S.cam);
  var pt=new T.Vector3();if(rc.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),0),pt)){S.relY=Math.max(2,Math.min(4.6,pt.y));S.relX=pt.x}else{S.relY=3;S.relX=0}
  S.sc.fog.density=.42/S.dist;
  // ce qu'on voit à une profondeur z : la demi-largeur (le coffre est au milieu de l'écran, à peu près)
  var hw=function(z){return (S.dist-z)*tan*S.asp}, hh=function(z){return (S.dist-z)*tan};
  // A. La chute part juste au-dessus de l'image (la caméra large de A), l'oculus juste au-dessus d'elle.
  var haut=.95+(cy/H)*2*hh(0)*1.62;S.yHaut=haut-.15;S.ocuY=haut-.35;
  S.fx.scale.set(1,S.ocuY,1);S.fx.position.y=S.ocuY;S.lFx.position.set(0,S.ocuY,0);S.lFx.distance=S.ocuY+8;
  S.ocu.visible=false;S.ocuH.position.y=S.ocuY;S.ocuH.scale.setScalar(5.2);
  S.brume.scale.set(hw(-3.6)*3,S.ocuY*1.5,1);S.brume.position.y=S.ocuY*.42;
  // D. Hélios traverse l'écran derrière le coffre ; E. les stèles derrière lui (rapprochées sur un écran étroit).
  var zH=-4.8, rH=Math.min(2.5,hw(zH)*.46);S.hel.scale.setScalar(rH*2/.56);S.hel.position.set(0,1.95,zH);S.helX0=-(hw(zH)+rH*1.4);S.helX1=-S.helX0;
  if(S.steles.length){var zS=-6.4, xs=Math.min(4.7,hw(zS)*.66);
    S.steles[0].g.position.set(0,2.5,zS);S.steles[1].g.position.set(-xs,2.15,zS+.7);S.steles[2].g.position.set(xs,2.15,zS+.7);
    S.steles[1].g.rotation.y=.34;S.steles[2].g.rotation.y=-.34}
  // F. le nom au-dessus du coffre (là où la carte paraîtra) ; G. la colonne de la rareté derrière lui, le mot géant en travers.
  if(S.nom){var wn=Math.min(3.5,hw(-.3)*1.62);S.nom.scale.set(wn,wn,1);S.nom.position.set(S.relX,S.relY+.06,-.3)}
  var wc=Math.min(3,hw(-1.2)*1.45), lh=wc*.25*.62;
  if(S.nl>1){S.colonne.scale.set(wc,lh*S.nl,1);S.colonne.position.set(0,1.75+lh*S.nl/2,-2.3)}
  else{S.colonne.scale.set(wc*.9,wc*.9*.25,1);S.colonne.position.set(S.relX,S.relY+1.15,-1.6)}
  if(S.geant){var hg=Math.min(2.5,hh(-4.6)*.5);S.geant.userData.h=hg;S.geant.position.set(0,2.05,-4.6)}
  // C. les anneaux s'élargissent jusqu'au bord de l'écran ; H. la sphère grossit jusqu'à couvrir l'écran (son bord au-delà des coins)
  S.rAnn=Math.max(2.4,Math.min(5.6,Math.max(hw(-1.3),hh(-1.3)*.62)));
  S.rMax=1.4*Math.hypot(hh(0),hw(0));
  var pts=r.getPixelRatio()*H*.5;S.mots.o.material.uniforms.px.value=pts;S.pous.o.material.uniforms.px.value=pts;S.cour.material.uniforms.px.value=pts;S.mouches.o.material.uniforms.px.value=pts;
  PS3.bloom.resolution.set(W,H);
}
// La caméra : elle regarde le coffre posé (le point visé reste au pied de la scène HTML), à la distance k, à la hauteur el, tournée
// de az autour de lui ; sx, sy la secouent (un à-coup, sans la réorienter).
function ps3Camera(S,az,k,el,sx,sy){
  var d=S.dist*k, cy=.95;
  S.cam.position.set(Math.sin(az)*Math.cos(el)*d,cy+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);
  S.cam.lookAt(0,cy,0);
  if(sx||sy){S.cam.position.x+=sx;S.cam.position.y+=sy}
}
// Le parcours de la caméra : des clés [t, k, el, az] aux bornes des phases présentes, lissées entre elles. A : large et un peu haute
// (le faisceau, la brume) ; B : coupe franche à l'impact, plus près et plus haut (le labyrinthe), puis elle se pose ; C : elle
// s'approche ; E : elle recule (les stèles) ; F : elle revient ; H : elle entre dans la lumière.
function ps3CamCles(S){
  var P=S.ph, C=[], d=function(k){return P[k][1]>P[k][0]}, c=function(t,k,el,az){C.push([t,k,el,az])};
  c(0,1.62,.32,-.04);c(P.B[0]-.001,1.34,.26,-.015);c(P.B[0],.97,.37,0);c(P.B[1],.95,.25,0);
  if(d('C'))c(P.C[1],.9,.23,.05);if(d('D'))c(P.D[1],.93,.23,-.03);if(d('E'))c(P.E[1],1.1,.2,-.07);
  c(P.F[1],1,.21,0);c(P.G[1],.98,.21,0);if(S.doublon)c(P.X[1],1,.21,0);else c(P.H[1],.9,.21,0);
  C.sort(function(a,b){return a[0]-b[0]});return C;
}
function ps3CamA(S,t){var C=S.cles;if(t<=C[0][0])return C[0];
  for(var i=0;i<C.length-1;i++){var a=C[i], b=C[i+1];if(t<b[0]){var f=ps3Lisse((t-a[0])/Math.max(1e-4,b[0]-a[0]));return [t,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f]}}
  return C[C.length-1]}

/* ── Jouer : le minutage, puis une image après l'autre ── */
function ps3Jouer(ov,t,o,R,r){
  if(!PS3.pret||!ps3Webgl())return null;
  try{ps3Moteur()}catch(e){PS3.ko=true;return null}
  ps3Arreter();
  var S;try{S=ps3Scene(t,o.r,r&&r.doublon)}catch(e){console.error('pass 3d :',e);return null}
  // les battements de l'attente (C) : un anneau à chacun, de plus en plus rapprochés
  var P=S.ph, nA=S.Rg.ann, dC=P.C[1]-P.C[0];S.batT=[];
  for(var i=0;i<nA;i++)S.batT.push(P.C[0]+dC*(nA>1?.05+.78*Math.pow(i/(nA-1),.82):.2));
  S.tImp=P.B[0];S.tRev=P.rev;S.tTxt=P.txt;S.tFin=P.fin;S.cles=ps3CamCles(S);
  ps3Oeuvres(S);
  var cv=PS3.ren.domElement;ov.insertBefore(cv,ov.firstChild);
  PS3.rp.scene=S.sc;PS3.rp.camera=S.cam;PS3.S=S;
  ps3Cadrer(S);ps3Image(S,0,0);
  S.t0=performance.now();S.prec=S.t0;
  var boucle=function(now){
    if(PS3.S!==S)return;
    PS3.raf=requestAnimationFrame(boucle);
    var taille=window.innerWidth!==S.W||window.innerHeight!==S.H;if(taille)ps3Cadrer(S);
    var dt=Math.min(.05,(now-S.prec)/1000);S.prec=now;
    // le temps figé (les captures et les tests) : la scène rejouée de 0 à t par pas de 1/60 s, la page (CSS) calée au même instant
    if(PS3.tFixe!=null){
      if(S.fixe!==PS3.tFixe||taille){S.fixe=PS3.tFixe;S.tf=S.tf||0;if(S.tf>S.fixe){S.tf=0;ps3Remettre(S)}
        while(S.tf<S.fixe){S.tf=Math.min(S.fixe,S.tf+1/60);ps3Image(S,S.tf,1/60)}
        ps3CssCaler(ov,S.fixe,S);PS3.comp.render(1/60);S.rendu=S.fixe}
      return}
    // le temps figé relâché : la scène et la page repartent de l'instant où elles étaient
    if(S.fixe!=null){S.t0=now-S.fixe*1000;S.fixe=null;S.tf=0;try{ov.getAnimations({subtree:true}).forEach(function(a){a.play()})}catch(e){}}
    var te=(now-S.t0)/1000;
    // la scène posée (la carte est là) : plus aucune image, sauf si la fenêtre change de taille
    if(S.dort&&!taille)return;
    ps3Image(S,te,dt);PS3.comp.render(dt);
    if(te>S.tFin+.8)S.dort=true;
    // Le filet : une fois le coffre posé, l'image doit montrer quelque chose ; une image toute noire (un pilote qui ne dessine rien)
    // retire le canevas — la scène de la page reste, le résultat suit — et les ouvertures suivantes passent sans 3D.
    if(!S.vu&&now-S.t0>900){S.vu=true;if(ps3Noir(PS3.ren)){PS3.ko=true;cancelAnimationFrame(PS3.raf);PS3.raf=0;if(cv.parentNode)cv.parentNode.removeChild(cv)}}
  };
  PS3.raf=requestAnimationFrame(boucle);
  return {rev:S.tRev,txt:S.tTxt,fin:S.tFin,dbl:S.doublon};
}
// Les animations CSS de la fenêtre calées sur le temps figé (la carte, le champ, le texte : comme la scène).
function ps3CssCaler(ov,t,S){try{if(ov&&ov.getAnimations)ov.getAnimations({subtree:true}).forEach(function(a){a.pause();a.currentTime=t*1000})}catch(e){}
  var pa=ov&&ov.querySelector('.ps-ouv-passer');if(pa&&S&&ov.classList.contains('p3d'))pa.hidden=t>=S.tTxt+.2}
// Rejouer depuis 0 (le temps figé qui recule) : les éclats, la poussière et la lumière repartent de rien.
function ps3Remettre(S){
  S.eclats.part=false;S.eclats.cache=false;S.eclats.L.forEach(function(e){e.pose=false});
  [S.pous,S.mots].forEach(function(D){D.G.forEach(function(g){g.etat=0;g.vie=0})});
}
// « Passer » (un clic, Entrée, Espace, la capsule) : tout de suite à la sphère (H, 0,3 s), puis la carte ; un doublon, à sa pièce.
function ps3Passer(){
  var S=PS3.S;if(!S)return false;
  if(S.vit)return {rien:true};
  var t=(performance.now()-S.t0)/1000, P=S.ph;
  if(t>=S.tRev)return t<S.tTxt+.8?{rien:true}:false;
  var cible=S.doublon?P.X[0]:P.H[0];
  if(t>=cible-.02)return {rien:true};
  S.vit=true;S.saute=true;S.t0-=(cible-t)*1000;
  if(S.doublon){P.rev=cible+PS3_PASSER}
  else{P.H=[cible,cible+PS3_PASSER];P.I=[P.H[1],P.H[1]+.85];P.rev=P.H[1]}
  P.txt=P.rev+.4;P.fin=Math.max(S.doublon?P.X[1]:P.I[1],P.txt+.42);
  S.tRev=P.rev;S.tTxt=P.txt;S.tFin=P.fin;S.cles=ps3CamCles(S);
  return {rev:PS3_PASSER,txt:PS3_PASSER+.4};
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

/* ── Une image : tout ce qui bouge, à l'instant t (s) — presque tout est une fonction de t (rejouer, passer : la même image) ── */
function ps3Image(S,t,dt){
  var P=S.ph, Rg=S.Rg, cof=S.cof, dbl=S.doublon, O=S.obs;
  var dA=P.A[1]-P.A[0], dC=P.C[1]-P.C[0], dD=P.D[1]-P.D[0], dE=P.E[1]-P.E[0], dF=P.F[1]-P.F[0], dG=P.G[1]-P.G[0];
  var pC=ps3Av(S,'C',t), pH=ps3Av(S,'H',t), u=t-P.B[0];
  S.phase=ps3PhaseDe(S,t);
  // Les instants clés : le couvercle se décroche (D), il s'ouvre et la couleur paraît (F), la rareté monte puis l'impulsion (G).
  var tPop=P.D[0]+.5*dD, tOuv=P.F[0]+.08*dF, tCoul=P.F[0]+.1*dF;
  var np=S.paliers.length, dMont=dG*(np>1?.6:.3), tImpu=P.G[0]+dMont, fin3=dbl?P.X[0]+.3:P.I[1]+1;
  // les battements de l'attente (C) : une impulsion qui retombe à chacun
  var bat=0;for(var b=0;b<S.batT.length;b++){var db=t-S.batT[b];if(db>=0&&db<.6)bat=Math.max(bat,Math.exp(-db*9))}
  // 1. La chute (A, un peu plus vite à chaque instant), l'impact (B : un petit rebond, le coffre se tasse).
  var y=0, f=ps3Clamp((t-.05*dA)/(.95*dA));
  if(t<P.B[0])y=S.yHaut*(1-f*f);
  else if(u<.34){var bb=u/.34;y=.13*Math.sin(bb*Math.PI)*(1-bb)}
  cof.position.y=y;O.y=y;
  var sq=u>=0&&u<.17?1-.085*Math.sin(u/.17*Math.PI):1;
  cof.scale.set(1+(1-sq)*.6,sq,1+(1-sq)*.6);
  var hs=Math.min(1,y/Math.max(1,S.yHaut));S.omb.scale.setScalar(1+hs*.8);S.omb.material.opacity=.85*(1-hs*.85);
  // il tremble de plus en plus (C), saute quand le couvercle se décroche (D), frémit (E) ; il se tourne vers nous en tombant
  var amp=0;
  if(t>=P.C[0]&&t<P.F[0]){if(t<P.C[1])amp=(.004+.03*pC*pC)*(1+S.ri*.1)+bat*.02;else if(t<P.D[1])amp=.022+(t>=tPop?.03*Math.exp(-(t-tPop)*8):0);else amp=.01}
  cof.rotation.y=t<P.B[0]?-.42*(1-ps3Ease(f)):0;
  cof.rotation.z=amp?Math.sin(t*57)*amp:t<P.B[0]?.05*Math.sin(f*6)*(1-f):0;cof.rotation.x=amp?Math.sin(t*43+1)*amp*.5:0;
  // 2. Le couvercle : il se soulève à chaque battement (C), se décroche et reste entrouvert (D, E), s'ouvre (F, un ressort amorti).
  var lev=0;
  if(u>=0&&u<.4)lev=.035*Math.exp(-u*9)*Math.abs(Math.sin(u*38));
  if(t>=P.C[0]&&t<P.C[1])lev=.05*bat+.01*Math.sin(t*31)*pC;
  if(dD>0&&t>=P.D[0]&&t<P.F[0]){if(t<tPop)lev=.015+.025*Math.abs(Math.sin(t*40))*(t-P.D[0])/Math.max(.05,tPop-P.D[0]);else{var up=t-tPop;lev=.1+.07*Math.exp(-up*8)*Math.cos(up*30)+(t>=P.E[0]?.012*Math.sin(t*9):0)}}
  var ang=lev;
  if(t>=tOuv){var uo=t-tOuv, w=10, z=.36, l0=dD>0?.1:0;ang=l0+(1.98-l0)*(1-Math.exp(-z*w*uo)*Math.cos(w*Math.sqrt(1-z*z)*uo))}
  S.piv.rotation.x=-ang;O.couv=ang;
  // 3. Le noir et blanc jusqu'à F (seul l'or du métal), puis la couleur ; la lumière blanche, puis celle de la rareté, palier après palier.
  S.mono.value=t<tCoul?1:1-ps3Ease((t-tCoul)/Math.max(.18,.5*dF));O.sat=1-S.mono.value;
  var pal=0;if(t>=P.G[0])pal=t>=tImpu?np-1:Math.min(np-1,Math.floor((t-P.G[0])/dMont*np));
  S.pal=pal;O.pal=t>=P.G[0]?pal:-1;
  var kc=t<tCoul?0:Math.min(1,(t-tCoul)/.22);S.vue.copy(S.blanc).lerp(S.paliers[pal],kc);
  var tSw=t>=tImpu?tImpu:P.G[0]+pal*dMont/np, sw=t-tSw, pul=t>=P.G[0]?Math.exp(-sw*10)*.5:0, imp=t>=tImpu?Math.exp(-(t-tImpu)*5.5):0;
  // la lumière qui fuit : blanche (C, D, E), le claquement quand le couvercle se décroche ; puis le dedans s'allume (F, G)
  var lum=0, clq=dD>0&&t>=tPop?Math.exp(-(t-tPop)*11):0;
  if(t>=P.C[0]&&t<P.D[0])lum=.18+.62*pC+bat*.8;
  else if(t>=P.D[0]&&t<P.E[0])lum=.7+.8*clq;
  else if(t>=P.E[0]&&t<P.F[0])lum=.75+.1*Math.sin(t*13);
  var ouv=t>=tOuv, ue=t-tOuv, kin=ouv?(1.25+1.1*Math.exp(-ue*2.5)+pul+imp*1.4)*(1-.45*ps3Ease(pH)):0;
  S.filet.color.copy(S.vue).multiplyScalar(ouv?kin*.7:lum*.9);
  S.fuite.material.color.copy(S.vue).multiplyScalar(ouv?Math.max(0,1-ue*6)*lum*1.4:lum*1.4);
  S.fond.material.color.copy(S.vue).multiplyScalar(ouv?kin:lum*.3);
  S.dedans.color.copy(S.vue);S.dedans.intensity=ouv?2.4+5*Math.exp(-ue*2.2)+imp*3:lum*.6;
  S.contre.color.copy(S.vue);S.contre.intensity=u<0?.15:t<tCoul?1.4:2.5+imp*1.5;
  // 4. Le faisceau, la brume, l'oculus ; la lumière de la scène (la clé s'allume à l'impact) ; tout s'éteint au retour au noir (F).
  var kf=t<P.B[0]?ps3Ease(t/.16):t<P.C[0]?1:t<P.D[0]?.78:t<P.E[0]?.58:t<P.F[0]?.44:.44-.32*ps3Ease((t-P.F[0])/Math.max(.1,.5*dF));
  if(t>=P.G[0])kf=.1*(1-pH);
  S.fx.material.uniforms.k.value=kf*.5;S.fx.material.uniforms.rev.value=ps3Ease(t/.2);S.fx.material.uniforms.t.value=t;
  S.lFx.intensity=kf*4.4;S.flaque.material.opacity=kf*.5;S.flaque.scale.setScalar(1+(1-kf)*.2);
  S.brume.material.opacity=(t<P.B[0]?.12:.07*Math.max(0,1-u/Math.max(.2,P.B[1]-P.B[0])))*Math.min(1,t/.18);
  S.ocu.material.color.setScalar(kf*2.6);S.ocuH.material.opacity=kf*.85;O.kf=kf;
  var Mo=S.mouches, kb=t<P.B[0]?Math.min(1,t/.25):Math.max(0,1-u/.8);
  for(var mi=0;mi<Mo.n;mi++){var g=Mo.G[mi], hy=((g.h-t*.045)%1+1)%1, yy=hy*S.ocuY, rc=(.55+1.4*(1-hy))*g.r, aa=g.a+t*.25;
    Mo.P[mi*3]=Math.cos(aa)*rc;Mo.P[mi*3+1]=yy;Mo.P[mi*3+2]=Math.sin(aa)*rc;Mo.Z[mi]=g.sz;Mo.A[mi]=kb*.55*Math.sin(hy*Math.PI)}
  Mo.g.attributes.position.needsUpdate=true;Mo.g.attributes.al.needsUpdate=true;Mo.g.attributes.sz.needsUpdate=true;
  S.cle.intensity=u<0?.35:t<P.F[0]?2.1:2.4;S.face.intensity=u<0?.1:.38;
  // 5. Le socle : l'onde de l'impact parcourt le labyrinthe (blanche), puis ses sillons gardent la couleur de la rareté ; la couronne
  //    de lumières s'allume à l'impact, un repère court tout autour pendant l'attente, puis la couleur.
  var U=S.lab.material.uniforms, oi=u>=0&&u<.9&&!S.saute?u/.9*1.18:-1, o2=t>=tImpu&&t<tImpu+.9?(t-tImpu)/.9*1.18:-1;
  U.o.value=o2>=0?o2:oi;U.c.value.copy(o2>=0||t>=tCoul?S.vue:S.blanc);
  U.b.value=(t>=P.C[0]&&t<P.F[0]?.05+.12*bat:0)+(t>=tCoul?(.14+.06*Math.sin(t*3)+pul*.3)*(1-pH):0);
  var Uc=S.cour.material.uniforms;Uc.on.value=u<0?0:ps3Ease(u/.5);Uc.tete.value=t>=P.C[0]&&t<P.F[0]?(t-P.C[0])*7.5:-9;
  Uc.c.value.copy(t>=tCoul?S.vue:S.blanc);Uc.k.value=u<0?0:(t<P.F[0]?1:.8+imp*.6)*(1-pH);
  S.halo.material.color.copy(S.vue);S.halo.material.opacity=t>=tCoul?(.22+.18*Math.exp(-ue*2)+imp*.3)*(1-pH):0;
  // 6. Les éclats, la poussière, la poussière de lumière.
  ps3Eclats(S,t,dt);ps3Poussiere(S,t,dt);ps3Lumiere(S,t,dt,tOuv,fin3);
  // 7. C. Les anneaux de grecque, à chaque battement : ils s'élargissent et s'éteignent.
  var mxA=0;S.anneaux.forEach(function(a,i){var ua=t-S.batT[i], L=1.15;
    if(ua<0||ua>L||S.saute&&t>=P.F[0]){a.visible=false;return}a.visible=true;var e=ps3Ease(ua/L), Ua=a.material.uniforms;
    Ua.r.value=(1.15+S.rAnn*e)/8;Ua.lw.value=(.26+.1*e)/8;Ua.k.value=Math.min(1,ua/.07)*Math.pow(1-ua/L,1.4)*(.85+.04*S.ri);mxA=Math.max(mxA,Ua.k.value)});
  O.ann=mxA;
  // 8. D. Hélios traverse l'écran (à vitesse presque égale, un peu plus lent aux bords).
  if(dD>0&&t>=P.D[0]&&t<P.D[1]){var hd=(t-P.D[0])/dD, eh=hd*.65+ps3Lisse(hd)*.35;S.hel.visible=true;S.hel.position.x=S.helX0+(S.helX1-S.helX0)*eh;
    S.hel.material.uniforms.k.value=Math.min(1,hd*7)*Math.min(1,(1-hd)*7)*1.2;O.hel=S.hel.material.uniforms.k.value}else{S.hel.visible=false;O.hel=0}
  // 9. E. Les stèles s'allument (en vacillant, l'une après l'autre), changent d'image en rythme, puis s'éteignent (retour au noir).
  var mxS=0;
  if(S.steles.length){var ue2=t-P.E[0], nb=Math.max(3,Math.round(dE/.21)), bt=dE/nb;
    S.steles.forEach(function(s,i){var on=ue2-i*.07;if(ue2<0||on<0||t>=P.F[0]+.18){s.g.visible=false;return}s.g.visible=true;
      var vac=on<.04?.55:on<.07?.12:on<.11?.85:1, off=t>P.F[0]?Math.max(0,1-(t-P.F[0])/.16):1, k=vac*off, bi=Math.floor(Math.min(ue2,dE-.001)/bt);
      var tx=ps3SteleTex(S,bi+i*2);if(s.pan.material.map!==tx)s.pan.material.map=tx;
      var fl=Math.exp(-((ue2%bt))*13)*.4;s.pan.material.color.setScalar(k*(1.05+fl));s.lu.material.color.setRGB(k*.3,k*.25,k*.16);mxS=Math.max(mxS,k)})}
  O.ste=mxS;
  // 10. F. Le nom s'écrit en lumière (Titan et au-dessus), puis s'efface quand la rareté arrive.
  if(S.nom){var tn0=P.F[0]+.06*dF, tn1=P.F[0]+.66*dF, out=t>P.G[0]?1-ps3Clamp((t-P.G[0])/(.3*dG)):1;
    if(t>=tn0&&out>0&&!(S.saute&&t>=P.G[1])){S.nom.visible=true;var wn=ps3Ease((t-tn0)/(tn1-tn0));S.nom.material.uniforms.w.value=wn*1.1;S.nom.material.uniforms.k.value=out*.9;O.nom=wn*out}
    else{S.nom.visible=false;O.nom=0}}else O.nom=0;
  // 11. G. La rareté : la colonne et le mot géant, au palier du moment (les lignes s'allument du bas vers le haut à chaque palier) ;
  //     l'impulsion à la rareté tirée ; ils s'effacent quand la sphère grossit (H) ou se condense (doublon).
  var kG=0;
  if(t>=P.G[0]&&t<fin3){var fade=(dbl?1-ps3Clamp((t-P.X[0])/.25):1-ps3Ease(pH*1.3))*Math.min(1,(t-P.G[0])/.08);
    kG=fade*(1+imp*.5+pul*.35);
    var Ucol=S.colonne.material.uniforms;S.colonne.visible=kG>0;Ucol.m.value=S.motsT[pal];Ucol.rev.value=S.nl>1?ps3Clamp(sw/.14):1;Ucol.c.value.copy(S.paliers[pal]);Ucol.k.value=kG*.78;
    if(S.geant){var gt=S.geantsT[pal], hg=S.geant.userData.h||2.2;S.geant.visible=kG>0;S.geant.material.map=gt;S.geant.scale.set(hg*(gt.ps3r||4),hg,1);
      S.geant.material.color.copy(S.paliers[pal]).multiplyScalar(fade*(.26+imp*.24+pul*.12))}}
  else{S.colonne.visible=false;if(S.geant)S.geant.visible=false}
  O.col=kG;
  // 12. La sphère : elle sort du coffre à l'impulsion, monte jusqu'au centre de la carte et flotte ; H : elle grossit jusqu'à
  //     remplir l'écran ; un doublon : elle se condense (0,3 s) en une pièce.
  var tS0=tImpu-.04;
  if(t>=tS0&&t<fin3){var us=t-tS0, dS=Math.max(.2,P.G[1]-tS0), e=ps3Ease(us/dS), Rs=Rg.sph*(.3+.7*ps3Ease(us/(.55*dS)));
    var ys=1+(S.relY-1)*e+.05*Math.sin(t*3.2)*e, xs=S.relX*e, ks=1+imp*.6;
    if(!dbl&&t>=P.H[0]){var hp=ps3Av(S,'H',t);Rs=Rg.sph+(S.rMax-Rg.sph)*Math.pow(hp,2.1);ks=(1.1+.5*Math.sin(hp*Math.PI))*(1-.22*hp)}
    if(dbl&&t>=P.X[0]){var xc=ps3Clamp((t-P.X[0])/.3);Rs*=Math.max(.01,1-ps3Lisse(xc));ks=1+2.5*Math.sin(xc*Math.PI)}
    S.sph.visible=true;S.sph.position.set(xs,ys,0);S.sph.scale.setScalar(Rs);
    S.sphC.material.uniforms.k.value=.95*ks;S.sphC.material.uniforms.t.value=t;S.sphC.material.uniforms.c.value.copy(S.paliers[np-1]);
    S.sphN.material.color.copy(S.paliers[np-1]).lerp(S.blanc,.24+(dbl?0:.36*pH)).multiplyScalar(1.05*ks);
    S.lSph.position.copy(S.sph.position);S.lSph.color.copy(S.paliers[np-1]);S.lSph.intensity=2.4*ks*Math.min(1,us/.2);O.sph=Rs}
  else{S.sph.visible=false;S.lSph.intensity=0;O.sph=0}
  // 13. Le doublon : la pièce des Mint’or naît de l'éclat, tourne (trois tours, de plus en plus lents), descend et se pose debout
  //     devant le coffre, sa face vers nous (un petit rebond).
  if(S.piece){var ux=t-P.X[0];
    if(ux>=.2){var a1=ps3Clamp((ux-.2)/.62), sp=.34*ps3Ressort(Math.min(1,(ux-.2)/.18)), ep=ps3Lisse(a1), yP=S.relY+(.36-S.relY)*ep, hop=0;
      if(a1>=1){var ub=ux-.82;hop=.07*Math.abs(Math.sin(Math.min(1,ub/.22)*Math.PI))*Math.max(0,1-ub/.22)}
      S.piece.visible=true;S.piece.position.set(S.relX*(1-ep),yP+hop,1.15*ep);S.piece.rotation.set(0,Math.PI*6*(1-Math.pow(1-a1,3)),0);S.piece.scale.setScalar(sp);
      S.pieceL.position.copy(S.piece.position);S.pieceL.position.z-=.2;S.pieceL.scale.setScalar(2.2);S.pieceL.material.color.copy(S.paliers[np-1]);S.pieceL.material.opacity=.55-.25*a1;O.piece=sp}
    else{S.piece.visible=false;S.pieceL.material.opacity=0;O.piece=0}}
  // 14. La caméra et ses secousses (l'impact, le couvercle qui se décroche, l'impulsion, les battements) — sans hasard.
  var c=ps3CamA(S,t), sec=(u>=0&&u<.32&&!S.saute?.2*(1-u/.32):0)+(clq*.12)+(t>=tImpu&&t<tImpu+.22?.07*(1-(t-tImpu)/.22):0)+bat*.02;
  ps3Camera(S,c[3],c[1],c[2],sec*(Math.sin(t*97.3)+Math.sin(t*61.7+1.3))*.5,sec*(Math.sin(t*83.1+.7)+Math.sin(t*47.9+2.1))*.5);
  // 15. L'éclat : le bloom et l'exposition, à chaque temps fort.
  var bl=.36+kf*.12+(u>=0&&u<1&&!S.saute?1.1*Math.exp(-u*7):0)+.25*pC+bat*.3+clq*.35+(O.hel?.1:0)+(mxS?.1:0)+(O.nom?.2:0)+pul*.4+imp*1+(t>=P.H[0]&&!dbl?.5*Math.sin(Math.min(1,pH)*Math.PI)-.2*pH:0);
  if(dbl&&t>=P.X[0])bl+=1.2*Math.exp(-Math.pow((t-P.X[0]-.26)*9,2));
  PS3.bloom.strength=bl*Rg.bl;
  PS3.ren.toneMappingExposure=1+(u>=0&&u<.6&&!S.saute?.35*Math.exp(-u*8):0)+clq*.12+imp*.25+(t>=P.H[0]&&!dbl?.18*Math.sin(Math.min(1,pH)*Math.PI):0);
}
// Les éclats de pierre : ils partent de la base du coffre à l'impact, volent, tournent, retombent sur le socle (ou au sol), rebondissent
// et restent (un hasard fixe : la même gerbe quand on rejoue).
function ps3Eclats(S,t,dt){
  var E=S.eclats, u=t-S.tImp, o=E.o, L=E.L, n=L.length, R=PS3_SOCLE.R, i;
  if(!E.part){
    if(u>=0&&u<.3&&!S.saute){E.part=true;L.forEach(function(e){e.p.set(Math.sin(e.a)*e.r0,.06,Math.cos(e.a)*e.r0);e.v.set(Math.sin(e.a)*e.vr,e.vy,Math.cos(e.a)*e.vr);e.pose=false})}
    else{if(!E.cache){for(i=0;i<n;i++){o.position.set(0,-60,0);o.scale.setScalar(.0001);o.updateMatrix();E.m.setMatrixAt(i,o.matrix)}E.m.instanceMatrix.needsUpdate=true;E.cache=true}S.obs.eclats=0;return}}
  // Un doublon garde la scène derrière la carte : les éclats tombés s'effacent quand la sphère se condense en pièce (0,45 s), sinon
  // ils jonchent le sol autour du texte (relecture du 8 novembre 2026).
  var X=S.ph.X, kx=X[1]>X[0]?Math.max(.0001,1-ps3Lisse((t-X[0])/.45)):1;
  var mob=0;
  for(i=0;i<n;i++){var e=L[i];
    if(!e.pose){e.v.y-=13*dt;e.p.addScaledVector(e.v,dt);e.r.x+=e.w.x*dt;e.r.y+=e.w.y*dt;e.r.z+=e.w.z*dt;
      var sol=(Math.hypot(e.p.x,e.p.z)<R?0:-PS3_SOCLE.H)+e.s.y*.55;
      if(e.p.y<sol){e.p.y=sol;if(Math.abs(e.v.y)<1.3){e.pose=true;e.r.x*=.15;e.r.z*=.15}else{e.v.y*=-.3;e.v.x*=.55;e.v.z*=.55;e.w.multiplyScalar(.45)}}
      mob++}
    o.position.copy(e.p);o.rotation.copy(e.r);o.scale.copy(e.s).multiplyScalar(kx);o.updateMatrix();E.m.setMatrixAt(i,o.matrix)}
  E.m.instanceMatrix.needsUpdate=true;S.obs.eclats=mob;
}
function ps3Poussiere(S,t,dt){
  var D=S.pous, part=t>=S.tImp&&t<S.tImp+1.2&&!S.saute;
  for(var i=0;i<D.n;i++){
    var g=D.G[i];
    if(part&&g.etat===0){var a=i/D.n*Math.PI*2;g.p.set(Math.cos(a)*1.3,.05,Math.sin(a)*.95);g.v.set(Math.cos(a)*(1.8+Math.random()*1.6),.4+Math.random()*.6,Math.sin(a)*(1.4+Math.random()*1.2));g.vie=0;g.dur=.8+Math.random()*.5;g.etat=1}
    if(g.etat===1){g.vie+=dt;g.v.multiplyScalar(1-2.6*dt);g.v.y-=1.2*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<.02)g.p.y=.02;var f=g.vie/g.dur;D.A[i]=f<1?.5*(1-f):0;if(f>=1)g.etat=2}
    else D.A[i]=0;
    D.P[i*3]=g.p.x;D.P[i*3+1]=g.p.y;D.P[i*3+2]=g.p.z;D.Z[i]=g.sz*1.4;
  }
  D.g.attributes.position.needsUpdate=true;D.g.attributes.al.needsUpdate=true;D.g.attributes.sz.needsUpdate=true;
}
// La poussière de lumière : pendant l'attente (C à E), des grains naissent autour du coffre et tournent en spirale vers la fente ;
// le couvercle ouvert (F, G), tout jaillit de la bouche du coffre, puis une lumière continue monte ; plus rien quand la sphère grossit.
function ps3Lumiere(S,t,dt,tOuv,fin3){
  var L=S.mots, P=S.ph, att=t>=P.C[0]&&t<tOuv, ouvert=t>=tOuv&&t<Math.min(fin3,S.doublon?P.X[0]+.3:P.H[0]+.15), u=t-tOuv, fente=new THREE.Vector3(0,1.22+S.cof.position.y,0);
  for(var i=0;i<L.n;i++){
    var g=L.G[i];
    if(!att&&!ouvert){L.A[i]=0;g.etat=g.etat===1?0:g.etat;continue}
    if(att){
      if(g.etat!==1){var a=Math.random()*Math.PI*2, rr=2.6+Math.random()*2.2;g.p.set(Math.cos(a)*rr,.3+Math.random()*2.6,Math.sin(a)*rr*.8);g.vie=0;g.dur=1+Math.random()*1.2;g.etat=1}
      g.vie+=dt;var dx=fente.x-g.p.x, dz=fente.z-g.p.z;
      g.p.x+=(dx*1.6-dz*1.9)*dt;g.p.z+=(dz*1.6+dx*1.9)*dt;g.p.y+=(fente.y-g.p.y)*1.4*dt;
      var d=Math.hypot(dx,dz);L.A[i]=Math.min(1,g.vie*2)*.55;if(d<.35||g.vie>g.dur)g.etat=0;
    }else{
      if(g.etat!==2&&g.etat!==3){var a2=Math.random()*Math.PI*2, f=Math.random();g.p.set(Math.cos(a2)*.6*f,1.25,Math.sin(a2)*.45*f);
        var sp=u<.2?1:0;g.v.set(Math.cos(a2)*(sp?2+Math.random()*3:.3),sp?3+Math.random()*6:.6+Math.random()*1.4,Math.sin(a2)*(sp?2+Math.random()*3:.3));
        g.vie=0;g.dur=sp?1.2+Math.random()*1.4:1.6+Math.random()*2;g.etat=sp?2:3;g.ph=Math.random()*6.28}
      g.vie+=dt;
      if(g.etat===2){g.v.multiplyScalar(1-1.8*dt);g.v.y+=.6*dt}
      var sw=.9*dt, x=g.p.x, z=g.p.z;g.p.x=x*Math.cos(sw)-z*Math.sin(sw);g.p.z=x*Math.sin(sw)+z*Math.cos(sw);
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
