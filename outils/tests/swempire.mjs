// L'Empire en mode Swing (outils/swing/sw-empire.js, 18 octobre 2026) : la page se lit sur les comptes du swing et sur les
// lignes de la comptabilité du swing. Les tuiles (édifices, payouts en vert, « Positions » à la place de « Séances » — les
// positions clôturées, leur R total, les gagnantes —, la conquête, l'or de l'empire), recalculées à part sur les données
// de démonstration ; la ligne d'horizon et les quatre listes (les seuls comptes du swing) ; les terres (payouts − dépenses
// du swing, firme par firme) ; la chronique (les comptes et les positions clôturées, de la plus récente à la plus ancienne ;
// les temps forts et la meilleure position ; un clic ouvre le compte, une position hors compte mène au journal swing) ;
// les Travaux du swing (le stop de chaque position, la thèse, le plan de la semaine, le bilan de la semaine, la revue du
// week-end, la toison d'or) — remplis par le cockpit et la Discipline de la semaine, récompensés par le moteur des missions
// du monde (mdmVerifier : l'XP et l'or, comptés dans la tuile de l'or), sans toucher aux missions du Scalping ; le fil
// d'Ariane suit le bilan de la semaine ; « Y aller » mène au plan et à la Discipline ; la bascule qui rend la page du
// Scalping telle quelle ; rien de natif, aucun title, rien qui déborde, des cibles de 40 px au doigt, aucune erreur.
//   node swempire.mjs [1440 900]      (et 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),tel=W<700;
const {p,errs,fin}=await ouvrir(8577,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=async(n,full=true)=>p.screenshot({path:S+'shots/swemp_'+n+'_'+W+'.png',fullPage:full});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], h=document.getElementById('emp').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#emp *').forEach(e=>{if(e.closest('[aria-hidden="true"],svg'))return;const r=e.getBoundingClientRect();if(!r.width)return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
const reglesMaison=()=>p.evaluate(()=>({title:document.querySelectorAll('#emp [title]').length,natif:document.querySelectorAll('#emp select,#emp input[type=checkbox]').length,
  petits:innerWidth<700?[...document.querySelectorAll('#emp button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height<39.5}).map(b=>b.className+' '+b.getBoundingClientRect().height.toFixed(2)):[]}));
const page=()=>p.evaluate(()=>document.getElementById('emp').innerHTML);
const txt=s=>String(s||'').replace(/\s+/g,' ').trim();
const lire=()=>p.evaluate(()=>{const qa=(s,r)=>[...(r||document).querySelectorAll(s)], t=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
  const gr=id=>{const g=document.getElementById(id);return g?{n:t(g.querySelector('.emp-gr-n')),l:qa('.emp-li .ap-li-t b',g).map(t),v:qa('.emp-li .ap-li-v',g).map(t),vide:!!g.querySelector('.emp-vide')}:null};
  return {tete:t(document.querySelector('#emp .emp-tete p')),age:t(document.querySelector('#emp .emp-age')),
    k:qa('#emp .emp-k').map(k=>({lib:t(k.querySelector('.emp-k-h')),v:t(k.querySelector('.emp-k-v')),vcls:k.querySelector('.emp-k-v').className,sous:t(k.querySelector('em')),
      r:(k.querySelector('em span')||{}).className||''})),
    cite:t(document.querySelector('#emp-cite .emp-sec-t p')),bats:qa('#emp .emp-bat').map(b=>b.className.replace('emp-bat ','')),
    leg:t(document.querySelector('#emp .emp-hz-leg')),ch:gr('emp-l-chantier'),va:gr('emp-l-valide'),fi:gr('emp-l-finance'),ru:gr('emp-l-ruine'),
    mis:{titre:t(document.querySelector('#emp-mis h2')),sous:t(document.querySelector('#emp-mis .emp-sec-t p')),score:t(document.querySelector('#emp-mis .emp-mi-score>span:last-child>b'))+' '+t(document.querySelector('#emp-mis .emp-mi-score>span:last-child>em')),
      an:(document.querySelector('#emp-mis .emp-mi-score .ap-an-v')||{getAttribute:()=>''}).getAttribute('class'),
      gr:qa('#emp-mis .emp-gr').map(g=>({t:t(g.querySelector('.ap-gr-t>span')),d:t(g.querySelector('.emp-gr-n')),
        l:qa('.emp-mi',g).map(m=>({nom:t(m.querySelector('.ap-li-t>b')),etat:t(m.querySelector('.ap-li-v')),aller:m.getAttribute('data-aller')||'',xp:t(m.querySelector('small'))}))})),
      note:t(document.querySelector('#emp-mis .emp-note'))},
    terres:qa('#emp .emp-te').map(e=>({nom:t(e.querySelector('.ap-li-t>b')),net:t(e.querySelector('.emp-te-v>b')),cls:e.querySelector('.emp-te-v>b').className,sous:t(e.querySelector('.ap-li-t>em'))})),
    forts:qa('#emp .emp-fo').map(e=>({t:t(e.querySelector('.ap-li-t>b')),s:t(e.querySelector('.ap-li-t>em')),v:t(e.querySelector('.ap-li-v')),cpt:e.getAttribute('data-cpt')||''})),
    chron:qa('#emp .emp-ch>li').map(li=>{const b=li.firstElementChild;return {t:t(b.querySelector('.ap-li-t>b')),s:t(b.querySelector('.ap-li-t>em')),v:t(b.querySelector('.ap-li-v')),
      vcls:(b.querySelector('.ap-li-v b')||{}).className||'',cpt:b.getAttribute('data-cpt')||'',aller:b.getAttribute('data-aller')||'',lab:b.getAttribute('aria-label')||'',date:t(b.querySelector('.ap-date'))}}),
    plus:t(document.querySelector('#emp [data-emp="chron"]'))}});

await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
// Une règle de plus pour le swing : « Revue du week-end faite » (la bibliothèque du swing), que remplit le Travail « Revue du
// week-end ». Une règle du swing : la page du Scalping ne la voit pas.
await p.evaluate(()=>{getUserData().risk.regles.push({id:'sw-rv',label:'Revue du week-end faite',desc:'Tes positions relues, les niveaux de la semaine tracés.',accounts:[],jours:[],mode:'swing'})});

// ═══ 0. La page du Scalping, avant tout ═══
await p.evaluate(()=>{switchView('home');switchView('empire')});await pause(3300);
const avant=await page(), sc0=await lire();
ok(sc0.k.map(k=>k.lib).join('|')==='Édifices|Payouts|Séances|Conquête|Or de l’empire'&&/Ton parcours de trader/.test(sc0.tete)&&sc0.mis.titre==='Les missions du jour',
  'en Scalping : la page de toujours (« Séances », « Les missions du jour »)');
const misSc=await p.evaluate(()=>mdmListe({mis:mdmEtat()}).map(q=>q.d.id));
ok(misSc.slice(0,11).join()==='eq,dsc,regles,perte,noter,mot,eq3,dsc4,repos,revue,payout','en Scalping : les missions du scalping ('+misSc.length+')');

// ═══ 1. La page en mode Swing ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('home');switchView('empire')});await pause(250);
const entree=await p.evaluate(()=>document.getElementById('emp').classList.contains('emp-entree'));
await pause(3100);
const e1=await lire();
// Recalculé à part sur les données de démonstration : les comptes du swing (leur mode, « Les deux » compris), les lignes de la
// comptabilité qui nomment l'un d'eux ou qui ont été écrites en mode Swing, les positions clôturées et leur R (sortie − entrée,
// dans le sens de la position, sur la distance au stop de départ).
const X=await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, sw=Object.keys(A).filter(k=>A[k].mode==='swing'||A[k].mode==='deux'), noms={};
  sw.forEach(k=>{noms[A[k].displayName||k]=k});
  const du=r=>!!noms[r.account]||r.mode==='swing';
  const pays=d.accounting.payouts.filter(r=>+r.amount>0&&du(r)), deps=d.accounting.expenses.filter(r=>+r.price>0&&du(r));
  const pay=pays.reduce((s,r)=>s+(+r.amount),0), dep=deps.reduce((s,r)=>s+(+r.price),0);
  const PV={MNQ:2,MES:5,MGC:10,NQ:20,ES:50,GC:100};
  const F=d.swing.positions.filter(x=>x.ferme), Rs=F.map(x=>{const dir=x.sens==='short'?-1:1, s0=x.stop0!=null?x.stop0:x.stop;return (x.ferme.prix-x.entree)*dir/Math.abs(x.entree-s0)});
  const brut=F.map(x=>(x.ferme.prix-x.entree)*(x.sens==='short'?-1:1)*(x.pv||PV[x.sym]||1)*(x.qty||1)*Math.max(1,(x.comptes||[]).length));
  // les commissions (quelques dollars par contrat) ne retournent qu'une position à zéro : elle est perdante
  const gagnantes=brut.filter(b=>b>0).length;
  const terres={};const tr=(f,k,v)=>{if(!f)return;const t=terres[f]=terres[f]||{pay:0,dep:0};t[k]+=v};
  pays.forEach(r=>tr(r.propfirm,'pay',+r.amount));deps.forEach(r=>tr(r.propfirm,'dep',+r.price));
  const ch=sw.filter(k=>A[k].phase!=='funded'), fu=sw.filter(k=>A[k].phase==='funded');
  const evts=ch.length+fu.length+pays.length+F.length;
  const premier=sw.slice().sort((a,b)=>(A[a].createdAt||'').localeCompare(A[b].createdAt||''))[0];
  return {n:sw.length,ch:ch.map(k=>A[k].displayName).sort(),fu:fu.map(k=>A[k].displayName),pay,dep,nPay:pays.length,roi:Math.round(pay/dep*100)/100,
    nPos:F.length,Rtot:Math.round(Rs.reduce((s,v)=>s+v,0)*10)/10,gagnantes,terres,evts,premier:A[premier].displayName,
    or:Math.floor(d.accounting.payouts.reduce((s,r)=>s+(+r.amount||0),0)/25)};
});
const fr=v=>String(v).replace('.',',');
ok(entree,'l’arrivée s’anime (emp-entree)');
ok(/Ton empire de swing/.test(e1.tete)&&/Ton swing tient sa ligne/.test(e1.age),'l’en-tête et l’âge du swing : « '+e1.age+' »');
const k=Object.fromEntries(e1.k.map(x=>[x.lib,x]));
ok(e1.k.map(x=>x.lib).join('|')==='Édifices|Payouts|Positions|Conquête|Or de l’empire','cinq tuiles : '+e1.k.map(x=>x.lib).join(', '));
ok(k['Édifices'].v===String(X.n)&&k['Édifices'].sous===X.n+' debout · 0 ruine','Édifices : '+k['Édifices'].v+' (les '+X.n+' comptes du swing, « Les deux » compris) · '+k['Édifices'].sous);
ok(k['Payouts'].v==='$'+X.pay.toLocaleString('en-US')&&/hausse/.test(k['Payouts'].vcls)&&k['Payouts'].sous===X.nPay+' payouts · '+fr(X.roi)+' $ pour 1 $ investi',
  'Payouts du swing : '+k['Payouts'].v+' (attendu $'+X.pay+'), en vert ; '+k['Payouts'].sous+' (dépensé $'+X.dep+')');
ok(k['Positions'].v===String(X.nPos)&&k['Positions'].sous===(X.Rtot>0?'+':'')+fr(X.Rtot.toFixed(1))+' R au total · '+X.gagnantes+' gagnantes sur '+X.nPos&&/hausse/.test(k['Positions'].r),
  'Positions : '+k['Positions'].v+' clôturées · '+k['Positions'].sous+' (attendu '+fr(X.Rtot.toFixed(1))+' R, '+X.gagnantes+' gagnantes)');
ok(k['Conquête'].v==='—'&&k['Conquête'].sous==='aucun challenge terminé','Conquête : aucun challenge du swing terminé');
ok(k['Or de l’empire'].v===String(X.or)&&k['Or de l’empire'].sous===X.or+' de tes payouts · 0 des Travaux','l’or de l’empire (un seul monde) : '+k['Or de l’empire'].v+' · '+k['Or de l’empire'].sous);
// La ligne d'horizon et les listes : les seuls comptes du swing.
ok(e1.cite===X.n+' édifices du swing · un clic ouvre le compte','« Ce qui se construit » : « '+e1.cite+' »');
ok(e1.bats.length===X.n&&e1.bats.filter(b=>b==='s-c').length===3&&e1.bats.filter(b=>b==='s-v').length===2&&/En chantier\s*3/.test(e1.leg)&&/Validés ou payés\s*2/.test(e1.leg),
  'la ligne d’horizon : '+e1.bats.length+' édifices (3 chantiers, 2 financés qui ont payé)');
ok(e1.ch&&e1.ch.l.slice().sort().join('|')===X.ch.join('|')&&e1.ch.n==='3','Chantiers : '+e1.ch.l.join(', '));
ok(e1.fi&&e1.fi.l.join('|')==='TPT 50K|Tradeify 50K'&&e1.fi.v.join('|')==='$900|$720'&&e1.fi.n==='2','Financés (du plus gros payout au plus petit) : '+e1.fi.l.map((x,i)=>x+' '+e1.fi.v[i]).join(', '));
ok(e1.va&&e1.va.vide&&e1.ru&&e1.ru.vide,'Validés et Ruines : vides (aucun compte du swing terminé)');
ok(!JSON.stringify(e1).includes('Lucid 50K')&&!JSON.stringify(e1).includes('MFF 50K'),'aucun compte du scalping (Lucid 50K, MFF 50K) sur la page');
// Les terres : payouts − dépenses du swing, firme par firme, du meilleur net au moins bon.
const tAtt=Object.entries(X.terres).map(([f,t])=>({f,net:t.pay-t.dep})).sort((a,b)=>b.net-a.net);
ok(e1.terres.length===tAtt.length&&e1.terres.every((t,i)=>t.net===(tAtt[i].net>0?'+':tAtt[i].net<0?'−':'')+'$'+Math.abs(tAtt[i].net).toLocaleString('en-US')&&/hausse|baisse/.test(t.cls)),
  'les terres : '+e1.terres.map(t=>t.nom+' '+t.net).join(', ')+' (attendu '+tAtt.map(t=>t.f+' '+t.net).join(', ')+')');
// Les Travaux du swing.
const M=e1.mis, J=M.gr[0]||{l:[]}, Sm=M.gr[1]||{l:[]};
ok(M.titre==='Les Travaux du swing'&&/à la semaine/.test(M.sous),'les Travaux du swing (« '+M.sous+' »)');
ok(J.t==='Aujourd’hui'&&J.l.map(x=>x.nom).join('|')==='Un stop sur chaque position|Une thèse pour chaque entrée'&&J.l[0].etat==='Remplie'&&J.l[1].etat==='Pas de position',
  'aujourd’hui : « Un stop sur chaque position » remplie (4 positions vivantes, 4 stops), « Une thèse pour chaque entrée » : pas de position ouverte aujourd’hui');
ok(Sm.t==='Cette semaine'&&Sm.l.map(x=>x.nom).join('|')==='Pose ton plan de la semaine|Ton bilan de la semaine|Revue du week-end|La toison d’or bonus'
  &&Sm.l[0].aller==='sw-plan'&&Sm.l[1].aller==='dsc'&&Sm.l[2].aller==='dsc'&&Sm.l[3].etat==='Remplie',
  'cette semaine : le plan, le bilan et la revue à faire (« Y aller »), la toison d’or remplie (le payout du Tradeify, le 15 octobre)');
ok(M.score==='0 / 3 cette semaine'&&Sm.l[0].xp==='+80 XP · +30 or','l’anneau : 0 / 3 Travaux de la semaine ; « Pose ton plan » : +80 XP · +30 or');
ok(/jamais le risque/.test(M.note)&&/2 autres Travaux t’attendent dans l’empire/.test(M.note),'« jamais le risque » ; les deux Travaux du monde attendent dans l’empire');
const misSw=await p.evaluate(()=>mdmListe({mis:mdmEtat()}).map(q=>q.d.id));
ok(misSw.slice(0,6).join()==='sw-stop,sw-these,sw-plan,sw-bilan,sw-revue,sw-toison'&&misSw.length===8&&misSw.slice(6).every(x=>/^w-/.test(x)),'le moteur des missions en Swing : '+misSw.join(', '));
// La chronique : les comptes et les positions clôturées, du plus récent au plus ancien.
const c0=e1.chron;
ok(e1.plus==='Toute la chronique ('+X.evts+')'&&c0.length===8,'la chronique : 8 événements, « '+e1.plus+' » (attendu '+X.evts+' : comptes, payouts, positions)');
ok(c0[0].t==='Payout'&&c0[0].v==='+$720'&&/Tradeify 50K/.test(c0[0].s),'le plus récent : le payout du Tradeify (+$720, 15 oct.)');
ok(c0[1].t==='Position clôturée'&&/^MNQ long · \+1,1 R · Tradeify 50K$/.test(c0[1].s)&&/^\+\$6\d\d$/.test(c0[1].v)&&/hausse/.test(c0[1].vcls)&&c0[1].cpt==='TRD-1-F',
  'puis la MNQ long du Tradeify (14 oct. 21:00) : '+c0[1].s+' · '+c0[1].v);
ok(c0[2].t==='Position clôturée'&&/^MNQ short · \+1,4 R · Apex 50K #2$/.test(c0[2].s)&&c0[2].cpt==='APX-2-C','puis la MNQ short de l’Apex #2 (14 oct. 20:40) : '+c0[2].s);
ok(c0.filter(x=>x.t==='Position clôturée').every(x=>/^Position clôturée, /.test(x.lab)),'chaque position se lit en une phrase (aria-label) : « '+c0[1].lab+' »');
const forts=Object.fromEntries(e1.forts.map(f=>[f.t,f]));
ok(forts['Le premier édifice']&&forts['Le premier édifice'].s===X.premier,'le premier édifice : '+(forts['Le premier édifice']||{}).s);
ok(forts['La meilleure position']&&/^MNQ long · \+2,1 R · 24 sept\. 2026$/.test(forts['La meilleure position'].s)&&/^\+\$3,9\d\d$/.test(forts['La meilleure position'].v)&&forts['La meilleure position'].cpt==='APX-1-C',
  'la meilleure position : '+(forts['La meilleure position']||{}).s+' · '+(forts['La meilleure position']||{}).v);
ok(forts['Le plus gros payout']&&/TPT 50K/.test(forts['Le plus gros payout'].s)&&forts['Le plus gros payout'].v==='+$900','le plus gros payout du swing : TPT 50K, +$900');
await shot('page');await shot('haut',false);

// ═══ 1 bis. Aller et retour : la page du Scalping revient telle quelle ═══
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('home');switchView('empire')});await pause(3300);
const retour=await page();
if(retour!==avant){let i=0;while(i<retour.length&&retour[i]===avant[i])i++;console.log('   écart à '+i+' : «'+avant.slice(Math.max(0,i-80),i+120)+'» / «'+retour.slice(Math.max(0,i-80),i+120)+'»')}
ok(retour===avant&&avant.length>2000,'Swing puis Scalping : la page de l’Empire du Scalping revient au caractère près ('+avant.length+' caractères)');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('home');switchView('empire')});await pause(3300);

