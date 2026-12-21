/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — le personnage, ses skins et le niveau du trader (outils/monde/).
   Les skins se débloquent avec le vrai parcours du trader (choix de l'utilisateur) : séances, challenges
   validés, comptes financés, payouts, séries vertes. Le niveau monte avec les mêmes faits.
   Les personnages sont de vrais modèles animés (3d/persos/, fabriqués par outils/monde/persos/ à partir
   des packs CC0 de Quaternius) : un squelette de 65 os, un visage, des tenues texturées, des animations
   capturées (marche, course, sprint, saut, danse, pouce levé, repos). Chaque personnage ne coûte que
   quatre à six dessins (une matière par pièce) et ses animations s'espacent quand il est loin.
   Si le modèle ne se charge pas, le bonhomme d'autrefois prend le relais.
   ══════════════════════════════════════════════════════════════════════ */
/* Les faits du trader, lus dans ses données — ses comptes réels seulement : un compte démo ne débloque ni personnage, ni
   monture, ni niveau (outils/demo/). */
function mdFaits(data){
  data=data||getUserData()||{};
  var A0=data.accounts||{}, A={}, acc=data.accounting||{}, parJour={}, seances=0, val=0, fin=0, live=0;
  Object.keys(A0).forEach(function(n){if(!estDemo(A0[n]))A[n]=A0[n]});
  Object.keys(A).forEach(function(n){
    var a=A[n]||{}, ph=a.phase==='funded'?'funded':'challenge';
    if(ph==='challenge'&&a.state==='passed')val++;
    if(ph==='funded'){fin++;if(a.live)live++}
    if(a.sourceChallengeName&&ph==='funded')val=Math.max(val,0);
    ['challenge','funded'].forEach(function(p){
      ((a[p]||{}).days||[]).forEach(function(d){
        var iso=String(d&&d.date||'').slice(0,10), v=parseFloat(d&&d.pl)||0;
        if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!v)return;
        seances++;parJour[iso]=(parJour[iso]||0)+v;
      });
    });
  });
  // Un financé est né d'un challenge validé, même si ce challenge n'est plus dans la liste.
  Object.keys(A).forEach(function(n){var a=A[n]||{};if(a.phase==='funded'&&a.sourceChallengeName&&!(A[a.sourceChallengeName]&&A[a.sourceChallengeName].state==='passed'))val++});
  var jours=Object.keys(parJour).sort(), serie=0, best=0;
  jours.forEach(function(j){if(parJour[j]>0){serie++;best=Math.max(best,serie)}else serie=0});
  var pays=(acc.payouts||[]).filter(function(p){return Number(p.amount)>0});
  var pay=pays.reduce(function(s,p){return s+Number(p.amount)},0);
  // (l'expérience gagnée par les missions du monde : monde-missions.js)
  var xpM=Math.max(0,Number((data.monde||{}).xp)||0);
  return {seances:seances,val:val,fin:fin,live:live,serie:best,serieNow:serie,pay:pay,nbPay:pays.length,xpM:xpM};
}
/* Le niveau : chaque fait rapporte de l'expérience. */
function mdNiveau(F){
  var xp=Math.round(F.seances*4+F.val*90+F.fin*120+F.live*160+F.nbPay*60+F.pay/40+F.serie*30+(F.xpM||0));
  var n=1;while(xp>=mdSeuil(n+1))n++;
  var a=mdSeuil(n), b=mdSeuil(n+1);
  return {n:n,xp:xp,p:(xp-a)/(b-a),reste:b-xp};
}
function mdSeuil(n){return Math.round(60*(n-1)*(n-1)+40*(n-1))}

/* Les skins. look : les couleurs du bonhomme de secours (et des pastilles) ; p : le vrai personnage —
   t tenue (paysan, rodeur) et v sa planche, ch coiffure par corps (h, f), cc couleur des cheveux, barbe,
   fx recoloration des verts de la tenue {h teinte visée, s, v} ou {gris:1, s, v}, or (le métal devient or),
   cap capuche, epa épaulières, cape (couleur), couronne, cornes, aura (couleur). */
var MD_CHEV={brun:0x3B2618,chatain:0x6A4628,noir:0x1A1512,blond:0xB8925A,roux:0x8A3E1E,gris:0x9A948C};
var MD_SKINS=[
  {id:'recrue',nom:'Citoyen',quoi:'Le premier pas dans l’empire',ok:function(){return true},look:{haut:0xE4DCC8,bas:0x3A2A20,bottes:0x3A2A1E,ceinture:0x5A3E26,col:0xE8E0D0},
    p:{t:'paysan',v:1,ch:{h:'raie',f:'chignons'},cc:MD_CHEV.chatain}},
  {id:'apprenti',nom:'Éphèbe',quoi:'10 séances tradées',ok:function(F){return F.seances>=10},prog:function(F){return [F.seances,10]},look:{haut:0x5E5038,bas:0x2E261E,bottes:0x2A211A,ceinture:0x2B1E14},
    p:{t:'paysan',v:2,ch:{h:'rase',f:'longs'},barbe:true,cc:MD_CHEV.brun,laurier:0x6A8A3A}},
  {id:'conquerant',nom:'Hoplite',quoi:'Un challenge validé',ok:function(F){return F.val>=1},prog:function(F){return [F.val,1]},look:{haut:0x6E5634,bas:0xCFC6B2,bottes:0x4A3222,ceinture:0x1E1A14},
    p:{t:'rodeur',v:3,ch:{h:'raie',f:'longs'},cc:MD_CHEV.blond,casque:{cimier:0x8E2A22},bouclier:{c:0x8E2A22,lance:true}}},
  {id:'finance',nom:'Stratège',quoi:'Un compte financé',ok:function(F){return F.fin>=1},prog:function(F){return [F.fin,1]},look:{haut:0x4E9A3C,bas:0x1E4A26,bottes:0xB07850,ceinture:0x5C3E26,cape:0x1F6A3C},
    p:{t:'rodeur',v:1,ch:{h:'raie',f:'chignons'},cc:MD_CHEV.brun,cape:0x1F5A34,casque:{cimier:0xEDE6D8,travers:true}}},
  {id:'premier',nom:'Thésée',quoi:'Ton premier payout',ok:function(F){return F.nbPay>=1},prog:function(F){return [F.nbPay,1]},look:{haut:0x2B3E6C,bas:0x1C2440,bottes:0xB07850,ceinture:0x1A1612},
    p:{t:'rodeur',v:1,ch:{h:'rase',f:'longs'},barbe:true,cc:MD_CHEV.noir,fx:{h:.61,s:.85,v:.78},or:.6,laurier:0xC9952E,bouclier:{c:0x2A3E6E}}},
  {id:'serie5',nom:'Coureur d’Olympie',quoi:'5 journées vertes d’affilée',ok:function(F){return F.serie>=5},prog:function(F){return [F.serie,5]},look:{haut:0x2F7D3C,bas:0x1E4A26,bottes:0xB07850,ceinture:0x2B2018,aura:0x2FCB6E},
    p:{t:'rodeur',v:1,ch:{h:'raie',f:'chignons'},cc:MD_CHEV.chatain,laurier:0x5E8A3A,aura:0x2FCB6E}},
  {id:'marchand',nom:'Armateur',quoi:'5 payouts',ok:function(F){return F.nbPay>=5},prog:function(F){return [F.nbPay,5]},look:{haut:0x6E2230,bas:0x3A141C,bottes:0xB07850,ceinture:0xD9B44A,cape:0x4A1420},
    p:{t:'rodeur',v:1,ch:{h:'raie',f:'chignons'},barbe:true,cc:MD_CHEV.roux,fx:{h:.975,s:.85,v:.62},or:.75,cape:0x4A1420}},
  {id:'serie10',nom:'Achille',quoi:'10 journées vertes d’affilée',ok:function(F){return F.serie>=10},prog:function(F){return [F.serie,10]},look:{haut:0x8A9098,bas:0x4A4E56,bottes:0xB07850,ceinture:0x2FCB6E,armure:0xB8C0C8,cape:0x1C6A3E,aura:0x4BE08A},
    p:{t:'rodeur',v:1,ch:{h:'rase',f:'rases'},cc:MD_CHEV.blond,fx:{gris:1,s:.12,v:.82},epa:true,cape:0x1C5A36,aura:0x4BE08A,casque:{cimier:0xD9B44A,or:true},bouclier:{c:0x1C2A4A,or:true,lance:true}}},
  {id:'live',nom:'Pythie de Delphes',quoi:'Un compte live',ok:function(F){return F.live>=1},prog:function(F){return [F.live,1]},look:{haut:0x4B2E96,bas:0x2A1E52,bottes:0xB07850,ceinture:0xC4B5FD,aura:0x8B5CF6},
    p:{t:'rodeur',v:1,fx:{h:.74,s:.9,v:.8},cap:true,aura:0x8B5CF6}},
  {id:'chevalier',nom:'Héraclès',quoi:'10 000 $ de payouts',ok:function(F){return F.pay>=10000},prog:function(F){return [Math.round(F.pay),10000]},look:{haut:0xC9B488,bas:0xD8D0BC,bottes:0x6A4A30,ceinture:0xD9B44A,armure:0xD9B44A,cape:0x1F6A3C},
    p:{t:'rodeur',v:3,ch:{h:'raie',f:'chignons'},barbe:true,cc:MD_CHEV.brun,or:1,lion:true}},
  {id:'roi',nom:'Minos, roi de Crète',quoi:'25 000 $ de payouts',ok:function(F){return F.pay>=25000},prog:function(F){return [Math.round(F.pay),25000]},look:{haut:0x5A2A7A,bas:0x2A1E30,bottes:0xB07850,ceinture:0xD9B44A,cape:0x5A2272,aura:0xD9B44A},
    p:{t:'rodeur',v:1,ch:{h:'raie',f:'longs'},barbe:true,cc:MD_CHEV.gris,fx:{h:.82,s:.8,v:.62},or:.9,couronne:true,cape:0x4A1C62,aura:0xD9B44A}},
  {id:'minotaure',nom:'Minotaure',quoi:'50 000 $ de payouts',ok:function(F){return F.pay>=50000},prog:function(F){return [Math.round(F.pay),50000]},look:{haut:0x1E1E22,bas:0x141418,bottes:0x2A2A2E,ceinture:0xD9B44A,armure:0x2A2A30,cape:0x111114,aura:0xD9B44A},
    p:{t:'rodeur',v:1,ch:{h:'rase',f:'rases'},barbe:true,cc:MD_CHEV.noir,fx:{gris:1,s:.15,v:.3},or:1,epa:true,cornes:true,cape:0x111114,aura:0xD9B44A}}
];
function mdSkin(id){id=String(id||'').split('.')[0];return MD_SKINS.find(function(s){return s.id===id})||MD_SKINS[0]}
function mdSkinChoisi(F){
  var d=getUserData()||{}, id=(d.monde||{}).skin||'recrue', s=mdSkin(id);
  return s.ok(F||mdFaits(d))?s:MD_SKINS[0];
}
/* L'apparence choisie par le trader (le corps et le teint), gardée avec son skin dans users/{uid}.monde. */
var MD_TEINTS=[{nom:'Clair',c:0xFFFFFF},{nom:'Mat',c:0xE7CDB6},{nom:'Hâlé',c:0xC49A78},{nom:'Brun',c:0x8E6248}];
function mdApparence(){var m=(getUserData()||{}).monde||{};return {corps:m.corps==='f'?'f':'h',teint:Math.max(0,Math.min(3,parseInt(m.teint,10)||0))}}
/* Ce que voient les autres : le skin, le corps et le teint dans un seul champ (« roi.f2 »). */
function mdSkinCode(s,a){return s.id+'.'+(a&&a.corps==='f'?'f':'h')+((a&&a.teint)||0)}
function mdSkinLire(code){var m=/^([a-z0-9]+)(?:\.([hf])([0-3])?)?$/.exec(String(code||''));return {skin:mdSkin(m?m[1]:''),app:{corps:m&&m[2]==='f'?'f':'h',teint:m&&m[3]?+m[3]:0}}}

