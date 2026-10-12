// Le monde Minotor (outils/monde/) : l'archipel partagé, la cité antique (damier des îles, étoile de Cnossos, maisons et
// palais, le temple de chaque firme, les comptes en édifices : chantier, temple, tholos, ruine), le Labyrinthe et son
// Minotaure, la rue (trottoirs, ponts de pierre, braseros), le ciel (soleil et lune de Paris, nuit, pluie), la marche (jamais
// dans l'eau, jamais dans un mur), les étiquettes, les skins, l'open world.
//   node monde.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8471+W%17,W,H,false);
// (le rendu logiciel des tests — SwiftShader — met parfois plusieurs minutes à dessiner une image de tout l'archipel)
p.setDefaultTimeout(600000);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};switchView('empire')});await p.waitForTimeout(1500);
// Un faux Firestore : les autres traders arrivent par onSnapshot, nos écritures sont gardées.
await p.evaluate(()=>{
  window._ecrits=[];window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:(r,o)=>{_ecrits.push([r,o]);return Promise.resolve()},deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>{window._snap=cb;return ()=>{}}};
  // Un après-midi clair (la météo du test ne dépend pas de Paris).
  localStorage.setItem('jd-monde-ciel',JSON.stringify({heure:'jour',meteo:'clair'}));
  // (le guide d'arrivée est testé par monde-sens.mjs)
  window.mdSansGuide=true;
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
// La cité : chaque parcelle bâtie a son édifice (son volume vu de loin, ses détails de près), chaque firme son temple et son
// logo au fronton ; les comptes sont des chantiers (des colonnes qui montent), des temples (dorés s'ils paient), des tholos
// de porphyre (en live), des ruines (cramés).
const ville=await p.evaluate(()=>{const st=MD.inst.stats(), E=MD.edifices||[], so={};E.forEach(e=>so[e.sorte]=(so[e.sorte]||0)+1);
  return {pieces:st.instances,edifices:E.reduce((s,e)=>s+(e.n||1),0),complets:E.filter(e=>e.tj>0&&e.pr>0).reduce((s,e)=>s+(e.n||1),0),theatres:MD.W.iles.filter(i=>i.theatre).length,sortes:so,temples:MD.W.iles.filter(i=>i.tour&&i.tour.temple).length,
    logos:MD.W.iles.filter(i=>MD.scene.getObjectByName('mdv-logo-'+i.id)).length,tresor:!!MD.tresorH,lots:[MD.W.hub].concat(MD.W.iles).reduce((s,i)=>s+i.urb.lots.length,0),squares:MD.squares.length,
    types:Object.keys(MD.inst.types).length,batis:MD.batis.length}});
ok(ville.pieces>500&&ville.types>30,'les édifices sont faits de pièces en instances ('+ville.pieces+' pièces, '+ville.types+' sortes)');
ok(ville.edifices===ville.lots-ville.squares&&ville.complets===ville.edifices,'chaque parcelle bâtie a son édifice, son volume de loin et ses détails de près ('+ville.edifices+' : '+JSON.stringify(ville.sortes)+')');
ok(ville.theatres>=10&&ville.sortes.stoa>10,'des théâtres sur les îles ('+ville.theatres+', chacun sur un îlot entier), des stoas le long des rues ('+(ville.sortes.stoa||0)+')');
ok(ville.temples===12&&ville.logos===12&&ville.tresor,'chaque firme a son temple et son logo au fronton ('+ville.temples+', '+ville.logos+'), le trésor du Minotaure');
ok(ville.sortes.chantier>0&&ville.sortes.ruine>0&&ville.sortes.temple>0,'les comptes en édifices : chantiers, temples et ruines ('+(ville.sortes.chantier||0)+', '+(ville.sortes.temple||0)+', '+(ville.sortes.ruine||0)+')');
// Le Labyrinthe de Cnossos : de l'entrée à la salle du Minotaure, un seul chemin, bien plus long que le rayon (on ne
// traverse aucun mur) ; le Minotaure de bronze garde le centre.
const laby=await p.evaluate(()=>{const Lb=MD.labyrinthe, R=Lb.R, pas=.3, Rm=R[R.length-1]+2.5, N=Math.ceil(Rm*2/pas), vu=new Int32Array(N*N).fill(-1);
  const dedans=(o,x,z,m)=>{const dx=x-o.x,dz=z-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;return Math.abs(lx)<o.hx+m&&Math.abs(lz)<o.hz+m};
  const libre=(x,z)=>!mdObstacles(MD,x,z).some(c=>c.lab&&dedans(c,x,z,.3));
  const cel=(x,z)=>[Math.floor((x+Rm)/pas),Math.floor((z+Rm)/pas)];
  const e=MD_LAB.entree, d=cel(Math.cos(e)*(R[R.length-1]+1.4),Math.sin(e)*(R[R.length-1]+1.4));let F=[d],arr=-1;vu[d[1]*N+d[0]]=0;
  while(F.length&&arr<0){const G=[];for(const [i,j] of F){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,w=j+b;if(u<0||w<0||u>=N||w>=N||vu[w*N+u]>=0)continue;
    const x=(u+.5)*pas-Rm,z=(w+.5)*pas-Rm;if(Math.hypot(x,z)>Rm||!libre(x,z))continue;vu[w*N+u]=vu[j*N+i]+1;if(Math.hypot(x,z)<R[0]-1){arr=vu[w*N+u];break}G.push([u,w])}if(arr>=0)break}F=G}
  const M=MD.minotaure;return {ok:arr>0,long:Math.round(arr*pas),R:R[R.length-1],murs:MD.cols.filter(c=>c.lab).length,mino:!!M&&M.scale.x>3,bronze:!!(M&&M.reel&&M.reel.pieces.every(m=>m.material&&/bronze/.test(m.material.customProgramCacheKey?m.material.customProgramCacheKey():'')))}});
