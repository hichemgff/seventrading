// La lecture des captures de la comptabilité (Importer → Factures & reçus), sur le banc d'essai de factices/banc/ (vingt-deux
// captures réalistes : boutiques des prop firms en clair et en sombre, factures, Revolut, PayPal, Gmail, une banque à colonnes
// Débit / Crédit, un téléphone, WhatsApp, une photo de l'écran, un texte minuscule, ClearType, un écran entier, une capture
// qui défile) : chaque achat attendu lu (sa date, son montant, sa prop firm), rien en trop ; ce qui n'a pas été payé écarté.
// Le moteur PaddleOCR dans son worker (ocr/1/) : la préparation dite en pour cent, la page qui ne se fige pas, ses fichiers
// gardés dans le cache ; Tesseract qui prend le relais quand il manque ; une photo HEIC refusée avec sa raison. Et les
// lectures du texte : dates sans année et « Aujourd'hui », montants sans symbole, colonnes Débit / Crédit, deux devises,
// cartes côte à côte, blocs d'une commande au téléphone.
//   node cpaocr.mjs [1440 900] [filtre]      (les captures : node factices/banc/fabrique.mjs)
import {ouvrir,S} from './base.mjs';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900), filtre=process.argv[4]||'';
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const B=S+'factices/banc/', ATT=JSON.parse(fs.readFileSync(B+'attendu.json','utf8'));
// Le navigateur de test n'atteint pas les CDN : Tesseract (le relais) et ses données servis par curl.
const cdn={};
const routeCdn=async p=>p.route(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com/,r=>{const u=r.request().url();
  try{const b=cdn[u]||(cdn[u]=execFileSync('curl',['-sL','--max-time','120',u],{maxBuffer:64<<20}));
    r.fulfill({status:200,body:b,headers:{'access-control-allow-origin':'*','content-type':/\.js(\?|$)/.test(u)?'application/javascript':/\.wasm/.test(u)?'application/wasm':'application/octet-stream'}})}
  catch(e){r.abort()}});
const prete=async p=>{await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,accounts:{},accounting:{months:[],expenses:[],payouts:[]},vault:[]}));
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  switchView('compta-global')});await p.waitForTimeout(600)};
const {p,errs,fin}=await ouvrir(8479,W,H,false);
await routeCdn(p);await prete(p);

// 0. Les lectures du texte (sans image)
const T=await p.evaluate(()=>{
  const auj=todayISO(), j=n=>cpaJourPlus(auj,n), d=(t,o)=>cpaDates(t,false,o).map(x=>x.iso).join(',');
  const y=+auj.slice(0,4), oct3=(y+'-10-03'>auj?y-1:y)+'-10-03', oct14=(y+'-10-14'>cpaJourPlus(auj,1)?y-1:y)+'-10-14';
  return {
    strict:d('3 octobre')===''&&d('Oct 6, 2026')==='2026-10-06',
    sans:d('3 octobre',{souple:1})===oct3&&d('Oct 3',{souple:1})===oct3&&d('2 oct. Paiement',{souple:1}).length===10,
    mardi:d('mar. 14 oct.',{souple:1})===oct14,
    heure:d('mar 14:32',{souple:1})===''&&d('Oct 3 · $77.50',{souple:1})===oct3,
    rel:d('Aujourd’hui',{souple:1})===auj&&d('Avjourghui APEX',{souple:1})===auj&&d('Hier',{souple:1})===j(-1)&&d('Yesterday',{souple:1})===j(-1)&&d('il y a 3 jours',{souple:1})===j(-3),
    iso:d('2026-09-2018:40 PRO Activation')==='2026-09-20',
    nus:cpaMontantsSignes('10/02/2026 LucidFlex 50K 130.00 Paid',{nus:'USD'}).map(x=>x.v+x.dev).join()==='130USD'
      &&cpaMontantsSignes('03/10/2026 CB APEX 02/10 153,20',{nus:'EUR'}).map(x=>x.v).join()==='153.2'
      &&cpaMontantsSignes('Remise 80.00% 14:22',{nus:'USD'}).length===0,
    sansNus:cpaMontantsSignes('10/02/2026 LucidFlex 50K 130.00 Paid').length===0,
    geo:cpaRangees([{t:'Date',x:10,x1:50,c:10,h:12},{t:'Débit',x:500,x1:540,c:10,h:12},{t:'Crédit',x:620,x1:670,c:10,h:12},
      {t:'VIR APEX PAYOUT',x:60,x1:200,c:40,h:12},{t:'1 350,00',x:610,x1:670,c:40,h:12},{t:'CB APEX',x:60,x1:120,c:70,h:12},{t:'153,20',x:500,x1:540,c:70,h:12}]),
    zip:cpaAnalyserTout('Funded Next\nRapid 50K $99.00 Rapid 50K $99.00\nOct 1, 2026 Paid Sep 24, 2026 Paid\nLegacy 100K $199.00 Rapid 25K $69.00\nSep 15, 2026 Paid Sep 8, 2026 Refunded','dep')
      .map(x=>x.date+' '+x.montant).join(' | '),
    periode:cpaAnalyserTout('Topstep\nOct 1, 2026 – Nov 1, 2026 Monthly $49.00 $49.00\nNov 1, 2026 – Dec 1, 2026 Monthly $49.00 $49.00','dep').length
  };
});
ok(T.strict,'sans année, « 3 octobre » n’est pas une date d’une page qui a les siennes ; « Oct 6, 2026 » en est une');
ok(T.sans&&T.mardi,'un historique sans années : « 3 octobre », « Oct 3 », « 2 oct. » (l’année de la plus récente), « mar. 14 oct. » = le 14 octobre');
ok(T.heure,'une heure n’est jamais un jour (« mar 14:32 »), une date suivie d’un montant reste une date');
ok(T.rel,'« Aujourd’hui » (et la lecture « Avjourghui »), « Hier », « Yesterday », « il y a 3 jours »');
ok(T.iso,'une date ISO dont l’heure s’est collée (« 2026-09-2018:40 »)');
ok(T.nus&&T.sansNus,'un montant sans symbole seulement quand la page n’en a aucun (ni pourcentage, ni heure, ni date)');
ok(/VIR APEX PAYOUT\s+\+1 350,00/.test(T.geo)&&/CB APEX\s+-153,20/.test(T.geo),'Débit / Crédit : le signe vient de la colonne — '+T.geo.replace(/\n/g,' ⏎ '));
ok(T.zip==='2026-10-01 99 | 2026-09-24 99 | 2026-09-15 199','des cartes côte à côte : la k-ième date avec le k-ième montant, la remboursée écartée — '+T.zip);
ok(T.periode<=2,'une ligne « du … au … » et son total n’est pas deux achats ('+T.periode+')');

