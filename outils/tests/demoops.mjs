// Les comptes démo là où l'on s'entraîne (outils/demo/dm-ops.js, 18 octobre 2026) : l'équation du risque, la Discipline (et à
// la semaine), le Mode Trading (et en Swing), la feuille d'une position, la synchro Tradovate. Un compte démo y est un compte
// comme un autre — on le vise, il reçoit le report, on coche ses règles, on le suit en séance, on y pose une position, on le
// relie à Tradovate —, mais il se reconnaît partout (la pastille « Démo ») et ne se mêle jamais à un groupe réel : sa section
// « Démo » après les comptes réels, ses groupes linkés à part, jamais dans le groupe d'une vraie prop firm ; l'historique que
// l'équation lit reste le réel, sauf quand elle ne vise que des comptes démo (et pour qui n'a que des comptes démo). Un membre
// sans compte démo garde exactement les mêmes listes ; rien de natif, aucun title, rien qui déborde, aucune erreur.
//   node demoops.mjs [1440 900]      (et 390 844)
// Le trader de démonstration du mode Swing (swdemo.mjs puis swdemo2.mjs) et ses comptes démo (demodemo.mjs), le vendredi
// 16 octobre 2026 à 15:20 (Paris) ; trois comptes de plus pour le test : deux Apex réels sans groupe (APX-3-C, APX-4-C) et un
// Apex démo sans groupe (APX-6-C) — le groupe « Apex » du Mode Trading ne doit jamais le recevoir.
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8893+(W%7),W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=n=>p.screenshot({path:S+'shots/demoops_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms||300);
// Montrer ce qu'une capture doit montrer (le défilement de la page ou de l'équation).
const voir=async sel=>{await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.scrollIntoView({block:'center'})},sel);await pause(250)};
await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.route(/tradingview/,r=>r.abort());
const DEMO=['APX-9-C','APX-7-C','TOP-9-C','APX-8-C','SIM-1-C','APX-6-C'];
const sansTitle=()=>p.evaluate(()=>[...document.querySelectorAll('[title]')].filter(e=>e.offsetParent&&!e.closest('svg')).map(e=>e.tagName+'.'+String(e.className).slice(0,40)).slice(0,4));
// Ce qui sort de l'écran sans un rail qui défile pour le montrer (un onglet au bout d'un rail qui défile n'est pas un débord).
const debord=(sel)=>p.evaluate(s=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth);
  const defile=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='auto'||o==='scroll'){const r=a.getBoundingClientRect();return r.right<=innerWidth+1.5&&r.left>=-1.5}}return false};
  document.querySelectorAll(s).forEach(e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1.5||r.left<-1.5)&&!defile(e))out.push((e.id||String(e.className).slice(0,30)||e.tagName)+' '+Math.round(r.left)+'→'+Math.round(r.right))});
  return out.slice(0,6)},sel);
// Les cibles au doigt (390 px) : au moins 40 px de haut pour ce qui se touche.
const petits=(sel)=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<39.5).map(e=>(e.dataset.n||e.dataset.g||e.dataset.f||e.className)+' '+Math.round(e.getBoundingClientRect().height)).slice(0,6),sel);

/* ══════════ 0. Un membre sans compte démo : les listes d'avant, à l'identique ══════════
   Chaque liste est dessinée deux fois : avec les aides des comptes démo (outils/demo/dm-ops.js), puis sans elles (le chemin
   d'avant, que chaque module garde derrière son typeof). Le même HTML des deux côtés. */
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await p.evaluate(()=>{const d=getUserData();d.eqProfil=Object.assign(eqProfilDefaut(d),{passe:true,contrat:'micro'});
  const R=riskData();R.regles.push({id:'r-a1',label:'Trois trades au plus',desc:'',accounts:['APX-1-C','APX-2-C'],jours:[]});
  try{localStorage.removeItem('jd-mt');localStorage.removeItem('jd-demo')}catch(_){}jdModeChoisir('scalping',{sans:1})});
const egal=await p.evaluate(async()=>{
  ouvrirRituel();EQ.f.accs=['TOP-1-C','APX-1-C','LUC-1-C','APX-2-C'];eqCalculerAutos();EQ.repOuvert=true;
  const dessiner=()=>{dscCfgOuvrir('compte',null,'choix');const dc=dscCfgComptesHTML();dscCfgFermer(true);
    const mg=JSON.stringify(mtGroupes(mtActifs(),Date.now()).G.map(g=>[g.cle,g.type,g.nom,g.I.map(x=>x.n)]));
    const o={type:'pos',id:null,sym:'MNQ',sens:'long',comptes:[],_qty:1,_date:'2026-10-16',_heure:'15:20'};
    return {rep:eqReportHTML(),cj:eqComptesJourHTML(),cl:eqLignesHTML('clipsize'),av:JSON.stringify(eqGroupesAvis()),dc:dc,mg:mg,pos:swfPosHTML(o),act:eqActifs().join(),mt:mtActifs().join()}};
  const A=dessiner();
  const sauve={l:window.dmopLiens,r:window.dmopReelsDabord,m:window.dmopMonde};
  window.dmopLiens=undefined;window.dmopReelsDabord=undefined;window.dmopMonde=undefined;
  eqCalculerAutos();const B=dessiner();
  window.dmopLiens=sauve.l;window.dmopReelsDabord=sauve.r;window.dmopMonde=sauve.m;
  eqFermer();
  return Object.keys(A).filter(k=>A[k]!==B[k]).concat(A.rep.includes('dmo-pil')||A.dc.includes('dmo-pil')||A.pos.includes('dmo-pil')?['pastille']:[]);
});
ok(!egal.length,'sans compte démo : « Reporter sur », tes comptes aujourd’hui, les lignes par compte, l’avis, « Configurer », les groupes du Mode Trading et la feuille d’une position, au caractère près'+(egal.length?' ('+egal.join(', ')+')':''));