ok(laby.ok&&laby.long>laby.R*4,'le Labyrinthe : on va de l’entrée à la salle du centre par un seul chemin de '+laby.long+' m (le Labyrinthe fait '+laby.R+' m de rayon, '+laby.murs+' pans de mur)');
ok(laby.mino,'le Minotaure de bronze garde le centre'+(laby.bronze?' (coulé dans le bronze)':''));
// Les trottoirs : 15 cm au-dessus de la chaussée.
const trot=await p.evaluate(()=>{const il=MD.W.iles[0],U=il.urb,B=U.ilots.find(b=>!b.place),c=mdMonde(U,B.u,B.v),r=U.rues[0],m={x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2};
  return {trottoir:mdSolMarche(MD.W,c.x,c.z).y-U.placeH,rue:mdSolMarche(MD.W,m.x,m.z).y-U.placeH}});
ok(Math.abs(trot.trottoir-.15)<.01&&Math.abs(trot.rue)<.01,'le trottoir est 15 cm au-dessus de la rue ('+trot.trottoir.toFixed(2)+' / '+trot.rue.toFixed(2)+')');
// La marche : vers la mer entre deux ponts, on s'arrête sur la plage.
const marcher=(s,run)=>p.evaluate(([s,run])=>{MD.cle={av:true,run:!!run};for(let i=0;i<s*30;i++)mdMarche(MD,1/30);MD.cle={};return {x:MD.p.x,z:MD.p.z,y:MD.p.y,sol:mdHaut(MD.W,MD.p.x,MD.p.z)}},[s,run]);
await p.evaluate(()=>{const a=-Math.PI/2+Math.PI/12,r=mdRayonCote(MD.W.hub,a)-6;mdTeleporter(MD,Math.cos(a)*r,Math.sin(a)*r,0);MD.camYaw=Math.atan2(-Math.cos(a),-Math.sin(a))});
const mer=await marcher(20,true);
const nage1=await p.evaluate(()=>({nage:MD.p.nage,y:MD.p.y,r:Math.hypot(MD.p.x,MD.p.z),R:mdNageR(),code:mdNageCode(MD)}));
ok(nage1.nage&&nage1.y>-1.45&&nage1.y<-.9&&nage1.r<nage1.R,'vers la mer : on entre dans l’eau et l’on nage (à '+nage1.y.toFixed(2)+' m, geste « '+nage1.code+' »)');
// Au large : on ne nage pas au-delà de l'archipel.
const large=await p.evaluate(()=>{const a=1.1,R=mdNageR();mdTeleporter(MD,Math.cos(a)*(R-25),Math.sin(a)*(R-25),0);MD.p.nage=true;MD.p.y=MD_NAGE_Y;MD.camYaw=Math.atan2(-Math.cos(a),-Math.sin(a));
  MD.cle={av:true,run:true};for(let i=0;i<600;i++)mdMarche(MD,1/30);MD.cle={};return {r:Math.hypot(MD.p.x,MD.p.z),R:R,nage:MD.p.nage}});
