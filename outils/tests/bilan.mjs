// Le bilan pour le comptable, au style d'Apple (16 octobre 2026) : la fenêtre (listes des Réglages d'iOS), les pages A4 qu'on
// feuillette (« Page N sur M »), la pagination (rien ne déborde d'une page, un tableau coupé reprend ses en-têtes et dit
// « suite », jamais un titre seul en bas d'une page), la période (souris, clavier, « Choisir »), les sections, le nom, le
// taux, la conversion en €, le PDF (les mêmes pages, une feuille A4 chacune), le CSV, Échap.
//   node bilan.mjs [1440 900]   (et 390 844)
import fs from 'fs';
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8439,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK  ':'KO  ')+' '+m);if(!c)process.exitCode=1};
const tel=W<700;
await empireGros(p);
await p.evaluate(()=>switchView('compta-global'));await p.waitForTimeout(900);
await p.click('#cp-g .cp-tete button:has-text("Bilan")');await p.waitForSelector('#cpb.on .cpb-pg');await p.waitForTimeout(700);

// Les pages : leur taille, rien qui déborde, le pied « page N sur M », le pager
const PAGES=()=>{
  const pg=[...document.querySelectorAll('#cpb-pages .cpb-pg')], N=pg.length;
  return {N,
    // la taille A4 (au zoom de l'aperçu près, que le navigateur arrondit au centième de pixel)
    taille:[...new Set(pg.map(e=>Math.round(parseFloat(getComputedStyle(e).width))+'px×'+Math.round(parseFloat(getComputedStyle(e).height))+'px'))].join(','),
    deborde:pg.map((e,i)=>{const c=e.querySelector('.cpb-pg-c');return c.scrollHeight>c.clientHeight+1?i+1:0}).filter(Boolean),
    pieds:pg.every((e,i)=>new RegExp('page '+(i+1)+' sur '+N+'$').test(e.querySelector('.cpb-pg-p').textContent.trim())),
    titreSeul:pg.map((e,i)=>{const L=[...e.querySelectorAll('.cpb-pg-c>.cpb-pc')];return L.length&&L[L.length-1].classList.contains('cpb-pc-h')?i+1:0}).filter(Boolean),
    suites:[...document.querySelectorAll('#cpb-pages .cpb-suite')].map(s=>s.textContent),
    suitesAvecTete:[...document.querySelectorAll('#cpb-pages .cpb-suite')].every(s=>!!s.parentElement.querySelector('thead')),
    pgr:(document.getElementById('cpb-pgr-t')||{}).textContent};
};
const a=await p.evaluate(()=>{const D=cpbDonnees();
  return {per:CPB.per,lib:D.B.lib,exp:D.exp.length,pay:D.pay.length,lignesDep:document.querySelectorAll('#cpb-pages table.dep tbody tr').length,
    lignesPay:document.querySelectorAll('#cpb-pages table.pay tbody tr').length,
    net:document.querySelector('#cpb-pages .cpb-net').textContent,eur:document.querySelector('#cpb-pages .cpb-syn .net em').textContent,att:D.S.net,
    focus:document.activeElement&&document.activeElement.id,lx:document.querySelector('#cpb').getAttribute('data-lx'),
    sw:getComputedStyle(document.querySelector('#cpb .cpb-sec[aria-checked=true] .cpa-int')).backgroundColor}});
