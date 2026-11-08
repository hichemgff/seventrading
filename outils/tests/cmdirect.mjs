// En direct dans la Communauté (outils/communaute/direct.js ; une des idées de la synchro Tradovate, 18 octobre 2026 : « Quand
// tu trades, un anneau « En direct » entoure ta photo, comme sur Instagram. Tes abonnés voient tes trades apparaître sur les
// bougies avec quelques minutes de différé, pour que personne ne te copie en temps réel. Le net n'apparaît que si tu le
// choisis, et tout reste au choix du trader. ») On vérifie :
//   · l'écriture : éteint par défaut ; seulement les trades de la synchro des comptes reliés, d'aujourd'hui, déjà sortis il y
//     a plus que le différé (5, 10, 15 min) ; une copie d'un groupe n'en fait qu'une ; la position ouverte, seulement passé le
//     différé ; le net seulement si on le montre ; fini au bout de 30 min sans trade ; une écriture au plus toutes les 30 s ;
//     refusée par la règle Firestore : rien ne repart ;
//   · la lecture : seulement les traders suivis, frais (moins de 3 min), pas finis ;
//   · l'anneau : dans le rail du Fil (toi d'abord, puis tes abonnements, à la place de leur story), sur la photo du profil,
//     sur les cartes d'Explorer ; au rouge des badges d'Apple, la pastille « EN DIRECT » ; il s'allume et s'éteint à sa place,
//     sans toucher au reste (le compositeur garde ce qui est tapé) ;
//   · la visionneuse : sa séance sur les bougies (jamais plus récentes que le différé), le net privé en points ou montré, sa
//     position, « Ce que voient tes abonnés » pour toi ; Échap rend le focus ;
//   · les réglages (Modifier le profil → Confidentialité) : allumer, le différé, le net ; vérifier la règle tout de suite
//     (refusée : la fenêtre le dit, la feuille aussi) ; éteindre ferme le direct à l'instant ; sans synchro, la feuille le dit ;
//   · aucun title, rien de natif, rien ne déborde ; au téléphone, la feuille du bas et des cibles de 40 px.
//   node cmdirect.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8545+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/cml_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les bougies du contrat : ce que la visionneuse demande (jamais au-delà du différé).
const bougies=[];
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()), tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300}[tf]||60;
  bougies.push({sym:u.searchParams.get('sym'),tf,de:+u.searchParams.get('de'),a:+u.searchParams.get('a')});
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a')+15*60;    // la source en a plus : la visionneuse coupe
  const B=[];for(let t=de;t<=a;t+=pas){const o=21000+Math.sin(t/900)*20, c=21000+Math.sin((t+pas)/900)*20;B.push([t,o,Math.max(o,c)+3,Math.min(o,c)-3,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:B})});
});
const T0=Date.parse('2026-10-16T13:40:00Z');          // un vendredi, 15:40 à Paris : la séance de Wall Street
await p.clock.setFixedTime(new Date(T0));
await empireGros(p);await communaute(p,{});
// Le direct vit de la synchro, qui n'est qu'au compte de Hichem (tvxAutorise, 31 octobre 2026) : le membre du test est Hichem,
// son profil gardé public (le compte de Hichem passe sinon en privé tout seul, socPublier) ; la section 6 refait le tour avec
// un autre membre et avec une adresse voisine de celle d'un admin (les deux admins ont la synchro depuis le 8 novembre 2026) : pas de direct du tout.
await p.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'hichemgff@gmail.com'});const d=getUserData();
  d.social=Object.assign({},d.social,{prive:false});d.migrations=Object.assign({},d.migrations,{tptLive:true})});
