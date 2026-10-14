// Le calendrier refait : P&L par jour (carte de chaleur), semaine, chiffres du mois, portée, couches, année, panneau du jour (note, étiquette, ajouts), clavier.
import {ouvrir,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const S=new URL('.',import.meta.url).pathname;
const {p,errs,fin}=await ouvrir(8451,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK  ':'KO  ')+' '+m);
await empireGros(p);
await p.evaluate(()=>{localStorage.removeItem('jd-kal');KAL.vue='mois';KAL.portee='tout';calMonth='2026-07';switchView('calendar')});await p.waitForTimeout(1200);
const a=await p.evaluate(()=>{
  const d=getUserData();let pl=0,n=0;const jours={};
  Object.values(d.accounts).forEach(ac=>['challenge','funded'].forEach(ph=>(ac[ph]&&ac[ph].days||[]).forEach(j=>{const iso=String(j.date||'').slice(0,10);if(iso.startsWith('2026-07')){pl+=parseFloat(j.pl)||0;jours[iso]=1}})));
  const txt=document.querySelector('#kal .kal-k.vedette b').textContent;
  return {pl:Math.round(pl),txt,jours:Object.keys(jours).length,cases:document.querySelectorAll('#kal .kal-j').length,sem:document.querySelectorAll('#kal .kal-sem').length,
    col:document.querySelectorAll('#kal .kal-j.pos:not(.hors),#kal .kal-j.neg:not(.hors)').length};
});
ok(+a.txt.replace(/[^\d−-]/g,'').replace('−','-')===a.pl,'P&L du mois '+a.txt+' = '+a.pl);
ok(a.col===a.jours&&a.cases%7===0&&a.sem===a.cases/7,'cases colorées '+a.col+' = jours tradés '+a.jours+' · '+a.sem+' semaines');
await p.screenshot({path:S+'shots/kal_mois_'+W+'.png',fullPage:true});
// Portée : challenges seulement
const ch=await p.evaluate(()=>{kalPortee('challenge');const t=document.querySelector('#kal .kal-k.vedette b').textContent;kalPortee('tout');return t});
ok(ch!==a.txt,'portée Challenges : '+ch);
// Un compte : la liste maison (pas de menu natif), recherche, choix
await p.click('#kal .kal-cpt-b');await p.waitForSelector('#kal-cpt');
const lc=await p.evaluate(()=>({n:document.querySelectorAll('#kal-cpt .kal-cpt-l button').length,sel:document.querySelectorAll('#kal select').length,lw:document.querySelector('#kal-cpt .jd-flogo')?.getBoundingClientRect().width}));
await p.click('#kal-cpt .kal-cpt-l button');await p.waitForTimeout(400);
const un=await p.evaluate(()=>({p:KAL.portee,b:document.querySelector('#kal .kal-cpt-b').classList.contains('on')}));
ok(lc.n>0&&lc.sel===0&&lc.lw<=24&&un.p.startsWith('c:')&&un.b,'un compte : liste maison ('+lc.n+'), choisi '+un.p);
await p.evaluate(()=>kalPortee('tout'));
// Annonces macro jusqu'à fin 2026
ok(await p.evaluate(()=>macroDe('2026-12-10').includes('CPI')&&macroDe('2026-11-06').includes('NFP')&&macroDe('2026-12-09').includes('FOMC')),'annonces macro jusqu\'à décembre 2026');
// Couches : retirer l'argent
await p.evaluate(()=>kalCouche('argent'));
ok(await p.evaluate(()=>!document.querySelector('#kal .kal-pay,#kal .kal-dep')),'couche Argent masquée');
await p.evaluate(()=>kalCouche('argent'));
// Panneau du jour
const iso=await p.evaluate(()=>{const b=document.querySelector('#kal .kal-j.pos:not(.hors)');b.click();return b.getAttribute('onclick').match(/'(.+)'/)[1]});
await p.waitForTimeout(500);
const pa=await p.evaluate(()=>({logos:[...document.querySelectorAll('#kal-p .jd-flogo')].every(l=>l.getBoundingClientRect().width<=30),ids:/\bACC-\d/.test(document.getElementById('kal-p').textContent),on:document.getElementById('kal-p').classList.contains('on'),n:document.querySelectorAll('#kal-p .kal-p-c').length,sel:!!document.querySelector('#kal .kal-j.sel')}));
ok(pa.logos&&!pa.ids,'panneau : logos à leur taille, aucun identifiant interne');
ok(pa.on&&pa.n>0&&pa.sel,'panneau du jour ouvert ('+iso+') : '+pa.n+' séances');
await p.screenshot({path:S+'shots/kal_jour_'+W+'.png'});
// Note et étiquette
await p.fill('#kal-p textarea','FOMC, j\'ai coupé tôt');await p.waitForTimeout(900);
await p.evaluate(iso=>kalTag(iso,'news'),iso);await p.waitForTimeout(300);
const no=await p.evaluate(iso=>({n:getUserData().calNotes[iso],ic:!!document.querySelector('#kal .kal-j.sel .kal-not'),t:document.querySelector('#kal .kal-j.sel').classList.contains('t-news')}),iso);
ok(no.n&&no.n.txt==="FOMC, j'ai coupé tôt"&&no.n.tag==='news'&&no.ic&&no.t,'note et étiquette enregistrées, visibles sur la case');
// Clavier : jour suivant
await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
const suiv=await p.evaluate(()=>KAL.sel);
ok(suiv>iso,'→ : jour suivant ('+suiv+')');
// Ajout d'une dépense datée du jour
await p.evaluate(iso=>kalAjout(iso,'dep'),iso);await p.waitForTimeout(400);
ok(await p.evaluate(iso=>document.getElementById('cpa').classList.contains('on')&&CPA.f.date===iso&&CPA.mode==='dep',iso),'« + Dépense » ouvre le centre d\'ajout à la bonne date');
await p.evaluate(()=>cpaFermer(true));
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.getElementById('kal-p').classList.contains('on')),'Échap ferme le panneau');
// Année
await p.evaluate(()=>kalVue('annee'));await p.waitForTimeout(500);
const an=await p.evaluate(()=>({m:document.querySelectorAll('#kal .kal-mo').length,c:document.querySelectorAll('#kal .kal-mo-g i.pos,#kal .kal-mo-g i.neg').length}));
ok(an.m===12&&an.c>0,'vue Année : 12 mois, '+an.c+' jours colorés');
await p.screenshot({path:S+'shots/kal_annee_'+W+'.png',fullPage:true});
await p.evaluate(()=>document.querySelectorAll('#kal .kal-mo')[6].click());await p.waitForTimeout(400);
ok(await p.evaluate(()=>KAL.vue==='mois'&&calKey()==='2026-07'),'clic sur un mois : retour à la vue Mois');
// Relief 3D
await p.evaluate(()=>{KAL.relief=false;kalRelief()});await p.waitForTimeout(900);
const rl=await p.evaluate(()=>({on:!!document.querySelector('#kal .kal-scene.relief'),tours:document.querySelectorAll('#kal .kal-tour').length,b:document.querySelector('#kal .kal-relief-b').classList.contains('on')}));
ok(rl.on&&rl.tours===a.jours&&rl.b,'Relief 3D : '+rl.tours+' tours');
await p.screenshot({path:S+'shots/kal_relief_'+W+'.png'});
await p.evaluate(()=>kalRelief());
// ── La vue « Argent réel » (demande de l'utilisateur, 15 octobre 2026) : payouts − dépenses jour par jour, la rentabilité
// depuis le début ; une autre vue, le P&L de trading reste tel quel ──
await p.evaluate(()=>{calMonth='2026-07';kalVue('mois')});await p.waitForTimeout(300);
await p.click('#kal .kal-mes button:has-text("Argent réel")');await p.waitForTimeout(700);
const argent=(k,fin,f)=>p.evaluate(([k,fin,f])=>{
  // Les chiffres qui comptent (kal-nb) se lisent dans data-v : leur texte monte jusqu'à eux pendant l'arrivée.
  const d=getUserData(),num=t=>+String(t).replace(/[^\d.−-]/g,'').replace('−','-'),val=e=>Math.round(e.dataset.v!=null?+e.dataset.v:num(e.textContent));
  const ok=r=>{if(!f)return true;const a=String(r.account||'').trim().toLowerCase();return f.includes(a)};
  let pay=0,dep=0,tp=0,td=0;const jours={};
  (d.accounting.payouts||[]).forEach(r=>{const iso=String(r.date||'').slice(0,10),v=Number(r.amount)||0;if(!ok(r))return;if(iso.startsWith(k)){pay+=v;if(v){jours[iso]=(jours[iso]||0)+v}}if(iso&&iso<fin)tp+=v});
  (d.accounting.expenses||[]).forEach(r=>{const iso=String(r.date||'').slice(0,10),v=Number(r.price)||0;if(!ok(r))return;if(iso.startsWith(k)){dep+=v;if(v){jours[iso]=(jours[iso]||0)-v}}if(iso&&iso<fin)td+=v});
  const cases=[...document.querySelectorAll('#kal .kal-j:not(.hors)')].filter(b=>b.querySelector('.kal-j-pl'));
  const pts=[...document.querySelectorAll('#kal .kal-v-pt')],q=s=>document.querySelector('#kal '+s);
  return {mesure:KAL.mesure,stock:JSON.parse(localStorage.getItem('jd-kal')||'{}').mesure,net:Math.round(pay-dep),txt:val(q('.kal-k.vedette b')),lbl:(q('.kal-k.vedette .kal-v-t span')||q('.kal-k.vedette>span')).textContent,
    rt:q('.kal-i-rt b')?val(q('.kal-i-rt b')):null,tn:Math.round(tp-td),pa:q('.kal-i-pa b')?val(q('.kal-i-pa b')):null,pay:Math.round(pay),
    de:q('.kal-i-de b')?val(q('.kal-i-de b')):null,dep:Math.round(dep),jours:Object.keys(jours).length,ncases:cases.length,
    cases:cases.every(b=>Math.abs(+b.querySelector('.kal-j-pl').dataset.v-(jours[b.dataset.iso]||0))<.01),
    lib:(q('.kal-v-c')||{dataset:{}}).dataset.cumLib||'',fin:pts.length?Math.round(+pts[pts.length-1].dataset.cum):null,
    trades:!!q('.kal-i-an'),sous:[...document.querySelectorAll('#kal .kal-j:not(.hors) .kal-j-s')].map(e=>e.textContent).slice(0,4)}},[k,fin,f]);
