// Les comptes démo, l'argent reste réel (18 octobre 2026) : la comptabilité (dépenses passées, « Depuis mes comptes », comptes
// des payouts, liste des comptes à saisir, statut lu sur un compte, « relier », la réussite du pupitre, le journal), le coffre
// et ses certificats (la vitrine « Challenges validés », vcChallenges, vcDonnees), le bilan, Cycles et Réinvestir (simParc,
// « ce que tu détiens chez elle », les verdicts), en mode Swing la comptabilité (jdLigneMode, jdIndexComptes, swaActif) et
// Cycles (swf2Parc, rvHisto), la bande défilante (aucun compte démo ; une position toute en démo n'y est pas, une position
// mixte n'y compte que ses comptes réels), Mon profil (profilChiffres), l'admin (admStatsFirmes et _stats, les comptes
// ouverts, le résumé d'un membre et sa ligne, le filtre « Sans compte », le dossier et sa plaque « Démo », les fonctions).
// La preuve : chaque page est relevée avec les seules données réelles de Thomas (SW_DONNEES + SW_PLUS, la position d3 sur son
// seul compte réel), puis avec ses cinq comptes démo (DM_PLUS : d3 sur son compte réel et un compte démo) — le réel est le
// même au caractère près. Puis un membre qui n'a que des comptes démo (DM_SEUL). Rien de natif, aucun title, rien qui
// déborde, aucune erreur.
//   node demoargent.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8917+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=n=>p.screenshot({path:S+'shots/demoargent_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
const debord=async()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const sansTitle=async()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+e.className).slice(0,4));
const texte=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():''},sel);
const debords=[],titres=[];
const garde=async nom=>{if(await debord())debords.push(nom);const t=await sansTitle();if(t.length)titres.push(nom+' : '+t.join(', '))};

// La position d3 sur le seul compte réel (sa part réelle, comme dans DM_PLUS), et r9, ouverte : sur le compte réel (A), puis
// sur le compte réel et un compte démo (B, une position mixte).
const D3=`{id:'d3',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C'],entree:24700,date:'2026-10-09',heure:'15:50',stop:24500,stop0:24500,cibles:[25000],these:'Position copiée.',invalid:'',stops:[],ferme:{prix:24950,date:'2026-10-13',heure:'21:00',motif:'main'}}`;
const R9=c=>`{id:'r9',sym:'MNQ',sens:'long',qty:1,comptes:${JSON.stringify(c)},entree:29400,date:'2026-10-14',heure:'15:45',stop:29100,stop0:29100,cibles:[30000],these:'Rachat sur la moyenne.',invalid:'',stops:[]}`;
const PLUS_A=`(()=>{const d=getUserData();d.swing.positions.push(${D3},${R9(['APX-1-C'])});swcSync(d);window._st2T=null;window.CP_IDX=null})()`;
const PLUS_B=`(()=>{const d=getUserData();d.swing.positions.push(${R9(['APX-1-C','APX-9-C'])});swcSync(d);window._st2T=null;window.CP_IDX=null})()`;
// (un membre connecté dès le début : Mon profil et le bilan disent son e-mail dans les deux relevés)
await p.evaluate(()=>{try{localStorage.removeItem('jd-demo');localStorage.removeItem('jd-vt-vit');localStorage.removeItem('jd-swa')}catch(_){}
  currentUser={uid:'moi',email:'thomas@exemple.fr'}});