ok(large.nage&&large.r<=large.R+.01,'au large, on nage jusqu’au bord de l’archipel, pas plus loin ('+large.r.toFixed(0)+' / '+large.R.toFixed(0)+' m)');
// Sous un grand pont : on passe à la nage d'un côté à l'autre (entre les piles), sans monter sur le tablier.
const sous=await p.evaluate(()=>{const P=MD.W.ponts[0], s=41, lx=-P.uz, lz=P.ux, x=P.x0+P.ux*s+lx*12, z=P.z0+P.uz*s+lz*12;
  mdTeleporter(MD,x,z,0);MD.p.nage=true;MD.p.y=MD_NAGE_Y;MD.camYaw=Math.atan2(lx,lz);MD.cle={av:true,run:true};let pont=0;
  for(let i=0;i<300;i++){mdMarche(MD,1/30);if(MD.p.y>0)pont++}MD.cle={};
  const cote=(MD.p.x-(P.x0+P.ux*s))*lx+(MD.p.z-(P.z0+P.uz*s))*lz;return {cote,pont,nage:MD.p.nage}});
ok(sous.cote<-6&&sous.pont===0&&sous.nage,'on nage sous un grand pont, d’un côté à l’autre ('+sous.cote.toFixed(1)+' m, jamais sur le tablier)');
// Remonter sur un ponton de la marina depuis l'eau, puis en replonger.
const ponton=await p.evaluate(()=>{const po=MD.W.hub.urb.ports[0];let ux=(po.x1-po.x0), uz=(po.z1-po.z0);const L=Math.hypot(ux,uz);ux/=L;uz/=L;
  mdTeleporter(MD,po.x1+ux*3.5,po.z1+uz*3.5,0);MD.p.nage=true;MD.p.y=MD_NAGE_Y;MD.camYaw=Math.atan2(ux,uz);MD.cle={av:true};for(let i=0;i<120;i++)mdMarche(MD,1/30);MD.cle={};
  const r1={nage:MD.p.nage,y:MD.p.y,pont:!!(MD.p.pont&&MD.p.pont.type==='ponton')};
  // Puis on en saute par le bout.
  MD.camYaw=Math.atan2(-ux,-uz);MD.cle={av:true};for(let i=0;i<150;i++)mdMarche(MD,1/30);MD.cle={};
  return Object.assign(r1,{nage2:MD.p.nage,ronds:!!(MD.ronds&&MD.ronds.l.some(o=>o.m.visible))})});
ok(!ponton.nage&&ponton.pont&&ponton.y>.8,'à la nage, on remonte sur un ponton ('+ponton.y.toFixed(2)+' m)');
ok(ponton.nage2&&ponton.ronds,'du bout du ponton, on saute à l’eau (une éclaboussure)');
// D'un grand pont, on ne tombe pas à l'eau : le garde-corps arrête.
const gc=await p.evaluate(()=>{const P=MD.W.ponts[3], s=P.L*.4, lx=-P.uz, lz=P.ux;mdTeleporter(MD,P.x0+P.ux*s,P.z0+P.uz*s,0);MD.camYaw=Math.atan2(-lx,-lz);
  MD.cle={av:true,run:true};for(let i=0;i<120;i++)mdMarche(MD,1/30);MD.cle={};return {y:MD.p.y,nage:MD.p.nage,pont:!!MD.p.pont}});
ok(!gc.nage&&gc.pont&&gc.y>2,'d’un grand pont, on ne passe pas par-dessus le garde-corps (toujours sur le tablier, à '+gc.y.toFixed(1)+' m)');
// Le pont : on le traverse jusqu'à l'île.
await p.evaluate(()=>{const P=MD.W.ponts[2];const a=Math.atan2(P.ux,P.uz);mdTeleporter(MD,P.x0-P.ux*3,P.z0-P.uz*3,a);MD.camYaw=a+Math.PI});
const pt=await marcher(36,true);
const il=await p.evaluate(()=>{const i=mdIleDe(MD.W,MD.p.x,MD.p.z);return i&&i.id});
ok(il&&il!=='_hub','le grand pont mène à une île ('+il+')');
// Les murs : on ne traverse pas un bâtiment.
const mur=await p.evaluate(()=>{const b=MD.batis.find(b=>!/crame/.test(b.k));const L=b.lot;
  mdTeleporter(MD,b.x+L.fx*(L.d/2+3),b.z+L.fz*(L.d/2+3),0);MD.camYaw=Math.atan2(L.fx,L.fz);MD.cle={av:true};for(let i=0;i<150;i++)mdMarche(MD,1/30);MD.cle={};return Math.hypot(MD.p.x-b.x,MD.p.z-b.z)});
