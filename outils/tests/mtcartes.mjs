// La carte thermique du Mode Trading et ses marchés (demande de l'utilisateur, 31 octobre 2026 : « ajouter les logos sur les cartes
// thermiques, que ce soit le Nasdaq, le Kospi et autre ») : le sélecteur (Nasdaq 100 · S&P 500 · Dow Jones · Kospi · Nikkei 225 ·
// DAX · CAC 40 ; souris, clavier, le réglage gardé), les cartes des autres marchés — api/marche q=carte tournée ici pour de vrai
// sur des cours simulés à la forme du « spark » de Yahoo (mtdonnees.mjs) —, leurs étiquettes, leurs secteurs, leur monnaie dans la
// bulle, leurs logos, la séance de chaque place à l'heure de Paris (ouverte, en pause à midi à Tokyo, fermée, jour férié), une
// source muette qui ne casse rien, seul le marché montré relu chaque minute ; rien de natif, aucun title, rien ne déborde.
//   node mtcartes.mjs [1440 900]     (et 390 844 ; JD_CLAIR=1 en clair)
import {ouvrir,empireGros,S} from './base.mjs';
import {apiMarche,marcheMod,pngPlein} from './mtdonnees.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600,clair=process.env.JD_CLAIR==='1',tag=(clair?'clair_':'')+W;
let nOk=0,nKo=0;const ok=(c,m)=>{if(c)nOk++;else nKo++;console.log((c?'OK   ':'ÉCHEC ')+m)};
const {p,errs,fin}=await ouvrir(8543,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
// Mercredi 14 octobre 2026, 05:15 à Paris : Séoul en séance (12:15), Tokyo à la pause de midi, Francfort et Paris avant
// l'ouverture, New York fermé depuis la veille.
const T0=Date.parse('2026-10-14T03:15:00Z');
const M=marcheMod();
const ndx=Object.assign({t:T0},M.ndxLire(JSON.parse(fs.readFileSync(new URL('./mt-biblio.json',import.meta.url),'utf8')).ndx));
// Yahoo simulé : un cours et une clôture d'avant pour chaque symbole (reproductibles), la séance régulière du jour de sa place.
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const cours=s=>{const h=hash(s),p=+(20+h%900+((h>>7)%100)/100).toFixed(2),pct=((h>>4)%500-250)/100;return {p,pc:+(p/(1+pct/100)).toFixed(4)}};
const REG={kospi:['2026-10-14T00:00:00Z','2026-10-14T06:30:00Z'],nikkei:['2026-10-14T00:00:00Z','2026-10-14T06:30:00Z'],dax:['2026-10-14T07:00:00Z','2026-10-14T15:30:00Z'],
  cac:['2026-10-14T07:00:00Z','2026-10-14T15:30:00Z'],sp500:['2026-10-13T13:30:00Z','2026-10-13T20:00:00Z'],dow:['2026-10-13T13:30:00Z','2026-10-13T20:00:00Z']};
const CARTES={};
for(const k of Object.keys(M.MARCHES)){
  const reg={start:Date.parse(REG[k][0])/1000,end:Date.parse(REG[k][1])/1000};
  M._remettre();
  const r=await apiMarche({q:'carte',m:k},u=>{const sp=/spark\?symbols=([^&]+)/.exec(u);if(!sp)return {status:404,corps:''};
    return {status:200,corps:{spark:{result:decodeURIComponent(sp[1]).split(',').map(s=>{const c=cours(s);
      return {symbol:s,response:[{meta:{regularMarketPrice:c.p,chartPreviousClose:c.pc,regularMarketTime:Math.floor(T0/1000)-60,currentTradingPeriod:{regular:reg}},timestamp:[1,2],indicators:{quote:[{close:[c.pc,c.p]}]}}]}}),error:null}}}});
  CARTES[k]=r.corps;
}
ok(Object.keys(CARTES).every(k=>CARTES[k]&&CARTES[k].rows&&CARTES[k].rows.length===M.MARCHES[k].max),'api/marche q=carte, sur des cours à la forme du « spark » : '+Object.keys(CARTES).map(k=>k+' '+(CARTES[k].rows||[]).length).join(', '));
// Les routes : le Nasdaq 100 du relevé, les autres marchés (un jour férié possible à Séoul, une panne possible), les logos
// (un PNG pour chaque symbole, sauf deux : le monogramme). Les demandes sont comptées.
const dem={},logosDem={};let ferieKospi=false,panne=new Set(),gate=null;
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro|explique)/,async r=>{
  const u=new URL(r.request().url()),q=u.searchParams.get('q'),f=u.pathname.split('/').pop();
  const json=(b,st)=>r.fulfill({status:st||200,contentType:'application/json',body:JSON.stringify(b)});
  if(f==='marche'&&q==='logo'){const s=u.searchParams.get('s');logosDem[s]=(logosDem[s]||0)+1;
    if(s==='SPCX'||s==='000270.KS')return json({erreur:'Logo introuvable'},404);
    return r.fulfill({status:200,contentType:'image/png',headers:{'cache-control':'public, max-age=604800'},body:pngPlein(64,64,[hash(s)%200,90,160])})}
  if(f==='marche'&&(q==='ndx'||q==='carte')){const k=q==='ndx'?'ndx':u.searchParams.get('m');dem[k]=(dem[k]||0)+1;
    if(gate&&gate.k===k)await gate.p;
    if(panne.has(k))return json({erreur:'Source indisponible'},502);
    if(k==='ndx')return json(ndx);
    const c=JSON.parse(JSON.stringify(CARTES[k]));c.t=T0+60000;   // l'heure de la page (son horloge simulée), pas celle de Node
    // Un jour férié à Séoul : la séance du moment, pour la source, est celle de la veille.
    if(k==='kospi'&&ferieKospi)c.reg={d:Date.parse('2026-10-13T00:00:00Z'),f:Date.parse('2026-10-13T06:30:00Z')};
    return json(c)}
  if(f==='fil')return json({t:T0,titres:[]});
  if(f==='agenda')return json({t:T0,evts:[],faibles:[],sem:[]});
  if(f==='marche')return json(q==='niveaux'?{t:T0,niveaux:{}}:q==='resultats'?{t:T0,resultats:[]}:q==='direct'?{t:T0}:{t:T0,cotes:{}});
  return json({erreur:'x'},502);
});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};localStorage.removeItem('jd-mt')});
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(600);
await p.evaluate(()=>mtOuvrir());await p.waitForTimeout(500);await p.clock.runFor(1500);await p.waitForTimeout(300);
await p.evaluate(()=>{try{MTA.bulles.vis.slice().forEach(b=>mtBulleFermer(b.id));MTA.bulles.file=[];MTA.flash.file=[];if(MTA.flash.cur)mtFlashFermer(true,true)}catch(e){}});await p.clock.runFor(900);
const voir=()=>p.evaluate(()=>{const e=document.getElementById('mt-b-carte');const m=document.getElementById('mt');m.scrollTop+=e.getBoundingClientRect().top-70});
const tic=async ms=>{await p.clock.runFor(ms||300);await p.waitForTimeout(120)};
const lire=()=>p.evaluate(()=>{const b=document.getElementById('mt-b-carte');if(!b)return null;const q=s=>b.querySelector(s),rail=q('.mt-hm-mk'),R=[...b.querySelectorAll('.mt-hm-mk button')];
  const T=[...b.querySelectorAll('.mt-hm-t')];
  return {titre:q('.mt-b-h h3').textContent,aria:b.getAttribute('aria-label'),rail:rail&&{role:rail.getAttribute('role'),lbl:rail.getAttribute('aria-label'),
      b:R.map(x=>({k:x.dataset.mk,on:x.getAttribute('aria-checked'),ti:x.tabIndex,lbl:x.getAttribute('aria-label'),txt:x.innerText.trim(),role:x.getAttribute('role')}))},
    n:T.length,et:T.map(t=>({s:t.dataset.s,txt:t.innerText.replace(/\s+/g,' ').trim(),lg:!!t.querySelector('.mt-hm-lgo')})),secteurs:[...b.querySelectorAll('.mt-hm-h')].map(x=>x.getAttribute('aria-label').split(' :')[0]),
    st:(q('.mt-hm-st')||{}).textContent||'',stTip:(q('.mt-hm-st')||{dataset:{}}).dataset.tip||'',se:(q('.mt-hm-se')||{}).textContent||'',src:(q('.mt-hm-sl')||{}).textContent||'',
    vide:(q('.mt-vide')||{}).innerText||'',att:!!q('.mt-carte-att'),carteLbl:(q('.mt-hm')||{getAttribute:()=>''}).getAttribute('aria-label'),
    ouvert:!!q('.mt-carte.ouvert'),ae:document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.mf||'',pref:(JSON.parse(localStorage.getItem('jd-mt')||'{}')||{}).carteM||null,
    titres:b.querySelectorAll('[title]').length,natifs:b.querySelectorAll('select,input[type=checkbox],input[type=radio]').length,
    ext:(b.innerHTML.match(/tradingview|financialjuice|forex ?factory|financialmodelingprep|parqet|logo\.dev|favicons|yahoo/ig)||[]).length}});
