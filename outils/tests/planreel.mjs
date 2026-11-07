// Ton plan face au réel (eqPlanReel, outils/equation/equation.js) : ce que l'équation du jour t'a dit, face à tes trades —
// la taille (ta saisie, sinon le conseil ; un mini vaut dix micros ; une journée au stop : aucune entrée), les horaires (ta
// fenêtre de la Discipline, sinon les heures de ta stratégie), les annonces fortes (tu coupes : à plat ; tu réduis : la
// moitié de ta taille au plus ; tu les trades : rien) — compte par compte, seulement les comptes visés ; « Plan tenu »,
// « Plan tenu en partie », « Plan pas tenu ». À l'écran : « Tes comptes aujourd'hui » de l'équation (et son décompte), le
// débrief de la séance (sa ligne et son texte), le Mode Trading (sous « Ton plan »). Rien n'est écrit ; ni title ni natif.
//   node planreel.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8466,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const mob=W<860;

// Le vendredi 16 octobre 2026 à 18:00 de Paris (un jour de bourse) ; l'heure reste fixe, les minuteurs tournent.
await p.clock.setFixedTime(new Date(Date.UTC(2026,9,16,16,0,0)));
const D=await p.evaluate(()=>({auj:todayISO(),nfp:sgUtc(todayISO(),'14:30:00','Europe/Paris')*1000}));
await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:Date.now(),
  evts:[{id:'n1',pays:'USD',impact:'High',titre:'Non-Farm Payrolls',ts:D.nfp},{id:'n2',pays:'EUR',impact:'High',titre:'ECB Rate',ts:D.nfp+3600e3}],
  faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]})}));