/* ══════════ Le relevé du réel : les mêmes pages, avec et sans les comptes démo ══════════ */
const bandeTexte=async()=>{
  await p.evaluate(()=>{if(typeof jdTickMaj==='function')jdTickMaj()});await pause(250);
  return p.evaluate(()=>{const r=document.querySelector('.v2-tick-r');return {t:r?r.innerText.replace(/\s+/g,' ').trim():'',
    k:[...document.querySelectorAll('.v2-tick-r [data-k]')].map(e=>e.dataset.k).filter((x,i,a)=>a.indexOf(x)===i).sort().join(','),
    pos:[...document.querySelectorAll('.v2-tick-r .swn-tk[data-swp]')].map(e=>e.dataset.swp).filter((x,i,a)=>a.indexOf(x)===i).join(','),
    on:document.documentElement.classList.contains('v2-a-tick')}});
};
async function releve(nom){
  const M={};
  // Les calculs
  Object.assign(M,await p.evaluate(()=>{
    const d=getUserData(), A=acctData(), o={};
    o.sansAchat=cpaComptesSansAchat().map(c=>c.cle).sort().join(',');
    o.finances=cpaComptesFinances().map(c=>c.cle).sort().join(',');
    majListeComptes();o.liste=[...document.querySelectorAll('#account-list option')].map(x=>x.value).sort().join('|');
    o.index=Object.keys(cpIndexComptes(d)).sort().join(',');
    o.stats=JSON.stringify(cpStats(A.expenses,A.payouts));
    o.relier=cpRelierHTML(A.expenses.find(e=>e.id==='x2'))+cpRelierHTML(Object.assign({},A.expenses.find(e=>e.id==='x2'),{account:'',id:'z'}));
    o.vc=vcChallenges(d).map(c=>c.id).join(',');
    o.vt=JSON.stringify((({tot,firmes,pays})=>({tot,f:firmes.map(f=>f.k+':'+f.s+':'+f.n+':'+f.dep),n:pays.length}))(vtDonnees(d)));
    o.parc=JSON.stringify(simParc().parc);
    o.profil=JSON.stringify(profilChiffres());
    o.lignesSwing=(f=>A.expenses.concat(A.payouts).filter(f).map(r=>r.id).join(','))(jdFiltreLignes('swing',d));
    o.lignesSc=(f=>A.expenses.concat(A.payouts).filter(f).map(r=>r.id).join(','))(jdFiltreLignes('scalping',d));
    o.swActif=String(swaActif(d));
    o.chal=typeof cmChalListe==='function'?cmChalListe().map(x=>x.id).join(','):'—';
    return o;
  }));
  // La comptabilité : la vue d'ensemble, puis le journal
  await p.evaluate(()=>{window.cpEntree=1;switchView('compta-global')});await pause(600);
  M.cpta=await texte('#cp-g');await garde(nom+' comptabilité');
  if(nom==='B')await shot('compta');
  await p.evaluate(()=>cpVue('j'));await pause(500);
  M.journal=await texte('#cp-g');
  await p.evaluate(()=>cpVue('g'));await pause(300);
  // Le coffre : la vitrine des challenges validés
  await p.evaluate(()=>switchView('payout'));await pause(600);
  M.coffre=await texte('#vt-host');await garde(nom+' coffre');
  await p.evaluate(()=>vtVitOnglet('chal'));await pause(300);
  M.vitrine=await texte('#vt-host .vt-vits');
  if(nom==='B')await shot('coffre');
  await p.evaluate(()=>vtVitOnglet('pay'));await pause(200);
  // Le bilan
  await p.evaluate(()=>cpbOuvrir());await pause(700);
  M.bilan=await p.evaluate(()=>cpbDocHTML().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
  await p.evaluate(()=>cpbFermer());await pause(200);
  // Cycles et Réinvestir
  await p.evaluate(()=>switchView('sim'));await pause(800);
  M.cycles=await texte('#view-sim');await garde(nom+' Cycles');
  if(nom==='B')await shot('cycles');
  // Mon profil : ses quatre chiffres
  await p.evaluate(()=>openSettings());await pause(400);
  M.profilPage=await texte('.pf-chs');await garde(nom+' Mon profil');
  if(nom==='B')await shot('profil');
  await p.evaluate(()=>closeSettings());await pause(200);
  // La bande défilante (en Scalping)
  await p.evaluate(()=>switchView('home'));await pause(500);
  M.bande=await bandeTexte();
  // Le mode Swing : la comptabilité filtrée, Cycles, la bande et ses positions
  await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(500);
  await p.waitForFunction(()=>{const L=[...document.querySelectorAll('.v2-tick .swn-tk .swn-lat')];return L.length>=4&&L.every(e=>e.textContent!=='—')},null,{timeout:15000}).catch(()=>{});
  M.bandeSw=await bandeTexte();
  M.tickSw=await p.evaluate(()=>{const x=jdTickSwing([],getUserData());return x?x.html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim():''});
  if(nom==='B')await shot('bande-swing');
  await p.evaluate(()=>{window.cpEntree=1;switchView('compta-global')});await pause(600);
  M.cptaSw=await texte('#cp-g');
  await p.evaluate(()=>switchView('sim'));await pause(800);
  M.cyclesSw=await texte('#view-sim');
  M.swParc=await p.evaluate(()=>JSON.stringify(swf2Parc().parc));
  await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('home')});await pause(400);
  return M;
}

