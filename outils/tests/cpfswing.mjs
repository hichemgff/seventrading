// Le mode swing du comparateur : les prop firms qui gardent ta position la nuit (et le week-end).
//   node cpfswing.mjs [largeur hauteur]      (1440 900 par défaut ; 390 844 pour le téléphone)
// Demande de l'utilisateur (18 octobre 2026) : « sur le mode swing, que le comparateur s'adapte aux prop firms qui
// permettent le swing » (relevé sur propfirmmatch.com et les règles officielles des firmes).
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8372,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
let ko=0;
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){ko++;process.exitCode=1}};
const shot=async(n,full)=>p.screenshot({path:S+'shots/cpfswing-'+M+'-'+n+'.png',fullPage:!!full});
const natives=[];p.on('dialog',d=>{natives.push(d.type());d.dismiss()});
const pause=ms=>p.waitForTimeout(ms);

// Un membre, sans style « Swing » au départ, sans choix gardé
await p.evaluate(()=>{
  try{localStorage.removeItem('jd-cpf-swing')}catch(_){}
  window.saveUserData=async d=>{userDataCache=d};
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,setup:{styles:['Day trading']},rules:{challenge:[],funded:[]},accounting:{months:[],expenses:[],payouts:[]},accounts:{}}));
  currentUser={uid:'m1',email:'membre@exemple.fr'};
  document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  cpf.swing=null;switchView('comparateur');
});
await pause(800);

// 1. Les données : qui garde la nuit
const D=await p.evaluate(()=>{
  const F=id=>CPF_DEPART.firmes.find(f=>f.id===id), sw=f=>(f.evals||[]).filter(p=>cpfSwing(p)).map(p=>p.id);
  const tous=CPF_DEPART.firmes.filter(f=>f.publie!==false).map(f=>({id:f.id,sw:sw(f),fin:(f.finances||[]).filter(p=>cpfSwing(p)).map(p=>p.id)}));
  const L=cpfOffres('eval'), n=L.filter(cpfSwingPasse).length;
  return {tous,n,nWe:L.filter(o=>{const s=cpfSwing(o.p);return s&&s.nuit&&s.weekend}).length,
    phi:sw(F('phidias')),dt:sw(F('daytraders')),t5:F('the5ers-futures').evals[0].swing,etf:sw(F('elite-trader-funding')),
    tpt:F('tpt').flat,tradeify:F('tradeify').flat,logos:['daytraders','the5ers-futures','elite-trader-funding'].every(id=>/^data:image\/png;base64,/.test(F(id).logo||'')),
    notes:CPF_DEPART.firmes.filter(f=>!cpfSwingFirme(f)).every(f=>f.swingNote&&f.swingSrc),
    flats:CPF_DEPART.firmes.filter(f=>!cpfSwingFirme(f)).map(f=>f.id+' '+f.flat).join(', ')};
});
ok(D.phi.join()==='premium,premium-otp','Phidias : seules les formules Premium gardent la nuit ('+D.phi.join()+')');
ok(D.dt.length===5&&D.t5&&D.t5.nuit&&!D.t5.weekend&&D.etf.join()==='diamond-hands,dtf','DayTraders.com (5 formules), The5ers Futures (la nuit, pas le week-end), Elite Trader Funding (Diamond Hands, DTF)');
ok(D.tous.filter(f=>f.sw.length).map(f=>f.id).sort().join()==='daytraders,elite-trader-funding,phidias,the5ers-futures','les quatre firmes qui gardent la nuit, aucune autre ('+D.tous.filter(f=>f.sw.length).map(f=>f.id).join()+')');
ok(D.tous.every(f=>f.sw.length===f.fin.length||f.id==='daytraders'),'chaque formule qui garde la nuit a son financé qui la garde aussi (sauf le live de DayTraders, non publié)');
ok(D.tpt==='22h55'&&D.tradeify==='22h45','Take Profit Trader à plat à 22h55 (16:55 à New York, fermeture d’office), Tradeify à 22h45 (16:45)');
ok(D.logos,'les trois nouvelles firmes ont leur logo');
ok(D.notes,'chaque firme sans swing dit sa règle et sa source ('+D.flats+')');
const sansDrapeau=await p.evaluate(()=>{const s=[];['daytraders','the5ers-futures','elite-trader-funding'].forEach(id=>(CPF_DEPART.firmes.find(f=>f.id===id).paysInterdits||[]).forEach(n=>{if(!cpfCodePays(n))s.push(n)}));return s});
ok(!sansDrapeau.length,'chaque pays exclu des nouvelles firmes a son drapeau ('+sansDrapeau.join(', ')+')');