const pg=await p.evaluate(PAGES);
ok(a.lignesDep===a.exp&&a.lignesPay===a.pay&&a.exp>0,'bilan '+a.lib+' : '+a.exp+' dépenses et '+a.pay+' payouts, toutes les lignes dans les pages');
const netN=+a.net.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-');
ok(Math.abs(netN-a.att)<0.01&&/^\+/.test(a.net),'résultat net '+a.net+' · '+a.eur);
ok(Math.abs(+a.eur.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-')-a.att/1.13345)<0.02,'conversion en € au taux par défaut');
ok(pg.N>=2&&pg.taille==='794px×1123px'&&!pg.deborde.length&&pg.pieds&&pg.pgr==='Page 1 sur '+pg.N,
  pg.N+' pages A4 ('+pg.taille+'), rien ne déborde, « page N sur '+pg.N+' » au pied de chacune, « '+pg.pgr+' »');
ok(!pg.titreSeul.length&&pg.suitesAvecTete,'aucun titre seul en bas d’une page ; un tableau coupé reprend ses en-têtes ('+(pg.suites.join(', ')||'aucun tableau coupé')+')');
ok(a.focus==='cpb-t'&&a.lx==='non'&&/48, 209, 88/.test(a.sw),'la fenêtre prend le focus, sans définitions au survol, les sections en interrupteurs d’iOS (verts)');
await p.screenshot({path:S+'shots/bilan_'+W+'.png'});

// Le pager : ‹ › mènent d'une page à l'autre, le numéro suit la lecture
await p.click('#cpb-pgr-n');await p.waitForTimeout(900);
const g1=await p.evaluate(()=>{const e=document.querySelector('#cpb-pages .cpb-pg[data-pg="1"]').getBoundingClientRect();return {t:document.getElementById('cpb-pgr-t').textContent,haut:Math.round(e.top),prec:!document.getElementById('cpb-pgr-p').disabled}});
await p.screenshot({path:S+'shots/bilan_p2_'+W+'.png'});
await p.click('#cpb-pgr-p');await p.waitForTimeout(900);
const g2=await p.evaluate(()=>({t:document.getElementById('cpb-pgr-t').textContent,prec:document.getElementById('cpb-pgr-p').disabled}));
ok(g1.t==='Page 2 sur '+pg.N&&g1.haut<260&&g1.prec&&g2.t==='Page 1 sur '+pg.N&&g2.prec,'› mène à la page 2 (« '+g1.t+' »), ‹ revient à la première');

// La période : un clic, puis le clavier (← →, Début, Fin) ; le choix garde la main ; « Choisir » ouvre deux mois
await p.click('#cpb .cpb-seg button[data-v="tout"]');await p.waitForTimeout(500);
const t=await p.evaluate(()=>({n:document.querySelectorAll('#cpb-pages table.dep tbody tr').length,tot:acctData().expenses.length,lib:cpbDonnees().B.lib,
  f:document.activeElement&&document.activeElement.dataset.v}));
ok(t.n===t.tot&&t.lib==='Toutes périodes'&&t.f==='tout','toutes périodes : '+t.n+' dépenses, le choix garde le focus');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(400);
const k1=await p.evaluate(()=>({per:CPB.per,f:document.activeElement&&document.activeElement.dataset.v,c:document.querySelector('#cpb .cpb-seg [aria-checked=true]').dataset.v}));
await p.keyboard.press('End');await p.waitForTimeout(500);
const k2=await p.evaluate(()=>({per:CPB.per,de:!!document.getElementById('cpb-de'),a:!!document.getElementById('cpb-a'),f:document.activeElement&&document.activeElement.dataset.v}));
ok(k1.per==='12'&&k1.f==='12'&&k1.c==='12'&&k2.per==='perso'&&k2.de&&k2.a&&k2.f==='perso','au clavier : ← passe à « 12 mois », Fin à « Choisir », qui montre « Du mois » et « Au mois »');
await p.evaluate(()=>cpbChamp('per','tout'));await p.waitForTimeout(300);

// Le nom et le taux : le document suit
await p.fill('#cpb-nom','Thomas Martin');await p.waitForTimeout(450);
const nm=await p.evaluate(()=>document.querySelector('#cpb-pages .cpb-did b').textContent);
await p.fill('#cpb-taux','1.2');await p.press('#cpb-taux','Tab');await p.waitForTimeout(400);
const tx=await p.evaluate(()=>({taux:CPB.taux,dev:document.querySelectorAll('#cpb-pages .cpb-did b')[2].textContent,eur:document.querySelector('#cpb-pages .cpb-syn .net em').textContent,net:cpbDonnees().S.net}));
ok(nm==='Thomas Martin'&&tx.taux===1.2&&/1 € = 1,2 \$/.test(tx.dev)&&Math.abs(+tx.eur.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-')-tx.net/1.2)<0.02,
  'le nom (« '+nm+' ») et le taux (1 € = 1,2 $ : '+tx.eur+') suivent dans le document');
await p.evaluate(()=>cpbChamp('taux',1.13345));

// Une section retirée, puis remise (l'interrupteur le dit)
await p.click('#cpb .cpb-sec[data-sec="docs"]');
await p.waitForFunction(()=>document.querySelector('#cpb .cpb-sec[data-sec="docs"]').getAttribute('aria-checked')==='false',null,{timeout:5000}).catch(()=>{});await p.waitForTimeout(400);
const s1=await p.evaluate(()=>({doc:/Justificatifs/.test(document.getElementById('cpb-pages').textContent),aria:document.querySelector('#cpb .cpb-sec[data-sec="docs"]').getAttribute('aria-checked'),
  sw:getComputedStyle(document.querySelector('#cpb .cpb-sec[data-sec="docs"] .cpa-int')).backgroundColor}));
await p.click('#cpb .cpb-sec[data-sec="docs"]');
await p.waitForFunction(()=>document.querySelector('#cpb .cpb-sec[data-sec="docs"]').getAttribute('aria-checked')==='true',null,{timeout:5000}).catch(()=>{});await p.waitForTimeout(300);
const s2=await p.evaluate(()=>/Justificatifs/.test(document.getElementById('cpb-pages').textContent));
ok(!s1.doc&&s1.aria==='false'&&!/48, 209, 88/.test(s1.sw)&&s2,'une section retirée (interrupteur éteint), puis remise'+(s1.doc||s1.aria!=='false'||/48, 209, 88/.test(s1.sw)||!s2?' '+JSON.stringify([s1,s2]):''));

// Le PDF : l'impression ne montre que les pages du bilan, une feuille A4 par page
await p.evaluate(()=>{window._nPrint=cpbImpressionPreparer()});
await p.emulateMedia({media:'print'});
const vis=await p.evaluate(()=>[...document.body.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.id||e.className));
await p.pdf({path:S+'shots/bilan.pdf',printBackground:true,preferCSSPageSize:true});
const nPdf=(fs.readFileSync(S+'shots/bilan.pdf','latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length, nPrint=await p.evaluate(()=>window._nPrint);
ok(vis.length===1&&vis[0]==='cpb-print','impression : seul le bilan est imprimé');
ok(nPdf===nPrint&&nPdf>=2,'le PDF : '+nPdf+' pages A4, autant que l’aperçu ('+nPrint+')');
await p.emulateMedia({media:'screen'});
const pr=await p.evaluate(()=>({mq:(document.querySelector('#cpb-print .cpb-marque b')||{}).textContent}));
ok(pr.mq==='MINOTOR','la marque imprimée telle quelle (« '+pr.mq+' »)');
await p.evaluate(()=>cpbImpressionFin());

// Le CSV
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>cpbCsv())]);
const csv=fs.readFileSync(await dl.path(),'utf8');
ok(/bilan-minotor-tout\.csv/.test(dl.suggestedFilename())&&/^﻿?Type;Date;Prop firm;Compte;Libellé/.test(csv)&&!/;APE-\d+-[CF];/.test(csv),'CSV : '+dl.suggestedFilename()+', les comptes par leur nom');

// Échap ferme, le focus revient au bouton « Bilan »
await p.keyboard.press('Escape');await p.waitForTimeout(200);
const e=await p.evaluate(()=>({ouvert:document.getElementById('cpb').classList.contains('on'),f:document.activeElement&&document.activeElement.textContent.trim()}));
ok(!e.ouvert&&/Bilan/.test(e.f||''),'Échap ferme, le focus revient à « Bilan »');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'rien ne déborde en largeur');
ok(!natives&&!errs.length,'aucune fenêtre native, aucune erreur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