const C=await p.evaluate(()=>{
  const d=getUserData(), A=d.accounts, auj=todayISO(), now=Date.now();
  const act=Object.keys(A).filter(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');
  const [a,b,c]=act;
  Object.keys(A).forEach(k=>{delete A[k].tvx});
  A[a].tvx={env:'demo',id:91,nom:'APEX-91'};A[b].tvx={env:'demo',id:92,nom:'APEX-92'};
  d.tvFuseau='Europe/Paris';
  const hms=ms=>new Date(ms).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour12:false});
  const T=(id,deb,sec,sens,qty,ent,sor,brut,o)=>Object.assign({id,sym:'MNQZ6',qty,sens,ent,sor,brut,date:auj,t0:hms(deb),t1:hms(deb+sec*1000),sec},o===undefined?{o:'x'}:o);
  // Sur a : sorti il y a 20 min (gagnant), sorti il y a 8 min (perdant), sorti il y a 2 min (dans le différé) ;
  // un trade d'un relevé déposé (sans o) ; un trade de la synchro d'hier.
  const L=[T('f1-g1',now-26*6e4,360,'L',1,21000,21010,20),T('f2-g2',now-12*6e4,240,'S',2,21020,21025,-20),T('f3-g3',now-5*6e4,180,'L',1,21031.25,21036,9.5),
    T('csv-1',now-40*6e4,60,'L',1,20990,20993,6,{}),Object.assign(T('f4-g4',now-3*36e5,60,'L',1,20980,20984,8),{date:'2026-10-15'})];
  A[a].challenge.tv={frais:1.3,trades:L,fraisJour:{}};
  // Sur b (copié de a), la copie du premier : une seule position. Sur c, pas relié : jamais publié.
  A[b].challenge.tv={frais:1.3,trades:[Object.assign({},L[0],{id:'f9-g9'})],fraisJour:{}};
  A[c].challenge.tv={frais:1.3,trades:[T('f7-g7',now-30*6e4,60,'L',1,20970,20975,10)],fraisJour:{}};
  d.social.suivis=['u2','u4','u5'];
  try{localStorage.removeItem('jd-tvx-on')}catch(e){}
  const f=tvTauxFn(A[a].challenge,A[a]);
  return {a,b,c,net2:Math.round((tvNet(L[0],f)+tvNet(L[1],f))*100)/100,e1:Math.floor((now-26*6e4)/1000)};
});
const dbDoc=k=>p.evaluate(k=>window.__db[k]?JSON.parse(JSON.stringify(window.__db[k])):null,k);
const publie=f=>p.evaluate(f=>cmlPublier(f),f);
const regle=R=>p.evaluate(R=>{getUserData().social.direct=R},R);

// ── 1. L'écriture ──
await publie(false);
ok(!(await dbDoc('direct/moi')),'éteint par défaut : rien ne part');
await regle({on:true,del:5,net:false});await p.evaluate(()=>{CML.fin=false});await publie(true);
let D=await dbDoc('direct/moi');
ok(D&&D.fin===0&&D.del===5&&D.p==='TomJedusor'&&D.sym==='MNQ','allumé : direct/moi est écrit (« TomJedusor », MNQ, différé de 5 min)');
ok(D&&D.tr.length===2&&D.n===2,'seuls les trades déjà sortis il y a plus de 5 min : 2 sur 3 (la copie du compte linké n’en fait qu’une)');
ok(D&&!JSON.stringify(D).includes('21031.25')&&!JSON.stringify(D).includes('20990')&&!JSON.stringify(D).includes('20980')&&!JSON.stringify(D).includes('20970'),
  'rien de plus récent que le différé ne part, ni un relevé déposé, ni un trade d’hier, ni un compte qui n’est pas relié');
