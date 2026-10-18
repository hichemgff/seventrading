// La Communauté en mode Swing (outils/swing/sw-commu.js et sw-commu.css, 18 octobre 2026) : on partage une position comme on
// partage une séance en scalping. Le moteur (la liste des positions clôturées des 90 derniers jours, ce que la publication
// emporte — jamais un tableau dans un tableau, rien d'indéfini —, ce qu'on relit d'un document) ; le Fil en Swing (Tout ·
// Positions · Payouts · Analyses) ; la carte d'une position (l'actif et son sens, l'entrée → la sortie, la tenue, le R, le net,
// la sortie, la thèse, le graphique daily monté quand on le voit, les niveaux), son repartage, l'échelle quand les bougies
// manquent ; « Agrandir » (les périodes au clavier, les niveaux en R, Échap) ; le raccourci et le compositeur (la liste au
// clavier, l'aperçu daily) ; publier (le champ sp), puis le refus des règles Firestore (l'enveloppe, relue par la nouvelle
// version, jamais une fausse séance pour l'ancienne) ; les tuiles (mon mur, Explorer) ; le pouls, le pupitre, le rail, les
// stories ; la bascule qui rend le Fil d'avant, à l'identique. Rien de natif, aucun title, rien qui déborde.
//   node swcommu.mjs [largeur hauteur]   (1440 900 ; aussi 390 844, 360 740)
import {ouvrir,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8733+(W%7),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/swm_'+n+'_'+W+'.png'});
const pause=ms=>p.waitForTimeout(ms);
const pres=(a,b)=>a!=null&&b!=null&&Math.abs(a-b)<.006;
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const series=[];p.on('request',r=>{const u=r.url();if(/\/api\/serie/.test(u))series.push(decodeURIComponent(u.replace(/^.*\/api\/serie\?/,'')))});
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await communaute(p,{});
// La communauté : quatre publications de position (au premier niveau, dans l'enveloppe du texte d'autrefois, un repartage,
// une action sans bougies), en plus des séances et des analyses de sfmock.mjs.
await p.evaluate(()=>{
  const d=getUserData();d.accounts['TPT-1-F'].displayName='TPT 50K';
  const db=__db, now=Date.now();
  db['posts/q1']={uid:'u3',pseudo:'SniperNQ',texte:'Mon short sur le S&P, tenu tout le week-end. #swing',img:false,cree:now-50*6e4,votes:{u2:{l:true}},nCom:0,cat:'position',
    sp:{id:'z1',sym:'MES',nom:'Micro S&P 500',sens:'short',qty:2,de:'2026-09-02',hDe:'16:20',iso:'2026-09-08',h:'17:30',e:7700,s:7580,st:7760,c:[7580],R:2,net:1192,n:6,we:1,m:'cible',th:'Divergence baissière sur le daily.'}};
  db['posts/q2']={uid:'u5',pseudo:'Marco.ES',texte:cmEnvTexte('L’or, tenu neuf nuits.',{cat:'position',sp:{sym:'MGC',nom:'Micro or',sens:'long',qty:1,de:'2026-09-14',hDe:'09:40',iso:'2026-09-23',h:'18:10',e:3940,s:3990,st:3900,c:[4020],R:1.25,net:495,n:9,we:1,m:'main'}},null),img:false,cree:now-80*6e4,votes:{},nCom:0};
  db['posts/q3']={uid:'u2',pseudo:'Eyniss',texte:'Belle gestion du risque.',img:false,cree:now-100*6e4,votes:{},nCom:0,cat:'position',rp:{pid:'q1',uid:'u3',pseudo:'SniperNQ',cat:'position'}};
  db['posts/q4']={uid:'u6',pseudo:'QuantKid',texte:'Nvidia avant les résultats.',img:false,cree:now-120*6e4,votes:{},nCom:0,cat:'position',
    sp:{sym:'NVDA',nom:'Nvidia',y:'NVDA',sens:'long',qty:40,de:'2026-08-25',iso:'2026-09-04',h:'21:55',e:182,s:196,st:175,c:[200],R:2,net:560,n:10,we:1,m:'main'}};
});
const fil=()=>p.evaluate(()=>({secs:[...document.querySelectorAll('.cm-secs button')].map(b=>b.textContent.trim()),
  sel:((document.querySelector('.cm-secs [aria-selected=true]')||{}).textContent||'').trim(),
  chips:[...document.querySelectorAll('.cm-compo .cm-chip')].map(b=>b.textContent.trim()),
  dans:[...document.querySelectorAll('.cm-compo-dans button')].map(b=>b.textContent.trim()),
  ph:(document.getElementById('sf-ta')||{}).placeholder||'',
  posts:[...document.querySelectorAll('.cm-liste .cm-post')].map(a=>a.id.replace('sf-p-','')),
  cats:Object.fromEntries([...document.querySelectorAll('.cm-liste .cm-post')].map(a=>[a.id.replace('sf-p-',''),a.dataset.cat])),
  rac:(document.querySelector('.cm-rac')||{}).textContent||'',
  sem:(document.querySelector('.cm-fil-rail .cm-sem')||{}).textContent||'',
  instr:(document.getElementById('cm-s-instr')||{}).textContent||''}));
const sec=async v=>{await p.evaluate(v=>cmSecChoisir(v),v);await pause(600);return fil()};

// ═══ 0. Le Fil en Scalping, tel qu'il est (relevé pour le retour) ═══
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';renderCommu()});
await pause(2400);
const SC0=await fil(), SC0s=await sec('seances');
const SC0rac=await p.evaluate(()=>document.querySelector('.cm-rac').outerHTML);
await sec('tout');
ok(SC0.secs.join('|')==='Tout|Séances|Payouts|Analyses'&&SC0.chips[0]==='Séance'&&!SC0.chips.includes('Position')&&/^Raconte ta séance/.test(SC0.ph)&&SC0.dans[0]==='Séance',
  'en Scalping, le Fil d’avant : '+SC0.secs.join(' · ')+' ; puces '+SC0.chips.join(' · '));
ok(SC0.posts.includes('q1')&&SC0s.posts.length>0&&!SC0s.posts.some(x=>/^q/.test(x))&&await p.evaluate(()=>!!document.querySelector('#sf-p-q1 .swm-c')),
  'en Scalping, une position publiée est dans « Tout » (sa carte), jamais dans « Séances » ('+SC0s.posts.join(', ')+')');
ok(/dont \d+ séances?|aucune séance publiée/.test(SC0.instr),'en Scalping, le pupitre compte les séances');

// ═══ 1. Le moteur ═══
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('commu');soc.onglet='fil';renderCommu()});
await pause(2400);
await poserControles(p,'#cm-pv.on,#cm-gv.on');
const controle=controleur(p,ok,mobile);
const M=await p.evaluate(()=>{
  const d=getUserData(),A=d.accounts,P=d.swing.positions,pos=id=>P.find(x=>x.id===id);
  const L=swmListe(), pl=id=>swmPayload(id);
  const imbrique=v=>Array.isArray(v)?v.some(x=>Array.isArray(x)||imbrique(x)):(v&&typeof v==='object'?Object.values(v).some(imbrique):false);
  const indefini=v=>v===undefined||(typeof v==='number'&&!isFinite(v))||(v&&typeof v==='object'?Object.values(v).some(indefini):false);
  // f16 : 1 MNQ long sur le Tradeify, 29 300 → 29 640 (340 points à 2 $), stop de départ 29 000.
  const net16=680-swcFrais(pos('f16'),A['TRD-1-F']);
  // f9 : 2 MNQ long sur chacun des deux Apex, sorti au prix d'entrée (le stop remonté de 27 800 à 28 100) : seuls les frais.
  const net9=-swcFrais(pos('f9'),A['APX-1-C'])-swcFrais(pos('f9'),A['APX-2-C']);
  return {n:L.length,ids:L.slice(0,4).map(x=>x.id),dates:L.map(x=>x.iso+' '+(x.h||'')),p16:pl('f16'),net16,p9:pl('f9'),net9,p10:pl('f10'),p3:pl('f3'),
    imb:L.some(x=>imbrique(pl(x.id))),ind:L.some(x=>indefini(pl(x.id))),json:L.every(x=>JSON.stringify(JSON.parse(JSON.stringify(pl(x.id))))===JSON.stringify(pl(x.id))),
    lu:swmLire(pl('f16')),vide:[swmLire(null),swmLire({sym:'MNQ',e:1}),swmLire({e:1,s:2,iso:'2026-13-45'}),swmLire('x')],
    sale:swmLire({sym:'<img src=x onerror=alert(1)>',e:'10',s:12,iso:'2026-10-01',c:[1,'2','x',null],R:'abc',m:'pirate',h:'99:99'}),
    sansR:swmLire({sym:'MNQ',e:1,s:2,iso:'2026-10-01',R:null,net:null}),
    html:swmCarteHTML(swmLire({sym:'<img src=x onerror=alert(1)>',nom:'<b>x</b>',e:1,s:2,iso:'2026-10-01',th:'<script>alert(1)</script>'}),{pid:'x'})}});