/* ══════════ Les comptes démo ══════════ */
await p.evaluate(DM_PLUS);
await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts;
  const j=(x,pl)=>({date:x,pl:pl,notes:'',status:pl>0?'positive':pl<0?'negative':'',sessions:[],score:3});
  const acc=(o)=>Object.assign({propFirm:'Apex',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-01',drawdown:2500,ddType:'eod',dailyLoss:1000,clipSize:2,
    cpf:{f:'apex',p:'eod',t:50000,type:'eval',formule:'EOD'},challenge:{target:3000,days:[j('2026-10-05',210)]},funded:{target:250,days:[]}},o);
  A['APX-3-C']=acc({displayName:'Apex 50K #3'});A['APX-4-C']=acc({displayName:'Apex 50K #4'});
  A['APX-6-C']=acc({displayName:'Apex 50K #3 · démo',demo:true});
  // La Discipline : des règles propres à des comptes démo (la même sur les deux comptes du groupe « Copy démo »), et sur des réels.
  const R=riskData();
  R.regles.push({id:'r-d9',label:'Pas plus de trois trades',desc:'',accounts:['APX-9-C','APX-7-C'],jours:[]},
    {id:'r-sim',label:'Journal de la séance rempli',desc:'',accounts:['SIM-1-C'],jours:[]},
    {id:'r-d6',label:'Stop posé à chaque entrée',desc:'',accounts:['APX-6-C','APX-3-C'],jours:[]});
  R.comptes['APX-9-C']={horaires:[{de:'15:30',a:'17:00'}],clip:2,parJour:{}};
  window._st2T=null;
});

/* ══════════ 1. L'équation du risque ══════════ */
await p.evaluate(()=>ouvrirRituel());await pause(700);
const E0=await p.evaluate(()=>{const A=getUserData().accounts,act=eqActifs();
  return {act:act,dernier:act.findIndex(n=>estDemo(A[n])),premier:act.findIndex(n=>!estDemo(A[n])),reels:act.filter(n=>!estDemo(A[n])).length,
    ok:act.every((n,i)=>!estDemo(A[n])||act.slice(i).every(m=>estDemo(A[m])))}});
ok(E0.ok&&E0.act.includes('APX-9-C')&&E0.act.includes('SIM-1-C')&&!E0.act.includes('TOP-9-C')&&!E0.act.includes('APX-8-C'),'eqActifs : les comptes démo actifs après les comptes réels (ni le validé, ni le cramé)');
// Viser des comptes, dans le désordre : un réel, un démo, un réel, deux démo.
await p.evaluate(()=>{EQ.f.accs=[];['APX-1-C','APX-9-C','TOP-1-C','SIM-1-C','APX-7-C'].forEach(n=>eqCompte(n))});await pause(300);
const E1=await p.evaluate(()=>({cib:eqCibles().join(),monde:EQ.ctx.monde,infos:EQ.ctx.infos.map(i=>i.nom+':'+i.sect+':'+i.type).join(',')}));
ok(E1.cib==='APX-1-C,TOP-1-C,APX-9-C,SIM-1-C,APX-7-C','les comptes visés : les réels d’abord, puis les démo ('+E1.cib+')');
ok(/APX-9-C:demo:challenge/.test(E1.infos)&&/SIM-1-C:demo:challenge/.test(E1.infos),'un compte démo se calcule comme un challenge (type), dans sa section « demo »');
ok(E1.monde==='reel','une équation qui vise des comptes réels et démo lit l’historique réel');
// « Reporter sur » : la section « Démo » à part, ses groupes avec elle.
await p.evaluate(()=>{EQ.repOuvert=true;eqRepVoir(true)});await pause(400);
const R1=await p.evaluate(()=>{const z=document.querySelector('#eq-cj-rep');if(!z)return null;
  const secs=[...z.querySelectorAll('.eq-rep-ph')].map(s=>({demo:s.classList.contains('demo'),pil:!!s.querySelector('.eq-rep-pt .dmo-pil'),ph:(s.querySelector('.eq-rep-pt .eq-ph')||{}).textContent||'',
    n:[...s.querySelectorAll('.eq-chip[data-n]')].map(b=>b.dataset.n),g:[...s.querySelectorAll('.eq-chip.grp')].map(b=>b.dataset.g)}));
  const haut=[...z.querySelectorAll('.eq-rep>.eq-chips .eq-chip.grp')].map(b=>b.querySelector('span').textContent);
  return {secs,haut,on:[...z.querySelectorAll('.eq-chip.on[data-n]')].map(b=>b.dataset.n)}});
const sd=R1&&R1.secs[R1.secs.length-1];
ok(R1&&sd&&sd.demo&&sd.pil&&['APX-9-C','APX-7-C','SIM-1-C','APX-6-C'].every(n=>sd.n.includes(n)),'« Reporter sur » : la section « Démo » en dernier, sa pastille en tête, ses quatre comptes démo');
ok(R1&&R1.secs.slice(0,-1).every(s=>!s.demo&&!s.n.some(n=>['APX-9-C','APX-7-C','SIM-1-C','APX-6-C'].includes(n))),'… aucun compte démo dans Challenges, Financés ou Live');
ok(R1&&sd.g.includes('gd')&&!R1.haut.includes('Copy démo')&&R1.haut.includes('Copy Apex'),'« Copy démo » dans la section Démo, « Copy Apex » en tête : jamais ensemble');
// Un ancien groupe linké qui mêlait des comptes réels et des comptes démo (d'avant le socle) : il se scinde partout.
const MX=await p.evaluate(()=>{const d=getUserData(),A=d.accounts;d.liens.push({id:'gmix',nom:'Copy mixte',comptes:['APX-3-C','APX-4-C','APX-6-C','SIM-1-C']});
  const L=dmopLiens(null,d).filter(g=>g.l.id==='gmix').map(g=>g.id+':'+g.m.join('+')+':'+g.demo);
  const eqG=eqLkGroupes(eqActifs()).filter(g=>/^gmix/.test(g.id)).map(g=>g.id+':'+g.m.join('+'));
  const mtG=mtGroupes(mtActifs(),Date.now()).G.filter(g=>/^lk:gmix/.test(g.cle)).map(g=>g.cle+':'+g.I.map(x=>x.n).join('+'));
  dscCfgOuvrir('compte',null,'choix');const dc=dscCfgGroupes(dscComptesActifs()).filter(g=>/^gmix/.test(g.id)).map(g=>g.id+':'+g.m.join('+'));dscCfgFermer(true);
  d.liens=d.liens.filter(l=>l.id!=='gmix');
  return {L,eqG,mtG,dc}});
