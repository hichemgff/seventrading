// Les jours et la constance des prop firms (demande de l'utilisateur, 14 octobre 2026 : « ajouter le minimum de jours de
// trading selon les règles des prop firms pour les payouts », « Lucid : 5 jours de trading à 150 $ sur le 50K », « la
// consistance pour les comptes et les challenges ») : la lecture des règles du comparateur, le cycle d'un financé (jours
// gagnants au minimum de la taille, jours de trading, cohérence, cycle en gain, écart entre deux payouts), un challenge
// (jours minimum, constance qui porte l'objectif plus haut), et ce que la carte en dit.
//   node jours.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8463,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});

// ── 1. La lecture des textes du comparateur ──
const lu=await p.evaluate(()=>{
  const J=s=>{const o=prJoursLire(s);return [o.jMin,o.jg,o.jgMin,o.jgApprox?1:0,o.tous,o.netPos?1:0].join(',')};
  return {
    apex:J('5 jours qualifiants ($250 min)'),alpha:J('5 jours gagnants ($200 min)'),bul:J('Hebdomadaire (mercredi, 10 jours/période)'),
    bulMom:J('Quotidien — 5 jours profitables ≥ $150/cycle'),ffn:J('Cycle de 5 jours gagnants (min $100-$350/j)'),fn:J('5 jours'),
    lucid:J('5 jours gagnants ($150 min) · cycle en gain'),mffPro:J('Tous les 14 jours'),mffB:J('Par cycle 2 jours min'),
    top:J('5 jours gagnants ≥$150 min'),topC:J('3 jours min + cohérence 40%'),td:J('Quotidien (1 jour min)'),
    tdFp:J('5 jours min + 5 jours profitables ≥ $100'),alphaDQ:J('Jusqu’à 4 retraits/mois — sans jours gagnants (target de retrait : $1,500 puis $1,000)'),
    tpt:J('Quotidien (après buffer)'),light:J('Objectif profit ($3,000 P1 puis $2,000)'),
    coh:[prCohLire('40%'),prCohLire('20% puis 25% puis 30% (par payout)'),prCohLire('50% par cycle'),prCohLire('Aucune'),prCohLire('20% → 25% → 30%')].map(l=>l.join('/')).join(' | '),
    cohN:[1,2,3,7].map(n=>prCohPour(prCohLire('20% puis 25% puis 30% (par payout)'),n)).join('/'),
    obj:JSON.stringify(prObjLire('Buffer $52,100 (Max Loss + $100)','Objectif de profit $500 par cycle'))};
});
ok(lu.apex==='0,5,250,0,0,0'&&lu.alpha==='0,5,200,0,0,0'&&lu.top==='0,5,150,0,0,0'&&lu.bulMom==='0,5,150,0,0,0','jours gagnants et leur minimum : '+[lu.apex,lu.alpha,lu.top,lu.bulMom].join(' ; '));
ok(lu.ffn==='0,5,100,1,0,0','une fourchette selon la taille : le bas compte, approx ('+lu.ffn+')');
ok(lu.bul==='10,0,0,0,0,0'&&lu.fn==='5,0,0,0,0,0'&&lu.mffB==='2,0,0,0,0,0'&&lu.topC==='3,0,0,0,0,0'&&lu.td==='1,0,0,0,0,0','jours de trading : '+[lu.bul,lu.fn,lu.mffB,lu.topC,lu.td].join(' ; '));
ok(lu.tdFp==='5,5,100,0,0,0','les deux à la fois (TradeDay FastPass) : '+lu.tdFp);
ok(lu.mffPro==='0,0,0,0,14,0'&&lu.lucid==='0,5,150,0,0,1','tous les 14 jours (calendrier) ; Lucid : cycle en gain ('+lu.mffPro+' ; '+lu.lucid+')');
ok(lu.alphaDQ==='0,0,0,0,0,0'&&lu.tpt==='0,0,0,0,0,0'&&lu.light==='0,0,0,0,0,0','« sans jours gagnants », quotidien, objectif : rien ('+[lu.alphaDQ,lu.tpt,lu.light].join(' ; ')+')');
ok(lu.coh==='0.4 | 0.2/0.25/0.3 | 0.5 |  | 0.2/0.25/0.3'&&lu.cohN==='0.2/0.25/0.3/0.3','cohérence : '+lu.coh+' ; par n° de payout : '+lu.cohN);
ok(lu.obj==='{"obj1":500,"objN":500}','Lucid Pro : objectif de profit de $500 par cycle ('+lu.obj+')');

