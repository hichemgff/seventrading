// Captures de travail du monde antique (pas un test) : node monde-grec.mjs [960 600] [vues séparées par des virgules]
// Vues : ciel, cite, labyrinthe, minotaure, ile, temple, rue, maison, theatre, theatre2, orchestra, stoa, colonnes, compte,
// chantier, ruine, attaches, cavaliers, chars, monte, mener, pont, arches, port, triere, galere, barque, barre, nuit,
// arrivee, dieu, poseidon, place, hermes, jeux, pins, lions (les statues, le départ des Jeux, les pins parasols du quai).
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
await grab('theatre',()=>{const il=MD.W.iles.find(i=>i.theatre), L=il.theatre;mdMode('ciel');MD.vol=null;MD.ciel={tx:L.x,tz:L.z,ty:0,d:34,yaw:L.ry+.5,pitch:.42};return mvRendre(4)});
await grab('theatre2',()=>{const il=MD.W.iles.filter(i=>i.theatre)[2], L=il.theatre;mdMode('ciel');MD.vol=null;MD.ciel={tx:L.x,tz:L.z,ty:0,d:30,yaw:L.ry+Math.PI+.7,pitch:.2};return mvRendre(4)});
await grab('orchestra',()=>{const il=MD.W.iles.find(i=>i.theatre), L=il.theatre, c=Math.cos(L.ry), s=Math.sin(L.ry);mdMode('marche');mdTeleporter(MD,L.x+s*2,L.z+c*2,L.ry+Math.PI);MD.camYaw=L.ry;MD.camPitch=.18;MD.camDist=7;for(let i=0;i<20;i++)mdMarche(MD,1/30);return mvRendre(3)});
await grab('stoa',()=>{const E=(MD.edifices||[]).filter(e=>e.sorte==='stoa'), L=E[3].L;mdMode('ciel');MD.vol=null;MD.ciel={tx:L.x,tz:L.z,ty:0,d:18,yaw:Math.atan2(L.fx,L.fz)+.45,pitch:.18};return mvRendre(4)});
await grab('colonnes',()=>{const b=MD.batis.find(b=>b.k==='f-payout')||MD.batis[0], L=b.lot;mdMode('ciel');MD.vol=null;MD.ciel={tx:b.x+L.fx*3,tz:b.z+L.fz*3,ty:2,d:9,yaw:Math.atan2(L.fx,L.fz)+.35,pitch:.08};return mvRendre(4)});
await grab('attaches',()=>{const g=(MD.garees||[]).find(x=>x.id&&MDVH&&MDVH[x.id]&&MDVH[x.id].cat==='cheval'&&!(x.ile&&x.ile.hub))||(MD.garees||[])[0];if(!g)return null;mdMode('marche');mdTeleporter(MD,g.x+Math.cos(g.ry)*3.2,g.z-Math.sin(g.ry)*3.2,g.ry-Math.PI/2);MD.camYaw=g.ry+Math.PI/2+.5;MD.camPitch=.12;MD.camDist=6;for(let i=0;i<20;i++)mdMarche(MD,1/30);return mvRendre(3)});
await grab('cavaliers',()=>{const c=MD.trafic.v.find(q=>!q.anneau&&MDVH&&MDVH[q.vh]&&MDVH[q.vh].cat==='cheval');if(!c)return null;for(let i=0;i<30;i++)MD.trafic.maj(1/30,MD.cam.position,null);mdMode('ciel');MD.vol=null;MD.ciel={tx:c.x,tz:c.z,ty:0,d:14,yaw:c.ry+2.2,pitch:.16};MD.cam.position.set(c.x+5,c.y+2,c.z+5);return mvRendre(6)});
await grab('chars',()=>{const c=MD.trafic.v.find(q=>!q.anneau&&MDVH&&MDVH[q.vh]&&MDVH[q.vh].cat==='char');if(!c)return null;mdMode('ciel');MD.vol=null;MD.ciel={tx:c.x,tz:c.z,ty:.8,d:11,yaw:c.ry+1.6,pitch:.42};return mvRendre(6)});
await grab('monte',()=>{if(!MDVH)return null;mdMode('marche');mdTeleporter(MD,0,45,Math.PI/2);for(let i=0;i<3;i++)mdMarche(MD,1/30);mdVehiculeAppeler('blanc');const V=MD.vh.moi;if(!V)return null;MD.cle={av:true};for(let i=0;i<50;i++){mdConduire(MD,1/30);mdvhFrame(MD,1/30)}MD.cle={};MD.camYaw=V.ry+Math.PI+.9;MD.camPitch=.1;MD.camDist=5;return mvRendre(4)});
await grab('mener',()=>{if(!MDVH)return null;if(MD.vh&&MD.vh.moi)mdvhSortir(MD,true);mdMode('marche');const av=MD.W.hub.urb.radiales[0];mdTeleporter(MD,Math.cos(av)*56,Math.sin(av)*56,Math.atan2(Math.cos(av),Math.sin(av)));for(let i=0;i<3;i++)mdMarche(MD,1/30);mdVehiculeAppeler('quadrige');const V=MD.vh.moi;if(!V)return null;MD.cle={av:true,run:true};for(let i=0;i<60;i++){mdConduire(MD,1/30);mdvhFrame(MD,1/30)}MD.camYaw=V.ry+Math.PI+.7;MD.camPitch=.12;MD.camDist=8;const u=mvRendre(4);MD.cle={};return u});
await grab('pont',()=>{const P=MD.W.ponts[1], s=P.L*.45, lx=-P.uz, lz=P.ux;mdMode('ciel');MD.vol=null;MD.ciel={tx:P.x0+P.ux*s,tz:P.z0+P.uz*s,ty:0,d:70,yaw:Math.atan2(lx,lz)+.4,pitch:.1};return mvRendre(4)});
await grab('arches',()=>{const P=MD.W.ponts[1], s=P.L*.35, lx=-P.uz, lz=P.ux;mdMode('ciel');MD.vol=null;MD.ciel={tx:P.x0+P.ux*s,tz:P.z0+P.uz*s,ty:0,d:35,yaw:Math.atan2(lx,lz),pitch:.02};return mvRendre(4)});
await grab('port',()=>{const po=MD.W.hub.urb.ports[0], a=po.a+.75;mdMode('ciel');MD.vol=null;MD.ciel={tx:(po.x0+po.x1)/2,tz:(po.z0+po.z1)/2,ty:0,d:70,yaw:Math.atan2(Math.cos(a),Math.sin(a)),pitch:.32};return mvRendre(4)});
await grab('triere',()=>{const N=MD.navires.find(n=>!n.quai&&n.n.userData.type==='Triere')||MD.navires.find(n=>!n.quai);if(!N)return null;for(let i=0;i<20;i++){MD.t+=1/30;mdFrame(MD,1/30)}const q=N.n.position;mdMode('ciel');MD.vol=null;MD.ciel={tx:q.x,tz:q.z,ty:0,d:40,yaw:N.n.rotation.y+1.9,pitch:.2};return mvRendre(4)});
await grab('galere',()=>{const N=MD.navires.find(n=>n.quai&&n.n.userData.type==='Galere')||MD.navires.find(n=>n.quai);if(!N)return null;const q=N.n.position;mdMode('ciel');MD.vol=null;MD.ciel={tx:q.x,tz:q.z,ty:0,d:24,yaw:N.n.rotation.y+2.3,pitch:.22};return mvRendre(4)});
await grab('barque',()=>{const N=MD.navires.find(n=>n.quai&&n.n.userData.type==='Barque');if(!N)return null;const q=N.n.position;mdMode('ciel');MD.vol=null;MD.ciel={tx:q.x,tz:q.z,ty:0,d:11,yaw:N.n.rotation.y+2,pitch:.3};return mvRendre(4)});
await grab('barre',()=>{const N=MD.navires.find(n=>n.quai&&n.n.userData.type==='Galere')||MD.navires.find(n=>n.quai);if(!N)return null;mdMode('marche');const q=N.n.position, d=mdBateauDim(N), c=Math.cos(N.n.rotation.y), s=Math.sin(N.n.rotation.y);
  mdTeleporter(MD,q.x+c*(d.l/2+1.6),q.z-s*(d.l/2+1.6),0);MD.p.nage=true;MD.p.y=MD_NAGE_Y;for(let i=0;i<3;i++)mdMarche(MD,1/30);mdInteragir();if(!MD.barre)return null;MD.cle={av:true};for(let i=0;i<150;i++){MD.t+=1/30;mdPiloter(MD,1/30)}MD.camYaw=MD.barre.ry+Math.PI+.6;MD.camPitch=.15;MD.camDist=10;const u=mvRendre(4);MD.cle={};return u});
