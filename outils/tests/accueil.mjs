// L'accueil : bandeau « Bonjour » intact, puis le trésor (plaques d'or par mois),
// l'entonnoir de l'achat au payout, les comptes en couloirs, les séances, le mois en grand,
// et « Tes objectifs » (seulement avec des objectifs de la semaine ou du mois en cours :
// un pupitre, une plaque par période, une carte-instrument par objectif).
//   node accueil.mjs [1440 900]
import {ouvrir,empireGros,objectifsDuJour,S} from './base.mjs';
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
ok(await p.evaluate(()=>!document.querySelector('#acc2 .a2o')&&!(getUserData().goals||[]).length),'sans objectif en cours, pas de bloc « Tes objectifs »');
// Le bandeau arc-en-ciel de l'équation du risque est retiré (l'équation est dans le menu, Ma journée)
ok(await p.evaluate(()=>!document.querySelector('.a2-eqb')&&document.getElementById('acc2').firstElementChild.classList.contains('a2-tresor')),'plus de bandeau arc-en-ciel : le trésor suit le bandeau « Bonjour »');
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
// (la vitrine s'aimante après le défilement : on attend qu'elle se pose, tout défilement efface la bulle)
const ce=await p.$('.a2-ce.rec');await ce.scrollIntoViewIfNeeded();await p.waitForTimeout(700);const b=await ce.boundingBox();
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
const ov=await p.evaluate(()=>{const r=[];document.querySelectorAll('#acc2 *').forEach(e=>{if(e.closest('.a2-vit-r,.kal-s-fond,.kal-s-mot,.vt-s-fond,.vt-s-mot,.a2o-fond,.a2o-mot'))return;const b=e.getBoundingClientRect();if(b.width&&b.right>innerWidth+1)r.push(e.className)});return {r:r.slice(0,4),sw:document.documentElement.scrollWidth>innerWidth}});
ok(!ov.r.length&&!ov.sw,'rien ne déborde '+ov.r.join(' '));
// ── Tes objectifs : la semaine et le mois en cours, un pupitre et une carte-instrument par objectif ──
await objectifsDuJour(p);
await p.evaluate(()=>{window.scrollTo(0,0);switchView('home')});await p.waitForTimeout(900);
const o0=await p.evaluate(()=>{const s=document.querySelector('#acc2 .a2o');if(!s)return null;
  const U=[...s.querySelectorAll('.a2o-u')], H=innerHeight, A=U.filter(u=>u.classList.contains('a2o-att'));
  return {n:U.length,att:A.length,sous:A.every(u=>u.getBoundingClientRect().top>=H-40),vieux:!!document.getElementById('h-objw')||!!document.querySelector('#acc2 .hobj-c')}});
ok(o0&&!o0.vieux,'avec des objectifs, le bloc « Tes objectifs » est là (plus d’anciennes cartes .hobj-c)');
ok(o0&&(o0.att===0||o0.sous),'ce qui est sous l’écran attend le défilement pour paraître ('+(o0&&o0.att)+' morceaux sur '+(o0&&o0.n)+')');
// Défiler jusqu'au bloc : chaque morceau paraît quand on le voit, les chiffres montent
await p.evaluate(async()=>{const s=document.querySelector('#acc2 .a2o'),t=s.getBoundingClientRect().top+scrollY;
  for(let y=t-innerHeight;y<t+s.offsetHeight;y+=180){scrollTo(0,y);await new Promise(r=>setTimeout(r,70))}});