// ═══ 2. Toute la chronique ; un clic ouvre le compte ; une position hors compte mène au journal swing ═══
await p.click('#emp [data-emp="chron"]');await pause(300);
const c1=await lire();
ok(c1.chron.length===X.evts&&c1.plus==='Réduire'&&c1.chron.filter(x=>x.t==='Position clôturée').length===X.nPos,'« Toute la chronique » : '+c1.chron.length+' événements, dont les '+X.nPos+' positions clôturées');
const nv=c1.chron.find(x=>/^Nvidia long/.test(x.s));
ok(nv&&nv.aller==='sw-jr'&&!nv.cpt&&/hors compte/.test(nv.lab),'la Nvidia (hors compte) : « '+(nv||{}).s+' », elle mène au journal swing');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#emp .swe-ch-p')].find(x=>/Nvidia/.test(x.getAttribute('aria-label')));b.click()});await pause(900);
ok(await p.evaluate(()=>currentView==='home'&&!!document.getElementById('sw-jr')),'un clic sur la position hors compte : le journal swing du cockpit');
await p.evaluate(()=>switchView('empire'));await pause(900);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#emp .swe-ch-p')].find(x=>x.getAttribute('data-cpt')==='TRD-1-F');b.click()});await pause(900);
ok(await p.evaluate(()=>currentView==='account'&&currentAccount==='TRD-1-F'),'un clic sur une position d’un compte : la fiche du Tradeify 50K');
await p.evaluate(()=>switchView('empire'));await pause(900);
await p.click('#emp [data-emp="chron"]');await pause(300);