const choisir=async k=>{await p.evaluate(k=>document.querySelector('#mt-b-carte [data-mk="'+k+'"]').click(),k);await tic(300)};
const attendreCarte=n=>p.waitForFunction(n=>document.querySelectorAll('#mt-b-carte .mt-hm-t').length>=n,n,{timeout:8000}).catch(()=>{});
const cap=async nom=>{await voir();await p.waitForTimeout(150);await tic(500);const c=await p.evaluate(()=>{const R=document.getElementById('mt-b-carte').getBoundingClientRect();return {x:R.x,y:Math.max(0,R.y),width:R.width,height:Math.min(R.height,innerHeight-Math.max(0,R.y))}});
  await p.screenshot({path:S+'shots/mtc_'+nom+'_'+tag+'.png',clip:c})};

// ── Par défaut : le Nasdaq 100, le sélecteur en tête de la carte ──
await voir();await attendreCarte(90);await tic(300);
let L=await lire();
ok(L&&L.titre==='La carte thermique du Nasdaq 100'&&L.aria==='La carte thermique du Nasdaq 100'&&L.n===100,'par défaut, la carte du Nasdaq 100 (« '+(L&&L.titre)+' », '+(L&&L.n)+' valeurs)');
ok(L&&L.rail&&L.rail.role==='radiogroup'&&L.rail.lbl==='Le marché de la carte'&&L.rail.b.length===7&&L.rail.b.map(x=>x.lbl).join(',')==='Nasdaq 100,S&P 500,Dow Jones,Kospi,Nikkei 225,DAX,CAC 40'
  &&L.rail.b.every(x=>x.role==='radio')&&L.rail.b.filter(x=>x.on==='true').map(x=>x.k).join()==='ndx'&&L.rail.b.filter(x=>x.ti===0).length===1,
  'en tête, le sélecteur des marchés : un groupe de sept boutons radio (« '+(L&&L.rail&&L.rail.b.map(x=>x.txt).join(' · '))+' »), le Nasdaq 100 choisi, un seul arrêt de Tab');
