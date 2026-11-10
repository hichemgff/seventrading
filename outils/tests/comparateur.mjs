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
  cartes:document.querySelectorAll('#cpf-host .cpx-c').length,
  compte:(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,
  debord:document.documentElement.scrollWidth>innerWidth
}));
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let I=await info();
ok(I.cartes===24&&+I.compte>100&&!I.debord,'éval en cartes : '+JSON.stringify(I));
ok(await p.evaluate(()=>document.querySelectorAll('#cpf-host .cpx-une-c').length===3&&document.querySelectorAll('#cpf-host .cpx-int-c').length===4),'à la une (3) et intentions (4)');
await shot('1-eval');
// Le classement par défaut (28 octobre 2026) : le score Minotor — 30 % le prix, 45 % les règles, 25 % la confiance (refait le 9 novembre 2026) — en chiffre
// entier dans l'anneau, du meilleur au moins bon ; au même chiffre, une offre de chaque firme à son tour (une firme déjà vue plus
// haut passe après les autres). La popularité à part, en mot sous la firme. « À la une » : le meilleur score, puis le moins cher
// et la plus forte remise chez les dix prop firms les plus populaires.
const po=await p.evaluate(()=>{
  const C=[...document.querySelectorAll('#cpf-host .cpx-c')];
  const ids=C.map(c=>(/cpxFiche\('([^']+)'/.exec(c.querySelector('.cpx-c-in').getAttribute('onclick'))||[])[1]||'');
  const L=cpfFiltrer(cpfOffres('eval'),'eval'), F=[...new Set(L.map(o=>o.f))], sc=f=>cpfPop(f), top=F.slice().sort((a,b)=>sc(b)-sc(a)).slice(0,10).map(f=>f.id);
  const o=id=>cpfOffres('eval').find(x=>x.id===id), anneaux=C.map(c=>(c.querySelector('.cpf-ring b')||{}).textContent||'');
  const notes=ids.map(id=>cpfNote(o(id))), firmes=ids.map(id=>id.split('|')[0]);
  // au même chiffre, le tour de chaque offre chez sa firme (ses offres déjà montrées plus haut) ne redescend jamais
  const tour=[], cnt={}; firmes.forEach(f=>{tour.push(cnt[f]||0);cnt[f]=(cnt[f]||0)+1});
  const une=[...document.querySelectorAll('#cpf-host .cpx-une-c')].map(e=>[e.querySelector('.cpx-une-l').textContent,((/cpxFiche\('([^']+)'/.exec(e.getAttribute('onclick'))||[])[1]||'')]);
  return {tri:cpf.tri.eval.k+cpf.tri.eval.s,bouton:document.querySelector('#cpf-host .cpx-tri .cpx-b span').textContent,
    phrase:(document.querySelector('#cpf-host .cpx-n small')||{}).textContent,
    entiers:anneaux.every(t=>/^\d+$/.test(t))&&anneaux.length===24,anneaux:anneaux.slice(0,8).join(' '),
    decroit:notes.every((n,i)=>!i||n<=notes[i-1]),premier:ids[0]===cpfTrierScore(L,-1)[0].id,
    distincts:notes.every((n,i)=>!i||notes[i-1]!==n||tour[i]>=tour[i-1]),prem:firmes.slice(0,6),
    popu:C.every(c=>c.querySelector('.cpx-popu'))&&C.map(c=>c.querySelector('.cpx-popu span').textContent).every(t=>['Très connue','Connue','Peu connue'].includes(t)),
    bulle:(C[0].querySelector('.cpf-ring')||{}).getAttribute?.('data-tip')||'',
    une,uneUn:une[0]&&une[0][1]===ids[0],uneTop:une.slice(1).every(x=>top.includes(x[1].split('|')[0])),
    barre:(()=>{const b=document.querySelector('#cpf-host .cpx-bar'),k=[...b.children].map(x=>Math.round(x.getBoundingClientRect().top));return Math.max(...k)-Math.min(...k)})(),
    barreD:[...document.querySelector('#cpf-host .cpx-bar').children].map(x=>{const r=x.getBoundingClientRect();return x.className.split(' ')[0]+':'+Math.round(r.top)+'/'+Math.round(r.width)}).join(' ')};
});
ok(po.tri==='note-1'&&po.bouton==='Score'&&/classés par score Minotor/.test(po.phrase),'le comparateur s’ouvre rangé par score Minotor (« '+po.bouton+' » sur le bouton du tri, « '+po.phrase+' »)');
ok(po.entiers&&po.decroit&&po.premier,'les anneaux en chiffres entiers, du meilleur score au moins bon ('+po.anneaux+')');
ok(po.distincts,'au même chiffre, une offre de chaque firme à son tour ('+po.prem.join(', ')+')');
ok(po.popu&&/^Score Minotor \d+\/10 — prix \d+, règles \d+, confiance \d+$/.test(po.bulle),'la popularité en mot sur chaque carte, le score détaillé dans la bulle de l’anneau ('+po.bulle+')');
ok(po.une.map(x=>x[0]).join('|').startsWith('Le meilleur score|')&&po.uneUn&&po.uneTop,'« À la une » : le meilleur score (la 1re carte), puis le moins cher et la plus forte remise chez les dix plus populaires ('+po.une.map(x=>x[0]+' → '+x[1].split('|')[0]).join(' · ')+')');
if(W>=1280)ok(po.barre<6,'la barre du comparateur tient sur une ligne avec « Score » ('+po.barre+(po.barre<6?'':' · '+po.barreD)+')');
// Le tri « Popularité » reste à un clic : une offre de chaque firme à son tour, les plus populaires d'abord ; DayTraders.com
// n'est pas dans les dix premières.
await p.click('#cpf-host .cpx-tri .cpx-b'); await p.waitForTimeout(150);
await p.click('#cpf-host .cpx-pop button:has-text("Popularité")'); await p.waitForTimeout(250);
const pp=await p.evaluate(()=>{
  const ids=[...document.querySelectorAll('#cpf-host .cpx-c-in')].map(e=>(/cpxFiche\('([^']+)'/.exec(e.getAttribute('onclick'))||[])[1]||'').map(x=>x.split('|')[0]);
  const F=[...new Set(cpfOffres('eval').filter(o=>(!cpf.marche||cpfMarcheDe(o.f)===cpf.marche)).map(o=>o.f))], sc=f=>cpfPop(f);
  const n1=[...new Set(ids)].length, prem=ids.slice(0,Math.min(n1,F.length));
  return {tri:cpf.tri.eval.k+cpf.tri.eval.s,distincts:new Set(prem).size===prem.length,ordre:prem.every((id,i)=>!i||sc(cpfFirme(prem[i-1]))>=sc(cpfFirme(id))),prem:prem.slice(0,5),dt:ids.slice(0,10).indexOf('daytraders')};
});
ok(pp.tri==='pop-1'&&pp.distincts&&pp.ordre&&pp.dt<0,'le tri « Popularité » : une offre de chaque firme, des plus populaires aux moins populaires, DayTraders.com hors des dix premières ('+pp.prem.join(', ')+')');
// La fiche dit le score détaillé et la popularité
await p.evaluate(()=>{cpf.tri.eval={k:'note',s:-1};cpxRe()}); await p.waitForTimeout(200);
await p.click('#cpf-host .cpx-c-in >> nth=0'); await p.waitForTimeout(300);
const fs=await p.evaluate(()=>{const e=document.querySelector('.cpx-sc');return e?{l:[...e.querySelectorAll('.cpx-sc-l b')].map(b=>b.textContent),n:[...e.querySelectorAll('.cpx-sc-l strong')].map(b=>b.textContent),popu:!!e.querySelector('.cpx-popu')}:null});
ok(fs&&fs.l.join('|')==='Le prix|Les règles|La confiance'&&fs.n.every(t=>/^\d+\/10$/.test(t))&&fs.popu,'la fiche : le score Minotor en trois parts et la popularité ('+JSON.stringify(fs)+')');
await shot('1b-fiche-score');
await p.evaluate(()=>cpxFermer()); await p.waitForTimeout(200);
// La fiche d'une offre
await clic('#cpf-host .cpx-c-in >> nth=0'); await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('#cpf-portail .cpx-dr .cpx-lec')&&document.querySelectorAll('#cpf-portail .cpx-kvs .cpf-kv').length>=10),'fiche : lecture Minotor et règles');
await shot('2-detail');
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.querySelector('#cpf-portail .cpx-dr')),'Échap ferme la fiche');
// Affiner : Drawdown → Trailing, puis l'intention Petit budget, puis une taille
await p.click('#cpf-host .cpx-b:has-text("Affiner")'); await p.waitForTimeout(250);
await shot('3-menu');
await p.click('#cpf-portail .cpx-gr:has(h4:has-text("Drawdown")) .cpx-ch:has-text("Trailing")'); await p.waitForTimeout(250);
await p.click('#cpf-portail .cpx-dr-f .cpf-btn.gold'); await p.waitForTimeout(250);
const tr=await info();
await p.click('#cpf-host .cpx-int-c:has-text("Petit budget")'); await p.waitForTimeout(250);
const bu=await info();
await p.click('#cpf-host .cpx-tailles button:has-text("50K")'); await p.waitForTimeout(250);
const ta=await info();
ok(+tr.compte<+I.compte&&+bu.compte<=+tr.compte&&+ta.compte<=+bu.compte,'filtres : '+I.compte+' → trailing '+tr.compte+' → budget '+bu.compte+' → 50K '+ta.compte);
ok(await p.evaluate(()=>document.querySelectorAll('#cpf-host .cpx-act').length===3),'trois filtres actifs en pastilles');
await p.click('#cpf-host .cpx-eff'); await p.waitForTimeout(250);
ok((await info()).compte===I.compte,'Tout effacer');
// Tri : score décroissant
await p.click('#cpf-host .cpx-tri .cpx-b'); await p.waitForTimeout(150);
await p.click('#cpf-host .cpx-pop button:has-text("Score Minotor")'); await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const n=[...document.querySelectorAll('#cpf-host .cpx-c .cpf-ring b')].map(b=>+b.textContent.replace(',','.'));return n.length>3&&n.every((x,i)=>!i||x<=n[i-1])}),'tri par score décroissant');
// Vue liste
await p.click('#cpf-host .cpx-vues button >> nth=1'); await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelectorAll('#cpf-host .cpx-l:not(.cpx-l-h)').length===24),'vue liste');
await p.click('#cpf-host .cpx-vues button >> nth=0'); await p.waitForTimeout(250);
await p.click('#cpf-host .cpx-tri .cpx-b'); await p.click('#cpf-host .cpx-pop button:has-text("Prix")'); await p.waitForTimeout(200);
// Afficher plus
await clic('#cpf-host .cpx-plus button'); await p.waitForTimeout(250);
ok((await info()).cartes===48,'Afficher plus : 48 cartes');
// Comparer : trois cartes, puis la fenêtre
await clic('#cpf-host .cpx-c >> nth=0 >> .cpx-cmp'); await clic('#cpf-host .cpx-c >> nth=2 >> .cpx-cmp'); await clic('#cpf-host .cpx-c >> nth=5 >> .cpx-cmp');
await p.waitForTimeout(300); await shot('4-selection');
await p.click('#cpf-host .cpf-selbar button:has-text("Comparer")'); await p.waitForTimeout(400);
const cw=await p.evaluate(()=>({lignes:document.querySelectorAll('#cpf-portail .cpx-cw-g .cpx-cw-r').length,cols:document.querySelectorAll('#cpf-portail .cpx-cw-o').length,
  rangs:[...document.querySelectorAll('#cpf-portail .cpx-cw-o .cpx-rang')].map(e=>e.textContent),best:document.querySelectorAll('#cpf-portail .cpx-cw-v.best').length,
  debord:(()=>{const b=document.querySelector('#cpf-portail .cpx-cw').getBoundingClientRect();return b.right>innerWidth+1||b.left<-1})()}));