ok(mur>4.5,'un édifice arrête la marche (à '+mur.toFixed(1)+' m de son centre)');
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
  // (le 10 octobre 2026 est une nuit de nouvelle lune : la plus noire)
  mdMode('marche');mdTeleporter(MD,0,36,Math.PI);for(let i=0;i<30;i++){mdMarche(MD,1/30);mdCielMaj(MD,1/30,MD.cam.position)}
  const lp=C.lampes.filter(o=>o.l.parent&&o.l.intensity>.5);
  r.lisible={lumiere:+MD.dl.intensity.toFixed(3),hemi:+C.hemi.intensity.toFixed(3),lueur:+(C.cielU.uCielNH.value.r).toFixed(3),lune:+(C.lu.eclairee).toFixed(2),lampes:lp.length,on:C.lampesOn,
    pres:lp.length?Math.min(...lp.map(o=>Math.hypot(o.l.position.x-MD.p.x,o.l.position.z-MD.p.z))):99};
  window.Date=vrai;
  regle('jour','pluie');r.pluie={visible:C.pluie.visible,mouille:MDV_U.uPluie.value};r.jourLampes=C.lampes.filter(o=>o.l.parent).length;
  regle('jour','clair');r.puce=document.getElementById('md-ciel').textContent;
  return r});
ok(ciel.jour.alt>5&&ciel.jour.nuit<.1,'le jour : le soleil de Paris est haut ('+ciel.jour.alt+'°), la ville éteinte');
ok(ciel.nuit.alt<-5&&ciel.nuit.nuit>.9&&ciel.nuit.halos>.3&&ciel.nuit.etoiles>.5,'la nuit : soleil à '+ciel.nuit.alt+'°, fenêtres et lampadaires allumés, étoiles');
ok(ciel.lisible.lumiere>.08&&ciel.lisible.hemi>.1&&ciel.lisible.lueur>.02,'la nuit reste lisible, même sans lune ('+ciel.lisible.lune*100+' % éclairée) : clarté du ciel '+ciel.lisible.lumiere+', ambiance '+ciel.lisible.hemi+', lueur de la ville '+ciel.lisible.lueur);
ok(ciel.lisible.on&&ciel.lisible.lampes>=4&&ciel.lisible.pres<30,'la nuit, les lampadaires proches éclairent pour de bon ('+ciel.lisible.lampes+' lampes, la plus proche à '+ciel.lisible.pres.toFixed(1)+' m)');
ok(ciel.jourLampes===0,'le jour, aucune lampe allumée (rien de plus à calculer)');
ok(ciel.pluie.visible&&ciel.pluie.mouille>.5,'la pluie tombe et mouille le sol');
ok(/\d\d:\d\d/.test(ciel.puce),'la puce du ciel donne l’heure ('+ciel.puce+')');
// La circulation : les voitures roulent (et s'arrêtent devant un piéton).
const auto=await p.evaluate(()=>{const v=MD.trafic.v.find(c=>!c.anneau);const a={x:v.x,z:v.z};for(let i=0;i<60;i++)MD.trafic.maj(1/30,MD.cam.position,null);return {n:MD.trafic.v.length,d:Math.hypot(v.x-a.x,v.z-a.z)}});
ok(auto.n>40&&auto.d>2,'les voitures roulent ('+auto.n+' voitures, '+auto.d.toFixed(1)+' m en 2 s)');
// Les voitures et les motos : de vrais modèles (12 voitures, 3 motos), garés le long des trottoirs ; on en conduit un.
const vh=await p.evaluate(()=>{if(!MDVH)return {ko:true};const ids=mdvhIds(), g=MD.garees||[];
  const r={autos:mdvhIds('auto').length,motos:mdvhIds('moto').length,garees:g.length,obst:g.filter(x=>x.col&&MD.cols.indexOf(x.col)>=0).length,sortes:new Set(g.map(x=>x.id)).size};
  // Monter dans la voiture garée la plus proche d'un point de la cité, rouler 4 s.
  mdMode('marche');mdTeleporter(MD,0,36,Math.PI);const P=MD.p;let b=null,dm=1e9;g.forEach(x=>{if(MDVH[x.id].cat!=='auto')return;const d=Math.hypot(x.x-P.x,x.z-P.z);if(d<dm){dm=d;b=x}});
  mdTeleporter(MD,b.x+Math.cos(b.ry)*2.6,b.z-Math.sin(b.ry)*2.6,0);for(let i=0;i<3;i++)mdMarche(MD,1/30);r.invite=MD.vhProche===b;
  mdvhMonter(MD,b);const V=MD.vh.moi;r.monte=!!V;const x0=V.x,z0=V.z;
  MD.cle={av:true};r.v=0;for(let i=0;i<120;i++){mdConduire(MD,1/30);r.v=Math.max(r.v,V.v)}r.d=Math.hypot(V.x-x0,V.z-z0);r.hud=document.getElementById('md-vh').classList.contains('on');
  r.code=mdvhCode(MD);r.g=(_ecrits.length?_ecrits[_ecrits.length-1][1].g:'');
  // Vers la mer, à fond pendant 25 s : jamais une roue dans l'eau.
  let eau=0;MD.camYaw=0;V.ry=Math.atan2(V.x,V.z);for(let i=0;i<750;i++){mdConduire(MD,1/30);const so=mdSolMarche(MD.W,V.x,V.z);if(!so.ok)eau++}
  r.eau=eau;MD.cle={ar:true};for(let i=0;i<90;i++)mdConduire(MD,1/30);MD.cle={};for(let i=0;i<60;i++)mdConduire(MD,1/30);
  mdvhSortir(MD,true);r.descendu=!MD.vh.moi&&!document.getElementById('md-vh').classList.contains('on');r.rangee=MD.garees.indexOf(b)<0&&MD.garees.some(x=>x.id===b.id&&Math.hypot(x.x-x0,x.z-z0)>3);
  return r});
