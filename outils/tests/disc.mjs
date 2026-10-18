// Discipline (ex-Risk Management), au style d'Apple (plus de matière certificat) : reprise des règles par jour d'autrefois ; l'en-tête
// (le jour ‹ ›, « Aujourd'hui », « Configurer » en verre doré, seul or de la page) ; le pupitre (la question du soir, le
// score, le cadran — une case par règle —, le verdict sous l'anneau, la courbe et le code-barres des 35 derniers jours,
// cinq instruments) ; la checklist du soir par compte (cocher, « Tout est respecté », la croix qui efface une carte) ;
// cocher allume la ligne et sa case du cadran, le focus clavier reste sur la règle ; le mot du soir ; les cinq semaines
// et la règle par règle (un clic sur un jour l'ouvre) ; la fenêtre Configurer (tous / par compte, bibliothèque, horaires
// & contrats, aperçu) ; l'arrivée animée, rien en mouvement réduit ; rien ne déborde, aucune bulle title, aucun menu ni
// case natifs, aucune fenêtre native, cibles de 40 px au doigt ; l'état sans aucune règle.
//   node disc.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8441,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// Rien ne sort de la page ni de son hôte (les décors aria-hidden, découpés par leur plaque, ne comptent pas).
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], h=document.getElementById('dsc').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#dsc *').forEach(e=>{if(e.closest('[aria-hidden="true"],svg'))return;const r=e.getBoundingClientRect();if(!r.width)return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
// Les règles de la maison : aucune bulle title, aucun menu ni case natifs ; au doigt (sous 860 px), des cibles de 40 px.
// La matière du certificat (fond vert, orange ou rouge sombre : la lueur de coin à 17 % sur le fond noir) ne reste qu'aux
// cartes certificat (style d'Apple) : la Discipline n'en a plus aucune ; s'il en revenait, texte, chiffres et icônes y seraient blancs.
const blancSurCertificat=()=>p.evaluate(()=>{
  const teinte=c=>{const m=String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);if(!m)return 0;const v=[+m[1],+m[2],+m[3]];return Math.max(...v)-Math.min(...v)};
  const out=[];let n=0;
  document.querySelectorAll('#dsc *,#dsc-cfg *').forEach(e=>{
    const s=getComputedStyle(e);if(s.display==='none'||!/rgba\((48, 209, 88|255, 69, 58|255, 159, 67), 0\.17\)/.test(s.backgroundImage))return;
    if(!e.getBoundingClientRect().width)return;n++;
    [e,...e.querySelectorAll('*')].forEach(x=>{
      if(x.closest('.jd-flogo,img'))return;const cs=getComputedStyle(x);
      const txt=[...x.childNodes].some(z=>z.nodeType===3&&z.textContent.trim());
      if(txt&&teinte(cs.color)>30)out.push((x.getAttribute('class')||x.tagName).split(' ')[0]+' texte '+cs.color);
      if(x.tagName==='svg'&&cs.stroke!=='none'&&teinte(cs.stroke)>30)out.push((e.getAttribute('class')||'').split(' ')[0]+' icône '+cs.stroke);
    });
  });
  return {n,out:[...new Set(out)].slice(0,8)};
});
const reglesMaison=()=>p.evaluate(()=>({title:document.querySelectorAll('#dsc [title]').length,natif:document.querySelectorAll('#dsc select,#dsc input[type=checkbox]').length,
  petits:innerWidth<860?[...document.querySelectorAll('#dsc button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&!b.disabled&&(r.height<39.5||r.width<39.5)})
    .map(b=>String(b.className).split(' ')[0]+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)):[]}));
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
  switchView('home');switchView('risk');
});
await p.waitForTimeout(900);
const HIER=await p.evaluate(()=>{const d=new Date(todayISO()+'T00:00:00');d.setDate(d.getDate()-1);return isoDay(d)});
const reg=await p.evaluate(()=>riskData().regles.map(r=>r.id+':'+(r.jours||[]).join('')).join(' '));
ok(/r1:/.test(reg)&&/r2:/.test(reg)&&/r9:1\b/.test(reg)&&!/r1:\d/.test(reg),'règles reprises (r1, r2 tous les jours ; r9 le lundi) : '+reg);
const nav=await p.evaluate(()=>document.querySelector('.nav-item[data-view="risk"]').innerText.trim());
ok(/^Discipline/.test(nav),'menu : '+nav);
// Les fonctions dont dépendent les autres modules (Mode Trading, équation, statistiques, monde, objectifs) sont là.
ok(await p.evaluate(()=>['dscTenu','dscParfait','dscScoreDe','dscVerdictAuto','dscRegles','dscId','dscPhaseDe','dscItemsDe','dscRendre','dscMajNav','dscToast','dscCfgOuvrir','dscCfgFermer','dscOuvrirJour','openRiskDay','riskItems','mtDscEtat','eqCocherDiscipline']
  .every(f=>typeof window[f]==='function')),'les fonctions partagées (dscTenu, dscParfait, mtDscEtat, eqCocherDiscipline…) sont là');

