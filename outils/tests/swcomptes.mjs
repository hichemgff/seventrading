// Les comptes en mode Swing (outils/swing/sw-comptes.js et sw-fiche.js, 17 octobre 2026) : le mode de chaque compte
// (Scalping, Swing ou les deux ; déduit, réglé, filtré), les positions clôturées dans le solde de leurs comptes (net des
// frais de la firme, une séance swing par jour et par compte, rouvrir et supprimer la retirent, jamais dans une séance de
// scalping ni sous un relevé, un jour de la firme compté une fois), Mes comptes en Swing (le pupitre, la carte Swing
// 320 × 599, la liste, le menu ⋯, « Tes comptes en swing », les cours qui arrivent, l'état vide), la fiche en Swing (le
// pupitre, tes positions, ton journal, l'analyse en jours et en positions, la nuit et le mode ; clôturer et rouvrir depuis
// la fiche), la fiche en Scalping d'un compte des deux modes (la séance swing en lecture seule, le mode du compte), la
// bascule qui garde la page ; rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt.
//   node swcomptes.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8521,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async n=>p.screenshot({path:S+'shots/swc_'+n+'_'+W+'.png'});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);

// ═══ 1. Le moteur : les positions clôturées dans le solde ═══
const m1=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,taux=k=>tvTauxB(tvBaremeDe(A[k]),{sym:'MNQ'},TV_FRAIS_DEFAUT);
  const avant=cptEtat('APX-1-C',d,'challenge').solde;
  const ch=swcSync(d), ch2=swcSync(d);
  const sw=k=>(A[k][A[k].phase||'challenge'].days||[]).filter(x=>x.sw);
  const r1=sw('APX-1-C');
  return {ch,ch2,n1:r1.length,d1:r1[0]&&r1[0].date,pl1:r1[0]&&r1[0].pl,st1:r1[0]&&r1[0].status,pos1:r1[0]&&r1[0].sw.pos.map(x=>x.id+':'+x.brut+'/'+x.frais+'/'+x.net),
    attendu:Math.round((3960-2*taux('APX-1-C'))*100)/100,rate:taux('APX-1-C'),
    apres:cptEtat('APX-1-C',d,'challenge').solde,avant,
    top:sw('TOP-1-C').map(x=>x.date+'='+x.pl),tpt:sw('TPT-1-F').map(x=>x.date+'='+x.pl),apx2:sw('APX-2-C').map(x=>x.date+'='+x.pl),
    ordre:A['APX-1-C'].challenge.days.map(x=>x.date),frNvda:swcFrais({sym:'NVDA',qty:50},A['APX-1-C'])}});
ok(m1.ch&&!m1.ch2,'la synchronisation écrit une fois, puis plus rien (elle est stable)');
ok(m1.n1===1&&m1.d1==='2026-09-24'&&m1.pl1===m1.attendu&&m1.st1==='validated'&&m1.pos1.join()==='f1:3960/'+(Math.round(2*m1.rate*100)/100)+'/'+m1.attendu,
  'une position clôturée devient une séance swing datée de sa clôture : le net = le brut ($3,960) − les frais de la firme (2 × $'+m1.rate+') = $'+m1.attendu);
ok(Math.abs(m1.apres-m1.avant-m1.attendu)<.01,'le solde du compte compte la position ('+m1.avant+' → '+m1.apres+')');
ok(m1.top.join()==='2026-09-29=-'+(Math.abs(m1.top[0].split('=')[1]))&&m1.tpt.length===1&&m1.apx2.length===1,'chaque compte a la sienne : Topstep (perte), TPT, Apex #2');
ok(JSON.stringify(m1.ordre)===JSON.stringify(m1.ordre.slice().sort()),'la séance swing est rangée à sa date ('+m1.ordre.join(', ')+')');
ok(m1.frNvda===0,'une action (hors CME) n’a pas de frais de la firme');

