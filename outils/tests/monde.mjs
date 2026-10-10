// Le monde Minotor (outils/monde/) : l'archipel partagé, les bâtiments sur des parcelles aplanies, la marche
// (jamais dans l'eau, jamais dans un mur), les ponts, les étiquettes, la vue du ciel, les skins et l'open world.
//   node monde.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8471+W%17,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};switchView('empire')});await p.waitForTimeout(1500);
// Un faux Firestore : les autres traders arrivent par onSnapshot, nos écritures sont gardées.
await p.evaluate(()=>{
  window._ecrits=[];window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:(r,o)=>{_ecrits.push([r,o]);return Promise.resolve()},deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>{window._snap=cb;return ()=>{}}};
  m3Ouvrir();
});
await p.waitForFunction(()=>window.MD&&MD.raf,{timeout:90000}).catch(()=>{});
await p.waitForTimeout(800);
const r=await p.evaluate(()=>({iles:MD.W.iles.length,ponts:MD.W.ponts.length,places:MD.places.length,comptes:MD.D.liste.length,
  memo:(MD.W.memoriaux||[]).length,lots:MD.W.iles.map(i=>i.urb.lots.length)}));
ok(r.iles===12&&r.ponts===12,'un archipel de 12 îles (une par prop firm), 12 grands ponts');
ok(r.places>=r.comptes-5&&r.places>0,'les comptes sont bâtis ('+r.places+' sur '+r.comptes+', les plus vieilles ruines déblayées)');
ok(r.lots.every(n=>n>=30),'au moins 30 parcelles par île ('+r.lots.join(', ')+')');
// Les parcelles : chaque bâtiment repose sur un sol plat.
const plat=await p.evaluate(()=>{let pire=0;MD.places.forEach(q=>{const L=q.lot;for(let k=0;k<12;k++){const a=k/12*Math.PI*2,rr=L.r*.85;pire=Math.max(pire,Math.abs(mdHaut(MD.W,L.x+Math.cos(a)*rr,L.z+Math.sin(a)*rr)-L.h))}});return pire});
ok(plat<.35,'les fondations reposent sur un sol aplani (écart max '+plat.toFixed(2)+' m)');
// Deux bâtiments ne se chevauchent jamais.
const chev=await p.evaluate(()=>{let n=0;const L=MD.W.iles.flatMap(i=>i.urb.lots);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){if(Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)<L[i].r+L[j].r-.5)n++}return n});
ok(chev===0,'aucune parcelle ne chevauche sa voisine');
// La marche : vers la mer entre deux ponts, on s'arrête sur la plage.
const marcher=(s,run)=>p.evaluate(([s,run])=>{MD.cle={av:true,run:!!run};for(let i=0;i<s*30;i++)mdMarche(MD,1/30);MD.cle={};return {x:MD.p.x,z:MD.p.z,y:MD.p.y,sol:mdHaut(MD.W,MD.p.x,MD.p.z)}},[s,run]);
await p.evaluate(()=>{const a=-Math.PI/2+Math.PI/12;mdTeleporter(MD,Math.cos(a)*90,Math.sin(a)*90,0);MD.camYaw=Math.atan2(-Math.cos(a),-Math.sin(a))});
const mer=await marcher(20,true);
ok(mer.sol>.3&&mer.y>.3,'vers la mer : arrêté sur la terre ferme (sol '+mer.sol.toFixed(2)+' m)');
// Le pont : on le traverse jusqu'à l'île.
await p.evaluate(()=>{const P=MD.W.ponts[2];const a=Math.atan2(P.ux,P.uz);mdTeleporter(MD,P.x0-P.ux*3,P.z0-P.uz*3,a);MD.camYaw=a+Math.PI});
const pt=await marcher(24,true);
const il=await p.evaluate(()=>{const i=mdIleDe(MD.W,MD.p.x,MD.p.z);return i&&i.id});
ok(il&&il!=='_hub','le grand pont mène à une île ('+il+')');
// Les murs : on ne traverse pas un bâtiment.
const mur=await p.evaluate(()=>{const b=MD.batis.find(b=>!/crame/.test(b.k));const L=MD.places.find(q=>q.c===b.c).lot;const fx=Math.cos(L.rot),fz=Math.sin(L.rot);
  mdTeleporter(MD,b.x+fx*(L.r+3),b.z+fz*(L.r+3),0);MD.camYaw=Math.atan2(fx,fz);MD.cle={av:true};for(let i=0;i<150;i++)mdMarche(MD,1/30);MD.cle={};return Math.hypot(MD.p.x-b.x,MD.p.z-b.z)});
