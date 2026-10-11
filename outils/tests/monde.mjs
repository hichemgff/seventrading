// Le monde Minotor (outils/monde/) : l'archipel partagé, la ville moderne (damier des îles, étoile de la cité, immeubles
// en pièces du kit, tours de verre, chantiers et ruines des comptes), la rue (trottoirs, ponts, voitures), le ciel (soleil
// et lune de Paris, nuit, pluie), la marche (jamais dans l'eau, jamais dans un mur), les étiquettes, les skins, l'open world.
//   node monde.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8471+W%17,W,H,false);
p.setDefaultTimeout(240000);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};switchView('empire')});await p.waitForTimeout(1500);
// Un faux Firestore : les autres traders arrivent par onSnapshot, nos écritures sont gardées.
await p.evaluate(()=>{
  window._ecrits=[];window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:(r,o)=>{_ecrits.push([r,o]);return Promise.resolve()},deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>{window._snap=cb;return ()=>{}}};
  // Un après-midi clair (la météo du test ne dépend pas de Paris).
  localStorage.setItem('jd-monde-ciel',JSON.stringify({heure:'jour',meteo:'clair'}));
  m3Ouvrir();
});
await p.waitForFunction(()=>window.MD&&MD.raf,{timeout:120000}).catch(()=>{});
await p.waitForTimeout(800);
const r=await p.evaluate(()=>({iles:MD.W.iles.length,ponts:MD.W.ponts.length,places:MD.places.length,comptes:MD.D.liste.length,
  memo:(MD.W.memoriaux||[]).length,lots:MD.W.iles.map(i=>i.urb.lots.length)}));
ok(r.iles===12&&r.ponts===12,'un archipel de 12 îles (une par prop firm), 12 grands ponts');
ok(r.places>=r.comptes-5&&r.places>0,'les comptes sont bâtis ('+r.places+' sur '+r.comptes+', les plus vieilles ruines déblayées)');
ok(r.lots.every(n=>n>=30),'au moins 30 parcelles par île ('+r.lots.join(', ')+')');
// Les parcelles : chaque immeuble repose sur un sol plat (le trottoir de son îlot).
const plat=await p.evaluate(()=>{let pire=0;MD.places.forEach(q=>{const L=q.lot,c=Math.cos(L.ry),s=Math.sin(L.ry);for(const a of [-1,-.5,0,.5,1])for(const b of [-1,-.5,0,.5,1]){
  const lx=a*L.w*.42,lz=b*L.d*.42,x=L.x+lx*c+lz*s,z=L.z-lx*s+lz*c;pire=Math.max(pire,Math.abs(mdSolMarche(MD.W,x,z).y-L.h))}});return pire});
ok(plat<.05,'les fondations reposent sur un sol de niveau (écart max '+plat.toFixed(3)+' m)');
// Deux immeubles ne se chevauchent jamais (rectangles orientés, test des axes séparateurs).
const chev=await p.evaluate(()=>{const L=[MD.W.hub].concat(MD.W.iles).flatMap(i=>i.urb.lots);let n=0;
  const coins=l=>{const c=Math.cos(l.ry),s=Math.sin(l.ry);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>{const x=k[0]*l.w/2*.98,z=k[1]*l.d/2*.98;return [l.x+x*c+z*s,l.z-x*s+z*c]})};
  const sep=(A,B)=>{for(const P of [A,B])for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],nx=b[1]-a[1],nz=a[0]-b[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
    A.forEach(q=>{const v=q[0]*nx+q[1]*nz;a0=Math.min(a0,v);a1=Math.max(a1,v)});B.forEach(q=>{const v=q[0]*nx+q[1]*nz;b0=Math.min(b0,v);b1=Math.max(b1,v)});if(a1<b0||b1<a0)return true}return false};
  const C=L.map(coins);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){if(Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)>30)continue;if(!sep(C[i],C[j]))n++}return n});
ok(chev===0,'aucune parcelle ne chevauche sa voisine');
// La ville : des immeubles en pièces près de soi, une façade dessinée par immeuble au loin, la tour de chaque firme, le Trésor.
const ville=await p.evaluate(()=>{const st=MD.inst.stats();const ch=MD.places.filter(q=>q.c.etat==='active'&&q.c.phase==='challenge').length;
  return {pieces:st.instances,facades:MD.fac.n,tours:MD.W.iles.filter(i=>i.tour).length,tresor:!!MD.tresorH,lots:[MD.W.hub].concat(MD.W.iles).reduce((s,i)=>s+i.urb.lots.length,0),squares:MD.squares.length,
    types:Object.keys(MD.inst.types).length,ruines:MD.places.filter(q=>q.c.etat==='blown').length,chantiers:ch}});
