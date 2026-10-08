// Discipline (ex-Risk Management) : reprise des règles par jour d'autrefois, bilan du soir
// par compte, « Tout est respecté », jours ‹ ›, fenêtre Configurer (tous / par compte,
// bibliothèque, horaires & contrats, aperçu), aucune fenêtre native.
//   node disc.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8441,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const auj=todayISO(), hier=(()=>{const d=new Date(auj+'T00:00:00');d.setDate(d.getDate()-1);return isoDay(d)})();
  const mk=(firm,disp,ph,x)=>Object.assign({propFirm:firm,size:50000,phase:ph,state:'active',displayName:disp,createdAt:'2026-09-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}},x||{});
  // Des trades dans les carnets : entrées de 15:31 à 16:40, surtout à 2 contrats, quelques-uns à 3.
  const tr=(n)=>Array.from({length:n},(_,i)=>{const m=931+Math.round(i*69/(n-1));return {id:'t'+i,sym:'MNQZ6',qty:i%5===0?3:2,sens:'L',ent:21000,sor:21004,brut:16,
    date:hier,t0:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':10',t1:'16:59:00',sec:60}});
  const regles=[{id:'r1',label:'Pas de revenge trading',desc:'Pause après une perte.'},{id:'r2',label:'Stop posé à chaque trade',desc:''}];
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{'A':mk('Apex','Apex 50K','challenge',{challenge:{target:3000,days:[],tv:{trades:tr(20)}}}),'B':mk('TradeDay','Tradeday 07','challenge'),'C':mk('Take Profit Trader','TPT PRO+ 11','funded',{live:true}),'X':mk('Apex','Apex cramé','challenge',{state:'blown'})},
    liens:[{id:'g1',nom:'Tradeday × 2',comptes:['A','B']}],
    risk:{rules:regles,rulesJour:{1:regles.concat([{id:'r9',label:'Lundi : une seule séance',desc:''}])},
      comptes:{C:{horaires:[{de:'15:30',a:'17:00'}],clip:2,parJour:{}}},
      days:{[hier]:{checks:{'rule:r1':true},conclusion:'Bien',verdict:'ok'}}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('risk');
});
await p.waitForTimeout(900);
const reg=await p.evaluate(()=>riskData().regles.map(r=>r.id+':'+(r.jours||[]).join('')).join(' '));
ok(/r1:/.test(reg)&&/r2:/.test(reg)&&/r9:1\b/.test(reg)&&!/r1:\d/.test(reg),'règles reprises (r1, r2 tous les jours ; r9 le lundi) : '+reg);
const nav=await p.evaluate(()=>document.querySelector('.nav-item[data-view="risk"]').innerText.trim());
ok(/^Discipline/.test(nav),'menu : '+nav);
const c0=await p.evaluate(()=>({h1:document.querySelector('#dsc h1').innerText,cartes:[...document.querySelectorAll('#dsc .dsc-carte .dsc-c-t b')].map(b=>b.innerText),
  its:document.querySelectorAll('#dsc .dsc-it').length,pct:document.querySelector('.dsc-an-c b').innerText}));
ok(/Aujourd’hui, as-tu tenu parole/.test(c0.h1)&&c0.cartes[0]==='Pour tous les comptes'&&c0.cartes.includes('TPT PRO+ 11')&&!c0.cartes.includes('Apex cramé'),'page : '+JSON.stringify(c0));
await p.screenshot({path:S+'shots/disc_'+W+'.png',fullPage:true});
// Cocher une règle
await p.locator('#dsc .dsc-it').first().click();await p.waitForTimeout(300);
const c1=await p.evaluate(()=>{const d=riskData().days[todayISO()];return {n:Object.keys(d.checks).length,v:d.verdict,auto:!!d.vAuto,on:document.querySelectorAll('#dsc .dsc-it.on').length,pct:document.querySelector('.dsc-an-c b').innerText}});
ok(c1.n===1&&c1.on===1&&c1.auto&&c1.v==='ko','une case cochée, verdict auto : '+JSON.stringify(c1));
// Tout est respecté
await p.click('#dsc .dsc-act .dsc-btn:not(.dore)');await p.waitForTimeout(400);
const c2=await p.evaluate(()=>({pct:document.querySelector('.dsc-an-c b').innerText,parfait:!!document.querySelector('.dsc-hero.parfait'),v:riskData().days[todayISO()].verdict,serie:document.querySelector('.dsc-k b').innerText,h1:document.querySelector('#dsc h1').innerText}));
ok(/100/.test(c2.pct)&&c2.parfait&&c2.v==='ok'&&/Journée parfaite/.test(c2.h1),'tout est respecté : '+JSON.stringify(c2));
ok(/^2 jours/.test(c2.serie),'série : hier parfait + aujourd’hui = '+c2.serie);
// Mot du soir : plus de boutons de verdict, le verdict suit les cases
ok(await p.evaluate(()=>!document.querySelector('#dsc .dsc-verd')),'pas de boutons Respecté / Partiel / Non respecté');
await p.fill('#dsc-note','Bonne séance, un trade de trop.');await p.waitForTimeout(800);
const c3=await p.evaluate(()=>{const d=riskData().days[todayISO()];return {v:d.verdict,auto:!!d.vAuto,c:d.conclusion}});
ok(c3.v==='ok'&&c3.auto&&/trade de trop/.test(c3.c),'mot du soir enregistré, verdict d’après les cases : '+JSON.stringify(c3));
await p.locator('#dsc .dsc-it.on').first().click();await p.waitForTimeout(300);
ok(await p.evaluate(()=>riskData().days[todayISO()].verdict==='partial'),'une case décochée : le verdict suit (partiel)');
// Hier, puis demain
await p.click('#dsc .dsc-nav .dsc-nb:first-child');await p.waitForTimeout(300);
ok(/Le bilan du/.test(await p.textContent('#dsc h1')),'jour précédent : '+await p.textContent('#dsc h1'));
await p.evaluate(()=>dscOuvrirJour(todayISO()));await p.click('#dsc .dsc-nav .dsc-nb:nth-child(3)');await p.waitForTimeout(300);
const c4=await p.evaluate(()=>({h1:document.querySelector('#dsc h1').innerText,dis:document.querySelectorAll('#dsc .dsc-it[disabled]').length,tot:document.querySelectorAll('#dsc .dsc-it').length}));
ok(/demain/.test(c4.h1)&&c4.dis===c4.tot&&c4.tot>0,'demain : cases à cocher le soir venu '+JSON.stringify(c4));
await p.evaluate(()=>dscOuvrirJour(todayISO()));await p.waitForTimeout(300);
// Configurer : tous les comptes
await p.click('#dsc .dsc-act .dsc-btn.dore');await p.waitForSelector('#dsc-cfg.on');
await p.waitForTimeout(400);await p.screenshot({path:S+'shots/disc_cfg_'+W+'.png'});
const t0=await p.evaluate(()=>[...document.querySelectorAll('#dsc-cfg .cpa-tabs button')].map(b=>b.innerText.replace(/\d+$/,'').trim()+(b.classList.contains('on')?'*':'')).join(','));
ok(t0==='Règles*,Mes règles','tous les comptes : « Règles » par défaut, puis « Mes règles » ('+t0+')');
await p.click('#dsc-cfg .cpa-tabs button:nth-child(2)');await p.waitForTimeout(200);
const ap0=await p.evaluate(()=>document.querySelector('#dsc-cfg .cpa-lot-h span').innerText);
await p.fill('#dsc-new','Pas plus de 3 trades par séance');await p.press('#dsc-new','Enter');await p.waitForTimeout(200);
const r1=await p.evaluate(()=>DSC.cfg.B.regles.find(r=>/3 trades/.test(r.label)));
ok(r1&&!r1.accounts.length,'règle ajoutée pour tous les comptes');
const ap1=await p.evaluate(()=>document.querySelector('#dsc-cfg .cpa-lot-h span').innerText);
ok(parseInt(ap1)===parseInt(ap0)+1,'aperçu : '+ap0+' → '+ap1);
// Bibliothèque : Mental (2 règles), Horaires (3 sessions), Clip size (lu dans les trades), Routine
await p.click('#dsc-cfg .cpa-tabs button:nth-child(1)');await p.waitForTimeout(200);
const bib=await p.evaluate(()=>({cats:[...document.querySelectorAll('#dsc-cfg .dsc-bc>.cpa-lab')].map(e=>e.childNodes[1].textContent.trim()),
  mental:[...document.querySelectorAll('#dsc-cfg .dsc-bc:nth-of-type(4) .dsc-b b')].map(b=>b.innerText),
  hor:[...document.querySelectorAll('#dsc-cfg .dsc-bc:nth-of-type(2) .dsc-b:not(.dsc-hman)')].map(b=>b.querySelector('b').innerText+' '+b.querySelector('.dsc-b-tag').innerText+' '+b.querySelector('span').innerText),
  clip:document.querySelector('#dsc-clip').innerText.replace(/\s+/g,' '),
  rep:[...document.querySelectorAll('#dsc-clip .dsc-cr')].map(b=>b.innerText.replace(/\s+/g,' ')),
  v:document.querySelector('#dsc-clip input').value}));
ok(bib.cats.join(',')==='Routine,Horaires,Clip size,Mental','catégories : '+bib.cats.join(', '));
ok(bib.mental.join(',')==='Pas de revenge trading,Pas d’overtrading','Mental : '+bib.mental.join(', '));
ok(bib.hor.length===3&&/^Session Européenne 09:00 → 15:30/.test(bib.hor[0])&&/^Session US 15:30 → 22:00.*100 % de tes trades/.test(bib.hor[1])&&/^Session Asian 00:00 → 09:00/.test(bib.hor[2]),'Horaires : '+bib.hor.map(x=>x.slice(0,60)).join(' | '));
ok(await p.evaluate(()=>[...document.querySelectorAll('#dsc-cfg .dsc-bc:nth-of-type(1) .dsc-b b')].map(b=>b.innerText).join(','))==='Équation du risque remplie,Journal de trading rempli','Routine : équation du risque et journal de trading');
ok(bib.v==='2'&&/habituel : 2 contrats, 80 %/.test(bib.clip)&&/plus gros que tu as pris : 3 contrats/.test(bib.clip)&&bib.rep.join('|')==='2 contrats 80 %|3 contrats 20 %','Clip size : réglé sur le clip habituel, répartition gardée ('+bib.rep.join(' | ')+')');
// Tes propres horaires, saisis à la main (pour tous les comptes : une règle)
await p.evaluate(()=>{DSC.cfg.hm={de:'10:00',a:'11:30'};dscCfgHorairePerso()});await p.waitForTimeout(200);
const hm=await p.evaluate(()=>({r:DSC.cfg.B.regles.some(r=>r.label==='Trader uniquement de 10:00 à 11:30'&&!r.accounts.length),
  chip:[...document.querySelectorAll('#dsc-cfg .dsc-hman .dsc-r-cp')].map(e=>e.innerText.replace(/×/,'').trim())}));
ok(hm.r&&hm.chip.join()==='10:00 → 11:30','horaires à la main → règle pour tous : '+JSON.stringify(hm));
await p.evaluate(()=>{DSC.cfg.hm={de:'12:00',a:'12:00'};dscCfgHorairePerso()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>!DSC.cfg.B.regles.some(r=>/12:00 à 12:00/.test(r.label))),'début = fin : refusé');
await p.screenshot({path:S+'shots/disc_biblio_tous_'+W+'.png'});
await p.click('#dsc-cfg .dsc-hman .dsc-r-cp button');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!DSC.cfg.B.regles.some(r=>/10:00 à 11:30/.test(r.label))),'la croix retire ces horaires');
await p.click('#dsc-clip .cp-or');await p.waitForTimeout(200);
ok(await p.evaluate(()=>DSC.cfg.B.regles.some(r=>r.label==='2 contrats au maximum'&&!r.accounts.length)&&!!document.querySelector('#dsc-clip .dsc-clip-ok')),'pour tous les comptes, le clip devient une règle (« Réglé »)');
await p.click('#dsc-clip .cpa-qte button:last-child');await p.waitForTimeout(100);
ok(await p.evaluate(()=>document.querySelector('#dsc-clip input').value==='3'&&/Mettre à jour/.test(document.querySelector('#dsc-clip .cp-or').innerText)),'+ : 3 contrats, « Mettre à jour »');
await p.click('#dsc-clip .cp-or');await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const l=DSC.cfg.B.regles.filter(r=>/contrats? au maximum$/.test(r.label)&&!r.accounts.length);return l.length===1&&l[0].label==='3 contrats au maximum'}),'la règle de taille est mise à jour, pas doublée');
await p.click('#dsc-clip .cpa-qte button:first-child');await p.click('#dsc-clip .cpa-qte button:first-child');await p.waitForTimeout(100);
ok(await p.evaluate(()=>document.querySelector('#dsc-clip input').value==='1'),'− : 1 contrat');
await p.locator('#dsc-clip .dsc-cr').first().click();await p.waitForTimeout(100);
ok(await p.evaluate(()=>document.querySelector('#dsc-clip input').value==='2'),'un clic sur la répartition règle la valeur');
await p.screenshot({path:S+'shots/disc_clip_'+W+'.png'});
await p.click('#dsc-cfg .cpa-tabs button:nth-child(2)');await p.waitForTimeout(200);
// Plusieurs jours d'un coup : « Semaine », puis une règle ajoutée vaut du lundi au vendredi
await p.click('#dsc-cfg .dsc-apj-p button:nth-child(2)');await p.waitForTimeout(200);
const j1=await p.evaluate(()=>({J:DSC.cfg.jours.join(''),sous:document.querySelector('#dsc-cfg .cpa-lot-h span').innerText,on:document.querySelectorAll('#dsc-cfg .dsc-apj-j button.on').length}));
ok(j1.J==='12345'&&j1.on===5&&/du lundi au vendredi/.test(j1.sous),'« Semaine » : 5 jours choisis ('+j1.sous+')');
await p.fill('#dsc-new','Pas de trade le vendredi après 18h');await p.press('#dsc-new','Enter');await p.waitForTimeout(200);
ok(await p.evaluate(()=>DSC.cfg.B.regles.find(r=>/vendredi après/.test(r.label)).jours.join('')==='12345'),'la règle ajoutée vaut pour ces 5 jours');
await p.click('#dsc-cfg .dsc-apj-j button:nth-child(1)');await p.click('#dsc-cfg .dsc-apj-j button:nth-child(2)');await p.waitForTimeout(200);
ok(await p.evaluate(()=>DSC.cfg.jours.join('')==='345'&&/\bM J V\b|M J V/.test('M J V')),'un clic retire un jour (mercredi, jeudi, vendredi restent)');
await p.screenshot({path:S+'shots/disc_jours_'+W+'.png'});
await p.click('#dsc-cfg .dsc-apj-p button:nth-child(1)');await p.waitForTimeout(200);
ok(await p.evaluate(()=>DSC.cfg.jours.length===7),'« Tous » : retour à toute la semaine');
await p.evaluate(()=>DSC.cfg.B.regles=DSC.cfg.B.regles.filter(r=>!/vendredi après/.test(r.label)));await p.evaluate(()=>dscCfgRendre());
// Jours : la retirer le samedi et le dimanche
const rid=r1.id;
await p.evaluate(id=>{dscCfgJour(id,6);dscCfgJour(id,0)},rid);await p.waitForTimeout(150);
ok(await p.evaluate(id=>DSC.cfg.B.regles.find(r=>r.id===id).jours.sort().join(''),rid)==='12345','en semaine seulement');
// Par compte : le groupe, la bibliothèque, horaires & contrats
await p.click('#dsc-cfg .cpa-mode button:nth-child(2)');await p.waitForTimeout(200);
const t1=await p.evaluate(()=>[...document.querySelectorAll('#dsc-cfg .cpa-tabs button')].map(b=>b.innerText.replace(/\d+$/,'').trim()+(b.classList.contains('on')?'*':'')).join(','));
ok(t1==='Choix du compte*,Règles,Mes règles','par compte, plus d’onglet Horaires & contrats : '+t1);
await p.click('#dsc-cfg .cpa-grp');await p.waitForTimeout(200);
await p.screenshot({path:S+'shots/disc_choix_'+W+'.png'});
await p.click('#dsc-cfg .dsc-suite .cp-or');await p.waitForTimeout(200);
ok(await p.evaluate(()=>DSC.cfg.ong==='biblio'&&/Pour\s*Apex 50K\s*Tradeday 07/.test(document.querySelector('#dsc-cfg .dsc-pour').innerText)),'« Continuer vers les règles », comptes rappelés en tête');
ok(await p.evaluate(()=>DSC.cfg.sel.sort().join(','))==='A,B','groupe linké choisi d’un clic');
await p.screenshot({path:S+'shots/disc_biblio_'+W+'.png'});
await p.locator('#dsc-cfg .dsc-b',{hasText:'Pas de revenge trading'}).first().click();await p.waitForTimeout(200);
const r2=await p.evaluate(()=>DSC.cfg.B.regles.find(r=>/revenge/.test(r.label)&&r.accounts.length));
ok(r2&&r2.accounts.sort().join(',')==='A,B','règle Mental de la bibliothèque pour les 2 comptes du groupe');
// Depuis « Règles » : tes propres horaires et le clip size vont dans la fiche des 2 comptes
await p.evaluate(()=>{DSC.cfg.hm={de:'15:30',a:'17:30'};dscCfgHorairePerso()});await p.waitForTimeout(150);
await p.evaluate(()=>{dscCfgClipVal(2);dscCfgClipAppliquer()});await p.waitForTimeout(150);
await p.screenshot({path:S+'shots/disc_fiche_'+W+'.png'});
const f=await p.evaluate(()=>['A','B'].map(n=>{const F=DSC.cfg.B.comptes[n];return F.clip+'|'+F.horaires.map(h=>h.de+'-'+h.a).join(',')}).join(' '));
ok(f==='2|15:30-17:30 2|15:30-17:30','2 contrats et une fenêtre pour les 2 comptes : '+f);
// Horaires à la main par compte : dans la fiche des comptes choisis
await p.evaluate(()=>dscCfgOnglet('biblio'));await p.waitForTimeout(150);
await p.evaluate(()=>{DSC.cfg.hm={de:'09:30',a:'10:15'};dscCfgHorairePerso()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>['A','B'].every(n=>DSC.cfg.B.comptes[n].horaires.some(h=>h.de==='09:30'&&h.a==='10:15'))),'horaires à la main dans la fiche des 2 comptes');
await p.evaluate(()=>dscCfgHorairePersoSuppr('09:30','10:15'));await p.waitForTimeout(150);
// Trading par compte : la fenêtre et le clip vont dans la fiche des comptes choisis
await p.evaluate(()=>dscCfgOnglet('biblio'));await p.waitForTimeout(200);
await p.evaluate(()=>{const l=DSC.cfg.tr.l;dscCfgTrading(l.findIndex(x=>x.type==='h'&&x.titre==='Session US'))});await p.waitForTimeout(150);
await p.evaluate(()=>{dscCfgClipVal(3);dscCfgClipAppliquer()});await p.waitForTimeout(150);
const f2=await p.evaluate(()=>['A','B'].map(n=>{const F=DSC.cfg.B.comptes[n];return F.clip+'|'+F.horaires.map(h=>h.de+'-'+h.a).join(',')}).join(' '));
ok(f2==='3|15:30-17:30,15:30-22:00 3|15:30-17:30,15:30-22:00','par compte : fenêtre et clip dans la fiche : '+f2);
ok(await p.evaluate(()=>DSC.cfg.tr.l.some(x=>x.titre==='Session US'&&x.deja)&&!!document.querySelector('#dsc-clip .dsc-clip-ok')),'Session US « Ajoutée », clip « Réglé »');
await p.screenshot({path:S+'shots/disc_biblio_'+W+'.png'});
// Enregistrer
await p.click('#dsc-cfg .cpa-go');await p.waitForTimeout(500);
const c5=await p.evaluate(()=>({on:!!document.querySelector('#dsc-cfg.on'),regles:riskData().regles.length,
  cartes:[...document.querySelectorAll('#dsc .dsc-carte .dsc-c-t b')].map(b=>b.innerText),
  itA:riskItems(todayISO()).filter(x=>x.compte==='A').map(x=>x.label).join(' | ')}));
