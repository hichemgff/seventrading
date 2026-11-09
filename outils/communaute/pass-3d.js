/* ══════════════════════════════════════════════════════════════════════
   LE PASS : L'OUVERTURE D'UN COFFRE EN 3D (outils/communaute/pass-3d.js, préfixe ps3, état PS3)
   Demande de l'utilisateur, 30 octobre 2026 : « l'animation de l'ouverture des coffres, fais-moi une vraie animation 3D
   de qualité, quelque chose avec un vrai effet wow ». Refaite le 8 novembre 2026 en motion design, d'après le storyboard
   validé par l'utilisateur (note communaute-pass-ouverture) — la mythologie grecque mêlée au trading et au futur :
   A le faisceau : le noir, la brume, un faisceau tombe d'un oculus de temple ; le coffre chute dans la lumière, en noir et
     blanc (seul son métal brille : le bronze, l’or) ;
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
// Les quatre coffres (8 novembre 2026 : « ce qui me dérange, c'est le design des boîtes, qui est moche… des boîtes dans ce
// style-là, mais adapté à Minotor Trading, donc mythologie grecque mélangée au trading ») : des objets de collection, une silhouette
// et des matières par prix — la malle de voyage d'Hermès (toile monogrammée, cuir noir, bronze), le Trésor de Ploutos (un temple-trésor
// de marbre veiné et d'argent, sa frise de bougies, la corne d'abondance du fronton ; 9 novembre 2026), la mallette de Midas (laque
// noire que l'or gagne depuis l'empreinte d'une main), la caisse blindée du Minotaure (titane noir, le labyrinthe gravé qui s'allume, l'écusson MINOTOR, les cornes). W, D : la largeur et la
// profondeur ; Hb : la hauteur du corps (la fente, la charnière du couvercle à l'arrière) ; hL : celle du couvercle ; lueurV, lueurP :
// les filets au repos dans la vitrine et sur les portraits (la part de la couleur de la plus haute rareté du coffre).
var PS3_COF={
  bronze:{forme:'malle',W:2.36,D:1.38,Hb:1.12,hL:.46,lueurV:.22,lueurP:0,mat:'toile monogrammée, cuir noir, bronze'},
  argent:{forme:'tresor',W:2.56,D:1.8,Hb:1.22,hL:.45,lueurV:.22,lueurP:0,mat:'marbre veiné, argent poli et brossé, frise niellée, pièces d’or'},
  or:{forme:'midas',W:2.44,D:1.5,Hb:1.02,hL:.54,lueurV:.22,lueurP:0,mat:'laque noire, or martelé'},
  minotaure:{forme:'caisse',W:2.7,D:1.66,Hb:1.16,hL:.64,lueurV:.9,lueurP:.85,mat:'titane noir, blindage, obsidienne, or'}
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
  // stencilBuffer : le tampon de profondeur passe de 16 à 24 bits (DEPTH_STENCIL) — en 16 bits, à 15 unités de la caméra, deux surfaces à
  // moins de 4 cm se battaient (le dessous d'un couvercle et sa doublure, les filets gravés, les autocollants : 8 novembre 2026).
  var hf={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.HalfFloatType,stencilBuffer:true};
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
/* ── La pièce des Mint’or en volume : la pièce du Labyrinthe (9 novembre 2026) ──
   Les mêmes tracés que l'icône (pass.js : PS_MINT, psMintTete, psMintLettres), dessinés une fois par taille et gardés pour la visite
   (PS3_MINT) : pour chaque face, un relief (en unités de la grille de 64 ; la distance au bord de chaque forme fait le modelé — une
   corne ronde, un front bombé, des lettres biseautées), puis la couleur (l'or, la patine sombre qui reste dans les creux, les sommets
   polis), la rugosité et le métal, et le détail du relief en carte de normales. Le flan : un disque épais frappé au marteau, un peu
   irrégulier, bombé, au bord arrondi et un peu écrasé ; le relief large du coin le soulève vraiment (la géométrie), le fin passe par
   la carte de normales ; la tranche est striée. Avers : la tête du Minotaure ; revers : le labyrinthe carré de Cnossos dans son carré
   creux, et en son cœur une bougie qui monte (creuse, comme les chandeliers de l'appli quand ça monte). Jamais un montant, jamais de vert. */
