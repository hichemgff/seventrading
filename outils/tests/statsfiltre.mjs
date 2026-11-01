// Le filtre des comptes, des prop firms et des phases de « Mes trades », et le P&L par compte (refonte des statistiques,
// étape 6 — cahier §6). Le bouton des comptes (#st2-cf : à l'ordinateur dans la rangée A de la barre collée, au téléphone dans
// l'en-tête) et sa liste maison (#st2-cf-pop, role=listbox : tous, les phases, les prop firms, chaque compte, leur nombre et leur
// P&L de la période) ; une phase lue séance par séance (les séances de challenge d'un compte devenu financé sous « Challenges »,
// Live à part des Financés), une firme et un compte compte par compte ; la page filtrée rejoint ses propres totaux (le pupitre,
// la carte, « Tes comptes, un par un », Par prop firm, le P&L de trading d’Argent réel) ; l'argent réel filtré (les lignes qui nomment un
// compte retenu, la part d'un payout groupé, la ligne grise des lignes sans compte) ; un groupe linké choisi en partie ; l'état
// gardé (jd-st2) et un compte supprimé qui revient à « Tous » ; le clavier, un clic dehors ; « un par un » qui filtre et
// « Fiche » ; « Partager » caché sous un filtre ; la bulle d'une case de la carte ; la période vide et « Tous tes comptes » ; la
// Démo (ses comptes, sans phases) ; statsCalc sans filtre inchangé ; au téléphone, la feuille et ses cibles ; 95 comptes : un
// changement de filtre en 200 ms au plus.
//   node statsfiltre.mjs [1440 900]   puis   node statsfiltre.mjs 390 844
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), mob=W<=640;
const {p,errs,fin}=await ouvrir(8483+(W%7),W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
const cap=n=>p.screenshot({path:S+'shots/statsfiltre_'+n+'_'+W+'.png'});
await p.emulateMedia({reducedMotion:'reduce'});

// Les données : sept comptes réels chez quatre « firmes » (Apex, Topstep, Take Profit Trader, aucune), dont un challenge devenu
// financé (ses séances dans les deux blocs), un groupe linké (les mêmes trades), un compte Live, un compte cramé, un compte
// ancien (rien sur les 30 derniers jours) ; deux comptes démo ; une comptabilité dont des lignes nomment un compte (par sa clé ou
// son nom), un payout groupé sur deux comptes, et des lignes sans compte (avec ou sans firme).
await p.evaluate(()=>{
  try{localStorage.removeItem('jd-st2');localStorage.removeItem('jd-stats-mois');localStorage.removeItem('jd-demo')}catch(e){}
  if(window.DMO)DMO.ch=null;
  const j=k=>{const t=parisNow();t.setDate(t.getDate()-k);return isoDay(t)};
  const jours=(k0,n,pas)=>{const l=[];let k=k0;while(l.length<n){const iso=j(k);const w=new Date(iso+'T12:00:00').getDay();if(w!==0&&w!==6)l.push(iso);k+=pas}return l};
  let s=29;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const hms=x=>[Math.floor(x/3600),Math.floor(x%3600/60),x%60].map(v=>String(v).padStart(2,'0')).join(':');
  const fab=(dates,pref)=>{const tr=[];dates.forEach(dt=>{let t=8*3600+31*60;const n=3+Math.floor(rnd()*4);
    for(let i=0;i<n;i++){t+=60+Math.floor(rnd()*500);const sec=20+Math.floor(rnd()*300), sens=rnd()<.5?'L':'S', q=1+Math.floor(rnd()*3);
      const pts=(rnd()<.5?1:-1.2)*(1+Math.round(rnd()*12)/2), ent=21000, brut=Math.round(pts*2*q*100)/100;
      tr.push({id:pref+dt+'-'+i,sym:'MNQZ6',qty:q,sens,ent,sor:sens==='L'?ent+pts:ent-pts,brut,date:dt,t0:hms(t),t1:hms(t+sec),sec});t+=sec}});return tr};
  const jrs=tr=>{const by={};tr.forEach(t=>{(by[t.date]=by[t.date]||[]).push(t)});return Object.keys(by).sort().map(dt=>Object.assign(emptyDay(),{date:dt,pl:Math.round(by[dt].reduce((a,t)=>a+t.brut-1.3*t.qty,0)*100)/100,status:'validated',validated:true}))};
  const main=(dates,v)=>dates.map((dt,i)=>Object.assign(emptyDay(),{date:dt,pl:v[i%v.length],status:'validated',validated:true}));
  const cpt=(o)=>Object.assign({size:50000,phase:'challenge',state:'active',createdAt:j(45),challenge:{target:3000,days:[]},funded:{target:250,days:[]}},o);
  const A={};
  const t1=fab(jours(1,10,1),'A1');
  A['AP-1']=cpt({propFirm:'Apex',displayName:'Apex 50K #1',challenge:{target:3000,days:jrs(t1),tv:{frais:1.3,trades:t1,fraisJour:{}}}});
  const t2c=fab(jours(17,5,1),'A2c'), t2f=fab(jours(2,6,2),'A2f');
  A['AP-2']=cpt({propFirm:'Apex',displayName:'Apex 100K #2',size:100000,phase:'funded',passedAt:j(16),
    challenge:{target:6000,days:jrs(t2c),tv:{frais:1.3,trades:t2c,fraisJour:{}}},funded:{target:250,days:jrs(t2f),tv:{frais:1.3,trades:t2f,fraisJour:{}}}});
  A['AP-3']=cpt({propFirm:'Apex',displayName:'Apex 50K #3',state:'blown',blownAt:j(8),challenge:{target:3000,days:main(jours(9,4,1),[-180,120,-260,-310])}});
  A['AP-4']=cpt({propFirm:'Apex',displayName:'Apex 25K #4',size:25000,state:'passed',createdAt:j(95),passedAt:j(64),challenge:{target:1500,days:main(jours(70,5,1),[300,-90,410,220,180])}});
  const tT=fab(jours(1,8,1),'T');
  A['TS-1']=cpt({propFirm:'Topstep',displayName:'Topstep 50K #1',phase:'funded',funded:{target:250,days:jrs(tT),tv:{frais:1.3,trades:tT,fraisJour:{}}}});
  A['TS-2']=cpt({propFirm:'Topstep',displayName:'Topstep 50K #2',phase:'funded',funded:{target:250,days:jrs(tT),tv:{frais:1.3,trades:tT.map(t=>Object.assign({},t)),fraisJour:{}}}});
  const tL=fab(jours(3,5,2),'L');
  A['TP-L']=cpt({propFirm:'Take Profit Trader',displayName:'TPT 50K Live',phase:'funded',live:true,funded:{target:250,days:jrs(tL),tv:{frais:1.3,trades:tL,fraisJour:{}}}});
  A['LB-1']=cpt({propFirm:'',displayName:'Compte libre',challenge:{target:3000,days:main(jours(4,3,3),[90,-40,65])}});
  A['DM-1']=cpt({propFirm:'Apex',displayName:'Démo Apex',demo:true,challenge:{target:3000,days:main(jours(2,4,2),[150,-60,80,40])}});
  A['DM-2']=cpt({propFirm:'Topstep',displayName:'Démo Topstep',demo:true,challenge:{target:3000,days:main(jours(5,3,2),[-70,110,30])}});
  const accounting={months:[],
    payouts:[{id:'p1',date:j(5),propfirm:'Topstep',account:'TS-1',amount:800,brut:1000,comment:''},
      {id:'p2',date:j(6),propfirm:'Take Profit Trader',account:'TPT 50K Live',amount:500,comment:''},
      {id:'p3',date:j(7),propfirm:'Topstep',account:'',comptes:['TS-1','TS-2'],amount:1000,comment:''},
      {id:'p4',date:j(10),propfirm:'Apex',account:'',amount:300,comment:''}],
    expenses:[{id:'e1',date:j(20),propfirm:'Apex',account:'AP-1',price:167,comment:'Achat Apex 50K'},
      {id:'e2',date:j(9),propfirm:'Apex',account:'',price:49,comment:'Reset Apex'},
      {id:'e3',date:j(12),propfirm:'',account:'',price:30,comment:'Abonnement'},
      {id:'e4',date:j(3),propfirm:'Topstep',account:'TS-2',price:99,comment:'Activation Topstep'}]};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting,accounts:A,liens:[{id:'lkD',nom:'Duo',comptes:['TS-1','TS-2']}]}));
  window.saveUserData=async d=>{userDataCache=d};
  document.getElementById('login-overlay').style.display='none';
  document.getElementById('boot-overlay').style.display='none';
  // (les adresses après le # : comme après la connexion — « Fiche » mène à #compte/…)
  if(typeof adrDemarrer==='function')adrDemarrer();
  window._st2T=null;
  // Ce qu'attend le test, compté à part sur les données brutes : le P&L des séances de la période (30 jours) d'un prédicat.
  window.__att=(pred)=>{const auj=todayISO(), de=st2Dec(auj,-29), D=getUserData().accounts;let net=0,n=0;
    for(const k in D){const a=D[k];if(!a||a.demo)continue;for(const b of ['challenge','funded']){if(!pred(k,a,b))continue;
      for(const x of ((a[b]||{}).days||[])){if(x.sw)continue;const iso=String(x.date||'').slice(0,10);if(iso&&iso>=de&&iso<=auj){net+=+x.pl||0;n++}}}}
    return {net:Math.round(net*100)/100,n}};
  window.__un=(a,b)=>Math.abs(a-b)<=1;
  // Les totaux de la page (contrôle 1 du cahier, sur la page filtrée) : le pupitre, la carte, « un par un », Par prop firm,
  // le P&L de trading d’Argent réel (« Sur tes comptes » jusqu’à la finition du 1er novembre 2026).
  window.__totaux=()=>{const D=window._st2D, C=st2CarteDonnees(D), A=st2Arg(D);
    return {ref:D.EJ.net,carte:C?C.pied.reduce((s,x)=>s+x.net,0):0,semaines:C?C.L.reduce((s,r)=>s+r.net,0):0,
      un:D.F.comptes.reduce((s,o)=>s+o.net,0),firmes:D.F.firmes.reduce((s,f)=>s+f.net,0),poche:A?A.trading:null,
      net:(document.querySelector('#st2-verdict .st2-net')||{}).textContent||''}};
  window.__joint=T=>__un(T.carte,T.ref)&&__un(T.semaines,T.ref)&&__un(T.un,T.ref)&&__un(T.firmes,T.ref)&&(T.poche==null||__un(T.poche,T.ref));
});
const allerStats=async()=>{await p.evaluate(()=>{window.scrollTo(0,0);switchView('stats')});await pause(900)};
await allerStats();
const P=()=>p.evaluate(()=>window._st2D&&window._st2D.P);
const choisir=async k=>{await p.evaluate(k=>st2CfChoisir(k),k);await pause(350)};
const APEX=await p.evaluate(()=>firmGroupOf('Apex')), TOPSTEP=await p.evaluate(()=>firmGroupOf('Topstep'));

