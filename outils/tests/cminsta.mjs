// La Communauté façon Instagram (18 octobre 2026) : le Fil en sections (Tout · Séances · Payouts · Analyses, et Macro ·
// Micro), partager en un ou deux clics (sa séance — son graphique relié au compte —, un payout ou un challenge validé et
// leur certificat, une annonce, une news), plusieurs images (le carrousel, la visionneuse), le graphique qu'on agrandit,
// noter une séance (une à cinq étoiles), la repartager, Explorer (trouver ses traders : pseudo, numéro, autour de moi,
// contacts ; les plus suivis, les plus performants, la mosaïque), une publication en grand.
//   node cminsta.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,b,errs,fin}=await ouvrir(8460+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/cmi_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les bougies du contrat (le graphique relié au compte), l'agenda et le fil des news (le partage d'une actu macro).
const bougies=[];
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()); bougies.push(u.searchParams.get('sym')+' '+u.searchParams.get('tf'));
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a');
  const B=[];for(let t=de;t<=a;t+=pas){const o=21400+Math.sin(t/2400)*60;const c=21400+Math.sin((t+pas)/2400)*60;B.push([t,o,Math.max(o,c)+4,Math.min(o,c)-4,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:B})});
});
const NOW=Date.now();
await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:NOW,faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}],evts:[
  {id:'ff-cpi',titre:'CPI m/m',pays:'USD',ts:NOW+3*36e5,impact:'High',prevu:'0.3%',prec:'0.4%'},
  {id:'ff-ecb',titre:'Main Refinancing Rate',pays:'EUR',ts:NOW+26*36e5,impact:'High',prevu:'2.15%',prec:'2.15%'},
  {id:'ff-nfp',titre:'Non-Farm Employment Change',pays:'USD',ts:NOW+50*36e5,impact:'High',prevu:'150K',prec:'142K'}]})}));
await p.route(/\/api\/fil/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:NOW,rg:1,tr:1,titres:[
  {id:'n1',t:"Fed's Waller: a rate cut in December is likely",f:'Waller (Fed) : une baisse de taux en décembre est probable',d:NOW-20*6e4,r:1},
  {id:'n2',t:'NVIDIA shares rise 3% in premarket trading',f:'L’action NVIDIA gagne 3 % avant l’ouverture',d:NOW-50*6e4}]})}));
await p.context().grantPermissions(['geolocation']);
await p.context().setGeolocation({latitude:48.8566,longitude:2.3522});
await empireGros(p);await communaute(p,{});
// La communauté d'aujourd'hui : une publication de chaque sorte.
await p.evaluate(()=>{
  const db=__db, auj=todayISO(), now=Date.now(), img=db['postImg/p2'].data;
  const T=(h,m,e,s,sens,q,net)=>[String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':00',String(h).padStart(2,'0')+':'+String(m+6).padStart(2,'0')+':00',e,s,sens,q,net,360].join('|');
  db['posts/p6']={uid:'u6',pseudo:'QuantKid',texte:'Deuxième payout chez Topstep, certificat à l’appui. #payout',img:true,cree:now-40*6e4,votes:{u2:{l:true}},nCom:0,cat:'payout',
    pay:{id:'qp1',f:'Topstep',c:'Topstep 50K',v:2150,d:auj,n:2,cert:true}};
  db['postImg/p6']={uid:'u6',data:img};
  db['posts/p7']={uid:'u7',pseudo:'Yasmine_F',texte:'Le CPI tombe à 14:30 : je coupe tout 5 minutes avant.',img:false,cree:now-70*6e4,votes:{},nCom:0,cat:'macro',
    ev:{k:'annonce',id:'ff-cpi',t:'CPI m/m',j:auj,h:'14:30',pays:'USD',imp:'High',pr:'0.3%',pc:'0.4%',v:'double',th:'Inflation',gl:'Inflation sur un mois'}};
  db['posts/p8']={uid:'u2',pseudo:'Eyniss',texte:'NVDA casse ses plus hauts : le Nasdaq suit ?',img:false,cree:now-90*6e4,votes:{},nCom:0,cat:'micro'};
  db['posts/p9']={uid:'u4',pseudo:'LeaScalp',texte:'Mes trois niveaux de la semaine, en trois images.',img:true,ni:3,cree:now-110*6e4,votes:{},nCom:0,cat:'analyse'};
  db['postImg/p9']={uid:'u4',data:img};db['postImg/p9_2']={uid:'u4',data:img};db['postImg/p9_3']={uid:'u4',data:img};
  db['posts/p10']={uid:'u3',pseudo:'SniperNQ',texte:'Mon graphique du jour, trades sur les vraies bougies.',img:false,cree:now-130*6e4,votes:{u5:{l:true,n:5}},nCom:0,cat:'seance',
    g:{iso:auj,k:'APX',cpt:'Apex 100K',f:'Apex',sym:'MNQ',tz:'P',n:3,net:182,t:[T(9,35,21400,21412,'L',1,24),T(10,5,21420,21395,'S',2,100),T(10,48,21390,21405,'L',1,30)]}};
  db['posts/p11']={uid:'u5',pseudo:'Marco.ES',texte:'Regardez cette ouverture.',img:false,cree:now-150*6e4,votes:{},nCom:0,cat:'seance',rp:{pid:'p0',uid:'u3',pseudo:'SniperNQ',cat:'seance'}};
  // Une publication dont les champs nouveaux ont été refusés : tout est dans l'enveloppe du texte.
  db['posts/p12']={uid:'u6',pseudo:'QuantKid',texte:cmEnvTexte('Les semis tirent le marché ce matin.',{cat:'micro'},null),img:false,cree:now-170*6e4,votes:{},nCom:0};
  db['public/u4'].geo={la:48.9,lo:2.4};
  db['public/u7'].ville='Lyon, France';
  // Mon dernier payout a son certificat (rangé dans le coffre-fort, relié au payout).
  const d=getUserData(), P=d.accounting.payouts.slice().sort((a,b)=>a.date<b.date?1:-1);
  d.vault=(d.vault||[]).concat([{id:'cert-moi',name:'certificat.pdf',type:'application/pdf',size:1000,added:P[0].date,date:P[0].date,propfirm:P[0].propfirm,account:P[0].account,amount:P[0].amount,payout:P[0].id,doc:'preuve'}]);
  window.__pay0=P[0].id;
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
});
await p.waitForTimeout(2600);
await poserControles(p,'.cm-xp,#cm-pv.on,#cm-gv.on');
const controle=controleur(p,ok,mobile);
const dernier=()=>p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/x\d+$/.test(k)).sort((a,b)=>+a.slice(7)-+b.slice(7));const id=k.length?k[k.length-1].slice(6):null;return id?Object.assign({id},__db['posts/'+id]):null});

// ═══ 1. Les sections du Fil ═══
const sec=async v=>{await p.evaluate(v=>cmSecChoisir(v),v);await p.waitForTimeout(500);
  return p.evaluate(()=>({n:document.querySelectorAll('.cm-liste .cm-post').length,cats:[...document.querySelectorAll('.cm-liste .cm-post')].map(a=>a.dataset.cat),
    sel:(document.querySelector('.cm-secs [aria-selected=true]')||{}).innerText,rac:!!document.querySelector('.cm-rac')}))};
