// Les comptes démo, côté Communauté, Empire et monde (outils/demo/dm-social.js, 18 octobre 2026) : tout y reste réel. Choix de
// l'utilisateur : « il ne faut pas donner le moyen de partager ses séances ni rien ».
// La preuve : le trader de démonstration (swdemo + swdemo2) et ses comptes démo (demodemo, plus un Bulenox démo validé, plus
// ancien que tout le réel, avec des trades et une position aujourd'hui) — tout ce que lisent la Communauté, l'Empire et le monde
// est calculé deux fois, sur ses données entières (A) et sur ses données dont on a retiré tout ce qui est démo (B) : A = B. Et
// sans la marque « démo », A ≠ B (les comptes démo sont bien dans les fenêtres lues : le filtre fait la différence).
//   1. Le moteur : socJours, socStats, socTradesPartages (partage/{uid}, Comparer, la story), sfJoursMoi, sfTradesMoi,
//      sfSeanceMoi, spFirmesMoi, spDepuisMoi, svTrades, cmGJours, cmSeanceJours, cmChalListe, les stories, swmListe et
//      swmPayload (d3 : sa part réelle seulement), empDonnees, mapxDonnees, mapxAge, mdFaits (personnages, montures),
//      mdmContexte et les Travaux (Scalping et Swing), wowSerieVerte.
//   2. À l'écran, A = B au mot près : le Fil (le pupitre, les stories, ta semaine, les raccourcis), Comparer, le Classement, ton
//      profil, le Fil en Swing, l'Empire (Scalping et Swing) ; les documents publiés (public/moi, partage/moi) ; le compositeur
//      (la séance et ses comptes, « Challenge validé ») ; publier une séance et une position.
//   3. Les portes venues d'ailleurs : le rapport de la semaine des Statistiques (réel ; refusé en vue « Démo »), le certificat
//      d'un challenge démo (« Publier dans la communauté » refusé), cmChalChoisir.
//   4. Un membre qui n'a que des comptes démo : rien ne part, l'Empire est neuf, aucun succès ; le compositeur et les raccourcis
//      disent que la démo ne se partage pas (en Scalping et en Swing) ; sans ses comptes démo, les mots d'avant.
//   Rien de natif, aucun title, rien qui déborde, aucune erreur.
//   node demosocial.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import {DM_PLUS,DM_SEUL} from './demodemo.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8871+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const shot=(n,full)=>p.screenshot({path:S+'shots/dmsoc_'+n+'_'+W+'.png',fullPage:!!full});
const pause=ms=>p.waitForTimeout(ms);
const DEMO=/· démo|Simulateur Tradovate/;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const court=v=>{const s=JSON.stringify(v);return s.length>160?s.slice(0,160)+'…':s};