await p.waitForTimeout(1900);
const o1=await p.evaluate(()=>{const U=[...document.querySelectorAll('#acc2 .a2o .a2o-u')].filter(u=>getComputedStyle(u).display!=='none');return {att:U.filter(u=>u.classList.contains('a2o-att')).length,vu:U.filter(u=>u.classList.contains('a2o-in')).length,n:U.length}});
ok(o1.att===0&&o1.vu===o1.n,'au défilement, tout paraît en s’animant ('+o1.vu+' / '+o1.n+')');
const o2=await p.evaluate(()=>{
  const s=document.querySelector('#acc2 .a2o'), d=getUserData(), lun=mondayOf(parisNow()), mo=todayISO().slice(0,7);
  const de=per=>d.goals.filter(g=>g.period===per&&g.periodKey===(per==='week'?lun:mo)).length;
  const nb=per=>s.querySelectorAll('.a2o-g[data-per="'+per+'"] .a2o-c[data-goal]').length;
  const cls=E=>E.st==='atteint'||E.st==='tenu'?'ok':E.st==='depasse'||E.st==='manque'?'mal':E.st==='retard'?'re':E.st==='avance'&&!E.bas&&E.val>E.att+1e-9?'av':'cours';
  const etats=[...s.querySelectorAll('.a2o-c[data-goal]')].map(c=>{const g=d.goals.find(x=>x.id===c.dataset.goal), E=objEtat(g);
    return {id:g.id,attendu:cls(E),dom:['ok','av','re','mal','cours'].find(k=>c.classList.contains(k)),val:c.querySelector('.a2o-c-c b').textContent,juste:objF(E.src,E.val),
      st:c.querySelector('.a2o-st').textContent,logo:!!c.querySelector('.a2o-lg .jd-flogo,.a2o-lg.ic svg'),courbe:!!c.querySelector('.a2o-sk svg path,.a2o-sk.stock .a2o-seg'),bande:c.querySelectorAll('.a2o-ck').length,cadran:c.querySelectorAll('.a2o-an .cr line').length}});
  const pl=[...s.querySelectorAll('.a2o-p')].map(x=>({c:['ok','av','re','mal','cours','vide'].find(k=>x.classList.contains(k)),pct:(x.querySelector('.a2o-p-c b')||{}).textContent,crans:x.querySelectorAll('.a2o-cr i').length,pips:x.querySelectorAll('.a2o-se i').length}));
  return {sem:nb('week'),nSem:de('week'),mois:nb('month'),nMois:de('month'),pl,etats,jours:[periodDays('week',lun).length,periodDays('month',mo).length],
    titre:s.querySelector('#a2-ob-t').textContent,phrase:s.querySelector('.a2-h p').textContent,dernier:s===document.getElementById('acc2').lastElementChild};
});
ok(o2.sem===o2.nSem&&o2.mois===o2.nMois&&o2.dernier,'une carte par objectif : '+o2.sem+' cette semaine, '+o2.mois+' ce mois-ci — « '+o2.titre+' » · '+o2.phrase);
ok(o2.pl.length===2&&o2.pl[0].crans===o2.jours[0]&&o2.pl[1].crans===o2.jours[1]&&o2.pl.every(x=>x.pips===8),'une plaque par période : '+o2.pl.map(x=>x.pct+' '+x.c+', '+x.crans+' séances en crans').join(' · ')+', série en 8 pastilles');
ok(o2.etats.every(e=>e.dom===e.attendu&&e.val===e.juste),'états et valeurs du moteur de la page : '+o2.etats.map(e=>e.id+' '+e.dom+' '+e.val+' « '+e.st+' »').join(', '));
ok(o2.etats.every(e=>e.logo&&e.courbe&&e.bande===2&&e.cadran===48),'chaque carte : logo ou icône, cadran à 48 crans, courbe du cumul (ou crans), bande de deux instruments');
const o3=await p.evaluate(()=>{
  const rgb=c=>(String(c).match(/[\d.]+/g)||[]).slice(0,3).map(Number).join(',');
  const C={ok:'47,203,110',av:'47,203,110',re:'242,85,90',mal:'242,85,90',cours:'228,228,232'};
  const mauvais=[];
  document.querySelectorAll('#acc2 .a2o-c[data-goal],#acc2 .a2o-p:not(.vide)').forEach(e=>{
    const k=['ok','av','re','mal','cours'].find(x=>e.classList.contains(x)), arc=e.querySelector('.a2o-an .v');
    const lis=rgb(getComputedStyle(e,'::before').backgroundColor), an=arc?rgb(getComputedStyle(arc).stroke):C[k];
    if(lis!==C[k]||an!==C[k])mauvais.push((e.dataset.goal||'plaque '+k)+' : liseré '+lis+', anneau '+an);
  });
  const or=c=>{const m=String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);if(!m)return false;const a=m[4]==null?1:+m[4];if(a<.12)return false;
    const r=+m[1]/255,g=+m[2]/255,b=+m[3]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;if(!dd)return false;
    const sa=dd/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/dd)%6:mx===g?(b-r)/dd+2:(r-g)/dd+4;h*=60;if(h<0)h+=360;return h>=36&&h<=58&&sa>.35&&l>.3&&l<.9};
  const dores=[];
  document.querySelectorAll('#acc2 .a2o *').forEach(e=>{if(e.closest('.jd-flogo'))return;const s=getComputedStyle(e);
    if([s.color,s.backgroundColor,s.borderTopColor,s.fill,s.stroke].some(or))dores.push(e.className.baseVal!=null?e.className.baseVal||e.tagName:e.className)});
  const degr=[...document.querySelectorAll('#acc2 .a2o :is(.a2o-cr i,.a2o-seg i,.a2o-seg u,.a2o-se i,.a2o-st,.a2o-ck,.a2o-c-c b,.a2o-p-c b)')].filter(e=>{const s=getComputedStyle(e);return s.backgroundImage!=='none'||/text/.test(s.webkitBackgroundClip||s.backgroundClip||'')}).length;
  const natif=document.querySelectorAll('#acc2 .a2o [title],#acc2 .a2o select,#acc2 .a2o input').length;
  return {mauvais,dores:[...new Set(dores)].slice(0,6),degr,natif};
});
ok(!o3.mauvais.length,'couleurs d’état : vert gagné ou en avance, rouge en retard ou manqué, argent en cours (liseré et anneau) '+o3.mauvais.join(' ; '));
ok(!o3.dores.length&&!o3.degr,'pas d’or, vert et rouge pleins (aucun dégradé, aucun texte en dégradé) '+o3.dores.join(' '));
ok(!o3.natif,'rien de natif : ni title, ni select, ni case');
// La bulle d'une carte (à la souris)
if(W>=860){const c=await p.$('#acc2 .a2o-c[data-goal]');await c.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(500);const bb=await c.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+60);await p.waitForTimeout(250);
  const t2=await p.evaluate(()=>{const e=document.querySelector('.a2-tt.on');return e?e.textContent:''});
  ok(/Ouvrir dans Objectifs/.test(t2),'bulle d’une carte : '+t2.slice(0,80));await p.mouse.move(5,5)}
