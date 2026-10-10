/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — le jeu (outils/monde/). Remplace le monde 3D d'autrefois avec le nouveau design :
   m3Ouvrir passe la main à mdOuvrir. Deux façons d'être dans le monde : marcher (troisième personne,
   ZQSD / WASD / flèches, Maj pour courir, Espace pour sauter, la souris pour regarder) et la vue du ciel
   (survoler l'archipel, choisir une île, y descendre). Aucun son (choix de l'utilisateur).
   ══════════════════════════════════════════════════════════════════════ */
var MD=null;
function mdCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function mdE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mdM(v){return typeof a2M==='function'?a2M(v):'$'+Math.round(v).toLocaleString('en-US')}
var MD_ICO={
  ciel:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',marche:'<circle cx="13" cy="4.5" r="2"/><path d="M10 21l2-6-2-3 1-5 4 3 3 1M8 12l2-5"/>',
  perso:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',joueurs:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.5a3 3 0 010 5M18 14c2 .8 3 2.8 3 6"/>',
  plein:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',fermer:'<path d="M6 6l12 12M18 6L6 18"/>',aide:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.6-2.5 2-2.5 3.5M12 17h.01"/>',
  salut:'<path d="M7 11V6a1.5 1.5 0 013 0v5M10 10V4.5a1.5 1.5 0 013 0V10M13 10V5.5a1.5 1.5 0 013 0V12M16 11V8a1.5 1.5 0 013 0v5c0 4-3 8-7 8s-6-2-7.5-5L3 13a1.5 1.5 0 012.5-1.5L7 13"/>',
  bravo:'<path d="M7 11v9H4.5A1.5 1.5 0 013 18.5v-6A1.5 1.5 0 014.5 11H7z"/><path d="M7 11l3.6-6.6A1.9 1.9 0 0114 5.6L13.4 10h5.1a2 2 0 012 2.4l-1.3 6.1A2 2 0 0117.2 20H7"/>',
  danse:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  cadenas:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  maison:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
};
function mdIco(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(MD_ICO[n]||'')+'</svg>'}

/* ── Ouvrir, fermer ── */
function mdOuvrir(focus){
  if(MD)mdFermer(true);
  var el=document.getElementById('md');
  if(!el){el=document.createElement('div');el.id='md';el.setAttribute('data-casse','non');document.body.appendChild(el)}
  el.className='md';
  el.innerHTML='<div class="md-charge"><div class="md-ch-logo" aria-hidden="true"></div><b>Le monde Minotor</b><span id="md-etape">Le monde se met en place…</span><i class="md-ch-barre"><u id="md-ch-p"></u></i></div>';
  document.documentElement.classList.add('md-actif');
  requestAnimationFrame(function(){el.classList.add('on')});
  var etape=function(t,p){var e=document.getElementById('md-etape');if(e)e.textContent=t;var b=document.getElementById('md-ch-p');if(b)b.style.width=p+'%'};
  etape('Le moteur du monde se met en marche…',12);
  (typeof m3Charger==='function'?m3Charger():Promise.reject()).then(function(){
    etape('Ton personnage s’habille…',32);
    // Le personnage du trader : son modèle, ses animations et ses textures (le monde l'attend 8 s au plus,
    // sinon il arrive dès qu'il est prêt et le bonhomme d'autrefois le remplace en attendant).
    var app=mdApparence(), sk=mdSkinChoisi();
    var pret=mdPersosCharger(app.corps).then(function(){mdPersoMats(app.corps,sk.p||{},app.teint);return mdPersoTexPrets()});
    return Promise.race([pret.catch(function(){}),new Promise(function(ok){setTimeout(ok,8000)})]);
  }).then(function(){
    if(document.getElementById('md')!==el)return;
    etape('Les îles sortent de la mer…',45);
    setTimeout(function(){
      if(document.getElementById('md')!==el)return;
      try{mdConstruire(el,focus,etape)}catch(e){console.error('monde:',e);mdErreur(el)}
    },50);
  }).catch(function(){mdErreur(el)});
}
function mdErreur(el){
  el.innerHTML='<div class="md-charge erreur"><b>Le monde n’a pas pu se charger</b><span>Le moteur 3D vient d’Internet : vérifie ta connexion, puis réessaie.</span>'
    +'<div class="md-ch-btns"><button type="button" class="md-btn" onclick="mdOuvrir()">Réessayer</button><button type="button" class="md-btn" onclick="mdFermer()">Revenir à l’empire</button></div></div>';
}
function mdFermer(vite){
  var S=MD;MD=null;
  if(S){
    cancelAnimationFrame(S.raf);
    S.off.forEach(function(f){try{f()}catch(_){}});
    try{if(typeof mdReseauStop==='function')mdReseauStop(S)}catch(_){}
    S.scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m.map)m.map.dispose();if(m.normalMap)m.normalMap.dispose();m.dispose()})});
    if(S.env)S.env.dispose();
    S.renderer.dispose();if(S.renderer.forceContextLoss)S.renderer.forceContextLoss();
    MD_MATS=null;MD_GEO=null;MD_GRAIN=null;
  }
  var el=document.getElementById('md');
  if(el){el.classList.remove('on');if(vite)el.remove();else setTimeout(function(){if(el.parentNode&&!el.classList.contains('on'))el.remove()},400)}
  document.documentElement.classList.remove('md-actif');
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
}

