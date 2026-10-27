// Le compte live de Take Profit Trader (PRO+) — demande de l'utilisateur, 20 octobre 2026 : « quand un compte TPT est live, il
// n'a pas de buffer, un profit split de 90/10 et un payout chaque jour dès le premier ; chaque payout retiré grignote le
// drawdown — je sors 200 tous les jours : le premier jour, ça me grignote 200 ; ensuite, si je fais 200 les jours d'après, mon
// drawdown ne bouge pas ; il ne bouge que si je fais plus que ma plus grosse journée ».
// Le moteur (la règle live du comparateur, le profit split, le type de drawdown, l'EOD qui mesure la clôture avant le retrait
// du jour, ce qu'il resterait demain, le cycle « chaque jour », la veille), puis la carte, la fiche, l'accueil et la fenêtre
// d'un payout ; le financé PRO et un live d'une autre firme ne changent pas.
//   node livetpt.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8987,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});

// ── 1. Le moteur ──
const M=await p.evaluate(()=>{
  const out={};
  // Le compte live tel que la migration l'a laissé : né du financé PRO (trailing, la formule pro), passé en live.
  const live=(days,retraits)=>({displayName:'TPT 50K live',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,
    drawdown:2000,ddType:'trailing',cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},funded:{days:days,retraits:retraits||[]}});
  const j=(d,pl,po)=>{const x={date:d,pl:pl,status:pl>0?'validated':pl<0?'failed':'zero'};if(po)x.payout=po;return x};
  const etat=a=>{const E=ddEtat(a,'funded');return {room:E.room,seuil:E.seuil,solde:E.solde,type:E.type}};
  // la règle du live, le profit split, le type de drawdown
  const A=live([j('2026-10-13',200,200)]);
  const R=payoutRegle(A);
  out.regle={live:R.live,nom:R.lr&&R.lr.nom,B:R.B,jour1:R.jour1,f:R.f&&R.f.id};
  out.split=[splitDefaut(A,0),splitDefaut(A,3)];
  out.type=ddType(A);
  // l'exemple de l'utilisateur, payouts sur la séance
  out.j1=etat(A);
  out.j2=etat(live([j('2026-10-13',200,200),j('2026-10-14',200,200)]));
  out.j3=etat(live([j('2026-10-13',200,200),j('2026-10-14',200,200),j('2026-10-15',300,300)]));
  out.j4=etat(live([j('2026-10-13',200,200),j('2026-10-14',200,200),j('2026-10-15',300,300),j('2026-10-16',-150)]));
  // les mêmes payouts signalés sur le compte, le même jour
  out.r3=etat(live([j('2026-10-13',200),j('2026-10-14',200),j('2026-10-15',300)],
    [{date:'2026-10-13',montant:200,split:90},{date:'2026-10-14',montant:200,split:90},{date:'2026-10-15',montant:300,split:90}]));
  // un payout sans séance ce jour-là (un samedi) : il sort du solde, le seuil ne bouge pas
  out.sam=etat(live([j('2026-10-15',300)],[{date:'2026-10-17',montant:300,split:90}]));
  // le cycle : tout est retiré → le prochain gain ; une journée gardée → disponible ; une perte → à reprendre
  const cyc=a=>{const C=fundedCycle(a,a.funded);return {etape:C.etape,libre:C.libre,reste:C.reste,need:C.need,jour1:C.jour1,n:C.n,pct:C.pct,B:C.B}};
  out.c0=cyc(live([j('2026-10-13',200,200),j('2026-10-14',200,200)]));
  out.c1=cyc(live([j('2026-10-13',200,200),j('2026-10-14',250)]));
  out.c2=cyc(live([j('2026-10-13',200,200),j('2026-10-14',-150)]));
  out.c3=cyc(live([j('2026-10-13',2600)]));
  // un payout visé saisi reprend la main (le cycle d'avant)
  const V=live([j('2026-10-13',250)]);V.payoutVise=500;out.cv=cyc(V);
  // ce qu'il resterait demain si on retire tout aujourd'hui (une séance d'aujourd'hui, pas encore retirée)
  const auj=todayISO();
  const T=live([j('2026-10-13',200,200),j('2026-10-14',200,200),j('2026-10-15',300,300),j(auj,250)]);
  const ET=ddEtat(T,'funded');out.auj={room:ET.room,apres:ddApres(ET,250)};
  const T2=live([j('2026-10-13',200,200),j('2026-10-14',200,200),j('2026-10-15',300,300),j(auj,400)]);
  out.auj2=ddApres(ddEtat(T2,'funded'),400);
  // la veille : jamais « drawdown touché » sur l'exemple ; un payout du jour n'est plus une perte de trading
  out.veille=cvlDrawdown('TPT-X',live([j('2026-10-13',200,200),j('2026-10-14',200,200),j('2026-10-15',300,300)]));
  const F={displayName:'Lucid 50K',propFirm:'Lucid',size:50000,phase:'funded',state:'active',drawdown:2000,ddType:'eod',
    funded:{days:[j('2026-10-13',1500),j('2026-10-14',100,2100)]}};
  out.veille2=cvlDrawdown('LUC-X',F);
  // un challenge EOD sans retrait : rien ne change (le plus haut de chaque clôture)
  const CH={propFirm:'Apex',size:50000,phase:'challenge',state:'active',drawdown:2500,ddType:'eod',challenge:{days:[j('2026-10-13',800),j('2026-10-14',-300),j('2026-10-15',600)]}};
  out.ch=(E=>({room:E.room,seuil:E.seuil}))(ddEtat(CH,'challenge'));
  // le financé PRO (pas live) garde sa règle : buffer = drawdown, 80/20, trailing
  const PRO={displayName:'TPT PRO',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',drawdown:2000,ddType:'trailing',cpf:{f:'tpt',p:'pro',t:50000,type:'fin'},funded:{days:[j('2026-10-13',2600)]}};
  const RP=payoutRegle(PRO), CP=fundedCycle(PRO,PRO.funded);
  out.pro={B:RP.B,live:RP.live,jour1:CP.jour1,split:splitDefaut(PRO,0),type:ddType(PRO),libre:CP.libre};
  // un live d'une autre firme (aucune règle live au comparateur) : comme avant
  const AP={displayName:'Apex live',propFirm:'Apex Trader Funding',size:50000,phase:'funded',state:'active',live:true,drawdown:2500,ddType:'eod',funded:{days:[j('2026-10-13',300)]}};
  const RA=payoutRegle(AP);out.apex={live:RA.live,lr:!!RA.lr,B:RA.B,jour1:!!RA.jour1,type:ddType(AP)};
  return out;
});
ok(M.regle.live&&M.regle.nom==='PRO+'&&M.regle.B===0&&M.regle.jour1&&M.regle.f==='tpt','la règle du live : '+JSON.stringify(M.regle));
ok(M.split[0]===90&&M.split[1]===90,'profit split 90/10 : '+M.split.join(', ')+' %');
ok(M.type==='eod','drawdown EOD (le live PRO+), malgré « trailing » hérité du PRO : '+M.type);
ok(M.j1.room===1800&&M.j1.seuil===48200&&M.j1.solde===50000,'jour 1 : +200, 200 retirés → '+M.j1.room+' restants (seuil '+M.j1.seuil+')');
ok(M.j2.room===1800&&M.j2.seuil===48200,'jour 2 : +200, 200 retirés → toujours '+M.j2.room);
ok(M.j3.room===1700&&M.j3.seuil===48300,'jour 3 : +300 (mieux que la meilleure journée), 300 retirés → '+M.j3.room+' (seuil '+M.j3.seuil+')');
ok(M.j4.room===1550&&M.j4.seuil===48300&&M.j4.solde===49850,'jour 4 : −150 → '+M.j4.room+', le seuil ne bouge pas');
ok(M.r3.room===1700&&M.r3.seuil===48300,'payouts signalés sur le compte, le même jour : '+M.r3.room);
ok(M.sam.room===1700&&M.sam.seuil===48300&&M.sam.solde===50000,'un payout un jour sans séance : '+M.sam.room+' (seuil '+M.sam.seuil+')');
ok(M.c0.etape==='payout'&&M.c0.libre===0&&M.c0.reste===0&&M.c0.jour1&&M.c0.n===3&&M.c0.B===0,'tout retiré : payout n°'+M.c0.n+' au prochain gain ('+JSON.stringify(M.c0)+')');
// Ta part sort du compte (27 octobre 2026) : sur un 90/10, 90 % du gain se retirent, la part de la firme reste dans le compte.
ok(M.c1.etape==='dispo'&&M.c1.libre===225&&M.c1.need===0&&M.c1.pct===100,'une journée gardée : $'+M.c1.libre+' disponibles tout de suite (ta part des $250)');
ok(M.c2.etape==='payout'&&M.c2.reste===150&&M.c2.libre===0,'après une perte : $'+M.c2.reste+' à reprendre');
ok(M.c3.etape==='dispo'&&M.c3.libre===2340,'pas de buffer, pas de plafond : ta part de tout le gain ($'+M.c3.libre+')');
ok(!M.cv.jour1&&M.cv.etape==='payout'&&Math.abs(M.cv.need-555.56)<.01,'un payout visé saisi reprend la main : '+JSON.stringify(M.cv));
ok(M.auj.room===1950&&M.auj.apres===1700,'aujourd’hui +250 : '+M.auj.room+' maintenant, '+M.auj.apres+' demain si tout est retiré (pas mieux que 300 : le seuil reste)');
ok(M.auj2===1600,'aujourd’hui +400 (mieux que 300) : '+M.auj2+' demain si tout est retiré');
ok(M.veille===null,'la veille : pas de « drawdown touché » sur l’exemple');
ok(M.veille2===null,'la veille : un payout du jour n’est plus une perte de trading');
ok(M.ch.room===2500&&M.ch.seuil===48600,'un challenge EOD sans retrait : le plus haut de chaque clôture ('+JSON.stringify(M.ch)+')');
ok(M.pro.B===2000&&!M.pro.live&&!M.pro.jour1&&M.pro.split===80&&M.pro.type==='trailing'&&M.pro.libre===480,'le financé PRO garde sa règle : '+JSON.stringify(M.pro));
ok(M.apex.live&&!M.apex.lr&&M.apex.B===0&&!M.apex.jour1&&M.apex.type==='eod','un live d’une autre firme : comme avant '+JSON.stringify(M.apex));