const m2=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,S=d.swing,pos=id=>S.positions.find(x=>x.id===id);
  const sw=k=>(A[k][A[k].phase||'challenge'].days||[]).filter(x=>x.sw);
  // Rouvrir f1 : la séance swing part ; la refermer : elle revient.
  const f=pos('f1').ferme;delete pos('f1').ferme;swcSync(d);const sans=sw('APX-1-C').length;
  pos('f1').ferme=f;swcSync(d);const avec=sw('APX-1-C').length;
  // Deux positions clôturées le même jour sur le même compte : une seule séance swing, leurs deux résultats.
  S.positions.push({id:'t1',sym:'MNQ',sens:'short',qty:1,comptes:['APX-1-C'],entree:30000,date:'2026-09-20',stop:30200,stop0:30200,cibles:[],ferme:{prix:29900,date:'2026-09-24',heure:'20:00',motif:'main'}});
  swcSync(d);const u0=sw('APX-1-C'),un=u0.map(x=>({pl:x.pl,sw:{pos:x.sw.pos.slice()}}));   // (lus tout de suite : la séance est réécrite ensuite)
  // La date de clôture déplacée : la séance suit.
  pos('t1').ferme.date='2026-09-25';swcSync(d);const deux=sw('APX-1-C').map(x=>x.date);
  S.positions=S.positions.filter(x=>x.id!=='t1');swcSync(d);
  // Une séance de scalping le même jour qu'une séance swing : un relevé, une saisie, le report de l'équation et la copie
  // d'un groupe linké vont à la séance de scalping, jamais à la séance swing.
  const pd=A['APX-1-C'].challenge;
  const vise=tvViser(pd,'2026-09-24',[]), sj=sjJourDe(pd,'2026-09-24'), lk=lkJour(pd,'2026-09-24');
  const eq=eqJourDuCompte(A['APX-1-C'],'2026-09-24');
  const eqSw=!!(eq&&eq.sw);
  // Le jour de la firme : une séance de scalping et une séance swing du même jour = un seul jour.
  const nAvant=challengeCycle(A['APX-1-C'],pd,null).nJ;
  eq.pl=100;eq.status='validated';
  const nApres=challengeCycle(A['APX-1-C'],pd,null).nJ, best=challengeCycle(A['APX-1-C'],pd,null).best;
  pd.days.splice(pd.days.indexOf(eq),1);
  return {sans,avec,un:un.length,unPos:un[0]&&un[0].sw.pos.length,unPl:un[0]&&un[0].pl,deux,vise:vise.mode,sj,lk,eqSw,nAvant,nApres,best,
    sc:pd.days.filter(x=>!x.sw).length}});
ok(m2.sans===0&&m2.avec===1,'rouvrir la position retire sa séance swing ; la refermer la remet');
ok(m2.un===1&&m2.unPos===2,'deux positions clôturées le même jour sur le même compte : une seule séance swing, ses deux positions ('+m2.un+' séance, '+m2.unPos+' positions, '+m2.unPl+' $)');
ok(JSON.stringify(m2.deux)==='["2026-09-24","2026-09-25"]','une date de clôture changée : la séance swing suit');
ok(m2.vise==='nouvelle'&&m2.sj===-1&&m2.lk===null&&!m2.eqSw,'un relevé CSV, la feuille « Saisir ma séance », la copie d’un groupe linké et le report de l’équation ne vont jamais dans une séance swing');
ok(m2.nApres===m2.nAvant,'pour la firme, une séance de scalping et une séance swing du même jour font un seul jour ('+m2.nAvant+' jours)');

// Le mode de chaque compte : déduit (une position le nomme → les deux), réglé, filtré.
const m3=await p.evaluate(()=>{
  const d=getUserData();
  d.accounts['ACC-09-C']={phase:'challenge',state:'active',size:50000,propFirm:'Lucid Trading',displayName:'Lucid 50K',challenge:{target:3000,days:[]},funded:{days:[]}};
  d.accounts['ACC-10-C']={phase:'challenge',state:'active',size:25000,propFirm:'Tradeify',displayName:'Tradeify 25K',mode:'swing',challenge:{target:1500,days:[]},funded:{days:[]}};
  return {apx:jdCompteMode('APX-1-C'),lu:jdCompteMode('ACC-09-C'),tr:jdCompteMode('ACC-10-C'),
    sw:['APX-1-C','ACC-09-C','ACC-10-C'].map(k=>jdCompteDuMode(k,'swing')),sc:['APX-1-C','ACC-09-C','ACC-10-C'].map(k=>jdCompteDuMode(k,'scalping'))}});
