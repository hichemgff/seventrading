// Les comptes démo dans le Calendrier (18 octobre 2026) : le sélecteur « Réel · Démo » de la page, en mode Scalping et en
// mode Swing, et le mois de l'accueil. Le réel intact : la vue « Réel » d'un membre qui a des comptes démo est, mois, année,
// argent réel, portée, panneau du jour et accueil, au caractère près celle du même membre dont on a retiré ses comptes démo
// (et le sélecteur n'existe pas sans compte démo). La démo juste : le P&L de chaque jour, du mois et de l'année recalculé à
// part sur les données de DM_PLUS, les jalons des comptes démo (validé, cramé), ni « Argent réel » ni couche Argent, la
// portée des seuls comptes démo (gardée à part), le panneau du jour sans argent ; en Swing, les positions démo (d1, d2
// ouverte, la part démo de d3). Le sélecteur à la souris et au clavier (← → ne changent pas le mois), le choix gardé par
// page, le jour ouvert depuis l'accueil ou les Statistiques en démo, DM_SEUL (Démo d'office) ; calRendre et jourDetail
// (l'ancien thème) ; rien de natif, aucun title, rien qui déborde, aucune erreur.
//   node demokal.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8871+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
p.on('console',m=>{if(m.type()==='warning'&&/^monde/.test(m.text()))errs.push('MONDE '+m.text())});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=n=>p.screenshot({path:S+'shots/demokal_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms);
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);await p.evaluate(DM_PLUS);
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null});
// La Discipline et les notes du calendrier ne sont d'aucun monde : deux bilans et une note, les mêmes en réel et en démo.
await p.evaluate(()=>{const d=getUserData();ensureRiskShape(d);d.risk.days['2026-10-08']=Object.assign({checks:{}},d.risk.days['2026-10-08']||{},{verdict:'ok'});
  d.risk.days['2026-10-13']=Object.assign({checks:{}},d.risk.days['2026-10-13']||{},{verdict:'ko'});
  d.calNotes=d.calNotes||{};d.calNotes['2026-10-09']={txt:'CPI demain',tag:'news'}});
const debord=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const sansTitle=()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+e.className).slice(0,4));
// Ce que montre un hôte (sans le sélecteur) : texte, valeurs, libellés, éléments, cases.
const lire=host=>p.evaluate(host=>{
  const h=document.getElementById(host);if(!h)return null;
  const c=h.cloneNode(true);c.querySelectorAll('.jd-monde').forEach(e=>e.remove());
  return {txt:c.textContent.replace(/\s+/g,' ').trim(),v:[...c.querySelectorAll('[data-v]')].map(e=>e.dataset.v).join(','),
    al:[...c.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).join('|'),n:c.querySelectorAll('*').length,
    tips:[...c.querySelectorAll('[data-tip]')].map(e=>e.dataset.tip).join('|'),
    cases:[...c.querySelectorAll('.kal-j[data-iso]')].map(b=>b.dataset.iso+':'+b.className).join('|')};
},host);
const pareil=(a,b)=>!!a&&!!b&&a.txt===b.txt&&a.v===b.v&&a.al===b.al&&a.n===b.n&&a.tips===b.tips&&a.cases===b.cases;
const ecart=(a,b)=>{if(!a||!b)return 'absent';if(a.txt!==b.txt){let i=0;while(i<a.txt.length&&a.txt[i]===b.txt[i])i++;return 'texte : « '+a.txt.slice(Math.max(0,i-40),i+60)+' » / « '+b.txt.slice(Math.max(0,i-40),i+60)+' »'}
  return ['v','al','n','tips','cases'].find(k=>a[k]!==b[k])};
const vueKal=async()=>{await p.evaluate(()=>{window.scrollTo(0,0);switchView('calendar')});await pause(600)};
// Les vues du Scalping : octobre, septembre, l'année, l'argent réel, la portée « Challenges », le panneau d'un jour, l'accueil.
const capScalp=async()=>{
  const o={};await vueKal();
  await p.evaluate(()=>{kalFermer();KAL.vue='mois';KAL.mesure='pl';KAL.portee='tout';KAL.relief=false;calMonth='2026-10';kalRendre()});await pause(400);o.oct=await lire('kal');
  await p.evaluate(()=>{calMonth='2026-09';kalRendre()});await pause(300);o.sep=await lire('kal');
  await p.evaluate(()=>{calMonth='2026-10';KAL.vue='annee';kalRendre()});await pause(300);o.an=await lire('kal');
  await p.evaluate(()=>{KAL.vue='mois';kalMesure('argent')});await pause(300);o.arg=await lire('kal');
  await p.evaluate(()=>{kalMesure('pl');kalPortee('challenge')});await pause(300);o.ch=await lire('kal');
  await p.evaluate(()=>{kalPortee('tout');kalPanneau('2026-10-09')});await pause(300);o.pan=await lire('kal-p');
  await p.evaluate(()=>kalFermer());
  await p.evaluate(()=>{window.scrollTo(0,0);switchView('home')});await pause(800);o.acc=await lire('kal-home');
  o.jd=await p.evaluate(()=>JSON.stringify(['2026-10-02','2026-10-08','2026-10-09','2026-10-13'].map(i=>jourDetail(i))));
  return o;
};
// Les vues du Swing : octobre (positions), l'argent réel du swing, l'année, le panneau d'un jour.
const capSwing=async()=>{
  const o={};await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await vueKal();
  await p.evaluate(()=>{kalFermer();KAL.vue='mois';SWK.mesure='pl';SWK.portee='tout';calMonth='2026-10';kalRendre()});await pause(400);o.oct=await lire('kal');
  o.traits=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#kal .swk-tr i[data-p]')].map(i=>i.dataset.p))].sort());
  await p.evaluate(()=>kalMesure('argent'));await pause(300);o.arg=await lire('kal');
  await p.evaluate(()=>{kalMesure('pl');KAL.vue='annee';kalRendre()});await pause(300);o.an=await lire('kal');
  await p.evaluate(()=>{KAL.vue='mois';kalRendre();kalPanneau('2026-10-13')});await pause(300);o.pan=await lire('kal-p');
  await p.evaluate(()=>{kalFermer();jdModeChoisir('scalping',{sans:1})});
  return o;
};
const SNAP=await p.evaluate(()=>JSON.stringify(getUserData()));