await p.emulateMedia({reducedMotion:'reduce'});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await communaute(p,{});
await p.evaluate(()=>{const d=getUserData();d.accounts['TPT-1-F'].displayName='TPT 50K'});
await p.evaluate(DM_PLUS);
// Un compte démo de plus, que le réel n'a pas : Bulenox (une firme où il n'a aucun compte réel), ouvert en 2025 (avant tout le
// réel), validé en démo ; une séance perdante et ses trades aujourd'hui (le jour où le réel est vert), d'autres trades le
// 14 octobre ; une position démo ouverte aujourd'hui, sans stop ni thèse (les Travaux du swing la verraient).
await p.evaluate(()=>{
  const d=getUserData(), auj=todayISO();
  const tr=(date,i,t0,t1,sens,ent,sor,qty)=>({id:'blx'+date.replace(/-/g,'')+'-'+i,sym:'MNQZ6',qty,sens,ent,sor,brut:Math.round((sens==='L'?sor-ent:ent-sor)*2*qty*100)/100,date,t0,t1,sec:300,o:'x'});
  const blx={propFirm:'Bulenox',size:50000,phase:'challenge',state:'passed',passedAt:'2026-10-14',demo:true,createdAt:'2025-03-03',drawdown:2500,ddType:'eod',dailyLoss:1100,
    displayName:'Bulenox 50K · démo',mode:'deux',
    challenge:{target:3000,days:[{date:'2026-10-14',pl:3400,status:'positive',notes:'',sessions:[],score:8},{date:auj,pl:-1200,status:'negative',notes:'',sessions:[],score:2}],
      tv:{frais:1.3,trades:[tr('2026-10-14',1,'15:35:00','15:44:00','L',24800,24900,3),tr('2026-10-14',2,'16:02:00','16:09:00','S',24950,24890,2),
        tr(auj,1,'15:31:00','15:36:00','L',25300,25120,3),tr(auj,2,'15:50:00','15:58:00','S',25100,25210,2)]}},funded:{target:250,days:[]}};
  // En tête de la liste des comptes : sans le filtre, sa firme passerait avant les autres dans le profil.
  d.accounts=Object.assign({'BLX-9-C':blx},d.accounts);
  d.swing.positions.push({id:'d4',sym:'MNQ',sens:'long',qty:2,comptes:['BLX-9-C'],entree:25300,date:auj,heure:'15:31',stops:[]});
  swcSync(d);
  window._st2T=null;
  // A : tout ; B : sans rien de démo (ses comptes, leurs positions, le groupe « Copy démo », la part démo de d3).
  window.__A=d;
  window.__sansDemo=src=>{
    const c=JSON.parse(JSON.stringify(src)), demos=Object.keys(c.accounts).filter(k=>estDemo(c.accounts[k]));
    demos.forEach(k=>delete c.accounts[k]);
    c.liens=(c.liens||[]).map(l=>Object.assign({},l,{comptes:(l.comptes||[]).filter(k=>demos.indexOf(k)<0)})).filter(l=>l.comptes.length>=2);
    c.swing.positions=c.swing.positions.filter(q=>{const t=q.comptes||[];return !t.length||t.some(k=>demos.indexOf(k)<0)})
      .map(q=>Object.assign({},q,{comptes:(q.comptes||[]).filter(k=>demos.indexOf(k)<0)}));
    swcSync(c);
    return c;
  };
  // A sans la marque : les mêmes comptes, comme s'ils étaient réels (la différence vient bien du filtre).
  window.__sansMarque=src=>{const c=JSON.parse(JSON.stringify(src));Object.keys(c.accounts).forEach(k=>{delete c.accounts[k].demo});return c};
  window.__B=window.__sansDemo(d);
  window.__X=window.__sansMarque(d);
  window.__avec=q=>{if(q)userDataCache=window['__'+q];window._st2T=null};
  // Le mode (Scalping ou Swing) vit dans les données : A, B et X le partagent.
  window.__mode=m=>{userDataCache=window.__A;jdModeChoisir(m,{sans:1});['__B','__X'].forEach(k=>{window[k].mode=window.__A.mode;window[k].modes=(window.__A.modes||[]).slice()})};
  // Ce que lisent la Communauté, l'Empire et le monde.
  window.__snap=()=>{
    window._st2T=null;
    const d=getUserData(), moiJ=sfJoursMoi(), tm={};
    // Les jours où un compte (démo ou non) a des trades : sfTradesMoi de chacun.
    const tous={};Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>(((a[ph]||{}).tv||{}).trades||[]).forEach(t=>{if(t.date)tous[t.date]=1})));
    Object.keys(window.__A.accounts).forEach(k=>{const a=window.__A.accounts[k];['challenge','funded'].forEach(ph=>(((a[ph]||{}).tv||{}).trades||[]).forEach(t=>{if(t.date)tous[t.date]=1}))});
    Object.keys(tous).sort().forEach(iso=>{tm[iso]=sfTradesMoi(iso).map(t=>t.t0+'|'+t.cpt+'|'+t.net)});
    const sp=spDonnees('moi');
    sfConstruireStories();
    const E=empDonnees(), M=mapxDonnees(), F=mdFaits(d), ctx=mdmContexte(d);
    const pa=swmPayload('d3');
    return {
      J:socJours(d),Jsw:socJours(d,{sansSwing:true}),St:socStats(d),P:socPartageDe(d),T:socTradesPartages(d),
      moiJ,tm,seance:moiJ.slice(0,4).map(iso=>{const s=sfSeanceMoi(iso);return {iso,net:s.net,n:s.n,cpt:s.cpt,prs:s.prs}}),
      firmes:spFirmesMoi(),depuis:spDepuisMoi(),sp:{firmes:sp.firmes,jours:sp.jours,pay:sp.pay,depuis:sp.depuis},
      sv:svTrades('moi','2000-01-01').map(t=>t.iso+'|'+t.cpt+'|'+t.net),
      gj:cmGJours().map(x=>x.iso+':'+x.cpts.map(c=>c.k+'×'+c.n).join(',')),sj:cmSeanceJours().map(x=>x.iso+':'+x.cpts.map(c=>c.k).join(',')),
      chal:cmChalListe().map(c=>c.id),stories:sf.stories.filter(s=>s.moi).map(s=>({iso:s.iso,net:s.slides[0].net,n:s.slides[0].n})),
      swm:swmListe().map(x=>x.id+':'+x.comptes.join('+')+':'+x.net),pa,
      emp:{C:E.C.map(c=>c.n+':'+c.k+':'+c.s),pay:E.pay,dep:E.dep,age:E.age&&E.age.titre,F:E.F,niv:E.niv,or:E.or,skins:(E.skins||[]).filter(s=>s.ok).map(s=>s.id),
        mis:(E.mis||[]).map(q=>q.d.id+':'+JSON.stringify(q.e)),seances:E.S&&E.S.seances},
      mapx:{liste:M.liste.map(c=>c.cle+':'+c.etat+':'+c.terr),terrs:Object.keys(M.terrs).map(k=>k+':'+M.terrs[k].comptes.length+':'+M.terrs[k].payouts.length+':'+M.terrs[k].depenses.length),
        evts:M.evts.map(e=>e.date+'|'+e.k+'|'+e.txt),debut:M.debut},
      age:mapxAge().titre,F,ctx:{seances:ctx.seances,crame:ctx.crame},
      montures:typeof MDVH_CAT==='object'?Object.keys(MDVH_CAT).filter(k=>{try{return MDVH_CAT[k].ok?!!MDVH_CAT[k].ok(F):true}catch(_){return false}}):[],
      wow:wowSerieVerte(d)
    };
  };
  window.__snapSw=()=>{
    window._st2T=null;
    const E=empDonnees();
    return {sw:!!E.sw,C:E.C.map(c=>c.n),pos:(E.pos||[]).map(x=>x.id+':'+x.comptes.join('+')+':'+x.net),bilan:E.bilan,age:E.age&&E.age.titre,vide:E.vide,
      mis:(typeof mdmListe==='function'?mdmListe({mis:mdmEtat()}):[]).map(q=>q.d.id+':'+JSON.stringify(q.e)),
      M:E.M?{liste:E.M.liste.map(c=>c.cle),evts:E.M.evts.length}:null,sem:swmSemaineHTML(),rac:swmRacHTML()};
  };
});

