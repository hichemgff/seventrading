// Les historiques dans le centre d'ajout de la comptabilité (retour d'un client, 16 octobre 2026 : « sur le screen, ça ne
// capte qu'un compte alors qu'il y en avait une dizaine ») : une capture d'un historique de commandes, des factures, un
// relevé de banque, une capture de téléphone donnent une ligne par achat ; ce qui n'a pas été payé est écarté et dit ; une
// page sans nom de firme se règle d'un clic ; les doublons à la réimportation ; un historique de payouts ; les montants.
//   node cpahisto.mjs [1440 900]   (et 390 844) — les captures : node factices/fabrique.mjs
import {ouvrir,S} from './base.mjs';
import {execFileSync} from 'node:child_process';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8437,W,H,false);
// Le navigateur de test n'atteint pas les CDN : pdf.js, Tesseract et ses données servis par curl.
const cache={};
await p.route(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com/,r=>{
  const u=r.request().url();
  try{const b=cache[u]||(cache[u]=execFileSync('curl',['-sL','--max-time','90',u],{maxBuffer:64<<20}));
    r.fulfill({status:200,body:b,headers:{'access-control-allow-origin':'*','content-type':/\.js(\?|$)/.test(u)?'application/javascript':/\.wasm/.test(u)?'application/wasm':'application/octet-stream'}})}
  catch(e){r.abort()}
});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// 0. Les montants d'une ligne : l'année, un numéro de commande ou une taille de compte ne sont pas des prix
const mts=await p.evaluate(()=>['Oct 6, 2026 $129.00 Paid','Order #3301 $77.50','03/10/2026 CARTE APEX -167,00 €','29/09/2026 VIR SALAIRE +2 450,00 €','Total payé : 95,00 $','$50,000 Evaluation $167.00']
  .map(t=>cpaMontantsSignes(t).map(x=>x.v+(x.dev==='EUR'?'€':'$')+(x.s<0?'-':x.s>0?'+':'')).join(' ')));
ok(mts[0]==='129$'&&mts[1]==='77.5$'&&mts[2]==='167€-'&&mts[3]==='2450€+'&&mts[4]==='95$'&&mts[5]==='50000$ 167$','les montants : '+mts.join(' | '));

await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]},vault:[]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('compta-global')});
await p.waitForTimeout(800);
await p.evaluate(()=>cpaOuvrir('factures','g','dep'));await p.waitForSelector('#cpa.on');
const lire=async(f,n)=>{await p.setInputFiles('#cpa .cpa-drop input',[S+'factices/'+f]);
  await p.waitForFunction(f=>!CPA.lot.some(g=>g.lecture)&&CPA.lus.some(l=>l.nom===f),f,{timeout:180000}).catch(()=>{});
  return p.evaluate(f=>({lus:(CPA.lus.find(l=>l.nom===f)||{}).txt,l:CPA.lot.filter(g=>String(g.source||'').indexOf(f)===0).map(g=>({d:g.date,f:g.firme,m:Math.round(g.pu*g.qte*100)/100,t:g.type,lib:g.libelle,
    ref:g.ref,garde:g.garde,dbl:g.doublon,src:g.source,note:g.note,manque:g.manque}))}),f)};

// 1. Un historique de commandes, sombre : dix lignes, une échouée et une remboursée
const h1=await lire('historique-sombre.png');
ok(h1.l.length===8,'l\'historique sombre : 8 achats (sur 10 lignes) — '+h1.l.length);
ok(/8 achats lus/.test(h1.lus||'')&&/2 écartées/.test(h1.lus||'')&&/échoué/.test(h1.lus||'')&&/remboursé/.test(h1.lus||''),'la lecture le dit : '+h1.lus);
ok(h1.l.every(x=>/Apex/.test(x.f)),'la prop firm lue en tête de page, donnée à toutes les lignes');
ok(h1.l.every(x=>x.garde&&!x.dbl),'deux achats le même jour au même prix restent deux achats (aucun « déjà dans le lot »)');
const att=[['2026-10-03',167],['2026-10-03',167],['2026-09-28',207],['2026-09-21',80],['2026-09-12',35],['2026-09-05',297],['2026-08-30',85],['2026-08-18',147]];
ok(att.every((a,i)=>h1.l[i]&&h1.l[i].d===a[0]&&h1.l[i].m===a[1]),'dans l\'ordre de la capture, la bonne date et le bon prix pour chacun : '+h1.l.map(x=>x.d.slice(5)+' '+x.m).join(', '));
ok(h1.l[3].t==='reset'&&h1.l[6].t==='activation'&&h1.l[0].t==='achat'&&/50K/.test(h1.l[0].lib)&&/150K/.test(h1.l[5].lib),'le type et la taille de chaque ligne (reset, activation, 50K, 150K)');
ok(h1.l[0].ref==='48213'&&/1\/8$/.test(h1.l[0].src),'le n° de commande et la place dans la capture ('+h1.l[0].ref+', '+h1.l[0].src+')');

