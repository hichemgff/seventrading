// Comptes linkés : créer un groupe, un seul CSV pour tous, une seule note,
// un seul graphique. Usage : node lien.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
import fs from 'fs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8371,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const vide=()=>Array.from({length:5},()=>emptyDay());
  const mk=(firm,disp,notes)=>{const c={target:3000,dailyTarget:600,daysCount:5,days:vide()};
    if(notes){c.days[0].date='2026-09-14';c.days[0].pl=210;c.days[0].status='validated';c.days[0].notes=notes}
    return {propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-10T09:00:00Z',challenge:c,funded:{target:250,days:[]}}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'APE-1-C':mk('Apex','Apex 50K #1','Ancienne note du 1'),'APE-2-C':mk('Apex','Apex 50K #2'),'APE-3-C':mk('Apex',"Apex 50K l'autre"),
    'TOP-1-C':mk('Top Step','Topstep 50K'),
    'BUL-1-C':Object.assign(mk('Bulenox','Bulenox cramé'),{state:'blown',createdAt:'2026-07-01T09:00:00Z',blownAt:'2026-08-14'}),
    'PAS-1-C':Object.assign(mk('Apex','Apex validé'),{state:'passed',createdAt:'2026-06-01T09:00:00Z',passedAt:'2026-09-20'})}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(800);

// 1. Créer le groupe depuis le tableau de bord
await p.click('.lk-new');
await p.waitForSelector('#lk-overlay.active');
ok(await p.isDisabled('#lk-ed-ok'),'bouton désactivé sous 2 comptes');
for(const n of ['APE-1-C','APE-2-C','APE-3-C'])await p.click(`#lk-ed-liste .lk-ed-c[data-n="${n}"]`);
ok((await p.textContent('#lk-ed-ok')).includes('3 comptes'),'bouton : '+await p.textContent('#lk-ed-ok'));
ok((await p.getAttribute('#lk-ed-nom','placeholder'))==='Apex 50K × 3','nom proposé : '+await p.getAttribute('#lk-ed-nom','placeholder'));
await p.screenshot({path:S+'shots/lk_modal_'+W+'.png'});
await p.click('#lk-ed-ok');
await p.waitForTimeout(400);
const bloc=await p.evaluate(()=>{const s=document.querySelector('.lk-pile');return s&&{t:s.querySelector('.lk-pile-t b').textContent,
  section:s.closest('.acc-grp').querySelector('.acc-grp-t').textContent,
  cartes:[...s.querySelectorAll('.account-card')].map(c=>c.dataset.name),
  tailles:[...document.querySelectorAll('.account-card')].filter(e=>e.offsetParent).map(e=>e.offsetWidth+'x'+e.offsetHeight),
  hors:[...document.querySelectorAll('.account-card')].filter(c=>!c.closest('.lk-pile,.lk-ligne')).map(c=>c.dataset.name),
  liens:getUserData().liens}});
ok(bloc&&bloc.cartes.length===3&&bloc.hors.length===3&&bloc.section==='En cours','bloc du groupe : '+JSON.stringify(bloc&&{c:bloc.cartes,h:bloc.hors,s:bloc.section}));
ok(await p.locator('.acc-lk').count()===0,'pas d\'espace à part pour les groupes');
// Les comptes en cours à part, en tête ; validés et cramés au mois de leur issue
const rangs=await p.evaluate(()=>[...document.querySelectorAll('.acc-grp')].map(g=>g.querySelector('.acc-grp-t').textContent+'('+g.querySelector('.acc-grp-n').textContent+'):'+[...g.querySelectorAll('.account-card')].map(c=>c.dataset.name).join('+')));
ok(rangs.join(' | ')==='En cours(4):APE-1-C+APE-2-C+APE-3-C+TOP-1-C | Septembre 2026(1):PAS-1-C | Août 2026(1):BUL-1-C','rangement : '+rangs.join(' | '));
await p.evaluate(()=>accVue('groupe','semaine'));
const sem=await p.evaluate(()=>[...document.querySelectorAll('.acc-grp .acc-grp-t')].map(t=>t.textContent));
ok(sem[0]==='En cours'&&sem.length===3,'par semaine : '+sem.join(' | '));
await p.evaluate(()=>accVue('groupe','mois'));
ok(await p.locator('.acc-grp .lk-go').count()===0&&await p.locator('.lk-pile .lk-pile-ouv').count()===1,'« Ouvrir le groupe » sur la pile, pas dans l\'en-tête');
await p.click('.lk-pile-ouv');await p.waitForTimeout(400);
ok(await p.evaluate(()=>currentView==='lien'),'« Ouvrir le groupe » de la pile ouvre la page du groupe');
await p.click('#view-lien .acc-back');await p.waitForTimeout(400);
ok(await p.evaluate(()=>currentView==='dashboard'&&!!document.querySelector('.lk-pile')),'retour au tableau de bord, groupe toujours en pile');
await p.screenshot({path:S+'shots/lk_dash_'+W+'.png',fullPage:false});

// 1 bis. Replié, le groupe est une pile ; un clic distribue les cartes, un autre les ramasse
ok(await p.locator('.lk-pile .lk-pile-c').count()===3,'pile de 3 cartes au départ');
await p.evaluate(()=>{const s=document.querySelector('.lk-pile').closest('.acc-grp');s.scrollIntoView({block:'start'});window.scrollBy(0,-90)});
await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/lk_pile_'+W+'.png'});
await p.hover('.lk-pile-voile');await p.waitForTimeout(600);
await p.screenshot({path:S+'shots/lk_pile_survol_'+W+'.png'});
await p.click('.lk-pile-dep');
for(const t of [120,380,650,950,1350,1900,2500]){await p.waitForTimeout(t-(globalThis.__t||0));globalThis.__t=t;
  await p.screenshot({path:S+'shots/lk_anim_'+W+'_'+String(t).padStart(4,'0')+'.png'})}
globalThis.__t=0;
await p.waitForTimeout(600);
const ouv=await p.evaluate(()=>({anim:lkAnim,pile:!!document.querySelector('.lk-pile'),fil:!!document.querySelector('.lk-fil'),
  reg:!!document.querySelector('.lk-reg'),pos:[...document.querySelectorAll('.lk-ligne .account-card')].map(c=>{const r=c.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)}),
  memo:localStorage.getItem('jd-lk-deplie')}));