/* ══════════ 0. La démo comptée à part, sur DM_PLUS ══════════ */
const ATT=await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, par={}, sim={};
  for(const k in A){const x=A[k];if(!x||!x.demo)continue;
    for(const ph of ['challenge','funded'])for(const j of ((x[ph]||{}).days||[])){if(j.sw)continue;const iso=String(j.date||'').slice(0,10);
      par[iso]=(par[iso]||0)+(+j.pl||0);if(k==='SIM-1-C')sim[iso]=(sim[iso]||0)+(+j.pl||0)}}
  const mois=m=>Object.keys(par).filter(i=>i.startsWith(m)).reduce((s,i)=>s+par[i],0);
  const demos=Object.keys(A).filter(k=>A[k]&&A[k].demo).map(k=>nomCompte(A[k]));
  const reels=Object.keys(A).filter(k=>A[k]&&!A[k].demo).map(k=>nomCompte(A[k])).filter(n=>n&&!demos.some(x=>x.includes(n)));
  return {par,oct:mois('2026-10'),sep:mois('2026-09'),an:mois('2026'),sim:Object.keys(sim).filter(i=>i.startsWith('2026-10')).reduce((s,i)=>s+sim[i],0),demos,reels};
});
ok(ATT.oct===4000&&ATT.sep===610&&ATT.an===4610&&ATT.sim===1630,'la démo comptée à part : octobre $'+ATT.oct+', septembre $'+ATT.sep+', 2026 $'+ATT.an+', le simulateur en octobre $'+ATT.sim);

/* ══════════ 1. La référence : le même membre sans ses comptes démo ══════════ */
await p.evaluate(()=>{
  const d=getUserData();Object.keys(d.accounts).forEach(k=>{if(estDemo(d.accounts[k]))delete d.accounts[k]});
  d.liens=(d.liens||[]).filter(l=>l.id!=='gd');
  d.swing.positions=d.swing.positions.filter(x=>x.id!=='d1'&&x.id!=='d2');
  const d3=d.swing.positions.find(x=>x.id==='d3');if(d3)d3.comptes=['APX-1-C'];
  if(typeof swcSync==='function')swcSync(d);window._st2T=null;
});
const REF=await capScalp();
await vueKal();
REF.sel=await p.evaluate(()=>document.querySelectorAll('.jd-monde').length);
REF.sw=await capSwing();
await vueKal();
REF.selW=await p.evaluate(()=>document.querySelectorAll('.jd-monde').length);
ok(REF.sel===0&&REF.selW===0,'sans compte démo : aucun sélecteur (Scalping et Swing), la page d’avant');