// 2. Des factures claires : sept payées, une annulée
const h2=await lire('factures-claires.png');
ok(h2.l.length===7&&h2.l.every(x=>/Tradeify/.test(x.f))&&h2.l[0].m===129&&h2.l[0].d==='2026-10-06'&&h2.l.some(x=>x.m===245),'les factures : 7 lignes Tradeify (la facture annulée écartée)');
ok(/annulé/.test(h2.lus||''),'« annulé » dit : '+h2.lus);

// 3. Un relevé de banque : seulement les débits des prop firms, convertis en dollars
const h3=await lire('releve-banque.png');
const taux=await p.evaluate(()=>cpaTaux());
ok(h3.l.length===6,'le relevé : 6 débits de prop firms (le salaire et la course écartés) — '+h3.l.length);
const fs3=h3.l.map(x=>x.f).join(', ');
ok(/Apex/.test(fs3)&&/Topstep/.test(fs3)&&/My Funded/.test(fs3)&&/Lucid/.test(fs3)&&/Bulenox/.test(fs3),'chaque ligne a sa firme : '+fs3);
ok(Math.abs(h3.l[0].m-Math.round(167*taux*100)/100)<0.02&&/167,00 €/.test(h3.l[0].note||''),'un montant en euros converti au taux (1 € = '+taux+' $) et noté « payé 167,00 € »');
ok(/2 écartées \(2 pas une prop firm\)/.test(h3.lus||''),'ce qui est écarté est dit : '+h3.lus);

// 4. Une capture de téléphone : une carte par commande (le montant et la date sur deux lignes)
const h4=await lire('telephone-cartes.png');
ok(h4.l.length===4&&h4.l.every(x=>/My Funded/.test(x.f))&&h4.l[0].m===77.5&&h4.l[0].d==='2026-10-02'&&h4.l[2].m===137&&h4.l[3].d==='2026-09-17','la capture de téléphone : 4 commandes, chacune sa date et son prix');
await p.screenshot({path:S+'shots/cpahisto-lot-'+W+'.png'});

// 5. Une page dont la firme ne se lit pas (son logo) : le choix d'un clic pour toutes ses lignes
await p.fill('#cpa-mail','Orders\nOct 13, 2026   50K Evaluation   $167.00   Paid\nOct 15, 2026   Reset 50K   $80.00   Paid\nOct 9, 2026   100K Evaluation   $207.00   Paid');
await p.click('#cpa .cpa-act .cp-btn');await p.waitForTimeout(300);
const s5=await p.evaluate(()=>{const l=CPA.lus.find(x=>x.nom==='Texte collé');return {txt:l&&l.txt,sansF:l&&l.sansF,picker:!!document.querySelector('#cpa .cpa-lus-f .cpa-fi'),q:document.querySelector('#cpa .cpa-lus-f em')&&document.querySelector('#cpa .cpa-lus-f em').textContent,
  l:CPA.lot.filter(g=>/^Texte collé/.test(g.source)).map(g=>({f:g.firme,m:g.manque}))}});
ok(s5.l.length===3&&s5.l.every(x=>!x.f&&/prop firm/.test(x.m)),'3 lignes sans firme, « à compléter »');
ok(s5.picker&&/Ces 3 lignes viennent de quelle prop firm/.test(s5.q||''),'la question et les logos : '+s5.q);
await p.click('#cpa .cpa-lus-f .cpa-fi[aria-label*="Apex"]');await p.waitForTimeout(300);
const s5b=await p.evaluate(()=>({l:CPA.lot.filter(g=>/^Texte collé/.test(g.source)).map(g=>({f:g.firme,m:g.manque,lib:g.libelle})),picker:!!document.querySelector('#cpa .cpa-lus-f')}));
ok(s5b.l.every(x=>/Apex/.test(x.f)&&!x.m&&/^Apex/.test(x.lib))&&!s5b.picker,'un clic : les 3 lignes prennent Apex, plus rien à compléter');

