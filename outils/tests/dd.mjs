// Drawdown EOD / trailing, validation Financé / Live avec buffer, payouts par séance.
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8374,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(k,pl,x)=>{const t=parisNow();t.setDate(t.getDate()-k);return Object.assign(emptyDay(),{date:isoDay(t),pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0},x||{})};
  window.__j=j;
  const ch=(nom,days,x)=>Object.assign({propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:nom,createdAt:'2026-09-01',drawdown:2000,
    rules:[{label:'CLIP SIZE',value:'3',desc:'',kind:'clip'},{label:'DRAWDOWN',value:'$2,000',desc:'',kind:'danger'}],
    challenge:{target:3000,days},funded:{target:250,days:[]}},x||{});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'ACC-01-C':ch('EOD mixte',[j(3,1000),j(2,-500),j(0,300)]),
    'ACC-02-C':ch('EOD record',[j(1,1000)]),
    'ACC-03-C':ch('EOD verrou',[j(1,3000)]),
    'ACC-04-C':ch('Trailing',[j(2,400,{ddReste:1700}),j(1,-100)],{ddType:'trailing'}),
  }}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(600);
const E=await p.evaluate(()=>['ACC-01-C','ACC-02-C','ACC-03-C','ACC-04-C'].map(n=>{const e=ddEtat(getUserData().accounts[n],'challenge');return n+':'+e.type+':'+Math.round(e.room)+':'+Math.round(e.seuil)+(e.aSaisir?':à saisir':'')}));
ok(E[0]==='ACC-01-C:eod:1800:49000','EOD après une perte puis un gain du jour : '+E[0]);
ok(E[1]==='ACC-02-C:eod:2000:49000','EOD au lendemain d\'un record = drawdown de base : '+E[1]);
ok(E[2]==='ACC-03-C:eod:3000:50000','EOD verrouillé au solde de départ : '+E[2]);
ok(E[3]==='ACC-04-C:trailing:1700:48600:à saisir','trailing : dernière saisie, séance suivante à saisir : '+E[3]);
// Le drawdown sur le solde (le trailing de la plupart des prop firms de forex : le plus haut solde clôturé, trade après trade, sans
// les gains latents) : le gain du jour le fait monter tout de suite ; avec un relevé, le plus haut entre deux trades compte.
const So=await p.evaluate(()=>{
  const d=getUserData(), j=window.__j, base=d.accounts['ACC-01-C'];
  const ch=(nom,days,x)=>Object.assign(JSON.parse(JSON.stringify(base)),{displayName:nom,ddType:'solde',challenge:{target:3000,days}},x||{});
  const tr=(date,t0,t1,brut,i)=>({id:'so'+i+'-'+i,sym:'MNQZ6',qty:1,sens:'L',ent:21000,sor:21000+brut/2,brut,date,t0,t1,sec:60});
  const j1=j(1,500), j7=j(1,-600);
  d.accounts['ACC-05-C']=ch('Solde record du jour',[j(1,1000),j(0,1500)]);
  d.accounts['ACC-06-C']=ch('Solde relevé',[j1]);d.accounts['ACC-06-C'].challenge.tv={trades:[tr(j1.date,'15:40:00','15:41:00',1500,1),tr(j1.date,'15:50:00','15:51:00',-1000,2)]};
  d.accounts['ACC-07-C']=ch('Solde touché',[j7]);d.accounts['ACC-07-C'].challenge.tv={trades:[tr(j7.date,'15:40:00','15:41:00',1500,3),tr(j7.date,'15:50:00','15:51:00',-1600,4),tr(j7.date,'16:00:00','16:01:00',-500,5)]};
  d.accounts['ACC-08-C']=ch('EOD même relevé',[j7],{ddType:'eod'});d.accounts['ACC-08-C'].challenge.tv=JSON.parse(JSON.stringify(d.accounts['ACC-07-C'].challenge.tv));
  const e=n=>{const x=ddEtat(d.accounts[n],'challenge');return {t:x.type,room:Math.round(x.room),seuil:Math.round(x.seuil),v:x.verrou}};
  const c7=cvlDrawdown('ACC-07-C',d.accounts['ACC-07-C']), c8=cvlDrawdown('ACC-08-C',d.accounts['ACC-08-C']);
  return {e5:e('ACC-05-C'),e6:e('ACC-06-C'),c7:c7&&{date:c7.date===j7.date,h:cvlHM(c7.s),seuil:Math.round(c7.seuil),type:c7.type},c8:!!c8,
    nom:ddTypeNom('solde'),ok:ddTypeOk('solde')+'|'+ddTypeOk('autre'),wcf:wcfDdType('BALANCE')+'|'+wcfDdType('TRAIL'),
    h6:cpdDdHisto(d.accounts['ACC-06-C']).map(x=>Math.round(x.room)).join(',')};
});
ok(So.e5.t==='solde'&&So.e5.room===2500&&So.e5.seuil===50000&&So.e5.v===true,'sur le solde : le gain du jour remonte le seuil tout de suite (figé au départ) : '+JSON.stringify(So.e5));
ok(So.e6.t==='solde'&&So.e6.room>=990&&So.e6.room<=1010&&So.e6.seuil>=49490&&So.e6.seuil<=49510,'sur le solde, avec un relevé : le plus haut entre deux trades compte (+1 500 puis −1 000) : '+JSON.stringify(So.e6));
ok(So.c7&&So.c7.date&&So.c7.h==='16:01'&&So.c7.type==='solde'&&So.c7.seuil>=49490&&So.c7.seuil<=49510&&!So.c8,'veille : touché au troisième trade sous le seuil qui a suivi le premier (en EOD, rien) : '+JSON.stringify(So.c7)+' · EOD : '+So.c8);
ok(So.nom==='sur le solde'&&So.ok==='solde|eod'&&So.wcf==='solde|trailing'&&/^\d+$/.test(So.h6),'noms, types et comparateur (BALANCE → sur le solde) : '+JSON.stringify(So));
await p.evaluate(()=>{openAccountPage('ACC-05-C');if(typeof cpdCompteBasculer==='function')cpdCompteBasculer(true)});await p.waitForTimeout(500);
const so=await p.evaluate(()=>({on:(document.querySelector('#acc-dd .dd-seg.on')||{}).textContent,segs:[...document.querySelectorAll('#acc-dd .dd-seg')].map(b=>b.textContent).join('|'),
  ex:(document.querySelector('#acc-dd .cpd-dd-ex')||document.querySelector('#acc-dd .dd-hint')||{}).textContent||'',
  deb:[...document.querySelectorAll('#acc-dd .dd-seg')].some(b=>b.getBoundingClientRect().right>innerWidth+1)}));
