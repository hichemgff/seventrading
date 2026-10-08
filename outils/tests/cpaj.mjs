// Le centre d'ajout de la comptabilité : saisie groupée, chaque mois, tableau collé, factures (PDF, image, mail), comptes sans achat, lots du journal.
import {ouvrir,empireGros} from './base.mjs';
import {execFileSync} from 'node:child_process';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8433,W,H,false);
// Le navigateur de test n'atteint pas les CDN : on les sert par curl (pdf.js, Tesseract et ses données).
const cache={};
await p.route(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com/,r=>{
  const u=r.request().url();
  try{const b=cache[u]||(cache[u]=execFileSync('curl',['-sL','--max-time','60',u],{maxBuffer:64<<20}));
    r.fulfill({status:200,body:b,headers:{'access-control-allow-origin':'*','content-type':/\.js(\?|$)/.test(u)?'application/javascript':/\.wasm/.test(u)?'application/wasm':'application/octet-stream'}})}
  catch(e){r.abort()}
});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(1000);
const n0=await p.evaluate(()=>getUserData().accounting.expenses.length);
// Saisie rapide : 5 × Apex
await p.click('#cp-g .cp-tete button:has-text("Dépense")');await p.waitForSelector('#cpa.on');
ok(await p.evaluate(()=>!!document.querySelector('#cpa .cpa-firmes .cpa-fi')),'fenêtre ouverte, logos des firmes');
const apex=await p.evaluate(()=>cpaFirmes().find(f=>/apex/i.test(f.nom)).id);
await p.evaluate(id=>cpaChoisirFirme(id),apex);
await p.click('#cpa .cpa-chip.taille >> nth=1');
const pu=await p.evaluate(()=>+CPA.f.pu);
ok(pu>0,'prix du comparateur prérempli : '+pu);
for(let i=0;i<4;i++)await p.click('#cpa .cpa-qte button:last-child');
await p.click('#cpa .cpa-recap .cp-btn');
let lot=await p.evaluate(()=>CPA.lot.map(g=>({q:g.qte,pu:g.pu,lib:g.libelle})));
ok(lot.length===1&&lot[0].q===5&&lot[0].pu===pu,'5 × '+lot[0].lib+' dans le lot');
// Chaque mois
const tp=await p.evaluate(()=>cpaFirmes().find(f=>/topstep/i.test(f.nom)).id);
await p.evaluate(id=>{cpaChoisirFirme(id);cpaChamp('type','abonnement',1);cpaChamp('pu','49');cpaChamp('date','2026-01-15',1);cpaChamp('mois',true,1);cpaChamp('jusqua','2026-04',1)},tp);
await p.click('#cpa .cpa-recap .cp-btn');
lot=await p.evaluate(()=>CPA.lot[0]);
ok(lot.dates&&lot.dates.length===4&&lot.dates[3]==='2026-04-15','abonnement chaque mois : '+(lot.dates||[]).join(', '));
await p.screenshot({path:S+'shots/cpaj_rapide_'+W+'.png'});
// Tableau collé
await p.click('#cpa .cpa-tabs button:has-text("Coller")');
await p.fill('#cpa-tab','Date\tProp firm\tCompte\tPrix\n03/02/2026\tTradeify\t50K A\t$99,00\n04/02/2026\tLucid\t\t120\n05/02/2026\tMFFU\tRapid 50K\t77.5');
await p.click('#cpa .cpa-coller .cp-btn.cp-or');
const col=await p.evaluate(()=>CPA.lot.slice(0,3).map(g=>[g.date,g.firme,g.pu,g.compte]));
ok(col.length===3&&col[0][0]==='2026-02-03'&&col[0][2]===99&&/Tradeify/.test(col[0][1])&&/My Funded/.test(col[2][1]),'tableau collé : '+JSON.stringify(col));
// Factures : PDF, image, mail
await p.click('#cpa .cpa-tabs button:has-text("Factures")');
await p.setInputFiles('#cpa .cpa-drop input',[S+'factices/topstep.pdf',S+'factices/mail.txt']);
await p.waitForFunction(()=>!CPA.lot.some(g=>g.lecture)&&CPA.lot.some(g=>/topstep\.pdf/.test(g.source||'')),null,{timeout:60000}).catch(()=>{});
const fac=await p.evaluate(()=>CPA.lot.filter(g=>/\.(pdf|txt|png)$/.test(g.source||'')).map(g=>({s:g.source,f:g.firme,m:g.pu*g.qte,d:g.date,t:g.type,ref:g.ref,manque:g.manque})));
const pdf=fac.find(x=>/pdf/.test(x.s)), mail=fac.find(x=>/txt/.test(x.s));
ok(pdf&&pdf.f==='Topstep'&&pdf.m===49&&pdf.d==='2026-03-14'&&pdf.t==='abonnement','PDF lu : '+JSON.stringify(pdf));
ok(mail&&mail.f==='Bulenox'&&mail.m===95&&mail.d==='2026-04-21','mail lu : '+JSON.stringify(mail));
await p.setInputFiles('#cpa .cpa-drop input',[S+'factices/apex.png']);
await p.waitForFunction(()=>!CPA.lot.some(g=>g.lecture)&&CPA.lot.some(g=>/apex\.png/.test(g.source||'')),null,{timeout:120000}).catch(()=>{});
const img=await p.evaluate(()=>{const g=CPA.lot.find(g=>/apex\.png/.test(g.source||''));return g&&{f:g.firme,m:Math.round(g.pu*g.qte*100)/100,q:g.qte,d:g.date,manque:g.manque}});
ok(img&&/Apex/.test(img.f)&&img.m===137&&img.q===2&&img.d==='2026-02-05','image lue (OCR) : '+JSON.stringify(img));
await p.screenshot({path:S+'shots/cpaj_factures_'+W+'.png'});
// Comptes sans achat
await p.click('#cpa .cpa-tabs button:has-text("Depuis mes comptes")');
const nSans=await p.evaluate(()=>cpaComptesSansAchat().length);
if(nSans){await p.click('#cpa .cpa-cpt .cp-btn.cp-or');}
const dansLot=await p.evaluate(()=>CPA.lot.filter(g=>g.compteCle).length);
ok(dansLot===nSans,'comptes sans ligne d\'achat → lot : '+nSans);
// Enregistrer
const att=await p.evaluate(()=>CPA.lot.filter(g=>g.garde&&!g.lecture&&g.kind!=='pay').reduce((s,g)=>s+g.qte*(g.dates?g.dates.length:1),0));
await p.click('#cpa .cpa-go');await p.waitForTimeout(800);
const apres=await p.evaluate(()=>({n:getUserData().accounting.expenses.length,ouvert:document.getElementById('cpa').classList.contains('on'),
  lots:new Set(getUserData().accounting.expenses.filter(e=>e.lot).map(e=>e.lot)).size,factures:getUserData().vault.filter(v=>v.doc==='facture').length}));