ok(!ouv.anim&&!ouv.pile&&!ouv.fil&&ouv.reg&&new Set(ouv.pos).size===ouv.pos.length,'cartes distribuées : '+JSON.stringify(ouv));
ok(await p.locator('.lk-ligne .lk-reg').count()===1,'bouton Regrouper une fois déployé');
await p.click('.lk-ligne .lk-reg');
for(const t of [150,400,700]){await p.waitForTimeout(t-(globalThis.__t||0));globalThis.__t=t;
  await p.screenshot({path:S+'shots/lk_ramasse_'+W+'_'+t+'.png'})}
globalThis.__t=0;
await p.waitForTimeout(900);
ok(await p.evaluate(()=>!lkAnim&&!!document.querySelector('.lk-pile')&&!document.querySelector('.lk-reg')),'cartes ramassées en pile, sans bouton Regrouper');
await p.click('.lk-pile-voile',{position:{x:160,y:200}});await p.waitForTimeout(2600);
ok(await p.evaluate(()=>!document.querySelector('.lk-pile')&&!!document.querySelector('.lk-ligne')),'redéployé d\'un clic sur la pile');
// Mouvement réduit : bascule immédiate, sans animation
const calme=await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');const id=getUserData().liens[0].id;
  lkBasculer(id);const a=!!document.querySelector('.lk-pile')&&!lkAnim;lkBasculer(id);const b=!document.querySelector('.lk-pile')&&!lkAnim;
  document.documentElement.classList.remove('v2-calme');return a&&b});
ok(calme,'mouvement réduit : bascule sans animation');

// 2. La page du groupe
await p.click('.lk-ligne .lk-go');
await p.waitForTimeout(500);
ok(await p.evaluate(()=>currentView==='lien'),'page du groupe ouverte');
ok((await p.textContent('#lk-titre')).includes('Apex 50K × 3'),'titre : '+await p.textContent('#lk-titre'));
// Un groupe de comptes Live se dit « Live » (un groupe qui mêle Financés et Live reste « Financé »)
const tl=await p.evaluate(()=>{const d=getUserData(),av=lkCourant,base=k=>({propFirm:'Apex Trader Funding',size:50000,phase:'funded',state:'active',live:true,displayName:'Live '+k,challenge:{target:3000,days:[]},funded:{target:250,days:[]}});
  d.accounts['LV-1-F']=base(1);d.accounts['LV-2-F']=base(2);d.liens.push({id:'lk-live',nom:'Duo live',comptes:['LV-1-F','LV-2-F']});
  lkCourant='lk-live';lkRendre();const t=document.getElementById('lk-titre').textContent;
  d.accounts['LV-2-F'].live=false;lkRendre();const t2=document.getElementById('lk-titre').textContent;
  d.liens=d.liens.filter(l=>l.id!=='lk-live');delete d.accounts['LV-1-F'];delete d.accounts['LV-2-F'];lkCourant=av;lkRendre();return [t,t2]});
