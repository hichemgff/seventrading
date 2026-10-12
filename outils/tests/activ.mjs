// Les frais d'activation du financé, à la validation d'un challenge : préremplis
// d'après le comparateur (formule et taille), modifiables, envoyés dans les dépenses.
//   node activ.mjs
import {ouvrir,S} from './base.mjs';
const {p,errs,fin}=await ouvrir(8413,1440,900,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const F=cpfFirmes(),apex=F.find(f=>/Apex/.test(f.nom)),pa=apex.evals.find(x=>(x.tailles||[]).some(t=>Number(t.activation)>0));
  const top=F.find(f=>/Topstep/.test(f.nom)),pt=top.evals.find(x=>(x.tailles||[]).every(t=>!(Number(t.activation)>0)));
  window.__act=Number(pa.tailles.find(t=>Number(t.t)===50000).activation);
  const c=(pf,cpf)=>({propFirm:pf,size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]},cpf});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'ACC-01-C':c('Apex Trader Funding',{f:apex.id,p:pa.id,t:50000,type:'eval',formule:pa.nom}),
    'ACC-02-C':c('Topstep',{f:top.id,p:pt.id,t:50000,type:'eval',formule:pt.nom}),
    'ACC-03-C':c('Autre firme',null),
    'ACC-04-C':c('Apex Trader Funding',{f:apex.id,p:pa.id,t:50000,type:'eval',formule:pa.nom})}}));
  assurerNoms(userDataCache);
  document.getElementById('login-overlay').style.display='none';
  openPhase('challenge');
});
const dep=()=>p.evaluate(()=>getUserData().accounting.expenses.map(e=>e.price+'|'+e.comment+'|'+e.account));
// Production : simple confirmation, avec le champ des frais
await p.evaluate(()=>{ESSAI_DD=false;markChallengePassed('ACC-01-C')});
await p.waitForSelector('.cpf-dlg [data-k="activation"]');
const v1=await p.evaluate(()=>[document.querySelector('.cpf-dlg [data-k="activation"]').value,document.querySelector('.cpf-dlg em')?.textContent||'']);
ok(+v1[0]===await p.evaluate(()=>__act),'production : frais du comparateur préremplis ('+v1[0]+' $) — '+v1[1].slice(0,60)+'…');
await p.waitForTimeout(700);await p.screenshot({path:S+'shots/activ-prod.png'});
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(300);
let d=await dep();ok(d.length===1&&d[0].startsWith(v1[0]+'|Activation'),'production : dépense ajoutée '+d[0]);
// Production, formule sans frais : champ vide, rien n'est ajouté
await p.evaluate(()=>markChallengePassed('ACC-02-C'));await p.waitForSelector('.cpf-dlg [data-k="activation"]');
ok(await p.evaluate(()=>document.querySelector('.cpf-dlg [data-k="activation"]').value==='')
  &&/ne demande rien/.test(await p.evaluate(()=>document.querySelector('.cpf-dlg em').textContent)),'formule sans frais : champ vide, « ne demande rien »');
await p.click('.cpf-dlg [data-ok]');await p.waitForTimeout(300);
ok((await dep()).length===1,'formule sans frais : aucune dépense');
// Essai : la fenêtre Financé / Live, montant inconnu saisi à la main
await p.evaluate(()=>{ESSAI_DD=true;markChallengePassed('ACC-03-C')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.getElementById('val-activ').value===''),'firme inconnue : champ vide');
await p.fill('#val-activ','75');await p.click('#val-ok');await p.waitForTimeout(300);
d=await dep();ok(d.length===2&&d[1].startsWith('75|Activation'),'essai : montant saisi → dépense '+d[1]);
// Essai : montant prérempli corrigé, puis vidé = rien
await p.evaluate(()=>markChallengePassed('ACC-04-C'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>+document.getElementById('val-activ').value===__act),'essai : prérempli');
await p.waitForTimeout(700);await p.screenshot({path:S+'shots/activ-essai.png'});
await p.fill('#val-activ','');await p.click('#val-ok');await p.waitForTimeout(300);
ok((await dep()).length===2,'champ vidé : aucune dépense');
ok(await p.evaluate(()=>Object.values(getUserData().accounts).filter(a=>a.phase==='funded').length===4),'4 comptes financés créés');
// Un financé du même nom existe déjà (ouvert en direct) : le nouveau est numéroté, jamais en double
const nf=await p.evaluate(()=>{const d=getUserData(),v=()=>({phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}});
  d.accounts['ACC-05-C']=Object.assign(v(),{propFirm:'Topstep',size:100000,displayName:'Topstep 100K'});
  d.accounts['ACC-06-F']=Object.assign(v(),{propFirm:'Topstep',size:100000,phase:'funded',displayName:'Topstep 100K'});
  validerChallenge({nom:'ACC-05-C',live:false,buffer:0,activation:0});
  return Object.values(d.accounts).filter(a=>a.phase==='funded').map(a=>a.displayName)});
ok(nf.filter(n=>n==='Topstep 100K').length===1&&nf.includes('Topstep 100K #2')&&new Set(nf).size===nf.length,'financé numéroté quand son nom est déjà pris : '+nf.join(', '));
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
