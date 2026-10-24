// Les deux comparateurs : celui du mode Scalping (tous les marchés, ouvert sur les futures ; sans les comptes du swing seul) et
// celui du mode Swing (les comptes qui gardent ta position la nuit : les futures qui le permettent, le forex et les CFD, la crypto).
//   node cpfswing.mjs [largeur hauteur]      (1440 900 par défaut ; 390 844 pour le téléphone)
// Demandes de l'utilisateur : « sur le mode swing, que le comparateur s'adapte aux prop firms qui permettent le swing »
// (18 octobre 2026), puis « dissocier les propfirm swing et scalping… avoir aussi des propfirm forex etc ce que les swingeurs ont
// l'habitude de trader » et « que le comparateur swing apparaisse que sur le mode swing et vice versa pour le scalping » (19 octobre) ;
// puis « est-ce que les scalpeurs tradent sur forex / CFD ? » (oui : le Scalping les a aussi, à un clic) et « les prop firms crypto ».
import {ouvrir,S} from './base.mjs';
import fs from 'fs';
// Les prop firms de forex telles qu'en production avant le forex au Scalping, le drawdown sur le solde et la crypto (sans logos)
const PROD=JSON.parse(fs.readFileSync(new URL('./cpf-forex-prod.json',import.meta.url),'utf8'));
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8372,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
let ko=0;
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){ko++;process.exitCode=1}};
const shot=async(n,full)=>p.screenshot({path:S+'shots/cpfswing-'+M+'-'+n+'.png',fullPage:!!full});
const natives=[];p.on('dialog',d=>{natives.push(d.type());d.dismiss()});
const pause=ms=>p.waitForTimeout(ms);

// Un membre qui a les deux modes, en mode Scalping (le mode du tableau de bord, outils/swing/mode.js)
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,setup:{styles:['Day trading','Swing']},mode:'scalping',modes:['scalping','swing'],rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  currentUser={uid:'m1',email:'membre@exemple.fr'};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  if(typeof jdModeAppliquer==='function')jdModeAppliquer();
  switchView('comparateur');
});
await pause(800);

// 1. Les données : qui garde la nuit, qui ne sert qu'au swing, le forex
const D=await p.evaluate(()=>{
  const F=id=>CPF_DEPART.firmes.find(f=>f.id===id), sw=f=>(f.evals||[]).filter(p=>cpfSwing(p)).map(p=>p.id);
  const pub=CPF_DEPART.firmes.filter(f=>f.publie!==false), fut=pub.filter(f=>cpfFutures(f)), fx=pub.filter(f=>cpfForex(f)), cx=pub.filter(f=>cpfCrypto(f));
  const tous=fut.map(f=>({id:f.id,sw:sw(f),fin:(f.finances||[]).filter(p=>cpfSwing(p)).map(p=>p.id)}));
  const Ls=cpfOffres('eval','swing'), Lc=cpfOffres('eval','scalping');
  const etf=F('elite-trader-funding');
  const M=['futures','forex','crypto'].filter(m=>Lc.some(o=>cpfMarcheDe(o.f)===m)), nom={futures:'Futures',forex:'Forex et CFD',crypto:'Crypto'};
  return {tous,fut:fut.length,fx:fx.map(f=>f.id),cx:cx.map(f=>f.id),nSw:Ls.length,nWe:Ls.filter(o=>{const s=cpfSwing(o.p);return s&&s.nuit&&s.weekend}).length,
    nSwFut:Ls.filter(o=>cpfFutures(o.f)).length,nSwFx:Ls.filter(o=>cpfForex(o.f)).length,nSwCx:Ls.filter(o=>cpfCrypto(o.f)).length,
    nSc:Lc.length,nScFut:Lc.filter(o=>cpfFutures(o.f)).length,nScFx:Lc.filter(o=>cpfForex(o.f)).length,nScCx:Lc.filter(o=>cpfCrypto(o.f)).length,
    scFirmes:[...new Set(Lc.map(o=>o.f.id))].length,scFirmesFut:[...new Set(Lc.filter(o=>cpfFutures(o.f)).map(o=>o.f.id))].length,
    segSc:['Tout'].concat(M.map(m=>nom[m])),segSw:['Tout'].concat(['futures','forex','crypto'].filter(m=>Ls.some(o=>cpfMarcheDe(o.f)===m)).map(m=>nom[m])),
    scPropre:Lc.every(o=>!cpfSwingSeul(o.f,o.p)),scFx:Lc.some(o=>cpfForex(o.f)),swPropre:Ls.every(o=>cpfPourSwing(o.f,o.p)),
    scDtf:Lc.some(o=>o.f.id==='elite-trader-funding'&&o.p.id==='dtf'),
    seul:{t5:!!F('the5ers-futures').swingSeul,dh:!!etf.evals.find(p=>p.id==='diamond-hands').swingSeul&&!!etf.finances.find(p=>p.id==='diamond-hands').swingSeul,
      dtf:!etf.evals.find(p=>p.id==='dtf').swingSeul},
    phi:sw(F('phidias')),dt:sw(F('daytraders')),t5:F('the5ers-futures').evals[0].swing,etf:sw(etf),
    tpt:F('tpt').flat,tradeify:F('tradeify').flat,logos:['daytraders','the5ers-futures','elite-trader-funding'].concat(fx.map(f=>f.id),cx.map(f=>f.id)).every(id=>/^data:image\/png;base64,/.test(F(id).logo||'')),
    notes:fut.filter(f=>!cpfSwingFirme(f)).every(f=>f.swingNote&&f.swingSrc),
    flats:fut.filter(f=>!cpfSwingFirme(f)).map(f=>f.id+' '+f.flat).join(', ')};
});
ok(D.phi.join()==='premium,premium-otp','Phidias : seules les formules Premium gardent la nuit ('+D.phi.join()+')');
ok(D.dt.length===5&&D.t5&&D.t5.nuit&&!D.t5.weekend&&D.etf.join()==='diamond-hands,dtf','DayTraders.com (5 formules), The5ers Futures (la nuit, pas le week-end), Elite Trader Funding (Diamond Hands, DTF)');
ok(D.tous.filter(f=>f.sw.length).map(f=>f.id).sort().join()==='daytraders,elite-trader-funding,phidias,the5ers-futures','en futures, les quatre firmes qui gardent la nuit, aucune autre ('+D.tous.filter(f=>f.sw.length).map(f=>f.id).join()+')');
ok(D.tous.every(f=>f.sw.length===f.fin.length||f.id==='daytraders'),'chaque formule qui garde la nuit a son financé qui la garde aussi (sauf le live de DayTraders, non publié)');
ok(D.tpt==='22h55'&&D.tradeify==='22h45','Take Profit Trader à plat à 22h55 (16:55 à New York, fermeture d’office), Tradeify à 22h45 (16:45)');
ok(D.logos,'les firmes ajoutées (futures du swing, forex, crypto) ont leur logo');
ok(D.notes,'chaque firme de futures sans swing dit sa règle et sa source ('+D.flats+')');
ok(D.seul.t5&&D.seul.dh&&D.seul.dtf,'pensés pour le swing seul : The5ers Futures (la firme), Diamond Hands d’Elite Trader Funding (évaluation et financé) ; Direct to Funded reste dans les deux');
ok(D.scPropre&&D.scDtf&&D.scFx&&D.nSc===D.nScFut+D.nScFx+D.nScCx&&D.nScFut>0,'le comparateur du Scalping : '+D.nSc+' comptes ('+D.nScFut+' en futures, '+D.nScFx+' en forex et CFD, '+D.nScCx+' en crypto), aucun programme du swing seul (Direct to Funded y reste)');
ok(D.swPropre&&D.nSw===D.nSwFut+D.nSwFx+D.nSwCx&&D.nSwFut>0,'le comparateur du Swing : '+D.nSw+' comptes qui gardent la nuit ('+D.nSwFut+' en futures, '+D.nSwFx+' en forex et CFD, '+D.nSwCx+' en crypto)');
const sansDrapeau=await p.evaluate(()=>{const s=[];CPF_DEPART.firmes.filter(f=>['daytraders','the5ers-futures','elite-trader-funding'].indexOf(f.id)>=0||!cpfFutures(f)).forEach(f=>(f.paysInterdits||[]).forEach(n=>{if(!cpfCodePays(n))s.push(f.id+':'+n)}));return s});
ok(!sansDrapeau.length,'chaque pays exclu des firmes ajoutées a son drapeau ('+sansDrapeau.join(', ')+')');
// Le forex et la crypto : chaque firme, chaque formule
const FX=await p.evaluate(()=>{
  const fx=CPF_DEPART.firmes.filter(f=>f.publie!==false&&!cpfFutures(f)), P=CPF_DEPART.plateformes||{}, pb=[], ferme=[], seul=[];
  fx.forEach(f=>{
    if(!f.nom||!f.site)pb.push(f.id+' : nom ou site');
    if(!f.levier||!f.instruments)pb.push(f.id+' : levier ou ce qu’on y trade');
    if(!(f.evals||[]).length)pb.push(f.id+' : aucune évaluation');
    (f.plateformes||[]).forEach(x=>{if(!P[x])pb.push(f.id+' : plateforme inconnue '+x)});
    (f.evals||[]).forEach(e=>{
      // une formule qui garde la nuit dit sa règle officielle ; une qui se ferme chaque soir a l'heure de sa firme et va au Scalping
      if(cpfPourSwing(f,e)){if(!e.swing.src)pb.push(f.id+'/'+e.id+' : sans règle officielle')}
      else{ferme.push(f.id+'/'+e.id);if(cpfSwingSeul(f,e))pb.push(f.id+'/'+e.id+' : ni au Swing ni au Scalping');if(!cpfFlat(f))pb.push(f.id+' : fermée chaque soir sans heure de clôture')}
      if(cpfSwingSeul(f,e)){seul.push(f.id+'/'+e.id);if(!cpfPourSwing(f,e))pb.push(f.id+'/'+e.id+' : du swing seul sans la nuit')}
      if(!(e.tailles||[]).some(l=>l.prix>0))pb.push(f.id+'/'+e.id+' : aucun prix');
      if(cpfEtapes(e)>=2&&!(e.tailles||[]).some(l=>l.objectif2>0))pb.push(f.id+'/'+e.id+' : '+e.etapes+' étapes sans objectif de la 2e');
    });
  });
  return {n:fx.length,pb,noms:fx.map(f=>f.nom),ferme:ferme.filter(x=>cpfForex(CPF_DEPART.firmes.find(f=>f.id===x.split('/')[0]))),seul};
});
ok(FX.n>=6&&!FX.pb.length,'le forex, les CFD et la crypto : '+FX.n+' prop firms ('+FX.noms.join(', ')+'), chacune son site, son levier, ses formules et leurs prix'+(FX.pb.length?' — '+FX.pb.join(' ; '):''));
ok(['fundingpips/2-step-standard','fundingpips/2-step-pro','fundingpips/2-step-flex','fundingpips/1-step-flex','e8-markets/signature'].every(x=>FX.ferme.includes(x)),
  'fermées chaque soir une fois financé, seulement au Scalping : FundingPips sans l’option Swing, E8 Signature ('+FX.ferme.join(', ')+')');
