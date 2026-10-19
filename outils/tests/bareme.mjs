// Le barème des commissions branché sur le comparateur (demande de l'utilisateur, 14 octobre 2026 : Alpha Futures, Funded
// Futures Network et Phidias n'étaient pas au barème et retombaient sur 1,30 $ par contrat, standard ou micro) :
//   - les taux standard et micro de chaque firme lus dans ses commissions (les neuf firmes de l'ancien barème gardent les
//     mêmes pour le NQ et le MNQ), contrat par contrat (« YM : $5.76 », « ZT, ZF : $3.32 », « QG ($2.52) »…) ;
//   - les noms reconnus (« Alpha », « FFN », « Top Step », « fundenext »…), une fiche sans commissions, une firme absente,
//     une commission corrigée par l'admin ;
//   - les séances déjà écrites remises d'accord (tvBaremeSuivre) : écrites aux anciens taux, elles prennent les nouveaux ;
//     retouchées à la main ou aux frais corrigés, elles ne bougent pas ; rien ne s'écrit quand rien ne change ; une
//     commission changée dans le comparateur (« jd-cpf-charge ») les fait suivre, aller et retour ;
//   - la fiche : la liste des firmes est celle du comparateur, le détail de la séance dit les taux de ses contrats, changer
//     de firme réécrit les séances ; l'import d'un CSV au barème de FFN ; la liste des firmes à saisir ; le calendrier.
//   node bareme.mjs [1440 900]   (et 390 844)
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8523+W%11,W,H,false);
const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// ─── 1. Le moteur : les commissions du comparateur ───
const M=await p.evaluate(()=>{
  const o={};
  CPF_DEPART.firmes.forEach(f=>{const B=tvFirme(f.nom);o[f.id]=B?[B.std,B.micro,B.cpf,B.nom]:null});
  const anc={};TV_BAREME.forEach(x=>{const B=tvFirme(x.nom);anc[x.nom]=[x.std,x.micro,B&&B.std,B&&B.micro,B&&B.cpf]});
  return {o,anc};
});
const ATT={alpha:[4.78,1.32],apex:[3.98,1.02],bulenox:[4.18,1.22],ffn:[4.98,1.78],fundednext:[5.76,1.9],lucid:[3.5,1],mff:[4.68,1.9],
  phidias:[4.4,1.58],tpt:[4.5,1.5],topstep:[2.8,0.74],tradeday:[5.76,1.9],tradeify:[5.76,1.82]};