ok(M.n===16&&M.ids.join()==='f16,f3,f15,f14'&&M.dates.every((x,i,a)=>!i||x<=a[i-1]),'tes positions clôturées des 90 derniers jours : '+M.n+', de la plus récente ('+M.ids.join(', ')+'…)');
const P16=M.p16;
ok(P16.sym==='MNQ'&&P16.nom==='Micro Nasdaq 100'&&P16.sens==='long'&&P16.qty===1&&P16.de==='2026-10-12'&&P16.hDe==='15:40'&&P16.iso==='2026-10-14'&&P16.h==='21:00'
  &&P16.e===29300&&P16.s===29640&&P16.st===29000&&JSON.stringify(P16.c)==='[29640]'&&P16.R===1.13&&P16.n===2&&P16.we===0&&P16.m==='cible'&&P16.th==='Rachat sur la moyenne 50 jours.'
  &&!('y' in P16)&&!('nc' in P16)&&!('sb' in P16),'la position emportée (f16) : MNQ long, 29 300 → 29 640, stop 29 000, R '+P16.R+', 2 nuits, pas de week-end, « cible »');
ok(pres(P16.net,M.net16)&&P16.net<680,'son net = le brut (340 pts × 2 $) moins les commissions de la firme = '+P16.net+' $');
ok(M.p9.nc===2&&M.p9.qty===2&&M.p9.st===27800&&M.p9.sb===28100&&M.p9.R===0&&pres(M.p9.net,M.net9)&&M.p9.net<0,'une position sur deux comptes (f9) : nc 2, le stop de départ (27 800) et le stop déplacé (28 100), 0 R, les frais des deux comptes ('+M.p9.net+' $)');
ok(M.p10.y==='NVDA'&&M.p10.nom==='Nvidia'&&M.p10.net===560&&M.p10.R===2&&M.p10.qty===40&&!('nc' in M.p10),'une action hors compte (f10) : son symbole Yahoo, 40 unités, +$560, 2 R');
ok(M.p3.n===9&&M.p3.we===1&&M.p3.sens==='short'&&M.p3.R===1.42&&!('th' in M.p3),'la tenue (f3) : 9 nuits, 1 week-end ; sans thèse, pas de champ « th »');
ok(!M.imb&&!M.ind&&M.json,'aucune des 16 positions emportées n’a de tableau dans un tableau ni de champ indéfini (Firestore)');
ok(M.lu&&M.lu.e===29300&&M.lu.c.length===1&&M.vide.every(x=>x===null),'relire une position : la même ; un document incomplet ou une date impossible n’en est pas une');
ok(M.sale&&M.sale.e===10&&M.sale.c.join()==='1,2'&&M.sale.R===null&&M.sale.m===''&&M.sale.h===''&&M.sansR.R===null&&M.sansR.net===null,
  'relire le document d’un autre : des nombres (null n’est pas 0), des sorties connues, une heure valable — le reste écarté');