const tout=await sec('tout');
ok(tout.n===11&&!tout.rac,'Tout : les 11 publications, pas de raccourci');
const ss=await sec('seances');
ok(ss.n===4&&ss.cats.every(c=>c==='seance')&&ss.rac&&/Séances/.test(ss.sel),'Séances : '+ss.n+' publications (séance, graphique, repartage d’une séance), le raccourci « partager »');
await shot('seances');await controle('les séances');
const sp=await sec('payouts');
ok(sp.n===2&&sp.cats.every(c=>c==='payout'||c==='challenge')&&sp.rac,'Payouts : '+sp.n+' publications');
const sa=await sec('analyses');
ok(sa.n===5&&sa.cats.every(c=>/macro|micro|analyse/.test(c))&&await p.evaluate(()=>!!document.querySelector('.cm-ana')),'Analyses : '+sa.n+' publications et le choix Macro · Micro');
await p.evaluate(()=>{sf.ana='micro';renderCommu()});await p.waitForTimeout(400);
const mi=await p.evaluate(()=>[...document.querySelectorAll('.cm-liste .cm-post')].map(a=>a.dataset.pid));
await p.evaluate(()=>{sf.ana='macro';renderCommu()});await p.waitForTimeout(400);
const ma=await p.evaluate(()=>[...document.querySelectorAll('.cm-liste .cm-post')].map(a=>a.dataset.pid));
ok(mi.sort().join()==='p12,p8'&&ma.join()==='p7','Micro : '+mi.join(', ')+' (dont l’enveloppe d’autrefois) · Macro : '+ma.join(', '));
const env=await p.evaluate(()=>{const a=document.querySelector('#sf-p-p12');return a?a.innerText:''});
await p.evaluate(()=>{sf.ana='tout';cmSecChoisir('tout')});await p.waitForTimeout(500);
ok(!/JDS|\{"v":2/.test(env),'l’enveloppe ne se voit jamais dans le texte');
// L'enveloppe que lit l'ancienne version (la production d'avant, un onglet resté ouvert : elle prend ce qui suit la marque
// pour une séance) : une séance au premier niveau, sinon rien qu'elle sache lire ; la nouvelle relit tout, {v:2} compris.
const EV=await p.evaluate(()=>{
  const vieux=t=>{const i=t.indexOf(SF_MARQUE);if(i<0)return null;try{return JSON.parse(t.slice(i+SF_MARQUE.length))}catch(_){return null}};
  const vieuxTexte=t=>{const i=t.indexOf(SF_MARQUE);return i<0?t:t.slice(0,i).trim()};
  const s={iso:'2026-10-16',titre:'Séance',net:120,n:3,win:67,d0:34200,d1:36000,pts:[0,40,120],tr:[['09:31','L',40]]};
  const pay={id:'q1',f:'Apex',c:'Apex 50K',v:1500,d:'2026-10-16',n:1,cert:true};
  const tA=cmEnvTexte('Mon payout',{cat:'payout',pay:pay,ni:2},null), tB=cmEnvTexte('Ma séance',{cat:'seance',type:'seance',s:{x:1}},s);
  const eA=cmEnv({texte:tA}), eB=cmEnv({texte:tB}), eC=cmEnv({texte:'Avant'+SF_MARQUE+JSON.stringify({v:2,cat:'micro'})});
  return {vA:vieux(tA),txA:vieuxTexte(tA),vB:vieux(tB),txB:vieuxTexte(tB),
    eA:{cat:eA.cat,pay:eA.pay&&eA.pay.id,ni:eA.ni,s:!!eA.s},eB:{cat:eB.cat,s:eB.s&&eB.s.n,v2:!!(eB.s&&eB.s._v2),x:!!(eB.s&&eB.s.x),tr:eB.s&&eB.s.tr&&eB.s.tr.length},eC:eC.cat,
    txt:[sfTexte({texte:tA}),sfTexte({texte:tB})].join('|')};
});
ok(EV.vA===null&&EV.txA==='Mon payout'&&EV.vB&&EV.vB.n===3&&EV.vB.pts.length===3&&EV.txB==='Ma séance',
  'l’ancienne version lit l’enveloppe sans se tromper : un payout, le texte seul ; une séance, la séance');
ok(EV.eA.cat==='payout'&&EV.eA.pay==='q1'&&EV.eA.ni===2&&!EV.eA.s&&EV.eB.cat==='seance'&&EV.eB.s===3&&!EV.eB.v2&&!EV.eB.x&&EV.eB.tr===1&&EV.eC==='micro'&&EV.txt==='Mon payout|Ma séance',
  'la nouvelle relit tout : '+JSON.stringify(EV.eA)+' · '+JSON.stringify(EV.eB)+' · {v:2} → '+EV.eC);
// Une séance et son graphique (60 trades), avec un long texte : tout tient en 1 900 caractères, le texte garde ses 400
// premiers caractères, le graphique garde le net et le nombre de trades de toute la séance ; l'ancienne version lit la séance.
const EG=await p.evaluate(()=>{
  const T=[];for(let i=0;i<60;i++)T.push(['09:'+String(i%60).padStart(2,'0')+':00','09:'+String(i%60).padStart(2,'0')+':30',21400+i,21402+i,i%2?'S':'L',1,i%3?40:-25,30].join('|'));
  const g={iso:'2026-10-16',k:'APX',cpt:'Apex 100K',f:'Apex',sym:'MNQ',tz:'P',n:60,net:1100,t:T};
  const pts=[0];for(let i=1;i<=60;i++)pts.push(pts[i-1]+(i%3?40:-25));
  const s={iso:'2026-10-16',titre:'Séance du vendredi matin',net:1100,n:60,win:67,best:40,d0:32400,d1:36000,pts:pts,mk:pts.slice(1).map(()=>1),cpt:['Apex 100K'],
    tr:Array.from({length:12},(_,k)=>({h:'09:'+String(k).padStart(2,'0'),s:'L',n:40})),prs:['Sans faute']};
  const texte='Une longue journée de trading, '.repeat(40), t=cmEnvTexte(texte,{cat:'seance',g:g},s);
  const E=cmEnv({texte:t}), S=cmGStats(E.g), i=t.indexOf(SF_MARQUE), v=JSON.parse(t.slice(i+SF_MARQUE.length));
  return {len:t.length,txt:sfTexte({texte:t}).length,gn:S.n,gnet:S.net,gt:E.g.t.length,sn:E.s&&E.s.n,stitre:E.s&&E.s.titre,vieux:v.n,vieuxNet:v.net};
});
ok(EG.len<=1910&&EG.txt>=395&&EG.gn===60&&EG.gnet===1100&&EG.gt>=4&&EG.gt<60&&EG.sn===60&&EG.vieux===60&&EG.vieuxNet===1100,
  'une séance et son graphique dans l’enveloppe : '+EG.len+' caractères, '+EG.txt+' de texte gardés, '+EG.gt+' trades dessinés sur '+EG.gn+', net '+EG.gnet+' ; l’ancienne version lit la séance');
// La catégorie de chaque publication, à côté de son heure.
const cats=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.cm-liste .cm-post')].map(a=>[a.dataset.pid,(a.querySelector('.cm-cat')||{}).innerText||''])));
ok(cats.p0==='Séance'&&cats.p6==='Payout'&&cats.p7==='Analyse macro'&&cats.p8==='Analyse micro'&&cats.p11==='Repartage','la catégorie en pastille : '+['p0','p6','p7','p8','p11'].map(k=>cats[k]).join(' · '));
// Le menu « Pour toi · Abonnements · Enregistrés · Mes posts ».
await p.evaluate(()=>{const b=document.querySelector('.cm-aud-b');b.scrollIntoView({block:'center'});b.click()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelector('.cm-aud.on')&&document.querySelectorAll('.cm-aud [role=menuitemradio]').length===4),'le menu « Pour toi » : quatre choix');
await p.evaluate(()=>[...document.querySelectorAll('.cm-aud [role=menuitemradio]')].find(b=>/Abonnements/.test(b.innerText)).click());await p.waitForTimeout(400);
ok(await p.evaluate(()=>[...document.querySelectorAll('.cm-liste .cm-post')].every(a=>a.querySelector('.cm-qui .cm-nom').innerText==='Eyniss')),'Abonnements : seulement ceux que je suis');
await p.evaluate(()=>{sf.filtre='tous';renderCommu()});await p.waitForTimeout(400);

// ═══ 2. Ce que les publications montrent ═══
const R=await p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  return {rp:(q('#sf-p-p11 .cm-rp-h')||{}).innerText||'',emb:!!q('#sf-p-p11 .cm-emb[data-emb="p0"]'),embNom:(q('#sf-p-p11 .cm-emb-h b')||{}).innerText,
    pb:(q('#sf-p-p6 .cm-pb')||{}).innerText||'',cert:!!q('#sf-p-p6 .cm-cert.ok'),pbVert:getComputedStyle(q('#sf-p-p6 .cm-pb-v')).color,
    ev:(q('#sf-p-p7 .cm-ev')||{}).innerText||'',evP:!!q('#sf-p-p7 .cm-ev-p.dbl'),
    car:document.querySelectorAll('#sf-p-p9 .cm-car-s').length,
    g:!!q('#sf-p-p10 .cm-g .sg[data-cmg="p10"]'),gk:(q('#sf-p-p10 .cm-g-k')||{}).innerText||'',
    note:!!q('#sf-p-p0 .cm-note-r'),noteMicro:!!q('#sf-p-p8 .cm-note'),noteRp:!!q('#sf-p-p11 .cm-note')};
});
ok(/Marco\.ES a repartagé la publication de SniperNQ/.test(R.rp)&&R.emb&&R.embNom==='SniperNQ','le repartage : « '+R.rp+' », l’original dedans');
ok(/Topstep/.test(R.pb)&&/\$2,150/.test(R.pb)&&R.cert&&/rgb\((48, 209, 88|36, 138, 61)\)/.test(R.pbVert),'le payout : la bande sous le certificat (« '+R.pb.replace(/\s+/g,' ')+' »), Certifié, le montant en vert');
ok(/CPI m\/m/.test(R.ev)&&/Prévu/.test(R.ev)&&/0\.3%/.test(R.ev)&&R.evP,'l’annonce : « CPI m/m », prévu / précédent, son verdict pour le Nasdaq');
ok(R.car===3,'le carrousel : 3 images');
ok(R.g&&/3 trades/.test(R.gk),'le graphique relié au compte : '+R.gk.replace(/\s+/g,' '));
ok(R.note&&!R.noteMicro&&!R.noteRp,'la note en étoiles : sur une séance, pas sur une analyse ni sur un repartage');

// ═══ 3. Le carrousel et la visionneuse ═══
await p.evaluate(()=>document.querySelector('#sf-p-p9 .cm-car').scrollIntoView({block:'center'}));await p.waitForTimeout(900);
const c0=await p.evaluate(()=>({n:document.querySelector('#sf-p-p9 .cm-car-n').innerText,img:[...document.querySelectorAll('#sf-p-p9 .cm-car-s img')].map(i=>i.src.startsWith('data:')?1:0).join(''),
  pts:document.querySelectorAll('#sf-p-p9 .cm-car-pts i').length,on:getComputedStyle(document.querySelector('#sf-p-p9 .cm-car-pts i.on')).backgroundColor}));
