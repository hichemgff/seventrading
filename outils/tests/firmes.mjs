// Une prop firm, un nom (demande de l'utilisateur, 31 octobre 2026 : « toutes les dépenses Lucid, intègre-les dans Lucid Trading,
// car c'est la même prop firm mais il y a deux trucs différents, ça fausse les calculs » — la comptabilité montrait deux cartes,
// « Lucid Trading » et « Lucid », même logo). La firme canonique (jdFirmeCanon d'index.html, cpfPfCanon de cpf-pf.js) :
//   1. le contrôle sur toutes les firmes du comparateur : chaque nom et chaque clé redonne sa firme, aucune paire de firmes
//      distinctes ne se confond (seul l'homonyme connu « Funded Next » / « FundedNext » — la firme de CFD — a le même nom à plat),
//      les variantes qui doivent se réunir se réunissent, celles qui ne doivent pas restent à part ;
//   2. chaque section, sur une comptabilité où « Lucid », « lucid », « Lucid Trading » et « LUCID TRADING » se mêlent : une seule
//      firme « Lucid Trading » aux bons totaux — la comptabilité (cartes, journal, menu des firmes, recherche, CSV), le bilan, le
//      coffre-fort, les Statistiques (comptes et argent réel par prop firm), Réinvestir, Cycles, les Objectifs (une clé d'avant
//      comprise), l'Empire, l'admin, la Communauté, Mes comptes ; un nom inconnu reste à part ; rien n'est réécrit.
// node firmes.mjs 1440 900   (et 390 844)
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8659,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// ── 1. Le contrôle : toutes les firmes du comparateur ──
const C=await p.evaluate(()=>{
  const F=cpfFirmes(true), pb=[], cles={};
  F.forEach(f=>{
    const k=firmKey(f.id);
    if(cles[k])pb.push('clé en double '+k);cles[k]=f.id;
    const r=jdFirmeCanon(k);if(r.id!==f.id)pb.push('la clé '+k+' redonne '+(r.id||'rien'));
    const c=jdFirmeCanon(f.nom);
    if(f.id!=='fundednext-cfd'&&c.id!==f.id)pb.push(f.nom+' → '+(c.id||'rien'));
    if(c.id===f.id&&c.nom!==String(f.nom).trim())pb.push('le nom de '+f.id+' : '+c.nom);
    const u=jdFirmeCanon(String(f.nom).toUpperCase());if(f.id!=='fundednext-cfd'&&u.id!==f.id)pb.push(String(f.nom).toUpperCase()+' → '+(u.id||'rien'));
  });
  // Toutes les paires de firmes distinctes : leurs noms ne se confondent jamais (sauf l'homonyme connu).
  const conf=[];
  for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)if(jdFirmeCle(F[i].nom)===jdFirmeCle(F[j].nom))conf.push(F[i].nom+' = '+F[j].nom);
  const R=n=>jdFirmeCanon(n);
  const meme=[['Lucid','LUCID TRADING','Lucid Trading','lucid trading','Lucid Pro','Lucid Flex 50K'],['Apex','APEX','Apex Trader Funding','Apex 50K'],
    ['Topstep','TopstepX','Top Step'],['Trade Day','TradeDay'],['MyFundedFutures','My Funded Futures','MFFU','MFF'],
    ['Take Profit Trader','TPT','Take Profit','TakeProfitTrader'],['Funded Futures Network','FFN'],['Alpha Capital','Alpha Capital Group','ACG'],
    ['Alpha','Alpha Futures'],['Tradeify','Tradeify Select'],['Tradeify 247','Tradeify Crypto'],['The5ers Futures','THE5ERSFUTURES'],
    ['FundedNext CFD','FUNDEDNEXTCFD']];
  const memeKo=meme.filter(L=>new Set(L.map(n=>R(n).cle)).size!==1||!R(L[0]).id).map(L=>L.join('/')+' : '+L.map(n=>R(n).cle).join(','));
  const apart=[['Funded Next','Funded Futures Network','MyFundedFutures','Funded Futures Family','My Funded Perps'],['Alpha Futures','Alpha Capital'],
    ['Trade Day','Tradeify','Tradeify 247','Tradeify FX'],['Topstep','Top One Futures','Top One Trader'],['The5ers','The5ers Futures'],
    ['FTMO','FTMO Futures'],['E8 Markets','E8 Futures','E8 Perpetuals'],['Hola Prime','Hola Prime Futures'],['Blue Guardian','Blue Guardian Futures'],
    ['The Trading Pit','The Trading Pit Futures'],['For Traders','For Traders Crypto'],['AquaFunded','AquaFunded Futures'],['Funded Next','FundedNext CFD']];
  const apartKo=apart.filter(L=>new Set(L.map(n=>R(n).cle)).size!==L.length).map(L=>L.join('/')+' : '+L.map(n=>R(n).cle).join(','));
  // Un nom qui pourrait être plusieurs firmes n'est donné à aucune : « Top », « Funded », « Blue », « The Trading ».
  const vagues=['Top','Funded','Blue','The Trading','Ma Firme'].filter(n=>R(n).id).map(n=>n+' → '+R(n).id);
  return {n:F.length,pb,conf,memeKo,apartKo,vagues,lucid:R('Lucid'),lt:R('LUCID TRADING'),inconnu:R('  Ma Firme '),vide:R('')};
});
ok(C.n>=77&&!C.pb.length,'les '+C.n+' firmes du comparateur : chaque nom et chaque clé redonne sa firme, sous son nom officiel'+(C.pb.length?' — '+C.pb.join(' ; '):''));
ok(C.conf.length===1&&C.conf[0]==='Funded Next = FundedNext','aucune paire de firmes distinctes ne se confond, sauf l’homonyme connu « Funded Next » / « FundedNext » ('+C.conf.join(' ; ')+')');
ok(!C.memeKo.length,'les variantes d’une même firme se réunissent'+(C.memeKo.length?' — '+C.memeKo.join(' ; '):' (Lucid, Apex, Topstep, TradeDay, MFF, TPT, FFN, Alpha Capital…)'));
ok(!C.apartKo.length,'les firmes aux noms proches restent à part'+(C.apartKo.length?' — '+C.apartKo.join(' ; '):' (Funded Next / FFN / MFF, Alpha / Alpha Capital, TradeDay / Tradeify, The5ers…)'));
ok(!C.vagues.length,'un nom qui pourrait être plusieurs firmes n’est donné à aucune (Top, Funded, Blue, The Trading)'+(C.vagues.length?' — '+C.vagues.join(' ; '):''));
ok(C.lucid.cle==='LUCID'&&C.lucid.nom==='Lucid Trading'&&C.lt.cle==='LUCID'&&C.lt.nom==='Lucid Trading','« Lucid » et « LUCID TRADING » : la clé LUCID, le nom « Lucid Trading »');
ok(C.inconnu.cle==='MAFIRME'&&C.inconnu.nom==='Ma Firme'&&!C.inconnu.id&&C.vide.cle==='','un nom inconnu garde sa clé à plat et son orthographe ; rien = rien');