// 1. L'arrivée et le pupitre
const c0=await p.evaluate(HIER=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const it=riskItems(todayISO()), code=qa('#dsc .dsc-code i'), dore=qa('#dsc .dore'), cfg=q('#dsc-cfg-b');
  return {hote:!!q('#view-risk.active #dsc[data-casse="non"] #dsc-salle'),anim:q('#dsc').classList.contains('dsc-anim'),
    titre:q('#dsc .dsc-titre').innerText,h1:q('#dsc h1').innerText,cartes:qa('#dsc .dsc-carte .dsc-c-t b').map(b=>b.innerText),its:qa('#dsc .dsc-it').length,tot:it.length,
    mot:q('#dsc .dsc-s-mot').textContent,jour:new Date(todayISO()+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long'}),
    sc:q('#dsc .dsc-sc b').textContent+' '+q('#dsc .dsc-sc span').textContent,pct:q('#dsc .dsc-cad-c b').innerText,
    cases:qa('#dsc .dsc-cad-s .sg').length,casesOn:qa('#dsc .dsc-cad-s .sg.on').length,pill:q('#dsc .dsc-s-c .dsc-v').textContent,
    ks:qa('#dsc .dsc-k .dsc-k-h').map(e=>e.textContent.trim()).join(','),
    code:code.length,auj:code[code.length-1].className,hier:(q('#dsc .dsc-code i[data-iso="'+HIER+'"]')||{}).className,
    tenus:code.filter(i=>!i.classList.contains('vide')).length,courbe:q('#dsc .dsc-cb').className,
    mj:qa('#dsc .dsc-mj').length,ms:qa('#dsc .dsc-ms').length,mjAuj:(q('#dsc .dsc-mj.auj')||{}).dataset.iso,mjHier:(q('#dsc .dsc-mj[data-iso="'+HIER+'"]')||{}).className,
    dore:dore.length,cfgDore:cfg.classList.contains('dore'),cfgCouleur:getComputedStyle(cfg).color}},HIER);
ok(c0.hote&&c0.anim,'la page arrive : un seul hôte #dsc (data-casse="non"), le pupitre, l’arrivée animée (dsc-anim)');
ok(/Aujourd’hui, as-tu tenu parole/.test(c0.titre)&&c0.h1==='Discipline'&&c0.cartes[0]==='Pour tous les comptes'&&c0.cartes.includes('TPT PRO+ 11')&&!c0.cartes.includes('Apex cramé'),
  'page : '+JSON.stringify({titre:c0.titre,cartes:c0.cartes,its:c0.its}));
ok(c0.mot.toLowerCase()===c0.jour&&c0.sc==='0 / '+c0.tot&&/^0\s*%$/.test(c0.pct)&&c0.cases===c0.tot&&!c0.casesOn&&/Bilan à faire/.test(c0.pill),
  'pupitre : le jour en mot géant ('+c0.mot+'), score '+c0.sc+', cadran de '+c0.cases+' cases, '+c0.pct+', « '+c0.pill+' »');
ok(c0.ks==='Série,Moyenne,Jours parfaits,Règles du jour,Comptes suivis','cinq instruments : '+c0.ks);
ok(c0.code===35&&/\bvide\b/.test(c0.auj)&&/\bauj\b/.test(c0.auj)&&/\bok\b/.test(c0.hier)&&c0.tenus===1&&/\bvide\b/.test(c0.courbe),
  'code-barres : 35 jours, hier parfait, aujourd’hui sans bilan ('+c0.tenus+' bilan), la courbe attend un deuxième bilan');
