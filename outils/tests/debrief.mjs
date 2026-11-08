// Le débrief qui s'écrit tout seul (outils/comptes/debrief.js) : en tête de la séance dépliée de la fiche, ce qu'a été la
// séance (heures de Paris, trades en positions, net, gagnants, durées, taille), ses règles de la Discipline (verif.js), ce qui
// change de tes habitudes sur ce compte (plus de trades, taille plus grosse, perdants tenus plus longtemps, début plus tôt),
// le texte prêt et « Ajouter à mes notes », ce qu'il reste (ta note, ton vocal) ; la fin de séance de la synchro Tradovate
// (plus de trade depuis 20 min) en notification « Ta séance est prête », qui ouvre la séance ; pas de débrief sans relevé ;
// « encore N séances » avant les habitudes ; ni title ni natif, rien ne déborde, cibles de 40 px au doigt.
//   node debrief.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8452,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const mob=W<860;

const D=await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const auj=todayISO(),dec=n=>{const d=new Date(auj+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const hms=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');
  const sec=h=>{const q=h.split(':').map(Number);return q[0]*3600+q[1]*60+(q[2]||0)};
  let n=0;const tr=(date,t0,dur,qty,brut)=>({id:'f'+(++n)+'-g'+n,sym:'MNQZ6',qty,sens:'L',ent:21000,sor:21000+brut/(2*qty),brut,date,t0,t1:hms(sec(t0)+dur),sec:dur});
  const trades=[];
  // six séances d'habitude : 4 trades de 2 contrats vers 15:31, gagnants et perdants de même durée
  for(let k=8;k>=3;k--){const d=dec(-k);[['15:31:00',90,2,30],['15:40:00',90,2,-20],['15:52:00',90,2,24],['16:05:00',90,2,-16]].forEach(x=>trades.push(tr(d,x[0],x[1],x[2],x[3])))}
  // aujourd'hui : 7 trades, dès 13:05, taille 3, perdants tenus longtemps
  [['13:05:00',60,3,45],['13:20:00',420,3,-60],['13:40:00',60,3,30],['14:02:00',480,3,-75],['14:30:00',60,3,40],['15:00:00',400,3,-50],['15:20:00',60,3,35]].forEach(x=>trades.push(tr(auj,x[0],x[1],x[2],x[3])));
  const j=(date,pl)=>({date,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score:0,notes:'',sessions:[],plages:[]});
  const jours=[];for(let k=8;k>=3;k--)jours.push(Object.assign(j(dec(-k),18),{score:7,notes:'ok'}));
  jours.push(j(auj,-35));
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{A:{propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',dailyLoss:1000,createdAt:'2026-09-01',
        challenge:{target:3000,days:jours,tv:{trades}},funded:{target:250,days:[]}},
      M:{propFirm:'Topstep',size:50000,phase:'challenge',state:'active',displayName:'Topstep 50K',createdAt:'2026-09-01',challenge:{target:3000,days:[j(auj,120)]},funded:{target:250,days:[]}}},
    risk:{rules:[],regles:[{id:'g2',label:'5 trades au maximum par séance',desc:'',accounts:[],jours:[]},{id:'g7',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]}],
      comptes:{A:{horaires:[],clip:2,parJour:{}}},days:{}}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('home');openPhase('challenge');openAccountPage('A');
  return {auj,i:jours.length-1};
});
await p.waitForTimeout(900);
await p.evaluate(D=>cptAllerSeance(D.i),D);await p.waitForTimeout(900);
const lire=()=>p.evaluate(D=>{const c=document.getElementById('dc-'+D.i),b=c&&c.querySelector('.dbf');if(!b)return null;
  return {titre:b.querySelector('.dbf-h').innerText.replace(/\s+/g,' '),k:[...b.querySelectorAll('.dbf-t')].map(t=>t.innerText.replace(/\s+/g,' ')),
    pills:[...b.querySelectorAll('.dbf-p')].map(e=>e.className.replace('dbf-p','').trim()+':'+e.innerText.trim()),
    e:[...b.querySelectorAll('.dbf-e li')].map(e=>e.className+':'+e.innerText),txt:b.querySelector('.dbf-txt').innerText,
    pied:b.querySelector('.dbf-f').innerText.replace(/\s+/g,' '),premier:b.closest('.cpd-sb')&&b.closest('.cpd-sb').firstElementChild===b.parentElement}},D);