/* ══════════ 0. statsCalc : sans filtre, rien ne change ══════════ */
const SC=await p.evaluate(()=>{
  const a=JSON.stringify(statsCalc()), b=JSON.stringify(statsCalc({dans:()=>true,ligne:()=>true}));
  const auj=todayISO(), de=st2Dec(auj,-29), c=JSON.stringify(statsCalc({de,a:auj})), d=JSON.stringify(statsCalc({de,a:auj,dans:()=>true,ligne:()=>true}));
  const e=JSON.stringify(statsCalc({monde:'demo'})), f=JSON.stringify(statsCalc({monde:'demo',dans:()=>true,ligne:()=>true}));
  return {tout:a===b,per:c===d,demo:e===f,n:a.length}});
ok(SC.tout&&SC.per&&SC.demo,'statsCalc() et statsCalc({dans: ()=>true, ligne: ()=>true}) profondément égaux (toute l’histoire, 30 jours, démo ; '+SC.n+' caractères)');
// Le prédicat : une phase se lit séance par séance (le bloc), une question de compte sur sa phase d'aujourd'hui.
const PR=await p.evaluate(()=>{const A=getUserData().accounts, a2=A['AP-2'], l=A['TP-L'];
  return st2DansPortee('AP-2',a2,'challenge','ph:challenge')&&!st2DansPortee('AP-2',a2,'funded','ph:challenge')&&!st2DansPortee('AP-2',a2,null,'ph:challenge')
    &&st2DansPortee('AP-2',a2,null,'ph:funded')&&st2DansPortee('TP-L',l,'funded','ph:live')&&!st2DansPortee('TP-L',l,'funded','ph:funded')&&!st2DansPortee('TP-L',l,null,'ph:funded')
    &&st2DansPortee('TS-1',A['TS-1'],'funded','c:TS-1')&&!st2DansPortee('TS-2',A['TS-2'],'funded','c:TS-1')&&st2DansPortee('AP-3',A['AP-3'],null,'f:'+firmGroupOf('Apex'))
    &&!st2DansPortee('LB-1',A['LB-1'],'challenge','f:'+firmGroupOf('Apex'))&&st2DansPortee('LB-1',A['LB-1'],'challenge','f:—')&&st2DansPortee('X',null,null,'tout')});