/* ── Construire le monde ── */
function mdFirmesMonde(){
  var F=[];
  try{F=(typeof cpfFirmes==='function'?cpfFirmes(true):[])}catch(_){}
  if(!F.length&&typeof CPF_DEPART!=='undefined')F=(CPF_DEPART.firmes||[]);
  return F.map(function(f){return {id:f.id,nom:f.nom,logo:f.logo||''}}).sort(function(a,b){return a.id<b.id?-1:1});
}
function mdConstruire(el,focus,etape){
  var T=THREE, data=getUserData()||{};
  var S={off:[],labels:[],cols:[],t:0,mode:'marche',cle:{},geste:null,gesteT:0,autres:{},el:el};
  MD=S;
  S.F=mdFaits(data);S.niv=mdNiveau(S.F);S.skin=mdSkinChoisi(S.F);S.app=mdApparence();
  S.W=mdPlanMonde(mdFirmesMonde());
  var W=S.W;
  // Les comptes du trader, sur l'île de leur firme.
  var D=(typeof mapxDonnees==='function')?mapxDonnees():{liste:[],terrs:{},payouts:[]};
  S.D=D;
  var A=data.accounts||{};
  D.liste.forEach(function(c){var a=A[c.cle]||{};c.live=c.phase==='funded'&&!!a.live;c.f=String(a.propFirm||'').trim()||((D.terrs[c.terr]||{}).nom||'')});
  var firmeDe=function(c){var f=null;try{f=typeof cpfPfTrouver==='function'?cpfPfTrouver(c.f||((D.terrs[c.terr]||{}).nom||'')):null}catch(_){}return f?f.id:null};
  S.places=mdPeupler(W,D,firmeDe);

  // Le rendu.
  var r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.78;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  S.renderer=r;
  var sc=new T.Scene();S.scene=sc;
  S.cam=new T.PerspectiveCamera(55,1,.25,5200);
  // Le ciel et le soleil.
  var soleil=new T.Vector3(), haut=34, azi=210;
  soleil.setFromSphericalCoords(1,T.MathUtils.degToRad(90-haut),T.MathUtils.degToRad(azi));
  S.soleil=soleil;
  if(T.Sky){
    var sky=new T.Sky();sky.scale.setScalar(9000);
    var u=sky.material.uniforms;u.turbidity.value=3.2;u.rayleigh.value=1.1;u.mieCoefficient.value=.003;u.mieDirectionalG.value=.86;u.sunPosition.value.copy(soleil);
    sc.add(sky);S.sky=sky;
  }else sc.background=new T.Color(0x9cc4dc);
  // Le reflet du ciel ne sert qu'à la mer (en lumière d'ambiance, il surexposait tout).
  if(S.sky){var pm=new T.PMREMGenerator(r);S.env=pm.fromScene(S.sky).texture;pm.dispose()}
  // … et aux personnages, en touche légère (le métal, l'or des couronnes et les yeux en ont besoin).
  if(S.env)mdPersosEnv(S.env);
  sc.fog=new T.Fog(0xb7cfdc,420,2600);
  var hemi=new T.HemisphereLight(0xd8e8f4,0x8a8676,.8);sc.add(hemi);
  var dl=new T.DirectionalLight(0xfff0d8,2.6);dl.position.copy(soleil).multiplyScalar(260);dl.castShadow=true;
  dl.shadow.mapSize.set(2048,2048);var sc2=dl.shadow.camera;sc2.left=-90;sc2.right=90;sc2.top=90;sc2.bottom=-90;sc2.near=10;sc2.far=700;dl.shadow.bias=-.0004;dl.shadow.normalBias=.4;
  sc.add(dl);sc.add(dl.target);S.dl=dl;
  etape('Le relief se dessine…',58);
  // La terre.
  [W.hub].concat(W.iles).forEach(function(il){sc.add(mdTerrainMesh(W,il))});
  // La mer.
  sc.add(mdMer(S));
  etape('Les maçons bâtissent la cité…',70);
  // Ce qui est bâti par tous : château de chaque île, temple, fontaine, réverbères, bancs, ponts, pontons.
  var C=new MdChantier(), bati=new T.Group();sc.add(bati);
  W.iles.forEach(function(il){
    var U=il.urb;C.poser(U.cx,U.placeH,U.cz,Math.atan2(Math.cos(il.vers),Math.sin(il.vers)));mdChateau(C);
    mdDrapeauLogo(S,il,U.cx,U.placeH,U.cz);
    mdReverberes(C,W,il);
  });
  // Le mémorial de chaque île où des comptes sont tombés, au bord de la place.
  (W.memoriaux||[]).forEach(function(m){var il=m.ile, U=il.urb, a=il.hub?Math.PI*.75:il.vers+Math.PI*.62, rr=il.hub?40:U.place-2.2;
    m.x=U.cx+Math.cos(a)*rr;m.z=U.cz+Math.sin(a)*rr;m.y=il.hub?U.placeH:mdHaut(W,m.x,m.z);C.poser(m.x,m.y,m.z,Math.atan2(U.cx-m.x,U.cz-m.z));mdMemorial(C)});
  C.poser(0,W.hub.urb.placeH,0,0);mdTemple(C);
  var fx=0,fz=26;C.poser(fx,W.hub.urb.placeH,fz,0);mdFontaine(C);
  mdReverberes(C,W,W.hub);
  for(var b=0;b<10;b++){var a=b/10*Math.PI*2+.3;C.poser(Math.cos(a)*30,W.hub.urb.placeH,Math.sin(a)*30,Math.atan2(-Math.cos(a),-Math.sin(a)));mdBanc(C)}
  C.base=null;W.tous.forEach(function(P){mdPont(C,W,P)});
  // Le port de la cité : pontons et navires à quai, entre deux ponts.
  S.ports=[];
  [0,1,2].forEach(function(k){
    var n=W.iles.length, a=-Math.PI/2+(k*4+.5)/n*Math.PI*2, r0=mdRayonCote(W.hub,a)-2;
    C.poser(Math.cos(a)*r0,0,Math.sin(a)*r0,Math.atan2(Math.cos(a),Math.sin(a)));mdPonton(C,26);
    S.ports.push({a:a,r:r0+26});
  });
  C.base=null;C.fusion(bati,true);
  S.cols=S.cols.concat(C.cols);
  etape('Tes comptes prennent place…',80);
  // Tes bâtiments, sur leurs parcelles.
  var mien=new T.Group();sc.add(mien);var CM=new MdChantier(), rnd=mdAlea(1234);
  S.batis=[];
  S.places.forEach(function(p){
    var c=p.c, e=mapxEtat(c,D.fin,true)||{k:'c-actif',nbP:0}, L=p.lot, k=e.k;
    var fxv=Math.cos(L.rot), fzv=Math.sin(L.rot);
    CM.poser(L.x,L.h,L.z,Math.atan2(fxv,fzv));
    if(k==='c-actif')mdMaison(CM,false,rnd);
    else if(k==='c-valide')mdMaison(CM,true,rnd);
    else if(k==='c-crame')mdRuine(CM,false,rnd);
    else if(k==='f-crame')mdRuine(CM,true,rnd);
    else if(c.live)mdTourLive(CM,e.nbP>0);
    else mdManoir(CM,e.nbP>0,false,rnd);
    var hh={'c-actif':9,'c-valide':9,'c-crame':4,'f-crame':6,'f-actif':15,'f-payout':15}[k]||12;
    S.batis.push({c:c,k:k,e:e,x:L.x,z:L.z,y:L.h+(c.live&&!/crame/.test(k)?29:hh),ile:p.ile});
  });
  CM.base=null;CM.fusion(mien,true);
  S.cols=S.cols.concat(CM.cols);
  // La végétation.
  S.cols=S.cols.concat(mdForet(sc,W,true));
  mdGrille(S);
  etape('Les navires hissent les voiles…',90);
  mdFlotte(S);
  // Le personnage.
  S.moi=mdPerso(S.skin,S.app);sc.add(S.moi);
  var dep=mdDepart(S,focus);S.p={x:dep.x,z:dep.z,y:mdSolMarche(W,dep.x,dep.z).y,ry:dep.ry,vy:0,v:0,sol:true};
  S.camYaw=dep.ry+Math.PI;S.camPitch=.32;S.camDist=7.5;S.camP=new T.Vector3();
  S.ciel={tx:0,tz:0,ty:0,d:820,yaw:.6,pitch:.95};
  // L'interface.
  el.innerHTML=mdInterfaceHTML(S);
  var cv=r.domElement;cv.className='md-cv';el.insertBefore(cv,el.firstChild);
  S.lab=el.querySelector('.md-labs');
  mdEtiquettes(S);
  mdBrancher(S);
  mdTaille();
  mdMinimapPrep(S);
  if(typeof mdReseauDemarrer==='function')try{mdReseauDemarrer(S)}catch(e){console.warn('monde réseau:',e)}
  var t0=performance.now();
  var boucle=function(t){if(MD!==S)return;var dt=Math.max(0,Math.min(.05,(t-t0)/1000));t0=Math.max(t0,t);S.t+=dt;mdFrame(S,dt);S.raf=requestAnimationFrame(boucle)};
  S.raf=requestAnimationFrame(boucle);
  mdBienvenue(S);
}
/* Arriver sur une île : au pied de son grand pont, sur la rue qui monte au château, face à lui. */
function mdArrivee(S,il){
  var P=S.W.ponts.find(function(p){return p.ile===il.id}), U=il.urb;
  var x=P?P.x1+P.ux*7:U.cx, z=P?P.z1+P.uz*7:U.cz;
  return {x:x,z:z,ry:Math.atan2(U.cx-x,U.cz-z)};
}
function mdDepart(S,focus){
  var W=S.W;
  if(focus&&focus.ile){var il=W.iles.find(function(i){return i.id===focus.ile});if(il)return mdArrivee(S,il)}
  // Devant la fontaine de la Cité du Trésor, face au temple.
  return {x:0,z:38,ry:Math.PI};
}