Object.keys(ATT).forEach(id=>{const r=M.o[id];ok(r&&r[0]===ATT[id][0]&&r[1]===ATT[id][1]&&r[2]===id,id+' : '+(r?r[3]+' — standard $'+r[0]+', micro $'+r[1]:'non reconnue'))});
ok(Object.keys(M.anc).every(k=>{const a=M.anc[k];return a[0]===a[2]&&a[1]===a[3]&&a[4]}),'les neuf firmes de l’ancien barème : mêmes taux pour le NQ et le MNQ, lus dans le comparateur ('+Object.keys(M.anc).map(k=>k+' '+M.anc[k][4]).join(', ')+')');
const C=await p.evaluate(()=>{
  const t=(firme,sym)=>tvTauxB(tvBaremeDe({propFirm:firme}),{sym:sym,qty:1},1.30);
  return [['MFF YM (« YM : $5.76 »)',t('My Funded Futures','YMZ6'),5.76],['MFF ES',t('MFF','ESZ6'),4.68],['Tradeify CL (« CL, HO : $6.00 »)',t('Tradeify','CLX6'),6],
    ['Topstep GC (métaux)',t('Topstep','GCZ6'),3.24],['Phidias ZF (« ZF/ZT $4.02 »)',t('Phidias','ZFZ6'),4.02],['Phidias ZT',t('Phidias','ZTZ6'),4.02],
    ['Apex QM (« QM · QG : $2.52 »)',t('Apex','QMX6'),3.92],['Apex QG',t('Apex','QGX6'),2.52],['Bulenox QM (« QM ($3.92) »)',t('Bulenox','QMX6'),3.92],
    ['FFN ZN (classe « ZN (10-Year) »)',t('FFN','ZNZ6'),3.62],['Topstep ZT (« ZT (2 ans) » n’est pas un prix)',t('Topstep','ZTZ6'),1.34],
    ['Alpha NKD (« NKD : $6.32 »)',t('Alpha Futures','NKDZ6'),6.32],['Lucid QG (« MCL — QG : $2.60 »)',t('Lucid','QGX6'),2.6],
    ['TPT NQ (« Contrats Standard »)',t('Take Profit Trader','NQZ6'),4.5],['TPT MNQ (« Contrats Micro »)',t('TPT','MNQZ6'),1.5],
    ['Phidias MGC',t('Phidias','MGCZ6'),1.88],['Alpha MNQ',t('Alpha','MNQZ6'),1.32],['FFN MES',t('Funded Futures Network','MESZ6'),1.78],
    ['Apex MGC (pas de métaux : le micro)',t('Apex','MGCZ6'),1.02],['firme inconnue : le taux du carnet',t('Ma Firme','NQZ6'),1.3]];
});
C.forEach(([nom,v,att])=>ok(v===att,'contrat par contrat — '+nom+' : $'+v));
const N=await p.evaluate(()=>{
  const r=n=>{const B=tvFirme(n);return B?B.cpf+'|'+B.nom:null};
  return {alpha:r('Alpha'),alphaF:r('Alpha Futures 50K'),ffn:r('FFN'),ffnN:r('Funded Futures Network'),phi:r('Phidias'),ts:r('Top Step'),ts2:r('TopStep'),
    apex:r('Apex 50K #2'),fnx:r('fundenext'),lucid:r('Lucid Flex'),td:r('Trade Day'),tfy:r('Tradeify'),inc:r('Ma Firme'),tiret:r('—'),vide:r('')};
});
ok(N.alpha==='alpha|Alpha Futures'&&N.alphaF==='alpha|Alpha Futures'&&N.ffn==='ffn|Funded Futures Network'&&N.ffnN==='ffn|Funded Futures Network'&&N.phi==='phidias|Phidias',
  'Alpha, FFN et Phidias reconnues ('+[N.alpha,N.ffn,N.phi].join(' · ')+')');
ok(N.ts==='topstep|Topstep'&&N.ts2==='topstep|Topstep'&&N.apex==='apex|Apex Trader Funding'&&N.fnx==='fundednext|Funded Next'&&N.lucid==='lucid|Lucid Trading'
  &&N.td==='tradeday|TradeDay'&&N.tfy==='tradeify|Tradeify'&&N.inc===null&&N.tiret===null&&N.vide===null,
  'les noms d’autrefois retrouvent leur firme du comparateur (Top Step, Apex 50K #2, fundenext, Lucid Flex ; Trade Day ≠ Tradeify ; inconnue, — et vide : rien)');
// Le barème est celui des futures : une firme de forex et de CFD n'en donne jamais (« The5ers » s'y lit The5ers Futures).
const FX=await p.evaluate(()=>{
  const fx=id=>{const f=CPF_DEPART.firmes.find(x=>x.id===id);return !!f&&f.marche==='forex'};
  const r=n=>{const B=tvFirme(n);return B?(B.cpf||'')+'|'+B.nom:null};
  const noms=CPF_DEPART.firmes.filter(f=>f.marche==='forex').map(f=>f.nom).concat(['FundedNext CFD','Alpha Capital 100K','E8 Markets One','FundingPips 2 Step']);
  return {t5:r('The5ers'),t5f:r('The5ers Futures 50K'),n:noms.length,
    fx:noms.filter(n=>{const B=tvFirme(n);return B&&B.cpf&&fx(B.cpf)}),alpha:r('Alpha'),fnx:r('Funded Next')};
});
// (The5ers Futures n'a pas de commissions au comparateur : « The5ers » n'a donc pas de barème, comme The5ers Futures.)
ok(FX.t5===FX.t5f&&FX.n>=13&&!FX.fx.length&&FX.alpha==='alpha|Alpha Futures'&&FX.fnx==='fundednext|Funded Next',
  'aucune firme de forex ne donne de barème à un relevé Tradovate ('+FX.n+' noms) : « The5ers » s’y lit comme The5ers Futures ('+FX.t5+'), « Alpha » Alpha Futures, « Funded Next » Funded Next'+(FX.fx.length?' — '+FX.fx.join(', '):''));