ok(PR,'st2DansPortee : une phase séance par séance (les séances de challenge d’un compte devenu financé dans « Challenges », Live à part des Financés), une firme et un compte compte par compte');

/* ══════════ 1. Le bouton et sa liste ══════════ */
const B0=await p.evaluate(()=>{const b=document.getElementById('st2-cf');if(!b)return null;const r=b.getBoundingClientRect();
  return {lib:b.textContent.trim(),tag:b.tagName,haspop:b.getAttribute('aria-haspopup'),exp:b.getAttribute('aria-expanded'),al:b.getAttribute('aria-label'),
    rangA:!!b.closest('.st2-dock .st2-dk-a'),tete:!!b.closest('header.st2-tete'),premier:!!b.closest('.st2-dk-a')&&b.closest('.st2-dk-a').firstElementChild===b,w:r.width,h:r.height,
    perVu:!!document.querySelector('.st2-dk-a [data-per]')}});
ok(!!B0&&B0.tag==='BUTTON'&&B0.lib==='Tous tes comptes'&&B0.haspop==='listbox'&&B0.exp==='false'&&/^Comptes : Tous tes comptes/.test(B0.al),'le bouton des comptes : « Tous tes comptes », aria-haspopup=listbox');
if(mob)ok(B0.tete&&!B0.rangA&&B0.w>=W-48&&B0.h>=43.5,'au téléphone : dans l’en-tête, sur toute la largeur ('+Math.round(B0.w)+' × '+Math.round(B0.h)+' px)');
else ok(B0.rangA&&B0.premier&&B0.perVu,'à l’ordinateur : en tête de la rangée A de la barre collée, la période à côté');
await p.click('#st2-cf');await pause(250);
const L0=await p.evaluate(()=>{const pop=document.getElementById('st2-cf-pop');if(!pop)return null;
  const o=[...pop.querySelectorAll('[role=option]')], g=[...pop.querySelectorAll('.st2-cf-g')].map(x=>x.textContent), sg=[...pop.querySelectorAll('.st2-cf-sg')].map(x=>x.textContent);
  const D=window._st2D, I=st2Issues(D.data,D.B,D.I,'tout'), net={};I.forEach(x=>net[x.cle]=x.net);
  const L=st2PorteeOptions(D), cpt=L.filter(x=>x.k.indexOf('c:')===0), Lt=L.find(x=>x.k==='tout');
  const A=getUserData().accounts, demos=Object.keys(A).filter(k=>A[k].demo).map(k=>A[k].displayName);
  return {role:pop.getAttribute('role'),al:pop.getAttribute('aria-label'),casse:pop.getAttribute('data-casse'),cls:pop.className,mois:pop.classList.contains('st2-pop'),
    n:o.length,libs:o.map(x=>x.querySelector('.st2-cf-t b').textContent),k:o.map(x=>x.getAttribute('data-k')),g,sg,sel:o.filter(x=>x.getAttribute('aria-selected')==='true').map(x=>x.getAttribute('data-k')),
    coche:!!pop.querySelector('[aria-selected="true"] .st2-cf-ok svg'),foc:document.activeElement&&document.activeElement.getAttribute('data-k'),exp:document.getElementById('st2-cf').getAttribute('aria-expanded'),
    cptOk:cpt.length===Object.keys(A).filter(k=>!A[k].demo).length&&cpt.every(x=>Math.abs(x.net-(net[x.k.slice(2)]||0))<0.005),
    subOk:cpt.every(x=>{const e=o.find(b=>b.getAttribute('data-k')===x.k);return e&&(x.n?e.querySelector('em').textContent.includes(st2M(x.net,true)):/aucune séance sur les 30 derniers jours/.test(e.querySelector('em').textContent))}),
    tout:Lt&&Math.abs(Lt.net-D.EJ.net)<0.005&&o[0].querySelector('em').textContent.includes(st2M(D.EJ.net,true)),
    demo:demos.some(n=>pop.textContent.includes(n)),etat:o.filter(x=>/ · (validé|cramé)$/.test(x.querySelector('em').textContent)).length,
    pos:(()=>{const r=pop.getBoundingClientRect(), b=document.getElementById('st2-cf').getBoundingClientRect();return {top:r.top,bas:b.bottom,l:r.left,bl:b.left,bottom:r.bottom,left:r.left,right:r.right,h:r.height}})(),
    hmin:Math.min(...o.map(x=>x.getBoundingClientRect().height)),natif:pop.querySelectorAll('select,input,textarea,[title]').length}});