ok(c0.n==='1/3'&&c0.img==='110'&&c0.pts===3&&c0.on==='rgb(174, 174, 178)','le carrousel : « 1/3 », la troisième image attend (« '+c0.img+' »), le point du moment en gris clair');
if(!mobile){
  await p.hover('#sf-p-p9 .cm-car');await p.waitForTimeout(250);
  await p.click('#sf-p-p9 .cm-car-b.d');
}else await p.evaluate(()=>{const r=document.querySelector('#sf-p-p9 .cm-car-r');r.scrollLeft=r.clientWidth});
await p.waitForTimeout(900);
const c1=await p.evaluate(()=>({n:document.querySelector('#sf-p-p9 .cm-car-n').innerText,img:[...document.querySelectorAll('#sf-p-p9 .cm-car-s img')].map(i=>i.src.startsWith('data:')?1:0).join(''),
  g:document.querySelector('#sf-p-p9 .cm-car-b.g').disabled,pt:[...document.querySelectorAll('#sf-p-p9 .cm-car-pts i')].findIndex(i=>i.classList.contains('on'))}));
ok(c1.n==='2/3'&&c1.img==='111'&&!c1.g&&c1.pt===1,'image suivante : « 2/3 », la troisième se charge, le point suit');
await shot('carrousel');
await p.evaluate(()=>document.querySelectorAll('#sf-p-p9 .cm-car-s img')[1].click());await p.waitForTimeout(700);
const l0=await p.evaluate(()=>({on:document.getElementById('soc-lb').classList.contains('on'),multi:document.getElementById('soc-lb').classList.contains('multi'),n:document.querySelector('#soc-lb .cm-lb-n').innerText}));
ok(l0.on&&l0.multi&&l0.n==='2 / 3','la visionneuse s’ouvre sur la deuxième image (« '+l0.n+' »)');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.querySelector('#soc-lb .cm-lb-n').innerText==='3 / 3'&&document.querySelector('#soc-lb .cm-lb-b.d').disabled),'→ : la troisième, la flèche suivante s’éteint');
await shot('visionneuse');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.getElementById('soc-lb').classList.contains('on')),'Échap ferme la visionneuse');

// ═══ 4. Le graphique relié au compte, en grand ═══
// le journal du rejeu, tenu par un MutationObserver (31 octobre 2026 : « ça le notifie qu'une seule fois, il faut notifier TOUS
// les trades ») : chaque net et chaque récit montrés, dans l'ordre
await p.evaluate(()=>{window.__gj={n:[],m:[]};const g=document.querySelector('#sf-p-p10 .cm-g');
  const lire=()=>{const n=g.querySelector('.cm-g-net').textContent,m=g.querySelector('.cm-g-mo').textContent;
    if(__gj.n[__gj.n.length-1]!==n)__gj.n.push(n);if(m&&__gj.m[__gj.m.length-1]!==m)__gj.m.push(m)};
  new MutationObserver(lire).observe(g,{subtree:true,childList:true,characterData:true})});
await p.evaluate(()=>document.querySelector('#sf-p-p10 .cm-g').scrollIntoView({block:'center'}));
await p.waitForFunction(()=>!!document.querySelector('#sf-p-p10 .sg-c canvas'),null,{timeout:12000}).catch(()=>{});
const g0=await p.evaluate(()=>({cv:!!document.querySelector('#sf-p-p10 .sg-c canvas'),h:Math.round(document.querySelector('#sf-p-p10 .sg-zone').getBoundingClientRect().height)}));
ok(g0.cv&&g0.h>=220&&g0.h<=310&&bougies.length>0,'le graphique se monte quand on le voit : les bougies du '+bougies[0]+', '+g0.h+' px de haut (petit dans le fil)');
// La séance se rejoue une fois quand on la voit (23 octobre 2026) : le net compte, le récit dit le trade qui sort, la tête de
// lecture balaie ; puis le net d'arrivée, les records ; le survol lit le P&L à un instant ; « Rejouer » la relance.
await p.waitForFunction(()=>{const g=document.querySelector('#sf-p-p10 .cm-g');return g&&(g.classList.contains('rj-joue')||g.classList.contains('rj-fin'))},null,{timeout:8000}).catch(()=>{});
const rj0=await p.evaluate(()=>{const g=document.querySelector('#sf-p-p10 .cm-g'),G=document.querySelector('#sf-p-p10 .sg[data-cmg]')._cmG;
  return {cls:g.className,eq:!!(G&&G.eq),eqN:G&&G.eqD?G.eqD.length:0,net:g.querySelector('.cm-g-net').textContent}});
await p.waitForFunction(()=>/rj-fin/.test(document.querySelector('#sf-p-p10 .cm-g').className),null,{timeout:20000}).catch(()=>{});
const vus=await p.evaluate(()=>({n:__gj.n,m:__gj.m,c:document.querySelector('#sf-p-p10 .cm-g').className,f:document.querySelector('#sf-p-p10 .cm-g-net').textContent}));
const nets=[...new Set(vus.n)], recits=[...new Set(vus.m)];
ok(rj0.eq&&rj0.eqN>0&&/rj-ok/.test(rj0.cls),'la courbe du P&L de la séance sous les bougies ('+rj0.eqN+' points)');
ok(nets.length>=3&&/rj-fin/.test(vus.c),'la séance se rejoue : le net compte ('+nets.slice(0,5).join(' → ')+'…)');
// chaque trade a son récit — c'est la régression de « notifié une seule fois »
ok([1,2,3].every(k=>recits.some(r=>new RegExp('Trade '+k+' sur 3 · [+-]\\$').test(r))),'chaque trade est notifié : « '+recits.join(' » · « ')+' »');
ok(vus.f==='+$154.00','à la fin, le net de la séance (« '+vus.f+' »)');
{const z=await p.evaluate(()=>{const r=document.querySelector('#sf-p-p10 .sg-zone').getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.35}});
 await p.mouse.move(z.x-30,z.y);await p.mouse.move(z.x,z.y,{steps:4});await p.waitForTimeout(300);
 const sc=await p.evaluate(()=>{const g=document.querySelector('#sf-p-p10 .cm-g');return {n:g.querySelector('.cm-g-net').textContent,m:g.querySelector('.cm-g-mo').textContent}});
 ok(/^à \d\d:\d\d (après \d trades?|avant le premier trade)$/.test(sc.m),'le survol lit le P&L à un instant : « '+sc.n+' » '+sc.m);
 await p.mouse.move(4,4);await p.waitForTimeout(250);
 ok(await p.evaluate(()=>document.querySelector('#sf-p-p10 .cm-g-net').textContent==='+$154.00'),'en partant, le net de la séance revient');}
{const rb=await p.evaluate(()=>{const b=document.querySelector('#sf-p-p10 .cm-g-rj');return b?{vis:getComputedStyle(b).display!=='none',lab:b.getAttribute('aria-label')}:null});
 ok(rb&&rb.vis&&rb.lab==='Rejouer la séance','« Rejouer la séance » dans l’en-tête');
 await p.click('#sf-p-p10 .cm-g-rj');await p.waitForTimeout(500);
 const r2=await p.evaluate(()=>({c:document.querySelector('#sf-p-p10 .cm-g').className,n:document.querySelector('#sf-p-p10 .cm-g-net').textContent}));
 ok(/rj-joue/.test(r2.c)&&r2.n!=='+$154.00','« Rejouer » : la séance repart ('+r2.n+')');
 await p.waitForFunction(()=>/rj-fin/.test(document.querySelector('#sf-p-p10 .cm-g').className),null,{timeout:20000}).catch(()=>{});}
await shot('graphique');
await p.click('#sf-p-p10 .cm-g-ag');await p.waitForTimeout(1500);
const g1=await p.evaluate(()=>({on:!!document.querySelector('#cm-gv.on'),cv:!!document.querySelector('#cm-gv .sg-c canvas'),h:Math.round(document.querySelector('#cm-gv .sg-zone').getBoundingClientRect().height),
  tfs:document.querySelectorAll('#cm-gv .cm-gv-tfs button').length,tr:document.querySelectorAll('#cm-gv .cm-gv-li').length,foc:document.activeElement&&document.activeElement.classList.contains('cm-gv-c')}));
ok(g1.on&&g1.cv&&g1.h>=280&&g1.tfs>=3&&g1.tr===3&&g1.foc,'« Agrandir » : le graphique en grand ('+g1.h+' px), '+g1.tfs+' unités de temps, les 3 trades, le focus dedans');
await shot('graphique_grand');await controle('le graphique en grand');
const n0=bougies.length;
await p.evaluate(()=>{const b=[...document.querySelectorAll('#cm-gv .cm-gv-tfs button')].find(b=>b.getAttribute('aria-checked')!=='true');window.__tf=b.textContent;b.click()});await p.waitForTimeout(1200);
ok(await p.evaluate(()=>[...document.querySelectorAll('#cm-gv .cm-gv-tfs button')].find(b=>b.getAttribute('aria-checked')==='true').textContent===window.__tf)&&bougies.length>n0,'une autre unité : les bougies se rechargent ('+bougies[bougies.length-1]+')');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#cm-gv.on')&&document.activeElement&&document.activeElement.classList.contains('cm-g-ag')),'Échap ferme, le focus revient au bouton « Agrandir »');

// ═══ 5. Noter une séance ═══
await p.evaluate(()=>document.querySelector('#sf-nt-p0').scrollIntoView({block:'center'}));
await p.click('#sf-nt-p0 .cm-note-r button:nth-child(4)');await p.waitForTimeout(500);
const n1=await p.evaluate(()=>({v:__db['posts/p0'].votes.moi,t:document.querySelector('#sf-nt-p0 .cm-note-t').innerText,on:document.querySelectorAll('#sf-nt-p0 .cm-note-r button.on').length,
  f:document.activeElement&&document.activeElement.getAttribute('aria-checked')}));