ok(c0.mj===35&&c0.ms===5&&c0.mjAuj===await p.evaluate(()=>todayISO())&&/\bok\b/.test(c0.mjHier),'cinq semaines : 35 cases, 5 bilans de semaine, aujourd’hui marqué, hier parfait');
ok(c0.dore===1&&c0.cfgDore&&c0.cfgCouleur==='rgb(241, 219, 148)','« Configurer » : la seule action en verre doré ('+c0.cfgCouleur+')');
await p.screenshot({path:S+'shots/disc_'+W+'.png',fullPage:true});
// La forme simplifiée (choix de l'utilisateur, 15 octobre 2026 : « plus simple, plus clair, sans rien enlever ») : les phrases
// d'explication ne sont plus en vue — un lecteur d'écran les lit, une bulle les montre — ; les chiffres, les cases et les actions restent.
const simple=await p.evaluate(()=>{const vu=e=>{if(!e||!e.getClientRects().length)return false;for(let x=e;x&&x.id!=='dsc';x=x.parentElement)if(x.classList.contains('dsc-sr'))return false;return true};
  const qa=s=>[...document.querySelectorAll(s)];
  return {vus:qa('#dsc .dsc-tete-t p,#dsc .dsc-s-g .dsc-lab,#dsc .dsc-sous,#dsc .dsc-k em,#dsc .dsc-liste .dsc-pl-t em,#dsc .dsc-soir .dsc-pl-t em,#dsc .dsc-sem .dsc-pl-t em,#dsc .dsc-rr-p .dsc-pl-t em,#dsc .dsc-ms small,#dsc .dsc-s-d .dsc-lab em').filter(vu).map(e=>e.textContent.slice(0,30)),
    lus:qa('#dsc .dsc-sr').length,
    bulles:{k:qa('#dsc .dsc-k[data-tip]').length,ms:qa('#dsc .dsc-ms[data-tip]').length,h1:!!document.querySelector('#dsc h1[data-tip]'),
      frise:(document.querySelector('#dsc .dsc-s-d .dsc-lab')||{getAttribute:()=>''}).getAttribute('data-tip')||'',
      moy:(document.querySelector('#dsc .dsc-k.moy')||{getAttribute:()=>''}).getAttribute('data-tip')||''},
    restent:{titre:!!document.querySelector('#dsc .dsc-titre'),sc:!!document.querySelector('#dsc .dsc-sc b'),cad:!!document.querySelector('#dsc .dsc-cad'),
      its:qa('#dsc .dsc-it').length,tout:!!document.querySelector('#dsc-tout'),vals:qa('#dsc .dsc-k b').length}}});
ok(!simple.vus.length&&simple.lus>=12,'la forme simplifiée : aucune phrase d’explication en vue ('+simple.lus+' lues par un lecteur d’écran)'+(simple.vus.length?' — en vue : '+simple.vus.join(' | '):''));
ok(simple.bulles.k===5&&simple.bulles.ms===5&&simple.bulles.h1&&/bilan/.test(simple.bulles.frise)&&/30 jours|pas encore de bilan/.test(simple.bulles.moy),
  'rien n’est perdu : chaque instrument, chaque semaine, le titre et les 35 jours ont leur bulle (« '+simple.bulles.moy+' »)');
ok(simple.restent.titre&&simple.restent.sc&&simple.restent.cad&&simple.restent.its===c0.tot&&simple.restent.tout&&simple.restent.vals===5,'les chiffres, l’anneau, les règles à cocher et « Tout est respecté » restent en vue');

// 2. Cocher une règle : la ligne et sa case du cadran s'allument, le score suit, le verdict aussi
const k1=await p.evaluate(()=>document.querySelector('#dsc .dsc-it').dataset.k);
await p.locator('#dsc .dsc-it').first().click();await p.waitForTimeout(250);
const c1=await p.evaluate(k=>{const d=riskData().days[todayISO()], q=s=>document.querySelector(s), e=CSS.escape(k);
  return {n:Object.keys(d.checks).length,v:d.verdict,auto:!!d.vAuto,on:document.querySelectorAll('#dsc .dsc-it.on').length,
    ligne:q('#dsc .dsc-it[data-k="'+e+'"]').className,cas:q('#dsc .dsc-cad-s .sg[data-k="'+e+'"]').getAttribute('class'),
    pill:q('#dsc .dsc-s-c .dsc-v').textContent,ton:q('#dsc-salle').className,tot:document.querySelectorAll('#dsc .dsc-it').length}},k1);