/* ══════════ 2. Le réel intact ══════════ */
await p.evaluate(s=>{userDataCache=JSON.parse(s);window._st2T=null},SNAP);
ok(await p.evaluate(()=>jdMondeVue('kal')==='reel'&&jdMondeVue('accueil')==='reel'),'un membre qui a des comptes réels : « Réel » par défaut (Calendrier et accueil)');
const R1=await capScalp();
for(const k of ['oct','sep','an','arg','ch','pan','acc'])ok(pareil(R1[k],REF[k]),'Réel = la page sans les comptes démo : '+({oct:'octobre',sep:'septembre',an:'l’année',arg:'l’argent réel',ch:'la portée « Challenges »',pan:'le panneau du 9 octobre',acc:'le mois de l’accueil'})[k]+(pareil(R1[k],REF[k])?'':' — '+ecart(R1[k],REF[k])));
ok(R1.jd===REF.jd,'jourDetail (l’ancien thème) : le réel par défaut, comme sans les comptes démo');
const tR=['oct','sep','an','arg','ch','pan','acc'].map(k=>R1[k]&&R1[k].txt+' '+R1[k].tips).join(' ');
ok(!ATT.demos.some(n=>tR.includes(n))&&!/démo/i.test(tR),'Réel : aucun compte démo, nulle part le mot « démo »');
const RW=await capSwing();
for(const k of ['oct','arg','an','pan'])ok(pareil(RW[k],REF.sw[k]),'Swing, Réel = la page sans les comptes démo : '+({oct:'octobre',arg:'l’argent réel',an:'l’année',pan:'le panneau du 13 octobre'})[k]+(pareil(RW[k],REF.sw[k])?'':' — '+ecart(RW[k],REF.sw[k])));
ok(!RW.traits.includes('d1')&&!RW.traits.includes('d2'),'Swing, Réel : aucun trait de position démo ('+RW.traits.join(', ')+')');
// Le sélecteur : sa place (en tête de la barre, devant la mesure), ses choix.
await vueKal();
await p.evaluate(()=>{KAL.vue='mois';calMonth='2026-10';kalRendre()});await pause(300);
const SEL=await p.evaluate(mob=>{const g=document.querySelector('#kal .kal-bg>.jd-monde[data-page="kal"]');if(!g)return null;
  const B=[...g.querySelectorAll('button')], bg=g.parentNode;
  return {premier:bg.firstElementChild===g,avant:!!(g.nextElementSibling&&g.nextElementSibling.classList.contains('kal-mes')),
    txt:B.map(b=>b.textContent.trim()).join('·'),coche:B.map(b=>b.getAttribute('aria-checked')).join('·'),
    h:B.map(b=>Math.round(b.getBoundingClientRect().height)),w:Math.round(g.getBoundingClientRect().width),bgw:Math.round(bg.getBoundingClientRect().width),
    barre:(()=>{const b=document.querySelector('#kal .kal-barre');return b.scrollWidth<=b.clientWidth+1})()}},mobile);
ok(SEL&&SEL.premier&&SEL.avant,'le sélecteur : en tête de la barre, devant la mesure');
ok(SEL&&SEL.txt==='Réel·Démo'&&SEL.coche==='true·false','le sélecteur : « Réel · Démo », Réel choisi');
ok(SEL&&SEL.barre,'la barre tient avec le sélecteur');
if(mobile)ok(SEL&&SEL.h.every(h=>h>=40)&&Math.abs(SEL.w-SEL.bgw)<=2,'au téléphone : sur toute la largeur, cibles de 40 px ('+(SEL&&SEL.h.join(', '))+')');
await shot('reel');

