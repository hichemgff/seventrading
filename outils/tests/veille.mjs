// Le compte qui se met à jour tout seul (outils/comptes/veille.js) : l'objectif d'un challenge atteint (le jour où toutes ses
// conditions sont tenues, l'heure du trade qui l'a franchi) et le drawdown touché en cours de séance (trades clôturés, frais
// déduits, dans l'ordre des sorties ; la clôture remontée n'efface pas le passage sous le seuil) ; la plaque en tête de la
// fiche et ses actions en un clic (« Valider le challenge » à la date du jour atteint, « Marquer cramé » avec le jour et la
// raison, « Pas cramé » qui la fait taire) ; une notification par proposition (une seule), qui ouvre la fiche ; rien pour un
// drawdown trailing ni sans drawdown ; ni title ni natif, rien ne déborde, cibles de 40 px au doigt.
//   node veille.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8458,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const mob=W<860;

const D=await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const auj=todayISO(),dec=n=>{const d=new Date(auj+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  // les quatre derniers jours de bourse avant aujourd'hui (un samedi n'a pas de séance : la validation d'un challenge
  // atteint un samedi se ferait au vendredi, et le test tomberait selon le jour où il tourne)
  const J=[];for(let k=-1;J.length<4;k--){const x=dec(k),w=new Date(x+'T12:00:00Z').getUTCDay();if(w!==0&&w!==6)J.unshift(x)}
  const [d1,d2,d3,d4]=J;
  const hms=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');
  const sec=h=>{const q=h.split(':').map(Number);return q[0]*3600+q[1]*60+(q[2]||0)};
  let n=0;const tr=(date,t0,dur,brut)=>({id:'v'+(++n)+'-w'+n,sym:'MNQZ6',qty:1,sens:'L',ent:21000,sor:21000+brut/2,brut,date,t0,t1:hms(sec(t0)+dur),sec:dur});
  const j=(date,pl)=>({date,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score:0,notes:'',sessions:[],plages:[]});
  const mk=(firm,disp,x)=>Object.assign({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:disp,createdAt:'2026-09-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}},x||{});
  // O : 2 100 $ avant d3, puis +500 à 15:41 et +600 à 15:53 le d3 → l'objectif de 3 000 $ franchi au second trade
  const tO=[tr(d3,'15:40:00',60,500),tr(d3,'15:52:00',60,600)];
  // Dd : +800 le d1 (seuil EOD 48 800), puis le d2 −1 500 à 15:41, −1 400 à 15:51 (au plus bas 47 900), +1 500 à 16:31 (clôture 49 400)
  const tD=[tr(d2,'15:40:00',60,-1500),tr(d2,'15:50:00',60,-1400),tr(d2,'16:30:00',60,1500)];
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{
      O:mk('Apex','Apex 50K',{challenge:{target:3000,days:[j(d1,1200),j(d2,900),j(d3,1100),j(d4,200)],tv:{trades:tO}}}),
      Dd:mk('Topstep','Topstep 50K',{drawdown:2000,ddType:'eod',challenge:{target:3000,days:[j(d1,800),j(d2,-1400)],tv:{trades:tD}}}),
      D2:mk('Topstep','Topstep 50K #2',{drawdown:2000,ddType:'eod',challenge:{target:3000,days:[j(d1,800),j(d2,-1400)],tv:{trades:tD.map((t,i)=>Object.assign({},t,{id:'x'+i}))}}}),
      Tr:mk('Apex','Apex trailing',{drawdown:2500,ddType:'trailing',challenge:{target:3000,days:[j(d1,-2600)]}}),
      Sans:mk('Lucid Trading','Lucid sans drawdown',{challenge:{target:3000,days:[j(d1,-2600)]}})},
    risk:{rules:[],regles:[],comptes:{},days:{}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('home');
  return {auj,d1,d2,d3,d4};
});
await p.waitForTimeout(500);

// 1. Ce que Minotor voit
const L=await p.evaluate(()=>{const f=k=>{const P=cvlLire(k);return P?{t:P.t,date:P.date,hm:P.s!=null?dsvHM(P.s):null,bas:P.bas,seuil:P.seuil}:null};
  return {O:f('O'),Dd:f('Dd'),Tr:f('Tr'),Sans:f('Sans'),room:ddEtat(getUserData().accounts.Dd,'challenge').room}});
ok(L.O&&L.O.t==='objectif'&&L.O.date===D.d3&&L.O.hm==='15:53','l’objectif atteint : le d3 à 15:53, au second trade : '+JSON.stringify(L.O));
ok(L.Dd&&L.Dd.t==='drawdown'&&L.Dd.date===D.d2&&L.Dd.hm==='15:51'&&L.Dd.bas<48800&&L.Dd.seuil===48800,'le drawdown touché le d2 à 15:51 (au plus bas sous le seuil de 48 800) : '+JSON.stringify(L.Dd));
ok(L.room>0,'alors que la clôture est remontée (le drawdown restant de la fiche : $'+Math.round(L.room)+')');
ok(!L.Tr&&!L.Sans,'rien pour un drawdown trailing ni pour un compte sans drawdown');

// 2. Une notification par proposition (une seule), qui ouvre la fiche
const nt=await p.evaluate(()=>{cvlVeiller();cvlVeiller();const N=notifEtat(getUserData());
  return N.liste.filter(x=>x.t==='compte').map(x=>x.id+' :: '+ntfContenu(x).t+' — '+ntfContenu(x).b.replace(/<[^>]+>/g,''))});
ok(nt.length===3,'trois notifications, pas de doublon : '+nt.length);
ok(nt.some(t=>/^cv-O-objectif\|.* :: Objectif atteint — Apex 50K : objectif atteint le .* à 15:53\. Valide ton challenge en un clic\.$/.test(t)),'l’objectif : '+nt.find(t=>/cv-O/.test(t)));
ok(nt.some(t=>/^cv-Dd-drawdown\|.* :: Drawdown touché \? — Topstep 50K : d’après tes trades, le seuil de liquidation a été touché le .* à 15:51\.$/.test(t)),'le drawdown : '+nt.find(t=>/cv-Dd/.test(t)));
await p.evaluate(()=>notifAller('compte','O'));await p.waitForTimeout(1200);

// 3. La fiche de l'objectif : la plaque en tête, « Valider le challenge » à la date du jour atteint
const f1=await p.evaluate(()=>{const b=document.querySelector('#modal-hero .cvl');return {cpt:currentAccount,
  b:b?b.innerText.replace(/\s+/g,' '):'',premier:b&&b.parentElement.firstElementChild===b,
  vu:b?(r=>r.top>=0&&r.bottom<=innerHeight)(b.getBoundingClientRect()):false}});
ok(f1.cpt==='O'&&f1.premier&&/^Objectif atteint le .* à 15:53 D’après tes séances et ton relevé : \$3,\d{3} pour un objectif de \$3,000, toutes les conditions de la firme tenues\. Valider le challenge Plus tard$/.test(f1.b),'la plaque de l’objectif : '+f1.b);
await p.screenshot({path:S+'shots/veille-objectif-'+W+'.png'});
await p.click('#modal-hero .cvl .cvl-b.or');await p.waitForTimeout(500);
// à l'essai (en local), la fenêtre Financé / Live ; en production, la confirmation maison
const v=await p.evaluate(()=>({val:!!document.querySelector('#val-overlay.active'),dlg:!!document.querySelector('.jda-ov,.cpf-dlg-ov,.modal-overlay.active')}));
if(v.val)await p.evaluate(()=>valConfirmer());
else{const b=await p.$('.cpf-dlg .cpf-dlg-ok, .jda-ov .jda-ok');if(b)await b.click()}
await p.waitForTimeout(700);
const pa=await p.evaluate(()=>{const a=getUserData().accounts.O;return {st:a.state,le:a.passedAt,fin:Object.keys(getUserData().accounts).some(k=>getUserData().accounts[k].sourceChallengeName==='O')}});
ok(pa.st==='passed'&&pa.le===D.d3&&pa.fin,'validé à la date du jour où l’objectif l’a été ('+pa.le+'), le financé créé');

// 4. La fiche du drawdown : « Marquer cramé » avec le jour et la raison
await p.evaluate(()=>{switchView('home');cvlOuvrir('Dd')});await p.waitForTimeout(1200);
const f2=await p.evaluate(()=>{const b=document.querySelector('#modal-hero .cvl');return b?b.innerText.replace(/\s+/g,' '):''});
ok(/^Drawdown touché le .* à 15:51 \? Au plus bas \$47,\d{3} \(trades clôturés, frais déduits\), pour un seuil de liquidation de \$48,800 \(EOD, \$2,000\)\. Ta firme l’a peut-être déjà fermé\. Marquer cramé Pas cramé$/.test(f2),'la plaque du drawdown : '+f2);
await p.screenshot({path:S+'shots/veille-drawdown-'+W+'.png'});
await p.click('#modal-hero .cvl .cvl-b.ko');await p.waitForTimeout(500);
const dem=await p.evaluate(()=>{const t=document.querySelector('.jda-ov textarea, .jda-ov input');return t?t.value:null});
ok(dem&&/^Drawdown touché le .* à 15:51 \(solde au plus bas \$47,\d{3} pour un seuil de \$48,800, d’après mes trades\)\.$/.test(dem),'la raison est déjà écrite : '+dem);
await p.click('.jda-ov .jda-ok');await p.waitForTimeout(600);
const bl=await p.evaluate(()=>{const a=getUserData().accounts.Dd;return {st:a.state,le:a.blownAt,r:a.blownReason||''}});
ok(bl.st==='blown'&&bl.le===D.d2&&/^Drawdown touché/.test(bl.r),'cramé le jour où le seuil a été touché ('+bl.le+'), avec sa raison');

// 5. « Pas cramé » : la plaque se tait pour ce jour-là
await p.evaluate(()=>{switchView('home');cvlOuvrir('D2')});await p.waitForTimeout(1200);
await p.click('#modal-hero .cvl .cvl-b:not(.ko):not(.or)');await p.waitForTimeout(400);
const nc=await p.evaluate(()=>({plaque:!!document.querySelector('#modal-hero .cvl'),lire:cvlLire('D2'),non:Object.keys((getUserData().accounts.D2.veille||{}).non||{}).join(','),st:getUserData().accounts.D2.state}));
ok(!nc.plaque&&!nc.lire&&nc.non==='drawdown|'+D.d2&&nc.st==='active','« Pas cramé » : plus rien, le compte reste actif ('+nc.non+')');
await p.evaluate(()=>{const d=getUserData();openAccountPage('D2')});await p.waitForTimeout(800);
ok(await p.evaluate(()=>!document.querySelector('#modal-hero .cvl')),'la plaque ne revient pas');

// 6. Un relevé qui arrive (tvAppliquer) relit les comptes
const re=await p.evaluate(async()=>{const d=getUserData(),a=d.accounts.D2;a.veille={};
  const N=notifEtat(d);N.liste=[];N.nv={};
  a.challenge.tv.trades.push({id:'nn1-nn1',sym:'MNQZ6',qty:1,sens:'L',ent:21000,sor:21001,brut:2,date:a.challenge.days[1].date,t0:'17:00:00',t1:'17:01:00',sec:60});
  await tvAppliquer(true,tvCtxDe('D2','challenge'));await new Promise(r=>setTimeout(r,500));
  return notifEtat(getUserData()).liste.filter(x=>x.t==='compte').map(x=>x.id)});
ok(re.length===1&&/^cv-D2-drawdown/.test(re[0]),'après un relevé, la notification du compte : '+re.join(','));

// Mes comptes : la carte le dit dans son bandeau (toujours 320 × 599 : sa boîte, comme geoo.mjs — l'arrivée des cartes,
// en cours sur une machine chargée, la réduit à l'œil sans changer sa taille)
await p.evaluate(()=>{switchView('dashboard');openPhase('challenge')});await p.waitForTimeout(900);
const carte=await p.evaluate(()=>{const c=[...document.querySelectorAll('.account-card.cpt-c')].find(x=>/Topstep 50K #2/.test(x.innerText));if(!c)return null;
  const bd=c.querySelector('.cpt-bd');return {bd:bd?bd.innerText.replace(/\s+/g,' '):'',w:c.offsetWidth,h:c.offsetHeight,
    orange:bd?getComputedStyle(bd.querySelector('.ap-badge')).color:''}});
ok(carte&&/^Drawdown touché \? le \d+ \S+ à 15:51$/.test(carte.bd)&&carte.w===320&&carte.h===599,'la carte : « '+(carte&&carte.bd)+' » ('+(carte&&carte.w)+' × '+(carte&&carte.h)+')');
ok(carte&&carte.orange==='rgb(255, 159, 67)','« Drawdown touché ? » en orange (un avertissement) : '+(carte&&carte.orange));

// Les règles de la maison
await p.evaluate(()=>{const d=getUserData();d.accounts.D2.veille={};openAccountPage('D2')});await p.waitForTimeout(900);
const R=await p.evaluate(()=>{const b=document.querySelector('#modal-hero .cvl');if(!b)return null;const q=b.getBoundingClientRect(),h=document.getElementById('modal-hero').getBoundingClientRect();
  return {title:b.querySelectorAll('[title]').length,dans:q.left>=h.left-1&&q.right<=h.right+1,page:document.documentElement.scrollWidth>innerWidth+1,
    sort:[...b.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>q.right+1||r.left<q.left-1)}).length,
    petits:innerWidth<860?[...b.querySelectorAll('button')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&r.height<39.5}).length:0}});
ok(R&&!R.title&&R.dans&&!R.page&&!R.sort,'ni title, rien ne déborde : '+JSON.stringify(R));
if(mob)ok(R&&!R.petits,'au doigt, des cibles de 40 px');
ok(!natives,'aucune fenêtre native');
console.log(errs.length?errs.join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