// le score et l'anneau vont de l'ancienne valeur à la nouvelle : on les lit une fois arrivés
await p.waitForTimeout(300);await p.waitForFunction(()=>{const s=document.querySelector('#dsc .dsc-cad-c b span[data-val]'), b=document.querySelector('#dsc .dsc-sc b[data-val]');return (!s||s.textContent===s.dataset.val)&&(!b||b.textContent===b.dataset.val)},null,{timeout:4000}).catch(()=>{});
const c1b=await p.evaluate(()=>({sc:document.querySelector('#dsc .dsc-sc b').textContent,pct:document.querySelector('#dsc .dsc-cad-c b').innerText.replace(/\s+/g,' ')}));
ok(c1.n===1&&c1.on===1&&c1.auto&&c1.v==='ko','une case cochée, verdict auto : '+JSON.stringify({n:c1.n,v:c1.v,on:c1.on}));
ok(/\bon\b/.test(c1.ligne)&&/\bvient\b/.test(c1.ligne)&&/\bon\b/.test(c1.cas)&&/\bvient\b/.test(c1.cas)&&c1b.sc==='1'&&new RegExp('^'+Math.round(100/c1.tot)+'\\s*%$').test(c1b.pct)&&/Non respecté/.test(c1.pill),
  'la ligne et sa case du cadran s’allument (vient), score 1, '+c1b.pct+' (1 règle sur '+c1.tot+'), « '+c1.pill+' »');
ok(/\bt-nul\b/.test(c1.ton),'ce soir, le pupitre reste neutre tant que tout n’est pas tenu ('+c1.ton.replace(/\s+/g,' ')+')');
const cours=await p.evaluate(()=>{const a=todayISO();return {b:document.querySelector('#dsc .dsc-code i[data-iso="'+a+'"]').className,m:document.querySelector('#dsc .dsc-mj.auj').className}});
ok(/\bcours\b/.test(cours.b)&&/\bcours\b/.test(cours.m),'ce soir, le jour est « en cours » (neutre) dans le code-barres et les cinq semaines');
// Au clavier : Espace coche, le focus reste sur la même règle après le nouveau dessin
const k2=await p.evaluate(()=>document.querySelectorAll('#dsc .dsc-it')[1].dataset.k);
await p.evaluate(k=>document.querySelector('#dsc .dsc-it[data-k="'+CSS.escape(k)+'"]').focus(),k2);
await p.keyboard.press('Space');await p.waitForTimeout(250);
const fo1=await p.evaluate(()=>({k:document.activeElement.dataset.k,a:document.activeElement.getAttribute('aria-checked')}));
await p.keyboard.press('Space');await p.waitForTimeout(250);
const fo2=await p.evaluate(()=>({k:document.activeElement.dataset.k,a:document.activeElement.getAttribute('aria-checked')}));
ok(fo1.k===k2&&fo1.a==='true'&&fo2.k===k2&&fo2.a==='false','au clavier : Espace coche puis décoche, le focus reste sur la règle');
// Une case du cadran allume sa ligne
const lie=await p.evaluate(k=>{const e=CSS.escape(k), g=document.querySelector('#dsc .dsc-cad-s .sg[data-k="'+e+'"]');
  g.dispatchEvent(new PointerEvent('pointerenter'));const a=document.querySelector('#dsc .dsc-it[data-k="'+e+'"]').classList.contains('lie');
  g.dispatchEvent(new PointerEvent('pointerleave'));const b=document.querySelector('#dsc .dsc-it[data-k="'+e+'"]').classList.contains('lie');return a&&!b},k2);
ok(lie,'survoler une case du cadran allume sa règle');

// 3. Tout est respecté : le pupitre passe au vert
await p.click('#dsc-tout');await p.waitForTimeout(300);
const vire=await p.evaluate(()=>document.getElementById('dsc-salle').className);
await p.waitForTimeout(300);await p.waitForFunction(()=>{const s=document.querySelector('#dsc .dsc-cad-c b span[data-val]'), b=document.querySelector('#dsc .dsc-sc b[data-val]');return (!s||s.textContent===s.dataset.val)&&(!b||b.textContent===b.dataset.val)},null,{timeout:4000}).catch(()=>{});
const c2=await p.evaluate(()=>{const q=s=>document.querySelector(s);return {pct:q('#dsc .dsc-cad-c b').innerText,salle:q('#dsc-salle').className,v:riskData().days[todayISO()].verdict,
  serie:q('#dsc .dsc-k.serie b').innerText,titre:q('#dsc .dsc-titre').innerText,tout:!!q('#dsc-tout'),bravo:!!q('#dsc .dsc-bravo'),
  courbe:q('#dsc .dsc-cb').className,pts:document.querySelectorAll('#dsc .dsc-cb-pt').length,pill:q('#dsc .dsc-s-c .dsc-v').textContent}});
