// La règle de payout de chaque prop firm (le comparateur) dans le cycle d'un financé : le buffer qui reste dans le
// compte, le plafond d'un payout (fixe, par n°, levé), la part du gain, l'objectif d'un payout, le minimum d'une
// demande ; un live sans règle de la firme ; la formule devinée ou à choisir ; la migration des buffers recopiés ;
// la plaque « Retraits » de la fiche et la carte.
//   node buffers.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8452,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});

// ── 1. Le moteur, firme par firme (un compte posé à la main : gain, payouts retirés) ──
const cas=await p.evaluate(()=>{
  // Le gain réparti sur dix séances égales d'avant les payouts (assez de jours gagnants, la constance tenue : ce test-ci
  // regarde le buffer et le plafond ; les jours et la cohérence ont le leur, jours.mjs) ; o.apres : le profit du cycle
  // en cours, en dix séances d'après le dernier payout ; o.n : le nombre de séances d'avant.
  const mk=(firme,size,gain,pays,x,o)=>{
    o=o||{};
    const tot=gain+(pays||[]).reduce((s,v)=>s+v,0), n=o.n||10, apres=o.apres||0, days=[];
    for(let i=0;i<n;i++)days.push({date:'2026-09-'+String(i+1).padStart(2,'0'),pl:Math.round((tot-apres)/n*100)/100,status:'validated'});
    for(let i=0;apres&&i<10;i++)days.push({date:'2026-10-'+String(i+20),pl:Math.round(apres/10*100)/100,status:'validated'});
    return Object.assign({propFirm:firme,size,phase:'funded',state:'active',funded:{target:250,phaseTotal:1250,
      days,retraits:(pays||[]).map((m,i)=>({date:'2026-10-0'+(i+2),montant:m}))}},x||{});
  };
  const fin=(f,p,size)=>({f,p,t:size,type:'fin'});
  const C=(a)=>{const c=fundedCycle(a,a.funded);return {B:c.B,src:c.bSrc,P:c.P,ps:c.pSrc,need:c.need,ret:c.libre,lim:c.lim,etape:c.etape,n:c.n,amb:c.R.ambigu.length,live:c.R.live,cap:c.capN.v,s:c.s}};
  const L={};
  L.tpt=C(mk('Take Profit Trader',25000,1915,[609,378],{cpf:fin('tpt','pro',25000)}));
  L.tptNom=C(mk('Take Profit Trader',25000,1915,[]));
  L.tptLive=C(mk('Take Profit Trader',25000,1915,[],{live:true}));
  L.apex50a=C(mk('Apex Trader Funding',50000,3000,[],{cpf:fin('apex','eod',50000)}));
  L.apex50b=C(mk('Apex Trader Funding',50000,5000,[],{cpf:fin('apex','eod',50000)}));
  L.apex50nom=C(mk('Apex',50000,1000,[]));
  L.apex25buf=C(mk('Apex',25000,1000,[]));
  L.apex50n2=C(mk('Apex',50000,2600,[1500],{cpf:fin('apex','eod',50000)}));
  L.bulMaster=C(mk('Bulenox',50000,5000,[],{cpf:fin('bulenox','master-eod',50000)}));
  L.bulMaster4=C(mk('Bulenox',50000,5000,[1500,1500,1500],{cpf:fin('bulenox','master-eod',50000)},{apres:3000}));
  L.bulFT1=C(mk('Bulenox',25000,1200,[],{cpf:fin('bulenox','fast-track-eod',25000)}));
  L.bulFT2=C(mk('Bulenox',25000,1800,[],{cpf:fin('bulenox','fast-track-eod',25000)}));
  L.bulNom=C(mk('Bulenox',25000,1800,[]));
  L.ffn4=C(mk('Funded Futures Network',100000,8000,[2000,2000,2000],{cpf:fin('ffn','standard-max',100000)}));
  L.fnPro=C(mk('Funded Next',50000,1500,[],{cpf:fin('fundednext','rapid-pro',50000)}));
  L.fnNom=C(mk('Funded Next',50000,1500,[]));
  L.fnDaily=C(mk('Funded Next',50000,4000,[],{cpf:fin('fundednext','rapid-daily',50000)}));
  L.lucFlex=C(mk('Lucid Trading',50000,3000,[],{cpf:fin('lucid','flex',50000)}));
  // Le cas de l'utilisateur (15 octobre 2026) : Lucid Flex 25K à +$1,111, le payout s'ouvre au minimum de la firme.
  L.lucFlex25=C(mk('Lucid Trading',25000,1111,[],{cpf:fin('lucid','flex',25000)}));
  L.lucFlex25b=C(mk('Lucid Trading',25000,900,[],{cpf:fin('lucid','flex',25000)}));
  L.lucDaily1=C(mk('Lucid Trading',50000,2400,[],{cpf:fin('lucid','daily-dll',50000)}));
  L.lucDaily2=C(mk('Lucid Trading',50000,2700,[],{cpf:fin('lucid','daily-dll',50000)}));
  L.mffRapid=C(mk('My Funded Futures',50000,5000,[],{cpf:fin('mff','rapid',50000)}));
  L.phiExp=C(mk('Phidias',50000,1500,[],{cpf:fin('phidias','express',50000)}));
  L.phiNom=C(mk('Phidias',50000,1500,[]));
  L.phiFund=C(mk('Phidias',50000,5000,[],{cpf:fin('phidias','fundamental',50000)}));
  L.topstep=C(mk('Topstep',50000,3000,[],{cpf:fin('topstep','xfa-standard',50000)}));
  L.tdMin=C(mk('TradeDay',50000,200,[],{cpf:fin('tradeday','fastpass-eod',50000)}));
  L.tdOk=C(mk('TradeDay',50000,750,[],{cpf:fin('tradeday','fastpass-eod',50000)},{n:5}));
  L.tfyFlexCap=C(mk('Tradeify',50000,6000,[],{cpf:fin('tradeify','select-flex',50000)}));
  L.tfyFlexPart=C(mk('Tradeify',50000,3000,[],{cpf:fin('tradeify','select-flex',50000)}));
  L.tfyLight1=C(mk('Tradeify',50000,2500,[],{cpf:fin('tradeify','lightning',50000)}));
  L.tfyLight2=C(mk('Tradeify',50000,3200,[],{cpf:fin('tradeify','lightning',50000)}));
  L.tfyLight3=C(mk('Tradeify',50000,1200,[2000],{cpf:fin('tradeify','lightning',50000)}));
  L.alphaStd=C(mk('Alpha Futures',50000,4000,[],{cpf:fin('alpha','standard',50000)}));
  L.alphaDQ1=C(mk('Alpha Futures',25000,1400,[],{cpf:fin('alpha','direct-qualified',25000)}));
  L.alphaDQ2=C(mk('Alpha Futures',25000,1600,[],{cpf:fin('alpha','direct-qualified',25000)}));
  L.tpt0=C(mk('Take Profit Trader',25000,1915,[],{cpf:fin('tpt','pro',25000),buffer:0}));
  L.apexVise=C(mk('Apex',50000,3000,[],{cpf:fin('apex','eod',50000),payoutVise:800}));
  L.apexMin=C(mk('Apex Trader Funding',50000,2300,[],{cpf:fin('apex','eod',50000)}));L.apexMinR=fundedCycle(L.apexMin?mk('Apex Trader Funding',50000,2300,[],{cpf:fin('apex','eod',50000)}):null,mk('Apex Trader Funding',50000,2300,[],{cpf:fin('apex','eod',50000)}).funded).R.min;
  // l'évaluation d'un challenge validé → la formule financée qui la suit
  const ev=(f,e,size,dd)=>{const ch=wcfFinChoix(cpfFirme(f),e,size,dd);return (ch.fm&&ch.fm.id)+(ch.devine?'?':'')};
  L.ev={bul:ev('bulenox','qualification-eod',100000,3000),mff15:ev('mff','builder',50000,1500),mff20:ev('mff','builder',50000,2000),
    tfy:ev('tradeify','select',50000,2000),apex:ev('apex','eod-sans-activation',50000,2000),lucid:ev('lucid','pro-no-dll',50000,2000),top:ev('topstep','topstep',50000,2000)};
  return L;
});
const v=cas;
// Ta part sort du compte (27 octobre 2026) : le retirable est ta part (le profit split) de ce qui dépasse le buffer.
const part=(x,o)=>Math.round(x*o.s*100)/100;
ok(v.tpt.B===1500&&v.tpt.src==='firme'&&v.tpt.s===.8&&v.tpt.ret===332,'Take Profit Trader PRO 25K : buffer = drawdown $1,500, retirable $'+v.tpt.ret+' (80 % des $415 au-dessus du buffer, sans plafond)');
ok(v.tptNom.B===1500,'Take Profit Trader sans formule : sa seule formule financée ($'+v.tptNom.B+')');
ok(v.tptLive.B===0&&v.tptLive.live&&v.tptLive.s===.9&&v.tptLive.ret===1723.5,'Take Profit Trader live (PRO+) : aucun buffer, ta part (90 %) de tout le gain est retirable ($'+v.tptLive.ret+')');
ok(v.apex50a.B===2100&&v.apex50a.P===500&&v.apex50a.ps==='minimum'&&v.apex50a.need===2600&&v.apex50a.ret===900&&v.apex50a.etape==='dispo'&&v.apex50a.cap===1500,'Apex 50K à +$3,000 : safety net $52,100 (buffer $2,100), le payout s’ouvre au minimum de $500 (à +$2,600), retirable $'+v.apex50a.ret+', plafond $1,500 ('+JSON.stringify(v.apex50a)+')');
ok(v.apex50b.ret===1500&&v.apex50b.lim==='plafond'&&v.apex50b.etape==='dispo','Apex 50K à +$5,000 : retirable $1,500, le plafond de la firme ('+v.apex50b.lim+')');
ok(v.apex50nom.B===2100&&v.apex50nom.amb===0,'Apex sans formule : même règle pour toutes ses formules ($'+v.apex50nom.B+')');
ok(v.apex25buf.etape==='buffer'&&v.apex25buf.B===1100&&v.apex25buf.ret===0,'Apex 25K à +$1,000 : encore sous le buffer de $1,100, rien à retirer');
ok(v.apex50n2.n===2&&v.apex50n2.P===500&&v.apex50n2.cap>=1500,'Apex 50K, payout n°2 : visé au minimum ($500), plafond d’au moins $1,500 (de $1,500 à $3,000 selon le n°) → $'+v.apex50n2.cap);
ok(v.bulMaster.B===2600&&v.bulMaster.ret===1500&&v.bulMaster.lim==='plafond','Bulenox Master 50K : safety net $2,600, payout plafonné à $1,500 (P1-3)');
ok(v.bulMaster4.n===4&&v.bulMaster4.cap===0&&v.bulMaster4.ret===part(2400,v.bulMaster4)&&(!v.bulMaster4.lim||v.bulMaster4.lim==='split'),'Bulenox Master 50K, payout n°4 : le plafond est levé, ta part de tout ce qui dépasse le safety net ($'+v.bulMaster4.ret+')');
ok(v.bulFT1.B===0&&v.bulFT1.ret===0&&v.bulFT1.lim==='objectif'&&v.bulFT1.etape==='payout','Bulenox Fast Track 25K à +$1,200 : objectif du 1er payout ($1,500) pas atteint, ce n’est pas un buffer');
ok(v.bulFT2.ret===1000&&v.bulFT2.etape==='dispo','Bulenox Fast Track 25K à +$1,800 : retirable $1,000 (plafond)');
ok(v.bulNom.B===0&&v.bulNom.amb>1,'Bulenox sans formule : ses formules ne disent pas la même chose, à choisir ('+v.bulNom.amb+' formules)');
ok(v.ffn4.B===3600&&v.ffn4.cap===2500,'FFN Standard MAX 100K, payout n°4 : buffer $3,600, plafond $2,500 après le 3e');
ok(v.fnPro.B===0&&v.fnNom.B===0,'Funded Next Rapid Pro 50K : aucun buffer ; sans formule non plus (avant : $2,100 de la formule Rapid Daily)');
ok(v.fnDaily.B===2100&&v.fnDaily.ret===1200,'Funded Next Rapid Daily 50K : buffer $2,100, payout plafonné à $1,200');
ok(v.lucFlex.ret===1500&&v.lucFlex.lim==='part','Lucid Flex 50K à +$3,000 : 50 % du gain, $1,500');
ok(v.lucFlex25.P===500&&v.lucFlex25.ps==='minimum'&&v.lucFlex25.need===1000&&v.lucFlex25.etape==='dispo'&&Math.round(v.lucFlex25.ret)===556&&v.lucFlex25.lim==='part'&&v.lucFlex25.cap===1000,'Lucid Flex 25K à +$1,111 : le payout s’ouvre au minimum de $500 (50 % du gain : à +$1,000), retirable $'+Math.round(v.lucFlex25.ret)+', plafond $1,000 ('+JSON.stringify(v.lucFlex25)+')');
ok(v.lucFlex25b.etape==='payout'&&v.lucFlex25b.need===1000&&v.lucFlex25b.ret===0&&v.lucFlex25b.lim==='minimum','Lucid Flex 25K à +$900 : $450 sous le minimum de $500, payout n°1 à +$1,000 ('+JSON.stringify(v.lucFlex25b)+')');
ok(v.lucDaily1.ret===0&&v.lucDaily1.lim==='minimum'&&v.lucDaily2.ret===part(600,v.lucDaily2)&&v.lucDaily2.ret>=500,'Lucid Daily 50K : buffer $2,100, minimum de $500 par demande ($0 à +$2,400, $'+v.lucDaily2.ret+' à +$2,700 : ta part des $600)');
ok(v.mffRapid.B===2100&&v.mffRapid.ret===part(2900,v.mffRapid),'MFF Rapid 50K : buffer $2,100, sans plafond ($'+v.mffRapid.ret+' : ta part des $2,900)');
ok(v.phiExp.B===0&&v.phiNom.B===0&&v.phiFund.B===2600&&v.phiFund.ret===Math.min(2000,part(2400,v.phiFund)),'Phidias : Express sans buffer, Fundamental $2,600 et plafond $2,000 ; sans formule, rien (avant : $2,600)');
ok(v.topstep.B===0&&v.topstep.ret===2000,'Topstep XFA Standard 50K : sans buffer, plafond $2,000');
ok(v.tdMin.ret===0&&v.tdMin.lim==='minimum'&&v.tdOk.ret===part(750,v.tdOk),'TradeDay FastPass : minimum de $250 par demande (+$200 : rien ; cinq jours à $150 : $'+v.tdOk.ret+')');
ok(v.tfyFlexCap.ret===2500&&v.tfyFlexPart.ret===1500&&v.tfyFlexPart.lim==='part','Tradeify Select Flex 50K : 50 % du gain, au plus $2,500');
ok(v.tfyLight1.ret===0&&v.tfyLight2.ret===2000&&v.tfyLight2.etape==='dispo','Tradeify Lightning 50K : objectif $3,000 avant le 1er payout');
ok(v.tfyLight3.n===2&&v.tfyLight3.ret===0&&v.tfyLight3.need===3200,'Tradeify Lightning 50K, payout n°2 : $2,000 à refaire depuis le dernier payout ('+JSON.stringify(v.tfyLight3)+')');
ok(v.alphaStd.ret===2000&&v.alphaStd.lim==='part','Alpha Standard 50K à +$4,000 : 50 % du profit, $2,000');
ok(v.alphaDQ1.ret===0&&v.alphaDQ1.lim==='objectif'&&v.alphaDQ2.ret===800,'Alpha Direct Qualified 25K : objectif $1,500, puis 50 % du profit ($800)');
ok(v.tpt0.B===0&&v.tpt0.ret===part(1915,v.tpt0),'un buffer saisi à 0 passe avant la règle ($'+v.tpt0.ret+' : ta part des $1,915)');
ok(v.apexVise.P===800&&v.apexVise.etape==='dispo','un payout visé saisi passe avant le plafond ($'+v.apexVise.P+')');
ok(v.apexMinR===500&&v.apexMin.B===2100&&v.apexMin.ret===0&&v.apexMin.lim==='minimum','Apex 50K à +$2,300 : $200 au-dessus du safety net, sous le minimum de $500 d’une demande → rien à retirer ('+JSON.stringify(v.apexMin)+')');
ok(v.ev.bul==='master-eod'&&v.ev.mff15==='builder-add-on-dd'&&v.ev.mff20==='builder-default-dd'&&v.ev.apex==='eod'&&v.ev.lucid==='pro','évaluation → financé : '+JSON.stringify(v.ev));
ok(/\?$/.test(v.ev.tfy)&&/\?$/.test(v.ev.top),'les vrais choix sont « devinés » (Tradeify Select → Flex ou Daily, Topstep → XFA) : '+v.ev.tfy+' '+v.ev.top);

