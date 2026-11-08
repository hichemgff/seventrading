// L'horloge de ta position (outils/trading/horloge.js ; une des idées de la synchro Tradovate, 18 octobre 2026 : « Dès que
// tu entres, un anneau se remplit avec le temps passé en position, posé sur tes propres durées : « En position depuis
// 6 min · tes gagnants durent 2 min, tes perdants 9 min » ») : les positions arrivent comme l'extension 0.5 les envoie
// (le message « positions »), l'horloge de Playwright fait passer le temps. On vérifie : rien sans position ni hors du Mode
// Trading ; l'îlot (en bas à gauche, ne prend pas la souris), sa phrase, la position et le compte, tes durées (le compte,
// puis tous tes comptes) ; l'anneau qui se remplit (gris), le cran de tes gagnants, l'ambre au-delà de tes gagnants puis de
// tes perdants (l'anneau plein) ; ce qu'entend un lecteur d'écran ; une position copiée sur trois comptes (« ×3 comptes »),
// « +1 » pour une autre ; une position d'un autre jour ; à plat ; un onglet Tradovate muet (2 min 30) ; la salle qui
// change de format ; fermer et rouvrir ; des gagnants plus longs que tes perdants (pas d'ambre) ; pas assez de trades ;
// la synchro en pause ; aucun title, rien de natif.
//   node mthorloge.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8495+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/mth_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les sources du Mode Trading : muettes (la salle tient sans elles) ; l'agenda reste celui de base.mjs.
await p.route(/\/api\/(?!agenda)/,r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
await empireGros(p);
const T0=Date.parse('2026-10-16T13:40:00Z');           // un vendredi, 15:40 à Paris : la séance de Wall Street
await p.clock.install({time:T0});
const run=ms=>p.clock.runFor(ms);
const C=await p.evaluate(()=>{
  const A=getUserData().accounts, act=Object.keys(A).filter(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');
  const [a,b,c]=act;
  // Aucun carnet ailleurs ; sur le premier compte, six gagnants (de 100 à 160 s) et six perdants (de 400 à 700 s).
  Object.keys(A).forEach(k=>{['challenge','funded'].forEach(ph=>{if(A[k][ph])delete A[k][ph].tv})});
  const T=(i,sec,brut)=>({id:'f'+i+'-g'+i,sym:'MNQZ6',qty:1,sens:'L',ent:21000,sor:21000+brut/2,brut,date:'2026-10-1'+(i%6),t0:'15:3'+(i%10)+':00',t1:'15:4'+(i%10)+':00',sec,o:'x'});
  const L=[];[100,120,130,140,150,160].forEach((s,i)=>L.push(T(i,s,50)));[400,500,540,560,600,700].forEach((s,i)=>L.push(T(i+6,s,-60)));
  A[a].challenge.tv={frais:1.3,trades:L,fraisJour:{}};
  getUserData().tvFuseau='Europe/Paris';
  // (la synchro n'est qu'au compte de Hichem, tvxAutorise : la section 13 refait le tour avec un autre membre)
  window.fbFns=null;currentUser={uid:'u-mth',email:'hichemgff@gmail.com'};
  try{localStorage.removeItem('jd-tvx-on');localStorage.removeItem('jd-mt')}catch(e){}
  tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
  window.postMessage({source:'minotor-tvx-ext',type:'comptes',liste:[
    {cle:'demo|91',env:'demo',id:91,nom:'APEX-91'},{cle:'demo|92',env:'demo',id:92,nom:'APEX-92'},{cle:'demo|93',env:'demo',id:93,nom:'APEX-93'}]},location.origin);
  return {a,b,c,na:nomDe(a),nb:nomDe(b),nc:nomDe(c)};
});
await run(400);
await p.evaluate(C=>{tvxLierCle('demo|91',C.a);tvxLierCle('demo|92',C.b);tvxLierCle('demo|93',C.c)},C);await run(400);
// Ce que l'extension envoie : {cle : {at, liste}} ; t0 = l'heure d'ouverture (ms), null pour une position d'un autre jour.
const pos=(P)=>p.evaluate(P=>{const o={};Object.keys(P).forEach(k=>{o[k]={at:Date.now(),liste:P[k]}});window.postMessage({source:'minotor-tvx-ext',type:'positions',positions:o},location.origin)},P);
const ilot=()=>p.evaluate(()=>{const e=document.getElementById('mt-hor');if(!e)return null;const q=s=>e.querySelector(s);const r=e.getBoundingClientRect();
  const arc=q('.mth-arc'),cs=arc?getComputedStyle(arc):null,da=arc?String(arc.style.strokeDasharray||arc.getAttribute('stroke-dasharray')).split(/[ ,]+/).map(parseFloat):[0,1];
  return {d:(q('.mth-d')||{}).textContent,c:(q('.mth-c')||{}).textContent,etat:q('.mth-etat')&&!q('.mth-etat').hidden?q('.mth-etat').textContent:'',
    l2:(q('.mth-l2')||{}).textContent,pos:(q('.mth-pos')||{}).textContent,qui:(q('.mth-qui')||{}).textContent,quiTip:q('.mth-qui')?q('.mth-qui').getAttribute('data-tip'):null,
    dur:(q('.mth-dur')||{}).textContent,plus:q('.mth-plus')?{t:q('.mth-plus').textContent,tip:q('.mth-plus').getAttribute('data-tip')}:null,
    ora:e.classList.contains('ora'),stroke:cs?cs.stroke:'',frac:da[0]/(2*Math.PI*19),crans:e.querySelectorAll('.mth-cran').length,
    r:{l:Math.round(r.left),t:Math.round(r.top),b:Math.round(r.bottom),rt:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)},
    z:getComputedStyle(e).zIndex,on:document.documentElement.classList.contains('mth-on'),
    clic:(()=>{const x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(x&&x.closest('#mt-hor'))})(),
    vif:(document.getElementById('mt-vif-p')||{}).textContent||'',titres:document.querySelectorAll('#mt-hor [title]').length,
    deborde:e.scrollWidth>e.clientWidth+1||r.right>innerWidth+1||r.left<-1}});
const ouvre=async()=>{await p.evaluate(()=>mtOuvrir());await run(1600)};

// ── 1. Rien sans position ; rien hors du Mode Trading ──
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21034.25,vpp:2,t0:T0-30000}]});await run(400);
ok(!(await ilot()),'une position ouverte, mais le Mode Trading est fermé : rien');
await pos({'demo|91':[]});await run(300);
await ouvre();
ok(!(await ilot()),'le Mode Trading ouvert, à plat : pas d’horloge');