ok(apres.n===n0+att&&!apres.ouvert,'enregistré : +'+(apres.n-n0)+' dépenses (attendu '+att+')');
ok(apres.lots>=2,'lots gardés : '+apres.lots+' · factures au coffre : '+apres.factures);
ok(await p.evaluate(()=>cpaComptesSansAchat().length)===0,'plus aucun compte sans achat');
// Journal : lot ×5 replié, dépliable, prix commun
await p.evaluate(()=>{cpPeriode('tout');cpOnglet('g','dep');cpPlus('g',0)});
const j=await p.evaluate(()=>{const h=[...document.querySelectorAll('#tbl-expenses tr.cp-lot-h')].find(t=>t.querySelector('.cp-lot-n').textContent==='×5');
  if(!h)return null;const lk=h.dataset.lot;const avant=[...document.querySelectorAll('tr[data-lotk="'+lk+'"]')].filter(t=>!t.classList.contains('cp-cache')).length;
  cpLotBasculer(lk);const apres=[...document.querySelectorAll('tr[data-lotk="'+lk+'"]')].filter(t=>!t.classList.contains('cp-cache')).length;return {lk,avant,apres}});
ok(j&&j.avant===0&&j.apres===5,'journal : lot ×5 replié puis déplié '+JSON.stringify(j));
await p.evaluate(lk=>cpLotPrix(lk,'60'),j&&j.lk);
const px=await p.evaluate(lk=>CP_LOTS[lk].map(id=>getUserData().accounting.expenses.find(e=>e.id===id).price),j&&j.lk);
ok(px.length===5&&px.every(v=>v===60),'prix du lot changé pour les 5');
await p.evaluate(()=>document.querySelector('#tbl-expenses tr.cp-lot-h').scrollIntoView({block:'center'}));
await p.screenshot({path:S+'shots/cpaj_journal_'+W+'.png'});
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