// ── 2. Les sections, sur une comptabilité où les deux noms se mêlent ──
await p.evaluate(()=>{
  const a=todayISO(), d=n=>{const x=new Date(a+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  const A={}, ch=(k,f,st,j,x)=>{A[k]=Object.assign({propFirm:f,size:50000,phase:'challenge',state:st,createdAt:d(j)+'T09:00:00Z',
    challenge:{target:3000,days:[{date:d(j+1),pl:250,status:'positive',notes:'',validated:true}]},funded:{target:250,days:[]}},x||{})};
  ch('LUC-1-C','Lucid','passed',-80,{passedAt:d(-60)});
  A['LUC-1-F']={propFirm:'Lucid',size:50000,phase:'funded',state:'active',sourceChallengeName:'LUC-1-C',createdAt:d(-59)+'T09:00:00Z',
    challenge:{target:3000,days:[]},funded:{target:250,days:[{date:d(-50),pl:900,status:'positive',notes:'',validated:true}]}};
  ch('LTR-1-C','Lucid Trading','active',-20);
  ch('LTR-2-C','LUCID TRADING','blown',-30,{blownAt:d(-10),blownReason:'test'});
  ch('APX-1-C','Apex','active',-40);ch('APX-2-C','Apex Trader Funding','active',-35);
  ch('TFY-1-C','Tradeify','active',-25);ch('T247-1-C','Tradeify 247','active',-25);
  ch('T5-1-C','The5ers','active',-25);ch('T5F-1-C','The5ers Futures','active',-25);
  ch('TOP-1-C','Top','active',-25);ch('TSX-1-C','TopstepX','active',-25);
  ch('MF-1-C','Ma Firme','active',-25);ch('MF-2-C','MA FIRME','active',-25);
  const E=[], P=[], e=(f,prix,j,c)=>E.push({id:'e'+E.length,date:d(j),propfirm:f,account:'',price:prix,validated:false,paidOut:false,comment:c||('Achat '+f+' 50K')});
  // Ce que montrait la capture : Lucid Trading $557 dépensés et $4,434 reçus (2 payouts) ; Lucid $3,323 et $450 (1 payout).
  e('Lucid Trading',257,-20);e('LUCID TRADING',300,-30);
  e('Lucid',1500,-80);e('Lucid',1000,-70);e('lucid',823,-65);
  P.push({id:'p0',date:d(-40),propfirm:'Lucid Trading',account:'',amount:2000,comment:''},{id:'p1',date:d(-15),propfirm:'LUCID TRADING',account:'',amount:2434,comment:''},
    {id:'p2',date:d(-45),propfirm:'Lucid',account:'',amount:450,comment:''},{id:'p3',date:d(-12),propfirm:'Apex',account:'',amount:1000,comment:''});
  e('Apex',150,-40);e('Apex Trader Funding',200,-35);
  e('Tradeify',100,-25);e('Tradeify 247',60,-25);e('The5ers',90,-25);e('The5ers Futures',69,-25);
  e('Funded Next',120,-24);e('Funded Futures Network',110,-24);e('MyFundedFutures',130,-24);e('MFFU',70,-24);
  e('Alpha Futures',99,-23);e('Alpha Capital',77,-23);e('Trade Day',85,-22);e('TradeDay',15,-22);
  e('Top',33,-21);e('TopstepX',44,-21);e('Top Step',55,-21);e('Ma Firme',10,-20);e('MA FIRME',20,-20);
  userDataCache=ensureRiskShape(ensureAccountingShape({onboarded:true,rules:{challenge:[],funded:[]},accounting:{months:[],expenses:E,payouts:P},accounts:A,
    goals:[{id:'g1',period:'month',periodKey:a.slice(0,7),label:'Dépenses TPT',source:'spent',firm:'TAKEPROFITTRADER',size:0,dir:'down',target:500,current:0,log:{}}]}));
  // une gamme personnelle « LUCID TRADING » à côté du « Lucid » du catalogue d'origine (Cycles)
  const cat=ensureSimShape(userDataCache).catalogue;
  cat.PERSOLT={nom:'LUCID TRADING',gamme:'Ma gamme',recurrent:false,remise:0,tva:0,note:'',offres:[{id:'o1',taille:50000,prix:99,prix5:0,reset:0}],cpf:false};
  window.saveUserData=async function(x){userDataCache=x};
  window._avant=JSON.stringify({e:E.map(x=>x.propfirm),p:P.map(x=>x.propfirm),a:Object.keys(A).map(k=>A[k].propFirm),g:'TAKEPROFITTRADER'});
  document.getElementById('login-overlay').style.display='none';
  document.getElementById('boot-overlay').style.display='none';
});

// La comptabilité : une carte « Lucid Trading », aux totaux des deux noms réunis.
await p.evaluate(()=>{CP.g.per='tout';CP.vue='g';switchView('compta-global')});await p.waitForTimeout(1200);
const Cp=await p.evaluate(()=>{
  const d=getUserData(), S=cpStats(d.accounting.expenses,d.accounting.payouts.filter(r=>!cpAttente(r)));
  const L=S.liste.map(f=>f.nom+':'+f.spent+'/'+f.payout+'/'+f.nPay);
  const cartes=[...document.querySelectorAll('#cp-g .cp-f')].map(c=>({n:c.querySelector('.cp-f-nm b').textContent,m:c.querySelector('.cp-f-m').textContent.replace(/\s+/g,' '),v:c.querySelector('.cp-f-n').getAttribute('data-cpv')}));
  return {L,n:S.liste.length,cartes,deux:cartes.filter(c=>/lucid/i.test(c.n)).length};
});
const lu=Cp.L.filter(x=>/lucid/i.test(x));
ok(lu.length===1&&lu[0]==='Lucid Trading:3880/4884/3','la comptabilité : une seule firme « Lucid Trading », $3,880 dépensés, $4,884 reçus, 3 payouts ('+lu.join(' · ')+')');
ok(Cp.deux===1&&Cp.cartes[0]&&Cp.cartes[0].n==='Lucid Trading'&&/\$3,880 dépensés/.test(Cp.cartes[0].m)&&/\$4,884 reçus/.test(Cp.cartes[0].m)&&Math.round(+Cp.cartes[0].v)===1004,
  'Par prop firm : la carte « Lucid Trading » (+$1,004), plus de carte « Lucid » ('+(Cp.cartes[0]?Cp.cartes[0].n+' · '+Cp.cartes[0].m:'—')+')');
const att=['Lucid Trading:3880/4884/3','Apex Trader Funding:350/1000/1','TradeDay:100/0/0','Topstep:99/0/0','Tradeify:100/0/0','Tradeify 247:60/0/0',
  'The5ers:90/0/0','The5ers Futures:69/0/0','Funded Next:120/0/0','Funded Futures Network:110/0/0','My Funded Futures:200/0/0',
  'Alpha Futures:99/0/0','Alpha Capital Group:77/0/0','Top:33/0/0','Ma Firme:30/0/0'];
ok(Cp.n===att.length&&att.every(x=>Cp.L.indexOf(x)>=0),'les autres firmes : Apex et Apex Trader Funding réunies, TradeDay et Topstep aussi ; Tradeify / Tradeify 247, The5ers / The5ers Futures, Funded Next / FFN / MFF, Alpha / Alpha Capital à part ; « Top » et « Ma Firme » à part ('+Cp.L.join(' · ')+')');

// Le journal de la firme : ses lignes sous ses deux noms, le menu des firmes, la recherche, le CSV.
await p.evaluate(()=>{const b=[...document.querySelectorAll('#cp-g .cp-f')].find(c=>c.querySelector('.cp-f-nm b').textContent==='Lucid Trading');b.click()});await p.waitForTimeout(800);
const J=await p.evaluate(()=>{
  const dep=[...document.querySelectorAll('#cp-j-g .cpj-r.exp')].length, fb=(document.querySelector('#cp-j-g .cpj-fb')||{}).textContent||'', firme=CP.g.firme;
  CP.g.ong='pay';cpJournal('g');const pay=[...document.querySelectorAll('#cp-j-g .cpj-r.pay')].length;
  const tit=[...document.querySelectorAll('#cp-j-g .cpj-r.pay .cpj-t b')].map(b=>b.textContent);
  CP.g.ong='dep';CP.g.firme='';CP.g.q='lucid trading';cpJournal('g');const q=[...document.querySelectorAll('#cp-j-g .cpj-r.exp')].length;
  CP.g.q='';cpJournal('g');
  return {dep,pay,fb,firme,tit,q};
});
ok(J.firme==='LUCID'&&J.dep>=1&&/Lucid Trading/.test(J.fb),'un clic sur la carte : le journal de « Lucid Trading » ('+J.fb.trim()+')');
ok(J.pay===3&&J.tit.every(t=>t==='Payout · Lucid Trading'),'ses 3 payouts, sous ses deux noms, se lisent « Payout · Lucid Trading » ('+J.tit.join(' · ')+')');
ok(J.q===5,'chercher « lucid trading » trouve aussi les lignes notées « Lucid » ('+J.q+' dépenses, dont lots)');
await p.click('#cp-j-g .cpj-fb');await p.waitForTimeout(300);
const M=await p.evaluate(()=>{const L=[...document.querySelectorAll('#cp-stm.cpj-fm button[role=menuitem]')].map(b=>(b.querySelector('.cpj-fm-n')||b).textContent.trim()+'|'+((b.querySelector('small')||{}).textContent||''));
  const m=document.getElementById('cp-stm');if(m){if(m._fini)m._fini();else m.remove()}return L});
ok(M.filter(x=>/lucid/i.test(x)).length===1&&M.indexOf('Lucid Trading|8')>=0,'le menu des firmes : « Lucid Trading » une fois, ses 8 lignes ('+M.filter(x=>/lucid/i.test(x)).join(' · ')+')');
const csv=await p.evaluate(()=>{let t='';const B=window.Blob;
  window.Blob=function(parts,opt){t=parts.join('');return new B(parts,opt)};
  try{CP.g.firme='LUCID';CP.g.ong='dep';cpCsv('g')}catch(e){}window.Blob=B;CP.g.firme='';
  return t.replace(/^﻿/,'').split(/\r\n/).slice(1).map(l=>l.split(';')[1])});
ok(csv.length===5&&csv.every(x=>x==='Lucid Trading'),'le CSV de la firme : ses 5 dépenses, la colonne « Prop firm » au nom officiel ('+csv.join(' · ')+')');

// Le bilan : une ligne « Lucid Trading » dans « Par prop firm ».
const Bi=await p.evaluate(()=>{CPB.per='tout';const D=cpbDonnees();const l=D.S.liste.filter(f=>/lucid/i.test(f.nom)).map(f=>f.nom+':'+f.spent+'/'+f.payout);
  const h=cpbDocHTML();const div=document.createElement('div');div.innerHTML=h;
  const rows=[...div.querySelectorAll('.cpb-f span')].map(s=>s.textContent).filter(t=>/lucid/i.test(t));
  return {l,rows,detail:[...div.querySelectorAll('td')].filter(td=>/^Lucid$/.test(td.textContent)).length}});
ok(Bi.l.length===1&&Bi.l[0]==='Lucid Trading:3880/4884'&&Bi.rows.length===1&&Bi.rows[0]==='Lucid Trading'&&Bi.detail===0,'le bilan : « Lucid Trading » une fois, aux mêmes totaux ; le détail des lignes dit aussi « Lucid Trading » ('+Bi.l.join()+')');

// Le coffre-fort : un compartiment « Lucid Trading », ses 3 payouts et ses dépenses.
await p.evaluate(()=>switchView('payout'));await p.waitForTimeout(1000);
const V=await p.evaluate(()=>{const D=vtDonnees(getUserData());const f=D.firmes.filter(x=>/lucid/i.test(a2FirmeTxt(x.f)));
  return {n:D.firmes.length,l:f.map(x=>a2FirmeTxt(x.f)+':'+x.n+'/'+x.s+'/'+x.dep),dom:[...document.querySelectorAll('#vt-host .vt-cl-f .vt-cl-n b')].map(b=>b.textContent)}});
ok(V.n===2&&V.l.length===1&&V.l[0]==='Lucid Trading:3/4884/3880','le coffre-fort : un compartiment « Lucid Trading » (3 payouts, $4,884 ; $3,880 dépensés) ('+V.l.join()+')');
ok(V.dom.filter(t=>/lucid/i.test(t)).length===1&&V.dom.indexOf('Lucid Trading')>=0,'à l’écran : '+V.dom.join(' · '));

// Les Statistiques : les comptes et l'argent réel par prop firm.
await p.evaluate(()=>{window._st2T=null;ST2.per='tout';ST2.det={};switchView('stats')});await p.waitForTimeout(1800);
const St=await p.evaluate(()=>{const D=window._st2D;if(!D||!D.F)return null;
  const f=D.F.firmes.filter(x=>x.cle==='LUCID'||/lucid/i.test(String(x.nom))), A=typeof st2Arg==='function'?st2Arg(D):null;
  return {f:f.map(x=>x.cle+':'+x.n+':'+a2FirmeTxt(x.nom)),arg:A?A.firmes.filter(x=>/lucid/i.test(x.nom)).map(x=>x.nom+':'+x.pay+'-'+x.dep+':'+x.nD):null,
    apex:D.F.firmes.filter(x=>x.cle==='APEX').map(x=>x.n).join()}});
ok(St&&St.f.length===1&&St.f[0]==='LUCID:4:Lucid Trading'&&St.apex==='2','Statistiques, par prop firm : « Lucid Trading », ses 4 comptes sous leurs deux noms ; Apex et Apex Trader Funding ensemble ('+(St&&St.f.join())+')');
ok(St&&St.arg&&St.arg.length===1&&St.arg[0]==='Lucid Trading:4884-3880:5','l’argent réel par prop firm : « Lucid Trading », $4,884 reçus, $3,880 dépensés, 5 dépenses ('+(St&&St.arg&&St.arg.join())+')');

// Réinvestir : une firme, ses comptes, ses dépenses et ses payouts.
const Rv=await p.evaluate(()=>{const d=getUserData(), X=rvHisto(d,rvFirmes(d)), h=X.H.lucid;
  return {ids:Object.keys(X.H).filter(k=>/lucid/i.test(k)||/lucid/i.test(X.H[k].nom)),h:h?{nom:h.nom,dep:h.dep,recu:h.recu,nPay:h.nPay,ch:h.ch,fin:h.fin}:null}});
ok(Rv.ids.length===1&&Rv.h&&Rv.h.nom==='Lucid Trading'&&Rv.h.dep===3880&&Rv.h.recu===4884&&Rv.h.nPay===3&&Rv.h.ch===3&&Rv.h.fin===1,
  'Réinvestir : « Lucid Trading », 3 challenges et 1 financé, $3,880 dépensés, $4,884 reçus ('+JSON.stringify(Rv.h)+')');

// Cycles : une carte par firme, ce que tu y détiens.
const Cy=await p.evaluate(()=>{const G=simGroupes(ensureSimShape(getUserData()).catalogue).filter(g=>/lucid/i.test(g.nom));
  const P=simParc().de('LUCID TRADING')||{};return {g:G.map(g=>g.nom+':'+g.gammes.length),perso:G.some(g=>g.gammes.some(x=>x.k==='PERSOLT')),total:P.total,actifs:P.actifs}});
ok(Cy.g.length===1&&/^Lucid Trading:/.test(Cy.g[0])&&Cy.perso&&Cy.total===4,'Cycles : une carte « Lucid Trading » (la gamme personnelle « LUCID TRADING » comprise), ses 4 comptes ('+Cy.g.join()+')');

// Les Objectifs : une firme dans la liste, la clé d'un objectif d'avant relue, rien de réécrit.
await p.evaluate(()=>switchView('goals'));await p.waitForTimeout(900);
const Ob=await p.evaluate(()=>{const L=goalFirms().filter(f=>/lucid/i.test(f.name)||f.key==='LUCID');
  const g=getUserData().goals[0];
  return {L:L.map(f=>f.key+':'+f.name),tpt:goalMatch(g,'TPT',0)&&goalMatch(g,'Take Profit Trader',0),
    apex:goalMatch({firm:'APEX'},'Apex Trader Funding',0),t247:goalMatch({firm:'TRADEIFY'},'Tradeify 247',0),t5:goalMatch({firm:'THE5ERS'},'The5ers Futures',0),
    luc:goalMatch({firm:'LUCID'},'LUCID TRADING',0),cle:g.firm,nom:objFirmeNom(g.firm),inc:goalMatch({firm:'MAFIRME'},'MA FIRME',0)&&!goalMatch({firm:'MAFIRME'},'Top',0)}});
ok(Ob.L.length===1&&Ob.L[0]==='LUCID:Lucid Trading','les Objectifs : une seule « Lucid Trading » à choisir ('+Ob.L.join()+')');
ok(Ob.tpt&&Ob.apex&&Ob.luc&&!Ob.t247&&!Ob.t5&&Ob.inc,'un objectif d’avant (« TAKEPROFITTRADER », « APEX ») compte toujours sa firme sous tous ses noms ; Tradeify 247 n’est pas Tradeify, ni The5ers Futures The5ers');
ok(Ob.cle==='TAKEPROFITTRADER'&&Ob.nom==='Take Profit Trader','sa clé n’est pas réécrite, son nom se lit « Take Profit Trader »');

// L'Empire : une terre.
const Em=await p.evaluate(()=>{const M=mapxDonnees(), T=Object.keys(M.terrs).filter(k=>/lucid/i.test(k)||/lucid/i.test(M.terrs[k].nom));
  return T.map(k=>k+':'+M.terrs[k].nom+':'+M.terrs[k].comptes.length)});
ok(Em.length===1&&Em[0]==='LUCID:Lucid Trading:4','l’Empire : une terre « Lucid Trading », ses 4 comptes ('+Em.join()+')');

// L'admin, la Communauté, Mes comptes, le calendrier.
const Ad=await p.evaluate(()=>({l:[admFirme('Lucid').id,admFirme('LUCID TRADING').id,admFirme('Lucid Trading').nom].join(),
  t5:admFirme('The5ers').id+'/'+admFirme('The5ers Futures').id,t247:admFirme('Tradeify 247').id,ftmo:admFirme('FTMO Futures').id,fn:admFirme('FN').id,x:admFirme('Ma Firme').id}));
ok(Ad.l==='lucid,lucid,Lucid Trading'&&Ad.t5==='the5ers/the5ers-futures'&&Ad.t247==='tradeify-247'&&Ad.ftmo==='ftmo-futures'&&Ad.fn==='fundednext'&&Ad.x==='x-mafirme',
  'l’admin (statistiques des firmes) : Lucid une fois ; The5ers, Tradeify 247 et FTMO Futures ne tombent plus chez une autre firme ('+JSON.stringify(Ad)+')');
const Co=await p.evaluate(()=>({f:spFirmesMoi(),cm:cmFirmeCle('Lucid')===cmFirmeCle('LUCID TRADING'),ex:exFirmeCle('lucid')===exFirmeCle('Lucid Trading'),
  cpt:cptCompteTexte({nom:'LUC-1-C',n:'LUC-1-C',firme:'Lucid',size:50000}).indexOf('lucid trading')>=0}));
ok(Co.f.filter(n=>/lucid/i.test(n)).length===1&&Co.f.indexOf('Lucid Trading')>=0&&Co.cm&&Co.ex,'la Communauté : « Lucid Trading » une fois dans les firmes du profil, les payouts certifiés et Explorer ('+Co.f.join(' · ')+')');
ok(Co.cpt,'Mes comptes : chercher « lucid trading » trouve un compte noté « Lucid »');

// Rien n'est réécrit dans les données du membre.
const apres=await p.evaluate(()=>{const d=getUserData();return JSON.stringify({e:d.accounting.expenses.map(x=>x.propfirm),p:d.accounting.payouts.map(x=>x.propfirm),
  a:Object.keys(d.accounts).map(k=>d.accounts[k].propFirm),g:d.goals[0].firm})===window._avant});
ok(apres,'les noms écrits par le membre restent tels quels (dépenses, payouts, comptes, la clé de l’objectif)');

ok(!natives.length,'aucune fenêtre native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await p.screenshot({path:S+'shots/firmes_'+W+'.png'});
await fin();