const mxAttendu='gmix:APX-3-C+APX-4-C,gmix-demo:APX-6-C+SIM-1-C';
ok(MX.L.join()==='gmix:APX-3-C+APX-4-C:false,gmix-demo:APX-6-C+SIM-1-C:true','un ancien groupe mixte se scinde : sa part réelle, sa part démo ('+MX.L.join(' | ')+')');
ok(MX.eqG.join()===mxAttendu&&MX.dc.join()===mxAttendu&&MX.mtG.join()==='lk:gmix:APX-3-C+APX-4-C,lk:gmix-demo:APX-6-C+SIM-1-C','… dans l’équation, « Configurer » et le Mode Trading ('+MX.mtG.join(' | ')+')');
await voir('#eq-cj-rep .eq-rep-ph.demo');await shot('equation-report');
// La section en un clic, puis le groupe démo en un clic.
await p.evaluate(()=>{EQ.f.accs=EQ.f.accs.filter(n=>!estDemo(getUserData().accounts[n]));eqRendre();eqPhaseTout('demo')});await pause(250);
const tout=await p.evaluate(()=>EQ.f.accs.filter(n=>estDemo(getUserData().accounts[n])).sort().join());
ok(tout==='APX-6-C,APX-7-C,APX-9-C,SIM-1-C','« Tous » de la section Démo vise ses quatre comptes, et eux seuls ('+tout+')');
await p.evaluate(()=>{eqPhaseTout('demo');eqGroupe('gd')});await pause(250);
const grp=await p.evaluate(()=>EQ.f.accs.filter(n=>estDemo(getUserData().accounts[n])).sort().join());
ok(grp==='APX-7-C,APX-9-C','le groupe « Copy démo » d’un clic : ses deux comptes ('+grp+')');
await p.evaluate(()=>{EQ.f.accs=['APX-1-C','APX-2-C','TOP-1-C','APX-9-C','APX-7-C','SIM-1-C'];eqToucher();eqRendre()});await pause(300);
// Tes comptes aujourd'hui : les réels, puis la rangée « Démo », puis les comptes démo (le groupe linké et ses pastilles).
const CJ=await p.evaluate(()=>{const l=document.querySelector('#eq-cj-s .eq-cj-l');if(!l)return null;
  return [...l.children].map(e=>e.classList.contains('eq-sep-dm')?'|SEP':(e.querySelector('.eq-cj-n b')||{}).textContent+(e.querySelector('.dmo-pil')?'[D]':''))});
const iSep=CJ?CJ.indexOf('|SEP'):-1;
ok(CJ&&iSep>0&&CJ.slice(0,iSep).every(t=>!/\[D\]/.test(t))&&CJ.slice(iSep+1).every(t=>/\[D\]/.test(t)),'tes comptes aujourd’hui : les réels, la rangée « Démo », puis les comptes démo avec leur pastille ('+(CJ||[]).join(' · ')+')');
ok(CJ&&CJ.some(t=>/^Copy démo\[D\]$/.test(t))&&CJ.some(t=>/^Copy Apex$/.test(t)),'le groupe « Copy démo » en une ligne, à part de « Copy Apex »');
// Les lignes par compte d'une tuile (le clip size) : la ligne d'un compte démo porte la pastille, ses groupes ne mêlent rien.
await p.evaluate(()=>{EQ.plus.clipsize=true;eqVoir('clipsize')});await pause(500);
const CL=await p.evaluate(()=>{const z=document.querySelector('#eq-vf .eq-cps');if(!z)return null;const A=getUserData().accounts;
  const G=eqGroupesLk(EQ.ctx.infos);
  return {lignes:[...z.children].filter(e=>!e.classList.contains('eq-cp-plusl')).map(e=>e.classList.contains('eq-sep-dm')?'|SEP':((e.querySelector('.eq-cp-n b')||{}).textContent||'?')+(e.querySelector(':scope>.eq-cp-in .dmo-pil')?'[D]':'')+(e.querySelector(':scope>.eq-cp-in .eq-ph')?'[ph]':'')),
    purs:G.every(g=>g.m.every(n=>estDemo(A[n]))||g.m.every(n=>!estDemo(A[n]))),gd:G.filter(g=>g.demo).map(g=>g.nom)}});
ok(CL&&CL.purs&&CL.gd.join()==='Copy démo','eqGroupesLk : chaque groupe dans son monde (« Copy démo » démo, « Copy Apex » réel)');
const cS=CL?CL.lignes.indexOf('|SEP'):-1;
ok(CL&&cS>0&&CL.lignes.slice(cS+1).every(t=>/\[D\]/.test(t)&&!/\[ph\]/.test(t))&&CL.lignes.slice(0,cS).every(t=>!/\[D\]/.test(t)),'les lignes du clip size : les réels, puis la rangée « Démo » et les comptes démo à pastille ('+(CL?CL.lignes.join(' · '):'')+')');
await shot('equation-lignes');
await p.evaluate(()=>eqVoirFermer());await pause(300);
// Toute l'équation réglée : l'avis montre tes comptes ; un compte démo n'est jamais regroupé avec un réel.
await p.evaluate(()=>{eqNiv('forme',2);eqNotes(EQ.f).forEach(id=>{if(!eqEstConseil(id,EQ.f)&&!eqEstIndic(id,EQ.f)&&eqEtat(id).niv==null)eqNiv(id,2)})});await pause(400);
const AV=await p.evaluate(()=>{const GA=eqGroupesAvis(),A=getUserData().accounts;
  const z=document.querySelector('#eq-avis-z .eq-avv-c.comptes');
  return {complet:eqScore().complet,purs:GA.G.every(g=>g.L.every(n=>estDemo(A[n]))||g.L.every(n=>!estDemo(A[n]))),
    ordre:GA.G.map(g=>g.demo?'D':'R').join(''),lab:GA.G.filter(g=>g.demo&&g.L.length>1).map(eqLabelGroupe),
    cartes:z?[...z.querySelectorAll('.eq-avv-a')].map(c=>c.querySelector('.eq-avv-ah b').textContent+(c.querySelector('.eq-avv-ah .dmo-pil')?'[D]':'')):[],
    ligne:eqLigneCompte('SIM-1-C')}});
ok(AV.complet&&AV.purs&&/^R+D+$/.test(AV.ordre),'l’avis : les groupes par conseil ne mêlent jamais réel et démo, les démo en dernier ('+AV.ordre+')');
ok(AV.lab.every(l=>/comptes démo$/.test(l)),'un groupe de comptes démo se dit « N comptes démo » ('+AV.lab.join(' · ')+')');
ok(AV.cartes.length&&AV.cartes.filter(c=>/\[D\]/.test(c)).length>=1&&AV.cartes.every(c=>/\[D\]/.test(c)===/démo/.test(c)||/Simulateur/.test(c)),'l’avis en images : chaque carte démo porte la pastille ('+AV.cartes.join(' · ')+')');
ok(/\(démo\)/.test(AV.ligne),'l’avis écrit : « Simulateur Tradovate (démo) : … »');
// Poser : le report va sur les comptes démo comme sur les autres.
await p.evaluate(()=>eqPoser());await pause(500);
const REP=await p.evaluate(()=>{const A=getUserData().accounts,k=todayISO(),j=n=>(A[n].challenge.days||[]).find(d=>!d.sw&&String(d.date).slice(0,10)===k);
  return {d9:!!(j('APX-9-C')&&j('APX-9-C').risk&&j('APX-9-C').risk.clipsize),sim:!!(j('SIM-1-C')&&j('SIM-1-C').risk),reel:!!(j('APX-1-C')&&j('APX-1-C').risk),k}});