// ── 2. Tu entres : l'îlot ──
let t0=await p.evaluate(()=>Date.now())-30000;
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21034.25,vpp:2,t0}]});await run(1100);
let I=await ilot();
ok(I&&/^En position depuis 3[01] s$/.test(I.d)&&/^0:3[01]$/.test(I.c),'l’îlot : « '+(I&&I.d)+' », '+(I&&I.c)+' au centre de l’anneau');
ok(I&&I.pos==='Long 2 MNQ à 21,034.25'&&I.qui===C.na,'la position et le compte : « '+(I&&I.pos)+' · '+(I&&I.qui)+' »');
ok(I&&I.dur==='Tes gagnants durent 2 min, tes perdants 9 min','tes durées, sur ce compte : « '+(I&&I.dur)+' »');
ok(I&&!I.ora&&I.stroke==='rgb(174, 174, 178)'&&I.frac>0.04&&I.frac<0.08,'l’anneau se remplit, en gris (part '+(I&&I.frac.toFixed(3))+' du tour : 31 s sur tes 9 min de perdants)');
ok(I&&I.crans===1,'un cran marque la durée de tes gagnants');
ok(I&&I.vif.includes('Position ouverte : Long 2 MNQ à 21,034.25')&&I.vif.includes('Tes gagnants durent 2 min, tes perdants 9 min'),'un lecteur d’écran l’entend : « '+(I&&I.vif.replace(/​/g,''))+' »');
ok(I&&!I.clic,'l’îlot ne prend pas la souris : le bloc dessous reste cliquable');
ok(I&&I.on&&I.z==='28'&&I.titres===0&&!I.deborde,'html.mth-on, sous les bulles (z-index 28), aucun title, rien ne déborde');
if(mobile)ok(I&&I.r.l===12&&W-I.r.rt===12&&H-I.r.b===12,'au téléphone : sur toute la largeur, en bas (12 px des bords)');
else ok(I&&I.r.l===20&&H-I.r.b===20&&I.r.w<=600,'en bas à gauche (20 px des bords, '+(I&&I.r.w)+' px de large)');
{const g=await p.evaluate(()=>({pad:getComputedStyle(document.getElementById('mt-grille')).paddingBottom,bl:getComputedStyle(document.getElementById('mt-bulles')).bottom}));
 ok(parseFloat(g.pad)>=100,'les derniers blocs restent atteignables au-dessus de l’îlot (marge du bas : '+g.pad+')');
 if(mobile||W<1000)ok(parseFloat(g.bl)>=96,'les bulles de l’assistant passent au-dessus de l’îlot ('+g.bl+')');}
await shot('entre');