ok(['ftmo/2step-swing','fundingpips/2-step-standard-swing','fundingpips/2-step-pro-swing','fundingpips/2-step-flex-swing','fundingpips/1-step-flex-swing','alpha-capital-group/swing'].every(x=>FX.seul.includes(x)),
  'pensés pour le swing seul, jamais au Scalping : le compte Swing de FTMO, FundingPips avec l’option Swing, Alpha Swing ('+FX.seul.join(', ')+')');

// 2. Le comparateur du mode Scalping : ouvert sur les futures, le forex et la crypto à un clic, rien du swing
const marcheSeg=()=>p.evaluate(()=>[...document.querySelectorAll('#cpf-host .cpx-mk-sc [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join());
const sc=await p.evaluate(()=>{
  const C=[...document.querySelectorAll('#cpf-host .cpx-c')];
  return {swt:!!document.querySelector('#cpf-host .cpx-swt,#cpf-host [role=switch]'),bandeau:!!document.querySelector('#cpf-host .cpx-sw'),
    pills:document.querySelectorAll('#cpf-host .cpf-swing').length,lignes:document.querySelectorAll('#cpf-host .cpx-c-sw').length,mk:document.querySelectorAll('#cpf-host .cpx-c .cpx-mk').length,
    n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,eye:(document.querySelector('#cpf-host .cpx-hero-eye,#cpf-host .cpx-hero .cpx-eye')||document.querySelector('#cpf-host .cpx-hero')||{}).textContent,
    p:(document.querySelector('#cpf-host .cpx-hero p')||{}).textContent,
    intents:[...document.querySelectorAll('#cpf-host .cpx-int b,#cpf-host .cpx-ints b')].map(b=>b.textContent),
    barre:Math.round(document.querySelector('#cpf-host .cpx-bar').getBoundingClientRect().height),
    tailles:[...document.querySelectorAll('#cpf-host .cpx-tailles button')].map(b=>b.textContent).join(' '),
    fx:C.some(c=>/FTMO(?! Futures)|FundingPips|E8 Markets/.test(c.textContent))};
});
ok(!sc.swt&&!sc.bandeau&&!sc.pills&&!sc.lignes&&!sc.mk,'Scalping : ni interrupteur « Mode swing », ni bandeau de la nuit, ni pastille Swing, ni ligne « La nuit · Le week-end »');
ok(sc.n===D.nScFut&&new RegExp('chez '+D.scFirmesFut+' prop firms de futures').test(sc.p||'')&&!sc.fx,'Scalping, ouvert sur les futures : '+sc.n+' comptes chez '+D.scFirmesFut+' prop firms de futures ('+sc.p+')');
const seg0=await marcheSeg();
ok(seg0===D.segSc.map(x=>x+':'+(x==='Futures')).join(),'Scalping : le marché en sélecteur, « Futures » choisi ('+seg0+')');
ok(/scalping/i.test(sc.eye||'')&&!sc.intents.some(t=>/swing/i.test(t)),'Scalping : « Comparateur Minotor · scalping », et pas d’intention « Pour le swing » ('+sc.intents.join(', ')+')');
// six tailles au plus en futures (les plus courantes), parmi celles du rail d'avant
ok(/^Toutes( \d+K)+$/.test(sc.tailles)&&sc.tailles.split(' ').length<=7&&sc.tailles.split(' ').slice(1).every(x=>[25,50,75,100,150,200,250,300].includes(parseInt(x))),'Scalping : le rail des tailles d’avant, six au plus ('+sc.tailles+')');
if(W>=1280)ok(sc.barre<70,'Scalping : la barre du comparateur tient sur une ligne ('+sc.barre+' px)');
await shot('0-scalping');
// « Forex et CFD » à la souris : le forex du Scalping, ses formules qui se ferment chaque soir comprises, rien du swing seul
await p.click('#cpf-host .cpx-mk-sc [role=radio]:has-text("Forex et CFD")');await pause(400);
const scx=await p.evaluate(()=>{const C=[...document.querySelectorAll('#cpf-host .cpx-c')], B=cpfBase(cpfOffres('eval'));
  return {n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,tous:B.every(o=>cpfForex(o.f)),mk:document.querySelectorAll('#cpf-host .cpx-c .cpx-mk').length,
    fp:B.some(o=>o.f.id==='fundingpips'&&o.p.id==='2-step-standard'),e8:B.some(o=>o.f.id==='e8-markets'&&o.p.id==='signature'),seul:B.some(o=>cpfSwingSeul(o.f,o.p)),
    tailles:[...document.querySelectorAll('#cpf-host .cpx-tailles button')].length-1,barre:Math.round(document.querySelector('#cpf-host .cpx-bar').getBoundingClientRect().height),
    p:(document.querySelector('#cpf-host .cpx-hero p')||{}).textContent}});
ok(scx.n===D.nScFx&&scx.tous&&!scx.mk&&scx.fp&&scx.e8&&!scx.seul,'Scalping, « Forex et CFD » : '+scx.n+' comptes, FundingPips sans l’option Swing et E8 Signature compris, ni le compte Swing de FTMO ni Alpha Swing ('+scx.p+')');
ok(scx.tailles<=7&&(W<1280||scx.barre<70),'Scalping, « Forex et CFD » : le rail des tailles garde sept tailles au plus ('+scx.tailles+'), la barre tient sur une ligne ('+scx.barre+' px)');
await shot('0b-scalping-forex');
// « Tout » au clavier (← depuis Futures, puis Début) : chaque carte dit son marché
await p.click('#cpf-host .cpx-mk-sc [role=radio]:has-text("Futures")');await pause(300);
await p.focus('#cpf-host .cpx-mk-sc [aria-checked=true]');await p.keyboard.press('Home');await pause(400);
const sct=await p.evaluate(()=>({n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,foc:(document.activeElement||{}).textContent,
  mk:[...document.querySelectorAll('#cpf-host .cpx-c')].every(c=>c.querySelector('.cpx-mk')),p:(document.querySelector('#cpf-host .cpx-hero p')||{}).textContent}));
ok(sct.n===D.nSc&&sct.foc==='Tout'&&sct.mk&&/futures, forex et CFD/.test(sct.p||''),'Scalping, « Tout » au clavier : '+sct.n+' comptes, chaque carte dit son marché, le focus suit ('+sct.p+')');
await p.keyboard.press('ArrowRight');await pause(400);
const scf=await p.evaluate(()=>({n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,foc:(document.activeElement||{}).textContent,m:cpf.marche}));
ok(scf.n===D.nScFut&&scf.foc==='Futures'&&scf.m==='futures','→ « Futures » : '+scf.n+' comptes, le focus suit');
// La fiche d'un compte du Scalping : quand tout se ferme (plus « La nuit »)
await p.evaluate(()=>{const L=cpfOffres('eval');cpxFiche(L.find(o=>o.f.id==='tpt').id)});await pause(350);
const fsc=await p.evaluate(()=>{const d=document.querySelector('#cpf-portail .cpx-dr');const h=[...d.querySelectorAll('h4')].map(x=>x.textContent);
  return {h,kv:[...d.querySelectorAll('.cpf-kv')].map(k=>k.querySelector('span').textContent+'='+k.querySelector('b').textContent).filter(x=>/^(La nuit|Le week-end|À plat)/.test(x))}});
ok(fsc.h.indexOf('La clôture')>=0&&fsc.h.indexOf('La nuit et le week-end')<0&&fsc.kv.length===1&&/^À plat à=\d\d:\d\d à Paris · 16:55 à New York$/.test(fsc.kv[0]),'Scalping, la fiche de Take Profit Trader : « La clôture », à plat à 16:55 à New York ('+fsc.kv.join(' · ')+')');
await p.keyboard.press('Escape');await pause(200);
const clo=await p.evaluate(async()=>{const L=cpfOffres('eval'), r={};
  for(const [k,f,pl] of [['e8sig','e8-markets','signature'],['fp','fundingpips','2-step-standard'],['ftmo','ftmo','2step-standard'],['e8one','e8-markets','one-6']]){
    const o=L.find(x=>x.f.id===f&&x.p.id===pl);if(!o){r[k]='(absente)';continue}
    cpxFiche(o.id);await new Promise(z=>setTimeout(z,300));
    const d=document.querySelector('#cpf-portail .cpx-dr');r[k]=[...d.querySelectorAll('.cpf-kv')].map(k=>k.querySelector('span').textContent+'='+k.querySelector('b').textContent).filter(x=>/^À plat/.test(x)).join(' · ');
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(z=>setTimeout(z,150));
  }
  return r});
ok(/^À plat à=22:00 à Paris · 16:00 à New York$/.test(clo.e8sig)&&/^À plat à=22:45 à Paris · 16:45 à New York$/.test(clo.fp),'Scalping, la clôture d’E8 Signature (16:00 à New York) et de FundingPips sans l’option (16:45) ('+clo.e8sig+' | '+clo.fp+')');
ok(clo.ftmo==='À plat à=Avant la clôture du vendredi'&&clo.e8one==='À plat à=Pas d’heure imposée par la firme','… le Standard de FTMO : avant la clôture du vendredi ; E8 One : pas d’heure ('+clo.ftmo+' | '+clo.e8one+')');
await p.keyboard.press('Escape');await pause(200);
// La comparaison du Scalping : « À plat à », pas de nuit
await p.evaluate(()=>{const L=cpfOffres('eval');const a=L.find(o=>o.f.id==='tpt'),b=L.find(o=>o.f.id==='apex');cpf.sel=[a.id,b.id];cpfModal(true)});await pause(400);
const csc=await p.evaluate(()=>[...document.querySelectorAll('#cpf-portail .cpx-cw-r')].map(r=>(r.querySelector('.cpx-cw-k span')||{}).textContent||'').filter(t=>/^(La nuit|Le week-end|À plat)/.test(t)));
ok(csc.join()==='À plat à','Scalping, la comparaison : « À plat à », ni « La nuit » ni « Le week-end » ('+csc.join(', ')+')');
await p.evaluate(()=>{cpf.sel=[];cpfModal(false)});await pause(200);

// 3. Le comparateur du mode Swing : la bascule de la barre du haut le montre sur place
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(600);
const sw=await p.evaluate(()=>{
  const C=[...document.querySelectorAll('#cpf-host .cpx-c')];
  return {vue:currentView,on:cpf.swing,html:document.documentElement.classList.contains('jd-swing'),titre:(document.querySelector('#cpf-host .cpx-sw-t b')||{}).textContent,
    x:!!document.querySelector('#cpf-host .cpx-sw-x,#cpf-host .cpx-swt'),n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,cartes:C.length,
    mk:C.every(c=>c.querySelector('.cpx-mk')),eye:(document.querySelector('#cpf-host .cpx-hero-eye,#cpf-host .cpx-hero .cpx-eye')||document.querySelector('#cpf-host .cpx-hero')||{}).textContent,
    groupes:[...document.querySelectorAll('#cpf-host .cpx-sw-g')].map(g=>g.querySelector('.cpx-sw-gl').textContent),
    fut:[...document.querySelectorAll('#cpf-host .cpx-sw-g:first-child .cpx-sw-fi b')].map(b=>b.textContent),
    segM:[...document.querySelectorAll('#cpf-host .cpx-sw-mk [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join(),
    segW:[...document.querySelectorAll('#cpf-host .cpx-sw-we [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')).join(),
    barre:Math.round(document.querySelector('#cpf-host .cpx-bar').getBoundingClientRect().height),stock:(()=>{try{return localStorage.getItem('jd-cpf-swing')}catch(e){return 'x'}})()};
});
ok(sw.vue==='comparateur'&&sw.on===true&&sw.html&&sw.titre==='Le comparateur Swing'&&!sw.x,'en mode Swing, le comparateur reste sur place et devient « Le comparateur Swing » (sans × ni interrupteur)');
ok(sw.n===D.nSw&&/swing/i.test(sw.eye||''),'Swing : '+sw.n+' comptes qui gardent la nuit, « Comparateur Minotor · swing »');
ok(sw.mk,'Swing, « Tout » : chaque carte dit son marché (Futures, Forex et CFD, Crypto)');
const grAtt=['Futures4','Forex et CFD'+D.fx.length].concat(D.cx.length?['Crypto'+D.cx.length]:[]).join();
ok(sw.groupes.join()===grAtt&&sw.fut.length===4,'le bandeau range les firmes : Futures (4), Forex et CFD ('+D.fx.length+')'+(D.cx.length?', Crypto ('+D.cx.length+')':'')+' — '+sw.groupes.join(' · '));
ok(sw.segM===D.segSw.map(x=>x+':'+(x==='Tout')).join()&&sw.segW==='La nuit:true,Nuit et week-end:false','les sélecteurs « '+D.segSw.join(' · ')+' » et « La nuit · Nuit et week-end » ('+sw.segM+')');
ok(sw.stock===null,'rien n’est gardé sur l’appareil : le mode du tableau de bord décide');
if(W>=1280)ok(sw.barre<70,'Swing : la barre du comparateur tient sur une ligne ('+sw.barre+' px)');
await shot('1-swing');
// Le marché : Forex et CFD, puis Futures, à la souris et au clavier
await p.click('#cpf-host .cpx-sw-mk [role=radio]:has-text("Forex et CFD")');await pause(400);
const mfx=await p.evaluate(()=>({n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,
  tous:cpfBase(cpfOffres('eval')).every(o=>cpfForex(o.f)),mk:document.querySelectorAll('#cpf-host .cpx-c .cpx-mk').length,
  groupes:[...document.querySelectorAll('#cpf-host .cpx-sw-g .cpx-sw-gl')].map(g=>g.textContent).join()}));
ok(mfx.n===D.nSwFx&&mfx.tous&&!mfx.mk&&mfx.groupes==='Forex et CFD'+D.fx.length,'« Forex et CFD » : '+mfx.n+' comptes, tous de forex (le marché n’est plus redit sur chaque carte)');
await shot('2-forex');
await p.focus('#cpf-host .cpx-sw-mk [aria-checked=true]');await p.keyboard.press('ArrowLeft');await pause(400);
const mfu=await p.evaluate(()=>({n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,foc:(document.activeElement||{}).textContent,
  seg:[...document.querySelectorAll('#cpf-host .cpx-sw-mk [role=radio]')].map(b=>b.getAttribute('aria-checked')).join()}));
ok(mfu.n===D.nSwFut&&mfu.foc==='Futures'&&mfu.seg===D.segSw.map(x=>String(x==='Futures')).join(),'← « Futures » : '+mfu.n+' comptes, le focus suit');
// Les autres firmes de futures : elles ferment chaque soir (elles sont dans le comparateur du Scalping)
const au0=await p.evaluate(()=>{const b=document.querySelector('#cpf-host .cpx-sw-ab');return {t:b&&b.textContent,exp:b&&b.getAttribute('aria-expanded'),cache:document.getElementById('cpx-sw-al').hidden}});
await p.click('#cpf-host .cpx-sw-ab');await pause(300);
const au=await p.evaluate(()=>{
  const L=[...document.querySelectorAll('#cpx-sw-al li')].map(li=>li.querySelector('.cpx-sw-an b').textContent+'|'+((li.querySelector('.cpx-sw-ah b')||{}).textContent||'')+'|'+((li.querySelector('.cpx-sw-an small')||{}).textContent||''));
  const h=cpfFlat(CPF_DEPART.firmes.find(f=>f.id==='tpt'));
  return {exp:document.querySelector('#cpf-host .cpx-sw-ab').getAttribute('aria-expanded'),L,tpt:h&&h.paris,note:(document.querySelector('#cpf-host .cpx-sw-n')||{}).textContent};
});
ok(au0.exp==='false'&&au0.cache&&/^Les \d+ autres prop firms ferment tout chaque soir/.test(au0.t),'« Les N autres prop firms ferment tout chaque soir » replié au départ ('+au0.t+')');
ok(au.exp==='true'&&au.L.length===D.fut-4&&au.L.some(x=>/^Take Profit Trader\|/.test(x)&&x.split('|')[1]===au.tpt)&&/Elles sont dans le comparateur du mode Scalping\./.test(au.note||''),'déplié : les '+au.L.length+' autres et leur heure (Take Profit Trader à '+au.tpt+' à Paris), « Elles sont dans le comparateur du mode Scalping »');
ok(au.L.some(x=>/^Alpha Futures\|/.test(x)&&/live/i.test(x))&&au.L.some(x=>/^Tradeify\|/.test(x)&&/ancien programme Live/.test(x)),'les exceptions en live (Alpha Prime, l’ancien Live de Tradeify) sont dites');
// Nuit et week-end, au clavier
await p.focus('#cpf-host .cpx-sw-we [aria-checked=true]');await p.keyboard.press('ArrowRight');await pause(350);
const we=await p.evaluate(()=>({n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,t5:cpfBase(cpfOffres('eval')).some(o=>o.f.id==='the5ers-futures'),
  foc:(document.activeElement||{}).textContent,seg:[...document.querySelectorAll('#cpf-host .cpx-sw-we [role=radio]')].map(b=>b.getAttribute('aria-checked')).join(),
  ab:(document.querySelector('#cpf-host .cpx-sw-ab')||{}).textContent,t5l:[...document.querySelectorAll('#cpx-sw-al li')].some(li=>/The5ers Futures/.test(li.textContent)&&/jamais le week-end/.test(li.textContent)),
  note:(document.querySelector('#cpf-host .cpx-sw-n')||{}).textContent,nWeFut:cpfOffres('eval').filter(o=>cpfFutures(o.f)&&cpfSwing(o.p).weekend).length}));
ok(we.n===we.nWeFut&&!we.t5&&we.foc==='Nuit et week-end'&&we.seg==='false,true','→ « Nuit et week-end » : '+we.n+' comptes de futures, plus The5ers (la nuit seulement), le focus suit');
ok(/ferment le week-end, ou chaque soir/.test(we.ab||'')&&we.t5l&&/Celles qui ferment chaque soir sont dans le comparateur du mode Scalping\./.test(we.note||''),'The5ers Futures passe dans « les autres » : « la nuit, jamais le week-end » ; seules celles qui ferment chaque soir sont dans le Scalping');
await shot('3-autres',true);
// Retour à « Tout » et à la nuit seule
await p.click('#cpf-host .cpx-sw-we [role=radio]:has-text("La nuit")');await p.click('#cpf-host .cpx-sw-mk [role=radio]:has-text("Tout")');await pause(300);
const nTout=await p.evaluate(()=>+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent);
ok(nTout===D.nSw,'retour à « Tout » : les '+nTout+' comptes');
// La fiche d'un compte du Swing
await p.evaluate(()=>{const L=cpfOffres('eval');cpxFiche(L.find(o=>o.f.id==='the5ers-futures').id)});await pause(400);
const fi=await p.evaluate(()=>{const d=document.querySelector('#cpf-portail .cpx-dr');const h=[...d.querySelectorAll('h4')].map(x=>x.textContent);
  const kv=[...d.querySelectorAll('.cpf-kv')].map(k=>k.querySelector('span').textContent+'='+k.querySelector('b').textContent);
  return {h,kv:kv.filter(x=>/nuit|week-end|vendredi/i.test(x)),src:(d.querySelector('.cpx-dr-src')||{}).href}});
ok(fi.h.indexOf('La nuit et le week-end')>=0&&fi.h.indexOf('La clôture')<0&&fi.kv.some(x=>x==='La nuit=Permise')&&fi.kv.some(x=>/^Le week-end=Non/.test(x))&&fi.kv.some(x=>/^Taille la nuit=1 mini/.test(x))&&/the5ers\.com/.test(fi.src||''),
  'Swing, la fiche de The5ers : la nuit permise, pas le week-end, 1 mini la nuit, la règle officielle ('+fi.kv.join(' · ')+')');
await shot('4-fiche');
await p.keyboard.press('Escape');await pause(200);
// La fiche d'un compte de forex : son levier, ce qu'on y trade, ses étapes
const ffx=await p.evaluate(async()=>{
  const L=cpfOffres('eval'), o=L.find(o=>cpfForex(o.f)&&cpfEtapes(o.p)>=2)||L.find(o=>cpfForex(o.f));if(!o)return null;
  cpxFiche(o.id);await new Promise(r=>setTimeout(r,350));
  const d=document.querySelector('#cpf-portail .cpx-dr');
  const kv=[...d.querySelectorAll('.cpf-kv')].map(k=>k.querySelector('span').textContent+'='+k.querySelector('b').textContent);
  return {nom:o.f.nom+' '+o.p.nom,etapes:cpfEtapes(o.p),lev:kv.some(x=>/^Levier=/.test(x)),tr:kv.some(x=>/^Ce qu.on y trade=/.test(x)),obj:kv.filter(x=>/^Objectif/.test(x)).join(' · '),
    bonds:kv.some(x=>/^Bonds|^Contrats/.test(x)),nuit:[...d.querySelectorAll('h4')].some(h=>h.textContent==='La nuit et le week-end'),pill:(document.querySelector('#cpf-portail .cpx-dr .cpf-etapes')||{}).textContent};
});
ok(ffx&&ffx.lev&&ffx.tr&&ffx.nuit&&!ffx.bonds&&(ffx.etapes<2||(/puis/.test(ffx.obj)&&(/étapes/.test(ffx.pill||'')||/\d-Step/.test(ffx.nom)))),'la fiche d’un compte de forex ('+(ffx&&ffx.nom)+') : son levier, ce qu’on y trade, la nuit et le week-end'+(ffx&&ffx.etapes>=2?', ses '+ffx.etapes+' étapes et leurs objectifs ('+ffx.obj+')':''));
await p.keyboard.press('Escape');await pause(200);
// Le financé, en mode Swing
await p.click('#cpf-host .cpx-seg button:has-text("Financé")');await pause(400);
const fin1=await p.evaluate(()=>{const L=cpfBase(cpfOffres('fin'));return {n:document.querySelectorAll('#cpf-host .cpx-c').length,tous:L.every(o=>cpfPourSwing(o.f,o.p)),fx:L.some(o=>cpfForex(o.f)),bandeau:!!document.querySelector('#cpf-host .cpx-sw')}});
ok(fin1.n>0&&fin1.tous&&fin1.fx&&fin1.bandeau,'financé, en mode Swing : '+fin1.n+' comptes, tous gardent la nuit, le forex compris');
await shot('5-finance');
await p.click('#cpf-host .cpx-seg button:has-text("Évaluation")');await pause(300);
// La vue liste
await p.evaluate(()=>{cpf.vueL='liste';renderComparateur()});await pause(300);
const li=await p.evaluate(()=>{const L=[...document.querySelectorAll('#cpf-host .cpx-l:not(.cpx-l-h)')];return {n:L.length,deb:L.filter(l=>{const b=l.getBoundingClientRect();return b.right>innerWidth+1}).length}});
ok(li.n>0&&!li.deb,'vue liste : '+li.n+' lignes, rien ne déborde');
await shot('6-liste');
await p.evaluate(()=>{cpf.vueL='cartes';renderComparateur()});await pause(200);
// La comparaison du Swing : « La nuit » et « Le week-end »
await p.evaluate(()=>{const L=cpfOffres('eval');const a=L.find(o=>o.f.id==='phidias'&&o.p.id==='premium'),b=L.find(o=>o.f.id==='the5ers-futures');cpf.sel=[a.id,b.id];cpfModal(true)});await pause(400);
const cmp=await p.evaluate(()=>{const R=[...document.querySelectorAll('#cpf-portail .cpx-cw-r')], k=r=>(r.querySelector('.cpx-cw-k span')||{}).textContent||'';
  const n=R.find(r=>k(r)==='La nuit et le week-end');
  return {nuit:n?[...n.querySelectorAll('.cpx-cw-v')].map(v=>v.textContent.trim()):[],plaque:!!(n&&n.closest('.swf2-cw')),autres:R.map(k).filter(t=>/^(La nuit|Le week-end|À plat)$/.test(t))}});
ok(cmp.plaque&&cmp.nuit.length===2&&/Garde la nuit et le week-end/.test(cmp.nuit[0])&&/à plat le vendredi/.test(cmp.nuit[1])&&!cmp.autres.length,'Swing, la comparaison : la nuit et le week-end de chacun une seule fois, dans « Pour le swing » ('+cmp.nuit.join(' | ')+')');
await shot('7-comparer');
await p.evaluate(()=>{cpf.sel=[];cpfModal(false)});await pause(200);

// 4. Changer de mode sur la page : chaque mode retrouve son comparateur, le marché choisi ne passe pas de l'un à l'autre
await p.evaluate(()=>cpfMarche('forex'));await pause(200);
const st=await p.evaluate(()=>{const a={};jdModeChoisir('scalping',{sans:1});
  a.sc={on:cpf.swing,b:!!document.querySelector('#cpf-host .cpx-sw'),n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,m:cpf.marche};
  jdModeChoisir('swing',{sans:1});a.sw={on:cpf.swing,b:!!document.querySelector('#cpf-host .cpx-sw'),n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,m:cpf.marche};return a});
ok(st.sc.on===false&&!st.sc.b&&st.sc.n===D.nScFut&&st.sc.m==='futures'&&st.sw.on===true&&st.sw.b&&st.sw.n===D.nSw&&st.sw.m==='','Scalping ↔ Swing sur la page : chaque mode son comparateur (le Scalping sur les futures, le Swing sur « Tout »), le choix « Forex et CFD » ne revient pas ('+JSON.stringify(st)+')');

// 5. Les guides de chaque mode
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});jdModeChoisir('scalping',{sans:1});cpfAller('guides')});await pause(450);
const gsc=await p.evaluate(()=>{const r={gf:cpf.gf,h:[...document.querySelectorAll('#cpf-host .cpx-gc h3')].map(h=>h.textContent),
  nFut:cpfFirmesMode('scalping').filter(f=>cpfFutures(f)).length,n:cpfFirmesMode('scalping').length,chips:cpfGFiltres().map(x=>x[1]).join(', ')};
  cpf.gf='tout';cpfAller('guides');r.tout=[...document.querySelectorAll('#cpf-host .cpx-gc h3')].map(h=>h.textContent);return r});
ok(gsc.gf==='futures'&&gsc.h.length===gsc.nFut&&!gsc.h.some(t=>/The5ers Futures|^FTMO$|FundingPips/.test(t))&&/^Toutes, Futures, Forex et CFD/.test(gsc.chips),'Scalping, les guides : ouverts sur les '+gsc.h.length+' prop firms de futures, le marché en filtre ('+gsc.chips+')');
ok(gsc.tout.length===gsc.n&&gsc.tout.indexOf('FTMO')>=0&&gsc.tout.indexOf('FundingPips')>=0&&gsc.tout.indexOf('The5ers Futures')<0,'… « Toutes » : '+gsc.tout.length+' prop firms, le forex compris, sans The5ers Futures (pensée pour le swing seul)');
await p.evaluate(()=>cpfAller('guide','apex'));await pause(900);
const gaSc=await p.evaluate(()=>({swg:!!document.querySelector('#cpf-host .cpx-swg'),btn:[...document.querySelectorAll('#cpf-host button')].some(b=>b.textContent==='Ses comptes dans le comparateur'),
  clo:([...document.querySelectorAll('#cpf-host .cpx-inf-c')].find(c=>/Clôture/.test(c.textContent))||{}).textContent}));
ok(!gaSc.swg&&gaSc.btn&&/16:59/.test(gaSc.clo||''),'Scalping, le guide d’Apex : pas de bloc de la nuit, « Ses comptes dans le comparateur », la clôture à 16:59 à New York');
// Une firme de forex lue par un scalpeur : ses textes du mode Scalping (guide.scalping), puis ceux du swing en mode Swing
const qui=async()=>p.evaluate(()=>{const v=document.querySelector('#cpf-s-verdict'), pre=document.querySelector('#cpf-s-presentation .cpx-bref-t');
  return {v:v?v.textContent.replace(/\s+/g,' '):'',intro:pre?pre.textContent.replace(/\s+/g,' '):'',
    sty:[...document.querySelectorAll('#cpf-host .cpx-sty-c')].map(c=>c.textContent.replace(/\s+/g,' ')).join(' | ')}});
await p.evaluate(()=>cpfAller('guide','ftmo'));await pause(900);
const gfs=await qui(), GF=await p.evaluate(()=>{const f=CPF_DEPART.firmes.find(x=>x.id==='ftmo');return {sc:f.guide.scalping,sw:{pourQui:f.guide.pourQui,intro:f.guide.intro}}});
ok(gfs.v.indexOf(GF.sc.pourQui)>=0&&gfs.v.indexOf(GF.sc.pour[0])>=0&&gfs.intro.indexOf('Aucune durée minimale')>=0&&gfs.v.indexOf(GF.sw.pourQui)<0,'Scalping, le guide de FTMO : ses mots pour le scalpeur (présentation, points forts, pour qui)');
ok(/HFT et tick scalping/.test(gfs.sty)&&/Couverture entre comptes/.test(gfs.sty),'Scalping, le guide de FTMO : ses styles du scalping (HFT, couverture entre comptes…)');
await shot('8b-guide-ftmo-scalping');
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});cpf.gf='tout';cpfAller('guides')});await pause(450);
const gsw=await p.evaluate(()=>{const r={h:[...document.querySelectorAll('#cpf-host .cpx-gc h3')].map(h=>h.textContent),n:cpfFirmesMode('swing').length,chips:cpfGFiltres().map(x=>x[1]).join(', ')};
  cpf.gf='futures';cpfAller('guides');r.fut=document.querySelectorAll('#cpf-host .cpx-gc h3').length;cpf.gf='forex';cpfAller('guides');r.fx=document.querySelectorAll('#cpf-host .cpx-gc h3').length;cpf.gf='tout';return r});
