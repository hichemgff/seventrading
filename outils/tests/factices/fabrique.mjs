// Les captures d'historiques d'achats des tests (données fictives) : node factices/fabrique.mjs (depuis outils/tests).
// Un historique de commandes sombre (dix lignes, une échouée, une remboursée), des factures claires, un relevé de banque
// en français (des prop firms, un salaire, une course), une capture de téléphone (une carte par commande).
import {chromium} from 'playwright';
const OUT=process.argv[2]||new URL('.',import.meta.url).pathname;
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const page=async(html,w,h,nom,dpr)=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr||1});await p.setContent("<!doctype html><meta charset=utf-8><body style=\"margin:0\">"+html);await p.waitForTimeout(150);
  const el=await p.$('#cap');await el.screenshot({path:OUT+nom});await p.close()};
const F='font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif';
// 1. Un historique de commandes, sombre, dix lignes (une boutique de prop firm)
const lignes=[['#48213','October 3, 2026','50K Evaluation Account','Completed','$167.00'],['#48214','October 3, 2026','50K Evaluation Account','Completed','$167.00'],
 ['#48190','September 28, 2026','100K Evaluation Account','Completed','$207.00'],['#48122','September 21, 2026','Reset 50K','Completed','$80.00'],
 ['#47988','September 12, 2026','50K Evaluation Account','Completed','$35.00'],['#47901','September 5, 2026','150K Evaluation Account','Completed','$297.00'],
 ['#47855','August 30, 2026','PA Activation Fee','Completed','$85.00'],['#47710','August 18, 2026','25K Evaluation Account','Failed','$147.00'],
 ['#47702','August 18, 2026','25K Evaluation Account','Completed','$147.00'],['#47640','August 9, 2026','50K Evaluation Account','Refunded','$167.00']];
await page(`<div id="cap" style="${F};background:#0f1115;color:#e7e9ee;padding:28px 32px;width:1100px">
 <div style="display:flex;align-items:center;gap:12px;margin-bottom:22px"><div style="width:34px;height:34px;border-radius:8px;background:#ff6a00"></div><b style="font-size:20px">Apex Trader Funding</b><span style="margin-left:auto;color:#8b90a0">Member Area</span></div>
 <h2 style="margin:0 0 16px;font-size:22px">Orders</h2>
 <table style="width:100%;border-collapse:collapse;font-size:15px"><tr style="color:#8b90a0;text-align:left"><th style="padding:10px">Order</th><th>Date</th><th>Product</th><th>Status</th><th>Total</th><th></th></tr>
 ${lignes.map(l=>`<tr style="border-top:1px solid #23262f"><td style="padding:12px 10px;color:#7aa2ff">${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td><td>${l[3]}</td><td>${l[4]} for 1 item</td><td style="color:#7aa2ff">View</td></tr>`).join('')}
 </table></div>`,1200,900,'historique-sombre.png');
// 2. Un historique de factures, clair (portail de facturation)
const f2=[['Oct 6, 2026','$129.00','Paid','Select Flex 50K'],['Sep 29, 2026','$129.00','Paid','Select Flex 50K'],['Sep 22, 2026','$99.00','Paid','Select Daily 25K'],
 ['Sep 15, 2026','$129.00','Paid','Select Flex 50K'],['Sep 2, 2026','$245.00','Paid','Select Flex 100K'],['Aug 26, 2026','$129.00','Paid','Select Flex 50K'],
 ['Aug 19, 2026','$99.00','Void','Select Daily 25K'],['Aug 12, 2026','$129.00','Paid','Select Flex 50K']];
await page(`<div id="cap" style="${F};background:#fff;color:#1a1f36;padding:30px 36px;width:820px">
 <div style="font-size:14px;color:#697386;margin-bottom:4px">Tradeify</div><h2 style="margin:0 0 20px;font-size:20px">Invoice history</h2>
 ${f2.map(l=>`<div style="display:grid;grid-template-columns:130px 110px 80px 1fr;align-items:center;padding:12px 0;border-top:1px solid #e3e8ee;font-size:15px"><span>${l[0]}</span><b>${l[1]}</b><span style="background:${l[2]==='Paid'?'#d7f7c2':'#e3e8ee'};color:${l[2]==='Paid'?'#05690d':'#4f566b'};border-radius:4px;padding:2px 6px;font-size:12px;width:max-content">${l[2]}</span><span style="color:#697386">${l[3]}</span></div>`).join('')}
 </div>`,900,700,'factures-claires.png');
// 3. Un relevé de banque en français
const r3=[['03/10/2026','PRLV CARTE APEX TRADER FUNDING','-167,00 €'],['01/10/2026','CARTE TOPSTEP LLC CHICAGO','-49,00 €'],['29/09/2026','VIR SALAIRE','+2 450,00 €'],
 ['27/09/2026','CARTE MYFUNDEDFUTURES','-77,50 €'],['22/09/2026','CARTE LUCID TRADING','-120,00 €'],['18/09/2026','CARTE CARREFOUR','-64,12 €'],
 ['15/09/2026','CARTE BULENOX','-95,00 €'],['09/09/2026','CARTE APEX TRADER FUNDING','-35,00 €']];
await page(`<div id="cap" style="${F};background:#f4f5f7;color:#222;padding:24px;width:760px">
 <h3 style="margin:0 0 14px">Mes opérations — Compte courant</h3>
 ${r3.map(l=>`<div style="display:flex;gap:18px;padding:11px 14px;background:#fff;border-bottom:1px solid #e5e7eb;font-size:14px"><span style="width:90px;color:#555">${l[0]}</span><span style="flex:1">${l[1]}</span><b style="color:${l[2][0]==='-'?'#b00020':'#0a7d32'}">${l[2]}</b></div>`).join('')}
 </div>`,820,620,'releve-banque.png');
// 4. Une capture de téléphone : une carte par commande (lecture verticale)
const c4=[['Order #3301','Oct 2, 2026','Rapid 50K','$77.50'],['Order #3298','Sep 30, 2026','Rapid 50K','$77.50'],['Order #3255','Sep 24, 2026','Pro 100K','$137.00'],['Order #3210','Sep 17, 2026','Rapid 25K','$57.50']];
await page(`<div id="cap" style="${F};background:#000;color:#fff;padding:18px;width:360px">
 <div style="font-size:13px;color:#9aa;margin-bottom:8px">My Funded Futures</div><h2 style="margin:0 0 14px;font-size:22px">Purchases</h2>
 ${c4.map(l=>`<div style="background:#1c1c1e;border-radius:14px;padding:14px 16px;margin-bottom:10px"><div style="display:flex;justify-content:space-between"><b>${l[0]}</b><b>${l[3]}</b></div><div style="color:#9aa;font-size:14px;margin-top:4px">${l[1]} · ${l[2]}</div></div>`).join('')}
 </div>`,390,844,'telephone-cartes.png',3);
await b.close();
console.log('ok');