ok(!/<img|<script|<b>x/.test(M.html),'le texte d’un autre est échappé (symbole, nom, thèse)');

// ═══ 2. Le Fil en Swing : les sections ═══
await p.evaluate(()=>window.scrollTo(0,0));
const T=await fil();
ok(T.secs.join('|')==='Tout|Positions|Payouts|Analyses'&&T.sel==='Tout','en Swing, les sections : '+T.secs.join(' · '));
ok(T.chips[0]==='Position'&&!T.chips.includes('Séance')&&/^Raconte ta position/.test(T.ph)&&T.dans.join('|')==='Position|Payout|Analyse macro|Analyse micro',
  'le compositeur : la puce « Position » remplace « Séance », « Dans » : '+T.dans.join(' · '));
ok(T.posts.includes('q1')&&T.posts.includes('p0'),'« Tout » : les positions et les séances ('+T.posts.length+' publications)');
await shot('fil');await controle('le Fil en Swing');
const Tp=await sec('positions');
ok(Tp.posts.slice().sort().join()==='q1,q2,q3,q4'&&Object.values(Tp.cats).every(c=>c==='position')&&Tp.sel==='Positions','« Positions » : '+Tp.posts.join(', ')+' (le repartage d’une position compris)');
const cats=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.cm-liste .cm-post')].map(a=>[a.id.replace('sf-p-',''),((a.querySelector('.cm-cat')||{}).textContent||'').trim()])));
ok(cats.q1==='Position'&&cats.q2==='Position'&&cats.q3==='Repartage','la catégorie à côté de l’heure : « '+cats.q1+' », un repartage « '+cats.q3+' »');
const net16=await p.evaluate(()=>swUsd(swmPayload('f16').net,true));
ok(/^\s*Ta dernière position clôturée · MNQ long/.test(Tp.rac)&&/\+1,1 R/.test(Tp.rac)&&Tp.rac.includes(net16)&&/clôturée le 14 oct\./.test(Tp.rac)&&/2 nuits/.test(Tp.rac)&&/Partager/.test(Tp.rac),
  'le raccourci : « '+Tp.rac.replace(/\s+/g,' ').trim()+' »');
await shot('positions');await controle('la section Positions');

// ═══ 3. L'affichage d'une position ═══
await p.evaluate(()=>document.querySelector('#sf-p-q1 .swm-g').scrollIntoView({block:'center'}));
await p.waitForFunction(()=>!!document.querySelector('#sf-p-q1 .swm-g-c canvas'),null,{timeout:12000}).catch(()=>{});
await pause(400);
const C1=await p.evaluate(()=>{const a=document.querySelector('#sf-p-q1'),q=s=>((a.querySelector(s)||{}).innerText||'').replace(/\s+/g,' ').trim();
  return {tk:q('.swm-tk'),pl:[...a.querySelectorAll('.swm-pl')].map(x=>x.innerText),qte:q('.swm-q'),R:q('.swm-rr>b'),Rc:(a.querySelector('.swm-rr>b')||{}).className,net:q('.swm-rr>em'),
    netC:getComputedStyle(a.querySelector('.swm-rr>em')).color,RC:getComputedStyle(a.querySelector('.swm-rr>b')).color,e:q('.swm-io-e'),s:q('.swm-io-s'),f:q('.swm-io-f'),
    k:[...a.querySelectorAll('.swm-kv')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),th:q('.swm-th'),cv:!!a.querySelector('.swm-g-c canvas'),
    h:Math.round(a.querySelector('.swm-g-c').getBoundingClientRect().height),lbl:a.querySelector('.swm-g').getAttribute('aria-label'),
    mt:a.querySelector('.swm-c').dataset.montant,etat:q('.swm-g-e'),sr:(a.querySelector('.swm-c .cm-sr')||{}).textContent}});
ok(C1.tk==='MES'&&C1.pl.join()==='MES,Short'&&C1.qte==='2 contrats','la carte : la tuile « MES », l’actif et son sens en pastilles grises, 2 contrats');
ok(C1.R==='+2,0 R'&&/\bpos\b/.test(C1.Rc)&&C1.net==='+$1,192'&&C1.netC==='rgb(48, 209, 88)'&&C1.RC==='rgb(48, 209, 88)','le R en grand (+2,0 R) et le net publié, en vert (+$1,192)');
ok(/^Entrée 7,700\.00 (mer\. )?2 sept\. · 16:20$/.test(C1.e)&&/^Sortie · cible atteinte 7,580\.00 (mar\. )?8 sept\. · 17:30$/.test(C1.s)&&/^6 nuits 1 week-end$/.test(C1.f),
  'l’entrée → la sortie et leurs dates, la tenue : « '+C1.e+' » → « '+C1.s+' » · '+C1.f);