ok(REP.d9&&REP.sim&&REP.reel,'« Poser l’équation » : le report sur les comptes démo comme sur les réels (séance du '+REP.k+')');
await voir('#eq-avis-z .eq-avv-c.comptes');await shot('equation-avis');
// N'en viser que des comptes démo : l'historique de l'entraînement (le Jour, l'Heure, les carnets).
await p.evaluate(()=>{EQ.f.accs=['APX-9-C','SIM-1-C'];eqToucher();eqCalculerAutos();eqRendre()});await pause(300);
const HI=await p.evaluate(()=>{const A=getUserData().accounts,TR=eqTradesTous('reel'),TD=eqTradesTous('demo'),Jr=eqJournees(null,'reel'),Jd=eqJournees(null,'demo');
  const jrDemo=Object.keys(A).filter(n=>estDemo(A[n])).some(n=>(A[n].challenge.days||[]).some(d=>d.date==='2026-10-07'&&!d.sw));
  return {monde:EQ.ctx.monde,src:(EQ.auto.jour||{}).src,tR:TR.T.every(t=>!estDemo(A[t.cle])),tD:TD.T.length>0&&TD.T.every(t=>estDemo(A[t.cle])),tc:TR.Tc.length===TD.Tc.length&&TR.Tc.some(t=>estDemo(A[t.cle])),
    jSim:Jd['2026-10-07']!=null&&jrDemo,jR:Jr['2026-10-07']==null||!Object.keys(A).some(n=>!estDemo(A[n])&&(A[n].challenge.days||[]).concat(A[n].funded.days||[]).some(d=>d.date==='2026-10-07'&&!d.sw&&parseFloat(d.pl)))
}});
ok(HI.monde==='demo'&&HI.src==='Tes séances démo','n’en viser que des comptes démo : l’équation lit l’historique de l’entraînement (« '+HI.src+' »)');
ok(HI.tR&&HI.tD&&HI.tc,'eqTradesTous : les décisions du réel sans démo, celles de la démo sans réel ; chaque compte garde ses propres trades');
ok(HI.jSim,'eqJournees du monde démo : les séances du simulateur (7 octobre)');
await p.evaluate(()=>{EQ.f.accs=['APX-1-C','APX-9-C'];eqToucher();eqCalculerAutos();eqRendre()});await pause(200);
ok(await p.evaluate(()=>EQ.ctx.monde==='reel'&&(EQ.auto.jour||{}).src==='Tes séances'),'… et dès qu’un compte réel est visé, le réel (« Tes séances »)');
// L'historique des équations : ce qu'un jour a donné. Une fiche qui visait un compte réel et un compte démo ne compte que le réel ;
// une fiche qui ne visait que des comptes démo, la démo — jamais les deux additionnés.
const HH=await p.evaluate(()=>{const d=getUserData(),R=d.rituals,A=d.accounts,Jd=eqJournees(['SIM-1-C']),r='APX-1-C',k=Object.keys(Jd).sort()[0];
  if(!k||!A[r]||estDemo(A[r]))return null;
  // Une séance du compte réel ce jour-là (le temps du test) : les deux comptes ont un résultat le même jour.
  const jo={date:k,pl:111,status:'positive',notes:'',sessions:[],score:3},L=A[r].challenge.days;L.push(jo);
  const avant=R[k],fiche=accs=>({v:5,eq:{amplitude:'Limite'},accs:accs,n:{}});
  R[k]=fiche([r,'SIM-1-C']);const x=(eqHisto().find(e=>e.k===k)||{}).pnl;
  R[k]=fiche(['SIM-1-C']);const y=(eqHisto().find(e=>e.k===k)||{}).pnl;
  const jr=eqJournees([r])[k];
  if(avant)R[k]=avant;else delete R[k];L.splice(L.indexOf(jo),1);
  return {k,x,y,jr,jd:Jd[k]}});
ok(HH&&HH.jd&&HH.x===HH.jr&&HH.y===HH.jd,'l’historique : une équation sur un compte réel et un compte démo ne compte que le réel, une équation de la seule démo, la démo ('+JSON.stringify(HH)+')');
ok(!(await debord('#eq .eq-cj, #eq .eq-cj *')).length,'l’équation : rien ne déborde');
if(mobile){const pt=await petits('#eq .eq-cj-rep, #eq .eq-chip');ok(!pt.length,'au doigt : les pastilles de « Reporter sur » font 40 px ('+pt.join(', ')+')')}
await p.evaluate(()=>eqFermer());await pause(300);

/* ══════════ 2. La Discipline ══════════ */
await p.evaluate(()=>{switchView('home');switchView('risk')});await pause(900);
const D1=await p.evaluate(()=>{const A=getUserData().accounts;
  return [...document.querySelectorAll('#dsc .dsc-carte[data-c]')].filter(c=>c.dataset.c!=='*').map(c=>({k:c.dataset.c,demo:estDemo(A[c.dataset.c]),pil:!!c.querySelector('.dsc-c-t .dmo-pil'),ph:!!c.querySelector('.dsc-c-t .dsc-ph')}))});
const d1i=D1.findIndex(c=>c.demo);
ok(D1.length&&d1i>0&&D1.slice(d1i).every(c=>c.demo),'la checklist du soir : les cartes des comptes démo après celles des comptes réels ('+D1.map(c=>c.k).join(', ')+')');
ok(D1.filter(c=>c.demo).length===4&&D1.every(c=>c.demo?c.pil&&!c.ph:!c.pil&&c.ph),'une carte par compte démo actif, la pastille « Démo » à la place de la phase');
await voir('#dsc .dsc-carte.demo');await shot('discipline');
// Configurer, par compte : la section « Démo » et son groupe linké.
await p.evaluate(()=>dscCfgOuvrir('compte',null));await pause(500);
const C1=await p.evaluate(()=>{const z=document.querySelector('#dsc-cfg');const A=getUserData().accounts;
  const S=[...z.querySelectorAll('.dsc-cph')].map(s=>({demo:s.classList.contains('demo'),pil:!!s.querySelector(':scope>span .dmo-pil'),n:[...s.querySelectorAll('.cpa-chip[data-n]')].map(b=>b.dataset.n),g:[...s.querySelectorAll('.cpa-chip.cpa-grp')].map(b=>b.dataset.g)}));
  const haut=[...z.querySelectorAll('.dsc-cc>.dsc-grps .cpa-grp')].map(b=>b.dataset.g);
  return {S,haut,purs:S.every(s=>s.n.every(n=>estDemo(A[n])===s.demo))}});
