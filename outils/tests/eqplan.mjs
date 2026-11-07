// Ma stratégie — « Ton plan du jour » (31 octobre 2026 ; demande de l'utilisateur : « rendre plus visible le fait de pouvoir
// modifier le clip size ainsi que les T2, T3… ; l'équation n'est pas assez bonne… il faut faire beaucoup mieux, plus intuitif,
// plus visible »). Le haut répond d'abord : le feu, puis quatre réponses qui se cliquent (ta taille, ton entrée T1 → T4, ton
// amplitude, ta fenêtre et l'annonce) ; juste dessous, « Ton plan, compte par compte » — chaque compte se règle en vue (− / +,
// un champ, ↑ ↓, ↺), la ligne « Tous tes comptes » (un cran sur chacun ; une valeur tapée, la même pour tous) ; « Ton point de
// départ » (ta taille normale, gardée dans Ta stratégie, et l'arbre) ; « Pourquoi ce feu » au-dessus des voyants ; l'accueil de
// la première fois ; la carte d'aide, une seule fois ; les comptes visés d'office (tous tes comptes réels, rien ne part avant
// « Valider mon plan ») ; le chemin (− / + d'un groupe de comptes, les réponses au bout) ; 36 comptes ; ni natif ni title ; rien
// qui déborde ; des cibles de 40 px au doigt ; le mouvement réduit. Après la revue : une valeur tapée puis Tab ou un clic (le focus
// passe, le clic aussi), rien ne saute sous le doigt, l'ordre du clavier du haut, « Régler » au doigt, un autre jour, « d’ ».
//   node eqplan.mjs [1440 900]   (et 1280 800, 390 844, 360 740 ; JD_CLAIR=1 en mode clair)
// Les fonctions Vercel sont simulées ; l'heure est figée au mercredi 14 octobre 2026, 08:40 à Paris (un CPI à 14:30) ; le jeu
// de données reprend celui d'equation.mjs (six comptes : Apex — sa Discipline fixe le clip à 2 et la fenêtre 15:30 → 18:00 —,
// Alpha financé, TPT live, trois Tradeday).
import {ouvrir,S,empireGros} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600,etroit=W<=860,carte=W<=1100;
const CLAIR=process.env.JD_CLAIR==='1',SUF=(CLAIR?'clair_':'')+W;
const {p,errs,fin}=await ouvrir(8513,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const nb=s=>String(s==null?'':s).replace(/[\u00A0\u202F]/g,' ').replace(/\s+/g,' ').trim();
const shot=async(n,o)=>p.screenshot(Object.assign({path:S+'shots/eqplan_'+n+'_'+SUF+'.png'},o||{}));
const pause=ms=>p.waitForTimeout(ms);

// ══════════ Le jeu de données (celui d'equation.mjs, allégé) ══════════
const AUJ='2026-10-14',T0=Date.parse('2026-10-14T06:40:00Z'),EDT=4*3600,J0=iso=>Math.floor(Date.parse(iso+'T00:00:00Z')/1000);
const sNy=(iso,min)=>J0(iso)+min*60+EDT;
const veille=iso=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
const q4=v=>Math.round(v*4)/4;
function seance(d,nuit,rth,apres){
  const B=[];let c=nuit(0);
  for(let t=sNy(veille(d),1080);t<sNy(d,1020);t+=300){
    const m=(t-sNy(d,0))/60;if(t>T0/1000)break;
    const c1=m>=570&&m<960?rth((m-570)/5):m<570?nuit((t-sNy(veille(d),1080))/300):apres;
    const a=c;c=c1;B.push([t,q4(a),q4(Math.max(a,c)+.25),q4(Math.min(a,c)-.25),q4(c)]);
  }
  return B;
}
const tri=base=>i=>{const ph=(i+1)%12;return base-40+(ph<=6?ph:12-ph)*80/6};
const rot=d=>seance(d,j=>31000-40+(j%2?1:-1)*.5,tri(31000),31040);
const dir=(d,a,b,f)=>seance(d,j=>a+(j%2?.5:-.5),i=>i<=70?a+(b-a)*(i+1)/71:b+(f-b)*(i-70)/7,f);
const nuit14=seance(AUJ,j=>{const x=j%40;return x<20?31780+x:31820-x},()=>31790,31790);
const m5=[].concat(rot('2026-10-07'),rot('2026-10-08'),rot('2026-10-09'),dir('2026-10-12',31023.5,31423.5,31423.5),dir('2026-10-13',31423.5,31823.5,31790),nuit14);
const jours=[];for(let d=new Date('2026-09-14T12:00:00Z');d<=new Date('2026-10-14T12:00:00Z');d.setUTCDate(d.getUTCDate()+1)){const w=d.getUTCDay();if(w&&w<6)jours.push(d.toISOString().slice(0,10))}
const d1=jours.map(d=>d==='2026-10-07'||d==='2026-10-08'||d==='2026-10-09'?[d,31000,31175,30825,31000]:d==='2026-10-12'?[d,31000,31420,31000,31400]
  :d==='2026-10-13'?[d,31400,31800,31380,31800]:d===AUJ?[d,31800,31810,31780,31795]:[d,31000,31200,30800,31000]);
const avant=jours.filter(d=>d<AUJ);
const syn={t:T0,nq:{sym:'NQ=F',prix:31818,maj:Math.floor(T0/1000)-300,pc:31790,d1,m5},
  vol:{VXN:{p:22,pc:20,d1:avant.map((d,i)=>[d,i>=avant.length-20?20:30])},VIX:{p:15,pc:14.5,d1:avant.map(d=>[d,14])}},
  macro:{CL:{p:80,pc:79.6,pct:.5,d1:avant.slice(-10).map((d,i)=>[d,78+i*.2])},SOX:{p:6000,pc:5929,pct:1.2},TNX:{p:4.1,pc:4.08,pct:.49},IRX:{p:3.9,pc:3.9},DXY:{p:99,pc:98.9,pct:.1},
    asie:{N225:{p:40000,pc:39683,pct:.8,d:AUJ},HSI:{p:25000,pc:24876,pct:.5,d:AUJ},KS11:{p:3000,pc:2991,pct:.3,d:AUJ},TWII:{p:23000,pc:22863,pct:.6,d:AUJ},
      MSCI:{nom:'MSCI AC Far East',p:250,pc:249,pct:.4,maj:Math.floor(T0/1000)-36000}},
    lourds:{NVDA:{p:200,pc:199,pct:.5},AAPL:{p:250,pc:248,pct:.8},MSFT:{p:500,pc:498,pct:.4},AMZN:{p:220,pc:221,pct:-.45},META:{p:700,pc:696,pct:.57},GOOGL:{p:300,pc:298,pct:.67},AVGO:{p:350,pc:347,pct:.86},TSLA:{p:400,pc:398,pct:.5}},
    fed:{bas:3.75,haut:4,date:'2026-10-10'},zq:[{mois:'2026-10',taux:3.88},{mois:'2026-11',taux:3.9},{mois:'2026-12',taux:3.86},{mois:'2027-01',taux:3.8},{mois:'2027-02',taux:3.75},{mois:'2027-03',taux:3.7}]},manque:[]};
const evt=(titre,iso,impact,prevu='',prec='')=>({id:'t'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
const agenda={t:T0,evts:[evt('CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.4%'),evt('Core CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.3%'),
  evt('Crude Oil Inventories','2026-10-14T14:30:00Z','Medium','-1.2M','2.1M'),evt('PPI m/m','2026-10-15T12:30:00Z','High','0.2%','0.1%')],faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]};
const fil={t:T0,titres:[{id:'f1',t:'Fed\'s Waller: further rate cuts depend on inflation data',d:T0-2*3600e3,l:''}]};
await p.route(/\/api\/(equation|agenda|marche|fil)/,r=>{const u=new URL(r.request().url());
  const b=/equation/.test(u.pathname)?syn:/agenda/.test(u.pathname)?agenda:/fil/.test(u.pathname)?fil:{};
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)})});
const DONNEES=avecProfil=>{
  window.saveUserData=async d=>{userDataCache=d};currentUser=null;
  const j=(date,pl)=>({pl,date,notes:'',validated:true,status:'',sessions:[],score:3});
  const tr=Array.from({length:24},(_,i)=>{const m=931+Math.round(i*69/23);return {id:'t'+i,sym:'MNQZ6',qty:i%6===0?3:2,sens:'L',ent:21000,sor:21004,brut:i%4===0?-12:16,
    date:['2026-09-16','2026-09-23','2026-09-30','2026-10-07'][i%4],t0:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':10',t1:'16:59:00',sec:60}});
  const accounts={
    'MT-ALPHA':{propFirm:'Alpha Futures',displayName:'Alpha Zero 50K',size:50000,phase:'funded',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-07',420),j('2026-10-08',-180),j('2026-10-12',310)]},createdAt:'2026-09-20T09:00:00Z'},
    'MT-APEX':{propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K',size:50000,phase:'challenge',state:'active',
      challenge:{target:3000,days:[j('2026-09-16',380),j('2026-09-23',-120),j('2026-09-30',260),j('2026-10-07',150),j('2026-10-05',-300),j('2026-10-06',90)],tv:{trades:tr}},funded:{target:250,days:[]},createdAt:'2026-09-01T09:00:00Z'},
    'MT-TPT':{propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',live:true,state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-13',-90)]},createdAt:'2026-09-01T09:00:00Z'}
  };
  for(let i=1;i<=3;i++)accounts['TD-'+i]={propFirm:'Tradeday',displayName:'Tradeday 50K #'+i,size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
  const d={onboarded:true,setup:{instruments:['NQ']},rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts,rituals:{}};
  if(avecProfil)d.eqProfil={v:1,strat:'minotor',marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'coupe',maj:'2026-10-13T08:00:00Z'};
  userDataCache=ensureRiskShape(ensureAccountingShape(d));
  const R=riskData();R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'',accounts:[],jours:[]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
};
await p.evaluate(DONNEES,true);
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('dashboard'));await pause(600);
const ouvrirEq=async()=>{await p.evaluate(()=>ouvrirRituel());await pause(300);await p.clock.runFor(1500);await pause(500)};
await ouvrirEq();
await p.waitForFunction(()=>EQ.src.marche.e==='ok'&&EQ.src.agenda.e==='ok'&&EQ.auto.clipsize&&EQ.auto.amplitude,null,{timeout:8000}).catch(()=>{});