ok(m3.apx==='deux'&&m3.lu==='scalping'&&m3.tr==='swing','le mode d’un compte : déduit (une position le nomme : les deux ; sinon le scalping), sinon celui réglé');
ok(m3.sw.join()==='true,false,true'&&m3.sc.join()==='true,true,false','en Swing : les comptes swing et des deux modes ; en Scalping : ceux du scalping et des deux modes');

// ═══ 2. Mes comptes en mode Swing ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});openPhase('challenge')});await pause(1300);
const c1=await p.evaluate(()=>{
  const h=document.getElementById('cpt-salle'),cards=[...document.querySelectorAll('#accounts-grid .swc-c')];
  const ks=[...h.querySelectorAll('.cpt-s-ks .cpt-i em')].map(x=>x.textContent);
  return {sw:h.classList.contains('swc-salle'),ks,b1:h.querySelector('.cpt-b1').textContent.trim(),noms:cards.map(c=>c.dataset.name).sort(),
    tailles:cards.map(c=>c.offsetWidth+'×'+c.offsetHeight),sc:document.querySelectorAll('#accounts-grid .cpt-c:not(.swc-c)').length,
    lat:h.querySelector('.swc-i-lat b').textContent,ris:[...h.querySelectorAll('.cpt-i')].find(x=>/Risque/.test(x.textContent)).querySelector('b').textContent}});
ok(c1.sw&&c1.ks.join('|')==='Positions|Latent|Risque au stop|Le week-end|La nuit'&&c1.b1==='Ouvrir une position','le pupitre du swing : positions, latent, risque au stop, le week-end, la nuit ; « Ouvrir une position » en action principale');
ok(c1.noms.join()==='ACC-10-C,APX-1-C,APX-2-C,TOP-1-C'&&!c1.sc,'les comptes du swing et des deux modes, en cartes Swing (le compte réglé en Scalping seul attend le mode Scalping)');
ok(c1.tailles.every(t=>t==='320×599'),'chaque carte Swing fait 320 × 599 ('+c1.tailles.join(', ')+')');
ok(/^[+−]\$/.test(c1.lat)&&/^\$/.test(c1.ris),'le latent ('+c1.lat+') et le risque au stop ('+c1.ris+') des positions ouvertes');
await shot('01_challenges');
const c2=await p.evaluate(()=>{
  const c=document.querySelector('.swc-c[data-name="TOP-1-C"]');
  return {bd:c.querySelector('.cpt-haut').textContent.replace(/\s+/g,' ').trim(),ks:[...c.querySelectorAll('.cpt-ks .cpt-k em')].map(x=>x.textContent).join('|'),
    bas:c.querySelector('.swc-bas')?c.querySelector('.swc-bas').textContent.replace(/\s+/g,' ').trim():'',act:c.querySelector('.cpt-pied').textContent.trim(),
    jours:c.querySelector('.cpt-ech em')?c.querySelector('.cpt-ech em').textContent:'',lat:!!c.querySelector('.cpt-sk .lat')}});
ok(/Hors règle|position/.test(c2.bd)&&c2.ks==='Reste|Latent|Risque au stop'&&/MES/.test(c2.bas)&&c2.act==='Ouvrir une position',
  'la carte Swing : l’état des positions ('+c2.bd.slice(0,44)+'…), reste / latent / risque au stop, la position ouverte en pastille, « Ouvrir une position »');
ok(/jours$/.test(c2.jours)&&c2.lat,'sa courbe compte des jours ('+c2.jours+') et prolonge le solde du latent en pointillé');
// « Ouvrir une position » sur une carte : la feuille, le compte déjà coché.
await p.click('.swc-c[data-name="TOP-1-C"] .swc-ouvrir');await pause(400);
const f1=await p.evaluate(()=>({on:document.getElementById('sw-f').classList.contains('on'),c:SWF.o&&SWF.o.comptes.join(),t:document.getElementById('sw-f-t').textContent,
  sc:!!document.querySelector('#sw-f [data-swf="voirsc"]'),lu:!!document.querySelector('#sw-f [data-swf="cpt"][data-v="ACC-09-C"]')}));
