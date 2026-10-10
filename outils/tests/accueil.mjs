// L'accueil : bandeau « Bonjour » intact, le bandeau arc-en-ciel de l'équation du risque, puis le trésor (plaques d'or par mois),
// l'entonnoir de l'achat au payout, les comptes en couloirs, les séances.
//   node accueil.mjs [1440 900]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8425,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(1800);
// Le bandeau ne change pas
const h=await p.evaluate(()=>{const d=getUserData(),pay=d.accounting.payouts.reduce((s,x)=>s+(+x.amount||0),0),dep=d.accounting.expenses.reduce((s,x)=>s+(+x.price||0),0);
  return {net:document.getElementById('h-net-global-sub').textContent,att:(pay+dep)?'Payouts reçus'+money(pay).replace(/\.00$/,'')+'−Dépenses'+money(dep).replace(/\.00$/,''):'Aucun payout ni dépense sur cette période',lbl:document.getElementById('h-net-global-lbl').textContent,
    ech:!!document.querySelector('#h-net-global-sub .hn-eq')&&!!document.querySelector('#h-ech .ech2'),hello:document.getElementById('home-hello').textContent,
    ancien:['h-milestones','hfil-b','h-spark','h-accs','k-day'].filter(id=>document.getElementById(id)).length}});
ok(h.net.startsWith(h.att)&&h.lbl==='Bénéfice net global'&&h.ech&&/^Bonjour/.test(h.hello),'bandeau intact : '+h.hello+' · '+h.net+' · opération du net et repères');
ok(h.ancien===0,'les anciens blocs ont disparu');
// L'équation du risque : entre le bandeau et le trésor, peu haute, contour arc-en-ciel qui tourne, un seul bouton
const eqb=await p.evaluate(()=>{const b=document.querySelector('#acc2 > .a2-eqb');if(!b)return null;
  const q=b.getBoundingClientRect(),hero=document.querySelector('.home-hero').getBoundingClientRect(),tr=document.querySelector('#acc2 .a2-tresor').getBoundingClientRect();
  const arc=getComputedStyle(document.querySelector('.a2-eqb-arc>i')),halo=getComputedStyle(document.querySelector('.a2-eqb-halo>i'));
  return {h:Math.round(q.height),entre:q.top>=hero.bottom&&q.bottom<=tr.top&&b===document.getElementById('acc2').firstElementChild,
    btn:[...b.querySelectorAll('button')].map(x=>x.textContent.trim()),ico:b.querySelectorAll('button svg').length,arc:arc.animationName+' '+arc.animationIterationCount,halo:halo.animationName,
    conique:/conic-gradient/.test(arc.backgroundImage)}});
ok(eqb&&eqb.entre,'l’équation du risque : un bandeau entre « Bonjour » et le trésor');
ok(eqb&&eqb.h<=(W<600?80:90),'pas très haut : '+(eqb&&eqb.h)+' px');
ok(eqb&&eqb.btn.length===1&&eqb.btn[0]==='Équation du risque'&&eqb.ico===1,'un seul bouton, sans icône (le chevron seul) : '+(eqb&&eqb.btn.join(' | ')));
ok(eqb&&eqb.conique&&eqb.arc==='a2EqTour infinite'&&eqb.halo==='a2EqTour','contour arc-en-ciel qui tourne sans fin, halo compris ('+(eqb&&eqb.arc)+')');
const rot=async()=>p.evaluate(()=>getComputedStyle(document.querySelector('.a2-eqb-arc>i')).transform);
const r1=await rot();await p.waitForTimeout(400);const r2=await rot();
ok(r1!==r2,'il bouge vraiment');
await p.click('.a2-eqb-b');await p.waitForTimeout(900);
ok(await p.evaluate(()=>document.documentElement.classList.contains('eq-actif')&&!!document.getElementById('eq')),'le bouton ouvre l’équation du risque');
await p.evaluate(()=>fermerRituel());await p.waitForTimeout(300);
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');renderHome()});await p.waitForTimeout(100);
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.a2-eqb-arc>i')).animationName==='none'&&getComputedStyle(document.querySelector('.a2-eqb-halo>i')).animationName==='none'),'mouvement réduit : le contour reste immobile');
await p.evaluate(()=>{document.documentElement.classList.remove('v2-calme');renderHome()});await p.waitForTimeout(200);
await p.screenshot({path:S+'shots/accueil_eqb_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.a2-eqb');b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return {x:0,y:Math.max(0,q.top-60),width:innerWidth,height:q.height+120}})});
// Le bénéfice net : ce mois, cette année, depuis le début
const per=async(lib)=>{await p.click('.hn-rail button:has-text("'+lib+'")');await p.waitForTimeout(250);
  return p.evaluate(()=>{const d=getUserData(),t=todayISO();const m=document.querySelector('.hn-rail .on').textContent;
    const de=m==='Ce mois'?t.slice(0,7)+'-01':m==='Cette année'?t.slice(0,4)+'-01-01':'';
    const f=x=>String(x.date).slice(0,10)>=de&&String(x.date).slice(0,10)<=t;
    const pay=d.accounting.payouts.filter(f).reduce((s,x)=>s+(+x.amount||0),0),dep=d.accounting.expenses.filter(f).reduce((s,x)=>s+(+x.price||0),0);
    return {on:m,lbl:document.getElementById('h-net-global-lbl').textContent,sub:document.getElementById('h-net-global-sub').textContent,att:(pay+dep)?'Payouts reçus'+money(pay).replace(/\.00$/,'')+'−Dépenses'+money(dep).replace(/\.00$/,''):'Aucun payout ni dépense sur cette période',
      acc:!!document.querySelector('#acc2 .a2-tresor')}})};