await p.evaluate(D=>{
  window.saveUserData=async d=>{userDataCache=d};
  window.mtNewsDe=()=>null;   // la règle news des firmes à part : les fenêtres des annonces sont celles de ta stratégie
  try{NTF_AG.t=0;NTF_AG.evts=null;NTF_AG.charge=false}catch(_){}
  const hms=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');
  const sec=h=>{const q=h.split(':').map(Number);return q[0]*3600+q[1]*60+(q[2]||0)};
  let n=0;const tr=(sym,t0,dur,qty,brut)=>({id:'b'+(++n)+'-s'+n,sym,qty,sens:'L',ent:21000,sor:21000+brut/(2*qty),brut,date:D.auj,t0,t1:hms(sec(t0)+dur),sec:dur});
  const j=pl=>({date:D.auj,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score:0,notes:'',sessions:[],plages:[]});
  const mk=(firm,disp,trades,pl)=>({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-01',
    challenge:{target:3000,days:[j(pl)],tv:{trades}},funded:{target:250,days:[]}});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    eqProfil:{v:1,strat:'minotor',marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'coupe',maj:1},
    accounts:{
      // A : sa fenêtre dans la Discipline (15:30 → 17:00) ; 3 micros à 15:51 (ta taille : 2), un short à 17:10 hors fenêtre
      A:mk('Apex','Apex 50K',[tr('MNQZ6','15:31:00',60,1,20),tr('MNQZ6','15:50:00',300,2,-40),tr('MNQZ6','15:51:00',240,1,-10),tr('MNQZ6','17:10:00',60,1,15)],-15),
      // B : pas de fenêtre à lui (les heures de ta stratégie, 15:30 → 17:30) ; une entrée pendant le NFP, un NQ (dix micros)
      B:mk('Topstep','Topstep 50K',[tr('MNQZ6','14:40:00',120,1,10),tr('NQZ6','15:40:00',60,1,50)],60),
      // T : tout est tenu
      T:mk('Take Profit Trader','TPT 50K',[tr('MNQZ6','15:35:00',90,2,30),tr('MNQZ6','16:05:00',90,1,-8)],22),
      // L : il a tradé, mais l'équation ne le vise pas
      L:mk('Lucid Trading','Lucid 50K',[tr('MNQZ6','18:30:00',60,9,10)],10)},
    rituals:{[D.auj]:{v:5,eq:{},n:{},posee:sgUtc(D.auj,'09:00:00','Europe/Paris')*1000,accs:['A','B','T'],feu:'vert',score:16,
      cpt:{A:{clipsize:{val:2,c:2}},B:{clipsize:{val:3,c:2,man:true}},T:{clipsize:{val:2,c:2}}}}},
    risk:{rules:[],regles:[],comptes:{A:{horaires:[{de:'15:30',a:'17:00'}],clip:0,parJour:{}}},days:{}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('home');
},D);
await p.evaluate(()=>{try{ntfAgenda()}catch(_){}});
await p.waitForTimeout(1800);   // l'agenda arrive

// 1. Le moteur
const R=await p.evaluate(D=>{const r=eqPlanReel(D.auj);if(!r)return null;
  const o={tenus:r.tenus,n:r.L.length,auj:r.auj,cpt:{}};Object.keys(r.cpt).forEach(k=>{const c=r.cpt[k];o.cpt[k]={etat:c.etat,n:c.n,it:c.it.map(x=>(x.ok?'✓ ':'✗ ')+x.id+' : '+x.txt),tip:c.it.map(x=>x.tip)}});return o},D);
ok(!!R,'une lecture du plan pour ce jour');
ok(R&&R.n===3&&!R.cpt.L,'les trois comptes visés, pas celui que l’équation ne vise pas : '+(R&&Object.keys(R.cpt).join(',')));
ok(R&&R.auj===true,'aujourd’hui : la lecture vaut pour l’instant');
const A=R&&R.cpt.A,B=R&&R.cpt.B,T=R&&R.cpt.T;
ok(A&&A.etat==='partiel'&&A.n===3,'Apex : plan tenu en partie, 3 positions (la renforcée n’en fait qu’une) : '+JSON.stringify(A));
ok(A&&A.it[0]==='✗ taille : 3 micros à 15:51','Apex : la taille, la position renforcée à 3 micros (2 au plus) : '+(A&&A.it[0]));
ok(A&&A.it[1]==='✗ heure : 1 trade hors fenêtre'&&/Ta fenêtre \(ta Discipline\) : 15:30 → 17:00, heure de Paris\. Hors fenêtre : 17:10\./.test(A.tip[1]),'Apex : sa fenêtre de la Discipline, le short de 17:10 : '+(A&&A.it[1]+' — '+A.tip[1]));
ok(A&&A.it[2]==='✓ annonces : à plat pendant Non-Farm Payrolls'&&/à plat Non-Farm Payrolls : 14:25 → 14:45/.test(A.tip[2]),'Apex : à plat pendant le NFP (de 5 min avant à 15 min après) : '+(A&&A.it[2]+' — '+A.tip[2]));
ok(B&&B.etat==='pas','Topstep : plan pas tenu : '+JSON.stringify(B));
ok(B&&B.it[0]==='✗ taille : 10 micros à 15:40'&&/ta saisie/.test(B.tip[0]),'Topstep : un NQ compte pour dix micros (sa taille saisie : 3) : '+(B&&B.it[0]+' — '+B.tip[0]));
ok(B&&B.it[1]==='✗ heure : 1 trade hors fenêtre'&&/Ta fenêtre \(les heures de ta stratégie\) : 15:30 → 17:30/.test(B.tip[1]),'Topstep : les heures de ta stratégie, l’entrée de 14:40 : '+(B&&B.it[1]+' — '+B.tip[1]));
ok(B&&B.it[2]==='✗ annonces : position ouverte pendant Non-Farm Payrolls'&&/14:40 → 14:42/.test(B.tip[2]),'Topstep : une position ouverte pendant le NFP : '+(B&&B.it[2]+' — '+B.tip[2]));
ok(T&&T.etat==='tenu'&&T.it.join(' | ')==='✓ taille : taille | ✓ heure : horaires | ✓ annonces : à plat pendant Non-Farm Payrolls','TPT : plan tenu : '+(T&&T.it.join(' | ')));
ok(R&&R.tenus===1,'un compte sur trois tient son plan');

// 2. Les autres réglages : je réduis (la moitié de ta taille au plus), je les trade (rien à lire), une journée au stop, le mini
const V=await p.evaluate(D=>{const d=getUserData(),P=d.eqProfil,f=d.rituals[D.auj],out={};
  const lit=()=>{const r=eqPlanReel(D.auj);return r?Object.fromEntries(Object.keys(r.cpt).map(k=>[k,r.cpt[k].etat+' · '+r.cpt[k].it.map(x=>(x.ok?'✓':'✗')+x.id+':'+x.txt).join(' / ')])):null};
  P.annonces='reduis';out.reduis=lit();
  P.annonces='trade';out.trade=lit();
  P.annonces='coupe';f.feu='stop';out.stop=lit();
  f.feu='vert';P.contrat='mini';out.mini=lit();
  P.contrat='micro';f.cpt.A.clipsize.val=0;out.zero=lit();f.cpt.A.clipsize.val=2;
  const ritu=d.rituals;d.rituals={};out.sans=eqPlanReel(D.auj);d.rituals=ritu;
  // la lecture n'écrit rien : la fiche et les carnets avant et après trois lectures
  const avant=JSON.stringify([d.rituals,d.accounts,d.risk]);eqPlanReel(D.auj);eqPlanReel(D.auj);eqPlanReel(D.auj);
  out.ecrit=avant===JSON.stringify([d.rituals,d.accounts,d.risk]);
  return out},D);
ok(V.ecrit===true,'la lecture n’écrit rien (fiche, carnets, Discipline)');
ok(V.reduis&&/✓annonces:taille réduite pendant Non-Farm Payrolls/.test(V.reduis.B),'je réduis : 1 micro pendant le NFP, la moitié de 3 au plus, c’est tenu : '+(V.reduis&&V.reduis.B));
ok(V.trade&&!/annonces/.test(V.trade.A+V.trade.B+V.trade.T),'je les trade : rien à lire autour des annonces : '+(V.trade&&V.trade.B));
ok(V.stop&&/^pas · ✗taille:journée au stop · 3 trades$/.test(V.stop.A)&&/^pas · ✗taille:journée au stop · 2 trades$/.test(V.stop.T),'une journée au stop : aucune entrée, le reste ne se lit pas : '+(V.stop&&V.stop.A+' | '+V.stop.T));
ok(V.mini&&/✓taille:taille/.test(V.mini.B)&&/✓taille:taille/.test(V.mini.A),'en mini : un NQ tient dans 3 minis, des micros aussi : '+(V.mini&&V.mini.A+' | '+V.mini.B));
ok(V.zero&&/^pas · ✗taille:journée au stop · 3 trades$/.test(V.zero.A),'ta taille à « aucune entrée » : aucune entrée : '+(V.zero&&V.zero.A));
ok(V.sans===null,'sans équation ce jour-là : rien à comparer');

// 3. L'équation : « Tes comptes aujourd'hui »
await p.evaluate(()=>ouvrirRituel());await p.waitForTimeout(1200);
const Q=await p.evaluate(()=>{const s=document.getElementById('eq-cj-s');if(!s)return null;
  return {tete:s.querySelector('.eq-et-h h2 em').innerText.replace(/\s+/g,' '),
    lignes:[...s.querySelectorAll('.eq-cj-r')].map(r=>({nom:r.querySelector('.eq-cj-n b').innerText,pr:r.querySelector('.eq-pr')?r.querySelector('.eq-pr').className.replace('eq-pr','').trim()+' · '+r.querySelector('.eq-pr').innerText.replace(/\s+/g,' ').trim():''})),
    tips:[...s.querySelectorAll('.eq-pr-i')].every(e=>e.getAttribute('data-tip')&&e.tabIndex===0),
    deborde:[...s.querySelectorAll('.eq-pr')].some(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth+1)}});
ok(Q&&/^3 comptes · plan tenu sur 1 \/ 3 pour l’instant$/.test(Q.tete),'le décompte de la section : '+(Q&&Q.tete));
const ligne=n=>Q&&Q.lignes.find(l=>l.nom===n);
ok(ligne('Apex 50K')&&/^partiel · Plan tenu en partie 3 micros à 15:51 : pas tenu 1 trade hors fenêtre : pas tenu à plat pendant Non-Farm Payrolls : tenu$/.test(ligne('Apex 50K').pr.replace(/ +/g,' ')),'Apex : sa ligne : '+(ligne('Apex 50K')&&ligne('Apex 50K').pr));
ok(ligne('Topstep 50K')&&/^pas · Plan pas tenu/.test(ligne('Topstep 50K').pr),'Topstep : plan pas tenu : '+(ligne('Topstep 50K')&&ligne('Topstep 50K').pr));
ok(ligne('TPT 50K')&&/^tenu · Plan tenu taille : tenu horaires : tenu à plat pendant Non-Farm Payrolls : tenu$/.test(ligne('TPT 50K').pr.replace(/ +/g,' ')),'TPT : plan tenu : '+(ligne('TPT 50K')&&ligne('TPT 50K').pr));
ok(Q&&Q.tips,'chaque point a sa bulle, et se lit au clavier');
ok(Q&&!Q.deborde,'rien ne déborde');
const sty=await p.evaluate(()=>{const e=document.querySelector('#eq-cj-s .eq-pr.tenu>b'),k=document.querySelector('#eq-cj-s .eq-pr-i.ko>svg'),o=document.querySelector('#eq-cj-s .eq-pr-i.ok>svg'),pi=document.querySelector('#eq-cj-s .eq-pr-i');
  const c=x=>x?getComputedStyle(x).color:'';return {b:c(e),ko:c(k),ok:c(o),fond:pi?getComputedStyle(pi).backgroundColor:'',h:pi?pi.getBoundingClientRect().height:0}});
ok(sty.b==='rgb(48, 209, 88)'&&sty.ok==='rgb(48, 209, 88)'&&sty.ko==='rgb(255, 69, 58)'&&sty.fond==='rgb(44, 44, 46)','au style d’Apple : la coche verte d’une règle tenue, la croix rouge, la pastille grise : '+JSON.stringify(sty));
if(mob)ok(sty.h>=32,'au doigt, des pastilles de 32 px : '+sty.h);
// une bulle au survol (souris seulement)
if(!mob){await p.evaluate(()=>document.querySelector('#eq-cj-s .eq-pr-i.ko').scrollIntoView({block:'center'}));await p.waitForTimeout(500);
  await p.hover('#eq-cj-s .eq-pr-i.ko');await p.waitForTimeout(150);
  const tip=await p.evaluate(()=>{const t=document.querySelector('.cpf-tip.on');return t?t.textContent:''});
  ok(/heure de Paris|Ta taille du jour/.test(tip),'la bulle d’un point : '+tip.slice(0,90))}
await p.evaluate(()=>{const s=document.getElementById('eq-cj-s');if(s)s.scrollIntoView({block:'center'})});await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/planreel-eq-'+W+'.png'});
await p.evaluate(()=>fermerRituel());await p.waitForTimeout(300);

// 4. Le débrief de la séance d'Apex
await p.evaluate(()=>{openPhase('challenge');openAccountPage('A')});await p.waitForTimeout(800);
await p.evaluate(()=>cptAllerSeance(0));await p.waitForTimeout(900);
const Bf=await p.evaluate(()=>{const b=document.querySelector('#dc-0 .dbf');if(!b)return null;const pr=b.querySelector('.dbf-pr');
  return {pr:pr?pr.innerText.replace(/\s+/g,' ').trim():'',etat:pr&&pr.querySelector('.eq-pr')?pr.querySelector('.eq-pr').className:'',txt:b.querySelector('.dbf-txt').innerText}});
ok(Bf&&/^Ton équation Plan tenu en partie/.test(Bf.pr)&&/partiel/.test(Bf.etat),'le débrief dit ce que l’équation t’avait dit : '+(Bf&&Bf.pr));
ok(Bf&&/Ton équation : plan tenu en partie — tenu : à plat pendant Non-Farm Payrolls ; pas tenu : 3 micros à 15:51, 1 trade hors fenêtre\./.test(Bf.txt),'et son texte prêt : '+(Bf&&Bf.txt));
await p.evaluate(()=>{const b=document.querySelector('#dc-0 .dbf-pr');if(b)b.scrollIntoView({block:'center'})});await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/planreel-debrief-'+W+'.png'});

// 5. Le Mode Trading : sous « Ton plan », ce que tes trades en disent pour l'instant
const M=await p.evaluate(async()=>{mtOuvrir();await new Promise(r=>setTimeout(r,1500));
  const L=[...document.querySelectorAll('#mt .mt-cpt')].map(a=>({n:(a.querySelector('.mt-cpt-n b')||{}).textContent||'',pr:a.querySelector('.eq-pr.mt-pr')?a.querySelector('.eq-pr.mt-pr').innerText.replace(/\s+/g,' ').trim():''}));
  try{mtFermer()}catch(_){}return L});
const mA=M.find(x=>x.n==='Apex 50K'),mT=M.find(x=>x.n==='TPT 50K');
ok(mA&&/^Plan tenu en partie/.test(mA.pr),'le Mode Trading : Apex, plan tenu en partie : '+(mA&&mA.pr));
ok(mT&&/^Plan tenu/.test(mT.pr)&&!/en partie/.test(mT.pr),'le Mode Trading : TPT, plan tenu : '+(mT&&mT.pr));

// 6. Ni title ni natif
const fin2=await p.evaluate(()=>({title:[...document.querySelectorAll('#eq [title],.dbf [title],#mt [title]')].length}));
ok(!fin2.title,'aucune bulle title ('+fin2.title+')');
ok(!natives,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