// ═══ 3. Les Travaux : le plan, le bilan et la revue de la semaine ═══
await p.click('#emp-mis .emp-mi[data-aller="sw-plan"]');await pause(900);
ok(await p.evaluate(()=>currentView==='home'&&!!document.getElementById('sw-plan')),'« Y aller » (le plan) : le plan de la semaine du cockpit');
await p.evaluate(()=>{swForme(2);swPlanPoser()});await pause(500);
if(await p.evaluate(()=>!!document.querySelector('.jda-ov')))await p.click('.jda-ok').catch(()=>{});
await p.evaluate(()=>switchView('empire'));await pause(900);
let e2=await lire();
ok(e2.mis.gr[1].l[0].etat==='Remplie'&&e2.mis.score==='1 / 3 cette semaine','le plan posé : « Pose ton plan de la semaine » remplie, 1 / 3');
// « Y aller » (le bilan) : la Discipline de la semaine ; cocher la revue du week-end y fait le bilan et la revue.
await p.click('#emp-mis .emp-mi[data-aller="dsc"]');await pause(1200);
ok(await p.evaluate(()=>currentView==='risk'&&document.getElementById('dsc').classList.contains('swd2')&&document.querySelector('#dsc .dsc-s-mot').textContent==='S42'),'« Y aller » (le bilan) : la Discipline de la semaine (S42)');
const tenu0=await p.evaluate(()=>mdmContexte().tenu(todayISO()));
await p.click('#dsc .swd2-c[data-c="rule:sw-rv|2026-10-12"]');await pause(400);
const tenu1=await p.evaluate(()=>({t:mdmContexte().tenu(todayISO()),p:mdmContexte().parfait(todayISO())}));
ok(!tenu0&&tenu1.t&&tenu1.p,'le fil d’Ariane suit le bilan de la semaine : rien avant, la semaine tenue (et parfaite) une fois la revue cochée');
await p.evaluate(()=>switchView('empire'));await pause(900);
e2=await lire();
ok(e2.mis.gr[1].l.slice(0,3).every(x=>x.etat==='Remplie')&&e2.mis.score==='3 / 3 cette semaine'&&/ap-t-pos/.test(e2.mis.an||''),'le bilan et la revue remplis : 3 / 3, l’anneau au vert');

