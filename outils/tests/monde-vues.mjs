// Captures de travail du monde (pas un test) : node monde-vues.mjs [1440 900] [base|port|auto|mer|nuit|pluie|sol|enseignes|sens|tout]
// (plusieurs à la suite : « sol,enseignes »)
// Les images vont dans shots/vues/ (ou le dossier MV_OUT).
import {ouvrir,empireGros,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900), SC=process.argv[4]||'base', SCS=SC.split(',');
// MV_SEUL=sol-rue,sol-plage : seulement ces vues-là (pour les vues posées à la main, chacune indépendante des autres)
const seul=nom=>!process.env.MV_SEUL||process.env.MV_SEUL.split(',').includes(nom);
const OUT=process.env.MV_OUT||S+'shots/vues/';fs.mkdirSync(OUT,{recursive:true});
const {p,errs,fin}=await ouvrir(8571+W%17,W,H,false);
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};
  window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:()=>Promise.resolve(),deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>()=>{}};
  localStorage.setItem('jd-monde-ciel',JSON.stringify({heure:'jour',meteo:'clair'}));
  // (le guide d'arrivée ne s'ouvre pas tout seul : le scénario « sens » le montre)
  window.mdSansGuide=true;
  m3Ouvrir()});
const t0=Date.now();
await p.waitForFunction(()=>window.MD&&MD.raf,{timeout:120000}).catch(()=>{});
console.log('construit en',(Date.now()-t0)/1000,'s');
await p.waitForTimeout(1500);
await p.evaluate(()=>{window.mvCam0=window.mdCamSuivre});
{const t1=Date.now();await p.screenshot({path:OUT+'premiere-'+W+'.png',timeout:300000});console.log('première image en',(Date.now()-t1)/1000,'s');
 const n0=await p.evaluate(()=>MD.t);await p.waitForTimeout(4000);const n1=await p.evaluate(()=>MD.t);console.log('temps du jeu en 4 s :',(n1-n0).toFixed(2));}
const vue=async(nom,f,att)=>{await p.evaluate(f);await p.waitForTimeout(att||1200);await p.screenshot({path:OUT+nom+'-'+W+'.png',timeout:180000});
  const i=await p.evaluate(()=>({calls:MD.renderer.info.render.calls,tri:MD.renderer.info.render.triangles,inst:MD.inst?MD.inst.stats():null}));console.log(nom,JSON.stringify(i))};