await grab('nuit',()=>{MD.ciel2.prefs={heure:'paris',meteo:'clair'};const vrai=Date;window.Date=class extends vrai{constructor(...a){super(...(a.length?a:[vrai.UTC(2026,9,10,21,30)]))}static now(){return vrai.UTC(2026,9,10,21,30)}};
  mdcCible(MD);mdcCalculer(MD,0,true);mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.12;MD.camDist=9;for(let i=0;i<30;i++){mdMarche(MD,1/30);mdCielMaj(MD,1/30,MD.cam.position)}const u=mvRendre(6);window.Date=vrai;
  // (le jour revient pour les vues suivantes)
  MD.ciel2.prefs={heure:'jour',meteo:'clair'};mdcCible(MD);mdcCalculer(MD,0,true);return u});
// Les statues (monde-statues.js) : l'arrivée sur l'agora (les lions du Labyrinthe, les dieux), une statue de près,
// Poséidon au port, la place d'une île (deux statues devant le temple), les hermès d'une stoa.
// (une vue à hauteur d'homme : le joueur caché à la place de l'œil, la caméra posée à la main après chaque image)
await p.evaluate(()=>{window.stat=id=>(MD.sculptures||[]).find(s=>s.id===id);window.mvOeil=function(px,pz,ey,tx,ty,tz,n){mdMode('marche');mdTeleporter(MD,px,pz,0);const y0=Math.max(MD.p.y,0);
  for(let i=0;i<(n||3);i++){MD.t+=1/30;mdFrame(MD,1/30);MD.moi.visible=false;MD.cam.position.set(px,y0+ey,pz);MD.cam.lookAt(tx,ty,tz);MD.cam.updateMatrixWorld();MD.inst.maj(MD.cam.position,0,true);MD.renderer.render(MD.scene,MD.cam)}
  return MD.renderer.domElement.toDataURL('image/png')}});