const cd=C1.S[C1.S.length-1];
ok(cd&&cd.demo&&cd.pil&&C1.purs&&C1.S.filter(s=>s.demo).length===1,'« Configurer » par compte : la section « Démo » en dernier, sa pastille, aucun compte mêlé');
ok(cd&&cd.g.join()==='gd'&&C1.haut.includes('g1')&&!C1.haut.includes('gd'),'« Copy démo » dans sa section, « Copy Apex » en tête');
await p.evaluate(()=>{const b=document.querySelector('#dsc-cfg .dsc-cph.demo .cpa-grp[data-g="gd"]');b.click()});await pause(200);
const C2=await p.evaluate(()=>DSC.cfg.sel.slice().sort().join());
ok(C2==='APX-7-C,APX-9-C','le groupe « Copy démo » d’un clic choisit ses deux comptes ('+C2+')');
await p.evaluate(()=>dscCfgOnglet('regles'));await pause(250);
const C3=await p.evaluate(()=>document.querySelectorAll('#dsc-cfg .dsc-pour .dmo-pil').length);
ok(C3===2,'« Pour » : les deux comptes choisis portent la pastille « Démo »');
const C4=await p.evaluate(()=>{const g=[...document.querySelectorAll('#dsc-cfg .dsc-ap-g')].map(x=>x.querySelector('.dsc-ap-gh b'));return g.filter(b=>b&&b.querySelector('.dmo-pil')).length});
ok(C4>=1,'l’aperçu de la checklist : les comptes démo portent leur pastille');
await voir('#dsc-cfg .dsc-ap-g:last-child');await shot('discipline-cfg');
if(mobile){const pt=await petits('#dsc-cfg .dsc-cph .cpa-chip');ok(!pt.length,'au doigt : les comptes de « Configurer » font 40 px ('+pt.join(', ')+')')}
{const db=await debord('#dsc-cfg .cpa, #dsc-cfg .cpa *');ok(!db.length,'« Configurer » : rien ne déborde ('+db.join(', ')+')')}
await p.keyboard.press('Escape');await pause(300);
ok(await p.evaluate(()=>!DSC.cfg),'Échap ferme « Configurer » (rien n’a changé)');
// En Swing : la grille de la semaine, la carte d'un compte démo des deux modes.
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('home');switchView('risk')});await pause(900);
const SD=await p.evaluate(()=>{const A=getUserData().accounts;return [...document.querySelectorAll('#dsc .swd2-carte[data-c]')].filter(c=>c.dataset.c!=='*').map(c=>({k:c.dataset.c,demo:estDemo(A[c.dataset.c]),pil:!!c.querySelector('.dsc-c-t .dmo-pil')}))});
const sdi=SD.findIndex(c=>c.demo);
ok(SD.some(c=>c.k==='APX-9-C'&&c.demo&&c.pil)&&sdi>=0&&SD.slice(sdi).every(c=>c.demo)&&SD.every(c=>c.pil===c.demo),'la Discipline à la semaine : la carte d’Apex 50K · démo (des deux modes) porte la pastille, après les réels ('+SD.map(c=>c.k).join(', ')+')');
await voir('#dsc .swd2-carte[data-c="APX-9-C"]');await shot('discipline-swing');
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('home')});await pause(500);

/* ══════════ 3. Le Mode Trading ══════════ */
await p.evaluate(()=>mtOuvrir());await pause(1200);
const M1=await p.evaluate(()=>{const A=getUserData().accounts,GR=mtGroupes(mtSel(),Date.now());
  const z=document.getElementById('mt-c-comptes');
  return {G:GR.G.map(g=>({cle:g.cle,type:g.type,nom:g.nom,demo:!!g.demo,n:g.I.map(x=>x.n)})),seuls:GR.seuls.map(x=>x.n),
    secs:z?[...z.querySelectorAll('.mt-gr')].map(s=>({nom:(s.querySelector('.mt-gr-n b>span:not(.mt-gr-ln):not(.dmo-pil)')||{}).textContent,pil:!!s.querySelector('.mt-gr-n .dmo-pil'),
      lignes:[...s.querySelectorAll('.mt-cpt')].map(c=>({demo:c.classList.contains('demo'),pil:!!c.querySelector('.mt-cpt-n small .dmo-pil')}))})):[],
    aPart:z?[...z.querySelectorAll('.mt-cpts.seuls .mt-cpt')].map(c=>(c.querySelector('.mt-cpt-n b')||{}).textContent+(c.querySelector('.dmo-pil')?'[D]':'')):[],
    purs:GR.G.every(g=>g.I.every(x=>x.demo)||g.I.every(x=>!x.demo)),
    dom:z?[...z.querySelectorAll('.mt-grs>.mt-gr,.mt-cpts.seuls,.mt-st-dm')].map(e=>e.classList.contains('mt-st-dm')?'TITRE':e.classList.contains('seuls')?'APART':e.querySelector('.mt-gr-n .dmo-pil')?'D':'R').join(' '):'',
    apex:(GR.G.find(g=>g.cle==='f:apex')||{I:[]}).I.map(x=>x.n)}});
