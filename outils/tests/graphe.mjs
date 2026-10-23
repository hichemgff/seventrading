// Le graphique de la séance : bougies (simulées ici) et trades du CSV.
import {ouvrir,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8376,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const appels=[];
// Des bougies plausibles autour des trades, à l'unité demandée.
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()); appels.push(u.search);
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a');
  const b=[];let px=21000;
  // une marche au hasard, mèches courtes (les anciennes mèches allaient de 20995 à 21045 : des barres, pas des bougies)
  let g=7;const rnd=()=>{g=(g*16807)%2147483647;return g/2147483647};let c0=21000;
  // rappelée vers 21 020 (le niveau des trades) : à toutes les unités, les lignes des trades restent dans le cadre
  for(let t=de;t<=a;t+=pas){const o=c0, c=o+(rnd()-.5)*12+(21020-o)*.2, h=Math.max(o,c)+rnd()*4, l=Math.min(o,c)-rnd()*4;b.push([t,o,h,l,c]);c0=c}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf:tf==='1m'?'1m':tf,demande:tf,bougies:b})});
});
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const hier=parisNow();hier.setDate(hier.getDate()-1);const iso=isoDay(hier);window.__iso=iso;
  const tr=(id,t0,sec,sens,qty,ent,sor,brut)=>({id,sym:'MNQZ6',qty,sens,ent,sor,brut,date:iso,t0,t1:t0,sec});
  const trades=[tr('a','15:31:02',248,'L',2,21000.25,21010.25,40),tr('b','15:42:00',480,'S',2,21030,21020,40),
    tr('c','15:58:10',300,'L',1,21015,21005,-20),tr('d','16:20:00',900,'S',3,21040,21010,180)];
  const acc={propFirm:'Apex',size:50000,phase:'challenge',state:'active',displayName:'Apex séance',
    challenge:{target:3000,days:[Object.assign(emptyDay(),{date:iso,pl:230,status:'validated',validated:true})],tv:{frais:1.3,trades,fraisJour:{}}},funded:{target:250,days:[]}};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{'ACC-01-C':acc}}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  openPhase('challenge');openAccountPage('ACC-01-C');
  jourPlis[jourCle+':0']=true;
  tvJourPlis['ACC-01-C|challenge|j0']=true;renderDays();
});
await p.waitForTimeout(1500);
const st=await p.evaluate(()=>{const el=document.querySelector('.sg');return el&&{etat:el.querySelector('.sg-etat').textContent,canvas:el.querySelectorAll('canvas').length,
  sym:el.querySelector('.sg-sym').textContent,tf:(el.querySelector('.sg-tf.on')||{}).textContent,w:el.querySelector('.sg-c').clientWidth}});
ok(st&&st.canvas>0&&st.sym==='MNQ'&&st.tf==='5m'&&st.etat==='','graphique dessiné, en 5 minutes par défaut (choix de l’utilisateur, 23 octobre 2026) : '+JSON.stringify(st));
ok(appels.length===1&&/sym=MNQ&tf=5m/.test(appels[0]),'appel des bougies en 5 min : '+appels.join(' | '));
ok(await p.evaluate(()=>sgTfDefaut(isoDay(parisNow()))==='5m'&&sgTfFin(isoDay(parisNow()))==='1m'&&sgTfDefaut('2020-01-02')==='1h'),'5 min par défaut tant que la source en a, 1 h au-delà ; la plus fine (story) reste la minute');
ok(await p.evaluate(()=>!document.querySelector('#modal-days .rp-block')&&document.querySelector('.sg-zone').clientHeight>=(innerWidth<640?420:520)),'ancien graphique retiré, graphique agrandi : '+await p.evaluate(()=>document.querySelector('.sg-zone').clientHeight)+' px');
// L'appel couvre la séance (première entrée − marge → dernière sortie + marge), en UTC
const fen=await p.evaluate(q=>{const u=new URLSearchParams(q);const e=sgUtc(__iso,'15:31:02'), x=sgUtc(__iso,'16:20:00')+900;return [+u.get('de')<=e-5400,+u.get('a')>=Math.min(Math.floor(Date.now()/1000),x+5400)-1]},appels[0]);
ok(fen[0]&&fen[1],'fenêtre de bougies autour de la séance');
ok(await p.evaluate(()=>sgDecalage(Date.parse('2026-07-01T12:00:00Z'))===7200&&sgDecalage(Date.parse('2026-01-15T12:00:00Z'))===3600),'heure de Paris : été +2 h, hiver +1 h');
ok(await p.evaluate(()=>sgRacine('MNQZ6')==='MNQ'&&sgRacine('M2KZ6')==='M2K'&&sgRacine('6EZ6')==='6E'&&sgRacine('ESH27')==='ES'),'racines des contrats');
await p.evaluate(()=>{const e=document.querySelector('.sg');e.scrollIntoView({block:'center'})});await p.waitForTimeout(400);
// Survol de la ligne d'un trade : son compte rendu, à lui seul
const mil=await p.evaluate(()=>{const g=Object.values(sgGraphes)[0];const r=g.hote.getBoundingClientRect();const ts=g.chart.timeScale();const tz=sgFuseau();
  const e=sgUtc(__iso,'15:31:02',tz),x=e+248,off=sgDecalage(e*1000);
  const P=g.pas||60,X=t=>{const d=t+off,b=Math.floor(d/P)*P;return ts.timeToCoordinate(b)+((d-b)/P-.5)*ts.options().barSpacing};
  return {x:r.left+(X(e)+X(x))/2,y:r.top+(g.serie.priceToCoordinate(21000.25)+g.serie.priceToCoordinate(21010.25))/2,vide:{x:r.left+30,y:r.top+30}}});