/* ══ Les vrais personnages ══ */
var MD_PERSOS={pret:{},charge:{},anims:null,tx:{},txP:{},mats:{},env:null,echec:{}};
var MD_PERSOS_URL='/3d/persos/';
// Les allures des animations (mesurées pied posé au sol) : la vitesse de lecture suit la vitesse réelle, les pieds ne glissent pas.
var MD_ALLURE={marche:1.03,course:6.1,sprint:9.5};
var MD_CLIPS={repos:'Idle_Loop',marche:'Walk_Loop',course:'Jog_Fwd_Loop',sprint:'Sprint_Loop',envol:'Jump_Start',air:'Jump_Loop',reception:'Jump_Land',
  danse:'Dance_Loop',bravo:'Yes',bras:'Idle_FoldArms_Loop',tel:'Idle_TalkingPhone_Loop',parle:'Idle_Talking_Loop',conduite:'Driving_Loop',assis:'Sitting_Idle_Loop',nage:'Swim_Fwd_Loop',flotte:'Swim_Idle_Loop'};
var MDT=null; // objets réutilisés à chaque image (pas de déchets pour le ramasse-miettes)
function mdTmp(){if(!MDT){var T=THREE;MDT={q1:new T.Quaternion(),q2:new T.Quaternion(),q3:new T.Quaternion(),v1:new T.Vector3(),v2:new T.Vector3(),v3:new T.Vector3(),
  haut:new T.Vector3(0,1,0),cote:new T.Vector3(),avant:new T.Vector3(),d1:new T.Vector3(),d2:new T.Vector3(),id:new T.Matrix4()}}return MDT}
function mdPersosScripts(){
  if(mdPersosScripts.p)return mdPersosScripts.p;
  var base=['https://cdn.jsdelivr.net/npm/three@0.128.0/','https://unpkg.com/three@0.128.0/'];
  var un=function(chemin,deja){return deja()?Promise.resolve():m3Script(base.map(function(b){return b+chemin}))};
  mdPersosScripts.p=un('examples/js/libs/meshopt_decoder.js',function(){return !!window.MeshoptDecoder})
    .then(function(){return un('examples/js/loaders/GLTFLoader.js',function(){return !!THREE.GLTFLoader})})
    .then(function(){return window.MeshoptDecoder.ready})
    .catch(function(e){mdPersosScripts.p=null;throw e});
  return mdPersosScripts.p;
}
/* Charger un corps (h ou f) et les animations (une seule fois pour les deux). */
function mdPersosCharger(corps){
  corps=corps==='f'?'f':'h';
  if(MD_PERSOS.pret[corps])return Promise.resolve(MD_PERSOS.pret[corps]);
  if(MD_PERSOS.charge[corps])return MD_PERSOS.charge[corps];
  var p=mdPersosScripts().then(function(){
    var L=new THREE.GLTFLoader();L.setMeshoptDecoder(window.MeshoptDecoder);
    var un=function(f){return new Promise(function(ok,ko){L.load(MD_PERSOS_URL+f,ok,undefined,ko)})};
    if(!MD_PERSOS.animsP)MD_PERSOS.animsP=un('anims.glb').catch(function(e){MD_PERSOS.animsP=null;throw e});
    return Promise.all([un('persos-'+corps+'.glb'),MD_PERSOS.animsP]);
  }).then(function(r){MD_PERSOS.anims=r[1];return (MD_PERSOS.pret[corps]=mdPersoModele(corps,r[0],r[1]))});
  MD_PERSOS.charge[corps]=p;
  p.catch(function(e){delete MD_PERSOS.charge[corps];MD_PERSOS.echec[corps]=(MD_PERSOS.echec[corps]||0)+1;console.warn('monde : personnages indisponibles',e&&e.message||e)});
  return p;
}
/* Le modèle d'un corps : les pièces (géométries partagées par tous les personnages), le squelette au repos,
   les animations re-ciblées sur ses proportions, et quelques repères pour poser cape, couronne et cornes. */
