// La sauvegarde avec le VRAI SDK Firebase (10.12.0, celui de la production) dans l'émulateur Firestore de Google (bug du
// 23 octobre 2026 : « tout ce que j'ai enregistré depuis 3 jours s'est effacé » — le document users/{uid} avait atteint la
// limite de 1 Mio, chaque écriture était refusée). Ce que le Firestore simulé de sauvegarde.mjs ne prouve pas :
//   a. l'émulateur refuse bien un document de plus de 1 Mio (« maximum entity size is 1048576 bytes » ; la production dit
//      « … exceeds the maximum allowed size of 1,048,576 bytes » : l'app reconnaît les deux, « maximum ») ;
//   b. l'incident rejoué avec l'app d'avant (sans compression) : la transaction refusée, le bandeau, la copie de secours ;
//   c. la page rechargée (l'app à jour) : la copie revient, part compressée, Firestore l'accepte ; la copie s'efface ;
//   d. un autre appareil charge le document compressé : les mêmes carnets ; l'écoute dans les deux sens ;
//   e. le document de Hichem (l'écriture champ par champ, before30 intact) ;
//   f. un changement fait pendant qu'une écriture est en route reste et arrive au serveur (la base figée au départ).
// Le jar de l'émulateur et le paquet npm firebase 10.12.0 s'installent hors du dépôt (comme pour messages.mjs) :
//   java -jar cloud-firestore-emulator-v1.22.0.jar --host=127.0.0.1 --port=8099
//   JD_FIREBASE=<dossier du paquet firebase> node regles/sauvegarde.mjs 8099
// Pour arrêter l'émulateur : son numéro de processus (pas pkill -f : le motif tue le shell).
import fs from 'node:fs';
import {ouvrir} from '../base.mjs';
const PORT=+process.argv[2]||8099, PROJ='demo-minotor-sauvegarde', BASE='http://127.0.0.1:'+PORT;
const FBDIR=(process.env.JD_FIREBASE||'').replace(/\/?$/,'/');
if(!process.env.JD_FIREBASE||!fs.existsSync(FBDIR+'firebase-firestore.js')){
  console.log('JD_FIREBASE doit nommer le dossier du paquet npm firebase (firebase-app.js, firebase-firestore.js)');process.exit(1)}
const REGLES=fs.readFileSync(new URL('./firestore.rules',import.meta.url),'utf8');
let echecs=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)echecs++};
const att=ms=>new Promise(r=>setTimeout(r,ms));

// ── L'émulateur par son API REST (« Bearer owner » passe les règles) ──
const OWNER={'Authorization':'Bearer owner','Content-Type':'application/json'};
async function regles(t){
  for(let i=0;i<80;i++){
    try{const r=await fetch(BASE+'/emulator/v1/projects/'+PROJ+':securityRules',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({rules:{files:[{name:'firestore.rules',content:t}]}})});
      if(r.ok)return;const x=await r.text();if(/compil|parse|syntax/i.test(x)){console.log('ÉCHEC des règles :',x.slice(0,300));process.exit(1)}}catch(e){}
    await att(500);
  }
  console.log('ÉCHEC : l’émulateur ne répond pas sur le port '+PORT);process.exit(1);
}
const vider=()=>fetch(BASE+'/emulator/v1/projects/'+PROJ+'/databases/(default)/documents',{method:'DELETE'});
const enc=v=>v===null?{nullValue:null}:typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}
  :typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):Array.isArray(v)?{arrayValue:{values:v.map(enc)}}
  :{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x)]))}};
const dec=x=>'nullValue' in x?null:'stringValue' in x?x.stringValue:'booleanValue' in x?x.booleanValue:'integerValue' in x?Number(x.integerValue)
  :'doubleValue' in x?x.doubleValue:'arrayValue' in x?(x.arrayValue.values||[]).map(dec):'mapValue' in x?Object.fromEntries(Object.entries(x.mapValue.fields||{}).map(([k,y])=>[k,dec(y)])):undefined;
const DOCS=BASE+'/v1/projects/'+PROJ+'/databases/(default)/documents/';
async function poser(ch,o){const r=await fetch(DOCS+ch,{method:'PATCH',headers:OWNER,body:JSON.stringify({fields:enc(o).mapValue.fields})});return {ok:r.ok,t:r.ok?'':await r.text()}}
async function lire(ch){const r=await fetch(DOCS+ch,{headers:OWNER});if(r.status===404)return null;const j=await r.json();return dec({mapValue:{fields:j.fields||{}}})}
const oct=s=>Buffer.byteLength(s,'utf8');
const taille=v=>v===null?1:typeof v==='string'?oct(v)+1:typeof v==='number'?8:typeof v==='boolean'?1
  :Array.isArray(v)?v.reduce((s,x)=>s+taille(x),0):typeof v==='object'?Object.keys(v).reduce((s,k)=>s+oct(k)+1+taille(v[k]),0):0;