// ── 2. La migration : les buffers recopiés par la création ou la validation s'effacent, les saisis restent ──
const mig=await p.evaluate(()=>{
  const d={accounts:{
    a:{propFirm:'Take Profit Trader',size:25000,phase:'funded',cpf:{f:'tpt',p:'pro',t:25000,type:'fin'},buffer:1500,funded:{days:[]}},
    b:{propFirm:'Take Profit Trader',size:25000,phase:'funded',live:true,buffer:1500,funded:{days:[]}},
    c:{propFirm:'My Funded Futures',size:50000,phase:'funded',buffer:2100,funded:{days:[]}},
    d:{propFirm:'Bulenox',size:25000,phase:'funded',cpf:{f:'bulenox',p:'fast-track-eod',t:25000,type:'fin'},buffer:1500,funded:{days:[]}},
    e:{propFirm:'Apex',size:50000,phase:'funded',cpf:{f:'apex',p:'eod',t:50000,type:'fin'},buffer:2100,apexBuffer:2100,apexPayout:3100,funded:{days:[]}},
    f:{propFirm:'Take Profit Trader',size:25000,phase:'funded',buffer:1000,funded:{days:[]}},
    g:{propFirm:'Apex',size:50000,phase:'challenge',buffer:2100,challenge:{days:[]}}}};
  const r1=migrBufferRegle(d), r2=migrBufferRegle(d);
  const A=d.accounts;
  return {r1,r2,a:A.a.buffer,b:A.b.buffer,c:A.c.buffer,d:A.d.buffer,e:[A.e.buffer,A.e.apexBuffer,A.e.apexPayout],f:A.f.buffer,g:A.g.buffer,m:d.migrations.bufferRegle,
    eB:fundedCycle(A.e,A.e.funded).B,bB:fundedCycle(A.b,A.b.funded).B};
});
ok(mig.r1&&!mig.r2&&/4 comptes/.test(mig.m),'migration une seule fois : '+mig.m);
ok(mig.a===undefined&&mig.e.every(x=>x===undefined)&&mig.eB===2100,'buffer recopié qui redit la règle : effacé, la règle suit le comparateur (Apex 50K : $'+mig.eB+')');
ok(mig.b===undefined&&mig.bB===0,'live : le buffer du financé recopié s’efface (Take Profit Trader PRO+)');
ok(mig.d===undefined,'« Objectif 1er payout » recopié comme un buffer (Bulenox Fast Track) : effacé');
ok(mig.c===2100&&mig.f===1000&&mig.g===2100,'buffers saisis (ambigu, différent de la règle) et challenges : gardés');

