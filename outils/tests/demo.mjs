// Les comptes démo, le socle (18 octobre 2026) : la section « Démo » de Mes comptes, ses cartes et sa fiche, l'assistant
// (aux règles d'une prop firm ou libre, sans achat), la validation en démo (pas de financé), « Passer en réel », le drawdown
// montré même en production, les groupes linkés entre démos, le menu, la palette ; les filtres du socle (statsCalc,
// a2Donnees, swgFermees : le réel par défaut, la démo sur demande) ; rien de natif, aucun title, rien qui déborde.
//   node demo.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8851+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=n=>p.screenshot({path:S+'shots/demo_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);
await p.evaluate(()=>{try{localStorage.removeItem('jd-demo')}catch(_){}jdModeChoisir('scalping',{sans:1})});
// Une production : l'essai éteint (le drawdown d'un challenge réel ne se montre pas ; celui d'un compte démo, si).
await p.evaluate(()=>{ESSAI_DD=false});
const debord=async()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const sansTitle=async()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+e.className).slice(0,4));

/* ══════════ 1. Le socle : qui est démo, les filtres ══════════ */
const F=await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, demos=Object.keys(A).filter(k=>estDemo(A[k])).sort();
  const S0=statsCalc(), S1=statsCalc({monde:'demo'}), St=statsCalc({monde:'tout'});
  const D0=a2Donnees(d), D1=a2Donnees(d,{monde:'demo'});
  const G0=swgFermees(d), G1=swgFermees(d,{monde:'demo'});
  return {demos,nb:Object.keys(A).length,
    s0:S0.seances,s1:S1.seances,st:St.seances,
    a0:D0.comptes.map(c=>c.cle).filter(k=>estDemo(A[k])).length,a1:D1.comptes.every(c=>estDemo(A[c.cle])),a1n:D1.comptes.length,
    g0:G0.map(x=>x.id),g1:G1.map(x=>x.id),d3r:(G0.find(x=>x.id==='d3')||{}).comptes,d3d:(G1.find(x=>x.id==='d3')||{}).comptes,
    hors:G0.some(x=>x.hors),horsD:G1.some(x=>x.hors),
    phase:Object.fromEntries(demos.map(k=>[k,jdSectionDe(A[k])])),
    noms:demos.map(k=>nomCompte(A[k]))};
});
ok(F.demos.length===5,'cinq comptes démo dans les données : '+F.demos.join(', '));
ok(Object.values(F.phase).every(x=>x==='demo'),'jdSectionDe : « demo » pour chacun');
ok(F.s1>0&&F.s0>0&&F.st===F.s0+F.s1,'statsCalc : le réel par défaut, la démo sur demande, « tout » les deux ('+F.s0+' + '+F.s1+' = '+F.st+')');
ok(F.a0===0&&F.a1&&F.a1n===5,'a2Donnees : aucun compte démo dans le réel, les cinq en démo');
ok(!F.g0.includes('d1')&&F.g1.includes('d1')&&F.g0.includes('d3')&&F.g1.includes('d3'),'swgFermees : d1 (démo) seulement en démo, d3 (réel + démo) des deux côtés');
ok(JSON.stringify(F.d3r)==='["APX-1-C"]'&&JSON.stringify(F.d3d)==='["APX-9-C"]','swgFermees : d3 compte sa part réelle dans le réel, sa part démo en démo');
ok(F.hors&&!F.horsD,'swgFermees : une position hors compte Minotor est du réel');