// ── Les données (comme sauvegarde.mjs) ──
function trades(n,seed,j0){const L=[];let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=0;i<n;i++){const j=j0+Math.floor(i/30), d='2026-'+(j>30?'10':'09')+'-'+String(j>30?j-30:j).padStart(2,'0'), h=9+Math.floor((i%30)/6), m=(i%6)*9+Math.floor(r()*8);
    const e=21000+Math.round(r()*800)*.25, sens=r()<.5?'L':'S', q=1+Math.floor(r()*3), pts=Math.round((r()-.45)*40)*.25;
    const t={id:String(4637000000+seed*100000+i*2)+'-'+String(4637000001+seed*100000+i*2),sym:'MNQZ6',qty:q,sens,ent:e,sor:sens==='L'?e+pts:e-pts,
      brut:Math.round(pts*2*q*100)/100,date:d,t0:String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(Math.floor(r()*60)).padStart(2,'0'),
      t1:String(h).padStart(2,'0')+':'+String(Math.min(59,m+3)).padStart(2,'0')+':'+String(Math.floor(r()*60)).padStart(2,'0'),sec:60+Math.floor(r()*400),o:'x'};
    if(i%97===0)t.note='Entrée après l’annonce — « prudence » 🚀';L.push(t)}
  return L}
const jour=(date,pl)=>({date,pl,status:'validated',validated:true,notes:'Séance du '+date,sessions:[],score:7,plages:[]});
function donnees(email){
  const comptes={};
  for(let i=0;i<7;i++)comptes['APX-'+(i+1)+'-C']={propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',createdAt:'2026-09-01',displayName:'Apex 50K #'+(i+1),
    challenge:{target:3000,days:[jour('2026-10-19',220),jour('2026-10-20',-140)],tv:{frais:1.3,trades:trades(950,i+3,2)}},funded:{target:250,days:[]}};
  return {onboarded:true,__email:email,_v:12,rules:{challenge:[],funded:[]},setup:{instrument:'NQ',clipSize:2},
    accounting:{months:[],expenses:[{id:'e1',date:'2026-10-01',propfirm:'Apex Trader Funding',account:'APX-1-C',price:149,comment:''}],payouts:[]},accounts:comptes};
}