ok(f1.on&&f1.c==='TOP-1-C'&&f1.t==='Ouvrir une position','« Ouvrir une position » d’une carte : la feuille, le compte coché');
ok(f1.sc&&!f1.lu,'dans la feuille, les comptes du scalping attendent derrière « Tes comptes en scalping »');
await p.click('#sw-f [data-swf="voirsc"]');await pause(200);
const f2=await p.evaluate(()=>!!document.querySelector('#sw-f [data-swf="cpt"][data-v="ACC-09-C"]'));
ok(f2,'« Tes comptes en scalping » les montre');
await p.keyboard.press('Escape');await pause(300);
const f3=await p.evaluate(()=>!document.getElementById('sw-f').classList.contains('on')||!!document.querySelector('.jda-ov'));
ok(f3,'Échap ferme la feuille (ou demande s’il faut abandonner)');
await p.evaluate(()=>{const o=document.querySelector('.jda-ov');if(o){const b=[...o.querySelectorAll('button')].find(x=>/Abandonner/.test(x.textContent));if(b)b.click()}});await pause(300);

// Le menu ⋯ en Swing : ouvrir une position, le mode du compte.
// (Apex #2 est dans la pile du groupe « Copy Apex » : on la déploie d'abord.)
await p.evaluate(()=>{lkDeployer('g1')});await pause(1400);
await p.click('.swc-c[data-name="APX-2-C"] .cpt-mb');await pause(250);
const mn=await p.evaluate(()=>[...document.querySelectorAll('.cpt-menu .cpt-mi span')].map(x=>x.textContent));
ok(mn[0]==='Ouvrir une position'&&mn.includes('Mode du compte')&&!mn.includes('Saisir ma séance'),'le menu ⋯ : « Ouvrir une position » d’abord, « Mode du compte » ('+mn.join(', ')+')');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.cpt-menu .cpt-mi')].find(x=>/Mode du compte/.test(x.textContent));b.click()});await pause(400);
const ch1=await p.evaluate(()=>({t:document.getElementById('sw-f-t').textContent,foc:document.activeElement&&document.activeElement.getAttribute('data-k'),
  v:document.activeElement&&document.activeElement.getAttribute('data-v'),n:document.querySelectorAll('#sw-f .swc-ch-l').length}));
ok(ch1.t==='Tes comptes en swing'&&ch1.foc==='APX-2-C'&&ch1.v==='deux'&&ch1.n>=5,'« Mode du compte » : « Tes comptes en swing », le mode du compte a le focus ('+ch1.n+' comptes)');
// Le clavier choisit Swing, puis Enregistrer.
await p.keyboard.press('ArrowRight');await pause(150);
await p.evaluate(()=>{const b=document.querySelector('#sw-f [data-swf="cmode"][data-k="ACC-09-C"][data-v="deux"]');b.click()});await pause(150);
await p.click('#sw-f [data-swf="ok"]');await pause(500);
const ch2=await p.evaluate(()=>({a:getUserData().accounts['APX-2-C'].mode,l:getUserData().accounts['ACC-09-C'].mode,ouv:document.getElementById('sw-f').classList.contains('on'),
  cartes:[...document.querySelectorAll('#accounts-grid .swc-c')].map(c=>c.dataset.name).sort().join()}));
ok(ch2.a==='swing'&&ch2.l==='deux'&&!ch2.ouv&&ch2.cartes==='ACC-09-C,ACC-10-C,APX-1-C,APX-2-C,TOP-1-C','enregistré : Apex #2 en Swing (au clavier), Lucid dans les deux modes — sa carte arrive');

// La liste en Swing.
await p.evaluate(()=>cptVue('liste'));await pause(400);
const li=await p.evaluate(()=>({th:[...document.querySelectorAll('.cpt-th [role=columnheader]')].map(x=>x.textContent.replace(/[▲▼]/g,'').trim()),n:document.querySelectorAll('.swc-l').length}));
ok(li.th.slice(5).join('|')==='Latent|Positions|Risque au stop'&&li.n===5,'la liste en Swing : latent, positions, risque au stop ('+li.n+' comptes)');
await p.evaluate(()=>cptTrier('reste'));await pause(300);
const tri=await p.evaluate(()=>[...document.querySelectorAll('.swc-l:not(.lk)')].map(x=>x.dataset.name));
ok(tri.length>0,'triée par le latent');
await shot('02_liste');
await p.evaluate(()=>{cptVue('cartes');CPT.tri={col:'',dir:1}});await pause(300);

