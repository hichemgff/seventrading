// Le mode Swing pour les tests (outils/swing/) : les relevés réels du vendredi 16 octobre 2026 (sw-releve.json) servis à la
// place des fonctions Vercel, l'heure de ce jour-là (15:20 à Paris), et Thomas, un trader de démonstration : quatre comptes
// de prop firm (deux Apex linkés « Copy Apex », un Topstep, un TPT financé), quatre positions ouvertes (MNQ sur les deux
// Apex, MES short sur le Topstep, MGC sur le TPT, NVDA hors compte) et quatre clôturées. Utilisé par swing.mjs, et par
// apple.mjs / vert.mjs avec seul=swing.
import fs from 'fs';
import {S} from './base.mjs';
export const SW_HEURE='2026-10-16T13:20:00Z';
export const REL=JSON.parse(fs.readFileSync(S+'sw-releve.json','utf8'));
export async function swRoutes(p){
  const SERIES={'NQ=F|1A':'nq1a','NQ=F|5A':'nq5a','^NDX|10A':'ndx10a','^NDX|1A':'ndx1a','ES=F|1A':'es1a','ES=F|5A':'es5a','GC=F|1A':'gc1a','GC=F|5A':'gc5a','^GSPC|10A':'gspc10a','GC=F|10A':'gc10a'};
  await p.route(/\/api\//,r=>{
    const u=new URL(r.request().url()),k=u.pathname.replace('/api/','');
    const j=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
    if(k==='serie'){if(u.searchParams.get('l'))return j(REL.sparknvda);const f=SERIES[u.searchParams.get('s')+'|'+u.searchParams.get('p')];return f?j(REL[f]):r.fulfill({status:404,body:'{}'})}
    if(k==='marche'){const q=u.searchParams.get('q');return q==='cotes'?j(REL.cotes):q==='resultats'?j(REL.resultats):r.fulfill({status:502,body:'{}'})}
    if(k==='agenda')return j(REL.agenda);
    if(k==='taux')return j(REL.fed);
    return r.fulfill({status:404,body:'{}'});
  });
}
export const SW_DONNEES=`(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(d,pl)=>({date:d,pl:pl,notes:'',status:pl>0?'positive':pl<0?'negative':'',sessions:[],score:3});
  const acc=(firm,size,dd,ph,days,o)=>Object.assign({propFirm:firm,size:size,phase:ph,state:'active',createdAt:'2026-09-21',drawdown:dd,ddType:'eod',
    challenge:{target:size*0.06,days:ph==='challenge'?days:[]},funded:{target:250,days:ph==='funded'?days:[]}},o||{});
  const accounts={
    'APX-1-C':acc('Apex',50000,2500,'challenge',[j('2026-09-29',640),j('2026-10-01',-220),j('2026-10-06',410)],{displayName:'Apex 50K #1'}),
    'APX-2-C':acc('Apex',50000,2500,'challenge',[j('2026-09-29',640),j('2026-10-01',-220),j('2026-10-06',410)],{displayName:'Apex 50K #2'}),
    'TPT-1-F':acc('Take Profit Trader',50000,2000,'funded',[j('2026-09-24',820),j('2026-10-02',540)],{displayName:'TPT 50K'}),
    'TOP-1-C':acc('Topstep',100000,3000,'challenge',[j('2026-10-05',-380),j('2026-10-07',910)],{displayName:'Topstep 100K'})};
  const P=[
    {id:'p1',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C','APX-2-C'],entree:29520,date:'2026-10-15',heure:'15:42',stop:29050,stop0:29050,cibles:[30400,31100],these:'Rachat du creux de jeudi.',invalid:'une clôture sous 29 050',stops:[]},
    {id:'p2',sym:'MES',sens:'short',qty:2,comptes:['TOP-1-C'],entree:7795,date:'2026-10-15',heure:'16:05',stop:7880,stop0:7880,cibles:[7600],stops:[]},
    {id:'p3',sym:'MGC',sens:'long',qty:2,comptes:['TPT-1-F'],entree:4120,date:'2026-10-09',heure:'10:20',stop:4125,stop0:4050,cibles:[4300],stops:[{t:'2026-10-14 18:00',v:4125}]},
    {id:'p4',sym:'NVDA',y:'NVDA',nom:'Nvidia',pv:1,sens:'long',qty:50,comptes:[],entree:205,date:'2026-10-07',heure:'15:35',stop:196,stop0:196,cibles:[230],stops:[]},
    {id:'f1',sym:'MNQ',sens:'long',qty:2,comptes:['APX-1-C'],entree:28620,date:'2026-09-15',heure:'15:40',stop:28150,stop0:28150,cibles:[29600],ferme:{prix:29610,date:'2026-09-24',heure:'21:10',motif:'cible'}},
    {id:'f2',sym:'MES',sens:'long',qty:2,comptes:['TOP-1-C'],entree:7620,date:'2026-09-22',heure:'16:10',stop:7560,stop0:7560,cibles:[7760],ferme:{prix:7560,date:'2026-09-29',heure:'17:02',motif:'stop'}},
    {id:'f3',sym:'MNQ',sens:'short',qty:1,comptes:['APX-2-C'],entree:31420,date:'2026-10-05',heure:'15:50',stop:31800,stop0:31800,cibles:[30800],ferme:{prix:30880,date:'2026-10-14',heure:'20:40',motif:'cible'}},
    {id:'f4',sym:'MGC',sens:'long',qty:1,comptes:['TPT-1-F'],entree:3980,date:'2026-09-08',heure:'09:30',stop:3920,stop0:3920,cibles:[4100],ferme:{prix:4095,date:'2026-09-30',heure:'18:00',motif:'main'}}];
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,profil:{prenom:'Thomas'},social:{pseudo:'ThomasNQ'},
    setup:{instruments:['NQ','ES'],styles:['Swing','Day trading']},eqProfil:{marche:'NQ',contrat:'micro'},liens:[{id:'g1',nom:'Copy Apex',comptes:['APX-1-C','APX-2-C']}],
    rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:accounts,
    risk:{regles:[{id:'r-eq',label:'Équation du risque remplie',desc:'',accounts:[],jours:[]},{id:'r-pl',label:'Plan de la semaine posé',desc:'',accounts:[],jours:[],mode:'swing'}],comptes:{},days:{}},
    swing:{v:1,positions:P,plans:{},pref:{},overnight:{}}}));
  document.getElementById('login-overlay').style.display='none';
  document.getElementById('boot-overlay').style.display='none';
})()`;