ok(D&&Number(D.tr[0].split('|')[0])===C.e1&&D.deb===C.e1*1000,'chaque trade : son entrée et sa sortie en secondes ; le direct commence à la première entrée');
ok(D&&!('net' in D),'le net ne part pas tant que le trader ne le montre pas');
await regle({on:true,del:5,net:true});await publie(true);D=await dbDoc('direct/moi');
ok(D&&D.net===C.net2,'« Montrer mon net » : le net de ces trades, frais déduits ($'+(D&&D.net)+')');
await regle({on:true,del:10,net:false});await publie(true);D=await dbDoc('direct/moi');
ok(D&&D.tr.length===1&&D.del===10&&!('net' in D),'un différé de 10 min : le trade sorti il y a 8 min attend encore ; le net retiré à l’instant');
await regle({on:true,del:5,net:false});
const pos=P=>p.evaluate(P=>{const o={};Object.keys(P).forEach(k=>{o[k]={at:Date.now(),liste:P[k]}});window.postMessage({source:'minotor-tvx-ext',type:'positions',positions:o},location.origin)},P);
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:-2,px:21040.25,vpp:2,t0:T0-2*6e4}]});await p.waitForTimeout(300);
await publie(true);D=await dbDoc('direct/moi');
ok(D&&D.pos===''&&D.fin===0,'une position ouverte il y a 2 min : en direct, mais elle ne se montre qu’après le différé');
await pos({'demo|91':[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:-2,px:21040.25,vpp:2,t0:T0-7*6e4}]});await p.waitForTimeout(300);
await publie(true);D=await dbDoc('direct/moi');
ok(D&&D.pos===String(Math.floor((T0-7*6e4)/1000))+'|21040.25|S|2','ouverte il y a 7 min : elle se montre (short 2 à 21040.25)');
// Une écriture au plus toutes les 30 s.
const avant=JSON.stringify(D);
await pos({'demo|91':[]});await p.waitForTimeout(300);
ok(JSON.stringify(await dbDoc('direct/moi'))===avant&&await p.evaluate(()=>!!CML.plan),'à plat il y a un instant : l’écriture attend (une au plus toutes les 30 s)');
await p.evaluate(()=>clearTimeout(CML.plan));
// Fini : 30 min sans trade ni position.
await p.clock.setFixedTime(new Date(T0+40*6e4));await publie(false);D=await dbDoc('direct/moi');
ok(D&&D.fin>0&&D.tr.length===0&&D.pos==='','40 min plus tard, sans trade ni position : le direct se dit fini, ses trades retirés');
await p.clock.setFixedTime(new Date(T0));await p.evaluate(()=>{CML.fin=false});await publie(true);
// Refusée par la règle Firestore : rien ne repart.
await p.evaluate(()=>{window.__setDoc=fbFns.setDoc;fbFns.setDoc=async(d,v)=>{if(d.path.startsWith('direct/')){const e=new Error('Missing or insufficient permissions.');e.code='permission-denied';throw e}return window.__setDoc(d,v)};window.__db['direct/moi'].x=1});
await publie(true);
const ko=await p.evaluate(()=>CML.ko);await publie(true);
ok(ko&&(await dbDoc('direct/moi')).x===1,'la règle « direct » refusée : le direct se tait (CML.ko), rien ne repart');
await p.evaluate(()=>{fbFns.setDoc=window.__setDoc;CML.ko=false;delete window.__db['direct/moi'].x;CML.fin=false});await publie(true);

// ── 2. La lecture et le rail ──
await p.evaluate(()=>{
  const now=Date.now(), s=x=>Math.floor(x/1000);
  const tr=[[now-50*6e4,300,'L',1,21000,21012],[now-35*6e4,420,'S',2,21015,21021],[now-20*6e4,240,'L',1,21008,21004]].map(t=>[s(t[0]),s(t[0])+t[1],t[4],t[5],t[2],t[3]].join('|'));
  window.__db['direct/u2']={uid:'u2',p:'Eyniss',deb:now-50*6e4,maj:now-20000,del:5,sym:'MNQ',tr,pos:s(now-9*6e4)+'|21018|S|1',n:3,fin:0};
  window.__db['direct/u3']={uid:'u3',p:'SniperNQ',deb:now-20*6e4,maj:now-10000,del:5,sym:'MNQ',tr:[],pos:'',n:0,fin:0};      // pas suivi
  window.__db['direct/u4']={uid:'u4',p:'LeaScalp',deb:now-90*6e4,maj:now-5*6e4,del:5,sym:'MNQ',tr:[],pos:'',n:0,fin:0};      // muet depuis 5 min
  window.__db['direct/u5']={uid:'u5',p:'Marco.ES',deb:0,maj:now-30000,del:5,sym:'MNQ',tr:[],pos:'',n:0,fin:now-60000};    // fini
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
});
await p.waitForTimeout(2200);
const rail=()=>p.evaluate(()=>{const r=document.querySelector('#soc-host .cm-stories');if(!r)return null;
  return [...r.querySelectorAll('.cm-story')].map(b=>{const ring=b.querySelector('.cm-ring'),pa=b.querySelector('.cml-pastille'),nm=b.querySelector('b');
    const rr=ring.getBoundingClientRect(),pr=pa?pa.getBoundingClientRect():null,nr=nm.getBoundingClientRect(),br=b.getBoundingClientRect();
    return {live:b.classList.contains('cm-story-live'),u:b.getAttribute('data-cml'),lab:b.getAttribute('aria-label'),nom:nm.textContent,em:(b.querySelector('em')||{}).textContent,
      anneau:getComputedStyle(ring,'::before').backgroundColor,pa:pa?pa.textContent:'',paFond:pa?getComputedStyle(pa).backgroundColor:'',
      paDedans:pr?pr.left>=br.left-1&&pr.right<=br.right+1:true,paNom:pr?pr.bottom<=nr.top+2:true,h:Math.round(br.height)}})});