var PS3_MINT={};
// La clé du portrait de la pièce (sessionStorage) : la pièce du Labyrinthe a la sienne, l'ancien portrait n'est plus relu.
var PS3_PIECE_CLE='mintor2';
function ps3PortraitCle(t){return PS3_PORTRAIT_CLE+(t==='delta'?PS3_PIECE_CLE:t)}
// Le flan en volume : celui de l'icône (t : l'angle de la grille, y vers le bas), un peu plus irrégulier, écrasé en haut à gauche aussi.
function ps3MintR(t){return (typeof psMintFlanR==='function'?psMintFlanR(t):1)+.012*Math.sin(4*t+1.9)+.007*Math.sin(7*t+.4)-.018*Math.pow(Math.max(0,Math.cos(t+2.3)),10)}
var PS3_MINT_E=34.1;  // le canevas d'une face couvre ±34,1 unités autour du centre (32, 32) ; le rayon 31 du flan = 1 en 3D
function ps3MintCv(N,h){var c=document.createElement('canvas');c.width=N;c.height=h||N;return c}
// Un masque (1 = dedans) : dess(x) dessine en unités de la grille de 64.
function ps3MintMasque(N,dess){
  var c=PS3_MINT.cvm&&PS3_MINT.cvm.width===N?PS3_MINT.cvm:(PS3_MINT.cvm=ps3MintCv(N)), x=c.getContext('2d',{willReadFrequently:true}), s=N/(2*PS3_MINT_E);
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,N,N);
  x.setTransform(s,0,0,s,N/2-32*s,N/2-32*s);x.fillStyle='#fff';x.strokeStyle='#fff';x.lineCap='round';x.lineJoin='round';
  dess(x);
  var d=x.getImageData(0,0,N,N).data, m=new Uint8Array(N*N);for(var i=0;i<N*N;i++)m[i]=d[i*4+3]>127?1:0;return m;
}
// La distance de chaque point d'un masque à son bord, en pixels (Felzenszwalb et Huttenlocher, exacte), calculée seulement sur le
// rectangle qui l'entoure (un œil, un naseau : quelques centaines de pixels au lieu du canevas entier). → {d, x0, y0, w, h}.
function ps3MintDist(m,N){
  var x0=N, y0=N, x1=-1, y1=-1, x, y;
  for(y=0;y<N;y++){var o=y*N;for(x=0;x<N;x++)if(m[o+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<0)return null;
  x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(N-1,x1+1);y1=Math.min(N-1,y1+1);
  var w=x1-x0+1, h=y1-y0+1, L=Math.max(w,h), INF=1e20, f=new Float64Array(L), d=new Float64Array(L), v=new Int32Array(L), z=new Float64Array(L+1), g=new Float32Array(w*h);
  var dt=function(n){var k=0, q, s;v[0]=0;z[0]=-INF;z[1]=INF;
    for(q=1;q<n;q++){s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=INF}
    k=0;for(q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+f[v[k]]}};
  for(x=0;x<w;x++){for(y=0;y<h;y++)f[y]=m[(y+y0)*N+x+x0]?INF:0;dt(h);for(y=0;y<h;y++)g[y*w+x]=d[y]}
  for(y=0;y<h;y++){for(x=0;x<w;x++)f[x]=g[y*w+x];dt(w);for(x=0;x<w;x++)g[y*w+x]=Math.sqrt(d[x])}
  return {d:g,x0:x0,y0:y0,w:w,h:h};
}
// Un flou (trois passes de boîte, presque gaussien) ; r en pixels.
function ps3MintFlou(H,N,r){
  r=Math.max(1,Math.round(r));var A=new Float32Array(H), B=new Float32Array(N*N), L=new Float32Array(N+2*r+1), p, x, y, s, w=1/(2*r+1), o;
  // une ligne (ou une colonne) recopiée avec ses bords prolongés, puis la moyenne glissante sans aucun test
  var passe=function(src,dst,pas,deb){var k;for(k=0;k<N+2*r+1;k++){var q=Math.min(N-1,Math.max(0,k-r));L[k]=src[deb+q*pas]}
    s=0;for(k=0;k<2*r+1;k++)s+=L[k];for(k=0;k<N;k++){dst[deb+k*pas]=s*w;s+=L[k+2*r+1]-L[k]}};
  for(p=0;p<3;p++){for(y=0;y<N;y++)passe(A,B,1,y*N);for(x=0;x<N;x++)passe(B,A,N,x)}
  return A;
}
function ps3MintRond(x){return x>=1?1:x<=0?0:Math.sqrt(1-(1-x)*(1-x))}
// Ajoute à H le modelé d'une forme : f(distance au bord en unités) ; mode 'max' (la forme sort du champ) ou '+' (elle s'ajoute).
function ps3MintForme(H,N,m,f,mode){
  var D=ps3MintDist(m,N), s=N/(2*PS3_MINT_E), x, y, i, v;if(!D)return;
  for(y=0;y<D.h;y++)for(x=0;x<D.w;x++){i=(y+D.y0)*N+x+D.x0;if(!m[i])continue;v=f(D.d[y*D.w+x]/s);if(mode==='max'){if(v>H[i])H[i]=v}else H[i]+=v}
}
// Le labyrinthe carré de Cnossos (le classique à sept circuits : le chemin 3-2-1-4-7-6-5, puis le centre ; tous ses demi-tours sur
// l'axe, l'entrée en haut, comme sur les statères) : des segments [x0, y0, x1, y1] autour de (cx, cy), le mur extérieur à S, pas p.
function ps3MintLaby(cx,cy,S,p){
  var D=Math.PI*2, X=function(k){return S-k*p}, out=[];
  var pt=function(k,t){var dx=Math.sin(t), dy=-Math.cos(t), s=Math.min(Math.abs(dx)>1e-6?X(k)/Math.abs(dx):1e9,Math.abs(dy)>1e-6?X(k)/Math.abs(dy):1e9);return [cx+dx*s,cy+dy*s]};
  // un mur k parcourt les côtés de son carré (coupé à chaque coin), d'un bout à l'autre ; ses bouts tombent près de l'axe, à n couloirs
  // de lui (n > 0 à droite, D − n à gauche) : l'angle qui y mène sur le côté du haut (ang)
  var ang=function(k,u){return Math.atan2(u,X(k))}, bout=function(k,n){return n===0?0:n===D?D:n<3?ang(k,n*p):D-ang(k,(D-n)*p)};
  var arc=function(k,a1,a2){var c=Math.PI/4, L=[a1];[c,3*c,5*c,7*c].forEach(function(q){if(q>a1&&q<a2)L.push(q)});L.push(a2);
    for(var i=0;i<L.length-1;i++){var u=pt(k,L[i]), v=pt(k,L[i+1]);out.push([u[0],u[1],v[0],v[1]])}};
  // les huit murs [mur, début, fin] et les cinq traits de l'axe [côté, du mur, au mur] — ceux du socle (ps3LabyTracer), mis au carré
  [[0,1,D],[1,2,D-1],[2,1,D-2],[3,0,D-1],[4,1,D],[5,2,D-1],[6,1,D-2],[7,0,D-1]].forEach(function(m){arc(m[0],bout(m[0],m[1]),bout(m[0],m[2]))});
  [[0,0,7],[1,0,2],[1,4,6],[-1,1,3],[-1,5,7]].forEach(function(q){var x=cx+q[0]*p, u=pt(q[1],0), v=pt(q[2],0);out.push([x,u[1],x,v[1]])});
  return out;
}
/* Les deux faces : le relief, puis la couleur, la carte ORM (l'occlusion, la rugosité, le métal) et la carte de normales ; le relief
   large réduit (hm, 256 × 256, en unités) pour la géométrie. Gardées pour la visite. */
function ps3MintFaces(N){
  var cle='f'+N;if(PS3_MINT[cle])return PS3_MINT[cle];
  var R={av:ps3MintFace(N,false),rv:ps3MintFace(N,true)};PS3_MINT.cvm=null;
  return (PS3_MINT[cle]=R);
}
function ps3MintFace(N,revers){
  var H=new Float32Array(N*N), s=N/(2*PS3_MINT_E), i, x, y, c=PS_MINT.c, mk=function(f){return ps3MintMasque(N,f)};
  var P2=function(d){return new Path2D(d)};
  var sym=function(x,d,stroke){var p=P2(d);stroke?x.stroke(p):x.fill(p);x.save();x.transform(-1,0,0,1,64,0);stroke?x.stroke(p):x.fill(p);x.restore()};
  // la marque du coin : un léger bourrelet autour de la frappe ; le grènetis (des perles rondes)
  for(y=0;y<N;y++)for(x=0;x<N;x++){var ux=(x+.5)/s-PS3_MINT_E+32-c[0], uy=(y+.5)/s-PS3_MINT_E+32-c[1], r=Math.sqrt(ux*ux+uy*uy);H[y*N+x]=.16*Math.exp(-Math.pow((r-28.7)/.6,2))}
  ps3MintForme(H,N,mk(function(x){for(var k=0;k<52;k++){var t=k/52*Math.PI*2;x.beginPath();x.arc(c[0]+PS_MINT.gr*Math.cos(t),c[1]+PS_MINT.gr*Math.sin(t),.8,0,Math.PI*2);x.fill()}}),function(d){return .55*ps3MintRond(d/.8)},'max');
  if(!revers){
    // la légende MINT’OR : des capitales biseautées
    ps3MintForme(H,N,mk(function(x){psMintLettres().forEach(function(l){x.save();x.translate(l[1],l[2]);x.rotate(l[3]*Math.PI/180);x.scale(l[4],l[4]);x.translate(-l[5]/2,0);x.fill(P2(l[0]));x.restore()})}),function(d){return .62*Math.min(1,d/.34)},'max');
    // les oreilles, puis la tête (le bord arrondi et un front bombé : la distance au bord fait l'arête du chanfrein)
    ps3MintForme(H,N,mk(function(x){sym(x,PS_MINT.oreille)}),function(d){return .9*ps3MintRond(d/1.1)},'max');
    var mT=mk(function(x){x.fill(P2(psMintTete()))}), DT=ps3MintDist(mT,N), bo=new Float32Array(N*N);
    for(y=0;y<DT.h;y++)for(x=0;x<DT.w;x++){i=(y+DT.y0)*N+x+DT.x0;if(!mT[i])continue;var dd=DT.d[y*DT.w+x]/s, v=.95*ps3MintRond(dd/1.2);if(v>H[i])H[i]=v;bo[i]=1.3*(1-Math.exp(-dd/3.4))}
    // le bombé du front et du mufle, adouci (la distance au bord ferait une arête vive au milieu du visage)
    bo=ps3MintFlou(bo,N,1.1*s);for(i=0;i<N*N;i++)if(mT[i])H[i]+=bo[i];
    // les cornes : un volume rond de plus, de leur base à la pointe
    var g=PS_MINT.g, corne='M'+g[0][4]+' '+g[0][5];for(i=1;i<5;i++)corne+='C'+g[i].join(' ');corne+='C22 25.6 25.6 24.4 '+g[0][4]+' '+g[0][5]+'Z';
    ps3MintForme(H,N,mk(function(x){sym(x,corne)}),function(d){return 1.05*ps3MintRond(d/2.1)},'+');
    // le front et les arcades (un bourrelet), le mufle (un coussin), puis ce qui est creusé : les yeux, les naseaux, les anneaux des cornes
    ps3MintForme(H,N,mk(function(x){x.lineWidth=1.5;sym(x,PS_MINT.sourcil,true)}),function(d){return .45*ps3MintRond(d/.75)},'+');
    ps3MintForme(H,N,mk(function(x){x.fill(P2(psMintTete()));x.globalCompositeOperation='destination-in';x.fill(P2(PS_MINT.mufle+'L41 50L23 50Z'))}),function(d){return .4*ps3MintRond(d/1.6)},'+');
    ps3MintForme(H,N,mk(function(x){x.lineWidth=.62;x.stroke(P2(PS_MINT.mufle))}),function(d){return -.3*ps3MintRond(d/.31)},'+');
    ps3MintForme(H,N,mk(function(x){sym(x,PS_MINT.oeil)}),function(d){return -.62*ps3MintRond(d/.5)},'+');
    ps3MintForme(H,N,mk(function(x){[[25.9,33.9],[38.1,33.9]].forEach(function(o){x.beginPath();x.arc(o[0],o[1],.95,0,Math.PI*2);x.fill()})}),function(d){return .5*ps3MintRond(d/.95)},'+');
    ps3MintForme(H,N,mk(function(x){sym(x,PS_MINT.narine)}),function(d){return -.7*ps3MintRond(d/.45)},'+');
    ps3MintForme(H,N,mk(function(x){x.lineWidth=.55;sym(x,PS_MINT.anneaux,true)}),function(d){return -.42*ps3MintRond(d/.27)},'+');
    ps3MintForme(H,N,mk(function(x){x.lineWidth=.6;x.stroke(P2(PS_MINT.meches))}),function(d){return .32*ps3MintRond(d/.3)},'+');
  }else{
    // le carré creux (la frappe du revers), le labyrinthe en murs ronds qui en sortent, la bougie qui monte au cœur
    var q=[c[0]-.2,c[1]+.3], S=17.3, pas=1.72, Sc=18.6;
    ps3MintForme(H,N,mk(function(x){x.fillRect(q[0]-Sc,q[1]-Sc,2*Sc,2*Sc)}),function(d){return -.8*Math.min(1,d/.75)},'+');
    var murs=ps3MintLaby(q[0],q[1],S,pas);
    ps3MintForme(H,N,mk(function(x){x.lineWidth=.84;x.lineCap='square';x.beginPath();murs.forEach(function(m){x.moveTo(m[0],m[1]);x.lineTo(m[2],m[3])});x.stroke()}),function(d){return 1.45*ps3MintRond(d/.42)},'+');
    var b=[-1.3,-2.3,2.6,4.8,1.7,1.4];   // la bougie : [x, y, largeur, hauteur du corps, mèche du haut, mèche du bas] autour du cœur
    ps3MintForme(H,N,mk(function(x){x.save();x.translate(q[0],q[1]);x.lineWidth=.62;x.strokeRect(b[0],b[1],b[2],b[3]);x.beginPath();x.moveTo(0,b[1]);x.lineTo(0,b[1]-b[4]);x.moveTo(0,b[1]+b[3]);x.lineTo(0,b[1]+b[3]+b[5]);x.stroke();x.restore()}),function(d){return 1.25*ps3MintRond(d/.28)},'+');
  }
  return ps3MintCartes(H,N,s,revers);
}
// Un bruit lisse (fbm) tiré sur une petite grille et lu en bilinéaire : la même matière à toutes les tailles, sans le coût d'un
// bruit par pixel.
function ps3MintGrille(al,M,f,oct,dx){
  var g=new Float32Array((M+1)*(M+1)), x, y;for(y=0;y<=M;y++)for(x=0;x<=M;x++)g[y*(M+1)+x]=al(x/M*f+dx,y/M*f+dx*.7,oct);
  return function(u,v){var X=u*M, Y=v*M, x0=Math.min(M-1,X|0), y0=Math.min(M-1,Y|0), fx=X-x0, fy=Y-y0, i=y0*(M+1)+x0;
    return (g[i]*(1-fx)+g[i+1]*fx)*(1-fy)+(g[i+M+1]*(1-fx)+g[i+M+2]*fx)*fy};
}
// Du relief aux cartes : la couleur, l'ORM et les normales du détail ; le relief large (hm) pour la géométrie.
function ps3MintCartes(H,N,s,revers){
  var i, x, y, al=ps3Bruit(revers?53:47), RZ=PS3_MINT_RZ, B1=ps3MintGrille(al,96,26,3,.3), B3=ps3MintGrille(al,32,7,3,5.1), u, v;
  // le flan martelé : une ondulation douce (des sinus, sans arête) et des coups de marteau, de petites cuvettes rondes et lisses
  // tirées d'un hasard fixe — les reflets se tordent un peu, comme sur une pièce frappée à la main
  var Ar=ps3Alea(revers?71:67), k;
  for(y=0;y<N;y++)for(x=0;x<N;x++){u=x/N;v=y/N;H[y*N+x]+=.07*Math.sin(6.283*(1.3*u+.4*v)+.7)+.05*Math.sin(6.283*(-.6*u+1.7*v)+2.1)+.03*Math.sin(6.283*(2.4*u+1.1*v)+.3)}
  for(k=0;k<24;k++){var cu=(.12+.76*Ar())*N, cw=(.12+.76*Ar())*N, cr=(1.6+2.6*Ar())*s, cp=.018+.03*Ar(), xa=Math.max(0,cu-cr|0), xb=Math.min(N-1,cu+cr|0), ya=Math.max(0,cw-cr|0), yb=Math.min(N-1,cw+cr|0);
    for(y=ya;y<=yb;y++)for(x=xa;x<=xb;x++){var du=(x-cu)/cr, dv=(y-cw)/cr, q=du*du+dv*dv;if(q<1)H[y*N+x]-=cp*(1-q)*(1-q)}}
  var L=ps3MintFlou(H,N,.6*s), cav=ps3MintFlou(H,N,1.1*s), ao=ps3MintFlou(H,N,3.2*s);
  var cc=ps3MintCv(N), co=ps3MintCv(N), cn=ps3MintCv(N), xc=cc.getContext('2d'), xo=co.getContext('2d'), xn=cn.getContext('2d');
  var ic=xc.createImageData(N,N), io=xo.createImageData(N,N), inn=xn.createImageData(N,N), dc=ic.data, dO=io.data, dn=inn.data;
  for(y=0;y<N;y++)for(x=0;x<N;x++){i=y*N+x;var o=i*4, h=H[i];
    var cv=Math.min(1,Math.max(0,(cav[i]-h)*1.45)), oc=Math.min(1,Math.max(0,(ao[i]-h)*.42)), top=Math.min(1,Math.max(0,(h-cav[i])*1.25));
    u=x/N;v=y/N;var b1=B1(u,v), b3=B3(u,v), b2=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;b2=b2<0?b2+1:b2;
    // l'or : plus clair sur les sommets polis, à peine nuancé dans le champ ; la patine dans les creux seulement
    var pat=Math.min(1,Math.max(0,cv*1.1+oc*.6+(b2-.5)*.05+(b3-.5)*.08));
    var lum=.87+.08*(b1-.5)+.06*(b3-.5)+.2*top, rr=255*Math.min(1,.99*lum), gg=Math.min(255,206*lum+20*top), bb=Math.min(255,118*lum+28*top);
    var pr=56+16*b2, pg=36+10*b2, pb=13+5*b2;
    dc[o]=rr+(pr-rr)*pat;dc[o+1]=gg+(pg-gg)*pat;dc[o+2]=bb+(pb-bb)*pat;dc[o+3]=255;
    // l'occlusion (R), la rugosité (G : poli au sommet, mat dans les creux), le métal (B : la patine n'en est pas)
    dO[o]=255*(1-.55*Math.min(1,cv+oc*.6));dO[o+1]=255*Math.min(1,Math.max(.08,.19+.5*pat+.03*(b2-.5)-.09*top+.06*(b1-.5)));dO[o+2]=255*(1-.6*pat);dO[o+3]=255;
    // le détail (ce que la géométrie ne porte pas) en carte de normales : x vers la droite, y vers le haut du canevas
    var xm=Math.max(0,x-1), xp=Math.min(N-1,x+1), ym=Math.max(0,y-1), yp=Math.min(N-1,y+1);
    var gx=((H[y*N+xp]-L[y*N+xp])-(H[y*N+xm]-L[y*N+xm]))*s/(xp-xm), gy=((H[yp*N+x]-L[yp*N+x])-(H[ym*N+x]-L[ym*N+x]))*s/(yp-ym);
    var nx=-gx*RZ*1.6, ny=gy*RZ*1.6, k=1/Math.sqrt(nx*nx+ny*ny+1);
    dn[o]=(nx*k*.5+.5)*255;dn[o+1]=(ny*k*.5+.5)*255;dn[o+2]=(k*.5+.5)*255;dn[o+3]=255;
  }
  xc.putImageData(ic,0,0);xo.putImageData(io,0,0);xn.putImageData(inn,0,0);
  // le relief large, réduit à 256 × 256 (la géométrie le lit)
  var M=256, hm=new Float32Array(M*M), f=N/M;
  for(y=0;y<M;y++)for(x=0;x<M;x++){var sx=Math.min(N-1,Math.floor((x+.5)*f)), sy=Math.min(N-1,Math.floor((y+.5)*f));hm[y*M+x]=L[sy*N+sx]}
  return {col:cc,orm:co,nrm:cn,hm:hm,M:M};
}
var PS3_MINT_RZ=.85;  // la hauteur du relief en 3D (le relief en unités × RZ / 31)
// Le relief large en un point de la face (u, v en unités de la grille de 64), lu dans hm (bilinéaire).
function ps3MintHaut(F,ux,uy){
  var M=F.M, k=M/(2*PS3_MINT_E), x=(ux-32+PS3_MINT_E)*k-.5, y=(uy-32+PS3_MINT_E)*k-.5;
  var x0=Math.max(0,Math.min(M-2,Math.floor(x))), y0=Math.max(0,Math.min(M-2,Math.floor(y))), fx=Math.min(1,Math.max(0,x-x0)), fy=Math.min(1,Math.max(0,y-y0)), h=F.hm;
  return (h[y0*M+x0]*(1-fx)+h[y0*M+x0+1]*fx)*(1-fy)+(h[(y0+1)*M+x0]*(1-fx)+h[(y0+1)*M+x0+1]*fx)*fy;
}
// La tranche striée : des cannelures fines et un peu inégales (frappées à la main), la patine au fond de chacune ; couleur et normales.
function ps3MintTranche(){
  if(PS3_MINT.tr)return PS3_MINT.tr;
  var W=1024, Hh=64, n=128, cc=ps3MintCv(W,Hh), cn=ps3MintCv(W,Hh), xc=cc.getContext('2d'), xn=cn.getContext('2d'), ic=xc.createImageData(W,Hh), inn=xn.createImageData(W,Hh);
  var al=ps3Bruit(61), pr=new Float32Array(W), x, y;
  for(x=0;x<W;x++){var u=x/W*n, j=Math.floor(u), f=u-j, w=.42+.16*al(j*.7,3.1,1);pr[x]=f<w?Math.sin(f/w*Math.PI):0}
  for(y=0;y<Hh;y++)for(x=0;x<W;x++){var o=(y*W+x)*4, v=y/(Hh-1), fade=Math.pow(Math.sin(v*Math.PI),.6), h=pr[x]*fade;
    var dh=(pr[(x+1)%W]-pr[(x-1+W)%W])*.5*fade*W/n, nx=-dh*.9, k=1/Math.sqrt(nx*nx+1), b=al(x*.05,y*.3,2);
    var lum=.9+.1*(b-.5), pat=(1-h)*.5*fade+.08;
    ic.data[o]=255*lum*(1-pat)+52*pat;ic.data[o+1]=(190*lum)*(1-pat)+34*pat;ic.data[o+2]=(86*lum)*(1-pat)+12*pat;ic.data[o+3]=255;
    inn.data[o]=(nx*k*.5+.5)*255;inn.data[o+1]=128;inn.data[o+2]=(k*.5+.5)*255;inn.data[o+3]=255}
  xc.putImageData(ic,0,0);xn.putImageData(inn,0,0);
  return (PS3_MINT.tr={col:cc,nrm:cn});
}
/* La géométrie : pour chaque angle, un profil continu — l'avers du centre au bord (bombé, soulevé par le relief), la tranche
   (un arrondi un peu écrasé), le revers du bord au centre ; les normales calculées sur ce profil entier (rien ne casse d'une matière à
   l'autre) ; trois groupes (l'avers, la tranche, le revers). L'avers regarde +z (vers la caméra), comme avant. Gardée par finesse. */
function ps3MintGeo(F,leger){
  var cle='g'+(leger?'l':'p')+F.av.M;if(PS3_MINT[cle])return PS3_MINT[cle];
  var NS=leger?160:320, NR=leger?48:110, NE=leger?10:16, rb=.935, hc=.088, he=.064, RZ=PS3_MINT_RZ/31, E=PS3_MINT_E/31;
  var NP=(NR+1)+(NE-1)+(NR+1), G=new Float32Array(NS*NP*3), j, p, i;
  for(j=0;j<NS;j++){var th=j/NS*Math.PI*2, ct=Math.cos(th), st=Math.sin(th), R=ps3MintR(-th), ec=1+.18*Math.sin(3*th+1.1)+.1*Math.sin(5*th+.2), bo=.012+.008*Math.sin(2*th+.5);
    for(p=0;p<NP;p++){var X, Y, Z, rho, r;
      if(p<=NR||p>=NR+NE){var av=p<=NR, ir=av?p:NP-1-p;rho=ir/NR*rb;r=rho*R;X=r*ct;Y=r*st;
        // le bombé du flan, puis le relief de la face (lu en unités de la grille : x = 32 + 31 X, y = 32 − 31 Y ; le revers vu de derrière)
        var z=hc-(hc-he*ec)*rho*rho/(rb*rb), hz=ps3MintHaut(av?F.av:F.rv,32+(av?X:-X)*31,32-Y*31)*RZ*Math.min(1,(rb-rho)/.03+.2);
        Z=av?z+hz:-(z+hz)}
      else{var ph=(p-NR)/NE*Math.PI, a=R*(1-rb)+bo;r=rb*R+a*Math.sin(ph);X=r*ct;Y=r*st;Z=he*ec*Math.cos(ph)}
      i=(j*NP+p)*3;G[i]=X;G[i+1]=Y;G[i+2]=Z}}
  // les normales du profil entier (différences centrées ; le centre de chaque face : ±z)
  var Nn=new Float32Array(NS*NP*3), A=[0,0,0], B=[0,0,0];
  for(j=0;j<NS;j++)for(p=0;p<NP;p++){var jp=(j+1)%NS, jm=(j-1+NS)%NS, pp=Math.min(NP-1,p+1), pm=Math.max(0,p-1), k;
    for(k=0;k<3;k++){A[k]=G[(j*NP+pp)*3+k]-G[(j*NP+pm)*3+k];B[k]=G[(jp*NP+p)*3+k]-G[(jm*NP+p)*3+k]}
    var nx=A[1]*B[2]-A[2]*B[1], ny=A[2]*B[0]-A[0]*B[2], nz=A[0]*B[1]-A[1]*B[0], l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
    i=(j*NP+p)*3;
    if(p===0||p===NP-1){Nn[i]=0;Nn[i+1]=0;Nn[i+2]=p===0?1:-1}else{Nn[i]=nx/l;Nn[i+1]=ny/l;Nn[i+2]=nz/l}}
  // les trois groupes : l'avers et le revers en projection plane (le revers retourné), la tranche en (angle, épaisseur)
  var pos=[], nor=[], uv=[], idx=[], grp=[], v0;
  var pose=function(j,p,u,v){var i=(j%NS*NP+p)*3;pos.push(G[i],G[i+1],G[i+2]);nor.push(Nn[i],Nn[i+1],Nn[i+2]);uv.push(u,v);return pos.length/3-1};
  var face=function(p0,p1,rev){var st=idx.length, base=pos.length/3, np=Math.abs(p1-p0)+1, d=p1>p0?1:-1, jj, q;
    for(jj=0;jj<NS;jj++)for(q=0;q<np;q++){var pq=p0+q*d, i=(jj*NP+pq)*3;pose(jj,pq,((rev?-G[i]:G[i])/E+1)/2,(G[i+1]/E+1)/2)}
    for(jj=0;jj<NS;jj++){var a=base+jj*np, b=base+((jj+1)%NS)*np;
      for(q=0;q<np-1;q++){if(rev)idx.push(a+q,b+q,a+q+1,b+q,b+q+1,a+q+1);else idx.push(a+q,a+q+1,b+q,b+q,a+q+1,b+q+1)}}
    grp.push([st,idx.length-st])};
  face(0,NR,false);
  var st=idx.length, base=pos.length/3, ne=NE+1, rep=2;
  for(j=0;j<=NS;j++)for(p=0;p<ne;p++)pose(j,NR+p,j/NS*rep,1-p/NE);
  for(j=0;j<NS;j++){var a=base+j*ne, b=base+(j+1)*ne;for(p=0;p<ne-1;p++)idx.push(a+p,a+p+1,b+p,b+p,a+p+1,b+p+1)}
  grp.push([st,idx.length-st]);
  face(NP-1,NR+NE,true);
  return (PS3_MINT[cle]={pos:new Float32Array(pos),nor:new Float32Array(nor),uv:new Float32Array(uv),idx:new Uint32Array(idx),grp:grp});
}
// Les textures de la pièce (une fois par taille ; jetées avec la scène, elles se renvoient seules à la carte graphique à la suivante).
function ps3MintTex(N){
  var cle='t'+N;if(PS3_MINT[cle])return PS3_MINT[cle];
  var T=THREE, F=ps3MintFaces(N), Tr=ps3MintTranche();
  var tx=function(c,srgb,rep){var t=new T.CanvasTexture(c);t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;if(rep){t.wrapS=T.RepeatWrapping}return t};
  return (PS3_MINT[cle]={av:{col:tx(F.av.col,true),orm:tx(F.av.orm),nrm:tx(F.av.nrm)},rv:{col:tx(F.rv.col,true),orm:tx(F.rv.orm),nrm:tx(F.rv.nrm)},
    tr:{col:tx(Tr.col,true,1),nrm:tx(Tr.nrm,false,1)},F:F});
}
/* Le studio de la pièce : un cube de six canevas, le noir et de grandes boîtes à lumière chaudes (en haut, des deux côtés, devant en
   haut), un contre-jour froid derrière — l'or s'allume d'un côté, s'assombrit de l'autre, et la lumière court sur lui quand il tourne.
   Le sien (celui des coffres, ps3EnvCoffre, laissait sa face dans le noir de trois quarts). Gardé pour la visite. */
function ps3MintEnv(){
  if(PS3_MINT.env)return PS3_MINT.env;
  var T=THREE, S=128;
  var boite=function(x,a,b,w,h,c,k){var g=x.createRadialGradient(a+w/2,b+h/2,0,a+w/2,b+h/2,Math.max(w,h)*.62);g.addColorStop(0,c);g.addColorStop(.62,c);g.addColorStop(1,'rgba(0,0,0,0)');
    x.globalAlpha=k;x.fillStyle=g;x.fillRect(a,b,w,h);x.globalAlpha=1};
  var face=function(f){var c=ps3MintCv(S), x=c.getContext('2d'), g=x.createLinearGradient(0,0,0,S);
    g.addColorStop(0,'#16120d');g.addColorStop(.6,'#090807');g.addColorStop(1,'#030303');x.fillStyle=g;x.fillRect(0,0,S,S);
    if(f==='py')boite(x,S*.14,S*.14,S*.72,S*.72,'#fff4e2',1);
    else if(f==='ny'){x.fillStyle='#040404';x.fillRect(0,0,S,S)}
    else if(f==='nx')boite(x,S*.12,S*.06,S*.62,S*.62,'#ffe8c6',.95);
    else if(f==='px'){boite(x,S*.3,S*.04,S*.26,S*.7,'#fff0d8',.95);boite(x,S*.72,S*.1,S*.1,S*.5,'#fff6ea',.6)}
    else if(f==='pz'){boite(x,S*.06,S*-.04,S*.88,S*.66,'#f7ead8',.95)}
    else boite(x,S*.28,S*.06,S*.44,S*.16,'#b8c6ff',.75);
    return c};
  var t=new T.CubeTexture(['px','nx','py','ny','pz','nz'].map(face));t.encoding=T.sRGBEncoding;t.needsUpdate=true;
  return (PS3_MINT.env=t);
}
// La face de la pièce au canevas (sa couleur) : l'avers, ou le revers. Une texture neuve, comme avant.
function ps3Delta(N,revers){
  var F=ps3MintFaces(N||512), t=new THREE.CanvasTexture((revers?F.rv:F.av).col);t.encoding=THREE.sRGBEncoding;return t;
}
// La tranche striée en relief (son canevas de normales), pour qui la voudrait seule.
function ps3Cannelure(){var t=new THREE.CanvasTexture(ps3MintTranche().nrm);t.wrapS=THREE.RepeatWrapping;return t}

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
/* ── Les matières des coffres (dessinées une fois, gardées pour toutes les scènes : PS3.tx) ──
   Un bruit de valeur (fbm) en JavaScript, puis des canevas : chaque matière a sa couleur (sRGB) et ses données (le relief dans le
   rouge, que lit bumpMap ; la rugosité dans le vert, que lit roughnessMap). */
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
function ps3Tx(k,f){var X=PS3.tx||(PS3.tx={});if(!X[k])X[k]=f();return X[k]}
// Le cuir (les bordures de la malle, sa poignée) : un grain fin, des bords usés, une couture à chaque bord.
function ps3TexCuir(c){
  return ps3Tx('cuir-'+c.join('-'),function(){
  var N=ps3Bruit(31+c[0]), S=256;
  var cout=function(x,y){var e=13, l=S-14, dans=(Math.abs(x-e)<1.3||Math.abs(x-l)<1.3)&&y>e&&y<l||(Math.abs(y-e)<1.3||Math.abs(y-l)<1.3)&&x>e&&x<l;
    if(!dans)return 0;var t=(Math.abs(x-e)<1.3||Math.abs(x-l)<1.3)?y:x;return (t%9)<5.5?1:0};
  var cc=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)for(var x=0;x<S;x++){
    var g=N(x*.35,y*.35,3), us=Math.min(1,Math.min(x,y,S-1-x,S-1-y)/26), k=(.78+.3*g)*(.72+.28*us), st=cout(x,y), o=(y*S+x)*4;
    for(var q=0;q<3;q++)d[o+q]=st?Math.min(255,c[q]*1.9+46):Math.min(255,c[q]*k);d[o+3]=255}});
  var dt=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)for(var x=0;x<S;x++){var o=(y*S+x)*4, st=cout(x,y);
    d[o]=st?210:120+N(x*.35,y*.35,3)*90;d[o+1]=170+N(x*.2,y*.2,2)*70;d[o+2]=0;d[o+3]=255}});
  return {map:ps3Texture(cc,true),data:ps3Texture(dt,false)}});
}
// Le métal martelé (le bronze, l'or) : de petites facettes (le relief) et un poli inégal (la rugosité).
function ps3TexMetal(){
  return ps3Tx('metal',function(){var N=ps3Bruit(53), S=256;
  var dt=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)for(var x=0;x<S;x++){var o=(y*S+x)*4, m=N(x*.09,y*.09,3), b=N(x*.6,y*.02,2);
    d[o]=100+m*120;d[o+1]=165+m*50+b*40;d[o+2]=0;d[o+3]=255}});
  return {data:ps3Texture(dt,false,[2,2])}});
}
// Le métal brossé (l'argent du Trésor, le titane) : des stries fines dans le relief et la rugosité.
function ps3TexBrosse(){
  return ps3Tx('brosse',function(){var N=ps3Bruit(19), S=256;
  var dt=ps3Canevas(S,S,function(d){for(var y=0;y<S;y++)
    for(var x=0;x<S;x++){var o=(y*S+x)*4, b=N(x*.012,y*1.1,3), f=N(x*.25,y*.04,2);
      d[o]=110+b*36;d[o+1]=96+b*96+f*40;d[o+2]=0;d[o+3]=255}});
  return {data:ps3Texture(dt,false)}});
}
// Les motifs du monogramme d'Hermès (une case de 64 sur 64, centrée) : le « M » aux cornes de la pièce des Mint’or, le caducée, l'aile
// de ses sandales, une bougie de chandelier (pleine, et creuse à côté), la grecque. t : l'épaisseur de trait en plus.
function ps3Motif(x,k,cx,cy,s,t){
  x.save();x.translate(cx-32*s,cy-32*s);x.scale(s,s);x.lineCap='round';x.lineJoin='round';
  if(k==='m'){if(typeof PS_MINT_M!=='undefined'){x.lineWidth=6.4+t;x.stroke(new Path2D(PS_MINT_M))}}
  else if(k==='cad'){
    x.lineWidth=3.2+t;x.beginPath();x.moveTo(32,13);x.lineTo(32,58);x.stroke();
    x.beginPath();x.arc(32,9.5,3.8+t/2,0,Math.PI*2);x.fill();
    [-1,1].forEach(function(g){x.beginPath();x.ellipse(32+g*10.5,14,10.5,3.3+t/3,g*-.34,0,Math.PI*2);x.fill();
      x.beginPath();x.ellipse(32+g*7.5,19.5,7,2.3+t/3,g*-.55,0,Math.PI*2);x.fill()});
    x.lineWidth=2.9+t;[1,-1].forEach(function(g){x.beginPath();for(var i=0;i<=28;i++){var u=i/28, yy=25+u*30, xx=32+g*8.6*Math.sin(u*Math.PI*2.5);if(i)x.lineTo(xx,yy);else x.moveTo(xx,yy)}x.stroke();
      x.beginPath();x.arc(32+g*1.2,24,2.6+t/2,0,Math.PI*2);x.fill()});
  }
  else if(k==='aile'){
    for(var i=0;i<5;i++){var a=-.22-i*.3, L=27-i*3.4;x.save();x.translate(15,46);x.rotate(a);x.beginPath();x.moveTo(0,-2.4-t/2);
      x.quadraticCurveTo(L*.55,-6.2-t/2,L,-1.2);x.quadraticCurveTo(L*.55,3.6+t/2,0,2.4+t/2);x.closePath();x.fill();x.restore()}
    x.beginPath();x.arc(15,46,5.2+t/2,0,Math.PI*2);x.fill();
  }
  else if(k==='bougie'){
    x.lineWidth=2.6+t;x.beginPath();x.moveTo(23,11);x.lineTo(23,55);x.moveTo(41,7);x.lineTo(41,47);x.stroke();
    x.fillRect(17.5-t/2,21-t/2,11+t,24+t);x.fillStyle=x.strokeStyle;x.lineWidth=2.8+t;x.strokeRect(36,14,10,23);
  }
  else if(k==='cle'){x.lineCap='square';x.lineJoin='miter';x.lineWidth=3.4+t;x.beginPath();ps3Cle(x,15.5,19,26);x.stroke()}
  x.restore();
}
// La toile d'Hermès : une toile enduite ton pierre, son tissage, une patine à peine, le monogramme en bronze sombre en quinconce (les
// grands motifs, et la petite grecque entre eux) — le relief et un poli à peine plus brillant sous l'encre.
function ps3TexToile(){
  return ps3Tx('toile',function(){
  var N=512, cc=ps3Canv(N,N), x=cc.getContext('2d'), cd=ps3Canv(N,N), y=cd.getContext('2d'), r=ps3Alea(41), i;
  x.fillStyle='#BCAE92';x.fillRect(0,0,N,N);y.fillStyle='rgb(128,214,0)';y.fillRect(0,0,N,N);
  for(i=0;i<N;i+=2){x.fillStyle='rgba(70,52,30,'+(.03+r()*.035).toFixed(3)+')';x.fillRect(0,i,N,1);x.fillStyle='rgba(255,252,240,'+(.02+r()*.03).toFixed(3)+')';x.fillRect(i,0,1,N);
    y.fillStyle='rgba(0,0,0,.12)';y.fillRect(0,i,N,1);y.fillStyle='rgba(255,255,255,.08)';y.fillRect(i,0,1,N)}
  for(i=0;i<9;i++){var px=r()*N, py=r()*N, g=x.createRadialGradient(px,py,0,px,py,60+r()*90);g.addColorStop(0,'rgba(120,96,60,.07)');g.addColorStop(1,'rgba(120,96,60,0)');x.fillStyle=g;x.fillRect(0,0,N,N)}
  var G=[['m','cle','cad','cle'],['cle','aile','cle','bougie'],['cad','cle','m','cle'],['cle','bougie','cle','aile']], q=N/4;
  [[x,'#4A3019','rgba(30,18,8,.3)'],[y,'rgb(176,150,0)',null]].forEach(function(z){var c=z[0];
    G.forEach(function(L,ri){L.forEach(function(k,ci){var s=k==='cle'?.82:1.62, cx=ci*q+q/2, cy=ri*q+q/2;
      if(z[2]){c.fillStyle=z[2];c.strokeStyle=z[2];ps3Motif(c,k,cx+1.4,cy+1.6,s,.6)}
      c.fillStyle=z[1];c.strokeStyle=z[1];ps3Motif(c,k,cx,cy,s,0)})})});
  return {map:ps3Texture(cc,true),data:ps3Texture(cd,false)}});
}
// L'or martelé de Midas, sur la laque : l'empreinte d'une main (la paume, cinq doigts, trois lignes de la main dans le relief).
function ps3TexMain(){
  return ps3Tx('main',function(){
  var S=256, c=ps3Canv(S,S), x=c.getContext('2d'), cb=ps3Canv(S,S), b=cb.getContext('2d');
  var dessin=function(q){q.lineCap='round';q.beginPath();q.moveTo(86,150);q.quadraticCurveTo(84,214,112,236);q.lineTo(150,236);q.quadraticCurveTo(178,214,174,150);q.closePath();q.fill();
    [[92,142,-.24,62,19],[113,128,-.08,82,20],[135,126,.04,88,20],[156,134,.16,74,18],[172,184,.98,52,21]].forEach(function(f){
      q.save();q.translate(f[0],f[1]);q.rotate(f[2]);q.lineWidth=f[4];q.beginPath();q.moveTo(0,0);q.lineTo(0,-f[3]);q.stroke();q.restore()})};
  x.fillStyle=x.strokeStyle='#fff';dessin(x);
  b.fillStyle='#000';b.fillRect(0,0,S,S);b.filter='blur(5px)';b.fillStyle=b.strokeStyle='#bbb';dessin(b);b.filter='none';
  var T=THREE, m=new T.CanvasTexture(c), r=new T.CanvasTexture(cb);return {map:m,bump:r}});
}
/* Les matières du Trésor de Ploutos (9 novembre 2026) : le marbre veiné, l'argent niellé (la frise des bougies, les volutes, les
   vantaux), le bandeau des cotes, la dédicace gravée. */