// ── Une page de Minotor branchée sur l'émulateur avec le vrai SDK ──
let NP=0;
async function page(W){
  const o=await ouvrir(+(process.env.JD_PORT||0)+9480+(NP++),W||1440,900,false);
  await o.p.route(/\/fb\/(firebase-[a-z-]+\.js)$/,r=>{const f=r.request().url().match(/\/fb\/(firebase-[a-z-]+\.js)$/)[1];
    r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(FBDIR+f,'utf8').replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\//g,'/fb/')})});
  // Jamais le Firestore de la production : l'en-tête de la page ne charge pas son SDK au rechargement.
  await o.p.route(/www\.gstatic\.com\/firebasejs\//,r=>r.abort());
  o.p.on('dialog',d=>d.dismiss());
  // DIAG=1 : ce que la page écrit dans sa console (pour comprendre un refus qui n'arrive pas).
  if(process.env.DIAG){
    o.p.on('console',m=>{if(/error|warn/.test(m.type())||/^\[diag\]/.test(m.text()))console.log('     [page '+m.type()+'] '+m.text().slice(0,400))});
    const t0=Date.now();
    o.p.on('requestfinished',async q=>{const u=q.url();if(!/127\.0\.0\.1:\d+\/v1\//.test(u)||/Listen|Write\/channel/.test(u))return;let st='?';try{st=(await q.response()).status()}catch(_){}
      console.log('     [réseau '+((Date.now()-t0)/1000).toFixed(1)+' s] '+q.method()+' '+u.replace(/^.*\/documents/,'…').slice(0,90)+' → '+st+' ('+Math.round(((q.postData()||'').length)/1024)+' Ko)')});
    o.p.on('requestfailed',q=>{const u=q.url();if(/127\.0\.0\.1/.test(u))console.log('     [réseau échoué] '+u.replace(/^.*\/documents/,'…').slice(0,90)+' '+(q.failure()||{}).errorText)});
  }
  return o;
}
async function entrer(p,uid,email,seuil){
  if(process.env.DIAG)await p.evaluate(()=>{window.__diag=1});
  await p.evaluate(async([uid,email,PORT,PROJ,seuil])=>{
    const A=await import('/fb/firebase-app.js'), S=await import('/fb/firebase-firestore.js');
    const db=S.getFirestore(A.initializeApp({projectId:PROJ,apiKey:'demo-key'},'emu-'+uid+'-'+Math.random().toString(36).slice(2)));
    S.connectFirestoreEmulator(db,'127.0.0.1',PORT,{mockUserToken:{sub:uid,user_id:uid,email}});
    window.fbDb=db;
    window.fbFns=Object.assign({},window.fbFns||{},{doc:S.doc,getDoc:S.getDoc,setDoc:S.setDoc,collection:S.collection,getDocs:S.getDocs,addDoc:S.addDoc,
      deleteDoc:S.deleteDoc,updateDoc:S.updateDoc,query:S.query,orderBy:S.orderBy,limit:S.limit,increment:S.increment,onSnapshot:S.onSnapshot,where:S.where,
      deleteField:S.deleteField,FieldPath:S.FieldPath,runTransaction:S.runTransaction,signOut:async()=>{}});
    window.fbTx={doc:S.doc,runTransaction:S.runTransaction,onSnapshot:S.onSnapshot,updateDoc:S.updateDoc,increment:S.increment};
    if(window.__diag){const vrai=S.runTransaction;window.fbTx.runTransaction=function(db,fn,o){let n=0;const t0=Date.now();
      return vrai(db,async function(tx){n++;console.log('[diag] transaction, essai '+n+' à '+((Date.now()-t0)/1000).toFixed(1)+' s');return fn(tx)},o)
        .then(r=>{console.log('[diag] transaction réussie après '+n+' essai(s)');return r},e=>{console.log('[diag] transaction refusée après '+n+' essai(s) : '+(e&&e.code)+' '+String(e&&e.message).slice(0,160));throw e})}}
    if(seuil)SAU.seuil=seuil;
    await enterApp({uid,email,displayName:''});
    const o=document.getElementById('boot-overlay');if(o)o.style.display='none';document.getElementById('login-overlay').style.display='none';
  },[uid,email,PORT,PROJ,seuil||0]);
  await p.waitForTimeout(1500);
}
const copies=p=>p.evaluate(()=>new Promise(ok=>{const r=indexedDB.open('minotor-secours',1);r.onupgradeneeded=()=>r.result.createObjectStore('copies',{keyPath:'id'});
  r.onsuccess=()=>{const t=r.result.transaction('copies','readonly').objectStore('copies').getAll();t.onsuccess=()=>ok(t.result.map(x=>x.raison));t.onerror=()=>ok([])};r.onerror=()=>ok([])}));

await regles(REGLES);
await vider();

// a. L'émulateur refuse un document de plus de 1 Mio.
{const gros=donnees('x@essai.fr');gros.accounts['APX-1-C'].challenge.tv.trades=gros.accounts['APX-1-C'].challenge.tv.trades.concat(trades(1600,40,8));
  const r=await poser('users/trop',gros);
  ok(!r.ok&&/maximum entity size|exceeds the maximum allowed size/i.test(r.t),'a. l’émulateur refuse un document de '+Math.round(taille(gros)/1024)+' Ko : « '+((r.t.match(/"message": ?"([^"]+)"/)||[0,r.t.slice(0,120)])[1])+' »');}

// b. L'incident rejoué avec l'app d'avant (sans compression).
const D=donnees('eyniss.bouzned@gmail.com');
ok((await poser('users/moi',D)).ok,'b. le document de départ ('+Math.round(taille(D)/1024)+' Ko) est accepté');
const A=await page(1440);
await entrer(A.p,'moi','eyniss.bouzned@gmail.com',Infinity);
ok(await A.p.evaluate(()=>Object.keys(getUserData().accounts).length===7&&getUserData().accounts['APX-1-C'].challenge.tv.trades.length===950),'b. le vrai SDK charge le document (7 comptes, 950 trades par carnet)');
await A.p.evaluate(T=>{const d=getUserData(), pd=d.accounts['APX-1-C'].challenge;pd.tv.trades=pd.tv.trades.concat(T);
  pd.days.push({date:'2026-10-21',pl:510,status:'validated',validated:true,notes:'La séance du 21 : à ne pas perdre',sessions:[],score:8,plages:[]});saveUserData(d)},trades(1400,91,8));
// Le refus du vrai SDK : le commit d'un document de plus de 1 Mio part en entier avant d'être refusé (quelques secondes).
const tb=Date.now();
await A.p.waitForFunction(()=>!!SAU.echec,null,{timeout:45000}).catch(()=>{});
console.log('     (refus reçu en '+((Date.now()-tb)/1000).toFixed(1)+' s)');
await A.p.waitForTimeout(600);
let r=await A.p.evaluate(()=>({echec:SAU.echec&&SAU.echec.r,msg:SAU.echec&&SAU.echec.msg,bandeau:!!document.querySelector('#sau-b:not([hidden])')}));
ok(r.echec==='gros'&&/maximum entity size|exceeds the maximum allowed size/i.test(r.msg||''),'b. la transaction du vrai SDK est refusée : « '+String(r.msg||'').slice(0,110)+'… »');
ok(r.bandeau,'b. le bandeau reste à l’écran');
ok((await copies(A.p)).includes('gros'),'b. la copie de secours est dans IndexedDB');
let S=await lire('users/moi');
ok(!S.accounts['APX-1-C'].challenge.days.some(x=>x.date==='2026-10-21'),'b. Firestore n’a pas la séance du 21 (c’est l’incident)');

// c. La page rechargée, l'app à jour : la copie revient et part, compressée.
await A.p.reload();await A.p.waitForTimeout(1200);
await A.p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
await entrer(A.p,'moi','eyniss.bouzned@gmail.com');
await A.p.waitForTimeout(3500);
r=await A.p.evaluate(()=>({n:getUserData().accounts['APX-1-C'].challenge.tv.trades.length,echec:!!SAU.echec,alerte:(document.querySelector('.jda-ov')||{}).textContent||''}));
S=await lire('users/moi');
const tv=S.accounts['APX-1-C'].challenge.tv;
ok(r.n===2350&&!r.echec,'c. au rechargement, la copie revient (2 350 trades) et part sans refus');
ok(S.accounts['APX-1-C'].challenge.days.some(x=>x.date==='2026-10-21'&&/ne pas perdre/.test(x.notes)),'c. Firestore a maintenant la séance du 21');
ok(typeof tv.tz==='string'&&tv.tn===2350&&!tv.trades,'c. le carnet est stocké en une chaîne compressée (2 350 trades)');
ok(taille(S)<600*1024,'c. le document stocké pèse '+Math.round(taille(S)/1024)+' Ko');
ok(/sont revenus/.test(r.alerte),'c. une fenêtre le dit');
await A.p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await A.p.waitForTimeout(800);
ok((await copies(A.p)).length===0,'c. la copie de secours s’est effacée');

// d. Un autre appareil : il charge le document compressé, les carnets sont les mêmes ; l'écoute dans les deux sens.
const B=await page(1280);
await entrer(B.p,'moi','eyniss.bouzned@gmail.com');
const sigA=await A.p.evaluate(()=>JSON.stringify(Object.keys(getUserData().accounts).map(k=>getUserData().accounts[k].challenge.tv.trades)));
const sigB=await B.p.evaluate(()=>JSON.stringify(Object.keys(getUserData().accounts).map(k=>getUserData().accounts[k].challenge.tv.trades)));
ok(sigA===sigB&&sigA.length>1000000,'d. l’autre appareil charge les mêmes carnets ('+Math.round(sigA.length/1024)+' Ko de trades en mémoire)');
await B.p.evaluate(()=>{const d=getUserData();d.accounts['APX-2-C'].challenge.days.push({date:'2026-10-22',pl:95,status:'validated',validated:true,notes:'depuis l’autre appareil',sessions:[],score:6,plages:[]});saveUserData(d)});
await B.p.waitForTimeout(2500);
r=await A.p.evaluate(()=>({j:getUserData().accounts['APX-2-C'].challenge.days.some(x=>x.notes==='depuis l’autre appareil'),n:getUserData().accounts['APX-1-C'].challenge.tv.trades.length}));
ok(r.j&&r.n===2350,'d. la séance de l’autre appareil arrive ici par l’écoute, les carnets intacts');
await A.p.evaluate(T=>{const d=getUserData(),pd=d.accounts['APX-3-C'].challenge;pd.tv.trades=pd.tv.trades.concat(T);saveUserData(d)},trades(60,93,25));
await A.p.waitForTimeout(2500);
r=await B.p.evaluate(()=>getUserData().accounts['APX-3-C'].challenge.tv.trades.length);
ok(r===1010,'d. des trades ajoutés ici arrivent là-bas, déballés ('+r+')');
S=await lire('users/moi');
ok(S.accounts['APX-2-C'].challenge.days.some(x=>x.notes==='depuis l’autre appareil')&&JSON.parse(await A.p.evaluate(z=>sauLireZ(z),S.accounts['APX-3-C'].challenge.tv.tz)).length===1010,'d. Firestore a les deux');
await B.fin();

// e. Le document de Hichem : l'écriture champ par champ, before30 intact.
const b30={pockets:[{id:'p1',nom:'Épargne'}],moves:Array.from({length:40},(_,i)=>({id:'m'+i,montant:i*10,date:'2026-10-0'+(1+i%9)}))};
const H=donnees('hichemgff@gmail.com');H.before30=b30;
ok((await poser('users/hichem',H)).ok,'e. le document de Hichem, avec before30');
const C=await page(1440);
await entrer(C.p,'hichem','hichemgff@gmail.com');
await C.p.evaluate(T=>{JD_SYNC.base=null;const d=getUserData(),pd=d.accounts['APX-1-C'].challenge;pd.tv.trades=pd.tv.trades.concat(T);
  pd.days.push({date:'2026-10-23',pl:75,status:'validated',validated:true,notes:'Hichem',sessions:[],score:6,plages:[]});saveUserData(d)},trades(1400,95,8));
await C.p.waitForTimeout(3000);
S=await lire('users/hichem');
r=await C.p.evaluate(()=>({echec:SAU.echec&&SAU.echec.msg}));
ok(!r.echec&&S.accounts['APX-1-C'].challenge.days.some(x=>x.notes==='Hichem')&&typeof S.accounts['APX-1-C'].challenge.tv.tz==='string','e. l’écriture champ par champ part compressée ('+Math.round(taille(S)/1024)+' Ko)'+(r.echec?' — '+r.echec:''));
ok(JSON.stringify(S.before30)===JSON.stringify(b30),'e. before30 est intact');
await C.fin();

// f. Un changement fait pendant qu'une écriture est en route (le vrai SDK, une transaction ralentie d'1,5 s avant son envoi) :
//    il reste ici et arrive au serveur avec l'écriture suivante (bug du 23 octobre 2026 : il était annulé).
await A.p.evaluate(()=>{const vrai=window.fbTx.runTransaction;window.fbTx.runTransaction=function(db,fn,o){return vrai(db,async function(tx){const r=await fn(tx);await new Promise(x=>setTimeout(x,1500));return r},o)}});
await A.p.evaluate(()=>{const d=getUserData();d.accounts['APX-4-C'].challenge.days.push({date:'2026-10-23',pl:40,status:'validated',validated:true,notes:'f. d’abord',sessions:[],score:5,plages:[]});saveUserData(d)});
await A.p.waitForTimeout(1000);
await A.p.evaluate(T=>{const d=getUserData(),pd=d.accounts['APX-5-C'].challenge;pd.tv.trades=pd.tv.trades.concat(T);
  pd.days.push({date:'2026-10-23',pl:310,status:'validated',validated:true,notes:'f. saisie pendant le trajet',sessions:[],score:8,plages:[]});saveUserData(d)},trades(25,97,23));
await A.p.waitForTimeout(9000);
S=await lire('users/moi');
r=await A.p.evaluate(Z=>({ici:getUserData().accounts['APX-5-C'].challenge.days.some(x=>x.notes==='f. saisie pendant le trajet'),nIci:getUserData().accounts['APX-5-C'].challenge.tv.trades.length,
  nSrv:JSON.parse(sauLireZ(Z)).length}),S.accounts['APX-5-C'].challenge.tv.tz);
ok(S.accounts['APX-4-C'].challenge.days.some(x=>x.notes==='f. d’abord'),'f. la première écriture arrive');
ok(r.ici&&S.accounts['APX-5-C'].challenge.days.some(x=>x.notes==='f. saisie pendant le trajet'),'f. la séance saisie pendant le trajet reste ici et arrive au serveur');
ok(r.nIci===975&&r.nSrv===975,'f. les 25 trades arrivés pendant le trajet aussi ('+r.nIci+' ici, '+r.nSrv+' au serveur)');
await A.fin();
console.log(echecs?echecs+' ÉCHEC(S)':'TOUT PASSE');
process.exitCode=echecs?1:0;