// 6. Enregistrer : une dépense par achat, chaque fichier une seule fois au coffre-fort
const n0=await p.evaluate(()=>({e:acctData().expenses.length,v:(getUserData().vault||[]).length}));
const attendu=await p.evaluate(()=>CPA.lot.filter(g=>g.garde&&!g.lecture).reduce((a,g)=>a+g.qte,0));
await p.click('#cpa .cpa-go');await p.waitForTimeout(1200);
const n1=await p.evaluate(()=>({e:acctData().expenses.length,v:(getUserData().vault||[]).length,ap:acctData().expenses.filter(x=>/Apex/.test(x.propfirm)).length}));
ok(n1.e-n0.e===attendu&&attendu===28,'enregistré : '+(n1.e-n0.e)+' dépenses (8 + 7 + 6 + 4 + 3)');
ok(n1.v-n0.v===4,'chaque capture rangée une seule fois au coffre-fort ('+(n1.v-n0.v)+')');

// 7. La même capture une deuxième fois : déjà dans la compta
await p.evaluate(()=>cpaOuvrir('factures','g','dep'));await p.waitForSelector('#cpa.on');
const h7=await lire('historique-sombre.png');
ok(h7.l.length===8&&h7.l.every(x=>!x.garde&&x.dbl),'réimportée : ses 8 lignes arrivent décochées, « déjà enregistrée »');
await p.evaluate(()=>{CPA.lot=[];cpaLot()});

// 8. Un historique de payouts (mode payout)
await p.evaluate(()=>{cpaMode('pay');cpaOnglet('factures')});
await p.fill('#cpa-mail','Apex Trader Funding\nPayout history\nOct 3, 2026   Payout   $1,000.00   Completed\nSep 19, 2026   Payout   $750.00   Completed\nSep 2, 2026   Payout   $1,250.00   Rejected');
await p.click('#cpa .cpa-act .cp-btn');await p.waitForTimeout(300);
const s8=await p.evaluate(()=>CPA.lot.filter(g=>/^Texte collé/.test(g.source)).map(g=>[g.kind,g.date,g.pu,g.firme]));
ok(s8.length===2&&s8.every(x=>x[0]==='pay'&&/Apex/.test(x[3]))&&s8[0][2]===1000&&s8[1][2]===750,'un historique de payouts : 2 payouts (le refusé écarté) '+JSON.stringify(s8));

// 9. Une facture seule reste une facture (pas une ligne par montant)
await p.evaluate(()=>{CPA.lot=[];cpaMode('dep');cpaOnglet('factures')});
await p.fill('#cpa-mail','Receipt from Topstep LLC\nAmount paid $49.00\nDate paid Mar 14, 2026\n50K Trading Combine - Monthly subscription Qty 1 $49.00\nSubtotal $49.00\nTotal $49.00\nAmount paid $49.00');
await p.click('#cpa .cpa-act .cp-btn');await p.waitForTimeout(300);
const s9=await p.evaluate(()=>CPA.lot.map(g=>[g.date,g.pu,g.firme,g.type]));
ok(s9.length===1&&s9[0][0]==='2026-03-14'&&s9[0][1]===49&&/Topstep/.test(s9[0][2])&&s9[0][3]==='abonnement','une facture seule : une ligne '+JSON.stringify(s9));

// 10. Un tableau collé (onglet « Coller un tableau ») : la colonne Statut écarte ce qui n'a pas été payé, la colonne Produit
//     donne le libellé, un prix en euros passe au taux ; « Nombre » est une quantité
const tab=async(txt,kind)=>p.evaluate(([txt,kind])=>{CPA.lot=[];CPA.lus=[];cpaOuvrir('coller','g',kind||'dep');document.getElementById('cpa-tab').value=txt;cpaLireTableau();
  return {l:CPA.lot.map(g=>({d:g.date,m:Math.round(g.pu*g.qte*100)/100,q:g.qte,f:g.firme,t:g.type,lib:g.libelle,ref:g.ref||'',note:g.note||'',manque:g.manque||'',kind:g.kind})),
    lus:(CPA.lus[0]||{}).txt||'',picker:!!document.querySelector('#cpa .cpa-coller .cpa-lus-f'),vide:document.getElementById('cpa-tab').value}},[txt,kind]);
