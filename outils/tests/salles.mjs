// Les salles de marché de la Communauté (outils/communaute/salles.*) sur un Firestore simulé, avec deux traders dans deux
// navigateurs (TomJedusor à Paris, Eyniss sur un appareil à l'heure de New York) qui partagent la même salle :
//   1. avant l'ouverture : « ouvre à 14:00 », aucune salle créée, pas de bandeau ;
//   2. l'ouverture (30 min avant l'annonce) : le bandeau, le bouton d'« Aujourd'hui », la notification d'un quart d'heure avant ;
//   3. les deux entrent en même temps : une seule salle créée (la transaction relancée chez le second), deux présents ;
//   4. le compte à rebours à l'heure de Paris, en orange (sur les deux appareils, quel que soit leur fuseau) ;
//   5. la discussion en direct d'une page à l'autre ;
//   6. l'annonce tombée : le mouvement mesuré à 1, 5 et 15 min (le calcul refait ici), attribué seulement quand rien d'autre
//      ne tombe dans la fenêtre (une nouvelle forte du fil, une autre annonce), les chiffres (le réel lu dans le fil) ;
//   7. la fermeture (une heure après) : la discussion se relit, ne s'écrit plus, le bandeau part ;
//   8. une salle n'est jamais une publication : le Fil, le mur, les notifications, le pupitre (avec et sans l'écart de Firestore
//      des documents sans « cree ») ;
//   9. les changements d'heure : l'Europe à l'heure d'hiver le 25 octobre, les États-Unis le 1er novembre 2026 — le NFP du
//      30 octobre à 13:30 de Paris, le CPI du 6 novembre à 14:30 ; la Fed et sa conférence dans une seule salle ;
//  10. l'adresse (#communaute/salle/…), son titre, Échap et le retour ; rien de natif, rien qui déborde ; le mode clair.
//   node salles.mjs 1440 900   (et 390 844, 360 740 ; JD_CLAIR=1 devant pour le mode clair)
import {ouvrir,empireGros,S as DOSSIER} from './base.mjs';
import {communaute,marcheSimule} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),TEL=W<760;
let echecs=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){echecs++;process.exitCode=1}};
const pause=ms=>new Promise(r=>setTimeout(r,ms));

// ═══ Le temps : le CPI du vendredi 6 novembre 2026 à 8 h 30 de New York (heure d'hiver : 13:30 UTC, 14:30 à Paris) ═══
const M=60e3, T0=Date.UTC(2026,10,6,13,30), TD=Date.UTC(2026,9,30,12,30), TF=Date.UTC(2026,10,6,19,0);
const AGENDA=[
  {id:'s1',titre:'CPI m/m',pays:'USD',ts:T0,impact:'High',prevu:'0.3%',prec:'0.3%'},
  {id:'s2',titre:'Core CPI m/m',pays:'USD',ts:T0,impact:'High',prevu:'0.3%',prec:'0.2%'},
  {id:'s3',titre:'Unemployment Claims',pays:'USD',ts:T0,impact:'Medium',prevu:'225K',prec:'221K'},
  {id:'s4',titre:'Philly Fed Manufacturing Index',pays:'USD',ts:T0+10*M,impact:'Medium',prevu:'4.1',prec:'-1.7'},
  {id:'s5',titre:'Non-Farm Employment Change',pays:'USD',ts:TD,impact:'High',prevu:'110K',prec:'22K'},
  {id:'s6',titre:'Unemployment Rate',pays:'USD',ts:TD,impact:'High',prevu:'4.3%',prec:'4.3%'},
  {id:'s7',titre:'FOMC Statement',pays:'USD',ts:TF,impact:'High',prevu:'',prec:''},
  {id:'s8',titre:'FOMC Press Conference',pays:'USD',ts:TF+30*M,impact:'High',prevu:'',prec:''}];
const FIL=[
  {id:'f1',t:'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.3%)',d:T0+20e3,l:'',r:1},
  {id:'f2',t:'US Core CPI MoM Actual 0.3% (Forecast 0.3%, Previous 0.2%)',d:T0+21e3,l:'',r:1},
  {id:'f3',t:'Trump says new tariffs on China will be announced next week',d:T0+3*M,l:'',r:1}];
let MAINT=T0-45*M;
// Le cours à la minute : la clôture de la minute m après l'annonce (m = −1 : 25 000, le prix de l'annonce).
const NOEUDS=[[-31,25010],[-1,25000],[0,25030],[4,24980],[14,25100],[120,25060]];
const lin=m=>{for(let i=1;i<NOEUDS.length;i++){const [a,va]=NOEUDS[i-1],[b,vb]=NOEUDS[i];if(m<=b)return va+(vb-va)*(m-a)/(b-a)}return NOEUDS[NOEUDS.length-1][1]};
const prix=(sym,m)=>{const nq=m<-1?25000+6*Math.sin((m+1)/3):lin(m);return sym==='ES'?6700+(nq-25000)/4:nq};
const ATT={NQ:{1:[30,.12],5:[-20,-.08],15:[100,.4]},ES:{1:[7.5,7.5/6700*100],5:[-5,-5/6700*100],15:[25,25/6700*100]}};

