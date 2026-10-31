// Les messages privés avec le VRAI SDK Firebase (10.12.0, celui de la production) et les règles publiées
// (regles/firestore.rules) dans l'émulateur Firestore de Google : la page de Minotor, branchée sur l'émulateur.
// Le Firestore simulé des autres tests (sfmock.mjs) n'a pas la compensation de latence du SDK ; c'est elle qui cachait le
// bug du 19 octobre 2026 (« je vois pas le message envoyé ») :
//   a. le premier message : l'écoute des messages partait avant que Firestore ait la conversation → refusée pour de bon ;
//   b. un message que Firestore refuse : il se montrait, puis disparaissait sans « Non envoyé » ;
//   c. un message que la boîte annonce et que Firestore n'a pas : « Pas arrivé · Renvoyer » ; l'autre le reçoit ;
//   d. deux appareils du même trader : l'autre ne voit jamais « Pas arrivé » pendant un envoi ni après un message retiré ;
//   e. la lecture refusée : un bandeau et « Réessayer », la conversation reste ;
//   f. (LAT=150) les premiers messages avec la latence d'un vrai réseau, appliquée par Chromium.
// Le jar de l'émulateur et le paquet npm firebase 10.12.0 s'installent hors du dépôt (comme pour complet.mjs) :
//   java -jar cloud-firestore-emulator-v1.19.8.jar --host=127.0.0.1 --port=8097
//   JD_FIREBASE=<dossier du paquet firebase> node regles/messages.mjs 8097        (LAT=150 N=8 pour le scénario f)
// Côté Node, rien que l'API REST de l'émulateur (« Bearer owner » passe les règles). Pour arrêter l'émulateur : son
// numéro de processus (pas pkill -f : le motif tue le shell).
import fs from 'node:fs';
import {ouvrir,empireGros} from '../base.mjs';
import {communaute} from '../sfmock.mjs';
const PORT=+process.argv[2]||8097, PROJ='demo-minotor-messages', BASE='http://127.0.0.1:'+PORT;
const FBDIR=(process.env.JD_FIREBASE||'').replace(/\/?$/,'/');
if(!process.env.JD_FIREBASE||!fs.existsSync(FBDIR+'firebase-firestore.js')){
  console.log('JD_FIREBASE doit nommer le dossier du paquet npm firebase (firebase-app.js, firebase-firestore.js)');process.exit(1)}
const REGLES=fs.readFileSync(new URL('./firestore.rules',import.meta.url),'utf8');
let echecs=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)echecs++};