// « Ajouter un objectif » complète une rangée, il n'en ouvre jamais une à lui seul
const o5=await p.evaluate(()=>[...document.querySelectorAll('#acc2 .a2o-cs')].map(g=>{const cols=getComputedStyle(g).gridTemplateColumns.split(' ').length,n=g.querySelectorAll('.a2o-c[data-goal]').length,aj=g.querySelector('.a2o-c.ajout');
  return {cols,n,aj:!!aj&&getComputedStyle(aj).display!=='none'}}));
ok(o5.every(x=>!x.aj||x.n%x.cols!==0),'« Ajouter un objectif » jamais seul sur sa rangée : '+o5.map(x=>x.n+' carte(s) sur '+x.cols+' colonne(s)'+(x.aj?' + ajouter':'')).join(' · '));
// Rien ne déborde, aucun libellé coupé ; au doigt, des cibles d'au moins 40 px
const o6=await p.evaluate(()=>{const W=innerWidth,out=[],coupes=[];
  document.querySelectorAll('#acc2 .a2o *').forEach(e=>{if(e.closest('[aria-hidden=true],svg'))return;const r=e.getBoundingClientRect();if(!r.width)return;
    if(r.right>W+1||r.left<-1)out.push(String(e.className));
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
    const s=getComputedStyle(e);if(s.overflow!=='visible'&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2))coupes.push(String(e.className)+' « '+e.textContent.trim().slice(0,30)+' »')});
  const sec=document.querySelector('#acc2 .a2o').getBoundingClientRect();
  return {out:[...new Set(out)].slice(0,5),coupes:coupes.slice(0,5),dans:sec.left>=0&&sec.right<=W+1}});