ok(n1.v&&n1.v.n===4&&n1.on===4&&/4,0 · 1 note/.test(n1.t)&&n1.f==='true','4 étoiles : enregistrées ('+JSON.stringify(n1.v)+'), « '+n1.t+' », le focus reste');
await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');await p.waitForTimeout(500);
ok(await p.evaluate(()=>__db['posts/p0'].votes.moi.n===3&&/3,0/.test(document.querySelector('#sf-nt-p0 .cm-note-t').innerText)),'au clavier : ← puis Entrée → 3 étoiles');
const n2=await p.evaluate(()=>({t:(document.querySelector('#sf-p-p10 .cm-note-t')||{}).innerText}));
ok(/5,0 · 1 note/.test(n2.t||''),'la moyenne de la communauté : « '+n2.t+' »');

// ═══ 6. Repartager ═══
await p.evaluate(()=>{const b=document.querySelector('#sf-p-p1 .cm-rep');b.scrollIntoView({block:'center'});b.click()});await p.waitForTimeout(600);
ok(await p.evaluate(()=>!!document.querySelector('#sf-prof.on .cm-sheet-rp .cm-emb[data-emb="p1"]')&&document.activeElement.id==='cm-rp-t'),'« Repartager » : la feuille, l’original dedans, le champ prêt');
await shot('repartager');await controle('repartager');
await p.fill('#cm-rp-t','Grosse leçon, à relire.');
await p.evaluate(()=>document.querySelector('#sf-prof .cm-sheet-rp .cm-dore').click());await p.waitForTimeout(1500);
const rp=await dernier();
ok(rp&&rp.rp&&rp.rp.pid==='p1'&&rp.texte==='Grosse leçon, à relire.'&&await p.evaluate(()=>__db['posts/p1'].votes.moi.r===true),'repartagée : la publication porte l’original (rp), le vote de l’original le compte');
const rp2=await p.evaluate(id=>{const a=document.querySelector('#sf-p-'+id);return {h:a&&(a.querySelector('.cm-rp-h')||{}).innerText,on:document.querySelector('#sf-p-p1 .cm-rep.on')?1:0,n:(document.querySelector('#sf-p-p1 .cm-rep span')||{}).innerText}},rp.id);
ok(/Tu as repartagé la publication de LeaScalp/.test(rp2.h||'')&&rp2.on&&rp2.n==='1','dans le fil : « '+rp2.h+' », le bouton allumé, « 1 » repartage');
await p.evaluate(()=>document.querySelector('#sf-p-p1 .cm-rep').click());await p.waitForTimeout(500);
await p.evaluate(()=>[...document.querySelectorAll('#sf-prof .cm-sheet-rp .cm-btn')].find(b=>/Retirer/.test(b.innerText)).click());await p.waitForTimeout(1200);
ok(await p.evaluate(id=>!__db['posts/'+id]&&__db['posts/p1'].votes.moi.r!==true&&!document.querySelector('#sf-p-'+id),rp.id),'« Retirer mon repartage » : la publication part, le vote aussi');

// ═══ 7. Partager en un clic : un payout et son certificat ═══
await p.evaluate(()=>cmSecChoisir('payouts'));await p.waitForTimeout(600);
const r0=await p.evaluate(()=>[...document.querySelectorAll('.cm-rac-l')].map(l=>l.innerText.replace(/\s+/g,' ')));
ok(r0.length===3&&/Ton payout du/.test(r0[0])&&/Certifié/.test(r0[0])&&/Ton bilan d/.test(r0[1])&&/Challenge validé/.test(r0[2]),'le raccourci des payouts : « '+r0.join(' » / « ')+' »');
await shot('raccourci');await controle('le raccourci des payouts');
await p.evaluate(()=>document.querySelector('.cm-rac-l .cm-rac-b .cm-btn').click());
await p.waitForFunction(()=>!sf.certEnCours&&!!document.querySelector('.cm-compo .cm-ci-cert'),null,{timeout:20000}).catch(()=>{});
const cp=await p.evaluate(()=>({att:sf.att,id:sf.payId,ta:document.getElementById('sf-ta').value,ci:document.querySelectorAll('.cm-compo .cm-ci').length,dans:(document.querySelector('.cm-compo-dans [aria-checked=true]')||{}).innerText,
  foc:document.activeElement&&document.activeElement.id}));
ok(cp.att==='payout'&&cp.id===await p.evaluate(()=>window.__pay0)&&cp.ci>=1&&/Payout/.test(cp.dans||'')&&cp.ta.length>5,'un clic : le payout joint, son certificat dessiné en image, le texte prêt (« '+cp.ta.slice(0,48)+'… »), « Dans : Payout »');
await shot('payout_compo');await controle('le compositeur, un payout');
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1800);
const pp=await dernier();
ok(pp&&pp.cat==='payout'&&pp.pay&&pp.pay.id===cp.id&&pp.pay.cert===true&&pp.img===true&&await p.evaluate(id=>!!__db['postImg/'+id],pp.id),'publié : catégorie payout, le payout (certifié), le certificat en image');
ok(await p.evaluate(id=>{const a=document.querySelector('.cm-liste .cm-post');return a&&a.dataset.pid===id&&!!a.querySelector('.cm-pb .cm-cert.ok')&&sf.sec==='payouts'},pp.id),'il paraît en tête de la section Payouts, « Certifié »');
ok(await p.evaluate(()=>(getUserData().social.partages||[])[0]==='pay:'+window.__pay0&&!/Ton payout du[^·]*· déjà/.test(document.querySelector('.cm-rac').innerText)),'le raccourci passe au payout suivant (celui-ci est marqué partagé)');
// Un challenge validé.
await p.evaluate(()=>[...document.querySelectorAll('.cm-rac-l')].find(l=>/Challenge validé/.test(l.innerText)).querySelector('.cm-btn').click());
await p.waitForFunction(()=>!sf.certEnCours&&!!document.querySelector('.cm-compo .cm-ci-cert'),null,{timeout:20000}).catch(()=>{});
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1800);
const pc=await dernier();
ok(pc&&pc.cat==='challenge'&&pc.chal&&pc.chal.id&&pc.img===true,'un challenge validé, en un clic : catégorie challenge, le compte, son certificat');

// ═══ 7 bis. Le bilan du mois : les payouts reçus et le net (30 octobre 2026 : « partager son bilan du mois en payout
// total et en net ») ═══
const B0=await p.evaluate(()=>{const L=cmBilMois(), m=cmBilDefaut(L), x=L.find(y=>y.m===m), A=getUserData().accounting;
  // le calcul refait à part : les payouts reçus du mois (pas ceux qui attendent), ses dépenses
  const pay=A.payouts.filter(r=>String(r.date).slice(0,7)===m&&!r.attente&&Number(r.amount)>0).reduce((t,r)=>t+Number(r.amount),0),
    dep=A.expenses.filter(r=>String(r.date).slice(0,7)===m).reduce((t,r)=>t+(Number(r.price)||0),0);
  return {m,pay:Math.round(pay*100)/100,dep:Math.round(dep*100)/100,x}});
ok(B0.x&&B0.x.pay===B0.pay&&B0.x.dep===B0.dep&&B0.x.net===Math.round((B0.pay-B0.dep)*100)/100&&B0.pay>0,'le bilan de '+B0.m+' : '+B0.pay+' de payouts reçus, '+B0.dep+' de dépenses, net '+(B0.x&&B0.x.net));
await p.evaluate(()=>[...document.querySelectorAll('.cm-rac-l')].find(l=>/Ton bilan/.test(l.innerText)).querySelector('.cm-btn').click());await p.waitForTimeout(800);
let cb=await p.evaluate(()=>({att:sf.att,m:sf.bilM,ta:document.getElementById('sf-ta').value,mois:document.querySelectorAll('.cm-pk-bil .cm-jours button').length,
  vues:[...document.querySelectorAll('.cm-pk-bil .cm-seg [role=radio]')].map(b=>b.innerText.trim()),ap:!!document.querySelector('.cm-compo-apercu .cm-bil[data-montant=bilan]'),
  k:document.querySelectorAll('.cm-compo-apercu .cm-bil-c').length,bar:!!document.querySelector('.cm-compo-apercu .cm-bil-bar'),dans:(document.querySelector('.cm-compo-dans [aria-checked=true]')||{}).innerText,
  puce:(document.querySelector('.cm-chips .cm-chip.on')||{}).innerText}));
ok(cb.att==='bilan'&&cb.m===B0.m&&cb.mois>=1&&cb.vues.join('|')==='Payouts et net|Payouts|Net'&&cb.ap&&cb.k===2&&cb.bar&&/Payout/.test(cb.dans||'')&&/Bilan du mois/.test(cb.puce||'')&&/^Mon bilan/.test(cb.ta),
  'un clic : le bilan joint (le mois, trois façons de le montrer, l’aperçu : payouts, net, la barre), « Dans : Payout », le texte prêt (« '+cb.ta.slice(0,70)+'… »)');