ok(!vh.ko&&vh.autos===12&&vh.motos===3,'les véhicules : '+vh.autos+' voitures et '+vh.motos+' motos, de vrais modèles');
ok(vh.garees>30&&vh.obst===vh.garees&&vh.sortes>=10,'garés le long des trottoirs : '+vh.garees+' véhicules de '+vh.sortes+' sortes, chacun un obstacle');
ok(vh.invite&&vh.monte&&vh.v>8&&vh.d>15&&vh.hud,'E à côté d’une voiture garée : on la conduit ('+(vh.v*3.6).toFixed(0)+' km/h, '+vh.d.toFixed(0)+' m en 4 s), le tableau de bord s’affiche');
ok(/^v:[a-z_]+\.\d+\.\d+$/.test(vh.g),'les autres te voient au volant (g = « '+vh.g+' »)');
ok(vh.eau===0,'à fond vers la mer : jamais une roue dans l’eau ('+vh.eau+')');
ok(vh.descendu&&vh.rangee,'on descend : la voiture reste garée où on l’a laissée');
// Une moto aussi, et la tienne appelée depuis « Mes véhicules ».
const moto=await p.evaluate(()=>{if(!MDVH)return {};mdMode('marche');mdTeleporter(MD,0,36,Math.PI);for(let i=0;i<3;i++)mdMarche(MD,1/30);
  const id=mdvhIds('moto').find(k=>mdvhC(k).ok(MD.F));mdVehiculeAppeler(id);const V=MD.vh.moi;if(!V)return {id,ko:true};
  MD.cle={av:true,g:true};let pen=0;for(let i=0;i<150;i++){mdConduire(MD,1/30);pen=Math.max(pen,Math.abs(V.rl))}MD.cle={};
  const r={id,pen,assis:MD.moi.reel?MD.moi.reel.anim.etat:'',v:V.v};for(let i=0;i<120;i++)mdConduire(MD,1/30);mdvhSortir(MD,true);return r});
ok(moto.id&&!moto.ko&&moto.pen>.1,'la moto appelée depuis « Mes véhicules » se penche dans le virage ('+moto.id+', '+((moto.pen||0)*57.3).toFixed(0)+'°)');
// Les autres : un trader au volant d'une citadine apparaît assis dans sa voiture.
const vhA=await p.evaluate(async()=>{const now=Date.now(),P=MD.p;_snap({forEach:f=>[['u9',{p:'Sam',s:'recrue',x:P.x+8,y:P.y,z:P.z,r:0,g:'v:citadine.2.10',t:now}]].forEach(d=>f({id:d[0],data:()=>d[1]}))});
  for(let i=0;i<10;i++)mdReseauFrame(MD,1/30);MD.autos&&mdvhFrame(MD,1/30);const o=MD.autres.u9;const r={vh:!!(o&&o.vh&&o.vh.id==='citadine')};
  _snap({forEach:f=>{}});return r});