function mdPersoModele(corps,g,a){
  var T=THREE, tpl={corps:corps,geo:{},ordre:[],inv:null,clips:{},repos:{},tete:null,dos:null};
  g.scene.updateMatrixWorld(true);
  var meshes={};
  g.scene.traverse(function(o){
    if(!o.isSkinnedMesh)return;
    meshes[o.name]=o;tpl.geo[o.name]=o.geometry;
    // Les sommets sont quantifiés (la mise à l'échelle est dans le squelette) : une sphère d'encadrement à la main.
    o.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.25);
    if(!tpl.inv){tpl.inv=o.skeleton.boneInverses;tpl.ordre=o.skeleton.bones.map(function(b){return b.name})}
  });
  tpl.racine=g.scene.getObjectByName('root');
  var R={};tpl.racine.traverse(function(b){
    R[b.name]={q:b.quaternion.clone(),p:b.position.clone()};
    tpl.repos[b.name]={qW:b.getWorldQuaternion(new T.Quaternion()),pW:b.getWorldPosition(new T.Vector3())};
  });
  var A={};a.scene.traverse(function(b){A[b.name]={q:b.quaternion.clone(),p:b.position.clone()}});
  a.animations.forEach(function(c){tpl.clips[c.name]=mdCibler(c,A,R)});
  // Les repères, lus sur le modèle au repos : le crâne (et les cheveux), le dos.
  var iTete=tpl.ordre.indexOf('Head');
  var tete=mdSommets(meshes['peau_rodeur'],function(j,w){return j===iTete&&w>.6});
  if(tete.length){
    var ymax=-9,xmin=9,xmax=-9,zmin=9,zmax=-9;tete.forEach(function(p){ymax=Math.max(ymax,p.y);xmin=Math.min(xmin,p.x);xmax=Math.max(xmax,p.x);zmin=Math.min(zmin,p.z);zmax=Math.max(zmax,p.z)});
    var cx=(xmin+xmax)/2, cz=(zmin+zmax)/2, rc=0;
    tete.forEach(function(p){if(p.y>ymax-.075&&p.y<ymax-.03)rc=Math.max(rc,Math.hypot(p.x-cx,p.z-cz))});
    tpl.tete={haut:ymax,cx:cx,cz:cz,r:rc||.09,demi:(xmax-xmin)/2,avant:zmax};
    // Le dessus des cheveux de chaque coiffure (la couronne se pose dessus).
    tpl.cheveux={};Object.keys(meshes).forEach(function(n){if(!/^cheveux_/.test(n))return;var y=-9, rr=0;
      mdSommets(meshes[n]).forEach(function(p){y=Math.max(y,p.y);if(p.y>ymax-.075&&p.y<ymax-.02)rr=Math.max(rr,Math.hypot(p.x-cx,p.z-cz))});tpl.cheveux[n]={haut:y,r:rr}});
  }
  // Le dos : la ligne des épaules et la surface du dos de la tenue, pour accrocher la cape sans qu'elle traverse le corps.
  var ep=tpl.repos.upperarm_l, ep2=tpl.repos.upperarm_r, dos=mdSommets(meshes['tenue_rodeur']), zd=0;
  dos.forEach(function(p){if(Math.abs(p.x)<.17&&p.y>1&&p.y<1.42)zd=Math.min(zd,p.z)});
  if(ep&&ep2)tpl.dos={y:Math.min(ep.pW.y,ep2.pW.y)+.04,demi:Math.abs(ep.pW.x-ep2.pW.x)/2,z:zd||-.12};
  // Le côté droit du personnage (pour le salut de la main droite).
  if(ep2&&tpl.repos.pelvis)tpl.droite=Math.sign(ep2.pW.x-tpl.repos.pelvis.pW.x)||-1;
  return tpl;
}
/* Les sommets d'une pièce au repos, dans l'espace du personnage. Ils sont quantifiés (entiers normalisés, la mise
   à l'échelle est dans les matrices de liaison) : on les remet en mètres à la main, three.js r128 ne le fait pas.
   garde(os, poids) : ne garder que les sommets qui suivent surtout cet os. */
function mdSommets(m,garde){
  if(!m)return [];
  var T=THREE, G=m.geometry, pa=G.attributes.position, si=G.attributes.skinIndex, sw=G.attributes.skinWeight, out=[], v=new T.Vector3(), M=new T.Matrix4();
  var norme=function(a){var r=a.isInterleavedBufferAttribute?a.data.array:a.array;if(!a.normalized)return 1;
    return r instanceof Int16Array?1/32767:r instanceof Uint16Array?1/65535:r instanceof Int8Array?1/127:r instanceof Uint8Array?1/255:1};
  var kp=norme(pa), kw=norme(sw), B=m.skeleton.bones, I=m.skeleton.boneInverses;
  for(var i=0;i<pa.count;i++){
    var j=si.getX(i), w=sw.getX(i)*kw;
    for(var c=1;c<4;c++){var wc=[sw.getY(i),sw.getZ(i),sw.getW(i)][c-1]*kw;if(wc>w){w=wc;j=[si.getY(i),si.getZ(i),si.getW(i)][c-1]}}
    if(garde&&!garde(j,w))continue;
    v.set(pa.getX(i)*kp,pa.getY(i)*kp,pa.getZ(i)*kp).applyMatrix4(m.bindMatrix);
    M.multiplyMatrices(B[j].matrixWorld,I[j]);out.push(v.clone().applyMatrix4(M));
  }
  return out;
}
/* Re-ciblage : chaque rotation d'os est appliquée en écart à la pose de repos du personnage (sa posture à lui),
   le mouvement du bassin à l'échelle de ses jambes. */
function mdCibler(clip,A,R){
  var T=THREE, q=new T.Quaternion(), qa=new T.Quaternion();
  var pistes=clip.tracks.map(function(t){
    var i=t.name.lastIndexOf('.'), nom=t.name.slice(0,i), prop=t.name.slice(i+1), a=A[nom], r=R[nom];if(!a||!r)return null;
    var v=new Float32Array(t.values.length);
    if(prop==='quaternion'){qa.copy(a.q).invert();for(var k=0;k<v.length;k+=4){q.fromArray(t.values,k);q.premultiply(qa).premultiply(r.q);q.toArray(v,k)}}
    else if(prop==='position'){var e=r.p.z/(a.p.z||1);for(var k2=0;k2<v.length;k2+=3){v[k2]=r.p.x+(t.values[k2]-a.p.x)*e;v[k2+1]=r.p.y+(t.values[k2+1]-a.p.y)*e;v[k2+2]=r.p.z+(t.values[k2+2]-a.p.z)*e}}
    else return null;
    return new t.constructor(t.name,t.times,v);
  }).filter(Boolean);
  return new T.AnimationClip(clip.name,clip.duration,pistes);
}
/* Les textures, partagées et chargées au besoin. */
function mdPersoTex(nom,couleur){
  var X=MD_PERSOS.tx;if(X[nom])return X[nom];
  var T=THREE, t=new T.Texture();t.flipY=false;if(couleur)t.encoding=T.sRGBEncoding;t.anisotropy=4;
  MD_PERSOS.txP[nom]=new Promise(function(ok){var im=new Image();im.crossOrigin='anonymous';
    im.onload=function(){t.image=im;t.needsUpdate=true;ok(t)};im.onerror=function(){ok(t)};im.src=MD_PERSOS_URL+'tx/'+nom+'.jpg'});
  return X[nom]=t;
}
function mdPersoTexPrets(){var P=MD_PERSOS.txP;return Promise.all(Object.keys(P).map(function(k){return P[k]}))}
/* Les matières d'un personnage, mises en commun entre tous ceux qui ont le même habit et le même teint. */
function mdPersoMats(corps,p,teint){
  var T=THREE, C=MD_PERSOS.mats, env=MD_PERSOS.env;
  var fixe=function(m,k){m.skinning=true;if(env){m.envMap=env;m.envMapIntensity=k}return m};
  var kP='peau|'+corps+'|'+teint;
  if(!C[kP])C[kP]=fixe(new T.MeshStandardMaterial({map:mdPersoTex('peau_'+corps,1),normalMap:mdPersoTex('peau_'+corps+'_n'),normalScale:new T.Vector2(.8,-.8),
    roughness:.58,metalness:0,color:(MD_TEINTS[teint]||MD_TEINTS[0]).c}),1);
  if(!C.yeux)C.yeux=fixe(new T.MeshStandardMaterial({map:mdPersoTex('yeux',1),roughness:.12,metalness:0}),1);
  var kC='chev|'+(p.cc||MD_CHEV.brun);
  if(!C[kC])C[kC]=fixe(new T.MeshStandardMaterial({map:mdPersoTex('cheveux',1),normalMap:mdPersoTex('cheveux_n'),normalScale:new T.Vector2(1,-1),
    roughness:.62,metalness:0,color:p.cc||MD_CHEV.brun,side:T.DoubleSide}),1);
  var t=p.t||'paysan', fx=p.fx||null, kT='tenue|'+t+'|'+(p.v||1)+'|'+JSON.stringify(fx)+'|'+(p.or||0);
  if(!C[kT]){
    var mT=new T.MeshStandardMaterial({map:mdPersoTex('tenue_'+t+'_'+(p.v||1),1),normalMap:mdPersoTex('tenue_'+t+'_n'),normalScale:new T.Vector2(1,-1),
      roughnessMap:mdPersoTex('tenue_'+t+'_orm'),metalnessMap:mdPersoTex('tenue_'+t+'_orm'),roughness:1,metalness:1,side:T.DoubleSide});
    if(fx||p.or)mdTeinter(mT,fx,p.or||0);
    C[kT]=fixe(mT,1);
  }
  return {peau:C[kP],yeux:C.yeux,cheveux:C[kC],tenue:C[kT]};
}
/* La teinture d'une tenue : seuls les verts de la planche changent (le cuir et le métal restent), et le métal peut devenir or. */
function mdTeinter(m,fx,or){
  var u={mdFx:{value:new THREE.Vector4(fx?(fx.gris?2:1):0,fx&&fx.h||0,fx&&fx.s!=null?fx.s:1,fx&&fx.v!=null?fx.v:1)},mdOr:{value:or||0}};
  m.onBeforeCompile=function(sh){
    sh.uniforms.mdFx=u.mdFx;sh.uniforms.mdOr=u.mdOr;
    sh.fragmentShader='uniform vec4 mdFx;uniform float mdOr;\n'
      +'vec3 mdHsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}\n'
      +'vec3 mdRgb(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}\n'
      +sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'
      +'if(mdFx.x>.5){vec3 s=pow(max(diffuseColor.rgb,vec3(0.)),vec3(1./2.2));vec3 h=mdHsv(s);'
      +'float k=smoothstep(.15,.2,h.x)*(1.-smoothstep(.46,.51,h.x))*smoothstep(.12,.26,h.y);'
      +'vec3 n=mdFx.x<1.5?vec3(mdFx.y,clamp(h.y*mdFx.z,0.,1.),clamp(h.z*mdFx.w,0.,1.)):vec3(h.x,h.y*mdFx.z,h.z*mdFx.w);'
      +'s=mix(s,mdRgb(n),k);diffuseColor.rgb=pow(s,vec3(2.2));}')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'
      +'if(mdOr>0.){float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));float km=clamp((metalnessFactor-.25)*2.2,0.,1.)*mdOr;'
      +'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.66,.24)*(.3+l*1.4),km);roughnessFactor=mix(roughnessFactor,roughnessFactor*.55,km);}');
  };
  m.customProgramCacheKey=function(){return 'mdTenue'};
}
/* Donner la lumière du ciel aux matières (le métal et les yeux en ont besoin pour briller). */
function mdPersosEnv(env){MD_PERSOS.env=env;Object.keys(MD_PERSOS.mats).forEach(function(k){var m=MD_PERSOS.mats[k];m.envMap=env;m.needsUpdate=true})}

