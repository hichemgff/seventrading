// Plus de notion de jour : pas de cases prévues, pas de « Jours restants ».
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8373,W,H,false);
p.on('dialog',d=>d.accept());
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(date,pl,notes)=>Object.assign(emptyDay(),{date,pl,status:pl>0?'validated':'failed',validated:pl>0,notes:notes||''});
  // Un compte ancien : trois séances et deux cases vides prévues d'avance.
  const vieux={propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex ancien',createdAt:'2026-09-01',
    rules:[{label:'CLIP SIZE',value:'3',desc:'contrats max par trade',kind:'clip'},{label:'DRAWDOWN',value:'$2,000',desc:'perte totale tolérée',kind:'danger'}],
    challenge:{target:3000,daysCount:5,days:[j('2026-09-02',500),j('2026-09-03',-90,'note'),j('2026-09-04',800),emptyDay(),emptyDay(),
      // Le samedi et le dimanche que le report de l'équation avait créés (« À saisir », seulement ◆)
      Object.assign(emptyDay(),{date:'2026-10-10',risk:{amplitude:'Franche · 65 pts',avis:'Feu vert'}}),Object.assign(emptyDay(),{date:'2026-10-11',risk:{branche:'Attends T2'}})]},funded:{target:250,days:[emptyDay(),emptyDay()]}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{'ACC-01-C':vieux}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(500);
ok(await p.evaluate(()=>getUserData().accounts['ACC-01-C'].challenge.days.length===3&&getUserData().accounts['ACC-01-C'].funded.days.length===0),'cases vides effacées, séances gardées');
// Pas de séance le samedi ni le dimanche : le report de l'équation n'en crée plus, et une séance du week-end
// qui porte vraiment quelque chose (P&L, trades, note) reste.
const we=await p.evaluate(()=>{
  const r=Object.assign(emptyDay(),{date:'2026-10-10',risk:{avis:'x'}});
  const pd={days:[Object.assign({},r),Object.assign({},r,{date:'2026-10-11',pl:120}),Object.assign({},r,{date:'2026-10-11',notes:'revue'}),
    Object.assign({},r,{date:'2026-10-12'}),Object.assign({},r,{ajoutee:true})],tv:{trades:[]}};
  const garde=pd.days.map(d=>!jourEquationSeule(d,pd));
  pd.tv.trades=[{date:'2026-10-10'}];
  const avecTrades=!jourEquationSeule(pd.days[0],pd);
  const acc={phase:'challenge',challenge:{days:[]}};
  const sam=eqJourDuCompte(acc,'2026-10-10'), dim=eqJourDuCompte(acc,'2026-10-11'), lun=eqJourDuCompte(acc,'2026-10-12');
  const acc2={phase:'challenge',challenge:{days:[Object.assign(emptyDay(),{date:'2026-10-10',pl:50})]}};
  return {garde:garde.join(),avecTrades,sam:sam===null,dim:dim===null,lun:!!lun&&lun.date==='2026-10-12',n:acc.challenge.days.length,
    deja:eqJourDuCompte(acc2,'2026-10-10')===acc2.challenge.days[0],
    jours:['2026-10-09','2026-10-10','2026-10-11','2026-10-12'].map(jourWeekend).join()};
});
ok(we.jours==='false,true,true,false','samedi et dimanche reconnus à la date écrite : '+we.jours);
ok(we.garde==='false,true,true,true,true'&&we.avecTrades,'séance du week-end effacée seulement si elle ne porte que l’équation : '+we.garde+' · avec trades gardée '+we.avecTrades);
ok(we.sam&&we.dim&&we.lun&&we.n===1&&we.deja,'le report de l’équation ne crée plus de séance le samedi ni le dimanche (lundi oui, une séance du week-end déjà là la reçoit) : '+JSON.stringify(we));
// Un compte neuf naît sans séance
await p.evaluate(()=>addAccount());
await p.click('#size-picker-choices .onb-choice[data-val="50000"]');
for(let s=0;s<4;s++)await p.click('#size-picker-confirm');
await p.waitForTimeout(300);
const neuf=await p.evaluate(()=>{const n=Object.keys(getUserData().accounts).find(k=>k!=='ACC-01-C');const a=getUserData().accounts[n];return {n,c:a.challenge.days.length,f:a.funded.days.length}});
ok(neuf.c===0&&neuf.f===0,'compte neuf sans case prévue : '+JSON.stringify(neuf));
const tailles=await p.evaluate(()=>[...document.querySelectorAll('.account-card')].map(c=>c.dataset.name+'='+c.offsetWidth+'x'+c.offsetHeight));
ok(tailles.every(t=>/=320x599$/.test(t)),'cartes 320×599 : '+tailles.join(' '));
await p.screenshot({path:S+'shots/seances_dash_'+W+'.png'});
// La fiche
await p.evaluate(()=>openAccountPage('ACC-01-C'));
await p.waitForTimeout(800);
const fiche=await p.evaluate(()=>({mr:[...document.querySelectorAll('#modal-remaining .mr-lbl')].map(e=>e.textContent),
  jours:document.body.innerText.match(/Jours restants|séances? disponibles?|Journées|CSV du jour|Pilote du/g),
  kpi:[...document.querySelectorAll('#modal-kpi .kpi-lbl')].map(e=>e.textContent+'='+e.nextElementSibling.textContent),
  n:[...document.querySelectorAll('#modal-days .dc-n')].map(e=>e.textContent)}));
ok(fiche.mr.join()==='Total visé,Déjà réalisé,Reste à faire','reste à faire sans jours : '+fiche.mr.join(' | '));
ok(!fiche.jours,'plus aucun « jour » sur la fiche : '+JSON.stringify(fiche.jours));
ok(fiche.kpi[0]==='Séances=3','chiffres : '+fiche.kpi.join(' | '));
ok(fiche.n.join()==='S3,S2,S1','séances numérotées, la plus récente en haut : '+fiche.n.join());
const y=await p.evaluate(()=>{const e=document.getElementById('modal-days');e.scrollIntoView({block:'start'});window.scrollBy(0,-120);return 0});
await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/seances_fiche_'+W+'.png'});
// Un compte neuf : la fiche le dit
await p.evaluate(n=>{closeAccountPage();openAccountPage(n)},neuf.n);
await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!document.querySelector('#modal-days .fc-vide')),'fiche sans séance : message');
await p.click('#modal-hero .sj-cta:visible');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!document.getElementById('sj')&&!document.querySelectorAll('#modal-days .day-card').length),'« Saisir ma séance » ouvre la feuille de saisie (pas de ligne vide)');
await p.click('#sj [data-mode=main]');await p.click('#sj [data-res=validated]');await p.fill('#sj-montant','150');await p.click('#sj [data-a=ok]');await p.waitForTimeout(600);
ok(await p.evaluate(()=>document.querySelectorAll('#modal-days .day-card').length===1),'la séance saisie dans la feuille arrive dans le journal');
// Aucun identifiant interne (ACC-01-C) affiché : le compte sans nom en reçoit un
await p.evaluate(()=>{closeAccountPage();switchView('dashboard');renderAccounts()});
await p.waitForTimeout(400);
const ids=await p.evaluate(()=>({txt:(document.getElementById('accounts-grid').innerText.match(/ACC-\d+-[CF]/g)||[]),
  noms:Object.values(getUserData().accounts).map(a=>a.displayName)}));
ok(!ids.txt.length&&ids.noms.every(Boolean),'aucun identifiant ACC affiché, noms : '+ids.noms.join(' | ')+' '+ids.txt.join(','));
await p.evaluate(()=>accVue('vue','liste'));await p.waitForTimeout(300);
ok(!/ACC-\d+-[CF]/.test(await p.evaluate(()=>document.body.innerText)),'vue Liste et bandeau sans identifiant');
console.log(errs.length?errs:'NO ERRORS');
await fin();