/* ── La terre : une grille par île, colorée selon l'altitude, la pente, les rues, la place et les parcelles. ── */
function mdTerrainMesh(W,il){
  // La grille couvre toute la pente sous-marine de l'île, là où sa côte s'avance le plus (la pente descend jusqu'à
  // 1,6 fois le rayon de la côte) : plus de bord carré qui coupait l'île sous l'eau.
  var fmax=1;for(var a=0;a<128;a++)fmax=Math.max(fmax,mdForme(il,a/128*Math.PI*2));
  var T=THREE, ext=Math.ceil(il.R*fmax*1.62+4), pas=il.hub?2.4:2, n=Math.ceil(ext*2/pas), pos=[], col=[], idx=[], uv=[], hs=[];
  var c=new T.Color(), cr=new T.Color(), lin=function(h){return new T.Color(h).convertSRGBToLinear()};
  var K={fond:lin(0x123A46),lagon:lin(0x5FA8A4),sableM:lin(0xBFA77A),sable:lin(0xE2D2A8),herbe:lin(0x6C9446),herbeF:lin(0x557E36),foret:lin(0x3E6630),roche:lin(0x8A8072),rocheF:lin(0x6E665C),neige:lin(0xEDEBE6),
    rue:lin(0x9E9384),rueF:lin(0x857B6E),place:lin(0xB5AB9A),terre:lin(0x8C7656)};
  for(var j=0;j<=n;j++)for(var i=0;i<=n;i++){
    // La hauteur de cette île seulement : là où deux îles se recouvrent, la plus haute passe devant (sans double surface).
    var x=il.x-ext+i*pas, z=il.z-ext+j*pas, h=mdHautIle(il,x,z);
    pos.push(x,h,z);uv.push(x/3,z/3);hs.push(h);
    var hn=h, nv=mdBruit(x*.11,z*.11)*.5+.5;
    if(hn<-2)c.copy(K.fond).lerp(K.lagon,mdLiss(-7,-1.5,hn));
    else if(hn<.5)c.copy(K.lagon).lerp(K.sableM,mdLiss(-2,.5,hn));
    else if(hn<1.6)c.copy(K.sableM).lerp(K.sable,mdLiss(.5,1.3,hn));
    else if(hn<2.6)c.copy(K.sable).lerp(K.herbe,mdLiss(1.6,2.6,hn));
    else{
      c.copy(K.herbe).lerp(K.herbeF,nv);
      if(hn>9)c.lerp(K.foret,mdLiss(9,15,hn)*.7);
      if(hn>17)c.lerp(K.roche,mdLiss(17,23,hn));
      if(hn>28)c.lerp(K.neige,mdLiss(28,34,hn));
    }
    // La ville : la place pavée, les rues, les parcelles en terre battue.
    var U=il.urb;
    if(U&&hn>.8){
      var dc=Math.hypot(x-U.cx,z-U.cz);
      if(dc<U.place)c.copy(K.place).lerp(K.rueF,mdBruit(x*.8,z*.8)*.25+.25);
      else{
        // Des bords doux : la rue se fond dans l'herbe sur un bon mètre, la parcelle aussi.
        var dr=mdDistRue(il,x,z), wr=mdLiss(3.8,1.6,dr+mdBruit(x*.5,z*.5)*.5);
        for(var q=0;q<U.lots.length;q++){var L=U.lots[q], dl=Math.hypot(x-L.x,z-L.z);if(dl<L.r+2.5){c.lerp(K.terre,mdLiss(L.r+2.5,L.r-1.5,dl)*.4);break}}
        if(wr>0)c.lerp(cr.copy(K.rue).lerp(K.rueF,mdBruit(x*.9,z*.9)*.35+.3),wr);
      }
    }
    col.push(c.r,c.g,c.b);
  }
  // Les carrés posés sur le fond de la mer ne servent à rien (le fond est un plan) : on ne les dessine pas.
  var fond=-13.9;
  for(var j2=0;j2<n;j2++)for(var i2=0;i2<n;i2++){var a=j2*(n+1)+i2,b=a+1,d=a+n+1,e=d+1;
    if(hs[a]<=fond&&hs[b]<=fond&&hs[d]<=fond&&hs[e]<=fond)continue;
    idx.push(a,d,b,b,d,e)}
  var g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  // Les pentes raides prennent la roche.
  var nn=g.attributes.normal, cl=g.attributes.color, pp=g.attributes.position, R=K.roche;
  for(var v=0;v<nn.count;v++){var pente=1-nn.getY(v);if(pp.getY(v)>2.8&&pente>.2){var f=Math.min(1,(pente-.2)/.25);cl.setXYZ(v,cl.getX(v)+(R.r-cl.getX(v))*f,cl.getY(v)+(R.g-cl.getY(v))*f,cl.getZ(v)+(R.b-cl.getZ(v))*f)}}
  var m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,map:mdGrain()}));
  m.receiveShadow=true;m.castShadow=false;
  return m;
}
/* Le grain du sol : une texture de bruit clair, répétée tous les 3 m (herbe, pavés, sable ne sont plus des aplats). */
var MD_GRAIN=null;
function mdGrain(){
  if(MD_GRAIN)return MD_GRAIN;
  var T=THREE, N=256, cv=document.createElement('canvas');cv.width=cv.height=N;var x=cv.getContext('2d'), im=x.createImageData(N,N);
  for(var j=0;j<N;j++)for(var i=0;i<N;i++){var v=.86+mdHash2(i*.731,j*.917)*.1+(mdBruit(i*.08,j*.08)*.5+.5)*.08, k=(j*N+i)*4, c=Math.round(Math.min(1,v)*255);im.data[k]=im.data[k+1]=im.data[k+2]=c;im.data[k+3]=255}
  x.putImageData(im,0,0);
  MD_GRAIN=new T.CanvasTexture(cv);MD_GRAIN.wrapS=MD_GRAIN.wrapT=T.RepeatWrapping;MD_GRAIN.anisotropy=4;
  return MD_GRAIN;
}
/* La mer : une grande nappe aux vaguelettes animées (texture de normales dessinée une fois), qui reflète le ciel. */
function mdMer(S){
  var T=THREE, N=256, cv=document.createElement('canvas');cv.width=cv.height=N;var x=cv.getContext('2d'), im=x.createImageData(N,N);
  for(var j=0;j<N;j++)for(var i=0;i<N;i++){
    var h=function(a,b){return Math.sin((a/N)*Math.PI*2*3+Math.sin((b/N)*Math.PI*2*2)*1.3)*.5+Math.sin((b/N)*Math.PI*2*5+(a/N)*Math.PI*2*2)*.3+Math.sin(((a+b)/N)*Math.PI*2*7)*.2};
    var dx=h(i+1,j)-h(i-1,j), dz=h(i,j+1)-h(i,j-1), k=(j*N+i)*4;
    im.data[k]=128+dx*90;im.data[k+1]=128+dz*90;im.data[k+2]=255;im.data[k+3]=255;
  }
  x.putImageData(im,0,0);
  var tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(220,220);
  var mat=new T.MeshStandardMaterial({color:0x17586B,roughness:.12,metalness:.15,normalMap:tex,normalScale:new T.Vector2(.55,.55),transparent:true,opacity:.8,envMapIntensity:1.1});
  if(S.env){mat.envMap=S.env;mat.envMapIntensity=.08}
  var m=new T.Mesh(new T.PlaneGeometry(9000,9000,1,1),mat);m.rotation.x=-Math.PI/2;m.position.y=0;m.receiveShadow=true;
  S.merTex=tex;
  var fond=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshStandardMaterial({color:new T.Color(0x123A46).convertSRGBToLinear(),roughness:1}));fond.rotation.x=-Math.PI/2;fond.position.y=-14.3;S.scene.add(fond);
  // L'écume au bord des îles : un anneau clair qui respire.
  return m;
}
/* Un réverbère tous les ~20 m le long des anneaux. */
function mdReverberes(C,W,il){
  var U=il.urb;if(!U)return;
  U.anneaux.forEach(function(rr,k){
    var n=Math.max(4,Math.floor(2*Math.PI*rr/22));
    for(var i=0;i<n;i++){
      var a=(i+.25)/n*Math.PI*2, x=U.cx+Math.cos(a)*(rr+2.9), z=U.cz+Math.sin(a)*(rr+2.9);
      var th=Math.atan2(z-il.z,x-il.x);if(Math.hypot(x-il.x,z-il.z)/mdRayonCote(il,th)>.9)continue;
      if(U.lots.some(function(L){return Math.hypot(x-L.x,z-L.z)<L.r+.6}))continue;
      if(U.radiales.some(function(b){var d=Math.abs(((a-b+Math.PI*3)%(Math.PI*2))-Math.PI);return d*rr<3}))continue;
      C.poser(x,mdHaut(W,x,z),z,Math.atan2(Math.cos(a),Math.sin(a))+Math.PI/2);mdReverbere(C);
    }
  });
}
/* Le drapeau de la firme au sommet de son château, avec son logo. */
function mdDrapeauLogo(S,il,x,y,z){
  var T=THREE;
  var mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,side:T.DoubleSide});
  if(il.logo){var tl=new T.TextureLoader();tl.setCrossOrigin('anonymous');tl.load(il.logo,function(t){t.encoding=T.sRGBEncoding;mat.map=t;mat.needsUpdate=true},undefined,function(){})}
  else mat.color.set(0x2B2E36);
  var g=new T.Group();
  var mat2=new T.MeshStandardMaterial({color:0x3A3A3E,metalness:.6,roughness:.4});
  var mat3=new T.Mesh(new T.CylinderGeometry(.12,.12,9,8),mat2);mat3.position.y=4.5;g.add(mat3);
  var d=new T.Mesh(new T.PlaneGeometry(4.2,4.2,8,1),mat);d.position.set(2.2,7.2,0);d.castShadow=true;g.add(d);
  g.position.set(x,y+.2+19+7,z);g.rotation.y=-il.vers+Math.PI/2;
  S.scene.add(g);(S.drapeaux=S.drapeaux||[]).push({m:d,base:d.geometry.attributes.position.array.slice()});
}
/* La flotte : les navires à quai et ceux qui croisent dans la mer intérieure — un navire d'or par payout récent. */
function mdFlotte(S){
  var T=THREE, flotte=new T.Group();S.scene.add(flotte);S.navires=[];
  S.ports.forEach(function(p,i){
    var n=mdNavire(flotte,.8,false), a=p.a, ox=Math.cos(a), oz=Math.sin(a), px=-oz, pz=ox;
    n.position.set(ox*(p.r-12)+px*6.5,.2,oz*(p.r-12)+pz*6.5);n.rotation.y=Math.atan2(ox,oz);
    S.navires.push({n:n,quai:true,ph:i});
  });
  var nb=Math.min(9,Math.max(3,(S.D.payouts||[]).length));
  for(var k=0;k<nb;k++){
    var or=k<(S.D.payouts||[]).length;
    var n2=mdNavire(flotte,or?1:.85,or), rr=MD_HUB_R+38+((k*37)%60), ph=k/nb*Math.PI*2, v=(k%2?1:-1)*(.012+(k%3)*.004);
    S.navires.push({n:n2,r:rr,ph:ph,v:v,or:or});
  }
}
/* La grille des obstacles (cercles), pour des collisions rapides. */
function mdGrille(S){
  var G={};S.grille=G;
  S.cols.forEach(function(o){var i0=Math.floor((o.x-o.r)/12),i1=Math.floor((o.x+o.r)/12),j0=Math.floor((o.z-o.r)/12),j1=Math.floor((o.z+o.r)/12);
    for(var i=i0;i<=i1;i++)for(var j=j0;j<=j1;j++)(G[i+','+j]=G[i+','+j]||[]).push(o)});
}
function mdObstacles(S,x,z){return S.grille[Math.floor(x/12)+','+Math.floor(z/12)]||[]}