await shot('bilan_compo');await controle('le compositeur, le bilan du mois');
// « Payouts » : seul le total part (ni dépenses ni net), le texte suit ; « Net » : seul le net.
await p.evaluate(()=>[...document.querySelectorAll('.cm-pk-bil .cm-seg [role=radio]')].find(b=>b.innerText.trim()==='Payouts').click());await p.waitForTimeout(400);
cb=await p.evaluate(()=>({k:document.querySelectorAll('.cm-compo-apercu .cm-bil-c').length,net:/Net du mois/.test(document.querySelector('.cm-compo-apercu .cm-bil').innerText),ta:document.getElementById('sf-ta').value,pl:cmBilPayload()}));
ok(cb.k===1&&!cb.net&&cb.pl.net==null&&cb.pl.dep==null&&cb.pl.pay===B0.pay&&/payouts reçus/.test(cb.ta),'« Payouts » : seul le total part, le texte suit');
await p.evaluate(()=>[...document.querySelectorAll('.cm-pk-bil .cm-seg [role=radio]')].find(b=>b.innerText.trim()==='Net').click());await p.waitForTimeout(400);
cb=await p.evaluate(()=>({pl:cmBilPayload(),txt:document.querySelector('.cm-compo-apercu .cm-bil').innerText}));
ok(cb.pl.pay==null&&cb.pl.dep==null&&cb.pl.net===B0.x.net&&!/Payouts reçus/.test(cb.txt),'« Net » : seul le net part');
await p.evaluate(()=>[...document.querySelectorAll('.cm-pk-bil .cm-seg [role=radio]')].find(b=>b.innerText.trim()==='Payouts et net').click());await p.waitForTimeout(400);
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1800);
const pb=await dernier();
ok(pb&&pb.cat==='payout'&&pb.bil&&pb.bil.m===B0.m&&pb.bil.pay===B0.pay&&pb.bil.dep===B0.dep&&pb.bil.net===B0.x.net&&pb.bil.vue==='deux','publié : catégorie payout, le bilan ('+JSON.stringify(pb&&pb.bil)+')');
const vb=await p.evaluate(id=>{const a=document.querySelector('#sf-p-'+id);return {la:!!a,carte:!!(a&&a.querySelector('.cm-media-bil .cm-bil[data-montant=bilan] .cm-bil-bar')),
  pt:(getUserData().social.partages||[])[0],rac:document.querySelector('.cm-rac').innerText,tuile:cmTuileHTML(socPost(id))}},pb.id);
ok(vb.la&&vb.carte&&vb.pt==='bil:'+B0.m&&/Ton bilan[^\n]*déjà partagé/.test(vb.rac),'il paraît dans le Fil (la carte du bilan), marqué partagé dans le raccourci');
ok(/cm-tuile pay affiche bil/.test(vb.tuile)&&/data-montant="bilan"/.test(vb.tuile)&&/Bilan · /.test(vb.tuile),'sa tuile au mur : « Bilan · mois », le net en grand');
await shot('bilan_post');await controle('le bilan publié');

// ═══ 8. Partager sa séance : son graphique relié au compte ═══
await p.evaluate(()=>cmSecChoisir('seances'));await p.waitForTimeout(600);
const rac=await p.evaluate(()=>{const r=document.querySelector('.cm-rac');return {t:r.innerText,n:r.querySelectorAll('.cm-rac-b .cm-btn').length,seance:!!r.querySelector('[onclick^="cmRacSeance"]')}});
ok(/Ta dernière séance/.test(rac.t)&&rac.n===1&&rac.seance,'le raccourci des séances : ta dernière séance (« '+rac.t.split('\n').slice(0,2).join(' · ')+' ») et un seul bouton, « Partager »');
await p.evaluate(()=>document.querySelector('.cm-rac [onclick^="cmRacSeance"]').click());
await p.waitForFunction(()=>!!document.querySelector('.cm-compo .sg[data-cmg="compo"] .sg-c canvas'),null,{timeout:12000}).catch(()=>{});
const sc=await p.evaluate(()=>({att:sf.att,cv:!!document.querySelector('.cm-compo .sg[data-cmg="compo"] .sg-c canvas'),jours:document.querySelectorAll('.cm-pk .cm-jours button').length,
  chips:[...document.querySelectorAll('.cm-compo .cm-chip')].map(b=>b.innerText.trim()),act:!!document.querySelector('.cm-compo .cm-act'),titre:(document.querySelector('.cm-compo .cm-g-h b')||{}).innerText||''}));
ok(sc.att==='seance'&&sc.cv&&sc.jours>=1&&!sc.act&&/^Séance du /.test(sc.titre),'« Partager » : ta séance jointe, son graphique en vraies bougies dans l’aperçu (« '+sc.titre+' »)');
ok(sc.chips.includes('Séance')&&!sc.chips.some(c=>/Graphique/.test(c)),'les puces : « Séance », plus de « Graphique » ('+sc.chips.join(' · ')+')');
await shot('graphique_compo');await controle('le compositeur, une séance');
await p.fill('#sf-ta','Mes entrées du matin sur le #NQ.');
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1600);
const pg=await dernier();
ok(pg&&pg.cat==='seance'&&pg.g&&pg.g.t.length===6&&pg.g.sym==='MNQ'&&!pg.g.t.some(x=>Array.isArray(x))&&pg.s&&pg.s.n===6&&Math.abs(pg.s.net-pg.g.net)<=.05
  &&Array.isArray(pg.s.tr)&&!pg.s.tr.some(x=>Array.isArray(x)),'publié : la séance du compte et son graphique (6 trades, MNQ, le même net), aucun tableau dans un tableau');
const pf=await p.evaluate(id=>{const a=document.getElementById('sf-p-'+id);return a?{g:!!a.querySelector('.cm-g .sg[data-cmg]'),act:!!a.querySelector('.cm-act'),t:(a.querySelector('.cm-g-h b')||{}).innerText||'',
  k:(a.querySelector('.cm-g-k')||{}).innerText||''}:null},pg&&pg.id);
ok(pf&&pf.g&&!pf.act&&/^Séance du /.test(pf.t)&&/6 trades/.test(pf.k)&&/durée/i.test(pf.k),'dans le fil : son graphique (« '+(pf&&pf.t)+' », '+(pf&&pf.k.replace(/\s+/g,' '))+'), sans la carte de séance');
await p.evaluate(id=>{const g=document.querySelector('#sf-p-'+id+' .cm-g');if(g)g.scrollIntoView({block:'center'})},pg&&pg.id);await p.waitForTimeout(1200);
await shot('seance_publiee');
// Une séance saisie à la main (sans relevé) : la carte de séance et son résultat ; l'aperçu le dit.
const XM=await p.evaluate(()=>{
  const tr=cmGJours().map(x=>x.iso), d=getUserData(), auj=todayISO();
  let x=null;
  for(let i=2;i<30&&!x;i++){const t=new Date(auj+'T12:00:00');t.setDate(t.getDate()-i);const iso=t.toISOString().slice(0,10),w=t.getDay();if(w&&w<6&&!tr.includes(iso))x=iso}
  const k=Object.keys(d.accounts).find(k=>d.accounts[k].challenge&&Array.isArray(d.accounts[k].challenge.days));
  d.accounts[k].challenge.days.push({date:x,pl:250,status:'positive'});
  cmDetacher(true);sf.att='seance';sf.gK=null;cmSeancePoser(x);sf.dans='seance';renderCommu();
  return x;
});
await p.waitForTimeout(500);
const sm=await p.evaluate(()=>({iso:sf.iso,act:!!document.querySelector('.cm-compo .cm-act'),g:!!document.querySelector('.cm-compo .cm-g'),note:(document.querySelector('.cm-compo .cm-pk-sans')||{}).innerText||'',
  em:(document.querySelector('.cm-compo .cm-pk-t em')||{}).innerText||''}));
ok(sm.iso===XM&&sm.act&&!sm.g&&/relevé/.test(sm.note)&&/sans graphique/.test(sm.em),'une séance saisie à la main ('+XM+') : sa carte de séance, « '+sm.em+' », et l’invitation à importer son relevé');
await p.fill('#sf-ta','Séance saisie à la main.');
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1500);
const pm=await dernier();
ok(pm&&pm.cat==='seance'&&pm.s&&pm.s.iso===XM&&pm.s.net===250&&!pm.g,'publiée : la séance (+$250) sans graphique');

// ═══ 9. Plusieurs images ═══
// De vraies images, dessinées dans la page (une capture d'écran de graphique, en petit).
const PNG=await p.evaluate(()=>[0,1,2,3].map(k=>{const c=document.createElement('canvas');c.width=320;c.height=200;const g=c.getContext('2d');
  g.fillStyle='#0b0e14';g.fillRect(0,0,320,200);g.strokeStyle=['#30D158','#FF453A','#8E8E93','#AEAEB2'][k];g.lineWidth=3;g.beginPath();
  for(let x=0;x<320;x+=8)g.lineTo(x,100+Math.sin((x+k*40)/30)*50);g.stroke();return c.toDataURL('image/png').split(',')[1]}));