/* ══════════ 2. La section Démo ══════════ */
await p.evaluate(()=>openPhase('challenge'));await pause(500);
const ch=await p.evaluate(()=>[...document.querySelectorAll('#accounts-grid .account-card[data-name]')].map(c=>c.dataset.name));
ok(ch.length>0&&!ch.some(k=>/APX-9|APX-7|TOP-9|APX-8|SIM-1/.test(k)),'Challenges : aucun compte démo ('+ch.length+' cartes)');
const menu=await p.evaluate(()=>{const n=document.querySelector('.nav-item[data-phase="demo"]');return n?{t:n.textContent.trim(),svg:!!n.querySelector('svg')}:null});
ok(menu&&/Démo/.test(menu.t)&&menu.svg,'le menu : « Démo » sous Mes comptes, avec son icône');
await p.click('.nav-item[data-phase="demo"]',{force:true}).catch(async()=>{await p.evaluate(()=>openPhase('demo'))});await pause(700);
const sec=await p.evaluate(()=>({vue:phaseVue(),btn:document.querySelector('#btn-d.active')!=null,
  cartes:[...document.querySelectorAll('#accounts-grid .account-card[data-name]')].map(c=>c.dataset.name).sort(),
  piles:document.querySelectorAll('#accounts-grid .lk-pile,#accounts-grid .lk-bloc,#accounts-grid [class*="lk-"]').length,
  mot:(document.querySelector('#cpt-salle .cpt-s-mot')||{}).textContent,lab:(document.querySelector('#cpt-salle .cpt-s-lab')||{}).textContent,
  navActif:(document.querySelector('.nav-item.active')||{}).dataset?.phase,
  payoutFiltre:[...document.querySelectorAll('#cpt-bar .cpt-fil button')].some(b=>/Payout/.test(b.textContent)),
  tailles:[...document.querySelectorAll('#accounts-grid .account-card.cpt-c')].filter(c=>c.offsetParent).map(c=>c.offsetWidth+'x'+c.offsetHeight)}));
ok(sec.vue==='demo'&&sec.btn&&sec.navActif==='demo','la vue Démo : phaseVue, l’onglet et le menu allumés');
ok(sec.mot==='Démo'&&/comptes démo/.test(sec.lab||''),'le pupitre : « Démo » en mot géant, « Tes comptes démo »');
ok(!sec.payoutFiltre,'pas de filtre « Payout » en Démo');
const lesCartes=await p.evaluate(()=>[...document.querySelectorAll('#accounts-grid [data-name]')].map(c=>c.dataset.name));
ok(['APX-9-C','APX-7-C','TOP-9-C','APX-8-C','SIM-1-C'].every(k=>lesCartes.includes(k)),'la section Démo montre les cinq comptes démo (pile linkée comprise)');
ok(sec.tailles.length&&sec.tailles.every(t=>t==='320x599'),'cartes à 320 × 599 : '+[...new Set(sec.tailles)].join(', '));
await shot('section');

// La carte du compte libre : « Sans objectif », action « Saisir ma séance » ; validé : « Passer en réel » ; le drawdown d'un compte démo.
const cartes=await p.evaluate(()=>{
  const c=k=>document.querySelector('#accounts-grid .account-card[data-name="'+k+'"]');
  const t=k=>c(k)?c(k).textContent.replace(/\s+/g,' '):'';
  return {sim:t('SIM-1-C'),simAct:c('SIM-1-C')&&c('SIM-1-C').querySelector('.cpt-act')?.textContent.trim(),
    top:t('TOP-9-C'),topAct:c('TOP-9-C')&&c('TOP-9-C').querySelector('.cpt-act')?.textContent.trim(),
    apx:t('APX-9-C')||'',ddApx:!!(document.querySelector('[data-name="APX-9-C"] .cpt-k')&&/Drawdown/.test(t('APX-9-C')))};
});
ok(/Sans objectif|—/.test(cartes.sim)&&/Saisir ma séance/.test(cartes.simAct||''),'compte libre : sans objectif, action « Saisir ma séance »');
ok(/Validé/.test(cartes.top)&&/en démo/.test(cartes.top)&&/Passer en réel/.test(cartes.topAct||''),'compte démo validé : « Validé … · en démo », action « Passer en réel »');