// ═══ Le Firestore commun aux deux navigateurs (les salles seulement) : la règle des posts et des commentaires appliquée ═══
const store={},ver={};let nver=0,nid=0,creations=0;const refus=[],pages=[];
const pousser=path=>pages.forEach(pg=>pg.evaluate(p=>window.__salPush&&window.__salPush(p),path).catch(()=>{}));
const appliquer=(path,m)=>{const o=store[path];Object.keys(m).forEach(k=>{const ch=k.split('.');let t=o;for(let i=0;i<ch.length-1;i++){t[ch[i]]=t[ch[i]]||{};t=t[ch[i]]}
  const f=ch[ch.length-1],v=m[k];if(v&&v.__del)delete t[f];else t[f]=JSON.parse(JSON.stringify(v))})};
// Comme outils/tests/regles/firestore.rules : posts — créer à son nom, votes vides, nCom à 0 ; modifier seulement sa clé de votes ;
// effacer seulement la sienne ; commentaires — écrire à son nom, effacer le sien.
const regle=(op,path,v,uid)=>{
  if(!uid)return 'permission-denied';
  const doc=/^posts\/[^/]+$/.test(path), com=/^posts\/[^/]+\/comments(\/[^/]+)?$/.test(path);
  if(doc&&op==='set'){if(store[path])return 'permission-denied';if(v.uid!==uid||Object.keys(v.votes||{}).length||v.nCom!==0)return 'permission-denied'}
  if(doc&&op==='update'){if(!store[path])return 'not-found';if(!Object.keys(v).every(k=>k==='votes.'+uid))return 'permission-denied'}
  if(doc&&op==='delete'&&store[path]&&store[path].uid!==uid)return 'permission-denied';
  if(com&&op==='add'&&v.uid!==uid)return 'permission-denied';
  if(com&&op==='delete'&&store[path]&&store[path].uid!==uid)return 'permission-denied';
  return '';
};
async function srv(op,path,a,uid){
  await pause(op==='commit'?90:35);
  if(op==='get')return {v:store[path]===undefined?null:store[path],ver:ver[path]||0};
  if(op==='list'){const pre=path+'/',l=[];Object.keys(store).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push({id:k.slice(pre.length),d:store[k]})});return {l}}
  if(op==='commit'){
    for(const k in a.lus)if((ver[k]||0)!==a.lus[k])return {retry:true};
    for(const [k,p,v] of a.ecr){const e=regle(k==='s'?'set':k==='u'?'update':'delete',p,v,uid);if(e){refus.push(p);return {err:e}}}
    for(const [k,p,v] of a.ecr){if(k==='s'){if(!store[p]&&/^posts\/[^/]+$/.test(p))creations++;store[p]=JSON.parse(JSON.stringify(v))}else if(k==='u')appliquer(p,v);else delete store[p];ver[p]=++nver;pousser(p)}
    return {ok:true};
  }
  const e=regle(op,path,a,uid);if(e){refus.push(op+' '+path);return {err:e}}
  if(op==='set'){if(!store[path])creations++;store[path]=a;ver[path]=++nver;pousser(path);return {ok:true}}
  if(op==='update'){appliquer(path,a);ver[path]=++nver;pousser(path);return {ok:true}}
  if(op==='add'){const p=path+'/m'+(++nid);store[p]=a;ver[p]=++nver;pousser(p);return {id:'m'+nid}}
  if(op==='delete'){delete store[path];ver[path]=++nver;pousser(path);return {ok:true}}
  return {err:'unimplemented'};
}
// Dans la page : les chemins posts/salle-… passent par le Firestore commun (lecture, écriture, écoute, transaction) ; le
// reste reste au Firestore simulé de la page (sfmock.mjs).
const SHIM=()=>{
  window.fbDb=window.fbDb||{};
  const F=window.fbFns, R=p=>/^posts\/salle-/.test(p||'');
  const base={getDoc:F.getDoc,getDocs:F.getDocs,setDoc:F.setDoc,updateDoc:F.updateDoc,addDoc:F.addDoc,deleteDoc:F.deleteDoc,onSnapshot:F.onSnapshot,runTransaction:F.runTransaction};
  const srv=(op,path,a)=>window.__salSrv(op,path,a===undefined?null:a,currentUser&&currentUser.uid);
  const err=r=>{if(r&&r.err){const e=new Error(r.err);e.code=r.err;throw e}return r};
  const snap=(id,r)=>({id,exists:()=>r.v!=null,data:()=>r.v==null?undefined:JSON.parse(JSON.stringify(r.v))});
  const lister=async q=>{let l=err(await srv('list',q.path)).l;
    (q.o||[]).forEach(o=>{if(o.t==='o'){l=l.filter(x=>x.d[o.f]!==undefined);l.sort((a,b)=>(o.d==='desc'?-1:1)*((a.d[o.f]||0)-(b.d[o.f]||0)))}});
    const lim=(q.o||[]).find(o=>o.t==='l');if(lim)l=l.slice(0,lim.n);
    return {forEach:f=>l.forEach(x=>f({id:x.id,data:()=>JSON.parse(JSON.stringify(x.d))}))}};
  F.getDoc=async d=>R(d.path)?snap(d.id,err(await srv('get',d.path))):base.getDoc(d);
  F.setDoc=async(d,v)=>{if(!R(d.path))return base.setDoc(d,v);err(await srv('set',d.path,v))};
  F.updateDoc=async(d,m)=>{if(!R(d.path))return base.updateDoc(d,m);err(await srv('update',d.path,m))};
  F.addDoc=async(c,v)=>R(c.path)?{id:err(await srv('add',c.path,v)).id}:base.addDoc(c,v);
  F.deleteDoc=async d=>{if(!R(d.path))return base.deleteDoc(d);err(await srv('delete',d.path))};
  F.getDocs=async q=>R(q.path)?lister(q):base.getDocs(q);
  const ec=[];
  F.onSnapshot=(ref,next,er)=>{
    if(!R(ref.path))return base.onSnapshot(ref,next,er);
    const L={ref,on:true};ec.push(L);
    L.tirer=async()=>{if(!L.on)return;try{const doc=ref.path.split('/').length%2===0;const s=doc?snap(ref.id,err(await srv('get',ref.path))):await lister(ref.o?ref:{path:ref.path,o:[]});if(L.on)next(s)}catch(e){if(er)er(e)}};
    setTimeout(L.tirer,0);return ()=>{L.on=false};
  };
  window.__salPush=p=>ec.forEach(L=>{if(!L.on)return;const rp=L.ref.path;if(rp===p||(p.startsWith(rp+'/')&&!p.slice(rp.length+1).includes('/')))L.tirer()});
  F.runTransaction=async(db,fn)=>{
    for(let i=0;i<5;i++){
      const lus={},ecr=[];let autre=false;
      const tx={get:async d=>{if(!R(d.path)){autre=true;throw new Error('autre')}const r=err(await srv('get',d.path));lus[d.path]=r.ver;return snap(d.id,r)},
        set(d,v){ecr.push(['s',d.path,v]);return tx},update(d,m){ecr.push(['u',d.path,m]);return tx},delete(d){ecr.push(['d',d.path]);return tx}};
      let res;try{res=await fn(tx)}catch(e){if(autre)return base.runTransaction(db,fn);throw e}
      const c=err(await srv('commit','',{lus,ecr}));
      if(c.retry){window.__salRetry=(window.__salRetry||0)+1;continue}
      window.__salTx=(window.__salTx||0)+1;return res;
    }
    const e=new Error('Transaction aborted');e.code='aborted';throw e;
  };
};

