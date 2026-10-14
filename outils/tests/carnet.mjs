// Le carnet de trades et le graphique de la séance : rendu (captures) et cohérence avec le design.
//   node carnet.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8396,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url());
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a');
  const b=[];let c=31500,s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let t=de;t<=a;t+=pas){const o=c;c=o+(rnd()-.48)*18;b.push([t,o,Math.max(o,c)+rnd()*8,Math.min(o,c)-rnd()*8,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:'MNQ',tf,demande:tf,bougies:b})});
});
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const d1=j(2),d2=j(1);window.__iso=d2;
  let s=3;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const trades=[];
  const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  [[d1,40],[d2,14]].forEach(([d,n])=>{let t=15*3600+31*60;let px=31500;
    for(let i=0;i<n;i++){t+=60+Math.floor(rnd()*240);const sec=8+Math.floor(rnd()*300);const sens=rnd()<.8?'S':'L';const q=1+Math.floor(rnd()*2);
      const pts=(rnd()<.72?1:-2)*(1+Math.round(rnd()*12)/2);const ent=Math.round((px+(rnd()-.5)*30)*4)/4;const sor=sens==='L'?ent+pts:ent-pts;
      trades.push({id:d+i,sym:'MNQZ6',qty:q,sens,ent,sor,brut:Math.round(pts*2*q*100)/100,date:d,t0:hms(t),t1:hms(t+sec),sec});t+=sec;px+=(rnd()-.45)*12}});
  const tot=dd=>trades.filter(x=>x.date===dd).reduce((a,x)=>a+x.brut,0);
  const acc={propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',displayName:'Apex 50K',createdAt:'2026-10-01',
    challenge:{target:3000,days:[Object.assign(emptyDay(),{date:d1,pl:tot(d1),status:'validated',validated:true}),Object.assign(emptyDay(),{date:d2,pl:tot(d2),status:'validated',validated:true})],
      tv:{frais:1.28,trades,fraisJour:{}}},funded:{target:250,days:[]}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{'ACC-01-C':acc}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');openAccountPage('ACC-01-C');
});
await p.waitForTimeout(1200);
// Le carnet est l'onglet « Trades » de l'analyse
await p.evaluate(()=>{if(typeof cpdAnaChoisir==='function')cpdAnaChoisir('trades');const e=document.getElementById('tv-sec');e.scrollIntoView({block:'end'});window.scrollBy(0,120)});
await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/carnet_'+W+'.png'});
await p.evaluate(()=>{document.getElementById('tv-sec').scrollIntoView({block:'start'});window.scrollBy(0,-110)});
await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/carnet_haut_'+W+'.png'});
// Rien ne déborde de la carte du carnet
const deb=await p.evaluate(()=>{const sec=document.getElementById('tv-sec').getBoundingClientRect();
  return [...document.querySelectorAll('#tv-sec .tv-net>div,#tv-sec .tv-c,#tv-sec .tv-grid,#tv-sec .tv-chart,#tv-sec .tv-seance,#tv-sec .cpd-tvn,#tv-sec .cpd-tvc,#tv-sec .cpd-tvg,#tv-sec .cpd-tvb')].filter(e=>{const r=e.getBoundingClientRect();return r.right>sec.right+1||e.scrollWidth>e.clientWidth+1}).map(e=>e.className+':'+Math.round(e.getBoundingClientRect().right)+'>'+Math.round(sec.right)+' sw'+e.scrollWidth+'/'+e.clientWidth)});
ok(!deb.length,'rien ne déborde du carnet'+(deb.length?' : '+deb.join(' ; '):''));
// Une séance dépliée, puis le graphique de la séance
// (la liste des séances du carnet n'existe plus : le carnet d'une séance s'ouvre dans le journal)
await p.evaluate(()=>{jourPlis[jourCle+':0']=true;tvJourPlis['ACC-01-C|challenge|j0']=true;renderDays()});
await p.waitForTimeout(600);
await p.evaluate(()=>{const e=document.querySelector('#dc-0 .tvj')||document.getElementById('dc-0');e.scrollIntoView({block:'start'});window.scrollBy(0,-90)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/carnet_seance_'+W+'.png'});
await p.evaluate(()=>{jourPlis[jourCle+':1']=true;tvJourPlis['ACC-01-C|challenge|j1']=true;renderDays()});
await p.waitForTimeout(1800);
await p.evaluate(()=>{const e=document.querySelector('.sg');if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-90)}});await p.waitForTimeout(500);
await p.screenshot({path:S+'shots/carnet_graphe_'+W+'.png'});
const debg=await p.evaluate(()=>{const g=document.querySelector('.sg');if(!g)return ['pas de graphique'];const r=g.getBoundingClientRect();
  return [...g.querySelectorAll('.sg-h>*,.sg-pied>*,.sg-tf')].filter(e=>{const b=e.getBoundingClientRect();return b.right>r.right+1||b.left<r.left-1}).map(e=>e.className+' '+e.textContent.slice(0,20))});
ok(!debg.length,'rien ne déborde du graphique'+(debg.length?' : '+debg.join(' ; ')+' — carte '+await p.evaluate(()=>{const g=document.querySelector('.sg'),f=g.querySelector('.sg-fus');return Math.round(g.getBoundingClientRect().width)+' px, rail '+f.scrollWidth+' px'}):''));
ok(await p.evaluate(()=>!document.querySelector('.sg [title], #tv-sec [title]')),'aucune bulle title');
await p.evaluate(()=>{const e=document.querySelector('.sg');if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-420)}});await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/carnet_jour_'+W+'.png'});
console.log(errs.length?errs:'NO ERRORS');
await fin();