// ── 3. La validation d'un challenge : la règle n'est plus recopiée ; un vrai choix est « deviné » ──
await p.evaluate(()=>{
  const d=getUserData();
  Object.values(d.accounts).forEach(a=>{if(a.phase==='funded')a.state='passed'});
  const ch=(firme,f,pp,size,dd)=>({propFirm:firme,size,phase:'challenge',state:'active',displayName:firme+' '+size/1000+'K',createdAt:'2026-09-01',drawdown:dd,
    cpf:{f,p:pp,t:size,type:'eval'},challenge:{target:3000,days:[{date:'2026-09-10',pl:3100,status:'validated'}]},funded:{target:250,days:[]}});
  d.accounts['BUF-APX-C']=ch('Apex Trader Funding','apex','eod',50000,2000);
  d.accounts['BUF-TFY-C']=ch('Tradeify','tradeify','select',50000,2000);
  d.accounts['BUF-TPT-C']=ch('Take Profit Trader','tpt','profit-trader',25000,1500);
  openPhase('challenge');switchView('dashboard');
});
await p.waitForTimeout(700);
const valider=async(nom,live)=>{
  await p.evaluate(n=>markChallengePassed(n),nom);
  await p.waitForSelector('#val-overlay.active');
  const pre=await p.evaluate(()=>({b:valEtat.buffer,m:valEtat.montant}));
  if(live)await p.locator('#val-corps .lk-wiz-o',{hasText:'Live'}).click();
  const apres=await p.evaluate(()=>({b:valEtat.buffer,m:valEtat.montant}));
  await p.click('#val-ok');await p.waitForTimeout(500);
  const f=await p.evaluate(n=>{const d=getUserData();const k=Object.keys(d.accounts).find(x=>d.accounts[x].sourceChallengeName===n);const a=d.accounts[k],C=fundedCycle(a,a.funded);
    return {k,buffer:a.buffer,cpf:a.cpf,live:!!a.live,B:C.B,src:C.bSrc}},nom);
  return {pre,apres,f};
};
let va=await valider('BUF-APX-C');
ok(va.pre.b&&va.pre.m==='2100'&&va.f.buffer===undefined&&va.f.cpf&&va.f.cpf.p==='eod'&&va.f.B===2100&&va.f.src==='firme','Apex 50K validé : buffer $2,100 prérempli, pas recopié, la règle suit le comparateur ('+JSON.stringify(va)+')');
va=await valider('BUF-TFY-C');
ok(va.f.cpf&&va.f.cpf.devine===true&&va.f.cpf.p==='select-flex','Tradeify Select validé : formule financée devinée (Flex), à confirmer ('+JSON.stringify(va.f.cpf)+')');
const tfy=va.f.k;
va=await valider('BUF-TPT-C',true);
ok(va.pre.m==='1500'&&!va.apres.b&&va.apres.m===''&&va.f.live&&va.f.buffer===undefined&&va.f.B===0,'Take Profit Trader validé en Live : le buffer du financé prérempli s’efface ('+JSON.stringify(va)+')');