ok(C1.k.length===2&&/^Stop 7,760\.00 −1,0 R$/.test(C1.k[0])&&/^Cible 7,580\.00 \+2,0 R$/.test(C1.k[1]),'les niveaux en R : '+C1.k.join(' · '));
ok(/^La thèse Divergence baissière sur le daily\.$/.test(C1.th)&&/Short MES, tenue 6 nuits · 1 week-end/.test(C1.sr),'la thèse ; le sens et la tenue dits à un lecteur d’écran');
ok(C1.cv&&C1.h>=190&&C1.h<=240&&series.includes('s=ES=F&p=1A')&&!C1.etat,'le graphique daily, monté quand on le voit : les bougies de l’ES ('+C1.h+' px), sans message');
ok(/MES/.test(C1.lbl)&&/entrée le 2 sept\. à 7,700\.00/.test(C1.lbl)&&/stop 7,760\.00/.test(C1.lbl)&&C1.mt==='position','le graphique dit la position à un lecteur d’écran ; le net est montré par son auteur (data-montant)');
const Gm=await p.evaluate(()=>{const G=SWM.g.find(x=>x.hote&&x.hote.closest&&x.hote.closest('#sf-p-q1'));if(!G)return null;
  const o=G.chart.options();return {scroll:o.handleScroll,scale:o.handleScale}});