ok(gsw.h.length===gsw.n&&gsw.n===4+D.fx.length+D.cx.length&&gsw.fut===4&&gsw.fx===D.fx.length&&/Futures, Forex et CFD/.test(gsw.chips),'Swing, les guides : '+gsw.n+' prop firms ; « Futures » '+gsw.fut+', « Forex et CFD » '+gsw.fx+' ('+gsw.chips+')');
await p.evaluate(()=>cpfAller('guide','phidias'));await pause(900);
const gp=await p.evaluate(()=>{const b=document.querySelector('#cpf-host .cpx-swg');return {c:b?[...b.querySelectorAll('.cpx-swg-c h4')].map(h=>h.textContent):[],
  n:[...document.querySelectorAll('#cpf-host .cpx-swg-n')].map(x=>x.textContent).join(' '),sty:[...document.querySelectorAll('#cpf-host .cpx-sty-c')].map(c=>c.textContent).find(t=>/Swing/.test(t))}});
ok(gp.c.join()==='Premium,Premium OTP'&&/Express/.test(gp.n)&&/Premium OTP seulement|Premium et Premium OTP seulement/.test(gp.sty||''),'Swing, le guide de Phidias : Premium et Premium OTP gardent la nuit, les autres se ferment ('+gp.sty+')');
await p.evaluate(()=>{const e=document.querySelector('#cpf-host .cpx-swg');if(e)e.scrollIntoView({block:'center'})});await pause(500);
await shot('8-guide-phidias');
await p.evaluate(()=>cpfAller('guide','daytraders'));await pause(900);
const gd=await p.evaluate(()=>{const t=[...document.querySelectorAll('#cpf-host .cpx-inf-c')].find(c=>/Clôture/.test(c.textContent));return t?t.querySelector('b').textContent+' · '+t.querySelector('p').textContent:''});
ok(/Pas d’heure/.test(gd)&&/nuit et le week-end/.test(gd),'Swing, le guide de DayTraders.com : pas d’heure de clôture ('+gd+')');
await p.evaluate(()=>cpfAller('guide','apex'));await pause(900);
const ga=await p.evaluate(()=>{const b=document.querySelector('#cpf-host .cpx-swg.non');return {t:b?b.textContent.replace(/\s+/g,' '):'',btn:[...document.querySelectorAll('#cpf-host button')].some(b=>b.textContent==='Ses comptes dans le comparateur')}});
ok(/pas de swing chez Apex/.test(ga.t)&&/16:59 à New York/.test(ga.t)&&!ga.btn,'Swing, le guide d’Apex : pas de swing, tout se ferme à 16:59 à New York, et pas de « Ses comptes dans le comparateur » (ils n’y sont pas)');
const gfx=await p.evaluate(async()=>{const f=CPF_DEPART.firmes.find(x=>cpfForex(x));if(!f)return {nom:'(aucune)'};cpfAller('guide',f.id);await new Promise(r=>setTimeout(r,900));
  const t=document.querySelector('#cpf-host').textContent;return {nom:f.nom,lev:/Levier/.test(t),lot:/lot/.test(t),btn:[...document.querySelectorAll('#cpf-host button')].some(b=>b.textContent==='Ses comptes dans le comparateur'),
    bonds:/Bonds/.test(t),swg:!!document.querySelector('#cpf-host .cpx-swg:not(.non)')}});