// A : le réel seul
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(PLUS_A);
await p.evaluate(()=>{ESSAI_DD=false;jdModeChoisir('scalping',{sans:1})});
const RA=await releve('A');
// B : le même réel, et les cinq comptes démo de Thomas (et d2, ouverte et toute en démo ; r9 mixte)
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);await p.evaluate(PLUS_B);
await p.evaluate(()=>{ESSAI_DD=false;jdModeChoisir('scalping',{sans:1})});
const ND=await p.evaluate(()=>Object.keys(getUserData().accounts).filter(k=>estDemo(getUserData().accounts[k])).length);
ok(ND===5,'les cinq comptes démo de Thomas sont là');
const RB=await releve('B');
const meme=(k,lib)=>{const a=typeof RA[k]==='string'?RA[k]:JSON.stringify(RA[k]), b=typeof RB[k]==='string'?RB[k]:JSON.stringify(RB[k]);
  if(a!==b){let i=0;while(i<a.length&&a[i]===b[i])i++;console.log('   … diffère vers « '+a.slice(Math.max(0,i-60),i+80)+' » / « '+b.slice(Math.max(0,i-60),i+80)+' »')}
  ok(a===b,lib)};

/* ══════════ 1. La comptabilité ══════════ */
meme('sansAchat','« Ajoute tes dépenses passées » / « Depuis mes comptes » : aucun compte démo proposé ('+(RB.sansAchat||'aucun compte sans achat')+')');
meme('finances','les comptes des payouts (cpaComptesFinances) : les mêmes');
meme('liste','la liste des comptes à saisir (#account-list) : aucun compte démo');
meme('index','le statut lu sur un compte (cpIndexComptes) : aucun compte démo indexé');
meme('relier','« Relier à un compte suivi » : aucun compte démo proposé');
meme('stats','les chiffres de la comptabilité (cpStats : la réussite, les firmes) : les mêmes');
meme('cpta','la vue d’ensemble de la comptabilité : la même au caractère près');
meme('journal','le journal : le même au caractère près');
const cj=await p.evaluate(()=>({nom:cpjCompte('APX-9-C'),idx:!!cpIndexComptes(getUserData())['apx-9-c'],demo:!!cpIndexComptes(getUserData(),{monde:'demo'})['apx-9-c'],
  tout:Object.keys(cpIndexComptes(getUserData(),{monde:'tout'})).length>Object.keys(cpIndexComptes(getUserData())).length}));
ok(cj.nom==='Apex 50K · démo'&&!cj.idx,'une ligne qui nommerait un compte démo par sa clé : son nom à l’écran, jamais l’identifiant ('+cj.nom+')');
ok(cj.demo&&cj.tout,'cpIndexComptes(data,{monde}) : la démo et « tout » sur demande');

/* ══════════ 2. Le coffre et les certificats ══════════ */
meme('vc','vcChallenges : aucun challenge démo validé (« '+(RB.vc||'aucun')+' »)');
meme('vt','le trésor et les compartiments (vtDonnees) : les mêmes');
meme('coffre','la page du coffre : la même au caractère près');
meme('vitrine','la vitrine « Challenges validés » : sans le Topstep validé en démo');
meme('chal','la Communauté (cmChalListe, qui lit vcChallenges) : aucun challenge démo à partager');
const vc=await p.evaluate(async()=>{const r=vcDonnees('chal','TOP-9-C');await vcOuvrir('chal','TOP-9-C');await new Promise(x=>setTimeout(x,300));
  const o=document.getElementById('vc-ov');return {r,ouvert:!!(o&&o.classList.contains('on'))}});
