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
  maison:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  cheval:'<path d="M8.5 21v-4.6L5 14.2a1.3 1.3 0 01-.4-1.8L9.6 6.2 11 3l1.6 3.3c3.8 1.1 6.9 4.8 6.9 9.8V21"/><path d="M12.6 6.3c-.6 2.2-1.7 3.7-3.4 4.3"/><path d="M14 10.4h.01"/>',
  char:'<circle cx="8" cy="15.5" r="5"/><path d="M8 10.5v10M3 15.5h10M4.5 12l7 7M11.5 12l-7 7"/><path d="M8 15.5l6-6h4.5M17 7.5l3 2"/>',pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
};
function mdIco(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(MD_ICO[n]||'')+'</svg>'}
/* Les crochets des modules du jeu (missions, empire, embellir, défis) : construit (avant la forêt et les instances),
   pret (l'interface posée), image (chaque image, avant le rendu), touche (true = la touche est prise), echap, fermer. */
var MD_CROCHETS={construit:[],pret:[],image:[],touche:[],echap:[],fermer:[]};
function mdCrochets(nom,S,a,b){var L=MD_CROCHETS[nom]||[], pris=false;for(var i=0;i<L.length;i++){try{if(L[i](S,a,b))pris=true}catch(e){console.warn('monde '+nom+':',e)}}return pris}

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
    // La cité : les arbres et les textures des édifices (le monde les attend 25 s au plus).
    var ville=mdVilleCharger().then(function(){etape('Les édifices sortent de terre…',40);return mdvPrecharger()}).catch(function(e){console.warn('ville :',e)});
    // Les navires (faits en code, au moment de bâtir).
    var bateaux=mdBateauxCharger();
    // Les chevaux et les chars (sans eux, la cité est à pied).
    var vehicules=mdVehiculesCharger().catch(function(e){console.warn('montures :',e)});
    // Les statues de la cité (moulages du musée national du Danemark : sans elles, la cité n'en a pas).
    var statues=typeof mdStatuesCharger==='function'?mdStatuesCharger():null;
    return Promise.race([Promise.all([pret.catch(function(){}),new Promise(function(ok){setTimeout(ok,8000)}).then(function(){return pret}).catch(function(){}),ville,bateaux,vehicules,statues]),new Promise(function(ok){setTimeout(ok,25000)})]);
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
    mdCrochets('fermer',S);
    S.off.forEach(function(f){try{f()}catch(_){}});
    try{if(typeof mdReseauStop==='function')mdReseauStop(S)}catch(_){}
    S.scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m.map)m.map.dispose();if(m.normalMap)m.normalMap.dispose();m.dispose()})});
    if(S.env)S.env.dispose();
    S.renderer.dispose();if(S.renderer.forceContextLoss)S.renderer.forceContextLoss();
    if(S.ciel2){clearTimeout(S.ciel2.tMeteo);if(S.ciel2.pm)S.ciel2.pm.dispose()}
    if(S.envRT)S.envRT.dispose();if(S.eauFonds)S.eauFonds.dispose();if(S.foret&&S.foret.portraits)S.foret.portraits.rt.dispose();
    MDV_MATS=null;MDR_MATS=null;MDS_MAT=null;
  }
  var el=document.getElementById('md');
  if(el){el.classList.remove('on');if(vite)el.remove();else setTimeout(function(){if(el.parentNode&&!el.classList.contains('on'))el.remove()},400)}
  document.documentElement.classList.remove('md-actif');
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
}