/* Un personnage : un groupe que le jeu place et oriente. Le vrai modèle s'y installe dès qu'il est prêt. */
function mdPerso(skin,app){
  var T=THREE, g=new T.Group();
  skin=skin&&skin.id?skin:MD_SKINS[0];app=app||{corps:'h',teint:0};
  g.skin=skin;g.app=app;g.name='md-perso';
  var tpl=MD_PERSOS.pret[app.corps];
  if(tpl)mdPersoInstaller(g,tpl);
  else{
    g.simple=mdPersoSimple(skin.look);g.add(g.simple);
    if((MD_PERSOS.echec[app.corps]||0)<2)mdPersosCharger(app.corps).then(function(t){if(!g.jete&&!g.reel){g.remove(g.simple);mdJeterSimple(g.simple);g.simple=null;mdPersoInstaller(g,t)}}).catch(function(){});
  }
  return g;
}
function mdPersoInstaller(g,tpl){
  var T=THREE, p=g.skin.p||{}, cr=tpl.corps, M=mdPersoMats(cr,p,g.app.teint||0), Z=mdTmp();
  var r=new T.Group();r.name='md-reel';g.add(r);g.reel=r;
  var os=tpl.racine.clone();r.add(os);
  var par={};os.traverse(function(b){par[b.name]=b});
  var sk=new T.Skeleton(tpl.ordre.map(function(n){return par[n]}),tpl.inv);
  var pieces=[];
  var ajoute=function(nom,mat){var geo=tpl.geo[nom];if(!geo)return null;var m=new T.SkinnedMesh(geo,mat);m.name=nom;m.bind(sk,Z.id);m.castShadow=true;r.add(m);pieces.push(m);return m};
  var t=p.t||'paysan';
  ajoute('peau_'+t,M.peau);ajoute('yeux',M.yeux);ajoute('tenue_'+t,M.tenue);
  var ch=p.cap||p.casque||p.lion?null:(p.ch&&p.ch[cr]);
  ajoute(ch?'cheveux_'+ch:'sourcils',M.cheveux);
  if(cr==='h'&&p.barbe)ajoute('barbe',M.cheveux);
  if(p.cap)ajoute('capuche',M.tenue);
  if(p.epa)ajoute('epaulieres',M.tenue);
  r.anim={mixer:new T.AnimationMixer(r),act:{},cur:null,etat:'',tpl:tpl,os:par,air:false,rec:0,immobile:0,variante:null,salut:0,dir:tpl.droite||-1};
  // Les accessoires, fixés aux os.
  var accroche=function(nom){var b=par[nom], h=new T.Object3D(), R=tpl.repos[nom];b.add(h);h.quaternion.copy(R.qW).invert();h.origine=R.pW;return h};
  if(p.cape&&tpl.dos)r.cape=mdCape(accroche('spine_03'),tpl,p.cape);
  if(p.couronne&&tpl.tete)mdCouronne(accroche('Head'),tpl,ch?'cheveux_'+ch:null);
  if(p.cornes&&tpl.tete)mdCornes(accroche('Head'),tpl);
  // (les attributs des héros : le casque, le laurier, le bouclier et la lance, la peau du lion)
  if(p.casque&&tpl.tete)mdCasque(accroche('Head'),tpl,p.casque);
  if(p.laurier&&tpl.tete&&!p.casque)mdLaurier(accroche('Head'),tpl,p.laurier,ch?'cheveux_'+ch:null);
  if(p.bouclier&&tpl.dos)mdBouclier(accroche('spine_03'),tpl,p.bouclier);
  if(p.lion&&tpl.tete&&tpl.dos)mdLion(accroche('spine_03'),accroche('Head'),tpl);
  if(p.aura){var au=new T.Mesh(new T.RingGeometry(.46,.6,48),new T.MeshBasicMaterial({color:p.aura,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}));
    au.rotation.x=-Math.PI/2;au.position.y=.04;g.add(au);g.aura=au}
  r.pieces=pieces;
  return r;
}
/* La cape : une étoffe accrochée aux épaules, qui tombe derrière le dos et se soulève avec la vitesse. */
function mdCape(h,tpl,couleur){
  var T=THREE, D=tpl.dos, C=8, Rn=12, L=D.y-.34, w0=D.demi*1.7, w1=w0*1.5, o=h.origine;
  var g=new T.PlaneGeometry(1,1,C,Rn), p=g.attributes.position, base=new Float32Array(p.count*3);
  for(var j=0;j<=Rn;j++)for(var i=0;i<=C;i++){
    var k=j*(C+1)+i, f=j/Rn, u=i/C*2-1, w=w0+(w1-w0)*f;
    var x=u*w/2, y=D.y-f*L, z=D.z-.035-.07*Math.pow(f,1.4)+.07*u*u*Math.pow(1-f,3);
    base[k*3]=x-o.x;base[k*3+1]=y-o.y;base[k*3+2]=z-o.z;
  }
  p.array.set(base);p.needsUpdate=true;g.computeVertexNormals();
  var m=new T.Mesh(g,new T.MeshStandardMaterial({color:couleur,roughness:.86,metalness:0,side:T.DoubleSide}));
  m.castShadow=true;m.frustumCulled=false;h.add(m);
  return {m:m,base:base,C:C,R:Rn,L:L};
}
function mdCapeAnimer(c,v,t){
  var p=c.m.geometry.attributes.position, b=c.base, course=Math.min(1,v/7), C=c.C;
  for(var j=0;j<=c.R;j++){var f=j/c.R, lev=Math.pow(f,1.6)*(.04+course*.5), mont=f*f*course*.22;
    for(var i=0;i<=C;i++){var k=(j*(C+1)+i)*3;
      p.array[k]=b[k];p.array[k+1]=b[k+1]+mont;p.array[k+2]=b[k+2]-lev+Math.sin(t*4.2+f*5+i*.7)*.022*f*(1+course*1.6)}}
  p.needsUpdate=true;
  if((c.n=(c.n||0)+1)%3===0)c.m.geometry.computeVertexNormals();
}
/* La couronne : un bandeau d'or ciselé de huit fleurons, posé sur les cheveux. */
function mdCouronne(h,tpl,coiffure){
  var T=THREE, H=tpl.tete, o=h.origine, ch=coiffure&&tpl.cheveux&&tpl.cheveux[coiffure];
  var r=Math.max(H.r,ch?ch.r:0)+.01, y=Math.max(H.haut,ch?ch.haut:0)-.064;
  var or=new T.MeshStandardMaterial({color:0xB8862C,metalness:1,roughness:.34,envMap:MD_PERSOS.env,envMapIntensity:.75});
  var g=new T.Group();g.position.set(H.cx-o.x,y-o.y,H.cz-o.z);h.add(g);
  var bande=new T.Mesh(new T.CylinderGeometry(r,r*1.03,.046,40,1,true),or);bande.material.side=T.DoubleSide;g.add(bande);
  var bord=new T.Mesh(new T.TorusGeometry(r*1.02,.006,6,40),or);bord.rotation.x=Math.PI/2;bord.position.y=-.023;g.add(bord);
  for(var i=0;i<8;i++){var a=i/8*Math.PI*2, haut=i%2?.045:.068;
    var f=new T.Mesh(new T.ConeGeometry(.017,haut,4),or);f.position.set(Math.cos(a)*r,.023+haut/2,Math.sin(a)*r);f.rotation.y=-a;g.add(f);
    var bo=new T.Mesh(new T.SphereGeometry(.009,8,6),or);bo.position.set(Math.cos(a)*r,.023+haut+.006,Math.sin(a)*r);g.add(bo)}
  var gemme=new T.MeshStandardMaterial({color:0x9E1B2A,roughness:.18,metalness:.1,emissive:0x2A0508,envMap:MD_PERSOS.env,envMapIntensity:1.2});
  [0,1,2,3].forEach(function(i){var a=i/4*Math.PI*2+Math.PI/2, s=new T.Mesh(new T.SphereGeometry(.011,10,8),gemme);s.scale.z=.55;s.position.set(Math.cos(a)*r*1.01,0,Math.sin(a)*r*1.01);s.lookAt(Math.cos(a)*r*3,0,Math.sin(a)*r*3);g.add(s)});
  g.traverse(function(m){if(m.isMesh)m.castShadow=true});
}
/* Les cornes du Minotaure : deux cornes de taureau, ivoire à la base et sombres à la pointe, qui partent des tempes. */
function mdCornes(h,tpl){
  var T=THREE, H=tpl.tete, o=h.origine;
  var mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0,envMap:MD_PERSOS.env,envMapIntensity:.6});
  [-1,1].forEach(function(s){
    var y0=H.haut-.06, x0=H.cx+s*H.demi*.72, z0=H.cz+.01;
    var cv=new T.CatmullRomCurve3([new T.Vector3(x0,y0,z0),new T.Vector3(x0+s*.09,y0+.015,z0+.03),new T.Vector3(x0+s*.17,y0+.07,z0+.06),new T.Vector3(x0+s*.19,y0+.17,z0+.035)]);
    var N=24, RS=10, g=new T.TubeGeometry(cv,N,.032,RS,false), p=g.attributes.position, col=new Float32Array(p.count*3), c=new T.Vector3();
    var ivoire=new T.Color(0xE9DFC8).convertSRGBToLinear(), noir=new T.Color(0x2A2420).convertSRGBToLinear(), cc=new T.Color();
    for(var i=0;i<=N;i++){var f=i/N, ce=cv.getPointAt(f,c), e=1-f*.86;cc.copy(ivoire).lerp(noir,Math.pow(f,2.2));
      for(var k=0;k<=RS;k++){var q=i*(RS+1)+k;p.setXYZ(q,ce.x+(p.getX(q)-ce.x)*e-o.x,ce.y+(p.getY(q)-ce.y)*e-o.y,ce.z+(p.getZ(q)-ce.z)*e-o.z);col[q*3]=cc.r;col[q*3+1]=cc.g;col[q*3+2]=cc.b}}
    g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
    var m=new T.Mesh(g,mat);m.castShadow=true;h.add(m);
  });
}
/* ── Les attributs des héros (choix de l'utilisateur : « des skins de héros, hoplite, Thésée, Achille… ») : le casque
   corinthien de bronze et son cimier de crin, le bouclier rond (l'aspis) et la lance portés dans le dos, la couronne de
   laurier, la peau du lion de Némée et la massue d'Héraclès. Fixés aux os (la tête, le haut du dos), faits en code. ── */