// le rouge des badges d'Apple : #FF453A en sombre, #FF3B30 en clair (JD_CLAIR=1)
const ROUGE=process.env.JD_CLAIR==='1'?'rgb(255, 59, 48)':'rgb(255, 69, 58)';
let R=await rail();
const lives=(R||[]).filter(x=>x.live);
ok(lives.length===2&&lives[0].u==='moi'&&lives[1].u==='u2','le rail : toi d’abord, puis Eyniss, en direct');
ok(lives.every(x=>x.anneau===ROUGE&&x.pa==='EN DIRECT'&&x.paFond===ROUGE),'l’anneau au rouge des badges d’Apple, la pastille « EN DIRECT »');
ok(lives.every(x=>x.paDedans&&x.paNom),'la pastille tient dans sa case, sans toucher au nom');
ok(lives[0]&&lives[0].nom==='Ta séance'&&/ce que voient tes abonnés/.test(lives[0].lab)&&lives[1]&&lives[1].nom==='Eyniss'&&/^depuis \d\d:\d\d$/.test(lives[1].em)&&/5 minutes de décalage/.test(lives[1].lab),
  'chacun dit ce qu’il ouvre : « Ta séance » (ce que voient tes abonnés), « Eyniss · depuis '+(lives[1]&&lives[1].em.slice(7))+' » (5 minutes de décalage)');
ok(R.filter(x=>/Eyniss/.test(x.lab||'')).length===1&&!R.some(x=>/Ta séance, /.test(x.lab||''))&&!R.some(x=>x.nom==='Ta séance'&&!x.live),'son direct prend la place de sa story (et le tien de la tienne) : jamais deux fois');
ok(!R.some(x=>x.live&&['u3','u4','u5'].includes(x.u)),'pas en direct : un trader qu’on ne suit pas, un direct muet depuis 5 min, un direct fini');
ok(await p.evaluate(()=>!Object.keys(CML.vus).includes('u3')),'on ne lit que les traders qu’on suit');
await shot('rail');
// La visionneuse.
await p.evaluate(()=>document.querySelector('.cm-story[data-cml="u2"]').focus());
await p.keyboard.press('Enter');
await p.waitForFunction(()=>{const o=document.getElementById('cm-live');return o&&o.classList.contains('on')&&o.querySelector('.cml-sg canvas')},null,{timeout:8000}).catch(()=>{});
await p.waitForTimeout(500);
const vue=()=>p.evaluate(()=>{const o=document.getElementById('cm-live');if(!o||!o.classList.contains('on'))return null;const f=o.querySelector('.cml-f'),r=f.getBoundingClientRect();
  const k=[...o.querySelectorAll('.cml-k>div')].map(x=>x.textContent);
  return {t:o.querySelector('#cml-t').textContent,em:o.querySelector('.cml-tete em').textContent,badge:(o.querySelector('.cml-badge')||{}).textContent,k,
    cv:!!o.querySelector('.cml-sg canvas'),foc:document.activeElement&&document.activeElement.closest('#cm-live')?document.activeElement.className:'',
    r:{l:Math.round(r.left),t:Math.round(r.top),b:Math.round(r.bottom),w:Math.round(r.width),rt:Math.round(r.right)},titres:o.querySelectorAll('[title]').length,
    x:(()=>{const b=o.querySelector('.cml-x').getBoundingClientRect();return Math.round(Math.min(b.width,b.height))})(),
    deb:f.scrollWidth>f.clientWidth+1,modal:f.getAttribute('aria-modal')}});