ok(/100/.test(c2.pct)&&/\bt-ok\b/.test(c2.salle)&&c2.v==='ok'&&/Journée parfaite/.test(c2.titre)&&!c2.tout&&c2.bravo&&c2.pill==='Respecté','tout est respecté : '+JSON.stringify({pct:c2.pct,v:c2.v,titre:c2.titre,pill:c2.pill}));
ok(/\bvire\b/.test(vire),'le pupitre change de ton : le score et le cadran rebondissent (vire)');
let bc=await blancSurCertificat();ok(bc.n===0&&!bc.out.length,'plus de matière certificat (le style d’Apple : '+bc.n+' élément) '+(bc.out.length?JSON.stringify(bc.out):''));
ok(/^2 jours/.test(c2.serie),'série : hier parfait + aujourd’hui = '+c2.serie);
ok(!/\bvide\b/.test(c2.courbe)&&c2.pts===2,'la courbe se dessine dès deux bilans ('+c2.pts+' points)');
// Mot du soir : plus de boutons de verdict, le verdict suit les cases
ok(await p.evaluate(()=>!document.querySelector('#dsc .dsc-verd')),'pas de boutons Respecté / Partiel / Non respecté');
await p.fill('#dsc-note','Bonne séance, un trade de trop.');await p.waitForTimeout(800);
const c3=await p.evaluate(()=>{const d=riskData().days[todayISO()];return {v:d.verdict,auto:!!d.vAuto,c:d.conclusion,vu:document.getElementById('dsc-saved').classList.contains('on')}});
ok(c3.v==='ok'&&c3.auto&&/trade de trop/.test(c3.c)&&c3.vu,'mot du soir enregistré (« Enregistré »), verdict d’après les cases : '+JSON.stringify(c3));
await p.locator('#dsc .dsc-it.on').first().click();await p.waitForTimeout(300);
ok(await p.evaluate(()=>riskData().days[todayISO()].verdict==='partial'),'une case décochée : le verdict suit (partiel)');

// 4. Hier, puis demain : la page tourne dans le sens du jour choisi
await p.click('#dsc .dsc-nav .dsc-nb:first-child');await p.waitForTimeout(250);
const c4a=await p.evaluate(()=>({titre:document.querySelector('#dsc .dsc-titre').innerText,cls:document.getElementById('dsc').className,mot:document.querySelector('#dsc .dsc-s-mot').textContent}));
ok(/Le bilan du/.test(c4a.titre)&&/dsc-jour/.test(c4a.cls)&&/dsc-glisse-g/.test(c4a.cls),'jour précédent : '+c4a.titre+' (la page glisse vers la gauche, « '+c4a.mot+' »)');
bc=await blancSurCertificat();const filer=await p.evaluate(()=>document.querySelectorAll('#dsc .dsc-filer em').length);
ok(filer>0&&bc.n===0&&!bc.out.length,'un jour passé : « Laissé filer » ('+filer+'), sans matière certificat '+(bc.out.length?JSON.stringify(bc.out):''));
await p.evaluate(()=>dscOuvrirJour(todayISO()));await p.click('#dsc .dsc-nav .dsc-nb:nth-child(3)');await p.waitForTimeout(300);
const c4=await p.evaluate(()=>({titre:document.querySelector('#dsc .dsc-titre').innerText,dis:document.querySelectorAll('#dsc .dsc-it[disabled]').length,tot:document.querySelectorAll('#dsc .dsc-it').length,
  fut:document.querySelectorAll('#dsc .dsc-cad-s .sg.futur').length,pill:document.querySelector('#dsc .dsc-s-c .dsc-v').textContent,tout:!!document.getElementById('dsc-tout'),note:!!document.getElementById('dsc-note')}));
ok(/demain/.test(c4.titre)&&c4.dis===c4.tot&&c4.tot>0&&c4.fut===c4.tot&&c4.pill==='À venir'&&!c4.tout&&!c4.note,'demain : cases à cocher le soir venu '+JSON.stringify(c4));
// Un clic sur une barre du code-barres, puis sur une case des cinq semaines, ouvre le jour
await p.evaluate(()=>dscOuvrirJour(todayISO()));await p.waitForTimeout(300);
await p.click('#dsc .dsc-code i[data-iso="'+HIER+'"]');await p.waitForTimeout(300);
const b1=await p.evaluate(()=>({k:DSC.date,titre:document.querySelector('#dsc .dsc-titre').innerText}));
await p.click('#dsc .dsc-mj.auj');await p.waitForTimeout(300);
const b2=await p.evaluate(()=>DSC.date===todayISO());
ok(b1.k===HIER&&/Le bilan du/.test(b1.titre)&&b2,'un clic sur une barre ouvre ce jour ('+b1.titre+'), une case des cinq semaines aussi');