// ── L'émulateur par son API REST ──
const OWNER={'Authorization':'Bearer owner','Content-Type':'application/json'};
async function regles(t){
  for(let i=0;i<60;i++){
    try{const r=await fetch(BASE+'/emulator/v1/projects/'+PROJ+':securityRules',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({rules:{files:[{name:'firestore.rules',content:t}]}})});
      if(r.ok)return;const x=await r.text();if(/compil|parse|syntax/i.test(x)){console.log('ÉCHEC des règles :',x.slice(0,300));process.exit(1)}}catch(e){}
    await new Promise(r=>setTimeout(r,500));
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
async function poser(ch,o){const r=await fetch(DOCS+ch,{method:'PATCH',headers:OWNER,body:JSON.stringify({fields:enc(o).mapValue.fields})});if(!r.ok)throw new Error('poser '+ch+' : '+r.status)}
async function messages(cid){const r=await fetch(DOCS+'conversations/'+cid+'/messages',{headers:OWNER});const j=await r.json();return (j.documents||[]).map(d=>dec({mapValue:{fields:d.fields||{}}}))}
async function conv(cid){const r=await fetch(DOCS+'conversations/'+cid,{headers:OWNER});if(r.status===404)return null;const j=await r.json();return dec({mapValue:{fields:j.fields||{}}})}

// ── Une page de Minotor connectée au compte « uid » : le vrai SDK, branché sur l'émulateur avec un jeton d'essai ──
let NP=0;
async function page(uid,W){
  const o=await ouvrir(+(process.env.JD_PORT||0)+9460+(NP++),W,900,false);
  const p=o.p;
  if(+process.env.LAT){const cdp=await p.context().newCDPSession(p);await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:+process.env.LAT,downloadThroughput:-1,uploadThroughput:-1})}
  await p.route(/\/fb\/(firebase-[a-z-]+\.js)$/,r=>{const f=r.request().url().match(/\/fb\/(firebase-[a-z-]+\.js)$/)[1];
    r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(FBDIR+f,'utf8').replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\//g,'/fb/')})});
  await empireGros(p);await communaute(p,{dm:true});
  await p.evaluate(async([uid,PORT,PROJ])=>{
    try{cmmArreter()}catch(_){}
    const A=await import('/fb/firebase-app.js'), S=await import('/fb/firebase-firestore.js');
    const db=S.getFirestore(A.initializeApp({projectId:PROJ,apiKey:'demo-key'},'emu-'+uid));
    S.connectFirestoreEmulator(db,'127.0.0.1',PORT,{mockUserToken:{sub:uid,user_id:uid,email:uid+'@essai.fr'}});
    window.fbDb=db;
    window.fbFns=Object.assign({},window.fbFns||{},{doc:S.doc,getDoc:S.getDoc,setDoc:S.setDoc,collection:S.collection,getDocs:S.getDocs,addDoc:S.addDoc,
      deleteDoc:S.deleteDoc,updateDoc:S.updateDoc,query:S.query,orderBy:S.orderBy,limit:S.limit,increment:S.increment,onSnapshot:S.onSnapshot,where:S.where,
      deleteField:S.deleteField,FieldPath:S.FieldPath});
    currentUser={uid,email:uid+'@essai.fr'};
    window.__err=[];const ce=console.error;console.error=function(){window.__err.push([].slice.call(arguments).map(String).join(' '));return ce.apply(this,arguments)};
    cmmDemarrer();
  },[uid,PORT,PROJ]);
  await p.waitForTimeout(1500);
  return o;
}
const vue=p=>p.evaluate(()=>({mKo:CMM.mKo,pend:(CMM.pend[CMM.cid]||[]).map(x=>(x.envoi?'E':'')+(x.echec?'X'+(x.err||''):'')+':'+x.texte),
  bulles:[...document.querySelectorAll('#cmm-flux .cmm-m:not(.ecrit) .cmm-bulle')].map(b=>b.textContent.trim()),
  boutons:[...document.querySelectorAll('#cmm-flux .cmm-reessai')].map(b=>b.childNodes[0].textContent.trim()),
  alerte:(document.querySelector('#cmm-flux .cmm-alerte')||{}).textContent||'',statut:(document.querySelector('#cmm-flux .cmm-st')||{}).textContent||'',
  sdk:(window.__err||[]).filter(t=>/ASSERTION/.test(t)).length}));
const suivre=async(p,ms)=>{const T=[],t0=Date.now();while(Date.now()-t0<ms){T.push(await vue(p));await p.waitForTimeout(120)}return T};
const SC=(process.env.SC||'abcde'+(+process.env.LAT?'f':'')).split('');
await regles(REGLES);

if(SC.includes('a')){
  await vider();
  const M=await page('moi',1440);
  await M.p.evaluate(()=>{switchView('commu');cmmAvec('u2')});await M.p.waitForTimeout(1200);
  await M.p.fill('#cmm-ta','Premier message');await M.p.keyboard.press('Enter');
  const T=await suivre(M.p,3000), f=T[T.length-1];
  ok(T.every(v=>!v.alerte&&!v.mKo),'a. le premier message : aucune alerte ni refus de lecture pendant que la conversation se crée');
  ok(T.every(v=>v.bulles.includes('Premier message')),'a. sa bulle reste en vue du début à la fin');
  ok(f.statut==='Envoyé'&&!f.pend.length,'a. « Envoyé », la file vide ('+f.statut+')');
  ok((await messages('moi_u2')).length===1,'a. le message est chez Firestore');
  await M.fin();
}
if(SC.includes('b')){
  await vider();
  // toute la règle « create » des messages, quelle que soit sa rédaction (le 25 octobre, !suspendu() s'y est ajouté)
  const refus=REGLES.replace(/(match \/messages\/\{mid\} \{[\s\S]*?)allow create:[^;]*;/,'$1allow create: if false;');
  if(refus===REGLES)throw new Error('b. la règle « create » des messages est introuvable dans firestore.rules');
  await regles(refus);
  const M=await page('moi',1440);
  await M.p.evaluate(()=>{switchView('commu');cmmAvec('u2')});await M.p.waitForTimeout(1200);
  await M.p.fill('#cmm-ta','Celui-ci sera refusé');await M.p.keyboard.press('Enter');
  const T=await suivre(M.p,3000), f=T[T.length-1];
  ok(T.every(v=>v.bulles.includes('Celui-ci sera refusé')),'b. un message refusé ne disparaît jamais, même un instant');
  ok(f.boutons.includes('Non envoyé · Réessayer'),'b. « Non envoyé · Réessayer » ('+f.pend.join(', ')+')');
  await regles(REGLES);
  await M.p.click('#cmm-flux .cmm-reessai');await M.p.waitForTimeout(1500);
  const g=await vue(M.p);
  ok(g.bulles.filter(x=>x==='Celui-ci sera refusé').length===1&&!g.boutons.length&&g.statut==='Envoyé','b. Réessayer l’envoie : une seule bulle, « Envoyé »');
  ok((await messages('moi_u2')).length===1,'b. un seul message chez Firestore');
  await M.fin();
}
if(SC.includes('c')){
  await vider();
  const t0=Date.now()-60000;
  await poser('conversations/moi_u2',{membres:['moi','u2'],cree:t0,maj:t0,dernier:{t:'Ce premier message est perdu',uid:'moi',cree:t0},lu:{moi:t0},ok:{moi:true},noms:{moi:'TomJedusor',u2:'Eyniss'}});
  const M=await page('moi',1440);
  await M.p.evaluate(()=>{switchView('commu');cmmOuvrir('moi_u2')});await M.p.waitForTimeout(2500);
  let v=await vue(M.p);ok(!v.boutons.length,'c. pas tout de suite');
  await M.p.waitForTimeout(6000);v=await vue(M.p);
  ok(v.bulles.includes('Ce premier message est perdu')&&v.boutons.includes('Pas arrivé · Renvoyer'),'c. « Pas arrivé · Renvoyer »');
  await M.p.click('#cmm-flux .cmm-reessai');await M.p.waitForTimeout(1800);v=await vue(M.p);
  ok(v.bulles.filter(x=>x==='Ce premier message est perdu').length===1&&!v.boutons.length&&v.statut==='Envoyé','c. Renvoyer : il part, une seule bulle, « Envoyé »');
  const L=await messages('moi_u2');ok(L.length===1&&L[0].texte==='Ce premier message est perdu','c. il est chez Firestore');
  const E=await page('u2',1366);await E.p.evaluate(()=>{switchView('commu');cmmOuvrir('moi_u2')});await E.p.waitForTimeout(2500);
  ok((await vue(E.p)).bulles.includes('Ce premier message est perdu'),'c. Eyniss le lit');
  await E.fin();await M.fin();
}
if(SC.includes('d')){
  await vider();
  const A=await page('moi',1440), B=await page('moi',1280);
  await A.p.evaluate(()=>{switchView('commu');cmmAvec('u2')});await A.p.waitForTimeout(1000);
  await A.p.fill('#cmm-ta','Bonjour depuis A');await A.p.keyboard.press('Enter');await A.p.waitForTimeout(2500);
  await B.p.evaluate(()=>{switchView('commu');cmmOuvrir('moi_u2')});await B.p.waitForTimeout(1500);
  const reg=suivre(B.p,9000);
  for(let k=0;k<3;k++){await A.p.fill('#cmm-ta','Message '+k+' depuis A');await A.p.keyboard.press('Enter');await A.p.waitForTimeout(700)}
  const T=await reg;
  ok(T.every(v=>!v.boutons.length&&!v.alerte),'d. l’autre appareil ne montre jamais « Pas arrivé » ni d’alerte');
  ok(['Bonjour depuis A','Message 0 depuis A','Message 1 depuis A','Message 2 depuis A'].every(t=>T[T.length-1].bulles.includes(t)),'d. il a les quatre messages');
  const reg2=suivre(B.p,8000);
  await A.p.evaluate(()=>{window.jdConfirmer=async()=>true;const L=CMM.msgs[CMM.cid];cmmRetirer(L[L.length-1].id)});
  const T2=await reg2;
  ok(T2.every(v=>!v.boutons.length)&&!T2[T2.length-1].bulles.includes('Message 2 depuis A'),'d. un message retiré part de l’autre appareil, jamais « Pas arrivé »');
  await A.fin();await B.fin();
}
if(SC.includes('e')){
  await vider();
  const t0=Date.now()-60000;
  await poser('conversations/moi_u2',{membres:['moi','u2'],cree:t0,maj:t0,dernier:{t:'Salut',uid:'u2',cree:t0},lu:{moi:t0},ok:{moi:true,u2:true},noms:{}});
  await poser('conversations/moi_u2/messages/m1',{uid:'u2',texte:'Salut',cree:t0});
  await regles(REGLES.replace('allow read: if connecte() && request.auth.uid in conv().membres;','allow read: if false;'));
  const M=await page('moi',1440);
  await M.p.evaluate(()=>{CMM_RELANCES.splice(0,9,200,300,400,500,600);switchView('commu');cmmOuvrir('moi_u2')});await M.p.waitForTimeout(4000);
  let v=await vue(M.p);ok(/ne se lisent pas/.test(v.alerte)&&/Réessayer/.test(v.alerte),'e. la lecture refusée : un bandeau et « Réessayer »');
  ok(await M.p.evaluate(()=>!!document.querySelector('#cmm-flux .cmm-deb')&&!!document.getElementById('cmm-ta')),'e. le début de la conversation et le champ restent');
  await regles(REGLES);
  await M.p.click('#cmm-flux .cmm-alerte button');await M.p.waitForTimeout(1500);
  v=await vue(M.p);ok(!v.alerte&&v.bulles.includes('Salut'),'e. Réessayer : les messages arrivent, le bandeau part');
  await M.fin();
}
if(SC.includes('f')){
  const N=+(process.env.N||8);let bons=0;
  for(let k=0;k<N;k++){
    await vider();
    const M=await page('moi',1440);
    await M.p.evaluate(()=>{switchView('commu');cmmAvec('u2')});await M.p.waitForTimeout(1200);
    await M.p.fill('#cmm-ta','Essai '+k);await M.p.keyboard.press('Enter');
    const T=await suivre(M.p,4000), f=T[T.length-1];
    if(T.every(v=>v.bulles.includes('Essai '+k)&&!v.alerte)&&f.statut==='Envoyé'&&(await messages('moi_u2')).length===1)bons++;
    else console.log('   essai',k,JSON.stringify(f));
    await M.fin();
  }
  ok(bons===N,'f. latence de '+process.env.LAT+' ms : '+bons+' / '+N+' premiers messages en vue tout du long, « Envoyé » et chez Firestore');
}
console.log(echecs?echecs+' échec(s)':'TOUT EST BON');
process.exit(echecs?1:0);