// ═══ Les deux traders ═══
async function trader(port,qui){
  const o=await ouvrir(port,W,H,TEL);
  const p=o.p;
  o.natives=0;p.on('dialog',d=>{o.natives++;d.dismiss().catch(()=>{})});
  await marcheSimule(p);
  await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:Date.now(),evts:AGENDA,faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}]})}));
  await p.route(/\/api\/fil(\?|$)/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:MAINT,rg:1,titres:FIL.filter(x=>x.d<=MAINT).sort((a,b)=>b.d-a.d)})}));
  await p.route(/\/api\/bougies\?/,r=>{const u=new URL(r.request().url()),sym=u.searchParams.get('sym'),de=+u.searchParams.get('de'),a=+u.searchParams.get('a');
    // la salle demandée : son annonce est 30 min après l'ouverture (de)
    const t0=(de+1800)*1000, b=[];
    for(let t=Math.ceil(de/60)*60;t<=Math.min(a,MAINT/1000-60);t+=60){const m=(t*1000-t0)/M;const c=+prix(sym,m).toFixed(2),op=+prix(sym,m-1).toFixed(2);b.push([t,op,Math.max(op,c)+1,Math.min(op,c)-1,c])}
    r.fulfill(b.length?{status:200,contentType:'application/json',body:JSON.stringify({sym,tf:'1m',demande:'1m',bougies:b})}:{status:404,contentType:'application/json',body:'{"erreur":"Aucune bougie"}'})});
  await p.exposeFunction('__salSrv',srv);
  await p.clock.setFixedTime(new Date(MAINT));
  await empireGros(p);
  await communaute(p);
  await p.evaluate(SHIM);
  if(qui==='u2')await p.evaluate(()=>{currentUser={uid:'u2',email:'eyniss@exemple.fr'};const d=getUserData();d.social.pseudo='Eyniss';d.social.suivis=['moi']});
  // les adresses suivent l'écran, comme après la connexion (adresses.js : adrDemarrer, appelé par enterApp)
  await p.evaluate(()=>{if(typeof adrDemarrer==='function')adrDemarrer()});
  pages.push(p);
  return o;
}
const A=await trader(8200+W%37,'moi'), B=await trader(8250+W%37,'u2');
const pa=A.p, pb=B.p;
// Eyniss est à New York : son appareil n'est pas à l'heure de Paris (l'app, si).
const cdp=await pb.context().newCDPSession(pb);await cdp.send('Emulation.setTimezoneOverride',{timezoneId:'America/New_York'});
const horloge=async t=>{MAINT=t;await pa.clock.setFixedTime(new Date(t));await pb.clock.setFixedTime(new Date(t))};
const tic=async()=>{await Promise.all([pa,pb].map(p=>p.evaluate(()=>{if(typeof slSeconde==='function'&&soc.onglet==='salle')slSeconde();if(typeof slToutMaj==='function')slToutMaj();if(typeof cmkMaj==='function')cmkMaj()})))};
for(const p of [pa,pb])await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());switchView('commu')});
await pause(1500);
const ID='salle-2026-11-06-1430', HASH='#communaute/salle/2026-11-06-1430';