ok(vhA.vh,'un autre trader au volant : sa voiture est dessinée, lui assis dedans');
// La circulation roule à droite ; les voitures se garent dans le sens de la marche (le trottoir à leur droite), les motos
// sur leur béquille ; une moto sur huit ; des conducteurs (PNJ) assis à leur place, jamais une moto sans pilote.
const circ=await p.evaluate(()=>{if(!MDVH)return {ko:true};
  const r={droite:0,gauche:0,gD:0,gG:0,motos:0,bequille:0,motosG:0,pnj:(MD.pnj||[]).length};
  MD.trafic.v.forEach(c=>{if(MDVH[c.vh]&&MDVH[c.vh].cat==='moto')r.motos++;if(c.anneau||c.vir)return;const A=c.A, s=(c.x-A.a.x)*A.ux+(c.z-A.a.z)*A.uz, cx=A.a.x+A.ux*s, cz=A.a.z+A.uz*s;
    if((c.x-cx)*Math.cos(c.ry)-(c.z-cz)*Math.sin(c.ry)<0)r.droite++;else r.gauche++});
  MD.W.iles.forEach(il=>{const U=il.urb;(MD.garees||[]).forEach(g=>{if(g.laisse)return;let best=null,dm=1e9;U.rues.forEach(R=>{const L=Math.hypot(R.n1.x-R.n0.x,R.n1.z-R.n0.z), ux=(R.n1.x-R.n0.x)/L, uz=(R.n1.z-R.n0.z)/L, s=(g.x-R.n0.x)*ux+(g.z-R.n0.z)*uz;if(s<0||s>L)return;const cx=R.n0.x+ux*s, cz=R.n0.z+uz*s, d=Math.hypot(g.x-cx,g.z-cz);if(d<dm){dm=d;best={cx,cz}}});
    if(!best||dm>5)return;if((best.cx-g.x)*Math.cos(g.ry)-(best.cz-g.z)*Math.sin(g.ry)>0)r.gD++;else r.gG++})});
  (MD.garees||[]).forEach(g=>{if(MDVH[g.id].cat!=='moto')return;r.motosG++;if(g.rl<-.05)r.bequille++});
  // Une moto de la circulation, la caméra à côté : elle a son pilote, assis à sa place (comme le joueur au volant).
  const m=MD.trafic.v.find(c=>MDVH[c.vh]&&MDVH[c.vh].cat==='moto');if(!m)return r;
  for(let i=0;i<20;i++){MD.cam.position.set(m.x+Math.cos(m.ry)*5,m.y+1.6,m.z-Math.sin(m.ry)*5);MD.trafic.maj(1/30,MD.cam.position,null);mdPnjFrame(MD,1/30)}
  const o=MD.pnj.find(q=>q.c===m), M=MDVH[m.vh];r.pilote=!!(o&&o.obj.visible);
  if(o){const T=THREE, mm=new T.Matrix4().compose(new T.Vector3(m.x,m.y,m.z),new T.Quaternion().setFromEuler(new T.Euler(0,m.ry,m.rl||0,'YXZ')),new T.Vector3(1,1,1)), si=new T.Vector3(M.siege[0],M.siege[1],M.siege[2]).applyMatrix4(mm);
    r.ecart=o.obj.position.distanceTo(si);r.geste=o.obj.reel?o.obj.reel.anim.etat:'(modèle à venir)';
    // Les chevilles sur les repose-pieds (la pose retouchée sur les os).
    if(o.obj.reel){for(let i=0;i<3;i++){o.obj.updateMatrixWorld(true);mdAnimer(o.obj,.05,0,false,'moto',MD.t)}const G=o.obj.userData.guidon, O=o.obj.reel.anim.os, v=new T.Vector3();
      r.pieds=G&&G.pg&&O.foot_l&&O.foot_r?Math.max(O.foot_l.getWorldPosition(v).distanceTo(G.pg),O.foot_r.getWorldPosition(v).distanceTo(G.pd)):9}}
  const cp=MD.cam.position;r.sans=MD.trafic.v.filter(c=>MDVH[c.vh]&&MDVH[c.vh].cat==='moto'&&Math.hypot(c.x-cp.x,c.z-cp.z)<120&&!MD.pnj.some(q=>q.c===c)).length;
  r.prises=MD.pnj.filter(q=>q.c).length;
  return r});