/* ══════════ 1. Le moteur : A (avec la démo) = B (sans rien de démo) ══════════ */
const snap=async q=>{await p.evaluate(q=>window.__avec(q),q);return p.evaluate(()=>window.__snap())};
const SB=await snap('B'), SA=await snap('A'), SB2=await snap('B'), SX=await snap('X');
await p.evaluate(()=>window.__avec('A'));
ok(eq(SB,SB2),'le relevé du réel est stable (deux lectures de B identiques)');
const CLES={J:'socJours (le profil publié : P&L et payouts par jour)',Jsw:'socJours sans le swing (« Ta semaine »)',St:'socStats (validés, financés, taux, jours)',
  P:'socPartageDe (partage/{uid} : Comparer et la story)',T:'socTradesPartages',moiJ:'sfJoursMoi (« Ta séance », le compositeur)',tm:'sfTradesMoi, jour par jour',
  seance:'sfSeanceMoi (la séance publiée, ses records)',firmes:'spFirmesMoi (tes prop firms)',depuis:'spDepuisMoi (« Trade depuis »)',sp:'spDonnees (ton profil)',
  sv:'svTrades (« Trader vérifié », Côte à côte)',gj:'cmGJours (la séance et son graphique, compte par compte)',sj:'cmSeanceJours (le compositeur)',
  chal:'cmChalListe (« Challenge validé »)',stories:'les stories (« Ta séance »)',swm:'swmListe (tes positions à partager)',pa:'swmPayload de d3 (sa part réelle)',
  emp:'empDonnees (édifices, payouts, conquête, niveau, or, personnages, Travaux)',mapx:'mapxDonnees (édifices, terres, chronique : l’Empire et le monde)',
  age:'mapxAge (l’âge de l’empire)',F:'mdFaits (personnages, montures, niveau)',ctx:'mdmContexte (les Travaux)',montures:'les montures débloquées',wow:'wowSerieVerte (les succès)'};
Object.keys(CLES).forEach(k=>ok(eq(SA[k],SB[k]),CLES[k]+' : le réel identique, la démo n’y est pas'+(eq(SA[k],SB[k])?'':' — A '+court(SA[k])+' / B '+court(SB[k]))));
// Sans la marque « démo », ces comptes changeraient tout : la preuve que le filtre fait la différence.
['J','T','moiJ','tm','firmes','depuis','gj','chal','stories','swm','pa','emp','mapx','F','ctx'].forEach(k=>ok(!eq(SX[k],SB[k]),'sans la marque démo, la lecture changerait (la démo est bien dans la fenêtre lue) : '+CLES[k].split(' (')[0]));
ok(!SA.firmes.includes('Bulenox')&&SX.firmes.includes('Bulenox'),'tes prop firms : pas Bulenox (seulement en démo) — '+SA.firmes.join(', '));
ok(SA.depuis>'2025-12-31'&&SX.depuis==='2025-03-03','« Trade depuis » : '+SA.depuis+' (le compte démo de 2025 n’y est pas)');
ok(!Object.values(SA.P.jours).some(l=>l.some(x=>DEMO.test(String(x).split('|')[8]||''))),'partage/{uid} : aucun trade d’un compte démo (aucun compte « démo » nommé)');
const d3=SA.swm.find(y=>/^d3:/.test(y))||'';
ok(!SA.swm.some(x=>/^d[124]:/.test(x))&&d3.split(':')[1]==='APX-1-C','tes positions : ni d1 ni d2 ni d4 (démo) ; d3 sur APX-1-C seulement ('+d3+')');
ok(SA.pa&&!SA.pa.nc&&SX.pa&&SX.pa.nc===2&&SA.pa.net!==SX.pa.net,'d3 publiée : sa part réelle (net '+(SA.pa&&SA.pa.net)+', sans « × 2 comptes »)');
ok(SA.emp.C.every(c=>!/APX-[789]-C|TOP-9-C|SIM-1-C|BLX-9-C/.test(c))&&SA.mapx.liste.every(c=>!/APX-[789]-C|TOP-9-C|SIM-1-C|BLX-9-C/.test(c)),'l’Empire et le monde : aucun édifice démo ('+SA.emp.C.length+' édifices)');
ok(SA.F.val===SB.F.val&&SX.F.val>SB.F.val&&SA.F.seances===SB.F.seances,'les faits du monde : '+SA.F.val+' challenge(s) validé(s), '+SA.F.seances+' séances (avec la démo : '+SX.F.val+' / '+SX.F.seances+')');
ok(SA.ctx.seances.every(x=>!/APX-[789]-C|TOP-9-C|SIM-1-C|BLX-9-C/.test(x.cpt)),'les Travaux du jour : aucune séance démo ('+SA.ctx.seances.map(x=>x.cpt+' '+x.pl).join(', ')+')');