var MDH_MATS={};
function mdhMat(cle,o){if(MDH_MATS[cle])return MDH_MATS[cle];var T=THREE, m=new T.MeshStandardMaterial(Object.assign({roughness:.5,metalness:0,envMap:MD_PERSOS.env,envMapIntensity:.8},o));MDH_MATS[cle]=m;return m}
function mdhBronze(or){return mdhMat(or?'or':'bronze',or?{color:0xC9952E,metalness:1,roughness:.3,envMapIntensity:.9}:{color:0x7A5532,metalness:.85,roughness:.38,envMapIntensity:.85})}
function mdhOmbre(g){g.traverse(function(m){if(m.isMesh)m.castShadow=true})}
/* Le casque corinthien : la calotte qui enveloppe la tête, le nasal, les paragnathides (les joues), l'ouverture des yeux ;
   le cimier de crin sur son support, d'avant en arrière (ou d'une tempe à l'autre pour un stratège). */
function mdCasque(h,tpl,o){
  var T=THREE, H=tpl.tete, oo=h.origine, br=mdhBronze(o.or), g=new T.Group();g.name='md-casque';g.position.set(H.cx-oo.x,H.haut-.1-oo.y,H.cz-oo.z);h.add(g);
  var r=H.r*1.32+.012;
  var cal=new T.Mesh(new T.SphereGeometry(r,26,18,0,Math.PI*2,0,Math.PI*.62),br);cal.scale.set(1,1.08,1.12);cal.position.y=.012;g.add(cal);
  // (le bas, du menton à la nuque, ouvert en T devant les yeux et la bouche)
  var bas=new T.Mesh(new T.CylinderGeometry(r*.98,r*.9,.12,26,1,true,Math.PI*.22,Math.PI*1.56),br);bas.material.side=T.DoubleSide;bas.scale.z=1.12;bas.position.y=-.06;bas.rotation.y=Math.PI;g.add(bas);
  [-1,1].forEach(function(sg){var j=new T.Mesh(new T.BoxGeometry(.05,.11,.02),br);j.position.set(sg*.035,-.07,r*1.08);j.rotation.y=sg*.5;g.add(j)});
  var nas=new T.Mesh(new T.BoxGeometry(.018,.07,.02),br);nas.position.set(0,-.025,r*1.13);g.add(nas);
  var cr=mdhMat('crin'+o.cimier,{color:o.cimier||0x8E2A22,roughness:.95});
  var sup=new T.Mesh(new T.BoxGeometry(.016,.035,r*1.6),br);sup.position.y=r*1.08+.01;g.add(sup);
  var cim=new T.Mesh(new T.CylinderGeometry(.03,.03,r*2.4,10,1,false,0,Math.PI),cr);cim.rotation.x=Math.PI/2;cim.rotation.z=Math.PI/2;cim.scale.set(1,1,2.6);cim.position.set(0,r*1.1+.05,-.01);
  if(o.travers)cim.rotation.y=Math.PI/2;g.add(cim);
  var queue=new T.Mesh(new T.BoxGeometry(.05,.22,.02),cr);queue.position.set(0,r*.6,-r*1.25);queue.rotation.x=.25;if(!o.travers)g.add(queue);
  mdhOmbre(g);
}
/* La couronne de laurier : des feuilles autour du front (d'or pour un champion). */
function mdLaurier(h,tpl,c,coiffure){
  var T=THREE, H=tpl.tete, oo=h.origine, ch=coiffure&&tpl.cheveux&&tpl.cheveux[coiffure], r=Math.max(H.r,ch?ch.r:0)+.012, y=Math.max(H.haut,ch?ch.haut:0)-.07;
  var m=mdhMat('laurier'+c,c===0xC9952E?{color:c,metalness:1,roughness:.32}:{color:c,roughness:.6,side:T.DoubleSide});
  var g=new T.Group();g.name='md-laurier';g.position.set(H.cx-oo.x,y-oo.y,H.cz-oo.z);h.add(g);
  var f=new T.SphereGeometry(.024,6,4);
  for(var i=0;i<26;i++){var a=-Math.PI*.92+i/25*Math.PI*1.84, x=Math.sin(a)*r, z=-Math.cos(a)*r*-1;
    [-1,1].forEach(function(sg){var l=new T.Mesh(f,m);l.scale.set(.42,.22,1);l.position.set(x,sg*.012,z);l.rotation.set(sg*.5,a+Math.PI/2*sg*.3,0);g.add(l)})}
  mdhOmbre(g);
}
/* Le bouclier rond (l'aspis), la lance : dans le dos (ils ne gênent ni les gestes ni la monture). */
function mdBouclier(h,tpl,o){
  var T=THREE, D=tpl.dos, oo=h.origine, br=mdhBronze(o.or), g=new T.Group();g.name='md-bouclier';g.position.set(-oo.x,D.y-.18-oo.y,D.z-.12-oo.z);h.add(g);
  var R=.42, bo=new T.Mesh(new T.CylinderGeometry(R,R,.035,32),br);bo.rotation.x=Math.PI/2;g.add(bo);
  var bord=new T.Mesh(new T.TorusGeometry(R,.022,6,32),br);g.add(bord);
  var cc=mdhMat('aspis'+o.c,{color:o.c||0x8E2A22,roughness:.6});
  var fond=new T.Mesh(new T.CircleGeometry(R*.86,32),cc);fond.position.z=-.019;fond.rotation.y=Math.PI;g.add(fond);
  // (l'emblème : un taureau stylisé, deux cornes et un mufle, de bronze sur le champ peint)
  var em=new T.Group();em.position.z=-.022;em.rotation.y=Math.PI;g.add(em);
  [-1,1].forEach(function(sg){var c=new T.Mesh(new T.TorusGeometry(.11,.018,6,14,Math.PI*.7),br);c.position.set(sg*.06,.08,0);c.rotation.z=sg>0?-.2:Math.PI+.2;em.add(c)});
  var mu=new T.Mesh(new T.CircleGeometry(.07,16),br);mu.position.y=-.03;em.add(mu);
  if(o.lance){var hs=new T.Mesh(new T.CylinderGeometry(.014,.014,2.3,6),mdhMat('hampe',{color:0x6A4A30,roughness:.8}));hs.position.set(0,.2,.05);hs.rotation.z=.42;g.add(hs);
    var pt=new T.Mesh(new T.ConeGeometry(.03,.2,6),br);pt.position.set(-Math.sin(.42)*1.24,.2+Math.cos(.42)*1.24,.05);pt.rotation.z=.42;g.add(pt)}
  mdhOmbre(g);
}
/* La peau du lion de Némée : la crinière fauve sur les épaules et la tête du lion en capuche ; la massue d'olivier dans le dos. */
function mdLion(h,hd,tpl){
  var T=THREE, D=tpl.dos, oo=h.origine, fv=mdhMat('lion',{color:0xB07A3A,roughness:.95}), cr=mdhMat('criniere',{color:0x6A4220,roughness:1});
  var g=new T.Group();g.name='md-lion';g.position.set(-oo.x,D.y-oo.y,D.z-oo.z);h.add(g);
  var man=new T.Mesh(new T.TorusGeometry(.17,.07,8,18),cr);man.rotation.x=Math.PI/2;man.scale.set(1.25,1,.9);man.position.set(0,.08,.06);g.add(man);
  var dos=new T.Mesh(new T.SphereGeometry(.26,14,10,0,Math.PI*2,0,Math.PI*.55),fv);dos.scale.set(1,1.6,.42);dos.position.set(0,-.12,-.08);dos.rotation.x=Math.PI;g.add(dos);
  var H=tpl.tete, o2=hd.origine, t=new T.Group();t.position.set(H.cx-o2.x,H.haut-.02-o2.y,H.cz-o2.z);hd.add(t);
  var cap=new T.Mesh(new T.SphereGeometry(H.r*1.42,16,12,0,Math.PI*2,0,Math.PI*.55),fv);cap.scale.z=1.25;t.add(cap);
  [-1,1].forEach(function(sg){var o=new T.Mesh(new T.SphereGeometry(.03,8,6),fv);o.position.set(sg*H.r*1.05,.05,-.02);t.add(o)});
  var mu=new T.Mesh(new T.SphereGeometry(.06,10,8),fv);mu.scale.set(1,.7,1.3);mu.position.set(0,.02,H.r*1.4);t.add(mu);
  var ms=new T.Mesh(new T.CylinderGeometry(.06,.025,1,8),mdhMat('massue',{color:0x5A3E26,roughness:.9}));ms.position.set(.12,-.25,-.16);ms.rotation.z=-.5;g.add(ms);
  mdhOmbre(g);mdhOmbre(t);
}