const controle=p=>p.evaluate(()=>{const r=[],W=innerWidth;
  document.querySelectorAll('#view-commu [title],.cmx [title]').forEach(e=>r.push('title « '+e.getAttribute('title').slice(0,30)+' »'));
  document.querySelectorAll('#view-commu select,#sl input[type=checkbox]').forEach(e=>{if(e.getBoundingClientRect().width)r.push('contrôle natif')});
  if(document.documentElement.scrollWidth>W+1)r.push('la page déborde ('+document.documentElement.scrollWidth+' > '+W+')');
  document.querySelectorAll('#sl *,#sl-bande *').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return;const s=getComputedStyle(e);if(s.position==='fixed'||s.visibility==='hidden')return;
    if(b.right>W+1||b.left<-1){let q=e.parentElement,coupe=false;while(q&&q!==document.body){if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(q).overflowX)){coupe=true;break}q=q.parentElement}
      if(!coupe)r.push('sort de l’écran : '+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40)+' ('+Math.round(b.left)+'→'+Math.round(b.right)+')')}});
  return r.slice(0,5)});
const propre=async(p,nom)=>{const r=await controle(p);ok(!r.length,nom+' : aucun title, rien de natif, rien qui déborde'+(r.length?' — '+r.join(' ; '):''))};
const lire=p=>p.evaluate(()=>{const q=s=>document.querySelector(s),t=s=>(q(s)&&q(s).textContent||'').replace(/\s+/g,' ').trim();
  return {onglet:soc.onglet,hash:location.hash,titre:document.title,tete:t('#sl-tete'),cr:t('#sl-cr-v'),crl:t('#sl-cr-l'),crCls:(q('#sl-cr-v')||{}).className||'',
    crCouleur:q('#sl-cr-v')?getComputedStyle(q('#sl-cr-v')).color:'',pres:t('#sl-pres'),flux:t('#sl-flux'),form:t('#sl-form'),champ:!!q('#sl-ta'),
    mv:t('#sl-mv'),ch:t('#sl-ch'),mk:t('#sl-mk'),bande:t('#sl-bande')}});

// ═══ 1. Avant l'ouverture ═══
await horloge(T0-45*M);
await pa.evaluate(()=>{soc.onglet='fil';renderCommu()});await pause(600);
let E=await lire(pa);
ok(!E.bande,'45 min avant : pas de bandeau (aucune salle ouverte)');
await pa.evaluate(h=>{location.hash=h},HASH);await pause(900);
E=await lire(pa);
ok(E.onglet==='salle'&&/Salle du CPI/.test(E.tete),'l’adresse #communaute/salle/2026-11-06-1430 ouvre la salle du CPI');
ok(/ouvre à 14:00/i.test(E.tete)&&/l’ouverture de la salle, à 14:00/.test(E.crl)&&E.cr==='15:00','avant l’ouverture : « ouvre à 14:00 », le compte à rebours de l’ouverture (15:00)');
ok(/s’ouvre avec la salle, à 14:00/.test(E.form)&&!E.champ,'la discussion attend l’ouverture (pas de champ)');
ok(creations===0&&!Object.keys(store).length,'aucune salle créée avant l’ouverture');
ok(/Salle de marché, CPI à 14:30/.test(E.titre),'le titre de l’onglet : « Salle de marché, CPI à 14:30 »');
// La Fed et sa conférence (30 min plus tard) : une seule salle ; le NFP du 30 octobre : la sienne.
const S=await pa.evaluate(()=>slSalles().map(g=>({id:g.id,nom:g.nom,n:g.ev.length,ouv:slHM(g.ouv),fin:slHM(g.fin)})));
const fed=S.find(g=>g.id==='salle-2026-11-06-2000');
ok(fed&&fed.nom==='FOMC'&&fed.n===2&&fed.fin==='22:00','le communiqué de la Fed (20:00) et sa conférence (20:30) : une salle « FOMC », fermée à 22:00 (1 h 30 après la conférence)');
ok(S.some(g=>g.id==='salle-2026-10-30-1330'&&g.nom==='NFP · Chômage'),'le NFP du 30 octobre (8 h 30 à New York, heure d’été) : la salle de 13:30 à Paris (heure d’hiver)');
ok(S.filter(g=>g.id===ID).length===1&&!S.some(g=>/Claims|Philly/.test(g.nom)),'une seule salle pour le CPI et le Core CPI ; les annonces moyennes n’en ouvrent pas');