/* ── L'interface ── */
function mdInterfaceHTML(S){
  var N=S.niv, sk=S.skin;
  var iles=S.W.iles.map(function(il,i){
    var nb=il.nbComptes||0;
    return '<button type="button" class="md-ile" onclick="mdAllerIle('+i+')">'+(typeof fLogo==='function'?fLogo(il.nom,'md-lg'):'')+'<span><b>'+mdE(il.nom)+'</b><em>'+(nb?nb+' bâtiment'+(nb>1?'s':''):'à conquérir')+'</em></span></button>';
  }).join('');
  return '<div class="md-labs"></div>'
    +'<div class="md-haut">'
      +'<div class="md-titre"><span class="md-sceau" aria-hidden="true"></span><div><b>Le monde Minotor</b><span id="md-zone">La Cité du Trésor</span></div></div>'
      +'<div class="md-actions">'
        +'<div class="md-rail" role="tablist"><button type="button" id="md-b-marche" class="on" onclick="mdMode(\'marche\')">'+mdIco('marche')+'<span>Marcher</span></button>'
          +'<button type="button" id="md-b-ciel" onclick="mdMode(\'ciel\')">'+mdIco('ciel')+'<span>Vue du ciel</span></button></div>'
        +'<button type="button" class="md-rond" id="md-b-joueurs" onclick="mdJoueursOuvrir()" data-tip="Les traders dans le monde">'+mdIco('joueurs')+'<i id="md-nb-j">1</i></button>'
        +'<button type="button" class="md-rond" onclick="mdAideBascule()" data-tip="Les commandes">'+mdIco('aide')+'</button>'
        +'<button type="button" class="md-rond" onclick="mdPlein()" data-tip="Plein écran">'+mdIco('plein')+'</button>'
        +'<button type="button" class="md-rond" onclick="mdFermer()" data-tip="Quitter le monde">'+mdIco('fermer')+'</button></div></div>'
    +'<button type="button" class="md-moi" onclick="mdSkinsOuvrir()" data-tip="Ton personnage et tes skins">'
      +'<span class="md-niv"><b>'+N.n+'</b><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="f"/><circle cx="20" cy="20" r="17" class="v" stroke-dasharray="'+(N.p*106.8).toFixed(1)+' 106.8" transform="rotate(-90 20 20)"/></svg></span>'
      +'<span class="md-moi-t"><b>'+mdE(mdPseudo())+'</b><em>Niveau '+N.n+' · '+mdE(sk.nom)+'</em></span>'+mdIco('perso')+'</button>'
    +'<div class="md-gestes" id="md-gestes"><button type="button" onclick="mdGeste(\'salut\')" data-tip="Saluer (1)">'+mdIco('salut')+'</button><button type="button" onclick="mdGeste(\'bravo\')" data-tip="Bravo (2)">'+mdIco('bravo')+'</button><button type="button" onclick="mdGeste(\'danse\')" data-tip="Danser (3)">'+mdIco('danse')+'</button></div>'
    +'<div class="md-invite" id="md-invite"></div>'
    +'<div class="md-mini"><canvas id="md-mini" width="220" height="220"></canvas></div>'
    +'<div class="md-iles" id="md-iles"><button type="button" class="md-ile tr" onclick="mdAllerTresor()"><span class="md-ile-or" aria-hidden="true"></span><span><b>La Cité du Trésor</b><em>'+mdM(S.D.payouts.reduce(function(s,p){return s+p.montant},0))+' de payouts</em></span></button>'+iles+'</div>'
    +'<div class="md-aide" id="md-aide"><b>Les commandes</b>'
      +'<div><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches · marcher</div><div><kbd>Maj</kbd> · courir</div><div><kbd>Espace</kbd> · sauter</div>'
      +'<div>Glisser · regarder autour · molette · rapprocher</div><div><kbd>E</kbd> · ouvrir le compte devant toi</div><div><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> · saluer, bravo, danser</div><div><kbd>C</kbd> · vue du ciel · <kbd>Échap</kbd> · quitter</div></div>'
    +'<div class="md-pad" id="md-pad"><i></i></div>'
    +'<div class="md-pan" id="md-pan"></div>';
}
function mdPseudo(){
  try{var d=getUserData()||{};var p=(d.social&&d.social.pseudo)||d.pseudo||((d.profile||{}).pseudo)||'';if(p)return p;var u=(window.fbAuth&&fbAuth.currentUser)||window.currentUser;return u&&u.displayName?u.displayName.split(' ')[0]:'Toi'}catch(_){return 'Toi'}
}
function mdBienvenue(S){
  var inv=document.getElementById('md-invite');if(!inv)return;
  inv.innerHTML='<b>Bienvenue dans la Cité du Trésor</b><span>Chaque île est une prop firm. Tes comptes y sont bâtis. Prends un pont pour aller les voir.</span>';
  inv.classList.add('on','info');
  setTimeout(function(){if(inv.classList.contains('info'))inv.classList.remove('on','info')},6500);
}

/* Les étiquettes : une couche HTML ; chaque image on les place, on cache celles qui se gênent (les plus
   importantes d'abord), celles derrière la caméra, trop loin ou masquées par le relief. */