let pm=await per('Ce mois');
ok(pm.on==='Ce mois'&&/Bénéfice net · .*2026/.test(pm.lbl)&&pm.sub.startsWith(pm.att),'ce mois : '+pm.lbl+' — '+pm.sub);
await p.screenshot({path:S+'shots/hero_per_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.home-hero').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}})});
pm=await per('Cette année');
ok(pm.lbl==='Bénéfice net · 2026'&&pm.sub.startsWith(pm.att),'cette année : '+pm.sub);
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-home-filtre')).mode==='annee'),'le choix est gardé');
pm=await per('Depuis le début');
ok(pm.lbl==='Bénéfice net global'&&pm.sub.startsWith(pm.att)&&pm.acc,'depuis le début : '+pm.sub);
// La phrase du jour : dans le bandeau, la même toute la journée, une autre demain
const q=await p.evaluate(()=>{const e=document.getElementById('home-quote');const t=e.querySelector('.hq-t p').textContent;
  const autres=[];for(let i=1;i<=3;i++){const d=new Date(Date.parse(todayISO()+'T12:00:00Z')+i*864e5).toISOString().slice(0,10);autres.push(a2PhraseDuJour(d)[0])}
  renderHome();
  const r=e.getBoundingClientRect(),hero=document.querySelector('.home-hero').getBoundingClientRect(),net=document.querySelector('.home-net').getBoundingClientRect();
  return {t,encore:e.querySelector('.hq-t p').textContent,auteur:e.querySelector('.hq-a').textContent,autres,dans:r.bottom<=hero.bottom&&r.left>=hero.left,chevauche:!(r.right<=net.left||r.top>=net.bottom||r.bottom<=net.top||r.left>=net.right)}});
ok(q.t&&q.t===q.encore&&q.autres.every(x=>x!==q.t)&&new Set(q.autres).size===3,'phrase du jour : « '+q.t+' » — '+q.auteur+' (une autre demain)');
ok(q.dans&&!q.chevauche,'la phrase tient dans le bandeau sans toucher au bénéfice net');
// Le trésor : le coffre (12 mois en aiguilles), la vitrine (un certificat par payout)
const t=await p.evaluate(()=>{const d=getUserData();
  const ai=document.querySelectorAll('#acc2 .vt-sg').length, barres=document.querySelectorAll('#acc2 .vt-sg-v').length;
  const ps=d.accounting.payouts.filter(x=>+x.amount>0);
  const ce=document.querySelectorAll('.a2-ce:not(.plus)').length;
  const tot=a2M(Number(document.querySelector('#acc2 .vt-cf-c b').getAttribute('data-v')));
  const pay=ps.reduce((s,x)=>s+(+x.amount||0),0);
  const rec=document.querySelectorAll('.a2-ce.rec').length;
  const pf=document.querySelectorAll('.a2-pf:not(.plus)').length;
  const lg=[...document.querySelectorAll('#acc2 .jd-flogo')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&Math.abs(r.width-r.height)>1}).length;
  const sansLogo=[...document.querySelectorAll('.a2-ce:not(.plus) header')].filter(h=>!h.querySelector('.jd-flogo')).length;
  return {ai,barres,ce,n:ps.length,tot,pay:'$'+Math.round(pay).toLocaleString('en-US'),rec,pf,lg,sansLogo}});
