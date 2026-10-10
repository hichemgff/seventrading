// L'équation du risque : ouverture (bouton, palette), les douze paramètres en tuiles, l'automatique
// (macro, volatilité, jour, heure, clip size, où on se situe, amplitude) avec sa source, une valeur
// changée à la main jamais écrasée, score et feu, avis proposé, report sur les comptes (jour.risk),
// règle de la Discipline cochée, historique (feu ↔ P&L), pas à pas au clavier, sans API (repli),
// rien ne déborde, aucune fenêtre native, aucune erreur.
//   node equation.mjs [1440 900]      (et 390 844 pour mobile)
// Les fonctions Vercel (api/agenda, api/marche) sont simulées ; l'heure est figée au mercredi
// 14 octobre 2026, 08:40 à Paris (un CPI à 14:30).
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8493,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=async(n,o)=>p.screenshot(Object.assign({path:S+'shots/eq_'+n+'_'+W+'.png'},o||{}));
const AUJ='2026-10-14';
const T0=Date.parse('2026-10-14T06:40:00Z');       // 08:40 à Paris
const evt=(titre,iso,impact,prevu='',prec='')=>({id:'t'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
const agenda={t:T0,evts:[
  evt('ISM Services PMI','2026-10-12T14:00:00Z','Medium','55.1','55.4'),
  evt('CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.4%'),
  evt('Core CPI m/m','2026-10-14T12:30:00Z','High','0.3%','0.3%'),
  evt('Crude Oil Inventories','2026-10-14T14:30:00Z','Medium','-1.2M','2.1M'),
  evt('FOMC Member Waller Speaks','2026-10-14T17:00:00Z','Medium'),
  evt('PPI m/m','2026-10-15T12:30:00Z','High','0.2%','0.1%'),
  {id:'eur',titre:'ECB President Speaks',pays:'EUR',ts:Date.parse('2026-10-14T09:00:00Z'),impact:'High',prevu:'',prec:''}
]};
const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:[pc,p]});
const cotes={t:T0,cotes:{NQ:cote(31000,30976),ES:cote(7828.5,7817.25),VIX:cote(16.2,16.9),VXN:cote(21.98,21)}};
let niveaux={t:T0,niveaux:{
  NQ:{jour:AUJ,prix:31000,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:31369.75,b:30792,o:31234,c:30976},nuit:{h:31072.5,b:30953},ouverture:null,seance:null,ib:null},
  ES:{jour:AUJ,prix:7828.5,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-13',h:7850,b:7783,o:7827.25,c:7817.25},nuit:{h:7830.5,b:7817},ouverture:null,seance:null,ib:null}}};
let api=true;
await p.route(/\/api\/(agenda|marche)/,r=>{
  if(!api)return r.fulfill({status:502,contentType:'application/json',body:'{"erreur":"indisponible"}'});
  const u=new URL(r.request().url()),q=u.searchParams.get('q');
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(/agenda/.test(u.pathname)?agenda:q==='niveaux'?niveaux:cotes)});
});