// Le Swing : les Travaux, la page de l'Empire, le rail et le raccourci de la Communauté.
await p.evaluate(()=>window.__mode('swing'));
const snapSw=async q=>{await p.evaluate(q=>window.__avec(q),q);return p.evaluate(()=>window.__snapSw())};
const WB=await snapSw('B'), WA=await snapSw('A'), WX=await snapSw('X');
await p.evaluate(()=>window.__avec('A'));
ok(WA.sw&&eq(WA,WB),'en Swing : l’Empire (comptes, positions, bilan, âge), les Travaux du swing, « Ta semaine » et le raccourci des positions — A = B'+(eq(WA,WB)?'':' — '+Object.keys(WA).filter(k=>!eq(WA[k],WB[k])).join(', ')));
ok(!eq(WX.mis,WB.mis)&&!eq(WX.pos,WB.pos),'sans la marque démo, les Travaux du swing et les positions changeraient');
ok(WA.mis.some(x=>/^sw-stop:/.test(x))&&!WA.mis.some(x=>/^sw-these:\{"ok"/.test(x)),'les Travaux du swing : d2 et d4 (démo) ne comptent pas — '+WA.mis.filter(x=>/^sw-(stop|these):/.test(x)).join(' · '));
await p.evaluate(()=>window.__mode('scalping'));

/* ══════════ 2. À l'écran : A = B au mot près ══════════ */
await poserControles(p,'.cm-xp,.cc,#cm-pv.on,#cm-gv.on');
const controle=controleur(p,ok,mobile);
const commu=async(onglet,qui)=>{
  await p.evaluate(([o,q])=>{window.__avec(q);switchView('commu');soc.onglet=o;soc.posts=null;soc.public=null;soc.partage=null;soc.privs=null;sf.charge=false;CM.sig='';
    if(o==='profil'){sf.profil='moi';sf.svTab='apercu'}renderCommu()},[onglet,qui]);
  await pause(2600);
};
const lireFil=()=>p.evaluate(new Function(`const t=e=>e?e.textContent.replace(/\\s+/g,' ').trim():'';
  const q=s=>t(document.querySelector(s));
  return {instr:q('#cm-s-instr'),phrase:q('#cm-s-phrase'),stories:q('.cm-stories'),sem:q('.cm-fil-rail .cm-sem'),
    tips:[...document.querySelectorAll('#cm-seuil [data-tip],.cm-fil-rail [data-tip]')].map(e=>e.getAttribute('data-tip')).join(' | ')}`));
const lireRac=async sec=>{await p.evaluate(s=>{cmSecChoisir(s)},sec);await pause(500);return p.evaluate(()=>{const r=document.querySelector('.cm-rac');return r?r.textContent.replace(/\s+/g,' ').trim():''})};
// Le Fil
await commu('fil','B');const FB=await lireFil(), RB={s:await lireRac('seances'),p:await lireRac('payouts')};await p.evaluate(()=>cmSecChoisir('tout'));
await commu('fil','A');const FA=await lireFil(), RA={s:await lireRac('seances'),p:await lireRac('payouts')};await p.evaluate(()=>cmSecChoisir('tout'));await pause(400);
ok(FA.instr&&eq(FA,FB),'le Fil : le pupitre (ont tradé, le moral, posts, payouts), les stories et ta semaine — A = B'+(eq(FA,FB)?'':' — A « '+court(FA)+' »'));
ok(RA.s&&eq(RA,RB)&&!DEMO.test(RA.s+RA.p),'les raccourcis : « Ta dernière séance » et ton payout ou challenge — A = B (« '+RA.s.slice(0,90)+' »)');
const pub=await p.evaluate(()=>({pu:__db['public/moi'],pa:__db['partage/moi']}));
ok(pub.pu&&eq(pub.pu.stats.jours,SB.St.jours)&&eq(pub.pu.firmes,SB.firmes)&&pub.pu.depuis===SB.depuis&&pub.pu.stats.val===SB.St.val&&pub.pu.stats.fin===SB.St.fin,
  'public/moi publié : jours, payouts, validés, financés, prop firms, « depuis » du réel seul');
ok(pub.pa&&eq(pub.pa.jours,SB.P.jours)&&!JSON.stringify(pub.pa.jours).match(DEMO),'partage/moi publié : les trades du réel seul ('+Object.keys(pub.pa.jours||{}).length+' jours)');
await shot('fil');await controle('le Fil');
// Le compositeur : la séance (ses jours, ses comptes) et « Challenge validé ».
await p.evaluate(()=>{cmDetacher(true);cmJoindre('seance')});await pause(500);
const cs=await p.evaluate(()=>{const pk=document.querySelector('.cm-compo .cm-pk');
  const iso=cmSeanceJours().map(x=>x.iso), cpts={};
  iso.forEach(i=>{cmSeancePoser(i);cpts[i]=sf.gK});
  return {txt:pk?pk.textContent.replace(/\s+/g,' '):'',jours:[...document.querySelectorAll('.cm-compo .cm-jours button')].length,iso,cpts,
    tous:cmSeanceJours().reduce((n,x)=>n.concat(x.cpts.map(c=>c.k)),[])}});
ok(cs.txt&&!DEMO.test(cs.txt)&&!cs.tous.some(k=>/APX-[789]-C|TOP-9-C|SIM-1-C|BLX-9-C/.test(k)),'le compositeur, « Séance » : ses jours et ses comptes, aucun compte démo ('+cs.iso.length+' jours)');
ok(Object.values(cs.cpts).every(k=>!k||!/APX-[789]-C|TOP-9-C|SIM-1-C|BLX-9-C/.test(k)),'chaque jour du compositeur montre le graphique d’un compte réel');
await p.evaluate(()=>{cmDetacher(true);cmJoindre('challenge')});await pause(500);
const cc=await p.evaluate(()=>({txt:(document.querySelector('.cm-compo .cm-pk')||{}).textContent||'',ids:cmChalListe().map(c=>c.id)}));
ok(!DEMO.test(cc.txt)&&!cc.ids.some(k=>/TOP-9-C|BLX-9-C/.test(k)),'le compositeur, « Challenge validé » : aucun challenge démo ('+(cc.ids.join(', ')||'aucun')+')');
const garde=await p.evaluate(()=>{const a=sf.chalId;cmChalChoisir('BLX-9-C');return sf.chalId!=='BLX-9-C'&&sf.chalId===a});
ok(garde,'cmChalChoisir : un challenge démo ne se choisit pas, même appelé à la main');
await p.evaluate(()=>cmDetacher(true));
// Publier sa dernière séance : celle du réel, son graphique relié à un compte réel.
await p.evaluate(()=>{cmSecChoisir('seances')});await pause(500);
await p.evaluate(()=>{const b=document.querySelector('.cm-rac [onclick^="cmRacSeance"]');if(b)b.click()});await pause(700);
await p.fill('#sf-ta','Ma séance du jour.');
const dernier=()=>p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/x\d+$/.test(k)).sort((a,b)=>+a.slice(7)-+b.slice(7));const id=k.length?k[k.length-1].slice(6):null;return id?Object.assign({id},__db['posts/'+id]):null});
await p.evaluate(()=>sfPublier());await pause(1500);
const ps=await dernier();
ok(ps&&ps.cat==='seance'&&(ps.g||ps.s)&&!DEMO.test(JSON.stringify(ps))&&(!ps.g||!/BLX-9-C|APX-[789]-C|TOP-9-C|SIM-1-C/.test(ps.g.k))&&(!ps.s||ps.s.net===SB.seance[0].net),
  'publier ta séance : celle du réel (net '+(ps&&ps.s&&ps.s.net)+', compte '+(ps&&ps.g&&ps.g.cpt)+'), rien d’un compte démo');
