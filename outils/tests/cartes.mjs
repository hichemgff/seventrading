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
  carnet:e.querySelectorAll('.cpt-tv .cpt-tvc').length,code:e.querySelectorAll('.cpt-cb svg.cpt-cb-b rect').length,menu:!!e.querySelector('.cpt-mb'),act:(e.querySelector('.cpt-act')||{}).textContent||''})));
console.log(JSON.stringify(T));
// Toutes les cartes font 320 × 599 : le carnet (trois pastilles) prend la place du code-barres des séances.
ok(T.length===4&&T.every(c=>c.t==='320x599'),'tailles des cartes : 320×599, carnet compris');
ok(T.find(c=>c.n==='A1').carnet===3&&T.filter(c=>c.n!=='A1').every(c=>!c.carnet&&c.code>0),'carnet en trois pastilles, sinon le code-barres des séances');
ok(T.every(c=>c.menu&&/Challenge passé/.test(c.act)),'une action visible (Challenge passé) et le menu ⋯ sur chaque carte');
// Les choix de la barre (Grouper, Afficher, Vue) tiennent dans l'écran, ou défilent : aucun bouton coupé hors d'atteinte
const seg=await p.evaluate(()=>[...document.querySelectorAll('#acc-bar .acc-seg,#cpt-bar .cpt-grp,#cpt-bar .cpt-vue')].filter(s=>s.offsetParent).map(s=>{const r=s.getBoundingClientRect(),o=getComputedStyle(s).overflowX;
  return {t:(s.querySelector('span')||s).textContent.trim(),dans:r.right<=innerWidth+1&&r.left>=-1,coupe:s.scrollWidth>s.clientWidth+1,defile:/auto|scroll/.test(o)}}));
ok(seg.length&&seg.every(s=>s.dans&&(!s.coupe||s.defile)),'choix de la barre dans l’écran (ou qui défilent) : '+JSON.stringify(seg));
// Un P&L négatif s'écrit « -$670 / -1.34% » (le signe devant le dollar), jamais « $-670 ».
await p.waitForFunction(()=>{const e=document.querySelector('.account-card[data-name="A3"] .cpt-pl');return e&&e.textContent.trim()===cptS(Number(e.dataset.v))},null,{timeout:6000}).catch(()=>{});
const pl=await p.evaluate(()=>{const c=document.querySelector('.account-card[data-name="A3"]');return c?[(c.querySelector('.cpt-pl')||{}).textContent,(c.querySelector('.cpt-solde i')||{}).textContent].map(x=>String(x||'').trim()).join(' / '):''});
ok(/^[-−]\$670 \/ [-−]1,34 %$/.test(pl),'P&L négatif d’une carte (le signe devant le dollar) : « '+pl+' »');
// Dans la fiche et la fenêtre du graphique non plus (« $-670 », « +$-300 », « −$-0 »…)
const fi=await p.evaluate(async()=>{
  openAccountPage('A3');await new Promise(r=>setTimeout(r,500));
  // tous les montants de la fiche (feuilles de texte) : jamais « $-670 », « +$-300 », « −$-0 »
  const feuilles=sel=>[...document.querySelectorAll(sel)].filter(e=>!e.children.length).map(e=>e.textContent.trim()).filter(t=>/\$/.test(t));
  const r={fiche:feuilles('#account-page-host *'),hero:((document.querySelector('#modal-hero .cpt-pl')||{}).dataset||{}).v};
  closeAccountPage();openChartModal('A3');await new Promise(r=>setTimeout(r,500));
  r.graphe=feuilles('#chart-modal-overlay *');
  closeChartModal();return r});