// ── 2. À l'écran ──
await p.evaluate(()=>{
  const d=getUserData();
  d.accounts['TPT-L']={displayName:'TPT 50K live',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,
    drawdown:2000,ddType:'trailing',cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},createdAt:'2026-10-12',
    funded:{days:[{date:'2026-10-13',pl:200,status:'validated',payout:200},{date:'2026-10-14',pl:200,status:'validated',payout:200},
      {date:'2026-10-15',pl:300,status:'validated',payout:300}],retraits:[]}};
  openPhase('live');switchView('dashboard');
});
await p.waitForTimeout(1400);
const carte=()=>p.evaluate(()=>{const c=document.querySelector('.account-card[data-name="TPT-L"]');if(!c)return null;
  const r=c.getBoundingClientRect();
  return {w:c.offsetWidth,h:c.offsetHeight,ks:[...c.querySelectorAll('.cpt-k')].map(k=>k.textContent.replace(/\s+/g,' ').trim()),
    ln:((c.querySelector('.cpt-ln')||{}).textContent||'').replace(/\s+/g,' ').trim(),bd:((c.querySelector('.cpt-bd')||{}).textContent||'').replace(/\s+/g,' ').trim(),
    md:((c.querySelector('.cpt-md')||{}).getAttribute&&c.querySelector('.cpt-md').getAttribute('aria-label'))||''}});