let B=await lire();
ok(!!B,'le débrief est en tête de la séance dépliée'+(B?'':' (absent)'));
ok(B&&B.premier,'avant le résultat, la date et la note');
ok(B&&/^Le débrief De 13:05 à 15:21 · écrit par Minotor d’après ton relevé$/.test(B.titre),'son titre et ses heures : '+(B&&B.titre));
ok(B&&B.k[0]==='Trades 7'&&/^Net −\$\d+$/.test(B.k[1])&&B.k[2]==='Gagnants 4 / 7 57 %'&&/^Durée moyenne/.test(B.k[3])&&/gagnants 1 min · perdants 7 min 13 s/.test(B.k[3])&&B.k[4]==='Taille 3 contrats au plus','les cinq chiffres : '+(B&&B.k.join(' | ')));
ok(B&&B.pills.join('|')==='ko:2 contrats au maximum|ko:5 trades au maximum par séance','les règles de la Discipline lues sur la séance : '+(B&&B.pills.join(' | ')));
const E=B?B.e.join(' || '):'';
ok(/e-ora:Plus de trades que d’habitude \(7, d’habitude 4\)/.test(E),'plus de trades que d’habitude');
ok(/e-ora:Une taille plus grosse que d’habitude \(3 contrats en moyenne, d’habitude 2\)/.test(E),'une taille plus grosse');
ok(/e-neu:Un début plus tôt que d’habitude \(13:05, d’habitude 15:31\)/.test(E),'un début plus tôt');
ok(/e-ora:Tes perdants ont duré [\d,]+ fois plus longtemps que tes gagnants \(7 min 13 s contre 1 min\)/.test(E),'les perdants tenus plus longtemps : '+E);
ok(B&&/^De 13:05 à 15:21 : 7 trades, −\$\d+ net, 4 gagnants sur 7\. Meilleur trade \+\$\d+ à 13:05, pire −\$\d+ à 14:02\. Discipline : aucune de tes 2 règles mesurables n’est tenue\. Pas tenues : 2 contrats au maximum — 3 contrats à 13:05 · et 6 autres fois ; 5 trades au maximum par séance — 7 trades \(5 au plus\)\. Par rapport à tes habitudes : plus de trades/.test(B.txt),'le texte prêt : '+(B&&B.txt));
ok(B&&/Ajouter à mes notes/.test(B.pied)&&/Il te reste Ta note sur 10 Ton vocal|Il te reste Ta note sur 10/.test(B.pied),'« Ajouter à mes notes » et ce qu’il reste : '+(B&&B.pied));
await p.screenshot({path:S+'shots/debrief-'+W+'.png'});

// « Ajouter à mes notes » : le texte rejoint les notes, la plaque le dit
await p.click('#dc-'+D.i+' .dbf-b1');await p.waitForTimeout(700);
const n1=await p.evaluate(D=>({notes:getUserData().accounts.A.challenge.days[D.i].notes,dans:!!document.querySelector('#dc-'+D.i+' .dbf-ok'),
  ouvert:document.getElementById('dc-'+D.i).classList.contains('open'),ta:(document.querySelector('#dc-'+D.i+' textarea')||{}).value||''}),D);
ok(/^De 13:05 à 15:21 : 7 trades/.test(n1.notes)&&n1.dans&&n1.ta===n1.notes,'le texte est dans les notes de la séance, « Dans tes notes »');
ok(n1.ouvert,'la séance reste dépliée');
// « Ta note sur 10 » : le focus va aux notes ; noter enlève la note de « Il te reste »
await p.click('#dc-'+D.i+' .dbf-r');await p.waitForTimeout(600);
const f1=await p.evaluate(()=>document.activeElement&&document.activeElement.classList.contains('score-cell'));
ok(f1,'« Ta note sur 10 » mène aux dix notes');
await p.evaluate(D=>{setScore(D.i,6)},D);await p.waitForTimeout(500);
B=await lire();
ok(B&&!/Ta note sur 10/.test(B.pied),'notée : il ne reste que le vocal ('+(B&&B.pied)+')');

// La fin de séance (synchro Tradovate) : « Ta séance est prête » dans la cloche, qui ouvre la séance — seulement pour Hichem
// (la synchro n'est qu'à son compte, tvxAutorise, 31 octobre 2026) : un autre membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), n'en ont pas.
for(const em of ['t@e.fr','eyniss.bouzned@outlook.fr']){
  const n=await p.evaluate(async a=>{currentUser={uid:'u-dbf',email:a.em};window.DBF_FIN=200;dbfVeiller('A',a.auj);await new Promise(r=>setTimeout(r,500));
    return notifEtat(getUserData()).liste.filter(e=>e.t==='debrief').length},{em,auj:D.auj});
  ok(n===0,(em==='t@e.fr'?'un membre':'l’adresse voisine d’un admin')+' : la fin de séance ne se signale pas (pas de « Ta séance est prête »)');
}
await p.evaluate(()=>{currentUser={uid:'u-dbf',email:'hichemgff@gmail.com'}});
const nt=await p.evaluate(async D=>{
  window.DBF_FIN=200;dbfVeiller('A',D.auj);await new Promise(r=>setTimeout(r,500));
  const N=notifEtat(getUserData()),x=N.liste.find(e=>e.t==='debrief');
  return x?{id:x.id,C:ntfContenu(x).t+' — '+ntfContenu(x).b.replace(/<[^>]+>/g,''),a:ntfContenu(x).a.join(',')}:null},D);