await p.evaluate(()=>cmSecChoisir('tout'));await pause(300);
// La séance vient d'être publiée par A : son Pass y a gagné l'alpha d'une publication, que B (le même trader sans ses comptes
// démo) n'a pas eu. Le Pass n'est pas une affaire de démo : B le reprend, pour que l'égalité ne compare que ce qui doit l'être.
await p.evaluate(()=>{window.__B.pass=JSON.parse(JSON.stringify(window.__A.pass||{}));if(typeof PS!=='undefined'){PS.memo=null;PS.don=null}});
// Comparer, le Classement, ton profil, Explorer
const lireTout=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.textContent.replace(/\s+/g,' ').trim():''},sel);
await commu('comparer','B');const CB=await lireTout('.cc');
await commu('comparer','A');const CA=await lireTout('.cc');
ok(CA&&eq(CA,CB)&&!DEMO.test(CA),'Comparer les séances : A = B, aucun compte démo');
await shot('comparer');await controle('Comparer');
await commu('classement','B');const KB=await lireTout('#cm');
await commu('classement','A');const KA=await lireTout('#cm');
ok(KA&&eq(KA,KB),'le Classement : A = B');
await commu('profil','B');const PB=await lireTout('.cm-pf');
await commu('profil','A');const PA=await lireTout('.cm-pf');
const pfl=await p.evaluate(()=>[...document.querySelectorAll('.cm-pf [data-tip]')].map(e=>e.getAttribute('data-tip')).join(' | '));
ok(PA&&eq(PA,PB)&&!DEMO.test(PA)&&!/Bulenox/.test(pfl),'ton profil : A = B (photo, nombres, prop firms, « Trade depuis », 4 semaines, records), ni Bulenox ni compte démo');
await shot('profil');await controle('ton profil');
await commu('explorer','A');const XA=await lireTout('.cm-xp');
ok(XA&&!DEMO.test(XA),'Explorer : aucun compte démo');
await controle('Explorer');
// Le Fil en Swing, et publier une position (d3 : sa part réelle).
await p.evaluate(()=>window.__mode('swing'));
await commu('fil','B');const SwB={f:await lireFil(),r:await lireRac('positions')};
await commu('fil','A');const SwA={f:await lireFil(),r:await lireRac('positions')};
ok(SwA.r&&eq(SwA,SwB),'le Fil en Swing : le pupitre, ta semaine en positions, le raccourci des positions — A = B');
await p.evaluate(()=>{cmDetacher(true);cmJoindre('position')});await pause(500);
const pk=await p.evaluate(()=>({ids:swmListe().map(x=>x.id),txt:(document.querySelector('.cm-compo .cm-pk')||{}).textContent||''}));
ok(!pk.ids.some(i=>/^d[124]$/.test(i))&&pk.ids.includes('d3')&&!DEMO.test(pk.txt),'le compositeur, « Position » : ni d1, ni d2, ni d4 ; d3 oui ('+pk.ids.length+' positions)');
await p.evaluate(()=>{swmRacPosition('d3')});await pause(500);
await p.fill('#sf-ta','Position copiée sur deux comptes.');
await p.evaluate(()=>sfPublier());await pause(1500);
const pp=await dernier();
ok(pp&&pp.sp&&pp.sp.id==='d3'&&!pp.sp.nc&&pp.sp.net===SB.pa.net,'publier d3 : sa part réelle (net '+(pp&&pp.sp&&pp.sp.net)+', aucun « × 2 comptes »)');
await shot('swing');await controle('le Fil en Swing');
await p.evaluate(()=>{cmSecChoisir('tout');window.__mode('scalping')});