// ═══ 2. L'ouverture : 18 min avant l'annonce ═══
await horloge(T0-18*M);
await pa.evaluate(()=>{slRetour()});await pause(700);
await pa.evaluate(()=>{if(typeof NTF_AG!=='undefined')NTF_AG.t=0;ntfAgenda&&ntfAgenda()});await pause(500);
await tic();await pause(300);
E=await lire(pa);
ok(E.onglet==='fil'&&/Salle de marché ouverte/.test(E.bande)&&/CPI à 14:30/.test(E.bande)&&/dans 18 min/.test(E.bande),'le bandeau de la Communauté : « Salle de marché ouverte · CPI à 14:30 · dans 18 min »');
await pa.screenshot({path:DOSSIER+'shots/salles-bande-'+W+(process.env.JD_CLAIR==='1'?'-clair':'')+'.png'});
const bandeOr=await pa.evaluate(()=>{const e=document.querySelector('#sl-bande em.att');return e?getComputedStyle(e).color:''});
ok(/255, 159, 67|201, 52, 0/.test(bandeOr),'le compte à rebours du bandeau en orange (ce qui attend) : '+bandeOr);
const aujB=await pa.evaluate(()=>[...document.querySelectorAll('.cmk-ag .sl-a-b')].map(b=>({on:b.classList.contains('on'),l:b.getAttribute('aria-label')})));
ok(aujB.length>=1&&aujB.some(b=>b.on&&/Entrer dans la salle du CPI/.test(b.l))||TEL,'« Aujourd’hui » du rail : le bouton de la salle (« Entrer dans la salle du CPI »)'+(TEL?' — au téléphone, le rail n’est pas là':''));
// La notification d'un quart d'heure avant : à 14:16, un clic ouvre la salle.
await horloge(T0-14*M);await pa.evaluate(()=>{notifAnnonces()});await pause(300);
const nt=await pa.evaluate(()=>{const x=(getUserData().notifs.liste||[]).find(n=>n.t==='news-avant');if(!x)return null;const C=ntfContenu(x);return {a:C.a,b:C.b}});
ok(nt&&nt.a[0]==='salle'&&/La salle de marché est ouverte/.test(nt.b),'la notification d’un quart d’heure avant mène à la salle (« La salle de marché est ouverte. »)');

// ═══ 3. Les deux traders entrent en même temps ═══
await pa.evaluate(()=>document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove()));
await horloge(T0-18*M);
await Promise.all([pa.evaluate(id=>slOuvrir(id),ID),pb.evaluate(id=>slOuvrir(id),ID)]);
await pause(1600);
const tx=await Promise.all([pa,pb].map(p=>p.evaluate(()=>({r:window.__salRetry||0,t:window.__salTx||0}))));
ok(creations===1&&store['posts/'+ID],'deux traders entrent en même temps : une seule salle créée (posts/'+ID+')');
ok(tx[0].r+tx[1].r>=1,'la transaction du second est relancée (elle voit la salle déjà créée) — relances : '+(tx[0].r+tx[1].r));
const D=store['posts/'+ID];
ok(D&&!('cree' in D)&&D.nCom===0&&D.salle&&D.salle.ts===T0&&D.salle.ev.length===2&&['moi','u2'].includes(D.uid),'la salle : une publication sans « cree », nCom à 0, l’annonce et ses deux chiffres forts');
ok(D&&D.votes&&D.votes.moi&&D.votes.u2&&D.votes.moi.p==='TomJedusor'&&D.votes.u2.p==='Eyniss','la présence : votes.<uid> = {s, p} de chacun');
ok(!refus.length,'aucune écriture refusée par la règle des posts et des commentaires'+(refus.length?' — '+refus.join(', '):''));
await tic();await pause(400);
E=await lire(pa);let EB=await lire(pb);
ok(/2 traders présents/.test(E.pres)&&/2 traders présents/.test(EB.pres),'« 2 traders présents » sur les deux pages');
ok(E.hash===HASH&&E.onglet==='salle','l’adresse suit : '+E.hash);