// Le menu ⋯ d'un compte démo en cours : ni payout, « Passer en réel ».
await p.evaluate(()=>{const b=document.querySelector('[data-name="SIM-1-C"] .cpt-mb')||document.querySelector('.cpt-mb');b.click()});await pause(250);
const mi=await p.evaluate(()=>[...document.querySelectorAll('.cpt-menu .cpt-mi')].map(b=>b.textContent.trim()));
ok(mi.includes('Passer en réel')&&!mi.some(t=>/payout/i.test(t)),'le menu ⋯ : « Passer en réel », aucun payout ('+mi.join(' · ')+')');
ok(!mi.includes('Challenge passé'),'un compte libre (sans objectif) ne se « passe » pas');
await p.keyboard.press('Escape');await pause(150);

/* ══════════ 3. La fiche d'un compte démo ══════════ */
await p.evaluate(()=>openAccountPage('APX-9-C'));await pause(700);
const fi=await p.evaluate(()=>({titre:(document.getElementById('acc-page-title')||{}).textContent,vue:phaseVue(),
  dd:!!document.querySelector('#acc-dd .dd-c, #acc-dd .cpd-dd, #acc-dd [class*="dd"]'),ph:(document.querySelector('.cpt-bar-ph')||{}).textContent}));
ok(/Démo/.test(fi.ph||fi.titre||''),'la fiche : la phase « Démo » ('+(fi.ph||'')+')');
ok(fi.vue==='demo','la fiche d’un compte démo garde la vue Démo (le retour y ramène)');
ok(fi.dd,'la fiche : le panneau du drawdown, même en production');
await shot('fiche');
await p.evaluate(()=>switchView('dashboard'));await pause(400);
ok(await p.evaluate(()=>phaseVue()==='demo'),'le retour de la fiche : la section Démo');

/* ══════════ 4. Valider en démo : ni financé ni frais ══════════ */
const avant=await p.evaluate(()=>Object.keys(getUserData().accounts).length);
await p.evaluate(()=>{getUserData().accounts['APX-7-C'].challenge.days.push({date:'2026-10-14',pl:2600,notes:'',status:'positive',sessions:[],score:3});markChallengePassed('APX-7-C')});await pause(300);
const dlg=await p.evaluate(()=>{const o=document.querySelector('.jda-ov,.jda');return o?o.textContent.replace(/\s+/g,' '):''});
ok(/Valider .* \?/.test(dlg)&&/Aucun compte financé/.test(dlg),'valider en démo : une fenêtre maison qui le dit');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button,.jda button')].find(b=>/Valider en démo/.test(b.textContent));if(b)b.click()});await pause(400);
const apres=await p.evaluate(()=>{const d=getUserData(),a=d.accounts['APX-7-C'];return {n:Object.keys(d.accounts).length,st:a.state,at:a.passedAt,
  fin:Object.keys(d.accounts).some(k=>d.accounts[k].sourceChallengeName==='APX-7-C'),dep:(d.accounting.expenses||[]).length,vue:phaseVue()}});
ok(apres.st==='passed'&&!!apres.at,'le compte démo passe en « validé »');
ok(apres.n===avant&&!apres.fin,'aucun compte financé créé');
ok(apres.vue==='demo','la page reste sur la section Démo');

/* ══════════ 5. Passer en réel ══════════ */
const depAvant=await p.evaluate(()=>getUserData().accounting.expenses.length);
await p.evaluate(()=>dmoPasserReel('TOP-9-C'));await pause(400);
const wz=await p.evaluate(()=>({titre:document.getElementById('wiz-titre').textContent,type:wizState.type,achat:wizState.achat,prix:wizState.prix,
  nom:wizState.name,step:wizStep,ouvert:document.getElementById('size-picker-overlay').classList.contains('active'),lien:wizState.lien,
  cf:JSON.stringify(wizState.cf)}));