/* ══════════ 3. La démo, à la souris ══════════ */
const RISK=await p.evaluate(()=>({rk:document.querySelectorAll('#kal .kal-j:not(.hors) .kal-risk').length,mac:document.querySelectorAll('#kal .kal-j:not(.hors) .kal-mac em').length,not:document.querySelectorAll('#kal .kal-j:not(.hors) .kal-not').length}));
await p.locator('#kal .jd-monde[data-page="kal"] button',{hasText:'Démo'}).click();await pause(700);
const D1=await p.evaluate(()=>{
  const a=document.activeElement;let ls=null;try{ls=JSON.parse(localStorage.getItem('jd-demo')||'null')}catch(_){}
  const cases={};document.querySelectorAll('#kal .kal-j[data-iso]:not(.hors)').forEach(b=>{const v=b.querySelector('.kal-j-pl');if(v)cases[b.dataset.iso]=+v.dataset.v});
  const tip=s=>[...document.querySelectorAll('#kal .kal-j:not(.hors) '+s)].map(i=>i.closest('.kal-j').dataset.iso+'='+i.dataset.tip);
  return {vue:jdMondeVue('kal'),ls,focus:!!(a&&a.closest&&a.closest('#kal .jd-monde'))&&a.textContent.trim()==='Démo',
    mes:!!document.querySelector('#kal .kal-mes'),couches:[...document.querySelectorAll('#kal .kal-couches button')].map(b=>b.textContent.trim()),
    portee:[...document.querySelectorAll('#kal .kal-portee button')].map(b=>b.textContent.trim()),
    pil:(document.querySelector('#kal .kal-k.vedette .kal-dm-pil')||{}).textContent||'',
    net:+((document.querySelector('#kal .kal-k.vedette .kal-nb')||{}).dataset||{}).v,cases,
    val:tip('.kal-val'),cra:tip('.kal-cra'),arg:document.querySelectorAll('#kal .kal-pay,#kal .kal-dep,#kal .kal-i-ar').length,
    rk:document.querySelectorAll('#kal .kal-j:not(.hors) .kal-risk').length,mac:document.querySelectorAll('#kal .kal-j:not(.hors) .kal-mac em').length,not:document.querySelectorAll('#kal .kal-j:not(.hors) .kal-not').length,
    tete:(document.querySelector('#kal .kal-tete p')||{}).textContent||''};
});
const attOct=Object.fromEntries(Object.entries(ATT.par).filter(([i])=>i.startsWith('2026-10')));
ok(D1.vue==='demo'&&D1.ls&&D1.ls.kal==='demo'&&D1.focus,'un clic sur « Démo » : le calendrier en démo, le choix gardé, le focus sur « Démo »');
ok(!D1.mes&&!D1.couches.includes('Argent')&&D1.couches.join(',')==='Jalons,Discipline,Annonces,Notes','Démo : ni « Argent réel » ni couche Argent ('+D1.couches.join(', ')+')');
ok(D1.portee.join('|')==='Tous les comptes démo|Un compte','Démo : la portée des seuls comptes démo, sans phase ('+D1.portee.join(' · ')+')');
ok(D1.pil==='Démo'&&/démo/.test(D1.tete),'Démo : la pastille du pupitre, la phrase de l’en-tête');
ok(D1.net===ATT.oct,'Démo, octobre : $'+D1.net+' (attendu $'+ATT.oct+')');
ok(JSON.stringify(D1.cases)===JSON.stringify(Object.fromEntries(Object.keys(attOct).sort().map(i=>[i,attOct[i]]))),'Démo : chaque jour d’octobre à son P&L démo, et rien d’autre');
ok(D1.val.length===1&&/^2026-10-09=Topstep 50K · démo validé/.test(D1.val[0])&&D1.cra.length===1&&/^2026-10-02=Apex 25K · démo cramé/.test(D1.cra[0]),'Démo, les jalons : Topstep 50K · démo validé le 9, Apex 25K · démo cramé le 2');
ok(D1.arg===0,'Démo : aucun payout, aucune dépense, pas d’argent réel dans le pupitre');
ok(D1.rk===RISK.rk&&D1.rk>=2&&D1.mac===RISK.mac&&D1.not===RISK.not&&D1.not>=1,'Démo : la Discipline, les annonces et les notes inchangées ('+D1.rk+' bilans, '+D1.mac+' annonces, '+D1.not+' note)');
await shot('demo');
// Septembre, l'année.
await p.evaluate(()=>kalDecaler(-1));await pause(400);
const D2=await p.evaluate(()=>({net:+((document.querySelector('#kal .kal-k.vedette .kal-nb')||{}).dataset||{}).v,mois:calMonth}));
ok(D2.net===ATT.sep&&D2.mois==='2026-09','Démo, septembre : $'+D2.net);
await p.evaluate(()=>{calMonth='2026-10';kalVue('annee')});await pause(400);
const D3=await p.evaluate(()=>({net:+((document.querySelector('#kal .kal-kpis.an .kal-k.vedette .kal-nb')||{}).dataset||{}).v,pil:!!document.querySelector('#kal .kal-kpis.an .kal-dm-pil'),
  mo:[...document.querySelectorAll('#kal .kal-mo')].map(b=>(b.querySelector('.kal-mo-h em')||{}).textContent).filter(t=>t&&t!=='—')}));
ok(D3.net===ATT.an&&D3.pil&&D3.mo.length===2,'Démo, l’année 2026 : $'+D3.net+', deux mois tradés ('+D3.mo.join(', ')+'), la pastille');
await shot('demo_annee');
await p.evaluate(()=>kalVue('mois'));await pause(300);
// Le panneau du jour : sans argent.
await p.evaluate(()=>kalPanneau('2026-10-08'));await pause(400);
const PA=await p.evaluate(()=>{const P=document.getElementById('kal-p');return {txt:P.textContent.replace(/\s+/g,' '),
  lignes:[...P.querySelectorAll('.kal-p-c')].map(b=>b.querySelector('b').textContent+' · '+b.querySelector('small').textContent.split(' · ').slice(0,2).join(' · ')+' · '+b.querySelector('em').textContent),
  aj:!!P.querySelector('.kal-p-aj')}});