// ═══ 4. Le compte à rebours, à l'heure de Paris ═══
ok(E.cr==='18:00'&&/avant l’annonce de 14:30/.test(E.crl),'le compte à rebours : 18:00 avant l’annonce de 14:30 (Paris)');
ok(EB.cr==='18:00'&&/14:30/.test(EB.crl)&&/14:30/.test(EB.tete)&&!/8:30|08:30/.test(EB.tete),'sur l’appareil de New York aussi : 14:30, heure de Paris (pas 8:30)');
ok(/255, 159, 67|201, 52, 0/.test(E.crCouleur),'le compte à rebours en orange : '+E.crCouleur);
await horloge(T0-18*M+7e3);await tic();E=await lire(pa);
ok(E.cr==='17:53','sept secondes plus tard : 17:53');
const aria=await pa.evaluate(()=>{const c=document.getElementById('sl-cr-v');return c&&c.getAttribute('role')+' · '+c.getAttribute('aria-label')});
ok(/^timer · 17 minutes et 53 secondes avant l’annonce de 14:30/.test(aria),'un lecteur d’écran lit « 17 minutes et 53 secondes avant l’annonce de 14:30 » (role=timer, sans l’annoncer chaque seconde)');
ok(/CPI m\/m.*Précédent\s*0,3\s*%.*Prévu\s*0,3\s*%.*Réel\s*à 14:30/.test(E.ch),'les chiffres avant l’annonce : précédent, prévu, « à 14:30 »');
ok(/Le marché en direct/.test(E.mk)&&/25\s?0\d\d,\d\d/.test(E.mk),'le marché en direct : le NQ à la minute');
const cotes=await pa.evaluate(()=>[...document.querySelectorAll('#sl-mk .sl-cotes .cmk-l')].map(l=>[l.querySelector('b').textContent,l.querySelector('.cmk-pct').className]));
ok(cotes.length>=8&&cotes.find(c=>c[0]==='VIX')[1].includes('neutre')&&cotes.find(c=>c[0]==='10 ans')[1].includes('neutre')&&cotes.find(c=>c[0]==='ES')[1].includes('hausse'),'les cotes de la Communauté : la volatilité et le 10 ans en gris, l’ES en vert');

// ═══ 5. La discussion en direct ═══
const ecrire=async(p,t)=>{await p.click('#sl-ta');await p.fill('#sl-ta',t);await p.keyboard.press('Enter');await pause(150)};
await ecrire(pa,'Salut la salle, prêts pour le CPI ?');await pause(900);
EB=await lire(pb);
ok(/TomJedusor.*Salut la salle, prêts pour le CPI \?/.test(EB.flux),'le message de Tom arrive en direct chez Eyniss');
await horloge(T0-17*M);
await ecrire(pb,'À plat jusqu’à 14:31, comme toujours');await pause(900);
E=await lire(pa);
ok(/Salut la salle.*Eyniss.*À plat jusqu’à 14:31/.test(E.flux),'la réponse d’Eyniss arrive chez Tom, dans l’ordre');
ok(/Toi/.test(E.flux)&&!/TomJedusor/.test(E.flux),'ses propres messages : « Toi »');
const com=Object.keys(store).filter(k=>k.startsWith('posts/'+ID+'/comments/')).map(k=>store[k]);
ok(com.length===2&&com.every(c=>c.uid&&c.pseudo&&c.texte&&c.cree),'les messages sont les commentaires de la salle {uid, pseudo, texte, cree}');
const vide=await pa.evaluate(async()=>{const t=document.getElementById('sl-ta');t.value='   ';await slEnvoyer();return document.querySelectorAll('#sl-flux .sl-m').length});
ok(vide===2,'un message vide ne part pas');
// Retirer son message
await pa.evaluate(()=>{const m=[...document.querySelectorAll('#sl-flux .sl-m.moi')][0];m.querySelector('.sl-m-x').click()});await pause(900);
EB=await lire(pb);
ok(!/Salut la salle/.test(EB.flux)&&/À plat/.test(EB.flux),'retirer son message : il part aussi chez l’autre');
await ecrire(pa,'Je regarde le 10 ans');await pause(700);