ok(gfx.lev&&gfx.lot&&gfx.btn&&gfx.swg&&!gfx.bonds,'Swing, le guide de '+gfx.nom+' (forex) : son levier, ses commissions par lot, la nuit et le week-end, « Ses comptes dans le comparateur »');
await p.evaluate(()=>cpfAller('guide','ftmo'));await pause(900);
const gfw=await qui();
ok(gfw.v.indexOf(GF.sw.pourQui)>=0&&gfw.v.indexOf(GF.sc.pourQui)<0&&gfw.intro.indexOf(GF.sw.intro.slice(0,60))>=0,'Swing, le guide de FTMO : ses mots pour le swing trader');
await shot('9-guide-forex');
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});cpf.gf='tout'});await pause(200);

// 6. Le Mode Trading : un compte qui garde la nuit n'a pas d'heure de flat (la nuit seule : le vendredi)
const mt=await p.evaluate(()=>{
  const F=id=>CPF_DEPART.firmes.find(f=>f.id===id);
  const P=F('phidias').evals.find(p=>p.id==='premium'), T5=F('the5ers-futures').evals[0], X=F('apex').evals[0];
  const lundi=Date.parse('2026-10-19T15:00:00Z'), vendredi=Date.parse('2026-10-23T15:00:00Z');
  // Un compte sans formule : ce que disent toutes les formules de sa firme (DayTraders.com : toutes gardent la nuit)
  const dt=mtRegles({propFirm:'DayTraders.com',size:50000,phase:'challenge'}), ph=mtRegles({propFirm:'Phidias',size:50000,phase:'challenge'});
  return {phi:mtFlat(F('phidias'),lundi,P.swing),t5l:mtFlat(F('the5ers-futures'),lundi,T5.swing),t5v:mtFlat(F('the5ers-futures'),vendredi,T5.swing),apex:mtFlat(F('apex'),lundi,X.swing),
    dt:dt.sw&&dt.sw.nuit&&dt.sw.weekend&&mtFlat(dt.F,lundi,dt.sw)===null,phiSans:!ph.sw&&mtFlat(ph.F,lundi,ph.sw)>0};
});
ok(mt.phi===null&&mt.t5l===null&&mt.t5v>0&&mt.apex>0,'Mode Trading : Phidias Premium sans heure de flat, The5ers seulement le vendredi, Apex chaque jour');
ok(mt.dt&&mt.phiSans,'un compte sans formule : DayTraders.com garde la nuit (toutes ses formules), Phidias non (Express et Fundamental ferment)');