/* ── Construire le monde ── */
var MD_ILES=['alpha','apex','bulenox','daytraders','elite-trader-funding','ffn','fundednext','lucid','mff','phidias','the5ers-futures','topstep','tpt','tradeday','tradeify'];
function mdFirmesMonde(){
  var F=[];
  try{F=(typeof cpfFirmes==='function'?cpfFirmes(true):[])}catch(_){}
  if(!F.length&&typeof CPF_DEPART!=='undefined')F=(CPF_DEPART.firmes||[]);
  // Une île par prop firm de futures : les firmes de forex et de CFD, et celles de crypto, n'ont pas d'île (l'archipel reste
  // le même pour tous, et l'anneau des îles a la place de ses quinze firmes) ; les firmes de futures arrivées au comparateur
  // depuis (celles de PropFirmMatch, 24 octobre 2026) n'en ont pas non plus : leurs comptes se bâtissent à Cnossos.
  return F.filter(function(f){return (!f.marche||f.marche==='futures')&&MD_ILES.indexOf(f.id)>=0}).map(function(f){return {id:f.id,nom:f.nom,logo:f.logo||''}}).sort(function(a,b){return a.id<b.id?-1:1});
}
/* L'avancement d'un compte vers son objectif (pour le chantier d'un challenge en cours). */
function mdAvancement(a){
  var ph=a.phase==='funded'?'funded':'challenge', pd=a[ph]||{}, days=Array.isArray(pd.days)?pd.days:[];
  var pl=days.reduce(function(s,d){return s+(parseFloat(d&&d.pl)||0)},0), cible=0;
  try{cible=typeof objectifGlobal==='function'?objectifGlobal(pd,ph):0}catch(_){}
  return cible>0?pl/cible:0;
}
function mdConstruire(el,focus,etape){
  var T=THREE, data=getUserData()||{};
  var S={off:[],labels:[],cols:[],t:0,mode:'marche',cle:{},geste:null,gesteT:0,autres:{},el:el,lumieres:[],arbres:[]};
  MD=S;
  S.F=mdFaits(data);S.niv=mdNiveau(S.F);S.skin=mdSkinChoisi(S.F);S.app=mdApparence();
  S.W=mdPlanMonde(mdFirmesMonde());
  var W=S.W;
  // Les comptes du trader, sur l'île de leur firme.
  var D=(typeof mapxDonnees==='function')?mapxDonnees():{liste:[],terrs:{},payouts:[]};
  S.D=D;
  var A=data.accounts||{};
  D.liste.forEach(function(c){var a=A[c.cle]||{};c.live=c.phase==='funded'&&!!a.live;c.f=String(a.propFirm||'').trim()||((D.terrs[c.terr]||{}).nom||'');c.prog=mdAvancement(a)});
  var firmeDe=function(c){var f=null;try{f=typeof cpfPfTrouver==='function'?cpfPfTrouver(c.f||((D.terrs[c.terr]||{}).nom||'')):null}catch(_){}return f?f.id:null};
  S.places=mdPeupler(W,D,firmeDe);

  // Le rendu.
  var r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.68;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  S.renderer=r;
  var sc=new T.Scene();S.scene=sc;
  S.cam=new T.PerspectiveCamera(55,1,.25,5600);
  S.p={x:0,y:3,z:38};
  // Le ciel, l'heure, la météo de Paris (et le reflet du ciel que portent toutes les matières).
  mdCielInit(S);
  MD.env=S.env;
  if(S.env)mdPersosEnv(S.env);
  etape('Le relief se dessine…',56);
  // La terre.
  S.sols=[];[W.hub].concat(W.iles).forEach(function(il){var m=mdSolMesh(W,il,S.env);sc.add(m);S.sols.push(m)});
  mdFondMer(S);
  etape('Les architectes dessinent la cité…',64);
  // La cité : les édifices (tes comptes et ceux de la cité), le temple de chaque firme, Cnossos et le Labyrinthe ; les voies et les ponts.
  mdVilleMats(S.env);mdRueMats(S.env);
  mdVilleBatir(S);
  S.vh={moi:null};S.garees=[];
  mdRueBatir(S);
  mdQuai(S);
  // Le mémorial de chaque île où des comptes sont tombés, à l'angle de sa place.
  mdMemoriaux(S);
  // Les couleurs de chaque firme : propylées, médaillons des ponts, bannières, stèles de Cnossos, mosaïques.
  if(typeof mdEnseignes==='function')try{mdEnseignes(S)}catch(e){console.warn('monde enseignes:',e)}
  etape('La nature reprend ses droits…',76);
  mdNaturePlanter(S);mdFeuilles(S);
  mdCrochets('construit',S);
  S.foret=new MdForet(S);S.herbe=new MdHerbe(S);S.trafic=new MdTrafic(S);if(MDVH){S.montures=new MdMontures(S);mdPnjInit(S)}
  etape('La mer remplit les baies…',84);
  mdEau(S);
  mdCielLumieresPret(S);
  mdGrille(S);
  etape('Les trières quittent le port…',90);
  mdFlotte(S);
  // Le personnage.
  S.moi=mdPerso(S.skin,S.app);sc.add(S.moi);
  var dep=mdDepart(S,focus);S.p={x:dep.x,z:dep.z,y:mdSolMarche(W,dep.x,dep.z).y,ry:dep.ry,vy:0,v:0,sol:true};
  S.camYaw=dep.ry+Math.PI;S.camPitch=.3;S.camDist=7.5;S.camP=new T.Vector3();
  S.ciel={tx:0,tz:0,ty:0,d:900,yaw:.6,pitch:.95};
  // Les instances proches du point de départ, puis tous les shaders préparés maintenant, derrière l'écran de
  // chargement (sinon la première image gèlerait le jeu le temps de les compiler).
  mdcCalculer(S,0,true);
  S.inst.maj({x:S.p.x,y:S.p.y,z:S.p.z},0,true);S.foret.maj({x:S.p.x,y:S.p.y,z:S.p.z},0,true);S.herbe.maj(S.p,true);
  etape('Les braseros s’allument…',96);
  setTimeout(function(){
    if(MD!==S)return;
    try{var w=el.clientWidth||innerWidth, h=el.clientHeight||innerHeight;r.setSize(w,h,false);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();mdMarche(S,0);r.compile(sc,S.cam)}catch(e){console.warn('monde compile:',e)}
    mdConstruireFin(S,el);
  },40);
}
/* La fin de la construction : l'interface, les commandes, la boucle. */
function mdConstruireFin(S,el){
  var r=S.renderer;
  el.innerHTML=mdInterfaceHTML(S);
  var cv=r.domElement;cv.className='md-cv';el.insertBefore(cv,el.firstChild);
  S.lab=el.querySelector('.md-labs');
  mdEtiquettes(S);
  mdBrancher(S);
  mdTaille();
  mdMinimapPrep(S);
  mdCrochets('pret',S);
  mdcCalculer(S,0,true);
  if(typeof mdReseauDemarrer==='function')try{mdReseauDemarrer(S)}catch(e){console.warn('monde réseau:',e)}
  var t0=performance.now();
  var boucle=function(t){if(MD!==S)return;var vrai=Math.max(0,(t-t0)/1000), dt=Math.min(.05,vrai);t0=Math.max(t0,t);S.t+=dt;mdQualite(S,vrai);mdFrame(S,dt);S.raf=requestAnimationFrame(boucle)};
  S.raf=requestAnimationFrame(boucle);
  mdBienvenue(S);
}
/* La finesse de l'image s'adapte à la machine : si les images tardent (plus de 40 ms en moyenne), on dessine en
   moins de pixels (jusqu'à 60 %) ; si elles filent (moins de 17 ms), on revient vers la pleine finesse. */
function mdQualite(S,dt){
  if(!(dt>0)||dt>1)return;
  var Q=S.qual||(S.qual={moy:1/60,t:0,ratio:Math.min(window.devicePixelRatio||1,1.6),max:Math.min(window.devicePixelRatio||1,1.6)});
  Q.moy+=(dt-Q.moy)*.05;Q.t+=dt;
  if(Q.t<1.5)return;
  var r=Q.ratio;
  if(Q.moy>.04&&r>.6)r=Math.max(.6,r*.85);else if(Q.moy<.017&&r<Q.max)r=Math.min(Q.max,r*1.1);
  if(Math.abs(r-Q.ratio)>.01){Q.ratio=r;Q.t=0;S.renderer.setPixelRatio(r);mdTaille()}else Q.t=1;
}
/* Les lumières de la ville sont connues une fois la rue posée : le ciel peut alors dessiner leurs halos. */
function mdCielLumieresPret(S){var C=S.ciel2;if(C&&!C.halos)mdcLumieres(S,C)}
/* Arriver sur une île : au bout de son grand pont, sur l'avenue qui mène à la tour de la firme, face à elle. */
function mdArrivee(S,il){
  var P=S.W.ponts.find(function(p){return p.ile===il.id}), U=il.urb;
  var x=P?P.x1+P.ux*6:U.cx, z=P?P.z1+P.uz*6:U.cz;
  return {x:x,z:z,ry:Math.atan2(U.cx-x,U.cz-z)};
}
function mdDepart(S,focus){
  var W=S.W;
  if(focus&&focus.ile){var il=W.iles.find(function(i){return i.id===focus.ile});if(il)return mdArrivee(S,il)}
  // Sur l'agora de Cnossos, face au Labyrinthe.
  return {x:0,z:36,ry:Math.PI};
}
/* Le mémorial : un obélisque de granit noir poli, à l'angle de la place (ou sur l'agora de Cnossos). */
function mdMemoriaux(S){
  var I=S.inst, m4=new THREE.Matrix4();
  (S.W.memoriaux||[]).forEach(function(m){
    var il=m.ile, U=il.urb, x, z, y=U.placeH+MD_TROT_H;
    if(il.hub){var a=Math.PI*.75;x=Math.cos(a)*27;z=Math.sin(a)*27}
    else{var q=mdMonde(U,-MD_ILOT/2+2.6,MD_ILOT/2-2.6);x=q.x;z=q.z}
    m.x=x;m.z=z;m.y=y;
    var g=I.groupe(x,z,3,140);
    I.poser(g,'#c_noir',mdvMatM(x,y+.3,z,0,2.6,.6,2.6,m4));I.poser(g,'#c_noir',mdvMatM(x,y+.8,z,0,1.9,.4,1.9,m4));
    I.poser(g,'#c_noir',mdvMatM(x,y+3.6,z,0,.95,5.2,.95,m4));I.poser(g,'#c_noir',mdvMatM(x,y+6.45,z,Math.PI/4,.5,.5,.5,m4));
    I.poser(g,'#c_or',mdvMatM(x,y+2.1,z+.48,0,.6,.4,.03,m4));
    S.cols.push({x:x,z:z,r:1.6,h:7});
  });
}
/* La flotte : des galères et des barques à quai le long des pontons du port, et d'autres navires qui croisent au large —
   chacun dans sa baie, entre deux ponts (jamais dessous). Une trière aux ornements d'or par payout récent. */