ok(ville.pieces>500&&ville.types>40,'les immeubles proches sont en pièces du kit ('+ville.pieces+' pièces, '+ville.types+' sortes)');
ok(ville.facades>=ville.lots-ville.squares&&ville.tours===12&&ville.tresor,'une façade par immeuble au loin ('+ville.facades+'), une tour par firme ('+ville.tours+'), le Trésor');
// Les trottoirs : 15 cm au-dessus de la chaussée.
const trot=await p.evaluate(()=>{const il=MD.W.iles[0],U=il.urb,B=U.ilots.find(b=>!b.place),c=mdMonde(U,B.u,B.v),r=U.rues[0],m={x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2};
  return {trottoir:mdSolMarche(MD.W,c.x,c.z).y-U.placeH,rue:mdSolMarche(MD.W,m.x,m.z).y-U.placeH}});
ok(Math.abs(trot.trottoir-.15)<.01&&Math.abs(trot.rue)<.01,'le trottoir est 15 cm au-dessus de la rue ('+trot.trottoir.toFixed(2)+' / '+trot.rue.toFixed(2)+')');
// La marche : vers la mer entre deux ponts, on s'arrête sur la plage.
const marcher=(s,run)=>p.evaluate(([s,run])=>{MD.cle={av:true,run:!!run};for(let i=0;i<s*30;i++)mdMarche(MD,1/30);MD.cle={};return {x:MD.p.x,z:MD.p.z,y:MD.p.y,sol:mdHaut(MD.W,MD.p.x,MD.p.z)}},[s,run]);
await p.evaluate(()=>{const a=-Math.PI/2+Math.PI/12,r=mdRayonCote(MD.W.hub,a)-6;mdTeleporter(MD,Math.cos(a)*r,Math.sin(a)*r,0);MD.camYaw=Math.atan2(-Math.cos(a),-Math.sin(a))});
const mer=await marcher(20,true);
ok(mer.sol>.3&&mer.y>.3,'vers la mer : arrêté sur la terre ferme (sol '+mer.sol.toFixed(2)+' m)');
// Le pont : on le traverse jusqu'à l'île.
await p.evaluate(()=>{const P=MD.W.ponts[2];const a=Math.atan2(P.ux,P.uz);mdTeleporter(MD,P.x0-P.ux*3,P.z0-P.uz*3,a);MD.camYaw=a+Math.PI});
const pt=await marcher(36,true);
const il=await p.evaluate(()=>{const i=mdIleDe(MD.W,MD.p.x,MD.p.z);return i&&i.id});
ok(il&&il!=='_hub','le grand pont mène à une île ('+il+')');
// Les murs : on ne traverse pas un bâtiment.
const mur=await p.evaluate(()=>{const b=MD.batis.find(b=>!/crame/.test(b.k));const L=b.lot;
  mdTeleporter(MD,b.x+L.fx*(L.d/2+3),b.z+L.fz*(L.d/2+3),0);MD.camYaw=Math.atan2(L.fx,L.fz);MD.cle={av:true};for(let i=0;i<150;i++)mdMarche(MD,1/30);MD.cle={};return Math.hypot(MD.p.x-b.x,MD.p.z-b.z)});