let c=await carte();
ok(c&&c.w===320&&c.h===599,'la carte du live : '+(c?c.w+' × '+c.h:'absente'));
ok(c&&/Payouts\s*×3/.test(c.ks[0])&&/\$700 retirés/.test(c.ks[0]),'instrument 1 : '+(c&&c.ks[0]));
ok(c&&/Drawdown\s*\$1,700\s*sur \$2,000/.test(c.ks[1]),'instrument 2 : '+(c&&c.ks[1]));
ok(c&&/Retirable\s*\$0\s*au prochain gain/.test(c.ks[2]),'instrument 3 : '+(c&&c.ks[2]));
ok(c&&/Payout n°4 · chaque jour/.test(c.ln)&&/au prochain gain/.test(c.ln),'la ligne du bas : '+(c&&c.ln));
ok(c&&/prochain gain/.test(c.md),'la médaille : '+(c&&c.md));
// une séance gardée aujourd'hui : le payout du jour est disponible
await p.evaluate(()=>{const a=getUserData().accounts['TPT-L'];a.funded.days.push({date:todayISO(),pl:250,status:'validated'});renderAccounts()});
await p.waitForTimeout(900);
c=await carte();
ok(c&&/Payout n°4 disponible/.test(c.bd)&&/\$225/.test(c.bd),'le bandeau : '+(c&&c.bd));
ok(c&&/Retirable\s*\$225\s*chaque jour/.test(c.ks[2])&&/Drawdown\s*\$1,950/.test(c.ks[1]),'retirable et drawdown : '+(c&&c.ks.join(' | ')));
ok(c&&c.w===320&&c.h===599,'toujours 320 × 599');
await (await p.$('.account-card[data-name="TPT-L"]')).screenshot({path:S+'shots/livetpt_carte.png'});
// la fiche
await p.evaluate(()=>openAccountPage('TPT-L'));await p.waitForTimeout(2200);
const fi=await p.evaluate(()=>{
  const pp=document.querySelector('.cpd-rt .cpd-j1'), pc=document.querySelector('#modal-hero .cpt-pc');
  const lab=[...document.querySelectorAll('#modal-hero .cpt-fh-lab')].map(x=>x.textContent).join(' | ');
  const prb=(document.querySelector('.cpd-rt .cpd-prb')||{}).textContent||'';
  const pr=(document.querySelector('.cpd-rt .cpd-pr')||{}).textContent||'';
  const vise=(document.querySelector('.cpd-rt input[aria-label="Payout visé"]')||{}).placeholder||'';
  return {pp:pp?pp.textContent.replace(/\s+/g,' ').trim():'',pc:pc?pc.textContent.replace(/\s+/g,' ').trim():'',lab:lab,prb:prb.trim(),pr:pr.replace(/\s+/g,' ').trim(),vise:vise,
    ks:[...document.querySelectorAll('#modal-hero .cpt-k')].map(k=>k.textContent.replace(/\s+/g,' ').trim())};
});
ok(/Un payout chaque jour/.test(fi.pp)&&/Drawdown restant/.test(fi.pp)&&/\$1,950/.test(fi.pp),'la plaque Payouts : la règle et le drawdown');
ok(/Si tu retires tes \$225 aujourd’hui/.test(fi.pp)&&/\$1,725 demain/.test(fi.pp),'ce qu’il resterait demain : '+(fi.pp.match(/Si tu retires[^$]*\$[\d,]+[^$]*\$[\d,]+ demain/)||[''])[0]);
ok(/La part de la firme[^$]*\$25(?![\d,])/.test(fi.pp)&&/reste dans le solde/.test(fi.pp),'la part de la firme (10 %) : $25, elle reste dans le solde');
ok(/Ton drawdown · chaque payout le grignote/.test(fi.lab)&&/Il te reste\s*\$1,950/.test(fi.pc)&&/Seuil\s*\$48,300/.test(fi.pc),'le parcours devient le drawdown : '+fi.pc);
ok(/Take Profit Trader · PRO\+/.test(fi.prb),'la règle repliée : '+fi.prb);
ok(/Profit split\s*ta part de chaque payout\s*90\/10/.test(fi.pr)&&/Buffer\s*aucun : tout le gain se retire\s*Aucun/.test(fi.pr)&&/chaque jour, dès le premier/.test(fi.pr),'la règle : '+fi.pr.slice(0,240));
ok(fi.vise==='Chaque jour','le payout visé : « '+fi.vise+' »');
ok(/Drawdown\s*\$1,950/.test(fi.ks[1]||''),'les instruments du pupitre : '+fi.ks.join(' | '));
const z=await p.$('.cpd-rt');if(z){await z.scrollIntoViewIfNeeded();await p.waitForTimeout(500);await z.screenshot({path:S+'shots/livetpt_payouts.png'})}
const h=await p.$('#modal-hero');if(h){await h.scrollIntoViewIfNeeded();await p.waitForTimeout(300);await h.screenshot({path:S+'shots/livetpt_fiche.png'})}
// la fenêtre « Signaler un payout » : 90 % proposés
await p.evaluate(()=>{signalerPayout('TPT-L')});await p.waitForTimeout(500);
const sp=await p.evaluate(()=>{const i=document.querySelector('.cpf-dlg input[data-k="split"]');return i?i.value:''});
ok(sp==='90','« Signaler un payout » propose '+sp+' %');
const pre=await p.evaluate(()=>(document.querySelector('.cpf-dlg input[data-k="montant"]')||{}).value);
ok(pre==='225','« Signaler un payout » propose ta part : $'+pre);
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(900);
const apres=await p.evaluate(()=>{const d=getUserData(),a=d.accounts['TPT-L'],r=a.funded.retraits[0],row=(d.accounting.payouts||[]).find(x=>x.id===r.cpta),E=ddEtat(a,'funded'),C=fundedCycle(a,a.funded);
  return {split:r.split,recu:row&&row.amount,room:E.room,etape:C.etape,libre:C.libre,aSplit:a.split}});