function mdFlotte(S){
  var T=THREE, flotte=new T.Group();flotte.name='md-flotte';S.scene.add(flotte);S.navires=[];if(!MDB)mdNaviresFaire(S);
  var W=S.W, U=W.hub.urb, nPay=(S.D.payouts||[]).length, dim=function(ty,L){var B=MDB&&MDB[ty];return B?{L:B.L,l:B.l}:{L:L,l:L/4.3}};
  // Le port : le long de chaque ponton, une galère d'un côté, une barque de l'autre, à couple (le demi-ponton, un mètre
  // de défenses, la demi-largeur du navire, ses rames comprises).
  U.ports.forEach(function(p,i){
    var ox=Math.cos(p.a), oz=Math.sin(p.a), px=-oz, pz=ox;
    [-1,1].forEach(function(sg,k){if(i===2&&k===1)return;
      var ty=(i+k)%2?'Barque':'Galere', L0=18+((i+k)%3)*5, d=dim(ty,L0), y=mdBateau(flotte,ty,L0,false), r=p.r+(k?33-d.L/2:2.5+d.L/2), lat=1.5+.8+d.l/2;
      y.position.set(ox*r+px*sg*lat,0,oz*r+pz*sg*lat);y.rotation.y=Math.atan2(ox,oz)+(sg>0?Math.PI:0);
      S.navires.push({n:y,quai:true,ph:i*1.7+k,L0:L0,amarre:{x:y.position.x,z:y.position.z,ry:y.rotation.y}});y.userData.N=S.navires[S.navires.length-1]});
  });
  // Au large : une trière par payout (9 au plus), puis des galères qui rament et des marchands sous voile ; chacun décrit
  // sa boucle dans la baie entre deux ponts (une baie par navire), assez large pour sa longueur.
  var N=W.iles.length, dA=Math.PI*2/N, nP=Math.min(9,nPay), tot=Math.min(N,nP+5), voileK=0;
  for(var k=0;k<tot;k++){
    var or=k<nP, ty=or?'Triere':((k-nP)%2?'Marchand':'Galere'), L0=or?36:22+(k%3)*5, d=dim(ty,L0), voile=ty==='Marchand';
    var sect=(k*5+2)%N, a=U.radiales[sect]+dA/2, rc=(MD_HUB_R+MD_ANNEAU-MD_ILE_R)/2+((k*37)%30)-15, lib=rc*Math.sin(dA/2)-d.L*.45-8;
    var n2=mdBateau(flotte,ty,L0,or);
    S.navires.push({n:n2,L0:L0,a:a,rc:rc,ra:Math.max(18,d.L*.9+(k%3)*6),rb:Math.max(14,Math.min(lib,d.L*.8+6)),ph:k*1.3,v:(k%2?1:-1)*(voile?.6:1)*(.035+(k%3)*.008)*Math.min(1,26/d.L),or:or,voile:voile,gite:voile?.09+(voileK++%3)*.02:0});n2.userData.N=S.navires[S.navires.length-1];
  }
  mdFlotteInstances(S,flotte);
}
/* La grille des obstacles (cercles et rectangles orientés), pour des collisions rapides. */
function mdGrille(S){
  var G={};S.grille=G;
  S.cols.forEach(function(o){var i0=Math.floor((o.x-o.r)/12),i1=Math.floor((o.x+o.r)/12),j0=Math.floor((o.z-o.r)/12),j1=Math.floor((o.z+o.r)/12);
    for(var i=i0;i<=i1;i++)for(var j=j0;j<=j1;j++)(G[i+','+j]=G[i+','+j]||[]).push(o)});
}
function mdObstacles(S,x,z){return S.grille[Math.floor(x/12)+','+Math.floor(z/12)]||[]}
/* Repousser un point hors d'un obstacle, avec une marge m. Retourne vrai s'il était dedans. */
function mdRepousse(o,P,m){
  if(o.bx){
    var dx=P.x-o.x, dz=P.z-o.z, lx=dx*o.c-dz*o.s, lz=dx*o.s+dz*o.c, hx=o.hx+m, hz=o.hz+m;
    if(Math.abs(lx)>=hx||Math.abs(lz)>=hz)return false;
    if(hx-Math.abs(lx)<hz-Math.abs(lz))lx=(lx<0?-1:1)*hx;else lz=(lz<0?-1:1)*hz;
    P.x=o.x+lx*o.c+lz*o.s;P.z=o.z-lx*o.s+lz*o.c;return true;
  }
  var ex=P.x-o.x, ez=P.z-o.z, d=Math.hypot(ex,ez), rr=o.r+m;
  if(d>=rr)return false;if(d<1e-4){ex=1;ez=0;d=1}
  P.x=o.x+ex/d*rr;P.z=o.z+ez/d*rr;return true;
}
function mdDedans(o,x,z,f){
  if(o.bx){var dx=x-o.x, dz=z-o.z, lx=dx*o.c-dz*o.s, lz=dx*o.s+dz*o.c;return Math.abs(lx)<o.hx*f&&Math.abs(lz)<o.hz*f}
  return Math.hypot(x-o.x,z-o.z)<o.r*f;
}
function mdHautObs(S,o){return (o.y0!=null?o.y0:mdHaut(S.W,o.x,o.z))+(o.h||10)}