let V=await vue();
ok(V&&V.t==='Eyniss'&&V.badge==='EN DIRECT'&&/Décalé de 5 min · depuis \d\d:\d\d/.test(V.em)&&!/différé/i.test(V.em)&&V.modal==='true','la visionneuse : Eyniss, « EN DIRECT », « Décalé de 5 min · depuis … » (jamais « différé »)');
ok(V&&V.k[0].startsWith('Trades3')&&/^Points/.test(V.k[1])&&/le net reste privé/.test(V.k[1])&&/^PositionShort 1depuis/.test(V.k[2]),'trois trades, les points (le net reste privé), sa position (short 1)');
const bq=bougies[bougies.length-1], lim=Math.floor(T0/1000)-300;
const der=await p.evaluate(()=>{const G=CML.G;return G&&G.barres&&G.barres.length?G.barres[G.barres.length-1].time-G.off:null});
ok(V&&V.cv&&bq&&bq.sym==='MNQ'&&der!=null&&der<=lim&&der>lim-120,'ses trades sur les vraies bougies du MNQ, la dernière il y a 5 min : les bougies s’arrêtent au différé, elles aussi');
ok(V&&V.foc.includes('cml-x'),'le focus dans la visionneuse');
await shot('visionneuse');
await p.keyboard.press('Escape');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!document.getElementById('cm-live').classList.contains('on')&&document.activeElement&&document.activeElement.getAttribute('data-cml')==='u2'),'Échap la ferme et rend le focus à son anneau');
// La mienne : ce que voient mes abonnés.
await p.click('.cm-story[data-cml="moi"]');await p.waitForTimeout(700);
V=await vue();
ok(V&&V.t==='Ta séance en direct'&&/Ce que voient tes abonnés/.test(V.em)&&V.k[0].startsWith('Trades2')&&/le net reste privé/.test(V.k[1]),'ta séance : « Ce que voient tes abonnés », tes 2 trades passés le différé, sans ton net');
await p.evaluate(()=>cmlFermer());
// Il s'arrête, puis reprend : seulement le rail change, le compositeur garde ce qui est tapé.
await p.evaluate(()=>{const t=document.getElementById('sf-ta');if(t){t.value='Belle ouverture';t.focus()}});
await p.evaluate(async()=>{window.__db['direct/u2']=Object.assign({},window.__db['direct/u2'],{fin:Date.now(),tr:[],pos:''});CML.vus.u2.lu=0;await cmlLire(['u2']);});await p.waitForTimeout(300);
R=await rail();
ok(!R.some(x=>x.u==='u2')&&R.some(x=>/Séance de Eyniss/.test(x.lab||'')),'il s’arrête : son anneau s’éteint, sa story revient à sa place');
ok(await p.evaluate(()=>{const t=document.getElementById('sf-ta');return !!t&&t.value==='Belle ouverture'&&document.activeElement===t}),'le reste du Fil n’a pas bougé : le compositeur garde ce qui est tapé et la main');
await p.evaluate(async()=>{window.__db['direct/u2']=Object.assign({},window.__db['direct/u2'],{fin:0,maj:Date.now()});CML.vus.u2.lu=0;await cmlLire(['u2']);});await p.waitForTimeout(300);
R=await rail();
ok(R.some(x=>x.u==='u2'&&x.live),'il reprend : l’anneau revient');

// ── 3. Le profil ──
await p.evaluate(()=>{sfProfil('u2')});await p.waitForTimeout(900);
const prof=()=>p.evaluate(()=>{const a=document.querySelector('#soc-host .cm-ig-av');if(!a)return null;const pa=a.querySelector('.cml-pastille'),r=a.getBoundingClientRect(),pr=pa?pa.getBoundingClientRect():null;
  return {live:a.classList.contains('cml-live'),fond:getComputedStyle(a).backgroundColor,pa:pa?pa.textContent:'',lab:a.getAttribute('aria-label'),tip:a.getAttribute('data-tip'),role:a.getAttribute('role'),
    paCentre:pr?Math.abs((pr.left+pr.right)/2-(r.left+r.right)/2)<2:false,story:a.classList.contains('story')}});
