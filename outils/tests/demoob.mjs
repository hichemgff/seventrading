// L'onboarding et la visite guidée des comptes démo (18 octobre 2026, outils/onboarding/, outils/swing/sw-ob.js,
// outils/tutoriel/, outils/swing/sw-tour.js) :
// - « Je débute » : la ligne « Commencer par un compte démo » (décochée : l'onboarding d'avant ; cochée : deux étapes de plus) ;
//   « Ton entraînement » (aux règles d'une prop firm, ou libre ; souris et clavier) ; « Ton compte démo » (la firme, la
//   formule, la taille du comparateur : objectif, drawdown et perte max remplis, sans prix ; ou un solde de départ, sans
//   objectif) ; revenir, « Plus tard », le brouillon repris ; l'aperçu, le récapitulatif, l'arrivée et son geste vers la
//   section « Démo » ; ce qu'écrit obEcrire (le compte démo exact, rien en comptabilité, aucun groupe avec le réel) ;
// - « Tes comptes » : la phase « Démo » d'une carte (sans prix ni achat ; libre sans prop firm ; ×2 liés entre démos) ;
// - le même chemin en Swing (le mode du compte démo) ;
// - la visite guidée : « Démo » dans l'étape « Mes comptes » (Scalping et Swing), la carte montrée dans la section Démo,
//   le retour à la section Démo quand la visite part de là ; et la carte montrée par la visite, posée sous la bande même
//   quand l'apparition au défilement tarde (tuReveler : un observateur retardé de 700 ms, comme une machine chargée) ;
// - rien de natif, aucun title, rien qui déborde, aucune erreur (1440 900, 390 844, 360 740).
//   node demoob.mjs            (toutes les largeurs)
//   node demoob.mjs 390 844    (une seule)
import {ouvrir,empireGros,S} from './base.mjs';
const SP=S+'shots/';
const TAILLES=process.argv[2]?[[+process.argv[2],+(process.argv[3]||900)]]:[[1440,900],[390,844],[360,740]];
let ko=0, nOk=0;
const ok=(c,m)=>{console.log((c?'  ok   ':'  ÉCHEC ')+m);if(!c)ko++;else nOk++};

async function nouveau(p,uid,extra){
  await p.evaluate(([uid,extra])=>{
    currentUser={uid:uid,email:'lea@exemple.com'};
    const d=defaultUserData(); d.__email='lea@exemple.com';
    Object.assign(d,extra||{});
    userDataCache=d;
    window.saveUserData=async x=>{userDataCache=x};
    window.socPublier=async()=>{};
    document.getElementById('login-overlay').style.display='none';
    document.getElementById('boot-overlay').style.display='none';
    try{if(typeof jdModeAppliquer==='function')jdModeAppliquer(d)}catch(e){}
    try{renderHome()}catch(e){}
    // La bulle « Visite en pause » du scénario d'avant (même page, sans rechargement) ne reste pas sur le suivant.
    const tt=document.getElementById('tu-toast');if(tt)tt.classList.remove('on');
    startOnboarding();
  },[uid,extra||null]);
  await p.waitForTimeout(900);
}
const etape=p=>p.evaluate(()=>OB.s.etape);
const visibles=p=>p.evaluate(()=>obVisibles().map(e=>e.id).join(','));
async function suivant(p,attente){await p.click('#ob-go',{force:true});await p.waitForTimeout(attente||650)}
// Une étape de la visite posée : la bulle a fini de changer et la découpe de glisser (9 s au plus : machine chargée).
async function posee(p,k){
  await p.waitForFunction(k=>{
    if(!TU.on||TU.i!==k)return false;
    const b=document.querySelector('#tu .tu-bulle'),t=document.querySelector('#tu .tu-trou');
    return !!b&&!b.classList.contains('change')&&!t.getAnimations().length&&TU.ic===k;
  },k,{timeout:9000,polling:100}).catch(()=>{});
  await p.waitForTimeout(250);
}
async function deborde(p){
  return p.evaluate(()=>{
    const W=innerWidth,out=[];
    if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth);
    document.querySelectorAll('#ob *').forEach(e=>{
      const r=e.getBoundingClientRect(); if(r.width<1||r.height<1)return;
      const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none')return;
      if(r.right<=W+1&&r.left>=-1)return;
      let a=e.parentElement,coupe=false;
      while(a&&a.id!=='ob'){const o=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(o.overflowX)){const q=a.getBoundingClientRect();if(q.right<=W+1&&q.left>=-1){coupe=true;break}}a=a.parentElement}
      if(!coupe)out.push(String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40)+' '+Math.round(r.left)+'→'+Math.round(r.right));
    });
    return out.slice(0,6);
  });
}
// Rien de natif dans l'onboarding : ni select, ni case à cocher, ni bulle title.
const natifOb=p=>p.evaluate(()=>({sel:document.querySelectorAll('#ob select').length,cb:document.querySelectorAll('#ob input[type=checkbox],#ob input[type=radio]').length,title:document.querySelectorAll('#ob [title]').length}));
async function controle(p,W,nom){
  const d=await deborde(p), n=await natifOb(p);
  ok(!d.length&&!n.sel&&!n.cb&&!n.title,W+' '+nom+' : rien ne déborde, rien de natif'+(d.length?' — '+d.join(' | '):'')+(n.sel||n.cb||n.title?' '+JSON.stringify(n):''));
  await p.evaluate(()=>{const m=document.querySelector('#ob .ob-main');if(m)m.style.scrollBehavior='auto'});
  await p.screenshot({path:SP+'demoob-'+nom+'-'+W+'.png'});
}
// Les cibles au doigt : 40 px au moins (les choix d'une étape).
const petites=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).filter(e=>{const r=e.getBoundingClientRect();return r.height<39.5}).map(e=>(e.getAttribute('data-f')||e.className)+' '+Math.round(e.getBoundingClientRect().height)).slice(0,5),sel);
// Aller jusqu'à la situation, à la souris et au clavier (comme un trader neuf).
async function jusquaSituation(p,pseudo,styles){
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  await p.fill('#ob-pseudo',pseudo);await suivant(p);
  await p.click('#ob [data-k="xp"][data-v="debut"]');
  for(const s of styles)await p.click('#ob [data-k="styles"][data-v="'+s+'"]');
  await suivant(p);
  await p.click('#ob [data-k="instruments"][data-v="NQ"]');
  await suivant(p);
}

