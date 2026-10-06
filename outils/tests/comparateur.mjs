// Le comparateur de prop firms, ses guides et l'admin « Firmes ».
//   node comparateur.mjs [largeur hauteur]      (1440 900 par défaut ; 390 844 pour mobile)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8371,W,H,false);
// Les drapeaux viennent de jsDelivr, que base.mjs bloque : on les laisse passer.
await p.route(/flag-icons/,r=>r.continue());
// Un clic au centre de l'écran : la barre du haut et l'en-tête collant ne gênent pas.
const clic=async(sel)=>{const l=p.locator(sel).first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));await l.click({position:{x:24,y:20}})};
const shot=async(n,full)=>p.screenshot({path:S+'shots/cpf-'+M+'-'+n+'.png',fullPage:!!full});
await p.evaluate(()=>{
  // Un Firestore en mémoire : vide au départ, comme en production avant la première publication.
  const db={}; window.__db=db;
  const cle=a=>a.filter(x=>typeof x==='string').join('/');
  window.fbDb={};
  window.fbFns=Object.assign({},window.fbFns||{},{
    collection:(_,...a)=>({path:cle(a)}), doc:(_,...a)=>({path:cle(a)}),
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async setDoc(d,v){db[d.path]=JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}},
    async deleteDoc(d){delete db[d.path]}
  });
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  currentUser={uid:'admin',email:'hichemgff@gmail.com'};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  appliquerAccesAdmin();
  switchView('comparateur');
});
await p.waitForTimeout(900);
const info=async()=>p.evaluate(()=>({
  lignes:document.querySelectorAll('#cpf-host .cpf-row').length,
  compte:(document.querySelector('#cpf-host .cpf-count')||{}).textContent,
  debord:document.documentElement.scrollWidth>innerWidth
}));
console.log('éval :',JSON.stringify(await info()));
await shot('1-eval');
// Déplier une ligne
await clic('#cpf-host .cpf-row >> nth=0'); await p.waitForTimeout(300);
console.log('détail :',await p.evaluate(()=>[...document.querySelectorAll('#cpf-host .cpf-det .cpf-kv')].map(e=>e.textContent).slice(0,4).join(' | ')));
await shot('2-detail');
// Filtres : Drawdown → TRAIL, puis preset Budget
await p.click('#cpf-host .cpf-fm-b:has-text("Drawdown")'); await p.waitForTimeout(250);
await shot('3-menu');
await p.click('#cpf-host .cpf-opt:has-text("Trailing")'); await p.waitForTimeout(250);
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
console.log('TRAIL :',JSON.stringify(await info()));
await p.click('#cpf-host .cpf-chip:has-text("Budget")'); await p.waitForTimeout(250);
console.log('TRAIL + budget :',JSON.stringify(await info()));
await p.click('#cpf-host button:has-text("Réinitialiser")'); await p.waitForTimeout(250);
// Mode comparer
await p.click('#cpf-host .cpf-bar button:has-text("Comparer")'); await p.waitForTimeout(250);
await clic('#cpf-host .cpf-row >> nth=0'); await clic('#cpf-host .cpf-row >> nth=2'); await clic('#cpf-host .cpf-row >> nth=5');
await p.waitForTimeout(300); await shot('4-selection');
await p.click('#cpf-host .cpf-selbar button:has-text("Comparer")'); await p.waitForTimeout(400);
console.log('comparaison :',await p.evaluate(()=>document.querySelectorAll('#cpf-portail .cpf-cmp tbody tr').length+' lignes, '+document.querySelectorAll('#cpf-portail .cpf-cmp thead th').length+' colonnes'));
await shot('5-modal');
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
await p.click('#cpf-host .cpf-bar button:has-text("Quitter la comparaison")'); await p.waitForTimeout(200);
// Financé
await p.click('#cpf-host .cpf-tabs button:has-text("Financé")'); await p.waitForTimeout(300);
console.log('financé :',JSON.stringify(await info()));
await shot('6-finance');
// Guide depuis le nom de la formule
await p.click('#cpf-host .cpf-nom:has-text("QuickPay") >> nth=0').catch(async()=>{await p.evaluate(()=>cpfAller('guide','tradeday'))});
await p.waitForTimeout(500);
console.log('guide :',await p.evaluate(()=>document.querySelector('#cpf-host h1').textContent+' · '+document.querySelectorAll('#cpf-host .cpf-s').length+' sections · débord='+(document.documentElement.scrollWidth>innerWidth)));
await shot('7-guide');
await shot('8-guide-complet',true);
await p.evaluate(()=>cpfAncre('finance')); await p.waitForTimeout(900);
console.log('sommaire actif :',await p.evaluate(()=>(document.querySelector('#cpf-host .cpf-g-toc a.on')||{}).textContent));
await p.evaluate(()=>cpfAller('guides')); await p.waitForTimeout(300);
await shot('9-guides');
// Tous les guides se construisent sans erreur
console.log('guides :',await p.evaluate(()=>cpfFirmes().map(f=>{try{cpfGuideHTML(f);return f.id+'✓'}catch(e){return f.id+'✗ '+e.message}}).join(' ')));
// Chaque pays exclu a son drapeau
console.log('drapeaux :',await p.evaluate(()=>{const sans=[];cpfFirmes().forEach(f=>(f.paysInterdits||[]).forEach(n=>{if(!cpfCodePays(n))sans.push(n)}));return 'sans code : '+(sans.length?sans.join(', '):'aucun')}));
await p.evaluate(()=>{cpfAller('guide','tradeday')});await p.waitForTimeout(400);
await p.evaluate(()=>{const e=document.getElementById('cpf-s-savoir');window.scrollTo(0,e.getBoundingClientRect().top+scrollY+330)});await p.waitForTimeout(1500);
console.log('drapeaux affichés :',await p.evaluate(()=>[...document.querySelectorAll('#cpf-pays img.cpf-flag')].filter(i=>i.complete&&i.naturalWidth>0).length+' / '+document.querySelectorAll('#cpf-pays li').length));
await shot('13-pays');
// Admin
await p.evaluate(()=>{switchView('admin');cpfAdmOnglet('firmes')}); await p.waitForTimeout(400);
await shot('10-admin');
await p.evaluate(()=>cpfAdmOuvrir('tradeday')); await p.waitForTimeout(300);
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Évaluations")'); await p.waitForTimeout(300);
await shot('11-admin-grille');
// Modifier un prix, noter la formule, enregistrer (publie aussi les données de départ)
// Aucune fenêtre du navigateur ne doit s'ouvrir : toutes sont dessinées par l'application.
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
// Liste de choix maison : Type DD de la première taille → STATIC, puis retour à TRAIL
await p.click('#cpf-adm .cpf-adm-gr tbody tr:nth-child(1) .cpf-choix'); await p.waitForTimeout(200);
await shot('11b-admin-choix');
await p.click('#cpf-choix-pop button:has-text("STATIC")'); await p.waitForTimeout(200);
console.log('choix :',await p.evaluate(()=>cpfAdm.edit.evals[0].tailles[0].ddType));
await p.click('#cpf-adm .cpf-adm-gr tbody tr:nth-child(1) .cpf-choix'); await p.click('#cpf-choix-pop button:has-text("TRAIL")'); await p.waitForTimeout(200);
await p.fill('#cpf-adm .cpf-adm-gr tbody tr:nth-child(1) td:nth-child(2) input','99');
await p.fill('#cpf-adm .pf-champ:has-text("Note Minotor") input','9');
await p.click('#cpf-adm button:has-text("Enregistrer")'); await p.waitForTimeout(400);
await shot('11c-admin-fenetre');
await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(800);
console.log('enregistré :',await p.evaluate(()=>({msg:cpfAdm.msg,src:cpf.src,docs:Object.keys(__db).filter(k=>k.startsWith('firmes/')).length,histo:Object.keys(__db).filter(k=>k.startsWith('firmesHisto/')).length,
  prix:__db['firmes/tradeday'].evals[0].tailles[0].prix,note:__db['firmes/tradeday'].evals[0].note})));
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Textes du guide")'); await p.waitForTimeout(300);
await shot('12-admin-textes');
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Infos")'); await p.waitForTimeout(300);
await shot('12b-admin-infos',true);
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Historique")'); await p.waitForTimeout(500);
console.log('historique :',await p.evaluate(()=>document.querySelectorAll('#cpf-adm .cpf-adm-tr.h').length+' version(s)'));
// Le comparateur lit maintenant Firestore
await p.evaluate(()=>{cpfAdm.edit=null;switchView('comparateur');cpfAller('liste')}); await p.waitForTimeout(400);
console.log('comparateur après enregistrement :',await p.evaluate(()=>{const o=cpfOffres('eval').find(o=>o.f.id==='tradeday');return cpf.src+' · '+o.p.nom+' '+o.l.t+' = '+o.l.prix+' · note '+o.p.note}));
// Nouvelle firme : fenêtre maison avec nom → identifiant
await p.evaluate(()=>{cpfAdm.edit=null;switchView('admin');cpfAdmOnglet('firmes')}); await p.waitForTimeout(300);
await p.click('#cpf-adm button:has-text("+ Nouvelle firme")'); await p.waitForTimeout(300);
await p.fill('.cpf-dlg input[data-k=nom]','Ma Firme Test'); await p.waitForTimeout(100);
await shot('14-nouvelle');
await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(300);
console.log('nouvelle firme :',await p.evaluate(()=>cpfAdm.edit&&cpfAdm.edit.id+' / '+cpfAdm.edit.nom));
// Un Firestore resté sur l'ancien relevé : Lucid au prix public, une promo maison chez Tradeify
await p.evaluate(async()=>{
  cpfAdm.edit=null;
  const L=__db['firmes/lucid'];L.evals.forEach(p=>p.tailles.forEach(l=>{l.promo=null;l.remise='';l.codeCache=false}));
  const T=__db['firmes/tradeify'];T.evals[0].tailles[0].code='MINOTOR10';T.evals[0].tailles[0].promo=50;T.evals[0].tailles[0].codeCache=false;
  __db['firmes/_meta']={plateformes:CPF_DEPART.plateformes,releve:'2026-10-01'};
  await cpfCharger(true);cpfAdmOnglet('firmes')});