// ── Les données : trois comptes reliés au comparateur, des séances, des carnets, la Discipline, des équations passées ──
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const j=(date,pl)=>({pl,date,notes:'',validated:true,status:'',sessions:[],score:3});
  // Des trades : entrées de 15:31 à 16:40 (heure de Paris), surtout à 2 contrats.
  const tr=Array.from({length:24},(_,i)=>{const m=931+Math.round(i*69/23);return {id:'t'+i,sym:'MNQZ6',qty:i%6===0?3:2,sens:'L',ent:21000,sor:21004,brut:i%4===0?-12:16,
    date:['2026-09-16','2026-09-23','2026-09-30','2026-10-07'][i%4],t0:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':10',t1:'16:59:00',sec:60}});
  const accounts={
    'MT-ALPHA':{propFirm:'Alpha Futures',displayName:'Alpha Zero 50K',size:50000,phase:'funded',state:'active',cpf:{f:'alpha',p:'zero',t:50000,type:'fin'},
      challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-07',420),j('2026-10-08',-180),j('2026-10-12',310)]},createdAt:'2026-09-20T09:00:00Z'},
    'MT-APEX':{propFirm:'Apex Trader Funding',displayName:'Apex EOD 50K',size:50000,phase:'challenge',state:'active',cpf:{f:'apex',p:'eod',t:50000,type:'eval'},
      challenge:{target:3000,days:[j('2026-09-16',380),j('2026-09-23',-120),j('2026-09-30',260),j('2026-10-07',150),j('2026-10-05',-300),j('2026-10-06',90)],tv:{trades:tr}},funded:{target:250,days:[]},createdAt:'2026-09-01T09:00:00Z'},
    'MT-TPT':{propFirm:'Take Profit Trader',displayName:'TPT Pro 50K',size:50000,phase:'funded',live:true,state:'active',cpf:{f:'tpt',p:'pro',t:50000,type:'fin'},
      challenge:{target:3000,days:[]},funded:{target:250,days:[j('2026-10-13',-90)]},createdAt:'2026-09-01T09:00:00Z'},
    'MT-OLD':{propFirm:'Apex Trader Funding',displayName:'Apex cramé',size:50000,phase:'challenge',state:'blown',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}
  };
  // Des challenges en plus : au-delà de huit comptes actifs, le report se replie.
  for(let i=1;i<=7;i++)accounts['TD-'+i]={propFirm:'Tradeday',displayName:'Tradeday 50K #'+i,size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{target:250,days:[]}};
  const n=(niv,val)=>({niv,val,auto:false});
  const tous=(lv)=>Object.fromEntries(RISK_PARAMS.map((p,i)=>[p.id,{niv:lv[i]}]));
  const rituals={
    '2026-10-07':{eq:{amplitude:'Franche'},accs:['MT-APEX','MT-ALPHA'],n:tous([2,2,2,2,2,2,2,1,1,2,2,1]),posee:1},
    '2026-10-08':{eq:{amplitude:'Limite'},accs:['MT-ALPHA'],n:tous([1,1,1,1,1,2,1,1,1,1,1,0]),posee:1},
    '2026-10-09':{eq:{amplitude:'Insuffisante'},accs:['MT-APEX'],n:tous([0,0,1,0,0,1,0,1,1,0,1,0]),posee:1},
    // Une équation d'autrefois : des textes seulement.
    '2026-10-12':{eq:{amplitude:'Franche · 140 pts',dynamique:'Explosive',matelas:'Épais',retracement:'Net',jour:'Favorable',heure:'Prime time',volatilite:'Idéale',
      carnet:'Pour moi',clipsize:'Standard · 2 contrats',position:'Extrême de zone',branche:'T1',macro:'Dégagé',avis:'Bonne journée en vue.'},accs:['MT-APEX','MT-ALPHA']},
    '2026-10-13':{eq:{amplitude:'De la place au-dessus, je surveille',dynamique:'Molle'},accs:['MT-APEX','MT-ALPHA']}
  };
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts,rituals,
    liens:[{id:'g1',nom:'Duo Apex Alpha',comptes:['MT-APEX','MT-ALPHA']}]}));
  const R=riskData();
  R.regles=[{id:'r1',label:'Équation du risque remplie',desc:'Les douze paramètres posés avant d’entrer en séance.',accounts:[],jours:[]},
    {id:'r2',label:'Pas de revenge trading',desc:'',accounts:[],jours:[]}];
  R.comptes['MT-APEX']={horaires:[{de:'15:30',a:'18:00'}],clip:2,parJour:{}};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  try{localStorage.removeItem('jd-mt')}catch(_){}
});
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('dashboard'));await p.waitForTimeout(700);

// ── 1. Le bouton à côté de la bascule de phase ──
const bt=await p.evaluate(()=>{const b=document.querySelector('.phase-rit');return b&&{vu:b.getClientRects().length>0,txt:b.textContent.trim(),tip:b.getAttribute('data-tip'),title:b.hasAttribute('title')}});
ok(bt&&bt.vu&&/ÉQUATION DU RISQUE|Équation du risque/i.test(bt.txt)&&!bt.title,'le bouton « Équation du risque » est là : '+(bt&&bt.txt));
await p.click('.phase-rit');await p.waitForTimeout(300);await p.clock.runFor(600);await p.waitForTimeout(250);
const s0=await p.evaluate(()=>{const e=document.getElementById('eq');return {on:e.classList.contains('on'),pos:getComputedStyle(e).position,z:+getComputedStyle(e).zIndex,
  tuiles:document.querySelectorAll('#eq .eq-t').length,segs:document.querySelectorAll('#eq .eq-seg').length,ancien:!!document.querySelector('.jdr.on'),
  scroll:getComputedStyle(document.body).overflow,date:document.querySelector('#eq .eq-date span').textContent,
  srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent)}});
