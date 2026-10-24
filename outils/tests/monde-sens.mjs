// Le sens du jeu dans le monde Minotor : les logos des firmes (propylées, médaillons, bannières, stèles, mosaïques,
// étiquettes), le guide d'arrivée au fil du mythe, les Travaux (lus dans les données, jamais la prise de risque), le panneau « Ton
// empire », embellir sa cité avec l'or, les défis (portes, chrono, record publié, statues du mois), Échap.
//   node monde-sens.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8671+W%17,W,H,false);
// (le rendu logiciel des tests — SwiftShader — met parfois plusieurs minutes à dessiner une image de tout l'archipel)
p.setDefaultTimeout(600000);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};const d=getUserData();d.monde={};
  window._ecrits=[];window.fbAuth={currentUser:{uid:'moi'}};window.fbDb={};
  // Un faux Firestore : un champion du mois au tour de la Cité (pour sa statue).
  const mois=(typeof todayISO==='function'?todayISO():new Date().toISOString()).slice(0,7);
  window._defis=[{id:'un-autre',v:{p:'Léa',s:'roi.f1',t:{'cite-auto':61200},m:mois,tm:{'cite-auto':61200},u:Date.now()}}];
  window.fbFns={collection:(db,c)=>c,doc:(db,c,id)=>c+'/'+id,setDoc:(r,o)=>{_ecrits.push([r,o]);return Promise.resolve()},deleteDoc:()=>Promise.resolve(),onSnapshot:(ref,cb)=>()=>{},
    getDocs:(c)=>Promise.resolve({forEach:f=>(c==='defis'?_defis:[]).forEach(x=>f({id:x.id,data:()=>x.v}))})};
  localStorage.setItem('jd-monde-ciel',JSON.stringify({heure:'jour',meteo:'clair'}));
  m3Ouvrir();
});
await p.waitForFunction(()=>window.MD&&MD.raf,{timeout:150000}).catch(()=>{});
await p.waitForTimeout(2500);

// ── Les logos des firmes ──
const E=await p.evaluate(()=>{const E=MD.enseignes;return {port:E.portiques.length,tot:E.totems.length,med:E.medaillons.length,mos:E.mosaiques.length,ban:E.bannieres,
  // le portique enjambe l'avenue : ses deux piliers sont sur un trottoir, loin des troncs
  piliers:E.portiques.every(q=>[-1,1].every(sg=>!!mdTrottoir(MD.W,q.x-q.uz*sg*5.3,q.z+q.ux*sg*5.3))),
  labs:document.querySelectorAll('#md .md-lab.ile.lg .jd-flogo').length,ims:E.im.filter(Boolean).length,n:MD_ILES.length}});
ok(E.port===E.n&&E.tot===E.n&&E.med===E.n,'chaque île a ses propylées, sa stèle à Cnossos et son médaillon de pylône ('+E.port+', '+E.tot+', '+E.med+')');
ok(E.mos>=10&&E.ban>200,'les mosaïques des places ('+E.mos+') et les étendards aux braseros ('+E.ban+')');
ok(E.piliers,'les colonnes des propylées sont posées sur les trottoirs');
ok(E.labs===E.n,'les étiquettes des îles portent le logo de leur firme ('+E.labs+')');
// Rien ne flotte : chaque arbre repose sur le point le plus bas de son emprise (le sol où l'on marche : un arbre de square
// est sur la pelouse de sa parcelle, à hauteur du trottoir).
const pose=await p.evaluate(()=>{let pire=0,n=0,qui='';(MD.arbres||[]).forEach(a=>{if(a.deco)return;n++;const r=.36*a.s;let m=mdSolMarche(MD.W,a.x,a.z).y;
  for(let k=0;k<6;k++){const t=k/6*Math.PI*2;m=Math.min(m,mdSolMarche(MD.W,a.x+Math.cos(t)*r,a.z+Math.sin(t)*r).y)}if(a.y-m>pire){pire=a.y-m;qui=(a.ville?'ville ':'')+a.t}});return {pire,n,qui}});
ok(pose.n>1000&&pose.pire<=.001,'aucun arbre ne flotte au-dessus du sol ('+pose.n+' arbres, écart max '+pose.pire.toFixed(3)+' m'+(pose.qui?' · '+pose.qui:'')+')');