// Un bruit de valeur qui se répète (tuilable : une face se raccorde à la suivante) — p cases par côté, doublées à chaque octave.
function ps3BruitT(graine){
  var r=ps3Alea(graine), V=new Float32Array(65536);for(var i=0;i<65536;i++)V[i]=r();
  var n=function(x,y,p){var xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, x0=((xi%p)+p)%p, y0=((yi%p)+p)%p, x1=(x0+1)%p, y1=(y0+1)%p;
    var a=V[y0*256+x0], b=V[y0*256+x1], c=V[y1*256+x0], d=V[y1*256+x1], u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
    return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
  return function(u,v,p0,o){var s=0, am=.5, t=0, p=p0;for(var k=0;k<(o||5);k++){s+=n(u*p,v*p,p)*am;t+=am;p*=2;am*=.5}return s/t};
}
/* Le marbre poli : blanc (un blanc chaud, des nuées grises à peine, deux familles de veines grises qui se tordent et des veinules) ou
   noir (le tympan, le bandeau des cotes, la cella : un noir profond, ses veines blanches). Les veines : là où un sinus tordu par le bruit
   s'annule (des coefficients entiers : le dessin se répète sans couture). La couleur, et les données (le relief en rouge — les veines à
   peine creusées —, la rugosité en vert — un poli inégal, les veines plus mates). */
function ps3TexMarbre(noir){
  return ps3Tx(noir?'marbreN':'marbre',function(){
  var S=noir?256:512, N=ps3BruitT(noir?83:29), F=ps3BruitT(noir?11:67), D=Math.PI*2, V=new Float32Array(S*S), C=new Float32Array(S*S);
  for(var y=0;y<S;y++)for(var x=0;x<S;x++){var u=x/S, v=y/S, i=y*S+x;
    var a=Math.abs(Math.sin(D*(u+2*v+2.3*N(u,v,3,5)))), b=Math.abs(Math.sin(D*(-2*u+v+2.7*N(u+.37,v+.11,4,4)))), c=Math.abs(Math.sin(D*(3*u+5*v+3*N(u,v,8,3))));
    V[i]=Math.max(Math.pow(1-Math.min(1,a/.055),1.5),.25*Math.pow(1-Math.min(1,a/.26),2),.62*Math.pow(1-Math.min(1,b/.034),1.7),.38*Math.pow(1-Math.min(1,c/.024),2));
    C[i]=F(u,v,4,5)}
  var fond=noir?[[14,14,16],[30,30,34]]:[[236,234,229],[214,213,210]], vei=noir?[206,207,212]:[118,122,131];
  var cc=ps3Canevas(S,S,function(d){for(var i=0;i<S*S;i++){var k=C[i], o=i*4, w=V[i];
    for(var q=0;q<3;q++){var f=fond[0][q]+(fond[1][q]-fond[0][q])*Math.min(1,Math.max(0,(k-.3)*1.8));d[o+q]=f+(vei[q]-f)*w}d[o+3]=255}});
  var dt=ps3Canevas(S,S,function(d){for(var i=0;i<S*S;i++){var o=i*4;d[o]=170-V[i]*70;d[o+1]=34+C[i]*30+V[i]*60;d[o+2]=0;d[o+3]=255}});
  return {map:ps3Texture(cc,true),data:ps3Texture(dt,false)}});
}
// Dessiner une plaque longue sans l'étirer : le canevas (W × H) couvre une plaque de proportion asp ; on dessine en unités carrées
// (asp × H de large, H de haut), le canevas les resserre en largeur.
function ps3Plat(W,H,asp,f){var c=ps3Canv(W,H), x=c.getContext('2d');x.save();x.scale(W/(H*asp),1);f(x,H*asp,H);x.restore();return c}
// L'argent brossé d'un fond niellé : un gris clair et ses stries.
function ps3Argent(x,w,h,graine){var r=ps3Alea(graine||5);x.fillStyle='#d8dbe0';x.fillRect(0,0,w,h);
  for(var i=0;i<h;i+=1){x.fillStyle=r()<.5?'rgba(255,255,255,'+(r()*.12).toFixed(3)+')':'rgba(40,44,50,'+(r()*.09).toFixed(3)+')';x.fillRect(0,i,w,1)}}
/* La frise d'argent niellée (sous le toit), au rythme d'une frise dorique : entre deux triglyphes (deux barres niellées), chaque métope
   porte trois bougies de chandelier qui montent — creuse à la hausse, pleine à la baisse, creuse et plus haute encore —, leurs mèches ;
   le trait gravé et noirci (le nielle), deux filets ; le même dessin sert de relief (le nielle est creusé). */
var PS3_NIELLE='#1b1d21';
function ps3TexFrise(){
  return ps3Tx('frise',function(){
  var c=ps3Plat(2048,128,19,function(x,W,H){
    ps3Argent(x,W,H,13);x.fillStyle=PS3_NIELLE;x.fillRect(0,H*.05,W,H*.05);x.fillRect(0,H*.9,W,H*.05);
    var r=ps3Alea(47), n=Math.round(W/(H*1.75)), m=W/n, lw=H*.05, Y=function(v){return H*.83-v*H*.66};
    for(var k=0;k<n;k++){var x0=k*m;
      [0,H*.085].forEach(function(d){x.fillRect(x0+d,H*.1,H*.045,H*.8)});
      var j=function(){return (r()-.5)*.05}, C=[[.04+j(),.3+j(),0,.38],[.24+j(),.52+j(),.16,.6],[.5+j(),.34+j(),.28,.58],[.38+j(),.82+j(),.3,.96]], bw=H*.19;
      C.forEach(function(q,i){var cx=x0+H*.13+(m-H*.13)*(i+.5)/4, ya=Y(Math.max(q[0],q[1])), yb=Y(Math.min(q[0],q[1])), hb=yb-ya;
        x.fillRect(cx-lw/2,Y(q[3]),lw,ya-Y(q[3]));x.fillRect(cx-lw/2,yb,lw,Y(q[2])-yb);
        if(q[1]>=q[0]){x.fillRect(cx-bw/2,ya,bw,lw);x.fillRect(cx-bw/2,yb-lw,bw,lw);x.fillRect(cx-bw/2,ya,lw,hb);x.fillRect(cx+bw/2-lw,ya,lw,hb)}
        else x.fillRect(cx-bw/2,ya,bw,hb)})}
    [0,H*.085].forEach(function(d){x.fillRect(W-H*.13+d,H*.1,H*.045,H*.8)});
  });
  var t=ps3Texture(c,true);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t});
}
// Le bandeau des cotes (la base) : le marbre noir et des lettres d'argent incrustées — des cours (NQ, ES, YM, GC, CL, 6E), jamais un
// P&L —, un triangle plein qui monte ou descend. La couleur, et les données (le relief, la rugosité, le métal en bleu : les lettres).
var PS3_COTES=[['NQ','21 486,25',1],['ES','6 012,50',0],['YM','44 120',1],['GC','2 685,4',1],['CL','71,32',0],['6E','1,0842',1]];
function ps3TexCotes(){
  var X=PS3.tx||(PS3.tx={});if(X.cotes)return X.cotes;
  var asp=34, mb=ps3TexMarbre(true).map.image, ecr=function(x,W,H,donnees){
    if(donnees){x.fillStyle='rgb(150,40,0)';x.fillRect(0,0,W,H)}else{x.fillStyle=x.createPattern(mb,'repeat');x.fillRect(0,0,W,H)}
    var arg=donnees?'rgb(196,70,255)':(function(){var g=x.createLinearGradient(0,H*.2,0,H*.8);g.addColorStop(0,'#f4f6f9');g.addColorStop(.5,'#aeb3bb');g.addColorStop(1,'#e2e5ea');return g})();
    x.fillStyle=arg;x.fillRect(0,H*.08,W,H*.05);x.fillRect(0,H*.87,W,H*.05);
    x.textBaseline='middle';x.font='700 '+Math.round(H*.5)+'px '+PS3_SERIF;try{x.letterSpacing='0.06em'}catch(e){}
    var cx=H*.6, i=0;
    while(cx<W){var q=PS3_COTES[i++%PS3_COTES.length], y=H*.53, s=H*.13;
      x.fillStyle=arg;x.fillText(q[0],cx,y);cx+=x.measureText(q[0]).width+H*.35;
      x.font='600 '+Math.round(H*.44)+'px '+PS3_SERIF;x.fillText(q[1],cx,y);cx+=x.measureText(q[1]).width+H*.3;
      x.beginPath();if(q[2]){x.moveTo(cx,y+s*.8);x.lineTo(cx+2*s,y+s*.8);x.lineTo(cx+s,y-s*.9)}else{x.moveTo(cx,y-s*.8);x.lineTo(cx+2*s,y-s*.8);x.lineTo(cx+s,y+s*.9)}x.closePath();x.fill();
      cx+=2*s+H*.5;x.beginPath();x.arc(cx,y,H*.045,0,Math.PI*2);x.fill();cx+=H*.55;x.font='700 '+Math.round(H*.5)+'px '+PS3_SERIF}};
  var R={map:ps3Texture(ps3Plat(2048,128,asp,function(x,W,H){ecr(x,W,H,false)}),true),data:ps3Texture(ps3Plat(2048,128,asp,function(x,W,H){ecr(x,W,H,true)}),false)};
  if(ps3Police())X.cotes=R;else PS3.txPol=true;return R;
}
/* La dédicace gravée sur l'architrave, en capitales grecques : « ΘΗΣΑΥΡΟΣ · ΠΛΟΥΤΟΥ » (le trésor de Ploutos), des traits creusés dans le
   marbre (le sillon sombre, son arête claire) — tracés à la main : Cinzel n'a pas de grec. Une décalcomanie (l'alpha découpe). */
var PS3_GREC={'Θ':[['o',.32,.5,.32,.5],[.14,.5,.5,.5]],'Η':[[0,0,0,1],[.62,0,.62,1],[0,.5,.62,.5]],'Σ':[[.58,0,0,0,.34,.5,0,1,.58,1]],
  'Α':[[0,1,.33,0,.66,1],[.14,.63,.52,.63]],'Υ':[[0,0,.31,.48,.62,0],[.31,.48,.31,1]],'Ρ':[['p']],'Ο':[['o',.33,.5,.33,.5]],
  'Π':[[0,1,0,0,.62,0,.62,1]],'Λ':[[0,1,.33,0,.66,1]],'Τ':[[0,0,.66,0],[.33,0,.33,1]],'·':[['o',.1,.5,.035,.035]]};
function ps3TexDedicace(){
  return ps3Tx('dedicace',function(){
  var W=1024, H=64, c=ps3Canv(W,H), x=c.getContext('2d'), mot='ΘΗΣΑΥΡΟΣ · ΠΛΟΥΤΟΥ', h=H*.62, y0=H*.19, lar={'Θ':.64,'Ο':.66,'Α':.66,'Λ':.66,'Τ':.66,'Υ':.62,'Ρ':.5,'·':.2};
  var tot=0;mot.split('').forEach(function(ch){tot+=ch===' '?h*.32:(lar[ch]||.62)*h+h*.34});
  var trace=function(cx){x.beginPath();var px=(W-tot)/2;
    mot.split('').forEach(function(ch){if(ch===' '){px+=h*.32;return}var L=PS3_GREC[ch]||[], s=h;
      L.forEach(function(t){if(t[0]==='o'){x.moveTo(px+(t[1]+t[3])*s,y0+t[2]*s);x.ellipse(px+t[1]*s,y0+t[2]*s,t[3]*s,t[4]*s,0,0,Math.PI*2)}
        else if(t[0]==='p'){x.moveTo(px,y0+s);x.lineTo(px,y0);x.lineTo(px+.28*s,y0);x.bezierCurveTo(px+.56*s,y0,px+.56*s,y0+.5*s,px+.28*s,y0+.5*s);x.lineTo(px,y0+.5*s)}
        else{x.moveTo(px+t[0]*s,y0+t[1]*s);for(var k=2;k<t.length;k+=2)x.lineTo(px+t[k]*s,y0+t[k+1]*s)}});
      px+=(lar[ch]||.62)*s+h*.34});cx()};
  x.lineCap='square';x.lineJoin='miter';x.lineWidth=h*.13;
  trace(function(){x.save();x.translate(1.2,1.6);x.strokeStyle='rgba(255,255,255,.95)';x.stroke();x.restore()});
  trace(function(){x.strokeStyle='rgba(70,72,78,1)';x.stroke()});
  var t=ps3Texture(c,true);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t});
}
// Le dallage du stylobate : une grecque de marbre noir incrustée tout autour du dessus (entre deux filets), le reste transparent (une
// décalcomanie posée sur le marbre blanc) ; la clé de la grecque du Pass (ps3Cle). w, d : le dessus, en unités du coffre.
function ps3TexDallage(w,d){
  return ps3Tx('dallage',function(){
  var c=ps3Plat(1024,512,w/d,function(x,W,H){var k=H/d, i1=.02*k, i2=.034*k, bh=.05*k, i3=i2+bh+.01*k;
  x.strokeStyle='#26282c';x.lineWidth=Math.max(2,k*.006);x.strokeRect(i1,i1,W-2*i1,H-2*i1);x.strokeRect(i3,i3,W-2*i3,H-2*i3);
  x.lineWidth=Math.max(2,k*.0075);x.lineCap='square';x.lineJoin='miter';
  [[i2,i2,0,W-2*i2],[W-i2,i2,Math.PI/2,H-2*i2],[W-i2,H-i2,Math.PI,W-2*i2],[i2,H-i2,-Math.PI/2,H-2*i2]].forEach(function(q){
    var u=bh*1.05, n=Math.floor(q[3]/u), d0=(q[3]-n*u)/2;x.save();x.translate(q[0],q[1]);x.rotate(q[2]);x.beginPath();
    for(var j=0;j<n;j++)ps3Cle(x,d0+j*u,-u*.06,u);x.stroke();x.restore()})});
  var t=ps3Texture(c,true);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t});
}
// Le toit d'argent : les rangs de tuiles, leurs joints gravés et noircis parallèles au faîte (l'arête claire dessous), sur l'argent brossé.
function ps3TexToit(){
  return ps3Tx('toit',function(){
  var S=256, c=ps3Canv(S,S), x=c.getContext('2d');ps3Argent(x,S,S,31);
  for(var i=0;i<8;i++){var u=i*S/8;x.fillStyle=PS3_NIELLE;x.fillRect(u,0,3,S);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(u+3,0,2,S)}
  return ps3Texture(c,true)});
}
// Une volute ionique : la spirale niellée sur le disque d'argent, son œil.
function ps3TexVolute(){
  return ps3Tx('volute',function(){
  var S=128, c=ps3Canv(S,S), x=c.getContext('2d');ps3Argent(x,S,S,3);x.strokeStyle=PS3_NIELLE;x.lineWidth=S*.055;x.lineCap='round';x.beginPath();
  for(var i=0;i<=160;i++){var a=i/160*Math.PI*2*2.6, r=S*.46*(1-i/160*.82);if(i)x.lineTo(S/2+r*Math.cos(a),S/2+r*Math.sin(a));else x.moveTo(S/2+r,S/2)}x.stroke();
  x.fillStyle=PS3_NIELLE;x.beginPath();x.arc(S/2,S/2,S*.07,0,Math.PI*2);x.fill();
  return ps3Texture(c,true)});
}
// Un vantail de la porte du trésor : l'argent brossé, deux caissons niellés (doubles filets) et une rosace dans chacun.
function ps3TexVantail(){
  return ps3Tx('vantail',function(){
  var W=128, H=256, c=ps3Canv(W,H), x=c.getContext('2d');ps3Argent(x,W,H,21);x.strokeStyle=PS3_NIELLE;
  [[10,10,108,112],[10,134,108,112]].forEach(function(p){x.lineWidth=5;x.strokeRect(p[0],p[1],p[2],p[3]);x.lineWidth=2;x.strokeRect(p[0]+9,p[1]+9,p[2]-18,p[3]-18);
    var cx=p[0]+p[2]/2, cy=p[1]+p[3]/2;x.lineWidth=3;for(var k=0;k<8;k++){var a=k/8*Math.PI*2;x.beginPath();x.ellipse(cx+Math.cos(a)*11,cy+Math.sin(a)*11,10,4,a,0,Math.PI*2);x.stroke()}
    x.fillStyle=PS3_NIELLE;x.beginPath();x.arc(cx,cy,4,0,Math.PI*2);x.fill()});
  return ps3Texture(c,true)});
}
// L'écusson du Minotaure : « MINOTOR » en lettres de lumière (Cinzel), sur le noir du verre — rétroéclairé à la couleur des filets.
function ps3TexEcusson(){
  var X=PS3.tx||(PS3.tx={});if(X.ecusson)return X.ecusson;
  var W=512, H=128, c=ps3Canv(W,H), x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);
  x.textAlign='center';x.textBaseline='middle';x.font='900 64px '+PS3_SERIF;try{x.letterSpacing='0.26em'}catch(e){}
  var w=x.measureText('MINOTOR').width;if(w>W*.9){x.font='900 '+Math.floor(64*W*.9/w)+'px '+PS3_SERIF}
  x.shadowColor='rgba(255,255,255,.7)';x.shadowBlur=16;x.fillStyle='#fff';x.fillText('MINOTOR',W/2+8,H/2+3);x.shadowBlur=0;x.fillText('MINOTOR',W/2+8,H/2+3);
  var t=ps3CTex(c,false);if(ps3Police())X.ecusson=t;else PS3.txPol=true;return t;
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

/* Le studio des coffres (8 novembre 2026) : un cube de six canevas — le noir, une grande boîte à lumière chaude au-dessus, une autre
   en face (derrière la caméra : elle allume les faces tournées vers nous), des bandes de lumière sur les côtés, un contre-jour froid —
   posé en envMap sur les matières des coffres, partout (l'ouverture, la vitrine, les portraits ; avec ou sans carte graphique) : le
   même coffre partout, des métaux contrastés comme sur une photo de produit (la pièce de RoomEnvironment pâlissait l'or et le titane). */
function ps3EnvCoffre(){
  return ps3Tx('envCof',function(){
  var T=THREE, S=128;
  var boite=function(x,a,b,w,h,c,k){var g=x.createRadialGradient(a+w/2,b+h/2,0,a+w/2,b+h/2,Math.max(w,h)*.62);g.addColorStop(0,c);g.addColorStop(.7,c);g.addColorStop(1,'rgba(0,0,0,0)');
    x.globalAlpha=k;x.fillStyle=g;x.fillRect(a,b,w,h);x.globalAlpha=1};
  var face=function(f){var c=document.createElement('canvas');c.width=c.height=S;var x=c.getContext('2d'), g=x.createLinearGradient(0,0,0,S);
    g.addColorStop(0,f==='py'?'#141312':'#1d1b19');g.addColorStop(.55,'#0b0b0b');g.addColorStop(1,'#040404');x.fillStyle=g;x.fillRect(0,0,S,S);
    if(f==='py')boite(x,S*.16,S*.16,S*.68,S*.68,'#fff3df',1);
    else if(f==='ny'){x.fillStyle='#050505';x.fillRect(0,0,S,S)}
    else if(f==='pz'){boite(x,S*.04,S*.08,S*.92,S*.84,'#ece6dc',.92)}
    else if(f==='px')boite(x,S*.36,S*.05,S*.22,S*.6,'#ffeedd',.9);
    else if(f==='nx')boite(x,S*.44,S*.08,S*.16,S*.5,'#c9d4ee',.7);
    else boite(x,S*.3,S*.04,S*.4,S*.16,'#b8c6ff',.8);
    return c};
  var t=new T.CubeTexture(['px','nx','py','ny','pz','nz'].map(face));t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t});
}
/* ── La géométrie commune ── */
function ps3Rb(T,w,h,d,r,s){return T.RoundedBoxGeometry?new T.RoundedBoxGeometry(w,h,d,s||2,r):new T.BoxGeometry(w,h,d)}
// Le corps d'un coffre sans le plat de son dessus (la place du puits) : seuls les triangles tout en haut partent, les arêtes arrondies
// restent (le bord du puits, ps3Puits, ferme le reste). Après ps3UvBoite, qui lit les faces.
function ps3Ouvert(g){
  if(g.index)g=g.toNonIndexed();
  var P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, h=-1e9, i, j, A=[], B=[], C=[];
  for(i=0;i<P.count;i++)h=Math.max(h,P.getY(i));
  for(i=0;i<P.count;i+=3){if(P.getY(i)>h-1e-4&&P.getY(i+1)>h-1e-4&&P.getY(i+2)>h-1e-4)continue;
    for(j=i;j<i+3;j++){A.push(P.getX(j),P.getY(j),P.getZ(j));B.push(N.getX(j),N.getY(j),N.getZ(j));C.push(U.getX(j),U.getY(j))}}
  var o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(A,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(B,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(C,2));
  return o;
}
// Les UV d'une boîte projetés face par face, à l'échelle du monde (k répétitions par unité) : un motif garde sa taille d'une face à
// l'autre (les groupes 0 à 5 de BoxGeometry et de RoundedBoxGeometry : +x −x +y −y +z −z).
function ps3UvBoite(g,k,ox,oy){
  var P=g.attributes.position, U=g.attributes.uv, I=g.index;
  g.groups.forEach(function(gr){var f=gr.materialIndex;
    for(var i=gr.start;i<gr.start+gr.count;i++){var v=I?I.getX(i):i, x=P.getX(v), y=P.getY(v), z=P.getZ(v), u, w;
      if(f===0){u=-z;w=y}else if(f===1){u=z;w=y}else if(f===2){u=x;w=-z}else if(f===3){u=x;w=z}else if(f===4){u=x;w=y}else{u=-x;w=y}
      U.setXY(v,u*k+(ox||0),w*k+(oy||0))}});
  U.needsUpdate=true;return g;
}
// Les UV par la face la plus proche de la normale (les géométries extrudées), à l'échelle du monde.
function ps3UvNormale(g,k){
  var P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv;
  for(var i=0;i<P.count;i++){var nx=N.getX(i), ny=N.getY(i), nz=N.getZ(i), ax=Math.abs(nx), ay=Math.abs(ny), az=Math.abs(nz), x=P.getX(i), y=P.getY(i), z=P.getZ(i), u, v;
    if(ay>=ax&&ay>=az){u=x;v=ny>0?-z:z}else if(ax>=az){u=nx>0?-z:z;v=y}else{u=nz>0?x:-x;v=y}
    U.setXY(i,u*k,v*k)}
  U.needsUpdate=true;return g;
}
// Un rectangle vu de dessus (ou de face), ses coins ronds (r) ou coupés (ch).
function ps3Rect(T,w,d,r,ch,P){
  var x=w/2, y=d/2;P=P||new T.Shape();r=Math.max(0,Math.min(r||0,x,y));
  if(r&&ch){P.moveTo(-x+r,-y);P.lineTo(x-r,-y);P.lineTo(x,-y+r);P.lineTo(x,y-r);P.lineTo(x-r,y);P.lineTo(-x+r,y);P.lineTo(-x,y-r);P.lineTo(-x,-y+r);P.lineTo(-x+r,-y)}
  else if(r){P.moveTo(-x+r,-y);P.lineTo(x-r,-y);P.absarc(x-r,-y+r,r,-Math.PI/2,0,false);P.lineTo(x,y-r);P.absarc(x-r,y-r,r,0,Math.PI/2,false);
    P.lineTo(-x+r,y);P.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);P.lineTo(-x,-y+r);P.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false)}
  else{P.moveTo(-x,-y);P.lineTo(x,-y);P.lineTo(x,y);P.lineTo(-x,y);P.lineTo(-x,-y)}
  return P;
}
// Une plaque face à +z (son rectangle de w sur h, coins coupés ou ronds), épaisse de ep, ses arêtes biseautées (b) ; son dos en z = 0.
function ps3Plaque(T,w,h,ep,r,ch,b,cs){
  b=Math.min(b||0,ep/2.2);
  var g=new T.ExtrudeGeometry(ps3Rect(T,w-2*b,h-2*b,Math.max(0,(r||0)-b*.6),ch),{depth:Math.max(.001,ep-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:cs||4,steps:1});
  g.translate(0,0,b);return g;
}
// Un bloc vertical (vu de dessus : w sur d, coins ronds ou coupés), de y = 0 à h, ses arêtes biseautées ; un trou : un anneau.
function ps3Bloc(T,o){
  var b=o.b||0, s=ps3Rect(T,o.w-2*b,o.d-2*b,Math.max(0,(o.r||0)-b*.6),o.ch);
  if(o.trou){var t=o.trou;s.holes.push(ps3Rect(T,t.w+2*b,t.d+2*b,(t.r||0)+b*.6,t.ch,new T.Path()))}
  var g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,o.h-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:o.bs||1,curveSegments:o.cs||5,steps:1});
  g.rotateX(-Math.PI/2);g.translate(0,b,0);return g;
}
// Plusieurs géométries en une (un seul dessin) : chacune déjà placée.
function ps3Fusion(T,L){
  var P=[], N=[], U=[];
  L.forEach(function(g){if(g.index)g=g.toNonIndexed();var p=g.attributes.position.array, n=g.attributes.normal.array, u=g.attributes.uv&&g.attributes.uv.array;
    for(var i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(var j=0;j<p.length/3*2;j++)U.push(u?u[j]:0)});
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  return g;
}
function ps3Pose(g,x,y,z,rx,ry,rz){if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x||0,y||0,z||0);return g}
// Des traits plats dans le plan z (leur normale +z), largeur lw, bouts carrés : [x1, y1, x2, y2].
function ps3Traits(T,S,lw,z){
  var P=[], N=[], U=[];
  S.forEach(function(s){var dx=s[2]-s[0], dy=s[3]-s[1], L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, nx=-uy*lw/2, ny=ux*lw/2, ex=ux*lw/2, ey=uy*lw/2;
    var a=[s[0]-ex+nx,s[1]-ey+ny], b=[s[2]+ex+nx,s[3]+ey+ny], c=[s[2]+ex-nx,s[3]+ey-ny], d=[s[0]-ex-nx,s[1]-ey-ny];
    [a,d,c,a,c,b].forEach(function(p){P.push(p[0],p[1],z);N.push(0,0,1);U.push(0,0)})});
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  return g;
}
// Un objet répété (rivets, clous, coins) : [x, y, z, rx, ry, rz, échelle].
function ps3Inst(T,geo,mat,L,par){
  var m=new T.InstancedMesh(geo,mat,L.length), o=new T.Object3D();m.frustumCulled=false;
  L.forEach(function(p,i){o.position.set(p[0],p[1],p[2]);o.rotation.set(p[3]||0,p[4]||0,p[5]||0);o.scale.setScalar(p[6]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  m.instanceMatrix.needsUpdate=true;par.add(m);return m;
}
function ps3Mesh(g,m,par,x,y,z){var o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);par.add(o);return o}
/* Le labyrinthe classique (sept circuits, le chemin 3-2-1-4-7-6-5 puis le centre : celui du socle, ps3LabyTracer) dessiné sur des
   rectangles emboîtés — l'entrée en bas, au milieu ; le centre (le Minotaure) assez grand pour l'écusson. Chaque point d'un mur : le
   rayon venu du centre sous l'angle donné, depuis le bas. Rend des traits [x1, y1, x2, y2]. */
function ps3LabyRect(SX,SY,px,py,a){
  var D=Math.PI*2, X=function(k){return SX-k*px}, Y=function(k){return SY-k*py};
  var pt=function(k,t){var dx=Math.sin(t), dy=-Math.cos(t), s=Math.min(Math.abs(dx)>1e-6?X(k)/Math.abs(dx):1e9,Math.abs(dy)>1e-6?Y(k)/Math.abs(dy):1e9);return [dx*s,dy*s]};
  var S=[], arc=function(k,a1,a2){var c=Math.atan2(X(k),Y(k)), L=[a1];[c,Math.PI-c,Math.PI+c,D-c].forEach(function(q){if(q>a1&&q<a2)L.push(q)});L.push(a2);
    for(var i=0;i<L.length-1;i++){var p=pt(k,L[i]), q=pt(k,L[i+1]);S.push([p[0],p[1],q[0],q[1]])}};
  [[0,a,D],[1,2*a,D-a],[2,a,D-2*a],[3,0,D-a],[4,a,D],[5,2*a,D-a],[6,a,D-2*a],[7,0,D-a]].forEach(function(m){arc(m[0],m[1],m[2])});
  [[0,0,7],[a,0,2],[a,4,6],[D-a,1,3],[D-a,5,7]].forEach(function(q){var p=pt(q[1],q[0]), r=pt(q[2],q[0]);S.push([p[0],p[1],r[0],r[1]])});
  return S;
}

/* ── Le coffre en volume : le corps et son puits de lumière, le couvercle qui tourne autour de sa charnière (à l'arrière), puis la
   forme de chaque coffre (ps3Malle, ps3Tresor, ps3Midas, ps3Caisse). Les filets lumineux ont leur matière (éteinte au départ, à la
   couleur col) : l'ouverture les allume battement après battement ; la vitrine et les portraits les posent au repos (ps3FiletRepos).
   Mêmes pièces animées qu'avant : cof, piv, filet, fond (le fond du puits), fuite (la lumière qui fuit par la fente) ; yF, la fente. */
function ps3Coffre(T,M,col){
  var X=null, mat=function(o){return new T.MeshStandardMaterial(o)};
  var filet=new T.MeshBasicMaterial({color:col.clone().multiplyScalar(0),toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
  var K={T:T,M:M,mat:mat,filet:filet,cof:new T.Group(),piv:new T.Group(),tex:[]};
  K.piv.position.set(0,M.Hb,-M.D/2);K.cof.add(K.piv);
  try{X=K.X=ps3TexCof(M)}catch(e){console.error('pass 3d, matières :',e)}
  ({malle:ps3Malle,tresor:ps3Tresor,midas:ps3Midas,caisse:ps3Caisse}[M.forme]||ps3Malle)(K);
  var env=null;try{env=ps3EnvCoffre()}catch(e){}
  K.cof.traverse(function(o){if((o.isMesh||o.isInstancedMesh)&&o.material&&o.material.isMeshStandardMaterial){if(env&&!o.material.envMap)o.material.envMap=env;o.castShadow=true;o.receiveShadow=true}});
  return {cof:K.cof,piv:K.piv,filet:filet,fond:K.fond,fuite:K.fuite,yF:M.Hb,tex:K.tex,mat:M.mat+(X?'':' (sans textures)')};
}
function ps3TexCof(M){
  var X={metal:ps3TexMetal()};
  if(M.forme==='malle'){X.toile=ps3TexToile();X.cuir=ps3TexCuir([30,26,25])}
  else if(M.forme==='tresor'){X.marbre=ps3TexMarbre(false);X.marbreN=ps3TexMarbre(true);X.brosse=ps3TexBrosse();X.frise=ps3TexFrise();X.cotes=ps3TexCotes();
    X.dedicace=ps3TexDedicace();X.dallage=ps3TexDallage(M.W-.26,M.D-.26);X.toit=ps3TexToit();X.volute=ps3TexVolute();X.vantail=ps3TexVantail();X.piece=ps3Tx('pieceFronton',function(){var t=ps3Delta(256);return t&&t.isTexture?t:null})}
  else if(M.forme==='midas'){X.main=ps3TexMain()}
  else X.brosse=ps3TexBrosse();
  return X;
}
// Les filets au repos : la vitrine (vit) et les portraits, à la couleur de la plus haute rareté du coffre (col).
function ps3FiletRepos(K,M,col,vit){K.filet.color.copy(col).multiplyScalar(vit?M.lueurV:M.lueurP)}
/* Le corps ouvert (le dessus du corps est un puits : sa doublure vue de l'intérieur, son fond qui s'allume) et sa fente : w, d,
   l'ouverture ; prof, la profondeur ; le bord (le haut des parois) entre l'ouverture et le dehors (wo, do, ro). */
function ps3Puits(K,w,d,prof,doubl,bord,wo,dO,ro){
  var T=K.T, M=K.M, y=M.Hb;
  var dm=doubl.clone();dm.side=T.BackSide;var dl=doubl.clone();dl.polygonOffset=true;dl.polygonOffsetFactor=-1;dl.polygonOffsetUnits=-4;
  var dd=ps3Mesh(new T.BoxGeometry(w,prof,d),dm,K.cof,0,y-prof/2);
  if(bord){var s=ps3Rect(T,wo,dO,ro||0,false);s.holes.push(ps3Rect(T,w,d,0,false,new T.Path()));
    var gb=new T.ShapeGeometry(s,6);gb.rotateX(-Math.PI/2);ps3UvNormale(gb,1);ps3Mesh(gb,bord,K.cof,0,y-.001)}
  // le fond (il s'allume quand le couvercle s'ouvre) et la fente : un cadre fin au bord de l'ouverture, que l'on ne voit que par
  // l'interstice quand le couvercle se soulève (la lumière qui fuit)
  K.fond=ps3Mesh(new T.PlaneGeometry(w*.98,d*.98),new T.MeshBasicMaterial({color:0x000000,toneMapped:false}),K.cof,0,y-prof+.006);K.fond.rotation.x=-Math.PI/2;
  var e=.05, f=[[w,e,0,d/2-e/2],[w,e,0,-d/2+e/2],[e,d,w/2-e/2,0],[e,d,-w/2+e/2,0]].map(function(q){return ps3Pose(new T.BoxGeometry(q[0],.03,q[1]),q[2],y+.013,q[3])});
  K.fuite=ps3Mesh(ps3Fusion(T,f),new T.MeshBasicMaterial({color:0x000000,toneMapped:false}),K.cof);
  // le dessous du couvercle (la doublure), éclairé par le dedans quand il s'ouvre
  var ds=ps3Mesh(new T.PlaneGeometry(w,d),dl,K.piv,0,-.004,M.D/2);ds.rotation.x=Math.PI/2;
  return dd;
}

/* 1. Le coffre d'Hermès : une malle de voyage. La toile monogrammée (ton pierre, le monogramme en bronze sombre), des bordures de cuir
   noir sur chaque arête et deux lattes autour du corps, des coins et des clous de bronze, la poignée de cuir sur le couvercle, deux
   poignées sur les côtés, deux fermoirs et la serrure (sa lumière : le trou de la clé). */
function ps3Malle(K){
  var T=K.T, M=K.M, X=K.X, W=M.W, D=M.D, Hb=M.Hb, hL=M.hL, mat=K.mat, cof=K.cof, piv=K.piv;
  var toile=mat({color:X?0xffffff:0xBCAE92,map:X&&X.toile.map,roughnessMap:X&&X.toile.data,bumpMap:X&&X.toile.data,bumpScale:.0035,roughness:.86,metalness:0,envMapIntensity:.45});
  var cuir=mat({color:X?0xffffff:0x1e1a19,map:X&&X.cuir.map,roughnessMap:X&&X.cuir.data,bumpMap:X&&X.cuir.data,bumpScale:.003,roughness:.62,metalness:0,envMapIntensity:.55});
  var bronze=mat({color:0xB98A55,roughness:.3,metalness:1,envMapIntensity:1.05,roughnessMap:X&&X.metal.data,bumpMap:X&&X.metal.data,bumpScale:.0012});
  var doubl=mat({color:0x090605,roughness:.9,metalness:0,envMapIntensity:.12});
  // le corps (le dessus est le puits) et le couvercle, en toile
  ps3Mesh(ps3Ouvert(ps3UvBoite(ps3Rb(T,W,Hb,D,.02,1),1.2,.13,.31)),toile,cof,0,Hb/2);
  ps3Puits(K,W-.16,D-.16,.46,doubl,cuir,W-.04,D-.04);
  ps3Mesh(ps3UvBoite(ps3Rb(T,W,hL,D,.02,1),1.2,.13,.05),toile,piv,0,hL/2,D/2);
  // les bordures de cuir (chaque arête du corps et du couvercle, deux lattes autour du corps, deux sur le couvercle) : une géométrie
  var t=.09, p=.012;
  // les douze arêtes d'une boîte (largeur W, hauteur h, profondeur D, de y = 0 à h, décalée de z0) : un rebord de cuir carré qui dépasse
  // de p de chaque face
  var aretes=function(h,z0,L){var a=t/2-p;
    [a,h-a].forEach(function(y){[D/2-a,-D/2+a].forEach(function(z){L.push(ps3Pose(ps3Rb(T,W+2*p,t,t,.02,1),0,y,z+z0))});
      [W/2-a,-W/2+a].forEach(function(x){L.push(ps3Pose(ps3Rb(T,t,t,D+2*p-.01,.02,1),x,y,z0))})});
    [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(s){L.push(ps3Pose(ps3Rb(T,t,h,t,.02,1),s[0]*(W/2-a),h/2,s[1]*(D/2-a)+z0))});
    return L};
  var Bo=aretes(Hb,0,[]);
  [.34,.7].forEach(function(y){[1,-1].forEach(function(s){Bo.push(ps3Pose(ps3Rb(T,W+.016,.075,.05,.015,1),0,y,s*(D/2-.017)));Bo.push(ps3Pose(ps3Rb(T,.05,.075,D+.016,.015,1),s*(W/2-.017),y,0))})});
  ps3Mesh(ps3UvBoite(ps3Fusion(T,Bo),2.2),cuir,cof);
  var Bl=aretes(hL,D/2,[]);
  [-.42,.42].forEach(function(z){Bl.push(ps3Pose(ps3Rb(T,W+.016,.075,.075,.015,1),0,hL-.025,D/2+z))});
  ps3Mesh(ps3UvBoite(ps3Fusion(T,Bl),2.2),cuir,piv);
  // les coins de bronze (huit au corps, huit au couvercle) et les clous
  var gc=ps3Rb(T,.17,.17,.17,.04,1), cc=function(h){var L=[];[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(s){[.06,h-.06].forEach(function(y){L.push([s[0]*(W/2-.06),y,s[1]*(D/2-.06)])})});return L};
  ps3Inst(T,gc,bronze,cc(Hb),cof);ps3Inst(T,gc,bronze,cc(hL).map(function(q){return [q[0],q[1],q[2]+D/2]}),piv);
  var gr=new T.SphereGeometry(.026,12,6,0,Math.PI*2,0,Math.PI/2);gr.rotateX(Math.PI/2);
  var R=[];[.34,.7].forEach(function(y){for(var i=-3;i<=3;i++){if(i===0)continue;R.push([i*.33,y,D/2+.006])}[-.4,0,.4].forEach(function(z){R.push([W/2+.006,y,z,0,Math.PI/2,0])})});
  [-1,1].forEach(function(s){[.2,.52,.86].forEach(function(y){R.push([s*(W/2-t/2+p),y,D/2+p-.002])})});
  ps3Inst(T,gr,bronze,R,cof);
  var Rl=[];[-.42,.42].forEach(function(z){for(var i=-3;i<=3;i++)if(i)Rl.push([i*.33,hL+.014,D/2+z,-Math.PI/2,0,0])});ps3Inst(T,gr,bronze,Rl,piv);
  // la poignée de cuir du couvercle et ses deux attaches de bronze ; les poignées des côtés
  var ca=new T.CatmullRomCurve3([new T.Vector3(-.34,0,0),new T.Vector3(-.28,.1,0),new T.Vector3(0,.135,0),new T.Vector3(.28,.1,0),new T.Vector3(.34,0,0)]);
  var gp=new T.TubeGeometry(ca,28,.034,8,false);gp.scale(1,1,1.7);ps3Mesh(gp,cuir,piv,0,hL+.03,D/2);
  [-.34,.34].forEach(function(x){ps3Mesh(ps3Rb(T,.13,.045,.15,.02,1),bronze,piv,x,hL+.02,D/2)});
  [-1,1].forEach(function(s){var cl=new T.CatmullRomCurve3([new T.Vector3(0,0,-.26),new T.Vector3(s*.07,-.02,-.2),new T.Vector3(s*.1,-.06,0),new T.Vector3(s*.07,-.02,.2),new T.Vector3(0,0,.26)]);
    var g=new T.TubeGeometry(cl,20,.03,8,false);g.scale(1,1.6,1);ps3Mesh(g,cuir,cof,s*(W/2+.02),.52,0);
    [-.26,.26].forEach(function(z){ps3Mesh(ps3Rb(T,.04,.12,.11,.015,1),bronze,cof,s*(W/2+.02),.52,z)})});
  // les fermoirs (une plaque au corps, sa languette au couvercle) et la serrure : sa plaque, le trou de la clé (lumineux), le moraillon
  [-.68,.68].forEach(function(x){ps3Mesh(ps3Rb(T,.17,.19,.05,.02,1),bronze,cof,x,Hb-.11,D/2+.03);ps3Mesh(ps3Rb(T,.12,.15,.045,.02,1),bronze,piv,x,.06,D+.03);
    ps3Mesh(new T.CylinderGeometry(.022,.022,.03,14),bronze,cof,x,Hb-.13,D/2+.064).rotation.x=Math.PI/2});
  ps3Mesh(ps3Rb(T,.3,.3,.05,.025,1),bronze,cof,0,Hb-.19,D/2+.03);
  ps3Mesh(new T.CircleGeometry(.032,24),K.filet,cof,0,Hb-.17,D/2+.057);ps3Mesh(new T.PlaneGeometry(.022,.07),K.filet,cof,0,Hb-.215,D/2+.057);
  ps3Mesh(ps3Rb(T,.16,.17,.05,.02,1),bronze,piv,0,.07,D+.03);
}

/* 2. Le coffre de Ploutos : le Trésor de Ploutos (9 novembre 2026 : « on dirait une valise… inspire-toi de la mythologie grecque et du
   trading »). Ploutos, le dieu de la richesse, celui de la corne d'abondance ; un petit temple-trésor, comme ceux de Delphes où les cités
   déposaient leurs richesses ; le marbre et l'argent. Le socle et ses trois degrés (le premier de marbre noir, son bandeau des cotes ;
   le dallage du stylobate et sa grecque), quatre colonnes ioniques d'argent poli aux angles (les fûts cannelés, les volutes niellées),
   la cella de marbre noir et sa porte d'argent niellé (la lumière passe entre ses vantaux et sous elle, le trou de la serrure),
   l'architrave et sa dédicace gravée, la frise d'argent niellée de bougies qui montent ; le toit est le couvercle (il pivote au bord
   arrière de la corniche) : la corniche, le toit d'argent à rangs de tuiles, la faîtière, les frontons de marbre et, dans le tympan de
   marbre noir, la corne d'abondance d'argent d'où débordent des pièces de Mint’or, les acrotères en palmettes ; dessous, un velours
   noir. Le haut du corps (l'architrave et la frise) est le bord du puits. */
// Les UV d'une plaque (ps3Plaque) : u de u0 à u1 sur sa largeur w, v sur sa hauteur h — une plaque longue garde son dessin.
function ps3UvPlan(g,w,h,u0,u1){var P=g.attributes.position, U=g.attributes.uv;for(var i=0;i<P.count;i++)U.setXY(i,u0+(P.getX(i)/w+.5)*(u1-u0),P.getY(i)/h+.5);U.needsUpdate=true;return g}
// Une palmette d'argent (un acrotère), à plat face à +z : n lobes arrondis en éventail (le plus haut au milieu) sur un pied
// court ; h sa hauteur, ep son épaisseur (la géométrie est à sa taille : la boîte d'un objet instancié ne compte que la géométrie).
function ps3Palmette(T,n,h,ep){
  var s=new T.Shape(), c=.2, A0=Math.PI*.9, A1=Math.PI*.1, dl=(A0-A1)/(n-1)/2, rn=.4;
  var pt=function(a,r){return [Math.cos(a)*r,c+Math.sin(a)*r]}, R=function(a){return .5+.3*Math.pow(Math.sin(a),4)};
  s.moveTo(-.1,0);var q=pt(A0+dl,rn);s.lineTo(q[0],q[1]);
  for(var i=0;i<n;i++){var a=A0-2*dl*i, c1=pt(a+dl*1.05,R(a)*1.24), c2=pt(a-dl*1.05,R(a)*1.24), e=pt(a-dl,rn);s.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],e[0],e[1])}
  s.lineTo(.1,0);s.lineTo(-.1,0);
  var g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:n>4?4:2});g.translate(0,0,-.5);g.scale(h,h,ep);return g;
}
function ps3Tresor(K){
  var T=K.T, M=K.M, X=K.X, W=M.W, D=M.D, Hb=M.Hb, mat=K.mat, cof=K.cof, piv=K.piv;
  var Wa=2.3, Da=1.54, Wl=Wa+.12, Dl=Da+.12, g=.075, hp=.34, e=.045, wo=1.51, dO=.79, yS=.25, ya=Hb-.21, yf=Hb-.14, yc=ya-.08, cx=1, cz=.62;
  var marbre=mat({color:X?0xffffff:0xE6E4DF,map:X&&X.marbre.map,roughnessMap:X&&X.marbre.data,bumpMap:X&&X.marbre.data,bumpScale:.0012,roughness:X?1:.3,metalness:0,envMapIntensity:.6});
  var noir=mat({color:X?0xffffff:0x141416,map:X&&X.marbreN.map,roughnessMap:X&&X.marbreN.data,roughness:X?1:.2,metalness:0,envMapIntensity:.75});
  var poli=mat({color:0xE4E7EC,roughness:.15,metalness:1,envMapIntensity:1.35});
  var brosse=mat({color:0xD3D7DD,roughness:.4,metalness:.72,envMapIntensity:1.5,roughnessMap:X&&X.brosse.data,bumpMap:X&&X.brosse.data,bumpScale:.0006});
  var niel=function(t,b){return mat({color:0xffffff,map:t,bumpMap:b?t:null,bumpScale:b||0,roughness:.4,metalness:.72,envMapIntensity:1.5})};
  var orM=mat({color:0xE7C25A,roughness:.22,metalness:1,envMapIntensity:1.2});
  var doubl=mat({color:0x060607,roughness:.9,metalness:0,envMapIntensity:.1});
  var uv=function(g,k){return ps3UvNormale(g,k||.55)}, V2=function(L){return L.map(function(p){return new T.Vector2(p[0],p[1])})};
  var anneau=function(w,d,h,y,z,tw,td){return ps3Pose(ps3Bloc(T,{w:w,d:d,h:h,b:.003,trou:{w:tw,d:td}}),0,y,z||0)};
  /* Le corps : le premier degré en marbre noir (le bandeau des cotes), deux degrés de marbre blanc, l'architrave et la frise (deux
     anneaux de marbre blanc autour de l'ouverture du puits), la cella de marbre noir en retrait des colonnes ; des filets d'argent poli
     au bord des degrés et sous la frise. */
  ps3Mesh(uv(ps3Bloc(T,{w:W,d:D,h:.13,b:.012}),.9),noir,cof);
  ps3Mesh(uv(ps3Fusion(T,[ps3Pose(ps3Bloc(T,{w:W-.12,d:D-.12,h:.06,b:.01}),0,.13,0),ps3Pose(ps3Bloc(T,{w:W-.24,d:D-.24,h:.06,b:.01}),0,.19,0),
    ps3Pose(ps3Bloc(T,{w:Wa,d:Da,h:yf-ya,b:.006,trou:{w:wo,d:dO}}),0,ya,0),ps3Pose(ps3Bloc(T,{w:Wa-.04,d:Da-.04,h:Hb-yf,b:.004,trou:{w:wo,d:dO}}),0,yf,0)])),marbre,cof);
  ps3Mesh(uv(ps3Bloc(T,{w:1.6,d:.88,h:ya-yS,b:.006,trou:{w:1.53,d:.81}}),1.1),noir,cof,0,yS);
  ps3Mesh(ps3Fusion(T,[anneau(W+.008,D+.008,.014,.116,0,W-.14,D-.14),anneau(W-.234,D-.234,.012,.238,0,W-.36,D-.36),anneau(Wa+.006,Da+.006,.014,yf-.007,0,wo,dO)]),poli,cof);
  // le puits (sa doublure sombre, son fond qui s'allume, la fente) : l'ouverture de l'architrave et de la frise ; le couvercle (le toit)
  // a sa charnière au bord arrière de la corniche
  piv.position.set(0,Hb,-Dl/2);
  // le dessous du toit : un velours noir, mat et sans reflet — grand et plat, une doublure éclairée par la sphère et le dedans y faisait,
  // toit ouvert, un écran violet derrière la sphère (la doublure du puits sous le toit prend ce velours, une plaque le pose partout)
  var velours=new T.MeshBasicMaterial({color:0x040405,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}), n0=piv.children.length;
  var K2={T:T,M:Object.assign({},M,{D:Dl}),cof:cof,piv:piv};ps3Puits(K2,wo+.01,dO+.01,.42,doubl,null);K.fond=K2.fond;K.fuite=K2.fuite;
  piv.children.slice(n0).forEach(function(o){if(o.material)o.material.dispose();o.material=velours});
  ps3Mesh(new T.PlaneGeometry(Wl-.02,Dl-.02),velours,piv,0,-.003,Dl/2).rotation.x=Math.PI/2;
  // les colonnes d'argent poli (une géométrie, quatre fois) : la plinthe, la base attique, le fût cannelé (vingt cannelures, l'entasis),
  // le chapiteau ionique (l'échine, le coussinet, l'abaque) ; les volutes niellées sur le devant et le dos de chaque chapiteau
  var Lc=[], pl=new T.BoxGeometry(.25,.025,.25);pl.translate(0,yS+.0125,0);Lc.push(pl);
  var ba=new T.LatheGeometry(V2([[.118,0],[.12,.008],[.112,.018],[.094,.022],[.088,.03],[.092,.036],[.096,.04],[.088,.047],[.076,.05]]),24);ba.translate(0,yS+.025,0);Lc.push(ba);
  var y0=yS+.075, h=yc-y0, fu=new T.CylinderGeometry(.064,.074,h,80,3,true), P=fu.attributes.position;
  for(var i=0;i<P.count;i++){var x=P.getX(i), z=P.getZ(i), s=((Math.atan2(x,z)/(Math.PI*2)*20)%1+1)%1, k=(1-.09*Math.pow(Math.sin(Math.PI*s),.7))*(1+.03*Math.sin(Math.PI*(P.getY(i)/h+.5)));P.setX(i,x*k);P.setZ(i,z*k)}
  fu.computeVertexNormals();fu.translate(0,y0+h/2,0);Lc.push(fu);
  var ca=new T.LatheGeometry(V2([[.064,0],[.072,.004],[.072,.009],[.066,.012],[.07,.016],[.092,.027],[.106,.04],[.11,.05]]),24);ca.translate(0,yc,0);Lc.push(ca);
  Lc.push(ps3Pose(ps3Rb(T,.27,.03,.19,.012,1),0,yc+.05,0));
  var ab=new T.BoxGeometry(.25,.02,.23);ab.translate(0,yc+.07,0);Lc.push(ab);
  var Cols=[[cx,0,cz],[-cx,0,cz],[cx,0,-cz],[-cx,0,-cz]], gC=ps3Fusion(T,Lc);gC.scale(1.15,1,1.15);ps3Inst(T,gC,poli,Cols,cof);
  var gv=new T.CylinderGeometry(.046,.046,.014,16), Lv=[];gv.rotateX(Math.PI/2);
  Cols.forEach(function(c){[-1,1].forEach(function(sx){[-1,1].forEach(function(sz){Lv.push([c[0]+sx*.12,yc+.034,c[2]+sz*.115,0,sz<0?Math.PI:0,0])})})});
  ps3Inst(T,gv,X?niel(X.volute,0):poli,Lv,cof);
  if(X){
    // la frise d'argent niellée : quatre plaques (le dessin des bougies se poursuit d'une face à l'autre)
    var fr=niel(X.frise,.0018), wf=Wa-.05, hf=.12, df=Da-.05, yF=(yf+Hb)/2+.003;
    [[0,Da/2-.02,0,wf,0,1],[0,-Da/2+.02,Math.PI,wf,0,1],[Wa/2-.02,0,Math.PI/2,df,.05,.05+df/wf],[-Wa/2+.02,0,-Math.PI/2,df,.3,.3+df/wf]].forEach(function(q){
      var o=ps3Mesh(ps3UvPlan(ps3Plaque(T,q[3],hf,.016,0,false,.003),q[3],hf,q[4],q[5]),fr,cof,q[0],yF,q[1]);o.rotation.y=q[2]});
    // le bandeau des cotes sur le premier degré (le devant et les côtés) : des lettres d'argent incrustées dans le marbre noir
    var co=mat({color:0xffffff,map:X.cotes.map,roughnessMap:X.cotes.data,metalnessMap:X.cotes.data,bumpMap:X.cotes.data,bumpScale:.0008,roughness:1,metalness:1,envMapIntensity:1.1});
    if(!(PS3.tx&&PS3.tx.cotes===X.cotes))K.tex.push(X.cotes.map,X.cotes.data);
    var wc=W-.16, dc=D-.16;
    [[0,D/2,0,wc,0,1],[W/2,0,Math.PI/2,dc,.3,.3+dc/wc],[-W/2,0,-Math.PI/2,dc,.05,.05+dc/wc]].forEach(function(q){
      var o=ps3Mesh(ps3UvPlan(ps3Plaque(T,q[3],.075,.004,0,false,.0015),q[3],.075,q[4],q[5]),co,cof,q[0],.058,q[1]);o.rotation.y=q[2]});
    // le dallage du stylobate : sa grecque de marbre noir incrustée
    var da=mat({color:0xffffff,map:X.dallage,alphaTest:.5,roughness:.25,metalness:0,envMapIntensity:.6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
    ps3Mesh(new T.PlaneGeometry(W-.26,D-.26),da,cof,0,yS+.0006).rotation.x=-Math.PI/2;
    // la dédicace de l'architrave
    var de=mat({map:X.dedicace,transparent:true,depthWrite:false,roughness:.55,metalness:0,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
    ps3Mesh(new T.PlaneGeometry(1.2,.066),de,cof,0,(ya+yf)/2-.002,Da/2+.0015)}
  // la porte du trésor (sur la cella) : le chambranle, deux vantaux d'argent niellé et leurs clous, deux anneaux, la serrure ; la lumière
  // entre les vantaux, sous la porte et par le trou de la serrure (les filets)
  var zc=.44, hd=.57, yD=yS+hd/2;
  ps3Mesh(ps3Fusion(T,[ps3Pose(new T.BoxGeometry(.05,hd+.03,.03),-.255,yS+(hd+.03)/2,zc+.015),ps3Pose(new T.BoxGeometry(.05,hd+.03,.03),.255,yS+(hd+.03)/2,zc+.015),
    ps3Pose(ps3Rb(T,.66,.06,.044,.01,1),0,yS+hd+.03,zc+.022),ps3Pose(new T.BoxGeometry(.6,.012,.02),0,yS+hd+.066,zc+.012)]),brosse,cof);
  var va=X?niel(X.vantail,.001):brosse;
  [-1,1].forEach(function(s){ps3Mesh(ps3UvPlan(ps3Plaque(T,.226,hd,.018,0,false,.004),.226,hd,s<0?0:1,s<0?1:0),va,cof,s*.1145,yD,zc)});
  var gk=new T.SphereGeometry(.0095,8,3,0,Math.PI*2,0,Math.PI/2), Lk=[];gk.rotateX(Math.PI/2);
  [-1,1].forEach(function(s){[-.095,.095].forEach(function(dx){[.262,.011,-.011,-.262].forEach(function(dy){Lk.push([s*.1145+dx,yD+dy,zc+.018])})})});
  ps3Inst(T,gk,poli,Lk,cof);
  [-1,1].forEach(function(s){ps3Mesh(new T.TorusGeometry(.026,.0055,6,18),poli,cof,s*.035,yD+.02,zc+.03);ps3Mesh(new T.CylinderGeometry(.012,.012,.01,12),poli,cof,s*.035,yD+.046,zc+.022).rotation.x=Math.PI/2});
  ps3Mesh(ps3Rb(T,.05,.075,.008,.004,1),poli,cof,.06,yD-.085,zc+.022);
  ps3Mesh(new T.CircleGeometry(.008,16),K.filet,cof,.06,yD-.077,zc+.0265);ps3Mesh(new T.PlaneGeometry(.005,.02),K.filet,cof,.06,yD-.09,zc+.0265);
  ps3Mesh(new T.PlaneGeometry(.006,hd-.012),K.filet,cof,0,yD,zc+.0186);
  ps3Mesh(new T.PlaneGeometry(.45,.006),K.filet,cof,0,yS+.004,zc+.019);
  // les charnières du toit, à l'arrière
  [-.72,.72].forEach(function(x){ps3Mesh(new T.CylinderGeometry(.026,.026,.22,14),poli,cof,x,Hb,-Dl/2-.012).rotation.z=Math.PI/2});
  /* Le toit (le couvercle) : la corniche et son filet d'argent, le toit d'argent à rangs de tuiles gravés entre deux frontons de marbre
     (leurs rampants en saillie, le tympan de marbre noir en retrait), les tuiles de couvrement, la faîtière et les acrotères d'argent. */
  var ta=hp/(Wl/2), al=Math.atan(ta), cs=Math.cos(al), fw=.062, yb=.032, Wo=Wl/2+.014, ho=Wo*ta, xi=(yb+fw/cs)/ta-Wl/2, yt=hp-fw/cs;
  var toit=mat({color:X?0xE2E5EA:0xC6CAD0,map:X&&X.toit,roughness:.4,metalness:.75,envMapIntensity:1.5,roughnessMap:X&&X.brosse.data,bumpMap:X&&X.toit,bumpScale:.0012});
  var tr=new T.Shape();tr.moveTo(-Wl/2,0);tr.lineTo(Wl/2,0);tr.lineTo(0,hp);tr.lineTo(-Wl/2,0);
  var pr=new T.ExtrudeGeometry(tr,{depth:Dl-2*e-.004,bevelEnabled:false});pr.translate(0,g,e+.002);ps3Mesh(uv(pr,1.2),toit,piv);
  var ra=new T.Shape();ra.moveTo(-Wo,0);ra.lineTo(Wo,0);ra.lineTo(0,ho);ra.lineTo(-Wo,0);
  var ht=new T.Path();ht.moveTo(xi,yb);ht.lineTo(-xi,yb);ht.lineTo(0,yt);ht.lineTo(xi,yb);ra.holes.push(ht);
  var gr=new T.ExtrudeGeometry(ra,{depth:e+.014,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1});
  ps3Mesh(uv(ps3Fusion(T,[ps3Pose(ps3Bloc(T,{w:Wl,d:Dl,h:g,b:.012}),0,0,Dl/2),gr.clone().translate(0,g,Dl-e+.005),gr.translate(0,g,-.019)])),marbre,piv);
  var ty=new T.Shape();ty.moveTo(xi,yb);ty.lineTo(-xi,yb);ty.lineTo(0,yt);ty.lineTo(xi,yb);
  var gt=new T.ShapeGeometry(ty);ps3UvNormale(gt,1.4);
  ps3Mesh(gt,noir,piv,0,g,Dl-e-.001);ps3Mesh(gt.clone(),noir,piv,0,g,e+.001).rotation.y=Math.PI;
  // les tuiles de couvrement (des nervures qui descendent du faîte), la faîtière, le filet de la corniche,
  // les acrotères (une palmette au faîte, devant et derrière, une petite à chaque angle)
  var Ls=Math.hypot(Wl/2,hp)-.03, Lr=[], La=[];
  for(var zr=.09;zr<Dl-e-.05;zr+=.13)[-1,1].forEach(function(s){
    Lr.push([s*(Wl/4+Math.sin(al)*.007),g+hp/2+cs*.007,zr,0,0,-s*al])});
  ps3Inst(T,ps3Rb(T,Ls,.02,.03,.009,1),mat({color:0xD2D6DC,roughness:.3,metalness:1,envMapIntensity:1.45}),Lr,piv);
  var pa=ps3Palmette(T,5,.14,.02), pc=ps3Palmette(T,5,.12,.018);
  ps3Mesh(ps3Fusion(T,[ps3Rb(T,.07,.036,Dl-2*e+.012,.012,1).translate(0,g+hp+.004,Dl/2),anneau(Wl+.006,Dl+.006,.014,0,Dl/2,Wl-.2,Dl-.2),
    pa.clone().translate(0,g+hp+.014,Dl+.004),pa.translate(0,g+hp+.014,.006),
    pc.clone().rotateY(Math.PI/4).translate(Wl/2-.07,g+.004,Dl-.02),pc.clone().rotateY(-Math.PI/4).translate(-Wl/2+.07,g+.004,Dl-.02),pc.clone().rotateY(Math.PI*.75).translate(Wl/2-.07,g+.004,.04),pc.rotateY(-Math.PI*.75).translate(-Wl/2+.07,g+.004,.04)]),mat({color:0xE2E5EA,roughness:.5,metalness:1,envMapIntensity:2.2}),piv);
  /* Le tympan : la corne d'abondance d'argent en relief (la pointe enroulée à gauche, six côtes torses, une bague et la bouche cerclées
     d'or), et les pièces de Mint’or qui en débordent, roulent sur la corniche et s'y amassent (la face de la pièce : ps3Delta). */
  var zT=Dl-e, cb=new T.CatmullRomCurve3(V2([[-.565,.172],[-.612,.157],[-.607,.128],[-.565,.118],[-.47,.124],[-.355,.13],[-.225,.137],[-.1,.153],[.005,.18],[.075,.212],[.125,.248]]).map(function(p){return new T.Vector3(p.x,p.y,0)}));
  var nS=56, nR=24, gc=new T.TubeGeometry(cb,nS,1,nR,false), Q=gc.attributes.position, rr=function(u){return .008+.064*Math.pow(u,1.5)};
  for(var a=0;a<=nS;a++){var u=a/nS, q=cb.getPointAt(u), r=rr(u);
    for(var b=0;b<=nR;b++){var n=a*(nR+1)+b, cote=1+.16*Math.pow(.5+.5*Math.cos(Math.PI*2*(b/nR*6+u*3.2)),2);
      Q.setXYZ(n,q.x+(Q.getX(n)-q.x)*r*cote,q.y+(Q.getY(n)-q.y)*r*cote,r*.42+(Q.getZ(n)-q.z)*r*cote*.8)}}
  gc.computeVertexNormals();ps3Mesh(gc,mat({color:0xE6E9EE,roughness:.42,metalness:1,envMapIntensity:2.4}),piv,0,0,zT);
  var bague=function(u,ep){var q=cb.getPointAt(u), t=cb.getTangentAt(u), o=ps3Mesh(new T.TorusGeometry(rr(u)*1.1,ep,6,26),orM,piv,q.x,q.y,zT+rr(u)*.42);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),t);o.scale.set(1,1,.8);return o};
  bague(1,.009);bague(.78,.006);
  var qm=cb.getPointAt(1), tg=cb.getTangentAt(1);
  ps3Mesh(new T.CircleGeometry(rr(1)*1.02,22),doubl,piv,qm.x-tg.x*.006,qm.y-tg.y*.006,zT+rr(1)*.42).quaternion.setFromUnitVectors(new T.Vector3(0,0,1),tg);
  var rC=.034, gp=new T.CylinderGeometry(rC,rC,.011,18);gp.rotateX(Math.PI/2);
  var Pc=[[.13,.25,.075,.5,.6,.3],[.105,.226,.08,-.2,-.5,1.9],[.2,.25,.05,.3,.5,.2],[.26,.235,.046,-.4,.3,1.1],[.31,.21,.042,.2,-.5,2],[.355,.18,.038,-.3,.6,.4],[.4,.152,.034,.5,-.2,2.6],[.44,.13,.044,-.8,.3,1.2],
    [.48,.126,.03,-1.05,.2,.3],[.54,.123,.044,-1.15,-.3,1.4],[.6,.121,.03,-1.2,.25,2.2],[.66,.119,.042,-1.1,-.2,.9],[.71,.116,.03,-1.25,.1,3],
    [.515,.152,.02,-.5,.4,1.7],[.575,.147,.014,-.6,-.4,.5],[.63,.141,.016,-.45,.5,2.8],[.05,.133,.076,-.9,.3,1.2],[-.04,.128,.07,-1.1,-.2,2.4],[-.13,.124,.062,-1.15,.3,.6]].map(function(p){return [p[0],p[1],zT+p[2],p[3],p[4],p[5]]});
  ps3Inst(T,gp,orM,Pc,piv);
  if(X&&X.piece){var gf=new T.CircleGeometry(rC*.96,18);gf.translate(0,0,.0062);ps3Inst(T,gf,mat({color:0xffffff,map:X.piece,roughness:.3,metalness:.9,envMapIntensity:1.1}),Pc,piv)}
}

/* 3. Le coffre de Midas : une mallette rigide noire laquée que l'or gagne. L'empreinte d'une main sur le devant ; à partir d'elle, la
   moitié du coffre devenue or martelé, la frontière en veines (ps3MatMidas : un masque calculé dans l'espace du coffre, continu d'une
   face à l'autre, du corps au couvercle) ; la poignée, les fermoirs et les charnières en or. */
var PS3_GLSL_BRUIT='float ps3h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'
  +'float ps3n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);'
  +'return mix(mix(mix(ps3h(i),ps3h(i+vec3(1.,0.,0.)),f.x),mix(ps3h(i+vec3(0.,1.,0.)),ps3h(i+vec3(1.,1.,0.)),f.x),f.y),'
  +'mix(mix(ps3h(i+vec3(0.,0.,1.)),ps3h(i+vec3(1.,0.,1.)),f.x),mix(ps3h(i+vec3(0.,1.,1.)),ps3h(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}'
  +'float ps3fbm(vec3 p){return ps3n(p)*.55+ps3n(p*2.03+7.1)*.3+ps3n(p*4.1+3.3)*.15;}';
var PS3_MIDAS_MAIN=[-.3,.5];
function ps3MatMidas(T,X,o){
  var m=new (T.MeshPhysicalMaterial||T.MeshStandardMaterial)({color:0xffffff,metalness:1,roughness:1,clearcoat:.85,clearcoatRoughness:.07,envMapIntensity:1.1,
    roughnessMap:X&&X.metal.data,bumpMap:X&&X.metal.data,bumpScale:.0016});
  m.onBeforeCompile=function(sh){
    sh.uniforms.uO={value:o};sh.uniforms.uMain={value:new T.Vector3(PS3_MIDAS_MAIN[0],PS3_MIDAS_MAIN[1],.75)};
    sh.vertexShader='varying vec3 vMp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvMp=position;');
    sh.fragmentShader='uniform vec3 uO;uniform vec3 uMain;varying vec3 vMp;float bumpK=1.;\n'+PS3_GLSL_BRUIT+'\n'+sh.fragmentShader
      .replace('#include <bumpmap_pars_fragment>',T.ShaderChunk.bumpmap_pars_fragment.replace(/bumpScale \*/g,'bumpScale * bumpK *'))
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'
        +'vec3 pm=vMp+uO;float dh=length((pm-uMain)*vec3(1.,.9,2.2));'
        +'float fr=pm.x+.02+(ps3n(pm*1.4+vec3(2.,5.,1.))-.5)*.34+(ps3n(pm*4.2)-.5)*.07+.5*exp(-dh*dh*5.);'
        +'float mo=smoothstep(-.008,.008,fr);'
        // les veines : des fêlures d'or d'épaisseur constante (la distance à la ligne où le bruit vaut ½, par sa pente), autour de
        // la frontière et de la main
        +'vec3 pv=pm*2.6+vec3(4.1,1.7,2.3);float f0=ps3fbm(pv);'
        +'vec3 gv=vec3(ps3fbm(pv+vec3(.02,0.,0.))-f0,ps3fbm(pv+vec3(0.,.02,0.))-f0,ps3fbm(pv+vec3(0.,0.,.02))-f0)*130.;'
        +'float dv=abs(f0-.5)/max(length(gv),.001);float pr=exp(-dh*dh*1.6);'
        +'float ve=smoothstep(.0105,.0045,dv)*max(smoothstep(-.7,-.02,fr),pr);'
        +'mo=max(mo,ve);'
        +'diffuseColor.rgb=mix(vec3(.012,.012,.014),vec3(.9,.7,.31),mo);'
        +'metalnessFactor=mo;roughnessFactor=mix(.13,roughnessFactor*.34,mo);bumpK=mo;');
  };
  return m;
}
function ps3Midas(K){
  var T=K.T, M=K.M, X=K.X, W=M.W, D=M.D, Hb=M.Hb, hL=M.hL, cof=K.cof, piv=K.piv, r=.13;
  var or=K.mat({color:0xE2B04C,roughness:.22,metalness:1,envMapIntensity:1.15,roughnessMap:X&&X.metal.data,bumpMap:X&&X.metal.data,bumpScale:.0016});
  var doubl=K.mat({color:0x0a0203,roughness:.95,metalness:0,envMapIntensity:.1});
  var laqueC=ps3MatMidas(T,X,new T.Vector3(0,Hb/2,0)), laqueL=ps3MatMidas(T,X,new T.Vector3(0,Hb,-D/2));
  ps3Mesh(ps3Ouvert(ps3UvBoite(ps3Rb(T,W,Hb,D,r,3),2.2)),laqueC,cof,0,Hb/2);
  ps3Puits(K,W-.48,D-.48,.42,doubl,ps3MatMidas(T,X,new T.Vector3(0,Hb,0)),W-2*r,D-2*r);
  var gl=ps3UvBoite(ps3Rb(T,W,hL,D,r,3),2.2);gl.translate(0,hL/2,D/2);ps3Mesh(gl,laqueL,piv);
  // l'empreinte de la main, en or, sur le devant (l'or part d'elle)
  if(X){var mn=K.mat({color:0x050506,roughness:.1,metalness:0,map:X.main.map,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
    var mm=K.mat({color:0xF2C963,roughness:.3,metalness:1,envMapIntensity:1.4,map:X.main.map,alphaTest:.5,roughnessMap:X.metal.data,bumpMap:X.main.bump,bumpScale:.016,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
    var h0=ps3Mesh(new T.PlaneGeometry(.56,.56),mn,cof,PS3_MIDAS_MAIN[0],PS3_MIDAS_MAIN[1]+.004,D/2+.002);h0.rotation.z=-.16;
    var h=ps3Mesh(new T.PlaneGeometry(.5,.5),mm,cof,PS3_MIDAS_MAIN[0],PS3_MIDAS_MAIN[1],D/2+.003);h.rotation.z=-.16}
  // la poignée d'or sur le couvercle, les fermoirs et les charnières
  var ca=new T.CatmullRomCurve3([new T.Vector3(-.38,0,0),new T.Vector3(-.32,.13,0),new T.Vector3(0,.17,0),new T.Vector3(.32,.13,0),new T.Vector3(.38,0,0)]);
  var gp=new T.TubeGeometry(ca,30,.042,12,false);gp.scale(1,1,1.25);ps3Mesh(gp,or,piv,0,hL-.01,D/2);
  [-.38,.38].forEach(function(x){ps3Mesh(ps3Rb(T,.16,.06,.18,.025,1),or,piv,x,hL-.005,D/2)});
  [-.74,.74].forEach(function(x){ps3Mesh(ps3Rb(T,.2,.22,.06,.03,2),or,cof,x,Hb-.12,D/2+.006);ps3Mesh(ps3Rb(T,.14,.16,.05,.025,2),or,piv,x,.07,D+.004)});
  ps3Mesh(ps3Rb(T,.14,.1,.05,.02,1),or,cof,0,Hb-.09,D/2+.006);
  ps3Mesh(new T.CircleGeometry(.024,20),K.filet,cof,0,Hb-.09,D/2+.033);
  [-.7,.7].forEach(function(x){var c=ps3Mesh(new T.CylinderGeometry(.045,.045,.4,18),or,cof,x,Hb,-D/2-.02);c.rotation.z=Math.PI/2});
}

/* 4. Le coffre du Minotaure (l'an 3000) : une caisse blindée à facettes en titane noir. Le devant : une plaque où le labyrinthe gravé
   s'allume en filets de lumière autour de l'écusson MINOTOR (le centre du labyrinthe : le Minotaure) cerclé d'or ; deux verrous à
   boulons d'or ; des filets aux arêtes coupées ; une jupe de blindage ; sur le couvercle, deux plaques et une visière de lumière ; deux
   cornes d'obsidienne intégrées, baguées d'or. */
function ps3Caisse(K){
  var T=K.T, M=K.M, X=K.X, W=M.W, D=M.D, Hb=M.Hb, hL=M.hL, mat=K.mat, cof=K.cof, piv=K.piv, c=.2;
  var tit=mat({color:0x26282d,roughness:.42,metalness:.92,envMapIntensity:.95,roughnessMap:X&&X.brosse.data,bumpMap:X&&X.brosse.data,bumpScale:.0012});
  var blinde=mat({color:0x232429,roughness:.34,metalness:.92,envMapIntensity:1,roughnessMap:X&&X.brosse.data});
  var acier=mat({color:0x4a4c53,roughness:.28,metalness:1,envMapIntensity:1.05,roughnessMap:X&&X.brosse.data});
  var or=mat({color:0xD9A441,roughness:.2,metalness:1,envMapIntensity:1.2,roughnessMap:X&&X.metal.data,bumpMap:X&&X.metal.data,bumpScale:.0012});
  var noir=new T.MeshBasicMaterial({color:0x030304,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
  var doubl=mat({color:0x050506,roughness:.85,metalness:.2,envMapIntensity:.15});
  var verre=T.MeshPhysicalMaterial?new T.MeshPhysicalMaterial({color:0x050507,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1}):mat({color:0x050507,roughness:.12,metalness:.2});
  // le corps : un anneau à facettes (les arêtes verticales coupées, les arêtes du haut et du bas biseautées), son fond, le puits
  var gC=ps3Bloc(T,{w:W,d:D,r:c,ch:true,h:Hb,b:.05,trou:{w:W-.28,d:D-.28,r:c-.1,ch:true}});ps3UvNormale(gC,1.2);ps3Mesh(gC,tit,cof);
  var dd=ps3Mesh(new T.PlaneGeometry(W-.3,D-.3),doubl,cof,0,Hb-.46);dd.rotation.x=-Math.PI/2;
  K.fond=ps3Mesh(new T.PlaneGeometry(W-.34,D-.34),new T.MeshBasicMaterial({color:0x000000,toneMapped:false}),cof,0,Hb-.454);K.fond.rotation.x=-Math.PI/2;
  var ws=W-.28, ds=D-.28, e=.05, f=[[ws,e,0,ds/2-e/2],[ws,e,0,-ds/2+e/2],[e,ds,ws/2-e/2,0],[e,ds,-ws/2+e/2,0]].map(function(q){return ps3Pose(new T.BoxGeometry(q[0],.03,q[1]),q[2],Hb+.013,q[3])});
  K.fuite=ps3Mesh(ps3Fusion(T,f),new T.MeshBasicMaterial({color:0x000000,toneMapped:false}),cof);
  // le couvercle : un bloc à facettes (le haut biseauté large), son dessous
  var gL=ps3Bloc(T,{w:W,d:D,r:c,ch:true,h:hL,b:.15});ps3UvNormale(gL,1.2);gL.translate(0,0,D/2);ps3Mesh(gL,tit,piv);
  var dl=doubl.clone();dl.polygonOffset=true;dl.polygonOffsetFactor=-1;dl.polygonOffsetUnits=-4;
  var ds2=ps3Mesh(new T.PlaneGeometry(W-.3,D-.3),dl,piv,0,-.004,D/2);ds2.rotation.x=Math.PI/2;
  // le devant : la plaque du labyrinthe, ses sillons sombres et ses filets de lumière, l'écusson cerclé d'or au centre
  var yC=.61, SX=.84, SY=.43, Lb=ps3LabyRect(SX,SY,(SX-.6)/7,(SY-.2)/7,.3);
  ps3Mesh(ps3Plaque(T,1.86,.98,.05,.07,true,.018),blinde,cof,0,yC,D/2);
  var zP=D/2+.05;
  ps3Mesh(ps3Traits(T,Lb,.03,.001),noir,cof,0,yC,zP);
  ps3Mesh(ps3Traits(T,Lb,.015,.003),K.filet,cof,0,yC,zP);
  ps3Mesh(ps3Plaque(T,1.12,.36,.035,.06,true,.012),or,cof,0,yC,zP);
  ps3Mesh(ps3Plaque(T,1.02,.27,.03,.045,true,.01),verre,cof,0,yC,zP+.035);
  var te=ps3TexEcusson();if(!(PS3.tx&&PS3.tx.ecusson===te))K.tex.push(te);
  var em=new T.MeshBasicMaterial({map:te,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});em.color=K.filet.color;
  ps3Mesh(new T.PlaneGeometry(.98,.245),em,cof,0,yC,zP+.067);
  var gb=new T.CylinderGeometry(.022,.022,.02,6);gb.rotateX(Math.PI/2);
  ps3Inst(T,gb,or,[[-.86,yC+.42,zP+.008],[.86,yC+.42,zP+.008],[-.86,yC-.42,zP+.008],[.86,yC-.42,zP+.008]],cof);
  // la jupe de blindage et ses aérations, les verrous (et leurs boulons d'or), les filets des arêtes coupées
  ps3Mesh(ps3Plaque(T,W-.36,.14,.05,.05,true,.016),blinde,cof,0,.08,D/2);
  var Av=[];for(var i=-5;i<=5;i++)Av.push(ps3Pose(new T.PlaneGeometry(.11,.028),i*.2,.08,D/2+.051));ps3Mesh(ps3Fusion(T,Av),noir,cof);
  [-1,1].forEach(function(s){var x=s*1.03;
    ps3Mesh(ps3Plaque(T,.17,.26,.07,.03,true,.015),acier,cof,x,Hb-.15,D/2);ps3Mesh(ps3Plaque(T,.15,.18,.07,.03,true,.015),acier,piv,x,.1,D);
    [Hb-.08,Hb-.22].forEach(function(y){var b=ps3Mesh(new T.CylinderGeometry(.026,.026,.03,6),or,cof,x,y,D/2+.083);b.rotation.x=Math.PI/2});
    var lu=ps3Mesh(new T.BoxGeometry(.028,Hb-.3,.006),K.filet,cof,s*(W/2-c/2+.004),Hb/2,D/2-c/2+.004);lu.rotation.y=s*Math.PI/4;
    // les côtés : une plaque, une poignée d'acier
    var pc=ps3Mesh(ps3Plaque(T,D-.6,.62,.045,.06,true,.015),blinde,cof,s*W/2,.55,0);pc.rotation.y=s*Math.PI/2;
    var cp=new T.CatmullRomCurve3([new T.Vector3(0,0,-.28),new T.Vector3(s*.1,0,-.24),new T.Vector3(s*.12,0,0),new T.Vector3(s*.1,0,.24),new T.Vector3(0,0,.28)]);
    ps3Mesh(new T.TubeGeometry(cp,16,.03,6,false),acier,cof,s*(W/2+.045),.68,0)});
  // le couvercle : la visière de lumière sur son devant, deux plaques sur le dessus et la rainure de lumière entre elles
  ps3Mesh(ps3Plaque(T,W-.5,.2,.04,.04,true,.012),blinde,piv,0,hL*.46,D);
  ps3Mesh(new T.PlaneGeometry(W-.7,.016),K.filet,piv,0,hL*.46,D+.042);
  [-1,1].forEach(function(s){var pl=ps3Mesh(ps3Plaque(T,.86,D-.4,.04,.08,true,.014),blinde,piv,s*.55,hL,D/2);pl.rotation.x=-Math.PI/2;
    var rl=ps3Mesh(new T.BoxGeometry(.012,.004,D-.62),K.filet,piv,s*.86,hL+.041,D/2)});
  ps3Mesh(new T.BoxGeometry(.018,.006,D-.5),K.filet,piv,0,hL+.003,D/2);
  // les cornes : d'obsidienne polie, intégrées au couvercle, baguées d'or à leur naissance
  var obs=T.MeshPhysicalMaterial?new T.MeshPhysicalMaterial({color:0x040405,roughness:.32,metalness:0,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.2}):mat({color:0x040405,roughness:.2});
  [-1,1].forEach(function(s){
    var cb=new T.CatmullRomCurve3([new T.Vector3(s*1.1,hL-.12,D/2),new T.Vector3(s*1.37,hL+.05,D/2+.08),new T.Vector3(s*1.52,hL+.35,D/2+.14),new T.Vector3(s*1.45,hL+.64,D/2+.08),new T.Vector3(s*1.25,hL+.8,D/2-.02)]);
    var n=48, rs=12, g=new T.TubeGeometry(cb,n,.15,rs,false), P=g.attributes.position;
    for(var i=0;i<=n;i++){var q=cb.getPointAt(i/n), k=1-.92*Math.pow(i/n,1.15);for(var j=0;j<=rs;j++){var a=i*(rs+1)+j;P.setXYZ(a,q.x+(P.getX(a)-q.x)*k,q.y+(P.getY(a)-q.y)*k,q.z+(P.getZ(a)-q.z)*k)}}
    g.computeVertexNormals();ps3Mesh(g,obs,piv);
    [.07,.13].forEach(function(u){var q=cb.getPointAt(u), tg=cb.getTangentAt(u), k=1-.92*Math.pow(u,1.15), a=ps3Mesh(new T.CylinderGeometry(.158*k,.158*k,.035,20),or,piv,q.x,q.y,q.z);
      a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tg)});
  });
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
  S.filet=K.filet;S.cof=K.cof;S.fond=K.fond;S.fuite=K.fuite;S.piv=K.piv;S.yF=K.yF||1.2;sc.add(K.cof);(K.tex||[]).forEach(function(x){S.tex.push(x)});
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
  // La pièce des Mint’or d'un doublon (la pièce du Labyrinthe : la tête du Minotaure, la tranche striée) et sa lueur.
  if(doublon){var Pd=ps3PieceDelta({leger:leger});S.piece=Pd.g;Pd.tex.forEach(function(x){S.tex.push(x)});S.piece.visible=false;sc.add(S.piece);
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
    var y0=S.yF-.2, ys=y0+(S.relY-y0)*e+.05*Math.sin(t*3.2)*e, xs=S.relX*e, ks=1+imp*.6;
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
    if(ux>=.2){var a1=ps3Clamp((ux-.2)/.62), sp=.44*ps3Ressort(Math.min(1,(ux-.2)/.18)), ep=ps3Lisse(a1), yP=S.relY+(.47-S.relY)*ep, hop=0;
      if(a1>=1){var ub=ux-.82;hop=.07*Math.abs(Math.sin(Math.min(1,ub/.22)*Math.PI))*Math.max(0,1-ub/.22)}
      S.piece.visible=true;S.piece.position.set(S.relX*(1-ep),yP+hop,1.15*ep);S.piece.rotation.set(-.07*ep,Math.PI*6*(1-Math.pow(1-a1,3))-.3*ep,0);S.piece.scale.setScalar(sp);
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
  var L=S.mots, P=S.ph, att=t>=P.C[0]&&t<tOuv, ouvert=t>=tOuv&&t<Math.min(fin3,S.doublon?P.X[0]+.3:P.H[0]+.15), u=t-tOuv, fente=new THREE.Vector3(0,S.yF+.02+S.cof.position.y,0);
  for(var i=0;i<L.n;i++){
    var g=L.G[i];
    if(!att&&!ouvert){L.A[i]=0;g.etat=g.etat===1?0:g.etat;continue}
    if(att){
      if(g.etat!==1){var a=Math.random()*Math.PI*2, rr=2.6+Math.random()*2.2;g.p.set(Math.cos(a)*rr,.3+Math.random()*2.6,Math.sin(a)*rr*.8);g.vie=0;g.dur=1+Math.random()*1.2;g.etat=1}
      g.vie+=dt;var dx=fente.x-g.p.x, dz=fente.z-g.p.z;
      g.p.x+=(dx*1.6-dz*1.9)*dt;g.p.z+=(dz*1.6+dx*1.9)*dt;g.p.y+=(fente.y-g.p.y)*1.4*dt;
      var d=Math.hypot(dx,dz);L.A[i]=Math.min(1,g.vie*2)*.55;if(d<.35||g.vie>g.dur)g.etat=0;
    }else{
      if(g.etat!==2&&g.etat!==3){var a2=Math.random()*Math.PI*2, f=Math.random();g.p.set(Math.cos(a2)*.6*f,S.yF+.05,Math.sin(a2)*.45*f);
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
var PS3_PORTRAIT_CLE='ps3-portrait-v4-';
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
  var d=null;try{d=sessionStorage.getItem(ps3PortraitCle(t))}catch(e){}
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
    // les portraits de Ploutos (son bandeau des cotes) et du Minotaure (son écusson) attendent la police gravée (quelques secondes au plus)
    if((t==='argent'||t==='minotaure')&&!ps3Police()&&(PS3.pAtt=(PS3.pAtt||0)+1)<30){manque.push(t);ps3Repos(etape);return}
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
// douche, un contre-jour froid, un appoint de face — le métal brille (les coffres ont en plus leur studio, ps3EnvCoffre).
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
/* La pièce des Mint’or en volume : → {g, tex}. L'avers regarde +z ; rayon 1 environ, 0,18 d'épaisseur au centre. o.leger : une
   géométrie et des textures plus légères (le téléphone, le rendu logiciel, ou beaucoup de pièces à la fois). */
function ps3PieceDelta(o){
  o=o||{};
  // léger : les textures de 512 (sauf si celles de 1024 sont déjà dessinées — le portrait de la piste : rien à refaire)
  var T=THREE, leger=!!o.leger||(typeof ps3Logiciel==='function'&&ps3Logiciel()), N=leger&&!PS3_MINT.t1024?512:1024;
  var X=ps3MintTex(N), Gd=ps3MintGeo(X.F,leger), geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(Gd.pos,3));geo.setAttribute('normal',new T.BufferAttribute(Gd.nor,3));
  geo.setAttribute('uv',new T.BufferAttribute(Gd.uv,2));geo.setAttribute('uv2',new T.BufferAttribute(Gd.uv,2));
  geo.setIndex(new T.BufferAttribute(Gd.idx,1));Gd.grp.forEach(function(g,k){geo.addGroup(g[0],g[1],k)});
  geo.computeBoundingSphere();
  var env=null;try{env=ps3MintEnv()}catch(e){}
  var face=function(m){return new T.MeshStandardMaterial({map:m.col,normalMap:m.nrm,roughnessMap:m.orm,metalnessMap:m.orm,aoMap:m.orm,aoMapIntensity:.85,
    roughness:1,metalness:1,envMap:env,envMapIntensity:1.15})};
  var tr=new T.MeshStandardMaterial({map:X.tr.col,normalMap:X.tr.nrm,roughness:.3,metalness:1,envMap:env,envMapIntensity:1.1});
  X.tr.col.repeat.set(1,1);
  var m=new T.Mesh(geo,[face(X.av),tr,face(X.rv)]), g=new T.Group();g.add(m);
  return {g:g,tex:[X.av.col,X.av.orm,X.av.nrm,X.rv.col,X.rv.orm,X.rv.nrm,X.tr.col,X.tr.nrm]};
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
  else{var M=PS3_COF[t]||PS3_COF.bronze, col=new T.Color((PS_RARE[ps3Meilleure(t)]||PS_RARE.commun).c), K=ps3Coffre(T,M,col);ps3FiletRepos(K,M,col,false);obj=K.cof;tex=tex.concat(K.tex||[])}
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
  try{sessionStorage.setItem(ps3PortraitCle(t),d)}catch(e){}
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
  ps3FiletRepos(K,PS3_COF[t],col,true);
  if(!E.env)ps3SansEnv(K.cof);
  E.mat=K.mat;
  var piv=new T.Group();piv.add(K.cof);sc.add(piv);
  var tex=[ps3Ombre(sc,3.9,2.8)].concat(K.tex||[]);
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