// L'Empire, Scalping et Swing
const empire=async q=>{await p.evaluate(q=>{window.__avec(q);switchView('home');switchView('empire')},q);await pause(1500);
  return p.evaluate(()=>{const h=document.getElementById('emp');return {t:h?h.textContent.replace(/\s+/g,' ').trim():'',cpt:[...document.querySelectorAll('#emp [data-cpt]')].map(e=>e.getAttribute('data-cpt')),
    tips:[...document.querySelectorAll('#emp [data-tip]')].map(e=>e.getAttribute('data-tip')).join(' | ')}})};
const EB=await empire('B'), EA=await empire('A');
ok(EA.t&&eq(EA,EB),'la page de l’Empire : A = B au mot près (héros, tuiles, ligne d’horizon, listes, Travaux, terres, personnages, chronique)'+(eq(EA,EB)?'':' — '+court(EA.t)));
ok(!DEMO.test(EA.t+EA.tips)&&!EA.cpt.some(k=>/APX-[789]-C|TOP-9-C|SIM-1-C|BLX-9-C/.test(k)),'l’Empire : aucun compte démo, aucun lien vers sa fiche');
await shot('empire',true);
const empOk=await p.evaluate(()=>({title:document.querySelectorAll('#emp [title]').length,natif:document.querySelectorAll('#emp select,#emp input[type=checkbox]').length,
  deb:document.documentElement.scrollWidth>innerWidth+1}));
ok(!empOk.title&&!empOk.natif&&!empOk.deb,'l’Empire : aucun title, rien de natif, rien qui déborde');
await p.evaluate(()=>window.__mode('swing'));
const EBs=await empire('B'), EAs=await empire('A');
ok(EAs.t&&eq(EAs,EBs)&&!DEMO.test(EAs.t),'l’Empire en Swing : A = B au mot près, aucun compte démo');
await shot('empire_swing',true);
await p.evaluate(()=>window.__mode('scalping'));