function mdEtiquettes(S){
  var add=function(o){var e=document.createElement('div');e.className='md-lab '+(o.cls||'');e.innerHTML=o.html;S.lab.appendChild(e);o.el=e;o.vu=false;S.labels.push(o);return o};
  S.W.iles.forEach(function(il,i){
    var U=il.urb, nb=il.nbComptes||0;
    add({x:U.cx,y:U.placeH+38,z:U.cz,prio:3,dmax:2600,dmin:0,cls:'ile',html:'<b>'+mdE(il.nom)+'</b><em>'+(nb?nb+' bâtiment'+(nb>1?'s':'')+' à toi':'Terre à conquérir')+'</em>'});
  });
  add({x:0,y:46,z:0,prio:4,dmax:3000,cls:'ile tresor',html:'<b>La Cité du Trésor</b><em>'+mdM(S.D.payouts.reduce(function(s,p){return s+p.montant},0))+' de payouts dans ton trésor</em>'});
  (S.W.memoriaux||[]).forEach(function(m){add({x:m.x,y:m.y+7.6,z:m.z,prio:1,dmax:60,cls:'bat r memo',html:'<b>Le mémorial</b><em>'+m.n+' compte'+(m.n>1?'s':'')+' tombé'+(m.n>1?'s':'')+(m.deblaye?' · '+m.deblaye+' ruine'+(m.deblaye>1?'s':'')+' déblayée'+(m.deblaye>1?'s':''):'')+'</em>'})});
  var etat={'c-actif':['Challenge en cours',''],'c-valide':['Challenge validé','v'],'c-crame':['Cramé','r'],'f-actif':['Financé','v'],'f-payout':['Financé · payé','v'],'f-crame':['Cramé','r']};
  S.batis.forEach(function(b){
    var et=etat[b.k]||['',''];if(b.c.live&&!/crame/.test(b.k))et=['Live'+(b.e.nbP?' · payé':''),'li'];
    b.lab=add({x:b.x,y:b.y,z:b.z,prio:2,dmax:95,cls:'bat '+et[1],html:'<b>'+mdE(b.c.nom)+'</b><em>'+et[0]+(b.e.nbP?' · '+b.e.nbP+' payout'+(b.e.nbP>1?'s':''):'')+'</em>',bati:b});
  });
}
function mdEtiquettesFrame(S){
  var T=THREE, cam=S.cam, w=S.w, h=S.h, v=new T.Vector3(), boites=[], cp=cam.position;
  var L=S.labels.map(function(o){var d=Math.hypot(o.x-cp.x,o.y-cp.y,o.z-cp.z);return {o:o,d:d}}).sort(function(a,b){return b.o.prio-a.o.prio||a.d-b.d});
  L.forEach(function(q){
    var o=q.o, ok=q.d<=o.dmax&&q.d>=(o.dmin||0);
    if(S.mode==='ciel'&&o.cls.indexOf('bat')>=0)ok=ok&&q.d<260;
    if(ok){v.set(o.x,o.y,o.z).project(cam);ok=v.z<1&&v.x>-1.1&&v.x<1.1&&v.y>-1.1&&v.y<1.1}
    // Masquée par le relief ? On échantillonne le terrain le long du regard.
    if(ok&&o.cls.indexOf('joueur')<0&&q.d<900){
      for(var k=1;k<6;k++){var f=k/6, x=cp.x+(o.x-cp.x)*f, y=cp.y+(o.y-cp.y)*f, z=cp.z+(o.z-cp.z)*f;if(mdHaut(S.W,x,z)>y+1){ok=false;break}}
      // … ou par un mur : un obstacle traversé, plus bas que son toit, devant l'étiquette.
      if(ok){var Lr=Math.min(q.d,220), pasK=Math.max(4,Math.ceil(Lr/6));
        for(var k2=1;k2<pasK&&ok;k2++){var f2=k2/pasK*Lr/q.d;if(f2>.94)break;var x2=cp.x+(o.x-cp.x)*f2, y2=cp.y+(o.y-cp.y)*f2, z2=cp.z+(o.z-cp.z)*f2;
          var ob=mdObstacles(S,x2,z2);for(var m=0;m<ob.length;m++){var b=ob[m];if(b.r<1.5)continue;if(Math.hypot(x2-b.x,z2-b.z)<b.r*.85&&y2<mdHaut(S.W,b.x,b.z)+(b.h||10)){ok=false;break}}}}
    }
    if(ok){
      var sx=(v.x*.5+.5)*w, sy=(-v.y*.5+.5)*h, bw=o.bw||150, bh=o.bh||40, bx={x0:sx-bw/2,x1:sx+bw/2,y0:sy-bh,y1:sy};
      if(bx.y0<70||bx.y1>h-(S.mode==='ciel'?96:20)||bx.x0<4||bx.x1>w-4)ok=false;
      else if(boites.some(function(b){return bx.x0<b.x1&&bx.x1>b.x0&&bx.y0<b.y1&&bx.y1>b.y0}))ok=false;
      else{boites.push(bx);o.el.style.transform='translate('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px) translate(-50%,-100%)';
        var op=Math.min(1,(o.dmax-q.d)/(o.dmax*.25));o.el.style.opacity=op.toFixed(2)}
    }
    if(ok!==o.vu){o.vu=ok;o.el.classList.toggle('on',ok);if(ok&&!o.bw){var r=o.el.getBoundingClientRect();o.bw=r.width+8;o.bh=r.height+6}}
  });
}

/* ── Les commandes ── */
function mdBrancher(S){
  var cv=S.renderer.domElement, el=S.el;
  var on=function(t,ev,f,o){t.addEventListener(ev,f,o);S.off.push(function(){t.removeEventListener(ev,f,o)})};
  var tape=function(e){
    if(!MD||e.target.closest&&e.target.closest('input,textarea'))return;
    var k=e.key.toLowerCase();
    if(k==='escape'){if(document.getElementById('md-pan').classList.contains('on')){mdPanFermer();return}mdFermer();return}
    if(e.type==='keydown'){
      if(k==='c'){mdMode(S.mode==='ciel'?'marche':'ciel');return}
      if(k==='e'){mdInteragir();return}
      if(k==='1')mdGeste('salut');if(k==='2')mdGeste('bravo');if(k==='3')mdGeste('danse');
    }
    var map={z:'av',w:'av',arrowup:'av',s:'ar',arrowdown:'ar',q:'g',a:'g',arrowleft:'g',d:'d',arrowright:'d',shift:'run',' ':'saut'};
    if(map[k]){S.cle[map[k]]=e.type==='keydown';e.preventDefault()}
  };
  on(window,'keydown',tape);on(window,'keyup',tape);
  on(window,'blur',function(){S.cle={}});
  // La souris : glisser pour regarder (marche) ou tourner (ciel), molette pour rapprocher.
  var tire=null;
  on(cv,'pointerdown',function(e){tire={x:e.clientX,y:e.clientY,b:e.button,id:e.pointerId,bouge:0};cv.setPointerCapture(e.pointerId)});
  on(cv,'pointermove',function(e){
    if(!tire||tire.id!==e.pointerId)return;
    var dx=e.clientX-tire.x, dy=e.clientY-tire.y;tire.x=e.clientX;tire.y=e.clientY;tire.bouge+=Math.abs(dx)+Math.abs(dy);
    if(S.mode==='marche'){S.camYaw-=dx*.006;S.camPitch=Math.max(-.25,Math.min(1.25,S.camPitch+dy*.005))}
    else if(tire.b===2||e.shiftKey){var c=Math.cos(S.ciel.yaw), s=Math.sin(S.ciel.yaw), k=S.ciel.d/700;S.ciel.tx-=(dx*c+dy*s)*k;S.ciel.tz-=(-dx*s+dy*c)*k;S.vol=null}
    else{S.ciel.yaw-=dx*.005;S.ciel.pitch=Math.max(.25,Math.min(1.45,S.ciel.pitch+dy*.004));S.vol=null}
  });
  on(cv,'pointerup',function(e){if(tire&&tire.bouge<6&&S.mode==='ciel')mdClicCiel(S,e.clientX,e.clientY);tire=null});
  on(cv,'contextmenu',function(e){e.preventDefault()});
  on(cv,'wheel',function(e){e.preventDefault();var f=Math.exp(e.deltaY*.0012);if(S.mode==='marche')S.camDist=Math.max(2.8,Math.min(16,S.camDist*f));else{S.ciel.d=Math.max(60,Math.min(1800,S.ciel.d*f));S.vol=null}},{passive:false});
  on(window,'resize',mdTaille);
  // Au doigt : le pad virtuel en bas à gauche.
  var pad=document.getElementById('md-pad');
  if(pad){var pid=null, pc=null;
    on(pad,'pointerdown',function(e){pid=e.pointerId;pad.setPointerCapture(pid);var r=pad.getBoundingClientRect();pc={x:r.left+r.width/2,y:r.top+r.height/2};padMv(e)});
    var padMv=function(e){if(e.pointerId!==pid)return;var dx=e.clientX-pc.x, dy=e.clientY-pc.y, l=Math.min(1,Math.hypot(dx,dy)/48), a=Math.atan2(dy,dx);S.joy={x:Math.cos(a)*l,y:Math.sin(a)*l};pad.firstChild.style.transform='translate('+(Math.cos(a)*l*36).toFixed(1)+'px,'+(Math.sin(a)*l*36).toFixed(1)+'px)'};
    on(pad,'pointermove',padMv);
    on(pad,'pointerup',function(){pid=null;S.joy=null;pad.firstChild.style.transform=''});
    on(pad,'pointercancel',function(){pid=null;S.joy=null;pad.firstChild.style.transform=''});
  }
  // Les étiquettes de tes bâtiments s'ouvrent au clic.
  on(S.lab,'click',function(e){var l=e.target.closest('.md-lab.bat');if(!l)return;var o=S.labels.find(function(x){return x.el===l});if(o&&o.bati)mdOuvrirCompte(o.bati)});
}
function mdTaille(){
  var S=MD;if(!S)return;var w=S.el.clientWidth||innerWidth, h=S.el.clientHeight||innerHeight;
  S.w=w;S.h=h;S.renderer.setSize(w,h,false);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();
}
function mdPlein(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(_){}}
function mdAideBascule(){var a=document.getElementById('md-aide');if(a)a.classList.toggle('on')}
function mdMode(m){
  var S=MD;if(!S)return;
  S.mode=m;S.el.classList.toggle('ciel',m==='ciel');
  ['marche','ciel'].forEach(function(k){var b=document.getElementById('md-b-'+k);if(b)b.classList.toggle('on',k===m)});
  S.proche=null;mdInvite(S,null);
  if(m==='ciel'){S.ciel.tx=S.p.x;S.ciel.tz=S.p.z;S.ciel.d=Math.max(S.ciel.d,420);S.cle={}}
  else S.vol=null;
}
function mdGeste(g){var S=MD;if(!S)return;S.geste=g;S.gesteT=S.t+(g==='danse'?6:2.4);if(typeof mdReseauPousser==='function')mdReseauPousser(S,true)}
/* En vue du ciel : un clic sur une île y vole. */
function mdClicCiel(S,cx,cy){
  var T=THREE, r=S.renderer.domElement.getBoundingClientRect(), v=new T.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);
  var rc=new T.Raycaster();rc.setFromCamera(v,S.cam);
  var o=rc.ray.origin, d=rc.ray.direction;if(d.y>=0)return;
  var t=-o.y/d.y, x=o.x+d.x*t, z=o.z+d.z*t;
  var il=mdIleDe(S.W,x,z);
  if(il&&!il.hub){var i=S.W.iles.indexOf(il);mdAllerIle(i)}else if(il)mdAllerTresor();
}
function mdAllerIle(i){
  var S=MD;if(!S)return;var il=S.W.iles[i];if(!il)return;
  if(S.mode==='marche'){var q=mdArrivee(S,il);mdTeleporter(S,q.x,q.z,q.ry);return}
  S.vol={tx:il.urb.cx,tz:il.urb.cz,d:230,pitch:.72,yaw:il.vers+Math.PI/2};
  mdInvite(S,'<b>'+mdE(il.nom)+'</b><span>'+(il.nbComptes?il.nbComptes+' bâtiment'+(il.nbComptes>1?'s':'')+' à toi':'Pas encore de compte ici')+'</span><button type="button" class="md-btn" onclick="mdDescendre('+i+')">'+mdIco('marche')+'Marcher ici</button>');
}
function mdAllerTresor(){
  var S=MD;if(!S)return;
  if(S.mode==='marche'){mdTeleporter(S,0,38,Math.PI);return}
  S.vol={tx:0,tz:0,d:300,pitch:.8,yaw:S.ciel.yaw};
  mdInvite(S,'<b>La Cité du Trésor</b><span>Le temple garde '+mdM(S.D.payouts.reduce(function(s,p){return s+p.montant},0))+' de payouts.</span><button type="button" class="md-btn" onclick="mdDescendre(-1)">'+mdIco('marche')+'Marcher ici</button>');
}
function mdDescendre(i){
  var S=MD;if(!S)return;
  if(i<0)mdTeleporter(S,0,38,Math.PI);
  else{var q=mdArrivee(S,S.W.iles[i]);mdTeleporter(S,q.x,q.z,q.ry)}
  mdMode('marche');mdInvite(S,null);
}
function mdTeleporter(S,x,z,ry){
  // Jamais dans un mur : on se pousse hors des obstacles avant d'apparaître.
  for(var it=0;it<6;it++)mdObstacles(S,x,z).forEach(function(o){var ex=x-o.x, ez=z-o.z, d=Math.hypot(ex,ez)||1e-3, rr=o.r+.5;if(d<rr){x=o.x+ex/d*rr;z=o.z+ez/d*rr}});
  S.p.x=x;S.p.z=z;S.p.y=mdSolMarche(S.W,x,z).y;S.p.vy=0;S.p.ry=ry;S.camYaw=ry+Math.PI;S.camP.set(0,0,0);S.teleT=S.t}