ok(!!L0&&L0.role==='listbox'&&L0.al==='Les comptes de tes statistiques'&&L0.casse==='non'&&/\bst2-cf-pop\b/.test(L0.cls)&&/\bjd-cf-pop\b/.test(L0.cls)&&!L0.mois&&L0.exp==='true',
  'la liste #st2-cf-pop : role=listbox, « Les comptes de tes statistiques », data-casse="non", .jd-cf-pop (pas .st2-pop, la fenêtre « Un mois »)');
ok(L0.k.join()===['tout','ph:challenge','ph:funded','ph:live','f:'+APEX,'f:'+(await p.evaluate(()=>firmGroupOf('Take Profit Trader'))),'f:'+TOPSTEP,'f:—'].join()+','+L0.k.slice(8).join()
  &&L0.k.slice(8).join()==='c:AP-1,c:LB-1,c:AP-4,c:AP-3,c:AP-2,c:TS-1,c:TS-2,c:TP-L'&&L0.g.join('|')==='Par phase|Par prop firm|Un compte'&&L0.sg.join('|')==='Challenges|Financés|Live',
  'la liste : Tous, les trois phases, les quatre firmes (Sans prop firm en dernier), puis les huit comptes rangés par phase (en cours, puis terminés) ('+L0.libs.join(' · ')+')');
ok(L0.sel.join()==='tout'&&L0.coche&&L0.foc==='tout','la coche sur le choix en cours (« Tous tes comptes »), le focus sur lui');
ok(L0.cptOk&&L0.subOk&&L0.tout,'chaque compte dit son P&L de la période (= st2Issues) ou « aucune séance sur les 30 derniers jours » ; « Tous » = le P&L du pupitre');
ok(!L0.demo&&L0.etat===2,'la liste Réel ne nomme aucun compte démo ; l’état d’un compte terminé (« validé », « cramé »)');
if(mob)ok(L0.pos.left>=7.5&&L0.pos.right<=W-7.5&&L0.pos.bottom>=H-60&&L0.pos.bottom<=H&&L0.hmin>=39.5,'au téléphone : une feuille au bas de l’écran ('+Math.round(L0.pos.left)+' → '+Math.round(L0.pos.right)+', bas '+Math.round(L0.pos.bottom)+'), des cibles de '+Math.round(L0.hmin)+' px');
else ok(L0.pos.top>=L0.pos.bas&&L0.pos.top<=L0.pos.bas+14&&Math.abs(L0.pos.l-L0.pos.bl)<=1&&L0.pos.h<=322,'à l’ordinateur : posée sous le bouton ('+Math.round(L0.pos.top)+' / '+Math.round(L0.pos.bas)+'), 320 px au plus ('+Math.round(L0.pos.h)+')');
ok(!L0.natif,'rien de natif dans la liste (ni select, ni champ, ni title)');
await cap('liste');

/* ══════════ 2. Le clavier, un clic dehors ══════════ */
const K=await p.evaluate(async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)), k=(key)=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
  const r={};const pop=()=>document.getElementById('st2-cf-pop'), act=()=>document.activeElement&&document.activeElement.getAttribute('data-k');
  k('ArrowDown');r.bas=act();k('End');r.fin=act();k('Home');r.debut=act();k('ArrowUp');r.haut=act();
  k('Escape');await z(30);r.echap=!pop()&&document.activeElement&&document.activeElement.id==='st2-cf'&&document.getElementById('st2-cf').getAttribute('aria-expanded')==='false';
  k('ArrowDown');await z(30);r.flecheOuvre=!!pop()&&act()==='tout';
  k('Tab');await z(30);r.tab=!pop()&&document.activeElement&&document.activeElement.id==='st2-cf';
  return r});