// ═══ 4. Entrer dans l'empire : le moteur des missions donne l'XP et l'or (mdmVerifier, comme à l'entrée du monde) ═══
const g=await p.evaluate(()=>{const d=getUserData(), xp0=+((d.monde||{}).xp)||0, or0=+((d.monde||{}).or)||0;
  const F=mdFaits(d), Sx={mis:mdmEtat(),F:F,niv:mdNiveau(F)};
  const gain=mdmVerifier(Sx,true)||[];const m=getUserData().monde||{};
  return {ids:gain.map(x=>x.id),xp:(+m.xp||0)-xp0,or:(+m.or||0)-or0,f:Object.keys((m.mis||{}).f||{}),fs:Object.keys((m.mis||{}).fs||{})}});
const xpAtt=40+80+100+60+150, orAtt=15+30+40+25+80;
ok(g.ids.slice().sort().join()==='sw-bilan,sw-plan,sw-revue,sw-stop,sw-toison'&&g.xp===xpAtt&&g.or===orAtt,'les Travaux du swing récompensés : '+g.ids.join(', ')+' · +'+g.xp+' XP · +'+g.or+' or (attendu +'+xpAtt+' / +'+orAtt+')');
ok(g.f.join()==='sw-stop'&&g.fs.slice().sort().join()==='sw-bilan,sw-plan,sw-revue,sw-toison','gardés par leur identifiant sw-… (du jour : '+g.f.join()+' ; de la semaine : '+g.fs.join()+')');
await p.evaluate(()=>renderEmpire());await pause(700);
const e3=await lire();
const k3=Object.fromEntries(e3.k.map(x=>[x.lib,x]));
ok(e3.mis.gr[0].l[0].etat==='Faite'&&e3.mis.gr[1].l.every(x=>x.etat==='Faite'),'sur la page : « Faite »');
ok(k3['Or de l’empire'].v===String(X.or+orAtt)&&k3['Or de l’empire'].sous===X.or+' de tes payouts · '+orAtt+' des Travaux','l’or de l’empire : '+k3['Or de l’empire'].v+' ('+k3['Or de l’empire'].sous+')');
// Une seconde entrée ne redonne rien.
ok(await p.evaluate(()=>{const F=mdFaits(), Sx={mis:mdmEtat(),F:F,niv:mdNiveau(F)};return (mdmVerifier(Sx,true)||[]).length===0}),'une seconde entrée ne redonne rien');
// En Scalping : les missions du scalping, intactes.
const sc1=await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});const L=mdmListe({mis:mdmEtat()});jdModeChoisir('swing',{sans:1});
  return {ids:L.map(q=>q.d.id),fait:L.filter(q=>q.fait).map(q=>q.d.id)}});
