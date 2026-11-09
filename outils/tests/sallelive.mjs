// La salle en direct (outils/communaute/salle-live.*) : deux traders dans deux navigateurs sur un Firestore commun qui applique
// les règles publiées — Tom (le compte de Hichem, relié à Tradovate, ses trades du jour) et Eyniss (l'autre admin, sans compte relié) :
//   1. le tableau « En séance maintenant » : l'invitation « Ton direct dans la salle » chez Tom, rien à inviter chez Eyniss ;
//   2. « Activer mon direct » : son vote porte sa séance (trades, réussite, comptes, P&L du jour, sa courbe) — jamais le sens, la
//      taille ni le prix d'une position ; chez Eyniss, sa carte (l'anneau, « En direct », le P&L, 3 trades, 67 %, MNQ, ×2) ;
//   3. un trade arrive de Tradovate (un lot de l'extension) : le P&L change chez Eyniss en temps réel, le fil de la séance le dit ;
//   4. une position s'ouvre : « En position · depuis… », sans rien de la position ; la présence tient dans un onglet caché ;
//   5. l'anneau autour de sa photo dans la discussion et la liste des connectés (et son P&L) ; « Bravo » ; le P&L privé ;
//   6. « Partager dans la discussion » : la carte de sa séance arrive chez Eyniss ; la rangée du Mode Trading ;
//   7. le direct coupé ; un membre sans la synchro ne voit rien ; rien de natif, rien qui déborde, aucune écriture refusée.
//   node sallelive.mjs 1440 900   (et 390 844 ; JD_CLAIR=1 devant pour le mode clair)
import {ouvrir,empireGros,S as DOSSIER} from './base.mjs';
import {communaute,marcheSimule} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),TEL=W<760,CLAIR=process.env.JD_CLAIR==='1';
let echecs=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){echecs++;process.exitCode=1}};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const attendre=async(f,ms=6000)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await f())return true}catch(_){}await pause(120)}return false};

// ═══ Le Firestore commun aux deux navigateurs (la salle et ses médias) : les règles publiées appliquées ═══
const store={},ver={};let nver=0,nid=0,creations=0;const refus=[],pages=[];
const pousser=path=>pages.forEach(pg=>pg.evaluate(p=>window.__sdtPush&&window.__sdtPush(p),path).catch(()=>{}));
const appliquer=(path,m)=>{const o=store[path];Object.keys(m).forEach(k=>{const ch=k.split('.');let t=o;for(let i=0;i<ch.length-1;i++){t[ch[i]]=t[ch[i]]||{};t=t[ch[i]]}
  const f=ch[ch.length-1],v=m[k];if(v&&v.__del)delete t[f];else t[f]=JSON.parse(JSON.stringify(v))})};