ok(vc.r===null&&!vc.ouvert,'un compte démo validé n’a pas de certificat (vcDonnees nul, rien ne s’ouvre)');

/* ══════════ 3. Le bilan ══════════ */
meme('bilan','le bilan pour le comptable : le même document');

/* ══════════ 4. Cycles et Réinvestir ══════════ */
meme('parc','simParc : les comptes détenus chez chaque firme (et les plafonds comptesMax) sans la démo');
meme('cycles','la page Cycles (ce que tu détiens chez elle, la cagnotte, les verdicts, le plan) : la même au caractère près');
const rv=await p.evaluate(()=>{const X=typeof rvHisto==='function'?rvHisto:null;if(!X)return null;
  const d=getUserData(), F={fid:n=>firmKey(n||'').toLowerCase(),nomDe:(id,n)=>n||id};
  const a=rvHisto(d,F).G, o=JSON.parse(JSON.stringify(d));Object.keys(o.accounts).forEach(k=>{if(estDemo(o.accounts[k]))delete o.accounts[k]});
  const b=rvHisto(o,F).G;return {a:a.ch+'/'+a.val+'/'+a.cram+'/'+a.fin,b:b.ch+'/'+b.val+'/'+b.cram+'/'+b.fin}});
ok(rv&&rv.a===rv.b,'rvHisto (les verdicts des firmes) : les comptes démo n’y entrent pas ('+(rv&&rv.a)+')');

/* ══════════ 5. Le mode Swing : la comptabilité, Cycles ══════════ */
meme('lignesSwing','jdFiltreLignes(swing) : les mêmes lignes');
meme('lignesSc','jdFiltreLignes(scalping) : les mêmes lignes');
meme('swActif','swaActif : le même');
meme('cptaSw','la comptabilité en mode Swing (filtrée par mode) : la même');
meme('cyclesSw','Cycles en mode Swing (le parc du swing, Réinvestir) : le même');
meme('swParc','swf2Parc : les comptes réels du swing seulement');
// Le repli de jdLigneMode : « le côté de tous les comptes du membre » ne lit que ses comptes réels.
const lm=await p.evaluate(()=>{
  const base=demo=>({mode:'scalping',accounts:{'A-1':{phase:'challenge',mode:'scalping',displayName:'Apex A',propFirm:'Apex'},
    'D-1':Object.assign({phase:'challenge',mode:'swing',displayName:'Apex D · démo',propFirm:'Apex'},demo?{demo:true}:{})},
    swing:{positions:[{id:'z',comptes:['D-1'],sym:'MNQ'}]},accounting:{expenses:[],payouts:[]}});
  const d1=base(true), d0=base(false), X1=jdIndexComptes(d1), X0=jdIndexComptes(d0);
  return {sans:jdLigneMode({account:'',propfirm:'Apex'},X1),nomme:jdLigneMode({account:'Apex D · démo'},X1),sw1:X1.sw,act1:swaActif(d1),
    sans0:jdLigneMode({account:'',propfirm:'Apex'},X0),sw0:X0.sw,act0:swaActif(d0),jd:jdASwing(d0)};
});
ok(lm.sans==='scalping'&&lm.nomme==='scalping'&&lm.sw1===false&&lm.act1===false,
  'jdLigneMode : le swing d’un compte démo ne range pas une ligne sans compte (scalping), une ligne qui nomme un compte démo ne le suit pas ; pas de filtre de mode');
ok(lm.sans0===null&&lm.sw0===true&&lm.act0===true&&lm.jd===true,'sans compte démo, le même membre (un compte réel du swing) : la règle d’avant (ligne d’aucun mode, filtre posé)');