await p.waitForTimeout(400);
console.log('relevé :',await p.evaluate(()=>{const e=document.querySelector('#cpf-adm .cpf-adm-alert.warn');return e?e.textContent.slice(0,160):'pas de bandeau'}));
await shot('15-releve');
await p.click('#cpf-adm button:has-text("Mettre à jour les prix")'); await p.waitForTimeout(300);
await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(800);
console.log('après relevé :',await p.evaluate(()=>{const l=__db['firmes/lucid'].evals.find(p=>p.id==='flex-no-dll').tailles[0],t=__db['firmes/tradeify'].evals[0].tailles[0];
  return 'Lucid Flex 25K '+l.prix+' → '+l.promo+' ('+l.remise+', code caché '+l.codeCache+') · Tradeify code maison '+t.code+' '+t.promo+' · releveV '+__db['firmes/_meta'].releveV+' · bandeau '+!!document.querySelector('#cpf-adm .cpf-adm-alert.warn')}));
await p.evaluate(()=>{switchView('comparateur');cpfAller('guide','lucid')}); await p.waitForTimeout(400);
console.log('guide Lucid :',await p.evaluate(()=>document.querySelector('#cpf-host .cpf-g-card-h').textContent.replace(/\s+/g,' ').slice(0,120)));
console.log('fenêtres natives :',natives);
console.log(errs.length?errs.join('\n'):'NO ERRORS');
await fin();