// Comme outils/tests/regles/firestore.rules : posts — créer à son nom, votes vides, nCom à 0, sans écraser ; modifier seulement sa
// clé de votes ; commentaires — écrire à son nom, effacer le sien ; postImg — créer à son nom, data de moins d'un million de
// caractères, effacer le sien.
const regle=(op,path,v,uid)=>{
  if(!uid)return 'permission-denied';
  const doc=/^posts\/[^/]+$/.test(path), com=/^posts\/[^/]+\/comments(\/[^/]+)?$/.test(path), img=/^postImg\//.test(path);
  if(doc&&op==='set'){if(store[path])return 'permission-denied';if(v.uid!==uid||Object.keys(v.votes||{}).length||v.nCom!==0)return 'permission-denied'}
  if(doc&&op==='update'){if(!store[path])return 'not-found';if(!Object.keys(v).every(k=>k==='votes.'+uid))return 'permission-denied'}
  if(doc&&op==='delete'&&store[path]&&store[path].uid!==uid)return 'permission-denied';
  if(com&&op==='add'&&v.uid!==uid)return 'permission-denied';
  if(com&&op==='delete'&&store[path]&&store[path].uid!==uid)return 'permission-denied';
  if(img&&op==='set'&&(store[path]||v.uid!==uid||typeof v.data!=='string'||v.data.length>=1000000))return 'permission-denied';
  if(img&&op==='delete'&&store[path]&&store[path].uid!==uid)return 'permission-denied';
  return '';
};
async function srv(op,path,a,uid){
  await pause(op==='commit'?60:20);
  if(op==='get')return {v:store[path]===undefined?null:store[path],ver:ver[path]||0};
  if(op==='list'){const pre=path+'/',l=[];Object.keys(store).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push({id:k.slice(pre.length),d:store[k]})});return {l}}
  if(op==='commit'){
    for(const k in a.lus)if((ver[k]||0)!==a.lus[k])return {retry:true};
    for(const [k,p,v] of a.ecr){const e=regle(k==='s'?'set':k==='u'?'update':'delete',p,v,uid);if(e){refus.push(p);return {err:e}}}
    for(const [k,p,v] of a.ecr){if(k==='s'){if(!store[p]&&/^posts\/[^/]+$/.test(p))creations++;store[p]=JSON.parse(JSON.stringify(v))}else if(k==='u')appliquer(p,v);else delete store[p];ver[p]=++nver;pousser(p)}
    return {ok:true};
  }
  const e=regle(op,path,a,uid);if(e){refus.push(op+' '+path);return {err:e}}
  if(op==='set'){if(!store[path]&&/^posts\/[^/]+$/.test(path))creations++;store[path]=a;ver[path]=++nver;pousser(path);return {ok:true}}
  if(op==='update'){appliquer(path,a);ver[path]=++nver;pousser(path);return {ok:true}}
  if(op==='add'){const p=path+'/m'+(++nid);store[p]=a;ver[p]=++nver;pousser(p);return {id:'m'+nid}}
  if(op==='delete'){delete store[path];ver[path]=++nver;pousser(path);return {ok:true}}
  return {err:'unimplemented'};
}
// Dans la page : les chemins de la salle passent par le Firestore commun (lecture, écriture, écoute, transaction).
const SHIM=()=>{
  window.fbDb=window.fbDb||{};
  const F=window.fbFns, R=p=>/^posts\/salle-des-traders(\/|$)|^postImg\/sdt-/.test(p||'');
  const base={getDoc:F.getDoc,getDocs:F.getDocs,setDoc:F.setDoc,updateDoc:F.updateDoc,addDoc:F.addDoc,deleteDoc:F.deleteDoc,onSnapshot:F.onSnapshot,runTransaction:F.runTransaction};
  const srv=(op,path,a)=>window.__sdtSrv(op,path,a===undefined?null:a,currentUser&&currentUser.uid);
  const err=r=>{if(r&&r.err){const e=new Error(r.err);e.code=r.err;throw e}return r};
  const snap=(id,r)=>({id,exists:()=>r.v!=null,data:()=>r.v==null?undefined:JSON.parse(JSON.stringify(r.v))});
  const lister=async q=>{let l=err(await srv('list',q.path)).l;
    (q.o||[]).forEach(o=>{if(o.t==='o'){l=l.filter(x=>x.d[o.f]!==undefined);l.sort((a,b)=>(o.d==='desc'?-1:1)*((a.d[o.f]||0)-(b.d[o.f]||0)))}});
    const lim=(q.o||[]).find(o=>o.t==='l');if(lim)l=l.slice(0,lim.n);
    return {forEach:f=>l.forEach(x=>f({id:x.id,data:()=>JSON.parse(JSON.stringify(x.d))}))}};
  window.__sdtLus={};
  F.getDoc=async d=>{if(!R(d.path))return base.getDoc(d);window.__sdtLus[d.path]=(window.__sdtLus[d.path]||0)+1;return snap(d.id,err(await srv('get',d.path)))};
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
  window.__sdtPush=p=>ec.forEach(L=>{if(!L.on)return;const rp=L.ref.path;if(rp===p||(p.startsWith(rp+'/')&&!p.slice(rp.length+1).includes('/')))L.tirer()});
  F.runTransaction=async(db,fn)=>{
    for(let i=0;i<5;i++){
      const lus={},ecr=[];let autre=false;
      const tx={get:async d=>{if(!R(d.path)){autre=true;throw new Error('autre')}const r=err(await srv('get',d.path));lus[d.path]=r.ver;return snap(d.id,r)},
        set(d,v){ecr.push(['s',d.path,v]);return tx},update(d,m){ecr.push(['u',d.path,m]);return tx},delete(d){ecr.push(['d',d.path]);return tx}};
      let res;try{res=await fn(tx)}catch(e){if(autre)return base.runTransaction(db,fn);throw e}
      const c=err(await srv('commit','',{lus,ecr}));
      if(c.retry){window.__sdtRetry=(window.__sdtRetry||0)+1;continue}
      return res;
    }
    const e=new Error('Transaction aborted');e.code='aborted';throw e;
  };
  // L'écran partagé : une toile qui bouge (getDisplayMedia simulé).
  window.__ecran=()=>{const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');let t=0;
    const tic=()=>{t++;x.fillStyle='#101013';x.fillRect(0,0,640,360);x.fillStyle='#30D158';x.fillRect(40+(t*7)%500,120,80,120);x.fillStyle='#fff';x.font='28px sans-serif';x.fillText('NQ '+(25000+t),40,60)};
    tic();const iv=setInterval(tic,60);const s=c.captureStream(15);s.getVideoTracks()[0].addEventListener('ended',()=>clearInterval(iv));return s};
  if(navigator.mediaDevices)navigator.mediaDevices.getDisplayMedia=async()=>window.__ecran();
};