ok(/P&L de trading en démo/.test(PA.txt)&&/\+\$700/.test(PA.txt)&&!PA.aj,'Démo, le panneau du 8 octobre : « P&L de trading en démo », +$700, ni « + Dépense » ni « + Payout »');
ok(PA.lignes.length===3&&PA.lignes.every(l=>/· démo · Démo · séance \d/.test(l)),'Démo, ses séances : trois comptes démo, « Démo · séance N » ('+PA.lignes.join(' | ')+')');
await shot('demo_panneau');
await p.evaluate(()=>kalPanneau('2026-10-09'));await pause(300);
const PB=await p.evaluate(()=>[...document.querySelectorAll('#kal-p .kal-p-jal')].map(b=>b.textContent.replace(/\s+/g,' ').trim()));
ok(PB.length===1&&/Topstep 50K · démo/.test(PB[0])&&/Validé en démo/.test(PB[0]),'Démo, le panneau du 9 octobre : « Topstep 50K · démo — Validé en démo »');
await p.evaluate(()=>kalFermer());await pause(200);
// La portée : la liste des seuls comptes démo, gardée à part.
await p.evaluate(()=>{KAL.portee='c:APX-1-C';kalSauver()});
await p.evaluate(()=>{const b=document.querySelector('#kal .kal-cpt-b');b.click()});await pause(300);
const ME=await p.evaluate(()=>({g:[...document.querySelectorAll('#kal-cpt .kal-cpt-g')].map(x=>x.textContent),o:[...document.querySelectorAll('#kal-cpt .kal-cpt-l button')].map(b=>b.querySelector('span:not(.jd-flogo)')?b.querySelector('span:not(.jd-flogo)').textContent:b.textContent)}));
ok(ME.g.join('|')==='Comptes démo'&&ME.o.length===5&&ME.o.every(n=>ATT.demos.includes(n)),'Démo, « Un compte » : les cinq comptes démo, un seul groupe ('+ME.o.join(', ')+')');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#kal-cpt .kal-cpt-l button')].find(b=>/Simulateur/.test(b.textContent));b.click()});await pause(400);
const PO=await p.evaluate(()=>({pD:KAL.porteeD,p:KAL.portee,net:+((document.querySelector('#kal .kal-k.vedette .kal-nb')||{}).dataset||{}).v,on:(document.querySelector('#kal .kal-cpt-b.on')||{}).textContent||''}));
ok(PO.pD==='c:SIM-1-C'&&PO.p==='c:APX-1-C'&&PO.net===ATT.sim&&/Simulateur/.test(PO.on),'Démo, un compte : le simulateur seul ($'+PO.net+'), la portée du réel intacte');
await p.evaluate(()=>jdMondeChoisir('kal','reel',{sansFocus:true}));await pause(400);
const PR=await p.evaluate(()=>({on:(document.querySelector('#kal .kal-cpt-b.on')||{}).textContent||'',p:kalPorteeDe('reel',getUserData().accounts)}));
ok(PR.p==='c:APX-1-C'&&!/Simulateur/.test(PR.on),'Réel : sa propre portée (un compte réel)');
await p.evaluate(()=>jdMondeChoisir('kal','demo',{sansFocus:true}));await pause(400);
ok(await p.evaluate(()=>KAL.porteeD==='c:SIM-1-C'&&+document.querySelector('#kal .kal-k.vedette .kal-nb').dataset.v===1630),'Démo : la portée du simulateur revient');
await p.evaluate(()=>{const b=document.querySelector('#kal .kal-cpt-b');b.click()});await pause(300);
const TOUS=await p.evaluate(()=>(document.querySelector('#kal-cpt .kal-cpt-tous')||{}).textContent||'');
await p.evaluate(()=>{const b=document.querySelector('#kal-cpt .kal-cpt-tous');if(b)b.click()});await pause(300);
ok(/Revenir à tous les comptes démo/.test(TOUS)&&await p.evaluate(()=>KAL.porteeD==='tout'),'« Revenir à tous les comptes démo »');
await p.evaluate(()=>{KAL.portee='tout';kalSauver()});
// La mesure « Argent réel » choisie en réel revient en réel, jamais en démo.
await p.evaluate(()=>{jdMondeChoisir('kal','reel',{sansFocus:true});kalMesure('argent')});await pause(300);
await p.evaluate(()=>jdMondeChoisir('kal','demo',{sansFocus:true}));await pause(400);
const ME2=await p.evaluate(()=>({mes:!!document.querySelector('#kal .kal-mes'),lab:(document.querySelector('#kal .kal-k.vedette .kal-v-t>span')||{}).textContent||'',net:+document.querySelector('#kal .kal-k.vedette .kal-nb').dataset.v}));
ok(!ME2.mes&&/P&L de trading/.test(ME2.lab)&&ME2.net===ATT.oct,'« Argent réel » choisi en réel : la démo reste au P&L de trading');
await p.evaluate(()=>jdMondeChoisir('kal','reel',{sansFocus:true}));await pause(300);
ok(await p.evaluate(()=>KAL.mesure==='argent'&&!!document.querySelector('#kal .kal-mes [aria-checked="true"]')&&/Argent réel/.test(document.querySelector('#kal .kal-mes [aria-checked="true"]').textContent)),'retour au réel : « Argent réel » revient');
await p.evaluate(()=>kalMesure('pl'));await pause(300);

/* ══════════ 4. Au clavier : ← → changent le monde, pas le mois ══════════ */
await p.evaluate(()=>{calMonth='2026-10';kalRendre();window.scrollTo(0,0)});await pause(300);
await p.focus('#kal .jd-monde[data-page="kal"] [aria-checked="true"]');
await p.keyboard.press('ArrowRight');await pause(600);
const K1=await p.evaluate(()=>{const a=document.activeElement;return {vue:jdMondeVue('kal'),mois:calMonth,focus:!!(a&&a.closest&&a.closest('#kal .jd-monde'))&&a.textContent.trim()==='Démo'}});
ok(K1.vue==='demo'&&K1.mois==='2026-10'&&K1.focus,'→ : la démo, le mois reste octobre, le focus sur « Démo »');
await p.keyboard.press('ArrowLeft');await pause(600);
const K2=await p.evaluate(()=>{const a=document.activeElement;return {vue:jdMondeVue('kal'),mois:calMonth,focus:!!(a&&a.closest&&a.closest('#kal .jd-monde'))&&a.textContent.trim()==='Réel'}});
const RK=await lire('kal');
ok(K2.vue==='reel'&&K2.mois==='2026-10'&&K2.focus,'← : le réel, le mois reste octobre, le focus sur « Réel »');
ok(pareil(RK,REF.oct),'← : octobre réel revient, au caractère près'+(pareil(RK,REF.oct)?'':' — '+ecart(RK,REF.oct)));
// Hors du sélecteur, les flèches changent toujours de mois.
await p.evaluate(()=>{document.activeElement.blur()});await p.keyboard.press('ArrowLeft');await pause(400);
ok(await p.evaluate(()=>calMonth==='2026-09'),'hors du sélecteur, ← change toujours de mois');
await p.evaluate(()=>{calMonth='2026-10';kalRendre()});await pause(300);