const ciel=(o)=>`MD.ciel2.prefs=${JSON.stringify(o)};mdcCible(MD);mdcCalculer(MD,0,true);for(const k of ['couv','pluie','neige','orage','brume'])MD.ciel2.etat[k]=MD.ciel2.cible[k]||0;MD.ciel2.pluieDeja=MD.ciel2.cible.pluie?1:0;`;
if(SC==='base'||SC==='tout'){
  await vue('ciel',()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:1100,yaw:.6,pitch:.85}},2500);
  await vue('cite',()=>{mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++)mdMarche(MD,1/30)},2500);
  await vue('ile',()=>{const il=MD.W.iles[1];const q=mdArrivee(MD,il);mdTeleporter(MD,q.x,q.z,q.ry);MD.camYaw=q.ry+Math.PI;MD.camPitch=.15;MD.camDist=8;MD.cle={av:true};for(let i=0;i<90;i++)mdMarche(MD,1/30);MD.cle={};for(let i=0;i<20;i++)mdMarche(MD,1/30)},2500);
}
if(SC==='port'||SC==='tout'){
  await vue('cite2',()=>{mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++)mdMarche(MD,1/30)},2500);
  await vue('marina',()=>{const p=MD.W.hub.urb.ports[0], a=p.a+.75;mdMode('ciel');MD.vol=null;MD.ciel={tx:(p.x0+p.x1)/2,tz:(p.z0+p.z1)/2,ty:0,d:70,yaw:Math.atan2(Math.cos(a),Math.sin(a)),pitch:.32}},2500);
  await vue('large',()=>{const N=MD.navires.find(n=>n.or)||MD.navires.find(n=>!n.quai);const q=N.n.position;mdMode('ciel');MD.vol=null;MD.ciel={tx:q.x,tz:q.z,ty:0,d:75,yaw:N.n.rotation.y+1.1,pitch:.22}},2500);
  await vue('voilier',()=>{const N=MD.navires.find(n=>n.voile);if(!N)return;const q=N.n.position;mdMode('ciel');MD.vol=null;MD.ciel={tx:q.x,tz:q.z,ty:0,d:55,yaw:N.n.rotation.y+1.9,pitch:.18}},2500);
}
if(SC==='auto'||SC==='tout'){
  // Une rue d'île : les voitures garées et la circulation ; puis au volant d'une voiture, puis d'une moto.
  await vue('rue',()=>{const il=MD.W.iles[1];const q=mdArrivee(MD,il);mdMode('marche');mdTeleporter(MD,q.x,q.z,q.ry);MD.camYaw=q.ry+Math.PI+.5;MD.camPitch=.12;MD.camDist=7;MD.cle={av:true};for(let i=0;i<60;i++)mdMarche(MD,1/30);MD.cle={};for(let i=0;i<10;i++)mdMarche(MD,1/30)},2500);
  await p.evaluate(()=>{window.mvRouler=(id,s)=>{mdVehiculeAppeler(id);
    // Pas la place de l'appeler ici : on prend le véhicule garé le plus proche de la même sorte.
    if(!MD.vh.moi){const cat=MDVH[id].cat, P=MD.p;let b=null,dm=1e9;(MD.garees||[]).forEach(g=>{if(MDVH[g.id].cat!==cat)return;const d=Math.hypot(g.x-P.x,g.z-P.z);if(d<dm){dm=d;b=g}});if(b)mdvhMonter(MD,b)}
    if(!MD.vh.moi)return;MD.cle={av:true};for(let i=0;i<s*30;i++){mdConduire(MD,1/30);MD.trafic.maj(1/30,MD.cam.position,MD.p)}MD.cle={}}});
  // Le véhicule garé le plus proche, vu de près (de trois quarts).
  await vue('garee',()=>{const P=MD.p;let b=null,dm=1e9;(MD.garees||[]).forEach(g=>{const d=Math.hypot(g.x-P.x,g.z-P.z);if(d<dm){dm=d;b=g}});if(!b)return;
    const lx=Math.cos(b.ry), lz=-Math.sin(b.ry), px=b.x+lx*3.4, pz=b.z+lz*3.4;mdMode('marche');mdTeleporter(MD,px,pz,Math.atan2(b.x-px,b.z-pz));
    MD.camYaw=Math.atan2(px-b.x,pz-b.z)+.55;MD.camPitch=.16;MD.camDist=6.5;for(let i=0;i<20;i++)mdMarche(MD,1/30)},2500);
  await vue('volant',()=>{mdMode('marche');const ids=mdvhIds('auto');mvRouler(ids.indexOf('sportive')>=0?'sportive':ids[0],3)},2500);
  await vue('moto',()=>{mdvhSortir(MD,true);const ids=mdvhIds('moto');if(ids.length)mvRouler(ids[0],3)},2500);
}
if(SC==='galerie'){
  // Contrôle des véhicules : les 15 modèles alignés sur une avenue d'île (deux rangées), vus de près, de côté, de loin (version
  // allégée), puis la circulation, puis la nuit. Rendu image par image (la caméra est posée à la main, sans attendre la boucle).
  const grab=async(nom,code)=>{if(!seul(nom))return;const url=await p.evaluate(code);if(!url)return console.log(nom,'— rien');fs.writeFileSync(OUT+nom+'-'+W+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(nom)};
  await p.evaluate(()=>{window.mvCam=mdCamSuivre;window.mdCamSuivre=function(){};
    const il=MD.W.iles[1], q=mdArrivee(MD,il), hx=Math.sin(q.ry), hz=Math.cos(q.ry), lx=hz, lz=-hx;
    mdMode('marche');mdTeleporter(MD,q.x,q.z,q.ry);
    window.mvG={x0:q.x+hx*18,z0:q.z+hz*18,hx,hz,lx,lz,ry:q.ry,y:mdSolMarche(MD.W,q.x+hx*18,q.z+hz*18).y};
    // La circulation part ailleurs le temps de la galerie ; les véhicules garés d'à côté aussi.
    window.mvTrafic=MD.trafic.v.slice();MD.trafic.v.length=0;
    const G=mvG, ids=mdvhIds();window.mvGarees=MD.garees;MD.garees=[];
    ids.forEach((id,k)=>{const rang=k%2, i=Math.floor(k/2), x=G.x0+G.hx*i*7.5+G.lx*(rang?-2.4:2.4), z=G.z0+G.hz*i*7.5+G.lz*(rang?-2.4:2.4);
      MD.garees.push({id,x,y:mdSolMarche(MD.W,x,z).y,z,ry:G.ry+(rang?Math.PI:0)+.0,ci:k%MDR_PEINTURES.length,c:mdvhTeinte(id,k%MDR_PEINTURES.length),col:null})});
    window.mvVue=(px,py,pz,tx,ty,tz,fov)=>{const P=MD.p;P.x=px-(tx-px)*.15;P.z=pz-(tz-pz)*.15;P.y=mdSolMarche(MD.W,P.x,P.z).y;
      MD.cam.fov=fov||50;MD.cam.updateProjectionMatrix();MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);
      const ref={x:px,y:py,z:pz};MD.inst.maj(ref,0,true);MD.foret.maj(ref,0,true);MD.moi.visible=false;
      mdFrame(MD,1/60);MD.moi.visible=false;MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);mdvhFrame(MD,0);MD.renderer.render(MD.scene,MD.cam);
      return MD.renderer.domElement.toDataURL('image/png')};
    window.mvPt=(i,lat,h)=>{const G=mvG;return [G.x0+G.hx*i+G.lx*lat,G.y+h,G.z0+G.hz*i+G.lz*lat]};
  });
  const v=(nom,a,b,fov)=>grab(nom,`(()=>{const A=mvPt(${a}),B=mvPt(${b});return mvVue(A[0],A[1],A[2],B[0],B[1],B[2],${fov||50})})()`);
  // L'enfilade, depuis l'avant ; chaque rangée de côté (de près) ; de haut ; de loin (versions allégées).
  await v('g-enfilade','-9,5,1.7','30,0,.6');
  await v('g-cote-a','5,9,1.5','5,2.4,.7',55);
  await v('g-cote-b','20,9,1.5','20,2.4,.7',55);
  await v('g-cote-c','35,9,1.5','35,2.4,.7',55);
  await v('g-cote-d','12,-9,1.5','12,-2.4,.7',55);
  await v('g-cote-e','30,-9,1.5','30,-2.4,.7',55);
  await v('g-haut','10,14,11','26,0,0',50);
  await v('g-loin','-48,12,4','26,0,.6',32);
  // Le côté, de près, à hauteur d'homme, rangée par rangée, véhicule par véhicule (les huit premiers).
  for(let i=0;i<8;i++)await v('g-pres-'+i,`${i*7.5-4},5.5,1.6`,`${i*7.5},2.4,.8`,50);
  // La circulation : revenue, dix secondes de route, puis un carrefour de l'île.
  await grab('g-trafic',`(()=>{MD.garees=mvGarees;MD.trafic.v.push(...mvTrafic);for(let i=0;i<300;i++)MD.trafic.maj(1/30,MD.cam.position,null);
    const c=MD.trafic.v.filter(c=>!c.anneau&&c.vh).sort((a,b)=>Math.hypot(a.x-mvG.x0,a.z-mvG.z0)-Math.hypot(b.x-mvG.x0,b.z-mvG.z0))[0];if(!c)return '';
    return mvVue(c.x+Math.sin(c.ry+1.2)*9,c.y+2.2,c.z+Math.cos(c.ry+1.2)*9,c.x,c.y+.8,c.z,50)})()`);
  await grab('g-trafic-moto',`(()=>{const c=MD.trafic.v.find(c=>c.vh&&MDVH[c.vh].cat==='moto'&&!c.anneau);if(!c)return '';return mvVue(c.x+Math.sin(c.ry+1.4)*6,c.y+1.8,c.z+Math.cos(c.ry+1.4)*6,c.x,c.y+.7,c.z,50)})()`);
  // La nuit : la même enfilade.
  await grab('g-nuit',`(()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};window.mdcDate=()=>new Date('2026-10-10T21:30:00Z');mdcCible(MD);mdcCalculer(MD,0,true);for(let i=0;i<10;i++)mdCielMaj(MD,1/30,MD.cam.position);
    MD.trafic.v.length=0;MD.garees=[];const ids=mdvhIds(), G=mvG;ids.forEach((id,k)=>{const rang=k%2, i=Math.floor(k/2), x=G.x0+G.hx*i*7.5+G.lx*(rang?-2.4:2.4), z=G.z0+G.hz*i*7.5+G.lz*(rang?-2.4:2.4);MD.garees.push({id,x,y:mdSolMarche(MD.W,x,z).y,z,ry:G.ry+(rang?Math.PI:0),ci:k%MDR_PEINTURES.length,c:mdvhTeinte(id,k%MDR_PEINTURES.length),col:null})});
    const A=mvPt(-9,5,1.7),B=mvPt(30,0,.6);return mvVue(A[0],A[1],A[2],B[0],B[1],B[2],50)})()`);
}
if(SC==='pnj'){
  // Les conducteurs de la circulation (PNJ), la moto garée sur sa béquille, la circulation à droite qui double un véhicule
  // laissé sur la chaussée ; puis les feux la nuit. Caméra posée à la main (la boucle du jeu ne la bouge pas).
  const grab=async(nom,code)=>{if(!seul(nom))return;const url=await p.evaluate(code);if(!url)return console.log(nom,'— rien');if(/^[[{]/.test(url))return console.log(nom,url);fs.writeFileSync(OUT+nom+'-'+W+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(nom)};
  await p.evaluate(()=>{window.mdCamSuivre=function(){};
    window.mvVue=(px,py,pz,tx,ty,tz,fov)=>{const P=MD.p;P.x=px-(tx-px)*.15;P.z=pz-(tz-pz)*.15;P.y=mdSolMarche(MD.W,P.x,P.z).y;
      MD.cam.fov=fov||50;MD.cam.updateProjectionMatrix();MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);
      const ref={x:px,y:py,z:pz};MD.inst.maj(ref,0,true);MD.foret.maj(ref,0,true);MD.moi.visible=false;
      mdFrame(MD,1/60);MD.moi.visible=false;MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);mdvhFrame(MD,0);mdPnjFrame(MD,0);MD.renderer.render(MD.scene,MD.cam);
      return MD.renderer.domElement.toDataURL('image/png')};
    // Faire avancer la circulation et ses conducteurs sans dessiner (la caméra suit le véhicule c, s'il est donné).
    window.mvSim=(n,c,d)=>{for(let i=0;i<n;i++){MD.t+=1/30;if(c)MD.cam.position.set(c.x+Math.cos(c.ry)*(d||7),c.y+1.7,c.z-Math.sin(c.ry)*(d||7));MD.trafic.maj(1/30,MD.cam.position,null);mdPnjFrame(MD,1/30)}};
    window.mvPres=(cat,x,z)=>{const cs=MD.trafic.v.filter(c=>c.vh&&(MDVH[c.vh].cat==='moto')===(cat==='moto')&&!c.anneau&&!c.vir);cs.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));return cs[0]};
    const il=MD.W.iles[1], q=mdArrivee(MD,il);mdMode('marche');mdTeleporter(MD,q.x,q.z,q.ry);window.mvQ=q;
  });
  // Une voiture de la circulation, de trois quarts avant gauche (le conducteur est à gauche) ; puis une moto, de côté.
  await grab('pnj-auto',`(()=>{const c=mvPres('auto',mvQ.x,mvQ.z);if(!c)return '';mvSim(24,c);const a=c.ry+.75;
    return mvVue(c.x+Math.sin(a)*6.2,c.y+1.65,c.z+Math.cos(a)*6.2,c.x,c.y+.95,c.z,48)})()`);
  await grab('pnj-auto2',`(()=>{const c=mvPres('auto',mvQ.x+40,mvQ.z+40);if(!c)return '';mvSim(24,c);const a=c.ry+1.45;
    return mvVue(c.x+Math.sin(a)*5.4,c.y+1.5,c.z+Math.cos(a)*5.4,c.x,c.y+1,c.z,45)})()`);
  await grab('pnj-moto',`(()=>{const c=mvPres('moto',mvQ.x,mvQ.z);if(!c)return '';mvSim(30,c,6);const a=c.ry+1.35;
    return mvVue(c.x+Math.sin(a)*5,c.y+1.5,c.z+Math.cos(a)*5,c.x,c.y+.85,c.z,45)})()`);
  await grab('pnj-moto2',`(()=>{const c=mvPres('moto',mvQ.x,mvQ.z);if(!c)return '';mvSim(45,c,6);const a=c.ry+2.5;
    return mvVue(c.x+Math.sin(a)*5.5,c.y+1.7,c.z+Math.cos(a)*5.5,c.x,c.y+.85,c.z,45)})()`);
  // La moto garée la plus proche, côté béquille (son flanc gauche), de trois quarts arrière.
  await grab('bequille',`(()=>{let b=null,dm=1e9;(MD.garees||[]).forEach(g=>{if(MDVH[g.id].cat!=='moto')return;const d=Math.hypot(g.x-mvQ.x,g.z-mvQ.z);if(d<dm){dm=d;b=g}});if(!b)return '';
    const a=b.ry+2.3;return mvVue(b.x+Math.sin(a)*4,b.y+1.4,b.z+Math.cos(a)*4,b.x,b.y+.55,b.z,45)})()`);
  // Un véhicule laissé au milieu de la voie de droite, devant une voiture de la circulation : elle s'arrête, puis double.
  await grab('depasse-log',`(()=>{
    // (une voiture qui a une longue rue devant elle, la plus proche)
    const cs=MD.trafic.v.filter(q=>q.vh&&MDVH[q.vh].cat==='auto'&&!q.anneau&&!q.vir&&(q.sens>0?q.A.L-q.s:q.s)>26);cs.sort((a,b)=>Math.hypot(a.x-mvQ.x,a.z-mvQ.z)-Math.hypot(b.x-mvQ.x,b.z-mvQ.z));
    const c=cs[0];if(!c)return JSON.stringify({rien:'pas de longue rue'});const av=12;
    const hx=Math.sin(c.ry), hz=Math.cos(c.ry), x=c.x+hx*av, z=c.z+hz*av, M=MDVH.citadine;
    const g={id:'citadine',x,y:c.y,z,ry:c.ry+.15,ci:3,c:mdvhTeinte('citadine',3),col:mdvhObstacle(M,x,z,c.ry+.15),rl:0,laisse:true};MD.garees.push(g);window.mvG=g;window.mvC=c;
    const log=[];for(let t=0;t<14*30;t++){mvSim(1);const ex=g.x-c.x, ez=g.z-c.z, a2=ex*Math.sin(c.ry)+ez*Math.cos(c.ry), la=-ex*Math.cos(c.ry)+ez*Math.sin(c.ry);
      if(t%30===0)log.push([t/30,+a2.toFixed(1),+la.toFixed(2),+c.vit.toFixed(1),+(c.decC||0).toFixed(2),!!c.dep]);
      // (on s'arrête quand la voiture est à hauteur du véhicule laissé : la capture la montre en train de doubler)
      if(c.dep&&Math.abs(a2)<1){log.push(['à côté',+a2.toFixed(1),+la.toFixed(2)]);MD.trafic.v.forEach(q=>q.vmax0=q.vmax);break}}
    // Le plus près : la caisse de la voiture contre celle du véhicule laissé (jamais l'une dans l'autre).
    return JSON.stringify(log)})()`);
  await grab('depasse',`(()=>{if(!window.mvG)return '';const g=mvG, c=mvC, a=g.ry+Math.PI*.5;
    return mvVue(g.x+Math.sin(a)*9-Math.sin(g.ry)*4,g.y+7.5,g.z+Math.cos(a)*9-Math.cos(g.ry)*4,g.x,g.y,g.z,55)})()`);
  // La nuit : des voitures garées face à la caméra, phares et feux allumés.
  await grab('nuit-feux',`(()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};window.mdcDate=()=>new Date('2026-10-10T21:30:00Z');mdcCible(MD);mdcCalculer(MD,0,true);for(let i=0;i<10;i++)mdCielMaj(MD,1/30,MD.cam.position);
    if(!window.mvG)return '';const g=mvG, ids=['coupe','berline','suv','taxi','van','supercar'], hx=Math.sin(g.ry), hz=Math.cos(g.ry), lx=hz, lz=-hx;MD.trafic.v.length=0;
    ids.forEach((id,k)=>{const x=g.x+hx*(8+(k>>1)*7)+lx*(k%2?-2.2:2.2), z=g.z+hz*(8+(k>>1)*7)+lz*(k%2?-2.2:2.2);MD.garees.push({id,x,y:g.y,z,ry:g.ry+Math.PI,ci:k,c:mdvhTeinte(id,k),col:null,rl:0})});
    return mvVue(g.x+hx*1-lx*.5,g.y+1.6,g.z+hz*1-lz*.5,g.x+hx*20,g.y+.7,g.z+hz*20,50)})()`);
}
if(SC==='lod'){
  // La bascule vers la version lointaine (38 m) : six voitures face à la caméra, à 36 m (vrais modèles) puis à 40 m
  // (versions lointaines), le même cadrage. MV_LOD="citadine,police,…" choisit les modèles.
  const grab=async(nom,code)=>{if(!seul(nom))return;const url=await p.evaluate(code);if(!url)return console.log(nom,'— rien');fs.writeFileSync(OUT+nom+'-'+W+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(nom)};
  const ids=(process.env.MV_LOD||'citadine,police,taxi,coupe,ancienne,berline').split(',');
  await p.evaluate((ids)=>{window.mdCamSuivre=function(){};
    const il=MD.W.iles[1], q=mdArrivee(MD,il), hx=Math.sin(q.ry), hz=Math.cos(q.ry), lx=hz, lz=-hx;mdMode('marche');mdTeleporter(MD,q.x,q.z,q.ry);
    MD.trafic.v.length=0;MD.garees=[];
    ids.forEach((id,k)=>{const lat=(k-(ids.length-1)/2)*3, x=q.x+hx*38+lx*lat, z=q.z+hz*38+lz*lat;MD.garees.push({id,x,y:mdSolMarche(MD.W,x,z).y,z,ry:q.ry+Math.PI+.5,ci:7,c:mdvhTeinte(id,7),col:null,rl:0})});
    window.mvL={q,hx,hz};
    window.mvVueL=(recul,fov)=>{const {q,hx,hz}=mvL, px=q.x+hx*(2-recul), pz=q.z+hz*(2-recul), y=mdSolMarche(MD.W,q.x+hx*38,q.z+hz*38).y;
      MD.p.x=px-hx*1.5;MD.p.z=pz-hz*1.5;MD.p.y=mdSolMarche(MD.W,MD.p.x,MD.p.z).y;MD.moi.visible=false;
      MD.cam.fov=fov;MD.cam.updateProjectionMatrix();MD.cam.position.set(px,y+1.7,pz);MD.cam.lookAt(q.x+hx*38,y+.8,q.z+hz*38);
      mdFrame(MD,1/60);MD.moi.visible=false;MD.cam.position.set(px,y+1.7,pz);MD.cam.lookAt(q.x+hx*38,y+.8,q.z+hz*38);mdvhFrame(MD,0);MD.renderer.render(MD.scene,MD.cam);
      return MD.renderer.domElement.toDataURL('image/png')};
  },ids);
  await grab('lod-pres','mvVueL(0,22)');
  await grab('lod-loin','mvVueL(4,2*Math.atan(Math.tan(11*Math.PI/180)*36/40)*180/Math.PI)');
}
if(SCS.includes('sol')){
  // Le sol partout où l'on marche : la rue, le trottoir, un carrefour, la place du Trésor, la nature, la plage, la pente,
  // le pont, le quai, la lisière de la ville, et d'en haut. Caméra posée à la main.
  const grab=async(nom,code)=>{if(!seul(nom))return;const url=await p.evaluate(code);if(!url)return console.log(nom,'— rien');fs.writeFileSync(OUT+nom+'-'+W+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(nom)};
  await p.evaluate(()=>{window.mdCamSuivre=function(){};mdMode('marche');
    const W0=MD.W, il=W0.iles[1], U=il.urb, y=(x,z)=>mdSolMarche(W0,x,z).y;
    window.mvVueS=(px,py,pz,tx,ty,tz,fov)=>{const P=MD.p;P.x=px;P.z=pz;P.y=y(px,pz);MD.moi.visible=false;
      MD.cam.fov=fov||55;MD.cam.updateProjectionMatrix();MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);
      const ref={x:px,y:py,z:pz};MD.inst.maj(ref,0,true);MD.foret.maj(ref,0,true);if(MD.herbe)MD.herbe.maj(P);
      mdFrame(MD,1/60);MD.moi.visible=false;MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);mdvhFrame(MD,0);MD.renderer.render(MD.scene,MD.cam);
      return MD.renderer.domElement.toDataURL('image/png')};
    // Une rue au milieu du damier (ni la place, ni le bord).
    const R=U.rues.slice().sort((a,b)=>Math.hypot((a.x0+a.x1)/2-U.ox-U.ux*35,(a.z0+a.z1)/2-U.oz-U.uz*35)-Math.hypot((b.x0+b.x1)/2-U.ox-U.ux*35,(b.z0+b.z1)/2-U.oz-U.uz*35))[0];
    const L=Math.hypot(R.x1-R.x0,R.z1-R.z0), ux=(R.x1-R.x0)/L, uz=(R.z1-R.z0)/L, lx=-uz, lz=ux;
    const noeud=Object.values(U.noeuds).filter(n=>n.n>=4).sort((a,b)=>Math.hypot(a.x-U.ox,a.z-U.oz)-Math.hypot(b.x-U.ox,b.z-U.oz))[1]||Object.values(U.noeuds)[0];
    const loin=il.vers+Math.PI, rc=mdRayonCote(il,loin);
    let haut={h:-99};for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){const x=il.x+i*8,z=il.z+j*8,h=mdHaut(W0,x,z);if(h>haut.h)haut={x,z,h}}
    const Pn=W0.ponts.find(p=>p.ile===il.id), q=mdArrivee(MD,il);
    const H=W0.hub, aQ=H.urb.radiales[0]+Math.PI/W0.iles.length, rq=mdRayonCote(H,aQ)-3.2;
    // La lisière : l'îlot le plus loin du centre de la ville, son côté vers la nature.
    const B=U.ilots.slice().sort((a,b)=>Math.hypot(b.x-U.ox,b.z-U.oz)-Math.hypot(a.x-U.ox,a.z-U.oz))[0], bx=B.x-U.ox, bz=B.z-U.oz, bl=Math.hypot(bx,bz)||1;
    window.mvS={R,L,ux,uz,lx,lz,noeud,il,loin,rc,haut,Pn,q,H,aQ,rq,B,bx:bx/bl,bz:bz/bl,y};
  });
  const v=(nom,code)=>grab(nom,`(()=>{const S=mvS,y=S.y;${code}})()`);
  await v('sol-rue',`const x=S.R.x0+S.ux*6+S.lx*1.2, z=S.R.z0+S.uz*6+S.lz*1.2;return mvVueS(x,y(x,z)+1.7,z,x+S.ux*16,y(x,z),z+S.uz*16,55)`);
  await v('sol-trottoir',`const m=S.L*.5, x=S.R.x0+S.ux*m+S.lx*5.4, z=S.R.z0+S.uz*m+S.lz*5.4;return mvVueS(x,y(x,z)+1.6,z,x-S.lx*2.6+S.ux*3,y(x,z)-.2,z-S.lz*2.6+S.uz*3,55)`);
  await v('sol-carrefour',`const n=S.noeud;return mvVueS(n.x+7,y(n.x,n.z)+11,n.z+7,n.x,y(n.x,n.z),n.z,55)`);
  await v('sol-place',`const yy=y(0,36);return mvVueS(0,yy+1.7,37,14,yy,28,55)`);
  await v('sol-nature',`const il=S.il, c=Math.cos(S.loin), s=Math.sin(S.loin), x=il.x+c*S.rc*.62, z=il.z+s*S.rc*.62;return mvVueS(x,y(x,z)+1.7,z,il.x+c*S.rc*1.05,0,il.z+s*S.rc*1.05,55)`);
  await v('sol-plage',`const il=S.il, a=S.loin+.25, c=Math.cos(a), s=Math.sin(a), r=mdRayonCote(il,a)-4, x=il.x+c*r, z=il.z+s*r, tx=x-s*14, tz=z+c*14;return mvVueS(x,y(x,z)+1.7,z,tx,0,tz,55)`);
  await v('sol-pente',`const h=S.haut, il=S.il, dx=h.x-il.x, dz=h.z-il.z, d=Math.hypot(dx,dz)||1, x=h.x+dx/d*26, z=h.z+dz/d*26;return mvVueS(x,y(x,z)+1.8,z,h.x,h.h-2,h.z,55)`);
  await v('sol-haut',`const il=S.il, c=Math.cos(S.loin), s=Math.sin(S.loin);return mvVueS(il.x+c*30,75,il.z+s*30,il.x+c*90,0,il.z+s*90,55)`);
  await v('sol-pont',`const q=S.q, hx=Math.sin(q.ry), hz=Math.cos(q.ry), x=q.x+hx*10, z=q.z+hz*10;return mvVueS(x,y(x,z)+1.7,z,q.x-hx*8,y(q.x,q.z),q.z-hz*8,55)`);
  await v('sol-quai',`const H=S.H, a=S.aQ, c=Math.cos(a), s=Math.sin(a), x=c*S.rq, z=s*S.rq;return mvVueS(x,y(x,z)+1.7,z,x-s*20-c*2,y(x,z),z+c*20-s*2,55)`);
  await v('sol-lisiere',`const B=S.B, x=B.x+S.bx*30, z=B.z+S.bz*30;return mvVueS(x,y(x,z)+1.8,z,B.x,y(B.x,B.z),B.z,55)`);
}
if(SCS.includes('enseignes')){
  // Les couleurs des firmes : le portique vu du pont puis de la ville, le médaillon du pylône vu de la Cité, les bannières de
  // l'avenue, le totem de la Cité, la mosaïque de la place ; le portique la nuit ; la vue du ciel (étiquettes et mini-carte).
  const grab=async(nom,code)=>{if(!seul(nom))return;const url=await p.evaluate(code);if(!url)return console.log(nom,'— rien');fs.writeFileSync(OUT+nom+'-'+W+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(nom)};
  await p.evaluate(()=>{window.mdCamSuivre=function(){};mdMode('marche');
    const W0=MD.W, y=(x,z)=>mdSolMarche(W0,x,z).y;
    window.mvVueE=(px,py,pz,tx,ty,tz,fov,nuit)=>{const P=MD.p;P.x=px;P.z=pz;P.y=y(px,pz);MD.moi.visible=false;
      MD.cam.fov=fov||55;MD.cam.updateProjectionMatrix();MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);
      const ref={x:px,y:py,z:pz};MD.inst.maj(ref,0,true);MD.foret.maj(ref,0,true);if(MD.herbe)MD.herbe.maj(P);
      for(let i=0;i<(nuit?8:1);i++){mdFrame(MD,1/60);if(nuit)mdCielMaj(MD,1/30,MD.cam.position)}
      MD.moi.visible=false;MD.cam.position.set(px,py,pz);MD.cam.lookAt(tx,ty,tz);mdvhFrame(MD,0);MD.renderer.render(MD.scene,MD.cam);
      return MD.renderer.domElement.toDataURL('image/png')};
    const il=W0.iles[1], E=MD.enseignes, Pt=E.portiques.find(q=>q.ile===il.id), Pn=W0.ponts.find(q=>q.ile===il.id), Md=E.medaillons.find(q=>q.ile===il.id), To=E.totems.find(q=>q.ile===il.id), Mo=E.mosaiques.find(q=>q.ile===il.id);
    window.mvE={il,Pt,Pn,Md,To,Mo,y,ux:Pn.ux,uz:Pn.uz,lx:-Pn.uz,lz:Pn.ux};
    window.mvEInfo={portiques:E.portiques.map(q=>q.d),totems:E.totems.length,medaillons:E.medaillons.length,mosaiques:E.mosaiques.length,bannieres:E.bannieres,
      sansTotem:W0.iles.filter(i=>!E.totems.some(t=>t.ile===i.id)).map(i=>i.id)};
  });
  console.log('enseignes :',JSON.stringify(await p.evaluate(()=>mvEInfo)));
  await new Promise(r=>setTimeout(r,1500));  // (les logos se chargent, les atlas se repeignent)
  const v=(nom,code)=>grab(nom,`(()=>{const S=mvE,y=S.y;${code}})()`);
  await v('ens-portique',`const P=S.Pt, x=P.x-S.ux*22+S.lx*1.5, z=P.z-S.uz*22+S.lz*1.5;return mvVueE(x,y(x,z)+1.7,z,P.x,P.y+5.2,P.z,55)`);
  await v('ens-portique-dos',`const P=S.Pt, x=P.x+S.ux*16-S.lx*2, z=P.z+S.uz*16-S.lz*2;return mvVueE(x,y(x,z)+1.7,z,P.x,P.y+5.4,P.z,55)`);
  await v('ens-pylone',`const P=S.Pn, M=S.Md, x=P.x0-S.ux*14+S.lx*9, z=P.z0-S.uz*14+S.lz*9;return mvVueE(x,y(x,z)+1.7,z,M.x,M.y-6,M.z,50)`);
  await v('ens-medaillon',`const M=S.Md, x=M.x-S.ux*16, z=M.z-S.uz*16;return mvVueE(x,M.y-2,z,M.x,M.y,M.z,45)`);
  await v('ens-bannieres',`const P=S.Pt, x=P.x+S.ux*5+S.lx*3.2, z=P.z+S.uz*5+S.lz*3.2;return mvVueE(x,y(x,z)+1.7,z,x+S.ux*30+S.lx*.5,y(x,z)+2.6,z+S.uz*30+S.lz*.5,55)`);
  await v('ens-pont',`const P=S.Pn, m=P.L*.3, x=P.x0+S.ux*m-S.lx*2.5, z=P.z0+S.uz*m-S.lz*2.5;return mvVueE(x,y(x,z)+1.7,z,x+S.ux*30+S.lx*2,y(x,z)+2.8,z+S.uz*30+S.lz*2,55)`);
  await v('ens-totem',`const T=S.To;if(!T)return null;const a=S.il.a, x=Math.cos(a)*43-Math.sin(a)*2, z=Math.sin(a)*43+Math.cos(a)*2;return mvVueE(x,y(x,z)+1.7,z,T.x,T.y+2.2,T.z,50)`);
  await v('ens-mosaique',`const M=S.Mo, U=S.il.urb, x=M.x+U.ux*9+U.vx*4, z=M.z+U.uz*9+U.vz*4;return mvVueE(x,y(x,z)+6,z,M.x,y(M.x,M.z),M.z,55)`);
  await p.evaluate(()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};window.mdcDate=()=>new Date('2026-10-10T21:30:00Z');mdcCible(MD);mdcCalculer(MD,0,true)});
  await v('ens-nuit',`const P=S.Pt, x=P.x-S.ux*22+S.lx*1.5, z=P.z-S.uz*22+S.lz*1.5;return mvVueE(x,y(x,z)+1.7,z,P.x,P.y+5.2,P.z,55,true)`);
  await v('ens-nuit-pylone',`const P=S.Pn, M=S.Md, x=P.x0-S.ux*14+S.lx*9, z=P.z0-S.uz*14+S.lz*9;return mvVueE(x,y(x,z)+1.7,z,M.x,M.y-6,M.z,50,true)`);
  await p.evaluate(()=>{window.mdcDate=()=>new Date();MD.ciel2.prefs={heure:'jour',meteo:'clair'};mdcCible(MD);mdcCalculer(MD,0,true);window.mdCamSuivre=window.mvCam0});
  await vue('ens-ciel',()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:MD.W.iles[1].x*.6,tz:MD.W.iles[1].z*.6,ty:0,d:700,yaw:.6,pitch:.8}},3000);
}
if(SCS.includes('sens')){
  // Le sens du jeu, en captures d'écran de la page : le guide d'arrivée, le panneau « Ton empire » (ses onglets), un banc
  // à placer (le fantôme vert), un défi lancé (ses portes, le chrono).
  await p.evaluate(()=>{window.mdCamSuivre=window.mvCam0;const d=getUserData();d.monde=Object.assign({},d.monde,{guide:0})});
  await vue('sens-guide',()=>{mdGuideOuvrir();mdGuideAller(2)},3500);
  await vue('sens-guide2',()=>{mdGuideAller(1)},3500);
  await vue('sens-empire',()=>{mdGuideFermer();mdEmpireOuvrir('empire')},2500);
  await vue('sens-missions',()=>{mdEmpireOuvrir('missions')},1500);
  await vue('sens-embellir',()=>{const d=getUserData();d.monde.or=400;mdEmpireOuvrir('embellir')},1500);
  await vue('sens-defis',()=>{mdEmpireOuvrir('defis')},1500);
  await vue('sens-placer',()=>{mdPanFermer();const b=MD.batis.find(x=>x.ile&&!x.ile.hub);const L=b.lot,fx=L.fx||0,fz=L.fz||1;
    mdTeleporter(MD,L.x+fx*9.5,L.z+fz*9.5,Math.atan2(-fz,fx));MD.camPitch=.32;MD.camDist=8;MD.camYaw=MD.p.ry+Math.PI+.6;for(let i=0;i<10;i++)mdMarche(MD,1/30);mddChoisir('fontaine')},3000);
  await vue('sens-course',()=>{mddAnnuler();mdfLancer('cite-auto');MD.camPitch=.2;MD.camDist=9;MD.cle={av:true};for(let i=0;i<40;i++){mdConduire(MD,1/30);mdfFrame(MD,1/30)}MD.cle={}},3000);
}
if(SC==='siege'){
  // Le conducteur à sa place : une voiture et une moto arrêtées sur l'avenue d'une île, vues de côté de près
  // (la caméra est figée le temps de la capture). MV_SIEGE="dy,dz" décale le siège des voitures pour essayer.
  const off=(process.env.MV_SIEGE||'0,0').split(',').map(Number);
  await p.evaluate(([dy,dz])=>{window.mvCam=mdCamSuivre;for(const k in MDVH)if(MDVH[k].cat==='auto'){const q=MDVH[k].siege;MDVH[k].siege=[q[0],q[1]+dy,q[2]+dz]}},off);
  const ids=(process.env.MV_IDS||'citadine,berline,roadster').split(',');
  for(const [k,id] of ids.entries()){
    // (un endroit par véhicule : celui d'avant reste garé où on l'a laissé)
    await vue('siege-'+id,`(()=>{window.mdCamSuivre=window.mvCam;const il=MD.W.iles[1];const q=mdArrivee(MD,il), f=14+${k}*24;mdMode('marche');mdTeleporter(MD,q.x+Math.sin(q.ry)*f,q.z+Math.cos(q.ry)*f,q.ry);MD.p.ry=q.ry;for(let i=0;i<3;i++)mdMarche(MD,1/30);
      mdVehiculeAppeler('${id}');const V=MD.vh.moi;if(!V)return;for(let i=0;i<30;i++)mdConduire(MD,1/30);
      const M=MDVH[V.id], a=V.ry+Math.PI/2+.5, d=M.cat==='moto'?3.4:4.6;window.mdCamSuivre=function(){};
      MD.cam.position.set(V.x+Math.sin(a)*d,V.y+1.5,V.z+Math.cos(a)*d);MD.cam.lookAt(V.x,V.y+.8,V.z)})()`,2500);
    console.log('siège', id, JSON.stringify(await p.evaluate(()=>MD.vh.moi?{siege:MDVH[MD.vh.moi.id].siege,anim:MD.moi.reel&&MD.moi.reel.anim.etat}:null)));
    await p.evaluate(()=>{window.mdCamSuivre=window.mvCam;mdvhSortir(MD,true)});
  }
}
if(SC==='mer'||SC==='tout'){
  // Au bout d'un ponton de la marina, on avance : on tombe à l'eau et l'on nage ; puis on prend la barre d'un yacht.
  await vue('nage',()=>{const po=MD.W.hub.urb.ports[0], ux=po.x1-po.x0, uz=po.z1-po.z0, L=Math.hypot(ux,uz);mdMode('marche');
    mdTeleporter(MD,po.x0+ux/L*(L-4),po.z0+uz/L*(L-4),Math.atan2(ux,uz));MD.camYaw=Math.atan2(ux,uz)+Math.PI+.6;MD.camPitch=.22;MD.camDist=7;
    MD.cle={av:true};for(let i=0;i<150;i++)mdMarche(MD,1/30);MD.cle={};for(let i=0;i<20;i++)mdMarche(MD,1/30);
    window.mvNage={nage:MD.p.nage,y:MD.p.y,x:MD.p.x,z:MD.p.z}},2500);
  console.log('nage :',JSON.stringify(await p.evaluate(()=>window.mvNage)));
  await vue('barre',()=>{const N=MD.navires.find(n=>n.quai&&/Yacht/.test(n.n.userData.type||''))||MD.navires.find(n=>n.quai);mdTeleporter(MD,N.n.position.x,N.n.position.z,0);
    mdBarrePrendre(MD,N);const B=MD.barre;if(!B)return;
    const pas=(c,n)=>{MD.cle=c;for(let i=0;i<n;i++){mdPiloter(MD,1/30);mdFlotteSync(MD);mdRondsMaj(MD,1/30)}};
    pas({ar:true},60);pas({av:true},90);pas({av:true,g:true},120);pas({av:true},120);MD.cle={};
    window.mvBarre={x:B.x,z:B.z,v:B.v,ry:B.ry,poste:B.poste,info:document.querySelector('#md-vh .md-vh-i')?.textContent||''}},2500);
  console.log('barre :',JSON.stringify(await p.evaluate(()=>window.mvBarre)));
}
if(SC==='nuit'||SC==='tout'){
  await vue('nuit',()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};window.mdcDate=()=>new Date('2026-10-10T21:30:00Z');mdcCible(MD);mdcCalculer(MD,0,true);mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++)mdMarche(MD,1/30)},2500);
}
if(SC==='nuit2'){
  // La nuit sur une avenue d'île, puis au volant (les phares), puis à la barre d'un yacht.
  await p.evaluate(()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};window.mdcDate=()=>new Date('2026-10-10T21:30:00Z');mdcCible(MD);mdcCalculer(MD,0,true)});
  await vue('nuit-ile',()=>{const il=MD.W.iles[1];const q=mdArrivee(MD,il);mdMode('marche');mdTeleporter(MD,q.x+Math.sin(q.ry)*20,q.z+Math.cos(q.ry)*20,q.ry);MD.camYaw=q.ry+Math.PI;MD.camPitch=.1;MD.camDist=7;for(let i=0;i<30;i++){mdMarche(MD,1/30);mdCielMaj(MD,1/30,MD.cam.position)}},2500);
  await vue('nuit-volant',()=>{mdVehiculeAppeler('citadine');if(!MD.vh.moi)return;MD.cle={av:true};for(let i=0;i<60;i++){mdConduire(MD,1/30);mdCielMaj(MD,1/30,MD.cam.position)}MD.cle={};for(let i=0;i<20;i++){mdConduire(MD,1/30);mdCielMaj(MD,1/30,MD.cam.position)}},2500);
  await vue('nuit-ciel',()=>{mdvhSortir(MD,true);mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:520,yaw:.6,pitch:.62};for(let i=0;i<5;i++)mdCielMaj(MD,1/30,MD.cam.position)},2500);
}
if(SC==='pluie'||SC==='tout'){
  await vue('pluie',()=>{eval(`MD.ciel2.prefs={heure:'jour',meteo:'pluie'};mdcCible(MD);mdcCalculer(MD,0,true);for(const k of ['couv','pluie','neige','orage','brume'])MD.ciel2.etat[k]=MD.ciel2.cible[k]||0;MD.ciel2.pluieDeja=1;`);mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;for(let i=0;i<30;i++)mdMarche(MD,1/30)},2500);
}
console.log(errs.slice(0,12).join('\n')||'aucune erreur');console.log('FINI');
await fin();