const tuiles=()=>p.evaluate(()=>{const r=document.querySelector('#eq-cj-s .eq-rps');if(!r)return null;
  return {att:(r.querySelector('.eq-rps-att')||{}).textContent||'',n:r.querySelectorAll('.eq-rp').length,
    T:Object.fromEntries([...r.querySelectorAll('button.eq-rp')].map(b=>[b.dataset.k,{v:b.querySelector('.eq-rp-v').textContent,s:[...b.querySelectorAll('.eq-rp-s')].map(x=>x.textContent),
      br:[...b.querySelectorAll('.eq-rp-br i')].map(i=>(i.classList.contains('on')?'*':'')+i.textContent).join(','),lab:b.getAttribute('aria-label'),go:(b.querySelector('.eq-rp-go')||{}).textContent||''}]))}});
const ligne=nom=>p.evaluate(nom=>{const r=[...document.querySelectorAll('#eq-cj-s .eq-cj-l>.eq-cj-r')].find(x=>x.querySelector('.eq-cj-n b').textContent===nom);if(!r)return null;
  const c=col=>{const z=r.querySelector('[data-col="'+col+'"]');if(!z)return null;return {v:(z.querySelector('input')||{}).value,att:(z.querySelector('.eq-pl-att')||{}).textContent||'',
    cons:(z.querySelector('.eq-pl-cons')||{}).textContent||'',consC:(z.querySelector('.eq-pl-cons')||{className:''}).className.replace('eq-pl-cons','').trim(),tip:z.getAttribute('data-tip')||'',
    ret:!!z.querySelector('.eq-cp-r'),bt:z.querySelectorAll('button').length}};
  return {lab:r.getAttribute('aria-label'),role:r.getAttribute('role'),taille:c('taille'),entree:c('entree'),ampl:c('ampl'),feu:(r.querySelector('.eq-cj-f')||{className:''}).className.replace('eq-cj-f','').trim()}},nom);
const focusF=()=>p.evaluate(()=>(document.activeElement||{getAttribute:()=>null}).getAttribute('data-f'));
const vif=async()=>{await pause(80);return p.evaluate(()=>(document.getElementById('eq-vif')||{}).textContent||'')};
const cpt=(nom,id)=>p.evaluate(([nom,id])=>{const c=EQ.f.cpt&&EQ.f.cpt[nom];return c&&c[id]?JSON.parse(JSON.stringify(c[id])):null},[nom,id]);

// ══════════ 1. L'arrivée : le haut répond, les comptes visés d'office, rien d'écrit ══════════
// (refonte du 7 novembre 2026 : trois étapes — ta forme, ton feu, ton plan compte par compte — et « Valider mon plan » au bas du plan ;
// « Comment ça marche » ouvert en tête, une fois)
const a0=await p.evaluate(()=>{const h=document.getElementById('eq-haut-s'),fin=document.getElementById('eq-fin'),m=[...document.querySelector('#eq .eq-main').children].map(e=>e.id||e.className.split(' ')[0]);
  return {et:[...document.querySelectorAll('#eq .eq-main .eq-et-h')].map(x=>x.querySelector('.eq-et-n').textContent+' '+x.querySelector('h2').childNodes[1].textContent.trim()).join(' | '),
    go:(fin&&fin.querySelector('.eq-go')||{}).textContent||'',hd:(fin&&fin.querySelector('.eq-hd-t')||{}).textContent||'',
    ordre:m.join(' > '),accs:EQ.f.accs.slice(),neuf:!!EQ.f._neuf,fiche:!!getUserData().rituals['2026-10-14'],ring:!!h.querySelector('.eq-sa'),
    nav:(document.querySelector('#eq-cj-s')||{getAttribute:()=>''}).getAttribute('data-nav')}});
const ta0=await tuiles();
ok(a0.et==='1 Ta forme | 2 Ton feu | 3 Ton plan, compte par compte'&&!a0.ring,'trois étapes numérotées : '+a0.et+' ; pas de score tant que le feu n’est pas allumé');
ok(ta0&&ta0.n===4&&/^Avant ta forme : ton plan peut encore se réduire\.$/.test(nb(ta0.att))&&Object.keys(ta0.T).join(',')==='taille,entree,ampl,fen','avant ta forme : les quatre réponses du plan, et « '+(ta0&&nb(ta0.att))+' »');
ok(/^eq-guide > eq-e1 > eq-haut-s > eq-cj-s > eq-vos-s > eq-avis-s > eq-hist-s$/.test(a0.ordre.replace(/^eq-jour-m > (eq-defaut > )?/,''))&&a0.nav==='eq-cj-s','l’ordre de la page : « Comment ça marche », les trois étapes, « Pourquoi ce feu », l’avis, l’historique ('+a0.ordre.slice(0,110)+')');
ok(a0.go==='Valider mon plan'&&/^Il ira sur tes 6 comptes et dans ta Discipline\.Choisir mes comptes$/.test(nb(a0.hd)),'au bas du plan : « Valider mon plan » ; « '+nb(a0.hd)+' »');
ok(a0.accs.join(',')==='MT-APEX,TD-1,TD-2,TD-3,MT-ALPHA,MT-TPT'&&a0.neuf&&!a0.fiche,'la première fois, le plan vise d’office tes six comptes réels ; ouvrir sans rien toucher n’écrit rien');
await shot('arrivee');
// Au doigt, dès l'arrivée : chaque commande des étapes fait 40 px.
if(mobile){
  const pt0=await p.evaluate(()=>[...document.querySelectorAll('#eq-e1 button,#eq-haut-s button,#eq-fin button')].filter(b=>b.getClientRects().length&&!b.closest('[hidden]')).map(b=>({c:(b.getAttribute('data-f')||b.className),h:Math.round(b.getBoundingClientRect().height)})).filter(x=>x.h<40));
  ok(!pt0.length,'au doigt, à l’arrivée : chaque commande du haut fait au moins 40 px'+(pt0.length?' : '+pt0.slice(0,5).map(x=>x.c+' '+x.h).join(' | '):''));
}

