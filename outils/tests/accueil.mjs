// L'accueil : bandeau « Bonjour » intact, puis le trésor (plaques d'or par mois),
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
// Les repères (« Ton net te paie »), revus après la remarque d'un client (« ça bugue, je ne comprends pas comment
// l'utiliser ») : un prix à la française, Entrée qui passe au champ suivant, une ligne à moitié remplie signalée,
// les repères au-delà du troisième, un net négatif expliqué, un multiple énorme qui tient dans l'anneau.
const px=await p.evaluate(()=>[['1.200',1200],['1 200',1200],['1 200',1200],['1,200',1200],['1 200,50 €',1200.5],['1.200,50',1200.5],['1,200.50',1200.5],
  ['12,5',12.5],['0.25',.25],['900',900],['900 €',900],['2.5',2.5],['-5',NaN],['abc',NaN],['',NaN]].filter(([s,v])=>{const r=echPrix(s);return !(Number.isNaN(v)?Number.isNaN(r):r===v)}).map(x=>x[0]));
ok(!px.length,'prix à la française : « 1.200 », « 1 200 », « 1 200,50 € », « 12,5 » lus juste'+(px.length?' — faux : '+px.join(' | '):''));
const ct=await p.evaluate(()=>[echCourt(345),echCourt(1234),echCourt(26e3),echCourt(1.3e6),echCourt(.4),echCourt(2.25)].join(' '));
ok(ct==='×345 ×1,2 k ×26 k ×1,3 M 40 % ×2,3','chiffres courts des médaillons : '+ct);
await p.evaluate(async()=>{const d=getUserData();window.__svR=JSON.stringify(d.reperes||[]);d.reperes=[];await saveUserData(d);homeNetRendre()});
const r0=await p.evaluate(()=>{const e=document.querySelector('#h-ech .ech2-0');return e?e.innerText.replace(/\s+/g,' '):''});
ok(/Et en vrai, ton net représente quoi \?/.test(r0)&&/Ajouter un repère/.test(r0),'sans repère : l’invitation explique (« '+r0.slice(0,60)+'… »)');
await p.click('#h-ech .ech2-vide');await p.waitForSelector('.ech-dlg');await p.waitForTimeout(120);
const foc=()=>p.evaluate(()=>{const a=document.activeElement;return (a.dataset.i||'')+':'+(a.dataset.k||a.className||a.tagName)});
ok(await foc()==='0:label'&&await p.evaluate(()=>/Comment ça marche/.test(document.querySelector('.ech-expl').textContent)),'la fenêtre s’ouvre sur le nom, et dit comment ça marche');
await p.keyboard.type('Loyer');await p.keyboard.press('Enter');
ok(await p.evaluate(()=>!!document.querySelector('.ech-dlg'))&&await foc()==='0:montant','Entrée dans le nom passe au prix (la fenêtre reste ouverte)');
await p.keyboard.type('1.200');
const r1=await p.evaluate(()=>{const net=Number(document.getElementById('h-net-global').dataset.net)/jdTaux(getUserData());
  return {res:document.querySelector('.ech-dlg [data-r="0"]').textContent,att:net>0?echFait(net/1200):'—'}});
ok(r1.res===r1.att,'« 1.200 » = 1 200 € : ton net en paie '+r1.res+' (attendu '+r1.att+')');
await p.click('.ech-dlg [data-add]');await p.keyboard.type('Voyage au Japon');await p.click('.ech-dlg [data-ok]');await p.waitForTimeout(150);
const r2=await p.evaluate(()=>{const m=document.querySelector('.ech-dlg .ech-msg');return {ouv:!!document.querySelector('.ech-dlg'),msg:m&&!m.hidden?m.textContent:'',err:!!document.querySelector('.ech-dlg [data-row="1"].err')}});
ok(r2.ouv&&/prix de « Voyage au Japon »/.test(r2.msg)&&r2.err&&await foc()==='1:montant','une ligne sans prix se signale au lieu de disparaître : « '+r2.msg+' »');
await p.keyboard.type('3 500');
ok(await p.evaluate(()=>document.querySelector('.ech-dlg .ech-msg').hidden&&!document.querySelector('.ech-dlg .err')),'le message s’efface dès que le prix est tapé');
for(const i of [0,1,2]){await p.click('.ech-dlg [data-idee="'+i+'"]');await p.waitForTimeout(60)}
const r3=await p.evaluate(()=>({n:document.querySelectorAll('.ech-dlg .ech-r').length,note:document.querySelector('.ech-dlg .ech-note').textContent,
  eteintes:[0,1,2].every(i=>document.querySelector('.ech-dlg [data-idee="'+i+'"]').disabled)&&!document.querySelector('.ech-dlg [data-idee="3"]').disabled,
  focIdee:document.activeElement.dataset.idee}));
