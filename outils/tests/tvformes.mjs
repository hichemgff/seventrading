// Le relevé Tradovate sous toutes ses formes : en-têtes lisibles (« P&L »,
// « Buy Price »), heure sur 12 (PM), point-virgule et virgule décimale
// (Excel), tabulations, BOM, dates ISO. Chaque forme doit donner les mêmes trades.
//   node tvformes.mjs
import {ouvrir} from './base.mjs';
const {p,errs,fin}=await ouvrir(8420,1440,900,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const formes={
  'export Performance':'symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration\nMNQZ6,-2,0,0.25,901,902,2,21000.25,21010.25,$40.00,10/07/2026 15:31:02,10/07/2026 15:35:10,4min\nMNQZ6,-2,0,0.25,904,903,1,21020.00,21030.00,"$(1,040.00)",10/07/2026 15:50:00,10/07/2026 15:42:00,8min',
  'en-têtes du tableau, heure PM':'Symbol,Qty,Buy Price,Sell Price,P&L,Bought Timestamp,Sold Timestamp,Duration\nMNQZ6,2,"21,000.25","21,010.25",$40.00,10/07/2026 03:31:02 PM,10/07/2026 03:35:10 PM,4min\nMNQZ6,1,"21,020.00","21,030.00",-$1040.00,10/07/2026 03:50:00 PM,10/07/2026 03:42:00 PM,8min',
  'Excel FR (point-virgule, virgule décimale)':'﻿symbol;qty;buyPrice;sellPrice;pnl;boughtTimestamp;soldTimestamp\nMNQZ6;2;21000,25;21010,25;40,00 $;10/07/2026 15:31:02;10/07/2026 15:35:10\nMNQZ6;1;21 020,00;21 030,00;-1 040,00 $;10/07/2026 15:50:00;10/07/2026 15:42:00',
  'tabulations, dates ISO':'Account Performance\n\nsymbol\tqty\tbuy_price\tsell_price\tP/L\tbought_timestamp\tsold_timestamp\nMNQZ6\t2\t21000.25\t21010.25\t40\t2026-10-07 15:31:02\t2026-10-07 15:35:10\nMNQZ6\t1\t21020\t21030\t-1040\t2026-10-07T15:50:00\t2026-10-07T15:42:00'
};
const res=await p.evaluate(F=>Object.fromEntries(Object.entries(F).map(([k,t])=>{const L=tvLire(t);return [k,L.err||L.trades.map(x=>[x.date,x.t0,x.t1,x.sens,x.qty,x.ent,x.sor,x.brut].join(' ')).join(' / ')]})),formes);
const ref='2026-10-07 15:31:02 15:35:10 L 2 21000.25 21010.25 40 / 2026-10-07 15:42:00 15:50:00 S 1 21030 21020 -1040';
for(const [k,v] of Object.entries(res))ok(v===ref,k+(v===ref?'':' → '+v));
const e=await p.evaluate(()=>tvLire('Date;Montant\n01/01/2026;12').err);
ok(/Première ligne lue : « Date;Montant »/.test(e),'fichier étranger : le message montre la première ligne lue');
const v=await p.evaluate(()=>[tvLire('undefined').err,tvLire('').err]);
ok(/vide : Tradovate n’y a écrit que « undefined »/.test(v[0])&&/^Le fichier est vide\./.test(v[1]),'export raté de Tradovate (« undefined ») : dit tel quel');
ok(!errs.length,'aucune erreur '+errs.slice(0,2).join(' ; '));
await fin();