const t1=await tab('Date\tProp firm\tProduit\tPrix\tStatut\n03/10/2026\tApex\t50K Evaluation\t$167.00\tPayé\n28/09/2026\tTopstep\t50K Combine\t49\tRemboursé\n21/09/2026\tLucid\tFlex 25K\t89,00 €\tPayé');
ok(t1.l.length===2&&t1.l[0].d==='2026-10-03'&&t1.l[0].m===167&&/Apex/.test(t1.l[0].f)&&t1.l[0].lib==='Apex Trader Funding 50K Evaluation','un tableau : chaque ligne payée, son produit en libellé ('+(t1.l[0]||{}).lib+')');
ok(Math.abs(t1.l[1].m-Math.round(89*taux*100)/100)<0.02&&/89,00 €/.test(t1.l[1].note)&&/1 écartée \(1 remboursé\)/.test(t1.lus)&&t1.vide==='','la ligne remboursée écartée et dite, l’euro converti : '+t1.lus);
// 11. Un CSV en anglais : « Paid at » est une date (pas le montant), « Order ID » le n° ; sans prop firm, le choix d'un clic
const t2=await tab('Order ID,Paid at,Product,Amount,Status\n#1001,10/03/2026,50K Evaluation,$167.00,Paid\n#1002,09/28/2026,Reset 50K,$80.00,Refunded\n#1003,09/13/2026,100K Evaluation,$207.00,Paid');
ok(t2.l.length===2&&t2.l[0].d==='2026-10-03'&&t2.l[1].d==='2026-09-13'&&t2.l[0].m===167&&t2.l[0].ref==='1001'&&t2.l.every(x=>!x.f&&/prop firm/.test(x.manque)),'un CSV américain : dates au mois / jour, n° de commande, « à compléter : prop firm » '+JSON.stringify(t2.l.map(x=>x.d+' '+x.m)));
ok(t2.picker&&/choisis la prop firm/.test(t2.lus),'le choix de la prop firm dans l’onglet du tableau');
await p.click('#cpa .cpa-coller .cpa-lus-f .cpa-fi[aria-label*="Apex"]');await p.waitForTimeout(250);
const t2b=await p.evaluate(()=>({l:CPA.lot.map(g=>g.firme+'|'+g.libelle+'|'+(g.manque||'')),picker:!!document.querySelector('#cpa .cpa-coller .cpa-lus-f')}));
ok(t2b.l.every(x=>/^Apex Trader Funding\|Apex Trader Funding (50|100)K Evaluation\|$/.test(x))&&!t2b.picker,'un clic : Apex pour les deux lignes '+JSON.stringify(t2b.l));
// 12. Un tableau en Markdown, un relevé de banque (débits en euros), « Nombre » = une quantité, un tableau sans en-tête
const t3=await tab('| Date | Firme | Montant |\n|---|---|---|\n| 03/10/2026 | Apex | 167,00 € |\n| 28/09/2026 | Topstep | 49 $ |');
ok(t3.l.length===2&&/Apex/.test(t3.l[0].f)&&Math.abs(t3.l[0].m-Math.round(167*taux*100)/100)<0.02&&t3.l[1].m===49,'un tableau en Markdown');
const t4=await tab('Date\tLibellé\tDébit\n03/10/2026\tCARTE APEX TRADER FUNDING\t-167,00 €\n29/09/2026\tCARTE TOPSTEP\t-45,00 €');
ok(t4.l.length===2&&/Apex/.test(t4.l[0].f)&&/Topstep/.test(t4.l[1].f)&&t4.l.every(x=>x.m>0),'un relevé de banque collé : la firme lue dans le libellé, le débit en positif');
const t5=await tab('Date;Prop firm;Nombre;Prix\n03/10/2026;Apex;3;501');
ok(t5.l.length===1&&t5.l[0].q===3&&t5.l[0].m===501,'« Nombre » : une quantité (3 × $167), pas un compte');
const t6=await tab('03/10/2026\tApex Trader Funding\t50K\t167\n28/09/2026\tTopstep\t\t49');
ok(t6.l.length===2&&t6.l[0].d==='2026-10-03'&&t6.l[0].m===167&&t6.l[1].m===49&&/Topstep/.test(t6.l[1].f),'sans en-tête : les colonnes devinées à leur contenu');
// 13. Une page copiée telle quelle (chaque champ sur sa ligne) : lue comme un historique, une fiche par achat
const t7=await tab('Billing history\nDate\nDescription\nAmount\nStatus\nOct 3, 2026\nApex 50K Evaluation\n$167.00\nPaid\nSep 28, 2026\nApex 100K Evaluation\n$207.00\nPaid\nSep 21, 2026\nReset 50K\n$80.00\nRefunded');
ok(t7.l.length===2&&t7.l[0].d==='2026-10-03'&&t7.l[0].m===167&&t7.l[1].m===207&&t7.l.every(x=>/Apex/.test(x.f))&&/1 écartée \(1 remboursé\)/.test(t7.lus),'une page copiée sans colonnes : 2 achats (le remboursé écarté) — '+t7.lus);
const t8=await tab('Apex Trader Funding\nPayout history\nOct 3, 2026   Payout   $1,000.00   Completed\nSep 19, 2026   Payout   $750.00   Completed','pay');
ok(t8.l.length===2&&t8.l.every(x=>x.kind==='pay')&&t8.l[0].m===1000,'des payouts collés depuis une page : 2 payouts');
await p.evaluate(()=>{CPA.lot=[];CPA.lus=[];cpaMode('dep')});