// ═══ Les deux traders ═══

async function trader(port,qui){
  const o=await ouvrir(port,W,H,TEL);
  const p=o.p;
  o.natives=0;p.on('dialog',d=>{o.natives++;d.dismiss().catch(()=>{})});
  await marcheSimule(p);
  await p.exposeFunction('__sdtSrv',srv);
  await empireGros(p);
  await communaute(p);
  await p.evaluate(SHIM);
  if(qui==='u2')await p.evaluate(()=>{currentUser={uid:'u2',email:'eyniss@exemple.fr'};const d=getUserData();d.social.pseudo='Eyniss';d.social.suivis=['moi']});
  await p.evaluate(()=>{if(typeof adrDemarrer==='function')adrDemarrer()});
  pages.push(p);
  return o;
}

const A=await trader(9600+W%37,'moi'), B=await trader(9650+W%37,'u2');
const pa=A.p, pb=B.p;
// Tom = le compte de Hichem (la synchro, tvxAutorise), son profil gardé public ; Eyniss = l'autre admin.
await pa.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'hichemgff@gmail.com'});const d=getUserData();
  d.social=Object.assign({},d.social,{prive:false});d.migrations=Object.assign({},d.migrations,{tptLive:true})});
await pb.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'eyniss.bouzned@gmail.com'});const d=getUserData();
  d.social=Object.assign({},d.social,{prive:false});Object.keys(d.accounts).forEach(k=>{delete d.accounts[k].tvx})});
// Ses comptes : deux reliés (91 et 92, une copie de l'un sur l'autre), un troisième non relié ; trois trades aujourd'hui.
const C=await pa.evaluate(()=>{
  const d=getUserData(), A=d.accounts, auj=todayISO(), now=Date.now();
  const act=Object.keys(A).filter(k=>A[k].phase==='challenge'&&(A[k].state||'active')==='active');
  const [a,b,c]=act;
  Object.keys(A).forEach(k=>{delete A[k].tvx});
  A[a].tvx={env:'demo',id:91,nom:'APEX-91'};A[b].tvx={env:'demo',id:92,nom:'APEX-92'};
  d.tvFuseau='Europe/Paris';
  const hms=ms=>new Date(ms).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour12:false});
  const T=(id,deb,sec,sens,qty,ent,sor,brut)=>({id,sym:'MNQZ6',qty,sens,ent,sor,brut,date:auj,t0:hms(deb),t1:hms(deb+sec*1000),sec,o:'x'});
  const L=[T('f1-g1',now-26*6e4,360,'L',1,21000,21060,120),T('f2-g2',now-12*6e4,240,'S',2,21020,21030,-40),T('f3-g3',now-5*6e4,180,'L',1,21031.25,21061.25,60)];
  A[a].challenge.tv={frais:1.3,trades:L,fraisJour:{}};
  A[b].challenge.tv={frais:1.3,trades:[Object.assign({},L[0],{id:'f9-g9'})],fraisJour:{}};
  A[c].challenge.tv={frais:1.3,trades:[T('f7-g7',now-30*6e4,60,'L',1,20970,20975,10)],fraisJour:{}};
  try{localStorage.removeItem('jd-tvx-on')}catch(e){}
  tvxDemarrer();window.postMessage({source:'minotor-tvx-ext',type:'hello'},location.origin);
  const f=tvTauxFn(A[a].challenge,A[a]);
  return {a,b,c,net:Math.round(L.reduce((s,t)=>s+tvNet(t,f),0)*100)/100,auj};
});
for(const p of [pa,pb])await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());soc.onglet='fil';switchView('commu')});
await pause(1000);
await pause(1200);