ok(cw.lignes>=15&&cw.cols===3&&cw.rangs.length===3&&new Set(cw.rangs).size===3&&cw.best>0&&!cw.debord,'comparaison : '+JSON.stringify(cw));
ok(await p.evaluate(()=>{const r=[...document.querySelectorAll('#cpf-host .cpx-c>.cpx-rang')].slice(0,5).map(e=>+e.textContent.replace(/\D/g,''));return r.join(',')==='1,2,3,4,5'}),'classement sur les cartes : N°1, N°2, N°3…');
await shot('5-modal');
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
await p.click('#cpf-host .cpf-selbar .cpf-sel-a .cpf-x'); await p.waitForTimeout(200);
// Financé
await p.click('#cpf-host .cpx-seg button:has-text("Financé")'); await p.waitForTimeout(300);
const fi=await info();
ok(fi.cartes>0&&!fi.debord,'financé : '+JSON.stringify(fi));
await shot('6-finance');
// Le guide depuis une carte financée
await p.locator('#cpf-host .cpx-c >> nth=0 >> .cpx-lien').click(); await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelectorAll('#cpf-host .cpx-s').length===10&&!!document.querySelector('#cpf-host .cpx-ess')&&!/\?$/.test(document.querySelector('#cpf-host .cpx-s h2').textContent)&&!(document.documentElement.scrollWidth>innerWidth)),
  'guide : '+await p.evaluate(()=>document.querySelector('#cpf-host h1').textContent+' · '+document.querySelectorAll('#cpf-host .cpx-s').length+' sections, titres sans question'));