/* ── L'interface ── */
function mdInterfaceHTML(S){
  var N=S.niv, sk=S.skin;
  var iles=S.W.iles.map(function(il,i){
    var nb=il.nbComptes||0;
    return '<button type="button" class="md-ile" onclick="mdAllerIle('+i+')">'+(typeof fLogo==='function'?fLogo(il.nom,'md-lg'):'')+'<span><b>'+mdE(il.nom)+'</b><em>'+(nb?nb+' édifice'+(nb>1?'s':''):'à conquérir')+'</em></span></button>';
  }).join('');
  return '<div class="md-labs"></div>'
    +'<div class="md-haut">'
      +'<div class="md-titre"><span class="md-sceau" aria-hidden="true"></span><div><b>Le monde Minotor</b><span id="md-zone">Cnossos</span></div></div>'
      +'<div class="md-actions">'
        +'<div class="md-rail" role="tablist"><button type="button" id="md-b-marche" class="on" onclick="mdMode(\'marche\')">'+mdIco('marche')+'<span>Marcher</span></button>'
          +'<button type="button" id="md-b-ciel" onclick="mdMode(\'ciel\')">'+mdIco('ciel')+'<span>Vue du ciel</span></button></div>'
        +'<button type="button" class="md-ciel-b" id="md-ciel" onclick="mdCielOuvrir()" data-tip="Le ciel"></button>'
        +(MDVH?'<button type="button" class="md-rond" id="md-b-vh" onclick="mdVehiculesOuvrir()" data-tip="Mes montures">'+mdIco('cheval')+'</button>':'')
        +'<button type="button" class="md-rond" id="md-b-joueurs" onclick="mdJoueursOuvrir()" data-tip="Les traders dans le monde">'+mdIco('joueurs')+'<i id="md-nb-j">1</i></button>'
        +'<button type="button" class="md-rond" id="md-b-aide" onclick="mdAideBascule()" data-tip="Les commandes">'+mdIco('aide')+'</button>'
        +'<button type="button" class="md-rond" id="md-b-plein" onclick="mdPlein()" data-tip="Plein écran">'+mdIco('plein')+'</button>'
        +'<button type="button" class="md-rond" onclick="mdFermer()" data-tip="Quitter le monde">'+mdIco('fermer')+'</button></div></div>'
    +'<button type="button" class="md-moi" onclick="mdSkinsOuvrir()" data-tip="Ton personnage et tes skins">'
      +'<span class="md-niv"><b>'+N.n+'</b><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="f"/><circle cx="20" cy="20" r="17" class="v" stroke-dasharray="'+(N.p*106.8).toFixed(1)+' 106.8" transform="rotate(-90 20 20)"/></svg></span>'
      +'<span class="md-moi-t"><b>'+mdE(mdPseudo())+'</b><em>Niveau '+N.n+' · '+mdE(sk.nom)+'</em></span>'+mdIco('perso')+'</button>'
    +'<div class="md-gestes" id="md-gestes"><button type="button" onclick="mdGeste(\'salut\')" data-tip="Saluer (1)">'+mdIco('salut')+'</button><button type="button" onclick="mdGeste(\'bravo\')" data-tip="Bravo (2)">'+mdIco('bravo')+'</button><button type="button" onclick="mdGeste(\'danse\')" data-tip="Danser (3)">'+mdIco('danse')+'</button></div>'
    +'<div class="md-invite" id="md-invite"></div>'
    +'<div class="md-mini"><canvas id="md-mini" width="220" height="220"></canvas></div>'
    +'<div class="md-iles" id="md-iles"><button type="button" class="md-ile tr" onclick="mdAllerTresor()"><span class="md-ile-or" aria-hidden="true"></span><span><b>Cnossos</b><em>'+mdM(S.D.payouts.reduce(function(s,p){return s+p.montant},0))+' de payouts</em></span></button>'+iles+'</div>'
    +'<div class="md-aide" id="md-aide"><b>Les commandes</b>'
      +'<div><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches · marcher</div><div><kbd>Maj</kbd> · courir</div><div><kbd>Espace</kbd> · sauter</div>'
      +'<div>Glisser · regarder autour · molette · rapprocher</div><div><kbd>E</kbd> · ouvrir le compte devant toi, monter à cheval, mener un char, prendre la barre, descendre</div><div>À cheval ou en char : <kbd>Z</kbd><kbd>S</kbd> presser, retenir · <kbd>Q</kbd><kbd>D</kbd> tourner · <kbd>Maj</kbd> au galop · <kbd>Espace</kbd> halte</div><div>À la barre : <kbd>Z</kbd><kbd>S</kbd> gaz · <kbd>Q</kbd><kbd>D</kbd> barre · <kbd>Maj</kbd> pleine puissance</div><div>Dans l’eau : entre depuis une plage ou saute d’un ponton · <kbd>Maj</kbd> nager plus vite</div><div><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> · saluer, bravo, danser</div><div><kbd>C</kbd> · vue du ciel · <kbd>Échap</kbd> · quitter</div>'
      // Les crédits (les bateaux sont sous licence CC BY 4.0 : titre, auteur, source, licence ; modifiés pour le jeu).
      +'<p class="md-aide-cr">Décor : Quaternius et Poly Haven (CC0) ; la cité, les chars et les navires sont faits par le jeu. '
        +'Le cheval : <a href="https://sketchfab.com/3d-models/horse-dbd3c65e8df94e6d80f5ca95ea0c6977" target="_blank" rel="noopener">« Horse »</a> de Nicole Harris (Sketchfab, '
        +'<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, modifié : allégé, sans ses animations, animé par le jeu ; '
        +'<a href="/3d/ville/LICENCE.txt" target="_blank" rel="noopener">titres et liens</a>). Les statues : moulages scannés du '
        +'<a href="https://open.smk.dk" target="_blank" rel="noopener">musée national du Danemark (SMK)</a>, domaine public, allégés pour le jeu. Météo : MET Norway (CC BY 4.0).</p></div>'
    +'<div class="md-vh" id="md-vh"></div>'
    +'<div class="md-pad" id="md-pad"><i></i></div>'
    +'<div class="md-pan" id="md-pan"></div>';
}
function mdPseudo(){
  try{var d=getUserData()||{};var p=(d.social&&d.social.pseudo)||d.pseudo||((d.profile||{}).pseudo)||'';if(p)return p;var u=(window.fbAuth&&fbAuth.currentUser)||window.currentUser;return u&&u.displayName?u.displayName.split(' ')[0]:'Toi'}catch(_){return 'Toi'}
}
function mdBienvenue(S){
  var inv=document.getElementById('md-invite');if(!inv)return;
  inv.innerHTML='<b>Bienvenue à Cnossos</b><span>Au centre, le Labyrinthe et son Minotaure de bronze. Chaque île est la cité d’une prop firm : son temple, ses rues, et tes comptes devenus édifices. Prends un pont pour aller les voir.</span>';
  inv.classList.add('on','info');
  setTimeout(function(){if(inv.classList.contains('info'))inv.classList.remove('on','info')},6500);
}

