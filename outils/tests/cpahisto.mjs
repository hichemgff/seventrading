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

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