ok(r3.n===5&&/3 premiers/.test(r3.note)&&r3.eteintes&&r3.focIdee==='3','idées : 5 repères, celles ajoutées s’éteignent, le focus passe à la suivante · '+r3.note);
await p.click('.ech-dlg [data-up="4"]');
ok(await p.evaluate(()=>document.querySelector('.ech-dlg [data-i="3"][data-k="label"]').value==='semaines de vacances'),'↑ remonte un repère');
await p.keyboard.press('Control+Enter');await p.waitForTimeout(300);
const r4=await p.evaluate(()=>({ouv:!!document.querySelector('.ech-dlg'),R:getUserData().reperes.map(r=>r.label+'='+r.montant),md:document.querySelectorAll('#h-ech .ech3').length,
  plus:(document.querySelector('#h-ech .ech2-plus')||{}).textContent,foc:document.activeElement.classList.contains('ech2-ed'),
  tip:(document.querySelector('#h-ech .ech3')||{dataset:{}}).dataset.tip||''}));
ok(!r4.ouv&&r4.R.join(' | ')==='Loyer=1200 | Voyage au Japon=3500 | mois de loyer=900 | semaines de vacances=1500 | billets Paris–Tokyo=1100','⌘ / Ctrl + Entrée enregistre : '+r4.R.join(' | '));
ok(r4.md===3&&r4.plus==='+2'&&r4.foc,'l’accueil montre les 3 premiers et « +2 » ; le focus revient sur « Modifier »');
ok(/^Ton net \(.+\s€\) paie .+« Loyer » \(1\s200\s€\)/.test(r4.tip),'la bulle d’un médaillon dit le calcul : '+r4.tip);
await p.screenshot({path:S+'shots/reperes_'+W+'.png',clip:await p.evaluate(()=>{const b=document.querySelector('.home-hero').getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}})});
// Un médaillon ouvre sa ligne ; « +2 » ouvre le quatrième ; Échap sans changement ferme tout de suite
await p.click('#h-ech .ech3:nth-child(2)');await p.waitForSelector('.ech-dlg');await p.waitForTimeout(120);
ok(await foc()==='1:montant','un clic sur un médaillon ouvre sa ligne (le prix)');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.ech-dlg')&&!document.querySelector('.jda-ov')),'Échap sans changement ferme sans rien demander');
await p.click('#h-ech .ech2-plus');await p.waitForSelector('.ech-dlg');await p.waitForTimeout(120);
ok(await foc()==='3:montant','« +2 » ouvre la fenêtre sur le quatrième repère');
// Un prix minuscule s'explique ; fermer avec des changements demande confirmation
await p.fill('.ech-dlg [data-i="3"][data-k="montant"]','1,2');
ok(await p.evaluate(()=>/1,2 € seulement \?/.test((document.querySelector('.ech-dlg [data-row="3"] .ech-av')||{}).textContent||'')),'un prix de 1,2 € fait demander s’il ne manquait pas des zéros');
await p.keyboard.press('Escape');await p.waitForSelector('.jda-ov');
ok(await p.evaluate(()=>/Abandonner les changements/.test(document.querySelector('.jda-ov').textContent)),'fermer avec des changements : « Abandonner les changements ? »');
await p.click('.jda-ov .jda-non');await p.waitForTimeout(450);
ok(await p.evaluate(()=>!!document.querySelector('.ech-dlg')&&!document.querySelector('.jda-ov')),'« Continuer » garde la fenêtre ouverte');
await p.click('.ech-dlg .modal-close');await p.waitForSelector('.jda-ov');await p.click('.jda-ov .jda-ok');await p.waitForTimeout(450);
ok(await p.evaluate(()=>!document.querySelector('.ech-dlg')&&getUserData().reperes[3].montant===1500),'« Abandonner » ferme sans rien changer');
// Un net qui n'est pas positif sur la période : les médaillons s'expliquent au lieu de disparaître sans un mot
const r5=await p.evaluate(()=>{const d=getUserData(),m=homeFiltre.mode;homeFiltre.mode='mois';setHTML('h-ech',echHTML(d,-250));
  const e=document.querySelector('#h-ech .ech2');const r={t:e.innerText.replace(/\s+/g,' '),per:!!e.querySelector('.ech2-per'),tout:echNetTout(d)};homeFiltre.mode=m;return r});