ok(!circ.ko&&circ.droite>20&&circ.gauche===0,'la circulation roule à droite ('+circ.droite+' véhicules dans la voie de droite, '+circ.gauche+' à gauche)');
ok(circ.gD>30&&circ.gG===0,'garés dans le sens de la marche, le trottoir à leur droite ('+circ.gD+' / '+(circ.gD+circ.gG)+')');
ok(circ.motos>=3&&circ.motosG>0&&circ.bequille===circ.motosG,'des motos dans la circulation ('+circ.motos+'), les motos garées penchent sur leur béquille ('+circ.bequille+' / '+circ.motosG+')');
ok(circ.pnj>=6&&circ.pilote&&circ.ecart<.01&&circ.sans===0,'des PNJ conduisent : la moto de la circulation a son pilote, assis à sa place (écart '+(circ.ecart||0).toFixed(3)+' m, '+circ.prises+' PNJ au volant ou en selle, '+circ.sans+' moto sans pilote)');
if(circ.pieds!=null)ok(circ.pieds<.08,'à moto, les pieds du pilote sont sur les repose-pieds (écart max '+circ.pieds.toFixed(3)+' m)');
// Une moto d'un seul bloc (sans colonne de direction à part) garde sa roue avant dans l'axe ; une voiture braque ses roues.
const roue=await p.evaluate(()=>{if(!MDVH)return {};const A=MD.autos, x=(id,b)=>{A.debut();A.ajouter(id,0,0,0,0,0,0,null,0,b,false);const e=A.ty[id], V=MDVH[id], w=V.roues.find(q=>q.av&&(q.g||V.cat==='moto')), k=V.roues.filter(q=>q.p===w.p).indexOf(w), L=e.roues[w.p][0], m=new THREE.Matrix4();L.im.getMatrixAt(k,m);const v=new THREE.Vector3().setFromMatrixColumn(m,0).normalize();return Math.abs(Math.atan2(-v.z,v.x))};
  const r={bloc:x('roadster',.4),sport:x('moto_sport',.4),voiture:x('berline',.4)};
  // Les feux, exemplaire par exemplaire : une berline garée (éteints), une qui roule (allumés).
  A.debut();A.ajouter('berline',0,0,0,0,0,0,null,0,0,false,0);A.ajouter('berline',4,0,0,0,0,0,null,0,0,false,1);const f=A.ty.berline.corps.find(c=>c.feu);r.feux=f?[f.feu.array[0],f.feu.array[1]]:null;
  mdvhFrame(MD,0);return r});
ok(roue.feux&&roue.feux[0]===0&&roue.feux[1]===1,'la nuit, les feux d’une voiture garée sont éteints, ceux d’une voiture qui roule allumés');
ok(roue.bloc<.01&&roue.sport<.01&&Math.abs(roue.voiture-.4)<.01,'les roues : celle d’une moto d’un seul bloc reste dans sa fourche ('+(roue.bloc||0).toFixed(2)+' rad), celles d’une voiture braquent ('+(roue.voiture||0).toFixed(2)+' rad)');
// Un véhicule laissé au milieu de la voie : la voiture qui arrive s'arrête derrière (sans le toucher), puis le double par
// la gauche et revient dans sa voie.
const dep=await p.evaluate(()=>{if(!MDVH)return {};
  const c=MD.trafic.v.find(q=>MDVH[q.vh]&&MDVH[q.vh].cat==='auto'&&!q.anneau&&!q.vir&&(q.sens>0?q.A.L-q.s:q.s)>26);if(!c)return {rien:true};
  const autres=MD.trafic.v.filter(q=>q!==c);MD.trafic.v.length=0;MD.trafic.v.push(c);
  const hx=Math.sin(c.ry), hz=Math.cos(c.ry), M=MDVH.citadine, x=c.x+hx*12, z=c.z+hz*12;
  const g={id:'citadine',x,y:c.y,z,ry:c.ry+.12,ci:2,c:mdvhTeinte('citadine',2),col:mdvhObstacle(M,x,z,c.ry+.12),rl:0,laisse:true};MD.garees.push(g);
  // Deux rectangles (centre, cap, demi-longueur, demi-largeur) se touchent-ils ? (les axes séparateurs)
  const rect=(x,z,ry,a,b)=>({x,z,u:[Math.sin(ry),Math.cos(ry)],v:[Math.cos(ry),-Math.sin(ry)],a,b});
  const touche=(P,Q)=>[P.u,P.v,Q.u,Q.v].every(ax=>{const pr=R=>Math.abs(R.u[0]*ax[0]+R.u[1]*ax[1])*R.a+Math.abs(R.v[0]*ax[0]+R.v[1]*ax[1])*R.b, d=Math.abs((Q.x-P.x)*ax[0]+(Q.z-P.z)*ax[1]);return d<pr(P)+pr(Q)});
  const Mc=MDVH[c.vh], r={arret:false,touche:0,passe:false,dec:0,retour:false,t:0};
  for(let i=0;i<30*24;i++){MD.trafic.maj(1/30,MD.cam.position,null);
    if(touche(rect(c.x,c.z,c.ry,Mc.L/2,mdvhDemiL(Mc)),rect(g.x,g.z,g.ry,M.L/2,mdvhDemiL(M))))r.touche++;
    if(c.vit<.2&&!c.dep)r.arret=true;r.dec=Math.max(r.dec,c.decC||0);
    const a2=(g.x-c.x)*Math.sin(c.ry)+(g.z-c.z)*Math.cos(c.ry);if(a2<-(Mc.L+M.L)/2-1&&!r.passe){r.passe=true;r.t=i/30}
    if(r.passe&&!c.dep&&!(c.decC)){r.retour=true;break}}
  MD.trafic.v.length=0;MD.trafic.v.push(c,...autres);MD.garees=MD.garees.filter(q=>q!==g);
  return r});