/* Les étiquettes : une couche HTML ; chaque image on les place, on cache celles qui se gênent (les plus
   importantes d'abord), celles derrière la caméra, trop loin ou masquées par le relief. */
function mdEtiquettes(S){
  var add=function(o){var e=document.createElement('div');e.className='md-lab '+(o.cls||'');e.innerHTML=o.html;S.lab.appendChild(e);o.el=e;o.vu=false;S.labels.push(o);return o};
  S.W.iles.forEach(function(il,i){
    var U=il.urb, nb=il.nbComptes||0;
    // (le logo de la firme devant son nom)
    var lg=typeof fLogo==='function'?fLogo(il.nom,'md-lab-lg'):'';
    add({x:U.cx,y:U.placeH+(il.tour?il.tour.H+10:40),z:U.cz,prio:3,dmax:2600,dmin:0,cls:'ile'+(lg?' lg':''),html:lg+'<span><b>'+mdE(il.nom)+'</b><em>'+(nb?nb+' bâtiment'+(nb>1?'s':'')+' à toi':'Terre à conquérir')+'</em></span>'});
  });
  add({x:0,y:(S.tresorH||40)+10,z:0,prio:4,dmax:3000,cls:'ile tresor',html:'<b>Cnossos</b><em>'+mdM(S.D.payouts.reduce(function(s,p){return s+p.montant},0))+' de payouts dans ton trésor</em>'});
  (S.W.memoriaux||[]).forEach(function(m){add({x:m.x,y:m.y+7.6,z:m.z,prio:1,dmax:60,cls:'bat r memo',html:'<b>Le mémorial</b><em>'+m.n+' compte'+(m.n>1?'s':'')+' tombé'+(m.n>1?'s':'')+(m.deblaye?' · '+m.deblaye+' ruine'+(m.deblaye>1?'s':'')+' déblayée'+(m.deblaye>1?'s':''):'')+'</em>'})});
  var etat={'c-actif':['Challenge en cours',''],'c-valide':['Challenge validé','v'],'c-crame':['Cramé','r'],'f-actif':['Financé','v'],'f-payout':['Financé · payé','v'],'f-crame':['Cramé','r']};
  S.batis.forEach(function(b){
    var et=etat[b.k]||['',''];if(b.c.live&&!/crame/.test(b.k))et=['Live'+(b.e.nbP?' · payé':''),'li'];
    b.lab=add({x:b.x,y:b.lot.h+Math.min(b.H,18)+3,z:b.z,prio:2,dmax:95,cls:'bat '+et[1],html:'<b>'+mdE(b.c.nom)+'</b><em>'+et[0]+(b.e.nbP?' · '+b.e.nbP+' payout'+(b.e.nbP>1?'s':''):'')+'</em>',bati:b});
  });
}
// Ce que l'interface couvre, relu trois fois par seconde : la carte du joueur, les gestes, la mini-carte, les îles (vue du
// ciel), le suivi des missions, le panneau ouvert, le guide, les bandeaux, le chrono, le tableau de bord, l'aide.
// Une étiquette n'y passe jamais dessous.
function mdZonesUI(S){
  var t=performance.now();if(S.uiZ&&t-S.uiZt<330)return S.uiZ;
  var R=[], el=document.getElementById('md');S.uiZt=t;S.uiZ=R;if(!el)return R;
  el.querySelectorAll('.md-moi,.md-gestes,.md-mini,.md-iles,.md-mis,.md-pan.on,.md-guide.on,.md-toast.on,.md-chrono.on,.md-vh.on,.md-invite.on,.md-aide.on,.md-pad').forEach(function(e){
    var r=e.getBoundingClientRect();if(r.width>2&&r.height>2)R.push({x0:r.left-6,x1:r.right+6,y0:r.top-6,y1:r.bottom+6})});
  return R;
}
function mdEtiquettesFrame(S){
  var T=THREE, cam=S.cam, w=S.w, h=S.h, v=new T.Vector3(), boites=mdZonesUI(S).slice(), cp=cam.position;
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
          var ob=mdObstacles(S,x2,z2);for(var m=0;m<ob.length;m++){var b=ob[m];if(b.r<1.5||b.auto)continue;if(mdDedans(b,x2,z2,.9)&&y2<mdHautObs(S,b)){ok=false;break}}}}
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
    if(e.type==='keydown'&&mdCrochets('touche',S,k,e)){e.preventDefault();return}
    if(k==='escape'){if(e.type!=='keydown')return;if(mdCrochets('echap',S))return;if(document.getElementById('md-pan').classList.contains('on')){mdPanFermer();return}mdFermer();return}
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
    if(S.mode==='marche'){S.camYaw-=dx*.006;S.camPitch=Math.max(-.25,Math.min(1.25,S.camPitch+dy*.005));S.camLache=0}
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
  S.proche=null;S.vhProche=null;S.batProche=null;mdInvite(S,null);
  // En vue du ciel, ta monture (ou ton bateau) s'arrête où elle est (tu la retrouves en redescendant).
  if(S.vh&&S.vh.moi)S.vh.moi.v=0;if(S.barre){S.barre.v=0;S.barre.w=0;S.barre.vl=0}
  if(m==='ciel'){S.ciel.tx=S.p.x;S.ciel.tz=S.p.z;S.ciel.d=Math.max(S.ciel.d,420);S.cle={}}
  else S.vol=null;
}
function mdGeste(g){var S=MD;if(!S||(S.vh&&S.vh.moi)||S.barre||S.p.nage)return;S.geste=g;S.gesteT=S.t+(g==='danse'?6:2.4);if(typeof mdReseauPousser==='function')mdReseauPousser(S,true)}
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
  S.vol={tx:il.urb.cx,tz:il.urb.cz,d:300,pitch:.72,yaw:il.vers+Math.PI/2};
  mdInvite(S,'<b>'+mdE(il.nom)+'</b><span>'+(il.nbComptes?il.nbComptes+' édifice'+(il.nbComptes>1?'s':'')+' à toi':'Pas encore de compte ici')+'</span><button type="button" class="md-btn" onclick="mdDescendre('+i+')">'+mdIco('marche')+'Marcher ici</button>');
}
function mdAllerTresor(){
  var S=MD;if(!S)return;
  if(S.mode==='marche'){mdTeleporter(S,0,38,Math.PI);return}
  S.vol={tx:0,tz:0,d:300,pitch:.8,yaw:S.ciel.yaw};
  mdInvite(S,'<b>Cnossos</b><span>Le Minotaure garde '+mdM(S.D.payouts.reduce(function(s,p){return s+p.montant},0))+' de payouts.</span><button type="button" class="md-btn" onclick="mdDescendre(-1)">'+mdIco('marche')+'Marcher ici</button>');
}
function mdDescendre(i){
  var S=MD;if(!S)return;
  if(i<0)mdTeleporter(S,0,38,Math.PI);
  else{var q=mdArrivee(S,S.W.iles[i]);mdTeleporter(S,q.x,q.z,q.ry)}
  mdMode('marche');mdInvite(S,null);
}
function mdTeleporter(S,x,z,ry){
  // En selle : la monture reste là où elle est, on part à pied (à la barre : le bateau reste où il est).
  if(S.vh&&S.vh.moi)mdvhSortir(S,true);
  if(S.barre)mdBarreQuitter(S,true);
  S.p.nage=false;S.p.mouille=false;
  // Jamais dans un mur : on se pousse hors des obstacles avant d'apparaître.
  var Q={x:x,z:z};for(var it=0;it<6;it++)mdObstacles(S,Q.x,Q.z).forEach(function(o){mdRepousse(o,Q,.5)});x=Q.x;z=Q.z;
  S.p.x=x;S.p.z=z;S.p.y=mdSolMarche(S.W,x,z).y;S.p.vy=0;S.p.ry=ry;S.camYaw=ry+Math.PI;S.camP.set(0,0,0);S.teleT=S.t}