/* Retirer un personnage de la scène : les géométries et matières partagées restent pour les autres. */
function mdPersoJeter(P){
  if(!P)return;P.jete=true;if(P.parent)P.parent.remove(P);
  if(P.simple)mdJeterSimple(P.simple);
  P.traverse(function(o){if(!o.isMesh||o.isSkinnedMesh)return;if(o.geometry)o.geometry.dispose()});
  if(P.reel&&P.reel.anim)P.reel.anim.mixer.stopAllAction();
}
function mdJeterSimple(s){s.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}

/* Les gestes et les allures. v = vitesse (m/s). */
function mdAnimer(P,dt,v,enLair,geste,t){
  if(P.reel){P.reel.guidon=P.userData.guidon||null;mdAnimerReel(P.reel,dt,v,enLair,geste,t)}
  else if(P.simple)mdAnimerSimple(P.simple,dt,v,enLair,geste,t);
  if(P.aura){P.aura.material.opacity=.28+Math.sin(t*2.4)*.12;P.aura.rotation.z=t*.4}
}
function mdAct(A,cle){
  var a=A.act[cle];if(a)return a;
  var c=A.tpl.clips[MD_CLIPS[cle]];if(!c)return null;
  a=A.act[cle]=A.mixer.clipAction(c);
  if(cle==='envol'||cle==='reception'||cle==='bravo'){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}
  return a;
}
function mdJouer(A,cle,fondu,de){
  var a=mdAct(A,cle);if(!a)return null;
  if(A.etat===cle)return a;
  var b=A.cur;
  // Entre deux allures, la foulée continue au même endroit du pas.
  var allure=function(k){return k==='marche'||k==='course'||k==='sprint'};
  a.reset();a.setEffectiveWeight(1);a.setEffectiveTimeScale(1);
  if(de!=null)a.time=de;else if(b&&allure(A.etat)&&allure(cle))a.time=(b.time/b.getClip().duration)*a.getClip().duration;
  a.play();
  if(b&&fondu>0)b.crossFadeTo(a,fondu,false);else if(b)b.stop();
  A.cur=a;A.etat=cle;
  return a;
}
function mdAnimerReel(r,dt,v,enLair,geste,t){
  var A=r.anim, k, fondu=.22;
  // En selle, assis : la pose suit la monture, quelle que soit son allure.
  if(geste==='conduite'||geste==='moto'||geste==='assis'){A.air=false;A.rec=0;A.immobile=0;A.variante=null;A.salut=0;
    var cg=geste==='moto'?'conduite':geste;mdJouer(A,mdAct(A,cg)?cg:'repos',.3);A.mixer.update(dt);
    if(geste!=='assis')mdPoseConduite(r,A,geste==='moto',r.guidon);return}
  // Debout dans un char : la pose du repos, le buste un peu penché vers l'attelage, les mains aux rênes.
  if(geste==='char'){A.air=false;A.rec=0;A.immobile=0;A.variante=null;A.salut=0;
    mdJouer(A,'repos',.3);A.mixer.update(dt);mdPoseConduite(r,A,'char',r.guidon);return}
  // Dans l'eau : la brasse (au rythme de la nage) ou la nage sur place ; à la barre d'un bateau, debout.
  if(geste==='nage'||geste==='flotte'||geste==='barre'){A.air=false;A.rec=0;A.immobile=0;A.variante=null;A.salut=0;
    var an=mdJouer(A,geste==='barre'||!mdAct(A,geste)?'repos':geste,.35);if(an&&geste==='nage')an.setEffectiveTimeScale(Math.max(.6,Math.min(1.5,v/1.9)));
    A.mixer.update(dt);return}
  // L'envol, l'air, la réception.
  if(enLair&&!A.air){A.air=true;A.envolT=0;mdJouer(A,'envol',.08,.1);if(A.cur)A.cur.setEffectiveTimeScale(1.6)}
  else if(!enLair&&A.air){A.air=false;A.rec=v>2.6?.16:.42;mdJouer(A,'reception',.07,.04);if(A.cur)A.cur.setEffectiveTimeScale(1.45)}
  if(A.air){A.envolT+=dt;if(A.etat==='envol'&&A.envolT>.24)mdJouer(A,'air',.18)}
  else if(A.rec>0)A.rec-=dt;
  else{
    if(v>6.2)k='sprint';else if(v>2.6)k='course';else if(v>.18)k='marche';
    else if(geste==='danse')k='danse';else if(geste==='bravo')k='bravo';
    else{
      // Immobile un moment : il croise les bras, téléphone ou parle (une variante à la fois, au hasard).
      A.immobile+=dt;
      if(!A.variante&&A.immobile>9){var V=['bras','tel','parle'];A.variante=V[Math.floor(Math.random()*V.length)];A.varFin=A.immobile+7+Math.random()*5}
      if(A.variante&&A.immobile>A.varFin){A.variante=null;A.immobile=Math.random()*3}
      k=A.variante||'repos';
    }
    if(k!=='repos'&&k!=='bras'&&k!=='tel'&&k!=='parle'){A.immobile=0;A.variante=null}
    var a=mdJouer(A,k,k==='bravo'?.18:fondu);
    if(a){
      if(k==='marche')a.setEffectiveTimeScale(Math.max(.55,Math.min(1.8,v/MD_ALLURE.marche)));
      else if(k==='course')a.setEffectiveTimeScale(Math.max(.5,Math.min(1.15,v/MD_ALLURE.course)));
      else if(k==='sprint')a.setEffectiveTimeScale(Math.max(.6,Math.min(1.1,v/MD_ALLURE.sprint)));
    }
  }
  A.mixer.update(dt);
  // Le salut de la main : le bras droit se lève et la main s'agite (par-dessus l'animation en cours).
  var veut=geste==='salut'&&v<.3&&!A.air?1:0;
  A.salut+=(veut-A.salut)*Math.min(1,dt*7);
  if(A.salut>.01)mdSaluer(r,A,A.salut,t);
  if(r.cape)mdCapeAnimer(r.cape,v,t);
}
/* La pose en selle ou dans un char, retouchée sur les os après l'animation (Driving_Loop est une pose assise, les pieds
   sous les genoux et les mains devant la poitrine) : à cheval, le buste un peu penché, la tête relevée, les mains aux
   rênes et les jambes le long des flancs (guidon : ces places dans le monde, posées par le jeu ; deux os par bras, le coude
   vers l'extérieur ; deux par jambe, le genou vers l'avant) ; debout dans un char (moto = 'char'), les mains aux rênes. */
