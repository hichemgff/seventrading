// Captures de travail du monde (pas un test) : node monde-vues.mjs [1440 900] [base|port|nuit|pluie|tout]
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
  const rouler=(id,s)=>`mdVehiculeAppeler('${id}');MD.cle={av:true};for(let i=0;i<${s*30};i++){mdConduire(MD,1/30);MD.trafic.maj(1/30,MD.cam.position,MD.p)}MD.cle={};`;
  await vue('volant',()=>{const ids=mdvhIds('auto');eval(rouler(ids.indexOf('sportive')>=0?'sportive':ids[0],3))},2500);
  await vue('moto',()=>{mdvhSortir(MD,true);const ids=mdvhIds('moto');if(ids.length)eval(rouler(ids[0],3))},2500);
}
if(SC==='nuit'||SC==='tout'){
  await vue('nuit',()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};window.mdcDate=()=>new Date('2026-10-10T21:30:00Z');mdcCible(MD);mdcCalculer(MD,0,true);mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++)mdMarche(MD,1/30)},2500);
}
if(SC==='pluie'||SC==='tout'){
  await vue('pluie',()=>{eval(`MD.ciel2.prefs={heure:'jour',meteo:'pluie'};mdcCible(MD);mdcCalculer(MD,0,true);for(const k of ['couv','pluie','neige','orage','brume'])MD.ciel2.etat[k]=MD.ciel2.cible[k]||0;MD.ciel2.pluieDeja=1;`);mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;for(let i=0;i<30;i++)mdMarche(MD,1/30)},2500);
}
console.log(errs.slice(0,12).join('\n')||'aucune erreur');console.log('FINI');
await fin();