await grab('arrivee',()=>{mdMode('marche');mdTeleporter(MD,0,37,Math.PI);MD.camYaw=0;MD.camPitch=.1;MD.camDist=6;for(let i=0;i<30;i++)mdMarche(MD,1/30);return mvRendre(3)});
await grab('dieu',()=>{const s=stat('apollon');if(!s)return null;const a=s.ry+.4;return mvOeil(s.x+Math.sin(a)*4.6,s.z+Math.cos(a)*4.6,1.7,s.x,s.y+s.h*.55,s.z)});
await grab('poseidon',()=>{const s=stat('poseidon');if(!s)return null;const a=s.ry+.55;return mvOeil(s.x+Math.sin(a)*13,s.z+Math.cos(a)*13,3.2,s.x,s.y+s.h*.5,s.z)});
await grab('place',()=>{const il=MD.W.iles[1], t=il.tour, U=il.urb, y=t.L.h;return mvOeil(t.x+U.ux*24+U.vx*5,t.z+U.uz*24+U.vz*5,1.7,t.x+U.ux*6,y+3.2,t.z+U.uz*6)});
await grab('hermes',()=>{const E=(MD.edifices||[]).filter(e=>e.sorte==='stoa'), L=E[3]&&E[3].L;if(!L)return null;return mvOeil(L.x+L.fx*8.5+L.fz*2,L.z+L.fz*8.5-L.fx*2,1.7,L.x+L.fx*2,L.h+1.6,L.z+L.fz*2)});
// (le départ des Jeux sur le grand boulevard : la ligne de marbre, les bornes de virage, le trépied du vainqueur)
await grab('jeux',()=>{const J=MD.jeuxDepart;if(!J)return null;const lx=-Math.cos(J.ry), lz=Math.sin(J.ry);return mvOeil(J.x-Math.sin(J.ry)*7+lx*2.5,J.z-Math.cos(J.ry)*7+lz*2.5,3,J.x,MD.W.hub.urb.placeH+.6,J.z)});
// (la promenade du quai de Cnossos : les pins parasols au bord de la mer)
await grab('pins',()=>{const U=MD.W.hub.urb, a=U.radiales[2]+.2, r=mdRayonCote(MD.W.hub,a)-4.5;return mvOeil(Math.cos(a)*r,Math.sin(a)*r,1.7,Math.cos(a+.16)*(r-2),U.placeH+3.5,Math.sin(a+.16)*(r-2))});
await grab('lions',()=>{const s=stat('lion');if(!s)return null;return mvOeil(4.5,38.5,1.7,0,s.y+.3,s.z-1)});
// Les douze skins de héros côte à côte, sur le boulevard de Cnossos.
await grab('galerie',()=>new Promise(fin=>{mdMode('marche');mdTeleporter(MD,0,45,0);const L=MD_SKINS.map((s,i)=>{const o=mdPerso(s,{corps:i%3===2?'f':'h',teint:i%4});o.position.set(-6.05+i*1.1,MD.p.y,48.4);o.rotation.y=Math.PI;MD.scene.add(o);return o});
  let n=0;const t=setInterval(()=>{n++;if(!L.every(o=>o.reel)&&n<150)return;clearInterval(t);
    for(let k=0;k<12;k++)L.forEach(o=>{o.updateMatrixWorld(true);mdAnimer(o,1/30,0,false,'',MD.t+k/30)});
    mdTeleporter(MD,22,40,0);mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:48.4,ty:1.1,d:8.5,yaw:Math.PI,pitch:.06};const u=mvRendre(3);L.forEach(o=>{MD.scene.remove(o)});fin(u)},100)}));
// Le panneau « Ton personnage » (les portraits des skins de héros) : une capture de la page, pas du seul canevas.
if(VUES.includes('heros')){await p.evaluate(()=>{MD.raf=requestAnimationFrame(function f(){MD.t+=1/30;mdFrame(MD,1/30);MD.raf=requestAnimationFrame(f)});mdMode('marche');mdTeleporter(MD,0,36,Math.PI);mdSkinsOuvrir()});
  await p.waitForTimeout(20000);await p.screenshot({path:OUT+'heros-'+W+'.png',timeout:300000});console.log('heros')}
console.log(errs.length?'Erreurs :\n'+errs.slice(0,12).join('\n'):'aucune erreur');
await fin();