ok(nt&&nt.id==='db-A-'+D.auj&&/^Ta séance est prête — Apex 50K : 7 trades, −\$\d+ net\. Le débrief et ta story de 15 secondes t’attendent/.test(nt.C),'la notification : '+(nt&&nt.C));
const deux=await p.evaluate(async D=>{dbfVeiller('A',D.auj);await new Promise(r=>setTimeout(r,500));return notifEtat(getUserData()).liste.filter(e=>e.t==='debrief').length},D);
ok(deux===1,'une seule notification par séance ('+deux+')');
await p.evaluate(D=>{switchView('home')},D);await p.waitForTimeout(400);
await p.evaluate(D=>{notifAller('debrief','A',D.auj)},D);await p.waitForTimeout(1600);
const ou=await p.evaluate(D=>({vue:currentView,cpt:currentAccount,ouvert:(document.getElementById('dc-'+D.i)||{classList:{contains:()=>false}}).classList.contains('open'),
  vu:(()=>{const b=document.querySelector('#dc-'+D.i+' .dbf');if(!b)return false;const r=b.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()}),D);
ok(ou.cpt==='A'&&ou.ouvert&&ou.vu,'un clic ouvre la fiche, la séance dépliée et son débrief : '+JSON.stringify(ou));
// Un autre membre (sur le même appareil) : la notification de la synchro restée dans la cloche n'y est plus.
{const r=await p.evaluate(()=>{const c=currentUser;currentUser={uid:'u-dbf',email:'t@e.fr'};const n=notifEtat(getUserData()).liste.filter(e=>e.t==='debrief').length;currentUser=c;return n});
 ok(r===0,'pour un autre membre, « Ta séance est prête » restée dans la cloche n’y est plus');}

// Pas de débrief sans relevé ; avant cinq séances, les habitudes attendent
const sans=await p.evaluate(D=>{openAccountPage('M');return new Promise(r=>setTimeout(()=>{cptAllerSeance(0);setTimeout(()=>r(!!document.querySelector('#dc-0 .dbf')),700)},500))},D);
ok(!sans,'une séance saisie sans relevé n’a pas de débrief');
const peu=await p.evaluate(D=>{const a=getUserData().accounts.A;const garde=a.challenge.tv.trades.slice();
  a.challenge.tv.trades=garde.filter(t=>t.date===D.auj||t.date>=new Date(new Date(D.auj+'T12:00:00Z').getTime()-4*864e5).toISOString().slice(0,10));
  const B=dbfDe('A','challenge',D.i);a.challenge.tv.trades=garde;return {n:B.H.n,html:/Encore \d séances? avec un relevé/.test(dbfHTML(B)),e:B.E.map(e=>e.k).join(',')}},D);
ok(peu.n<5&&peu.html&&peu.e==='d','avant cinq séances : « Encore N séances… », seuls les perdants tenus plus longtemps : '+JSON.stringify(peu));

// Les règles de la maison
await p.evaluate(D=>{openAccountPage('A')},D);await p.waitForTimeout(600);await p.evaluate(D=>cptAllerSeance(D.i),D);await p.waitForTimeout(900);
const R=await p.evaluate(D=>{const b=document.querySelector('#dc-'+D.i+' .dbf'),q=b.getBoundingClientRect();
  return {title:b.querySelectorAll('[title]').length,natif:b.querySelectorAll('select,input[type=checkbox]').length,
    sort:[...b.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>q.right+1||r.left<q.left-1)}).map(e=>e.className).slice(0,4),
    page:document.documentElement.scrollWidth>innerWidth+1,
    petits:innerWidth<860?[...b.querySelectorAll('button')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&r.height<39.5}).map(x=>x.className):[],
    or:getComputedStyle(b.querySelector('.dbf-ok,.dbf-b1')).color}},D);
ok(!R.title&&!R.natif,'ni title ni élément natif');
ok(!R.sort.length&&!R.page,'rien ne déborde : '+R.sort.join(','));
if(mob)ok(!R.petits.length,'au doigt, des cibles de 40 px : '+R.petits.join(','));
await p.evaluate(D=>{const b=document.querySelector('#dc-'+D.i+' .dbf');b.scrollIntoView({block:'start'})},D);await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/debrief-plaque-'+W+'.png'});

ok(!natives,'aucune fenêtre native');
console.log(errs.length?errs.join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