ok(L&&L.st==='Fermé'&&L.se==='Séance de New York fermée · rouvre à 15:30'&&/couleur = variation de la dernière séance/.test(L.src)&&/heure de Paris/.test(L.stTip)&&/Séance de New York fermée/.test(L.carteLbl),
  'la séance de New York à l’heure de Paris : « '+(L&&L.st)+' » en tête, « '+(L&&L.se)+' » en légende, la couleur dit la dernière séance');
await cap('ndx');

// ── Le Kospi : la carte arrive, puis ses quarante plus grosses valeurs ──
let ouvre;gate={k:'kospi',p:new Promise(r=>{ouvre=r})};
await choisir('kospi');
L=await lire();
ok(L.titre==='La carte thermique du Kospi'&&L.rail.b.find(x=>x.k==='kospi').on==='true'&&L.rail.b.find(x=>x.k==='ndx').on==='false'&&L.pref==='kospi'&&L.att&&/La carte arrive/.test(L.vide)&&/quarante plus grosses valeurs du Kospi/.test(L.vide),
  'un clic sur « Kospi » : le titre suit (« '+L.titre+' »), le choix est gardé (jd-mt), la carte arrive (« '+L.vide.replace(/\s+/g,' ')+' »)');
ouvre();gate=null;await tic(400);await attendreCarte(40);await tic(300);
L=await lire();
const SAM=L.et.find(x=>x.s==='005930.KS');
ok(L.n===40&&SAM&&/^Samsung [+−]\d+,\d\d%$/.test(SAM.txt)&&L.secteurs.includes('Technologie électronique')&&L.secteurs.includes('Finance')&&!L.et.some(x=>/\.KS/.test(x.txt)),
  'ses quarante plus grosses valeurs, rangées par secteur, chaque case à son nom court (« '+(SAM&&SAM.txt)+' » plutôt que 005930.KS)');