ok(s0.on&&s0.pos==='fixed'&&s0.z>=2000&&!s0.ancien,'l’écran s’ouvre en plein écran, au-dessus de l’app (l’ancien écran .jdr ne sert plus)');
ok(s0.tuiles===12&&s0.segs===12,'les douze paramètres : 12 tuiles, 12 segments de la roue');
ok(/Aujourd’hui/.test(s0.date)&&/mercredi 14 octobre/.test(s0.date),'la journée : '+s0.date);
ok(s0.scroll==='hidden','la page derrière ne défile plus');
ok(s0.srcs.filter(x=>/^ok:/.test(x)).length===5,'cinq sources au vert : '+s0.srcs.join(' | '));
const noms=await p.evaluate(()=>[...document.querySelectorAll('#eq .eq-t .eq-t-n b')].map(b=>b.textContent).join('|'));
ok(noms==='Amplitude|Dynamique|Matelas|Retracement|Jour|Heure|Volatilité|Tendance au carnet|Clip size|Où on se situe|Branche de l\'arbre|Contexte macro','les noms gardés, dans l’ordre');
const opts=await p.evaluate(()=>[...document.querySelectorAll('#eq-t-macro .eq-n span')].map(s=>s.textContent).join('/'));
ok(opts==='News majeure/Calme relatif/Dégagé','les trois niveaux gardés (macro : '+opts+')');

// ── 2. L'automatique, avec sa source ──
const tuile=id=>p.evaluate(id=>{const t=document.getElementById('eq-t-'+id),on=t.querySelector('.eq-n.on');
  return {niv:on?on.textContent:'',cls:t.className,badge:(t.querySelector('.eq-badge')||{}).textContent||'',val:(t.querySelector('.eq-val-t')||{}).textContent||(t.querySelector('.eq-val input')||{}).value||'',
    det:(t.querySelector('.eq-det')||{}).textContent||''}},id);
const comptes=await p.evaluate(()=>EQ.f.accs.slice().sort().join(','));
ok(comptes==='MT-ALPHA,MT-APEX','les comptes de la dernière équation sont repris : '+comptes);
let m=await tuile('macro');
ok(m.niv==='News majeure'&&/Forex Factory/.test(m.badge)&&/14:30/.test(m.val)&&/CPI/.test(m.val),'macro : '+m.niv+' · '+m.val+' ('+m.badge+')');
ok(/14:30CPI m\/m/.test(m.det.replace(/\s/g,'').replace('m/m','m/m'))||/14:30/.test(m.det)&&/Inflation/.test(m.det),'macro : les annonces du jour à l’heure de Paris, avec leur glose');
ok(!/ECB/.test(m.det),'macro : seulement les annonces américaines');
ok(/Alpha Zero 50K/.test(m.det)&&/14:28/.test(m.det)&&/14:32/.test(m.det),'macro : la règle news de la firme (Alpha : flat de 14:28 à 14:32)');
let v=await tuile('volatilite');
ok(v.niv==='Idéale'&&/VXN/.test(v.badge)&&/VXN 21,98/.test(v.val),'volatilité : '+v.niv+' · '+v.val+' ('+v.badge+')');
let jr=await tuile('jour');
ok(jr.niv==='Favorable'&&/Tes séances/.test(jr.badge)&&/mercredi/.test(jr.val)&&/4 séances/.test(jr.det),'jour : '+jr.niv+' · '+jr.det.slice(-80));
let hr=await tuile('heure');
ok(hr.niv==='Prime time'&&/discipline/i.test(hr.badge)&&/15:30 → 18:00/.test(hr.val)&&/meilleure heure/.test(hr.det),'heure : '+hr.niv+' · '+hr.val+' · '+hr.det.slice(-70));
let cl=await tuile('clipsize');
ok(cl.niv==='Standard'&&cl.val==='2'&&/discipline/i.test(cl.badge)&&/clip habituel/.test(cl.det),'clip size : '+cl.niv+' · '+cl.val+' ('+cl.badge+')');
let po=await tuile('position');
ok(po.niv==='Milieu de range'&&/Niveaux NQ/.test(po.badge)&&/36 %/.test(po.val),'où on se situe : '+po.niv+' · '+po.val);
let am=await tuile('amplitude');
ok(am.niv==='Insuffisante'&&am.val==='120'&&/Nuit NQ/.test(am.badge),'amplitude : '+am.niv+' · '+am.val+' pts ('+am.badge+')');
const manuels=await p.evaluate(()=>['dynamique','matelas','retracement','carnet','branche'].map(id=>document.querySelector('#eq-t-'+id+' .eq-badge')?'auto':'').join(''));
ok(manuels==='','dynamique, matelas, retracement, carnet, branche : au trader');
const h0=await p.evaluate(()=>({t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent}));
ok(/Encore 5 à régler/.test(h0.t)&&/^7\/12réglés$/.test(h0.c),'sept réglés tout seuls, le feu attend : '+h0.t+' · '+h0.c);
await shot('auto');