let Pf=await prof();
ok(Pf&&Pf.live&&Pf.fond===ROUGE&&Pf.pa==='EN DIRECT'&&Pf.paCentre&&!Pf.story,'son profil : la photo dans l’anneau rouge, « EN DIRECT » posé dessous');
ok(Pf&&Pf.role==='button'&&/Eyniss est en direct/.test(Pf.lab)&&Pf.tip==='En direct : voir sa séance','un bouton qui le dit (« Eyniss est en direct : voir sa séance »)');
await shot('profil');
await p.evaluate(()=>document.querySelector('#soc-host .cm-ig-av').focus());await p.keyboard.press('Enter');await p.waitForTimeout(700);
V=await vue();
ok(V&&V.t==='Eyniss','un clic (ou Entrée) ouvre sa séance en direct');
await p.keyboard.press('Escape');await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.classList.contains('cm-ig-av')),'Échap rend le focus à sa photo');
await p.evaluate(()=>{sf.profil=null;soc.onglet='profil';renderCommu()});await p.waitForTimeout(900);
Pf=await prof();
ok(Pf&&Pf.live&&/Tu es en direct/.test(Pf.lab),'ton profil : ta photo aussi, « Tu es en direct : ce que voient tes abonnés »');
// ── Explorer ──
await p.evaluate(()=>{EX.tr='pop';soc.onglet='explorer';renderCommu()});await p.waitForTimeout(900);
// À la une : un trader suivi en direct passe en premier (la photo dans l'anneau rouge, « Voir sa séance »)
const une=await p.evaluate(()=>{const c=document.querySelector('.cm-une');return c&&{k:c.className,t:c.innerText.replace(/\s+/g,' '),lr:!!c.querySelector('.cm-une-lr.cml-live'),past:!!c.querySelector('.cml-pastille')}});
ok(une&&/k-live/.test(une.k)&&/Eyniss trade en ce moment/.test(une.t)&&/5 min de décalage/.test(une.t)&&!/différé/i.test(une.t)&&une.lr&&une.past,'Explorer, à la une : « '+(une&&une.t.slice(0,90))+' »');
await p.evaluate(()=>document.querySelector('.cm-une.k-live .cm-une-a .cm-btn').click());await p.waitForTimeout(900);
ok(await p.evaluate(()=>!!document.querySelector('#cm-live.on')||!!document.querySelector('#cm-live[open],#cm-live:not([hidden])')),'« Voir sa séance » : sa séance en direct');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
const xp=await p.evaluate(()=>{const L=[...document.querySelectorAll('#soc-host .cm-xp-pc-a')];const e=L.find(b=>/Eyniss/.test(b.getAttribute('aria-label')||''));
  return e?{live:!!e.querySelector('.cm-xp-av.cml-live .cml-pastille'),lab:e.getAttribute('aria-label')}:null});
ok(xp?xp.live&&/\(en direct\)/.test(xp.lab):true,xp?'Explorer : sa carte porte l’anneau, et le dit':'Explorer : Eyniss n’y est pas mis en avant (rien à montrer)');

// ── 4. Les réglages : Modifier le profil → Confidentialité ──
await regle({on:false,del:5,net:false});await publie(true);
D=await dbDoc('direct/moi');
ok(D&&D.fin>0&&D.tr.length===0,'éteindre : le direct se ferme à l’instant (fini, sans trades)');
await p.evaluate(()=>{soc.onglet='profil';sf.profil=null;renderCommu()});await p.waitForTimeout(700);
await p.evaluate(()=>spEditer());await p.waitForTimeout(500);
const reg=()=>p.evaluate(()=>{const b=document.querySelector('.cm-sheet .cm-e-live');if(!b)return null;const x=b.querySelector('.cm-e-live-x');
  return {on:b.classList.contains('on'),sw:document.getElementById('sp-direct').checked,xVisible:!!(x&&x.offsetParent),del:(document.getElementById('sp-direct-del')||{}).value,
    net:(document.getElementById('sp-direct-net')||{}).checked,ko:!!b.querySelector('.cm-e-live-ko'),n:!!b.querySelector('.cm-e-live-n'),titres:document.querySelectorAll('.cm-sheet [title]').length,
    seg:[...b.querySelectorAll('.cm-e-del button')].map(x=>x.textContent+(x.getAttribute('aria-checked')==='true'?'*':'')).join(' · ')}});