ok(mur>4.5,'un immeuble arrête la marche (à '+mur.toFixed(1)+' m de son centre)');
// La caméra ne passe jamais sous le relief.
const cam=await p.evaluate(()=>{let pire=99;for(let k=0;k<24;k++){MD.camYaw=k/24*Math.PI*2;MD.camPitch=-.2;for(let i=0;i<20;i++)mdMarche(MD,1/30);pire=Math.min(pire,MD.cam.position.y-Math.max(mdHaut(MD.W,MD.cam.position.x,MD.cam.position.z),0))}return pire});
ok(cam>.3,'la caméra reste au-dessus du sol (marge mini '+cam.toFixed(2)+' m)');
// Les étiquettes ne se chevauchent pas.
await p.evaluate(()=>{mdMode('ciel');MD.vol=null;MD.ciel={tx:0,tz:0,ty:0,d:1250,yaw:.6,pitch:.95};mdCielFrame(MD,1/30)});await p.waitForTimeout(1500);
const lab=await p.evaluate(()=>{const R=[...document.querySelectorAll('.md-lab.on')].map(e=>e.getBoundingClientRect());let n=0;for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a.left<b.right-2&&a.right>b.left+2&&a.top<b.bottom-2&&a.bottom>b.top+2)n++}return {n:R.length,chev:n}});
ok(lab.n>=(W<600?2:10)&&lab.chev===0,'vue du ciel : '+lab.n+' noms, aucun chevauchement');
await p.screenshot({path:S+'shots/monde-ciel-'+W+'.png'});
// Le ciel : le soleil de Paris, la nuit (fenêtres et lampadaires allumés), la pluie (le sol se mouille).
const ciel=await p.evaluate(()=>{const C=MD.ciel2, r={};
  const regle=(h,m)=>{C.prefs={heure:h,meteo:m};mdcCible(MD);for(const k of ['couv','pluie','neige','orage','brume'])C.etat[k]=C.cible[k]||0;C.pluieDeja=C.cible.pluie?1:0;mdcCalculer(MD,0,true);mdCielMaj(MD,.05,MD.cam.position)};
  regle('jour','clair');r.jour={alt:+(C.so.alt*180/Math.PI).toFixed(1),nuit:MDV_U.uNuit.value,lune:C.luneM.visible};
  // Le 10 octobre 2026 à 23 h 30 à Paris : le soleil est sous l'horizon.
  const vrai=Date;window.Date=class extends vrai{constructor(...a){super(...(a.length?a:[vrai.UTC(2026,9,10,21,30)]))}static now(){return vrai.UTC(2026,9,10,21,30)}};
  regle('paris','clair');r.nuit={alt:+(C.so.alt*180/Math.PI).toFixed(1),nuit:MDV_U.uNuit.value,halos:C.halosM?C.halosM.opacity:0,etoiles:C.etoilesU.uOp.value};
  window.Date=vrai;
  regle('jour','pluie');r.pluie={visible:C.pluie.visible,mouille:MDV_U.uPluie.value};
  regle('jour','clair');r.puce=document.getElementById('md-ciel').textContent;
  return r});
ok(ciel.jour.alt>5&&ciel.jour.nuit<.1,'le jour : le soleil de Paris est haut ('+ciel.jour.alt+'°), la ville éteinte');
ok(ciel.nuit.alt<-5&&ciel.nuit.nuit>.9&&ciel.nuit.halos>.5&&ciel.nuit.etoiles>.5,'la nuit : soleil à '+ciel.nuit.alt+'°, fenêtres et lampadaires allumés, étoiles');
ok(ciel.pluie.visible&&ciel.pluie.mouille>.5,'la pluie tombe et mouille le sol');
ok(/\d\d:\d\d/.test(ciel.puce),'la puce du ciel donne l’heure ('+ciel.puce+')');
// La circulation : les voitures roulent (et s'arrêtent devant un piéton).
const auto=await p.evaluate(()=>{const v=MD.trafic.v.find(c=>!c.anneau);const a={x:v.x,z:v.z};for(let i=0;i<60;i++)MD.trafic.maj(1/30,MD.cam.position,null);return {n:MD.trafic.v.length,d:Math.hypot(v.x-a.x,v.z-a.z)}});
ok(auto.n>40&&auto.d>2,'les voitures roulent ('+auto.n+' voitures, '+auto.d.toFixed(1)+' m en 2 s)');
// Les bateaux : les vrais modèles (un superyacht par payout, des yachts, des voiliers ; au port, voiles affalées), dessinés
// en instances, un pavillon chacun ; à quai comme au large, toute leur route est sur l'eau.
const bat=await p.evaluate(()=>{const n=MD.navires, pay=(MD.D.payouts||[]).length;
  const eau=(x,z)=>mdHaut(MD.W,x,z)<-1;
  const quaiKo=n.filter(N=>N.quai).filter(N=>{const B=MDB[N.n.userData.type],c=Math.cos(N.n.rotation.y),s=Math.sin(N.n.rotation.y),q=N.n.position;
    return [-1,-.5,0,.5,1].some(k=>!eau(q.x+s*B.L/2*k*.95,q.z+c*B.L/2*k*.95))}).length;
  const largeKo=n.filter(N=>!N.quai).filter(N=>{const ca=Math.cos(N.a),sa=Math.sin(N.a);for(let k=0;k<32;k++){const f=k/32*Math.PI*2,u=Math.cos(f)*N.ra,v=Math.sin(f)*N.rb;if(!eau(ca*(N.rc+u)-sa*v,sa*(N.rc+u)+ca*v))return true}return false}).length;
  return {vrais:!!MDB,n:n.length,sy:n.filter(N=>N.n.userData.type==='Superyacht').length,att:Math.min(9,pay),inst:(MD.flotteI||[]).length,drap:MD.flotteDr?MD.flotteDr.liste.length:0,
    quai:n.filter(N=>N.quai).length,affales:n.filter(N=>N.n.userData.type==='Voilier_amarre').length,voiles:n.filter(N=>N.voile).length,quaiKo,largeKo,
    tri:Object.keys(MDB).map(k=>k+' '+MDB[k].prims.reduce((t,p)=>t+(p.geo.index?p.geo.index.count:p.geo.attributes.position.count)/3,0)).join(', ')}});