function mdInvite(S,html){var i=document.getElementById('md-invite');if(!i)return;if(!html){i.classList.remove('on');return}i.innerHTML=html;i.classList.add('on');i.classList.remove('info')}
function mdInteragir(){var S=MD;if(!S||!S.proche)return;mdOuvrirCompte(S.proche)}
function mdOuvrirCompte(b){
  var c=b.c, ph=c.live?'live':c.phase;
  mdFermer();
  setTimeout(function(){try{if(typeof openPhase==='function')openPhase(ph);if(typeof openAccountPage==='function')openAccountPage(c.cle)}catch(_){}},420);
}

/* ── Chaque image ── */
function mdFrame(S,dt){
  var T=THREE, W=S.W, P=S.p, t=S.t;
  // La mer bouge.
  if(S.merTex){S.merTex.offset.x=t*.004;S.merTex.offset.y=t*.0025}
  // Les drapeaux flottent.
  (S.drapeaux||[]).forEach(function(d){var p=d.m.geometry.attributes.position, b=d.base;for(var i=0;i<p.count;i++){var x=b[i*3]+2.1;p.array[i*3+2]=Math.sin(t*3.2+x*1.6)*.18*x/4.2}p.needsUpdate=true});
  // Les navires : à quai ils tanguent, au large ils croisent.
  S.navires.forEach(function(N){
    var n=N.n;
    if(N.quai){n.rotation.z=Math.sin(t*.9+N.ph)*.02;n.position.y=.2+Math.sin(t*1.1+N.ph)*.08;return}
    N.ph+=N.v*dt*(mdCalme()?0:1);
    var x=Math.cos(N.ph)*N.r, z=Math.sin(N.ph)*N.r;
    n.position.set(x,.2+Math.sin(t*1.2+N.r)*.12,z);
    n.rotation.y=Math.atan2(-Math.sin(N.ph)*Math.sign(N.v),Math.cos(N.ph)*Math.sign(N.v));
    n.rotation.z=Math.sin(t*.8+N.r)*.035;n.rotation.x=Math.sin(t*1.05+N.r)*.02;
  });
  if(S.mode==='marche')mdMarche(S,dt);
  else mdCielFrame(S,dt);
  // Le personnage et son geste.
  if(S.geste&&t>S.gesteT)S.geste=null;
  S.moi.position.set(P.x,P.y,P.z);S.moi.rotation.y=P.ry;
  mdAnimer(S.moi,dt,P.v,!P.sol,S.geste,t);
  S.moi.visible=!(S.mode==='ciel'&&S.ciel.d>500);
  // Le soleil suit le joueur (pour des ombres nettes là où l'on regarde).
  var foc=S.mode==='marche'?new T.Vector3(P.x,P.y,P.z):new T.Vector3(S.ciel.tx,0,S.ciel.tz);
  S.dl.position.copy(S.soleil).multiplyScalar(300).add(foc);S.dl.target.position.copy(foc);
  var ext=S.mode==='marche'?70:Math.min(400,S.ciel.d*.5);var c2=S.dl.shadow.camera;if(Math.abs(c2.right-ext)>1){c2.left=-ext;c2.right=ext;c2.top=ext;c2.bottom=-ext;c2.updateProjectionMatrix()}
  if(typeof mdReseauFrame==='function')mdReseauFrame(S,dt);
  S.renderer.render(S.scene,S.cam);
  mdEtiquettesFrame(S);
  if((S.mini=(S.mini||0)+dt)>.12){S.mini=0;mdMinimap(S)}
}
/* La marche : on avance là où l'on peut poser le pied — jamais dans l'eau, jamais dans un mur, pas sur une
   pente trop raide — et la caméra ne traverse ni le relief ni les bâtiments. */
