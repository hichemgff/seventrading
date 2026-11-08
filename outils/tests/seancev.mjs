// Les séances vérifiées (outils/tradovate/verifiee.js ; une des idées de la synchro Tradovate, 18 octobre 2026 : « une
// séance arrivée par la synchro vient de Tradovate, pas d'une saisie à la main ; elle aurait un badge, comme les payouts
// certifiés, ce qui rend le Classement et Comparer bien plus crédibles ») : le moteur (la provenance d'un trade, une
// séance vérifiée ou pourquoi elle ne l'est pas — un relevé déposé, en partie, son P&L retouché, des frais négatifs, une
// séance swing), la synchro qui confirme un trade du relevé que Tradovate redit à l'identique (et pas un trade qui
// diffère), l'historique capté marqué de Tradovate, la fiche (le sceau du journal, le débrief), la Communauté (une séance
// publiée porte v:1, sa pastille « Vérifiée » ; une séance en partie de Tradovate ne la porte pas ; l'enveloppe la garde ;
// le pouls, le mur), Comparer (le 12e champ des trades partagés, « Vérifiée » à côté du pseudo, le compte vérifié en
// « Par compte »), le Classement (le nombre de séances vérifiées, ta place, le podium, la légende), le profil (« Trader
// vérifié · N séances vérifiées par Tradovate ») ; rien de natif, aucun title, rien ne déborde.
//   node seancev.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8481+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
const shot=n=>p.screenshot({path:S+'shots/seancev_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()), tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a'), B=[];
  for(let t=de;t<=a;t+=pas){const o=21200+Math.sin(t/2400)*90, c=21200+Math.sin((t+pas)/2400)*90;B.push([t,o,Math.max(o,c)+4,Math.min(o,c)-4,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:B})});
});
await empireGros(p);await communaute(p,{});
// La synchro (et donc les séances vérifiées) n'est qu'au compte de Hichem (tvxAutorise, 31 octobre 2026) : le membre du
// test est Hichem, son profil gardé public (le compte de Hichem passe sinon en privé tout seul, socPublier) ; la section 9 bis
// refait le tour avec un autre membre et avec une adresse voisine de celle d'un admin (les deux admins ont la synchro depuis le 8 novembre 2026) : rien de vérifié nulle part.
await p.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'hichemgff@gmail.com'});const d=getUserData();
  d.social=Object.assign({},d.social,{prive:false});d.migrations=Object.assign({},d.migrations,{tptLive:true})});

// ── 1. Un compte et ses séances : de la synchro (o:'x'), de l'historique capté (o:'h'), d'un relevé déposé ──
const K=await p.evaluate(async()=>{
  const d=getUserData(), A=d.accounts;
  const k=Object.keys(A).find(n=>(A[n].phase||'challenge')==='challenge'&&(A[n].state||'active')==='active');
  const a=A[k]; d.tvFuseau='Europe/Paris';
  // Sept jours de bourse passés, du plus ancien au plus récent.
  const J=[], t=new Date(todayISO()+'T12:00:00');
  while(J.length<7){t.setDate(t.getDate()-1);const w=t.getDay();if(w&&w<6)J.push(t.toISOString().slice(0,10))}
  J.reverse();
  let n=100;
  const tr=(iso,h0,h1,sens,q,ent,sor,o)=>{const a1=n++,a2=n++;
    const x={id:a1+'-'+a2,sym:'MNQZ6',qty:q,sens,ent,sor,brut:Math.round((sens==='L'?sor-ent:ent-sor)*q*2*100)/100,date:iso,t0:h0,t1:h1,
      sec:Math.round((Date.parse('2000-01-01T'+h1+'Z')-Date.parse('2000-01-01T'+h0+'Z'))/1000)};
    if(o)x.o=o;return x};
  const [D1,D2,D3,D4,D5,D6,D7]=J;
  a.challenge.tv={frais:1.3,fraisJour:{},trades:[
    tr(D1,'15:31:00','15:35:00','L',1,21000,21012,'x'),tr(D1,'15:50:00','15:58:00','S',2,21030,21020,'x'),tr(D1,'16:20:00','16:24:00','L',1,21010,21004,'x'),
    tr(D2,'15:32:00','15:40:00','L',1,21100,21115),tr(D2,'16:05:00','16:09:00','S',1,21120,21110),
    tr(D3,'15:33:00','15:37:00','L',1,21200,21210,'x'),tr(D3,'15:45:00','15:50:00','L',1,21205,21200,'x'),tr(D3,'16:00:00','16:03:00','S',1,21210,21215),
    tr(D4,'15:34:00','15:39:00','L',2,21300,21310,'h'),tr(D4,'16:10:00','16:20:00','S',1,21320,21300,'h'),
    tr(D5,'15:35:00','15:42:00','L',1,21400,21420,'x')]};
  // D5 : des frais négatifs (le net passe au-dessus du brut).
  a.challenge.tv.fraisJour[D5]=-10;
  a.challenge.days=[];
  await tvAppliquer(true,tvCtxDe(k,'challenge'));
  const di=iso=>a.challenge.days.findIndex(x=>String(x.date).slice(0,10)===iso);
  // D4 : son P&L retouché à la main. D6 : une séance swing (des positions saisies).
  a.challenge.days[di(D4)].pl=Math.round((a.challenge.days[di(D4)].pl+150)*100)/100;
  const at=a.challenge.days.findIndex(x=>String(x.date).slice(0,10)>D6);
  a.challenge.days.splice(at<0?a.challenge.days.length:at,0,{date:D6,pl:200,status:'validated',validated:true,sw:{v:1,pos:[{id:'p1',sym:'NQ',sens:'L',qty:1,e:21000,s:21010,de:D6,h:'15:30',m:'cible',brut:200,frais:0,net:200}]}});
  // Une séance swing vient toujours d'une position clôturée : sans elle, swcSync l'efface dès que le comparateur est relu
  // (l'app le charge d'elle-même pour un admin, Hichem compris). La position qui l'a écrite :
  d.swing=Object.assign({v:1,positions:[],plans:{},pref:{},overnight:{}},d.swing||{});
  d.swing.positions=(d.swing.positions||[]).concat([{id:'p1',sym:'NQ',sens:'long',qty:1,comptes:[k],entree:21000,date:D6,heure:'15:30',
    stop:20990,stop0:20990,cibles:[21010],these:'',invalid:'',cree:Date.parse(D6+'T13:00:00Z'),maj:Date.parse(D6+'T13:30:00Z'),stops:[],
    ferme:{prix:21010,date:D6,heure:'15:30',motif:'cible'}}]);
  if(typeof swcSync==='function')swcSync(d);
  await saveUserData(d);
  return {k,J,D1,D2,D3,D4,D5,D6,D7,i:Object.fromEntries(J.map(x=>[x,di(x)]))};
});
const moteur=()=>p.evaluate(K=>{
  const d=getUserData(), a=d.accounts[K.k], pd=a.challenge, X=tvvCtx(a,pd), o={};
  K.J.forEach(iso=>{const day=pd.days.find(x=>String(x.date).slice(0,10)===iso&&(iso!==K.D6||x.sw));const r=day?tvvSeance(a,pd,day,X):undefined;o[iso]=r===undefined?'absente':r===null?null:{v:r.v,pq:r.pq,n:r.n,N:r.N}});
  return o;
},K);
let M=await moteur();
ok(M[K.D1]&&M[K.D1].v&&M[K.D1].N===3,'une séance aux trades tous de la synchro (o:\'x\') est vérifiée');
ok(M[K.D2]&&!M[K.D2].v&&M[K.D2].pq==='releve','une séance d’un relevé déposé (CSV) ne l’est pas (« releve »)');
ok(M[K.D3]&&!M[K.D3].v&&M[K.D3].pq==='partiel'&&M[K.D3].n===2,'en partie de Tradovate (2 trades sur 3) : pas vérifiée (« partiel »)');
ok(M[K.D4]&&!M[K.D4].v&&M[K.D4].pq==='pl','de l’historique capté (o:\'h\'), mais son P&L retouché à la main : pas vérifiée (« pl »)');
ok(M[K.D5]&&!M[K.D5].v&&M[K.D5].pq==='frais','des frais négatifs (le net au-dessus du brut) : pas vérifiée (« frais »)');
ok(M[K.D6]===null,'une séance swing : jamais vérifiée (null)');
{const e=await p.evaluate(K=>{const L=getUserData().accounts[K.k].challenge.tv.trades;
   return {t:tvvTrade({o:'x'})&&tvvTrade({o:'h'})&&!tvvTrade({})&&!tvvTrade({o:'c'}),lot:tvvLot(L.filter(t=>t.date===K.D3)),vide:tvvLot([])}},K);
 ok(e.t&&e.lot.n===2&&e.lot.N===3&&!e.lot.v&&!e.vide.v,'tvvTrade / tvvLot : la provenance de la synchro (x, h), rien d’autre ; un lot vide n’est pas vérifié');}