const png=n=>({name:'image'+n+'.png',mimeType:'image/png',buffer:Buffer.from(PNG[(n-1)%4],'base64')});
await p.evaluate(()=>{cmDetacher(true);cmSecChoisir('analyses')});await p.waitForTimeout(500);
await p.setInputFiles('#soc-file',[png(1),png(2),png(3)]);await p.waitForTimeout(1500);
const im=await p.evaluate(()=>({ci:document.querySelectorAll('.cm-compo .cm-ci:not(.plus)').length,plus:(document.querySelector('.cm-compo .cm-ci.plus')||{}).innerText||'',chip:(document.querySelector('.cm-chip[aria-pressed=true]')||{}).innerText||''}));
ok(im.ci===3&&/3 \/ 6/.test(im.plus)&&/Photos · 3/.test(im.chip),'trois images jointes (« '+im.plus.replace(/\s+/g,' ')+' », « '+im.chip+' »)');
await shot('images_compo');
await p.evaluate(()=>{const b=document.querySelectorAll('.cm-compo .cm-ci .cm-rond')[1];b.click()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelectorAll('.cm-compo .cm-ci:not(.plus)').length===2),'une image retirée');
await p.setInputFiles('#soc-file',[png(4)]);await p.waitForTimeout(900);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.cm-compo-dans button')].find(b=>/micro/.test(b.innerText));b.click()});
await p.fill('#sf-ta','Trois niveaux sur le NVDA.');
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(2000);
const pi=await dernier();
ok(pi&&pi.cat==='micro'&&pi.ni===3&&await p.evaluate(id=>!!(__db['postImg/'+id]&&__db['postImg/'+id+'_2']&&__db['postImg/'+id+'_3']),pi.id),'publié dans « Analyse micro » : trois images (postImg/'+pi.id+', _2, _3)');
ok(await p.evaluate(id=>document.querySelectorAll('#sf-p-'+id+' .cm-car-s').length===3,pi.id),'le carrousel de la publication : 3 images');

// ═══ 10. Partager une annonce, une news ═══
const ra=await p.evaluate(()=>document.querySelector('.cm-rac').innerText.replace(/\s+/g,' '));
ok(/CPI m\/m/.test(ra)&&/Commenter/.test(ra)&&/Une news/.test(ra),'le raccourci des analyses : la prochaine annonce forte (« CPI m/m »), « Une news »');
await p.evaluate(()=>document.querySelector('.cm-rac [onclick^="cmRacAnnonce"]').click());await p.waitForTimeout(700);
ok(await p.evaluate(()=>sf.att==='macro'&&sf.ev&&sf.ev.id==='ff-cpi'&&!!document.querySelector('.cm-compo .cm-compo-apercu .cm-ev')),'« Commenter » : l’annonce jointe, son aperçu');
await shot('annonce_compo');await controle('le compositeur, une annonce');
await p.fill('#sf-ta','Je coupe tout avant le CPI.');
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1500);
const pa=await dernier();
ok(pa&&pa.cat==='macro'&&pa.ev&&pa.ev.k==='annonce'&&pa.ev.pr==='0.3%','publié dans « Analyse macro » : l’annonce, ses prévisions, son verdict');
await p.evaluate(()=>document.querySelector('.cm-rac [onclick^="cmRacNews"]').click());await p.waitForTimeout(800);
const nw=await p.evaluate(()=>[...document.querySelectorAll('.cm-pk-l-ev .cm-pk-i')].map(b=>b.innerText.replace(/\s+/g,' ')));
ok(nw.length===2&&/Waller/.test(nw[0])&&/Urgent/.test(nw[0]),'« Une news » : le fil, en français, l’urgent d’abord ('+nw.length+')');
await p.evaluate(()=>document.querySelector('.cm-pk-l-ev .cm-pk-i').click());await p.waitForTimeout(400);
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1500);
const pn=await dernier();
ok(pn&&pn.ev&&pn.ev.k==='news'&&pn.ev.urg===true&&/Waller/.test(pn.ev.fr),'publiée : la news (urgente), en français');

// ═══ 11. Explorer ═══
// Des prop firms, des villes, des styles et des couvertures sur les profils publics (la section « Par prop firm », sa
// feuille, les cartes à couverture) ; une carte « À la une » toutes les 1,5 s (le défilement seul).
await p.evaluate(async()=>{EX_UNE_S=1.5;
  const F=['Apex Trader Funding','Topstep','Lucid Trading'];
  ['u2','u3','u4','u5','u6','u7'].forEach((u,i)=>Object.assign(__db['public/'+u],{firmes:[F[i%3]],ville:['Paris, France','Lyon, France'][i%2],tags:[['Scalping','NQ'],['Day trading','ES']][i%2],couv:i}));
  window.scrollTo(0,0);socOnglet('explorer');await socChargerPublic()});
await p.waitForTimeout(1500);
const X=await p.evaluate(()=>({tr:!!document.querySelector('.cm-xp-tr'),t:(document.querySelector('.cm-xp-titre h2')||{}).innerText,tt:(document.querySelector('.cm-xp-tr-t')||{}).innerText,
  s:[...document.querySelectorAll('.cm-xp-h h3')].map(h=>h.innerText),pc:document.querySelectorAll('.cm-xp-pc').length,mo:document.querySelectorAll('.cm-xp-mo .cm-tuile').length,
  big:document.querySelectorAll('.cm-xp-mo .cm-tuile.big').length,sel:(document.querySelector('#cm-tabs [aria-selected=true]')||{}).dataset?.t,
  une:[...document.querySelectorAll('.cm-une')].map(c=>c.className.split(' ')[1]),pts:document.querySelectorAll('.cm-xp-une-pt').length,fc:document.querySelectorAll('.cm-xp-fc').length,
  ch:[...document.querySelectorAll('.cm-xp-ch button')].map(b=>b.innerText.replace(/\s+/g,' '))}));
ok(X.sel==='explorer'&&X.tr&&X.t==='Explorer'&&X.tt==='Trouver vos traders'&&X.s.join('|')==='À la une|Replays|Des traders à découvrir|Par prop firm|À explorer','Explorer (les Replays sous « À la une », 23 octobre 2026) : '+X.t+' · '+X.tt+' · '+X.s.join(' · '));
ok(X.une[0]==='k-seance'&&['k-trader','k-analyse'].every(k=>X.une.includes(k))&&X.pts===X.une.length,'À la une : '+X.une.join(', ')+' (et leurs '+X.pts+' points)');
// L'analyse à la une (11 novembre 2026, « mettre des vrais visuels ») : sans image, le marché autour de sa publication — ses
// bougies, le moment où elle est parue (la photo de l'auteur dans l'écran), les jours dessous ; son texte n'est plus dit deux fois.
{const pa=await p.evaluate(()=>{const c=document.querySelector('.cm-une.k-analyse'),pid=c&&c.querySelector('[data-pid]')&&c.querySelector('[data-pid]').dataset.pid;const q=pid&&socPost(pid);if(q){q._img=q.img;q.img=false}renderCommu();return pid||''});await p.waitForTimeout(600);
 await p.evaluate(()=>document.querySelector('.cm-une.k-analyse').closest('.cm-xp-une').scrollIntoView({block:'center'}));
 await p.waitForFunction(()=>{const s=document.querySelector('.cm-une.k-analyse .cm-une-mk-cv .cm-vg-s');return s&&s.querySelector('.cu').getAttribute('d').length>20},null,{timeout:15000}).catch(()=>{});
 const A=await p.evaluate(()=>{const c=document.querySelector('.cm-une.k-analyse'), v=c.querySelector('.cm-une-v'), cv=c.querySelector('.cm-une-mk-cv'), av=c.querySelector('.cm-une-mk-av');
   const rv=v.getBoundingClientRect(), rc=cv?cv.getBoundingClientRect():null, ra=av?av.getBoundingClientRect():null;
   return {svg:!!(cv&&cv.querySelector('.cm-vg-s .cu')),j:c.querySelectorAll('.cm-une-mk-j i').length,p:(c.querySelector('.cm-une-mk-p')||{}).textContent||'',
     cit:!!(c.querySelector('.cm-une-cit')&&!c.querySelector('.cm-une-cit').hidden),h:c.querySelector('.cm-une-h').textContent,
     av:!!(ra&&rc&&ra.left>=rc.left-16&&ra.right<=rc.right+16&&ra.top>=rc.top-16&&ra.bottom<=rc.bottom+16),dedans:!!(rc&&rc.right<=rv.right+1&&rc.bottom<=rv.bottom+1),
     pub:(c.querySelector('.cm-une-mk-pub em')||{}).textContent||''}});
 ok(A.svg&&A.j>=3&&/%$/.test(A.p)&&!A.cit&&!/^«/.test(A.h)&&A.av&&A.dedans&&/^Publiée · /.test(A.pub),'l’analyse à la une : le marché autour de sa publication — bougies, '+A.j+' jours, '+A.p+', « '+A.pub+' », la photo dans l’écran, le texte dit une seule fois ('+JSON.stringify(A)+')');
 await p.locator('.cm-une.k-analyse').screenshot({path:'shots/cminsta_une_analyse_'+W+'.png'});
 await p.evaluate(pid=>{const q=socPost(pid);if(q){q.img=q._img;delete q._img}renderCommu()},pa);await p.waitForTimeout(600);}
