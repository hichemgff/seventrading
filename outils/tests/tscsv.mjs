// Le relevé de TopStep (TopstepX → Trades → Export) : lu à côté de celui de Tradovate, ses frais repris tels quels.
//   node tscsv.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8471,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// L'export de l'utilisateur (16 décembre 2026), tel quel.
const TS=`Id,ContractName,EnteredAt,ExitedAt,EntryPrice,ExitPrice,Fees,PnL,Size,Type,TradeDay,TradeDuration,Commissions
3438562143,MNQH7,12/16/2026 17:12:42 +01:00,12/16/2026 17:12:59 +01:00,26079.000000000,26089.250000000,2.1600,61.500000000,3,Long,12/16/2026 00:00:00 -06:00,00:00:16.4826240,1.5000
3438565019,MNQH7,12/16/2026 17:13:04 +01:00,12/16/2026 17:13:27 +01:00,26088.750000000,26093.500000000,2.1600,28.500000000,3,Long,12/16/2026 00:00:00 -06:00,00:00:22.8957640,1.5000
3438570407,MNQH7,12/16/2026 17:13:04 +01:00,12/16/2026 17:13:44 +01:00,26086.750000000,26114.750000000,2.1600,168.000000000,3,Long,12/16/2026 00:00:00 -06:00,00:00:39.8909500,1.5000
3438574027,MNQH7,12/16/2026 17:13:07 +01:00,12/16/2026 17:14:10 +01:00,26084.750000000,26121.000000000,2.1600,217.500000000,3,Long,12/16/2026 00:00:00 -06:00,00:01:03.1975100,1.5000
3438578068,MNQH7,12/16/2026 17:13:08 +01:00,12/16/2026 17:14:39 +01:00,26083.000000000,26129.000000000,2.1600,276.000000000,3,Long,12/16/2026 00:00:00 -06:00,00:01:30.5593300,1.5000
3438587882,MNQH7,12/16/2026 17:15:25 +01:00,12/16/2026 17:15:55 +01:00,26136.500000000,26120.750000000,2.1600,-94.500000000,3,Long,12/16/2026 00:00:00 -06:00,00:00:29.2057000,1.5000
3438593906,MNQH7,12/16/2026 17:15:26 +01:00,12/16/2026 17:16:35 +01:00,26134.750000000,26112.250000000,2.1600,-135.000000000,3,Long,12/16/2026 00:00:00 -06:00,00:01:08.6653080,1.5000
3438603511,MNQH7,12/16/2026 17:15:27 +01:00,12/16/2026 17:18:00 +01:00,26133.250000000,26136.500000000,2.1600,19.500000000,3,Long,12/16/2026 00:00:00 -06:00,00:02:32.5101660,1.5000
3438613825,MNQH7,12/16/2026 17:15:28 +01:00,12/16/2026 17:18:56 +01:00,26130.250000000,26150.000000000,2.1600,118.500000000,3,Long,12/16/2026 00:00:00 -06:00,00:03:28.2212040,1.5000
3438623252,MNQH7,12/16/2026 17:15:28 +01:00,12/16/2026 17:20:06 +01:00,26127.750000000,26175.250000000,2.1600,285.000000000,3,Long,12/16/2026 00:00:00 -06:00,00:04:38.1095980,1.5000
3438684088,MNQH7,12/16/2026 17:27:31 +01:00,12/16/2026 17:27:36 +01:00,26112.000000000,26117.000000000,2.1600,30.000000000,3,Long,12/16/2026 00:00:00 -06:00,00:00:05.6867560,1.5000
3438692515,MNQH7,12/16/2026 17:28:21 +01:00,12/16/2026 17:29:13 +01:00,26113.250000000,26119.750000000,2.1600,39.000000000,3,Long,12/16/2026 00:00:00 -06:00,00:00:51.9941480,1.5000
`;
const TV='symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration\n'
  +'MNQZ6,-2,0,0.25,901,902,2,21000.25,21010.25,$40.00,10/07/2026 15:31:02,10/07/2026 15:35:10,4min';
// 1. La lecture
const L=await p.evaluate(TS=>{getUserData().tvFuseau='Europe/Paris';const L=tvLire(TS);return {err:L.err,src:L.source,n:L.trades.length,rej:L.rejets.length,t:L.trades[0],
  brut:Math.round(L.trades.reduce((a,t)=>a+t.brut,0)*100)/100,tf:Math.round(L.trades.reduce((a,t)=>a+t.tf,0)*100)/100,long:L.trades.every(t=>t.sens==='L')}},TS);