ok(M1.purs&&M1.G.length,'Tes comptes en séance : aucun groupe ne mêle comptes réels et comptes démo');
ok(M1.apex.length===2&&M1.apex.includes('APX-3-C')&&M1.apex.includes('APX-4-C')&&!M1.apex.includes('APX-6-C'),'le groupe « Apex » (une vraie prop firm) ne reçoit jamais le compte démo qui la suit ('+M1.apex.join(', ')+')');
const gdm=M1.G.find(g=>g.type==='demo');
ok(gdm&&gdm.nom==='Comptes démo'&&gdm.n.includes('APX-6-C')&&gdm.n.includes('SIM-1-C'),'les comptes démo sans groupe linké : leur groupe « Comptes démo » ('+(gdm?gdm.n.join(', '):'—')+')');
ok(M1.G.findIndex(g=>g.demo)>0&&M1.G.slice(M1.G.findIndex(g=>g.demo)).every(g=>g.demo),'les groupes démo après les groupes réels ('+M1.G.map(g=>g.nom+(g.demo?'·D':'')).join(' | ')+')');
ok(M1.secs.filter(s=>s.pil).length===M1.G.filter(g=>g.demo).length&&M1.secs.every(s=>s.lignes.every(l=>l.demo===l.pil)),'à l’écran : chaque groupe démo porte la pastille, chaque ligne démo aussi');
ok(/^(R )+APART TITRE( D)+$/.test(M1.dom),'à l’écran : les groupes réels, les comptes réels « à part », puis « Démo » et ses groupes ('+M1.dom+')');
ok(M1.G.some(g=>g.cle==='lk:gd'&&g.demo)&&M1.G.some(g=>g.cle==='lk:g1'&&!g.demo),'« Copy démo » et « Copy Apex » : deux groupes linkés à part');
// Les règles de la firme valent pour un compte démo qui la suit : la même heure de flat, la même règle news qu'un Apex réel.
const RG=await p.evaluate(()=>{const n=Date.now(),a=mtInfo('APX-9-C',n),b=mtInfo('APX-1-C',n),c=mtInfo('SIM-1-C',n);
  return {f:a.F&&a.F.id,fl:a.fl!=null&&a.fl===b.fl,nw:JSON.stringify(a.nw)===JSON.stringify(b.nw)&&!!a.nw,sim:!c.F&&c.fl==null,fnom:c.fnom}});
ok(RG.f==='apex'&&RG.fl&&RG.nw,'un compte démo aux règles d’Apex : l’heure de flat et la règle news d’Apex');
ok(RG.sim&&RG.fnom==='Compte libre','le compte libre (sans prop firm) : pas de règle de firme, « Compte libre »');
await p.evaluate(()=>mtGroupesTous('c',true));await pause(1500);await voir('#mt-c-comptes .mt-gr.demo');await pause(600);
// La salle replace ses blocs quand l'un grandit : aucun ne chevauche un autre.
const chev=await p.evaluate(()=>{const B=[...document.querySelectorAll('#mt .mt-b')].filter(b=>b.offsetParent).map(b=>({b:b.dataset.b,r:b.getBoundingClientRect()}));const out=[];
  B.forEach((x,i)=>B.slice(i+1).forEach(y=>{const w=Math.min(x.r.right,y.r.right)-Math.max(x.r.left,y.r.left),h=Math.min(x.r.bottom,y.r.bottom)-Math.max(x.r.top,y.r.top);if(w>2&&h>2)out.push(x.b+'/'+y.b)}));return out});
ok(!chev.length,'la salle : aucun bloc n’en chevauche un autre, groupes dépliés ('+chev.join(', ')+')');
const dehors=await p.evaluate(()=>{const out=[];['comptes','discipline'].forEach(b=>{const B=document.getElementById('mt-b-'+b);if(!B)return;const R=B.getBoundingClientRect();
  B.querySelectorAll('.mt-gr,.mt-cpt,.mt-st').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.left<R.left-1||r.right>R.right+1||r.top<R.top-1||r.bottom>R.bottom+1))out.push(b+' '+String(e.className).slice(0,24)+' '+Math.round(r.left)+'→'+Math.round(r.right))})});return out.slice(0,5)});
ok(!dehors.length,'chaque groupe et chaque compte reste dans son bloc ('+dehors.join(', ')+')');
await shot('mt-comptes');
// Le choix des comptes de la séance : le point gris et la pastille d'un compte démo.
await p.evaluate(()=>mtChoisir());await pause(300);
const CH=await p.evaluate(()=>[...document.querySelectorAll('#mt-c-comptes .mt-choix .mt-chip')].filter(b=>estDemo(getUserData().accounts[b.dataset.n])).map(b=>!!b.querySelector('.mt-ph.demo')&&!!b.querySelector('.dmo-pil')));
ok(CH.length===4&&CH.every(Boolean),'le choix des comptes : les quatre comptes démo actifs, point gris et pastille');
await p.evaluate(()=>mtChoisir());await pause(200);
// Ta discipline : la règle des deux comptes de « Copy démo » en une ligne ×2, le compte libre à part, à pastille.
const DI=await p.evaluate(()=>{const z=document.getElementById('mt-c-discipline');if(!z)return null;
  const grs=[...z.querySelectorAll('.mt-gr')].map(s=>({nom:(s.querySelector('.mt-gr-n b>span:not(.mt-gr-ln):not(.dmo-pil)')||{}).textContent,pil:!!s.querySelector('.mt-gr-n .dmo-pil'),x:[...s.querySelectorAll('.mt-it-x')].map(e=>e.textContent),
    it:[...s.querySelectorAll('.mt-it')].map(e=>(e.querySelector('.mt-it-t b')||{}).textContent+(e.querySelector('.mt-it-x')?' '+e.querySelector('.mt-it-x').textContent:''))}));
  const tt=[...z.querySelectorAll('.mt-dsc-gt')].map(s=>s.textContent.replace(/\s+/g,' ')+(s.querySelector('.dmo-pil')?'[D]':''));
  const stop=[...z.querySelectorAll('.mt-it')].filter(e=>/Stop posé à chaque entrée/.test(e.textContent)).map(e=>e.querySelector('.mt-it-x')?'×':'1');
  return {grs,tt,stop}});