// ── 3. Régler les cinq autres d'un clic : score et feu ──
for(const [id,i] of [['dynamique',2],['matelas',2],['retracement',2],['carnet',2],['branche',2]]){
  await p.click('#eq-t-'+id+' .eq-n.n'+i);await p.waitForTimeout(60);
}
let f=await p.evaluate(()=>({titre:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,
  lampe:(document.querySelector('#eq .eq-lampe.on')||{}).className,avis:document.getElementById('eq-avis').value,cpt:document.querySelector('#eq .eq-cpt').textContent,
  segs:[...document.querySelectorAll('#eq .eq-seg')].map(g=>g.getAttribute('class').split(' ')[1]).join(','),
  fiche:getUserData().rituals['2026-10-14']}));
ok(/Prudence/.test(f.titre)&&/17\/24/.test(f.c)&&/prudence/.test(f.lampe),'17 / 24 et trois au rouge : prudence ('+f.titre+')');
ok(/3 au rouge/.test(f.cpt)&&/7 automatiques/.test(f.cpt),'les compteurs : '+f.cpt);
ok(f.segs==='n0,n2,n2,n2,n2,n2,n2,n2,n1,n0,n2,n0','la roue suit les niveaux : '+f.segs);
ok(/^Prudence \(17\/24\) — demi-taille\. 1 contrat au lieu de 2\. Au rouge : Amplitude, Où on se situe, Contexte macro \(14:30 CPI/.test(f.avis),'avis proposé d’après le feu : '+f.avis);
ok(f.fiche&&f.fiche.n.macro.auto===true&&f.fiche.n.macro.src==='Forex Factory'&&/^News majeure · 14:30 CPI/.test(f.fiche.eq.macro)&&f.fiche.feu==='prudence'&&f.fiche.score===17,
  'la fiche est écrite : texte lisible « '+(f.fiche&&f.fiche.eq.macro)+' », niveaux et source gardés');
ok(f.fiche&&f.fiche.eq.clipsize==='Standard · 2 contrats'&&f.fiche.eq.amplitude==='Insuffisante · 120 pts','textes composés : « '+(f.fiche&&f.fiche.eq.clipsize)+' », « '+(f.fiche&&f.fiche.eq.amplitude)+' »');

// ── 4. Une valeur changée à la main n'est plus écrasée ──
await p.click('#eq-t-amplitude .eq-n.n2');await p.waitForTimeout(80);
await p.fill('#eq-t-amplitude .eq-val input','160');await p.press('#eq-t-amplitude .eq-val input','Tab');await p.waitForTimeout(80);
await p.fill('#eq-t-amplitude .eq-note','belle jambe à l’ouverture de Londres');await p.waitForTimeout(500);await p.clock.runFor(500);
// Les niveaux bougent : la source est relue.
niveaux=JSON.parse(JSON.stringify(niveaux));niveaux.niveaux.NQ.prix=31350;niveaux.niveaux.NQ.nuit={h:31120,b:31060};
await p.evaluate(()=>{EQ.src.niveaux.t=0;if(typeof MT!=='undefined')MT.niveaux.t=0;eqSources()});await p.clock.runFor(400);await p.waitForTimeout(300);
am=await tuile('amplitude');po=await tuile('position');
f=await p.evaluate(()=>({c:document.querySelector('#eq .eq-r-c').textContent,t:document.querySelector('#eq .eq-titre').textContent,eq:getUserData().rituals['2026-10-14'].eq.amplitude}));
ok(am.niv==='Franche'&&am.val==='160'&&/Ta saisie/.test(am.badge),'amplitude réglée à la main (Franche, 160 pts) : la source relue ne l’écrase pas');
ok(f.eq==='Franche · 160 pts — belle jambe à l’ouverture de Londres','le texte reporté : « '+f.eq+' »');
ok(po.niv==='Extrême de zone'&&/Niveaux NQ/.test(po.badge),'« où on se situe », resté automatique, suit la source : '+po.niv+' · '+po.val);
ok(/Feu vert/.test(f.t)&&/21\/24/.test(f.c),'deux rouges de moins : '+f.t+' '+f.c);
// ↺ : rendre à la source, puis reprendre la main
await p.click('#eq-t-amplitude button.eq-badge');await p.waitForTimeout(100);
am=await tuile('amplitude');
ok(am.niv==='Insuffisante'&&/Nuit NQ/.test(am.badge)&&am.val==='60','↺ rend l’amplitude à sa source : '+am.niv+' · '+am.val+' pts');
await p.click('#eq-t-amplitude .eq-n.n2');await p.waitForTimeout(80);
// Le clip size : la valeur change, le niveau suit la taille de référence
await p.click('#eq-t-clipsize .eq-val button:last-of-type');await p.waitForTimeout(80);
cl=await tuile('clipsize');
ok(cl.val==='3'&&cl.niv==='Trop gros','3 contrats pour une référence à 2 : trop gros');
await p.click('#eq-t-clipsize .eq-val button:first-of-type');await p.click('#eq-t-clipsize .eq-val button:first-of-type');await p.waitForTimeout(80);
cl=await tuile('clipsize');
ok(cl.val==='1'&&cl.niv==='Prudent','1 contrat : prudent');
f=await p.evaluate(()=>({t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,avis:document.getElementById('eq-avis').value}));
ok(/Feu vert/.test(f.t)&&/22\/24/.test(f.c)&&/^Feu vert \(22\/24\) — taille normale\. Au rouge : Contexte macro/.test(f.avis),'feu vert, avis proposé : '+f.avis);

// ── 5. L'avis global : réécrit, il n'est plus remplacé ; « Reprendre la proposition » ──
await p.fill('#eq-avis','Feu vert, mais flat avant le CPI de 14:30.');await p.waitForTimeout(450);await p.clock.runFor(450);
await p.click('#eq-t-carnet .eq-n.n1');await p.waitForTimeout(100);
f=await p.evaluate(()=>({avis:document.getElementById('eq-avis').value,eq:getUserData().rituals['2026-10-14'].eq.avis,rep:!!document.querySelector('#eq .eq-avis-h .eq-lien')}));
ok(f.avis==='Feu vert, mais flat avant le CPI de 14:30.'&&f.eq===f.avis&&f.rep,'l’avis du trader reste quand un niveau change');
await p.click('#eq .eq-avis-h .eq-lien');await p.waitForTimeout(100);
f=await p.evaluate(()=>document.getElementById('eq-avis').value);
ok(/^Feu vert \(21\/24\)/.test(f),'« Reprendre la proposition » : '+f.slice(0,40));
await p.click('#eq-t-carnet .eq-n.n2');await p.waitForTimeout(80);

// ── 6. Le report : comptes en pastilles, groupe linké, et « Poser l'équation » ──
const r0=await p.evaluate(()=>({long:!!document.querySelector('#eq .eq-rep.long'),chips:[...document.querySelectorAll('#eq .eq-rep .eq-chip:not(.grp)')].map(c=>c.textContent),
  plus:(document.querySelector('#eq .eq-rep-plus')||{}).textContent}));
ok(r0.long&&r0.chips.length===2&&/Choisir|Changer/.test(r0.plus),'11 comptes actifs : les comptes visés seulement ('+r0.chips.join(', ')+'), « '+r0.plus+' »');
await p.click('#eq .eq-rep-plus');await p.waitForTimeout(100);
const r1=await p.evaluate(()=>({ph:[...document.querySelectorAll('#eq .eq-rep .eq-ph')].map(e=>e.textContent),n:document.querySelectorAll('#eq .eq-rep .eq-chip:not(.grp)').length,
  grp:(document.querySelector('#eq .eq-chip.grp')||{}).className||'',cram:[...document.querySelectorAll('#eq .eq-rep .eq-chip')].some(c=>/cramé/.test(c.textContent)),logos:document.querySelectorAll('#eq .eq-rep .eq-chip .jd-flogo').length}));
ok(r1.ph.join(',')==='Challenges,Financés,Live'&&r1.n===10&&!r1.cram,'la liste par phase, comptes actifs seulement ('+r1.n+')');
ok(/ on/.test(r1.grp),'le groupe linké est allumé (ses deux comptes sont visés)');
ok(r1.logos>=3,'les logos des firmes ('+r1.logos+')');
await p.click('#eq .eq-chip[data-n="MT-TPT"]');await p.waitForTimeout(100);
await shot('report');
await p.click('#eq .eq-go');await p.waitForTimeout(200);
const pz=await p.evaluate(()=>{const d=getUserData(),j=n=>{const a=d.accounts[n],pd=a[a.phase];return (pd.days.find(x=>x.date==='2026-10-14')||{}).risk||null};
  return {apex:j('MT-APEX'),tpt:j('MT-TPT'),td:j('TD-1'),dsc:(riskData().days['2026-10-14']||{}).checks||{},v:(riskData().days['2026-10-14']||{}).verdict,
    toast:document.getElementById('eq-toast').textContent,posee:document.querySelector('#eq .eq-poser-t').textContent,f:d.rituals['2026-10-14']}});
ok(pz.apex&&/^News majeure · 14:30 CPI/.test(pz.apex.macro)&&pz.apex.amplitude==='Franche · 60 pts — belle jambe à l’ouverture de Londres'&&/^Feu vert/.test(pz.apex.avis)&&pz.tpt&&pz.tpt.clipsize==='Prudent · 1 contrat'&&!pz.td,
  'reportée dans jour.risk des comptes visés (Apex, Alpha, TPT), pas des autres');
ok(pz.dsc['rule:r1']===true&&!pz.dsc['rule:r2']&&pz.v==='ko','Discipline : « Équation du risque remplie » cochée pour aujourd’hui (verdict '+pz.v+')');
ok(/Feu vert · Équation posée · reportée sur 3 comptes · Discipline cochée/.test(pz.toast)&&/Posée à 08:4\d/.test(pz.posee)&&pz.f.posee>0,'« '+pz.toast+' » · '+pz.posee);
await shot('pose');
// La fiche du compte relit l'équation (textes)
const fiche=await p.evaluate(()=>{const d=getUserData().accounts['MT-APEX'].challenge.days.find(x=>x.date==='2026-10-14');return dayRiskCount(d)});
ok(fiche===12,'la fiche du compte compte 12 / 12 paramètres');

// ── 7. Le pas à pas, au clavier ──
await p.click('#eq .eq-rail button:nth-child(2)');await p.waitForTimeout(200);
let ps=await p.evaluate(()=>({on:!!document.querySelector('#eq .eq-pas'),nom:(document.querySelector('#eq .eq-pas-nom')||{}).textContent,num:(document.querySelector('#eq .eq-pas-num')||{}).textContent}));
ok(ps.on&&/Avis global/.test(ps.nom),'pas à pas : tout est réglé, il s’ouvre sur l’avis global');
await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,num:document.querySelector('#eq .eq-pas-num').textContent}));
ok(ps.nom==='Branche de l\'arbre'&&/^11/.test(ps.num),'← : '+ps.num+' '+ps.nom);
await p.keyboard.press('2');await p.waitForTimeout(500);await p.clock.runFor(400);await p.waitForTimeout(150);
ps=await p.evaluate(()=>({nom:document.querySelector('#eq .eq-pas-nom').textContent,br:getUserData().rituals['2026-10-14'].eq.branche}));
ok(ps.br==='T2 – T3'&&ps.nom==='Contexte macro','« 2 » règle Branche sur T2 – T3 et passe au suivant ('+ps.nom+')');
await shot('pas');
await p.keyboard.press('1');await p.waitForTimeout(80);await p.clock.runFor(400);await p.waitForTimeout(100);
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ps=await p.evaluate(()=>({pas:!!document.querySelector('#eq .eq-pas'),on:document.getElementById('eq').classList.contains('on')}));
ok(!ps.pas&&ps.on,'Échap : retour au tableau, l’équation reste ouverte');
await p.click('#eq-t-branche .eq-n.n2');await p.waitForTimeout(80);