ok(so.on==='Sur le solde'&&so.segs==='EOD|Trailing|Sur le solde|Statique'&&/plus haut solde clôturé/.test(so.ex)&&!so.deb,'fiche : le type « Sur le solde » et son explication, rien ne déborde : '+JSON.stringify(so));
await p.evaluate(()=>{const e=document.getElementById('acc-dd');e.scrollIntoView({block:'start'});window.scrollBy(0,-100)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/dd_fiche_solde_'+W+'.png'});
await p.evaluate(()=>{closeAccountPage();const d=getUserData();['ACC-05-C','ACC-06-C','ACC-07-C','ACC-08-C'].forEach(k=>delete d.accounts[k]);renderAccounts()});await p.waitForTimeout(300);
const cartes=await p.evaluate(()=>[...document.querySelectorAll('.account-card')].map(c=>c.dataset.name+'|'+c.offsetWidth+'x'+c.offsetHeight+'|'+(c.querySelector('.cpt-ln')||{}).textContent));
ok(cartes.every(c=>/\|Drawdown/.test(c))&&cartes.every(c=>c.includes('|320x599|')),'ligne drawdown sur chaque carte, 320×599 (mode boss compris) : '+cartes.join(' ; '));
await p.screenshot({path:S+'shots/dd_cartes_'+W+'.png'});
// La fiche : panneau EOD
// (l'épuration : le drawdown d'un challenge est dans « Le compte », replié ; ouvert une fois, il le reste)
await p.evaluate(()=>{openAccountPage('ACC-01-C');if(typeof cpdCompteBasculer==='function')cpdCompteBasculer(true)});await p.waitForTimeout(600);
const pan=await p.evaluate(()=>[...document.querySelectorAll('#acc-dd .dd-c')].map(c=>c.querySelector('.dd-l').textContent+'='+c.querySelector('.dd-v').textContent));
ok(pan.join()==='Drawdown restant=$1,800,Seuil de liquidation=$49,000,Solde=$50,800','panneau EOD : '+pan.join(' | '));
await p.evaluate(()=>{const e=document.getElementById('acc-dd');e.scrollIntoView({block:'start'});window.scrollBy(0,-100)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/dd_fiche_eod_'+W+'.png'});
// Basculer en trailing depuis la fiche, puis saisir
await p.evaluate(()=>{closeAccountPage();openAccountPage('ACC-04-C')});await p.waitForTimeout(500);
ok(await p.locator('#acc-dd .dd-seg.on').textContent()==='Trailing','fiche trailing');
await p.fill('#acc-dd .dd-saisie input','1550');await p.locator('#acc-dd .dd-saisie input').dispatchEvent('change');await p.waitForTimeout(300);
const t2=await p.evaluate(()=>{const e=ddEtat(getUserData().accounts['ACC-04-C'],'challenge');return Math.round(e.room)+':'+e.aSaisir});
ok(t2==='1550:false','saisie trailing après la séance : '+t2);
ok(await p.evaluate(()=>document.querySelectorAll('#modal-days .day-card').length>0&&!!document.querySelector('#modal-days input[onchange*="ddReste"]')),'champ « drawdown restant » sur chaque séance');
await p.evaluate(()=>{const e=document.getElementById('acc-dd');e.scrollIntoView({block:'start'});window.scrollBy(0,-100)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/dd_fiche_trail_'+W+'.png'});
await p.click('#acc-dd .dd-seg:not(.on)');await p.waitForTimeout(300);
ok(await p.evaluate(()=>getUserData().accounts['ACC-04-C'].ddType==='eod'),'retour en EOD depuis la fiche');
await p.evaluate(()=>{closeAccountPage()});await p.waitForTimeout(300);
// Validation : Live, avec buffer
await p.evaluate(()=>markChallengePassed('ACC-02-C'));
await p.waitForSelector('#val-overlay.active');
await p.locator('#val-corps .lk-wiz-o',{hasText:'Live'}).click();
await p.locator('#val-corps .lk-wiz-o',{hasText:/^Oui/}).click();
await p.fill('#val-montant','1600');
await p.screenshot({path:S+'shots/dd_validation_'+W+'.png'});
await p.click('#val-ok');await p.waitForTimeout(500);
const f=await p.evaluate(()=>{const d=getUserData();const n=Object.keys(d.accounts).find(k=>d.accounts[k].sourceChallengeName==='ACC-02-C');const a=d.accounts[n];return {n,live:a.live,buffer:a.buffer,nom:a.displayName,ch:d.accounts['ACC-02-C'].state}});
ok(f.live===true&&f.buffer===1600&&f.ch==='passed'&&f.nom==='EOD record','compte live créé avec buffer : '+JSON.stringify(f));
// Dans la liste des comptes des registres, il se dit « Live »
const lab=await p.evaluate(()=>{majListeComptes();const o=[...document.querySelectorAll('#account-list option')].find(o=>o.value==='EOD record'&&!/^Challenge/.test(o.label));return o?o.label:''});
ok(/^Live · /.test(lab),'liste des comptes des registres : « '+lab+' »');
// Sections Financés et Live
await p.evaluate(()=>openPhase('funded'));await p.waitForTimeout(300);
const fin1=await p.evaluate(()=>document.querySelectorAll('.account-card').length);
await p.evaluate(()=>openPhase('live'));await p.waitForTimeout(300);
const live1=await p.evaluate(()=>({n:[...document.querySelectorAll('.account-card')].map(c=>c.dataset.name),nav:(document.querySelector('.nav-item.active')||{}).textContent,btn:(document.querySelector('.phase-btn.active')||{}).textContent}));
ok(fin1===0&&live1.n.length===1&&live1.btn==='Live'&&/Live/.test(live1.nav),'section Live : '+JSON.stringify(live1)+' · financés='+fin1);
// Payout sur une séance du compte live
await p.evaluate(n=>{const a=getUserData().accounts[n];a.funded.days.push(Object.assign(emptyDay(),{date:todayISO(),pl:2500,status:'validated',validated:true}));openAccountPage(n)},f.n);
await p.waitForTimeout(500);
await p.evaluate(()=>{const c=document.querySelector('#dc-0');if(c)c.classList.add('open')});
await p.fill('#modal-days input[onchange*="payout"]','500');await p.locator('#modal-days input[onchange*="payout"]').dispatchEvent('change');await p.waitForTimeout(400);
// la plaque Payouts qui entre dans l'écran fait compter ses chiffres : on lit une fois l'arrivée finie
await p.waitForFunction(()=>{const s=document.querySelector('#acc-dd .cpd-rt');return !s||!s.classList.contains('vu')||s.classList.contains('fini')||s.classList.contains('deja')},null,{timeout:6000}).catch(()=>{});
const po=await p.evaluate(n=>{const a=getUserData().accounts[n];return {sortis:payoutsTotal(a.funded),flag:a.payoutSorti,
  pan:[...document.querySelectorAll('#acc-dd .dd-c')].map(c=>c.querySelector('.dd-l').textContent+'='+c.querySelector('.dd-v').textContent)}},f.n);
ok(po.sortis===500&&po.flag===true&&po.pan.join()==='Solde=$52,000,Payouts retirés=$500,Retirable=$400','payout retiré du solde : '+JSON.stringify(po));
await p.evaluate(()=>{const e=document.getElementById('acc-dd');e.scrollIntoView({block:'start'});window.scrollBy(0,-100)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/dd_retraits_'+W+'.png'});
await p.evaluate(()=>{closeAccountPage();openPhase('live')});await p.waitForTimeout(1800);
// Un live suit le cycle de tous les financés avec son buffer saisi ($1,600) : payout n°2 visé au montant du dernier ($500)
const cl=await p.evaluate(()=>{const c=document.querySelector('.account-card');return {bal:c.querySelector('.cpt-solde b').textContent,cycle:/Payout n°2[\s\S]*\$52,100/.test(c.innerText)&&/Retirable[\s\S]*\$400/.test(c.innerText),h:c.offsetHeight}});
ok(cl.bal==='$52,000'&&cl.cycle,'carte live : solde net du payout, cycle sur le buffer saisi : '+JSON.stringify(cl));
await p.screenshot({path:S+'shots/dd_live_'+W+'.png'});
// Le payout de la séance effacé (le seul du compte) : la carte ne dit plus « Payout sorti »
await p.evaluate(n=>{openAccountPage(n)},f.n);await p.waitForTimeout(500);
await p.evaluate(()=>{const c=document.querySelector('#dc-0');if(c)c.classList.add('open')});
await p.fill('#modal-days input[onchange*="payout"]','');await p.locator('#modal-days input[onchange*="payout"]').dispatchEvent('change');await p.waitForTimeout(400);
const po0=await p.evaluate(n=>{const a=getUserData().accounts[n];return {sortis:payoutsTotal(a.funded),flag:!!a.payoutSorti,at:a.payoutAt||''}},f.n);
ok(po0.sortis===0&&!po0.flag&&!po0.at,'payout de la séance effacé : plus de « Payout sorti » '+JSON.stringify(po0));
await p.evaluate(()=>{closeAccountPage()});await p.waitForTimeout(300);
await p.evaluate(()=>{const d=getUserData();d.accounts['ACC-09-F']={propFirm:'Tradeify',size:50000,phase:'funded',state:'active',displayName:'Tradeify financé',buffer:1000,
  challenge:{target:3000,days:[]},funded:{target:250,phaseTotal:2600,days:[Object.assign(emptyDay(),{date:todayISO(),pl:1800,status:'validated',validated:true,payout:300})]}};openPhase('funded')});
await p.waitForTimeout(1800);
const tf=await p.evaluate(()=>{const c=document.querySelector('.account-card[data-name="ACC-09-F"]');return {bal:c.querySelector('.cpt-solde b').textContent,ligne:(c.querySelector('.cpt-ln')||{}).textContent}});
ok(tf.bal==='$51,500'&&/Payout n°\d|Buffer ✓/.test(tf.ligne)&&/Retirable \$500/.test(tf.ligne),'carte financée : cycle buffer → payout et retirable : '+JSON.stringify(tf));
await p.screenshot({path:S+'shots/dd_finance_'+W+'.png'});
// Assistant : type Live, drawdown trailing
const avant=await p.evaluate(()=>Object.keys(getUserData().accounts));
await p.evaluate(()=>{openPhase('challenge');addAccount()});
await p.click('#wiz-type .acc-seg-b[data-t="live"]');
await p.click('#size-picker-choices .onb-choice[data-val="50000"]');
for(let s=0;s<3;s++)await p.click('#size-picker-confirm');
await p.locator('#wiz-ddt .lk-wiz-o',{hasText:'trailing'}).click();
await p.screenshot({path:S+'shots/dd_wiz_'+W+'.png'});
await p.click('#size-picker-confirm');await p.waitForTimeout(400);
const nw=await p.evaluate(av=>{const d=getUserData();const n=Object.keys(d.accounts).find(k=>av.indexOf(k)<0);const a=d.accounts[n];return {phase:a.phase,live:a.live,dd:a.ddType,vue:phaseVue(),undef:JSON.stringify(a).includes('undefined')}},avant);
ok(nw.phase==='funded'&&nw.live===true&&nw.dd==='trailing'&&nw.vue==='live','assistant : compte live, drawdown trailing : '+JSON.stringify(nw));
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'pas de défilement horizontal');
console.log(errs.length?errs:'NO ERRORS');
await fin();