// ══════════ 2. Ta forme dite : les réponses du plan ══════════
await p.click('#eq-e1 .eq-fq-b.n2');await pause(250);
const ta=await tuiles();
const T=ta&&ta.T||{};
ok(ta&&!ta.att&&T.taille&&nb(T.taille.v)==='1 micro au plus'&&nb(T.taille.s[0])==='conseil du jour · 6 comptes · 2 $ le point'&&T.taille.go==='Régler',
  'ta taille : « '+(T.taille&&nb(T.taille.v))+' » — '+(T.taille&&nb(T.taille.s[0])));
ok(T.entree&&nb(T.entree.v)==='Attends T2 → T4'&&T.entree.br==='T1,*T2,*T3,*T4'&&nb(T.entree.s[0])==='de la 2e à la 4e séquence, selon le compte · plus tard = plus sûr','quand entrer : « '+(T.entree&&nb(T.entree.v))+' », la piste '+(T.entree&&T.entree.br)+' — '+(T.entree&&nb(T.entree.s[0])));
ok(T.ampl&&nb(T.ampl.v)==='65 → 75 pts'&&nb(T.ampl.s[0])==='ton amplitude : attends-le avant d’entrer','le mouvement à attendre : « '+(T.ampl&&nb(T.ampl.v))+' »');
ok(T.fen&&nb(T.fen.v)==='15:30 → 17:30'&&nb(T.fen.s[0])==='selon le compte'&&/^CPI et Core CPI 14:30 · à plat 14:25 → 14:45$/.test(nb(T.fen.s[1]))&&T.fen.go==='Voir','tes heures : « '+(T.fen&&nb(T.fen.v))+' » — '+(T.fen&&nb(T.fen.s.join(' | '))));
ok(Object.values(T).every(x=>/\. (Régler compte par compte|Voir sa fiche)\.$/.test(x.lab))&&/^Ta taille : 1 micro au plus, conseil du jour sur 6 comptes\. Régler compte par compte\.$/.test(nb(T.taille.lab)),'chaque réponse est un bouton qui se dit en entier (« '+nb(T.taille.lab)+' »)');
// Au clavier, le plan se lit dans l'ordre : son titre, ton point de départ, tes comptes visés, les quatre réponses ; au bas, « Valider
// mon plan », « Choisir mes comptes », « Repartir de zéro ».
await p.focus('#eq-cj-s [data-f="h-eq-fh-cj"]');const tabs=[];for(let i=0;i<6;i++){await p.keyboard.press('Tab');tabs.push(await p.evaluate(()=>document.activeElement.getAttribute('data-f')))}
await p.focus('#eq-fin [data-f="go"]');for(let i=0;i<2;i++){await p.keyboard.press('Tab');tabs.push(await p.evaluate(()=>document.activeElement.getAttribute('data-f')))}
ok(tabs.join(',')==='pl-dep,cj-rep,rp-taille,rp-entree,rp-ampl,rp-fen,h-rep,refaire','au clavier, le plan dans l’ordre : '+tabs.join(' > '));
await shot('forme');

// ══════════ 3. Un clic sur une réponse : le plan, la bonne case ══════════
await p.click('#eq-cj-s [data-f="rp-taille"]');await pause(300);
// (le défilement doux se termine : sous charge, il dure plus que la pause)
await p.waitForFunction(()=>{const s=document.getElementById('eq-cj-s'),t=document.querySelector('#eq .eq-tete');return s&&t&&Math.abs(s.getBoundingClientRect().top-t.getBoundingClientRect().bottom)<=40},null,{timeout:5000}).catch(()=>{});
const v3=await p.evaluate(()=>{const s=document.getElementById('eq-cj-s'),t=document.querySelector('#eq .eq-tete'),a=document.activeElement;
  return {f:a&&a.getAttribute('data-f'),dans:!!(a&&a.closest('.eq-pl-r:not(.tous) [data-col="taille"]')),haut:Math.round(s.getBoundingClientRect().top-t.getBoundingClientRect().bottom),nav:EQ.navOn}});
ok(v3.dans&&v3.f==='pl-cl-0'&&v3.nav==='eq-cj-s'&&v3.haut>=-4&&v3.haut<=40,'« Régler » ta taille : le plan vient sous la barre ('+v3.haut+' px), le focus dans la taille du premier compte ('+v3.f+')');
await p.click('#eq-cj-s [data-f="rp-entree"]');await pause(400);
ok(await p.evaluate(()=>!!document.activeElement.closest('.eq-pl-r:not(.tous) [data-col="entree"]')),'« Régler » ton entrée : le focus dans l’entrée du premier compte');
// Au doigt (pointer: coarse), « Régler » ta taille met le focus sur un − / + : le clavier du téléphone ne s'ouvre pas.
const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await pause(200);
await p.evaluate(()=>{document.getElementById('eq').scrollTop=0});await pause(100);await p.click('#eq-cj-s [data-f="rp-taille"]');await pause(400);
const vd=await p.evaluate(()=>({c:matchMedia('(pointer:coarse)').matches,t:document.activeElement.tagName,f:document.activeElement.getAttribute('data-f')}));
await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await pause(200);
ok(vd.c&&vd.t==='BUTTON'&&/^pl-cl-0-[mp]$/.test(vd.f||''),'au doigt, « Régler » ta taille : le focus sur un − / + du premier compte ('+vd.f+'), pas dans le champ');

// ══════════ 4. Ton plan, compte par compte ══════════
const pl=await p.evaluate(()=>{const s=document.getElementById('eq-cj-s'),tab=s.querySelector('.eq-pl-tab');
  return {h2:s.querySelector('h2').childNodes[1].textContent.trim(),em:s.querySelector('.eq-et-h h2 em').textContent,lignes:s.querySelectorAll('.eq-cj-l>.eq-cj-r').length,tous:!!tab.querySelector(':scope>.eq-pl-r.tous'),
    tousDans:!!s.querySelector('.eq-cj-l .eq-pl-r.tous'),cases:[...s.querySelectorAll('.eq-cj-l>.eq-cj-r')].every(r=>r.querySelectorAll('.eq-pl-c').length===3&&r.getAttribute('role')==='group'),
    th:[...s.querySelectorAll('.eq-pl-th>span')].map(x=>x.textContent).join('|'),dep:(s.querySelector('[data-f="pl-dep"]')||{}).textContent||'',rep:(s.querySelector('[data-f="cj-rep"]')||{}).textContent||''}});