ok(sc1.ids.slice(0,11).join()==='eq,dsc,regles,perte,noter,mot,eq3,dsc4,repos,revue,payout'&&!sc1.fait.length,'en Scalping : ses missions, aucune « faite » par le swing');

// ═══ 5. Les règles de la maison ═══
await p.evaluate(()=>{switchView('home');switchView('empire')});await pause(3300);
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucun menu ni case natifs');
if(tel)ok(!rm.petits.length,'au doigt, des cibles d’au moins 40 px '+(rm.petits.length?JSON.stringify(rm.petits.slice(0,6)):''));
// au clavier : une ligne de la chronique s'ouvre par Entrée
await p.evaluate(()=>{const b=[...document.querySelectorAll('#emp .swe-ch-p')].find(x=>x.getAttribute('data-cpt')==='APX-2-C');b.focus()});
await p.keyboard.press('Enter');await pause(900);
ok(await p.evaluate(()=>currentView==='account'&&currentAccount==='APX-2-C'),'au clavier : Entrée sur une position ouvre la fiche de son compte');
await p.evaluate(()=>switchView('empire'));await pause(900);
// mouvement réduit : rien ne bouge
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('empire')});await pause(300);
const calme=await p.evaluate(()=>({cls:document.getElementById('emp').classList.contains('emp-entree'),n:document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('#emp')&&a.playState==='running'}).length}));
ok(!calme.cls&&!calme.n,'mouvement réduit : pas d’arrivée animée, aucune animation ('+calme.n+')');
await p.emulateMedia({reducedMotion:'no-preference'});
await shot('fin');

ok(!natives.length,'aucune boîte native '+(natives.length?JSON.stringify(natives):''));
ok(!errs.length,'aucune erreur de page '+(errs.length?JSON.stringify(errs.slice(0,4)):''));
await fin();