const controle=p=>p.evaluate(()=>{const r=[],W=innerWidth;
  document.querySelectorAll('#view-commu [title],#mt [title],.sdt-lb [title]').forEach(e=>r.push('title « '+e.getAttribute('title').slice(0,30)+' »'));
  document.querySelectorAll('#view-commu select,.sdt input[type=checkbox]').forEach(e=>{if(e.getBoundingClientRect().width)r.push('contrôle natif')});
  if(document.documentElement.scrollWidth>W+1)r.push('la page déborde ('+document.documentElement.scrollWidth+' > '+W+')');
  document.querySelectorAll('.sdt *').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return;const s=getComputedStyle(e);if(s.position==='fixed'||s.visibility==='hidden')return;
    if(b.right>W+1||b.left<-1){let q=e.parentElement,coupe=false;while(q&&q!==document.body){if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(q).overflowX)){coupe=true;break}q=q.parentElement}
      if(!coupe)r.push('sort de l’écran : '+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40)+' ('+Math.round(b.left)+'→'+Math.round(b.right)+')')}});
  return r.slice(0,5)});
const propre=async(p,nom)=>{const r=await controle(p);ok(!r.length,nom+' : aucun title, rien de natif, rien qui déborde'+(r.length?' — '+r.join(' ; '):''))};
const lire=(p,w='c')=>p.evaluate(w=>{const q=s=>document.querySelector(s),t=s=>(q(s)&&q(s).textContent||'').replace(/\s+/g,' ').trim();
  return {onglet:soc.onglet,hash:location.hash,titre:document.title,pres:t('#sdt-'+w+'-pres'),flux:t('#sdt-'+w+'-flux'),form:t('#sdt-'+w+'-form'),
    liste:t('#sdt-c-liste'),n:document.querySelectorAll('#sdt-'+w+'-flux .sdt-msg').length,champ:!!q('#sdt-'+w+'-ta')}},w);
const ecrire=async(p,txt,w='c')=>{await p.click('#sdt-'+w+'-ta');await p.fill('#sdt-'+w+'-ta',txt);await p.press('#sdt-'+w+'-ta','Enter')};
const vote=u=>store['posts/salle-des-traders']&&store['posts/salle-des-traders'].votes&&store['posts/salle-des-traders'].votes[u]||null;
const carte=(p,u)=>p.evaluate(u=>{const k=document.querySelector('#sdl-c .sdl-k[data-u="'+u+'"]');if(!k)return null;const t=s=>(k.querySelector(s)&&k.querySelector(s).textContent||'').replace(/\s+/g,' ').trim();
  return {txt:k.textContent.replace(/\s+/g,' '),pnl:t('.sdl-pnl'),et:t('.sdl-et'),stats:t('.sdl-k-s'),ring:!!k.querySelector('.sdl-av.on'),pil:t('.sdl-pil'),pos:k.classList.contains('en-pos'),vert:getComputedStyle(k.querySelector('.sdl-et')).color,
    prive:!!k.querySelector('.sdl-prive'),courbe:!!k.querySelector('.sdl-c svg path.sdl-c-h'),bv:t('.sdl-bv'),bvn:t('.sdl-bv-n'),toi:t('.sdl-toi'),part:!!k.querySelector('.sdl-part')}},u);
const shot=async(p,n)=>{await p.screenshot({path:DOSSIER+'shots/sdl_'+n+(CLAIR?'_clair':'')+'_'+W+'.png'})};