// ── 3. Le temps passe : au-delà de tes gagnants (l'ambre), puis de tes perdants (l'anneau plein) ──
// L'extension redit la position chaque minute ; on la redit aussi (sinon elle passerait pour muette au bout de 2 min 30).
const passer=async(sec)=>{let r=sec*1000;while(r>0){const d=Math.min(60000,r);await run(d);r-=d;await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21034.25,vpp:2,t0}]})}await run(1100)};
await passer(105);
I=await ilot();
ok(I&&I.d==='En position depuis 2 min'&&I.etat==='Au-delà de tes gagnants'&&I.ora,'à 2 min 17 : « Au-delà de tes gagnants », l’anneau passe à l’ambre');
ok(I&&I.stroke==='rgb(245, 165, 36)','… l’ambre des alertes de la salle (jamais le rouge d’une perte)');
ok(I&&/Au-delà de tes gagnants : 2 min en position/.test(I.vif),'un lecteur d’écran entend le changement : « '+(I&&I.vif.replace(/​/g,''))+' »');
await shot('gagnants');
await passer(420);
I=await ilot();
ok(I&&I.etat==='Au-delà de tes perdants'&&I.ora&&I.frac>0.999,'à '+(I&&I.d)+' : « Au-delà de tes perdants », l’anneau plein');
ok(I&&/^9:\d\d$/.test(I.c),'… le temps au centre ('+(I&&I.c)+')');

// ── 4. Une position copiée sur trois comptes, et une autre ──
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21034.25,vpp:2,t0}],
  'demo|92':[{cid:92,cnom:'APEX-92',env:'demo',sym:'MNQZ6',q:2,px:21034.5,vpp:2,t0:t0+2000},{cid:92,cnom:'APEX-92',env:'demo',sym:'MESZ6',q:-1,px:5810.25,vpp:5,t0:t0+400000}],
  'demo|93':[{cid:93,cnom:'APEX-93',env:'demo',sym:'MNQZ6',q:2,px:21034.25,vpp:2,t0:t0+3000}]});await run(1100);
I=await ilot();
ok(I&&I.qui==='×3 comptes'&&I.quiTip===[C.na,C.nb,C.nc].join(' · '),'la même position sur trois comptes : « ×3 comptes » (bulle : '+(I&&I.quiTip)+')');
ok(I&&I.pos==='Long 2 MNQ à 21,034.25','… une seule fois : « '+(I&&I.pos)+' »');
ok(I&&I.plus&&I.plus.t==='+1'&&I.plus.tip==='Short 1 MES · '+C.nb,'une autre position : « +1 » (bulle : '+(I&&I.plus&&I.plus.tip)+')');
ok(I&&!/Position ouverte/.test(I.vif),'un compte de plus sur la même position : rien de redit au lecteur d’écran');
{const tip=await p.evaluate(()=>{const e=document.querySelector('#mt-hor .mth-plus'),r=e.getBoundingClientRect(),x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(x&&x.closest('.mth-plus'))});
 ok(tip,'« +1 » prend la souris pour sa bulle');}
await shot('trois');

// ── 5. Une position d'un autre jour (sans exécution qui l'ouvre aujourd'hui) passe en tête ──
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:2,px:21034.25,vpp:2,t0}],'demo|92':[],'demo|93':[{cid:93,cnom:'APEX-93',env:'demo',sym:'MGCZ6',q:1,px:2410.4,vpp:10,t0:null}]});await run(1100);
I=await ilot();
ok(I&&I.d==='En position depuis un autre jour'&&I.c==='—'&&I.frac===0&&!I.ora,'une position d’un autre jour : « En position depuis un autre jour », l’anneau vide');
ok(I&&I.pos==='Long 1 MGC à 2,410.4'&&I.qui===C.nc&&I.plus&&I.plus.t==='+1','… la plus ancienne en tête (« '+(I&&I.pos)+' · '+(I&&I.qui)+' »), « '+(I&&I.plus&&I.plus.t)+' » pour l’autre');

// ── 6. À plat ──
await pos({'demo|91':[],'demo|92':[],'demo|93':[]});await run(1100);
I=await ilot();
ok(!I&&!(await p.evaluate(()=>document.documentElement.classList.contains('mth-on'))),'à plat : l’îlot s’en va');
ok(/Plus de position ouverte/.test(await p.evaluate(()=>document.getElementById('mt-vif-p').textContent)),'… un lecteur d’écran l’entend');

// ── 7. L'onglet Tradovate se tait : au bout de 2 min 30, l'horloge s'en va ──
t0=await p.evaluate(()=>Date.now())-5000;
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:1,px:21100,vpp:2,t0}]});await run(1100);
ok(!!(await ilot()),'une nouvelle position : l’îlot revient');
await run(140000);ok(!!(await ilot()),'2 min 20 sans nouvelles : il reste');
await run(12000);ok(!(await ilot()),'2 min 32 sans nouvelles : l’onglet Tradovate ne dit plus rien, l’horloge s’en va');