ok(pl.h2==='Ton plan, compte par compte'&&nb(pl.em)==='6 comptes'&&pl.lignes===(etroit?4:6)&&pl.tous&&!pl.tousDans&&pl.cases,'« '+pl.h2+' » : '+pl.lignes+' lignes (trois réglages chacune ; quatre au téléphone, puis « 2 autres »), la ligne « Tous tes comptes » hors de la liste');
ok(pl.th==='Compte|Taille du jour|Quand entrer (T1 → T4)|Mouvement à attendre|Feu'&&/Ton point de départ/.test(pl.dep)&&/Comptes visés · 6/.test(nb(pl.rep)),'les colonnes « '+pl.th+' » ; « Ton point de départ » et « Comptes visés · 6 »');
let L0=await ligne('Apex EOD 50K');
ok(L0&&L0.taille.v==='1'&&L0.entree.att==='Attends T2'&&L0.ampl.v==='65'&&L0.feu==='prudence'&&!L0.taille.cons&&!L0.taille.ret&&/base 2 \(ta discipline\)/i.test(L0.taille.tip)&&/arbre|Ton arbre/i.test(L0.entree.tip)&&/base 60/i.test(nb(L0.ampl.tip))&&/Apex EOD 50K, Challenge/.test(L0.lab),
  'Apex : 1 micro, « Attends T2 », 65 pts, son feu ; le calcul dans la bulle de chaque case (« '+L0.taille.tip.slice(0,70)+'… »), rien d’autre en vue');
// + sur la taille d'Apex : sa saisie, l'indice, le focus gardé, l'annonce.
await p.click('#eq-cj-s [data-f="pl-cl-0-p"]');await pause(250);
let c1=await cpt('MT-APEX','clipsize');L0=await ligne('Apex EOD 50K');let f1=await focusF(),v1=await vif();
ok(c1&&c1.val===2&&c1.man===true&&L0.taille.v==='2'&&nb(L0.taille.cons)==='au-dessus du conseil (1 micro)'&&L0.taille.consC==='a'&&L0.taille.ret&&f1==='pl-cl-0-p'&&/^Apex EOD 50K : Standard · 2 micros$/.test(nb(v1)),
  '+ : Apex à 2 micros (sa saisie), « '+nb(L0.taille.cons)+' », le focus reste sur + , un lecteur d’écran entend « '+nb(v1)+' »');
const haut2=await tuiles();
ok(nb(haut2.T.taille.v)==='1 → 2 micros au plus'&&/^ta saisie · 6 comptes$/.test(nb(haut2.T.taille.s[0])),'le haut suit : « '+nb(haut2.T.taille.v)+' » ('+nb(haut2.T.taille.s[0])+')');
await p.click('#eq-cj-s [data-f="pl-cl-0-p"]');await pause(200);
L0=await ligne('Apex EOD 50K');
ok(L0.taille.v==='3'&&/^trop gros · conseil 1 micro$/.test(nb(L0.taille.cons))&&L0.taille.consC==='r','+ encore : 3 micros, « '+nb(L0.taille.cons)+' » (en rouge pâle : trop gros)');
await p.click('#eq-cj-s [data-f="pl-cl-0-r"]');await pause(200);
c1=await cpt('MT-APEX','clipsize');L0=await ligne('Apex EOD 50K');v1=await vif();
ok(c1&&!c1.man&&L0.taille.v==='1'&&!L0.taille.cons&&/retour au conseil/.test(v1),'↺ : retour au conseil (1 micro), annoncé');
// Rien ne part sur les séances avant « Valider mon plan ».
ok(await p.evaluate(()=>{const A=getUserData().accounts;return Object.keys(A).every(n=>!(A[n].challenge.days||[]).concat(A[n].funded.days||[]).some(d=>d.date==='2026-10-14'&&d.risk))&&!!getUserData().rituals['2026-10-14']}),
  'la fiche du jour s’écrit, mais rien ne part sur les séances tant que le plan n’est pas validé');
// L'entrée : + une séquence plus tard.
await p.click('#eq-cj-s [data-f="pl-br-0-p"]');await pause(200);
L0=await ligne('Apex EOD 50K');let b1=await cpt('MT-APEX','branche');
ok(L0.entree.att==='Attends T3'&&nb(L0.entree.cons)==='conseil T2'&&b1&&b1.man&&b1.t===3&&await focusF()==='pl-br-0-p','entrée + : « Attends T3 », « conseil T2 » ; le focus reste');
const lab=await p.evaluate(()=>[...document.querySelectorAll('#eq-cj-s .eq-cj-l>.eq-cj-r')][0].querySelector('[data-col="entree"] .eq-cp-v').querySelectorAll('button')[0].getAttribute('aria-label'));
ok(lab==='Plus tôt : T2','chaque − / + dit la valeur visée (« '+lab+' »)');
await p.click('#eq-cj-s [data-f="pl-br-0-r"]');await pause(150);
// ↑ ↓ dans un champ.
await p.focus('#eq-cj-s [data-f="pl-am-0"]');await p.keyboard.press('ArrowUp');await pause(200);
let am=await cpt('MT-APEX','amplitude');L0=await ligne('Apex EOD 50K');
ok(am&&am.man&&am.val===70&&L0.ampl.v==='70'&&nb(L0.ampl.cons)==='conseil 65 pts'&&await focusF()==='pl-am-0','↑ dans le champ d’amplitude : 70 pts (un pas), « conseil 65 pts », le focus reste dans le champ');
await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await pause(250);
L0=await ligne('Apex EOD 50K');
ok(L0.ampl.v==='60'&&/^plus bas que le conseil \(65 pts\)$/.test(nb(L0.ampl.cons))&&L0.ampl.consC==='a','↓ ↓ : 60 pts, « '+nb(L0.ampl.cons)+' »');
await p.click('#eq-cj-s [data-f="pl-am-0-r"]');await pause(150);
await p.focus('#eq-cj-s [data-f="pl-cl-1"]');await p.keyboard.press('ArrowUp');await pause(200);
ok((await cpt('TD-1','clipsize')||{}).val===2,'↑ dans la taille d’un Tradeday : 2 micros');
await p.click('#eq-cj-s [data-f="pl-cl-1-r"]');await pause(150);
// Une valeur tapée, puis Tab : le focus passe au contrôle suivant (le rendu attend qu'il y soit) ; puis une valeur tapée et un
// clic direct sur le + d'un autre compte : les deux passent (le rendu attend que la souris soit relevée).
await p.fill('#eq-cj-s [data-f="pl-cl-1"]','4');await p.keyboard.press('Tab');await pause(250);
const sg=await p.evaluate(()=>({f:document.activeElement.getAttribute('data-f'),dans:!!document.activeElement.closest('#eq-cj-s'),v:document.querySelector('#eq-cj-s [data-f="pl-cl-1"]').value}));
ok(sg.f==='pl-cl-1-p'&&sg.dans&&sg.v==='4'&&(await cpt('TD-1','clipsize')||{}).val===4,'une taille tapée puis Tab : Tradeday #1 à 4 micros, le focus sur son + ('+sg.f+'), jamais sur la page');
await p.fill('#eq-cj-s [data-f="pl-cl-0"]','3');await p.click('#eq-cj-s [data-f="pl-cl-1-p"]');await pause(250);
ok((await cpt('MT-APEX','clipsize')||{}).val===3&&(await cpt('TD-1','clipsize')||{}).val===5&&await focusF()==='pl-cl-1-p','une taille tapée puis un clic sur le + d’un autre compte : Apex à 3, Tradeday #1 à 5 (le clic n’est plus perdu)');
await p.fill('#eq-cj-s [data-f="lot-tous-am"]','70');await p.keyboard.press('Tab');await pause(250);
ok(await focusF()==='lot-tous-am-p'&&await p.evaluate(()=>Object.values(EQ.auto.amplitude.cpt).every(r=>r.seuil===70)),'la ligne Tous : une amplitude tapée puis Tab, 70 pts pour chacun, le focus sur son +');
await p.click('#eq-cj-s [data-f="lot-tous-am-r"]');await pause(150);await p.click('#eq-cj-s [data-f="lot-tous-cl-r"]');await pause(150);
await shot('plan');