ok(wz.ouvert&&wz.titre==='Passer en réel'&&wz.type==='challenge','« Passer en réel » ouvre l’assistant en challenge réel');
ok(wz.cf.includes('topstep')&&wz.prix>0&&wz.achat,'la formule du comparateur reprise, l’achat proposé ('+wz.prix+' $)');
ok(wz.nom===''&&!wz.lien,'le nom revient à l’automatique, pas de groupe démo');
await p.evaluate(()=>{wizStep=3;renderWiz();createAccountFromWizard()});await pause(600);
const reel=await p.evaluate(()=>{const d=getUserData();const k=Object.keys(d.accounts).filter(k=>!estDemo(d.accounts[k])&&d.accounts[k].cpf&&d.accounts[k].cpf.f==='topstep').pop();
  const a=k&&d.accounts[k];return {k,nom:a&&nomCompte(a),demo:a&&estDemo(a),dep:d.accounting.expenses.length,vue:phaseVue(),orig:estDemo(d.accounts['TOP-9-C'])}});
ok(reel.k&&!reel.demo&&!/démo/.test(reel.nom),'le vrai challenge naît (« '+reel.nom+' »), sans « démo »');
ok(reel.dep===depAvant+1,'son achat rejoint la comptabilité');
ok(reel.orig,'le compte démo reste un compte démo');
ok(reel.vue==='challenge','la page passe à « Challenges »');

/* ══════════ 6. L'assistant : un compte démo ══════════ */
await p.evaluate(()=>openPhase('demo'));await pause(300);
await p.evaluate(()=>addAccount());await pause(300);
const w0=await p.evaluate(()=>({type:wizState.type,titre:document.getElementById('wiz-titre').textContent,
  on:(document.querySelector('#wiz-type .acc-seg-b.on')||{}).textContent,hint:document.getElementById('wiz-type-hint').textContent}));
ok(w0.type==='demo'&&w0.on==='Démo'&&w0.titre==='Nouveau compte démo','depuis la section Démo, l’assistant s’ouvre en « Démo »');
ok(/entraîner/.test(w0.hint)&&/comptabilité/.test(w0.hint),'l’assistant dit ce qu’est un compte démo');
await p.evaluate(()=>{wcfChoisir('f','apex');wcfChoisir('p','eod');wcfChoisir('t',50000)});await pause(200);
const w1=await p.evaluate(()=>({achat:wizState.achat,ach:document.getElementById('wiz-achat').innerHTML,cT:wizState.cTarget,dd:wizState.dd,ddt:wizState.ddType}));
ok(!w1.achat&&!w1.ach,'aux règles d’une prop firm : aucun achat proposé');
ok(w1.cT>0&&w1.dd>0,'objectif et drawdown repris du comparateur ('+w1.cT+' / '+w1.dd+' '+w1.ddt+')');
await p.evaluate(()=>{wizStep=3;renderWiz()});
const ddv=await p.evaluate(()=>getComputedStyle(document.getElementById('wiz-ddt')).display!=='none');
ok(ddv,'le type de drawdown se choisit pour un compte démo, même en production');
const nAv=await p.evaluate(()=>Object.keys(getUserData().accounts).length);
await p.evaluate(()=>createAccountFromWizard());await pause(500);
const cree=await p.evaluate(()=>{const d=getUserData();const ks=Object.keys(d.accounts);const k=ks[ks.length-1];const a=d.accounts[k];
  return {n:ks.length,demo:estDemo(a),nom:nomCompte(a),vue:phaseVue(),dep:d.accounting.expenses.length}});