ok(apres.split===90&&apres.recu===225&&apres.aSplit===undefined,'le payout : 90 %, $'+apres.recu+' en comptabilité (pas de split forcé sur le compte)');
ok(apres.room===1725&&apres.etape==='payout'&&apres.libre===0,'retiré aujourd’hui : '+apres.room+' de drawdown maintenant… (la clôture compte à minuit)');
// l'accueil : le drawdown du live
await p.evaluate(()=>{closeAccountPage();switchView('home');if(typeof a2Filtre==='function')a2Filtre('live')});await p.waitForTimeout(1600);
const acc=await p.evaluate(()=>{const b=[...document.querySelectorAll('#acc2 .a2-ca')].find(x=>/TPT 50K live/.test(x.textContent));return b?b.textContent.replace(/\s+/g,' ').trim():''});
ok(/Drawdown\s*\$1,725/.test(acc),'l’accueil (après ta part de $225) : '+(acc.match(/Drawdown\s*\$[\d,]+/)||['absent'])[0]);

// ── 3. Créer un compte live : l'assistant, la validation en Live, l'onboarding, le nouveau compte Tradovate ──
// (remarque de l'utilisateur, 20 octobre 2026 : « rien n'a changé » — l'assistant montrait encore le PRO : trailing, buffer
// de $1,500, 80/20, « Daily (après buffer) »)
const recap=()=>p.evaluate(()=>{const r=document.querySelector('#wiz-cf .wcf-recap');return r?r.innerText.replace(/\s+/g,' ').trim():''});
await p.evaluate(()=>{addAccount();wizType('live');wcfChoisir('f','tpt');wcfChoisir('p','pro');wcfChoisir('t',25000)});
await p.waitForTimeout(500);
let rc=await recap();
ok(/Take Profit Trader · PRO\+ · \$25K/.test(rc),'l’assistant en Live : le titre dit PRO+ — '+rc.slice(0,60));
ok(/Drawdown \$1,500 · EOD/.test(rc)&&!/trailing/.test(rc),'le drawdown : EOD, pas trailing');
ok(/Buffer avant retrait aucun/.test(rc)&&/Partage 90\/10/.test(rc)&&!/80\/20/.test(rc),'aucun buffer, 90/10 (pas 80/20)');
ok(/Payout Daily dès le 1er jour \(sans buffer\) · Quotidien dès le 1er jour/.test(rc)&&!/après buffer/.test(rc),'le payout : chaque jour dès le premier');
ok(/Le compte live de Take Profit Trader \(PRO\+\) : sa règle remplace celle du PRO\. Un payout chaque jour, dès le premier ; chaque payout retiré grignote le drawdown\./.test(rc),'la phrase du compte live');
const wz=await p.evaluate(()=>({type:[...document.querySelectorAll('#wiz-type .acc-seg-b')].map(b=>b.textContent.trim()).join(' · '),
  dd:wizState.ddType,buf:wizState.buffer,br:wizState.bufRegle,regles:(wizState.regles||[]).map(r=>r.label+' '+r.value).join(' | ')}));
