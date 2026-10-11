// Captures de travail du monde (pas un test) : node monde-vues.mjs [1440 900] [base|port|auto|mer|nuit|pluie|tout]
// Les images vont dans shots/vues/ (ou le dossier MV_OUT).
import {ouvrir,empireGros,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900), SC=process.argv[4]||'base';
const OUT=process.env.MV_OUT||S+'shots/vues/';fs.mkdirSync(OUT,{recursive:true});
const {p,errs,fin}=await ouvrir(8571+W%17,W,H,false);
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};
  window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:()=>Promise.resolve(),deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>()=>{}};
  localStorage.setItem('jd-monde-ciel',JSON.stringify({heure:'jour',meteo:'clair'}));
  m3Ouvrir()});
const t0=Date.now();
await p.waitForFunction(()=>window.MD&&MD.raf,{timeout:120000}).catch(()=>{});
console.log('construit en',(Date.now()-t0)/1000,'s');
await p.waitForTimeout(1500);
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