ok(fi.hero==='-670'&&fi.fiche.length>5&&!fi.fiche.some(t=>/\$[-−]|[+−-][+−-]\$|NaN/.test(t)),'fiche : '+fi.fiche.filter(t=>/670/.test(t)).slice(0,6).join(' · '));
ok(fi.graphe.length>3&&!fi.graphe.some(t=>/\$[-−]|[+−-][+−-]\$/.test(t)),'fenêtre du graphique : '+fi.graphe.slice(0,12).join(' | '));
await p.evaluate(()=>{const c=document.querySelector('.account-card');c.scrollIntoView({block:'start'});window.scrollBy(0,-100)});
await p.waitForTimeout(1800);
await p.screenshot({path:S+'shots/cartes_'+W+'.png'});
// Survol de la courbe
const sv=await p.evaluate(()=>{const s=document.querySelector('.account-card[data-name="A2"] .cpt-sk');if(!s)return null;s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();return {x:r.left+r.width*.62,y:r.top+r.height/2}});
if(sv){await p.mouse.move(sv.x,sv.y);await p.waitForTimeout(300);await p.screenshot({path:S+'shots/cartes_survol_'+W+'.png'})}
ok(sv&&/Séance \d/.test(await p.evaluate(()=>(document.querySelector('.account-card[data-name="A2"] .cpt-sk-b')||{}).textContent||'')),'survol de la courbe : la bulle de la séance');
// Les repères du cumul ne se chevauchent pas (un creux de -$150 juste sous le zéro, un objectif de $3,000)
const ch=await p.evaluate(async()=>{
  const d=getUserData(),a=JSON.parse(JSON.stringify(d.accounts.A4)),j=(k,pl)=>Object.assign(emptyDay(),{date:'2026-10-0'+k,pl,status:pl>0?'validated':'failed',validated:pl>0});
  a.displayName='Creux';a.challenge.days=[j(5,-150),j(6,60)];
  d.accounts.A6=a;openChartModal('A6');await new Promise(r=>setTimeout(r,600));
  const T=[...document.querySelectorAll('#chart-modal-overlay text.ch-tick,#chart-modal-overlay text.cpd-ax')].map(t=>{const r=t.getBoundingClientRect();return {t:t.textContent,x:Math.round(r.right),y0:r.top,y1:r.bottom}});
  const sup=[];T.forEach((u,i)=>T.forEach((v,k)=>{if(k>i&&Math.abs(u.x-v.x)<4&&u.y0<v.y1-1&&v.y0<u.y1-1)sup.push(u.t+' / '+v.t)}));
  closeChartModal();delete d.accounts.A6;return {T:T.map(x=>x.t),sup}});
ok(ch.T.length>2&&!ch.sup.length,'repères du graphique sans chevauchement : '+ch.T.join(' | ')+(ch.sup.length?' — chevauchés : '+ch.sup.join(', '):''));
// Ce qu'on a saisi reste du texte (nom, firme, notes de séance, règles du compte) et la carte s'ouvre toujours
const xs=await p.evaluate(async()=>{
  const d=getUserData(), k='L\'atelier "2"', a=JSON.parse(JSON.stringify(d.accounts.A4));
  a.displayName='Atelier <i>2</i>';a.propFirm='<img src=x onerror="window.__xss=1">Maison';
  a.challenge.days[0].notes='</textarea><img src=x onerror="window.__xss=2">';
  a.rules=[{label:'<img src=x onerror="window.__xss=3">',value:'P&L<buffer',desc:'"citée"'}];
  d.accounts[k]=a;openPhase('challenge');await new Promise(r=>setTimeout(r,800));
  const c=[...document.querySelectorAll('.account-card')].find(e=>e.dataset.name===k);
  const r={carte:!!c,tete:c?(c.querySelector('.acc-header')||c.querySelector('.cpt-h')).textContent.replace(/\s+/g,' ').trim():''};
  if(c){c.click();await new Promise(r=>setTimeout(r,800))}
  r.ouvert=currentAccount===k;
  const ta=document.querySelector('#modal-days .day-card textarea');r.note=ta?ta.value:null;
  r.regle=[...document.querySelectorAll('#acc-rules-grid .acc-rule-label,#acc-rules-grid .acc-rule-value')].map(e=>e.textContent);
  r.img=document.querySelectorAll('img[src="x"]').length;r.xss=window.__xss||0;
  closeAccountPage();return r});
ok(xs.carte&&xs.ouvert&&/<i>2<\/i>/.test(xs.tete)&&/<img src=x/.test(xs.tete),'nom et firme en texte, la carte au nom spécial s’ouvre : '+xs.tete);
ok(xs.note==='</textarea><img src=x onerror="window.__xss=2">'&&xs.regle.join('|')==='<img src=x onerror="window.__xss=3">|P&L<buffer'&&!xs.img&&!xs.xss,
  'notes et règles relues en texte, aucune balise injectée : '+JSON.stringify({note:xs.note,regle:xs.regle,img:xs.img,xss:xs.xss}));
console.log(errs.length?errs:'NO ERRORS');
await fin();