let G=await reg();
ok(G&&!G.on&&!G.sw&&!G.xVisible,'la feuille : « En direct pendant que tu trades », éteint ; le différé et le net attendent qu’on l’allume');
await p.evaluate(()=>{const s=document.getElementById('sp-direct');s.closest('label').scrollIntoView({block:'center'})});
await p.click('.cm-e-live label.cm-sw:has(#sp-direct)');await p.waitForTimeout(200);
G=await reg();
ok(G&&G.on&&G.sw&&G.xVisible&&G.seg==='5 min* · 10 min · 15 min','allumé : le différé (5 min · 10 min · 15 min) et « Montrer mon net » paraissent');
await p.click('.cm-e-del button[data-v="10"]');await p.click('.cm-e-live label.cm-sw:has(#sp-direct-net)');await p.waitForTimeout(150);
G=await reg();
ok(G&&G.del==='10'&&G.net,'10 min de différé, le net montré');
await shot('reglages');
// Échap avec des changements : la fenêtre maison demande.
await p.keyboard.press('Escape');await p.waitForTimeout(400);
const conf=await p.evaluate(()=>{const o=[...document.querySelectorAll('.jda-ov,.jda')].find(x=>x.offsetParent);return o?o.textContent:''});
ok(/Abandonner/.test(conf),'Échap avec des changements : « Abandonner les changements ? »');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-b button,.jda button')].find(x=>/Continuer/.test(x.textContent));if(b)b.click()});await p.waitForTimeout(300);
await p.evaluate(()=>spEnregistrer());await p.waitForTimeout(900);
const sd=await p.evaluate(()=>getUserData().social.direct);D=await dbDoc('direct/moi');
ok(sd&&sd.on===true&&sd.del===10&&sd.net===true,'Enregistrer : social.direct = {on, del: 10, net}');
ok(D&&D.fin===0&&D.del===10&&typeof D.net==='number'&&D.tr.length===1,'la règle est vérifiée tout de suite : ton direct part (10 min de différé, ton net)');
// La règle refusée : la fenêtre le dit, la feuille aussi.
await p.evaluate(()=>{getUserData().social.direct={on:false,del:5,net:false};fbFns.setDoc=async(d,v)=>{if(d.path.startsWith('direct/')){const e=new Error('Missing or insufficient permissions.');e.code='permission-denied';throw e}return window.__setDoc(d,v)}});
await p.evaluate(()=>spEditer());await p.waitForTimeout(400);
await p.click('.cm-e-live label.cm-sw:has(#sp-direct)');await p.evaluate(()=>spEnregistrer());await p.waitForTimeout(1200);
const al=await p.evaluate(()=>{const o=[...document.querySelectorAll('.jda-ov,.jda')].find(x=>x.offsetParent);return o?o.textContent:''});
ok(/Le direct n’est pas encore ouvert/.test(al)&&/règle Firestore « direct »/.test(al),'refusée : « Le direct n’est pas encore ouvert · la règle Firestore « direct » doit être publiée »');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.evaluate(()=>spEditer());await p.waitForTimeout(400);
G=await reg();
ok(G&&G.ko,'la feuille le redit, sous le réglage');
await p.evaluate(()=>{fbFns.setDoc=window.__setDoc;spFermer(true)});
// Sans synchro Tradovate : la feuille dit d'où viennent les trades.
await p.evaluate(()=>{const A=getUserData().accounts;Object.keys(A).forEach(k=>{if(A[k].tvx){A[k].__tvx=A[k].tvx;delete A[k].tvx}});spEditer()});await p.waitForTimeout(400);
G=await reg();
ok(G&&G.n,'sans compte relié : « Le direct suit la synchro Tradovate… »');
await p.evaluate(()=>{spFermer(true);const A=getUserData().accounts;Object.keys(A).forEach(k=>{if(A[k].__tvx){A[k].tvx=A[k].__tvx;delete A[k].__tvx}})});