// ── 8. L'historique : feux et P&L du jour ──
const hs=await p.evaluate(()=>({cases:Object.fromEntries([...document.querySelectorAll('#eq .eq-j')].map(b=>[b.textContent,b.className])),
  ph:document.querySelector('#eq .eq-hist-ph').textContent,fr:[...document.querySelectorAll('#eq .eq-fr-l')].map(l=>l.textContent),rr:[...document.querySelectorAll('#eq .eq-rr li')].map(l=>l.textContent)}));
ok(/ vert/.test(hs.cases['7'])&&/ prudence/.test(hs.cases['8'])&&/ stop/.test(hs.cases['9'])&&/ vert/.test(hs.cases['12'])&&/ part/.test(hs.cases['13'])&&/ vert/.test(hs.cases['14']),
  'la mosaïque : 7 vert, 8 prudence, 9 stop, 12 vert (relu de ses textes), 13 incomplet, 14 vert');
ok(/Les jours au feu vert, tu fais en moyenne \+\$440/.test(hs.ph)&&/en prudence, −\$180/.test(hs.ph),'feu ↔ P&L : '+hs.ph);
ok(/Stop/.test(hs.fr[2])&&/1 sans trader/.test(hs.fr[2]),'le stop du 9 : pas tradé ('+hs.fr[2]+')');
ok(hs.rr.length&&/Contexte macro/.test(hs.rr[0]),'le plus souvent au rouge : '+hs.rr.join(' · '));
if(!mobile)await p.evaluate(()=>document.querySelector('#eq .eq-hist').scrollIntoView({block:'start'}));
else await p.evaluate(()=>document.querySelector('#eq .eq-hist').scrollIntoView({block:'start'}));
await p.waitForTimeout(150);await shot('hist');
// Un clic sur le 12 : l'équation d'autrefois, relue
await p.click('#eq .eq-j.vert >> text="12"');await p.waitForTimeout(200);
const vieux=await p.evaluate(()=>({k:EQ.k,t:document.querySelector('#eq .eq-titre').textContent,c:document.querySelector('#eq .eq-r-c').textContent,
  am:(document.querySelector('#eq-t-amplitude .eq-n.on')||{}).textContent,amv:document.querySelector('#eq-t-amplitude .eq-val input').value,
  b:(document.querySelector('#eq-t-amplitude .eq-badge')||{}).textContent,avis:document.getElementById('eq-avis').value,vol:document.querySelector('#eq-t-volatilite .eq-n.on').textContent}));