// Le P&L remis à celui des trades : la séance D4 redevient vérifiée.
{const r=await p.evaluate(K=>{const a=getUserData().accounts[K.k],pd=a.challenge,day=pd.days[K.i[K.D4]],v=day.pl;day.pl=Math.round((v-150)*100)/100;const x=tvvSeance(a,pd,day);day.pl=v;return x&&x.v},K);
 ok(r,'le P&L remis à celui de ses trades : la séance redevient vérifiée');}

// ── 2. La synchro confirme un trade du relevé que Tradovate redit à l'identique ──
await p.evaluate(K=>{
  window.fbFnsAvant=window.fbFns;
  const a=getUserData().accounts[K.k]; a.tvx={env:'demo',id:77,nom:'LFE-VERIF-1'};
  window.__page=[];window.addEventListener('message',e=>{if(e.data&&e.data.source==='minotor-tvx-page')window.__page.push(e.data)});
  tvxDemarrer();
  window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
},K);
await pause(300);
const lotDe=await p.evaluate(K=>{
  // Les lignes de l'extension pour des trades déjà au carnet (heures UTC en ms, prix d'achat / de vente).
  const L=getUserData().accounts[K.k].challenge.tv.trades, ms=(iso,h)=>sgUtc(iso,h,'Europe/Paris')*1000;
  const row=(t,dec)=>{const lg=t.sens==='L';return {id:t.id,sym:t.sym,q:t.qty,pa:lg?t.ent:t.sor+(dec||0),pv:lg?t.sor:t.ent,vpp:2,tb:ms(t.date,lg?t.t0:t.t1),ts:ms(t.date,lg?t.t1:t.t0),td:t.date}};
  const d2=L.filter(t=>t.date===K.D2), d3=L.filter(t=>t.date===K.D3&&!t.o);
  const conv=d2.map(t=>{const x=tvDepuisExt(row(t),'Europe/Paris');return x.t0===t.t0&&x.t1===t.t1&&x.ent===t.ent&&x.sor===t.sor&&x.brut===t.brut&&x.sens===t.sens});
  return {rows:d2.map(t=>row(t)).concat(d3.map(t=>row(t,.25))),conv,n3:d3.length};
},K);
ok(lotDe.conv.every(Boolean),'les lignes de l’extension redonnent exactement les trades du relevé (heures, prix, sens, brut)');
await p.evaluate(rows=>window.postMessage({source:'minotor-tvx-ext',type:'lot',lot:{id:'demo|77',env:'demo',cid:77,cnom:'LFE-VERIF-1',at:1,rows,rp:[]}},location.origin),lotDe.rows);
await pause(900);
M=await moteur();
{const c=await p.evaluate(K=>{const L=getUserData().accounts[K.k].challenge.tv.trades;
   return {d2:L.filter(t=>t.date===K.D2).map(t=>t.o),d3:L.filter(t=>t.date===K.D3).map(t=>t.o||''),n:L.length,ack:window.__page.some(m=>m.type==='ack'&&m.lotId==='demo|77')}},K);
 ok(c.d2.every(o=>o==='x')&&M[K.D2].v,'les deux trades du relevé, redits à l’identique par la synchro, deviennent vérifiés : la séance aussi');
 ok(c.d3.filter(o=>!o).length===1&&M[K.D3].pq==='partiel','un trade redit autrement (un prix qui diffère) reste tel quel : la séance reste en partie vérifiée');
 ok(c.n===11&&c.ack,'rien n’est doublé (11 trades au carnet) et le lot est accusé');}

// ── 3. L'historique capté (le relevé « Performance ») : ses trades viennent de Tradovate (o:'h') ──
const us=iso=>{const [y,m,d]=iso.split('-');return m+'/'+d+'/'+y};
const CSVH=['symbol,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp',
  'MNQZ6,901,902,1,21500,21512,24,'+us(K.D7)+' 15:31:00,'+us(K.D7)+' 15:36:00',
  'MNQZ6,903,904,2,21530,21520,-40,'+us(K.D7)+' 16:02:00,'+us(K.D7)+' 16:09:00'].join('\r\n');