ok(wz.type==='Challenge · Financé · Live · Démo','le type de compte : '+wz.type);
ok(wz.dd==='eod'&&wz.buf===0&&wz.br===0&&wz.regles==='PARTAGE 90/10 | PAYOUT Daily dès le 1er jour (sans buffer)','l’état de l’assistant : '+JSON.stringify(wz));
const wiz=await p.$('#size-picker-overlay .modal');if(wiz)await wiz.screenshot({path:S+'shots/livetpt_assistant.png'});
// Financé : la règle du PRO revient ; de nouveau Live : celle du PRO+
await p.evaluate(()=>wizType('funded'));await p.waitForTimeout(300);rc=await recap();
ok(/Take Profit Trader · PRO · \$25K/.test(rc)&&/trailing/.test(rc)&&/Buffer avant retrait \$1,500/.test(rc)&&/80\/20/.test(rc)&&!/compte live/.test(rc),'en Financé : la règle du PRO');
const wf=await p.evaluate(()=>({dd:wizState.ddType,buf:wizState.buffer}));
ok(wf.dd==='trailing'&&wf.buf===1500,'l’état en Financé : '+JSON.stringify(wf));
await p.evaluate(()=>wizType('live'));await p.waitForTimeout(300);rc=await recap();
ok(/PRO\+/.test(rc)&&/EOD/.test(rc)&&/90\/10/.test(rc)&&/Buffer avant retrait aucun/.test(rc),'de nouveau Live : la règle du PRO+');
// l'étape 2 et l'étape 3 le disent
await p.evaluate(()=>{wizNext();wizNext()});await p.waitForTimeout(300);
const e2=await p.evaluate(()=>document.getElementById('wiz-ctarget-h').textContent);
ok(/se paie chaque jour, dès le premier gain/.test(e2),'l’étape de l’objectif : '+e2);
await p.evaluate(()=>wizNext());await p.waitForTimeout(300);
const e3=await p.evaluate(()=>({ph:document.getElementById('wiz-buf').placeholder,v:document.getElementById('wiz-buf').value,h:document.getElementById('wiz-regles-h').textContent}));
ok(e3.ph==='aucun'&&e3.v===''&&/PRO\+, le compte live/.test(e3.h),'l’étape des règles : '+JSON.stringify(e3));
const avantC=await p.evaluate(()=>Object.keys(getUserData().accounts));
await p.evaluate(()=>wizNext());await p.waitForTimeout(800);
const cree=await p.evaluate(av=>{const d=getUserData(),k=Object.keys(d.accounts).find(x=>av.indexOf(x)<0),a=d.accounts[k];if(!a)return null;
  const R=payoutRegle(a);
  return {k,live:!!a.live,phase:a.phase,ddType:a.ddType,buffer:a.buffer,rules:a.rules.map(r=>r.label+' '+r.value+(r.desc?' — '+r.desc:'')),
    lr:R.lr&&R.lr.nom,B:R.B,jour1:R.jour1,type:ddType(a),split:splitDefaut(a,0)}},avantC);