ok(vieux.k==='2026-10-12'&&/Feu vert/.test(vieux.t)&&/23\/24/.test(vieux.c)&&vieux.am==='Franche'&&vieux.amv==='140'&&vieux.b==='Relu'&&vieux.avis==='Bonne journée en vue.','l’équation d’autrefois (textes) est relue : '+vieux.t+' '+vieux.c);
ok(vieux.vol==='Idéale','un autre jour : la volatilité du jour n’écrase pas ce qui était écrit');
await p.click('#eq .eq-jour .eq-rond >> nth=1');await p.waitForTimeout(150);
const v13=await p.evaluate(()=>({k:EQ.k,note:document.querySelector('#eq-t-amplitude .eq-note').value,dyn:(document.querySelector('#eq-t-dynamique .eq-n.on')||{}).textContent}));
ok(v13.k==='2026-10-13'&&v13.note==='De la place au-dessus, je surveille'&&v13.dyn==='Molle','un texte libre d’autrefois devient la note ; « Molle » est relu');
await p.click('#eq .eq-jour .eq-pil');await p.waitForTimeout(150);
ok(await p.evaluate(()=>EQ.k==='2026-10-14'),'« Aujourd’hui » revient au jour');

// ── 9. Rien ne déborde ──
for(const y of [0,1]){
  const deb=await p.evaluate(()=>{const m=document.getElementById('eq'),out=[];
    m.querySelectorAll('.eq-t *,.eq-haut *,.eq-bloc *').forEach(e=>{const b=e.closest('.eq-t,.eq-haut,.eq-bloc').getBoundingClientRect(),r=e.getBoundingClientRect();
      if(r.width&&(r.right>b.right+1||r.left<b.left-1)&&getComputedStyle(e).position!=='fixed')out.push((e.className&&e.className.baseVal!=null?e.className.baseVal:e.className)||e.tagName)});
    const txt=[...m.querySelectorAll('.eq-n span,.eq-t-n b,.eq-lampe b,.eq-chip span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
    return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1,doc:document.documentElement.scrollWidth>innerWidth+1,txt:txt.slice(0,6)}});
  ok(!deb.out.length&&!deb.hx&&!deb.doc,'rien ne déborde'+(y?' (liste des comptes ouverte)':'')+(deb.out.length?' : '+deb.out.join(', '):''));
  ok(!deb.txt.length,'aucun texte coupé'+(deb.txt.length?' : '+deb.txt.join(' | '):''));
  if(!y){await p.evaluate(()=>{EQ.repOuvert=true;eqRendre()});await p.waitForTimeout(100)}
}
await p.evaluate(()=>{EQ.repOuvert=false;document.getElementById('eq').scrollTop=0;eqRendre()});await p.waitForTimeout(100);
await shot('tableau');
await shot('page',{fullPage:false});
// Toute la page, tranche par tranche
const hh=await p.evaluate(()=>document.getElementById('eq').scrollHeight);
for(let y=0,i=0;y<hh&&i<8;y+=H-120,i++){await p.evaluate(y=>document.getElementById('eq').scrollTop=y,y);await p.waitForTimeout(80);await shot('t'+i)}
await p.evaluate(()=>document.getElementById('eq').scrollTop=0);

// ── 10. Échap ferme ; la palette rouvre ──
await p.keyboard.press('Escape');await p.waitForTimeout(150);
const fe=await p.evaluate(()=>({on:document.getElementById('eq').classList.contains('on'),cls:document.documentElement.className,view:currentView}));
ok(!fe.on&&!/eq-actif/.test(fe.cls)&&fe.view==='dashboard','Échap ferme l’équation, la page revient');
await p.keyboard.press('Control+k');await p.waitForTimeout(250);
await p.keyboard.type('Équation');await p.waitForTimeout(200);
const pal=await p.evaluate(()=>(document.querySelector('.jdk-it.sel')||{}).textContent||'');
await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.clock.runFor(300);await p.waitForTimeout(100);
ok(/Équation du risque/.test(pal)&&await p.evaluate(()=>document.getElementById('eq').classList.contains('on')),'la palette (⌘K) ouvre l’équation : '+pal.trim().slice(0,60));
// ⌘K pendant l'équation : rien ne s'ouvre derrière
await p.keyboard.press('Control+k');await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('.jdk.on')),'⌘K ne rouvre pas la palette derrière l’équation');