/* ══════════ 3. Les portes venues d'ailleurs ══════════ */
// Le rapport de la semaine (Statistiques → le Fil) : en « Réel », il se calcule sur les comptes réels.
const rap=await p.evaluate(async()=>{
  window.__avec('B');const RB=rapCalc(getUserData(),rapSem);window.__avec('X');const RX=rapCalc(getUserData(),rapSem);window.__avec('A');
  try{localStorage.removeItem('jd-demo')}catch(_){}DMO.ch=null;
  const o=window.jdConfirmer;let txt=null;window.jdConfirmer=async x=>{txt=x.texte;return false};
  const n0=Object.keys(__db).length;
  try{await rapPartager()}finally{window.jdConfirmer=o}
  return {txt,RB:RB.pnl,RX:RX.pnl,sB:tvSigne(RB.pnl),n:Object.keys(__db).length-n0,ud:getUserData()===window.__A};
});
ok(rap.txt&&rap.txt.indexOf('P&L : '+rap.sB)>=0&&rap.RX!==rap.RB&&rap.n===0&&rap.ud,'le rapport de la semaine, en « Réel » : P&L '+rap.sB+' (le réel seul ; avec la démo '+rap.RX+'), getUserData rendu');
const rapD=await p.evaluate(async()=>{
  jdMondeChoisir('stats','demo',{sansFocus:true});
  const o=window.jdConfirmer;let appel=false;window.jdConfirmer=async()=>{appel=true;return true};
  const n0=Object.keys(__db).length;
  try{await rapPartager()}finally{window.jdConfirmer=o}
  await new Promise(r=>setTimeout(r,350));
  const a=document.querySelector('.jda-ov,.jda');
  return {appel,n:Object.keys(__db).length-n0,alerte:a?a.textContent.replace(/\s+/g,' '):''};
});
ok(!rapD.appel&&rapD.n===0&&/Ta semaine démo reste à toi/.test(rapD.alerte),'en vue « Démo », le rapport ne part pas : une fenêtre maison le dit');
await shot('rapport_demo');
await p.keyboard.press('Escape');await pause(300);
await p.evaluate(()=>jdMondeChoisir('stats','reel',{sansFocus:true}));
// Le certificat d'un challenge démo, vers la Communauté.
const vc=await p.evaluate(async()=>{
  VC.C={type:'chal',id:'TOP-9-C'};VC.blob=new Blob(['x'],{type:'image/png'});
  const v0=currentView, c0=sf.chalId;
  await vcCommunaute();await new Promise(r=>setTimeout(r,350));
  const a=document.querySelector('.jda-ov,.jda');
  return {vue:currentView===v0,chal:sf.chalId===c0,alerte:a?a.textContent.replace(/\s+/g,' '):''};
});
ok(vc.vue&&vc.chal&&/Un challenge démo ne se partage pas/.test(vc.alerte),'« Publier dans la communauté » d’un certificat de challenge démo : refusé, une fenêtre maison le dit');
await p.keyboard.press('Escape');await pause(300);

/* ══════════ 4. Un membre qui n'a que des comptes démo ══════════ */
await p.evaluate(DM_SEUL);
await p.evaluate(()=>{
  const d=getUserData(), auj=todayISO();
  d.accounts['TOP-5-C']={propFirm:'Topstep',size:50000,phase:'challenge',state:'passed',passedAt:'2026-10-09',demo:true,createdAt:'2026-09-20',displayName:'Topstep 50K · démo',
    challenge:{target:3000,days:[1,2,3,5,6,7].map(i=>({date:'2026-10-0'+i,pl:400,status:'positive',notes:'',sessions:[],score:6}))},funded:{target:250,days:[]}};
  d.accounts['APX-1-C'].challenge.tv={frais:1.3,trades:[{id:'s1',sym:'MNQZ6',qty:1,sens:'L',ent:25000,sor:25050,brut:100,date:auj,t0:'15:32:00',t1:'15:40:00',sec:480,o:'x'}]};
  d.accounts['APX-1-C'].challenge.days.push({date:auj,pl:98.7,status:'positive',notes:'',sessions:[],score:7});
  d.swing={v:1,positions:[{id:'s1',sym:'MNQ',sens:'long',qty:1,comptes:['APX-1-C'],entree:24500,date:'2026-10-02',heure:'15:45',stop:24250,stop0:24250,cibles:[24900],these:'x',invalid:'y',stops:[],ferme:{prix:24900,date:'2026-10-07',heure:'20:30',motif:'cible'}}],plans:{},pref:{},overnight:{}};
  swcSync(d);
  d.trophees={};window._st2T=null;
});
const seul=await p.evaluate(async()=>{
  const d=getUserData();
  await wowVerifierSuccesGlobaux();
  const E=empDonnees(), F=mdFaits(d);
  return {jours:Object.keys(socJours(d)).length,st:socStats(d),moiJ:sfJoursMoi(),gj:cmGJours().length,firmes:spFirmesMoi(),depuis:spDepuisMoi(),part:Object.keys(socTradesPartages(d)).length,
    swm:swmListe().length,chal:cmChalListe().length,C:E.C.length,vide:E.vide,F,troph:Object.keys(getUserData().trophees||{}),seances:mdmContexte(d).seances.length};
});
ok(!seul.jours&&!seul.st.val&&!seul.st.fin&&seul.st.taux===null&&!seul.moiJ.length&&!seul.gj&&!seul.part&&!seul.swm&&!seul.chal,
  'que des comptes démo : rien ne part dans la Communauté (jours, validés, séances, trades, positions, challenges)');