// 1. Le banc : chaque capture lue par le vrai moteur, dans le centre d'ajout
const taux=await p.evaluate(()=>cpaTaux()), auj=await p.evaluate(()=>todayISO());
const dec=n=>{const d=new Date(auj+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
// la page ne doit pas se figer pendant la lecture : les longues tâches du fil principal
await p.evaluate(()=>{window._lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window._lt.push(e.duration))).observe({type:'longtask',buffered:false})}catch(_){}});
let mode='';const etapes=new Set();let tot={a:0,o:0,x:0},ltMax=0;
for(const nom of Object.keys(ATT).filter(n=>n.indexOf(filtre)>=0)){
  const A=ATT[nom], m=A.mode||'dep';
  if(m!==mode){await p.evaluate(m=>{if(document.querySelector('#cpa.on'))cpaFermer(true);cpaOuvrir('factures','g',m)},m);await p.waitForSelector('#cpa.on');mode=m}
  await p.evaluate(()=>{CPA.lot=[];CPA.lus=[];cpaGauche();cpaLot()});
  const t0=Date.now();
  await p.setInputFiles('#cpa .cpa-drop input',[B+nom]);
  // les étapes que la ligne du lot affiche pendant la lecture
  while(Date.now()-t0<240000){const e=await p.evaluate(f=>{const g=CPA.lot.find(x=>x.lecture);return {g:g?g.lecture:null,fini:!CPA.lot.some(x=>x.lecture)&&CPA.lus.some(l=>l.nom===f)}},nom);
    if(e.g)etapes.add(e.g);if(e.fini)break;await p.waitForTimeout(120)}
  const lt0=await p.evaluate(()=>{const m=Math.max(0,...window._lt);window._lt=[];return Math.round(m)});
  if(lt0>200)console.log('     (la plus longue tâche pendant cette lecture : '+lt0+' ms)');
  ltMax=Math.max(ltMax,lt0);
  const R=await p.evaluate(f=>({lus:(CPA.lus.find(l=>l.nom===f)||{}).txt,l:CPA.lot.filter(g=>String(g.source||'').indexOf(f)===0&&g.garde!==false)
    .map(g=>({d:g.date,f:g.firme,m:Math.round(g.pu*g.qte*100)/100,k:g.kind}))}),nom);
  const att=A.lignes.map(x=>({d:x.d==='J0'?auj:x.d==='J-1'?dec(-1):x.d,m:x.eur?Math.round(x.m*taux*100)/100:x.m,f:x.f||A.firme}));
  const pris=new Set();let o=0;
  att.forEach(a=>{const i=R.l.findIndex((g,k)=>!pris.has(k)&&g.d===a.d&&Math.abs(g.m-a.m)<=.06&&(!a.f||new RegExp(a.f,'i').test(g.f||''))&&g.k===(m==='pay'?'pay':'dep'));if(i>=0){pris.add(i);o++}});
  tot.a+=att.length;tot.o+=o;tot.x+=R.l.length-pris.size;
  ok(o===att.length&&R.l.length===pris.size,`${nom} : ${o}/${att.length} achats justes, ${R.l.length-pris.size} en trop (${((Date.now()-t0)/1000).toFixed(1)} s) — ${R.lus}`);
}
console.log(`BANC : ${tot.o}/${tot.a} lignes justes, ${tot.x} en trop`);
if(!filtre){
  const e=[...etapes];
  ok(e.some(x=>/^Préparation de la lecture \(une seule fois\) · \d+ %$/.test(x))&&e.some(x=>/^Lecture de l’image/.test(x)),'la préparation dite en pour cent, puis la lecture : '+e.slice(0,4).join(' | '));
  ok(e.some(x=>/^Lecture de l’image · \d\/\d…$/.test(x)),'une capture qui défile se lit par morceaux (« Lecture de l’image · 2/4… »)');
  ok(ltMax<400,'la page ne se fige pas : la plus longue tâche du fil principal '+ltMax+' ms');
  const c=await p.evaluate(async()=>{const k=await caches.keys();const c=k.indexOf('minotor-ocr-1')>=0?await caches.open('minotor-ocr-1'):null;return {k,n:c?(await c.keys()).map(r=>r.url.split('/').pop()):[]}});
  ok(c.n.length===3&&c.n.some(x=>/\.wasm$/.test(x)),'le moteur et ses modèles gardés dans le cache du lecteur : '+c.n.join(', '));
}