// ═══ 1. Entrer : le tableau « En séance maintenant » ═══
await Promise.all([pa.evaluate(()=>socOnglet('traders')),pb.evaluate(()=>socOnglet('traders'))]);
await attendre(async()=>(await lire(pa)).pres.includes('2 traders')&&(await lire(pb)).pres.includes('2 traders'),8000);
{const r=await pa.evaluate(()=>{const z=document.getElementById('sdl-c');return {vu:!!z&&!z.hidden&&z.getBoundingClientRect().height>0,t:z&&z.textContent.replace(/\s+/g,' '),inv:!!document.querySelector('#sdl-c .sdl-inv .cm-dore'),
   avant:!!(z&&z.compareDocumentPosition(document.querySelector('#sdt-c .sdt-g'))&Node.DOCUMENT_POSITION_FOLLOWING)}});
 ok(r.vu&&/En séance maintenant/.test(r.t)&&r.avant,'le tableau « En séance maintenant » en tête de la salle, avant la discussion');
 ok(r.inv&&/Ton direct dans la salle/.test(r.t)&&/Activer mon direct/.test(r.t),'Tom (relié à Tradovate) : l’invitation « Ton direct dans la salle » et « Activer mon direct » en or');
 ok(!vote('moi').lv,'rien ne part avant qu’il l’active');}
{const r=await pb.evaluate(()=>{const z=document.getElementById('sdl-c');return {t:z&&z.textContent.replace(/\s+/g,' '),inv:!!document.querySelector('#sdl-c .sdl-inv'),b:!!document.querySelector('#sdl-c .sdl-h-b')}});
 ok(!r.inv&&!r.b&&/Personne n’est en séance/.test(r.t),'Eyniss (aucun compte relié) : ni invitation ni réglage, « Personne n’est en séance pour l’instant »');}
await shot(pa,'invite');

// ═══ 2. Activer mon direct ═══
await pa.click('#sdl-c .sdl-inv .cm-dore');
await attendre(()=>!!(vote('moi')&&vote('moi').lv),6000);
{const v=vote('moi'), lv=v&&v.lv||{}, reg=await pa.evaluate(()=>getUserData().social.salle);
 ok(reg&&reg.direct===true&&reg.pnl===true,'« Activer mon direct » : social.salle = direct et P&L montrés');
 ok(lv.v===1&&lv.a===1&&lv.pos===0&&lv.n===3&&lv.g===2&&lv.x===2&&lv.sym==='MNQ','son vote porte sa séance : en séance, à plat, 3 trades dont 2 gagnants, 2 comptes, MNQ (la copie ne compte qu’une fois)');
 ok(Math.abs(lv.pnl-C.net)<0.005,'son P&L du jour, frais déduits : $'+lv.pnl+' (attendu $'+C.net+')');
 ok(typeof lv.c==='string'&&lv.c.split(';').length===3,'sa courbe : un point par trade ('+lv.c+')');
 const cles=Object.keys(lv).filter(k=>!['v','a','pos','pt','n','g','x','deb','der','sym','pnl','dn','c'].includes(k)), J=JSON.stringify(lv);
 ok(!cles.length&&!/21000|21060|21031|20970|"L"|"S"/.test(J),'rien d’autre : ni prix, ni sens, ni le compte non relié'+(cles.length?' — '+cles.join(','):''));}
await attendre(async()=>{const c=await carte(pb,'moi');return c&&c.pnl},8000);
const usd=(p,v)=>p.evaluate(v=>sdlUsd(v),v);
{const c=await carte(pb,'moi'), att=await usd(pb,C.net);
 ok(c&&/TomJedusor/.test(c.txt)&&c.ring&&/En direct/i.test(c.pil),'chez Eyniss : la carte de Tom, l’anneau du direct et « En direct »');
 ok(c&&c.pnl===att,'… son P&L du jour en grand : '+(c&&c.pnl)+' (attendu '+att+')');
 ok(c&&/3\s*trades/.test(c.stats)&&/67 %/.test(c.stats)&&/MNQ/.test(c.stats)&&/×2/.test(c.stats),'… 3 trades, 67 % de réussite, MNQ, ×2 comptes ('+(c&&c.stats)+')');
 ok(c&&/À plat · dernier trade/.test(c.et)&&c.courbe,'… « À plat · dernier trade il y a … » et la courbe du jour ('+(c&&c.et)+')');
 ok(c&&/Bravo/.test(c.bv),'… et « Bravo »');}
{const c=await carte(pa,'moi');ok(c&&/Ce que la salle voit de toi/.test(c.txt)&&c.part,'chez Tom : sa propre carte, « Ce que la salle voit de toi », « Partager dans la discussion »');}
{const s=await pb.evaluate(()=>document.getElementById('sdl-som').textContent);ok(/1 en séance/.test(s)&&/3 trades aujourd’hui/.test(s),'la tête : « '+s+' »');}
await shot(pb,'carte');

// ═══ 3. Un trade arrive de Tradovate : le P&L en temps réel ═══
const n0=await pa.evaluate(()=>sdlCalcul().pnl);
const t0=Date.now();
await pa.evaluate(a=>{const now=Date.now();window.postMessage({source:'minotor-tvx-ext',type:'lot',lot:{id:'demo|91',env:'demo',cid:91,cnom:'APEX-91',at:1,
  rows:[{id:'9101-9102',sym:'MNQZ6',q:1,pa:21000,pv:21050,vpp:2,tb:now-90e3,ts:now-15e3,td:a}],rp:[]}},location.origin)},C.auj);