/* ══════════ 6. La bande défilante ══════════ */
meme('bande','la bande en Scalping : les mêmes cotes ('+(RB.bande.k||'—')+')');
meme('bandeSw','la bande en Swing : les mêmes comptes et positions');
meme('tickSw','les positions de la bande (jdTickSwing) : le même latent');
ok(!/APX-9|APX-7|TOP-9|APX-8|SIM-1/.test(RB.bande.k+RB.bandeSw.k),'aucun compte démo dans la bande');
ok(RB.bandeSw.pos.split(',').includes('r9')&&!RB.bandeSw.pos.split(',').includes('d2'),
  'en Swing : d2 (toute en démo) n’y est pas ; r9 (réel + démo) y est, avec le latent de son seul compte réel ('+RB.bandeSw.pos+')');
// Les alertes de tes positions restent pour une position démo (c'est de l'entraînement) : une position démo sans stop le dit.
const al=await p.evaluate(()=>{const d=getUserData();d.swing.positions.push({id:'d4',sym:'MNQ',sens:'long',qty:1,comptes:['APX-9-C'],entree:25300,date:'2026-10-16',heure:'15:00',cibles:[],stops:[]});
  const N={nv:{},liste:[]},neuf=[],o={};swnSansStop(d,N,swOuvertes(d),Date.now(),neuf,o);
  d.swing.positions=d.swing.positions.filter(x=>x.id!=='d4');
  const P=(neuf[0]||{}).P||[];return P.map(x=>x.id+':'+x.c).join(',')});
ok(/d4:Apex 50K · démo/.test(al),'les alertes de tes positions restent pour une position démo (une position sans stop sur « Apex 50K · démo » : '+al+')');

/* ══════════ 7. Mon profil ══════════ */
meme('profil','Mon profil (profilChiffres) : les comptes actifs, les séances, les challenges validés et les payouts du réel');
meme('profilPage','Mon profil : les quatre chiffres affichés, les mêmes ('+RB.profilPage+')');
ok(!!RB.profilPage,'Mon profil s’ouvre avec ses quatre chiffres');

/* ══════════ 8. Un membre qui n'a que des comptes démo ══════════ */
await p.evaluate(DM_SEUL);
await p.evaluate(()=>{try{localStorage.removeItem('jd-cpta')}catch(_){}if(typeof CP!=='undefined')CP.passeN=null;window.CP_IDX=null;jdModeChoisir('scalping',{sans:1});switchView('home')});await pause(500);
const ls=await p.evaluate(()=>({sans:cpaComptesSansAchat().length,liste:(majListeComptes(),document.querySelectorAll('#account-list option').length),
  profil:profilChiffres(),parc:Object.keys(simParc().parc).length,vc:vcChallenges().length}));
ok(ls.sans===0&&ls.liste===0,'Léa (que des comptes démo) : aucun compte à acheter ni à saisir dans la comptabilité');
ok(ls.profil.total===0&&ls.profil.actifs===0&&ls.profil.seances===0&&ls.profil.valides===0,'Léa : Mon profil compte 0 compte réel ('+JSON.stringify(ls.profil)+')');
ok(ls.parc===0&&ls.vc===0,'Léa : Cycles ne lui voit aucun compte détenu, le coffre aucun challenge validé');
const lb=await bandeTexte();
const lbh=await p.evaluate(()=>{const t=document.querySelector('.v2-tick');return t?t.offsetHeight:0});
ok(!lb.on&&lbh===0,'Léa : pas de bande défilante (ses comptes sont tous démo)');
await p.evaluate(()=>{window.cpEntree=1;switchView('compta-global')});await pause(600);
const lc=await p.evaluate(()=>({complet:!!document.querySelector('#cp-g .cp-passe.complet'),tuile:[...document.querySelectorAll('#cp-g .cp-pa-t b')].map(b=>b.textContent).join('|')}));
ok(lc.complet&&!/Depuis tes comptes Minotor/.test(lc.tuile),'Léa : la comptabilité vide, « Ajoute tes dépenses passées » sans « Depuis tes comptes Minotor » ('+lc.tuile+')');
await garde('Léa comptabilité');await shot('lea-compta');
await p.evaluate(()=>switchView('sim'));await pause(800);
const lcy=await p.evaluate(()=>[...document.querySelectorAll('#view-sim .cy2-f-n b')].map(b=>+b.textContent).reduce((s,v)=>s+v,0));
ok(lcy===0,'Léa : Cycles, « 0 compte en cours » chez chaque firme');
await garde('Léa Cycles');