ok(!o6.out.length&&o6.dans,'rien ne déborde de l’écran '+o6.out.join(' '));
ok(!o6.coupes.length,'aucun libellé coupé '+o6.coupes.join(' ; '));
if(W<860){const petits=await p.evaluate(()=>[...document.querySelectorAll('#acc2 .a2o button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&getComputedStyle(b).display!=='none'&&(r.height<40||r.width<40)}).map(b=>String(b.className)));
  ok(!petits.length,'au doigt, des cibles d’au moins 40 px '+petits.join(' '))}
// Les captures : le bloc entier, et la vue quand on arrive dessus
// (le haut du bloc sous la barre fixe : elle ne recouvre pas la capture du bloc entier)
await p.evaluate(()=>{const s=document.querySelector('#acc2 .a2o');scrollTo(0,s.getBoundingClientRect().top+scrollY-110)});await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/accueil_objectifs_vue_'+W+'.png'});
const bloc=await p.evaluate(()=>{const r=document.querySelector('#acc2 .a2o').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height}});
await p.screenshot({path:S+'shots/accueil_objectifs_'+W+'.png',fullPage:true,clip:bloc});
// Un clic sur une carte : l'objectif s'ouvre dans la page Objectifs, sa carte vient au milieu de l'écran et s'allume
const cible=await p.evaluate(()=>{const c=document.querySelector('#acc2 .a2o-g[data-per="month"] .a2o-c[data-goal]')||document.querySelector('#acc2 .a2o-c[data-goal]');c.scrollIntoView({block:'center'});return {id:c.dataset.goal,per:c.closest('.a2o-g').dataset.per}});
await p.waitForTimeout(300);
await p.click('#acc2 .a2o-c[data-goal="'+cible.id+'"]');await p.waitForTimeout(1300);
const o4=await p.evaluate(id=>{const c=document.querySelector('#obj .obj-carte[data-goal="'+id+'"]'),r=c&&c.getBoundingClientRect();
  return {vue:currentView,per:objPer(),vise:!!c&&c.classList.contains('vise'),haut:r&&Math.round(r.top),bas:r&&Math.round(r.bottom),H:innerHeight}},cible.id);
ok(o4.vue==='goals'&&o4.per===cible.per&&o4.vise&&o4.haut>=60&&(o4.bas<=o4.H||o4.haut<o4.H/2),'un clic sur une carte ouvre l’objectif dans Objectifs ('+o4.per+'), sa carte à l’écran ('+o4.haut+' → '+o4.bas+'), allumée');
await p.screenshot({path:S+'shots/accueil_objectifs_vise_'+W+'.png'});
// La plaque de la semaine, au clavier ; « Tout voir »
await p.evaluate(()=>{scrollTo(0,0);switchView('home')});await p.waitForTimeout(700);
await p.evaluate(()=>{document.querySelectorAll('#acc2 .a2o-att').forEach(e=>e.classList.remove('a2o-att'));document.querySelector('#acc2 .a2o-p').scrollIntoView({block:'center'})});
await p.focus('#acc2 .a2o-p');await p.keyboard.press('Enter');await p.waitForTimeout(700);
ok(await p.evaluate(()=>currentView==='goals'&&objPer()==='week'&&!selWeek),'Entrée sur la plaque de la semaine : la semaine en cours dans Objectifs');
await p.evaluate(()=>{scrollTo(0,0);objAller('month',todayISO().slice(0,7));switchView('home')});await p.waitForTimeout(700);
await p.evaluate(()=>{document.querySelectorAll('#acc2 .a2o-att').forEach(e=>e.classList.remove('a2o-att'));document.querySelector('#acc2 .a2o-tout').scrollIntoView({block:'center'})});
await p.click('#acc2 .a2o-tout');await p.waitForTimeout(700);
ok(await p.evaluate(()=>currentView==='goals'&&objPer()==='week'),'« Tout voir » ouvre Objectifs sur la semaine en cours');
await p.evaluate(()=>{scrollTo(0,0);switchView('home')});await p.waitForTimeout(700);
// Beaucoup d'objectifs : 7 cartes puis « + N » ; rien pour le mois : sa plaque invite à fixer le cap ;
// un objectif d'autrefois (sans période ni sens) est lu comme la page le lira
const o8=await p.evaluate(()=>{const d=getUserData(),lun=mondayOf(parisNow()),sv=JSON.stringify(d.goals),r={};
  for(let i=0;i<8;i++)d.goals.push({id:'x'+i,period:'week',periodKey:lun,label:'Séance propre n°'+(i+1),source:'manual',firm:'',size:0,dir:'up',target:3,current:0,log:{}});
  renderHome();let g=document.querySelector('#acc2 .a2o-g[data-per="week"]');
  r.cartes=g.querySelectorAll('.a2o-c[data-goal]').length;r.plus=(g.querySelector('.a2o-c.plus b')||{}).textContent;r.n=d.goals.filter(x=>x.period==='week').length;
  d.goals=JSON.parse(sv).filter(x=>x.period==='week');renderHome();
  const v=document.querySelector('#acc2 .a2o-p.vide');r.vide=v?v.textContent:'';r.grp=document.querySelectorAll('#acc2 .a2o-g').length;
  d.goals=JSON.parse(sv);d.goals.push({id:'old',period:'week',label:'Ancien objectif',source:'payout',target:1500,current:0});renderHome();
  const o=document.querySelector('#acc2 .a2o-c[data-goal="old"]');r.old=o?o.querySelector('.a2o-c-c b').textContent:'';r.oldW=objF(goalSrc('payout'),goalValue({period:'week',periodKey:lun,source:'payout',firm:'',size:0,dir:'up',target:1500,log:{}}));
  d.goals=JSON.parse(sv);renderHome();return r});
ok(o8.cartes===7&&o8.plus==='+ '+(o8.n-7),'beaucoup d’objectifs : 7 cartes puis « '+o8.plus+' »');
ok(/Fixer le cap du mois/.test(o8.vide)&&o8.grp===1,'sans objectif du mois : sa plaque invite à fixer le cap');
ok(o8.old&&o8.old===o8.oldW,'un objectif d’autrefois (sans période ni sens) compte comme sur la page : '+o8.old);
// Mouvement réduit : rien n'attend, rien ne bouge, rien ne s'incline
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');scrollTo(0,0);switchView('home')});await p.waitForTimeout(500);
const o7=await p.evaluate(()=>({att:document.querySelectorAll('#acc2 .a2o-att').length,anim:[...document.querySelectorAll('#acc2 .a2o *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length,
  incline:[...document.querySelectorAll('#acc2 .a2o-c')].some(c=>c.onpointermove)}));
ok(!o7.att&&!o7.anim&&!o7.incline,'mouvement réduit : rien n’attend, rien ne bouge, rien ne s’incline');
await p.evaluate(()=>{document.documentElement.classList.remove('v2-calme');scrollTo(0,0);switchView('home')});await p.waitForTimeout(500);
// Sans aucun compte ni payout
await p.evaluate(()=>{const d=getUserData();window.__sv=JSON.stringify(d);d.accounts={};d.accounting.payouts=[];d.accounting.expenses=[];renderHome()});
const v=await p.evaluate(()=>({tr:!!document.querySelector('.a2-tresor .a2-vide'),ent:!document.querySelector('.a2-taux'),se:!!document.querySelector('.a2-seances .a2-vide')}));
ok(v.tr&&v.ent&&v.se,'compte neuf : trésor et séances vides expliqués, pas de taux');
await p.evaluate(()=>{userDataCache=JSON.parse(window.__sv);renderHome()});
ok(!natives.length,'aucune fenêtre native');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