var MDPC=null;
function mdPoseConduite(r,A,moto,guidon){
  var T=THREE, O=A.os, P=MDPC||(MDPC={q:new T.Quaternion(),av:new T.Vector3(),ht:new T.Vector3(),cd:new T.Vector3(),d:new T.Vector3(),s:new T.Vector3(),e:new T.Vector3(),m:new T.Vector3(),c:new T.Vector3(),p:new T.Vector3()});
  r.updateMatrixWorld(true);r.getWorldQuaternion(P.q);
  P.av.set(0,0,1).applyQuaternion(P.q);P.ht.set(0,1,0).applyQuaternion(P.q);P.cd.set(1,0,0).applyQuaternion(P.q);
  if(!moto){
    P.d.copy(P.av).multiplyScalar(.8).addScaledVector(P.ht,-.6).normalize();
    if(O.calf_l)mdViser(O.calf_l,P.d,1);if(O.calf_r)mdViser(O.calf_r,P.d,1);
    return;
  }
  var pen=guidon&&guidon.pen!=null?guidon.pen:.3;
  if(O.spine_02){P.d.copy(P.ht).multiplyScalar(Math.cos(pen)).addScaledVector(P.av,Math.sin(pen)).normalize();mdViser(O.spine_02,P.d,1)}
  if(O.neck_01){P.d.copy(P.ht).multiplyScalar(Math.cos(.1)).addScaledVector(P.av,Math.sin(.1)).normalize();mdViser(O.neck_01,P.d,1)}
  if(!guidon)return;
  var dr=A.dir||-1;
  [['l',guidon.g,-dr],['r',guidon.d,dr]].forEach(function(c){
    var ua=O['upperarm_'+c[0]], la=O['lowerarm_'+c[0]], ha=O['hand_'+c[0]];if(!ua||!la||!ha||!c[1])return;
    ua.getWorldPosition(P.s);la.getWorldPosition(P.e);ha.getWorldPosition(P.m);
    var l1=P.s.distanceTo(P.e), l2=P.e.distanceTo(P.m);
    // (le poignet se pose 7 cm en deçà de la poignée : c'est la paume qui la tient)
    P.d.subVectors(c[1],P.s);var d=P.d.length();if(d<1e-4)return;P.d.multiplyScalar(1/d);d=Math.max(.05,d-.07);
    d=Math.min(l1+l2-.005,Math.max(Math.abs(l1-l2)+.005,d));
    var a=(l1*l1-l2*l2+d*d)/(2*d), h=Math.sqrt(Math.max(0,l1*l1-a*a));
    P.p.copy(P.cd).multiplyScalar(c[2]).addScaledVector(P.ht,-.6).addScaledVector(P.av,-.3);P.p.addScaledVector(P.d,-P.p.dot(P.d)).normalize();
    P.c.copy(P.s).addScaledVector(P.d,a).addScaledVector(P.p,h);
    P.e.subVectors(P.c,P.s).normalize();mdViser(ua,P.e,1);
    la.getWorldPosition(P.s);P.e.copy(c[1]).addScaledVector(P.d,-.07).sub(P.s).normalize();mdViser(la,P.e,1);
  });
  // (debout dans un char : les jambes restent celles de la pose du repos)
  if(moto==='char')return;
  // Les jambes : chaque cheville à sa place (le long des flancs du cheval : le genou vers l'avant, un peu en dehors).
  if(guidon.pg)[['l',guidon.pg,-dr],['r',guidon.pd,dr]].forEach(function(c){
    var th=O['thigh_'+c[0]], ca=O['calf_'+c[0]], ft=O['foot_'+c[0]];if(!th||!ca||!ft||!c[1])return;
    th.getWorldPosition(P.s);ca.getWorldPosition(P.e);ft.getWorldPosition(P.m);
    var l1=P.s.distanceTo(P.e), l2=P.e.distanceTo(P.m);
    P.d.subVectors(c[1],P.s);var d=P.d.length();if(d<1e-4)return;P.d.multiplyScalar(1/d);
    d=Math.min(l1+l2-.005,Math.max(Math.abs(l1-l2)+.005,d));
    var a=(l1*l1-l2*l2+d*d)/(2*d), h=Math.sqrt(Math.max(0,l1*l1-a*a));
    P.p.copy(P.av).multiplyScalar(.85).addScaledVector(P.ht,.3).addScaledVector(P.cd,c[2]*.35);P.p.addScaledVector(P.d,-P.p.dot(P.d)).normalize();
    P.c.copy(P.s).addScaledVector(P.d,a).addScaledVector(P.p,h);
    P.e.subVectors(P.c,P.s).normalize();mdViser(th,P.e,1);
    ca.getWorldPosition(P.s);P.e.copy(c[1]).sub(P.s).normalize();mdViser(ca,P.e,1);
    P.e.copy(P.av).multiplyScalar(.95).addScaledVector(P.ht,-.25).normalize();mdViser(ft,P.e,1);
  });
}
/* Orienter un os (son axe va de l'articulation à la suivante) vers une direction du monde, avec un poids. */
function mdViser(b,dir,w){
  var Z=mdTmp();
  b.getWorldQuaternion(Z.q1);Z.v1.set(0,1,0).applyQuaternion(Z.q1);
  Z.q2.setFromUnitVectors(Z.v1,dir).multiply(Z.q1);
  b.parent.getWorldQuaternion(Z.q3).invert();Z.q3.multiply(Z.q2);
  b.quaternion.slerp(Z.q3,w);b.updateMatrixWorld(true);
}
function mdSaluer(r,A,w,t){
  var O=A.os, Z=mdTmp(), s=A.dir;
  if(!O.upperarm_r||!O.lowerarm_r)return;
  r.updateMatrixWorld(true);r.getWorldQuaternion(Z.q1);
  Z.cote.set(s,0,0).applyQuaternion(Z.q1);Z.avant.set(0,0,1).applyQuaternion(Z.q1);
  Z.d1.copy(Z.cote).multiplyScalar(.55).addScaledVector(Z.haut,.8).addScaledVector(Z.avant,.16).normalize();
  var b=Math.sin(t*9.5);
  Z.d2.copy(Z.haut).multiplyScalar(.95).addScaledVector(Z.cote,.12+b*.34).addScaledVector(Z.avant,.14).normalize();
  mdViser(O.upperarm_r,Z.d1,w);mdViser(O.lowerarm_r,Z.d2,w);if(O.hand_r)mdViser(O.hand_r,Z.d2,w*.85);
  // La main s'ouvre : les doigts reviennent à leur pose de repos (main tendue), le pouce un peu moins.
  var R=A.tpl.repos0;if(!R){R=A.tpl.repos0={};A.tpl.racine.traverse(function(b){R[b.name]=b.quaternion.clone()})}
  for(var i=0;i<MD_DOIGTS.length;i++){var n=MD_DOIGTS[i]+'_r', b2=O[n];if(b2&&R[n])b2.quaternion.slerp(R[n],w*(i>=12?.6:.9))}
}
var MD_DOIGTS=['index_01','index_02','index_03','middle_01','middle_02','middle_03','ring_01','ring_02','ring_03','pinky_01','pinky_02','pinky_03','thumb_01','thumb_02','thumb_03'];