await attendre(async()=>{const v=vote('moi');return v&&v.lv&&v.lv.n===4},8000);
const n1=await pa.evaluate(()=>sdlCalcul().pnl), att1=await usd(pb,n1);
await attendre(async()=>{const c=await carte(pb,'moi');return c&&c.pnl===att1},8000);
{const c=await carte(pb,'moi'), dt=Date.now()-t0;
 ok(n1>n0&&c&&c.pnl===att1&&/4\s*trades/.test(c.stats),'un trade arrive de Tradovate : chez Eyniss le P&L passe à '+(c&&c.pnl)+' et 4 trades, en '+(dt/1000).toFixed(1)+' s');
 ok(dt<6000,'en temps réel (moins de 6 s de bout en bout, la lecture de l’extension comprise)');}
await attendre(async()=>(await pb.evaluate(()=>(document.getElementById('sdl-mo')||{}).textContent||'')).includes('a clôturé un trade'),3000);
{const m=await pb.evaluate(()=>(document.getElementById('sdl-mo')||{}).textContent.replace(/\s+/g,' ')),d=await usd(pb,await pa.evaluate(()=>sdlCalcul().dn));
 ok(/Le fil de la séance/.test(m)&&m.includes('TomJedusor a clôturé un trade '+d),'le fil de la séance : « TomJedusor a clôturé un trade '+d+' »');}

// ═══ 4. Une position s'ouvre ═══
await pa.evaluate(()=>{window.postMessage({source:'minotor-tvx-ext',type:'positions',positions:{'demo|91':{at:Date.now(),liste:[{cid:91,cnom:'APEX-91',env:'demo',sym:'MNQZ6',q:-2,px:21040.25,vpp:2,t0:Date.now()-95e3}]}}},location.origin)});
await attendre(()=>{const v=vote('moi');return v&&v.lv&&v.lv.pos===1},8000);
{const lv=vote('moi').lv, J=JSON.stringify(lv);
 ok(lv.pos===1&&lv.pt>0&&!/21040|"q"|-2\b/.test(J),'une position s’ouvre : « en position » et depuis quand — ni son sens, ni sa taille, ni son prix');}
await attendre(async()=>{const c=await carte(pb,'moi');return c&&c.pos},6000);
{const c=await carte(pb,'moi');ok(c&&c.pos&&/En position · depuis 1 min/.test(c.et),'chez Eyniss : « '+(c&&c.et)+' » (le point orange)');
 ok(c&&!/48, 209, 88|rgb\(48/.test(c.vert),'… en gris, jamais le vert d’un gain ('+(c&&c.vert)+')');}
await attendre(async()=>(await pb.evaluate(()=>(document.getElementById('sdl-mo')||{}).textContent||'')).includes('entre en position'),3000);
ok((await pb.evaluate(()=>document.getElementById('sdl-mo').textContent)).includes('TomJedusor entre en position'),'le fil de la séance : « TomJedusor entre en position »');
// La présence tient quand Minotor est caché (on trade dans l'onglet Tradovate) : le signe de vie part quand même.
{const r=await pa.evaluate(async()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});const t=sdtTient();
   SDT.batT=0;SDT.doc.votes.moi.s=Date.now()-60e3;const s0=Date.now();sdtPresMaj();await new Promise(r=>setTimeout(r,400));
   delete document.hidden;return {t,s0}});
 ok(r.t&&Number(vote('moi').s)>=r.s0,'Minotor caché, en séance : la présence tient (le signe de vie part quand même)');}