// ═══ 6. L'annonce tombe ═══
await horloge(T0+30e3);await tic();await pause(900);
E=await lire(pa);
ok(E.cr==='Tombée'&&/à 14:30/.test(E.crl)&&!/255, 159, 67/.test(E.crCouleur),'l’annonce tombée : « Tombée », plus d’orange');
ok(/0,4/.test(E.ch.split('Core')[0])&&/Core CPI m\/m.*Réel\s*0,3/.test(E.ch),'le réel lu dans le fil Minotor : CPI m/m 0,4 %, Core CPI m/m 0,3 %');
ok(/à 14:31/.test(E.mv),'la mesure à +1 min attend 14:31');
await horloge(T0+16*M);await tic();await pause(1200);await tic();await pause(300);
E=await lire(pa);
const mv=await pa.evaluate(()=>[...document.querySelectorAll('#sl-mv tbody tr')].map(tr=>[tr.querySelector('th b').textContent,[...tr.querySelectorAll('td')].map(td=>({pct:(td.querySelector('.cmk-pct')||{}).textContent||'',cls:(td.querySelector('.cmk-pct')||{}).className||'',pts:(td.querySelector('em')||{}).textContent||'',mele:td.classList.contains('mele')}))]));
const fr=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' %';
for(const [sym,cases] of mv){
  [1,5,15].forEach((h,i)=>{const [d,pct]=ATT[sym][h],c=cases[i];
    ok(c&&c.pct.replace(/\s/g,' ')===fr(pct)&&c.cls.includes(pct>0?'hausse':'baisse'),sym+' +'+h+' min : '+fr(pct)+' ('+(pct>0?'vert':'rouge')+') — lu « '+(c&&c.pct)+' »');
  });
}
ok(mv.length===2&&!mv[0][1][0].mele&&mv[0][1][1].mele&&mv[0][1][2].mele,'+1 min attribué ; +5 et +15 min marqués « pas attribué »');
ok(/\+1 min\s*Aucune autre annonce ni nouvelle forte dans la fenêtre/.test(E.mv),'+1 min : « Aucune autre annonce ni nouvelle forte dans la fenêtre »');
ok(/\+5 min\s*Pas attribué au CPI seul : une nouvelle forte du fil Minotor à 14:33 tombe aussi/.test(E.mv),'+5 min : pas attribué au CPI seul (une nouvelle forte du fil à 14:33)');
ok(/\+15 min\s*Pas attribué au CPI seul : une nouvelle forte du fil Minotor à 14:33, Philly Fed Manufacturing Index à 14:40 tombent aussi/.test(E.mv),'+15 min : la nouvelle de 14:33 et le Philly Fed de 14:40');
ok(/Publiés ensemble à 14:30 : CPI m\/m, Core CPI m\/m, Unemployment Claims\. Minotor ne sépare pas leur effet/.test(E.mv),'les chiffres publiés ensemble à 14:30 : leur effet n’est pas séparé');
ok(!/favorable|défavorable|achète|vends|haussier|baissier/i.test(E.mv+E.mk+E.ch+E.tete),'aucune prévision ni conseil de Minotor');
const sep=await pa.evaluate(()=>{const f=document.getElementById('sl-flux');return [...f.children].map(e=>e.className.includes('sl-t0')?'|':'m').join('')});
ok(sep==='mm|'||sep==='mm','le fil de la discussion : la ligne de l’annonce après les messages d’avant ('+sep+')');
await ecrire(pb,'+30 points en une minute');await pause(800);
const sep2=await pa.evaluate(()=>{const f=document.getElementById('sl-flux');return [...f.children].map(e=>e.className.includes('sl-t0')?'|':'m').join('')});
ok(sep2==='mm|m','un message d’après l’annonce passe sous la ligne « 14:30 · l’annonce » ('+sep2+')');
const gr=await pa.evaluate(()=>{const g=document.querySelector('#sl-mk .sl-gr');return g&&{lab:g.getAttribute('aria-label'),ap:g.querySelector('.sl-gr-ap').getAttribute('class'),pts:g.querySelectorAll('.sl-gr-m').length}});
ok(gr&&gr.pts===3&&/hausse/.test(gr.ap)&&/Une minute après l’annonce : \+0,12/.test(gr.lab),'le graphique : la courbe verte après l’annonce, les trois mesures en points, décrit pour un lecteur d’écran');
if(W>=1100||TEL){await pa.evaluate(()=>{document.activeElement&&document.activeElement.blur();scrollTo(0,0)});await pause(300)}
if(W>=1100||TEL)await pa.screenshot({path:DOSSIER+'shots/salles-'+W+(process.env.JD_CLAIR==='1'?'-clair':'')+'.png',fullPage:true});
await propre(pa,'la salle ouverte ('+W+')');
await propre(pb,'la salle ouverte, page d’Eyniss ('+W+')');

// ═══ 7. La fermeture ═══
await horloge(T0+61*M);await tic();await pause(900);
E=await lire(pa);
ok(E.cr==='Fermée'&&/depuis 15:30/.test(E.crl)&&/fermée/i.test(E.tete),'une heure après : la salle est fermée (depuis 15:30)');
ok(!E.champ&&/se relit, elle ne s’écrit plus/.test(E.form)&&/À plat/.test(E.flux),'fermée : la discussion se relit, ne s’écrit plus');
const pres=await pa.evaluate(()=>!!document.querySelector('#sl-pres b'));
ok(!pres,'fermée : plus de présents');
await pa.evaluate(()=>slRetour());await pause(700);
E=await lire(pa);
ok(E.onglet==='fil'&&!E.bande,'fermée : le bandeau part');