/* ══════════ 9. L'admin ══════════ */
// Les documents des membres : Thomas avec ses comptes démo, Léa (que des comptes démo), Sami (aucun compte), Nora (le réel de
// Thomas seul). Thomas « sans démo » : le même document, ses comptes démo retirés.
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);await p.evaluate(PLUS_B);
const ADM=await p.evaluate(()=>{
  const thomas=JSON.parse(JSON.stringify(getUserData()));thomas.__email='thomas@exemple.fr';thomas.onboarded=true;
  const tSans=JSON.parse(JSON.stringify(thomas));Object.keys(tSans.accounts).forEach(k=>{if(tSans.accounts[k].demo)delete tSans.accounts[k]});
  return {docs:{thomas},tSans};
});
await p.evaluate(DM_SEUL);
const LEA=await p.evaluate(()=>{const x=JSON.parse(JSON.stringify(getUserData()));x.__email='lea@exemple.fr';return x});
await p.evaluate(async([T,TS,L])=>{
  const db={};window.__db=db;
  const j=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  db['users/u1']=T;db['users/u2']=L;db['users/u3']={__email:'sami@exemple.fr',onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]}};
  db['users/u4']=Object.assign(JSON.parse(JSON.stringify(TS)),{__email:'nora@exemple.fr'});
  ['u1','u2','u3','u4'].forEach((u,i)=>{db['presence/'+u]={creeLe:j(3+i),vuLe:j(i===3?20:0),vuTs:Date.now()-i*36e5,jours:i===3?{[j(20)]:true}:{[j(0)]:true,[j(1)]:true}}});
  db['public/u1']={pseudo:'ThomasNQ',visible:true,suivis:[]};
  const cle=a=>a.filter(x=>typeof x==='string').join('/');
  window.fbDb={};
  window.fbFns=Object.assign({},window.fbFns||{},{
    collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),query:(c,...o)=>({path:c.path,o}),orderBy:(k,s)=>({k,s}),limit:n=>({n}),increment:n=>({__inc:n}),where:()=>0,
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async getDoc(d){const v=db[d.path];return {exists:()=>!!v,data:()=>v&&JSON.parse(JSON.stringify(v))}},
    async setDoc(d,v,o){db[d.path]=o&&o.merge?Object.assign({},db[d.path]||{},JSON.parse(JSON.stringify(v))):JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}},
    async updateDoc(d,v){db[d.path]=Object.assign({},db[d.path]||{},v)},async deleteDoc(d){delete db[d.path]}});
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  currentUser={uid:'admin',email:'hichemgff@gmail.com'};
  appliquerAccesAdmin();switchView('admin');
  await admCharger(true);
},[ADM.docs.thomas,ADM.tSans,LEA]);
await pause(900);
const ad=await p.evaluate(([TS])=>{
  const M=admMembres(), u=uid=>M.find(x=>x.uid===uid);
  const S=JSON.stringify(admStatsFirmes().map(s=>[s.id,s.comptes,s.ch,s.chPasse,s.chCrame,s.fi,s.nMembres]).sort());
  // les mêmes statistiques, Thomas sans ses comptes démo (et sans Léa, qui n'a que de la démo)
  const av=adminListe;adminListe=[{uid:'u1',data:TS},av.find(x=>x.uid==='u3'),av.find(x=>x.uid==='u4')];
  const S0=JSON.stringify(admStatsFirmes().map(s=>[s.id,s.comptes,s.ch,s.chPasse,s.chCrame,s.fi,s.nMembres]).sort());
  const R0=adminResumeCompte(TS);adminListe=av;
  const R=adminResumeCompte(u('u1').data), RL=adminResumeCompte(u('u2').data);
  return {S,S0,R,R0,RL,etL:admEtape(u('u2')),etT:admEtape(u('u1')),fxL:admLecture(u('u2')).fx.demo.n,fxT:admLecture(u('u1')).fx.demo.n,cptT:admLecture(u('u1')).fx.comptes.n};
},[ADM.tSans]);
ok(ad.S===ad.S0,'admStatsFirmes (et ce qui part dans firmes/_stats) : les comptes démo n’y comptent pas');
ok(ad.R.n===ad.R0.n&&ad.R.actifs===ad.R0.actifs&&ad.R.passes===ad.R0.passes&&ad.R.crames===ad.R0.crames&&ad.R.demo===5,'le résumé d’un membre (adminResumeCompte) : ses '+ad.R.n+' comptes réels, ses 5 comptes démo à part');
ok(ad.RL.n===0&&ad.RL.demo===2,'Léa : 0 compte réel, 2 comptes démo');
ok(ad.etL===3&&ad.etT===5,'le parcours : Léa a un compte et des séances (l’usage), pas de challenge validé réel (étape '+ad.etL+') ; Thomas va au payout');
ok(ad.fxL===2&&ad.fxT===5&&ad.cptT===ad.R.n,'les fonctions : « Comptes démo » (2 chez Léa, 5 chez Thomas), « Comptes suivis » = ses comptes réels');
// La vue d'ensemble : les comptes ouverts et le fil sans la démo
await p.evaluate(()=>cpfAdmOnglet('pilotage'));await pause(700);
const vo=await p.evaluate(()=>({fil:[...document.querySelectorAll('#adm-plus .adm-ev-t')].map(e=>e.textContent).join(' | '),
  todo:[...document.querySelectorAll('#adm-plus .adm-td b')].map(e=>e.textContent).join(' | ')}));