ok(/— Live$/.test(tl[0])&&/— Financé$/.test(tl[1]),'groupe Live titré « Live », groupe mêlé « Financé » : '+tl.join(' / '));

// 3. Un seul CSV : deux séances, déjà importé en partie dans APE-1-C ? non — import neuf
const csv=['symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration',
 'MNQZ6,-2,0,0.25,101,102,2,21000.25,21010.25,$40.00,09/15/2026 15:31:02,09/15/2026 15:35:10,4min',
 'MNQZ6,-2,0,0.25,104,103,2,21020.00,21030.00,$(40.00),09/15/2026 15:50:00,09/15/2026 15:42:00,8min',
 'MNQZ6,-2,0,0.25,105,106,4,21000.00,21025.00,$200.00,09/16/2026 15:31:00,09/16/2026 15:40:00,9min'].join('\n');
fs.writeFileSync(S+'shots/lk_test.csv',csv);
await p.setInputFiles('#lk-file',S+'shots/lk_test.csv');
await p.waitForSelector('#tv-imp-overlay.active');
const sous=await p.textContent('#tv-imp-sous');
ok(/importé aussi dans/.test(sous),'aperçu : '+sous);
ok((await p.textContent('#tv-imp-ok')).includes('dans les 3 comptes'),'bouton : '+await p.textContent('#tv-imp-ok'));
await p.screenshot({path:S+'shots/lk_apercu_'+W+'.png'});
await p.click('#tv-imp-ok');
await p.waitForTimeout(800);
const apres=await p.evaluate(()=>['APE-1-C','APE-2-C','APE-3-C','TOP-1-C'].map(n=>{const pd=getUserData().accounts[n].challenge;
  return n+':'+((pd.tv||{}).trades||[]).length+'t:'+pd.days.filter(d=>d.date).map(d=>d.date.slice(5)+'='+d.pl).join(',')}));
ok(apres[0].startsWith('APE-1-C:3t')&&apres[1].startsWith('APE-2-C:3t')&&apres[2].startsWith('APE-3-C:3t')&&apres[3].startsWith('TOP-1-C:0t'),'trades dans chaque compte : '+apres.join(' | '));
ok(apres.slice(0,3).every(a=>/09-15=/.test(a)&&/09-16=/.test(a)),'journées remplies dans les 3 comptes');
ok(await p.evaluate(()=>currentView==='lien'),'reste sur la page du groupe');
// Les cartes du groupe, une fois remplies, gardent leur taille.
const tailles=await p.evaluate(()=>{switchView('dashboard');renderAccounts();
  const t=[...document.querySelectorAll('.account-card')].filter(e=>e.offsetParent).map(e=>(e.closest('.lk-pile,.lk-ligne')?'lk:':'')+e.offsetWidth+'x'+e.offsetHeight);
  lkOuvrir(getUserData().liens[0].id);return t});
const taillesLiees=tailles.filter(t=>t.startsWith('lk:')).map(t=>t.slice(3));

// 4. Réimporter le même fichier : rien de nouveau
await p.setInputFiles('#lk-file',S+'shots/lk_test.csv');
await p.waitForSelector('#tv-imp-overlay.active');
ok(await p.isDisabled('#tv-imp-ok'),'réimport : rien de nouveau');
await p.click('#tv-imp-overlay .modal-close');