ok(!L.err&&L.src==='topstep'&&L.n===12&&!L.rej,'le relevé TopStep se lit : 12 trades, aucune ligne rejetée');
ok(L.t.date==='2026-12-16'&&L.t.t0==='17:12:42'&&L.t.t1==='17:12:59'&&L.t.sec===17&&L.t.qty===3&&L.t.ent===26079&&L.t.sor===26089.25&&L.t.brut===61.5&&L.t.sym==='MNQH7'&&L.t.id==='ts-3438562143',
  'le premier trade : '+[L.t.date,L.t.t0,L.t.t1,L.t.sens,L.t.qty,L.t.ent,L.t.sor,L.t.brut].join(' '));
ok(L.long&&L.brut===1014&&L.tf===43.92,'sens Long, P&L brut $'+L.brut+', frais et commissions du fichier $'+L.tf);
const NY=await p.evaluate(TS=>{getUserData().tvFuseau='America/New_York';const t=tvLire(TS).trades[0];getUserData().tvFuseau='Europe/Paris';return t.date+' '+t.t0},TS);
ok(NY==='2026-12-16 11:12:42','relevés à l’heure de New York : l’heure ramenée à '+NY);
const SH=await p.evaluate(TS=>{const t=tvLire(TS.replace('26079.000000000,26089.250000000,2.1600,61.500000000,3,Long','26089.250000000,26079.000000000,2.1600,61.500000000,3,Short')).trades[0];return t.sens+' '+t.ent+' '+t.sor},TS);
ok(SH==='S 26089.25 26079','un Short se lit comme tel ('+SH+')');
const tv=await p.evaluate(TV=>{const L=tvLire(TV);return (L.source||'tradovate')+' '+L.trades.length+' '+L.trades[0].sens+' '+L.trades[0].brut},TV);
ok(tv==='tradovate 1 L 40','le relevé Tradovate se lit toujours ('+tv+')');
// 2. L'import sur la fiche d'un challenge
await p.evaluate(()=>{const A=getUserData().accounts;const k=Object.keys(A).find(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');openPhase('challenge');openAccountPage(k)});
await p.waitForTimeout(800);
const I=await p.evaluate(async TS=>{
  await tvFichier([new File([TS],'trades_export.csv',{type:'text/csv'})]);await new Promise(r=>setTimeout(r,300));
  const f=tvImp.fraisSeance['2026-12-16'], note=document.getElementById('tv-imp-fee-note').textContent, leg=document.getElementById('tv-imp-leg').textContent;
  window.__apercu=1;const sansTf=tvImp.neuf.every(t=>!('tf' in t)&&!('tc' in t));
  await tvImportValider();await new Promise(r=>setTimeout(r,300));
  const pd=getUserData().accounts[currentAccount][currentPhase], d=pd.days.find(x=>String(x.date).slice(0,10)==='2026-12-16');
  const T=ensureTvShape(pd).trades.filter(t=>t.date==='2026-12-16');
  return {f,note,leg,sansTf,pl:d?d.pl:null,n:T.length,tf:T.some(t=>'tf' in t)};
},TS);
await p.screenshot({path:S+'shots/tscsv_'+W+'.png'});
ok(I.f===43.92&&/relevé TopStep porte ses frais/.test(I.note)&&/dont \$1?[\d,.]+ de commissions/.test(I.note),'l’aperçu reprend les frais du fichier : $'+I.f+' — « '+I.note.slice(0,90)+'… »');
ok(/relevé TopStep/.test(I.leg),'la légende parle du relevé TopStep');
ok(I.sansTf&&!I.tf&&I.n===12,'12 trades au carnet, sans les frais du fichier écrits dedans');
ok(Math.abs(I.pl-970.08)<0.005,'la séance du 16 décembre : net $'+I.pl+' (1 014 − 43,92)');
// 3. Les textes de l'import
const tx=await p.evaluate(()=>{sjOuvrir('csv');return document.querySelector('#sj')?document.querySelector('#sj').textContent:''});
ok(/relevé Tradovate ou TopStep/.test(tx)&&/Où le trouver sur TopStep/.test(tx),'« Saisir ma séance » parle de TopStep');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