/* ══════════ 5. Le choix gardé par page ; l'accueil ; un jour ouvert depuis l'accueil ou les Statistiques ══════════ */
await p.evaluate(()=>jdMondeChoisir('kal','demo',{sansFocus:true}));await pause(300);
await p.evaluate(()=>{window.scrollTo(0,0);switchView('home')});await pause(800);
const A1=await lire('kal-home');
ok(await p.evaluate(()=>jdMondeVue('accueil')==='reel')&&pareil(A1,REF.acc),'le mois de l’accueil suit le tableau de bord (Réel), pas le Calendrier'+(pareil(A1,REF.acc)?'':' — '+ecart(A1,REF.acc)));
await p.evaluate(()=>{jdMondeChoisir('accueil','demo',{sansFocus:true});kalAccueil()});await pause(500);
const A2=await p.evaluate(()=>{const h=document.getElementById('kal-home');const cases={};h.querySelectorAll('.kal-j[data-iso]:not(.hors)').forEach(b=>{const v=b.querySelector('.kal-j-pl');if(v)cases[b.dataset.iso]=+v.dataset.v});
  return {net:+((h.querySelector('.kal-k.vedette .kal-nb')||{}).dataset||{}).v,pil:!!h.querySelector('.kal-dm-pil'),sel:!!h.querySelector('.jd-monde'),cases,mot:!!h.querySelector('.kal-s-mot')}});
ok(A2.net===ATT.oct&&A2.pil&&!A2.sel&&JSON.stringify(A2.cases)===JSON.stringify(Object.fromEntries(Object.keys(attOct).sort().map(i=>[i,attOct[i]]))),'l’accueil en démo : le mois démo ($'+A2.net+'), la pastille, chaque jour à son P&L démo');
await shot('accueil_demo');
await p.evaluate(()=>{jdMondeChoisir('kal','reel',{sansFocus:true})});
await p.evaluate(()=>{const b=document.querySelector('#kal-home .kal-j[data-iso="2026-10-08"]');b.click()});await pause(900);
const A3=await p.evaluate(()=>({vue:currentView,kal:jdMondeVue('kal'),pan:((document.getElementById('kal-p')||{}).textContent||'').replace(/\s+/g,' '),on:!!document.querySelector('#kal-p.on')}));
ok(A3.vue==='calendar'&&A3.kal==='demo'&&A3.on&&/P&L de trading en démo/.test(A3.pan)&&/\+\$700/.test(A3.pan),'un jour démo de l’accueil : le calendrier s’ouvre en démo, sur ce jour');
await p.evaluate(()=>{kalFermer();jdMondeChoisir('accueil','reel',{sansFocus:true});jdMondeChoisir('kal','reel',{sansFocus:true})});
// Depuis les Statistiques en démo : une barre du code-barres mène au jour démo.
await p.evaluate(()=>{jdMondeChoisir('stats','demo',{sansFocus:true});window.scrollTo(0,0);switchView('stats')});await pause(800);
const ST=await p.evaluate(()=>{const b=[...document.querySelectorAll('#st2 [data-kal]')].find(x=>x.dataset.kal==='2026-10-05');if(!b)return null;b.click();return b.dataset.kal});
await pause(900);
const ST2=await p.evaluate(()=>({vue:currentView,kal:jdMondeVue('kal'),pan:((document.getElementById('kal-p')||{}).textContent||'').replace(/\s+/g,' ')}));
ok(ST==='2026-10-05'&&ST2.vue==='calendar'&&ST2.kal==='demo'&&/P&L de trading en démo/.test(ST2.pan)&&/\+\$1,040/.test(ST2.pan),'un jour des Statistiques en démo : le calendrier s’ouvre en démo, sur ce jour (+$1,040)');
await p.evaluate(()=>{kalFermer();jdMondeChoisir('stats','reel',{sansFocus:true});jdMondeChoisir('kal','reel',{sansFocus:true})});