// 2. Une photo HEIC (que Chrome ne sait pas décoder) : la raison, pas une erreur muette
const heic=S+'shots/photo.heic';fs.writeFileSync(heic,Buffer.from('000000186674797068656963000000006d696631','hex'));
await p.evaluate(()=>{if(document.querySelector('#cpa.on'))cpaFermer(true);cpaOuvrir('factures','g','dep');CPA.lot=[];CPA.lus=[]});await p.waitForSelector('#cpa.on');
await p.setInputFiles('#cpa .cpa-drop input',{name:'IMG_2048.HEIC',mimeType:'image/heic',buffer:fs.readFileSync(heic)});
await p.waitForFunction(()=>CPA.lus.some(l=>l.nom==='IMG_2048.HEIC'),null,{timeout:30000}).catch(()=>{});
const h=await p.evaluate(()=>(CPA.lus.find(l=>l.nom==='IMG_2048.HEIC')||{}).txt);
ok(/HEIC/.test(h||'')&&/JPEG|capture/.test(h||''),'une photo HEIC : « '+h+' »');
await p.screenshot({path:S+'shots/cpaocr-'+W+'.png'});
const e1=errs.filter(e=>!/onnxruntime|ERR_|Failed to load/.test(e));
ok(!e1.length,'aucune erreur dans la page'+(e1.length?' : '+e1.slice(0,3).join(' | '):''));
await fin();

// 3. Sans le moteur (un navigateur trop ancien, un fichier qui ne vient pas) : Tesseract prend le relais
const Q=await ouvrir(8480,W,H,false);
await routeCdn(Q.p);await Q.p.route(/\/ocr\/1\/lecteur\.mjs/,r=>r.fulfill({status:404,body:''}));await prete(Q.p);
await Q.p.evaluate(()=>cpaOuvrir('factures','g','dep'));await Q.p.waitForSelector('#cpa.on');
await Q.p.setInputFiles('#cpa .cpa-drop input',[B+'A-apex-woo-clair.png']);
await Q.p.waitForFunction(()=>!CPA.lot.some(g=>g.lecture)&&CPA.lus.some(l=>l.nom==='A-apex-woo-clair.png'),null,{timeout:240000}).catch(()=>{});
const r3=await Q.p.evaluate(()=>({ko:!!CPA.pwKo,tess:!!window.Tesseract,n:CPA.lot.filter(g=>g.garde!==false).length,lus:(CPA.lus[0]||{}).txt}));
ok(r3.ko&&r3.tess&&r3.n===6,'sans PaddleOCR, Tesseract lit la capture : '+r3.n+' achats — '+r3.lus);
await Q.fin();