ok(!/démo|Simulateur/.test(vo.fil),'le fil des événements : ni compte démo ouvert, ni validé, ni cramé');
ok(/1\s*nouvel inscrit sans compte/.test(vo.todo),'À traiter : un seul nouvel inscrit sans compte (Sami ; Léa s’entraîne en démo) — '+vo.todo);
await garde('admin pilotage');await shot('admin-pilotage');
// Les membres : la colonne Comptes, le filtre « Sans compte »
await p.evaluate(()=>{adminFiltre='tous';cpfAdmOnglet('comptes')});await pause(600);
const lm2=await p.evaluate(()=>{const r=uid=>{const b=[...document.querySelectorAll('#admin-host .adm2-row')].find(x=>(x.getAttribute('onclick')||'').indexOf("'"+uid+"'")>=0);
  return b?{vide:b.classList.contains('vide'),c:(b.querySelector('.adm2-c')||{}).innerText||'',tip:(b.querySelector('.dmr-c')||{}).dataset?.tip||''}:null};
  const sans=(adminFiltre='sans',adminFiltrer(adminListe.slice()).map(u=>u.uid).join(','));adminFiltre='tous';
  return {t:r('u1'),l:r('u2'),s:r('u3'),n:r('u4'),sans}});
ok(lm2.t&&/^7\s*\+5/.test(lm2.t.c.replace(/\s*démo/,'').trim())&&/5 comptes démo/.test(lm2.t.tip),'la ligne de Thomas : 7 comptes réels, « +5 » démo dans la bulle ('+(lm2.t&&lm2.t.c.replace(/\s+/g,' '))+')');
ok(lm2.l&&!lm2.l.vide&&/\+2/.test(lm2.l.c),'la ligne de Léa : 0 compte réel, « +2 », pas éteinte (elle s’entraîne)');
ok(lm2.s&&lm2.s.vide&&lm2.n&&!/\+/.test(lm2.n.c),'Sami (aucun compte) reste éteint ; Nora (réel seul) : la ligne d’avant');
ok(lm2.sans==='u3','le filtre « Sans compte » : Sami seul, pas Léa ('+lm2.sans+')');
await garde('admin membres');await shot('admin-membres');
await p.evaluate(()=>{const e=document.querySelector('#admin-host .adm2-liste');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-90)});await pause(300);
await shot('admin-liste');
// Le dossier de Thomas : ses comptes réels, et ses comptes démo à part dans leur plaque « Démo »
await p.evaluate(()=>{adminOuvrir('u1')});await pause(600);
await p.evaluate(()=>{adminPlier('u1|demo')});await pause(700);
await p.evaluate(()=>{adminPlier('u1|challenge')});await pause(700);
const ds=await p.evaluate(()=>{
  const P=[...document.querySelectorAll('#adm2-fiche button.adm2-pli')].map(b=>b.textContent.replace(/\s+/g,' ').trim());
  const blocs=[...document.querySelectorAll('#adm2-fiche button.adm2-pli')];
  const cartes=b=>{const L=[];let e=b.nextElementSibling;if(e&&e.classList.contains('acc-cards'))e.querySelectorAll('.account-card[data-name]').forEach(c=>L.push(c.dataset.name));return L};
  const ch=blocs.find(b=>/^Challenges/.test(b.textContent.trim())), dm=blocs.find(b=>/^Démo/.test(b.textContent.trim()));
  const hero=[...document.querySelectorAll('#adm2-fiche .adm-hm')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | ');
  return {P,ch:ch?cartes(ch):[],dm:dm?cartes(dm):[],hero};
});
ok(ds.P.length===3&&/^Démo 5/.test(ds.P[2]),'le dossier : Challenges, Financés, puis la plaque « Démo » ('+ds.P.join(' · ')+')');
ok(ds.dm.length===5&&ds.dm.every(k=>/APX-9|APX-7|TOP-9|APX-8|SIM-1/.test(k)),'la plaque « Démo » : ses cinq comptes démo en cartes');
ok(ds.ch.length&&!ds.ch.some(k=>/APX-9|APX-7|TOP-9|APX-8|SIM-1/.test(k)),'ses challenges : aucun compte démo mêlé ('+ds.ch.join(', ')+')');
ok(/Comptes 7/.test(ds.hero)&&/5 démo à part/.test(ds.hero),'le pupitre du dossier : 7 comptes, « 5 démo à part »');
await p.evaluate(()=>{const f=document.querySelector('#adm2-fiche button.adm2-pli:last-of-type');if(f)scrollTo(0,f.getBoundingClientRect().top+scrollY-90)});await pause(300);
await garde('admin dossier');await shot('admin-dossier-demo');
// L'usage : la fonction « Comptes démo », la page « Démo »
await p.evaluate(()=>{adminFermer();cpfAdmOnglet('usage')});await pause(700);
const us=await p.evaluate(()=>{const r=[...document.querySelectorAll('#adm-plus .adm-fx-r')].find(x=>/Comptes démo/.test(x.textContent));return r?r.innerText.replace(/\s+/g,' '):''});
ok(/Comptes démo 2/.test(us),'Usage : « Comptes démo », 2 membres ('+us+')');
await garde('admin usage');
// Le CSV des membres : sa dernière colonne, les comptes démo
const csv=await p.evaluate(async()=>{let txt='';const o=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(t=>{txt=t});return o.call(URL,b)};
  try{admCsvMembres()}finally{URL.createObjectURL=o}await new Promise(r=>setTimeout(r,200));return txt});
const csvL=csv.replace(/^﻿/,'').split('\n'), csvT=csvL[0].split(';'), csvTh=(csvL.find(l=>/^thomas@/.test(l))||'').trim(), csvLe=(csvL.find(l=>/^lea@/.test(l))||'').trim();
ok(csvT[csvT.length-1].trim()==='Comptes démo'&&/;5$/.test(csvTh)&&/;2$/.test(csvLe),'le CSV des membres : la colonne « Comptes démo » à la fin (Thomas 5, Léa 2)');

/* ══════════ 10. Rien de natif, aucun title, rien qui déborde, aucune erreur ══════════ */
ok(!debords.length,'rien ne déborde'+(debords.length?' : '+debords.join(', '):''));
ok(!titres.length,'aucun title'+(titres.length?' : '+titres.join(' ; '):''));
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