ok(t.ai===12&&t.barres>0,'coffre : 12 mois, '+t.barres+' segments d’or');
ok(t.tot===t.pay,'total au centre du coffre '+t.tot);
ok(t.ce===Math.min(40,t.n)&&t.rec===1,'vitrine : '+t.ce+' certificats, un « Record »');
ok(t.pf===0&&t.lg===0&&t.sansLogo===0,'logos à leur taille partout, plus de barre des prop firms dans le trésor');
// La bulle d'un certificat et d'un mois
const ce=await p.$('.a2-ce.rec');await ce.scrollIntoViewIfNeeded();await p.waitForTimeout(200);const b=await ce.boundingBox();
await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(250);
const tip=await p.evaluate(()=>{const e=document.querySelector('.a2-tt.on');return e?e.textContent:''});
ok(/\$/.test(tip)&&/le plus gros/.test(tip),'bulle du record : '+tip.slice(0,70));
await p.mouse.move(5,5);
await p.screenshot({path:S+'shots/accueil_'+W+'.png'});
// La vitrine défile
const avant=await p.evaluate(()=>document.querySelector('.a2-vit-r').scrollLeft);
await p.click('.a2-vit-nav button[aria-label="Suivants"]');await p.waitForTimeout(700);
ok(await p.evaluate(a=>document.querySelector('.a2-vit-r').scrollLeft>a,avant),'la vitrine défile');
// Objectif de payout
await p.click('.a2-cf-but');await p.waitForSelector('.jda-ov .jda-in');
await p.fill('.jda-in','60000');await p.keyboard.press('Enter');await p.waitForTimeout(600);
const ob=await p.evaluate(()=>({hm:getUserData().homeMilestones.payout,but:document.querySelector('.a2-cf-but').textContent,ring:!!document.querySelector('#acc2 .vt-cf-ob-v')}));
ok(ob.hm===60000&&ob.ring&&/75 %/.test(ob.but),'objectif de payout : anneau autour du coffre, '+ob.but);
// Plus d'entonnoir : ses deux taux sont en tête des comptes
const tx=await p.evaluate(()=>({ent:!!document.querySelector('.a2-ent'),taux:[...document.querySelectorAll('.a2-taux')].map(e=>e.textContent)}));
ok(!tx.ent&&tx.taux.length===2&&tx.taux.every(t=>/\d+ %/.test(t)),'taux en tête des comptes : '+tx.taux.join(' · '));
// Les comptes : une carte par compte, jauge vers l'objectif, filtre par phase
const c=await p.evaluate(()=>{const A=Object.values(getUserData().accounts).filter(a=>(a.state||'active')==='active');
  return {n:+document.querySelector('#a2-cp-t .a2-n').textContent,att:A.length,cartes:document.querySelectorAll('.a2-ca:not(.plus):not(.ajout)').length,
    jauges:document.querySelectorAll('.a2-ca .a2-ja').length,plus:!!document.querySelector('.a2-ca.plus'),
    ids:document.getElementById('acc2').textContent.match(/\b[A-Z]{2,4}-\d{1,3}-[CF]\b/g)}});