await shot('7-guide');
await shot('8-guide-complet',true);
await p.evaluate(()=>cpfAncre('finance')); await p.waitForTimeout(900);
console.log('sommaire actif :',await p.evaluate(()=>(document.querySelector('#cpf-host .cpf-g-toc a.on')||{}).textContent));
await p.evaluate(()=>cpfAller('guides')); await p.waitForTimeout(300);
await shot('9-guides');
const nG=await p.evaluate(()=>document.querySelectorAll('#cpf-host .cpx-gc').length);
await p.click('#cpf-host .cpx-gl-bar .cpx-ch:has-text("Promo en cours")'); await p.waitForTimeout(200);
const nP=await p.evaluate(()=>document.querySelectorAll('#cpf-host .cpx-gc').length);
// « Promo en cours » remplace le filtre du marché : ses guides se comptent sur toutes les firmes
const nT=await p.evaluate(()=>cpfFirmes().length);
ok(nG>=10&&nP>0&&nP<=nT,'guides : '+nG+' cartes, '+nP+' avec une promo (sur '+nT+' firmes)');
await p.click('#cpf-host .cpx-gl-bar .cpx-ch:has-text("Toutes")'); await p.waitForTimeout(150);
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
// Modifier un prix, enregistrer (publie aussi les données de départ) ; le score Minotor de la formule est calculé, pas saisi
// Aucune fenêtre du navigateur ne doit s'ouvrir : toutes sont dessinées par l'application.
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
// Liste de choix maison : Type DD de la première taille → STATIC, puis retour à TRAIL
await p.click('#cpf-adm .cpf-adm-gr tbody tr:nth-child(1) .cpf-choix'); await p.waitForTimeout(200);
await shot('11b-admin-choix');
await p.click('#cpf-choix-pop button:has-text("STATIC")'); await p.waitForTimeout(200);
console.log('choix :',await p.evaluate(()=>cpfAdm.edit.evals[0].tailles[0].ddType));
await p.click('#cpf-adm .cpf-adm-gr tbody tr:nth-child(1) .cpf-choix'); await p.click('#cpf-choix-pop button:has-text("TRAIL")'); await p.waitForTimeout(200);
await p.fill('#cpf-adm .cpf-adm-gr tbody tr:nth-child(1) td:nth-child(2) input','99');
ok(await p.evaluate(()=>{const c=[...document.querySelectorAll('#cpf-adm .pf-champ')].find(e=>e.textContent.startsWith('Score Minotor')), i=c&&c.querySelector('input');return !!i&&i.readOnly&&/^\d+\/10 · prix \d+, règles \d+, confiance \d+$/.test(i.value)}),'admin : le score Minotor de la formule, calculé et en lecture seule');
await p.click('#cpf-adm button:has-text("Enregistrer")'); await p.waitForTimeout(400);
await shot('11c-admin-fenetre');
await p.click('.cpf-dlg [data-ok]'); await p.waitForTimeout(800);
console.log('enregistré :',await p.evaluate(()=>({msg:cpfAdm.msg,src:cpf.src,docs:Object.keys(__db).filter(k=>k.startsWith('firmes/')).length,histo:Object.keys(__db).filter(k=>k.startsWith('firmesHisto/')).length,
  prix:__db['firmes/tradeday'].evals[0].tailles[0].prix})));
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Textes du guide")'); await p.waitForTimeout(300);
await shot('12-admin-textes');
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Infos")'); await p.waitForTimeout(300);
await shot('12b-admin-infos',true);
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Historique")'); await p.waitForTimeout(500);
console.log('historique :',await p.evaluate(()=>document.querySelectorAll('#cpf-adm .cpf-adm-tr.h').length+' version(s)'));
// Le comparateur lit maintenant Firestore
await p.evaluate(()=>{cpfAdm.edit=null;switchView('comparateur');cpfAller('liste')}); await p.waitForTimeout(400);
console.log('comparateur après enregistrement :',await p.evaluate(()=>{const o=cpfOffres('eval').find(o=>o.f.id==='tradeday');return cpf.src+' · '+o.p.nom+' '+o.l.t+' = '+o.l.prix+' · score '+cpfNote(o)}));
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