ok(cree&&cree.live&&cree.phase==='funded'&&cree.ddType==='eod'&&cree.buffer===undefined,'le compte créé : live, EOD, sans buffer — '+JSON.stringify(cree&&{live:cree.live,dd:cree.ddType,b:cree.buffer}));
ok(cree&&cree.rules.indexOf('PARTAGE 90/10 — part trader / part firme')>=0&&cree.rules.indexOf('PAYOUT Daily dès le 1er jour (sans buffer) — Quotidien dès le 1er jour')>=0
  &&!cree.rules.some(r=>/80\/20|après buffer|trailing/.test(r))&&cree.rules.some(r=>/^DRAWDOWN \$1,500 — perte totale tolérée · EOD$/.test(r)),'ses règles : '+(cree?cree.rules.join(' | '):''));
ok(cree&&cree.lr==='PRO+'&&cree.B===0&&cree.jour1&&cree.type==='eod'&&cree.split===90,'son cycle : PRO+, sans buffer, chaque jour, EOD, 90 %');
// un financé PRO créé par l'assistant garde la règle du PRO
const avantF=await p.evaluate(()=>Object.keys(getUserData().accounts));
await p.evaluate(()=>{addAccount();wizType('funded');wcfChoisir('f','tpt');wcfChoisir('p','pro');wcfChoisir('t',50000);wizNext();wizNext();wizNext();wizNext()});
await p.waitForTimeout(800);
const creeF=await p.evaluate(av=>{const d=getUserData(),k=Object.keys(d.accounts).find(x=>av.indexOf(x)<0),a=d.accounts[k];
  return a?{live:!!a.live,ddType:a.ddType,rules:a.rules.map(r=>r.label+' '+r.value).join(' | ')}:null},avantF);