// ── 11. Sans les fonctions Vercel : repli propre ──
api=false;
await p.evaluate(()=>{fermerRituel();EQ.src={agenda:{e:'',t:0,evts:null},cotes:{e:'',t:0,c:null},niveaux:{e:'',t:0,n:null}};
  if(typeof MT!=='undefined'){MT.agenda={evts:null,err:false,t:0};MT.cotes={c:null,err:false,t:0};MT.niveaux={n:null,err:false,t:0}}
  delete getUserData().rituals['2026-10-14'];ouvrirRituel()});
await p.clock.runFor(400);await p.waitForTimeout(300);
const sa=await p.evaluate(()=>({srcs:[...document.querySelectorAll('#eq .eq-src')].map(s=>s.className.split(' ')[1]+':'+s.textContent),
  macro:(document.querySelector('#eq-t-macro .eq-n.on')||{}).textContent,mb:(document.querySelector('#eq-t-macro .eq-badge')||{}).textContent,
  vol:document.querySelector('#eq-t-volatilite .eq-n.on'),volb:document.querySelector('#eq-t-volatilite .eq-badge'),pos:document.querySelector('#eq-t-position .eq-n.on'),
  heure:(document.querySelector('#eq-t-heure .eq-n.on')||{}).textContent,clip:(document.querySelector('#eq-t-clipsize .eq-n.on')||{}).textContent,ecrit:!!getUserData().rituals['2026-10-14']}));