// ── 4. La fiche : la règle de payout dans les Retraits, la formule à confirmer ──
await p.evaluate(n=>{openPhase('funded');openAccountPage(n)},tfy);await p.waitForTimeout(1500);
const rg1=await p.evaluate(()=>{const s=document.querySelector('#acc-dd .cpd-pr');return s?{t:s.innerText,sel:!!s.querySelector('select'),opts:[...(s.querySelectorAll('select option'))].map(o=>o.value),
  so:((document.querySelector('#acc-dd .dd-c .dd-v')||{}).textContent||''),cur:currentAccount}:null});
ok(rg1&&rg1.so==='$50,000'&&rg1.cur===tfy,'fiche du financé né de la validation : solde $50,000 ('+(rg1&&rg1.so)+', '+(rg1&&rg1.cur)+')');
ok(rg1&&/devinée/.test(rg1.t)&&rg1.sel&&rg1.opts.indexOf('select-daily')>=0,'fiche Tradeify : « devinée d’après ton challenge » et la liste des formules ('+(rg1&&rg1.opts.join(','))+')');
await p.evaluate(()=>document.querySelector('#acc-dd .cpd-pr').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/buffers_regle_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('#acc-dd .cpd-rt').getBoundingClientRect();return {x:Math.max(0,b.x-6),y:Math.max(0,b.y-6),width:Math.min(innerWidth,b.width+12),height:Math.min(b.height+12,3000)}})});
// choisir Select Daily : la règle change (buffer $2,100, plafond $1,250)
await p.evaluate(()=>cpdFormuleChoisir('select-daily'));await p.waitForTimeout(800);
const rg2=await p.evaluate(n=>{const a=getUserData().accounts[n],C=fundedCycle(a,a.funded),s=document.querySelector('#acc-dd .cpd-pr');return {cpf:a.cpf,B:C.B,cap:C.capN.v,t:s?s.innerText:''}},tfy);
ok(rg2.cpf.p==='select-daily'&&!rg2.cpf.devine&&rg2.B===2100&&rg2.cap===1250&&/Plafond du payout n°1/.test(rg2.t)&&!/devinée/.test(rg2.t),'formule choisie (Select Daily) : buffer $2,100, plafond $1,250 ('+rg2.t.replace(/\s+/g,' ').slice(0,160)+')');
// un Apex 50K : la plaque dit le safety net et le plafond ; la carte, le plafond sous le retirable
await p.evaluate(()=>{
  const d=getUserData();
  d.accounts['BUF-APX-F']={propFirm:'Apex Trader Funding',size:50000,phase:'funded',state:'active',displayName:'Apex 50K EOD',cpf:{f:'apex',p:'eod',t:50000,type:'fin'},
    funded:{target:250,phaseTotal:1250,days:Array.from({length:10},(_,i)=>({date:'2026-10-'+String(i+1).padStart(2,'0'),pl:500,status:'validated'}))}};
  closeAccountPage();openPhase('funded');switchView('dashboard');
});
await p.waitForTimeout(1200);
// la boîte de la carte (offsetWidth, comme geoo.mjs) : sous la charge, son arrivée animée la réduit encore à l'œil
const carte=await p.evaluate(()=>{const c=document.querySelector('.account-card[data-name="BUF-APX-F"]');if(!c)return null;
  return {k:[...c.querySelectorAll('.cpt-k')].map(e=>e.textContent.replace(/\s+/g,' ').trim()),ln:(c.querySelector('.cpt-ln')||{}).textContent||'',w:c.offsetWidth,h:c.offsetHeight,bd:(c.querySelector('.cpt-bd')||{}).textContent||''}});