// 5. Une seule note, une seule note sur 10
const nJ=await p.locator('.lk-j').count();
ok(nJ===3,'journal : '+nJ+' séances (14, 15, 16 sept.)');
const ta=p.locator('.lk-j').filter({hasText:'15 sept'}).locator('textarea');
await ta.fill('Ouverture US, deux trades, discipline OK');
await ta.dispatchEvent('change');
await p.locator('.lk-j').filter({hasText:'15 sept'}).locator('.lk-j-sc button',{hasText:/^8$/}).click();
await p.waitForTimeout(300);
const notes=await p.evaluate(()=>['APE-1-C','APE-2-C','APE-3-C'].map(n=>{const d=getUserData().accounts[n].challenge.days.find(x=>x.date==='2026-09-15');return d.notes+'|'+d.score}));
ok(notes.every(x=>x==='Ouverture US, deux trades, discipline OK|8'),'note recopiée : '+notes.join(' / '));
ok(await p.evaluate(()=>!!document.querySelector('#lk-courbe svg')),'graphique du groupe tracé');
await p.screenshot({path:S+'shots/lk_page_'+W+'.png',fullPage:true});
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/lk_haut_'+W+'.png'});

// 6. Depuis la fiche d'un compte : la note se recopie aussi, et Retour ramène au groupe
await p.locator('.lk-m',{hasText:"l'autre"}).click();
await p.waitForTimeout(500);
ok(await p.evaluate(()=>currentView==='account'&&currentAccount==='APE-3-C'),'fiche ouverte depuis le groupe (nom avec apostrophe)');
ok((await p.textContent('#acc-lk')).includes('Apex 50K × 3'),'pastille du groupe sur la fiche');
await p.evaluate(()=>{const i=getUserData().accounts['APE-3-C'].challenge.days.findIndex(d=>d.date==='2026-09-16');updateDay(i,'notes','Note écrite sur la fiche')});
const n16=await p.evaluate(()=>['APE-1-C','APE-2-C'].map(n=>getUserData().accounts[n].challenge.days.find(x=>x.date==='2026-09-16').notes));
ok(n16.every(x=>x==='Note écrite sur la fiche'),'note de fiche recopiée : '+n16.join(' / '));
await p.click('#view-account .acc-back');
await p.waitForTimeout(400);
ok(await p.evaluate(()=>currentView==='lien'),'Retour ramène à la page du groupe');

// 7. Délier : les comptes restent
await p.click('.lk-mod');
await p.waitForSelector('#lk-overlay.active');
await p.click('#lk-ed-del');
await p.waitForSelector('.cpf-dlg [data-ok]');
await p.click('.cpf-dlg [data-ok]');
await p.waitForTimeout(400);
const fin2=await p.evaluate(()=>({v:currentView,liens:getUserData().liens.length,trades:getUserData().accounts['APE-2-C'].challenge.tv.trades.length}));
ok(fin2.v==='dashboard'&&fin2.liens===0&&fin2.trades===3,'délier : '+JSON.stringify(fin2));
ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'pas de défilement horizontal');

// Le groupe ne change pas la taille d'une carte : mêmes cartes, liées ou non.
// (Une carte dont le carnet est rempli mesure 661 px de haut, liée ou non :
// c'était déjà le cas avant les comptes linkés.)
const taillesLibres=await p.evaluate(()=>['APE-1-C','APE-2-C','APE-3-C'].map(n=>{const e=document.querySelector('.account-card[data-name="'+n+'"]');return e.offsetWidth+'x'+e.offsetHeight}));
ok(taillesLiees.join()===taillesLibres.join()&&taillesLibres.every(t=>t.startsWith('320x')),'cartes identiques liées ou non : '+taillesLiees.join(' ')+' / '+taillesLibres.join(' '));
// 8. Un compte seul importe toujours son CSV comme avant, sans toucher aux autres
await p.evaluate(()=>openAccountPage('TOP-1-C'));
await p.waitForTimeout(400);
ok((await p.textContent('#acc-lk'))==='','pas de pastille pour un compte seul');
await p.setInputFiles('#tv-file',S+'shots/lk_test.csv');
await p.waitForSelector('#tv-imp-overlay.active');
ok(!/importé aussi/.test(await p.textContent('#tv-imp-sous')),'aperçu sans comptes linkés');
await p.click('#tv-imp-ok');
await p.waitForTimeout(600);
const seul=await p.evaluate(()=>['TOP-1-C','APE-2-C'].map(n=>getUserData().accounts[n].challenge.tv.trades.length));
ok(seul.join()==='3,3','import d\'un compte seul : '+seul.join());
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!(await p.evaluate(()=>document.querySelector('#lk-host [title],.lk-pile [title]:not(.account-card [title]),.lk-ligne-h [title],#lk-overlay [title]'))),'aucune bulle title dans les comptes linkés');
console.log(errs.length?errs:'NO ERRORS');
await fin();