function mdInvite(S,html){var i=document.getElementById('md-invite');if(!i)return;if(!html){i.classList.remove('on');return}i.innerHTML=html;i.classList.add('on');i.classList.remove('info')}
function mdInteragir(){var S=MD;if(!S)return;if(S.vh&&S.vh.moi){mdvhSortir(S);return}if(S.barre){mdBarreQuitter(S);return}if(S.vhProche){mdvhMonter(S,S.vhProche);return}if(S.batProche){mdBarrePrendre(S,S.batProche);return}if(S.proche)mdOuvrirCompte(S.proche)}
function mdOuvrirCompte(b){
  var c=b.c, ph=c.live?'live':c.phase;
  mdFermer();
  setTimeout(function(){try{if(typeof openPhase==='function')openPhase(ph);if(typeof openAccountPage==='function')openAccountPage(c.cle)}catch(_){}},420);
}

/* ── Chaque image ── */
function mdFrame(S,dt){
  var T=THREE, W=S.W, P=S.p, t=S.t;
  // Les navires : à quai ils tanguent ; au large ils décrivent une boucle dans leur baie.
  var calme=mdCalme();
  S.navires.forEach(function(N){
    var n=N.n;
    if(N.pilote||N.libre||N.distant)return;
    if(N.quai){n.rotation.z=Math.sin(t*.9+N.ph)*.012;n.rotation.x=Math.sin(t*.7+N.ph)*.008;n.position.y=Math.sin(t*1.1+N.ph)*.06;return}
    N.ph+=N.v*dt*(calme?0:1);
    var ca=Math.cos(N.a), sa=Math.sin(N.a), u=Math.cos(N.ph)*N.ra, v=Math.sin(N.ph)*N.rb;
    var x=ca*(N.rc+u)-sa*v, z=sa*(N.rc+u)+ca*v;
    var du=-Math.sin(N.ph)*N.ra*Math.sign(N.v), dv=Math.cos(N.ph)*N.rb*Math.sign(N.v), dx=ca*du-sa*dv, dz=sa*du+ca*dv;
    n.position.set(x,Math.sin(t*1.2+N.rc)*.08,z);n.rotation.y=Math.atan2(dx,dz);
    // Un marchand gîte sous le vent ; une galère qui rame roule à peine.
    n.rotation.z=N.voile?(N.gite+.035*Math.sin(t*.4+N.rc))*Math.sign(N.v):Math.sin(t*.8+N.rc)*.02+.03*Math.sign(N.v);n.rotation.x=Math.sin(t*1.05+N.rc)*.012-.012;
  });
  mdBateauxLibres(S,dt);
  var auVolant=!!(S.vh&&S.vh.moi), aLaBarre=!!S.barre;
  if(S.mode==='marche'){if(auVolant)mdConduire(S,dt);else if(aLaBarre)mdPiloter(S,dt);else mdMarche(S,dt)}
  else mdCielFrame(S,dt);
  mdFlotteSync(S);
  mdRondsMaj(S,dt);
  // Le personnage et son geste (en selle assis, debout dans un char ou à la barre, dans l'eau il nage).
  if(S.geste&&t>S.gesteT)S.geste=null;
  S.moi.position.set(P.x,P.y,P.z);if(!auVolant&&!aLaBarre)S.moi.rotation.y=P.ry;
  mdAnimer(S.moi,dt,P.v,!P.sol,auVolant?mdvhGeste(S.vh.moi.id):aLaBarre?'barre':P.nage?mdNageCode(S):S.geste,t);
  S.moi.visible=!(S.mode==='ciel'&&S.ciel.d>500);
  // Le ciel, l'heure, la pluie ; la mer suit le vent.
  var cp=S.cam.position;
  mdCielMaj(S,dt,cp);mdEauMaj(S);
  // Les détails proches de la caméra : édifices en pièces, arbres, herbe.
  var foc=S.mode==='marche'?new T.Vector3(P.x,P.y,P.z):new T.Vector3(S.ciel.tx,0,S.ciel.tz);
  var ref=S.mode==='marche'?cp:{x:S.ciel.tx,y:cp.y,z:S.ciel.tz};
  if(S.inst)S.inst.maj(ref,dt);
  if(S.foret)S.foret.maj(cp,dt);
  if(S.herbe&&S.mode==='marche')S.herbe.maj(P);
  if(S.trafic)S.trafic.maj(dt,cp,S.mode==='marche'?P:null);
  if(S.montures)mdvhFrame(S,dt);
  if(S.pnj)mdPnjFrame(S,dt);
  // Le soleil (ou la lune) suit le joueur : des ombres nettes là où l'on regarde.
  var L=(S.ciel2&&S.ciel2.lumiere)||new T.Vector3(.4,.8,.3), Ld=L.y<.08?new T.Vector3(L.x,.08,L.z).normalize():L;
  S.dl.position.copy(Ld).multiplyScalar(450).add(foc);S.dl.target.position.copy(foc);
  var ext=S.mode==='marche'?85:Math.min(420,S.ciel.d*.5);var c2=S.dl.shadow.camera;if(Math.abs(c2.right-ext)>1){c2.left=-ext;c2.right=ext;c2.top=ext;c2.bottom=-ext;c2.updateProjectionMatrix()}
  S.dl.castShadow=S.dl.intensity>.05;
  if(typeof mdReseauFrame==='function')mdReseauFrame(S,dt);
  mdCrochets('image',S,dt);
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
  // Au pas de course par défaut, au sprint avec Maj (ou le pouce au bord du pad) ; un pouce léger fait marcher. À la
  // nage, 2 m/s (3,2 avec Maj) ; dans l'eau jusqu'à la taille, on avance moins vite.
  var vite=K.run||(j&&Math.hypot(j.x,j.y)>.92), dansEau=!!(P.nage||P.mouille);
  var vmax=P.nage?(vite?3.2:2):(vite?7.6:4.8)*(P.mouille?.55:1);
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
      var s=mdSolPied(S,x,z,P.y,dansEau);if(!s.ok)return false;
      // L'eau : d'un ponton, d'un quai, d'une plage on y entre ; d'un pont, pas par-dessus le garde-corps.
      if(s.eau)return !(P.pont&&P.pont.type!=='ponton'&&!P.nage);
      // On sort de l'eau sur une plage ou un ponton ; un quai trop haut ne se grimpe pas.
      if(P.nage)return s.y<1.35;
      if(P.sol&&s.y-P.y>.55)return false;
      return true;
    };
    // Glisser le long des obstacles plutôt que de s'arrêter net.
    if(!ok(nx,nz)){if(ok(nx,P.z))nz=P.z;else if(ok(P.x,nz))nx=P.x;else{nx=P.x;nz=P.z;P.v*=.3}}
    var obs=mdObstacles(S,nx,nz), Q={x:nx,z:nz};
    for(var it=0;it<2;it++)for(var i=0;i<obs.length;i++){var o=obs[i];if(P.y>mdHautObs(S,o)-.2)continue;mdRepousse(o,Q,.35)}
    if(dansEau)mdBateauxRepousse(S,Q,.45);
    nx=Q.x;nz=Q.z;
    if(mdSolPied(S,nx,nz,P.y,dansEau).ok){P.x=nx;P.z=nz}
  }
  // Le sol, la mer, la gravité, le saut.
  var sp=mdSolPied(S,P.x,P.z,P.y,dansEau);if(!sp.ok)sp={y:P.y,ok:true};
  P.pont=sp.pont?sp.P:null;
  var profond=!!(sp.eau&&sp.nage);
  if(profond&&P.nage){
    // On nage : en surface, sans gravité ; des ronds autour de soi quand on avance.
    P.y+=((P.v>.4?MD_NAGE_Y:MD_NAGE_Y_PLACE)+Math.sin(S.t*1.7)*.045-P.y)*Math.min(1,dt*3);P.sol=true;P.vy=0;
    if(P.v>.3){S.rondT=(S.rondT||0)-dt;if(S.rondT<=0){S.rondT=.6+Math.random()*.35;mdEclabousser(S,P.x-Math.sin(P.ry)*.6,P.z-Math.cos(P.ry)*.6,.5)}}
  }else{
    // On reprend pied (la plage) ou l'on remonte (un ponton) ; sinon on marche, on saute, on tombe.
    if(P.nage){P.nage=false;P.vy=0;P.y=Math.max(P.y,sp.y)}
    var sol=sp.y;
    if(K.saut&&P.sol){P.vy=5.2;P.sol=false}
    P.vy-=16*dt;P.y+=P.vy*dt;
    var vy0=P.vy;
    if(P.y<=sol){P.y=sol;P.vy=0;P.sol=true}else if(P.y-sol>.08)P.sol=false;
    // Dans l'eau profonde (on y est tombé, ou l'on n'a plus pied) : on nage, avec une éclaboussure.
    if(profond&&P.y<=MD_NAGE_Y+.3){P.nage=true;P.sol=true;P.vy=0;mdEclabousser(S,P.x,P.z,vy0<-3?Math.min(2.4,-vy0*.2):.8)}
  }
  P.mouille=!!sp.eau&&!P.nage;
  if(P.nage!==!!S.nageVu){S.nageVu=P.nage;if(typeof mdReseauPousser==='function')mdReseauPousser(S,true)}
  // La caméra : derrière et au-dessus, rapprochée si un relief s'interpose.
  mdCamSuivre(S,dt,P.x,P.y+(P.nage?1.25:1.55),P.z,S.camDist,S.camPitch);
  // Où es-tu ? Et quel bâtiment est devant toi ?
  var il=mdIleDe(W,P.x,P.z), z0=il?(il.hub?'Cnossos':il.nom):'En mer';
  if(mdSurPont(W,P.x,P.z))z0='Sur le pont'+(il&&!il.hub?' de '+il.nom:'');
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
  // Un cheval attaché ou un char attelé juste à côté : on peut le prendre (il passe avant la fiche d'un édifice).
  var gv=MDVH&&S.garees&&!dansEau?mdvhProche(S):null;
  if(gv!==S.vhProche){S.vhProche=gv;S.proche=gv?null:undefined;if(gv)mdvhInvite(S,gv)}
  if(gv)return;
  // Un bateau à quai (ou laissé au large) juste à côté : on peut prendre la barre.
  var bp=mdBateauProche(S);
  if(bp!==S.batProche){S.batProche=bp;S.proche=bp?null:undefined;if(bp)mdBateauInvite(S,bp);else{var mie=document.getElementById('md-invite');if(mie&&!mie.classList.contains('info'))mdInvite(S,null)}}
  if(bp)return;
  if(dansEau){if(S.proche){S.proche=null;mdInvite(S,null)}return}
  var proche=null, dmin=11;
  S.batis.forEach(function(b){var d=Math.hypot(b.x-P.x,b.z-P.z);if(d<dmin){dmin=d;proche=b}});
  if(proche!==S.proche){S.proche=proche;
    if(proche)mdInvite(S,'<b>'+mdE(proche.c.nom)+'</b><span>'+mdE(proche.c.f||'')+'</span><button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Ouvrir la fiche</button>');
    else{var mie=document.getElementById('md-invite');if(mie&&!mie.classList.contains('info'))mdInvite(S,null)}}
}
/* La caméra qui suit (à pied comme en selle) : derrière et au-dessus de la cible, rapprochée si un relief s'interpose. */
function mdCamSuivre(S,dt,tx,ty,tz,dist,pitch){
  var T=THREE, W=S.W;
  // Un mur ou une colline derrière : la caméra monte d'abord (vue plongeante), et ne se rapproche qu'en dernier.
  var libre=function(pi,dd){var c=Math.cos(pi);for(var k=1;k<=10;k++){var f=k/10*dd, x=tx+Math.sin(S.camYaw)*c*f, z=tz+Math.cos(S.camYaw)*c*f, y=ty+Math.sin(pi)*f;
      if(y<Math.max(mdHaut(W,x,z),0)+.6)return f-.6;
      var ob=mdObstacles(S,x,z);for(var q=0;q<ob.length;q++){var o=ob[q];if(o.r<.6||o.auto)continue;if(mdDedans(o,x,z,.95)&&y<mdHautObs(S,o))return f-.8}}return dd};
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
  var il=mdIleDe(S.W,C.tx,C.tz), z0=il?(il.hub?'Cnossos':il.nom):'L’archipel';
  if(C.d>600)z0='L’archipel';
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
}