ok(bat.vrais&&bat.sy===bat.att&&bat.affales>0&&bat.voiles>0&&bat.inst>=4&&bat.drap===bat.n,'les bateaux : '+bat.n+' (dont '+bat.sy+' superyachts pour '+bat.att+' payouts, '+bat.quai+' à quai dont '+bat.affales+' voiliers voiles affalées, '+bat.voiles+' voilier'+(bat.voiles>1?'s':'')+' sous voiles), '+bat.inst+' dessins en instances, '+bat.drap+' pavillons');
ok(bat.quaiKo===0&&bat.largeKo===0,'tous les bateaux sont à flot, à quai comme sur toute leur route ('+bat.quaiKo+' / '+bat.largeKo+')');
console.log('     modèles : '+bat.tri);
await p.evaluate(()=>{mdMode('marche');mdTeleporter(MD,0,36,Math.PI);MD.camYaw=0;MD.camPitch=.14;MD.camDist=9;for(let i=0;i<30;i++)mdMarche(MD,1/30)});await p.waitForTimeout(1500);
await p.screenshot({path:S+'shots/monde-cite-'+W+'.png'});
await p.evaluate(()=>{const il=MD.W.iles[1];const q=mdArrivee(MD,il);mdTeleporter(MD,q.x,q.z,q.ry);MD.camYaw=q.ry+Math.PI;MD.camPitch=.15;MD.camDist=8;for(let i=0;i<30;i++)mdMarche(MD,1/30)});await p.waitForTimeout(1500);
await p.screenshot({path:S+'shots/monde-ile-'+W+'.png'});
// Les vrais personnages : le modèle animé est là (quelques pièces seulement), les allures suivent la vitesse.
const reel=await p.evaluate(()=>{mdMode('marche');const r=MD.moi.reel;if(!r)return {ok:false};
  const pieces=r.pieces.length, os=r.anim.tpl.ordre.length;
  const etat=v=>{for(let i=0;i<20;i++)mdAnimer(MD.moi,1/30,v,false,null,MD.t+i/30);return r.anim.etat};
  const e={repos:etat(0),marche:etat(1.2),course:etat(4.8),sprint:etat(7.6)};
  mdAnimer(MD.moi,1/30,0,true,null,MD.t);const air=r.anim.etat;for(let i=0;i<10;i++)mdAnimer(MD.moi,1/30,0,true,null,MD.t);const air2=r.anim.etat;
  for(let i=0;i<30;i++)mdAnimer(MD.moi,1/30,0,false,null,MD.t);
  return {ok:true,pieces,os,e,air,air2,clips:Object.keys(r.anim.tpl.clips).length}});
ok(reel.ok&&reel.pieces<=7&&reel.os===65,'le personnage est un vrai modèle animé ('+reel.pieces+' pièces, '+reel.os+' os, '+reel.clips+' animations)');
ok(reel.e&&reel.e.repos==='repos'&&reel.e.marche==='marche'&&reel.e.course==='course'&&reel.e.sprint==='sprint'&&reel.air==='envol'&&reel.air2==='air','les allures suivent la vitesse ('+JSON.stringify(reel.e)+', saut '+reel.air+' → '+reel.air2+')');
// Le salut lève vraiment la main droite au-dessus de la tête.
const salut=await p.evaluate(()=>{const r=MD.moi.reel, O=r.anim.os, v=new THREE.Vector3(), w=new THREE.Vector3();
  for(let i=0;i<40;i++)mdAnimer(MD.moi,1/30,0,false,'salut',MD.t+i/30);r.updateMatrixWorld(true);O.hand_r.getWorldPosition(v);O.Head.getWorldPosition(w);
  for(let i=0;i<40;i++)mdAnimer(MD.moi,1/30,0,false,null,MD.t+i/30);return {main:v.y,tete:w.y}});
ok(salut.main>salut.tete,'saluer lève la main droite au-dessus de la tête (main '+salut.main.toFixed(2)+' m, tête '+salut.tete.toFixed(2)+' m)');
// Les skins, avec leurs portraits en 3D.
const sk=await p.evaluate(async()=>{mdSkinsOuvrir();for(let i=0;i<60&&!(MD.portraits&&MD.portraits.img);i++)await new Promise(r=>setTimeout(r,200));
  const n=document.querySelectorAll('.md-sk2').length, bl=document.querySelectorAll('.md-sk2.bloque').length, img=document.querySelectorAll('.md-sk2-i img').length;
  const libre=MD_SKINS.find(s=>s.ok(MD.F)&&s.id!=='recrue');mdSkinChoisir(libre.id);return {n,bl,img,choisi:MD.skin.id,attendu:libre.id,sauve:(getUserData().monde||{}).skin}});