for(const [W,H] of TAILLES){
  console.log('\n═══ '+W+' × '+H+' ═══');
  const {p,errs,fin}=await ouvrir(8667,W,H,false);
  let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
  const large=W>=1180, mobile=W<760;
  await p.evaluate(()=>{try{localStorage.clear()}catch(_){}});
  // Les noms des firmes du comparateur (« Apex Trader Funding », « Topstep ») : un compte prend celui de sa firme.
  const NA=await p.evaluate(()=>cpfFirme('apex').nom), NT=await p.evaluate(()=>cpfFirme('topstep').nom);

  // ═══ 1. « Je débute » → un compte démo aux règles d'une prop firm ═══
  await nouveau(p,'dm-a');
  await jusquaSituation(p,'LeaDebut',['Scalping']);
  ok(await etape(p)==='situation','Toi → la situation');
  await p.click('#ob [data-k="chemin"][data-v="debut"]');await p.waitForTimeout(200);
  const s0=await p.evaluate(()=>{const b=document.querySelector('#ob .ob-dmo-prop');return {note:!!document.querySelector('#ob .ob-note'),b:!!b,role:b&&b.getAttribute('role'),aria:b&&b.getAttribute('aria-checked'),
    t:b?b.textContent:'',vis:obVisibles().map(e=>e.id).join(','),n:document.querySelector('#ob .ob-compte').textContent}});
  ok(s0.note&&s0.b&&s0.role==='checkbox'&&s0.aria==='false'&&/Commencer par un compte démo/.test(s0.t),'« Je débute » : la note du comparateur, puis « Commencer par un compte démo », décochée');
  ok(!/entrainement|,demo/.test(s0.vis),'décochée : pas d’étape de plus ('+s0.vis+')');
  await controle(p,W,'1-situation');
  await p.click('#ob .ob-dmo-prop');await p.waitForTimeout(250);
  const s1=await p.evaluate(()=>({aria:document.querySelector('#ob .ob-dmo-prop').getAttribute('aria-checked'),on:OB.s.demo.on,vis:obVisibles().map(e=>e.id).join(','),
    sur:document.querySelector('#ob .ob-sur span')?document.querySelector('#ob .ob-sur span').textContent:''}));
  ok(s1.aria==='true'&&s1.on&&/situation,entrainement,demo,regles/.test(s1.vis),'cochée : « Ton entraînement » et « Ton compte démo » suivent la situation ('+s1.vis+')');
  ok(/1 sur 3/.test(s1.sur),'le chapitre « Tes comptes » compte trois étapes ('+s1.sur+')');
  // Au clavier : Espace décoche, Espace recoche ; le focus reste dessus.
  await p.focus('#ob .ob-dmo-prop');await p.keyboard.press(' ');await p.waitForTimeout(250);
  const k1=await p.evaluate(()=>({on:OB.s.demo.on,f:document.activeElement&&document.activeElement.getAttribute('data-f')}));
  await p.keyboard.press(' ');await p.waitForTimeout(250);
  const k2=await p.evaluate(()=>({on:OB.s.demo.on,f:document.activeElement&&document.activeElement.getAttribute('data-f')}));
  ok(!k1.on&&k2.on&&k1.f==='dmo-on'&&k2.f==='dmo-on','au clavier : Espace décoche puis recoche, le focus reste sur la ligne');
  await controle(p,W,'2-situation-demo');
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  ok(await etape(p)==='entrainement','Entrée sur la ligne cochée : « Ton entraînement »');
  const e0=await p.evaluate(()=>({n:document.querySelectorAll('#ob .ob-c-dmo[role=radio]').length,g:document.querySelector('#ob .ob-e-entrainement [role=radiogroup]')!=null,
    t:[...document.querySelectorAll('#ob .ob-c-dmo .ob-choix-t>b')].map(b=>b.textContent).join('|'),tard:!document.querySelector('#ob .ob-tard').hidden,h:document.getElementById('ob-titre').textContent}));
  ok(e0.n===2&&e0.g&&e0.t==='Aux règles d’une prop firm|Libre, sur ton simulateur'&&e0.tard,'deux cartes : « Aux règles d’une prop firm », « Libre, sur ton simulateur » ; « Plus tard » possible');
  await suivant(p,350);
  ok(await etape(p)==='entrainement'&&/Choisis comment t’entraîner/.test(await p.evaluate(()=>document.querySelector('#ob .ob-msg').textContent)),'sans choix : on reste, un message le dit');
  await p.focus('#ob [data-k="dmo"][data-v="firme"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
  const k3=await p.evaluate(()=>({t:OB.s.demo.type,f:document.activeElement&&document.activeElement.getAttribute('data-f')}));
  ok(k3.t==='libre'&&k3.f==='dmo:libre','flèches dans le groupe : « Libre » choisi, le focus suit');
  await p.keyboard.press('ArrowLeft');await p.waitForTimeout(250);
  ok(await p.evaluate(()=>OB.s.demo.type==='firme'&&OB.s.demo.c.f!=='_autre'),'← : « Aux règles d’une prop firm »');
  ok(await p.evaluate(()=>!document.querySelector('#ob .ob-msg.on')),'le message s’efface une fois le choix fait');
  await controle(p,W,'3-entrainement');
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  ok(await etape(p)==='demo','Entrée sur la carte choisie : « Ton compte démo »');
  const d0=await p.evaluate(()=>({h:document.getElementById('ob-titre').textContent,F:document.querySelectorAll('#ob .ob-e-demo [aria-label="Prop firm du compte démo"] [role=radio]').length,nf:(typeof cpfFirmesCompte==='function'?cpfFirmesCompte():cpfFirmes()).length,
    prix:document.querySelectorAll('#ob .ob-e-demo .ob-taille span').length}));
  ok(/Ton challenge d’entraînement/.test(d0.h)&&d0.F===d0.nf&&d0.F>3,'aux règles d’une firme : toutes les prop firms du comparateur pour un compte du mode, sans le swing seul en Scalping ('+d0.F+')');
  await suivant(p,350);
  ok(await etape(p)==='demo'&&/Ton compte démo : choisis sa prop firm/.test(await p.evaluate(()=>document.querySelector('#ob .ob-msg').textContent)),'sans firme : on reste, « Ton compte démo : choisis sa prop firm. »');
  const cid=await p.evaluate(()=>OB.s.demo.c.id);
  await p.click(`#ob [data-c="${cid}"][data-k="f"][data-v="apex"]`);await p.waitForTimeout(200);
  await p.click(`#ob [data-c="${cid}"][data-k="p"][data-v="eod"]`);await p.waitForTimeout(200);
  const pr=await p.evaluate(()=>document.querySelectorAll('#ob .ob-e-demo .ob-taille span').length);
  ok(pr===0,'les tailles d’un compte démo ne montrent pas de prix');
  await p.click(`#ob [data-c="${cid}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(250);
  const c1=await p.evaluate(()=>{const c=OB.s.demo.c;return {ph:c.ph,obj:c.obj,dd:c.dd,ddType:c.ddType,dll:c.dll,cpf:c.cpf,
    lignes:[...document.querySelectorAll('#ob .ob-e-demo .ob-r span')].map(x=>x.textContent).join('|'),achat:!!document.querySelector('#ob .ob-e-demo [data-k^="achat:"]'),
    ph2:document.querySelector('#ob .ob-e-demo input[data-k="nom"]').getAttribute('placeholder'),msg:!!document.querySelector('#ob .ob-msg.on')}});
  ok(c1.ph==='demo'&&c1.obj===3000&&c1.dd===2000&&c1.ddType==='eod'&&c1.dll===1000&&c1.cpf&&c1.cpf.f==='apex'&&c1.cpf.type==='eval','le comparateur remplit l’objectif, le drawdown EOD et la perte max ('+JSON.stringify({obj:c1.obj,dd:c1.dd,dll:c1.dll})+')');
  ok(!/Prix/.test(c1.lignes)&&!c1.achat,'ni prix ni achat : un compte démo ne s’achète pas ('+c1.lignes+')');
  ok(c1.ph2===NA+' 50K · démo'&&!c1.msg,'son nom automatique : « '+NA+' 50K · démo » ('+c1.ph2+')');
  if(large){
    const ap=await p.evaluate(()=>{const a=document.querySelector('#ob-apercu');return {c:[...a.querySelectorAll('.ob-ap-c>span>b')].map(x=>x.textContent).join('|'),ph:(a.querySelector('.ob-ap-c .ob-ph')||{}).textContent,n:(a.querySelector('.ob-ap-s.vise .ob-ap-l em')||{}).textContent}});
    ok(ap.c==='Apex 50K · démo'&&ap.ph==='Démo'&&ap.n==='1','l’aperçu : le compte démo et sa pastille « Démo » '+JSON.stringify(ap));
  }
  await p.click(`#ob [data-ob="cpt-ajuste"][data-c="${cid}"]`);await p.waitForTimeout(200);
  const aj=await p.evaluate(()=>[...document.querySelectorAll('#ob .ob-e-demo .ob-regl input')].map(i=>i.getAttribute('data-k')).join(','));
  ok(aj==='obj,dd,dll','« Ajuster » : objectif, drawdown, perte max — pas de prix payé');
  await controle(p,W,'4-demo-firme');
  await p.click(`#ob [data-ob="cpt-ajuste"][data-c="${cid}"]`);await p.waitForTimeout(150);
  // Revenir, puis retrouver ses choix.
  await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
  await p.keyboard.press('Escape');await p.waitForTimeout(650);
  ok(await etape(p)==='entrainement'&&await p.evaluate(()=>OB.s.demo.type==='firme'&&document.querySelector('#ob [data-k="dmo"][data-v="firme"]').getAttribute('aria-checked')==='true'),'Échap : retour à « Ton entraînement », le choix gardé');
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(650);
  ok(await etape(p)==='demo'&&await p.evaluate(()=>{const c=OB.s.demo.c;return c.f==='apex'&&c.p==='eod'&&c.t===50000}),'→ : « Ton compte démo », la firme, la formule et la taille gardées');
  await suivant(p);
  ok(await etape(p)==='regles','« Ton compte démo » → Tes règles');
  await suivant(p);await suivant(p);
  ok(await etape(p)==='recap','… → Récapitulatif');
  const rc=await p.evaluate(()=>{const L=[...document.querySelectorAll('#ob .ob-rc')];const dl=L.find(x=>/Ton compte démo/.test(x.textContent));
    return {n:L.length,t:dl?dl.textContent:'',passe:dl&&dl.classList.contains('passe'),ph:dl&&(dl.querySelector('.ob-ph.demo')||{}).textContent,mod:dl&&dl.querySelector('[data-ob="modifier"]').getAttribute('data-v'),
      sit:(L.find(x=>/Tes comptes/.test(x.textContent))||{}).textContent||''}});
  ok(rc.n===6&&!rc.passe&&rc.t.indexOf(NA+' 50K · démo')>=0&&rc.ph==='Démo'&&/objectif \$3,000/.test(rc.t)&&/hors de ta comptabilité/.test(rc.t)&&rc.mod==='demo','récapitulatif : la ligne « Ton compte démo » (son nom, « Démo », son objectif, hors de la comptabilité ; « Modifier »)');
  ok(/commences par un compte démo/.test(rc.sit),'récapitulatif : « Tes comptes » le dit');
  await controle(p,W,'5-recap');
  await suivant(p,1500);
  const D=await p.evaluate(()=>{const d=getUserData(),A=d.accounts,K=Object.keys(A),a=A[K[0]];
    return {K,a:JSON.parse(JSON.stringify(a)),nom:nomCompte(a),sec:jdSectionDe(a),dep:d.accounting.expenses.length,pay:d.accounting.payouts.length,liens:(d.liens||[]).length,hc:d.hasChallenge,onb:d.onboarded,vue:phaseVue()}});
  ok(D.K.length===1&&D.K[0]==='ACC-01-C','un seul compte : ACC-01-C');
  ok(D.a.demo===true&&D.a.phase==='challenge'&&D.a.state==='active'&&D.sec==='demo'&&!D.a.live,'un challenge marqué demo, actif, rangé dans « Démo »');
  ok(D.nom===NA+' 50K · démo'&&D.a.displayName===NA+' 50K · démo'&&D.a.propFirm===NA&&D.a.size===50000,'son nom : « '+D.nom+' » (assurerNoms), sa prop firm, 50K');
  ok(D.a.challenge.target===3000&&D.a.drawdown===2000&&D.a.ddType==='eod'&&D.a.dailyLoss===1000&&D.a.cpf&&D.a.cpf.f==='apex'&&D.a.cpf.p==='eod'&&D.a.cpf.t===50000&&D.a.cpf.type==='eval','ses règles : celles du comparateur (objectif, drawdown EOD, perte max, la formule)');
  ok(D.a.rules[0].label==='CLIP SIZE'&&D.a.rules[1].value==='$2,000'&&/EOD/.test(D.a.rules[1].desc),'ses règles écrites comme l’assistant les écrit');
  ok(D.dep===0&&D.pay===0&&D.liens===0,'rien en comptabilité, aucun groupe');
  ok(D.hc===false&&D.onb===true&&D.vue==='demo','hasChallenge faux (aucun challenge réel), onboarded, Mes comptes sur « Démo »');
  const ar=await p.evaluate(()=>{const b=document.querySelector('#ob .ob-dmo-arr-b');return {b:!!b,t:b?b.textContent:'',k:(document.querySelector('#ob .ob-arr-c em')||{}).textContent,f:document.activeElement&&document.activeElement.id,
    grp:(document.querySelector('#ob .ob-dmo-arr')||{getAttribute:()=>''}).getAttribute('role')}});
  ok(ar.b&&/Ton compte démo est prêt/.test(ar.t)&&ar.t.indexOf(NA+' 50K · démo t’attend dans « Démo »')>=0&&ar.grp==='group','l’arrivée : « Ton compte démo est prêt », il t’attend dans « Démo »');
  ok(ar.k==='compte démo créé'&&ar.f==='ob-visite','l’arrivée : « 1 compte démo créé » ; le focus sur « Lancer la visite guidée »');
  await controle(p,W,'6-arrivee');
  if(mobile){const pt=await petites(p,'#ob .ob-dmo-arr-b,#ob .ob-hero-act button');ok(!pt.length,'au doigt : l’arrivée en cibles de 40 px'+(pt.length?' — '+pt.join(', '):''))}
  await p.click('#ob .ob-dmo-arr-b');await p.waitForTimeout(900);
  const sd=await p.evaluate(()=>({ob:!!document.querySelector('#ob.on'),vue:phaseVue(),v:currentView,carte:!!document.querySelector('#accounts-grid [data-name="ACC-01-C"]'),
    tu:(getUserData().tutoriel||{}).etat,inert:document.querySelector('#sidebar').hasAttribute('inert')}));
  ok(!sd.ob&&sd.vue==='demo'&&sd.v==='dashboard'&&sd.carte&&!sd.inert,'« Ton compte démo est prêt » : la section « Démo » de Mes comptes, sa carte');
  ok(sd.tu==='plus-tard','… la visite guidée remise à plus tard (comme « Explorer par moi-même »)');
  await p.screenshot({path:SP+'demoob-7-section-'+W+'.png'});

  // ═══ 2. La visite guidée : « Démo » dans « Mes comptes », la carte dans la section Démo, le retour à la Démo ═══
  await p.evaluate(()=>{delete getUserData().tutoriel;openPhase('demo');window.scrollTo(0,0)});await p.waitForTimeout(500);
  await p.evaluate(()=>tuOuvrir());await p.waitForTimeout(900);
  const L=await p.evaluate(()=>{const e=TU.L.find(x=>x.id==='comptes'),c=TU.L.find(x=>x.id==='carte');return {li:e.liste.map(x=>x[1]).join('|'),ph:c.phase,n:TU.L.length}});
  ok(L.li==='Challenges|Financés|Live|Démo'&&L.ph==='demo','la visite : « Démo » dans « Mes comptes » ; la carte montrée dans la section Démo (qui n’a que des comptes démo)');
  const iC=await p.evaluate(()=>TU.L.findIndex(x=>x.id==='comptes'));
  await p.evaluate(i=>tuAller(i,1),iC);await posee(p,iC);
  const bu=await p.evaluate(()=>({li:[...document.querySelectorAll('#tu .tu-liste li b')].map(b=>b.textContent).join('|'),em:([...document.querySelectorAll('#tu .tu-liste li')].pop()||{}).textContent||'',
    bulle:(()=>{const b=document.querySelector('#tu .tu-bulle').getBoundingClientRect();return b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1})()}));
  ok(bu.li==='Challenges|Financés|Live|Démo'&&/t’entraîner/.test(bu.em)&&bu.bulle,'la bulle « Mes comptes » : Challenges, Financés, Live, Démo (« '+bu.em.replace(/\s+/g,' ').trim()+' »), dans l’écran');
  await p.screenshot({path:SP+'demoob-8-visite-comptes-'+W+'.png'});
  await p.keyboard.press('ArrowRight');await posee(p,iC+1);
  const ca=await p.evaluate(()=>({id:TU.L[TU.i].id,vue:phaseVue(),c:(TU.cibles||[]).map(x=>x.dataset&&x.dataset.name||x.className).join(',')}));
  ok(ca.id==='carte'&&ca.vue==='demo'&&/ACC-01-C/.test(ca.c),'l’étape « Une carte par compte » : la carte du compte démo, dans la section Démo ('+ca.c+')');
  await p.screenshot({path:SP+'demoob-9-visite-carte-'+W+'.png'});
  await p.keyboard.press('ArrowRight');await posee(p,iC+2);
  await p.keyboard.press('ArrowRight');await posee(p,iC+3);
  const av=await p.evaluate(()=>({v:currentView,dep:TU.dep&&TU.dep.demo}));
  await p.keyboard.press('Escape');await p.waitForTimeout(800);
  const rt=await p.evaluate(()=>({on:TU.on,v:currentView,vue:phaseVue(),t:getUserData().tutoriel.etat}));
  ok(av.dep===true&&av.v==='risk'&&!rt.on&&rt.v==='dashboard'&&rt.vue==='demo','la visite partie de « Démo » (TU.dep.demo) y ramène, depuis la Discipline ('+JSON.stringify(rt)+')');
  // Partie de « Challenges », elle ramène à « Challenges ».
  await p.evaluate(()=>{openPhase('challenge');tuOuvrir({reprendre:false})});await p.waitForTimeout(900);
  await p.evaluate(i=>tuAller(i+1,1),iC);await posee(p,iC+1);
  const v2=await p.evaluate(()=>phaseVue());
  await p.keyboard.press('Escape');await p.waitForTimeout(800);
  ok(v2==='demo'&&await p.evaluate(()=>phaseVue()==='challenge'&&currentView==='dashboard'),'partie de « Challenges » : la carte montrée en Démo, le retour à « Challenges »');

  // ═══ 3. « Je débute » → un compte démo libre (son simulateur) ═══
  await nouveau(p,'dm-b');
  await p.evaluate(()=>{OB.s.pseudo='SimuLea';OB.s.vues.toi=1;obAller('situation',1)});await p.waitForTimeout(600);
  await p.click('#ob [data-k="chemin"][data-v="debut"]');await p.waitForTimeout(150);
  await p.click('#ob .ob-dmo-prop');await p.waitForTimeout(150);
  await suivant(p);
  await p.click('#ob [data-k="dmo"][data-v="libre"]');await p.waitForTimeout(200);
  await suivant(p);
  const l0=await p.evaluate(()=>({h:document.getElementById('ob-titre').textContent,firmes:document.querySelectorAll('#ob [aria-label="Prop firm du compte démo"]').length,
    tailles:[...document.querySelectorAll('#ob [aria-label="Solde de départ du compte démo"] [role=radio]')].map(b=>b.dataset.v).join(','),c:OB.s.demo.c.f}));
  ok(/Ton simulateur/.test(l0.h)&&!l0.firmes&&l0.c==='_autre'&&/50000/.test(l0.tailles)&&/100000/.test(l0.tailles),'libre : « Ton simulateur », un solde de départ à choisir, pas de prop firm');
  await suivant(p,350);
  ok(await etape(p)==='demo'&&/choisis son solde de départ/.test(await p.evaluate(()=>document.querySelector('#ob .ob-msg').textContent)),'sans solde : « Ton compte démo : choisis son solde de départ. »');
  const lid=await p.evaluate(()=>OB.s.demo.c.id);
  await p.focus(`#ob [data-c="${lid}"][data-k="t"][data-v="25000"]`);
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
  const l1=await p.evaluate(()=>({t:OB.s.demo.c.t,f:document.activeElement&&document.activeElement.getAttribute('data-f'),lignes:[...document.querySelectorAll('#ob .ob-e-demo .ob-r')].map(r=>r.textContent).join('|'),
    h:(document.querySelector('#ob .ob-e-demo .ob-regl-h span')||{}).textContent}));
  ok(l1.t===75000&&/:75000$/.test(l1.f||''),'au clavier : le solde suit les flèches (75K), le focus aussi');
  await p.click(`#ob [data-c="${lid}"][data-k="t"][data-v="100000"]`);await p.waitForTimeout(200);
  const l2=await p.evaluate(()=>({lignes:[...document.querySelectorAll('#ob .ob-e-demo .ob-r')].map(r=>r.textContent).join('|'),h:(document.querySelector('#ob .ob-e-demo .ob-regl-h span')||{}).textContent,
    ph:document.querySelector('#ob .ob-e-demo input[data-k="nom"]').getAttribute('placeholder')}));
  ok(/Objectifaucun/.test(l2.lignes)&&/Drawdownaucun/.test(l2.lignes)&&/Perte max \/ jouraucune/.test(l2.lignes)&&/Aucune règle imposée/.test(l2.h),'libre : ni objectif, ni drawdown, ni perte max imposés ('+l2.lignes+')');
  ok(l2.ph==='Compte 100K · démo','son nom automatique : « Compte 100K · démo »');
  await p.fill(`#ob input[data-k="nom"][data-c="${lid}"]`,'Simulateur Tradovate');
  await controle(p,W,'10-demo-libre');
  await suivant(p);
  ok(await etape(p)==='regles','→ Tes règles');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(600);
  const rl=await p.evaluate(()=>{const dl=[...document.querySelectorAll('#ob .ob-rc')].find(x=>/Ton compte démo/.test(x.textContent));return dl?dl.textContent:''});
  ok(/Simulateur Tradovate/.test(rl)&&/sans objectif/.test(rl)&&/Libre, sur ton simulateur/.test(rl)&&/\$100,000/.test(rl),'récapitulatif : « Simulateur Tradovate », sans objectif, libre, solde de départ $100,000');
  await suivant(p,1500);
  const B=await p.evaluate(()=>{const d=getUserData(),K=Object.keys(d.accounts),a=d.accounts[K[0]];return {K,a:JSON.parse(JSON.stringify(a)),nom:nomCompte(a),dep:d.accounting.expenses.length,vue:phaseVue()}});
  ok(B.K.length===1&&B.a.demo===true&&B.a.phase==='challenge'&&B.a.propFirm==='—'&&B.a.size===100000&&!B.a.cpf,'un compte démo libre : sans prop firm ni formule, 100K');
  ok(B.a.challenge.target===0&&B.a.drawdown===0&&B.a.dailyLoss===0&&B.a.rules[1].value==='Aucun'&&B.a.rules[2].value==='Aucune','sans objectif ; drawdown et perte max « Aucun(e) », pas « $0 »');
  ok(B.nom==='Simulateur Tradovate'&&B.dep===0&&B.vue==='demo','son nom saisi ; rien en comptabilité ; Mes comptes sur « Démo »');
  await p.click('#ob .ob-dmo-arr-b');await p.waitForTimeout(900);
  const lc=await p.evaluate(()=>{const c=document.querySelector('#accounts-grid [data-name="'+Object.keys(getUserData().accounts)[0]+'"]');return c?c.textContent.replace(/\s+/g,' '):''});
  ok(/Compte libre/.test(lc)&&/Simulateur Tradovate/.test(lc),'sa carte dans « Démo » : « Compte libre »');

  // ═══ 4. « Plus tard », décocher, passer : rien n'est écrit ═══
  await nouveau(p,'dm-c');
  await p.evaluate(()=>{OB.s.chemin='debut';OB.s.demo.on=true;OB.s.vues.situation=1;obAller('entrainement',1)});await p.waitForTimeout(600);
  await p.click('#ob .ob-tard');await p.waitForTimeout(650);
  ok(await etape(p)==='regles'&&await p.evaluate(()=>obVisibles().map(e=>e.id).indexOf('demo')<0),'« Plus tard » sur « Ton entraînement » : on va aux règles, sans « Ton compte démo »');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(600);
  const r3=await p.evaluate(()=>{const dl=[...document.querySelectorAll('#ob .ob-rc')].find(x=>/Ton compte démo/.test(x.textContent));return dl?{passe:dl.classList.contains('passe'),v:dl.querySelector('[data-ob="modifier"]').getAttribute('data-v'),t:dl.textContent}:null});
  ok(r3&&r3.passe&&r3.v==='entrainement'&&/Compléter/.test(r3.t),'récapitulatif : « Ton compte démo » passé, « Compléter » ramène à « Ton entraînement »');
  await p.click('#ob .ob-rc [data-v="entrainement"]');await p.waitForTimeout(650);
  ok(await etape(p)==='entrainement','« Compléter » : « Ton entraînement »');
  await p.click('#ob [data-k="dmo"][data-v="firme"]');await p.waitForTimeout(200);await suivant(p);
  ok(await etape(p)==='demo'&&await p.evaluate(()=>!OB.s.passees.entrainement),'le choix fait : « Ton compte démo » revient');
  await p.click('#ob .ob-tard');await p.waitForTimeout(650);
  ok(await etape(p)==='regles','« Plus tard » sur « Ton compte démo » : les règles');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);
  await suivant(p,1400);
  const C3=await p.evaluate(()=>{const d=getUserData();return {n:Object.keys(d.accounts).length,dep:d.accounting.expenses.length,onb:d.onboarded,arr:!!document.querySelector('#ob .ob-dmo-arr'),
    k:(document.querySelector('#ob .ob-arr-c em')||{}).textContent}});
  ok(C3.onb&&C3.n===0&&C3.dep===0&&!C3.arr&&C3.k==='compte créé','passé : aucun compte, aucune ligne « compte démo » à l’arrivée');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);
  // Décocher après l'avoir rempli : rien.
  await nouveau(p,'dm-d');
  await p.evaluate(()=>{const S=OB.s;S.chemin='debut';S.demo.on=true;S.demo.type='firme';const c=obDmoCarte();c.f='apex';c.p='eod';c.t=50000;obAppliquer(c);S.vues.entrainement=1;S.vues.demo=1;obAller('situation',1)});await p.waitForTimeout(600);
  await p.click('#ob .ob-dmo-prop');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>!OB.s.demo.on&&obVisibles().map(e=>e.id).join(',').indexOf('demo')<0),'décochée : les deux étapes s’en vont');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);
  ok(await p.evaluate(()=>![...document.querySelectorAll('#ob .ob-rc')].some(x=>/Ton compte démo/.test(x.textContent))),'… et le récapitulatif n’en parle plus');
  await suivant(p,1400);
  ok(await p.evaluate(()=>Object.keys(getUserData().accounts).length===0),'… aucun compte créé');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ 5. Reprendre le brouillon ═══
  await nouveau(p,'dm-r');
  await p.evaluate(()=>{OB.s.pseudo='Reprise';OB.s.vues.toi=1;obAller('situation',1)});await p.waitForTimeout(500);
  await p.click('#ob [data-k="chemin"][data-v="debut"]');await p.waitForTimeout(150);
  await p.click('#ob .ob-dmo-prop');await p.waitForTimeout(150);await suivant(p);
  await p.click('#ob [data-k="dmo"][data-v="firme"]');await p.waitForTimeout(150);await suivant(p);
  const rid=await p.evaluate(()=>OB.s.demo.c.id);
  await p.click(`#ob [data-c="${rid}"][data-k="f"][data-v="topstep"]`);await p.waitForTimeout(200);
  const tp=await p.evaluate(()=>OB.s.demo.c.p);
  if(!tp){await p.click(`#ob [data-c="${rid}"][data-k="p"]`);await p.waitForTimeout(200)}
  await p.click(`#ob [data-c="${rid}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(200);
  await p.fill(`#ob input[data-k="nom"][data-c="${rid}"]`,'Mon Topstep');await p.waitForTimeout(1200);
  const br=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('jd-ob:dm-r')||'null');return {ls:!!s&&s.demo&&s.demo.on&&s.demo.c&&s.demo.c.f,fs:getUserData().obBrouillon&&getUserData().obBrouillon.demo&&getUserData().obBrouillon.demo.type}});
  ok(br.ls==='topstep'&&br.fs==='firme','brouillon : le compte démo gardé (navigateur et données)');
  const sauve=await p.evaluate(()=>JSON.stringify(getUserData()));
  await p.reload();await p.waitForTimeout(1500);
  await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
  await p.evaluate((s)=>{currentUser={uid:'dm-r',email:'lea@exemple.com'};userDataCache=JSON.parse(s);window.saveUserData=async x=>{userDataCache=x};window.socPublier=async()=>{};
    document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';startOnboarding()},sauve);
  await p.waitForTimeout(1200);
  const rp=await p.evaluate(()=>({e:OB.s.etape,on:OB.s.demo.on,t:OB.s.demo.type,c:OB.s.demo.c&&OB.s.demo.c.f,nom:OB.s.demo.c&&OB.s.demo.c.nom,toast:!!document.querySelector('#ob .ob-toast.on'),
    val:(document.querySelector('#ob input[data-k="nom"]')||{}).value}));
  ok(rp.e==='demo'&&rp.on&&rp.t==='firme'&&rp.c==='topstep'&&rp.nom==='Mon Topstep'&&rp.val==='Mon Topstep'&&rp.toast,'après rechargement : reprise à « Ton compte démo », tout est là, « On reprend »');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);await suivant(p,1400);
  const RP=await p.evaluate(()=>{const d=getUserData(),a=d.accounts[Object.keys(d.accounts)[0]];return {nom:nomCompte(a),demo:a.demo,f:a.cpf&&a.cpf.f,br:!!d.obBrouillon,ls:localStorage.getItem('jd-ob:dm-r')}});
  ok(RP.nom==='Mon Topstep'&&RP.demo&&RP.f==='topstep'&&!RP.br&&!RP.ls,'créé : « Mon Topstep », démo, aux règles de Topstep ; brouillon effacé');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ 6. « Tes comptes » : la phase « Démo » d'une carte ═══
  await nouveau(p,'dm-e');
  await p.evaluate(()=>{OB.s.chemin='neuf';OB.s.firmes=['apex','topstep'];OB.s.vues.firmes=1;obAller('comptes',1)});await p.waitForTimeout(700);
  const ids=await p.evaluate(()=>OB.s.comptes.map(c=>c.id));
  const sg=await p.evaluate(id=>{const g=document.querySelector('#ob [aria-label="Phase du compte 1"]');return g?[...g.querySelectorAll('[role=radio]')].map(b=>b.textContent.trim()).join('|'):''},ids[0]);
  ok(sg==='Challenge|Financé|Live|Démo','la phase d’une carte : Challenge · Financé · Live · Démo');
  await p.click(`#ob [data-c="${ids[0]}"][data-k="ph"][data-v="demo"]`);await p.waitForTimeout(200);
  await p.click(`#ob [data-c="${ids[0]}"][data-k="p"][data-v="eod"]`);await p.waitForTimeout(200);
  await p.click(`#ob [data-c="${ids[0]}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(200);
  const e6=await p.evaluate(()=>{const o=document.querySelector('#ob .ob-cpt.ouvert');return {px:o.querySelectorAll('.ob-taille span').length,prix:/Prix/.test([...o.querySelectorAll('.ob-r span')].map(x=>x.textContent).join('|')),
    achat:!!o.querySelector('[data-k^="achat:"]'),dit:(o.querySelector('.ob-dmo-dit')||{}).textContent||'',h:o.querySelector('.ob-cpt-h b').textContent,obj:OB.s.comptes[0].obj}});
  ok(e6.px===0&&!e6.prix&&!e6.achat&&/hors de ta comptabilité/.test(e6.dit)&&e6.h===NA+' 50K · démo'&&e6.obj===3000,'carte en « Démo » : ni prix ni achat, « hors de ta comptabilité », « '+e6.h+' », l’objectif du comparateur '+JSON.stringify(e6));
  await p.click(`#ob [data-ob="cpt-qte"][data-c="${ids[0]}"][data-v="1"]`);await p.waitForTimeout(200);
  ok(await p.evaluate(()=>/entre comptes démo/.test(document.querySelector('#ob .ob-cpt.ouvert').textContent)&&OB.s.comptes[0].lier===true),'×2 : « Les lier ensemble », entre comptes démo');
  await controle(p,W,'11-carte-demo');
  await p.click(`#ob [data-ob="cpt-ok"][data-c="${ids[0]}"]`);await p.waitForTimeout(200);
  const fe=await p.evaluate(id=>{const c=document.querySelector('#ob .ob-cpt.ferme[data-c="'+id+'"]');return c?c.textContent.replace(/\s+/g,' '):''},ids[0]);
  ok(fe.indexOf(NA+' 50K · démo × 2')>=0&&/Démo/.test(fe)&&!/achat/.test(fe),'repliée : « … · démo × 2 », « Démo », sans achat ('+fe.trim()+')');
  // Le second : un challenge réel Topstep, acheté.
  await p.click(`#ob [data-c="${ids[1]}"][data-k="p"]`);await p.waitForTimeout(200);
  await p.click(`#ob [data-c="${ids[1]}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(200);
  await p.click(`#ob [data-ob="cpt-ok"][data-c="${ids[1]}"]`);await p.waitForTimeout(200);
  // Un troisième : démo libre (« Autre », sans prop firm).
  await p.click('#ob [data-ob="cpt-ajout"]');await p.waitForTimeout(250);
  const i3=await p.evaluate(()=>OB.s.comptes[2].id);
  await p.click(`#ob [data-c="${i3}"][data-k="ph"][data-v="demo"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${i3}"][data-k="f"][data-v="_autre"]`);await p.waitForTimeout(150);
  const e7=await p.evaluate(()=>{const o=document.querySelector('#ob .ob-cpt.ouvert');return {l:[...o.querySelectorAll('.ob-cpt-l')].map(x=>x.textContent).join('|'),fl:(o.querySelector('.ob-champ-l')||{}).textContent,ph:(o.querySelector('input[data-k="fnom"]')||{getAttribute:()=>''}).getAttribute('placeholder')}});
  ok(/Solde de départ/.test(e7.l)&&/facultatif/.test(e7.fl)&&/compte libre/.test(e7.ph),'démo « Autre » : la prop firm facultative (un compte libre), le solde de départ');
  await p.click(`#ob [data-c="${i3}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(200);
  ok(await p.evaluate(()=>{const c=OB.s.comptes[2];return !obCompteManque(c)&&c.obj===0}),'sans nom de firme : le compte est complet, sans objectif');
  await p.click(`#ob [data-ob="cpt-ok"][data-c="${i3}"]`);await p.waitForTimeout(200);
  if(large){const ap=await p.evaluate(()=>[...document.querySelectorAll('#ob-apercu .ob-ap-c')].map(x=>x.textContent.replace(/\s+/g,' ').trim()).join(' / '));
    ok(/Apex 50K · démo × 2.*Démo/.test(ap)&&/Compte 50K · démo.*sans objectif/.test(ap),'l’aperçu : les comptes démo et leur pastille ('+ap+')')}
  await suivant(p);
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);
  const rc6=await p.evaluate(()=>{const l=[...document.querySelectorAll('#ob .ob-rc')].find(x=>/Tes comptes/.test(x.textContent));return l?l.textContent.replace(/\s+/g,' '):''});
  ok(/4 comptes créés, dont 3 démo/.test(rc6)&&/d’achats ajoutés à ta comptabilité/.test(rc6),'récapitulatif : « 4 comptes créés, dont 3 démo », l’achat du réel seul ('+rc6.slice(0,160)+'…)');
  await suivant(p,1500);
  const E=await p.evaluate(()=>{const d=getUserData(),A=d.accounts;return {acc:Object.keys(A).sort().map(k=>({k,n:nomCompte(A[k]),demo:!!A[k].demo,ph:A[k].phase,t:A[k].challenge.target,f:A[k].propFirm})),
    dep:d.accounting.expenses.map(e=>e.account),liens:(d.liens||[]).map(l=>l.comptes.map(k=>!!A[k].demo).join(',')),vue:phaseVue(),hc:d.hasChallenge,k:(document.querySelector('#ob .ob-arr-c em')||{}).textContent,
    arr:(document.querySelector('#ob .ob-dmo-arr-b')||{}).textContent||''}});
  const dms=E.acc.filter(a=>a.demo), rls=E.acc.filter(a=>!a.demo);
  ok(E.acc.length===4&&dms.length===3&&rls.length===1&&E.acc.every(a=>a.ph==='challenge'),'quatre challenges : trois démo, un réel');
  ok(dms.map(a=>a.n).sort().join('|')===[NA+' 50K #2 · démo',NA+' 50K · démo','Compte 50K · démo'].sort().join('|')&&rls[0].n===NT+' 50K','leurs noms : '+E.acc.map(a=>'« '+a.n+' »').join(', '));
  ok(dms.find(a=>a.n==='Compte 50K · démo').t===0&&dms.find(a=>a.n==='Compte 50K · démo').f==='—','le démo libre : sans objectif ni prop firm');
  ok(E.dep.length===1&&E.dep[0]==='Topstep 50K','comptabilité : le seul achat du réel');
  ok(E.liens.length===1&&E.liens[0]==='true,true','le groupe linké : les deux Apex démo, jamais un compte réel');
  ok(E.vue==='challenge'&&E.hc===true,'Mes comptes s’ouvre sur « Challenges » (un challenge réel)');
  ok(E.k==='comptes créés'&&/Tes comptes démo sont prêts/.test(E.arr),'l’arrivée : « comptes créés », « Tes comptes démo sont prêts »');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ 7. En Swing : le même chemin ═══
  await nouveau(p,'dm-sw');
  await p.evaluate(()=>{const S=OB.s;S.styles=['Swing'];S.vues.trading=1;S.chemin='debut';S.demo.on=true;S.vues.situation=1;obAller('entrainement',1)});await p.waitForTimeout(600);
  await p.click('#ob [data-k="dmo"][data-v="firme"]');await p.waitForTimeout(150);await suivant(p);
  const sw1=await p.evaluate(()=>({note:(document.querySelector('#ob .ob-e-demo .swb-cpt-mode')||{}).textContent||'',seg:document.querySelectorAll('#ob .ob-e-demo .swb-seg').length}));
  ok(/Ce compte servira au swing/.test(sw1.note)&&!sw1.seg,'Swing seul : « Ce compte servira au swing » sur l’écran du compte démo');
  const sid=await p.evaluate(()=>OB.s.demo.c.id);
  await p.click(`#ob [data-c="${sid}"][data-k="f"][data-v="apex"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${sid}"][data-k="p"][data-v="eod"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${sid}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(200);
  await controle(p,W,'12-swing-seul');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);
  const sr=await p.evaluate(()=>({m:[...document.querySelectorAll('#ob .ob-rc-l .swb-mo')].map(x=>x.textContent).join(','),t:(document.querySelector('#ob .swb-rc-mode')||{}).textContent||''}));
  ok(sr.m==='Swing'&&/Swing/.test(sr.t),'récapitulatif : le compte démo en « Swing »');
  await suivant(p,1500);
  const SW=await p.evaluate(()=>{const d=getUserData(),a=d.accounts[Object.keys(d.accounts)[0]];return {mode:a.mode,demo:a.demo,dm:d.mode,b:!!document.querySelector('#ob .ob-dmo-arr-b'),sw:document.querySelectorAll('#ob .swb-arr-b').length}});
  ok(SW.mode==='swing'&&SW.demo&&SW.dm==='swing','écrit : le compte démo en mode Swing, le tableau de bord Swing');
  ok(SW.b&&SW.sw===2,'l’arrivée : le compte démo, puis les deux gestes du swing');
  await controle(p,W,'13-swing-arrivee');
  await p.click('#ob .ob-dmo-arr-b');await p.waitForTimeout(1100);
  const sw2=await p.evaluate(()=>({vue:phaseVue(),m:jdMode(),t:((getUserData().tutoriel||{}).sw||{}).etat,carte:!!document.querySelector('#accounts-grid [data-name="'+Object.keys(getUserData().accounts)[0]+'"]')}));
  ok(sw2.vue==='demo'&&sw2.m==='swing'&&sw2.t==='plus-tard'&&sw2.carte,'en Swing : la section « Démo », sa carte ; la visite du Swing remise à plus tard');
  // La visite du Swing : « Démo » dans « Mes comptes », la phase montrée.
  await p.evaluate(()=>{delete getUserData().tutoriel;tuOuvrir()});await p.waitForTimeout(900);
  const vs=await p.evaluate(()=>{const e=TU.L.find(x=>x.id==='comptes');return {sw:TU.sw,t:typeof e.texte==='function'?e.texte():e.texte,ph:e.phase}});
  ok(vs.sw&&/« Démo »/.test(vs.t)&&vs.ph==='demo','la visite du Swing : « Démo » dans « Mes comptes » ; ses comptes en swing (démo) montrés en Démo');
  const iS=await p.evaluate(()=>TU.L.findIndex(x=>x.id==='comptes'));
  await p.evaluate(i=>tuAller(i,1),iS);await posee(p,iS);
  const vs2=await p.evaluate(()=>({vue:phaseVue(),t:document.getElementById('tu-d').textContent,bulle:(()=>{const b=document.querySelector('#tu .tu-bulle').getBoundingClientRect();return b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1})()}));
  ok(vs2.vue==='demo'&&/Démo/.test(vs2.t)&&vs2.bulle,'la bulle « Tes comptes en swing » : la section Démo, sa phrase, dans l’écran');
  await p.screenshot({path:SP+'demoob-14-visite-swing-'+W+'.png'});
  await p.keyboard.press('Escape');await p.waitForTimeout(700);
  // Un trader des deux modes : le sélecteur du mode, au clavier.
  await nouveau(p,'dm-deux');
  await p.evaluate(()=>{const S=OB.s;S.styles=['Scalping','Swing'];S.vues.trading=1;S.chemin='debut';S.demo.on=true;S.demo.type='libre';const c=obDmoCarte();c.f='_autre';c.t=50000;obAppliquer(c);S.vues.situation=1;S.vues.entrainement=1;obAller('demo',1)});await p.waitForTimeout(600);
  const dx=await p.evaluate(()=>{const g=document.querySelector('#ob .ob-e-demo .swb-seg');return g?{l:g.getAttribute('aria-label'),on:(g.querySelector('[aria-checked=true]')||{}).dataset.v,n:g.querySelectorAll('[role=radio]').length,t:(document.querySelector('#ob .swb-dmo .ob-bloc-t b')||{}).textContent}:null});
  ok(dx&&dx.l==='Mode du compte démo'&&dx.on==='deux'&&dx.n===3&&dx.t==='Son mode','deux modes : « Son mode », Scalping · Les deux · Swing, « Les deux » d’abord');
  const did=await p.evaluate(()=>OB.s.demo.c.id);
  await p.focus(`#ob [data-f="swbm:${did}:deux"]`);await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
  ok(await p.evaluate(id=>OB.s.demo.c.mode==='swing'&&document.activeElement.getAttribute('data-f')==='swbm:'+id+':swing',did),'au clavier : « Swing », le focus le suit');
  await controle(p,W,'15-swing-deux');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);
  await suivant(p,1500);
  const DX=await p.evaluate(()=>{const d=getUserData(),a=d.accounts[Object.keys(d.accounts)[0]];return {mode:a.mode,demo:a.demo,dms:(d.modes||[]).join(',')}});
  ok(DX.mode==='swing'&&DX.demo&&DX.dms==='scalping,swing','écrit : le mode choisi (« Swing ») sur le compte démo ; les deux tableaux de bord');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  ok(natives===0,'aucune boîte native du navigateur ('+natives+')');
  console.log(errs.length?'  ÉCHEC erreurs : '+errs.slice(0,4).join(' | '):'  ok   aucune erreur de page');
  if(errs.length)ko++;else nOk++;
  await fin();

  // ═══ 8. La carte de la visite, quand l'apparition au défilement tarde ═══
  // Une carte sous la ligne de flottaison attend l'observateur, cachée et décalée de 22 px (.jd-rv sans .in). Sur une
  // machine chargée ou un téléphone lent, il la révélait après le cadrage de la visite : mesurée décalée, la carte
  // finissait 22 px trop haut, sous la bande défilante. tuReveler la montre avant de la mesurer.
  {
    const {p,errs,fin}=await ouvrir(8667,W,H,false);
    await p.addInitScript(()=>{const IO=window.IntersectionObserver;
      window.IntersectionObserver=function(cb,opt){return new IO(function(es,o){setTimeout(function(){cb(es,o)},700)},opt)};
      window.IntersectionObserver.prototype=IO.prototype});
    await p.reload();await p.waitForTimeout(900);
    await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
    await nouveau(p,'dm-io');
    await p.click('#ob .ob-passer');await p.waitForTimeout(400);
    await p.click('.jda-ov .jda-ok');await p.waitForTimeout(1400);
    await p.click('#ob-visite');await p.waitForTimeout(1300);
    await p.keyboard.press('Escape');await p.waitForTimeout(600);
    await empireGros(p);
    await p.evaluate(()=>{switchView('stats');delete getUserData().tutoriel});await p.waitForTimeout(900);
    await p.evaluate(()=>tuOuvrir());await p.waitForTimeout(900);
    const kc=await p.evaluate(()=>TU.L.map(e=>e.id).indexOf('carte'));
    await p.evaluate(k=>tuAller(k-1,1),kc);await p.waitForTimeout(1500);
    await p.evaluate(k=>tuAller(k,1),kc);await p.waitForTimeout(3500);
    const io=await p.evaluate(()=>{const c=(TU.cibles||[])[0];if(!c)return null;
      const hb=document.querySelector('.hud-bar'),tk=document.querySelector('.v2-tick');let haut=hb.getBoundingClientRect().bottom;
      if(tk&&tk.getBoundingClientRect().height>0&&getComputedStyle(tk).display!=='none')haut=Math.max(haut,tk.getBoundingClientRect().bottom);
      return {e:TU.L[TU.i].id,haut:Math.round(haut),top:Math.round(c.getBoundingClientRect().top),vu:c.classList.contains('in')||!c.classList.contains('jd-rv')}});
    ok(io&&io.e==='carte'&&io.vu&&io.top>=io.haut-2,'visite, apparition au défilement retardée : la carte posée sous la bande (haut '+(io&&io.top)+', bande '+(io&&io.haut)+')');
    if(errs.length){console.log('  ÉCHEC erreurs : '+errs.slice(0,4).join(' | '));ko++}
    await p.keyboard.press('Escape');await p.waitForTimeout(400);
    await fin();
  }
}
console.log('\n'+nOk+' OK, '+ko+' ÉCHEC(S)');
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON');
process.exitCode=ko?1:0;