ok(!seul.firmes.length&&seul.depuis==='','que des comptes démo : ni prop firm ni « Trade depuis » sur le profil');
ok(!seul.C&&seul.vide&&!seul.F.seances&&!seul.F.val&&!seul.seances,'que des comptes démo : l’Empire est neuf, le monde n’a aucun fait, aucun Travail ne voit ses séances');
ok(!seul.troph.length,'que des comptes démo : aucun succès débloqué (ni série verte, ni « Premier challenge passé ») — '+(seul.troph.join(', ')||'aucun'));
await commu('fil','');
const fs1=await p.evaluate(()=>{cmDetacher(true);cmJoindre('seance');return new Promise(r=>setTimeout(()=>r({pk:(document.querySelector('.cm-compo .cm-pk')||{}).textContent||'',
  st:sf.stories.filter(s=>s.moi).length,pu:__db['public/moi'],pa:__db['partage/moi']}),400))});
ok(/Aucune séance de tes comptes réels sur les 45 derniers jours : seules elles se partagent, tes comptes démo restent ton entraînement/.test(fs1.pk)&&!fs1.st,
  'que des comptes démo : le compositeur n’a aucune séance à proposer et le dit (« '+fs1.pk.trim().slice(0,70)+'… »), pas de story « Ta séance »');
const vides=await p.evaluate(()=>{
  const lire=()=>{cmDetacher(true);cmJoindre('challenge');const c=(document.querySelector('.cm-compo .cm-pk')||{}).textContent||'';cmSecChoisir('seances');const r=(document.querySelector('.cm-rac')||{}).textContent||'';
    cmDetacher(true);cmJoindre('seance');const s=(document.querySelector('.cm-compo .cm-pk')||{}).textContent||'';cmDetacher(true);cmSecChoisir('tout');return {c,r,s}};
  const A=lire();
  // Le même membre sans ses comptes démo : les mots d'avant.
  const d=getUserData(), sauf=JSON.parse(JSON.stringify(d));Object.keys(sauf.accounts).forEach(k=>{if(estDemo(sauf.accounts[k]))delete sauf.accounts[k]});
  userDataCache=sauf;const B=lire();userDataCache=d;renderCommu();
  return {A,B};
});
ok(/Aucun challenge réel validé pour l’instant : un challenge validé en démo ne se partage pas/.test(vides.A.c)&&/Seules les séances de tes comptes réels se partagent/.test(vides.A.r),
  'que des comptes démo : « Challenge validé » et le raccourci des séances disent que la démo ne se partage pas');
ok(/Aucun challenge validé pour l’instant : le premier apparaîtra ici, prêt à partager/.test(vides.B.c)&&/Importe ton relevé depuis la fiche d’un compte/.test(vides.B.r)
  &&/Aucune séance sur les 45 derniers jours : importe le relevé/.test(vides.B.s),'sans compte démo, les mots d’avant (« Challenge validé », le raccourci, le compositeur)');
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(900);
const videsSw=await p.evaluate(()=>{cmDetacher(true);cmJoindre('position');const c=(document.querySelector('.cm-compo .cm-pk')||{}).textContent||'';
  cmSecChoisir('positions');const r=(document.querySelector('.cm-rac')||{}).textContent||'';cmDetacher(true);cmSecChoisir('tout');return {c,r}});
ok(/Aucune position clôturée de tes comptes réels sur les 90 derniers jours/.test(videsSw.c)&&/Seules tes positions des comptes réels se partagent/.test(videsSw.r),
  'que des comptes démo, en Swing : sa position démo ne se propose pas, le compositeur et le raccourci le disent');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await pause(600);
ok(fs1.pu&&!Object.keys(fs1.pu.stats.jours||{}).length&&!(fs1.pu.firmes||[]).length&&!fs1.pu.depuis&&fs1.pa&&!Object.keys(fs1.pa.jours||{}).length,'que des comptes démo : public/moi et partage/moi publiés vides');
await shot('seul');await controle('que des comptes démo, le Fil');
await p.evaluate(()=>{cmDetacher(true);switchView('home');switchView('empire')});await pause(1500);
const es=await p.evaluate(()=>({pas:!!document.getElementById('emp-pas'),t:(document.getElementById('emp')||{}).textContent||''}));
ok(es.pas&&!DEMO.test(es.t),'que des comptes démo : l’Empire montre ses premiers pas');

/* ══════════ 5. Rien de natif, aucun title, aucune erreur ══════════ */
ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