// 5. Configurer : tous les comptes
await p.click('#dsc-cfg-b');await p.waitForSelector('#dsc-cfg.on');
await p.waitForTimeout(400);await p.screenshot({path:S+'shots/disc_cfg_'+W+'.png'});
const t0=await p.evaluate(()=>[...document.querySelectorAll('#dsc-cfg .cpa-tabs button')].map(b=>b.innerText.replace(/\d+$/,'').trim()+(b.classList.contains('on')?'*':'')).join(','));
ok(t0==='Règles*,Mes règles','tous les comptes : « Règles » par défaut, puis « Mes règles » ('+t0+')');
const mo=await p.evaluate(()=>{const s=getComputedStyle(document.querySelector('#dsc-cfg .cpa-mode button.on'));return s.color+' | '+s.backgroundImage.slice(0,60)});
ok(!/255, 69, 58/.test(mo),'« Tous les comptes » choisi en verre clair, pas au rouge des dépenses ('+mo+')');
await p.click('#dsc-cfg .cpa-tabs button:nth-child(2)');await p.waitForTimeout(200);
const ap0=await p.evaluate(()=>document.querySelector('#dsc-cfg .cpa-lot-h span').innerText);
await p.fill('#dsc-new','Pas plus de 3 trades par séance');await p.press('#dsc-new','Enter');await p.waitForTimeout(200);
const r1=await p.evaluate(()=>DSC.cfg.B.regles.find(r=>/3 trades/.test(r.label)));
ok(r1&&!r1.accounts.length,'règle ajoutée pour tous les comptes');
const ap1=await p.evaluate(()=>document.querySelector('#dsc-cfg .cpa-lot-h span').innerText);
ok(parseInt(ap1)===parseInt(ap0)+1,'aperçu : '+ap0+' → '+ap1);
// Bibliothèque : Mental (2 règles), Horaires (3 sessions et les annonces fortes), Clip size et trades par séance (lus dans les trades), Routine
await p.click('#dsc-cfg .cpa-tabs button:nth-child(1)');await p.waitForTimeout(200);
const bib=await p.evaluate(()=>({cats:[...document.querySelectorAll('#dsc-cfg .dsc-bc>.cpa-lab')].map(e=>e.childNodes[1].textContent.trim()),
  mental:[...document.querySelectorAll('#dsc-cfg .dsc-bc:nth-of-type(5) .dsc-b b')].map(b=>b.innerText),
  hor:[...document.querySelectorAll('#dsc-cfg .dsc-bc:nth-of-type(2) .dsc-b:not(.dsc-hman)')].map(b=>b.querySelector('b').innerText+' '+b.querySelector('.dsc-b-tag').innerText+' '+b.querySelector('span').innerText),
  clip:document.querySelector('#dsc-clip').innerText.replace(/\s+/g,' '),
  rep:[...document.querySelectorAll('#dsc-clip .dsc-cr')].map(b=>b.innerText.replace(/\s+/g,' ')),
  v:document.querySelector('#dsc-clip input').value}));
ok(bib.cats.join(',')==='Routine,Horaires,Clip size,Trades par séance,Mental','catégories : '+bib.cats.join(', '));
ok(bib.mental.join(',')==='Pas de revenge trading,Pas d’overtrading','Mental : '+bib.mental.join(', '));
ok(bib.hor.length===4&&/^Session Européenne 09:00 → 15:30/.test(bib.hor[0])&&/^Session US 15:30 → 22:00.*100 % de tes trades/.test(bib.hor[1])&&/^Session Asian 00:00 → 09:00/.test(bib.hor[2])&&/^Les annonces fortes ±2 min À plat de 2 min avant/.test(bib.hor[3]),'Horaires : '+bib.hor.map(x=>x.slice(0,60)).join(' | '));
ok(await p.evaluate(()=>[...document.querySelectorAll('#dsc-cfg .dsc-bc:nth-of-type(1) .dsc-b b')].map(b=>b.innerText).join(','))==='Équation du risque remplie,Journal de trading rempli','Routine : équation du risque et journal de trading');
ok(bib.v==='2'&&/habituel : 2 contrats, 80 %/.test(bib.clip)&&/plus gros que tu as pris : 3 contrats/.test(bib.clip)&&bib.rep.join('|')==='2 contrats 80 %|3 contrats 20 %','Clip size : réglé sur le clip habituel, répartition gardée ('+bib.rep.join(' | ')+')');
// Tes propres horaires, saisis à la main (pour tous les comptes : une règle)
await p.evaluate(()=>{DSC.cfg.hm={de:'10:00',a:'11:30'};dscCfgHorairePerso()});await p.waitForTimeout(200);
const hm=await p.evaluate(()=>({r:DSC.cfg.B.regles.some(r=>r.label==='Trader uniquement de 10:00 à 11:30'&&!r.accounts.length),
  chip:[...document.querySelectorAll('#dsc-cfg .dsc-hman .dsc-r-cp')].map(e=>e.innerText.replace(/×/,'').trim())}));