ok(dep.arret&&dep.touche===0&&dep.passe&&dep.dec>1&&dep.retour,'un véhicule laissé sur la chaussée : la voiture s’arrête derrière, le double par la gauche (décalée de '+(dep.dec||0).toFixed(1)+' m, passé en '+(dep.t||0).toFixed(1)+' s) sans le toucher ('+dep.touche+'), puis revient dans sa voie');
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
const barre=await p.evaluate(()=>{mdMode('marche');
  // Un yacht à quai, la proue vers le large.
  const auLarge=n=>Math.sin(n.n.rotation.y)*n.n.position.x+Math.cos(n.n.rotation.y)*n.n.position.z>0;
  const N=MD.navires.find(n=>n.quai&&n.n.userData.type==='Yacht'&&auLarge(n))||MD.navires.find(n=>n.quai&&auLarge(n))||MD.navires.find(n=>n.quai);
  const q=N.n.position, d=mdBateauDim(N), c=Math.cos(N.n.rotation.y), s=Math.sin(N.n.rotation.y);
  // Depuis l'eau, le long de son flanc : l'invite, puis E.
  mdTeleporter(MD,q.x+c*(d.l/2+1.6),q.z-s*(d.l/2+1.6),0);MD.p.nage=true;MD.p.y=MD_NAGE_Y;for(let i=0;i<3;i++)mdMarche(MD,1/30);
  const r={invite:MD.batProche===N};mdInteragir();const B=MD.barre;r.pris=!!B&&B.N===N;if(!B)return r;
  r.poste=+(MD.p.y-q.y).toFixed(2);r.hud=document.getElementById('md-vh').classList.contains('on');
  const x0=B.x,z0=B.z;let pire=0,ko=0;
  const pas=(cle,n)=>{MD.cle=cle;for(let i=0;i<n;i++){mdPiloter(MD,1/30);
    for(const f of [[0,.5],[.5,0],[-.5,0],[0,-.5]]){const lx=f[0]*d.l,lz=f[1]*d.L,cc=Math.cos(B.ry),ss=Math.sin(B.ry),px=B.x+lx*cc+lz*ss,pz=B.z-lx*ss+lz*cc;const h=mdHaut(MD.W,px,pz);pire=Math.max(pire,h);if(mdSurPont(MD.W,px,pz))ko++}}};
  pas({av:true},180);r.v=B.v;r.d=Math.hypot(B.x-x0,B.z-z0);r.cabre=B.tg<-.005;pire=-99;ko=0;
  pas({av:true,g:true},180);r.vire=Math.abs(B.ry-N.amarre.ry)>.3;
  pas({av:true,run:true},900);pas({av:true,d:true},300);pas({av:true,run:true},600);
  r.fond=pire;r.pont=ko;r.g=mdBarreCode(MD);r.vu=(_ecrits.length?_ecrits[_ecrits.length-1][1].g:'');
  pas({},300);r.nouds=document.getElementById('md-vh-v').textContent;
  mdBarreQuitter(MD,true);r.quitte=!MD.barre&&N.libre;r.apres=MD.p.nage?'nage':MD.p.pont?'ponton':'terre';
  return r});
ok(barre.invite&&barre.pris&&barre.poste>1.5&&barre.hud,'à la nage le long d’un yacht à quai : E pour prendre la barre (debout au poste, à '+barre.poste+' m)');
ok(barre.v>2&&barre.d>8&&barre.cabre,'les gaz : il prend de la vitesse et se cabre ('+(barre.v*1.944).toFixed(0)+' nœuds, '+(barre.d||0).toFixed(0)+' m) ; la barre le fait virer ('+(barre.vire?'oui':'non')+')');
ok(barre.vire&&barre.fond<-2.6&&barre.pont===0,'il ne touche jamais le fond (le plus haut : '+(barre.fond||0).toFixed(1)+' m) et ne passe sous aucun pont ('+barre.pont+')');
ok(/^b:\d+\.-?[\d.]+$/.test(barre.vu),'les autres te voient à la barre (g = « '+barre.vu+' »)');
ok(barre.quitte,'on lâche la barre : le bateau reste où il est, on descend ('+barre.apres+')');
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