// ═══ 8. Une salle n'est jamais une publication ═══
const absente=async(fidele)=>pa.evaluate(async({id,doc,fidele})=>{
  const db=window.__db;db['posts/'+id]=JSON.parse(JSON.stringify(doc));
  db['posts/'+id+'/comments/x1']={uid:'u2',pseudo:'Eyniss',texte:'+30 points',cree:Date.now()};
  const F=window.fbFns, bG=F.getDocs;
  // L'écart de Firestore : un document sans le champ du tri n'est pas dans une requête triée (fidele) ; sinon le simulateur
  // le garde, et ce sont les filtres de la page qui l'écartent.
  if(fidele)F.getDocs=async q=>{const r=await bG(q);const o=(q.o||[]).find(x=>x.t==='o');if(!o)return r;const l=[];r.forEach(x=>{if(x.data()[o.f]!==undefined)l.push(x)});return {forEach:f=>l.forEach(f)}};
  try{
    soc.posts=null;soc.public=null;soc.partage=null;sf.charge=false;soc.onglet='fil';renderCommu();
    await new Promise(r=>setTimeout(r,900));
    const fil=!!document.getElementById('sf-p-'+id)||(soc.posts||[]).some(p=>p.id===id);
    CM.murs={};CM.murCh={};await cmMurCharger(doc.uid);const mur=(CM.murs[doc.uid]||[]).some(p=>p.id===id);
    await notifLire();const nt=(notif.posts||[]).some(p=>p.id===id);
    CM.posts=null;CM.charge=false;await cmChargerPosts();const pu=(CM.posts||[]).some(p=>p.id===id);
    soc.onglet='explorer';renderCommu();await new Promise(r=>setTimeout(r,500));
    const ex=!!document.querySelector('#soc-host [onclick*="'+id+'"],#soc-host [data-pid="'+id+'"]');
    const art=document.querySelectorAll('#soc-host article.cm-post').length;
    return {fil,mur,nt,pu,ex,art};
  }finally{F.getDocs=bG;delete db['posts/'+id];delete db['posts/'+id+'/comments/x1']}
},{id:ID,doc:D,fidele});
for(const f of [true,false]){
  const r=await absente(f);
  ok(!r.fil&&!r.mur&&!r.nt&&!r.pu&&!r.ex,'la salle n’est ni dans le Fil, ni sur le mur de son créateur, ni dans les notifications, ni dans le pupitre, ni dans Explorer'
    +(f?' (Firestore écarte le document sans « cree »)':' (même si une requête la rendait : les filtres de la page)')+' — '+JSON.stringify(r));
}
await pa.evaluate(()=>{soc.onglet='fil';renderCommu()});await pause(500);

// ═══ 9. Les changements d'heure : le NFP du 30 octobre (l'Europe à l'heure d'hiver, les États-Unis encore à l'heure d'été) ═══
await horloge(TD-18*M);
await Promise.all([pa.evaluate(()=>slOuvrir('salle-2026-10-30-1330')),pb.evaluate(()=>{location.hash='#communaute/salle/2026-10-30-1330'})]);
await pause(1400);await tic();
E=await lire(pa);EB=await lire(pb);
ok(/Salle du NFP · Chômage/.test(E.tete)&&/vendredi 30 octobre · 13:30, heure de Paris/.test(E.tete)&&E.cr==='18:00','le NFP du 30 octobre : 13:30 à Paris, 18:00 avant l’annonce');
ok(/13:30, heure de Paris/.test(EB.tete)&&EB.cr==='18:00'&&EB.hash==='#communaute/salle/2026-10-30-1330','sur l’appareil de New York (ouvert par l’adresse) : 13:30 de Paris, le même compte à rebours');
ok(creations===2,'la salle du NFP créée une fois (2 salles en tout)');
// La veille du passage des États-Unis à l'heure d'hiver puis le lendemain : 6 h d'écart d'heure, 5 h la semaine d'avant.
const ecarts=await pa.evaluate(()=>[Date.UTC(2026,9,23,12,30),Date.UTC(2026,9,30,12,30),Date.UTC(2026,10,6,13,30)].map(t=>slHM(t)+' '+slIdDe(t)));
ok(ecarts.join(' | ')==='14:30 salle-2026-10-23-1430 | 13:30 salle-2026-10-30-1330 | 14:30 salle-2026-11-06-1430','8 h 30 à New York : 14:30 à Paris le 23 octobre, 13:30 le 30 (une semaine à 5 h d’écart), 14:30 le 6 novembre');
await propre(pb,'la salle du NFP, page d’Eyniss ('+W+')');

// ═══ 10. Le clavier : Échap revient au Fil ; le retour du navigateur ═══
await pa.evaluate(()=>document.getElementById('sl-flux').focus());
await pa.keyboard.press('Escape');await pause(700);
E=await lire(pa);
ok(E.onglet==='fil','Échap dans la salle revient à la rubrique d’avant');
const seg=await pb.evaluate(async()=>{const b=document.querySelector('#sl-mk .sl-seg button.on');b.focus();b.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));await new Promise(r=>setTimeout(r,100));
  const o=document.querySelector('#sl-mk .sl-seg button.on');return {sym:SL.sym,focus:document.activeElement===o,checked:o.getAttribute('aria-checked')}});
ok(seg.sym==='ES'&&seg.focus&&seg.checked==='true','les flèches du sélecteur NQ · ES (le focus suit)');

const tous=[...A.errs,...B.errs].filter(e=>!/api\/|Failed to fetch|ERR_|net::/.test(e));
ok(!tous.length,'aucune erreur dans les pages'+(tous.length?' — '+tous.slice(0,3).join(' | '):''));
ok(A.natives+B.natives===0,'aucune fenêtre native');
await A.fin();await B.fin();
console.log(echecs?echecs+' échec(s)':'tout est bon');
process.exit(echecs?1:0);