ok(carte&&carte.k.some(x=>/Retirable\s*\$1,500\s*plafond \$1,500/.test(x))&&/Payout n°1 disponible/.test(carte.bd),'carte Apex 50K à +$5,000 : « '+(carte&&carte.k.join(' | '))+' » · '+(carte&&carte.bd));
ok(carte&&carte.w===320&&carte.h===599,'la carte garde 320 × 599 ('+(carte&&carte.w)+'×'+(carte&&carte.h)+')');
await p.evaluate(()=>document.querySelector('.account-card[data-name="BUF-APX-F"]').scrollIntoView({block:'center'}));await p.waitForTimeout(900);
await p.screenshot({path:S+'shots/buffers_carte_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.account-card[data-name="BUF-APX-F"]').getBoundingClientRect();return {x:Math.max(0,b.x-6),y:Math.max(0,b.y-6),width:b.width+12,height:b.height+12}})});
await p.evaluate(()=>openAccountPage('BUF-APX-F'));await p.waitForTimeout(1500);
// la règle de payout est repliée dans la plaque Payouts : on la déplie
await p.evaluate(()=>{const b=document.querySelector('#acc-dd .cpd-prb');if(b&&b.getAttribute('aria-expanded')!=='true')b.click()});await p.waitForTimeout(400);
const fa=await p.evaluate(()=>{const s=document.querySelector('#acc-dd .cpd-rt');return {t:s?s.innerText:'',ret:[...document.querySelectorAll('#acc-dd .dd-c')].map(c=>c.innerText.replace(/\s+/g,' ').trim())}});
ok(/Safety net \$52,100/.test(fa.t)&&/Plafond du payout n°1/.test(fa.t)&&/\$1,500/.test(fa.t)&&/max 6 payouts|Payouts sur le compte/.test(fa.t),'fiche Apex : la règle (safety net, plafond du payout n°1, 6 payouts)');
ok(fa.ret.some(x=>/^Retirable \$1,500 plafond \$1,500 · \$2,900 au-dessus du buffer/.test(x)),'retirable de la fiche : '+fa.ret.join(' | '));
// un live de Take Profit Trader : la règle du compte live que décrit le comparateur (le PRO+ : sans buffer, 90/10, un payout
// chaque jour dès le premier), jamais celle du financé ; repliée comme celle d'un financé
await p.evaluate(()=>{const d=getUserData();d.accounts['BUF-LIVE']={propFirm:'Take Profit Trader',size:25000,phase:'funded',state:'active',live:true,displayName:'TPT PRO+',
  funded:{target:250,phaseTotal:1250,days:[{date:'2026-10-01',pl:900,status:'validated'}]}};closeAccountPage();openPhase('live');openAccountPage('BUF-LIVE')});