// ── Le guide d'arrivée (la première fois) ──
const g0=await p.evaluate(()=>({on:!!document.querySelector('#md-guide.on'),n:MD.guide&&MD.guide.E.length,mode:MD.mode}));
ok(g0.on&&g0.n>=4&&g0.mode==='ciel','le guide s’ouvre à la première visite, vu du ciel ('+g0.n+' étapes)');
const g1=await p.evaluate(async()=>{const vus=[];for(let i=0;i<10&&MD.guide;i++){vus.push(document.querySelector('#md-guide>b').textContent);document.querySelector('#md-guide .md-guide-go').click();await new Promise(r=>setTimeout(r,60))}
  return {vus,ferme:!MD.guide,mode:MD.mode,garde:(getUserData().monde||{}).guide}});
ok(g1.ferme&&g1.mode==='marche'&&g1.garde===1,'« Suivant » jusqu’à « C’est parti » : retour à pied, le guide est retenu');
ok(g1.vus.some(t=>/prop firm/i.test(t))&&g1.vus.some(t=>/édifices/i.test(t))&&g1.vus.some(t=>/Travaux/i.test(t))&&g1.vus.some(t=>/trières/i.test(t)),'il raconte l’empire au fil du mythe : '+g1.vus.join(' · '));

// ── Les missions ──
const m0=await p.evaluate(()=>{const L=mdmListe(MD);return {n:L.length,jour:L.filter(q=>q.d.p==='jour').length,monde:L.filter(q=>q.d.p==='monde').length,sem:L.filter(q=>q.d.p==='semaine').length,
  sans:L.filter(q=>q.e.sans).map(q=>q.d.id),rows:document.querySelectorAll('#md-mis .md-mis-r').length,risque:MDM_DEF.some(d=>/trade plus|gagne|positions?/i.test(d.nom))}});
ok(m0.jour>=6&&m0.monde===2&&m0.sem>=4&&m0.rows>=6,'les Travaux du jour ('+m0.jour+'), du monde ('+m0.monde+') et de la semaine ('+m0.sem+'), suivis en haut à gauche');
ok(!m0.risque,'aucun Travail ne pousse à trader plus ni à gagner');
const m1=await p.evaluate(()=>{const d=getUserData(), j=mdmAuj();d.rituals=d.rituals||{};d.rituals[j]={posee:Date.now()};const xp0=(d.monde.xp||0), n0=MD.niv.xp;
  const g=mdmVerifier(MD);return {g:g.map(x=>x.id),xp:(getUserData().monde.xp||0)-xp0,or:getUserData().monde.or||0,niv:MD.niv.xp-n0,toast:document.querySelector('#md-toast').textContent,
    deja:mdmVerifier(MD).length,moi:document.querySelector('#md .md-moi-t em').textContent}});
ok(m1.g.indexOf('eq')>=0&&m1.xp>=40&&m1.niv>=40,'l’équation posée aujourd’hui : « Consulte l’oracle » est accompli (+'+m1.xp+' XP, '+m1.or+' or)');
ok(/Travail accompli/.test(m1.toast)&&m1.deja===0,'un bandeau l’annonce, une seule fois');
ok(/or/.test(m1.moi)||/\d/.test(m1.moi),'la carte du joueur montre son niveau et son or ('+m1.moi.trim()+')');
// Une mission du monde : passer sous un portique (le personnage le traverse à pied).
const m2=await p.evaluate(()=>{const q=MD.enseignes.portiques[2];mdMode('marche');mdTeleporter(MD,q.x-q.ux*4,q.z-q.uz*4,Math.atan2(q.ux,q.uz));MD.teleT=-9;
  MD.mdmPrec=null;for(let i=0;i<4;i++)mdmFrame(MD,1/30);MD.cle={av:true};for(let i=0;i<60;i++){mdMarche(MD,1/30);mdmFrame(MD,1/30)}MD.cle={};
  return {port:(MD.mis.c.port||[]).slice(),ile:q.ile,iles:(MD.mis.c.iles||[]).slice()}});
ok(m2.port.indexOf(m2.ile)>=0&&m2.iles.indexOf(m2.ile)>=0,'passer les propylées d’une île compte (propylées : '+m2.port.length+', îles : '+m2.iles.length+')');
// Un Travail du monde : traverser le Labyrinthe jusqu'au Minotaure (on n'y arrive qu'au bout du seul chemin).
const m3=await p.evaluate(()=>{const c=MD.mis.c;c.lab=0;mdMode('marche');mdTeleporter(MD,1.2,1.4,0);MD.teleT=-9;MD.mdmT=0;for(let i=0;i<20;i++)mdmFrame(MD,1/30);return {lab:c.lab,def:MDM_DEF.some(d=>d.id==='w-lab')}});
ok(m3.def&&m3.lab===1,'« Traverse le Labyrinthe » : arrivé dans la salle du Minotaure, le Travail compte');