ok(sk.n===12&&sk.bl<12&&sk.choisi===sk.attendu&&sk.sauve===sk.attendu,'skins : '+sk.n+', '+(sk.n-sk.bl)+' débloqués, choix gardé ('+sk.choisi+')');
ok(sk.img===12,'chaque skin a son portrait en 3D ('+sk.img+')');
await p.screenshot({path:S+'shots/monde-skins-'+W+'.png'});
// Le corps et le teint : gardés, portés, et vus des autres (« skin.f2 »).
const app=await p.evaluate(async()=>{mdTeintChoisir(2);mdCorpsChoisir('f');for(let i=0;i<60&&!(MD.moi.reel&&MD.moi.reel.anim.tpl.corps==='f');i++)await new Promise(r=>setTimeout(r,200));
  mdReseauPousser(MD,true);const d=getUserData().monde||{};return {corps:d.corps,teint:d.teint,reel:MD.moi.reel&&MD.moi.reel.anim.tpl.corps,code:_ecrits[_ecrits.length-1][1].s}});
ok(app.corps==='f'&&app.teint===2&&app.reel==='f'&&/^[a-z0-9]+\.f2$/.test(app.code),'corps et teint choisis, gardés et publiés (corps '+app.corps+', teint '+app.teint+', code '+app.code+')');
await p.evaluate(()=>{mdPanFermer();MD.camYaw=MD.p.ry+Math.PI;MD.camPitch=.18;MD.camDist=4.2;for(let i=0;i<20;i++)mdMarche(MD,1/30)});await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/monde-perso-'+W+'.png'});
// L'open world : deux traders arrivent, un troisième trop ancien n'apparaît pas.
await p.evaluate(()=>{const now=Date.now(),P=MD.p;_snap({forEach:f=>[['u1',{p:'Karim',s:'roi',x:P.x+3,y:P.y,z:P.z+3,r:0,g:'salut',t:now}],['u2',{p:'Léa',s:'chevalier.f1',x:P.x-3,y:P.y,z:P.z+3,r:0,g:'',t:now}],['u3',{p:'Vieux',s:'recrue',x:0,y:3,z:0,r:0,g:'',t:now-120000}]].forEach(d=>f({id:d[0],data:()=>d[1]}))})});
await p.waitForTimeout(600);
const ow=await p.evaluate(()=>({autres:Object.keys(MD.autres).sort().join(','),nb:document.getElementById('md-nb-j').textContent,ecrit:_ecrits.length>0&&_ecrits[0][0]==='monde/moi',champs:Object.keys(_ecrits[_ecrits.length-1][1]).sort().join(',')}));
ok(ow.autres==='u1,u2'&&ow.nb==='3','open world : les traders récents apparaissent ('+ow.autres+'), compteur '+ow.nb);
const corpsAutres=await p.evaluate(async()=>{for(let i=0;i<50&&!(MD.autres.u2.obj.reel&&MD.autres.u1.obj.reel);i++)await new Promise(r=>setTimeout(r,200));
  return {u1:MD.autres.u1.obj.reel&&MD.autres.u1.obj.reel.anim.tpl.corps,u2:MD.autres.u2.obj.reel&&MD.autres.u2.obj.reel.anim.tpl.corps,
    appels:MD.renderer.info.render.calls,triangles:MD.renderer.info.render.triangles}});
ok(corpsAutres.u1==='h'&&corpsAutres.u2==='f','les autres traders ont leur corps (Karim '+corpsAutres.u1+', Léa '+corpsAutres.u2+')');
console.log('     rendu : '+corpsAutres.appels+' dessins, '+corpsAutres.triangles+' triangles par image');
ok(ow.ecrit&&ow.champs==='g,p,r,s,t,v,x,y,z','ta présence est publiée dans monde/{uid} avec les seuls champs prévus');
await p.screenshot({path:S+'shots/monde-joueurs-'+W+'.png'});
// Quitter : l'écran se ferme, Échap aussi.
await p.evaluate(()=>mdFermer(true));
ok(await p.evaluate(()=>!document.getElementById('md')&&!document.documentElement.classList.contains('md-actif')),'quitter le monde rend la page');
ok(!errs.length,'aucune erreur '+(errs.length?errs.slice(0,3).join(' | '):''));
await fin();
