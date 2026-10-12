// Captures de travail du monde antique (pas un test) : node monde-grec.mjs [960 600] [vues séparées par des virgules]
// Vues : ciel, cite, labyrinthe, minotaure, ile, temple, rue, maison, compte, chantier, ruine, pont, arches, nuit, port.
// Les images vont dans shots/grec/ (ou MV_OUT).
import {ouvrir,empireGros,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||960),H=+(process.argv[3]||600), VUES=(process.argv[4]||'ciel,cite,labyrinthe,ile,temple,rue,compte,pont').split(',');
const OUT=process.env.MV_OUT||S+'shots/grec/';fs.mkdirSync(OUT,{recursive:true});
const {p,errs,fin}=await ouvrir(8591+W%17,W,H,false);
p.setDefaultTimeout(300000);
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};
  window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:()=>Promise.resolve(),deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>()=>{}};
  localStorage.setItem('jd-monde-ciel',JSON.stringify({heure:'jour',meteo:'clair'}));
  window.mdSansGuide=true;m3Ouvrir()});
const t0=Date.now();
await p.waitForFunction(()=>window.MD&&MD.raf,{timeout:200000}).catch(()=>{});
console.log('construit en',(Date.now()-t0)/1000,'s');
// Rendu à la main : la boucle est arrêtée, chaque vue pose la caméra puis rend une image.
await p.evaluate(()=>{cancelAnimationFrame(MD.raf);MD.raf=1;window.mvRendre=function(n){for(let i=0;i<(n||2);i++){MD.t+=1/30;mdFrame(MD,1/30)}return MD.renderer.domElement.toDataURL('image/png')}});
const grab=async(nom,code)=>{if(!VUES.includes(nom))return;const t=Date.now();const url=await p.evaluate(code);if(!url)return console.log(nom,'— rien');
  fs.writeFileSync(OUT+nom+'-'+W+'.png',Buffer.from(url.split(',')[1],'base64'));
  const i=await p.evaluate(()=>({calls:MD.renderer.info.render.calls,tri:MD.renderer.info.render.triangles,inst:MD.inst.stats()}));console.log(nom,((Date.now()-t)/1000).toFixed(0)+' s',JSON.stringify(i))};
const marche=`mdMode('marche');`;
await grab('ciel',()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:1100,yaw:.6,pitch:.85};return mvRendre(4)});
await grab('cite',()=>{mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++)mdMarche(MD,1/30);return mvRendre(3)});
await grab('labyrinthe',()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:95,yaw:.3,pitch:1.05};return mvRendre(4)});
await grab('minotaure',()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:18,yaw:MD.minotaure?MD.minotaure.rotation.y:0,pitch:.25};return mvRendre(4)});
await grab('ile',()=>{const il=MD.W.iles[1];const q=mdArrivee(MD,il);mdMode('marche');mdTeleporter(MD,q.x,q.z,q.ry);MD.camYaw=q.ry+Math.PI;MD.camPitch=.15;MD.camDist=8;MD.cle={av:true};for(let i=0;i<90;i++)mdMarche(MD,1/30);MD.cle={};for(let i=0;i<20;i++)mdMarche(MD,1/30);return mvRendre(3)});
await grab('temple',()=>{const il=MD.W.iles[2], t=il.tour;mdMode('ciel');MD.vol=null;MD.ciel={tx:t.x,tz:t.z,ty:0,d:42,yaw:t.ry+.6,pitch:.28};return mvRendre(4)});
await grab('rue',()=>{const il=MD.W.iles[1], U=il.urb, R=U.rues[3];mdMode('marche');mdTeleporter(MD,(R.x0+R.x1)/2,(R.z0+R.z1)/2,Math.atan2(R.x1-R.x0,R.z1-R.z0));MD.camYaw=MD.p.ry+Math.PI;MD.camPitch=.1;MD.camDist=6;for(let i=0;i<20;i++)mdMarche(MD,1/30);return mvRendre(3)});
await grab('compte',()=>{const b=MD.batis.find(b=>b.k==='f-payout')||MD.batis[0], L=b.lot;mdMode('ciel');MD.vol=null;MD.ciel={tx:b.x,tz:b.z,ty:0,d:22,yaw:Math.atan2(L.fx,L.fz)+.5,pitch:.25};return mvRendre(4)});
await grab('chantier',()=>{const b=MD.batis.find(b=>b.k==='c-actif')||MD.batis[0], L=b.lot;mdMode('ciel');MD.vol=null;MD.ciel={tx:b.x,tz:b.z,ty:0,d:22,yaw:Math.atan2(L.fx,L.fz)+.5,pitch:.3};return mvRendre(4)});
await grab('ruine',()=>{const b=MD.batis.find(b=>/crame/.test(b.k))||MD.batis[0], L=b.lot;mdMode('ciel');MD.vol=null;MD.ciel={tx:b.x,tz:b.z,ty:0,d:20,yaw:Math.atan2(L.fx,L.fz)+.5,pitch:.35};return mvRendre(4)});
await grab('maison',()=>{const L=MD.W.iles[1].urb.lots.find(l=>!l.compte&&!l.square);mdMode('ciel');MD.vol=null;MD.ciel={tx:L.x,tz:L.z,ty:0,d:20,yaw:Math.atan2(L.fx,L.fz)+.5,pitch:.22};return mvRendre(4)});
await grab('pont',()=>{const P=MD.W.ponts[1], s=P.L*.45, lx=-P.uz, lz=P.ux;mdMode('ciel');MD.vol=null;MD.ciel={tx:P.x0+P.ux*s,tz:P.z0+P.uz*s,ty:0,d:70,yaw:Math.atan2(lx,lz)+.4,pitch:.1};return mvRendre(4)});
await grab('arches',()=>{const P=MD.W.ponts[1], s=P.L*.35, lx=-P.uz, lz=P.ux;mdMode('ciel');MD.vol=null;MD.ciel={tx:P.x0+P.ux*s,tz:P.z0+P.uz*s,ty:0,d:35,yaw:Math.atan2(lx,lz),pitch:.02};return mvRendre(4)});
await grab('port',()=>{const po=MD.W.hub.urb.ports[0], a=po.a+.75;mdMode('ciel');MD.vol=null;MD.ciel={tx:(po.x0+po.x1)/2,tz:(po.z0+po.z1)/2,ty:0,d:70,yaw:Math.atan2(Math.cos(a),Math.sin(a)),pitch:.32};return mvRendre(4)});
await grab('nuit',()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};const vrai=Date;window.Date=class extends vrai{constructor(...a){super(...(a.length?a:[vrai.UTC(2026,9,10,21,30)]))}static now(){return vrai.UTC(2026,9,10,21,30)}};
  mdcCible(MD);mdcCalculer(MD,0,true);mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++){mdMarche(MD,1/30);mdCielMaj(MD,1/30,MD.cam.position)}const u=mvRendre(6);window.Date=vrai;return u});
console.log(errs.length?'Erreurs :\n'+errs.slice(0,12).join('\n'):'aucune erreur');
await fin();