ok(hm.r&&hm.chip.join()==='10:00 → 11:30','horaires à la main → règle pour tous : '+JSON.stringify(hm));
await p.evaluate(()=>{DSC.cfg.hm={de:'12:00',a:'12:00'};dscCfgHorairePerso()});await p.waitForTimeout(150);
ok(await p.evaluate(()=>!DSC.cfg.B.regles.some(r=>/12:00 à 12:00/.test(r.label))),'début = fin : refusé');
// Le petit mot (« Indique une heure… ») : du verre sombre, plus d'or plein
const toast=await p.evaluate(()=>{const s=getComputedStyle(document.getElementById('dsc-toast'));return s.backgroundColor+' '+s.backgroundImage});
ok(!/(212, 175, 55|224, 184, 74|246, 227, 161)/.test(toast),'le petit mot n’est plus en or plein ('+toast.slice(0,40)+')');
await p.screenshot({path:S+'shots/disc_biblio_tous_'+W+'.png'});
await p.click('#dsc-cfg .dsc-hman .dsc-r-cp button');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!DSC.cfg.B.regles.some(r=>/10:00 à 11:30/.test(r.label))),'la croix retire ces horaires');
await p.click('#dsc-clip .cp-or');await p.waitForTimeout(200);
ok(await p.evaluate(()=>DSC.cfg.B.regles.some(r=>r.label==='2 contrats au maximum'&&!r.accounts.length)&&!!document.querySelector('#dsc-clip .dsc-clip-ok')),'pour tous les comptes, le clip devient une règle (« Réglé »)');
ok(await p.evaluate(()=>{const s=getComputedStyle(document.querySelector('#dsc-clip .dsc-clip-ok'));return s.color==='rgba(235, 235, 245, 0.6)'&&!/gradient/.test(s.backgroundImage)}),'« Réglé » : éteint, comme un choix déjà en vigueur chez Apple (plus de matière certificat)');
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
ok(await p.evaluate(()=>DSC.cfg.jours.join('')==='345'),'un clic retire un jour (mercredi, jeudi, vendredi restent)');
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
ok(await p.evaluate(()=>document.querySelectorAll('#dsc .dsc-cad-s .sg').length===riskItems(todayISO()).length),'le cadran suit les nouvelles règles : une case par règle');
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
await p.click('#dsc-cfg-b');await p.waitForSelector('#dsc-cfg.on');
await p.click('#dsc-cfg .cpa-tabs button:nth-child(2)');await p.waitForTimeout(150);
await p.fill('#dsc-new','Brouillon');await p.press('#dsc-new','Enter');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(/Fermer sans enregistrer/.test(await p.evaluate(()=>document.body.innerText)),'Échap avec des changements : confirmation maison');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button')].find(b=>/^Fermer$/.test(b.textContent.trim()));b&&b.click()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('#dsc-cfg.on')&&!riskData().regles.some(r=>r.label==='Brouillon')),'fermé sans enregistrer le brouillon');
// Depuis le calendrier : la journée d'hier
await p.evaluate(()=>{switchView('calendar');const d=new Date(todayISO()+'T00:00:00');d.setDate(d.getDate()-1);openRiskDay(isoDay(d))});await p.waitForTimeout(500);
ok(await p.evaluate(()=>currentView==='risk'&&/Le bilan du/.test(document.querySelector('#dsc .dsc-titre').innerText)),'openRiskDay ouvre la Discipline à la bonne date');
await p.evaluate(()=>dscOuvrirJour(todayISO()));await p.waitForTimeout(2800);