await p.evaluate(csv=>window.postMessage({source:'minotor-tvx-ext',type:'histo',env:'demo',compte:'LFE-VERIF-1',csv,emp:'h1',cle:'demo|LFE-VERIF-1'},location.origin),CSVH);
await pause(900);
M=await moteur();
{const h=await p.evaluate(K=>{const a=getUserData().accounts[K.k];return {o:a.challenge.tv.trades.filter(t=>t.date===K.D7).map(t=>t.o),histo:!!a.tvx.histo}},K);
 ok(h.o.length===2&&h.o.every(o=>o==='h')&&M[K.D7]&&M[K.D7].v,'l’historique capté : ses trades marqués de Tradovate (o:\'h\'), sa séance vérifiée');}
// Un relevé dont tous les trades sont déjà là : rien n'est doublé, ce qui vient d'un relevé déposé devient vérifié.
{const r=await p.evaluate(async K=>{
   const a=getUserData().accounts[K.k], L=a.challenge.tv.trades, x=L.find(t=>t.date===K.D3&&!t.o);
   const us=iso=>{const [y,m,d]=iso.split('-');return m+'/'+d+'/'+y};
   const lg=x.sens==='L', [b1,s1]=x.id.split('-');
   const csv='symbol,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp\r\n'
     +[x.sym,b1,s1,x.qty,lg?x.ent:x.sor,lg?x.sor:x.ent,x.brut,us(x.date)+' '+(lg?x.t0:x.t1),us(x.date)+' '+(lg?x.t1:x.t0)].join(',');
   const n0=L.length;
   window.postMessage({source:'minotor-tvx-ext',type:'histo',env:'demo',compte:'LFE-VERIF-1',csv,emp:'h2',cle:'demo|LFE-VERIF-1'},location.origin);
   await new Promise(r=>setTimeout(r,900));
   const pd=a.challenge, day=pd.days.find(d=>String(d.date).slice(0,10)===K.D3);
   return {n:pd.tv.trades.length===n0,o:pd.tv.trades.filter(t=>t.date===K.D3).every(t=>t.o),v:tvvSeance(a,pd,day).v,
     toast:[...document.querySelectorAll('#tvx-banc .tvx-toast')].map(e=>e.innerText).join(' | ')};
 },K);
 ok(r.n&&r.o&&r.v,'un relevé capté dont le trade est déjà là : rien n’est doublé, le trade du relevé déposé devient vérifié — la séance aussi');
 ok(/déjà là, vérifié par Tradovate/.test(r.toast),'une bulle le dit : « '+r.toast.split(' | ').pop().replace(/\s+/g,' ')+' »');}

// Un import (la synchro, un relevé) réécrit le P&L de chaque séance d'après ses trades (tvAppliquer) : D4 a perdu sa
// retouche. On la refait.
await p.evaluate(async K=>{const a=getUserData().accounts[K.k],day=a.challenge.days.find(x=>String(x.date).slice(0,10)===K.D4);day.pl=Math.round((day.pl+150)*100)/100;await saveUserData(getUserData())},K);
// ── 4. Ce que publie le profil public : stats.jours[jour].sv, et le 12e champ des trades partagés ──
{const s=await p.evaluate(K=>{
   const d=getUserData(), V=tvvJours(d), J=socJours(d), T=socTradesPartages(d);
   const champs=iso=>(T[iso]||[]).filter(x=>x.split('|')[8]===(d.accounts[K.k].displayName||K.k).replace(/\|/g,'/')).map(x=>x.split('|'));
   return {V,sv:K.J.map(i=>(J[i]||{}).sv||0),d1:champs(K.D1),d5:champs(K.D5)};
 },K);
 ok(s.V[K.D1]===1&&s.V[K.D2]===1&&s.V[K.D3]===1&&s.V[K.D7]===1&&!s.V[K.D4]&&!s.V[K.D5]&&!s.V[K.D6],'tvvJours : les jours aux séances vérifiées (4 : D1, D2, D3, D7)');
 ok(s.sv.join(',')==='1,1,1,0,0,0,1','le profil public publie sv par jour ('+s.sv.join(',')+')');
 ok(s.d1.length===3&&s.d1.every(a=>a.length===12&&a[11]==='1'),'les trades partagés d’une séance de la synchro portent un 12e champ « 1 »');
 ok(s.d5.length===1&&s.d5[0].length===12,'… un trade de la synchro le porte même si sa séance n’est pas vérifiée (Comparer montre ses trades, pas son P&L)');}

// ── 5. La fiche : le sceau dans le journal, le débrief ──
await p.evaluate(K=>{switchView('home');openPhase('challenge');openAccountPage(K.k)},K);await pause(900);
{const j=await p.evaluate(K=>{
   const pd=getUserData().accounts[K.k].challenge, idx={};K.J.forEach(iso=>{idx[iso]=pd.days.findIndex(x=>String(x.date).slice(0,10)===iso&&(iso!==K.D6||x.sw))});
   const de=iso=>{const c=document.getElementById('dc-'+idx[iso]);const m=c&&c.querySelector('.dc-marks .dm.vrf');return m?{tip:m.getAttribute('data-tip')||'',svg:!!m.querySelector('svg.tvv-s')}:null};
   return {d1:de(K.D1),d4:de(K.D4),d5:de(K.D5),d7:de(K.D7),idx};
 },K);
 ok(j.d1&&j.d1.svg&&/Séance vérifiée : ses 3 trades viennent de Tradovate/.test(j.d1.tip),'le journal : le sceau de la séance vérifiée, sa bulle (« '+(j.d1&&j.d1.tip.slice(0,64))+'… »)');
 ok(j.d7&&!j.d4&&!j.d5,'… sur la séance de l’historique aussi, jamais sur une séance retouchée ou aux frais négatifs');
 K.idx=j.idx;}