ok(L.st==='En séance'&&L.se==='Séance de Séoul ouverte · ferme à 08:30'&&/couleur = variation du jour/.test(L.src)&&/La carte du Kospi, par secteur\. 40 valeurs/.test(L.carteLbl),'Séoul en séance à 12:15 : « '+L.st+' », « '+L.se+' » (heure de Paris)');
await p.waitForFunction(()=>{const I=[...document.querySelectorAll('#mt-b-carte .mt-hm-t .mt-hm-lgo')];return I.length>5&&I.every(i=>i.complete)},null,{timeout:6000}).catch(()=>{});await tic(400);
const LG=await p.evaluate(()=>[...document.querySelectorAll('#mt-b-carte .mt-hm-t .mt-hm-lgo')].map(i=>({s:i.closest('.mt-hm-t').dataset.s,src:i.getAttribute('src'),ok:i.classList.contains('ok'),mono:i.classList.contains('mono'),alt:i.getAttribute('alt')})));
ok(LG.length>=8&&LG.filter(x=>!x.mono).every(x=>x.src==='/api/marche?q=logo&s='+x.s+'&v=1'&&x.ok&&x.alt==='')&&LG.find(x=>x.s==='005930.KS'&&!x.mono)&&(!LG.find(x=>x.s==='000270.KS')||LG.find(x=>x.s==='000270.KS').mono),
  'les logos des valeurs de Séoul, servis par Minotor (« /api/marche?q=logo&s=005930.KS&v=1 »), '+LG.length+' cases ; Kia, sans logo, en monogramme');
// La bulle : le prix en wons, la capitalisation approchée en milliards de wons.
const hc=await p.evaluate(()=>{const e=document.querySelector('#mt-b-carte .mt-hm-t[data-s="005930.KS"]');const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+Math.min(r.height/3,30)}});
if(!mobile){await p.mouse.move(hc.x,hc.y);await tic(300)}else{await p.evaluate(()=>{const z=MT.carteZ;mtHmBulle(z,mtHmVal('005930.KS'))});await tic(200)}
const bu=await p.evaluate(()=>{const b=document.querySelector('#mt-b-carte .mt-hm-b');return {on:b.classList.contains('on'),txt:b.innerText.replace(/\s+/g,' ').trim(),lgo:!!b.querySelector('.mt-hm-lgo')}});
ok(bu.on&&bu.lgo&&/^Samsung Samsung Electronics Variation [+−]\d+,\d\d% Prix [\d  ]+ ₩ Capitalisation ≈ [\d  ]+ Md₩$/.test(bu.txt),'la bulle : le logo, « '+bu.txt+' »');
await cap('kospi');
await p.mouse.move(2,2);

// ── Tokyo à midi, Francfort avant l'ouverture, le S&P 500 ──
await choisir('nikkei');await attendreCarte(40);await tic(300);
L=await lire();
ok(L.titre==='La carte thermique du Nikkei 225'&&L.n===40&&L.st==='En pause'&&L.se==='Séance de Tokyo en pause · reprend à 05:30'&&L.et.some(x=>/^Toyota /.test(x.txt)),'Tokyo à la pause de midi : « '+L.st+' », « '+L.se+' » ; Toyota à son nom');
await choisir('dax');await attendreCarte(40);await tic(300);
L=await lire();
ok(L.titre==='La carte thermique du DAX'&&L.n===40&&L.st==='Fermé'&&L.se==='Séance de Francfort fermée · ouvre à 09:00'&&/variation de la dernière séance/.test(L.src)&&L.et.some(x=>/^SAP /.test(x.txt)),
  'Francfort avant l’ouverture : « '+L.se+' » ; les valeurs à leur symbole (SAP, pas SAP.DE)');
await choisir('sp500');await attendreCarte(80);await tic(300);
L=await lire();
ok(L.titre==='La carte thermique du S&P 500'&&L.n===80&&L.et.some(x=>/^GOOGL /.test(x.txt)||x.s==='GOOGL')&&!L.et.some(x=>x.s==='GOOG')&&L.se==='Séance de New York fermée · rouvre à 15:30','le S&P 500 : ses 80 plus grosses valeurs, Alphabet une fois');
await cap('sp500');
// Un secteur ouvert, puis un autre marché : la carte repart de zéro (tous les secteurs).
await p.evaluate(()=>{const h=document.querySelector('#mt-b-carte .mt-hm-h');if(h)h.click()});await tic(200);
const ouv=(await lire()).ouvert;
await choisir('cac');await attendreCarte(40);await tic(300);
L=await lire();
ok(ouv&&!L.ouvert&&L.titre==='La carte thermique du CAC 40'&&L.n===40&&L.et.some(x=>/^MC /.test(x.txt)||x.s==='MC.PA'),'un secteur ouvert, puis le CAC 40 : la carte repart de tous ses secteurs');
await cap('cac');