// ── 5. Le reste ──
const tit=await p.evaluate(()=>{soc.onglet='fil';renderCommu();return document.querySelectorAll('#soc-host [title],#cm-live [title]').length});
ok(tit===0&&natives===0,'aucun title, rien de natif');
if(mobile){
  await p.waitForTimeout(800);
  R=await rail();
  ok(R&&R.filter(x=>x.live).every(x=>x.h>=40),'au téléphone : chaque anneau du rail est une cible d’au moins 40 px');
  await p.click('.cm-story[data-cml="u2"]');await p.waitForTimeout(900);
  V=await vue();
  ok(V&&V.r.b>=H-1&&V.r.w>=W-1&&V.x>=40&&!V.deb,'la visionneuse monte du bas, sur toute la largeur ; « Fermer » fait 40 px ; rien ne déborde');
  await shot('mobile');
  await p.keyboard.press('Escape');
}else{
  await p.click('.cm-story[data-cml="u2"]');await p.waitForTimeout(900);
  V=await vue();
  ok(V&&V.r.l>=0&&V.r.rt<=W&&V.r.b<=H&&!V.deb,'la visionneuse tient dans l’écran, rien ne déborde');
  await p.keyboard.press('Escape');
}
// ── 6. La synchro n'est qu'au compte de Hichem : un autre membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026), n'ont pas de direct ──
// Ni publier le sien, ni lire celui de ceux qu'il suit (Eyniss est en direct), ni anneau, ni visionneuse, ni réglage.
for(const em of ['t@e.fr','eyniss.bouzned@outlook.fr']){
  const qui=em==='t@e.fr'?'un membre':'l’adresse voisine d’un admin';
  await p.evaluate(e=>{currentUser=Object.assign({},currentUser,{email:e});tvxDemarrer();const d=getUserData();d.social.direct={on:true,del:5,net:true};
    window.__direct=JSON.stringify(window.__db['direct/moi']||null);
    const now=Date.now();window.__db['direct/u2']=Object.assign({},window.__db['direct/u2'],{maj:now-20000,fin:0})},em);
  await p.evaluate(()=>{CML.fin=false;CML.dernier='';return cmlPublier(true)});
  await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;renderCommu()});await p.waitForTimeout(1600);
  const r=await p.evaluate(async()=>{const o={ecrit:JSON.stringify(window.__db['direct/moi']||null)!==window.__direct,liste:cmlListe().length,u2:cmlEnDirect('u2'),
      lu:(await cmlLire(['u2'],true)).length,rail:document.querySelectorAll('#soc-host .cm-story-live,#soc-host .cml-live').length};
    soc.onglet='profil';sfProfil('u2');await new Promise(r=>setTimeout(r,900));o.profil=document.querySelectorAll('#soc-host .cml-live').length;
    soc.onglet='explorer';renderCommu();await new Promise(r=>setTimeout(r,1200));
    o.explorer=document.querySelectorAll('#soc-host .cml-live').length+[...document.querySelectorAll('#soc-host .cm-une')].filter(x=>/EN DIRECT/.test(x.textContent)).length;
    await cmlVoir('u2');o.vue=!!document.querySelector('#cm-live.on');
    soc.onglet='profil';sf.profil=null;renderCommu();await new Promise(r=>setTimeout(r,500));spEditer();await new Promise(r=>setTimeout(r,500));
    const f=document.querySelector('.cm-sheet');o.reglage=!!document.querySelector('.cm-sheet .cm-e-live')||/En direct pendant que tu trades|synchro Tradovate/.test(f?f.textContent:'');
    try{spFermer(true)}catch(_){}
    return o});
  ok(!r.ecrit,qui+' : son direct, même allumé, ne part pas (direct/moi n’est pas écrit)');
  ok(!r.liste&&!r.u2&&!r.lu,qui+' : le direct de ceux qu’il suit n’est ni lu ni montré');
  ok(!r.rail&&!r.profil&&!r.explorer,qui+' : aucun anneau « En direct » — ni le rail du Fil, ni le profil, ni Explorer');
  ok(!r.vue,qui+' : la visionneuse ne s’ouvre pas');
  ok(!r.reglage,qui+' : Modifier le profil n’a pas le réglage « En direct » (ni la mention de la synchro)');
}
await p.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'hichemgff@gmail.com'})});

ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