// 14. Les applis de banque et les pages d'une firme (retour de l'utilisateur, 19 octobre 2026 : une capture WhatsApp lue, ses
//     trois lignes toutes écartées « pas une prop firm ») : le nom du marchand sur sa propre ligne, la date et l'heure sous le
//     nom, « 03/10 » sans année, un libellé coupé, la firme seulement dans le logo, un relevé mêlé.
const banques={
  revolutDate:['Apex Trader Funding -€153.20\nOct 3, 14:32 -$167\nTopstep -€42.76\nOct 2, 09:12 -$49\nLucid Trading -€114.70\nSep 28, 18:40 -$130','10-03 Apex Trader Funding 167|10-02 Topstep 49|09-28 Lucid Trading 130'],
  n26:['Apex Trader Funding\nMastercard · 3 oct.\n-153,20 €\nTopstep\nMastercard · 2 oct.\n-42,76 €\nLucid Trading\nMastercard · 28 sept.\n-114,70 €','10-03 Apex Trader Funding 173.64|10-02 Topstep 48.47|09-28 Lucid Trading 130.01'],
  titre:['Apex Trader Funding\n03/10/2026 -167,00 $\nTopstep\n02/10/2026 -49,00 $\nLucid Trading\n28/09/2026 -130,00 $','10-03 Apex Trader Funding 167|10-02 Topstep 49|09-28 Lucid Trading 130'],
  libelles:['03/10 PADDLE.NET* APEXTRAD -153,20 €\n02/10 TOPSTEPTRADER.COM -42,76 €\n28/09 MYFUNDEDFUT -114,70 €','10-03 Apex Trader Funding 173.64|10-02 Topstep 48.47|09-28 My Funded Futures 130.01'],
  coupes:['03/10/2026 FUNDED FUTURES NETW -153,20 €\n02/10/2026 THE5ERS -42,76 €\n28/09/2026 DAYTRADERS -114,70 €','10-03 Funded Futures Network 173.64|10-02 The5ers Futures 48.47|09-28 DayTraders.com 130.01'],
  paypal:['Apex Trader Funding LLC\n3 oct. · Paiement\n-167,00 $US\nTopstep LLC\n2 oct. · Paiement\n-49,00 $US','10-03 Apex Trader Funding 167|10-02 Topstep 49'],
  wise:['Apex Trader Funding\nPaid · Oct 3\n167 USD\nTopstep\nPaid · Oct 2\n49 USD','10-03 Apex Trader Funding 167|10-02 Topstep 49'],
  logo:['Billing history\nOct 3, 2026 50K Evaluation -$167.00\nOct 2, 2026 50K Evaluation -$167.00\nSep 28, 2026 Reset -$80.00','10-03 ? 167|10-02 ? 167|09-28 ? 80'],
  entete:['Apex Trader Funding\nBilling\nOct 3, 2026 Apex 50K Evaluation -$167.00\nOct 2, 2026 Reset -$80.00','10-03 Apex Trader Funding 167|10-02 Apex Trader Funding 80'],
  mixte:['03/10 CARTE APEX TRADER FUNDING -153,20 €\n03/10 CARTE CARREFOUR MARKET -45,10 €\n02/10 VIR SALAIRE +2 450,00 €\n01/10 CARTE TOPSTEP -42,76 €','10-03 Apex Trader Funding 173.64|10-01 Topstep 48.47']
};
const lb=await p.evaluate(B=>{const o={};for(const k in B){const R=cpaAnalyserTout(B[k][0],'dep');
  o[k]={l:R.map(x=>x.date.slice(5)+' '+(x.firme||'?')+' '+x.montant).join('|'),ec:(R.ecartees||[]).map(e=>e.pourquoi)}}return o},banques);