// ── Au clavier : ← → Début Fin choisissent, le focus suit ──
await p.evaluate(()=>document.querySelector('#mt-b-carte .mt-hm-mk button.on').focus());
await p.keyboard.press('ArrowLeft');await tic(300);
let K1=await lire();
await p.keyboard.press('Home');await tic(300);
let K2=await lire();
await p.keyboard.press('End');await tic(300);
let K3=await lire();
ok(K1.rail.b.find(x=>x.on==='true').k==='dax'&&K1.ae==='hm-mk-dax'&&K2.rail.b.find(x=>x.on==='true').k==='ndx'&&K2.ae==='hm-mk-ndx'&&K2.titre==='La carte thermique du Nasdaq 100'
  &&K3.rail.b.find(x=>x.on==='true').k==='cac'&&K3.ae==='hm-mk-cac'&&K3.rail.b.filter(x=>x.ti===0).length===1,
  'au clavier : ← le DAX, Début le Nasdaq 100, Fin le CAC 40 ; le focus suit, un seul arrêt de Tab');

// ── Seul le marché montré est relu, chaque minute ──
const d0={...dem};await p.clock.runFor(61000);await p.waitForTimeout(300);
ok((dem.cac||0)>(d0.cac||0)&&(dem.ndx||0)===(d0.ndx||0)&&(dem.kospi||0)===(d0.kospi||0),'une minute plus tard, seul le CAC 40 est relu ('+JSON.stringify({avant:d0,apres:dem})+')');

// ── Une source muette : la carte le dit, le sélecteur reste ──
panne.add('dow');
await choisir('dow');await tic(500);
L=await lire();
ok(/Carte du Dow Jones indisponible pour l’instant/.test(L.vide)&&/Les cours du Dow Jones ne répondent pas/.test(L.vide)&&L.rail&&L.rail.b.length===7,'le Dow Jones muet : « '+L.vide.replace(/\s+/g,' ')+' » ; le sélecteur reste');
await choisir('ndx');await tic(300);
L=await lire();
ok(L.n===100&&L.titre==='La carte thermique du Nasdaq 100','retour au Nasdaq 100 : la carte revient aussitôt (gardée)');
panne.delete('dow');

// ── Un jour férié à Séoul, puis le réglage gardé à la réouverture ──
ferieKospi=true;await p.clock.runFor(1000);
await choisir('kospi');await p.evaluate(()=>{MT.hmM.kospi.t=0;return mtNdx()});await tic(400);await attendreCarte(40);
L=await lire();
ok(L.st==='Fermé'&&/^Séance de Séoul fermée aujourd’hui \(jour férié\) · rouvre demain à 02:00$/.test(L.se),'un jour férié à Séoul (la source n’a pas la séance du jour) : « '+L.se+' »');
ferieKospi=false;
await p.evaluate(()=>mtFermer());await tic(500);
await p.evaluate(()=>{MT.pref=null;mtOuvrir()});await tic(1500);await voir();await attendreCarte(40);await tic(300);
L=await lire();
ok(L.titre==='La carte thermique du Kospi'&&L.rail.b.find(x=>x.k==='kospi').on==='true'&&L.n===40,'la salle rouverte : le Kospi, gardé dans les réglages');

// ── Rien de natif, aucun title, aucune source nommée, rien ne déborde ; au doigt, des cibles de 40 px ──
const G=await p.evaluate(()=>{const b=document.getElementById('mt-b-carte'),B=b.getBoundingClientRect(),w=b.querySelector('.mt-hm-mk-w'),on=w.querySelector('button.on').getBoundingClientRect(),W=w.getBoundingClientRect();
  const hors=[...b.querySelectorAll('*')].filter(e=>{if(e.closest('.mt-hm-mk-w'))return false;const r=e.getBoundingClientRect();return r.width&&(r.right>B.right+1||r.left<B.left-1)}).map(e=>e.className);
  const cib=[...w.querySelectorAll('button')].map(x=>x.getBoundingClientRect()).map(r=>Math.min(r.width,r.height));
  return {hors:hors.slice(0,4),wDans:W.left>=B.left-1&&W.right<=B.right+1,onVu:on.left>=W.left-1&&on.right<=W.right+1,cib:Math.round(Math.min(...cib)),defile:w.scrollWidth>w.clientWidth+1}});
L=await lire();
ok(!L.titres&&!L.natifs&&!L.ext&&!natives.length,'rien de natif, aucun title, aucune source nommée dans la carte');
ok(!G.hors.length&&G.wDans&&G.onVu,'rien ne déborde du bloc ; le marché choisi en vue dans le sélecteur'+(G.defile?' (qui défile)':'')+(G.hors.length?' — '+G.hors.join(', '):''));
if(mobile)ok(G.cib>=40,'au doigt, chaque marché du sélecteur fait au moins 40 px ('+G.cib+' px)');
await cap('fin');
ok(!errs.length,'aucune erreur dans la console'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
console.log(nOk+' contrôles passent, '+nKo+' échouent');
await fin();
process.exit(nKo?1:0);