// ── 2. Le cycle d'un financé ──
const cy=await p.evaluate(()=>{
  const fin=(f,pp,size)=>({f,p:pp,t:size,type:'fin'});
  const j=(date,pl)=>({date,pl,status:pl>0?'validated':pl<0?'failed':'zero'});
  const acc=(firme,size,cpf,days,x)=>Object.assign({propFirm:firme,size,phase:'funded',state:'active',cpf,funded:{target:250,phaseTotal:1250,days}},x||{});
  const C=a=>{const c=fundedCycle(a,a.funded);return {etape:c.etape,att:c.attente,ret:c.libre,lim:c.lim,need:c.need,reste:Math.round(c.reste),
    manque:(c.manque||[]).map(m=>m.k+':'+prCondTxt(m,true)).join(' | '),conds:(c.conds||[]).map(m=>m.k+(m.ok?'✓':'✗')).join(' ')}};
  const L={};
  // Lucid Flex 50K : 5 jours à $150 au moins ; un jour à $149 ne compte pas.
  const l4=[j('2026-10-01',800),j('2026-10-02',700),j('2026-10-05',600),j('2026-10-06',149),j('2026-10-07',900)];
  L.lucid4=C(acc('Lucid Trading',50000,fin('lucid','flex',50000),l4));
  L.lucid5=C(acc('Lucid Trading',50000,fin('lucid','flex',50000),l4.concat([j('2026-10-08',150)])));
  // Après un payout, le cycle repart : les jours d'avant ne comptent plus, et il faut repasser en gain.
  L.lucidApres=C(acc('Lucid Trading',50000,fin('lucid','flex',50000),l4.concat([j('2026-10-08',150),j('2026-10-12',400),j('2026-10-13',-500)]),
    {funded:undefined}));
  const a2=acc('Lucid Trading',50000,fin('lucid','flex',50000),l4.concat([j('2026-10-08',150),j('2026-10-12',400),j('2026-10-13',-500)]));
  a2.funded.retraits=[{date:'2026-10-09',montant:1000}];L.lucidApres=C(a2);
  // Apex 50K EOD : la cohérence (50 %) — une grosse journée porte le gain à atteindre plus haut.
  L.apexGros=C(acc('Apex Trader Funding',50000,fin('apex','eod',50000),[j('2026-10-01',2800),j('2026-10-02',300),j('2026-10-05',300),j('2026-10-06',300),j('2026-10-07',300)]));
  L.apexOk=C(acc('Apex Trader Funding',50000,fin('apex','eod',50000),[j('2026-10-01',1200),j('2026-10-02',900),j('2026-10-05',800),j('2026-10-06',700),j('2026-10-07',800)]));
  // Bulenox Master 50K : dix jours de trading.
  const b9=Array.from({length:9},(_,i)=>j('2026-10-'+String(i+1).padStart(2,'0'),600));
  L.bul9=C(acc('Bulenox',50000,fin('bulenox','master-eod',50000),b9));
  L.bul10=C(acc('Bulenox',50000,fin('bulenox','master-eod',50000),b9.concat([j('2026-10-12',600)])));
  // MFF Pro : un payout tous les 14 jours.
  const auj=todayISO(), il=n=>prPlusJours(auj,-n);
  const mp=acc('My Funded Futures',50000,fin('mff','pro',50000),[j(il(9),1500),j(il(8),1500),j(il(7),1500),j(il(5),1500)]);mp.funded.retraits=[{date:il(6),montant:1000}];
  L.mffPro=C(mp);
  // Un live : pas de règle de la firme.
  L.live=C(acc('Lucid Trading',50000,fin('lucid','flex',50000),[j('2026-10-01',3000)],{live:true}));
  // Topstep XFA Consistency : trois jours et 40 %.
  L.topC=C(acc('Topstep',50000,fin('topstep','xfa-consistency',50000),[j('2026-10-01',1500),j('2026-10-02',1500)]));
  return L;
});
ok(cy.lucid4.ret===0&&cy.lucid4.lim==='gagnants'&&/encore 1 jour ≥ \$150/.test(cy.lucid4.manque),'Lucid Flex 50K : quatre jours à $150 et un à $149 → « encore 1 jour ≥ $150 », rien à retirer ('+JSON.stringify(cy.lucid4)+')');
ok(cy.lucid5.ret===1649.5&&cy.lucid5.lim==='part'&&!cy.lucid5.manque,'le cinquième jour à $150 : 50 % du gain se retire ($'+cy.lucid5.ret+')');
ok(cy.lucidApres.ret===0&&/gagnants/.test(cy.lucidApres.manque)&&/cycle/.test(cy.lucidApres.manque),'après un payout, le cycle repart : jours à refaire, cycle à repasser en gain ('+cy.lucidApres.manque+')');
ok(cy.apexGros.etape==='payout'&&cy.apexGros.need===5600&&cy.apexGros.ret===0&&/coherence/.test(cy.apexGros.lim),'Apex 50K : une journée de $2,800 sur $4,000 → la cohérence (50 %) porte le gain à atteindre à $5,600 ('+JSON.stringify(cy.apexGros)+')');
ok(cy.apexOk.etape==='dispo'&&cy.apexOk.ret===1500&&!cy.apexOk.manque,'Apex 50K régulier : rien ne manque, retirable $'+cy.apexOk.ret);
ok(cy.bul9.att===true&&cy.bul9.ret===0&&cy.bul9.lim==='jours'&&/encore 1 jour de trading/.test(cy.bul9.manque),'Bulenox Master : neuf jours sur dix → « encore 1 jour de trading » ('+JSON.stringify(cy.bul9)+')');
ok(cy.bul10.ret===1500,'le dixième jour : retirable $'+cy.bul10.ret);
ok(/delai/.test(cy.mffPro.manque)&&cy.mffPro.ret===0,'MFF Pro : tous les 14 jours → '+cy.mffPro.manque);
ok(!cy.live.manque&&cy.live.ret===2700,'un live n’a pas de règle de la firme : ta part (90 %) de tout le gain ($'+cy.live.ret+')');
ok(/jours✗/.test(cy.topC.conds)&&/coherence✗/.test(cy.topC.conds),'Topstep XFA Consistency : trois jours et 40 % ('+cy.topC.conds+')');