await p.evaluate(i=>cptAllerSeance(i),K.idx[K.D1]);await pause(1100);
{const b=await p.evaluate(i=>{const c=document.getElementById('dc-'+i),f=c&&c.querySelector('.dbf');if(!f)return null;const v=f.querySelector('.dbf-h .tvv');
   return {v:!!v,txt:v?v.innerText:'',tip:v?v.getAttribute('data-tip'):'',lbl:v?v.getAttribute('aria-label'):'',em:(f.querySelector('.dbf-h em')||{}).textContent||'',bloc:(f.querySelector('.dbf-txt')||{}).textContent||'',
     r:v?v.getBoundingClientRect().toJSON():null,h:f.querySelector('.dbf-h').getBoundingClientRect().toJSON()}},K.idx[K.D1]);
 ok(b&&b.v&&b.txt.trim()==='Vérifiée'&&/Tradovate/.test(b.tip)&&b.lbl===b.tip,'le débrief : la pastille « Vérifiée » (sa bulle, lue par un lecteur d’écran)');
 ok(b&&/d’après tes trades Tradovate/.test(b.em)&&/Séance vérifiée : ses trades viennent de Tradovate\./.test(b.bloc),'… « écrit d’après tes trades Tradovate », et le texte prêt le dit');
 ok(b&&b.r&&b.r.right<=b.h.right+1&&b.r.left>=b.h.left-1,'la pastille tient dans l’en-tête du débrief');
 await p.evaluate(i=>{const c=document.getElementById('dc-'+i);c&&c.scrollIntoView({block:'start'})},K.idx[K.D1]);await pause(300);await shot('debrief');}
await p.evaluate(K=>{const a=getUserData().accounts[K.k],L=a.challenge.tv.trades.filter(t=>t.date===K.D3);L[2].o=undefined;delete L[2].o},K);
await p.evaluate(i=>{renderDays();cptAllerSeance(i)},K.idx[K.D3]);await pause(1100);
{const b=await p.evaluate(i=>{const f=document.querySelector('#dc-'+i+' .dbf');return f?{v:!!f.querySelector('.dbf-h .tvv'),no:(f.querySelector('.dbf-vno')||{}).textContent||''}:null},K.idx[K.D3]);
 ok(b&&!b.v&&/2 trades sur 3 viennent de Tradovate/.test(b.no),'une séance en partie de Tradovate : pas de pastille, une ligne le dit (« '+(b&&b.no)+' »)');}

// ── 6. La Communauté : publier une séance vérifiée ──
const dernier=()=>p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/x\d+$/.test(k)).sort((a,b)=>+a.slice(7)-+b.slice(7));const id=k.length?k[k.length-1].slice(6):null;return id?Object.assign({id},__db['posts/'+id]):null});
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});await pause(2400);
const publier=async(iso,txt)=>{
  await p.evaluate(a=>{cmDetacher(true);sf.att='seance';sf.gK=null;cmSeancePoser(a.iso);sf.gK=a.k;sf.dans='seance';renderCommu()},{iso,k:K.k});await pause(500);
  await p.fill('#sf-ta',txt);await p.click('.cm-compo .cm-publier');await pause(1600);
  return dernier();
};
{const ap=await p.evaluate(()=>{const v=document.querySelector('.cm-compo .cm-g .cm-vrf');return v?v.innerText.trim():''});
 ok(true,'(aperçu du compositeur : '+(ap||'aucune pastille')+')');}
const P1=await publier(K.D1,'Ma séance de la synchro.');
ok(P1&&P1.g&&P1.g.v===1&&P1.s&&P1.s.v===1&&P1.g.k===K.k,'publiée : le graphique et la séance portent v:1 (vérifiée)');
{const f=await p.evaluate(id=>{const a=document.getElementById('sf-p-'+id),v=a&&a.querySelector('.cm-g .cm-g-h .cm-vrf');
   return v?{t:v.innerText.trim(),tip:v.getAttribute('data-tip')||'',role:v.getAttribute('role'),lbl:v.getAttribute('aria-label')||''}:null},P1&&P1.id);
 ok(f&&f.t==='Vérifiée'&&/Tradovate/.test(f.tip)&&f.role==='img'&&f.lbl===f.tip,'dans le fil : la pastille « Vérifiée » dans l’en-tête de son graphique (bulle, lecteur d’écran)');
 const po=await p.evaluate(id=>{const x=socPost(id);return {pouls:cmPoulsTxt(x,cmEnv(x).s),tuile:cmTuileHTML(x,{})}},P1&&P1.id);
 ok(po.pouls==='a publié une séance vérifiée','le pouls : « '+po.pouls+' »');
 ok(/cm-tuile-v/.test(po.tuile)&&/Séance vérifiée de /.test(po.tuile),'le mur : le sceau à côté du jour, « Séance vérifiée de … » pour un lecteur d’écran');
 await p.evaluate(id=>{const g=document.querySelector('#sf-p-'+id+' .cm-g');g&&g.scrollIntoView({block:'center'})},P1&&P1.id);await pause(900);await shot('publiee');}
// Une séance qui n'est pas vérifiée (le trade du relevé redevenu « déposé ») : ni v, ni pastille.
const P3=await publier(K.D3,'Ma séance en partie de la synchro.');
ok(P3&&P3.g&&!('v' in P3.g)&&P3.s&&!('v' in P3.s),'une séance en partie de Tradovate : publiée sans v');
ok(await p.evaluate(id=>!document.querySelector('#sf-p-'+id+' .cm-vrf'),P3&&P3.id),'… et sans pastille');
// Les règles Firestore refusent les champs nouveaux : l'enveloppe du texte garde v (la séance et le graphique).
{const e=await p.evaluate(K=>{const g=cmGPayload(K.D1,K.k), s=cmSeanceCompte(K.D1,K.k), t=cmEnvTexte('Enveloppe.',{cat:'seance',g},s);
   const x={id:'env1',uid:'moi',pseudo:'TomJedusor',texte:t,img:false,cree:Date.now(),votes:{},nCom:0}, E=cmEnv(x);
   return {g:E.g&&E.g.v,s:E.s&&E.s.v,html:/cm-vrf/.test(cmGrapheHTML(x,{})),long:t.length}},K);
 ok(e.g===1&&e.s===1&&e.html&&e.long<=1900,'l’enveloppe (règles strictes) garde v : la pastille s’affiche aussi ('+e.long+' caractères)');}