// ══════════ 5. « Tous tes comptes » : un cran sur chacun, une valeur pour tous ══════════
const seuils=()=>p.evaluate(()=>Object.fromEntries(Object.entries(EQ.auto.amplitude.cpt).map(([n,r])=>[n,r.seuil])));
const s0=await seuils();
await p.click('#eq-cj-s [data-f="lot-tous-am-m"]');await pause(250);
const s1=await seuils();
ok(Object.keys(s0).every(n=>s1[n]===s0[n]-5)&&s1['MT-TPT']-s1['MT-APEX']===s0['MT-TPT']-s0['MT-APEX']&&/^Amplitude : 6 comptes réglés$/.test(nb(await vif())),
  'Tous − : chaque compte d’un pas, à partir du sien (Apex '+s0['MT-APEX']+' → '+s1['MT-APEX']+', TPT '+s0['MT-TPT']+' → '+s1['MT-TPT']+' : l’écart reste)');
const tousA=await p.evaluate(()=>({ph:document.querySelector('#eq-cj-s [data-f="lot-tous-am"]').placeholder,ret:!!document.querySelector('#eq-cj-s [data-f="lot-tous-am-r"]')}));
ok(tousA.ph==='60–70'&&tousA.ret,'la ligne Tous dit l’écart (« '+tousA.ph+' ») et propose ↺');
await p.click('#eq-cj-s [data-f="lot-tous-am-r"]');await pause(200);
ok(JSON.stringify(await seuils())===JSON.stringify(s0),'↺ de la ligne Tous : chacun revient à son conseil');
await p.fill('#eq-cj-s [data-f="lot-tous-cl"]','2');await p.press('#eq-cj-s [data-f="lot-tous-cl"]','Enter');await pause(250);
const tc=await p.evaluate(()=>Object.values(EQ.auto.clipsize.cpt).map(r=>r.clip+(r.man?'*':'')).join(','));
ok(tc==='2*,2*,2*,2*,2*,2*','une taille tapée dans la ligne Tous : la même pour tous (« '+tc+' »)');
await p.click('#eq-cj-s [data-f="lot-tous-cl-m"]');await pause(200);
ok(await p.evaluate(()=>Object.values(EQ.auto.clipsize.cpt).every(r=>r.clip===1)),'Tous − : chacun d’un micro (2 → 1)');
await p.click('#eq-cj-s [data-f="lot-tous-cl-r"]');await pause(200);
await p.click('#eq-cj-s [data-f="lot-tous-br-p"]');await pause(200);
const tb=await p.evaluate(()=>['MT-APEX','MT-ALPHA','MT-TPT'].map(n=>{const r=EQ.auto.branche.cpt[n];return (r.au?'T4+':'T'+r.conseil)}).join(','));
ok(tb==='T3,T4,T4+','Tous + : chaque compte une séquence plus tard, à partir de la sienne ('+tb+')');
await p.click('#eq-cj-s [data-f="lot-tous-br-r"]');await pause(200);
ok(await p.evaluate(()=>Object.values(EQ.f.cpt).every(c=>!Object.values(c).some(x=>x&&x.man))),'↺ : plus aucune saisie');

// ══════════ 6. Ton point de départ : la taille normale, gardée dans Ta stratégie ; l'arbre ══════════
await p.click('#eq-cj-s [data-f="pl-dep"]');await pause(250);
const d0=await p.evaluate(()=>{const nb=s=>String(s==null?'':s).replace(/[\u00A0\u202F]/g,' ').replace(/\s+/g,' ').trim(),z=document.getElementById('eq-dep'),b=document.querySelector('#eq [data-f="pl-dep"]');
  return {ex:b.getAttribute('aria-expanded'),ctrl:b.getAttribute('aria-controls'),vu:!!z&&!z.hidden,role:z&&z.getAttribute('role'),t:z?nb(z.textContent):'',
    ro:[...z.querySelectorAll('.eq-dep-l.ro')].map(l=>nb(l.textContent)),n:z.querySelectorAll('.eq-dep-l').length,arb:z.querySelectorAll('.eq-arb-p [role="radio"]').length}});
ok(d0.ex==='true'&&d0.ctrl==='eq-dep'&&d0.vu&&d0.role==='region'&&/Chaque matin, Minotor part de là/.test(d0.t)&&/Gardé dans Mes réglages/.test(d0.t),'« Ton point de départ » s’ouvre (aria-expanded, région)');
ok(d0.n===6&&d0.ro.length===1&&/^Apex EOD 50K.*2 micros · fixée par ta Discipline$/.test(d0.ro[0])&&d0.arb===12,'une ligne par compte ; Apex en lecture seule (« '+d0.ro[0]+' ») ; l’arbre de trois types (12 choix)');
const de6=await p.evaluate(()=>({dep:[...document.querySelectorAll('#eq-dep [data-k="dep"]')].map(i=>i.getAttribute('aria-label')).find(l=>/Alpha/.test(l))||'',pl:document.querySelector('#eq-cj-s [data-f="pl-cl-0"]').getAttribute('aria-label')}));
ok(de6.dep==='Taille normale d’Alpha Zero 50K, en micros'&&de6.pl==='Taille du jour d’Apex EOD 50K, en micros','« d’ » devant une voyelle : « '+de6.dep+' », « '+de6.pl+' »');
const coupes=()=>p.evaluate(()=>({cols:getComputedStyle(document.querySelector('#eq-dep .eq-dep-g')).gridTemplateColumns.split(' ').length,n:[...document.querySelectorAll('#eq-dep .eq-dep-l .eq-cj-n b')].filter(b=>b.scrollWidth>b.clientWidth+1).length}));
const dc=await coupes();ok(!dc.n,'« Ton point de départ » : aucun nom de compte coupé');
if(W>1100){await p.setViewportSize({width:940,height:H});await pause(300);const d940=await coupes();await p.setViewportSize({width:W,height:H});await pause(300);
  ok(d940.cols===1&&!d940.n,'à 940 px, « Ton point de départ » sur une colonne, aucun nom coupé')}
ok(await p.evaluate(()=>{const b=EQ.auto.branche;EQ.auto.branche=null;const h=eqDepartHTML();EQ.auto.branche=b;return /class="eq-dep-g seul"/.test(h)&&!/eq-dep-s ar/.test(h)}),'une stratégie sans arbre : ta taille normale seule, sur une colonne');
await p.click('#eq-dep [data-f="dep-tn-1-p"]');await pause(250);
let P1=await p.evaluate(()=>JSON.parse(JSON.stringify(getUserData().eqProfil.taille||null)));
let td1=await p.evaluate(()=>({nb:0,c:EQ.auto.clipsize.cpt['TD-1'].conseil,b:EQ.auto.clipsize.cpt['TD-1'].base,src:EQ.ctx.infos.find(i=>i.nom==='TD-1').baseSrc,
  l:document.querySelectorAll('#eq-dep .eq-dep-l')[1].textContent.replace(/\s+/g,' '),toast:document.getElementById('eq-toast').textContent}));
ok(P1&&JSON.stringify(P1['TD-1'])==='{"n":3,"ct":"micro"}'&&td1.b===3&&td1.src==='Ta stratégie'&&td1.c===1&&/réglée ici/.test(td1.l)&&/Taille normale de Tradeday 50K #1 : 3 micros · gardée dans Mes réglages/.test(td1.toast),
  '+ sur un Tradeday : eqProfil.taille = '+JSON.stringify(P1&&P1['TD-1'])+', sa base 3 (« réglée ici »), son conseil en prudence : 1 micro');