await p.mouse.move(mil.x,mil.y);await p.waitForTimeout(300);
const tip=await p.evaluate(()=>{const t=document.querySelector('.sg-tip');return t.classList.contains('on')?t.innerText:''});
ok(/Long 2/.test(tip)&&/Entrée 15:31:02/.test(tip)&&!/Short/.test(tip),'infobulle du trade survolé : '+tip.replace(/\n/g,' · '));
await p.screenshot({path:S+'shots/graphe_survol_'+W+'.png'});
await p.mouse.move(mil.vide.x,mil.vide.y);await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('.sg-tip').classList.contains('on')),'hors d\'une ligne : pas d\'infobulle');
await p.screenshot({path:S+'shots/graphe_'+W+'.png'});
// Au pixel : le milieu de la ligne du trade « d » (short gagnant) est vert, celui du « c » (perdant) rouge
await p.evaluate(()=>{const g=Object.values(sgGraphes)[0];const tz=sgFuseau();const e=sgUtc(__iso,'15:58:10',tz);const off=sgDecalage(e*1000);
  g.chart.timeScale().setVisibleRange({from:e+off-20*60,to:e+off+35*60})});
await p.waitForTimeout(300);
const pts=await p.evaluate(()=>{const g=Object.values(sgGraphes)[0];const r=g.hote.getBoundingClientRect();
  const s=g.chart.timeScale();const se=g.serie;const tz=sgFuseau();
  const off=sgDecalage(sgUtc(__iso,'15:31:02',tz)*1000);
  const pt=(hms,sec,pe,ps)=>{const e=sgUtc(__iso,hms,tz),x=e+sec;
    const P=g.pas||60,X=t=>{const d=t+off,b=Math.floor(d/P)*P;return s.timeToCoordinate(b)+((d-b)/P-.5)*s.options().barSpacing};
    return {x:r.left+(X(e)+X(x))/2,y:r.top+(se.priceToCoordinate(pe)+se.priceToCoordinate(ps))/2}};
  return {d:pt('16:20:00',900,21040,21010),c:pt('15:58:10',300,21015,21005)}});
const buf=await p.screenshot({clip:{x:0,y:0,width:W,height:H}});
{ const fs=await import('fs'); fs.writeFileSync(S+'shots/graphe_zoom_'+W+'.png',buf); }
const {PNG}=await import('pngjs').catch(()=>({PNG:null}));
if(PNG){const img=PNG.sync.read(buf);const px=(o)=>{let best=null;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const i=((Math.round(o.y)+dy)*img.width+Math.round(o.x)+dx)*4;const c=[img.data[i],img.data[i+1],img.data[i+2]];if(!best||Math.max(...c)>Math.max(...best))best=c}return best};
  const vd=px(pts.d), vc=px(pts.c);
  ok(vd[1]>150&&vd[0]<120,'ligne du trade gagnant verte, au bon endroit : rgb('+vd+')');
  ok(vc[0]>180&&vc[1]<120,'ligne du trade perdant rouge, au bon endroit : rgb('+vc+')');
}else console.log('pngjs absent : contrôle des pixels sauté');
// Changer d'unité
await p.click('.sg-tf:has-text("1m")');await p.waitForTimeout(800);
ok(appels.length===2&&/tf=1m/.test(appels[1])&&await p.evaluate(()=>document.querySelector('.sg-h .sg-tf.on').textContent==='1m'&&document.querySelector('.sg-fus .sg-tf.on').textContent==='Paris'),'unité 1 min au choix, fuseau Paris toujours choisi');
await p.screenshot({path:S+'shots/graphe1_'+W+'.png'});
// Re-rendu : le graphique se reconstruit sans fuite
await p.evaluate(()=>renderDays());await p.waitForTimeout(800);
ok(await p.evaluate(()=>Object.keys(sgGraphes).length===1&&document.querySelectorAll('.sg canvas').length>0),'re-rendu propre');
console.log(errs.length?errs:'NO ERRORS');
await fin();