// ── 3. Un challenge ──
const ch=await p.evaluate(()=>{
  const j=(date,pl)=>({date,pl,status:pl>0?'validated':'failed'});
  const acc=(firme,size,f,pp,days)=>({propFirm:firme,size,phase:'challenge',state:'active',cpf:{f,p:pp,t:size,type:'eval'},challenge:{target:3000,days},funded:{days:[]}});
  const C=a=>{const c=challengeCycle(a,a.challenge);return {T:c.T,eff:c.eff,ok:c.ok,argent:c.argent,reste:c.reste,jReste:c.jReste,manque:c.manque.map(m=>m.k+':'+prCondTxt(m,true)).join(' | ')}};
  return {
    top1:C(acc('Topstep',50000,'topstep','topstep',[j('2026-10-01',3100)])),
    top2:C(acc('Topstep',50000,'topstep','topstep',[j('2026-10-01',1600),j('2026-10-02',1500)])),
    top3:C(acc('Topstep',50000,'topstep','topstep',[j('2026-10-01',1600),j('2026-10-02',1500),j('2026-10-05',200)])),
    td:C(acc('TradeDay',50000,'tradeday','quickpay-eod',[j('2026-10-01',800),j('2026-10-02',800),j('2026-10-05',800),j('2026-10-06',800)])),
    apex:C(acc('Apex Trader Funding',50000,'apex','eod',[j('2026-10-01',3100)])),
    perso:C({propFirm:'Ma firme',size:50000,phase:'challenge',rules:[{label:'CONSTANCE',value:'40 %'}],challenge:{target:3000,days:[j('2026-10-01',2000),j('2026-10-02',1000)]}})};
});
ok(ch.top1.eff===6200&&!ch.top1.ok&&ch.top1.reste===3100,'Topstep 50K, une seule journée de $3,100 : la constance (50 %) porte l’objectif à $6,200 ('+JSON.stringify(ch.top1)+')');
ok(ch.top2.eff===3200&&ch.top2.reste===100,'deux journées ($1,600 + $1,500) : objectif $3,200, reste $100 ('+JSON.stringify(ch.top2)+')');
ok(ch.top3.ok,'trois journées : validable');
ok(ch.td.argent&&!ch.td.ok&&ch.td.jReste===1&&/encore 1 jour de trading/.test(ch.td.manque),'TradeDay : l’objectif est là, encore 1 jour de trading ('+JSON.stringify(ch.td)+')');
ok(ch.apex.ok&&ch.apex.eff===3000,'Apex (ni jours ni constance) : validable en une journée');
ok(ch.perso.eff===5000&&!ch.perso.ok,'une firme hors du comparateur : sa règle « Constance 40 % » saisie compte ($'+ch.perso.eff+')');