ok(creeF&&!creeF.live&&creeF.ddType==='trailing'&&/PARTAGE 80\/20/.test(creeF.rules)&&/PAYOUT Daily \(après buffer\)/.test(creeF.rules),'un financé PRO garde la règle du PRO : '+JSON.stringify(creeF));
// valider un challenge TPT en Live : la règle du PRO+
const val=await p.evaluate(()=>{const d=getUserData();
  d.accounts['TPTV-C']={displayName:'TPT 50K éval',propFirm:'Take Profit Trader',size:50000,phase:'challenge',state:'active',drawdown:2000,ddType:'eod',
    cpf:{f:'tpt',p:'pro',t:50000,type:'eval',formule:'PRO'},rules:[],createdAt:'2026-10-01',challenge:{target:3000,days:[{date:'2026-10-02',pl:3100,status:'validated'}]},funded:{days:[]}};
  validerChallenge({nom:'TPTV-C',live:true,buffer:0,activation:0});
  const a=getUserData().accounts['TPTV-F'];return a?{live:!!a.live,ddType:a.ddType,buffer:a.buffer,rules:a.rules.map(r=>r.label+' '+r.value+(r.desc?' — '+r.desc:'')).join(' | ')}:null});
ok(val&&val.live&&val.ddType==='eod'&&val.buffer===undefined&&/PARTAGE 90\/10/.test(val.rules)&&/PAYOUT Daily dès le 1er jour/.test(val.rules)&&/· EOD/.test(val.rules)&&!/80\/20|après buffer|trailing/.test(val.rules),
  'un challenge validé en Live : la règle du PRO+ — '+(val&&val.rules));
// l'onboarding et le nouveau compte Tradovate
const ob=await p.evaluate(()=>{if(typeof obAppliquer!=='function')return null;const c={id:'x',f:'tpt',p:'pro',t:25000,ph:'live'};obAppliquer(c);
  const cf={id:'y',f:'tpt',p:'pro',t:25000,ph:'funded'};obAppliquer(cf);
  return {live:{dd:c.ddType,b:c.buffer,r:(c.regles||[]).map(r=>r.label+' '+r.value).join(' | ')},fin:{dd:cf.ddType,b:cf.buffer,r:(cf.regles||[]).map(r=>r.label+' '+r.value).join(' | ')}}});