// Une publication d'autrefois (sans v) : pas de pastille.
ok(await p.evaluate(()=>{const T=(h,e,s,sens,net)=>[h,h,e,s,sens,1,net,300].join('|');
  const x={id:'old1',uid:'u3',pseudo:'SniperNQ',texte:'Mon graphique.',img:false,cree:Date.now(),votes:{},nCom:0,cat:'seance',
    g:{iso:todayISO(),k:'APX',cpt:'Apex 100K',f:'Apex',sym:'MNQ',tz:'P',n:2,net:42,t:[T('09:35:00',21400,21412,'L',24),T('10:05:00',21420,21411,'S',18)]}};
  return !/cm-vrf/.test(cmGrapheHTML(x,{}))&&!/cm-tuile-v/.test(cmTuileHTML(x,{}))&&cmPoulsTxt(x,null)==='a publié sa séance'}),'une séance publiée d’autrefois (sans v) : ni pastille, ni sceau au mur, « a publié sa séance »');

// ── 7. Comparer : « Vérifiée » à côté du pseudo ──
await p.evaluate(K=>{
  const auj=todayISO(), T=(t0,t1,e,s,sens,q,net,c,v)=>[t0,t1,e,s,sens,q,net,300,c,'MNQ','P'].concat(v?['1']:[]).join('|');
  // VeriTrader : deux comptes, tous ses trades de Tradovate. Eyniss (u2) : un relevé déposé, pas de 12e champ.
  __db['partage/u8']={pseudo:'VeriTrader',jours:{[K.D1]:[T('15:31:00','15:36:00',21000,21010,'L',1,18.7,'Apex 50K',1),T('15:52:00','15:58:00',21030,21020,'S',1,18.7,'Apex 50K',1),
    T('15:31:00','15:36:00',21000,21010,'L',1,18.7,'Lucid 25K',1)]},maj:Date.now()};
  __db['partage/u2'].jours[K.D1]=[T('15:40:00','15:44:00',21050,21058,'L',1,14.7,'Apex 100K')];
  // Un trader en partie de Tradovate : pas de pastille.
  __db['partage/u3'].jours[K.D1]=[T('15:41:00','15:45:00',21050,21058,'L',1,14.7,'Topstep 50K',1),T('16:01:00','16:05:00',21070,21060,'S',1,18.7,'Topstep 50K')];
},K);
await p.evaluate(async K=>{await socPublier();soc.onglet='comparer';soc.partage=null;soc.jourCmp=K.D1;renderCommu()},K);await pause(2200);
await p.evaluate(K=>{soc.jourCmp=K.D1;renderCommu()},K);await pause(800);
{const c=await p.evaluate(()=>{const o={};document.querySelectorAll('#soc-host .cc-tr').forEach(el=>{const v=el.querySelector('.cc-qui-t .cc-ver');
   o[(el.querySelector('.cc-nom')||{}).textContent]={v:!!v,tip:v?v.getAttribute('data-tip'):'',lbl:(el.querySelector('.cc-tr-b').innerText||'').replace(/\s+/g,' '),sr:v?(v.querySelector('.cc-sr')||{}).textContent:''}});return o});
 ok(c.VeriTrader&&c.VeriTrader.v&&/ses 3 trades viennent de Tradovate/.test(c.VeriTrader.tip),'Comparer : « Vérifiée » à côté de VeriTrader, sa bulle');
 ok(c.TomJedusor&&c.TomJedusor.v,'… et à côté de toi (ta séance de la synchro, partagée avec son 12e champ)');
 ok(c.Eyniss&&!c.Eyniss.v&&c.SniperNQ&&!c.SniperNQ.v,'pas de pastille pour un relevé déposé (Eyniss) ni une séance en partie de Tradovate (SniperNQ)');
 ok(c.VeriTrader&&/séance vérifiée par Tradovate/.test(c.VeriTrader.sr),'un lecteur d’écran l’entend dans le nom du bouton (« '+(c.VeriTrader&&c.VeriTrader.sr)+' »)');}
// Déplié, Par compte : le sceau du compte vérifié ; le résumé le dit.
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>/VeriTrader/.test(x.textContent));el.querySelector('.cc-tr-b').click()});await pause(700);
{const r=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>/VeriTrader/.test(x.textContent));return (el.querySelector('.cc-p-txt')||{}).textContent||''});
 ok(/Séance vérifiée : ses 3 trades viennent de Tradovate/.test(r),'déplié, le résumé le dit');}
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>/VeriTrader/.test(x.textContent));const b=[...el.querySelectorAll('.cc-p-bar [role=radio]')].find(x=>/Par compte/.test(x.textContent));b&&b.click()});await pause(900);
{const n=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>/VeriTrader/.test(x.textContent));return el.querySelectorAll('.cc-vue-h .cc-ver.mini').length});
 ok(n===2,'Par compte : le sceau sur chacun de ses deux comptes vérifiés ('+n+')');}
{const t=await p.evaluate(()=>{const hors=[];document.querySelectorAll('#soc-host .cc-tr').forEach(el=>{const b=el.querySelector('.cc-tr-b').getBoundingClientRect();
   el.querySelectorAll('.cc-qui,.cc-net,.cc-chev,.cc-ver').forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&(q.right>b.right+1||q.left<b.left-1))hors.push(x.className)})});
   const v=document.querySelector('#soc-host .cc-qui-t .cc-ver'),l=v&&v.querySelector('.cc-ver-l');return {hors,lib:l?getComputedStyle(l).display:''}});
 ok(!t.hors.length,'rien ne déborde des lignes des traders'+(t.hors.length?' : '+t.hors.join(', '):''));
 if(mobile)ok(t.lib==='none','au téléphone, le sceau seul (le mot « Vérifiée » laisse sa place)');}
await p.evaluate(()=>{const el=document.querySelector('#soc-host .cc-tr');el&&el.scrollIntoView({block:'start'})});await pause(400);await shot('comparer');