let ar=await argent('2026-07','2026-08-01',null);
ok(ar.mesure==='argent'&&ar.stock==='argent'&&/^Argent réel/.test(ar.lbl)&&ar.txt===ar.net,'Argent réel : le mois = payouts − dépenses ('+ar.txt+' = '+ar.net+'), le choix est gardé');
ok(ar.ncases===ar.jours&&ar.cases&&ar.sous.every(t=>/payout|dépense/.test(t)),'chaque case = le net du jour ('+ar.ncases+' jours de payout ou de dépense : « '+ar.sous.join(' », « ')+' »)');
ok(ar.rt===ar.tn&&ar.fin===ar.tn&&ar.lib==='depuis le début'&&ar.pa===ar.pay&&ar.de===-ar.dep&&!ar.trades,
  'ta rentabilité depuis le début '+ar.rt+' (la courbe y arrive : '+ar.fin+'), payouts '+ar.pa+', dépenses '+ar.de+' ; aucun chiffre de trading');
await p.screenshot({path:S+'shots/kal_argent_'+W+'.png',fullPage:true});
// La portée en argent réel : les lignes qui nomment un financé.
await p.evaluate(()=>kalPortee('funded'));await p.waitForTimeout(400);
const fin1=await p.evaluate(()=>{const d=getUserData();return Object.entries(d.accounts).filter(([c,a])=>a&&a.phase==='funded'&&!a.live).flatMap(([c,a])=>[c.toLowerCase(),String(nomCompte(a)).trim().toLowerCase()])});
const arF=await argent('2026-07','2026-08-01',fin1);
ok(arF.txt===arF.net&&arF.rt===arF.tn,'portée Financés : seulement leurs payouts et leurs dépenses ('+arF.txt+', rentabilité '+arF.rt+')');
await p.evaluate(()=>kalPortee('tout'));await p.waitForTimeout(300);
// Le panneau du jour s'ouvre sur l'argent.
await p.evaluate(()=>{const b=[...document.querySelectorAll('#kal .kal-j:not(.hors)')].find(x=>x.querySelector('.kal-j-pl'));b.click()});await p.waitForTimeout(500);
const pj=await p.evaluate(()=>({t:document.querySelector('#kal-p .kal-p-net span').textContent,h:document.querySelector('#kal-p .kal-p-s h4').textContent}));
ok(pj.t==='Argent réel'&&/^Argent/.test(pj.h),'le panneau du jour s’ouvre sur l’argent réel');
await p.evaluate(()=>kalFermer());
// L'année en argent réel.
await p.evaluate(()=>kalVue('annee'));await p.waitForTimeout(500);
const arA=await argent('2026','2027-01-01',null);
ok(arA.txt===arA.net&&/^Argent réel 2026/.test(arA.lbl),'l’année en argent réel : '+arA.txt);
await p.evaluate(()=>kalVue('mois'));await p.waitForTimeout(400);
// Au clavier, ← revient au P&L de trading : rien n'a changé.
await p.focus('#kal .kal-mes button[aria-checked="true"]');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(500);
const back=await p.evaluate(()=>({m:KAL.mesure,t:Math.round(+document.querySelector('#kal .kal-k.vedette b').dataset.v),f:document.activeElement&&document.activeElement.getAttribute('aria-checked'),an:!!document.querySelector('#kal .kal-i-an')}));
ok(back.m==='pl'&&back.t===a.pl&&back.f==='true'&&back.an,'← : retour au P&L de trading, le même qu’avant ('+back.t+' = '+a.pl+'), le focus suit');
await p.evaluate(()=>kalMesure('argent'));await p.waitForTimeout(300);
// L'accueil : le même calendrier, en petit ; un clic mène au jour
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(800);
const ac=await p.evaluate(()=>({j:document.querySelectorAll('#kal-home .kal-j').length,old:!!document.getElementById('hcal-grid')}));
ok(ac.j>=28&&!ac.old,'accueil : nouveau calendrier ('+ac.j+' cases)');
ok(await p.evaluate(()=>KAL.mesure==='argent'&&/^P&L de trading/.test(document.querySelector('#kal-home .kal-k.vedette .kal-v-t span').textContent)),'l’accueil garde le P&L de trading, même en vue Argent réel');
await p.evaluate(()=>document.querySelector('#kal-home .kal-j.pos').click());await p.waitForTimeout(600);
ok(await p.evaluate(()=>currentView==='calendar'&&document.getElementById('kal-p').classList.contains('on')),'clic sur un jour de l\'accueil : le panneau du jour s\'ouvre');
await p.evaluate(()=>kalFermer());
await p.evaluate(()=>kalMesure('pl'));
const larg=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
ok(larg,'rien ne déborde en largeur');
console.log('fenêtres natives :',natives,'erreurs :',errs.length?errs.slice(0,3):'aucune');
await fin();