ok(X.pc>=4&&X.mo>=4&&X.fc===3,'les traders à découvrir ('+X.pc+' cartes), les prop firms ('+X.fc+'), la mosaïque ('+X.mo+' tuiles)');
ok(/^Tout \d+$/.test(X.ch[0])&&X.ch.some(c=>/^Séances \d+$/.test(c)),'les filtres de la mosaïque : '+X.ch.join(' · '));
// À explorer : les vignettes (23 octobre 2026) — une séance publiée avec son graphique se montre en petit (ses bougies, ses
// trades, la courbe du P&L dessous), son auteur en tête ; une citation, son auteur au pied.
{const n0=bougies.length;
 await p.evaluate(()=>document.querySelector('#ex-mo').scrollIntoView({block:'center'}));await p.waitForTimeout(1800);
 const vg=await p.evaluate(()=>{const t=document.querySelector('#ex-mo .cm-tuile[data-pid="p10"]');if(!t)return null;
   const s=t.querySelector('.cm-vg-s'), d=c=>(s&&s.querySelector('.'+c)&&s.querySelector('.'+c).getAttribute('d'))||'';
   return {cls:t.className,svg:!!s,k:(d('cu')+d('cd')).length,tr:d('tk').length,tri:(d('ab')+d('ar')).length,bd:(d('bg')+d('br')).length,
     cv:t.querySelector('.cm-t-cv')?getComputedStyle(t.querySelector('.cm-t-cv')).display:'',
     au:!!t.querySelector('.cm-t-h.au .cm-t-av'),nom:(t.querySelector('.cm-t-h.au .cm-tuile-d b')||{}).textContent,jour:(t.querySelector('.cm-t-std')||{}).textContent||'',
     lib:t.getAttribute('aria-label')}});
 // (son relevé est lu un peu avant que la tuile ne paraisse : les bougies du MNQ ont pu être demandées avant n0)
 ok(vg&&vg.svg&&/\bvg\b/.test(vg.cls)&&vg.k>20&&vg.tr>10&&vg.tri>10&&vg.cv==='none'&&bougies.some(x=>/^MNQ /.test(x)),'À explorer : la séance de SniperNQ en vignette — ses bougies, ses trades, la courbe du P&L à la place de la courbe seule ('+JSON.stringify(vg&&{k:vg.k,tr:vg.tr,tri:vg.tri,bd:vg.bd,cv:vg.cv,vg:/\bvg\b/.test(vg.cls),b:bougies.length-n0})+')');
 ok(vg&&vg.au&&vg.nom==='SniperNQ'&&/·/.test(vg.jour)&&/SniperNQ/.test(vg.lib),'la vignette : son auteur en tête (photo et pseudo), le jour au bout de la ligne du bas');
 const tx=await p.evaluate(()=>({au:document.querySelectorAll('#ex-mo .cm-tuile.texte .cm-t-au-b .cm-t-av').length,tx:document.querySelectorAll('#ex-mo .cm-tuile.texte').length}));
 ok(tx.tx===0||tx.au===tx.tx,'une citation : son auteur au pied ('+tx.au+' sur '+tx.tx+')');
 // Revenir à la mosaïque ne relit pas les bougies : la vignette est gardée.
 const n1=bougies.length;await p.evaluate(()=>{exFiltre('tout')});await p.waitForTimeout(700);
 ok(await p.evaluate(()=>!!document.querySelector('#ex-mo .cm-tuile[data-pid="p10"].vg .cm-vg-s'))&&bougies.length===n1,'la vignette redessinée sans relire les bougies');
 await shot('explorer_vignettes');
 // la tuile seule, de près (et ses voisines de la mosaïque)
 await p.evaluate(()=>document.querySelector('#ex-mo .cm-tuile[data-pid="p10"]').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
 await p.locator('#ex-mo .cm-tuile[data-pid="p10"]').screenshot({path:S+'shots/cmi_vignette_'+W+'.png'});
 await p.locator('#ex-mo').screenshot({path:S+'shots/cmi_mosaique_'+W+'.png'});}
ok(await p.evaluate(()=>!/\$/.test([...document.querySelectorAll('.cm-xp-pc,.cm-xp-fc')].map(x=>x.innerText).join(' '))),'les traders et les prop firms : jamais un montant');
ok(await p.evaluate(()=>!!document.querySelector('.cm-une.k-seance .cm-unes-e[data-montant=seance] .cm-unes-n')&&!!document.querySelector('.cm-une.k-seance .cm-unes-k[data-montant=seance]')),'la séance à la une : son net publié et ses chiffres (data-montant)');
await shot('explorer');await controle('Explorer');
// À la une : le défilement seul, la pause, la main prise.
await p.evaluate(()=>document.querySelector('.cm-xp-une').scrollIntoView({block:'center'}));await p.mouse.move(2,2);
// la séance du jour finit d'abord son rejeu (31 octobre 2026 : il attendait hors de l'écran, et le carrousel attend la fin du
// rejeu), puis la carte suivante vient seule
await p.waitForFunction(()=>!document.querySelector('.cm-xp-une').classList.contains('rejoue'),null,{timeout:30000}).catch(()=>{});
await p.waitForFunction(()=>EX.une===1,null,{timeout:10000}).catch(()=>{});
ok(await p.evaluate(()=>EX.une===1&&document.querySelectorAll('.cm-xp-une-pt')[1].getAttribute('aria-current')==='true'),'À la une : la carte suivante vient seule');
await p.click('.cm-xp-une-p');await p.waitForTimeout(2000);
ok(await p.evaluate(()=>EX.une===1&&/Reprendre/.test(document.querySelector('.cm-xp-une-p').getAttribute('aria-label'))),'en pause, elle ne bouge plus (« Reprendre le défilement »)');
await p.click('.cm-xp-une-p');
await p.click('.cm-xp-une-pt:nth-child(3)');await p.waitForTimeout(700);
ok(await p.evaluate(()=>EX.une===2&&!document.querySelector('.cm-xp-une').classList.contains('auto')&&!document.querySelector('.cm-xp-une-p')),'un point : sa carte, et le défilement seul s’arrête');
await p.focus('.cm-une.on .cm-une-a button');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(700);
ok(await p.evaluate(()=>EX.une===1&&document.activeElement.closest('.cm-une')===document.querySelectorAll('.cm-une')[1]),'← dans le carrousel : la carte d’avant, le focus la suit');
const tdn=await p.evaluate(()=>document.querySelector('.cm-une.k-trader .cm-une-h').innerText);
await p.evaluate(()=>{const i=[...document.querySelectorAll('.cm-une')].findIndex(c=>c.classList.contains('k-trader'));exUneVers(i,true)});await p.waitForTimeout(700);
await p.click('.cm-une.k-trader .cm-une-a .cm-btn');await p.waitForTimeout(1200);
ok(await p.evaluate(n=>{const pf=document.querySelector('.cm-pf');return !!pf&&pf.innerText.includes(n)},tdn),'« Voir le profil » : la page du trader de la semaine ('+tdn+')');
await p.evaluate(()=>{window.scrollTo(0,0);socOnglet('explorer')});await p.waitForTimeout(900);
// Des traders à découvrir : le sélecteur (souris, clavier).
const tr0=await p.evaluate(()=>({k:EX.tr||'',on:document.querySelector('.cm-xp-seg [aria-checked=true]').dataset.v}));
await p.click('.cm-xp-seg [data-v=pop]');await p.waitForTimeout(400);
const tr1=await p.evaluate(()=>({rg:document.querySelectorAll('.cm-xp-trd .cm-xp-rg').length,f:document.activeElement.dataset.v,s:document.querySelector('.cm-xp-trd .cm-xp-h span').innerText}));
ok(tr1.rg>=4&&tr1.f==='pop','Les plus suivis : les rangs, le focus reste ('+tr1.s+')');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
ok(await p.evaluate(()=>EX.tr==='perf'&&document.activeElement.dataset.v==='perf'),'→ : Les plus performants');
// Par prop firm : la feuille d'une firme, Échap rend le focus.
await p.evaluate(()=>document.querySelector('.cm-xp-fc').scrollIntoView({block:'center'}));
await p.click('.cm-xp-fc');await p.waitForTimeout(800);
const fs=await p.evaluate(()=>{const s=document.querySelector('#sf-prof.on .cm-xp-fs');return s&&{t:s.querySelector('h3').innerText,l:s.querySelectorAll('.cm-ligne').length,g:!!s.querySelector('.cm-xp-fs-g')}});
ok(fs&&fs.l>=2&&fs.g,'la feuille d’une prop firm : '+JSON.stringify(fs));
await shot('explorer_firme');await controle('Explorer, une prop firm');
await p.keyboard.press('Escape');await p.waitForTimeout(500);
ok(await p.evaluate(()=>!document.querySelector('#sf-prof.on')&&document.activeElement.classList.contains('cm-xp-fc')),'Échap : la feuille se ferme, le focus revient à la carte');
// À explorer : un filtre.
await p.evaluate(()=>document.querySelector('.cm-xp-ch').scrollIntoView({block:'center'}));
await p.evaluate(()=>[...document.querySelectorAll('.cm-xp-ch button')].find(b=>/^Séances/.test(b.innerText)).click());await p.waitForTimeout(500);
const fl=await p.evaluate(()=>({n:document.querySelectorAll('#ex-mo .cm-tuile').length,ok:[...document.querySelectorAll('#ex-mo .cm-tuile')].every(t=>/^Séance/.test(t.getAttribute('aria-label')))}));
ok(fl.n>=1&&fl.ok,'le filtre « Séances » : '+fl.n+' tuiles, toutes des séances');
await p.keyboard.press('Home');await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.querySelector('.cm-xp-ch [aria-checked=true]').innerText.startsWith('Tout')&&document.activeElement.getAttribute('aria-checked')==='true'),'Début : « Tout » revient');
await p.evaluate(()=>{window.scrollTo(0,0)});
// Par pseudo, sans quitter le champ.
await p.evaluate(()=>{const q=document.getElementById('ex-q');q.scrollIntoView({block:'center'});q.focus()});
await p.keyboard.type('lea',{delay:40});await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.activeElement.id==='ex-q'&&[...document.querySelectorAll('#ex-res .cm-xp-l')].map(x=>x.innerText).join('|').includes('LeaScalp')),'par pseudo : « lea » → LeaScalp, le champ garde la main');
// Par numéro (l'empreinte, jamais le numéro).
await p.evaluate(async()=>{const h=await exTelHash(exTelNorme('06 11 22 33 44'));__db['annuaire/'+h]={uid:'u4',maj:Date.now()};document.getElementById('ex-q').value='';exChercher('')});
await p.evaluate(()=>exMode('tel'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.activeElement.id==='ex-tel'),'« Par numéro » : le champ prend la main');
await p.keyboard.type('06 11 22 33 44');await p.keyboard.press('Enter');await p.waitForTimeout(700);
ok(await p.evaluate(()=>/LeaScalp/.test(document.querySelector('#ex-res .cm-xp-ls').innerText)&&/Trouvé par son numéro/.test(document.querySelector('#ex-res').innerText)),'le numéro d’un trader → LeaScalp');
await p.fill('#ex-tel','07 00 00 00 00');await p.press('#ex-tel','Enter');await p.waitForTimeout(600);
ok(await p.evaluate(()=>/Aucun trader n’a lié ce numéro/.test(document.getElementById('ex-res').innerText)),'un numéro inconnu : « Aucun trader n’a lié ce numéro »');
await p.fill('#ex-tel','12 34');await p.press('#ex-tel','Enter');await p.waitForTimeout(400);
ok(await p.evaluate(()=>/incomplet/.test(document.getElementById('ex-res').innerText)),'un numéro incomplet : le message le dit');
await p.fill('#ex-tel-moi','07 98 76 54 32');await p.evaluate(()=>[...document.querySelectorAll('#ex-res .cm-btn')].find(b=>/Lier mon numéro/.test(b.innerText)).click());await p.waitForTimeout(800);
const tl=await p.evaluate(async()=>{const h=await exTelHash(exTelNorme('07 98 76 54 32'));return {doc:__db['annuaire/'+h],d:getUserData().social.telH===h,txt:document.getElementById('ex-res').innerText,clair:JSON.stringify(__db).includes('98 76')||JSON.stringify(__db).includes('987654')}});
ok(tl.doc&&tl.doc.uid==='moi'&&tl.d&&/finissant par 32/.test(tl.txt)&&!tl.clair,'« Lier mon numéro » : son empreinte seule (annuaire), « finissant par 32 », jamais le numéro en clair');
await shot('explorer_tel');await controle('Explorer, par numéro');
await p.evaluate(()=>[...document.querySelectorAll('#ex-res .cm-btn')].find(b=>/Retirer/.test(b.innerText)).click());await p.waitForTimeout(500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button,.jda button')].find(b=>/^Retirer$/.test(b.textContent.trim())&&b.offsetParent);b&&b.click()});await p.waitForTimeout(800);
ok(await p.evaluate(()=>!Object.keys(__db).some(k=>k.startsWith('annuaire/')&&__db[k].uid==='moi')&&!getUserData().social.telH),'« Retirer » (confirmé dans la fenêtre maison) : l’empreinte part');
// La règle « annuaire » ne laisse personne prendre l'empreinte d'un autre : le numéro de LeaScalp (u4) reste à elle.
await p.evaluate(()=>{window.__sd=fbFns.setDoc;fbFns.setDoc=async(d,v,o)=>{const k=String(d.path);if(k.startsWith('annuaire/')&&__db[k]&&__db[k].uid!=='moi'){const e=new Error('denied');e.code='permission-denied';throw e}return window.__sd(d,v,o)}});
await p.fill('#ex-tel-moi','06 11 22 33 44');await p.evaluate(()=>[...document.querySelectorAll('#ex-res .cm-btn')].find(b=>/Lier mon numéro/.test(b.innerText)).click());await p.waitForTimeout(800);
const prise=await p.evaluate(async()=>{const h=await exTelHash(exTelNorme('06 11 22 33 44'));return {u:__db['annuaire/'+h]&&__db['annuaire/'+h].uid,telH:getUserData().social.telH,txt:document.getElementById('ex-res').innerText}});
ok(prise.u==='u4'&&!prise.telH&&/déjà lié à un autre compte/.test(prise.txt)&&!/doit être publiée/.test(prise.txt),'un numéro déjà lié à un autre compte : refusé, le message le dit (pas « la règle doit être publiée »)');
await p.evaluate(()=>{fbFns.setDoc=window.__sd});
// L'annuaire fermé par les règles : le message le dit.
await p.evaluate(()=>{window.__gd=fbFns.getDoc;fbFns.getDoc=async d=>{if(String(d.path).startsWith('annuaire/')){const e=new Error('denied');e.code='permission-denied';throw e}return window.__gd(d)}});
await p.fill('#ex-tel','06 11 22 33 44');await p.press('#ex-tel','Enter');await p.waitForTimeout(500);
ok(await p.evaluate(()=>/règle Firestore « annuaire »/.test(document.getElementById('ex-res').innerText)),'sans la règle « annuaire » : la recherche le dit');
await p.evaluate(()=>{fbFns.getDoc=window.__gd});
// Autour de moi : la position arrondie, sinon la ville.
await p.evaluate(()=>{const d=getUserData();d.social.ville='Lyon, France';exMode('geo')});await p.waitForTimeout(300);
await p.evaluate(()=>[...document.querySelectorAll('#ex-res .cm-btn')].find(b=>/Utiliser ma position/.test(b.innerText)).click());await p.waitForTimeout(1200);
const gx=await p.evaluate(()=>({t:document.getElementById('ex-res').innerText.replace(/\s+/g,' '),geo:EX.geo}));
ok(/LeaScalp/.test(gx.t)&&/tout près de toi/.test(gx.t)&&gx.geo&&gx.geo.la===48.9&&gx.geo.lo===2.4,'« Autour de moi » : LeaScalp, tout près (position arrondie : '+JSON.stringify(gx.geo)+')');
ok(/Dans ta ville · Lyon/.test(gx.t)&&/Yasmine_F/.test(gx.t),'dans ta ville : Yasmine_F (Lyon)');
await p.evaluate(()=>{const i=document.getElementById('ex-geo-on');i.click()});await p.waitForTimeout(1000);
ok(await p.evaluate(()=>getUserData().social.geoOn===true&&__db['public/moi'].geo&&__db['public/moi'].geo.la===48.9),'« Apparaître dans Autour de moi » : la position arrondie sur le profil public');
await shot('explorer_geo');await controle('Explorer, autour de moi');
await p.evaluate(()=>exMode('contacts'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>/Android, avec Chrome/.test(document.getElementById('ex-res').innerText)&&!!document.querySelector('#ex-res .cm-btn')),'« Mes contacts » sans le sélecteur de contacts : il le dit, et propose le numéro');
// Une tuile de la mosaïque : la publication en grand, ← → entre les tuiles, Échap.
await p.evaluate(()=>{exMode('contacts');const t=document.querySelector('.cm-xp-mo .cm-tuile');t.scrollIntoView({block:'center'});t.click()});await p.waitForTimeout(900);
const pv=await p.evaluate(()=>({on:!!document.querySelector('#cm-pv.on'),n:(document.querySelector('.cm-pv-n')||{}).innerText||'',post:!!document.querySelector('#cm-pv .cm-post')}));
ok(pv.on&&pv.post&&/^1 \/ \d+$/.test(pv.n),'une tuile : la publication en grand (« '+pv.n+' »)');
await shot('publication');await controle('la publication en grand');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(500);
ok(await p.evaluate(()=>/^2 \//.test(document.querySelector('.cm-pv-n').innerText)),'→ : la suivante');
await p.keyboard.press('Escape');await p.waitForTimeout(500);
ok(await p.evaluate(()=>!document.querySelector('#cm-pv.on')&&!!document.activeElement.closest('.cm-tuile')),'Échap : fermée, le focus sur sa tuile');

// ═══ 12. Mon profil : le mur de mes publications ═══
await p.evaluate(()=>{window.scrollTo(0,0);sfProfil(sfMoi())});await p.waitForTimeout(1500);
const mp=await p.evaluate(()=>({t:document.querySelectorAll('#cm-ig-c .cm-tuile').length,pay:document.querySelectorAll('#cm-ig-c .cm-tuile.pay').length,
  n:document.querySelector('.cm-ig-n>button').innerText.replace(/\s+/g,' '),au:document.querySelectorAll('#cm-ig-c .cm-t-av').length}));
ok(mp.au===0,'sur un mur, les tuiles ne redisent pas l’auteur ('+mp.au+')');
ok(mp.t===8&&mp.pay>=3&&/^8 publications/.test(mp.n),'mon mur : mes 8 publications, le bilan du mois compris ('+mp.pay+' tuiles de payout), « '+mp.n+' »');
await shot('profil');await controle('mon profil');
ok(await p.evaluate(()=>!document.querySelector('#view-commu [title],#cm-pv [title],#cm-gv [title],#sf-prof [title]')),'aucune bulle title');
ok(natives===0,'aucune boîte native');
console.log(errs.length?errs.slice(0,8).join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