// 6 bis. Le mode Swing : « Où swinguer » et la règle d'une position lisent la nuit de chaque formule
const sw2=await p.evaluate(()=>{
  const d=getUserData();
  d.accounts={'PHI-01-C':{displayName:'Phidias 50K',propFirm:'Phidias',size:50000,phase:'challenge',state:'active',cpf:{f:'phidias',p:'premium',t:50000,type:'eval'},challenge:{days:[]}},
    'APX-01-C':{displayName:'Apex 50K',propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',cpf:{f:'apex',p:CPF_DEPART.firmes.find(f=>f.id==='apex').evals[0].id,t:50000,type:'eval'},challenge:{days:[]}},
    'T5-01-C':{displayName:'The5ers 50K',propFirm:'The5ers Futures',size:50000,phase:'challenge',state:'active',cpf:{f:'the5ers-futures',p:'swing',t:50000,type:'eval'},challenge:{days:[]}},
    'DT-01-C':{displayName:'DayTraders 50K',propFirm:'DayTraders.com',size:50000,phase:'challenge',state:'active',challenge:{days:[]}}};
  // Une position ouverte le mercredi 14 octobre, gardée jusqu'au dimanche 18 (la nuit, et le week-end)
  d.swing={v:1,positions:[{id:'p1',sym:'MNQ',sens:'long',qty:{'PHI-01-C':1,'APX-01-C':1,'T5-01-C':1,'DT-01-C':1},comptes:['PHI-01-C','APX-01-C','T5-01-C','DT-01-C'],entree:24800,date:'2026-10-14',heure:'16:00',stop:24600,stop0:24600,cibles:[25200]}],plans:{},pref:{},overnight:{}};
  const now=Date.parse('2026-10-18T12:00:00Z'), R=swRegle(d.swing.positions[0],now), et={};R.forEach(r=>et[r.k]=r.etat);
  const N=k=>swNuitDe(d.accounts[k]);
  const h=swReglesHTML(), t=document.createElement('div');t.innerHTML=h;
  return {et,phi:N('PHI-01-C'),t5:N('T5-01-C'),dt:N('DT-01-C'),apx:N('APX-01-C'),
    lignes:[...t.querySelectorAll('.sw-rg')].map(g=>g.querySelector('.sw-rg-t b').textContent+' = '+g.querySelector('.sw-rg-t em').textContent),
    switchs:[...t.querySelectorAll('.sw-rg-c')].map(li=>li.querySelector('.sw-rg-cn b').textContent+':'+(li.querySelector('[role=switch]')?'interrupteur':(li.querySelector('.sw-rg-sl')||{}).textContent)),
    pied:!!t.querySelector('.sw-pied'),cpf:!!t.querySelector('.sw-rg-cpf'),
    carte:swcEtat('T5-01-C',d,now).flat};
});
ok(sw2.et['PHI-01-C']==='ok'&&sw2.et['DT-01-C']==='ok'&&sw2.et['APX-01-C']==='hors'&&sw2.et['T5-01-C']==='hors','une position gardée du mercredi au dimanche : en règle chez Phidias Premium et DayTraders.com, hors règle chez Apex (chaque soir) et The5ers (le week-end) ('+JSON.stringify(sw2.et)+')');
ok(!sw2.phi.flat&&sw2.phi.sw&&sw2.t5.ven&&/^22:50 le vendredi$/.test(sw2.t5.flat)&&sw2.apx.flat==='22:59'&&!sw2.dt.flat,'la nuit de chaque compte : Phidias Premium et DayTraders sans flat, The5ers à 22:50 le vendredi, Apex à 22:59 ('+[sw2.phi.flat,sw2.t5.flat,sw2.apx.flat,sw2.dt.flat].join(' | ')+')');
ok(sw2.lignes.some(x=>/^Phidias.* = Garde la nuit et le week-end$/.test(x))&&sw2.lignes.some(x=>/^The5ers.* = Garde la nuit · à plat le vendredi à 22:50$/.test(x))&&sw2.lignes.some(x=>/^Apex.* = À plat chaque soir à 22:59$/.test(x)),'« Où swinguer » : ce que chaque firme dit de la nuit ('+sw2.lignes.join(' ; ')+')');
ok(sw2.switchs.some(x=>/^Phidias 50K:Premium : nuit et week-end$/.test(x))&&sw2.switchs.some(x=>/^Apex 50K:interrupteur$/.test(x)),'le compte dont la formule garde la nuit n’a pas d’interrupteur, les autres gardent « Ce compte l’autorise » ('+sw2.switchs.join(' ; ')+')');
ok(!sw2.pied&&!sw2.cpf,'plus de « les firmes demandent toutes d’être à plat » quand une formule garde la nuit');
ok(sw2.carte==='22:50 le vendredi','la carte du compte The5ers : à plat le vendredi ('+sw2.carte+')');
// Que des firmes qui ferment chaque soir : la phrase, et le lien vers le comparateur du Swing
const sw3=await p.evaluate(()=>{const d=getUserData();['PHI-01-C','T5-01-C','DT-01-C'].forEach(k=>delete d.accounts[k]);
  const t=document.createElement('div');t.innerHTML=swReglesHTML();const b=t.querySelector('.sw-rg-cpf');return {pied:!!t.querySelector('.sw-pied'),b:b&&b.textContent}});
ok(sw3.pied&&/Les prop firms qui gardent la nuit/.test(sw3.b||'')&&/DayTraders/.test(sw3.b||'')&&/forex/.test(sw3.b||''),'que des firmes qui ferment chaque soir : la phrase et « Les prop firms qui gardent la nuit » ('+sw3.b+')');
await p.evaluate(()=>{const d=getUserData();d.accounts={};d.swing={v:1,positions:[],plans:{},pref:{},overnight:{}};jdModeChoisir('swing',{sans:1});cpf.marche='forex';swVoirCpf()});await pause(500);
ok(await p.evaluate(()=>currentView==='comparateur'&&cpf.swing===true&&cpf.marche===''&&!!document.querySelector('#cpf-host .cpx-sw')),'un clic : le comparateur du Swing, sur « Tout »');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await pause(200);

// 7. Les correctifs : posés une fois dans Firestore par le premier admin (jamais par un membre)
const corriger=async(etat)=>p.evaluate(async([etat,PROD])=>{
  const db={},cle=a=>a.filter(x=>typeof x==='string').join('/'),ecr=[];
  const fx=CPF_DEPART.firmes.filter(f=>f.marche==='forex').map(f=>f.id), cx=CPF_DEPART.firmes.filter(f=>f.marche==='crypto').map(f=>f.id), swf=['daytraders','the5ers-futures','elite-trader-funding'];
  // les prop firms de PropFirmMatch (24 octobre 2026) n'étaient dans aucun de ces Firestore d'avant : le correctif pfm-2026-10-24 les ajoute
  const nouv=typeof CPF_PFM_NOUVELLES!=='undefined'?CPF_PFM_NOUVELLES:[], avant=f=>nouv.indexOf(f.id)<0;
  const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
  if(etat==='prod'){
    // La production du 19 octobre : les firmes de futures, le forex d'avant (sans E8 Signature ni FundingPips sans l'option, son
    // drawdown en TRAIL, sans le swing seul de FTMO, d'Alpha et de FundingPips), pas de crypto ; tous les correctifs d'avant posés
    CPF_DEPART.firmes.filter(f=>fx.indexOf(f.id)<0&&cx.indexOf(f.id)<0&&avant(f)).forEach(f=>{const c=JSON.parse(JSON.stringify(f));delete c.id;db['firmes/'+f.id]=c});
    PROD.firmes.forEach(f=>{const c=JSON.parse(JSON.stringify(f));delete c.id;c.logo=(CPF_DEPART.firmes.find(x=>x.id===f.id)||{}).logo||'';db['firmes/'+f.id]=c});
    const pl={};PROD.plateformes.forEach(k=>{if(CPF_DEPART.plateformes[k])pl[k]=JSON.parse(JSON.stringify(CPF_DEPART.plateformes[k]))});
    db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:pl,correctifs:['apex-min-500','lucid-2026-10','tradeify-select-2026-10','swing-2026-10','forex-2026-10-19']};
  }else if(etat==='origine'){
    // Firestore d'avant le swing : les 12 firmes d'origine, sans swing, Take Profit Trader à 23h00
    CPF_DEPART.firmes.filter(f=>swf.indexOf(f.id)<0&&fx.indexOf(f.id)<0&&cx.indexOf(f.id)<0&&avant(f)).forEach(f=>{
      const c=JSON.parse(JSON.stringify(f));delete c.id;delete c.swingNote;delete c.swingSrc;delete c.swingSeul;delete c.marche;
      (c.evals||[]).concat(c.finances||[]).forEach(p=>{delete p.swing;delete p.swingSeul});if(f.id==='tpt')c.flat='23h00';if(f.id==='tradeify')c.flat='22h59';db['firmes/'+f.id]=c});
    db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:{},correctifs:['apex-min-500','lucid-2026-10','tradeify-select-2026-10']};
  }else if(etat==='lot1'){
    // Firestore où le premier correctif du forex (« forex-2026-10 ») a déjà posé ses trois firmes : les autres arrivent quand même
    CPF_DEPART.firmes.filter(f=>(fx.indexOf(f.id)<0||['ftmo','the5ers','fundednext-cfd'].indexOf(f.id)>=0)&&cx.indexOf(f.id)<0&&avant(f)).forEach(f=>{const c=JSON.parse(JSON.stringify(f));delete c.id;db['firmes/'+f.id]=c});
    db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:JSON.parse(JSON.stringify(CPF_DEPART.plateformes)),
      correctifs:['apex-min-500','lucid-2026-10','tradeify-select-2026-10','swing-2026-10','forex-2026-10']};
  }else{
    // Firestore d'après le swing (19 octobre) : les 15 firmes de futures, sans les programmes du swing seul ni le forex ; une plateforme renommée dans l'admin
    CPF_DEPART.firmes.filter(f=>fx.indexOf(f.id)<0&&cx.indexOf(f.id)<0&&avant(f)).forEach(f=>{const c=JSON.parse(JSON.stringify(f));delete c.id;delete c.swingSeul;delete c.marche;
      (c.evals||[]).concat(c.finances||[]).forEach(p=>delete p.swingSeul);db['firmes/'+f.id]=c});
    const pl={};PROD.plateformes.forEach(k=>{if(CPF_DEPART.plateformes[k]&&['mt4','mt5','ctrader','dxtrade','matchtrader','tradelocker'].indexOf(k)<0)pl[k]=JSON.parse(JSON.stringify(CPF_DEPART.plateformes[k]))});
    const k0=Object.keys(pl)[0];pl[k0].nom='Nom choisi dans l’admin';
    db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:pl,correctifs:['apex-min-500','lucid-2026-10','tradeify-select-2026-10','swing-2026-10'],k0};
  }
  const sv={fbFns:window.fbFns,fbDb:window.fbDb,u:currentUser};
  window.fbDb={};window.fbFns={collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async setDoc(d,v,o){ecr.push(d.path);db[d.path]=o&&o.merge?Object.assign({},db[d.path]||{},JSON.parse(JSON.stringify(v))):JSON.parse(JSON.stringify(v))},
    async addDoc(c,v){const id='h'+Object.keys(db).length;db[c.path+'/'+id]=JSON.parse(JSON.stringify(v));return {id}}};
  const attendre=()=>new Promise(r=>setTimeout(r,500));
  currentUser={uid:'m1',email:'membre@exemple.fr'};await cpfCharger(true);await attendre();
  const membre=ecr.length;
  currentUser={uid:'a1',email:'hichemgff@gmail.com'};await cpfCharger(true);await attendre();
  const n1=ecr.length;await cpfCharger(true);await attendre();
  const F=id=>db['firmes/'+id]||{}, premium=(F('phidias').evals||[]).find(p=>p.id==='premium'), fprem=(F('phidias').finances||[]).find(p=>p.id==='premium');
  const etf=F('elite-trader-funding'), m=db['firmes/_meta'];
  const dep=id=>CPF_DEPART.firmes.find(x=>x.id===id), sig=f=>(f.evals||[]).concat(f.finances||[]).map(p=>p.id+(p.swing&&p.swing.nuit?'+nuit':'')+(p.swingSeul?'+seul':'')).join();
  const sans=f=>{const c=JSON.parse(JSON.stringify(f));delete c.majLe;delete c.id;return canon(c)};
  const r={membre,swf:swf.filter(id=>F(id).publie).length,fx:fx.filter(id=>F(id).publie&&F(id).marche==='forex').length,nfx:fx.length,
    cx:cx.filter(id=>F(id).publie&&F(id).marche==='crypto').length,ncx:cx.length,
    fxSw:fx.every(id=>sig(F(id))===sig(dep(id))),
    egal:fx.concat(cx).filter(id=>sans(F(id))!==sans(cpfAdmPropre(dep(id)))),
    phi:!!(premium&&premium.swing&&premium.swing.nuit&&fprem&&fprem.swing&&fprem.swing.weekend),express:!(F('phidias').evals||[]).find(p=>p.id==='express').swing,
    tpt:F('tpt').flat,tradeify:F('tradeify').flat,notes:Object.keys(db).filter(k=>/^firmes\/[a-z]/.test(k)&&fx.indexOf(k.slice(7))<0).every(k=>db[k].swingNote),
    seul:!!F('the5ers-futures').swingSeul&&!!(etf.evals||[]).find(p=>p.id==='diamond-hands').swingSeul&&!!(etf.finances||[]).find(p=>p.id==='diamond-hands').swingSeul&&!(etf.evals||[]).find(p=>p.id==='dtf').swingSeul,
    histo:Object.keys(db).filter(k=>k.startsWith('firmesHisto/')).length,
    meta:['swing-2026-10','forex-2026-10-19','dd-solde-2026-10','marches-2026-10'].every(c=>(m.correctifs||[]).indexOf(c)>=0),
    pl:Object.keys(CPF_DEPART.plateformes).every(k=>m.plateformes&&m.plateformes[k]),plNom:m.k0?m.plateformes[m.k0].nom:'',
    une:ecr.length===n1,src:cpf.src,sw:cpfOffres('eval','swing').length,sc:cpfOffres('eval','scalping').length,scPropre:cpfOffres('eval','scalping').every(o=>!cpfSwingSeul(o.f,o.p))};
  window.fbFns=sv.fbFns;window.fbDb=sv.fbDb;currentUser=sv.u;cpf.d=null;cpf.src='depart';cpf.meta=null;
  return r},[etat,PROD]);