// ── 4. La carte en parle ──
await p.evaluate(()=>{
  const d=getUserData(), j=(date,pl)=>({date,pl,status:pl>0?'validated':'failed'});
  Object.values(d.accounts).forEach(a=>{if(a.state==='active')a.state='passed'});
  d.accounts['J-LUC-F']={propFirm:'Lucid Trading',size:50000,phase:'funded',state:'active',displayName:'Lucid Flex 50K',cpf:{f:'lucid',p:'flex',t:50000,type:'fin'},
    funded:{target:250,phaseTotal:1250,days:[j('2026-10-01',1500),j('2026-10-02',1200),j('2026-10-05',900),j('2026-10-06',149),j('2026-10-07',500)]}};
  d.accounts['J-TD-C']={propFirm:'TradeDay',size:50000,phase:'challenge',state:'active',displayName:'TradeDay 50K',cpf:{f:'tradeday',p:'quickpay-eod',t:50000,type:'eval'},
    challenge:{target:2500,days:[j('2026-10-01',800),j('2026-10-02',800),j('2026-10-05',800),j('2026-10-06',800)]},funded:{days:[]}};
  d.accounts['J-TOP-C']={propFirm:'Topstep',size:50000,phase:'challenge',state:'active',displayName:'Topstep 50K',cpf:{f:'topstep',p:'topstep',t:50000,type:'eval'},
    challenge:{target:3000,days:[j('2026-10-01',2400),j('2026-10-02',300)]},funded:{days:[]}};
  openPhase('funded');switchView('dashboard');
});
await p.waitForTimeout(1200);
const carte=n=>p.evaluate(n=>{const c=document.querySelector('.account-card[data-name="'+n+'"]');if(!c)return null;const r={width:c.offsetWidth,height:c.offsetHeight};
  return {w:Math.round(r.width),h:Math.round(r.height),bd:(c.querySelector('.cpt-bd')||{}).textContent||'',md:(c.querySelector('.cpt-md-c em')||{}).textContent||'',
    k:[...c.querySelectorAll('.cpt-k')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).join(' | '),ln:(c.querySelector('.cpt-ln')||{}).textContent||''}},n);