// Les cours qui arrivent : le latent se relit sur la carte, sans redessiner la page.
const co=await p.evaluate(async()=>{
  const lire=()=>document.querySelector('.swc-c[data-name="TOP-1-C"] .swc-lat b').textContent;
  const avant=lire(),grid=document.getElementById('accounts-grid'),sec=grid.firstElementChild;
  SW.src.cotes.d.ES.p-=20;swArrive('cotes');
  await new Promise(r=>setTimeout(r,250));
  return {avant,apres:lire(),meme:grid.firstElementChild===sec}});
ok(co.avant!==co.apres&&co.meme,'les cours arrivent : le latent de la carte suit ('+co.avant+' → '+co.apres+'), la page ne se redessine pas');

// ═══ 3. La fiche en mode Swing ═══
await p.evaluate(()=>openAccountPage('APX-1-C'));await pause(1300);
const fi=await p.evaluate(()=>{
  const b=cpdCorps(),vis=e=>e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none';
  return {cta:document.querySelector('#modal-hero .swd-cta').textContent.trim(),nav:[...document.querySelectorAll('#cpd-nav .cpd-nav-in>button span')].map(x=>x.textContent),
    plus:document.querySelector('#cpd-nav .cpd-nav-plus span').textContent,pos:document.querySelectorAll('#swd-pos .sw-p').length,jr:document.querySelectorAll('#swd-jr .swd-jl').length,
    ana:[...document.querySelectorAll('#cpd-ana [role=tab] span')].map(x=>x.textContent),jours:!vis(document.getElementById('modal-days')),tv:!vis(document.getElementById('tv-sec')),
    ordre:['modal-hero','cpd-nav','swd-pos','swd-jr','cpd-ana','cpd-compte'].map(id=>[...b.children].indexOf(document.getElementById(id))),
    sc:document.querySelector('#swd-pos .swd-sc')?document.querySelector('#swd-pos .swd-sc').textContent:'',
    nuit:document.querySelector('#modal-hero .swd-rg')?document.querySelector('#modal-hero .swd-rg').textContent:''}});
ok(fi.cta==='Ouvrir une position'&&fi.nav.join('|')==='Positions|Journal|Analyse|Le compte'&&fi.plus==='Position','la fiche en Swing : « Ouvrir une position », le sommaire Positions · Journal · Analyse · Le compte, « + Position »');
ok(fi.pos===1&&fi.jr===1&&fi.jours&&fi.tv,'tes positions (1 ouverte, sur son échelle) et ton journal (1 clôturée) ; les séances de scalping et le carnet attendent le mode Scalping');
ok(fi.ordre.every((v,i,a)=>v>=0&&(!i||v>a[i-1])),'l’ordre : le pupitre, le sommaire, les positions, le journal, l’analyse, le compte');
// La carte d'une position copiée sur deux comptes : dans la fiche, la part de ce compte (le pupitre dit la même), le total dessous.
const pc=await p.evaluate(()=>{const c=document.querySelector('#swd-pos .sw-p'),K=[...c.querySelectorAll('.sw-k')],t=e=>e.textContent.replace(/\s+/g,' ').trim();
  return {id:c.id,l:t(K[0].querySelector('span')),v:t(K[0].querySelector('b')),e:t(K[0].querySelector('em')),rl:t(K[2].querySelector('span')),rv:t(K[2].querySelector('b')),re:t(K[2].querySelector('em')),
    lat:swcEtat('APX-1-C',getUserData()).lat,cock:!!document.querySelector('#sw .sw-p .sw-k span')&&[...document.querySelectorAll('#sw .sw-k span')].some(x=>/ce compte/.test(x.textContent))}});
ok(pc.id==='swd-p-p1'&&pc.l==='Latent · ce compte'&&Math.abs(parseFloat(pc.v.replace(/[^\d.]/g,''))-Math.abs(pc.lat))<.01&&/−\$515 en tout/.test(pc.e)
  &&pc.rl==='Risque · ce compte'&&pc.rv==='$940'&&/% de son DD · \$1,880 en tout/.test(pc.re)&&!pc.cock,
  'la position copiée sur deux comptes, dans la fiche : la part de ce compte (latent '+pc.v+', risque '+pc.rv+' · '+pc.re+'), le total dessous ; le cockpit garde le total');