// ═══ 5. L'anneau dans la discussion et les connectés ; Bravo ; le P&L privé ═══
await ecrire(pa,'Je suis long sur le VWAP, on verra');
await attendre(async()=>(await lire(pb)).flux.includes('long sur le VWAP'));
await attendre(()=>pb.evaluate(()=>!!document.querySelector('#sdt-c-flux .sdt-msg .sdt-m-a.sdl-on[data-u="moi"]')),4000);
ok(await pb.evaluate(()=>!!document.querySelector('#sdt-c-flux .sdt-msg .sdt-m-a.sdl-on[data-u="moi"]')),'dans la discussion : l’anneau du direct autour de la photo de Tom');
ok(await pb.evaluate(()=>!document.querySelector('#sdt-c-flux .sdt-m-a.sdl-on[data-u="u2"]')),'… et pas autour de celle d’Eyniss, qui ne trade pas');
if(!TEL){const r=await pb.evaluate(()=>{const li=[...document.querySelectorAll('#sdt-c-liste li')].find(l=>/TomJedusor/.test(l.textContent));return li?{on:li.classList.contains('sdl-on'),t:li.querySelector('.sdl-li')&&li.querySelector('.sdl-li').textContent}:null});
 ok(r&&r.on&&/En position/.test(r.t||'')&&/\$/.test(r.t||''),'la colonne des connectés : l’anneau, son P&L et « En position » ('+(r&&r.t)+')');}
await pb.click('#sdl-c .sdl-k[data-u="moi"] .sdl-bv');
await attendre(()=>{const v=vote('u2');return v&&v.k&&v.k.moi>0},5000);
ok(vote('u2')&&vote('u2').k&&vote('u2').k.moi>0,'« Bravo » : il part dans le vote d’Eyniss (sa seule clé), k.moi');
await attendre(async()=>{const c=await carte(pa,'moi');return c&&/1/.test(c.bvn)},5000);
{const c=await carte(pa,'moi'), cb=await carte(pb,'moi');
 ok(c&&/1/.test(c.bvn)&&/Eyniss t’applaudit/.test(c.toi),'chez Tom : « Eyniss t’applaudit » et 1 bravo sur sa carte');
 ok(cb&&/Applaudi/.test(cb.bv)&&await pb.evaluate(()=>document.querySelector('#sdl-c .sdl-k[data-u="moi"] .sdl-bv').getAttribute('aria-pressed')==='true'),'chez Eyniss : « Applaudi » (une fois par jour)');}
await pb.click('#sdl-c .sdl-k[data-u="moi"] .sdl-bv');await pause(400);
ok(Object.keys(vote('u2').k).length===1,'un second clic n’ajoute rien');
ok((await pa.evaluate(()=>document.getElementById('sdl-mo').textContent)).includes('Eyniss t’applaudit'),'le fil de la séance chez Tom : « Eyniss t’applaudit »');
await shot(pa,'tom');
// Le P&L privé : seulement « en séance », les trades et la réussite.
await pa.click('#sdl-c .sdl-h-b');await pause(200);
ok(await pa.evaluate(()=>document.querySelectorAll('#sdl-rg .sdl-sw[role=switch]').length===2),'« Ton direct » : deux interrupteurs maison (role=switch)');
await pa.click('#sdl-rg .sdl-sw[onclick*="pnl"]');
await attendre(()=>{const v=vote('moi');return v&&v.lv&&!('pnl' in v.lv)},6000);
{const lv=vote('moi').lv;ok(!('pnl' in lv)&&!('c' in lv)&&!('dn' in lv)&&lv.n===4,'« Montrer mon P&L du jour » coupé : ni P&L, ni courbe, ni dernier trade dans le vote ; les trades restent');}
await attendre(async()=>{const c=await carte(pb,'moi');return c&&c.prive},5000);
{const c=await carte(pb,'moi'), m=await pb.evaluate(()=>[...document.querySelectorAll('#sdl-c [data-montant],#sdt-c-liste [data-montant]')].length);
 ok(c&&c.prive&&!c.pnl&&!c.courbe&&m===0,'chez Eyniss : « P&L privé », aucun montant ni courbe');}
await pa.click('#sdl-rg .sdl-sw[onclick*="pnl"]');
await attendre(()=>{const v=vote('moi');return v&&v.lv&&'pnl' in v.lv},6000);