ok(Gm&&(Gm.scroll===false||Gm.scroll&&!Gm.scroll.mouseWheel&&!Gm.scroll.pressedMouseMove)&&(Gm.scale===false||Gm.scale&&!Gm.scale.mouseWheel),'dans le fil, le graphique est immobile (la molette fait défiler la page)');
await shot('carte');
// L'enveloppe d'autrefois (q2) : la carte, rien du JSON à l'écran.
await p.evaluate(()=>document.querySelector('#sf-p-q2 .swm-g').scrollIntoView({block:'center'}));
await p.waitForFunction(()=>!!document.querySelector('#sf-p-q2 .swm-g-c canvas'),null,{timeout:12000}).catch(()=>{});
const C2=await p.evaluate(()=>{const a=document.querySelector('#sf-p-q2');return {txt:a.innerText,tk:(a.querySelector('.swm-tk')||{}).innerText,R:(a.querySelector('.swm-rr>b')||{}).innerText,cv:!!a.querySelector('.swm-g-c canvas')}});
ok(C2.tk==='MGC'&&C2.R==='+1,3 R'&&C2.cv&&!/JDS|"v":2|\{"/.test(C2.txt)&&/L’or, tenu neuf nuits\./.test(C2.txt)&&series.includes('s=GC=F&p=1A'),'une position dans l’enveloppe du texte : sa carte et ses bougies (l’or), le texte seul, jamais le JSON');
// Le repartage : l'original en petit, sans graphique ; une action sans bougies : l'échelle.
await p.evaluate(()=>document.querySelector('#sf-p-q3').scrollIntoView({block:'center'}));await pause(500);
const C3=await p.evaluate(()=>{const a=document.querySelector('#sf-p-q3');return {h:(a.querySelector('.cm-rp-h')||{}).innerText||'',mini:!!a.querySelector('.cm-emb .swm-c.mini'),g:!!a.querySelector('.swm-g'),ld:!!a.querySelector('.cm-emb .swm-ld'),
  sortie:(a.querySelector('.swm-ld-s')||{}).innerText,sc:(a.querySelector('.swm-ld-s')||{}).className}});
ok(/Eyniss a repartagé la publication de SniperNQ/.test(C3.h)&&C3.mini&&!C3.g&&C3.ld&&C3.sortie==='7,580.00'&&/\bpos\b/.test(C3.sc),'un repartage : l’original en petit, sur son échelle (la sortie en étiquette verte), sans graphique');
await shot('repartage');
await p.evaluate(()=>document.querySelector('#sf-p-q4 .swm-g').scrollIntoView({block:'center'}));
await p.waitForFunction(()=>!!document.querySelector('#sf-p-q4 .swm-g-c.repli'),null,{timeout:12000}).catch(()=>{});
const C4=await p.evaluate(()=>{const a=document.querySelector('#sf-p-q4');return {rp:!!a.querySelector('.swm-g-c.repli .swm-ld'),etat:(a.querySelector('.swm-g-e')||{}).innerText||'',tk:(a.querySelector('.swm-tk')||{}).innerText,qte:(a.querySelector('.swm-q')||{}).innerText}});
ok(C4.rp&&/Bougies daily indisponibles/.test(C4.etat)&&C4.tk==='NVDA'&&C4.qte==='40 unités'&&series.includes('s=NVDA&p=1A'),'sans bougies (une action, source muette) : l’échelle de la position et la raison (« '+C4.etat+' »)');
await shot('echelle');await controle('les cartes de position');
const mt=await p.evaluate(()=>__cm.montants('.cm-liste,.cm-rac,.cm-compo,.cm-fil-rail'));
ok(!mt.length,'les publications, le raccourci, le compositeur et le rail : aucun montant hors d’une position publiée par son auteur'+(mt.length?' — '+mt.join(' | '):''));

// ═══ 4. « Agrandir » ═══
await p.evaluate(()=>document.querySelector('#sf-p-q1 .swm-ag').scrollIntoView({block:'center'}));await pause(300);
await p.click('#sf-p-q1 .swm-ag');
await p.waitForFunction(()=>!!document.querySelector('#cm-gv.on .swm-g-c canvas'),null,{timeout:12000}).catch(()=>{});
await pause(500);
const V0=await p.evaluate(()=>{const G=CM.g['gv:swm:q1'],r=G&&G.chart.timeScale().getVisibleLogicalRange();
  return {on:!!document.querySelector('#cm-gv.on'),cv:!!document.querySelector('#cm-gv .swm-g-c canvas'),foc:!!(document.activeElement&&document.activeElement.classList.contains('cm-gv-c')),
    t:(document.getElementById('cm-gv-t')||{}).innerText,per:[...document.querySelectorAll('#cm-gv .swm-gv-per button')].map(b=>b.innerText+(b.getAttribute('aria-checked')==='true'?'*':'')),
    niv:[...document.querySelectorAll('#cm-gv .swm-gv-li')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),leg:(document.querySelector('#cm-gv .swm-gv-leg')||{}).innerText||'',
    h:Math.round(document.querySelector('#cm-gv .swm-g-c').getBoundingClientRect().height),r:r?r.to-r.from:0,scroll:G&&G.chart.options().handleScroll}});
ok(V0.on&&V0.cv&&V0.foc&&/^Position MES short · SniperNQ$/.test(V0.t)&&V0.h>=240,'« Agrandir » : la grande vue ('+V0.h+' px), le focus dedans, « '+V0.t+' »');
ok(V0.per.join()==='La position*,3 mois,1 an'&&V0.niv.length===4&&/^Stop 7,760\.00 −1,0 R$/.test(V0.niv[0])&&/^Entrée 7,700\.00 0,0 R( mer\. 2 sept\. · 16:20)?$/.test(V0.niv[1])
  &&/^Cible 7,580\.00 \+2,0 R$/.test(V0.niv[2])&&/^Sortie · cible atteinte 7,580\.00 \+2,0 R( mar\. 8 sept\. · 17:30)?$/.test(V0.niv[3])&&(mobile||/16:20$/.test(V0.niv[1])),'les périodes ('+V0.per.join(' · ')+') et les niveaux en R : '+V0.niv.join(' | '));
ok(/O\s*[\d,.]+/.test(V0.leg)&&V0.scroll&&V0.scroll.mouseWheel===true,'la légende des bougies (« '+V0.leg.replace(/\s+/g,' ').slice(0,46)+'… »), le zoom et le défilement libres');
await shot('grand');await controle('la grande vue');
await p.focus('#cm-gv .swm-gv-per button[aria-checked=true]');await p.keyboard.press('ArrowRight');await pause(400);
const V1=await p.evaluate(()=>{const G=CM.g['gv:swm:q1'],r=G.chart.timeScale().getVisibleLogicalRange();return {sel:(document.querySelector('#cm-gv .swm-gv-per [aria-checked=true]')||{}).innerText,foc:document.activeElement.innerText,r:r.to-r.from}});
await p.keyboard.press('End');await pause(400);
const V2=await p.evaluate(()=>{const G=CM.g['gv:swm:q1'],r=G.chart.timeScale().getVisibleLogicalRange();return {sel:(document.querySelector('#cm-gv .swm-gv-per [aria-checked=true]')||{}).innerText,r:r.to-r.from,n:G.n}});
ok(V1.sel==='3 mois'&&V1.foc==='3 mois'&&V1.r>V0.r&&V2.sel==='1 an'&&V2.r>=V2.n-2,'au clavier : → « 3 mois » ('+Math.round(V1.r)+' séances, '+Math.round(V0.r)+' pour la position), Fin « 1 an » (toute l’année, '+V2.n+' séances), le focus suit');
await p.keyboard.press('Escape');await pause(400);
ok(await p.evaluate(()=>!document.querySelector('#cm-gv.on')&&!!document.activeElement&&document.activeElement.classList.contains('swm-ag')&&!Object.keys(CM.g).some(k=>/^gv:/.test(k))),'Échap ferme, le focus revient à « Agrandir », le graphique est libéré');
await p.evaluate(()=>swmPeriode('q1','pos',true));

// ═══ 5. Le raccourci et le compositeur ═══
await p.evaluate(()=>window.scrollTo(0,0));
await p.evaluate(()=>document.querySelector('.cm-rac [onclick^="swmRacPosition"]').click());
await p.waitForFunction(()=>!!document.querySelector('.cm-compo .swm-g[data-swm="compo"] .swm-g-c canvas'),null,{timeout:12000}).catch(()=>{});
const K0=await p.evaluate(()=>({att:sf.att,id:sf.spId,chip:(document.querySelector('.cm-compo .cm-chip[aria-pressed=true]')||{}).textContent||'',dans:(document.querySelector('.cm-compo-dans [aria-checked=true]')||{}).textContent||'',
  radios:[...document.querySelectorAll('.swm-pk-l [role=radio]')].map(b=>b.dataset.id+(b.getAttribute('aria-checked')==='true'?'*':'')),plus:(document.querySelector('.swm-pk>.cm-lien')||{}).textContent||'',
  cv:!!document.querySelector('.cm-compo .swm-g[data-swm="compo"] .swm-g-c canvas'),tk:(document.querySelector('.cm-compo .swm-tk')||{}).textContent,ag:!!document.querySelector('.cm-compo .swm-ag'),
  foc:document.activeElement&&document.activeElement.id}));
ok(K0.att==='position'&&K0.id==='f16'&&/Position/.test(K0.chip)&&/Position/.test(K0.dans)&&K0.foc==='sf-ta','« Partager » : ta dernière position jointe (f16), « Dans : Position », la main au champ');
ok(K0.radios.join()==='f16*,f3,f15,f14'&&/Voir les 12 autres/.test(K0.plus),'la liste de tes positions : la plus récente choisie d’office ('+K0.radios.join(', ')+'), « '+K0.plus+' »');
ok(K0.cv&&K0.tk==='MNQ'&&!K0.ag,'l’aperçu : la carte de la position et son graphique daily (les bougies du NQ), sans « Agrandir »');
await shot('compo');await controle('le compositeur, une position');
await p.fill('#sf-ta','Mon brouillon');
await p.focus('.swm-pk-l [role=radio][aria-checked=true]');await p.keyboard.press('ArrowDown');await pause(600);
const K1=await p.evaluate(()=>({id:sf.spId,foc:document.activeElement&&document.activeElement.dataset.id,chk:(document.querySelector('.swm-pk-l [aria-checked=true]')||{dataset:{}}).dataset.id,
  pl:[...document.querySelectorAll('.cm-compo-apercu .swm-pl')].map(x=>x.textContent).join(),ti:document.querySelectorAll('.swm-pk-l [tabindex="0"]').length,ta:document.getElementById('sf-ta').value}));
ok(K1.id==='f3'&&K1.foc==='f3'&&K1.chk==='f3'&&K1.pl==='MNQ,Short'&&K1.ti===1&&K1.ta==='Mon brouillon','au clavier : ↓ choisit la suivante (f3, MNQ short), le focus la suit, l’aperçu aussi ; le texte tapé reste');
await p.keyboard.press('Home');await pause(500);
ok(await p.evaluate(()=>sf.spId==='f16'&&document.activeElement.dataset.id==='f16'),'Début : la plus récente');
await p.evaluate(()=>document.querySelector('.swm-pk>.cm-lien').click());await pause(500);
ok(await p.evaluate(()=>document.querySelectorAll('.swm-pk-l [role=radio]').length)===16,'« Voir les 12 autres » : les 16 positions');
await p.evaluate(()=>document.querySelector('.swm-pk-l [data-id="f10"]').click());
await p.waitForFunction(()=>!!document.querySelector('.cm-compo .swm-g-c.repli'),null,{timeout:12000}).catch(()=>{});
ok(await p.evaluate(()=>sf.spId==='f10'&&document.querySelector('.cm-compo .swm-tk').textContent==='NVDA'&&!!document.querySelector('.cm-compo .swm-g-c.repli')),'une action hors compte choisie : son aperçu sur son échelle (pas de bougies)');
await p.evaluate(()=>swmChoisir('f16'));await pause(400);

// ═══ 6. Publier ═══
const dernier=()=>p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/x\d+$/.test(k)).sort((a,b)=>+a.slice(7)-+b.slice(7));const id=k.length?k[k.length-1].slice(6):null;return id?Object.assign({id},__db['posts/'+id]):null});
await p.fill('#sf-ta','Ma position de la semaine sur le #NQ.');
await p.click('.cm-compo .cm-publier');await pause(1800);
const X1=await dernier();
ok(X1&&X1.cat==='position'&&JSON.stringify(X1.sp)===JSON.stringify(P16)&&X1.texte==='Ma position de la semaine sur le #NQ.'&&!X1.s&&!X1.g&&!X1.type,
  'publiée : catégorie position, la position (sp) telle qu’emportée, le texte seul, ni séance ni graphique de séance');