for(const k in banques)ok(lb[k].l===banques[k][1],'une capture de banque ('+k+') : '+lb[k].l+(lb[k].ec.length?' · écartées : '+lb[k].ec.join(', '):''));
ok(lb.mixte.ec.join()==='pas une prop firm,pas une prop firm','un relevé mêlé : la course et le salaire écartés, « pas une prop firm »');
ok(lb.logo.ec.length===0,'la page d’une firme (son nom dans le logo), aux montants signés : rien d’écarté, la prop firm se choisit');
// 15. Ce qui est écarté se voit et s'ajoute quand même
await p.evaluate(()=>{CPA.lot=[];CPA.lus=[];cpaOuvrir('factures','g','dep')});
await p.waitForSelector('#cpa.on');
await p.evaluate(t=>{const a=document.getElementById('cpa-mail');a.value=t;cpaLireMail()},banques.mixte[0]);
await p.waitForTimeout(200);
const e1=await p.evaluate(()=>{const b=document.querySelector('#cpa .cpa-ec-b');return {b:b?b.textContent:'',exp:b?b.getAttribute('aria-expanded'):'',lot:CPA.lot.length}});
ok(e1.b==='Voir les 2 lignes écartées'&&e1.exp==='false'&&e1.lot===2,'les lignes écartées repliées sous leur lecture : « '+e1.b+' » ('+e1.lot+' dans le lot)');
await p.click('#cpa .cpa-ec-b');await p.waitForTimeout(150);
const e2=await p.evaluate(()=>({exp:document.querySelector('#cpa .cpa-ec-b').getAttribute('aria-expanded'),foc:document.activeElement&&document.activeElement.classList.contains('cpa-ec-b'),
  li:[...document.querySelectorAll('#cpa .cpa-ec li')].map(l=>l.querySelector('.cpa-ec-t').textContent+' — '+l.querySelector('.cpa-ec-p').textContent),tout:!!document.querySelector('#cpa .cpa-ec-tout')}));
ok(e2.exp==='true'&&e2.foc&&e2.li.length===2&&/CARREFOUR.*pas une prop firm/.test(e2.li[0])&&e2.tout,'déplié : chaque ligne lue et sa raison, le focus reste — '+e2.li.join(' | '));
await p.click('#cpa .cpa-ec li .cp-btn');await p.waitForTimeout(150);
const e3=await p.evaluate(()=>({lot:CPA.lot.length,ajoute:CPA.lot.find(g=>/CARREFOUR/i.test(g.source||'')||/ajoutée/.test(g.source||'')),ok:!!document.querySelector('#cpa .cpa-ec li .cpa-ec-ok'),
  q:!!document.querySelector('#cpa .cpa-lus-f'),foc:document.activeElement&&document.activeElement.tagName}));
ok(e3.lot===3&&e3.ajoute&&Math.abs(e3.ajoute.pu-Math.round(45.1*taux*100)/100)<0.02&&e3.ok&&e3.q,'« Ajouter quand même » : la ligne rejoint le lot ('+e3.lot+'), « Dans le lot », et sa prop firm se demande');
await p.evaluate(()=>{CPA.lot=[];CPA.lus=[];cpaMode('dep')});

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