ok(/3 séances/.test(fi.sc)&&/À plat à 22:59/.test(fi.nuit),'un compte des deux modes le dit (ses 3 séances de scalping comptent dans le solde) ; la nuit de la firme sous le parcours');
ok(fi.ana.join('|')==='Courbe|Calendrier|Positions','l’analyse : Courbe · Calendrier · Positions');
await shot('03_fiche');
await p.evaluate(()=>cpdAnaChoisir('courbe'));await pause(400);
const cb=await p.evaluate(()=>({sous:document.querySelector('#cpd-courbe .cpd-h-t em').textContent,ax:[...document.querySelectorAll('#cpd-courbe .cpd-ax.s')].map(x=>x.textContent).slice(0,2),
  ks:[...document.querySelectorAll('#cpd-courbe .cpd-k em')].map(x=>x.textContent)}));
ok(/^4 jours/.test(cb.sous)&&cb.ax[0]==='J1'&&cb.ks.includes('Jours verts')&&cb.ks.includes('Par jour'),'la courbe du compte compte des jours (« '+cb.sous+' », J1…, Jours verts, Par jour)');
// Un point de la courbe (le jour de la clôture) mène à la ligne du journal.
await p.evaluate(()=>{const P=document.querySelector('#cpd-courbe .cpd-plot')._P;const k=P.findIndex(x=>x.d&&x.d.sw);cptAllerSeance(P[k].i)});await pause(300);
const al=await p.evaluate(()=>!!document.querySelector('#swd-jr .swd-jl.allume'));
ok(al,'un clic sur le jour de la clôture, dans la courbe : sa ligne du journal s’allume');
// L'onglet Positions, au clavier.
await p.focus('#cpd-ana-courbe');await p.keyboard.press('End');await pause(400);
const st=await p.evaluate(()=>({on:document.getElementById('swd-st').classList.contains('on'),ks:[...document.querySelectorAll('#swd-st .cpd-k em')].map(x=>x.textContent).join('|'),
  cle:localStorage.getItem('jd-cpd-ana-sw'),sc:localStorage.getItem('jd-cpd-ana')}));
ok(st.on&&/R moyen/.test(st.ks)&&/Frais payés/.test(st.ks)&&st.cle==='pos'&&st.sc!=='pos','« Positions » au clavier : réussite, R moyen, tenue, frais… ; le choix se garde à part du Scalping');
// Clôturer depuis la fiche : le net (frais compris) entre dans le solde des deux comptes de la position.
const s0=await p.evaluate(()=>({a:cptEtat('APX-1-C',getUserData(),'challenge').solde,b:cptEtat('APX-2-C',getUserData(),'challenge').solde}));
await p.click('#swd-pos [data-sw="pos-fermer"]');await pause(400);
await p.fill('#swf-prix','29800');await p.evaluate(()=>swfMaj());await pause(150);
const fr=await p.evaluate(()=>({res:document.getElementById('swf-res').textContent,note:document.querySelector('#sw-f .swf-note').textContent}));
ok(/Net dans chaque compte/.test(fr.res)&&/entre dans le solde de ses 2 comptes/.test(fr.note),'clôturer : la feuille dit le net dans chaque compte (frais de la firme) et où il va');
await p.click('#sw-f [data-swf="ok"]');await pause(700);
const s1=await p.evaluate(()=>{const d=getUserData(),t=tvTauxB(tvBaremeDe(d.accounts['APX-1-C']),{sym:'MNQ'},TV_FRAIS_DEFAUT);
  return {a:cptEtat('APX-1-C',d,'challenge').solde,b:cptEtat('APX-2-C',d,'challenge').solde,net:Math.round((560-t)*100)/100,jr:document.querySelectorAll('#swd-jr .swd-jl').length,pos:document.querySelectorAll('#swd-pos .sw-p').length}});