// 2. Le comparateur, mode swing éteint : le bouton et son nombre, les pastilles « Swing »
const avant=await p.evaluate(()=>({b:!!document.querySelector('#cpf-host .cpx-actifs .cpx-swt[role=switch][aria-checked="false"]'),n:((document.querySelector('#cpf-host .cpx-swt')||{dataset:{}}).dataset.tip||'').replace(/\D.*$/,''),
  barre:Math.round(document.querySelector('#cpf-host .cpx-bar').getBoundingClientRect().height),
  bandeau:!!document.querySelector('#cpf-host .cpx-sw'),pills:document.querySelectorAll('#cpf-host .cpx-c .cpf-swing').length,cartes:document.querySelectorAll('#cpf-host .cpx-c').length}));
ok(avant.b&&+avant.n===D.n&&!avant.bandeau,'l’interrupteur « Mode swing », éteint, dit combien de comptes gardent la nuit ('+avant.n+' / '+D.n+')');
if(W>=1280)ok(avant.barre<70,'la barre du comparateur tient sur une ligne ('+avant.barre+' px)');
await shot('0-eteint');

// 3. Le mode swing
await p.click('#cpf-host .cpx-swt');await pause(400);
const sw=await p.evaluate(()=>{
  const C=[...document.querySelectorAll('#cpf-host .cpx-c')];
  return {on:document.querySelector('#cpf-host .cpx-swt').getAttribute('aria-checked'),hero:(document.querySelector('#cpf-host .cpx-hero h1')||{}).textContent,
    n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,cartes:C.length,toutes:C.every(c=>c.querySelector('.cpf-swing')&&c.querySelector('.cpx-c-sw')),
    firmes:[...document.querySelectorAll('#cpf-host .cpx-sw-fi b')].map(b=>b.textContent),seg:[...document.querySelectorAll('#cpf-host .cpx-sw-seg [role=radio]')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')),
    stock:localStorage.getItem('jd-cpf-swing'),ligne:(document.querySelector('#cpf-host .cpx-c .cpx-c-sw')||{}).textContent};
});
ok(sw.on==='true'&&/la nuit/i.test(sw.hero)&&sw.n===D.n&&sw.toutes,'mode swing : '+sw.n+' comptes, tous avec leur pastille et leur ligne « La nuit · Le week-end » ('+sw.hero+')');
ok(sw.firmes.length===4&&sw.firmes.indexOf('Phidias Propfirm')<0?sw.firmes.length===4:sw.firmes.length===4,'le bandeau nomme les 4 firmes qui gardent la nuit ('+sw.firmes.join(', ')+')');
ok(sw.seg.join()==='La nuit:true,Nuit et week-end:false'&&sw.stock==='on','sélecteur « La nuit · Nuit et week-end », le choix gardé sur l’appareil ('+sw.stock+')');
await shot('1-swing');
// Nuit et week-end, au clavier
await p.focus('#cpf-host .cpx-sw-seg [aria-checked=true]');await p.keyboard.press('ArrowRight');await pause(350);
const we=await p.evaluate(()=>({n:+(document.querySelector('#cpf-host .cpx-n b')||{}).textContent,t5:[...document.querySelectorAll('#cpf-host .cpx-c-n small')].some(s=>/The5ers/.test(s.textContent)),
  foc:(document.activeElement||{}).textContent,seg:[...document.querySelectorAll('#cpf-host .cpx-sw-seg [role=radio]')].map(b=>b.getAttribute('aria-checked')).join()}));
ok(we.n===D.nWe&&!we.t5&&we.foc==='Nuit et week-end'&&we.seg==='false,true','→ « Nuit et week-end » : '+we.n+' comptes, plus The5ers (la nuit seulement), le focus suit');
// Les autres firmes : repliées, puis dépliées
const au0=await p.evaluate(()=>{const b=document.querySelector('#cpf-host .cpx-sw-ab');return {t:b&&b.textContent,exp:b&&b.getAttribute('aria-expanded'),cache:document.getElementById('cpx-sw-al').hidden}});
await p.click('#cpf-host .cpx-sw-ab');await pause(300);
const au=await p.evaluate(()=>{
  const L=[...document.querySelectorAll('#cpx-sw-al li')].map(li=>li.querySelector('.cpx-sw-an b').textContent+'|'+((li.querySelector('.cpx-sw-ah b')||{}).textContent||'')+'|'+((li.querySelector('.cpx-sw-an small')||{}).textContent||''));
  const h=cpfFlat(CPF_DEPART.firmes.find(f=>f.id==='tpt'));
  return {exp:document.querySelector('#cpf-host .cpx-sw-ab').getAttribute('aria-expanded'),L,tpt:h&&h.paris,ven:[...document.querySelectorAll('#cpx-sw-al .cpx-sw-ah small')].filter(x=>x.textContent==='le vendredi').length};
});
ok(au0.exp==='false'&&au0.cache&&/autres prop firms ferment le week-end, ou chaque soir/.test(au0.t),'« Les N autres prop firms ferment le week-end, ou chaque soir » replié au départ ('+au0.t+')');
ok(au.exp==='true'&&au.L.length===12&&au.L.some(x=>/^Take Profit Trader\|/.test(x)&&x.split('|')[1]===au.tpt)&&au.L.some(x=>/^The5ers Futures\|/.test(x)&&/jamais le week-end/.test(x))&&au.ven===1,'déplié : les 12 autres et leur heure (Take Profit Trader à '+au.tpt+' à Paris), The5ers « la nuit, jamais le week-end »');
ok(au.L.some(x=>/^Alpha Futures\|/.test(x)&&/live/i.test(x))&&au.L.some(x=>/^Tradeify\|/.test(x)&&/ancien programme Live/.test(x)),'les exceptions en live (Alpha Prime, l’ancien Live de Tradeify) sont dites');
await shot('2-autres',true);
// Retour à la nuit seule
await p.click('#cpf-host .cpx-sw-seg [role=radio]:has-text("La nuit")');await pause(300);
// La fiche d'un compte en swing
await p.evaluate(()=>{const c=[...document.querySelectorAll('#cpf-host .cpx-c')].find(c=>/The5ers/.test(c.textContent));c.querySelector('.cpx-c-in').click()});await pause(400);
const fi=await p.evaluate(()=>{const d=document.querySelector('#cpf-portail .cpx-dr');const h=[...d.querySelectorAll('h4')].map(x=>x.textContent);
  const kv=[...d.querySelectorAll('.cpf-kv')].map(k=>k.querySelector('span').textContent+'='+k.querySelector('b').textContent);
  return {h,kv:kv.filter(x=>/nuit|week-end|vendredi/i.test(x)),src:(d.querySelector('.cpx-dr-src')||{}).href}});
ok(fi.h.indexOf('La nuit et le week-end')>=0&&fi.kv.some(x=>x==='La nuit=Permise')&&fi.kv.some(x=>/^Le week-end=Non/.test(x))&&fi.kv.some(x=>/^Taille la nuit=1 mini/.test(x))&&/the5ers\.com/.test(fi.src||''),
  'la fiche de The5ers : la nuit permise, pas le week-end, 1 mini la nuit, la règle officielle ('+fi.kv.join(' · ')+')');
await shot('3-fiche');
await p.keyboard.press('Escape');await pause(200);
// Le financé, en mode swing
await p.click('#cpf-host .cpx-seg button:has-text("Financé")');await pause(400);
const fin1=await p.evaluate(()=>{const C=[...document.querySelectorAll('#cpf-host .cpx-c')];return {n:C.length,tous:C.every(c=>c.querySelector('.cpf-swing')),hero:document.querySelector('#cpf-host .cpx-hero h1').textContent}});
ok(fin1.n>0&&fin1.tous&&/nuit/.test(fin1.hero),'financé, en mode swing : '+fin1.n+' comptes, tous gardent la nuit ('+fin1.hero+')');
await shot('4-finance');
await p.click('#cpf-host .cpx-seg button:has-text("Évaluation")');await pause(300);
// La vue liste : la pastille
await p.evaluate(()=>{cpf.vueL='liste';renderComparateur()});await pause(300);
const li=await p.evaluate(()=>{const L=[...document.querySelectorAll('#cpf-host .cpx-l:not(.cpx-l-h)')];return {n:L.length,tous:L.every(l=>l.querySelector('.cpf-swing'))}});
ok(li.n>0&&li.tous,'vue liste : chaque ligne porte sa pastille Swing');
await shot('5-liste');
await p.evaluate(()=>{cpf.vueL='cartes';renderComparateur()});await pause(200);
// Comparer : deux comptes, les lignes « La nuit » et « Le week-end »
await p.evaluate(()=>{cpfSwingMode(false)});await pause(300);
await p.evaluate(()=>{const L=cpfOffres('eval');const a=L.find(o=>o.f.id==='phidias'&&o.p.id==='premium'),b=L.find(o=>o.f.id==='apex');cpf.sel=[a.id,b.id];cpfModal(true)});await pause(400);
const cmp=await p.evaluate(()=>[...document.querySelectorAll('#cpf-portail .cpx-cw-r')].filter(r=>/La nuit|Le week-end/.test((r.querySelector('.cpx-cw-k span')||{}).textContent||'')).map(r=>r.textContent.replace(/\s+/g,' ').trim()));
ok(cmp.length===2&&/Permise/.test(cmp[0])&&/À plat chaque soir/.test(cmp[0]),'la comparaison dit la nuit et le week-end de chacun ('+cmp.join(' | ')+')');
await shot('6-comparer');
await p.evaluate(()=>{cpf.sel=[];cpfModal(false)});await pause(200);
// Mode éteint : la fiche d'un compte sans swing dit l'heure où tout se ferme
await p.evaluate(()=>{const L=cpfOffres('eval');cpxFiche(L.find(o=>o.f.id==='tpt').id)});await pause(300);
const fi2=await p.evaluate(()=>{const d=document.querySelector('#cpf-portail .cpx-dr');return [...d.querySelectorAll('.cpf-kv')].map(k=>k.querySelector('span').textContent+'='+k.querySelector('b').textContent).filter(x=>/nuit|plat/i.test(x))});
ok(fi2.some(x=>x==='La nuit=Non : tout se ferme chaque soir')&&fi2.some(x=>/^À plat à=\d\d:\d\d à Paris · 16:55 à New York$/.test(x)),'la fiche d’un compte Take Profit Trader : tout se ferme à 16:55 à New York ('+fi2.join(' · ')+')');
await p.keyboard.press('Escape');await pause(200);

// 4. Le style « Swing » du trader allume le mode de lui-même ; quitter le mode est retenu
await p.evaluate(()=>{try{localStorage.removeItem('jd-cpf-swing')}catch(_){};userDataCache.setup={styles:['Swing']};cpf.swing=null;renderComparateur()});await pause(300);
const st=await p.evaluate(()=>({on:cpf.swing,auto:(document.querySelector('#cpf-host .cpx-sw-auto')||{}).textContent,stock:localStorage.getItem('jd-cpf-swing')}));
ok(st.on===true&&/ton style/.test(st.auto||'')&&st.stock===null,'style « Swing » : le mode s’allume seul, « d’après ton style », sans rien écrire');
await shot('7-style');
await p.click('#cpf-host .cpx-sw-x');await pause(300);
const st2=await p.evaluate(()=>{const a={on:cpf.swing,stock:localStorage.getItem('jd-cpf-swing')};cpf.swing=null;renderComparateur();return Object.assign(a,{apres:cpf.swing})});
ok(st2.on===false&&st2.stock==='off'&&st2.apres===false,'quitter le mode est retenu : il ne revient pas de lui-même ('+JSON.stringify(st2)+')');

// 5. Les guides : le filtre « Swing », le bloc de la nuit, la tuile de clôture, le style
await p.evaluate(()=>{cpf.gf='swing';cpfAller('guides')});await pause(400);
const gl=await p.evaluate(()=>[...document.querySelectorAll('#cpf-host .cpx-gc h3')].map(h=>h.textContent));
ok(gl.length===4,'la bibliothèque des guides, filtre « Swing » : '+gl.join(', '));
await p.evaluate(()=>{cpf.gf='tout';cpfAller('guide','phidias')});await pause(900);
const gp=await p.evaluate(()=>{const b=document.querySelector('#cpf-host .cpx-swg');return {c:b?[...b.querySelectorAll('.cpx-swg-c h4')].map(h=>h.textContent):[],
  n:[...document.querySelectorAll('#cpf-host .cpx-swg-n')].map(x=>x.textContent).join(' '),sty:[...document.querySelectorAll('#cpf-host .cpx-sty-c')].map(c=>c.textContent).find(t=>/Swing/.test(t))}});
ok(gp.c.join()==='Premium,Premium OTP'&&/Express/.test(gp.n)&&/Premium OTP seulement|Premium et Premium OTP seulement/.test(gp.sty||''),'guide Phidias : Premium et Premium OTP gardent la nuit, les autres se ferment ('+gp.sty+')');
await p.evaluate(()=>{const e=document.querySelector('#cpf-host .cpx-swg');if(e)e.scrollIntoView({block:'center'})});await pause(500);
await shot('8-guide-phidias');
await p.evaluate(()=>cpfAller('guide','daytraders'));await pause(900);
const gd=await p.evaluate(()=>{const t=[...document.querySelectorAll('#cpf-host .cpx-inf-c')].find(c=>/Clôture/.test(c.textContent));return t?t.querySelector('b').textContent+' · '+t.querySelector('p').textContent:''});
ok(/Pas d’heure/.test(gd)&&/nuit et le week-end/.test(gd),'guide DayTraders.com : pas d’heure de clôture ('+gd+')');
await p.evaluate(()=>cpfAller('guide','apex'));await pause(900);
const ga=await p.evaluate(()=>{const b=document.querySelector('#cpf-host .cpx-swg.non');return b?b.textContent.replace(/\s+/g,' '):''});
ok(/pas de swing chez Apex/.test(ga)&&/16:59 à New York/.test(ga),'guide Apex : pas de swing, tout se ferme à 16:59 à New York');

// 6. Le Mode Trading : un compte qui garde la nuit n'a pas d'heure de flat (la nuit seule : le vendredi)
const mt=await p.evaluate(()=>{
  const F=id=>CPF_DEPART.firmes.find(f=>f.id===id);
  const P=F('phidias').evals.find(p=>p.id==='premium'), T5=F('the5ers-futures').evals[0], X=F('apex').evals[0];
  const lundi=Date.parse('2026-10-19T15:00:00Z'), vendredi=Date.parse('2026-10-23T15:00:00Z');
  return {phi:mtFlat(F('phidias'),lundi,P),t5l:mtFlat(F('the5ers-futures'),lundi,T5),t5v:mtFlat(F('the5ers-futures'),vendredi,T5),apex:mtFlat(F('apex'),lundi,X)};
});
ok(mt.phi===null&&mt.t5l===null&&mt.t5v>0&&mt.apex>0,'Mode Trading : Phidias Premium sans heure de flat, The5ers seulement le vendredi, Apex chaque jour');

// 7. Le correctif : les trois firmes et la nuit des formules posées une fois dans Firestore par un admin (jamais par un membre)
const cor=await p.evaluate(async()=>{
  const db={},cle=a=>a.filter(x=>typeof x==='string').join('/'),ecr=[];
  // Firestore d'avant : les 12 firmes d'origine, sans swing, Take Profit Trader à 23h00
  CPF_DEPART.firmes.filter(f=>['daytraders','the5ers-futures','elite-trader-funding'].indexOf(f.id)<0).forEach(f=>{
    const c=JSON.parse(JSON.stringify(f));delete c.id;delete c.swingNote;delete c.swingSrc;
    (c.evals||[]).concat(c.finances||[]).forEach(p=>delete p.swing);if(f.id==='tpt')c.flat='23h00';if(f.id==='tradeify')c.flat='22h59';db['firmes/'+f.id]=c});
  db['firmes/_meta']={releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV,plateformes:{},correctifs:['apex-min-500','lucid-2026-10','tradeify-select-2026-10']};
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
  const premium=db['firmes/phidias'].evals.find(p=>p.id==='premium'), fprem=db['firmes/phidias'].finances.find(p=>p.id==='premium');
  const r={membre,nouvelles:['daytraders','the5ers-futures','elite-trader-funding'].filter(id=>db['firmes/'+id]&&db['firmes/'+id].publie).length,
    phi:!!(premium&&premium.swing&&premium.swing.nuit&&fprem&&fprem.swing&&fprem.swing.weekend),express:!db['firmes/phidias'].evals.find(p=>p.id==='express').swing,
    tpt:db['firmes/tpt'].flat,tradeify:db['firmes/tradeify'].flat,notes:Object.keys(db).filter(k=>/^firmes\/[a-z]/.test(k)).every(k=>db[k].swingNote),
    histo:Object.keys(db).filter(k=>k.startsWith('firmesHisto/')).length,meta:(db['firmes/_meta'].correctifs||[]).indexOf('swing-2026-10')>=0,
    une:ecr.length===n1,src:cpf.src,mode:cpfOffres('eval').filter(cpfSwingPasse).length};
  window.fbFns=sv.fbFns;window.fbDb=sv.fbDb;currentUser=sv.u;cpf.d=null;cpf.src='depart';cpf.meta=null;
  return r});
ok(cor.membre===0,'correctif : un membre n’écrit jamais rien ('+cor.membre+')');
ok(cor.nouvelles===3&&cor.phi&&cor.express&&cor.tpt==='22h55'&&cor.tradeify==='22h45'&&cor.notes,'correctif : le premier admin ajoute les 3 firmes de swing, pose la nuit de Phidias Premium (pas d’Express), Take Profit Trader à 22h55, Tradeify à 22h45, la règle de chaque firme');
ok(cor.histo===12&&cor.meta&&cor.une&&cor.src==='firestore'&&cor.mode===D.n,'correctif : la fiche d’avant de chacune des 12 firmes dans l’historique, retenu dans _meta, posé une seule fois ; le comparateur relu donne les '+cor.mode+' comptes du mode swing ('+JSON.stringify(cor)+')');

// 8. L'admin : les réglages du swing d'une formule
await p.evaluate(()=>{currentUser={uid:'admin',email:'hichemgff@gmail.com'};appliquerAccesAdmin();switchView('admin');cpfAdmOnglet('firmes')});await pause(500);
await p.evaluate(()=>cpfAdmOuvrir('the5ers-futures'));await pause(300);
await p.click('#cpf-adm .cpf-adm-secs button:has-text("Évaluations")');await pause(300);
const ad=await p.evaluate(()=>{const t=[...document.querySelectorAll('#cpf-adm .pf-champ')].map(c=>c.textContent.trim().slice(0,40));
  return {nuit:t.some(x=>/^Garde la nuit/.test(x)),we:t.some(x=>/^Garde le week-end/.test(x)),lim:(cpfAdm.edit.evals[0].swing||{}).limite,ed:cpfAdm.edit.evals[0].swing.weekend}});
ok(ad.nuit&&ad.we&&/1 mini/.test(ad.lim||'')&&ad.ed===false,'admin : une formule a ses réglages « Garde la nuit », « Garde le week-end », la taille permise la nuit');
const pr=await p.evaluate(()=>{const c=cpfAdmCopie(CPF_DEPART.firmes.find(f=>f.id==='apex'));cpfAdmNorm(c);const out=cpfAdmPropre(c);return {vide:(out.evals||[]).every(p=>!('swing' in p)),t5:!!cpfAdmPropre((()=>{const x=cpfAdmCopie(CPF_DEPART.firmes.find(f=>f.id==='the5ers-futures'));cpfAdmNorm(x);return x})()).evals[0].swing}});
ok(pr.vide&&pr.t5,'admin : un swing vide n’est pas enregistré, celui de The5ers l’est');
await shot('9-admin');
await p.evaluate(()=>{cpfAdm.edit=null;cpfAdm.sale=false;currentUser={uid:'m1',email:'membre@exemple.fr'};switchView('comparateur')});await pause(300);

// 9. Le téléphone, rien de natif, aucune bulle title, rien ne déborde
await p.evaluate(()=>{cpf.vue='liste';cpfSwingMode(true)});await pause(300);
const fin2=await p.evaluate(()=>{const r=[...document.querySelectorAll('#cpf-host .cpx-sw *')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&(b.right>innerWidth+1||b.left<-1)}).length;
  const pt=window.matchMedia('(pointer:coarse)').matches, cib=[...document.querySelectorAll('#cpf-host .cpx-sw button')].filter(b=>{const x=b.getBoundingClientRect();return x.width&&(x.height<32||x.width<32)}).map(b=>b.textContent.trim()||b.getAttribute('aria-label'));
  return {deb:r,page:document.documentElement.scrollWidth>innerWidth+1,titres:document.querySelectorAll('#cpf-host [title],#cpf-portail [title]').length,cib}});
ok(!fin2.deb&&!fin2.page,'rien ne déborde à '+W+' px ('+JSON.stringify(fin2)+')');
ok(!fin2.titres,'aucune bulle title');
ok(!fin2.cib.length,'les boutons du bandeau sont assez grands ('+fin2.cib.join(', ')+')');
await shot('10-fin');
ok(!natives.length,'aucune fenêtre native ('+natives.join()+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.join(' | '):''));
await p.evaluate(()=>{try{localStorage.removeItem('jd-cpf-swing')}catch(_){}});
console.log(ko?ko+' échec(s)':'TOUT EST OK');
await fin();