ok(!c5.on&&c5.cartes.includes('Apex 50K')&&/3 contrats au maximum/.test(c5.itA)&&/revenge/.test(c5.itA)&&/fenêtre/.test(c5.itA),'enregistré, la page suit : '+JSON.stringify(c5));
// La croix d'une carte : effacer les règles d'Apex 50K (la règle partagée reste pour Tradeday 07)
await p.click('#dsc .dsc-carte:has(.dsc-c-t b:text-is("Apex 50K")) .dsc-c-x');await p.waitForTimeout(400);
ok(/Effacer les règles de Apex 50K/.test(await p.evaluate(()=>document.body.innerText)),'croix : confirmation maison');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(b=>/^Effacer$/.test(b.textContent.trim()));b&&b.click()});await p.waitForTimeout(500);
const c6=await p.evaluate(()=>({cartes:[...document.querySelectorAll('#dsc .dsc-carte .dsc-c-t b')].map(b=>b.innerText),A:riskItems(todayISO()).filter(x=>x.compte==='A').length,
  B:riskItems(todayISO()).filter(x=>x.compte==='B').map(x=>x.label).join(' | '),fiche:!!riskData().comptes.A}));
ok(!c6.cartes.includes('Apex 50K')&&c6.A===0&&!c6.fiche&&/revenge/.test(c6.B)&&/contrats/.test(c6.B),'Apex 50K sans règles, Tradeday 07 garde les siennes : '+JSON.stringify(c6));
// Et la carte « Pour tous les comptes »
const nGen=await p.evaluate(()=>riskData().regles.filter(r=>!(r.accounts||[]).length).length);
await p.click('#dsc .dsc-carte:first-child .dsc-c-x');await p.waitForTimeout(400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(b=>/^Effacer$/.test(b.textContent.trim()));b&&b.click()});await p.waitForTimeout(500);
ok(nGen>0&&await p.evaluate(()=>!riskData().regles.some(r=>!(r.accounts||[]).length)&&![...document.querySelectorAll('#dsc .dsc-carte .dsc-c-t b')].some(b=>b.innerText==='Pour tous les comptes')),'règles pour tous effacées ('+nGen+')');
// Fermer sans enregistrer : fenêtre maison
await p.click('#dsc .dsc-act .dsc-btn.dore');await p.waitForSelector('#dsc-cfg.on');
await p.click('#dsc-cfg .cpa-tabs button:nth-child(2)');await p.waitForTimeout(150);
await p.fill('#dsc-new','Brouillon');await p.press('#dsc-new','Enter');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(/Fermer sans enregistrer/.test(await p.evaluate(()=>document.body.innerText)),'Échap avec des changements : confirmation maison');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(b=>/^Fermer$/.test(b.textContent.trim()));b&&b.click()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('#dsc-cfg.on')&&!riskData().regles.some(r=>r.label==='Brouillon')),'fermé sans enregistrer le brouillon');
// Depuis le calendrier : la journée d'hier
await p.evaluate(()=>{switchView('calendar');const d=new Date(todayISO()+'T00:00:00');d.setDate(d.getDate()-1);openRiskDay(isoDay(d))});await p.waitForTimeout(500);
ok(await p.evaluate(()=>currentView==='risk'&&/Le bilan du/.test(document.querySelector('#dsc h1').innerText)),'openRiskDay ouvre la Discipline à la bonne date');
await p.evaluate(()=>dscOuvrirJour(todayISO()));await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/disc_apres_'+W+'.png',fullPage:true});
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs.slice(0,5):'NO ERRORS');
await fin();