const cor=await corriger('origine');
ok(cor.membre===0,'correctifs : un membre n’écrit jamais rien ('+cor.membre+')');
ok(cor.swf===3&&cor.phi&&cor.express&&cor.tpt==='22h55'&&cor.tradeify==='22h45'&&cor.notes,'correctifs, Firestore d’avant le swing : le premier admin ajoute les 3 firmes de futures du swing, pose la nuit de Phidias Premium (pas d’Express), Take Profit Trader à 22h55, Tradeify à 22h45, la règle de chaque firme');
ok(cor.fx===cor.nfx&&cor.cx===cor.ncx&&cor.fxSw&&!cor.egal.length&&cor.seul&&cor.pl,'… et les '+cor.fx+' prop firms de forex (leurs formules, leur nuit) et les '+cor.cx+' de crypto, telles que dans les données de départ, les programmes du swing seul, les plateformes dans _meta'+(cor.egal.length?' — différentes : '+cor.egal.join(', '):''));
ok(cor.histo===12&&cor.meta&&cor.une&&cor.src==='firestore'&&cor.sw===D.nSw&&cor.sc===D.nSc&&cor.scPropre,'correctifs : la fiche d’avant de chacune des 12 firmes dans l’historique, retenus dans _meta, posés une seule fois ; relu, le comparateur donne '+cor.sw+' comptes au Swing et '+cor.sc+' au Scalping ('+JSON.stringify(cor)+')');
const cor2=await corriger('swing');
ok(cor2.membre===0&&cor2.fx===cor2.nfx&&cor2.cx===cor2.ncx&&cor2.fxSw&&!cor2.egal.length&&cor2.seul&&cor2.histo===2&&cor2.meta&&cor2.une,'Firestore d’après le swing : le forex et la crypto ajoutés, The5ers Futures et Diamond Hands marqués « swing seul » (leur fiche d’avant dans l’historique : 2 — un correctif suivant part de ce qu’a écrit le précédent), une seule fois ('+JSON.stringify(cor2)+')');
ok(cor2.pl&&cor2.plNom==='Nom choisi dans l’admin'&&cor2.sc===D.nSc&&cor2.scPropre&&cor2.sw===D.nSw,'… les plateformes du forex ajoutées sans écraser celles de l’admin ; relu, le Scalping n’a plus ni The5ers Futures ni Diamond Hands ('+JSON.stringify(cor2)+')');
const cor3=await corriger('lot1');
ok(cor3.membre===0&&cor3.fx===cor3.nfx&&cor3.fxSw&&!cor3.egal.length&&cor3.histo===0&&cor3.meta&&cor3.une&&cor3.sw===D.nSw&&cor3.sc===D.nSc,
  'Firestore où le premier lot du forex est déjà posé : les '+(cor3.nfx-3)+' autres prop firms de forex ajoutées, rien d’autre de réécrit, une seule fois ('+JSON.stringify(cor3)+')');