await p.click('#eq-dep [data-f="dep-tn-1-p"]');await pause(250);
td1=await p.evaluate(()=>({c:EQ.auto.clipsize.cpt['TD-1'].conseil,n:getUserData().eqProfil.taille['TD-1'].n}));
ok(td1.n===4&&td1.c===2,'+ encore : 4 micros, son conseil passe à 2 (4 × 0,5 en prudence)');
const tdL=await ligne('Tradeday 50K #1');
ok(tdL&&tdL.taille.v==='2'&&/taille normale/.test(tdL.taille.tip),'le plan suit (2 micros), la bulle dit « ta taille normale »');
await p.click('#eq-dep [data-f="dep-tn-1-r"]');await pause(250);
ok(await p.evaluate(()=>!getUserData().eqProfil.taille&&EQ.auto.clipsize.cpt['TD-1'].conseil===1),'↺ : la taille normale s’efface, retour au carnet');
await p.fill('#eq-dep [data-f="dep-tn-2"]','5');await p.keyboard.press('Tab');await pause(300);
ok(await focusF()==='dep-tn-2-p'&&await p.evaluate(()=>(getUserData().eqProfil.taille||{})['TD-2']&&getUserData().eqProfil.taille['TD-2'].n===5),'une taille normale tapée puis Tab : gardée (5 micros), le focus sur son +');
await p.click('#eq-dep [data-f="dep-tn-2-r"]');await pause(250);
// L'arbre : T2 pour les challenges.
await p.click('#eq-dep [data-f="dep-arb-challenge-2"]');await pause(250);
const ar=await p.evaluate(()=>({a:JSON.stringify(getUserData().eqProfil.arbre),apex:EQ.auto.branche.cpt['MT-APEX'].conseil,td:EQ.auto.branche.cpt['TD-2'].conseil,f:document.activeElement.getAttribute('data-f'),
  on:document.querySelector('#eq-dep [data-f="dep-arb-challenge-2"]').getAttribute('aria-checked')}));
ok(ar.a==='{"challenge":2,"funded":2,"live":3}'&&ar.apex===3&&ar.td===3&&ar.on==='true'&&ar.f==='dep-arb-challenge-2','l’arbre réglé sur place : challenge en T2 → les challenges attendent T3 en prudence ; le choix coché garde le focus');
// Au clavier : ← → passent d'un choix à l'autre sans choisir, Espace choisit.
await p.keyboard.press('ArrowLeft');await pause(80);
const ar2=await p.evaluate(()=>({f:document.activeElement.getAttribute('data-f'),a:getUserData().eqProfil.arbre.challenge}));
await p.keyboard.press('Space');await pause(250);
ok(ar2.f==='dep-arb-challenge-1'&&ar2.a===2&&await p.evaluate(()=>getUserData().eqProfil.arbre.challenge===1),'← déplace le focus sans choisir, Espace choisit (T1 de nouveau)');
await shot('depart');
await p.click('#eq-cj-s [data-f="pl-dep"]');await pause(150);

// ══════════ 7. « Comment ça marche », une seule fois (il remplace la carte d'aide du plan, 7 novembre 2026) ══════════
const ai=await p.evaluate(()=>({vu:!!document.getElementById('eq-guide'),pl:!!document.querySelector('#eq-cj-s .eq-pl-aide'),t:(document.getElementById('eq-guide')||{}).textContent||''}));
ok(ai.vu&&!ai.pl&&/Comment ça marche/.test(ai.t)&&/Valide ton plan/.test(ai.t),'« Comment ça marche » en tête, plus de carte d’aide dans le plan');
await p.click('#eq [data-f="guide-ok"]');await pause(200);
const ai2=await p.evaluate(()=>({vu:!!document.getElementById('eq-guide'),g:getUserData().eqProfil.aide,f:document.activeElement&&document.activeElement.getAttribute('data-f')}));
ok(!ai2.vu&&ai2.g>0&&ai2.f==='h-eq-et1-h','« Compris » : eqProfil.aide écrit, l’explication s’en va, le focus sur la première étape');

// ══════════ 8. « Pourquoi ce feu » : la bande au-dessus des voyants ══════════
const vb=await p.evaluate(()=>{const b=document.getElementById('eq-vos-bar');return {t:[...b.querySelectorAll('.eq-vos-t>h2,.eq-vos-t>span')].map(x=>x.textContent).concat([...b.querySelectorAll('.eq-vos-leg>span')].map(x=>x.lastChild.textContent)).join(' | '),info:!!b.querySelector('[data-f="h-info"][aria-controls="eq-regle"]'),
  srcs:b.querySelectorAll('.eq-src').length,regle:!!b.querySelector('#eq-regle[hidden]'),stp:!!b.querySelector('.eq-stp'),avant:b.nextElementSibling&&b.nextElementSibling.className};
  function nb0(s){return String(s).replace(/\s+/g,' ').trim()}});
ok(vb.t==='Pourquoi ce feu | Les points que Minotor a lus. Un clic ouvre la fiche d’un point. | pour toi | à surveiller | contre toi | hors de la note'&&vb.info&&vb.srcs===5&&vb.regle&&vb.stp&&vb.avant==='eq-vos',
  '« Pourquoi ce feu » : la légende des pastilles, la stratégie, « Comment c’est noté » (replié), les cinq sources, juste au-dessus des voyants ('+vb.t+')');

// ══════════ 9. Valider mon plan : ce qui est affiché est ce qui part ══════════
await p.evaluate(()=>{document.getElementById('eq').scrollTop=0});await pause(100);
await p.click('#eq-fin .eq-go');await pause(300);
const vp=await p.evaluate(()=>{const d=getUserData(),A=d.accounts,k='2026-10-14',j=n=>{const a=A[n],pd=a[a.phase];return (pd.days.find(x=>x.date===k)||{}).risk||null};
  return {n:['MT-APEX','TD-1','TD-2','TD-3','MT-ALPHA','MT-TPT'].filter(j).length,toast:document.getElementById('eq-toast').textContent,etat:nb0((document.querySelector('#eq .eq-posee')||{}).textContent||''),accs:d.rituals[k].accs.length};
  function nb0(s){return String(s).replace(/\s+/g,' ').trim()}});
ok(vp.n===6&&vp.accs===6&&/Prudence · Plan validé · reporté sur 6 comptes · Discipline cochée/.test(vp.toast)&&/^Validé à \d\d:\d\d ?Reporté sur 6 comptes · Discipline cochée$/.test(vp.etat),
  '« Valider mon plan » : reporté sur les six comptes affichés (« '+vp.toast+' » ; « '+vp.etat+' »)');
await p.click('#eq-cj-s [data-f="pl-cl-2-p"]');await pause(200);
ok(await p.evaluate(()=>{const a=getUserData().accounts['TD-2'];return /2 micros/.test(((a.challenge.days.find(x=>x.date==='2026-10-14')||{}).risk||{}).clipsize||'')}),'validé : un réglage se reporte de lui-même (Tradeday #2 à 2 micros sur sa séance)');
await p.click('#eq-cj-s [data-f="pl-cl-2-r"]');await pause(150);

// ══════════ 10. Le chemin : − / + d'un groupe de comptes ; ses réponses au bout ══════════
await p.evaluate(()=>{eqMode('pas');eqPasAller(eqCheminEtapes().indexOf('clipsize'))});await pause(300);
const ch=await p.evaluate(()=>({dit:document.querySelector('#eq .eq-ch-d').textContent,ctl:document.querySelectorAll('#eq .eq-ch-cpt.regl .eq-ch-ctl').length,inp:document.querySelectorAll('#eq .eq-ch-cpt input').length,
  dep:!!document.querySelector('#eq [data-f="ch-dep"]'),vo:!!document.querySelector('#eq [data-f="ch-vo-clipsize"]')}));