const cl=await carte('J-LUC-F');
ok(cl&&/En cours/.test(cl.bd)&&/encore 1 jour ≥ \$150/.test(cl.bd)&&cl.md==='encore 1 j','carte Lucid : « En cours · encore 1 jour ≥ $150 », la médaille « encore 1 j » ('+JSON.stringify(cl)+')');
ok(cl&&/Reste\s*1 jour\s*≥ \$150 à faire/.test(cl.k)&&/Retirable\s*\$0/.test(cl.k),'ses instruments : « Reste 1 jour ≥ $150 à faire », retirable $0 ('+(cl&&cl.k)+')');
ok(cl&&cl.w===320&&cl.h===599,'la carte garde ses 320 × 599 ('+(cl&&cl.w+'×'+cl.h)+')');
await p.evaluate(()=>document.querySelector('.account-card[data-name="J-LUC-F"]').scrollIntoView({block:'center'}));await p.waitForTimeout(600);
await p.screenshot({path:S+'shots/jours-carte-lucid-'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.account-card[data-name="J-LUC-F"]').getBoundingClientRect();return {x:Math.max(0,b.x-6),y:Math.max(0,b.y-6),width:b.width+12,height:b.height+12}})});
await p.evaluate(()=>{openPhase('challenge');switchView('dashboard')});await p.waitForTimeout(1200);
const ct=await carte('J-TD-C'), co=await carte('J-TOP-C');
ok(ct&&/encore 1 jour de trading/.test(ct.bd)&&/Objectif atteint/.test(ct.ln)&&/4 \/ 5 jours/.test(ct.ln),'carte TradeDay : l’objectif atteint, « encore 1 jour de trading » ('+JSON.stringify(ct)+')');
ok(co&&/Constance 50 %/.test(co.ln)&&/\$4,800/.test(co.ln),'carte Topstep : « Constance 50 % · objectif porté à $4,800 » ('+(co&&co.ln)+')');
ok([ct,co].every(c=>c&&c.w===320&&c.h===599),'cartes de challenge en 320 × 599');
await p.evaluate(()=>document.querySelector('.account-card[data-name="J-TOP-C"]').scrollIntoView({block:'center'}));await p.waitForTimeout(600);
await p.screenshot({path:S+'shots/jours-carte-topstep-'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.account-card[data-name="J-TOP-C"]').getBoundingClientRect();return {x:Math.max(0,b.x-6),y:Math.max(0,b.y-6),width:b.width+12,height:b.height+12}})});

// ── 5. Les jours en cases (demande de l'utilisateur, 15 octobre 2026 : « que ça soit visuel ») ──
// La carte : une case par jour exigé, pleine quand il est fait (vert : un jour gagnant au minimum ; gris clair : un jour de trading).
await p.evaluate(()=>{openPhase('funded');switchView('dashboard')});await p.waitForTimeout(1200);
const cases=sel=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;const I=[...e.querySelectorAll(':scope>i')];
  return {n:I.length,on:I.filter(i=>i.classList.contains('on')).length,g:e.classList.contains('g'),j:e.classList.contains('j'),tip:e.getAttribute('data-tip')||'',lab:e.getAttribute('aria-label')||'',
    tips:I.map(i=>i.getAttribute('data-tip')||''),coul:I.map(i=>getComputedStyle(i).backgroundColor)}},sel);
const jl=await cases('.account-card[data-name="J-LUC-F"] .cpt-ln .cpt-jr');
ok(jl&&jl.n===5&&jl.on===4&&jl.g&&jl.coul.slice(0,4).every(c=>c==='rgb(48, 209, 88)')&&jl.coul[4]!=='rgb(48, 209, 88)','carte Lucid : cinq cases, quatre jours gagnants en vert ('+(jl&&jl.on+'/'+jl.n)+')');
ok(jl&&/Jours gagnants d’au moins \$150 : 4 sur 5/.test(jl.tip)&&/1 oct\. \+\$1,500/.test(jl.tip)&&/sous le minimum : 6 oct\. \+\$149/.test(jl.tip),'sa bulle dit les jours, et celui resté sous le minimum : '+(jl&&jl.tip));
await p.evaluate(()=>{openPhase('challenge');switchView('dashboard')});await p.waitForTimeout(1200);
const jt=await cases('.account-card[data-name="J-TD-C"] .cpt-ln .cpt-jr');
ok(jt&&jt.n===5&&jt.on===4&&jt.j&&jt.coul[0]==='rgb(174, 174, 178)','carte TradeDay : cinq cases, quatre jours de trading en gris clair ('+(jt&&jt.on+'/'+jt.n)+')');
ok(await p.evaluate(()=>['J-TD-C','J-TOP-C'].every(n=>{const c=document.querySelector('.account-card[data-name="'+n+'"]');return c&&c.offsetWidth===320&&c.offsetHeight===599})),'les cartes gardent leurs 320 × 599');
// La fiche d'un challenge : la règle de la firme, les jours en cases, une bulle par case (date et résultat)
await p.evaluate(()=>openAccountPage('J-TD-C'));await p.waitForTimeout(1300);
const ft=await cases('#modal-hero .cpt-rg-j .cpt-jr');
ok(ft&&ft.n===5&&ft.on===4&&/1 oct\. 2026 · \+\$800/.test(ft.tips[0])&&/Jour 5 sur 5 : à faire/.test(ft.tips[4])&&/4\/5/.test(await p.evaluate(()=>document.querySelector('#modal-hero .cpt-rg-j').textContent)),
  'fiche TradeDay : « Jours de trading » en cinq cases, chaque case sa bulle ('+(ft&&ft.tips[0]+' | '+ft.tips[4])+')');
await p.evaluate(()=>closeAccountPage());await p.waitForTimeout(500);
// La fiche d'un financé : les jours du prochain payout sous le parcours, puis dans « Pour demander le payout »
await p.evaluate(()=>{openPhase('funded');openAccountPage('J-LUC-F')});await p.waitForTimeout(1400);
const fh=await cases('#modal-hero .cpt-rg-j .cpt-jr'), fc=await cases('.cpd-co .cpd-co-jr .cpt-jr');
const fhT=await p.evaluate(()=>({lab:(document.querySelector('#modal-hero .cpt-fh-rg .cpt-fh-lab')||{}).textContent||'',co:[...document.querySelectorAll('.cpd-co')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).find(t=>/Jours gagnants/.test(t))||''}));
ok(fh&&fh.n===5&&fh.on===4&&fh.g&&/Pour le payout n°1/.test(fhT.lab),'fiche Lucid : « '+fhT.lab+' », les jours gagnants en cases');
ok(fc&&fc.n===5&&fc.on===4&&/4 \/ 5/.test(fhT.co)&&/1 jour gagnant sous le minimum/.test(fhT.co),'« Pour demander le payout » : les mêmes cases, et le jour sous le minimum ('+fhT.co+')');
await p.evaluate(()=>document.querySelector('#modal-hero .cpt-fh-rg').scrollIntoView({block:'center'}));await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/jours-fiche-lucid-'+W+'.png',clip:await p.evaluate(()=>{const b=document.getElementById('modal-hero').getBoundingClientRect();return {x:Math.max(0,b.x),y:Math.max(0,b.y),width:Math.min(innerWidth,b.width),height:Math.min(b.height,innerHeight-Math.max(0,b.y))}})});
await p.evaluate(()=>{const e=document.querySelector('.cpd-cos');if(e)e.scrollIntoView({block:'center'})});await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/jours-conds-lucid-'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.cpd-cos').getBoundingClientRect();return {x:Math.max(0,b.x-8),y:Math.max(0,b.y-8),width:Math.min(innerWidth-Math.max(0,b.x-8),b.width+16),height:b.height+16}})});
// Le cinquième jour gagnant : tout se remplit, et la condition est tenue
await p.evaluate(()=>{const pd=getUserData().accounts['J-LUC-F'].funded;pd.days.push({date:'2026-10-08',pl:300,status:'validated'});closeAccountPage();openAccountPage('J-LUC-F')});await p.waitForTimeout(1300);
const f5=await cases('#modal-hero .cpt-rg-j .cpt-jr');
ok(f5&&f5.n===5&&f5.on===5&&await p.evaluate(()=>document.querySelector('#modal-hero .cpt-rg-j').classList.contains('ok')),'le cinquième jour gagnant : les cinq cases pleines, la règle tenue ✓');
ok(await p.evaluate(()=>!document.querySelectorAll('#account-page-host [title], .account-card [title]').length),'aucune bulle title');
await p.evaluate(()=>closeAccountPage());

ok(natives===0,'aucune boîte native ('+natives+')');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,4).join(' | '):''));
await fin();