// ── Le panneau « Ton empire » ──
const e0=await p.evaluate(()=>{mdEmpireOuvrir('empire');const p=document.getElementById('md-pan');return {on:p.classList.contains('on'),tabs:p.querySelectorAll('.md-em-tabs button').length,
  rows:p.querySelectorAll('.md-eb').length,batis:MD.batis.length,w:p.getBoundingClientRect().width,leg:!!p.querySelector('.md-em-legende')}});
ok(e0.on&&e0.tabs===4&&e0.rows===e0.batis&&e0.leg,'« Ton empire » : quatre onglets, un compte par ligne ('+e0.rows+'), la légende de la cité');
const e1=await p.evaluate(()=>{const b=MD.batis[0];document.querySelector('#md-pan .md-eb .md-rond').click();return {d:Math.hypot(MD.p.x-b.x,MD.p.z-b.z),pan:document.getElementById('md-pan').classList.contains('on'),mode:MD.mode}});
ok(e1.d<16&&!e1.pan&&e1.mode==='marche','« Y aller » : on arrive à pied devant l’édifice ('+e1.d.toFixed(1)+' m)');
const e2=await p.evaluate(()=>{const r={};['missions','embellir','defis'].forEach(o=>{mdEmpireOuvrir(o);r[o]=document.querySelectorAll('#md-pan .md-mi,#md-pan .md-dc,#md-pan .md-df').length});r.tabs=[...document.querySelectorAll('#md-pan .md-em-tabs button')].map(b=>b.textContent.trim()).join(', ');return r});
ok(e2.missions>=10&&e2.embellir>=10&&e2.defis===5&&/Les Travaux/.test(e2.tabs)&&/Les Jeux/.test(e2.tabs),'les onglets Les Travaux ('+e2.missions+'), Embellir ('+e2.embellir+') et Les Jeux ('+e2.defis+') : '+e2.tabs);

// ── Embellir : poser un banc sur un trottoir de son île, puis le ranger ──
const d0=await p.evaluate(()=>{const d=getUserData();d.monde.or=500;MD.F.xpM=d.monde.xp;mdPanFermer();
  // un endroit libre sur le trottoir d'une île à soi
  let spot=null;for(const b of MD.batis){if(!b.ile||b.ile.hub)continue;const L=b.lot;for(const k of [6.6,7]){for(const sg of [-1,1]){
    const tx=-(L.fz||1), tz=(L.fx||0), x=L.x+(L.fx||0)*k+tx*sg*2, z=L.z+(L.fz||1)*k+tz*sg*2;if(mddZone(MD,x,z).ok&&mdeLibre(MD,x,z,1.1)){spot={x,z,ry:Math.atan2(L.fx||0,L.fz||1)};break}}if(spot)break}if(spot)break}
  if(!spot)return {spot:null};
  const s0=mdOr(MD).solde;mddChoisir('banc');const P=MD.place;const dist=P.it.r+1.6;
  MD.p.x=spot.x-Math.sin(spot.ry)*dist;MD.p.z=spot.z-Math.cos(spot.ry)*dist;MD.p.ry=spot.ry;mddFrame(MD);
  const okp=P.ok, msg=P.msg;mddValider();
  return {spot:!!spot,okp,msg,deco:(getUserData().monde.deco||[]).length,decos:MD.decos.length,s0,s1:mdOr(MD).solde}});
ok(d0.spot&&d0.okp&&d0.deco===1&&d0.decos===1,'un banc se pose sur le trottoir d’une île à soi ('+d0.msg+')');
ok(d0.s0-d0.s1===20,'il coûte son prix en or ('+d0.s0+' → '+d0.s1+')');
const d1=await p.evaluate(()=>{const x=MD.decos[0].d;return {route:mddZone(MD,MD.W.iles[0].urb.rues[0].x0*.5+MD.W.iles[0].urb.rues[0].x1*.5,MD.W.iles[0].urb.rues[0].z0*.5+MD.W.iles[0].urb.rues[0].z1*.5).ok,
  eau:mddZone(MD,0,300).ok,occupe:mdeLibre(MD,x.x,x.z,.5)}});
