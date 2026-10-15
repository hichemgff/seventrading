// Le trader de démonstration du panel de testeurs (« Thomas ») : ce qu'un membre actif a dans Minotor au bout
// de huit mois — des challenges en cours (dont trois Apex copiés en groupe linké), validés et cramés, des financés
// avec leurs payouts, un compte Live, un carnet de trades sur les dernières semaines, des dépenses, une Discipline
// tenue presque tous les soirs, des objectifs, la stratégie de l'équation, et une Communauté simulée.
// Tout est daté par rapport à aujourd'hui (heure de Paris) : « ce mois-ci » et « cette semaine » sont remplis.
import {communaute} from './sfmock.mjs';
import {OBJECTIFS_JS} from './base.mjs';

export async function installerDemo(p){
  // La Communauté simulée d'abord (elle pose ses propres réglages sur un compte financé d'essai), puis Thomas.
  await p.evaluate(()=>{
    userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},
      accounts:{'TMP-F':{propFirm:'Apex',size:50000,phase:'funded',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}}}));
    window.saveUserData=async d=>{userDataCache=d};
  });
  await communaute(p);
  await p.evaluate(DEMO_JS);
  await p.evaluate(OBJECTIFS_JS);
  await p.evaluate(async()=>{try{await socPublier()}catch(e){}});
}