await p.waitForTimeout(1400);
await p.evaluate(()=>{const b=document.querySelector('#acc-dd .cpd-prb');if(b&&b.getAttribute('aria-expanded')!=='true')b.click()});await p.waitForTimeout(300);
const lv=await p.evaluate(()=>{const s=document.querySelector('#acc-dd .cpd-pr');return s?s.innerText:''});
ok(/PRO\+/.test(lv)&&/90\/10/.test(lv)&&/chaque jour, dès le premier/.test(lv)&&/Aucun/.test(lv)&&!/Buffer = drawdown/.test(lv),'live TPT : la règle du PRO+ (sans buffer, 90/10, chaque jour), pas celle du financé');
// un live d'une firme dont le comparateur ne décrit pas le live : « Compte live », la règle du financé ne vaut pas
await p.evaluate(()=>{const d=getUserData();d.accounts['BUF-LIVE2']={propFirm:'Apex Trader Funding',size:25000,phase:'funded',state:'active',live:true,displayName:'Apex live',
  funded:{target:250,phaseTotal:1250,days:[{date:'2026-10-01',pl:900,status:'validated'}]}};closeAccountPage();openPhase('live');openAccountPage('BUF-LIVE2')});
await p.waitForTimeout(1400);
const lv2=await p.evaluate(()=>{const s=document.querySelector('#acc-dd .cpd-pr');return s?s.innerText:''});
ok(/Compte live/.test(lv2)&&/décrivent le financé/.test(lv2),'live Apex : « Compte live », la règle du financé ne vaut pas');
// un Bulenox sans formule : à choisir
await p.evaluate(()=>{const d=getUserData();d.accounts['BUF-BUL']={propFirm:'Bulenox',size:25000,phase:'funded',state:'active',displayName:'Bulenox 25K',
  funded:{target:250,phaseTotal:1250,days:Array.from({length:10},(_,i)=>({date:'2026-10-'+String(i+1).padStart(2,'0'),pl:170,status:'validated'}))}};closeAccountPage();openPhase('funded');openAccountPage('BUF-BUL')});