const cor4=await corriger('prod');
ok(cor4.membre===0&&cor4.fx===cor4.nfx&&cor4.cx===cor4.ncx&&cor4.fxSw&&!cor4.egal.length&&cor4.meta&&cor4.une&&cor4.pl&&cor4.sw===D.nSw&&cor4.sc===D.nSc&&cor4.scPropre,
  'Firestore de la production (19 octobre) : le premier admin pose le drawdown sur le solde, les formules fermées chaque soir, le swing seul, les clôtures, les textes et la crypto ; chaque firme de forex et de crypto relue telle que dans les données de départ, une seule fois ('+JSON.stringify(cor4)+')');

// 8. L'admin : le marché d'une firme, le swing seul, la nuit d'une formule, ses étapes
await p.evaluate(()=>{currentUser={uid:'admin',email:'hichemgff@gmail.com'};appliquerAccesAdmin();switchView('admin');cpfAdmOnglet('firmes')});await pause(500);
await p.evaluate(()=>cpfAdmOuvrir('the5ers-futures'));await pause(300);
const adF=await p.evaluate(()=>{const t=[...document.querySelectorAll('#cpf-adm .pf-champ')].map(c=>c.textContent.trim().slice(0,40));
  return {marche:t.some(x=>/^Marché/.test(x)),seul:t.some(x=>/^Pensée pour le swing seul/.test(x)),lev:t.some(x=>/^Levier/.test(x)),v:!!cpfAdm.edit.swingSeul}});
