// La page de vente (vente/) : ses données et ses captures, tirées de l'appli elle-même.
// - vente/resume.json : les évaluations futures du comparateur (score Minotor, prix, promo, règles), calculées par cpf.js ;
// - vente/img/*.png : les vrais écrans, avec le trader de démonstration (Thomas, testeurs-demo.mjs).
// Lancer depuis outils/tests (les dépendances y sont) : node ../vente/extraire.mjs
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
// L'Empire est fermé en production (« Bientôt ») : les captures le montrent fermé, comme un membre le voit.
process.env.JD_EMPIRE='0';
import {ouvrir, S} from '../tests/base.mjs';
import {installerDemo} from '../tests/testeurs-demo.mjs';
const RACINE=path.resolve(S,'../..'), SORTIE=path.join(RACINE,'vente');
const seulement=process.argv[2]; // « donnees » ou « captures »

const {p,errs,fin}=await ouvrir(8460,1440,900,false);
if(seulement!=='captures'&&seulement!=='pieces'&&seulement!=='seance'){
  const d=await p.evaluate(()=>{
    const logos={}, firmes={};
    const L=cpfOffres('eval').filter(o=>cpfMarcheDe(o.f)==='futures').map(o=>{
      const f=o.f,l=o.l,s=cpfScore(o);
      if(!firmes[f.id]){firmes[f.id]={nom:f.nom,pays:f.paysNom||'',annee:f.annee||null,pop:cpfPopMot(f)[0],popN:cpfPopMot(f)[1],
        trust:f.trust&&f.trust.note?{note:f.trust.note,avis:f.trust.avis||0}:null};if(f.logo)logos[f.id]=f.logo}
      return {f:f.id,formule:o.p.nom||'',t:+l.t,prix:l.prix==null?null:+l.prix,promo:cpfPromoActive(l)?+l.promo:null,code:cpfPromoActive(l)?(l.codeCache?'':l.code||''):'',
        remise:cpfPromoActive(l)?(l.remise||''):'',activation:+l.activation||0,ddType:l.ddType||'',dd:l.dd==null?null:+l.dd,objectif:l.objectif==null?null:+l.objectif,
        constance:l.constance==null?null:+l.constance,jours:l.jours==null?null:+l.jours,dll:l.dll==null?null:+l.dll,score:s==null?null:Math.round(s*10)/10};
    }).filter(o=>o.score!=null&&o.prix!=null);
    return {releve:new Date().toISOString().slice(0,10),firmes,logos,offres:L};
  });
  // Les logos à part, en petits fichiers (la page reste légère : chacun ne se charge que s'il est montré).
  fs.mkdirSync(path.join(SORTIE,'logos'),{recursive:true});
  for(const [id,uri] of Object.entries(d.logos)){const m=uri.match(/^data:image\/(\w+);base64,(.+)$/);if(!m)continue;
    const ext=m[1]==='jpeg'?'jpg':m[1].replace('svg+xml','svg');fs.writeFileSync(path.join(SORTIE,'logos',id+'.'+ext),Buffer.from(m[2],'base64'));d.firmes[id].logo='logos/'+id+'.'+ext}
  delete d.logos;
  fs.writeFileSync(path.join(SORTIE,'resume.json'),JSON.stringify(d));
  console.log('offres',d.offres.length,'firmes',Object.keys(d.firmes).length);
}
if(seulement!=='donnees'&&seulement!=='pieces'&&seulement!=='seance'){
  await installerDemo(p);
  await p.evaluate(()=>{const o=document.getElementById('login-overlay');if(o)o.style.display='none';const b=document.getElementById('boot-overlay');if(b)b.style.display='none'});
  const vues=[['accueil','home'],['comptes','dashboard'],['stats','stats'],['compta','compta-global'],['commu','commu'],['discipline','risk'],['comparateur','comparateur'],['objectifs','goals'],['coffre','payout']];
  for(const [nom,v] of vues){
    await p.evaluate(v=>{window.scrollTo(0,0);switchView(v);if(v==='dashboard'&&typeof openPhase==='function')openPhase('challenge')},v);await p.waitForTimeout(2200);
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
    await p.screenshot({path:path.join(SORTIE,'img',nom+'.png')});console.log('capture',nom);
  }
  // Les écrans de plus (pages produit détaillées) : Ma stratégie, Learning, le calendrier du mois dernier, la Communauté par rubrique.
  const plus=[['strategie',()=>{if(typeof eqOuvrir==='function')eqOuvrir()},()=>{if(typeof eqFermer==='function')eqFermer()}],
    ['learning',()=>switchView('learning')],
    ['calendrier',()=>{switchView('calendar');const t=parisNow();t.setDate(1);t.setMonth(t.getMonth()-1);kalAllerMois(isoDay(t).slice(0,7))}],
    ['commu-classement',()=>{switchView('commu');socOnglet('classement')}],
    ['commu-explorer',()=>{switchView('commu');socOnglet('explorer')}],
    ['commu-pass',()=>{switchView('commu');socOnglet('pass')}]];
  for(const [nom,ouvre,ferme] of plus){
    try{await p.evaluate(ouvre);await p.waitForTimeout(2600);await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
      await p.screenshot({path:path.join(SORTIE,'img',nom+'.png')});console.log('capture',nom);if(ferme)await p.evaluate(ferme)}catch(e){console.log(nom,e.message.slice(0,120))}
  }
  try{await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(4000);await p.screenshot({path:path.join(SORTIE,'img','trading.png')});console.log('capture trading')}catch(e){console.log('trading',e.message)}
  // Au téléphone : l'accueil, les comptes, la Communauté (pour le cadre de téléphone des pages produit)
  try{await p.evaluate(()=>{const o=document.getElementById('mt-ov')||document.querySelector('.mt-ov');if(typeof mtFermer==='function')mtFermer()})}catch(e){}
  // L'écran utile de l'iPhone 18 Pro : 402 × 874 points, moins la barre d'état (54) et la barre d'accueil (34).
  await p.setViewportSize({width:402,height:786});await p.waitForTimeout(800);
  for(const [nom,v] of [['tel-accueil','home'],['tel-comptes','dashboard'],['tel-commu','commu']]){
    await p.evaluate(v=>{window.scrollTo(0,0);switchView(v);if(v==='dashboard'&&typeof openPhase==='function')openPhase('challenge')},v);await p.waitForTimeout(2000);
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(300);
    await p.screenshot({path:path.join(SORTIE,'img',nom+'.png')});console.log('capture',nom);
  }
  // En WebP, 1440 px de large : la page de vente reste légère.
  for(const f of fs.readdirSync(path.join(SORTIE,'img')).filter(f=>f.endsWith('.png'))){
    const src=path.join(SORTIE,'img',f);execFileSync('convert',[src,'-quality','82',src.replace(/\.png$/,'.webp')]);fs.unlinkSync(src)}
}
// Les pièces : de vrais morceaux de l'appli, chacun seul, sur fond transparent, en double définition (vente/img/piece-*.webp).
// Les pages de vente les montrent à la place d'instruments refaits à la main : c'est le design de l'appli, tel quel.
// JD_DPR=2 node ../vente/extraire.mjs pieces   (JD_DPR : la double définition, lue par base.mjs)
if(seulement==='pieces'){
  await installerDemo(p);
  await p.evaluate(()=>{for(const id of ['login-overlay','boot-overlay']){const o=document.getElementById(id);if(o)o.style.display='none'}});
  // Le calendrier des annonces de la semaine qui vient (heure de Paris), pour le chrono du Mode Trading
  const lundi=await p.evaluate(()=>{const t=parisNow();const k=t.getDay();t.setDate(t.getDate()+(k===6?2:k===0?1:0));return isoDay(t)}); // aujourd'hui, ou lundi le week-end
  const jour=(k,h)=>{const d=new Date(lundi+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return Date.parse(d.toISOString().slice(0,10)+'T'+h+':00Z')};
  const evt=(titre,ts,impact,prevu='',prec='')=>({id:'v'+ts+titre,titre,pays:'USD',ts,impact,prevu,prec});
  const agenda={t:Date.now(),evts:[evt('ISM Manufacturing PMI',jour(0,'15:00'),'High','49.5','49.1'),evt('JOLTS Job Openings',jour(1,'15:00'),'Medium','7.20M','7.23M'),
    evt('ADP Non-Farm Employment Change',jour(2,'13:15'),'High','110K','89K'),evt('ISM Services PMI',jour(2,'15:00'),'High','51.0','50.8'),
    evt('Unemployment Claims',jour(3,'13:30'),'Medium','221K','218K'),evt('Non-Farm Employment Change',jour(4,'13:30'),'High','120K','142K'),
    evt('Unemployment Rate',jour(4,'13:30'),'High','4.3%','4.3%')],faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]};
  await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(agenda)}));
  const vues=[];
  const piece=async(n,sel,i=0)=>{try{
    const ok=await p.evaluate(([sel,i])=>{const e=document.querySelectorAll(sel)[i];if(!e)return false;e.scrollIntoView({block:'center'});
      document.querySelectorAll('[data-piece-voile]').forEach(x=>{x.style.visibility='';x.removeAttribute('data-piece-voile')});
      document.querySelectorAll('[data-piece-fond]').forEach(x=>{x.style.background='';x.style.backdropFilter='';x.removeAttribute('data-piece-fond')});
      for(let a=e.parentElement;a;a=a.parentElement){a.setAttribute('data-piece-fond','');a.style.setProperty('background','transparent','important');a.style.setProperty('backdrop-filter','none','important')}
      // Ce qui pourrait se voir derrière (le menu, la vue sous une fenêtre, les calques) : tout ce qui n'est ni la pièce ni l'un de
      // ses ancêtres est masqué le temps de la vue, comme les ::before / ::after des ancêtres.
      for(let a=e;a&&a!==document.documentElement;a=a.parentElement)for(const x of a.parentElement.children)if(x!==a){x.setAttribute('data-piece-voile','');x.style.visibility='hidden'}
      if(!document.getElementById('piece-css')){const st=document.createElement('style');st.id='piece-css';st.textContent='[data-piece-fond]::before,[data-piece-fond]::after{display:none!important}';document.head.appendChild(st)}
      return true},[sel,i]);
    if(!ok){console.log('pièce absente',n);return}
    await p.waitForTimeout(1000);const f=path.join(SORTIE,'img','piece-'+n+'.png');
    const r=await p.evaluate(([sel,i])=>{const b=document.querySelectorAll(sel)[i].getBoundingClientRect();return {x:b.left,y:b.top,width:b.width,height:b.height}},[sel,i]);
    await p.screenshot({path:f,omitBackground:true,clip:r,animations:'disabled'});vues.push(f);console.log('pièce',n)}catch(x){console.log('pièce',n,x.message.slice(0,90))}};
  // Mes comptes : les deux vraies cartes de l'écran d'accès (cptCarteHTML), posées dans le cadre des cartes
  await p.evaluate(()=>{switchView('dashboard');openPhase('challenge')});await p.waitForTimeout(2200);
  const nb=await p.evaluate(()=>{const z=[...document.querySelectorAll('.view.active .acc-cards')].find(x=>x.offsetWidth>0);if(typeof auCartes==='function')auCartes();const h=document.getElementById('au-v-cartes');
    const c=document.createElement('div');c.className='acc-cards';c.id='piece-cartes';c.innerHTML=[...h.querySelectorAll('.account-card')].map(x=>x.outerHTML).join('');
    z.parentElement.insertBefore(c,z);return c.childElementCount});
  console.log('cartes',nb);await p.waitForTimeout(1500);
  await piece('carte-challenge','#piece-cartes .account-card',0);await piece('carte-finance','#piece-cartes .account-card',1);
  const V=[['stats',[['stats','.st2-s-g'],['stats-salle','.st2-salle']]],['compta-global',[['bilan','.cp-bilan']]],
    ['risk',[['discipline','.dsc-salle']]],['goals',[['objectifs','.obj-salle']]],['commu',[['post','.cm-post.a-media'],['payouts','.cm-rs.cm-top']]],['learning',[['learning','.lrn-pcc']]]];
  for(const [v,L] of V){await p.evaluate(v=>{scrollTo(0,0);switchView(v)},v);await p.waitForTimeout(2400);for(const [n,s,i] of L){if(n==='stats')await p.evaluate(()=>document.querySelectorAll('.st2-s-mot').forEach(x=>x.style.display='none'));await piece(n,s,i||0)}}
  await p.evaluate(()=>eqOuvrir());await p.waitForTimeout(2500);await piece('strategie','.eq-hv');await p.evaluate(()=>eqFermer());await p.waitForTimeout(800);
  await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(4500);await piece('chrono','.mt-b.mt-b-chrono');
  for(const f of vues){execFileSync('convert',[f,'-quality','88','-define','webp:alpha-quality=100',f.replace(/\.png$/,'.webp')]);fs.unlinkSync(f)}
}
// La séance : le Mode Trading un jeudi de séance (15:25 à Paris), avec des données de démonstration — les cours, le fil Minotor, la carte
// thermique du Nasdaq 100 (le relevé réel de mt-biblio.json), le calendrier de la journée — au lieu des sources absentes du serveur des
// tests (« Source indisponible ») et du week-end (« Marché fermé »). Écrit vente/img/trading.webp et piece-chrono.webp.
// JD_DPR=2 node ../vente/extraire.mjs seance
if(seulement==='seance'){
  const {createRequire}=await import('module');const require=createRequire(import.meta.url);
  const T0=Date.parse('2026-11-05T14:25:00Z');
  const evt=(titre,iso,impact,prevu='',prec='')=>({id:'s'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
  const agenda={t:T0,evts:[evt('Unemployment Claims','2026-11-05T13:30:00Z','Medium','221K','218K'),evt('ISM Services PMI','2026-11-05T15:00:00Z','High','51.0','50.8'),
    evt('Non-Farm Employment Change','2026-11-06T13:30:00Z','High','120K','142K'),evt('Unemployment Rate','2026-11-06T13:30:00Z','High','4.3%','4.3%')],
    faibles:[evt('Natural Gas Storage','2026-11-05T15:30:00Z','Low','48B','52B')],sem:[{de:'2026-11-02',a:'2026-11-08'}]};
  const titres=[[T0-41*60e3,'US stocks open higher as tech leads gains'],[T0-33*60e3,'US initial jobless claims 219K vs 221K expected'],
    [T0-24*60e3,'Treasury yields edge lower ahead of ISM services data'],[T0-15*60e3,'Oil slips as US inventories build for a second week'],
    [T0-7*60e3,'Nasdaq 100 futures extend gains, up 0.6% on the day'],[T0-2*60e3,'Fed officials signal patience on further rate moves']];
  const fil={t:T0,rg:true,titres:titres.map(([d,t],i)=>({id:'v'+i,t,d,l:''})).sort((a,b)=>b.d-a.d)};
  const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)+Math.sin(i)*(b-a)*.15).toFixed(2));
  const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:sp(pc,p)});
  const cotes={t:T0,cotes:{NQ:cote(25412,25260),ES:cote(6872.5,6851.25),YM:cote(47120,47010),RTY:cote(2511.4,2498.2),VIX:cote(16.2,16.9),VXN:cote(21.1,21.9),
    DXY:cote(99.42,99.6),US10Y:cote(4.081,4.112),GC:cote(4002.5,3988),CL:cote(60.2,61.05),BTC:cote(101704,100950),
    NVDA:cote(201.1,197.4),AAPL:cote(271.3,269.8),MSFT:cote(511.2,508.4),AMZN:cote(249.9,246.1),META:cote(625.2,619.9),GOOGL:cote(284.7,281.2),AVGO:cote(352.4,341.7),TSLA:cote(446.8,452.3)}};
  const ndx=Object.assign({t:T0},require('../../api/marche.js').ndxLire(JSON.parse(fs.readFileSync(path.join(RACINE,'outils/tests/mt-biblio.json'),'utf8')).ndx));
  await p.route(/\/api\/(fil|agenda|marche|taux)/,r=>{const u=new URL(r.request().url()),q=u.searchParams.get('q');
    const body=/\/api\/fil/.test(u.pathname)?fil:/\/api\/agenda/.test(u.pathname)?agenda:/\/api\/taux/.test(u.pathname)?{t:T0}:q==='ndx'?ndx:q==='niveaux'?{t:T0,niveaux:{}}:q==='resultats'?{t:T0,resultats:[]}:q==='direct'?{t:T0}:cotes;
    r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)})});
  await installerDemo(p);
  await p.evaluate(()=>{for(const id of ['login-overlay','boot-overlay']){const o=document.getElementById(id);if(o)o.style.display='none'}});
  await p.clock.install({time:T0});
  await p.evaluate(()=>{scrollTo(0,0);switchView('home')});await p.waitForTimeout(1500);
  await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(6000);
  await p.screenshot({path:path.join(SORTIE,'img','trading.png')});console.log('capture trading (séance)');
  const r=await p.evaluate(()=>{const e=document.querySelector('.mt-b.mt-b-chrono');if(!e)return null;
    for(let a=e.parentElement;a;a=a.parentElement){a.style.setProperty('background','transparent','important');a.style.setProperty('backdrop-filter','none','important')}
    for(let a=e;a&&a!==document.documentElement;a=a.parentElement)for(const x of a.parentElement.children)if(x!==a)x.style.visibility='hidden';
    const b=e.getBoundingClientRect();return {x:b.left,y:b.top,width:b.width,height:b.height}});
  if(r){await p.waitForTimeout(800);await p.screenshot({path:path.join(SORTIE,'img','piece-chrono.png'),omitBackground:true,clip:r});console.log('pièce chrono (séance)')}
  for(const n of ['trading','piece-chrono']){const f=path.join(SORTIE,'img',n+'.png');if(!fs.existsSync(f))continue;
    execFileSync('convert',[f].concat(n==='trading'?['-resize','1440x']:[],['-quality',n==='trading'?'82':'88','-define','webp:alpha-quality=100',f.replace(/\.png$/,'.webp')]));fs.unlinkSync(f)}
}
console.log('erreurs',errs.length,errs.slice(0,3).join(' | '));
await fin();