/* ══ Le bonhomme de secours (si le modèle ne se charge pas) : 1,8 m, articulé. ══ */
function mdPersoSimple(look,peau){
  var T=THREE, g=new T.Group(), L=look||MD_SKINS[0].look;
  var mat=function(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.82},o||{}))};
  var mPeau=mat(peau||0xD9A47E), mHaut=mat(L.haut), mBas=mat(L.bas), mBot=mat(L.bottes,{roughness:.6}), mCei=mat(L.ceinture,{metalness:L.ceinture===0xD9B44A?.9:0,roughness:.45});
  var cyl=function(r1,r2,h,m,n){var x=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n||12),m);x.castShadow=true;return x};
  var sph=function(r,m,sx,sy,sz){var x=new T.Mesh(new T.SphereGeometry(r,14,10),m);x.scale.set(sx||1,sy||1,sz||1);x.castShadow=true;return x};
  var box=function(w,h,d,m){var x=new T.Mesh(new T.BoxGeometry(w,h,d),m);x.castShadow=true;return x};
  var corps=new T.Group();g.add(corps);
  var bassin=new T.Group();bassin.position.y=.95;corps.add(bassin);
  bassin.add(box(.36,.2,.22,mBas));
  var tronc=new T.Group();tronc.position.y=.08;bassin.add(tronc);
  var torse=cyl(.205,.165,.54,mHaut);torse.position.y=.28;torse.scale.z=.66;tronc.add(torse);
  var ceint=cyl(.185,.185,.07,mCei);ceint.position.y=.04;ceint.scale.z=.74;tronc.add(ceint);
  [-1,1].forEach(function(f){var ep=sph(.085,mHaut,1,.9,1);ep.position.set(f*.2,.5,0);tronc.add(ep)});
  var cou=cyl(.055,.065,.12,mPeau);cou.position.y=.6;tronc.add(cou);
  var tete=new T.Group();tete.position.y=.755;tronc.add(tete);
  tete.add(sph(.115,mPeau,1,1.16,1.06));
  var chev=sph(.123,mat(0x3A2618,{roughness:.9}),1.02,.78,1.06);chev.position.set(0,.045,-.018);tete.add(chev);
  var bras=[-1,1].map(function(f){
    var ep=new T.Group();ep.position.set(f*.25,.5,0);tronc.add(ep);
    var b=cyl(.055,.05,.3,mHaut);b.position.y=-.15;ep.add(b);
    var coude=new T.Group();coude.position.y=-.3;ep.add(coude);
    var ab=cyl(.048,.042,.28,mHaut);ab.position.y=-.14;coude.add(ab);
    var main=sph(.046,mPeau,.9,1.25,.75);main.position.y=-.31;coude.add(main);
    return {ep:ep,coude:coude};
  });
  var jambes=[-1,1].map(function(f){
    var hc=new T.Group();hc.position.set(f*.1,-.04,0);bassin.add(hc);
    var cu=cyl(.075,.065,.42,mBas);cu.position.y=-.21;hc.add(cu);
    var ge=new T.Group();ge.position.y=-.42;hc.add(ge);
    var ti=cyl(.062,.055,.4,mBas);ti.position.y=-.2;ge.add(ti);
    var bo=box(.1,.09,.2,mBot);bo.position.set(0,-.43,.03);ge.add(bo);
    return {hc:hc,ge:ge};
  });
  g.os={corps:corps,bassin:bassin,tronc:tronc,tete:tete,bras:bras,jambes:jambes};
  g.phase=0;
  return g;
}
function mdAnimerSimple(P,dt,v,enLair,geste,t){
  var O=P.os;if(!O)return;
  var course=Math.min(1,v/6), amp=v>.15?(.45+course*.45):0;
  P.phase+=dt*(v>.15?(5+v*1.2):0);
  var s=Math.sin(P.phase), c=Math.cos(P.phase);
  O.jambes[0].hc.rotation.x=s*amp;O.jambes[1].hc.rotation.x=-s*amp;
  O.jambes[0].ge.rotation.x=Math.max(0,-c)*amp*1.1;O.jambes[1].ge.rotation.x=Math.max(0,c)*amp*1.1;
  O.bras[0].ep.rotation.x=-s*amp*.8;O.bras[1].ep.rotation.x=s*amp*.8;
  O.bras[0].coude.rotation.x=-.25-course*.6;O.bras[1].coude.rotation.x=-.25-course*.6;
  O.bras[0].ep.rotation.z=.06;O.bras[1].ep.rotation.z=-.06;
  O.bassin.position.y=.95+(v>.15?Math.abs(s)*.05*(1+course):Math.sin(t*1.6)*.006);
  O.tronc.rotation.x=course*.18;
  if(enLair){O.jambes[0].hc.rotation.x=-.6;O.jambes[1].hc.rotation.x=.3;O.jambes[0].ge.rotation.x=.9;O.jambes[1].ge.rotation.x=.5;O.bras[0].ep.rotation.z=.5;O.bras[1].ep.rotation.z=-.5}
  if(geste==='salut'&&v<.3){O.bras[1].ep.rotation.z=-2.7;O.bras[1].ep.rotation.x=0;O.bras[1].coude.rotation.z=Math.sin(t*9)*.45;O.bras[1].coude.rotation.x=0}
  else O.bras[1].coude.rotation.z=0;
  if(geste==='bravo'&&v<.3){O.bras[1].ep.rotation.x=-1.4;O.bras[1].coude.rotation.x=-.2}
  if(geste==='danse'&&v<.3){O.bassin.position.y=.95+Math.abs(Math.sin(t*6))*.08;O.tronc.rotation.z=Math.sin(t*6)*.18;O.bras[0].ep.rotation.z=1.6+Math.sin(t*6)*.5;O.bras[1].ep.rotation.z=-1.6+Math.sin(t*6)*.5}
  else O.tronc.rotation.z=0;
}