ok(!d1.route&&!d1.eau&&!d1.occupe,'jamais sur la chaussée ni dans l’eau, et la place du banc est prise');
const d2=await p.evaluate(()=>{const s0=mdOr(MD).solde;mddRanger(0);mdPanFermer();return {deco:(getUserData().monde.deco||[]).length,decos:MD.decos.length,rendu:mdOr(MD).solde-s0}});
ok(d2.deco===0&&d2.decos===0&&d2.rendu===20,'« Ranger » : le banc disparaît, l’or revient');

// ── Les défis ──
const f0=await p.evaluate(()=>{MDF_DEFIS.forEach(d=>d.min=0);mdfLancer('cite-auto');const D=MD.defi;return {defi:!!D,vh:MD.vh.moi&&MD.vh.moi.id,portes:D&&D.R.portes.length,hud:!!document.querySelector('#md-chrono.on'),g:!!(D&&D.g)}});
ok(f0.defi&&f0.vh==='course'&&f0.portes===9&&f0.hud&&f0.g,'« La course de chars » : en char de course, neuf portes, le chrono affiché');
const f1=await p.evaluate(async()=>{const D=MD.defi, V=MD.vh.moi;for(const q of D.R.portes){V.x=q.c.x-q.ux*3;V.z=q.c.z-q.uz*3;mdfFrame(MD,1/30);await new Promise(r=>setTimeout(r,25));if(!MD.defi)break;V.x=q.c.x+q.ux*3;V.z=q.c.z+q.uz*3;mdfFrame(MD,1/30);if(!MD.defi)break}
  const m=getUserData().monde;return {fini:!MD.defi,rec:(m.rec||{})['cite-auto'],recM:m.recM&&m.recM.t['cite-auto'],pub:_ecrits.filter(e=>e[0]==='defis/moi').length,defiCpt:MD.mis.c.defi,toast:document.querySelector('#md-toast').textContent}});
ok(f1.fini&&f1.rec>0&&f1.recM===f1.rec,'toutes les portes passées : le temps est gardé ('+f1.rec+' ms, record du mois aussi)');
ok(f1.pub>=1,'le record est publié au classement du monde (defis/moi)');
ok(f1.defiCpt>=1,'le Travail du monde « Dispute une épreuve des Jeux » avance');
const f2=await p.evaluate(()=>{mdfLancer('regate');const r={barre:!!MD.barre,defi:!!MD.defi,portes:MD.defi&&MD.defi.R.portes.length};mdfAbandon(true);if(MD.barre)mdBarreQuitter(MD,true);
  mdfLancer('nage');r.nage=!!MD.defi&&Math.hypot(MD.p.x-MD.defi.R.depart.x,MD.p.z-MD.defi.R.depart.z)<3;mdfAbandon(true);return r});
ok(f2.barre&&f2.defi&&f2.portes===7&&f2.nage,'la régate prend la barre d’une galère du port ; la traversée part du bout d’un ponton');
const f3=await p.evaluate(()=>new Promise(ok=>{MD.mdfCl=null;mdfClassement(MD,L=>{mdfStatues(MD,L);setTimeout(()=>ok({n:(MD.mdfStat||[]).length,lab:(MD.mdfStat||[])[0]&&MD.mdfStat[0].lab.el.textContent}),300)})}));
ok(f3.n>=1&&/Léa/.test(f3.lab||''),'le champion du mois a sa statue de bronze dans l’allée des champions ('+(f3.lab||'—')+')');

// ── Échap : d'abord le panneau, puis le monde ──
const x0=await p.evaluate(async()=>{mdEmpireOuvrir('missions');await new Promise(r=>setTimeout(r,50));return 1});
await p.keyboard.press('Escape');await p.waitForTimeout(200);
const x1=await p.evaluate(()=>({monde:!!window.MD,pan:document.getElementById('md-pan').classList.contains('on')}));
ok(x1.monde&&!x1.pan,'Échap ferme le panneau sans quitter le monde');
await p.screenshot({path:S+'shots/monde-sens-'+W+'.png'});
console.log(errs.length?'Erreurs :\n'+errs.slice(0,10).join('\n'):'aucune erreur');ok(!errs.length,'aucune erreur dans la console');
await fin();