ok(DI&&DI.grs.some(g=>g.nom==='Copy démo'&&g.pil&&g.x.includes('×2')),'Ta discipline : « Copy démo » à pastille, sa règle en une ligne ×2');
const gC=DI&&DI.grs.find(g=>g.nom==='Comptes démo');
ok(gC&&gC.pil&&gC.it.includes('Journal de la séance rempli')&&gC.it.includes('Stop posé à chaque entrée'),'… « Comptes démo » à pastille : les règles du compte libre et de l’Apex démo ('+(gC?gC.it.join(' · '):'—')+')');
ok(DI&&DI.stop.join()==='1,1'&&DI.tt.some(t=>/^Apex 50K #3/.test(t)&&!/\[D\]/.test(t)),'la même règle sur un compte réel (Apex 50K #3, à part) et un compte démo : une ligne de chaque côté, jamais réunies en « ×2 » ('+(DI?DI.stop.join(','):'—')+')');
await p.evaluate(()=>{mtGroupesTous('d',true);mtAller('discipline')});await pause(400);await voir('#mt-c-discipline .mt-gr.demo');
await shot('mt-discipline');
ok(!(await debord('#mt-c-comptes *, #mt-c-discipline *')).length,'le Mode Trading : rien ne déborde');

/* ══════════ 4. Le Mode Trading en Swing : une position sur un compte démo ══════════ */
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(1500);
await p.waitForFunction(()=>document.querySelectorAll('#mt-c-comptes .swt-p').length>=4,null,{timeout:8000}).catch(()=>{});
const SW=await p.evaluate(()=>{const A=getUserData().accounts,z=document.getElementById('mt-c-comptes');
  const P=[...z.querySelectorAll('.swt-p')].map(a=>({id:a.id,cps:[...a.querySelectorAll('.swt-cp')].map(c=>(c.querySelector('b')||c).textContent+(c.querySelector('.dmo-pil')?'[D]':''))}));
  const C=[...z.querySelectorAll('.swt-c')].map(c=>(c.querySelector('.mt-cpt-n b')||{}).textContent+(c.querySelector('.mt-cpt-n small .dmo-pil')?'[D]':''));
  return {P,C}});
const d2=SW.P.find(x=>x.id==='mt-swp-d2'),p1=SW.P.find(x=>x.id==='mt-swp-p1');
ok(d2&&d2.cps.length===1&&/\[D\]$/.test(d2.cps[0]),'Tes positions : la position sur Apex 50K · démo porte la pastille « Démo » ('+(d2?d2.cps.join(', '):'—')+')');
ok(p1&&p1.cps.every(c=>!/\[D\]/.test(c)),'… une position sur des comptes réels, aucune');
ok(SW.C.some(c=>/démo\[D\]$/.test(c)),'Tes comptes en swing : le compte démo à pastille ('+SW.C.join(' · ')+')');
await voir('#mt-swp-d2');await shot('mt-swing');
await p.evaluate(()=>{mtFermer();jdModeChoisir('swing',{sans:1});switchView('home')});await pause(900);

/* ══════════ 5. La feuille d'une position ══════════ */
await p.evaluate(()=>swPosOuvrir());await pause(500);
const F1=await p.evaluate(()=>{const z=document.querySelector('#sw-f .swf-cpt'),A=getUserData().accounts;
  const b=z.querySelector('[data-swf="voirdm"]');
  return {bt:b?b.getAttribute('aria-expanded')+' '+b.textContent.replace(/\s+/g,' ').trim():null,demoVus:[...z.querySelectorAll('.swf-c[data-swf="cpt"]')].filter(x=>estDemo(A[x.dataset.v])).length,
    on:SWF.o.comptes.length,grp:[...z.querySelectorAll('.swf-c.grp')].map(x=>x.querySelector('b').textContent)}});
ok(F1.bt&&/^false Tes comptes démo\s*\d+$/.test(F1.bt)&&F1.demoVus===0,'la feuille, depuis le cockpit : « Tes comptes démo » replié, aucun compte démo montré ('+F1.bt+')');
ok(F1.on===0&&!F1.grp.includes('Copy démo'),'… aucun compte coché d’office, « Copy démo » pas avec les groupes réels');
await p.evaluate(()=>document.querySelector('#sw-f [data-swf="voirdm"]').click());await pause(300);
const F2=await p.evaluate(()=>{const z=document.querySelector('#sw-f .swf-cpt'),A=getUserData().accounts;
  const D=[...z.querySelectorAll('.swf-c[data-swf="cpt"]')].filter(x=>estDemo(A[x.dataset.v]));
  return {n:D.length,pil:D.every(x=>!!x.querySelector('.dmo-pil')&&!x.querySelector('em')),on:D.filter(x=>x.classList.contains('on')).length,
    grp:[...z.querySelectorAll('.swf-c.grp.demo')].map(x=>x.querySelector('b').textContent),focus:document.activeElement&&document.activeElement.dataset.swf,
    exp:z.querySelector('[data-swf="voirdm"]').getAttribute('aria-expanded')}});
ok(F2.n>=3&&F2.pil&&F2.on===0&&F2.exp==='true','déplié : les comptes démo, chacun sa pastille, aucun coché');
ok(F2.grp.join()==='Copy démo'&&F2.focus==='voirdm','« Copy démo » avec eux ; le focus reste sur le bouton');
await voir('#sw-f [data-swf="voirdm"]');await shot('position-feuille');
if(mobile){const pt=await petits('#sw-f .swf-cpt .swf-c');ok(!pt.length,'au doigt : les comptes de la feuille font 40 px ('+pt.join(', ')+')')}
ok(!(await debord('#sw-f .sw-f-box, #sw-f .sw-f-box *')).length,'la feuille : rien ne déborde');
await p.keyboard.press('Escape');await pause(300);
// Depuis un compte démo : il arrive coché, sa section ouverte.
await p.evaluate(()=>swcPosition('APX-9-C'));await pause(500);
const F3=await p.evaluate(()=>{const z=document.querySelector('#sw-f .swf-cpt');return {on:SWF.o.comptes.join(),exp:(z.querySelector('[data-swf="voirdm"]')||{getAttribute:()=>'—'}).getAttribute('aria-expanded'),
  chip:!!z.querySelector('.swf-c.on[data-v="APX-9-C"] .dmo-pil')}});
ok(F3.on==='APX-9-C'&&F3.exp==='true'&&F3.chip,'depuis Apex 50K · démo : coché, la section démo ouverte');
await p.keyboard.press('Escape');await pause(300);
await p.evaluate(()=>swcPosition('APX-1-C'));await pause(500);
const F4=await p.evaluate(()=>{const z=document.querySelector('#sw-f .swf-cpt');return {on:SWF.o.comptes.join(),exp:z.querySelector('[data-swf="voirdm"]').getAttribute('aria-expanded')}});
ok(F4.on==='APX-1-C'&&F4.exp==='false','depuis un compte réel : lui seul coché, les comptes démo repliés');
// Ouvrir une position sur le compte démo : elle s'enregistre sur lui.
await p.keyboard.press('Escape');await pause(300);
await p.evaluate(()=>swcPosition('SIM-1-C'));await pause(400);
await p.evaluate(()=>{document.getElementById('swf-entree').value='24600';document.getElementById('swf-stop').value='24400';SWF.sale=true;swfEnregistrer()});await pause(500);
const F5=await p.evaluate(()=>{const P=swS().positions;const x=P[P.length-1];return x&&x.comptes.join()==='SIM-1-C'&&!x.ferme});
ok(F5,'une position ouverte sur le compte démo s’enregistre sur lui');
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1});switchView('home')});await pause(500);