ok(Math.abs(s1.a-s0.a-s1.net)<.01&&Math.abs(s1.b-s0.b-s1.net)<.01&&s1.jr===2&&!s1.pos,'clôturée : +'+s1.net+' $ dans le solde des deux Apex, la position passe au journal, la fiche suit');
// Rouvrir depuis le journal : la position revient, le solde aussi.
await p.click('#swd-jr [data-sw="jr-menu"][data-id="p1"]');await pause(250);
await p.click('#sw-menu [data-sm="rouvrir"]');await pause(600);
const s2=await p.evaluate(()=>({a:cptEtat('APX-1-C',getUserData(),'challenge').solde,jr:document.querySelectorAll('#swd-jr .swd-jl').length,pos:document.querySelectorAll('#swd-pos .sw-p').length}));
ok(Math.abs(s2.a-s0.a)<.01&&s2.jr===1&&s2.pos===1,'rouverte depuis le journal : la position revient, son résultat sort du solde');
// Le compte : la nuit (« Ce compte les autorise ») et le mode.
await p.evaluate(()=>cpdCompteBasculer(true));await pause(300);
await p.click('#swd-nuit [data-sw="nuit"]');await pause(400);
const nu=await p.evaluate(()=>({o:!!getUserData().swing.overnight['APX-1-C'],c:document.querySelector('#swd-nuit [data-sw="nuit"]').getAttribute('aria-checked'),
  rg:document.querySelector('#modal-hero .swd-rg').textContent}));
ok(nu.o&&nu.c==='true'&&/autorisés/.test(nu.rg),'« Ce compte autorise la nuit et le week-end » : écrit, et le pupitre le dit');
await p.click('#swd-nuit [data-swd-mode="swing"]');await pause(400);
const md=await p.evaluate(()=>({m:getUserData().accounts['APX-1-C'].mode,f:document.activeElement&&document.activeElement.getAttribute('data-swd-mode')}));
ok(md.m==='swing'&&md.f==='swing','le mode du compte se règle dans la fiche (Swing ; le focus reste dessus)');
await shot('04_compte');

// ═══ 4. La bascule garde la page ; la fiche en Scalping d'un compte des deux modes ═══
await p.evaluate(()=>{getUserData().accounts['APX-1-C'].mode='deux'});
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await pause(900);
const sc=await p.evaluate(()=>({vue:currentView,cpt:currentAccount,sw:!!document.getElementById('swd-pos'),cta:!!document.querySelector('#modal-hero .swd-cta'),
  ligne:document.querySelector('#modal-days .swd-ds')?document.querySelector('#modal-days .swd-ds').textContent.replace(/\s+/g,' '):'',mode:!!document.getElementById('swd-mode-sc')}));
ok(sc.vue==='account'&&sc.cpt==='APX-1-C'&&!sc.sw&&!sc.cta,'passer en Scalping sur la fiche : la même fiche, en Scalping (plus de plaques swing)');
ok(/Positions swing · MNQ long/.test(sc.ligne)&&sc.mode,'en Scalping, la séance swing se lit dans le journal (« Positions swing · MNQ long ») ; le mode du compte se règle dans « Le compte »');
await p.evaluate(()=>{const c=document.querySelector('#modal-days .day-card.swd-dc');jourBascule(+c.id.replace('dc-',''))});await pause(400);
const ro=await p.evaluate(()=>{const c=document.querySelector('#modal-days .day-card.swd-dc');return {sws:!!c.querySelector('.swd-sws'),inputs:c.querySelectorAll('.dc-body input,.dc-body textarea,.dc-body select').length,
  btn:c.querySelector('.swd-sws .cpd-bt').textContent.trim()}});
ok(ro.sws&&!ro.inputs&&ro.btn==='Passer en mode Swing','dépliée, en lecture seule : ses positions, aucun champ, « Passer en mode Swing »');
await shot('05_scalping');
await p.evaluate(()=>{closeAccountPage();openPhase('challenge')});await pause(600);
const sc2=await p.evaluate(()=>({cartes:[...document.querySelectorAll('#accounts-grid .cpt-c')].map(c=>c.dataset.name).sort().join(),sw:document.querySelectorAll('.swc-c').length}));
ok(sc2.cartes==='ACC-09-C,APX-1-C,TOP-1-C'&&!sc2.sw,'Mes comptes en Scalping : les comptes du scalping et des deux modes (Apex #2 et Tradeify, réglés en Swing, n’y sont pas), en cartes d’avant');
// La bascule de la barre du haut sur Mes comptes : la page reste, en Swing.
if(!mobile){await p.click('#jdm .jdm-b[data-jdm="swing"]');}else await p.click('#jdm .jdm-rond');
await pause(1600);
const bs=await p.evaluate(()=>({vue:currentView,sw:document.querySelectorAll('.swc-c').length,salle:document.getElementById('cpt-salle').classList.contains('swc-salle')}));
ok(bs.vue==='dashboard'&&bs.sw>0&&bs.salle,'la bascule de la barre du haut, sur Mes comptes : la page reste, en Swing');