function mdMarche(S,dt){
  var W=S.W, P=S.p, K=S.cle, j=S.joy;
  var ax=(K.d?1:0)-(K.g?1:0), az=(K.av?1:0)-(K.ar?1:0);
  if(j){ax=j.x;az=-j.y}
  var l=Math.hypot(ax,az);
  // Au pas de course par défaut, au sprint avec Maj (ou le pouce au bord du pad) ; un pouce léger fait marcher.
  var vmax=K.run||(j&&Math.hypot(j.x,j.y)>.92)?7.6:4.8;
  var cible=0;
  if(l>.05){
    ax/=Math.max(1,l);az/=Math.max(1,l);
    // Le déplacement suit la caméra : « avancer », c'est s'éloigner d'elle.
    var fw=S.camYaw+Math.PI, dx=Math.sin(fw)*az+Math.sin(fw-Math.PI/2)*ax, dz=Math.cos(fw)*az+Math.cos(fw-Math.PI/2)*ax, dl=Math.hypot(dx,dz)||1;
    dx/=dl;dz/=dl;cible=vmax*Math.min(1,l);
    var ry=Math.atan2(dx,dz), dr=((ry-P.ry+Math.PI*3)%(Math.PI*2))-Math.PI;P.ry+=dr*Math.min(1,dt*12);
    S.dir={x:dx,z:dz};
  }
  P.v+=(cible-P.v)*Math.min(1,dt*(cible>P.v?8:10));
  if(P.v>.02&&S.dir){
    var pasL=P.v*dt, nx=P.x+S.dir.x*pasL, nz=P.z+S.dir.z*pasL;
    var ok=function(x,z){
      var s=mdSolMarche(W,x,z);if(!s.ok)return false;
      if(P.sol&&s.y-P.y>.55)return false;
      return true;
    };
    // Glisser le long des obstacles plutôt que de s'arrêter net.
    if(!ok(nx,nz)){if(ok(nx,P.z))nz=P.z;else if(ok(P.x,nz))nx=P.x;else{nx=P.x;nz=P.z;P.v*=.3}}
    var obs=mdObstacles(S,nx,nz);
    for(var i=0;i<obs.length;i++){var o=obs[i], ex=nx-o.x, ez=nz-o.z, d=Math.hypot(ex,ez), rr=o.r+.35;if(d<rr&&d>1e-4){nx=o.x+ex/d*rr;nz=o.z+ez/d*rr}}
    if(mdSolMarche(W,nx,nz).ok){P.x=nx;P.z=nz}
  }
  // La gravité, le saut.
  var sol=mdSolMarche(W,P.x,P.z).y;
  if(K.saut&&P.sol){P.vy=5.2;P.sol=false}
  P.vy-=16*dt;P.y+=P.vy*dt;
  if(P.y<=sol){P.y=sol;P.vy=0;P.sol=true}else if(P.y-sol>.08)P.sol=false;
  // La caméra : derrière et au-dessus, rapprochée si un relief s'interpose.
  var T=THREE, tx=P.x, ty=P.y+1.55, tz=P.z, dist=S.camDist, pitch=S.camPitch;
  // Un mur ou une colline derrière : la caméra monte d'abord (vue plongeante), et ne se rapproche qu'en dernier.
  var libre=function(pi,dd){var c=Math.cos(pi);for(var k=1;k<=10;k++){var f=k/10*dd, x=tx+Math.sin(S.camYaw)*c*f, z=tz+Math.cos(S.camYaw)*c*f, y=ty+Math.sin(pi)*f;
      if(y<Math.max(mdHaut(W,x,z),0)+.6)return f-.6;
      var ob=mdObstacles(S,x,z);for(var q=0;q<ob.length;q++){var o=ob[q];if(Math.hypot(x-o.x,z-o.z)<o.r*.92&&y<mdHaut(W,o.x,o.z)+(o.h||10))return f-.8}}return dd};
  var lib=libre(pitch,dist);
  if(lib<dist){for(var pp=pitch+.12;pp<=1.2;pp+=.12){var l2=libre(pp,dist);if(l2>=dist){pitch=pp;lib=dist;break}if(l2>lib){lib=l2;pitch=pp}}}
  dist=Math.max(1.8,lib);
  S.pCam=S.pCam==null?pitch:S.pCam+(pitch-S.pCam)*Math.min(1,dt*4);
  S.dCam=S.dCam==null?dist:S.dCam+(dist-S.dCam)*Math.min(1,dt*(dist<S.dCam?14:3));
  var cy=Math.cos(S.pCam);
  var cx=tx+Math.sin(S.camYaw)*cy*S.dCam, cz=tz+Math.cos(S.camYaw)*cy*S.dCam, cyy=ty+Math.sin(S.pCam)*S.dCam;
  cyy=Math.max(cyy,Math.max(mdHaut(W,cx,cz),.4)+.5);
  var but=new T.Vector3(cx,cyy,cz);
  if(S.camP.lengthSq()===0||S.teleT===S.t)S.camP.copy(but);else S.camP.lerp(but,Math.min(1,dt*10));
  S.cam.position.copy(S.camP);S.cam.lookAt(tx,ty,tz);
  // Où es-tu ? Et quel bâtiment est devant toi ?
  var il=mdIleDe(W,P.x,P.z), z0=il?(il.hub?'La Cité du Trésor':il.nom):'En mer';
  if(mdSurPont(W,P.x,P.z))z0='Sur le pont'+(il&&!il.hub?' de '+il.nom:'');
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
  var proche=null, dmin=11;
  S.batis.forEach(function(b){var d=Math.hypot(b.x-P.x,b.z-P.z);if(d<dmin){dmin=d;proche=b}});
  if(proche!==S.proche){S.proche=proche;
    if(proche)mdInvite(S,'<b>'+mdE(proche.c.nom)+'</b><span>'+mdE(proche.c.f||'')+'</span><button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Ouvrir la fiche</button>');
    else if(!document.getElementById('md-invite').classList.contains('info'))mdInvite(S,null)}
}
function mdCielFrame(S,dt){
  var C=S.ciel, V=S.vol;
  if(V){var k=Math.min(1,dt*1.6);C.tx+=(V.tx-C.tx)*k;C.tz+=(V.tz-C.tz)*k;C.d+=(V.d-C.d)*k;C.pitch+=(V.pitch-C.pitch)*k;
    var dy=((V.yaw-C.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;C.yaw+=dy*k}
  else if(!mdCalme())C.yaw+=dt*.012;
  var cy=Math.cos(C.pitch);
  var x=C.tx+Math.sin(C.yaw)*cy*C.d, z=C.tz+Math.cos(C.yaw)*cy*C.d, y=Math.sin(C.pitch)*C.d+10;
  y=Math.max(y,mdHaut(S.W,x,z)+8);
  S.cam.position.set(x,y,z);S.cam.lookAt(C.tx,6,C.tz);
  var il=mdIleDe(S.W,C.tx,C.tz), z0=il?(il.hub?'La Cité du Trésor':il.nom):'L’archipel';
  if(C.d>600)z0='L’archipel';
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
}

/* ── La mini-carte ── */
function mdMinimapPrep(S){
  var cv=document.getElementById('md-mini');if(!cv)return;
  var N=cv.width, k=N/(MD_ANNEAU*2+MD_ILE_R*2.6), off=document.createElement('canvas');off.width=off.height=N;var x=off.getContext('2d');
  x.fillStyle='#0E2A33';x.beginPath();x.arc(N/2,N/2,N/2,0,Math.PI*2);x.fill();
  x.save();x.translate(N/2,N/2);x.scale(k,k);
  x.strokeStyle='rgba(220,210,190,.55)';x.lineWidth=3.2/k*.9;
  S.W.tous.forEach(function(P){x.beginPath();x.moveTo(P.x0,P.z0);x.lineTo(P.x1,P.z1);x.stroke()});
  [S.W.hub].concat(S.W.iles).forEach(function(il){
    x.beginPath();for(var i=0;i<=64;i++){var a=i/64*Math.PI*2, r=mdRayonCote(il,a)*.98;x[i?'lineTo':'moveTo'](il.x+Math.cos(a)*r,il.z+Math.sin(a)*r)}
    x.fillStyle=il.hub?'#B9A982':(il.nbComptes?'#6C8E4C':'#4E5E50');x.fill();
  });
  x.fillStyle='#E9C25A';x.beginPath();x.arc(0,0,16,0,Math.PI*2);x.fill();
  S.batis.forEach(function(b){x.fillStyle=/crame/.test(b.k)?'#8E3A3E':b.c.live?'#8B5CF6':b.c.phase==='funded'?'#2FCB6E':'#E8E8EC';x.fillRect(b.x-2.5,b.z-2.5,5,5)});
  x.restore();
  S.miniFond=off;S.miniK=k;
}
function mdMinimap(S){
  var cv=document.getElementById('md-mini');if(!cv||!S.miniFond)return;
  var x=cv.getContext('2d'), N=cv.width, k=S.miniK;
  x.clearRect(0,0,N,N);x.save();x.beginPath();x.arc(N/2,N/2,N/2-1,0,Math.PI*2);x.clip();x.drawImage(S.miniFond,0,0);
  x.translate(N/2,N/2);
  Object.keys(S.autres||{}).forEach(function(u){var o=S.autres[u];if(!o.vu)return;x.fillStyle='#C4B5FD';x.beginPath();x.arc(o.x*k,o.z*k,3,0,Math.PI*2);x.fill()});
  var P=S.p;x.translate(P.x*k,P.z*k);x.rotate(-P.ry+Math.PI);
  x.fillStyle='#fff';x.strokeStyle='#111';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(0,2.5);x.lineTo(-5,5);x.closePath();x.fill();x.stroke();
  x.restore();
}

/* ── Le panneau latéral : le personnage et ses skins, les joueurs ── */
function mdPanFermer(){var p=document.getElementById('md-pan');if(p)p.classList.remove('on')}
function mdSkinsOuvrir(){
  var S=MD;if(!S)return;var F=S.F, N=S.niv, A=S.app;
  var portraits=S.portraits&&S.portraits.cle===A.corps+A.teint?S.portraits.img:null;
  var cartes=MD_SKINS.map(function(s){
    var ok=s.ok(F), pr=s.prog?s.prog(F):null, pct=pr?Math.min(100,pr[0]/pr[1]*100):100, cur=s.id===S.skin.id;
    var img=portraits&&portraits[s.id]?'<img src="'+portraits[s.id]+'" alt="">':'<i class="md-sk2-attente"></i>';
    return '<button type="button" class="md-sk2'+(ok?'':' bloque')+(cur?' on':'')+'"'+(ok?' onclick="mdSkinChoisir(\''+s.id+'\')"':' disabled')+' data-tip="'+mdE(s.quoi)+'">'
      +'<span class="md-sk2-i">'+img+(ok?(cur?'<span class="md-sk2-e">Porté</span>':''):'<span class="md-sk2-c">'+mdIco('cadenas')+'</span>')+'</span>'
      +'<b>'+mdE(s.nom)+'</b>'+(ok?'<em>'+(cur?'Sur toi':'Débloqué')+'</em>':'<span class="md-sk-p"><i style="width:'+pct.toFixed(1)+'%"></i></span><em>'+mdE(s.quoi)+'</em>')+'</button>';
  }).join('');
  var nb=MD_SKINS.filter(function(s){return s.ok(F)}).length;
  var teints=MD_TEINTS.map(function(t,i){return '<button type="button" class="md-teint'+(A.teint===i?' on':'')+'" style="--c:#'+('000000'+t.c.toString(16)).slice(-6)+'" onclick="mdTeintChoisir('+i+')" aria-label="Teint '+mdE(t.nom)+'" data-tip="'+mdE(t.nom)+'"></button>'}).join('');
  var p=document.getElementById('md-pan');
  p.innerHTML='<header><div><b>Ton personnage</b><em>Niveau '+N.n+' · '+N.xp+' XP · encore '+N.reste+' XP pour le niveau '+(N.n+1)+'</em></div><button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header>'
    +'<div class="md-xp"><i style="width:'+(N.p*100).toFixed(1)+'%"></i></div>'
    +'<div class="md-faits"><span><b>'+F.seances+'</b>séances</span><span><b>'+F.val+'</b>validés</span><span><b>'+F.nbPay+'</b>payouts</span><span><b>'+F.serie+'</b>série verte</span></div>'
    +'<div class="md-app"><div class="md-app-l"><span>Corps</span><div class="md-seg"><button type="button" class="'+(A.corps==='h'?'on':'')+'" onclick="mdCorpsChoisir(\'h\')">Homme</button><button type="button" class="'+(A.corps==='f'?'on':'')+'" onclick="mdCorpsChoisir(\'f\')">Femme</button></div></div>'
      +'<div class="md-app-l"><span>Teint</span><div class="md-teints">'+teints+'</div></div></div>'
    +'<div class="md-sks-h"><b>Les skins</b><em>'+nb+' sur '+MD_SKINS.length+' débloqués</em></div><div class="md-sks2">'+cartes+'</div>';
  p.classList.add('on');
  // Les portraits : chaque skin rendu en 3D, sur le corps et le teint choisis (une fois, puis gardés).
  if(!portraits)mdPortraits(S,function(img){var q=document.getElementById('md-pan');if(img&&q&&q.classList.contains('on')&&MD===S)mdSkinsOuvrir()});
}
/* Les portraits des skins : rendus hors écran par le moteur du monde, sur fond transparent. */
function mdPortraits(S,fini){
  var A=S.app, cle=A.corps+A.teint;
  if(S.portraitsEnCours===cle)return;
  if(!MD_PERSOS.pret[A.corps]){mdPersosCharger(A.corps).then(function(){if(MD===S)mdPortraits(S,fini)}).catch(function(){fini(null)});return}
  S.portraitsEnCours=cle;
  MD_SKINS.forEach(function(s){mdPersoMats(A.corps,s.p||{},A.teint)});
  mdPersoTexPrets().then(function(){
    if(MD!==S)return;
    var T=THREE, W=168, H=224, r=S.renderer, out={};
    var rt=new T.WebGLRenderTarget(W,H);rt.texture.encoding=T.sRGBEncoding;
    var sc=new T.Scene();sc.add(new T.HemisphereLight(0xe8eef6,0x4a4036,1.3));
    var cle1=new T.DirectionalLight(0xfff2e0,2.8);cle1.position.set(1.6,3,3.2);sc.add(cle1);
    var dos=new T.DirectionalLight(0xb8c8ff,1.6);dos.position.set(-2.2,2.6,-2.4);sc.add(dos);
    var cam=new T.PerspectiveCamera(24,W/H,.1,30);cam.position.set(.7,1.3,4.6);cam.lookAt(0,.93,0);
    var px=new Uint8Array(W*H*4), cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d'), im=x.createImageData(W,H);
    var cc=r.getClearColor(new T.Color()).getHex(), ca=r.getClearAlpha(), ombres=r.shadowMap.enabled;
    r.setClearColor(0x000000,0);r.shadowMap.enabled=false;
    MD_SKINS.forEach(function(s){
      var P=mdPerso(s,A);P.rotation.y=.32;sc.add(P);
      mdAnimer(P,0,0,false,null,0);if(P.reel)P.reel.anim.mixer.setTime(.9);
      r.setRenderTarget(rt);r.clear();r.render(sc,cam);r.readRenderTargetPixels(rt,0,0,W,H,px);
      for(var y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);
      x.putImageData(im,0,0);out[s.id]=cv.toDataURL('image/png');
      mdPersoJeter(P);
    });
    r.setRenderTarget(null);r.setClearColor(cc,ca);r.shadowMap.enabled=ombres;rt.dispose();
    S.portraits={cle:cle,img:out};S.portraitsEnCours=null;fini(out);
  }).catch(function(){S.portraitsEnCours=null;fini(null)});
}
/* Changer de personnage : le nouveau prend la place de l'ancien (les ressources partagées restent). */
function mdMoiRemplacer(S){
  var pos=S.moi.position.clone(), ry=S.moi.rotation.y, vis=S.moi.visible;
  mdPersoJeter(S.moi);
  S.moi=mdPerso(S.skin,S.app);S.moi.position.copy(pos);S.moi.rotation.y=ry;S.moi.visible=vis;S.scene.add(S.moi);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}
function mdMondeSauver(champs){
  try{var d=getUserData()||{};d.monde=Object.assign({},d.monde||{},champs);if(typeof saveUserData==='function'){window.jdSauverMuet=true;saveUserData(d)}}catch(_){}
}
function mdSkinChoisir(id){
  var S=MD;if(!S)return;var s=mdSkin(id);if(!s.ok(S.F))return;
  S.skin=s;mdMoiRemplacer(S);mdMondeSauver({skin:id});
  var t=document.querySelector('.md-moi-t em');if(t)t.textContent='Niveau '+S.niv.n+' · '+s.nom;
  mdSkinsOuvrir();
}
function mdCorpsChoisir(c){
  var S=MD;if(!S||S.app.corps===c)return;
  S.app=Object.assign({},S.app,{corps:c==='f'?'f':'h'});mdMondeSauver({corps:S.app.corps});
  // Le modèle de l'autre corps se charge s'il ne l'est pas encore ; le personnage change dès qu'il est là.
  mdPersosCharger(S.app.corps).then(function(){if(MD!==S)return;mdPersoMats(S.app.corps,S.skin.p||{},S.app.teint);return mdPersoTexPrets()}).then(function(){if(MD===S){mdMoiRemplacer(S);mdSkinsOuvrir()}}).catch(function(){if(MD===S)mdMoiRemplacer(S)});
  mdSkinsOuvrir();
}
function mdTeintChoisir(i){
  var S=MD;if(!S||S.app.teint===i)return;
  S.app=Object.assign({},S.app,{teint:i});mdMondeSauver({teint:i});
  mdMoiRemplacer(S);mdSkinsOuvrir();
}
function mdJoueursOuvrir(){
  var S=MD;if(!S)return;
  var L=Object.keys(S.autres||{}).map(function(u){return S.autres[u]}).filter(function(o){return o.vu});
  var p=document.getElementById('md-pan');
  p.innerHTML='<header><div><b>Les traders dans le monde</b><em>'+(L.length?L.length+' autre'+(L.length>1?'s':'')+' en ce moment':'Personne d’autre pour l’instant')+'</em></div><button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header>'
    +(L.length?'<div class="md-js">'+L.map(function(o){var il=mdIleDe(S.W,o.x,o.z);return '<button type="button" class="md-j" onclick="mdRejoindre(\''+o.uid+'\')"><span class="md-j-a" style="background:#'+('000000'+(mdSkin(o.s).look.haut).toString(16)).slice(-6)+'"></span><span><b>'+mdE(o.p)+'</b><em>'+mdE(mdSkin(o.s).nom)+' · '+(il?(il.hub?'Cité du Trésor':il.nom):'en mer')+'</em></span>'+mdIco('pin')+'</button>'}).join('')+'</div>'
      :'<p class="md-vide">Quand d’autres traders entrent dans le monde, ils apparaissent ici et tu peux les rejoindre.</p>')
    +(S.reseauKo?'<p class="md-vide">La salle commune n’est pas encore ouverte : les autres traders apparaîtront dès qu’elle le sera.</p>':'');
  p.classList.add('on');
}
function mdRejoindre(uid){var S=MD;if(!S)return;var o=S.autres[uid];if(!o)return;mdMode('marche');mdTeleporter(S,o.x+2,o.z+2,0);mdPanFermer()}