ok(c.n===c.att&&c.cartes===7&&c.jauges===7&&c.plus,'comptes en cours : '+c.n+' (7 cartes à jauge + « voir tous »)');
ok(!c.ids,'aucun identifiant interne affiché '+(c.ids||[]).slice(0,3).join(' '));
await p.click('.a2-cp-f button:has-text("Financés")');await p.waitForTimeout(300);
const fi=await p.evaluate(()=>[...document.querySelectorAll('.a2-ca:not(.plus):not(.ajout)')].every(e=>e.classList.contains('fi')));
ok(fi,'filtre Financés : seulement des financés (vert)');
await p.click('.a2-cp-f button:has-text("Tous")');await p.waitForTimeout(300);
// Un clic ouvre la fiche
const nom=await p.evaluate(()=>document.querySelector('.a2-ca .a2-ca-n b').textContent);
await p.click('.a2-ca:not(.plus):not(.ajout)');await p.waitForTimeout(700);
ok(await p.evaluate(n=>currentView==='account'&&document.getElementById('acc-page-title').textContent.indexOf(n)===0,nom),'un clic ouvre la fiche de '+nom);
await p.evaluate(()=>{closeAccountPage();switchView('home')});await p.waitForTimeout(800);
// Un seul compte : sa carte et « Ajouter un compte »
const un=await p.evaluate(()=>{const d=getUserData();window.__sv1=JSON.stringify(d);const A=d.accounts;const k=Object.keys(A).find(k=>A[k].phase==='funded'&&(A[k].state||'active')==='active');
  Object.keys(A).forEach(n=>{if(n!==k&&(A[n].state||'active')==='active')A[n].state='passed'});renderHome();
  const r={cartes:document.querySelectorAll('.a2-ca:not(.plus):not(.ajout)').length,ajout:!!document.querySelector('.a2-ca.ajout'),filtre:!!document.querySelector('.a2-cp-f')};
  userDataCache=JSON.parse(window.__sv1);renderHome();return r});
ok(un.cartes===1&&un.ajout&&!un.filtre,'un seul compte : sa carte et « Ajouter un compte », pas de filtre');
// Les séances
const s=await p.evaluate(()=>{const k=document.getElementById('kal-home'),sec=k&&k.closest('.a2-s');
  return {barres:document.querySelectorAll('.a2-se-svg rect').length,kal:document.querySelectorAll('#kal-home .kal-j').length,der:document.querySelectorAll('.a2-se-r').length,
    seul:!!sec&&sec.querySelectorAll('.a2-s,.a2-se-gr').length===0&&k.getBoundingClientRect().width>=sec.getBoundingClientRect().width-60,kpis:!!k.querySelector('.kal-kpis'),sem:k.querySelectorAll('.kal-sem').length}});
ok(s.barres>0&&s.barres<=30&&s.der>0,'séances : '+s.barres+' barres, '+s.der+' dernières');
ok(s.kal>=28&&s.seul&&s.kpis&&s.sem>=4,'calendrier du mois en grand, sur toute la largeur ('+s.kal+' jours, chiffres du mois, semaines)');
// Un clic sur un jour ouvre ce jour dans le calendrier
await p.evaluate(()=>{const j=document.querySelector('#kal-home .kal-j:not(.hors)');j.scrollIntoView();j.click()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>currentView==='calendar'&&!!document.querySelector('#kal-p.on, #kal-p')),'un jour cliqué s’ouvre dans le calendrier');
await p.evaluate(()=>{if(typeof kalFermer==='function')kalFermer();switchView('home')});await p.waitForTimeout(800);
// Rien ne déborde
const ov=await p.evaluate(()=>{const r=[];document.querySelectorAll('#acc2 *').forEach(e=>{if(e.closest('.a2-vit-r,.kal-s-fond,.kal-s-mot,.vt-s-fond,.vt-s-mot,.a2-eqb-arc,.a2-eqb-halo'))return;const b=e.getBoundingClientRect();if(b.width&&b.right>innerWidth+1)r.push(e.className)});return {r:r.slice(0,4),sw:document.documentElement.scrollWidth>innerWidth}});
ok(!ov.r.length&&!ov.sw,'rien ne déborde '+ov.r.join(' '));
// Sans aucun compte ni payout
await p.evaluate(()=>{const d=getUserData();window.__sv=JSON.stringify(d);d.accounts={};d.accounting.payouts=[];d.accounting.expenses=[];renderHome()});
const v=await p.evaluate(()=>({tr:!!document.querySelector('.a2-tresor .a2-vide'),ent:!document.querySelector('.a2-taux'),se:!!document.querySelector('.a2-seances .a2-vide')}));
ok(v.tr&&v.ent&&v.se,'compte neuf : trésor et séances vides expliqués, pas de taux');
await p.evaluate(()=>{userDataCache=JSON.parse(window.__sv);renderHome()});
ok(!natives.length,'aucune fenêtre native');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