ok(K.bas==='ph:challenge'&&/^c:/.test(K.fin)&&K.debut==='tout'&&K.haut==='tout','↓ ↑ Début Fin parcourent les choix ('+K.bas+', '+K.fin+')');
ok(K.echap&&K.flecheOuvre&&K.tab,'Échap ferme et rend le focus au bouton ; ↓ sur le bouton ouvre la liste ; Tab la ferme (la tabulation repart du bouton)');
await p.click('#st2-cf');await pause(200);
await p.evaluate(()=>document.querySelector('#st2-verdict .st2-net').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse'})));await pause(200);
ok(await p.evaluate(()=>!document.getElementById('st2-cf-pop')&&document.getElementById('st2-cf').getAttribute('aria-expanded')==='false'),'un clic dehors ferme la liste');
// Entrée sur un choix : la page se redessine, le focus revient au bouton.
await p.evaluate(()=>{window.scrollTo(0,0);document.getElementById('st2-cf').focus()});
await p.keyboard.press('Enter');await pause(200);
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await pause(400);
const KE=await p.evaluate(()=>({P:window._st2D.P,f:document.activeElement&&document.activeElement.id,lib:document.getElementById('st2-cf').textContent.trim(),pop:!!document.getElementById('st2-cf-pop')}));
ok(KE.P==='ph:challenge'&&KE.f==='st2-cf'&&KE.lib==='Challenges'&&!KE.pop,'Entrée choisit (« Challenges ») : la page se redessine, le focus revient au bouton');

/* ══════════ 3. Une phase, lue séance par séance ══════════ */
const PH=await p.evaluate(()=>{const D=window._st2D, A=getUserData().accounts, T=__totaux(), att=__att((k,a,b)=>b==='challenge');
  const ap2=D.F.comptes.find(o=>o.cle==='AP-2'), ap2att=__att((k,a,b)=>k==='AP-2'&&b==='challenge');
  return {ok:__un(D.EJ.net,att.net)&&__joint(T),ref:D.EJ.net,att:att.net,blk:D.Tc.every(t=>t.blk==='challenge')&&D.Tc.length>0,ap2:!!ap2&&__un(ap2.net,ap2att.net)&&ap2att.n>0,
    pil:(document.querySelector('#st2-verdict .st2-s-lab .st2-cf-pil')||{}).textContent,tip:(()=>{const b=document.querySelector('#st2-verdict .st2-cf-pil');return b?ST2_TIPS[+b.getAttribute('data-st')]||'':''})(),
    net:T.net===st2M(D.EJ.net,true)}});
ok(PH.ok&&PH.net,'« Challenges » : le P&L du pupitre = les séances de challenge de tous les comptes ('+PH.ref+' / '+PH.att+') = la carte = un par un = Par prop firm = le P&L de trading d’Argent réel');
ok(PH.blk&&PH.ap2,'les trades de la page viennent des blocs de challenge (blk) ; le compte devenu financé (Apex 100K #2) y garde ses séances de challenge');
ok(PH.pil==='Challenges'&&/séances de challenge/.test(PH.tip)&&/devenu financé/.test(PH.tip),'la pastille du pupitre « Challenges », sa bulle dit ce que lit la page');
await choisir('ph:funded');
const PF=await p.evaluate(()=>{const D=window._st2D, T=__totaux(), att=__att((k,a,b)=>b==='funded'&&!a.live);return {ok:__un(D.EJ.net,att.net)&&__joint(T),ref:D.EJ.net,att:att.net,live:!D.F.comptes.some(o=>o.cle==='TP-L')}});
await choisir('ph:live');
const PL=await p.evaluate(()=>{const D=window._st2D, T=__totaux(), att=__att((k,a,b)=>b==='funded'&&!!a.live);return {ok:__un(D.EJ.net,att.net)&&__joint(T),ref:D.EJ.net,att:att.net,seul:D.F.comptes.map(o=>o.cle).join()==='TP-L'}});
await choisir('tout');
const PT=await p.evaluate(()=>window._st2D.EJ.net);
ok(PF.ok&&PL.ok&&PF.live&&PL.seul&&Math.abs(PH.ref+PF.ref+PL.ref-PT)<=1,'« Financés » sans le Live ('+PF.ref+'), « Live » seul ('+PL.ref+') : challenges + financés + Live = tous tes comptes ('+PT+')');

/* ══════════ 4. Une prop firm ══════════ */
await choisir('f:'+APEX);
const FA=await p.evaluate(APEX=>{const D=window._st2D, T=__totaux(), att=__att((k,a,b)=>firmGroupOf(a.propFirm||'—')===APEX&&!!a.propFirm), A=st2Arg(D);
  const lignes=[...document.querySelectorAll('#st2-b-parcompte li.st2-pc-r .st2-pc-n b')].map(b=>b.textContent);
  const AC=getUserData().accounts, apex=Object.keys(AC).filter(k=>!AC[k].demo&&AC[k].propFirm==='Apex').map(k=>AC[k].displayName);
  return {ok:__un(D.EJ.net,att.net)&&__joint(T),ref:D.EJ.net,att:att.net,lignes,seule:lignes.length>0&&lignes.every(n=>apex.includes(n)),
    firmes:[...document.querySelectorAll('#st2-b-firmes .st2-pf2-n b')].map(b=>b.textContent),nomF:a2FirmeTxt('Apex'),pay:A.pay,dep:A.dep,hors:A.horsFiltre,
    gris:(document.querySelector('#st2-argent p.sta-hors')||{}).textContent||'',bouton:document.getElementById('st2-cf').textContent.trim(),pil:(document.querySelector('#st2-verdict .st2-cf-pil')||{}).textContent,
    part:!!document.querySelector('#st2-semaine .st2-part'),net:T.net===st2M(D.EJ.net,true)}},APEX);
ok(FA.ok&&FA.net,'Apex : le P&L du pupitre = les séances de ses comptes ('+FA.ref+' / '+FA.att+') = le total de la carte = un par un = Par prop firm = le P&L de trading d’Argent réel');
ok(FA.seule&&FA.firmes.join()===FA.nomF,'Tes comptes ne liste qu’elle ('+FA.lignes.join(', ')+') ; Par prop firm : '+FA.firmes.join(', '));
ok(FA.pay===300&&FA.dep===216&&FA.hors===1&&FA.gris==='1 ligne de ta comptabilité ne nomme aucun compte : elle reste dans « Tous tes comptes ».',
  'Argent réel = ses lignes (le payout sans compte d’Apex, l’achat d’Apex 50K #1, le reset sans compte : $'+FA.pay+' reçus, $'+FA.dep+' dépensés) ; la ligne grise de l’abonnement sans firme');
ok(FA.bouton===FA.nomF+' · 4 comptes'&&FA.pil===FA.bouton,'le bouton et la pastille du pupitre : « '+FA.bouton+' »');
ok(!FA.part,'« Partager » (Ta semaine) caché sous un filtre');
await cap('firme');
await choisir('f:'+TOPSTEP);
const FT=await p.evaluate(()=>{const A=st2Arg(window._st2D);return {pay:A.pay,dep:A.dep,hors:A.horsFiltre}});
ok(FT.pay===1800&&FT.dep===99&&FT.hors===1,'Topstep : ses payouts (le sien, le payout groupé de ses deux comptes) et sa dépense ($'+FT.pay+' / $'+FT.dep+')');

/* ══════════ 5. Un compte ; un groupe linké choisi en partie ══════════ */
await choisir('tout');
const G0=await p.evaluate(()=>{const D=window._st2D;return {duo:D.T.filter(t=>t.cle==='TS-1'||t.cle==='TS-2').every(t=>t.copies===2),n:D.T.filter(t=>t.cle==='TS-1'||t.cle==='TS-2').length,part:!!document.querySelector('#st2-semaine .st2-part')}});
await choisir('c:TS-1');
const G1=await p.evaluate(()=>{const D=window._st2D, T=__totaux(), att=__att((k)=>k==='TS-1'), A=st2Arg(D), un=document.querySelectorAll('#st2-b-parcompte li.st2-pc-r');
  const ts1=getUserData().accounts['TS-1'].funded.tv.trades, auj=todayISO(), de=st2Dec(auj,-29), nT=ts1.filter(t=>t.date>=de&&t.date<=auj).length;
  return {ok:__un(D.EJ.net,att.net)&&__joint(T),ref:D.EJ.net,att:att.net,copies:D.T.every(t=>t.copies===1&&t.cle==='TS-1'),nT:D.T.length===nT,
    net:Math.abs(D.T.reduce((s,t)=>s+t.net,0)-D.Tc.reduce((s,t)=>s+t.net,0))<0.01,pay:A.pay,dep:A.dep,hors:A.horsFiltre,
    gris:(document.querySelector('#st2-argent p.sta-hors')||{}).textContent||'',un:un.length,coche:un.length===1&&un[0].classList.contains('on')&&un[0].querySelector('button.st2-pc-b').getAttribute('aria-pressed')==='true'&&!!un[0].querySelector('.st2-pc-ok svg')}});
ok(G0.duo&&G0.n>0&&G0.part,'tous tes comptes : le groupe linké compte chaque trade une fois (deux copies) ; « Partager » en vue');
ok(G1.ok&&G1.copies&&G1.nT&&G1.net,'Topstep 50K #1 seul : les décisions de ses seules copies (une copie chacune, '+G1.ref+' / '+G1.att+')');
ok(G1.pay===1300&&G1.dep===0&&G1.hors===3&&G1.gris==='3 lignes de ta comptabilité ne nomment aucun compte : elles restent dans « Tous tes comptes ».',
  'son argent réel : son payout et sa part du payout groupé ($'+G1.pay+') ; la ligne grise des 3 lignes sans compte');
ok(G1.un===1&&G1.coche,'Tes comptes, un par un : la ligne du compte filtré, cochée');

/* ══════════ 6. L'état gardé ; un compte supprimé revient à « Tous » ══════════ */
const ET=await p.evaluate(async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms));const ls=JSON.parse(localStorage.getItem('jd-st2')||'{}');
  renderStats();await z(100);const apres=window._st2D.P;
  const d=getUserData();const sauv=d.accounts['TS-1'];delete d.accounts['TS-1'];window._st2T=null;renderStats();await z(100);
  const r={ls:ls.portee,lsD:ls.porteeD,apres,sup:window._st2D.P,st:ST2.portee,ls2:JSON.parse(localStorage.getItem('jd-st2')||'{}').portee,lib:document.getElementById('st2-cf').textContent.trim()};
  d.accounts['TS-1']=sauv;window._st2T=null;renderStats();await z(100);return r});