ok(await p.evaluate(()=>(getUserData().social.partages||[])[0]==='pos:f16'),'elle compte dans tes partages (« pos:f16 »)');
const X1v=await p.evaluate(id=>{const a=document.getElementById('sf-p-'+id);return a?{premier:document.querySelector('.cm-liste .cm-post')===a,sec:sf.sec,tk:(a.querySelector('.swm-tk')||{}).textContent,R:(a.querySelector('.swm-rr>b')||{}).textContent,
  att:sf.att,ta:document.getElementById('sf-ta').value}:null},X1.id);
ok(X1v&&X1v.premier&&X1v.sec==='positions'&&X1v.tk==='MNQ'&&X1v.R==='+1,1 R'&&!X1v.att&&!X1v.ta,'elle paraît en tête de « Positions », la carte MNQ +1,1 R ; le compositeur se vide');
const rac2=await p.evaluate(()=>document.querySelector('.cm-rac').textContent.replace(/\s+/g,' ').trim());
ok(/^Ta position du 14 oct\. · MNQ short/.test(rac2)&&!/déjà partagée/.test(rac2)&&/\+1,4 R/.test(rac2),'le raccourci passe à la suivante pas encore partagée : « '+rac2.slice(0,64)+'… »');
await shot('publiee');
await p.evaluate(()=>cmJoindre('position'));await pause(500);
const K3=await p.evaluate(()=>({id:sf.spId,deja:((document.querySelector('.swm-pk-l [data-id="f16"] .cm-pk-deja')||{}).textContent||''),chip:(document.querySelector('.cm-compo .cm-chip[aria-pressed=true]')||{}).textContent||''}));
await p.evaluate(()=>cmJoindre('position'));await pause(400);
const K4=await p.evaluate(()=>({att:sf.att,pk:!!document.querySelector('.swm-pk'),chip:!!document.querySelector('.cm-compo .cm-chip[aria-pressed=true]')}));
ok(K3.id==='f3'&&K3.deja==='Déjà partagée'&&/Position/.test(K3.chip)&&K4.att===null&&!K4.pk&&!K4.chip,'la puce « Position » joint la plus récente pas encore partagée (f3 ; f16 « Déjà partagée »), un second clic la retire');