ok(/Ce mois-ci, ton net n’est pas positif : tes 5 repères reviennent dès qu’il l’est/.test(r5.t)&&r5.per===(r5.tout>0),'net négatif ce mois-ci : « '+r5.t.slice(0,90)+'… »'+(r5.per?' et « Voir avec ton net depuis le début »':''));
if(r5.per){await p.click('#h-ech .ech2-per');await p.waitForTimeout(350);
  ok(await p.evaluate(()=>homeFiltre.mode==='tout'&&document.querySelectorAll('#h-ech .ech3').length===3),'« Voir avec ton net depuis le début » ramène les médaillons')}
// Un multiple énorme (un café à 2,50 €) tient dans son anneau
await p.evaluate(async()=>{const d=getUserData();d.reperes.unshift({label:'cafés',montant:2.5});await saveUserData(d);homeNetRendre()});await p.waitForTimeout(300);
const r6=await p.evaluate(()=>{const b=document.querySelector('#h-ech .ech3 b'),g=document.createRange();g.selectNodeContents(b);const t=g.getBoundingClientRect(),r=b.closest('.ech3-r').getBoundingClientRect();
  const l=document.querySelector('#h-ech .ech2-l'),B=[...l.children].map(c=>c.getBoundingClientRect());
  return {txt:b.textContent,w:t.width,in:r.width-12,ligne:B.every(x=>x.top<B[0].bottom&&x.bottom>B[0].top),titres:document.querySelectorAll('#h-ech [title]').length}});
ok(r6.w<=r6.in&&r6.ligne,'un gros multiple tient dans l’anneau ('+r6.txt+' : '+Math.round(r6.w)+' px sur '+Math.round(r6.in)+'), les médaillons et « +N » sur une ligne');
ok(!r6.titres,'aucune bulle title dans les repères');
await p.evaluate(async r=>{const d=getUserData();d.reperes=JSON.parse(r);await saveUserData(d);homeNetRendre()},await p.evaluate(()=>window.__svR));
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
    jauges:document.querySelectorAll('.a2-ca .cpt-md').length,cadrans:document.querySelectorAll('.a2-ca svg.a2-an,.a2-ca .a2-ja').length,courbes:document.querySelectorAll('.a2-ca .cpt-skw').length,plus:!!document.querySelector('.a2-ca.plus'),
    ids:document.getElementById('acc2').textContent.match(/\b[A-Z]{2,4}-\d{1,3}-[CF]\b/g)}});
ok(c.n===c.att&&c.cartes===7&&c.jauges===7&&c.courbes===7&&!c.cadrans&&c.plus,'comptes en cours : '+c.n+' (7 cartes à médaille et courbe, sans cadran, + « voir tous »)');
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
const ov=await p.evaluate(()=>{const r=[];document.querySelectorAll('#acc2 *').forEach(e=>{if(e.closest('.a2-vit-r,.kal-s-fond,.kal-s-mot,.vt-s-fond,.vt-s-mot'))return;const b=e.getBoundingClientRect();if(b.width&&b.right>innerWidth+1)r.push(e.className)});return {r:r.slice(0,4),sw:document.documentElement.scrollWidth>innerWidth}});
ok(!ov.r.length&&!ov.sw,'rien ne déborde '+ov.r.join(' '));
// Sans aucun compte ni payout
await p.evaluate(()=>{const d=getUserData();window.__sv=JSON.stringify(d);d.accounts={};d.accounting.payouts=[];d.accounting.expenses=[];renderHome()});
const v=await p.evaluate(()=>({tr:!!document.querySelector('.a2-tresor .a2-vide'),ent:!document.querySelector('.a2-taux'),se:!!document.querySelector('.a2-seances .a2-vide')}));
ok(v.tr&&v.ent&&v.se,'compte neuf : trésor et séances vides expliqués, pas de taux');
await p.evaluate(()=>{userDataCache=JSON.parse(window.__sv);renderHome()});
// ══════════ Ton profil de la Communauté en tête (7 novembre 2026) ══════════
// Connecté (un membre de la Communauté) : la tête de ton profil remplace le bandeau « Bonjour » — ta photo, ton nom, tes chiffres, ta
// bio, tes tags, tes prop firms, tes 4 dernières semaines —, et dans la même carte la date, la phrase du jour, « Mode Trading » et le
// bénéfice net. Modifier le profil (la feuille de la Communauté) : l'accueil suit. En Swing, le cockpit prend sa place.
await p.evaluate(()=>{currentUser=Object.assign(currentUser||{},{uid:'moi',email:'membre@exemple.com'});const d=getUserData();
  d.social=Object.assign({},d.social,{pseudo:'Hichem',visible:true,bio:'Trading saved my life',ville:'Nice',tags:['Scalping','NQ'],couv:2});renderHome()});