ok(ET.ls==='c:TS-1'&&ET.lsD==='tout'&&ET.apres==='c:TS-1','l’état gardé (jd-st2 : portee, porteeD) : un nouveau rendu garde le filtre');
ok(ET.sup==='tout'&&ET.st==='tout'&&ET.ls2==='tout'&&ET.lib==='Tous tes comptes','un compte supprimé : la page revient à « Tous tes comptes » (et le garde)');

/* ══════════ 7. Tes comptes, un par un ══════════ */
await choisir('tout');
const U=await p.evaluate(async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms));const D=window._st2D;if(ST2.cptTout!==1&&document.querySelector('#st2-b-parcompte .st2-pc-pied button'))st2CptTout();
  const L=[...document.querySelectorAll('#st2-b-parcompte li.st2-pc-r')];
  const som=D.F.comptes.reduce((s,o)=>s+o.net,0);
  const b=L.map(l=>l.querySelector('button.st2-pc-b'));
  const tip=b[0]?ST2_TIPS[+b[0].getAttribute('data-st')]||'':'';
  const imbrique=L.some(l=>{const m=l.querySelector('button.st2-pc-b');return !m||m.querySelector('button,a,[tabindex],input,p')||l.querySelectorAll(':scope>button').length!==2});
  return {n:L.length,som:__un(som,D.EJ.net),tip:/Voir les statistiques de ce compte/.test(tip),al:b.every(x=>/Voir les statistiques de ce compte$/.test(x.getAttribute('aria-label'))),imbrique,
    h:Math.min(...b.map(x=>x.getBoundingClientRect().height)),fiche:L.map(l=>{const r=l.querySelector('button.st2-pc-f').getBoundingClientRect();return Math.round(r.width)+'×'+Math.round(r.height)})[0]}});
ok(U.n>0&&U.som,'tes comptes, un par un : leur somme = le P&L de « Tous tes comptes » ('+U.n+' lignes)');
ok(U.tip&&U.al&&!U.imbrique,'chaque ligne est un bouton (« Voir les statistiques de ce compte », sa bulle et son libellé), « Fiche » à côté : jamais un bouton dans un autre');
if(mob)ok(U.h>=55.5&&U.fiche==='40×40','au téléphone : la ligne sur deux rangées, '+Math.round(U.h)+' px ; « Fiche » en bouton de '+U.fiche);
await p.evaluate(()=>{const b=document.querySelector('#st2-b-parcompte button.st2-pc-b[data-cpt="AP-1"]');b.scrollIntoView({block:'center'})});await pause(200);
await p.click('#st2-b-parcompte button.st2-pc-b[data-cpt="AP-1"]');await pause(500);
const U1=await p.evaluate(()=>({P:window._st2D.P,y:Math.round(window.scrollY),f:document.activeElement&&document.activeElement.id,lib:document.getElementById('st2-cf').textContent.trim(),
  un:[...document.querySelectorAll('#st2-b-parcompte li.st2-pc-r')].map(l=>l.querySelector('.st2-pc-n b').textContent),att:__un(window._st2D.EJ.net,__att(k=>k==='AP-1').net)}));