const F=await p.evaluate(()=>{
  const cl=JSON.parse(JSON.stringify(CPF_DEPART)), avant=cpf.d, o={};
  // Une fiche de Firestore sans commissions : celles des données de départ.
  cl.firmes.find(f=>f.id==='alpha').commissions=[];cpf.d=cl;o.sans=tvFirme('Alpha Futures');
  // Une firme absente du comparateur : l'ancien barème.
  cpf.d={firmes:cl.firmes.filter(f=>f.id!=='apex'),plateformes:cl.plateformes};o.absente=tvFirme('Apex');
  // Une commission corrigée par l'admin (une fiche relue de Firestore est un objet neuf).
  const c2=JSON.parse(JSON.stringify(CPF_DEPART));c2.firmes.find(f=>f.id==='apex').commissions[0].p=4.1;cpf.d=c2;o.admin=tvFirme('Apex');
  cpf.d=avant;o.retour=tvFirme('Apex');
  return o;
});
ok(F.sans&&F.sans.std===4.78&&F.sans.micro===1.32,'une fiche du comparateur sans commissions prend celles des données de départ ($'+(F.sans&&F.sans.std)+')');
ok(F.absente&&F.absente.nom==='Apex'&&F.absente.std===3.98&&F.absente.micro===1.02&&!F.absente.cpf,'une firme absente du comparateur garde l’ancien barème');
ok(F.admin&&F.admin.std===4.1&&F.retour.std===3.98,'une commission corrigée dans l’admin s’applique ($3.98 → $'+(F.admin&&F.admin.std)+')');