ok(/− et \+ la règlent, la note suit/.test(ch.dit)&&ch.ctl>=1&&!ch.inp&&ch.dep&&ch.vo,'le chemin, à la taille : chaque groupe de comptes a son − / + (sans champ), « Régler compte par compte » et « Ton point de départ »');
await shot('chemin_clip');
const chX=()=>p.evaluate(()=>{const b=document.querySelector('#eq [data-f="lot-ch-0-cl-p"]');return b?Math.round(b.getBoundingClientRect().left):null});const chX0=await chX();
await p.click('#eq [data-f="lot-ch-0-cl-p"]');await pause(250);const chX1=await chX();
ok(await p.evaluate(()=>Object.values(EQ.auto.clipsize.cpt).every(r=>r.clip===2&&r.man)&&EQ.mode==='pas')&&chX1===chX0,'+ dans le chemin : chaque compte du groupe d’un micro (2), on reste à l’étape ; le + ne bouge pas ('+chX0+' → '+chX1+' px : ↺ a sa place)');
await p.keyboard.press('ArrowRight');await pause(150);
ok(await p.evaluate(()=>eqCheminEtapes()[EQ.pas]==='clipsize'),'→ sur un − / + du chemin ne change pas d’étape');
await p.click('#eq [data-f="lot-ch-0-cl-r"]');await pause(200);
await p.evaluate(()=>eqPasAller(eqCheminEtapes().length));await pause(300);
const fn=await p.evaluate(()=>({n:document.querySelectorAll('#eq .eq-chp-fin .eq-rps .eq-rp').length,voir:(document.querySelector('#eq [data-f="ch-voir"]')||{}).textContent||''}));
ok(fn.n===4&&/Voir mon plan/.test(fn.voir),'au bout du chemin : les quatre réponses du plan, « Voir mon plan »');
await shot('chemin_fin');
await p.click('#eq [data-f="rpf-entree"]');await pause(500);
ok(await p.evaluate(()=>EQ.mode==='tab'&&!!document.activeElement.closest('.eq-pl-r:not(.tous) [data-col="entree"]')),'un clic sur une réponse au bout du chemin : le tableau, le focus dans l’entrée du premier compte');
await shot('chemin_fin_retour');

// ══════════ 11. La fiche du clip size : six comptes, la note de ta taille sous les comptes ══════════
await p.evaluate(()=>eqVoir('clipsize'));await pause(300);
const fc=await p.evaluate(()=>{const t=document.getElementById('eq-t-clipsize'),n2=t.querySelector('.eq-t-niv2'),cps=t.querySelector('.eq-cps');
  return {n:t.querySelectorAll('.eq-cps>.eq-cp').length,apres:!!(n2&&cps&&(cps.compareDocumentPosition(n2)&Node.DOCUMENT_POSITION_FOLLOWING)),tit:n2&&n2.querySelector('.eq-g-tit').textContent,
    seg:t.querySelectorAll('.eq-t-niv2 .eq-seg3 [role="radio"]').length,dep:!!t.querySelector('[data-f="vf-dep"]'),rond:getComputedStyle(t.querySelector('.eq-cp-v button')).borderRadius}});
ok(fc.n===6&&fc.apres&&fc.tit==='La note de ta taille'&&fc.seg===3&&fc.dep&&fc.rond==='50%','la fiche du clip size : six comptes, « La note de ta taille » dessous, « Ton point de départ », des − / + ronds');
await p.click('#eq [data-f="vf-dep"]');await pause(300);
ok(await p.evaluate(()=>!EQ.voir&&EQ.depOuv&&!document.getElementById('eq-dep').hidden&&!!document.activeElement.closest('#eq-dep')),'« Ton point de départ » depuis la fiche : le tableau revient, le panneau ouvert, le focus dedans');
await p.click('#eq-cj-s [data-f="pl-dep"]');await pause(150);

// ══════════ 12. Les petites lignes des voyants Jour et Retracement ══════════
const vo=await p.evaluate(()=>({jour:(document.querySelector('#eq-vo-jour .eq-vo-d')||{}).textContent||'',ret:(document.querySelector('#eq-vo-retracement .eq-vo-d')||{}).textContent||''}));
ok(/^\+\$273 en moyenne · −1 : CPI$/.test(nb(vo.jour))&&/^marché (directionnel|en rotation|mixte)$/.test(vo.ret),'les petites lignes : Jour « '+nb(vo.jour)+' », Retracement « '+vo.ret+' »');

// ══════════ 13. Rien de natif ni qui déborde ; les cibles au doigt ══════════
const deb=await p.evaluate(()=>{const out=[];document.querySelectorAll('#eq-e1 *,#eq-haut-s *,#eq-cj-s *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('[hidden]'))return;
    const b=e.closest('.eq-rp,.eq-pl-r,.eq-dep,.eq-pl-tab,.eq-jq-c,.eq-et');if(!b||b===e)return;const q=b.getBoundingClientRect();if(r.right>q.right+1||r.left<q.left-1)out.push((e.className&&e.className.baseVal!=null?e.className.baseVal:e.className)||e.tagName)});
  const m=document.getElementById('eq');if(m.scrollWidth>m.clientWidth+1)out.push('défilement horizontal');return [...new Set(out)].slice(0,6)});
ok(!deb.length,'rien ne déborde des trois étapes'+(deb.length?' : '+deb.join(', '):''));
ok(await p.evaluate(()=>!document.querySelectorAll('#eq [title]').length&&!document.querySelectorAll('#eq select').length&&!document.querySelectorAll('#eq input[type=checkbox]').length),'ni title, ni menu natif, ni case native');
if(mobile){
  const petits=await p.evaluate(()=>[...document.querySelectorAll('#eq-e1 button,#eq-haut-s button,#eq-cj-s button,#eq-cj-s input')].filter(b=>b.getClientRects().length&&!b.closest('[hidden]')).map(b=>({c:(b.getAttribute('data-f')||b.className),h:Math.round(b.getBoundingClientRect().height)})).filter(x=>x.h<40));
  ok(!petits.length,'au doigt : chaque commande des trois étapes fait au moins 40 px'+(petits.length?' : '+petits.slice(0,5).map(x=>x.c+' '+x.h).join(' | '):''));
  // « Ton point de départ » et « Comptes visés · N » se lisent en entier (ni coupés, ni sur deux lignes).
  const act=await p.evaluate(()=>[...document.querySelectorAll('#eq-cj-s .eq-pl-act>button>span')].map(s=>({t:s.textContent,coupe:s.scrollWidth>s.clientWidth+1,h:Math.round(s.getBoundingClientRect().height)})));
  ok(act.length===2&&act.every(x=>!x.coupe&&x.h<=22),'au téléphone, « Ton point de départ » et « '+(act[1]&&act[1].t)+' » en entier'+(act.some(x=>x.coupe||x.h>22)?' : '+JSON.stringify(act):''));
  // Un + ne fait rien sauter sous le doigt : ↺ garde sa place dans la ligne Tous, qui ne grandit pas (ni à l'aller, ni au retour).
  const pos=f=>p.evaluate(f=>{const b=document.querySelector('#eq [data-f="'+f+'"]'),e=document.getElementById('eq'),r=b.getBoundingClientRect();
    return {x:Math.round(r.left),y:Math.round(r.top),tous:Math.round(document.querySelector('#eq-cj-s .eq-pl-r.tous').getBoundingClientRect().height)}},f);
  const meme=(a,b)=>a.x===b.x&&a.y===b.y&&a.tous===b.tous;
  await p.evaluate(()=>document.querySelector('#eq [data-f="pl-cl-0-p"]').scrollIntoView({block:'center'}));await pause(150);
  const j0=await pos('pl-cl-0-p');await p.click('#eq [data-f="pl-cl-0-p"]');await pause(200);const j1=await pos('pl-cl-0-p');
  const k0=await pos('pl-br-0-p');await p.click('#eq [data-f="pl-br-0-p"]');await pause(200);const k1=await pos('pl-br-0-p');
  await p.click('#eq [data-f="pl-br-0-r"]');await pause(200);await p.click('#eq [data-f="pl-cl-0-r"]');await pause(200);const j2=await pos('pl-cl-0-p');
  ok(meme(j0,j1)&&meme(k0,k1)&&meme(j0,j2),'au téléphone, un + sur la taille ou l’entrée d’Apex ne fait rien sauter sous le doigt, même quand ce qui joue aujourd’hui change plus haut (son + à la même place de l’écran et la ligne Tous immobiles : '+[j0,j1,j2].map(o=>o.y+'/'+o.tous).join(' → ')+'), ↺ non plus');
}
if(carte){const cc=await p.evaluate(()=>{const r=document.querySelector('#eq-cj-s .eq-cj-l>.eq-cj-r'),l=r.querySelector('.eq-pl-l');return {th:getComputedStyle(document.querySelector('#eq .eq-pl-th')).display,l:l&&getComputedStyle(l).display}});
  ok(cc.th==='none'&&cc.l!=='none','sous 1 100 px : le plan en cartes, chaque réglage dit son nom');
  // Les réglages d'une carte partent du même bord : les − l'un sous l'autre (la ligne Tous comprise).
  const al=await p.evaluate(()=>[document.querySelector('#eq-cj-s .eq-pl-r.tous'),document.querySelector('#eq-cj-s .eq-cj-l>.eq-cj-r')].map(r=>{
    const x=[...r.querySelectorAll(':scope>.eq-pl-c')].map(c=>{const b=c.querySelector('.eq-cp-v button');return b?Math.round(b.getBoundingClientRect().left):null}).filter(v=>v!=null);
    return x.length?Math.max(...x)-Math.min(...x):99}));
  ok(al.every(e=>e<=1),'en cartes, les − de chaque carte l’un sous l’autre (écarts '+al.join(' et ')+' px)')}