ok(cree.n===nAv+1&&cree.demo,'le compte démo naît, marqué demo');
ok(/· démo$/.test(cree.nom),'son nom le dit : « '+cree.nom+' »');
ok(cree.vue==='demo','la page reste sur « Démo »');
// Libre : « Autre prop firm », sans objectif.
await p.evaluate(()=>{addAccount();wizType('demo');wcfChoisir('f','_autre');wizApplySize(100000);pickedSize=100000;wizStep=2;renderWiz()});await pause(200);
const lib=await p.evaluate(()=>({l:document.getElementById('wiz-ctarget-l').textContent,h:document.getElementById('wiz-ctarget-h').textContent}));
ok(/facultatif/.test(lib.l)&&/compte libre/.test(lib.h),'libre : l’objectif est facultatif');
await p.evaluate(()=>{document.getElementById('wiz-ctarget').value='0';wizNext()});await pause(200);
ok(await p.evaluate(()=>wizStep===3),'un objectif à 0 passe (compte libre)');
await p.evaluate(()=>{document.getElementById('wiz-dd').value='0';wizNext()});await pause(500);
const libre=await p.evaluate(()=>{const d=getUserData();const ks=Object.keys(d.accounts);const a=d.accounts[ks[ks.length-1]];return {demo:estDemo(a),t:a.challenge.target,nom:nomCompte(a)}});
ok(libre.demo&&libre.t===0,'le compte libre naît sans objectif (« '+libre.nom+' »)');

/* ══════════ 7. Les groupes linkés : entre démos seulement ══════════ */
await p.evaluate(()=>{openPhase('demo');lkEditer()});await pause(300);
const lk=await p.evaluate(()=>({sous:document.getElementById('lk-ed-sous').textContent,noms:[...document.querySelectorAll('#lk-ed-liste .lk-ed-c')].map(b=>b.dataset.n)}));
ok(/Comptes démo/.test(lk.sous)&&lk.noms.length&&lk.noms.every(k=>/APX-9|APX-7|TOP-9|APX-8|SIM-1|ACC-/.test(k))&&await p.evaluate(n=>n.every(k=>estDemo(getUserData().accounts[k])),lk.noms),'lier des comptes depuis Démo : seulement des comptes démo');
await p.evaluate(()=>lkEditFermer());await pause(200);

/* ══════════ 8. La palette ══════════ */
await p.keyboard.press(process.platform==='darwin'?'Meta+k':'Control+k');await pause(300);
await p.keyboard.type('démo');await pause(250);
const pal=await p.evaluate(()=>[...document.querySelectorAll('.jdk [role=option], .jdk .jdk-it, .jdk li')].map(e=>e.textContent.trim()).slice(0,8));
ok(pal.some(t=>/Comptes démo/.test(t)),'la palette ⌘K : « Comptes démo »');
await p.keyboard.press('Escape');await pause(200);
// Un compte démo dans la palette : « Démo · actif », et il s'ouvre dans sa section (pas dans Challenges).
await p.evaluate(()=>openPhase('challenge'));await pause(300);
await p.keyboard.press(process.platform==='darwin'?'Meta+k':'Control+k');await pause(300);
await p.keyboard.type('Simulateur');await pause(250);
const palC=await p.evaluate(()=>{const L=[...document.querySelectorAll('.jdk [role=option], .jdk .jdk-it, .jdk li')];
  const e=L.find(x=>/Simulateur Tradovate/.test(x.textContent));return e?e.textContent.replace(/\s+/g,' ').trim():''});
ok(/Démo · actif/.test(palC)&&!/Challenge/.test(palC),'la palette dit « Démo · actif » pour un compte démo ('+palC.slice(0,70)+')');
await p.keyboard.press('Enter');await pause(700);
ok(await p.evaluate(()=>vueDemo===true&&phaseVue()==='demo'),'ouvert depuis la palette, le compte démo garde la section Démo');
await p.evaluate(()=>{switchView('dashboard');openPhase('demo')});await pause(300);

/* ══════════ 9. Rien de natif, aucun title, rien qui déborde ══════════ */
await p.evaluate(()=>openPhase('demo'));await pause(400);
ok(!(await debord()),'rien ne déborde');
const tt=await sansTitle();ok(!tt.length,'aucun title ('+tt.join(', ')+')');
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await shot('fin');
await fin();