// ─── 2. Les séances déjà écrites suivent le barème ───
const D=await p.evaluate(()=>{
  window.__ecrit=0;window.saveUserData=async d=>{userDataCache=d;window.__ecrit++};
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const jours=[];for(let k=14;jours.length<5;k--){const d=j(k),w=new Date(d+'T12:00:00').getDay();if(w>0&&w<6)jours.push(d)}
  const [dA,dB,dC,dD,dE]=jours;
  let n=0;const tr=(d,sym,qty,brut,h)=>({id:d+'-'+(n++),sym,qty,sens:'L',ent:21000,sor:21000+brut/qty/(sym[0]==='M'?2:20),brut,date:d,t0:h,t1:h.replace(/:(\d\d)$/,(m,s)=>':'+String((+s+30)%60).padStart(2,'0')),sec:30});
  const T=[tr(dA,'NQZ6',1,210,'15:31:00'),tr(dA,'MNQZ6',2,46,'15:40:00'),tr(dA,'MNQZ6',2,-18,'15:52:00'),
           tr(dB,'MNQZ6',3,64,'15:33:00'),tr(dC,'MNQZ6',1,25,'15:35:00'),tr(dD,'NQZ6',2,300,'15:36:00')];
  // Ce que l'ancien code a écrit : l'aller-retour à 1,30 $ (Alpha n'était pas au barème).
  const net=(L,taux)=>Math.round(L.reduce((a,t)=>a+Math.round((t.brut-Math.round(t.qty*taux(t)*100)/100)*100)/100,0)*100)/100;
  const deJ=(L,d)=>L.filter(t=>t.date===d);
  const vieux=()=>1.30, alpha=t=>t.sym[0]==='M'?1.32:4.78;
  const jour=(d,pl)=>Object.assign(emptyDay(),{date:d,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,notes:'Séance '+d});
  const al={propFirm:'Alpha Futures',size:50000,phase:'challenge',state:'active',displayName:'Alpha 50K',createdAt:jours[0],
    challenge:{target:3000,days:[jour(dA,net(deJ(T,dA),vieux)),jour(dB,net(deJ(T,dB),vieux)),jour(dC,99),jour(dD,net(deJ(T,dD),vieux)-0)],
      tv:{frais:1.30,trades:T,fraisJour:{}}},funded:{target:250,days:[]}};
  // La séance D a ses frais corrigés à la main (7 $) : son P&L est celui de la correction.
  al.challenge.tv.fraisJour[dD]=7;al.challenge.days[3].pl=Math.round((300-7)*100)/100;
  // Un Apex au NQ et au MNQ : mêmes taux qu'avant, rien ne doit s'écrire.
  const TA=[tr(dA,'NQZ6',1,120,'16:01:00'),tr(dA,'MNQZ6',4,-36,'16:10:00')];
  const ap={propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:jours[0],
    challenge:{target:3000,days:[jour(dA,net(TA,t=>t.sym[0]==='M'?1.02:3.98))],tv:{frais:1.30,trades:TA,fraisJour:{}}},funded:{target:250,days:[]}};
  // Un Tradeify au pétrole : l'ancien barème comptait le CL au taux des indices (5,76 $) ; le comparateur dit 6,00 $.
  const TT=[tr(dE,'CLX6',2,180,'15:45:00')];
  const tf={propFirm:'Tradeify',size:50000,phase:'funded',state:'active',displayName:'Tradeify 50K',createdAt:jours[0],
    challenge:{target:3000,days:[]},funded:{target:250,days:[jour(dE,net(TT,()=>5.76))],tv:{frais:1.30,trades:TT,fraisJour:{}}}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{'ALP-01-C':al,'APX-01-C':ap,'TFY-01-F':tf}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('dashboard');openPhase('challenge');
  const avant=JSON.parse(JSON.stringify(userDataCache.accounts));
  const nb=tvBaremeSuivre();
  const A=getUserData().accounts;
  const pl=(k,ph,d)=>A[k][ph].days.find(x=>x.date===d).pl;
  const o={nb,ecrit:window.__ecrit,
    a:[pl('ALP-01-C','challenge',dA),net(deJ(T,dA),alpha)],b:[pl('ALP-01-C','challenge',dB),net(deJ(T,dB),alpha)],
    c:pl('ALP-01-C','challenge',dC),d:pl('ALP-01-C','challenge',dD),stB:A['ALP-01-C'].challenge.days[1].status,
    tx:A['ALP-01-C'].challenge.tv.tx,apTx:A['APX-01-C'].challenge.tv.tx,apPl:[pl('APX-01-C','challenge',dA),avant['APX-01-C'].challenge.days[0].pl],
    tf:[pl('TFY-01-F','funded',dE),net(TT,()=>6)],tfTx:A['TFY-01-F'].funded.tv.tx};
  window.__j={dA,dB,dC,dD,dE};
  o.nb2=tvBaremeSuivre();o.ecrit2=window.__ecrit;
  return o;
});
ok(D.nb===3&&D.a[0]===D.a[1]&&D.b[0]===D.b[1],'Alpha : les séances écrites à 1,30 $ prennent les vrais taux ('+D.a.join(' = ')+' ; '+D.b.join(' = ')+')');
ok(D.c===99,'une séance retouchée à la main ne bouge pas ('+D.c+' $)');
ok(D.d===293,'une séance aux frais corrigés ne bouge pas ('+D.d+' $)');
ok(D.tx&&D.tx.NQ===4.78&&D.tx.MNQ===1.32,'le carnet retient les taux qui ont écrit ses séances ('+JSON.stringify(D.tx)+')');
ok(D.apTx===undefined&&D.apPl[0]===D.apPl[1],'Apex au NQ et au MNQ : rien ne change, rien ne s’écrit dans son carnet');
ok(D.tf[0]===D.tf[1]&&D.tfTx&&D.tfTx.CL===6,'Tradeify : le pétrole au taux du comparateur ($6.00 et non $5.76 : '+D.tf.join(' = ')+')');
ok(D.ecrit===1&&D.nb2===0&&D.ecrit2===1,'une seule écriture, et rien la seconde fois ('+D.ecrit+' puis '+D.ecrit2+')');
// Une commission changée dans le comparateur : la séance suit, et revient quand elle revient.
const R=await p.evaluate(()=>{
  const {dA}=window.__j, A=()=>getUserData().accounts['ALP-01-C'].challenge;
  const net=(taux)=>{const L=A().tv.trades.filter(t=>t.date===dA);return Math.round(L.reduce((a,t)=>a+Math.round((t.brut-Math.round(t.qty*taux(t)*100)/100)*100)/100,0)*100)/100};
  const c2=JSON.parse(JSON.stringify(CPF_DEPART));c2.firmes.find(f=>f.id==='alpha').commissions[0].p=5;cpf.d=c2;
  document.dispatchEvent(new CustomEvent('jd-cpf-charge'));
  const aller=[A().days[0].pl,net(t=>t.sym[0]==='M'?1.32:5)], txA=A().tv.tx.NQ, autreB=A().days[1].pl;
  cpf.d=null;document.dispatchEvent(new CustomEvent('jd-cpf-charge'));
  return {aller,txA,retour:[A().days[0].pl,net(t=>t.sym[0]==='M'?1.32:4.78)],txR:A().tv.tx.NQ,autreB,B:A().days[1].pl};
});
ok(R.aller[0]===R.aller[1]&&R.txA===5&&R.autreB===R.B,'l’admin passe le NQ d’Alpha à $5.00 : la séance au NQ suit ('+R.aller.join(' = ')+'), celle au MNQ seul ne bouge pas');
ok(R.retour[0]===R.retour[1]&&R.txR===4.78,'et revient quand la commission revient ('+R.retour.join(' = ')+')');
// Le chemin de la production : la lecture du comparateur dans Firestore (simulé) émet « jd-cpf-charge », qui remet d'accord.
const P=await p.evaluate(async()=>{
  const {dB}=window.__j, pd=getUserData().accounts['ALP-01-C'].challenge, d=pd.days.find(x=>x.date===dB);
  const L=pd.tv.trades.filter(t=>t.date===dB), net=r=>Math.round(L.reduce((a,t)=>a+Math.round((t.brut-Math.round(t.qty*r*100)/100)*100)/100,0)*100)/100;
  d.pl=net(1.30);delete pd.tv.tx;                       // comme avant le branchement
  window.fbDb={};window.fbFns={collection:()=>null,getDocs:async()=>({forEach:cb=>CPF_DEPART.firmes.forEach(f=>cb({id:f.id,data:()=>JSON.parse(JSON.stringify(f))}))})};
  const av=d.pl;await cpfCharger(true);
  const o={av,ap:d.pl,att:net(1.32),src:cpf.src,lu:cpf.lu,tx:pd.tv.tx&&pd.tv.tx.MNQ};
  delete window.fbFns;delete window.fbDb;cpf.d=null;cpf.src='depart';
  return o;
});
ok(P.src==='firestore'&&P.lu&&P.av!==P.ap&&P.ap===P.att&&P.tx===1.32,'la lecture du comparateur (Firestore) remet la séance d’accord ('+P.av+' → '+P.ap+' $)');

// ─── 3. La fiche : la liste des firmes, les taux de la séance, changer de firme ───
await p.evaluate(()=>{openAccountPage('ALP-01-C')});await p.waitForTimeout(900);
const Fi=await p.evaluate(()=>{const s=document.getElementById('modal-propfirm');
  return {v:s.value,opts:[...s.options].map(o=>o.textContent),hors:[...s.options].some(o=>/hors barème/.test(o.textContent))}});
ok(Fi.v==='Alpha Futures'&&!Fi.hors&&['Alpha Futures','Funded Futures Network','Phidias','Topstep','Apex Trader Funding'].every(n=>Fi.opts.includes(n)),
  'la liste des firmes de la fiche est celle du comparateur ('+Fi.opts.length+' : '+Fi.opts.slice(1).join(', ')+')');
await p.evaluate(()=>{const {dA}=window.__j;const i=getUserData().accounts['ALP-01-C'].challenge.days.findIndex(d=>d.date===dA);
  jourPlis[jourCle+':'+i]=true;tvJourPlis['ALP-01-C|challenge|j'+i]=true;renderDays()});
await p.waitForTimeout(900);
const Tx=await p.evaluate(()=>{const e=document.querySelector('.tvj.on .tvj-f');if(!e)return null;e.scrollIntoView({block:'center'});
  return {t:e.querySelector('span').textContent,frais:e.querySelector('input').value}});
// NQ 1 × 4,78 + MNQ 4 × 1,32 = 10,06 $
ok(Tx&&/\$1\.32 le MNQ/.test(Tx.t)&&/\$4\.78 le NQ/.test(Tx.t)&&/Alpha Futures/.test(Tx.t)&&Tx.frais==='10.06','le détail de la séance dit les taux de ses contrats et ses frais ('+(Tx&&Tx.t)+' · $'+(Tx&&Tx.frais)+')');
await p.waitForTimeout(300);await p.screenshot({path:S+'shots/bareme_seance_'+W+'.png'});
const Ch=await p.evaluate(async()=>{const s=document.getElementById('modal-propfirm');s.value='Phidias';s.dispatchEvent(new Event('change'));
  await new Promise(r=>setTimeout(r,500));const {dA}=window.__j, A=getUserData().accounts['ALP-01-C'];
  const L=A.challenge.tv.trades.filter(t=>t.date===dA), att=Math.round(L.reduce((a,t)=>a+Math.round((t.brut-Math.round(t.qty*(t.sym[0]==='M'?1.58:4.4)*100)/100)*100)/100,0)*100)/100;
  return {firme:A.propFirm,pl:A.challenge.days.find(d=>d.date===dA).pl,att,tx:A.challenge.tv.tx}});
ok(Ch.firme==='Phidias'&&Ch.pl===Ch.att&&Ch.tx.NQ===4.4&&Ch.tx.MNQ===1.58,'passer le compte chez Phidias réécrit ses séances à ses taux ('+Ch.pl+' = '+Ch.att+')');

// ─── 4. L'import d'un CSV au barème de FFN ───
const I=await p.evaluate(async()=>{
  const A=getUserData().accounts;
  A['FFN-01-C']={propFirm:'Funded Futures Network',size:50000,phase:'challenge',state:'active',displayName:'FFN 50K',createdAt:'2026-10-01',
    challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
  closeAccountPage();openAccountPage('FFN-01-C');await new Promise(r=>setTimeout(r,500));
  const csv=['symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration',
    'MNQZ6,-2,0,0.25,931,932,2,21000.25,21010.25,$40.00,10/09/2026 15:31:02,10/09/2026 15:35:10,4min',
    'NQZ6,-2,0,0.25,934,933,1,21020.00,21030.00,$200.00,10/09/2026 15:50:00,10/09/2026 15:52:00,2min'].join('\n');
  await tvFichier([new File([csv],'ffn.csv')]);await new Promise(r=>setTimeout(r,400));
  const note=document.getElementById('tv-imp-fee-note').textContent, auto=tvImp.fraisSeance['2026-10-09'];
  await tvImportValider();await new Promise(r=>setTimeout(r,300));
  const pd=getUserData().accounts['FFN-01-C'].challenge, d=pd.days.find(x=>String(x.date).slice(0,10)==='2026-10-09');
  return {note,auto,pl:d&&d.pl,tx:pd.tv.tx};
});
// MNQ 2 × 1,78 + NQ 1 × 4,98 = 8,54 $ ; 240 − 8,54 = 231,46 $
ok(/Funded Futures Network/.test(I.note)&&/\$4\.98 le NQ/.test(I.note)&&/\$1\.78 le MNQ/.test(I.note)&&I.auto===8.54,'l’aperçu de l’import compte les frais au barème de FFN ($'+I.auto+' — « '+I.note.slice(0,150)+'… »)');
ok(I.pl===231.46&&I.tx&&I.tx.NQ===4.98&&I.tx.MNQ===1.78,'la séance importée prend ce net ('+I.pl+' $) et le carnet retient ses taux');

// ─── 5. La liste des firmes à saisir, le calendrier ───
const L=await p.evaluate(()=>{tvListeFirmes();tvListeFirmes();return [...document.querySelectorAll('#propfirm-list option')].map(o=>o.value)});
ok(['Alpha Futures','Funded Futures Network','Phidias'].every(n=>L.filter(x=>x===n).length===1)&&L.includes('Top Step')&&!L.includes('Topstep')&&L.includes('Apex')&&!L.includes('Apex Trader Funding'),
  'la liste des firmes à saisir reçoit Alpha, FFN et Phidias une fois, sans réécrire les autres ('+L.join(', ')+')');
await p.evaluate(()=>{closeAccountPage();switchView('calendar')});await p.waitForTimeout(900);
ok(await p.evaluate(()=>!!document.querySelector('#kal .kal-j, #kal [data-iso]')),'le calendrier se dessine avec les frais du barème');
ok(!errs.length&&!dlg.length,'aucune erreur ni fenêtre native'+(errs.concat(dlg).length?' : '+errs.concat(dlg).join(' | '):''));
await fin();