ok(ob&&ob.live.dd==='eod'&&ob.live.b===0&&/PARTAGE 90\/10/.test(ob.live.r)&&!/80\/20/.test(ob.live.r),'l’onboarding, une carte Live : '+JSON.stringify(ob&&ob.live));
ok(ob&&ob.fin.dd==='trailing'&&ob.fin.b===1500&&/PARTAGE 80\/20/.test(ob.fin.r),'l’onboarding, une carte Financé : '+JSON.stringify(ob&&ob.fin));
const tv=await p.evaluate(()=>{if(typeof tvnReglages!=='function'||typeof TVN==='undefined')return null;const av=Object.assign({},TVN);
  Object.assign(TVN,{f:'tpt',p:'pro',t:25000,type:'live'});const R=tvnReglages();Object.keys(TVN).forEach(k=>delete TVN[k]);Object.assign(TVN,av);
  return R?{dd:R.ddType,b:R.buffer,live:R.live,jour1:R.jour1,r:(R.regles||[]).map(r=>r.label+' '+r.value).join(' | ')}:null});
ok(tv&&tv.dd==='eod'&&tv.b===0&&tv.live==='PRO+'&&tv.jour1&&/PARTAGE 90\/10/.test(tv.r),'le nouveau compte Tradovate en Live : '+JSON.stringify(tv));
// un compte live d'autrefois qui redit les règles du PRO : elles prennent celles du PRO+ (pas une règle retouchée à la main)
const mg=await p.evaluate(()=>{const d=getUserData();
  d.accounts['OLD-L']={displayName:'TPT 50K live (ancien)',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,drawdown:2000,ddType:'trailing',
    cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},funded:{days:[]},
    rules:[{label:'CLIP SIZE',value:'5',desc:'contrats max par trade',kind:'clip'},{label:'DRAWDOWN',value:'$2,000',desc:'perte totale tolérée · trailing',kind:'danger'},
      {label:'DAILY LOSS LIMIT',value:'Aucune',desc:'pas de perte max par jour',kind:'danger'},{label:'PARTAGE',value:'80/20',desc:'part trader / part firme',kind:''},
      {label:'PAYOUT',value:'Daily (après buffer)',desc:'Quotidien (après buffer)',kind:''},{label:'MA RÈGLE',value:'pas de news',desc:'',kind:''}]};
  d.accounts['OLD-L2']={displayName:'TPT 50K live (retouché)',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,drawdown:2000,ddType:'eod',
    cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},funded:{days:[]},rules:[{label:'PARTAGE',value:'85/15',desc:'négocié',kind:''}]};
  d.accounts['OLD-F']={displayName:'TPT 50K PRO',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',drawdown:2000,ddType:'trailing',
    cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},funded:{days:[]},rules:[{label:'PARTAGE',value:'80/20',desc:'part trader / part firme',kind:''},
      {label:'PAYOUT',value:'Daily (après buffer)',desc:'Quotidien (après buffer)',kind:''}]};
  const r1=prLiveReglesSuivre(d), r2=prLiveReglesSuivre(d), a=d.accounts['OLD-L'];
  return {r1,r2,dd:a.ddType,rules:a.rules.map(r=>r.label+' '+r.value+(r.desc?' — '+r.desc:'')).join(' | '),
    l2:d.accounts['OLD-L2'].rules[0].value,f:d.accounts['OLD-F'].ddType+' '+d.accounts['OLD-F'].rules.map(r=>r.value).join(' | ')}});
ok(mg.r1===true&&mg.r2===false,'le rattrapage change une fois, puis plus rien ('+mg.r1+', '+mg.r2+')');
ok(mg.dd==='eod'&&/DRAWDOWN \$2,000 — perte totale tolérée · EOD/.test(mg.rules)&&/PARTAGE 90\/10/.test(mg.rules)
  &&/PAYOUT Daily dès le 1er jour \(sans buffer\) — Quotidien dès le 1er jour/.test(mg.rules)&&/MA RÈGLE pas de news/.test(mg.rules)&&!/80\/20|après buffer|trailing/.test(mg.rules),
  'un live d’autrefois : '+mg.rules);
ok(mg.l2==='85/15','une règle retouchée à la main ne bouge pas ('+mg.l2+')');
ok(mg.f==='trailing 80/20 | Daily (après buffer)','un financé PRO ne bouge pas ('+mg.f+')');
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.join(' | '):'aucune erreur');
await fin();