// ── 8. La salle change de format ; fermer et rouvrir ──
t0=await p.evaluate(()=>Date.now())-65000;
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:1,px:21100,vpp:2,t0}]});await run(1100);
await p.evaluate(()=>mtFormat(mtPref().format==='mur'?'colonne':'mur'));await run(1100);
I=await ilot();
ok(I&&I.d==='En position depuis 1 min','la salle redessinée (autre format) : l’îlot revient tout seul');
await p.evaluate(()=>mtFermer());await run(500);
ok(!(await ilot())&&!(await p.evaluate(()=>document.documentElement.classList.contains('mth-on'))),'le Mode Trading fermé : plus d’horloge');
await ouvre();
I=await ilot();
ok(I&&/^1:\d\d$/.test(I.c),'rouvert, la position toujours ouverte : l’horloge reprend ('+(I&&I.c)+')');

// ── 9. Tes gagnants durent plus que tes perdants : pas d'avertissement ──
await p.evaluate(C=>{const L=getUserData().accounts[C.a].challenge.tv.trades;L.forEach(t=>{t.sec=t.brut>0?t.sec*5:Math.round(t.sec/5)});MTH.dur={}},C);
t0=await p.evaluate(()=>Date.now())-700000;
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:1,px:21100,vpp:2,t0}]});await run(1100);
I=await ilot();
ok(I&&I.dur==='Tes gagnants durent 11 min, tes perdants 2 min'&&I.etat==='Au-delà de ta durée habituelle'&&!I.ora,'des gagnants plus longs : « '+(I&&I.etat)+' », sans ambre');

// ── 10. Pas assez de trades : sur tous tes comptes, puis rien ──
await p.evaluate(C=>{const A=getUserData().accounts;A[C.b].challenge.tv={frais:1.3,trades:A[C.a].challenge.tv.trades.slice(),fraisJour:{}};A[C.a].challenge.tv.trades=A[C.a].challenge.tv.trades.slice(0,3);MTH.dur={}},C);
await run(1100);I=await ilot();
ok(I&&I.dur==='Tes gagnants durent 11 min, tes perdants 2 min (tous tes comptes)','trop peu de trades sur ce compte : tes durées sur tous tes comptes');
await p.evaluate(C=>{const A=getUserData().accounts;A[C.b].challenge.tv.trades=[];MTH.dur={}},C);
t0=await p.evaluate(()=>Date.now())-120000;
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:-3,px:21090,vpp:2,t0}]});await run(1100);
I=await ilot();
ok(I&&I.dur==='Pas encore assez de trades pour tes durées'&&I.crans===0&&!I.etat&&I.frac>0.19&&I.frac<0.21,'pas assez de trades : « '+(I&&I.dur)+' », l’anneau sur 10 min, sans cran');
ok(I&&I.pos==='Short 3 MNQ à 21,090','… un short : « '+(I&&I.pos)+' »');

// ── 11. La synchro en pause sur cet appareil : plus d'horloge ──
await p.evaluate(()=>{localStorage.setItem('jd-tvx-on','0')});await run(1100);
ok(!(await ilot()),'la synchro en pause : plus d’horloge');
await p.evaluate(()=>{localStorage.removeItem('jd-tvx-on')});
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:-3,px:21090,vpp:2,t0}]});await run(1100);
ok(!!(await ilot()),'… reprise : elle revient');

// ── 12. Mouvement réduit : l'îlot arrive sans animation ──
await pos({'demo|91':[]});await run(600);
await p.evaluate(()=>document.documentElement.classList.add('v2-calme'));
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:1,px:21100,vpp:2,t0}]});await run(300);
ok(await p.evaluate(()=>{const e=document.getElementById('mt-hor');return !!e&&getComputedStyle(e).animationName==='none'&&getComputedStyle(e.querySelector('.mth-arc')).transitionDuration.split(',').every(x=>parseFloat(x)===0)}),'mouvement réduit : ni animation d’arrivée ni transition de l’anneau');
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));

// ── 13. La synchro n'est qu'au compte de Hichem (31 octobre 2026) : pour un autre membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), pas d'horloge ──
for(const em of ['t@e.fr','eyniss.bouzned@outlook.fr']){
  const qui=em==='t@e.fr'?'un membre':'l’adresse voisine d’un admin';
  await p.evaluate(e=>{currentUser=Object.assign({},currentUser,{email:e});tvxDemarrer();mtFermer();mtOuvrir()},em);await run(1600);
  await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:1,px:21100,vpp:2,t0}]});await run(1100);
  ok(!(await ilot())&&!(await p.evaluate(()=>document.documentElement.classList.contains('mth-on'))),qui+' : une position arrive, le Mode Trading ouvert : pas d’horloge');
  ok(await p.evaluate(()=>MTH.t===null&&tvxPositions().length===0),qui+' : ni minuterie de l’horloge, ni position gardée');
}
await p.evaluate(()=>{try{mtFermer()}catch(e){}});

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
