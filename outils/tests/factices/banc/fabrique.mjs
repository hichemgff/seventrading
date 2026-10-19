// Le banc d'essai de la lecture des captures (comptabilité → Importer) : vingt-sept captures réalistes, données fictives, et ce
// qu'on doit y lire (attendu.json). Depuis outils/tests : node factices/banc/fabrique.mjs [lettres…] (seulement celles-là :
// node factices/banc/fabrique.mjs W X Y Z AA ; les autres gardent leur image et leur attendu)
// A-O : des pages telles qu'on les capture (boutiques des prop firms, factures, Revolut, PayPal, Gmail, une banque, un
// téléphone, WhatsApp) ; P-T : la même page d'Apex photographiée, minuscule, recompressée, ClearType, dans tout l'écran.
import {chromium} from 'playwright';
import fs from 'node:fs';
const OUT=new URL('./',import.meta.url).pathname;fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const SEUL=process.argv.slice(2), garde=nom=>!SEUL.length||SEUL.some(l=>nom.startsWith(l+'-'));
const ATT=SEUL.length?JSON.parse(fs.readFileSync(OUT+'attendu.json','utf8')):{};
// html → capture ; jpeg : {q, k (échelle)} pour une image recompressée (WhatsApp, messagerie)
async function cap(nom,html,{w=1280,h=900,dpr=1,jpeg=null,att}){
  if(!garde(nom))return;
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr});
  await p.setContent('<!doctype html><meta charset=utf-8><body style="margin:0">'+html);await p.waitForTimeout(200);
  const el=await p.$('#cap');let buf=await el.screenshot();
  if(jpeg){
    buf=Buffer.from(await p.evaluate(async({b64,q,k})=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
      const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
      const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',q));return Array.from(new Uint8Array(await bl.arrayBuffer()))},{b64:buf.toString('base64'),q:jpeg.q,k:jpeg.k||1}));
  }
  fs.writeFileSync(OUT+nom,buf);ATT[nom]=att;await p.close();
}
const INTER="font-family:Inter,system-ui,sans-serif", ARIAL="font-family:'Liberation Sans',Arial,sans-serif", DEJA="font-family:'DejaVu Sans',Verdana,sans-serif", CARL="font-family:Carlito,Calibri,sans-serif";
const A=(d,m,f,x)=>Object.assign({d,m,f},x||{});

// A. Apex, WooCommerce « Mon compte → Commandes », clair, 1x
{const L=[['#5123457','October 3, 2026','Completed','$167.00 for 1 item'],['#5123102','October 3, 2026','Completed','$334.00 for 2 items'],['#5119876','September 28, 2026','Completed','$207.00 for 1 item'],
  ['#5118003','September 21, 2026','Completed','$80.00 for 1 item'],['#5110450','September 12, 2026','Refunded','$167.00 for 1 item'],['#5104211','September 5, 2026','Completed','$297.00 for 1 item'],
  ['#5101998','August 30, 2026','Failed','$85.00 for 1 item'],['#5101990','August 30, 2026','Completed','$85.00 for 1 item']];
await cap('A-apex-woo-clair.png',`<div id="cap" style="${ARIAL};background:#fff;color:#333;width:1180px;padding:0 0 30px">
 <div style="background:#111;color:#fff;padding:18px 40px;display:flex;align-items:center;gap:30px"><b style="font-size:22px;letter-spacing:1px">APEX TRADER FUNDING</b><span style="margin-left:auto;font-size:14px">Evaluations · Rules · FAQ · Member Area</span></div>
 <div style="display:flex;gap:40px;padding:30px 40px"><ul style="list-style:none;padding:0;margin:0;width:200px;font-size:15px;line-height:2.4;border-right:1px solid #eee">
 <li>Dashboard</li><li style="font-weight:bold">Orders</li><li>Downloads</li><li>Addresses</li><li>Payment methods</li><li>Account details</li><li>Log out</li></ul>
 <div style="flex:1"><table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="text-align:left;border-bottom:2px solid #ddd"><th style="padding:10px 8px">Order</th><th>Date</th><th>Status</th><th>Total</th><th>Actions</th></tr></thead>
 ${L.map(l=>`<tr style="border-bottom:1px solid #eee"><td style="padding:14px 8px;color:#e8590c">${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td><td>${l[3]}</td><td><span style="background:#e8590c;color:#fff;padding:6px 12px;border-radius:3px;font-size:13px">View</span></td></tr>`).join('')}
 </table></div></div></div>`,{w:1180,att:{firme:'Apex',lignes:[A('2026-10-03',167),A('2026-10-03',334,null,{qte:2}),A('2026-09-28',207),A('2026-09-21',80),A('2026-09-05',297),A('2026-08-30',85)],ecartees:2}})}

// B. Apex, la même page en sombre, petite police, 1x
{const L=[['#5123457','Oct 3, 2026','Completed','$167.00'],['#5119876','Sep 28, 2026','Completed','$207.00'],['#5118003','Sep 21, 2026','Completed','$80.00'],['#5104211','Sep 5, 2026','Completed','$297.00'],['#5101990','Aug 30, 2026','Completed','$85.00'],['#5098112','Aug 22, 2026','Cancelled','$167.00'],['#5093007','Aug 14, 2026','Completed','$147.00']];
await cap('B-apex-sombre-1x.png',`<div id="cap" style="${INTER};background:#0b0e14;color:#d1d5db;width:1000px;padding:22px 26px">
 <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px"><div style="width:26px;height:26px;border-radius:6px;background:#f97316"></div><b style="font-size:15px;color:#fff">Apex Trader Funding</b><span style="margin-left:auto;font-size:12px;color:#6b7280">Billing</span></div>
 <div style="font-size:11px;color:#6b7280;display:grid;grid-template-columns:110px 130px 1fr 120px 100px;padding:8px 10px;text-transform:uppercase;letter-spacing:.06em"><span>Order</span><span>Date</span><span>Product</span><span>Status</span><span>Total</span></div>
 ${L.map(l=>`<div style="display:grid;grid-template-columns:110px 130px 1fr 120px 100px;padding:10px;border-top:1px solid #1f2430;font-size:12.5px;align-items:center"><span style="color:#9ca3af">${l[0]}</span><span>${l[1]}</span><span style="color:#e5e7eb">50K Full Evaluation</span><span><span style="background:${l[2]==='Completed'?'rgba(34,197,94,.14)':'rgba(239,68,68,.14)'};color:${l[2]==='Completed'?'#4ade80':'#f87171'};padding:2px 8px;border-radius:99px;font-size:11px">${l[2]}</span></span><b style="color:#fff">${l[3]}</b></div>`).join('')}
 </div>`,{w:1000,att:{firme:'Apex',lignes:[A('2026-10-03',167),A('2026-09-28',207),A('2026-09-21',80),A('2026-09-05',297),A('2026-08-30',85),A('2026-08-14',147)],ecartees:1}})}

// C. Topstep, factures, clair, rétina
{const L=[['Oct 1, 2026','Trading Combine® $50K — Monthly','$49.00','Paid'],['Sep 1, 2026','Trading Combine® $50K — Monthly','$49.00','Paid'],['Aug 27, 2026','Trading Combine® $100K — Monthly','$99.00','Refunded'],
  ['Aug 1, 2026','Trading Combine® $50K — Monthly','$49.00','Paid'],['Jul 18, 2026','Express Funded Account activation','$149.00','Paid'],['Jul 1, 2026','Trading Combine® $50K — Monthly','$49.00','Paid']];
await cap('C-topstep-factures.png',`<div id="cap" style="${INTER};background:#f7f8fa;color:#111827;width:900px;padding:28px">
 <div style="font-size:13px;color:#6b7280">TOPSTEP · Account settings</div><h2 style="margin:4px 0 18px;font-size:22px">Billing history</h2>
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
 <div style="display:grid;grid-template-columns:120px 1fr 100px 100px 90px;padding:12px 18px;font-size:12px;color:#6b7280;background:#f9fafb"><span>Date</span><span>Description</span><span>Amount</span><span>Status</span><span></span></div>
 ${L.map(l=>`<div style="display:grid;grid-template-columns:120px 1fr 100px 100px 90px;padding:14px 18px;border-top:1px solid #f0f1f3;font-size:14px;align-items:center"><span>${l[0]}</span><span style="color:#374151">${l[1]}</span><span>${l[2]}</span><span style="color:${l[3]==='Paid'?'#15803d':'#b91c1c'}">${l[3]}</span><span style="color:#2563eb;font-size:13px">Invoice ↓</span></div>`).join('')}
 </div></div>`,{w:900,dpr:2,att:{firme:'Topstep',lignes:[A('2026-10-01',49),A('2026-09-01',49),A('2026-08-01',49),A('2026-07-18',149,null,{type:'activation'}),A('2026-07-01',49)],ecartees:1}})}

// D. Lucid, sombre, rétina, montants sans symbole sous « Amount (USD) », dates US
{const L=[['10/02/2026','LucidFlex 50K','130.00','Paid'],['09/26/2026','LucidFlex 50K','130.00','Paid'],['09/19/2026','LucidPro 100K','225.00','Paid'],['09/11/2026','LucidFlex 25K','95.00','Paid'],['09/03/2026','LucidDirect 50K','390.00','Paid']];
await cap('D-lucid-sombre.png',`<div id="cap" style="${INTER};background:#09090b;color:#e4e4e7;width:860px;padding:26px">
 <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px"><b style="font-size:18px;color:#a78bfa">Lucid Trading</b><span style="margin-left:auto;font-size:13px;color:#71717a">Order history</span></div>
 <div style="display:grid;grid-template-columns:130px 1fr 140px 90px;padding:10px 14px;font-size:12px;color:#71717a;border-bottom:1px solid #27272a"><span>Date</span><span>Plan</span><span>Amount (USD)</span><span>Status</span></div>
 ${L.map(l=>`<div style="display:grid;grid-template-columns:130px 1fr 140px 90px;padding:13px 14px;font-size:14px;border-bottom:1px solid #18181b"><span style="color:#a1a1aa">${l[0]}</span><span>${l[1]}</span><span style="font-weight:600">${l[2]}</span><span style="color:#4ade80">${l[3]}</span></div>`).join('')}
 </div>`,{w:860,dpr:2,att:{firme:'Lucid',lignes:[A('2026-10-02',130),A('2026-09-26',130),A('2026-09-19',225),A('2026-09-11',95),A('2026-09-03',390)],ecartees:0}})}

// E. Take Profit Trader, commandes, dates ISO avec l'heure
{const L=[['2026-10-04 14:22','50K Test','$170.00','Complete'],['2026-09-29 09:05','50K Test','$170.00','Complete'],['2026-09-20 18:40','PRO Activation','$130.00','Complete'],['2026-09-12 11:17','100K Test','$330.00','Complete'],['2026-09-02 08:59','25K Test','$150.00','Declined']];
await cap('E-tpt-commandes.png',`<div id="cap" style="${DEJA};background:#fff;color:#222;width:940px;padding:24px 30px">
 <h3 style="margin:0 0 4px;font-size:18px">Take Profit Trader</h3><div style="color:#888;font-size:13px;margin-bottom:16px">My Orders</div>
 <table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr style="background:#f3f4f6;text-align:left"><th style="padding:9px">Placed</th><th>Product</th><th>Price</th><th>Status</th></tr>
 ${L.map(l=>`<tr style="border-bottom:1px solid #eee"><td style="padding:11px 9px">${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td><td>${l[3]}</td></tr>`).join('')}</table></div>`,
 {w:940,att:{firme:'Take Profit',lignes:[A('2026-10-04',170),A('2026-09-29',170),A('2026-09-20',130,null,{type:'activation'}),A('2026-09-12',330)],ecartees:1}})}

// F. Revolut sur iPhone, sombre : des en-têtes de jour, sans année, plusieurs lignes par jour, deux devises
{const J=[['Aujourd’hui',[['Apex Trader Funding','14:32','−153,20 €','−167,00 $'],['Uber','09:12','−12,40 €','']]],['Hier',[['Topstep','21:05','−44,95 €','−49,00 $']]],
  ['3 octobre',[['Apex Trader Funding','18:44','−153,20 €','−167,00 $'],['Carrefour City','12:01','−23,18 €',''],['Lucid Trading','10:20','−119,25 €','−130,00 $']]],['28 septembre',[['Salaire','08:00','+2 450,00 €','']]]];
await cap('F-revolut-ios-sombre.png',`<div id="cap" style="${INTER};background:#000;color:#fff;width:390px;padding:0 0 20px">
 <div style="display:flex;justify-content:space-between;padding:14px 26px 8px;font-size:15px;font-weight:600"><span>9:41</span><span>●●● ▮</span></div>
 <div style="padding:6px 18px 12px;font-size:28px;font-weight:700">Transactions</div>
 ${J.map(j=>`<div style="padding:14px 18px 6px;font-size:15px;color:#8e8e93;font-weight:600">${j[0]}</div><div style="margin:0 12px;background:#1c1c1e;border-radius:16px">`+j[1].map(r=>`<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #2c2c2e"><div style="width:38px;height:38px;border-radius:50%;background:#3a3a3c"></div><div style="flex:1"><div style="font-size:16px">${r[0]}</div><div style="font-size:13px;color:#8e8e93">${r[1]}</div></div><div style="text-align:right"><div style="font-size:16px;color:${r[2][0]==='+'?'#30d158':'#fff'}">${r[2]}</div>${r[3]?`<div style="font-size:13px;color:#8e8e93">${r[3]}</div>`:''}</div></div>`).join('')+'</div>').join('')}
 </div>`,{w:390,h:844,dpr:3,att:{releve:true,lignes:[A('J0',167,'Apex'),A('J-1',49,'Topstep'),A('2026-10-03',167,'Apex'),A('2026-10-03',130,'Lucid')],ecartees:3}})}

// G. PayPal, activité, clair : « 3 oct. » sans année, « Aujourd'hui »
{const L=[['Aujourd’hui','Apex Trader Funding','Paiement','−167,00 $ US'],['2 oct.','Tradeify LLC','Paiement','−129,00 $ US'],['28 sept.','Spotify','Paiement','−10,99 €'],['24 sept.','My Funded Futures','Paiement','−77,50 $ US'],['17 sept.','Apex Trader Funding','Remboursement','+167,00 $ US']];
await cap('G-paypal-activite.png',`<div id="cap" style="${ARIAL};background:#fff;color:#2c2e2f;width:820px;padding:24px 30px">
 <div style="font-size:24px;font-weight:bold;margin-bottom:16px">Activité</div>
 ${L.map(l=>`<div style="display:flex;align-items:center;gap:18px;padding:15px 4px;border-bottom:1px solid #e6e6e6"><div style="width:64px;text-align:center;font-size:13px;color:#6c7378">${l[0].replace(' ','<br>')}</div><div style="flex:1"><div style="font-size:16px;font-weight:bold">${l[1]}</div><div style="font-size:13px;color:#6c7378">${l[2]}</div></div><div style="font-size:16px;font-weight:bold">${l[3]}</div></div>`).join('')}
 </div>`,{w:820,dpr:2,att:{releve:true,lignes:[A('J0',167,'Apex'),A('2026-10-02',129,'Tradeify'),A('2026-09-24',77.5,'My Funded')],ecartees:2}})}

// H. Gmail, la liste des reçus (bureau), clair
{const L=[['Tradeify','Your receipt from Tradeify #2381-4402','Amount paid $129.00 — Date paid Oct 6, 2026 — Select Flex 50K','Oct 6'],['Topstep','Your Topstep receipt','Amount paid $49.00 · Date paid Oct 1, 2026 · Trading Combine 50K','Oct 1'],
  ['LinkedIn','Vous apparaissez dans 12 recherches','Découvrez qui a consulté votre profil cette semaine','Sep 30'],['Tradeify','Your receipt from Tradeify #2377-9910','Amount paid $129.00 — Date paid Sep 29, 2026 — Select Flex 50K','Sep 29'],['Bulenox','Order #88214 confirmed','Thanks for your order. Total: $115.00 — Placed on September 24, 2026','Sep 24']];
await cap('H-gmail-recus.png',`<div id="cap" style="${ARIAL};background:#fff;color:#202124;width:1100px;padding:10px 0">
 ${L.map(l=>`<div style="display:flex;gap:14px;padding:11px 18px;border-bottom:1px solid #eceff1;font-size:14px;align-items:center"><span style="width:20px;color:#c4c7c5">☆</span><b style="width:150px">${l[0]}</b><span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${l[1]}</b> <span style="color:#5f6368">- ${l[2]}</span></span><b style="width:60px;text-align:right">${l[3]}</b></div>`).join('')}
 </div>`,{w:1100,att:{releve:true,lignes:[A('2026-10-06',129,'Tradeify'),A('2026-10-01',49,'Topstep'),A('2026-09-29',129,'Tradeify'),A('2026-09-24',115,'Bulenox')],ecartees:1}})}

// I. My Funded Futures sur téléphone, envoyé par WhatsApp (JPEG compressé, réduit)
{const c=[['Order #3301','Oct 2, 2026','Rapid 50K','$77.50','Paid'],['Order #3298','Sep 30, 2026','Rapid 50K','$77.50','Paid'],['Order #3255','Sep 24, 2026','Pro 100K','$137.00','Paid'],['Order #3210','Sep 17, 2026','Rapid 25K','$57.50','Failed'],['Order #3209','Sep 17, 2026','Rapid 25K','$57.50','Paid']];
await cap('I-mff-telephone-whatsapp.jpg',`<div id="cap" style="${INTER};background:#000;color:#fff;width:390px;padding:0 16px 24px;box-sizing:border-box">
 <div style="display:flex;justify-content:space-between;padding:14px 10px 8px;font-size:15px;font-weight:600"><span>21:07</span><span>5G ▮</span></div>
 <div style="font-size:13px;color:#9aa;margin:8px 0">myfundedfutures.com</div><h2 style="margin:0 0 14px;font-size:24px">Billing</h2>
 ${c.map(l=>`<div style="background:#1c1c1e;border-radius:14px;padding:14px 16px;margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:16px"><b>${l[0]}</b><b>${l[3]}</b></div><div style="display:flex;justify-content:space-between;color:#9aa;font-size:14px;margin-top:6px"><span>${l[1]} · ${l[2]}</span><span style="color:${l[4]==='Paid'?'#4ade80':'#f87171'}">${l[4]}</span></div></div>`).join('')}
 </div>`,{w:390,h:844,dpr:3,jpeg:{q:.55,k:.55},att:{firme:'My Funded',lignes:[A('2026-10-02',77.5),A('2026-09-30',77.5),A('2026-09-24',137),A('2026-09-17',57.5)],ecartees:1}})}

// J. Tradeify, portail de factures, réduit et recompressé
{const f2=[['Oct 6, 2026','$129.00','Paid','Select Flex 50K'],['Sep 29, 2026','$129.00','Paid','Select Flex 50K'],['Sep 22, 2026','$99.00','Paid','Select Daily 25K'],['Sep 15, 2026','$129.00','Paid','Select Flex 50K'],['Sep 2, 2026','$245.00','Paid','Select Flex 100K'],['Aug 19, 2026','$99.00','Void','Select Daily 25K']];
await cap('J-tradeify-stripe-jpeg.jpg',`<div id="cap" style="${INTER};background:#fff;color:#1a1f36;padding:30px 36px;width:820px">
 <div style="font-size:14px;color:#697386;margin-bottom:4px">Tradeify</div><h2 style="margin:0 0 20px;font-size:20px">Invoice history</h2>
 ${f2.map(l=>`<div style="display:grid;grid-template-columns:130px 110px 80px 1fr;align-items:center;padding:12px 0;border-top:1px solid #e3e8ee;font-size:15px"><span>${l[0]}</span><b>${l[1]}</b><span style="background:${l[2]==='Paid'?'#d7f7c2':'#e3e8ee'};color:${l[2]==='Paid'?'#05690d':'#4f566b'};border-radius:4px;padding:2px 6px;font-size:12px;width:max-content">${l[2]}</span><span style="color:#697386">${l[3]}</span></div>`).join('')}
 </div>`,{w:900,jpeg:{q:.5,k:.8},att:{firme:'Tradeify',lignes:[A('2026-10-06',129),A('2026-09-29',129),A('2026-09-22',99),A('2026-09-15',129),A('2026-09-02',245)],ecartees:1}})}

// K. Bulenox, WooCommerce sur téléphone : une commande en bloc, « Order: », « Date: », « Total: » sur leurs lignes
{const L=[['#88214','September 24, 2026','Completed','$115.00 for 1 item'],['#88102','September 18, 2026','Completed','$115.00 for 1 item'],['#87990','September 9, 2026','Refunded','$175.00 for 1 item'],['#87743','August 28, 2026','Completed','$175.00 for 1 item']];
await cap('K-bulenox-woo-telephone.png',`<div id="cap" style="${ARIAL};background:#fff;color:#333;width:390px;padding:16px 18px 24px;box-sizing:border-box">
 <div style="font-weight:bold;font-size:20px;margin-bottom:6px">BULENOX</div><div style="font-size:22px;margin-bottom:14px">Orders</div>
 ${L.map(l=>`<div style="border:1px solid #e5e5e5;margin-bottom:12px;font-size:15px">${[['Order',l[0]],['Date',l[1]],['Status',l[2]],['Total',l[3]],['Actions','<span style="background:#1d4ed8;color:#fff;padding:5px 10px;border-radius:3px">View</span>']].map(r=>`<div style="display:flex;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #f0f0f0"><b>${r[0]}:</b><span>${r[1]}</span></div>`).join('')}</div>`).join('')}
 </div>`,{w:390,h:844,dpr:3,att:{firme:'Bulenox',lignes:[A('2026-09-24',115),A('2026-09-18',115),A('2026-08-28',175)],ecartees:1}})}

// L. Une banque française sur le web : colonnes Débit / Crédit, montants sans signe ni symbole
{const L=[['03/10/2026','CB APEX TRADER FUND 02/10','153,20',''],['01/10/2026','CB TOPSTEP LLC CHICAGO 30/09','44,95',''],['29/09/2026','VIR SEPA SALAIRE OCTOBRE','','2 450,00'],['27/09/2026','CB MYFUNDEDFUTURES 26/09','71,10',''],['22/09/2026','CB LUCID TRADING 21/09','119,25',''],['18/09/2026','CB CARREFOUR 18/09','64,12','']];
await cap('L-banque-fr-web.png',`<div id="cap" style="${CARL};background:#fff;color:#1a1a1a;width:900px;padding:22px 26px">
 <div style="font-size:20px;color:#0b3d91;font-weight:bold;margin-bottom:4px">Compte courant n° •••• 4821</div><div style="color:#666;font-size:14px;margin-bottom:14px">Opérations du mois · en euros</div>
 <table style="width:100%;border-collapse:collapse;font-size:15px"><tr style="background:#0b3d91;color:#fff;text-align:left"><th style="padding:8px 10px">Date</th><th>Libellé</th><th style="text-align:right">Débit</th><th style="text-align:right;padding-right:10px">Crédit</th></tr>
 ${L.map(l=>`<tr style="border-bottom:1px solid #e3e3e3"><td style="padding:10px">${l[0]}</td><td>${l[1]}</td><td style="text-align:right;color:#b00020">${l[2]}</td><td style="text-align:right;padding-right:10px;color:#0a7d32">${l[3]}</td></tr>`).join('')}</table></div>`,
 {w:900,att:{releve:true,devise:'EUR',lignes:[A('2026-10-03',153.20,'Apex',{eur:true}),A('2026-10-01',44.95,'Topstep',{eur:true}),A('2026-09-27',71.10,'My Funded',{eur:true}),A('2026-09-22',119.25,'Lucid',{eur:true})],ecartees:2}})}

// M. Alpha Futures, sombre, rétina, montants entre parenthèses
{const L=[['14 Oct 2026','Zero 50K','($99.00)','Succeeded'],['07 Oct 2026','Advanced 100K','($179.00)','Succeeded'],['30 Sep 2026','Zero 50K','($99.00)','Succeeded'],['23 Sep 2026','Standard 50K','($129.00)','Succeeded']];
await cap('M-alpha-sombre.png',`<div id="cap" style="${INTER};background:#0d1117;color:#c9d1d9;width:800px;padding:24px">
 <b style="font-size:17px;color:#fff">Alpha Futures</b><div style="font-size:13px;color:#8b949e;margin:4px 0 18px">Payment history</div>
 ${L.map(l=>`<div style="display:flex;padding:13px 4px;border-top:1px solid #21262d;font-size:14px"><span style="width:130px">${l[0]}</span><span style="flex:1">${l[1]}</span><span style="width:120px">${l[2]}</span><span style="width:100px;color:#3fb950">${l[3]}</span></div>`).join('')}
 </div>`,{w:800,dpr:2,att:{firme:'Alpha',lignes:[A('2026-10-14',99),A('2026-10-07',179),A('2026-09-30',99),A('2026-09-23',129)],ecartees:0}})}

// N. Funded Next, des cartes côte à côte (deux par rangée)
{const C=[['Rapid 50K','$99.00','Oct 1, 2026','Paid'],['Rapid 50K','$99.00','Sep 24, 2026','Paid'],['Legacy 100K','$199.00','Sep 15, 2026','Paid'],['Rapid 25K','$69.00','Sep 8, 2026','Refunded']];
await cap('N-fundednext-cartes.png',`<div id="cap" style="${INTER};background:#f5f6fa;color:#111;width:900px;padding:24px">
 <b style="font-size:18px">Funded Next</b><div style="font-size:13px;color:#666;margin:2px 0 16px">Purchase history</div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${C.map(c=>`<div style="background:#fff;border-radius:14px;padding:16px 18px;border:1px solid #e6e8ef"><div style="display:flex;justify-content:space-between;font-size:16px"><b>${c[0]}</b><b>${c[1]}</b></div><div style="display:flex;justify-content:space-between;font-size:13px;color:#666;margin-top:8px"><span>${c[2]}</span><span>${c[3]}</span></div></div>`).join('')}</div>
 </div>`,{w:900,dpr:2,att:{firme:'Funded Next',lignes:[A('2026-10-01',99),A('2026-09-24',99),A('2026-09-15',199)],ecartees:1}})}

// O. Topstep, sombre, Windows (1x, DejaVu), avec la barre du navigateur et le menu de l'appli
{const L=[['10/01/2026','Trading Combine 50K','$49.00','Paid'],['09/15/2026','Reset','$49.00','Paid'],['09/01/2026','Trading Combine 50K','$49.00','Paid'],['08/22/2026','XFA activation','$149.00','Paid']];
await cap('O-topstep-sombre-windows.png',`<div id="cap" style="${DEJA};background:#1e1e1e;color:#ddd;width:1280px">
 <div style="background:#323233;padding:8px 14px;font-size:12px;color:#aaa">🔒 dashboard.topstep.com/billing &nbsp;&nbsp; ⟳ &nbsp; ☆</div>
 <div style="display:flex"><div style="width:220px;background:#121212;padding:20px;font-size:13px;line-height:2.6;color:#999">TOPSTEP<br>Dashboard<br>Trading Combine<br>Funded Accounts<br>Payouts<br><b style="color:#fff">Billing</b><br>Settings</div>
 <div style="flex:1;padding:24px 30px"><div style="font-size:20px;color:#fff;margin-bottom:14px">Billing</div>
 <div style="display:grid;grid-template-columns:120px 1fr 110px 80px;font-size:12px;color:#888;padding:8px 0;border-bottom:1px solid #333"><span>DATE</span><span>ITEM</span><span>AMOUNT</span><span>STATUS</span></div>
 ${L.map(l=>`<div style="display:grid;grid-template-columns:120px 1fr 110px 80px;font-size:13px;padding:11px 0;border-bottom:1px solid #2a2a2a"><span>${l[0]}</span><span>${l[1]}</span><span>${l[2]}</span><span style="color:#5fd068">${l[3]}</span></div>`).join('')}</div></div></div>`,
 {w:1280,att:{firme:'Topstep',lignes:[A('2026-10-01',49),A('2026-09-15',49,null,{type:'reset'}),A('2026-09-01',49),A('2026-08-22',149,null,{type:'activation'})],ecartees:0}})}

// U. Une banque française à colonnes Débit / Crédit : deux payouts (crédits), un achat et une course (débits) — le signe
//    vient de la colonne ; lu en mode Payouts (mode:'pay') : les deux payouts, convertis au taux
{const L=[['14/10/2026','VIR APEX TRADER FUNDING PAYOUT','','1 350,00'],['10/10/2026','CB APEX TRADER FUND 09/10','153,20',''],['08/10/2026','VIR RISE WORKS TOPSTEP','','2 100,00'],['05/10/2026','CB CARREFOUR 04/10','54,10','']];
await cap('U-banque-credits.png',`<div id="cap" style="${CARL};background:#fff;color:#1a1a1a;width:900px;padding:22px 26px">
 <div style="font-size:20px;color:#0b3d91;font-weight:bold;margin-bottom:4px">Compte courant n° •••• 4821</div><div style="color:#666;font-size:14px;margin-bottom:14px">Opérations · en euros</div>
 <table style="width:100%;border-collapse:collapse;font-size:15px"><tr style="background:#0b3d91;color:#fff;text-align:left"><th style="padding:8px 10px">Date</th><th>Libellé</th><th style="text-align:right">Débit</th><th style="text-align:right;padding-right:10px">Crédit</th></tr>
 ${L.map(l=>`<tr style="border-bottom:1px solid #e3e3e3"><td style="padding:10px">${l[0]}</td><td>${l[1]}</td><td style="text-align:right;color:#b00020">${l[2]}</td><td style="text-align:right;padding-right:10px;color:#0a7d32">${l[3]}</td></tr>`).join('')}</table></div>`,
 {w:900,att:{mode:'pay',releve:true,lignes:[A('2026-10-14',1350,'Apex',{eur:true}),A('2026-10-08',2100,'Topstep',{eur:true})],ecartees:2}})}
// V. Une capture qui défile, sur iPhone : quatorze opérations sous leurs jours (lue par morceaux)
{const J=[['Aujourd’hui',[['Apex Trader Funding','−167,00 $'],['Starbucks','−4,80 €']]],['Hier',[['Topstep','−49,00 $'],['Uber','−11,20 €']]],['14 octobre',[['Lucid Trading','−130,00 $'],['Amazon','−23,99 €']]],
  ['12 octobre',[['Tradeify','−129,00 $'],['Netflix','−13,49 €']]],['9 octobre',[['Apex Trader Funding','−167,00 $'],['Carrefour','−61,20 €']]],['6 octobre',[['My Funded Futures','−77,50 $'],['SNCF','−45,00 €']]],
  ['2 octobre',[['Bulenox','−115,00 $'],['Fnac','−29,90 €']]]];
await cap('V-defilante-telephone.png',`<div id="cap" style="${INTER};background:#000;color:#fff;width:390px;padding:0 0 30px">
 <div style="display:flex;justify-content:space-between;padding:14px 26px 8px;font-size:15px;font-weight:600"><span>9:41</span><span>▮</span></div>
 <div style="padding:6px 18px 12px;font-size:28px;font-weight:700">Transactions</div>
 ${J.map(j=>`<div style="padding:22px 18px 8px;font-size:15px;color:#8e8e93;font-weight:600">${j[0]}</div><div style="margin:0 12px;background:#1c1c1e;border-radius:16px">`+j[1].map(r=>`<div style="display:flex;align-items:center;gap:12px;padding:22px 14px;border-bottom:1px solid #2c2c2e"><div style="width:38px;height:38px;border-radius:50%;background:#3a3a3c"></div><div style="flex:1;font-size:16px">${r[0]}<div style="font-size:13px;color:#8e8e93;margin-top:4px">Paiement par carte</div></div><div style="font-size:16px">${r[1]}</div></div>`).join('')+'</div>').join('')}
 <div style="height:900px"></div></div>`,{w:390,h:844,dpr:3,att:{releve:true,lignes:[A('J0',167,'Apex'),A('J-1',49,'Topstep'),A('2026-10-14',130,'Lucid'),A('2026-10-12',129,'Tradeify'),A('2026-10-09',167,'Apex'),A('2026-10-06',77.5,'My Funded'),A('2026-10-02',115,'Bulenox')],ecartees:7}})}

// P-T : les captures difficiles, la même page d'Apex (7 commandes, 1 annulée)
const LA=[['#5123457','Oct 3, 2026','Completed','$167.00'],['#5119876','Sep 28, 2026','Completed','$207.00'],['#5118003','Sep 21, 2026','Completed','$80.00'],['#5104211','Sep 5, 2026','Completed','$297.00'],['#5101990','Aug 30, 2026','Completed','$85.00'],['#5098112','Aug 22, 2026','Cancelled','$167.00'],['#5093007','Aug 14, 2026','Completed','$147.00']];
const attP={firme:'Apex',lignes:[['2026-10-03',167],['2026-09-28',207],['2026-09-21',80],['2026-09-05',297],['2026-08-30',85],['2026-08-14',147]].map(([d,m])=>({d,m})),ecartees:1};
const page=(fs,fg,sec,bg)=>`<div id="cap" style="font-family:Inter,sans-serif;background:${bg};color:${fg};width:1100px;padding:22px 26px">
 <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px"><div style="width:26px;height:26px;border-radius:6px;background:#f97316"></div><b style="font-size:${fs+3}px">Apex Trader Funding</b><span style="margin-left:auto;font-size:${fs}px;color:${sec}">Billing · Orders</span></div>
 <div style="font-size:${fs-1}px;color:${sec};display:grid;grid-template-columns:110px 130px 1fr 120px 100px;padding:8px 10px;text-transform:uppercase"><span>Order</span><span>Date</span><span>Product</span><span>Status</span><span>Total</span></div>
 ${LA.map(l=>`<div style="display:grid;grid-template-columns:110px 130px 1fr 120px 100px;padding:9px 10px;border-top:1px solid ${sec}44;font-size:${fs}px"><span style="color:${sec}">${l[0]}</span><span>${l[1]}</span><span>50K Full Evaluation</span><span style="color:${l[2]==='Completed'?'#22c55e':'#ef4444'}">${l[2]}</span><b>${l[3]}</b></div>`).join('')}</div>`;
async function cap2(nom,html,o){const {w=1200,h=700,dpr=1,post}=o;
  if(!garde(nom))return;
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr});
  await p.setContent('<!doctype html><meta charset=utf-8><body style="margin:0">'+html);await p.waitForTimeout(150);
  let buf=await (await p.$('#cap')).screenshot();
  if(post)buf=Buffer.from(await p.evaluate(post,buf.toString('base64')));
  fs.writeFileSync(OUT+nom,buf);ATT[nom]=o.att||attP;await p.close();
}
// P. Une photo de l'écran au téléphone : perspective, flou, bruit, reflet, moiré, JPEG
await cap2('P-photo-ecran.jpg',page(14,'#e5e7eb','#8b93a3','#0b0e14'),{dpr:2,post:async b64=>{
  const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
  const W=1600,H=1100,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#202124';x.fillRect(0,0,W,H);
  // perspective approchée : bandes horizontales de largeur variable
  const n=220;for(let i=0;i<n;i++){const t=i/n,sy=t*im.height,sh=im.height/n+1,dy=60+t*960,dh=960/n+1,iw=1380-140*(1-t),dx=(W-iw)/2+40*(1-t);x.drawImage(im,0,sy,im.width,sh,dx,dy,iw,dh)}
  x.filter='blur(1.1px)';x.drawImage(c,0,0);x.filter='none';
  const g=x.createRadialGradient(W*.7,H*.3,10,W*.7,H*.3,700);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  const d=x.getImageData(0,0,W,H),D=d.data;for(let i=0;i<D.length;i+=4){const yy=(i/4/W)|0,m=Math.sin(yy*.9)*6,n2=(Math.random()-.5)*26;for(let k=0;k<3;k++)D[i+k]=Math.max(0,Math.min(255,D[i+k]+m+n2))}x.putImageData(d,0,0);
  const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.72));return Array.from(new Uint8Array(await bl.arrayBuffer()))}});
// Q. Texte minuscule et peu contrasté (11 px gris sur gris foncé, 1x)
await cap2('Q-minuscule-gris.png',page(11,'#a8adb7','#6b7280','#1a1d23'),{});
// R. Capture d'un écran rétina envoyée par WhatsApp : réduite à 45 %, JPEG 0,6
await cap2('R-whatsapp-bureau.jpg',page(13,'#e5e7eb','#8b93a3','#0b0e14'),{dpr:2,post:async b64=>{
  const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const k=.45,c=document.createElement('canvas');c.width=im.width*k|0;c.height=im.height*k|0;
  const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.6));return Array.from(new Uint8Array(await bl.arrayBuffer()))}});
// S. Windows et ClearType : franges colorées (rouge et bleu décalés d'un pixel), 1x, clair
await cap2('S-cleartype-clair.png',page(13,'#1f2937','#6b7280','#ffffff'),{post:async b64=>{
  const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height),D=d.data,S=new Uint8ClampedArray(D),W=c.width;for(let i=0;i<D.length;i+=4){const px=(i/4)%W;if(px>0)D[i]=S[i-4];if(px<W-1)D[i+2]=S[i+6]}
  x.putImageData(d,0,0);const bl=await new Promise(r=>c.toBlob(r,'image/png'));return Array.from(new Uint8Array(await bl.arrayBuffer()))}});
// T. Le même en clair, posé dans tout l'écran d'un portable 1x (menu, barre, encarts autour)
await cap2('T-ecran-entier.png',`<div id="cap" style="width:1440px;height:900px;background:#f3f4f6;display:flex;font-family:Inter,sans-serif"><div style="width:240px;background:#111827;color:#9ca3af;padding:24px;font-size:14px;line-height:2.4">APEX<br>Dashboard<br>Accounts<br>Payouts<br>Billing<br>Rewards<br>Help center<br>Settings</div><div style="flex:1;padding:30px"><div style="display:flex;gap:16px;margin-bottom:20px">${['Active accounts 12','Total payouts $8,450.00','Next payout in 3 days'].map(t=>`<div style="flex:1;background:#fff;border-radius:12px;padding:16px;font-size:14px;color:#374151">${t}</div>`).join('')}</div>${page(13,'#111827','#6b7280','#ffffff').replace('id="cap"','')}</div></div>`,{w:1440,h:900});

// Les applis de banque des traders (retour de l'utilisateur, 19 octobre 2026 : une capture WhatsApp lue, ses trois lignes
// toutes écartées « pas une prop firm ») : le nom du marchand sur sa propre ligne, la date dessous, le montant à côté.
// W. N26 sur téléphone, sombre, envoyé par WhatsApp : le nom, « Mastercard · 3 oct. » dessous, le montant au milieu à droite
{const L=[['Apex Trader Funding','Mastercard · 3 oct.','−153,20 €'],['Uber Eats','Mastercard · 3 oct.','−18,40 €'],['Topstep','Mastercard · 2 oct.','−44,95 €'],
  ['Lucid Trading','Mastercard · 28 sept.','−119,25 €'],['Tradeify','Mastercard · 21 sept.','−118,10 €']];
await cap('W-n26-whatsapp.jpg',`<div id="cap" style="${INTER};background:#121212;color:#fff;width:390px;padding:0 0 18px">
 <div style="display:flex;justify-content:space-between;padding:14px 24px 8px;font-size:15px;font-weight:600"><span>14:11</span><span>▮▮▮ 82 %</span></div>
 <div style="padding:8px 20px 14px;font-size:24px;font-weight:700">Transactions</div>
 ${L.map(r=>`<div style="display:flex;align-items:center;gap:14px;padding:13px 20px"><div style="width:40px;height:40px;border-radius:12px;background:#2a2a2a"></div><div style="flex:1"><div style="font-size:16px;font-weight:500">${r[0]}</div><div style="font-size:13px;color:#9a9a9a;margin-top:3px">${r[1]}</div></div><div style="font-size:16px;font-weight:600">${r[2]}</div></div>`).join('')}
 </div>`,{w:390,h:844,dpr:3,jpeg:{q:.62,k:.5},att:{releve:true,lignes:[A('2026-10-03',153.2,'Apex',{eur:true}),A('2026-10-02',44.95,'Topstep',{eur:true}),A('2026-09-28',119.25,'Lucid',{eur:true}),A('2026-09-21',118.1,'Tradeify',{eur:true})],ecartees:1}})}

// X. Une appli de banque, clair : le nom en titre, puis la date et le montant sur la ligne d'en dessous ; WhatsApp
{const L=[['Apex Trader Funding','03/10/2026','−167,00 $'],['Topstep','01/10/2026','−49,00 $'],['My Funded Futures','24/09/2026','−77,50 $'],['Bulenox','15/09/2026','−115,00 $']];
await cap('X-banque-titre-whatsapp.jpg',`<div id="cap" style="${ARIAL};background:#f2f2f7;color:#111;width:390px;padding:0 0 16px">
 <div style="padding:18px 18px 10px;font-size:22px;font-weight:bold">Opérations</div>
 ${L.map(r=>`<div style="margin:8px 14px;background:#fff;border-radius:14px;padding:12px 16px"><div style="font-size:16px;font-weight:bold;margin-bottom:6px">${r[0]}</div><div style="display:flex;justify-content:space-between;font-size:14px;color:#555"><span>${r[1]}</span><b style="color:#111;font-size:15px">${r[2]}</b></div></div>`).join('')}
 </div>`,{w:390,h:844,dpr:3,jpeg:{q:.6,k:.42},att:{releve:true,lignes:[A('2026-10-03',167,'Apex'),A('2026-10-01',49,'Topstep'),A('2026-09-24',77.5,'My Funded'),A('2026-09-15',115,'Bulenox')],ecartees:0}})}

// Y. Revolut en anglais, clair : « Oct 3, 14:32 » sous le nom, le débit en euros et le prix d'origine en dollars à droite
{const L=[['Apex Trader Funding','Oct 3, 14:32','−€153.20','−$167'],['Netflix','Oct 2, 09:12','−€13.49',''],['Topstep','Oct 1, 21:05','−€42.76','−$49'],
  ['Alpha Futures','Sep 30, 11:40','−€85.10',''],['Lucid Trading','Sep 28, 18:44','−€114.70','−$130']];
await cap('Y-revolut-clair-dates.png',`<div id="cap" style="${INTER};background:#f7f7f7;color:#191c1f;width:390px;padding:0 0 18px">
 <div style="padding:18px 18px 10px;font-size:26px;font-weight:700">Transactions</div><div style="margin:0 12px;background:#fff;border-radius:18px">
 ${L.map(r=>`<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #eee"><div style="width:38px;height:38px;border-radius:50%;background:#e9e9ef"></div><div style="flex:1"><div style="font-size:16px;font-weight:500">${r[0]}</div><div style="font-size:13px;color:#717173">${r[1]}</div></div><div style="text-align:right"><div style="font-size:16px">${r[2]}</div>${r[3]?`<div style="font-size:13px;color:#717173">${r[3]}</div>`:''}</div></div>`).join('')}
 </div></div>`,{w:390,h:844,dpr:3,att:{releve:true,lignes:[A('2026-10-03',167,'Apex'),A('2026-10-01',49,'Topstep'),A('2026-09-30',85.1,'Alpha',{eur:true}),A('2026-09-28',130,'Lucid')],ecartees:1}})}

// Z. La page « Payments » d'une firme, sombre : son nom seulement dans le logo (un dessin), des montants signés
{const L=[['Oct 3, 2026','50K Evaluation','−$167.00'],['Sep 28, 2026','100K Evaluation','−$207.00'],['Sep 21, 2026','Reset 50K','−$80.00']];
await cap('Z-firme-logo-signes.png',`<div id="cap" style="${INTER};background:#0d0f12;color:#e6e6e6;width:860px;padding:24px 28px">
 <div style="display:flex;align-items:center;gap:12px;margin-bottom:22px"><svg width="34" height="34" viewBox="0 0 34 34"><path d="M17 3 31 31H3z" fill="#f97316"/></svg><span style="margin-left:auto;font-size:13px;color:#7c818a">Member area · Payments</span></div>
 ${L.map(l=>`<div style="display:grid;grid-template-columns:150px 1fr 120px;padding:14px 10px;border-top:1px solid #1d2026;font-size:14px"><span style="color:#9aa0a8">${l[0]}</span><span>${l[1]}</span><b style="text-align:right">${l[2]}</b></div>`).join('')}
 </div>`,{w:860,att:{lignes:[A('2026-10-03',167),A('2026-09-28',207),A('2026-09-21',80)],ecartees:0}})}

// AA. Une banque française sur téléphone (libellé « CARTE 03/10/26 … » en majuscules, catégorie dessous), WhatsApp
{const L=[['CARTE 03/10/26 APEXTRADERFUNDING.COM','Loisirs','−153,20 €'],['CARTE 02/10/26 MONOPRIX PARIS 11','Alimentation','−32,65 €'],['CARTE 01/10/26 TOPSTEP LLC','Loisirs','−44,95 €'],['PRLV SEPA FREE MOBILE','Téléphone','−19,99 €'],['CARTE 26/09/26 MYFUNDEDFUT','Loisirs','−71,10 €']];
await cap('AA-bourso-telephone-whatsapp.jpg',`<div id="cap" style="${ARIAL};background:#fff;color:#1d1d1f;width:390px;padding:0 0 16px">
 <div style="padding:16px 16px 8px;font-size:20px;font-weight:bold">Mes opérations</div>
 ${L.map(r=>`<div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #ececec"><div style="flex:1;min-width:0"><div style="font-size:13.5px;font-weight:bold">${r[0]}</div><div style="font-size:12px;color:#8a8a8e;margin-top:3px">${r[1]}</div></div><div style="font-size:15px;font-weight:bold">${r[2]}</div></div>`).join('')}
 </div>`,{w:390,h:844,dpr:3,jpeg:{q:.6,k:.45},att:{releve:true,lignes:[A('2026-10-03',153.2,'Apex',{eur:true}),A('2026-10-01',44.95,'Topstep',{eur:true}),A('2026-09-26',71.1,'My Funded',{eur:true})],ecartees:2}})}
fs.writeFileSync(OUT+'attendu.json',JSON.stringify(ATT,null,1));
await b.close();console.log('ok',Object.keys(ATT).length);