ok(mur>3.5,'un bâtiment arrête la marche (à '+mur.toFixed(1)+' m de son centre)');
// La caméra ne passe jamais sous le relief.
const cam=await p.evaluate(()=>{let pire=99;for(let k=0;k<24;k++){MD.camYaw=k/24*Math.PI*2;MD.camPitch=-.2;for(let i=0;i<20;i++)mdMarche(MD,1/30);pire=Math.min(pire,MD.cam.position.y-Math.max(mdHaut(MD.W,MD.cam.position.x,MD.cam.position.z),0))}return pire});
ok(cam>.3,'la caméra reste au-dessus du sol (marge mini '+cam.toFixed(2)+' m)');
// Les étiquettes ne se chevauchent pas.
await p.evaluate(()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:820,yaw:.6,pitch:.95};mdCielFrame(MD,1/30)});await p.waitForTimeout(1500);
const lab=await p.evaluate(()=>{const R=[...document.querySelectorAll('.md-lab.on')].map(e=>e.getBoundingClientRect());let n=0;for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a.left<b.right-2&&a.right>b.left+2&&a.top<b.bottom-2&&a.bottom>b.top+2)n++}return {n:R.length,chev:n}});
ok(lab.n>=(W<600?2:10)&&lab.chev===0,'vue du ciel : '+lab.n+' noms, aucun chevauchement');
await p.screenshot({path:S+'shots/monde-ciel-'+W+'.png'});
// Les skins.
const sk=await p.evaluate(()=>{mdMode('marche');mdSkinsOuvrir();const n=document.querySelectorAll('.md-sk').length, bl=document.querySelectorAll('.md-sk.bloque').length;
  const libre=MD_SKINS.find(s=>s.ok(MD.F)&&s.id!=='recrue');mdSkinChoisir(libre.id);return {n,bl,choisi:MD.skin.id,attendu:libre.id,sauve:(getUserData().monde||{}).skin}});
ok(sk.n===12&&sk.bl<12&&sk.choisi===sk.attendu&&sk.sauve===sk.attendu,'skins : 12, '+(12-sk.bl)+' débloqués, choix gardé ('+sk.choisi+')');
// L'open world : deux traders arrivent, un troisième trop ancien n'apparaît pas.
await p.evaluate(()=>{const now=Date.now(),P=MD.p;_snap({forEach:f=>[['u1',{p:'Karim',s:'roi',x:P.x+3,y:P.y,z:P.z+3,r:0,g:'salut',t:now}],['u2',{p:'Léa',s:'chevalier',x:P.x-3,y:P.y,z:P.z+3,r:0,g:'',t:now}],['u3',{p:'Vieux',s:'recrue',x:0,y:3,z:0,r:0,g:'',t:now-120000}]].forEach(d=>f({id:d[0],data:()=>d[1]}))})});
await p.waitForTimeout(600);
const ow=await p.evaluate(()=>({autres:Object.keys(MD.autres).sort().join(','),nb:document.getElementById('md-nb-j').textContent,ecrit:_ecrits.length>0&&_ecrits[0][0]==='monde/moi',champs:Object.keys(_ecrits[_ecrits.length-1][1]).sort().join(',')}));
ok(ow.autres==='u1,u2'&&ow.nb==='3','open world : les traders récents apparaissent ('+ow.autres+'), compteur '+ow.nb);
ok(ow.ecrit&&ow.champs==='g,p,r,s,t,v,x,y,z','ta présence est publiée dans monde/{uid} avec les seuls champs prévus');
await p.screenshot({path:S+'shots/monde-joueurs-'+W+'.png'});
// Quitter : l'écran se ferme, Échap aussi.
await p.evaluate(()=>mdFermer(true));
ok(await p.evaluate(()=>!document.getElementById('md')&&!document.documentElement.classList.contains('md-actif')),'quitter le monde rend la page');
ok(!errs.length,'aucune erreur '+(errs.length?errs.slice(0,3).join(' | '):''));
await fin();