ok(U1.P==='c:AP-1'&&U1.y<=2&&U1.f==='st2-cf'&&U1.lib==='Apex 50K #1'&&U1.un.join()==='Apex 50K #1'&&U1.att,'un clic sur une ligne : le filtre de ce compte (« '+U1.lib+' »), la page remonte en haut, le focus sur le bouton');
await p.evaluate(()=>{const b=document.querySelector('#st2-b-parcompte button.st2-pc-b');b.scrollIntoView({block:'center'});b.focus()});await pause(150);
await p.keyboard.press('Enter');await pause(500);
ok(await p.evaluate(()=>window._st2D.P==='tout'),'Entrée sur la ligne cochée : tous tes comptes');
const FI=await p.evaluate(async()=>{const b=document.querySelector('#st2-b-parcompte button.st2-pc-f[data-fiche]');const k=b.getAttribute('data-fiche');b.click();await new Promise(r=>setTimeout(r,600));
  const r={k,vue:currentView,hash:location.hash,cur:typeof currentAccount!=='undefined'?currentAccount:''};switchView('stats');await new Promise(r=>setTimeout(r,700));return r});
ok(FI.vue==='account'&&FI.cur===FI.k&&/^#compte\//.test(FI.hash),'« Fiche » ouvre le compte ('+FI.hash+')');

/* ══════════ 8. La carte des séances : la bulle d'une case sous un filtre, le calendrier garde sa portée ══════════ */
await choisir('f:'+APEX);
const CA=await p.evaluate(async()=>{const c=document.querySelector('#st2-carte button.st2-hc[data-kal]');if(!c)return null;const tip=ST2_TIPS[+c.getAttribute('data-st')]||'';
  const kp0=KAL.portee;c.click();await new Promise(r=>setTimeout(r,500));const r={tip,vue:currentView,kp:KAL.portee===kp0};switchView('stats');await new Promise(r=>setTimeout(r,700));return r});
ok(!!CA&&/Le calendrier montre tous tes comptes\./.test(CA.tip)&&CA.vue==='calendar'&&CA.kp,'sous un filtre, la bulle d’une case dit « Le calendrier montre tous tes comptes. » ; le calendrier s’ouvre sans changer sa portée');
await choisir('tout');
ok(await p.evaluate(()=>{const c=document.querySelector('#st2-carte button.st2-hc[data-kal]');return !!c&&!/Le calendrier montre/.test(ST2_TIPS[+c.getAttribute('data-st')]||'')}),'avec « Tous tes comptes », la bulle d’une case ne le dit pas');

/* ══════════ 9. Une période vide sous un filtre : « Tous tes comptes » ══════════ */
await choisir('c:AP-4');
const PV=await p.evaluate(()=>{const v=document.getElementById('st2-verdict'), b=[...v.querySelectorAll('.st2-vide-b button')].map(x=>x.textContent.trim());
  return {vide:window._st2D.periodeVide,b,txt:(v.querySelector('.st2-vide-p span')||{}).textContent||'',vierge:!!document.getElementById('st2-vierge'),pil:(v.querySelector('.st2-cf-pil')||{}).textContent}});
// (finition, 1er novembre 2026 : jamais la période où l'on est déjà — ici les 30 derniers jours)
ok(PV.vide&&!PV.vierge&&PV.b.join('|')==='Depuis le début|Tous tes comptes'&&/pour « Apex 25K #4 »/.test(PV.txt)&&PV.pil==='Apex 25K #4',
  'un compte sans séance sur la période : la période vide, avec un troisième choix « Tous tes comptes » ('+PV.b.join(' · ')+')');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#st2-verdict .st2-vide-b button')].find(x=>x.textContent.trim()==='Tous tes comptes');b.click()});await pause(400);
ok(await p.evaluate(()=>window._st2D.P==='tout'&&!window._st2D.periodeVide),'« Tous tes comptes » : la page revient à tous tes comptes');

/* ══════════ 10. Rien de natif ══════════ */
ok(await p.evaluate(()=>!document.querySelector('#view-stats select,#view-stats input,#view-stats textarea,#view-stats [title],#view-stats canvas')),'rien de natif dans la vue (ni select, ni champ, ni title)');
ok(!natives.length,'aucune fenêtre native ('+natives.length+')');

/* ══════════ 11. La Démo : ses comptes, sans phases ══════════ */
await p.evaluate(()=>{jdMondeChoisir('stats','demo',{sansFocus:true})});await pause(700);
await p.evaluate(()=>{window.scrollTo(0,0)});await pause(150);
await p.click('#st2-cf');await pause(250);
const DM=await p.evaluate(()=>{const pop=document.getElementById('st2-cf-pop'), o=[...pop.querySelectorAll('[role=option]')];
  const A=getUserData().accounts, reels=Object.keys(A).filter(k=>!A[k].demo).map(k=>A[k].displayName);
  return {monde:window._st2D.monde,libs:o.map(x=>x.querySelector('b').textContent),k:o.map(x=>x.getAttribute('data-k')),g:[...pop.querySelectorAll('.st2-cf-g')].map(x=>x.textContent),
    sg:pop.querySelectorAll('.st2-cf-sg').length,reel:reels.some(n=>pop.textContent.includes(n)),btn:document.getElementById('st2-cf').textContent.trim()}});
ok(DM.monde==='demo'&&DM.btn==='Tous tes comptes démo'&&DM.libs[0]==='Tous tes comptes démo'&&!DM.k.some(k=>/^ph:/.test(k))&&!DM.sg&&DM.g.join('|')==='Par prop firm|Un compte'
  &&DM.k.filter(k=>/^c:/.test(k)).join()==='c:DM-1,c:DM-2'&&!DM.reel,'la Démo : « Tous tes comptes démo », ses prop firms, chacun de ses comptes, sans phases ni compte réel ('+DM.libs.join(' · ')+')');
await p.evaluate(()=>{document.querySelector('#st2-cf-pop [data-k="c:DM-1"]').click()});await pause(400);
const DM2=await p.evaluate(()=>({P:window._st2D.P,st:ST2.porteeD,r:ST2.portee,net:window._st2D.EJ.net,att:[150,-60,80,40].reduce((a,b)=>a+b,0)}));
ok(DM2.P==='c:DM-1'&&DM2.st==='c:DM-1'&&DM2.r==='tout'&&Math.abs(DM2.net-DM2.att)<0.01,'un compte démo choisi : ST2.porteeD, le réel garde le sien ; son P&L ($'+DM2.net+')');
await p.evaluate(()=>{jdMondeChoisir('stats','reel',{sansFocus:true})});await pause(700);
ok(await p.evaluate(()=>window._st2D.monde==='reel'&&window._st2D.P==='tout'&&document.getElementById('st2-cf').textContent.trim()==='Tous tes comptes'),'retour au réel : son filtre à lui');
// Un monde qui change ferme la liste ouverte (st2Rendre la ferme).
await p.evaluate(()=>{window.scrollTo(0,0)});await p.click('#st2-cf');await pause(200);
await p.evaluate(()=>{jdMondeChoisir('stats','demo',{sansFocus:true})});await pause(500);
ok(await p.evaluate(()=>!document.getElementById('st2-cf-pop')),'changer de monde ferme la liste');
await p.evaluate(()=>{jdMondeChoisir('stats','reel',{sansFocus:true})});await pause(500);

/* ══════════ 12. Le style : rien ne déborde, l'or réservé, les cibles au doigt ══════════ */
await choisir('f:'+APEX);
const ST=await p.evaluate(()=>{const b=document.getElementById('st2-cf'), cs=getComputedStyle(b);
  const deb=[...document.querySelectorAll('#st2 *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.st2-nav,.a2-rail,[data-st2-rail],.st2-s-mot,.st2-sr')}).length;
  const or=c=>{const m=String(c).match(/\d+(\.\d+)?/g);if(!m)return false;const [r,g,bl]=m.map(Number);return r>180&&g>140&&bl<110&&r-bl>90};
  const els=[b,...b.querySelectorAll('*'),...document.querySelectorAll('#st2 .st2-cf-pil,#st2 .st2-cf-pil *,#st2 .st2-pc-b,#st2 .st2-pc-b *')];
  return {deb,or:els.some(e=>{const s=getComputedStyle(e);return or(s.color)||or(s.backgroundColor)}),
    petits:innerWidth<=860?[...document.querySelectorAll('#st2 .st2-cf,#st2 .st2-cf-pil,#st2 .st2-pc-b,#st2 .st2-pc-f')].filter(x=>x.offsetParent&&(x.getBoundingClientRect().height<39.5||x.getBoundingClientRect().width<39.5)).length:0,
    rond:cs.borderRadius}});
