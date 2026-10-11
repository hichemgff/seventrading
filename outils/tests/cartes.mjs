// Les cartes de compte : ligne du carnet et petite courbe d'équité (captures, tailles).
//   node cartes.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8397,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const jour=(k,pl)=>Object.assign(emptyDay(),{date:j(k),pl,status:pl>0?'validated':pl<0?'failed':'zero',validated:pl>0});
  let s=5;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const trades=[];const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  [[j(2),97],[j(1),12]].forEach(([d,n])=>{let t=15*3600+30*60;for(let i=0;i<n;i++){t+=40+Math.floor(rnd()*90);const sec=5+Math.floor(rnd()*200);const pts=(rnd()<.76?1:-2)*(1+Math.round(rnd()*10)/2);
    trades.push({id:d+i,sym:'MNQZ6',qty:1+Math.floor(rnd()*3),sens:rnd()<.02?'L':'S',ent:31000,sor:31000-pts,brut:Math.round(pts*2*100)/100,date:d,t0:hms(t),t1:hms(t+sec),sec});t+=sec}});
  const base=(nom,firm,days,x)=>Object.assign({propFirm:firm,size:50000,phase:'challenge',state:'active',displayName:nom,createdAt:'2026-09-20',
    challenge:{target:3000,days},funded:{target:250,days:[]}},x||{});
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{
    'A1':base('Lucid 06','Lucid',[jour(2),jour(1)].map((d,i)=>Object.assign(d,{pl:i?210:1000,status:'validated',validated:true}))),
    'A2':base('Apex 50K','Apex Trader Funding',[jour(6,320),jour(5,-180),jour(4,450),jour(3,-90),jour(2,610),jour(1,240)]),
    'A3':base('Tradeify 50K','Tradeify',[jour(5,-300),jour(4,120),jour(3,-420),jour(2,-160),jour(1,90)]),
    'A4':base('Topstep 50K','Topstep',[jour(1,420)]),
  }}));
  userDataCache.accounts.A1.challenge.tv={frais:1.28,trades,fraisJour:{}};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');
});
await p.waitForTimeout(1600);
const T=await p.evaluate(()=>[...document.querySelectorAll('.account-card')].filter(e=>e.offsetParent).map(e=>({n:e.dataset.name,t:e.offsetWidth+'x'+e.offsetHeight,
  carnet:e.querySelectorAll('.cpt-tv .cpt-tvc').length,code:e.querySelectorAll('.cpt-cb-b i').length,menu:!!e.querySelector('.cpt-mb'),act:(e.querySelector('.cpt-act')||{}).textContent||''})));
console.log(JSON.stringify(T));
// Toutes les cartes font 320 × 599 : le carnet (trois pastilles) prend la place du code-barres des séances.
ok(T.length===4&&T.every(c=>c.t==='320x599'),'tailles des cartes : 320×599, carnet compris');
ok(T.find(c=>c.n==='A1').carnet===3&&T.filter(c=>c.n!=='A1').every(c=>!c.carnet&&c.code>0),'carnet en trois pastilles, sinon le code-barres des séances');
ok(T.every(c=>c.menu&&/Challenge passé/.test(c.act)),'une action visible (Challenge passé) et le menu ⋯ sur chaque carte');
await p.evaluate(()=>{const c=document.querySelector('.account-card');c.scrollIntoView({block:'start'});window.scrollBy(0,-100)});
await p.waitForTimeout(1800);
await p.screenshot({path:S+'shots/cartes_'+W+'.png'});
// Survol de la courbe
const sv=await p.evaluate(()=>{const s=document.querySelector('.account-card[data-name="A2"] .cpt-sk');if(!s)return null;s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();return {x:r.left+r.width*.62,y:r.top+r.height/2}});
if(sv){await p.mouse.move(sv.x,sv.y);await p.waitForTimeout(300);await p.screenshot({path:S+'shots/cartes_survol_'+W+'.png'})}
ok(sv&&/Séance \d/.test(await p.evaluate(()=>(document.querySelector('.account-card[data-name="A2"] .cpt-sk-b')||{}).textContent||'')),'survol de la courbe : la bulle de la séance');
console.log(errs.length?errs:'NO ERRORS');
await fin();