await p.waitForTimeout(500);
const pf=await p.evaluate(()=>{const z=document.getElementById('home-pf');if(!z)return null;const h=document.querySelector('#view-home .home-hero');
  return {vieux:getComputedStyle(h).display,nom:z.querySelector('.cm-ig-l1 h2').childNodes[0].textContent,n:[...z.querySelectorAll('.cm-ig-n span')].map(x=>x.textContent).join('|'),
    bio:(z.querySelector('.cm-pf-bio')||{}).textContent,tags:[...z.querySelectorAll('.cm-pf-tags span')].map(x=>x.textContent).join(','),ville:/Nice/.test(z.textContent),
    firmes:z.querySelectorAll('.cm-ig-f>span').length,s4:!!z.querySelector('.cm-pf-4s .cm-c4, .cm-pf-4s'),edit:!!z.querySelector('.cm-pf-edit'),
    jour:['home-date','home-quote','mt-lance'].every(i=>!!z.querySelector('.hp-jour #'+i)),net:!!z.querySelector('.hp-net #h-net-global'),
    q:(document.getElementById('home-quote')||{}).textContent.length,haut:Math.round(z.getBoundingClientRect().top)<300,av:!!z.querySelector('.cm-ig-av .cm-ro.xl')}});
ok(pf&&pf.vieux==='none'&&pf.nom==='Hichem'&&pf.av&&/publication\|abonné\|abonnement/.test(pf.n)&&pf.bio==='Trading saved my life'&&pf.tags==='Scalping,NQ'&&pf.ville&&pf.firmes>0&&pf.s4&&pf.edit,
  'connecté : la tête de ton profil de la Communauté remplace le bandeau (« '+(pf&&pf.nom)+' », '+(pf&&pf.n)+', '+(pf&&pf.firmes)+' prop firms, 4 dernières semaines, « Modifier le profil »)');
ok(pf&&pf.jour&&pf.net&&pf.q>10,'dans la même carte : la date, la phrase du jour, « Mode Trading » et le bénéfice net');
let pm2=await per('Ce mois');
ok(pm2.on==='Ce mois'&&/Bénéfice net · /.test(pm2.lbl),'le sélecteur du net marche toujours dans la carte du profil ('+pm2.lbl+')');
await per('Depuis le début');
// Modifier le profil depuis l'accueil : la feuille de la Communauté ; enregistré, l'accueil suit.
await p.click('#home-pf .cm-pf-edit');await p.waitForTimeout(400);
const fe=await p.evaluate(()=>!!document.getElementById('sp-bio'));
await p.fill('#sp-bio','Discipline avant tout');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#sf-prof button')].find(x=>/Enregistrer/.test(x.textContent));if(b)b.click()});await p.waitForTimeout(600);
const bio2=await p.evaluate(()=>({b:(document.querySelector('#home-pf .cm-pf-bio')||{}).textContent,s:getUserData().social.bio}));
ok(fe&&bio2.s==='Discipline avant tout'&&bio2.b==='Discipline avant tout','« Modifier le profil » depuis l’accueil : la feuille de la Communauté, et l’accueil suit (« '+bio2.b+' »)');
const rien=await p.evaluate(()=>{const z=document.getElementById('home-pf'),r=[];z.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect(),q=z.getBoundingClientRect();if(b.width&&(b.right>q.right+1||b.left<q.left-1))r.push(e.className&&e.className.baseVal==null?e.className:e.tagName)});return [...new Set(r)].slice(0,5)});
ok(!rien.length,'rien ne déborde de la carte du profil'+(rien.length?' : '+rien.join(', '):''));
await p.screenshot({path:S+'shots/accueil_profil_'+W+'.png'});
// En Swing, le cockpit prend la place (la carte du profil se cache comme le bandeau d'avant).
const sw=await p.evaluate(()=>{document.documentElement.classList.add('jd-swing');const v=getComputedStyle(document.getElementById('home-pf')).display;document.documentElement.classList.remove('jd-swing');return v});
ok(sw==='none','en Swing, la carte du profil se cache');
ok(!natives.length,'aucune fenêtre native');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