ok(adF.marche&&adF.seul&&adF.lev&&adF.v,'admin, la firme : « Marché », « Levier », « Pensée pour le swing seul » (cochée pour The5ers Futures)');
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Évaluations")');await pause(300);
const ad=await p.evaluate(()=>{const t=[...document.querySelectorAll('#cpf-adm .pf-champ')].map(c=>c.textContent.trim().slice(0,40));
  const th=[...document.querySelectorAll('#cpf-adm th')].map(x=>x.textContent);
  return {nuit:t.some(x=>/^Garde la nuit/.test(x)),we:t.some(x=>/^Garde le week-end/.test(x)),et:t.some(x=>/^Étapes de l/.test(x)),seul:t.some(x=>/^Pensée pour le swing seul/.test(x)),
    o2:th.some(x=>/Objectif étape 2/.test(x)),lim:(cpfAdm.edit.evals[0].swing||{}).limite,ed:cpfAdm.edit.evals[0].swing.weekend}});
ok(ad.nuit&&ad.we&&ad.et&&ad.seul&&ad.o2&&/1 mini/.test(ad.lim||'')&&ad.ed===false,'admin, une formule : « Garde la nuit », « Garde le week-end », la taille permise la nuit, « Étapes de l’évaluation », « Pensée pour le swing seul », la colonne « Objectif étape 2 $ »');
const pr=await p.evaluate(()=>{const c=cpfAdmCopie(CPF_DEPART.firmes.find(f=>f.id==='apex'));cpfAdmNorm(c);const out=cpfAdmPropre(c);return {vide:(out.evals||[]).every(p=>!('swing' in p)),t5:!!cpfAdmPropre((()=>{const x=cpfAdmCopie(CPF_DEPART.firmes.find(f=>f.id==='the5ers-futures'));cpfAdmNorm(x);return x})()).evals[0].swing}});
ok(pr.vide&&pr.t5,'admin : un swing vide n’est pas enregistré, celui de The5ers l’est');
await shot('10-admin');
await p.evaluate(()=>{cpfAdm.edit=null;cpfAdm.sale=false;currentUser={uid:'m1',email:'membre@exemple.fr'};switchView('comparateur')});await pause(300);

// 9. Le téléphone, rien de natif, aucune bulle title, rien ne déborde
await p.evaluate(()=>{cpf.vue='liste';jdModeChoisir('swing',{sans:1});cpfAller('comparateur')});await pause(400);
const fin2=await p.evaluate(()=>{const r=[...document.querySelectorAll('#cpf-host .cpx-sw *')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.right>innerWidth+1||b.left<-1)}).length;
  const cib=[...document.querySelectorAll('#cpf-host .cpx-sw button')].filter(b=>{const x=b.getBoundingClientRect();return x.width&&(x.height<32||x.width<32)}).map(b=>b.textContent.trim()||b.getAttribute('aria-label'));
  return {deb:r,page:document.documentElement.scrollWidth>innerWidth+1,titres:document.querySelectorAll('#cpf-host [title],#cpf-portail [title]').length,cib}});
ok(!fin2.deb&&!fin2.page,'rien ne déborde à '+W+' px ('+JSON.stringify(fin2)+')');
ok(!fin2.titres,'aucune bulle title');
ok(!fin2.cib.length,'les boutons du bandeau sont assez grands ('+fin2.cib.join(', ')+')');
await shot('11-fin');
ok(!natives.length,'aucune fenêtre native ('+natives.join()+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.join(' | '):''));
console.log(ko?ko+' échec(s)':'TOUT EST OK');
await fin();