ok(!ST.deb,'rien ne déborde à '+W+' px ('+ST.deb+')');
ok(!ST.or,'ni or plein ni texte doré : le bouton, la pastille et les lignes sont aux gris d’Apple');
ok(!ST.petits,'au doigt : le bouton, la pastille, les lignes et « Fiche » font 40 px au moins');
await cap('pupitre');
await p.evaluate(()=>{const e=document.getElementById('st2-b-parcompte');if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY-st2DockBas()-10)});await pause(250);
await cap('uncompte');
await choisir('tout');

/* ══════════ 13. 95 comptes : un changement de filtre en 200 ms au plus ══════════ */
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};window._st2T=null;try{localStorage.removeItem('jd-st2')}catch(e){};ST2.portee='tout'});
await allerStats();
// (le rendu, comme le « gros carnet » de stats2.mjs : la mise en page d'avant est faite, celle qui suit est celle du navigateur —
// la même avec ou sans filtre)
const PERF=await p.evaluate(async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)), g=firmGroupOf('Apex'), t=[], h=document.getElementById('st2');
  st2CfChoisir('f:'+g);await z(80);st2CfChoisir('tout');await z(80);   // (la première lecture des carnets : la mémoire de st2Trades)
  // (la page d'un membre qui arrive : « un par un » à huit lignes ; rien n'a le focus — le focus rendu attend la mise en page)
  ST2.cptTout=0;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  const lay=[];
  for(const k of ['f:'+g,'ph:funded','tout','c:'+Object.keys(getUserData().accounts)[3],'tout']){void h.offsetHeight;const t0=performance.now();
    ST2.portee=k;st2Garder();window.stEntree=2;renderStats();t.push(performance.now()-t0);const t1=performance.now();void h.offsetHeight;lay.push(performance.now()-t1);await z(60)}
  // (la même mise en page pour un changement de période, sans filtre : celle du navigateur, d'avant l'étape)
  void h.offsetHeight;st2Per('3m');const t2=performance.now();void h.offsetHeight;const layP=performance.now()-t2;st2Per('');
  const brut='rendu '+t.map(x=>Math.round(x)).join(' / ')+' ms ; mise en page du navigateur ensuite '+lay.map(x=>Math.round(x)).join(' / ')+' ms (après un changement de période : '+Math.round(layP)+' ms)';
  const pop0=performance.now();st2CfOuvrir(document.getElementById('st2-cf'));const tp=performance.now()-pop0;
  const n=document.querySelectorAll('#st2-cf-pop [role=option]').length, r=document.getElementById('st2-cf-pop').getBoundingClientRect();st2CfFermer(true);
  t.sort((a,b)=>a-b);return {med:Math.round(t[2]),max:Math.round(t[t.length-1]),tp:Math.round(tp),n,h:Math.round(r.height),sh:r.height,brut}});
console.log('95 comptes :',PERF.brut);
ok(PERF.med<=200,'95 comptes : un changement de filtre redessine la page en '+PERF.med+' ms (médiane ; au plus '+PERF.max+' ms)');
ok(PERF.n>=95&&(mob||PERF.h<=322),'la liste des 95 comptes s’ouvre en '+PERF.tp+' ms, '+PERF.n+' choix, et défile dans sa hauteur ('+PERF.h+' px)');

ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