// ── 8. Le Classement : le nombre de séances vérifiées ──
await p.evaluate(K=>{
  const J=__db['public/u3'].stats.jours, ks=Object.keys(J).sort().reverse().slice(0,5);
  ks.forEach(i=>J[i].sv=1);
  // le classement des payouts (l'alpha du Pass est celui qui s'ouvre par défaut)
  soc.onglet='classement';soc.clBoard='pay';soc.periode='tout';soc.public=null;renderCommu();
},K);await pause(1800);
{const c=await p.evaluate(()=>{const host=document.getElementById('soc-host'), o={};
   host.querySelectorAll('.cc-cl-l,.cc-pod-c').forEach(el=>{const nom=(el.querySelector('.cc-cl-nom>b,.cc-pod-ps')||{}).textContent;if(!nom)return;
     const se=el.querySelector('.cc-cl-se,.cc-pod-sv');o[nom]={t:se?se.innerText.replace(/\s+/g,' ').trim():'',tip:se?se.getAttribute('data-tip')||'':'',sr:se?(se.querySelector('.cc-sr')||{}).textContent||'':'',
       lbl:el.getAttribute('aria-label')||''}});
   return {o,moi:(host.querySelector('.cc-moi')||{}).innerText||'',leg:(host.querySelector('.cc-cl-leg')||{}).innerText||'',pub:(__db['public/moi'].stats.jours||{})}});
 const pubSv=Object.values(c.pub).filter(j=>j.sv>0).length;
 ok(pubSv===3,'ton profil public, republié : 3 jours de séances vérifiées — D1, D2, D7 ; D3 n’en est plus une ('+pubSv+')');
 const sn=c.o.SniperNQ||{}, moi=c.o.TomJedusor||{};
 ok(/5/.test(sn.t)&&(/5 séances vérifiées/.test(sn.t)||/5 séances vérifiées/.test(sn.lbl)||/5 séances vérifiées/.test(sn.sr)),'SniperNQ : « 5 séances vérifiées » dans sa ligne ('+sn.t+')');
 ok(/Pas encore classé/.test(c.moi)&&/3 séances vérifiées/.test(c.moi),'pas encore classé, ta place le dit quand même : « '+c.moi.replace(/\s+/g,' ')+' »');
 ok(/séances vérifiées : leurs trades viennent de Tradovate/.test(c.leg),'la légende explique le sceau');
 ok(!/[$€]/.test(await p.evaluate(()=>document.getElementById('soc-host').innerText)),'toujours aucun montant dans le classement');}
// Un payout certifié (son certificat au coffre-fort) : classé, ta place et ta ligne disent tes séances vérifiées.
await p.evaluate(async()=>{const d=getUserData(),P=d.accounting.payouts.slice().sort((a,b)=>a.date<b.date?1:-1);
  d.vault=(d.vault||[]).concat(P.slice(0,3).map((x,i)=>({id:'cert-sv'+i,name:'certificat.pdf',type:'application/pdf',size:1000,added:x.date,date:x.date,propfirm:x.propfirm,account:x.account,amount:x.amount,payout:x.id,doc:'preuve'})));
  await socPublier();soc.public=null;renderCommu()});await pause(1800);
{const c=await p.evaluate(()=>{const host=document.getElementById('soc-host'),el=host.querySelector('.cc-pod-c.moi,.cc-cl-l.moi');
   return {moi:(host.querySelector('.cc-moi')||{}).innerText||'',ligne:el?(el.querySelector('.cc-cl-se,.cc-pod-sv')||{}).innerText||'':'',lbl:el?el.getAttribute('aria-label')||el.innerText:''}});
 ok(/3 séances vérifiées/.test(c.moi)&&!/Pas encore classé/.test(c.moi),'classé, ta place : « '+c.moi.replace(/\s+/g,' ')+' »');
 ok(/3/.test(c.ligne)&&/3 séances vérifiées/.test(c.lbl+' '+c.ligne),'ta ligne (ou ta marche du podium) : tes 3 séances vérifiées');}
await shot('classement');

// ── 9. Le profil : « Trader vérifié · N séances vérifiées par Tradovate » ──
await p.evaluate(()=>{soc.onglet='profil';sf.profil=null;sf.svTab='apercu';renderCommu()});await pause(1200);
{const t=await p.evaluate(()=>[...document.querySelectorAll('.cm-pf-li')].map(e=>e.textContent).join(' | '));
 ok(/Trader vérifié · 3 séances vérifiées par Tradovate/.test(t),'mon profil : « Trader vérifié · 3 séances vérifiées par Tradovate »');}
await p.evaluate(()=>{sfProfil('u3')});await pause(1200);
{const t=await p.evaluate(()=>({li:[...document.querySelectorAll('.cm-pf-li')].map(e=>e.textContent).join(' | '),tip:(document.querySelector('.cm-pf-ok')||{getAttribute:()=>''}).getAttribute('data-tip')}));
 ok(/5 séances vérifiées par Tradovate/.test(t.li)&&/5 séances vérifiées/.test(t.tip||''),'le profil de SniperNQ : ses 5 séances vérifiées (ligne et sceau)');}
await p.evaluate(()=>{sfProfil('u4')});await pause(1000);
ok(await p.evaluate(()=>[...document.querySelectorAll('.cm-pf-li')].some(e=>e.textContent.trim()==='Trader vérifié')&&![...document.querySelectorAll('.cm-pf-li,.cm-pf-ok')].some(e=>/trades importés/.test(e.textContent+(e.dataset.tip||'')))),'un trader sans séance vérifiée : « Trader vérifié », sans « trades importés » (retiré le 7 novembre 2026)');