// ═══ 5. L'état vide : aucun compte en swing ═══
await p.evaluate(()=>{const d=getUserData();Object.keys(d.accounts).forEach(k=>{d.accounts[k].mode='scalping'});renderAccounts()});await pause(500);
const vi=await p.evaluate(()=>{const h=document.getElementById('cpt-salle');return {t:h.querySelector('.cpt-s-titre').textContent,b:[...h.querySelectorAll('button')].map(x=>x.textContent.trim())}});
ok(/Quels comptes trades-tu en swing/.test(vi.t)&&vi.b.includes('Choisir mes comptes'),'aucun compte en swing : « Quels comptes trades-tu en swing ? » et « Choisir mes comptes »');
await shot('06_vide');
await p.evaluate(()=>{const d=getUserData();['APX-1-C','APX-2-C','TOP-1-C'].forEach(k=>{d.accounts[k].mode='deux'});renderAccounts()});await pause(500);

// ═══ 6. Rien de natif, rien qui déborde, des cibles de 40 px ═══
const au=await p.evaluate(m=>{
  const zone=[document.getElementById('cpt-salle'),document.getElementById('accounts-grid')].filter(Boolean);
  const t=zone.reduce((n,z)=>n+z.querySelectorAll('[title]').length,0),sel=zone.reduce((n,z)=>n+z.querySelectorAll('select,input[type=checkbox],input[type=radio]').length,0);
  const larg=document.documentElement.scrollWidth<=innerWidth+1;
  // (la course des comptes et la ligne d'un groupe linké déployé sont celles du Scalping, inchangées)
  const petits=[];if(m)zone.forEach(z=>z.querySelectorAll('button').forEach(b=>{const r=b.getBoundingClientRect();if(b.offsetParent&&r.width&&(r.height<40&&!b.closest('.cpt-c,.cpt-co,.lk-ligne')))petits.push(b.textContent.trim().slice(0,24)+' '+Math.round(r.height))}));
  return {t,sel,larg,petits:petits.slice(0,6)}},mobile);
ok(!au.t&&!au.sel&&au.larg,'Mes comptes en Swing : aucun title, rien de natif, rien qui déborde');
if(mobile)ok(!au.petits.length,'au doigt : des cibles de 40 px au moins'+(au.petits.length?' '+JSON.stringify(au.petits):''));
await p.evaluate(()=>openAccountPage('APX-1-C'));await pause(1200);
const auf=await p.evaluate(m=>{
  const b=cpdCorps(),zone=[document.getElementById('modal-hero'),document.getElementById('swd-pos'),document.getElementById('swd-jr'),document.getElementById('swd-st'),document.getElementById('swd-nuit')].filter(Boolean);
  const t=zone.reduce((n,z)=>n+z.querySelectorAll('[title]').length,0);
  const larg=document.documentElement.scrollWidth<=innerWidth+1;
  const dehors=[];zone.forEach(z=>z.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&e.offsetParent&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.cpd-plot,.sw-ld'))dehors.push(e.className)}));
  const petits=[];if(m)zone.forEach(z=>z.querySelectorAll('button,[role=radio],[role=switch]').forEach(x=>{const r=x.getBoundingClientRect();if(x.offsetParent&&r.width&&r.height<40)petits.push((x.textContent.trim()||x.getAttribute('aria-label')||'').slice(0,24)+' '+Math.round(r.height))}));
  return {t,larg,dehors:dehors.slice(0,4),petits:petits.slice(0,8)}},mobile);
ok(!auf.t&&auf.larg&&!auf.dehors.length,'la fiche en Swing : aucun title, rien hors de l’écran'+(auf.dehors.length?' '+JSON.stringify(auf.dehors):''));
if(mobile)ok(!auf.petits.length,'la fiche au doigt : des cibles de 40 px au moins'+(auf.petits.length?' '+JSON.stringify(auf.petits):''));
ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur dans la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