// ═══ 6. Partager dans la discussion ; le Mode Trading ═══
await pa.click('#sdl-c .sdl-k[data-u="moi"] .sdl-part');
await attendre(()=>Object.keys(store).some(k=>/comments\//.test(k)&&store[k].m&&store[k].m.t==='pl'),5000);
{const k=Object.keys(store).find(k=>/comments\//.test(k)&&store[k].m&&store[k].m.t==='pl'),m=k&&store[k].m;
 ok(m&&m.n===4&&typeof m.pnl==='number'&&store[k].uid==='moi','« Partager dans la discussion » : un message qui porte sa séance (P&L, courbe, 4 trades)');}
await attendre(()=>pb.evaluate(()=>!!document.querySelector('#sdt-c-flux .sdl-msg .sdl-pnl')),5000);
{const t=await pb.evaluate(()=>{const e=document.querySelector('#sdt-c-flux .sdl-msg');return e?e.textContent.replace(/\s+/g,' '):''});
 ok(/Sa séance à \d\d:\d\d/.test(t)&&/\$/.test(t)&&/4 trades/.test(t),'chez Eyniss, la carte de sa séance dans la discussion : « '+t.slice(0,80)+' »');}
await propre(pa,'Tom');await propre(pb,'Eyniss');
await shot(pb,'eyniss');
await pb.evaluate(()=>mtOuvrir());await pause(1500);
await pb.evaluate(()=>{const b=document.getElementById('mt-b-salle');if(b)b.scrollIntoView({block:'center'})});
await attendre(()=>pb.evaluate(()=>{const z=document.getElementById('sdl-m');return z&&!z.hidden&&/TomJedusor/.test(z.textContent)}),5000);
{const r=await pb.evaluate(()=>{const z=document.getElementById('sdl-m');return z?{h:z.hidden,t:z.textContent.replace(/\s+/g,' '),ring:!!z.querySelector('.sdl-av.on'),in:!!z.closest('#mt-b-salle')}:null});
 ok(r&&!r.h&&r.in&&r.ring&&/En séance/.test(r.t)&&/TomJedusor/.test(r.t)&&/\$/.test(r.t),'le Mode Trading : la rangée « En séance » au-dessus de la discussion ('+(r&&r.t)+')');}
{const r=await pb.evaluate(()=>{const b=document.getElementById('mt-b-salle').getBoundingClientRect(),c=document.querySelector('#sdt-m .sdt-champ').getBoundingClientRect();return {b:Math.round(b.bottom),c:Math.round(c.bottom)}});
 ok(r.c<=r.b,'la rangée prend sa place : le champ reste dans le bloc ('+r.c+' ≤ '+r.b+')');}
await shot(pb,'mt');
await propre(pb,'le Mode Trading');
await pb.evaluate(()=>mtFermer());await pause(2600);

// ═══ 7. Couper le direct ; un membre sans la synchro ═══
await pa.click('#sdl-rg .sdl-sw[onclick*="direct"]');
await attendre(()=>{const v=vote('moi');return v&&!v.lv},6000);
ok(vote('moi')&&!vote('moi').lv&&vote('moi').o,'le direct coupé : le vote redevient une présence seule');
await attendre(async()=>!(await carte(pb,'moi')),5000);
ok(!(await carte(pb,'moi'))&&await pb.evaluate(()=>!document.querySelector('.sdt-m-a.sdl-on')),'chez Eyniss : sa carte et son anneau partent');
await pa.click('#sdl-rg .sdl-sw[onclick*="direct"]');
await attendre(()=>{const v=vote('moi');return v&&v.lv},6000);
await pb.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'t@e.fr'});sdtPresMaj();sdtFluxTous()});await pause(400);
{const r=await pb.evaluate(()=>({z:document.getElementById('sdl-c').hidden,k:document.querySelectorAll('.sdl-k,.sdl-li,.sdl-msg').length,on:document.querySelectorAll('.sdl-on').length,m:!!document.getElementById('sdl-m')&&!document.getElementById('sdl-m').hidden}));
 ok(vote('moi').lv&&r.z&&r.k===0&&r.on===0&&!r.m,'un membre sans la synchro : ni tableau, ni P&L, ni anneau, ni séance partagée (le direct de Tom est pourtant là)'+JSON.stringify(r));}
await pb.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'eyniss.bouzned@gmail.com'})});
await pa.evaluate(()=>{currentUser=Object.assign({},currentUser,{email:'t@e.fr'});SDL.ecrit='';sdtPresence(true)});await pause(600);
ok(!vote('moi').lv,'Tom sans la synchro : son vote ne porte plus rien du direct');

ok(!refus.length,'aucune écriture refusée par les règles'+(refus.length?' : '+refus.join(', '):''));
ok(A.natives+B.natives===0,'rien de natif (aucune fenêtre du navigateur)');
const errs=[...A.errs,...B.errs].filter(e=>!/favicon|ERR_|net::/.test(e));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await A.fin();await B.fin();
console.log(echecs?echecs+' échec(s)':'NO ERRORS');