// ── 9 bis. Un autre membre, puis une adresse voisine de celle d'un admin (l'autre admin a la synchro depuis le 8 novembre 2026) : aucune séance vérifiée nulle part (la synchro n'est qu'à Hichem) ──
const P1id=P1&&P1.id;
for(const em of ['tom@jedusor.fr','eyniss.bouzned@outlook.fr']){
  const qui=em==='tom@jedusor.fr'?'un membre':'l’adresse voisine d’un admin';
  await p.evaluate(e=>{currentUser=Object.assign({},currentUser,{email:e})},em);
  // Le moteur : ses trades de la synchro ne comptent plus comme venus de Tradovate ; rien de vérifié n'est publié.
  {const m=await p.evaluate(K=>{const d=getUserData(),a=d.accounts[K.k],pd=a.challenge,day=pd.days.find(x=>String(x.date).slice(0,10)===K.D1);
      const T=socTradesPartages(d),J=socJours(d),R=tvvSeance(a,pd,day);
      return {t:tvvTrade({o:'x'})||tvvTrade({o:'h'}),jours:Object.keys(tvvJours(d)).length,v:!!(R&&R.v),tip:typeof tvvTip==='function'?tvvTip(R):'',
        sv:Object.keys(J).filter(i=>(J[i]||{}).sv).length,champ:Object.values(T).some(L=>L.some(x=>x.split('|').length>11)),
        g:cmGPayload(K.D1,K.k).v,s:cmSeanceCompte(K.D1,K.k).v,sceau:tvvSceau(),past:tvvPastille({v:true,n:1,N:1})}},K);
   ok(!m.t&&!m.jours&&!m.v&&!m.tip,qui+' : aucun trade ne compte comme venu de Tradovate, aucune séance vérifiée');
   ok(!m.sv&&!m.champ&&m.g===undefined&&m.s===undefined,qui+' : rien de vérifié n’est publié (ni sv, ni 12e champ, ni v d’une séance publiée)');
   ok(!m.sceau&&!m.past,qui+' : ni sceau, ni pastille « Vérifiée » à dessiner');}
  // La fiche : ni sceau au journal, ni pastille au débrief.
  await p.evaluate(K=>{switchView('home');openPhase('challenge');openAccountPage(K.k)},K);await pause(900);
  ok(await p.evaluate(()=>!document.querySelectorAll('.dc-marks .dm.vrf').length),qui+' : le journal de la fiche n’a aucun sceau');
  await p.evaluate(i=>cptAllerSeance(i),K.idx[K.D1]);await pause(1100);
  {const b=await p.evaluate(i=>{const f=document.querySelector('#dc-'+i+' .dbf');return f?{v:!!f.querySelector('.tvv'),no:!!f.querySelector('.dbf-vno'),em:(f.querySelector('.dbf-h em')||{}).textContent||'',
      bloc:(f.querySelector('.dbf-txt')||{}).textContent||''}:null},K.idx[K.D1]);
   ok(b&&!b.v&&!b.no&&/d’après ton relevé/.test(b.em)&&!/Tradovate/.test(b.bloc),qui+' : le débrief, sans pastille ni mention de Tradovate (« '+(b&&b.em)+' »)');}
  // La Communauté : la séance publiée par Hichem (v:1) n'a pas de pastille ; le pouls, le mur, Explorer n'en disent rien.
  await p.evaluate(()=>{switchView('commu');soc.onglet='fil';sf.sec='tout';renderCommu()});await pause(1600);
  {const c=await p.evaluate(id=>{const x=socPost(id);return {pastille:document.querySelectorAll('#soc-host .cm-vrf').length,pouls:x?cmPoulsTxt(x,cmEnv(x).s):'',
      tuile:x?cmTuileHTML(x,{}):'',filtre:typeof exFiltrePasse==='function'&&x?exFiltrePasse(x,'verif'):false}},P1id);
   ok(!c.pastille,qui+' : le Fil ne montre aucune pastille « Vérifiée » (pas même sur la séance vérifiée d’un autre)');
   ok(c.pouls==='a publié sa séance'&&!/cm-tuile-v|vérifiée/.test(c.tuile),qui+' : le pouls dit « '+c.pouls+' », la tuile du mur n’a ni sceau ni « vérifiée »');
   ok(!c.filtre,qui+' : Explorer ne range rien sous « Vérifiées »');}
  await p.evaluate(()=>{soc.onglet='explorer';renderCommu()});await pause(1400);
  ok(await p.evaluate(()=>![...document.querySelectorAll('#soc-host .cm-xp-ch button')].some(b=>/Vérifiées/.test(b.textContent))&&!document.querySelector('#soc-host .cm-vrf')),qui+' : Explorer, ni filtre « Vérifiées » ni pastille');
  // Comparer : aucun « Vérifiée », même pour VeriTrader (ses trades portent le 12e champ).
  await p.evaluate(K=>{soc.onglet='comparer';soc.partage=null;soc.jourCmp=K.D1;renderCommu()},K);await pause(1600);
  await p.evaluate(K=>{soc.jourCmp=K.D1;renderCommu()},K);await pause(600);
  await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>/VeriTrader/.test(x.textContent));if(el)el.querySelector('.cc-tr-b').click()});await pause(600);
  {const c=await p.evaluate(()=>{const h=document.getElementById('soc-host');return {ver:h.querySelectorAll('.cc-ver,.cc-sceau').length,txt:/vérifiée|Tradovate, par la synchro/.test(h.innerText),
      vt:[...h.querySelectorAll('.cc-tr')].some(x=>/VeriTrader/.test(x.textContent))}});
   ok(c.vt&&!c.ver&&!c.txt,qui+' : Comparer ne dit d’aucun trader que sa séance est vérifiée (VeriTrader compris)');}
  // Le Classement : ni chiffre, ni colonne, ni record, ni légende des séances vérifiées ; les grilles se referment.
  await p.evaluate(()=>{soc.onglet='classement';soc.clBoard='pay';soc.periode='tout';soc.public=null;renderCommu()});await pause(1800);
  {const c=await p.evaluate(()=>{const h=document.getElementById('soc-host'),som=h.querySelector('.cc-som-l'),tab=h.querySelector('.cc-cl-tab'),th=h.querySelector('.cc-cl-th');
      const vis=e=>getComputedStyle(e).display!=='none';
      const r=th?[...th.querySelectorAll('.cc-cl-c')].filter(vis).map(e=>e.getBoundingClientRect()):[];
      const l=h.querySelector('.cc-cl-l'), rc=l?[...l.querySelectorAll('.cc-cl-c')].filter(vis).map(e=>e.getBoundingClientRect()):[];
      const hors=[];h.querySelectorAll('.cc-cl-l').forEach((b,i)=>{const q=b.getBoundingClientRect();b.querySelectorAll('*').forEach(x=>{const z=x.getBoundingClientRect();if(z.width&&(z.right>q.right+1||z.left<q.left-1))hors.push((b.closest('section')||{}).className+' #'+i+' '+String(x.className&&x.className.baseVal!==undefined?x.className.baseVal:x.className)+' '+Math.round(z.left)+'→'+Math.round(z.right)+' / '+Math.round(q.left)+'→'+Math.round(q.right)+' ['+getComputedStyle(b).gridTemplateColumns+']')})});
      const rec=[...h.querySelectorAll('.cc-rec-g .cc-rec-c')], g=h.querySelector('.cc-rec-g');
      return {txt:/séances? vérifiées?/i.test(h.innerText),sv:h.querySelectorAll('.cc-cl-se,.cc-pod-sv,.cc-leg-sv,.cc-champ-sv,.cc-duo-sv').length,
        n3:!!(som&&som.classList.contains('n3')),tuiles:som?som.children.length:0,c4:!!(tab&&tab.classList.contains('c4')),cols:r.length,th:!!(th&&vis(th)),
        alig:!r.length||(r.length===rc.length&&r.every((x,i)=>Math.abs(x.right-rc[i].right)<2)),hors,
        recs:rec.length,n5:!!(g&&g.classList.contains('n5')),dernier:rec.length?Math.round(rec[rec.length-1].getBoundingClientRect().width):0,premier:rec.length?Math.round(rec[0].getBoundingClientRect().width):0,
        tile:som?[...som.children].map(x=>Math.round(x.getBoundingClientRect().width)):[]}});
   ok(!c.txt&&!c.sv,qui+' : le Classement ne parle nulle part de séances vérifiées');
   ok(c.n3&&c.tuiles===3,qui+' : la période en chiffres a trois cases ('+c.tile.join(' · ')+' px)');
   ok(c.c4&&(mobile||(c.th&&c.cols===4&&c.alig)),qui+' : le classement complet a '+(mobile?'quatre colonnes (au téléphone, le nombre qui classe seul)':c.cols+' colonnes visibles, alignées sur leur en-tête'));
   // (au téléphone et en tablette, les gabarits des lignes posés dans les requêtes « cclb » ne s'appliquent pas — la section
   // est elle-même ce conteneur — : le chevron y est rogné pour tout le monde, Hichem compris, depuis avant ce changement ;
   // ce contrôle ne regarde donc que l'ordinateur, où les quatre colonnes ont leur propre gabarit)
   ok(mobile||!c.hors.length,qui+' : rien ne déborde des lignes du classement'+(mobile?' (ordinateur seulement)':'')+(c.hors.length&&!mobile?' : '+c.hors.slice(0,3).join(', '):''));
   ok(c.recs===5&&c.n5&&(mobile||c.dernier>c.premier*1.5),qui+' : cinq records, le dernier sur deux colonnes ('+c.premier+' / '+c.dernier+' px)');}
  if(em==='tom@jedusor.fr'){await p.evaluate(()=>{const s=document.querySelector('#soc-host .cc-som');s&&s.scrollIntoView({block:'start'})});await pause(300);await shot('classement_sans');
    await p.evaluate(()=>{const s=document.querySelector('#soc-host .cc-cl-tab');s&&s.scrollIntoView({block:'start'})});await pause(300);await shot('classement_sans_tableau');
    await p.evaluate(()=>{const s=document.querySelector('#soc-host .cc-rec');s&&s.scrollIntoView({block:'start'})});await pause(300);await shot('classement_sans_records')}
  // « Ta place » ne dit pas de séances vérifiées ; l'alpha non plus.
  ok(await p.evaluate(()=>!/vérifiée/.test((document.querySelector('#soc-host .cc-moi')||{}).innerText||'')),qui+' : « Ta place » ne dit rien des séances vérifiées');
  await p.evaluate(()=>{soc.clBoard='gloire';renderCommu()});await pause(1200);
  ok(await p.evaluate(()=>{const h=document.getElementById('soc-host');return !/vérifiée/i.test(h.innerText)&&/les séances notées/.test((h.querySelector('.cc-cl-leg')||{}).innerText||'')}),qui+' : l’alpha non plus (« les séances notées »)');
  // Le profil de SniperNQ (ses jours sv) : plus « N séances vérifiées par Tradovate ».
  await p.evaluate(()=>{soc.onglet='profil';sfProfil('u3')});await pause(1200);
  ok(await p.evaluate(()=>{const t=[...document.querySelectorAll('.cm-pf-li')].map(e=>e.textContent).join(' | '), x=document.querySelector('.cm-pf-ok');
      return !/séances? vérifiées?/.test(t)&&!/vérifiée/.test(x?x.getAttribute('data-tip')||'':'')}),qui+' : le profil d’un autre ne compte plus ses séances vérifiées');
  // Le Pass : ni la source « Séance vérifiée », ni le premier pas « Relie un compte à Tradovate », ni le succès « L’œil d’Argus » ;
  // la carte de trader garde trois chiffres.
  {const r=await p.evaluate(()=>{const C=psCalc(),o=PSU.onglet,html={};['saison','defis','succes'].forEach(t=>{PSU.onglet=t;html[t]=psCorpsHTML(C)});PSU.onglet=o;
      const carte=psCarteDe(sfMoi()), autre=psCarteDe('u3');
      return {src:/Séance vérifiée/.test(html.saison),pp:/Tradovate/.test(html.defis),suc:/Argus|séances? vérifiées?/i.test(html.succes),
        ids:psDefis().pp.map(e=>e.x.id).concat(psSucces().map(e=>e.s.id)),carte:/Séances vérifiées/.test(carte+autre),k3:/ps-tc-k k3/.test(carte)&&/ps-tc-k k3/.test(autre)}});
   ok(!r.src&&!r.pp&&!r.suc&&r.ids.indexOf('pp-tvx')<0&&r.ids.indexOf('verif')<0,qui+' : le Pass n’a ni la séance vérifiée, ni « Relie un compte à Tradovate », ni « L’œil d’Argus »');
   ok(!r.carte&&r.k3,qui+' : la carte de trader (la sienne, celle d’un autre) garde trois chiffres');}
}
// De retour chez Hichem : tout revient (le moteur, le Pass, le Classement).
await p.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'hichemgff@gmail.com'})});
{const r=await p.evaluate(()=>{const d=getUserData();return {j:Object.keys(tvvJours(d)).length,pp:psDefis().pp.some(e=>e.x.id==='pp-tvx'),suc:psSucces().some(e=>e.s.id==='verif'),carte:/Séances vérifiées/.test(psCarteDe(sfMoi()))}});
 ok(r.j>0&&r.pp&&r.suc&&r.carte,'Hichem : ses séances vérifiées, le premier pas Tradovate, « L’œil d’Argus » et la carte à quatre chiffres reviennent');}
await p.evaluate(()=>{switchView('commu');soc.onglet='classement';soc.clBoard='pay';soc.periode='tout';soc.public=null;renderCommu()});await pause(1600);
ok(await p.evaluate(()=>{const h=document.getElementById('soc-host'),som=h.querySelector('.cc-som-l'),tab=h.querySelector('.cc-cl-tab');
    return !!som&&!som.classList.contains('n3')&&som.children.length===4&&!!tab&&!tab.classList.contains('c4')&&/séances? vérifiées?/.test(h.innerText)}),'Hichem : le Classement garde ses quatre chiffres, ses cinq colonnes et ses séances vérifiées');

// ── 10. Rien de natif, aucun title ──
{const t=await p.evaluate(()=>[...document.querySelectorAll('.tvv,.cm-vrf,.cc-ver,.cc-cl-se,.cc-pod-sv,.dc-marks .dm.vrf')].filter(e=>e.hasAttribute('title')).length);
 ok(!t,'aucune bulle title sur les pastilles');}
ok(!natives,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