/* ══════════ 6. L'ancien thème : calRendre et jourDetail ══════════ */
const OLD=await p.evaluate(()=>{
  const z=document.createElement('div');z.id='tst-kal';z.hidden=true;z.innerHTML='<b id="tst-lbl"></b><i id="tst-tag"></i><div id="tst-grid"></div><div id="tst-sum"></div>';document.body.appendChild(z);
  const lire=()=>({sum:document.getElementById('tst-sum').textContent.replace(/\s+/g,' '),grid:document.getElementById('tst-grid').textContent.replace(/\s+/g,' ')});
  calMonth='2026-10';calRendre('tst');const r=lire();
  jdMondeChoisir('kal','demo',{sansFocus:true});calRendre('tst');const d=lire();
  const J=jourDetail('2026-10-09');
  jdMondeChoisir('kal','reel',{sansFocus:true});z.remove();
  return {r,d,J:{pay:J.pay.length,dep:J.dep.length,val:J.val,s:J.seances.map(s=>s.compte)}};
});
ok(/Octobre 2026 · démo/i.test(OLD.d.sum)&&/Comptes démo validés\s*1/.test(OLD.d.sum)&&/Comptes démo cramés\s*1/.test(OLD.d.sum)&&!/Payouts|Dépenses/.test(OLD.d.sum),'calRendre en démo : les jalons des comptes démo, sans argent ('+OLD.d.sum.trim()+')');
ok(/Payouts/.test(OLD.r.sum)&&!ATT.demos.some(n=>OLD.r.grid.includes(n)),'calRendre en réel : l’argent réel, aucun compte démo');
ok(OLD.J.pay===0&&OLD.J.dep===0&&OLD.J.val.join()==='Topstep 50K · démo'&&OLD.J.s.length&&OLD.J.s.every(n=>ATT.demos.includes(n)),'jourDetail en démo : les séances et le jalon des comptes démo, ni payout ni dépense');

/* ══════════ 7. Le mode Swing ══════════ */
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await vueKal();
await p.evaluate(()=>{kalFermer();KAL.vue='mois';SWK.mesure='pl';calMonth='2026-10';kalRendre()});await pause(400);
ok(await p.evaluate(()=>!!document.querySelector('#kal.swk .kal-bg>.jd-monde[data-page="kal"]+.kal-mes')),'Swing : le sélecteur devant la mesure « Positions · Argent réel »');
await p.locator('#kal .jd-monde[data-page="kal"] button',{hasText:'Démo'}).click();await pause(700);
const ATTW=await p.evaluate(()=>{const d=getUserData();const L=swgFermees(d,{monde:'demo'}).filter(x=>x.iso.startsWith('2026-10'));
  let brut=0;for(const x of d.swing.positions){if(!x.ferme||!String(x.ferme.date).startsWith('2026-10'))continue;const ks=(x.comptes||[]).filter(k=>d.accounts[k]&&d.accounts[k].demo);
    brut+=ks.length*(x.ferme.prix-x.entree)*(x.sens==='short'?-1:1)*2*(+x.qty||1)}
  const par={};L.forEach(x=>{par[x.iso]=Math.round(((par[x.iso]||0)+x.net)*100)/100});
  return {net:Math.round(L.reduce((s,x)=>s+x.net,0)*100)/100,brut,par}});
const DW=await p.evaluate(()=>{const a=document.activeElement, cases={};
  document.querySelectorAll('#kal .kal-j[data-iso]:not(.hors)').forEach(b=>{const v=b.querySelector('.kal-j-pl');if(v)cases[b.dataset.iso]=+v.dataset.v});
  return {vue:jdMondeVue('kal'),focus:!!(a&&a.closest&&a.closest('#kal .jd-monde'))&&a.textContent.trim()==='Démo',mes:!!document.querySelector('#kal .kal-mes'),
    couches:[...document.querySelectorAll('#kal .kal-couches button')].map(b=>b.textContent.trim()),portee:[...document.querySelectorAll('#kal .kal-portee button')].map(b=>b.textContent.trim()),
    pil:!!document.querySelector('#kal .kal-k.vedette .kal-dm-pil'),net:+((document.querySelector('#kal .kal-k.vedette .kal-nb')||{}).dataset||{}).v,cases,
    traits:[...new Set([...document.querySelectorAll('#kal .swk-tr i[data-p]')].map(i=>i.dataset.p))].sort(),
    ent:[...document.querySelectorAll('#kal .kal-j:not(.hors) .swk-ent')].map(e=>e.closest('.kal-j').dataset.iso).sort(),
    arg:document.querySelectorAll('#kal .kal-i-ar,#kal .kal-pay,#kal .kal-dep').length}});