await p.evaluate(()=>{const s=document.getElementById('eq-cj-s');s.scrollIntoView({block:'start'})});await pause(200);await shot('plan_cartes');

// Un autre jour, le plan ne dit pas « aujourd’hui » : demain (« ne valent que pour demain »), vendredi 16 (« ce jour-là »).
const autreJour=async n=>{await p.evaluate(n=>eqAller(eqDecale(eqAuj(),n)),n);await pause(300);await p.clock.runFor(1500);await pause(300);
  return p.evaluate(()=>{EQ.depOuv=true;eqRendre();return {fen:[...document.querySelectorAll('#eq-cj-s [data-f="rp-fen"] .eq-rp-s')].map(x=>x.textContent).join(' | '),dep:(document.querySelector('#eq-dep .eq-dep-t')||{}).textContent||''}})};
const dj1=await autreJour(1),dj2=await autreJour(2);
await p.evaluate(()=>{EQ.depOuv=false;eqAller(eqAuj())});await pause(300);await p.clock.runFor(1500);await pause(300);
ok(/ne valent que pour demain\./.test(dj1.dep)&&/pas d’annonce forte ce jour-là/.test(dj2.fen)&&/ne valent que pour ce jour-là\./.test(dj2.dep)&&!/aujourd’hui/.test(dj1.fen+dj1.dep+dj2.fen+dj2.dep),
  'un autre jour : « '+nb(dj1.dep).replace(/^.*Les/,'Les')+' » ; vendredi 16 : « '+nb(dj2.fen)+' »');

// ══════════ 14. Le mouvement réduit ══════════
await p.emulateMedia({reducedMotion:'reduce'});await pause(100);
await p.evaluate(()=>{document.getElementById('eq').scrollTop=0});
await p.click('#eq-cj-s [data-f="rp-ampl"]');await pause(150);
ok(await p.evaluate(()=>!document.querySelector('#eq-cj-s[class*="eq-pl-flash"]')&&getComputedStyle(document.querySelector('#eq .eq-rp')).transitionDuration.split(',').every(x=>parseFloat(x)===0)),'mouvement réduit : ni éclat de colonne ni transition');
await p.emulateMedia({reducedMotion:'no-preference'});

// ══════════ 15. La première fois : l'accueil, puis les questions ══════════
await p.evaluate(()=>fermerRituel());await pause(200);
await p.evaluate(DONNEES,false);await pause(200);
await ouvrirEq();
const acc=()=>p.evaluate(()=>{const c=document.getElementById('eq-cfg');if(!c)return null;return {intro:c.classList.contains('intro'),h:(c.querySelector('h2')||{}).textContent,sur:(c.querySelector('.eq-cfg-sur')||{}).textContent,
  prog:c.querySelectorAll('.eq-cfg-prog li').length,go:(c.querySelector('.eq-cfg-go')||{}).textContent,pas:(c.querySelector('.eq-cfg-passer')||{}).textContent,li:c.querySelectorAll('.eq-cfg-intro li').length,
  focus:document.activeElement&&document.activeElement.id,et:EQ.cfg.etape}});
let w0=await acc();
ok(w0&&w0.intro&&w0.h==='Ton plan de risque, prêt chaque matin'&&/Bienvenue dans Ma stratégie/.test(w0.sur)&&!w0.prog&&w0.li===3&&/Régler en une minute/.test(w0.go)&&/Commencer avec la stratégie conseillée/.test(w0.pas)&&w0.focus==='eq-cfg-h',
  'la première fois : l’accueil (« '+(w0&&w0.h)+' », trois lignes, sans progression), « Régler en une minute » et « Commencer avec la stratégie conseillée »');
await shot('accueil');
await p.keyboard.press('Enter');await pause(250);
let w1=await acc();
ok(w1&&!w1.intro&&w1.et===0&&/Quelle est ta stratégie/.test(w1.h)&&w1.prog>0,'Entrée : la première question (« '+(w1&&w1.h)+' »)');
await p.keyboard.press('Escape');await pause(200);
w1=await acc();ok(w1&&w1.intro,'Échap à la première question : retour à l’accueil');
await p.keyboard.press('Escape');await pause(200);
ok(await p.evaluate(()=>!document.getElementById('eq').classList.contains('on')&&!getUserData().eqProfil&&!getUserData().rituals['2026-10-14']),'Échap à l’accueil : Ma stratégie se ferme sans rien écrire');
await ouvrirEq();
await p.click('#eq-cfg .eq-cfg-passer');await pause(300);await p.clock.runFor(300);await pause(200);
ok(await p.evaluate(()=>{const P=getUserData().eqProfil;return P&&P.passe===true&&!document.getElementById('eq-cfg')}),'« Commencer avec la stratégie conseillée » : la stratégie conseillée, passée');
ok(await p.evaluate(()=>!!document.getElementById('eq-guide')),'puis « Comment ça marche », une fois');
await p.evaluate(()=>fermerRituel());await pause(150);

// ══════════ 16. Beaucoup de comptes ══════════
await empireGros(p);
await p.evaluate(()=>{const d=getUserData();d.eqProfil={v:1,strat:'minotor',marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'reduis',maj:'x',guide:1}});
await ouvrirEq();
const eg=await p.evaluate(()=>{const s=document.getElementById('eq-cj-s'),A=getUserData().accounts,n=Object.keys(A).filter(k=>(A[k].state||'active')==='active').length;
  return {n,lignes:s.querySelectorAll('.eq-cj-l>.eq-cj-r').length,tous:!!s.querySelector('.eq-pl-r.tous'),plus:(s.querySelector('[data-f="cj-plus"]')||{}).textContent||'',accs:EQ.f.accs.length}});
ok(eg.tous&&eg.lignes===(etroit?4:6)&&new RegExp('^'+(eg.n-(etroit?4:6))+' autres$').test(nb(eg.plus))&&eg.accs===eg.n,eg.n+' comptes : la ligne Tous, '+eg.lignes+' lignes puis « '+nb(eg.plus)+' », tous visés d’office');
await p.click('#eq-cj-s [data-f="lot-tous-cl-p"]');await pause(400);
const egM=await p.evaluate(()=>Object.values(EQ.f.cpt).filter(c=>c.clipsize&&c.clipsize.man).length);
ok(egM===eg.n,'Tous + : '+egM+' saisies, une par compte');
await shot('empire');
await p.evaluate(()=>fermerRituel());

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