const DEMO_JS=`(()=>{
  ESSAI_DD=false;                                   // comme en production : pas de fonctions à l'essai
  const T=todayISO();
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const ouvre=d=>{const w=new Date(d+'T12:00:00').getDay();return w!==0&&w!==6};
  const jours=(k0,k1)=>{const l=[];for(let k=k0;k>=k1;k--){const d=j(k);if(ouvre(d))l.push(d)}return l};
  let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  const FRAIS=1.04;
  // Les trades d'une liste de séances, chacune visant à peu près son P&L (MNQ à 2 $ le point, ouverture US à Paris).
  const carnet=(plan,pref)=>{const tr=[];let px=24850;
    plan.forEach(([d,vise])=>{let t=15*3600+31*60+Math.floor(rnd()*240);const n=3+Math.floor(rnd()*5);let fait=0;
      for(let i=0;i<n;i++){
        t+=90+Math.floor(rnd()*700);const sec=25+Math.floor(rnd()*900);const sens=rnd()<.58?'L':'S';const q=1+Math.floor(rnd()*2);
        let pts;
        if(i<n-1){pts=(rnd()<.55?1:-1)*(3+Math.round(rnd()*36)/2)}
        else{pts=(vise-fait+FRAIS*q)/(2*q);pts=Math.max(-60,Math.min(60,pts))}
        pts=Math.round(pts*4)/4;
        const ent=Math.round((px+(rnd()-.5)*20)*4)/4, sor=sens==='L'?ent+pts:ent-pts, brut=Math.round(pts*2*q*100)/100;
        fait+=brut-FRAIS*q;
        tr.push({id:pref+d+'-'+i,sym:'MNQZ6',qty:q,sens,ent,sor,brut,date:d,t0:hms(t),t1:hms(t+sec),sec});
        t+=sec;px+=(rnd()-.47)*14}});
    return tr};
  const NOTES=['Patience à l’ouverture, j’ai attendu ma branche.','Entré trop tôt sur la première, ensuite propre.','Journée calme, j’ai coupé à 17:00.',
    'Revenge trade après la deuxième perte, à ne plus refaire.','Respect du plan, taille réduite après l’annonce.','',''];
  const seances=(tr,dates)=>dates.map((d,i)=>{const l=tr.filter(x=>x.date===d);
    const pl=Math.round(l.reduce((a,x)=>a+x.brut-FRAIS*x.qty,0)*100)/100;
    return Object.assign(emptyDay(),{date:d,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score:[7,6,8,4,7,5,9,6][i%8],
      notes:NOTES[i%NOTES.length],plages:[{de:'15:30',a:'17:15',clip:2}]})});
  // Des séances sans carnet (les comptes d'avant le carnet) : une par P&L, étalées sur les jours ouvrés de k0 à k1.
  const etaler=(k0,k1,pls)=>{const l=jours(k0,k1);return pls.map((pl,i)=>{const d=l[Math.round(i*(l.length-1)/Math.max(1,pls.length-1))];
    return Object.assign(emptyDay(),{date:d,pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0,score:[6,7,5,8][i%4]})})};
  // Un plan de P&L qui finit vers un total voulu.
  const plan=(dates,total,ecart)=>{const n=dates.length;const l=dates.map(()=>Math.round((rnd()-.5)*ecart));
    const corr=(total-l.reduce((a,b)=>a+b,0))/n;return dates.map((d,i)=>[d,Math.round(l[i]+corr)])};
  const A={};
  const cpt=(o)=>Object.assign({size:50000,state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}},o);
  // Les trois Apex 50K copiés (groupe linké « Copy Apex ») : les mêmes trades dans chaque compte.
  const dApex=jours(23,1), tApex=carnet(plan(dApex,1240,520),'apx');
  ['APX-11-C','APX-12-C','APX-13-C'].forEach((k,i)=>{A[k]=cpt({propFirm:'Apex Trader Funding',phase:'challenge',displayName:'Apex 50K #'+(i+1),createdAt:j(23),drawdown:2500,ddType:'trailing',dailyLoss:0,clipSize:4,
    challenge:{target:3000,days:seances(tApex,dApex),tv:{frais:FRAIS,trades:tApex.map(x=>Object.assign({},x)),fraisJour:{}}}})});
  // Topstep 50K en mode boss, Tradeify 50K tout neuf et dans le rouge.
  const dTop=jours(16,1), tTop=carnet(plan(dTop,2360,600),'top');
  A['TOP-21-C']=cpt({propFirm:'Topstep',phase:'challenge',displayName:'Topstep 50K',createdAt:j(16),drawdown:2000,ddType:'eod',dailyLoss:1000,clipSize:5,
    challenge:{target:3000,days:seances(tTop,dTop),tv:{frais:FRAIS,trades:tTop,fraisJour:{}}}});
  const dTdf=jours(5,1), tTdf=carnet(plan(dTdf,-430,300),'tdf');
  A['TDF-31-C']=cpt({propFirm:'Tradeify',phase:'challenge',displayName:'Tradeify 50K',createdAt:j(5),drawdown:2000,ddType:'eod',
    challenge:{target:3000,days:seances(tTdf,dTdf),tv:{frais:FRAIS,trades:tTdf,fraisJour:{}}}});
  // Validés : Lucid 50K (il y a six semaines) et Apex 100K (il y a quatre mois), devenus financés.
  A['LUC-41-C']=cpt({propFirm:'Lucid Trading',phase:'challenge',state:'passed',displayName:'Lucid 50K',createdAt:j(62),passedAt:j(43),
    challenge:{target:3000,days:etaler(62,44,[420,-180,610,350,-90,540,760,710])}});
  A['APX-05-C']=cpt({propFirm:'Apex Trader Funding',phase:'challenge',state:'passed',displayName:'Apex 100K',size:100000,createdAt:j(140),passedAt:j(118),
    challenge:{target:6000,days:etaler(140,119,[1200,-350,1450,980,-210,1350,1100,620])}});
  // Cramés.
  A['TOP-02-C']=cpt({propFirm:'Topstep',phase:'challenge',state:'blown',displayName:'Topstep 100K',size:100000,createdAt:j(80),blownAt:j(66),blownReason:'Revenge trade après le CPI',
    challenge:{target:6000,days:etaler(80,66,[520,-340,-910,260,-1450,-1300])}});
  A['APX-03-C']=cpt({propFirm:'Apex Trader Funding',phase:'challenge',state:'blown',displayName:'Apex 50K',createdAt:j(170),blownAt:j(158),blownReason:'Trop gros en taille',
    challenge:{target:3000,days:etaler(170,158,[310,-620,180,-1180,-1350])}});
  A['BLX-01-C']=cpt({propFirm:'Bulenox',phase:'challenge',state:'blown',displayName:'Bulenox 50K',createdAt:j(215),blownAt:j(204),blownReason:'Pas de stop sur une news',
    challenge:{target:3000,days:etaler(215,204,[240,-480,-1290,-1100])}});
  // Financés : Apex 100K PA (deux payouts), Lucid 50K (un payout), un Topstep XFA cramé après un payout.
  const dFa=jours(26,1), tFa=carnet(plan(dFa,1480,700),'fpa');
  const jFa=seances(tFa,dFa).concat(etaler(115,27,[640,-220,910,380,-150,720,450,-310,560,820,1100,-260,730,1230]));
  jFa.sort((a,b)=>a.date<b.date?-1:1);
  A['APX-05-F']=cpt({propFirm:'Apex Trader Funding',phase:'funded',displayName:'Apex 100K PA',size:100000,createdAt:j(117),sourceChallengeName:'APX-05-C',
    funded:{target:250,days:jFa,tv:{frais:FRAIS,trades:tFa,fraisJour:{}}}});
  const dFl=jours(18,1), tFl=carnet(plan(dFl,980,500),'flc');
  A['LUC-41-F']=cpt({propFirm:'Lucid Trading',phase:'funded',displayName:'Lucid 50K Funded',createdAt:j(42),sourceChallengeName:'LUC-41-C',
    funded:{target:250,days:etaler(42,19,[380,-120,450,260]).concat(seances(tFl,dFl)),tv:{frais:FRAIS,trades:tFl,fraisJour:{}}}});
  A['TOP-07-F']=cpt({propFirm:'Topstep',phase:'funded',state:'blown',displayName:'Topstep 50K XFA',createdAt:j(150),blownAt:j(88),blownReason:'Perte max du jour dépassée',
    funded:{target:250,days:etaler(150,88,[820,-260,910,-150,690,-980,-1400,-1200])}});
  // Live : Take Profit Trader PRO+.
  const dLv=jours(20,1), tLv=carnet(plan(dLv,720,420),'liv');
  A['TPT-09-F']=cpt({propFirm:'Take Profit Trader',phase:'funded',live:true,displayName:'TPT 50K PRO+',createdAt:j(75),
    funded:{target:250,days:etaler(75,21,[520,-180,340,610,-240,450,380]).concat(seances(tLv,dLv)),tv:{frais:FRAIS,trades:tLv,fraisJour:{}}}});
  // L'argent : chaque achat, les activations, deux resets, l'abonnement aux données ; les payouts reçus (part du trader).
  const dep=[],pay=[];let n=0;
  const achat=(d,f,k,prix,c)=>dep.push({id:'d'+(n++),date:d,propfirm:f,account:k?(A[k].displayName||k):'',price:prix,validated:false,paidOut:false,comment:c||''});
  achat(j(215),'Bulenox','BLX-01-C',115);achat(j(170),'Apex Trader Funding','APX-03-C',39);achat(j(150),'Topstep','',49,'Topstep 50K (XFA)');
  achat(j(140),'Apex Trader Funding','APX-05-C',59);achat(j(117),'Apex Trader Funding','',85,'Activation du compte financé');
  achat(j(80),'Topstep','TOP-02-C',99);achat(j(62),'Lucid Trading','LUC-41-C',90);achat(j(42),'Lucid Trading','',0,'Activation du compte financé');
  achat(j(75),'Take Profit Trader','',130,'Activation PRO+');achat(j(23),'Apex Trader Funding','APX-11-C',29);achat(j(23),'Apex Trader Funding','APX-12-C',29);
  achat(j(23),'Apex Trader Funding','APX-13-C',29);achat(j(16),'Topstep','TOP-21-C',49);achat(j(5),'Tradeify','TDF-31-C',73);
  achat(j(31),'Topstep','',49,'Reset Topstep 50K');achat(j(96),'Apex Trader Funding','',80,'Reset Apex 50K');
  [200,170,140,110,80,50,20].forEach((k,i)=>dep.push({id:'d'+(n++),date:j(k),propfirm:'',account:'',price:12,validated:false,paidOut:false,comment:'Données CME Tradovate'}));
  const pyt=(d,f,k,m)=>pay.push({id:'p'+(n++),date:d,propfirm:f,account:k?A[k].displayName:'',amount:m,comment:''});
  pyt(j(110),'Topstep','TOP-07-F',1350);pyt(j(84),'Apex Trader Funding','APX-05-F',2250);pyt(j(55),'Take Profit Trader','TPT-09-F',900);
  pyt(j(38),'Apex Trader Funding','APX-05-F',2700);pyt(j(24),'Take Profit Trader','TPT-09-F',1080);pyt(j(9),'Lucid Trading','LUC-41-F',1100);
  const d=ensureRiskShape(ensureAccountingShape({onboarded:true,onboardedAt:j(240),hasChallenge:true,hasFunded:true,
    rules:{challenge:[],funded:[]},accounting:{months:[],expenses:dep,payouts:pay},accounts:A}));
  d.liens=[{id:'lk-apex',nom:'Copy Apex',comptes:['APX-11-C','APX-12-C','APX-13-C']}];
  d.profil={prenom:'Thomas',nom:'Martin'};
  d.social={pseudo:'ThomasNQ',visible:true,cmp:true,story:'res',suivis:['u2','u3'],tags:['Day trading','NQ']};
  d.setup={instrument:'MNQ',clipSize:2,experience:'1-3',styles:['day'],instruments:['NQ'],plateformes:['tradovate'],firmes:['apex','topstep','lucid','tradeify','tpt']};
  d.eqProfil={v:1,marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'reduis',maj:j(30)};
  d.tutoriel={v:1,etat:'termine',etape:0,fin:j(200)};
  // La Discipline : six règles, un bilan presque tous les soirs des cinq dernières semaines.
  d.risk.regles=[
    {id:'r1',label:'Équation du risque remplie',desc:'',accounts:[],jours:[]},
    {id:'r2',label:'Journal de trading rempli',desc:'',accounts:[],jours:[]},
    {id:'r3',label:'Trader uniquement de 15:30 à 17:30',desc:'Session US',accounts:[],jours:[]},
    {id:'r4',label:'2 contrats au maximum',desc:'',accounts:[],jours:[]},
    {id:'r5',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]},
    {id:'r6',label:'Pas d’overtrading',desc:'',accounts:[],jours:[]}];
  jours(35,1).forEach((iso,i)=>{if(i%7===5)return;const ck={};['r1','r2','r3','r4','r5','r6'].forEach((r,x)=>{ck['rule:'+r]=!((i*7+x*3)%11===0||(r==='r5'&&i%6===2))});
    d.risk.days[iso]={checks:ck,conclusion:i%5===0?'Bonne discipline, patience sur l’ouverture.':'',verdict:'',vAuto:true}});
  try{assurerNoms(d)}catch(e){}
  userDataCache=d;
  try{cptaVersComptes(d)}catch(e){}
  try{localStorage.clear()}catch(e){}
  document.getElementById('login-overlay').style.display='none';
  document.getElementById('boot-overlay').style.display='none';
  switchView('home');
  try{profilMajHud()}catch(e){}
})()`;

// Le relevé Tradovate de la séance d'aujourd'hui (5 trades sur le MNQ, +352 $ avant frais) : le fichier que les
// testeurs peuvent importer quand une tâche le demande.
export function releveDuJour(){
  const t=new Date(Date.now()), p=n=>String(n).padStart(2,'0');
  const paris=new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(t);
  const v=k=>paris.find(x=>x.type===k).value, jour=v('month')+'/'+v('day')+'/'+v('year');
  const L=[['15:34:10','15:41:02',2,24851.25,24862.75,46],['15:52:40','15:58:15',1,24870.5,24861.0,-19],['16:05:03','16:19:44',2,24840.0,24877.5,150],
    ['16:31:20','16:36:02',1,24880.25,24873.5,-13.5],['16:48:11','17:06:30',2,24866.0,24913.0,188]];
  return ['symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration']
    .concat(L.map(([a,b,q,ach,ven,pnl],i)=>['MNQZ6',-2,0,0.25,900+i*2,901+i*2,q,ach.toFixed(2),ven.toFixed(2),pnl<0?'$('+(-pnl).toFixed(2)+')':'$'+pnl.toFixed(2),
      jour+' '+a,jour+' '+b,'5min'].join(','))).join('\n');
}