// ═══ 7. Refusée par les règles Firestore : l'enveloppe ═══
await p.evaluate(()=>{window.__ad=fbFns.addDoc;fbFns.addDoc=async(c,v)=>{if(c.path==='posts'&&('sp' in v||'cat' in v)){const e=new Error('denied');e.code='permission-denied';throw e}return window.__ad(c,v)}});
await p.evaluate(()=>document.querySelector('.cm-rac [onclick^="swmRacPosition"]').click());await pause(600);
await p.fill('#sf-ta','Le short de lundi, sorti mercredi.');
await p.click('.cm-compo .cm-publier');await pause(1800);
await p.evaluate(()=>{fbFns.addDoc=window.__ad});
const X2=await dernier();
const EV=await p.evaluate(x=>{
  const vieux=t=>{const i=t.indexOf(SF_MARQUE);if(i<0)return null;try{return JSON.parse(t.slice(i+SF_MARQUE.length))}catch(_){return null}};
  const vieuxTexte=t=>{const i=t.indexOf(SF_MARQUE);return i<0?t:t.slice(0,i).trim()};
  const E=cmEnv(x), cat=cmCat(x);
  // La version d'avant ce module (un onglet resté ouvert) : sans la catégorie « position », une analyse, rien qu'elle montre.
  const sauf=CM_CATS.position;delete CM_CATS.position;const y=JSON.parse(JSON.stringify(x));const catAvant=cmCat(y);CM_CATS.position=sauf;
  const hAvant=SWM.av.cmMediaHTML(JSON.parse(JSON.stringify(x)));
  return {plein:x.texte.indexOf(SF_MARQUE+'~')>0,vieux:vieux(x.texte),vt:vieuxTexte(x.texte),cat,spId:E.sp&&E.sp.id,sp:JSON.stringify(E.sp)===JSON.stringify(swmPayload('f3')),catAvant,
    avant:/swm-c|cm-act|cm-g\b|data-cmg/.test(hAvant),len:x.texte.length};
},X2);
ok(X2&&X2.id!==X1.id&&!('sp' in X2)&&!('cat' in X2)&&EV.plein&&EV.len<=1910,'refusée par les règles : republiée sans ses champs, la position dans l’enveloppe du texte (« ~ » après la marque, '+EV.len+' caractères)');
ok(EV.vieux===null&&EV.vt==='Le short de lundi, sorti mercredi.','l’ancienne version la lit sans se tromper : le texte seul, jamais une fausse séance');
ok(EV.cat==='position'&&EV.spId==='f3'&&EV.sp,'la nouvelle relit tout : catégorie position, la position f3');
ok(EV.catAvant==='analyse'&&!EV.avant,'la version d’avant ce module : une analyse, sans carte ni graphique');
const X2v=await p.evaluate(id=>{const a=document.getElementById('sf-p-'+id);return a?{c:!!a.querySelector('.swm-c'),txt:a.innerText}:null},X2.id);
ok(X2v&&X2v.c&&!/JDS|\{"v":2|"sp"/.test(X2v.txt)&&/Le short de lundi/.test(X2v.txt),'dans le fil : sa carte, rien de l’enveloppe à l’écran');
ok(await p.evaluate(()=>(getUserData().social.partages||[]).slice(0,2).join())==='pos:f3,pos:f16','elle compte aussi dans tes partages');

// ═══ 8. Les tuiles : mon mur, Explorer ═══
await p.evaluate(()=>{window.scrollTo(0,0);sfProfil(sfMoi())});await pause(1500);
const MU=await p.evaluate(()=>[...document.querySelectorAll('#cm-ig-c .cm-tuile.swm-t')].map(t=>({a:(t.querySelector('.swm-t-a')||{}).textContent,r:(t.querySelector('.swm-t-r')||{}).textContent,
  rc:(t.querySelector('.swm-t-r')||{}).className,s:(t.querySelector('.swm-t-s')||{}).textContent,lb:t.getAttribute('aria-label'),ld:!!t.querySelector('.swm-ld.court')})));
ok(MU.length===2&&MU.every(t=>t.a==='MNQ'&&/\bpos\b/.test(t.rc)&&t.ld&&/^Position MNQ (long|short) de TomJedusor : \+1,[14] R · 0 respect, 0 commentaire$/.test(t.lb))
  &&MU.map(t=>t.s+' '+t.r).sort().join()==='Long +1,1 R,Short +1,4 R','mon mur : mes deux positions en tuiles (l’actif, le R, le sens, son échelle) — '+MU.map(t=>t.a+' '+t.s+' '+t.r).join(' · '));
await p.evaluate(()=>document.querySelector('#cm-ig-c .swm-t').scrollIntoView({block:'center'}));await pause(300);
await shot('mur');await controle('mon mur');
await p.evaluate(()=>{window.scrollTo(0,0);socOnglet('explorer')});await pause(1300);
const XP=await p.evaluate(()=>[...document.querySelectorAll('.cm-xp-mo .cm-tuile.swm-t')].map(t=>t.dataset.pid));
ok(XP.slice().sort().join()==='q1,q2,q4','Explorer : les positions des autres dans la mosaïque ('+XP.join(', ')+' ; un repartage n’y est pas)');
await p.evaluate(()=>{const t=document.querySelector('.cm-xp-mo .cm-tuile.swm-t[data-pid="q2"]');t.scrollIntoView({block:'center'});t.click()});
await p.waitForFunction(()=>!!document.querySelector('#cm-pv.on .swm-g-c canvas,#cm-pv.on .swm-g-c.repli'),null,{timeout:12000}).catch(()=>{});
ok(await p.evaluate(()=>!!document.querySelector('#cm-pv.on .cm-post .swm-c')&&!!document.querySelector('#cm-pv.on .swm-g-c canvas')),'une tuile : la publication en grand, sa carte et ses bougies (l’or)');
await shot('pv');await controle('la publication en grand');
await p.keyboard.press('Escape');await pause(400);
ok(await p.evaluate(()=>!document.querySelector('#cm-pv.on')),'Échap la referme');

// ═══ 9. Le pouls, le pupitre, le rail, les stories, copier le résumé ═══
await p.evaluate(()=>{window.scrollTo(0,0);socOnglet('fil')});await pause(1200);
const RL=await p.evaluate(()=>({pouls:cmPoulsTxt(socPost('q1')),ic:cmPoulsIc(socPost('q1')),pSeance:cmPoulsTxt(socPost('p0'),sfPayload(socPost('p0'))),pRep:cmPoulsTxt(socPost('q3')),instr:document.getElementById('cm-s-instr').textContent.replace(/\s+/g,' '),
  sem:(document.querySelector('.cm-fil-rail .swm-sem')||{}).textContent||'',bouton:((document.querySelector('.cm-fil-rail .swm-sem .cm-btn')||{}).textContent||'').trim(),
  barres:[...document.querySelectorAll('.cm-fil-rail .swm-sem .cm-barres i')].map(i=>i.className),
  st:(()=>{const s=sf.stories;sf.stories=[];const h=sfStoriesHTML();sf.stories=s;return h})(),
  attendu:(()=>{const L=swgFermees(getUserData(),{de:'2026-10-12',a:'2026-10-18'});return {n:L.length,R:L.reduce((s,x)=>s+(x.R||0),0)}})()}));
ok(RL.pouls==='a partagé une position'&&RL.ic==='calques'&&RL.pSeance==='a publié sa séance'&&RL.pRep==='a repartagé une publication','le pouls : « a partagé une position » (une séance reste une séance, un repartage un repartage)');
ok(/dont 5 positions/.test(RL.instr),'le pupitre, en Swing : « '+(RL.instr.match(/Posts aujourd’hui ?\d+ ?[^P]*/)||[''])[0].trim()+' »');
const Rsem='+'+RL.attendu.R.toFixed(1).replace('.',',')+' R';
ok(RL.attendu.n===2&&/Ta semaine ?2 positions · 2 gagnantes/.test(RL.sem)&&RL.sem.includes(Rsem)&&/R total/.test(RL.sem)&&RL.bouton==='Partager ma position'&&RL.barres.filter(c=>c==='g').length===1&&!RL.barres.some(c=>c==='r'),
  'le rail, ta semaine en positions : 2 positions, '+Rsem+', une barre verte (mercredi), « Partager ma position »');
ok(/<b>Ta position<\/b><em>Partager<\/em>/.test(RL.st),'les stories : « Ta position · Partager » quand tu n’as pas de story');
await p.evaluate(()=>{window.__copie='';navigator.clipboard.writeText=async t=>{window.__copie=t};navigator.share=undefined;sfPartager('q1')});await pause(300);
const copie=await p.evaluate(()=>window.__copie);
ok(/^SniperNQ · Position MES short · \+2,0 R · \+\$1,192 · 6 nuits · 1 week-end\nMon short sur le S&P, tenu tout le week-end\. #swing\n— Minotor Trading · minotortrading\.com$/.test(copie),'« Copier le résumé » d’une position : « '+copie.split('\n')[0]+' »');
if(!mobile){await p.evaluate(()=>document.querySelector('.cm-fil-rail .swm-sem').scrollIntoView({block:'center'}));await shot('rail')}
// La section Positions vide (une communauté sans positions) : elle dit quoi faire.
const VID=await p.evaluate(()=>{const s=soc.posts;soc.posts=s.filter(x=>cmCat(x)!=='position');sf.sec='positions';renderCommu();
  const t=(document.querySelector('.cm-liste>.cm-vide')||{}).textContent||'';soc.posts=s;sf.sec='tout';renderCommu();return t.replace(/\s+/g,' ').trim()});
ok(/Les positions partagées de la communauté arrivent ici/.test(VID),'sans position partagée, la section le dit : « '+VID.slice(0,70)+'… »');

// ═══ 10. La bascule : le Fil d'avant, à l'identique ═══
await p.evaluate(()=>{window.scrollTo(0,0);cmSecChoisir('positions');cmJoindre('position')});await pause(500);
await p.evaluate(()=>jdModeChoisir('scalping',{focus:true,aller:true}));await pause(1800);
const B1=await fil();
const B1v=await p.evaluate(()=>({vue:currentView,sec:sf.sec,att:sf.att,dans:sf.dans,mode:jdMode(),pk:!!document.querySelector('.cm-compo .swm-pk'),seance:!!document.querySelector('.cm-compo .cm-pk')}));
ok(B1v.vue==='commu'&&B1v.mode==='scalping','la bascule de la barre du haut redessine la Communauté sur place (elle ne part pas au tableau de bord)');
ok(B1.secs.join('|')===SC0.secs.join('|')&&B1.chips.join('|')===SC0.chips.join('|')&&B1.dans.join('|')===SC0.dans.join('|')&&B1.ph===SC0.ph,'en Scalping : les sections, les puces, « Dans » et le champ d’avant');
ok(B1v.sec==='seances'&&B1v.att==='seance'&&B1v.dans==='seance'&&B1.sel===SC0s.sel&&!B1v.pk&&B1v.seance,'ce qui était choisi passe d’un mode à l’autre : « Positions » → « Séances », la position jointe → ta séance');
const rac3=await p.evaluate(()=>document.querySelector('.cm-rac').outerHTML);
ok(JSON.stringify(B1.posts)===JSON.stringify(SC0s.posts)&&rac3===SC0rac,'« Séances » : les mêmes publications et le même raccourci qu’avant le Swing');
ok(/dont \d+ séances?|aucune séance publiée/.test(B1.instr)&&B1.sem===SC0.sem,'le pupitre recompte les séances, le rail redevient « Ta semaine » d’avant');
await p.evaluate(()=>{cmDetacher();cmSecChoisir('tout')});await pause(600);
ok(await p.evaluate(()=>!!document.querySelector('#sf-p-q1 .swm-c')&&![...document.querySelectorAll('.cm-secs button')].some(b=>/Positions/.test(b.textContent))),'en Scalping, les positions des autres restent lisibles dans « Tout »');
await shot('retour');
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(900);
const B2=await fil();
ok(B2.secs.join('|')==='Tout|Positions|Payouts|Analyses'&&B2.chips[0]==='Position'&&/dont \d+ positions?/.test(B2.instr),'et retour en Swing : ses sections, sa puce, son pupitre');

// ═══ 11. Rien de natif ═══
ok(await p.evaluate(()=>!document.querySelector('#view-commu [title],#cm-pv [title],#cm-gv [title],#sf-prof [title]')),'aucune bulle title');
ok(natives===0,'aucune boîte native');
console.log(errs.length?errs.slice(0,8).join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