await p.waitForTimeout(1400);
const bu=await p.evaluate(()=>{const s=document.querySelector('#acc-dd .cpd-pr');return s?{t:s.innerText,sel:(s.querySelector('select')||{}).value}:null});
ok(bu&&/choisis la tienne/.test(bu.t)&&bu.sel==='','Bulenox sans formule : « plusieurs formules : choisis la tienne »');
await p.evaluate(()=>cpdFormuleChoisir('master-eod'));await p.waitForTimeout(800);
const bu2=await p.evaluate(()=>{const a=getUserData().accounts['BUF-BUL'],C=fundedCycle(a,a.funded);return {B:C.B,ret:C.libre}});
ok(bu2.B===1600&&bu2.ret===100,'formule choisie (Master EOD) : safety net $1,600, retirable $'+bu2.ret);
// Le correctif des règles : le minimum d'Apex posé une fois dans Firestore par un admin (jamais par un membre)
const cor=await p.evaluate(async()=>{
  const db={},cle=a=>a.filter(x=>typeof x==='string').join('/'),ecr=[];
  const apex=JSON.parse(JSON.stringify(CPF_DEPART.firmes.find(f=>f.id==='apex')));delete apex.id;
  apex.finances.forEach(pl=>pl.tailles.forEach(t=>{t.cap=t.cap.replace(/ - min \$500$/,'')}));   // la fiche d'avant, sans le minimum
  // les correctifs du swing (trois firmes, la nuit des formules), du forex, du drawdown sur le solde et des marchés ont leur propre
  // test (cpfswing.mjs) : ils sont déjà posés ici
  db['firmes/apex']=apex;db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:{},correctifs:['swing-2026-10','forex-2026-10-19','dd-solde-2026-10','marches-2026-10']};
  const sv={fbFns:window.fbFns,fbDb:window.fbDb,u:currentUser};
  window.fbDb={};window.fbFns={collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async setDoc(d,v,o){ecr.push(d.path);db[d.path]=o&&o.merge?Object.assign({},db[d.path]||{},JSON.parse(JSON.stringify(v))):JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}}};
  const attendre=()=>new Promise(r=>setTimeout(r,400));
  currentUser={uid:'m1',email:'membre@exemple.fr'};await cpfCharger(true);await attendre();
  const membre={ecr:ecr.length,cap:db['firmes/apex'].finances[0].tailles[1].cap};
  currentUser={uid:'a1',email:'hichemgff@gmail.com'};await cpfCharger(true);await attendre();
  const caps=db['firmes/apex'].finances.flatMap(pl=>pl.tailles.map(t=>t.cap)),histo=Object.keys(db).filter(k=>k.startsWith('firmesHisto/')).length;
  const lu=fundedCycle({propFirm:'Apex',size:50000,phase:'funded',cpf:{f:'apex',p:'eod',t:50000,type:'fin'},funded:{days:[{date:'2026-10-01',pl:2300}]}},{days:[{date:'2026-10-01',pl:2300}]}).R.min;
  const n1=ecr.length;await cpfCharger(true);await attendre();
  const r={membre,toutes:caps.every(c=>/ - min \$500$/.test(c)),une:caps.every(c=>(c.match(/min/g)||[]).length===1),histo,meta:(db['firmes/_meta'].correctifs||[]).filter(x=>['swing-2026-10','forex-2026-10-19','dd-solde-2026-10','marches-2026-10'].indexOf(x)<0).join(),
    plateformes:!!db['firmes/_meta'].plateformes,deux:ecr.length===n1,src:cpf.src,lu};
  window.fbFns=sv.fbFns;window.fbDb=sv.fbDb;currentUser=sv.u;cpf.d=null;cpf.src='depart';cpf.meta=null;
  return r});
ok(cor.membre.ecr===0&&!/min/.test(cor.membre.cap),'correctif : un membre ne touche jamais aux fiches ('+JSON.stringify(cor.membre)+')');
ok(cor.toutes&&cor.une&&cor.histo===1&&String(cor.meta).split(',').includes('apex-min-500')&&cor.plateformes,'correctif : le premier admin pose « min $500 » sur les 8 tailles Apex, une copie dans l’historique, retenu dans _meta ('+JSON.stringify(cor)+')');
ok(cor.deux&&cor.src==='firestore'&&cor.lu===500,'correctif : posé une seule fois ; le comparateur relu donne le minimum de $500 au cycle');
// rien de natif, aucune bulle title, rien qui déborde
const nat=await p.evaluate(()=>({title:[...document.querySelectorAll('#acc-dd [title]')].length,
  deb:[...document.querySelectorAll('#acc-dd .cpd-pr *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length,
  page:document.documentElement.scrollWidth>innerWidth+1}));
ok(!nat.title&&!nat.deb&&!nat.page&&!natives,'aucune bulle title, rien ne déborde, aucune boîte native ('+JSON.stringify(nat)+')');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