/* ══════════ 6. La synchro Tradovate ══════════ */
// (la synchro n'est qu'au compte de Hichem, tvxAutorise : le membre de cette section est Hichem)
await p.evaluate(()=>{window.fbFns=null;currentUser={uid:'u-test',email:'hichemgff@gmail.com'};tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
  window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[{cle:'demo|77',env:'demo',id:77,nom:'APEX-77'},{cle:'demo|78',env:'demo',id:78,nom:'APEX-78'}]},location.origin)});
await pause(400);
const T0=await p.evaluate(()=>Object.keys(getUserData().accounts).filter(n=>getUserData().accounts[n].tvx).length);
ok(T0===0,'l’environnement « demo » de Tradovate ne relie rien tout seul (ni à un compte démo de Minotor)');
await p.evaluate(()=>openSettings());await pause(600);
await p.evaluate(()=>{const e=document.getElementById('tvx-pref');if(e)e.scrollIntoView({block:'center'})});await pause(300);
const T1=await p.evaluate(()=>{const s=document.querySelector('#tvx-pref select.jd-sel');if(!s)return null;
  const G=[...s.querySelectorAll('optgroup')].map(g=>({l:g.label,o:[...g.querySelectorAll('option')].map(o=>o.value+'='+o.textContent)}));
  return {G,env:(document.querySelector('#tvx-pref .tvx-vu span')||{}).textContent}});
const gD=T1&&T1.G.find(g=>g.l==='Comptes démo');
ok(gD&&T1.G[T1.G.length-1]===gD&&gD.o.some(o=>o==='SIM-1-C=Simulateur Tradovate · démo')&&gD.o.some(o=>o==='APX-9-C=Apex 50K · démo'),'la liste des comptes à relier : « Comptes démo » en dernier, le nom dit « démo » ('+(gD?gD.o.join(' | '):'—')+')');
ok(T1&&T1.G.filter(g=>g.l!=='Comptes démo').every(g=>g.o.every(o=>!/démo/.test(o))),'… aucun compte démo parmi les challenges et les financés');
ok(T1&&/^Tradovate démo/.test(T1.env||''),'le serveur de Tradovate se dit « Tradovate démo » (pas un compte démo de Minotor) ('+(T1&&T1.env)+')');
{const db=await p.evaluate(()=>{const z=document.getElementById('tvx-pref'),R=z.getBoundingClientRect(),out=[];
  z.querySelectorAll('*').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width&&(r.right>R.right+1.5||r.right>innerWidth+1.5))out.push((String(e.className).slice(0,24)||e.tagName)+' '+Math.round(r.left)+'→'+Math.round(r.right)+' > '+Math.round(R.right))});return out.slice(0,6)});
  ok(!db.length,'la synchro Tradovate tient dans Mon profil (la liste et « Ignorer » ne sortent pas du panneau)'+(db.length?' ('+db.join(', ')+')':''))}
// La liste maison : choisir le compte démo à la souris.
await p.click('#tvx-pref select.jd-sel');await pause(250);
const lib=await p.evaluate(()=>[...document.querySelectorAll('.jd-cf-pop button')].map(b=>b.textContent));
ok(lib.some(t=>/Simulateur Tradovate · démo/.test(t)),'la liste maison le dit aussi');
await p.locator('.jd-cf-pop button',{hasText:'Simulateur Tradovate · démo'}).first().click();await pause(500);
const T2=await p.evaluate(()=>{const a=getUserData().accounts['SIM-1-C'];const l=[...document.querySelectorAll('#tvx-pref .tvx-lie')].find(x=>/Simulateur/.test(x.textContent));
  return {tvx:a.tvx,pil:!!(l&&l.querySelector('b .dmo-pil')),env:l&&l.querySelector('.tvx-env')?l.querySelector('.tvx-env').textContent:''}});
ok(T2.tvx&&T2.tvx.env==='demo'&&T2.tvx.id===77,'un compte Tradovate se relie à un compte démo de Minotor');
ok(T2.pil&&T2.env==='Tradovate démo','la ligne du compte relié : sa pastille « Démo », le serveur de Tradovate à part');
await shot('tradovate');
ok(!(await sansTitle()).length,'Mon profil : aucun title');
await p.evaluate(()=>{try{closeSettings()}catch(e){}});await pause(300);
// Un trade du jour arrive dans son carnet, comme sur un compte réel.
await p.evaluate(()=>{const A=getUserData().accounts;A['SIM-1-C'].challenge.tv={frais:1.3,trades:[],fraisJour:{}};getUserData().tvFuseau='Europe/Paris';
  const auj=todayISO(),T=h=>Date.parse(auj+'T'+h+'Z');
  window.postMessage({source:'minotor-tvx-ext',type:'lot',lot:{id:'demo|77',env:'demo',cid:77,cnom:'APEX-77',at:1,rp:[],
    rows:[{id:'501-503',sym:'MNQZ6',q:1,pa:24600.25,pv:24610.25,vpp:2,tb:T('13:31:02'),ts:T('13:35:10'),td:auj}]}},location.origin)});
await pause(900);
const T3=await p.evaluate(()=>{const a=getUserData().accounts['SIM-1-C'],t=(a.challenge.tv.trades||[])[0];return t?t.id+':'+t.sens+':'+t.brut:''});
ok(T3==='501-503:L:20','le trade du jour arrive dans le carnet du compte démo ('+T3+')');

/* ══════════ 7. Qui n'a que des comptes démo ══════════ */
await p.evaluate(DM_SEUL);await pause(300);
await p.evaluate(()=>{const d=getUserData();d.eqProfil=Object.assign(eqProfilDefaut(d),{passe:true});ouvrirRituel()});await pause(600);
const SE=await p.evaluate(()=>{const z=document.querySelector('#eq-cj-s');eqRepVoir(true);
  const secs=[...document.querySelectorAll('#eq-cj-rep .eq-rep-ph')].map(s=>s.classList.contains('demo'));
  return {monde:EQ.ctx.monde,src:(EQ.auto.jour||{}).src,secs,sep:document.querySelectorAll('#eq .eq-sep-dm').length}});
ok(SE.monde==='demo'&&SE.src==='Tes séances démo','que des comptes démo : l’équation lit son entraînement (« '+SE.src+' »)');
ok(SE.secs.length===1&&SE.secs[0]&&SE.sep===0,'… une seule section, « Démo », sans rangée de séparation');
await shot('seul');
await p.evaluate(()=>eqFermer());await pause(300);

/* ══════════ 8. Rien de natif, aucun title, aucune erreur ══════════ */
ok(!natives.length,'aucune boîte native'+(natives.length?' : '+natives.join(' | '):''));
const tt=await sansTitle();ok(!tt.length,'aucun title ('+tt.join(', ')+')');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