ok(sa.srcs.filter(s=>/^err:/.test(s)&&/indisponible/.test(s)).length===3,'agenda, volatilité, niveaux : « indisponible »');
ok(sa.macro==='News majeure'&&/Calendrier Minotor/.test(sa.mb),'macro : repli sur le calendrier de Minotor (CPI du 14 octobre)');
ok(!sa.vol&&!sa.volb&&!sa.pos,'volatilité et position : à régler à la main');
ok(sa.heure==='Prime time'&&sa.clip==='Standard','heure et clip size restent automatiques (Discipline, carnets)');
ok(!sa.ecrit,'ouvrir sans rien toucher n’écrit rien');
await shot('sansapi');
await p.keyboard.press('Escape');await p.waitForTimeout(100);

// ── 12. Mouvement réduit : rien ne bouge ──
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');ouvrirRituel()});await p.waitForTimeout(100);
const calme=await p.evaluate(()=>{const s=document.querySelector('#eq .eq-src.att i, #eq .eq-lampe i');const t=document.querySelector('#eq .eq-t');return getComputedStyle(t).animationName+'|'+getComputedStyle(document.getElementById('eq')).animationName});
ok(/^none\|none$/.test(calme),'mouvement réduit : aucune animation ('+calme+')');
await p.evaluate(()=>{fermerRituel();document.documentElement.classList.remove('v2-calme')});

ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