/* ── La mini-carte : la mer, les îles, les îlots et les rues, les ponts, tes édifices. ── */
function mdMinimapPrep(S){
  var cv=document.getElementById('md-mini');if(!cv)return;
  var N=cv.width, k=N/(MD_ANNEAU*2+MD_ILE_R*2.7), off=document.createElement('canvas');off.width=off.height=N;var x=off.getContext('2d');
  x.fillStyle='#0E2A33';x.beginPath();x.arc(N/2,N/2,N/2,0,Math.PI*2);x.fill();
  x.save();x.translate(N/2,N/2);x.scale(k,k);
  [S.W.hub].concat(S.W.iles).forEach(function(il){
    x.beginPath();for(var i=0;i<=64;i++){var a=i/64*Math.PI*2, r=mdRayonCote(il,a)*.98;x[i?'lineTo':'moveTo'](il.x+Math.cos(a)*r,il.z+Math.sin(a)*r)}
    x.fillStyle=il.hub?'#9C9688':(il.nbComptes?'#5F7F45':'#4E5E50');x.fill();
    var U=il.urb;
    if(U.type==='grille'){x.fillStyle='rgba(225,220,205,.55)';U.ilots.forEach(function(B){var c=mdMonde(U,B.u,B.v);x.save();x.translate(c.x,c.z);x.rotate(Math.atan2(U.uz,U.ux));x.fillRect(-MD_ILOT/2,-MD_ILOT/2,MD_ILOT,MD_ILOT);x.restore()})}
    else{x.fillStyle='rgba(225,220,205,.55)';x.beginPath();x.arc(0,0,MD_ETOILE.place,0,Math.PI*2);x.fill();
      x.strokeStyle='rgba(30,32,36,.7)';x.lineWidth=8;[MD_ETOILE.b1,MD_ETOILE.b2,MD_ETOILE.quai].forEach(function(A){x.beginPath();x.arc(0,0,(A[0]+A[1])/2,0,Math.PI*2);x.stroke()})}
  });
  x.strokeStyle='rgba(225,220,205,.75)';
  S.W.tous.forEach(function(P){x.lineWidth=Math.max(3,P.l*.8);x.beginPath();x.moveTo(P.x0,P.z0);x.lineTo(P.x1,P.z1);x.stroke()});
  x.fillStyle='#E9C25A';x.beginPath();x.arc(0,0,14,0,Math.PI*2);x.fill();
  S.W.iles.forEach(function(il){if(il.tour){x.fillStyle='#B8C8D8';x.fillRect(il.tour.x-8,il.tour.z-8,16,16)}});
  S.batis.forEach(function(b){x.fillStyle=/crame/.test(b.k)?'#8E3A3E':b.c.live?'#8B5CF6':b.c.phase==='funded'?'#2FCB6E':'#E8E8EC';x.fillRect(b.x-4,b.z-4,8,8)});
  x.restore();
  S.miniFond=off;S.miniK=k;
  // Le logo de chaque firme sur sa tour, cerclé de sa couleur (dès qu'il est chargé).
  if(typeof mdeLogo==='function')S.W.iles.forEach(function(il){mdeLogo(il).then(function(im){if(!im||MD!==S)return;
    var p=il.tour||{x:il.x,z:il.z}, cx=N/2+p.x*k, cz=N/2+p.z*k, r=8.5;
    x.save();x.fillStyle='#0D0D0F';x.beginPath();x.arc(cx,cz,r,0,Math.PI*2);x.fill();x.strokeStyle=mdeCouleur(il);x.lineWidth=1.6;x.stroke();
    x.beginPath();x.arc(cx,cz,r-1.4,0,Math.PI*2);x.clip();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,cx-r*.7,cz-r*.7,r*1.4,r*1.4);x.restore()})});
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
    +(L.length?'<div class="md-js">'+L.map(function(o){var il=mdIleDe(S.W,o.x,o.z);return '<button type="button" class="md-j" onclick="mdRejoindre(\''+o.uid+'\')"><span class="md-j-a" style="background:#'+('000000'+(mdSkin(o.s).look.haut).toString(16)).slice(-6)+'"></span><span><b>'+mdE(o.p)+'</b><em>'+mdE(mdSkin(o.s).nom)+' · '+(il?(il.hub?'Cnossos':il.nom):'en mer')+'</em></span>'+mdIco('pin')+'</button>'}).join('')+'</div>'
      :'<p class="md-vide">Quand d’autres traders entrent dans le monde, ils apparaissent ici et tu peux les rejoindre.</p>')
    +(S.reseauKo?'<p class="md-vide">La salle commune n’est pas encore ouverte : les autres traders apparaîtront dès qu’elle le sera.</p>':'');
  p.classList.add('on');
}
function mdRejoindre(uid){var S=MD;if(!S)return;var o=S.autres[uid];if(!o)return;mdMode('marche');mdTeleporter(S,o.x+2,o.z+2,0);mdPanFermer()}