// 6. Rien ne déborde, les règles de la maison, les plaques paraissent au défilement
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=360){scrollTo(0,y);await new Promise(r=>setTimeout(r,160))}scrollTo(0,document.body.scrollHeight);await new Promise(r=>setTimeout(r,400))});
const pasVu=await p.evaluate(()=>[...document.querySelectorAll('#dsc .dsc-rv')].filter(e=>!e.classList.contains('vu')).map(e=>e.dataset.rv+' '+Math.round(e.getBoundingClientRect().height)));
ok(!pasVu.length,'les plaques paraissent quand on les voit (dsc-rv → vu) '+(pasVu.length?JSON.stringify(pasVu):''));
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucun menu ni case natifs');
if(W<860)ok(!rm.petits.length,'cibles d’au moins 40 px au doigt '+(rm.petits.length?JSON.stringify(rm.petits.slice(0,6)):''));
await p.screenshot({path:S+'shots/disc_apres_'+W+'.png',fullPage:true});

// 7. Mouvement réduit : rien ne bouge
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('risk')});await p.waitForTimeout(300);
const calme=await p.evaluate(()=>({anim:document.getElementById('dsc').classList.contains('dsc-anim'),
  enCours:[...document.querySelectorAll('#dsc *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length,
  rv:[...document.querySelectorAll('#dsc .dsc-rv')].every(e=>e.classList.contains('deja')),
  vis:[...document.querySelectorAll('#dsc .dsc-rv')].every(e=>getComputedStyle(e).opacity==='1')}));
await p.evaluate(()=>{const k=document.querySelector('#dsc .dsc-it').dataset.k;dscCocher(k)});await p.waitForTimeout(100);
const calme2=await p.evaluate(()=>!document.querySelector('#dsc .vient'));
await p.evaluate(()=>{const k=document.querySelector('#dsc .dsc-it').dataset.k;dscCocher(k)});
ok(!calme.anim&&!calme.enCours&&calme.rv&&calme.vis&&calme2,'mouvement réduit : rien ne bouge, tout est déjà là '+JSON.stringify(calme));
await p.emulateMedia({reducedMotion:'no-preference'});

// 8. Sans aucune règle : le pupitre dit quoi faire, l'action principale y passe (un seul or)
await p.evaluate(()=>{const R=riskData();R.regles=[];R.comptes={};R.days={};switchView('home');switchView('risk')});await p.waitForTimeout(2800);
const v=await p.evaluate(()=>{const q=s=>document.querySelector(s);return {vide:!!q('#dsc-salle.vide'),titre:q('#dsc .dsc-titre').innerText,
  or:[...document.querySelectorAll('#dsc .dore')].map(b=>b.textContent.trim()),cfg:q('#dsc-cfg-b').classList.contains('dore'),pas:document.querySelectorAll('#dsc .dsc-pa').length,
  cartes:document.querySelectorAll('#dsc .dsc-carte').length,cases:document.querySelectorAll('#dsc .dsc-cad-s .sg.vide').length}});
ok(v.vide&&/Ta discipline commence ici/.test(v.titre)&&v.or.length===1&&/Configurer mes règles/.test(v.or[0])&&!v.cfg&&v.pas===3&&!v.cartes&&v.cases===1,
  'sans aucune règle : « '+v.titre+' », « Configurer mes règles » en verre doré, « Comment ça marche » en 3 gestes '+JSON.stringify({or:v.or,pas:v.pas}));
const vb=await p.evaluate(async()=>{const o=window.dscCfgOuvrir;let a=[];window.dscCfgOuvrir=function(){a.push([].slice.call(arguments).join('|'))};
  document.querySelector('#dsc-salle .dsc-btn.dore').click();[...document.querySelectorAll('#dsc-salle .dsc-btn')].find(b=>/toutes prêtes/.test(b.textContent)).click();window.dscCfgOuvrir=o;return a});
ok(vb.length===2&&vb[1]==='tous||biblio','« Configurer mes règles » ouvre Configurer, « Partir des règles toutes prêtes » sa bibliothèque');
d=await deborde();ok(!d.length,'sans aucune règle : rien ne déborde '+(d.length?JSON.stringify(d):''));
rm=await reglesMaison();ok(!rm.title&&!rm.natif&&!rm.petits.length,'sans aucune règle : ni title ni natif'+(W<860?', cibles de 40 px':''));
await p.screenshot({path:S+'shots/disc_vide_'+W+'.png',fullPage:true});
ok(natives===0,'aucune fenêtre native');
console.log(errs.length?errs.slice(0,5):'NO ERRORS');
await fin();