ok(ATTW.brut===1300,'Swing, la démo comptée à part : brut $'+ATTW.brut+' en octobre (d1 et la part démo de d3)');
ok(DW.vue==='demo'&&DW.focus&&DW.pil&&!DW.mes,'Swing : « Démo » à la souris, le focus suit, la pastille, plus de mesure « Argent réel »');
ok(!DW.couches.includes('Argent')&&DW.portee.join('|')==='Tous les comptes démo|Un compte','Swing, Démo : ni couche Argent, la portée des seuls comptes démo');
const trie=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
ok(Math.abs(DW.net-ATTW.net)<0.01&&trie(DW.cases)===trie(ATTW.par),'Swing, Démo : $'+DW.net+' en octobre, le 7 et le 13 à leur net ('+JSON.stringify(DW.cases)+')');
ok(DW.traits.join(',')==='d1,d2,d3','Swing, Démo : les traits des positions démo, d2 ouverte comprise ('+DW.traits.join(', ')+')');
ok(DW.ent.join(',')==='2026-10-02,2026-10-09,2026-10-15','Swing, Démo : les entrées du 2, du 9 et du 15 octobre');
ok(DW.arg===0,'Swing, Démo : aucun argent réel');
await shot('swing_demo');
await p.evaluate(()=>kalPanneau('2026-10-07'));await pause(400);
const PW=await p.evaluate(()=>{const P=document.getElementById('kal-p');return {txt:P.textContent.replace(/\s+/g,' '),arg:/Argent réel/.test(P.textContent)}});
ok(/Positions en démo/.test(PW.txt)&&!PW.arg,'Swing, Démo, le panneau du 7 octobre : « Positions en démo », sans argent réel');
await p.evaluate(()=>kalFermer());
await p.evaluate(()=>{const b=document.querySelector('#kal .kal-cpt-b');b.click()});await pause(300);
const MW=await p.evaluate(()=>[...document.querySelectorAll('#kal-cpt [role=option]')].map(b=>b.textContent.replace(/\s+/g,' ').trim()));
await p.keyboard.press('Escape');await pause(200);
ok(MW.length>0&&MW.every(t=>ATT.demos.some(n=>t.includes(n))),'Swing, Démo, « Un compte » : les seuls comptes démo ('+MW.length+')');
// Au clavier.
await p.evaluate(()=>{document.getElementById('kal-cpt')&&document.getElementById('kal-cpt').remove();window.scrollTo(0,0)});
await p.focus('#kal .jd-monde[data-page="kal"] [aria-checked="true"]');
await p.keyboard.press('ArrowLeft');await pause(600);
const KW=await p.evaluate(()=>{const a=document.activeElement;return {vue:jdMondeVue('kal'),mois:calMonth,focus:!!(a&&a.closest&&a.closest('#kal .jd-monde'))&&a.textContent.trim()==='Réel'}});
const RKW=await lire('kal');
ok(KW.vue==='reel'&&KW.mois==='2026-10'&&KW.focus&&pareil(RKW,REF.sw.oct),'Swing, ← : le réel revient (au caractère près), le mois et le focus restent');
if(mobile){
  const pt=await p.evaluate(()=>[...document.querySelectorAll('#kal .jd-monde button')].map(b=>{const r=b.getBoundingClientRect();return Math.round(r.width)+'×'+Math.round(r.height)}));
  ok(pt.every(t=>{const[w,h]=t.split('×').map(Number);return w>=40&&h>=40}),'Swing au téléphone : le sélecteur en cibles de 40 px ('+pt.join(', ')+')');
}
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));

/* ══════════ 8. DM_SEUL : Démo d'office ══════════ */
await p.evaluate(DM_SEUL);
await p.evaluate(()=>{try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null;KAL.porteeD='tout';KAL.portee='tout'});
await vueKal();
await p.evaluate(()=>{KAL.vue='mois';calMonth='2026-10';kalRendre()});await pause(400);
const SE=await p.evaluate(()=>({vue:jdMondeVue('kal'),coche:(document.querySelector('#kal .jd-monde[data-page="kal"] [aria-checked="true"]')||{}).textContent,
  net:+((document.querySelector('#kal .kal-k.vedette .kal-nb')||{}).dataset||{}).v,mes:!!document.querySelector('#kal .kal-mes')}));
ok(SE.vue==='demo'&&SE.coche==='Démo'&&SE.net===720&&!SE.mes,'un membre qui n’a que des comptes démo : « Démo » d’office, octobre $'+SE.net);
await shot('seul');
await p.locator('#kal .jd-monde[data-page="kal"] button',{hasText:'Réel'}).click();await pause(600);
const SR=await p.evaluate(()=>({net:+((document.querySelector('#kal .kal-k.vedette .kal-nb')||{}).dataset||{}).v,cases:document.querySelectorAll('#kal .kal-j-pl').length,sel:!!document.querySelector('#kal .jd-monde')}));
ok(SR.net===0&&SR.cases===0&&SR.sel,'DM_SEUL, Réel : un mois vide, le sélecteur reste');

/* ══════════ 9. Rien de natif, aucun title, rien qui déborde, aucune erreur ══════════ */
await p.evaluate(s=>{userDataCache=JSON.parse(s);jdMondeChoisir('kal','demo',{sansFocus:true})},SNAP);
await vueKal();await p.evaluate(()=>kalPanneau('2026-10-08'));await pause(400);
ok(!(await debord()),'rien ne déborde (Démo, panneau ouvert)');
const tt=await sansTitle();ok(!tt.length,'aucun title'+(tt.length?' ('+tt.join(', ')+')':''));
ok(await p.evaluate(()=>!document.querySelector('#kal select:not([hidden]), #kal input[type=checkbox], #kal-p select')),'aucune liste ni case native');
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
